# Chantier « jeux » : la liste commune des mini-jeux (une fiche par jeu) et la place des portails

Commande : `claude/prompt-jeux.md` (projet Claude), validée par Frédéric. Branche `jeux`, partie de `main` (V17.7). Deux morceaux fabriqués en parallèle (F : les fiches ; P : la place), puis fusionnés.

## Le but
Ajouter un mini-jeu = **remplir une seule fiche**, et l'île suit toute seule : le portail sur la place et son nom, le menu du portail (titre, version, petite phrase, page Partie, page « ? »), l'écran de chargement, la paie, l'écran de fin (stats, boutons), les défis de la Taverne, la grande carte, les pastilles, le multi (présence, « Rejoindre »), la boucle (pause du lobby pendant la partie).
**Ce que voit le joueur aujourd'hui pour L'Île des Cinq et Dernier Toit ne change pas** (même portail, même menu, mêmes gains, même écran de fin), à part la place des portails et les défis (voir plus bas). Formats inchangés : messages lobby ↔ jeux, présence et réseau du multi, sauvegardes (`save.stage`, `save.ars`, `save.toit`, `save.camp`, `save.rec`, `save.q`, `save.pv`…) : une version d'avant doit encore marcher.

## 1. La fiche d'un jeu : `atelier/jeux/<id>.js` (un fichier par jeu)
Un simple script, **hors de la fonction qui enferme le lobby**, collé par `build.py` dans son propre `<script>` avant le script du lobby (comme les jeux collés). Il ne fait que ceci :
```js
(window.JEUX_FICHES = window.JEUX_FICHES || []).push({ id: 'ile', … });
```
`build.py` colle **toutes** les fiches de `atelier/jeux/*.js` (ordre alphabétique ; l'ordre sur la place vient du champ `ordre`), puis, pour chaque fiche, le fichier collé qu'elle nomme (`fichier`). Plus de ligne propre à L'Île ou à Dernier Toit dans `build.py`. Les tests peuvent ajouter une fiche avant le chargement (`page.addInitScript`) : c'est ainsi que vit le jeu d'essai (§5).

Champs (tous lus avec prudence par `src/lobby/jeux.js` ; un champ absent prend la valeur par défaut) :
| Champ | Exemple (L'Île) | Sert à |
|---|---|---|
| `id` | `'ile'` | identifiant (sauvegardes, `save.ars[id]`, `WT[w].games`, défis) |
| `ordre` | `1` | place sur la place des portails, de gauche à droite vue de face |
| `nom` | `"L'Île des Cinq"` | menu, carte, chargement, annonces ; l'étiquette du portail est `nom` en capitales |
| `court` | `'Île'` | arbres des armes, étiquettes courtes |
| `mot` | `'île'` | dans les défis communs : « Gagne une partie (île ou toit) » |
| `genre` | `'Tower defense'` | la petite ligne sous le nom, sur le portail |
| `phrase` | `"Défends le cœur de l'île pendant 20 vagues."` | sous le titre du menu du portail |
| `couleur` | `'#5fc6e8'` (bleu eau) | la couleur du jeu (marques, carte ; pas de changement visible pour L'Île et Dernier Toit) |
| `image` | `''` | l'image du portail (vide = le disque violet d'aujourd'hui) |
| `objet` | `'IleDesCinq'` | la variable globale du fichier collé (`window[objet]` : `ouvrir`, `fermer`, `ouvert`, `version`, `accepte`, `paie`, `pairs`) |
| `fichier` | `'ile/ile-pour-lobby.js'` | le fichier collé (lu par `build.py`) ; absent = rien à coller (jeu d'essai) |
| `version` | — | **jamais écrite** : lue dans `window[objet].version` |
| `etat` | `'play'` | la présence `st` pendant la partie (L'Île : `'play'`, Dernier Toit : `'toit'`, gardés pour les versions d'avant ; un nouveau jeu : son `id`) |
| `enPartie` | `'en partie'` | « Léa est en partie · Rejoindre » (Dernier Toit : `'sur le toit'`) |
| `menu` | `{ el: 'start', ids: { jouer: 'sGo', fermer: 'sBack', aide: 'sAide' } }` | le conteneur du menu et ses boutons (les tests s'y tiennent) ; absent = créé tout seul : `#pt-<id>`, `<id>Go`, `<id>Back`, `<id>Aide` |
| `modes` | `[{ id, nom, sous }]` | ce que montre la page Partie d'un jeu sans page propre (cartes au choix, `save.jm[id]`) ; L'Île et Dernier Toit la décrivent aussi (doc) mais gardent leur page |
| `unite` | `{ nom: 'vague', pluriel: 'vagues', max: 20 }` | prorata des gains (`joue`), bornes de la paie générique, `tard` de l'écran de fin |
| `stats` | `[{ cle: 'vagues', nom: 'Vagues tenues' }, …]` | les 2-3 stats propres au jeu (onglet Stats) ; envoyées au jeu dans `opts.fiche` |
| `gains` | `{ k: 'niveau' }` ou `{}` | le barème : la paie générique = `payOut(héros, unités, boss, victoire, k, part)` avec `GAINS` ; `k` = multiplicateur du niveau choisi (PAYK) s'il y a des niveaux |
| `rejouer` | `false` | « Rejouer » sur l'écran de fin ou non |
| `boutons` | `["Retour sur l'île"]` | les boutons de l'écran de fin (doc + `opts.fiche`) |
| `regles` | 3 ou 4 chaînes (avec `<b>`) ; 4 au plus depuis le ménage du 09/12 (la règle des effets) | la page « ? » |
| `astuce` | `'…'` | l'écran de chargement (si le jeu n'a pas d'astuce propre) |
| `defis` | `[{ cle, n, g, texte, compte, si }]` | 0 à 2 défis propres au jeu (§4) |
| `armes` | absent ou `'toutes'` | les armes du jeu : `WT[w].games` (aujourd'hui `['ile','toit']`) ; `'toutes'` = toutes les armes |
| `code` | `'src/lobby/ile.js'` | où est ce qui reste propre au jeu (doc) |
| `guide` | (L'Île, Dernier Toit) | le texte du Guide pour ce jeu (absent = `phrase`) |

## 2. Le côté lobby (morceau F) : `src/lobby/jeux.js`
- Dans `src/ORDRE`, **avant `lobby/terrain.js`** : lit `window.JEUX_FICHES`, garde les fiches valides (id `[a-z][a-z0-9]{1,11}`, unique ; `nom` texte ; le reste borné), triées par `ordre`, dans `JEUX` ; **`LGAMES` est fabriqué ici** (retiré de `terrain.js`) : `{ id, n: nom en capitales, t: nom, tag: court, d: genre, x, z, ry, open: true, f: fiche }` (x, z, ry posés par la place, §3). `jeuF(id)` rend la fiche, `jeuJ(id)` l'objet du jeu (la variable globale nommée par `objet`, lue au niveau global : `IleDesCinq` et `DernierToit` sont des `const` de script, pas des propriétés de `window` ; ou null), `jeuOuvert()` l'id du jeu ouvert (ou '').
- **Le code propre d'un jeu** s'enregistre depuis son fichier du lobby : `jeuCode('ile', { go, partie, pagePartie, aidePlus, charge, nouveau, … })` (dans `ile.js`, `toit.js`). Un jeu sans code propre prend tout le générique. Liste des crochets à fixer par F, documentée dans `jeux.js`.
- Générique (pour le jeu d'essai et les suivants) : ouvrir (`mjDepart`, `opts` communs : héros, éléments, armes, `arsenal`, réglages sous les deux formes, `dev`, `devOk`, `multi`, `mode`, `niveau`, `fiche: { id, nom, unite, stats, rejouer, boutons }`), `pret`, `fin` (paie bornée par `unite.max`, `mjJoue`, `payOut`, `mjCumul`, record `save.rec[id]`, défis, `hvGrow`, `mjLignes`, `mjPaie` ; `dev` = rien de compté), `retour` (`mjReprise`, annonce « De retour sur ton île »), `reglages`, issue de secours (`mjSos`), facteur du multi (`pairs`) et la boucle (`interface/boucle.js` : un jeu ouvert = pause du lobby + son facteur, quel qu'il soit ; `__dtPause` / `__ilePause` gardés).
- À rendre générique (aujourd'hui écrits à la main) : `PTJ` (portail.js), `ptDesc`, `ptVer`, `ptOuvert`, `ptPartie`, `ptAide`, `ptCharge`, `portailOpen`, `LPAN` (etat.js), `lobSpawn` (retour devant le bon portail), `outils.js` (toucher un portail), `multi.js` (`st` de la présence, « X est en partie / sur le toit »), `ecran.js` (`lobGrp`), `pastilles.js` (nouveau niveau d'un jeu : crochet `nouveau`, clé de `save.pv` gardée : `camp` pour L'Île, `toit`), `gainsvol.js`, `carte.js` (dev des jeux ouverts), `absence.js`, `yaller.js`, `armes.js` (`armsOf`, `gameN`, `#start` / `#toitV` cachés), `guide.js` (textes des portails à partir des fiches : avec 2 jeux et la place à sa place d'origine, **le même texte qu'aujourd'hui**), `taverne.js` (§4), `progression.js` (`save.ars` : toutes les clés ; `save.jm` nouveau).
- **Ce qui reste propre à L'Île et Dernier Toit** (à garder dans `ile.js`, `toit.js`, `portail.js`) : les bonus emportés (`ileOpts`, `toitBonus`), les règles de paie (vagues, campagne et prime ; jours, hordes `DAYZ`, niveaux et prime), le butin, les pages Partie (campagne ; niveaux avec reprise), l'astuce de chargement de la campagne, la boucle des faiblesses et le tutoriel du « ? », l'ancien écran de retour `#end` (Dernier Toit d'avant). Le nom des fonctions utilisées par les tests reste : `ileGo`, `toitGo`, `toitOpen`, `portailOpen`, `ptCharge`, `ileFin`, `toitFin`, `getIR`, `getTR`, `PTJ` (s'il est lu).

## 3. La place des portails (morceau P)
- **Une seule place**, là dès le début, portant tous les portails (un par fiche). **Elle se déplace d'un seul bloc, comme un bâtiment** (Marteau, par le chef et les adjoints sur une île de crew ; seul sur son île), tous ses portails avec elle ; on ne déplace pas un portail seul. Sa position est gardée dans la sauvegarde et, sur une île de crew, partagée comme le village. Une version d'avant qui lit l'île ne doit pas planter (un type inconnu est ignoré par `islParse`) ; si la place manque (île écrite par une version d'avant), elle revient à sa place d'origine.
- **Vieille sauvegarde** : la place est posée une fois là où sont les portails aujourd'hui (centre (0, −46), face au sud), sans rien écraser.
- **Disposition** : les portails côte à côte, 15,2 m entre deux, centrés sur la place, dans l'ordre des fiches ; avec 2 jeux et la place à sa place d'origine : **(−7,6 ; −46) et (7,6 ; −46), exactement comme aujourd'hui** (même `ry` : `atan2(−x_local × 0,35, 8)` + l'angle de la place). La place grandit avec le nombre de portails.
- Tout ce qui évite les portails suit la place quand elle bouge : sol aplani et dallé (`TFIX`, `terraBase`, couleur `TC.pad`), chemins (`roadPlan` : le nœud `gate`, aujourd'hui `PZ`), arbres et décors (`paysage*.js`), « Trop près des portails » (`village.js`), obstacles (`LOBS`), le réveil devant le portail (`lobSpawn`), la grande carte, « Y aller », le Guide.
- **Ce qui a été fait** (agent P) : la place est gardée à part, `save.place = { x, z, r }` (pas une entrée de `save.vil` : elle n'est ainsi ni rangée, ni vendue, ni comptée dans l'évolution, le renom, les pastilles…) ; seul le cran du Marteau passe par `CAT.place` (sans modèle). Paquet de l'île (crew, visite) : une entrée `['place', x, z, r, 1, '']` ajoutée **seulement si la place a bougé** (une île jamais touchée garde le même paquet) ; `islParse` la lit à part, une version d'avant l'ignore. Marteau sur un portail → « Déplacer la place des portails », viser, Poser (« Tourner » marche) ; refus « Trop près du bord », « Dans l'eau », « Pas la place ». Test : `tests/runplace.js`.
- Fonctions offertes à F : `placeMettre()` (pose `x`, `z`, `ry` de chaque entrée de `LGAMES` d'après la place ; appelée avant de dessiner les portails, et après chaque déplacement), `placeCentre()` → `{ x, z, r }`.

## 4. Les défis de la Taverne
- **Communs à tous les jeux** (dans `taverne.js`) : `win` « Gagne N parties (île ou toit) » (le « (île ou toit) » fait des `mot` des fiches), `hero` « Termine N parties avec X », et **nouveau `tues` « Élimine N ennemis (île ou toit) »** (n 150 / 500 / 1 500, or 80 / 130 / 200) qui compte les ennemis tués dans tous les jeux.
- **Propres au jeu**, dans sa fiche (0 à 2) : L'Île `waves` (« Repousse N vagues sur l'île ») et `hard` (« Gagne une partie en Difficile sur l'île ») ; Dernier Toit `jours` (« Tiens N jours sur le toit ») et `secours` (« Sois secouru sur le toit »). Mêmes chiffres et textes qu'aujourd'hui. `compte` : `'units'` | `'kills'` | `'days'` | `'boss'` | `'obj'` | `'win'` ; `si` : une condition de plus (`'hard'`).
- `kills`, `boss`, `obj` (L'Île) et `zomb` (Dernier Toit) ne sont plus tirés, **mais un défi en cours de ce type dans une sauvegarde avance et se réclame comme avant**.

## 5. Le jeu d'essai (tests seulement, jamais publié)
`atelier/tests/jeu-essai/` : `fiche.js` (id `essai`, `etat` `'essai'`, `armes: 'toutes'`, un mode, `unite` « manche »), `essai-pour-lobby.js` (variable `JeuEssai` : `ouvrir` crée un cadre dont la page reçoit les options, envoie `pret`, puis `fin` avec `victoire`, `unites`, `tues` ; à `paie(lignes)`, l'écran de fin commun `FIN` (copie lue de `commun/fin.js` par le test) affiche les gains ; « Retour sur l'île » → `retour`). Le test `tests/runjeux.js` les ajoute par `addInitScript` : **un portail apparaît sur la place, son menu s'ouvre (nom, phrase, version), JOUER, chargement, pret, fin, paie, écran de fin, retour devant le portail, aucune erreur**, sans une ligne de l'île qui le nomme.

## 6. Qui touche quoi
- **F** : `atelier/jeux/*.js`, `src/lobby/jeux.js` (nouveau), `build.py`, `src/ORDRE`, `ile.js`, `toit.js`, `toit-multi.js`, `portail.js`, `mini-jeu.js`, `etat.js`, `outils.js`, `multi.js`, `ecran.js`, `pastilles.js`, `gainsvol.js`, `carte.js` (dev des jeux), `absence.js`, `yaller.js` (test « jeu ouvert »), `guide.js`, `taverne.js`, `interface/armes.js`, `interface/progression.js`, `interface/boucle.js`, `terrain.js` (**seulement** retirer le littéral `LGAMES`), `tests/jeu-essai/`, `tests/runjeux.js`, tests touchés.
- **P** : `portails.js`, `chemins.js`, `terrain.js` (le reste), `village.js`, `paysage*.js`, `sanctuaire.js` si besoin, `crew.js` / `multi.js` (`islParse`) **seulement** pour la place, `evolution.js` (la place n'est ni améliorable, ni comptée dans l'évolution ni le renom), `carte.js` (dessin de la place, s'il en faut un), `tests/runplace.js`.
- Les deux : `outils/mk3d.py` (noms ajoutés à `__g`), `NOTES.md` (« Prochaine version »), `src/LISEZMOI.md` : je fusionne.
- Aucun : `jeux/` (les jeux eux-mêmes ne changent pas), `ath/`, `commun/` (sauf `SQUELETTE.md`, que j'écris), `dessin/`.
