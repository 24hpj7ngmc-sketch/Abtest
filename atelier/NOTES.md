# Notes du lobby (l'Île céleste) et du rattachement des mini-jeux

Fiche de reprise, à lire en 5 minutes. L'histoire version par version est dans `docs/HISTORIQUE.md` : en tête, les versions V21.5 et plus anciennes et les notes « à savoir » par version, déplacées d'ici au ménage du 09/12 (V22.3) ; plus bas, l'ancien `NOTES.md` jusqu'à la V14.8. Fiche du projet Claude : `claude/jv-reprise.md`. Version courante : V27.2 (fichier `VERSION`). **Rappel du 15/12 : la règle x.9 → (x+1).0 n'avait pas été suivie de V22.10 à V22.27 (22.10 = 23.0 … 22.27 = 24.7) ; on reprend à V24.8.** **Numérotation (règle de Grand Dieu tout-puissant, 08/12)** : après x.9 vient (x+1).0 (19.9 → 20.0, puis 20.1… 20.9 → 21.0) ; la V19.22 prévue est sortie en V21.2 (19.10 = 20.0 … 19.21 = 21.1 ; publiée d'abord sous le numéro V21.6, corrigé à sa demande : « 21.2 »).

## État d'aujourd'hui

- **Versions** : île V27.2 (fichier `VERSION`), L'Île des Cinq V3.27, Dernier Toit V8.5, Premier jour sur Mars V2.0 (`jeux/mars/`). Ménage complet du 09/12 (master qualité) : bilan dans `qualite/RAPPORT.md`, avec celui du 30/12.
- **Deux sortes d'îles, deux codes qui vivent ensemble** : l'île d'essai de Grand Dieu tout-puissant (`ESSAI`, `PKS.on` au maximum) a les nouveautés (paliers 1 à 6 `lobby/paliers.js`, plan G `lobby/planG*.js` et ses coins à découvrir, la roue `commun/roue.js`, la charte du pivert `commun/charte.js`, Marteau et Pelle libres). Les vraies îles (les siennes et celles de ses potes) gardent l'ancien : barre en haut à droite, sélecteur d'armes, menus bleu nuit, plan `PLAN`/`planPlace`, chemins `roadPlan`. **Ce n'est pas du code mort.**
- **Les géants** : les bâtiments montent jusqu'à 83 m (Hall des héros au niveau 6) ; le dragon (`lobby/dragon.js`) passe au-dessus de chaque toit (`drgToits`, `drgBas`).
- **Multi** : potes sur des versions différentes : ne jamais changer les champs réseau (crew, salon), la sauvegarde ni les messages île ↔ jeux.
- **Avant de pousser** : `python3 qualite/garde-fou.py` → « garde-fou : OK » ; séries : `python3 qualite/tests.py rapide|complete` (§ 4). L'environnement doit avoir `esbuild` dans `/opt/npm-tools` (sinon Dernier Toit sort non minifié et le garde-fou rate « collé dans le lobby »).

## Les dernières versions (les plus anciennes : `docs/HISTORIQUE.md`)

