# Dernier Toit — architecture (V6.0 ; nettoyages du 20/11 en V4.0 et du 28/11 en V5.6)

Jeu mobile à la 1re personne (joué sur iPhone, en paysage, dans l'appli Claude) : une horde sort d'un immeuble rectangle de 52 × 26 m (V6.0 : allongé d'ouest en est, escalier au centre) et fuit par une seule avenue géante nord-sud, aussi large que lui (52 m), qui touche ses façades nord et sud (« Ils s'échappent », le mode sur lequel on travaille ; V5.8 : une part de la horde t'attaque, et un fuyard qui te croise te charge) ; l'ancien mode « Ils arrivent » (ils escaladent les façades) est gardé figé. Moteur : three.js r128 + kit 3D maison `K`, le même que le lobby et L'Île des Cinq.

## Les dossiers
| Dossier | Rôle | Guide |
|---|---|---|
| `regles/` (20 fichiers) | Les règles : immeuble, navigation, zombies dehors et dedans, le mode fuite (`fuite.js` : avenue géante, attaquants, charge), joueur, escalier, escalade, tyroliennes, armes, tourelles, héros, voies des héros, capacités, arbre. **Aucune 3D** : tournent aussi sous Node (tests). | `regles/LISEZMOI.md` (événements `S.ev`, glossaire `S`/`Z`/`p`/`P`, comment ajouter une arme, une variante, un héros, une case) |
| `affichage/` (17 fichiers) | La 3D : ciel, ville, immeuble, cloisons, zombies instanciés, armes en main, tirs, particules, tourelles, effets des héros et des variantes, le Guide (`guide.js`), les autres joueurs (`joueurs.js`). Lit `S`, traite `S.ev`. | `affichage/LISEZMOI.md` (ce qui est lu, budgets, ordre d'une image) |
| `sons/` | Le synthé WebAudio `SND` (aucun fichier son). | en tête de `sound.js` |
| `interface/` (14 fichiers + `style.css` + `page.html`) | Commandes universelles, HUD, menu, arbre, carte, DEV, tutoriel, sauvegarde, lancement depuis le lobby (`lobby.js`), fiche « Règles » du Guide (`regles.js`), le multi (`multi.js` : rôles, publication, instantané, `joueursDistants`), boucle. `pont-lobby.js` : modèle de `dt-pour-lobby.js`. | `interface/LISEZMOI.md` (commandes, cycle, sauvegarde) |
| `gfx/` | Kit `K` et moteur d'aperçu `three-lite` (partagés avec les autres jeux : ne pas modifier ici), modèles (`models/mains.js`, `models/toit.js`, `models/pnj.js` : le Guide, et `models/shared.js` : les motifs `SH` du corps des autres joueurs, repris tels quels du lobby), photos des armes (`photos.js`, généré par `outils/`). | en tête des fichiers |
| `tests/` | Les tests (voir plus bas). | en tête de chaque test |
| `outils/` | Photos des armes du menu : `node outils/photos.js && python3 outils/photos.py`. | |

Tout est collé dans **une seule portée globale** par `python3 build.py`, dans l'ordre des `ordre.txt` de chaque dossier : l'interface d'abord (`/*@UI@*/`, son lancement est différé d'une micro-tâche), puis le kit et les modèles, les règles, les sons, l'affichage. Sorties : `publie.html` (la page publiée, espaces retirés par esbuild), `test3d.html` (tests, three-lite), `regles.js` (règles seules, tests Node), `toit.html`.

## Une image
`interface/boucle.js` : entrées tactiles → `step(S, dt, inp)` (règles ; en multi, `stepInvite` chez l'invité, voir `MULTI.md`) → événements `S.ev` → `gfxEvent` (3D) et `events` (sons, messages) → `gfxFrame` (3D) → `uiTick` (HUD).

## Les tests
- `node tests/tout.js vite` : série rapide (~2 min : syntaxe, empreinte, règles courtes, `lobbytest`, `athtest`, `reprisetest`, `multitest`) ; `node tests/tout.js` : série complète (~15 min (892 s mesurées, trois agents en même temps)). Laquelle lancer quand : `NOTES.md`.
- `tests/empreinte.js` : rejoue 7 parties fixes et compare l'état final au chiffre près. **Tout changement voulu des règles** se fait dans un commit à part, avec `--ref`, et se dit dans le message.
- `tests/fuitetest.js` (l'avenue géante, les attaquants, la charge). `tests/banc.js` : un joueur simulé joue des parties à la suite (`node tests/banc.js 0.6 10 1`), pour l'équilibre (hors série).
- `tests/images.js` (21 situations 3D, temps et hasard figés) et `tests/ecrans.js` (14 écrans d'interface) : comparent au pixel près aux références `tests/images-ref/` et `tests/ecrans-ref/` (`--ref` pour les refaire après un changement voulu, ou quand les modèles communs de `gfx/models/` changent).
- Les autres : règles (`v15test`, `herotest`, `v39sim`, `baltest`, `v47regles` à `v56regles`, `multiregles`…) et page (`v15ui`, `armes`, `armes2`, `armesposs`, `athsujet`, `menutest`, `devtest`, `climbtest`, `shoptest`, `ziptest`, `lobbytest`, `synchrotest`, `guidetest`, `multitest`, `rolestest`, `elheros`, `elsorts`…) : leur première ligne dit ce qu'ils vérifient.

## L'historique
- `git log` ; `HISTORIQUE.md` : toutes les versions avec les mots de Frédéric, la passation de branchement au lobby, les vieux contrats ; `NOTES.md` : la fiche de reprise ; `LOBBY.md` : le contrat du branchement au lobby ; `MULTI.md` : le multi.
