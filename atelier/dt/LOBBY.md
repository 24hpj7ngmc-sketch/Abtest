# Dernier Toit dans le lobby — le contrat (V4.1, complété en V4.2, V4.3, V4.8, V4.9, V5.7, V5.8, V5.9, V6.0 et V6.4)

Dernier Toit se branche au lobby **sans mélanger son code à celui du lobby** : le lobby colle un seul fichier, `dt-pour-lobby.js`
(fait par `build.py`), et le jeu tourne dans une iframe par-dessus l'île. Ainsi :
- aucun nom ne se heurte (Dernier Toit a ~390 noms globaux : `S`, `G`, `save`, `SND`, `MODELS`, `$`, `toast`… ; le lobby aussi) ;
- les styles, les identifiants HTML (`#bJump`, `#mini`…) et la 3D de chacun restent séparés ;
- **chaque nouvelle version de Dernier Toit se branche en remplaçant ce seul fichier.**

- `fin` porte en plus (V4.3) : `joueurs` (joueurs sur le toit à la fin, 1 en solo) et `hote` (vrai si ce téléphone faisait tourner la partie).
  Chacun envoie son propre `fin` : ses `tues` et son `argent` à lui ; `jour`, `depart`, `boss`, `raison` sont ceux de la partie du groupe.
  La horde grossit de 50 % par joueur en plus : à plusieurs, chacun tue donc une part de hordes plus grosses.

## Portail (1/12 soir) : `opts.arsenal`, `DernierToit.reprise(niveau)`, « Niveau »
- **`opts.arsenal`** (facultatif) : `[{ arme: 'pistolet', element: 'eau' }, { arme: 'assaut', element: 'neutre' }, …]`, 1 à 3, dans l'ordre des places. Valide : la barre des armes en partie ne montre que ces armes, dans cet ordre, plus la Masse (toujours là) ; la 1re est en main au départ (même si `opts.arme` dit autre chose) ; l'élément de chaque arme est son `element` (il passe devant `elementsArmes`). Le jeu revérifie : arme connue, une seule fois, parmi `opts.armes` si elle est donnée, élément connu (les six ou `'neutre'`) ; une entrée fausse est ignorée, une liste sans entrée valide aussi (comme sans `arsenal`). « Rejouer » garde ces armes. Sans `arsenal` : comme avant (toutes les armes possédées). Le lobby continue d'envoyer `arme`, `armes`, `elementsArmes`. Annoncé par `'arsenal'` dans `DernierToit.accepte`.
- **`DernierToit.reprise(niveau)`** (annoncée par `'reprise'`) : rend le jour (entier de 2 à 10) où reprendra une partie lancée au niveau 1 à 4, lu dans `localStorage['dernier-toit-v1']` (`save.reprise[(save.mode || 'in') + niveau]`, comme `repriseCle()`), ou **0** (pas de reprise, jour 1, niveau hors 1 à 4, sauvegarde illisible). N'écrit rien, ne lance rien, marche jeu fermé. Le lobby l'appelle si `typeof DernierToit.reprise === 'function'`.
- **« Niveau »** : tout texte du joueur dit « Niveau 3 » (écran de fin, alerte du niveau, Guide, texte de victoire) ; les noms du code et le champ `rang` de `opts`, `pret` et `fin` ne changent pas.
- Test : `node tests/arsenaltest.js`.

## Côté lobby

Coller `dt-pour-lobby.js` tel quel dans un `<script>` de la page du lobby (le fichier ne contient aucun `<` dans la page qu'il
transporte : rien ne peut fermer le script). Une seule variable globale : `DernierToit`.

```js
DernierToit.ouvrir(
  {
    heros: 'feu',          // 'feu' | 'eau' | 'bois' | 'terre' | 'elec' | 'vent' (Braise, Ondine, Sylve, Roc, Volt, Zéphyr : V4.8)
    elementArme: 'vent',   // facultatif (V4.8) : l'élément de l'arme ; sinon celui du héros
    voie: { id: 'b', nom: 'Avant-garde' },  // facultatif (V4.9) : la voie du héros ; null ou absent : son kit de base
    arme: 'pompe',         // 'fusil' | 'pistolet' | 'assaut' | 'sniper' | 'pompe' | 'lance'
    jour: 1,               // facultatif ; refusé s'il n'est pas permis (case « Raccourci »), sinon le jour le plus loin permis
    bonus: {               // facultatif : ce que le lobby apporte (arbres de l'arme et du héros, préparatifs)
      degats: 1.1,         //   × dégâts de toutes les armes à feu
      cadence: 1.05,       //   × cadence
      critique: 0.02,      //   + chance de critique (0,02 = +2 points)
      vie: 15,             //   + points de vie
      heroDegats: 1.2,     //   × force de la compétence et de l'ultime du héros
      recharge: 0.9        //   × temps de recharge de la compétence et zombies à tuer pour l'ultime (0,9 = 10 % plus vite)
    },
    encoche: { haut: 0, bas: 21, gauche: 47, droite: 0 }  // facultatif : sinon mesurée par le pont (env(safe-area-inset-*))
  },
  {
    pret(m) {},    // la partie a démarré : { dt: 'pret', heros, arme, jour }
    fin(m) {},     // une partie est finie (une fois par partie) — voir ci-dessous
    retour() {}    // le joueur a touché « Retour au lobby » : l'iframe est déjà retirée
  }
);
DernierToit.ouvert;   // vrai tant que le jeu est affiché : mettre en pause la boucle, le rendu et les sons du lobby
DernierToit.fermer(); // retirer le jeu sans attendre le joueur (aucun « fin » n'est envoyé pour une partie en cours)
```

