# L'Atelier des sites

En ligne : `/Abtest/sites/`. On compose un site ligne par ligne avec des morceaux de versions déjà faites ; à la fin, il a son adresse à lui. Demandé le 29/12, croquis 1 choisi (« ligne par ligne »). À part du jeu et de l'Atelier 3D (`dessin/`). Fabriquer un nouveau site : `METHODE.md`.

## Ce qu'il y a
- `catalogue.js` : tout ce qui se mélange (lignes, morceaux, images) et les mélanges gardés pour toujours (`gardes`).
- `index.html`, `atelier.css`, `atelier.js` : l'atelier (Mixer, Mes sites, Morceaux). L'aperçu est le vrai site dans un cadre, piloté par `EF.pose(recette, ligne)`.
- `ef-test/` : le moteur, un seul site dont chaque ligne a ses versions. `socle.js` lit la recette ; un fichier par ligne (`accueil.js`, `menu.js`, `rayon.js`, `ventes.js`, `produit.js`, `commande.js`) ; `pages.js` passe d'un écran à l'autre ; `style.css` est commun, `morceaux.css` porte les différences (`[data-menu="2"]`…). Photos, film et lettres viennent de `/ef-test/`.

## La recette
`ef-test/?mix=1-3-2-1-2-3&nom=…` : un numéro par ligne, dans l'ordre du catalogue (accueil, menu, rayons, ventes, produit, commande). Le numéro est celui de la version d'origine. **Un numéro donné ne change jamais et une nouvelle ligne s'ajoute à la fin** : sinon les adresses déjà partagées montrent autre chose. Un numéro inconnu ou absent prend celui de la version 3.

« Mes sites » est gardé sur l'appareil seulement (Safari peut l'effacer après une longue absence) ; l'adresse, elle, marche toujours. Mélange à garder pour de bon : l'ajouter à `gardes`.

## Ajouter
- **Un morceau** : son entrée dans `catalogue.js` (nouveau numéro, image, film), son cas dans le fichier de sa ligne (`M.menu===4`), son style dans `morceaux.css`, et son contrôle dans `tests/tous.js`.
- **Un autre site** : une entrée au catalogue et un dossier avec sa page, qui comprend `?mix=` et `EF.pose`. L'atelier n'en montre qu'un aujourd'hui (`SITE` dans `atelier.js`) : le choix du site reste à dessiner.

## Vérifier (serveur lancé un dossier au-dessus du dépôt, adresse par `U`)
- `tests/tous.js`, `PART=0` à `3` en même temps : les 486 mélanges, six écrans chacun.
- `tests/usage.js` : créer, renommer, rouvrir, partager, modifier, supprimer, gestes dans les sites créés.
