# Journal des livraisons du dessinateur

Une entrée par livraison, la plus récente en haut. Écrite par le Claude du dessinateur, lue par le Claude de Frédéric avant de faire entrer les modèles dans le jeu.
Chaque entrée suit le même modèle : ce qui a changé, fichiers, triangles, collisions / porte / emprise, captures, à vérifier, commit(s).

## 2026-12-02 — La mâchoire du dragon tête 2 remonte derrière l'œil (plaque pêche en équerre)
- **Ce qui a changé** : d'après son dessin de la mâchoire (`dessin/images/divers/dragon-feu-tete2-machoire.jpg`, nouveau), `dragon.feu.v2` a de chaque côté de la tête une plaque couleur pêche en équerre (x de 0,56 à 0,73) : une branche qui monte du bas de la mâchoire jusqu'au-dessus de l'œil, juste derrière lui, et une branche qui repart vers l'arrière au-dessus des flammes des joues et s'arrête net. De face, ce sont deux bandes pêche le long de la tête (comme sur son dessin de face). Pour la laisser voir : les flammes des joues descendent et partent à plat sous la branche du haut ; les mèches basses des côtés de la crinière sortent derrière le bout de la plaque (z −0,6 au lieu de −0,2). Même tête pour le dragon qui vole ; `dragon.feu` ne change pas.
- **Fichiers** : `dessin/modeles/lobby/dragon.js` (`teteV2` : la plaque, les flammes des joues, le pied des mèches basses), pages fabriquées `dessin/index.html`.
- **Triangles** : 33 897 (48 de plus).
- **Captures** : `dragon/machoire-plaque-dessin-avant-apres.png` dans les fichiers du projet (envoyée au dessinateur).
- **Jeu** : rien de touché.

## 2026-12-02 — La mâchoire du dragon tête 2 en bloc carré, d'après ses dessins
- **Ce qui a changé** : à sa demande (« finir la mâchoire »), d'après ses deux dessins de la gueule, la mâchoire du bas de `dragon.feu.v2` n'est plus un coin qui se resserre vers le bas : c'est un bloc carré, côtés droits, presque aussi large que la gueule, dessous plat, menton qui recule vers le bas. Même tête pour le dragon qui vole ; `dragon.feu` ne change pas.
- **Fichiers** : `dessin/modeles/lobby/dragon.js` (`teteV2`, les anneaux de la mâchoire), pages fabriquées `dessin/index.html`.
- **Triangles** : 33 849 (12 de plus).
- **Captures** : `dragon/machoire-dessin-avant-apres.png` dans les fichiers du projet (envoyée au dessinateur).
- **Jeu** : rien de touché.