`opts.devOk` (V6.3) : `true` seulement si le joueur a débloqué le mode dev au lobby (5 touches sur le numéro de version) ; sinon la ligne « Mode dev » de la carte est cachée et le mode dev coupé dans le cadre. Absent : comme faux.

`fin(m)` : `{ dt: 'fin', victoire, jour, tues, fuyards, argent, sansFin, raison, heros, arme }`
- `victoire` : secouru au jour 10 ; `raison` : `'secouru'`, `'ville'` (trop de fuyards), `'envahi'` (le joueur est tombé), `'abandon'` ;
- `jour` : jour atteint ; `tues` : zombies tués ; `fuyards` : zombies échappés ; `argent` : dollars gagnés dans la partie (la monnaie
  propre à Dernier Toit, gardée par le jeu pour l'arbre de l'immeuble) ;
- `sansFin` : toujours faux depuis la V6.3 (plus de « Continuer sans fin » ; le champ reste pour ne pas casser le contrat) ;
- « Rejouer » à l'écran de fin relance une partie dans l'iframe : un `fin` par partie, à récompenser chacun.

## Neutre (1/12) : héros et armes sans élément (contrat Neutre, le lobby n'a rien d'autre à changer que ce qu'il envoie)
- `opts.elHeros` et `opts.elementArme` peuvent valoir `'neutre'` (couleur grise, aucun effet d'élément sur les balles, la compétence et l'ultime ; pas de prédilection ; une arme neutre ne teinte pas l'ultime ; un lance-flammes neutre ne brûle pas). La clé `heros` reste l'identité du héros.
- **Nouveau** `opts.elementsArmes` : `{ arme: élément }` pour les armes possédées (`'neutre'` possible). L'arme de départ prend le sien (sinon `elementArme`, comme avant) ; au changement d'arme en partie (barre des armes), `S.elArme` devient celui de l'arme prise ; la Masse ne change rien. Absent : toutes les armes gardent `elementArme`. Valeur inconnue : ignorée.
- `DernierToit.accepte` gagne `'neutre'` et `'elementsArmes'`. `pret` et `fin` gardent leurs champs (`elementArme`, `elHeros` peuvent valoir `'neutre'`).
- Multi : les champs de présence `e` et `eh` et les sorts `c` / `u` acceptent `'neutre'` (gris chez les autres) ; dans l'instantané, `neutre` est le rang 7 des éléments d'effets (3 bits, la chaîne est inchangée sans neutre). Une version d'avant reçoit `neutre` comme une valeur inconnue (couleur d'origine du héros) : même version pour tous.
- Page seule (menu) : rien ne change. Test : `node tests/neutretest.js`.

## V6.4 : saut auto, pings (deux ajouts facultatifs)
- `opts.sautAuto` (booléen, V15.1) : lu par le jeu ; **absent = vrai** (la page seule aussi) ; seul `false` coupe le saut auto. Annoncé dans `DernierToit.accepte` (`'sautAuto'`). Le jeu ne le change pas en cours de partie.
- **Île vivante (Prochaine version)** : `opts.musique` (booléen, absent = oui) = le réglage « Musique » ; la ligne « Musique » de Paramètres n'existe que dans le cadre du lobby et part avec les autres (`{ dt: 'reglages', son, musique, sautAuto, camera }`). Message **`{ dt: 'musique', combat }`** (rappel `musique(m)`) quand le jour de horde commence (`true`) ou finit (`false`) : le lobby joue la musique du jeu (thème tendu) et la fait monter pendant le jour. Annoncé par `'musique'` dans `DernierToit.accepte`.
- `opts.son` (booléen) et `opts.camera` (vitesse : 0,7 · 1 · 1,35 · 1,7) (V7.0) : les réglages généraux du lobby, repris à l'ouverture ; `opts.dev` (V7.0) : faux = mode dev éteint au lobby (avec `devOk`). Annoncés dans `DernierToit.accepte` (`'son'`, `'camera'`, `'dev'`). **V7.0 : le saut auto, le son et la caméra se changent dans l'onglet Paramètres de la carte** ; le jeu les renvoie par le rappel `reglages(m)` (message `{ dt: 'reglages', son, sautAuto, camera }`).
- Les pings passent par l'état publié `etat(d)` : champ **facultatif** `d.p.pg = { n, t, x, y, z }` (même forme que la présence du lobby : `n` entier qui monte à chaque ping, `t` parmi `ici`, `arrive`, `aide`, `danger`, `attaque`, `repli`, `x, y, z` le point du monde du toit en mètres, une décimale), gardé 7 s dans l'état puis absent. À la réception (`pairs[i].etat.p.pg`) tout est vérifié (type connu, nombres finis de moins de 2000, 12 pings au plus). Une version plus ancienne l'ignore. Rien à faire pour le lobby : le facteur transporte déjà `etat`.
- Le déplacement est celui de `MARCHE` (voir `NOTES.md`) : accroupi 2,1, marche 4,3, sprint 7,2 m/s, saut d'environ 1 m ; ni élan ni coup d'accélération.

