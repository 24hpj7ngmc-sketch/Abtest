# Fiche : le grand nettoyage des bugs (V25.8, 22/12)

- Demande de Grand Dieu tout-puissant : « un gros clean de tous les bugs en jeu » avant de publier la V25.7, puis le bot, puis la vérification finale.
- Branche : `claude/clever-meitner-2c1jtb` (contient la V25.7). **Pas publiée** (attend son oui). Corrections : `atelier/NOTES.md` V25.8.
- **Garde-fou : OK.**
- Tests lancés : les 82 séries de l'île, `ath/test.js`, `commun/test-fin.js`, les séries de L'Île des Cinq et de Dernier Toit : bonnes, sauf `jeux/dt/tests/ecrans.js` (6 captures sur 14 diffèrent de 300 pixels environ des références ; le code de Dernier Toit n'a pas changé).
- Le bot (joueur automatique, serveur) : 4 parties, 3 039 gestes, aucune erreur du jeu.
- Tests sautés : `outils/simbal.py` (règles de L'Île des Cinq inchangées).
- Pas vérifié : l'iPhone ; le Direct de l'Atelier n'a pas été montré (il pousse sur `main`).
