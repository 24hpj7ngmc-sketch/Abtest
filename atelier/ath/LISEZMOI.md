# L'ATH commun : le même écran de jeu pour le lobby et tous les mini-jeux

Décision de Frédéric (30 nov. 2026) : un seul écran de jeu pour tout le monde, au lieu d'un ATH par jeu. Chaque jeu ne remplit que ses cases. **C'est l'ATH par défaut de tout nouveau jeu** (il remplace celui de L'Île des Cinq V1.2).

- L'original est `atelier/ath/ath.js` (une seule variable globale, `ATH`, et son CSS injecté par le fichier lui-même). **On ne le modifie jamais dans un jeu** : les copies (`jeux/ile/src/interface/ath.js`, `jeux/dt/interface/ath.js`) sont refaites par `atelier/outils/communs.sh`, qui les vérifie (`--verifie`, appelé par `atelier/tout.sh`). Si le module doit changer, on change l'original, on lance `communs.sh`, et on relance `node atelier/ath/test.js`.
- `atelier/ath/demo.html` est un faux jeu qui remplit toutes les cases (à ouvrir pour voir) ; `atelier/ath/test.js` le pilote avec de vrais gestes tactiles (iPhone 13 et Pixel 7, paysage et portrait).

## La disposition (écran de jeu, paysage, 844 × 390)

| Place | Ce qu'il y a | Qui le remplit |
|---|---|---|
| Haut gauche | mini-carte (la toucher ouvre la carte et les réglages du jeu), bouton DEV, dessous les alliés du multi (portrait, nom, vie) | le jeu dessine dans le canvas `ath.minicarte` |
| Haut centre | bandeau « objectif · stat · stat… », puis les alertes, puis la case des panneaux du jeu | `bandeau`, `alerte`, `zones.panneaux` |
| Haut droite | barre d'outils, dessous le sous-menu de l'outil en main, dessous les boutons du jeu | `outils`, `sousMenu`, `boutons` |
| Droite, vers le tiers de la hauteur | sélecteur d'armes horizontal (arme en main au centre, précédente à gauche, suivante à droite) | `armes` |
| Bas gauche | joystick | rien (lire `ath.joy`) |
| Bas centre | barre de vie | `vie` |
| Bas droite | coin de commandes : Tir / Saut, l'arc Sneak · Compétence · Ultime · bouton en plus, bouton libre | `pad`, `sur` |
| Centre | viseur (`ath.el.viseur`), étiquette d'action sous le viseur, toast, gros message | `etiquette`, `toast`, `gros` |

Il n'y a plus de barre du bas ni de bouton « Viser ». Les panneaux propres à un jeu (entre deux vagues, arbres de compétences, fin de partie…) restent au jeu : on les range dans `ath.zones.panneaux` (sous les alertes, rien ne les recouvre) ou on les pose en plein écran comme avant.

## Démarrer

```js
const ath = ATH.creer(document.getElementById('stage'), {
  surface: canvas,                 // la vue 3D : les doigts qui n'y touchent aucune case la tournent (et le pouce gauche y fait le joystick)
  actif: () => enPartie,           // faux : le module ignore les doigts
  cede: () => vueDuCiel,           // vrai : le module laisse la surface au jeu (ex. une vue du ciel qu'on déplace au doigt)
  peutViser: () => enPartie && !menuOuvert && !aTerre,   // la visée est permise ?
  extra: { id: 'bRenf', nom: 'Renfort' },                // un bouton de plus sur l'arc (facultatif)
  noms: { sneak: 'Sneak', comp: 'Compétence', ult: 'Ultime' },   // les mots du coin (facultatif)
  sur: { /* ce que le jeu fait des commandes, voir plus bas */ }
});
```

