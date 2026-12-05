# Contrat du chantier « ressources » (construire, version fun) — master prod 6, 5/12/2026

Commande : `claude/prompt-ressources.md` (projet Jv) ; modèles validés : `claude/prompt-ressources-maquettes.md` (déjà copiés tels quels dans `gfx/models/atelier-batisseurs.js` et `gfx/models/carriere.js`, ajoutés à `ORDER` de `build.py`).
Quatre chantiers en parallèle (dragons, carrières, atelier, chantiers) partent du **socle** (le premier commit de la branche `ressources`). Chacun travaille surtout dans SON fichier ; dans un fichier partagé, il ajoute le moins possible, à l'endroit indiqué ci-dessous.

## 1. Le socle (fait, ne pas réécrire)
- `src/lobby/materiaux.js` :
  - `MAT` (`or`, `az` = Alzium, `mb` = Marbrufle : nom et couleur), `MATK = ['az', 'mb']`, `save.az`, `save.mb` (entiers ≥ 0 ; vieille sauvegarde : 0).
  - **Barème `BAR`** (le seul endroit des chiffres) : `BAR.or/az/mb/min[l]` = prix et chrono (minutes) pour ATTEINDRE le niveau `l` (1 = bâtir) ; `BAR.atelier` (−5 % de chrono par niveau d'Atelier) ; `BAR.dragon` (Alzium par couleur : `vert`, `bleu`, `violet`, `dore`) et `BAR.chance` ; `BAR.carr[l]` (Marbrufle par heure d'une Carrière de niveau l), `BAR.carrier` (+25 % par carrier), `BAR.carrCap` (plafond = 4 h) ; `BAR.acc` (prix de −10 min × niveau visé) ; `BAR.batisseurs(lvMairie)` (2, +1 par niveau de Mairie au-dessus du 1er).
  - `matPrixNiv(k, l)` → `{ or, az, mb }` (un décor : `{ az: C.c }`) ; `matChrono(k, l)` → ms (un décor : 0).
  - `matStock(m)` (`'or' | 'az' | 'mb'` : l'île où l'on est ; crew d'au moins 2 membres = caisse + son stock) ; `matManque(p)`, `matPourquoi(p)` (« Il manque 48 Alzium », vide = on peut), `matPeut(p)`.
  - `matPayer(p, quoi)` → `true` / `false` (rien pris s'il manque ; gratuit en mode dev) ; `matRendre(p, quoi)` ; **`matGagner({ az, mb }, de)`** (crédite la caisse d'une île de crew d'au moins 2, sinon soi ; puis `gainsVol({ de, az, mb })`) ; `matVerse()` (stock perso → caisse chez soi quand le crew passe à 2).
  - `matPrixHTML(p, { stock })` (les trois prix côte à côte, celui qui manque en rouge, classes `.mat-prix`, `.mat-p`, `.manque`) ; `matIcone(m)` ; `matSep(n)` (1 380).
  - `catReste(k)` : combien on peut encore en bâtir (unique : 0 / 1 ; Carrière : `CAT.carriere.nb()` = l'évolution, moins celles posées).
  - L'encart de l'île montre « Alzium » et « Marbrufle » avec leurs icônes (`lobby/ecran.js`).
- `CAT.atelier` (`act: 'atelier'`, unique, `mx: 5`, `fix: 1`, `r: 6.2`) et `CAT.carriere` (`act: 'carriere'`, PAS unique, `nb()`, `mx: 5`, `fix: 1`, `r: 5.2`) dans `lobby/village.js` ; `TPLOT.atelier = 8`, `TPLOT.carriere = 9` ; `BPN.atelier`, `BPN.carriere` (noms du panneau) ; Carrière et Atelier ne retiennent pas l'évolution du Hall (`upEtat`).
- **Crew** (`lobby/crew.js`) : `CREW.az`, `CREW.mb` = la caisse en matériaux ; `crewDonMat(m, n)` (cumul dans `iles/<code>/dmat/<uid> = { az, mb }`) ; `crewSpendMat(m, n, quoi)` (même file que l'or : champs facultatifs `az`, `mb` dans `iles/<code>/depenses/<id>` ; une version d'avant les ignore).
- **Crochets déjà posés** (gardés par `typeof`) : `lobby/boucle.js` appelle `chanTick(dt, now)`, `carrTick(dt, now)`, `bebTick(dt, now)` à chaque image du lobby (après `pastTick`) ; `lobby/outils.js` (`lobAct`, Action sans outil) appelle `atelierAction(N)` pour `N.k === 'atelier' | 'maquette'` et `carriereAction(N)` pour `N.k === 'carriere'`.
- **Fichiers vides déjà dans `src/ORDRE`** (juste après `lobby/pastilles.js`, donc après `batpanneau.js`, `metiers.js`, `combat.js`, `dragon.js`) : `lobby/chantiers.js`, `lobby/atelier.js`, `lobby/ciel.js`, `lobby/carrieres.js`, `lobby/bebes.js`. **Ne pas toucher `ORDRE`.**
- **`__g()` des tests** : chaque chantier liste ses noms dans SON fichier `outils/g-<chantier>.txt` (un nom par ligne, ou `cle:()=>expr` ; `#` = commentaire), lu par `outils/mk3d.py`. **Ne pas toucher la grande ligne de `mk3d.py`.**
- DEV : « +500 Alzium et +500 Marbrufle » (`lobby/dev.js`, `data-a="mat"`).
- Lexique : Alzium, Marbrufle, Atelier des bâtisseurs, bâtisseur, carrier, chantier (`commun/LEXIQUE.md`).

## 2. Les quatre chantiers et ce qu'ils se donnent
### Dragons (`lobby/bebes.js`, modèle allégé dans un nouveau `gfx/models/bebe.js` ajouté à la fin de `ORDER` de `build.py`)
- Donne : `bebTick(dt, now)`, `BEB` (l'état), la **vie sur l'île** (`ileVie()` → `{ hp, max }`, `ileVieTouche(n, de)`), le retour à la Maison à zéro, l'extension de `gainsVol` à `az` et `mb` (pièces qui volent jusqu'aux lignes de l'encart), les points de couleur sur la mini-carte, `bebVenir()` (DEV « Faire venir une bande de bébés dragons »).
- Utilise : `matGagner({ az }, point)`, `BAR.dragon`, `BAR.chance`, le combat du lobby (`cbRay`, `cbTouche`, etc.).

### Carrières (`lobby/carrieres.js`)
- Donne : `carriereAction(N)`, `carrTick(dt, now)`, `BATD.carriere` (Carriers, Récolte, Améliorer), le métier `carrier` (dans `METIERS`), la récolte (bulle ✓ « +180 Marbrufle », `matGagner({ mb }, B)`), la ligne de « Pendant ton absence » « Ta Carrière a récolté 180 Marbrufle », `carrStock(B)` (ce qui attend dans une Carrière).
- Utilise : `BAR.carr`, `BAR.carrier`, `BAR.carrCap`, `CAT.carriere.nb()`, `catReste`.

### Atelier (`lobby/atelier.js`, `lobby/ciel.js`)
- Donne : `atelierAction(N)`, `BATD.atelier` (Bâtiments ›, Décors ›, Chantiers ›, Améliorer), l'intérieur et les maquettes, **`cielPoser(k, o)`** (la vue du ciel : `o = { B (un bâtiment à déplacer), quand(x, z, ry), annule() }`), le Marteau qui ne fait plus que déplacer et ranger, l'île neuve (Hall, Carrière, Atelier, Mairie, Sanctuaire), `atelierInstall()` (posé une fois sur une île d'avant), les étapes du Guide.
- Bâtir = carte → `cielPoser` → ✓ : `matPayer(matPrixNiv(k, 1), nom)` puis `vilPlace(k, x, z, ry)` (qui ne fait plus payer : c'est l'appelant) puis **`chanLancer(B, 1)`** (chantiers). Un décor : `matPayer({ az })`, posé tout de suite (ni chrono ni bâtisseur) ; ranger un décor rend son Alzium (`B.az`), un vieux décor rend son or (`B.c`).
- Utilise : `chanLancer`, `chanLibres()`, **`chanPage()`** (le corps de la page « Chantiers » : un élément DOM) et `chanEnCours(B)`.

### Chantiers (`lobby/chantiers.js`)
- Donne : **`chanLancer(B, l)`** → `true` / `false` (pas de bâtisseur libre ; le prix est déjà payé par l'appelant pour bâtir, mais c'est `upFaire` qui paie pour améliorer) ; `chanLibres()` ; `chanEnCours(B)` → `{ l, d, f }` ou null ; `chanTick(dt, now)` (fin → `B.l`, `vilRe`, « Bâti ! », journal, `crewEvo` pour le Hall…) ; l'échafaudage et les bâtisseurs qui tapent ; l'étiquette « Taverne · en chantier · ⏱ 2 h 14 · Accélérer › » ; **la page Accélérer** (−10 min, −1 h, Finir maintenant ; chacun ses trois prix ; autant de fois qu'on veut ; tout le monde sur une île de crew) ; `chanPage()` ; `upEtat` / `upFaire` / la page Améliorer passent aux trois prix, au chrono et au bâtisseur libre (la pastille ↑ suit `upWhy`) ; « Ton chantier de la Taverne est fini » dans « Pendant ton absence » ; DEV « Finir tous les chantiers ».
- **Sauvegarde et crew** : sur le bâtiment, `B.ch = { l (niveau visé), d (début, ms), f (fin, ms) }` ; dans le paquet de l'île (`islPack`, `crewPackNow`, `islParse`), entrée `[t, x, z, r, l, el, f, lvise, d]` (champs 6-8 facultatifs : une version d'avant les ignore). Un bâtiment neuf en chantier a `B.l = 1` et `B.ch.n = 1`.

## 3. Règles pour tous
- Travailler dans son worktree, sur sa branche ; **ne jamais pousser** ; commit à la fin (message clair).
- Ne pas toucher : `src/ORDRE`, la grande ligne de `outils/mk3d.py`, `NOTES.md`, `src/LISEZMOI.md`, les jeux (`jeux/`, `atelier/ile/`, `atelier/dt/`), `ath/ath.js` et les modules `commun/` (sauf nécessité : le dire).
- `dev.js` : le bouton de chacun s'ajoute **après une ligne différente** (dragons : après `B('hv', 'Remplir les récoltes') +` ; chantiers : après `B('bmax', 'Bâtiments au max') +`), son `else if` **avant** une ligne différente (dragons : avant `} else if (a === 'ren') {` ; chantiers : avant `} else if (a === 'bmax') {`).
- Textes visibles : le lexique (`commun/LEXIQUE.md`) ; `python3 atelier/outils/lexique.py` (depuis la racine) doit dire 0.
- Sauvegarde : un nouveau champ se lit prudemment (vieille sauvegarde = rien) ; le crew : un téléphone d'avant ignore les nouveaux champs sans planter.
- `prettier --write` sur ses fichiers (`/opt/node22/bin`), `./mktest.sh`, son test `tests/run<chantier>.js` (une minute au plus) et ses captures `SHOT=1` dans `shots/res-*.png`.
