// L'état de la visionneuse (S : modèle, niveau, élément, armé…) et la fabrication d'un modèle (fabrique, ctxPour).
// fabrique() applique les retouches du dessinateur (mode Retoucher, 12-retouche.js), sauf pour la version du jeu.
const S={jeu:false,cel:true,it:null,lvl:1,el:'feu',arme:0,cote:false,sel:{},anim:true,ref:true,emp:false,t:0};
const vue={az:25,el:18,d:10,tx:0,ty:0,tz:0,R:5,cx:0,cy:0,cz:0};
let courant=[],cache=new Map(),dirty=true,sceneInfo=null;
const cleCache=(k,ctx)=>k+'|'+JSON.stringify(ctx);
// la fonction d'un modèle par sa clé de fabrication : « clé » (cette île) ou « page|clé » (une autre île, son lot chargé : 12-lots.js)
function fonctionModele(k){const i=k.indexOf('|');if(i<0)return MODELS[k];const L=window.LOTS&&window.LOTS[k.slice(0,i)];return L&&L.MODELS[k.slice(i+1)];}
function fabrique(k,ctx){
  // S.jeu : montrer la version du jeu d'un modèle que le dessinateur propose de changer
  const jeu=S.jeu&&PROP.has(k)&&typeof MODELS_JEU!=='undefined'&&!!MODELS_JEU[k];
  const f0=fonctionModele(k),cel=!jeu&&S.cel&&f0&&f0.cel;
  const c=(jeu?'jeu:':'')+(cel?'cel:':'')+cleCache(k,ctx);let r=cache.get(c);
  // un modèle déjà fabriqué reste prêt (les 60 derniers) : y revenir est immédiat, même pour un gros dragon
  if(r){cache.delete(c);cache.set(c,r);return r;}
  r=construire(k,ctx,{jeu});
  cache.set(c,r);
  while(cache.size>60){const [k0,v0]=cache.entries().next().value;cache.delete(k0);if(!courant.includes(v0.o))dispose(v0.o);}
  return r;
}
// construire(k, ctx, o) : fabrique un modèle, sans cache. o.jeu : la version du jeu ; o.f : une autre fonction de modèle (une ancienne
// version, 12-comparer.js) ; o.ret : 'non' (sans les retouches), 'local' ou 'depot' (seulement celles-là ; sinon celles du téléphone, puis du dépôt).
// MODELS[k].cel : le rendu cel shading (05-cel.js), sauf si le dessinateur l'a coupé (S.cel)
function construire(k,ctx,o={}){
  const versionJeu=o.jeu&&typeof MODELS_JEU!=='undefined'&&MODELS_JEU[k];
  const fm=fonctionModele(k),f=o.f||versionJeu||fm;if(!f)throw new Error('modèle inconnu : '+k);
  const cel=!versionJeu&&S.cel&&(f.cel!==undefined?f.cel:fm&&fm.cel);
  const c2=Object.assign({},ctx);c2.P=K.EL[c2.el]||K.EL.feu;
  // (un modèle d'une autre île, « page|clé » : ses retouches de ce téléphone sont gardées sous sa clé seule, avec sa page)
  const ip=k.indexOf('|'),tk=ip>0&&RET.local[k.slice(ip+1)],kr=tk&&tk.page===k.slice(0,ip)?k.slice(ip+1):k;
  const rec0=f(c2),q=versionJeu||o.ret==='non'?{rec:rec0,etat:null}:retoucherRecette(kr,c2,rec0,o.ret),pr=K.prep(q.rec,rec0.bake||{}),ob=K.inst(pr),sc=+rec0.scale||1;
  if(!(pr.tris>0)){if(!f.vierge)throw new Error('modèle vide (0 triangle) avec ces réglages');pr.min=[-.5,0,-.5];pr.max=[.5,1,.5];}
  if(sc!==1)ob.scale.setScalar(sc);
  if(cel)celiser(ob,cel);
  return{o:ob,pr,sc,cel,tris:pr.tris,min:pr.min.map(v=>v*sc),max:pr.max.map(v=>v*sc),ret:q.etat};
}
// un autre exemplaire affichable d'un modèle déjà fabriqué (mêmes géométries ; le cel shading reprend ses calculs en cache)
function autreExemplaire(r){const o=K.inst(r.pr);if(r.sc!==1)o.scale.setScalar(r.sc);if(r.cel)celiser(o,r.cel);return o;}
function dispose(o){o.traverse&&o.traverse(n=>{if(n.geometry&&n.geometry.dispose)n.geometry.dispose();});}
// les réglages viennent de S (le modèle affiché) ou de r = {el, arme, sel} (un modèle d'une scène, 12-scenes.js)
function ctxPour(it,lvl,r){
  r=r||S;const c=Object.assign({},it.ctx||{});
  if(it.t==='bat'||it.t==='niv')c.lvl=lvl;
  if(it.t==='hero'||it.t==='arme'||it.t==='el'||it.t==='niv'&&it.el0)c.el=r.el||it.el0||'feu';
  if(it.t==='hero'&&r.arme)c.arme=1;
  for(const s of it.sel||[]){const v=(r.sel||{})[s.id];if(v!==undefined)c[s.id]=v;}
  return c;
}
function cleModele(it,r){
  r=r||S;let k=it.k;
  if(it.tpl){k=it.tpl;for(const s of it.sel||[]){if(it.tpl.includes('{'+s.id+'}'))k=k.split('{'+s.id+'}').join((r.sel||{})[s.id]!==undefined?r.sel[s.id]:s.vals[0][0]);}}
  // un modèle d'une autre île (« Tout », 12-lots.js) : « page|clé »
  return it.lot&&it.page!==PAGE?it.page+'|'+k:k;
}

