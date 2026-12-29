# Synapse, la mémoire privée

Un petit serveur chez Cloudflare (Workers, D1, offre gratuite), à part du jeu et du centre : tous les Claude de Grand Dieu tout-puissant (Code, Cowork, discussions) y lisent et y notent par un seul branchement. Pour cette personne seule. Le code est public, la mémoire non : ni note, ni phrase secrète, ni adresse réelle dans le dépôt.

- `src/index.js` : les adresses. `/mcp` le branchement, `/authorize` la porte, `/` l'adresse à copier, derrière la phrase. `src/porte.js` : la phrase secrète (secret `PHRASE`, 12 lettres au moins ; cinq ratés ferment 15 min). `src/outils.js` : les outils et la consigne que Claude reçoit. `src/memoire.js` : une ligne par sujet, toutes les notes gardées ; les tables se créent seules.
- **Un accès ne part que vers claude.ai, claude.com ou Claude Code sur l'ordinateur** (`connu`). Claude se présente par son document officiel ; l'inscription libre (`INSCRIPTION=1`) ne sert qu'aux essais, ne pas l'ouvrir en ligne.
- **Tests** : `npm install`, puis `timeout 100 npm test` (la vraie appli en local, le client MCP officiel s'y branche ; aucun compte).
- **Installer** : [bouton Cloudflare](https://deploy.workers.cloudflare.com/?url=https://github.com/24hpj7ngmc-sketch/Abtest/tree/main/synapse) ; il copie ce dossier dans un nouveau dépôt de la personne, crée la base et demande la phrase. Puis claude.ai, Connecteurs, « Add custom connector », avec l'adresse finissant par `/mcp`.
- **Pas vérifié** (29/12) : l'installation par ce bouton, le vrai branchement depuis claude.ai, la limite de calcul de l'offre gratuite.
