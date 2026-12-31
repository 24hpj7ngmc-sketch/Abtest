{
const $=s=>document.querySelector(s),q=new URLSearchParams(location.search),lu=k=>{try{return localStorage.getItem(k)}catch{return null}},poser=(k,v)=>{try{localStorage.setItem(k,v)}catch{}};
// le site qu'on mélange : celui de l'adresse, sinon le dernier choisi. Une vieille adresse sans nom de site parle d'EF Test.
const SITE=[q.get('site'),q.has('mix')?'ef-test':'',lu('atelier-sites-choix'),'magasin'].find(x=>x&&CATALOGUE[x]);poser('atelier-sites-choix',SITE);
const S=CATALOGUE[SITE],L=S.lignes,CLE='atelier-sites';
const sain=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
// gardé sur l'appareil : les sites créés et le mélange en cours. L'adresse d'un site contient toute sa recette, elle marche sans cette liste.
let G={sites:[]};try{const x=JSON.parse(localStorage.getItem(CLE));if(x&&Array.isArray(x.sites))G={...G,...x}}catch{}
// chaque site a son mélange en cours ; l'ancien, unique, était celui d'EF Test
if(!G.cours){G.cours={'ef-test':{mix:G.mix,l:G.l}}}{const c=G.cours[SITE]||{};G.mix=c.mix;G.l=c.l}
G.mix=L.map((l,i)=>l.morceaux[G.mix?.[i]]?G.mix[i]:0);const miens=()=>G.sites.filter(x=>(x.site||'ef-test')===SITE);G.l=Math.min(L.length-1,Math.max(0,G.l|0));
const garde=()=>{G.cours[SITE]={mix:G.mix,l:G.l};try{localStorage.setItem(CLE,JSON.stringify(G));return true}catch{return false}};
let mot=0;const dis=t=>{$('#info').textContent=t;$('#info').classList.add('la');clearTimeout(mot);mot=setTimeout(()=>$('#info').classList.remove('la'),2200)};
const mo=(i,v)=>L[i].morceaux[v],entier=()=>lireMix(SITE,G.mix.map((v,i)=>v||Object.keys(L[i].morceaux)[0]).join('-')),lien=s=>new URL(S.page+'?mix='+s.mix+'&nom='+encodeURIComponent(s.nom),location.href).href;
$('#quel').innerHTML=Object.entries(CATALOGUE).map(([k,s])=>`<option value="${k}">${s.nom}</option>`).join('');$('#quel').value=SITE;$('#quel').onchange=e=>{poser('atelier-sites-choix',e.target.value);const h=['#sites','#morceaux'].includes(location.hash)?location.hash:'#mixer';location.replace(location.pathname+'?site='+e.target.value+h)};

/* ---------- le téléphone : le vrai site, dans un cadre */
const vue=$('#vue'),tel=$('#tel');let pret=false,montre='';
addEventListener('message',e=>{if(e.source===vue.contentWindow&&e.data==='ef-pret'){pret=true;montre='';apercu()}});
function apercu(){const E=vue.contentWindow.EF;if(!pret||!E){montre='';return}const m=entier().join('-'),c=m+'|'+G.l;if(c===montre)return;montre=c;tel.classList.remove('change');void tel.offsetWidth;tel.classList.add('change');E.pose(m,L[G.l].id)}
function taille(){if($('#mixer').hidden)return;const plein=document.body.classList.contains('essai'),sc=$('#scene').getBoundingClientRect();if(plein){tel.style.cssText=`width:${sc.width}px;height:${sc.height}px`;vue.style.cssText=`width:${sc.width}px;height:${sc.height}px`;return}
 const H=sc.height-12,W=innerWidth>=900||innerHeight<=480?innerWidth*.4:innerWidth-32-68,w=390,k=Math.min(W/w,H/640),h=Math.min(844,H/k);tel.style.cssText=`width:${w*k}px;height:${h*k}px`;vue.style.cssText=`width:${w}px;height:${h}px;transform:scale(${k})`}
addEventListener('resize',taille);

/* ---------- mixer */
function mixer(){if(!G.mix[G.l]){G.mix[G.l]=+Object.keys(L[G.l].morceaux)[0];garde()}const i=G.l,l=L[i];
 if(!$('#cases').children.length){$('#cases').innerHTML=L.map((l,k)=>`<button type="button" data-l="${k}"></button>`).join('');$('#jauge').innerHTML='<i></i>'.repeat(L.length)}
 [...$('#cases').children].forEach((b,k)=>{const v=G.mix[k],im=v?mo(k,v).image:'';if((b.firstElementChild?.getAttribute('src')||'')!==im||!b.innerHTML)b.innerHTML=v?`<img src="${im}" alt="">`:k+1;b.classList.toggle('mis',!!v);b.setAttribute('aria-label',L[k].nom+(v?' : '+mo(k,v).nom:', à choisir'));k===i?b.setAttribute('aria-current','step'):b.removeAttribute('aria-current')});
 [...$('#jauge').children].forEach((x,k)=>x.classList.toggle('ok',!!G.mix[k]));
 $('#ligne').textContent=`${i+1}. ${l.nom}`;$('#dit').textContent=mo(i,G.mix[i]).texte;
 if($('#choix').dataset.l!=i){$('#choix').dataset.l=i;$('#choix').setAttribute('aria-label',l.nom);$('#choix').classList.toggle('file',Object.keys(l.morceaux).length>3);$('#choix').scrollLeft=0;$('#choix').innerHTML=Object.entries(l.morceaux).map(([v,m])=>`<button type="button" data-v="${v}"><span><img src="${m.image}" alt=""></span><b>${m.nom}</b></button>`).join('')}
 [...$('#choix').children].forEach(b=>b.setAttribute('aria-pressed',b.dataset.v==G.mix[i]));{const c=$('#choix'),b=c.querySelector('[aria-pressed=true]');if(b&&c.classList.contains('file'))c.scrollTo({left:b.offsetLeft-c.offsetLeft-c.clientWidth/2+b.offsetWidth/2,behavior:'smooth'})}
 $('#suivant').textContent=G.mix.every(Boolean)&&i===L.length-1?'Créer le site':i===L.length-1?'Il manque un morceau':'Suivant';apercu()}
$('#choix').onclick=e=>{const b=e.target.closest('button');if(!b)return;G.mix[G.l]=+b.dataset.v;garde();mixer()};
$('#cases').onclick=e=>{const b=e.target.closest('button');if(!b)return;G.l=+b.dataset.l;garde();mixer()};
$('#suivant').onclick=()=>{if(G.l<L.length-1)G.l++;else{const m=G.mix.findIndex(v=>!v);if(m<0)return creer();G.l=m}garde();mixer()};
const essai=o=>{document.body.classList.toggle('essai',o);$('#retour').hidden=!o;taille()};
$('#essayer').onclick=()=>{history.pushState(null,'','#essai');essai(true)};$('#retour').onclick=()=>history.back();
function nouveau(mix,l=0){G.mix=mix?mix.split('-').map(Number):Array(L.length).fill(0);G.l=l;garde();location.hash==='#mixer'?route():location.hash='mixer'}

/* ---------- créer, retrouver */
function creer(){const mix=entier().join('-');let s=G.sites.find(x=>x.mix===mix&&x.site===SITE);if(!s){let n=1;while(G.sites.some(x=>x.nom===`${S.nom}, mix ${n}`))n++;s={id:Date.now().toString(36),site:SITE,nom:`${S.nom}, mix ${n}`,mix,quand:Date.now()};G.sites.unshift(s);if(!garde())dis('Liste pleine : garde bien le lien')}neuf=s.id;location.hash='site-'+s.id}
let neuf='';
const vignettes=(mix,f)=>lireMix(SITE,mix).map((v,i)=>f(mo(i,v),i)).join('');
function fiche(id){const g=id[0]==='g'&&S.gardes[id.slice(1)],s=g||G.sites.find(x=>x.id===id),el=$('#cree');if(!s)return location.replace('#sites');
 el.innerHTML=`<h2>${neuf===id?'Ton site est créé':sain(s.nom)}</h2><p>Il a son lien à lui, et il marche tout de suite.</p><div class="six">${vignettes(s.mix,(m,i)=>`<button type="button" data-l="${i}" style="--i:${neuf===id?i:0}" aria-label="Changer : ${L[i].nom}, ${m.nom}"><img src="${m.image}" alt=""></button>`)}</div>
 ${g?'':`<label>Son nom<input id="nom" value="${sain(s.nom)}" maxlength="40" autocomplete="off" enterkeyhint="done"></label>`}
 <div class="pile"><a class="btn fort" id="ouvrir" href="${sain(lien(s))}">Ouvrir le site</a><div class="deux"><button type="button" id="partager">Partager</button><button type="button" id="modifier">Modifier</button></div>${g?'':'<button type="button" class="discret" id="jeter">Supprimer de la liste</button>'}</div>`;neuf='';el.scrollTop=0;
 const n=$('#nom');if(n){n.oninput=()=>{s.nom=n.value.trim()||`${S.nom}, mix`;garde();$('#ouvrir').href=lien(s)};n.onkeydown=e=>e.key==='Enter'&&n.blur()}
 el.querySelector('.six').onclick=e=>{const b=e.target.closest('button');if(b)nouveau(lireMix(SITE,s.mix).join('-'),+b.dataset.l)};$('#modifier').onclick=()=>nouveau(lireMix(SITE,s.mix).join('-'));
 $('#partager').onclick=async()=>{const u=lien(s);try{if(navigator.share)return await navigator.share({title:s.nom,url:u})}catch(e){if(e.name==='AbortError')return}try{await navigator.clipboard.writeText(u);dis('Lien copié')}catch{prompt?.('Le lien du site',u)}};
 const j=$('#jeter');if(j)j.onclick=()=>{if(!j.sur){j.sur=1;j.textContent='Toucher encore pour supprimer';return}G.sites=G.sites.filter(x=>x!==s);garde();location.hash='sites'}}
function sites(){const c=(s,id)=>`<a class="site" href="#site-${id}"><div><b>${sain(s.nom)}</b><small>${s.note||!s.quand?s.note||'':new Date(s.quand).toLocaleDateString('fr-FR',{day:'numeric',month:'long'})}</small></div><p>${vignettes(s.mix,m=>`<img src="${m.image}" alt="" loading="lazy">`)}</p></a>`;
 $('#sites').innerHTML=`<button type="button" class="btn fort" id="plus">+ Nouveau mix</button>${miens().length?`<h3>Tes mix, gardés sur cet appareil</h3>${miens().map(s=>c(s,s.id)).join('')}`:''}<h3>Les versions de départ</h3>${S.gardes.map((s,i)=>c(s,'g'+i)).join('')}`;$('#plus').onclick=()=>nouveau()}
const yeux=new IntersectionObserver(X=>{for(const x of X)x.isIntersecting?x.target.play().catch(()=>{}):x.target.pause()},{threshold:.35});
function morceaux(){const el=$('#morceaux');if(el.innerHTML){el.querySelectorAll('video').forEach(v=>yeux.observe(v));return}
 el.innerHTML='<p>Touche un morceau pour le poser dans ton mix.</p>'+L.map((l,i)=>`<h3>${i+1}. ${l.nom}</h3><div class="trois">${Object.entries(l.morceaux).map(([v,m])=>`<button type="button" data-l="${i}" data-v="${v}"><video src="${m.film}" poster="${m.image}" muted loop playsinline preload="none"></video><b>${m.nom}</b>${m.texte}</button>`).join('')}</div>`).join('')+(SITE==='ef-test'?'<a class="btn" href="../ef-test/versions/">Voir les versions côte à côte</a>':'');
 el.onclick=e=>{const b=e.target.closest('[data-v]');if(!b)return;G.mix[b.dataset.l]=+b.dataset.v;G.l=+b.dataset.l;garde();location.hash='mixer'};el.querySelectorAll('video').forEach(v=>yeux.observe(v))}

/* ---------- quel écran */
function route(){const h=location.hash.slice(1),id=h.startsWith('site-')?h.slice(5):'',v=id?'cree':['sites','morceaux'].includes(h)?h:'mixer';if(h==='essai'&&!document.body.classList.contains('essai'))history.replaceState(null,'','#mixer');if(h!=='essai')essai(false);
 for(const n of['mixer','cree','sites','morceaux'])$('#'+n).hidden=n!==v;const on=id?'#sites':'#'+v;document.querySelectorAll('nav a').forEach(a=>a.hash===on?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
 if(v!=='morceaux'){yeux.disconnect();document.querySelectorAll('video').forEach(x=>x.pause())}
 if(v==='mixer'){if(!vue.src)vue.src=S.page+'?apercu&mix='+entier().join('-');else if(pret)vue.contentWindow.EF?.repos(false);mixer();taille()}else if(pret)vue.contentWindow.EF?.repos(true);
 if(v==='cree')fiche(id);if(v==='sites')sites();if(v==='morceaux')morceaux()}
// un lien « Modifier ce mix » : la recette arrive dans l'adresse
if(q.has('mix')){G.mix=lireMix(SITE,q.get('mix'));G.l=0;garde();history.replaceState(null,'',location.pathname+'#mixer')}else if(q.has('site'))history.replaceState(null,'',location.pathname+location.hash);
addEventListener('hashchange',route);addEventListener('popstate',()=>location.hash!=='#essai'&&essai(false));route();
}
