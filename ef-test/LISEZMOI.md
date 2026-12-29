# EF Test

Démo d'un site de boutique (29/12), projet à part : ni le jeu, ni l'Atelier, ni CD Test. En ligne : `/Abtest/ef-test/` (`noindex`, « Démo, aucune vente », aucun paiement).

- Parcours en trois étapes, toujours affichées : 1 boutique (`#ville`, en grand sur le film à la première visite, gardée ensuite), 2 produits (`#accueil`, menu géant dont chaque mot se déplie en rayons ; `#fleurs`, `#fleurs-plus`, `#fleurs-cbd`, `#resines`, `#resines-plus`, `#resines-simples`, `#ventes`, `#p-<id>`), 3 retrait ou livraison (`#retrait`). `#boutiques` explique le retrait. Pas de stock par boutique : les mêmes produits partout.
- `index.html`, `style.css`, `site.js`, `relief.js` (photo rééclairée en direct, WebGL, une seule toile déplacée de vitrine en vitrine), `produits.js` (prix d'exemple ; `b` : place du produit dans sa photo, pour le poser sur l'étagère).
- `film-0.json` à `film-4.json` : le film, 99 images WebP calculées dans Blender. `p/` : photos détourées et cartes de relief (`-n`) ; `v/` : vignettes des étagères, coupées au plus juste (`vign2.py`).
- Voir en local : `python3 -m http.server` dans le dossier (le film ne se charge pas en `file://`).
- Scripts du film, du détourage et des tests : fichiers du projet Claude, `ef-test/sources/`.
- Photos, noms et textes viennent d'une vraie boutique : à remplacer avant tout usage commercial.
- `versions/` : les versions côte à côte, morceau par morceau (vidéos de `clips/`), chacune ouvrable en vrai (`versions/1/` film au doigt, `2/` menu géant, `3/` boutique d'abord). Copies figées qui partagent le film, `p/` et les polices du site : ne pas les renommer ni les modifier sans vérifier `versions/`. Nouvelle version publiée : l'ajouter ici aussi.