## 2026-12-02 — La gueule du dragon tête 2, d'après ses dessins
- **Ce qui a changé** : d'après les deux dessins de la gueule du dessinateur (profil et face, `dessin/images/divers/dragon-feu-tete2-gueule-profil.jpg` et `-face.jpg`), la fente noire de `dragon.feu.v2` devient une gueule fermée : des dents blanches serrées entre deux grosses lèvres noires (4,5 cm, affinées à sa demande, de 8 cm au départ) qui se rejoignent derrière en U arrondi ; la lèvre du haut va jusqu'au bout du museau, plus épaisse au milieu de face ; les dents (16 cm de haut) et la lèvre du bas s'arrêtent 25 cm avant. Sur les dents, un trait noir (canal `g`) : de profil, un croc du bas pointé vers le haut devant et un croc du haut pointé vers le bas plus loin ; de face, un croc du bas près de chaque coin. La mâchoire descend de 20 cm (son haut caché dans la lèvre du bas ; d'abord 30 cm, puis remontée « d'une chouïe » à sa demande), menton un peu en retrait ; elle ne bouge plus que de 0,012 rad (au lieu de 0,035) pour que les dents restent serrées. Même tête pour le dragon qui vole ; `dragon.feu` ne change pas.
- **Fichiers** : `dessin/modeles/lobby/dragon.js` (`teteV2` : `barre`, la gueule ; la mâchoire ; l'animation `machoire` de la tête 2), `dessin/images/divers/dragon-feu-tete2-gueule-profil.jpg` et `-face.jpg` (nouveaux, recadrés), pages fabriquées `dessin/index.html`.
- **Triangles** : 33 837 (214 de plus).
- **Captures** : `dragon/gueule-actuelle.png`, `dragon/gueule-dessin-et-3d.png`, `dragon/gueule-trois-quarts.png` `dragon/gueule-remontee-avant-apres.png` `dragon/gueule-levres-affinees-avant-apres.png` `dragon/gueule-levres-5cm5-avant-apres.png` et `dragon/gueule-levres-4cm5-avant-apres.png` dans les fichiers du projet (envoyées au dessinateur).
- **Jeu** : rien de touché.

## 2026-12-02 — Des cornes ivoire, usées par les combats, pour le dragon tête 2
- **Ce qui a changé** : à la demande du dessinateur (« une couleur un peu ivoire », « comme si elles étaient un peu usées après les combats »), les cornes blanches lisses de `dragon.feu.v2` deviennent des cornes ivoire (plus jaune au pied, plus clair à la pointe), à la surface un peu bosselée, au bout creux ébréché (deux éclats, dont un devant), avec une fêlure qui part du grand éclat, trois marques de griffes en biais et quelques rayures (traits sans ombre, canal `g`). Chaque corne est usée à sa façon (une graine par côté). Même tête pour le dragon qui vole ; `dragon.feu` ne change pas.
- **Fichiers** : `dessin/modeles/lobby/dragon.js` (nouvelle fonction `corneUsee` ; couleurs `ivoire`, `ivoireP`, `rayure`, `felure` à la place de `corne`), pages fabriquées `dessin/index.html`.
- **Triangles** : 33 623 (674 de plus).
- **Captures** : `dragon/cornes-actuelles.png` et `dragon/cornes-ivoire-avant-apres.png` dans les fichiers du projet (envoyées au dessinateur).
- **Jeu** : rien de touché.

## 2026-12-02 — Les naseaux du dragon tête 2 plus écartés et un peu plus hauts (réglés avec le dessinateur)
- **Ce qui a changé** : à la demande du dessinateur (« trop rapprochés », « que chacun soit d'un côté »), les deux naseaux de `dragon.feu.v2` sont écartés : 38 cm entre leurs centres au lieu de 28 (puis 45 cm, « encore un tout petit peu », chacun au bord du museau), un peu plus fins (rayon 10 cm au lieu de 11, trou noir 6 cm). Puis, à sa demande (« remonte-les à une chouille », puis « encore une toute petite chouille »), remontés de 7 cm en tout sur le bout du museau. Même tête pour le dragon qui vole ; `dragon.feu` ne change pas.
- **Fichiers** : `dessin/modeles/lobby/dragon.js` (`teteV2`), pages fabriquées `dessin/index.html`.
- **Triangles** : inchangés (32 949).
- **Captures** : `dragon/naseaux-avant-apres.png`, `dragon/naseaux-remontes-avant-apres.png`, `dragon/naseaux-encore-remontes-avant-apres.png` `dragon/naseaux-encore-ecartes-avant-apres.png` et `dragon/naseaux-45cm-avant-apres.png` dans les fichiers du projet (envoyées au dessinateur).
- **Jeu** : rien de touché.

## 2026-12-02 — De nouveaux yeux pour le dragon tête 2
- **Ce qui a changé** : d'après le modèle d'œil du dessinateur (l'œil gauche, `dessin/images/divers/dragon-feu-tete2-oeil.jpg` ; le droit en miroir, à sa demande), les yeux blancs en triangle de `dragon.feu.v2` deviennent des yeux en pointe, en colère : bord du haut droit qui descend vers le milieu sous la visière, bord du bas bien rond ; jaune cerclé de noir ; un gros iris rouge rond coupé par le bord du haut, cerclé de noir ; une pupille en croix noire. Puis, à sa demande, « un peu plus petits et décollés l'un de l'autre » (un quart plus petits, 34 cm entre leurs pointes du milieu). Des couches à plat sur la pente du front, sans ombre (canal `g`, couleurs pures). Pour leur faire de la place, la pente du front descend un peu plus loin vers le museau (anneau du crâne de z 0,98 à 1,05 ; la fente de la bouche suit). Même tête pour le dragon qui vole ; `dragon.feu` ne change pas.
- **Fichiers** : `dessin/modeles/lobby/dragon.js` (`teteV2` ; couleurs `oeilJaune`, `oeilRouge`), `dessin/images/divers/dragon-feu-tete2-oeil.jpg` (nouveau), pages fabriquées `dessin/index.html`.
- **Triangles** : `dragon.feu.v2` 32 949 (les deux yeux : 600).
- **Captures** : `dragon/yeux-dessin-et-3d.png`, puis `dragon/yeux-petits-dessin-et-3d.png` dans les fichiers du projet (envoyées au dessinateur).
- **Jeu** : rien de touché.

## 2026-12-02 — Des écailles sur le corps du dragon tête 2
- **Ce qui a changé** : à la demande du dessinateur (« des écailles dans le genre de ma photo » : `dessin/images/divers/dragon-feu-tete2-ecailles.jpg`, puis « beaucoup plus, et un peu plus petites »), le dos et les flancs de `dragon.feu.v2` sont couverts d'environ 740 écailles de poisson de 19 cm : rondes vers la queue, qui se chevauchent, en rangées décalées d'une demi-écaille (5 rangées par anneau, 4 à 13 écailles par rangée selon la grosseur de l'anneau), avec un trait sombre le long du bord rond, comme son encre. Chaque écaille est une tuile courbe posée sur l'anneau, bord avant à fleur de peau, bord rond relevé de 4 cm ; toutes les écailles d'un anneau forment deux pièces (le vert, le trait). La peau sous les écailles est plus sombre (`peau`). Les petites flammes des flancs sont posées sur les écailles. Le ventre (plaques claires) et la crête de flammes du dos ne changent pas. Même corps pour le dragon qui vole autour de l'île (sa règle du 02/12) ; `dragon.feu` ne change pas.
- **Fichiers** : `dessin/modeles/lobby/dragon.js` (dans la boucle des anneaux, `if (v2)` ; couleurs `peau`, `trait` dans `COUL2`), `dessin/images/divers/dragon-feu-tete2-ecailles.jpg` (nouveau), pages fabriquées `dessin/index.html`.
- **Triangles** : `dragon.feu.v2` 32 381 (les écailles : environ 17 000, 23 par écaille) ; pièces animées inchangées (63).
- **Captures** : `dragon/ecailles-dessin-et-3d.png`, `dragon/ecailles-ondule.gif` (première version, 3 rangées), `dragon/ecailles-petites-dessin-et-3d.png`, `dragon/ecailles-petites-ondule.gif` dans les fichiers du projet (envoyées au dessinateur).
- **À vérifier** : sur un vrai téléphone (32 000 triangles, dessinés trois fois par le cel shading). Aux jointures des anneaux, quand le corps se plie, des écailles peuvent se croiser un peu.
- **Pour Frédéric** : si ce dragon entre dans le jeu, les écailles sont le plus gros coût ; on peut en mettre moins (`RANGS`, `LARG` dans `dragon.js`) ou les remplacer par une texture.
- **Jeu** : rien de touché.

## 2026-12-02 — La crinière du dragon tête 2 flotte au vent
- **Ce qui a changé** : à la demande du dessinateur (« que ça ait l'air d'un peu plus de flamme, genre comme des poils », « que ça ondule », « qui flotte au vent »), la crinière de `dragon.feu.v2` n'est plus une seule pièce : 13 mèches de flamme (au lieu de 9 flammes), de longs rubans courbés en S qui se resserrent jusqu'à leur pointe, aux bords en petites pointes penchées vers l'arrière (comme des poils), cœur bleu bordé d'orange. Chaque mèche est coupée en 3 morceaux articulés (`meche1_1` … `meche13_3`), chacun pivote au bout du précédent ; une vague passe du pied à la pointe, plus ample vers la pointe, à deux vitesses (gauche-droite, haut-bas), et chaque mèche a son propre temps. Le dragon qui vole autour de l'île (`dragon.feu.vol`) a la même crinière (même code, sa règle du 02/12). `dragon.feu` ne change pas.
- **Fichiers** : `dessin/modeles/lobby/dragon.js` (nouvelle fonction `meche`, `teteV2` décrit les mèches dans `CRIN`), pages fabriquées `dessin/index.html`.
- **Triangles** : `dragon.feu.v2` 15 246 (crinière 4 784 au lieu de 1 404) ; 63 pièces animées (39 pour la crinière).
- **Captures** : `dragon/criniere-au-vent-profil.gif`, `dragon/criniere-au-vent-face.gif` dans les fichiers du projet (envoyées au dessinateur).
- **À vérifier** : sur un vrai téléphone (63 pièces, chacune dessinée trois fois par le cel shading). Les ombres du cel shading sont calculées une fois, mèches au repos.
- **Pour Frédéric** : si ce dragon entre un jour dans le jeu, la crinière coûte 39 pièces animées ; on pourra en réduire le nombre (moins de mèches, ou 2 morceaux par mèche).
- **Jeu** : rien de touché.

## 2026-12-02 — Le dragon de feu, version « tête 2 »
- **Ce qui a changé** : le dessinateur « adore » le dragon et voulait une version avec une autre tête, d'après deux dessins aux crayons de couleur (profil et face, rangés dans `dessin/images/divers/dragon-feu-tete2-profil.jpg` et `dragon-feu-tete2-face.jpg`). Nouvelle proposition « Dragon, type feu, tête 2 (essai) » (`dragon.feu.v2`) ; `dragon.feu` et `dragon.feu.vol` ne changent pas (même géométrie, mêmes triangles). La tête 2 : une tête en blocs vert bleuté ; un casque en visière dont l'arête avant fait un V ; de grands yeux blancs en triangle, en colère, sous la visière ; une grande pointe noire sur le front et deux losanges noirs dessous ; un museau long et carré, deux narines rondes noires ; la bouche fermée (fente noire, ligne de dents blanches) ; joues et mâchoire couleur pêche ; deux cornes blanches en tube, ouvertes au bout ; une crinière de longues flammes bleues bordées d'orange (de profil elles filent le long du cou, de face elles montent autour de la tête) ; aux joues, des flammes jaunes bordées d'orange. Le corps est celui du dragon de feu, en vert bleuté, ventre pêche, des flammes bleues au cou. Cel shading.
- **Animations** : celles du dragon de feu (la vague en serpent), plus la crinière qui ondule et les flammes des joues qui palpitent ; la mâchoire bouge à peine (bouche fermée sur son dessin).
- **Fichiers** : `dessin/modeles/lobby/dragon.js` (fonction `teteV2`, `flammeDouble`, couleurs `COUL2`, `dragon(O, vol, v2)`), `dessin/images/divers/dragon-feu-tete2-profil.jpg` et `dragon-feu-tete2-face.jpg` (nouveaux), pages fabriquées `dessin/index.html`.
- **Triangles** : 11 866 (tête 2 736 : crâne 664, crinière 1 404, flammes des joues 624, mâchoire 44).
- **Captures** : `dragon/tete2-dessin-et-3d.png`, `dragon/tete2-ondule.gif`, `dragon/tete2-vol-ile.gif`, `dragon/tete2-vol-de-pres.png` dans les fichiers du projet (envoyées au dessinateur).
- **Vol autour de l'île** : à sa demande (« oui, je veux bien »), la maquette `dragon.feu.vol` montre maintenant le dragon à la tête 2 (même tour, même vitesse) ; `dragon.feu` garde la première tête.
- **À vérifier** : sur un vrai téléphone. Côté ombre, le bord orange des flammes devient brun (l'ombre du cel shading).
- **Pour Frédéric** : même chose que pour le dragon de feu (entrée du 01/12) ; c'est la même recette, la tête change.
- **Jeu** : rien de touché.

## 2026-12-01 — Le dragon de feu, qui vole en serpent
- **Ce qui a changé** : d'après le dessin au feutre du dessinateur (photo envoyée dans la conversation, détourée et nettoyée : `dessin/images/divers/dragon-feu-croquis.png`), une nouvelle créature d'essai, « Dragon, type feu (essai) » (`dragon.feu`, type feu choisi par lui). Un long dragon serpent d'environ 18 m : dos vert, ventre clair en écailles, flammes orange le long du dos, crinière blanche, tête claire aux cornes noires, crête de flamme rouge, yeux rouges en colère, gueule ouverte, longues moustaches. Il a demandé de le « compléter à ta manière » : quatre pattes à trois griffes noires (la patte avant droite tient sa boule noire au trèfle vert, comme sur le dessin), touffes de flamme aux coudes, queue qui finit en flamme. Rendu cel shading, comme ses requins.
- **Animations** (sa demande : « qu'il vole en serpent, comme une anguille dans l'air ») : le corps est une chaîne de 16 anneaux (pièces animées), chacun pivote sur le précédent ; une vague passe de la tête à la queue (gauche-droite, plus un peu de haut-bas), plus forte vers la queue. La tête flotte, la mâchoire s'ouvre et se ferme un peu, les moustaches ondulent, les pattes battent comme des nageoires, la flamme de la queue vacille.
- **Vol autour de l'île** (« j'aimerais qu'il vole autour du lobby dans le ciel ») : `dragon.feu.vol`, « Dragon, type feu : vol autour de l'île (essai) », une maquette dans l'Atelier : le dessous de roche du lobby (`vil.dessous`), un dessus d'herbe, la cathédrale (niveau 3), la fontaine et des cerisiers recopiés du jeu, et le dragon qui en fait le tour à 48 m du centre, 27 m au-dessus de l'herbe (un tour en 57 s), sans sol, dans le ciel.
- **Atelier** : un nouveau modèle peut régler sa vue de départ : `MODELS['clé'].az`, `.el`, `.zoom`, `.sol = 0` (dans le ciel), `.ref = 0` (`dessin/src/js/02-catalogue.js`, `06-camera.js`, `dessin/LISEZMOI.md` § 3 bis).
- **Fichiers** : `dessin/modeles/lobby/dragon.js` (nouveau), `dessin/images/divers/dragon-feu-croquis.png` (nouveau), `dessin/src/js/02-catalogue.js`, `06-camera.js`, `dessin/LISEZMOI.md`, pages fabriquées `dessin/index.html`, `toit.html`, `ile.html`.
- **Triangles** : dragon 12 122 (tête 2 758, chaque anneau 340 à 590, chaque patte 460 à 720) ; 26 pièces animées. La maquette du vol : 28 887 en tout.
- **Captures** : `dragon/` dans les fichiers du projet (envoyées au dessinateur).
- **À vérifier** : sur un vrai téléphone (vitesse de l'animation, cel shading sur 26 pièces). Les ombres du cel shading sont calculées une fois, dragon droit : quand il ondule, elles suivent chaque anneau mais ne se recalculent pas.
- **Pour Frédéric** : le dessinateur aimerait voir ce dragon voler autour du vrai lobby, dans le ciel. Rien n'est touché dans le jeu. Si tu le veux : `MODELS['dragon.feu']` est une recette à pièces animées ordinaire (`K.prep` / `K.inst` / `K.pose`, tête vers +Z, nuque en [0 ; 3,2 ; 6,6]) ; dans `dragon.feu.vol`, la tête devient la pièce qui tourne autour de l'origine (`spin`), le reste suit. Dans le lobby, il faudrait sans doute un rayon d'environ 70 à 90 m (l'île fait 38 à 62 m de rayon, les îlots à la dérive sont vers 100 m) et une hauteur de 25 à 40 m, peut-être plus gros (`scale` 1,3 à 1,5). Coût : 12 000 triangles et 26 pièces animées (environ 50 appels de dessin), sans collision. Le jeu n'a pas le cel shading (voir l'entrée du 30/11).
- **Jeu** : rien de touché.

## 2026-11-30 — Le requin N° 5 passe du violet au marron
- **Ce qui a changé** : à la demande du dessinateur (« change la couleur du violet par un marron »), dans `requin.six`, le N° 5 prend une palette marron (`main` 0x8e5a2e) au lieu du violet. Les autres ne changent pas : 1 bleu, 2 rouge-orangé, 3 vert, 4 jaune, 6 gris.
- **Fichiers** : `dessin/modeles/lobby/requin-six.js`, pages fabriquées `dessin/index.html`.
- **Captures** : `requin-six-couleurs-marron.png` (envoyée au dessinateur).
- **Jeu** : rien de touché.

## 2026-11-30 — Six requins de six couleurs
- **Ce qui a changé** : à la demande du dessinateur (« qu'on ajoute d'autres couleurs pour les 5 autres requins »), dans `requin.six`, le N° 1 garde les couleurs de l'eau et les N° 2 à 6 prennent chacun une palette : 2 feu (rouge-orangé), 3 bois (vert), 4 elec (jaune), 5 violet, 6 gris (palettes à part, même forme que `K.EL`). La flaque et les gouttes restent bleues (de l'eau) ; le cel shading, les yeux blanc pur et la forme ne changent pas. Les couleurs sont dans `MODELS['requin.six'].teintes`.
- **Modèles** : `requin.js` accepte `ctx.palette` (d'autres couleurs `{ main, dark, deep, light, glow }`, sinon `K.EL[ctx.el]` ou l'eau ; sa flaque prend toujours les couleurs de l'eau, même résultat pour le requin d'origine). `requin-lisse.js` garde ses congés par forme, sans compter les couleurs (`palette`, `el`, `P` hors de la clé), et colore chaque congé d'après sa forme dans le requin demandé (même hauteur dans le dégradé) : les six se calculent une seule fois.
- **Fichiers** : `dessin/modeles/lobby/requin.js`, `requin-lisse.js`, `requin-six.js`, `dessin/test.js`, pages fabriquées `dessin/index.html`.
- **Triangles** : inchangés (28 483 par requin).
- **Captures** : `requin-six-couleurs.png` (envoyée au dessinateur).
- **Jeu** : rien de touché.

## 2026-11-30 — Les ombres sur le requin, en cel shading
- **Ce qui a changé** : à la demande du dessinateur (« qu'on rajoute les ombres sur le requin », « avec un espèce d'effet cel shading »), le requin lissé (`requin.eau.lisse`) et ses six exemplaires (`requin.six`) s'affichent dans l'Atelier en cel shading : deux aplats bien tranchés, la couleur au soleil ou la couleur à l'ombre (plus sombre, un peu bleutée), sans dégradé ; les ombres portées du requin sur lui-même (tête sur le ventre, nageoires sur le corps) et l'ombre au fond des creux ; un contour noir de dessin autour de la silhouette. La lumière est le soleil de la scène de l'Atelier (l'ombre au sol est la même qu'avant). Le verre des yeux reste blanc pur, sans ombre. Le requin d'origine (`requin.eau`) ne change pas.
- **Atelier** : une proposition peut demander ce rendu : `MODELS['clé'].cel = true` ou `{ seuil, lumiere, ombre, creux, contour, couleurContour }` (`dessin/LISEZMOI.md` § 3 bis). Nouveau `dessin/src/js/05-cel.js` : un double de chaque maillage éclairé (canaux `m`, `s`) avec un shader à deux aplats (normales lissées, arêtes vives gardées au-delà de 60°), ombres portées et creux calculés une fois par rayons (arbre de boîtes) et gardés pour les exemplaires identiques, contour en coque retournée de largeur fixe en pixels ; le maillage d'origine reste, invisible, pour l'ombre au sol. `S.cel` coupe ce rendu (pas encore de bouton). Le mode Retoucher garde le rendu normal.
- **Fichiers** : `dessin/src/js/05-cel.js` (nouveau), `04-etat.js`, `05-scene.js` (`VIS.info.cel`), `dessin/modeles/lobby/requin-lisse.js`, `requin-six.js`, `dessin/test.js`, `dessin/LISEZMOI.md` (§ 3 bis, § 9), pages fabriquées `dessin/index.html`, `toit.html`, `ile.html`.
- **Triangles** : inchangés (28 483 par requin) ; à l'écran, chaque requin est dessiné trois fois (aplats, contour, original invisible pour l'ombre). Calcul des ombres : environ 0,6 s sur ordinateur, une fois pour les six.
- **Captures** : `requin-cel-avant-apres.png` (envoyée au dessinateur).
- **À vérifier** : sur un vrai téléphone (vitesse, largeur du contour). De très près, petites taches au pied des nageoires.
- **Pour Frédéric** : rien à faire pour le jeu. Si un jour ce requin entre dans le jeu avec ce rendu, il faudra le faire avec le vrai three.js : `MeshToonMaterial` (une `gradientMap` à deux paliers) et un contour (coque retournée), avec la lumière et les ombres du jeu ; le code de l'Atelier (three-lite) ne sert que d'aperçu.
- **Jeu** : rien de touché.

## 2026-11-30 — Deuxième option sur ses modèles : Renommer
- **Ce qui a changé** : à la demande du dessinateur (« ajouter une autre option, c'est renommer le modèle »), le menu de l'appui long (ou du ⋯) sur un de ses modèles commence par « 🏷 Renommer ce modèle » : un champ avec le nom actuel, sélectionné, le clavier s'ouvre ; « Enregistrer le nom » ou la touche Entrée du clavier ; un nom vide ne s'enregistre pas. Le nouveau nom se voit partout dans l'Atelier (liste, recherche, barre du haut, ⋯ Plus), sur ce téléphone seulement (localStorage `atelier.noms`), et reste après rechargement. « Remettre le nom d'origine » l'efface. La feuille d'options monte au-dessus du clavier du téléphone (`visualViewport`). Pour changer le nom pour tous : son Claude change `MODELS['clé'].nom` dans le fichier du modèle.
- **Fichiers** : `dessin/src/js/11-options.js`, `dessin/src/style.css`, `dessin/test.js`, `dessin/LISEZMOI.md` § 9, pages fabriquées `dessin/index.html`, `toit.html`, `ile.html`.
- **Tests** : `node dessin/test.js` : 0 raté, dont, sur l'iPhone 13 : le champ prêt à écrire, la feuille au-dessus d'un clavier simulé, nom vide refusé, Entrée enregistre, nom gardé au rechargement, nom d'origine remis. Essayé aussi comme sur un Pixel 7. Non vérifié sur un vrai téléphone (le vrai clavier).
- **Jeu** : rien de touché.

## 2026-11-30 — Options sur ses modèles dans la liste : Supprimer
- **Ce qui a changé** : à la demande du dessinateur (« une option quand j'appuie sur un de mes modèles… déjà supprimer », puis « que ça marche sur un appui long »), dans la liste des modèles, un appui long (une demi-seconde) sur un de ses modèles (groupe « Propositions : nouveaux modèles ») ouvre une feuille d'options ; un appui court l'ouvre toujours. Un bouton ⋯ au bout de la ligne ouvre la même feuille. Première option : « Supprimer ce modèle », avec confirmation (« Oui, supprimer » / « Annuler »). Le modèle disparaît de la liste et de précédent / suivant, sur ce téléphone seulement (localStorage `atelier.supprimes`) ; ⋯ Plus → « Modèles supprimés (N) » le remet. Le fichier reste dans le dépôt : pour l'enlever pour tous, son Claude supprime le fichier de `dessin/modeles/`. D'autres options viendront (`OPTIONS_MODELE` dans `11-options.js`).
- **Fichiers** : `dessin/src/js/11-options.js` (nouveau), `11-liste.js`, `12-plus.js`, `13-demarrage.js`, `dessin/src/page.html` (feuille `#mmenu`), `dessin/src/style.css`, `dessin/test.js`, `dessin/LISEZMOI.md` § 9, pages fabriquées `dessin/index.html`, `toit.html`, `ile.html`.
- **Tests** : `node dessin/test.js` : 0 raté, dont, sur l'iPhone 13 : bouton ⋯, confirmation, Annuler, appui long tactile (ouvre les options sans ouvrir le modèle), suppression, puis remise par ⋯ Plus. Essayé aussi comme sur un Pixel 7. Non vérifié sur un vrai téléphone.
- **Jeu** : rien de touché.

## 2026-11-30 — Le requin lissé au maximum, et en six exemplaires côte à côte
- **Ce qui a changé** : à la demande du dessinateur (« relisser au maximum, toutes les jonctions entre les formes »), la copie `requin.eau.lisse` a des congés deux fois plus larges : rayon = la moitié de l'épaisseur de la plus fine des deux formes, de 0,09 à 0,3 m (0,3 sous la tête, environ 0,17 au ventre, 0,13 à la mâchoire, 0,15 aux pectorales, 0,09 au pied des nageoires fines). Là où deux congés se croisent (coin de trois formes : gueule, pied des pectorales), ils se fondent l'un dans l'autre au lieu de faire un pli en escalier ; deux ou trois formes s'y partagent les couleurs selon la distance. Puis, à sa demande (« fais-le en 5 autres exemplaires, mets-les tous les 6 côte à côte »), `requin.six` (« Requin, type eau (essai, 6 exemplaires lissés) ») : six fois ce requin lissé, N° 1 à 6. L'Atelier l'ouvre avec les six côte à côte (bouton « Tous ») ; les boutons 1 à 6 en montrent un ; le mode Retoucher retouche chaque numéro à part.
- **Atelier** : une proposition peut maintenant déclarer `MODELS['clé'].exemplaires = 2 à 6` (traitée comme un bâtiment à niveaux : le numéro arrive dans `ctx.lvl`), ouverte côte à côte, étiquettes « N° 1 »…, écart plus serré qu'entre des bâtiments, nom de photo `-6exemplaires`.
- **Fichiers** : `dessin/modeles/lobby/requin-lisse.js`, `dessin/modeles/lobby/requin-six.js` (nouveau), `dessin/src/js/02-catalogue.js`, `05-scene.js`, `10-photo.js`, `dessin/test.js` (les six côte à côte à l'ouverture ; le test d'un bâtiment prend son dernier niveau), `dessin/LISEZMOI.md` § 3 bis, pages fabriquées `dessin/index.html`, `toit.html`, `ile.html`.
- **Triangles** : 28 483 par requin lissé (le requin d'origine : 4 176), 170 898 pour les six côte à côte. Calcul des congés : environ 1,5 s sur ordinateur, une seule fois pour les six (puis gardé), sans doute 3 à 5 s sur téléphone.
- **À vérifier** : le dessinateur a encore retouché le requin sur son téléphone sans l'envoyer ; quand `requin.eau.json` arrive, le recopier dans `requin.js` (§ 11) : la copie lissée et les six suivent d'eux-mêmes. De très près, petites marches de couleur là où les facettes des formes d'origine se voient.
- **Jeu** : rien de touché.
- **Tests** : `node dessin/test.js` : 0 raté. Non vérifié sur un vrai téléphone.

## 2026-11-30 — Essai : le requin d'eau aux jonctions lissées (copie)
- **Ce qui a changé** : à la demande du dessinateur (« lisse toutes les parties là où on voit les jonctions entre les formes »), une copie du requin d'essai, `requin.eau.lisse` (« Requin, type eau (essai, jonctions lissées) » dans les Propositions). Le requin d'origine `requin.eau` ne change pas : le dessinateur l'a retouché sur son téléphone sans l'envoyer, ses retouches restent valables. La copie refait le requin tel quel puis ajoute des congés : partout où deux formes lisses se touchent (tronc et tête, tronc et ventre, mâchoire, aileron, nageoire de nuque, nageoires pectorales, petites nageoires, queue), une surface arrondie comble l'angle. Rayon : le tiers de l'épaisseur de la plus fine des deux formes, entre 0,07 et 0,18 m (0,18 sous la tête, environ 0,1 au ventre et aux pectorales, 0,07 au pied des nageoires fines). Chaque congé prend la couleur et le dégradé de la forme la plus proche ; à son bord, sa lumière rejoint celle de la forme, sans couture. Les congés des pectorales battent avec elles. Les yeux, les dents, le fond de la gueule, les fentes des ouïes et la flaque ne sont pas touchés.
- **Fichiers** : `dessin/modeles/lobby/requin-lisse.js` (nouveau), pages fabriquées `dessin/index.html`, `toit.html`, `ile.html`.
- **Triangles** : 20 938 (le requin d'origine : 4 176 ; les congés en font 16 762). Même taille : 2,28 × 2,46 × 1,72 m. Calcul d'environ 1 s sur ordinateur à la première ouverture (puis gardé), sans doute 2 à 4 s sur téléphone.
- **Retoucher** : 60 pièces (les 44 du requin + 16 morceaux de congés). Les congés sont calculés sur le requin d'origine : retoucher la copie ne les déplace pas.
- **À vérifier** : de très près, quelques petits bords effilochés au coin de la gueule (là où mâchoire, tête, tronc et pectorale se rejoignent) et au pied des petites nageoires ; quand la pectorale bat, son congé glisse un peu contre le tronc. Si le dessinateur garde l'idée, la reporter dans `requin.js` (ou faire des congés une aide commune) une fois ses retouches reçues.
- **Jeu** : rien de touché.
- **Tests** : `node dessin/test.js` : 0 raté. Non vérifié sur un vrai téléphone.

## 2026-11-30 — Tirer pour rafraîchir dans l'Atelier
- **Ce qui a changé** : à la demande du dessinateur, on peut recharger l'Atelier en glissant un doigt vers le bas, seulement sur l'interface : depuis la barre du haut, ou dans la liste des modèles quand elle est remontée tout en haut. Une pastille descend sous le doigt (« Tire pour rafraîchir »), devient dorée vers 120 px (« Relâche pour rafraîchir ») et la page se recharge au lâcher ; moins loin, elle remonte et rien ne se passe (et le bouton touché au départ ne réagit pas). Pas sur la vue 3D (un doigt la tourne) ni en mode Retoucher. Le rafraîchissement du navigateur restait coupé (`overscroll-behavior: none`) : celui-ci le remplace.
- **Fichiers** : `dessin/src/js/12-rafraichir.js` (nouveau), `dessin/src/style.css` (`#tirer`), `dessin/test.js` (tirer un peu, tirer sur la vue 3D, tirer loin depuis la barre et depuis la liste), `dessin/LISEZMOI.md` § 9, pages fabriquées `dessin/index.html`, `toit.html`, `ile.html`.
- **Jeu** : rien de touché.
- **Tests** : `node dessin/test.js` : 0 raté. Essayé aussi comme sur un Pixel 7. Non vérifié sur un vrai téléphone.

## 2026-11-30 — Le requin d'eau prend les yeux triangulaires
- **Ce qui a changé** : à la demande du dessinateur (« change les yeux qu'avait le requin avant par ceux-là »), les yeux en amande du requin d'essai `requin.eau` (tour sombre, blanc, pupille, paupière) sont remplacés par l'œil triangulaire du mode Retoucher : cadre gris foncé (`0x3a4249`) et verre blanc pur sans ombre (canal `g`). Posés à plat sur le coin taillé de l'avant de la tête, pointe vers le museau (le dessinateur les a voulus ainsi, d'abord faits pointe vers l'extérieur), taille 0,34 (environ 0,30 × 0,33 m), le gauche en miroir du droit. Plus de pupille ni de paupière : le regard vient de la forme de l'œil.
- **Fichiers** : `dessin/modeles/lobby/requin.js` (copie de `formeOeil` et nouvelle aide `dansRepere`, qui pose une forme plate dans un repère et retourne ses triangles du côté miroir), pages fabriquées `dessin/index.html`, `toit.html`, `ile.html`.
- **Triangles** : 4 176 (avant : 3 100). Même taille : 2,28 × 2,46 × 1,73 m.
- **Retoucher** : 44 pièces (avant : 48) ; le cadre et le verre de chaque œil sont deux pièces, avec leur jumelle en miroir.
- **Jeu** : rien de touché.
- **Tests** : `node dessin/test.js` : 0 raté. Non vérifié sur un vrai téléphone.

## 2026-11-30 — Le verre d'œil blanc pur
- **Ce qui a changé** : à la demande du dessinateur (« une couleur vraiment blanche, tout blanc »), le « Verre d'œil » du mode Retoucher est maintenant blanc pur et sans ombre ni lumière (canal `g`, comme les choses qui brillent) : il reste blanc quel que soit l'éclairage, au lieu de paraître gris. Le cadre de l'œil ne change pas (gris foncé, ombré). Les formes lisses (œil, verre) n'ont plus de petites taches de couleur d'une face à l'autre (`jit: 0`).
- **Fichiers** : `dessin/src/js/12-retouche.js` (`FORMES` : option `ch`, `formeO`, et `canal()` pour le test), `dessin/test-retouche.js` (le verre est blanc pur, sans ombre), `dessin/LISEZMOI.md` § 11 (le verre se recopie avec `ch: 'g'`, `c: 0xffffff`), pages fabriquées `dessin/index.html`, `toit.html`, `ile.html`.
- **Jeu** : rien de touché.
- **Tests** : `node dessin/test.js` : 0 raté. Non vérifié sur un vrai téléphone.

## 2026-11-30 — L'œil redessiné, plus triangulaire
- **Ce qui a changé** : le dessinateur a trouvé l'œil du mode Retoucher trop rond (« c'est un peu plus triangulaire »). Contour relevé de nouveau sur sa photo : un triangle (coin du haut, pointe vers l'extérieur, coin du bas) aux côtés du haut et de la pointe droits, le côté intérieur un peu bombé, les coins arrondis sur une petite longueur (la pointe reste vive) ; le cadre est plus fin en haut et à gauche, plus épais vers la pointe et en bas, comme sur la photo. Le verre suit le nouveau creux. Même façon de s'en servir (Forme → « Œil », puis « Verre d'œil »).
- **Fichiers** : `dessin/src/js/12-retouche.js` (`formeOeil`), mots « œil en goutte » remplacés par « œil triangulaire » dans `dessin/LISEZMOI.md` § 11 et `dessin/test-retouche.js`, pages fabriquées `dessin/index.html`, `toit.html`, `ile.html`.
- **Triangles** : 492 l’œil, 246 le verre (avant : 360 et 180) ; forme d’environ 0,88 × 0,96 × 0,09 avant la taille. Le bord intérieur du cadre est pris sur le contour encore pointu, puis les deux contours sont arrondis de la même façon (sinon le bord intérieur se repliait dans les coins).
- **Jeu** : rien de touché.
- **Tests** : `node dessin/test.js` : 0 raté. Non vérifié sur un vrai téléphone.

## 2026-11-30 — L'œil en goutte, nouvelle forme du mode Retoucher
- **Ce qui a changé** : d'après une photo envoyée par le dessinateur (un œil de masque en forme de goutte, cadre en relief), deux nouvelles formes dans le bouton « Forme » du mode Retoucher : **Œil** (contour en goutte arrondi, pointe vers l'extérieur, cadre en relief autour d'un creux, gris foncé au départ) et **Verre d'œil** (la lentille, gris clair, qui se pose toute seule dans le creux de l'œil choisi, et dans sa jumelle si le miroir est mis). Un œil posé à gauche (x < 0) est retourné pour garder la pointe vers l'extérieur ; avec le miroir, sa jumelle est son image en miroir (taille X négative). Ombrage lisse. 360 triangles l’œil, 180 le verre (forme d’environ 0,84 × 0,99 × 0,09 avant la taille).
- **Fichiers** : `dessin/src/js/12-retouche.js` (`formeOeil`, `FORMES` avec options, `formeO`, `ajouterForme`), `dessin/test-retouche.js` (œil puis verre), `dessin/LISEZMOI.md` (§ 11 : les formes `oeil` et `verre`, comment les recopier), pages fabriquées `dessin/index.html`, `toit.html`, `ile.html`.
- **Jeu** : rien de touché.
- **Tests** : `node dessin/test.js` : 0 raté. Essayé aussi dans l'Atelier comme sur un Pixel 7, sur le requin : paire d'yeux en miroir, puis verres posés dedans. Non vérifié sur un vrai téléphone.

## 2026-11-30 — Le requin d'eau lissé
- **Ce qui a changé** : à la demande du dessinateur (« lisser un peu toutes les arêtes »), le requin d'essai `requin.eau` est arrondi : coins des anneaux de la tête, de la mâchoire, du corps et du ventre coupés et recoupés (`couper`, `adoucir`), bords des bouts arrondis, contours des nageoires, des yeux et des paupières arrondis (les pointes gardées), et ombrage lisse avec arêtes vives au-delà de 60° (comme le lissage automatique de Blender). Les dents, la cicatrice et le fond de la gueule restent en facettes franches. Forme, taille et place des pièces inchangées.
- **Fichiers** : `dessin/modeles/lobby/requin.js`, pages fabriquées `dessin/index.html`, `toit.html`, `ile.html`.
- **Triangles** : 3 100 (avant : 1 436). Même taille : 2,28 × 2,46 × 1,77 m.
- **Retoucher** : mêmes pièces qu'avant (48), mais les grosses pièces ont plus de points (la tête en a environ 320).
- **Jeu** : rien de touché.
- **Tests** : `node dessin/test.js` : 0 raté. Non vérifié sur un vrai téléphone.

## 2026-11-29 — Le requin d'eau, créature d'essai d'après le croquis « Type eau »
- **Ce qui a changé** : un nouveau modèle 3D en proposition, `requin.eau` (« Requin, type eau (essai) »), fait d'après la feuille de croquis du dessinateur (vues de face, de trois-quarts et de profil ; le « Type feu » coupé en bas de la feuille est laissé de côté). Un requin dressé sur sa queue fourchue (elle lui sert de pieds), grosse tête en bloc, gueule ouverte aux dents en zigzag, yeux en amande plissés de colère, cicatrice cousue de chaque côté, aileron sur le crâne, nageoire de nuque, grandes nageoires pectorales qui battent doucement, petite flaque et gouttes. **Ce n'est pas une entité du jeu** : c'est un essai, à part, pour tester le passage croquis → 3D → mode Retoucher. Il apparaît en tête de la liste de l'onglet Île céleste (« Propositions : nouveaux modèles »). Pièces pensées pour le mode Retoucher : 48 pièces, chacune avec de vrais points ; gauche et droite en miroir exact (le Miroir retrouve les yeux, paupières, cicatrices, lobes de la queue, nageoires).
- **Atelier** : un nouveau modèle proposé peut maintenant donner son nom dans la liste (`MODELS['…'].nom = '…'`), au lieu d'afficher sa clé (`dessin/src/js/02-catalogue.js`). La photo de la feuille, envoyée sous un nom de fichier quelconque, est rangée sous `dessin/images/divers/requin-eau-croquis.jpg`.
- **Fichiers** : `dessin/modeles/lobby/requin.js` (nouveau), `dessin/src/js/02-catalogue.js`, `dessin/images/divers/requin-eau-croquis.jpg` (renommée), pages fabriquées `dessin/index.html`, `toit.html`, `ile.html`.
- **Triangles** : 1 436 (corps 1 376, nageoires pectorales 30 + 30). Taille 2,28 × 2,46 × 1,77 m (2,45 m avec l'aileron ; le joueur : 1,70 m). Regarde vers +Z.
- **Collisions / porte / emprise** : sans objet (pas dans le jeu).
- **Jeu** : rien de touché.
- **Tests** : `node dessin/test.js` : 0 raté. Vérifié aussi dans l'Atelier comme sur un Pixel 7 : le nom dans la liste, le mode Retoucher (cuisson identique à `K.bake`, pièces jumelles trouvées). Non vérifié sur un vrai téléphone.
- **Pour Frédéric** : rien à faire. Si un jour le dessinateur veut ce requin dans un jeu (le bestiaire de L'Île des Cinq, par exemple), il te le dira.

## 2026-11-29 — Le mode « Retoucher » : retoucher les modèles 3D à la main, comme dans Blender
- **Ce qui a changé** : ⋯ Plus → « 🛠 Retoucher ce modèle (pièces et points) ». Le dessinateur touche une pièce du modèle (arêtes orange) et la déplace, la tourne ou change sa taille d'un doigt (axes X / Y / Z au choix), change sa couleur (couleurs de l'élément, palette du jeu ou autre), la copie, la supprime, ajoute une forme simple. Mode **Points** (le mode Édition de Blender) : il attrape les sommets d'une pièce. **Miroir** gauche/droite, annuler / rétablir. Ses retouches restent sur son téléphone ; « Envoyer mes retouches à mon Claude » télécharge `<clé>.json` à déposer dans `dessin/retouches/` (page d'envoi de GitHub). L'Atelier montre ensuite le modèle retouché à tous (🛠 devant le nom) tant que le code du modèle ne change pas. Mode d'emploi pour le Claude du dessinateur : `dessin/LISEZMOI.md` § 11 (comment recopier les retouches dans le code).
- **Fichiers** : `dessin/src/js/12-retouche.js` (nouveau), `01-base.js`, `04-etat.js` (fabrique applique les retouches), `05-scene.js`, `07-gestes.js`, `08-boucle.js`, `12-plus.js`, `13-demarrage.js`, `dessin/src/page.html`, `dessin/src/style.css`, `dessin/fabriquer.py` (`K.make` retient sa graine dans l'Atelier ; injection de `dessin/retouches/*.json`), `dessin/retouches/LISEZMOI.md` (nouveau dossier), `dessin/test-retouche.js` (nouveau), `dessin/test.js`, `dessin/LISEZMOI.md` (§ 9, nouveau § 11), pages fabriquées `dessin/index.html`, `toit.html`, `ile.html`.
- **Jeu** : rien de touché (ni `kit.js`, ni les modèles, ni `index.html` racine, ni `atelier/VERSION`). La cuisson de `K.bake` est recopiée dans l'Atelier (pour savoir où finit chaque pièce) ; le test vérifie qu'elle donne exactement les mêmes sommets sur un modèle de chaque page.
- **Tests** : `node dessin/test.js` : 0 raté, dont `dessin/test-retouche.js` (Pixel 7 en portrait et en paysage, vrais gestes : choisir, déplacer, annuler, miroir, tourner, taille, couleur, points, copier, forme, supprimer, envoyer, retouches du dépôt, niveaux d'un bâtiment, fichier illisible sauté par `fabriquer.py`). Non vérifié sur un vrai téléphone.
- **Pour Frédéric** : rien à faire pour le jeu. Si un jour la cuisson de `atelier/gfx/kit.js` change, l'Atelier du dessinateur en a une copie (`cuire` dans `dessin/src/js/12-retouche.js`) : `node dessin/test.js` le signalera.

## 2026-11-29 — Planche, l'appli de dessin 2D, entre dans l'Atelier
- **Ce qui a changé** : Planche (l'appli de dessin faite le 24/11, fichier `index.html` fourni par le dessinateur) devient `dessin/planche.html`, une page à part dans le périmètre de l'appli Atelier. Bouton ✏︎ « Dessiner » dans la barre du haut de l'Atelier (et dans ⋯ Plus), bouton « Atelier » dans Planche pour revenir. Les dessins restent sur le téléphone (IndexedDB + `navigator.storage.persist()`, dit en clair dans la galerie). Exports PNG, JPEG, ZIP par de vrais téléchargements. « Envoyer pour validation » devient « Envoyer à Frédéric » (PNG transparent recadré `<héros>_<posture>.png`, enregistré sur le téléphone, puis lien vers la page d'envoi de GitHub, dossier `heros`, `batiments`, `cartes` ou `divers`). Le 📷 de l'Atelier ouvre un menu : « Enregistrer la photo » ou « Dessiner par-dessus » (la vue passe à Planche par IndexedDB, calque de référence en mode Transformer). Retirés de Planche : le stockage partagé de claude.ai, les polices Google et JSZip (plus aucun accès au réseau).
- **Fichiers** : `dessin/src/planche/` (nouveau : `page.html`, `style.css`, `js/*.js`), `dessin/planche.html` (fabriquée), `dessin/fabriquer.py`, `dessin/src/page.html`, `dessin/src/style.css`, `dessin/src/js/09-dock.js`, `10-photo.js`, `12-plus.js`, `dessin/test.js`, `dessin/test-planche.js` (nouveau), `dessin/LISEZMOI.md` (§ 5, § 9, nouveau § 10), pages fabriquées `dessin/index.html`, `toit.html`, `ile.html`.
- **Jeu** : rien de touché (ni `index.html` racine, ni `atelier/VERSION`).
- **Tests** : `node dessin/test.js` : 0 raté (modèles, interface iPhone 13, puis Planche comme sur un Pixel 7 en portrait et en paysage avec de vrais gestes tactiles : tracer, annuler à deux doigts, calques, enregistrer, rouvrir, exporter, envoyer, « Dessiner par-dessus »). Non vérifié sur un vrai téléphone.
- **Pour Frédéric** : le dessinateur voulait aussi que `claude/jv-reprise.md` (ta fiche de reprise du projet « Jv ») soit mise à jour ; son Claude n'y a pas accès. Merci d'y noter que Planche vit maintenant dans l'Atelier : `dessin/planche.html`, sources `dessin/src/planche/`, mode d'emploi `dessin/LISEZMOI.md` § 10.

## 2026-11-29 — Test de connexion
- **Ce qui a changé** : rien dans le jeu ni dans l'Atelier. Le dessinateur a relié son compte GitHub ; cette entrée vérifie que son Claude peut récupérer la dernière version (`main` f68fabf, fusionnée dans `dessin`) et pousser.
- **Où l'on publie** : le dessinateur a choisi de publier l'Atelier directement sur `main`, comme le dit le mode d'emploi (§ 2). Le journal de la branche `dessin` est donc publié ici ; cette branche ne sert plus.
- **Fichiers** : `dessin/JOURNAL.md`
- **À vérifier** : rien.

## 2026-11-29 — Création de la branche `dessin`
- **Ce qui a changé** : rien dans le jeu ni dans les modèles. La branche `dessin` est créée à partir de `main` (62a85d9) pour que le bouton « Envoyer un dessin » de l'Atelier ait une branche où déposer les photos. L'exemple d'entrée du journal est retiré, comme demandé.
- **Fichiers** : `dessin/JOURNAL.md`
- **Triangles** : inchangés.
- **Collisions / porte / emprise** : inchangées.
- **Captures** : aucune.
- **À vérifier** : rien à fusionner pour le jeu ; seul le journal change.
- **Commit(s)** : celui qui crée cette entrée.
