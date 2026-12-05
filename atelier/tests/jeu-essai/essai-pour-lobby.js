// [tests/jeu-essai/essai-pour-lobby.js] Le jeu d'essai (tests seulement) : une variable globale JeuEssai, comme IleDesCinq et DernierToit (docs/CONTRAT-MINI-JEU.md).
// ouvrir(opts, rappels) crée un cadre dont la page reçoit les options (window.__essai.opts), envoie `pret`, puis `fin` quand le test appelle __terminer() dans le cadre ;
// à paie(lignes) l'écran de fin commun (FIN, commun/fin.js lu par le test et mis dans window.__ESSAI_LIBS) affiche les gains ; « Retour sur l'île » envoie `retour`.
const JeuEssai = (() => {
  let cadre = null,
    rappels = {};
  // ce qui tourne DANS le cadre (texte de fonction : la page du cadre n'a rien d'autre que FIN et PONT)
  function dansLeCadre(o) {
    window.__essai = { opts: o, gains: null, lignes: [], fin: null };
    const vers = m => parent.postMessage(Object.assign({ essai: true }, m), '*');
    PONT.recommence();
    vers({ q: 'pret', heros: o.heros });
    window.__terminer = (victoire, unites, tues) => {
      if (!PONT.uneFois('fin')) return false;
      FIN.ouvrir(document.body, {
        issue: victoire === false ? 'defaite' : 'victoire',
        jeu: o.fiche ? o.fiche.nom || o.fiche.id : 'essai',
        partie: 'manche unique',
        stats: {
          communes: { tues: tues === undefined ? 12 : tues, duree: 30, morts: 0 },
          jeu: ((o.fiche && o.fiche.stats) || []).map((s, i) => ({ nom: s.nom, val: i + 1 }))
        },
        boutons: [{ id: 'lobby', texte: "Retour sur l'île", principal: true, fait: () => vers({ q: 'retour' }) }],
        attendre: true,
        son: () => false
      });
      vers({
        q: 'fin',
        victoire: victoire !== false,
        unites: unites === undefined ? 3 : unites,
        tues: tues === undefined ? 12 : tues,
        boss: 0,
        heros: o.heros,
        mode: o.mode,
        dev: o.dev === true
      });
      return true;
    };
    addEventListener('message', e => {
      const m = e.data;
      if (!m || m.essai !== true) return;
      if (m.q === 'paie') {
        window.__essai.gains = m.lignes;
        FIN.gains(m.lignes);
      }
      if (m.q === 'pairs') window.__essai.pairs = m.liste;
      if (m.q === 'dev') window.__essai.dev = m.v;
    });
  }
  function page(opts) {
    const L = window.__ESSAI_LIBS || {},
      json = JSON.stringify(opts || {}).replace(/</g, '\\u003c');
    return (
      '<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body style="margin:0;height:100vh;position:relative;overflow:hidden;background:#0b0d10;color:#fff;font:14px system-ui">' +
      '<script>' +
      (L.fin || '') +
      '<\/script><script>' +
      (L.pont || '') +
      '<\/script>' +
      '<script>(' +
      dansLeCadre.toString() +
      ')(' +
      json +
      ');<\/script></body></html>'
    );
  }
  function vers(m) {
    try {
      if (cadre && cadre.contentWindow) cadre.contentWindow.postMessage(Object.assign({ essai: true }, m), '*');
    } catch (_) {}
  }
  function surMessage(e) {
    if (!cadre || e.source !== cadre.contentWindow) return;
    const m = e.data;
    if (!m || typeof m !== 'object' || m.essai !== true) return;
    if (m.q === 'retour') {
      const r = rappels.retour;
      fermer();
      if (r) r();
    } else if ((m.q === 'pret' || m.q === 'fin' || m.q === 'reglages') && rappels[m.q]) rappels[m.q](m);
  }
  function ouvrir(opts, r) {
    if (cadre) fermer();
    rappels = r || {};
    cadre = document.createElement('iframe');
    cadre.id = 'jeuEssai';
    cadre.style.cssText =
      'position:fixed;left:0;top:0;right:0;bottom:0;width:100%;height:100%;border:0;margin:0;padding:0;display:block;z-index:2147483000;background:#0b0d10';
    cadre.srcdoc = page(opts);
    document.body.appendChild(cadre);
    addEventListener('message', surMessage);
  }
  function fermer() {
    removeEventListener('message', surMessage);
    if (cadre) cadre.remove();
    cadre = null;
    rappels = {};
  }
  return {
    version: 'E0.1',
    accepte: ['mode', 'reglages', 'multi', 'paie', 'arsenal', 'armes', 'elements', 'elHeros'],
    ouvrir,
    fermer,
    dev: v => vers({ q: 'dev', v: v === true }),
    pairs: (liste, moi) => vers({ q: 'pairs', liste, moi }),
    paie: lignes => vers({ q: 'paie', lignes }),
    get ouvert() {
      return !!cadre;
    }
  };
})();
