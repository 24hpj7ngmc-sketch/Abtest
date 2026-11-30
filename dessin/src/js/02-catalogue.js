// Le catalogue mis à plat : TOUS (toutes les entrées), parCle().
const TOUS=[];
for(const g of CAT.groupes)for(const it of g.items){it.groupe=g.nom;TOUS.push(it);}
const parCle=k=>TOUS.find(i=>i.id===k);
TOUS.forEach((it,i)=>{it.id=it.id||it.k;});

// les propositions du dessinateur (dessin/modeles/) : PROP = les clés qu'elles changent ; un nouveau modèle a son propre groupe en tête de liste
// (son nom dans la liste : MODELS['…'].nom si le fichier le donne, sinon sa clé ; MODELS['…'].exemplaires = 2 à 6 : autant
// d'exemplaires du modèle, ctx.lvl = leur numéro, montrés côte à côte à l'ouverture comme les niveaux d'un bâtiment)
const PROP=new Set(typeof PROPOS!=='undefined'?PROPOS:[]);
{
  const nouveaux=[...PROP].filter(k=>!TOUS.some(i=>i.k===k||i.id===k));
  if(nouveaux.length){
    const nom=k=>MODELS[k]&&typeof MODELS[k].nom==='string'&&MODELS[k].nom||k;
    const ex=k=>{const n=MODELS[k]&&MODELS[k].exemplaires|0;return n>1?Math.min(6,n):0;};
    const g={nom:'Propositions : nouveaux modèles',items:nouveaux.map(k=>ex(k)?{k,id:k,n:nom(k),t:'bat',ex:ex(k),nmax:ex(k)}:{k,id:k,n:nom(k),t:'obj'})};
    CAT.groupes.unshift(g);
    for(const it of g.items){it.groupe=g.nom;TOUS.unshift(it);}
  }
}
const estPropo=it=>PROP.has(it.k||it.id);
