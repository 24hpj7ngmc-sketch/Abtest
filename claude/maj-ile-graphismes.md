# Fiche : le nouveau rendu de l'île (commande du 11/12 de Grand Dieu tout-puissant)

> Images citées ici : retirées du dépôt le 30/12 pour l'alléger. Pour les revoir : `git show 1edeb54:<chemin de l'image> > image.png`.

Fabriqué et publié sur `main` par le même Claude (demandé dans la commande). Versions : **V22.5** (11/12, première partie), **V22.6**, **V22.7** puis **V22.8** (12/12) ;
**V22.9** (12/12, la suite) : sur la branche, pas encore publiée.
Tout est **sur l'île d'essai seulement**, derrière le bouton DEV « Nouveau rendu » et ses sous-boutons ; rien dans la sauvegarde ni sur le réseau
(les réglages sont dans `localStorage['ile5-rendu']`).

- **Garde-fou : OK** (19 contrôles, avant chaque publication).
- **Tests lancés** : `tests/runrendu.js` (nouveau, avec le moteur d'aperçu et avec le vrai three.js r128), la série éclair `./vite.sh`,
  `runeau`, `runpaliers`, `runpacks`, `runmusique`, `runcartemenu`, `runmaison`, `rundevpotes`.
- **Tests sautés : la série complète (`tout.sh`), les séries de Dernier Toit et de L'Île des Cinq (rien n'y a été touché), les tests de l'Atelier (`dessin/`, pas touché).**
  `runmultiok` a eu 2 ratés pendant que la machine calculait des captures ; relancé seul : 0 raté.
- **Images par seconde : NON MESURÉES.** Ici il n'y a pas de carte graphique (une image met plusieurs secondes à se calculer) : seul l'iPhone de
  Grand Dieu tout-puissant peut le dire (compteur du panneau DEV, chaque effet a son bouton pour comparer).

## La suite (commande du 12/12, « SUITE_POUR_CLAUDE_CODE ») : V22.11, **publiée sur `main` le 12/12** (« go » de Grand Dieu tout-puissant)

**État : les quatre blocs (A, B, C, D) sont publiés sur `main` (V22.11), après le « go » de Grand Dieu tout-puissant sur les captures.** Un raté de vocabulaire du garde-fou (le mot « rangs » dans deux phrases de la roue) est parti avec la première poussée ; corrigé dans la poussée suivante (« rangées »).

- **Garde-fou : OK** (19 contrôles, page du jeu V22.11 refabriquée sur la branche).
- **Tests lancés (V22.11)** : `tests/runrendu.js` (moteur d'aperçu : tout passe ; vrai three.js r128 : tout passe, dont 6 contrôles « biomes »), `runpacks` (0 raté sur 21),
  la série éclair `./vite.sh` (19 séries, 0 raté), la preuve au pixel sur la Grand-Place (« Nouveau rendu : non » = le jeu d'avant : 0,000 % d'écart).
- **Tests sautés : la série complète (`tout.sh`), les séries de Dernier Toit et de L'Île des Cinq (rien n'y a été touché), les tests de l'Atelier (`dessin/`, pas touché), `runeau` depuis le bloc B.**
- **Images par seconde : toujours pas mesurables ici.** Le bouton DEV « Mesurer » est fait pour ça : 1 min 30 sans toucher, puis « Copier » et colle-moi le tableau.

### Bloc A1 · la fluidité

| Levier | Fait | Ce que ça change dans l'image |
|---|---|---|
| Bouton DEV « Mesurer » | 21 lignes de 3 s (jeu d'avant, chaîne seule, chaque effet seul, tout allumé, tout sauf un, 3D à 0,6 et à 1) ; tableau affiché et copié | rien |
| 1. La 3D plus petite que l'écran | 0,75 au départ ; les menus et l'ATH restent nets (ils sont de la page) | un peu plus doux : `ile-graphismes/leviers-taille-3d.jpg` (capture d'ordinateur, 1 point d'écran = 1 point : **sur l'iPhone, 3 fois plus fin, ça se verra bien moins**) |
| 2. Taille qui s'adapte | de 0,6 à 1 : sous 52 images/s deux secondes de suite, un cran plus petit ; à 57 et plus quatre secondes, un cran plus grand | la netteté bouge par crans (5 crans) ; bouton DEV « Taille de la 3D » pour la bloquer |
| 3. Moins de passes | occlusion + rayons en une seule passe demi-taille, un seul flou, halos au quart de la taille, anti-crénelage + courbe + halos en une seule passe finale | rien de visible : place à ±1 niveau sur 255, forêt à ±5 |
| 4. Carte d'ombres allégée | 1 536 (2 048 avant) ; sans herbe ni sous-bois ; arbres « de loin » au-delà de 68 m ; rien de ce qui est trop loin pour faire de l'ombre dans le carré | rien de visible (1 536 et 1 024 comparés sur la place : pas de différence à l'œil ; 1 024 gardé pour la qualité basse) |
| 5. Appels de dessin | **essayé, retiré** : regrouper les objets immobiles par matière ne gagne que 20 appels sur 520 (les pièces visibles du village sont animées une à une : ornements qui tournent, membres des habitants) | — |
| Le reflet du décor | seulement devant un vrai plan d'eau (il se calculait encore en forêt pour un ruisseau) | rien |

Triangles et appels de dessin, **par image** (une image sur deux fait la carte d'ombres, l'autre le reflet), 1266 × 585 :

| Vue | V22.8 | V22.9 haute (image aux ombres · l'autre) | V22.9 basse |
|---|---|---|---|
| Place | 1,39 M · 588 | 1,18 M · 529 · puis 0,90 M · 414 | 1,09 M · 502 · puis 0,85 M · 409 |
| Forêt | 1,41 M · 436 | 1,21 M · 329 · puis 0,78 M · 221 | 1,12 M · 314 · puis 0,72 M · 217 |
| Île vue du ciel | 1,67 M · 844 | 1,45 M · 711 · puis 0,97 M · 514 | |
| Lac | 0,88 M · 663 | 0,47 M · 345 · puis 0,60 M · 547 | 0,44 M · 330 · puis 0,29 M · 283 |

**À savoir** : l'herbe pèse un peu plus qu'en V22.8 (≈ 0,25 M de triangles en forêt contre 0,22 M ; 21 500 touffes, plus serrées et plus fines près de soi).
Les appels de dessin qui restent : les pièces animées du village, les 57 tuiles de forêt lointaine, les habitants.

### Bloc A2 · les vues (détail dans le tableau « Les 8 vues » plus bas)

- **La cause des vues 3, 4 et 7** : mes feuillages laissaient passer la moitié du soleil dans la carte d'ombres. D'où les ombres pâles vues du ciel et la lueur sans contraste en forêt.
  Ombre pleine maintenant (`RN.q.feuille` 0).
- **Un vrai défaut trouvé au passage** : la lumière des feuilles à contre-jour n'avait **aucun effet** depuis la V22.5 (three.js l'écrasait). Corrigée.
- Rayons et halos baissent avec la hauteur de la caméra : pleins sous 15 m, **éteints au-dessus de 60 m de jour** (tu disais 30 % : à 30 % la gauche de l'île restait délavée ;
  ton image 3 est sans rayons), **gardés à 55 % au crépuscule féerique** (ton image 8 les a à 0,3 contre 0,55).
- Le ciel loin du soleil ne fait plus de halo (les gros nuages blancs voilaient le palais sur la Grand-Place) ; la grande lueur autour du soleil reste.
- Herbe : cinq anneaux, plus serrée et plus fine près de soi, rien à moins de 1,7 m de l'œil (comme ta recette), elle s'éclaire à contre-jour.
  **Un défaut de la V22.8 corrigé** : les anneaux atteignaient leur plafond de touffes, l'herbe manquait d'un côté de la vue.
- Îlots : dessus bombé d'où l'herbe déborde, six strates de roche en surplomb, éclats qui flottent à côté, arbres des packs, chute fine et brume au pied.
- Cristaux : les pieds dans l'eau au ras de la rive, deux couleurs mêlées, plus souvent en forêt. Lucioles plus grosses et plus serrées près de soi.
- Lac : la colonne de soleil dans l'eau baissée de plus de moitié. Nuit : le palais n'est plus brûlé (plafond des lumières avant les halos).
- Astre à anneau à partir du palier 4, **aurore au palier 6 seulement** (testé aux paliers 3, 4, 5, 6).
- Bouton DEV « Soleil (pour les captures) » : le cycle, de face (image 4), de trois quarts (image 2), dans le dos (image 1).

### Bloc A3 · ce qui n'était pas prouvé

- **« Nouveau rendu : non » = le jeu d'avant, au pixel près : prouvé.** Même vue, temps du jeu figé : 0 point différent sur 740 610 entre l'image d'avant et l'image après
  avoir allumé puis éteint (`AVANT=1 PREUVE=1 node tests/rendushot.js place`, puis `python3 tests/preuve.py`).
  **La preuve a trouvé un défaut, présent sur `main` depuis la V22.5** : après « non », le soleil du jeu d'avant gardait la direction de la dernière ombre
  (65 % des points différaient). Corrigé, et contrôlé à chaque `runrendu`. Prouvé sur une vue (la Grand-Place, palier 6), pas sur les autres.
- Bouton DEV **« Sons : une couche à la fois »** : toutes → eau → feuilles → vent → grillons → oiseaux → chouette → musique de nuit. Chaque couche joue seule,
  à son plus fort, où que tu sois. Rien n'est gardé. **Toujours pas écouté ici.**
- Bouton DEV **« Remettre le lac en eau »**.

### Bloc B · « Qualité : haute / basse »

Dans Paramètres (carte), juste sous « Musique », seulement là où le nouveau rendu tourne. Gardé sur l'appareil (`localStorage['ile5-qualite']`), rien dans la sauvegarde.
Basse : ni reflet du décor, ni rayons, ni occlusion, ombres à 60 m dans une carte de 1 024, 3D à 0,6, herbe jusqu'à 28 m.
**Écart avec ta demande** : tu disais « herbe sur 2 anneaux » ; mes anneaux ont changé (5 au lieu de 4), j'ai gardé les 3 premiers (jusqu'à 28 m), ce qui vaut les 2 d'hier.
Avec 2 des 5, la pelouse était nue à 14 m. Image : `ile-graphismes/qualite-haute-basse.jpg`.
En haute, sous 30 images/s pendant 10 s : une annonce en haut de l'écran propose la basse, une seule fois par visite. **L'annonce n'a pas été vue à l'écran** (pas de vraie lenteur à mesurer ici).

### Bloc C · les vrais modèles (V22.10, sur la branche)

Bouton DEV « Vrais modèles » (allumé par défaut, compté par « Mesurer »). Sur l'île d'essai seulement, rien dans la sauvegarde ni sur le réseau. Image : `ile-graphismes/vrais-modeles.jpg`.

- **Maisons d'habitants** : trois hameaux de trois maisons en pièces du kit médiéval, **à taille d'homme, jamais agrandies** (murs de 2 m, porte de 2,3 m, 9 à 12 m au faîte). Trois modèles (chaumière, maison-tour, grande maison à étage), serrés autour d'une cour avec caisses et charrette, près d'un chemin. Les vitres s'allument la nuit (7 sur 10).
- **Mas de pierre** : 8 × 14 m, toit bas, tout en pierre du kit.
- **Maison sur pilotis** : au bord du lac, plate-forme, garde-corps et ponton en pièces du kit ; on marche dessus.
- **Pont rouge** : le pont de bois du jeu habillé de rouge (tablier, poteaux à chapeau, lisses, deux arcs), en code avec l'image du bois du kit. On marche toujours dessus.
- **Cerisiers (13) et érables (15)** : les arbres des packs recolorés, une couleur par arbre (rose pâle ; rouge, orange, or), avec leurs versions moyenne et « de loin ».
- On ne traverse ni les murs ni les troncs.

**Le budget (demandé : 0,15 M de triangles en plus au pire).** Mesuré, avec et sans le bouton, même vue :

| Vue | image avec ombres | image sans |
|---|---|---|
| Dans le bosquet de cerisiers (la plus chargée) | **+ 0,09 M** | + 0,04 M |
| Devant un hameau | + 0,06 M | + 0,05 M |
| Île vue du ciel | (non comparable) | + 0,02 M |

Pour tenir : chaque hameau passe en version « de loin » au-delà de 60 m (≈ 110 triangles au lieu de 35 000), les ferrures des portes sont retirées (5 500 triangles par porte), l'ombre des maisons vient de volumes simples, et un arbre n'a son modèle entier qu'à moins de 6 m. Sans la version de loin, la vue du ciel coûtait + 0,146 M.

**Écarts et limites, à dire franchement**
- **Le pont rouge est dans la neige** : l'île d'essai n'a que deux ponts, tous deux sur la montagne. Son arc est léger (celui du chemin).
- **Cristaux** : restés des prismes à facettes en code. **Îlots** : leur vraie forme date du bloc A2.
- **Les places sont choisies par le jeu** (près du centre, sur du terrain libre et plat) : tu ne les poses pas toi-même. Le bosquet de cerisiers est tombé entre deux grands bâtiments.
- **Le Direct n'a pas servi** : ces modèles sont des assemblages faits dans le code du lobby, pas des fichiers de modèle que l'Atelier sait afficher seuls.
- Jamais vus en mouvement : le passage près/loin à 60 m, la marche sur le ponton, le blocage contre les murs (des cercles, donc des coins arrondis). Le test les vérifie par le calcul.
- La version de loin des maisons n'a ni colombages ni cheminée ; vue sur deux captures à 70 m.

### Après la mesure sur l'iPhone (V22.12, publiée sur `main` le 12/12)

Mesure V22.11 de Grand Dieu tout-puissant (iPhone, écran 956×440, densité 3) : **tout allumé = 60 images/s à 0,75 de l'écran**, 50 à 0,6 et 22 en pleine taille (ces deux-là téléphone chaud), jeu d'avant 57.

- **Ce que la mesure dit** : la taille du dessin est le levier ; à 0,75 tout tient. Aucun réglage d'effet n'a été changé.
- **Ce qu'elle ne dit pas** : le prix de chaque effet (tout plafonne à 60 à 0,75), et les lignes du bas (43 → 33) sont faussées : elles retirent des effets et vont moins vite, le téléphone a chauffé. Le test vérifie que rien ne s'empile quand on allume et éteint (« Tout allumé » : 0,53 M et 311 appels au milieu, 0,54 M et 311 à la fin).
- **L'outil « Mesurer » corrigé** : colonnes triangles/appels fausses (lues après la mini-carte), « moment » toujours « nuit », cycle qui tournait pendant la mesure. Les « Tout sauf… » sont maintenant en pleine taille, avec deux lignes de contrôle. 23 lignes.
- **Garde-fou : OK.** Tests lancés : `tests/runrendu.js` sur les deux moteurs (tout passe). **Tests sautés : tout le reste** (`vite.sh`, `tout.sh`, les mini-jeux, l'Atelier) : seuls `rendu-mesure.js` et une ligne de `rendu-fee.js` ont changé.
- **Pas vérifié** : la nouvelle mesure sur un vrai téléphone.

### Bloc D · les biomes, des pièces de l'outil de construction (V22.11)

Onze pièces, **dans la roue du Marteau, à la suite des décors**, sur l'île d'essai seulement, toutes offertes. Aucune n'est posée d'office.
Images : `ile-graphismes/riziere.jpg` (la rizière : près, loin, couchant, nuit), `ile-graphismes/biomes.jpg` (les onze), `ile-graphismes/biomes-nuit-loin.jpg`.

**Comment on s'en sert**
- Marteau → roue → Décors → la pièce. **La rechoisir change sa taille** (moyenne → grande → petite).
- Un cercle au sol suit le regard : vert si la place est libre, rouge avec la raison sinon (bord de l'île, bâtiment, terrasse, place, chemin, autre biome, hameau, pente trop raide, forêt).
- « Poser », « Tourner » (les rangs des champs, le côté des tournesols, la façade du mas). Marteau sur une pièce posée : « Ranger » (elle revient dans la roue).
- Elles suivent le terrain et se refont quand il change. Les arbres des packs et l'herbe haute se retirent dessous ; on ne peut plus bâtir dessus.
- Bouton DEV « Biomes » : les cache ou les montre (compté par « Mesurer »). « Nouveau rendu : non » : aucune n'est dessinée, le jeu d'avant.

| Pièce | Triangles (taille moyenne) | Faite avec |
|---|---|---|
| Rizière en terrasses | 17 300 (grande : 43 700) | sol redessiné en marches de 1,8 m le long des courbes de niveau, diguettes, l'eau du nouveau rendu en miroir, touffes de riz en rangs ; on marche dans les bassins |
| Rizière et maison sur pilotis | 31 700 | la même, plus la maison sur pilotis du kit au-dessus de son plus grand bassin ; on marche sur la plate-forme |
| Bassins de jade | 11 900 | le même moteur en marches de 0,8 m : parois et lèvres de pierre claire, eau de jade, rochers des packs blanchis |
| Cerisaie | 19 600 | arbres des packs en rose (trois niveaux de détail), buissons fleuris, pétales au sol et dans l'air |
| Bosquet d'automne | 18 000 | érables et bouleaux des packs rouges, orange et or, buissons roux, rochers, feuilles mortes au sol et dans l'air |
| Bosquet de brume | 23 600 | pins et bouleaux des packs bleutés, rochers, nappes de brume basse ; lucioles la nuit |
| Champ de lavande | 16 100 | touffes en rangs (en code, dans l'image des fleurs des packs), allée, cyprès (le grand buisson des packs étiré en fuseau) |
| Champ de tournesols | 9 700 | tournesols en rangs (en code, avec la fleur jaune des packs), tous tournés du même côté |
| Mas de pierre | 17 800 | la longue maison de pierre du kit (fenêtres allumées la nuit, version « de loin » au-delà de 60 m), cyprès, carré de lavande ; murs pleins |
| Pont rouge | 1 000 | le pont rouge en arc du bloc C. Il se pose **sur l'eau** et trouve seul le sens du passage ; on marche dessus |
| La chute | 6 300 | se pose **au bord de l'île** : vasque entre des rochers des packs, ruisseau, nappe qui tombe de 46 m dans le vide, embruns, arc-en-ciel le jour |

**Choix à connaître**
- **Elles sont gardées sur l'appareil, pas dans la sauvegarde de l'île** (ta règle « rien dans la sauvegarde ni sur le réseau »). Donc : un visiteur ne les voit pas, elles ne suivent pas sur un autre appareil, elles sont sans limite de nombre (40 au plus par île), et « Annuler » du Marteau ne les concerne pas.
- **Pas de prix ni de palier** : pas décidés dans ta commande, je ne les ai pas inventés.
- Le pont rouge est une pièce à part (ta commande : « le pont rouge à part, sur une rivière »).

**Écarts et limites, à dire franchement**
- **Aucune image de référence pour les biomes** dans ta commande : je n'ai pas pu comparer côte à côte, seulement juger sur mes captures.
- **Lavande et tournesols sont faits en code**, quelques triangles par plante, dans l'image des fleurs des packs. De près, un tournesol est une fleur plate sur une tige ; de dos il est sombre. À toi de dire si ça passe.
- **La chute** : la nappe fait 3 m de large en haut et reste bleutée ; vue de l'île on voit surtout la vasque, le ruisseau et l'arc-en-ciel, la nappe se voit bien du vide (en vol).
- **Bassins de jade sur terrain plat** : une seule vasque. Les cascades demandent une pente.
- **Bosquet de brume** : la brume se voit de près, presque pas de loin en plein jour.
- **Les tailles** : seules la moyenne et la grande rizière ont été construites ici ; petite et grande des autres pièces : par le calcul seulement.
- **Jamais essayé à la main** : le cercle au sol, les boutons « Poser / Tourner / Ranger » à l'écran, la marche dans les bassins, sur le pont et la plate-forme. Les tests le vérifient par le calcul (roue, pose, refus, hauteur sous les pieds, obstacles, rangement).
- **Pas mesuré** : ce que coûte chaque pièce en images par seconde ; je ne donne que des triangles.
- Le Direct n'a pas servi (assemblages faits dans le code du lobby, pas des fichiers de modèle).

## Retour de l'essai sur iPhone (12/12) et V22.8

- **26 images/s au spawn, tout allumé** (« ok, mais pas très fluide »). C'est la seule mesure : pas de chiffre « Nouveau rendu : non », ni effet par effet.
  Fait en V22.8 sans toucher à l'image : la carte d'ombres une image sur deux, le reflet l'autre. **Gain non mesuré** (à revoir sur l'iPhone).
- **« Le son est bugué je crois »** : pas de détail. Corrigé ce qui pouvait y ressembler : les oiseaux faisaient des « bips » aigus, les grillons claquaient
  17 fois par seconde. **Pas écouté** (impossible ici).
- **Les gardes** : la nuit, les habitants rentrent et disparaissent jusqu'à l'aube ; 4 gardes au moins patrouillent avec une lanterne. Vu sur une capture.
- **Les vrais modèles (étape 9)** : « on verra plus tard ».

## Ce qui est fait, étape par étape

| Étape | Fait | Bouton DEV | Fichier |
|---|---|---|---|
| 1. Chaîne de rendu et lumière | ombres du soleil qui suivent le regard, ciel à nuages, occlusion, brume d'altitude, halos, courbe « film », anticrénelage | Ombres · Occlusion · Halos | `lobby/rendu.js` |
| 2. Rayons du soleil | rayons calculés dans la carte d'ombres ; feuilles traversées par la lumière à contre-jour ; le feuillage laisse passer la moitié du soleil (sous-bois tacheté) | Rayons du soleil | `lobby/rendu.js` |
| 3. Sol et herbe haute | sol nuancé ; herbe en 4 anneaux autour de soi (18 800 touffes au plus, grille fixe, vent), jamais sur un chemin, un bâtiment, le sol peint ; jusqu'à l'eau sur les berges douces | Herbe haute | `lobby/rendu-herbe.js` |
| 4. Eau | le lac de la montagne remis en eau (bug de la zone d'eau) ; vaguelettes, reflets du ciel, écume au bord, eau blanche sur les pentes ; vrai reflet du décor (une 2e vue en quart de taille, seulement à moins de 160 m d'une eau plate) ; brume au pied des cascades et là où une rivière quitte l'île | Reflet du décor | `lobby/rendu-eau.js` |
| 5. Dessous et bord | ce qui cachait le dessous : la mer de nuages (un disque opaque à −34 m) ; la roche du dessous était déjà épaisse ; ajoutés sous le rebord, là où on les voit : 130 racines, 34 groupes de cristaux pointe en bas ; la mer de nuages bouge et prend le soleil ; 16 îlots suspendus fixes avec chutes | Féerie | `lobby/rendu-fee.js` |
| 6. Fluidité | triangles et appels de dessin mesurés (tableau plus bas) ; leviers prêts (`RN.q` dans `rendu.js`) ; **images/s : à mesurer sur l'iPhone** | tous | |
| 7. Jour, nuit, féerie | cycle de 40 min sur l'heure réelle (aube 0–3, plein jour 3–17, heure dorée 17–22, crépuscule 22–25, nuit 25–40, fondus de 90 s), le même pour tous, pas envoyé sur le réseau ; soleil d'est en ouest puis lune ; étoiles, aurore, astre à anneau éclairé par le soleil ; fenêtres et lanternes plus fortes la nuit ; lueurs or et turquoise ; cristaux à facettes posés selon le terrain (rive, forêts) et reposés quand il change ; outil « Moment » pour sauter à un moment | Féerie · Moment | `lobby/rendu-fee.js` |
| 8. Vie et sons | 3 troupeaux de moutons dans les prés (ils broutent, marchent, dorment la nuit), 2 vols d'oiseaux le jour, 40 papillons, 9 carpes dans le lac ; ambiance du lieu (eau, feuilles, vent des hauteurs et du bord, grillons la nuit, oiseaux le jour, chouette la nuit) ; musique de nuit `ilenuit` en fondu | Vie et sons | `lobby/rendu-vie.js`, `sons/sound.js`, `sons/musique.js` |
| 9. Vrais modèles | **pas fait** : la commande dit « si les images/s le permettent », il faut d'abord la mesure sur l'iPhone | | |
| 10. Carte et noms | noms des lieux sur la grande carte (Grand-Place, forêts, grande forêt, lac, montagne, coins découverts) ; petit soleil / petite lune près de la mini-carte | (avec « Nouveau rendu ») | `lobby/rendu-fee.js`, `lobby/carte.js` |

« Nouveau rendu : non » remet le dessin d'avant (ciel, brouillard, ombres, eau, matières, musique) : vérifié par `runrendu.js` sur l'état du jeu, **pas par une
comparaison image contre image**. Les vraies îles et les mini-jeux ne passent jamais par le nouveau rendu (`rnIci()`).

## Ce que ça coûte (mesuré ici, 1266 × 585)

Les triangles et les appels de dessin comptent **toutes les passes** d'une image (la vue, la carte d'ombres, le reflet).

| Vue | Jeu d'avant | Nouveau rendu, tout allumé |
|---|---|---|
| Place | 0,67 M de triangles · 389 appels | 1,39 M · 588 |
| Forêt | 0,53 M · 196 | 1,41 M · 436 (1,88 M · 631 avant la correction du reflet, V22.7) |
| Île vue du ciel | 0,72 M · 489 | 1,67 M · 844 |
| Lac | 0,28 M · 263 | 0,88 M · 663 |
| Nuit (place) | | 1,37 M · 597 |

Ce que coûte chaque effet (en l'éteignant, vue de la forêt ; le reflet : vue du lac) :

| Effet | Triangles | Appels de dessin |
|---|---|---|
| Ombres (la scène redessinée dans la carte d'ombres) | 0,57 M | 200 |
| Herbe haute | 0,22 M | 7 |
| Féerie (cristaux, îlots, lueurs, racines) | 0,08 M | 16 |
| Vie (moutons, oiseaux, papillons, carpes) | 0,01 M | 11 |
| Reflet du décor dans l'eau | 0,32 M | 260 |
| Occlusion, halos, rayons, anticrénelage | 0 (ce sont des passes plein écran) | une dizaine en tout |

**À savoir** : le reflet se calculait même en forêt, pour un bout de ruisseau à peine visible (0,47 M de triangles et 195 appels pour rien).
Corrigé en V22.7 : il ne se déclenche que devant une vraie étendue d'eau plate (≈ 500 m² à moins de 160 m). Tout éteint sauf la chaîne de rendu,
la forêt coûte exactement comme avant (0,53 M).

## Les 8 vues, image de la commande contre capture du jeu

Les captures sont dans `claude/ile-graphismes/` (à gauche l'image de la commande, à droite le jeu). Mon avis, franchement :

| Vue | Mon avis (V22.9) |
|---|---|
| 1. Place | **Proche.** Le voile blanc sur le palais est parti, le ciel est net. Mon herbe est moins fine que la tienne. |
| 2. Forêt | **Proche.** Lumière et ombres au niveau. Mes brins du premier plan restent plus gros que les tiens. |
| 3. Île vue du ciel | **Proche** (c'était « en dessous »). Plus de voile à gauche, longues ombres pleines sous les arbres. Couleurs à moins de 10 niveaux des tiennes partout sauf un pré plus clair à gauche (chez toi il y a des arbres). |
| 4. Forêt, rayons | **Proche** (c'était « en dessous »). Allée en plein soleil et grande lueur, avec tes réglages (0,14 ; 0,42 ; rayons 1,0 ; 130 m ; brume 0,0012). **Pas de faisceaux nets entre les branches** : ton image n'en montre pas non plus, je n'ai pas cherché plus loin. Mon herbe est plus grossière. |
| 5. Lac, reflet | **Presque.** Eau, reflet, cascade au niveau ; la colonne de soleil est adoucie. **Ta recette ne donne pas les réglages de cette image** : j'ai pris l'heure dorée, soleil à 0,5, rayons à 0,35 (à 0,55, le réglage du jeu, la colline est voilée). Tes berges sont vertes, les miennes grises à droite (le sol de mon île de test, pas le rendu). |
| 6. Lac féerie | **Presque.** Astre, étoiles, eau, lucioles au niveau. Cristaux maintenant au ras de l'eau, mais **moins nombreux que tes cinq grappes** dans cette vue. Un îlot proche se reflète dans l'eau (une tache sombre en haut). |
| 7. Forêt féerie | **Proche** (c'était « en dessous »). Grande lueur, cristaux roses et bleus, lucioles. Mes cristaux de droite sont plus gros et plus près que les tiens. |
| 8. Île vue du ciel féerie | **Proche.** Lueur du soleil à gauche, astre, îlots à vraie forme. Les tiens sont plus nombreux derrière le palais (7 contre 5 ou 6). |
| Nuit (pas d'image) | Lisible, bleue, aurore et étoiles, lucioles ; le palais n'est plus brûlé. À ton goût. |
| Aube (pas d'image) | Soleil bas derrière le palais, qui reste un peu voilé par la lueur. À ton goût. |

**Ce qui reste en dessous de tes images, franchement : l'herbe.** Elle couvre tout sans trou et elle est plus fine qu'en V22.8, mais ta recette pose 50 000 touffes
(1,4 M de triangles), la mienne 22 000 au plus. De près, mes brins se voient un par un ; chez toi c'est un tapis. Je ne sais pas faire mieux sans alourdir le jeu.

## Pas vérifié

- **Les images par seconde** (voir plus haut) : c'est le point le plus important, et je ne peux pas le mesurer.
- **Sur un vrai téléphone** : rien n'a été vu sur un iPhone. Si un shader est refusé, le jeu revient tout seul au dessin d'avant et le panneau DEV le dit
  (« Nouveau rendu : en panne »), mais ce filet n'a été essayé qu'ici.
- **Les sons et la musique de nuit** : le code tourne sans erreur, mais je ne peux pas les écouter. Le volume de chaque couche est à régler à l'oreille.
- **Les animaux** : comptés par le test (moutons trouvés dans les prés), regardés sur une seule capture de loin.
- **Le lac sur ton île à toi** : la réparation remplit le lac au moment où il se crée. Si ton île l'avait déjà créé « à sec », dis-le-moi : il faudra le remettre en eau une fois.
- La page de test fabrique l'île d'un coup : il y restait de l'eau posée sur une pente près du lac ; je l'enlève dans l'outil de captures (pas dans le jeu).
- Les captures 2, 3, 4, 7, nuit et aube datent d'avant le dernier réglage de l'herbe (elle pousse maintenant aussi sur le sol gris en pente douce, comme dans la recette) : les vues 1, 5, 6 et 8 ont été refaites après, pas celles-là.
- (V22.9) « Nouveau rendu : non » = le jeu d'avant au pixel près : **prouvé** sur la Grand-Place (voir plus haut), pas sur les autres vues.
- (V22.9) L'annonce « essaie Qualité : basse » : jamais vue à l'écran. Le bouton « Mesurer » : testé avec des durées raccourcies, pas sur un téléphone.
- (V22.9) Les îlots de près, les éclats de roche, la brume des chutes : vus seulement de loin (vues 6 et 8).

## Questions pour Grand Dieu tout-puissant

Tes cinq réponses du 12/12 sont appliquées (ordre des coupes, cristaux et îlots à toute heure, astre au palier 4 et aurore au 6, gardes, cycle). Les nouvelles :

1. **Rayons vus de haut, de jour : éteints au-dessus de 60 m, au lieu de tes 30 %.** À 30 % la gauche de l'île restait délavée (ton image 3 est sans rayons). Je garde éteints, sauf avis contraire.
2. **Qualité basse : herbe jusqu'à 28 m** (3 anneaux sur 5) au lieu de « 2 anneaux ». Je garde 28 m, sauf avis contraire.
3. **L'image 5 (lac)** : avec quels réglages l'as-tu faite ? Ta recette ne le dit pas. J'ai pris l'heure dorée et des rayons à 0,35.
4. **L'herbe** : veux-tu que je la rende encore plus serrée près de soi, quitte à coûter des images/s ? Je recommande d'attendre ton tableau « Mesurer ».
6. **Vrais modèles : où les veux-tu ?** Aujourd'hui le jeu choisit les places. Je recommande de les laisser ainsi pour ta mesure, puis d'en faire des pièces à poser (comme les biomes du bloc D).
7. **La nuit, les habitants rentrent-ils dans ces maisons ?** Aujourd'hui ils disparaissent. Je recommande oui, après ta mesure.
5. **Les biomes du bloc D** : leur prix et leur palier ne sont pas décidés (c'est écrit dans ta commande) ; je ne les ai pas inventés. Tu les veux à quel prix, à quel palier ?
8. **Les biomes dans la sauvegarde de l'île ?** Aujourd'hui ils sont gardés sur l'appareil (ta règle). Pour que les visiteurs les voient et qu'ils suivent d'un appareil à l'autre, il faudra les y mettre. Je recommande oui, quand tu auras validé leur look.
9. **Tournesols et lavande en code** : ça passe, ou tu veux de vrais modèles de l'ami dessinateur ? Je recommande de les garder si tes images/s tiennent : ils pèsent très peu.

## Pour la suite

- Les quatre blocs sont faits et publiés. Reste : ta mesure sur l'iPhone (« Mesurer ») et tes réponses aux questions.
- Étape 9 (vrais modèles) : à lancer après la mesure sur l'iPhone ; le Direct de l'Atelier s'applique dès qu'on touche un modèle.
- Outils : `tests/rendushot.js` (les 8 vues + nuit + aube ; `CARTE=1` : l'écran et la grande carte ; `BAS=1` : en qualité basse ; `AVANT=1 PREUVE=1` puis `tests/preuve.py` : la preuve au pixel), `tests/runrendu.js`.