## V6.2 : l'écran de jeu sur le modèle commun ATH (le contrat ne change pas)
Rien de nouveau dans `opts` ni dans les messages. Pour le lobby : `opts.armes` remplit maintenant le **sélecteur d'armes** (toutes les armes possédées, changeables en pleine partie, plus la Masse) ; `opts.arme` reste l'arme de départ. `opts.bonus.balles` / `bonus.heros` valent pour toute arme tenue (pas seulement celle du portail) ; seul `bonus.niveaux.arme` n'est lié qu'à l'arme du portail (écran de fin). Présence du multi : le champ facultatif `p.hp` (vie en pour cent, déjà publié) alimente la liste des alliés.

## V6.1 : à plusieurs, l'arbre de l'hôte vaut pour tous
- L'invité joue avec l'arbre et la caisse de l'hôte ; son argent gagné part chez l'hôte ; seul l'hôte achète. « fin » ne change pas (`hote` y était déjà). Côté lobby : `toitFin` n'ouvre le rang suivant qu'à l'hôte (`m.hote === false` à plusieurs : pas de rang).

## V6.0 : l'immeuble rectangle et la seule grande route (rien ne change pour le lobby)
L'immeuble fait 52 × 26 m (au lieu de 26 × 26) et, en « Ils s'échappent », la seule route est la grande avenue nord-sud, aussi large que lui (52 m) ; les rues Est, Ouest et les quatre ruelles n'existent plus. Contrat inchangé : mêmes options (`opts`), mêmes événements, mêmes champs de `fin`, même sauvegarde (`save.layout` : mêmes numéros d'emplacements). `DernierToit.version` vaut `'V6.0'`. Voir `NOTES.md`.

