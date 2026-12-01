# Contrat « Neutre » : héros et armes sans élément, l'élément s'achète pour UN héros ou UNE arme

Demande de Frédéric (1er déc. 2026, 4 h 40) :
> « Les héros de base n'ont plus d'élément (donne-leur une couleur grisâtre / neutre) ; ce sera ensuite aux joueurs de débloquer de quoi acheter l'élément qu'ils voudront mettre à leur héros. Pareil pour les armes. Pour l'instant ne touche pas au système de déblocage, mais vraiment sur les principes recherchés. Le joueur débloque son héros neutre au Hall des héros ; quelques parties après, il a assez de [monnaie] pour débloquer, au Hall des éléments, l'élément qu'il souhaite pour son héros. Idem arme. Les détails des déblocages et de l'expérience, on verra plus tard. »

Ses réponses : **un héros (ou une arme) peut acheter plusieurs éléments et choisit lequel porter** ; **toutes les sauvegardes repassent neutres** (la sienne et celle de son collègue comprises : on rachète).

Ce fichier est le contrat entre le lobby (`atelier/`), L'Île des Cinq (`jeux/ile/`) et Dernier Toit (`jeux/dt/`). Chacun ne touche qu'à son dossier.

## 1. La clé `neutre`

- Une nouvelle clé d'élément : **`'neutre'`**. Nom affiché : **« Neutre »**. Couleur d'interface : **`#a3a3ad`**.
- Palette 3D, à ajouter **à l'identique** dans les trois `gfx/kit.js` (`atelier/gfx/kit.js`, `jeux/ile/gfx/kit.js`, `jeux/dt/gfx/kit.js`), dans l'objet `EL` (celui que les modèles lisent par `K.EL`) :
  `neutre:{main:0x9c9ca6,dark:0x5c5c66,deep:0x2c2c33,light:0xcfcfd6,glow:0xf0f0f4}`
  Les six héros (`K.EL[el] ? el : '<origine>'`) et les armes en main (`ctx.el && K.EL[ctx.el]`) deviennent gris sans toucher aux modèles communs.
- `neutre` n'est **pas** dans la boucle des faiblesses : ×1 contre tout élément et reçu de tout élément (avec `BEATS` sans `neutre`, `mult` le donne déjà).
- `neutre` n'est **jamais** une clé de héros (`HEROS` / `ELS` ne changent pas : la clé reste l'identité du héros). Les ennemis n'ont jamais `neutre`.

## 2. Ce que « neutre » fait en partie (les deux jeux et le combat du lobby)

- **Balles d'une arme neutre** : dégâts de l'arme, sans effet d'élément (ni brûlure, ni ralenti, ni poison, ni étourdi, ni rebond, ni balle qui traverse / soulève du Vent), aucune branche « Élément des balles » de l'arbre, aucune maîtrise.
- **Héros neutre** : compétence et ultime gardent leur mécanique et leurs chiffres, font des dégâts neutres (aucun effet d'état d'élément), couleur grise (animations, zones au sol, interface). Les effets propres du héros qui venaient de son élément (Volt qui rebondit parce qu'il est Élec, etc.) n'agissent pas.
- **Prédilection** (+10 %) : seulement si l'élément de l'arme = l'élément du héros **et** que ce n'est pas `neutre`.
- **Ultime teinté** : une arme neutre ne teinte pas l'ultime.
- Bots, esclaves, page seule (hors lobby) : **rien ne change** (ils gardent l'élément de leur clé).

## 3. Ce que le lobby envoie

### L'Île des Cinq (`IleDesCinq.ouvrir(opts)`)
- `opts.elHeros` : peut valoir `'neutre'`.
- `opts.elements` : `{ arme: élément }`, l'élément porté par chaque arme ; peut valoir `'neutre'`.
- **Nouveau `opts.elArmes`** : `{ arme: ['neutre', 'feu', …] }`, les éléments **achetés pour cette arme** (`'neutre'` toujours dedans). L'écran du choix des 3 armes ne propose, pour chaque arme, que sa liste ; les autres pastilles sont grisées avec le cadenas, et les toucher dit « <Élément> : pas encore acheté pour cette arme. Achète-le au Hall des éléments, sur ton île. ». L'élément par défaut d'une arme = `opts.elements[arme]` s'il est dans sa liste, sinon `'neutre'`. Deux armes peuvent avoir le même élément. Quand `elArmes` est présent, `opts.ouverts` est ignoré ; absent : comme avant.
- `IleDesCinq.accepte` gagne `'neutre'` et `'elArmes'`.

### Dernier Toit (`DernierToit.ouvrir(opts)`)
- `opts.elHeros` et `opts.elementArme` : peuvent valoir `'neutre'`.
- **Nouveau `opts.elementsArmes`** : `{ arme: élément }` pour les armes possédées (`'neutre'` possible). Quand le joueur change d'arme en partie, l'élément des balles (`S.elArme`) devient celui de l'arme prise ; absent : comme avant (toutes les armes prennent `elementArme`). La Masse ne change pas.
- `DernierToit.accepte` gagne `'neutre'` et `'elementsArmes'`.

### Multi
- Les champs de présence qui portent un élément (`ee`, `eh`, `e`, `el`…) peuvent valoir `'neutre'` ; à la réception, `'neutre'` est une valeur permise (couleur grise). Une valeur inconnue garde le comportement d'avant.
- L'Île code les éléments par leur rang dans `ELS` : `neutre` prend le rang suivant (6) dans le codage réseau, sans changer `ELS` lui-même si c'est plus sûr (au choix de l'agent de L'Île, à écrire dans son `LOBBY.md`).
- Tous les joueurs d'un salon doivent avoir la même version (règle de Frédéric : « attends » / « vas-y ») ; une version d'avant qui reçoit `neutre` peut se tromper de couleur.

## 4. Le lobby (règles, sauvegarde, écrans)

- Sauvegarde : `save.hek = { héros: [éléments achetés] }`, `save.wek = { arme: [éléments achetés] }` ; `save.hel[héros]` et `save.wel[arme]` = l'élément porté (absent = `neutre`). **Conversion une fois** (`save.neu !== 1`) : `hel`, `wel`, `hek`, `wek` vidés, `neu = 1` ; la maîtrise (`save.ma`), l'or, les héros et armes possédés ne changent pas ; rien n'est remboursé.
- `elH(h)` = l'élément porté par le héros s'il l'a acheté, sinon `'neutre'`. `wEl(w)` = celui de l'arme, sinon `'neutre'` (**une arme ne prend plus l'élément du héros par défaut**).
- **Hall des éléments** : on choisit un héros possédé ou une arme possédée ; pour lui, sept pastilles : Neutre (toujours) et les six éléments ; acheté = on le porte d'un toucher ; pas acheté = « Acheter · N or ». Prix provisoire, le même pour tout : le prix actuel de déblocage d'un élément (`maPrix(1)`, 300 or moins la remise du bâtiment). Pas de règle des places pour les éléments (provisoire). La maîtrise (+3 % par niveau, niveaux 1 à 10, mêmes prix) reste, en dessous, mais **ne débloque plus rien**.
- **Hall des héros**, **salle d'armes**, **portails** : la rangée « Son élément » propose Neutre et les éléments achetés pour CE héros / CETTE arme ; les autres : cadenas, « Hall des éléments ».
- Portraits des héros : six portraits neutres de plus (`<modèle>_neutre`) dans `gfx/heros-photos.js` (`outils/herosphotos.py`).
- Les textes qui parlent d'« élément d'origine » ou d'« élément ouvert à tous » sont réécrits.
