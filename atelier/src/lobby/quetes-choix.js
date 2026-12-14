// [lobby/quetes-choix.js] (le livre, lot 2) Les quêtes à choix : un visiteur arrive à pied par le bord de l'île et demande de l'aide. C'est toi qui décides, et le choix
// a une vraie suite, qui se voit sur l'île. Les huit visiteurs et leurs deux suites sont des données (QT_CHOIX, lobby/quetes-table.js) ; ce fichier sait faire chaque sorte de suite.
// Gardé dans save.qt.c = { der: l'heure du dernier visiteur, vus: { id: 'a' | 'b' }, hab: habitants accueillis, v: le visiteur présent { id, t, st, ch, bx, bz, fin, lieu, pose } }
// et save.qt.fx = les suites en cours [{ k, src, fin (0 : pas de fin), … }]. Ce qui se voit (le visiteur, les objets, les gardes) : lobby/quetes-monde.js.
// Tant que le Port des nuages n'existe pas, le visiteur arrive à pied. En crew : c'est le chef qui décide (QT_T.choix.vote, pas tranché).
const qtVisDef = id => QT_CHOIX.find(D => D.id === id) || null,
  qtVis = () => (qtOn() ? qtS().c.v || null : null);
// ---- un visiteur arrive
function qtVisVenir(id, force) {
  if (!qtOn()) return null;
  const s = qtS();
  if (s.c.v) return null;
  let D = id ? qtVisDef(id) : null;
  if (!D) {
    // d'abord ceux qu'on n'a jamais vus, puis n'importe lequel sauf le dernier
    const neufs = QT_CHOIX.filter(D => !s.c.vus[D.id]),
      L = neufs.length ? neufs : QT_CHOIX.filter(D => D.id !== s.c.dernier);
    D = vieTire(L.length ? L : QT_CHOIX);
  }
  s.c.v = { id: D.id, t: Date.now(), st: 'vient' };
  s.c.der = Date.now();
  s.c.dernier = D.id;
  qtAnnonce(D.arrive, 'new');
  SND.play('pure');
  persist();
  qtSync();
  void force;
  return s.c.v;
}
// il s'en va (renvoyé par le DEV, lassé d'attendre, ou sa visite est finie)
function qtVisPartir(toutDeSuite) {
  const s = qtS(),
    v = s.c.v;
  if (!v) return;
  if (toutDeSuite) {
    delete s.c.v;
    s.fx = s.fx.filter(f => !(f.src === v.id && f.avec));
  } else v.st = 'part';
  persist();
  qtSync();
}
// (lobby/quetes-monde.js) il est arrivé au bord et il a disparu
function qtVisParti() {
  const s = qtS();
  delete s.c.v;
  persist();
  qtSync();
}
// ---- le choix. Rend '' si c'est fait, sinon pourquoi pas
function qtChoixPourquoi(ch) {
  const v = qtVis(),
    D = v && qtVisDef(v.id),
    C = D && D[ch];
  if (!C || v.st !== 'attend') return 'Il n’attend pas de réponse';
  if (!qtChef()) return 'C’est le chef du crew qui décide';
  if (C.cout && !matPeut(C.cout)) return matPourquoi(C.cout);
  return '';
}
function qtChoisir(ch) {
  const s = qtS(),
    v = s.c.v,
    D = v && qtVisDef(v.id),
    C = D && D[ch],
    why = qtChoixPourquoi(ch);
  if (why) {
    toast(why);
    SND.play('tick');
    return false;
  }
  if (!(typeof L7 === 'object' && L7.decide) && typeof l7Voter === 'function' && l7Voter(ch)) return true; // (lot D) le vote de la Mairie
  if (C.cout && !matPayer(C.cout, 'quete')) return false;
  v.ch = ch;
  v.st = 'part';
  s.c.vus[D.id] = ch;
  s.c.n = (s.c.n || 0) + 1;
  for (const f of C.fx) qtFxFaire(D, f, v);
  qtAnnonce(D.n + ' · ' + C.n, 'rec');
  SND.play('coin');
  VV.hu = null;
  persist();
  lobSync();
  qtSync();
  return true;
}
// ---- les suites. Une suite f = [sorte, …] (une ligne de la table) ; celles qui durent sont gardées dans save.qt.fx
function qtFxFaire(D, f, v) {
  const s = qtS(),
    now = Date.now(),
    h = n => (n > 0 ? now + n * 3.6e6 : 0),
    garde = o => s.fx.push(Object.assign({ src: D.id }, o));
  switch (f[0]) {
    case 'or':
    case 'az':
    case 'ecl':
    case 'mb':
      qtPayer({ [f[0]]: f[1] }, (QQ.vis || LB).x, (QQ.vis || LB).z);
      break;
    case 'humeur':
      vieEv(f[1], f[2]);
      break;
    case 'prod':
    case 'prix':
      garde({ k: f[0], v: f[1], fin: h(f[2]) });
      break;
    case 'hab': {
      const avant = new Set(vieGens('h').map(p => p.id));
      s.c.hab = (s.c.hab || 0) + f[1];
      if (typeof pnjMake === 'function') pnjMake();
      const neufs = vieGens('h').filter(p => !avant.has(p.id));
      if (neufs.length)
        setTimeout(() => {
          if (qtOn())
            qtAnnonce(
              neufs.map(p => p.n).join(' et ') + (neufs.length > 1 ? ' s’installent' : ' s’installe') + ' au village',
              'new'
            );
        }, 4500);
      else s.c.hab -= f[1]; // le village est plein
      break;
    }
    case 'objet':
      garde({ k: 'objet', m: f[1], lieu: f[2], fin: h(f[3]) });
      break;
    case 'reste':
      v.st = 'reste';
      v.lieu = f[1];
      v.fin = h(f[2]);
      v.pose = f[3] || '';
      break;
    case 'part':
      if (v.st !== 'reste' && v.st !== 'fuit') v.st = 'part';
      break;
    case 'gardes':
      v.st = 'fuit';
      QQ.gardes = performance.now(); // (lobby/quetes-monde.js) deux gardes lui courent après
      SND.play('sifflet');
      break;
    case 'bande':
      garde(Object.assign({ k: 'bande', t: now + (f[1].delai || 0) * 1000, fin: 0 }, f[1]));
      break;
    case 'fete':
      if (typeof vieFeteLancer === 'function') vieFeteLancer(true);
      break;
    case 'panique':
      QQ.panique = performance.now(); // (lobby/quetes-monde.js) la fusée part, tout le monde s'enfuit
      break;
    case 'mascotte':
      garde({ k: 'mascotte', fin: h(f[1]) });
      break;
    case 'chasse':
      garde({ k: 'chasse', part: f[2] || 0.5, fin: h(f[1]), avec: 1 });
      break;
    case 'ecoute':
      garde({ k: 'ecoute', fin: h(f[1]), avec: 1 });
      break;
    case 'tic':
      garde({ k: 'tic', mot: f[1], fin: h(f[2]) });
      break;
    case 'fleurs':
      garde({ k: 'fleurs', n: f[1], fin: h(f[2]), g: Math.floor(Math.random() * 1e6) });
      break;
    case 'arbre':
      garde({ k: 'arbre', t0: now, fin: h(f[1]) });
      break;
  }
}
const qtFx = k => (qtOn() ? qtS().fx.filter(f => f.k === k) : []);
// ce que les suites changent aux règles du lot 1 : la production (vieProd), les prix du Marchand (viePrixK), les habitants (vieHabPlus)
const qtProdK = () => qtFx('prod').reduce((a, f) => a * (f.v || 1), 1),
  qtPrixK = () => qtFx('prix').reduce((a, f) => a * (f.v || 1), 1),
  qtHabPlus = () => (qtOn() ? Math.max(0, Math.min(4, qtS().c.hab || 0)) : 0);