## V5.9 : on reprend au jour perdu ; le jour 10 tenu finit le niveau
- **Sa demande (30/11)** : « Si on meurt au jour 4, on relance au jour 4, jusqu'à ce qu'on ait pu assez s'améliorer pour finir le jour. » Une partie démarre au jour où la dernière partie **du même rang** s'est arrêtée (`save.reprise`, clé mode + rang : `out2`), noté à chaque nouveau jour ; « Repartir plus fort (jour N) » aussi. Pas de bouton « jour 1 » (son choix).
- **Jour 10 tenu = niveau fini** : au lobby, l'écran de victoire n'a plus « Continuer sans fin » ni « Rejouer », seulement « Retour au lobby » (et l'arbre) ; le jour du rang est effacé (le rang refait repart du jour 1). Côté lobby (`src/lobby/toit.js`), le portail choisit tout de suite le rang qui vient de s'ouvrir.
- **`opts.jour` n'est plus lu.** La case « Raccourci » de l'arbre est retirée, son argent rendu (500 / 2 500 / 12 500 $, message au départ).
- « fin » ne change pas : `depart` dit toujours le vrai jour de départ (le lobby ne paie que les jours joués).
- Test : `node tests/reprisetest.js`.

## V5.8 : l'avenue géante, les attaquants, les fuyards qui chargent (mode fuite)
Rien ne change dans le contrat : `DernierToit.version` vaut `'V5.8'`, mêmes `opts`, même `pret` / `fin`. Ce que le lobby verra dans la partie : une seule avenue nord-sud de 24 m, ouverte par ses deux bouts dès le jour 1 (l'Est, l'Ouest et les ruelles restent barricadés), 25 % de zombies qui attaquent au jour 1 (50 % au jour 10) et des fuyards qui chargent le joueur qu'ils croisent à moins de 5 m. La partie est donc plus dure à camper au rez-de-chaussée ; les gains et le barème du lobby ne changent pas. Multi : l'hôte mène attaquants et chargeurs vers l'invité le plus proche ; la morsure est calculée chez l'invité (`stepInvite`), comme celle des zombies de l'immeuble. Détails : `NOTES.md` (V5.8), `regles/fuite.js`.

## V5.7 : la règle des places du lobby (V14.1) : les armes se débloquent
- **Nouveau** `opts.armes` : `['pistolet', 'pompe', …]`, les armes que le joueur possède (au lobby : le pistolet au début, les autres achetées à l'Arsenal). La barre des armes en partie (mode fuite, fusil en main) ne montre qu'elles, et `setWeap` refuse une autre ; avec une seule arme possédée, pas de barre à choisir. L'arme `opts.arme` hors de la liste est remplacée par la première de la liste. Absent, vide ou sans clé connue : les six, comme avant. Le menu de la page seule ne change pas.
- `DernierToit.accepte` gagne `'armes'` ; `DernierToit.version` vaut `'V5.7'`. Le lobby passe aussi, comme avant, le seul héros que le joueur choisit lui-même (`opts.heros`) : le jeu n'a pas d'écran de choix de héros en partie, les autres joueurs (« Ils arrivent ») gardent le leur. Test : `tests/armesposs.js`.

## V5.6 : corrections du multi et des sorts, nettoyage
Rien ne change dans le contrat (`DernierToit.version` vaut `'V5.6'`) ; l'état publié `d.p` gagne un champ facultatif `B` (voir plus bas), et l'instantané `d.g` une fin facultative.
- La Relance de l'Escarmoucheur (Volt, voie b, `spB2`) marche chez un invité (la recharge est rendue quand un zombie du couloir meurt de la Fulgurance, d'après le miroir).
- Le bouclier de la Répulsion (Ondine, voie a, `spA2`) protège aussi les autres joueurs dans la zone (8 m, même étage) : la Soigneuse publie `p.B = [numéro, x, y, z, rayon]` pendant 3 s, chaque téléphone se pose le bouclier de 30 (10 s) s'il est dans la zone. `B` est vérifié à la réception (cinq nombres bornés).
- Les sorts des autres joueurs gardent l'élément choisi de leur lanceur chez l'invité (remparts, ronciers, gardiens, orages, explosions, pluie du Déluge) : 3 bits par objet à la fin de l'instantané, rien de plus quand aucun élément n'est choisi ; un jeu plus ancien ignore cette fin.
- Le son d'un sort suit l'élément choisi (un son par élément, ceux de `sons/sound.js`).
- Les autres joueurs sans héros (« Ils arrivent ») ont l'arme neutre ; la marche de leurs jambes suit le champ `pas` de la recette du modèle.

## V5.5 : les six héros ont chacun leur modèle 3D
Rien ne change dans le contrat. `DernierToit.version` vaut `'V5.5'`. Les coéquipiers vus sur le toit (`joueur.corps`) ont le modèle de leur héros (Braise, Roc, Sylve, Volt, Ondine, Zéphyr), à la couleur de leur élément choisi ; le gardien ne sert plus que de repli.

## V5.3 : les sorts suivent l'élément choisi du héros

Rien à changer côté lobby (`opts.elHeros` de la V5.2 suffit) : la compétence et l'ultime des six héros gardent leur mécanique, leurs chiffres et leurs noms, mais leur effet
élémentaire et leurs couleurs (boule, explosion, météores, zones au sol, vagues, éclairs, voile) sont ceux de l'élément choisi (Feu brûle, Eau ralentit, Nature empoisonne,
Terre repousse / étourdit, Élec rebondit, Vent soulève les petits : le code des balles). Sans élément choisi (élément = clé du héros), tout reste comme en V5.2.
Multi : chez l'hôte, le sort d'un invité suit l'`eh` de cet invité ; chez l'invité, ses propres sorts suivent son élément, mais les effets des AUTRES joueurs vus dans
l'instantané gardaient les couleurs d'origine de leur héros (corrigé en V5.6 : l'instantané porte l'élément). `DernierToit.version` vaut `'V5.3'`.

## V5.2 : l'élément du héros se choisit (contrat V12.9)

`opts.elHeros` (facultatif : `'feu'|'eau'|'bois'|'terre'|'elec'|'vent'`) : l'élément choisi du héros, au Hall. La clé `opts.heros` reste son identité (kit, voies,
rôle, nom, modèle, Étoile du héros, records). Absent ou inconnu : la clé du héros. `DernierToit.accepte` annonce `'elHeros'` ; `DernierToit.version` vaut `'V5.2'`.
L'élément choisi remplace la clé partout où elle servait d'élément : couleurs de l'avatar et des manches, prédilection (+10 % si l'élément de l'arme est l'élément choisi),
élément de l'arme quand `elementArme` manque, effet propre du héros sur les balles, ultime teinté, textes (menu, Guide, écran de fin). Le message `pret` renvoie `elHeros`.
Multi : chaque téléphone publie `eh` (l'élément choisi, à côté de `e`, vérifié contre les six clés ; absent : la clé du héros) et le joint à ses actions de héros ; un vieux
téléphone qui ne l'envoie pas garde l'apparence d'avant. Page seule : élément choisi = clé du héros. Règles, commandes, écran et équilibre inchangés (hors lobby).

## V5.1 : Braise a son propre modèle 3D

Rien à changer côté lobby : les autres joueurs incarnant Braise (feu) sont dessinés avec `MODELS['hero.braise']` (gfx/models/braise.js, le même fichier que
celui du lobby). `DernierToit.version` vaut `'V5.1'`.

## V5.0 : des couleurs d'armes pour chaque élément

Rien à changer côté lobby : `opts.elementArme` (V4.8) colore désormais aussi l'arme vue en main (les six armes à feu : carcasse, pièces sable et vert armée
teintées ; acier, verre et gants inchangés). Absent ou inconnu : la couleur de l'élément du héros. `DernierToit.version` vaut `'V5.0'`.
En multi, chaque téléphone publie en plus l'élément de son arme (champ `e`, facultatif : un téléphone qui ne l'envoie pas est dessiné à la couleur de son héros).

