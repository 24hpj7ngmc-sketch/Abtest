# Livraison Hennebont

Simulation d'une appli de livraison sur téléphone (demande de Grand Dieu tout-puissant, 26/12) : photo du ticket, Départ, SMS à l'arrêt, GPS, encaissement, client suivant. Tout est inventé (clients, tickets, prix), rien n'est envoyé ni appelé. Pas dans le jeu.

- `js/trajet.js` : trajet le plus rapide (sens interdits compris, sans le trafic), ordre des clients, virages. `js/carte.js` : la carte (WebGL, sans bibliothèque). `js/appli.js` : les écrans et la tournée.
- `donnees/carte.json` : la zone de livraison et sa marge (les morceaux de la ville), fabriqué par `outils/telecharger.py` puis `outils/fabriquer_carte.py` (Overture Maps, © contributeurs OpenStreetMap, ODbL).
- `polices/` : Barlow, licence SIL OFL 1.1.
- « Tournée de toute la zone » : 7 clients inventés (`TICKETS` de `js/appli.js`) à Hennebont, Lochrist, Inzinzac, Penquesten et Kervignac, avec un accident signalé par un faux collègue et des appels simulés, lus par la voix du téléphone. Quel que soit l'ordre des tickets, `ranger()` fait la tournée la plus rapide, retour compris.
- « Imprévu » : accident (20 min) ou travaux (jusqu'au prochain 6 h). La rue devant est barrée (`Trajet.barrer`), le trajet l'évite, les clients qui restent sont retriés ; gardé sur ce téléphone (`livraison.barrages`), effacé tout seul à l'heure dite. Pas partagé entre livreurs.
- Les corrections de rues restent sur le téléphone (`localStorage`, `livraison.rues`), pas encore partagées avec l'équipe.
- Essayer : `python3 -m http.server` à la racine du dépôt, puis `/livraison/`.

## La carte : la ville réaliste, et la carte simple en secours
- `js/ville.js` charge la page fabriquée `dessin/hennebont/index.html` (adresse dans `data-ville` de `index.html`) dans un cadre, avec `window.LIVRAISON=1`. Son côté à elle : `dessin/hennebont/source/vivante/hote.js` (caméra, trajet posé sur le relief, scooter). Après un changement là-bas : `NPM=… sh fabriquer.sh`.
- La ville renvoie sa vue à chaque image, et l'appli y pose noms et repères. La ville suit l'heure du téléphone (nuit comprise).
- **Mémoire comptée (26/12 : la ville entière fermait l'appli sur son iPhone)** : dans l'appli, la ville passe en mode léger (`LEGER` dans `page.js` et `pays.js` : ombres et toiles plus petites, peu de morceaux et d'arbres, sans effets), et une seule des deux cartes est en mémoire. Mesuré : 135 Mo pour la carte graphique au lieu de 330. Ne pas remonter ces réglages sans mesurer.
- Version : affichée en bas de la carte (`VERSION` de `js/ville.js`, avec « carte simple » si la ville ne tourne pas). À chaque mise en ligne, la monter partout : `sed -i 's/1\.6/1.7/' livraison/index.html livraison/version.json livraison/js/ville.js`. Ouverte sans tournée, l'appli passe seule à la nouvelle.
- Carte simple (`js/carte.js`) : si la ville n'est pas là après 12 s, pour corriger une rue, si elle reste sous 8 images par seconde pendant 20 s, et pendant une heure si la page a été tuée avec la ville ouverte (marque `livraison.ville.<version>` : une nouvelle version réessaie la ville). Essais : `?simple`, `?ville` (jamais de repli).
- La vue (26/12, « tout le système de caméra de l'artefact, directement ») : dans la ville, c'est le code même de sa page (`camera`, `voler`, `suivre`, les gestes de `page.js`) ; l'appli dit seulement où regarder (`Ville.mener`). Verrouillée sur le livreur : deux doigts ou les boutons ronds tournent et zooment en le suivant, et l'angle choisi reste ; un doigt la libère, « Centrer » ou l'étape suivante la reverrouille. Les gestes de `appli.js` ne servent qu'à la carte simple.
- Vraies rues et maisons sur toute la zone de livraison et sa marge, chargées par morceaux de 800 m (`dessin/hennebont/morceaux/`) ; le centre reste le plus détaillé et le seul animé. Une partie des hauteurs et les enseignes sont inventées.
- Non vérifié : la fluidité sur un vrai iPhone.
