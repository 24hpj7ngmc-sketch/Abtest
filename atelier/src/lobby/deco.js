// [lobby/deco.js] (crew céleste, partie C, 6/12/2026 · master prod 1, agent « déco » ; contrat docs/CREW-CONTRAT.md) Décorer son appart.
// Dans SON appart (lobby/palais.js : palaisIciEtage, palaisAppart), le bouton « Décorer » (les boutons du jeu, lobby/ecran.js) ouvre le panneau du bas : on choisit un décor
// (ceux de son Inventaire : gratuits ; ceux de l'Atelier des bâtisseurs : au prix de l'Atelier, payés avec ses ressources à lui, jamais la caisse), on vise le sol,
// le fantôme est vert ou rouge (hors de l'appart, contre un mur, sur un meuble, sur le passage, devant une porte, trop près d'un autre décor), ✓ pour poser ; viser un décor posé : « Ranger » (il rentre dans son Inventaire).
// Les décors de l'appart sont au membre : save.apd = { 'moi' (son île) | <code> (une île de crew) : [{ t, p, u, v, r, e? }] }
//   t : le décor (CAT) ; p : la pièce (palaisAppart().pieces[].k) ; u, v : sa place dans la pièce (0 à 1, de x0 à x1 et de z0 à z1) ; r : son sens dans le repère du palais ; e : l'élément (Bannière).
// Ils restent dans leur pièce quand l'appart grandit avec l'évolution. Recopiés sur le serveur (iles/<code>/apparts/<uid>/deco, seul <uid> l'écrit) : les autres les voient dans son appart.
// Plus membre d'une île (parti, exclu, île redevenue seule) : son téléphone remet ses décors de cette île dans son Inventaire (decoRendus). 12 au plus par appart (DECOMAX).
const DECOMAX = 12,
  DECO = {
    on: false,
    k: '', // le décor choisi
    s: '', // d'où il vient : 'inv' (son Inventaire) ou 'at' (l'Atelier des bâtisseurs)
    ry: 0,
    why: '',
    vise: null, // le décor posé qu'on vise (Ranger)
    x: 0,
    z: 0,
    lx: 0,
    lz: 0,
    pc: null,
    t1: 0,
    t2: 0,
    sig: '',
    vus: [], // les décors dessinés : { x, z, y, ry, g, it, et, moi, u, r, pass }
    grp: null,
    gh: null,
    gm: null,
    ghk: null,
    el: null,
    lk: '',
    pub: {}
  },
  // les décors qu'on peut mettre dans un appart : ceux du catalogue qui ne sont pas des bâtiments, assez petits pour une pièce (pas l'Astrolabe)
  decoOkT = t => !!CAT[t] && !CAT[t].up && !CAT[t].place && t !== 'place' && CAT[t].r <= 2.5,
  decoR3 = n => Math.round(Math.max(0, Math.min(1, +n || 0)) * 1000) / 1000,
  // une liste lue prudemment (sauvegarde ou serveur ; le serveur peut rendre un objet { 0: …, 1: … })
  decoLis = L =>
    (Array.isArray(L) ? L : L && typeof L === 'object' ? Object.values(L) : [])
      .filter(o => o && typeof o === 'object' && decoOkT(o.t) && /^[a-z]{2}$/.test(o.p) && Number.isFinite(+o.u + +o.v))
      .slice(0, DECOMAX)
      .map(o => {
        const q = {
          t: o.t,
          p: o.p,
          u: decoR3(o.u),
          v: decoR3(o.v),
          r: Number.isFinite(+o.r) ? Math.round(+o.r * 100) / 100 : 0
        };
        if (typeof o.e === 'string' && /^[a-z]{2,8}$/.test(o.e)) q.e = o.e;
        return q;
      }),
  decoTout = o => {
    const r = {};
    if (o && typeof o === 'object' && !Array.isArray(o))
      for (const k in o) if (k === 'moi' || /^[A-Za-z0-9]{4,16}$/.test(k)) r[k] = decoLis(o[k]);
    return r;
  },
  // la clé de l'île où l'on est : 'moi' chez soi, son code sur une île de crew où l'on est membre ; '' ailleurs (invité, salon)
  decoCle = () => (!VISIT.on ? 'moi' : CREW.on && CREW.code && CREW.role !== 'invite' ? CREW.code : ''),
  decoMes = cle => {
    if (!save.apd || typeof save.apd !== 'object' || Array.isArray(save.apd)) save.apd = {};
    if (!cle) return [];
    if (!Array.isArray(save.apd[cle])) save.apd[cle] = [];
    return save.apd[cle];
  },
  // les données de l'île affichée, venues du serveur (les décors des autres) : celle visitée, ou la sienne quand elle est publiée
  decoIle = () => (CREW.on ? CR.v : !VISIT.on && CREW.home ? CR.hv : null),
  decoInvN = k => (save.inv && save.inv[k]) || 0;