## Ajouts de la V4.2 (demande du lobby : `claude/demande-dernier-toit-synchro.md`)

`DernierToit.accepte = ['rang', 'argent', 'heros', 'balles', 'niveaux']` : ce que le jeu sait lire en plus (le lobby s'y règle).
- `rang` (1 à 4, dans `opts`) : la vie de **tous** les zombies est multipliée par 1 · 1,35 · 1,8 · 2,4 dès leur sortie, donc face à toutes
  les sources de dégâts (balles, héros, tourelles, frappe). Le lobby ne doit plus diviser `degats` / `heroDegats`.
- `bonus.argent` : ajouté à l'argent `$` du joueur au début de la **première** partie de l'ouverture (pas à « Rejouer »).
- `bonus.heros` (valeurs brutes de l'arbre du héros) : `hSpd`, `hSprint` (vitesse), `hJump` (saut), `uCharge` (l'ultime se charge plus vite ;
  `recharge` ne règle plus que la compétence), `pA` (passif : éclaboussure de Braise, soin d'Ondine, poison de Sylve, peau de Roc, rebonds de
  Volt), `abRad`, `kDur`, `kWide`, `kLen`, `kHeal` (compétence), `uRad`, `uDur`, `uExtra` (ultime). Pas repris : `kTrail` (sillage de Volt).
- `bonus.balles` : `eFireR`, `eBurn`, `eSlow`, `eWave`, `ePois`, `ePoisD`, `eKnock`, `eChain`, `eChainD`. Pas repris : `eArm` (pas d'armure
  dans Dernier Toit).
- `bonus.niveaux` `{ heros, arme }` : affichés à l'écran de fin (« Rang 2 · Braise niv. 4 · Fusil à pompe niv. 3 »).
- `pret` part **à chaque nouvelle partie** (« Rejouer », « Continuer sans fin ») : `{ dt: 'pret', jour, partie, rang, argent, sansFin, heros, arme }`
  (`partie` : 1, 2, 3… depuis l'ouverture ; `argent` : la bourse versée, 0 après la première).
- `fin` porte en plus : `depart` (jour de départ de cette partie), `boss` (mastodontes abattus), `duree` (secondes passées **en journée** :
  l'attente entre deux jours ne compte pas), `chutes` (fois où le joueur est tombé), `rang`, `dev` (vrai si le mode dev a servi pendant
  la partie, ou si « Arbre au max » / « + 100 000 $ » ont servi depuis le dernier « Arbre à zéro »).
- **Mourir ne finit plus la partie** en « Ils s'échappent » : le joueur se relève sur le toit au bout de 8 s (`RELEVE`). `fin` n'arrive donc
  qu'à la chute de la ville (`raison: 'ville'`), à l'abandon, ou au secours (`'envahi'` ne reste possible qu'en « Ils arrivent », que le
  lobby n'ouvre pas). L'écran de fin est une paie (« + 12 840 $ », « Améliorer l'immeuble », « Repartir plus fort »).
- Les tailles des hordes n'ont pas changé (70 au jour 1 sans tourelle, puis 240, 420, 700, 1 100, 1 700, 2 600, 3 900, 5 800, 8 500).
- Le Guide « Règles » se tient sur le toit, près du départ (fiche à cinq onglets).

## V4.3 : le multi (plusieurs joueurs sur le même toit ; plan commun : `MULTI.md`)

`DernierToit.accepte` contient `'multi'`. Mode « Ils s'échappent » seulement ; sans `opts.multi`, rien ne change.
```js
DernierToit.ouvrir({ …, multi: { nom: 'Fred', depuis: 1732350000000, max: 3000 } }, { pret, fin, retour, etat(d) {} });
DernierToit.pairs(liste, moi);   // dix fois par seconde, tant que le jeu est ouvert
```
- `multi.nom` : le nom du joueur (nettoyé par le jeu) ; `multi.depuis` : l'heure (un nombre) où il est monté sur le toit ;
  `multi.max` (facultatif, défaut 3000) : la taille maximale de l'état publié, en caractères de JSON.
- `rappels.etat(d)` : l'état du joueur, **au plus 10 fois par seconde**, `JSON.stringify(d).length <= max` (le pont jette ce qui dépasse).
  C'est un état complet : le lobby n'envoie aux autres que le **dernier** reçu (un message perdu ne gêne pas). Le lobby n'a pas à lire `d`.
- `DernierToit.pairs(liste, moi)` : `liste` = les AUTRES joueurs sur le toit `[{ id, nom, heros, rang, depuis, etat }]` (`etat` = leur
  dernier `d`, ou `null`), `moi` = `{ id, nom, depuis }`. Le jeu vérifie tout ce qui vient de `liste` (types, tailles ; noms réduits à
  12 caractères, lettres, chiffres, espace, tiret ; jamais mis en HTML). Un joueur absent de la liste est parti.
- **Rôles** (décidés par chaque jeu, de la même façon) : l'hôte est le plus petit `depuis` parmi moi et la liste (à égalité, le plus petit
  `id` comparé en texte) ; il fait tourner la partie (zombies, tourelles, ville, jours), et son `d` porte l'instantané (`d.g`). Les autres
  sont invités : ils recopient l'instantané, ne font avancer que leur joueur, et seul l'hôte lance le jour. Si l'hôte disparaît de la liste,
  le suivant par `depuis` reprend la partie là où elle en est. Un joueur qui arrive devient invité de la partie en cours.
  **Le `depuis` doit donc être le même pour un joueur chez tous les autres**, et ne pas changer tant qu'il reste sur le toit.
- La horde grossit de 50 % par joueur en plus (chez l'hôte). Chacun reçoit **son propre** `fin` (ses tués, sa paie ; le jour est celui du
  groupe) quand la partie de l'hôte finit ; « Repartir plus fort » relance chez soi et rejoint la partie suivante de l'hôte.
- Ce qui est dessiné des autres : `joueursDistants()` dans le jeu (places lissées), voir `MULTI.md`.
- Test : `node tests/multitest.js` (deux lobbies, un facteur qui recopie l'état de l'un dans la liste de l'autre).
- V4.4 : l'état de l'hôte porte aussi `cr` (ce qu'il doit à chaque invité : tués et argent de ses compétences, ultimes, frappes) ; quelques dizaines de caractères, comptés dans `max`. Rien à faire côté lobby.
- V4.5 : seul l'écran de jeu change (au modèle de L'Île des Cinq V1.2, « l'ATH par défaut ») ; le contrat, les messages et les règles ne bougent pas. Rien à faire côté lobby, sauf recoller le fichier.
- V4.6 : à plusieurs, chacun ses tourelles. L'état publié par un invité porte deux champs de plus dans `p` : `T` (son plan de tourelles, 128 caractères au plus) et `L` (ses niveaux de tourelles, 17 caractères), soit ~150 caractères. Rien à faire côté lobby (le facteur transmet l'état tel quel), sauf recoller le fichier.
- V4.7 : rien ne change pour le lobby (contrat, messages, armes). Nouveautés propres au jeu : escalade offerte, tyrolienne à débloquer, grappin (un outil de la barre, pas une arme), trois améliorations de balles dans l'arbre de Dernier Toit. `gfx/models/mains.js` gagne `vm.grappin` (le lobby n'a pas besoin de recopier ce fichier).

## V4.8 : rôles et éléments (demande du lobby : `claude/demande-dernier-toit-roles-elements.md`, `claude/refonte-roles-contrat.md`)

`DernierToit.HEROS = ['feu', 'eau', 'bois', 'terre', 'elec', 'vent']` et `'elementArme'` dans `DernierToit.accepte`.
- **Zéphyr** (`'vent'`, le Tireur, `#8fe6dc`) : passif, +20 % de dégâts sur les balles qui touchent au-delà de 30 m (+5 points par `pA`) ;
  « Rafale », un bond en arrière de 8 m (+ `kLen` m), arrêté par les murs, permis aussi entre deux jours (comme l'Éclair de Volt),
  recharge 14 s (`recharge` du lobby) ; `kPush` : au départ, les zombies à moins de 5 m sont repoussés de 5 m ; « Tir perçant », un trait
  de l'œil dans l'axe de la vue, jusqu'au sol ou à 200 m, **à travers les murs** : chaque zombie à moins de 0,75 m (+ `uRad` / 2, plus sa
  carrure) de la ligne prend 160 × la force de l'ultime × la vie des zombies du jour, × (1 + `uDmg`). `uDmg` est lu comme une fraction
  (0,25 = +25 %), comme les autres cases.
- **`opts.elementArme`** : l'élément des balles. Inconnu ou absent : celui du héros. Les balles font l'effet de cet élément **avec la
  branche `bonus.balles`**, plus le passif du héros à ses chiffres de base (s'ils sont du même élément, l'effet ne joue qu'une fois).
  Roc et Zéphyr n'ajoutent rien sur les balles (leur passif est ailleurs). Effets : Feu, brûlure et éclaboussure ; Eau, ralenti (et
  vague avec `eWave`) ; Nature, poison ; Terre, recul (pas les gros) ; Élec, arcs vers les voisins ; **Vent : la balle traverse 1 zombie
  de plus (+ `ePierce`) et soulève les petits** (dehors : immobiles 0,6 s + `eLift` ; dedans : ralentis autant ; Colosses et
  Mastodontes jamais).
- **Prédilection** : arme de l'élément du héros, +10 % de dégâts (balles et lance-flammes). Comme l'élément par défaut est celui du héros,
  toute partie sans `elementArme` (et la page seule) a ces +10 %.
- « Nature » s'affiche à la place de « Bois » ; les héros sont présentés par leur rôle (menu, Guide, écran de fin, étiquette au-dessus des
  autres joueurs). `opts.role` n'est pas lu : le jeu a les rôles du contrat dans sa table.
- `pret` et `fin` portent `elementArme`. L'écran de fin dit « Rang 2 · Zéphyr, Tireur niv. 4 · Fusil de sniper niv. 3 de Vent ».
- Multi : la compétence et l'ultime d'un invité partent avec ses cases (`abRad`, `kDur`, `kWide`, `kLen`, `kPush`, `uRad`, `uDur`,
  `uExtra`, `uDmg`), que l'hôte applique (avant, à zéro). Ses balles de Vent soulèvent aussi chez l'hôte.
- Les zombies n'ont pas d'élément : la boucle des faiblesses à six ne joue pas.

## V4.9 : les voies et l'ultime teinté (deuxième livraison de la même demande)

`'voie'` dans `DernierToit.accepte`. `opts.voie.id` (`'a'` ou `'b'`) choisit la voie ; seules ses deux cases comptent (`spA1`, `spA2`
pour a, `spB1`, `spB2` pour b), lues dans `bonus.heros` avec les valeurs par niveau de l'atelier du lobby (`interface/roles.js`). Le kit
de Dernier Toit est fait pour une ville (on tire du toit sur la rue) : chaque voie y est adaptée. Le texte de chaque voie est dans
`regles/voies.js` (`VOIES`), affiché par le Guide.

| Héros | Voie a | Voie b |
|---|---|---|
| Roc | **Gardien** : Rempart 2 m plus large de chaque côté (+ `spA1` m), ×1,5 de solidité ; `spA2` : les zombies qui le frappent prennent la moitié de leurs coups | **Avant-garde** : le Rempart fonce 6 m (+ `spB1` m) vers l'extérieur en poussant et renversant ce qu'il touche, puis tient ; `spB2` : onde de 5 m à l'arrivée |
| Sylve | **Colosse** : +25 de vie (+ `spA1`) ; `spA2` : chaque coup sur un zombie à moins de 5 m rend 2 de vie | **Plongeur** : les Ronces deviennent un bond de 8 m (+ `spB1` m) vers le point visé ; à l'arrivée, roncier et poison 6 s ; `spB2` : le poison d'un empoisonné qui meurt passe à ses voisins (3 m) |
| Volt | **Lame** : balles et Éclair +50 % (+ `spA1`) sur un zombie isolé (personne à 4 m) ; `spA2` : achève sous 15 % de vie | **Escarmoucheur** : chaque tué rend 2,5 % de la recharge de l'Éclair (+ `spB1` / 10 : **le chiffre du lobby est divisé par 10**, on tue des centaines de zombies par jour) ; `spB2` : un tué par l'Éclair le relance |
| Braise | **Artilleur** : armes à balles +10 m de portée (+ `spA1` m) ; feu du Brasier 6 m ; `spA2` : chaque météore laisse le sol en feu 4 s | **Mage de bataille** : aura qui brûle à 3 m (+ `spB1` m) ; `spB2` : coups reçus −25 % |
| Ondine | **Soigneuse** : soins +20 % (+ `spA1`) ; `spA2` : la Marée pose un bouclier de 30 (10 s) sur Ondine et sur les autres joueurs qu'elle touche (V5.6) | **Entraveuse** : la Marée immobilise 1,5 s (+ `spB1` s) les petits ; `spB2` : le Déluge immobilise tous les petits dehors à son arrivée |
| Zéphyr | **Sniper** : +15 % au-delà de 40 m (+ `spA1`) ; `spA2` : 1 s en visée charge un tir ×2 qui traverse 3 zombies de plus | **Mitrailleur** : cadence +10 %, +10 % (+ `spB1`) en courant ; `spB2` : +4 % par tir d'affilée, jusqu'à +40 % |

- **Ultime teinté** : quand l'élément de l'arme n'est pas celui du héros, chaque zombie que l'ultime blesse reçoit l'effet des balles de
  cet élément (avec la branche `bonus.balles`), une fois par seconde au plus (Séisme avec une arme de Feu : les zombies brûlent).
  Sans `elementArme` (ou avec celui du héros), l'ultime ne change pas.
- `pret` et `fin` portent `voie` (`'a'`, `'b'` ou `null`). L'écran de fin dit « Rang 2 · Roc, Tank (Avant-garde) niv. 11 · … ».
- Multi : la compétence et l'ultime d'un invité emportent aussi sa voie, ses quatre cases et l'élément de son arme ; l'hôte les joue
  avec. (Depuis la V5.6, la Relance de l'Escarmoucheur marche chez l'invité et le bouclier de la Répulsion protège les alliés proches.)

## Côté Dernier Toit (déjà fait, V4.1)

- `interface/lobby.js` : lit `window.DT_LOBBY` (posé par le pont avant tout script). Avec lui : pas de menu de départ, mode
  « Ils s'échappent » forcé, héros et arme du lobby, bonus posés dans `bonusLobby` (`regles/arbre.js`, appliqués à chaque calcul de
  `S.P`), encoche dans `--saT/--saB/--saL/--saR` (`style.css`), « Menu » devient « Retour au lobby ». Sans lui, rien ne change.
- La sauvegarde reste la sienne (`localStorage`, clé `dernier-toit-v1`) : argent `$`, arbre de l'immeuble (46 cases), plan des
  tourelles, campagne. L'iframe a la même origine que le lobby : même stockage, clés différentes.
- `interface/pont-lobby.js` : le pont (le modèle de `dt-pour-lobby.js`, rempli par `build.py`).
- Test : `node tests/lobbytest.js` (une page hôte minimale ouvre le jeu, vérifie héros, arme, bonus, encoche, « fin », « retour »).

## Pas encore vérifié
Le multi n'a tourné qu'entre deux cadres d'une même page (pas sur un vrai réseau, pas sur deux téléphones).
Rien de tout ça n'a tourné sur l'iPhone : deux rendus WebGL l'un sur l'autre (le lobby doit couper le sien pendant la partie),
l'encoche dans une iframe, le son (il se réveille au premier toucher dans le jeu), itch.io (l'iframe dans l'iframe d'itch).

