// Tirer pour rafraîchir (demandé par le dessinateur le 30/11) : un doigt posé sur l'en-tête (accueil et page 3D), ou dans la liste des
// modèles remontée tout en haut (celle de la page 3D, une page de l'accueil), qui glisse vers le bas recharge la page
// (le modèle affiché reste, il est dans l'adresse).
// Seulement sur l'interface : pas sur la vue 3D (un doigt la fait tourner), ni en mode Retoucher (pour ne pas perdre le fil).
// Le rafraîchissement du navigateur est coupé par overscroll-behavior:none (style.css) : c'est celui-ci qui le remplace.
const TIRER={seuil:120,course:110};
(()=>{
  const ind=document.createElement('div');ind.id='tirer';ind.setAttribute('aria-hidden','true');
  ind.innerHTML='<span class="fl">&#8635;</span><span class="tx"></span>';document.body.appendChild(ind);
  const tx=ind.querySelector('.tx'),fl=ind.querySelector('.fl');
  let g=null,bloqueClic=0;
  const montrer=d=>{const p=Math.min(TIRER.course+20,d*TIRER.course/TIRER.seuil),pret=d>=TIRER.seuil;
    ind.style.transform='translate(-50%,'+(p-56).toFixed(1)+'px)';ind.style.opacity=Math.min(1,d/50).toFixed(2);fl.style.transform='rotate('+(d*2.2).toFixed(0)+'deg)';
    ind.classList.toggle('pret',pret);tx.textContent=pret?'Relâche pour rafraîchir':'Tire pour rafraîchir';};
  const cacher=()=>{ind.classList.add('retour');ind.style.transform='';ind.style.opacity='';ind.classList.remove('pret');setTimeout(()=>ind.classList.remove('retour'),260);};
  document.addEventListener('touchstart',e=>{g=null;if(e.touches.length!==1||document.body.classList.contains('retouche'))return;
    const z=e.target.closest&&e.target.closest('#lhaut,#lcherche,#lcorps,#ahaut,.apanneau,#p3defile');if(!z)return;
    if((z.id==='lcorps'||z.id==='p3defile'||z.classList.contains('apanneau'))&&z.scrollTop>0)return;
    g={x:e.touches[0].clientX,y:e.touches[0].clientY,on:false,d:0};},{passive:true});
  document.addEventListener('touchmove',e=>{if(!g)return;if(e.touches.length!==1){if(g.on)cacher();g=null;return;}
    const dx=e.touches[0].clientX-g.x,dy=e.touches[0].clientY-g.y;
    if(!g.on){if(dy<-6||Math.abs(dx)>Math.max(12,dy)){g=null;return;}if(dy<10)return;
      // la liste a pu défiler entre-temps : on ne tire que depuis tout en haut
      const sc=e.target.closest&&e.target.closest('#lcorps,.apanneau,#p3defile');if(sc&&sc.scrollTop>0){g=null;return;}
      g.on=true;}
    if(e.cancelable)e.preventDefault();g.d=Math.max(0,dy);montrer(g.d);},{passive:false});
  const fin=e=>{if(!g)return;const t=g;g=null;if(!t.on)return;bloqueClic=Date.now();
    if(e.type==='touchend'&&t.d>=TIRER.seuil){tx.textContent='Rafraîchissement…';ind.classList.add('pret');location.reload();}else cacher();};
  document.addEventListener('touchend',fin,{passive:true});document.addEventListener('touchcancel',fin,{passive:true});
  // le doigt a tiré : pas de clic sur le bouton où il s'était posé
  document.addEventListener('click',e=>{if(Date.now()-bloqueClic<500){e.preventDefault();e.stopPropagation();}},true);
})();
