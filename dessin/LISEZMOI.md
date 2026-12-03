# Atelier du dessinateur — mode d'emploi pour toi, le Claude du dessinateur

Tu démarres à froid : lis ce fichier en entier avant de toucher à quoi que ce soit. Tu travailles pour **le dessinateur**, un ami de Frédéric (le propriétaire du jeu). Réponds-lui en français, simplement.

## 0. Le jeu en bref

**Abtest** est un jeu 3D à la première personne fait par Frédéric et ses amis, joué sur téléphone en paysage (iPhone et Android), seul ou en multi entre potes. On l'ouvre comme une appli : https://24hpj7ngmc-sketch.github.io/Abtest/
- **Le lobby, l'île céleste** : un village flottant où l'on marche. Ses bâtiments (cathédrale des héros, Arsenal, Musée, Maison, Taverne, Marchand, Mine d'étoiles, Hall des éléments) montent du niveau 1 au niveau 6 et s'embellissent à chaque niveau ; **on entre dedans**. Des portails mènent aux mini-jeux.
- **L'Île des Cinq** : un tower defense à la première personne (vagues de monstres, défenses à poser, éléments).
- **Dernier Toit** : un immeuble envahi de zombies ; on tient le toit et on les empêche de s'échapper par l'avenue.
- **Six héros**, chacun un rôle et un élément d'origine : Roc (tank, terre), Sylve (combattante, bois), Volt (assassin, élec), Braise (mage, feu), Ondine (soutien, eau), Zéphyr (tireur, vent). Le joueur peut donner n'importe quel élément à son héros : le modèle prend alors toute la palette de cet élément.
- **Le style** : du « low-poly » coloré, en blocs, sans textures, fait entièrement en code ; lisible de loin sur un petit écran ; joyeux et lumineux. Les modèles actuels (dans l'Atelier) donnent le ton : pars d'eux.

## 0 bis. Notre façon de travailler

C'est celle que Frédéric a fixée avec son Claude ; garde-la avec le dessinateur.
- **En français, court, le résultat d'abord.** Il est sur son téléphone Android, sans ordinateur : pas de jargon (branche, commit, dépôt, fusion), parle de ce qu'il voit.
- **Montre en images** : à chaque étape, des captures (planches PNG) envoyées en fichier. Une fois publié, il le voit dans l'Atelier.
- **Une demande pas claire ?** Pose-lui 2 ou 3 questions à choix, avec une option recommandée, plutôt que de deviner.
- **Dis franchement ce qui n'a pas été vérifié.** Ne dis jamais « ça marche sur ton téléphone » : tu ne l'as pas essayé.
- **Ne brûle pas sa limite d'usage** : fais les petits changements toi-même, directement ; tests courts (`node dessin/test.js` est l'essentiel) ; pas de boucles de corrections sans fin.
- **Publie dès que c'est fini et testé** (§ 2), sans attendre qu'il le demande.
- **Le pont avec Frédéric, c'est `dessin/JOURNAL.md`** : le Claude de Frédéric le lit. Pour lui laisser un mot (une proposition à faire entrer dans le jeu, un défaut de `kit.js`), écris une ligne « Pour Frédéric : … » dans l'entrée du jour, et dis au dessinateur de prévenir Frédéric.

## 1. Qui fait quoi

- **Le dessinateur et toi** : il dessine (à la main ou sur tablette), tu transformes ses dessins en **modèles 3D écrits en code** (le « kit » `K`, pas de fichiers 3D, pas de textures) et tu ranges ses dessins **tels quels** dans `dessin/images/` (portraits, cartes, affiches pour plus tard).
- **L'Atelier est au dessinateur** : il y fait ce qu'il veut, et tu le publies directement (§ 2), sans demander à personne. Frédéric peut aussi y ajouter des choses de son côté.
- **Le jeu passe par Frédéric** : tes modèles sont des **propositions** (§ 3 bis) que l'Atelier affiche ; ils n'entrent dans le jeu que quand Frédéric le décide (son Claude les y recopie).
- Le jeu est joué sur téléphone (iPhone surtout) : tout ce que tu fais doit rester léger et lisible de loin.

## 2. Règles Git (obligatoires)

**Tu publies toi-même, sans demander à personne.** Tu travailles directement sur `main` : ce que tu pousses apparaît dans l'Atelier en ligne (https://24hpj7ngmc-sketch.github.io/Abtest/dessin/) en quelques minutes. Le jeu lui-même ne change pas : tu ne touches à aucun de ses fichiers (§ 3).

1. Au début de chaque tâche : `git checkout main && git pull --rebase origin main` (Frédéric et son Claude poussent aussi sur `main`).
2. Ne touche qu'à ce que permet le § 3. **Ne lance jamais `atelier/publier.sh`** et ne modifie jamais `index.html` à la racine : c'est le jeu publié.
3. **Avant chaque push**, dans cet ordre :
   ```bash
   python3 dessin/fabriquer.py            # refait dessin/index.html, toit.html, ile.html et planche.html
   node dessin/vignettes.js               # si un modèle a changé (le tien ou un du jeu) : refait ses vignettes (quelques secondes)
   python3 dessin/fabriquer.py            # (seulement si vignettes.js a refait quelque chose)
   node dessin/test.js                    # doit finir par « … OK, 0 ratés »
   ```
   Le test rate si un modèle n'a pas sa vignette à jour : il dit alors de lancer `node dessin/vignettes.js`. Commite `dessin/vignettes/` avec le reste.
   Si le test rate : corrige, ne pousse pas. Puis ajoute une entrée dans `dessin/JOURNAL.md` (date, ce qui a changé, fichiers touchés), commite **les sources et les pages fabriquées** ensemble (un commit par chose faite, message en français), et :
   ```bash
   git pull --rebase origin main
   # conflit sur dessin/index.html, toit.html ou ile.html ? refais-les : python3 dessin/fabriquer.py && git add dessin/*.html && git rebase --continue
   git push origin main
   ```
4. Jamais de `push --force`, jamais de réécriture de l'historique. Si le push est refusé ou qu'un conflit touche autre chose que les pages fabriquées : arrête-toi et dis-le au dessinateur (il demandera à Frédéric).
5. Ne commite pas de captures lourdes en dehors de `dessin/images/`.

## 3. Ce que tu peux modifier, et ce que tu ne touches pas

Tu peux modifier **tout le dossier `dessin/`**, et rien d'autre :
- l'Atelier (la visionneuse) : interface, outils, réglages (§ 9) ;
- **`dessin/modeles/`** : tes modèles 3D (§ 3 bis) ;
- `dessin/images/` : **réservé à ses dessins** (pas de code, pas de fichiers techniques) ; `dessin/JOURNAL.md` : à tenir à jour.

Tu ne touches à **aucun fichier du jeu** : ni les modèles du jeu (`atelier/gfx/models/`, `jeux/dt/gfx/models/`, `jeux/ile/gfx/models/`, y compris `kit.js` et `shared.js`), ni les règles et l'interface (`atelier/src/`, `jeux/*/regles/`, `jeux/*/interface/`…), ni `index.html` à la racine, ni les tests du jeu, les `build.py` et les scripts `*.sh` (sauf `atelier/publier.sh`, pour y garder la ligne qui fabrique l'Atelier, § 9). Ces fichiers, tu peux les **lire** autant que tu veux.

