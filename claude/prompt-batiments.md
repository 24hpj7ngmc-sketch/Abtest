# Reprise du chantier : tous les bâtiments de l'île dans le nouveau style

Consigne laissée le 07/12 par le Claude précédent, à la demande du propriétaire. Jeu en V19.14 sur `main`.

## À qui tu parles

- Le propriétaire se fait appeler **« Grand Dieu tout-puissant »** : appelle-le ainsi.
- Il n'a pas d'ordinateur : il teste sur un iPhone 17 Pro Max, le jeu ouvert comme une appli. Réponds en français, court, le résultat d'abord, sans jargon.
- Si un point n'est pas clair : 2 ou 3 questions à choix, avec ton choix recommandé.
- Travail visuel : envoie toujours une photo (avant/après si possible). Dis franchement ce que tu n'as pas pu vérifier (rien n'a jamais été vu sur un vrai téléphone de ton côté).
- Il a donné son feu vert pour lire, modifier, tester, committer et pousser sur `main` sans redemander. Exceptions : rien d'irréversible (sauvegarde de joueur, historique, `push --force`), rien dans `dessin/` (l'Atelier du dessinateur), jamais de pull request sans qu'il le demande.
- Lis `CLAUDE.md`, puis `atelier/NOTES.md` (V19.9 à V19.14) avant de toucher quoi que ce soit.

## L'objectif

**Poser sur tous les bâtiments de l'île le style créé sur le Marchand**, sur l'île d'essai d'abord.

Le style validé (matière n° 17), obtenu pas à pas avec lui :
- **Murs** : marbre poli bleuté (« pierre de lune »), grands nuages doux, veines sombres qui ondulent.
- **Lueur d'or** : un fin filet doré au cœur de la grande veine, qui respire et glisse lentement. Il a insisté : « pas trop, un petit détail mais qui fait son importance ».
- **Sol et socle** (ce qui regarde vers le haut, et le pied des murs sous 1,7 m) : moellons bleutés, l'or dans une partie des joints.
- Abandonnés : le kit médiéval (« ça fait Minecraft »), la mousse au pied, l'enduit.
- Repoussé à plus tard, à sa demande : le sol blanc de la place du village.

## Où c'est dans le code

Tout est dans `atelier/src/lobby/packs.js` :
- `pksMatiereMat(M0)` : clone la matière mate d'un modèle (canal `'m'` du kit K) et lui ajoute le dessin par `onBeforeCompile`. Le dessin est calculé à l'écran d'après la place et la normale de chaque point du modèle (rien n'est peint dans les modèles, pas de fichier de texture).
- `#define PK_VAR` choisit la matière : 17 = celle du jeu ; 1 à 16 = les essais de la planche (à garder tant qu'il compare, puis à nettoyer avec son accord). `PKS.matVar` force un numéro.
- `pksMatiere(g)` : pose la matière sur un groupe de bâtiment. Aujourd'hui appelée seulement pour le Marchand, par `packsMarchand(B, g)` (appelé dans `vilView`, `atelier/src/lobby/village.js`, et à l'allumage des packs).
- La lueur : `uniform pkT` = `PKS.matT`, avancé dans `packsTick`.
- Quelles surfaces sont touchées : les couleurs claires et peu saturées (`clair`) reçoivent le marbre ; l'ardoise bleue (`ard`) reçoit des tuiles. L'or, les vitraux, le bois, le canal brillant `'s'` ne changent pas.
- Tout cela ne marche qu'avec les packs allumés (`PKS.on`) : île d'essai « au maximum ».
- Ne fonctionne qu'avec le vrai three.js r128 : le petit three des tests (`gfx/three-lite.js`) ignore `onBeforeCompile`, donc les tests ne voient pas la matière.

## Ce qu'il reste à faire

1. **Étendre à tous les bâtiments** : appeler `pksMatiere(g)` pour chaque bâtiment dans `vilView` (et à l'allumage, comme pour le Marchand), plus la Citadelle, le Palais et les supports/passerelles si ça jure à côté. Regarder aussi les décors (statues, fontaine, lanternes) : à lui montrer avant de décider.
2. **Vérifier bâtiment par bâtiment en photo** : les colonnes (le marbre leur va, mais le socle en moellons coupe leur pied à 1,7 m : peut-être à exclure), les toits (les tuiles d'ardoise n'ont été vues que sur la planche, pas validées), les dômes, les escaliers hauts, les bâtiments mis à l'échelle (le dessin grandit avec eux).
3. **Éteindre proprement** : quand les packs s'éteignent (`packsEteindre`), les bâtiments gardent la matière clonée ; à remettre d'origine.
4. **Fluidité** : le dessin est calculé pour chaque pixel (bruit, moellons = 9 cases par pixel). Sur un village entier, mesurer, et alléger au besoin (moins loin, moellons seulement de près). Lui demander son ressenti sur le téléphone : son compteur DEV affiche les images par seconde.
5. **Lui montrer une planche du village entier** avant et après, puis ajuster avec lui (force des veines, de l'or, hauteur du socle).
6. Ensuite seulement, avec son accord : passer aux vraies îles, et nettoyer les matières d'essai 1 à 16.

## Faire des photos

- `cd atelier && ./mktest.sh`, puis par exemple :
  `NU=1 SHOT=1 R128=1 THREE_R128=<chemin de three.min.js r128> VUES=m1 VUES_PLUS='[["m1",[30,62,58,80]]]' node tests/mesureforet.js`
  (une vue = `[x, z, versX, versZ]` ; `NU=1` enlève l'interface ; `LISSE=1` donne l'« avant » ; `KIT=1` remet le kit médiéval). Les images arrivent dans `atelier/shots/`.
- three.js r128 n'est pas dans le dépôt : `npm pack three@0.128.0` dans un dossier temporaire.
- Places des bâtiments de l'île d'essai : `save.vil` (Marchand 58, 80 ; Taverne 85, -54 ; Mairie -60, 82 ; Musée -92, -74 ; Maison -98, 9…). Bonnes vues : Taverne `[57,-36,85,-54]`, Musée `[-60,-40,-92,-74]`, Marchand `[30,62,58,80]` et `[40,60,58,80]`.
- Pour changer de matière en marche dans une page : `M.defines = { PK_VAR: n }; M.needsUpdate = true` sur chaque `M` de `PKS.mat`.

## Avant de pousser

- `prettier --write` sur les seuls fichiers que tu as changés ; `./publier.sh` (dans `atelier/`) ; puis `git checkout -- dessin` (le script retouche des pages de l'Atelier : ne jamais les committer).
- `node tests/runpacks.js` (≈ 100 s, 21 contrôles) et `python3 qualite/garde-fou.py` → « garde-fou : OK ». Il faut `esbuild` (`npm i -g esbuild`) sinon un contrôle échoue. Le contrôle « pages de l'Atelier » rate parfois à cause de `dessin/` : ce n'est pas le jeu, il a dit de pousser le jeu quand même.
- Le lexique refuse certains mots dans les textes du code (exemple : « rang ») : `python3 atelier/outils/lexique.py`.
- Une version par changement (`atelier/VERSION`, tête de `atelier/NOTES.md`), une ligne dans les notes, puis pousser sur ta branche et sur `main` (fusionner `origin/main` avant, sans jamais réécrire l'historique).

## Autre sujet ouvert (hors bâtiments)

Les codes d'île ne se créent plus : la connexion anonyme est coupée dans la console Firebase du projet `abtest-jeu` (Authentication → Sign-in method → Anonyme → Activer). Lui seul peut la rallumer ; le lien lui a été donné.
