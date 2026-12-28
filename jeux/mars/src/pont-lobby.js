// ===================== PREMIER JOUR SUR MARS — le pont vers l'île (mars-pour-lobby.js) =====================
// build.py y met la page du jeu et sa version, et écrit construit/mars-pour-lobby.js, à recopier dans atelier/mars/. Une seule variable globale : JourSurMars. Le contrat : LISEZMOI.md.
const JourSurMars = (() => {
  const VERSION = /*@MARS_VERSION@*/ '';
  const PAGE = /*@MARS_PAGE@*/ '';
  const CDN = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
  let cadre = null,
    rappels = {},
    tourneT = 0;
  function mesureEncoche() {
    const d = document.createElement('div');
    d.style.cssText =
      'position:fixed;left:0;top:0;width:0;height:0;visibility:hidden;pointer-events:none;' +
      'padding:env(safe-area-inset-top,0px) env(safe-area-inset-right,0px) env(safe-area-inset-bottom,0px) env(safe-area-inset-left,0px)';
    document.body.appendChild(d);
    const c = getComputedStyle(d),
      e = {
        haut: parseFloat(c.paddingTop) || 0,
        droite: parseFloat(c.paddingRight) || 0,
        bas: parseFloat(c.paddingBottom) || 0,
        gauche: parseFloat(c.paddingLeft) || 0
      };
    d.remove();
    return e;
  }
  function page(opts) {
    const json = JSON.stringify(opts || {}).replace(/</g, '\\u003c');
    let h = PAGE.replace('/*@MARS_OPTS@*/null', () => json);
    if (JourSurMars.troisJs) h = h.replace(CDN, () => JourSurMars.troisJs); // tests seulement (pas d'internet)
    return h;
  }
  function vers(m) {
    try {
      if (cadre && cadre.contentWindow) cadre.contentWindow.postMessage(JSON.parse(JSON.stringify(m)), '*');
    } catch (_) {}
  }
  function surMessage(e) {
    if (!cadre || e.source !== cadre.contentWindow) return;
    const m = e.data;
    if (!m || typeof m !== 'object' || typeof m.mars !== 'string') return;
    if (m.mars === 'retour') {
      const r = rappels.retour;
      fermer();
      if (r) r();
    } else if (['pret', 'fin', 'reglages', 'arme'].includes(m.mars) && rappels[m.mars]) rappels[m.mars](m);
  }
  function surTourne() {
    clearTimeout(tourneT);
    tourneT = setTimeout(() => vers(Object.assign({ mars: 'encoche' }, mesureEncoche())), 350);
  }
  function ouvrir(opts, r) {
    if (cadre) fermer();
    const o = Object.assign({}, opts);
    if (!o.encoche) o.encoche = mesureEncoche();
    rappels = r || {};
    cadre = document.createElement('iframe');
    cadre.id = 'jourSurMars';
    cadre.setAttribute('allow', 'autoplay; fullscreen');
    cadre.setAttribute('title', 'Premier jour sur Mars');
    cadre.style.cssText =
      'position:fixed;left:0;top:0;right:0;bottom:0;width:100%;height:100%;border:0;margin:0;padding:0;display:block;z-index:2147483000;background:#1a0f0c';
    cadre.srcdoc = page(o);
    document.body.appendChild(cadre);
    addEventListener('message', surMessage);
    addEventListener('resize', surTourne);
    addEventListener('orientationchange', surTourne);
    try {
      cadre.focus();
    } catch (_) {}
  }
  function fermer() {
    removeEventListener('message', surMessage);
    removeEventListener('resize', surTourne);
    removeEventListener('orientationchange', surTourne);
    clearTimeout(tourneT);
    if (cadre) cadre.remove();
    cadre = null;
    rappels = {};
  }
  return {
    version: VERSION,
    accepte: ['mode', 'reglages', 'paie', 'elements', 'elHeros', 'armes', 'arsenal', 'neutre'],
    ouvrir,
    fermer,
    dev: v => vers({ mars: 'dev', v: v === true }),
    pairs: () => {}, // Mars se joue seul pour l'instant
    paie: lignes => vers({ mars: 'paie', lignes }),
    page,
    get ouvert() {
      return !!cadre;
    },
    troisJs: null
  };
})();
