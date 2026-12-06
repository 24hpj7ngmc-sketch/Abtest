// [lobby/palais.js] (crew céleste, partie B, 6/12/2026 · master prod 1, agent « palais » ; contrat docs/CREW-CELESTE-CONTRAT.md) Le palais du crew : la Maison du village (le bâtiment `maison`,
// modèle gfx/models/cel-palais.js) a un étage d'appart par membre, le chef tout en haut, le dernier arrivé en bas. Son niveau est l'évolution de l'île (lvOf, lobby/village.js).
// Ici : la liste des étages (palaisEtages, fournie par lobby/crew.js ; sinon palaisEtagesSecours), palaisMaj (redessine le palais quand les étages ou l'évolution changent ;
// appelée par crew.js, et regardée deux fois par seconde par palaisTick), l'étage où l'on est (palaisIci, palaisAppart : pour décorer son appart, partie C),
// les noms peints aux portes (palNomsPeint), les étiquettes et l'action des objets de chaque appart (le sien : « Chez toi » ; celui d'un autre : « Appart de X », on visite).
// Chargé avant lobby/village.js (vilView s'en sert dès le chargement) : rien ici ne lit CAT, save.vil, vilV… avant d'être appelé.
const PALT = { t: 0, mig: false, np: 0 },
  PAL_COUL = [0xffcf5a, 0x4aa8ff, 0x5ccf6a, 0xff7aa8, 0xb07cff, 0xff8a3a],
  palNom = s =>
    String(s || '')
      .replace(/[<>&"]/g, '')
      .trim()
      .slice(0, 14);
// les couleurs des étages (PALCOL de lobby/crew.js s'il existe déjà)
function palCouls() {
  try {
    if (Array.isArray(PALCOL)) return PALCOL;
  } catch (_) {}
  return PAL_COUL;
}
// les étages sans lobby/crew.js (ou avant qu'il soit chargé) : chez soi, son étage (et les membres simulés de l'outil DEV : CREW.simMembres) ; ailleurs, celui du propriétaire
function palaisEtagesSecours() {
  const C = palCouls();
  let uid = '',
    nom = 'Toi';
  try {
    uid = crewUid();
    nom = crewNom();
  } catch (_) {}
  if (VISIT.on) {
    let n = 'le chef'; // (lexique) le chef de l'île où l'on est en visite
    try {
      if (CREW.on) n = crewChefNom();
    } catch (_) {}
    return [{ u: '', nom: n, col: C[0], chef: true, moi: false }];
  }
  // les autres : par rang d'arrivée (le premier arrivé après le chef a la 2e couleur), du dernier arrivé (en bas) au premier (juste sous le chef)
  const sim = (Array.isArray(CREW.simMembres) ? CREW.simMembres : []).filter(m => m && m.u),
    rang = sim.slice().sort((a, b) => (+a.depuis || 0) - (+b.depuis || 0)),
    autres = rang.map((m, k) => ({
      u: String(m.u),
      nom: palNom(m.nom) || 'Membre',
      col: C[(k + 1) % C.length],
      chef: false,
      moi: false
    }));
  return autres
    .reverse()
    .concat([{ u: uid, nom, col: C[0], chef: true, moi: true }])
    .slice(-6);
}
// la liste des étages du palais B, du bas vers le haut : [{ u, nom, col, chef, moi }], au moins un, six au plus
function palaisListe(B) {
  if (B && B.o) return [{ u: B.o, nom: palNom(B.on) || 'Un membre', col: palCouls()[0], chef: false, moi: false }]; // (une Maison de membre d'avant : un seul étage, le sien)
  let E = null;
  try {
    if (typeof palaisEtages === 'function') E = palaisEtages();
  } catch (_) {
    E = null;
  }
  if (!Array.isArray(E) || !E.length) E = palaisEtagesSecours();
  return E.slice(0, 6).map(e => ({
    u: String((e && e.u) || ''),
    nom: palNom(e && e.nom) || 'Membre',
    col: e && Number.isFinite(+e.col) ? +e.col : palCouls()[0],
    chef: !!(e && e.chef),
    moi: !!(e && e.moi)
  }));
}
// ce qui change la forme du palais (son niveau, le nombre d'étages, leurs couleurs) ; ce qui ne change que les noms et les étiquettes
const palaisCle = (lv, E) => lv + '|' + E.map(e => e.col).join('.'),
  palaisNomsCle = E => E.map(e => e.u + ':' + e.nom + ':' + (e.chef ? 1 : 0) + (e.moi ? 1 : 0)).join(',');
// le contexte du modèle (vilView) : son niveau, ses étages et leurs couleurs ; et la clé du cache des modèles
function palaisCtx(B, lv) {
  const E = palaisListe(B);
  return { E, ctx: { lvl: lv, n: E.length, cols: E.map(e => e.col) }, cle: palaisCle(lv, E) };
}
// l'étiquette au-dessus du palais : « PALAIS » (un étage) ou « PALAIS DU CREW » ; « Chez toi », « Appart de X » ou « 4 apparts »
function palaisTitre(P) {
  const n = P.E.length;
  return [
    n > 1 ? 'PALAIS DU CREW' : 'PALAIS',
    n > 1 ? n + ' apparts' : P.E[0].moi ? 'Chez toi' : 'Appart de ' + P.E[0].nom
  ];
}
// les noms aux portes : une toile de 8 rangs de 512 × 128 (un par étage), peinte quand un nom change ; le cartouche de la façade et la plaque du palier lisent le rang de leur étage
function palNomsPeint(P) {
  const g = P.cv.getContext('2d');
  g.clearRect(0, 0, 512, 1024);
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  P.E.forEach((e, i) => {
    const y = i * 128,
      c = '#' + (e.col >>> 0).toString(16).padStart(6, '0');
    g.fillStyle = '#2a1e14';
    g.fillRect(0, y, 512, 128);
    g.fillStyle = c;
    g.fillRect(0, y, 30, 128);
    g.fillRect(482, y, 30, 128);
    g.fillStyle = '#ffe6a6';
    g.font = "700 72px 'Chakra Petch',sans-serif";
    g.fillText((e.chef ? '★ ' : '') + e.nom, 256, y + 68, 430);
  });
  P.tex.needsUpdate = true;
}
// les quads des noms (repère du palais) : chacun prend le rang de son étage
function palNomsG(L) {
  const pos = [],
    nor = [],
    uv = [],
    ix = [];
  L.forEach((q, i) => {
    const [px, py, pz] = q.p,
      c = Math.cos(q.ry),
      s = Math.sin(q.ry),
      v0 = 1 - (q.et + 1) / 8,
      v1 = 1 - q.et / 8;
    for (const [qx, qy] of [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1]
    ]) {
      pos.push(px + ((qx * q.w) / 2) * c, py + (qy * q.h) / 2, pz - ((qx * q.w) / 2) * s);
      nor.push(s, 0, c);
      uv.push(qx > 0 ? 1 : 0, qy > 0 ? v1 : v0);
    }
    ix.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3);
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(ix);
  return g;
}
// le palais de l'île affichée (la Maison du village ; pas une Maison de membre d'avant)
const palaisB = () => save.vil.find(B => B.t === 'maison' && !B.o) || null,
  palaisVue = B => {
    const g = B && vilV.get(B.id);
    return g && g.userData.pal ? g.userData.pal : null;
  };
// où est le joueur dans le palais B : { et (l'étage, −1 : le hall ou la tour), zone ('appart' | 'balcon' | 'tour' | 'hall') } ou null dehors
function palaisOu(B) {
  const P = palaisVue(B);
  if (!P) return null;
  const c = Math.cos(B.r),
    s = Math.sin(B.r),
    dx = LB.x - B.x,
    dz = LB.z - B.z,
    x = dx * c - dz * s,
    z = dx * s + dz * c,
    y = LB.y - B.y;
  for (let i = 0; i < P.et.length; i++) {
    const A = P.et[i];
    if (Math.abs(y - A.y) > 2) continue;
    if (x > A.x0 - 0.7 && x < A.x1 + 0.7 && z > A.z0 - 0.7 && z < A.z1 + 0.7) return { et: i, zone: 'appart' };
    const b = A.balcon;
    if (x > b[0] - 0.3 && x < b[1] + 0.3 && z > b[2] - 0.3 && z < b[3] + 0.3) return { et: i, zone: 'balcon' };
  }
  const T = P.tour;
  if (Math.hypot(x - T.x, z - T.z) < T.r1 + 0.4) return { et: -1, zone: 'tour' };
  const A = P.et[0];
  if (A && x > A.x0 - 0.7 && x < A.x1 + 0.7 && z > A.z0 - 0.7 && z < A.z1 + 0.7 && y < P.niv[0] - 2)
    return { et: -1, zone: 'hall' };
  return null;
}
// (pour la partie C) l'uid de l'appart où se tient le joueur (son balcon compris), ou '' ; palaisIciEtage : son étage (0 en bas), −1 ailleurs
function palaisIci() {
  const B = palaisB(),
    o = B && palaisOu(B),
    P = palaisVue(B);
  return o && o.et >= 0 && P ? P.E[o.et].u : '';
}
function palaisIciEtage() {
  const B = palaisB(),
    o = B && palaisOu(B);
  return o ? o.et : -1;
}
// (pour la partie C) l'appart du membre u sur l'île où l'on est, en coordonnées du monde : { y (le sol), x0, x1, z0, z1 (le rectangle qui l'entoure), pieces: [{ k, nom, x0, x1, z0, z1 }] },
// plus de quoi passer d'un repère à l'autre (le palais peut être tourné) : r, local (les mêmes rectangles dans le repère du palais), monde(x, z), versLocal(x, z) ; null s'il n'y en a pas
// (u non donné : son propre appart)
function palaisAppart(u) {
  const B = palaisB(),
    P = palaisVue(B);
  if (!P) return null;
  const i = u === undefined ? P.E.findIndex(e => e.moi) : P.E.findIndex(e => e.u === String(u));
  if (i < 0) return null;
  const A = P.et[i],
    c = Math.cos(B.r),
    s = Math.sin(B.r),
    monde = (x, z) => [B.x + x * c + z * s, B.z - x * s + z * c],
    versLocal = (wx, wz) => [(wx - B.x) * c - (wz - B.z) * s, (wx - B.x) * s + (wz - B.z) * c],
    boite = (x0, x1, z0, z1) => {
      const q = [monde(x0, z0), monde(x1, z0), monde(x0, z1), monde(x1, z1)];
      return {
        x0: Math.min(...q.map(p => p[0])),
        x1: Math.max(...q.map(p => p[0])),
        z0: Math.min(...q.map(p => p[1])),
        z1: Math.max(...q.map(p => p[1]))
      };
    };
  return Object.assign(boite(A.x0, A.x1, A.z0, A.z1), {
    u: P.E[i].u,
    nom: P.E[i].nom,
    et: i,
    y: B.y + A.y,
    pieces: A.pieces.map(p => Object.assign({ k: p.k, nom: p.nom }, boite(p.x0, p.x1, p.z0, p.z1))),
    r: B.r,
    local: { x0: A.x0, x1: A.x1, z0: A.z0, z1: A.z1, pieces: A.pieces.map(p => Object.assign({}, p)) },
    monde,
    versLocal
  });
}
// redessine le palais s'il a changé (nombre d'étages, ordre, couleurs, niveau) ; repeint les noms s'il n'y a que leurs noms qui ont changé. Appelée par lobby/crew.js.
function palaisMaj() {
  try {
    for (const B of save.vil) if (B.t === 'maison') palaisVerif(B);
  } catch (e) {
    console.error(e);
  }
}
function palaisVerif(B) {
  const g = vilV.get(B.id);
  if (!g || !g.userData.pal) return false;
  const P = g.userData.pal,
    E = palaisListe(B);
  if (palaisCle(lvOf(B), E) !== P.cle) {
    palaisRefait(B, P);
    return true;
  }
  const nc = palaisNomsCle(E);
  if (nc !== P.nc) {
    P.E = E;
    P.nc = nc;
    palNomsPeint(P);
    const t = palaisTitre(P);
    if (g.userData.lab) lobText(g.userData.lab, t[0], t[1] + ' · niv. ' + lvOf(B), CAT.maison.col);
  }
  return false;
}
// le palais refait (sans « pop ») ; un joueur dans un appart reste dans le sien : si un étage du dessous arrive ou part, il monte ou descend avec lui
function palaisRefait(B, P) {
  const o = palaisOu(B),
    u = o && o.et >= 0 ? P.E[o.et].u : null,
    y0 = o && o.et >= 0 ? P.et[o.et].y : 0,
    old = vilV.get(B.id);
  if (old) lob.remove(old);
  const g = vilView(B);
  vilV.set(B.id, g);
  terrLocks();
  vilGround();
  palaisMenage();
  const N = g.userData.pal;
  if (u !== null && N) {
    const j = N.E.findIndex(e => e.u === u);
    if (j >= 0) {
      LB.y += N.et[j].y - y0;
      LB.vy = 0;
    }
  }
}
// à chaque image (lobby/boucle.js) : deux fois par seconde, le palais suit les étages et l'évolution ; une fois, sur son île, une Maison d'avant plus petite que l'évolution
// s'agrandit d'un coup et ses voisins qui la touchent reculent (comme après une amélioration)
function palaisTick(dt, now) {
  if (now - PALT.t < 500) return;
  PALT.t = now;
  if (!PALT.mig && !VISIT.on) {
    PALT.mig = true;
    const B = palaisB();
    if (B && (B.l || 1) !== lvOf(B)) {
      B.l = lvOf(B);
      if (typeof vilEcarte === 'function') {
        const r = vilEcarte(save.evo || 1, save.evo || 1, { ancre: B });
        if (r && r.n && typeof vilMsgInv === 'function') vilMsgInv(r.n);
      }
      persist();
    }
  }
  palaisMaj();
  if (PREP.size !== PALT.np) palaisMenage();
}
// les modèles du palais qui ne servent plus (un autre nombre d'étages, une autre évolution, l'île d'un autre qu'on a quittée) sont oubliés et leur mémoire rendue :
// à 6 étages et à l'évolution 6, un palais cuit pèse ≈ 12 Mo
function palaisMenage() {
  const vus = new Set();
  for (const g of vilV.values()) if (g.userData.pal) vus.add(g.userData.m.userData.prep);
  for (const [id, p] of PREP)
    if (/^vil\.maison\|p/.test(id) && !vus.has(p)) {
      for (const q of p.parts) for (const k in q.gs) q.gs[k].dispose();
      PREP.delete(id);
    }
  PALT.np = PREP.size;
}
// ---- les objets des apparts : l'étiquette et l'action
const PALOBJ = {
  lit: 'son lit',
  or: 'son coffre',
  snd: 'son phonographe',
  flat: "la maquette de l'île",
  toiles: 'ses portraits'
};
// l'étage d'un objet regardé (near.et) : { E (le membre), i } ou null (le hall)
function palaisEtageDe(N) {
  const P = N && N.B ? palaisVue(N.B) : null;
  return P && N.et !== null && N.et !== undefined && N.et >= 0 && P.E[N.et] ? { E: P.E[N.et], i: N.et, P } : null;
}
// l'étiquette d'un objet : le sien (chezLab), ou « Appart de Léa · son lit »
function palaisLab(N) {
  const q = palaisEtageDe(N);
  if (q && !q.E.moi) return 'Appart de ' + q.E.nom + ' · ' + (PALOBJ[N.ch] || 'à visiter');
  return chezLab(N.ch);
}
// l'étiquette de la porte du palais
function palaisPorteLab(B) {
  const P = palaisVue(B);
  if (!P || P.E.length < 2) return P && !P.E[0].moi ? 'Palais · appart de ' + P.E[0].nom : 'Entrer chez toi';
  return 'Palais du crew · ' + P.E.length + ' apparts';
}
// Action devant un objet d'un appart ou devant la porte : le panneau du palais (le sien : sur la ligne de l'objet ; celui d'un autre : « Appart de X »)
function palaisAction(N) {
  const q = palaisEtageDe(N);
  if (q && !q.E.moi) return batOuvrir('maison', '', { B: N.B, app: q.i });
  batOuvrir('maison', N.k === 'chez' ? 'chez' : '', {
    B: N.B,
    hl: N.k === 'chez' ? N.ch : '',
    app: q ? q.i : null
  });
}
