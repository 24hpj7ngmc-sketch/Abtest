{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],P=window.PRODUITS,par=Object.fromEntries(P.map(p=>[p.id,p]));
const ss=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)},lerp=(a,b,k)=>a+(b-a)*k,clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const calme=matchMedia('(prefers-reduced-motion:reduce)').matches,num=s=>parseFloat(s.replace(',','.')),eur=n=>n.toFixed(2).replace('.',',')+' €';
const garde={lire(k,d){try{return JSON.parse(localStorage.getItem('ps3-'+k))??d}catch{return d}},ecrire(k,v){try{localStorage.setItem('ps3-'+k,JSON.stringify(v))}catch{}}};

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
 L.innerHTML=ids.map(i=>`<div class="ligne"><img src="../../v/${i}.webp" alt=""><div><span class="nomp">${par[i].nom}</span><div class="q"><button type="button" data-m="${i}" aria-label="Retirer un gramme de ${par[i].nom}">−</button><span>${panier[i]} g</span><button type="button" data-p="${i}" aria-label="Ajouter un gramme de ${par[i].nom}">+</button></div></div><b>${eur(auGramme(par[i],panier[i])*panier[i])}</b></div>`).join('')
 +`<p style="margin-top:14px;font-weight:700">Choisir ma boutique</p><div class="ou">${choixVilles()}</div><div class="somme"><span>Total</span><b>${eur(tot)}</b></div><button type="button" class="plein" id="commander">Continuer</button>`}