À faire une fois, au chargement de la page : appeler `ATH.fit(scene)` au démarrage et à chaque `resize` / `orientationchange`. Elle pose les classes `rot` (téléphone tenu droit : la scène est tournée d'un quart de tour) et `sm` (moins de 800 px de large) sur `<html>` ; le module en a besoin pour que les gestes restent justes. La scène (`#stage`) doit avoir le CSS de rotation de `demo.html` (`.rot #stage { … rotate(90deg) … }`).

Le module crée son écran dans `racine` (au-dessus de ce qui y est déjà ; pour passer sous vos propres panneaux, `racine.insertBefore(ath.racine, votrePanneau)`). Il lit les variables CSS `--fg --panel --line --mute --gold --danger --bois --display --body` du jeu si elles existent, et les marges d'encoche `--enc-haut --enc-bas --enc-gauche --enc-droite` du lobby.

## Ce que le jeu lit (à chaque image)

- `ath.joy.f` (avant, de −1 à 1), `ath.joy.r` (droite). `ath.joy.full` est à vous : le temps passé à fond vers l'avant, pour le sprint. `ath.joyEtat(sprint)` allume le contour doré.
- `ath.tir` : le doigt est sur Tir. `ath.visee` : la visée est active. `ath.main` : `'arme'` ou `'outil'`.
- Appelez `ath.tic()` à chaque image (il referme une lunette qui n'a pas servi).

## Ce que le jeu reçoit (`options.sur`)

Tout est facultatif.

| Appel | Quand |
|---|---|
| `camera(dx, dy, visee)` | un doigt tourne la caméra : déplacement en pixels, à vous d'appliquer votre sensibilité (plus fine si `visee`) |
| `tir(bas, info)` | Tir appuyé (`bas` vrai) puis relâché. `info = { main, relache, visee }` : `relache` vrai quand l'arme en main est à lunette et que le doigt se lève (le coup part maintenant) ; `visee` : la visée était active |
| `saut(bas)`, `accroupi(bas)` | Saut et Sneak (appui et relâche) |
| `comp()`, `ult()`, `extra()`, `libre()` | les petits boutons, **après leurs deux appuis rapprochés** (le module compte) |
| `arme(id)`, `outil(id)` | le joueur choisit une arme / un outil (`outil(null)` : il remet l'arme). Le module a déjà changé son écran ; alignez ensuite votre état |
| `minicarte()`, `dev()` | toucher la mini-carte, le bouton DEV |
| `verrou(id)` | outil verrouillé touché (son message est déjà affiché) |
| `visee(v)` | la visée s'allume / s'éteint (pour zoomer, ouvrir la lunette…) |

## Ce que le jeu écrit

- `ath.bandeau('objectif', [{ nom: 'Ville', valeur: 150, couleur: '#ffcf5a' }, …])` : une ligne. Objectif vide : seulement les stats. Une valeur `undefined` ou `null` est sautée. Compact : 4 à 6 stats au plus.
- `ath.alerte('texte court', { niveau: 'rouge' | 'orange', duree: secondes, cle })` : sous le bandeau, 3 au plus ; la même `cle` remplace l'alerte au lieu de s'empiler ; elles partent seules.
- `ath.outils([{ id, nom, icone(g, l, h), verrou, msg, charge, reste }])` : la barre d'outils (vide : cachée). `icone` dessine sur un canevas de 48 px. `verrou` : grisé avec un cadenas, `msg` est montré au toucher. `charge` (facultatif, 0 à 1) : la part qui reste à recharger, un voile qui descend sur la case ; `reste` (facultatif) : un petit texte (« 12 s ») à la place du nom ; rappeler la liste à chaque image. `ath.enMain(id | null)` dit quel outil est en main (`null` : l'arme). **Toucher l'outil déjà en main remet l'arme.**
- `ath.sousMenu([{ id, nom, valeur, actif, style }], choix)` : les puces de l'outil en main (type de défense, mode de la pelle…), `choix(id)` au toucher ; `valeur` (coût…) peut changer à chaque image. Liste vide : rien.
- `ath.boutons([{ id, nom, valeur, visible, actif, sur }])` : les boutons du jeu (« Améliorations », « Règles »…), petits, sous le sous-menu. `id` est l'id de la page ; on peut rappeler la liste à chaque image.
- `ath.armes([{ id, nom, sous, couleur, relache, charge, reste }], idEnMain)` : le sélecteur. `sous` : un petit mot (l'élément), `charge` (0 à 1) : la part qui reste à recharger (voile sur la case, comme pour les outils), `reste` : petit texte à la place de `sous`, `couleur` : sa couleur, `relache: true` : arme à lunette (le coup part au relâcher). Une seule arme : elle seule, pas de défilement ; aucune : caché. Glisser à gauche / à droite fait défiler, toucher la précédente / la suivante la prend. Avec un outil en main l'arme du centre est pâlie et la toucher la remet en main. Il fait au plus ~210 × 70 px : partout ailleurs à droite, le doigt tourne la caméra.
- `ath.pad(nom, { texte, sous, visible, go, poor, idle, cd, rdy, on })` avec `nom` parmi `tir saut libre sneak comp ult extra`. `go`/`poor`/`idle` colorent Tir, `cd` pâlit (recharge), `rdy` fait pulser l'Ultime, `on` allume. Ex. : `ath.pad('comp', { cd: true, sous: '8 s' })`. `ath.accroupiOn(oui)` allume Sneak.
- `ath.vie(hp, max)`, `ath.allies([{ id, nom, hp, max, couleur, image }])` (vide ou absent : caché ; sans `image`, un rond de la couleur avec l'initiale), `ath.dev(visible, null)`.
- `ath.etiquette('texte', refus)` : la ligne sous le viseur (orange si `refus`). `ath.toast('texte')`, `ath.gros('texte')` (gros message au centre ; vide : l'enlève).
- `ath.zones.panneaux`, `ath.zones.gauche` (sous les alliés), `ath.zones.droite` (sous les boutons du jeu) : des conteneurs où ranger vos propres panneaux.
- `ath.mode('ciel')` ou `ath.mode('jeu')` : en mode `ciel`, joystick, coin, sélecteur, barre d'outils, vie et viseur sont cachés (il reste mini-carte, bandeau, alertes, panneaux). `ath.cacher('outils' | 'armes', oui)` cache une case. `ath.raz()` : plus aucun doigt posé (changement d'écran).

## La visée (pour tous les jeux)

Plus de bouton « Viser ». On appuie sur Tir et on **glisse le doigt hors du coin de commandes** (au-delà de l'arc, plus 10 px) : `ath.visee` passe à vrai. On revient dans le coin (12 px d'hystérésis) : elle s'enlève. On lâche : elle s'enlève aussi. Pendant la visée le doigt dehors tourne la caméra (`camera(dx, dy, true)`) et `ath.tir` reste vrai (une arme automatique continue de tirer). Seulement avec une arme en main : avec un outil, le doigt posé sur Tir tourne simplement la caméra.

**Arme à lunette** (`relache: true`) : tenir Tir n'ouvre rien ; le coup part au relâcher (`tir(false, { relache: true, visee })`). Si la visée est active au relâcher, la visée reste le temps du coup : le jeu tire, puis appelle `ath.finVisee()` (sinon le module referme tout seul après 0,9 s). Le jeu garde ses règles : zoom (selon `ath.visee`), lunette plein écran, cadence.

## Pièges

- Le bandeau (haut centre) s'arrête avant le bloc de droite : le module mesure sa vraie largeur (variable CSS `--ath-hd`), quel que soit le nombre d'outils.
- Écran tourné : les gestes sont déjà lus dans le repère du jeu (`rot`). Ne lisez jamais `clientX` vous-même sur la scène ; `ath.coin()` rend le coin de commandes `{ x, y, ray }` dans ce repère.
- Les petits boutons sont ~19 % plus gros qu'avant et disposés sur un arc de 172 px de rayon ; en classe `sm` tout le coin est à l'échelle 0,88.
- Ids de la page créés par le module : `mini joy knob hp hpF cross wheelL toast downV pads padMain bFire bJump bFree bSneak bAb bUlt` (+ l'id de `extra`), `band outils sous btns armes`. Ne les réutilisez pas.
- Le clavier et la souris d'ordinateur (DEV) restent au jeu ; la souris marche comme un doigt (événements `pointer*`).
- Chaque jeu tourne dans sa propre iframe : un seul `ATH` par page.
