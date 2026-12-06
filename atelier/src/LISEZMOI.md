# Les sources du lobby (Abtest)

Le jeu livré est une seule page. `build.py` la fabrique en mettant bout à bout les fichiers ci-dessous, **dans l'ordre de `ORDRE`** (un fichier peut se servir de ce qui est déclaré au-dessus de lui), puis colle devant les deux mini-jeux, tels quels : `ile/ile-pour-lobby.js` (L'Île des Cinq) et `dt/dt-pour-lobby.js` (Dernier Toit).

- `page/page.html` : l'enveloppe (les panneaux, les boutons). `page/style.css` : la feuille de style.
- Tout le reste est du JavaScript, mis en forme par prettier (`.prettierrc.json` à la racine ; `prettier --write "src/**/*.js" src/page/style.css` après une modification).
- Les modèles 3D du lobby sont à part, dans `gfx/`. Le Hall des héros, une cathédrale où l'on entre et où les six héros sont exposés, a son propre fichier : `gfx/models/cathedrale.js` (V13.4, assemblé après `lobby.js` dans `build.py`). La salle d'armes, l'Arsenal où l'on entre et où les six armes sont exposées devant la forge, aussi : `gfx/models/arsenal.js` (V13.5, après `cathedrale.js` ; il fournit aussi `arm.expo`, une arme exposée sans gants ni manches). Le Musée, un grand musée classique où l'on entre et où le butin est exposé (vitrines, Couronne sous sa cloche, étoiles des héros dans leurs niches), aussi : `gfx/models/musee.js` (V13.6, après `arsenal.js` ; il fournit aussi `mus.pieces`, ce qui est exposé selon le butin du joueur). La Maison, chez toi, où l'on entre (le lit, le coffre, le phonographe, l'établi, la maquette de l'île, la cheminée et les portraits des héros), aussi : `gfx/models/maison.js` (après `musee.js`). La Taverne, une auberge de pierre et de colombages où l'on entre (comptoir et aubergiste, tonneaux, grande cheminée, tables, tableau des défis, mur des records), aussi : `gfx/models/taverne.js` (après `maison.js` ; il fournit aussi `tav.trophees`, les quatre trophées du manteau selon les records du joueur).
- La boutique du Marchand, où l'on entre et où ce qu'il vend est exposé (les éclats de chaque héros dans un coffret sur son étal, la bourse de départ sur le comptoir, le Marchand derrière), a aussi le sien : `gfx/models/marchand.js` (V13.7, après `musee.js` ; il fournit aussi `mar.articles`, les marchandises exposées selon l'élément des héros et la bourse).
- La Mine d'étoiles, une galerie étayée sous sa butte de roche (filons de cristaux lumineux, salle du grand filon, wagonnet de la réserve devant l'entrée), aussi : `gfx/models/mine.js` (après `marchand.js` ; il fournit aussi `mine.charge`, ce que contient le wagonnet selon l'or qui attend).
- Le Hall des éléments, un sanctuaire rond où l'on entre (six autels autour d'un cœur de cristal, un par élément ; pierres levées, puis temple, coupole, six tours, douve, dorures et couronne d'énergie), aussi : `gfx/models/elements.js` (V14.0, après `mine.js` ; il fournit aussi `elem.autels`, ce que montrent les autels selon la maîtrise de chaque élément).
- **Depuis la V11.1 il n'y a plus aucune règle de mini-jeu ici** : ni partie, ni ennemis, ni défenses. Ce que le lobby a besoin de savoir de L'Île des Cinq pour ses textes est dans `interface/tables.js`.


## interface/

La page : tables, base, arbres des héros et des armes, réglages du portail, commandes, multi, boucle.

- `tables.js` (25 lignes) : Les tables de L'Île des Cinq dont le lobby se sert pour ses textes (héros, campagne, réglages d'équilibre) : lues dans `IleDesCinq.tables`, le jeu collé fait foi.
- `roles.js` (187 lignes) : Les six héros et leurs rôles (Zéphyr, le Vent), les voies (spécialisations).
- `progression.js` (347 lignes) : La base de la page : $, setTxt, toast, couleurs, icônes ; la grille d'amélioration et l'arbre de chaque héros ; la sauvegarde (save, persist).
- `nuage-cfg.js` : Les réglages Firebase des îles communes (`NUAGE_CFG`, vide tant que Frédéric ne les a pas collés).
- `nuage.js` : Le module réseau des îles communes (`NUAGE`) : connexion anonyme, lire/écrire/écouter sur Firebase sans SDK (fetch et EventSource), cache et file d’attente hors réseau (contrat : `docs/CREW-CONTRAT.md`).
- `armes.js` : Les six armes : profils, arbres (Général, par mini-jeu, Élément des balles), ce qu'une arme apporte dans un jeu (armMods) ; les rangées de choix de l'élément d'un héros (helRow) et d'une arme (welRow) : Neutre et les éléments achetés pour lui / pour elle (V16.2 ; les règles sont dans `lobby/elements.js`).
- `../lobby/elements.js` (assemblé ici, juste après `armes.js`) : Le Hall des éléments (V14.0, refait en V16.2 « Neutre » : un élément s'achète pour UN héros ou UNE arme, save.hek / save.wek / hel / wel, elH, wEl, elBuyH, elBuyW ; la maîtrise ne débloque plus rien) — ancien texte : les règles des éléments (save.ma : la maîtrise 0 à 10 de chaque élément ; elOk : ouvert à tous les héros et à toutes les armes dès le niveau 1 ; save.elAll : une sauvegarde d'avant garde tout ouvert ; prix maPrix ; ce qui part dans les jeux : maK, maTable, elOuverts), son panneau (elemOpen(e) : la ligne de l'autel surlignée), ses six autels (elemVue, elemExpo, elemTick), les pastilles d'élément scellé (elLockChip).
- `../lobby/deblocage.js` (assemblé ici, juste après `elements.js`) : La règle de déblocage (V14.1), écrite une seule fois : places des héros (1 + évolution), des armes (1 + évolution) et des éléments (évolution), prix DBH et DBW, drapeaux hwAll, hown, wown ; dbEtat, hOk, wOk, armsOk ; l'écran « Choisis ton premier héros ».
- `modes.js` (129 lignes) : Les réglages (son et mode dev se changent sur la carte ; plus de mode de tir depuis V15.5) et ceux du premier portail : mode de jeu (normal, difficile), campagne et ses niveaux ; rangs qui paient (PAYK) ; options du mode dev (dev), son.

## sons/

Les sons du lobby.

- `sound.js` (184 lignes) : Les sons du lobby : un fond sonore et quelques bruitages, tous fabriqués à la volée par le navigateur (aucun fichier son).
- `musique.js` : (île vivante) la musique, composée en code (`MUSIQUE`) : paisible sur l'île, un thème par jeu (L'Île des Cinq héroïque, Dernier Toit tendu) joué par le lobby, la couche du combat qui monte et redescend, fondus, réglage « Musique » (`save.mus`) séparé du Son, `MUSIQUE.rendre` (hors ligne, tests).

