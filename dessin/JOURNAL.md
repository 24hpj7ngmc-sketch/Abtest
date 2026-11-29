# Journal des livraisons du dessinateur

Une entrée par livraison, la plus récente en haut. Écrite par le Claude du dessinateur, lue par le Claude de Frédéric avant de faire entrer les modèles dans le jeu.
Chaque entrée suit le même modèle : ce qui a changé, fichiers, triangles, collisions / porte / emprise, captures, à vérifier, commit(s).

## 2026-11-29 — Le mode « Retoucher » : retoucher les modèles 3D à la main, comme dans Blender
- **Ce qui a changé** : ⋯ Plus → « 🛠 Retoucher ce modèle (pièces et points) ». Le dessinateur touche une pièce du modèle (arêtes orange) et la déplace, la tourne ou change sa taille d'un doigt (axes X / Y / Z au choix), change sa couleur (couleurs de l'élément, palette du jeu ou autre), la copie, la supprime, ajoute une forme simple. Mode **Points** (le mode Édition de Blender) : il attrape les sommets d'une pièce. **Miroir** gauche/droite, annuler / rétablir. Ses retouches restent sur son téléphone ; « Envoyer mes retouches à mon Claude » télécharge `<clé>.json` à déposer dans `dessin/retouches/` (page d'envoi de GitHub). L'Atelier montre ensuite le modèle retouché à tous (🛠 devant le nom) tant que le code du modèle ne change pas. Mode d'emploi pour le Claude du dessinateur : `dessin/LISEZMOI.md` § 11 (comment recopier les retouches dans le code).
- **Fichiers** : `dessin/src/js/12-retouche.js` (nouveau), `01-base.js`, `04-etat.js` (fabrique applique les retouches), `05-scene.js`, `07-gestes.js`, `08-boucle.js`, `12-plus.js`, `13-demarrage.js`, `dessin/src/page.html`, `dessin/src/style.css`, `dessin/fabriquer.py` (`K.make` retient sa graine dans l'Atelier ; injection de `dessin/retouches/*.json`), `dessin/retouches/LISEZMOI.md` (nouveau dossier), `dessin/test-retouche.js` (nouveau), `dessin/test.js`, `dessin/LISEZMOI.md` (§ 9, nouveau § 11), pages fabriquées `dessin/index.html`, `toit.html`, `ile.html`.
- **Jeu** : rien de touché (ni `kit.js`, ni les modèles, ni `index.html` racine, ni `atelier/VERSION`). La cuisson de `K.bake` est recopiée dans l'Atelier (pour savoir où finit chaque pièce) ; le test vérifie qu'elle donne exactement les mêmes sommets sur un modèle de chaque page.
- **Tests** : `node dessin/test.js` : 0 raté, dont `dessin/test-retouche.js` (Pixel 7 en portrait et en paysage, vrais gestes : choisir, déplacer, annuler, miroir, tourner, taille, couleur, points, copier, forme, supprimer, envoyer, retouches du dépôt, niveaux d'un bâtiment, fichier illisible sauté par `fabriquer.py`). Non vérifié sur un vrai téléphone.
- **Pour Frédéric** : rien à faire pour le jeu. Si un jour la cuisson de `atelier/gfx/kit.js` change, l'Atelier du dessinateur en a une copie (`cuire` dans `dessin/src/js/12-retouche.js`) : `node dessin/test.js` le signalera.

## 2026-11-29 — Planche, l'appli de dessin 2D, entre dans l'Atelier
- **Ce qui a changé** : Planche (l'appli de dessin faite le 24/11, fichier `index.html` fourni par le dessinateur) devient `dessin/planche.html`, une page à part dans le périmètre de l'appli Atelier. Bouton ✏︎ « Dessiner » dans la barre du haut de l'Atelier (et dans ⋯ Plus), bouton « Atelier » dans Planche pour revenir. Les dessins restent sur le téléphone (IndexedDB + `navigator.storage.persist()`, dit en clair dans la galerie). Exports PNG, JPEG, ZIP par de vrais téléchargements. « Envoyer pour validation » devient « Envoyer à Frédéric » (PNG transparent recadré `<héros>_<posture>.png`, enregistré sur le téléphone, puis lien vers la page d'envoi de GitHub, dossier `heros`, `batiments`, `cartes` ou `divers`). Le 📷 de l'Atelier ouvre un menu : « Enregistrer la photo » ou « Dessiner par-dessus » (la vue passe à Planche par IndexedDB, calque de référence en mode Transformer). Retirés de Planche : le stockage partagé de claude.ai, les polices Google et JSZip (plus aucun accès au réseau).
- **Fichiers** : `dessin/src/planche/` (nouveau : `page.html`, `style.css`, `js/*.js`), `dessin/planche.html` (fabriquée), `dessin/fabriquer.py`, `dessin/src/page.html`, `dessin/src/style.css`, `dessin/src/js/09-dock.js`, `10-photo.js`, `12-plus.js`, `dessin/test.js`, `dessin/test-planche.js` (nouveau), `dessin/LISEZMOI.md` (§ 5, § 9, nouveau § 10), pages fabriquées `dessin/index.html`, `toit.html`, `ile.html`.
- **Jeu** : rien de touché (ni `index.html` racine, ni `atelier/VERSION`).
- **Tests** : `node dessin/test.js` : 0 raté (modèles, interface iPhone 13, puis Planche comme sur un Pixel 7 en portrait et en paysage avec de vrais gestes tactiles : tracer, annuler à deux doigts, calques, enregistrer, rouvrir, exporter, envoyer, « Dessiner par-dessus »). Non vérifié sur un vrai téléphone.
- **Pour Frédéric** : le dessinateur voulait aussi que `claude/jv-reprise.md` (ta fiche de reprise du projet « Jv ») soit mise à jour ; son Claude n'y a pas accès. Merci d'y noter que Planche vit maintenant dans l'Atelier : `dessin/planche.html`, sources `dessin/src/planche/`, mode d'emploi `dessin/LISEZMOI.md` § 10.

## 2026-11-29 — Test de connexion
- **Ce qui a changé** : rien dans le jeu ni dans l'Atelier. Le dessinateur a relié son compte GitHub ; cette entrée vérifie que son Claude peut récupérer la dernière version (`main` f68fabf, fusionnée dans `dessin`) et pousser.
- **Où l'on publie** : le dessinateur a choisi de publier l'Atelier directement sur `main`, comme le dit le mode d'emploi (§ 2). Le journal de la branche `dessin` est donc publié ici ; cette branche ne sert plus.
- **Fichiers** : `dessin/JOURNAL.md`
- **À vérifier** : rien.

## 2026-11-29 — Création de la branche `dessin`
- **Ce qui a changé** : rien dans le jeu ni dans les modèles. La branche `dessin` est créée à partir de `main` (62a85d9) pour que le bouton « Envoyer un dessin » de l'Atelier ait une branche où déposer les photos. L'exemple d'entrée du journal est retiré, comme demandé.
- **Fichiers** : `dessin/JOURNAL.md`
- **Triangles** : inchangés.
- **Collisions / porte / emprise** : inchangées.
- **Captures** : aucune.
- **À vérifier** : rien à fusionner pour le jeu ; seul le journal change.
- **Commit(s)** : celui qui crée cette entrée.
