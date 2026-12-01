# Neutre : ce que le lobby envoie aux jeux (V16.2, lobby)

Contrat : `CONTRAT-NEUTRE.md` (fait foi). Ce fichier dit seulement ce que le lobby fait, tel que codé dans `src/lobby/ile.js` et `src/lobby/toit.js`.

## L'Île des Cinq (`ileOpts`)
- `elHeros` : élément porté par le héros, `'neutre'` si rien d'acheté / porté.
- `elements` : `{ arme: élément porté }` pour les armes possédées (`'neutre'` possible).
- `elArmes` : `{ arme: ['neutre', éléments achetés pour CETTE arme] }`, armes possédées que L'Île accepte ; `'neutre'` toujours en premier ; ordre des éléments : celui de `HEROS` (feu, eau, bois, terre, elec, vent).
- `ouverts` : `'neutre'` puis l'union des éléments achetés pour les armes possédées (le jeu l'ignore s'il lit `elArmes`).
- `maitrise` : `{ élément: fraction }` des seuls éléments qui ont un niveau ; jamais de clé `neutre`. La maîtrise du héros (`abDmg`, `uDmg`) est 0 s'il est neutre.
- `bonus.mods` : les six branches d'élément de l'arbre « Élément des balles » partent toujours (le jeu n'applique que celle de l'arme en main) ; rien de nouveau.

## Dernier Toit (`toitGo`)
- `elHeros`, `elementArme` : peuvent valoir `'neutre'`.
- `elementsArmes` : `{ arme: élément porté }` pour les armes possédées que le Toit accepte.
- `bonus.balles` : `{}` pour une arme neutre ; `bonus.heroDegats` sans maîtrise pour un héros neutre.

## Multi (lobby)
- Présence `ee` (élément du héros), `aw` (« arme|élément »), `cb.e`, tirs et compétences : `'neutre'` est reçu (gris) ; toute autre valeur inconnue garde l'ancien comportement (`elNetOk`, `lobby/elements.js`).
- Une arme à `'neutre'` tient dans les 16 caractères de `aw` (« pistolet|neutre » = 15).

## Pas encore fait côté lobby
- Les jeux collés (`ile/ile-pour-lobby.js`, `dt/dt-pour-lobby.js`) ne lisent pas encore `neutre`, `elArmes`, `elementsArmes` : à recoller.