## affichage/

Ce que le lobby garde du rendu commun : moteur, shaders partagés, modèles préparés.

- `scene.js` (62 lignes) : Le moteur de rendu de la page (renderer), les shaders partagés (ciel, mer de nuages, tourbillon des portails), les matières des lots, les modèles préparés (prepOf).
- `modeles.js` (80 lignes) : Des modèles aux objets affichés (mdlOf), textures et halos, petits outils de hasard et de bruit (hsh, vn, sst).

## interface/

La page : tables, base, arbres des héros et des armes, réglages du portail, commandes, multi, boucle.

- `commandes.js` (~110 lignes) : L'écran de jeu du lobby : crée le module commun ATH (`ath`, original `atelier/ath/ath.js`, assemblé en tête de `ORDRE`, avec le déplacement commun `atelier/commun/marche.js`) et dit ce que le lobby fait de ses commandes (Tir = Action, Saut, Sneak, bouton libre, outil, arme, visée) ; l'état des commandes (saut, sneak).
- `multi.js` (331 lignes) : Le multi : le salon de la page (dans Claude) ou un mot de salon relayé par MQTT (ailleurs) — net, mqRoom, mqJoin ; netTick à chaque image.
- `tactile.js` (~20 lignes) : La caméra (sensibilité, plus fine en visée) et la rotation de l'écran (`ATH.fit`) ; joystick et doigts sont dans le module ATH.

