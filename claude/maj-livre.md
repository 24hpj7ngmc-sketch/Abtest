# Fiche : le livre devient le jeu (commande `LE_LIVRE` du 12/12 de Grand Dieu tout-puissant)

**Lot 1 « la vie du village » : fait, version V22.13, publié sur `main` le 12/12 après le « go » de Grand Dieu tout-puissant. Ses questions sont repoussées (`claude/a-plus-tard.md`).**
**Lot 2 « les quêtes » : fait, version V22.14.**
**Lot 3 « les bâtiments “Bientôt” et la nouvelle économie » : fait, version V22.15, sur la branche `claude/tender-hawking-mhgaez`. Pas publié : j'attends le « go » de Grand Dieu tout-puissant sur les captures.**
Le lot 4 n'est pas commencé.

# LOT 3 · les bâtiments « Bientôt » et la nouvelle économie (V22.15)

Tout est **sur l'île d'essai seulement** (grande île, niveau 6), derrière le bouton DEV « Le livre · lot 3 » (il éteint tout d'un coup et remet les noms, la Mine et le Marchand d'avant).
Les vraies îles ne changent pas (contrôlé par le test). Les mini-jeux et leur contrat ne sont pas touchés. **Rien de nouveau sur le serveur du crew.**
La sauvegarde : une seule nouvelle clé, `l3` ; rien de renommé, rien d'enlevé. Les 14 bâtiments du jeu n'ont pas bougé ; leur style et `dessin/` ne sont pas touchés.

