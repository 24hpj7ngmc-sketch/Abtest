// Le plan du village, « le village s'écarte » et l'inventaire (géants, 6/12/2026, agent « plan ») : l'île neuve sur le plan ; « Évolution +1 » de 1 à 6 (aucune paire ne se touche avec RADS,
// rien sur la Citadelle, tout dans l'île) ; un décor sur le chemin rentre dans l'inventaire avec son message, l'onglet Inventaire le montre, le reposer ne coûte rien ;
// une île d'avant (l'ancien village aux anciennes parcelles) s'ouvre sans chevauchement et sans rien perdre ; une amélioration refusée faute de place avant de payer ; la sauvegarde et le paquet du crew.
// Le rayon de l'île est celui de l'évolution (200, 220, 236…) : ce test fabrique construit/test-plan.html avec la table ILR de l'île neuve (la grille du terrain d'avant s'arrête à 240 m).
// usage : ./mktest.sh puis node tests/runplan.js   (SHOT=1 : shots/geants-inventaire.png, avec construit/test3d.html)
require('./en-http.js'); // le stockage tient au rechargement
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');
const SHOT = !!process.env.SHOT;
(async () => {
  for (const [a, b] of [
    ['test', 'test-plan'],
    ['test3d', 'test3d-plan']
  ]) {
    const h = fs
      .readFileSync('construit/' + a + '.html', 'utf8')
      .replace('ILR = [126, 148, 170, 192, 214, 236]', 'ILR = [200, 220, 236, 236, 236, 236]');
    fs.writeFileSync('construit/' + b + '.html', h);
  }
  const b = await chromium.launch({
      args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']
    }),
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
    window.__tt = [];
    addEventListener('DOMContentLoaded', () => {
      const e = document.getElementById('toast');
      if (e)
        new MutationObserver(() => window.__tt.push(e.textContent)).observe(e, {
          childList: true,
          characterData: true,
          subtree: true
        });
    });
  });
  const ouvre = async (nodemo, prep) => {
    const q = await ctx.newPage();
    await q.addInitScript(() => localStorage.clear()); // chaque scène repart d'une sauvegarde vide
    if (nodemo) await q.addInitScript(() => (window.__nodemo = true));
    q.on('pageerror', e => errs.push('ERREUR ' + e.message.slice(0, 240)));
    q.on('console', m => {
      if (m.type() === 'error' && !/ERR_|Failed to load/.test(m.text())) errs.push('console ' + m.text().slice(0, 200));
    });
    await q.goto('file://' + path.resolve(SHOT ? 'construit/test3d-plan.html' : 'construit/test-plan.html'));
    await q.waitForTimeout(SHOT ? 2500 : 900);
    return q;
  };
  // ---- une île neuve : sur le plan
  let p = await ouvre(false);
  let G = (f, a) => p.evaluate(f, a);
  const dit = re => G(r => window.__tt.some(t => new RegExp(r).test(t)), re.source);
  const r0 = await G(() => {
    const g = __g(),
      s = g.save;
    for (const v of document.querySelectorAll('.veil')) v.hidden = true;
    s.hwAll = 1;
    g.terrSetR(g.ILR[0]);
    g.vilDemo(null, true);
    const lst = s.vil.map(B => {
      const q = g.planPlace(B.t, 1);
      return { t: B.t, d: Math.hypot(B.x - q[0], B.z - q[1]), r: Math.abs(B.r - q[2]) };
    });
    return { lst, touche: g.vilTouche(1), geants: s.geants, ri: g.getRI(), pas: lst.length };
  });
  ok(
    'île neuve : Hall, Carrière, Atelier, Mairie, Sanctuaire sur le plan (rapport 0,62)',
    r0.pas === 5 && r0.lst.every(q => q.d < 0.05 && q.r < 0.02),
    r0
  );
  ok('île neuve : rien ne se touche, save.geants = 1 (rien à écarter)', r0.touche === 0 && r0.geants === 1, r0);
  // ---- Évolution +1 de 1 à 6 : on pose les 13 bâtiments à leurs places de l'évolution 1, puis le Hall monte
  const rows = [];
  await G(() => {
    const g = __g(),
      s = g.save;
    s.dev = true;
    for (const k of ['maison', 'armes', 'musee', 'marchand', 'elem', 'mine', 'taverne', 'camp']) {
      const q = g.planPlace(k, 1);
      g.vilPlace(k, q[0], q[1], q[2]);
    }
    s.dev = false;
    for (const B of s.vil) {
      delete B.ch;
      B.l = 1;
    }
  });
  for (let e = 1; e <= 6; e++) {
    const r = await G(e => {
      const g = __g(),
        s = g.save;
      if (e > 1) {
        const H = s.vil.find(B => B.t === 'hall');
        H.l = e;
        g.vilRe(H);
        for (const B of s.vil) if (B.t !== 'hall' && g.CAT[B.t].up) B.l = Math.min(e, g.CAT[B.t].mx || 3); // chaque bâtiment au niveau permis (le plus grand rayon)
        for (const B of s.vil) g.vilRe(B);
        g.lobSync();
      }
      const C = g.getCIT(),
        cit = g.planCit(s.evo),
        dev = s.vil
          .filter(B => g.CAT[B.t].up)
          .map(B => {
            const q = g.planPlace(B.t, e);
            return Math.hypot(B.x - q[0], B.z - q[1]);
          }),
        pr = [],
        bs = s.vil.filter(B => g.CAT[B.t].up);
      let minP = 1e9;
      for (let i = 0; i < bs.length; i++)
        for (let j = i + 1; j < bs.length; j++)
          minP = Math.min(minP, Math.hypot(bs[i].x - bs[j].x, bs[i].z - bs[j].z) - g.rOf(bs[i]) - g.rOf(bs[j]));
      const surCit = bs.filter(B => Math.hypot(B.x - cit.x, B.z - cit.z) < cit.R + g.rOf(B)).map(B => B.t),
        horsIle = bs.filter(B => Math.hypot(B.x, B.z) > g.getRI() - 4 - g.rOf(B) * 0.6).map(B => B.t);
      return {
        e,
        evo: s.evo,
        n: bs.length,
        touche: g.vilTouche(e),
        minP: Math.round(minP * 10) / 10,
        surCit,
        horsIle,
        dev: Math.round(Math.max(...dev) * 100) / 100,
        RI: g.getRI(),
        msg: window.__tt.length
      };
    }, e);
    rows.push(r);
    ok(
      'évolution ' +
        e +
        ' : 13 bâtiments, aucun contact (écart mini ' +
        r.minP +
        ' m), rien sur la Citadelle, tout dans l’île, évo = ' +
        r.evo,
      r.n === 13 && r.evo === e && !r.touche && r.minP >= 5.9 && !r.surCit.length && !r.horsIle.length,
      r
    );
  }
  ok(
    '« Évolution +1 » : les bâtiments sont exactement sur les places du plan de chaque évolution (écart max ' +
      Math.max(...rows.map(r => r.dev)) +
      ' m)',
    rows.every(r => r.dev < 0.1),
    rows.map(r => r.dev)
  );
  // ---- un décor sur le chemin d'un bâtiment qui s'écarte : il rentre dans l'inventaire
  p = await ouvre(false);
  G = (f, a) => p.evaluate(f, a);
  const d1 = await G(() => {
    const g = __g(),
      s = g.save;
    for (const v of document.querySelectorAll('.veil')) v.hidden = true;
    s.hwAll = 1;
    g.terrSetR(g.ILR[0]);
    g.vilDemo(null, true);
    s.dev = true;
    const q = g.planPlace('maison', 1),
      H = s.vil.find(B => B.t === 'hall'),
      M = g.vilPlace('maison', q[0], q[1], q[2]);
    s.dev = false;
    // un décor à 3 m du bord de la Maison (niveau 1), côté extérieur : il est dans son emprise une fois qu'elle s'est écartée
    const u = [(M.x - H.x) / Math.hypot(M.x - H.x, M.z - H.z), (M.z - H.z) / Math.hypot(M.x - H.x, M.z - H.z)],
      R1 = g.rOf(M) + 3.5,
      dx = M.x + u[0] * R1,
      dz = M.z + u[1] * R1,
      w = g.vilWhy('caisses', dx, dz);
    const D = w ? null : g.vilPlace('caisses', dx, dz, 0);
    // un décor loin de tout reste où il est
    const lx = -20,
      lz = -29,
      L = g.vilPlace('lanterne', lx, lz, 0);
    s.gold = 777;
    s.az = 300;
    const az0 = g.matStock('az'),
      or0 = s.gold;
    window.__tt.length = 0;
    const H1 = s.vil.find(B => B.t === 'hall');
    H1.l = 2;
    g.vilRe(H1);
    g.lobSync(); // ilCheck : l'évolution 2, le village s'écarte
    return {
      w,
      D: !!D,
      L: !!L,
      inv: Object.assign({}, g.invObj()),
      evo: s.evo,
      caisses: s.vil.some(B => B.t === 'caisses'),
      lanterne: s.vil.some(B => B.t === 'lanterne'),
      az0,
      or0,
      M: [M.x, M.z]
    };
  });
  await p.waitForTimeout(3200);
  const d2 = await G(() => {
    const g = __g(),
      s = g.save;
    return {
      tt: window.__tt.slice(),
      inv: Object.assign({}, g.invObj()),
      lanterne: s.vil.some(B => B.t === 'lanterne'),
      caisses: s.vil.some(B => B.t === 'caisses'),
      persist: JSON.parse(localStorage.getItem('ile5-save')).inv
    };
  });
  ok('décor sur le chemin : posé avant l’évolution', !d1.w && d1.D && d1.L, d1);
  ok(
    'après l’évolution 2 : les caisses est dans l’inventaire, la lanterne lointaine est restée',
    d2.inv.caisses === 1 && !d2.caisses && d2.lanterne,
    d2
  );
  ok(
    'le message « 1 décor est rentré dans l’inventaire »',
    d2.tt.some(t => /1 décor est rentré dans l.inventaire/.test(t)),
    d2.tt
  );
  ok('l’inventaire est dans la sauvegarde', d2.persist && d2.persist.caisses === 1, d2.persist);
  // l'onglet Inventaire dans l'Atelier des bâtisseurs, à côté de Décors
  const o1 = await G(() => {
    const g = __g(),
      d = g.BATD.atelier(),
      div = document.createElement('div');
    g.atelCorpsInv(div);
    return {
      ids: d.lignes.map(l => l.id),
      nom: d.lignes.find(l => l.id === 'inv').nom,
      titre: d.lignes.find(l => l.id === 'inv').titre,
      html: div.textContent,
      page: !!d.pages.inv
    };
  });
  ok(
    'Atelier : « Inventaire » à côté de Décors, la ligne et la page montrent les caisses',
    o1.ids.indexOf('inv') === o1.ids.indexOf('dec') + 1 &&
      o1.nom === 'Inventaire' &&
      /Caisses/.test(o1.html) &&
      /Gratuit/.test(o1.html) &&
      o1.page,
    o1
  );
  // reposer : gratuit, par la vue du ciel
  const o2 = await G(() => {
    const g = __g(),
      s = g.save,
      or0 = s.gold,
      az0 = g.matStock('az'),
      n0 = s.vil.length;
    g.atelInv('caisses');
    const on = g.CIEL.on,
      kind = g.CIEL.kind;
    // une place libre dans le village : le fantôme y est glissé, ✓
    let q = null;
    for (let R = 30; R < 90 && !q; R += 4)
      for (let a = 0; a < 6.28 && !q; a += 0.4)
        if (!g.vilWhy('caisses', Math.sin(a) * R, -Math.cos(a) * R + 40)) q = [Math.sin(a) * R, -Math.cos(a) * R + 40];
    g.CIEL.x = q[0];
    g.CIEL.z = q[1];
    g.CIEL.why = '';
    g.cielOk();
    return {
      on,
      kind,
      or: s.gold - or0,
      az: g.matStock('az') - az0,
      poses: s.vil.length - n0,
      inv: Object.assign({}, g.invObj()),
      ouvert: g.CIEL.on,
      S: s.vil.find(B => B.t === 'caisses')
    };
  });
  ok(
    'reposer un décor de l’inventaire : vue du ciel, gratuit (or et Alzium inchangés), il sort de l’inventaire',
    o2.on &&
      o2.kind === 'caisses' &&
      o2.or === 0 &&
      o2.az === 0 &&
      o2.poses === 1 &&
      !o2.inv.caisses &&
      !o2.ouvert &&
      o2.S,
    o2
  );
  // ranger au Marteau rend son Alzium comme avant
  const o3 = await G(() => {
    const g = __g(),
      s = g.save,
      az0 = g.matStock('az'),
      S = s.vil.find(B => B.t === 'caisses');
    g.vilTake(S);
    return { az: g.matStock('az') - az0, C: g.CAT.caisses.c };
  });
  ok('ranger au Marteau rend toujours son Alzium', o3.az === o3.C, o3);
  // 5 décors dans l'inventaire (DEV) et le paquet du crew
  const o4 = await G(() => {
    const g = __g();
    for (const k of ['lanterne', 'fleurs', 'arbre', 'caisses', 'fontaine']) g.invAjoute(k);
    const pk = g.invPack(),
      back = g.invLire(pk[0][5]);
    return {
      total: g.invTotal(),
      pk,
      back,
      ok: JSON.stringify(back) === JSON.stringify(g.invObj()),
      vieux: g.invLire('zzz:3,lanterne:2,arbre:x,fleurs:999')
    };
  });
  ok(
    'l’inventaire voyage dans le paquet de l’île (entrée « inv » relue à l’identique) et se relit prudemment',
    o4.ok && o4.vieux.lanterne === 2 && !o4.vieux.zzz && o4.vieux.fleurs === 99,
    o4
  );
  const o5 = await G(() => {
    const g = __g(),
      P = g.islParse(
        {
          e: 2,
          v: [
            ['hall', 0, 0, 0, 1, ''],
            ['inv', 0, 0, 0, 1, 'arbre:2'],
            ['place', 0, -44, 0, 1, '']
          ]
        },
        true
      ),
      Q = g.islParse({ e: 2, v: [['hall', 0, 0, 0, 1, '']] }, true);
    return { n: P.v.length, inv: P.inv, sans: Q.inv };
  });
  ok(
    'islParse : l’entrée « inv » n’est pas un bâtiment ; absente (version d’avant) = indéfinie',
    o5.n === 1 && o5.inv.arbre === 2 && o5.sans === undefined,
    o5
  );
  // ---- une île d'avant : l'ancien village aux anciennes parcelles
  p = await ouvre(true);
  G = (f, a) => p.evaluate(f, a);
  const v0 = await G(() => {
    const g = __g(),
      s = g.save;
    g.terrSetR(g.ILR[2]);
    s.evo = 3;
    for (const B of s.vil.slice()) g.vilDel(B);
    const a = (i, R, off) => ((off + 60 * i) * Math.PI) / 180,
      pl = [
        ['maison', 30, 0],
        ['armes', 30, 1],
        ['taverne', 30, 2],
        ['mine', 30, 3],
        ['marchand', 30, 4],
        ['musee', 30, 5]
      ],
      L = [['hall', 0, 0, 3]];
    pl.forEach(([t, R, i]) => {
      const an = a(i, R, 30);
      L.push([t, Math.sin(an) * R, -Math.cos(an) * R, 3]);
    });
    for (let i = 0; i < 5; i++) {
      const an = ((45 + 30 * i) * Math.PI) / 180;
      L.push([
        ['elem', 'sanct', 'atelier', 'carriere', 'mairie'][i],
        Math.sin(an) * 58,
        -Math.cos(an) * 58,
        i === 1 || i === 4 ? 2 : 3
      ]);
    }
    for (const [t, x, z, l] of L)
      s.vil.push({ t, x: Math.round(x * 100) / 100, z: Math.round(z * 100) / 100, r: 0, l });
    // des décors tout autour du Hall (l'ancienne avenue, les fontaines) et d'autres bien plus loin
    const dec = [
      ['lanterne', 3.6, -17],
      ['lanterne', -3.6, -23],
      ['caisses', 7, -15.5],
      ['fontaine', -15.5, 9.5],
      ['astre', 15.5, 9.5],
      ['fleurs', 5, -20],
      ['arbre', 150, 40],
      ['arbre', -150, 60],
      ['pin', 120, -90]
    ];
    for (const [t, x, z] of dec) s.vil.push({ t, x, z, r: 0, c: 10, az: 5 });
    s.vil.find(B => B.t === 'mine').ch = { l: 4, d: Date.now() - 1000, f: Date.now() + 3600000 };
    for (const B of s.vil) g.vilAdd(B);
    delete s.geants;
    const avant = s.vil.map(B => B.t + ':' + (B.l || 0)).sort(),
      nb = s.vil.length,
      touchAvant = g.vilTouche(3);
    const msg = g.vilGeants();
    return {
      msg,
      touchAvant,
      touche: g.vilTouche(3),
      geants: s.geants,
      nbBat: s.vil.filter(B => g.CAT[B.t].up).length,
      nbDec: s.vil.filter(B => !g.CAT[B.t].up).length,
      inv: g.invTotal(),
      total: s.vil.length + g.invTotal(),
      nb,
      niv:
        s.vil
          .filter(B => g.CAT[B.t].up)
          .map(B => B.t + ':' + (B.l || 0))
          .sort()
          .join() === avant.filter(x => !/^(lanterne|caisses|fontaine|astre|fleurs|arbre|pin):/.test(x)).join(),
      ch: s.vil.find(B => B.t === 'mine').ch && s.vil.find(B => B.t === 'mine').ch.l,
      loin: s.vil.filter(B => ['arbre', 'pin'].includes(B.t)).length,
      hall: [s.vil.find(B => B.t === 'hall').x, s.vil.find(B => B.t === 'hall').z],
      H: g.planPlace('hall', 3)
    };
  });
  ok(
    'île d’avant : plus aucun contact après l’écart (' + v0.touchAvant + ' avant, ' + v0.touche + ' après)',
    v0.touchAvant > 0 && v0.touche === 0,
    v0
  );
  ok('île d’avant : niveaux et chantier gardés, aucun bâtiment perdu', v0.niv && v0.ch === 4 && v0.nbBat === 12, v0);
  ok(
    'île d’avant : rien de perdu (décors posés + inventaire = les 9 d’avant), les lointains restent, les gênants sont rentrés',
    v0.nbDec + v0.inv === 9 && v0.loin === 3 && v0.inv >= 4,
    v0
  );
  ok(
    'île d’avant : le message « Ton île a grandi : … » et une seule fois',
    /^Ton île a grandi/.test(v0.msg) && /décors? .*rentré/.test(v0.msg) && v0.geants === 1,
    v0
  );
  ok(
    'île d’avant : le Hall prend sa place du plan (perron à 20 m de la porte de la Citadelle)',
    Math.abs(v0.hall[1] - v0.H[1]) < 0.01 && Math.abs(v0.hall[0]) < 0.01,
    v0
  );
  const v1 = await G(() => {
    const g = __g();
    return { de_nouveau: g.vilGeants(), nb: g.save.vil.length };
  });
  ok('île d’avant : pas une deuxième fois', v1.de_nouveau === '', v1);
  // la vraie ouverture : une sauvegarde d'avant (sans save.geants) relue au chargement
  await G(() => {
    const g = __g(),
      s = g.save;
    delete s.geants;
    for (const B of s.vil.filter(B => g.CAT[B.t].up)) {
      /* positions déjà écartées : le chargement ne doit pas toucher à ce qui ne se touche pas */
    }
    g.persist();
  });
  const sv = await G(() => localStorage.getItem('ile5-save'));
  const p2 = await ctx.newPage();
  p2.on('pageerror', e => errs.push('ERREUR ' + e.message.slice(0, 240)));
  await p2.addInitScript(() => {
    window.__autoPanel = false;
    window.__nohv = true;
    window.__noguide = true;
    window.__tt = [];
  });
  await p2.goto('file://' + path.resolve('construit/test-plan.html'));
  // (géants) la page est plus lourde : on attend qu'elle ait relu la sauvegarde, pas un temps fixe
  await p2
    .waitForFunction(() => typeof __g === 'function' && __g().save && __g().save.vil.length > 6, null, {
      timeout: 20000
    })
    .catch(() => {});
  await p2.waitForTimeout(600);
  const v2 = await p2.evaluate(() => {
    const g = __g(),
      s = g.save;
    return { geants: s.geants, touche: g.vilTouche(s.evo), bat: s.vil.filter(B => g.CAT[B.t].up).length };
  });
  ok(
    'ouverture d’une sauvegarde sans save.geants : relue, rien de cassé, save.geants = 1',
    v2.geants === 1 && v2.touche === 0 && v2.bat >= 12,
    v2
  );
  await p2.close();
  // ---- amélioration refusée faute de place (qualité : avec l'Arsenal ; depuis le crew céleste, la Maison suit l'évolution et ne s'améliore plus seule)
  p = await ouvre(false);
  G = (f, a) => p.evaluate(f, a);
  const u0 = await G(() => {
    const g = __g(),
      s = g.save;
    for (const v of document.querySelectorAll('.veil')) v.hidden = true;
    s.hwAll = 1;
    g.terrSetR(g.ILR[0]);
    g.vilDemo(null, true);
    s.dev = true;
    const q = g.planPlace('armes', 1);
    const M = g.vilPlace('armes', q[0], q[1], q[2]);
    s.dev = false;
    s.gold = 1e6;
    s.az = 1e6;
    s.mb = 1e6;
    const H = s.vil.find(B => B.t === 'hall');
    H.l = 2;
    g.vilRe(H);
    for (const B of s.vil) if (B !== H && g.CAT[B.t].up) B.l = 1;
    M.l = 1;
    g.lobSync();
    const cit = g.planCit(s.evo),
      E1 = g.upEtat(M);
    // l'Arsenal au bord de la Citadelle : même après tous les reculs, le niveau 2 y toucherait
    const dir = [Math.cos(0.3), Math.sin(0.3)];
    M.x = cit.x + dir[0] * (cit.R + g.rOf(M) + 1.5);
    M.z = cit.z + dir[1] * (cit.R + g.rOf(M) + 1.5) + 0;
    const E2 = g.upEtat(M);
    // en bordure de l'île
    const M2 = g.upEtat(M);
    // le mode dev ne refuse rien
    s.dev = true;
    const E3 = g.upEtat(M);
    s.dev = false;
    return { why1: E1.why, why2: E2.why, why3: E3.why, or: s.gold };
  });
  ok('amélioration possible quand il y a la place', u0.why1 === '', u0);
  ok(
    'amélioration refusée faute de place : « Pas la place pour l’agrandir : … » (avant de payer)',
    /^Pas la place pour l.agrandir : /.test(u0.why2),
    u0
  );
  ok('mode dev : jamais refusée', u0.why3 === '', u0);
  const u1 = await G(() => {
    const g = __g(),
      s = g.save,
      M = s.vil.find(B => B.t === 'armes'),
      or0 = s.gold,
      az0 = g.matStock('az');
    g.upFaire(M);
    return { or: s.gold - or0, az: g.matStock('az') - az0, ch: !!M.ch };
  });
  ok('refusée : rien n’est payé, aucun chantier', u1.or === 0 && u1.az === 0 && !u1.ch, u1);
  // ---- un bâtiment agrandi qui touche son voisin : il reste, le voisin recule juste ce qu'il faut
  const u2 = await G(() => {
    const g = __g(),
      s = g.save,
      M = s.vil.find(B => B.t === 'armes');
    M.x = -60.8;
    M.z = -9.1;
    M.l = 1;
    g.vilRe(M);
    s.dev = true;
    const K = g.vilPlace('marchand', M.x - (g.rOf(M) + 19 + 0.5), M.z, 1.57);
    s.dev = false;
    const avant = { M: [M.x, M.z], K: [K.x, K.z], touche: g.vilTouche(s.evo, 0.3) };
    s.dev = true;
    g.chanLancer(M, 2); // dev : chantier de 0 s, chanFin tout de suite
    s.dev = false;
    return {
      avant,
      niv: g.lvOf(M),
      M: [M.x, M.z],
      K: [K.x, K.z],
      touche: g.vilTouche(s.evo, 0.3),
      ecart: Math.hypot(K.x - M.x, K.z - M.z) - g.rOf(M) - g.rOf(K)
    };
  });
  ok(
    'un bâtiment agrandi qui touche son voisin reste en place, le voisin recule juste ce qu’il faut (écart ' +
      Math.round(u2.ecart * 10) / 10 +
      ' m)',
    u2.niv === 2 &&
      u2.M[0] === u2.avant.M[0] &&
      u2.M[1] === u2.avant.M[1] &&
      u2.touche === 0 &&
      u2.ecart < 1 &&
      u2.K[0] < u2.avant.K[0],
    u2
  );
  // ---- île de crew : seuls le chef et les adjoints écrivent la place des bâtiments ; un membre (ou un visiteur) ne touche à rien
  const cw = await G(() => {
    const g = __g(),
      s = g.save,
      M = s.vil.find(B => B.t === 'maison'),
      pos = () => s.vil.map(B => B.x + ',' + B.z).join('|'),
      out = {};
    const V = g.VISIT,
      C = g.CREW,
      v0 = V.on,
      c0 = C.on,
      r0 = C.role;
    V.on = true;
    C.on = true;
    C.role = 'membre';
    let p0 = pos();
    out.membre = { n: g.vilEcarte(1, 2).n, pareil: pos() === p0 };
    C.role = 'adjoint';
    p0 = pos();
    g.vilEcarte(1, 2);
    out.adjoint = { bouge: pos() !== p0 };
    V.on = v0;
    C.on = c0;
    C.role = r0;
    return out;
  });
  ok(
    'île de crew : un membre ne déplace rien, un adjoint écarte le village (et l’inventaire de l’île voyage dans son paquet)',
    cw.membre.n === 0 && cw.membre.pareil && cw.adjoint.bouge,
    cw
  );
  // ---- DEV : les quatre boutons
  const dv = await G(() => {
    const g = __g(),
      s = g.save;
    s.dev = true;
    g.ldevDraw();
    // (V25.5) le menu est en onglets : on les ouvre un par un
    const ONG = ['fav', 'va', 'av', 'co', 'hi', 'te', 'tq'],
      onglet = o => (
        (s.devOng = o),
        g.ldevDraw(),
        [...document.querySelectorAll('#lDevP [data-a]')].map(b => b.dataset.a)
      ),
      bs = ONG.flatMap(onglet);
    const clic = a => (
      onglet(ONG.find(o => onglet(o).includes(a))),
      document.querySelector('#lDevP [data-a="' + a + '"]').click()
    );
    clic('demoniv');
    const niv = {
      evo: s.evo,
      bat: s.vil
        .filter(B => g.CAT[B.t].up)
        .map(B => B.t + ':' + g.lvOf(B))
        .join(),
      touche: g.vilTouche(s.evo)
    };
    clic('inv5');
    const inv = g.invTotal();
    clic('evo');
    const e2 = { evo: s.evo, hall: g.lvOf(s.vil.find(B => B.t === 'hall')), touche: g.vilTouche(s.evo) };
    clic('btout');
    const t2 = { touche: g.vilTouche(s.evo), niv: s.vil.filter(B => g.CAT[B.t].up).every(B => g.lvOf(B) <= e2.hall) };
    s.dev = false;
    return { bs, niv, inv, e2, t2 };
  });
  ok(
    'DEV : les boutons Évolution +1, Tous les bâtiments +1 niveau, Village d’exemple au niveau de l’île, 5 décors dans l’inventaire',
    ['evo', 'btout', 'demoniv', 'inv5'].every(a => dv.bs.includes(a)),
    dv.bs
  );
  ok(
    'DEV : « Village d’exemple au niveau de l’île » (chacun au niveau de l’évolution, sans ceux d’une évolution plus haute), rien ne se touche',
    dv.niv.touche === 0 && new RegExp('hall:' + dv.niv.evo).test(dv.niv.bat) && !/taverne/.test(dv.niv.bat),
    dv.niv
  );
  ok(
    'DEV : « 5 décors dans l’inventaire », « Évolution +1 » (le Hall monte, l’île avec), « Tous les bâtiments +1 niveau » sans dépasser le Hall',
    dv.inv >= 5 &&
      dv.e2.evo === dv.niv.evo + 1 &&
      dv.e2.hall === dv.niv.evo + 1 &&
      dv.e2.touche === 0 &&
      dv.t2.touche === 0 &&
      dv.t2.niv,
    dv
  );
  if (SHOT) {
    await G(() => {
      const g = __g();
      g.save.dev = false;
      g.batOuvrir('atelier', 'inv', { B: g.save.vil.find(B => B.t === 'atelier') });
    });
    await p.waitForTimeout(900);
    await p.screenshot({ path: 'shots/geants-inventaire.png' });
  }
  console.log(errs.length ? errs.join('\n') : 'aucune erreur de page');
  console.log(
    bad || errs.length
      ? 'plan : ' + bad + ' raté(s), ' + errs.length + ' erreur(s) sur ' + n
      : 'plan : ' + n + ' vérifications OK'
  );
  await b.close();
  process.exit(bad || errs.length ? 1 : 0);
})();
