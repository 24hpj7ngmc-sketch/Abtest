# Rapports du master qualité

Un rapport par ménage, le plus récent en haut.

## Ménage du 30/12 · V27.2

Demande : « un gros tri, un bon gros rangement, une mise à jour, les codes morts ». `centre/` laissé à son propre fil. Rien ne change pour le joueur.

- **Retiré** : 65 règles de style mortes dans l'île, 7 dans L'Île des Cinq, 3 dans Dernier Toit, 2 dans l'Atelier (anciens panneaux Hall, éléments, Marchand, coffre, ancien menu DEV) ; noms jamais lus (`toit2`, `l4BatLieu`, `l4PersoMesh`, `l3EnChantier`, `ldvNb`, `ipOn`, quelques variables, `TYPES` dans `livraison/`).
- **Preuve** : les règles restantes sont les mêmes, dans le même ordre ; aucun nom manquant nouveau (`tsc --checkJs` avant / après).
- **Rangé** : `atelier/NOTES.md` passe de 90 à 25 Ko, les versions V21.6 à V25.9 sont dans `docs/HISTORIQUE.md`, avec une table « Où retrouver un sujet ». 34 fichiers du lobby manquaient dans `atelier/src/LISEZMOI.md`. `README.md` complété.
- **Test réparé** : `dessin/test.js` prenait pour une erreur la lecture de `a-jour.json` en `file://`.

**Tests** (190, avant et après, mêmes machine et outils) : aucun raté dû au ménage. Rouges avant comme après :
- `runroue` (« sans » puis Annuler : la hauteur du terrain diffère), `runsanctuaire` (+150 or du coffre du jour) ;
- `ecrans` de Dernier Toit : 12 captures sur 14, de 74 à 300 pixels (déjà signalé le 22/12) ;
- l'Atelier : `interface` (ne trouve plus une tuile), `outils` (2), `page3d` (« Bestiaire de Mars » coupé dans sa tuile), `volet` (1).

**Au hasard, verts ou rouges avec le même code** : `runabsence`, `runabsence3` (une récolte de la Carrière arrive ou non pendant le test), `runnuage`, `runvagues`, `runtouche` (temps de calcul), `rungains`, `runperso`, `armes2`, `sprinttest`.

**Gardé exprès** : les deux sortes d'îles ; les fonctions que seuls les tests appellent (`palVoir`, `ileVie`, `pastListe`, `heroLigne`, `CAMPN`…) ; les palettes répétées des modèles communs (trois copies, vues aussi par l'Atelier) ; `tm` de `musique.js` et `CAMPW`.

**Images de `claude/`** (196 fichiers, 193 Mo) : supprimées le 30/12 avec son accord, aucune page ni aucun test ne s'en servait ; elles restent dans l'historique (commit `1edeb54`).

**Pas vérifié** : un vrai iPhone.

## Ménage du 09/12 · V22.3

- **Départ** : `main` à la V22.2 (commit `4ccaa8c`). **Arrivée** : V22.3 (commit de publication `2486248`, suivi de ce rapport).
- Branche de travail : `claude/grand-menage-v21-9-wxwth4`, un commit par sorte de travail (réparations, tests, nettoyage, rangement).

### 1. Les séries

**Au départ** (`python3 qualite/tests.py complete tout`, 74 min, commit `4ccaa8c`) : **175 verts sur 189**. 13 rouges et 1 fragile.

| Série | Test | Cause | Réparé |
|---|---|---|---|
| garde-fou | Dernier Toit collé dans le lobby | `esbuild` absent de `/opt/npm-tools` : Dernier Toit sortait non minifié | environnement (installé) ; le jeu était juste |
| l'île | runpaliers (1) | il lisait la caméra 2,5 s après `palVoir`, avant que le paysage soit refait | le test attend `PAY.dirty` et `PKS.refaire` |
| l'île | runmultiok (2) | Chromium vide parfois le stockage local au rechargement | test : témoin, jusqu'à 3 essais |
| l'île | runcrew (1) | la page de test ne retirait plus les polices Google (texte changé avec Fira Sans) : requêtes vers l'extérieur | `outils/mk3d.py` (expression régulière) |
| l'île | runabsence (3, plantait) | île neuve sans Marchand depuis la V19 ; décompte « seule » | test (l'Arsenal, lignes sans `tel`) |
| l'île | rundragon (1) | **vrai bug** : le dragon passait à travers les géants | jeu (`lobby/dragon.js`, voir § 4) et test |
| l'île | runjeux (1) | « sorte: 'essai' » = les îles d'essai, pas un jeu | test |
| l'île | runyaller (plantait) | grille du relief 241 × 241 depuis la V19.6 | test (lit `VW`, `VC`, `VH`) |
| l'île | runnuage (fragile) | l'état lu après l'appel automatique du crew | test |
| Dernier Toit | multitest (3), joueurstest (2) | noms à 24 caractères depuis la V19.2 | tests |
| Dernier Toit | images (21) | références de la V8.3 (lumière commune changée depuis) | références refaites (§ 5) |
| Dernier Toit | ecrans (plantait) | `sharp` introuvable : `qualite/tests.py` n'ajoutait `/opt/npm-tools` que si NODE_PATH était vide | `qualite/tests.py` ; références refaites |
| l'Atelier | dessin/test.js (1, plantait) | le requin n'est plus dans les 12 cartes de l'accueil (modèles ajoutés depuis) | test (« Tout voir ») |

