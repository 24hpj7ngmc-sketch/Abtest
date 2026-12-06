# Tests rangés (master qualité, 6/12/2026)

Ces tests ne tournent plus (ni `tout.sh`, ni `vite.sh`, ni `qualite/tests.py`) : ils vérifient des choses que le jeu a remplacées. Ils sont gardés ici pour mémoire et pour leurs idées de vérifications ; pour en relancer un, le recopier dans `tests/` et le remettre à jour.

| Test | Ce qu'il vérifiait | Pourquoi rangé | Ce qui le remplace |
|------|--------------------|----------------|--------------------|
| `runcath.js` | l'intérieur de l'ancien Hall des héros (cathédrale, V13.4) : murs, piliers, cordons, six héros exposés, « Voir » devant un héros | les géants (V18.6) ont remplacé le bâtiment ; il le posait sur une ancienne parcelle | `rungeants` (le Hall à ses six niveaux), `runbatiments`, `runfiches`, `runvitrine` |
| `runarsenal.js` | l'intérieur de l'ancienne salle d'armes : murs, présentoir, enclume, six armes exposées | idem (géants) | `rungeants` (l'Arsenal), `runbatiments` (une arme exposée ouvre la bonne page) |
| `runelem.js` | l'ancien Hall des éléments : parcelle 7, rampe, autels, panneau à la porte | idem (géants) ; il cherchait la parcelle 7 | `rungeants` (le Hall des éléments), `runhel`, `runbatiments` |
| `runmusee.js`, `runmarchand.js`, `runtaverne.js`, `runmine.js` | l'intérieur des anciens Musée, Marchand, Taverne et Mine : murs, vitrines, comptoir, étals, wagonnet, filon | les géants les ont refaits (`cel-*.js`, `taverne-celeste.js`) ; ils les posaient sur d'anciennes parcelles | `runautres` (les quatre à leurs six niveaux, on y marche), `runbatiments`, `runpastilles`, `runjeux` (les défis de la Taverne) |
| `runlob.js` | l'ancien test d'ensemble du lobby (V12 à V16) : commandes, sélecteur d'armes, catalogue du Marteau, six terraformages | il plantait depuis la V16.9 (ancien panneau du Hall) ; le Marteau ne bâtit plus depuis la V18.1 | `runath` (ATH et outils), `runbatiments`, `runfenetres`, `runatelier`, `runchantiers` |
| `runsync.js` | le « tout raccord » de la V10.2 : barème des deux portails, ancien écran de retour de Dernier Toit, bonus complets du héros, sauvegarde du rang du toit | l'écran de retour ne sert plus depuis l'écran de fin commun (V16.8) ; les bonus d'élément ont changé avec Neutre (V16.2) | `runpaie`, `runjeux`, `commun/test-fin.js`, `runneutre` |

Ce qui n'est plus vérifié nulle part : l'appui sur Action devant un objet exposé **à l'intérieur** des géants (un héros du Hall, une arme de l'Arsenal) ouvre-t-il la bonne page ? `runbatiments` le vérifie pour un étal et une arme exposée, pas dans chaque bâtiment.
