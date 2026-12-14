# À plus tard : la liste de Grand Dieu tout-puissant

Ce qu'il a repoussé, à reprendre quand il le dira. Créée le 08/12 (V19.21), à sa demande (« ajoute à la liste de à plus tard »). Un Claude qui reprend un de ces points le raye ici (ou l'enlève) dans le même commit.

Rayé le 14/12 (commande LOBBY_FINAL, V22.23 à V22.26) : tout ce qui concernait le lobby (les niveaux de l'île, les bâtiments, les questions iPhone, les réponses du 14/12, les lots 1, 4 et 5 du livre ; la Forge, les Bains et l'Observatoire sont faits au lot B). L'ancienne liste est dans l'historique git.

## Les mini-jeux (le seul reste)

- **Mon perso dans les mini-jeux : rien pour l'instant** (14/12, « on n'en fait pas du tout ») : ni perso, ni compagnons, ni requin dans les jeux.
- **Les 12 kits des spécialités** : repoussés (« on n'y touche pas »).

## Hors du jeu (lui seul peut le faire)

- Les codes d'île ne se créent plus : la connexion anonyme est coupée dans la console Firebase du projet `abtest-jeu` (Authentication → Sign-in method → Anonyme → Activer).
- (lot D, V22.26) Coller les règles de `atelier/docs/firebase-regles.json` (le bloc `six` est nouveau) dans la console Firebase (Realtime Database → Règles), sinon un pote ne peut pas écrire sa ligne du crew.
