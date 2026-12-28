# Premier jour sur Mars (V1.0, 28/12)

Mini-jeu de survie, vu dans les yeux du héros, seul. Les bases d'un jeu de survie connu, mais ni son nom, ni ses dessins, ni ses textes. On y entre par son portail dans la Citadelle, ou seul : `/Abtest/jeux/mars/`.

## Le jour 1
Fouiller les caisses, creuser (Pelle), refaire l'oxygène, bâtir (murs, porte, serre, tourelle), tenir 5 vagues la nuit, voir l'aube. Un jour dure 7 min, une partie entière ≈ 9 min. Tous les chiffres sont en haut de `src/regles.js`.

## Les fichiers
- `src/regles.js` : les règles pures (`REGLES`), sans écran ; `scene.js` : la 3D ; `son.js` ; `jeu.js` : l'ATH, la roue, la carte, les menus, la boucle ; `pont-lobby.js` : ce que l'île appelle (`JourSurMars`).
- **Aucune copie ici** : `build.py` lit à leur original les modules communs (`atelier/`), les bêtes et la tourelle (`jeux/ile/gfx/models/`), les mains (`jeux/dt/`), la map et les bâtiments (`dessin/modeles/lobby/map-mars.js`, clés `map.mars` et `mars.*`). Un de ces fichiers change : relancer `build.py`.
- `map.mars` avec `{ jeu: true }` rend la map sans les pièces à bâtir, plus `haut`, `lieux`, `filons`, `solides`, `rayon`.
- Dans l'île : la fiche `atelier/jeux/mars.js` et le jeu fabriqué `atelier/mars/mars-pour-lobby.js` (ne pas modifier à la main).

## Fabriquer et tester
`python3 jeux/mars/build.py`, puis `cd atelier && ./publier.sh`. Les tests veulent three.js 0.128.0 dans `jeux/mars/construit/three.min.js` (pas dans le dépôt). Tous ensemble, moins d'une minute :
- `node jeux/mars/tests/regles.js` : les règles, et un robot qui joue 12 parties (3 s) ;
- `node jeux/mars/tests/partie.js` : vrais gestes sur un iPhone simulé (20 s) ;
- `node jeux/mars/tests/entiere.js [dossier]` : une partie entière dans la vraie page, photos en option (20 s) ;
- `cd atelier && ./mktest.sh && node tests/runmars.js` : portail, menu, partie, paie, retour.

## Messages avec l'île
L'île envoie `{mars:'dev'|'paie'…}`, le jeu répond par le même canal ; détail dans `src/pont-lobby.js` et `atelier/jeux/mars.js`. Marqueurs `/*@MARS_…@*/` : prettier peut changer leurs guillemets, `build.py` s'arrête s'il ne les retrouve pas.

## Pas fait
À plusieurs, jours suivants, labo ouvert, rover à conduire, bonus de l'île (arbres). Jamais essayé sur un vrai iPhone.