save.apd = decoTout(save.apd);
// son Inventaire à lui (save.inv), même sur l'île d'un autre (l'onglet Inventaire de l'Atelier y montre celui de l'île)
function decoInvPlus(k) {
  if (!save.inv || typeof save.inv !== 'object' || Array.isArray(save.inv)) save.inv = {};
  if (!CAT[k] || CAT[k].up) return false;
  save.inv[k] = Math.min(99, (save.inv[k] || 0) + 1);
  return true;
}
function decoInvMoins(k) {
  if (!(decoInvN(k) > 0)) return false;
  if (--save.inv[k] <= 0) delete save.inv[k];
  return true;
}
// le prix d'un décor de l'Atelier (le même que dehors), payé avec ce qu'il a, lui : ni la caisse ni les dons du crew ; gratuit en mode dev
const decoPrix = k => matPrix(matPrixNiv(k, 1));
function decoManque(k) {
  if (save.dev) return '';
  const p = decoPrix(k),
    L = [];
  for (const m of ['or', 'az', 'mb']) {
    const a = Math.floor(m === 'or' ? save.gold || 0 : save[m] || 0);
    if (p[m] > a) L.push(matSep(p[m] - a) + ' ' + MAT[m].n);
  }
  return L.length ? 'Il te manque ' + L.join(' et ') : '';
}
function decoPayer(k) {
  const w = decoManque(k);
  if (w || save.dev) return w;
  const p = decoPrix(k);
  if (p.or) save.gold = Math.max(0, (save.gold || 0) - p.or);
  for (const m of ['az', 'mb']) if (p[m]) save[m] = Math.max(0, (save[m] || 0) - p[m]);
  return '';
}
// ---- où il est : la place d'un décor dans son appart (repère du palais, puis du monde) ; sa pièce, sinon la grande pièce ; toujours dedans, à distance des murs
function decoPlace(A, it) {
  const L = A.local.pieces,
    pc = L.find(p => p.k === it.p) || L.find(p => p.k === 'gp') || L[0];
  if (!pc) return null;
  const r = CAT[it.t].r,
    mx = Math.min(r + 0.05, (pc.x1 - pc.x0) / 2),
    mz = Math.min(r + 0.05, (pc.z1 - pc.z0) / 2),
    lx = Math.max(pc.x0 + mx, Math.min(pc.x1 - mx, pc.x0 + it.u * (pc.x1 - pc.x0))),
    lz = Math.max(pc.z0 + mz, Math.min(pc.z1 - mz, pc.z0 + it.v * (pc.z1 - pc.z0))),
    w = A.monde(lx, lz);
  return { lx, lz, x: w[0], z: w[1], y: A.y, ry: A.r + it.r, pc: pc.k };
}
// les décors de chaque étage du palais affiché : le sien vient de sa sauvegarde, ceux des autres du serveur
function decoListes() {
  const P = palaisVue(palaisB());
  if (!P) return [];
  const v = decoIle(),
    ap = v && v.apparts && typeof v.apparts === 'object' ? v.apparts : {},
    cle = decoCle();
  return P.E.map((E, i) => ({
    i,
    E,
    L: E.moi ? (cle ? decoMes(cle) : []) : E.u && ap[E.u] && typeof ap[E.u] === 'object' ? decoLis(ap[E.u].deco) : []
  }));
}
// les décors sont refaits quand quelque chose change : le palais (évolution, étages), sa place, une liste
function decoRefait() {
  if (!DECO.grp) {
    DECO.grp = new THREE.Group();
    lob.add(DECO.grp);
  }
  const B = palaisB(),
    P = palaisVue(B),
    LL = P ? decoListes() : [],
    sig = P
      ? [P.cle, B.x, B.z, B.r, B.y.toFixed(2)].concat(LL.map(q => q.E.u + ':' + JSON.stringify(q.L))).join('|')
      : '';
  if (sig === DECO.sig) return;
  DECO.sig = sig;
  for (const q of DECO.vus) DECO.grp.remove(q.g);
  DECO.vus = [];
  for (const { i, E, L } of LL) {
    if (!L.length) continue;
    const A = E.moi ? palaisAppart() : palaisAppart(E.u);
    if (!A) continue;
    for (const it of L) {
      const q = decoPlace(A, it);
      if (!q) continue;
      const C = CAT[it.t],
        e = it.e || 'feu',
        g = mdlOf(
          C.ms[Math.abs(Math.round(it.u * 70 + it.v * 130)) % C.ms.length],
          C.el ? elCtx(e) : undefined,
          C.el ? e : undefined,
          { cast: false }
        );
      g.position.set(q.x, q.y, q.z);
      g.rotation.y = q.ry;
      DECO.grp.add(g);
      DECO.vus.push(Object.assign(q, { g, it, et: i, moi: !!E.moi, u: E.u, r: C.r, pass: !!C.pass }));
    }
  }
  decoVisibles();
}
// seulement à son étage (et ceux d'à côté), près du palais
function decoVisibles() {
  for (const q of DECO.vus) q.g.visible = Math.abs(LB.y - q.y) < 9 && Math.hypot(LB.x - q.x, LB.z - q.z) < 60;
}
// les décors arrêtent le joueur à leur étage (lobCercles, lobby/boucle.js) : [x, z, r, y0, y1]
function decoCercles() {
  const o = [];
  for (const q of DECO.vus) if (!q.pass) o.push([q.x, q.z, Math.max(0.3, q.r * 0.8), q.y - 0.5, q.y + 2.5]);
  return o;
}
// ---- le mode Décorer
// dans son appart (son étage du palais), sur son île ou une île de crew où il est membre
function decoPeut() {
  if (!LB.on || CIEL.on || !decoCle()) return false;
  const i = palaisIciEtage();
  if (i < 0) return false;
  const P = palaisVue(palaisB());
  return !!(P && P.E[i] && P.E[i].moi);
}
function decoBascule() {
  lGuard = performance.now() + 450;
  if (DECO.on) decoSortir();
  else decoEntrer();
}
function decoEntrer() {
  if (DECO.on || !decoPeut()) return false;
  DECO.on = true;
  // le premier décor de son Inventaire, sinon une Lanterne
  const L = decoChoix();
  const c = L.find(q => q.s === 'inv') || L.find(q => q.k === 'lanterne') || L[0];
  DECO.k = c ? c.k : '';
  DECO.s = c ? c.s : '';
  DECO.ry = 0;
  DECO.vise = null;
  decoDom().hidden = false;
  decoPanneau(true);
  return true;
}
function decoSortir() {
  DECO.on = false;
  DECO.vise = null;
  if (DECO.el) DECO.el.hidden = true;
  if (DECO.gh) DECO.gh.visible = false;
}
// le point visé sur le sol de l'appart : le regard jusqu'au plancher, entre 1,5 et 10 m devant soi
function decoVise(A) {
  const cp = Math.cos(LB.pitch),
    dy = Math.sin(LB.pitch),
    ey = LB.y + LB.eye;
  let h = 5;
  if (dy < -0.03) h = ((A.y - ey) / dy) * cp;
  h = Math.max(1.5, Math.min(10, h));
  return [LB.x - Math.sin(LB.yaw) * h, LB.z - Math.cos(LB.yaw) * h];
}
// pourquoi on ne peut pas poser k au point (wx, wz) de l'appart A ('' : on peut) ; garde la pièce et la place dans le repère du palais
function decoPourquoi(A, wx, wz, k, L) {
  if (L.length >= DECOMAX) return DECOMAX + ' décors au plus dans ton appart';
  const C = CAT[k],
    r = C.r,
    [lx, lz] = A.versLocal(wx, wz),
    Ps = A.local.pieces,
    pc = Ps.find(p => lx >= p.x0 && lx <= p.x1 && lz >= p.z0 && lz <= p.z1) || null;
  DECO.pc = pc;
  DECO.lx = lx;
  DECO.lz = lz;
  if (!pc) return 'Hors de ton appart';
  if (lx - r < pc.x0 + 0.05 || lx + r > pc.x1 - 0.05 || lz - r < pc.z0 + 0.05 || lz + r > pc.z1 - 0.05)
    return 'Contre un mur';
  if (!C.pass) {
    // le passage du milieu (de l'escalier au balcon) et les portes entre les pièces (vers l'avant) restent libres
    if (Math.abs(lx) < 1.6 + r) return 'Pas sur le passage du milieu';
    for (const p of Ps)
      for (const xb of [p.x0, p.x1])
        if (xb > A.local.x0 + 0.5 && xb < A.local.x1 - 0.5 && Math.abs(lx - xb) < r + 1.3 && lz > p.z1 - 3.5 - r)
          return 'Devant une porte';
  }
  // les meubles de l'étage (et le bas des murs) : les cercles du palais à sa hauteur
  const g = vilV.get(palaisB().id),
    cols = (g && g.userData.cols) || [];
  for (const c of cols) {
    if (c.length < 5 || !(A.y + 0.5 > c[3] && A.y + 0.5 < c[4])) continue;
    if (Math.hypot(wx - c[0], wz - c[1]) < c[2] + r * 0.8) return 'Pas la place : un meuble ou un mur';
  }
  for (const q of DECO.vus)
    if (q.moi && Math.hypot(wx - q.x, wz - q.z) < r + q.r + 0.15) return 'Trop près d’un autre décor';
  return '';
}
// le décor posé qu'on vise (le plus proche du point visé, dans son appart)
function decoCible(wx, wz) {
  let best = null,
    bd = 1e9;
  for (const q of DECO.vus) {
    if (!q.moi) continue;
    const d = Math.hypot(wx - q.x, wz - q.z);
    if (d < q.r + 0.7 && d < bd) {
      bd = d;
      best = q;
    }
  }
  return best;
}
// le fantôme : le décor choisi, vert ou rouge, et sa place au sol (un disque)
function decoFantome(k) {
  if (!DECO.gh) {
    DECO.gm = new THREE.MeshBasicMaterial({ color: 0x7cf07a, transparent: true, opacity: 0.5, depthWrite: false });
    DECO.gh = new THREE.Group();
    DECO.gh.visible = false;
    lob.add(DECO.gh);
  }
  if (DECO.ghk === k) return;
  DECO.ghk = k;
  while (DECO.gh.children.length) DECO.gh.remove(DECO.gh.children[0]);
  if (!k) return;
  const C = CAT[k],
    e = elH(tHero),
    M = { m: DECO.gm, s: DECO.gm, g: DECO.gm, x: DECO.gm },
    g = K.inst(prepOf(C.ms[0], C.el ? elCtx(e) : undefined, C.el ? e : undefined), {
      cast: false,
      recv: false,
      mats: M
    }),
    p = g.userData.prep;
  if (p.scale) g.scale.setScalar(p.scale);
  const d = new THREE.Mesh(new THREE.CircleGeometry(Math.max(0.3, C.r), 32), DECO.gm);
  d.rotation.x = -Math.PI / 2;
  d.position.y = 0.05;
  DECO.gh.add(g, d);
}
// à chaque image en mode Décorer : le point visé, le décor visé, ce qui empêche, le fantôme
function decoViser() {
  const A = palaisAppart();
  if (!A) {
    DECO.why = 'Hors de ton appart';
    DECO.vise = null;
    if (DECO.gh) DECO.gh.visible = false;
    return;
  }
  const [wx, wz] = decoVise(A),
    k = DECO.k,
    L = decoMes(decoCle());
  DECO.x = wx;
  DECO.z = wz;
  DECO.vise = decoCible(wx, wz);
  DECO.why = !k ? 'Choisis un décor' : decoPourquoi(A, wx, wz, k, L);
  if (!DECO.why && k)
    DECO.why =
      DECO.s === 'inv' ? (decoInvN(k) > 0 ? '' : 'Plus de ' + CAT[k].n + ' dans ton Inventaire') : decoManque(k);
  decoFantome(k);
  DECO.gh.visible = !!k && !lobOv();
  DECO.gh.position.set(wx, A.y, wz);
  DECO.gh.rotation.y = A.r + DECO.ry;
  DECO.gm.color.setHex(DECO.why ? 0xff6b5a : 0x7cf07a);
}
// ✓ : poser le décor choisi au point visé
function decoPoser() {
  if (!DECO.on || !DECO.k) return false;
  decoViser();
  const k = DECO.k,
    C = CAT[k],
    pc = DECO.pc,
    L = decoMes(decoCle());
  if (DECO.why || !pc) {
    toast(DECO.why || 'Hors de ton appart');
    return false;
  }
  if (DECO.s === 'inv') {
    if (!decoInvMoins(k)) {
      toast('Plus de ' + C.n + ' dans ton Inventaire');
      return false;
    }
  } else {
    const w = decoPayer(k);
    if (w) {
      toast(w);
      return false;
    }
  }
  const it = {
    t: k,
    p: pc.k,
    u: decoR3((DECO.lx - pc.x0) / (pc.x1 - pc.x0)),
    v: decoR3((DECO.lz - pc.z0) / (pc.z1 - pc.z0)),
    r: Math.round(DECO.ry * 100) / 100
  };
  if (C.el) it.e = elH(tHero);
  L.push(it);
  persist();
  SND.play('place');
  toast(C.n + ' : posé dans ton appart (' + L.length + ' sur ' + DECOMAX + ')');
  DECO.t2 = 0; // il part sur le serveur tout de suite
  decoRefait();
  if (DECO.s === 'inv' && decoInvN(k) <= 0) {
    const c = decoChoix().find(q => q.s === 'inv');
    DECO.k = c ? c.k : '';
    DECO.s = c ? 'inv' : '';
  }
  decoPanneau(true);
  return true;
}
// Ranger : le décor visé rentre dans son Inventaire
function decoRanger() {
  if (!DECO.on) return false;
  if (!DECO.vise) decoViser();
  const q = DECO.vise;
  if (!q || !q.moi) {
    toast('Vise un de tes décors pour le ranger');
    return false;
  }
  const L = decoMes(decoCle()),
    i = L.indexOf(q.it);
  if (i < 0) return false;
  L.splice(i, 1);
  decoInvPlus(q.it.t);
  persist();
  SND.play('place');
  toast(CAT[q.it.t].n + ' : rangé dans ton Inventaire');
  DECO.vise = null;
  DECO.t2 = 0;
  decoRefait();
  decoPanneau(true);
  return true;
}
// ---- le panneau du bas : le titre, le nombre posé, ce qui empêche, les décors (son Inventaire d'abord), ✓ ⟳ Ranger ✕
function decoChoix() {
  const ok = k => decoOkT(k),
    at = typeof atelDecors === 'function' ? atelDecors() : CATK;
  return CATK.filter(k => ok(k) && decoInvN(k) > 0)
    .map(k => ({ k, s: 'inv' }))
    .concat(at.filter(ok).map(k => ({ k, s: 'at' })));
}
function decoDom() {
  if (DECO.el) return DECO.el;
  const d = document.createElement('div');
  d.id = 'decoV';
  d.hidden = true;
  d.innerHTML =
    '<div class="dc-haut"><b>Décorer ton appart</b><span class="dc-n"></span></div><small class="dc-why"></small><div class="dc-liste"></div>' +
    '<div class="dc-btns"><button type="button" class="dc-b dc-ok" data-a="ok">✓ Poser</button><button type="button" class="dc-b" data-a="tourne" aria-label="Tourner">⟳</button>' +
    '<button type="button" class="dc-b dc-rg" data-a="ranger">Ranger</button><button type="button" class="dc-b dc-non" data-a="fin" aria-label="Sortir">✕</button></div>';
  ($('stage') || document.body).appendChild(d);
  // les doigts posés sur le panneau ne tournent pas la caméra
  d.addEventListener('pointerdown', e => e.stopPropagation());
  d.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b || b.disabled) return;
    e.preventDefault();
    e.stopPropagation();
    if (b.dataset.k) {
      DECO.k = b.dataset.k;
      DECO.s = b.dataset.s;
      DECO.ry = 0;
      SND.play('tick');
      decoPanneau(true);
      return;
    }
    const a = b.dataset.a;
    if (a === 'ok') decoPoser();
    else if (a === 'tourne') {
      DECO.ry += Math.PI / 4;
      SND.play('tick');
    } else if (a === 'ranger') decoRanger();
    else if (a === 'fin') decoSortir();
  });
  DECO.el = d;
  return d;
}
function decoPanneau(force) {
  const d = decoDom(),
    L = decoMes(decoCle()),
    cle =
      decoChoix()
        .map(q => q.k + q.s + (q.s === 'inv' ? decoInvN(q.k) : ''))
        .join() +
      '|' +
      DECO.k +
      DECO.s +
      '|' +
      (save.evo || 1) +
      '|' +
      (save.az || 0) +
      '|' +
      (save.gold || 0);
  if (force || cle !== DECO.lk) {
    DECO.lk = cle;
    d.querySelector('.dc-liste').innerHTML = decoChoix()
      .map(({ k, s }) => {
        const C = CAT[k],
          lock = s === 'at' && C.lv && !save.dev && C.lv > (save.evo || 1),
          p = decoPrix(k),
          sous =
            s === 'inv'
              ? 'Gratuit · ' + decoInvN(k)
              : lock
                ? '🔒 évolution ' + C.lv
                : ['or', 'az', 'mb']
                    .filter(m => p[m] > 0)
                    .map(m => matIcone(m) + matSep(p[m]))
                    .join(' ') || 'gratuit';
        return (
          `<button type="button" class="dc-c${s === 'inv' ? ' inv' : ''}${k === DECO.k && s === DECO.s ? ' on' : ''}" data-k="${k}" data-s="${s}"${lock ? ' disabled' : ''}>` +
          `<b>${atEsc(C.n)}</b><small>${sous}</small></button>`
        );
      })
      .join('');
  }
  const n = L.length + ' / ' + DECOMAX,
    why = DECO.why || 'Vise le sol de ton appart, puis ✓',
    rg = !!DECO.vise;
  if (d.querySelector('.dc-n').textContent !== n) d.querySelector('.dc-n').textContent = n;
  if (d.querySelector('.dc-why').textContent !== why) d.querySelector('.dc-why').textContent = why;
  d.classList.toggle('dc-rouge', !!DECO.why);
  const b = d.querySelector('.dc-rg');
  if (b.disabled === rg) b.disabled = !rg;
  const t = rg ? 'Ranger · ' + CAT[DECO.vise.it.t].n : 'Ranger';
  if (b.textContent !== t) b.textContent = t;
}
// ---- le serveur et le départ d'une île
// plus membre d'une île (parti, exclu, île redevenue seule, île effacée) : ses décors de cette île reviennent dans son Inventaire (une fois : la liste est effacée)
function decoRendus() {
  const crews = new Set((Array.isArray(save.crews) ? save.crews : []).map(c => c && c.c)),
    codes = [];
  let n = 0;
  for (const cle of Object.keys(save.apd || {})) {
    if (cle === 'moi' || crews.has(cle) || (CREW.on && CREW.code === cle && CREW.role !== 'invite')) continue;
    for (const it of save.apd[cle]) if (decoInvPlus(it.t)) n++;
    delete save.apd[cle];
    codes.push(cle);
  }
  if (!codes.length) return 0;
  const nu = NU(),
    uid = crewUid();
  if (nu && nu.actif && uid) for (const c of codes) nu.effacer('iles/' + c + '/apparts/' + uid).catch(() => {});
  persist();
  if (n) {
    toast(
      'Tes ' +
        n +
        ' décor' +
        (n > 1 ? 's' : '') +
        ' de l’appart ' +
        (n > 1 ? 'sont revenus' : 'est revenu') +
        ' dans ton Inventaire',
      {
        marque: 'rec'
      }
    );
    toastT = 5;
  }
  return n;
}
// ses décors partent sur le serveur (iles/<code>/apparts/<uid>/deco) quand ils ont changé : son île (si elle a un code) et les îles de crew où il est membre
function decoPub() {
  const nu = NU(),
    uid = crewUid();
  if (!nu || !nu.actif || !uid) return;
  const crews = new Set((Array.isArray(save.crews) ? save.crews : []).map(c => c && c.c));
  for (const cle of Object.keys(save.apd || {})) {
    const code = cle === 'moi' ? save.monCrew : crews.has(cle) ? cle : '';
    if (!code) continue;
    const L = save.apd[cle],
      s = JSON.stringify(L);
    if (DECO.pub[code] === s) continue;
    if (DECO.pub[code] === undefined && !L.length) {
      DECO.pub[code] = s; // rien à dire au serveur
      continue;
    }
    DECO.pub[code] = s;
    nu.ecrire('iles/' + code + '/apparts/' + uid + '/deco', L.length ? L : null).catch(() => {
      DECO.pub[code] = '';
    });
  }
}
// à chaque image (lobby/boucle.js)
function decoTick(dt, now) {
  if (now - DECO.t1 > 250) {
    DECO.t1 = now;
    decoRefait();
    decoVisibles();
  }
  if (now - DECO.t2 > 1500) {
    DECO.t2 = now;
    decoRendus();
    decoPub();
  }
  if (!DECO.on) return;
  if (!decoPeut()) {
    decoSortir();
    return;
  }
  decoViser();
  DECO.el.hidden = lobOv();
  decoPanneau();
}
