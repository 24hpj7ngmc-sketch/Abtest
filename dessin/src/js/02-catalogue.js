// Le catalogue mis à plat : TOUS (toutes les entrées), parCle().
const TOUS=[];
for(const g of CAT.groupes)for(const it of g.items){it.groupe=g.nom;TOUS.push(it);}
const parCle=k=>TOUS.find(i=>i.id===k);
TOUS.forEach((it,i)=>{it.id=it.id||it.k;});

// les propositions du dessinateur (dessin/modeles/) : PROP = les clés qu'elles changent ; un nouveau modèle a son propre groupe en tête de liste
// (son nom dans la liste : MODELS['…'].nom si le fichier le donne, sinon sa clé)
const PROP=new Set(typeof PROPOS!=='undefined'?PROPOS:[]);
{
  const nouveaux=[...PROP].filter(k=>!TOUS.some(i=>i.k===k||i.id===k));
  if(nouveaux.length){
    const nom=k=>MODELS[k]&&typeof MODELS[k].nom==='string'&&MODELS[k].nom||k;
    const g={nom:'Propositions : nouveaux modèles',items:nouveaux.map(k=>({k,id:k,n:nom(k),t:'obj'}))};
    CAT.groupes.unshift(g);
    for(const it of g.items){it.groupe=g.nom;TOUS.unshift(it);}
  }
}
const estPropo=it=>PROP.has(it.k||it.id);
