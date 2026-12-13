# À plus tard : la liste de Grand Dieu tout-puissant

Ce qu'il a repoussé, à reprendre quand il le dira. Créée le 08/12 (V19.21), à sa demande (« ajoute à la liste de à plus tard »). Un Claude qui reprend un de ces points le raye ici (ou l'enlève) dans le même commit.

## Les niveaux de l'île (commande du master créa du 8/12)

Faits : étape 1, les 6 paysages et leurs ciels (V19.20) ; étape 2, « l'île grandit sous tes yeux » (V19.21). Tout est dans `atelier/src/lobby/paliers.js`, sur la grande île seulement (île d'essai « au maximum »).

- **Étape 3 : les objectifs d'évolution en crew**, repoussée le 08/12 (« on verra ça plus tard »). Une liste d'objectifs par niveau (bâtir, gagner des parties, ramener de l'Alzium…), tout le crew y contribue, puis on améliore le Hall. À lui demander avant de fabriquer (2 ou 3 questions avec une recommandation) : la liste des objectifs de chaque niveau, ce qui compte pour le crew. Ça passe par le serveur du crew : lui dire s'il faut recoller des règles Firebase.
- **Étape 4 : ce que chaque niveau débloque** (bâtiments, décors, héros, armes), avec une vraie nouveauté à chaque palier, surtout au 5 et au 6. Questions à lui poser.
- **Étape 5 : la vie** : quels animaux, combien d'habitants, à quel niveau. Questions à lui poser.
- **Étape 6 : les vraies îles** : les y passer seulement quand le reste lui plaît (packs de 5,6 Mo, grande île, fluidité sur les téléphones de ses potes). À lui proposer.

## Les bâtiments (le style du Marchand, `claude/prompt-batiments.md`)

- Le sol blanc de la place du village.
- Passer la matière n° 17 aux vraies îles, puis nettoyer les matières d'essai 1 à 16, avec son accord.

## Questions restées sans réponse

- Combien d'images par seconde affiche le compteur DEV sur son iPhone (île d'essai, palier 6, pendant « l'île grandit »).

## Le livre, lot 1 « la vie du village » (V22.13) : les questions repoussées le 12/12

Repoussées par lui (« remets les questions pour plus tard »). Le lot marche sans les réponses : chaque point se règle dans la table `VIE_T` (`atelier/src/lobby/vie-village.js`). Le détail : `claude/maj-livre.md`.

- Choisir les 30 prénoms des villageois (la liste proposée est dans la fiche).
- Les propositions, construites telles quelles : les six plats et leurs prix, le décor préféré à 26 m de la maison, le barème de l'humeur, une seule fête par jour, les gardes de nuit. Garder ou changer ?
- Le bonus de fête est pour lui seul : le donner à tout le crew demande une nouvelle donnée sur le serveur du crew (son accord d'abord). « XP » = les éclats ?
- L'aide au travail : 12 secondes à côté du villageois suffisent pour le pardon. Trop facile ?
- ~~`coinsG` et `vilG0` ne sont pas relus au chargement~~ : corrigé le 13/12 (V22.17, `interface/progression.js`).
- À essayer sur son iPhone : la fluidité pendant la fête, toucher un villageois au doigt, la musique de fête.

## Le livre, lot 4 « mon perso et ses compagnons » (V22.16) : les questions repoussées le 12/12

Repoussées par lui (« ajoute les questions aux autres »). Le lot marche sans les réponses : chaque chiffre se règle dans la table `L4_T` (`atelier/src/lobby/perso-table.js`). Le détail et le plan pour les parties : `claude/maj-livre.md`.

- Le requin bleu du Conjurateur (`dessin/modeles/lobby/requin-lisse.js`) : le faire entrer dans le jeu au lot des jeux ?
- Les propositions, construites telles quelles : le deuxième compagnon au niveau 4, un compagnon par niveau d'île (Roc 1 … Volt 6). Garder ou changer ?
- La force des compagnons en partie (1/2 seul, 1/3 à deux, 1/4 à trois, 1/5 à quatre et plus) : ça lui va ?
- Les 12 kits des spécialités : partir des 6 héros × 2 voies d'aujourd'hui ?
- Voir le perso et les compagnons des autres en multi demande du nouveau sur le réseau du crew (son accord d'abord) : d'accord, et quand ?
- L'ancienne page « Héros » du Hall : la garder jusqu'au lot des jeux ?
- Les chiffres (XP, prix des éléments, bonus du travail) : à son goût ?
- À essayer sur son iPhone : l'écran de création au doigt, le défilement des pages longues.

## Hors du jeu (lui seul peut le faire)

- Les codes d'île ne se créent plus : la connexion anonyme est coupée dans la console Firebase du projet `abtest-jeu` (Authentication → Sign-in method → Anonyme → Activer).

## Le livre, lot 5 « les expéditions » (V22.17) : les questions du 13/12

Le lot marche sans les réponses : chaque chiffre se règle dans `L5_T` (`atelier/src/lobby/expe-table.js`). Détail : `claude/maj-livre.md`.

- Une nuit = 9 heures ? Un deuxième bateau au niveau 4 du Port ?
- Les éléments contraires (feu/eau, terre/vent, bois/élec), ×1,5 et ×0,75 : ça lui va ?
- Une graine = 3 heures de production de la Serre d'un coup ?
- Ouvrir la Forge ensuite (elle attend les pièces ramenées) ?
