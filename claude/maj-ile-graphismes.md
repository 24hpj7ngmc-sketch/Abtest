# Fiche : le nouveau rendu de l'île (commande du 11/12 de Grand Dieu tout-puissant)

Fabriqué et publié sur `main` par le même Claude (demandé dans la commande). Versions : **V22.5** (11/12, première partie), **V22.6**, **V22.7** puis **V22.8** (12/12).
Tout est **sur l'île d'essai seulement**, derrière le bouton DEV « Nouveau rendu » et ses sous-boutons ; rien dans la sauvegarde ni sur le réseau
(les réglages sont dans `localStorage['ile5-rendu']`).

- **Garde-fou : OK** (19 contrôles, avant chaque publication).
- **Tests lancés** : `tests/runrendu.js` (nouveau, avec le moteur d'aperçu et avec le vrai three.js r128), la série éclair `./vite.sh`,
  `runeau`, `runpaliers`, `runpacks`, `runmusique`, `runcartemenu`, `runmaison`, `rundevpotes`.
- **Tests sautés : la série complète (`tout.sh`), les séries de Dernier Toit et de L'Île des Cinq (rien n'y a été touché), les tests de l'Atelier (`dessin/`, pas touché).**
  `runmultiok` a eu 2 ratés pendant que la machine calculait des captures ; relancé seul : 0 raté.
- **Images par seconde : NON MESURÉES.** Ici il n'y a pas de carte graphique (une image met plusieurs secondes à se calculer) : seul l'iPhone de
  Grand Dieu tout-puissant peut le dire (compteur du panneau DEV, chaque effet a son bouton pour comparer).

## Retour de l'essai sur iPhone (12/12) et V22.8

- **26 images/s au spawn, tout allumé** (« ok, mais pas très fluide »). C'est la seule mesure : pas de chiffre « Nouveau rendu : non », ni effet par effet.
  Fait en V22.8 sans toucher à l'image : la carte d'ombres une image sur deux, le reflet l'autre. **Gain non mesuré** (à revoir sur l'iPhone).
- **« Le son est bugué je crois »** : pas de détail. Corrigé ce qui pouvait y ressembler : les oiseaux faisaient des « bips » aigus, les grillons claquaient
  17 fois par seconde. **Pas écouté** (impossible ici).
- **Les gardes** : la nuit, les habitants rentrent et disparaissent jusqu'à l'aube ; 4 gardes au moins patrouillent avec une lanterne. Vu sur une capture.
- **Les vrais modèles (étape 9)** : « on verra plus tard ».

## Ce qui est fait, étape par étape

| Étape | Fait | Bouton DEV | Fichier |
|---|---|---|---|
| 1. Chaîne de rendu et lumière | ombres du soleil qui suivent le regard, ciel à nuages, occlusion, brume d'altitude, halos, courbe « film », anticrénelage | Ombres · Occlusion · Halos | `lobby/rendu.js` |
| 2. Rayons du soleil | rayons calculés dans la carte d'ombres ; feuilles traversées par la lumière à contre-jour ; le feuillage laisse passer la moitié du soleil (sous-bois tacheté) | Rayons du soleil | `lobby/rendu.js` |
| 3. Sol et herbe haute | sol nuancé ; herbe en 4 anneaux autour de soi (18 800 touffes au plus, grille fixe, vent), jamais sur un chemin, un bâtiment, le sol peint ; jusqu'à l'eau sur les berges douces | Herbe haute | `lobby/rendu-herbe.js` |
| 4. Eau | le lac de la montagne remis en eau (bug de la zone d'eau) ; vaguelettes, reflets du ciel, écume au bord, eau blanche sur les pentes ; vrai reflet du décor (une 2e vue en quart de taille, seulement à moins de 160 m d'une eau plate) ; brume au pied des cascades et là où une rivière quitte l'île | Reflet du décor | `lobby/rendu-eau.js` |
| 5. Dessous et bord | ce qui cachait le dessous : la mer de nuages (un disque opaque à −34 m) ; la roche du dessous était déjà épaisse ; ajoutés sous le rebord, là où on les voit : 130 racines, 34 groupes de cristaux pointe en bas ; la mer de nuages bouge et prend le soleil ; 16 îlots suspendus fixes avec chutes | Féerie | `lobby/rendu-fee.js` |
| 6. Fluidité | triangles et appels de dessin mesurés (tableau plus bas) ; leviers prêts (`RN.q` dans `rendu.js`) ; **images/s : à mesurer sur l'iPhone** | tous | |
| 7. Jour, nuit, féerie | cycle de 40 min sur l'heure réelle (aube 0–3, plein jour 3–17, heure dorée 17–22, crépuscule 22–25, nuit 25–40, fondus de 90 s), le même pour tous, pas envoyé sur le réseau ; soleil d'est en ouest puis lune ; étoiles, aurore, astre à anneau éclairé par le soleil ; fenêtres et lanternes plus fortes la nuit ; lueurs or et turquoise ; cristaux à facettes posés selon le terrain (rive, forêts) et reposés quand il change ; outil « Moment » pour sauter à un moment | Féerie · Moment | `lobby/rendu-fee.js` |
| 8. Vie et sons | 3 troupeaux de moutons dans les prés (ils broutent, marchent, dorment la nuit), 2 vols d'oiseaux le jour, 40 papillons, 9 carpes dans le lac ; ambiance du lieu (eau, feuilles, vent des hauteurs et du bord, grillons la nuit, oiseaux le jour, chouette la nuit) ; musique de nuit `ilenuit` en fondu | Vie et sons | `lobby/rendu-vie.js`, `sons/sound.js`, `sons/musique.js` |
| 9. Vrais modèles | **pas fait** : la commande dit « si les images/s le permettent », il faut d'abord la mesure sur l'iPhone | | |
| 10. Carte et noms | noms des lieux sur la grande carte (Grand-Place, forêts, grande forêt, lac, montagne, coins découverts) ; petit soleil / petite lune près de la mini-carte | (avec « Nouveau rendu ») | `lobby/rendu-fee.js`, `lobby/carte.js` |

