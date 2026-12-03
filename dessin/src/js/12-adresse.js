// L'adresse garde le choix : #m=vil.taverne&lvl=3&el=eau (écrireHash, lireHash).
function ecrireHash(){
  const p=['m='+encodeURIComponent(S.it.id)];
  if(S.it.t==='bat'||S.it.t==='niv'){p.push('lvl='+S.lvl);if(S.cote)p.push('cote=1');}
  if(S.it.t==='hero'||S.it.t==='arme'||S.it.t==='el')p.push('el='+S.el);
  if(S.arme)p.push('arme=1');
  for(const s of S.it.sel||[])p.push(encodeURIComponent(s.id)+'='+encodeURIComponent(S.sel[s.id]));
  try{history.replaceState(null,'','#'+p.join('&'));}catch(_){}
  // on rouvre sur le dernier modèle vu
  try{localStorage.setItem('atelier.dernier',p.join('&'));localStorage.setItem('atelier.dernier.'+PAGE,p.join('&'));}catch(_){}
  // l'écran gardé pour un rechargement (12-ecran.js)
  noterEcranBientot();
}
function lireHash(chaine){
  const h=chaine===undefined?location.hash.slice(1):chaine;if(!h)return null;
  const o={};h.split('&').forEach(x=>{const i=x.indexOf('=');if(i>0)o[decodeURIComponent(x.slice(0,i))]=decodeURIComponent(x.slice(i+1));});
  const it=o.m&&parCle(o.m);if(!it)return null;
  const sel={};for(const s of it.sel||[])if(o[s.id]!==undefined)sel[s.id]=o[s.id];
  return{it,opts:{lvl:o.lvl,el:o.el,arme:o.arme==='1',cote:o.cote==='1',sel,recentrer:true,nohash:true}};
}

// le dernier modèle vu sur cette île (sinon le dernier vu tout court, s'il est sur cette île)
function dernierSauve(){try{return localStorage.getItem('atelier.dernier.'+PAGE)||localStorage.getItem('atelier.dernier')||'';}catch(_){return '';}}