const choixVilles=()=>['Lorient','Quimper','Livraison'].map(v=>`<button type="button" data-ville="${v}" aria-pressed="${lieu===v}">${v}</button>`).join(''),lignes=()=>Object.keys(panier).map(i=>`<div class="ligne"><img src="../../v/${i}.webp" alt=""><div><span class="nomp">${par[i].nom}</span>${panier[i]} g</div><b>${eur(auGramme(par[i],panier[i])*panier[i])}</b></div>`).join(''),total=()=>Object.keys(panier).reduce((s,i)=>s+auGramme(par[i],panier[i])*panier[i],0);
function choisirVille(v){lieu=v;garde.ecrire('lieu',v);$$('[data-ville]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.ville===v));const l=v==='Livraison';$('#e1').textContent=l?'Chez vous':v||'Boutique';$('#e3').textContent=l?'Livraison':'Retrait';if(vue==='retrait')retrait()}
function ajoute(id,g,depuis){panier[id]=(panier[id]||0)+g;dessinePanier();
 const c=$('#bpanier').getBoundingClientRect(),d=depuis.getBoundingClientRect();if(calme||!document.body.animate)return dlg.showModal();
 const im=new Image;im.src=`../../v/${id}.webp`;im.className='vol';document.body.append(im);const x0=innerWidth/2,y0=Math.min(d.top-120,innerHeight*.5),x1=c.left+c.width/2,y1=c.top+c.height/2;
 im.animate([{transform:`translate(${x0}px,${y0}px) scale(1.15)`,opacity:0},{transform:`translate(${x0}px,${y0-30}px) scale(1.25) rotate(-8deg)`,opacity:1,offset:.25},{transform:`translate(${x1}px,${y1}px) scale(.08) rotate(200deg)`,opacity:1}],{duration:850,easing:'cubic-bezier(.6,0,.3,1)'}).onfinish=()=>{im.remove();$('#bpanier').animate([{transform:'scale(1)'},{transform:'scale(1.16)'},{transform:'scale(1)'}],320)}}
$('#bpanier').onclick=()=>{dessinePanier();dlg.showModal()};$('#fermer').onclick=()=>dlg.close();
dlg.addEventListener('click',e=>{const t=e.target;if(t===dlg)return dlg.close();if(t.closest('a'))return dlg.close();
 const m=t.dataset?.m,p=t.dataset?.p;if(m){if(--panier[m]<1)delete panier[m];dessinePanier()}if(p){panier[p]++;dessinePanier()}
 if(t.id==='commander'){dlg.close();location.hash='retrait'}});
document.addEventListener('click',e=>{const v=e.target.closest('[data-ville]');if(v)choisirVille(v.dataset.ville);const a=e.target.closest('[data-ajout]');if(a)ajoute(a.dataset.ajout,+(a.dataset.g||1),a)});
bouton();

/* ---------- film : il joue tout seul derrière le menu */
const N=113,ec=$('#ecran'),cx=ec.getContext('2d',{alpha:false}),blobs=Array(N),bm=new Map,lo=new Map,encours=new Set;let dernier='';
// le film arrive en 5 paquets : le début d'abord, puis de plus en plus d'images entre les images
let filmLance=false;const chargeFilm=async()=>{if(filmLance)return;filmLance=true;for(let k=0;k<(navigator.connection?.saveData?3:5);k++)try{const r=await fetch(`../../film-${k}.json`);if(!r.ok)continue;for(const[i,t]of await r.json()){const c=atob(t),u=new Uint8Array(c.length);for(let j=0;j<c.length;j++)u[j]=c.charCodeAt(j);blobs[i]=new Blob([u],{type:'image/webp'})}dernier='';if(k<2)for(let i=0;i<N;i+=4)if(blobs[i]&&!lo.has(i))await createImageBitmap(blobs[i],{resizeWidth:320,resizeHeight:694}).then(b=>lo.set(i,b)).catch(()=>{})}catch{}};
function decode(i){if(!blobs[i]||bm.has(i)||encours.has(i))return;encours.add(i);createImageBitmap(blobs[i]).then(b=>{bm.set(i,b);dernier=''}).catch(()=>{}).finally(()=>encours.delete(i))}
const img=k=>bm.get(k)||lo.get(k),voisin=(i,s)=>{for(let k=i;k>=0&&k<N;k+=s)if(img(k))return k;return -1};
function dessineFilm(t){const x=t*(N-1),i=Math.floor(x);if(encours.size<6)for(let d=0;d<6;d++){if(i+d<N)decode(i+d);if(d<4&&i-d>=0)decode(i-d)}
 if(bm.size>15)for(const k of bm.keys())if(Math.abs(k-i)>7){bm.get(k).close?.();bm.delete(k)}
 const a=voisin(i,-1),b=voisin(Math.min(N-1,i+1),1);if(a<0&&b<0)return;const k=a<0?1:b<0?0:(x-a)/(b-a),cle=a+'|'+b+'|'+k.toFixed(2)+bm.has(a)+bm.has(b);if(cle===dernier)return;dernier=cle;if(!calme)$('#grain').style.transform=`translate(${Math.random()*120}px,${Math.random()*120}px)`;
 cx.globalAlpha=1;cx.drawImage(img(a<0?b:a),0,0,640,1388);if(a>=0&&b>=0&&k>.01){cx.globalAlpha=clamp(k);cx.drawImage(img(b),0,0,640,1388)}}
{const g=document.createElement('canvas');g.width=g.height=128;const c=g.getContext('2d'),d=c.createImageData(128,128);for(let i=0;i<d.data.length;i+=4){d.data[i]=d.data[i+1]=d.data[i+2]=Math.random()*255;d.data[i+3]=Math.random()*150}c.putImageData(d,0,0);$('#grain').style.backgroundImage=`url(${g.toDataURL()})`}
const vilE=$('#choixville');let zf=1,zc=1,fx=calme?36:0,ta=0,pause=0,plonge=null;const menu=$('#menu'),noir=$('#noir');
const vitesse=x=>x<28?9:x<54?lerp(9,4.6,ss(28,36,x)):lerp(4.6,9.5,ss(54,64,x))*(1-.55*ss(98,112,x));   // images par seconde : lent quand la fleur est belle à voir
function majFilm(now){const dt=clamp((now-ta)/1000,0,.06);ta=now;if(blobs[0]||now>600)(vilE.hidden?menu:vilE).classList.add('la');
 zf=lerp(zf,zc,.07);let zoom=zf,o=1;if(plonge){const k=clamp((now-plonge.t)/950);fx=lerp(plonge.de,plonge.a,k*k*(3-2*k));zoom=zf+1.5*k*k*k;noir.style.opacity=ss(.72,1,k);if(k>=1&&!plonge.fini){plonge.fini=true;location.hash=plonge.vers}}
 else if(!calme&&blobs[0]){const lim=voisinB(Math.floor(fx)+1);if(fx<N-1){if(lim>0)fx=Math.min(N-1,fx+vitesse(fx)*dt)}else{pause+=dt;o=1-ss(1.6,2.7,pause);if(pause>2.9){fx=0;pause=0;dernier=''}}}
 const t=fx/(N-1);dessineFilm(t);
 const w=ec.offsetWidth,h=ec.offsetHeight,couvre=Math.max(innerWidth/w,innerHeight/h),large=innerWidth/innerHeight>.6?Math.min(couvre,Math.max(1,innerWidth*.62/w)):couvre;
 const z=lerp(large,Math.min(1.12,innerWidth/w*1.12),ss(.84,1,t))*zoom,dx=innerWidth/innerHeight>.9?innerWidth*.2:0;ec.style.transform=`translate(calc(-50% + ${dx}px),-50%) scale(${z})`;ec.style.opacity=o}
const voisinB=i=>{for(let k=i;k<N;k++)if(blobs[k])return k;return -1};
// les rayons sous chaque mot du menu
const bas=l=>l.reduce((a,b)=>num(b.prix)<num(a.prix)?b:a).prix,pli=(k,href,i,t,sous,prix)=>`<a class="pli" style="--i:${k}" href="#${href}"><img src="../../v/${i}.webp" alt=""><span>${t}<small>${sous}</small></span>${prix?`<b><small>dès</small> ${prix} €</b>`:''}</a>`;
function deplis(){const F=P.filter(p=>p.rayon==='fleurs'),R=P.filter(p=>p.rayon==='resines'),c=(l,x)=>l.filter(p=>p.cat===x),n=l=>l.length+' produits',D={
 fleurs:pli(0,'fleurs-plus','cali-x','Fleurs +',n(c(F,'Fleurs +')),bas(c(F,'Fleurs +')))+pli(1,'fleurs-cbd','gusher','Fleurs CBD',n(c(F,'Fleurs CBD')),bas(c(F,'Fleurs CBD')))+pli(2,'fleurs','pulsar','Tout voir',n(F),bas(F)),
 resines:pli(0,'resines-plus','dry-ice-x','Résines +',n(c(R,'Résines +')),bas(c(R,'Résines +')))+pli(1,'resines-simples','4x-filtre-60-xt','Résines',n(c(R,'Résines')),bas(c(R,'Résines')))+pli(2,'resines','static-x','Tout voir',n(R),bas(R)),
 ventes:['black-out-x','static-x','amnesia-hct'].map((i,k)=>pli(k,'p-'+i,i,par[i].nom,par[i].cat,par[i].prix)).join('')+pli(3,'ventes','4x-filtre-60-xt','Tout voir','Nos meilleures ventes',''),
 boutiques:['Lorient','Quimper'].map((v,k)=>`<button type="button" class="pli" style="--i:${k}" data-ville="${v}" aria-pressed="${lieu===v}"><span>${v}<small>Retrait gratuit le jour même</small></span></button>`).join('')+`<button type="button" class="pli" style="--i:2" data-ville="Livraison" aria-pressed="${lieu==='Livraison'}"><span>Livraison<small>En France métropolitaine</small></span></button><a class="pli" style="--i:3" href="#boutiques"><span>Le retrait<small>Comment ça marche</small></span></a>`};
 for(const li of $$('#menu li'))$('.plis>div',li).innerHTML=D[li.dataset.k]}
deplis();
const ouvre=li=>{$$('#menu li').forEach(x=>{const o=x===li;x.classList.toggle('ouvert',o);$('.mot',x).setAttribute('aria-expanded',o)});menu.classList.toggle('deplie',!!li);zc=li?1.32:1};
const plonger=vers=>{plonge={t:performance.now(),de:fx,a:fx<70?Math.max(fx+22,72):Math.min(N-1,fx+16),vers}};
menu.addEventListener('click',e=>{if(plonge)return;const m=e.target.closest('.mot');if(m){const li=m.closest('li');return ouvre(li.classList.contains('ouvert')?null:li)}
 const a=e.target.closest('a');if(!a||e.metaKey||e.ctrlKey||e.shiftKey||calme)return;e.preventDefault();a.classList.add('pris');menu.classList.add('part');plonger(a.hash.slice(1))});
vilE.addEventListener('click',e=>{const b=e.target.closest('[data-lieu]');if(!b||vilE.classList.contains('part'))return;b.classList.add('pris');vilE.classList.add('part');choisirVille(b.dataset.lieu);zc=1.5;setTimeout(()=>{if(location.hash==='#accueil'||!location.hash)route();else location.hash='accueil'},calme?0:520)});

/* ---------- lumière, étagères, vitrine */
const rl=new Relief(Object.assign(document.createElement('canvas'),{ariaHidden:'true'}));
let lx=.6,ly=.6,vx=0;addEventListener('pointermove',e=>{lx=(e.clientX/innerWidth-.5)*1.7;ly=(.5-e.clientY/innerHeight)*1.7;vx=performance.now()},{passive:true});
const lampe=now=>{const auto=[Math.sin(now*.0006)*.75,.75+Math.sin(now*.0004)*.12],k=clamp(1-(now-vx-900)/900)*(vx?1:0);return[lerp(auto[0],lx,k),lerp(auto[1],ly,k),.5]};
let tav=0,lent=0;const allege=now=>{const d=now-tav;tav=now;if(d>0&&d<200)lent=lerp(lent,d,.05);if(lent>26&&Relief.d>1){Relief.d=Math.max(1,Relief.d-.35);lent=16}};
// où poser la photo pour qu'elle touche l'étagère : T taille de l'image carrée, r le rectangle du produit
function place(id,sc){const[a,b,c,d]=par[id].b,W=sc.clientWidth,H=sc.clientHeight,bas=H-43,T=Math.min((bas-126)/(d-b),Math.min(W*.86,620)/(c-a)),w=(c-a)*T,h=(d-b)*T,l=(W-w)/2,xc=l+w/2-((a+c)/2-.5)*T,yc=bas-(d-.5)*T;return{T,x:xc/W*2-1,y:1-2*yc/H,r:[l,bas-h,w,h]}}
const fixe=(el,[l,t,w,h])=>{Object.assign(el.style,{left:l+'px',top:t+'px',width:w+'px',height:h+'px'})};
const vitrine=(id,img)=>`<div class="scene" data-id="${id}">${img?`<img src="../../v/${id}.webp" alt="${par[id].nom}">`:''}<div class="ombre"></div><div class="planche"></div></div>`;
function regle(sc){const p=sc.p=place(sc.dataset.id,sc),im=$('img',sc);if(im)fixe(im,p.r);$('.ombre',sc).style.width=p.r[2]*.86+'px'}
const V=['black-out-x','static-x','amnesia-hct','4x-filtre-60-xt'],vus=new Set;let scene=null,naiss=0,eclat=false;
function eclaire(sc,ec,t=performance.now()){if(scene===sc)return;scene?.classList.remove('vit');scene=sc;if(!sc)return rl.cv.remove();naiss=t;eclat=ec;rl.charge(sc.dataset.id);sc.append(rl.cv);if(!sc.p)regle(sc)}
function majScene(now){if(!scene||!rl.ok)return;const r=scene.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)return;const id=scene.dataset.id,p=scene.p,k=(now-naiss)/1000;allege(now);rl.vide();if(k<0||rl.t[id]?.pret<2)return;scene.classList.add('vit');
 rl.dessine(id,{e:eclat&&!calme?1-ss(0,1.35,k):0,t:p.T,x:p.x,y:p.y,lum:lampe(now),jour:lerp(.1,1.15,calme?1:ss(0,.7,k)),teinte:.32*ss(0,.9,k),op:1,tps:now/1000})}
$('#v-ventes').innerHTML=`<div class="entete"><p>Les incontournables</p><h1>Nos meilleures ventes</h1><p>Les produits que le réseau vend le plus, disponibles en retrait immédiat.</p></div>`+V.map(i=>`<article class="cas">${vitrine(i,1)}<div class="info"><div><p>${par[i].cat}</p><h2><a href="#p-${i}">${par[i].nom}</a></h2></div><p class="prix"><small>dès</small> ${par[i].prix} € <small>/g</small></p><button type="button" class="plein" data-ajout="${i}">Ajouter au panier</button></div></article>`).join('')
 +`<div class="suitev"><p>Retrouver à nouveau tous les produits disponible en boutique en ligne également. N'hésitez pas en profiter dès aujourd'hui</p><a class="plein" href="#fleurs">Voir les fleurs</a><a class="plein" href="#resines">Voir les résines</a></div>`;
const SC=$$('#v-ventes .scene');
function majVentes(){let m=null,d=1e9;for(const s of SC){const r=s.getBoundingClientRect(),e=Math.abs(r.top+r.height/2-innerHeight*.45);if(e<d&&r.top<innerHeight*.8&&r.bottom>innerHeight*.2){d=e;m=s}}if(m&&m!==scene){eclaire(m,!vus.has(m));vus.add(m);SC.forEach(s=>s.classList.toggle('allume',s===m))}}

/* ---------- retrait : trois étapes et le QR code */
const qr=$('#qr').getContext('2d'),Q=29,cases=[];{let g=7;const al=()=>(g=(g*16807)%2147483647)/2147483647,oeil=(x,y)=>[[0,0],[Q-7,0],[0,Q-7]].some(([a,b])=>x>=a-1&&x<=a+7&&y>=b-1&&y<=b+7);
 for(const[a,b]of[[0,0],[Q-7,0],[0,Q-7]])for(let y=0;y<7;y++)for(let x=0;x<7;x++)if(x%6===0||y%6===0||(x>1&&x<5&&y>1&&y<5))cases.push([a+x,b+y,al(),al()]);
 for(let y=0;y<Q;y++)for(let x=0;x<Q;x++)if(!oeil(x,y)&&al()>.5&&!(Math.abs(x-14)<4&&Math.abs(y-14)<4))cases.push([x,y,al(),al()])}
let qv=-1;function majQR(k){if(Math.abs(k-qv)<.002)return;qv=k;const c=580/Q;qr.clearRect(0,0,580,580);for(const[x,y,a,b]of cases){const e=1-ss(a*.45,a*.45+.55,k),s=c*(1-e*.7)+.6;qr.save();qr.translate((x+.5)*c+(a-.5)*900*e,(y+.5)*c+(b-.5)*900*e-120*e);qr.rotate(e*(b-.5)*8);qr.fillStyle=(x+y)%9===4&&e>.02?'#f0642a':'#0a0710';qr.fillRect(-s/2,-s/2,s,s);qr.restore()}
 qr.fillStyle='#8d5bff';const z=c*2.4*ss(.7,1,k);qr.beginPath();qr.arc(290,290,z,0,7);qr.fill()}
const pas=$$('.pas'),clic=$$('.clics i');
function majRetrait(now){pas.forEach((p,i)=>{const r=p.getBoundingClientRect();if(r.top>innerHeight||r.bottom<0)return;const k=1-clamp(r.top/innerHeight);$('h3',p).style.setProperty('--s',calme?1:lerp(.25,1,ss(.15,.95,k)));
  if(i===1){const c=(k-.4)*1.9;clic.forEach((e,j)=>e.style.setProperty('--c',calme?.75:Math.max(0,ss(j*.24,j*.24+.3,c)*.72+Math.sin(now/260-j*1.1)*.05*ss(.5,1,c))))}
  if(i===2)majQR(calme?1:ss(.3,.9,k))});}

/* ---------- les autres écrans */
const large=()=>document.documentElement.clientWidth,parEtage=()=>large()<560?3:large()<1000?4:6;
const etageres=l=>{const n=parEtage(),R=[];for(let i=0;i<l.length;i+=n)R.push(l.slice(i,i+n));return R.map(r=>`<div class="etagere" style="--n:${n}">${r.map(p=>`<article class="pose"><a href="#p-${p.id}"><span class="obj"><img src="../../v/${p.id}.webp" alt="" decoding="async"></span><span class="nomp">${p.nom}</span></a><div class="etiq"><span>${p.prix} €</span><button type="button" class="plus" data-ajout="${p.id}" aria-label="Ajouter au panier : ${p.nom}">+</button></div></article>`).join('')}<div class="planche"></div></div>`).join('')};
// chaque étagère s'allume quand elle arrive à l'écran, l'une après l'autre
const oeil=new IntersectionObserver(L=>{let d=0;for(const x of L)if(x.isIntersecting){x.target.style.setProperty('--d',(d++*.16)+'s');x.target.classList.add('allume');oeil.unobserve(x.target)}},{rootMargin:'0px 0px -12% 0px'}),guette=el=>$$('.etagere',el).forEach(x=>oeil.observe(x));
const SOUS={fleurs:['Fleurs','Indoor, greenhouse, outdoor.',['Fleurs +','Fleurs CBD']],resines:['Résines','Pollens et extractions.',['Résines +','Résines']]};let filtre='Tout',tri='';const SLUG={fleurs:['fleurs','Tout'],'fleurs-plus':['fleurs','Fleurs +'],'fleurs-cbd':['fleurs','Fleurs CBD'],resines:['resines','Tout'],'resines-plus':['resines','Résines +'],'resines-simples':['resines','Résines']},slug=(r,f)=>Object.keys(SLUG).find(k=>SLUG[k][0]===r&&SLUG[k][1]===f);
function rayon(h){const r=SLUG[h][0];filtre=SLUG[h][1];const[n,s,c]=SOUS[r],el=$('#v-rayon');let l=P.filter(p=>p.rayon===r&&(filtre==='Tout'||p.cat===filtre));if(tri==='Prix croissant')l=[...l].sort((a,b)=>num(a.prix)-num(b.prix));if(tri==='Prix décroissant')l=[...l].sort((a,b)=>num(b.prix)-num(a.prix));if(tri==='A → Z')l=[...l].sort((a,b)=>a.nom.localeCompare(b.nom,'fr'));
 el.innerHTML=`<div class="entete"><h1${filtre.length>9?' class="longt"':''}>${filtre==='Tout'?n:filtre}</h1><p>${s} Prix de départ, au gramme.</p></div><div class="filtres">${['Tout',...c].map(f=>`<a href="#${slug(r,f)}"${f===filtre?' aria-current="page"':''}>${f}</a>`).join('')}<span class="trou"></span>${['Prix croissant','Prix décroissant','A → Z'].map(f=>`<button type="button" data-t="${f}" aria-pressed="${f===tri}">${f}</button>`).join('')}</div>${etageres(l)}`;guette(el);
 $('.filtres',el).onclick=e=>{const b=e.target.closest('button');if(!b)return;const x=$('.filtres',el).scrollLeft;tri=tri===b.dataset.t?'':b.dataset.t;passe(()=>{rayon(h);$('.filtres',el).scrollLeft=x})}}
function produit(id){const p=par[id],el=$('#v-produit'),B=bornes(p);let g=1;
 el.innerHTML=`${vitrine(id)}<div class="titre"><div><p>${p.cat}</p><h1>${p.nom}</h1></div><p class="prix"><small>dès</small> ${p.prix} € <small>/g</small></p></div>
 <div class="achat"><div><h2>Plus vous en prenez, moins c'est cher</h2>${B.map((b,i)=>`<button type="button" class="palier" data-g="${b.min}" style="--w:${b.prix/B[0].prix*100}"><span>${b.t}</span><i></i><b>${eur(b.prix)} /g</b></button>`).join('')}</div>
 <div><h2>Quantité</h2><div class="qte"><button type="button" data-d="-1" aria-label="Moins">−</button><output id="qg"></output><button type="button" data-d="1" aria-label="Plus">+</button></div><div class="total"><span id="dt"></span><span class="prix" id="tt"></span></div><button type="button" class="plein" id="aj" data-ajout="${id}">Ajouter au panier</button>
 <ul><li>Retrait en boutique ou livraison à domicile — à choisir au panier.</li><li>Produit non destiné aux mineurs ni aux femmes enceintes ou allaitantes.</li><li>Ne pas conduire après consommation. Tenir hors de portée des enfants.</li><li>Produit de bien-être, sans finalité thérapeutique : ne se substitue pas à un avis médical.</li></ul></div></div>
 <section class="suite"><h2>Dans le même rayon</h2>${etageres(P.filter(x=>x.rayon===p.rayon&&x.id!==id).slice(0,parEtage()))}</section>`;
 const maj=()=>{const c=auGramme(p,g);$('#qg').textContent=g+' g';$('#dt').textContent=`${g} g × ${eur(c)} /g`;$('#tt').textContent=eur(c*g);$('#aj').dataset.g=g;$$('.palier',el).forEach((b,i)=>b.setAttribute('aria-pressed',g>=B[i].min&&(!B[i+1]||g<B[i+1].min)))};maj();
 el.onclick=e=>{const d=e.target.closest('[data-d]'),l=e.target.closest('.palier');if(d)g=clamp(g+ +d.dataset.d,1,200);if(l)g=+l.dataset.g;if(d||l)maj()};
 guette(el);const sc=$('.scene',el);sc.classList.add('allume');regle(sc);
 // le produit touché sur l'étagère vient se poser dans la vitrine
 if(vol&&vol.id===id&&!calme){const[l,t,w,h]=sc.p.r,r=vol.r,im=new Image;im.src=`../../v/${id}.webp`;im.className='volp';im.style.width=w+'px';im.style.height=h+'px';document.body.append(im);
  im.animate([{transform:`translate(${r.left}px,${r.top}px) scale(${r.width/w})`},{transform:`translate(${lerp(r.left,l,.5)}px,${Math.min(r.top,t)+(Math.abs(r.top-t))*.3-30}px) scale(${lerp(r.width/w,1.08,.62)})`,offset:.55},{transform:`translate(${l}px,${t}px) scale(1)`}],{duration:680,easing:'cubic-bezier(.45,0,.2,1)',fill:'forwards'});
  const fin=(n=0)=>{if(rl.t[id]?.pret>1||n>40){eclaire(sc,false);naiss=performance.now()-700;setTimeout(()=>im.remove(),120)}else setTimeout(fin,60,n+1)};rl.charge(id);setTimeout(fin,680)}
 else eclaire(sc,true);vol=null}
let vol=null;document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(!a||e.defaultPrevented)return;try{history.replaceState({y:scrollY},'')}catch{}const i=$('img',a);vol=a.hash.startsWith('#p-')&&i?{id:a.hash.slice(3),r:i.getBoundingClientRect()}:null});
/* ---------- étape 3 : retrait ou livraison */
let qrt=0;const qrE=$('#qr'),qrP=qrE.parentNode;
function retrait(){const el=$('#v-retrait'),l=lieu==='Livraison',vide=!Object.keys(panier).length;qrt=0;qrP.append(qrE);
 el.innerHTML=`<div class="boite"><div><h1>${l?'Livré en France métropolitaine':'Retirez le jour même'}</h1><p class="dit">${l?'Livraison à domicile.':(lieu?`Boutique de ${lieu}. `:'')+"Présentez votre QR code en boutique, c'est tout."}</p><div class="ou" style="margin-top:20px">${choixVilles()}</div></div>
 <div>${vide?'<p class="dit">Votre panier est vide. Parcourez les rayons pour le remplir.</p><a class="noir" href="#accueil">Voir les produits</a>':`${lignes()}<div class="somme"><span>Total</span><b>${eur(total())}</b></div><button type="button" class="noir" id="valider">Commander</button><p class="info" id="info" role="status"></p>`}</div></div>`;
 const b=$('#valider');if(b)b.onclick=()=>{if(!lieu){$('#info').textContent='Choisissez votre boutique.';return}$('#info').textContent="C'est une démo : aucune commande n'est envoyée."+(l?'':' Voici le QR code, pour l’exemple.');b.hidden=true;if(!l){$('#info').after(qrE);qrt=performance.now();qrE.scrollIntoView({behavior:calme?'auto':'smooth',block:'center'})}}}
