// [lobby/vie-fete.js] (le livre, lot 1) La fête du village. Quand l'humeur est au plus haut (VIE_T.fete.seuil), une fois par jour au plus (Proposition : VIE_T.fete.parJour) :
// des lanternes en guirlandes autour de la Grand-Place (devant le Hall sur un village qui n'a pas de Grand-Place), la musique de fête (sons/musique.js : « fete »), les villageois
// qui dansent en ronde, et une heure de bonus d'or et d'éclats en partie (lobby/gains.js : payOut × vieFeteK). Le thème change chaque jour (VIE_T.fetes) ; ceux dont c'est la fête
// préférée dansent les premiers. Elle se sert du jour et de la nuit du nouveau rendu : le soir, les lanternes brillent et des feux d'artifice montent.
// Gardé dans save.vie.f = { t: début, j: jour, th: thème, n: fêtes du jour }. Le bonus est pour toi (le crew entier : plus tard, par le serveur).
const VFE = { g: null, sig: '', halos: [], feuT: 0, nb: 0 };
const VFE_H = 5.3, // la hauteur des mâts
  VFE_PAS = [1, 3], // les guirlandes : d'un mât au suivant (le tour), d'un mât au troisième (l'étoile au-dessus de la place)
  vieFeteCorde = (u, pas) => VFE_H - 0.1 - (pas > 1 ? 0.75 : 1.3) * Math.sin(u * Math.PI), // la corde qui pend entre deux mâts (u de 0 à 1)
  vieFetePar = () => Math.max(1, Math.round((VIE_T.fete.lanternes - 8) / 16)); // les lampions par guirlande (8 mâts, 16 guirlandes)
const vieFeteTheme = () => VIE_FETES[((vieJour() % VIE_FETES.length) + VIE_FETES.length) % VIE_FETES.length];
// l'état de la fête : { on, th, reste (secondes), faite (celle d'aujourd'hui a déjà eu lieu) }
function vieFete() {
  const f = vieOn() && save.vie && save.vie.f,
    F = VIE_T.fete,
    now = Date.now();
  if (!f || !Number.isFinite(f.t)) return { on: false, th: vieFeteTheme(), reste: 0, faite: false };
  const reste = F.duree - (now - f.t) / 1000,
    on = reste > 0 && reste <= F.duree;
  return {
    on,
    th: VIE_T.fetes[f.th] ? f.th : vieFeteTheme(),
    reste: on ? reste : 0,
    faite: !on && f.j === vieJour() && (f.n || 1) >= F.parJour
  };
}
const vieFeteOn = () => vieFete().on,
  // (V22.20) en visite sur l'île d'essai d'un pote pendant sa fête (lobby/multi.js : LN.feVu, tiré de son `lv.fe`) : le bonus vaut aussi
  vieFeteChez = () =>
    typeof LN === 'object' &&
    !!LN.feVu &&
    LN.feVu.fin > Date.now() &&
    typeof lobIsle === 'function' &&
    lobIsle() === LN.feVu.isle,
  vieFeteK = () => ((vieOn() && vieFete().on) || vieFeteChez() ? 1 + VIE_T.fete.bonus : 1);
