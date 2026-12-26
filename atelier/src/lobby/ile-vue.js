// [lobby/ile-vue.js] (V26.1, « quand mon pote est sur mon île, il me voit dans des montagnes alors qu'il n'y en a pas ») Chez le chef d'une île d'essai, un pote voit la même île que lui.
// Le paquet de l'île (islPack, crewPackNow) ne porte que les bâtiments et un relief borné à -3 m. Le reste vient d'un nœud à part, facultatif (une version d'avant l'ignore), que seul le
// chef écrit : iles/<code>/six/sol = { plat : l'île mise à plat, pl : la place de chaque chantier, ca : chantiers cachés, c : le creusé profond, p : le sol peint, cas : les cascades posées,
// bio : les biomes, w : l'eau, so : les sources, b : les bâtiments des places, t }. Il arrive avec l'île (crewRecu) ; islApply le pose avec le relief ; l'eau seule est posée sans refaire l'île.
// Rien de tout cela n'entre dans la sauvegarde du visiteur : de retour chez soi, son sol peint et son eau sont relus de sa sauvegarde.
var SOLV = { S: null, code: '', sig: '', eau: '', pris: false, pub: '', pubT: 0, eauT: 0 };
// ce que le chef montre, chez lui ; null ailleurs
function solVu() {
  return SOLV && SOLV.S && VISIT.on && CREW.on && SOLV.code === CREW.code ? SOLV.S : null;
}
// un invité sur l'île d'essai : il voit les bâtiments des places, il n'y touche pas
const solInvite = () => !!solVu() && CREW.role === 'invite',
  solJson = (s, d) => {
    try {
      const v = JSON.parse(s);
      return v && typeof v === 'object' ? v : d;
    } catch (_) {
      return d;
    }
  },
  solTxt = s => (typeof s === 'string' ? s : ''),
  // ce qui demande de refaire l'île (l'eau, elle, se pose à part)
  solSig = S =>
    S ? [S.plat ? 1 : 0, S.pl, S.ca ? 1 : 0, S.c, S.p, S.cas, S.bio, S.b].map(v => v || '').join('|') : '',
  solEauSig = S => (S ? solTxt(S.w) + '|' + solTxt(S.so) : '');
// ---- le chef
function solPack() {
  const pl = {},
    b = {};
  if (l3On())
    for (const P of l3Plan()) {
      if (!P.cercle) pl[P.id] = [P.x, P.z];
    }
  const B = (save.l3 && save.l3.b) || {};
  for (const k of Object.keys(B)) if (B[k] && (B[k].l > 0 || B[k].fin)) b[k] = [B[k].l || 0, B[k].fin || 0];
  return {
    plat: solPlat() ? 1 : 0,
    pl: JSON.stringify(pl),
    ca: save.l3 && save.l3.cache ? 1 : 0,
    c: save.creux || '',
    p: save.peint || '',
    cas: JSON.stringify(Array.isArray(save.cascP) ? save.cascP : []),
    bio: JSON.stringify(BIO.L.map(bioLigne)),
    b: JSON.stringify(b),
    w: save.eau || '',
    so: JSON.stringify(Array.isArray(save.sources) ? save.sources : [])
  };
}
// à chaque image (lobby/boucle.js) : toutes les 3 s, ce qui a changé part ; l'eau qui coule, toutes les 15 s au plus
function solTick(now) {
  if (now - SOLV.pubT < 3000) return;
  SOLV.pubT = now;
  const nu = NU();
  if (!nu || !nu.actif || !CREW.home || VISIT.on || !save.monCrew || !consOn() || window.__palApercu || PALM.on) return;
  const P = solPack(),
    s1 = solSig(P),
    sig = save.monCrew + '|' + s1 + '|' + solEauSig(P);
  if (sig === SOLV.pub) return;
  if (SOLV.pub.startsWith(save.monCrew + '|' + s1 + '|') && now - SOLV.eauT < 15000) return;
  SOLV.pub = sig;
  SOLV.eauT = now;
  P.t = Date.now();
  nu.ecrire('iles/' + save.monCrew + '/six/sol', P).catch(() => (SOLV.pub = ''));
}
// ---- le pote : ce qui arrive avec l'île (lobby/crew.js : crewRecu, avant de la dessiner) ; rend vrai si l'île est à refaire
function solRecu(code, v) {
  const S = v && v.essai && v.six && v.six.sol && typeof v.six.sol === 'object' ? v.six.sol : null,
    sig = code + '|' + solSig(S),
    neuf = sig !== SOLV.sig;
  SOLV.S = S;
  SOLV.code = code;
  SOLV.sig = sig;
  if (neuf)
    L3.plan = null; // les places du chef
  else if (solVu()) solEau();
  return neuf;
}
// (lobby/multi.js : islApply, le relief vient d'être lu) le creusé profond et le sol peint de l'île affichée, l'eau, les bâtiments des places
function solApplique() {
  const S = solVu();
  creuxLire(S ? solTxt(S.c) : VISIT.on ? '' : save.creux);
  peintLire(S ? solTxt(S.p) : VISIT.on ? '' : save.peint);
  if (typeof IPS !== 'undefined') IPS.peintN = (IPS.peintN || 0) + 1;
  if (S && l3On()) {
    l3Plan(); // les places d'abord : terraPlan met leur sol à niveau (l6Sols lit L3.plan)
    const b = solJson(S.b, {});
    for (const k of Object.keys(b)) {
      const B = l3B(k);
      if (B && Array.isArray(b[k])) {
        B.l = +b[k][0] || 0;
        B.fin = +b[k][1] || 0;
      }
    }
  }
  solEau();
}
// l'eau de l'île affichée : celle du chef, ou la sienne en rentrant
function solEau() {
  const S = solVu();
  if (!S && !SOLV.pris) return;
  const s = S ? SOLV.code + '|' + solEauSig(S) : '';
  if (S && SOLV.pris && s === SOLV.eau) return;
  const so = S ? solJson(S.so, []) : save.sources;
  eauLire(S ? solTxt(S.w) : save.eau);
  EAU.src = (Array.isArray(so) ? so : Object.values(so || {}))
    .filter(p => Array.isArray(p) && Number.isFinite(p[0]) && Number.isFinite(p[1]))
    .slice(0, 8)
    .map(p => [p[0], p[1]]);
  EAU.vu = false; // la zone mouillée est relue (eauTick)
  EAU.dort = false;
  EAU.ch = false;
  SOLV.pris = !!S;
  SOLV.eau = s;
}
