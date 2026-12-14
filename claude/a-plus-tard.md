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

- À essayer sur son iPhone : la fluidité pendant la fête, toucher un villageois au doigt, la musique de fête, l'écran de création du perso, le défilement des pages longues.

## Réponses du 14/12 (à la voix) : à faire

Validé tel quel : contraires ×1,5/×0,75 ; un compagnon par niveau d'île, 2e place au niveau 4 ; force 1/2…1/5 ; chiffres du lot 4 ; page « Héros » gardée ; lot 1 gardé « pour le moment » (30 prénoms, six plats et prix, une fête par jour, pardon en 12 s, décor préféré, barème de l'humeur, gardes de nuit). Fait en V22.18 : sortie de 12 h (la nuit reste à 9 h), les graines poussent 3 h avant de donner leurs éclats.

Reste à faire (demandé, pas encore fait) :
- ~~Deuxième bateau au niveau 4 du Port~~, ~~requin du Conjurateur dans le lobby~~ : faits en V22.19 (le décor ne dessine encore qu'un bateau).
- ~~**Serveur du crew**~~ : fait le 14/12 en V22.20 (commande LIVRE_VISITEURS) pour les potes en visite sur l'île d'essai : ils voient mon perso, mes compagnons et le requin, et profitent du bonus de la fête tant qu'ils sont sur mon île. Un champ nouveau `lv` dans la présence, rien de changé. Pas essayé avec un second téléphone.

- ~~**À mettre dans la prochaine commande** (demandé le 14/12) : me promener dans le lobby avec mon perso (lot 4) à la place de mon héros, à la première personne et vu par les autres ; île d'essai seulement. Pas besoin des compétences de combat. Et voir le deuxième bateau sur l'île (le décor n'en dessine qu'un).~~ → fait en V22.22 (commande `COMMANDE_PROMENADE_PERSO`, branche `promenade-perso`).
- **Les mini-jeux : rien pour l'instant** (14/12, « on n'en fait pas du tout ») : ni perso, ni compagnons, ni requin dans les jeux.

Repoussé : les 12 kits des spécialités (« on n'y touche pas ») ; la Forge (Braise), les Bains (Ondine), la Bibliothèque-Observatoire (Volt), « laissés de côté pour le moment ».

## Le livre, lot 1 « la vie du village » (V22.13) : les questions repoussées le 12/12 : **répondues le 14/12**, voir « Réponses du 14/12 » plus haut.

## Le livre, lot 4 « mon perso et ses compagnons » (V22.16) : les questions repoussées le 12/12 : **répondues le 14/12**, voir « Réponses du 14/12 » plus haut.

## Hors du jeu (lui seul peut le faire)

- Les codes d'île ne se créent plus : la connexion anonyme est coupée dans la console Firebase du projet `abtest-jeu` (Authentication → Sign-in method → Anonyme → Activer).

## Le livre, lot 5 « les expéditions » (V22.17) : les questions du 13/12 : **répondues le 14/12**, voir « Réponses du 14/12 » plus haut.
