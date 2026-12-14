// [lobby/perso-monde.js] (le livre, lot 4) Ce qui se VOIT sur l'île : les compagnons (celui qui part avec moi marche à mes côtés, les autres travaillent devant leur bâtiment),
// leurs bulles (ils commentent, félicitent, se moquent, se chamaillent), et ma statue devant le Hall des héros (mon perso, son nom, son titre de maître).
// Tout est posé dans un groupe à soi (PM.root, dans PAY.root) : le bouton DEV du lot éteint tout d'un coup (l4Eteindre). Le modèle du perso : lobby/perso-modeles.js.
// Appelé à chaque image par lobby/boucle.js (l4Image), qui demande aussi ce qu'on peut toucher (l4Voir).
const PM = {
  root: null,
  act: {},
  st: null,
  stSig: '',
  bu: { el: null, e: '', fin: 0 },
  next: 0,
  cham: 0,
  file: [],
  monte: 0,
  t: 0
};
function pmRoot() {
  if (PM.root && PM.root.parent === PAY.root) return PM.root;
  pmVide();
  PM.root = new THREE.Group();
  PAY.root.add(PM.root);
  return PM.root;
}
function pmVide() {
  if (PM.root && PM.root.parent) PM.root.parent.remove(PM.root);
  pmStatueJeter();
  PM.root = null;
  PM.act = {};
  PM.st = null;
  PM.stSig = '';
  PM.file.length = 0;
  pmBulleFin();
}
// le lot éteint (bouton DEV, on quitte l'île d'essai) : plus rien du lot à l'écran
function l4Eteindre() {
  pmVide();
  if (typeof l4PageFermer === 'function') l4PageFermer();
}
// ---------------------------------------------------------------------------------------------------------------------------------------------
// LES COMPAGNONS
// ---------------------------------------------------------------------------------------------------------------------------------------------
// où l'on pose les pieds : le sol, ou le perron et les marches d'un bâtiment (walkAt) ; sans hauteur de départ : la plus haute marche
const pmSol = (x, z, y) => walkAt(x, z, y === undefined ? hAt(x, z) + 60 : y);
function pmActeur(e, x, z, y0) {
  let A = PM.act[e];
  if (A) return A;
  const g = mdlOf('hero.avatar', avCtx(e, e), avKey(e, e), { cast: false });
  g.rotation.order = 'YXZ';
  A = PM.act[e] = { e, g, x, z, y: pmSol(x, z, y0), ry: 0, w: 0, ph: (x + z) % 6, nom: l4CompNom(e), suit: false };
  g.position.set(x, A.y, z);
  pmRoot().add(g);
  return A;
}
function pmOte(e) {
  const A = PM.act[e];
  if (!A) return;
  if (A.g.parent) A.g.parent.remove(A.g);
  delete PM.act[e];
  if (PM.bu.e === e) pmBulleFin();
}
// où il travaille : sur le côté de la porte de son bâtiment (ou, tant qu'il est fermé, à côté du panneau du chantier) ; null : nulle part sur cette île
function pmPoste(e) {
  const D = L4_COMP[e],
    d = L4_T.comp.poste;
  if (D.bat === 'mine') {
    const B = myVil().find(b => b.t === 'mine');
    if (!B) return null;
    const p = yaPorte(B),
      ux = p[0] - B.x,
      uz = p[1] - B.z,
      n = Math.hypot(ux, uz) || 1;
    // devant la porte, un peu sur le côté : assez loin du mur pour ne pas y entrer
    return { x: p[0] - (uz / n) * d + (ux / n) * 3, z: p[1] + (ux / n) * d + (uz / n) * 3, vx: B.x, vz: B.z };
  }
  if (D.bat === 'port' && typeof l5Poste === 'function' && l5Bati()) return l5Poste(); // (le livre, lot 5) au bout du quai du Port bâti
  const G = typeof LM === 'object' && LM.sites ? LM.sites[D.bat] : null,
    S = typeof l3Site === 'function' ? l3Site(D.bat) : null;
  if (!G || !G.pan || !S) return null;
  const ux = G.pan.x - S.x,
    uz = G.pan.z - S.z,
    n = Math.hypot(ux, uz) || 1;
  return { x: G.pan.x - (uz / n) * d + (ux / n) * 1.2, z: G.pan.z + (ux / n) * d + (uz / n) * 1.2, vx: S.x, vz: S.z };
}
// le requin bleu du Conjurateur (14/12, gfx/models/requin-lisse.js, dessiné par le dessinateur) : il nage autour de mon perso
// dès que la spécialité Conjurateur a une case (préréglage en cours)
const PMR = { g: null };
function pmRequin(t) {
  const on = typeof l4Cases === 'function' && l4Cases('conjurateur') > 0 && !!MODELS['requin.eau.lisse'];
  if (!on) {
    if (PMR.g && PMR.g.parent) PMR.g.parent.remove(PMR.g);
    PMR.g = null;
    return;
  }
  if (!PMR.g) PMR.g = mdlOf('requin.eau.lisse', {}, 'requin.eau.lisse', { cast: false });
  if (PMR.g.parent !== pmRoot()) pmRoot().add(PMR.g);
  PMR.g.scale.setScalar(0.5);
  const a = t * 0.8,
    x = LB.x + Math.cos(a) * 2.4,
    z = LB.z + Math.sin(a) * 2.4;
  PMR.g.position.set(x, pmSol(x, z, LB.y + 1.5) + 0.6 + Math.sin(t * 2.2) * 0.15, z);
  PMR.g.rotation.y = -a; // il regarde là où il nage (son avant : +Z)
}
function pmCompagnons(dt, t, now) {
  const eq = l4Equipe(),
    T = L4_T.comp,
    fx = -Math.sin(LB.yaw),
    fz = -Math.cos(LB.yaw);
  for (const e of L4_COMPS) {
    // (lot A) pendant son chapitre, il joue son rôle ailleurs (Zéphyr à l'épave, Braise à la Forge) : lobby/quetes-suite-monde.js
    if (!l4CompLa(e) || (typeof qsCache === 'function' && qsCache(e))) {
      pmOte(e);
      continue;
    }
    const i = eq.indexOf(e);
    if (i >= 0) {
      // il part avec moi : à mes côtés, un peu devant (le premier à droite, le second à gauche)
      const cote = i === 0 ? 1 : -1,
        tx = LB.x + fx * T.suit.av - fz * cote * T.suit.cote,
        tz = LB.z + fz * T.suit.av + fx * cote * T.suit.cote;
      let A = PM.act[e];
      if (!A) A = pmActeur(e, LB.x - fx * 3 - fz * cote * 2, LB.z - fz * 3 + fx * cote * 2, LB.y + 1.5);
      const d = Math.hypot(tx - A.x, tz - A.z);
      if (d > T.suit.bond) {
        A.x = LB.x - fx * 2.5 - fz * cote * 2;
        A.z = LB.z - fz * 2.5 + fx * cote * 2;
        A.y = pmSol(A.x, A.z, LB.y + 1.5);
      } else if (d > (A.bouge ? 0.25 : T.suit.jeu)) {
        A.bouge = !qmVa(
          A,
          tx,
          tz,
          d > T.suit.court ? T.vitesse[1] : Math.min(T.vitesse[0] + d * 0.5, T.vitesse[1]),
          dt,
          0.25
        );
      } else {
        A.bouge = false;
        A.w += (0 - A.w) * Math.min(1, dt * 6);
        // à l'arrêt, il regarde où je regarde
        qmTourne(A, LB.yaw, dt);
      }
      A.suit = true;
    } else {
      // il travaille : devant son bâtiment, tourné vers lui
      const P = pmPoste(e);
      if (!P) {
        pmOte(e);
        continue;
      }
      const A = PM.act[e] || pmActeur(e, P.x, P.z);
      if (qmVa(A, P.x, P.z, T.vitesse[0], dt, 0.5)) {
        // quand je m'approche, il se tourne vers moi
        const pres = Math.hypot(LB.x - A.x, LB.z - A.z) < 7;
        qmVers(A, pres ? LB.x : P.vx, pres ? LB.z : P.vz, dt);
        A.poste = !pres;
      } else A.poste = false;
      A.suit = false;
    }
  }
  for (const e in PM.act) {
    const A = PM.act[e];
    A.y += (walkAt(A.x, A.z, A.y) - A.y) * Math.min(1, dt * 12);
    A.g.position.set(A.x, A.y, A.z);
    A.g.rotation.set(0, A.ry + Math.PI, 0); // (l'avatar d'un héros regarde vers +Z)
    A.g.visible = Math.hypot(LB.x - A.x, LB.z - A.z) < 170;
    if (!A.g.visible) continue;
    K.pose(A.g, t, A.ph, A.w);
    // au travail : les bras qui s'activent
    const N = A.g.userData.nodes;
    if (A.poste && A.w < 0.1 && N.armR && N.armL) {
      N.armR.rotation.x = -0.9 + Math.sin(t * 3.1 + A.ph) * 0.45;
      N.armL.rotation.x = -0.5 + Math.sin(t * 3.1 + A.ph + 1.6) * 0.3;
    }
  }
}
// ---------------------------------------------------------------------------------------------------------------------------------------------
// LEURS BULLES : ils commentent, félicitent, se moquent, se chamaillent
// ---------------------------------------------------------------------------------------------------------------------------------------------
// un évènement qui fait parler : 'bravo' (une récolte, un niveau), 'moque' (un villageois frappé)
function l4Evt(k) {
  if (!l4On() || PM.file.length > 3) return;
  PM.file.push({ k, t: performance.now() });
}
const pmTire = L => L[Math.floor(Math.random() * L.length)];
function pmBulle() {
  if (!PM.bu.el) {
    const el = (PM.bu.el = document.createElement('div'));
    el.id = 'l4parole';
    el.className = 'parole l4-parole';
    el.hidden = true;
    ath.racine.insertBefore(el, ath.racine.firstChild);
  }
  return PM.bu.el;
}
function pmBulleFin() {
  if (PM.bu.el) PM.bu.el.hidden = true;
  PM.bu.e = '';
}
function pmDire(e, texte, now) {
  const A = PM.act[e];
  if (!A || !texte) return false;
  const el = pmBulle();
  el.innerHTML = '<b style="color:' + hc(e) + '">' + PORTAILMENU.esc(A.nom) + '</b>' + PORTAILMENU.esc(texte);
  el.hidden = false;
  el.style.animation = 'none';
  void el.offsetWidth;
  el.style.animation = '';
  PM.bu.e = e;
  PM.bu.fin = now + L4_T.comp.bulle.dure;
  PM.bu.texte = texte;
  PM.next = now + L4_T.comp.bulle.entre * (0.8 + Math.random() * 0.5);
  return true;
}
// ce qu'il a à dire maintenant, selon ce qui se passe sur l'île
function pmPhrase(A) {
  const D = L4_COMP[A.e].dit,
    r = Math.random();
  if (!A.suit) return pmTire(D.travail);
  if (!A.salue) {
    A.salue = 1;
    return pmTire(D.salut);
  }
  if (typeof vieFeteOn === 'function' && vieOn() && vieFeteOn() && r < 0.6) return pmTire(D.fete);
  if (typeof RN === 'object' && RN.A && RN.A.nuit > 0.6 && r < 0.4) return pmTire(D.nuit);
  if (typeof vieHumeurCalc === 'function' && vieOn() && r < 0.35) {
    const v = vieHumeurCalc().v;
    if (v < VIE_T.grognon) return pmTire(D.grognon);
    if (v > VIE_T.content) return pmTire(D.content);
  }
  return pmTire(D.suit);
}
function pmBulles(now) {
  const B = L4_T.comp.bulle,
    jeu =
      (typeof IleDesCinq === 'object' && IleDesCinq.ouvert) || (typeof DernierToit === 'object' && DernierToit.ouvert),
    vis = LB.on && !jeu && !lobOv() && !(typeof VITRINE === 'object' && VITRINE.ouverte) && !window.__noparole,
    pres = Object.values(PM.act).filter(A => A.g.visible && Math.hypot(LB.x - A.x, LB.z - A.z) < B.loin);
  if (PM.bu.e && (now > PM.bu.fin || !vis || !PM.act[PM.bu.e])) pmBulleFin();
  if (L4.monte && L4.monte !== PM.monte) {
    PM.monte = L4.monte;
    l4Evt('bravo');
  }
  if (vis && !PM.bu.e) {
    const suivent = pres.filter(A => A.suit),
      ev = PM.file.shift();
    if (ev && ev.e) {
      // la réponse d'une chamaillerie
      if (PM.act[ev.e] && now - ev.t < 9000) pmDire(ev.e, ev.texte, now);
    } else if (ev && now - ev.t < 6000 && pres.length) {
      const A = pmTire(suivent.length ? suivent : pres);
      pmDire(A.e, pmTire(L4_COMP[A.e].dit[ev.k]), now);
    } else if (now > PM.next && pres.length) {
      if (suivent.length >= 2 && now > PM.cham) {
        // ils se chamaillent : l'un pique, l'autre répond
        const a = suivent[Math.random() < 0.5 ? 0 : 1],
          b = suivent.find(x => x !== a);
        PM.cham = now + B.cham;
        pmDire(a.e, pmTire(L4_COMP[a.e].dit.pique), now);
        PM.file.unshift({ e: b.e, texte: pmTire(L4_COMP[b.e].dit.replique), t: now + B.dure });
        PM.bu.fin = now + B.dure * 0.6;
      } else {
        // d'abord celui qui me suit ; un compagnon au travail ne parle que si je suis tout près
        const L = suivent.concat(pres.filter(A => !A.suit && Math.hypot(LB.x - A.x, LB.z - A.z) < 7)),
          A = L.length ? pmTire(L) : null;
        if (A && now > (A.parT || 0)) {
          A.parT = now + (A.suit ? 0 : 40000);
          pmDire(A.e, pmPhrase(A), now);
        }
      }
    }
  }
  const A = PM.act[PM.bu.e];
  if (!A || !PM.bu.el) return;
  const T = ath.taille(),
    q = lobProj(A.x, A.y + 2.3, A.z, T.w, T.h),
    on = !q.derriere && q.sx > 0 && q.sx < T.w && q.sy > 20 && q.sy < T.h;
  PM.bu.el.style.visibility = on ? '' : 'hidden';
  if (on) PM.bu.el.style.transform = 'translate(' + q.sx.toFixed(1) + 'px,' + q.sy.toFixed(1) + 'px)';
}
// quand un jeu s'ouvre, la boucle de l'île ne tourne plus : la bulle se cache d'ici
setInterval(() => {
  if (
    PM.bu.e &&
    (!LB.on ||
      (typeof IleDesCinq === 'object' && IleDesCinq.ouvert) ||
      (typeof DernierToit === 'object' && DernierToit.ouvert))
  )
    pmBulleFin();
}, 300);
// ---------------------------------------------------------------------------------------------------------------------------------------------
// MA STATUE devant le Hall des héros : mon perso sur un socle, son nom et son titre sur une plaque, l'emblème de maître au-dessus
// ---------------------------------------------------------------------------------------------------------------------------------------------
// le modèle de mon perso, tel qu'il est aujourd'hui (allure, tenue, titre)
function l4PersoCtx(look, sansTitre) {
  const Lk = look || l4Look(),
    T = l4TenueD(Lk.tenue),
    ti = sansTitre ? null : l4Titre(),
    c = ti ? parseInt(ti.c.slice(1), 16) : 0;
  return {
    ctx: {
      vis: Lk.vis,
      coif: Lk.coif,
      peau: Lk.peau,
      chev: Lk.chev,
      c1: Lk.c1,
      c2: Lk.c2,
      coupe: T.coupe,
      pal: T.ami || '',
      titre: c
    },
    cle: [Lk.vis, Lk.coif, Lk.peau, Lk.chev, Lk.c1, Lk.c2, T.id, c].join('.')
  };
}
const l4PersoMesh = (look, sansTitre) => {
  const q = l4PersoCtx(look, sansTitre);
  return mdlOf('l4.perso', q.ctx, q.cle, { cast: false });
};
function pmStatueJeter() {
  const S = PM.st;
  if (!S) return;
  if (S.g.parent) S.g.parent.remove(S.g);
  if (S.plaque) {
    S.plaque.material.map.dispose();
    S.plaque.material.dispose();
    S.plaque.geometry.dispose();
  }
  PM.st = null;
}
function pmStatueLieu() {
  const B = myVil().find(b => b.t === 'hall');
  if (!B) return null;
  const p = yaPorte(B),
    ux = p[0] - B.x,
    uz = p[1] - B.z,
    n = Math.hypot(ux, uz) || 1,
    T = L4_T.statue,
    lieu = d => [p[0] + (ux / n) * d - (uz / n) * T.cote, p[1] + (uz / n) * d + (ux / n) * T.cote],
    // sur une marche ou le perron ? (le socle fait 1,35 m de rayon)
    marche = q =>
      [
        [0, 0],
        [1.5, 0],
        [-1.5, 0],
        [0, 1.5],
        [0, -1.5]
      ].some(o => pmSol(q[0] + o[0], q[1] + o[1]) - hAt(q[0] + o[0], q[1] + o[1]) > 0.15);
  // au pied des marches du Hall (il grandit avec son niveau), un peu à côté de l'allée
  let d = 0;
  while (d < 40 && marche(lieu(d))) d += 1;
  const q = lieu(d + T.d);
  return { x: q[0], z: q[1], ry: Math.atan2(ux, uz) };
}
function pmStatue() {
  if (!l4Cree()) {
    pmStatueJeter();
    PM.stSig = '';
    return;
  }
  const L = pmStatueLieu(),
    q = l4PersoCtx(),
    ti = l4Titre(),
    sig = L ? [q.cle, l4Nom(), ti ? ti.n : '', l4Niv(), Math.round(L.x), Math.round(L.z)].join('|') : '';
  if (sig === PM.stSig) return;
  PM.stSig = sig;
  pmStatueJeter();
  if (!L) return;
  const g = new THREE.Group(),
    h = L4_T.statue.socle,
    socle = mdlOf('l4.socle', { h }, 'h' + h, { cast: false }),
    moi = mdlOf('l4.perso', q.ctx, q.cle, { cast: false });
  moi.position.y = h;
  moi.scale.setScalar(L4_T.statue.taille || 1); // une statue : plus grande que nature
  moi.rotation.y = Math.PI; // le modèle regarde vers −Z ; la statue regarde vers +Z de son repère (vers ceux qui arrivent)
  socle.rotation.y = Math.PI;
  g.add(socle, moi);
  // la plaque : le nom, le niveau, le titre de maître
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 160;
  const x = c.getContext('2d');
  x.fillStyle = '#3a2c20';
  x.fillRect(0, 0, 512, 160);
  x.strokeStyle = '#dcc35a';
  x.lineWidth = 8;
  x.strokeRect(8, 8, 496, 144);
  x.textAlign = 'center';
  x.fillStyle = '#f3e6c8';
  x.font = '700 58px "Chakra Petch", sans-serif';
  x.fillText(l4Nom(), 256, ti ? 72 : 96, 470);
  x.font = '600 36px "Barlow", sans-serif';
  x.fillStyle = ti ? ti.c : '#dcc35a';
  x.fillText(ti ? '« ' + ti.n + ' » · niveau ' + l4Niv() : 'niveau ' + l4Niv(), 256, ti ? 122 : 136, 470);
  const tx = new THREE.CanvasTexture(c),
    plaque = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.47), new THREE.MeshBasicMaterial({ map: tx }));
  plaque.position.set(0, h * 0.5, 1.37);
  plaque.rotation.x = -0.2;
  g.add(plaque);
  g.position.set(L.x, hAt(L.x, L.z), L.z);
  g.rotation.y = L.ry;
  pmRoot().add(g);
  PM.st = { g, moi, plaque, x: L.x, z: L.z };
}
// ---------------------------------------------------------------------------------------------------------------------------------------------
// à chaque image ; ce qu'on peut toucher
// ---------------------------------------------------------------------------------------------------------------------------------------------
function l4Image(dt, t) {
  const now = performance.now();
  if (!l4On() || typeof PAY !== 'object' || !PAY || !PAY.root) {
    if (PM.root) l4Eteindre();
    return;
  }
  pmRoot();
  if (now - PM.t > 600 || L4.sale) {
    PM.t = now;
    L4.sale = 0;
    pmStatue();
    if (typeof l4PageSync === 'function') l4PageSync();
    if (typeof l4CreationTick === 'function') l4CreationTick(now);
  }
  pmCompagnons(dt, t, now);
  pmRequin(t);
  if (PM.st && PM.st.g.visible) K.pose(PM.st.moi, t, 0, 0);
  pmBulles(now);
}
function l4Voir(see) {
  if (!l4On() || !PM.root) return;
  for (const e in PM.act) {
    const A = PM.act[e];
    if (A.g.visible) see({ k: 'l4', q: e, id: 'l4' + e }, A.x, A.z, L4_T.comp.parle);
  }
  if (PM.st) see({ k: 'l4', q: 'statue', id: 'l4statue' }, PM.st.x, PM.st.z, 3.4);
}
// [le verbe du bouton Action, l'étiquette]
function l4Etiquette(o) {
  if (o.q === 'statue') {
    const ti = l4Titre();
    return ['Voir', l4Nom() + (ti ? ' · « ' + ti.n + ' »' : '') + ' · niveau ' + l4Niv()];
  }
  const P = l4Palier(o.q),
    n = l4ConfNeuves(o.q);
  return [
    'Parler',
    l4CompNom(o.q) +
      ' · ' +
      P.nom.toLowerCase() +
      (n ? (l4Elle(o.q) ? ' · elle' : ' · il') + ' a quelque chose à te confier' : '')
  ];
}
function l4Act(o) {
  if (o.q === 'statue') return batOuvrir('hall', 'perso');
  l4Bonjour(o.q);
  if (typeof qsParler === 'function' && qsParler(o.q)) return; // (lot A) sa quête avance : il le dit dans une bulle
  l4FicheOuvrir(o.q);
}
// ---------------------------------------------------------------------------------------------------------------------------------------------
// (V22.20) LES POTES EN VISITE : sur l'île d'essai d'un pote, je vois son perso à la place de son héros, ses compagnons qui le suivent, son requin.
// o : son avatar (lobby/multi.js : LN.av) ; lv : ce qu'il publie (jamais de confiance : l4LvNet). Au moindre doute : son héros d'aujourd'hui.
// ---------------------------------------------------------------------------------------------------------------------------------------------
function l4Visite(o, lvBrut, dt, t) {
  try {
    const lv = lvBrut ? l4LvNet(lvBrut) : null,
      p = lv && lv.p,
      sig = p ? JSON.stringify(p) : '';
    // son perso
    if (o.lvSig !== sig) {
      if (o.lvG) o.g.remove(o.lvG);
      o.lvG = null;
      o.lvSig = sig;
      if (p) {
        const q = l4PersoCtx(p, true);
        o.lvG = mdlOf('l4.perso', q.ctx, q.cle, { cast: false });
        // (V22.22) plus de demi-tour : le perso et l'avatar d'un héros regardent tous deux vers −Z (son arme pointe vers −Z) ; retourné, il marchait à reculons
        o.g.add(o.lvG);
      }
      o.m.visible = !o.lvG;
      // (V22.22) son arme en main (avMake l'accroche au héros, caché ici) : posée sur le groupe du joueur, au même endroit, pour rester visible avec son perso
      // (le héros n'est que tourné autour de Y et mis à l'échelle : le calcul est fait à la main, il marche aussi avec le moteur d'aperçu des tests)
      if (o.vis) {
        const v = o.vis,
          m = o.m;
        if (o.lvG && v.parent === m) {
          o.visL = { p: v.position.clone(), ry: v.rotation.y, s: v.scale.x };
          const k = m.scale.x,
            c = Math.cos(m.rotation.y),
            sn = Math.sin(m.rotation.y),
            x = v.position.x * k,
            z = v.position.z * k;
          v.position.set(m.position.x + c * x + sn * z, m.position.y + v.position.y * k, m.position.z - sn * x + c * z);
          v.rotation.y += m.rotation.y;
          v.scale.setScalar(v.scale.x * k);
          o.g.add(v);
        } else if (!o.lvG && v.parent === o.g && o.visL) {
          v.position.copy(o.visL.p);
          v.rotation.y = o.visL.ry;
          v.scale.setScalar(o.visL.s);
          m.add(v);
        }
      }
    }
    if (o.lvG) K.pose(o.lvG, t, o.x * 0.3 + o.z * 0.3, o.w);
    // (V22.22) il tient son arme : les bras de son perso prennent la pose de ceux du héros (lobby/multi.js)
    const Nl = o.lvG && o.vis && o.lvG.userData.nodes,
      Nm = Nl && o.m.userData.nodes;
    if (Nl && Nl.armR && Nl.armL && Nm && Nm.armR) {
      Nl.armR.rotation.order = Nl.armL.rotation.order = 'YXZ';
      Nl.armR.rotation.copy(Nm.armR.rotation);
      Nl.armL.rotation.copy(Nm.armL.rotation);
    }
    // ses compagnons : derrière lui, un de chaque côté
    const eq = (lv && lv.eq) || [];
    o.lvC = o.lvC || {};
    for (const e in o.lvC)
      if (!eq.includes(e)) {
        lob.remove(o.lvC[e].g);
        delete o.lvC[e];
      }
    const fx = -Math.sin(o.yaw),
      fz = -Math.cos(o.yaw),
      T = L4_T.comp.suit;
    eq.forEach((e, i) => {
      const cote = i === 0 ? 1 : -1,
        tx = o.x - fx * 1.6 - fz * cote * T.cote,
        tz = o.z - fz * 1.6 + fx * cote * T.cote;
      let A = o.lvC[e];
      if (!A) {
        const g = mdlOf('hero.avatar', avCtx(e, e), avKey(e, e), { cast: false });
        A = o.lvC[e] = { g, x: tx, z: tz, y: o.y, w: 0 };
        lob.add(g);
      }
      const d = Math.hypot(tx - A.x, tz - A.z),
        k = d > T.bond ? 1 : Math.min(1, dt * (d > T.court ? 6 : 3)),
        px = A.x,
        pz = A.z;
      A.x += (tx - A.x) * k;
      A.z += (tz - A.z) * k;
      A.y = pmSol(A.x, A.z, o.y + 1.5);
      const sp = Math.hypot(A.x - px, A.z - pz) / Math.max(dt, 0.001);
      A.w += ((sp > 0.5 ? 1 : 0.12) - A.w) * Math.min(1, dt * 8);
      A.g.position.set(A.x, A.y, A.z);
      A.g.rotation.y = o.yaw;
      K.pose(A.g, t, A.x * 0.3 + A.z * 0.3, A.w);
    });
    // son requin, qui nage en rond autour de lui
    if (lv && lv.rq && MODELS['requin.eau.lisse']) {
      if (!o.lvR) {
        o.lvR = mdlOf('requin.eau.lisse', {}, 'requin.eau.lisse', { cast: false });
        o.lvR.scale.setScalar(0.5);
        lob.add(o.lvR);
      }
      const a = t * 0.8,
        x = o.x + Math.cos(a) * 2.4,
        z = o.z + Math.sin(a) * 2.4;
      o.lvR.position.set(x, pmSol(x, z, o.y + 1.5) + 0.6 + Math.sin(t * 2.2) * 0.15, z);
      o.lvR.rotation.y = -a;
    } else if (o.lvR) {
      lob.remove(o.lvR);
      o.lvR = null;
    }
  } catch (_) {
    // au moindre raté : son héros d'aujourd'hui, rien d'autre
    l4VisiteOte(o);
  }
}
function l4VisiteOte(o) {
  if (!o) return;
  if (o.lvG && o.g) o.g.remove(o.lvG);
  o.lvG = null;
  o.lvSig = '';
  if (o.m) o.m.visible = true;
  for (const e in o.lvC || {}) lob.remove(o.lvC[e].g);
  o.lvC = {};
  if (o.lvR) lob.remove(o.lvR);
  o.lvR = null;
}
