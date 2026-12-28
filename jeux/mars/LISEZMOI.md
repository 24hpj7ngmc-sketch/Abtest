# Premier jour sur Mars (V1.5, 28/12)

Mini-jeu de survie, vu dans les yeux du héros, seul. Les bases d'un jeu de survie connu, mais ni son nom, ni ses dessins, ni ses textes. On y entre par son portail dans la Citadelle, ou seul : `/Abtest/jeux/mars/`.

## Le jour 1
Fouiller les caisses, creuser (la pioche), refaire l'oxygène, bâtir (murs, porte, serre, tourelle), tenir la nuit (2 min 45, des rôdeurs de temps en temps, un géant au milieu ; pas de vagues), voir l'aube. Un jour dure 7 min, une partie entière ≈ 9 min. Tous les chiffres sont en haut de `src/regles.js`.

## Les bêtes (V1.5)

- **Peaux (28/12)** : `outils/sculpte.py <nom> 1024` (Blender et numpy, 20 à 110 s) sculpte, déplie et cuit couleur, relief, brillance et lueur ; il range tout dans le bloc `PEAUX` de `mars-betes.js`. `build.py` sort ce bloc dans `peaux.js`, à côté de la page ; sans ce fichier, les bêtes gardent une silhouette simple et le jeu tourne.
Le requin (`req`) et le dragon (`dra`) sont les modèles de l'Atelier (`requin-lisse.js`, `dragon.js`), sans retouche : pour les changer, changer l'original. Leur code part en texte dans la page (`ATELIER_SRC`, `build.py`) et un Worker les prépare (`src/atelier.js`) ; le corps du dragon suit sa tête (`serpente`, `scene.js`). Un seul de chaque à la fois.

- Huit espèces, `dessin/modeles/lobby/mars-betes.js` : rôdeur (`b`), coureur (`ste`), cracheur (`rng`, acide qu'on esquive), gonfleur (`boum`, éclate de près ou abattu), fouisseur (`dig`), volant (`air`), brute (`tank`), géant (`boss`, `boss1` ; `boss3` est une brute géante). Leurs peaux sont sculptées par `outils/sculpte.py` (Blender : l'en-tête dit comment) ; yeux, dents, mouvements à la main dans le modèle.
- Pas de vagues : `RODEURS` (les groupes et leur jour), `B.rodeursNuit` / `B.rodeursJour` (le rythme), `B.nuit` (sa durée). `S.vague` compte les heures de nuit tenues (0 à 5), c'est ce qui paie.

## En main (V1.2)
- La roue : la part « Outils » réunit la pelle (4 coups au même endroit : glace, +14 eau ; un trou sur trois donne des minerais), la pioche (les filons) et le marteau (réparer) ; lâcher sur la part reprend le dernier. Au centre, la main vide (elle frappe).
- Oxygène, eau, faim : trois barres (`.jauges`, dans `jeu.js`) à la forme de `.ath-vie`, au-dessus d'elle ; le bandeau de Mars n'a plus de fond.

## Les jours d'après (V1.1, « ajoute y des features »)
- **Le rover** (dès le jour 1, 15 minerais pour le réparer) : on voit de sa cabine, joystick pour avancer et tourner, il écrase les bêtes et a son propre air. On ne tire pas au volant.
- **À l'aube, « Continuer : jour 2 »** : la base reste, un jour dure 5 min 30, les bêtes sont plus solides, les coureurs arrivent, le géant change. Chaque jour est une partie pour l'île (`pret` puis `fin`) : payée 5 heures de nuit au plus, rien à changer côté île.
- **Un ravitaillement** tombe du ciel chaque jour : minerais et un effet.
- **Le labo enterré** (la carte rouge vient du géant de la première nuit) : quatre salles sans air, trois caisses, un gardien ; le cœur donne le plan du **mortier**, puis deux effets les jours suivants. Il est à x = 200 : `REGLES.dedans(x)`.
- **La sauvegarde** : à chaque aube, sur le téléphone (`localStorage`, `mars-jour-normal` et `mars-jour-difficile`). Perdu : on reprend à la dernière aube. « Recommencer au jour 1 » est dans la carte, page Partie. Une partie où le menu DEV a servi n'est pas gardée.

## Les fichiers
- `src/regles.js` : les règles pures (`REGLES`), sans écran ; `scene.js` : la 3D ; `son.js` ; `jeu.js` : l'ATH, la roue, la carte, les menus, la boucle ; `pont-lobby.js` : ce que l'île appelle (`JourSurMars`).
- **Aucune copie ici** : `build.py` lit à leur original les modules communs (`atelier/`), les bêtes et la tourelle (`jeux/ile/gfx/models/`), les mains (`jeux/dt/`), la map, les bâtiments et le rover (`dessin/modeles/lobby/map-mars.js`), le labo et son cœur (`mars-labo.js`), les outils en main (`mars-outils.js`). Un de ces fichiers change : relancer `build.py`.
- `map.mars` avec `{ jeu: true }` rend la map sans les pièces à bâtir, plus `haut`, `lieux`, `filons`, `solides`, `rayon`.
- Dans l'île : la fiche `atelier/jeux/mars.js` et le jeu fabriqué `atelier/mars/mars-pour-lobby.js` (ne pas modifier à la main).

## Fabriquer et tester
`python3 jeux/mars/build.py`, puis `cd atelier && ./publier.sh`. Les tests veulent three.js 0.128.0 dans `jeux/mars/construit/three.min.js` (pas dans le dépôt). Tous ensemble, moins d'une minute :
- `node jeux/mars/tests/regles.js` : les règles, et un robot qui joue 12 parties de quatre jours (15 s) ;
- `node jeux/mars/tests/partie.js` : vrais gestes sur un iPhone simulé (20 s) ;
- `node jeux/mars/tests/suite.js` : le rover, le labo, le jour 2, la sauvegarde, au doigt (20 s) ;
- `node jeux/mars/tests/entiere.js [dossier]` : deux jours entiers dans la vraie page, photos en option (20 s) ;
- `cd atelier && ./mktest.sh && node tests/runmars.js` : portail, menu, partie, paie, retour.

## Messages avec l'île
L'île envoie `{mars:'dev'|'paie'…}`, le jeu répond par le même canal ; détail dans `src/pont-lobby.js` et `atelier/jeux/mars.js`. Marqueurs `/*@MARS_…@*/` : prettier peut changer leurs guillemets, `build.py` s'arrête s'il ne les retrouve pas.

## Pas fait
À plusieurs, bonus de l'île (arbres). La sauvegarde ne suit pas d'un téléphone à l'autre. Jamais essayé sur un vrai iPhone.
