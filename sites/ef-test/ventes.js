/* ---------- ventes : 1 le produit éclate au défilement, 2 et 3 une vitrine par produit */
/* ---------- lumière, étagères, vitrine */
const rl=new Relief(Object.assign(document.createElement('canvas'),{ariaHidden:'true'}));
let lx=.6,ly=.6,vx=0;addEventListener('pointermove',e=>{lx=(e.clientX/innerWidth-.5)*1.7;ly=(.5-e.clientY/innerHeight)*1.7;vx=performance.now()},{passive:true});
const lampe=now=>{const auto=[Math.sin(now*.0006)*.75,.75+Math.sin(now*.0004)*.12],k=clamp(1-(now-vx-900)/900)*(vx?1:0);return[lerp(auto[0],lx,k),lerp(auto[1],ly,k),.5]};
let tav=0,lent=0;const allege=now=>{const d=now-tav;tav=now;if(d>0&&d<200)lent=lerp(lent,d,.05);if(lent>26&&Relief.d>1){Relief.d=Math.max(1,Relief.d-.35);lent=16}};
// où poser la photo pour qu'elle touche l'étagère : T taille de l'image carrée, r le rectangle du produit
function place(id,sc){const[a,b,c,d]=par[id].b,W=sc.clientWidth,H=sc.clientHeight,bas=H-43,T=Math.min((bas-126)/(d-b),Math.min(W*.86,620)/(c-a)),w=(c-a)*T,h=(d-b)*T,l=(W-w)/2,xc=l+w/2-((a+c)/2-.5)*T,yc=bas-(d-.5)*T;return{T,x:xc/W*2-1,y:1-2*yc/H,r:[l,bas-h,w,h]}}
const fixe=(el,[l,t,w,h])=>{Object.assign(el.style,{left:l+'px',top:t+'px',width:w+'px',height:h+'px'})};
const vitrine=(id,img)=>`<div class="scene" data-id="${id}">${img?`<img src="${A}v/${id}.webp" alt="${par[id].nom}">`:''}<div class="ombre"></div><div class="planche"></div></div>`;
function regle(sc){const p=sc.p=place(sc.dataset.id,sc),im=$('img',sc);if(im)fixe(im,p.r);$('.ombre',sc).style.width=p.r[2]*.86+'px'}
const V=['black-out-x','static-x','amnesia-hct','4x-filtre-60-xt'],vus=new Set;let scene=null,naiss=0,eclat=false;
function eclaire(sc,ec,t=performance.now()){if(scene===sc)return;scene?.classList.remove('vit');scene=sc;if(!sc)return rl.cv.remove();naiss=t;eclat=ec;rl.charge(sc.dataset.id);sc.append(rl.cv);if(!sc.p)regle(sc)}
function majScene(now){if(!scene||!rl.ok)return;const r=scene.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)return;const id=scene.dataset.id,p=scene.p,k=(now-naiss)/1000;allege(now);rl.vide();if(k<0||rl.t[id]?.pret<2)return;scene.classList.add('vit');
 rl.dessine(id,{e:eclat&&!calme?1-ss(0,1.35,k):0,t:p.T,x:p.x,y:p.y,lum:lampe(now),jour:lerp(.1,1.15,calme?1:ss(0,.7,k)),teinte:.32*ss(0,.9,k),op:1,tps:now/1000})}
