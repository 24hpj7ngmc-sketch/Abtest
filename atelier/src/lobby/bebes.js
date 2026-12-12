// [lobby/bebes.js] (ressources, 5/12/2026, commande § 2 « L'Alzium : les bandes de bébés dragons ») Les bandes de bébés dragons du ciel de l'île, et la vie du joueur sur l'île.
// Une bande arrive toutes les 20 min, reste 1 h (annonce 5 min avant le départ) ; deux au plus en même temps. Tout se tire de l'heure du téléphone et du code de l'île (comme le grand dragon, lobby/dragon.js) :
// la bande numéro n (n = l'heure / 20 min) existe si n n'est pas un multiple de 3 plus 2 (deux bandes par heure se chevauchent : jamais trois), son nombre de dragons, leurs couleurs (BAR.chance), leurs tours et leurs
// loopings sortent d'un tirage au hasard fixé par « code de l'île : n » : tous les joueurs d'une île voient les mêmes dragons au même endroit, sans rien envoyer.
// Un dragon abattu : sur une île de crew, `iles/<code>/bebes/<n> = masque des dragons tués` (un bit par dragon, lu dans CR.v / CR.hv, qui contiennent toute l'île) ; sinon chez soi seulement (save.beb = { n : masque }).
// Pas chez un autre hors crew (VISIT.on sans CREW.on), pas dans les mini-jeux (la boucle du lobby ne tourne pas). window.__nobebes : pas de bandes (les pages de test) ; window.__bebT : l'heure imposée (s).
// Les dragons : un seul modèle allégé (MODELS['cel.bebe']) par couleur, au plus BEB.max à l'écran (les plus proches) ; ils volent en cercle au-dessus du village et font un looping de temps en temps ; l'un d'eux pique sur
// le joueur et crache une petite flamme (vrais dégâts : la vie sur l'île, ileVie ; depuis la V19.0 plus de flamme : BEB.crache) ; si on en touche un, toute la bande fonce sur le tireur et crache plus souvent. 3 à 5 tirs abattent un dragon (le chiffre est fixé par dragon).
// Le dragon abattu tombe en tournoyant ; son Alzium (BAR.dragon) vole jusqu'au compteur (matGagner → gainsVol).
const BEB = {
  slot: 1200, // s : une bande toutes les 20 min
  vie: 3600, // s : une bande reste 1 h
  avis: 300, // s : l'annonce du départ, 5 min avant
  max: 12, // dragons montrés au plus
  crache: false, // (V19.0, sa demande : « Je veux qu'ils ne crachent pas, ça me saoule de me faire attaquer h24 ») plus aucune flamme ; true les remet
  rd: {}, // l'état de chaque dragon : clé « id bande : i »
  inf: {}, // les bandes calculées : id → { id, t0, dr: [{ col, need, … }] }
  ann: {}, // les annonces déjà faites : id → { a: arrivée, d: départ }
  mk: {}, // les dragons abattus (mémoire de la session) : « code : id » → masque
  dev: [], // les bandes du DEV (chez soi seulement)
  fl: [], // les flammes en vol : { x, y, z, vx, vy, vz, t, dmg }
  cd: 0, // la pause avant la prochaine piqûre
  nTue: 0, // les dragons abattus depuis le chargement (tests)
  nFlam: 0, // les flammes crachées (tests)
  vues: 0,
  mat: {},
  cols: ['vert', 'bleu', 'violet', 'dore'],
  coul: { vert: '#5fe06a', bleu: '#4aa8ff', violet: '#b06cff', dore: '#ffd23a' }
};
// la vie du joueur sur l'île (100) ; elle ne se montre que quand on vient d'être touché
const VIE = { hp: 100, max: 100, t: -99, dev: 0, nT: 0 };
if (!save.beb || typeof save.beb !== 'object') save.beb = {};
const bebT = () => (window.__bebT !== undefined ? window.__bebT : Date.now() / 1000),
  bebCode = () => (crewIci() && CREW.code) || save.monCrew || 'solo',
  // faut-il des dragons ici : l'île du joueur, ou une île de crew visitée (pas chez un autre hors crew)
  bebOn = () => !window.__nobebes && LB.on && (!VISIT.on || CREW.on);