Les séries faisaient croire « vert » à un test qui plantait sans ligne « RATÉ » : `outils/un-test.sh`, `jeux/ile/tout.sh` et `vite.sh` lisent maintenant le code de sortie (« PLANTÉ (code n) »).

Tests rendus moins fragiles en chemin (verts seuls, rouges sous charge) : `runyaller` (attend la page), `runbebes` (compte les coups reçus et non les tirs ; rouge aussi au départ), `dessin/test-outils.js` (30 s pour enregistrer un dessin de la Planche).

**À l'arrivée** : voir § 7.

### 2. Les agents sur le terrain

Deux agents ont joué le vrai jeu (Chromium, 844 × 390 tactile, vrai three.js r128, rendu logiciel) sans toucher au dépôt.

**Les jeux et l'Atelier** (`/home/user/terrain/jeux/LISTE.md`, 152 captures dans `shots/`) :
- 4e règle du « ? » coupée (`slice(0, 3)`) → 4 au plus (`lobby/jeux.js`, `JEUX-CONTRAT.md`) ;
- L'Île des Cinq : le Guide sous l'ATH → `#guideV { z-index: 3 }` ;
- retour d'un jeu : nez à la tour de la Citadelle (`13-carte-portail.png`, `38-ile-retour-win.png`) → réveil tourné le long de la cour, vers la porte (`G.reveil.yaw`, `lobby/portails.js`) ;
- grande carte : les deux portails se recouvrent → toucher encore passe à l'autre ; bulle hors de l'écran → sous le point ; noms coupés au bord → rentrés dans le rond (`11-grande-carte.png`) ;
- textes : « la arsenal en prépare », « Tes 1 arme », « Étoile de Ondine », « niveaux de Eau » → corrigés (`ptDe` devient une fonction) ;
- règle du Dernier Toit fausse (« ne les laisse pas filer… ») → corrigée (`jeux/toit.js`) ;
- Direct de l'Atelier : « Maintenant » sur une étape vieille de deux jours → seulement pendant un travail en cours.

**L'île** (`/home/user/terrain/ile/LISTE.md`, 234 captures dans `shots/`) :
- A1 : niveau 6 de l'île d'essai, on arrivait dans la fontaine (`essai-p6-01-arrivee.png`) → devant elle ;
- A2, A3 : compteur DEV par-dessus les menus, triangles d'une vignette → caché sous les panneaux, chiffres de la scène (`LRI`) ;
- A4, A9 : voir plus haut (réveil, carte) ;
- A5 : palier 3, la Taverne posée sur l'escalier du Sanctuaire (`essai-p3-b-sanct42.png`) ; A6 : palier 6, la porte du Sanctuaire 22 m sous sa cour (`essai-p6-b-sanct14.png`) → une porte inaccessible s'ouvre aussi au pied des murs, à leur niveau (`lobby/boucle.js`). Les bâtiments ne sont pas déplacés (sauvegardes et plan des vraies îles).

Revérification sur la branche : voir § 7.

### 3. Laissés tels quels (doutes, ou voulus)

- « Compétence » dépasse de 3 px de son rond (A8) : mesuré avec la police de secours de Chromium (les polices Google sont bloquées ici) ; à voir sur l'iPhone avant de toucher l'ATH commun.
- La roue : le « B » de « Bâtiments » sous un rond (A10) : c'est le curseur, sous le doigt.
- « Esclaves » (L'Île des Cinq), « VICTOIRE » avec « Aucune journée tenue » (fin forcée en DEV), « Pendant ton absence » après une minute, « Rejoindre » à code vide (affiche un message), boutons à deux appuis à 420 ms (justes à 60 img/s), caméra qui entre dans les murs, rochers des coins du plan G : notés, rien changé.

### 4. Les deux décisions

- **Le dragon et les géants** : sa trajectoire monte au-dessus de chaque bâtiment, pattes au moins 8 m au-dessus du toit (`drgToits`, `drgBas`), et redescend ailleurs (on peut toujours le toucher) ; refaite quand un bâtiment change. Hauteurs mesurées : Hall 83,4 m, Hall des éléments 80,4, Arsenal 68,1, Sanctuaire 59,6.
- **`matVerse`** : retiré (jamais appelé). Le stock personnel reste au joueur, sert après la caisse et le suit s'il part.

### 5. Le nettoyage (un commit par sorte)

- Code mort : `matVerse`, `TPLOT` (île) ; `guideNear`, `GUIDER`, `fxPoseTout`, `btnUlt`, `GLASS` (Dernier Toit) ; `vignetteStudio`, `trianglesFormeStudio` (Atelier) : **68 lignes retirées** (commit `d3f92e8`).
- Doublons : la feuille des retouches de l'Atelier reprend celle des scènes. Aucun doublon exact dans l'île, L'Île des Cinq ni Dernier Toit ; ceux entre la page de l'Atelier et la Planche sont gardés (deux pages séparées).
- Travail par image : les obstacles de l'île (5 826 cercles au palier 6) étaient refaits deux fois par image → une fois par image (`LOBC`), et la marche ne teste que ceux à portée du pas.
- Dernier Toit : **21 images 3D sur 21 identiques au pixel près** avant et après (références prises au commit de départ). Écrans : seul le numéro V8.4 change.
- Gardé exprès : l'ancien code des vraies îles (barre et sélecteur d'armes, menus bleu nuit, `PLAN`, `planPlace`, `roadPlan`), `CAMPN`, `heroLigne`.

