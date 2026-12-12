// [lobby/rendu-mesure.js] (nouveau rendu, la fluidité) La taille à laquelle la 3D est dessinée (plus petite que l'écran, puis agrandie par le navigateur :
// les menus et l'ATH, qui sont de la page, restent nets), la taille qui s'adapte pour tenir 60 images/s, et le bouton DEV « Mesurer »
// (il allume et éteint chaque effet tour à tour, relève les images/s, affiche le tableau et le copie).
// ---- la taille de la 3D : RN.ech, une part de la taille de l'écran (0,6 à 1)
const RN_ECH = [0.6, 0.675, 0.75, 0.875, 1];
const RN_ECHNOM = { '': 's’adapte (0,6 à 1)', 0.6: '0,6', 0.75: '0,75', 1: '1 (tout l’écran)' };
function rnEch() {
  if (window.__rnEch) return window.__rnEch; // (tests)
  if (RN.mes) return RN.mes.ech;
  if (RN.photo) return RN.photo.ech || (rnBas() ? RN_QBAS.ech : 1); // (captures) pleine taille, sauf demande
  if (rnBas()) return rnOpts().ech || RN_QBAS.ech; // « Qualité : basse » : 0,6 (le bouton DEV « Taille de la 3D » reste par-dessus)
  return rnOpts().ech || RN.ech;
}
// la taille du dessin suit RN.ech tant que le nouveau rendu tourne ; éteint, la taille d'avant revient telle quelle
function rnEchelle(on) {
  if (!RN.pr0) {
    if (!on) return;
    RN.pr0 = renderer.getPixelRatio();
  }
  const v = on ? RN.pr0 * rnEch() : RN.pr0;
  if (Math.abs(renderer.getPixelRatio() - v) > 0.004) renderer.setPixelRatio(v);
}
// la taille qui s'adapte : chaque seconde, les images/s. Sous 52 deux secondes de suite : un cran plus petit. À 57 et plus quatre secondes de suite : on essaie
// un cran plus grand ; si ça retombe aussitôt, on attend de plus en plus longtemps avant de réessayer (pas de va-et-vient).
function rnAdapter() {
  const now = performance.now(),
    a = RN.ad || (RN.ad = { t0: now, der: now, n: 0, bas: 0, haut: 0, gel: 0, pen: 8000, monte: 0 }),
    saut = now - a.der > 400; // un trou (l'onglet caché, un chargement) : la seconde ne compte pas
  a.der = now;
  if (saut || RN.mes || RN.photo || window.__rnEch || rnOpts().ech) {
    a.t0 = now;
    a.n = a.bas = a.haut = 0;
    return;
  }
  a.n++;
  if (now - a.t0 < 1000) return;
  const ips = (a.n * 1000) / (now - a.t0);
  RN.ips = ips;
  a.t0 = now;
  a.n = 0;
  let i = RN_ECH.indexOf(RN.ech);
  if (i < 0) i = 2;
  if (ips < 52) {
    a.haut = 0;
    if (++a.bas >= 2 && i > 0) {
      a.bas = 0;
      if (now - a.monte < 6000) a.pen = Math.min(a.pen * 2, 120000);
      a.gel = now + a.pen;
      RN.ech = RN_ECH[i - 1];
    }
  } else if (ips >= 57) {
    a.bas = 0;
    if (++a.haut >= 4 && now > a.gel && i < RN_ECH.length - 1) {
      a.haut = 0;
      a.monte = now;
      RN.ech = RN_ECH[i + 1];
    }
  } else a.bas = a.haut = 0;
}
// ---- « Mesurer » : chaque ligne impose ses boutons (RN.force) pendant 1,2 s d'attente puis 3 s de comptage, la 3D à 0,75, sauf « 3D à 0,6 » et, en pleine taille, « 3D à 1 » et les « Tout sauf… »
const RN_MES_K = ['omb', 'occ', 'halo', 'ray', 'herbe', 'reflet', 'fee', 'vie', 'mod', 'bio'];
function rnMesLignes() {
  const f = (r, on) => {
      const o = { r };
      for (const k of RN_MES_K) o[k] = on.includes(k) ? 1 : 0;
      return o;
    },
    sauf = L =>
      f(
        1,
        RN_MES_K.filter(k => !L.includes(k))
      );
  return [
    ['Jeu d’avant', f(0, [])],
    ['Chaîne seule', f(1, [])],
    ['+ ombres', f(1, ['omb'])],
    ['+ occlusion', f(1, ['occ'])],
    ['+ halos', f(1, ['halo'])],
    ['+ ombres et rayons', f(1, ['omb', 'ray'])],
    ['+ herbe', f(1, ['herbe'])],
    ['+ reflet', f(1, ['reflet'])],
    ['+ féerie', f(1, ['fee'])],
    ['+ vie', f(1, ['vie'])],
    ['Tout allumé', sauf([])],
    ['Tout allumé, 3D à 0,6', sauf([]), 0.6],
    // (mesure du 12/12 : à 0,75 l'iPhone plafonne à 60 images/s, on ne voit le prix d'aucun effet) les « Tout sauf… » en pleine taille
    ['Tout allumé, 3D à 1', sauf([]), 1],
    ['Tout sauf ombres et rayons', sauf(['omb', 'ray']), 1],
    ['Tout sauf rayons', sauf(['ray']), 1],
    ['Tout sauf occlusion', sauf(['occ']), 1],
    ['Tout sauf halos', sauf(['halo']), 1],
    ['Tout sauf herbe', sauf(['herbe']), 1],
    ['Tout sauf reflet', sauf(['reflet']), 1],
    ['Tout sauf féerie', sauf(['fee']), 1],
    ['Tout sauf vie', sauf(['vie']), 1],
    // les contrôles : les mêmes lignes qu'avant ; plus lentes, c'est le téléphone qui a chauffé pendant la mesure
    ['3D à 1, à nouveau', sauf([]), 1],
    ['Tout allumé, à nouveau', sauf([])]
  ];
}
function rnMesBoite(id, css) {
  let d = document.getElementById(id);
  if (!d) {
    d = document.createElement('div');
    d.id = id;
    d.style.cssText =
      'position:fixed;z-index:9999;left:50%;transform:translateX(-50%);background:rgba(20,16,12,.92);color:#f4ead2;font:13px/1.35 ui-monospace,Menlo,monospace;border:1px solid #8a6a3a;border-radius:10px;' +
      css;
    document.body.appendChild(d);
  }
  return d;
}
function rnMesurer() {
  if (RN.mes || !rnPeut() || !rnIci()) return;
  const h = rnHeure(); // l'heure du cycle est figée le temps de la mesure (rnHeure) : le décor ne change pas d'une ligne à l'autre
  RN.mes = {
    h,
    L: rnMesLignes(),
    i: 0,
    t0: 0,
    t1: 0,
    n: 0,
    res: [],
    ech: 0.75,
    attente: window.__rnMesA || 1200,
    duree: window.__rnMesD || 3000
  };
}
function rnMesTick() {
  const m = RN.mes;
  if (!m) return;
  const now = performance.now(),
    l = m.L[m.i];
  if (!m.t0) {
    m.t0 = now;
    m.t1 = 0;
    RN.force = l[1];
    m.ech = l[2] || 0.75;
    rnMesBoite('rnMesB', 'top:8px;padding:6px 12px;pointer-events:none;white-space:nowrap').textContent =
      'Mesure ' + (m.i + 1) + '/' + m.L.length + ' : ' + l[0] + ' — ne touche à rien';
    return;
  }
  if (now - m.t0 < m.attente) return;
  if (!m.t1) {
    m.t1 = now;
    m.n = m.tri = m.app = 0;
    return;
  }
  // les triangles et les appels : la moyenne des images comptées (les ombres et le reflet ne sont refaits qu'une image sur deux)
  // (mesure du 12/12 sur l'iPhone : colonnes incohérentes) les chiffres de la scène, gardés par la boucle (LRI) : renderer.info, lui, est remis à zéro
  // par les petites vues dessinées après (la mini-carte)
  const R = typeof LRI === 'object' && LRI.triangles !== undefined ? LRI : renderer.info.render;
  m.n++;
  m.tri += R.triangles;
  m.app += R.calls;
  if (now - m.t1 < m.duree || m.n % 2) return; // un nombre pair d'images : autant d'images « ombres » que d'images « reflet »
  m.res.push([
    l[0],
    (m.n * 1000) / (now - m.t1),
    m.tri / m.n,
    Math.round(m.app / m.n),
    canvas.width + '×' + canvas.height
  ]);
  m.i++;
  m.t0 = 0;
  if (m.i >= m.L.length) rnMesFin();
}
function rnMesTexte(res) {
  const p = (s, n) => (s + ' '.repeat(n)).slice(0, n),
    g = (s, n) => (' '.repeat(n) + s).slice(-n),
    d = new Date(),
    c = lcam.position;
  let t =
    'Mesure du nouveau rendu, ' +
    document.title.replace('Abtest. ', '') +
    ', ' +
    d.toLocaleDateString('fr-FR') +
    ' ' +
    d.toLocaleTimeString('fr-FR').slice(0, 5) +
    '\nÉcran ' +
    canvas.clientWidth +
    '×' +
    canvas.clientHeight +
    ', densité ' +
    (window.devicePixelRatio || 1) +
    ', moment : ' +
    (RN_MOMNOM[rnMoment(rnHeure())] || rnMoment(rnHeure())) +
    ', caméra ' +
    Math.round(c.x) +
    ' ' +
    Math.round(c.y) +
    ' ' +
    Math.round(c.z) +
    '\n' +
    p('Ligne', 28) +
    g('img/s', 6) +
    g('triangles', 11) +
    g('appels', 8) +
    '  dessin\n';
  for (const r of res)
    t +=
      p(r[0], 28) +
      g(r[1].toFixed(0), 6) +
      g((r[2] / 1e6).toFixed(2).replace('.', ',') + ' M', 11) +
      g(String(r[3]), 8) +
      '  ' +
      r[4] +
      '\n';
  // les contrôles : « Tout allumé » deux fois à 0,75 et deux fois en pleine taille
  const L = n => res.find(r => r[0] === n),
    ctl = (a, b, quoi) => {
      if (!a || !b) return;
      const f = a[1].toFixed(0) + ' puis ' + b[1].toFixed(0) + ' img/s';
      t +=
        'Contrôle ' +
        quoi +
        ' : ' +
        f +
        (b[1] < a[1] * 0.9 ? ', le téléphone a chauffé : lignes « Tout sauf… » faussées' : ', mesure fiable') +
        '\n';
    };
  ctl(L('Tout allumé, 3D à 1'), L('3D à 1, à nouveau'), 'en pleine taille');
  ctl(L('Tout allumé'), L('Tout allumé, à nouveau'), 'à 0,75');
  return t;
}
function rnCopier(t) {
  try {
    if (navigator.clipboard && navigator.clipboard.writeText)
      return navigator.clipboard.writeText(t).then(
        () => true,
        () => false
      );
  } catch (_) {}
  return Promise.resolve(false);
}
function rnMesFin() {
  const m = RN.mes,
    t = rnMesTexte(m.res);
  RN.mes = null;
  RN.force = null;
  RN.mesTxt = t;
  const b = document.getElementById('rnMesB');
  if (b) b.remove();
  const d = rnMesBoite('rnMes', 'top:6%;max-width:94vw;max-height:86vh;overflow:auto;padding:10px 12px');
  d.innerHTML =
    '<pre style="margin:0 0 8px;font:inherit;white-space:pre;user-select:text;-webkit-user-select:text"></pre><button data-m="c">Copier</button> <button data-m="x">Fermer ✕</button> <span></span>';
  d.querySelector('pre').textContent = t;
  for (const bt of d.querySelectorAll('button'))
    bt.style.cssText =
      'font:inherit;padding:6px 12px;border-radius:8px;border:1px solid #8a6a3a;background:#3a2c1a;color:#f4ead2';
  const dit = ok => (d.querySelector('span').textContent = ok ? 'Copié : colle-le à Claude' : 'Appuie sur « Copier »');
  d.querySelector('[data-m=c]').onclick = () => rnCopier(t).then(dit);
  d.querySelector('[data-m=x]').onclick = () => d.remove();
  rnCopier(t).then(dit); // sans geste, l'iPhone refuse souvent : le bouton « Copier » est là pour ça
}
