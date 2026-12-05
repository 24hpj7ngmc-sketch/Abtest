# L'Île des Cinq — le contrat avec le lobby

Ce document accompagne `ile-pour-lobby.js`. Il dit tout ce que le lobby a besoin de savoir pour brancher le jeu. Il suit le contrat commun des mini-jeux (`claude/mini-jeu-contrat-lobby.md` dans le projet Jv).

## En deux phrases
Le jeu arrive en **un seul fichier**, `ile-pour-lobby.js`, à coller tel quel dans un `<script>` de la page du lobby. Il crée **une seule variable**, `IleDesCinq` ; le jeu tourne dans un cadre (iframe) plein écran, avec sa 3D, ses sons et ses noms à lui.

Le jeu **n'écrit aucune sauvegarde**. Tout ce qui dure reste au lobby : or céleste, éclats, arbres des héros et des armes, campagne, défis, butin, réglages.

Les changements du contrat version par version (V2.3 à V3.1) sont dans `HISTORIQUE.md`. Depuis : V3.2 (chacun sa bourse en multi, rien de nouveau à donner au lobby) et V3.3 (l'écran de jeu commun ; la présence du multi porte en plus la vie du joueur en % dans le champ `vp`).

## L'interface

| | |
|---|---|
| `IleDesCinq.version` | `'V3.3'` |
| `IleDesCinq.HEROS`, `.ARMES` | les clés acceptées |
| `IleDesCinq.accepte` | ce que le jeu sait lire : `mode, campagne, tuto, bonus, gains, reglages, multi, paie, elements, voie, elHeros, ouverts, maitrise, armes` |
| `IleDesCinq.tables` | des tables du jeu en lecture seule (voir plus bas) |
| `IleDesCinq.ouvrir(opts, rappels)` | lance le jeu par-dessus le lobby |
| `IleDesCinq.ouvert` | vrai tant que le cadre est là : le lobby met en pause sa boucle, son rendu, ses sons |
| `IleDesCinq.paie(lignes)` | après `fin` : ce que le lobby vient de payer, que le jeu affiche sur son écran de fin |
| `IleDesCinq.pairs(liste, moi)` | multi : les autres joueurs, dix fois par seconde |
| `IleDesCinq.fermer()` | retire le cadre sans attendre le joueur |
| `IleDesCinq.troisJs` | tests seulement : une autre adresse pour three.js |

## Ce que le lobby donne : `opts`

Tout est facultatif. Une valeur absente ou abîmée est remplacée par le réglage par défaut : le jeu démarre toujours.

- `heros` : `'feu' | 'eau' | 'bois' | 'terre' | 'elec' | 'vent'` (défaut `feu`). **Depuis la V2.1**, `'vent'` (Zéphyr, le Tireur) est jouable : `IleDesCinq.HEROS` le contient.
- `elHeros` (**V2.5**) : l'élément choisi du héros joué, une des six clés ; voir « V2.5 ». Absent ou inconnu : la clé du héros.
- `elements` (**V2.1**) : `{ pistolet: 'feu', fusil: 'vent', … }`, l'élément choisi au lobby pour chaque arme. Il préremplit l'écran du choix des 3 armes (le joueur peut encore changer). Une clé inconnue ou un élément inconnu est ignoré : l'arme prend alors l'élément du héros pour la n° 1, un autre élément libre pour les suivantes.
- `armes` (**V3.1**) : `['pistolet', …]`, les armes que le joueur possède ; voir « V3.1 ». Absent : les six.
- `arsenal` (**V3.17**, portail du lobby) : `[{ arme: 'pistolet', element: 'eau' }, …]`, les 1 à 3 armes choisies au portail, dans l'ordre des places (la 1re en main au départ). La partie part directement avec elles et leurs éléments, **sans l'écran « Tes armes »** ; « Rejouer » les garde (et l'écran reste fermé). Une arme inconnue, pas dans `armes` ou en double est sautée ; un élément pas permis pour l'arme (voir `elArmes`) devient `elements[arme]` s'il l'est, sinon `'neutre'`. Absent ou vide (page seule, tests) : l'écran comme avant. `IleDesCinq.accepte` contient `'arsenal'`. Le lobby envoie toujours `arme` (= la 1re), `armes` et `elements` pour un jeu plus ancien.
- `ouverts` (**V3.0**) : `['feu', 'eau', …]`, les éléments que les armes peuvent prendre à l'écran du choix ; voir « V3.0 ». Absent : les six.
- `maitrise` (**V3.0**) : `{ <élément>: fraction }`, en plus aux dégâts des balles de cet élément ; voir « V3.0 ».
- `voie` (**V2.2**) : `null` ou `{ id: 'a' | 'b', nom }`, la voie du héros joué. Elle modifie son kit (voir « Les voies » plus bas) ; seules les cases de sa branche (`spA1`, `spA2` ou `spB1`, `spB2`, dans `bonus.mods[héros][arme]`) comptent. Le nom s'affiche à l'entrée (« Roc · Tank · Avant-garde entre en jeu »).
- `role` : pas lu ; le jeu affiche le rôle depuis ses propres tables (`EL[x].role`).
- `arme` : `'pistolet' | 'assaut' | 'sniper' | 'fusil' | 'pompe' | 'lance'` (défaut `pistolet`). **Depuis la V2.0**, c'est la première des 3 armes proposées sur l'écran de choix que le jeu montre lui-même au début de chaque partie (jusqu'à 3 armes, un élément par arme). Le tutoriel n'a pas cet écran (armes par défaut).
- `mode` : `'normal' | 'hard'`.
- `campagne` : `{ el, l }` (type du niveau, rang 1 à 4) ou `null` pour une partie libre. Un niveau se joue avec les règles du mode normal.
- `tuto` : `true` lance la partie guidée (cœur invincible, règles du mode difficile).
- `dev` : `true` autorise les outils de développeur dans la carte (depuis le lobby V15.0, vrai seulement une fois le mode dev débloqué par 5 touches sur le numéro de version ; `devOk` donne ce déverrouillage).
- `bonus.mods` : `{ <héros>: { <arme>: { hDmg: 0.2, … } } }`. Ce que les arbres du lobby apportent à ce héros avec cette arme. Le jeu y ajoute lui-même le **profil de base de l'arme** (cadence, dégâts, portée : c'est lui qui en est maître). Donner les six héros et les six armes : le joueur peut changer d'arme en partie. Seules les valeurs numériques sont lues. **Depuis la V2.1**, l'arbre « Élément des balles » peut porter les six branches à la fois (`eFireR`, `eBurn` Feu ; `eSlow`, `eWave` Eau ; `ePois`, `ePoisD` Nature ; `eKnock`, `eArm` Terre ; `eChain`, `eChainD` Élec ; `ePierce`, `eLift` Vent) : le jeu n'applique que la branche de l'élément de l'arme en main. Zéphyr lit `abCd`, `kLen`, `kPush`, `uDmg`, `uRad`, `uCharge`, `pA` (bases du contrat du lobby).
- `bonus.prep` : `{ mods: { hDmg, hHp }, noms: ['affûtage +10 %'] }`. Les préparatifs du village. Appliqués à la **première partie** seulement.
- `bonus.or` : une bourse d'or de départ (5 000 au plus), première partie seulement.
- `gains` : le barème du lobby, `{ or, ecl, orBoss, eclBoss, orWin, eclWin, rangs: [1, 1.25, 1.5, 2] }`. Le jeu ne paie rien : il s'en sert pour l'onglet « Ce que ça rapporte » de sa fiche de règles.
- `sautAuto` : vrai ou faux (V3.5), le réglage « Saut auto » du lobby ; **absent : oui**. Il l'emporte sur `reglages.aj` (qui reste lu seul pour un lobby plus ancien).
- `reglages` : `{ snd, mus, aj, cam, devOpt }` (île vivante : `mus` = le réglage « Musique », vrai si absent ; la ligne « Musique » de Paramètres n'existe que dans le cadre du lobby). Son coupé (`snd: false`), saut auto, vitesse de la caméra (`cam`, V3.12 : `CARTEMENU.CAMERA`, 1 si absent), options du mode dev.
- `multi` : `{ nom, depuis, max }`. Présent, il allume la partie à plusieurs. `max` est la taille permise de l'état, en caractères de JSON (défaut 3 000).
- `encoche` : `{ haut, bas, gauche, droite }` en pixels. Si elle manque, le pont la mesure dans la page du lobby.

## Ce que le jeu répond : `rappels`

- `pret(m)` à chaque partie qui démarre (« Rejouer » compris) : `{ partie, heros, arme, mode, campagne, tuto, or }`. `partie` vaut 1 pour la première. C'est le moment de dépenser pour de bon les préparatifs et la bourse.
- `fin(m)` une fois par partie finie :

  `{ partie, victoire, raison: 'victoire' | 'coeur', mode, campagne, vague, vagues, passees, unites, tues, boss, objectifs, butin, coeur, duree, invite, joueurs, hote, dev, tuto, heros, arme }`

  - `passees` : les vagues repoussées. `unites` : leur valeur en unités de jeu du barème commun (35 pour vingt vagues).
  - `butin` : `[[clé, chance], …]`, ce qui est tombé pendant la partie (un élément pour un boss, `'relique'` pour un objectif). **Le lobby tire au sort**, avec son bonus du musée.
  - `invite` : vrai si le joueur a rejoint la partie d'un autre.
  - Le lobby borne chaque nombre avant de payer. Un abandon n'envoie pas `fin`.
- `retour()` : le joueur a touché « Retour sur l'île » ou a abandonné. Le cadre est déjà retiré.
- **Île vivante (V3.23) : `musique(m)`** : message `{ ile: 'musique', combat }`, envoyé quand une vague commence (`combat: true`) ou finit (`false`) ; le lobby joue la musique du jeu (thème héroïque) et la fait monter pendant la vague. Annoncé par `'musique'` dans `IleDesCinq.accepte`. Un lobby d'avant l'ignore.
- `reglages(m)` : un réglage a changé en partie, `{ snd, mus, fire, aj, cam, devOpt, tuto }` (V3.12 : `snd` est un vrai booléen quand on le change dans l'onglet Paramètres, `cam` la vitesse de la caméra) ; V3.6 : `{ devBascule: true }` = 5 touches sur le numéro de version des réglages de la carte : le lobby bascule le mode dev et répond par `IleDesCinq.dev(vrai|faux)` (message `{ ile: 'dev', v }`). `tuto: true` = partie guidée finie ou passée.
- `arme(m)` : `{ arme }`, l'arme a changé en partie. Depuis la V2.0, il part aussi après l'écran de choix du début (l'arme n° 1 choisie). Dans `fin(m)`, `arme` est l'arme en main à la fin.
- `etat(d)` : multi seulement, l'état complet du joueur, dix fois par seconde au plus.

## La paie
Le jeu ne connaît ni l'or céleste ni les éclats. À la réception de `fin`, le lobby paie, puis appelle `IleDesCinq.paie([{ t: '+165 or céleste', fort: true }, …])`. Le jeu écrit ces lignes sur son écran de fin, **en texte seulement** (douze lignes au plus).

## Le multi
Le jeu ne voit pas le réseau : le lobby fait le facteur, comme pour Dernier Toit.
- Jeu → lobby : `etat(d)`, à publier tel quel dans le salon.
- Lobby → jeu : `IleDesCinq.pairs(liste, moi)`, dix fois par seconde, avec les **autres** joueurs qui sont dans ce jeu : `[{ id, nom, heros, rang, depuis, etat }]`, et `moi = { id, nom, depuis }`.
- Le jeu choisit seul son hôte (la partie la plus ancienne), recopie son état, lui envoie ses actions, et reprend la partie si l'hôte s'en va.
- **V3.5, pings** : l'état que le jeu envoie (message `etat`) porte un champ facultatif `pg` = `{ n, t, x, y, z }` (même forme qu'au lobby : `n` entier qui monte à chaque ping, `t` ∈ `ici arrive aide danger attaque repli`, point du monde en mètres) pendant 7 s, puis `null`. Le jeu lit celui des autres dans l'`etat` de `pairs` (contrôles : `n` entier, `t` connu, nombres finis de moins de 2000, 12 pings au plus). Le lobby n'a rien à faire d'autre que de passer l'état tel quel ; le jeu lit aussi `nom` de chaque pair de `pairs` pour son pseudo. Une version plus ancienne ignore `pg`.
- **Effets (chantier « effets », 5/12)** : champs facultatifs, une version d'avant les ignore sans planter (et ne lit plus que `pu`, dont la forme n'a pas changé). Présence de chaque joueur : `fx` = `{ clé: nombre }` (les effets qu'il a pris, `null` s'il n'en a pas ; l'hôte le met dans le héros de l'invité pour tout ce qui touche les ennemis) et, dans `fs` de fin, `ef` (nombre d'effets pris). État de l'hôte (`snap`) : `pu` = les orbes d'effet `[0, x, z, t, id]` ; `og` = orbes ramassées depuis le début de la partie ; `op` = qui a ramassé la dernière (`h` l'hôte, l'identifiant d'un invité, `b`+nom d'un bot) ; `cx` = vie max du cœur (Charpentier). L'ancien champ `bf` (bonus temporaires) n'existe plus. Un invité qui lit `og` plus grand que ce qu'il a vu reçoit un choix de plus ; au premier état reçu, `og` choix de rattrapage. Rien de nouveau pour le lobby : ni messages, ni sauvegarde (les effets ne se gardent pas d'une partie à l'autre).
- Tout ce qui vient de `pairs` vient d'autres téléphones : le jeu vérifie chaque valeur et n'en écrit aucune comme du HTML.

## Neutre (V16.2, 1/12/2026)
Contrat : `atelier/docs/CONTRAT-NEUTRE.md`. Un héros ou une arme peut ne porter **aucun élément** : la clé `'neutre'` (nom « Neutre », couleur `#a3a3ad`, palette 3D grise dans `K.EL.neutre`). Aucun numéro de version ne change ici ; `IleDesCinq.accepte` gagne `'neutre'` et `'elArmes'`.
- `opts.elHeros` : peut valoir `'neutre'`. Le héros garde sa clé (kit, voies, modèle, nom) et prend l'élément neutre : compétence et ultime gardent leur mécanique et leurs chiffres, font des dégâts neutres (×1 contre tout, aucun effet d'état : ni brûlure, ni ralenti, ni poison, ni soulèvement ; l'étourdissement de l'Onde de choc et de la charge de Roc, le ralenti du Sanctuaire sont du kit, ils restent), les passifs qui viennent de l'élément (chaîne de Volt, éclats de Braise, poison de Sylve, ralenti d'Ondine, Vent) n'agissent pas, le Renfort pose des défenses neutres sans spécialisation.
- `opts.elements` : `{ arme: élément }`, `'neutre'` permis. Une arme neutre : dégâts de l'arme, balles sans effet d'élément (ni traversée ni soulèvement du Vent), pas de branche « Élément des balles », **aucune maîtrise** (`opts.maitrise.neutre` est ignorée), pas de teinte d'ultime. Les améliorations du marchand d'armes en partie (explosion, ricochet, chaîne, brûlure achetées avec l'or) ne dépendent pas de l'élément : elles restent.
- **`opts.elArmes`** : `{ arme: ['neutre', 'feu', …] }`, les éléments achetés pour chaque arme (`'neutre'` toujours permis, même absent de la liste ; une arme qui manque à l'objet ne propose que Neutre). L'écran du choix des 3 armes affiche sept pastilles (Neutre et les six) ; celles qui ne sont pas dans la liste de l'arme sont grisées avec un cadenas, et les toucher dit « <Élément> : pas encore acheté pour cette arme. Achète-le au Hall des éléments, sur ton île. ». Élément par défaut d'une arme : `opts.elements[arme]` s'il est dans sa liste, sinon `'neutre'` (plus d'élément du héros par défaut, plus d'éléments tous différents : deux armes peuvent porter le même). `opts.ouverts` est ignoré quand `elArmes` est là ; absent : comme avant (six pastilles, `ouverts`).
- **Prédilection** (+10 %) : seulement si l'élément de l'arme est celui du héros et pas neutre (étoile ★ jamais sur Neutre).
- **Multi** : un joueur neutre se voit gris chez les autres. Dans le codage réseau, l'Île code les éléments par leur rang ; **`ELS` ne change pas** (six éléments : héros, ennemis, faiblesses) mais on code avec `ELV = ELS + 'neutre'`, donc `neutre` = **rang 6** dans : la présence `ce` (chaîne, `'neutre'` accepté), `aw` / `aL` (arme en main, choix des armes), et dans l'état de l'hôte : orages (`sm`), zones de héros (`hz`), éléments des défenses et des ruines (`tw`, `ru`). Ennemis, vagues annoncées et file restent codés par `ELS` (jamais neutres). Une version d'avant qui reçoit le rang 6 ne reconnaît pas la valeur : une arme d'un coéquipier est ignorée, une défense neutre de Renfort est perdue chez elle ; tous les joueurs d'un salon doivent avoir la même version.
- Bots, esclaves, page seule : rien ne change (ils gardent l'élément de leur clé ; simulation à graine fixe identique).

## Les tables
`IleDesCinq.tables` donne des tables tirées des règles à la construction, pour les textes du lobby : `ELS`, `EL`, `BEATS`, `CAMPK`, `CAMPS`, `CAMPT`, et depuis la V1.1 `BAL` (réglages communs : arme, critiques, kits des héros), `BALN` (mode normal ; `BALN.waves` = 20), `KIT` (`skill`, `ult`, `tag` de chaque héros), `KINDS` (les types d'ennemis ; `KINDS[clé].n` = le nom), `CAMPN` (4 niveaux par type) et `CAMPW` (20 vagues par niveau). Les tables passent entières, en JSON : les fonctions n'y sont pas. La liste est dans `src/TABLES` : une ligne de plus suffit pour en ajouter une.

**V2.1** : six éléments. `ELS` = `feu, eau, bois, terre, elec, vent` (l'ordre compte pour le multi : ne rien insérer avant `vent`) ; `EL.bois.n` = « Nature » ; `EL[x].role` = le rôle du héros ; `BEATS` = la boucle à six (Eau › Feu › Nature › Vent › Terre › Élec › Eau) ; `BAL.strong` = 1,5 (×0,75 dans l'autre sens, ×0,5 pour un boss, ×1 contre le même élément) ; `BAL.predi` = 0,1 (prédilection) ; Zéphyr : `BAL.zephCd` 14, `zephLen` 8, `zephPush` 6, `zephFar` 30, `zephK` 0,2, `perceDmg` 90, `perceR` 1,5, `perceLen` 110 ; balles de Vent : `ventLift` 0,6 s. **V2.2** : colonne Vent de la campagne, `CAMPS.vent` = `'tou'` (le Tourbillon : toutes les 3 s, une bourrasque pousse de 3 m vers le cœur les ennemis à 7 m de lui) ; `campagne: { el: 'vent', l }` est accepté, avec sa carte (îles balayées par les rafales). Chaque type d'ennemi a un rôle : `KINDS[clé].r` (`Combattant`, `Tank`, `Assassin`, `Tireur`, `Mage`, `Support` ; la Graine n'en a pas), et le « Tireur » ennemi (`rng`) s'appelle maintenant « Mage ». Les réglages des voies et des rôles sont dans `BAL` (`gardR`… `touCd`).

## Les voies (V2.2)
Le kit de base ne change pas, la voie le modifie. Chiffres de base du jeu ; les cases du lobby s'y ajoutent.
| Héros | Voie a | Voie b |
|---|---|---|
| Roc | **Gardien** : Rempart large (7 blocs) ; les alliés à 2 m (+`spA1`) de lui prennent −30 %. `spA2` : il renvoie deux fois les coups reçus au contact. | **Avant-garde** : le Rempart devient une charge de 6 m (+`spB1`), recharge 18 s, qui blesse et renverse. `spB2` : renverse aussi à 4 m de l'arrivée. |
| Sylve | **Colosse** : +60 PV (+`spA1`). `spA2` : chaque balle qui touche à moins de 7 m la soigne de 2 PV. | **Plongeur** : les Ronces la font bondir jusqu'à leur point de chute (8 m, +`spB1`). `spB2` : quand un ennemi empoisonné par elle meurt, son poison passe à 3 voisins. |
| Volt | **Lame** : +30 % (+`spA1`) sur une cible seule (personne à 5 m). `spA2` : ses balles et l'Éclair achèvent sous 15 % de vie. | **Escarmoucheur** : chaque élimination rend 25 % (+`spB1`) de la recharge de l'Éclair. `spB2` : une élimination par l'Éclair le relance. |
| Braise | **Artilleur** : portée des balles +25 % (+`spA1` m), Brasier lancé 8 m plus loin. `spA2` : les flammes du Brasier et des Météores durent 4 s de plus. | **Mage de bataille** : une aura brûle à 3 m (+`spB1`) autour de lui. `spB2` : −25 % de dégâts reçus. |
| Ondine | **Soigneuse** : la Marée soigne +30 % (+`spA1`). `spA2` : elle pose un bouclier de 30 PV (8 s) sur elle et les alliés touchés. | **Entraveuse** : la Marée immobilise 1,5 s (+`spB1`) au lieu de repousser. `spB2` : le Déluge immobilise tout ce qui marche à son arrivée. |
| Zéphyr | **Sniper** : +15 % (+`spA1`) au-delà de 40 m. `spA2` : après 1,2 s sans tirer, le tir est chargé (×1,5, perce l'armure). | **Mitrailleur** : +10 % de cadence (+`spB1`) en courant. `spB2` : la cadence monte jusqu'à +30 % en 3 s de tir continu. |

**L'ultime teinté** : l'ultime garde son effet et gagne celui de l'élément de l'arme en main (rien de plus si l'arme est de l'élément du héros) : Feu, brûle ; Eau, ralentit ; Nature, empoisonne ; Terre, étourdit ; Élec, foudroie ; Vent, soulève les petits. Les Gardiens de Sylve tirent alors des flèches de cet élément.

## Ce qui est garanti
- **V2.0 (25/11/2026)** : le jeu ouvre lui-même deux écrans à lui, sans rien demander au lobby : le choix des 3 armes au début de la partie, puis la vue du ciel entre deux vagues (30 s, ou moins quand tous sont « Prêt »). L'interface, les messages et la paie ne changent pas ; `duree` reste le temps de jeu réel de ce joueur (les écrans de choix et du ciel en font partie, comme l'ancienne préparation).
- Les **commandes universelles** : mêmes boutons aux mêmes endroits qu'au lobby (mini-carte en haut à gauche, chiffres en haut à droite, quart de rond Action / Saut dans le coin, Sneak, Compétence, Ultime le long de l'arc). Depuis la V1.2, ce jeu ajoute un cinquième bouton sur l'arc, **Renfort**, au-dessus de l'Ultime (choix de Frédéric, 24/11). Rien à faire côté lobby.
- **Vingt vagues** en Normal et en campagne, dix en Difficile (`BAL.waves`).
- Les messages vers le lobby portent tous la clé `ile` ; ceux du lobby aussi (`pairs`, `paie`, `encoche`).
- Le pont n'écoute que son propre cadre : un message venu d'ailleurs est ignoré.

## Squelette (écran de fin commun, vagues jouées, stats ; chantier du 1/12/2026)
Contrat : `atelier/docs/CONTRAT-SQUELETTE.md`. Aucun numéro de version ne change ici ; tout ce qui suit est **ajouté** : une version d'avant du lobby continue de marcher telle quelle.
- **L'écran de fin** est l'écran commun `FIN` (`atelier/commun/fin.js`) : il remplace l'ancien `#end`. Le jeu l'ouvre tout de suite (« Calcul des gains… »), puis envoie `fin` (une seule fois par partie). **Le lobby paie et répond `IleDesCinq.paie(lignes)`** comme avant ; le jeu passe les lignes à `FIN.gains`.
- **Lignes de gains lues** (chaque ligne garde `{ t, fort }` ; une version d'avant du lobby n'envoie que ça et s'affiche comme une ligne de texte) : en plus `cle` (`'or' | 'eclats' | 'premier' | 'debloque' | 'butin' | 'mult' | 'reprise' | 'ramasser' | 'autre'`), `lab` (le libellé), `val` (un nombre, qui monte au compteur, ou un texte), `unite` (après le nombre), `note` (petite ligne sous le libellé). Douze lignes au plus ; tout est du texte, jamais du HTML.
- **Bouton** : « Retour au lobby », seul, en victoire comme en défaite : il envoie `retour`, comme « Retour sur l'île » avant lui. Plus de « Rejouer » dans le lobby (« Rejouer » ne reste qu'en page seule, hors du lobby, avec la ligne « Partie d'essai : rien à ramener au lobby. »).
- **`opts.records`** (facultatif, `{ normal: n, hard: n }`) : les meilleurs scores du joueur, en **vagues tenues** par mode (`save.rec` du lobby). Si le jeu en reçoit, l'écran de fin affiche « Nouveau record » quand le joueur a tenu plus de vagues. Absent : pas de record affiché.
- **`fin.joue`** (facultatif) : `{ debut, n, total }`, seulement quand le joueur a **rejoint une partie déjà lancée** : `debut` = la première vague jouée en entier (une vague compte si le joueur était là à son début : arrivé pendant la vague 9, elle ne compte pas, la 10 oui), `n` = combien de vagues il a jouées (la dernière comprise, même perdue), `total` = les vagues de la partie du point de vue de l'hôte (20 ou 10 sur une victoire, sinon la vague où elle s'est arrêtée). **Absent = toute la partie** (solo, hôte, ou arrivé avant la première vague). Dans ce cas **`passees`, `unites` et `boss` ne comptent que ses vagues** : `passees` = ses vagues repoussées, `unites` = leur valeur (niveau de la dernière moins niveau d'avant la première, soit 1,79 par vague en Normal), `boss` = les boss tombés pendant elles. Pour un joueur arrivé au début, rien ne change. Le lobby borne la paie à `joue.n` vagues et peut donner un bonus de victoire au prorata `n / total`.
- **Rejoindre en cours de partie** : le jeu le permet déjà, sans rien demander au lobby : celui dont la partie est la plus récente devient invité, recopie l'instantané de l'hôte (vague, défenses, ennemis, bourses) et joue la suite (tests : `tests/runfin.js`, Bob rejoint pendant la vague 4 d'Ana). Le mode (Normal / Difficile) suit celui de l'hôte ; **la campagne et son décor ne suivent pas** : il faut rejoindre avec le même niveau.
- **Stats de fin** : ennemis tués, durée, morts, puis « vagues tenues », « défenses posées », « pièces dépensées » (l'argent de partie n'apparaît que là, jamais dans les gains). À plusieurs, chaque joueur publie `fs` dans l'état multi (champ facultatif de la présence, ignoré par une version d'avant) : `{ mo: morts, du: durée, vg: vagues tenues, par: { <joueur>: [tués, or dépensé, défenses posées] } }` (`par` n'est donné que par l'hôte, qui compte pour tous). L'écran compare les joueurs en colonnes ; un joueur qui n'a rien envoyé a des « — ». Le message `etat` reste dans la taille permise (`opts.multi.max`).
