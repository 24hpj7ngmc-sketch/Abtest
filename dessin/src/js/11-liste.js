// La liste des modèles (fenêtre plein écran avec recherche).
function ouvrirListe(){$('#liste').hidden=false;remplirListe($('#chercher').value);}
function remplirListe(q){
  q=(q||'').trim().toLowerCase();const c=$('#lcorps');c.innerHTML='';
  for(const g of CAT.groupes){
    const its=g.items.filter(i=>!q||(i.n+' '+(i.k||i.tpl||'')+' '+g.nom).toLowerCase().includes(q));
    if(!its.length)continue;
    const h=document.createElement('h3');h.textContent=g.nom+' ('+its.length+')';c.appendChild(h);
    const w=document.createElement('div');w.className='items';
    for(const i of its)w.appendChild(bouton(i.n,S.it===i,()=>{$('#liste').hidden=true;afficher(i,{recentrer:true});}));
    c.appendChild(w);
  }
}
$('#lferme').addEventListener('click',()=>{$('#liste').hidden=true;});
$('#chercher').addEventListener('input',e=>remplirListe(e.target.value));

