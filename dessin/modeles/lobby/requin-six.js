// =====================================================================================================================
// SIX EXEMPLAIRES DU REQUIN LISSÉ (requin.six) : demandés par le dessinateur le 30/11 (« fais-le en 5 autres exemplaires
// sur le même modèle, mets-les tous les 6 côte à côte »). Chaque exemplaire (N° 1 à 6) est le requin d'eau aux jonctions
// lissées (requin-lisse.js). Dans l'Atelier, ils s'ouvrent côte à côte (bouton « Tous ») ; les boutons 1 à 6 en montrent
// un seul, et le mode Retoucher retouche chaque exemplaire à part (une retouche vise un numéro).
// Puis (« qu'on ajoute d'autres couleurs pour les 5 autres requins ») : le N° 1 garde les couleurs de l'eau, les N° 2 à 6
// prennent chacun une autre palette (teintes ci-dessous, même forme que K.EL : main, dark, deep, light, glow) ; le N° 5,
// d'abord violet, est passé au marron à sa demande.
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
// le dessin à mettre à côté dans « Comparer »
MODELS['requin.six'].dessins = ['divers/requin-eau-croquis.jpg'];
// d'où il vient (LISEZMOI § 2) : dessiné à la main par le dessinateur, puis fait en 3D par Claude
MODELS['requin.six'].origine = { de: 'main', dessin: 'divers/requin-eau-croquis.jpg' };
MODELS['requin.six'].categorie = 'Créatures'; // sa catégorie dans l'Atelier (LISEZMOI § 2)
// les couleurs des N° 1 à 6 : null = celles de l'eau ; un nom = une palette des éléments du jeu (K.EL) ; ou une palette à part
MODELS['requin.six'].teintes = [
  null,
  'feu',
  'bois',
  'elec',
  // N° 5 : marron (à la place du violet, demandé le 30/11)
  { main: 0x8e5a2e, dark: 0x5b3519, deep: 0x2e1a0c, light: 0xc4925e, glow: 0xf2dcbf },
  { main: 0x8c9cab, dark: 0x4b5866, deep: 0x232b34, light: 0xc9d3dc, glow: 0xf2f5f8 }
];
