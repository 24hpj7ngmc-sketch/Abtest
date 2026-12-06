# Le crew céleste : contrat entre les agents (master prod 1, 6/12/2026)

Commande : `claude/prompt-crew-celeste.md` (copie : `/home/claude/maquettes-crew/prompt-crew-celeste.md`, **à lire en entier**). Croquis validés : `/home/claude/maquettes-crew/sel2.html` (le sélecteur), `sel3.html` (« Devenir un crew céleste »). Modèle du palais : `/home/claude/maquettes-crew/cel-palais.js`.
Le contrat du crew d'avant fait foi pour tout ce qui ne change pas : `docs/CREW-CONTRAT.md` (l'agent « réseau » le met à jour à la fin).
Base commune : la branche `crew-celeste` (main V18.6 + ce fichier). Chaque agent travaille dans son worktree, commite (signé « master prod 1 »), **ne pousse rien**. Le master fusionne.

## Qui fait quoi
- **Agent « réseau » (A)** : `src/lobby/crew.js`, `src/lobby/multi.js`, `src/interface/multi.js`, `src/lobby/carte.js` (la page Multi), `src/lobby/ecran.js` (l'encart), un nouveau `src/lobby/selecteur.js` (+ `src/ORDRE`, CSS dans `src/page/style.css`, HTML dans `src/page/*.html` si besoin), `src/interface/progression.js` (champs de sauvegarde), `src/lobby/dev.js` (ses outils DEV), `docs/CREW-CONTRAT.md`, les tests réseau (`runcrew`, `runcrewpanne`, `runnuage`, `runmulti`, `runmultiok`, `runmq`) et un nouveau `tests/runceleste.js`. Parties A1 à A4 de la commande, plus ce qui est dit ci-dessous.
- **Agent « palais » (B)** : `gfx/models/cel-palais.js` (nouveau, d'après la maquette), `atelier/build.py` (`ORDER`), la Maison du village qui devient le palais (`src/lobby/village.js` et ce qui touche la Maison : `batiments.js`, `batpanneau.js` pour la Maison, `etat.js` si besoin), les apparts (intérieurs, escalier central praticable, `col`, `marche`, le nom à chaque porte, les objets `chez` et les portraits dans **son** appart, la visite « Appart de X »), le poids, `tests/runmaison.js` à adapter et un nouveau `tests/runpalais.js`. Partie B de la commande.
- **Partie C (décorer son appart)** : plus tard, après la fusion de A et B. Ni A ni B ne la font.
- **Le master** : le lexique (`commun/LEXIQUE.md` : crew céleste, invité, palais du crew, appart), les `NOTES.md`, `index.html` (`./publier.sh`), le garde-fou, les captures, la fiche.

## Ce que A donne à B (les étages)
- `palaisEtages()` (dans `crew.js`) → la liste des étages **du bas vers le haut** : `[{ u, nom, col, chef, moi }]`, au moins un.
  - Sur un crew céleste (le sien ou celui où l'on est) : un étage par membre (`CREW.membres` ; les invités n'en ont pas). **Le chef tout en haut** ; les autres du **dernier arrivé (en bas)** au premier arrivé (`depuis`).
  - Couleurs : `PALCOL = [0xffcf5a, 0x4aa8ff, 0x5ccf6a, 0xff7aa8, 0xb07cff, 0xff8a3a]` ; le chef `PALCOL[0]` (or), le 1er arrivé après lui `PALCOL[1]`, le 2e `PALCOL[2]`… (rang d'arrivée, stable quand un étage du dessous disparaît).
  - Île seule, île du joueur sans réseau, île d'un hôte en visite de salon : un seul étage, celui du propriétaire (`{ u: uid du chef ou '', nom, col: PALCOL[0], chef: true, moi }`).
  - DEV « Simuler 5 membres dans mon crew » : `CREW.simMembres` (tableau de `{ u, nom, depuis }`, posé par l'outil DEV de A, **lisible par les tests de B**) s'ajoute aux membres dans `palaisEtages()` seulement chez soi.
- `palaisMaj()` est **appelée par A** chaque fois que la liste des étages peut changer (membres reçus ou changés, arrivée sur une île, retour chez soi, île seule ↔ crew céleste, outil DEV). **B la définit** (dans `village.js` ou un nouveau `src/lobby/palais.js`) : elle redessine le palais si la liste a changé (nombre, ordre, noms, couleurs). Tant que B n'a pas fusionné, A la protège : `if (typeof palaisMaj === 'function') palaisMaj();`.
- `CREW.role` peut valoir `'invite'` (nouveau). `crewBatit()` devient vrai seulement pour `'chef'` et `'adjoint'` (A le change dans `src/lobby/base.js`). Un invité n'a pas d'étage.

## Ce que B donne à A et à C
- `MODELS['cel.palais']` (`ctx.lvl` = l'évolution de l'île, `ctx.n` = le nombre d'étages, `ctx.noms`/`ctx.cols` si B veut les passer) et le bâtiment `maison` du village dessiné avec ; **le niveau de la Maison = l'évolution de l'île** (plus d'amélioration à payer ; le bonus d'or du coffre suit l'évolution).
- `palaisAppart(u)` → l'appart du membre `u` sur l'île où l'on est, en coordonnées du monde : `{ y (le sol), x0, x1, z0, z1 (le rectangle où l'on marche, pièces comprises), pieces: [{ nom, x0, x1, z0, z1 }] }` ou `null` ; `palaisIci()` → l'uid de l'appart où se tient le joueur (ou `''`). Pour la partie C.
- Les Maisons de membres (`B.o`) ne sont plus dessinées ni posées : **A** arrête de les mettre dans le village (`crewIleMaisons`, `crewMaisonsRestore`, le panneau « Ma maison ») et fait la reprise (ci-dessous) ; **B** enlève ce qui reste côté village (`crewMaisonOpen` pour `B.o`, le nom « Maison de X »).

## Les données ajoutées sur le serveur (A ; une version d'avant les ignore)
```
/iles/<code>/
   celeste: 1 | 0        // 1 : crew céleste (on peut le rejoindre comme membre). Absent (îles d'avant) : crew céleste si ≥ 2 membres, sinon île seule.
   nom: "Les Dragons du Ciel"   // crew céleste : le nom choisi par le chef (modifiable) ; île seule : « Île de Fred » comme avant
   ouverte: true | false // ouverte aux invités (absent = fermée) ; seul le chef l'écrit
   ici/<uid>: { nom, t, r }      // qui est dessus : écrit en arrivant puis toutes les 60 s sur l'île où l'on est (r : 'chef'|'adjoint'|'membre'|'invite'), effacé en partant (au mieux) ; « y est » si t < 3 min
   rendu/<uid>: { or, az, mb, t }  // retour en île seule : la part de la caisse de ce membre (au prorata de ses dons), prise par son téléphone puis effacée
/joueurs/<uid>/  (inchangé)
```
- Sauvegarde (à ajouter au chargeur de `src/interface/progression.js`, **sinon le champ est perdu au rechargement**) : `save.invites` = `[{ c, n }]` (les îles où l'on est venu en invité, gardées jusqu'à ce qu'on les enlève) ; ce dont A a besoin en plus (ex. `save.selVu` : code → heure de la dernière visite, pour « Depuis hier »). Les images des cartes : `localStorage['ile5-selimg']` (code → petite image jpeg), pas dans la sauvegarde.
- Îles d'avant : une île d'au moins 2 membres sans `celeste` est un crew céleste (son nom gardé) ; le chef écrit `celeste: 1` la première fois qu'il la charge. Une île d'un seul joueur est une île seule.
- Les Maisons de membres d'avant (`maisons/<uid>`) : le téléphone du membre qui voit la sienne lui rend l'or qu'il y a mis (prix de pose + améliorations jusqu'à son niveau), une seule fois, puis l'efface ; elle devient son étage.

## Ce qui ne change pas (rappels)
- Une seule sauvegarde, compatible ; rien de perdu sur une île qui existe ; un téléphone resté en V18.6 ne doit pas casser une île (il continue d'écrire `maisons/<uid>`, `ile` : on l'ignore ou on le reprend sans planter).
- À soi partout : héros, armes, éléments, or, éclats, butin, réglages. Qui bâtit, la caisse qui paie d'abord, les 20 % (pas pour un invité), Cotiser (pas pour un invité), les limites (6 membres, 3 autres îles), « Pendant ton absence ».
- Les mini-jeux et leur multi, les portails, la Citadelle, les géants, l'Atelier, les chantiers. L'ATH, le numéro de version, le bouton DEV.
- Pages de test : le sélecteur ne s'ouvre pas tout seul quand `window.__nosel` est vrai ; `outils/mk3d.py` le pose à vrai si rien n'est défini (comme `__nuage`), pour ne pas casser les séries d'avant. Les tests du sélecteur posent `__nosel = false`.

## Règles de travail
- Env : `export NODE_PATH=/opt/npm-tools/node_modules PATH=/opt/node22/bin:$PATH` ; `cd atelier && ./mktest.sh` (pages de test `construit/test.html`, `test3d.html`) ; `prettier --write` sur ce que tu touches (le garde-fou vérifie la mise en forme) ; noms exposés aux tests par `outils/g-<toi>.txt` (un nom par ligne, voir `outils/mk3d.py`).
- Un champ de sauvegarde nouveau : **dans le chargeur de `progression.js`**, et vérifié par un rechargement dans ton test.
- Mots du jeu : `commun/LEXIQUE.md`, `python3 outils/lexique.py` doit dire 0.
- Tests : 3 min au plus par série ; sur le faux serveur (`tests/fauxnuage.js`) et le faux relais (`tests/mqbroker.js`).
- Commits signés `git -c user.name="master prod 1" -c user.email=noreply@anthropic.com commit`, message en français, avec « master prod 1 » dans le corps. **Pas de push.**
