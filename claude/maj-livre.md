# Fiche : le livre devient le jeu (commande `LE_LIVRE` du 12/12 de Grand Dieu tout-puissant)

**Lot 1 « la vie du village » : fait, version V22.13, publié sur `main` le 12/12 après le « go » de Grand Dieu tout-puissant. Ses questions sont repoussées (`claude/a-plus-tard.md`).**
**Lot 2 « les quêtes » : fait, version V22.14, sur la branche `claude/beautiful-tesla-agkpuj`. Pas publié : j'attends le « go » sur les captures.**
Les lots 3 et 4 ne sont pas commencés.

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
