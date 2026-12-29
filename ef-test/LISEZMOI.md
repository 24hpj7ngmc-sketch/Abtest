# EF Test

Démo d'un site de boutique (29/12), projet à part : ni le jeu, ni l'Atelier, ni CD Test. En ligne : `/Abtest/ef-test/` (`noindex`, « Démo, aucune vente », aucun paiement).

- `index.html`, `style.css`, `site.js` (film au défilement, ventes, rayons, fiches, panier), `relief.js` (photos rééclairées et éclatées, WebGL), `produits.js` (prix d'exemple).
- `film-0.json` à `film-4.json` : le film, 99 images WebP calculées dans Blender. `p/` : photos détourées et cartes de relief (`-n`) ; `v/` : vignettes des rayons.
- Voir en local : `python3 -m http.server` dans le dossier (le film ne se charge pas en `file://`).
- Scripts du film, du détourage et des tests : fichiers du projet Claude, `ef-test/sources/`.
- Photos, noms et textes viennent d'une vraie boutique : à remplacer avant tout usage commercial.
