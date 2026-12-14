// [lobby/arme.js] L'outil Arme du lobby : on voit en 1re personne l'arme choisie, à la couleur de son élément, qui suit la course ; Action = « Montrer » (inspection d'environ 1,5 s). Les autres joueurs du salon la voient dans la main de ton avatar.
// ---- l'arme en main au lobby
// les six armes en main (modèles vm.* de gfx/models/armes.js, copie de ceux de Dernier Toit) ; une liste, jamais un objet (une clé venue du réseau ne doit pas atteindre un prototype)
const ARMES = ['pistolet', 'assaut', 'sniper', 'fusil', 'pompe', 'lance'],
  INSPECT = 1.5;
// LA : g = l'arme devant la caméra, key = ce qu'elle montre (arme, élément, héros), up = 0 (rangée) à 1 (levée), ins = temps d'inspection en cours (−1 : aucune), near = 0 à 1 : à quel point un mur est proche
// rc : le recul du dernier tir (1 à l'instant du tir, retombe vite ; V15.4, voir cbFire)
const LA = { g: null, key: '', hold: [0.22, -0.2, -0.5, 0, 0, 0], up: 0, ins: -1, near: 0, rc: 0 };
// l'arme du joueur et son élément : la sienne (salle d'armes ou dernier portail), l'élément acheté et choisi pour elle, sinon neutre (wEl, V16.2)
function armeSel() {
  if (armeOutil()) return { a: LB.tool, el: 'neutre' }; // (V22.22) le Marteau ou la Pelle en main, lot 4 allumé
  const a = ARMES.includes(tWeap) ? tWeap : 'pistolet';
  return { a, el: wEl(a) };
}
// (V22.22, la promenade) mon perso à la première personne : sur mon île d'essai, lot 4 allumé (l4On)
const armeL4 = () => typeof l4On === 'function' && l4On();
const armeOutil = () => armeL4() && (LB.tool === 'marteau' || LB.tool === 'pelle');
// mes mains : celles de mon perso (peau, manches de sa tenue ; gantelet pour les coupes de L4_T.fp.gantelets), sinon les gants du héros
function armeMains(h) {
  if (!armeL4()) return { H: armeGants(h), k: h };
  const q = l4PersoCtx(null, true),
    b = l4Bras(q.ctx),
    g = L4_T.fp.gantelets.includes(q.ctx.coupe) ? b.main : b.sk;
  return {
    H: { sleeve: b.man2 || b.man, sleeveD: b.man, glove: g, gloveD: K.shade(g, L4_T.fp.ombre) },
    k: 'l4.' + q.cle
  };
}
// gants tactiques sombres et manches teintées à la couleur du héros, comme en partie (Dernier Toit)
function armeGants(h) {
  const c = parseInt(String((EL[h] || EL.feu).c).slice(1), 16) || 0,
    m = K.mix(c, 0x30353b, 0.5);
  return { sleeve: K.hex(m), sleeveD: K.hex(K.shade(m, 0.65)), glove: 0x3a3732, gloveD: 0x24221f };
}
// l'arme (modèle cuit une fois par arme, élément et élément du porteur : h est l'ÉLÉMENT du héros, déjà choisi) en main d'un joueur : un exemplaire neuf
function armeInst(a, el, h, M) {
  const p = M
    ? prepOf('vm.' + a, { el, H: M.H }, a + '|' + el + '|' + M.k)
    : prepOf('vm.' + a, { el, H: armeGants(h) }, a + '|' + el + '|' + h);
  return { g: K.inst(p, { cast: false, recv: false }), hold: p.hold || LA.hold, tip: p.tip };
}
// l'enveloppe de l'inspection : monte (22 %), reste, redescend (22 %) ; u de 0 à 1
const armeEnv = u => {
  if (u <= 0 || u >= 1) return 0;
  const e = v => v * v * (3 - 2 * v);
  return u < 0.22 ? e(u / 0.22) : u > 0.78 ? e((1 - u) / 0.22) : 1;
};
// ce qu'on reçoit d'un autre joueur (« arme|élément ») : jamais de confiance, deux mots de la liste ou rien
function armeNet(v) {
  if (typeof v !== 'string' || v.length > 16) return null;
  const q = v.split('|');
  if (q.length !== 2 || !ARMES.includes(q[0]) || !elNetOk(q[1])) return null;
  return { a: q[0], el: q[1], k: v };
}
// ce que je publie : rien si je n'ai pas l'arme en main
function armePub() {
  if (LB.tool !== 'arme') return null;
  const s = armeSel();
  return s.a + '|' + s.el;
}
function armeShow() {
  if (LB.tool !== 'arme' || LA.ins >= 0) return;
  LA.ins = 0;
  SND.play('tick');
  LB.sig = '';
}
// à chaque image du lobby : la pose de l'arme devant la caméra (même balancement et même course que Dernier Toit), et l'inspection
function armeFrame(dt) {
  const on = LB.on && (LB.tool === 'arme' || armeOutil());
  LA.up = Math.max(0, Math.min(1, LA.up + (on ? 1 : -1) * dt * 5.5));
  if (LA.ins >= 0) {
    LA.ins += dt;
    if (LA.ins >= INSPECT) {
      LA.ins = -1;
      LB.sig = '';
    }
  }
  if (LA.up <= 0.001 && !on) {
    if (LA.g) LA.g.visible = false;
    return;
  }
  const s = armeSel(),
    M = armeMains(elH(tHero)), // (V22.22) mes mains : celles de mon perso quand le lot 4 est allumé (la clé change avec l'allure et la tenue)
    key = s.a + '|' + s.el + '|' + M.k;
  if (key !== LA.key) {
    if (LA.g) lcam.remove(LA.g);
    const m = armeInst(s.a, s.el, elH(tHero), M);
    LA.g = m.g;
    LA.hold = L4_T.fp.outils[s.a] || m.hold; // les outils : leur pose du lobby (celle de Dernier Toit est pour une autre caméra)
    LA.key = key;
    lcam.add(LA.g);
  }
  const g = LA.g,
    H = LA.hold,
    bt = LB.bob * 0.5,
    e = LA.up * LA.up * (3 - 2 * LA.up),
    env = armeEnv(LA.ins / INSPECT),
    c = LB.spk * (1 - 0.85 * env);
  g.visible = true;
  // repos, balancement de la marche, arme baissée quand on la sort ou la range
  let x = H[0] + Math.sin(bt) * 0.008,
    y = H[1] - (1 - e) * 0.6 + Math.abs(Math.cos(bt)) * 0.006,
    z = H[2],
    rx = H[3],
    ry = H[4],
    rz = H[5];
  // course : baissée, tournée sur le côté, qui balance
  x += 0.05 * c;
  y -= 0.07 * c + Math.abs(Math.sin(bt)) * 0.02 * c;
  z += 0.05 * c;
  rx -= 0.38 * c;
  ry += 0.55 * c;
  rz += 0.3 * c + Math.sin(bt) * 0.06 * c;
  // inspection : l'arme se lève au centre et pivote pour montrer son flanc, un léger roulis, puis elle revient
  x += (-0.2 + Math.sin(LA.ins * 4) * 0.01) * env;
  y += (0.1 + Math.sin(LA.ins * 3) * 0.01) * env;
  z += 0.03 * env;
  rx -= 0.16 * env;
  ry += (1.25 + 0.18 * Math.sin(LA.ins * 2.6)) * env;
  rz += (0.1 + 0.05 * Math.sin(LA.ins * 3.4)) * env;
  // un mur ou un bâtiment à moins de 1,2 m devant : l'arme recule vers la caméra (elle ne traverse pas, comme dans Dernier Toit)
  LA.near += (Math.max(0, 1 - lobRayon(lobCercles(), 1.2)) - LA.near) * Math.min(1, dt * 18 + (dt ? 0 : 1));
  z += LA.near * 0.75;
  y -= LA.near * 0.12;
  x -= LA.near * 0.08;
  // le recul du tir : l'arme revient vers la caméra et se cabre, selon la force de recul de l'arme
  LA.rc = Math.max(0, LA.rc - dt * 9);
  const kk = LA.rc * ((WT[s.a] && WT[s.a].kick) || 1);
  z += 0.035 * kk;
  y += 0.008 * kk;
  rx += 0.07 * kk;
  g.position.set(x, y, z);
  g.rotation.set(rx, ry, rz);
}