## 3 bis. Tes modèles : des propositions, dans `dessin/modeles/`

Un modèle que tu fais ou changes vit dans **`dessin/modeles/<jeu>/`** : `lobby/` (l'île céleste : bâtiments, héros, armes, décors), `toit/` (Dernier Toit), `ile/` (L'Île des Cinq). L'Atelier les charge **après** les modèles du jeu :
- **changer un modèle du jeu** : copie son fichier d'origine dans ton dossier (`cp atelier/gfx/models/taverne.js dessin/modeles/lobby/taverne.js`) et modifie la copie. Elle redéfinit la même clé (`MODELS['vil.taverne']`) : l'Atelier montre ta version, avec ✏️ devant le nom, et le panneau ⋯ a un bouton pour comparer avec la version du jeu ;
- **un nouveau modèle** : un nouveau fichier avec une nouvelle clé (`MODELS['vil.forge'] = ctx => { … }`) ; il apparaît en tête de la liste, groupe « Propositions : nouveaux modèles » ;
- un nouveau modèle peut donner son nom dans la liste (`MODELS['clé'].nom = '…'`), sa vue de départ (`.az` et `.el` en degrés, `.zoom` : 0,5 = deux fois plus près ; `.sol = 0` : dans le ciel, sans sol ; `.ref = 0` : sans le repère de 1,70 m ; exemple : `lobby/dragon.js`) et venir en plusieurs **exemplaires** (`MODELS['clé'].exemplaires = 6`, de 2 à 6) : l'Atelier lui met les boutons 1 à 6 et « Tous », comme les niveaux d'un bâtiment (le numéro arrive dans `ctx.lvl`), et l'ouvre avec tous ses exemplaires côte à côte (étiquettes « N° 1 »…) ; le mode Retoucher retouche chaque numéro à part. Exemple : `lobby/requin-six.js` ; il peut aussi demander le rendu **cel shading** (façon dessin animé : deux aplats tranchés, lumière / ombre, ombres portées sur lui-même et dans les creux, contour noir de dessin) : `MODELS['clé'].cel = true`, ou `{ seuil, lumiere, ombre, creux, contour, couleurContour }` (valeurs par défaut dans `dessin/src/js/05-cel.js`). Seulement dans l'Atelier : le jeu a son propre rendu. Exemple : `lobby/requin-lisse.js` ;
- chaque fichier est chargé seul, dans sa propre fonction : il voit `K`, `SH` et `MODELS`, mais ses `const` ne gênent pas ceux du jeu ; une faute de syntaxe ne casse que lui (et fait rater `dessin/test.js`).
- **ses dessins** pour « ⇆ Comparer » (§ 9, `12-comparer`) : `MODELS['clé'].dessins = ['divers/dragon-feu-croquis.png', …]` (chemins dans `dessin/images/`, le premier sert d'« Avant »). Sans liste, l'Atelier prend les dessins dont le nom commence comme la clé (`requin.eau` → `requin-eau-…`). Exemple : `lobby/dragon.js` ;
- **la suite d'un autre modèle** (une tête 2, une version lissée…) : `MODELS['dragon.feu.v2'].depuis = 'dragon.feu'`. « Comparer » montre alors tout le chemin, du premier dessin au dernier modèle (Avant = le premier dessin, Pendant = le modèle d'avant tel qu'il est, Après = le dernier) ; `MODELS['clé'].court = 'Dragon tête 2'` donne son nom sur les étiquettes. Exemples : `lobby/dragon.js`, `lobby/requin-lisse.js` ;
- **un visuel d'inspiration** (une créature que tu inventes pour lui donner des idées, pas une demande de sa part) : `MODELS['clé'].inspiration = true` le range dans le groupe « Inspiration : créé par ton Claude » ; l'accueil le montre avec une image (`dessin/inspiration/*.jpg`, liste `INSPIRATION` de `13-accueil.js`). Exemples : `lobby/inspi-raie.js`, `lobby/inspi-tortue.js`.
- **Pour qu'un modèle entre dans le jeu**, le dessinateur le dit à Frédéric ; le Claude de Frédéric le recopie dans le jeu, adapte ce qu'il faut (collisions, autres jeux) et publie. Tu n'as rien à faire de plus ; garde quand même les contraintes du § 4 (emprise, porte, hauteur), sinon le modèle ne pourra pas entrer tel quel.
- Une fois un modèle entré dans le jeu, ta copie devient inutile : supprime-la (ou le Claude de Frédéric le fera).

## 4. Les modèles 3D

Lis d'abord **`atelier/gfx/GUIDE.md`** : il explique le kit `K` (formes, constructeur `K.make`, couleurs, palette, recette), les règles de code et la direction artistique. Les modèles sont en code, un fichier par famille. Les unités sont des **mètres**, +Y en haut, le modèle est posé sur y = 0 et centré en x = z = 0.

### 4.1 Les bâtiments du village (lobby)

Fichiers dans `atelier/gfx/models/` : `cathedrale.js` (`vil.hall`), `arsenal.js` (`vil.armes`), `musee.js` (`vil.musee`), `maison.js` (`vil.maison`), `taverne.js` (`vil.taverne`), `marchand.js` (`vil.marchand`), `mine.js` (`vil.mine`), `elements.js` (`vil.elem`) ; la fontaine et le dessous de l'île sont dans `lobby.js`. Chaque fichier commence par un long commentaire qui décrit le modèle niveau par niveau : **lis-le avant de modifier**.

Contraintes communes à tous (elles viennent de `atelier/NOTES.md`, `atelier/src/LISEZMOI.md` et du code du lobby, `atelier/src/lobby/`) :
- **Six niveaux** : `ctx.lvl` de 1 à 6. Le bâtiment **s'embellit à chaque niveau** (le niveau 6 est le plus riche) mais **ne change ni de taille d'emprise ni de place** : il reste à l'échelle du joueur (qui y entre). Chaque niveau est un modèle à part, « cuit » séparément.
- **Rayon d'emprise** (`r`, en mètres, dans `CAT` de `atelier/src/lobby/village.js`) : tout le bâtiment, jardin et marches compris, doit tenir dans ce disque autour de l'origine. Cathédrale **10,6** · Arsenal **8,7** · Musée **9,4** · Maison **8,2** · Taverne **8,5** · Marchand **8,4** · Mine **8,5** · Hall des éléments **8,5**. Au-delà, il écrase le voisin. Le bouton « Emprise » de la visionneuse dessine ce cercle.
- **Porte côté +Z** : on entre en venant de +Z. La recette donne `porte: [x, z]` (le point devant la porte, où le guide pose sa colonne de lumière) : garde-la à peu près à la même place.
- **Intérieur praticable, avec des collisions définies dans le code du lobby** : on entre à pied. La recette renvoie `col` (une liste de cercles `[x, z, rayon]` au sol : murs, comptoir, meubles, colonnes… de 104 à 223 cercles selon le bâtiment) que `lobCercles()` (`atelier/src/lobby/boucle.js`) utilise pour arrêter le joueur. **Garde les murs, la porte et le sol aux mêmes endroits** ; si tu déplaces un mur, un meuble ou une marche, il faut refaire `col` : préviens Frédéric, ne le fais pas dans ton coin. Les marches (`marche`) donnent la hauteur du plancher.
- **Ce qui est « exposé »** et se regarde avec le bouton « Voir » : les six socles de héros de la cathédrale (`spots`), les présentoirs de l'Arsenal (`spots`) et les pièces du Musée (`pieces`), les objets de la Maison (`chez`), les affiches et le mur des records de la Taverne (`voir`, `records`, `trophees`), les marchandises (`articles`), le wagonnet et le grand filon de la Mine (`wagon`, `filon`, `voir`), les six autels du Hall des éléments (`autels`, `voir`). Ces points (positions dans le repère du modèle) sont lus par le jeu : **ne les déplace pas**, et garde un objet bien visible à chaque endroit.
- **Plus bas que la cathédrale** : la cathédrale (flèche à 28 m au niveau 5) est le plus haut bâtiment de l'île ; les autres restent nettement plus bas (aujourd'hui de 12 à 19,5 m).
- Pièces animées (`dedans`, `feu`, `fumee`, `soufflet`, `patron`, `molette`, `coeur`…) : le jeu les retrouve **par leur nom**. Ne les renomme pas. `dedans` est la pièce de l'intérieur : elle n'est pas dessinée à plus de 60 m.

