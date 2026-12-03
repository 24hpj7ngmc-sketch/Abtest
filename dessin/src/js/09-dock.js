// La rangée des réglages du modèle, sous la vue (page 3D, 12-page3d.js) : seulement ce qui sert au modèle affiché (niveaux, éléments,
// armé, choix en liste) ; elle se cache quand il n'y a rien. Photo et « Plus » sont sur la vue depuis le 03/12 (étape 3).
function bouton(txt,on,fn,cls){const b=document.createElement('button');b.textContent=txt;if(on)b.classList.add('on');if(cls)b.className+=' '+cls;b.addEventListener('click',fn);return b;}
function sep(){const s=document.createElement('span');s.className='sep';return s;}
function construireDock(){
  const d=$('#opts');d.innerHTML='';const it=S.it;
  if(it.t==='bat'||it.t==='niv'){
    const mx=it.nmax||6;
    for(let i=1;i<=mx;i++)d.appendChild(bouton(String(i),!S.cote&&S.lvl===i,()=>afficher(it,{lvl:i,cote:false}),'pas'));
    if(it.t==='bat')d.appendChild(bouton('Tous',S.cote,()=>afficher(it,{cote:!S.cote,recentrer:true})));
  }
  if(it.t==='hero'||it.t==='arme'||it.t==='el'){
    for(const e of ELS){
      const b=bouton('',S.el===e,()=>afficher(it,{el:e}),'dot');b.setAttribute('aria-label',NOMEL[e]);b.title=NOMEL[e];
      const i=document.createElement('i');i.style.background=hexc(K.EL[e].main);b.appendChild(i);d.appendChild(b);
    }
  }
  if(it.t==='hero'){d.appendChild(sep());d.appendChild(bouton('Armé',!!S.arme,()=>afficher(it,{arme:!S.arme})));}
  for(const s of it.sel||[]){
    const sel=document.createElement('select');sel.setAttribute('aria-label',s.nom);
    for(const v of s.vals){const o=document.createElement('option');o.value=v[0];o.textContent=v[1];if(String(S.sel[s.id])===String(v[0]))o.selected=true;sel.appendChild(o);}
    sel.addEventListener('change',()=>{S.sel[s.id]=sel.value;afficher(it,{sel:{[s.id]:sel.value},recentrer:true});});
    d.appendChild(sel);
  }
  d.style.display=d.children.length?'flex':'none';$('#bas').classList.toggle('vide',!d.children.length);
  // la rangée défile si elle déborde : on amène le réglage actif en vue
  const on=d.querySelector('button.on');if(on)d.scrollLeft=Math.max(0,on.offsetLeft-d.clientWidth/2+on.offsetWidth/2);
  $('#bas').style.justifyContent='flex-end';
  taille();
  // le fondu à droite seulement quand la rangée déborde vraiment
  requestAnimationFrame(()=>d.classList.toggle('deborde',d.scrollWidth>d.clientWidth+1));
}
$('#bphoto').addEventListener('click',()=>ouvrirPhoto());