## lobby/

L'Île céleste : le lobby, son village, ses bâtiments, le Guide, les deux portails (L'Île des Cinq, Dernier Toit), le multi.

- `base.js` (160 lignes) : L'Île céleste, le lobby : sa scène à part (ciel, nuages, lumière, caméra), étiquettes, îlots lointains ; VISIT (visite chez un autre joueur).
- `jeux.js` : La liste commune des mini-jeux (chantier « jeux », `docs/JEUX-CONTRAT.md`) : les fiches `jeux/<id>.js` lues avec prudence (`JEUX`), les portails de la place (`LGAMES`, `placeMettre`), `jeuF` / `jeuJ` / `jeuOuvert`, `jeuCode(id, {…})` (le code propre d'un jeu : crochets `go`, `partie`, `pagePartie`, `aidePlus`, `charge`, `ouvre`, `nouveau`, `net`, `pause`, `dev`) et le chemin générique d'un jeu sans code propre (`jeuGoGen`, `jeuFin`, `jeuBack`, `jeuNet`).
- `terrain.js` (174 lignes) : Le terrain de l'île : grille de sommets sculptable, hauteurs, rayon selon l'évolution, couleurs du sol, mer de nuages.
- `portails.js` (147 lignes) : Les portails sur leur parvis au nord, la montagne, les parcelles et le relief de base de l'île (terraBase).
- `chemins.js` (283 lignes) : Le réseau de chemins entre les bâtiments, les parcelles, et l'aménagement du sol qui en découle (terraPlan).
- `palais.js` : (crew céleste, partie B) Le palais du crew : la Maison du village (modèle `gfx/models/cel-palais.js`) a un étage d'appart par membre, le chef en haut ; son niveau est l'évolution de l'île. Les étages (`palaisEtages` de `crew.js`, sinon `palaisEtagesSecours`), `palaisMaj` (redessine quand les étages ou l'évolution changent), `palaisTick`, l'étage où l'on est (`palaisIci`, `palaisIciEtage`, `palaisAppart` : pour décorer son appart), les noms peints aux portes, l'étiquette et l'action des objets d'un appart (« Appart de X » chez un autre). Chargé avant `village.js`.
- `village.js` : Le village : catalogue des bâtiments (CAT, dont le Hall des éléments, V14.0, sur la parcelle 7), poser, ranger, améliorer, recaler sur le sol, village de départ ; les héros exposés au Hall, les armes exposées à l'Arsenal (armExpo, armPlaque), le butin exposé au Musée (musExpo, musPlaques : les quinze plaques sur une seule toile) ; chez toi, à la Maison (chezLab : l'étiquette d'un objet, chezIle : la maquette de l'île, chezToiles : les portraits, chezTick) ; walkAt (sols où l'on marche, dont le soubassement et les marches du Musée, le plancher et les marches de la Maison). Champ `voir` d'un bâtiment : les places d'où l'on regarde quelque chose dans un bâtiment où l'on entre (affiches et mur des records de la Taverne). Les marchandises du Marchand : marExpo, marPlaques, marLab. Le wagonnet de la Mine d'étoiles (mineCharge : sa charge et la plaque du heurtoir suivent la réserve d'or).
- `evolution.js` : Le renom (la maîtrise des éléments compte) et la seule progression : l'évolution de l'île (niveau du Hall), qui agrandit l'île.
- `recoltes.js` (173 lignes) : Les récoltes : chaque bâtiment qui produit a une réserve, qu'on ramasse en passant ; préparatifs pour la prochaine partie ; à la Mine d'étoiles, « Voir » sur le wagonnet ou le grand filon (mineVoir, mineLab).
- `sanctuaire.js` : Le Sanctuaire, le coffre du jour (absence, chantier S) : la série de sept jours (`save.coffre`), `sanctEtat`, `sanctOuvrir` (la page), `sanctPrendre` (crédite), `sanctInstall`, la page de la série du panneau commun (`sanctDesc`), `sanctTick` (lueur du coffre prêt).
- `metiers.js` : (île vivante) les métiers des villageois (`METIERS`), les habitants (`metHab`), les postes (`metPostes`), la répartition de l'île (`metRep`, `save.met`, `iles/<code>/metiers` : tout le crew peut la changer, `metChanger`, `metRecuChez`), les effets (`metMine`, `metForge`, `metPrix`), la Mairie et le Camp posés dans une île d'avant (`metInstall`), leurs panneaux (`BATD.mairie`, `BATD.camp`), `campTroupes`.
- `taverne.js` : La taverne et ses défis ; le panneau du renom (renOpen('rec') : les records surlignés) ; dans la Taverne où l'on entre, le tableau des défis (trois affiches peintes sur une toile, cochées quand le défi est réussi), le mur des records, les trophées (tavVue à la pose, tavTick à chaque image ; tavOpen(i) : le panneau surligne le défi de l'affiche).
- `etat.js` (187 lignes) : L'état du lobby (LB), ce qu'affiche le haut de l'écran, l'entrée et la sortie du lobby, le point d'apparition.
- `guide.js` (452 lignes) : Le Guide du lobby : la visite pas à pas du village, ses sujets quand on lui reparle.
- `yaller.js` : « Y aller » (absence, chantier Y) : le chemin jusqu'à un bâtiment (grille, A*, évite les bâtiments et l'eau, se recalcule), la traînée dorée et les points au sol, le point doré des cartes, l'annonce « En route vers… · 85 m » avec ✕, la bulle « Y ALLER › » de la grande carte, `yaBouton`, le chemin automatique du Guide.
- `toit.js` : Dernier Toit derrière le deuxième portail : panneau, bonus emportés (dont la maîtrise des éléments, V14.0), ouverture, paie au retour (toitFin), écran de retour.
- `portail.js` : Le contenu des menus des deux portails (PORTAILMENU) : héros, armes (jusqu'à 3 par jeu, save.ars), partie (campagne, partie libre, niveaux du toit), bonus, « ? », « Rejoindre » ; l'écran de chargement (ptCharge).
- `outils.js` : Les outils du lobby : Main, Marteau, Pelle (barre d'outils de l'ATH), leur sous-menu, viser, tracer, agir (lobAct).
- `ecran.js` : Ce que le lobby écrit dans les cases de l'ATH à chaque image : bandeau, sélecteur d'armes, alliés, bouton du groupe, DEV.
- `gainsvol.js` : Les gains qui volent et les compteurs du bandeau (pastilles, chantier G) : l'or et les éclats affichés (`GV`) rattrapent le vrai total en comptant ; `gainsVol({ de, or, ecl })` lance des pièces / cristaux jusqu'au compteur ; dépense en rouge ; retour de partie ; `gvTic` à chaque image.
- `arme.js` (109 lignes) : L'outil Arme : l'arme du joueur en main à la couleur de son élément, qui suit la course et recule devant un mur (lobRayon) ; « Montrer » ; ce que les autres joueurs en voient (armeNet, armePub).
- `vitrine.js` : La vitrine 3D des halls (`VITRINE.ouvrir(cadre, quoi)`, `changer`, `fermer`) : un héros entier, une arme seule ou un héros avec son arme, sur un socle lumineux, qui tourne et se fait pivoter au doigt ; le lobby est figé tant qu'elle est ouverte.
- `fiches.js` : Les fiches des trois halls en trois colonnes avec la vitrine 3D (bâtiments) : `ficheHeros(d)`, `ficheArme(d)`, `ficheElem(d, 'heros' | 'armes')`, leurs boutons dorés `ficheHerosAction()`, `ficheArmeAction()`, `ficheElemAction()`, les onglets `ficheElemOnglets(span)` et les monnaies `ficheMonnaies(quoi)` ; elles lisent `BATO.sel` / `BATO.onglet` et redessinent par `batSync()`. Assemblé juste avant `batiments.js`.
- `dev.js` (111 lignes) : Le mode dev du lobby : raccourcis de test.
- `carte.js` (261 lignes) : La carte du lobby : mini-carte, grande carte et tous les réglages (son, saut auto, mode dev, multi).
- `batiments.js` : Les anciens noms d'ouverture des panneaux (hallOpen(e), homeOpen(k), shopOpen(k), lootOpen(k), armesVoir(w)), qui appellent `batOuvrir` ; les achats du marchand (`shopBuy`).
- `batpanneau.js` : Le panneau commun des bâtiments (`#batV`, module `PORTAILMENU`) : `BATD` (accueil, lignes et pages de chaque bâtiment), `batOuvrir`, `batSync`, `batFermer`, `BATO`, la page Améliorer commune, les pages simples ; les pages des halls viennent de `fiches.js` (typeof), sinon pages de secours.
- `pastilles.js` : Les pastilles (V17.0) : l'état (à récupérer, améliorable, nouveauté : pastListe, pastDe, pastLigne, pastOn, pastVu, pastRecuperer), le vu gardé (save.pv), les annonces d'apparition, les étiquettes 3D (3e ligne et marque), les bulles à toucher (#pastC), les marques des cartes, des menus et des panneaux (pastSur).
- `gains.js` (41 lignes) : Le barème commun aux deux portails (GAINS, payOut, avec le 6e paramètre `part` : le bonus de victoire au prorata), les noms du butin.
- `mini-jeu.js` : Squelette (préfixe `mj`) : ce que `ile.js` et `toit.js` font pareil, écrit une fois : issue de secours (`mjSos`, `mjSecours`), départ au multi (`mjDepart`, `mjMulti`), pause et reprise du lobby (`mjPause`, `mjReprise`), réglages reçus (`mjRegl`), `joue` des gains au prorata (`mjJoue`), cumul de la visite avec la caisse du crew (`mjCumul`), lignes de gains structurées (`mjLignes`, `mjTexte`) et réponse au jeu (`mjPaie`).
- `boucle.js` : La boucle du lobby : se déplacer (obstacles : lobCercles, dont les murs du Hall, de l'Arsenal, du Musée, de la Maison, de la Taverne et du Marchand, la roche de la Mine, la colonnade du Hall des éléments), tourner, ramasser les récoltes, ce qu'on a devant soi (héros, armes, pièces du Musée, objets de la Maison, marchandises du Marchand, wagonnet et grand filon de la Mine, affiches et mur des records de la Taverne, autels du Hall des éléments), dessiner (lobbyTick).
- `multi.js` (595 lignes) : Le lobby à plusieurs : tous ceux du salon sur l'île de l'hôte (islVisit, islHome), les autres joueurs affichés, le bouton Rejoindre (lobNet) ; V15.1 : les pings (`lobPing`, `lobPgRecu`), les pseudos et la mini-carte des joueurs (`lobJoueurs`, `lobProj`, `lobMulti`).
- `crew.js` : V16.0, le crew : îles communes sur Firebase (contrat `docs/CREW-CONTRAT.md`) : état `CREW`, caisse (`crewSpend`, `crewDon`, `crewDonAuto`), île reçue du nuage (`crewRecu`, `crewApplique`), créer / rejoindre / quitter, rôles, Maison d'un membre, panneau « Crew et îles » (`crewOpen`, `crewDraw`).
- `absence.js` : (absence, chantier J) la fenêtre « Pendant ton absence » (`#absV`, au modèle de `PORTAILMENU`) : le journal du crew (écrit par `journalNote` de `crew.js`) et ce que le téléphone sait (récoltes, défis, coffre du jour) ; `absOuvrir`, `absCalc`, `absTick`, `absRecu` ; « déjà montré » dans `save.abs`.
- `selecteur.js` : (crew céleste, A1) le sélecteur d'île « Sur quelle île tu vas ? » (`#selV`) à chaque ouverture de l'appli et en touchant l'encart de l'île : une carte par île (la sienne, membre, invité, « + Une autre île »), le nom du joueur, « Ouverte aux invités », « Devenir un crew céleste » ; `selOuvrir`, `selFermer`, `selDraw`, `selPhoto` (la petite vue de l'île, `localStorage['ile5-selimg']`) ; `window.__nosel` le coupe au démarrage (pages de test).
- `deco.js` : (crew céleste, C) décorer son appart : le bouton « Décorer » dans son appart, le panneau (Inventaire, Atelier des bâtisseurs), le fantôme vert ou rouge, Poser, tourner, Ranger ; 12 au plus ; `save.apd` et `iles/<code>/apparts/<uid>/deco` ; les décors reviennent dans l'Inventaire quand on n'est plus membre.
- `toit-multi.js` (66 lignes) : Le relais du multi pour Dernier Toit : le lobby fait le facteur entre les téléphones (toitEtat, toitNet).
- `ile.js` : L'Île des Cinq derrière le premier portail : le jeu tourne dans son cadre (ile/ile-pour-lobby.js) ; le lobby l'ouvre, lui donne ses bonus (dont la maîtrise des éléments et les éléments ouverts, V14.0), paie au message « fin », fait le facteur du multi.
- `paysage.js` (303 lignes) : Le paysage de l'île : végétation, rochers, rivières et cascades, semés selon le relief.
- `paysage-chemins.js` : Le paysage : rubans pavés des chemins, parvis (un bâtiment qui pave son sol lui-même, `par` dans CAT : la Mine d'étoiles, n'a son parvis qu'au-delà de ce rayon), montagne, rochers qui planent, monument, astre.
- `habitants.js` : Les habitants du village : ils vont d'un bâtiment à l'autre par les chemins ; (île vivante) chacun son métier, son outil et son geste devant son bâtiment (`pnjGeste`), le porteur fait la navette Mine → Marchand, les gardes la ronde (`pnjRonde`), les troupes s'entraînent au Camp ; refaits quand la répartition change (`pnjSigne`).
- `paroles.js` : (île vivante) la bulle d'un villageois quand on passe près de lui (`parTick`, `parPhrase`) : nouvelles de l'île (pastilles, journal du crew), conseils, blagues du métier.
- `paysage-vie.js` (76 lignes) : Le paysage : reconstruction quand l'île change, et sa vie à chaque image.

## interface/

La page : tables, base, arbres des héros et des armes, réglages du portail, commandes, multi, boucle.

- `guide.js` (34 lignes) : Le panneau commun du Guide (#guideV, au modèle PORTAILMENU) : un titre, une ligne par onglet qui ouvre sa page, un bouton doré facultatif (guideShow). Les sujets du Guide du lobby sont dans lobby/guide.js.
- `boucle.js` (37 lignes) : La boucle de la page : resize, frame() (une image du lobby, ou la pause quand un mini-jeu est ouvert dans son cadre), démarrage.

L'ordre d'assemblage mêle les dossiers : tables et début de l'interface, modèles 3D, sons, rendu commun, commandes et multi, lobby, panneau du Guide et boucle (voir `ORDRE`).
- `lobby/materiaux.js` (ressources) : l'Alzium et le Marbrufle (stocks, caisse du crew, payer, gagner, barème `BAR`, prix à trois, l'encart). Puis `lobby/chantiers.js`, `atelier.js`, `ciel.js`, `carrieres.js`, `bebes.js` : voir `docs/RESSOURCES-CONTRAT.md`.
- `lobby/plan.js` (géants) : les tailles des bâtiments par niveau (`GEANT_G`, `RADS`, `radAt`), l'île 200 → 300 m (`ILR2`), le plan du village (`PLAN`, `PLANK`, `planPlace`, `planSpot`), « le village s'écarte » (`vilEcarte`, `vilDegage`), les îles d'avant (`vilGeants`), la place pour améliorer (`upPlaceWhy`). Puis `lobby/inventaire.js` : l'Inventaire des décors (`save.inv`). Voir `docs/GEANTS-CONTRAT.md`.
