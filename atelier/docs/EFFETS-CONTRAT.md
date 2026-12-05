# Contrat « effets » (5 déc. 2026, commande `claude/prompt-effets.md`)

Les effets d'une partie : un ennemi abattu lâche parfois une **orbe** au sol ; la ramasser ouvre **un choix de 1 effet parmi 3** (8 s, sans pause, puis une carte au hasard) ; les effets **s'empilent jusqu'à la fin de la partie**, puis tout repart à zéro. Rien n'est gardé dans les sauvegardes. Remplace les anciens bonus temporaires de L'Île des Cinq (`PUPS`, `s.buff`, `FATAL`).

## 1. Ce qui est commun (fait, ne pas modifier dans un jeu)
- **`atelier/commun/effets.js`** (`EFFETS`), copié dans `jeux/ile/src/interface/effets.js` et `jeux/dt/interface/effets.js` par `atelier/outils/communs.sh`. Pur : ni DOM à son chargement, ni réseau, ni lobby. Il peut donc aller dans la partie « règles » d'un jeu (`@sim` de L'Île) si les règles ont besoin de `EFFETS.totalDe` ou du catalogue.
- **ATH** (`atelier/ath/ath.js`, copié) : `ath.effetChoix(c | null)`, `ath.effetChrono(reste, total)`, `ath.build(liste, neuf)`, et l'option `effet: { ic, couleur }` de `ath.toast` (l'icône ronde et le bord de la couleur de la rareté). Le module EFFETS s'en sert tout seul : un jeu n'a qu'à passer son `ath`.
- **Écran de fin** (`commun/fin.js`, copié) : `stats.effets = E.stats()` (= `{ pris, build: [{ ic, nom, n, couleur }] }`) ajoute une 4e tuile « effets pris » et le bloc « Ton build » ; à plusieurs, `joueurs[i].stats.effets = <nombre>` ajoute la ligne « Effets pris » au tableau.
- **Menu de la carte** (`commun/carte-menu.js`, copié) : une ligne `{ effets: E.page(droite) }` dans la page « Partie » (après les réglages déjà là) dessine « Tes effets · 19 pris » et une ligne par effet (icône, nom ×N, ce que fait une prise, le total). `droite` = un petit texte à droite du titre (« vague 7 », « jour 4 »).
- **Le lobby** : la ligne des règles « Ramasse les effets : choisis-en 1 sur 3, ils durent toute la partie. » est dans le « ? » des deux portails (`src/lobby/portail.js`). Le lobby ne paie rien de plus et ne lit rien des effets.

## 2. L'API de `EFFETS`
```js
const E = EFFETS.creer({
  ath,                                   // l'ATH du jeu : cartes, build, annonce
  propres: [ { k, ic, nom, d, r, v, lim, max, aff } ],   // les effets propres au jeu (même forme que EFFETS.COMMUNS)
  exclus: ['ricochet'],                  // les effets communs qui ne sortent pas dans ce jeu
  applique: (k, n, E) => {},             // après CHAQUE prise : le jeu met à jour ses règles (il peut lire E.total(k) à tout moment)
  son: sorte => {},                      // 'choix' (les cartes s'ouvrent), 'pris' (un effet pris) : le jeu joue ses sons (rien si coupé)
  actif: () => true,                     // faux : le choix attend en file (il s'ouvre quand le jeu reprend) et le chrono attend (menu de la carte ouvert, écran de fin)
  retenir: k => true,                    // faux : l'effet k ne sort pas maintenant (ex. Charpentier, cœur plein)
  hasard: Math.random                    // chaque joueur tire ses cartes chez lui
});
E.proposer(n, texte)   // n choix de plus dans la file (« 1 / 3 » dans l'en-tête) ; texte = l'en-tête (« Léa a ramassé un effet · choisis le tien »), vide = « Choisis un effet »
E.tick(dt)             // À CHAQUE IMAGE : le chrono (au bout de 8 s, une carte au hasard), la lueur du dernier effet dans le build
E.choisir(i)           // (le toucher d'une carte le fait déjà)
E.prendre(k, sansAnnonce)  // prendre un effet sans choix (réseau, dev) ; rend le nouveau nombre de prises (0 si inconnu ou à sa limite)
E.hasard(10)           // DEV « Donner 10 effets au hasard »
E.total(k), E.nb(k), E.pris (nombre total de prises), E.ouvert(), E.enAttente()
E.build(), E.page(droite), E.stats(), E.etat() → { k: n } (le réseau), E.charger({ k: n }), E.raz() (nouvelle partie)
```
**Totaux** (`E.total(k)`) : un effet **simple** (sans `lim`) vaut `v` à la 1re prise, puis 90 % de la précédente (`v × (1 + 0,9 + 0,81 + …)`), plafonné à `max` s'il en a un ; un effet **spécial** (`lim`) vaut `v × n`, et ne sort plus à sa limite.

