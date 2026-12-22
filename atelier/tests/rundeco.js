// (crew céleste, partie C) Décorer son appart (lobby/deco.js) : deux téléphones simulés sur le faux serveur (tests/fauxnuage.js).
// Le bouton « Décorer » n'est que dans son appart ; fantôme vert dans l'appart, rouge dehors ; poser (Alzium à lui retiré, ou Inventaire −1) ; le décor est là après un rechargement ;
// Bob (membre du crew d'Alice) voit les décors d'Alice dans son appart, Alice voit ceux de Bob ; ranger le remet dans l'Inventaire ; la limite (12) ; Bob quitte le crew : ses décors reviennent
// dans son Inventaire ; l'évolution agrandit l'appart et le décor reste dans sa pièce ; aucune erreur de console.
// usage : ./mktest.sh puis node tests/rundeco.js (≈ 1 min) ; SHOT=1 : la capture shots/deco-appart.png (un appart décoré, à hauteur d'homme ; page avec le dessin)
require('./en-http.js'); // le stockage tient au rechargement
const { chromium } = require('playwright');
const path = require('path');
const faux = require('./fauxnuage.js');
(async () => {
  const PORT = 19500 + Math.floor(Math.random() * 200),
    srv = faux(PORT, process.env.REGLES ? { regles: require('../docs/firebase-regles.json') } : undefined), // REGLES=1 : avec les règles du serveur à coller dans Firebase
    b = await chromium.launch(),
    errs = [];
  await srv.pret;
  let bad = 0,
    n = 0;
  const ok = (nom, c, d) => {
    n++;
    if (!c) bad++;
    console.log((c ? 'ok  ' : 'RATÉ ') + nom + (c || d === undefined ? '' : ' · ' + JSON.stringify(d).slice(0, 700)));
  };
  const mk = async (name, page3d) => {
    const ctx = await b.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true });
    const p = await ctx.newPage();
    p.on('pageerror', e => errs.push(name + ' ERREUR ' + e.message.slice(0, 300)));
    p.on('console', m => {
      if (m.type() === 'error' && !/ERR_|Failed to load|net::|EventSource/.test(m.text()))
        errs.push(name + ' console ' + m.text().slice(0, 300));
    });
    await p.addInitScript(
      ([port, nm]) => {
        if (!localStorage.getItem('ile5-save')) localStorage.setItem('ile5-save', '{"shards":300,"lv":{},"hwAll":1}');
        if (!localStorage.getItem('ile5-nom')) localStorage.setItem('ile5-nom', nm);
        window.__nuage = { auth: 'http://127.0.0.1:' + port + '/auth', db: 'http://127.0.0.1:' + port + '/db' };
        window.__nohv = true;
        window.__nodemo = true;
        window.__autoPanel = false;
        window.__noguide = true;
      },
      [PORT, name]
    );
    await p.goto('file://' + path.resolve(page3d ? 'construit/test3d.html' : 'construit/test.html'));
    await p.waitForTimeout(900);
    return p;
  };
  const G = (p, f, a) => p.evaluate(f, a),
    att = async (f, ms) => {
      for (let t = 0; t < (ms || 8000) / 150; t++) {
        let r = false;
        try {
          r = await f();
        } catch (_) {}
        if (r) return true;
        await new Promise(r => setTimeout(r, 150));
      }
      return false;
    };
  // Chromium vide parfois le stockage des pages file:// au rechargement : on le remet tel qu'il était (même identité ile5-nuage)
  const recharge = async p => {
    await G(p, () => __g().persist());
    const dump = await G(p, () => JSON.stringify(Object.fromEntries(Object.entries(localStorage))));
    await p.reload();
    await p.waitForTimeout(2500);
    // (qualité) la sauvegarde aussi, pas seulement l'identité : une page relue sans ile5-save repartait d'une île vide
    if (
      !(await G(p, d => ['ile5-nuage', 'ile5-save'].every(k => localStorage.getItem(k) === JSON.parse(d)[k]), dump))
    ) {
      await G(p, d => Object.entries(JSON.parse(d)).forEach(([k, v]) => localStorage.setItem(k, v)), dump);
      await p.reload();
      await p.waitForTimeout(2500);
    }
  };
  // son île : le palais seul au sud du centre, l'évolution e, de l'Alzium et deux Fleurs dans l'Inventaire
  const ile = (p, e) =>
    G(
      p,
      e => {
        const g = __g();
        for (const v of document.querySelectorAll('.veil')) v.hidden = true;
        for (const o of g.save.vil.slice()) g.vilDel(o);
        const B = { t: 'maison', x: 0, z: 70, r: 0, l: 1 };
        g.save.vil.push(B);
        g.vilAdd(B);
        g.terrLocks();
        g.save.evo = e;
        g.palaisMaj();
        g.vilGround();
        g.save.az = 500;
        g.save.gold = 1000;
        g.save.inv = { fleurs: 2 };
        g.persist();
        return !!g.palaisAppart();
      },
      e
    );
  // se placer dans l'appart du membre u (u absent : le sien), au point (lx, lz + d) du repère du palais, et viser le sol en (lx, lz)
  const vise = (p, lx, lz, u, d) =>
    G(
      p,
      ([lx, lz, u, d]) => {
        const g = __g(),
          A = u ? g.palaisAppart(u) : g.palaisAppart();
        if (!A) return null;
        d = d || 3;
        const t = A.monde(lx, lz),
          q = A.monde(lx, Math.min(A.local.z1 - 0.8, lz + d));
        g.LB.x = q[0];
        g.LB.z = q[1];
        g.LB.y = A.y;
        g.LB.vy = 0;
        const dx = t[0] - q[0],
          dz = t[1] - q[1],
          h = Math.hypot(dx, dz);
        g.LB.yaw = Math.atan2(-dx, -dz);
        g.LB.pitch = -Math.atan(g.LB.eye / Math.max(0.5, h));
        if (g.DECO.on) g.decoViser();
        return {
          why: g.DECO.why,
          col: g.DECO.gm ? g.DECO.gm.color.getHex() : null,
          vis: g.DECO.gh ? g.DECO.gh.visible : null,
          vise: g.DECO.vise ? g.DECO.vise.it.t : '',
          peut: g.decoPeut()
        };
      },
      [lx, lz, u || '', d || 0]
    );
  const bouton = p =>
    G(p, () => {
      const e = document.getElementById('lDeco');
      return e ? { vis: !e.hidden, txt: e.firstChild.textContent } : { vis: false, txt: '' };
    });
  const appuie = p =>
    G(p, () => {
      const e = document.getElementById('lDeco');
      e.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true }));
    }).then(() => p.waitForTimeout(500)); // le clic qui suit un toucher est bloqué 450 ms (lGuard, lobby/outils.js)
  const choisis = (p, k, s) =>
    G(
      p,
      ([k, s]) => {
        const e = document.querySelector('#decoV .dc-c[data-k="' + k + '"][data-s="' + s + '"]');
        if (!e) return false;
        e.click();
        return __g().DECO.k === k && __g().DECO.s === s;
      },
      [k, s]
    );
  const clic = (p, a) => G(p, a => document.querySelector('#decoV [data-a="' + a + '"]').click(), a);
  const st = p =>
    G(p, () => {
      const g = __g();
      return {
        uid: g.NUAGE.uid,
        mon: g.save.monCrew,
        az: g.save.az || 0,
        inv: Object.assign({}, g.save.inv),
        apd: JSON.parse(JSON.stringify(g.save.apd)),
        vus: g.DECO.vus.map(q => ({ t: q.it.t, moi: q.moi, u: q.u, pc: q.pc })),
        on: g.DECO.on,
        crews: (g.save.crews || []).map(c => c.c),
        toast: document.getElementById('toast').textContent
      };
    });
  const serveur = (code, uid) => {
    const d = srv.donnees,
      a = d && d.iles && d.iles[code] && d.iles[code].apparts;
    return a && a[uid] ? a[uid].deco : null;
  };
  // cherche une place libre (repère du palais) pour le décor k dans la pièce pk : le premier point où le fantôme est vert
  const libre = (p, k, pk, u) =>
    G(
      p,
      ([k, pk, u]) => {
        const g = __g(),
          A = u ? g.palaisAppart(u) : g.palaisAppart(),
          pc = A.local.pieces.find(q => q.k === pk) || A.local.pieces[0],
          L = g.decoMes(g.decoCle()),
          r = g.CAT[k].r;
        for (let z = pc.z0 + r + 0.6; z < pc.z1 - r - 0.6; z += 0.7)
          for (let x = pc.x0 + r + 0.6; x < pc.x1 - r - 0.6; x += 0.7) {
            const w = A.monde(x, z);
            if (!g.decoPourquoi(A, w[0], w[1], k, L)) return [+x.toFixed(2), +z.toFixed(2)];
          }
        return null;
      },
      [k, pk, u || '']
    );
  // decoPourquoi (exposé par outils/g-deco.txt) : ce qui empêche de poser k au point (x, z) de l'appart A
  const relais = p =>
    G(p, () => {
      const g = __g();
      g.decoPourquoiTest = g.decoPourquoi;
      return typeof g.decoPourquoi === 'function';
    });

  // ---------- Alice : son île, son palais, son appart ----------
  const A = await mk('Alice');
  ok('Alice : son code arrive (le faux serveur)', await att(async () => (await st(A)).mon, 15000));
  ok('Alice : un palais, un appart (évolution 1)', await ile(A, 1));
  ok('decoPourquoi est exposé aux tests', await relais(A));
  // dehors : pas de bouton
  await G(A, () => {
    const g = __g();
    g.LB.x = 0;
    g.LB.z = 0;
    g.LB.y = g.walkAt(0, 0, 1e9);
  });
  await A.waitForTimeout(300);
  let r = await bouton(A);
  ok('dehors : pas de bouton « Décorer »', !r.vis && !(await G(A, () => __g().decoPeut())), r);
  // dans son appart : le bouton
  let pt = await libre(A, 'lanterne', 'gp');
  r = await vise(A, pt[0], pt[1]);
  await A.waitForTimeout(300);
  let bt = await bouton(A);
  ok('dans son appart : le bouton « Décorer »', r.peut && bt.vis && bt.txt === 'Décorer', [r, bt]);
  await appuie(A);
  await A.waitForTimeout(200);
  bt = await bouton(A);
  ok(
    'le toucher ouvre le mode Décorer : le panneau du bas, le bouton devient « Fini »',
    (await G(A, () => __g().DECO.on && !document.getElementById('decoV').hidden)) && bt.txt === 'Fini',
    bt
  );
  ok('une Lanterne de l’Atelier des bâtisseurs se choisit', await choisis(A, 'lanterne', 'at'));
  r = await vise(A, pt[0], pt[1]);
  ok('fantôme vert dans l’appart', r.why === '' && r.col === 0x7cf07a && r.vis, r);
  // dehors : derrière le mur du fond (on vise à travers lui)
  r = await G(A, () => {
    const g = __g(),
      A = g.palaisAppart();
    return [0, A.local.z0 - 4];
  });
  r = await vise(A, -5, r[1], '', 6);
  ok(
    'fantôme rouge hors de l’appart (« Hors de ton appart »)',
    r.why === 'Hors de ton appart' && r.col === 0xff6b5a,
    r
  );
  // sur le lit (le premier meuble à gauche) et sur le passage du milieu (un décor qui n'est pas traversable : des Caisses)
  await choisis(A, 'caisses', 'at');
  r = await vise(A, 0, -6);
  ok('Caisses sur le passage du milieu : rouge', /passage/.test(r.why) && r.col === 0xff6b5a, r);
  r = await G(A, () => {
    const g = __g(),
      A = g.palaisAppart();
    return [A.local.x0 + 2.2, A.local.z0 + 1.6];
  });
  r = await vise(A, r[0], r[1]);
  ok('Caisses sur le lit : rouge (« un meuble »)', /meuble|mur/.test(r.why) && r.col === 0xff6b5a, r);
  // ---- poser : une Lanterne de l'Atelier (10 Alzium à elle), puis des Fleurs de son Inventaire (gratuites)
  await choisis(A, 'lanterne', 'at');
  r = await vise(A, pt[0], pt[1]);
  await clic(A, 'ok');
  let s = await st(A);
  ok(
    'poser une Lanterne : 10 Alzium retirés de SON Alzium, le décor est dans son appart',
    s.az === 490 &&
      s.apd.moi.length === 1 &&
      s.apd.moi[0].t === 'lanterne' &&
      s.apd.moi[0].p === 'gp' &&
      s.vus.length === 1,
    s
  );
  ok('choisir les Fleurs de son Inventaire (« Gratuit · 2 »)', await choisis(A, 'fleurs', 'inv'));
  const ptF = await libre(A, 'fleurs', 'gp');
  await vise(A, ptF[0], ptF[1]);
  await clic(A, 'ok');
  s = await st(A);
  ok(
    'poser des Fleurs : Inventaire −1 (il en reste 1), Alzium inchangé',
    s.inv.fleurs === 1 && s.az === 490 && s.apd.moi.length === 2,
    s
  );
  // ---- la limite : 12 au plus
  r = await G(A, () => {
    const g = __g(),
      L = g.decoMes('moi'),
      n0 = L.length;
    for (let i = n0; i < 12; i++) L.push({ t: 'fleurs', p: 'gp', u: 0.05 + i * 0.07, v: 0.9, r: 0 });
    g.decoRefait();
    g.decoViser();
    const w = g.DECO.why;
    L.splice(n0);
    g.decoRefait();
    return { w, n: L.length };
  });
  ok(
    'à 12 décors : « 12 décors au plus dans ton appart »',
    r.w === '12 décors au plus dans ton appart' && r.n === 2,
    r
  );
  // ---- le serveur : iles/<code>/apparts/<uid>/deco
  s = await st(A);
  ok(
    'ses décors partent sur le serveur (iles/<code>/apparts/<uid>/deco)',
    await att(async () => {
      const L = serveur(s.mon, s.uid);
      return Array.isArray(L) && L.length === 2;
    }, 6000),
    serveur(s.mon, s.uid)
  );
  // ---- après un rechargement
  await recharge(A);
  await G(A, () => {
    const g = __g();
    g.palaisMaj();
    g.decoRefait();
  });
  s = await st(A);
  ok(
    'après un rechargement : ses deux décors sont encore dans son appart (save.apd), l’Alzium et l’Inventaire aussi',
    s.apd.moi && s.apd.moi.length === 2 && s.vus.length === 2 && s.az === 490 && s.inv.fleurs === 1,
    s
  );
  await relais(A);
  // ---------- Bob rejoint le crew d'Alice ----------
  await G(A, () => __g().crewDevenir('Crew Alice'));
  const Bp = await mk('Bob');
  ok('Bob : son code arrive', await att(async () => (await st(Bp)).uid, 15000));
  await G(Bp, c => __g().crewRejoindre(c), s.mon);
  ok(
    'Bob rejoint le crew d’Alice',
    await att(async () => await G(Bp, () => __g().CREW.on && __g().CREW.role === 'membre'), 12000)
  );
  await Bp.waitForTimeout(800);
  r = await G(Bp, () => {
    const g = __g();
    g.palaisMaj();
    g.decoRefait();
    return g.palaisEtages().map(e => e.nom + (e.moi ? '!' : ''));
  });
  const sb = await st(Bp);
  ok(
    'Bob voit les deux décors d’Alice dans l’appart d’Alice (venus du serveur)',
    sb.vus.filter(q => !q.moi && q.u === s.uid).length === 2,
    [r, sb.vus]
  );
  // dans l'appart d'Alice, pas de bouton pour Bob ; dans le sien, oui
  pt = await relais(Bp);
  r = await vise(Bp, -6, -6, s.uid);
  await Bp.waitForTimeout(300);
  bt = await bouton(Bp);
  ok('Bob dans l’appart d’Alice : pas de bouton « Décorer »', r && !r.peut && !bt.vis, [r, bt]);
  pt = await libre(Bp, 'lanterne', 'gp');
  r = await vise(Bp, pt[0], pt[1]);
  await Bp.waitForTimeout(300);
  bt = await bouton(Bp);
  ok('Bob dans son appart (sur l’île d’Alice) : le bouton « Décorer »', r.peut && bt.vis, [r, bt]);
  await G(Bp, () => {
    __g().save.az = 100;
  });
  await appuie(Bp);
  await choisis(Bp, 'lanterne', 'at');
  await vise(Bp, pt[0], pt[1]);
  await clic(Bp, 'ok');
  const sb2 = await st(Bp);
  ok(
    'Bob pose une Lanterne chez lui : son Alzium −10, la caisse du crew n’y est pour rien ; gardée pour cette île (save.apd[code])',
    sb2.az === 90 && sb2.apd[s.mon] && sb2.apd[s.mon].length === 1,
    sb2
  );
  ok(
    'Alice, chez elle, voit la Lanterne de Bob dans l’appart de Bob',
    await att(async () => {
      await G(A, () => __g().decoRefait());
      return (await st(A)).vus.filter(q => q.u === sb.uid).length === 1;
    }, 8000),
    (await st(A)).vus
  );
  // ---- ranger (Alice) : la Lanterne rentre dans son Inventaire
  r = await G(A, () => {
    const g = __g(),
      L = g.decoMes('moi'),
      it = L.find(q => q.t === 'lanterne'),
      A = g.palaisAppart(),
      pc = A.local.pieces.find(q => q.k === it.p);
    return [pc.x0 + it.u * (pc.x1 - pc.x0), pc.z0 + it.v * (pc.z1 - pc.z0)];
  });
  await vise(A, r[0], r[1] - 0.2);
  if (!(await G(A, () => __g().DECO.on))) await appuie(A);
  r = await vise(A, r[0], r[1] - 0.2);
  await G(A, () => __g().decoPanneau());
  const rg = await G(A, () => document.querySelector('#decoV .dc-rg').textContent);
  await clic(A, 'ranger');
  s = await st(A);
  ok(
    'Alice vise sa Lanterne : « Ranger · Lanterne », elle rentre dans son Inventaire',
    r.vise === 'lanterne' && /Ranger · Lanterne/.test(rg) && s.inv.lanterne === 1 && s.apd.moi.length === 1,
    [r, rg, s]
  );
  // ---- Bob quitte le crew : sa Lanterne revient dans son Inventaire
  await G(Bp, c => __g().crewQuitter(c), s.mon);
  ok(
    'Bob quitte le crew : sa Lanterne revient dans son Inventaire, plus de décors pour cette île',
    await att(async () => {
      const q = await st(Bp);
      return q.inv.lanterne === 1 && !q.apd[s.mon];
    }, 8000),
    await st(Bp)
  );
  ok('… avec un message', /revenu dans ton Inventaire/.test((await st(Bp)).toast), (await st(Bp)).toast);
  ok(
    '… et sur le serveur, son appart est effacé',
    await att(async () => !serveur(s.mon, sb.uid), 6000),
    serveur(s.mon, sb.uid)
  );
  // ---- l'évolution agrandit l'appart : le décor reste dans sa pièce
  await G(A, () => {
    const g = __g();
    g.save.evo = 3;
    g.palaisMaj();
    g.decoRefait();
  });
  await relais(A);
  if (!(await G(A, () => __g().DECO.on))) {
    const q = await libre(A, 'lanterne', 'gp');
    await vise(A, q[0], q[1]);
    await appuie(A);
  }
  ok('évolution 3 : Lanterne de son Inventaire choisie', await choisis(A, 'lanterne', 'inv'));
  const ptC = await libre(A, 'lanterne', 'ch');
  r = await vise(A, ptC[0], ptC[1]);
  await clic(A, 'ok');
  const dans = () =>
    G(A, () => {
      const g = __g(),
        Ap = g.palaisAppart(),
        o = {};
      for (const q of g.DECO.vus.filter(q => q.moi)) {
        const pc = Ap.local.pieces.find(p => p.k === q.it.p),
          [lx, lz] = Ap.versLocal(q.x, q.z);
        o[q.it.t] = {
          p: q.it.p,
          dedans: !!pc && lx > pc.x0 && lx < pc.x1 && lz > pc.z0 && lz < pc.z1,
          x: +q.x.toFixed(2),
          z: +q.z.toFixed(2)
        };
      }
      return { o, w: +(Ap.x1 - Ap.x0).toFixed(1) };
    });
  const d3 = await dans();
  await G(A, () => {
    const g = __g();
    g.save.evo = 6;
    g.palaisMaj();
    g.decoRefait();
  });
  const d6 = await dans();
  ok(
    'la Lanterne posée dans la chambre (évolution 3) est encore dans la chambre à l’évolution 6, l’appart a grandi',
    d3.o.lanterne &&
      d3.o.lanterne.p === 'ch' &&
      d3.o.lanterne.dedans &&
      d6.o.lanterne &&
      d6.o.lanterne.dedans &&
      d6.w > d3.w + 5 &&
      (d6.o.lanterne.x !== d3.o.lanterne.x || d6.o.lanterne.z !== d3.o.lanterne.z) &&
      d6.o.fleurs &&
      d6.o.fleurs.dedans,
    [d3, d6]
  );
  // ---- sortir du mode
  await clic(A, 'fin');
  ok('✕ : on sort du mode Décorer', !(await G(A, () => __g().DECO.on || !document.getElementById('decoV').hidden)));
  // ---- la capture : un appart décoré, à hauteur d'homme (page avec le dessin)
  if (process.env.SHOT) {
    const P = await mk('Shot', true);
    await ile(P, 3);
    await G(P, () => {
      const g = __g(),
        A = g.palaisAppart();
      g.save.az = 900;
      g.save.inv = { fleurs: 3 };
      g.save.apd = { moi: [] };
      const L = g.decoMes('moi');
      // chaque décor à la première place libre de sa pièce, en partant du point demandé
      const met = (t, pk, u0, v0) => {
        const pc = A.local.pieces.find(q => q.k === pk);
        for (let d = 0; d < 6; d += 0.35)
          for (let a = 0; a < 6.3; a += 0.7) {
            const x = pc.x0 + u0 * (pc.x1 - pc.x0) + Math.cos(a) * d,
              z = pc.z0 + v0 * (pc.z1 - pc.z0) + Math.sin(a) * d,
              w = A.monde(x, z);
            g.decoRefait();
            if (!g.decoPourquoi(A, w[0], w[1], t, L)) {
              L.push({ t, p: pk, u: (x - pc.x0) / (pc.x1 - pc.x0), v: (z - pc.z0) / (pc.z1 - pc.z0), r: 0 });
              return;
            }
          }
      };
      met('fontaine', 'gp', 0.3, 0.35);
      met('palmier', 'gp', 0.08, 0.5);
      met('lanterne', 'gp', 0.75, 0.75);
      met('lanterne', 'gp', 0.25, 0.8);
      met('fleurs', 'gp', 0.75, 0.3);
      met('buisson', 'gp', 0.12, 0.85);
      met('statue', 'tr', 0.5, 0.5);
      met('arbre', 'ch', 0.75, 0.6);
      g.decoRefait();
      // le joueur à droite de la grande pièce, vers l'avant, regarde le fond à gauche ; le mode Décorer ouvert, le fantôme d'une Lanterne
      const gp = A.local.pieces.find(q => q.k === 'gp'),
        q = A.monde(gp.x1 - 1.2, A.local.z1 - 0.8);
      g.LB.x = q[0];
      g.LB.z = q[1];
      g.LB.y = A.y;
      g.LB.yaw = 0.62 + A.r;
      g.LB.pitch = -0.2;
      g.decoEntrer();
      document.querySelector('#decoV .dc-c[data-k="lanterne"][data-s="at"]').click();
    });
    await P.waitForTimeout(4500); // les annonces de l’arrivée sont parties
    await P.screenshot({ path: 'shots/deco-appart.png' });
    console.log('   capture : shots/deco-appart.png');
  }
  console.log(errs.length ? errs.join('\n') : 'aucune erreur de console');
  ok('aucune erreur de console', errs.length === 0, errs);
  console.log(`${n - bad} / ${n} ok`);
  await b.close();
  await srv.fermer();
  process.exit(bad ? 1 : 0);
})();
