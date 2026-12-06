// Le Sanctuaire, le coffre du jour (absence, V17.3, chantier S) : présent dès le début (île neuve, île d'avant), déplaçable, améliorable (prix, allure), la série (un coffre par jour, minuit,
// la série attend, le jour 7 puis elle recommence), le gain crédité (or, éclats, bonus du niveau), les 20 % à la caisse d'un crew d'au moins 2 membres, la page de la série, la bulle qui l'ouvre, la sauvegarde.
// Le changement de date est un faux `Date` (décalage `window.__off`, en ms).   usage : ./mktest.sh puis node tests/runsanctuaire.js
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch(),
    errs = [];
  let bad = 0,
    n = 0;
  const ok = (nom, c, d) => {
    n++;
    if (!c) bad++;
    console.log((c ? 'ok  ' : 'RATÉ ') + nom + (c || d === undefined ? '' : ' · ' + JSON.stringify(d)));
  };
  const ctx = await b.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true });
  await ctx.addInitScript(() => {
    window.__autoPanel = false;
    window.__nohv = true;
    window.__noguide = true;
    // un faux Date : l'heure du téléphone + un décalage que le test règle
    window.__off = 0;
    const RD = Date;
    window.Date = class extends RD {
      constructor(...a) {
        if (a.length) super(...a);
        else super(RD.now() + window.__off);
      }
      static now() {
        return RD.now() + window.__off;
      }
    };
  });
  const ouvre = async nodemo => {
    const q = await ctx.newPage();
    if (nodemo) await q.addInitScript(() => (window.__nodemo = true));
    q.on('pageerror', e => errs.push('ERREUR ' + e.message.slice(0, 240)));
    q.on('console', m => {
      if (m.type() === 'error' && !/ERR_|Failed to load/.test(m.text())) errs.push('console ' + m.text().slice(0, 200));
    });
    await q.goto('file://' + path.resolve('construit/test.html'));
    await q.waitForTimeout(900);
    return q;
  };
  // ---- une île neuve : le Sanctuaire est là dès le début
  let p = await ouvre(false);
  let G = (f, a) => p.evaluate(f, a);
  const r0 = await G(() => {
    const g = __g(),
      B = g.save.vil.find(B => B.t === 'sanct');
    return {
      B: !!B,
      niv: B && g.lvOf(B),
      parcelle: B && Math.hypot(B.x - g.planPlace('sanct', 1)[0], B.z - g.planPlace('sanct', 1)[1]) < 0.05, // (géants) sa place du plan
      p: g.save.coffre && g.save.coffre.p,
      u: g.CAT.sanct.u,
      lv: g.CAT.sanct.lv,
      etat: g.sanctEtat().pret
    };
  });
  ok(
    'île neuve : le Sanctuaire est posé tout seul (niveau 1, sur sa parcelle), sans évolution requise',
    r0.B && r0.niv === 1 && r0.parcelle && !r0.lv,
    r0
  );
  ok('île neuve : le coffre est prêt et la pose est retenue (save.coffre.p)', r0.etat === true && r0.p === 1, r0);
  // ---- une île d'avant : sans Sanctuaire ni save.coffre, il est posé une seule fois
  const r1 = await G(() => {
    const g = __g(),
      s = g.save;
    g.vilTake(s.vil.find(B => B.t === 'sanct'));
    delete s.coffre;
    const a = g.hasB('sanct');
    g.sanctInstall();
    const b1 = g.hasB('sanct'),
      n1 = s.vil.filter(B => B.t === 'sanct').length;
    g.vilTake(s.vil.find(B => B.t === 'sanct'));
    g.sanctInstall();
    return { a, b1, n1, redonne: g.hasB('sanct'), p: s.coffre.p };
  });
  ok('île d’avant : absent au départ, posé par sanctInstall (un seul)', !r1.a && r1.b1 && r1.n1 === 1, r1);
  ok('île d’avant : une fois rangé, il n’est plus reposé tout seul', !r1.redonne && r1.p === 1, r1);
  // ---- déplaçable : rangé puis reposé ailleurs ; unique
  const r2 = await G(() => {
    const g = __g(),
      s = g.save,
      pl = { x: -20, z: 60 }, // (géants) deux places libres cherchées (les parcelles d'avant ne servent plus)
      pl2 = { x: 0, z: 0 };
    for (let z = 20; z < 120; z += 4)
      for (let x = -120; x < 120; x += 4)
        if (!g.vilWhy('sanct', x, z) && !pl2.ok && (pl2.ok = 1)) ((pl.x = x), (pl.z = z));
    for (let z = 20; z < 120; z += 4)
      for (let x = 120; x > -120; x -= 4)
        if (!g.vilWhy('sanct', x, z) && Math.hypot(x - pl.x, z - pl.z) > 60 && !pl2.ok2 && (pl2.ok2 = 1))
          ((pl2.x = x), (pl2.z = z));
    const pos = g.vilPlace('sanct', pl.x, pl.z, 0),
      dejaPose = g.vilWhy('sanct', pl2.x, pl2.z);
    const B = s.vil.find(B => B.t === 'sanct');
    g.vilTake(B);
    const ailleurs = g.vilPlace('sanct', pl2.x, pl2.z, 0.5);
    const B2 = s.vil.find(B => B.t === 'sanct');
    return {
      pos,
      dejaPose,
      ailleurs,
      x: B2 && Math.round(B2.x),
      n: s.vil.filter(B => B.t === 'sanct').length,
      gold: s.gold
    };
  });
  ok(
    'déplaçable : posé au marteau, « Déjà posé » une seconde fois, rangé puis reposé ailleurs, gratuit',
    r2.pos && r2.dejaPose === 'Déjà posé' && r2.ailleurs && r2.n === 1,
    r2
  );
  // ---- améliorable : prix, allure, effet
  const r3 = await G(() => {
    const g = __g(),
      s = g.save,
      B = s.vil.find(B => B.t === 'sanct'),
      hall = s.vil.find(B => B.t === 'hall');
    s.dev = false;
    const E1 = g.upEtat(B);
    const tris = l => g.mdlOf('vil.sanct', { lvl: l }, 'n' + l).userData.prep.tris;
    const T = [1, 2, 3, 4, 5].map(tris);
    s.gold = 20000;
    s.az = s.mb = 99999; // (ressources) améliorer coûte aussi de l'Alzium et du Marbrufle
    hall.l = 6;
    const out = { prix: [], niv: [] };
    for (let i = 0; i < 4; i++) {
      const E = g.upEtat(B);
      out.prix.push(E.c);
      g.upFaire(B);
      g.chanToutFinir(); // (ressources) améliorer lance un chantier : on le finit
      out.niv.push(g.lvOf(B));
    }
    // le Sanctuaire ne retient pas l'évolution du Hall
    B.l = 1;
    hall.l = 2;
    for (const o of s.vil) if (o !== B && g.CAT[o.t].up && o !== hall) o.l = 2;
    const H = g.upEtat(hall);
    return {
      E1: { c: E1.c, mx: E1.mx, why: E1.why },
      T,
      out,
      mx: g.CAT.sanct.mx,
      eff: g.UPD.sanct[1](5),
      lagOk: H.cond && H.cond.ok,
      panneau: g.BATD.sanct().lignes.length
    };
  });
  ok('améliorable : 400 or au niveau 2, dans la lignée des autres (UPC)', r3.E1.c === 400 && !r3.E1.mx, r3.E1);
  ok(
    'améliorable : jusqu’au niveau 5, aux prix 400, 1000, 2500, 5000',
    r3.mx === 5 && r3.out.prix.join() === '400,1000,2500,5000' && r3.out.niv.join() === '2,3,4,5',
    r3.out
  );
  ok(
    'allure : chaque niveau ajoute quelque chose (lanternes, coffre doré, anneau de runes, cristal)',
    r3.T.every((v, i) => i === 0 || v > r3.T[i - 1] || (i === 2 && v >= r3.T[1])) && r3.T[1] > r3.T[0],
    r3.T
  );
  ok(
    'effet du niveau 5 : « +100 % » ; le Sanctuaire ne bloque pas l’évolution du Hall',
    r3.eff === '+100 %' && r3.lagOk === true,
    r3
  );
  // ---- la série, jour par jour (faux Date)
  const etat = () =>
    G(() => {
      const e = __g().sanctEtat();
      return {
        pret: e.pret,
        jour: e.jour,
        or: e.gain.or,
        ecl: e.gain.ecl,
        j: __g().save.coffre.j,
        d: __g().save.coffre.d,
        prises: e.prises
      };
    });
  const prend = () =>
    G(() => {
      const g = __g(),
        s = g.save,
        a = { or: s.gold, ecl: s.sh[g.getHero()], t: document.getElementById('toast').textContent };
      const r = g.sanctPrendre();
      return {
        r,
        dor: s.gold - a.or,
        decl: s.sh[g.getHero()] - a.ecl,
        toast: document.getElementById('toast').textContent
      };
    });
  const jours = n => G(n => (window.__off += n * 864e5), n);
  await G(() => {
    const g = __g(),
      B = g.save.vil.find(B => B.t === 'sanct');
    B.l = 1;
    g.vilRe(B);
    g.save.dev = false;
    g.save.coffre = { j: 0, d: '', p: 1 };
    window.__off = 0;
  });
  let e = await etat();
  ok('jour 1 : prêt, 50 or', e.pret && e.jour === 1 && e.or === 50 && !e.ecl, e);
  let t = await prend();
  ok(
    'ouvrir le jour 1 : +50 or crédités, annonce « Coffre du jour · +50 or »',
    t.r && t.dor === 50 && /Coffre du jour · \+50 or/.test(t.toast),
    t
  );
  e = await etat();
  ok('juste après : plus prêt, la série passe au jour 2', !e.pret && e.jour === 2 && e.j === 1, e);
  t = await prend();
  ok('un second coffre le même jour : refusé, rien crédité', t.r === null && t.dor === 0, t);
  // minuit, heure du téléphone : à 23 h 59 min 30 s encore pris, à 00 h 00 min 30 s prêt
  await G(() => {
    const RD = Date.prototype.constructor,
      now = new Date(),
      cible = new RD(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 30);
    window.__off += cible.getTime() - now.getTime();
  });
  await G(() => {
    const g = __g();
    g.save.coffre.d = g.sanctDate(); // le coffre d'aujourd'hui (la date locale de 23 h 59) est pris
  });
  e = await etat();
  const avant = e.pret;
  await G(() => (window.__off += 60000));
  e = await etat();
  ok(
    'minuit : à 23 h 59 pris, à 00 h 00 le coffre du jour suivant est prêt',
    avant === false && e.pret === true && e.jour === 2,
    { avant, e }
  );
  t = await prend();
  ok('jour 2 : +80 or', t.dor === 80, t);
  await jours(3);
  e = await etat();
  ok('trois jours sans ouvrir : la série attend (jour 3, éclats)', e.pret && e.jour === 3 && e.ecl === 100 && !e.or, e);
  t = await prend();
  ok(
    'jour 3 : +100 éclats (pour le héros en cours), pas d’or',
    t.decl === 100 && t.dor === 0 && /100 éclats/.test(t.toast),
    t
  );
  const suite = [];
  for (let k = 4; k <= 7; k++) {
    await jours(1);
    const q = await prend();
    suite.push([k, q.dor, q.decl]);
  }
  ok(
    'jours 4 à 7 : 150 or, 150 éclats, 250 or, 500 or + 300 éclats',
    JSON.stringify(suite) ===
      JSON.stringify([
        [4, 150, 0],
        [5, 0, 150],
        [6, 250, 0],
        [7, 500, 300]
      ]),
    suite
  );
  e = await etat();
  ok(
    'après le jour 7 : la série recommence (jour 1), 7 jours cochés jusqu’à demain',
    !e.pret && e.jour === 1 && e.j === 0 && e.prises === 7,
    e
  );
  await jours(1);
  e = await etat();
  ok('le lendemain : jour 1, 50 or', e.pret && e.jour === 1 && e.or === 50 && e.prises === 0, e);
  // valeurs abîmées
  const ab = await G(() => {
    const g = __g(),
      s = g.save,
      out = [];
    for (const v of ['abc', { j: 'x', d: 5 }, { j: -3, d: 'zz' }, { j: 99, d: '2026-12-02' }, [1], null, { j: 2.7 }]) {
      s.coffre = v;
      const c = g.coffreLire();
      out.push([c.j, c.d]);
    }
    return out;
  });
  ok(
    'save.coffre abîmé : relu sans erreur (jour 0 à 6, date vide ou valide)',
    ab.every(
      q => Number.isInteger(q[0]) && q[0] >= 0 && q[0] <= 6 && (q[1] === '' || /^\d{4}-\d{2}-\d{2}$/.test(q[1]))
    ),
    ab
  );
  // ---- le bonus du niveau, la caisse du crew
  const bon = await G(() => {
    const g = __g(),
      s = g.save,
      B = s.vil.find(B => B.t === 'sanct'),
      out = {};
    for (const l of [1, 2, 3, 5]) {
      B.l = l;
      out[l] = [g.sanctGain(0).or, g.sanctGain(6).or, g.sanctGain(6).ecl];
    }
    B.l = 1;
    return out;
  });
  ok(
    'niveau du Sanctuaire : ×(1 + 25 % par niveau), arrondi à 5 (jour 1 : 50, 65, 75, 100)',
    bon[1][0] === 50 &&
      bon[2][0] === 65 &&
      bon[3][0] === 75 &&
      bon[5][0] === 100 &&
      bon[5][1] === 1000 &&
      bon[5][2] === 600,
    bon
  );
  const cr = await G(() => {
    const g = __g(),
      s = g.save,
      out = {};
    const essai = (nom, membres) => {
      s.coffre = { j: 3, d: '', p: 1 }; // jour 4 : 150 or
      g.CREW.home = membres > 0;
      g.CREW.code = membres > 0 ? 'TESTCODE01' : '';
      g.CREW.membres = {};
      for (let i = 0; i < membres; i++) g.CREW.membres['u' + i] = { nom: 'M' + i, role: i ? 'membre' : 'chef' };
      const o = s.gold,
        r = g.sanctPrendre();
      out[nom] = {
        dor: s.gold - o,
        caisse: r && r.caisse,
        or: r && r.or,
        toast: document.getElementById('toast').textContent
      };
    };
    essai('seul', 1);
    essai('sans crew', 0);
    essai('deux', 2);
    g.CREW.home = false;
    g.CREW.membres = {};
    g.CREW.code = '';
    return out;
  });
  ok(
    'île de crew de 2 membres : 20 % à la caisse (30 sur 150), 120 dans la bourse, l’annonce le dit',
    cr.deux.caisse === 30 && cr.deux.dor === 120 && cr.deux.or === 150 && /dont 30 dans la caisse/.test(cr.deux.toast),
    cr.deux
  );
  ok(
    'seul sur son île ou sans crew : tout dans la bourse',
    cr.seul.caisse === 0 && cr.seul.dor === 150 && cr['sans crew'].dor === 150,
    cr
  );
  // ---- la page de la série
  await G(() => {
    const g = __g(),
      s = g.save;
    s.coffre = { j: 3, d: '', p: 1 };
    s.gold = 1400;
    for (const v of document.querySelectorAll('.veil')) v.hidden = true; // le choix du premier héros d'une île neuve
    g.sanctOuvrir();
  });
  await p.waitForTimeout(700);
  const pg = await G(() => {
    const el = document.getElementById('batV'),
      cs = [...el.querySelectorAll('.sc-c')],
      go = el.querySelector('[data-a=action]');
    return {
      vu: !el.hidden,
      page: el.querySelector('.pm-corps') && el.querySelector('.pm-corps').dataset.page,
      n: cs.length,
      pris: cs
        .filter(c => c.classList.contains('pris'))
        .map(c => c.dataset.jour)
        .join(),
      cour: cs
        .filter(c => c.classList.contains('cour'))
        .map(c => c.dataset.jour)
        .join(),
      gros: cs
        .filter(c => c.classList.contains('gros'))
        .map(c => c.dataset.jour)
        .join(),
      coches: el.querySelectorAll('.sc-ok').length,
      bouton: go && go.textContent.trim(),
      serie: el.querySelector('.sc-serie') && el.querySelector('.sc-serie').textContent,
      phrase: (el.querySelector('.sc-ph') || {}).textContent,
      textes: cs.map(c => c.querySelector('span').textContent)
    };
  });
  ok(
    'page de la série : 7 cases, jours 1 à 3 pris (✓), jour 4 entouré, jour 7 plus large',
    pg.vu &&
      pg.page === 'serie' &&
      pg.n === 7 &&
      pg.pris === '1,2,3' &&
      pg.cour === '4' &&
      pg.gros === '7' &&
      pg.coches === 3,
    pg
  );
  ok(
    'page de la série : « série : 4 jours », bouton doré « OUVRIR · 150 OR », la phrase « Reviens chaque jour »',
    pg.serie === 'série : 4 jours' &&
      pg.bouton === 'OUVRIR · 150 OR' &&
      /^Reviens chaque jour : le coffre grossit/.test(pg.phrase),
    pg
  );
  ok(
    'page de la série : les gains de la maquette (50 or … 500 or + 300 éclats)',
    pg.textes.join('|') === '50 or|80 or|100 éclats|150 or|150 éclats|250 or|500 or + 300 éclats',
    pg.textes
  );
  await p.touchscreen.tap(
    ...(await G(() => {
      const q = document.querySelector('#batV [data-a=action]').getBoundingClientRect();
      return [q.x + q.width / 2, q.y + q.height / 2];
    }))
  );
  await p.waitForTimeout(500);
  const ap = await G(() => {
    const el = document.getElementById('batV'),
      go = el.querySelector('[data-a=action]');
    return {
      or: __g().save.gold,
      bouton: go && go.textContent.trim(),
      off: go && go.disabled,
      pris: el.querySelectorAll('.sc-c.pris').length,
      j: __g().save.coffre.j
    };
  });
  ok(
    'toucher le bouton : +150 or, la page se redessine (4 jours pris, « Revient demain » grisé)',
    ap.or === 1550 && /revient demain/i.test(ap.bouton) && ap.off && ap.pris === 4 && ap.j === 4,
    ap
  );
  const am = await G(() => {
    const g = __g();
    g.batAller('');
    const l = [...document.querySelectorAll('#batV .pm-l')].map(x => x.querySelector('.pm-lab').textContent.trim());
    g.batFermer();
    return l;
  });
  ok(
    'l’accueil du panneau : « Coffre du jour » puis « Améliorer » en dernier',
    am.length === 2 && /^Coffre du jour/.test(am[0]) && /^Améliorer/.test(am[1]),
    am
  );
  // ---- la bulle ouvre la page ; l'étiquette 3D ; Action devant le Sanctuaire
  await p.close();
  p = await ouvre(true);
  G = (f, a) => p.evaluate(f, a);
  await G(() => {
    const g = __g(),
      s = g.save,
      pl = g.planPlace('sanct', 1);
    s.dev = true;
    g.vilPlace('sanct', pl[0], pl[1], pl[2]);
    s.dev = false;
    s.gold = 0;
    s.coffre = { j: 3, d: '', p: 1 };
    s.q = [];
    s.hv.t = Date.now();
    for (const k in g.HV) s.hv.s[k] = 0;
    g.vilGround();
    for (const v of document.querySelectorAll('.veil')) v.hidden = true;
    const B = s.vil.find(B => B.t === 'sanct'),
      d = Math.hypot(B.x, B.z) || 1,
      x = B.x - (B.x / d) * (g.rOf(B) + 30), // (géants) le Sanctuaire fait ≈ 40 m : on se tient à 30 m de son bord (l’étiquette est tout en haut de l’arche), comme avant à 13 m de son centre
      z = B.z - (B.z / d) * (g.rOf(B) + 30);
    clearInterval(window.__hold);
    window.__hold = setInterval(() => {
      g.LB.x = x;
      g.LB.z = z;
      g.LB.y = g.hAt(x, z);
      g.LB.vy = 0;
      g.LB.yaw = Math.atan2(x - B.x, z - B.z);
      g.LB.pitch = 0.6;
    }, 8);
  });
  await p.waitForTimeout(900);
  const bl = await G(() => {
    const g = __g();
    g.pastMaj();
    const B = g.save.vil.find(B => B.t === 'sanct'),
      L = g.pastListe().filter(q => q.k === 'sanct'),
      e = document.querySelector('#pastC .past-b[data-k=sanct]'),
      lab = g.vilV.get(B.id).userData.lab.userData.past;
    return {
      L: L.map(q => q.sorte + ':' + q.icone + ':' + q.phrase),
      bulle: !!e,
      vis: e && e.style.display !== 'none',
      lab
    };
  });
  ok(
    'pastille : une seule, « à récupérer », icône cadeau, « coffre du jour prêt · série : 4 jours » (étiquette 3D aussi)',
    bl.L.length === 1 &&
      bl.L[0] === 'rec:cadeau:coffre du jour prêt · série : 4 jours' &&
      bl.lab &&
      bl.lab.phrase === 'coffre du jour prêt · série : 4 jours' &&
      bl.bulle,
    bl
  );
  const pos = await G(() => {
    const e = document.querySelector('#pastC .past-b[data-k=sanct]');
    if (!e || e.style.display === 'none' || document.getElementById('pastC').hidden) return null;
    const q = e.getBoundingClientRect();
    return { x: q.x + q.width / 2, y: q.y + q.height / 2 };
  });
  ok(
    'la bulle est visible à l’écran devant le Sanctuaire',
    !!pos && pos.x > 0 && pos.x < 844 && pos.y > 0 && pos.y < 390,
    pos
  );
  const av = await G(() => ({ g: __g().save.gold, j: __g().save.coffre.j }));
  if (pos) {
    await p.touchscreen.tap(pos.x, pos.y);
    await p.waitForTimeout(600);
  }
  const bp = await G(() => {
    const el = document.getElementById('batV');
    return {
      vu: !el.hidden,
      page: el.querySelector('.pm-corps') && el.querySelector('.pm-corps').dataset.page,
      gold: __g().save.gold,
      j: __g().save.coffre.j
    };
  });
  ok(
    'toucher la bulle : la page de la série s’ouvre, rien n’est récupéré tout seul',
    bp.vu && bp.page === 'serie' && bp.gold === av.g && bp.j === av.j,
    bp
  );
  await G(() => __g().batFermer());
  // Action devant le Sanctuaire ouvre la page aussi
  await G(() => {
    const g = __g(),
      B = g.save.vil.find(B => B.t === 'sanct');
    g.LB.near = { k: 'sanct', B, id: 'sanct1' };
    g.lobAct(1);
  });
  await p.waitForTimeout(300);
  ok(
    'Action devant le Sanctuaire : la page de la série',
    await G(() => !document.getElementById('batV').hidden),
    'fermé'
  );
  await G(() => {
    const g = __g();
    g.batFermer();
    g.sanctPrendre();
    g.pastMaj();
  });
  ok(
    'une fois ouvert : plus de pastille ni de bulle sur le Sanctuaire',
    await G(
      () =>
        !__g()
          .pastListe()
          .some(q => q.k === 'sanct') && !document.querySelector('#pastC .past-b[data-k=sanct]')
    )
  );
  // ---- la sauvegarde : gardée dans une page neuve
  await G(() => __g().persist());
  const p2 = await ouvre(true);
  const sv = await p2.evaluate(() => ({ c: __g().save.coffre, tot: __g().save.vil.some(B => B.t === 'sanct') }));
  ok(
    'sauvegarde : la série et le dernier coffre sont gardés, le Sanctuaire aussi',
    sv.c && sv.c.j === 4 && /^\d{4}-\d{2}-\d{2}$/.test(sv.c.d) && sv.tot,
    sv
  );
  ok('aucune erreur dans la console', errs.length === 0, errs.slice(0, 5));
  console.log(bad ? bad + ' RATÉ(S) sur ' + n : 'tout est bon (' + n + ')');
  await b.close();
  process.exit(bad ? 1 : 0);
})();