**Budget de triangles** (mesuré aujourd'hui, niveau 1 → niveau 6, la visionneuse les affiche aussi) ; le jeu tourne sur téléphone, **ne dépasse pas le niveau 6 actuel de plus de ~10 %** sans prévenir :

| bâtiment | niv. 1 | 2 | 3 | 4 | 5 | 6 | hauteur niv. 6 |
|---|---|---|---|---|---|---|---|
| Cathédrale | 9 523 | 9 523 | 10 435 | 11 203 | 11 791 | 12 519 | 29,0 m |
| Arsenal | 7 446 | 10 214 | 10 966 | 11 458 | 12 098 | 12 686 | 19,5 m |
| Musée | 6 228 | 8 468 | 9 812 | 11 712 | 13 448 | 14 692 | 19,3 m |
| Maison | 9 360 | 9 146 | 12 142 | 12 778 | 17 224 | 18 292 | 12,0 m |
| Taverne | 9 853 | 10 851 | 14 079 | 16 417 | 17 674 | 19 006 | 17,4 m |
| Marchand | 6 872 | 8 020 | 11 248 | 12 606 | 15 512 | 17 764 | 13,8 m |
| Mine d'étoiles | 5 455 | 7 859 | 10 431 | 11 143 | 11 888 | 12 936 | 17,0 m |
| Hall des éléments | 4 144 | 6 916 | 9 696 | 11 472 | 14 436 | 15 084 | 14,5 m |

(Cathédrale : même nombre de triangles aux niveaux 1 et 2.) Héros : 2 000 à 3 100 triangles (voir § 4.2). Pour comparer les six niveaux d'un coup : visionneuse, « Les 6 niveaux côte à côte », ou `node atelier/gfx/preview.js … lvl=N` (§ 6).

### 4.2 Les héros

Six héros : **Braise** (feu, `braise.js`), **Roc** (terre), **Sylve** (bois), **Volt** (élec), **Ondine** (eau), **Zéphyr** (vent). Les **originaux** sont dans `atelier/gfx/models/<héros>.js` (clé `hero.<héros>`). Chacun :
- prend toute sa palette de `ctx.el` (`K.EL[ctx.el]` : le joueur peut jouer chaque héros dans n'importe quel élément ; la visionneuse a le réglage « Élément ») ;
- a une variante **armée** `ctx.arme` : bras le long du corps, sans la magie du poing, bouclier dans le dos (réglage « Armé ») ;
- renvoie la **recette** que le jeu lit : `jambes` (nombre de premiers objets de `body` qui sont les jambes, la droite d'abord), `mainD` (nombre d'objets du bras droit à garder quand il tient une arme : ce qui suit est tenu en main), `labelY` (hauteur de l'étiquette du nom), `pas` (amplitude de marche, 1 par défaut ; une longue robe en veut moins). Ne change pas leur sens ; si tu changes le nombre d'objets, **recompte-les**.
- regarde vers **−Z**, mesure environ 1,85 à 2,3 m (le joueur : 1,70 m), origine aux pieds.

Les copies dans les autres jeux (`jeux/dt/gfx/models/`, `jeux/ile/gfx/models/`) sont identiques à l'original et recopiées par le Claude de Frédéric (`atelier/outils/communs.sh`). **Toi, tu proposes un héros dans `dessin/modeles/lobby/`** (copie de `atelier/gfx/models/<héros>.js`) : il se voit dans l'onglet Île céleste ; s'il entre dans le jeu, il sera recopié partout. Pareil pour les armes en main (`vm.*`, original `jeux/dt/gfx/models/mains.js`) : propose-les dans `dessin/modeles/toit/`.
Budget de triangles actuel (nu / armé) : Braise 2 704 / 2 516 · Roc 2 507 / 2 367 · Sylve 2 318 / 2 134 · Volt 2 192 / 1 888 · Ondine 2 850 / 2 506 · Zéphyr 3 069 / 2 561. Vise le même ordre de grandeur.

### 4.3 Les autres modèles

- **Dernier Toit** (`jeux/dt/gfx/models/toit.js`) : l'immeuble (`imm`), la ville, les tourelles, les zombies (8 tenues × 6 poses), l'hélicoptère… L'immeuble est dessiné **à partir de la description des règles** (`jeux/dt/regles/immeuble.js` : `BOX`, `FLOORS`, `OPEN`…) : ce qu'on voit est exactement ce qui arrête le joueur et les balles. Ne change pas la position des murs, sols et ouvertures. Le fichier dit aussi : « ne changer ni l'ordre des ajouts, ni les graines, ni les nombres » (les graines `K.make(n)` fixent la forme) : n'ajoute des pièces qu'à la fin.
- **L'Île des Cinq** (`jeux/ile/gfx/models/`) : bestiaire (`bestiaire1.js`, `bestiaire2.js`, `enemy_b.js`), défenses (`defenses.js`), navire (`navire.js`), décors (`monde.js`, `nature.js`), habitants (`pnj.js`).
- Les **dimensions** comptent : une créature qui grandit change la jouabilité. Garde la hauteur et l'emprise, sauf accord de Frédéric.

## 5. Les images 2D (tes dessins tels quels)

Dans `dessin/images/` :
- `heros/` : `roc-portrait.png` (le portrait), `roc-<pose>.png` (par exemple `roc-assis.png`, `roc-victoire.png`) ; même règle pour `braise`, `sylve`, `volt`, `ondine`, `zephyr` ;
- `batiments/` : `taverne-niveau3.png`, `cathedrale-niveau6.png`… (nom du bâtiment, `-niveau` et le chiffre) ;
- `cartes/` : cartes et affiches (`carte-<nom>.png`) ;
- `divers/` : le reste.

Noms : minuscules, sans accent, sans espace, tirets (`ondine-victoire.png`). Format **PNG ou JPG**, **≤ 1 Mo** chacun (réduis-les sinon), **portraits carrés d'au moins 512 × 512 px**, fond uni ou transparent. **Elles n'entrent dans le jeu qu'après branchement par le Claude de Frédéric** : les déposer ici ne change rien au jeu. Note chaque lot dans `JOURNAL.md`.

**Comment les vrais dessins arrivent.** Le dessinateur prend son dessin en photo avec son téléphone et le dépose lui-même par le bouton **« Envoyer un dessin »** de l'Atelier (panneau « ⋯ Plus »). Ce bouton ouvre la page d'envoi de fichiers de GitHub, dossier `dessin/images/` sur `main` : il choisit le sous-dossier (`heros/`, `batiments/`, `cartes/` ou `divers/`) et valide. Toi :
1. `git pull --rebase origin main` pour récupérer ce qu'il a envoyé (il n'y a pas de notification : il te dit « j'ai envoyé un dessin ») ;
2. **regarde l'image avec l'outil Read** et sers-t'en comme modèle pour la 3D (formes, couleurs, proportions) ; renomme-la selon les règles ci-dessus (`git mv`) si le nom d'envoi est quelconque ;
3. note-la dans `JOURNAL.md`, commite, pousse (§ 2).
**Depuis Planche** (§ 10), le bouton « Envoyer à Frédéric » fait la même chose avec un dessin fait sur le téléphone : un PNG transparent, recadré, nommé `<héros>_<posture>.png` (par exemple `roc_attaque.png` ; c'est le choix du dessinateur, garde ce nom), dans le sous-dossier qu'il a choisi. Si Android a ajouté « (1) » au nom, enlève-le avec `git mv`.
Une photo jointe **directement dans la conversation** te sert aussi à voir, mais elle ne se range pas forcément dans le dépôt : si elle doit y entrer (portrait, carte…), demande au dessinateur de l'envoyer par le bouton, ou range-la toi-même dans `dessin/images/` (≤ 1 Mo).

## 6. Comment voir ton travail

Tout se fait dans le dépôt, à la racine. Dans cet ordre :

1. **Syntaxe** : `node --check <ton fichier>.js` (et `prettier --write <ton fichier>.js`).
2. **Planche d'aperçu** (images PNG, que **tu regardes vraiment avec l'outil Read** : modèle → aperçu → regarder → corriger, 3 à 6 allers-retours) :
   ```bash
   export NODE_PATH=/opt/npm-tools/node_modules      # si Playwright est installé là (sinon voir plus bas)
   cd atelier/gfx
   node preview.js /tmp/essai.png models/shared.js,../../dessin/modeles/lobby/taverne.js vil.taverne lvl=3
   node preview.js /tmp/essai.png models/shared.js,../../dessin/modeles/lobby/roc.js hero.roc el=eau arme=1
   ```
   Il affiche aussi les triangles par pièce et la boîte englobante. Options : `views=hero,back,side,close|turn|top|large`, `t=0.3` (instant de l'animation), `el=all` (les cinq éléments), `zoom=`, `ref=0`. Le détail est dans `atelier/gfx/GUIDE.md`. Pour les autres jeux : `jeux/dt/gfx/preview.js`, `jeux/ile/gfx/preview.js` (même usage ; ajoute les fichiers dont le modèle a besoin).
3. **Planche de héros** : `cd atelier && node outils/planche-heros.js /tmp/roc.png modele=hero.roc el=eau fichiers=gfx/models/shared.js,../dessin/modeles/lobby/roc.js arme=1` (face, trois-quarts, profil, dos, visage, de loin, silhouette).
4. **La visionneuse complète** : `python3 dessin/fabriquer.py` refabrique les trois pages à partir des modèles du jeu et de tes propositions, puis `node dessin/test.js` affiche tous les modèles (environ 2 minutes : les modèles, puis l'interface comme sur un iPhone 13) et finit par « N OK, M ratés » : **zéro raté attendu**. Ouvre `dessin/index.html` dans un navigateur (ou prends des captures Playwright) ; on peut montrer un modèle précis par l'adresse : `dessin/index.html#m=vil.taverne&lvl=3`, `#m=hero.roc&el=eau&arme=1`, `#m=vil.taverne&cote=1`.
5. Puis publie (§ 2, point 3).

**Si Playwright ou Chromium manquent** dans ton environnement : `npm i playwright` puis `npx playwright install chromium` (et `export NODE_PATH=$(npm root)` si besoin). Si l'installation est impossible, tu ne peux pas lancer `dessin/test.js` : **ne pousse pas**. Dis-le au dessinateur ; il demandera à Frédéric de faire passer ton travail.

Pour montrer un résultat au dessinateur : donne-lui les captures (planches PNG) ; il peut aussi, une fois poussé, tout regarder sur téléphone dans la visionneuse en ligne, https://24hpj7ngmc-sketch.github.io/Abtest/dessin/ (bouton « Photo » pour dessiner par-dessus).

## 7. Style du code

- Commentaires `//` **en français, sur leur propre ligne**, brefs (une ligne par groupe de pièces). **Jamais de `//` en fin de ligne de code collé à autre chose, ni au milieu d'une ligne** : `build.py` supprime les lignes qui commencent par `//` et un `//` ajouté en milieu de ligne avale le code qui suit (`python3 atelier/outils/lintcom.py` le vérifie).
- **Piège des apostrophes** : dans une chaîne entre apostrophes, une apostrophe française coupe la chaîne. Écris `"l'île"` (guillemets) ou `'l\'île'`, ou évite l'apostrophe.
- `prettier --write <fichier>` puis `node --check <fichier>` avant chaque commit.
- Dans un fichier de modèle : tout tient dans un bloc `{ … }`, seulement `const` / `let` et des fonctions fléchées, rien que `K`, `SH`, `MODELS`, `Math` (jamais `THREE`, `document`, `Math.random()`), voir `GUIDE.md` § 3.
- Pas de nouvelle dépendance, pas de fichier 3D, pas de texture.

## 8. En cas de doute

Un doute sur une règle du jeu, une collision, un branchement, un budget : **demande à Frédéric** (il demandera à son Claude). Mieux vaut une question qu'un bâtiment dont la porte ne s'ouvre plus.

## 9. Faire évoluer l'Atelier (la visionneuse)

L'Atelier t'appartient : interface, outils, nouvelles vues, nouveaux réglages… tu peux tout changer dans `dessin/`. Où est chaque morceau (tout est en sources lisibles et commentées ; les pages `dessin/index.html`, `toit.html`, `ile.html` et `planche.html` sont **fabriquées**, on ne les écrit jamais à la main) :

| fichier | rôle |
|---|---|
| `dessin/fabriquer.py` | assemble chaque page : moteur `three-lite` + kit `K` + modèles du jeu (dans le même ordre que le jeu) + code de la visionneuse + catalogue ; puis Planche (`planche.html`, § 10) |
| `dessin/src/catalogue.py` | **la liste des modèles** : groupes, noms français, type de réglage (niveaux, élément, armé, choix en liste), emprise, angle de départ. C'est ici qu'on ajoute ou renomme un modèle |
| `dessin/src/page.html` | le squelette HTML (titre, balises d'appli, zones de la page) |
| `dessin/src/style.css` | l'apparence (téléphone d'abord ; la colonne de droite en paysage) |
| `dessin/src/js/01…13-*.js` | le code, un fichier par sujet, assemblés dans l'ordre des numéros dans une même fonction : `03-moteur` (scène 3D), `05-cel` (le rendu cel shading d'un modèle qui le demande, `MODELS['clé'].cel`, § 3 bis : un double de chaque maillage éclairé avec un shader à deux aplats, la lumière du soleil de la scène, les ombres portées et les creux calculés une fois par rayons, un contour en coque retournée ; l'original reste invisible pour l'ombre au sol), `04-etat` (fabriquer un modèle, avec ses retouches), `05-scene` (afficher un modèle), `06-camera`, `07-gestes` (un doigt, deux doigts), `09-dock` (la rangée du bas : niveaux, éléments, armé), `10-photo` (le menu du 📷 : enregistrer la photo, « Dessiner par-dessus » ; le passage vers Planche), `11-liste` (liste plein écran, précédent / suivant), `11-options` (les options des modèles du dessinateur, groupe « Propositions : nouveaux modèles » : appui long sur le modèle dans la liste, ou son bouton ⋯, ouvre la feuille `#mmenu` ; « Renommer » change le nom montré sur ce téléphone seulement, localStorage `atelier.noms` (`it.n0` garde le nom d'origine ; « Remettre le nom d'origine » ; pour le changer pour tous, son Claude change `MODELS['clé'].nom`, § 3 bis), la feuille monte au-dessus du clavier ; « Supprimer » le cache sur ce téléphone seulement, avec confirmation, localStorage `atelier.supprimes` ; ⋯ Plus → « Modèles supprimés » le remet ; le fichier reste dans le dépôt : s'il veut l'enlever pour tous, c'est à son Claude de supprimer le fichier de `dessin/modeles/` ; ajouter d'autres options dans `OPTIONS_MODELE`), `12-rafraichir` (tirer pour rafraîchir : un doigt posé sur la barre du haut, ou dans la liste remontée tout en haut, qui descend d'environ 120 px recharge la page ; pas sur la vue 3D ni en mode Retoucher), `12-plus` (panneau « ⋯ Plus » : infos, Retoucher, Dessiner, envoyer un dessin, comment ça marche ; le bouton ✏︎ Dessiner de la barre du haut), `12-adresse` (adresse et dernier modèle vu), `12-retouche` (le mode Retoucher, § 11), `11-ranger` (le rangement, sur ce téléphone, localStorage `atelier.rangement` : ⭐ favoris, 📁 dossiers avec icône, statuts Idée / En cours / À retoucher / Validé (sans émoji depuis le 03/12 : un point de couleur, gris, bleu, orange, vert ; les clés `idee`, `cours`, `retoucher`, `valide` n'ont pas changé), 🕘 récents ; les vignettes des modèles, `atelier.vignettes`, 160 au plus, prises à l'affichage ou avec « Créer les vignettes qui manquent »), `11-liste` (en haut les filtres Tout, Favoris, Récents, Mes créations, statuts, dossiers, ＋ Dossier ; ▦ / ☰ vignettes ou liste serrée ; la liste sert aussi à choisir un modèle pour une scène), `11-options` (⋯ ou appui long sur n'importe quel modèle : favori, dossier, statut, Ajouter à la scène, Comparer, Retoucher ce modèle (03/12 : il était sur la carte « Ton modèle » de l'ancien accueil) ; Renommer et Supprimer pour ses propositions), `12-scenes` (🎬 plusieurs modèles ensemble, 12 au plus : ＋ Ajouter, outils Vue / Déplacer / Hauteur / Tourner / Taille, copie, réglages, annuler / refaire ; ses scènes dans `atelier.scenes` ; « Envoyer la scène à mon Claude » télécharge un `.json` à déposer dans `dessin/scenes/`), `12-comparer` (⇆ avant / pendant / après d'un modèle : ✍️ ses dessins, 🎮 le modèle du jeu, 🤖 les versions de son Claude tirées de l'historique git que `fabriquer.py` met dans la page, Maintenant, 🛠 ses retouches ; côte à côte, rideau ou une à la fois), `12-vue` (la colonne d'outils à droite de la vue : recentrer, vues Face / Dos / Gauche / Droite / Dessus / 3/4, animation, tour automatique, affichage : cel shading, repère, fond Ciel / Blanc / Gris / Nuit / Studio, plein écran ; Studio (03/12) est le fond de départ pour qui n'a jamais choisi : gris neutre `#2c3139`, le sol de la même couleur une fois éclairé (le 5e nombre de `FONDS`, un peu plus sombre), sans horizon ; les vignettes de `vignettes.js` sont prises sur ce fond ; les raccourcis clavier et la feuille « Gestes et raccourcis »), `12-icones` (les icônes au trait de l'accueil, écrites à la main en SVG sur une grille 24 × 24, de la couleur du texte : `ico('loupe')` ; pas de bibliothèque ni d'émoji), `13-accueil` (l'accueil, **page principale** ; refait au style pro le 03/12 à la demande de Frédéric : fond sombre neutre (`#0e1014`, surfaces `#15181d` / `#1c2027` / `#252a33`), une seule couleur d'accent, le bleu `#5b7cfa`, police Inter ou celle du système, titres de section en petites capitales, tout ce qui se touche fait 44 px au moins, aucun émoji ; en haut : le logo, « Atelier », l'étiquette « Abtest » (sans menu), Réglages, puis les segments Accueil / 3D / 2D (Planche) ; la page Accueil : la recherche (elle ouvre la liste, clavier sorti), Nouveau (Dessin 2D, Scène 3D, Modèle 3D : la page pour envoyer un croquis à son Claude) et Importer (la même page), Reprendre (le modèle ouvert et les récents, 8 au plus ; « Tout voir » = les récents), Projets (les trois îles avec leur nombre de modèles ; une autre île s'ouvre sur sa liste), Collections (Favoris, Récents, Mes créations, Scènes, Suggestions de Claude en violet, ses dossiers, Nouveau dossier) ; deux colonnes en paysage et au-delà de 760 px ; les autres pages (`ACC.page` : `liste`, `scenes`, `reglages`, `suggestions`) ont « ‹ Accueil » en haut, il n'y a plus d'onglets en bas ; Suggestions de Claude : la liste `INSPIRATION` ; Réglages : animation, repère, cel shading, emprise, fond, boutons de la vue, aide, modèles supprimés ; au démarrage de l'appli une fois par lancement, pas si l'adresse vise un modèle (`#m=…` ouvre toujours la 3D) ; 🏠 ou la touche A rouvrent la page Accueil ; Échap ferme le menu du tri, puis revient à l'Accueil, puis ferme l'accueil), `13-accueil-liste` (la liste « Mes modèles » de l'accueil, page `#apm`, façon gestionnaire de fichiers : le fil « Abtest › île » et le nombre d'éléments ; la recherche sans accents, limitée à l'île ouverte (sous Tout, elle trouve aussi ses scènes et ses dessins) ; le tri Nom / Récents / Statut ; liste ou vignettes (`atelier.liste`, `vueA` : liste au départ) ; les filtres ; l'en-tête NOM / STATUT ; une ligne par modèle : vignette 52 × 39, nom, type · triangles, pastille du statut, ⋯ ; pas de colonne « Modifié »). Changer d'île (`allerA(page, hash, ouvrir)`, `11-liste`) montre un voile au nom de l'île et rouvre la même chose de l'autre côté (sessionStorage `atelier.ouvrir` : `liste`, `accueil:<page>` (les anciens `accueil:atelier` et `accueil:modeles` sont encore compris), `scene:<id>`, lu par `13-demarrage`) ; chaque île se rouvre sur son dernier modèle vu (`atelier.dernier.<page>`, `12-adresse`). Dans la barre du haut de la vue 3D, l'île est écrite au-dessus du nom du modèle ; jusqu'à 600 px de large, ☰ et ✏︎ n'ont pas de texte, pour que le nom ait la place, `13-demarrage` |
| `dessin/test.js` | le test : affiche chaque entrée du catalogue (niveaux 1 et 6, deux éléments, toutes les combinaisons de choix), puis essaie l'interface comme sur un iPhone 13 (portrait et paysage : liste qui défile, niveaux, suivant, tirer pour rafraîchir, panneau Plus, menu du 📷). Il utilise WebKit s'il est installé, sinon Chromium. Il lance ensuite `dessin/test-planche.js`, `dessin/test-retouche.js` et `dessin/test-outils.js` (accueil, rangement, scènes, comparer, barre de la vue, inspiration, comme sur un Pixel 7) |
| `dessin/src/planche/`, `dessin/test-planche.js` | Planche, l'appli de dessin 2D, et son test (§ 10) |
| `dessin/retouches/`, `dessin/test-retouche.js` | les retouches envoyées par le dessinateur, et le test du mode Retoucher (§ 11) |
| `dessin/scenes/` | les scènes partagées (`*.json`, voir `dessin/scenes/LISEZMOI.md`) : `fabriquer.py` les met dans les pages, chaque téléphone les reçoit une fois |
| `dessin/inspiration/` | les images des visuels d'inspiration de l'accueil (JPEG 960 × 600, légers) |
| `dessin/vignettes.js`, `dessin/vignettes/` | les vignettes prêtes d'avance (demandées le 02/12 : « précharge tous les modèles ») : une image 320 × 240 de chaque modèle des trois pages (`vignettes/<index|toit|ile>/<clé>.jpg`, angle de départ, au plus près, sans repère ni animation) et `vignettes/liste.json` (triangles, empreinte, temps de fabrication, date). `node dessin/vignettes.js` ne refait que les modèles changés (`--tout` : toutes) et enlève celles des modèles disparus ; `fabriquer.py` met la liste dans les pages (`VIGS_DEPOT`, `11-ranger.js`). Le téléphone prend lui-même une vignette d'un modèle qui n'en a pas de prête, ou dont le nombre de triangles a changé ; de deux vignettes on montre la plus récente. Le temps de fabrication sert à `ouvrirModele()` (`11-liste.js`) : un gros modèle (plus de 150 ms, les dragons, les six requins) montre sa vignette et « Préparation du modèle… » pendant qu'il se fabrique ; un modèle déjà vu reste prêt (les 60 derniers, `04-etat.js`) |
| `dessin/manifest.webmanifest`, `icon-*.png`, `icones.py` | l'appli installable sur l'écran d'accueil (nom « Abtest Atelier ») ; `python3 dessin/icones.py` redessine les icônes |

Pour changer quelque chose : modifie les fichiers de `dessin/src/` (jamais les pages fabriquées), puis `python3 dessin/fabriquer.py` et `node dessin/test.js` (environ 2 minutes : les modèles, puis l'interface comme sur un iPhone 13), regarde le résultat avec une capture Playwright (profil `iPhone 13` de Playwright, portrait et paysage) puis publie comme au § 2, point 3 (**sources et pages fabriquées ensemble**). Les pages restent des fichiers autonomes (pas de réseau, pas de service worker). Le style de code du § 7 vaut aussi ici. **Attention aux noms** : les fichiers `src/js/` partagent une même fonction, donc leurs noms ; une nouvelle `function x()` qui porte le nom d'une autre l'écrase sans aucune erreur (cherche le nom avec `grep` avant).

**Une seule règle : ne casse ni `node dessin/test.js` ni `atelier/publier.sh`** (qui appelle `dessin/fabriquer.py` à chaque publication ; il doit toujours finir sans erreur). Le jeu publié (`index.html` à la racine) ne doit pas changer à cause de l'Atelier.

## 10. Planche, l'appli de dessin 2D (`dessin/planche.html`)

Planche est l'appli de dessin du dessinateur (faite le 24/11 comme une page claude.ai, entrée dans l'Atelier le 29/11). C'est une page à part, dans le même dossier que l'Atelier : elle reste dans le périmètre de l'appli Atelier installée (même `manifest.webmanifest`) et s'ouvre donc dedans, sur Android aussi.
- **L'ouvrir** : bouton ✏︎ « Dessiner » de la barre du haut de l'Atelier (en portrait, juste le crayon), ou ⋯ Plus → « Dessiner ». Le bouton « ‹ Atelier » de sa galerie ramène à la page d'où l'on vient (`planche.html?de=toit.html`…).
- **Ce qu'on y fait** : une galerie rangée par héros (le « dossier ») et par posture ; un éditeur avec pinceaux, gomme, remplissage, pipette, formes, lasso, Transformer, calques (opacité, fusion, calque de référence), pelure d'oignon, vue miroir. Gestes : deux doigts pour zoomer et tourner, **tape à deux doigts = annuler**, trois doigts = rétablir. Un stylet est reconnu tout seul (les doigts servent alors à naviguer).
- **Stockage : tout reste sur le téléphone** (IndexedDB, base `planche` : `dessins`, `blobs`, `brouillons` de secours), avec `navigator.storage.persist()` au démarrage ; la galerie l'écrit en clair. Rien ne part sur internet tant qu'il n'envoie pas : **tu ne vois ses dessins que quand il les envoie**.
- **Exporter** (menu ⋯ d'un dessin) : PNG, JPEG ou ZIP des calques, par de vrais téléchargements (`<a download>`, dans « Téléchargements »). Le ZIP est fabriqué sur place (`zipBlob`, sans bibliothèque).
- **« Envoyer à Frédéric »** (menu ⋯ d'un dessin) : un PNG transparent, sans les calques masqués ni les calques de référence, recadré au plus près, nommé `<héros>_<posture>.png` ; il choisit `heros`, `batiments`, `cartes` ou `divers`. Planche télécharge le PNG sur le téléphone, puis donne le lien de la page d'envoi de GitHub sur `dessin/images/<sous-dossier>` (la même adresse que « Envoyer un dessin » : `LIEN_DESSIN` dans `src/js/12-plus.js`, recopiée par `fabriquer.py`). Le dessin passe « À valider ». Ensuite, tu le récupères comme au § 5.
- **« Dessiner par-dessus »** (📷 de l'Atelier) : la vue 3D passe à Planche par IndexedDB (base `atelier-passage`, clé `capture` : déposée par `src/js/10-photo.js`, reprise et effacée par `src/planche/js/03-stockage.js`). Planche crée un dessin « Par-dessus : <modèle> » (dossier : le héros ou le bâtiment ; posture : `par-dessus`, ou `niveauN` pour un bâtiment) avec la capture en calque de référence à 50 %, en mode Transformer ; après « Valider », on dessine sur « Calque 1 ».
- **Sources** : `dessin/src/planche/page.html` (squelette), `style.css`, `js/01…20-*.js` (assemblés dans l'ordre des numéros, dans un seul bloc `'use strict'`). `python3 dessin/fabriquer.py` fabrique `dessin/planche.html` : ne l'écris jamais à la main. Le code, hérité de l'appli d'origine, est dense : garde ce style, avec des commentaires `//` en français sur leur propre ligne. Pas de réseau : l'original chargeait des polices Google et JSZip, ils ont été retirés ; n'en remets pas.
- **Test** : `dessin/test-planche.js`, lancé par `node dessin/test.js` : comme sur un Pixel 7 (portrait et paysage, vrais gestes tactiles, petit serveur local) : tracer, annuler à deux doigts, calques, enregistrer, rouvrir, exporter, envoyer, « Dessiner par-dessus », retour à l'Atelier, aucune requête vers internet. `window.PLANCHE.etat()` lui donne l'état de Planche (calques, pixels dessinés…).

## 11. Le mode « Retoucher » : le dessinateur peaufine tes modèles à la main

L'idée du dessinateur : **tu fais le gros du travail** (un modèle 3D en code, d'après ses photos), **il peaufine à la main** dans l'Atelier, sur son téléphone, comme dans Blender, puis **tu recopies ses retouches dans le code**. Tu es sa passerelle.

- **L'ouvrir** : ⋯ Plus → « 🛠 Retoucher ce modèle (pièces et points) ». Ses deux barres remplacent celles de la visionneuse ; « ✓ Fini » ramène à la visionneuse.
- **Ce qu'il y fait** :
  - mode **Pièces** : toucher une pièce la choisit (arêtes orange) ; outils **Vue** (un doigt tourne la vue), **Déplacer**, **Tourner**, **Taille** (un doigt qui glisse) ; **X / Y / Z** bloquent un axe (Y = la hauteur ; pour Taille, ce sont les axes de la pièce) ; **Couleur** (couleurs de l'élément, palette `K.PAL`, ou n'importe quelle couleur), **Copier**, **Suppr.**, **Forme** (cube, cylindre, cône, boule, pierre, pyramide, toit, et l'**œil triangulaire** : « Œil », un cadre en relief, pointe vers l'extérieur, retourné à gauche et doublé en miroir, puis « Verre d'œil », qui se pose tout seul dans le creux de l'œil choisi) ;
  - mode **Points** (comme le mode Édition de Blender) : les sommets de la pièce choisie (ronds blancs) ; il en touche un ou plusieurs (Tous / Aucun), puis Déplacer, Tourner ou Taille ;
  - **Miroir** : la pièce jumelle de l'autre côté (axe X, d'après le modèle d'origine) bouge en miroir exact ; les points aussi ; une forme ajoutée loin du centre est doublée de l'autre côté ;
  - **↶ / ↷** : annuler, rétablir. Deux doigts : zoom et déplacement de la vue, toujours.
- **Ce qu'on appelle une pièce** : un objet d'un constructeur `K` (un `b.add(…)`), dans l'ordre où le code l'ajoute. `body:12` = partie `body` (ou le constructeur seul), **13e objet** (`items[12]`) ; `armR:3` = partie `armR` d'une recette à parties. `+0`, `+1`… = les pièces qu'il a ajoutées. **Un point** = un sommet de la forme de la pièce, les sommets à la même place étant soudés (numéro = place dans la liste des positions distinctes, dans l'ordre de `shape.v`).
- **Une retouche vise une variante** : niveau, armé, choix en liste (`lvl=3`, `arme=1`, `-` s'il n'y en a pas), **jamais l'élément** (la géométrie d'un héros est la même dans les six éléments). Elle porte l'**empreinte** du modèle (parties, objets, matrices, formes) : **dès que le code du modèle change, elle ne s'applique plus** (l'Atelier le dit), pour ne jamais retoucher deux fois.
- **Stockage** : sur le téléphone (`localStorage`, clé `atelier.retouches`), gardé quand il ferme l'appli. « 🛠 » devant le nom = modèle montré avec ses retouches. Le panneau Infos dit d'où elles viennent.
- **L'envoi** : ⋯ → « Envoyer mes retouches à mon Claude » télécharge `<clé>.json` (par exemple `hero.roc.json`), puis donne le lien de la page d'envoi de GitHub sur **`dessin/retouches/`** (même principe que « Envoyer un dessin »). Il te dit « j'ai envoyé des retouches ».

**Ce que tu fais quand il a envoyé des retouches** :
1. `git pull --rebase origin main`, lis `dessin/retouches/<clé>.json`. `python3 dessin/fabriquer.py` les montre dans l'Atelier pour tous (et pour tes captures : `dessin/index.html#m=<clé>`, comme au § 6).
2. Dans le fichier, pour chaque variante : `pieces` (par pièce : `M` = sa nouvelle matrice 3×4 en lignes, comme `K.trs`, **dans le repère du modèle** ; `c` = sa couleur, `'#rrggbb'` ou `'el:main'`/`'el:dark'`/… = `ctx.P.main`… ; `x: 1` = supprimée ; `pts` = sommets déplacés : `{ numéro: [dx, dy, dz] }` **dans le repère de la forme**, avant sa matrice), `ajouts` (`{id, part, de: 'body:12'}` = copie de cette pièce, ou `{id, part, forme: 'cube'…}` ; `m` = sa matrice de départ, puis ses retouches dans `pieces[id]`). Les formes `oeil` et `verre` sont fabriquées par `formeOeil(false)` et `formeOeil(true)` de `dessin/src/js/12-retouche.js` : recopie cette fonction dans le fichier du modèle (ombrage lisse : `flat: false, jit: 0` ; le verre est blanc pur et sans ombre : `ch: 'g'`, `c: 0xffffff`) ; un œil placé à gauche a une matrice retournée (taille X négative), et `detail` (pour t'aider : pour chaque pièce, `avant` = place d'origine en position / rotation en degrés / taille, couleur, triangles ; `apres` = nouvelle place).
3. **Recopie-les dans le code**, en proposition dans `dessin/modeles/<jeu>/` (§ 3 bis ; copie d'abord le fichier du jeu s'il n'y est pas) : retrouve chaque pièce par son rang dans les `add` (le plus simple : charge le modèle dans Node avec `atelier/gfx/kit.js` et affiche `items[i].m` et `items[i].o.c`) ; change ses `p`, `r`, `s` (si la pièce est dans un `group`, ramène la matrice dans le repère du groupe), sa couleur, ou enlève-la ; ajoute les nouvelles pièces **à la fin** (pour ne pas décaler les autres) ; pour des points déplacés, fabrique la forme modifiée dans le code (copie de `shape.v` dont tu décales les sommets soudés). Garde les règles du § 4 (emprise, porte, collisions, budget) : si une retouche les casse, dis-le au dessinateur plutôt que de la recopier telle quelle.
4. Vérifie avec une planche d'aperçu (§ 6) que ta proposition ressemble à sa retouche, puis **supprime `dessin/retouches/<clé>.json`** (l'empreinte a changé : elle ne s'appliquerait plus de toute façon), note-le dans `JOURNAL.md` et publie (§ 2). Ses retouches restées sur son téléphone deviennent « anciennes » d'elles-mêmes.

**Le code** : `dessin/src/js/12-retouche.js` (données, application des retouches dans `fabrique()`, outils, calque des arêtes et des points, envoi). La cuisson y est **recopiée de `K.bake`** (`cuire`, pour savoir où finit chaque pièce) : si `kit.js` change sa cuisson, recopie-la ; `dessin/test-retouche.js` vérifie qu'elle donne exactement les mêmes sommets que `K.bake` sur un modèle de chaque page. `fabriquer.py` ajoute juste après le kit une ligne qui fait retenir sa graine à `K.make` (`b.seed`), et injecte `dessin/retouches/*.json` (`RETOUCHES_DEPOT`). Le test : `dessin/test-retouche.js` (Pixel 7, portrait et paysage, vrais gestes), lancé par `node dessin/test.js`.