## V6.5 : le déblocage du mode dev depuis le jeu
- 5 touches rapides (4 s) sur le numéro de version des réglages de la carte : le jeu envoie `{ dt: 'dev' }` ; le lobby (rappel `dev` de `ouvrir`) bascule `devOk` et répond par `DernierToit.dev(vrai|faux)` (message `{ dt: 'dev', v }`) : le jeu pose `devOk` et `save.dev` et le bouton DEV apparaît. Aucun message affiché.

## Squelette (1er déc. 2026) : écran de fin commun, paie du lobby, jours joués
Contrat : `atelier/docs/CONTRAT-SQUELETTE.md`. Ce qui change pour le lobby, sans rien retirer des messages d'avant :
- **`DernierToit.paie(lignes)`** (nouveau, `'paie'` dans `accepte`) : le lobby répond ainsi au message `fin` ; le pont envoie `{ dt: 'paie', lignes }` au jeu, qui passe les lignes à l'écran de fin commun (`FIN.gains`). Chaque ligne : `{ t, fort }` (comme avant) + `cle`, `lab`, `val`, `unite`, `note` (contrat §2). Si la paie arrive avant que l'écran soit ouvert, le jeu la garde. Sans réponse du lobby au bout de 15 s (lobby d'avant), l'écran écrit « Tes gains sont comptés au lobby. » ; hors lobby : « Partie d'essai : rien à ramener au lobby. ».
- **Écran de fin** : plus d'écran à lui (`#endV`, « Menu » → « Retour au lobby », texte de paie, argent gardé…) : VICTOIRE / DÉFAITE, sous-titre « Dernier Toit · Niveau 3 · tombé au jour 6 » (ou « secouru au jour 10 », « parti au jour N » si abandon ; « · avec Léa », « · à 3 »), onglets Gains | Stats, boutons **« Repartir plus fort · jour N »** (principal, reprend au jour tombé), **« Retour au lobby »** (envoie `retour`), « Améliorer l'immeuble » (l'arbre). Jour 10 tenu : « Retour au lobby » seul (+ l'arbre). Page seule : « Menu » à la place du lobby et « Partie d'essai ».
- **`fin` gagne `joue: { debut, n, total }`** (facultatif ; absent = toute la partie : solo, ou hôte depuis le début). Il n'est envoyé que pour un joueur arrivé en cours de partie : `debut` = son premier jour joué en entier (un jour compte s'il était là à son début), `n` = combien, `total` = combien en tout du point de vue de l'hôte. Alors `depart` = `debut` et `tues`, `duree` sont les siens ; `jour` reste celui du groupe. **Le lobby borne la paie à `n` jours** (les derniers) ; `n` peut valoir 0 (arrivé pendant le dernier jour : rien à payer).
- Stats de fin (communes + du jeu) : voir `MULTI.md` (champ `p.E`) ; « morts » = `chutes`.
- Inchangés : le barème, les autres champs de `pret` et `fin`, le champ `dt` des messages, la reprise au jour N.
