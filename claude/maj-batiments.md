# Fiche : bâtiments des places refaits (V25.1, master créa, 16-19/12)

- Fait : lot B, la Forge, les Bains, les Temples, les Tours de garde, le Moulin et la Serre sont refaits avec le kit CEL (`atelier/src/lobby/batis-cel.js`, `batis-modeles.js`). Ils grandissent par niveau et restent sous 20 000 triangles. Les entrées sont dégagées (parvis), le sol est aplani sous chaque bâtiment, et les places évitent l'eau. Publié sur `main` le 19/12 avec l'accord de Grand Dieu tout-puissant.
- **Garde-fou : OK.**
- Tests lancés : `tests/runbientot.js` (4 ratés, déjà là avant ce travail). `runfinal SEUL=B` (aucune erreur, avant la retouche Moulin/Serre).
- Tests sautés : les séries complètes ; `runfinal B` après la retouche Moulin/Serre ; le téléphone ; la marche et les collisions dans l'arène, le colisée, le marché et le jardin ; le phare la nuit ; le nid avec les œufs ; la matière du Moulin et de la Serre vue de près.

## V25.2 (20/12) : collisions des bâtiments où l'on entre
- Fait : Arène, Colisée, Jardin, Marché (voir `atelier/NOTES.md` V25.2). Vérifiés en photo : le phare la nuit (feu allumé), le nid avec un œuf, le Moulin et la Serre de près.
- **Garde-fou : OK.** `runfinal SEUL=B` : tout passe.
- Tests sautés : les séries complètes, le téléphone, la marche réelle au doigt (la sonde suit la règle de collision du jeu, `lobby/boucle.js`, sans faire bouger le perso).
