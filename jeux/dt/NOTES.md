# Dernier Toit — fiche de reprise (V6.7, 01/12/2026)

À lire en 5 minutes. L'historique version par version, les décisions anciennes et les vieux contrats sont dans `HISTORIQUE.md`. Plan des dossiers : `ARCHITECTURE.md` ; contrat avec le lobby : `LOBBY.md` ; multi : `MULTI.md` ; guides par dossier : `regles/`, `affichage/`, `interface/` `LISEZMOI.md`.

## Le jeu en bref
Tower defense à la 1re personne, joué sur iPhone (paysage, 966 × 366 dans l'appli Claude), en iframe derrière le portail « Dernier Toit » du lobby, aussi jouable seul (`publie.html`). Dix jours à tenir sur le toit d'un immeuble rectangle de 52 × 26 m, au bord d'une avenue géante nord-sud de 52 m.
- **« Ils s'échappent » (`S.mode==='out'`)** : le mode sur lequel on travaille. Une horde sort de l'immeuble et fuit par l'avenue ; 25 % (jour 1) à 50 % (jour 10) des zombies attaquent ; un fuyard qui croise le joueur à moins de 5 m le charge ; cloisons cassables, masse, planches, tyroliennes, escalade, grappin, variantes de zombies, boutiques.
- **« Ils arrivent » (`'in'`)** : les zombies escaladent les façades. **Frédéric a dit de le GARDER, figé** : n'y touche pas.
- Six héros (Braise feu, Ondine eau, Sylve bois, Roc terre, Volt élec, Zéphyr vent), chacun avec voies (a/b) ; élément de l'arme et du héros choisis au lobby ; six armes (fusil, pistolet, assaut, sniper, pompe, lance-flammes) + Masse.
- Reprise de partie au jour perdu (`save.reprise`, par rang du lobby) ; jour 10 tenu = niveau fini (au lobby : « Retour au lobby » seulement). Multi : l'hôte simule, l'arbre et la caisse de l'hôte valent pour tous.
- L'écran de jeu (bandeau, barre d'outils, sélecteur d'armes, Tir à glisser, mini-carte, alliés) est le module commun `ath.js` (copie de `atelier/ath/ath.js`, ne pas modifier ici).

## Comment c'est fait
- `regles/` : les règles, **sans 3D**, tournent aussi sous Node. `affichage/` : la 3D. `sons/` : synthé WebAudio. `interface/` : page, commandes, HUD, menu, arbre, carte, DEV, sauvegarde, `lobby.js` (lancement), `multi.js`. `gfx/` : kit `K`, `three-lite` (aperçu des tests), modèles (`models/`), photos des armes.
- **Une seule portée globale** : pas de modules ; l'ordre des fichiers est celui de chaque `ordre.txt` (il ne compte que pour ce qui s'exécute au chargement : les `const` ne sont pas remontées, les `function` oui). Un nom utilisé dans un autre dossier ne se renomme pas.
- Noms du cœur : `S` (partie), `S.z`/`Z` (zombies), `S.p`/`p` (joueur), `P` (améliorations dérivées de l'arbre), `S.ev` (événements règles → affichage/sons), `save` (sauvegarde `dernier-toit-v1`).
- **Où changer quoi** : une règle ou un chiffre → `regles/` ; une arme → `regles/armes.js` + `affichage/armes.js` + `gfx/models/mains.js` ; un héros/sort → `regles/heros.js`, `voies.js`, `capacites.js` + `affichage/heros*.js` ; un zombie → `regles/zombies*.js`, `affichage/zombies.js`, `variantes.js` ; l'immeuble → `regles/immeuble.js` (BX, BZ, BOX, FLOORS…) **et** `gfx/models/toit.js` (ils doivent rester d'accord) ; l'écran de jeu → `interface/hud.js`, `commandes.js` (`ath.js` est commun) ; le menu et la fin de partie → `interface/menu.js` ; la sauvegarde → `interface/sauvegarde.js` (**garder les conversions** : des joueurs ont de vieilles sauvegardes) ; le contrat lobby → `interface/lobby.js`, `pont-lobby.js` (modèle de `dt-pour-lobby.js`) et `LOBBY.md` ; le multi → `regles/multi.js`, `interface/multi.js`, `affichage/joueurs.js`.
- Partagés avec d'autres dossiers (ne pas modifier ici seulement) : `interface/ath.js`, `interface/marche.js` (le déplacement commun), les six modèles de héros dans `gfx/models/`, `mains.js`, `shared.js`, `gfx/kit.js`, `three-lite.js` : ils sont recopiés par `atelier/outils/communs.sh` ; l'Atelier du dessinateur (`dessin/`) lit aussi `gfx/models/`.
- Multi entre versions : l'instantané ignore une fin inconnue, les champs publiés sont facultatifs et bornés à la réception ; ne rien casser dans `regles/multi.js` sans lire `MULTI.md`.

