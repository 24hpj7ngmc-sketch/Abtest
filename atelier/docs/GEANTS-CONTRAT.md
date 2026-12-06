# Contrat du chantier « géants » (le village céleste aux 5 géants) — master prod 1, 5-6/12/2026

Commande : `claude/prompt-geants.md` (projet Jv ; copie : `/mnt/user-data/uploads/09cd21cb-prompt-geants.md`). Modèles validés : `claude/prompt-geants-maquettes.md` (les 12 fichiers, copiés dans `/home/claude/maquettes-geants/` par le master).
Branche `geants`, partie de `main` V18.2. Cinq agents en parallèle, chacun dans son worktree, partent du **socle** (premier commit de la branche).

## 1. Le socle (fait : ne pas réécrire, s'en servir)
- `src/lobby/plan.js` (dans `src/ORDRE` juste après `lobby/materiaux.js`, avant `village.js`) :
  - `GEANT_G[t](l)` : le facteur g de chaque bâtiment selon son niveau ; `RADS[t](l)` : son rayon au sol (= le `rad` de sa recette) ; `radAt(t, l)`.
  - `ILR2` = [200, 220, 240, 260, 280, 300] : le rayon de l'île selon l'évolution.
  - `PLAN[t]` = [x, z] au rapport 1 (le plan validé) ; `PLANK` = [0,62 ; 0,70 ; 0,77 ; 0,85 ; 0,92 ; 1] ; `VILR1` = 195 ; `vilR(e)` (rayon du village à l'évolution e) ; `coeurR(e)` = `vilR(e)` + 15 (le cœur plat).
- `rOf(B)` (`village.js`) suit déjà `RADS` (le rayon du modèle à son niveau).
- `outils/mk3d.py` lit `outils/g-*.txt` (les noms exposés à `__g()` dans les tests) : chacun écrit SON fichier `outils/g-<agent>.txt`.

## 2. Les cinq agents et ce qu'ils se donnent
### (a) « île » — `src/lobby/terrain.js`, `src/lobby/portails.js` (et ce qui lit `ILR`, `CORE`, `VN`, `VH`)
- L'île : `ILR2` à la place de `ILR` ; la grille passe à au moins 620 m (proposition : `VN` = 160 cases de 4 m = 640 m) ; un relief sculpté déjà sauvegardé (`save.terr`, ancienne grille de 121 × 121) est recentré dans la nouvelle, à la même place autour du centre (rien ne se perd).
- Le cœur plat = `coeurR(évolution)` (au lieu de `CORE` = 74) ; la montagne, le massif (`MASS`), les rivières et la grotte reculent dans la couronne, entre le cœur et le bord.
- Ce qui dépend de la taille de l'île : brouillard, distance de vue de la caméra, ombres, mer de nuages, mini-carte, grande carte, `Y aller`, bord (« Trop près du bord »).
- Donne : `RI` à jour, `CORE` remplacé par `coeurR(...)` partout. Ne touche pas aux bâtiments ni au plan.

### (b) « plan » — `src/lobby/plan.js` (le compléter), `src/lobby/village.js` (pose, `vilWhy`, `vilDemo`, `NEUVE`, `TPLOT`/`PLOTS`), un nouveau `src/lobby/inventaire.js` (déjà dans `src/ORDRE` : vide), `src/lobby/atelier.js` (l'onglet Inventaire), `src/lobby/dev.js`
- Les places finales (écarter juste ce qu'il faut, ordre et côtés gardés ; rien ne se touche au plus haut niveau, ni à aucune évolution avec les niveaux permis : un bâtiment ne dépasse pas le niveau du Hall) ; chaque bâtiment tourne sa façade vers le Hall ; le perron du Hall à une vingtaine de mètres de la porte de la Citadelle (`save.place`).
- Île neuve (Hall, Carrière, Atelier, Mairie, Sanctuaire) et « Village d'exemple » sur le plan, au rapport de l'évolution ; la vue du ciel (`cielPoser`) s'ouvre sur la place conseillée du plan quand on bâtit.
- **Le village s'écarte** : à chaque évolution (fin du chantier du Hall : `chanFin` dans `lobby/chantiers.js`, ou `ilCheck` dans `lobby/evolution.js`), toute position est multipliée par `PLANK[e] / PLANK[e − 1]` autour du Hall (y compris un bâtiment posé par le joueur) ; un bâtiment agrandi qui touche encore un voisin : le voisin le plus loin du Hall recule juste ce qu'il faut ; si la place manque vraiment, l'amélioration est refusée **avant** de payer, avec la raison (dans `upEtat`, `lobby/recoltes.js`).
- **L'inventaire** : les décors sur le chemin d'un bâtiment qui s'écarte rentrent dans l'inventaire (`save.inv`) ; un onglet « Inventaire » dans l'Atelier des bâtisseurs, à côté de Décors ; reposer est gratuit (vue du ciel) ; le message « 4 décors sont rentrés dans l'inventaire ». Ranger au Marteau reste comme avant (rend son Alzium). Île de crew : l'inventaire appartient à l'île (proposition) — le plus simple qui marche, à dire.
- **Les îles d'avant** (une seule fois, `save.geants`) : les bâtiments gardent leur niveau et leur chantier et s'écartent autour du Hall jusqu'à ne plus se toucher, les décors gênants rentrent dans l'inventaire, un message le dit.
- DEV : « Évolution +1 », « Tous les bâtiments +1 niveau », « Village d'exemple au niveau de l'île », « 5 décors dans l'inventaire ».
- Donne : `planPlace(t, e)` → [x, z, ry] (place conseillée), `vilEcarte(eAvant, eApres)`, `invAjoute(t)`, `invRetire(t)`, `save.inv`.

### (c) « géants » — les 4 modèles géants : Hall des héros, Hall des éléments, Maison, Arsenal
### (d) « autres » — Taverne (à faire grandir : ≈ 40 → 60 m), Musée, Marchand, Mine d'étoiles
### (e) « autres 2 » — Mairie, Camp, Sanctuaire
Pour (c), (d), (e) :
- Fichiers des maquettes dans `/home/claude/maquettes-geants/` : les copier dans `atelier/gfx/models/` (`cel-commun.js` une seule fois, par l'agent « géants » ; les autres l'ont déjà dans le socle s'il y est, sinon le recopier tel quel), les ajouter à `ORDER` de `atelier/build.py` **après** les anciens modèles, et faire en sorte que la recette céleste réponde à la clé `vil.*` du jeu (`MODELS['vil.hall'] = MODELS['cel.hall']`, ou renommer). L'allure ne change pas ; le principe : g selon le niveau, les masses suivent g, les détails restent à taille d'homme et se multiplient.
- **Rendre praticable** : `col` (cercles [x, z, r] du repère du modèle : murs, colonnes, piles) et `marche` (rectangles [x0, x1, z0, z1, y0, y1] du repère : sols, perron, escaliers, terrasses ; voir `walkAt` et `vilGround` dans `village.js`, et l'en-tête des anciens modèles) : on entre dans chaque bâtiment, on monte sur sa terrasse ou son chemin de ronde par l'escalier dehors, sans rester coincé.
- **Reporter tout ce que l'ancien modèle rendait au jeu** (lire son en-tête et chercher dans `src/lobby/` qui s'en sert) : `porte`, `lab`, `rad` (= `RADS` du socle : s'il change, changer les deux), `spots` (Hall : les six socles ; Arsenal : les présentoirs), `chez` (Maison), `pieces` (Musée), `articles` (Marchand), `defis`, `records`, `voir`, `trophees` (Taverne), `lueur` (Sanctuaire), `troupes` (Camp), les autels du Hall des éléments, la charge de la Mine, et les modèles posés à part (`mus.pieces`, `arm.expo`, `mar.articles`, `mine.charge`, `tav.trophees`, `elem.autels`, `hall.voile`) à leurs nouvelles places. **Rien de ce qu'on fait aujourd'hui dans un bâtiment ne doit se perdre.**
- Tests : les séries de ses bâtiments (`runbatiments`, `runhel`, `runarsenal`, `runmaison`, `runelem`, `runmusee`, `runmarchand`, `runtaverne`, `runmine`, `runsanctuaire`, `runilevivante` selon le cas), adaptées s'il le faut ; un test court `tests/run<agent>.js` qui entre dans chaque bâtiment et monte sur sa terrasse à chaque niveau (`walkAt`, pas de mur qui bloque la porte) ; le nombre de triangles par niveau (`node gfx/preview.js … views=large`).
- Captures (sa règle : **un seul bâtiment par image, en grand, à hauteur d'homme**) dans `atelier/shots/geants-*.png`.

## 3. Règles pour tous
- Worktree et branche à soi ; **jamais de push** ; commit à la fin.
- Ne pas toucher : `src/ORDRE`, la grande ligne de `outils/mk3d.py`, `NOTES.md`, `src/LISEZMOI.md`, les jeux, `ath/`, `commun/` (sauf `commun/LEXIQUE.md` pour « Inventaire », par l'agent « plan »).
- `dev.js` : l'agent « plan » seulement.
- Lexique : `python3 atelier/outils/lexique.py` = 0 ; sauvegardes et crew lisibles par une version d'avant ; la Citadelle ne bouge pas.
- `prettier --write` sur ses fichiers, `./mktest.sh`, tests ≤ 3 min.
