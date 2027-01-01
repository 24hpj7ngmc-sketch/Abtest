# L'Atelier des sites

En ligne : `/Abtest/sites/`. On compose un site ligne par ligne avec des morceaux de versions déjà faites ; à la fin, il a son adresse à lui. Demandé le 29/12, croquis 1 choisi (« ligne par ligne »). À part du jeu et de l'Atelier 3D (`dessin/`). Fabriquer un nouveau site : `METHODE.md`.

## Ce qu'il y a
- `catalogue.js` : tout ce qui se mélange (lignes, morceaux, images) et les mélanges gardés pour toujours (`gardes`).
- `index.html`, `atelier.css`, `atelier.js` : l'atelier (Mixer, Mes sites, Morceaux). L'aperçu est le vrai site dans un cadre, piloté par `EF.pose(recette, ligne)`.
- `ef-test/` : le moteur, un seul site dont chaque ligne a ses versions. `socle.js` lit la recette ; un fichier par ligne (`accueil.js`, `menu.js`, `rayon.js`, `ventes.js`, `produit.js`, `commande.js`) ; `pages.js` passe d'un écran à l'autre ; `style.css` est commun, `morceaux.css` porte les différences (`[data-menu="2"]`…). Photos, film et lettres viennent de `/ef-test/`.
- `magasin/` : « Votre magasin », une supérette de bord de mer inventée (31/12). Trois lignes : `ouverture` (52), `rayons` (26), `retrait` (24), 32 448 mélanges. Ouvertures 13 à 15 : dessins dans `dessins/`, faits par `fabrique/dessins.py`. Ouvertures 7 à 12 et 16 à 24 : mondes 3D (`fabrique/mondes.js`, `mondes2.js`, `mondes3.js`, `mondes4.js`, `mondes5.js`, `mondes6.js`, `mondes7.js` (28), `mondes8.js` (30), `mondes9.js` (34), `mondes10.js` (35, 36), `mondes11.js` (37), `mondes12.js` (39), `mondes13.js` (41), `mondes14.js` (44), `mondes15.js` (45), `mondes16.js` (47), `mondes17.js` (49, 50), `mondes18.js` (51), base commune `socle.js`, produits dans `fabrique/objets.js`, three + cannon-es, compilés dans `magasin/` par `node fabrique/faire.cjs` ; `magasin/trois.js` porte three et la base, une seule fois pour tous les mondes) ; rayons et retraits 6 et plus : base commune `rayons-commun.css`, `retrait-commun.css`. `recette.js` lit l'adresse et charge un style par ligne (`styles/`, chacun dans son enveloppe `.oN`, `.rN`, `.hN`, donc sans se gêner) ; `moteur.js` : produits, panier, promos (seulement avec l'ouverture 6) ; `ouvertures.js`, `rayons.js`, `retraits.js` : les morceaux ; `caisse.js` : fiche, panier, commande, côté magasin. `mer.js` est fabriqué depuis `fabrique/mer.js` (esbuild et three : `--bundle --minify --format=iife --loader:.glb=binary`) ; vignettes et petites vidéos : `fabrique/clips.cjs`. Tout y est inventé : jamais le nom d'un vrai commerce.

Le site mélangé se choisit en haut à droite (`?site=magasin` dans une adresse) ; chacun garde son mélange en cours. Une adresse `?mix=` sans nom de site est une ancienne adresse d'EF Test.

## La recette
`ef-test/?mix=1-3-2-1-2-3&nom=…` : un numéro par ligne, dans l'ordre du catalogue (accueil, menu, rayons, ventes, produit, commande). Le numéro est celui de la version d'origine. **Un numéro donné ne change jamais et une nouvelle ligne s'ajoute à la fin** : sinon les adresses déjà partagées montrent autre chose. Un numéro inconnu ou absent prend celui de la version 3.

« Mes sites » est gardé sur l'appareil seulement (Safari peut l'effacer après une longue absence) ; l'adresse, elle, marche toujours. Mélange à garder pour de bon : l'ajouter à `gardes`.

## Ajouter
- **Un morceau** : son entrée dans `catalogue.js` (nouveau numéro, image, film), son cas dans le fichier de sa ligne (`M.menu===4`), son style dans `morceaux.css`, et son contrôle dans `tests/tous.js`.
- **Un autre site** : une entrée au catalogue et un dossier avec sa page, qui comprend `?mix=` et `EF.pose`. L'atelier le propose alors tout seul dans la liste en haut.

## Vérifier (serveur lancé un dossier au-dessus du dépôt, adresse par `U`)
- `tests/tous.js`, `PART=0` à `3` en même temps : les 486 mélanges, six écrans chacun.
- `tests/usage.js` : créer, renommer, rouvrir, partager, modifier, supprimer, gestes dans les sites créés.
- `tests/magasin.js` (lancer ensemble `PARTIE=mix` et `PARTIE=atelier`) : un échantillon de mélanges de « Votre magasin » qui couvre chaque morceau avec chaque voisin, une commande entière, le passage d'un site à l'autre, cinq tailles d'écran.