| clé | effet | v (une prise) | lim / max | ce que `total` veut dire |
|---|---|---|---|---|
| degats | Dégâts | 0,15 | — | fraction de dégâts en plus |
| cadence | Cadence | 0,12 | — | fraction de cadence en plus |
| oeil | Œil vif | 0,08 | max 0,6 | chance de critique en plus |
| multi | Tir multiple | 1 | lim 3 | balles en plus, en éventail |
| perfo | Perforant | 1 | lim 3 | ennemis traversés en plus |
| ricochet | Ricochet | 1 | lim 3 | rebonds sur un ennemi voisin |
| explosif | Balles explosives | 1 | lim 2 | 1 = petite explosion à l'impact, 2 = plus grosse |
| grace | Coup de grâce | 0,15 | lim 1 | seuil de vie (fraction) : un ennemi en dessous meurt au coup (pas le boss : dégâts ×2 à la place, ou rien) |
| sante | Santé | 0,5 | — | fraction de vie max en plus |
| peau | Peau dure | 0,1 | max 0,6 | fraction de dégâts reçus en moins |
| regen | Régénération | 2 | — | vie rendue par seconde |
| vampire | Vampire | 0,03 | max 0,25 | fraction des dégâts infligés rendue en vie |
| chance | Seconde chance | 1 | lim 1 | une fois : au lieu de tomber, relevé à mi-vie (puis consommé : garder un drapeau « utilisée » côté règles) |
| vitesse | Vitesse | 0,1 | max 0,6 | fraction de vitesse de déplacement en plus |
| comp | Compétence | 0,15 | max 0,7 | fraction de recharge de la compétence en moins |
| ultime | Ultime | 0,2 | — | fraction de charge de l'ultime en plus |
| onde | Onde de choc | 1 | lim 2 | une onde autour du joueur tous les `40 / total` ennemis tués |
| pieces | Pièces | 0,2 | — | fraction de pièces gagnées en plus |
| chanceux | Chanceux | 0,3 | lim 2 | fraction de chance d'orbe en plus (pour l'équipe) |

Effets propres (à déclarer dans `propres`, même forme ; rareté `r` = 'c' | 'r' | 'e' | 'l') :
- L'Île des Cinq : `furie` Défenses en furie (⌖, « tes défenses tirent 15 % plus vite », r, v 0,15) ; `charp` Charpentier (⚒, « le cœur +20 % de vie, réparé tout de suite », r, v 0,2, lim 2).
- Dernier Toit : `ville` Ville renforcée (▦, « un fuyard coûte 15 % de moins à la ville », r, v 0,15, max 0,6) ; `masse` Masse lourde (⚒, « la Masse +30 % de dégâts », c, v 0,3).

## 3. Ce que chaque jeu fait
1. **Les orbes** : un ennemi abattu (par n'importe qui) peut lâcher une orbe dorée « ? » (la colonne de lumière d'aujourd'hui pour L'Île ; le même dessin pour Dernier Toit). Elle reste **28 s**. On la ramasse en marchant dessus (≈ 2,6 m). **Rythme** : L'Île **2 à 3 par vague pour l'équipe** (40 à 60 sur 20 vagues), Dernier Toit **≈ 4 à 6 par jour** ; **le boss en lâche toujours** ; une chance qui monte à chaque ennemi abattu sans orbe (pas de vague vide) ; `chanceux` l'augmente. Celui qui fait tourner la partie (l'hôte, ou le joueur seul) décide des orbes.
2. **Le choix** : quand **n'importe qui** ramasse, **chaque joueur** reçoit son choix chez lui : `E.proposer(1, '')` pour celui qui a ramassé, `E.proposer(1, '<pseudo> a ramassé un effet · choisis le tien')` pour les autres. Les bots de L'Île (alliés) prennent un effet au hasard, sans choix.
3. **Appliquer** : chaque prise met à jour les règles du joueur (L'Île : `h.m` / champs du héros ; Dernier Toit : `S.hm` / le joueur). **En multi, l'effet choisi par un invité part à l'hôte** (champ facultatif du réseau, ex. son `E.etat()`), qui l'applique au héros de l'invité pour tout ce qui touche les ennemis. Une version d'avant ignore le champ sans planter.
4. **À chaque image** : `E.tick(dt)`. `actif()` faux pendant le menu de la carte, l'écran de fin, le tutoriel guidé de L'Île (`tuto` : pas d'orbe du tout dans le tutoriel).
5. **Nouvelle partie** : `E.raz()` (et les champs des règles remis à zéro).
6. **Page Partie** du menu de la carte : `{ effets: E.page('vague 7' | 'jour 4') }` sous les réglages déjà là (« Défenses auto », « Règles »).
7. **Fin** : `stats.effets = E.stats()` ; à plusieurs, `stats.effets = E.pris` pour chaque joueur dans `joueurs` (les autres le publient dans leur état, champ facultatif).
8. **Rattrapage** : un pote qui rejoint en cours de partie reçoit autant de choix que d'orbes déjà ramassées dans la partie (l'hôte compte, le nombre part avec l'état) : `E.proposer(n, 'Rattrapage : choisis tes effets')`. Dernier Toit, « Repartir plus fort · jour N » : `E.proposer(round(moyenne d'un jour × jours sautés), 'Rattrapage : …')` pendant la phase `prep`, avant « Lancer le jour ».
9. **DEV** (menu DEV du jeu) : « Ouvrir un choix d'effet » (`E.proposer(1)`) et « Donner 10 effets au hasard » (`E.hasard(10)`).
10. **Sons** : `son('choix')` un petit appel, `son('pris')` un petit « ding » (le jeu les écrit dans ses sons ; rien si le son est coupé).
11. **La difficulté monte** au fil des vagues / jours (plus nombreux, plus costauds) pour qu'une fin de partie reste dure avec 40 à 60 effets. Ne pas toucher aux primes ni à la paie au lobby.
12. **Textes** : le mot est « effet » (lexique) ; « pièces » pour l'argent de partie.
