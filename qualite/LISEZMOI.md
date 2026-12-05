# Qualité : les outils du master qualité

Le rôle (dans le projet Claude « Jv ») : `claude/prompt-master-qualite.md`. Les masters prod et le LEGENDARY master Abtest publient vite ; le master qualité passe derrière (tests complets, réparations, nettoyage).

## Pour tout le monde (masters prod, LEGENDARY master)
- **Avant de pousser : `python3 qualite/garde-fou.py`** (≈ 10 s). Il doit finir par « garde-fou : OK ». Il vérifie sans rien lancer en jeu : syntaxe des trois pages, mise en forme, commentaires qui avalent du code, noms manquants, copies des modules communs, lexique, jeux collés dans le lobby à jour, `index.html` = les sources, numéro de version, pages de l'Atelier à jour (seulement avec tout l'historique : `git fetch --unshallow origin main`), restes de fusion, `debugger` oublié. Pour chaque raté, il dit quoi faire.
- **Dans la fiche `claude/maj-*.md`** : une ligne « Garde-fou : OK » et une ligne **« Tests sautés : … »** (les séries et tests que tu n'as pas lancés). Le master qualité commence par là.
- **GitHub relance tout seul** le garde-fou et les séries rapides à chaque push, sur `main` et sur les branches (`.github/workflows/qualite.yml`) : rond vert ou croix rouge à côté du commit, bilan en bas de la page du run (onglet « Actions »). Lire les derniers résultats depuis une session : `gh api 'repos/24hpj7ngmc-sketch/Abtest/actions/runs?per_page=5' --jq '.workflow_runs[] | [.name, .head_branch, .conclusion, .html_url] | @tsv'`.

## Pour le master qualité
- **Le bouton unique : `python3 qualite/tests.py [rapide|complete] [tout|ile|jeux|commun|atelier]`** : garde-fou, puis les séries choisies, une à la fois ; chaque rouge est relancé seul une fois (« fragile » s'il passe seul, « rouge » sinon) ; bilan dans `/tmp/qualite/bilan.txt`, journaux dans `/tmp/qualite/`. Complète = `tout.sh` de l'île et de L'Île des Cinq **plus tous les `run*.js` qui n'y sont pas**, `tests/tout.js` de Dernier Toit, `dessin/test.js` entier (≈ 1 h en tout) ; rapide ≈ 15 min.
- **Le poids du jeu : `node qualite/poids.js`** (≈ 10 s) compare à la dernière ligne de `qualite/poids.csv` (ce que le téléphone télécharge, triangles et dessins par image, mémoire, chargement ; « ⚠ » au-delà de +10 %). `node qualite/poids.js note` ajoute la ligne : **une fois par version, par le master qualité**. Chiffres du moteur d'aperçu, pas d'un iPhone : ils servent à comparer deux versions.
- Code mort : `python3 build.py && python3 outils/deadcode.py` dans `atelier/` et dans `jeux/ile/` (noms déclarés jamais relus ; à vérifier un par un avant de retirer).