// le mot que les villageois répètent (le hoquet, les éternuements) : une fois sur trois, à la place de leur phrase
function qtTic() {
  const L = qtFx('tic');
  return L.length && Math.random() < 0.34 ? vieTire(L).mot : null;
}
// le temps qu'il reste à une suite, en clair
function qtReste(fin) {
  const d = fin - Date.now();
  if (!(fin > 0)) return '';
  return d > 5.4e6 ? 'encore ' + Math.round(d / 3.6e6) + ' h' : 'encore ' + Math.max(1, Math.round(d / 60000)) + ' min';
}
// les suites en cours, en clair (le journal) : [{ t, s }]
function qtFxListe() {
  const L = [],
    pc = v => Math.round(Math.abs(v - 1) * 100) + ' %';
  for (const f of qtOn() ? qtS().fx : []) {
    const D = qtVisDef(f.src),
      de = D ? D.nom : '';
    let t = '';
    if (f.k === 'prod') t = 'Le village produit ' + pc(f.v) + (f.v > 1 ? ' plus vite' : ' moins vite');
    else if (f.k === 'prix') t = 'Le Marchand vend ' + pc(f.v) + (f.v > 1 ? ' plus cher' : ' moins cher');
    else if (f.k === 'objet' && f.m === 'oeuf')
      t = f.garde ? 'L’œuf de dragon est à toi' : 'L’œuf de dragon est sur la place';
    else if (f.k === 'objet' && f.m === 'banniere') t = 'La bannière du Roi des nuages flotte sur la place';
    else if (f.k === 'objet' && f.m === 'lueur') t = 'L’eau du village brille';
    else if (f.k === 'objet' && f.m === 'champis') t = 'Des champignons géants au bord de l’île';
    else if (f.k === 'bande' && !f.id)
      t = f.oeuf ? 'Un dragon en colère approche' : 'Une bande de bébés dragons approche';
    else if (f.k === 'bande' && f.oeuf) t = 'Un dragon en colère veut reprendre son œuf : abats-le';
    else if (f.k === 'mascotte') t = 'Un bébé dragon habite sur la place';
    else if (f.k === 'chasse') t = 'Hilda abat la moitié de chaque bande de bébés dragons';
    else if (f.k === 'ecoute') t = 'Lyra joue sur la place';
    else if (f.k === 'tic') t = 'Les villageois : « ' + f.mot + ' »';
    else if (f.k === 'fleurs') t = 'Des fleurs partout dans le village';
    else if (f.k === 'arbre') t = 'L’arbre de Dame Pollen pousse sur la place';
    if (t) L.push({ t, s: [de, qtReste(f.fin)].filter(Boolean).join(' · ') });
  }
  return L;
}
// ---- deux fois par seconde (qtTick)
function qtChoixTick(now) {
  const s = qtS(),
    T = QT_T.choix,
    t = Date.now(),
    v = s.c.v;
  if (!QQ.arr) QQ.arr = now;
  qtFxTick(t);
  if (!v) {
    // le prochain : tant d'heures après le dernier (plus souvent si le village est content), et pas dans la seconde où tu arrives
    const ecart = (T.ecart * 3.6e6) / Math.max(0.1, vieVisiteursK());
    if (t - (s.c.der || 0) >= ecart && now - QQ.arr > T.delai * 1000 && LB.on && !lobOv() && !window.__novisiteur)
      qtVisVenir();
    return;
  }
  if (v.st === 'attend' && t - v.t > T.attente * 3.6e6) {
    const D = qtVisDef(v.id);
    v.st = 'part';
    toast((D ? D.nom : 'Le visiteur') + ' s’est lassé d’attendre : il repart');
    toastT = 4;
    persist();
  } else if (v.st === 'reste' && v.fin && t > v.fin) {
    const D = qtVisDef(v.id);
    v.st = 'part';
    s.fx = s.fx.filter(f => !(f.src === v.id && f.avec));
    toast((D ? D.nom : 'Le visiteur') + ' reprend la route');
    toastT = 4;
    persist();
  }
}
// les suites qui finissent, la bande qui arrive, l'œuf gagné ou repris
function qtFxTick(t) {
  const s = qtS();
  let chg = false;
  for (const f of s.fx.slice()) {
    if (f.k === 'bande') {
      if (qtBandeTick(f, t)) chg = true;
      continue;
    }
    if (f.fin > 0 && t > f.fin) {
      s.fx.splice(s.fx.indexOf(f), 1);
      chg = true;
    }
  }
  if (chg) {
    VV.hu = null;
    persist();
    qtSync();
  }
}
// ---- la bande en colère d'une suite : elle arrive après son délai ; pour l'œuf : un seul gros dragon, à abattre avant qu'il reparte avec
const qtBandeDe = f => (typeof BEB === 'object' ? BEB.dev.find(B => B.id === f.id) || null : null),
  qtBandeMorte = B => B.dr.every((_, j) => bebMasque(B) & (1 << j));
