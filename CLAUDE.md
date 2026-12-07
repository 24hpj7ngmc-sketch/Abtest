# Abtest — le dépôt du jeu de Frédéric

**Le propriétaire (Frédéric) se fait appeler « Grand Dieu tout-puissant » (depuis le 07/12) : appelle-le ainsi dans tes réponses et dans les textes que voient les joueurs.** Les anciens commentaires et historiques qui disent « Frédéric » restent tels quels.

Jeu mobile en 3D (une seule page HTML, servie par GitHub Pages) : un lobby « île céleste » et deux mini-jeux.
- `index.html` (racine) : le jeu publié, fabriqué par `atelier/publier.sh` ; ne pas le modifier à la main.
- `atelier/` : le lobby (sources `src/`, modèles 3D `gfx/models/`, tests `tests/`, notes `NOTES.md`).
- `jeux/dt/` : Dernier Toit. `jeux/ile/` : L'Île des Cinq (chacun avec ses règles, ses modèles `gfx/models/` et ses tests).
- `dessin/` : la visionneuse 3D des modèles (en ligne : `/dessin/`), le journal et les images de l'ami dessinateur.

**Si tu travailles pour le dessinateur : lis `dessin/LISEZMOI.md`. Tu publies l'Atelier toi-même sur `main`, mais tu ne touches qu'au dossier `dessin/` (tes modèles vont dans `dessin/modeles/`), jamais aux fichiers du jeu.**

**Le Direct (07/12) : tout Claude qui travaille sur un modèle 3D (proposition de `dessin/modeles/` ou modèle du jeu, sur `main` ou sur une branche) le montre en direct dans l'onglet Direct de l'Atelier, à chaque étape visible : `python3 dessin/direct.py etape <fichier du modèle> <clé> "ce que je fais" --qui "<ton rôle>"`, puis `python3 dessin/direct.py fin "…"` à la fin. Le script pousse seulement `dessin/direct/` sur `main`, sans toucher ta branche ni le jeu ; ne commite jamais `dessin/direct/` toi-même. Détails : `dessin/LISEZMOI.md` § 12.**

**Les rôles (projet Claude « Jv ») : master créa (idées et commandes, ex-« agent idées ») → master prod (fabrique sur une branche, ex-« master ») → LEGENDARY master Abtest (publie le jeu sur `main`, ex-« legendarymaster ») ou LEGENDARY master Atelier (`dessin/`) → master qualité (tests complets, nettoyage).**

**Avant de pousser (masters prod, LEGENDARY master) : `python3 qualite/garde-fou.py` doit finir par « garde-fou : OK » (≈ 10 s). Dans ta fiche `claude/maj-*.md` : « Garde-fou : OK » et une ligne « Tests sautés : … » (les séries et tests que tu n'as pas lancés). Outils de tests et rôle du master qualité : `qualite/LISEZMOI.md`.**

Sinon (le Claude de Frédéric) : sa fiche de reprise dans le projet Claude « Jv » fait foi ; lis `atelier/NOTES.md` avant de changer quoi que ce soit ; règle de Frédéric : pousser sur `main` chaque changement fini et testé, sauf s'il a dit « attends ». L'Atelier (`dessin/`) appartient au dessinateur, qui le publie lui-même ; un modèle de `dessin/modeles/` n'entre dans le jeu que sur demande de Frédéric (le recopier dans le jeu, collisions, `communs.sh`, séries, puis supprimer la proposition).
