// Le catalogue mis à plat : TOUS (toutes les entrées), parCle().
const TOUS=[];
for(const g of CAT.groupes)for(const it of g.items){it.groupe=g.nom;TOUS.push(it);}
const parCle=k=>TOUS.find(i=>i.id===k);
TOUS.forEach((it,i)=>{it.id=it.id||it.k;});

// les propositions du dessinateur (dessin/modeles/) : PROP = les clés qu'elles changent ; un nouveau modèle a son propre groupe en tête de liste
// (son nom dans la liste : MODELS['…'].nom si le fichier le donne, sinon sa clé ; MODELS['…'].exemplaires = 2 à 6 : autant
// d'exemplaires du modèle, ctx.lvl = leur numéro, montrés côte à côte à l'ouverture comme les niveaux d'un bâtiment ;
// MODELS['…'].az / .el : l'angle de la vue de départ (degrés) ; .zoom : sa distance (0,5 = deux fois plus près) ; .sol = 0 : pas de sol (dans le ciel) ; .ref = 0 : sans le repère de 1,70 m)
const PROP=new Set(typeof PROPOS!=='undefined'?PROPOS:[]);
{
  const nouveaux=[...PROP].filter(k=>!TOUS.some(i=>i.k===k||i.id===k));
  if(nouveaux.length){
    const nom=k=>MODELS[k]&&typeof MODELS[k].nom==='string'&&MODELS[k].nom||k;
    const ex=k=>{const n=MODELS[k]&&MODELS[k].exemplaires|0;return n>1?Math.min(6,n):0;};
    const depart=k=>{const o={};for(const c of ['az','el','zoom','sol','ref'])if(MODELS[k]&&typeof MODELS[k][c]==='number')o[c]=MODELS[k][c];return o;};
    // MODELS['…'].heros = true : un héros proposé (réglages Élément et Armé, comme les six héros) ; .el0 : son élément de départ
    const heros=k=>MODELS[k]&&MODELS[k].heros===true?{t:'hero',el0:typeof MODELS[k].el0==='string'?MODELS[k].el0:'feu'}:{};
    const item=k=>Object.assign(ex(k)?{k,id:k,n:nom(k),t:'bat',ex:ex(k),nmax:ex(k)}:{k,id:k,n:nom(k),t:'obj'},heros(k),depart(k));
    // MODELS['…'].inspiration = true : un visuel d'inspiration fait par son Claude (13-accueil.js), dans son propre groupe, après ceux du dessinateur
    const inspi=k=>MODELS[k]&&MODELS[k].inspiration===true;
    const gs=[{nom:'Propositions : nouveaux modèles',items:nouveaux.filter(k=>!inspi(k)).map(item)},{nom:'Inspiration : créé par ton Claude',items:nouveaux.filter(inspi).map(item)}].filter(g=>g.items.length);
    CAT.groupes.unshift(...gs);
    // (dans TOUS, chaque groupe à l'envers, comme avant : le premier modèle ouvert reste le dernier de ses propositions)
    for(const g of gs)for(const it of g.items)it.groupe=g.nom;
    TOUS.unshift(...[].concat(...gs.map(g=>g.items.slice().reverse())));
  }
}
const estPropo=it=>it.lot?it.lot.PROPOS.includes(it.k||it.id):PROP.has(it.k||it.id);