« Nouveau rendu : non » remet le dessin d'avant (ciel, brouillard, ombres, eau, matières, musique) : vérifié par `runrendu.js` sur l'état du jeu, **pas par une
comparaison image contre image**. Les vraies îles et les mini-jeux ne passent jamais par le nouveau rendu (`rnIci()`).

## Ce que ça coûte (mesuré ici, 1266 × 585)

Les triangles et les appels de dessin comptent **toutes les passes** d'une image (la vue, la carte d'ombres, le reflet).

| Vue | Jeu d'avant | Nouveau rendu, tout allumé |
|---|---|---|
| Place | 0,67 M de triangles · 389 appels | 1,39 M · 588 |
| Forêt | 0,53 M · 196 | 1,41 M · 436 (1,88 M · 631 avant la correction du reflet, V22.7) |
| Île vue du ciel | 0,72 M · 489 | 1,67 M · 844 |
| Lac | 0,28 M · 263 | 0,88 M · 663 |
| Nuit (place) | | 1,37 M · 597 |

Ce que coûte chaque effet (en l'éteignant, vue de la forêt ; le reflet : vue du lac) :

| Effet | Triangles | Appels de dessin |
|---|---|---|
| Ombres (la scène redessinée dans la carte d'ombres) | 0,57 M | 200 |
| Herbe haute | 0,22 M | 7 |
| Féerie (cristaux, îlots, lueurs, racines) | 0,08 M | 16 |
| Vie (moutons, oiseaux, papillons, carpes) | 0,01 M | 11 |
| Reflet du décor dans l'eau | 0,32 M | 260 |
| Occlusion, halos, rayons, anticrénelage | 0 (ce sont des passes plein écran) | une dizaine en tout |

**À savoir** : le reflet se calculait même en forêt, pour un bout de ruisseau à peine visible (0,47 M de triangles et 195 appels pour rien).
Corrigé en V22.7 : il ne se déclenche que devant une vraie étendue d'eau plate (≈ 500 m² à moins de 160 m). Tout éteint sauf la chaîne de rendu,
la forêt coûte exactement comme avant (0,53 M).

## Les 8 vues, image de la commande contre capture du jeu

Les captures sont dans `claude/ile-graphismes/` (à gauche l'image de la commande, à droite le jeu). Mon avis, franchement :

| Vue | Mon avis |
|---|---|
| 1. Place | **Proche.** Ombres, ciel, brume, halos, herbe : au niveau. Mon herbe est un peu plus sombre et plus bleue que la tienne. |
| 2. Forêt | **Proche.** Mes brins du premier plan sont plus larges que les tiens. Il y a des cristaux dans ma capture (ton image date d'avant la féerie) : voir la question 2. |
| 3. Île vue du ciel | **En dessous.** L'éblouissement du soleil, à gauche, est plus fort que sur ton image, avec un point brûlé ; je n'ai pas trouvé pourquoi (les réglages sont ceux de la recette). Les îlots n'étaient pas sur ton image n° 3. |
| 4. Forêt, rayons | **En dessous.** Chez toi une allée d'herbe en plein soleil et une grande lueur ; chez moi un sous-bois tacheté de lumière, plus sombre, et une lueur plus petite. Pas de faisceaux nets entre les branches comme le demande ton texte (ton image n'en montre pas non plus). C'est le raté que je n'ai pas réussi à reprendre. |
| 5. Lac, reflet | **Proche.** Eau, reflet du décor, écume, cascade : au niveau. Mon reflet du soleil fait une colonne blanche plus marquée, mon ciel est plus violet. L'herbe des berges vient d'être ajoutée. |
| 6. Lac féerie | **Presque.** Astre à anneau, étoiles, eau : au niveau. Les cristaux de la rive viennent d'être corrigés (ils n'y étaient pas du tout hier) ; ils sont moins nombreux et moins hauts que les tiens. Lueurs plus discrètes que les tiennes. |
| 7. Forêt féerie | **En dessous.** Cristaux et lueurs présents, mais la grande lueur rose au bout de l'allée est bien plus faible chez moi, et l'allée moins éclairée (même cause que la vue 4). |
| 8. Île vue du ciel féerie | **Proche.** Astre, îlots (6 visibles contre 7), ciel rose : au niveau. Éblouissement à gauche encore un peu plus large. J'ai tourné le soleil de 0,15 radian pour le cadrer comme sur ton image (son angle n'est pas écrit dans la recette). |
| Nuit (pas d'image) | Lisible, bleue, jamais noire ; aurore et étoiles ; le palais éclairé par ses fenêtres est un peu « brûlé » par le halo. À ton goût. |
| Aube (pas d'image) | Ressemble à un jour brumeux avec le soleil bas derrière le palais. À ton goût. |

## Pas vérifié

- **Les images par seconde** (voir plus haut) : c'est le point le plus important, et je ne peux pas le mesurer.
- **Sur un vrai téléphone** : rien n'a été vu sur un iPhone. Si un shader est refusé, le jeu revient tout seul au dessin d'avant et le panneau DEV le dit
  (« Nouveau rendu : en panne »), mais ce filet n'a été essayé qu'ici.
- **Les sons et la musique de nuit** : le code tourne sans erreur, mais je ne peux pas les écouter. Le volume de chaque couche est à régler à l'oreille.
- **Les animaux** : comptés par le test (moutons trouvés dans les prés), regardés sur une seule capture de loin.
- **Le lac sur ton île à toi** : la réparation remplit le lac au moment où il se crée. Si ton île l'avait déjà créé « à sec », dis-le-moi : il faudra le remettre en eau une fois.
- La page de test fabrique l'île d'un coup : il y restait de l'eau posée sur une pente près du lac ; je l'enlève dans l'outil de captures (pas dans le jeu).
- Les captures 2, 3, 4, 7, nuit et aube datent d'avant le dernier réglage de l'herbe (elle pousse maintenant aussi sur le sol gris en pente douce, comme dans la recette) : les vues 1, 5, 6 et 8 ont été refaites après, pas celles-là.
- Le grand îlot proche, vu du ciel (vue 8, en haut à droite), n'est qu'un cône : de près il fait pauvre.
- « Nouveau rendu : non » = le jeu d'avant **au pixel près** : pas prouvé par une comparaison d'images.

## Questions pour Grand Dieu tout-puissant

1. **Si l'iPhone ne tient pas 60 images/s, que couper d'abord ?** Je recommande cet ordre : le reflet du décor dans l'eau (une 2e vue de la scène), puis les rayons, puis la portée des ombres (90 m → 60 m), puis l'herbe du 4e anneau. Les ombres et l'herbe proche sont ce qui change le plus l'image : à garder en dernier.
2. **Cristaux et îlots : visibles à toute heure, ou surtout au crépuscule et la nuit ?** Aujourd'hui : toujours là, ils brillent trois fois plus au crépuscule et la nuit. Je recommande de garder ça (ils sont posés dans le décor, les faire disparaître le jour ferait bizarre).
3. **Chaque niveau garde-t-il ses ajouts dans le cycle ?** Aujourd'hui : l'astre à partir du niveau 4 ; le reste (aurore, étoiles) à tous les niveaux de l'île d'essai. Je recommande : aurore au niveau 6 seulement, comme avant, et tout au niveau 6.
4. **La nuit, les habitants rentrent et des gardes patrouillent avec une lanterne ?** Pas fabriqué (c'était une proposition de la commande). Je recommande oui, après la mesure sur l'iPhone.
5. **Le découpage du cycle (25 min de jour, 15 min de nuit) et la course du soleil (est → sud → ouest)** : à ton goût après l'avoir vu tourner ; le bouton DEV « Moment » saute d'un ciel à l'autre.

## Pour la suite

- Le réglage **« Qualité haute / basse »** est pour la prochaine mise à jour (pas fabriqué ici, comme demandé) ; les leviers existent déjà dans `RN.q`
  (taille de la carte d'ombres, portée des ombres, pas des rayons, occlusion, taille du reflet, nombre de touffes par anneau).
- Étape 9 (vrais modèles) : à lancer après la mesure sur l'iPhone ; le Direct de l'Atelier s'applique dès qu'on touche un modèle.
- Outils : `tests/rendushot.js` (les 8 vues + nuit + aube ; `CARTE=1` : l'écran et la grande carte), `tests/runrendu.js`.
