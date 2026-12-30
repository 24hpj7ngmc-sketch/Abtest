// Se promener dans le cerveau (28/12, « zoomer, dézoomer librement… voir les dossiers ») : un doigt le fait tourner, comme les
// maquettes des packs ; deux doigts zooment et déplacent ; changer de pack ou retoucher « En direct » remet tout en place. De loin, le nom des dossiers ouverts ; de près, celui des fichiers.
const VUE = { z: 1, x: 0, y: 0, vx: 0, vy: 0, doigts: new Map(), base: [0, 0], tour: 0, tNoms: 0, tDoigt: 0, tPince: -1e9, pince: false, noms: [], large: 1, haute: 1, dossiers: new Map() };
const recentrer = () => (Object.assign(VUE, { retour: 1, cible: false, vx: 0, vy: 0 }), (SPH.va = SPH.ve = 0));
// retoucher « En direct » : la vue d'ensemble, l'arbre refermé (6-arbre.js)
const recadrer = () => (refermerArbre(), recentrer());
// zoomer en gardant sous les doigts ce qui y est
function zoomer(k, x, y) {
  const z = Math.max(0.03, Math.min(14, VUE.z * k));
  k = z / VUE.z;
  VUE.z = z;
  VUE.x = x - VUE.base[0] - (x - VUE.base[0] - VUE.x) * k;
  VUE.y = y - VUE.base[1] - (y - VUE.base[1] - VUE.y) * k;
}
const pince = () => {
  const [a, b = a] = VUE.doigts.values();
  return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, d: Math.hypot(a.x - b.x, a.y - b.y) };
};
function bougerVue(e, dt) {
  const d = VUE.doigts.get(e.pointerId),
    a = pince();
  d.x = e.clientX;
  d.y = e.clientY;
  const b = pince();
  VUE.retour = 0;
  VUE.cible = false;
  VUE.x += b.x - a.x;
  VUE.y += b.y - a.y;
  VUE.vx = VUE.vx * 0.6 + ((b.x - a.x) / dt) * 0.4;
  VUE.vy = VUE.vy * 0.6 + ((b.y - a.y) / dt) * 0.4;
  if (VUE.doigts.size > 1 && a.d > 20) {
    zoomer(b.d / a.d, b.x, b.y);
    VUE.vx = VUE.vy = 0;
  }
}
// deux doigts zooment partout, même posés sur un panneau : le mur les prend avant lui
function pincerPartout(m) {
  const T = new Map();
  m.addEventListener('pointerdown', e => {
    if (e.isPrimary) {
      T.clear();
      VUE.pince = false;
    }
    T.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (T.size < 2 || CC.pack || CC.prise) return;
    VUE.pince = true;
    VUE.doigts = new Map(T);
    e.stopPropagation();
  }, true);
  m.addEventListener('pointermove', e => {
    if (!T.has(e.pointerId)) return;
    if (VUE.pince && VUE.doigts.has(e.pointerId)) {
      bougerVue(e, Math.max(0.008, (e.timeStamp - VUE.tDoigt) / 1000));
      VUE.tDoigt = e.timeStamp;
      e.stopPropagation();
    }
    Object.assign(T.get(e.pointerId), { x: e.clientX, y: e.clientY });
  }, true);
  const fin = e => {
    T.delete(e.pointerId);
    if (!VUE.pince) return;
    VUE.doigts.delete(e.pointerId);
    VUE.tPince = performance.now();
    if (!T.size) VUE.pince = false;
  };
  m.addEventListener('pointerup', fin, true);
  m.addEventListener('pointercancel', fin, true);
  // le toucher qui finit un zoom n'ouvre rien
  m.addEventListener('click', e => performance.now() - VUE.tPince < 300 && (e.stopPropagation(), e.preventDefault()), true);
}
// l'élan, les bords (le cerveau ne se perd jamais), les panneaux qui s'effacent de près
function suivreVue(dt) {
  if (!VUE.doigts.size) {
    VUE.x += VUE.vx * dt;
    VUE.y += VUE.vy * dt;
    VUE.vx *= Math.exp(-dt * 4);
    VUE.vy *= Math.exp(-dt * 4);
  }
  if (VUE.retour || CC.pack) {
    const k = Math.exp(-dt * 7);
    // l'étage ouvert (6-arbre.js, ranger), ou la vue d'ensemble
    const V = VUE.cible && !CC.pack && ARB.vue,
      z = V ? V.z : 1,
      [bx, by] = VUE.base;
    // le zoom se multiplie : il va aussi vite de loin que de près
    VUE.z = z * Math.pow(VUE.z / z, k);
    // l'écran : base + (monde - base) × z + VUE ; pendant le vol, le même point du monde reste devant
    const but = V ? [V.ex - bx - (V.x - bx) * VUE.z, V.ey - by - (V.y - by) * VUE.z] : [0, 0];
    VUE.x = but[0] + (VUE.x - but[0]) * k;
    VUE.y = but[1] + (VUE.y - but[1]) * k;
    if (V) {
      if (Math.abs(VUE.z / z - 1) + (Math.abs(VUE.x - but[0]) + Math.abs(VUE.y - but[1])) / 400 + Math.abs(SPH.a) + Math.abs(SPH.e) < 0.006) VUE.retour = 0;
    } else if (Math.abs(VUE.z - 1) + Math.abs(VUE.x) + Math.abs(VUE.y) + Math.abs(SPH.a) + Math.abs(SPH.e) < 0.02) VUE.retour = 0;
  }
  // on ne se perd jamais : le bout de la plus longue branche reste au bord de l'écran
  const bout = (ARB.bout || 300) * (ARB.ech || 1) * VUE.z,
    mx = CC.pack ? VUE.large * 1.15 : bout + innerWidth * 0.3,
    my = CC.pack ? VUE.haute * 1.05 : bout + innerHeight * 0.3;
  // en dézoomant loin d'une branche ouverte, elle se referme, sans bouger la vue
  if (ARB.chemin.length && !VUE.retour && ARB.vue && VUE.z < ARB.vue.z * 0.45) (ARB.chemin = []), (ARB.t = 0);
  VUE.x = Math.max(-mx, Math.min(mx, VUE.x));
  VUE.y = Math.max(-my, Math.min(my, VUE.y));
  $('#dicmur').classList.toggle('pres', (VUE.z > 1.3 || VUE.z < 0.62) && !CC.pack);
}
// ---------------------------------------------------------------- les dossiers
// un envoi récent dit son dossier ; pour les plus anciens, la liste des fichiers du dépôt (dossiers.json) le donne quand le nom n'y est qu'une fois
fetch('dossiers.json')
  .then(r => r.json())
  .then(D => {
    for (const d in D) for (const n of D[d]) VUE.dossiers.set(n, d);
    // les bulles déjà nées sans leur dossier renaissent dedans
    for (const [k, g] of [...LUM.groupes]) oublierGrappe(k, g);
  })
  .catch(() => {});
