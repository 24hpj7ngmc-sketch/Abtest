# L'ATH commun : le même écran de jeu pour le lobby et tous les mini-jeux

Décision de Frédéric (30 nov. 2026) : un seul écran de jeu pour tout le monde, au lieu d'un ATH par jeu. Chaque jeu ne remplit que ses cases. **C'est l'ATH par défaut de tout nouveau jeu** (il remplace celui de L'Île des Cinq V1.2).

- L'original est `atelier/ath/ath.js` (une seule variable globale, `ATH`, et son CSS injecté par le fichier lui-même). **On ne le modifie jamais dans un jeu** : les copies (`jeux/ile/src/interface/ath.js`, `jeux/dt/interface/ath.js`) sont refaites par `atelier/outils/communs.sh`, qui les vérifie (`--verifie`, appelé par `atelier/tout.sh`). Si le module doit changer, on change l'original, on lance `communs.sh`, et on relance `node atelier/ath/test.js`.
- `atelier/ath/demo.html` est un faux jeu qui remplit toutes les cases (à ouvrir pour voir) ; `atelier/ath/test.js` le pilote avec de vrais gestes tactiles (iPhone 13 et Pixel 7, paysage et portrait).

## La disposition (écran de jeu, paysage, 844 × 390)

| Place | Ce qu'il y a | Qui le remplit |
|---|---|---|
| Haut gauche | mini-carte (la toucher ouvre la carte et les réglages du jeu), dessous le bouton DEV, dessous les alliés du multi (portrait, nom, vie) | le jeu dessine dans le canvas `ath.minicarte` (aide : `ATH.dessineJoueurs`) |
| Haut centre | bandeau « objectif · stat · stat… », puis les alertes, puis la case des panneaux du jeu | `bandeau`, `alerte`, `zones.panneaux` |
| Haut droite, de haut en bas (V15.4) | barre d'outils ; **sélecteur d'armes** horizontal juste dessous (arme en main au centre, précédente à gauche, suivante à droite) avec **le bouton Ping collé à son bout droit** (même hauteur ; sa roue s'ouvre de là vers la gauche et le bas) ; puis le sous-menu de l'outil en main et les boutons du jeu | `outils`, `armes`, `sousMenu`, `boutons` |
| Bas gauche | joystick | rien (lire `ath.joy`) |
| Bas centre | barre de vie | `vie` |
| Bas droite | coin de commandes : Viser (ou Frapper, ou Action) / Saut, l'arc Sneak · Compétence · Ultime · bouton en plus, bouton libre | `pad`, `sur` |
| Centre | viseur (`ath.el.viseur`), étiquette d'action sous le viseur, toast, gros message | `etiquette`, `toast`, `gros` |

Il n'y a plus de barre du bas (le bouton « Viser » du coin, depuis la V15.5, remplace Tir). Les panneaux propres à un jeu (entre deux vagues, arbres de compétences, fin de partie…) restent au jeu : on les range dans `ath.zones.panneaux` (sous les alertes, rien ne les recouvre) ou on les pose en plein écran comme avant.

## Démarrer

```js
const ath = ATH.creer(document.getElementById('stage'), {
  surface: canvas,                 // la vue 3D : les doigts qui n'y touchent aucune case la tournent (et le pouce gauche y fait le joystick)
  actif: () => enPartie,           // faux : le module ignore les doigts
  cede: () => vueDuCiel,           // vrai : le module laisse la surface au jeu (ex. une vue du ciel qu'on déplace au doigt)
  peutViser: () => enPartie && !menuOuvert && !aTerre,   // la visée est permise ?
  extra: { id: 'bRenf', nom: 'Renfort' },                // un bouton de plus sur l'arc (facultatif)
  noms: { sneak: 'Sneak', comp: 'Compétence', ult: 'Ultime' },   // les mots du coin (facultatif)
  couleur: '#aae1eb',              // la couleur du jeu : le bord des annonces sans marque ni niveau (facultatif ; sans elle, le trait gris)
  sur: { /* ce que le jeu fait des commandes, voir plus bas */ }
});
```

À faire une fois, au chargement de la page : appeler `ATH.fit(scene)` au démarrage et à chaque `resize` / `orientationchange`. Elle pose les classes `rot` (téléphone tenu droit : la scène est tournée d'un quart de tour) et `sm` (moins de 800 px de large) sur `<html>` ; le module en a besoin pour que les gestes restent justes. La scène (`#stage`) doit avoir le CSS de rotation de `demo.html` (`.rot #stage { … rotate(90deg) … }`).

Le module crée son écran dans `racine` (au-dessus de ce qui y est déjà ; pour passer sous vos propres panneaux, `racine.insertBefore(ath.racine, votrePanneau)`). Il lit les variables CSS `--fg --panel --line --mute --gold --danger --bois --display --body` du jeu si elles existent, et les marges d'encoche `--enc-haut --enc-bas --enc-gauche --enc-droite` du lobby.

## Ce que le jeu lit (à chaque image)

- `ath.joy.f` (avant, de −1 à 1), `ath.joy.r` (droite). `ath.joy.full` est à vous : le temps passé à fond vers l'avant, pour le sprint. `ath.joyEtat(sprint)` allume le contour doré.
- `ath.tir` : le doigt est sur le bouton du coin (Viser, Frapper ou Action). `ath.visee` : la visée est active (doigt gardé sur Viser). `ath.main` : `'arme'` ou `'outil'`.
- Appelez `ath.tic()` à chaque image (il referme une lunette qui n'a pas servi).

## Ce que le jeu reçoit (`options.sur`)

Tout est facultatif.

| Appel | Quand |
|---|---|
| `camera(dx, dy, visee)` | un doigt tourne la caméra : déplacement en pixels, à vous d'appliquer votre sensibilité (plus fine si `visee`, c'est-à-dire le doigt gardé sur Viser) |
| `tir(bas, info)` | **V15.5 : seulement pour une arme qui ne vise pas (mêlée, `vise: false`) et pour un outil** : appui (`bas` vrai) puis relâche ; **et pour l'arme à lunette au relâcher** : `tir(false, { relache: true, visee })`. Une arme qui vise n'appelle plus `tir` à l'appui ni au relâcher (sauf lunette). `info = { main, relache, visee, vise }` |
| `saut(bas)`, `accroupi(bas)` | Saut et Sneak (appui et relâche) |
| `comp()`, `ult()`, `extra()`, `libre()` | les petits boutons, **après leurs deux appuis rapprochés** (le module compte) |
| `arme(id)`, `outil(id)` | le joueur choisit une arme / un outil (`outil(null)` : il remet l'arme). Le module a déjà changé son écran ; alignez ensuite votre état |
| `minicarte()`, `dev()` | toucher la mini-carte, le bouton DEV |
| `verrou(id)` | outil verrouillé touché (son message est déjà affiché) |
| `visee(v)` | la visée s'allume / s'éteint (pour zoomer, ouvrir la lunette…) |

## Ce que le jeu écrit

- `ath.bandeau('objectif', [{ nom: 'Ville', valeur: 150, couleur: '#ffcf5a' }, …])` : une ligne. Objectif vide : seulement les stats. Une valeur `undefined` ou `null` est sautée. Compact : 4 à 6 stats au plus.
- `ath.encart('titre', [{ nom: 'Évolution', valeur: '6 / 6' }, …])` (V16.6) : un petit encart **à droite de la mini-carte**, en haut (un titre, puis une ligne « nom … valeur » par stat ; valeur `undefined` / `null` sautée) ; le bandeau commence alors après lui. `ath.encart(null)` le cache (caché par défaut). Le lobby y met les stats de l'île, publiques (sa capture du 1/12 : « Jaune : stats joueur ; Rouge : stats île, publiques pour tous ») ; les jeux ne s'en servent pas. Élément : `ath.el.encart` (`#encart`).
- **Annonces** (V17.0 (pastilles)) : `ath.alerte` et `ath.toast` donnent **la même pilule**, sous le bandeau (jamais au milieu), la même forme au lobby et dans les jeux : fond sombre, la marque à gauche s'il y en a une, un bord coloré. Au plus 3 à la fois (la plus vieille part), ≈ 4 s, petite entrée (glisse et fondu), sortie en fondu, **toucher une pilule la ferme** (ni caméra ni tir derrière : seules les pilules prennent les doigts). Texte long : 2 lignes au plus.
  - `ath.alerte('texte court', { niveau: 'rouge' | 'orange', duree: secondes, cle, marque })` : `niveau` colore le texte et le bord (danger / prudence) ; sans `niveau` ni `marque`, le bord est de la couleur du jeu (`couleur` de `ATH.creer`) ; la même `cle` (ou le même texte) remplace l'alerte au lieu de s'empiler.
  - `ath.toast('texte', { marque, duree, cle })` : la même pilule, sans niveau ; le même texte (ou la même `cle`) remplace. `#toast` (l'ancien message du milieu) **ne s'affiche plus jamais** mais reste dans la page, invisible (1 px, rogné), en `aria-live="polite"`, et reçoit le texte de chaque `toast` : les tests le lisent, un lecteur d'écran l'annonce.
  - `marque` : `'rec'` (✓ doré : à récupérer ou récupéré), `'up'` (↑ vert : améliorable ou amélioré), `'new'` (NEW bleu : nouveauté), les mêmes que `ATH.marque(sorte)` ; le bord prend la couleur de la marque (`ATH.MARQUES[sorte].bord`). Sans marque, le `textContent` de la pilule est le texte seul.
  - `ath.toast('texte', { action: { nom: 'Y aller ›', f } })` (absence, « Y aller ») : un petit bouton doré à droite dans la pilule ; le toucher lance `f` puis ferme la pilule (sauf si `f` rend `false`), toucher le reste la ferme sans lancer `f`. Le nom `'✕'` donne une simple croix. Même clé et même action : seul le texte change, le bouton reste en place. `ath.annonceVive(cle)` dit si une annonce de cette clé est encore à l'écran, `ath.annonceFerme(cle)` la ferme. Marque `'va'` (➜ doré) en plus des trois autres.
  - `ath.prolonge(secondes)` : la dernière annonce reste au moins ce temps (le lobby s'en sert pour les messages gardés plus de 4 s).
  - Les gros messages du milieu (`ath.gros`) ne sont pas des annonces : ils ne changent pas.
- `ath.outils([{ id, nom, icone(g, l, h), verrou, msg, charge, reste }])` : la barre d'outils (vide : cachée). `icone` dessine sur un canevas de 48 px. `verrou` : grisé avec un cadenas, `msg` est montré au toucher. `charge` (facultatif, 0 à 1) : la part qui reste à recharger, un voile qui descend sur la case ; `reste` (facultatif) : un petit texte (« 12 s ») à la place du nom ; rappeler la liste à chaque image. `ath.enMain(id | null)` dit quel outil est en main (`null` : l'arme). **Toucher l'outil déjà en main remet l'arme.**
- `ath.sousMenu([{ id, nom, valeur, actif, style }], choix)` : les puces de l'outil en main (type de défense, mode de la pelle…), `choix(id)` au toucher ; `valeur` (coût…) peut changer à chaque image. Liste vide : rien.
- `ath.boutons([{ id, nom, valeur, visible, actif, sur }])` : les boutons du jeu (« Améliorations », « Règles »…), petits, sous le sous-menu. `id` est l'id de la page ; on peut rappeler la liste à chaque image.
- `ath.armes([{ id, nom, sous, couleur, relache, charge, reste }], idEnMain)` : le sélecteur. `sous` : un petit mot (l'élément), `charge` (0 à 1) : la part qui reste à recharger (voile sur la case, comme pour les outils), `reste` : petit texte à la place de `sous`, `couleur` : sa couleur, `relache: true` : arme à lunette (le coup part au relâcher), `vise: false` : arme qui ne vise pas (mêlée, Masse : le bouton dit « Frapper » et appelle `tir(true)` au toucher). Une seule arme : elle seule, pas de défilement ; aucune : caché. Glisser à gauche / à droite fait défiler, toucher la précédente / la suivante la prend. Avec un outil en main l'arme du centre est pâlie et la toucher la remet en main. Il fait au plus ~210 × 70 px, sous la barre d’outils : partout ailleurs à droite, le doigt tourne la caméra.
- `ath.pad(nom, { texte, sous, visible, go, poor, idle, cd, rdy, on })` avec `nom` parmi `tir saut libre sneak comp ult extra`. `go`/`poor`/`idle` colorent Tir, `cd` pâlit (recharge), `rdy` fait pulser l'Ultime, `on` allume. Ex. : `ath.pad('comp', { cd: true, sous: '8 s' })`. `ath.accroupiOn(oui)` allume Sneak.
- `ath.vie(hp, max)`, `ath.allies([{ id, nom, hp, max, couleur, image }])` (vide ou absent : caché ; sans `image`, un rond de la couleur avec l'initiale), `ath.dev(visible, null)`.
- `ath.etiquette('texte', refus)` : la ligne sous le viseur (orange si `refus`). `ath.toast('texte', { marque })` (une annonce : voir plus haut), `ath.gros('texte')` (gros message au centre ; vide : l'enlève).
- `ath.zones.panneaux`, `ath.zones.gauche` (sous les alliés), `ath.zones.droite` (sous les boutons du jeu) : des conteneurs où ranger vos propres panneaux.
- `ath.mode('ciel')` ou `ath.mode('jeu')` : en mode `ciel`, joystick, coin, sélecteur, barre d'outils, vie et viseur sont cachés (il reste mini-carte, bandeau, alertes, panneaux). `ath.cacher('outils' | 'armes', oui)` cache une case. `ath.raz()` : plus aucun doigt posé (changement d'écran).

## Le multi agréable (V15.1) : pings, pseudos, joueurs sur la mini-carte

Trois aides communes, pour que tous les jeux fassent pareil. Rien ne s'affiche tant que le jeu n'a pas appelé `ath.multi(true)`, `ath.pseudos(…)` ou `ath.pings(…)`.

- `ath.multi(oui)` : montre ou cache le bouton Ping (à appeler à chaque image ou quand ça change ; **depuis V15.3 les jeux l’appellent vrai tout le temps, même seul** : le ping s’affiche alors chez soi seulement). `ATH.fauxCoeq(graine)` : le faux coéquipier du DEV (`pas`, `ping`), voir le code.
- **Le bouton Ping** (V15.4 : à droite du sélecteur d’armes, collé à son bout droit, en haut à droite) : **toucher = ping « Ici »** ; **garder le doigt 0,26 s ouvre une roue** de cinq cases (Danger en haut, puis Attaque, Repli, Aide, J'arrive) : glisser vers une case puis lâcher l'envoie ; revenir au centre (pastille pointillée) et lâcher annule. Le module appelle `sur.ping(type)` avec `type` parmi `ici`, `arrive`, `aide`, `danger`, `attaque`, `repli` (table `ATH.PINGS` : nom, couleur, tracé). **Au plus 3 pings par 4 s** (le 4e dit « Doucement avec les pings » et ne part pas). C'est au jeu de choisir le point du monde (rayon du viseur : le sol ou un mur touché ; rien touché : un point à ~40 m devant ; **Aide = ma position**), de l'envoyer aux autres et de s'ajouter le ping à soi-même (voir `ath.pings`).
- `ath.pings(liste)` **à chaque image** : `[{ id, auteur, nom, type, sx, sy, dist, derriere }]`. `id` : unique par ping (le module le reconnaît d'une image à l'autre) ; `auteur` : l'id du joueur (l'anti-spam à la réception compte 3 pings par 4 s et par auteur : le reste est ignoré) ; `sx, sy` : le point du monde projeté à l'écran **dans le repère du jeu** (celui de `ath.taille()`), `dist` en mètres, `derriere` vrai si le point est derrière la caméra (donnez alors la projection brute, en miroir : le module l'inverse). Le module montre l'icône colorée, « Nom · 42 m » dessous, **rabat le marqueur au bord de l'écran avec une flèche quand il est hors champ ou derrière**, ajoute une alerte « Fred : Danger » (rouge pour Danger, orange sinon), joue un petit son WebAudio, et efface le ping après ~6 s (il pâlit pendant la dernière seconde).
- `ath.pseudos(liste)` **à chaque image** : `[{ id, nom, couleur, sx, sy, dist, derriere }]`, un par **autre** joueur ; `sx, sy` juste au-dessus de sa tête. Étiquette à taille constante (nom + distance), **visible à travers les murs et à toute distance** ; hors champ ou derrière : rabattue au bord avec une flèche. Quand des étiquettes se recouvrent, les plus loin pâlissent. Liste vide : rien.
- `ATH.dessineJoueurs(ctx, joueurs, versCarte, pings, opt)` : à appeler en dessinant la mini-carte (et la grande carte), **après** le reste (les ennemis restent au jeu). `joueurs` : `[{ id, nom, couleur, x, y, cap, moi }]` où `(x, y)` est le point sur le plan de la carte (dans un monde en 3D : `x` et `z`) et `cap` le sens du regard **dans le repère du canevas** (0 : vers la droite, sens horaire ; dans le lobby : `-yaw - π/2`) ; `versCarte(x, y)` rend `{ x, y }` en pixels du repère de dessin (208 par défaut ; `opt.taille` pour un autre, `opt.echelle` : 0,6 pour la grande carte) ; `pings` : `[{ type, x, y }]`. Moi : grande flèche blanche (le regard) ; les autres : un rond à leur couleur avec leur initiale, contour sombre, et une pointe de regard ; **hors de la carte : collés au bord, plus pâles**. Couleur : celle du héros ; **si deux joueurs ont le même héros, une couleur par joueur** (le lobby le fait dans `lobJoueurs`, `src/lobby/multi.js` ; à recopier).
- `ath.taille()` : `{ w, h }`, l'écran du jeu dans son repère (pour projeter les points du monde).

### Le contrat du message de ping (entre les téléphones)

Le jeu, dans son cadre, ne voit pas le réseau : **le lobby fait le facteur** (voir `docs/CONTRAT-MINI-JEU.md`). Dans le lobby, le ping part dans **la présence** du joueur, en un champ court `pg`, qu'un téléphone plus ancien ignore sans erreur :

```
pg: { n: 7, t: 'danger', x: 12.3, y: 0.4, z: -40.1, io: '<id de l'île où je suis>' }
```

- `n` : entier qui monte à chaque ping de ce joueur (avec l'id du joueur, il identifie le ping : le même `n` n'est jamais montré deux fois) ; `t` : un des six types ; `x, y, z` : le point du monde, en mètres, une décimale (le monde du jeu où l'on est : lobby, Île, Toit) ; `io` : l'île du lobby (comme `lp`) pour ne montrer que les pings de ceux qui sont sur la même île.
- Le ping reste dans la présence **7 s**, puis l'émetteur met `pg: null`. Un seul ping à la fois par joueur (le dernier remplace l'autre ; avec la limite de 3 par 4 s c'est suffisant).
- À la réception : **rien n'est de confiance** : `n` entier, `t` connu dans `ATH.PINGS`, `x, y, z` nombres finis de moins de 2000 en valeur absolue, nom nettoyé (`nmClean`) ; au plus 12 pings gardés. Le nom de l'auteur est celui de sa présence (`nm`, sinon le nom de son héros).
- Un jeu branché sur le facteur (`Jeu.pairs`) recevra les pings de la même façon dans une phase suivante : le champ `pg` est celui de la présence, le lobby le projette ou le passe au jeu (à décider en phase 2 : voir la note de fin de `NOTES.md`).

## La visée (pour tous les jeux, V15.5)

Le bouton du coin dit **« Viser »** quand l'arme en main se vise (**« Frapper »** pour une arme qui ne vise pas : `vise: false` dans `ath.armes`, la Masse ; **« Action »** avec un outil en main : le texte donné par `ath.pad('tir', { texte })`). **Appuyer = la visée commence tout de suite** (`ath.visee` vrai, `sur.visee(true)`, le jeu zoome) ; **garder le doigt et le faire glisser fait tourner la caméra** (`camera(dx, dy, true)`, sensibilité de visée fine), y compris sans sortir du coin ; **lâcher = fin de la visée** (`sur.visee(false)`). Plus de geste « glisser hors du coin », plus de marge ni d'hystérésis.

**Tir auto en visant** : c'est le jeu qui sait ce qu'est une cible : pendant `ath.visee`, il tire à sa cadence tant que le viseur est sur une cible (avec l'aide à la visée) et s'arrête dès qu'il n'y est plus. **Arme à lunette** (`relache: true`) : pas de tir auto ; le coup part au relâcher (`tir(false, { relache: true, visee })`), puis le jeu appelle `ath.finVisee()` (sinon le module referme tout seul après 0,9 s). Avec un outil en main, ou une arme de mêlée, le doigt sur le bouton tourne la caméra normalement et `tir(true)` part à l'appui.

## Le retour de touche (V17.1, contrat `docs/TOUCHE-CONTRAT.md`)

Le même retour dans tous les jeux quand **le joueur** touche un ennemi (pas les coups des coéquipiers). Le jeu appelle, **une fois par tir qui touche** (pour une pompe : une fois par tir, pas par plomb) :
- `ath.touche({ tue, tete, crit, fort })` : le X blanc autour du viseur (≈ 0,15 s) et un petit clic ; `tue: true` (le tir a fait tomber au moins un ennemi) : X rouge, plus grand, son plus sec.
- `ath.degats(sx, sy, n, { cle, sorte, crit })` : le chiffre `n` au point `(sx, sy)` du repère de `ath.taille()` (le même que les pings : projeter le sommet de l'ennemi par la caméra du jeu ; rien s'il est derrière la caméra). `cle` = l'identifiant de l'ennemi : les coups à moins de 0,25 s sur la même `cle` s'additionnent dans un seul chiffre. `sorte` : `'normal'` (blanc), `'fort'` (jaune : l'élément bat celui de l'ennemi), `'tete'` (orange, l'emporte sur `'fort'`) ; `crit` : critique au hasard (plus gros, avec « ! »).
- l'option **`son`** de `ATH.creer` : une fonction qui rend vrai si le son est allumé (`son: () => save.snd !== false` au lobby) ; sans elle, aucun son. `ath.son(f)` la change en route.

La **zone de tête** est au jeu : un tir (pas la mêlée) dont le point d'impact est dans le haut de l'ennemi fait × 1,5 (× 2 au sniper : `TETE_MULT`, `TETE_SNIPER`), multiplié avec le reste. Un jeu dont l'aide à la visée ramène le tir vers le milieu du corps doit la laisser de côté quand le regard touche déjà la cible, sinon la tête est impossible à viser. Test de référence : `tests/runtouche.js` (lobby), `node ath/test.js` (le module).

## Les effets d'une partie (contrat `docs/EFFETS-CONTRAT.md`, module `commun/effets.js`)

Le module `EFFETS` s'en sert tout seul (le jeu lui passe son `ath`) ; un jeu n'a pas à les appeler lui-même.
- `ath.effetChoix(c | null)` : le choix d'un effet, **3 cartes sous le bandeau** (dans la case du haut centre, entre le bandeau et les alertes, de la mini-carte jusqu'au bloc de droite sans passer dessous : `--ath-ch`), **sans pause** ; `c = { titre, sous, file ('1 / 3'), reste, total, cartes: [{ k, ic, nom, d, rar, couleur, pied, neuf }], choisir(i) }`. Toucher une carte appelle `choisir(i)` (ni caméra ni tir derrière). Rien au milieu de l'écran.
- `ath.effetChrono(reste, total)` : la barre et les secondes du choix ouvert.
- `ath.build(liste, neuf)` : la rangée du build **juste au-dessus de la vie** : `[{ k, ic, couleur, n }]` dans l'ordre d'importance ; les 10 premiers puis « +N » ; « ×N » en pastille blanche ; `neuf` = la clé qui brille un instant. Elle se resserre en `.sm` (667 × 375).
- `ath.toast(texte, { effet: { ic, couleur } })` : l'annonce d'un effet pris, l'icône ronde à gauche et le bord de la couleur de sa rareté.

## Pièges

- Le bandeau (haut centre) s'arrête avant le bloc de droite : le module mesure sa vraie largeur (variable CSS `--ath-hd`), quel que soit le nombre d'outils.
- Écran tourné : les gestes sont déjà lus dans le repère du jeu (`rot`). Ne lisez jamais `clientX` vous-même sur la scène ; `ath.coin()` rend le coin de commandes `{ x, y, ray }` dans ce repère.
- Les petits boutons sont ~19 % plus gros qu'avant et disposés sur un arc de 172 px de rayon ; en classe `sm` tout le coin est à l'échelle 0,88.
- Ids de la page créés par le module : `mini joy knob hp hpF cross wheelL toast downV pads padMain bFire bJump bFree bSneak bAb bUlt bPing bDev` (+ l'id de `extra`), `band outils sous btns armes`. Ne les réutilisez pas.
- Le clavier et la souris d'ordinateur (DEV) restent au jeu ; la souris marche comme un doigt (événements `pointer*`).
- Chaque jeu tourne dans sa propre iframe : un seul `ATH` par page.
