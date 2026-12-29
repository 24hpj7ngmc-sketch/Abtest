{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],P=window.PRODUITS,par=Object.fromEntries(P.map(p=>[p.id,p]));
const ss=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)},lerp=(a,b,k)=>a+(b-a)*k,clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const calme=matchMedia('(prefers-reduced-motion:reduce)').matches,num=s=>parseFloat(s.replace(',','.')),eur=n=>n.toFixed(2).replace('.',',')+' €';
const garde={lire(k,d){try{return JSON.parse(localStorage.getItem('ps1-'+k))??d}catch{return d}},ecrire(k,v){try{localStorage.setItem('ps1-'+k,JSON.stringify(v))}catch{}}};

/* ---------- prix : le palier dépend du nombre de grammes */
const bornes=p=>p.paliers.map(([t,c])=>({t,min:parseInt(t),prix:num(c)}));
const auGramme=(p,g)=>bornes(p).filter(b=>g>=b.min).pop().prix;

/* ---------- panier */
let panier=garde.lire('panier',{}),lieu=garde.lire('lieu',null);
for(const k in panier)if(!par[k])delete panier[k];
const dlg=$('#panier');
function bouton(){ $('#nb').textContent=Object.values(panier).reduce((a,b)=>a+b,0)?Object.keys(panier).length:0 }
function dessinePanier(){garde.ecrire('panier',panier);bouton();const ids=Object.keys(panier),L=$('#lignes');
 if(!ids.length){L.innerHTML='<p>Votre panier est vide. Parcourez les rayons pour le remplir.</p><a class="plein" href="#fleurs">Voir les produits</a>';return}
 const tot=ids.reduce((s,i)=>s+auGramme(par[i],panier[i])*panier[i],0);
 L.innerHTML=ids.map(i=>`<div class="ligne"><img src="v/${i}.webp" alt=""><div><span class="nomp">${par[i].nom}</span><div class="q"><button type="button" data-m="${i}" aria-label="Retirer un gramme de ${par[i].nom}">−</button><span>${panier[i]} g</span><button type="button" data-p="${i}" aria-label="Ajouter un gramme de ${par[i].nom}">+</button></div></div><b>${eur(auGramme(par[i],panier[i])*panier[i])}</b></div>`).join('')
 +`<p style="margin-top:14px;font-weight:700">Choisir ma boutique</p><div class="ou">${['Lorient','Quimper'].map(v=>`<button type="button" data-ville="${v}" aria-pressed="${lieu===v}">${v}</button>`).join('')}</div><div class="somme"><span>Total</span><b>${eur(tot)}</b></div><button type="button" class="plein" id="commander">Commander</button><p id="info" role="status" style="margin-top:12px"></p>`}
