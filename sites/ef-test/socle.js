// Le socle : la recette, les outils, les prix, le panier. Chaque morceau a son fichier ; `M.menu` dit quelle version est posée.
const q=new URLSearchParams(location.search),apercu=q.has('apercu'),A='../../ef-test/',LIG=CATALOGUE['ef-test'].lignes,M={};
function recette(t){lireMix('ef-test',t).forEach((v,i)=>{M[LIG[i].id]=v;document.body.dataset[LIG[i].id]=v})}
recette(q.get('mix'));const code=()=>LIG.map(l=>M[l.id]).join('-'),NOM=q.get('nom')||'EF Test',long=()=>M.accueil===1&&M.menu===1;
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],P=window.PRODUITS,par=Object.fromEntries(P.map(p=>[p.id,p]));
const ss=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)},lerp=(a,b,k)=>a+(b-a)*k,clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const calme=matchMedia('(prefers-reduced-motion:reduce)').matches,num=s=>parseFloat(s.replace(',','.')),eur=n=>n.toFixed(2).replace('.',',')+' €';
// chaque mélange a son panier ; dans l'atelier, rien n'est gardé
const garde={lire(k,d){if(apercu)return d;try{return JSON.parse(localStorage.getItem('mix-'+code()+'-'+k))??d}catch{return d}},ecrire(k,v){if(!apercu)try{localStorage.setItem('mix-'+code()+'-'+k,JSON.stringify(v))}catch{}}};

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
 L.innerHTML=ids.map(i=>`<div class="ligne"><img src="${A}v/${i}.webp" alt=""><div><span class="nomp">${par[i].nom}</span><div class="q"><button type="button" data-m="${i}" aria-label="Retirer un gramme de ${par[i].nom}">−</button><span>${panier[i]} g</span><button type="button" data-p="${i}" aria-label="Ajouter un gramme de ${par[i].nom}">+</button></div></div><b>${eur(auGramme(par[i],panier[i])*panier[i])}</b></div>`).join('')
 +`<p style="margin-top:14px;font-weight:700">Choisir ma boutique</p><div class="ou">${choixVilles()}</div><div class="somme"><span>Total</span><b>${eur(tot)}</b></div><button type="button" class="plein" id="commander">${M.commande===3?'Continuer':'Commander'}</button><p id="info1" role="status" style="margin-top:12px"></p>`}
const choixVilles=()=>['Lorient','Quimper','Livraison'].map(v=>`<button type="button" data-ville="${v}" aria-pressed="${lieu===v}">${v}</button>`).join(''),lignes=()=>Object.keys(panier).map(i=>`<div class="ligne"><img src="${A}v/${i}.webp" alt=""><div><span class="nomp">${par[i].nom}</span>${panier[i]} g</div><b>${eur(auGramme(par[i],panier[i])*panier[i])}</b></div>`).join(''),total=()=>Object.keys(panier).reduce((s,i)=>s+auGramme(par[i],panier[i])*panier[i],0);
function choisirVille(v){lieu=v;garde.ecrire('lieu',v);$$('[data-ville]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.ville===v));const l=v==='Livraison';$('#e1').textContent=l?'Chez vous':v||'Boutique';$('#e3').textContent=l?'Livraison':'Retrait';if(vue==='retrait')retrait()}
function ajoute(id,g,depuis){panier[id]=(panier[id]||0)+g;dessinePanier();
 const c=$('#bpanier').getBoundingClientRect(),d=depuis.getBoundingClientRect();if(calme||!document.body.animate)return dlg.showModal();
 const im=new Image;im.src=`${A}v/${id}.webp`;im.className='vol';document.body.append(im);const x0=innerWidth/2,y0=Math.min(d.top-120,innerHeight*.5),x1=c.left+c.width/2,y1=c.top+c.height/2;
 im.animate([{transform:`translate(${x0}px,${y0}px) scale(1.15)`,opacity:0},{transform:`translate(${x0}px,${y0-30}px) scale(1.25) rotate(-8deg)`,opacity:1,offset:.25},{transform:`translate(${x1}px,${y1}px) scale(.08) rotate(200deg)`,opacity:1}],{duration:850,easing:'cubic-bezier(.6,0,.3,1)'}).onfinish=()=>{im.remove();$('#bpanier').animate([{transform:'scale(1)'},{transform:'scale(1.16)'},{transform:'scale(1)'}],320)}}
$('#bpanier').onclick=()=>{dessinePanier();dlg.showModal()};$('#fermer').onclick=()=>dlg.close();
dlg.addEventListener('click',e=>{const t=e.target;if(t===dlg)return dlg.close();if(t.closest('a'))return dlg.close();
 const m=t.dataset?.m,p=t.dataset?.p;if(m){if(--panier[m]<1)delete panier[m];dessinePanier()}if(p){panier[p]++;dessinePanier()}
 if(t.id==='commander'){if(M.commande===3){dlg.close();location.hash='retrait'}else $('#info1').textContent="C'est une démo : aucune commande n'est envoyée."}});
document.addEventListener('click',e=>{const v=e.target.closest('[data-ville]');if(v)choisirVille(v.dataset.ville);const a=e.target.closest('[data-ajout]');if(a)ajoute(a.dataset.ajout,+(a.dataset.g||1),a)});
bouton();

