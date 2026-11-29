// L'état de la visionneuse (S : modèle, niveau, élément, armé…) et la fabrication d'un modèle (fabrique, ctxPour).
const S={jeu:false,it:null,lvl:1,el:'feu',arme:0,cote:false,sel:{},anim:true,ref:true,emp:false,t:0};
const vue={az:25,el:18,d:10,tx:0,ty:0,tz:0,R:5,cx:0,cy:0,cz:0};
let courant=[],cache=new Map(),dirty=true,sceneInfo=null;
const cleCache=(k,ctx)=>k+'|'+JSON.stringify(ctx);
function fabrique(k,ctx){
  // S.jeu : montrer la version du jeu d'un modèle que le dessinateur propose de changer
  const versionJeu=S.jeu&&PROP.has(k)&&typeof MODELS_JEU!=='undefined'&&MODELS_JEU[k];
  const c=(versionJeu?'jeu:':'')+cleCache(k,ctx);let r=cache.get(c);if(r)return r;
  if(cache.size>40){for(const v of cache.values())dispose(v.o);cache.clear();}
  const f=versionJeu||MODELS[k];if(!f)throw new Error('modèle inconnu : '+k);
  const c2=Object.assign({},ctx);c2.P=K.EL[c2.el]||K.EL.feu;
  const rec=f(c2),pr=K.prep(rec,rec.bake||{}),o=K.inst(pr),sc=+rec.scale||1;
  if(!(pr.tris>0))throw new Error('modèle vide (0 triangle) avec ces réglages');
  if(sc!==1)o.scale.setScalar(sc);
  r={o,pr,sc,tris:pr.tris,min:pr.min.map(v=>v*sc),max:pr.max.map(v=>v*sc)};
  cache.set(c,r);return r;
}
function dispose(o){o.traverse&&o.traverse(n=>{if(n.geometry&&n.geometry.dispose)n.geometry.dispose();});}
function ctxPour(it,lvl){
  const c=Object.assign({},it.ctx||{});
  if(it.t==='bat'||it.t==='niv')c.lvl=lvl;
  if(it.t==='hero'||it.t==='arme'||it.t==='el'||it.t==='niv'&&it.el0)c.el=S.el;
  if(it.t==='hero'&&S.arme)c.arme=1;
  for(const s of it.sel||[]){const v=S.sel[s.id];if(v!==undefined)c[s.id]=v;}
  return c;
}
function cleModele(it){
  let k=it.k;
  if(it.tpl){k=it.tpl;for(const s of it.sel||[]){if(it.tpl.includes('{'+s.id+'}'))k=k.split('{'+s.id+'}').join(S.sel[s.id]);}}
  return k;
}

