# Fiche : V26.0 (26/12), 60 images par seconde et « L'île grandit » pour tout le monde

- Demandes : le Samsung pliable d'un pote brûle la main ; il ne voit pas l'animation de changement d'île. Détails : `atelier/NOTES.md` V26.0.
- **Garde-fou : OK.**
- Tests lancés : `rungrandit` (nouveau), `runmulti`, `runcrew`, `runile`, `runjeux`, `runpaliers`, `run1` et `runpont` (L'Île des Cinq), `lobbytest` et `rolestest` (Dernier Toit) ; 60 images à 120 Hz vérifiées dans les trois.
- Tests sautés : les séries complètes.
- Pas vérifié : la chaleur et l'animation sur un vrai Samsung ; deux vrais téléphones ; le chef dont un adjoint améliore le Hall.

# V26.1 (26/12), le pote voit l'île d'essai du chef à l'identique

- Détails : `atelier/NOTES.md` V26.1. Rien ne change sur les vraies îles.
- **Garde-fou : OK.**
- Tests lancés : `runilevue` (nouveau), `rungrandit`, `runcrew`, `runeau` : 0 raté ; `runmulti` coupé à 1 min (17 contrôles bons, la fin non passée).
- Tests sautés : les séries complètes.
- Pas vérifié : deux vrais téléphones et le vrai serveur (le nœud passe tel quel d'un joueur simulé à l'autre).
