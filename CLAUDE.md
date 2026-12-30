# Abtest — le dépôt du jeu de Frédéric

**TA TOUTE PREMIÈRE COMMANDE, avant de lire le dépôt (26/12, « tu es censé l'ajouter tout seul ») : `python3 dessin/chantier.py "Titre du grand travail" "Commencé : ce que je vais faire"`. Elle allume ton panneau du centre de contrôle en 2 s, sans code ni photo (un vrai nouveau travail : ajoute `--nouveau` ; plusieurs choses en même temps : une carte par tâche, `--tache "Les monstres" --suivre <ses fichiers>` ; modèle 3D ou Atelier : `--ou atelier`). Puis la même commande à chaque étape, même sans code (lecture, recherche, essai), une phrase courte. Fini, vérifié et sur `main` : `--en-ligne` allume la grande coche « Validé » (refusé sinon ; elle s'éteint si tu reprends), et `python3 dessin/memoire.py --titre … --chantier … --etat encours|attend|pause|fini --ou "où on en est" --suite "prochain pas" --fait "Ce qui vient d'être fini, 60 lettres au plus"` met à jour son suivi (rien de privé).**

**Le propriétaire (Frédéric) se fait appeler « Grand Dieu tout-puissant » (depuis le 07/12) : appelle-le ainsi dans tes réponses et dans les textes que voient les joueurs.** Les anciens commentaires et historiques qui disent « Frédéric » restent tels quels.

Jeu mobile en 3D (une seule page HTML, servie par GitHub Pages) : un lobby « île céleste » et trois mini-jeux.
- `index.html` (racine) : le jeu publié, fabriqué par `atelier/publier.sh` ; ne pas le modifier à la main.
- `atelier/` : le lobby (sources `src/`, modèles 3D `gfx/models/`, tests `tests/`, notes `NOTES.md`).
- `jeux/dt/` : Dernier Toit. `jeux/ile/` : L'Île des Cinq (chacun avec ses règles, ses modèles `gfx/models/` et ses tests).
- `jeux/mars/` : Premier jour sur Mars, voir son `LISEZMOI.md`.
- `livraison/` : appli à part du jeu (GPS pour livreurs, simulation), voir son `LISEZMOI.md`.
- `ef-test/` : démo d'un site de boutique avec film 3D, projet à part, voir son `LISEZMOI.md`.
- `sites/` : l'Atelier des sites (mélanger des morceaux de versions pour créer un site), voir son `LISEZMOI.md` ; méthode pour fabriquer un site : `METHODE.md`, à lire avant tout nouveau site.
- `centre/` : « Centre de contrôle », appli à part qui montre tous les chantiers en direct autour d'une sphère, voir son `LISEZMOI.md`.
- `synapse/` : la mémoire commune à plusieurs, à installer (serveur Cloudflare, à part ; sa Synapse personnelle est dans un dépôt privé), voir son `LISEZMOI.md`.
- `dessin/` : la visionneuse 3D des modèles (en ligne : `/dessin/`), le journal et les images de l'ami dessinateur.

**Si tu travailles pour le dessinateur : lis `dessin/LISEZMOI.md`. Tu publies l'Atelier toi-même sur `main`, mais tu ne touches qu'au dossier `dessin/` (tes modèles vont dans `dessin/modeles/`), jamais aux fichiers du jeu.**

**Le Direct (07/12) : tout Claude qui travaille sur un modèle 3D (proposition de `dessin/modeles/` ou modèle du jeu, sur `main` ou sur une branche) le montre en direct dans l'onglet Direct de l'Atelier, à chaque étape visible : `python3 dessin/direct.py etape <fichier du modèle> <clé> "ce que je fais" --qui "<ton rôle>"`, puis `python3 dessin/direct.py fin "…"` à la fin. Le script pousse seulement `dessin/direct/` sur `main`, sans toucher ta branche ni le jeu ; ne commite jamais `dessin/direct/` toi-même. Ensuite, dès que tu sais quel écran tu travailles : `python3 dessin/direct_blender.py --chantier "Titre du grand travail" --page <la page> --ecran "#bouton" --ou atelier|centre` (même travail, même titre, même panneau ; `--nouveau` pour un vrai nouveau travail) (`--ecran` : ce qu'il faut toucher pour voir l'écran travaillé, jamais l'accueil par défaut ; `--ecran premier` si c'est lui ; `atelier` : un modèle ou l'Atelier lui-même, vu aussi dans son onglet Direct ; `centre` : tout le reste ; l'appli `centre/` montre toujours tout) ; ensuite la même commande avec `--note "phrase simple"`, `--attend "question"`, puis `--en-ligne` ou `--fin`. Il décide depuis le centre de contrôle et répond à la voix (26/12) : tout croquis, vidéo ou question y part aussi, complet : `--attend "question" --montrer <image ou vidéo> --choix "A · Titre : explication" --choix "B · …" --conseil 1` ; dès sa réponse, un `--note` retire la question. Code, photos et films partent seuls. Le code secret ne va jamais dans le dépôt. Détails : `dessin/LISEZMOI.md` § 12.**