- **Garde-fou : OK.**
- **Tests lancés** : `tests/runbientot.js` (nouveau, ≈ 1 min, « tout passe ») ; `tests/runvie.js` et `tests/runquetes.js` (lots 1 et 2, « tout passe ») ; les captures `tests/bientotshot.js` avec le vrai three.js r128 (aucune erreur).
- **Tests sautés : la série complète (`tout.sh`), la série éclair `./vite.sh`, `runrendu`, les séries de Dernier Toit et de L'Île des Cinq (leur code n'est pas touché), les tests de l'Atelier (`dessin/`, pas touché ; le garde-fou n'a pas pu contrôler ses pages : clone partiel).**
- **Le Direct** : pas utilisé. Le chantier, le Moulin, la Serre et le mât sont assemblés avec le kit dans `lobby/bientot-modeles.js`, comme aux lots 1 et 2.
- **Retouches hors du lot** (petites) : `recoltes.js` (la Mine donne de l'Alzium), `gains.js` et `mini-jeu.js` du lobby (la ligne « Butin : Marbrufle » de l'écran de fin ; le code des mini-jeux n'est pas touché), `packs.js`, `rendu-herbe.js`, `rendu-fee.js` (ni arbre, ni herbe haute, ni cristal dans un chantier), `planG.js` (la carte), `boucle.js`, `outils.js`, `dev.js`, `etat.js`, `progression.js`, `page.html`, `style.css`.

## Les captures du lot 3 (`claude/livre/bientot-*.png`)

- Chantiers : `bientot-chantier-colisee` (un grand), `-marche`, `-tfeu` (un temple), `-garde3` (un petit), `-trophees` (la Grand-Place), `-nuit`, `bientot-chantiers-ciel`, `bientot-chantier-haut`.
- Pages : `bientot-page-bientot`, `bientot-page-nid`, `bientot-atelier`, `bientot-atelier-nouveaux` (et `-2`), `bientot-mine`, `bientot-carte`.
- Économie : `bientot-moulin-*`, `bientot-serre-*` (à bâtir, en chantier, bâti, la page, le soir).
- `bientot-palais`, `bientot-siege`, `bientot-banniere-*` (le siège du crew, la bannière), `bientot-marchand`, `bientot-marchand-demain`, `bientot-dev`.

## Ce qui est fait

- **Les 22 bâtiments « Bientôt » (3.1)** : 32 places (les 3 terrains, les 6 temples et les 4 tours comptent chacun). Chaque place est un chantier : palissade, échafaudage, mur commencé, pierres taillées, treuil qui tourne, et un grand panneau à cadenas (couleur `#5a4636`) « BIENTÔT · nom · niveau N de l'île ». Toucher le panneau (ou le bouton d'action) ouvre la petite page « Bientôt » : le nom et le rôle en une ligne. La Place des trophées est faite de socles vides autour de la Grand-Place. Les chantiers sont sur la carte (un cadenas).
- **Le recalage sur le plan G** : chaque place part du croquis et glisse jusqu'au premier endroit libre (ni bâtiment, ni chemin, ni rivière, ni eau, ni pente forte). 17 places sur 32 n'ont pas bougé ; le plus grand glissement est de 51 m (les Bains). Arbres, herbe haute et cristaux s'écartent du chantier.
- **Ce qui ouvre à chaque niveau (3.2)** : la table `L3_NIV` (tête de `lobby/bientot-table.js`) ; les propositions sont marquées `prop` et se changent d'un chiffre.
- **La nouvelle économie (3.3)** : le **Moulin** (or) et la **Serre céleste** (éclats) s'ouvrent pour de bon : on les bâtit à l'Atelier des bâtisseurs ou sur place, le chantier dure, puis ils produisent, on récolte, on les améliore (6 niveaux). La Mine devient la **Mine d'Alzium** : elle donne de l'Alzium, plus d'or. Le **Marbrufle** tombe parfois comme butin d'une partie (une ligne sur l'écran de fin). Les Carrières restent fermées.
- **Les rôles (3.4)** : l'**Atelier des bâtisseurs** a une ligne « Nouveaux » : c'est là qu'on achète les nouveaux bâtiments (les fermés y sont en gris, avec leur niveau). Le **Palais** est le **siège du crew** : nom, blason (8), couleurs (8), adjoints, invités ; la bannière du crew flotte au Palais et sur la Grand-Place. Le **Marchand** est **ambulant** : 4 offres qui changent chaque jour, dont une rare (plan de décor, tenue, œuf de dragon). La Mairie garde les villageois.
- **DEV** : allumer/éteindre le lot, finir un chantier, tout bâtir, remplir les récoltes, passer au jour suivant (marchand), remettre à zéro.

## Le barème du lot 3 (une seule table : `L3_T`, en tête de `atelier/src/lobby/bientot-table.js`)

| Quoi | Chiffre |
|---|---|
| Moulin, or par heure (niveaux 1 à 6) | 30 / 45 / 65 / 90 / 120 / 160 |
| Serre céleste, éclats par heure (niveaux 1 à 6) | 8 / 12 / 17 / 23 / 30 / 40 |
| Réserve pleine | 8 h de production ; récolte possible dès 10 or / 5 éclats |
| Prix d'un niveau | 0,6 × le prix du même niveau de la Mine |
| Durée du chantier (niveaux 1 à 6) | 1 min / 5 min / 20 min / 1 h / 3 h / 8 h ; finir tout de suite : 5 éclats par minute restante |
| Mine d'Alzium | 0,25 Alzium pour 1 or d'avant |
| Butin d'une partie | 3 chances sur 10 ; 10 à 30 Marbrufle ; le double pour une victoire |
| Siège du crew | 2 adjoints ; nom de 24 lettres au plus |
| Marchand ambulant | 3 offres communes + 1 rare par jour (11 communes, 7 rares dans `L3_OFFRES`) |
| Chantier | clairière de 9 m autour ; le panneau se lit à 4,5 m ; recalage cherché jusqu'à 75 m, pente 3,5 m au plus |

Ce qui ouvre (`L3_NIV`) — validé : la table de la commande. **Propositions** : Tour des défis 4 ; Auberge et Atelier de couture 3 ; terrains 2 / 4 / 6 ; temples Feu 1, Eau 2, Nature 3, Terre 4, Élec 5, Vent 6.

## Ce qui n'est pas vérifié

- Pas essayé sur un vrai téléphone (le toucher du panneau, la vitesse avec 32 chantiers).
- Le siège du crew ne va pas sur le serveur : nom, blason et couleurs restent sur ton téléphone ; les adjoints demandent de vrais membres ; « accueillir les invités » est un réglage qui ne fait encore rien.
- Les tenues et les œufs achetés au marchand sont seulement rangés dans la sauvegarde (rien à en faire avant un autre lot).
- L'île d'essai est au niveau 6 : on ne voit pas l'effet des niveaux (un chantier qui s'ouvre) en jouant, seulement dans la table et le test.
- Le Musée donne toujours de l'or et le Hall des éclats, comme avant.
- Plusieurs places tombent sur la montagne enneigée (le croquis les met là).
- Les modèles du Moulin et de la Serre sont provisoires (kit).
- Une grande pierre du décor touche le chantier du Temple du Feu (capture `bientot-chantier-tfeu`) : pas trouvé d'où elle vient, pas écartée.
- La bannière de la Grand-Place est plantée entre des arbres (capture `bientot-banniere-place`).