### 6. Le rangement

- `atelier/NOTES.md` : 111 Ko → 29 Ko (l'état d'aujourd'hui, les versions V21.6 à V22.3) ; le reste en tête de `atelier/docs/HISTORIQUE.md`.
- `atelier/tests/anciens/` : aucun nouveau test à y ranger (tous passent ou servent).
- Branches déjà fusionnées dans `main` : le serveur refuse leur suppression depuis cette session (403). **À supprimer à la main** : `claude/atelier-direct-tab-erew7c`, `claude/inspiring-goldberg-h8tsuo`, `claude/inspiring-mayer-s1vvg3`, `claude/studio-atelier-game-creator-4knj25`, `crew-celeste`, `effets`, `fix-sauvegarde`, `geants`, `ile-vivante`, `iles-essai`, `qualite`, `ressources`, `socle-packs`.

### 7. À l'arrivée

**Série complète** sur la branche (commit `80fb6ad`, 59 min) : **179 verts sur 189**. Puis :
- les 3 rouges du garde-fou (page publiée, numéro de version, pages de l'Atelier) : attendus avant `publier.sh` ; après publication, **garde-fou : OK (20 contrôles)** ;
- `runbascule` (rouge, régression **du test**) : Chromium vide le stockage des pages `file://` au rechargement, bien plus souvent depuis que la page de test ne charge plus les polices de Google → servi en `http` ; vert 3 fois sur 3 ;
- `runaj` (L'Île des Cinq, plantait sur une variable retirée en V16.1 ; invisible tant que la série ne lisait pas le code de sortie) → réparé ;
- `dessin/test.js` (plantait dans la Planche : le panneau lu pendant qu'il se fermait) → le test attend le panneau posé ; Planche verte seule ; les parties de l'Atelier qui suivent (Retoucher, Page 3D, Volet, Studio), jamais lancées jusque-là parce que la Planche plantait avant : **656 OK, 0 raté** ;
- fragiles (rouges dans la série, verts seuls) rendus plus solides : `runplace` (http), `runvillageg` (attend l'annonce), Dernier Toit `armes2` (son rendu deux fois) ; `runessai` laissé tel quel (vert seul ; il joint un faux serveur local, qu'une page `http` inventée ne peut pas joindre).

**Les agents, sur la branche** (`/home/user/terrain/ile/VERIF.md`, captures `v-*.png`) : les 8 points corrigés sont **OK** ; une île neuve, un aller-retour par les deux portails et un bâtiment ouvert : aucune erreur, rien de nouveau.

**Poids** (`node qualite/poids.js note`, comparé à la V18.8) :

| | V22.2 (départ) | V22.3 | depuis V18.8 |
|---|---|---|---|
| index.html | 3 710 Ko | 3 712 Ko | +7,7 % |
| téléchargé (gzip) | 1 206 Ko | 1 207 Ko | +7,4 % |
| page de l'Atelier | 2 193 Ko | 2 192 Ko | +15,8 % ⚠ |
| mémoire JS | 41 Mo | 40 Mo | +17,6 % ⚠ |
| triangles / dessins par image | 184 918 / 247 | 184 918 / 247 | 0 % |

Le ménage ne change presque pas le poids (le code retiré est petit) ; les deux ⚠ viennent des versions V18.9 à V22.2 (l'Atelier, la charte, le plan G), pas d'ici.

### 8. Ce qui reste

- **Pas vérifié** : un vrai iPhone (GPU, Safari, son), le **multi à deux** (crew, visite, invité : le banc de test des agents ne s'est pas connecté), une vraie partie complète (20 vagues, 10 jours : trop lent en rendu logiciel), améliorer, poser un bâtiment, poser un décor par la roue, ouvrir le coffre du jour à la main.
- Tranché par Grand Dieu tout-puissant, fait en **V22.4** : « Compétence » rétréci pour rentrer dans son rond ; le Guide ne s'ouvre plus tout seul sur une île d'essai. Encore à trancher : le mot « Esclaves » ; au palier 3, la Taverne posée sur l'escalier du Sanctuaire (la porte s'ouvre désormais au pied des murs, mais les deux bâtiments se touchent).
- Les 13 branches déjà fusionnées (§ 6) : à supprimer à la main.
- L'environnement des séries doit avoir `esbuild` et `sharp` dans `/opt/npm-tools` (`npm install --no-save` y efface playwright : installer les trois ensemble).