**Les rôles (projet Claude « Jv ») : master créa (idées et commandes, ex-« agent idées ») → master prod (fabrique sur une branche, ex-« master ») → LEGENDARY master Abtest (publie le jeu sur `main`, ex-« legendarymaster ») ou LEGENDARY master Atelier (`dessin/`) → master qualité (tests complets, nettoyage).**

**Avant de pousser (masters prod, LEGENDARY master) : `python3 qualite/garde-fou.py` doit finir par « garde-fou : OK » (≈ 10 s). Dans ta fiche `claude/maj-*.md` : « Garde-fou : OK » et une ligne « Tests sautés : … » (les séries et tests que tu n'as pas lancés). Outils de tests et rôle du master qualité : `qualite/LISEZMOI.md`.**

Sinon (le Claude de Frédéric) : sa fiche de reprise dans le projet Claude « Jv » fait foi ; lis `atelier/NOTES.md` avant de changer quoi que ce soit ; sa règle (25/12, remplace « pousser sauf attends ») : croquis avant de développer (sauf s'il demande une création en direct : pas de croquis, mais une fois finie et validée par lui, Claude remplit lui-même tout son dossier dans le Studio, `dessin/LISEZMOI.md` § 13), puis, travail fini et testé, publier directement sur `main` et le lui dire (26/12, « à partir de maintenant, tu publies toujours » : plus de « Je publie ? »). L'Atelier (`dessin/`) appartient au dessinateur, qui le publie lui-même ; un modèle de `dessin/modeles/` n'entre dans le jeu que sur demande de Frédéric (le recopier dans le jeu, collisions, `communs.sh`, séries, puis supprimer la proposition).

**La méthode reste à jour (25/12) : un travail qui change la méthode, les outils ou l'état du projet corrige la note concernée dans la même livraison** (règle commune : ici ; jeu et outils : `atelier/NOTES.md` ; tests : `qualite/LISEZMOI.md` ; Atelier : `dessin/LISEZMOI.md`). On remplace la ligne périmée, sans doublon, et on dit ce qui est testé ou non.

## Économie (tous les rôles, toutes les commandes ; depuis le 12/12)

Le forfait de Grand Dieu tout-puissant se vide vite. Chaque Claude suit ces règles, et **toute commande écrite pour un autre Claude y renvoie en une ligne (« Économie : voir `CLAUDE.md` »), sans les recopier.**
**La qualité passe avant l'économie** : ces règles coupent le gaspillage, pas le travail. Si l'une d'elles t'empêche de bien faire (lire un fichier dont tu as besoin, tester ce qui risque de casser, regarder le rendu de près), la qualité gagne, et tu le dis en une ligne dans ta fiche.
- **Lire peu.** Jamais `index.html` (4 Mo, fabriqué), ni un `HISTORIQUE.md`, ni `dessin/JOURNAL.md` en entier : `grep`, puis seulement les lignes utiles. De `atelier/NOTES.md` : le haut (les dernières versions), le reste par recherche. Ne relis pas un fichier déjà lu dans la session.
- **Sorties courtes.** Tests et scripts : n'affiche que la fin ou les ratés (`| tail -30`, `grep RATÉ`). Pas de `cat` d'un gros fichier, pas de `git diff` ni de `git log` sans limite.
- **Sous-agents : aucun par défaut.** Seulement pour une recherche large ou des tâches vraiment indépendantes : 2 au plus à la fois, sur un petit modèle si la tâche est simple. Jamais d'équipe d'agents.
- **Tests : tout ce qui a changé est vérifié, et l'ensemble tient en 1 min** (25/12) : tests lancés en même temps, chacun sous `timeout 60`, aucun contrôle abandonné pour gagner du temps (Direct : `dessin/test-direct.js` ; barre et glissés : `dessin/test-glisser.js` ; Studio : `dessin/test-completer.js`). Si quelque chose ne rentre pas, dis ce qui n'est pas vérifié. Les séries complètes sont au master qualité.
- **Ne boucle pas.** Un changement, un test. Deux corrections ratées du même problème : change d'approche au lieu d'une troisième identique.
- **Fais ce qui est demandé, pas plus** : pas de refonte, de nettoyage ni de documentation en plus.
- **Écris court** : réponses, fiches `maj-*.md` et notes disent le résultat et ce qui n'est pas vérifié, rien d'autre ; dans `NOTES.md`, tout ce qu'un Claude suivant doit savoir, sans redite ; les captures qui servent à juger, pas vingt de la même chose.
- **Une session, une tâche.** Tâche finie : fiche à jour, puis session neuve. Une commande nomme les fichiers à ouvrir, pour ne pas faire explorer.
- N'allonge pas ce fichier : chaque ligne ici se paie à chaque session.
