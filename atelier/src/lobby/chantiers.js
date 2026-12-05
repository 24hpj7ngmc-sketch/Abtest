// [lobby/chantiers.js] (ressources, 5/12/2026, contrat docs/RESSOURCES-CONTRAT.md) Les chantiers : bâtir et améliorer prennent du temps (chrono, bâtisseurs, échafaudage, « Bâti ! »), la page Accélérer (agent « chantiers »).
// Un chantier = B.ch = { l (niveau visé), d (début, ms), f (fin, ms), n: 1 si c'est un bâtiment neuf } sur le bâtiment de save.vil. Les heures sont absolues (Date.now) : le chantier avance appli fermée, au chargement ce qui est fini est fini.
// Bâtir : l'Atelier paie puis pose le bâtiment (niveau 1), puis appelle chanLancer(B, 1). Améliorer : upFaire (lobby/recoltes.js) paie puis appelle chanLancer(B, niveau + 1).
// Bâtisseurs : 2 au départ, +1 par niveau de Mairie (BAR.batisseurs), un chantier chacun. Accélérer : −10 min, −1 h, Finir maintenant, avec les trois prix (BAR.acc × niveau visé), autant de fois qu'on veut.
// Sur une île de crew : tout le monde accélère (la caisse paie) ; le chef et les adjoints écrivent le chantier dans le paquet de l'île ; un simple membre écrit iles/<code>/acc/<clé du bâtiment> = { f, d } (chaque téléphone garde la fin la plus tôt).
const CHAN = { t: 0, tv: 0, ph: 0, pn: new Map() },
  CHAN_MAT = new THREE.MeshLambertMaterial({ color: 0x9a7440 }),
  CHAN_MAT2 = new THREE.MeshLambertMaterial({ color: 0xc09a5c }),
  CHAN_BOX = new THREE.BoxGeometry(1, 1, 1);
// ---- l'état
const chanEnCours = B => (B && B.ch && Number.isFinite(B.ch.f) && Number.isFinite(B.ch.l) ? B.ch : null),
  chanListe = () => save.vil.filter(B => !B.o && chanEnCours(B)),
  chanTotal = () => {
    const M = save.vil.find(B => B.t === 'mairie' && !B.o); // la Mairie de l'île affichée (pas la mienne quand je visite un crew)
    return BAR.batisseurs(M ? lvOf(M) : 0);
  },
  chanLibres = () => Math.max(0, chanTotal() - chanListe().length),
  chanReste = B => (chanEnCours(B) ? Math.max(0, B.ch.f - Date.now()) : 0),
  chanPeutAcc = () => !VISIT.on || CREW.on; // visiter l'île d'un ami : non ; l'île d'un crew : oui, tout le monde
