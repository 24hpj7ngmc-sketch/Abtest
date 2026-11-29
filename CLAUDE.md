# Abtest — le dépôt du jeu de Frédéric

Jeu mobile en 3D (une seule page HTML, servie par GitHub Pages) : un lobby « île céleste » et deux mini-jeux.
- `index.html` (racine) : le jeu publié, fabriqué par `atelier/publier.sh` ; ne pas le modifier à la main.
- `atelier/` : le lobby (sources `src/`, modèles 3D `gfx/models/`, tests `tests/`, notes `NOTES.md`).
- `jeux/dt/` : Dernier Toit. `jeux/ile/` : L'Île des Cinq (chacun avec ses règles, ses modèles `gfx/models/` et ses tests).
- `dessin/` : la visionneuse 3D des modèles (en ligne : `/dessin/`), le journal et les images de l'ami dessinateur.

**Si tu travailles pour le dessinateur : lis `dessin/LISEZMOI.md`, branche `dessin` uniquement, jamais `main`.**
Sinon (le Claude de Frédéric) : sa fiche de reprise dans le projet Claude « Jv » fait foi ; lis `atelier/NOTES.md` avant de changer quoi que ce soit ; règle de Frédéric : pousser sur `main` chaque changement fini et testé, sauf s'il a dit « attends ». Avant de fusionner la branche `dessin` : lire `dessin/JOURNAL.md`, lancer `node dessin/test.js` et la série des jeux touchés.