// un tirage reproductible : une chaîne → une suite de nombres entre 0 et 1
function bebR(s) {
  let h = 1779033703 ^ s.length;
  for (let i = 0; i < s.length; i++) {
    h = Math.imul(h ^ s.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  let a = h >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
// une bande : son id, son début (s), ses dragons
function bebBande(id, t0) {
  let B = BEB.inf[id];
  if (B) return B;
  const r = bebR(id),
    n = 4 + Math.floor(r() * 5),
    R0 = Math.min(RI * 0.3, 20 + r() * 20),
    ang = r() * 6.283,
    cx = Math.sin(ang) * R0 * r(),
    cz = Math.cos(ang) * R0 * r(),
    dr = [];
  for (let i = 0; i < n; i++) {
    // la couleur : BAR.chance (vert 60 %, bleu 28 %, violet 10 %, doré 2 %)
    let u = r(),
      col = 'vert';
    for (const c of BEB.cols) {
      if (u < BAR.chance[c]) {
        col = c;
        break;
      }
      u -= BAR.chance[c];
    }
    dr.push({
      col,
      need: 3 + Math.floor(r() * 3), // 3 à 5 tirs
      a0: (i / n) * 6.283 + r() * 0.5,
      w: (0.28 + r() * 0.16) * (r() < 0.5 ? -1 : 1) * 0.85,
      R: 14 + r() * 14,
      h: 9 + r() * 9,
      ph: r() * 6.283,
      lp: 11 + r() * 9, // un looping toutes les 11 à 20 s
      lo: r() * 20
    });
  }
  // un sens de rotation par bande (ils tournent ensemble), un seul rayon de base
  const sens = r() < 0.5 ? -1 : 1;
  for (const d of dr) d.w = Math.abs(d.w) * sens;
  return (BEB.inf[id] = { id, t0, cx, cz, dr });
}
// les bandes là à l'heure t : la 20ᵉ minute → n ; n % 3 === 2 saute ; une bande dure 1 h ; + celles du DEV
function bebActives(t) {
  const L = [],
    n1 = Math.floor(t / BEB.slot),
    code = bebCode();
  // (le livre, lot 2) la trêve du chapitre 2 : les dragons laissent le village en paix (lobby/quetes-chapitres.js)
  for (let n = qtTreve() ? n1 - 3 : n1; n >= n1 - 2; n--) {
    if (((n % 3) + 3) % 3 === 2) continue;
    const t0 = n * BEB.slot;
    if (t >= t0 && t < t0 + BEB.vie) L.push(bebBande(code + ':' + n, t0));
  }
  for (const D of BEB.dev) if (t >= D.t0 && t < D.t0 + BEB.vie) L.push(D);
  return L;
}
// ---- les dragons abattus : le masque de la bande (chez soi : save.beb ; crew : le serveur ; plus ce que cette session sait déjà)
function bebMasque(B) {
  const dev = B.id.startsWith('dev');
  let m = BEB.mk[bebCode() + '|' + B.id] || 0;
  if (dev) return m;
  const n = B.id.slice(B.id.lastIndexOf(':') + 1);
  if (!CREW.on) m |= save.beb[n] | 0;
  const v = CREW.on ? CR.v : CR.hv,
    s = v && v.bebes && v.bebes[n];
  if (Number.isFinite(+s)) m |= +s | 0;
  return m;
}
function bebTuerMasque(B, i) {
  const k = bebCode() + '|' + B.id;
  BEB.mk[k] = BEB.mk[k] | 0 | (1 << i);
  if (B.dr.every((_, j) => (bebMasque(B) | BEB.mk[k]) & (1 << j))) vieBebes(B, 'defense'); // (le livre, lot 1) toute la bande est tombée : le village respire
  if (B.id.startsWith('dev')) return;
  const n = B.id.slice(B.id.lastIndexOf(':') + 1),
    m = bebMasque(B) | BEB.mk[k];
  if (!CREW.on) {
    save.beb[n] = m;
    for (const q in save.beb) if (+q < +n - 6) delete save.beb[q];
    persist();
  }
  // sur une île de crew (la sienne ou une visitée) : écrit pour les autres
  if (crewIci() && CREW.code && typeof NUAGE === 'object' && NUAGE && NUAGE.actif)
    NUAGE.ecrire('iles/' + CREW.code + '/bebes/' + n, m).catch(() => {});
}
// ---- où est un dragon à l'heure t (le programme, le même pour tous) : sa place, sa direction, son haut
function bebProg(B, d, t) {
  const a = d.a0 + d.w * t,
    sn = Math.sin(a),
    cs = Math.cos(a),
    R = d.R,
    x0 = B.cx + sn * R,
    z0 = B.cz + cs * R,
    gy = Math.hypot(x0, z0) < RI ? hAt(x0, z0) : 0,
    sg = d.w < 0 ? -1 : 1,
    hx = sg * cs,
    hz = -sg * sn,
    y0 = gy + d.h + 4 * Math.sin(t * 0.5 + d.ph);
  // un looping dans le plan vertical de sa direction : 3,2 s, rayon 4 m (même vitesse que le vol)
  const u = (((t + d.lo) % d.lp) + d.lp) % d.lp,
    Ld = 3.2;
  let ph = 0,
    x = x0,
    y = y0,
    z = z0;
  if (u < Ld) {
    ph = (u / Ld) * 6.283;
    const Rl = 4;
    x += hx * Rl * Math.sin(ph);
    z += hz * Rl * Math.sin(ph);
    y += Rl * (1 - Math.cos(ph));
  }
  const c = Math.cos(ph),
    s = Math.sin(ph);
  return { x, y, z, f: [hx * c, s, hz * c], up: [-hx * s, c, -hz * s] };
}
const bebNorm = v => {
  const l = Math.hypot(v[0], v[1], v[2]) || 1;
  return [v[0] / l, v[1] / l, v[2] / l];
};
// la base (droite, haut, avant) → angles d'Euler en ordre YXZ (le +Z du modèle vers l'avant)
function bebEuler(g, f, up) {
  const x = bebNorm([up[1] * f[2] - up[2] * f[1], up[2] * f[0] - up[0] * f[2], up[0] * f[1] - up[1] * f[0]]),
    y = [f[1] * x[2] - f[2] * x[1], f[2] * x[0] - f[0] * x[2], f[0] * x[1] - f[1] * x[0]],
    m23 = f[1],
    m13 = f[0],
    m33 = f[2];
  g.rotation.order = 'YXZ';
  const ex = Math.asin(-Math.max(-1, Math.min(1, m23)));
  if (Math.abs(m23) < 0.99999) g.rotation.set(ex, Math.atan2(m13, m33), Math.atan2(x[1], y[1]));
  else g.rotation.set(ex, Math.atan2(-x[2], x[0]), 0);
}
// ---- l'état d'un dragon
function bebRD(B, i) {
  const k = B.id + ':' + i;
  let r = BEB.rd[k];
  if (!r) {
    const d = B.dr[i];
    r = BEB.rd[k] = {
      k,
      B,
      i,
      d,
      g: null,
      x: 0,
      y: 30,
      z: 0,
      mix: 0,
      fx: 0,
      fy: 30,
      fz: 0,
      ch: 0,
      hits: 0,
      mort: null,
      gone: false,
      f: [0, 0, 1],
      up: [0, 1, 0],
      px: 0,
      py: 0,
      pz: 0,
      atk: 0,
      sp: 0
    };
    const p = bebProg(B, d, bebT());
    Object.assign(r, { x: p.x, y: p.y, z: p.z, fx: p.x, fy: p.y, fz: p.z, px: p.x, py: p.y, pz: p.z });
  }
  return r;
}
function bebMesh(r) {
  if (r.g) return r.g;
  const g = (r.g = mdlOf('cel.bebe', { col: r.d.col }, 'beb-' + r.d.col, { cast: false, recv: false }));
  g.rotation.order = 'YXZ';
  lob.add(g);
  return g;
}
function bebRetire(r) {
  if (r.g) {
    lob.remove(r.g);
    r.g = null;
  }
}
// la bande est partie / un dragon a disparu
function bebRetireTout(garde) {
  for (const k in BEB.rd) {
    if (garde && garde.has(k)) continue;
    bebRetire(BEB.rd[k]);
    delete BEB.rd[k];
  }
}
// ---- les coups reçus (lobby/dragon.js, drgHurt, lui passe la main)
function bebHurt(g, dmg, el, o) {
  const r = g.ref,
    t = bebT();
  if (!r || r.mort || r.gone) return;
  r.hits++;
  cbBurst(r.x, r.y, r.z, el, o && o.crit ? 12 : 7, 1.3);
  r.fr = performance.now();
  // la bande riposte : elle fonce sur le tireur, 12 s
  for (const q of bebTous()) if (q.B === r.B && !q.mort) q.ch = t + 12;
  r.B.rage = t + 14;
  if (r.hits >= r.d.need) bebTue(r);
}
function bebTue(r) {
  r.mort = {
    t0: performance.now(),
    vx: (cbR() - 0.5) * 4,
    vy: 2 + cbR() * 2,
    vz: (cbR() - 0.5) * 4,
    sp: 5 + cbR() * 4
  };
  BEB.nTue++;
  BEB.last = { k: r.k, col: r.d.col, az: BAR.dragon[r.d.col] || 0 };
  bebTuerMasque(r.B, r.i);
  cbBurst(r.x, r.y, r.z, 'feu', 14, 1.6);
  SND.play('boom', 0.6);
  // son Alzium vole jusqu'au compteur (par couleur : BAR.dragon)
  matGagner({ az: BAR.dragon[r.d.col] || 0 }, { x: r.x, y: r.y, z: r.z });
  qtFait('dragon'); // (le livre, lot 2) « abats n bébés dragons »
}
const bebTous = () => Object.values(BEB.rd);
// les boules de touche des dragons en vol (lobby/combat.js : le tir les voit comme le grand dragon : k 'dra', une boule)
function bebCibles() {
  const L = [];
  if (!bebOn()) return L;
  for (const r of bebTous())
    if (r.g && !r.mort && !r.gone)
      L.push({
        k: 'dra',
        ref: r,
        id: 'b' + r.k,
        x: r.x,
        y: r.y - 1.1 * (r.B.gros || 1),
        z: r.z,
        r: 1.1 * (r.B.gros || 1),
        h: 2.2 * (r.B.gros || 1),
        tete: 0
      });
  return L;
}
// ---- la vie sur l'île
const ileVie = () => ({ hp: VIE.hp, max: VIE.max });
// n points de dégâts (de : qui, pour les tests ; le feu des dragons) ; à zéro : retour à la Maison, vie pleine
function ileVieTouche(n, de) {
  n = Math.max(0, Math.round(n));
  if (!n) return;
  VIE.hp = Math.max(0, VIE.hp - n);
  VIE.t = performance.now() / 1000;
  VIE.nT++;
  // « derrière en feu » : un bond, de la fumée et des flammèches derrière la caméra, un son court, le chiffre et le flash rouge (cbRecu)
  const ex = LB.x + Math.sin(LB.yaw) * 0.9,
    ez = LB.z + Math.cos(LB.yaw) * 0.9,
    ey = LB.eye + LB.y - 1.0;
  cbRecu(n, 'feu', 0, 0, false);
  cbSmoke(ex, ey, ez, 5);
  cbBurst(ex, ey, ez, 'feu', 6, 0.5);
  LB.vy = Math.max(LB.vy || 0, 4);
  SND.play('fire');
  if (VIE.hp <= 0) {
    VIE.hp = VIE.max;
    VIE.t = performance.now() / 1000;
    lobSpawn();
    toast('Tes fesses ont trop chauffé ! Te revoilà à ta Maison');
  }
}
// à chaque image : la vie remonte doucement, la barre de l'ATH n'est montrée que juste après un coup
function bebVieTick(dt) {
  const now = performance.now() / 1000;
  if (VIE.hp < VIE.max && now - VIE.t > 4) VIE.hp = Math.min(VIE.max, VIE.hp + 6 * dt);
  const vue = now - VIE.t < 5;
  if (ath.el && ath.el.vie) {
    const e = ath.el.vie;
    if (vue === !!e.hidden) e.hidden = !vue;
    e.style.display = vue ? '' : 'none';
  }
  if (vue) ath.vie(VIE.hp, VIE.max);
}
// ---- les flammes : une petite boule de feu lente, qui touche si on ne l'esquive pas
function bebCracher(r, cible) {
  const dx = cible[0] - r.x,
    dy = cible[1] - r.y,
    dz = cible[2] - r.z,
    l = Math.hypot(dx, dy, dz) || 1,
    v = 17,
    rage = bebT() < (r.B.rage || 0);
  BEB.fl.push({
    x: r.x,
    y: r.y,
    z: r.z,
    vx: (dx / l) * v,
    vy: (dy / l) * v,
    vz: (dz / l) * v,
    t: 0,
    dmg: rage ? 16 : 12
  });
  BEB.nFlam++;
  cbFlash(r.x, r.y, r.z, 1.4, 'feu');
}
function bebFlammes(dt) {
  const o = cbEye();
  for (let i = BEB.fl.length - 1; i >= 0; i--) {
    const f = BEB.fl[i];
    f.t += dt;
    f.x += f.vx * dt;
    f.y += f.vy * dt;
    f.z += f.vz * dt;
    cbPart(
      f.x,
      f.y,
      f.z,
      (cbR() - 0.5) * 1.2,
      (cbR() - 0.3) * 1.2,
      (cbR() - 0.5) * 1.2,
      cbGM(cbR() < 0.5 ? 'feu' : 'elec'),
      0.3,
      1.1,
      0
    );
    // elle touche : à moins d'1,1 m du corps (entre les pieds et la tête)
    const dy = f.y - (LB.y + 0.9);
    if (Math.hypot(f.x - LB.x, f.z - LB.z) < 1.1 && Math.abs(dy) < 1.4 + 0.1) {
      BEB.fl.splice(i, 1);
      ileVieTouche(f.dmg, 'dragon');
    } else if (f.t > 1.8 || Math.hypot(o[0] - f.x, o[2] - f.z) > 120) BEB.fl.splice(i, 1);
  }
}
// ---- à chaque image du lobby (lobby/boucle.js)
function bebTick(dt, now) {
  dt = Math.min(dt, 0.1);
  bebVieTick(dt);
  if (!bebOn()) {
    if (Object.keys(BEB.rd).length) bebRetireTout();
    BEB.fl.length = 0;
    BEB.vues = 0;
    return;
  }
  const t = bebT(),
    P = [LB.x, LB.eye + LB.y - 0.3, LB.z],
    act = bebActives(t),
    garde = new Set();
  // les annonces : l'arrivée (une fois par bande), le départ 5 min avant
  for (const B of act) {
    const A = BEB.ann[B.id] || (BEB.ann[B.id] = { a: false, d: false }),
      reste = B.t0 + BEB.vie - t,
      vivants = B.dr.filter((_, i) => !(bebMasque(B) & (1 << i))).length;
    if (!A.a && vivants && reste > BEB.avis) {
      A.a = true;
      ath.alerte('🐉 Une bande de bébés dragons arrive · ' + vivants + ' dragons', { duree: 5, cle: 'beb' + B.id });
      vieBebes(B, 'attaque'); // (le livre, lot 1) le village s'en inquiète (lobby/vie-village.js)
    }
    if (!A.d && vivants && reste <= BEB.avis) {
      A.d = true;
      A.a = true;
      ath.alerte('Les bébés dragons repartent dans 5 min', { niveau: 'orange', duree: 5, cle: 'bebd' + B.id });
    }
  }
  // les dragons de chaque bande
  const L = [];
  for (const B of act) {
    const m = bebMasque(B),
      leave = Math.max(0, Math.min(1, (t - (B.t0 + BEB.vie - 8)) / 8));
    for (let i = 0; i < B.dr.length; i++) {
      const r = bebRD(B, i);
      garde.add(r.k);
      if (r.mort) {
        bebChute(r, dt);
        continue;
      }
      if (m & (1 << i)) {
        // abattu par un autre (ou déjà avant mon arrivée) : il disparaît
        if (!r.gone && r.g) cbBurst(r.x, r.y, r.z, 'feu', 8, 1);
        r.gone = true;
        bebRetire(r);
        continue;
      }
      r.gone = false;
      const p = bebProg(B, r.d, t);
      // la poursuite : libre vers le tireur (12 s) ; sinon le programme
      const chase = t < r.ch || t < r.atk;
      if (chase) {
        const a = t * 1.7 + r.i * 1.3,
          tx = P[0] + Math.sin(a) * 6,
          ty = P[1] + 2 + Math.sin(a * 0.7) * 1.5,
          tz = P[2] + Math.cos(a) * 6,
          v = t < r.ch ? 15 : 13,
          dx = tx - r.fx,
          dy = ty - r.fy,
          dz = tz - r.fz,
          l = Math.hypot(dx, dy, dz) || 1,
          s = Math.min(l, v * dt);
        r.fx += (dx / l) * s;
        r.fy += (dy / l) * s;
        r.fz += (dz / l) * s;
        r.mix = Math.min(1, r.mix + 3 * dt);
      } else r.mix = Math.max(0, r.mix - 0.45 * dt);
      const k = r.mix,
        nx = p.x + (r.fx - p.x) * k,
        ny = p.y + (r.fy - p.y) * k + leave * leave * 140,
        nz = p.z + (r.fz - p.z) * k;
      const vx = (nx - r.x) / Math.max(dt, 0.001),
        vy = (ny - r.y) / Math.max(dt, 0.001),
        vz = (nz - r.z) / Math.max(dt, 0.001);
      r.x = nx;
      r.y = ny;
      r.z = nz;
      if (k > 0.02) {
        // direction : la vitesse réelle, mélangée au programme
        const fv = bebNorm([vx, vy, vz]),
          f = bebNorm([p.f[0] * (1 - k) + fv[0] * k, p.f[1] * (1 - k) + fv[1] * k, p.f[2] * (1 - k) + fv[2] * k]),
          up = bebNorm([p.up[0] * (1 - k), p.up[1] * (1 - k) + k, p.up[2] * (1 - k)]);
        r.f = f;
        r.up = up;
      } else {
        r.f = p.f;
        r.up = p.up;
      }
      L.push(r);
    }
  }
  // ceux qui sont dans les bandes qui ont fini : retirés
  for (const k in BEB.rd)
    if (!garde.has(k)) {
      bebRetire(BEB.rd[k]);
      delete BEB.rd[k];
    }
  // les plus proches : montrés (au plus BEB.max, les morts qui tombent comptent aussi)
  L.sort((a, b) => Math.hypot(a.x - LB.x, a.z - LB.z) - Math.hypot(b.x - LB.x, b.z - LB.z));
  const tombes = bebTous().filter(r => r.mort && r.g).length;
  BEB.vues = 0;
  L.forEach((r, j) => {
    if (j < BEB.max - tombes) {
      const g = bebMesh(r);
      g.visible = true;
      g.position.set(r.x, r.y, r.z);
      g.scale.setScalar(r.B.gros || 1); // (le livre, lot 2) le dragon en colère qui vient reprendre son œuf
      bebEuler(g, r.f, r.up);
      K.pose(g, now / 1000, r.d.ph, 1 + (r.fr && performance.now() - r.fr < 300 ? 0.5 : 0));
      BEB.vues++;
    } else if (r.g) bebRetire(r);
  });
  // les flammes : de temps en temps l'un pique sur le joueur ; la bande en colère crache plus souvent
  BEB.cd -= dt;
  const rage = act.some(B => t < (B.rage || 0));
  if (!BEB.crache) {
    BEB.fl.length = 0;
    bebFlammes(dt);
    return;
  }
  if (BEB.cd <= 0) {
    BEB.cd = rage ? 1.6 + cbR() * 1.4 : 7 + cbR() * 7;
    const proches = L.filter(r => r.g && Math.hypot(r.x - LB.x, r.z - LB.z) < 80 && (!rage || t < r.ch));
    const r = proches.length ? proches[Math.floor(cbR() * proches.length)] : null;
    if (r) {
      r.atk = t + 2.6;
      r.sp = t + 1.2;
    }
  }
  for (const r of L)
    if (r.sp && t >= r.sp) {
      r.sp = 0;
      bebCracher(r, P);
    }
  bebFlammes(dt);
}
// un dragon abattu : il tombe en tournoyant, jusqu'au sol, puis disparaît dans une gerbe d'étincelles
function bebChute(r, dt) {
  const M = r.mort,
    g = r.g;
  M.vy -= 14 * dt;
  r.x += M.vx * dt;
  r.y += M.vy * dt;
  r.z += M.vz * dt;
  const sol = Math.hypot(r.x, r.z) < RI ? hAt(r.x, r.z) : -40;
  if (g) {
    g.position.set(r.x, r.y, r.z);
    g.rotation.order = 'YXZ';
    const u = (performance.now() - M.t0) / 1000;
    g.rotation.set(u * M.sp * 0.7, u * M.sp, u * M.sp * 0.4);
    K.pose(g, performance.now() / 1000, 0, 0.2);
  }
  if (r.y < sol + 0.3 || performance.now() - M.t0 > 3500) {
    cbBurst(r.x, Math.max(r.y, sol + 0.5), r.z, 'feu', 10, 1);
    bebRetire(r);
    r.gone = true;
    delete BEB.rd[r.k];
    r.fin = true;
  }
}
// ---- DEV : faire venir une bande de bébés dragons tout de suite (chez soi seulement : elle n'existe pas pour les autres)
function bebVenir() {
  const t = bebT(),
    B = bebBande('dev' + BEB.dev.length + ':' + Math.floor(t), t);
  BEB.dev.push(B);
  return B;
}
// ---- la mini-carte : un point de couleur par dragon en vol (appelé par lobMini)
function bebCarte(g, X, Z, big) {
  if (!bebOn()) return;
  g.save();
  for (const r of bebTous()) {
    if (r.mort || r.gone) continue;
    g.fillStyle = BEB.coul[r.d.col] || '#fff';
    g.strokeStyle = 'rgba(8,28,38,.85)';
    g.lineWidth = 1.2;
    g.beginPath();
    g.arc(X(r.x), Z(r.z), big ? 2.4 : 3, 0, 7);
    g.fill();
    g.stroke();
  }
  g.restore();
}
