# Notes du lobby (l'Île céleste) et du rattachement des mini-jeux

Fiche de reprise, à lire en 5 minutes. L'histoire version par version (ce qui a été demandé, fait, mesuré, jusqu'à la V14.8) est dans `docs/HISTORIQUE.md` (en tête : l'ancien `NOTES.md` complet). Fiche du projet Claude : `claude/jv-reprise.md`. Version courante : fichier `VERSION` (15.0).

## 1. Où ça vit

Le jeu est une seule page HTML servie par GitHub Pages : `index.html` à la racine du dépôt, **fabriqué** par `atelier/publier.sh` (ne jamais le modifier à la main). Le lobby est l'« Île céleste » : un village à bâtir, des bâtiments où l'on entre, deux portails vers les mini-jeux. Les mini-jeux sont collés tels quels dans la page.

- `src/` : le code du lobby, un fichier par sujet. `src/LISEZMOI.md` dit ce que contient chacun ; `src/ORDRE` donne l'ordre d'assemblage (un fichier ne peut se servir, à son chargement, que de ce qui est au-dessus de lui). Nouveau fichier : l'ajouter dans `ORDRE` et dans `LISEZMOI.md`.
  - `src/page/` : l'enveloppe HTML et la feuille de style.
  - `src/interface/` : tables, rôles des héros, progression (sauvegarde `save`/`persist`), arbres des armes, réglages, commandes (crée l'ATH), multi (salon), boucle.
  - `src/lobby/` : l'île (terrain, chemins, paysage, habitants), le village (`village.js` : catalogue `CAT`, poser/ranger/améliorer), les panneaux des bâtiments (`batiments.js`), le Guide, les deux portails (`ile.js`, `toit.js`), le multi du lobby (`multi.js`, `toit-multi.js`), les règles de déblocage (`deblocage.js`) et d'éléments (`elements.js`).
  - `src/sons/`, `src/affichage/` : sons fabriqués à la volée, rendu commun.
- `gfx/` : kit de modélisation (`kit.js`), modèles 3D en code (`gfx/models/`, un fichier par bâtiment ou groupe), moteur d'aperçu des tests (`three-lite.js`, `preview.*`), portraits des héros (`heros-photos.js`). Les six héros et les armes en main sont des **modèles communs** aux trois jeux : un seul original, copié par `outils/communs.sh` (voir §5).
- `ath/` : l'ATH commun (l'écran de jeu : mini-carte, bandeau, barre d'outils, sélecteur d'armes, joystick, coin de commandes). Original `ath/ath.js`, mode d'emploi `ath/LISEZMOI.md`, essai `ath/demo.html`, test `node ath/test.js`. Le lobby le lit tel quel (première ligne de `ORDRE`) ; les jeux en ont une copie. **On ne le modifie jamais dans un jeu.**
- `ile/ile-pour-lobby.js` (L'Île des Cinq, variable `IleDesCinq`) et `dt/dt-pour-lobby.js` (Dernier Toit, variable `DernierToit`) : livrés par les mini-jeux (`jeux/ile/`, `jeux/dt/`), **collés tels quels, jamais modifiés ici : on les remplace** (`publier.sh` des jeux ou copie). `dt/photos.js` : photos des six armes. Contrats : `docs/CONTRAT-MINI-JEU.md` (commun), `ile/LOBBY.md`, `dt/LOBBY.md`.
- `tests/`, `outils/`, `docs/` : voir §4, §5.
- `construit/` (jamais suivi par git) : ce que fabrique `build.py` : `publie.html` (la page), `ile-des-cinq.html`, `all.js`, `test.html` (sans dessin, tests d'interface), `test3d.html` (avec le moteur d'aperçu).

## 2. Comment c'est fait (ce qu'il faut savoir avant de toucher)

- **Une règle, un endroit.** Déblocages : `lobby/deblocage.js` (places = 1 + évolution pour héros et armes ; éléments = évolution ; prix par nombre possédé ; premier héros offert ; vieille sauvegarde = tout possédé, drapeaux `hwAll`, `hown`, `wown`, `ve2`, `elAll`). Éléments : `lobby/elements.js` (`save.ma` = maîtrise 0 à 10, +3 % par niveau, or céleste ; `elOk`, `elH`, `wEl`). Barème des gains communs aux portails : `lobby/gains.js`. Ces deux fichiers sont assemblés juste après `interface/armes.js` (voir `ORDRE`).
- **Progression** : une seule, le niveau du Hall (évolution de l'île, 1 à 6), qui agrandit l'île. Sauvegarde dans `save` (`interface/progression.js` liste les champs relus). **Ne jamais casser les vieilles sauvegardes** : les conversions au chargement (`elAll`, `hwAll`, `ve`, `ve2`…) restent.
- **Bâtiments où l'on entre** (Hall des héros = cathédrale, Arsenal, Musée, Maison, Taverne, Marchand, Mine d'étoiles, Hall des éléments) : même mécanique. Modèle `MODELS['vil.<id>']` dans `gfx/models/<id>.js` (recette : `col` cercles de collision, `marche`, `porte`, `lab`, etc., niveaux 1 à 6 par `ctx.lvl`), entrée `CAT.<id>` dans `lobby/village.js` (`fix`, `r`, `par`, `up`, `mx`), cercles de collision pris par `lobCercles` (`lobby/boucle.js`), objet regardé = `near.k` (étiquette, bouton « Voir »), panneau ouvert dans `lobby/batiments.js` (la ligne de l'objet surlignée). Les Tests `run<bâtiment>.js` vérifient : on entre à pied, les murs arrêtent, les objets ouvrent le bon panneau, chaque niveau tient sous la cathédrale du même niveau, la visite chez un autre joueur.
- **Modèles 3D** : pas plus de ≈ 20 000 triangles par bâtiment, ≈ 20 à 27 objets dessinés. Un modèle dont la syntaxe est fausse fait échouer `build.py` (plus de « dernière bonne copie »).
- **Écran de jeu** = ATH commun : le lobby ne crée plus ses propres boutons. `interface/commandes.js` crée `ath` ; `lobby/outils.js` (barre d'outils Main / Marteau / Pelle ; « aucun outil en main » = l'arme, `LB.tool === 'arme'` ; toucher l'outil déjà en main remet l'arme), `lobby/ecran.js` (bandeau, sélecteur d'armes, alliés, bouton du groupe, DEV), `lobby/arme.js` (l'arme en main ; le sniper « tire » au relâcher = inspection). La disposition est fixée pour tout le jeu (décision de Frédéric : une seule pour tous les mondes).
- **Contrat avec les mini-jeux** : le lobby ouvre le jeu dans son cadre (`ileGo`, `toitGo`), lui passe les bonus (`ileMods`, `ileOpts`, `toitBonus` : arbres des héros et des armes, maîtrise des éléments, `opts.armes` = armes possédées, `opts.ouverts`, `opts.maitrise`), paie au message « fin » avec le barème commun (`ileFin`, `toitFin`, nombres bornés ; le jeu répond ce qui a été payé), garde les réglages changés en partie, fait le **facteur du multi** (`ileNet`, `toitNet` : le jeu ne voit pas le salon ; même clé `dn`, présence `st: 'play'`). Les textes du lobby qui citent des chiffres des jeux lisent `IleDesCinq.tables` (`interface/tables.js` garde une copie de secours : `runtables` rate si une clé retombe dessus ou si un chiffre diffère).
- **Multi** : salon de la page Claude, ou mot de salon relayé par MQTT ailleurs (`interface/multi.js`). Tous les joueurs d'un salon sont sur l'île de l'hôte (`lobby/multi.js`). Tout ce qui sert au multi entre versions différentes est à garder. À plusieurs sur Dernier Toit : l'arbre et la caisse de l'hôte valent pour tous, seul l'hôte achète.
- **Nombres et ids** : beaucoup de noms sont construits en chaîne (`'#'+id`, `data-k`, `MODELS['vil.'+t]`) ; grep le nom ET son préfixe avant de supprimer. `outils/mk3d.py` liste les noms que les tests lisent via `__g()` : un nom retiré doit l'être aussi de cette liste.

## 3. Marche à suivre

Tout se lance depuis `atelier/`. Environnement : `export NODE_PATH=/opt/npm-tools/node_modules` (Playwright), `prettier` dans `/opt/node22/bin`.

1. Modifier le fichier du sujet dans `src/` (`grep -rn "function toitFin" src/`), puis `prettier --write "src/**/*.js" src/page/style.css` et `node --check` sur le fichier.
2. `./mktest.sh && node tests/<test du sujet>.js` (la page se reconstruit en 1 s).
3. Avant de publier : la série qui convient (§4), puis `./publier.sh` (fabrique `index.html` à la racine et la visionneuse `dessin/`), puis commit et push sur `main` (règle de Frédéric : pousser chaque changement fini et testé, sauf « attends »).
4. **Numéro de version** : fichier `VERSION` (une ligne) ; `build.py` le met partout.
5. **Recoller un mini-jeu** : remplacer `ile/ile-pour-lobby.js` ou `dt/dt-pour-lobby.js` (et `dt/LOBBY.md`/`ile/LOBBY.md`) par la livraison du jeu, relancer la série complète ; si `runtables` dit qu'un chiffre a changé : relire les textes concernés, puis mettre la copie de `tables.js` à jour.
6. **Modèles communs** (héros, armes en main) : on ne modifie que l'original ; `outils/communs.sh` recopie, `outils/communs.sh --verifie` contrôle. Les portraits des héros (`gfx/heros-photos.js`) se refont par `python3 outils/herosphotos.py`.
7. **Après un retrait de code** : `python3 outils/noms.py` (zéro nom manquant hors `IleDesCinq` et `DernierToit`, zéro déclaration jamais lue), `python3 build.py && python3 outils/deadcode.py`. Pour prouver qu'un rangement ne change rien : garder `construit/all.js` d'avant puis `node outils/astcmp.js avant.js construit/all.js` ; pour la géométrie : `node tests/geosig.js > /tmp/geo.txt` avant et après, puis `diff`.
8. Après une fusion de branches : `node --check` chaque fichier (des accolades ont déjà été perdues à la main).

## 4. Les tests

Deux séries (toutes depuis `atelier/`, `export NODE_PATH=/opt/npm-tools/node_modules`) :

- **`./vite.sh` — la rapide, ≈ 2 min.** À lancer après chaque changement. Syntaxe (`node --check`), mise en forme prettier, modèles communs identiques (`communs.sh --verifie`), commentaires qui avaleraient du code (`lintcom.py`), puis `runtables` (tables lues dans les jeux), `runarm` (arbres et sauvegarde), `runcamp` (campagne), `runpanneau` (panneaux de portail), `runroles` (rôles, voies, éléments des armes), `runguide`, `runath` (ATH au lobby : outils, sélecteur d'armes, visée, bandeau), `runtoit` (contrat avec Dernier Toit), `runile` (contrat avec L'Île des Cinq : bonus, paie, réglages, retour), `rundeblocage` (places, prix, vieilles sauvegardes), `rundevok` (mode dev caché, déverrouillé par 5 touches sur le numéro de version), puis seul `runmulti` (multi de base à deux téléphones simulés).
- **`./tout.sh` — la complète, ≈ 9 min.** Pour un gros chantier ou avant de publier un changement de bâtiment, de multi ou d'écran de jeu. Ajoute à la rapide : un test par bâtiment (`runhel` Hall des héros, `runcath`, `runarsenal`, `runmusee`, `runmaison`, `runtaverne`, `runmarchand`, `runmine`, `runelem`), `runarme` (l'arme en main), `runsync`, le multi (`runmq`, `runtoitm`, `runilem`, `runmulti`), puis seuls `node ath/test.js` (l'ATH commun sur sa page d'essai, 218 vérifications) et `runlob` (le lobby entier, appuis chronométrés).
- `outils/un-test.sh <test>` lance un test et écrit une ligne avec sa durée ; le détail est dans `/tmp/tout-<test>.log`.
- Les tests des règles et de la partie de chaque mini-jeu vivent dans le dépôt du jeu (`jeux/ile/tests/`, `jeux/dt/tests/`), pas ici.
- Un test qui rate sous la charge : le relancer seul avant de conclure (voir §6). Autres outils de test : `tests/lobshot.js` (captures du lobby, `node tests/lobshot.js [préfixe] [scènes]`), `tests/geosig.js` (signature de la géométrie des modèles), `tests/mqbroker.js` (petit serveur MQTT local des tests multi).

## 5. Outils et fichiers à connaître

- `build.py` (assemble la page), `mktest.sh` (page + pages de test + `node --check`), `publier.sh` (page à la racine + visionneuse du dessinateur), `tout.sh` / `vite.sh` (séries), `outils/un-test.sh` (un test, une ligne, sa durée).
- `outils/mk3d.py` (page de test avec le moteur d'aperçu, et la liste des noms donnés aux tests par `__g()`), `lintcom.py` (un `//` en milieu de ligne avale le code qui suit : zéro ligne suspecte attendue), `noms.py`, `deadcode.py`, `astcmp.js`, `communs.sh`, `herosphotos.py`, `planche-heros.js` (planche de rendu d'un modèle de héros).
- Le **dessinateur** (`dessin/`) lit des modèles du jeu (`publier.sh` appelle `dessin/fabriquer.py`) ; on ne touche pas à `dessin/`. Un modèle de `dessin/modeles/` n'entre dans le jeu que sur demande de Frédéric.
- `docs/CONTRAT-MINI-JEU.md` : le contrat commun lobby / mini-jeux (copie dans le projet : `claude/mini-jeu-contrat-lobby.md`). `docs/REFONTE-ROLES-CONTRAT.md` (rôles et éléments : ce que le lobby donne aux jeux) et `docs/DEMANDE-PERCEE-ROLES.md` (consignes de branchement de Percée Céleste, qui n'est pas dans le dépôt : à garder). `docs/HISTORIQUE.md` : l'histoire.

## 6. Pièges qui servent encore

- Les tests à plusieurs téléphones (`runmq`, `runmulti`, `runtoitm`, `runilem`) et `runlob` ratent parfois quand la machine est chargée (délais de réseau, appuis chronométrés) : les relancer **seuls** avant de conclure. Ne jamais lancer deux séries en même temps ; `runlob` et `ath/test.js` tournent seuls, après les autres.
- Vingt pages chargées en même temps sur 2 processeurs dépassent les 30 s de chargement : les séries lancent quatre tests à la fois au plus.
- Les captures des tests vont dans `shots/` (non suivi). Un test qui lit l'écran lit désormais l'ATH commun (`#band .s` pour le bandeau, `#wheelL` pour l'étiquette d'action, le sélecteur d'armes) : les anciens ids (`#lTop`, `#lHot`, `#aLab`, `#sNet`…) n'existent plus.
- Le jeu recollé peut ne pas être au même ATH que le lobby : comparer boutons lobby / partie à 4 px près.
- L'Atelier des Claude (artifacts) n'est plus utilisé : plus de `publish_files`, de `FICHE.md`, de page à republier ; tout est sur GitHub.
- Frédéric joue sur iPhone, sans ordinateur, et n'aime pas le jargon : réponses courtes en français, résultat d'abord, dire franchement ce qui n'a pas été vérifié. Il dessine souvent en rouge sur une capture : dire ce qu'on y lit et poser une question courte sur le seul point douteux.
- **Jamais vérifié sur un vrai téléphone** : les gestes au doigt réel, le portrait tenu droit en vraie partie, le multi à deux vrais téléphones, le rendu avec le vrai three.js (les tests rendent avec `three-lite`).

## 7. Questions ouvertes (ne rien lancer sans l'accord de Frédéric)

- Regrouper le dessin (étincelles en un lot, murs instanciés) : proposé en V8.0, pas de réponse.
- Récompenser le fait de bâtir en avant (or plus loin du cœur) : proposé en V7.9, pas de réponse.
- 20 vagues en mode normal (passer à 15 = `BALN.waves`) : s'il les trouve trop longues.
- Les bots n'utilisent pas le marchand ; les invités ne voient ni les bots ni le navire surprise.
- V15.0 (30/11, retraits choisis par Frédéric) : le mode dev est caché ; **5 touches rapides (moins de 3 s) sur le numéro de version**, dans les réglages de la carte, le débloquent (toast « Mode dev débloqué ») et 5 autres le recachent. Champ `save.devOk` (`interface/progression.js` ; une sauvegarde sans `devOk` charge `dev` coupé) ; sans lui, ni la ligne « Mode dev » de la carte et de l'établi, ni « Outils dev » ; les jeux reçoivent `devOk` (Dernier Toit, `opts.devOk`) ou `dev` (L'Île, vrai seulement si débloqué). Les tests qui se servent du dev posent `save.devOk`. Test : `runmaison`, `rundeblocage` et `tests/rundevok.js`.
- Ménage du 30/11 : la liste de ce qui ne sert plus à l'écran est dans `/home/claude/menage/candidats-lobby.md` ; Frédéric choisit ce qui est retiré.