## Questions (aucune ne bloque)

1. Le Moulin : je prends le moulin à vent du dessinateur (`dessin/modeles/lobby/studio-moulin-a-vent.js`) ? Et sa tour de guet pour les Tours de garde ? Il faut ton accord pour les faire entrer dans le jeu.
2. Les niveaux proposés ci-dessus te vont ?
3. Les offres et les prix du marchand ambulant, les chiffres du Moulin et de la Serre : à ton goût ?
4. Le siège du crew sur le serveur (pour que les membres voient le même blason) : à faire, et quand ?
5. Le Musée et le Hall : ils gardent leur or et leurs éclats ?

# LOT 2 · les quêtes (V22.14)

Tout est **sur l'île d'essai seulement**, derrière le bouton DEV « Le livre · lot 2 : les quêtes » (il éteint tout d'un coup ; il s'appuie sur le lot 1).
Les vraies îles ne changent pas (contrôlé par le test). Les mini-jeux et leur contrat ne sont pas touchés. **Rien de nouveau sur le serveur du crew.**
La sauvegarde : une seule nouvelle clé, `qt`, sur l'île d'essai ; rien de renommé, rien d'enlevé.

- **Garde-fou : OK** (voir la fin de la fiche pour le détail du dernier passage).
- **Tests lancés** : `tests/runquetes.js` (nouveau, ≈ 1 min 30, « tout passe ») ; `tests/runvie.js` (lot 1, « tout passe ») ; les captures `tests/queteshot.js` avec le vrai three.js r128 (aucune erreur).
- **Tests sautés : la série complète (`tout.sh`), la série éclair `./vite.sh`, `runrendu`, les séries de Dernier Toit et de L'Île des Cinq (rien n'y a été touché), les tests de l'Atelier (`dessin/`, pas touché).**
- **Le Direct** : pas utilisé. Les modèles nouveaux (visiteurs, œuf, tente, bannière, brasero, nid…) sont assemblés avec le kit dans `lobby/quetes-modeles.js`, comme au lot 1 ; ce ne sont pas des fichiers de modèle. La mère dragon réutilise le dragon du jeu (`cel.dragon`).

## Les captures du lot 2 (`claude/livre/quete-*.png`)