V27.2 (30/12, « un gros tri, les codes morts ») : **ménage, rien ne change pour le joueur**. Code et styles morts retirés (l'île, L'Île des Cinq, Dernier Toit, l'Atelier, `livraison/`), versions V21.6 à V25.9 déplacées dans `docs/HISTORIQUE.md`. Bilan, et ce qui a été gardé exprès : `qualite/RAPPORT.md`.

V27.1 (28/12, « la base d'abord ») : **Premier jour sur Mars V2.0** : une vraie survie. Sac à cases, coffre, sept postes (établi, réchaud, forge, extracteur, couture, infirmerie, serre) qui travaillent dans le temps, 33 objets, outils qui s'usent, sac perdu à la mort (il reste au sol). Détail : `jeux/mars/LISEZMOI.md`. La partie du robot se regarde en 3D dans le Direct (`jeux/mars/direct/`). Difficulté pas encore affinée.

V27.0 (28/12) : **Premier jour sur Mars V1.6** : le requin et le dragon refaits en « triple A » pour Mars seulement (les originaux de l'Atelier et du lobby ne changent pas) : sculptés et cuits comme les huit autres ; corps du dragon = un anneau peint répété 16 fois, crinière en rubans (`dragon_peint`, `ruban`). Plus de Worker ni de copie des originaux dans la page.

V26.9 (28/12, « triple A ») : **Premier jour sur Mars V1.5** : les huit monstres ont une peau sculptée et cuite (couleur, relief, brillance, lueur). `gfx/kit.js` (trois copies identiques) accepte des pièces dépliées : `uv`, `col`, `tex` et `K.peau(nom,{c,r,m,…})` ; le Direct et le centre les montrent. Les images (2,8 Mo) sont dans `jeux/mars/peaux.js`, chargé à l'ouverture du mini-jeu : le lobby ne les porte pas.

V26.8 (28/12, « le même, pixel par pixel ») : **Premier jour sur Mars V1.4** : le requin bleu du dessinateur (il nage sous le sable, l'aileron dehors) et le dragon de l'île réduit à 6 m (il tourne et crache du feu) ; modèles repris tels quels, préparés par un programme à part (`jeux/mars/src/atelier.js`, 3 s de calcul sans figer l'image). Pas vérifié : vrai iPhone.

V26.7 (28/12, « les vagues, vachement nul », « donne-leur du charme ») : **Premier jour sur Mars V1.3** : plus de vagues (des rôdeurs de temps en temps, un géant par nuit, l'aube à heure fixe), huit monstres sculptés avec Blender, dont un cracheur et un gonfleur. Rien de neuf côté île que la fiche.

V26.6 (28/12, « t'aurais pu mettre une pioche ») : **Premier jour sur Mars V1.2** : pelle, pioche et marteau ensemble dans la roue, main vide au centre, oxygène, eau et faim en barres comme la vie. Rien de neuf côté île que la fiche.

V26.5 (28/12, « ajoute y des features ») : **Premier jour sur Mars V1.1** : rover à conduire, labo enterré, jours suivants avec base gardée. Rien de neuf côté île que la fiche. Détail : `jeux/mars/LISEZMOI.md`.

V26.4 (28/12, « tu publieras dans le jeu, un nouveau portail ») : **3e mini-jeu, Premier jour sur Mars**, son portail dans la Citadelle.
- Une fiche `atelier/jeux/mars.js`, et le jeu fabriqué `atelier/mars/mars-pour-lobby.js` (par `python3 jeux/mars/build.py`, à relancer si un module commun, une bête ou `map-mars.js` change, avant `publier.sh`). Tout le reste : `jeux/mars/LISEZMOI.md`.
- Seul pour l'instant ; les bonus de l'île n'y comptent pas encore. `runjeux` et `runplace` comptent 3 jeux.
- Test : `tests/runmars.js`.

V26.3 (26/12, « Niveau 1 à 5, c'est bloqué » et « active ces packs ») : **menu DEV › Construire › « Niveau 1 à 6 » change vraiment l'île**, sur toutes ses îles d'essai (avant : un aperçu, sur l'île au maximum seulement).
- `palMettre(n)` (`lobby/paliers.js`). Monter : le Hall à n, puis comme « Évolution +1 » ; les autres bâtiments gardent leur niveau. Descendre : le village se resserre, les niveaux sont bornés à n, les décors hors de l'île vont dans l'inventaire, les collines de base sont refaites (ce qui était sculpté à la Pelle est perdu, d'où la copie).
- Avant une descente, la plus haute île est copiée (`ile5-retour-niveau`) : bouton rouge « Mon île d'avant » (`palRendre`), qui remet toute la sauvegarde de ce jour-là. L'aperçu `palVoir` ne sert plus qu'aux tests ; « Voir grandir » est retiré.
- **Les packs de nature sur toutes les îles d'essai** (`packsVoulu`), neuves et copiées comprises, et chez un pote en visite (remplace la règle V26.2). Mesuré sur une île neuve, dehors : ≈ +35 % de triangles, +30 % d'appels de dessin. « Essai des packs » les coupe, chacun sur son téléphone.
- Test : `tests/runniveau.js` (≈ 12 s).

V26.2 (26/12, « tester le jeu avec mon pote, une nouvelle île, faire les quêtes ») : **l'histoire à deux, sur une île d'essai**.
- Chez un pote, l'histoire n'avance plus jamais toute seule (`l7Mene`, gardé en tête de `qtAvance`) : parler, une braise ou une planche trouvée, un dragon, une expédition partent au chef (`l7Geste('parle')`, `l7Plus`), qui les compte. Avant, le pote prenait de l'avance et **ce qu'il versait à l'étape d'après était perdu**. Le chef doit avoir son île ouverte pour que ça avance.
- Test : `tests/rundeux.js` (chapitre 1 joué à deux, du début au Hall prêt à grandir, ≈ 10 s).

V26.1 (26/12, « quand mon pote est sur mon île, il me voit dans des montagnes alors qu'il n'y en a pas ») : **un pote en visite voit l'île d'essai du chef à l'identique** (`lobby/ile-vue.js`). Les vraies îles ne changent pas.
- Le chef seul publie `iles/<code>/six/sol` (3 s après un changement ; l'eau, 15 s au plus) : île à plat, creusé profond, sol peint, cascades, biomes, eau, sources, places et niveaux des chantiers. `solVu()` : ce nœud quand on est en visite, `null` ailleurs ; **tout nouveau relief ou décor de l'île d'essai doit y passer** (`solPack`, `solSig`, `solApplique`). Rien n'entre dans la sauvegarde du visiteur. Le chef doit avoir ouvert son île une fois en V26.1.
- Les chemins étaient gardés d'un ancien relief : leur clé (`PGC.cle`) compte l'île à plat, et `ilezSuite` les fait retracer. Reste connu : après un coup de Pelle, les chemins du chef ne se retracent qu'au rechargement, ceux du pote à son arrivée.
- Test : `tests/runilevue.js` (deux joueurs simulés, ≈ 10 s).

V26.0 (26/12, « son Samsung qui se plie, ça lui brûle la main » et « mon collègue ne voit pas l'animation de changement d'île ») :
- **60 images par seconde au plus**, sur l'île et dans les deux mini-jeux : `commun/cadence.js` (`CADENCE.trop(now)`, en tête de chaque `frame`, copies par `communs.sh`). Aucune limite avant : un écran à 120 Hz dessinait deux fois plus. À 90 Hz : 60 ; à 60 Hz : rien n'est sauté. Baisse de chaleur **supposée, jamais mesurée** sur le Samsung.
- **« L'île grandit sous tes yeux » sur toutes les îles** (`palGrandir`, `lobby/paliers.js`) : chez soi (`ilCheck`), en visite ou membre d'un crew quand le chef améliore son Hall (`islVisit`), et chez le chef quand un adjoint l'améliore (`crewHomeApply`). Hors grande île : même ciel, pas de nom de paysage, le décor (`PAY.root`) monte avec le sol. Changer d'île pendant l'animation l'arrête (`palMonteeFin`). Aucun champ réseau ni sauvegarde changé.
- Test : `tests/rungrandit.js` (6 s, l'horloge des images tenue par le test).

### Où retrouver un sujet plus ancien

Le texte complet est dans `docs/HISTORIQUE.md` (`grep -n "^V25.7" docs/HISTORIQUE.md`).

| Sujet | Versions |
|---|---|
| Fluidité, blocages, saccades, chaleur du téléphone | V25.9, V25.7, V22.9, V22.8, V22.7 (et V26.0 ci-dessus) |
| Nettoyages et réparations | V25.8, V22.3 |
| La roue (Marteau, Armes, L'île) | V25.6 |
| Menu DEV | V25.5, V25.4, V22.21, V22.12 |
| L'île vue de près (montagne, cascade, chemins) | V25.3 |
| Bâtiments des places, collisions | V25.2, V25.1, V22.23 à V22.26 |
| Sons et musique | V25.0, V24.9, V24.8, V22.6 |
| Le Livre : quêtes, « Bientôt », compagnons, expéditions, visites | V22.13 à V22.20, V22.22 |
| Le nouveau rendu de l'île d'essai | V22.27, V22.11, V22.10, V22.9, V22.6, V22.5 |
| Le village au niveau 6 (plan G) | V22.2, V22.1, V22.0, V21.9 à V21.6 |

## 1. Où ça vit

Le jeu est une seule page HTML servie par GitHub Pages : `index.html` à la racine du dépôt, **fabriqué** par `atelier/publier.sh` (ne jamais le modifier à la main). Le lobby est l'« Île céleste » : un village à bâtir, des bâtiments où l'on entre, des portails vers les trois mini-jeux. Les mini-jeux sont collés tels quels dans la page.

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

- **Une règle, un endroit.** Déblocages : `lobby/deblocage.js` (places = 1 + évolution pour héros et armes ; éléments = évolution ; prix par nombre possédé ; premier héros offert ; vieille sauvegarde = tout possédé, drapeaux `hwAll`, `hown`, `wown`, `ve2`, `elAll`). Éléments : `lobby/elements.js` (V16.2 : un élément s'achète pour un héros ou une arme, `save.hek` / `save.wek` ; `save.ma` = maîtrise 0 à 10, +3 % par niveau, or céleste, ne débloque rien ; `elH`, `wEl`). Barème des gains communs aux portails : `lobby/gains.js`. Ces deux fichiers sont assemblés juste après `interface/armes.js` (voir `ORDRE`).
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
3. Avant de publier : la série qui convient (§4), puis `./publier.sh` (fabrique `index.html` à la racine et la visionneuse `dessin/`), puis commit et push sur `main`, sans redemander (règle du 26/12).
4. **Numéro de version** : fichier `VERSION` (une ligne) ; `build.py` le met partout.
5. **Recoller un mini-jeu** : remplacer `ile/ile-pour-lobby.js` ou `dt/dt-pour-lobby.js` (et `dt/LOBBY.md`/`ile/LOBBY.md`) par la livraison du jeu, relancer la série complète ; si `runtables` dit qu'un chiffre a changé : relire les textes concernés, puis mettre la copie de `tables.js` à jour.
6. **Modèles communs** (héros, armes en main) : on ne modifie que l'original ; `outils/communs.sh` recopie, `outils/communs.sh --verifie` contrôle. Les portraits des héros (`gfx/heros-photos.js`) se refont par `python3 outils/herosphotos.py`.
7. **Après un retrait de code** : `python3 outils/noms.py` (zéro nom manquant hors `IleDesCinq` et `DernierToit`, zéro déclaration jamais lue), `python3 build.py && python3 outils/deadcode.py`. Pour prouver qu'un rangement ne change rien : garder `construit/all.js` d'avant puis `node outils/astcmp.js avant.js construit/all.js` ; `deadcode.py` signale aussi des fonctions que seuls les tests appellent (`palVoir`, `ileVie`, `pastListe`…) : les garder ; pour la géométrie : `node tests/geosig.js > /tmp/geo.txt` avant et après, puis `diff`.
8. Après une fusion de branches : `node --check` chaque fichier (des accolades ont déjà été perdues à la main).

## 4. Les tests

Deux séries (toutes depuis `atelier/`, `export NODE_PATH=/opt/npm-tools/node_modules`) :

- **`./vite.sh` — la rapide, ≈ 2 min.** À lancer après chaque changement. Syntaxe (`node --check`), mise en forme prettier, modèles communs identiques (`communs.sh --verifie`), commentaires qui avaleraient du code (`lintcom.py`), puis `runtables` (tables lues dans les jeux), `runarm` (arbres et sauvegarde), `runcamp` (campagne), `runpanneau` (panneaux de portail), `runroles` (rôles, voies, éléments des armes), `runguide`, `runath` (ATH au lobby : outils, sélecteur d'armes, visée, bandeau), `runtoit` (contrat avec Dernier Toit), `runile` (contrat avec L'Île des Cinq : bonus, paie, réglages, retour), `rundeblocage` (places, prix, vieilles sauvegardes), `rundevok` (mode dev caché, déverrouillé par 5 touches sur le numéro de version), puis seul `runmulti` (multi de base à deux téléphones simulés).
- **`./tout.sh` — la complète, ≈ 9 min.** Pour un gros chantier ou avant de publier un changement de bâtiment, de multi ou d'écran de jeu. Ajoute à la rapide : les bâtiments (`runhel`, `runmaison`, `runbatiments`…), `runarme` (l'arme en main), le multi (`runmq`, `runtoitm`, `runilem`, `runmulti`), puis seul `node ath/test.js` (l'ATH commun). Les tests des anciens bâtiments et `runlob` sont rangés dans `tests/anciens/`. `python3 qualite/tests.py complete` lance aussi tous les `run*.js` absents de `tout.sh`.
- `runmars` et `jeux/mars/tests/` ont besoin de `jeux/mars/construit/three.min.js` (three 0.128.0, pas dans le dépôt ; sans lui ils plantent) : `npm pack three@0.128.0`, puis en sortir `package/build/three.min.js`.
- `outils/un-test.sh <test>` lance un test et écrit une ligne avec sa durée ; le détail est dans `/tmp/tout-<test>.log`.
- Les tests des règles et de la partie de chaque mini-jeu vivent dans le dépôt du jeu (`jeux/ile/tests/`, `jeux/dt/tests/`), pas ici.
- Un test qui rate sous la charge : le relancer seul avant de conclure (voir §6). Autres outils de test : `tests/lobshot.js` (captures du lobby, `node tests/lobshot.js [préfixe] [scènes]`), `tests/geosig.js` (signature de la géométrie des modèles), `tests/mqbroker.js` (petit serveur MQTT local des tests multi).

## 5. Outils et fichiers à connaître

- `build.py` (assemble la page), `mktest.sh` (page + pages de test + `node --check`), `publier.sh` (page à la racine + visionneuse du dessinateur), `tout.sh` / `vite.sh` (séries), `outils/un-test.sh` (un test, une ligne, sa durée).
- `outils/mk3d.py` (page de test avec le moteur d'aperçu, et la liste des noms donnés aux tests par `__g()`), `lintcom.py` (un `//` en milieu de ligne avale le code qui suit : zéro ligne suspecte attendue), `noms.py`, `deadcode.py`, `astcmp.js`, `communs.sh`, `herosphotos.py`, `planche-heros.js` (planche de rendu d'un modèle de héros).
- Le **dessinateur** (`dessin/`) lit des modèles du jeu (`publier.sh` appelle `dessin/fabriquer.py`) ; on ne touche pas à `dessin/`. Un modèle de `dessin/modeles/` n'entre dans le jeu que sur demande de Frédéric.
- `docs/CONTRAT-MINI-JEU.md` : le contrat commun lobby / mini-jeux (copie dans le projet : `claude/mini-jeu-contrat-lobby.md`). `docs/REFONTE-ROLES-CONTRAT.md` (rôles et éléments : ce que le lobby donne aux jeux) et `docs/DEMANDE-PERCEE-ROLES.md` (consignes de branchement de Percée Céleste, qui n'est pas dans le dépôt : à garder). `docs/HISTORIQUE.md` : l'histoire.
- **`/opt/npm-tools` absent** (vu le 25/12 dans un conteneur neuf) : `mkdir -p /opt/npm-tools && cd /opt/npm-tools && npm init -y && npm install esbuild@0.28.2` (la version de `.github/workflows/qualite.yml`).
- **Blender sans écran** (25/12) : `python3 -m venv <dossier>` puis `pip install bpy` (5.3.1, Python 3.13, 428 Mo, processeur seul). Testé : une tour de 13 526 triangles exportée en GLB (1 Mo) et lue par `commun/glb.js` avec three r128. **Pas testé** : dans le jeu entier, sur iPhone. Export Draco / Meshopt indisponible.
- `commun/glb.js` ne lit ni squelettes ni animations : à ajouter avant tout personnage animé en GLB. **Meshy** (personnages) : conseillé, **jamais essayé**, pas de décision.

## 6. Pièges qui servent encore

- **Menu DEV** : une nouveauté apporte ses raccourcis de test **dans l'onglet qui va** (Aller, Avoir, Construire, Histoire, Temps, Technique), avec un nom de jeu, sans doublon ; jamais un nouvel onglet ni un nouveau « lot » ; les interrupteurs vont dans Technique. (Une ligne dans `ldevCat`, `lobby/dev.js`.)
- Les tests à plusieurs téléphones (`runmq`, `runmulti`, `runtoitm`, `runilem`) ratent parfois quand la machine est chargée (délais de réseau, appuis chronométrés) : les relancer **seuls** avant de conclure. Ne jamais lancer deux séries en même temps ; `ath/test.js` tourne seul, après les autres.
- Vingt pages chargées en même temps sur 2 processeurs dépassent les 30 s de chargement : les séries lancent quatre tests à la fois au plus.
- **Croquis d'un bâtiment** (25/12) : pas de dessin plat (refusé, impossible à imaginer dans le jeu) ; montrer la maquette 3D posée dans son île, dans une copie du jeu, et envoyer vite une première image (photos : 1 à 2 min en DPR 1, ≈ 3 min en DPR 2). `tests/finalshot.js` attend 32 places (`LM.sites`) ; le 25/12 il n'y en avait que 31 avant `lbDev('lb:ouvrir')`, et il restait bloqué.
- Les captures des tests vont dans `shots/` (non suivi). Un test qui lit l'écran lit désormais l'ATH commun (`#band .s` pour le bandeau, `#wheelL` pour l'étiquette d'action, le sélecteur d'armes) : les anciens ids (`#lTop`, `#lHot`, `#aLab`, `#sNet`…) n'existent plus.
- Le jeu recollé peut ne pas être au même ATH que le lobby : comparer boutons lobby / partie à 4 px près.
- L'Atelier des Claude (artifacts) n'est plus utilisé : plus de `publish_files`, de `FICHE.md`, de page à republier ; tout est sur GitHub.
- Frédéric joue sur iPhone, sans ordinateur, et n'aime pas le jargon : réponses courtes en français, résultat d'abord, dire franchement ce qui n'a pas été vérifié. Il dessine souvent en rouge sur une capture : dire ce qu'on y lit et poser une question courte sur le seul point douteux.
- **Jamais vérifié sur un vrai téléphone** : les gestes au doigt réel, le portrait tenu droit en vraie partie, le multi à deux vrais téléphones, le rendu avec le vrai three.js (les tests rendent avec `three-lite`).

## 7. Questions ouvertes (ne rien lancer sans l'accord de Grand Dieu tout-puissant)

- **Unity ou le jeu actuel** (25/12) : l'éditeur Unity ne tourne pas sur iPhone (Windows, macOS, Linux). Conseil donné, pas de réponse : garder three.js et étendre aux vraies îles le rendu de l'île d'essai (`rnIci`, `src/lobby/rendu.js`).
- Regrouper le dessin (étincelles en un lot, murs instanciés) : proposé en V8.0, pas de réponse.
- Récompenser le fait de bâtir en avant (or plus loin du cœur) : proposé en V7.9, pas de réponse.
- 20 vagues en mode normal (passer à 15 = `BALN.waves`) : s'il les trouve trop longues.
- Les bots n'utilisent pas le marchand ; les invités ne voient ni les bots ni le navire surprise.
- V16.4, à savoir : **jamais essayé contre le vrai Firebase** (pas de réseau dans l’environnement de Claude ; tests sur le faux serveur `tests/fauxnuage.js`). Un refus du jeton de renouvellement ne refait une inscription (nouvelle identité, crews perdus) que sur un vrai 400 ; tout le reste se réessaie. **Piège des tests** : Chromium vide parfois le stockage d’une page `file://` au rechargement ; `runnuage` et `runcrew` le voient (témoin) et le remettent ; c’est sans doute la cause du raté connu de `runmultiok` (« Saut auto : non » pas gardé).
- Les notes « à savoir » des versions V15.1 à V17.7 (contrats, modules, champs réseau) sont dans `docs/HISTORIQUE.md`, en tête : `grep -n "nomDeFonction" docs/HISTORIQUE.md`.
