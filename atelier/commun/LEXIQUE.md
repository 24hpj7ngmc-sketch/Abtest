# Le lexique commun : un seul mot pour chaque chose

Choix de Frédéric (2/12/2026, « un seul mot pour chaque chose, un petit lexique commun » ; commande `claude/prompt-lexique.md`). **Tous les textes que voient les joueurs** (boutons, titres, phrases, annonces, Guide, écrans de fin, aide « ? ») suivent ce lexique, dans l'île et dans tous les mini-jeux, présents et futurs.
**Seulement les textes visibles** : les noms dans le code, les clés de sauvegarde, les champs réseau et les messages entre l'île et les jeux ne changent pas (une sauvegarde ou une version d'avant doit continuer à marcher). Le mot « lobby » reste donc dans le code et les docs techniques.

| Le mot | Ce qu'il veut dire | Il remplace |
|---|---|---|
| **L'île** | L'endroit où l'on revient entre les parties (« Retour sur l'île », « Mon île ») | « lobby » (le mot disparaît de ce que voient les joueurs) |
| **Arsenal** | Le bâtiment des armes | « Salle d'armes » |
| **Or** | L'argent de l'île, partout | « or céleste » |
| **Pièces** | L'argent d'une partie, dans tous les jeux | « or » (argent de partie de L'Île des Cinq), « argent » (Dernier Toit) |
| **Ton or** | Ton or à toi dans le crew (« Tu bâtis avec la caisse, puis avec ton or ») | « ta bourse » |
| **Bourse de départ** | L'objet du marchand | (inchangé) |
| **Arbre** | Ce qu'on fait monter case par case : « Arbre d'Ondine », « Arbre du sniper », « Arbre de l'immeuble » | « améliorations » (l'immeuble de Dernier Toit) |
| **Case** | Une étape d'un arbre, qu'on achète | (inchangé) |
| **Chef** | Le rôle de celui à qui est l'île ; ailleurs, **son pseudo** (« En visite sur l'île de Léa ») | « hôte » |
| **Crew** | Le groupe d'une île (6 joueurs au plus) | « équipe » |
| **Salon** | Ceux qui sont connectés avec toi en ce moment | « équipe » |
| **Coéquipiers** | Ceux qui jouent la même partie que toi | « équipe » |
| **Alzium** | Le matériau bleu des bébés dragons : on l'abat en tirant sur eux (ressources, 5/12) | « Azium » (premier nom, changé par Frédéric le 5/12) |
| **Marbrufle** | Le matériau blanc veiné de bleu des Carrières (un nuage d'orage figé en blocs) | (nouveau mot) |
| **Atelier des bâtisseurs** | Le bâtiment où l'on choisit quoi bâtir (la boutique de construction) | (nouveau mot) |
| **Bâtisseur** | Le villageois qui bâtit et améliore ; un chantier par bâtisseur | (nouveau mot) |
| **Carrier** | Le villageois qui taille le nuage d'une Carrière | (nouveau mot ; le mineur reste celui de la Mine) |
| **Chantier** | Un bâtiment qui se bâtit ou s'améliore, avec son chrono (« en chantier », « Chantiers › ») | (nouveau mot) |
| **Inventaire** | Là où rentrent les décors quand le village s'écarte, dans l'Atelier des bâtisseurs ; on les repose gratuitement (« 4 décors sont rentrés dans l'inventaire », géants 6/12) | (nouveau mot) |
| **Crew céleste** | Une île devenue la base d'un crew : ses potes la rejoignent comme membres avec son code (« Devenir un crew céleste », crew céleste 6/12). Une île qui ne l'est pas est une **île seule** (« MON ÎLE · SEULE ») | (nouveau mot ; avant, chaque île était d'office une île de crew) |
| **Invité** | Un pote qui vient sur une île ouverte aux invités sans en être membre : il se promène et joue, il ne bâtit pas (« Venir en invité », « INVITÉ », « Ouverte aux invités ») | (nouveau mot) |
| **Palais du crew** | La Maison de l'île devenue un palais : le grand hall en bas, un étage par membre, le chef tout en haut | « Maisons des membres » (chaque membre posait la sienne) |
| **Appart** | L'étage d'un membre dans le palais du crew, qui grandit avec l'évolution (« Appart de Léa », « Ton appart ») | « Maison de X » (la Maison d'un membre) |
| **Île d'essai** | Une île à part pour essayer sans toucher à la sienne, avec sa propre sauvegarde (« ÎLE D'ESSAI », « + Nouvelle île d'essai », « sauvegarde à part ») ; on la jette par son ✕ (îles d'essai 6/12) | (nouveau mot ; ne pas dire « île d'exemple » ni « île de test » au joueur) |
| **Perso d'essai** | Le perso (héros, or, ressources) avec lequel on joue sur une île d'essai : celui de l'île d'essai à soi, ou celui qu'un pote reçoit en rejoignant l'île d'essai d'un autre ; le vrai perso ne bouge pas | (nouveau mot) |
| **Effet** | Ce qu'on ramasse au sol pendant une partie et qu'on cumule jusqu'à la fin (« Choisis un effet », « Tes effets · 19 pris », « effets pris ») : `commun/effets.js` | « power-up », « perk », « bonus » au sol (la page « Bonus › » du portail, ce qu'on emporte depuis l'île, garde son nom) |
| **La roue** | Le gros bouton sous le pouce et la roue qu'il ouvre (« LA ROUE », « la roue ») : garder, glisser, lâcher pour choisir l'outil (Main, Bâtiments, Décors, Déplacer, Pelle, Vue d'en haut) et ce qu'on tient (une arme, un bâtiment, un décor, un mode de la Pelle) ; un appui court : l'arme suivante (la roue du Marteau, 8/12) : `commun/roue.js` | « barre d'outils », « sélecteur d'armes » (sur son île d'essai ; les vraies îles suivront) |
| **Hameau** | Un petit coin habité loin du cœur du village, au fond d'une forêt, dans sa clairière (« Le palais des bois », « Le camp des bois » : plan du village, 8/12) | (nouveau mot) |
| **Coin à découvrir** | Un lieu près du bord de l'île, sans chemin pour y aller : son nom s'affiche la première fois qu'on y arrive (« Belvédère du nord · Découvert ! ») | (nouveau mot) |

**Gardés tels quels** : **Niveau** (héros, armes, bâtiments, campagne ; plus aucun « Rang » visible), **Évolution** (le niveau de l'île, celui du Hall), **Renom** (le score), **Éclats**, **Caisse** (du crew), **Portail**, **Partie**, **Vague** (L'Île des Cinq), **Jour** (Dernier Toit), **Hall des héros**, **Hall des éléments**.

**Vérifier** : `python3 atelier/outils/lexique.py` (depuis la racine du dépôt) balaye les chaînes du JS (sans les commentaires) et le texte du HTML de l'île et des deux jeux, et liste chaque texte qui contient encore un ancien mot. Une ligne de code qui en contient un sans qu'il soit visible (une clé, un type de message) porte le commentaire `// lexique: ok` sur la même ligne. L'« or » de partie de L'Île des Cinq n'est pas balayé (le mot « or » est trop courant) : à relire. Ne sont pas lus : les pages fabriquées (fichiers non suivis par git, paquets `*-pour-lobby.js` : leurs sources le sont), les tests, les classes CSS (`ath-rang`, `cm-rang`) et les copies des modules communs dans les jeux (l'original est lu).
