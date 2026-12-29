// Tout ce que l'Atelier des sites sait mélanger. Ajouter un morceau = une entrée ici, plus son code dans le dossier du site (voir LISEZMOI.md).
// Un numéro donné ne change jamais : il est écrit dans l'adresse des sites déjà créés. Une nouvelle ligne se met à la fin.
{const C='../ef-test/versions/clips/',m=(nom,texte,vue,image)=>({nom,texte,image:image||C+vue+'.jpg',film:C+vue+'.mp4'});
window.CATALOGUE={'ef-test':{nom:'EF Test',page:'ef-test/',lignes:[
 {id:'accueil',nom:"L'accueil",morceaux:{1:m('Au doigt',"Le film avance quand tu fais défiler",'accueil-1'),2:m('Film seul',"Le film joue tout seul derrière",'accueil-2'),3:m('Ta ville',"On choisit sa ville sur le film",'accueil-3')}},
 {id:'menu',nom:'Le menu',morceaux:{1:m('Barre en haut',"Une petite barre, toujours là",'menu-1'),2:m('Plongée',"Des mots géants, on plonge dans la fleur",'menu-2','vues/menu-2.jpg'),3:m('Se déplie',"Les mots géants s'ouvrent en rayons",'menu-3')}},
 {id:'rayon',nom:'Les rayons',morceaux:{1:m('Deux par ligne',"De grandes photos sur fond noir",'rayon-1'),2:m('Étagères',"Elles s'allument une par une",'rayon-2'),3:m('Avec étapes',"Étagères, et Fleurs + ou CBD à part",'rayon-3')}},
 {id:'ventes',nom:'Les ventes',morceaux:{1:m('Ça éclate',"Le produit éclate en morceaux",'ventes-1'),2:m('Vitrines',"Une vitrine éclairée par produit",'ventes-2'),3:m('Avec étapes',"Les vitrines, et les étapes en haut",'ventes-3')}},
 {id:'produit',nom:'La page produit',morceaux:{1:m('Nom géant',"Son nom en violet derrière",'produit-1'),2:m('Vitrine',"Il vole de l'étagère à la vitrine",'produit-2'),3:m('Avec étapes',"La vitrine, et les étapes en haut",'produit-3')}},
 {id:'commande',nom:'La commande',morceaux:{1:m('Panier',"Il s'ouvre sur le côté",'commande-1'),3:m('Page retrait',"Une page à part, avec QR code",'commande-3')}}],
 // les mélanges gardés pour toujours dans le dépôt
 gardes:[{nom:'Version 3',mix:'3-3-3-3-3-3',note:'En ligne'},{nom:'Version 2',mix:'2-2-2-2-2-1'},{nom:'Version 1',mix:'1-1-1-1-1-1'}]}};
// une recette lue dans une adresse : toujours complète, même vieille ou abîmée
window.lireMix=(site,t)=>{const L=CATALOGUE[site].lignes,d=CATALOGUE[site].gardes[0].mix.split('-'),r=(t||'').split('-');return L.map((l,i)=>+(l.morceaux[r[i]]?r[i]:d[i]||Object.keys(l.morceaux)[0]))}}
