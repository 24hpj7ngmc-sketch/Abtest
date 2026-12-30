# COMMANDE_ROULETTE_ILE : la main au centre, et « L'île » en un seul geste

> Images citées ici : retirées du dépôt le 30/12 pour l'alléger. Pour les revoir : `git show 1edeb54:<chemin de l'image> > image.png`.

De : master créa (21/12). Pour : master prod. Base : `main` V25.5. Version visée : V25.6.
Validé par Grand Dieu tout-puissant sur croquis (appelle-le ainsi). Il est sur iPhone et lit peu : réponds court, avec des images avant/après fléchées, envoyées à la fin.
Économie : voir `CLAUDE.md` (la qualité passe avant).

Croquis (branche `claude/keen-planck-qufwtn`) : `git fetch origin claude/keen-planck-qufwtn && git checkout FETCH_HEAD -- claude/roulette-ile claude/COMMANDE_ROULETTE_ILE.md`
- `1-roulette.jpg` : la roulette, aujourd'hui → proposition
- `2-un-seul-geste.jpg` : le rond qui se remplit
- `3-l-ile.jpg` : l'île aujourd'hui, à plat, à zéro (rendus du vrai jeu)

## Pourquoi

Il veut vider l'île et la mettre à plat depuis la roulette. Lâcher deux fois sur la même case est pénible au pouce. Et dans le code :
- « Tout vider » (Pelle) ne vide que l'eau (`eauVider`). Rien dans la roulette ne range les bâtiments.
- « Tout à plat » (`packsRelief('plat')`) ne remet à zéro que `TH`, le relief du joueur. Le relief de l'île elle-même (`MH0`, fait par `terraBase` : montagne, colline, vallées, lac) reste.
- « Tout ranger » (`vilClear`) oublie les bâtiments des places (`save.l3.b`), comme `essaiMax` avant la V25.4, et ne s'annule pas.

## Fichiers à ouvrir

`atelier/commun/roue.js`, `atelier/commun/charte.js` (`OUTILS`), et dans `atelier/src/lobby/` : `roue.js`, `packs.js` (`packsRelief`), `pelle.js` (`pelleGarde`, `pelleAnnuler`), `construire.js` (`consAnnuler`), `village.js` (`vilClear`), `portails.js` (`terraBase`), `chemins.js` (`terraPlan`, `mountSet`), `ile-pres.js` (`ipVoulu`, `ipTerrain`), `eau.js` (`eauLac`, `eauVider`), `essais.js` (`toutAuMax`, le modèle pour les places), `../interface/progression.js` (relecture de la sauvegarde). Tests : `atelier/tests/runroue.js`, `runcharte.js`, `runpelle.js`, `runeau.js`.

## Lot A : la main au centre

1. La part du haut s'appelle **« Armes »**, avec une icône d'arme (une épée sur le croquis). Son arc d'armes ne change pas. Lâcher sur la part elle-même : la dernière arme tenue (`tWeap`).
2. **Le centre est la main** : roulette ouverte, doigt resté au milieu, on lâche → main vide (`lobTool('main')`). Tant que rien n'est visé, le centre montre la main et le mot « Main », la fiche dit « Main vide ».
3. L'appui court ne change pas (l'arme revient, puis l'arme suivante). Un `pointercancel` ne choisit rien.
4. `commun/roue.js` est un module commun : passe par une option (par exemple `centre`), et sans elle, lâcher au centre ne fait rien, comme avant.

## Lot B : la part « L'île »

Une 7e part, rouge de la charte (`C.rouge`), à gauche d'« Armes ». Les parts se répartissent déjà d'après `OUT.length` ; le dégradé du bouton « LA ROUE » (`.rr-bouton`, six couleurs écrites en dur) est à passer à sept.

| Case | Effet |
|---|---|
| Sans bâtiments | range les bâtiments et les décors, places comprises ; le relief reste |
| Île à plat | tout le sol à zéro, montagne, vallées, lac et cascades compris ; les bâtiments restent, reposés au sol |
| Île à zéro | les deux, et l'eau |
| Vider l'eau | l'ancien « Tout vider » |
| Relief de base | les collines et la montagne reviennent |

- « Tout à plat », « Relief de base » et « Tout vider » **quittent l'arc de la Pelle**.
- **Restent toujours** : la Citadelle et ses portails, l'Atelier des bâtisseurs, la première Carrière, la Maison d'un membre (règles actuelles de `vilClear`), et les arbres. Il n'a pas demandé d'enlever les arbres : ne le fais pas.
- Les places vidées ne doivent pas laisser des chantiers partout : sur le croquis « Île à zéro », ils sont cachés.
- Comme la roulette : son île d'essai seulement. Les vraies îles ne changent pas.

## Lot C : rester dessus 1 seconde

1. Sur une case de « L'île », un rond blanc se remplit autour du curseur en **1 seconde**. Plein : l'action part tout de suite, la roulette se ferme, un message dit ce qui est fait.
2. Quitter la case ou lâcher avant la fin : rien ne se passe, le rond repart de zéro. Lâcher trop tôt sur la case : le message « Reste dessus 1 seconde ».
3. Le relâcher qui suit l'action ne doit rien choisir d'autre (surtout pas la main du centre).
4. Le double lâcher (`roueArm`) disparaît de la roulette. Les confirmations de la carte et du menu DEV ne changent pas.
5. La fiche montre deux puces : « Reste dessus 1 seconde » et « Annuler rend tout ».
6. **Annuler rend tout, en une fois** : bâtiments (place, niveau, rotation, chantier), `save.l3.b`, `TH`, île à plat ou non, peinture, cascades, eau et sources, or et matériaux rendus par le rangement. Le bouton Annuler n'apparaît aujourd'hui qu'avec le Marteau ou la Pelle en main : il doit se voir après l'action, quel que soit l'outil.

## Pièges

- L'île à plat doit **tenir après un rechargement** : un champ de sauvegarde nouveau et facultatif (par exemple `save.sol0`), relu dans `progression.js`. `terraBase` donne alors zéro (`window.__flat`, réservé aux tests, montre l'effet), `ipVoulu` est faux (ni montagne ni cascade de la V25.3).
- À plat, rien ne doit remettre du relief ou de l'eau tout seul : `packsRelief('pose' | 'grandir')` (rechargement, évolution) et `eauLac` (appelé aussi par `rendu.js`). « Relief de base » efface le champ.
- Visite d'un pote sur l'île d'essai : ne change aucun champ réseau existant. Si l'île à plat ne peut pas se voir chez lui sans un champ nouveau et facultatif, dis-le dans la fiche.
- La barre DEV passe par-dessus la roulette ouverte (vu en faisant les croquis) : cache-la tant que la roulette est ouverte.
- L'arc de « L'île » monte à gauche et en haut : vérifie qu'aucune case ne sort de l'écran en 844 × 390, et que le pouce atteint les cinq.

## Fini quand

- `runroue.js` à jour (le cas 7 attend le double lâcher) et bon, avec ces cas : centre = main vide ; lâcher sur « Armes » = dernière arme ; 1 seconde = fait ; lâcher à 0,5 seconde = rien ; chacune des cinq cases puis Annuler = île identique ; île à plat toujours plate après rechargement.
- `runcharte.js`, `runpelle.js`, `runeau.js` bons ; `python3 qualite/garde-fou.py` → « garde-fou : OK ».
- Captures du vrai jeu, comparées aux trois croquis.
- `atelier/NOTES.md` (V25.6) et `claude/maj-roulette-ile.md` à jour, avec les tests sautés et ce qui n'est pas vérifié (le geste sur iPhone).
- **Ne publie pas sur `main`** : montre-lui les images, demande « Je publie ? » et attends son oui.
