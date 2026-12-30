# Le déplacement commun (`marche.js`, variable `MARCHE`)

Décision de Frédéric (V15.1) : « le système de marche / déplacement / saut doit être identique partout », avec **le lobby pour modèle**. Les extras propres à un jeu (grappin, tyrolienne, escalade du toit, échelles) restent au jeu.

- L'original est `atelier/commun/marche.js`. **On ne le modifie jamais dans un jeu** : les copies (`jeux/ile/src/interface/marche.js`, `jeux/dt/interface/marche.js`) sont refaites par `atelier/outils/communs.sh`. Le lobby lit l'original (`src/ORDRE`).
- Le module est **pur** : il ne sait rien du monde, ne garde rien. Chaque jeu garde ses collisions et lui passe ce qu'il faut. Les valeurs sont dans `MARCHE.C` (à lire, pas à recopier).

## Les effets d'une partie (`commun/effets.js`, `EFFETS`, contrat `docs/EFFETS-CONTRAT.md`)
Le build façon roguelite des mini-jeux (commande `claude/prompt-effets.md`) : le catalogue commun (19 effets, 4 raretés), le tirage des 3 cartes, la file des choix (« 1 / 3 »), le chrono de 8 s, les totaux (les simples s'empilent sans limite à 90 % de la précédente, les spéciaux ont une limite), le build, le détail de la page « Partie » (`CARTEMENU` : ligne `{ effets: E.page(droite) }`), les stats de fin (`FIN` : `stats.effets`). Pur (ni DOM au chargement, ni réseau) : chaque jeu ajoute ses effets propres, les branche sur ses règles, fait tomber les orbes et transporte les choix en multi. Copié par `outils/communs.sh` (`interface/effets.js` des deux jeux). Test : `node atelier/commun/test-effets.js`.

## Ce qu'il contient

| Appel | Rôle |
|---|---|
| `MARCHE.C` | marche 9, sprint 14,5, accroupi 4 (m/s) ; vol libre ×2,2 ; gravité 22 ; saut 9,2 (× √(1 + hJump)) ; marche franchie en marchant 0,3 m ; saut auto jusqu'à 1,65 m ; sprint = joystick à plus de 0,96 et plus de 0,5 vers l'avant pendant 0,3 s ; œil 1,7 / 1,1 (accroupi). **Pas d'élan** : la vitesse suit le joystick d'un coup. |
| `MARCHE.sprint(joy, dt, accroupi)` | à appeler à chaque image avec `ath.joy` : tient `joy.full` à jour, rend vrai si l'on sprinte |
| `MARCHE.vitesse({ sprint, accroupi, vol, bonus: {hSpd, hSprint}, multSprint, mult })` | la vitesse voulue en m/s (`multSprint` : le facteur de sprint d'un héros, ex. Volt ; `mult` : un facteur de plus, ex. le mode dev) |
| `MARCHE.voulu(yaw, f, r, v)` | `{ x, z }` : le déplacement voulu dans le monde, en m/s (à multiplier par `dt`) |
| `MARCHE.vertical({ y, vy }, sol, dt, saut, hJump)` | un pas vertical (saut s'il est demandé et que l'on est au sol, gravité, pose) : `{ y, vy, saute, auSol }` |
| `MARCHE.oeil(actuelle, accroupi, dt)` | la hauteur de l'œil, qui descend et remonte doucement |
| `MARCHE.sautAuto({ actif, accroupi, vol, auSol, mag, haut })` | vrai s'il faut sauter tout seul : `haut(d)` rend de combien le sol est plus haut que sous nos pieds à `d` mètres devant, dans le sens de la marche (le module regarde à 1 m et à 1,9 m) |

## Comment un jeu le branche (à chaque image, au pas du joueur)

```js
const snk = accroupi && !vol;
const spr = MARCHE.sprint(ath.joy, dt, snk);
const v = MARCHE.vitesse({ sprint: spr, accroupi: snk, vol, bonus: heroMods, multSprint: voltOuPas });
const d = MARCHE.voulu(yaw, ath.joy.f, ath.joy.r, v);
// ... le jeu avance de d.x * dt, d.z * dt avec SES collisions (murs, glissement) ...
const auto = MARCHE.sautAuto({
  actif: opts.sautAuto,                    // le réglage du lobby (contrat : opts.sautAuto) ; l'Île le garde aussi dans ses réglages
  accroupi: snk, vol, auSol, mag: Math.hypot(ath.joy.f, ath.joy.r),
  haut: dist => solA(x + dirX * dist, z + dirZ * dist) - solIci   // la hauteur du sol (ou du dessus d'un mur) devant, moins celle d'ici
});
const w = MARCHE.vertical({ y, vy }, solIci, dt, sautDemande || auto, heroMods.hJump);
y = w.y; vy = w.vy;
eye = MARCHE.oeil(eye, snk, dt);
```

- Les marches de moins de `C.marcheH` se montent en marchant : c'est au jeu de ne pas les traiter comme un mur.
- Au lobby, le sol suit la marche d'un seul pas (rien ne bloque vers le haut) : le saut auto n'y fait qu'un petit saut avant une marche ou un talus raide ; **c'est dans les jeux, où un bloc arrête, qu'il sert**.
- Ce que les phases suivantes doivent aligner (aujourd'hui différent du lobby) : Dernier Toit marche à 2,1 / 4,3 / 7,2 m/s, gravité 15, saut 5,4, avec un élan (`follow`) et un coup d'accélération au départ du sprint ; L'Île des Cinq a déjà les mêmes chiffres que le lobby (marche 9, sprint 14,5, accroupi 4, gravité 22, saut 9,2) et son propre saut auto (`save.aj`, bloc de 1,6 m) : à remplacer par `MARCHE.sautAuto`. L'échelle de Dernier Toit étant plus petite (un toit), voir avec Frédéric si ses distances suivent.

# Le menu de la grande carte (`carte-menu.js`, variable `CARTEMENU`)

Décision de Frédéric (1er déc. 2026) : « un onglet Paramètres dans la mini-carte, à gauche, qui regroupe tous les paramètres généraux » ; « un onglet paramètre supplémentaire pour chaque zone (lobby / mini-jeux) pour leurs réglages indépendants et spécifiques » ; l'onglet Multi (en partie : les joueurs de la partie) ; le mode dev disparaît du menu (le bouton DEV sous la mini-carte suffit).

- L'original est `atelier/commun/carte-menu.js` (son CSS est injecté par le fichier). Copies : `jeux/ile/src/interface/carte-menu.js`, `jeux/dt/interface/carte-menu.js`, refaites par `outils/communs.sh`. Le lobby lit l'original (`src/ORDRE`).
- **Présentation « comme avant »** (son choix, 1/12, après avoir vu une barre d'onglets) : l'accueil du menu est le titre, sa petite ligne, puis **trois grosses lignes** `param` « Paramètres › » · `zone` « Lobby › » ou « Partie › » · `multi` « Multi › » (à droite : `resume`, ex. l'état du salon), puis la case du bas : **« Quitter | Reprendre »** dans les jeux (sa capture du 1/12 : Quitter à gauche, Reprendre à droite ; `o.quitter = { fait }` ; deux appuis : le premier affiche « Confirmer » 4 s), « Reprendre » seul au lobby (rien à quitter). Toucher une ligne ouvre **sa page** : « ‹ Retour » et « Reprendre » en haut, le titre, les lignes. La carte s'ouvre toujours sur l'accueil (`actif: ''`).
- **Le doigt qui ouvre la carte** (touche sur la mini-carte) ne doit pas toucher la ligne qui apparaît dessous : un vrai clic ne compte que si le dernier `pointerdown` de la page a eu lieu dans un menu de carte (`.cm`), retenu au moment de l'appui (un menu redessiné entre l'appui et le clic ne le perd pas) ; les `.click()` des tests passent.
- **Paramètres = `CARTEMENU.generaux({ son, musique, sautAuto, camera })`** (île vivante : `musique` facultatif, la ligne « Musique : oui / non » juste sous le Son ; un jeu ne la donne que dans le cadre du lobby, qui joue la musique ; une page de 6 lignes ou plus se resserre pour tenir sans défiler) (chaque clé : `[lire, écrire]`) : Son, Saut auto, Caméra, toujours les mêmes lignes ; Le numéro de version (`version: { texte, secret }` : 5 touches en 4 s appellent `secret()`, aucun message) est **toujours visible en haut à droite de la grande carte** (bouton `#mapVer.cm-ver`, créé dans le parent du menu, `#mapV`), sur l'accueil comme sur les pages : il était en bas de la page Paramètres et Frédéric ne le trouvait plus (« comment je fais pour on/off le mode dev ? », 1/12). Un nouveau réglage général s'ajoute ici, une fois, et chaque jeu fournit sa paire lire / écrire.
- **Caméra** : `CARTEMENU.CAMERA` = lente 0,7 · normale 1 · rapide 1,35 · très rapide 1,7 (multiplie la vitesse au doigt) ; `CARTEMENU.camera(v)` rend une valeur connue (1 sinon). Lobby `save.cam`, L'Île `save.cam`, Dernier Toit `save.sens`.
- **Le lobby garde les réglages généraux** et les donne aux jeux : L'Île `reglages: { snd, aj, cam }` (elle les renvoie par `reglages`) ; Dernier Toit `opts.son`, `opts.sautAuto`, `opts.camera` (il les renvoie par le rappel `reglages(m)`, message `{ dt: 'reglages', son, sautAuto, camera }`).
- `CARTEMENU.dessiner(el, { titre, sous, onglets: [{ id, nom, resume, lignes, pastille }], actif, choisir(id), fermer(), apres(ligne), version })` (`choisir('')` = retour à l'accueil). Une ligne : `{ id, nom, val, fait, classe }` (bouton ; `id` = `data-a` pour les tests ; `fait()` qui rend `false` ne redessine pas), `{ texte, boutons: [lignes] }`, `{ note }`, `{ joueur: { nom, couleur, info, moi } }` (`CARTEMENU.joueurs(liste, note)`).
- Tests : `atelier/tests/runcartemenu.js` (vrais touchers, iPhone 13), `jeux/ile/tests/runcartemenu.js`, `jeux/dt/tests/cartemenu.js`. Dans un test : ouvrir une page = `#mapOpt [data-onglet=param|zone|multi]` (depuis l'accueil), revenir = `#mapOpt [data-a=retour]`, fermer = `[data-a=close]` ; la page ouverte = `#mapOpt .cm-corps[data-onglet-ouvert]` (« accueil » sinon) ; le numéro de version (`#mapVer`) est en haut à droite de la carte, toujours là.

## Le glissement des pages (`carte-menu.js`, V16.9)
Une page qui s'ouvre arrive par la droite (classe `cm-entre`, 0,2 s) ; « ‹ Retour » la renvoie à droite : l'ancien contenu est gardé 260 ms dans un `div.cm-sort`, sans `id` ni `data-*` (les tests ne le confondent pas avec le neuf). Le contenu neuf est dans le DOM dès l'ouverture. `prefers-reduced-motion` coupe le mouvement.

# Le menu des portails (`portail-menu.js`, variable `PORTAILMENU`)
**Couleurs (V21.5, la charte du pivert)** : sur son île d'essai seulement, `src/page/style.css` (fin du fichier, sous `html.pivert`) repeint ce menu aux couleurs de la charte (`charte.js`) : panneau en dégradé brun, JOUER et le bouton des pages en vert, désactivé en brun clair à pointillés avec cadenas et la raison dessous. Le module lui-même n'a pas changé.


Le menu commun des deux portails (L'Île des Cinq, Dernier Toit), collé par `src/ORDRE` juste après `carte-menu.js`. Original ici ; le contenu (héros, armes, partie, bonus) est écrit par `src/lobby/portail.js`.
- `PORTAILMENU.ouvrir(el, o, page)` montre le menu dans `el` (accueil, ou la page `page`) ; `dessiner(el, o)` redessine sans mouvement (rien si `el` est caché) ; `aller(el, id)` glisse vers une page (`''` = accueil) ; `actif(el)` rend la page ouverte ; `fermer(el)`.
- Descripteur `o` : `ids { jouer, fermer, aide }`, `titre`, `version`, `sous`, `potes [{ nom, image, couleur, info }]` (la rangée du multi), `lignes [{ id, nom, image, titre, sous, or, grise, fixe }]`, `pages { id: { titre, corps(div) } }` (la page `aide` donne le bouton « ? »), `jouer { texte, sous, desactive, fait }`, `tic()`, `son { go() }`, `fermer()`, `surPage(id)`.
- Composants de page (classes) : `pm-seg` (onglets), `pm-puces` / `pm-puce`, `pm-bloc` / `pm-bl`, `pm-choix`, `pm-cartes`, `pm-regles`, `pm-cycle`, `pm-lig`, `pm-info`, `pm-note`, `pm-deux`.
- `PORTAILMENU.chargement({ titre, image, couleur, ligne, astuce })` montre l'écran de chargement ; `chargementFin(vite)` le retire (au « prêt » du jeu ; `vite` = tout de suite) ; `charge()` dit s'il est là.
- Le CSS est injecté (`#pm-css`) ; compact sous 400 px et 360 px de haut (le vrai iPhone en paysage fait 844 × 390). Tests : `tests/runpanneau.js`, captures `node tests/shotportail.js` (dans `shots/`, non suivi).

## Le panneau des bâtiments (même module, V16.9)
`PORTAILMENU` sert aussi aux panneaux des bâtiments et aux autres fenêtres du lobby (commande `claude/prompt-batiments.md`). Options en plus, toutes facultatives (un portail qui ne les donne pas ne change pas) :
- en-tête : `niveau` (« niv. 3 », pastille après le titre), `monnaies [{ texte, couleur }]` (pastilles avant ✕, sur l'accueil et sur les pages ; une page peut donner les siennes : `pages[id].monnaies`) ; `largeur` (px, la carte de l'accueil), `largeurLab` (px, la colonne des noms de lignes) ;
- `jouer: null` (ou `false`) : pas de JOUER ;
- lignes : `amel` (la ligne « Améliorer », dorée), `prix { texte, fait, desactive }` (le prix doré à droite : 1 toucher = `fait()`, sans page ; la ligne devient un `div` qui se touche), `fait` (une ligne sans page qui agit) ; une ligne sans page, ni `fait` ni `fixe` n'a pas de « › » ;
- pages : `largeur` (px), `haut(span)` (remplit une place dans l'en-tête, après le titre : des onglets), `action` (objet ou fonction qui le rend, `null` = aucun bouton) = le bouton doré de la page `{ texte, sous, desactive, raison (dite dans le bouton quand il est grisé), fait, id, second: { texte, fait, desactive } }` (bouton plus discret à droite, ex. « Incarnée ✓ ») ; une page sans `action` garde JOUER (portails).
- Tests : `[data-a=action]`, `[data-a=second]`, `.pm-l [data-a=prix]`.

## L'option `pastille` (V17.0, pastilles)
Une ligne ou une page peut porter une **marque** de pastille (les trois sortes de `ATH.MARQUES` : `'rec'` à récupérer, ✓ dans un rond doré ; `'up'` améliorable, ↑ dans un rond vert ; `'new'` nouveauté, NEW dans une pilule bleue), dessinée par `ATH.marque(sorte, { petit: true })` en petit, juste après le nom :
- `CARTEMENU` : `pastille` sur un onglet de l'accueil (`onglets: [{ id, nom, pastille }]`) et sur une ligne d'une page (`{ id, nom, val, fait, pastille }`) ;
- `PORTAILMENU` : `pastille` sur une ligne de l'accueil (`lignes: [{ id, nom, titre, pastille }]`) : la marque est dans la colonne du nom (qui s'élargit alors de la marque), comme `portail-stcd`.
Un jeu qui ne donne pas l'option ne change pas (rien ne s'affiche, même si `ATH` est absent). Les valeurs inconnues ne dessinent rien. Le lobby (`src/lobby/pastilles.js`) décide quoi montrer : `pastLigne(clé, ligne)`.

# L'écran de fin commun (`fin.js`, variable `FIN`)

Squelette (1er déc. 2026), maquettes validées par Frédéric (`portail-fa` à `portail-fe`). Il remplace `#end` de L'Île et `#endV` de Dernier Toit.

- L'original est `atelier/commun/fin.js` (son CSS est injecté par le fichier, classes `fin-…`). Copies : `jeux/ile/src/interface/fin.js`, `jeux/dt/interface/fin.js`, refaites par `outils/communs.sh`. Le module est pur : il ne sait rien du jeu, ne garde rien, ne parle pas au lobby.
- `FIN.ouvrir(parent, { issue, jeu, partie, avec, record, tard, stats, joueurs, boutons, attendre, son, portrait })` ; `FIN.gains(lignes)` ; `FIN.onglet('gains'|'stats')` ; `FIN.fermer()` ; `FIN.ouvert()`. Tous les champs sont décrits dans `docs/CONTRAT-SQUELETTE.md` §1 et §2.
- Le chemin des gains : le jeu ouvre la fin avec `attendre: true` (« Calcul des gains… »), envoie `fin` au lobby, le lobby paie et répond `paie(lignes)`, le jeu appelle `FIN.gains(lignes)`. Une ligne sans `lab` n'affiche que son `t`. Hors du lobby : `FIN.gains([{ t: 'Partie d’essai : rien à ramener au lobby.' }])`.
- Les nombres (`val` numérique) montent l'un après l'autre (≈ 0,6 s par ligne) avec un tic WebAudio ; toucher l'écran affiche tout. Son coupé (`son()` faux) : aucun contexte audio n'est même créé. Les lignes sans nombre apparaissent à leur tour, d'un coup.
- Stats : tuiles (solo) ou tableau (2 joueurs ou plus : une colonne par joueur, une ligne par stat ; la meilleure valeur en doré, le moins de morts / de chutes ; rien si tout le monde est égal ou si moins de deux joueurs ont une valeur). La durée n'est pas une ligne du tableau (comme sur la maquette) ; elle reste dans les tuiles du solo. La valeur comparée est le nombre de tête (« 20 / 20 » → 20). Une stat absente s'affiche « — ».
- Hauteur : si la carte déborde, le module se resserre tout seul (`fin-s1`, puis `fin-s2`) : jamais de défilement, vérifié en 844 × 390 et 667 × 375 avec 5 gains + l'encadré « tard » et à 3 joueurs. Le voile arrête les gestes (rien d'autre ne réagit au doigt).
- Les boutons de `boutons` s'affichent dans l'ordre ; `principal: true` est gros et doré ; un bouton sans `principal` est le second (« Retour au lobby ») ou propre au jeu (« Améliorer l'immeuble »). Un clic appelle `fait()` ; le jeu ferme lui-même (`FIN.fermer()`).
- Test : `atelier/commun/test-fin.js` + `test-fin.html` (module seul ; `node atelier/commun/test-fin.js` ; captures dans `atelier/commun/shots/`, hors git).

# Le pont vers le lobby (`pont.js`, variable `PONT`)

Côté jeu, les petits gestes identiques dans L'Île et Dernier Toit ; les messages lobby ↔ jeux ne changent pas. Copies : `jeux/ile/src/interface/pont.js`, `jeux/dt/interface/pont.js`.

| Appel | Rôle |
|---|---|
| `PONT.dire(rappel, donnees)` | appelle un rappel du lobby sans qu'une erreur remonte ; rend ce qu'il rend, ou `undefined` |
| `PONT.uneFois(cle)` | vrai la première fois par partie (« fin » une seule fois) ; `PONT.recommence()` au début de chaque partie |
| `PONT.element(v, cleHeros)` | une des six clés ou `'neutre'` si `v` la porte, sinon la clé du héros |
| `PONT.reglages(o)` | lit `{ snd, aj, cam }` ou `{ son, sautAuto, camera }` → `{ son, sautAuto, camera }` (une clé absente reste `undefined` : le jeu garde sa valeur) |
| `PONT.joue(debut, fin, total)` | le champ `joue: { debut, n, total }` du message `fin` ; `null` (champ à omettre) si le joueur a tout joué ou si les nombres ne tiennent pas |

# Le chargeur de modèles .glb (`glb.js`, variable `GLB`) — socle des packs, master prod 7
`GLB.charger(url)` → `{ G, bb, tri }` : lit un `.glb` (JSON + BIN), cuit les transformations des nœuds dans les sommets, matières Lambert (couleur de base en sRGB, texture `flipY = false`, répétée, mipmaps ; `alphaMode: MASK` → `alphaTest`), normales en octets acceptées (KHR_mesh_quantization). Cache par adresse (fichiers et textures). Marche avec three.js r128 et three-lite. Lu par l'île (`src/ORDRE`) ; **pas encore recopié dans les jeux** (`outils/communs.sh` ne le connaît pas : l'y ajouter le jour où un mini-jeu s'en sert). Les fichiers : `packs/` à la racine (`packs/LICENCES.md`), fabriqués par `outils/packs.py` et `outils/fbx2glb.py`.

# La charte du pivert (`charte.js`, variable `CHARTE`)

Décision de Grand Dieu tout-puissant (V21.3, commande « la roue du Marteau et la charte du pivert ») : **une seule source pour les couleurs** des menus de l'île, reprise plus tard par les jeux. Fonds toujours bruns (plus de bleu nuit sur l'île), textes crème ; le **rouge** est réservé à ce qui refuse ou détruit et au danger, le **vert** valide, le **neutre** est un contour crème, le jaune n'est plus une couleur de bouton ; chaque ressource a sa couleur partout ; désactivé = brun clair, crème à 40 %, cadenas et raison écrite ; ce qui est choisi brille de sa couleur.

- L'original est `atelier/commun/charte.js`, lu par le lobby (`src/ORDRE`). Les jeux ne l'ont pas encore (ils suivront : alors une copie par `outils/communs.sh`).
- Pur au chargement. `CHARTE.C` (les couleurs nommées), `CHARTE.OUTILS` (main, bat, dec, depl, pelle, vue), `CHARTE.RES` (or, eclats, alzium, marbrufle), `CHARTE.PASTILLES`, `CHARTE.CREW` (6), `CHARTE.RARETE`, `CHARTE.EL` (clés des jeux, `bois` = Nature ; `avant` = la couleur vive d'avant), `CHARTE.num('#rrggbb')` (pour three.js), `CHARTE.rgba(h, a)`.
- `CHARTE.css()` pose une fois les variables `--pv-<nom>`, `--pv-o-<outil>`, `--pv-r-<ressource>`, `--pv-e-<élément>`, `--pv-crew0…5` et les classes `.pv-panneau`, `.pv-surface`, `.pv-titre`, `.pv-doux`, `.pv-cap`, `.pv-btn` (+ `ok`, `non`, `neutre`, `bloque` ; `<small>` pour la ligne du dessous), `.pv-pastille` (+ `recup`, `up`, `nouveau`), `.pv-info`, `.pv-res` (+ `or`, `eclats`, `alzium`, `marbrufle`), `.pv-choisi` (couleur : `--pv-lum`).
- `CHARTE.planche()` : le HTML de la planche (page DEV « La charte du pivert »). Les couleurs ne passent jamais par le réseau.

# La roue (`roue.js`, variable `LAROUE`)

Décision de Grand Dieu tout-puissant (V21.4, commande « la roue du Marteau et la charte du pivert », étape 2) : **un gros bouton « LA ROUE » sous le pouce** remplace la barre d'outils et le sélecteur d'armes. Garder, glisser, lâcher ; un appui court passe à l'arme suivante (c'est le jeu qui décide). Dans les jeux, elle servira aux armes.

- L'original est `atelier/commun/roue.js`, lu par le lobby (`src/ORDRE`, juste après la charte) ; `lobby/roue.js` le branche sur son île d'essai. Les jeux ne l'ont pas encore (une copie par `outils/communs.sh` le jour où ils le prennent).
- Pur au chargement. Il prend ses couleurs de fond et sa police dans `CHARTE` s'il est là (sinon les mêmes, recopiées).
- `LAROUE.creer(racine, o)` rend `R`. `o.outils` : 6 parts `{ id, nom, c, icone }` (le dedans d'un `<svg viewBox="0 0 24 24">`, au trait), dans le sens des aiguilles d'une montre depuis le haut. `o.arc(id)` : `{ items, sel }` ou `null` ; un item : `{ id, nom, img, photo, icone, lis (couleur du liseré), bloque (raison courte), sous, fiche: { cap, nom, phrase, puces: [{ t, sorte: 'ok' | 'non' | 'neutre', c }] } }`. `o.fiche(id)`, `o.actuel()`, `o.aide(id)`, `o.flou` (booléen ou fonction ; faux : voile brun sans flou), `o.sur` : `court()`, `choix(outil, item | null)`, `ouvre()`, `ferme()`.
- Le geste : au-delà de 230 ms (ou dès que le doigt glisse), la roue s'ouvre au milieu de l'écran ; un curseur part du centre et suit le doigt (×1,25). Dans l'anneau : la part ; dehors : la case de son arc (en route vers l'arc, on peut traverser en diagonale le bord d'une autre part). 5 cases quand il y en a plus de 6 ; au bout, « +N › », l'arc tourne tout seul (380 ms, puis une case toutes les 250 ms), « ‹ N » de l'autre côté, un rail. Lâcher au centre : rien.
- `R.bouton` (le jeu le pose où il veut), `R.ouvrir()`, `R.fermer(lacher)`, `R.ouverte()`, `R.maj()` (les images ont changé), `R.petit(oui)`, `R.montre(oui)` ; pour les tests et les photos : `R.viser(x, y)`, `R.ou(id, j)`, `R.tourne()`, `R.etat()`.

# La cadence (`cadence.js`, variable `CADENCE`)

60 images par seconde au plus, pour le lobby et les jeux (copies par `outils/communs.sh`) : en tête de `frame(now)`, `if (CADENCE.trop(now)) return;`. À 60 Hz ou moins, aucune image n'est sautée.
