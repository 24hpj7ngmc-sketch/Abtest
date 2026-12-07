# Le socle des packs (essai des packs gratuits) : contrat

Commande : `claude/prompt-socle-packs.md` (projet Claude « Jv », master créa, 7/12/2026) ; fabriqué par le master prod 7 (branche `socle-packs`).

## Où l'essai s'allume
- `packsVoulu()` (`src/lobby/packs.js`) : seulement quand la sauvegarde chargée est une île d'essai (`ESSAI.essai()`) **à soi et « au maximum »** (`sorte: 'mien'`, `depart: 'max'`) **ou le perso d'essai d'un pote** (`sorte: 'pote'`), et que le bouton DEV « Essai des packs » n'est pas sur « non » (`localStorage['ile5-packs'] === '0'`, dans le téléphone, partagé par toutes les sauvegardes, jamais dans `save` ni sur le réseau). `window.__nopacks` le coupe (tests).
- **Jamais sur une vraie île** : là, rien ne change (le seul ajout visible est le compteur, en mode DEV) et rien de `packs/` n'est lu.
- `packsTick` (appelé par `lobbyTick` après `payTick`) l'allume quand le paysage est prêt (`PAY.dirty` à 0 : rivières et routes connues), l'éteint sans recharger.

## Ce qui change quand il est allumé
- **Le relief de base (V19.5)** : plus de couche à part (`PKS.nh` n'existe plus). `pksCollines(évolution)` dessine le relief de base d'une évolution (collines vertes de 20 à 29 m autour du village, depuis 45 m avant le bord du cœur plat jusqu'au bord de l'île ; prés ; vallées le long des rivières d'aujourd'hui et de celles que la montagne donnera ; rien près des routes, parcelles, bâtiments, Citadelle, montagne). `packsRelief('pose' | 'grandir' | 'base' | 'plat')` le met **dans le relief du joueur** (`TH`, sauvegardé, envoyé aux potes) : posé une fois à l'allumage chez le chef (`save.relief` = l'évolution posée), complété quand l'île évolue (`grandir` : ce que le joueur a sculpté reste). **La Pelle** monte à 30 m quand l'essai est allumé (`tMax()`, `TMAXP` ; 10 m ailleurs ; relecture jusqu'à `TMAXL` = 32) et son sous-menu gagne « Tout à plat » et « Relief de base » (deux appuis : « Sûr ? »), chez le chef seulement (`packsPelleMenu`). Couleur : quand l'essai est allumé, `terrDraw` calcule la roche et la neige sans la partie haute de `TH` (collines vertes). L'essai éteint, le relief reste (c'est le terrain du joueur).
- **Le sol** : `terrM.material.map` = une texture d'herbe (UV du terrain / 9, répétée ×1,8) ; l'ancienne est gardée (`PKS.sol0`) et remise à l'extinction.
- **Le paysage d'aujourd'hui** laisse la zone libre (`payScatter` : `packsDans(x, z, 4)`).
- **La forêt** (`PKS.foret`) : bosquets, arbres isolés, sous-bois, rochers ; touffes autour du joueur (35 m, grille fixe de 1,8 m). Obstacles : `PKS.obs` (troncs, rochers), lus par `lobCercles`.
- **La forêt allégée (V19.3)** : trois niveaux de détail, tous faits au chargement (rien de plus à télécharger). Tuiles de 40 m (`PKS.tuiles`, objets et matrices prêts).
  - « loin » : toute la tuile fondue en un maillage (`U.loin` : feuillus = 1 carte de feuilles sur 10 agrandie, sapins = 3 cônes, troncs = prismes à 5 côtés ; une seule texture commune `pksAtlas` → 1 appel de dessin par tuile ; `U.rocs` : les rochers), découpée par le cône de la caméra.
  - tuiles voisines du joueur (centre à moins de `PKS_VOISIN` = 76 m) : leurs objets passent dans les **réserves** (`PKS.res` : un `InstancedMesh` par modèle, matière et niveau pour toute l'île) ; « près » = le modèle entier à moins de `PKS_PRES` = 18 m, « moyen » au-delà (feuillus : 1 carte sur 5, 3 branches ; sapins : tronc seul ; buissons lourds : 1 carte sur 2) ; sous-bois jusqu'à `PKS_SOUS_R` = 46 m.
  - `pksRemplir` (et `pksHerbePoser` pour les touffes) ne garde que ce qui est devant la caméra (marge `PKS_MARGE`), refait quand on a marché 4 m, tourné de 0,15 rad ou changé de tuiles voisines.
  - Mesures (vue en forêt, three.js r128) : ≈ 0,45–0,55 million de triangles et ≈ 100–160 appels par image, contre ≈ 1,3–1,5 million en V19.1. `PKS.info.triVus` = `{ loin, pres, moyen, sous }`. Mesure rapide : `node tests/mesureforet.js`.
- **La nature partout (V19.4)** : hors de la zone de la forêt, `payScatter` (allumé) ne pose plus ses arbres, plantes et petits rochers (les grands pitons restent) : il les range dans `PKS.anciens` (places déjà permises : routes, rivières, bâtiments, grotte, pentes) et `pksSemer` y met un modèle des packs (arbre + 2 plantes, rocher, plante). Le masque des touffes (`pksMasque`) couvre toute l'île (ni eau, ni pente raide). Le chemin reste dans la zone de l'est. `pksPoser` pose tout (≈ 0,4 s) ; `packsPaysage` (appelé par `payScatter`) et `packsTick` le relancent quand `pksSig()` change (bâtiment posé, déplacé ou agrandi, île agrandie).
- **Le chemin de terre** : polyligne `PKS.chemin` lissée, ruban de 3,6 m posé sur le sol, bords découpés (alphaTest).
- **Le Marchand** : `packsMarchand(B, g)` (appelé par `vilView` et à l'allumage) cache le groupe d'aujourd'hui (`g.children[0]` : modèle, intérieur, marchandises, PNJ), ajoute la maison du kit (recette `build(L)` du master créa, pièces fondues par matière), remplace `cols` (cercles le long des murs), `porte` (devant la porte du kit), `marche` (aucun), `articles` (aucun), `mar` (aucun), pose le PNJ devant la porte ; tout est rendu à l'extinction (`pksMarchandRendre`). L'échelle : `min(2 × GEANT_G(L) / GEANT_G(6), 0,97 × rOf(B) / rayon du kit)`.

## Le compteur DEV (toutes les îles)
- `#pkCpt`, sous le bouton DEV, quand `save.dev` : images/s (moyenne sur 1 s), triangles et appels de dessin (`renderer.info.render`), textures (`renderer.info.memory.textures` ; « — » avec three-lite), « packs » quand l'essai est allumé. `window.__nocompteur` le cache.

## Les fichiers
- `packs/` à la racine (voir `packs/LICENCES.md`) ; adresse `PKS.url` = `window.__packsURL || 'packs/'`.
- Chargeur commun : `commun/glb.js` (`GLB.charger(url)`, `GLB.texture(url)`), r128 et three-lite ; pas encore recopié dans les jeux (`communs.sh` ne le connaît pas).
- three-lite : `alphaTest` géré (uniforme `alphaT` du shader commun).

## Tests
- `node tests/runpacks.js` (île d'essai au maximum + vraie île ; `R128=1 THREE_R128=<three.min.js>` avec le vrai three.js r128 ; `SHOT=1` : `shots/packs-*.png`).
