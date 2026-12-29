# EF Test

Démo d'un site de boutique (29/12), projet à part : ni le jeu, ni l'Atelier, ni CD Test. En ligne : `/Abtest/ef-test/` (`noindex`, « Démo, aucune vente », aucun paiement).

- Pages : l'accueil (le film joue seul derrière un menu géant ; toucher un mot fait plonger le film), Fleurs et Résines (étagères qui s'allument), Ventes, Boutiques, une page par produit, le panier. Adresses `#fleurs`, `#resines`, `#ventes`, `#boutiques`, `#p-<id>`.
- `index.html`, `style.css`, `site.js`, `relief.js` (photo rééclairée en direct, WebGL, une seule toile déplacée de vitrine en vitrine), `produits.js` (prix d'exemple ; `b` : place du produit dans sa photo, pour le poser sur l'étagère).
- `film-0.json` à `film-4.json` : le film, 99 images WebP calculées dans Blender. `p/` : photos détourées et cartes de relief (`-n`) ; `v/` : vignettes des étagères, coupées au plus juste (`vign2.py`).
- Voir en local : `python3 -m http.server` dans le dossier (le film ne se charge pas en `file://`).
- Scripts du film, du détourage et des tests : fichiers du projet Claude, `ef-test/sources/`.
- Photos, noms et textes viennent d'une vraie boutique : à remplacer avant tout usage commercial.
