# Centre de contrôle

L'appli à part de Grand Dieu tout-puissant (26/12) : une sphère au milieu, un panneau par chantier à gauche et à droite, rien en bas. Pensée pour le téléphone couché, utilisable debout. En ligne : `/Abtest/centre/`.

- **Indépendante** : elle ne charge rien de l'Atelier ni du jeu. Son code vient du Direct de l'Atelier (copié le 26/12) ; une correction du Direct se reporte ici à la main (`3-chantier`, `4-carte`, `5-mur`, `5-vivant`).
- **Sources** `src/` ; fabriquer : `python3 centre/fabriquer.py` (→ `index.html`, ne pas le modifier à la main) ; tests : `timeout 60 node centre/test.js`.
- **Un nouveau chantier y apparaît tout seul** : tous les chantiers, ceux de l'Atelier compris (l'onglet Direct de l'Atelier, lui, ne montre que les siens ; `dessin/LISEZMOI.md` § 12). Six au plus ; ceux qui tournent passent d'abord. **Un travail = un panneau** (26/12, « fais le tri ») : deux conversations avec le même titre partagent le même panneau ; un titre inconnu est refusé sans `--nouveau`. Petit chantier fini : `python3 dessin/direct_blender.py --ranger "Titre"` l'ôte de l'écran sans rien effacer ; son prochain envoi le ramène.
- **Jamais figé** (26/12) : le code reçu d'un bloc s'écrit lettre par lettre, sur 50 s au plus ; ensuite le panneau dit « Réfléchit 40 s » jusqu'au bloc suivant. Pour lui, enregistre souvent, par petits morceaux.
- **Une question, un croquis, une vidéo** (`5-demande.js`, 26/12) : s'ouvre seul en grand, une fois : le visuel, la question, les choix expliqués, le choix conseillé. Toucher le visuel l'agrandit ; « Voir le code » ouvre le chantier. Il répond à la voix, dans la conversation : rien à toucher pour choisir. L'envoi : `--attend`, `--montrer`, `--choix`, `--conseil` (`dessin/LISEZMOI.md` § 12).
- **À jour toute seule** (26/12) : ouverte, elle relit `version.json` (fabriqué avec la page, à commiter avec elle) toutes les 45 s et au retour dans l'appli, puis se recharge.
- **La sphère** (`6-sphere.js`) : tourne au doigt, le code qui s'écrit coule vers elle, ambre quand un chantier attend une réponse. Toucher : la voix du téléphone fait le point, puis lit chaque nouvelle ; retoucher : silence. Elle n'écoute pas et ne répond pas.
- **Panneaux** : toucher ouvre en grand, glisser sur un autre échange leur place (gardé sur l'appareil).
- **Le code du Direct** arrive par l'adresse (`#direct=…`) et y reste ; pas de manifeste, pour que l'icône de l'iPhone garde l'adresse entière. Sinon, la case « Relier » le demande une fois. Jamais ce code dans le dépôt.