function choisirVille(v){lieu=v;garde.ecrire('lieu',v);$$('[data-ville]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.ville===v))}
function ajoute(id,g,depuis){panier[id]=(panier[id]||0)+g;dessinePanier();
 const c=$('#bpanier').getBoundingClientRect(),d=depuis.getBoundingClientRect();if(calme||!document.body.animate)return dlg.showModal();
 const im=new Image;im.src=`v/${id}.webp`;im.className='vol';document.body.append(im);const x0=innerWidth/2,y0=Math.min(d.top-120,innerHeight*.5),x1=c.left+c.width/2,y1=c.top+c.height/2;
 im.animate([{transform:`translate(${x0}px,${y0}px) scale(1.15)`,opacity:0},{transform:`translate(${x0}px,${y0-30}px) scale(1.25) rotate(-8deg)`,opacity:1,offset:.25},{transform:`translate(${x1}px,${y1}px) scale(.08) rotate(200deg)`,opacity:1}],{duration:850,easing:'cubic-bezier(.6,0,.3,1)'}).onfinish=()=>{im.remove();$('#bpanier').animate([{transform:'scale(1)'},{transform:'scale(1.16)'},{transform:'scale(1)'}],320)}}
$('#bpanier').onclick=()=>{dessinePanier();dlg.showModal()};$('#fermer').onclick=()=>dlg.close();
dlg.addEventListener('click',e=>{const t=e.target;if(t===dlg)return dlg.close();if(t.closest('a'))return dlg.close();
 const m=t.dataset?.m,p=t.dataset?.p;if(m){if(--panier[m]<1)delete panier[m];dessinePanier()}if(p){panier[p]++;dessinePanier()}
 if(t.id==='commander')$('#info').textContent='C\'est une démo : aucune commande n\'est envoyée. '});
document.addEventListener('click',e=>{const v=e.target.closest('[data-ville]');if(v)choisirVille(v.dataset.ville);const a=e.target.closest('[data-ajout]');if(a)ajoute(a.dataset.ajout,+(a.dataset.g||1),a)});
bouton();

/* ---------- film */
const N=113,ec=$('#ecran'),cx=ec.getContext('2d',{alpha:false}),blobs=Array(N),bm=new Map,lo=new Map,encours=new Set;let film=0,intro=calme?1:0,dernier='';
// le film arrive en 5 paquets : l'intro d'abord, puis de plus en plus d'images entre les images
(async()=>{for(let k=0;k<(navigator.connection?.saveData?3:5);k++)try{const r=await fetch(`../../film-${k}.json`);if(!r.ok)continue;for(const[i,t]of await r.json()){const c=atob(t),u=new Uint8Array(c.length);for(let j=0;j<c.length;j++)u[j]=c.charCodeAt(j);blobs[i]=new Blob([u],{type:'image/webp'})}dernier='';if(k<2)for(let i=0;i<N;i+=4)if(blobs[i]&&!lo.has(i))await createImageBitmap(blobs[i],{resizeWidth:320,resizeHeight:694}).then(b=>lo.set(i,b)).catch(()=>{})}catch{}
 for(const id of V){rl.charge(id);await new Promise(r=>setTimeout(r,250))}rl.vide()})();
function decode(i){if(!blobs[i]||bm.has(i)||encours.has(i))return;encours.add(i);createImageBitmap(blobs[i]).then(b=>{bm.set(i,b);dernier=''}).catch(()=>{}).finally(()=>encours.delete(i))}
const img=k=>bm.get(k)||lo.get(k),voisin=(i,s)=>{for(let k=i;k>=0&&k<N;k+=s)if(img(k))return k;return -1};
function dessineFilm(t){const x=t*(N-1),i=Math.floor(x);if(encours.size<6)for(let d=0;d<6;d++){if(i+d<N)decode(i+d);if(d<4&&i-d>=0)decode(i-d)}
 if(bm.size>15)for(const k of bm.keys())if(Math.abs(k-i)>7){bm.get(k).close?.();bm.delete(k)}
 const a=voisin(i,-1),b=voisin(Math.min(N-1,i+1),1);if(a<0&&b<0)return;const k=a<0?1:b<0?0:(x-a)/(b-a),cle=a+'|'+b+'|'+k.toFixed(2)+bm.has(a)+bm.has(b);if(cle===dernier)return;dernier=cle;if(!calme)$('#grain').style.transform=`translate(${Math.random()*120}px,${Math.random()*120}px)`;
 cx.globalAlpha=1;cx.drawImage(img(a<0?b:a),0,0,640,1388);if(a>=0&&b>=0&&k>.01){cx.globalAlpha=clamp(k);cx.drawImage(img(b),0,0,640,1388)}}
{const g=document.createElement('canvas');g.width=g.height=128;const c=g.getContext('2d'),d=c.createImageData(128,128);for(let i=0;i<d.data.length;i+=4){d.data[i]=d.data[i+1]=d.data[i+2]=Math.random()*255;d.data[i+3]=Math.random()*150}c.putImageData(d,0,0);$('#grain').style.backgroundImage=`url(${g.toDataURL()})`}
$('#a2').innerHTML=$('#a2').textContent.split(' ').map(m=>`<span>${m}</span>`).join(' ');const mots=$$('#a2 span');
const montre=(el,o)=>{el.style.opacity=o;el.style.visibility=o>.01?'visible':'hidden'};
const avance=el=>{const r=el.getBoundingClientRect();return clamp(-r.top/(r.height-innerHeight))};
const INTRO=.2;let t0=0;
function majFilm(now){const el=$('#film'),r=el.getBoundingClientRect();if(r.bottom<0)return;if(!t0&&((blobs[0]&&blobs[8])||now>1500))t0=now;if(t0&&intro<1)intro=clamp((now-t0)/3400);
 const s=avance(el),i1=1-Math.pow(1-intro,2.2);film=calme?s:lerp(film,s,.16);if(Math.abs(film-s)<1e-4)film=s;const t=lerp(INTRO*i1,1,clamp(film/.93));
 dessineFilm(t);
 const w=ec.offsetWidth,h=ec.offsetHeight,couvre=Math.max(innerWidth/w,innerHeight/h),large=innerWidth/innerHeight>.6?Math.min(couvre,Math.max(1,innerWidth*.62/w)):couvre;
 const z=lerp(large,Math.min(1,innerWidth/w*1),ss(.84,1,t)),dx=innerWidth/innerHeight>.9?innerWidth*.19*(1-ss(.3,.5,t)):0;ec.style.transform=`translate(calc(-50% + ${dx}px),-50%) scale(${z})`;ec.style.opacity=1-ss(.965,1,film);
 const a1=$('#a1');montre(a1,1-ss(.05,.13,film));$$('i',a1).forEach((e,i)=>e.style.setProperty('--m',Math.max(1-ss(.12+i*.07,.36+i*.07,calme?1:intro),0)-ss(.02+i*.012,.10+i*.012,film)));$('p',a1).style.opacity=$('.choix',a1).style.opacity=ss(.38,.6,calme?1:intro);
 el.style.setProperty('--v',Math.max(1-ss(.05,.14,film),ss(.44,.5,film)*(1-ss(.68,.74,film))*.4));
 const k=(film-.44)/.2;montre($('#a2'),ss(.43,.47,film)*(1-ss(.68,.74,film)));mots.forEach((m,i)=>m.style.opacity=lerp(.1,1,clamp((k*mots.length-i)/3)));
 const o3=ss(.77,.82,film)*(1-ss(.94,.985,film));montre($('#a3'),o3);$$('#a3 h2 span').forEach((e,i)=>e.style.transform=`translateX(${(i?1:-1)*(1-ss(.77,.86,film))*24+(i?-1:1)*ss(.92,1,film)*30}vw)`);
 $('#fil').style.setProperty('--p',film)}

/* ---------- meilleures ventes : une photo éclate, la suivante se rassemble */
const V=['black-out-x','static-x','amnesia-hct','4x-filtre-60-xt'],rl=new Relief($('#relief'));
$('#noms').innerHTML=V.map(i=>`<b>${par[i].nom}</b>`).join('');
$('#fiches').innerHTML=V.map(i=>`<article><div><p>${par[i].cat}</p><h3><a href="#p-${i}">${par[i].nom}</a></h3></div><p class="prix"><small>dès</small> ${par[i].prix} € <small>/g</small></p><button type="button" class="plein" data-ajout="${i}">Ajouter au panier</button></article>`).join('');
const NB=$$('#noms b'),FA=$$('#fiches article'),ajuste=(b,l,h)=>{b.style.fontSize='100px';const f=100*l/b.offsetWidth;b.style.fontSize=f+'px';b.k=h/(f*.8)};
let lx=.6,ly=.6,vx=0;addEventListener('pointermove',e=>{lx=(e.clientX/innerWidth-.5)*1.7;ly=(.5-e.clientY/innerHeight)*1.7;vx=performance.now()},{passive:true});
const lampe=(now,p)=>{const auto=[Math.cos(p*4.4+now*.00035)*.95,.35+Math.sin(p*3.1+now*.0005)*.6],k=clamp(1-(now-vx-900)/900)*(vx?1:0);return[lerp(auto[0],lx,k),lerp(auto[1],ly,k),.42]};
let vp=0,tav=0,lent=0;const allege=now=>{const d=now-tav;tav=now;if(d>0&&d<200)lent=lerp(lent,d,.05);if(lent>26&&Relief.d>1){Relief.d=Math.max(1,Relief.d-.35);lent=16}};
function majVentes(now){const el=$('#ventes'),r=el.getBoundingClientRect();if(r.top>innerHeight*1.2||r.bottom<0){return}
 V.forEach(i=>rl.charge(i));const s=avance(el);vp=calme?s:lerp(vp,s,.18);const q=clamp((vp-.05)/.9)*(V.length)-.0,arr=1-ss(-.02,.09,vp-(r.top>0?r.top/innerHeight:0)*.1);
 allege(now);rl.vide();const T=Math.min(innerWidth*(innerWidth<700?1.02:.5),innerHeight*.66);
 V.forEach((id,i)=>{const d=q-i,ent=i?1-ss(-.24,.10,d):arr,sor=i<V.length-1?ss(.72,1.06,d):0,e=Math.max(ent,sor),vis=d>-.26&&d<1.08||(!i&&d<.5);
  const cote=innerWidth>900?.0:0;if(vis&&e<.999)rl.dessine(id,{e,t:T*lerp(1,1.12,clamp(d)),y:.13,x:cote,rot:lerp(-.16,.16,clamp(d))*(i%2?-1:1),lum:lampe(now,vp*3+i),op:1-ss(.8,1,e),tps:now/1000});
  const o=ss(0,.16,d+(i?0:.2))*(1-(i<V.length-1?ss(.74,.88,d):0))*(i?1:1-arr);NB[i].style.opacity=o;NB[i].style.transform=`translate(calc(-50% + ${(0.45-d)*9}vw),-50%) scaleY(${lerp(1.5,1,o)*NB[i].k})`;
  FA[i].style.visibility=o>.3?'visible':'hidden';FA[i].style.opacity=o;FA[i].style.transform=`translateY(${(1-o)*40}px)`})}

/* ---------- ruban, étapes, QR, villes */
const RAY=['Fleurs','Résines','Huiles','Alimentaires','Vape','E-liquide','Accessoires'];$('#ruban').innerHTML=[...RAY,...RAY].map((r,i)=>`<span${i>6?' aria-hidden="true"':''}>${r}</span>`).join('');
let rx=0,ys=scrollY,vit=0;
const qr=$('#qr').getContext('2d'),Q=29,cases=[];{let g=7;const al=()=>(g=(g*16807)%2147483647)/2147483647,oeil=(x,y)=>[[0,0],[Q-7,0],[0,Q-7]].some(([a,b])=>x>=a-1&&x<=a+7&&y>=b-1&&y<=b+7);
 for(const[a,b]of[[0,0],[Q-7,0],[0,Q-7]])for(let y=0;y<7;y++)for(let x=0;x<7;x++)if(x%6===0||y%6===0||(x>1&&x<5&&y>1&&y<5))cases.push([a+x,b+y,al(),al()]);
 for(let y=0;y<Q;y++)for(let x=0;x<Q;x++)if(!oeil(x,y)&&al()>.5&&!(Math.abs(x-14)<4&&Math.abs(y-14)<4))cases.push([x,y,al(),al()])}
let qv=-1;function majQR(k){if(Math.abs(k-qv)<.002)return;qv=k;const c=580/Q;qr.clearRect(0,0,580,580);for(const[x,y,a,b]of cases){const e=1-ss(a*.45,a*.45+.55,k),s=c*(1-e*.7)+.6;qr.save();qr.translate((x+.5)*c+(a-.5)*900*e,(y+.5)*c+(b-.5)*900*e-120*e);qr.rotate(e*(b-.5)*8);qr.fillStyle=(x+y)%9===4&&e>.02?'#f0642a':'#0a0710';qr.fillRect(-s/2,-s/2,s,s);qr.restore()}
 qr.fillStyle='#8d5bff';const z=c*2.4*ss(.7,1,k);qr.beginPath();qr.arc(290,290,z,0,7);qr.fill()}
const pas=$$('.pas'),clic=$$('.clics i'),vil=$$('.ville');
function majReste(now){const dy=scrollY-ys;ys=scrollY;vit=lerp(vit,dy,.12);
 const b=$('#bande').getBoundingClientRect();if(b.top<innerHeight&&b.bottom>0){const R=$('#ruban'),m=R.scrollWidth/2;rx=(rx-(calme?0:1.1)-vit*.9)%m;if(rx>0)rx-=m;R.style.transform=`translateX(${rx}px) skewX(${clamp(vit*-.22,-16,16)}deg)`}
 pas.forEach((p,i)=>{const r=p.getBoundingClientRect();if(r.top>innerHeight||r.bottom<0)return;const k=1-clamp(r.top/innerHeight);$('h3',p).style.setProperty('--s',lerp(.25,1,ss(.15,.95,k)));
  if(i===1){const sv=pas[2].getBoundingClientRect().top/innerHeight,c=(k-.55)*2.2;clic.forEach((e,j)=>e.style.setProperty('--c',calme?.75:Math.max(0,ss(j*.24,j*.24+.3,c)*.72+(sv>.9?Math.sin(now/260-j*1.1)*.05:0))))}
  if(i===2)majQR(calme?1:ss(.45,1,k))});
 {const tp=pas.find(p=>{const r=p.getBoundingClientRect();return r.top<40&&r.bottom>60}),fi=$('.fin').getBoundingClientRect().top<40;$('#haut').classList.toggle('jour',!!tp&&!fi)}
 vil.forEach((v,i)=>{const r=v.getBoundingClientRect();if(r.top>innerHeight||r.bottom<0)return;const k=1-(r.top+r.height)/(innerHeight+r.height);v.style.setProperty('--x',(i?lerp(150,-50,k):lerp(-50,150,k))+'%')})}

/* ---------- les autres écrans */
const cartes=l=>`<div class="grille">${l.map(p=>`<article class="carte"><a href="#p-${p.id}"><span class="photo"><img src="v/${p.id}.webp" alt="${p.nom}" width="400" height="400" loading="lazy" decoding="async"></span><p>${p.cat}</p><span class="nomp">${p.nom}</span></a><div class="bas"><span class="prix"><small>dès</small> ${p.prix} € <small>/g</small></span><button type="button" class="plus" data-ajout="${p.id}" aria-label="Ajouter au panier : ${p.nom}">+</button></div></article>`).join('')}</div>`;
const SOUS={fleurs:['Fleurs','Indoor, greenhouse, outdoor.',['Fleurs +','Fleurs CBD']],resines:['Résines','Pollens et extractions.',['Résines +','Résines']]};let filtre='Tout',tri='';
function rayon(r){const[n,s,c]=SOUS[r],el=$('#v-rayon');let l=P.filter(p=>p.rayon===r&&(filtre==='Tout'||p.cat===filtre));if(tri==='Prix croissant')l=[...l].sort((a,b)=>num(a.prix)-num(b.prix));if(tri==='Prix décroissant')l=[...l].sort((a,b)=>num(b.prix)-num(a.prix));if(tri==='A → Z')l=[...l].sort((a,b)=>a.nom.localeCompare(b.nom,'fr'));
 el.innerHTML=`<div class="entete"><p>Le rayon</p><h1>${n}</h1><p>${s}</p></div><div class="filtres">${['Tout',...c].map(f=>`<button type="button" data-f="${f}" aria-pressed="${f===filtre}">${f}</button>`).join('')}<span class="trou"></span>${['Prix croissant','Prix décroissant','A → Z'].map(f=>`<button type="button" data-t="${f}" aria-pressed="${f===tri}">${f}</button>`).join('')}</div>${cartes(l)}`;
 $('.filtres',el).onclick=e=>{const b=e.target.closest('button');if(!b)return;const x=$('.filtres',el).scrollLeft;if(b.dataset.f)filtre=b.dataset.f;else tri=tri===b.dataset.t?'':b.dataset.t;passe(()=>{rayon(r);$('.filtres',el).scrollLeft=x})}}
let rp=null,actif=null,naiss=0;
function produit(id){const p=par[id],el=$('#v-produit'),B=bornes(p);let g=1;actif=id;naiss=performance.now();
 el.innerHTML=`<div class="scene"><b aria-hidden="true">${p.nom}</b><canvas id="reliefp" role="img" aria-label="Photo de ${p.nom}"></canvas><div class="titre"><div><p>${p.cat}</p><h1>${p.nom}</h1></div><p class="prix"><small>dès</small> ${p.prix} € <small>/g</small></p></div></div>
 <div class="achat"><div><h2>Plus vous en prenez, moins c'est cher</h2>${B.map((b,i)=>`<button type="button" class="palier" data-g="${b.min}" style="--w:${b.prix/B[0].prix*100}"><span>${b.t}</span><i></i><b>${eur(b.prix)} /g</b></button>`).join('')}</div>
 <div><h2>Quantité</h2><div class="qte"><button type="button" data-d="-1" aria-label="Moins">−</button><output id="qg"></output><button type="button" data-d="1" aria-label="Plus">+</button></div><div class="total"><span id="dt"></span><span class="prix" id="tt"></span></div><button type="button" class="plein" id="aj" data-ajout="${id}">Ajouter au panier</button>
 <ul><li>Retrait en boutique ou livraison à domicile — à choisir au panier.</li><li>Produit non destiné aux mineurs ni aux femmes enceintes ou allaitantes.</li><li>Ne pas conduire après consommation. Tenir hors de portée des enfants.</li><li>Produit de bien-être, sans finalité thérapeutique : ne se substitue pas à un avis médical.</li></ul></div></div>
 <section class="suite"><h2>Dans le même rayon</h2>${cartes(P.filter(x=>x.rayon===p.rayon&&x.id!==id).slice(0,4))}</section>`;
 const maj=()=>{const c=auGramme(p,g);$('#qg').textContent=g+' g';$('#dt').textContent=`${g} g × ${eur(c)} /g`;$('#tt').textContent=eur(c*g);$('#aj').dataset.g=g;$$('.palier',el).forEach((b,i)=>b.setAttribute('aria-pressed',g>=B[i].min&&(!B[i+1]||g<B[i+1].min)))};maj();
 el.onclick=e=>{const d=e.target.closest('[data-d]'),l=e.target.closest('.palier');if(d)g=clamp(g+ +d.dataset.d,1,200);if(l)g=+l.dataset.g;if(d||l)maj()};
 rp?.g?.getExtension('WEBGL_lose_context')?.loseContext();rp=new Relief($('#reliefp'));const b=$('.scene b',el);document.fonts.ready.then(()=>{ajuste(b,innerWidth*.96,innerHeight*(innerWidth>innerHeight?.5:.62));b.style.transform=`translate(-50%,-50%) scaleY(${b.k})`})}
function majProduit(now){if(!rp?.ok)return;const r=rp.cv.getBoundingClientRect();if(r.bottom<0)return;rp.vide();const k=(now-naiss)/1500,s=clamp(-r.top/r.height);rp.dessine(actif,{e:Math.max(calme?0:1-ss(0,1,k),ss(.35,1.1,s)*.8),t:Math.min(innerWidth*1.02,innerHeight*.62),y:.12,rot:Math.sin(now/3800)*.07,lum:lampe(now,now/9000),op:1,tps:now/1000})}
$('#v-boutiques').innerHTML=`<div class="entete"><p>Le réseau</p><h1>Boutiques</h1></div>`+['Lorient','Quimper'].map(v=>`<section class="lieu"><h2>${v}</h2><p>Commandez en ligne, retirez ici le jour même.</p><p>Horaires non communiqués pour le moment.</p><div><button type="button" class="plein" data-ville="${v}">Choisir cette boutique</button></div></section>`).join('');
$('#liens').innerHTML=[['Acheter',[['Fleurs','#fleurs'],['Résines','#resines'],'Livraison & retours','Paiement sécurisé','Questions fréquentes','Nous contacter']],['Vos droits',['Droit de rétractation','Garanties légales','Réclamations & médiation','Conditions générales de vente',"Conditions d'utilisation"]],['Conformité',['Qualité, analyses & conformité','Mentions légales','Politique de confidentialité','Politique de cookies','Accessibilité']],['EF Test',[['Accueil','#accueil'],['Nos boutiques','#boutiques'],"L'app EF Test",'Devenir franchisé','Plan du site']]].map(([t,l])=>`<div><h3>${t}</h3>${l.map(x=>Array.isArray(x)?`<a href="${x[1]}">${x[0]}</a>`:`<span>${x}</span>`).join('')}</div>`).join('');
if(lieu)choisirVille(lieu);

/* ---------- passage d'un écran à l'autre */
const passe=f=>document.startViewTransition&&!calme?document.startViewTransition(f):f();
let vue='accueil',yAcc=0;
function route(prem){const h=location.hash.slice(1)||'accueil',id=h.startsWith('p-')&&par[h.slice(2)]?h.slice(2):null,v=id?'produit':SOUS[h]?'rayon':h==='boutiques'?'boutiques':'accueil';
 const f=()=>{if(vue==='accueil'&&v!=='accueil')yAcc=prem?0:scrollY;for(const n of['accueil','rayon','produit','boutiques'])$('#v-'+n).hidden=n!==v;actif=null;if(v==='rayon'){filtre='Tout';tri='';rayon(h)}if(id)produit(id);$('#haut').classList.remove('jour');scrollTo(0,v==='accueil'&&!prem?yAcc:0);vue=v;dernier='';mesure()};prem?f():passe(f)}
function mesure(){if(vue==='accueil')NB.forEach(b=>ajuste(b,innerWidth*.97,innerHeight*.6))}
addEventListener('hashchange',()=>route());let larg=innerWidth;addEventListener('resize',()=>{if(innerWidth!==larg){larg=innerWidth;mesure()}});document.fonts.ready.then(mesure);
if('scrollRestoration'in history)history.scrollRestoration='manual';
function tour(now){if(vue==='accueil'){majFilm(now);majVentes(now);majReste(now)}else if(vue==='produit')majProduit(now);requestAnimationFrame(tour)}
route(true);requestAnimationFrame(tour);
}

// ouvrir directement un morceau de l'accueil (page de comparaison)
addEventListener('load',()=>{const e=['#ventes','#retrait'].includes(location.hash)&&document.querySelector(location.hash);if(e)setTimeout(()=>scrollTo(0,e.offsetTop+innerHeight*.9),350)});