// « 2 h 14 », « 12 min », « 4 min 05 s », « 30 s », « 1 j 3 h »
function chanFmt(ms) {
  const s = Math.max(0, Math.ceil(ms / 1000)),
    p = n => (n < 10 ? '0' : '') + n;
  if (s >= 86400) return Math.floor(s / 86400) + ' j ' + Math.floor((s % 86400) / 3600) + ' h';
  if (s >= 3600) return Math.floor(s / 3600) + ' h ' + p(Math.floor((s % 3600) / 60));
  if (s >= 600) return Math.ceil(s / 60) + ' min';
  if (s >= 60) return Math.floor(s / 60) + ' min ' + p(s % 60) + ' s';
  return s + ' s';
}
// le chrono d'un niveau, en mots courts pour les prix (« 45 min », « 3 h », « 1 jour »)
function chanDuree(ms) {
  const m = Math.round(ms / 60000);
  if (m <= 0) return 'tout de suite';
  if (m < 60) return m + ' min';
  if (m < 1440) return Math.round((m / 60) * 10) / 10 + ' h';
  return Math.round(m / 144) / 10 + ' jour' + (m >= 2880 ? 's' : '');
}
// la clé d'un bâtiment dans iles/<code>/acc/ (type et place : la même pour tout le monde)
const chanCle = B => B.t + '_' + Math.round(B.x * 10) + '_' + Math.round(B.z * 10);
// ---- lancer
function chanLancer(B, l) {
  if (!B || !CAT[B.t] || !CAT[B.t].up || chanEnCours(B) || chanLibres() <= 0) return false;
  l = Math.max(1, Math.min(CAT[B.t].mx || 3, l | 0));
  const now = Date.now(),
    dur = save.dev ? 0 : matChrono(B.t, l);
  B.ch = { l, d: now, f: now + dur };
  if (l <= 1) {
    B.ch.n = 1;
    B.l = B.l || 1; // un bâtiment neuf en chantier est au niveau 1 (ou à celui que vilPlace lui a donné)
  }
  persist();
  if (dur <= 0) chanFin(B);
  else {
    chanSync(true);
    lobSync();
  }
  return true;
}
// ---- la fin : le niveau monte, l'annonce
function chanFin(B) {
  const ch = chanEnCours(B);
  if (!ch) {
    delete B.ch;
    return;
  }
  const neuf = !!ch.n || ch.l <= 1,
    tard = Date.now() - ch.f > 20000 || (VISIT.on && !CREW.on), // fini pendant que l'appli était fermée : pas d'annonce ni de son (« Pendant ton absence » le dira)
    C = CAT[B.t];
  B.l = Math.max(B.l || 1, ch.l); // (un neuf qui arrive plus haut, comme le Hall des éléments au niveau du Hall, garde son niveau)
  delete B.ch;
  vilRe(B);
  chanSync(true);
  if (!VISIT.on || CREW.on) {
    if (CREW.on && B.t === 'hall') crewEvo(B.l);
    if (CREW.on && B.o) crewMaisonMaj(B);
  }
  if (typeof ilCheck === 'function' && B.t === 'hall') ilCheck();
  // (géants) un bâtiment agrandi qui touche un voisin : le voisin le plus loin du Hall recule juste ce qu'il faut ; un décor sous lui rentre dans l'inventaire
  else if (typeof vilEcarte === 'function' && B.t !== 'hall' && !B.o) {
    const r = vilEcarte(save.evo || 1, save.evo || 1, { ancre: B });
    if (r.n) vilMsgInv(r.n);
  }
  if (!VISIT.on) {
    const f = (save.chf = Array.isArray(save.chf) ? save.chf : []);
    if (!B.o) f.push({ k: B.t, l: B.l, n: neuf ? 1 : 0, t: Date.now() });
    save.chf = f.filter(q => q && Date.now() - q.t < 7 * 864e5).slice(-8);
  }
  persist();
  // le journal de l'île : seulement le téléphone qui a lancé le chantier (ch.x : venu du paquet de l'île, donc lancé par un autre) ; les potes le liront
  if (!save.dev && !ch.x && (!VISIT.on || CREW.on) && typeof journalNote === 'function')
    journalNote(neuf ? 'bati' : 'amel', { k: B.t, l: B.l, m: B.o ? 1 : 0 }); // les potes le liront
  if (!tard) {
    SND.play(B.t === 'hall' ? 'win' : 'pure');
    if (B.t === 'hall' && !neuf) {
      const nw = CATK.filter(k => CAT[k].lv === B.l).map(k => CAT[k].n);
      toast(
        'Bâti ! ÉVOLUTION ' +
          B.l +
          " : l'île s'agrandit, le relief monte" +
          (nw.length ? ' · nouveau : ' + nw.join(', ') : ''),
        { marque: 'up' }
      );
      toastT = 6;
    } else toast('Bâti ! · ' + C.n + ' niveau ' + B.l, { marque: 'up' });
  }
  if (typeof bpVu === 'function' && bpVu() && BATO.B === B) {
    if (bpPage() === 'acc') PORTAILMENU.aller(bpEl(), '');
    if (B.t === 'hall' && !neuf && !tard) batFermer();
  }
  lobSync();
}
// ---- le temps qui passe (appelé à chaque image du lobby)
function chanTick(dt, now) {
  CHAN.t += dt;
  const T = Date.now();
  for (const B of save.vil) {
    if (!B.ch) continue;
    if (!chanEnCours(B)) {
      delete B.ch; // une vieille sauvegarde ou un paquet abîmé : rien
      continue;
    }
    B.ch.l = Math.max(1, Math.min(CAT[B.t].mx || 3, B.ch.l | 0));
    if (T >= B.ch.f) chanFin(B);
  }
  chanAccLu();
  if (CHAN.t - CHAN.tv > 0.5) {
    CHAN.tv = CHAN.t;
    chanSync(false);
  }
  if (CHAN.pn.size || CHAN.poussiere) chanAnime(CHAN.t);
}
// le crew : une accélération d'un membre (iles/<code>/acc/<clé> = { f, d }) : on garde la fin la plus tôt ; le chef ou l'adjoint la recopie dans le paquet (persist)
function chanAccLu() {
  const V = CREW.on ? CR.v : CREW.home && !VISIT.on ? CR.hv : null,
    A = V && V.acc && typeof V.acc === 'object' ? V.acc : null;
  if (!A) return;
  for (const B of save.vil) {
    const ch = chanEnCours(B),
      a = ch && A[chanCle(B)];
    if (a && +a.d === ch.d && Number.isFinite(+a.f) && +a.f < ch.f) {
      ch.f = Math.max(ch.d, +a.f);
      if (!(CREW.on && CREW.role === 'membre')) persist();
    }
  }
}
// ---- Accélérer : les trois prix, l'effet
const CHAN_ACC = { 10: 1, 60: 1, fin: 1 };
function chanAccPrix(B, sorte) {
  const ch = chanEnCours(B);
  if (!ch) return matPrix();
  const rest = chanReste(B),
    n10 = Math.max(1, Math.ceil(rest / 600000)),
    k = sorte === '60' ? 6 * 0.9 : sorte === 'fin' ? n10 * 0.85 : 1,
    o = {};
  for (const m of ['or', 'az', 'mb']) o[m] = Math.max(1, Math.round(BAR.acc[m] * ch.l * k));
  return matPrix(o);
}
function chanAccelerer(B, sorte) {
  const ch = chanEnCours(B);
  if (!ch || !CHAN_ACC[sorte]) return false;
  if (!chanPeutAcc()) {
    toast(VISITNO);
    return false;
  }
  const p = chanAccPrix(B, sorte),
    nom = CAT[B.t].n,
    quoi = 'Accélérer ' + nom;
  if (!matPayer(p, quoi)) {
    toast(matPourquoi(p));
    return false;
  }
  const T = Date.now(),
    f = sorte === 'fin' ? T : Math.max(T, ch.f - (sorte === '60' ? 3600000 : 600000));
  ch.f = Math.min(ch.f, f);
  if (CREW.on && CREW.role === 'membre') {
    // un membre n'écrit pas le paquet de l'île : son accélération passe par acc/<clé> (le plus simple qui marche)
    const nu = NU();
    if (nu && nu.actif && CREW.code)
      nu.ecrire('iles/' + CREW.code + '/acc/' + chanCle(B), { f: ch.f, d: ch.d }).catch(() => {});
  } else persist();
  SND.play('pure');
  if (T >= ch.f) chanFin(B);
  else {
    toast(nom + ' : encore ' + chanFmt(chanReste(B)));
    if (bpVu()) batSync();
  }
  return true;
}
// ---- ce qu'on voit : l'échafaudage, la poussière, les bâtisseurs, l'étiquette
function chanEchafaudage(B, g) {
  const pr = g.userData.m && g.userData.m.userData.prep,
    R = Math.max(1.5, rOf(B) * 0.95),
    H = Math.max(2.4, Math.min(8, (pr && pr.max ? pr.max[1] * (pr.scale || 1) * kOf(B) : 3.6) * 0.85)),
    S = new THREE.Group(),
    N = 8,
    box = (mat, sx, sy, sz, x, y, z, ry) => {
      const m = new THREE.Mesh(CHAN_BOX, mat);
      m.scale.set(sx, sy, sz);
      m.position.set(x, y, z);
      m.rotation.y = ry || 0;
      S.add(m);
    };
  for (let i = 0; i < N; i++) {
    const a = (i / N) * 6.2832,
      b = ((i + 0.5) / N) * 6.2832;
    box(CHAN_MAT, 0.16, H, 0.16, Math.cos(a) * R, H / 2, Math.sin(a) * R);
    for (const h of [0.34, 0.68, 1])
      box(
        CHAN_MAT2,
        2 * R * Math.sin(Math.PI / N) + 0.16,
        0.12,
        0.2,
        Math.cos(b) * R,
        H * h * 0.97,
        Math.sin(b) * R,
        -b - Math.PI / 2
      );
  }
  // une planche en croix sur trois faces
  for (const i of [0, 3, 5]) {
    const b = ((i + 0.5) / N) * 6.2832,
      L = Math.hypot(2 * R * Math.sin(Math.PI / N), H * 0.34);
    const m = new THREE.Mesh(CHAN_BOX, CHAN_MAT2);
    m.scale.set(L, 0.09, 0.14);
    m.position.set(Math.cos(b) * R, H * 0.34, Math.sin(b) * R);
    m.rotation.y = -b - Math.PI / 2;
    m.rotation.z = Math.atan2(H * 0.34, 2 * R * Math.sin(Math.PI / N));
    S.add(m);
  }
  S.position.y = 0.02;
  g.add(S);
  // la poussière : quelques nuages au pied
  const D = [];
  for (let i = 0; i < 5; i++) {
    const s = new THREE.Sprite(glowM(0xe6d8b8, 0.32));
    s.scale.setScalar(1.6);
    s.position.set(0, 0.5, 0);
    g.add(s);
    D.push(s);
  }
  // l'étiquette au-dessus
  const lab = lobLabel(5.4),
    ly = g.userData.lab ? g.userData.lab.position.y + 1.9 : H + 1.5;
  lab.position.set(0, Math.max(ly, H + 1.2), 0);
  g.add(lab);
  return { S, D, lab, R, H, B };
}
function chanBatisseur(B, g, i) {
  const P = PAY;
  if (!P || !P.root || !P.pnj || typeof payHas !== 'function' || !payHas('pnj.villageois')) return null;
  const th = P.th,
    v = (B.id || 0) % 3,
    a = 0.6 + (B.id || 0) * 1.9,
    R = Math.max(1.5, rOf(B) * 0.95) + 0.55,
    x = B.x + Math.cos(a) * R,
    z = B.z + Math.sin(a) * R,
    N = {
      g: mdlOf('pnj.villageois', { th, v, o: 'marteau' }, 't' + th + 'v' + v + 'omarteau', { cast: false }),
      an: false,
      x,
      z,
      y: hAt(x, z),
      tx: x,
      tz: z,
      wait: 1e9,
      w: 0,
      ry: Math.atan2(-(B.x - x), -(B.z - z)),
      ph: i * 1.9 + 0.7,
      home: B.id,
      hx: x,
      hz: z,
      sp: 0,
      fixe: true,
      geste: 'marteau',
      job: { k: 'batisseur', o: 'marteau' },
      B,
      chan: B
    };
  P.root.add(N.g);
  P.pnj.push(N);
  return N;
}
// met en place (ou retire) ce qu'on voit, pour chaque bâtiment ; appelé deux fois par seconde
function chanSync(force) {
  const P = typeof PAY === 'object' ? PAY : null,
    vus = new Set();
  let i = 0;
  for (const B of save.vil) {
    const ch = chanEnCours(B),
      g = vilV.get(B.id);
    if (!ch || !g) continue;
    vus.add(B);
    let E = g.userData.chan;
    if (!E) E = g.userData.chan = chanEchafaudage(B, g);
    const nom = CAT[B.t].n + (ch.n ? '' : ' · niv. ' + ch.l),
      rest = chanReste(B);
    lobText(E.lab, nom + ' · en chantier', '⏱ ' + chanFmt(rest) + (chanPeutAcc() ? ' · Accélérer ›' : ''), '#ffcf5a');
    // un bâtiment neuf : son modèle monte avec le chantier (à moitié caché par l'échafaudage au début)
    if (ch.n) {
      const inn = g.children[0],
        p = ch.f > ch.d ? Math.max(0, Math.min(1, (Date.now() - ch.d) / (ch.f - ch.d))) : 1;
      if (inn) inn.scale.y = (CAT[B.t].up && !CAT[B.t].fix ? kOf(B) : 1) * (0.3 + 0.7 * p);
    }
    // les bâtisseurs : un par chantier
    if (P && P.pnj) {
      let N = CHAN.pn.get(B);
      if (!N || !P.pnj.includes(N)) {
        N = chanBatisseur(B, g, i);
        if (N) CHAN.pn.set(B, N);
        else CHAN.pn.delete(B);
      }
    }
    i++;
  }
  for (const [B, N] of [...CHAN.pn]) {
    if (vus.has(B)) continue;
    if (P && P.root) P.root.remove(N.g);
    if (P && P.pnj) {
      const k = P.pnj.indexOf(N);
      if (k >= 0) P.pnj.splice(k, 1);
    }
    CHAN.pn.delete(B);
  }
  // ce qui reste d'un chantier fini (vilRe a refait le groupe : rien à retirer ; un chantier annulé par un paquet : on le retire)
  for (const g of vilV.values()) {
    const E = g.userData.chan;
    if (E && !vus.has(E.B)) {
      g.remove(E.S, E.lab);
      for (const s of E.D) g.remove(s);
      delete g.userData.chan;
    }
  }
  CHAN.poussiere = vus.size > 0;
  // les chronos ouverts (page Accélérer, page Chantiers de l'Atelier) : le texte seulement, pas de redessin (un doigt posé ne perd pas son toucher)
  if (typeof bpEl === 'function') {
    for (const e of bpEl().querySelectorAll('[data-chrono]')) {
      const B = save.vil.find(o => String(o.id) === e.dataset.chrono);
      if (B) e.textContent = chanFmt(chanReste(B));
    }
    if (bpVu() && bpPage() === 'acc' && BATO.B) {
      const n = Math.ceil(chanReste(BATO.B) / 600000);
      if (n !== CHAN.n10) {
        CHAN.n10 = n;
        batSync(); // le prix de « Finir maintenant » a changé
      }
    }
  }
  void force;
}
// les petits mouvements, à chaque image : la poussière monte et s'efface
function chanAnime(t) {
  for (const g of vilV.values()) {
    const E = g.userData.chan;
    if (!E) continue;
    E.D.forEach((s, i) => {
      const u = (t * 0.45 + i / E.D.length) % 1,
        a = i * 2.4 + 1;
      s.position.set(Math.cos(a) * E.R * (0.7 + u * 0.35), 0.3 + u * 1.6, Math.sin(a) * E.R * (0.7 + u * 0.35));
      s.material.opacity = 0.34 * Math.sin(u * Math.PI);
      s.scale.setScalar(1.1 + u * 1.5);
    });
  }
}
// ---- la page « Accélérer » du panneau commun (une page de plus pour chaque bâtiment : batpanneau.js)
function chanPageAcc(B) {
  return {
    titre: 'Accélérer' + (B ? ' ' + BPN[B.t][1] : ''),
    largeur: 700,
    corps: d => chanCorpsAcc(d, B),
    action: null
  };
}
function chanCorpsAcc(d, B) {
  const ch = chanEnCours(B);
  if (!B || !ch) {
    d.innerHTML = '<p class="pm-info">Aucun chantier ici.</p>';
    return;
  }
  const rest = chanReste(B),
    peut = chanPeutAcc(),
    L = [
      ['10', '−10 min', rest > 0],
      ['60', '−1 h', rest > 3600000],
      ['fin', 'Finir maintenant', true]
    ].filter(q => q[2]);
  CHAN.n10 = Math.ceil(rest / 600000);
  d.innerHTML =
    `<div class="ch-haut"><small>${bpEsc(CAT[B.t].n)} · ${ch.n ? 'à bâtir' : 'niveau ' + ch.l}</small>` +
    `<b class="ch-gros" data-chrono="${B.id}">${chanFmt(rest)}</b></div>` +
    `<div class="ch-acc">${L.map(([id, nom]) => {
      const p = chanAccPrix(B, id),
        q = matPourquoi(p);
      return (
        `<button class="ch-b${id === 'fin' ? ' fin' : ''}" type="button" data-acc="${id}"${!peut || q ? ' disabled' : ''}>` +
        `<span class="ch-n">${nom}</span>${matPrixHTML(p)}</button>`
      );
    }).join('')}</div>` +
    `<p class="pm-info">${
      peut
        ? crewIci() && crewN() >= 2
          ? 'Payé avec la caisse du crew d’abord. Tout le monde peut accélérer.'
          : 'Donne de l’or, de l’Alzium et du Marbrufle pour faire baisser le temps, autant de fois que tu veux.'
        : bpEsc(VISITNO)
    }</p>`;
  d.querySelectorAll('[data-acc]').forEach(b => (b.onclick = () => chanAccelerer(B, b.dataset.acc)));
}
function chanAccOuvrir(B) {
  if (!B || !chanEnCours(B)) return false;
  batOuvrir(B.t, 'acc', { B });
  return true;
}
// ---- la page « Chantiers » de l'Atelier (un élément DOM) : ceux en cours, leur chrono, « Accélérer › », et les bâtisseurs libres
function chanPage() {
  const e = document.createElement('div'),
    L = chanListe(),
    tot = chanTotal(),
    lib = chanLibres();
  e.className = 'ch-page';
  e.innerHTML =
    `<div class="ch-bat"><b>Bâtisseurs</b><span>${lib} / ${tot} libre${lib > 1 ? 's' : ''}</span></div>` +
    (L.length
      ? L.map(
          B =>
            `<div class="ch-r"><span><b>${bpEsc(CAT[B.t].n)}</b><small>${B.ch.n ? 'à bâtir' : 'niveau ' + B.ch.l} · ⏱ <i data-chrono="${B.id}">${chanFmt(chanReste(B))}</i></small></span>` +
            (chanPeutAcc() ? `<button class="bp-b" type="button" data-ch="${B.id}">Accélérer ›</button>` : '') +
            `</div>`
        ).join('')
      : '<p class="pm-info">Aucun chantier en cours. Bâtis ou améliore un bâtiment : un bâtisseur s’en occupe.</p>');
  e.querySelectorAll('[data-ch]').forEach(b => {
    b.onclick = () => chanAccOuvrir(save.vil.find(o => String(o.id) === b.dataset.ch));
  });
  return e;
}
// « de la Taverne », « du Musée », « de l’Arsenal » : [le début, le nom]
function chanDe(k) {
  const n = BPN[k] ? BPN[k][1] : CAT[k].n;
  return /^le /.test(n)
    ? ['du ', n.slice(3)]
    : /^la /.test(n)
      ? ['de la ', n.slice(3)]
      : /^l’/.test(n)
        ? ['de l’', n.slice(2)]
        : ['de ', n];
}
// « Pendant ton absence » : les chantiers finis depuis la dernière fois (lobby/absence.js les ajoute à ce que sait le téléphone)
function chanAbsence() {
  if (VISIT.on || !Array.isArray(save.chf)) return [];
  return save.chf
    .filter(q => q && CAT[q.k])
    .map(q => ({
      html: 'Ton chantier ' + chanDe(q.k)[0] + '<b>' + bpEsc(chanDe(q.k)[1]) + '</b> est fini',
      marque: 'up',
      bat: q.k,
      B: save.vil.find(B => B.t === q.k && !B.o),
      sig: 'chan:' + q.k + ':' + q.l + ':' + q.t,
      tel: 1,
      sous: 'niveau ' + q.l
    }));
}
// DEV : tout finir tout de suite
function chanToutFinir() {
  let n = 0;
  for (const B of save.vil.slice())
    if (chanEnCours(B)) {
      B.ch.f = Date.now() - 1;
      chanFin(B);
      n++;
    }
  return n;
}
