# Livraison Hennebont

Simulation d'une appli de livraison sur téléphone (demande de Grand Dieu tout-puissant, 26/12) : photo du ticket, Départ, SMS à l'arrêt, GPS, encaissement, client suivant. Tout est inventé (clients, tickets, prix), rien n'est envoyé ni appelé. Pas dans le jeu.

- `js/trajet.js` : trajet le plus rapide (sens interdits compris, sans le trafic), ordre des clients, virages. `js/carte.js` : la carte (WebGL, sans bibliothèque). `js/appli.js` : les écrans et la tournée.
- `donnees/carte.json` : la zone de livraison et sa marge (les morceaux de la ville), fabriqué par `outils/telecharger.py` puis `outils/fabriquer_carte.py` (Overture Maps, © contributeurs OpenStreetMap, ODbL).
- `polices/` : Barlow, licence SIL OFL 1.1.
- Les corrections de rues restent sur le téléphone (`localStorage`, `livraison.rues`), pas encore partagées avec l'équipe.
- Essayer : `python3 -m http.server` à la racine du dépôt, puis `/livraison/`.

## La carte : la ville réaliste, et la carte simple en secours
- `js/ville.js` charge la page fabriquée `dessin/hennebont/index.html` (adresse dans `data-ville` de `index.html`) dans un cadre, avec `window.LIVRAISON=1`. Son côté à elle : `dessin/hennebont/source/vivante/hote.js` (caméra, trajet posé sur le relief, scooter). Après un changement là-bas : `NPM=… sh fabriquer.sh`.
- L'appli envoie une image à la fois et pose noms et repères quand la ville répond. La ville suit l'heure du téléphone (nuit comprise).
- Carte simple (`js/carte.js`) : pendant le chargement, pour corriger une rue, et si la ville reste sous 12 images par seconde pendant 12 s. Essais : `?simple`, `?ville` (jamais de repli).
- Vraies rues et maisons sur toute la zone de livraison et sa marge, chargées par morceaux de 800 m (`dessin/hennebont/morceaux/`) ; le centre reste le plus détaillé et le seul animé. Une partie des hauteurs et les enseignes sont inventées.
- Non vérifié : la fluidité sur un vrai iPhone.
