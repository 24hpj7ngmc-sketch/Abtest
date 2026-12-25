// Démarrage : la page 2D (04-page2d.js), l'ouverture du stockage, les liens de l'Atelier (?d=…, ?neuf=…, ?calque=1), le dessin rouvert après
// un rechargement. (Étape 9 de l'Atelier pro : l'ancienne galerie et son bouton « ‹ Atelier » ont laissé la place à la page 2D et à son
// en-tête ; ?de=… : la page de l'Atelier où revenir, 04-page2d.js, DE.)
window.addEventListener('beforeunload',e=>{if(D&&E.unsaved){e.preventDefault();e.returnValue=''}});
async function boot(){
  document.documentElement.dataset.theme='dark';demarrer2();
  APP.kv=await makeKV();
  APP.store=LocalStore(APP.kv);
  renderBadge();protegerStockage();
  // au premier chargement de la liste : le dessin à rouvrir (?d=… depuis l'Atelier, ou celui qui était ouvert avant un rechargement)
  let rouvrir='';try{const q=new URLSearchParams(location.search);rouvrir=q.get('d')||sessionStorage.getItem('planche.ouvert')||'';if(q.has('d')){q.delete('d');history.replaceState(null,'',location.pathname+(q.toString()?'?'+q:''))}}catch(e){}
  // « Nouvelle création › Dessiner en 2D » de l'Atelier : ?neuf=<id>&titre=…&dossier=… (un dessin neuf, déjà rangé dans son projet)
  let neuf=null;try{const q=new URLSearchParams(location.search);if(q.has('neuf')){const id=q.get('neuf');if(okId(id))neuf={id,titre:q.get('titre')||'',dossier:q.get('dossier')||''};for(const k of['neuf','titre','dossier'])q.delete(k);history.replaceState(null,'',location.pathname+(q.toString()?'?'+q:''))}}catch(e){}
  APP.store.subscribe(items=>{APP.err='';APP.items=items.map(normMeta);APP.loaded=true;dessinsCharges2();if(D)refreshOnionList();
    if(neuf){const n=neuf;neuf=null;rouvrir='';if(APP.items.some(i=>i.id===n.id))openDrawing(n.id);else nouveauDepuisAtelier(n.id,n.titre,n.dossier)}
    if(rouvrir){const id=rouvrir;rouvrir='';if(APP.items.some(i=>i.id===id))openDrawing(id)}});
  loadPalette();
  // venu du 📷 de l'Atelier : « Dessiner par-dessus »
  const q=new URLSearchParams(location.search);
  if(q.has('calque')){q.delete('calque');history.replaceState(null,'',location.pathname+(q.toString()?'?'+q:''));parDessus()}
}
boot();
// la mise à jour toute seule (12-a-jour.js de l'Atelier, mis devant par fabriquer.py) : sur la page 2D seulement, jamais dans l'éditeur, ni
// pendant un geste, ni sous une feuille ou une fenêtre
suivreMiseAJour('planche.html',()=>!D&&!saving&&!GESTE.qui&&P2.pret&&!!P2.charge&&!$('#gal').hidden&&$('#mmenu').hidden&&!document.querySelector('.modal,.pop'),noterPage2);
