# Le nouveau menu DEV (commande du 14/12) — fiche du master prod

> Images citées ici : retirées du dépôt le 30/12 pour l'alléger. Pour les revoir : `git show 1edeb54:<chemin de l'image> > image.png`.

Branche `menu-dev`, version V22.21, **publiée sur `main` le 14/12 après ton « go »**. Les textes des outils des lots sont raccourcis comme sur les croquis (`ldvCourt`, dans `dev.js` seulement).
Garde-fou : OK.
Tests sautés : toutes les séries (`qualite/tests.py`) et les `run*.js` des lots. Lancés : `rundevmenu` (nouveau), `rundevpotes` (mis aux onglets), `rundevok` ; tout passe.

## Ce qui est fait
- **Le panneau** (`atelier/src/lobby/dev.js`, fin de `src/page/style.css`) : brun à la charte, partout. Les 9 rubriques à gauche (Récents, Le livre, Moi, Ressources, Village, Crew, Joueurs, Rendu, Île d'essai), « Quitter le mode dev » en bas, une page à la fois, « ✕ ». Le menu rouvre sur le dernier onglet (clé `devOng`).
- **Les codes couleur** :
  - un interrupteur vert ou crème pour chaque oui / non ;
  - les actions en contour crème ;
  - le rouge en bas, avec un second appui « Sûr ? » ;
  - le désactivé en brun clair à pointillés, avec 🔒 et la raison ;
  - les tuiles des ressources aux couleurs de `CHARTE.RES` (le renom en cannelle).
- **Le livre** : une ligne par lot (où on en est, son nombre d'outils, son interrupteur, « › »), « 4/5 » sur l'onglet. La page d'un lot a « ‹ », l'interrupteur dans le titre et les outils rangés par rubrique. Le lot 2 a les visiteurs en pastilles, et celui qui est là brille. **Les fonctions `*DevHtml` des lots ne sont pas touchées** : je lis leurs boutons, puis je les range.
- **Moi, Ressources, Village, Crew, Rendu, Île d'essai** : les textes et la répartition des croquis. « +500 Alzium et +500 Marbrufle » est coupé en deux tuiles (croquis 4).
- **Sur l'île d'un autre** : les boutons de l'île restent visibles, désactivés avec 🔒 « pas sur l'île d'un autre ».
- **Récents** : les 6 derniers boutons touchés, tels qu'ils sont dans leur page (clé `devRec`).
- **Joueurs** (chef seulement) : une ligne par joueur avec sa pastille, sa distance et ce qu'il fait, puis « Aller vers lui », « Le faire venir » et son interrupteur DEV. Les boutons sont désactivés pour un joueur « en partie ». En dessous, « Me téléporter » (« Sur la carte » : la mini-carte en grand, je touche un endroit, j'y vais ; « La maison » ; « Les portails ») et « Retirer le DEV à tous ».
- **Le DEV donné** : celui qui le reçoit a le bouton DEV et **tout**, ton île comprise. Il le perd si tu le reprends ou s'il quitte l'île, même après un rechargement (clé `devPret`). Le geste des 5 touches marche toujours.
- **Le réseau** : un champ de présence **nouveau et facultatif** `dvj`, publié par le chef, sur le modèle des pings ; un téléphone plus ancien l'ignore. À la réception, seul le chef de l'île où l'on est, et seulement sur cette île, est écouté, et chaque champ est vérifié. Celui qui est appelé lit « Grand Dieu tout-puissant t'a fait venir » (le pseudo du chef). **Rien sur le serveur du crew ni dans Firebase : pas de règles à recoller.**
- Captures en paysage iPhone : `claude/menu-dev/`. Il y a chaque onglet, la page du lot 2, Joueurs avec le pote simulé, et Village chez un autre.

## Ce qui n'est pas vérifié
- **Rien n'a été essayé à deux téléphones** : « Le faire venir » et le DEV donné n'ont marché qu'avec le pote simulé et des messages fabriqués dans le test.
- Sur une île de crew, je prends pour chef le premier arrivé dans le salon, comme le reste du jeu. Si un membre arrive avant le chef du crew, c'est lui qui serait écouté.
- Le DEV prêté donne tout, mais les boutons de l'île touchent la copie de ton île qu'il voit sur son téléphone : ton île à toi ne change pas.
- La couleur de crew d'un joueur est la couleur de sa place dans la liste (`CHARTE.CREW`), et non une couleur gardée par joueur.
- Le croquis 8 (Joueurs) et `c.html` n'étaient pas joints : l'onglet Joueurs suit le texte de la commande.

## Tes questions
1. Les textes des outils des lots restent les leurs (par exemple « Tirer de nouvelles demandes d'habitants (5 proposées) » au lieu de « Tirer 5 demandes »). Je les raccourcis comme sur les croquis ? Il faudra alors toucher les fichiers des lots.
2. Le croquis 8 : tu me l'envoies, pour que je cale l'onglet Joueurs dessus ?

