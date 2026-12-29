# Fabriquer un site : la méthode, à relire avant chaque nouveau site

Tirée d'EF Test (29/12). Les scripts sont dans `sites/fabrique/`, l'exemple vivant dans `ef-test/`, ses versions figées dans `ef-test/versions/`. Projet à part : ni le jeu, ni l'Atelier (`dessin/`).

## L'ordre du travail
1. Panneau du centre de contrôle allumé, une note à chaque étape, croquis et questions dedans.
2. **Croquis avec les vraies images** (jamais plats) : plusieurs sites vraiment différents, chacun montré sur trois ou quatre écrans de téléphone. `croquis-accueils.py`, `croquis-rangements.py`, `croquis.css` : du HTML rempli puis photographié.
3. Son choix, puis développer. Captures sur 390 x 664, 390 x 844, 360 x 560, 1440 x 900 et couché, regardées une par une.
4. Tests, mise en ligne sur `main`, tests refaits à la vraie adresse.
5. **Toute version publiée est gardée**, s'ajoute à la page de comparaison, et ses morceaux à l'Atelier des sites (`LISEZMOI.md`).

## Ce qui a plu, ce qui a été refusé
- Plu : le film 3D, le menu géant, le menu qui se déplie, les étagères éclairées, les versions côte à côte.
- Refusé : une seule longue page, un accueil à faire défiler pour voir le film (mais cette version, revue ensuite, peut resservir), un rangement confus, les nuages de particules, les dégradés violets partout, les cartes arrondies partout, ce qui « fait IA ».

## Les recettes
| Morceau | Comment | Où |
|---|---|---|
| Film 3D | Blender sans écran (`pip install bpy`), 640 x 1388, 22 échantillons, 30 à 60 s l'image ; puis `web.py` (halo, WebP) et `paquets.py` (5 paquets, le début d'abord) | `fleur.py`, `film.py`, `lance.sh` |
| Film dans la page | images décodées au fur et à mesure sur un canvas, fondu entre deux ; 15 gardées en mémoire au plus | `ef-test/site.js`, « film » |
| Film au doigt | la position dans la page choisit l'image | `ef-test/versions/1/site.js` |
| Plongée | le film accélère vers le cœur de la fleur, zoom, noir, page suivante | `ef-test/site.js`, `plonger` |
| Menu qui se déplie | `grid-template-rows` de 0fr à 1fr, les autres mots rapetissent | `ef-test/style.css`, `.plis` |
| Produit détouré et éclairé en direct | détourage et carte de relief, puis WebGL ; une seule toile déplacée de vitrine en vitrine | `coupe.py`, `ef-test/relief.js` |
| Produit qui éclate | morceaux irréguliers (jamais des points) | `relief.js`, valeur `e` |
| Étagères qui s'allument | vignettes coupées au plus juste, lumière CSS, `IntersectionObserver` | `vign2.py`, `.etagere` |
| Produit qui vole vers sa page | copie de l'image animée entre les deux places | `ef-test/site.js`, `volp` |
| Versions côte à côte | versions figées depuis git, chaque morceau filmé, page de comparaison | `versions.py`, `filme.js`, `comparer.py` |

## Les vérifications
`essai.js` (parcours, prix, panier, largeurs, textes coupés), `gestes2.js` (captures), `mesure.js` (processeur ralenti 4 fois), `essaiv.js` (page des versions). Adresse par la variable `U`. Le serveur local se lance un dossier au-dessus, comme en ligne.

## Les pièges déjà rencontrés
- Un `id` égal à un `#nom` de page fait défiler l'écran tout seul.
- Une classe déjà prise ailleurs (`plein`) change la couleur sans prévenir.
- Sur téléphone simulé, `innerWidth` peut mentir au chargement : `document.documentElement.clientWidth`.
- N'envoyer que si les tests passent : `set -e` avant le `git push`.
- Dire « démo », sans paiement, avec `noindex`, tant que photos et textes viennent d'une vraie boutique.

Les scripts gardent leurs chemins d'origine (`/tmp/film`) : à adapter en tête de fichier.

**Page ouverte depuis une icône d'iPhone : pas de bande noire en bas** (confirmé sur son iPhone, 29/12). Avec `black-translucent` et `viewport-fit=cover`, l'iPhone n'agrandit la page que si elle est déjà aussi haute que l'écran : dans l'appli (`navigator.standalone`), `html` et `body` font `100lvh`, sans `overflow:hidden`, et rien ne change cette hauteur ensuite. Exemple : `html.appli`, `centre/src/style.css`.
