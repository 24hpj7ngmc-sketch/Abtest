// Démarrage : événements de la galerie, ouverture du stockage, premier affichage.
$('#bNew').addEventListener('click',()=>newDrawing());
$('#q').addEventListener('input',e=>{APP.filter.q=e.target.value;renderGallery()});
$('#chips').addEventListener('click',e=>{const b=e.target.closest('[data-st]');if(b){APP.filter.st=b.dataset.st;renderGallery()}});
$('#galBody').addEventListener('click',e=>{const o=e.target.closest('[data-open]');if(o){openDrawing(o.dataset.open);return}
  const m=e.target.closest('[data-menu]');if(m){cardMenu(m.dataset.menu,m);return}
  const n=e.target.closest('[data-newin]');if(n){newDrawing(n.dataset.newin);return}
  const z=e.target.closest('[data-zip]');if(z)zipGroup(z.dataset.zip)});
window.addEventListener('beforeunload',e=>{if(D&&E.unsaved){e.preventDefault();e.returnValue=''}});

// Démarrage
// le bouton « Atelier » ramène à la page de l'Atelier d'où l'on vient (?de=toit.html…), sinon à l'Île céleste
{const de=new URLSearchParams(location.search).get('de');$('#bAtelier').href=['index.html','toit.html','ile.html'].includes(de)?de:'index.html';$('#icAtelier').innerHTML=icon('back',19)}
async function boot(){
  renderGallery();
  APP.kv=await makeKV();
  APP.store=LocalStore(APP.kv);
  renderBadge();protegerStockage();
  // au premier chargement de la liste : le dessin à rouvrir (?d=… depuis l'Atelier, ou celui qui était ouvert avant un rechargement)
  let rouvrir='';try{const q=new URLSearchParams(location.search);rouvrir=q.get('d')||sessionStorage.getItem('planche.ouvert')||'';if(q.has('d')){q.delete('d');history.replaceState(null,'',location.pathname+(q.toString()?'?'+q:''))}}catch(e){}
  // « Nouvelle création › Dessiner en 2D » de l'Atelier : ?neuf=<id>&titre=…&dossier=… (un dessin neuf, déjà rangé dans son projet)
  let neuf=null;try{const q=new URLSearchParams(location.search);if(q.has('neuf')){const id=q.get('neuf');if(okId(id))neuf={id,titre:q.get('titre')||'',dossier:q.get('dossier')||''};for(const k of['neuf','titre','dossier'])q.delete(k);history.replaceState(null,'',location.pathname+(q.toString()?'?'+q:''))}}catch(e){}
  APP.store.subscribe(items=>{APP.err='';APP.items=items.map(normMeta);APP.loaded=true;renderGallery();if(D)refreshOnionList();
    if(neuf){const n=neuf;neuf=null;rouvrir='';if(APP.items.some(i=>i.id===n.id))openDrawing(n.id);else nouveauDepuisAtelier(n.id,n.titre,n.dossier)}
    if(rouvrir){const id=rouvrir;rouvrir='';if(APP.items.some(i=>i.id===id))openDrawing(id)}});
  loadPalette();
  // venu du 📷 de l'Atelier : « Dessiner par-dessus »
  const q=new URLSearchParams(location.search);
  if(q.has('calque')){q.delete('calque');history.replaceState(null,'',location.pathname+(q.toString()?'?'+q:''));parDessus()}
}
boot();
