# Fiche : la roulette, la main au centre et « L'île » (V25.6, master prod, 21/12)

> Images citées ici : retirées du dépôt le 30/12 pour l'alléger. Pour les revoir : `git show 1edeb54:<chemin de l'image> > image.png`.

- Commande : `claude/COMMANDE_ROULETTE_ILE.md`. Branche : `claude/sharp-franklin-vnti54`. **Publiée le 22/12** (oui de Grand Dieu tout-puissant). Détails : `atelier/NOTES.md` V25.6. Images du vrai jeu : `claude/roulette-ile/apres-1-roulette.jpg`, `apres-2-ile.jpg`.
- Fait : lots A (main au centre, « Armes »), B (« L'île », cinq cases, plus rien de tout ça dans la Pelle) et C (1 seconde, Annuler rend tout).
- Ajouté à sa demande : les cinq actions et Annuler au menu DEV (Construire, « L'île »).
- Bug trouvé et corrigé en chemin : le relief posé, la peinture, l'eau versée et les sources n'étaient pas relus au chargement ; les collines s'ajoutaient à chaque fois.
- Initiatives : les biomes posés sont rangés avec les bâtiments (Annuler les rend) ; Annuler reste 2 minutes à l'écran sans Marteau ni Pelle, à gauche de « Compétence » ; noms des parts un peu plus petits (sept parts).
- **Garde-fou : OK.**
- Tests lancés : `runroue` (42 ok : gestes, cinq cases puis Annuler = île identique, rechargement à plat), `runcharte` (cas réparé : la planche est dans l'onglet Technique depuis la V25.5), `runpelle`, `runeau`, `runconstruire`, `runpacks`, `rundevmenu` ; `runbientot` a les mêmes ratés sur la V25.5 (plan et compte des chantiers), pas touché.
- Tests sautés : les séries complètes ; la fluidité.
- Pas vérifié : le geste au pouce sur iPhone ; la visite d'un pote. Depuis la V26.1, l'île à plat se voit aussi chez un pote.
- Les bâtiments des places rangés ne sont pas remboursés ; Annuler les rend tant que la page n'est pas rechargée.
