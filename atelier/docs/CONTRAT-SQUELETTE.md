# Contrat « Squelette » : écran de fin commun, paie commune, gains au prorata

Commande : fiche `claude/prompt-squelette.md` du projet (1er déc. 2026), maquettes validées par Frédéric (`portail-fa` à `portail-fe`). Base : `main` = V16.6 (`25f02da`) ; **pas de branche `portail`** : on ne touche **ni au menu du portail, ni à l'écran de chargement, ni au choix des 3 armes (`opts.arsenal`)** (fabriqués à part par un autre master, publiés avant nous).
Ses mots : « quand on crée un mini-jeu, t'as déjà tout, t'auras juste à remplir en fonction du mini-jeu » ; « je veux que l'appli soit en harmonie totale : ce squelette va être appliqué à ce qui est déjà construit, et à ce qu'on construira dans le futur ». **Pas de mini-jeu d'essai** : L'Île des Cinq et Dernier Toit sont les tests.

Quatre parties, chacune dans son dossier : **FIN** (`atelier/commun/`, `atelier/outils/communs.sh`, `atelier/docs/CONTRAT-MINI-JEU.md`, un test du module), **LOBBY** (`atelier/src/`, `atelier/tests/`, `atelier/vite.sh`, `atelier/NOTES.md`), **ÎLE** (`jeux/ile/`), **TOIT** (`jeux/dt/`).

## Ce qui ne bouge pas
- Le barème (`GAINS`, `PAYK`, `kHome`, `kHall`), la part du crew (20 % dès 2 membres), les règles des jeux, la reprise au jour N de Dernier Toit, les sauvegardes existantes.
- L'ATH, le menu de la carte, le numéro de version en haut à droite de la carte, le bouton DEV.
- **Les formats des messages lobby ↔ jeux et le format réseau du multi** : on peut **ajouter** des champs facultatifs, jamais en retirer ni en changer le sens. Une version d'avant (lobby ou jeu) doit continuer à marcher.
- Les numéros de version : ne pas les changer. Écrire « Prochaine version » dans les `NOTES.md`.

## 1. Le module de l'écran de fin : `atelier/commun/fin.js`, variable `FIN`
Original dans `atelier/commun/fin.js` (son CSS injecté par le fichier, comme `carte-menu.js`, même allure : panneau `#0d2a37`, bord `rgba(170,225,235,.24)`, or `#ffcf5a`, rouge `--danger` `#ff7a6b`, polices des jeux). Copies faites par `atelier/outils/communs.sh` : **`jeux/ile/src/interface/fin.js`** et **`jeux/dt/interface/fin.js`** (on ne modifie jamais une copie). Il remplace **`#end`** de L'Île et **`#endV`** de Dernier Toit.

