// Les boutons de réglage (niveau, élément, armé, animation, repère, choix en liste).
function bouton(txt,on,fn,cls){const b=document.createElement('button');b.textContent=txt;if(on)b.classList.add('on');if(cls)b.className+=' '+cls;b.addEventListener('click',fn);return b;}
function groupe(titre,...els){const g=document.createElement('div');g.className='grp';const s=document.createElement('span');s.textContent=titre;g.appendChild(s);const r=document.createElement('div');r.className='rang';els.flat().forEach(e=>r.appendChild(e));g.appendChild(r);return g;}
function construireDock(){
  const d=$('#dock');d.innerHTML='';const it=S.it;
  d.appendChild(groupe('Modèles et vue',bouton('Liste des modèles',false,ouvrirListe,'gros'),bouton('Recentrer',false,recentrerVue),bouton('Photo',false,photo,'gros')));
  if(it.t==='bat'||it.t==='niv'){
    const mx=it.nmax||6,bs=[];
    for(let i=1;i<=mx;i++)bs.push(bouton(String(i),!S.cote&&S.lvl===i,()=>afficher(it,{lvl:i,cote:false})));
    d.appendChild(groupe('Niveau',bs));
    if(it.t==='bat')d.appendChild(groupe('Comparer',bouton('Les 6 niveaux côte à côte',S.cote,()=>afficher(it,{cote:!S.cote,recentrer:true}))));
  }
  if(it.t==='hero'||it.t==='arme'||it.t==='el'){
    d.appendChild(groupe('Élément',ELS.map(e=>{const b=bouton(NOMEL[e],S.el===e,()=>afficher(it,{el:e}),'dot');const i=document.createElement('i');i.style.background=hexc(K.EL[e].main);b.prepend(i);return b;})));
  }
  if(it.t==='hero')d.appendChild(groupe('Équipement',bouton(S.arme?'Armé : oui':'Armé : non',S.arme,()=>afficher(it,{arme:!S.arme}))));
  for(const s of it.sel||[]){
    const sel=document.createElement('select');sel.setAttribute('aria-label',s.nom);
    for(const v of s.vals){const o=document.createElement('option');o.value=v[0];o.textContent=v[1];if(String(S.sel[s.id])===String(v[0]))o.selected=true;sel.appendChild(o);}
    sel.addEventListener('change',()=>{S.sel[s.id]=sel.value;afficher(it,{sel:{[s.id]:sel.value},recentrer:true});});
    d.appendChild(groupe(s.nom,sel));
  }
  const g=[bouton(S.anim?'Animation : oui':'Animation : non',S.anim,()=>{S.anim=!S.anim;construireDock();markDirty();}),
    bouton('Repère 1,70 m',S.ref,()=>{S.ref=!S.ref;afficher(it,{recentrer:false});})];
  if(it.r)g.push(bouton('Emprise',S.emp,()=>{S.emp=!S.emp;afficher(it,{recentrer:false});}));
  d.appendChild(groupe('Affichage',g));
  taille();
}

