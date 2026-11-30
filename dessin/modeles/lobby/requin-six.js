// =====================================================================================================================
// SIX EXEMPLAIRES DU REQUIN LISSÉ (requin.six) : demandés par le dessinateur le 30/11 (« fais-le en 5 autres exemplaires
// sur le même modèle, mets-les tous les 6 côte à côte »). Chaque exemplaire (N° 1 à 6) est le requin d'eau aux jonctions
// lissées (requin-lisse.js). Dans l'Atelier, ils s'ouvrent côte à côte (bouton « Tous ») ; les boutons 1 à 6 en montrent
// un seul, et le mode Retoucher retouche chaque exemplaire à part (une retouche vise un numéro).
// Puis (« qu'on ajoute d'autres couleurs pour les 5 autres requins ») : le N° 1 garde les couleurs de l'eau, les N° 2 à 6
// prennent chacun une autre palette (teintes ci-dessous, même forme que K.EL : main, dark, deep, light, glow).
// Les congés ne sont calculés qu'une fois pour les six (même forme ; seules les couleurs changent).
// =====================================================================================================================
MODELS['requin.six'] = ctx => {
  const n = (ctx && ctx.lvl) || 1,
    c = Object.assign({}, ctx),
    t = MODELS['requin.six'].teintes[n - 1];
  delete c.lvl;
  if (t) c.palette = typeof t === 'string' ? K.EL[t] : t;
  return MODELS['requin.eau.lisse'](c);
};
// son nom dans la liste de l'Atelier, et son nombre d'exemplaires (montrés côte à côte)
MODELS['requin.six'].nom = 'Requin, type eau (essai, 6 exemplaires lissés)';
MODELS['requin.six'].exemplaires = 6;
MODELS['requin.six'].cel = true;
// les couleurs des N° 1 à 6 : null = celles de l'eau ; un nom = une palette des éléments du jeu (K.EL) ; ou une palette à part
MODELS['requin.six'].teintes = [
  null,
  'feu',
  'bois',
  'elec',
  { main: 0xa070ff, dark: 0x5a35b0, deep: 0x2b1757, light: 0xcfb3ff, glow: 0xf1e8ff },
  { main: 0x8c9cab, dark: 0x4b5866, deep: 0x232b34, light: 0xc9d3dc, glow: 0xf2f5f8 }
];