```js
FIN.ouvrir(parent, {
  issue: 'victoire' | 'defaite',
  jeu: "L'Île des Cinq",                       // la première partie du sous-titre
  partie: 'Campagne Feu · niveau 3',           // la seconde
  avec: ['Léa'],                                // les autres joueurs (pseudos) : 1 → « · avec Léa », 2 et plus → « · à 3 »
  record: false,                                // « 🏆 Nouveau record » à droite du titre
  tard: null | { debut: 9, joues: 12, total: 20, unite: 'vague' | 'jour' },   // arrivé en cours de route (encadré au-dessus des gains)
  stats: {
    communes: { tues: 312, duree: 1120, morts: 2 },          // durée en secondes → « 18 min 40 »
    jeu: [{ nom: 'vagues tenues', val: '20 / 20' }, …]       // 2 ou 3, propres au jeu (titre du groupe = jeu)
  },
  joueurs: null | [{ pseudo: 'Toi', heros: 'eau', el: 'eau', moi: true,
                     stats: { tues, morts, duree, '<nom d'une stat du jeu>': val, … } }, …],   // 2 joueurs ou plus → l'onglet Stats compare
  boutons: [{ id: 'lobby', texte: 'Retour au lobby', principal: true, fait() {} }, …],      // dans l'ordre ; le principal est gros et doré
  attendre: true,                               // Gains affiche « Calcul des gains… » jusqu'à FIN.gains(…)
  son: () => true,                              // le son est-il allumé (réglage du jeu)
  portrait: cleModele => dataURL | ''           // facultatif : portraits pour les colonnes (sinon une pastille de couleur)
});
FIN.gains(lignes);      // affiche les gains (voir §2) : les nombres montent l'un après l'autre avec un petit son ; toucher l'écran = tout afficher
FIN.onglet('gains' | 'stats');
FIN.fermer();
FIN.ouvert();           // vrai si l'écran est affiché
```
- En haut, en grand : **VICTOIRE** (doré) ou **DÉFAITE** (rouge). Dessous le sous-titre. Deux onglets **Gains | Stats** ; on ouvre sur Gains.
- **Stats** : groupe « Dans tous les jeux » (ennemis tués, durée, morts), puis un groupe au nom du jeu. À plusieurs : un tableau, une colonne par joueur (portrait, pseudo, héros), une ligne par stat ; **la meilleure valeur de chaque ligne en doré** (le moins de morts ; une ligne où tout le monde est égal : rien en doré). **Pas de titres pour rire, pas de conseil en défaite.**
- **Gains** : une ligne par gain ; le compteur va de 0 à la valeur (≈ 0,6 s par ligne), un petit « tic » synthétisé (WebAudio, très court, rien si `son()` est faux, aucune erreur si l'audio est bloqué) ; toucher = tout de suite. Les lignes de texte seul (sans `val`) s'affichent d'un coup.
- **Tient sans défiler en 844 × 390 et en 667 × 375** (iPhone en paysage), avec 4 ou 5 lignes de gains, l'encadré « tard », et à 3 joueurs. Cibles tactiles ≥ 44 px. Rien d'autre à l'écran ne réagit au doigt pendant que la fin est ouverte.
- Le module est pur : il ne sait rien du jeu, ne garde rien, ne parle pas au lobby.

## 2. Les lignes de gains (lobby → jeu)
Le chemin est le même pour les deux jeux : **le jeu ouvre la fin (`attendre: true`), puis envoie `fin` ; le lobby paie (`payOut`) et répond `paie(lignes)` ; le jeu passe les lignes à `FIN.gains`.** L'Île le fait déjà (`IleDesCinq.paie`, message `{ ile: 'paie', lignes }`). **Dernier Toit gagne `DernierToit.paie(lignes)`** (message `{ dt: 'paie', lignes }`, `'paie'` dans `DernierToit.accepte`) : le lobby l'appelle s'il est dans `accepte`, sinon il garde l'écran de retour d'aujourd'hui.

Chaque ligne **garde `{ t, fort }`** (ce que lit une version d'avant) et **ajoute** :
| champ | sens |
|---|---|
| `cle` | `'or'` · `'eclats'` · `'premier'` (1er passage d'un niveau / rang) · `'debloque'` · `'butin'` · `'mult'` (gains ×1,5) · `'reprise'` (Dernier Toit : « reprend au jour 6 ») · `'ramasser'` · `'autre'` |
| `lab` | le libellé : « Or céleste », « Éclats d'Ondine », « 1er passage du niveau », « Débloqué », « Butin », « Prochaine partie » |
| `val` | un nombre (il monte au compteur, affiché « + 480 ») ou un texte (« Feu · niveau 4 ») |
| `unite` | facultatif, après le nombre (« or » → « + 300 or ») |
| `note` | facultatif, petite ligne sous le libellé (« dont 95 pour la caisse du crew », « pour son arbre, au Hall des héros », « tu ne perds pas tes jours tenus ») |

`FIN.gains` montre une ligne sans `lab` avec son seul `t`. Ordre : or, éclats, 1er passage, débloqué, butin, le reste. **Pas d'« expérience ».** Les gros (or, éclats) en grand. Hors du lobby (page seule du jeu) : `FIN.gains([{ t: 'Partie d'essai : rien à ramener au lobby.' }])`.

## 3. Gains au prorata (rejoindre en cours de partie)
- **On peut rejoindre un pote déjà en partie** (chaque jeu vérifie que « Rejoindre » y entre bien ; sinon il le rend possible avec son instantané réseau actuel).
- Le jeu compte, **pour ce joueur**, l'unité de sa partie : **vagues (L'Île) ou jours (Dernier Toit)**, depuis son arrivée. Une vague / un jour compte si le joueur était dans la partie à son début (arriver pendant la vague 9 → elle ne compte pas, la 10 oui).
- **Nouveau champ facultatif dans `fin`** : `joue: { debut, n, total }` (`debut` = la première vague / le premier jour joué en entier, `n` = combien, `total` = combien en tout dans la partie, du point de vue de l'hôte). Absent = toute la partie (version d'avant ou solo).
- Les nombres de `fin` qui servent à payer (`passees`, `unites`, `boss` pour L'Île ; `jour`, `depart`, `tues`, `duree` pour Dernier Toit) **ne comptent que ce qu'il a joué** ; le lobby, lui, **borne la paie à `joue.n`** vagues / jours (ceux de la fin : les derniers joués) et paie les unités et les boss de ceux-là seulement.
- **Bonus de victoire au prorata** (proposition à dire à Frédéric) : `GAINS.orWin` et `GAINS.eclWin` × `n / total`. `payOut(el, u, boss, win, k, part)` gagne un 6e paramètre facultatif `part` (0 à 1, 1 par défaut) qui ne touche que ce bonus. Le butin de victoire (couronne, sceau, étoile) reste entier. Le 1er passage d'un niveau ne paie pas un invité (comme aujourd'hui : `m.invite`).
- L'écran de fin le dit (`tard`) : « Tu as rejoint à la vague 9 : **12 vagues jouées sur 20**, donc les gains de ces 12 vagues. » (jour : « Tu as rejoint au jour 4 : **6 jours joués sur 9**, donc les gains de ces 6 jours. »)

## 4. Les stats (chaque jeu les compte)
- Communes : `tues` (ennemis tués par ce joueur), `duree` (s), `morts` (combien de fois ce joueur est tombé : **ajouter le compteur s'il n'existe pas**).
- L'Île : « vagues tenues » (`x / 20` ou `x / 10`), « défenses posées », « or de partie dépensé ». Dernier Toit : « jour atteint », « fuyards », « argent dépensé dans l'immeuble » (ou « chutes » si l'argent n'est pas suivi).
- **À plusieurs** : chaque joueur envoie ses stats de fin aux autres par le multi (champ facultatif, ignoré par une version d'avant ; un joueur qui n'a rien envoyé a des « — »). La fin attend au plus ~3 s les stats des autres, puis se met à jour si elles arrivent ensuite.
- L'argent de partie n'apparaît que dans les stats ; les gains, c'est le lobby.

## 5. Les boutons par jeu
- **L'Île des Cinq** : **« Retour au lobby » seul**, en victoire comme en défaite (plus de « Rejouer » ; « Retour sur l'île » devient « Retour au lobby »). Il fait ce que fait aujourd'hui « Retour sur l'île ».
- **Dernier Toit** : **« Repartir plus fort · jour N »** (principal, doré ; ce que fait aujourd'hui le bouton qui repart au jour N) + **« Retour au lobby »** ; jour 10 tenu (niveau fini) : « Retour au lobby » seul. **« Améliorer l'immeuble »** (`eTree`, `openTree('end')`) reste, comme bouton propre au jeu (petit, à côté).
- Page seule (hors lobby) : chaque jeu met ce qui a du sens (« Rejouer » / « Menu »), sans « Retour au lobby ».

## 6. Le reste du squelette
- **`atelier/commun/pont.js`, variable `PONT`** (partie FIN) : ce qui est vraiment pareil dans les deux jeux, **côté jeu**, pour parler au lobby sans changer les messages : `PONT.dire(rappel, donnees)` (appel protégé : jamais d'erreur qui remonte), `PONT.uneFois(cle)` (vrai la première fois par partie : « fin » une seule fois), `PONT.element(v, cleHeros)` (lit un élément : une clé connue, `'neutre'`, sinon la clé du héros), `PONT.reglages(o)` (lit les deux formes reçues : `{ snd, aj, cam }` ou `{ son, sautAuto, camera }` → `{ son, sautAuto, camera }`), `PONT.joue(debut, fin, total)` (fabrique `joue`). Copies : `jeux/ile/src/interface/pont.js`, `jeux/dt/interface/pont.js`. Chaque jeu s'en sert là où c'est sûr ; ce qui reste propre au jeu est dit dans `SQUELETTE.md`.
- **Lobby** : ce que `lobby/ile.js` et `lobby/toit.js` font en double (issue de secours au bout de 12 s, paie et lignes de gains, caisse du crew, réception des réglages, pause du lobby pendant la partie) passe dans **un fichier commun `src/lobby/mini-jeu.js`** (préfixe `mj`), sans changer ce que voit le joueur. Ce qui ne se met pas en commun sans risque reste, et est dit.
- **Multi** : ce qui est identique dans `jeux/ile/src/interface/multi.js` et `jeux/dt/interface/multi.js` ; le format réseau ne change pas. Si rien n'est assez identique pour être mis en commun sans risque, le dire (`SQUELETTE.md`).
- **Outils de test**, dans chaque jeu : mode dev (débloqué au lobby), vol libre (deux appuis sur Saut), faux coéquipier « Léa » (menu DEV). Vérifier ; ce qui manque, l'ajouter.
- **`atelier/commun/SQUELETTE.md`** (partie FIN) : les 9 morceaux (écran de jeu `ath.js`, déplacement `marche.js`, menu de la carte `carte-menu.js`, héros / armes / Neutre / éléments, menu du portail et chargement (commandés à part, `claude/prompt-portail.md`), écran de fin `fin.js`, branchement au lobby (`pont.js`, `mini-jeu.js`, messages), multi, outils de test) ; pour un nouveau mini-jeu : **ce qu'il recopie** (communs.sh), **ce qu'il branche** (options, messages, rappels), **ce qu'il écrit lui-même** (règles et but, carte, ennemis, monnaie de partie, 2-3 stats, rejouer ou non et ses boutons, 3 règles du « ? »). La règle de l'argent. `CONTRAT-MINI-JEU.md` y renvoie (une ligne en tête).
