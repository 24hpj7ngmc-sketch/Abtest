// La liste des modèles (plein écran, défile au doigt) et le passage au modèle précédent / suivant.
function ouvrirListe(){$('#liste').hidden=false;remplirListe($('#chercher').value);const c=$('#lcorps'),on=c.querySelector('button.on');if(on)c.scrollTop+=on.getBoundingClientRect().top-c.getBoundingClientRect().top-90;}
function fermerListe(){$('#liste').hidden=true;}
function remplirListe(q){
  q=(q||'').trim().toLowerCase();const c=$('#lcorps');c.innerHTML='';let n=0;
  for(const g of CAT.groupes){
    const its=g.items.filter(i=>!q||(i.n+' '+(i.k||i.tpl||'')+' '+g.nom).toLowerCase().includes(q));
    if(!its.length)continue;
    const h=document.createElement('h3');h.textContent=g.nom+' ('+its.length+')';c.appendChild(h);
    const w=document.createElement('div');w.className='items';
    for(const i of its){n++;w.appendChild(bouton((estPropo(i)?'✏️ ':'')+i.n,S.it===i,()=>{fermerListe();afficher(i,{recentrer:true});}));}
    c.appendChild(w);
  }
  if(!n){const v=document.createElement('div');v.className='vide';v.textContent='Aucun modèle ne correspond.';c.appendChild(v);}
}
function voisin(d){const i=TOUS.indexOf(S.it);afficher(TOUS[(i+d+TOUS.length)%TOUS.length],{recentrer:true});}
$('#bmod').addEventListener('click',ouvrirListe);
$('#nom').addEventListener('click',ouvrirListe);
$('#lferme').addEventListener('click',fermerListe);
$('#prec').addEventListener('click',()=>voisin(-1));
$('#suiv').addEventListener('click',()=>voisin(1));
$('#chercher').addEventListener('input',e=>remplirListe(e.target.value));