- Habitants : `quete-marque` (le « ! » au-dessus de celui qui demande), `quete-demande` (sa fiche, ACCEPTER), `quete-journal`, `quete-journal-habitants`, `quete-carte` (l'onglet Quêtes du menu de la carte).
- Visiteurs : `quete-visiteur`, `quete-choix`, `quete-choix-suite` ; les suites qui se voient sur l'île : `quete-oeuf`, `quete-gardes`, `quete-barde`, `quete-tente`, `quete-banniere`, `quete-champis`, `quete-arbre`, `quete-fleurs`, `quete-eau`, `quete-mascotte`.
- Histoire : `quete-chap1-gardien`, `quete-chap1-journal`, `quete-chap1-braise`, `quete-chap1-flamme`, `quete-chap1-fin`, `quete-chap2-piste`, `quete-chap2-mere`, `quete-chap2-journal`, `quete-chap2-fin`.
- `quete-dev` : les boutons DEV du lot.

## Ce qui est fait

- **Le moteur (2.1)** : un journal des quêtes (bouton de l'onglet « Quêtes » du menu de la carte) ; une marque au-dessus de celui qui propose (« ! » nouvelle, « … » en cours, « ✓ » à rendre) ; des étapes ; une récompense ; les annonces passent sous le bandeau, jamais au milieu. Les quêtes sont **des données** : `QT_HAB`, `QT_CHOIX`, `QT_CHAP` dans `lobby/quetes-table.js` (ajouter une quête = ajouter une ligne).
- **Vingt quêtes d'habitants (2.2)** : tirées au hasard chaque jour, elles passent par les bâtiments (entrer, améliorer, mannequin, défi de la Taverne, offrir un plat, chercher un objet perdu, accompagner, chasser un bébé dragon, faire une partie). Aider fait monter ce que le villageois pense de toi (+ 8, table du lot 1) et un peu l'humeur. Le test les joue toutes les vingt jusqu'au bout.
- **Huit quêtes à choix (2.3)** : un visiteur arrive à pied par le bord de l'île. Deux choix, deux suites différentes qui se voient : l'œuf (un bébé dragon ami / les gardes l'emmènent), la barde (elle reste et on l'écoute / elle repart), les sans-toit (une maison de plus / une tente), la chasseuse, la fiole (eau qui brille / champignons géants), le percepteur (bannière / il fuit), l'artificier (fusée et panique / mascotte), la graine (un arbre qui pousse en 12 h / des fleurs).
- **L'histoire du crew (2.4)** : chapitre 1 « Le premier feu » (le gardien, les braises, rallumer le brasero, Roc rejoint le crew) et chapitre 2 « Les ombres du ciel » (la piste d'écailles, la mère dragon blessée, la soigner, la trêve de 48 h) complets ; chapitres 3 à 5 écrits dans la table, fermés. Chapitre fini : on voit qui a aidé, le petit cadeau, et le bouton « AMÉLIORER LE HALL » (le chef fait grandir l'île).
- **DEV** : tirer de nouvelles demandes, finir une étape, faire venir chaque visiteur, finir les suites, (re)vivre chaque chapitre, remettre à zéro.

## Le barème du lot 2 (une seule table : `QT_T`, en tête de `atelier/src/lobby/quetes.js`)

| Quoi | Chiffre |
|---|---|
| Demandes d'habitants par jour | 3 (2 si le village est grognon, 5 s'il est content) |
| Quêtes acceptées en même temps | 3 |
| Récompense petite / moyenne / grosse | 40 / 70 / 110 or, et 0 / 10 / 25 éclats |
| Par niveau de l'île au-dessus du premier | + 25 % |
| Humeur pour un service | + 2 points pendant 12 h, 8 au plus |
| Amitié pour un service | + 8 (table du lot 1) |
| Un visiteur | toutes les 24 h (48 h grognon, 16 h content), 45 s après ton arrivée, attend 24 h |
| Sa marche | il vient de 70 m au plus, à 1,7 m/s (4,4 quand il fuit) |
| L'arbre de Dame Pollen | pousse à 2 h, grand arbre à 12 h |
| Tanière de la mère dragon | à 75–115 m du brasero |
| Trêve des dragons après le chapitre 2 | 48 h |
| Cadeau du chapitre 1 | 200 or, 40 éclats (Roc rejoint le crew) |
| Cadeau du chapitre 2 | 300 or, 40 Alzium, 60 éclats |

Les distances de jeu (ramasser 3,4 m, accompagner 4,5 m, agir 5 m…) sont dans la même table.

## Petites retouches hors des fichiers du lot 2

- **Lot 1 (petit)** : `vie-fiche.js` (la fiche d'un villageois montre sa quête ; offrir un plat compte pour une quête), `vie-pnj.js` (les marques de quête, ceux qui écoutent la barde), `vie-village.js` (les suites des visiteurs jouent sur la production, les prix, les habitants, l'humeur).
- **Le jeu (une ligne ou deux chacun, sans effet hors de l'île d'essai)** : `carte.js` (l'onglet), `boucle.js`, `outils.js`, `recoltes.js` (la condition du Hall), `batpanneau.js`, `combat.js`, `gains.js`, `taverne.js`, `bebes.js` (la trêve, la taille d'un dragon), `dev.js`, `etat.js`, `progression.js`, `page.html`, `style.css`, `ORDRE`.

## Ce qui n'est PAS vérifié (lot 2)

- **Pas essayé sur un vrai téléphone** : tout est contrôlé dans un navigateur de test, pas au doigt.
- **Pas essayé à plusieurs** : en crew, tout marche pour celui qui joue, mais rien ne passe par le serveur (règle : rien de nouveau sans te le dire). « Qui a aidé » ne montre donc que toi ; les potes ne voient pas tes quêtes ni tes suites.
- **L'envol de la mère dragon** : il existe, mais je n'ai pas réussi à le prendre en capture (le panneau « Chapitre fini » s'ouvre par-dessus). Pas regardé de mes yeux.
- **La capture `quete-oeuf` est très blanche** (l'œuf est posé sur la place claire) : l'œuf se voit, mais mal.
- **La barde qui repart (choix b)** : la seule suite qui dure est un mot des villageois, pas un objet sur l'île. C'est la suite la plus mince des seize.
- Les textes n'ont pas été relus par toi ; l'équilibre des récompenses n'a pas été joué sur plusieurs jours.
- La série complète et la série éclair n'ont pas été lancées (voir « Tests sautés »).

## Mes questions pour Grand Dieu tout-puissant (lot 2)

1. **Le vote à la Mairie** (« pas tranché ») : aujourd'hui c'est le chef qui décide (`QT_T.choix.vote = false`). Voter demanderait du nouveau sur le serveur du crew.
2. **Proposition : le chapitre remplace les compteurs** pour faire grandir le Hall (`QT_T.chap.remplace = true`). Mis à `false`, il s'ajoute à la condition d'avant.
3. **Le crew en vrai** : pour que les potes aident au chapitre et voient les suites, il faut passer par le serveur. Tu le veux, et quand ?
4. Roc est le cadeau du chapitre 1 : s'il est déjà au crew, on reçoit des éclats à la place. Ça te va ?

# LOT 1 · la vie du village (V22.13)


Tout est **sur l'île d'essai seulement**, chez lui, derrière le bouton DEV « Le livre · lot 1 : la vie du village » (allumé par défaut sur l'île d'essai ;
il éteint tout d'un coup). Les vraies îles ne changent pas. Les mini-jeux et leur contrat ne sont pas touchés. Rien de nouveau sur le serveur du crew.

- **Garde-fou : OK** (19 contrôles, page du jeu V22.13, contrôlé juste avant la publication).
- **Tests lancés** : `tests/runvie.js` (nouveau, 21 contrôles, ≈ 40 s) ; la série éclair `./vite.sh` ; les captures `tests/vieshot.js` avec le vrai three.js r128 (aucune erreur).
- **Tests sautés : la série complète (`tout.sh`), `runrendu` avec le vrai three.js après les changements (lancé seulement avant), les séries de Dernier Toit et de L'Île des Cinq (rien n'y a été touché), les tests de l'Atelier (`dessin/`, pas touché).**
- **Le Direct** : pas utilisé. Le seul modèle nouveau (les mâts et guirlandes de la fête, `vie.fete`) est assemblé avec le kit dans `lobby/vie-fete.js`, comme les décors du plan du village ; ce n'est pas un fichier de modèle.

## Les captures (`claude/livre/`)

| Demandée | Fichier |
| --- | --- |
| La fiche | `vie-fiche.png` (et `vie-fiche-aime.png`, `vie-fiche-toi.png`) |
| Les trois visages | `vie-visages.png` (l'encart, humeur 86, 50 et 18) ; le détail : `vie-detail.png` |
| La fête de nuit | `vie-fete.png` (de loin), `vie-fete-pres.png` (dans la ronde) |
| Un villageois qui boude | `vie-boude.png` ; sa fiche `vie-boude-fiche.png` ; sa quête de pardon `vie-boude-pardon.png` |
| En plus | `vie-cuisine.png` (les six plats de la Taverne) |

## Ce qui est fait

**1.1 · Chaque villageois est quelqu'un.** Un prénom tiré une fois et gardé (il survit aux rechargements et aux changements de postes à la Mairie), une tenue, trois goûts.
Il te salue par ton pseudo ; ce qu'il dit dépend de ce qu'il sait de toi (première rencontre, amitié, cadeau récent, coup, rumeur, humeur du village, fête).
Il se souvient des cadeaux, des coups et des pardons. Le toucher à l'écran, ou le bouton « Parler » près de lui, ouvre sa fiche : nom, métier, humeur, ce qu'il aime, ce qu'il pense de toi.

**1.2 · Les envies.** Un plat, un décor, une fête par villageois. Six plats à la « Cuisine » de la Taverne, payés en or, gardés dans la besace (9 au plus par plat), offerts depuis la fiche.
Son décor préféré posé à moins de 26 m de chez lui : il le remarque (annonce, +10) et l'humeur du village monte. Sa fête préférée : il danse le premier (+6).

**1.3 · L'humeur du village.** Une jauge de 0 à 100. Un petit visage sur l'encart de l'île (content, normal, grognon ; une étoile pendant la fête) ; le toucher ouvre le détail :
l'état, tout ce qui monte et tout ce qui baisse en ce moment avec ses points, ce que ça change, et ce qu'il manque pour la fête.
Content : le village produit plus (Mine d'étoiles, Forge, Carrière : jusqu'à +15 %), un habitant de plus s'installe après 3 h (2 au plus), les villageois marchent plus vite, se saluent, lèvent les bras.
Grognon : il produit moins (jusqu'à −15 %), un habitant s'en va après 6 h (celui qui t'aime le moins), ils traînent les pieds, le dos rond, et disent pourquoi.

**1.4 · La fête.** Quand l'humeur atteint 90 : huit mâts, seize guirlandes de lampions et de fanions autour et au-dessus de la Grand-Place (devant le Hall des héros si l'île n'a pas de Grand-Place),
la musique de fête (un nouveau morceau), dix villageois en ronde, des feux d'artifice la nuit, et une heure à +25 % d'or et d'éclats en partie (une ligne « Fête du village » sur l'écran de fin).
Quatre fêtes tournent, une par jour. Une seule fête par jour.

**1.5 · Les coups.** Un tir ou une compétence qui touche un villageois : il sursaute, proteste, s'enfuit. Aucun chiffre de dégâts, personne ne perd de vie.
Il boude 24 h : il se détourne, bras croisés, répond « Hmpf. », et une marchande qui boude vend 25 % plus cher. Ceux qui ont vu le coup t'en veulent tout de suite ;
ses voisins (collègues, maisons voisines) l'apprennent 5 minutes après. Sa fiche ouvre la quête de pardon, trois façons : son plat préféré, réparer sa maison (20 Marbrufle, devant chez lui),
ou l'aider à son travail (rester 12 secondes à ses côtés pendant qu'il travaille ; pour un villageois sans métier : lui donner un poste à la Mairie).
Six coups rapprochés : tu es « la brute du village » (ils te fuient, l'humeur perd 15 points, tout coûte 15 % de plus au Marchand) ; ça s'oublie avec le temps (20 min par coup) et avec les pardons.
La nuit, un garde qui te voit frapper siffle et te suit 14 secondes.

**Outils du panneau DEV** (sous le bouton du lot) : humeur +15 / −15 / remise à zéro du coup de pouce, lancer ou finir la fête, un plat de chaque, faire bouder le plus proche, devenir la brute, tout le monde pardonne, avancer de 6 heures, repartir de zéro.

## Le barème (tout est dans une seule table : `VIE_T`, en tête de `atelier/src/lobby/vie-village.js`)

| Humeur du village (départ : 50) | Points |
| --- | --- |
| Taverne au niveau de l'île | +8 (en retard : jusqu'à −8) |
| Palais au niveau de l'île | +8 (pas de maison : −8) |
| Plus d'habitants que de places (4 + 2 par niveau du Palais) | −10 |
| Décors posés | jusqu'à +8 (pour 16 décors) |
| Villageois qui a son décor préféré près de chez lui | +1 chacun (4 au plus) |
| Lieux de loisir (Taverne, Musée, Sanctuaire, fontaine, astrolabe, statue) | +2 chacun (8 au plus) |
| Trop de travail (plus de 60 % des habitants à un poste) | jusqu'à −10 |
| Un plat offert (le préféré compte double) | +3, s'efface en 24 h (12 au plus) |
| Une bande de bébés dragons arrive | −12, s'efface en 8 h |
| La bande entière repoussée | +4, s'efface en 8 h |
| Un villageois frappé | −2, s'efface en 6 h (−12 au pire) |
| Tu es la brute du village | −15 |
| Une fête a eu lieu | +10, s'efface en 24 h |
| (lot 2) visiteur aidé / chassé | +8 / −8, 24 h |

| Seuils et effets | Valeur |
| --- | --- |
| Grognon / content | sous 35 / au-dessus de 65 |
| Production | de −15 % (humeur 0) à +15 % (humeur 100), rien entre 35 et 65 |
| Habitants | +1 après 3 h content, −1 après 6 h grognon, 2 au plus dans chaque sens |
| Fête | à 90, 1 par jour, 1 heure, +25 % d'or et d'éclats |

| Amitié d'un villageois (−100 à 100) | Points |
| --- | --- |
| Un bonjour (une fois par jour) | +1 |
| Son plat préféré / un autre plat | +15 / +5 |
| Son décor préféré près de chez lui (une fois) | +10 |
| Sa fête préférée a lieu | +6 |
| Pardon obtenu | +10 |
| Un coup / témoin ou voisin | −12 / −4 |
| Paliers | « ne veut plus te voir » sous −40, « se méfie » sous −10, « te connaît à peine » sous 15, « t'aime bien » sous 45, « ami » sous 80, « famille » au-dessus |

| Plats (or) | Soupe de nuage 30 · Salade des jardins 30 · Tourte aux champignons 40 · Ragoût du mineur 45 · Brochette du dragon 50 · Tarte aux étoiles 60 |
| --- | --- |

## Ce qui n'est PAS vérifié

- **Sur un vrai téléphone : rien.** Tout a été vu sur une machine sans carte graphique (captures image par image). La fluidité avec les 57 halos de la fête, le toucher d'un villageois au doigt, la musique de fête à l'oreille : à essayer sur l'iPhone.
- **La démarche et les gestes selon l'humeur** (pas lents et dos rond des grognons, salut des contents) : écrits et sans erreur, mais je ne les ai pas regardés en mouvement ; seuls la pose de bouderie et la danse ont une capture.
- **Les feux d'artifice** : ils partent (compteur vérifié), mais aucune capture n'en montre un de près.
- **Les bébés dragons** : le branchement (arrivée −12, bande repoussée +4) est écrit, pas joué dans un test (les tests coupent les dragons).
- **Le tir réel** : les tests appellent directement « ce tir a touché ce villageois » ; viser et tirer au doigt sur un villageois n'a pas été joué.
- **À plusieurs** : rien. Un pote en visite sur l'île d'essai ne voit ni noms, ni humeur, ni fête ; la mémoire « par joueur » existe dans la sauvegarde mais un seul joueur y écrit pour l'instant.

## Mes questions pour Grand Dieu tout-puissant

1. **Les 30 prénoms** (à choisir, je remplace dans la table) : Maël, Aubin, Côme, Timéo, Léandre, Octave, Félix, Lucian, Basile, Gaspard · Lison, Zélie, Céleste, Aurore, Mirabelle, Capucine, Églantine, Solène, Séraphine, Alizé · Anselme, Barnabé, Hyacinthe, Orphée, Éole, Augustin, Théodule, Balthazar, Aristide, Firmin.
2. **Les propositions**, construites telles quelles, chacune réglable dans la table : les six plats et leurs prix ; le décor préféré près de la maison (26 m) ; le barème de l'humeur ; une seule fête par jour ; les gardes de nuit qui sifflent et suivent. On garde, on change ?
3. **« Bonus d'or et d'XP pour le crew »** : aujourd'hui le bonus est pour toi seul (or et éclats de tes parties). Le donner à tout le crew demande une nouvelle donnée sur le serveur du crew : je ne l'ai pas fait sans ton accord. Et « XP » = les éclats, c'est bien ça ?
4. **« Plus de quêtes, attire des visiteurs »** et **« aider un visiteur rend fier, le chasser fait râler »** : les réglages sont prêts dans la table, mais les quêtes et les visiteurs sont le lot 2 ; rien ne s'en sert encore.
5. **L'aide au travail** : rester 12 secondes à côté de lui suffit. Trop facile ? (un nombre dans la table)
6. **Vu en passant, pas touché** : `coinsG` et `vilG0` ne sont pas dans la liste des clés relues au chargement de la sauvegarde ; ils semblent perdus à chaque rechargement. Voulu ?
