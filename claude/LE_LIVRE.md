# Pour toi, Claude Code : le livre devient le jeu (les villageois d'abord)

Grand Dieu tout-puissant à l'appareil (12/12/2026). Tu viens de finir le rendu de l'île (V22.11). Maintenant on attaque **ce qu'il y a dans le Cahier de l'île**, mon livre de game design : les villageois, les quêtes, les nouveaux bâtiments, mon perso et ses compagnons, les expéditions. Lis ce fichier en entier et fais-le, **dans l'ordre des lots**.

Ce fichier contient tout ce que j'ai validé. La copie du livre dans le dépôt (`dessin/cahier/`) est en retard : ne t'y fie pas, et n'y touche pas.

## Un lot par session : commence par lire où on en est
- **Lis d'abord `claude/maj-livre.md`** : c'est le bilan des lots déjà faits (ce qui existe, les fichiers, la table des chiffres, ce qui n'est pas vérifié). Lis aussi `claude/a-plus-tard.md` pour mes questions repoussées.
- **Tu ne fais que le lot que je te donne** dans mon message (« fais le lot 2 »). Si je ne dis rien, fais le premier lot qui n'est pas marqué « fait » dans le bilan.
- **Appuie-toi sur les lots d'avant, ne les refais pas.** S'il faut les retoucher pour ton lot, fais-le petit et dis-le dans le bilan.
- **Quand ton lot est fini** : mets `claude/maj-livre.md` à jour, montre-moi les captures, publie après mon « go », puis **arrête-toi**. Le lot suivant partira dans une session neuve.
- Où on en est au 12/12 : **le lot 1 est fait et publié (V22.13)**. Le suivant est le lot 2.

## Les règles, toujours les mêmes
- **Je veux le meilleur du meilleur.** Un villageois qui boude doit se voir, une quête doit donner envie. Pas de version au rabais pour finir plus tôt.
- **Des petits pas** : un petit changement, un test éclair de moins d'une minute, un commit quand ça passe. Ça rate : tu corriges tout de suite.
- **Tu ne t'arrêtes jamais pour m'attendre.** Bloqué après deux essais : tu reviens au dernier commit qui marche, tu mets le raté de côté, tu passes à la suite. **Zéro raté à la fin** : tu reprends chaque raté jusqu'à ce que tout passe.
- **Tu publies toi-même sur `main`, après mon « go »** sur les captures de ton lot. À l'intérieur du lot, tu ne t'arrêtes pas ; à la fin du lot, tu t'arrêtes.
- **Tout se passe sur mon île d'essai**, derrière un bouton DEV par lot. Les vraies îles ne changent pas.
- **Dans cette commande, tu ne touches pas au code des mini-jeux** (L'Île des Cinq, Dernier Toit) ni à leur contrat.
- Garde-fou avant chaque publication, tests de 3 minutes au plus par lot, lexique respecté, et une fiche `claude/maj-livre.md` tenue à jour : ce qui est fait, ce qui n'est pas vérifié, tes questions.

## Ce qui est décidé et ce qui ne l'est pas
- **« Validé »** : c'est mon choix, fabrique-le tel quel.
- **« Proposition »** : je n'ai pas tranché. Fabrique la proposition, derrière un réglage facile à changer, et note la question dans ta fiche.
- **Les chiffres** (prix, durées, bonus) ne sont pas décidés. Mets-les dans **une table par lot**, en tête du fichier, et donne-moi ton barème dans la fiche. N'éparpille aucun chiffre dans le code.
- **La sauvegarde** : ce qui est nouveau va dans la sauvegarde de l'île d'essai, **avec de nouvelles clés seulement**. Tu ne renommes rien, tu n'enlèves rien : mes potes n'ont pas tous la même version.
- **Le réseau** : rien de nouveau sur le serveur du crew sans me le dire. S'il faut que je recolle des règles Firebase, dis-le-moi, et en attendant fais marcher le lot en solo.

## Aujourd'hui, dans le code (lu sur `main`, 4f5a2c8, V22.11)
- **Les villageois** : `lobby/habitants.js` (`pnjMake`, `pnjTick`, routes, postes, rondes, gestes). Ils sont 4 + le niveau de l'île + le nombre de Maisons, 12 au plus (`metHab`, `lobby/metiers.js`). Modèle : `pnj.villageois`, 3 tenues.
- **Les métiers et la Mairie** : `lobby/metiers.js` (`METIERS`, `save.met`, la répartition passe par le serveur sur une île de crew).
- **Ils parlent** : `lobby/paroles.js` (une bulle quand on passe près d'eux : nouvelles, conseils, blagues selon le métier). Aucun n'a de nom.
- **La nuit** (ta V22.8) : ils rentrent, des gardes patrouillent avec une lanterne (`lobby/rendu-vie.js`).
- **Tirer sur l'île** : `lobby/combat.js`. Aujourd'hui « le village ne prend rien » : les balles s'arrêtent sur le décor.
- **L'encart de l'île**, à droite de la mini-carte : `lobby/ecran.js` (`ath.encart`).
- **Les bâtiments** : `CAT` dans `lobby/village.js` (14 en jeu), le panneau commun `lobby/batpanneau.js`, les places `lobby/deblocage.js`, le plan `lobby/planG*.js`, les prix `lobby/materiaux.js`.
- **Les défis** : `lobby/taverne.js`. Il n'y a **ni quêtes, ni humeur, ni bâtiments « Bientôt »** dans le code.

---

## Lot 1 · La vie du village (les PNJ) — FAIT, V22.13
Publié le 12/12. Ne le refais pas : ce qui suit sert à comprendre ce sur quoi les autres lots s'appuient. Le détail de ce qui a été fabriqué est dans `claude/maj-livre.md`.

### 1.1 Des villageois qui ont un nom et qui se souviennent (validé)
- Chaque villageois a **un nom**, tiré une fois pour toutes et gardé. Propose-moi une liste de 30 prénoms dans le ton de l'île, je choisis.
- Il te **salue par ton pseudo**, et ce qu'il dit dépend de ce qu'il sait de toi.
- Il **se souvient** : des services rendus, des cadeaux, des coups reçus. Sa mémoire est par joueur.
- Toucher un villageois ouvre **sa fiche** dans le style du menu de la carte : son nom, son métier, son humeur, ce qu'il aime, ce qu'il pense de toi.

### 1.2 Leurs envies (validé)
- Chacun a **ses goûts** : un plat, un décor, une fête.
- Proposition : six plats à la Taverne, payés en or, qu'on offre à un villageois ; le bon plat lui fait très plaisir, un autre un peu.
- Proposition : poser son décor préféré près de chez lui lui fait plaisir.

### 1.3 L'humeur du village (validé, c'est mon idée)
Il faut prendre soin d'eux. De la mauvaise nourriture, des habitations moches : ils ne sont pas contents.
- **Un petit visage sur l'encart de l'île** : content, normal, grognon. Le toucher ouvre le détail : ce qui fait monter, ce qui fait baisser, en ce moment.
- **Elle monte** avec les bons repas, les belles maisons, les décors, les loisirs et les fêtes.
- **Elle baisse** avec les maisons moches ou serrées, trop de travail, une attaque de bébés dragons.
- **Content** : le village produit plus vite, donne plus de quêtes, attire des habitants et des visiteurs. **Grognon** : il travaille moins, et certains partent.
- Mes choix dans les quêtes comptent : aider un visiteur rend le village fier, le chasser le fait râler.
- Proposition de barème : une jauge de 0 à 100, grognon sous 35, content au-dessus de 65, production de −15 % à +15 %.
- **Ça doit se voir sur eux** : démarche, gestes, bulles. Un village grognon traîne les pieds, un village content se salue.

### 1.4 La fête du village (validé)
- Quand l'humeur est au plus haut : **lanternes, musique, danse** sur la Grand-Place, et **une heure de bonus d'or et d'XP** pour le crew.
- Proposition : une fête par jour au plus. Elle utilise ton jour / nuit : plus belle le soir.

### 1.5 On peut les taper, mais ils s'en souviennent (validé, pour le fun)
- Un coup ou un tir sur un villageois le **touche** : il sursaute, proteste, s'enfuit. Personne ne meurt, personne ne perd de vie.
- **Il boude** : il refuse de te parler, et s'il vend quelque chose, il te le vend plus cher.
- **La rancune se répand** : ses voisins le savent.
- **Une quête de pardon** pour te racheter : lui offrir son plat préféré, réparer sa maison, ou l'aider à son travail.
- **Trop de coups** : tu deviens « la brute du village ». Ils fuient à ton approche et l'humeur baisse.
- Les gardes, la nuit : proposition, ils te sifflent et te suivent si tu tapes devant eux.

**Le lot 1 est fini quand** : chaque villageois a un nom et une fiche, le visage de l'humeur vit sur l'encart et son détail explique pourquoi, une fête se déclenche, et taper un villageois a toutes ses suites jusqu'à la quête de pardon. Captures : la fiche, les trois visages, la fête de nuit, un villageois qui boude.

---

## Lot 2 · Les quêtes

### 2.1 Le moteur des quêtes
- Un **journal des quêtes** dans le menu de la carte, une marque au-dessus de celui qui en propose une, des étapes, une récompense. Les annonces passent sous le bandeau, jamais au milieu.
- Les quêtes s'écrivent comme des **données** (une table), pas comme du code : j'en voudrai beaucoup.

### 2.2 Les quêtes des habitants (validé)
- De petites demandes des villageois, **tirées au hasard chaque jour**. Elles font passer par les bâtiments.
- Rendre service à quelqu'un monte ce qu'il pense de toi, et un peu l'humeur.
- Écris-en **vingt** pour commencer.

### 2.3 Les quêtes à choix (validé, mon coup de cœur)
- **Un visiteur arrive et demande de l'aide. C'est moi qui décide, et le choix a une vraie conséquence.**
- L'exemple : un marchand louche propose un œuf de dragon pas cher. J'accepte : j'ai l'œuf, mais un dragon en colère vient le reprendre. Je refuse : une Tour de garde le démasque, je touche une prime.
- Écris-en **huit**, chacune avec deux suites vraiment différentes, qui se voient sur l'île.
- Tant que le Port n'existe pas, le visiteur arrive à pied par le bord de l'île.
- Pas tranché : en crew, le choix se vote-t-il à la Mairie ? En attendant, c'est le chef qui décide.

### 2.4 L'histoire du crew : un chapitre pour passer de niveau (validé)
Pour monter de niveau, le crew finit **un chapitre d'histoire**, en 3 ou 4 petites étapes où tout le monde peut aider, à la place des compteurs. Chapitre fini : le chef améliore le Hall, l'île grandit, on voit qui a aidé, petit cadeau.
1. **1 → 2 « Le premier feu »** : un vieux gardien endormi sous le Hall se réveille et demande de rallumer la flamme de l'île. On récolte, on bâtit. Roc rejoint le crew.
2. **2 → 3 « Les ombres du ciel »** : des bandes de bébés dragons attaquent le village ; on remonte jusqu'à une mère dragon blessée.
3. **3 → 4 « La voile perdue »** : Zéphyr s'écrase en bateau volant ; réparer son bateau ouvre le Port et la première expédition.
4. **4 → 5 « Le secret de la Forge »** : Braise cherche une arme légendaire ; le crew en ramène les morceaux de trois îlots.
5. **5 → 6 « Le gardien des nuages »** : la grande expédition contre le gardien, qui ouvre le Colisée.

Dans ce lot : **le chapitre 1 en entier, et le chapitre 2**. Les suivants attendent les lots 4 et 5 ; écris leurs étapes dans la table, fermées. Le gardien des nuages est à dessiner : ne l'invente pas.

### 2.5 Pour plus tard dans ce lot
Validées aussi, à fabriquer après les lots 4 et 5 : les quêtes des compagnons (3 ou 4 par héros, son histoire, l'amitié monte) et la quête de la semaine du crew.

---

## Lot 3 · Les bâtiments « Bientôt » et la nouvelle économie

### 3.1 Les 22 nouveaux, posés et fermés (validé)
- Ils sont **posés à leur place dès maintenant, fermés avec un cadenas « Bientôt »** (couleur du désactivé : `#5a4636`), et s'ouvriront quand leur contenu sera prêt.
- **Pas de faux bâtiment.** Proposition : un chantier (palissade, échafaudage, pierres taillées) avec un grand panneau à cadenas. Les vrais modèles viendront de mon dessinateur : ne touche pas au style des bâtiments ni à `dessin/`.
- Proposition : toucher le panneau ouvre une petite page « Bientôt » avec le nom et le rôle en une ligne.
- **Où** (plan de l'île au niveau 6, mètres depuis le centre, x vers l'est, z vers le sud, puis le rayon de la place). Recale-les sur le plan G d'aujourd'hui, sans déplacer les 14 en jeu :
  - Nord, les combats : Colisée des boss (130, −225, 44) · Arène (−130, −235, 42) · Tour des défis (10, −255, 22) · terrains de mini-jeux (−95, −110, 22), (90, −115, 22), (−10, −325, 24).
  - Est : École des héros (145, 20, 20) · Serre céleste (215, −155, 18) · Moulin et fermes (280, −110, 16) · Auberge des voyageurs (320, −20, 20) · Port des nuages (410, −20, 28) · Phare (395, 75, 12) · Coffre du crew (205, −220, 16) · Jardin des esprits (355, −225, 20).
  - Ouest : Grand Marché (−145, 20, 26) · Forge (−240, −5, 18) · Bibliothèque-Observatoire (−245, 130, 26).
  - Sud : Théâtre (−130, 255, 22) · Nid de dragons (−300, 235, 40) · Bains thermaux (245, 205, 20) · Atelier de couture (135, 195, 9) · Place des trophées (statues en cercle autour de la Grand-Place).
  - Tout autour : six temples de 9 m, Feu (−170, −350), Nature (175, −345), Vent (0, −405), Eau (325, 160), Terre (−110, 345), Élec (405, −150) ; quatre Tours de garde de 7 m, (−335, −250), (320, −267), (302, 292), (−250, 345).

### 3.2 Ce qui s'ouvre à chaque niveau (validé)
Règle : tout ce qui produit une ressource s'ouvre au niveau 1.
| Niveau | Ce qui s'ouvre |
|---|---|
| 1 | Citadelle des portails, Hall des héros, Mairie, Atelier des bâtisseurs, Sanctuaire, Marchand, Palais du crew, Mine d'Alzium, Carrière, Moulin |
| 2 | Arsenal, Hall des éléments, Camp, les 4 Tours de garde, Serre céleste |
| 3 | Taverne, Grand Marché, Théâtre, Place des trophées, Port des nuages |
| 4 | Musée, Forge, École des héros, Coffre du crew |
| 5 | Arène, Bains thermaux, Nid de dragons |
| 6 | Colisée des boss, Bibliothèque-Observatoire, Jardin des esprits, Phare |

Propositions : Tour des défis au 4 ; Auberge et Atelier de couture au 3 ; terrains de mini-jeux aux 2, 4 et 6 ; un temple par niveau (Feu 1, Eau 2, Nature 3, Terre 4, Élec 5, Vent 6).

### 3.3 La nouvelle économie (validé) : une ressource, un bâtiment
| Ressource | Produite avec le temps par | Vient aussi de |
|---|---|---|
| Or | le Moulin | chaque partie, le coffre du jour, les défis. **Plus de la Mine.** |
| Éclats | la Serre céleste | chaque partie, le coffre du jour |
| Alzium | la **Mine d'Alzium** (la Mine d'étoiles change de nom et de ressource) | les bébés dragons |
| Marbrufle | les Carrières | parfois le butin d'une partie |

Dans ce lot, ouvre pour de bon **le Moulin** et **la Serre céleste** (ils produisent), et change la Mine. Le reste reste fermé.

### 3.4 Les rôles qui changent (validé)
- **L'Atelier des bâtisseurs** : c'est là qu'on achète les nouveaux bâtiments.
- **Le Palais devient le siège du crew** : le nom, le blason et les couleurs du crew, la bannière qui flotte sur l'île ; le chef y nomme ses adjoints et y accueille les invités.
- **Le Marchand devient un marchand ambulant**, pour l'instant : son stock change chaque jour, 4 offres dont une rare (plan de décor, tenue, œuf de dragon).
- **La Mairie** garde la gestion des villageois.

---

## Lot 4 · Mon perso et ses compagnons (côté île seulement)
Les six héros deviennent des **compagnons**. Je joue **mon propre perso**.

### 4.1 Mon perso (validé)
- Je le crée au début : visage, coiffure, couleurs, tenue.
- Il n'a pas d'élément fixe : il part Neutre, les éléments s'achètent au Hall des éléments et se choisissent avant chaque partie.
- **Le Hall des héros devient chez moi** : mon arbre, mes tenues, le choix de mes compagnons. L'XP d'une partie va à mon perso.

### 4.2 Mon arbre aux 12 spécialités (validé)
Six branches qui se séparent chacune en deux :
- **Tank** : Gardien (un bouclier qui protège les autres) · Colosse (plein de vie, renvoie les coups).
- **Dégâts** : Tireur (précis de loin) · Bretteur (rapide au corps à corps).
- **Soutien** : Guérisseur (soigne et relève) · Stratège (des bonus pour toute l'équipe).
- **Mage** : Élémentaliste (gros sorts de zone) · Arcaniste (gèle et ralentit).
- **Enchanteur** : Forgerune (renforce les armes) · Illusionniste (leurres et invisibilité).
- **Invocateur** : Dresseur (compagnons et dragon plus forts) · Conjurateur (**il invoque le petit requin bleu lisse de l'Atelier**, `requin.eau.lisse`, `dessin/modeles/lobby/requin-lisse.js`).

Les règles : des points comptés (aller au bout d'une spécialité ou en mélanger deux ou trois, jamais tout) · **les duos cachés** (deux spécialités ensemble débloquent un talent caché : Gardien + Guérisseur = le Paladin) · **le titre de maître** (une spécialité à fond : un titre et une apparence au-dessus du pseudo) · **trois préréglages**, qu'on change gratuitement au portail.

### 4.3 Les compagnons (validé)
- Un compagnon au début ; un deuxième plus tard (proposition : au niveau 4).
- **Chacun a son bâtiment, qui est sa boutique** : on y améliore sa compétence et son arme. Roc · Mine d'Alzium ; Sylve · Serre céleste ; Zéphyr · Port des nuages ; Braise · Forge ; Ondine · Bains thermaux ; Volt · Observatoire. Il y travaille quand il ne part pas avec moi, et donne un bonus.
- Proposition : un compagnon par niveau, quand son bâtiment s'ouvre (Roc 1, Sylve 2, Zéphyr 3, Braise 4, Ondine 5, Volt 6) ; le niveau du bâtiment fixe le niveau maximum du héros.
- **L'amitié** : plus je joue avec lui, plus il se confie (son histoire, une tenue, des répliques).
- **Ils parlent** sur l'île : ils commentent, félicitent, se moquent, se chamaillent.

### 4.4 Ce que tu ne fais pas ici
**Les parties.** Emmener son perso et ses compagnons dans un mini-jeu change les jeux et leur contrat. Dans ta fiche, écris-moi le plan : ce que `ile/LOBBY.md` doit changer, et comment la force des compagnons baisse avec le nombre de joueurs (validé : ils restent en multi ; proposition : la moitié de ma puissance en solo, un tiers à deux, un cinquième à quatre et plus).

---

## Lot 5 · Les expéditions (le Port des nuages)
- Depuis le Port, **un bateau volant part vers un îlot avec un compagnon que je ne joue pas** : 1 heure, 4 heures ou une nuit.
- Il ramène des ressources rares, des pièces pour la Forge, des œufs pour le Nid, des graines pour la Serre, des plans de décors.
- Plus le Port est amélioré, plus les îlots sont loin et riches. Les éléments des compagnons comptent selon l'îlot.
- **Le matin, j'ouvre le jeu pour voir ce qu'ils ont ramené.**
- Le bateau se voit : il quitte le quai et revient. Les îlots suspendus de ton rendu sont une bonne destination.
- Pas dans ce lot : la grande expédition du crew et son gardien.

---

## Pas dans cette commande
- Le contenu des autres bâtiments « Bientôt » (Arène, Colisée, Nid, Théâtre, Forge, École, Bains…) : un par un, plus tard.
- Les parties avec mon perso et mes compagnons.
- Les artefacts du Musée (j'ai une idée, plus tard), les saisons du crew, la fête du crew.
- Mettre tout ça sur les vraies îles.

## C'est fini quand
- [ ] Zéro raté en attente, garde-fou OK, la fiche `claude/maj-livre.md` à jour.
- [ ] Lot 1 : noms, fiches, envies, humeur sur l'encart, fête, coups, rancune, quête de pardon.
- [ ] Lot 2 : le journal des quêtes, 20 quêtes d'habitants, 8 quêtes à choix, les chapitres 1 et 2.
- [ ] Lot 3 : les 22 « Bientôt » posés et fermés, les niveaux d'ouverture, le Moulin, la Serre et la Mine d'Alzium, le siège du crew, le marchand ambulant.
- [ ] Lot 4 : mon perso, son arbre aux 12 spécialités, les compagnons dans leur bâtiment, et le plan pour les parties.
- [ ] Lot 5 : une expédition part, revient et rapporte.
- [ ] Chaque lot a son bouton DEV, sa table de chiffres et ses captures.
- [ ] Les vraies îles et les mini-jeux n'ont pas changé.

## Ce qui n'est pas vérifié de mon côté
- Rien de tout ça n'a été essayé : ce sont mes choix de game design, pas un prototype.
- Les positions des 22 bâtiments viennent d'un croquis du 10/12 sur un autre plan du village : elles sont à recaler.
- Les chiffres sont tous à inventer, puis à régler en jouant.
- Ce qui passe par le serveur du crew (humeur d'une île partagée, quêtes en crew, siège du crew) n'est pas pensé en détail.
