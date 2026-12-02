# Le crew : îles communes (contrat, V16.4)

Demande de Frédéric (1/12) : « rendre les îles communes, qu'elles avancent avec les groupes de joueurs, pas solo chacun de son côté ».
Décisions de Frédéric : serveur **Firebase** (pas de serveur à nous) ; **chef + adjoints** bâtissent ; le pot se remplit **des deux façons** (bouton et part automatique).
Ce document est le contrat entre le module réseau (`src/interface/nuage.js`) et le crew du lobby (`src/lobby/crew.js`). On ne le contredit pas sans le changer ici.

## Les règles du jeu
- **Chaque île est une île de crew** (demande de Frédéric, 1/12) : plus de bouton « Créer mon crew ». Chaque joueur a **une** île, la sienne, d'office une île de crew dont il est le chef (un crew d'une personne au départ) ; il y ajoute des membres, ou non, en leur donnant son code. Chef + 5 membres au plus (6 en tout).
- Il peut être membre de **3 autres îles de crew** au plus, en plus de la sienne.
- **Son île reste locale** (`save.vil`, `save.terr`, `save.evo` sont la vérité ; chez soi on n'est PAS en visite : Guide, Tout ranger, Village d'exemple, panneaux, outils marchent comme avant) **et elle est publiée** : son code (`save.monCrew`) est créé tout seul, en arrière-plan, ~5 s après le chargement (réessai toutes les 45 s sans réseau, jamais de message d'erreur) ; chaque changement de l'île part dans `iles/<code>/ile` (au plus une écriture par seconde, seulement si elle a changé) ; chez soi on écoute `iles/<code>` et ce qu'un adjoint a bâti est appliqué à SON île et sauvé (sans téléportation ; pas d'écho : comparaison de la forme canonique, et un écho en retard de ce qu'on vient d'écrire est ignoré 8 s). Au démarrage, si l'île locale a changé depuis le dernier accord avec le nuage (`save.monSync`, empreinte), ce sont les changements locaux qui gagnent, sinon c'est le nuage.
- Les Maisons des membres (`B.o`) sont montrées chez le chef comme sur une île de crew mais ne vont **jamais** dans la sauvegarde (`persist()` les filtre) ni dans `ile` (`crewPackNow`, `islPack`) ; elles ne comptent pas pour les bonus du chef (`myVil`) ; « Tout ranger » les garde, « Village d'exemple » les remet (`crewMaisonsRestore`).
- On rejoint avec le **code d'invitation** que donne le chef (10 caractères, sans 0/O/1/I/L).
- **Rôles** : chef (un seul), adjoint, membre. Le chef nomme et retire les adjoints, exclut un membre. Un membre peut partir. Le chef ne part pas (v1).
- **À soi, partout** : héros, armes, éléments, maîtrise, or, éclats, butin, réglages. Les halls (héros, armes, éléments) montrent et vendent **sa** progression, payée avec **son** or (comme en visite aujourd'hui). Les places (1 + évolution) suivent l'évolution de **l'île où l'on est** (comme en visite).
- **Commun** : le village (bâtiments, niveaux, décor), le relief, l'évolution (niveau du Hall) et **la caisse du crew**.
- **La caisse** = somme des dons − somme des dépenses. On y met de l'or : bouton **Cotiser** (100, 500, 1000, tout) ; et **automatiquement 20 %** de l'or gagné dans un mini-jeu lancé depuis une île de crew **qui a au moins 2 membres** (seul sur son île, tout va dans la bourse ; dans `payOut`, l'or versé à la caisse n'est pas ajouté à `save.gold` ; l'écran de fin le dit : « dont N or pour la caisse du crew »).
- **Bâtir, améliorer, déplacer, ranger, sculpter, faire évoluer** sur une île de crew (la sienne comprise) : chef et adjoints seulement. **Payer** (`crewPaie`) : la caisse d'abord ; s'il n'y en a pas assez, la bourse de celui qui bâtit paie le reste (compté comme un don de lui, puis dépensé : les comptes restent justes) ; pas assez entre les deux : « Pas assez d'or ». Ranger rend à la caisse. Un joueur seul (1 membre) avec une caisse vide paie avec sa bourse, comme avant, sans rien écrire, et récupère son or en rangeant. Un membre voit « Seuls le chef et les adjoints bâtissent ici ».
- **Maisons** : chaque membre peut poser **sa** maison (une seule) sur l'île de crew, payée et améliorée avec **son** or ; lui seul la déplace ou la range ; elle porte son nom. La maison du chef reste celle du village. Entrer dans la maison d'un autre : on visite (panneau « Maison de X »), on n'y change rien.
- **En direct** : les membres présents sur la même île de crew se voient (le salon du multi devient celui de l'île : mot de salon `crew-<code>`). Chez soi, ce salon seulement si l'île a au moins 2 membres ; seul, le salon reste celui d'avant (mot de salon du joueur). Pas de visite d'une autre île dans ce salon (tous sont déjà sur la même).
- **Hors réseau** : chaque île de crew a sa copie dans le téléphone ; on peut s'y promener ; ce qu'on fait (dons, bâtir) part dès que le réseau revient (file d'attente de `nuage.js`).
- **Le panneau** : réglages de la carte → ligne « Crew et îles » : en haut « Mon île » (ici / Y aller), son code à partager + Copier, « Donne ce code à tes potes pour qu'ils rejoignent ton île (N sur 6) », membres et rôles (nommer adjoint, exclure), caisse, Cotiser ; puis « Îles où je suis membre » (3 au plus) avec Y aller / Quitter ; puis Rejoindre (code). Sans réseau ou code pas encore créé : « Ton code arrive dès que le réseau répond ». Bandeau : « Île de Fred · Caisse 1 250 » seulement si l'île a au moins 2 membres (sinon celui d'avant). Au démarrage, on revient sur la dernière île visitée (`save.crewIci`, '' = chez soi). Le chef ne quitte pas son île.
- **Sans réglages Firebase** (`NUAGE_CFG` vide) : la ligne dit « bientôt » et le panneau « Le serveur n'est pas encore branché ». Rien d'autre ne change.

## Les données (Firebase Realtime Database)
```
/iles/<code>/
   nom: "Île de Fred"            chef: <uid>        cree: <ms>        v: 1 (version du format)
   membres/<uid>: { nom, role: 'chef'|'adjoint'|'membre', depuis: <ms> }
   ile: { e, v, t }               // exactement islPack() de lobby/multi.js (évolution, village, relief RLE)
   maisons/<uid>: { x, z, r, l }  // la maison de chaque membre (pas celle du chef, qui est dans ile.v)
   dons/<uid>: <or total donné>   // ne fait que monter ; seul <uid> l'écrit
   journal/<id auto>: { qui: <uid>, nom, quoi: 'bati'|'amel'|'don'|'rejoint'|'parti'|'adjoint'|'visite', t: <ms>, h?, k?, l?, n?, m?, cu?, cn?, x? }   // (absence) ce que les potes ont fait, gardé 7 jours (le chef efface le reste) ; lu par la fenêtre « Pendant ton absence » ; une version d'avant l'ignore
   depenses/<id auto>: { qui: <uid>, m: <or>, quoi: 'hall 3' , t: <ms> }
/joueurs/<uid>/
   nom: "Fred"        iles/<code>: { nom, chef }   // ses îles de crew (pour les retrouver)
```
- Code = identifiant de l'île = code d'invitation. `/iles` ne se liste pas (règles) : connaître le code donne l'accès.
- Règles Firebase (posées par Frédéric) : lecture/écriture de `/iles/$ile` si connecté (anonyme) ; `/joueurs/$uid` pour lui seul.
- Conflits : `ile` est réécrite en entier par le chef ou un adjoint (dernier qui écrit gagne, v1) ; `dons/<uid>` par son seul propriétaire ; les dépenses s'ajoutent (POST). Une caisse négative (deux dépenses en même temps) s'affiche à 0 et bloque les dépenses jusqu'à revenir positive.

## Le module réseau : `src/interface/nuage.js` (variable `NUAGE`)
Sans dépendance (pas de SDK Firebase) : API REST de Firebase + flux `EventSource`.
- Réglages : `src/interface/nuage-cfg.js` définit `const NUAGE_CFG = { apiKey, databaseURL, projectId }` (vide `{}` tant que Frédéric ne l'a pas donné). Les tests remplacent les adresses par `window.__nuage = { auth: 'http://127.0.0.1:P/auth', db: 'http://127.0.0.1:P/db' }` (à lire au chargement).
- Connexion anonyme : `POST <auth>/v1/accounts:signUp?key=K` `{returnSecureToken:true}` → `idToken`, `refreshToken`, `localId`, `expiresIn` ; renouvellement : `POST <auth>/v1/token?key=K` (corps `grant_type=refresh_token&refresh_token=…`, form-urlencoded) → `id_token`, `refresh_token`, `user_id`, `expires_in`. Vraies adresses : `https://identitytoolkit.googleapis.com` (signUp) et `https://securetoken.googleapis.com` (token). Gardé dans `localStorage['ile5-nuage']` ({uid, refresh}). Renouveler 5 min avant l'expiration.
- Base : `GET|PUT|PATCH|POST|DELETE <db>/<chemin>.json?auth=<idToken>` ; flux : `new EventSource(<db>/<chemin>.json?auth=<idToken>)`, événements `put` et `patch` (`{path, data}`), `keep-alive`, `cancel`, `auth_revoked` (→ renouveler et rouvrir).
- API (toutes les fonctions rendent des promesses sauf `ecouter`) :
  - `NUAGE.actif` (réglages présents), `NUAGE.uid`, `NUAGE.etat` ('off' | 'connexion' | 'ok' | 'hors'), `NUAGE.surEtat(f)`.
  - `NUAGE.pret()` : connexion faite (ou rejet si hors réseau / pas de réglages).
  - `NUAGE.lire(chemin)` → la valeur (null si rien). En cache : la dernière valeur lue ou reçue est gardée dans `localStorage['ile5-nuage-c']` (par chemin d'écoute) et rendue hors réseau.
  - `NUAGE.ecrire(chemin, valeur)` (PUT), `NUAGE.maj(chemin, objet)` (PATCH), `NUAGE.ajouter(chemin, valeur)` (POST → la clé), `NUAGE.effacer(chemin)`. Hors réseau : mis en **file** (`localStorage['ile5-nuage-f']`, 200 au plus, rejoué dans l'ordre au retour) et la promesse se résout tout de suite avec `{file: true}`.
  - `NUAGE.ecouter(chemin, f)` → `arreter()`. `f(valeur entière à jour)` à chaque changement (le module applique les `put`/`patch` sur sa copie) ; appelé une fois tout de suite avec le cache s'il existe. Rouvre seul le flux après coupure (attente croissante, 2 s → 30 s).
- Faux serveur pour les tests : `tests/fauxnuage.js` (Node, `http`, sans paquet) : `node tests/fauxnuage.js <port>` ou `require('./fauxnuage')(port)` → `{ port, fermer(), donnees }` ; sert signUp, token, les verbes de la base sur un arbre en mémoire, et le flux SSE (`text/event-stream`, `event: put` à l'ouverture puis à chaque écriture sous le chemin écouté). En-têtes CORS. Option `?lent=ms` non requise.

## Ce qui est testé
- `tests/runnuage.js` : connexion, écriture/lecture, écoute entre deux pages, coupure et file d'attente rejouée, renouvellement du jeton (jeton court du faux serveur).
- Les pages de test posent `window.__nuage = false` si rien n'est défini (`outils/mk3d.py`) : les vrais réglages sont dans `nuage-cfg.js`, donc `NUAGE.actif` serait vrai partout ; seuls `runnuage` et `runcrew` posent le faux serveur (et `runcrew` le vérifie : une page sans réglage de test ne fait aucune requête).
- `tests/runcrew.js` (V16.4) : Alice a un code seule, publie son île, bâtit avec sa bourse, payOut entier ; Bob rejoint, adjoint, bâtit chez elle, elle le voit dans sa sauvegarde après rechargement ; caisse puis bourse ; refus ; 20 % ; maisons ; hors réseau (code d'Éva qui arrive plus tard, Alice et Bob hors réseau) ; quitter, exclure. Avant : deux ou trois téléphones simulés (contextes Playwright) sur le faux serveur : créer un crew, rejoindre par le code, voir la même île, l'adjoint bâtit et l'autre le voit, le membre ne peut pas bâtir, cotiser et voir la caisse chez l'autre, 20 % d'un payOut à la caisse, poser sa maison, quitter, revenir sur la dernière île au rechargement, hors réseau puis retour.
