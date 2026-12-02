# Les scènes partagées de l'Atelier

Une scène, c'est plusieurs modèles posés ensemble (mode 🎬 Scène de l'Atelier).

- Dans l'Atelier, « Envoyer la scène à mon Claude » télécharge un fichier `scene-<nom>.json`.
  Dépose-le ici (le lien du bouton ouvre ce dossier sur GitHub) : ton Claude la range et republie l'Atelier.
- `fabriquer.py` met toutes les scènes de ce dossier dans les pages (sous le nom `depot-<nom du fichier>`).
  Chaque téléphone les reçoit une fois, dans sa liste de scènes ; ensuite, la copie du téléphone vit sa vie.
- Format : `{ "nom": "…", "page": "index.html", "items": [ { "m": clé du modèle, "x", "y", "z" (mètres), "ry" (degrés), "s" (taille), "lvl", "el" } ] }`.
  12 modèles au plus. `page` dit dans quelle visionneuse elle s'ouvre (`index.html`, `toit.html` ou `ile.html`).

`la-rencontre.json` : la scène d'inspiration faite par ton Claude le 02/12 (ton dragon, ton requin, la raie d'orage et la
tortue-bosquet, avec quelques arbres et rochers du jeu).