const dossierDe = (nom, d) => (d === undefined ? VUE.dossiers.get(nom) : d);
const nomDossier = d => (d === 'Étapes' ? d : nomDuDossier(d));
const nomDuDossier = d => (d === '.' || d === '' ? 'racine' : d.split('/').slice(-3).join('/')) + '/';
// quels noms montrer : ceux qui sont déjà là restent (sinon ils clignotent), puis les mémoires, les dossiers, les fichiers ; jamais l'un sur l'autre
function choisirNoms(c, dpr) {
  const m = $('#dicmur'),
    Q = [],
    pris = (LUM.noms || []).filter(e => e.classList.contains('vu')).map(e => e._p),
    // un nom déjà là tolère d'être un peu recouvert avant de céder sa place
    la = p => VUE.noms.some(e => e._p === p),
    libre = (x, y, l, m) => Q.every(q => x + l - m < q[0] || x + m > q[0] + q[2] || y + 23 - m < q[1] || y + m > q[1] + q[3]),
    bloc = e => e && !e.hidden && ((r = e.getBoundingClientRect()) => r.width && Q.push([r.left - 4, r.top - 2, r.width + 8, r.height + 4]))();
  let P = [];
  // (30/12, « que ça arrête d'afficher tous les noms ») : les chefs gardent le leur ; celui d'une bulle vient quand un vrai fichier l'atteint (6-lumiere.js, nommer) ou
  // quand on ouvre sa branche du doigt. Ici, seulement ce qui est sous l'étage ouvert, s'il est vraiment tout près
  if (!CC.pack && LUM.intro > 1.5 && ARB.chemin.length) {
    for (const s of ['#packs', '.bulnom.vu:not(.fixe)', '#synapse', '#branches > button', ...(VUE.z > 1.3 ? [] : ['#suivi'])]) document.querySelectorAll('#direct ' + s).forEach(bloc);
    if (VUE.z <= 1.3 && !ARB.chemin.length) document.querySelectorAll('#dicc .diccarte').forEach(bloc);
    // les étages ouverts ont déjà leur nom (6-arbre.js) ; de près, les bulles qui n'en ont pas le montrent aussi
    P = ARB.N.filter(p => !p.et && p.nom && p.voir1 > (ARB.chemin.length ? 0.9 : 0.3) && !pris.includes(p) && p.a > (la(p) ? 0.06 : 0.14) && (ARB.chemin.length || VUE.z > (la(p) ? 1.2 : 1.4) - (p.niv === 1 ? 0.35 : 0)));
    P.sort((a, b) => !!b.mem - !!a.mem || la(b) - la(a) || !!b.dos - !!a.dos || b.pz - a.pz);
  }
  const garde = [];
  for (const p of P) {
    const l = Math.min(p.mem ? 250 : 200, p.nom.length * 6.9 + 20),
      [x, y] = placeNom(p, l, c.height, dpr);
    if (garde.length > 27 || x + l < 0 || x > innerWidth || y < 0 || y > innerHeight - 20 || !libre(x, y, l, la(p) ? 12 : 0)) {
      // il ne part que s'il gêne une seconde de suite, et ne revient pas avant quatre
      if (!la(p) || (p.gene = (p.gene || 0) + 1) > 4) {
        if (la(p)) p.exil = performance.now();
        continue;
      }
    } else if (!la(p) && performance.now() - (p.exil || -1e9) < 4000) continue;
    else p.gene = 0;
    Q.push([x, y, l, 23]);
    garde.push(p);
  }
  // un nom déjà là garde son étiquette
  const L = VUE.noms;
  for (const e of L) if (e._p && !garde.includes(e._p)) e._p = null;
  for (const p of garde) {
    if (L.some(e => e._p === p)) continue;
    const e = L.find(e => !e._p) || (L.push(m.appendChild(cree('span', 'bulnom fixe'))), L[L.length - 1]);
    e._p = p;
    e.ox = e.oy = undefined;
    e.textContent = p.nom;
    e.classList.toggle('dossier', !!p.dos);
    e.classList.toggle('memoire', !!p.mem);
    e._l = e.offsetWidth;
  }
  for (const e of L) e.classList.toggle('vu', !!e._p);
}
function poserNoms(c, dpr, now) {
  if (now - VUE.tNoms > 250) {
    VUE.tNoms = now;
    choisirNoms(c, dpr);
  }
  for (const e of VUE.noms) if (e._p) e.style.transform = `translate(${placeNom(e._p, e._l, c.height, dpr).map((v, i) => (v + ((i ? e.oy : e.ox) || 0)).toFixed(1) + 'px').join()})`;
}