function qtBandeTick(f, t) {
  const s = qtS(),
    ote = () => s.fx.splice(s.fx.indexOf(f), 1);
  if (typeof bebVenir !== 'function') return false;
  let B = f.id ? qtBandeDe(f) : null;
  if (!B) {
    if (t < f.t) return false;
    if (f.id && !f.tenir) {
      ote(); // la page a été rechargée : une bande ordinaire est repartie
      return true;
    }
    // elle arrive (ou revient après un rechargement : l'œuf est toujours là)
    B = bebVenir();
    const oeuf = f.oeuf && s.fx.find(o => o.k === 'objet' && o.m === 'oeuf'),
      L = oeuf && typeof qtLieu === 'function' ? qtLieu('place') : null;
    while (B.dr.length > f.n) B.dr.pop();
    while (B.dr.length < f.n) B.dr.push(Object.assign({}, B.dr[0], { a0: B.dr.length * 1.3, ph: B.dr.length }));
    if (f.coups)
      for (const d of B.dr) {
        d.need = f.coups;
        d.col = 'dore';
        d.R = 11;
        d.h = 9;
        d.lp = 9;
      }
    if (f.oeuf) B.gros = 2.6;
    if (L) {
      B.cx = L.x;
      B.cz = L.z;
    }
    B.qt = f.src;
    B.rage = bebT() + 3600;
    const neuve = !f.id;
    f.id = B.id;
    if (neuve && f.tenir) f.fin = t + f.tenir * 1000;
    if (neuve && f.oeuf) qtAnnonce('Un dragon en colère vient reprendre son œuf : abats-le !', '');
    return true;
  }
  if (qtBandeMorte(B)) {
    ote();
    if (f.oeuf) {
      const o = s.fx.find(o => o.k === 'objet' && o.m === 'oeuf');
      if (o) o.garde = 1;
      if (f.az) qtPayer({ az: f.az }, LB.x, LB.z);
      qtAnnonce('Le dragon renonce : l’œuf est à toi !' + (f.az ? ' · +' + f.az + ' Alzium' : ''), 'rec');
      SND.play('pure');
    }
    return true;
  }
  if (f.fin > 0 && t > f.fin) {
    ote();
    if (f.oeuf) {
      s.fx = s.fx.filter(o => !(o.k === 'objet' && o.m === 'oeuf'));
      QQ.oeufPris = performance.now(); // (lobby/quetes-monde.js) l'œuf s'envole
      qtAnnonce('Le dragon a repris son œuf. Tes 120 or, eux, ne reviendront pas', '');
      SND.play('boom', 0.5);
    }
    B.t0 = bebT() - BEB.vie + 8; // elle repart
    return true;
  }
  return false;
}
// ---- une bande de bébés dragons arrive ou tombe (lobby/vie-village.js : vieBebes l'appelle) : rend vrai si le village ne s'en inquiète pas (la trêve du chapitre 2)
function qtBebes(B, k) {
  if (!qtOn()) return false;
  if (k === 'attaque') {
    const f = qtFx('chasse')[0];
    if (f && !B.qt) setTimeout(() => qtChasseTirer(B, f.part), 4500);
  }
  return typeof qtTreve === 'function' && qtTreve() && !B.qt;
}
// Hilda tire : la moitié de la bande tombe (son Alzium vient à toi), les autres foncent sur toi
function qtChasseTirer(B, part) {
  if (!qtOn() || !qtFx('chasse').length) return;
  const n = Math.max(1, Math.floor(B.dr.length * part)),
    L = bebTous()
      .filter(r => r.B === B && !r.mort && !r.gone)
      .slice(0, n);
  qtAnnonce('Hilda épaule son arbalète : ' + n + ' dragons de moins', 'rec');
  if (!L.length) {
    // (on ne voit pas la bande) les dragons tombent quand même
    for (let i = 0, k = 0; i < B.dr.length && k < n; i++)
      if (!(bebMasque(B) & (1 << i))) {
        bebTuerMasque(B, i);
        matGagner({ az: BAR.dragon[B.dr[i].col] || 0 });
        k++;
      }
    return;
  }
  L.forEach((r, i) =>
    setTimeout(
      () => {
        if (r.mort || r.gone) return;
        if (typeof qtTrait === 'function') qtTrait(r.x, r.y, r.z);
        bebTue(r);
      },
      700 * i + 200
    )
  );
  B.rage = bebT() + 120;
  for (const q of bebTous()) if (q.B === B && !q.mort) q.ch = bebT() + 60;
}
