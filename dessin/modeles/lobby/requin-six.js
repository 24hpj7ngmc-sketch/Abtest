// =====================================================================================================================
// SIX EXEMPLAIRES DU REQUIN LISSÉ (requin.six) : demandés par le dessinateur le 30/11 (« fais-le en 5 autres exemplaires
// sur le même modèle, mets-les tous les 6 côte à côte »). Chaque exemplaire (N° 1 à 6) est le requin d'eau aux jonctions
// lissées (requin-lisse.js), tel quel. Dans l'Atelier, ils s'ouvrent côte à côte (bouton « Tous ») ; les boutons 1 à 6
// en montrent un seul, et le mode Retoucher retouche chaque exemplaire à part (une retouche vise un numéro).
// Les congés ne sont calculés qu'une fois pour les six (même réglage sans le numéro).
// =====================================================================================================================
MODELS['requin.six'] = ctx => {
  const c = Object.assign({}, ctx);
  delete c.lvl;
  return MODELS['requin.eau.lisse'](c);
};
// son nom dans la liste de l'Atelier, et son nombre d'exemplaires (montrés côte à côte)
MODELS['requin.six'].nom = 'Requin, type eau (essai, 6 exemplaires lissés)';
MODELS['requin.six'].exemplaires = 6;
MODELS['requin.six'].cel = true;
