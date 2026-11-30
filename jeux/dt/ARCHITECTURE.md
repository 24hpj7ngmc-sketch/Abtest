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
- `node tests/tout.js` : tout (~15 min) ; `node tests/tout.js vite` : règles seules (~1 min).
- `tests/empreinte.js` : rejoue 7 parties fixes et compare l'état final au chiffre près. **Tout changement voulu des règles** se fait dans un commit à part, avec `--ref`, et se dit dans le message. (V6.0 : les sept parties ont été refaites, l'immeuble est un rectangle de 52 × 26 m ; V5.8 : les cinq parties « Ils s'échappent » avaient été refaites, les deux « Ils arrivent » sont restées identiques au chiffre près.)
- `tests/fuitetest.js` (V5.8, règles, ~1 s) : l'avenue géante, les attaquants, la charge. `tests/banc.js` (V5.8, banc) : un joueur simulé joue des parties à la suite (`node tests/banc.js 0.6 10 1`) et donne la partie de la première victoire.
- `tests/images.js` (21 situations 3D, temps et hasard figés) et `tests/ecrans.js` (14 écrans d'interface) : comparent au pixel près aux références `tests/images-ref/` et `tests/ecrans-ref/` (faites le 28/11, en V5.6, après avoir regardé les images ; `--ref` pour les refaire après un changement voulu, ou quand les modèles communs de `gfx/models/` changent).
- Les autres : règles (v15test, herotest, v39sim, baltest…) et page (v15ui, armes, armes2, menutest, devtest, climbtest, shoptest, ziptest, v37test, variantes, herofx, sndtest, sprinttest, portee, lobbytest, synchrotest, guidetest, multitest, couleurarme, elheros, elsorts ; V5.6 : `v56regles` (règles) et `v56page` (page : arme neutre, sons des sorts, bouclier des alliés, marche)).

## L'historique
- `git log` (dépôt local depuis le 20/11) ; `NOTES.md` : toutes les versions, avec les mots de Frédéric ; `CONTRAT-NETTOYAGE.md` : les règles du nettoyage ; `LOBBY.md` : le contrat du branchement au lobby (V4.1) ; `PASSATION.md` : la passation à Claude Fable 5.2 ; `BRANCHEMENT.md` : le plan pour le brancher au lobby.
