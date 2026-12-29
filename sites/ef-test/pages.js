/* ---------- passage d'un écran à l'autre */
const passe=f=>document.startViewTransition&&!calme?document.startViewTransition(f):f(),ouvrePanier=()=>{dessinePanier();if(!dlg.open)dlg.showModal()};
let vue='',ici='',repos=false;const TITRES={accueil:NOM,ventes:'Meilleures ventes',boutiques:'Boutiques',retrait:'Retrait'};
// les trois étapes en haut : là où un morceau « avec étapes » est posé
const etapes=v=>v==='accueil'?M.accueil===3||M.menu===3:v==='boutiques'?M.menu===3||M.accueil===3:v==='retrait'||M[v]===3;
function route(prem){let h=location.hash.slice(1)||'accueil',tiroir=false;if(h==='retrait'&&M.commande!==3){h=vue?ici:'accueil';tiroir=true;history.replaceState(null,'','#'+h)}if(h==='ville'&&M.accueil!==3)h='boutiques';
 const id=h.startsWith('p-')&&par[h.slice(2)]?h.slice(2):null,v=id?'produit':SLUG[h]?'rayon':TITRES[h]?h:'accueil',ville=v==='accueil'&&M.accueil===3&&(h==='ville'||!lieu),depuisMenu=!!plonge,y=history.state?.y||0,retour=!prem&&v==='accueil'&&M.accueil===1&&!long();
 if(tiroir&&vue)return ouvrePanier();
 const f=()=>{scene?.classList.remove('vit');eclaire(null);rl.cv.remove();const B=document.body,L=v==='accueil'&&long()?['accueil','ventes','boutiques']:[v];for(const n of['accueil','rayon','ventes','produit','boutiques','retrait'])$('#v-'+n).hidden=!L.includes(n);$('#bande').hidden=L.length<2;
  B.classList.toggle('nu',v==='accueil'&&!long());B.classList.toggle('suite1',L.length>1);B.classList.toggle('etapes',etapes(v));vue=v;ici=h;
  document.title=v==='accueil'?NOM:(id?par[id].nom:TITRES[h]||(SLUG[h][1]==='Tout'?SOUS[h][0]:SLUG[h][1]))+' · '+NOM;const et=ville||v==='boutiques'?0:v==='retrait'?2:1;$$('#etapes a').forEach((a,i)=>i===et?a.setAttribute('aria-current','step'):a.removeAttribute('aria-current'));
  const on='#'+(id?par[id].rayon:SLUG[h]?SLUG[h][0]:h);$$('#haut nav a,#onglets a').forEach(a=>a.hash===on&&M.menu!==3?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
  scrollTo(0,0);if(v==='rayon'){tri='';rayon(h)}if(L.includes('ventes')){vp=0;debutV=performance.now();SC.forEach(s=>{s.classList.remove('allume');regle(s)});document.fonts.ready.then(mesure)}if(v==='retrait')retrait();if(L.includes('boutiques'))qrP.append(qrE);if(id)produit(id);$('#v-produit').classList.toggle('arrive',!!id);
  if(v==='accueil'){chargeFilm();vilE.hidden=!ville;menu.hidden=ville||M.menu===1;debutAccueil();ouvre(null);deplis();if(retour){film=1;scrollTo(0,1e6)}}plonge=null;if(y){scrollTo(0,y);if(v==='accueil')film=avance($('#v-accueil'))}if(tiroir)ouvrePanier()};
 if(prem||vol)f();else if(depuisMenu){f();noir.animate([{opacity:1},{opacity:0}],{duration:420,easing:'ease-out'});noir.style.opacity=0}else passe(f)}
addEventListener('hashchange',()=>route());let larg=innerWidth,etage=parEtage();addEventListener('resize',()=>{if(innerWidth===larg)return;larg=innerWidth;$$('.scene').forEach(s=>s.offsetWidth?regle(s):s.p=null);mesure();if(parEtage()!==etage){etage=parEtage();if(vue==='rayon')rayon(ici)}});
if('scrollRestoration'in history)history.scrollRestoration='manual';
let plein=false,rx=0,ys=0,vit=0;const RAY=['Fleurs','Résines','Huiles','Alimentaires','Vape','E-liquide','Accessoires'];$('#ruban').innerHTML=[...RAY,...RAY].map(r=>`<span>${r}</span>`).join('');
function majRuban(){const dy=scrollY-ys;ys=scrollY;vit=lerp(vit,dy,.12);const b=$('#bande').getBoundingClientRect();if(b.top>innerHeight||b.bottom<0)return;const R=$('#ruban'),m=R.scrollWidth/2;rx=(rx-(calme?0:1.1)-vit*.9)%m;if(rx>0)rx-=m;R.style.transform=`translateX(${rx}px) skewX(${clamp(vit*-.22,-16,16)}deg)`}
function tour(now){requestAnimationFrame(tour);if(repos)return;defile(now);const acc=vue==='accueil',suite=acc&&long(),p=suite?$('#v-boutiques').getBoundingClientRect().top<80:!acc&&(scrollY>24||vue==='retrait');if(p!==plein)$('#haut').classList.toggle('haute',plein=p);
 if(acc)majFilm(now);if(suite)majRuban();if(vue==='ventes'||suite)M.ventes===1?majEclat(now):majVentes();if(vue==='boutiques'||suite)majRetrait(now);if(vue==='retrait'&&qrt)majQR(calme?1:ss(0,1.5,(now-qrt)/1000));if(vue==='produit'&&M.produit===1)majGeant(now);else majScene(now)}

/* ---------- pour l'atelier : poser une recette et montrer le morceau d'une ligne */
let demo=null;const defile=now=>{if(!demo)return;const k=clamp((now-demo.t)/demo.d);scrollTo(0,lerp(demo.de,demo.a,k*k*(3-2*k)));if(k>=1)demo=null};for(const e of['pointerdown','wheel','keydown'])addEventListener(e,()=>demo=null,{passive:true});
let essai=0;function pose(t,ligne){const n=++essai;recette(t);demo=null;plonge=null;vol=null;noir.style.opacity=0;if(dlg.open)dlg.close();$$('.vol,.volp').forEach(x=>x.remove());poseMenu();poseVentes();panier=ligne==='commande'?{'cali-x':3,'dry-ice-x':2}:{};lieu=ligne==='accueil'&&M.accueil===3?null:'Lorient';if(lieu)choisirVille(lieu);dessinePanier();
 const va={accueil:'accueil',menu:'accueil',rayon:'fleurs',ventes:'ventes',produit:'p-cali-x',commande:M.commande===3?'retrait':'fleurs'}[ligne]||'accueil';history.replaceState(null,'','#'+va);vue='';route(true);
 const plus=(ms,f)=>setTimeout(()=>n===essai&&!repos&&f(),ms),glisse=(a,d,s=0)=>!calme&&(demo={t:performance.now()+s,d,de:scrollY,a});
 if(ligne==='accueil'&&M.accueil===1)glisse(innerHeight*3.6,9000,2600);if(ligne==='ventes')glisse(M.ventes===1?innerHeight*3:innerHeight*1.1,M.ventes===1?9000:3500,1900);
 if(ligne==='menu'){if(M.accueil===1&&M.menu>1){film=1;scrollTo(0,1e6)}if(M.menu===3)plus(1900,()=>menu.classList.contains('la')&&ouvre($('#menu li')))}
 if(ligne==='commande'&&M.commande!==3)plus(500,ouvrePanier)}
window.EF={pose,repos:v=>{repos=v},ou:()=>location.hash};
if(apercu)document.body.classList.add('apercu');else $('#modif').href='../?site=ef-test&mix='+code()+(q.get('nom')?'&nom='+encodeURIComponent(NOM):'')+'#mixer';
poseMenu();poseVentes();if(lieu)choisirVille(lieu);if(!apercu)route(true);requestAnimationFrame(tour);if(apercu)parent.postMessage('ef-pret','*');
