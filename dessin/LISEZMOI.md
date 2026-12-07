# Atelier du dessinateur — mode d'emploi pour toi, le Claude du dessinateur

Tu démarres à froid : lis ce fichier en entier avant de toucher à quoi que ce soit. Tu travailles pour **le dessinateur**, un ami de Frédéric (le propriétaire du jeu). Réponds-lui en français, simplement.

Depuis le 07/12, Frédéric se fait appeler **« Grand Dieu tout-puissant »** : c'est ce nom qu'affichent les boutons de l'Atelier (« Envoyer à Grand Dieu tout-puissant »…) ; garde-le dans les textes que tu ajoutes.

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
- Le jeu est joué sur téléphone (iPhone surtout) : tout ce que tu fais doit rester lisible de loin. Pas de limite de triangles (§ 4.1).

## 2. Règles Git (obligatoires)

**Tu publies toi-même, sans demander à personne.** Tu travailles directement sur `main` : ce que tu pousses apparaît dans l'Atelier en ligne (https://24hpj7ngmc-sketch.github.io/Abtest/dessin/) en quelques minutes. Le jeu lui-même ne change pas : tu ne touches à aucun de ses fichiers (§ 3).

1. Au début de chaque tâche : `git checkout main && git pull --rebase origin main` (Frédéric et son Claude poussent aussi sur `main`).
2. Ne touche qu'à ce que permet le § 3. **Ne lance jamais `atelier/publier.sh`** et ne modifie jamais `index.html` à la racine : c'est le jeu publié.
3. **Avant chaque push**, dans cet ordre :
   ```bash
   python3 dessin/fabriquer.py            # refait dessin/index.html, toit.html, ile.html, planche.html et dessin/lots/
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
   **Si ce commit change un modèle de `dessin/modeles/` ou ajoute un dessin dans `dessin/images/`** : juste après le commit (avant le push), refais les pages et range-les dans le même commit : `python3 dessin/fabriquer.py && git add dessin/*.html && git commit --amend --no-edit`. Les dates de « Reprendre » (« Modifié par Claude », « Dessin envoyé ») viennent des commits : avant le commit, ton changement n'a pas de date. `--amend` garde la date du commit, donc les pages ne bougent plus ensuite (ni quand Frédéric publie).
4. Jamais de `push --force`, jamais de réécriture de l'historique. Si le push est refusé ou qu'un conflit touche autre chose que les pages fabriquées : arrête-toi et dis-le au dessinateur (il demandera à Frédéric).
5. Ne commite pas de captures lourdes en dehors de `dessin/images/`.
6. **D'où vient chaque modèle** (demandé par Frédéric le 03/12) : chaque modèle que tu fais ou changes dans `dessin/modeles/` porte, **sur une seule ligne**, sa fiche d'origine :
   ```js
   MODELS['requin.eau'].origine = { de: 'main', dessin: 'divers/requin-eau-croquis.jpg' };
   ```
   `de` : `'main'` (fait d'après un dessin à la main du dessinateur, envoyé dans `dessin/images/` ; `dessin` = son chemin dans `dessin/images/`, comme pour `.dessins`), `'app'` (d'après un dessin fait dans l'appli : Planche, une scène) ou `'claude'` (ton idée, sans dessin de lui : une Suggestion). L'Atelier en fait son **parcours**, « À la main → Claude », puis « → Retouché » s'il le retouche dans l'appli : dans la liste (colonne ORIGINE et filtre), en haut du ⋯ et du panneau Plus. **Depuis l'étape 7, le croquis nommé par `dessin` est l'AVANT de la carte du modèle dans les « Dernières avancées » de l'accueil** (sinon le premier de `.dessins` ; sans l'un ni l'autre, la case dit « pas de croquis ») : lie toujours le croquis au modèle. Trois origines, trois couleurs : À la main (sable `#e0a96d`, une main), Dans l'appli (cyan `#38bdf8`, un crayon), Claude (violet `#a78bfa`, une étincelle). Sans cette ligne, l'Atelier devine : une proposition avec `.dessins` = À la main → Claude ; sinon Claude. La ligne `origine` ne compte ni comme une modification (Dernières avancées, Modifiés) ni comme une version (Comparer) : tu peux l'ajouter à un vieux modèle sans le faire remonter. Exemples : `lobby/dragon.js`, `lobby/requin.js` (code : `src/js/12-origine.js`).
7. **Sa catégorie** (étape 4 de l'Atelier pro, 03/12) : dans la page 3D, chaque proposition de `dessin/modeles/` est rangée dans sa vraie catégorie (il n'y a plus de catégorie « Propositions » ; ses nouveautés sont dans la tuile « Récemment »). Donne-la **sur une seule ligne**, à côté de la fiche d'origine :
   ```js
   MODELS['requin.eau'].categorie = 'Créatures';
   ```
   Une catégorie du catalogue, par son nom court (celui des tuiles : « Bâtiments », « Héros », « Créatures »…) ou complet ; ou un nom nouveau : la catégorie est alors **créée pour tous les téléphones**, avec l'icône d'un cube, ou celle que tu choisis (une seule fois suffit, sur un de ses modèles) : `MODELS['clé'].categorieIcone = 'creature';` (les 16 icônes : `creature`, `personne`, `maison`, `immeuble`, `epee`, `bouclier`, `arbre`, `bateau`, `boite`, `etincelle`, `horloge`, `globe`, `cube`, `calques`, `image`, `crayon` ; liste `ICONES_CAT` de `src/js/12-volet.js`). **Sans cette ligne : « Créatures »** (les dragons et les requins y sont). Comme `origine`, ces lignes ne comptent ni comme une modification (Reprendre, Récemment) ni comme une version (Comparer). Sur son téléphone, le dessinateur peut toujours ranger un modèle ailleurs (⋯ › « Changer de catégorie… ») : son choix gagne, sur ce téléphone seulement. Exemples : `lobby/dragon.js`, `lobby/requin.js` (code : `categorieBase()`, `src/js/11-ranger.js`).
8. **Une fiche en attente devenue un modèle** (étape 5 de l'Atelier pro, 03/12 ; étape 11, 05/12 : « du dessin à la 3D ») : sur son téléphone, « ＋ Nouveau modèle » › « Partir d'une photo » ou « Importer un dessin 2D », ou, dans Planche, le ⋯ d'un dessin › **« Faire en 3D… »**, crée une **fiche en attente** (pas encore de 3D) avec un code de six signes, par exemple `F7K2QX`. Il te l'envoie en un geste (« Envoyer à mon Claude » : le partage du téléphone) : **l'image** `fiche-F7K2QX-<nom>.png` (ou `.jpg`) **et un message tout prêt**, par exemple :
   ```
   Fiche F7K2QX : fais ce dessin en 3D.
   Nom : Dragon, type feu · catégorie Créatures · Île céleste.
   1. D’abord, pose-moi toutes tes questions d’un coup, numérotées, avec pour chacune ta proposition (je réponds « ok » ou je change) :
      – les couleurs de chaque partie ;
      – sa taille à côté d’un joueur de 1,70 m ;
      – ce que le dessin ne montre pas (le dos, les côtés, le dessous) ;
      – symétrique ou pas ;
      – ce qui bouge, et comment (flotte, marche, respire…) ;
      – le rendu : dessin animé (cel shading) ou normal, lisse ou en facettes ;
      – les détails qui peuvent se lire de deux façons (un trait, un accessoire, un motif).
      Ne devine pas : si une réponse manque, redemande.
   2. Puis montre-moi ici des croquis de ce que tu vas faire : de face, de profil, de dos et de trois quarts, en couleurs, à côté d’un personnage de 1,70 m. Tant que je n’ai pas dit « ok », refais les croquis : pas de 3D avant.
   3. Une fois validé, range le dessin seul dans dessin/images/divers/fiche-F7K2QX-dragon-type-feu.png : le haut à gauche de l’image jointe, 1720 × 1341 px, sans le cadre « Pour Claude ».
   4. Fabrique le modèle (une proposition de dessin/modeles/, LISEZMOI § 3 bis), avec ces lignes (LISEZMOI § 2, points 6 à 8) :
      fiche = 'F7K2QX' ; origine = { de: 'app', dessin: 'divers/fiche-F7K2QX-dragon-type-feu.png' } ; categorie = 'Créatures'.
   5. Publie : le modèle prend la place de la fiche tout seul dans mon Atelier.
   ```
   **Depuis le 06/12, ce message est aussi écrit sur l'image**, dans un cadre « Pour Claude » sous le dessin : l'appli Claude d'Android envoie l'image toute seule et jette le texte du partage (vu sur son téléphone). Lis-le sur l'image si tu ne l'as pas en texte. Le dessin est le haut à gauche de l'image, à la taille donnée à l'étape 3 : range-le seul, sans le cadre (par exemple `python3 -c "from PIL import Image; Image.open('jointe.png').crop((0, 0, 1720, 1341)).save('dessin/images/divers/fiche-….png')"`).
   Fais ce qu'il dit, dans l'ordre. **D'abord tes questions**, toutes d'un coup, numérotées, chacune avec ta proposition (depuis le 06/12 : les sept points du message ; ne devine pas, redemande ce qui manque). **Puis tes croquis**, dans la conversation : de face, de profil, de dos et de trois quarts, en couleurs, à côté d'un personnage de 1,70 m ; refais-les tant qu'il n'a pas dit « ok ». **Attends sa validation : pas de 3D avant** (demandé par Frédéric le 05/12, pour que tout le monde soit d'accord et qu'il n'y ait pas de malentendu). Ensuite : range l'image à ce chemin (le dossier vient de la catégorie : `heros/`, `batiments/`, `cartes/`, sinon `divers/`), fais le modèle, mets les trois lignes. Avec `origine.dessin`, le croquis est l'AVANT de Comparer et des « Dernières avancées ». S'il n'y a que l'image sans le cadre « Pour Claude » (une fiche envoyée avant le 06/12), demande-lui de coller le message : il est aussi copié sur son téléphone. Quand tu fais son modèle 3D (une proposition, § 3 bis), ajoute **sur une seule ligne**, à côté de son origine et de sa catégorie :
   ```js
   MODELS['chevalier.glace'].fiche = 'F7K2QX';
   ```
   À la prochaine ouverture de l'Atelier, la fiche disparaît de son téléphone et ton modèle prend sa place (dans ses projets aussi) ; le dessin de Planche affiche « 3D prête » et « Voir en 3D », et le ⋯ du modèle « Voir le dessin » (le lien est gardé sur son téléphone : localStorage `atelier.fichesfaites`). Origine : `{ de: 'main', dessin: '<chemin dans dessin/images/>' }` pour une photo, `{ de: 'app' }` pour un dessin de Planche ; sa catégorie : celle qu'il a choisie (elle est dans son message, sinon demande-la).
9. **Les lots des îles** (étape 5) : `fabriquer.py` écrit aussi `dessin/lots/index.js`, `toit.js` et `ile.js` (les modèles, propositions et catalogue de chaque île, pour le projet « Tout » de la page 3D ; § 9). Ce sont des fichiers fabriqués comme les pages : ne les écris jamais à la main, et range-les avec elles (`git add dessin/*.html dessin/lots/`).

## 3. Ce que tu peux modifier, et ce que tu ne touches pas

Tu peux modifier **tout le dossier `dessin/`**, et rien d'autre :
- l'Atelier (la visionneuse) : interface, outils, réglages (§ 9) ;
- **`dessin/modeles/`** : tes modèles 3D (§ 3 bis) ;
- `dessin/images/` : **réservé à ses dessins** (pas de code, pas de fichiers techniques) ; `dessin/JOURNAL.md` : à tenir à jour.

Tu ne touches à **aucun fichier du jeu** : ni les modèles du jeu (`atelier/gfx/models/`, `jeux/dt/gfx/models/`, `jeux/ile/gfx/models/`, y compris `kit.js` et `shared.js`), ni les règles et l'interface (`atelier/src/`, `jeux/*/regles/`, `jeux/*/interface/`…), ni `index.html` à la racine, ni les tests du jeu, les `build.py` et les scripts `*.sh` (sauf `atelier/publier.sh`, pour y garder la ligne qui fabrique l'Atelier, § 9). Ces fichiers, tu peux les **lire** autant que tu veux.

## 3 bis. Tes modèles : des propositions, dans `dessin/modeles/`

Un modèle que tu fais ou changes vit dans **`dessin/modeles/<jeu>/`** : `lobby/` (l'île céleste : bâtiments, héros, armes, décors), `toit/` (Dernier Toit), `ile/` (L'Île des Cinq). L'Atelier les charge **après** les modèles du jeu :
- **changer un modèle du jeu** : copie son fichier d'origine dans ton dossier (`cp atelier/gfx/models/taverne.js dessin/modeles/lobby/taverne.js`) et modifie la copie. Elle redéfinit la même clé (`MODELS['vil.taverne']`) : l'Atelier montre ta version, avec ✏️ devant le nom, et le panneau ⋯ a un bouton pour comparer avec la version du jeu ;
- **un nouveau modèle** : un nouveau fichier avec une nouvelle clé (`MODELS['vil.forge'] = ctx => { … }`) ; il apparaît dans la tuile « Récemment » de la page 3D (avec la date de son commit) et dans sa catégorie (`.categorie`, plus bas ; sinon « Créatures ») ;
- un nouveau modèle peut donner son nom dans la liste (`MODELS['clé'].nom = '…'`), sa vue de départ (`.az` et `.el` en degrés, `.zoom` : 0,5 = deux fois plus près ; `.sol = 0` : dans le ciel, sans sol ; `.ref = 0` : sans le repère de 1,70 m ; exemple : `lobby/dragon.js`) et venir en plusieurs **exemplaires** (`MODELS['clé'].exemplaires = 6`, de 2 à 6) : l'Atelier lui met les boutons 1 à 6 et « Tous », comme les niveaux d'un bâtiment (le numéro arrive dans `ctx.lvl`), et l'ouvre avec tous ses exemplaires côte à côte (étiquettes « N° 1 »…) ; le mode Retoucher retouche chaque numéro à part. Exemple : `lobby/requin-six.js` ; il peut aussi demander le rendu **cel shading** (façon dessin animé : deux aplats tranchés, lumière / ombre, ombres portées sur lui-même et dans les creux, contour noir de dessin) : `MODELS['clé'].cel = true`, ou `{ seuil, lumiere, ombre, creux, contour, couleurContour }` (valeurs par défaut dans `dessin/src/js/05-cel.js`). Seulement dans l'Atelier : le jeu a son propre rendu. Exemple : `lobby/requin-lisse.js` ;
- chaque fichier est chargé seul, dans sa propre fonction : il voit `K`, `SH` et `MODELS`, mais ses `const` ne gênent pas ceux du jeu ; une faute de syntaxe ne casse que lui (et fait rater `dessin/test.js`).
- **ses dessins** pour « ⇆ Comparer » (§ 9, `12-comparer`) : `MODELS['clé'].dessins = ['divers/dragon-feu-croquis.png', …]` (chemins dans `dessin/images/`, le premier sert d'« Avant »). Sans liste, l'Atelier prend les dessins dont le nom commence comme la clé (`requin.eau` → `requin-eau-…`). Exemple : `lobby/dragon.js` ;
- **la suite d'un autre modèle** (une tête 2, une version lissée…) : `MODELS['dragon.feu.v2'].depuis = 'dragon.feu'`. « Comparer » montre alors tout le chemin, du premier dessin au dernier modèle (Avant = le premier dessin, Pendant = le modèle d'avant tel qu'il est, Après = le dernier) ; `MODELS['clé'].court = 'Dragon tête 2'` donne son nom sur les étiquettes. Exemples : `lobby/dragon.js`, `lobby/requin-lisse.js` ;
- **d'où il vient** : `MODELS['clé'].origine = { de: 'main', dessin: 'divers/….jpg' };`, sur une seule ligne (la règle est au § 2, point 6) ;
- **sa catégorie** : `MODELS['clé'].categorie = 'Créatures';` (et, pour une catégorie nouvelle, `.categorieIcone = 'creature'`), sur une seule ligne (la règle est au § 2, point 7) ;
- **un héros proposé** (un personnage jouable, fait comme les six héros : recette `jambes`, `mainD`, `labelY`, `pas`, `ctx.el`, `ctx.arme`, § 4.2) : `MODELS['clé'].heros = true` lui donne dans l'Atelier les réglages Élément et Armé des héros ; `.el0 = 'neutre'` (ou `'feu'`…) : l'élément à l'ouverture. Exemple : `lobby/gg.js` (code : `heros()` de `02-catalogue.js` et `12-lots.js`).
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

**Pas de limite de triangles** (Frédéric, 06/12 : « Supprime les limites ! ») : ne réduis pas un modèle pour son nombre de triangles, et ne l'allège pas « pour le jeu », sauf si Frédéric ou le dessinateur te le demande. Les chiffres ci-dessous sont seulement des repères (mesurés le 1/12, niveau 1 → niveau 6, la visionneuse les affiche aussi) :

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

(Cathédrale : même nombre de triangles aux niveaux 1 et 2.) Héros du jeu : 2 000 à 3 100 triangles (voir § 4.2), un repère, pas une limite. Pour comparer les six niveaux d'un coup : visionneuse, « Les 6 niveaux côte à côte », ou `node atelier/gfx/preview.js … lvl=N` (§ 6).

### 4.2 Les héros

Six héros : **Braise** (feu, `braise.js`), **Roc** (terre), **Sylve** (bois), **Volt** (élec), **Ondine** (eau), **Zéphyr** (vent). Les **originaux** sont dans `atelier/gfx/models/<héros>.js` (clé `hero.<héros>`). Chacun :
- prend toute sa palette de `ctx.el` (`K.EL[ctx.el]` : le joueur peut jouer chaque héros dans n'importe quel élément ; la visionneuse a le réglage « Élément ») ;
- a une variante **armée** `ctx.arme` : bras le long du corps, sans la magie du poing, bouclier dans le dos (réglage « Armé ») ;
- renvoie la **recette** que le jeu lit : `jambes` (nombre de premiers objets de `body` qui sont les jambes, la droite d'abord), `mainD` (nombre d'objets du bras droit à garder quand il tient une arme : ce qui suit est tenu en main), `labelY` (hauteur de l'étiquette du nom), `pas` (amplitude de marche, 1 par défaut ; une longue robe en veut moins). Ne change pas leur sens ; si tu changes le nombre d'objets, **recompte-les**.
- regarde vers **−Z**, mesure environ 1,85 à 2,3 m (le joueur : 1,70 m), origine aux pieds.

Les copies dans les autres jeux (`jeux/dt/gfx/models/`, `jeux/ile/gfx/models/`) sont identiques à l'original et recopiées par le Claude de Frédéric (`atelier/outils/communs.sh`). **Toi, tu proposes un héros dans `dessin/modeles/lobby/`** (copie de `atelier/gfx/models/<héros>.js`) : il se voit dans l'onglet Île céleste ; s'il entre dans le jeu, il sera recopié partout. Pareil pour les armes en main (`vm.*`, original `jeux/dt/gfx/models/mains.js`) : propose-les dans `dessin/modeles/toit/`.
Triangles des héros du jeu, pour repère (nu / armé ; pas une limite, voir § 4.1) : Braise 2 704 / 2 516 · Roc 2 507 / 2 367 · Sylve 2 318 / 2 134 · Volt 2 192 / 1 888 · Ondine 2 850 / 2 506 · Zéphyr 3 069 / 2 561.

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

**Comment les vrais dessins arrivent.** Le dessinateur prend son dessin en photo avec son téléphone et le dépose lui-même par le bouton **« Envoyer un dessin »** de l'Atelier (le panneau ⋯ de la vue, rubrique Aide). Ce bouton ouvre la page d'envoi de fichiers de GitHub, dossier `dessin/images/` sur `main` : il choisit le sous-dossier (`heros/`, `batiments/`, `cartes/` ou `divers/`) et valide. Toi :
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

Un doute sur une règle du jeu, une collision, un branchement : **demande à Frédéric** (il demandera à son Claude). Mieux vaut une question qu'un bâtiment dont la porte ne s'ouvre plus.

## 9. Faire évoluer l'Atelier (la visionneuse)

L'Atelier t'appartient : interface, outils, nouvelles vues, nouveaux réglages… tu peux tout changer dans `dessin/`. Où est chaque morceau (tout est en sources lisibles et commentées ; les pages `dessin/index.html`, `toit.html`, `ile.html` et `planche.html` sont **fabriquées**, on ne les écrit jamais à la main) :

| fichier | rôle |
|---|---|
| `dessin/fabriquer.py` | assemble chaque page : moteur `three-lite` + kit `K` + modèles du jeu (dans le même ordre que le jeu) + code de la visionneuse + catalogue ; puis Planche (`planche.html`, § 10) |
| `dessin/src/catalogue.py` | **la liste des modèles** : groupes, noms français, type de réglage (niveaux, élément, armé, choix en liste), emprise, angle de départ. C'est ici qu'on ajoute ou renomme un modèle |
| `dessin/src/page.html` | le squelette HTML (titre, balises d'appli, zones de la page) |
| `dessin/src/style.css` | l'apparence (téléphone d'abord ; la colonne de droite en paysage) |
| `dessin/test.js` | le test : affiche chaque entrée du catalogue (niveaux 1 et 6, deux éléments, toutes les combinaisons de choix), puis essaie l'interface comme sur un iPhone 13 (portrait et paysage : la liste de la page 3D qui défile, la recherche, niveaux, suivant, options, renommer, tirer pour rafraîchir, panneau ⋯, menu Photo). Il utilise WebKit s'il est installé, sinon Chromium. Il lance ensuite `dessin/test-planche.js`, `dessin/test-retouche.js`, `dessin/test-outils.js` (accueil, rangement, scènes, comparer, la vue par le ⋯, inspiration, comme sur un Pixel 7 ; et l'étape 2 : dossiers devenus projets, Modifiés, origines, projets, Organiser au doigt, rechargement de chaque écran ; et l'étape 7 sur un iPhone 13 : les Dernières avancées, leurs touches, deux captures `avancees-*.png` ; et l'étape 8 : tirer pour actualiser, glisser entre Accueil, 3D et 2D) `dessin/test-page3d.js` (l'étape 3, comme sur un iPhone 13 et un Pixel 7, portrait et paysage : en-tête, vitrine de hauteur fixe, ◀ ▶, tuiles, bande collée, l'éditeur, Retoucher, Comparer, scène, 44 px, rien qui dépasse) et `dessin/test-volet.js` (l'étape 4, mêmes téléphones : le volet au doigt, de côté et en hauteur, les points, Récemment et ses dates, les projets, les trois îles, Nouvelle création (les trois façons), ＋ Catégorie, Changer de catégorie, Modifier, le champ `categorie`, le rechargement, le paysage). Pendant les tests, la vitrine ne tourne pas (`atelier.vitrine` = `fixe`). `SEUL=page3d node dessin/test.js` ne refait qu'une partie (`modeles`, `interface`, `planche`, `retoucher`, `outils`, `page3d`, `volet`) |
| `dessin/src/planche/`, `dessin/test-planche.js` | Planche, l'appli de dessin 2D, et son test (§ 10) |
| `dessin/retouches/`, `dessin/test-retouche.js` | les retouches envoyées par le dessinateur, et le test du mode Retoucher (§ 11) |
| `dessin/scenes/` | les scènes partagées (`*.json`, voir `dessin/scenes/LISEZMOI.md`) : `fabriquer.py` les met dans les pages, chaque téléphone les reçoit une fois |
| `dessin/inspiration/` | les images des visuels d'inspiration de l'accueil (JPEG 960 × 600, légers) |
| `dessin/vignettes.js`, `dessin/vignettes/` | les vignettes prêtes d'avance (demandées le 02/12 : « précharge tous les modèles ») : une image 320 × 240 de chaque modèle des trois pages (`vignettes/<index|toit|ile>/<clé>.jpg`, angle de départ, au plus près, sans repère ni animation) et `vignettes/liste.json` (triangles, empreinte, temps de fabrication, date). `node dessin/vignettes.js` ne refait que les modèles changés (`--tout` : toutes) et enlève celles des modèles disparus ; `fabriquer.py` met la liste dans les pages (`VIGS_DEPOT`, `11-ranger.js`). Le téléphone prend lui-même une vignette d'un modèle qui n'en a pas de prête, ou dont le nombre de triangles a changé ; de deux vignettes on montre la plus récente. Le temps de fabrication sert à `ouvrirModele()` (`11-liste.js`) : un gros modèle (plus de 150 ms, les dragons, les six requins) montre sa vignette et « Préparation du modèle… » pendant qu'il se fabrique ; un modèle déjà vu reste prêt (les 60 derniers, `04-etat.js`) ; `node dessin/vignettes.js --versions` (étape 7) : l'image de la première version de chaque modèle de `dessin/modeles/`, dans `vignettes/versions/` (la case PENDANT des Dernières avancées) |
| `dessin/manifest.webmanifest`, `icon-*.png`, `icones.py` | l'appli installable sur l'écran d'accueil (nom « Abtest Atelier ») ; `python3 dessin/icones.py` redessine les icônes |


### L'Atelier aujourd'hui (05/12, après les étapes 1 à 11 de l'« Atelier pro »)

Une appli à part du jeu, au style « pro » (sombre neutre, accent bleu `#5b7cfa`, icônes au trait de `12-icones.js`, aucun émoji, 44 px au
moins pour tout ce qui se touche). Trois onglets dans l'en-tête, **Accueil | 3D | 2D**, et on glisse de l'un à l'autre au doigt
(`12-glisser.js`). Depuis le 07/12, un quatrième : **Direct** (§ 12), le modèle sur lequel un Claude travaille, qui se met à jour tout seul. Et un cinquième, entre la 2D et le Direct : **Studio** (§ 13), le tableau des créations et leurs six étapes. Tirer vers le bas en haut d'une page actualise (`12-rafraichir.js`) ; un rechargement rend le même écran (`12-ecran.js`).

**Le numéro de version** (demandé par Frédéric le 05/12) est dans l'en-tête, à gauche, juste après « Atelier » : « Atelier V9.7 » (le numéro 97, avec un point avant le dernier chiffre ; puis V9.8, V9.9, V10.0…). C'est le nombre de commits qui ont changé l'Atelier (`dessin/`, sans les pages fabriquées ni `lots/`), moins un (pour que la publication du format « 9.7 » soit la 9.7), plus un si des changements attendent leur commit : chaque publication a le sien, un de plus que la précédente. `fabriquer.py` le calcule (`numero()`, il l'affiche : « Atelier : version 97 ») et l'écrit dans les quatre pages (`NUMERO_ATELIER` : `01-base.js`, et `04-page2d.js` pour la 2D). **Rien à faire de ta part** : fabrique les pages juste avant ton commit, comme d'habitude (§ 2). Sans historique git, rien ne s'affiche. Si deux publications partent du même commit (la tienne et celle de Frédéric), elles peuvent avoir le même numéro. La suivante remet le compte juste.

| écran | ce qu'on y voit | fichiers |
|---|---|---|
| **Accueil** (`#accueil`) | recherche ; « Dernières avancées » (une carte étroite par création récente du dessinateur : AVANT son croquis, PENDANT la 1re 3D, APRÈS aujourd'hui) ; Projets (les trois îles et ses projets) ; Collections (Favoris, Récents, Mes créations, Scènes, Suggestions de Claude) ; Réglages | `13-accueil`, `13-accueil-liste` (les listes façon gestionnaire), `12-avancees`, `12-modifs` (« Modifiés », dans « Tout voir »), `12-organiser` |
| **Page 3D** (`#p3`) | « ＋ Nouveau modèle », la vitrine (155 px, coins arrondis, alignée sur le bouton, collée en haut quand on défile ; ◀ ▶, « Ouvrir »), le volet [ Catégories \| Projets ] (pages de 2 × 4 tuiles), la bande collée, la liste des modèles. « Tout » (les trois îles) en arrivant | `12-page3d`, `12-volet`, `12-lots` (« Tout » : les modèles des autres îles chargés à la demande), `12-nouveau` |
| **Éditeur 3D** (`body.editeur`, par « Ouvrir ») | la vue sur tout l'écran, avec tous les outils : Photo, ⋯ (le panneau Plus), Recentrer, Pause, les réglages du modèle, Retoucher, Comparer, Ajouter à une scène. Depuis l'étape 10, **Retoucher, Comparer et Scène ont la même finition** : barre du haut « ‹ Terminé » (bleu, retour à l'éditeur) · petite ligne en capitales · nom · boutons ; l'interrupteur (Pièces \| Points, Côte à côte \| Rideau \| Un par un) dessous ; l'outil choisi en bleu ; leurs feuilles (`#edsheet`) comme « Nouveau modèle » ; plus d'émoji (les origines de Comparer : icônes `main`, `etincelle`, `outil`, `globe`) | `12-vue`, `12-plus`, `09-dock`, `10-photo`, `12-retouche` (§ 11), `12-comparer`, `12-scenes` |
| **Page 2D** (`planche.html`) | la même page que la 3D, avec les dessins : « ＋ Nouveau dessin », la vitrine du dessin, le volet, la liste ; « Ouvrir » mène à l'éditeur de dessin (« ‹ Terminé » pour revenir). Depuis l'étape 11, le ⋯ d'un dessin a « Faire en 3D… » (une fiche pour son Claude, envoyée en un geste, puis son suivi) ; sa ligne dit où en est sa 3D (Fiche prête, Envoyé à ton Claude, 3D prête) et la vitrine a « Voir en 3D » quand le modèle est là (`src/js/12-fiche3d.js`, partagé avec l'Atelier). Depuis l'étape 10, l'éditeur de dessin a, en sombre, les gris et la police de l'Atelier (`--bg` #0e1014, `--sf` #15181d, Inter ; le thème clair reste), la barre du haut comme l'éditeur 3D, Outil \| Couleur \| Calques en interrupteur, l'outil choisi en bleu teinté | `src/planche/js/04-page2d.js`, `04-dessins.js`, § 10 |
| **Feuilles** (`#mmenu`) | les options d'un modèle (⋯ ou appui long), « Nouveau modèle », « Nouvelle création », « ＋ Catégorie », « Changer de catégorie… » | `11-options`, `11-ranger`, `12-nouveau`, `12-volet` |

**Les fichiers de `src/js/`** (assemblés dans l'ordre des numéros, dans une même fonction) :

| fichier | rôle |
|---|---|
| `01-base` · `02-catalogue` | constantes, petits outils, le catalogue injecté (`CAT`, `TOUS`) et les données du dépôt (`VIGS_DEPOT`, `DATES_DEPOT`, `PREMIERES_DEPOT`…) |
| `03-moteur` · `04-etat` · `05-cel` · `05-scene` · `06-camera` · `07-gestes` · `08-boucle` | la 3D : moteur, état (`S`) et fabrication d'un modèle (retouches comprises), rendu cel shading, scène, caméra, gestes, boucle de dessin |
| `09-dock` · `10-photo` | la rangée des réglages du modèle (éditeur) ; la photo et « Dessiner par-dessus » |
| `11-liste` | la liste plein écran (elle ne sert plus qu'à choisir un modèle pour une scène) et le modèle précédent / suivant |
| `11-options` · `11-ranger` | les options d'un modèle ; le rangement (favoris, projets, statuts, noms, catégories, vignettes) |
| `12-adresse` · `12-ecran` | l'adresse `#m=…` ; l'écran gardé pour un rechargement |
| `12-avancees` · `12-modifs` | « Dernières avancées » de l'accueil ; « Modifiés » (ce qui a été fait sur le téléphone) |
| `12-comparer` · `12-retouche` · `12-scenes` | Comparer (avant / pendant / après), Retoucher (§ 11), les scènes |
| `12-glisser` · `12-rafraichir` | glisser entre onglets ; tirer pour actualiser |
| `12-direct` | (07/12) l'onglet Direct (§ 12) : `direct/direct.json` relu toutes les 10 s, le modèle en cours, ses 5 dernières étapes |
| `12-icones` | les icônes au trait (partagées avec Planche par `fabriquer.py`) |
| `12-fiche3d` | (étape 11) les fiches « du dessin à la 3D », partagées avec Planche (`F3`) : le code, le message pour son Claude, l'envoi en un geste, le suivi, les fiches faites |
| `12-lots` · `12-nouveau` · `12-origine` · `12-organiser` | « Tout » ; « Nouveau modèle », mondes vierges et fiches en attente ; d'où vient chaque chose (À la main, Dans l'appli, Claude) ; ranger au doigt |
| `12-page3d` · `12-volet` · `12-plus` · `12-vue` | la page 3D ; son volet ; le panneau Plus ; l'espace 3D de l'éditeur (rail, aide, clavier) |
| `13-accueil` · `13-accueil-liste` · `13-demarrage` | l'accueil et ses listes ; le démarrage (et `window.VIS` pour les tests) |

**Ce qui est gardé sur le téléphone** (rien ne part sur internet) : localStorage `atelier.rangement` (favoris, projets, statuts, noms,
récents), `atelier.ordre`, `atelier.tuiles`, `atelier.ajouts`, `atelier.retouches`, `atelier.scenes`, `atelier.vitrine`, `atelier.fond`, `atelier.fiches` (les fiches en attente de la 3D) et `atelier.fichesfaites` (étape 11 : le lien dessin ↔ modèle)…
(un nouveau champ ou une nouvelle clé, jamais un format changé) ; sessionStorage `atelier.ecran.<page>`, `atelier.page3d.<page>` (le
rechargement) ; IndexedDB `planche` (les dessins de Planche), `atelier-fiches` (les photos des fiches) et `atelier-passage` (Dessiner par-dessus).

L'histoire de chaque étape (ce qui a été remplacé, et pourquoi) : `dessin/HISTORIQUE.md` et `dessin/JOURNAL.md`.

Pour changer quelque chose : modifie les fichiers de `dessin/src/` (jamais les pages fabriquées), puis `python3 dessin/fabriquer.py` et `node dessin/test.js` (environ vingt minutes : les modèles, puis l'interface, Planche, Retoucher, les outils, la page 3D et le volet), regarde le résultat avec une capture Playwright (profils `iPhone 13` et `Pixel 7` de Playwright, portrait et paysage) puis publie comme au § 2, point 3 (**sources et pages fabriquées ensemble**). Les pages restent des fichiers autonomes (pas de réseau, pas de service worker). Le style de code du § 7 vaut aussi ici. **Attention aux noms** : les fichiers `src/js/` partagent une même fonction, donc leurs noms ; une nouvelle `function x()` qui porte le nom d'une autre l'écrase sans aucune erreur (cherche le nom avec `grep` avant).

**Une seule règle : ne casse ni `node dessin/test.js` ni `atelier/publier.sh`** (qui appelle `dessin/fabriquer.py` à chaque publication ; il doit toujours finir sans erreur). Le jeu publié (`index.html` à la racine) ne doit pas changer à cause de l'Atelier.

## 10. Planche, l'appli de dessin 2D (`dessin/planche.html`)

Planche est l'appli de dessin du dessinateur (faite le 24/11 comme une page claude.ai, entrée dans l'Atelier le 29/11). C'est une page à part, dans le même dossier que l'Atelier : elle reste dans le périmètre de l'appli Atelier installée (même `manifest.webmanifest`) et s'ouvre donc dedans, sur Android aussi.
- **L'ouvrir** : le segment « 2D » de l'en-tête de l'Atelier (depuis l'étape 3 du 03/12, il remplace le ✏︎ de l'ancienne barre du haut), ou ⋯ → « Dessiner ». Depuis l'étape 9 (04/12), Planche s'ouvre sur sa **page 2D**, construite comme la page 3D (§ 9) : son en-tête (Accueil, 3D, Réglages) ramène à la page de l'Atelier d'où l'on vient (`planche.html?de=toit.html`…), comme un glissé de la page vers la droite.
- **Ce qu'on y fait** : la page 2D (catégories, projets, la liste ; le héros, le « dossier », et la posture d'un dessin sont dans sa ligne grise et se changent par ⋯ › « Dossier, posture et statut… ») ; un éditeur (« ‹ Terminé » ramène à la page) avec pinceaux, gomme, remplissage, pipette, formes, lasso, Transformer, calques (opacité, fusion, calque de référence), pelure d'oignon, vue miroir. Gestes : deux doigts pour zoomer et tourner, **tape à deux doigts = annuler**, trois doigts = rétablir. Un stylet est reconnu tout seul (les doigts servent alors à naviguer).
- **Stockage : tout reste sur le téléphone** (IndexedDB, base `planche` : `dessins`, `blobs`, `brouillons` de secours), avec `navigator.storage.persist()` au démarrage ; la page 2D l'écrit en clair, sous la liste. Rien ne part sur internet tant qu'il n'envoie pas : **tu ne vois ses dessins que quand il les envoie**.
- **Exporter** (menu ⋯ d'un dessin) : PNG, JPEG ou ZIP des calques, par de vrais téléchargements (`<a download>`, dans « Téléchargements »). Le ZIP est fabriqué sur place (`zipBlob`, sans bibliothèque).
- **« Envoyer à Frédéric »** (menu ⋯ d'un dessin) : un PNG transparent, sans les calques masqués ni les calques de référence, recadré au plus près, nommé `<héros>_<posture>.png` ; il choisit `heros`, `batiments`, `cartes` ou `divers`. Planche télécharge le PNG sur le téléphone, puis donne le lien de la page d'envoi de GitHub sur `dessin/images/<sous-dossier>` (la même adresse que « Envoyer un dessin » : `LIEN_DESSIN` dans `src/js/12-plus.js`, recopiée par `fabriquer.py`). Le dessin passe « À valider » (il garde le nom du fichier, champ `envoi`), puis « Envoyé » quand ce fichier est dans `dessin/images/` (à la publication suivante). Ensuite, tu le récupères comme au § 5.
- **« Dessiner par-dessus »** (le bouton Photo de la vue de l'Atelier, ou « Nouveau dessin › Dessiner par-dessus un modèle 3D », qui passe par là) : la vue 3D passe à Planche par IndexedDB (base `atelier-passage`, clé `capture` : déposée par `src/js/10-photo.js`, reprise et effacée par `src/planche/js/03-stockage.js`). Planche crée un dessin « Par-dessus : <modèle> » (dossier : le héros ou le bâtiment ; posture : `par-dessus`, ou `niveauN` pour un bâtiment) avec la capture en calque de référence à 50 %, en mode Transformer ; après « Valider », on dessine sur « Calque 1 ». Depuis l'étape 9, le dessin garde le modèle (`dessus` : la page, la clé, le nom) : il va dans Par-dessus et dans le projet de son île ; venu de « Nouveau dessin », il prend le nom, le projet et la catégorie choisis. Le Studio (§ 13, étape Concept) passe par la même porte avec un champ `studio` : une feuille guide, posée telle quelle (pas de mode Transformer), sur fond blanc, et un dessin qui garde `studio: { id, vue }`.
- **Sources** : `dessin/src/planche/page.html` (squelette), `style.css`, `js/01…20-*.js` (assemblés dans l'ordre des numéros, dans un seul bloc `'use strict'` ; depuis l'étape 9 : `04-page2d.js`, la page 2D, et `17-rafraichir.js`, tirer pour actualiser, en code lisible ; `fabriquer.py` met devant `src/js/12-icones.js` de l'Atelier, et devant `style.css` les règles de l'Atelier qu'il partage, `styles_atelier()`). `python3 dessin/fabriquer.py` fabrique `dessin/planche.html` : ne l'écris jamais à la main. Le code, hérité de l'appli d'origine, est dense : garde ce style, avec des commentaires `//` en français sur leur propre ligne. Pas de réseau : l'original chargeait des polices Google et JSZip, ils ont été retirés ; n'en remets pas.
- **Test** : `dessin/test-planche.js`, lancé par `node dessin/test.js` : comme sur un Pixel 7 (portrait et paysage, vrais gestes tactiles, petit serveur local) : tracer, annuler à deux doigts, calques, enregistrer, rouvrir, exporter, envoyer, « Dessiner par-dessus », la page 2D (l'en-tête avec « 2D » allumé, « ＋ Nouveau dessin » › « Toile blanche », « ‹ Terminé »), retour à l'Atelier par le segment « 3D », aucune requête vers internet. `window.PLANCHE.etat()` lui donne l'état de Planche (calques, pixels dessinés… ; `vue` vaut toujours `galerie` pour la page 2D). Remis à jour pour la page 2D le 04/12.

## 11. Le mode « Retoucher » : le dessinateur peaufine tes modèles à la main

L'idée du dessinateur : **tu fais le gros du travail** (un modèle 3D en code, d'après ses photos), **il peaufine à la main** dans l'Atelier, sur son téléphone, comme dans Blender, puis **tu recopies ses retouches dans le code**. Tu es sa passerelle.

- **L'ouvrir** : ⋯ → « Retoucher » (Outils), ou « Retoucher » dans les options d'un modèle. Ses deux barres remplacent l'en-tête et la page 3D ; « ‹ Terminé » (« ✓ Fini » avant l'étape 10) ramène à l'éditeur 3D.
- **Ce qu'il y fait** :
  - mode **Pièces** : toucher une pièce la choisit (arêtes orange) ; outils **Vue** (un doigt tourne la vue), **Déplacer**, **Tourner**, **Taille** (un doigt qui glisse) ; **X / Y / Z** bloquent un axe (Y = la hauteur ; pour Taille, ce sont les axes de la pièce) ; **Couleur** (couleurs de l'élément, palette `K.PAL`, ou n'importe quelle couleur), **Copier**, **Suppr.**, **Forme** (cube, cylindre, cône, boule, pierre, pyramide, toit, et l'**œil triangulaire** : « Œil », un cadre en relief, pointe vers l'extérieur, retourné à gauche et doublé en miroir, puis « Verre d'œil », qui se pose tout seul dans le creux de l'œil choisi) ;
  - mode **Points** (comme le mode Édition de Blender) : les sommets de la pièce choisie (ronds blancs) ; il en touche un ou plusieurs (Tous / Aucun), puis Déplacer, Tourner ou Taille ;
  - **Miroir** : la pièce jumelle de l'autre côté (axe X, d'après le modèle d'origine) bouge en miroir exact ; les points aussi ; une forme ajoutée loin du centre est doublée de l'autre côté ;
  - **↶ / ↷** : annuler, rétablir. Deux doigts : zoom et déplacement de la vue, toujours.
- **Ce qu'on appelle une pièce** : un objet d'un constructeur `K` (un `b.add(…)`), dans l'ordre où le code l'ajoute. `body:12` = partie `body` (ou le constructeur seul), **13e objet** (`items[12]`) ; `armR:3` = partie `armR` d'une recette à parties. `+0`, `+1`… = les pièces qu'il a ajoutées. **Un point** = un sommet de la forme de la pièce, les sommets à la même place étant soudés (numéro = place dans la liste des positions distinctes, dans l'ordre de `shape.v`).
- **Une retouche vise une variante** : niveau, armé, choix en liste (`lvl=3`, `arme=1`, `-` s'il n'y en a pas), **jamais l'élément** (la géométrie d'un héros est la même dans les six éléments). Elle porte l'**empreinte** du modèle (parties, objets, matrices, formes) : **dès que le code du modèle change, elle ne s'applique plus** (l'Atelier le dit), pour ne jamais retoucher deux fois.
- **Stockage** : sur le téléphone (`localStorage`, clé `atelier.retouches`), gardé quand il ferme l'appli. L'icône « Retouché » à côté du nom, sur la vue (à la place de l'ancien 🛠) = modèle montré avec ses retouches. Le panneau Infos dit d'où elles viennent.
- **L'envoi** : ⋯ → « Envoyer mes retouches à mon Claude » télécharge `<clé>.json` (par exemple `hero.roc.json`), puis donne le lien de la page d'envoi de GitHub sur **`dessin/retouches/`** (même principe que « Envoyer un dessin »). Il te dit « j'ai envoyé des retouches ».

**Un monde vierge** (étape 5, « ＋ Nouveau modèle » › « Monde 3D vierge ») : un modèle neuf fait sur son téléphone, sans code ; sa clé commence par `v.` et toutes ses pièces sont des ajouts (`+0`, `+1`…, `ajouts` : `forme`, matrice `m`, couleur dans `pieces`). Le fichier envoyé porte `vierge: true`, `nom`, `categorie` et une phrase `aide`. Fais-en **une nouvelle proposition** dans `dessin/modeles/<jeu>/` (§ 3 bis) : un modèle neuf avec une clé à toi, une forme `K` par ajout, à sa place et de sa couleur, puis améliore-le si le dessinateur le demande ; `origine = { de: 'app' }`, sa `categorie`. Supprime ensuite `dessin/retouches/<clé>.json` comme au point 4.

**Ce que tu fais quand il a envoyé des retouches** :
1. `git pull --rebase origin main`, lis `dessin/retouches/<clé>.json`. `python3 dessin/fabriquer.py` les montre dans l'Atelier pour tous (et pour tes captures : `dessin/index.html#m=<clé>`, comme au § 6).
2. Dans le fichier, pour chaque variante : `pieces` (par pièce : `M` = sa nouvelle matrice 3×4 en lignes, comme `K.trs`, **dans le repère du modèle** ; `c` = sa couleur, `'#rrggbb'` ou `'el:main'`/`'el:dark'`/… = `ctx.P.main`… ; `x: 1` = supprimée ; `pts` = sommets déplacés : `{ numéro: [dx, dy, dz] }` **dans le repère de la forme**, avant sa matrice), `ajouts` (`{id, part, de: 'body:12'}` = copie de cette pièce, ou `{id, part, forme: 'cube'…}` ; `m` = sa matrice de départ, puis ses retouches dans `pieces[id]`). Les formes `oeil` et `verre` sont fabriquées par `formeOeil(false)` et `formeOeil(true)` de `dessin/src/js/12-retouche.js` : recopie cette fonction dans le fichier du modèle (ombrage lisse : `flat: false, jit: 0` ; le verre est blanc pur et sans ombre : `ch: 'g'`, `c: 0xffffff`) ; un œil placé à gauche a une matrice retournée (taille X négative), et `detail` (pour t'aider : pour chaque pièce, `avant` = place d'origine en position / rotation en degrés / taille, couleur, triangles ; `apres` = nouvelle place).
3. **Recopie-les dans le code**, en proposition dans `dessin/modeles/<jeu>/` (§ 3 bis ; copie d'abord le fichier du jeu s'il n'y est pas) : retrouve chaque pièce par son rang dans les `add` (le plus simple : charge le modèle dans Node avec `atelier/gfx/kit.js` et affiche `items[i].m` et `items[i].o.c`) ; change ses `p`, `r`, `s` (si la pièce est dans un `group`, ramène la matrice dans le repère du groupe), sa couleur, ou enlève-la ; ajoute les nouvelles pièces **à la fin** (pour ne pas décaler les autres) ; pour des points déplacés, fabrique la forme modifiée dans le code (copie de `shape.v` dont tu décales les sommets soudés). Garde les règles du § 4 (emprise, porte, collisions, budget) : si une retouche les casse, dis-le au dessinateur plutôt que de la recopier telle quelle.
4. Vérifie avec une planche d'aperçu (§ 6) que ta proposition ressemble à sa retouche, puis **supprime `dessin/retouches/<clé>.json`** (l'empreinte a changé : elle ne s'appliquerait plus de toute façon), note-le dans `JOURNAL.md` et publie (§ 2). Ses retouches restées sur son téléphone deviennent « anciennes » d'elles-mêmes.

**Le code** : `dessin/src/js/12-retouche.js` (données, application des retouches dans `fabrique()`, outils, calque des arêtes et des points, envoi). La cuisson y est **recopiée de `K.bake`** (`cuire`, pour savoir où finit chaque pièce) : si `kit.js` change sa cuisson, recopie-la ; `dessin/test-retouche.js` vérifie qu'elle donne exactement les mêmes sommets que `K.bake` sur un modèle de chaque page. `fabriquer.py` ajoute juste après le kit une ligne qui fait retenir sa graine à `K.make` (`b.seed`), et injecte `dessin/retouches/*.json` (`RETOUCHES_DEPOT`). Le test : `dessin/test-retouche.js` (Pixel 7, portrait et paysage, vrais gestes), lancé par `node dessin/test.js`.

## 12. Le Direct : montre le modèle sur lequel tu travailles (tous les Claude du projet)

Depuis le 07/12 (demande de Grand Dieu tout-puissant), l'Atelier a un 4e onglet, **Direct** (Accueil | 3D | 2D | Direct ; en ligne : https://24hpj7ngmc-sketch.github.io/Abtest/dessin/#direct). Il montre en grand le modèle sur lequel un Claude travaille, avec sa phrase et l'heure, et **se met à jour tout seul** : la page relit `dessin/direct/direct.json` toutes les 10 secondes, sans se recharger et sans perdre l'angle de vue ; les 5 dernières étapes sont en vignettes (toucher : avant / après). Grand Dieu tout-puissant et le dessinateur le regardent sur leur téléphone pendant que tu travailles.

**La règle : quand tu travailles sur un modèle 3D (une proposition de `dessin/modeles/`, un modèle du jeu, sur `main` ou sur une branche), pousse chaque étape visible dans le Direct**, dès qu'elle est faite (après ta planche d'aperçu, pas à chaque petite retouche : une étape toutes les quelques minutes au plus) :
```bash
python3 dessin/direct.py etape dessin/modeles/lobby/dragon.js dragon.feu "J'ajoute les ailes" --qui "Claude du dessinateur"
python3 dessin/direct.py etape atelier/gfx/models/taverne.js vil.taverne "Le toit du niveau 6" --ctx '{"lvl":6}' --qui "master prod"
python3 dessin/direct.py fin "Le dragon est publié"          # à la fin (ou quand tu abandonnes) : l'onglet dit « Terminé »
python3 dessin/direct.py voir                                # ce que montre le Direct
```
- La phrase : ce que tu fais, en mots simples, sans jargon (le téléphone l'affiche telle quelle). `--qui` : qui travaille (sinon `$DIRECT_QUI`, sinon « Claude ») ; `--nom` : le nom affiché (sinon `MODELS['clé'].nom`, sinon la clé) ; `--ctx` : les réglages montrés (`lvl`, `el`, `arme`… ; sinon niveau 1) ; `--page` : l'île (devinée par le dossier du fichier).
- Le script pousse **seulement `dessin/direct/`** sur `main` (direct.json et la copie du fichier, `dessin/direct/etapes/<n>.js`, les 5 dernières gardées), par un commit à part : il ne touche ni ta branche, ni tes fichiers, ni ton index, et il réessaie si `main` a bougé. Tu n'as donc **rien à commiter** pour le Direct, et pas de `fabriquer.py` à refaire : le numéro de version de l'Atelier ne compte pas `dessin/direct/` (`numero()`), le jeu ne change pas, `qualite/garde-fou.py` reste vert. N'écris jamais `dessin/direct/` à la main et ne l'ajoute pas à tes commits.
- Le fichier est copié tel quel et tourne seul dans l'Atelier, avec les modèles **publiés** de son île (kit `K`, `SH`, `MODELS`) : s'il a besoin d'un autre fichier pas encore publié, l'onglet affiche l'erreur (« Ce modèle ne s'affiche pas : … »).
- Il apparaît sur le téléphone **en moins d'une minute** après le script : GitHub Pages republie tout le site à chaque envoi (il ne sait pas en republier un morceau), 30 à 40 s mesurées le 07/12, plus 10 s au plus de relecture. Lire les fichiers dans le dépôt (raw.githubusercontent.com) ne va pas plus vite : GitHub y garde une copie 5 minutes (essayé le 07/12). **Laisse une minute entre deux étapes.**
- Sur le téléphone (07/12) : on **tire vers le bas** depuis l'en-tête pour actualiser (comme ailleurs) ; dans la vue, quatre boutons : **Actualiser** (relit tout de suite, sans recharger), Recentrer, Tourner, **Plein écran** (la vue seule, la phrase par-dessus, les étapes continuent d'arriver ; gardé d'une fois sur l'autre, clé `atelier.direct.plein`).
- Les envois du Direct ne lancent plus les séries du dépôt (`.github/workflows/qualite.yml`, `paths-ignore: dessin/direct/**`).
- Sans étape depuis une heure, l'onglet dit « Aucun travail en cours » (même sans `fin`).

**Le code** : `dessin/direct.py` (le script), `dessin/src/js/12-direct.js` (l'onglet : relecture, chargement du fichier comme une ancienne version de Comparer, sa scène à lui dessinée avec la 3D commune, gestes, vignettes, écran gardé allumé), le segment dans `13-accueil.js` (et `src/planche/js/04-page2d.js`), le glissé dans `src/planche/js/16-glisser.js` (2D → Direct) et `12-direct.js` (Direct → 2D), l'écran gardé (`12-ecran.js`, `13-demarrage.js` : « direct », l'adresse `#direct`), le dessin dans `08-boucle.js`, le style en fin de `src/style.css`. C'est **la seule partie de l'Atelier qui a besoin du réseau** : hors ligne, l'onglet le dit et réessaie ; tout le reste marche toujours sans réseau.

## 13. Le Studio : créer un modèle, de la commande au jeu (en chantier, étape 6 sur 7)

Depuis le 07/12 (commande de Grand Dieu tout-puissant ; maquette validée : `maquettes/studio/`), l'en-tête a un 5e onglet, **Studio** (Accueil | 3D | 2D | Studio | Direct ; en ligne : https://24hpj7ngmc-sketch.github.io/Abtest/dessin/#studio). C'est l'outil de création de l'Atelier : chaque création est une **carte** qui avance dans six étapes, **Commande → Concept → Maquette → Modèle → Animation → Au jeu**. Dans chaque étape, les outils pour faire à la main (Grand Dieu tout-puissant et le dessinateur), et le bouton **« Claude »** pour te demander de peaufiner par-dessus.

**Ce qui marche aujourd'hui (étape 1 du chantier)** :
- **le tableau** : une colonne par étape, les cartes (vignette, nom, qui s'en occupe : Toi, Ton pote, Claude), « ＋ » dans une colonne (le nom est obligatoire). Un toucher choisit une carte et ouvre sa fiche (à droite en paysage, en bas en portrait), un second toucher ouvre son étape ;
- **la fiche de commande** : à quoi ça sert, taille (mètres), élément du jeu, budget de triangles, qui s'en occupe, pour quel jeu (le dossier de `dessin/modeles/`), jusqu'à 6 images de référence ; « Il manque : … » ou « Fiche complète » ; « Concept › » fait avancer la carte ; ⋯ : renommer, déplacer à une étape, supprimer (deux touchers) ;
- **l'écran d'une étape** : la barre ‹ · STUDIO / nom · les six étapes (une coche sur celles qui sont faites) · annuler · rétablir · Claude. L'étape Commande montre la fiche en grand. **Les étapes Concept, Animation et Au jeu n'ont pas encore leurs outils** : leur écran le dit et garde des notes ;
- **« Claude »** : il écrit sa demande (ou touche une idée toute prête) puis « Envoyer à mon Claude » : le partage du téléphone t'envoie un message tout prêt, le fichier de la création et ses images de référence (sans partage : le fichier est téléchargé et le message copié). La demande reste sur la fiche, avec un lien vers le Direct.

**Ce que tu reçois, et ce que tu fais** : un message qui commence par « Studio de l'Atelier · création S4K2QX « Tourelle de feu » · étape 3 sur 6 : Maquette. », sa demande, la fiche de commande (à quoi ça sert, taille, élément, budget, jeu, clé proposée `studio.<nom>`), et le fichier `studio-S4K2QX-tourelle-de-feu.json` (`{ studio: 1, carte: { id, nom, etape, qui, sert, taille, element, budget, jeu, refs, notes, demandes } }`), plus les images `studio-S4K2QX-reference-1.jpg`… Fais ce qu'il demande, comme pour une fiche « du dessin à la 3D » (§ 2, point 8) : tes questions d'abord si une réponse manque, des croquis avant la 3D, puis une **proposition** dans `dessin/modeles/<jeu>/` (§ 3 bis) qui respecte la taille et le budget de la fiche, avec `origine = { de: 'app' }` et sa catégorie ; montre chaque étape dans le **Direct** (§ 12). Tant que le Studio ne sait pas relire un modèle (étape 2 du chantier), sa carte ne se met pas à jour toute seule : dis-lui que le modèle est dans la page 3D.

**Où c'est rangé** (rien ne part sur internet) : localStorage `atelier.studio` (`{ v: 1, cartes: [...] }`, le même tableau sur les trois pages) ; IndexedDB `atelier-studio` (les images de référence, des JPEG de 960 px au plus) ; l'écran gardé au rechargement (`12-ecran.js` : « studio », la carte choisie, l'étape ouverte). Un nouveau champ, jamais un format changé.

**Le code** : `dessin/src/js/12-studio.js` (le tableau, la fiche, les étapes ; ses noms finissent par `Studio`, son état est `STU`), `12-studio2-modele.js` (l'éditeur de l'étape Modèle, état `SM` : les formes `FORMES_STUDIO`, `codeModeleStudio()` qui écrit le fichier, `importerModelesStudio()` qui relit la ligne `.studio`, la vue dessinée par `dessinerModeleStudio()` depuis `08-boucle.js`), le segment dans `13-accueil.js` (et `src/planche/js/04-page2d.js`), `placerEntete()` de `12-page3d.js`, l'écran gardé (`12-ecran.js`, `13-demarrage.js`), la boucle (`08-boucle.js` : rien n'est dessiné sous le Studio), les icônes `studio`, `refaire`, `fiche`, `pinceau`, `sculpt`, `os` (`12-icones.js`), le style en fin de `src/style.css` (`#studio`, `#stetape`, `#stfeuille`). Le test : `dessin/test-studio.js` (`SEUL=studio node dessin/test.js`, 110 s ; `CAPTURES=<dossier>` pour des captures), iPhone 13 en portrait et en paysage. On n'arrive pas au Studio en glissant au doigt (ses colonnes défilent de côté) : le glissé va toujours de la 2D au Direct.

**Les créations d'exemple (07/12, « tout est vide »)** : chaque colonne du tableau a un exemple. Commande, Concept et Maquette : trois cartes écrites dans le code (`EXEMPLES_STUDIO`, `12-studio.js` : Lanterne céleste, Pont de corde, Portail des nuages). Modèle, Animation et Au jeu : trois vrais modèles publiés, faits avec l'éditeur (`modeles/lobby/studio-tour-de-guet.js`, `studio-moulin-a-vent.js`, `studio-fontaine-des-voeux.js`, catégorie « Studio » de la page 3D). Une carte d'exemple supprimée ne revient pas (`oublies`, dans `atelier.studio`). La carte d'une création montre sa première image de référence, sinon la photo de son modèle (prise en quittant l'éditeur), sinon la vignette de son modèle publié.

**L'éditeur de l'étape Modèle (étape 2 du chantier, 07/12)** : un vrai éditeur 3D au doigt, dans le style de la maquette.
- **Les formes** (bandeau en bas de la vue, « ＋ » pour toutes) : cube, boule, cylindre, cône, arche, escalier, pyramide, toit, anneau, rocher. Chaque forme tient dans un cube de 1 m ; une pièce = une forme, une position (son centre), une rotation (degrés), une taille (mètres).
- **Les outils** (rail de gauche ; au clavier V G R S P) : choisir, déplacer, tourner, étirer avec les **flèches de couleur** (X rouge, Y vert, Z bleu), le **pivot** (le point autour duquel la pièce tourne), puis ＋, dupliquer, symétrie X, supprimer. Un doigt dans le vide tourne la vue, deux doigts zooment et déplacent. Les puces de la vue : l'aimant (0,25 m, 0,5 m, 1 m, libre), le joueur de 1,80 m, cadrer, et **le niveau montré** (N1 à N6).
- **Calques** : la liste des pièces et des groupes (œil pour cacher, « Plusieurs » pour en choisir plusieurs, puis Grouper). **Forme** : nom, position, rotation, taille au chiffre près, « Apparaît au niveau 1 à 6 », symétrie, grouper, dupliquer, supprimer. **Matière** : marbre, pierre, bois, or, métal, tissu, la palette de l'île (les couleurs de `K.PAL`), les teintes de l'élément de la fiche (elles suivent `ctx.P` dans le jeu), une autre couleur.
- **Le compteur de triangles** (en haut à droite) suit le budget de la fiche : vert, orange au-delà de 80 %, rouge au-delà.
- Annuler / rétablir (toute la carte) ; tout est gardé dans le téléphone au fil de l'eau.
- **« Enregistrer le modèle »** : le téléphone écrit lui-même le fichier `studio-<nom>.js` et le partage (ou le télécharge), avec le lien de la page d'envoi de GitHub vers `dessin/modeles/<jeu>/`. « Claude » joint ce même fichier à la demande.

**Le fichier `studio-<nom>.js` : un modèle comme les tiens.** C'est une recette du kit `K` ordinaire, lisible par l'Atelier, le Direct et le jeu : `MODELS['studio.<nom>'] = ctx => { const b = K.make(11); b.add(K.cyl(0.5, 0.5, 1, 16), { p, r, s, c, … }); … return b; }`, une ligne par pièce (son nom en commentaire), `if (L >= 3)` devant les pièces qui n'apparaissent qu'à partir d'un niveau (`L` = `ctx.lvl`, 6 par défaut), les teintes d'élément prises dans `ctx.P`, puis `.nom`, `.origine = { de: 'app' }`, `.categorie = 'Studio'`. Exemple : `modeles/lobby/studio-tour-de-guet.js` (la tour de démonstration du 07/12, 1 044 triangles).
- **La ligne `.studio`** (la dernière) garde la création elle-même (la fiche et les pièces) : quand le fichier est publié, **l'Atelier le rouvre comme une carte du Studio sur n'importe quel téléphone** (colonne Modèle), et on peut continuer à la main. Une carte déjà dans le téléphone (même code) n'est jamais écrasée.
- **Quand on te le confie** (« Claude » dans l'étape Modèle, ou le fichier reçu) : c'est une proposition comme une autre (§ 3 bis) : range-le dans `dessin/modeles/<jeu>/`, vignette, `fabriquer.py`, tests, journal, et **montre chaque étape dans le Direct** (§ 12). Si tu ne fais que **régler des pièces** (positions, tailles, couleurs, niveaux, pièces en plus avec les formes du Studio), change **les deux** : la ligne de code et la pièce dans `.studio` (mêmes chiffres), pour que la création reste modifiable au doigt. Si tu **réécris la recette** au-delà de ce que l'éditeur sait faire (formes du kit sur mesure, animation), **enlève la ligne `.studio`** : le modèle devient un modèle de code ordinaire, et dis-le dans le journal.

**L'éditeur, suite (étape 3 du chantier, 07/12)** (`12-studio3-plus.js`) :
- **Assembler un groupe** (les booléens) : choisis un groupe entier, onglet Forme, « Assembler le groupe » : **Simple**, **Souder** (les faces cachées à l'intérieur partent), **Creuser** (la première pièce du groupe est creusée par les autres), **Commun** (ce que la première partage avec les autres). La première pièce des calques est la base ; une pièce cachée (œil) ne compte pas. Le résultat est calculé par le Studio (`CSG_STUDIO`, un arbre de plans) et **écrit triangle par triangle** dans le fichier : `b.add({ v: [...], n: null }, { c, ... })`, une ligne par pièce d'origine (sa couleur, sa matière), précédée d'un commentaire « Tour creusée (creuser) : Tour, Porte… ». **Ne retouche pas ces nombres à la main** : rouvre la création dans le Studio (les pièces d'origine sont sur la ligne `.studio`, avec `groupes: [{ id, nom, op: 'plus' | 'moins' | 'inter' }]`), ou enlève la ligne `.studio` si tu réécris la recette. Une boule creusée coûte cher (plusieurs centaines de triangles) : préfère des cubes et des cylindres pour creuser.
- **L'usure** : le pinceau du rail (U) passe sur une pièce : + 20 % (la puce « user / gomme » pour l'enlever) ; ou la réglette « Usure » de l'onglet Matière. Dans le fichier : `ao` (le bas de la pièce plus sombre) et un `jit` plus fort (faces plus inégales), par pièce (`u` de 0 à 1 dans `.studio`). C'est une usure par pièce, pas une peinture au doigt près.
- **« Pièces »** (au bout du bandeau des formes) : un modèle de la page (du jeu ou du dessinateur) posé comme une pièce (`f: 'modele'`, `k: '<clé>'`), déplacé, tourné, étiré comme les autres. Dans le fichier : `{ const o = MODELS['<clé>'] && MODELS['<clé>'](ctx); for (const x of …) b.use(x, { p, r, s }); }` : le modèle reste **lié** (s'il change, la création change ; s'il manque sur une île, la pièce n'est pas dessinée) ; ses pièces articulées sont posées au repos. **Les packs gratuits (`packs/`, kit médiéval et nature) n'y sont pas encore** : leurs pièces ont des textures, que les modèles de code ne portent pas.
- **Versions** (l'horloge de la barre d'une étape) : « Garder cette version », la liste des 12 dernières (une version est aussi gardée à chaque ouverture d'une étape), « Reprendre » (annulable). Rangé à part : localStorage `atelier.studio.versions`.
- Une flèche d'outil qui sortirait de la vue est raccourcie : sa poignée reste sous le doigt.

**L'étape Maquette (étape 4 du chantier, 07/12)** (`12-studio4-maquette.js`) : le même éditeur que l'étape Modèle, réglé pour dégrossir. Les mêmes formes et les mêmes outils (déplacer, tourner, étirer, pivot, symétrie, grouper, souder / creuser, niveaux), **tout en gris** : ni matière, ni couleur, ni usure, ni « Pièces ». **Les cotes** en mètres s'affichent sur la pièce choisie (une étiquette par axe) ; le compteur montre **la taille du tout** (largeur × hauteur × profondeur) comparée à la taille de la fiche (vert, orange au-delà de 5 %, rouge au-delà de 25 %) ; le joueur de 1,80 m ; la puce **« île »** (« Tester dans l'île ») pose la création sur un bout d'île (de l'herbe, une maisonnette, deux arbres, un rocher, une lanterne, en formes simples : ce n'est pas la vraie île du jeu). La puce « île » existe aussi dans l'étape Modèle.
- **Rangée à part du modèle** : `c.maquette = { v: 1, pieces, groupes }` (même format que `c.modele`), dans le fichier `.json` de la création que tu reçois d'une demande « Claude ». Elle n'est jamais écrite dans le fichier `studio-<nom>.js` : seul le modèle l'est.
- Dans l'étape Modèle, tant que le modèle est vide : **« Partir des blocs de la maquette »** recopie ses blocs (en pierre, à régler ensuite).
- Si on te demande une maquette (« Claude » à l'étape Maquette) : rends les blocs dans `carte.maquette.pieces` du `.json` (formes `cube`, `boule`, `cylindre`, `cone`, `arche`, `escalier`, `pyramide`, `toit`, `anneau`, `rocher` ; `p` = le centre, `r` en degrés, `s` en mètres), ou propose directement un modèle (§ 3 bis).

**L'étape Concept (étape 5 du chantier, 07/12)** (`12-studio5-concept.js`) : le concept se dessine dans **Planche** (§ 10), sur une **feuille guide**. L'écran de l'étape montre trois feuilles, **Face**, **Profil**, **Dos**, et garde les notes de l'étape. Toucher une feuille ouvre Planche sur un dessin neuf « Concept · <nom> · <Vue> » (1500 × 2000, fond blanc, rangé dans le dossier au nom de la création) : la feuille guide est son calque de référence (le sol, un quadrillage d'un mètre, une règle en mètres, la hauteur de la fiche, un joueur de 1,80 m, l'axe de symétrie pour face et dos), on dessine tout de suite sur « Calque 1 », la symétrie allumée pour face et dos. « ‹ Terminé » puis l'onglet Studio ramènent à la création : la feuille montre le dessin et dit « Continuer » (elle rouvre le même dessin).
- **Le lien** : le dessin de Planche porte `studio: { id, vue }` (`id` = le code de la carte, `vue` = `face`, `profil` ou `dos`), gardé par `extraDe` (`src/planche/js/04-dessins.js`). Le Studio lit la base IndexedDB `planche` (rangements `dessins` et `blobs`) pour retrouver, par vue, le dessin le plus récent. La feuille guide passe par `atelier-passage` (comme « Dessiner par-dessus »), avec un champ `studio` que `parDessus` reconnaît (`src/planche/js/15-par-dessus.js`).
- **Ce que tu reçois** d'une demande « Claude » : en plus du `.json`, les dessins du concept en PNG (`studio-<code>-concept-face.png`, `-profil.png`, `-dos.png`, feuille guide comprise : un carreau = 1 m). Sers-t'en pour les proportions de la maquette et du modèle.
- La carte du tableau montre le premier dessin du concept tant qu'elle n'a ni image de référence ni photo de son modèle (`c.vigc`).

**L'étape Animation (étape 6 du chantier, 07/12)** (`12-studio6-animation.js`) : l'éditeur en mode « animation » : la vue 3D, une **frise** en bas (lecture / pause, retour au début, le temps, une ligne par mouvement avec sa courbe et ses losanges, la tête de lecture qu'on glisse), les réglages du mouvement à droite (en portrait : dessous). On touche une pièce dans la vue (une pièce d'un groupe : tout le groupe, qui bouge d'un bloc), puis **« Animer »**. Cinq mouvements, tous en boucle : **Tourne** (sans s'arrêter), **Balance**, **Glisse**, **Rebondit**, **Respire** ; pour chacun : l'axe, l'amplitude, la durée d'un tour ou d'un aller-retour, le décalage, le sens (Tourne), et le **pivot** (le point jaune : trois nombres, « Au centre », « En bas »). L'aperçu est joué par le kit lui-même (`K.prep`, `K.inst`, `K.pose`) : ce qu'on voit est ce que le jeu jouera.
- **Rangé dans le modèle** : `carte.modele.parties = [ { id, cible: 'g:<groupe>' | 'p:<pièce>', pivot: [x, y, z], mouv: [ { id, t: 'tourne' | 'balance' | 'glisse' | 'rebond' | 'respire', axe: 'x' | 'y' | 'z' | 'tout', amp, per, ph, sens } ] } ]` (`amp` : degrés pour balance, mètres pour glisse et rebond, % pour respire ; `per` en secondes ; `ph` de 0 à 1 ; `sens` 1 ou −1).
- **Le fichier écrit** : dès qu'une partie bouge, `MODELS['studio.<nom>']` rend une **recette à pièces** au lieu d'un constructeur : `{ parts: [ { name: 'body', b }, { name: 'ailes', b: a1, pivot: [0, 4.3, 1.7], anim: [ { k: 'rot', axis: 'z', spin: true, sp: 0.7854 } ] } ] }` (le nom de la pièce : le nom du groupe ou de la pièce, en minuscules sans accents ; `anim` au format de `K.pose`, `atelier/gfx/kit.js`). Exemple : `modeles/lobby/studio-moulin-a-vent.js`. Sans mouvement, le fichier reste un simple constructeur.
- **Pas de clés libres** : le kit du jeu ne joue que des mouvements réguliers (une onde, un rebond, une rotation continue). Une animation « à clés » (une porte qui s'ouvre une fois, à la demande) demanderait de changer le kit et le jeu : c'est à Grand Dieu tout-puissant de le décider. Deux mouvements du même genre sur le même axe d'une même partie : le dernier gagne (`K.pose`).
- Si on te demande une animation (« Claude » à l'étape Animation) : rends `carte.modele.parties` dans le `.json`, ou écris `parts` / `anim` dans le fichier du modèle (et enlève alors sa ligne `.studio`, ou mets-la d'accord).

**La suite du chantier** : 7. Au jeu. Restent aussi à faire dans l'éditeur : les pièces des packs, le sélecteur de niveau d'un modèle du Studio dans la page 3D.
