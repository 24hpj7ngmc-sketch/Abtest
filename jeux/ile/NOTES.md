# L'Île des Cinq — notes de travail (V3.8)

Fiche courte, à lire en 5 minutes. Tout l'historique (ce qui a été demandé et fait, version par version, avec les mesures et les « non vérifié ») est dans `HISTORIQUE.md`. Le contrat avec le lobby est dans `LOBBY.md`. Le détail fichier par fichier du code est dans `src/LISEZMOI.md`.

## 1. Ce que c'est, où ça vit
- Tower defense à la première personne : on défend le cœur d'une île pendant **vingt vagues** (dix en Difficile) ; six héros, six éléments (Eau, Feu, Nature, Vent, Terre, Élec), défenses, armes à élément, vue du ciel entre deux vagues, esclaves, bots, campagne, multi. **Ne jamais raccourcir le format de vingt vagues.**
- Le code est dans `jeux/ile/` du dépôt Abtest. Il ne garde **aucune sauvegarde** : le lobby lui donne tout à l'ouverture (`window.ILE_LOBBY`) et paie à la fin. On ne modifie jamais le lobby depuis ici, et le lobby ne modifie jamais ce code : il remplace le fichier livré.
- Livraison : `construit/ile-pour-lobby.js` (un seul fichier, ≈ 800 Ko, fabriqué par `build.py`). Le lobby en garde une copie dans `atelier/ile/` (avec `LOBBY.md`) que `atelier/build.py` lit : après un changement **visible par le lobby** (contrat, règles, écran), recopier ces deux fichiers là-bas (c'est le travail de la conversation du lobby, ou de la demande de Frédéric « recolle »).
- Version : une ligne dans `VERSION` ; elle apparaît dans le titre, le panneau du portail et `IleDesCinq.version`.

## 2. Comment c'est fait
- `src/` : le code, assemblé par `build.py` dans l'ordre de `src/ORDRE` (un fichier ne peut se servir à son chargement que de ce qui est au-dessus de lui).
  - `regles/` : les règles, sans affichage, testables hors navigateur (entre les repères `//<SIM>` et `//</SIM>` du script assemblé). `tables.js` = chiffres d'équilibre (`BAL`), héros, campagne ; `boucle.js` = `step()`, un pas de partie ; `heros.js`, `joueur.js`, `ennemis.js`, `capacites.js` (une capacité par sorte d'ennemi), `defenses.js` (PV, muret offert, ruines, Renfort), `carte.js`, `terrassement.js`, `armes.js`, `bots*.js`, `ciel.js` (chrono 30 s, « Prêt »), `bourses.js` (chacun sa bourse en multi), `auto.js`, `reseau.js` (snap compact et `applySnap`).
  - `interface/` : la page : `base.js` (`LOBBY`, `versLobby`), `ath.js` (écran de jeu COMMUN, **copie de `atelier/ath/ath.js` : ne pas la modifier ici**, et ne pas la passer à prettier), `hud.js`, `commandes.js` (Tir, visée glissée, sniper au relâcher, Sneak, Compétence, Ultime, Renfort), `armes.js` / `arsenal.js` (choix des armes, marchand d'armes), `ciel.js` (vue du ciel), `multi.js` (le salon que le lobby tient), `partie.js` (début, fin, paie), `tutoriel.js`, `guide.js`, `boucle.js` (une image).
  - `affichage/` (scène, modèles, décor, thèmes de campagne, effets), `sons/sound.js`, `page/page.html` + `page/style.css`.
  - `pont-lobby.js` : le pont, hors de la page ; `build.py` y met la page, la version et les tables (`src/TABLES` : les tables que le lobby peut lire, tirées des règles par `outils/tables.js`).
- `gfx/` : le kit de modélisation (`kit.js`), les modèles (`gfx/models/`), les six armes communes (`gfx/armes/mains.js`), le moteur d'aperçu des tests (`three-lite.js`). **Communs avec les autres dossiers, une seule vérité** : les six héros (`braise roc sylve volt ondine zephyr`) viennent de `atelier/gfx/models/`, `armes/mains.js` de `jeux/dt/gfx/models/mains.js`, `src/interface/ath.js` de `atelier/ath/ath.js` ; on les change à l'original puis `atelier/outils/communs.sh`. L'Atelier du dessinateur (`dessin/fabriquer.py`) lit aussi `gfx/models/` et `gfx/armes/` : ne pas les renommer.
- `gfx/good/` : copies de secours que `build.py` refait à chaque assemblage (dernière version dont la syntaxe passait). Non suivi par git (`.gitignore`).
- `tests/` : voir § 3. `outils/` : `mk3d.py` (fabrique les pages de test et exporte aux tests les noms internes, liste dans le fichier), `tables.js`, `noms.py` (noms manquants ou jamais lus), `lintcom.py` (un `//` en milieu de ligne qui avalerait du code), `deadcode.py`, `simbal.py` (assemble la simulation d'équilibre), `astcmp.js` / `csscmp.js` (prouvent qu'un nettoyage ne change ni le code ni les styles : comparer deux fichiers par leur arbre).
- `construit/`, `shots/`, `shots3d/` : fabriqués, non suivis (`.gitignore`).

## 3. Marche à suivre
Tout se lance **depuis `jeux/ile/`**. Environnement : `export NODE_PATH=/opt/npm-tools/node_modules` (Playwright), `prettier` dans `/opt/node22/bin`.
- Fabriquer : `python3 build.py` (écrit `construit/`). Pour les pages de test : `./mktest.sh` (finit par « syntaxe ok »).
- Modifier un fichier de `src/`, puis `prettier --write "src/**/*.js" "!src/interface/ath.js" src/page/style.css`.
- **Pendant le travail** : `./mktest.sh && node tests/<le test du sujet>.js`.
- **Série rapide, après chaque petit changement : `./vite.sh`** (≈ 2 min mesurées sur une machine chargée ; moins quand elle est libre). Syntaxe, mise en forme, commentaires avalés, noms manquants, **règles identiques** (simulation comparée à `tests/sim-ref.out`), démarrage (`run1`), contrat avec le lobby (`runpartie`, et `runpont` = le fichier livré collé dans une page vide), armes et ATH en partie (`runjeu`), multi de base (`runmulti`, deux téléphones simulés).
- **Série complète, une fois à la fin d'un gros chantier : `./tout.sh`** (≈ 5 min sous charge). Ajoute tutoriel et sauvegarde (`run9`, `run10`), visée et saut auto (`runaj`), esclaves (`runhire`), Renfort (`runrenf`), campagne (`runcamp`), vagues (`runvagues`), vue du ciel (`runciel`), Vent, voies, sorts, élément du héros, maîtrise, armes possibles, bourses, capacités des ennemis.
- Tester le jeu avec des options : `await p.addInitScript(o => { window.ILE_LOBBY = o; }, { heros: 'terre' })` avant `goto`. `__g()` donne accès aux variables du jeu dans les pages de test.
- Captures : `HUD=1 node tests/shot3d.js test3d.html shots3d/v terre world` (scènes : world, towers, enemies, boss, hands) ; l'écran de jeu à la taille de son téléphone : `node tests/shothud.js shots/hud-` (« safari » 840 × 333 = la page itch.io dans Safari ; « app » 844 × 390) ; `tests/shotath.js` (ATH commun, paysage).
- **Règles inchangées ?** `tests/sim-ref.out` doit sortir identique. À refaire (`node $ILE_TMP/sim_new.js > tests/sim-ref.out` après `python3 outils/simbal.py`) seulement quand un changement de règles est voulu, et le dire dans `HISTORIQUE.md`.
- Livrer une version : monter `VERSION`, `./tout.sh` à 0 raté, mettre à jour `LOBBY.md` si le contrat a bougé et ces notes, pousser sur `main` (règle du projet), puis prévenir que le lobby doit recoller `ile-pour-lobby.js` (et `LOBBY.md`) dans `atelier/ile/`.

- **Neutre (1/12)** (chantier V16.2 du lobby, contrat `atelier/docs/CONTRAT-NEUTRE.md`) : `'neutre'` est un élément de plus pour les héros joués et les armes, sans effet : `EL.neutre` (#a3a3ad, sans `hero` ni `role`), `K.EL.neutre` (palette grise), `ELV` = `ELS` + neutre (tables de couleurs, matières, codage réseau : neutre au rang 6 ; `ELS`, `BEATS`, `mult` inchangés). `elOf(h)` rend `'neutre'` pour `h.ce === 'neutre'` ; plus de brûlure, ralenti, poison, étourdi, chaîne, Vent, ni maîtrise ni prédilection (`predOf`) ; zones neutres = dégâts seuls (`z.dn`). Pont : `opts.elHeros` / `opts.elements[arme]` = `'neutre'`, **`opts.elArmes`** (éléments achetés par arme, remplace `ouverts` ; écran du choix : pastilles grisées + cadenas + message du contrat). Test : `tests/runneutre.js` (dans `vite.sh`). Voir `LOBBY.md`.
- **V3.6** : le bouton Ping est là même seul ; « Outils dev » a « Faux coéquipier » (`FK`, `pings.js` : écran seulement, pas dans `sim.others`) ; réglages de la carte : numéro de version, 5 touches en 4 s = déblocage du mode dev par le lobby (messages `reglages.devBascule` / `ile:'dev'`), sans message affiché. Test : `tests/runfaux.js`.
- **V3.5** (multi agréable, phase 2) : pseudos des autres joueurs toujours affichés (`ATH.pseudos`, étiquette 3D retirée sauf pour les bots), joueurs démarqués sur la mini-carte et la grande carte (`ATH.dessineJoueurs`), pings (`ath.multi`, `sur.ping`, `ath.pings` ; champ `pg` dans l'état multi, voir `LOBBY.md`), tout dans `src/interface/pings.js`. Déplacement commun : `src/interface/marche.js` (copie de `atelier/commun/marche.js`, en tête du bloc `@sim` car les règles s'en servent) ; vitesses, gravité, saut, œil de `heroStep` et sprint / saut auto de `boucle.js` passent par `MARCHE` (mêmes chiffres : `sim-ref.out` inchangé). Saut auto **activé par défaut** (`opts.sautAuto`, sinon `reglages.aj`, sinon oui). Test : `tests/runmultiping.js` (deux téléphones simulés).
- **V3.4** : les options de la partie n'ont plus « Boutique du marchand », « Marchand d'esclaves » ni « Règles du jeu » (ils restent dans la barre du haut et la vue du ciel). Les « Outils dev » n'apparaissent que si le lobby envoie `dev` vrai, ce qu'il ne fait qu'après le déverrouillage (5 touches sur le numéro de version, lobby V15.0). Test : `tests/runjeu.js`.

## 4. Comment le jeu parle au lobby (détail : `LOBBY.md`)
- Le jeu lit `window.ILE_LOBBY` (posé par le pont avant tout script) : héros, arme, mode, campagne, bonus, réglages, barème, multi, `armes` (places), `ouverts` / `maitrise` (Hall des éléments), `voie`, `elHeros`. Dans le code : `LOBBY` (`interface/base.js`).
- Il répond par `parent.postMessage({ ile: … })` : `pret`, `fin`, `retour`, `reglages`, `arme`, `etat` (`versLobby`). Il reçoit `pairs` (multi), `paie`, `encoche`.
- Multi : le lobby fait le facteur ; `MULTI` donne à `netTick` un faux salon alimenté par `pairs`. L'hôte simule tout, les invités reçoivent un snap compact (`regles/reseau.js`). Ce que l'hôte ne simule pas chez l'invité : la vie des alliés en % passe par le champ `vp` de la présence.

## 5. Pièges qui servent encore
- Les noms d'ennemis et les types sont codés dans le multi **par leur rang** (`KK`) : un nouveau type s'ajoute **à la fin**, jamais au milieu.
- Dans la boucle des ennemis : `if (e.stun > 0) … else mv = …` — rien ne doit s'intercaler entre le `if` et le `else` (un ennemi étourdi se remettait à marcher).
- Seul, une seule bourse : tout est identique à avant (`sim-ref.out` inchangé). En multi, `s.gold` est la bourse DU TÉLÉPHONE ; `doAct` passe par `withPurse` (un invité paie de sa bourse, jamais de celle d'un autre). L'embauche d'esclaves reste à l'hôte ; l'or de bienvenue du lobby d'un invité n'est pas versé à sa bourse.
- Ce que touche les ennemis se joue chez l'hôte (avec les bonus `h.m` du coéquipier) ; ce qui touche son propre héros (vie, recharge, cadence, bouclier) chez chacun. Les voies passent par `HK` (multi.js) ; exceptions par le réseau : renvoi du Gardien (`rf`), bouclier de la Soigneuse.
- Le muret offert d'une défense n'est PAS dans la grille : il ne bloque ni le joueur ni les chemins. Murs : « ne jamais fermer » = au moins `coastMin` (12) des 48 points de côte mènent au cœur (`passOk`).
- « Prêt » : sous le pouce qui tirait ; rien pendant la montée et 1,5 s, et deux appuis rapprochés quand l'appui lancerait la vague (`dbl`).
- Un `//` ajouté en milieu de ligne avale le reste de la ligne (`outils/lintcom.py` le guette). La page livrée perd ses commentaires de ligne entière : ne pas compter dessus pour du code.
- `ath.js` ne doit pas être passé à prettier ni modifié ici (copie d'un original commun, `atelier/outils/communs.sh --verifie` la compare).
- `runpont`, `runmulti`, `runcamp` (« le bouton Saut fait sauter le héros »), `runpartie` (délai) et `runaj` ratent parfois quand la machine est chargée (plusieurs ateliers en même temps) : les relancer seuls avant de conclure.
- Tests sur machine : trois ateliers en même temps sur 2 processeurs ralentissent tout ; ne jamais lancer deux séries à la fois.

## 6. Avec Frédéric
- iPhone seulement (appli Claude), pas d'ordinateur, pas de jargon : réponses en français, courtes, le résultat d'abord ; dire franchement ce qui n'a pas été vérifié (rien n'est jamais essayé sur son téléphone d'ici). Il répond aux listes numérotées par le numéro.
- Faire exactement ce qui est demandé ; si un mot est ambigu, une question courte.
- Les commandes universelles du projet sont fixées (voir l'ATH commun) ; seule exception voulue par lui : **Renfort**, cinquième bouton de l'arc.
- Il joue surtout sur itch.io dans Safari : la page n'y fait qu'environ **840 × 333** px ; juger l'encombrement à cette taille (`tests/shothud.js`).

## 7. Questions ouvertes (ne rien lancer sans son accord)
- Il trouve le jeu « trop facile » : passe sur la difficulté à faire avec lui. L'équilibre n'est réglé que par simulation (`outils/simbal.py`), jamais à deux vrais téléphones.
- Ennemis volants peu visibles ; un esclave mort ne se relève pas ; les invités ne voient ni les bots ni le navire surprise.
- Regrouper le dessin (étincelles, murs, défenses : −250 à −300 appels de dessin dans les gros moments) : proposé, pas de réponse.
- Les textes de la fiche « Règles » ne sont pas relus par lui.
- **Jamais essayé sur un vrai téléphone** : l'ATH commun (gestes au pouce, Viser tenu, sélecteur d'armes), le vrai three.js r128 (les tests utilisent le moteur d'aperçu `three-lite`), le multi à deux vrais téléphones.

## V3.8 (Viser, tir auto)
- Le bouton Tir de l'arme devient « Viser » : appui = visée, glissé = caméra, lâcher = fin. En visant, l'arme tire seule quand le viseur est sur un ennemi (`hasTarget`, portée de l'arme : le lance-flammes) ; sniper : coup au relâcher ; hors visée, rien ne tire. Le réglage « Mode de tir » est retiré (une vieille valeur `fire` reçue du lobby est ignorée). Test : `tests/runviser.js`. Règles inchangées (`sim-ref.out`).

## V3.7 (disposition de l'ATH)
- Seule la copie de `src/interface/ath.js` change (sélecteur d'armes sous la barre d'outils, Ping à son bout droit, pseudos et pings rabattus qui évitent les commandes). Voir `HISTORIQUE.md`.
- V3.9 (01/12) : tir auto sur cible même sans viser (sa demande) ; le sniper tire au relâcher.
- V3.10 (01/12) : module ATH recopié (bandeau jusqu'à la mini-carte, sélecteur plus petit).
- V3.11 (01/12) : mode dev : deux appuis rapides sur Saut = vol libre oui / non (comme Dernier Toit et le lobby).
- V3.12 (préparée le 01/12, à publier avec le lobby V16.1) : la carte a le menu commun (`src/interface/carte-menu.js`, copie de `atelier/commun/carte-menu.js`), trois lignes qui ouvrent leur page : Paramètres (Son, Saut auto, Caméra, version), Partie (défenses auto, Abandonner), Multi (les joueurs) ; plus d'« Outils dev » (bouton DEV).  La grande carte passe au-dessus de l’écran de jeu (`#mapV` z-index 3) : la mini-carte, DEV et le joystick couvraient le menu (déjà avant). Réglage Caméra (`save.cam`, `turn`). Test `tests/runcartemenu.js` (dans `vite.sh`). `runaj` plante plus loin sur `ray is not defined` (déjà avant).
- V3.14 (01/12, publiée avec le lobby V16.3) : « Quitter | Reprendre » dans la même case en bas de l'accueil de la carte (deux appuis, puis `quitGame`) ; plus d'« Abandonner » dans la page Partie (mode difficile : « Rien à régler dans ce mode. ») ; `drawOpt` ne redessine les défenses que sur la page Partie. Test `tests/runcartemenu.js`.
- V3.15 (01/12, publiée avec le lobby V16.5) : le numéro de version de la carte (5 touches = mode dev) est de nouveau toujours visible, **en haut à droite de la grande carte** (menu commun : bouton `#mapVer` dans `#mapV`), plus en bas de la page Paramètres.
- V3.17 (01/12, publiée avec le lobby V16.7 ; préparée au soir par la seconde conversation, commande « nouveau menu du portail » de l'agent idées) : `opts.arsenal` (les 1 à 3 armes choisies au portail du lobby, avec leurs éléments) : la partie part directement avec, **plus d'écran « Tes armes »** quand le lobby les donne ; « Rejouer » les garde (`ARSL`, `arsLobby` dans `interface/arsenal.js`) ; `'arsenal'` dans `accepte`. Sans `arsenal` (page seule) : l'écran comme avant. Test `tests/runarsenal.js`.
- V3.16 (01/12, publiée avec le lobby V16.6) : copie de l'ATH commun avec `ath.encart` (stats de l'île, lobby seulement ; ce jeu ne s'en sert pas, rien ne change à l'écran).