## Marche à suivre
1. `export NODE_PATH=/opt/npm-tools/node_modules` (Playwright). Mise en forme : `/opt/node22/bin/prettier --write <fichiers JS touchés>` puis `node --check`.
2. `python3 build.py` fabrique `publie.html` (page publiée), `test3d.html` (tests), `regles.js` (tests Node), `toit.html`, `dt-pour-lobby.js` (jeu à coller dans le lobby ; **non suivi par git** : c'est le lobby qui garde sa copie dans `atelier/dt/dt-pour-lobby.js`). Tous ces fichiers sont ignorés par git (`.gitignore`).
3. **Recoller dans le lobby** : copier `dt-pour-lobby.js` vers `atelier/dt/dt-pour-lobby.js`, puis `atelier/build.py` / `atelier/publier.sh` (ne pas toucher `index.html` à la main). Un test de syntaxe de la page finale est utile : un `//` en milieu de ligne a déjà avalé du code.
4. **Quelle série lancer** (jamais deux séries en même temps) :
   - `node tests/tout.js vite` : **série rapide**, ~2 min sur une machine libre (3 min 20 mesurées avec trois agents en même temps) : syntaxe, empreinte (7 parties fixes), règles de la fuite, héros, balcons… multi de base (`multitest`), contrat lobby (`lobbytest`), ATH (`athtest`), reprise (`reprisetest`). À chaque petit changement.
   - `node tests/tout.js` : **série complète**, ~15 min (892 s mesurées, trois agents en même temps) : en plus, règles longues (`v15test`, `baltest`, `multiregles`), toutes les pages et les images au pixel près (`images.js`, `ecrans.js`). Avant de pousser un gros chantier (règles, 3D, interface, multi).
   - Un test seul : `node tests/xxx.js`. Un test qui rate sous la charge (`herofx`, foudre de Volt) : le relancer seul.
5. **Garde-fous** : `tests/empreinte.js` rejoue 7 parties et compare l'état final au chiffre près ; un changement de règle voulu se fait dans un commit à part avec `node tests/empreinte.js --ref` et se dit dans le message. `images.js` / `ecrans.js` comparent au pixel près aux références `tests/images-ref/` (21) et `tests/ecrans-ref/` (14) : les refaire (`--ref`, après avoir regardé les images) quand l'affichage ou les modèles communs changent exprès.
6. Outils : `node tests/banc.js 0.6 10 1` (joueur simulé : partie de la première victoire, pour l'équilibre) ; `outils/photos.js` + `photos.py` (photos des armes du menu) ; aperçu d'un modèle : `cd gfx && node preview.js out/x.png models/toit.js z.all`.

## Pièges qui servent encore
- **`S.rnd()`** : ne jamais changer le nombre ni l'ordre des appels (l'empreinte le voit).
- Un commentaire `//` placé au milieu d'une ligne avale la suite après collage/minification ; garde-les sur leur ligne. Les tests qui lisent `fn.toString()` tolèrent espaces et guillemets (esbuild met des guillemets doubles).
- Les captures des tests utilisent `three-lite`, pas le vrai three.js r128 de la page publiée : le rendu réel sur iPhone n'a jamais été comparé.
- L'immeuble : `regles/immeuble.js` (BX = 26, BZ = 13 en demi-tailles ; emplacements numérotés, `save.layout` en dépend) et `gfx/models/toit.js` (graines `K.make(n)` : n'ajouter des pièces qu'à la fin). Les nombres d'une sauvegarde de tourelles sont des numéros d'emplacement : ne pas les renuméroter.
- Les écrans (`.veil`, `#tree`) ont `z-index: 10` : le module ATH est à 2 (sinon ses boutons interceptent les doigts sur le menu).
- Bonus du lobby : `opts.bonus.balles` et `bonus.heros` valent pour toute arme tenue ; seule `bonus.niveaux.arme` est liée à l'arme du portail. `opts.jour` n'est plus lu (V5.9). `opts.armes` remplit le sélecteur d'armes.
- Multi : à plusieurs, l'invité n'achète pas (caisse et arbre de l'hôte) ; seul l'hôte débloque le rang suivant au lobby.
- Le lobby ne doit jamais toucher `localStorage['dernier-toit-v1']`.
- Nombreuses mentions de version (`V4.8 : …`) dans le code : utiles pour retrouver l'origine d'une règle dans `HISTORIQUE.md`.

## V6.3 (retraits choisis par Frédéric)
- Plus de bouton « Règles » en haut à droite (la ligne « Règles » de la carte et le Guide sur le toit restent). Plus de « Continuer sans fin » après le jour 10 ni de record « Sans fin » au menu (le champ `sansFin` du message `fin` reste, toujours faux ; « Ils arrivent » est intact). Au lobby, la ligne « Mode dev » de la carte n'est là que si `opts.devOk` est vrai, sinon le mode dev est coupé dans le cadre ; la page seule garde son mode dev. Test : `tests/retraitstest.js`.

## V6.4 (multi agréable, phase 2 : le déplacement du lobby, les pings, les pseudos)
- **Déplacement commun** (`MARCHE`, copie `interface/marche.js` de `atelier/commun/`, collée AVANT les règles par `build.py` : `playerStep` l'appelle, les tests Node aussi). « Même façon, vitesse du toit » : mêmes commandes que le lobby (sprint = joystick à plus de 0,96 et 0,5 vers l'avant pendant 0,3 s, `MARCHE.sprint` dans `boucle.js` ; la vitesse suit le joystick d'un coup : **plus d'élan, plus de coup d'accélération au départ du sprint**), même courbe de saut (montée 0,418 s, chute identique), saut auto `MARCHE.sautAuto` ; **le toit garde** accroupi 2,1 / marche 4,3 / sprint 7,2 (Volt 8,6) et son saut d'environ 1 m (`TOIT_MARCHE`, `TOIT_SAUT_H` dans `regles/joueur.js` : `MARCHE.vertical` est appelé dans l'échelle du toit, courbe du lobby K = 0,52 fois plus basse). Gardés : escalade d'étage, grappin, tyrolienne (au Saut à la main seulement, jamais au saut auto), escalier qui porte, collisions, tourelles, vol DEV (×2,4). Le sprint relève toujours le joueur de Sneak. L'élan reste seulement pour une poussée venue d'un héros (ruée, bond, recul : `p.imp`, 0,4 s).
- **Saut auto** : `opts.sautAuto` (absent = oui ; la page seule = oui ; `sautAutoOn` dans `lobby.js`, passé aux règles dans `inp.sautAuto`). Il saute devant une caisse ou une marche de 0,3 à 1,1 m (climatiseur, comptoir) ; pas devant ce que le saut ne franchit pas (cabanon, réservoir), pas accroupi, pas à l'arrêt.
- **Pseudos, pings, joueurs démarqués** (module commun ATH) : `multiEcran()` (`multi.js`, appelé après `gfxFrame`) donne `ath.pseudos`, `ath.pings`, `ath.multi` ; `drawMap` (`carte.js`) appelle `ATH.dessineJoueurs` (moi en flèche blanche, les autres à leur couleur avec leur initiale, pings) sur la mini-carte ET la grande ; couleur : celle du héros, une couleur par joueur si deux ont le même héros (`multiCouleurs`, comme `lobJoueurs`) ; l'étiquette 3D des autres est cachée. Ping : `sur.ping(type)` → `multiPing` → point visé (`multiPingPoint` : rayon de 60 m sur murs, caisses, tourelles, sol ; vide : 40 m devant ; Aide : ma position) → état publié `p.pg = { n, t, x, y, z }` (7 s), lu chez les autres par `etatPropre` / `multiPingRecu` (type connu, nombres finis < 2000, 12 au plus). Tests : `tests/deplacement.js`, `tests/multiagreable.js` (dans la série rapide).
- Empreinte : le déplacement sans élan change à peine la trajectoire le long des murs (jusqu'à 7 cm pour Volt) : tués, fuyards, ville, argent, vie et événements sont identiques ; seuls le résumé des zombies (4 parties) et le x de Volt changent, référence refaite dans un commit à part.

## V6.5 (ping seul, faux coéquipier, déblocage du DEV)
- Le bouton Ping est là même seul. Menu dev : « Faux coéquipier » (`FAUX`, `interface/multi.js`, dans `joueursDistants()` : écran seulement, hors `MULTI.pairs`, borné au toit). Carte et réglages : numéro de version, 5 touches en 4 s = le lobby débloque le mode dev (`{ dt: 'dev' }` / `DernierToit.dev(v)`), sans message affiché. Test : `tests/faux.js`.

## Jamais vérifié
Le vrai three.js r128 sur iPhone et la fluidité avec 1 500 zombies ; la sensation de jeu réelle (immeuble rectangle, équilibre des tourelles, saut du toit un peu plus long qu'avant : 0,84 s en l'air au lieu de 0,72) ; le multi sur un vrai réseau entre deux téléphones ; les sons à l'oreille ; itch.io (iframe dans iframe).

## V6.7 (Viser, tir auto en visant)
- Le gros bouton du coin est « Viser » avec une arme qui vise : tenu, l'arme tire seule (cadence normale, portée de l'arme) tant que le viseur est sur un zombie (`onTarget`, `boucle.js`) ; le sniper tire au relâcher puis la lunette se referme ; la Masse et les outils gardent « tenu ». `athTir` ignore l'appui d'une arme qui vise (cohérent avec l'ancien et le nouveau module). Réglage « Tir auto sur cible » (`save.auto`) retiré, supprimé des vieilles sauvegardes. Règles inchangées. Test : `tests/athsujet.js`.

## V6.6 (disposition de l'ATH)
- Seule la copie de `interface/ath.js` change (sélecteur d'armes sous la barre d'outils, Ping à son bout droit, pseudos et pings rabattus qui évitent les commandes). Voir `HISTORIQUE.md`.
- V6.8 (01/12) : tir auto sur cible même sans viser (sa demande) ; le sniper tire au relâcher.
- V6.9 (01/12) : « Ils envahissent… » et les fuyards (une seule alerte « ◀ 4 Nord · 29 Sud ▶ s'enfuient », clé `fuite`) en alertes sous le bandeau, plus au milieu de l'écran (sa capture).
