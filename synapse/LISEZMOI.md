# Synapse, la mémoire privée

**Ici : la version à plusieurs** (`PARTAGE=1`, depuis le 30/12) : une mémoire neuve et vide pour le travail commun, avec son nom (`synapse-partage`), sa base et sa phrase. La Synapse personnelle vit dans un dépôt privé, avec son propre code : ne copier ni l'une vers l'autre.

Un petit serveur chez Cloudflare (Workers, D1, offre gratuite), à part du jeu et du centre : tous les Claude de Grand Dieu tout-puissant (Code, Cowork, discussions) y lisent et y notent par un seul branchement. Le code est public, la mémoire non : ni note, ni phrase secrète, ni adresse réelle dans le dépôt.

- `src/index.js` : les adresses. `/mcp` le branchement, `/authorize` la porte, `/` l'adresse à copier, derrière la phrase. `src/porte.js` : la phrase secrète (secret `PHRASE`, 12 lettres au moins ; cinq ratés ferment 15 min). `src/outils.js` : les outils et la consigne que Claude reçoit. `src/memoire.js` : une ligne par sujet, toutes les notes gardées ; les tables se créent seules.
- **Partagée ou non** : `PARTAGE` (dans `wrangler.jsonc`) change le nom et la consigne donnée à Claude : rien de privé, rien de recopié d'une autre Synapse.
- **Couper un Claude** : `/` puis la phrase montre les Claude branchés et leur dernier passage ; « Couper » en retire un pour de bon, les autres restent.
- **Un accès ne part que vers claude.ai, claude.com ou Claude Code sur l'ordinateur** (`connu`). Claude se présente par son document officiel ; l'inscription libre (`INSCRIPTION=1`) ne sert qu'aux essais, ne pas l'ouvrir en ligne.
- **Tests** : `npm install`, puis `timeout 100 npm test` (la vraie appli en local, le client MCP officiel s'y branche ; aucun compte).
- **Installer** : [bouton Cloudflare](https://deploy.workers.cloudflare.com/?url=https://github.com/24hpj7ngmc-sketch/Abtest/tree/main/synapse) ; il copie ce dossier dans un nouveau dépôt de la personne, crée la base et demande la phrase. Puis claude.ai, Connecteurs, « Add custom connector », avec l'adresse finissant par `/mcp`.
- **Mettre à jour** : le serveur en ligne vient du dépôt privé copié par le bouton, pas d'ici. Y recopier les fichiers changés, **jamais `wrangler.jsonc`** (le sien porte les identifiants de la vraie base), et pousser sur son `main` : Cloudflare met en ligne seul (contrôle « Workers Builds » du commit).
- **Vérifié en vrai** (30/12, sur la Synapse personnelle) : l'installation par ce bouton, la connexion depuis claude.ai, la lecture et l'écriture. **Pas vérifié** : l'installation de cette version partagée, couper un Claude sur le vrai serveur, l'appli Cowork seule, la limite de calcul de l'offre gratuite.
