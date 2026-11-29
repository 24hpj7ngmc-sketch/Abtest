// Le catalogue mis à plat : TOUS (toutes les entrées), parCle().
const TOUS=[];
for(const g of CAT.groupes)for(const it of g.items){it.groupe=g.nom;TOUS.push(it);}
const parCle=k=>TOUS.find(i=>i.id===k);
TOUS.forEach((it,i)=>{it.id=it.id||it.k;});

