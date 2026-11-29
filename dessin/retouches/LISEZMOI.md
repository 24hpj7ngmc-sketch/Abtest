# Retouches du dessinateur

Ce dossier reçoit les fichiers `.json` que le dessinateur envoie depuis le mode « Retoucher » de l'Atelier (⋯ Plus → « 🛠 Retoucher ce modèle », puis ⋯ → « Envoyer mes retouches à mon Claude »). Il les dépose lui-même par la page d'envoi de GitHub.

- `python3 dessin/fabriquer.py` les injecte dans les pages de l'Atelier : tout le monde voit le modèle retouché (🛠 devant le nom), tant que le code du modèle n'a pas changé.
- Le Claude du dessinateur les recopie dans le code du modèle (une proposition dans `dessin/modeles/<jeu>/`), puis **supprime le fichier** : mode d'emploi complet dans `dessin/LISEZMOI.md` § 11.
- Un fichier illisible est sauté par `fabriquer.py` (avec un avertissement) : il ne casse jamais la publication.
