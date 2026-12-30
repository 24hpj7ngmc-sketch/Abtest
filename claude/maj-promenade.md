# V22.22 — Promenade avec mon perso (master prod, branche `promenade-perso`)

> Images citées ici : retirées du dépôt le 30/12 pour l'alléger. Pour les revoir : `git show 1edeb54:<chemin de l'image> > image.png`.

Commande : `COMMANDE_PROMENADE_PERSO.md`. Île d'essai avec le lot 4 seulement ; vraies îles, mini-jeux et réseau inchangés ; aucune clé de sauvegarde nouvelle.

## Fait
- **Ma main à la 1re personne** : peau de mon perso, manches aux couleurs de sa tenue, avec l'arme et avec les outils (Marteau, Pelle). Change tout de suite quand le look change. Tenues `armure` et `givre` : gantelets (proposition, réglage `L4_T.fp.gantelets`).
- **Vu par un pote** : réseau non touché. Son arme reste visible sur son perso (elle était cachée avec le héros), ses bras la tiennent. Corrigé au passage : le perso vu par un pote était retourné d'un demi-tour (il marchait à reculons).
- **Deuxième bateau** (Port ≥ 4) : les deux à quai côte à côte (9 m, `L5_T.bateau.cote`), chacun part et revient selon son voyage (`ex`, `ex2`).

## Captures (`claude/promenade/`, iPhone paysage, vrai three r128)
1-arme, 2-marteau, 3-main-de-pres, 4-vu-par-un-pote, 5-port-deux-bateaux, 6-port-un-au-large (l'autre bateau est loin, petit, au centre).

Garde-fou : OK
Tests : runpromenade (nouveau), runperso, runarme : tout passe.
Tests sautés : séries rapide et complète (au master qualité), tests de Dernier Toit et de L'Île des Cinq (pas touchés).

## Pas vérifié
- Deux vrais téléphones (pote en visite) : vérifié avec un pote simulé dans le test.
- Images de référence 1 à 3 : pas reçues, cadrages choisis par moi.
- La Pelle n'a pas de main dans son modèle ; l'outil Main ne montre rien (déjà comme ça).
- Tenues `cuir` et `fete` : gants sur le modèle vu de loin, main nue à la 1re personne.

## Questions
- Gantelets pour `armure` et `givre` : gardés (Grand Dieu tout-puissant, 14/12).
