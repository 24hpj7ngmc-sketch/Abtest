# Fiche : commande LOBBY_FINAL (lots A à D, V22.23 à V22.26)

> Images citées ici : retirées du dépôt le 30/12 pour l'alléger. Pour les revoir : `git show 1edeb54:<chemin de l'image> > image.png`.

Branche `claude/intelligent-cerf-7in1vz` (la branche de la session ; la commande disait `lobby-final`). Lots A à D publiés sur `main` le 15/12 (premier « go »). Lot E (les vraies îles) : refusé le 16/12 (« on ne publie rien sur les autres îles ») ; tout reste sur l'île d'essai.
Tout est sur l'île d'essai, chacun derrière son bouton DEV (menu DEV, onglets A, B, C, D ; `localStorage['ile5-livre']` : la, lb, lc, ld). Vraies îles et mini-jeux : inchangés.
Test : `./mktest.sh && node tests/runfinal.js` (≈ 8 min, `SEUL=A|B|C|D|vraie`) ; captures : `THREE_R128=<three r128> node tests/finalshot.js A,B,C,D` → `atelier/shots/lobby-final/<lot>/`.
Les 3 planches de croquis n'étaient pas jointes : les bâtiments sont aux places de `L3_BAT` (LE_LIVRE 3.1).

## Lot A (V22.23) : chapitres 3 et 4, 24 quêtes des compagnons, quête de la semaine
Fait : `lobby/quetes-suite*.js`. Chap. 3 « La voile perdue » (l'épave de Zéphyr, le bateau vient de là) ; chap. 4 « Le secret de la Forge » (Cœur-de-Braise en 3 expéditions) ; 4 quêtes par compagnon (tenue à la 3e, souvenir à la 4e) ; la quête de la semaine (lundi 0 h, Paris, 3 paliers).
Garde-fou : OK. Tests sautés : séries complètes (master qualité).

## Lot B (V22.24) : les 26 bâtiments « Bientôt » s'ouvrent
Fait : `lobby/batis*.js`. Chacun a son rôle, son action, son panneau et son modèle (kit, matière n° 17) : Forge, Bains, Observatoire, Nid (bébé dragon qui suit), Arène (duels), École, Tour des défis, Théâtre, Marché, Coffre, Phare (expéditions de nuit), Jardin, 6 temples, Auberge, Couture (teintures rares), tours de garde, statues, Colisée. Les 3 terrains restent des chantiers.
Garde-fou : OK. Tests sautés : séries complètes.

## Lot C (V22.25) : chapitre 5 « Le gardien des nuages »
Fait : `lobby/gardien*.js` (modèle à part : `MODELS['lc.gardien']`, facile à remplacer). Étapes : armer le grand bateau (au quai), la grande expédition (une longue), le combat au belvédère du côté du Colisée, ouvrir le Colisée.
Combat : arme du lobby (les tirs le touchent comme le dragon), 3 phases (nuages, orage, masque fendu : la tête prend ×1,5), attaques à esquiver (boules de nuage, éclairs annoncés par un cercle, poing d'orage), ma vie 100 (à terre : il reprend 8 %), les compagnons tirent. Sa vie = 120 s de mes dégâts (≈ 3 min avec les esquives) × (1 + 0,8 par joueur en plus). Fin : Colisée bâti, masque en trophée, +4000 or, 500 Alzium, 500 Marbrufle, 800 éclats ; le Hall peut passer au niveau 6. Ensuite au Colisée : 1 combat par semaine, ×1,3 plus dur à chaque fois.
Garde-fou : OK. Tests sautés : séries complètes.
Non vérifié : la durée réelle d'un combat au doigt sur iPhone ; la lisibilité des attaques en vrai (testées en simulation).

## Lot D (V22.26) : tout compte pour le crew
Fait : `lobby/crewsix*.js`. Un seul nœud nouveau et facultatif : `iles/<code>/six` (chacun n'écrit que sa ligne ; `six/ile` : le chef). Qui a aidé l'histoire (noms à la page de fin, le cadeau à chacun) ; les suites des visiteurs chez tous ; vote de la Mairie 12 h (ou quand tout le crew a voté ; égalité ou personne : le chef) ; quête de la semaine de tous (ceux qui ont aidé reçoivent) ; Coffre du crew (la somme de tous) ; Arène : duels contre les potes (leurs coups publiés) + classement de la semaine ; gardien : sa vie monte avec ceux qui sont dans le combat, leurs coups comptent.
Le pote (perso d'essai de pote sur l'île d'essai rejointe) joue maintenant les lots avec sa sauvegarde ; l'île (bâtiments, suites, visiteur, histoire) vient du chef ; ce qu'il fait part au chef (`six/geste`, ses 8 derniers gestes) : l'histoire, et (15/12, « le crew doit pouvoir tout faire ») bâtir et améliorer les bâtiments du chef (il paie, le chantier démarre chez le chef).
Garde-fou : OK. Tests sautés : séries complètes ; `runcrew` relancé avec les règles (voir plus bas).
**Non vérifié** : deux vraies pages sur un serveur (le test simule le serveur et le pote dans une seule page) ; un pote en V22.22 (il ne lit ni n'écrit `six`, mais pas essayé en vrai).
**À faire par toi** : coller les nouvelles règles (`atelier/docs/firebase-regles.json`, bloc `six`) dans la console Firebase, sinon un pote ne peut pas écrire sa ligne ; et réactiver la connexion anonyme (`abtest-jeu` → Authentication → Sign-in method → Anonyme).

## Questions
- (répondu le 16/12) Le combat : 3 min, validé.