$('#liens').innerHTML=[['Acheter',[['Fleurs','#fleurs'],['Résines','#resines'],['Meilleures ventes','#ventes'],'Livraison & retours','Paiement sécurisé','Questions fréquentes','Nous contacter']],['Vos droits',['Droit de rétractation','Garanties légales','Réclamations & médiation','Conditions générales de vente',"Conditions d'utilisation"]],['Conformité',['Qualité, analyses & conformité','Mentions légales','Politique de confidentialité','Politique de cookies','Accessibilité']],['EF Test',[['Accueil','#accueil'],['Nos boutiques','#boutiques'],"L'app EF Test",'Devenir franchisé','Plan du site']]].map(([t,l])=>`<div><h3>${t}</h3>${l.map(x=>Array.isArray(x)?`<a href="${x[1]}">${x[0]}</a>`:`<span>${x}</span>`).join('')}</div>`).join('');

/* ---------- passage d'un écran à l'autre */
const passe=f=>document.startViewTransition&&!calme?document.startViewTransition(f):f();
let vue='',ici='';const TITRES={accueil:'EF Test',ventes:'Meilleures ventes',boutiques:'Boutiques',retrait:'Retrait'};
function route(prem){const h=location.hash.slice(1)||'accueil',id=h.startsWith('p-')&&par[h.slice(2)]?h.slice(2):null,v=id?'produit':SLUG[h]?'rayon':TITRES[h]?h:'accueil',ville=v==='accueil'&&(h==='ville'||!lieu),depuisMenu=!!plonge,y=history.state?.y||0;
 const f=()=>{scene?.classList.remove('vit');eclaire(null);for(const n of['accueil','rayon','ventes','produit','boutiques','retrait'])$('#v-'+n).hidden=n!==v;document.body.classList.toggle('nu',v==='accueil');vue=v;ici=h;
  document.title=v==='accueil'?'EF Test':(id?par[id].nom:TITRES[h]||(SLUG[h][1]==='Tout'?SOUS[h][0]:SLUG[h][1]))+' · EF Test';const et=ville||v==='boutiques'?0:v==='retrait'?2:1;$$('#etapes a').forEach((a,i)=>i===et?a.setAttribute('aria-current','step'):a.removeAttribute('aria-current'));
  scrollTo(0,0);if(v==='rayon'){tri='';rayon(h)}if(v==='ventes'){SC.forEach(s=>{s.classList.remove('allume');regle(s)})}if(v==='retrait')retrait();if(v==='boutiques')qrP.append(qrE);if(id)produit(id);$('#v-produit').classList.toggle('arrive',!!id);
  if(v==='accueil'){chargeFilm();vilE.hidden=!ville;menu.hidden=ville;zc=ville?1:1.0;for(const x of[menu,vilE]){x.classList.remove('part','la');$$('.pris',x).forEach(a=>a.classList.remove('pris'))}ouvre(null);deplis();dernier='';ta=performance.now()}plonge=null;if(y)scrollTo(0,y)};
 if(prem||vol)f();else if(depuisMenu){f();noir.animate([{opacity:1},{opacity:0}],{duration:420,easing:'ease-out'});noir.style.opacity=0}else passe(f)}
addEventListener('hashchange',()=>route());let larg=innerWidth,etage=parEtage();addEventListener('resize',()=>{if(innerWidth===larg)return;larg=innerWidth;$$('.scene').forEach(s=>s.offsetWidth?regle(s):s.p=null);if(parEtage()!==etage){etage=parEtage();if(vue==='rayon')rayon(ici)}});
if('scrollRestoration'in history)history.scrollRestoration='manual';
let plein=false;function tour(now){if(vue==='accueil')majFilm(now);else{const p=scrollY>24||vue==='retrait';if(p!==plein)$('#haut').classList.toggle('haute',plein=p);if(vue==='ventes')majVentes();if(vue==='boutiques')majRetrait(now);if(vue==='retrait'&&qrt)majQR(calme?1:ss(0,1.5,(now-qrt)/1000));majScene(now)}requestAnimationFrame(tour)}
if(lieu)choisirVille(lieu);route(true);requestAnimationFrame(tour);
}