// où l'on danse : la Grand-Place du plan du village, sinon le parvis du Hall
function vieFeteLieu() {
  if (typeof planGOn === 'function' && planGOn())
    return { x: PLANG_PLACE[0], z: PLANG_PLACE[1], ronde: 10.5, mats: 19, nom: 'sur la Grand-Place' };
  const B = save.vil.find(B => B.t === 'hall' && !B.o) || save.vil.find(B => CAT[B.t].up);
  if (!B) return { x: 0, z: -10, ronde: 5, mats: 9, nom: 'au cœur du village' };
  const R = rOf(B) + 11;
  return { x: B.x + Math.sin(B.r) * R, z: B.z + Math.cos(B.r) * R, ronde: 5, mats: 9, nom: 'devant le Hall des héros' };
}
function vieFeteLancer(force) {
  if (!vieOn()) return false;
  const s = vieS(),
    f = vieFete(),
    j = vieJour();
  if (f.on || (!force && f.faite)) return false;
  const th = vieFeteTheme(),
    F = VIE_T.fetes[th];
  s.f = { t: Date.now(), j, th, n: s.f && s.f.j === j ? (s.f.n || 1) + 1 : 1 };
  vieEv('fete');
  for (const p of vieGens()) if (p.g[2] === th && !vieBoude(p)) vieAmitie(p, VIE_T.amitie.feteAimee, 'fete');
  vieDire(
    F.n +
      ' ! Le village danse ' +
      vieFeteLieu().nom +
      ' · +' +
      Math.round(VIE_T.fete.bonus * 100) +
      ' % d’or et d’éclats pendant ' +
      Math.round(VIE_T.fete.duree / 60) +
      ' min',
    'new'
  );
  SND.play('pure');
  VV.hu = null;
  persist();
  return true;
}
function vieFeteFin(dit) {
  const s = vieS();
  if (s.f && vieFete().on) s.f.t = Date.now() - VIE_T.fete.duree * 1000 - 1;
  vieFeteOter();
  if (dit) {
    toast('La fête est finie. Le village s’en souviendra');
    toastT = 4;
  }
  VV.hu = null;
  persist();
}
// ---- le décor : huit mâts autour de la place, des guirlandes de lanternes et de fanions entre eux (un seul modèle, fabriqué avec le kit ; ici et pas dans gfx/models/ : l'Atelier ne bouge pas)
MODELS['vie.fete'] = ctx => {
  const b = K.make(6000),
    PAL = K.PAL,
    R = ctx.R || 19,
    n = 8,
    par = vieFetePar(),
    C = ctx.c || 0xffb35a,
    H = VFE_H,
    TAU = Math.PI * 2,
    FAN = [0xd9503f, 0xf3ecdc, 0x4a6ac8, 0xdcc35a],
    TRI = [
      [-0.19, 0],
      [0.19, 0],
      [0, -0.5]
    ],
    // un lampion de papier : un ballon qui brille, deux cercles sombres, un gland dessous
    lant = (x, y, z, s, c) => {
      b.add(K.sph(0.3 * s, 8, 6), { p: [x, y, z], s: [1, 1.12, 1], c, c2: c, ch: 'g', flat: false, jit: 0 });
      b.add(K.cyl(0.13 * s, 0.13 * s, 0.06 * s, 7), { p: [x, y + 0.33 * s, z], c: 0x3a2a1f, jit: 0 });
      b.add(K.cyl(0.1 * s, 0.1 * s, 0.06 * s, 7), { p: [x, y - 0.33 * s, z], c: 0x3a2a1f, jit: 0 });
      b.add(K.cyl(0.02 * s, 0.045 * s, 0.26 * s, 5), { p: [x, y - 0.5 * s, z], c: 0xd9503f, jit: 0 });
    };
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU,
      x = Math.sin(a) * R,
      z = Math.cos(a) * R;
    // le mât : bois, pied de pierre, ruban, grand lampion en haut
    b.add(K.cyl(0.08, 0.14, H, 6), { p: [x, H / 2, z], c: PAL.woodD, c2: PAL.wood });
    b.add(K.cyl(0.26, 0.34, 0.36, 6), { p: [x, 0.18, z], c: PAL.stone, c2: PAL.stoneL });
    b.add(K.cyl(0.1, 0.12, 0.6, 6, { open: true }), { p: [x, 1.6, z], c: FAN[i % 4], jit: 0 });
    lant(x, H + 0.4, z, 1.45, C);
    // les guirlandes : le tour de la place (d'un mât au suivant) et l'étoile au-dessus des danseurs (d'un mât au troisième) ; leurs lampions, leurs fanions
    for (const pas of VFE_PAS) {
      const a2 = ((i + pas) / n) * TAU,
        x2 = Math.sin(a2) * R,
        z2 = Math.cos(a2) * R,
        pts = [],
        K2 = 12;
      for (let k = 0; k <= K2; k++) {
        const u = k / K2;
        pts.push([x + (x2 - x) * u, vieFeteCorde(u, pas), z + (z2 - z) * u]);
      }
      b.add(
        K.tube(
          pts,
          pts.map(() => 0.028),
          4
        ),
        { c: PAL.rope || 0xb59a6a, jit: 0 }
      );
      for (let k = 1; k <= par; k++) {
        const u = k / (par + 1);
        lant(
          x + (x2 - x) * u,
          vieFeteCorde(u, pas) - 0.42,
          z + (z2 - z) * u,
          1,
          [0xffd27a, C, 0xff8a4a][(k + i + pas) % 3]
        );
      }
      const NF = pas > 1 ? 21 : 11,
        ang = Math.atan2(x2 - x, z2 - z);
      for (let k = 0; k < NF; k++) {
        const u = (k + 0.5) / NF;
        if (Math.abs(((u * (par + 1) + 0.5) % 1) - 0.5) < (pas > 1 ? 0.09 : 0.16)) continue; // pas sur un lampion
        b.add(K.prism(TRI, 0.014), {
          p: [x + (x2 - x) * u, vieFeteCorde(u, pas) - 0.03, z + (z2 - z) * u],
          r: [0, ang + Math.PI / 2, 0],
          c: FAN[(k + i) % 4],
          jit: 0
        });
      }
    }
  }
  return { parts: [{ name: 'body', b }], bake: { ground: 0.12, groundH: 0.5 } };
};
function vieFeteHaloTex() {
  if (VFE.tex) return VFE.tex;
  const cv = document.createElement('canvas');
  cv.width = cv.height = 64;
  const c = cv.getContext('2d'),
    gr = c.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, 'rgba(255,255,255,1)');
  gr.addColorStop(0.3, 'rgba(255,255,255,.45)');
  gr.addColorStop(1, 'rgba(255,255,255,0)');
  c.fillStyle = gr;
  c.fillRect(0, 0, 64, 64);
  return (VFE.tex = new THREE.CanvasTexture(cv));
}
function vieFeteDecor() {
  const f = vieFete(),
    L = vieFeteLieu(),
    sig = f.th + '|' + L.x.toFixed(1) + '|' + L.z.toFixed(1) + '|' + L.mats;
  if (VFE.g && VFE.sig === sig && VFE.g.parent === PAY.root) return;
  vieFeteOter();
  const col = new THREE.Color(VIE_T.fetes[f.th].c),
    chaud = new THREE.Color(0xff9a3a).lerp(col, 0.25),
    G = new THREE.Group(),
    y = hAt(L.x, L.z),
    m = mdlOf('vie.fete', { R: L.mats, c: col.getHex() }, f.th + 'R' + L.mats, { cast: false }),
    par = vieFetePar(),
    lueur = (x, y, z, k, c) => {
      const sp = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: vieFeteHaloTex(),
          color: c,
          transparent: true,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          fog: false
        })
      );
      sp.position.set(x, y, z);
      sp.userData.rnSans = 1;
      sp.userData.k = k;
      G.add(sp);
      return sp;
    };
  G.add(m);
  // les halos : un par lampion (plus forts la nuit), et une grande lueur chaude sur la place
  VFE.halos = [];
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * 6.2832,
      x = Math.sin(a) * L.mats,
      z = Math.cos(a) * L.mats;
    VFE.halos.push(lueur(x, VFE_H + 0.4, z, 1, chaud));
    for (const pas of VFE_PAS) {
      const a2 = ((i + pas) / 8) * 6.2832,
        x2 = Math.sin(a2) * L.mats,
        z2 = Math.cos(a2) * L.mats;
      for (let k = 1; k <= par; k++) {
        const u = k / (par + 1);
        VFE.halos.push(lueur(x + (x2 - x) * u, vieFeteCorde(u, pas) - 0.42, z + (z2 - z) * u, 0.62, chaud));
      }
    }
  }
  VFE.nappe = lueur(0, 2.2, 0, 1, new THREE.Color(0x6e4a1e));
  VFE.nappe.scale.set(L.mats * 3.2, 9, 1);
  G.position.set(L.x, y, L.z);
  PAY.root.add(G);
  VFE.g = G;
  VFE.sig = sig;
  VFE.lieu = L;
}
function vieFeteOter() {
  if (VFE.g && VFE.g.parent) VFE.g.parent.remove(VFE.g);
  VFE.g = null;
  VFE.sig = '';
  for (const N of (typeof PAY === 'object' && PAY.pnj) || [])
    if (N.fd !== undefined) {
      delete N.fd;
      N.wait = 0.5 + Math.random() * 2;
    }
  if (VFE.mus && typeof MUSIQUE === 'object' && MUSIQUE.etat().voulu === 'fete') MUSIQUE.jouer('ile');
  VFE.mus = false;
}
// ---- deux fois par seconde (vieTick) : la fête commence-t-elle ? dure-t-elle encore ? qui danse ?
function vieFeteTick(now, nuit) {
  const f = vieFete(),
    F = VIE_T.fete;
  if (!f.on) {
    if (VFE.g) vieFeteFin(true);
    if (!f.faite && LB.on && !lobOv() && vieHumeur().v >= F.seuil) vieFeteLancer();
    return;
  }
  vieFeteDecor();
  // la musique de fête, tant qu'on est sur l'île (les jeux ont la leur)
  if (typeof MUSIQUE === 'object') {
    const v = MUSIQUE.etat().voulu;
    if (v === 'ile' || v === 'ilenuit') {
      MUSIQUE.jouer('fete');
      VFE.mus = true;
    }
  }
  // les danseurs : les habitants qui peuvent marcher et ne boudent pas, ceux qui préfèrent cette fête d'abord
  const L = PAY.pnj
    .filter(N => N.P && N.P.q === 'h' && !N.fixe && !vieBoude(N.P) && N.P.j !== 'garde' && N.hy === undefined)
    .sort((a, b) => (b.P.g[2] === f.th) - (a.P.g[2] === f.th) || +a.P.id.slice(1) - +b.P.id.slice(1))
    .slice(0, F.danseurs);
  VFE.nb = L.length;
  for (const N of PAY.pnj) {
    const i = L.indexOf(N);
    if (i < 0) {
      if (N.fd !== undefined) {
        delete N.fd;
        N.wait = 1;
      }
    } else if (N.fd !== i) {
      N.fd = i;
      N.fdR = 0;
      N.fdT = now;
      N.dedans = false;
      N.rentre = null;
      if (N.wait > 1) N.wait = 0.2 + Math.random();
    }
  }
}
// un danseur (viePnj) : il rejoint la ronde par les chemins, puis il la suit ; rend vrai quand il danse
function vieFeteDanse(N, dt, t, now) {
  if (N.fd === undefined || !VFE.g || !VFE.lieu) return false;
  const L = VFE.lieu,
    n = Math.max(3, VFE.nb),
    a = (N.fd / n) * 6.2832 + t * 0.085,
    tx = L.x + Math.sin(a) * L.ronde,
    tz = L.z + Math.cos(a) * L.ronde,
    d = Math.hypot(tx - N.x, tz - N.z);
  if (d > 2.2) {
    // loin : par les chemins jusqu'au cœur du village, puis tout droit ; s'il n'y arrive pas et qu'on ne le voit pas, il y est
    if ((!N.g.visible && now - N.fdT > 9000) || now - N.fdT > 70000) {
      N.x = tx;
      N.z = tz;
      N.y = hAt(tx, tz);
      return true;
    }
    N.geste = null;
    if (d > 34 && !N.fdR) {
      const B = save.vil.find(B => B.t === 'hall' && !B.o);
      N.fdR = 1;
      if (B) {
        N.path = pnjRoute(N, B);
        const q = N.path.shift();
        N.tx = q[0];
        N.tz = q[1];
        N.wait = 0;
      }
    } else if (d <= 34 || !N.path || !N.path.length) {
      N.path = null;
      N.tx = tx;
      N.tz = tz;
      N.wait = 0;
      N.stuck = 0;
    }
    return false;
  }
  // dans la ronde : il suit le cercle, tourné vers le centre, avec un tour sur lui-même de temps en temps
  N.x += (tx - N.x) * Math.min(1, dt * 4);
  N.z += (tz - N.z) * Math.min(1, dt * 4);
  N.path = null;
  N.geste = null;
  N.wait = 1;
  N.tx = N.x;
  N.tz = N.z;
  const tour = (t * 0.5 + N.fd * 0.37) % 4 < 0.5 ? ((t * 0.5 + N.fd * 0.37) % 4) * 2 * 6.2832 : 0,
    fa = Math.atan2(L.x - N.x, L.z - N.z) + tour;
  N.fdF = [Math.sin(fa), Math.cos(fa)];
  if (tour) N.ry = Math.atan2(-N.fdF[0], -N.fdF[1]);
  return true;
}
// sa pose de danse (viePose) : il saute en mesure, les bras en l'air l'un après l'autre, les jambes qui lancent
function vieFetePose(N, t, nd) {
  const b = t * 2.2 * Math.PI + N.fd * 1.3, // 132 à la minute
    s = Math.sin(b);
  N.g.position.y += Math.abs(Math.sin(b)) * 0.17;
  nd.armR.rotation.x = 2.45 + 0.45 * s;
  nd.armL.rotation.x = 2.45 - 0.45 * s;
  nd.armR.rotation.z = 0.22 * Math.sin(b * 0.5);
  nd.armL.rotation.z = 0.22 * Math.sin(b * 0.5);
  nd.legL.rotation.x = 0.55 * Math.max(0, s);
  nd.legR.rotation.x = 0.55 * Math.max(0, -s);
  nd.corps.rotation.y = 0.22 * Math.sin(b * 0.5);
  nd.corps.rotation.x = -0.05;
}
// ---- à chaque image (lobby/boucle.js) : les halos qui tremblent, plus forts la nuit ; les feux d'artifice du soir
function vieFeteImage(dt, t) {
  if (!VFE.g) return;
  const nuit = typeof RN === 'object' && RN.on && RN.A ? RN.A.nuit || 0 : 0,
    k = 0.3 + 0.7 * nuit;
  VFE.halos.forEach((h, i) => {
    const s = h.userData.k * (1.5 + 1.9 * nuit) * (1 + 0.07 * Math.sin(t * 8 + i * 2.1) + 0.04 * Math.sin(t * 19 + i));
    h.scale.set(s, s, 1);
    h.material.opacity = k * 0.8;
  });
  if (VFE.nappe) VFE.nappe.material.opacity = 0.1 + 0.45 * nuit;
  if (nuit > 0.6 && typeof cbPart === 'function' && Math.hypot(LB.x - VFE.lieu.x, LB.z - VFE.lieu.z) < 160) {
    VFE.feuT -= dt;
    if (VFE.feuT <= 0) {
      VFE.feuT = 0.7 + Math.random() * 1.3;
      vieFeteFeu();
    }
  }
}
function vieFeteFeu() {
  const L = VFE.lieu,
    a = Math.random() * 6.2832,
    r = 8 + Math.random() * 26,
    x = L.x + Math.cos(a) * r,
    z = L.z + Math.sin(a) * r,
    y = hAt(L.x, L.z) + 24 + Math.random() * 14,
    el = vieTire(HEROS),
    m = cbGM(el);
  for (let i = 0; i < 44; i++) {
    const u = Math.random() * 2 - 1,
      th = Math.random() * 6.2832,
      q = Math.sqrt(1 - u * u),
      v = 7 + Math.random() * 3;
    cbPart(x, y, z, q * Math.cos(th) * v, u * v + 2, q * Math.sin(th) * v, m, 1.3 + Math.random() * 0.9, 1.5, 6);
  }
  cbFlash(x, y, z, 6, el);
  VFE.feux = (VFE.feux || 0) + 1;
}
