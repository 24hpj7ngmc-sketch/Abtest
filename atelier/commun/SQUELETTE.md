# Le squelette d'un mini-jeu : ce qui est déjà fait, ce qu'on branche, ce qu'on écrit

Frédéric : « quand on crée un mini-jeu, t'as déjà tout, t'auras juste à remplir en fonction du mini-jeu » ; « je veux que l'appli soit en harmonie totale : ce squelette va être appliqué à ce qui est déjà construit, et à ce qu'on construira dans le futur ». Appliqué d'abord à **L'Île des Cinq** et **Dernier Toit** ; depuis le chantier « jeux », un jeu d'essai des tests (`tests/jeu-essai/`, jamais publié) prouve qu'une fiche suffit. Contrat d'origine : `atelier/docs/CONTRAT-SQUELETTE.md` ; détails des modules : `commun/LISEZMOI.md`.

## Les 9 morceaux
| # | Morceau | Où | Commun / propre au jeu |
|---|---|---|---|
| 1 | Écran de jeu (ATH) | `ath/ath.js` (`ath/LISEZMOI.md`) | commun, copié |
| 2 | Déplacement | `commun/marche.js` (`MARCHE`) | commun, copié ; collisions et extras (grappin, échelles…) au jeu |
| 3 | Menu de la carte | `commun/carte-menu.js` (`CARTEMENU`) | commun, copié ; la page « Partie » (réglages propres) au jeu |
| 4 | Héros, armes, Neutre, éléments | `gfx/models/*`, `mains.js`, `docs/CONTRAT-NEUTRE.md` | communs, copiés ; ce que fait un élément dans les règles, au jeu |
| 5 | Menu du portail, chargement | commandés à part (`claude/prompt-portail.md`) | — |
| 6 | **Écran de fin** | `commun/fin.js` (`FIN`) | commun, copié ; textes, stats et boutons donnés par le jeu |
| 7 | **Branchement au lobby** | côté jeu `commun/pont.js` (`PONT`) ; côté lobby **la fiche `atelier/jeux/<id>.js`** (lue par `src/lobby/jeux.js`) et `src/lobby/mini-jeu.js` (`mj…`) ; messages (`LOBBY.md` de chaque jeu) | gestes communs ; la règle de paie de chaque jeu reste au lobby |
| 8 | Multi | `…/interface/multi.js` de chaque jeu | **propre à chaque jeu** (voir plus bas) ; pseudos et pings dans l'ATH |
| 9 | Outils de test | mode dev (débloqué au lobby), vol libre (deux appuis sur Saut), faux coéquipier « Léa » (menu DEV) | présents et testés dans les deux jeux (`runfaux`, `runfin` pour le vol libre de L'Île ; `devtest`, `faux` de Dernier Toit) |

## Ajouter un mini-jeu à l'île : remplir sa fiche (chantier « jeux »)
Depuis le chantier « jeux » (`docs/JEUX-CONTRAT.md`), **brancher un jeu sur l'île = écrire une fiche**, `atelier/jeux/<id>.js` ; aucune ligne de l'île n'est à écrire pour ce qui est pareil d'un jeu à l'autre. Modèles : `jeux/ile.js` (L'Île des Cinq), `jeux/toit.js` (Dernier Toit), et le jeu d'essai des tests, `tests/jeu-essai/fiche.js` (le plus court).
1. **Créer la fiche** : `(window.JEUX_FICHES = window.JEUX_FICHES || []).push({ … })` avec au moins `id` (mot court en minuscules, sans accent), `nom`, `phrase` (sous le titre du menu), `genre` (sous le nom, sur le portail), `objet` (la variable globale du fichier collé), `fichier` (`<dossier>/<jeu>-pour-lobby.js`), `ordre` (place sur la place des portails, de gauche à droite), `couleur`, `etat` (la présence pendant la partie : son `id`), `enPartie` (« Léa est en partie »), `modes` (ce que propose la page Partie), `unite` (`{ nom, pluriel, max }` : vague, jour, manche…), `stats` (2 ou 3 : `{ cle, nom }`), `gains` (`{ k: 'niveau' }` si le mode choisi multiplie les gains), `rejouer`, `boutons`, `regles` (les 3 règles du « ? »), `astuce` (écran de chargement), `defis` (0 à 2 défis de la Taverne : `{ cle, n: [..], g: [..], texte, compte: 'units' | 'kills' | 'days' | 'boss' | 'obj' | 'win', si }`), `mot` (« île », « toit » : dans « Gagne une partie (île ou toit) »), `armes: 'toutes'` (sinon ajouter l'id du jeu à `WT[w].games`). **Jamais la version** : elle est lue dans le jeu (`Jeu.version`). Tableau complet des champs : `docs/JEUX-CONTRAT.md` §1.
2. **Coller le jeu** : son fichier dans le dossier que nomme `fichier` ; `build.py` colle toutes les fiches, puis chaque fichier nommé. Rien à changer dans `build.py`.
3. **C'est tout pour l'île** : le portail pousse sur la place des portails (la place s'élargit), le menu du portail (titre, version, phrase, pages Héros, Armes, Partie, Bonus, « ? »), l'écran de chargement, l'ouverture du jeu, l'issue de secours, la paie générique (`payOut` sur les unités reçues dans `fin`, bornées par `unite.max`, au prorata avec `joue`, record `save.rec[id]`, défis, rien en mode dev), le retour devant son portail, le facteur du multi, « Rejoindre », la grande carte, « Y aller », le Guide, les défis communs et les siens. Le jeu reçoit aussi `opts.fiche = { id, nom, unite, stats, rejouer, boutons }` pour son écran de fin.
4. **Seulement si le jeu a des règles à lui côté île** (bonus emportés, paie différente, page Partie à niveaux, pastille « nouveau niveau »…) : un fichier `src/lobby/<jeu>.js` qui s'enregistre par `jeuCode('<id>', { go, partie, texte, pagePartie, pageTitre, aidePlus, charge, ouvre, nouveau, net, pause, dev })` (tous facultatifs, documentés en tête de `src/lobby/jeux.js`) ; la fiche le nomme dans `code`. L'Île et Dernier Toit en ont un (`ile.js`, `toit.js`) : leurs bonus emportés, leurs règles de paie (campagne et prime ; jours, hordes et niveaux), le butin, leurs pages Partie, la boucle des faiblesses et le tutoriel.
5. **La preuve** : `node tests/runjeux.js` (un jeu d'essai fait d'une fiche et d'une page qui envoie `pret` puis `fin` : portail, menu, paie, écran de fin, retour ; il ne vit que dans les tests). Pour un nouveau jeu, copier ce test.

## Pour un nouveau mini-jeu
**Les mots** : tous les textes visibles suivent le lexique commun, `commun/LEXIQUE.md` (l'île, Arsenal, or, pièces, arbre, chef, crew, salon, coéquipiers…) ; `python3 atelier/outils/lexique.py` le vérifie.

**Ce qu'il recopie** : ses lignes dans `atelier/outils/communs.sh` pour `ath.js`, `marche.js`, `carte-menu.js`, `fin.js`, `pont.js` (et les modèles), `outils/communs.sh`, puis les ajouter à l'assemblage du jeu. Ne jamais modifier une copie (`communs.sh --verifie`).

**Ce qu'il branche**
- **Côté jeu** : les options reçues (héros, armes, éléments avec `'neutre'`, réglages généraux du lobby : `PONT.reglages(o)` lit les deux formes) ; les rappels / messages `pret`, `fin`, `reglages`, `retour` ; `paie(lignes)` dans son `accepte`.
- **Fin de partie** : `FIN.ouvrir(parent, { issue, jeu, partie, avec, record, tard, stats, joueurs, boutons, attendre: true, son })`, **puis** un seul `fin` (`PONT.uneFois('fin')`, `PONT.recommence()` à chaque nouvelle partie) avec `joue` si le joueur est arrivé en cours de route (`PONT.joue(premier, dernier, total)` ; `n = 0` s'il n'a joué aucune unité entière) ; la réponse `paie(lignes)` va à `FIN.gains(lignes)` (la garder si elle arrive avant l'ouverture).
- **Côté lobby** : la fiche suffit (voir plus haut) ; un fichier `src/lobby/<jeu>.js` seulement pour des règles propres (`jeuCode`), qui se servent de `mjSos` / `mjSecours` (issue de secours à 12 s), `mjDepart` / `mjMulti` (annonce au multi), `mjPause` / `mjReprise`, `mjRegl` (réglages reçus), `mjJoue` (lit `joue`, borné), `payOut(el, unités, boss, victoire, k, part)` (`part` = `n / total` ne touche que le bonus de victoire), `mjCumul` (cumul de la visite et caisse du crew), `mjLignes` + `mjPaie` (lignes de gains, envoyées si le jeu annonce `paie`).

- **Le retour de touche** (touche, V17.1) : un nouveau jeu appelle `ath.touche` et `ath.degats` à chaque coup du joueur sur un ennemi, passe l'option `son` à `ATH.creer`, et donne à ses ennemis une zone de tête (× 1,5, × 2 au sniper) : voir `docs/TOUCHE-CONTRAT.md`.

**Ce qu'il écrit lui-même** : ses règles et son but, sa carte, ses ennemis, sa monnaie de partie, **son unité de jeu pour le prorata** (vague, jour…) et le compte de celles que chaque joueur a jouées, **2 ou 3 stats** (`stats.jeu`), s'il se rejoue ou non et ses boutons propres, ses 3 règles du « ? », ses bonus emportés et sa règle de paie au lobby. Le squelette ne sait rien des règles : ce sont elles qui font le jeu.

**La règle de l'argent** : l'argent de partie (or des défenses de L'Île, argent de l'immeuble de Dernier Toit) ne sert qu'à jouer et n'apparaît que dans les stats ; ce qu'on ramène (or céleste, éclats du héros joué, butin) est payé par le lobby avec le même barème partout (`payOut`, `GAINS`).

## L'écran de fin en pratique
- **Gains** : une ligne par gain, `{ t, fort, cle, lab, val, unite, note }` (`t` et `fort` pour les versions d'avant) ; ordre or, éclats, 1er passage, débloqué, butin, le reste ; les nombres montent l'un après l'autre avec un petit son (rien si le son est coupé ; toucher = tout de suite) ; pas d'« expérience ».
- **Stats** : communes `{ tues, duree, morts }` + 2 ou 3 du jeu ; à plusieurs, `joueurs` (les stats des autres arrivent par un champ facultatif du multi) : un tableau, meilleure valeur en doré, pas de titres pour rire.
- **Arrivé en cours de route** : `tard: { debut, joues, total, unite }` → « Tu as rejoint à la vague 9 : 12 vagues jouées sur 20, donc les gains de ces 12 vagues. » Une vague / un jour compte si le joueur était là à son début.
- **Boutons** : L'Île « Retour au lobby » seul ; Dernier Toit « Repartir plus fort · jour N » + « Retour au lobby » + « Améliorer l'immeuble » (jour 10 tenu : sans « Repartir ») ; page seule : « Rejouer » / « Menu », jamais « Retour au lobby ».

## Ce qui reste propre à chaque jeu, et pourquoi
- **Le multi** : L'Île (≈ 150 lignes, le lobby fait le facteur) et Dernier Toit (≈ 800 lignes, instantanés, champ `dt`) n'ont pas assez de code identique pour le mettre en commun sans changer le format réseau. Le squelette n'y a ajouté que des champs facultatifs : `fs` (stats de fin, L'Île), `p.E` (stats de fin) et `d.dp` (premier jour du groupe, Dernier Toit). Rejoindre une partie en cours marchait déjà dans les deux (instantané de l'hôte).
- **Les messages lobby ↔ jeu** : enveloppes différentes (`{ ile: … }`, `{ dt: … }`) gardées pour les versions d'avant. `PONT.element` et `PONT.reglages` ne sont pas utilisés par les deux jeux : leurs règles de lecture d'avant diffèrent (élément invalide envoyé tel quel en multi par L'Île ; `null` attendu par Dernier Toit) et les changer changerait ce qui part en multi.
- **Côté lobby** : les bonus emportés (`ileOpts`, `toitBonus`), les règles de paie (vagues et campagne ; jours, rangs et hordes `DAYZ`), le butin tiré par le lobby pour L'Île, le facteur du multi, le panneau du portail.
- **Le compte des unités jouées et des stats** : seul le jeu sait ce qu'est une vague, un jour, un achat ou un tué. Modèle à recopier : `jeux/ile/src/interface/stats.js`.