let SC=[],NB=[],FA=[],vp=0;
function poseVentes(){vus.clear();vp=0;SC=NB=FA=[];const el=$('#v-ventes');if(M.ventes===1){el.innerHTML=`<section id="eclat"><div class="colle"><h1>Nos meilleures ventes</h1><div id="noms" aria-hidden="true">${V.map(i=>`<b>${par[i].nom}</b>`).join('')}</div><div id="fiches">${V.map(i=>`<article><div><p>${par[i].cat}</p><h3><a href="#p-${i}">${par[i].nom}</a></h3></div><p class="prix"><small>dès</small> ${par[i].prix} € <small>/g</small></p><button type="button" class="plein" data-ajout="${i}">Ajouter au panier</button></article>`).join('')}</div></div></section>`+suitev;NB=$$('#noms b');FA=$$('#fiches article');return}
 el.innerHTML=`<div class="entete"><p>Les incontournables</p><h1>Nos meilleures ventes</h1><p>Les produits que le réseau vend le plus, disponibles en retrait immédiat.</p></div>`+V.map(i=>`<article class="cas">${vitrine(i,1)}<div class="info"><div><p>${par[i].cat}</p><h2><a href="#p-${i}">${par[i].nom}</a></h2></div><p class="prix"><small>dès</small> ${par[i].prix} € <small>/g</small></p><button type="button" class="plein" data-ajout="${i}">Ajouter au panier</button></div></article>`).join('')+suitev;SC=$$('#v-ventes .scene')}
const suitev=`<div class="suitev"><p>Retrouver à nouveau tous les produits disponible en boutique en ligne également. N'hésitez pas en profiter dès aujourd'hui</p><a class="plein" href="#fleurs">Voir les fleurs</a><a class="plein" href="#resines">Voir les résines</a></div>`;
function majVentes(){let m=null,d=1e9;for(const s of SC){const r=s.getBoundingClientRect(),e=Math.abs(r.top+r.height/2-innerHeight*.45);if(e<d&&r.top<innerHeight*.8&&r.bottom>innerHeight*.2){d=e;m=s}}if(m&&m!==scene){eclaire(m,!vus.has(m));vus.add(m);SC.forEach(s=>s.classList.toggle('allume',s===m))}}


const ajuste=(b,l,h)=>{b.style.fontSize='100px';const f=100*l/b.offsetWidth;b.style.fontSize=f+'px';b.k=h/(f*.8)},mesure=()=>NB.forEach(b=>b.offsetWidth&&ajuste(b,large()*.97,innerHeight*.6));
const lampe1=(now,p)=>{const auto=[Math.cos(p*4.4+now*.00035)*.95,.35+Math.sin(p*3.1+now*.0005)*.6],k=clamp(1-(now-vx-900)/900)*(vx?1:0);return[lerp(auto[0],lx,k),lerp(auto[1],ly,k),.42]};
function majEclat(now){const el=$('#eclat'),r=el.getBoundingClientRect();if(r.top>innerHeight*1.2||r.bottom<0)return;if(rl.cv.parentNode!==el.firstChild)el.firstChild.append(rl.cv);
 V.forEach(i=>rl.charge(i));const s=avance(el);vp=calme?s:lerp(vp,s,.18);const q=clamp((vp-.05)/.9)*V.length,seul=!long(),arr=seul?1-ss(0,1.1,(now-debutV)/1000):1-ss(-.02,.09,vp-(r.top>0?r.top/innerHeight:0)*.1);
 allege(now);rl.vide();const T=Math.min(innerWidth*(innerWidth<700?1.02:.5),innerHeight*.66);
 V.forEach((id,i)=>{const d=q-i,ent=i?1-ss(-.24,.10,d):arr,sor=i<V.length-1?ss(.72,1.06,d):0,e=Math.max(ent,sor),vis=d>-.26&&d<1.08||(!i&&d<.5);
  if(vis&&e<.999)rl.dessine(id,{e,t:T*lerp(1,1.12,clamp(d)),y:.13,rot:lerp(-.16,.16,clamp(d))*(i%2?-1:1),lum:lampe1(now,vp*3+i),op:1-ss(.8,1,e),tps:now/1000});
  const o=ss(0,.16,d+(i?0:.2))*(1-(i<V.length-1?ss(.74,.88,d):0))*(i?1:1-arr);NB[i].style.opacity=o;NB[i].style.transform=`translate(calc(-50% + ${(.45-d)*9}vw),-50%) scaleY(${lerp(1.5,1,o)*(NB[i].k||1)})`;
  FA[i].style.visibility=o>.3?'visible':'hidden';FA[i].style.opacity=o;FA[i].style.transform=`translateY(${(1-o)*40}px)`})}
let debutV=0;
