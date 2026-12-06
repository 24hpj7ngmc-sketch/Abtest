// test du panneau commun des bâtiments (lobby/batpanneau.js) : chaque bâtiment ouvre #batV, « Améliorer » est la dernière ligne, la page Améliorer (deux cartes, la condition, le bouton doré grisé avec sa raison),
// un achat en 1 toucher change l'or et reste sur l'accueil, un étal et une arme exposée ouvrent la bonne page, ✕ ferme, tout tient sans défiler en 844 × 390 et 667 × 375 ; captures shots/bat-<clé>.png et shots/bat-amel.png.
//   usage : ./mktest.sh puis node tests/runbatiments.js (≈ 40 s)
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch();
  const errs = [];
  let bad = 0;
  const ok = (n, c, d) => {
    if (!c) bad++;
    console.log((c ? 'ok  ' : 'RATÉ ') + n + (c || d === undefined ? '' : ' · ' + JSON.stringify(d)));
  };
  const mk = async (W, H) => {
    const ctx = await b.newContext({ viewport: { width: W, height: H }, hasTouch: true, isMobile: true });
    const p = await ctx.newPage();
    p.on('pageerror', e => errs.push('ERREUR ' + e.message.slice(0, 220)));
    await p.addInitScript(() => {
      if (!localStorage.getItem('ile5-save'))
        localStorage.setItem('ile5-save', '{"shards":300,"lv":{},"hwAll":1,"elAll":1}');
      window.__autoPanel = false;
      window.__nodemo = true;
      window.__nohv = true;
    });
    await p.goto('file://' + path.resolve('construit/test.html'));
    await p.waitForTimeout(800);
    await p.evaluate(() => {
      const g = __g();
      g.vilDemo();
      for (const v of document.querySelectorAll('.veil')) v.hidden = true;
      g.save.gold = 5000;
      g.save.boost = 0;
      g.save.q = [
        { k: 'kills', n: 80, g: 80, p: 80 },
        { k: 'boss', n: 2, g: 90, p: 0 },
        { k: 'waves', n: 12, g: 80, p: 0 }
      ];
    });
    return p;
  };
  const p = await mk(844, 390);
  const G = (f, a) => p.evaluate(f, a),
    W = ms => p.waitForTimeout(ms),
    tap = async (s, w) => {
      await p.locator(s).first().tap();
      await W(w === undefined ? 330 : w);
    },
    ouvre = (k, page, o) =>
      G(
        ([k, page, o]) => {
          for (const v of document.querySelectorAll('.veil')) v.hidden = true;
          __g().batOuvrir(k, page, o);
        },
        [k, page, o]
      ),
    lignes = () => G(() => [...document.querySelectorAll('#batV .pm-lignes .pm-l')].map(l => l.dataset.p)),
    tient = () =>
      G(() => {
        const c = document.querySelector('#batV .pm-carte:not(.pm-sort)'),
          r = c.getBoundingClientRect();
        return {
          sh: c.scrollHeight,
          ch: c.clientHeight,
          top: r.top,
          bot: r.bottom,
          H: innerHeight,
          l: r.left,
          r: r.right,
          W: innerWidth,
          corps: c.querySelector('.pm-corps') || { scrollHeight: 0, clientHeight: 0 }
        };
      });
  const KS = ['hall', 'armes', 'elem', 'marchand', 'taverne', 'musee', 'mine', 'maison'];
  const NOMS = {
    hall: 'Hall des héros',
    armes: 'Arsenal',
    elem: 'Hall des éléments',
    marchand: 'Marchand',
    taverne: 'Taverne',
    musee: 'Musée',
    mine: 'Mine d’étoiles',
    maison: 'Palais' // (crew céleste) la Maison est devenue le palais du crew
  };
  // ---------- chaque bâtiment : le panneau, son nom, son niveau, l'or, Améliorer en dernier, ✕ ferme
  for (const k of KS) {
    await ouvre(k, '');
    await W(300);
    const r = await G(() => {
      const e = document.getElementById('batV');
      return {
        vu: !e.hidden,
        pm: e.classList.contains('pm'),
        t: e.querySelector('.pm-titre').textContent,
        niv: e.querySelector('.pm-niv').textContent,
        mon: [...e.querySelectorAll('.pm-mon')].map(m => m.textContent),
        jouer: !!e.querySelector('.pm-jouer'),
        x: !!e.querySelector('#batX')
      };
    });
    const L = await lignes();
    ok(
      k + ' : panneau, nom, niveau, or, pas de JOUER',
      r.vu && r.pm && r.t === NOMS[k] && /^niv\. \d$/.test(r.niv) && /or$/.test(r.mon[0]) && !r.jouer && r.x,
      r
    );
    ok(k + ' : « Améliorer » en dernière ligne', L.length >= 2 && L[L.length - 1] === 'amel', L);
    await p.screenshot({ path: 'shots/bat-' + k + '.png' });
    await tap('#batX');
    ok(k + ' : ✕ ferme', await G(() => document.getElementById('batV').hidden));
  }
  // ---------- lignes réelles de chaque bâtiment
  const att = {
    hall: 'heros,arbre,elem,amel',
    armes: 'armes,arbre,elem,aff,amel',
    elem: 'heros,armes,maitrise,amel',
    marchand: 'boost,eclats,amel',
    taverne: 'defis,amel',
    musee: 'artefacts,etoiles,amel',
    mine: 'recolte,amel',
    maison: 'chez,amel'
  };
  for (const k of KS) {
    await ouvre(k, '');
    ok(k + ' : les lignes', (await lignes()).join() === att[k], await lignes());
  }
  // ---------- la page Améliorer
  await G(() => {
    const g = __g();
    g.save.dev = false;
  });
  await ouvre('marchand', '');
  await tap('#batV .pm-l[data-p=amel]');
  let r = await G(() => {
    const e = document.getElementById('batV');
    return {
      pg: e.querySelector('.pm-carte').dataset.pm,
      titre: e.querySelector('.pm-titre').textContent,
      cartes: e.querySelectorAll('.bp-carte').length,
      apres: !!e.querySelector('.bp-carte.apres'),
      cond: (e.querySelector('.bp-cond') || {}).textContent,
      act: (e.querySelector('[data-a=action]') || {}).textContent,
      off: (e.querySelector('[data-a=action]') || {}).disabled
    };
  });
  ok(
    'page Améliorer : deux cartes Maintenant / Après, la condition, le bouton doré',
    r.pg === 'amel' &&
      /Améliorer le Marchand/.test(r.titre) &&
      r.cartes === 2 &&
      r.apres &&
      /Hall/.test(r.cond || '') &&
      /AMÉLIORER/.test(r.act),
    r
  );
  await p.screenshot({ path: 'shots/bat-amel.png' });
  // condition non remplie : Marchand au niveau du Hall, bouton grisé avec la raison
  await G(() => {
    const g = __g();
    const B = g.save.vil.find(B => B.t === 'marchand'),
      H = g.save.vil.find(B => B.t === 'hall');
    H.l = 1;
    B.l = 1;
    g.lobSync();
  });
  await W(200);
  r = await G(() => {
    const a = document.querySelector('#batV [data-a=action]');
    return { off: a.disabled, t: a.textContent, c: document.querySelector('#batV .bp-cond').className };
  });
  ok('condition non remplie : bouton grisé avec la raison', r.off && /Hall des héros/.test(r.t) && /no/.test(r.c), r);
  // condition remplie, or suffisant : l'achat paie, monte d'un niveau et reste sur la page
  await G(() => {
    const g = __g();
    g.save.vil.find(B => B.t === 'hall').l = 3;
    g.save.vil.find(B => B.t === 'marchand').l = 1;
    g.save.gold = 5000;
    g.save.az = g.save.mb = 5000; // (ressources) améliorer coûte aussi de l'Alzium et du Marbrufle
    g.lobSync();
  });
  await W(200);
  const o0 = await G(() => __g().save.gold);
  await tap('#batV [data-a=action]');
  r = await G(() => ({
    or: __g().save.gold,
    az: __g().save.az,
    l: __g().save.vil.find(B => B.t === 'marchand').l,
    ch: (__g().save.vil.find(B => B.t === 'marchand').ch || {}).l,
    pg: document.querySelector('#batV .pm-carte').dataset.pm
  }));
  // (ressources) améliorer lance un chantier : les trois prix sont payés, le niveau monte à la fin du chantier (tests/runchantiers.js)
  ok(
    'Améliorer paie (400 or, 60 Alzium) et lance le chantier du Marchand, la page reste',
    o0 - r.or === 400 && r.az === 5000 - 60 && r.l === 1 && r.ch === 2 && r.pg === 'amel',
    r
  );
  await G(() => {
    __g().save.vil.find(B => B.t === 'marchand').l = 2;
    delete __g().save.vil.find(B => B.t === 'marchand').ch;
    __g().save.gold = 10;
    __g().lobSync();
  });
  await W(200);
  r = await G(() => {
    const a = document.querySelector('#batV [data-a=action]');
    return { off: a.disabled, t: a.textContent };
  });
  ok('pas assez d’or : grisé, « Il te manque … or »', r.off && /manque/.test(r.t), r);
  // ---------- achat en 1 toucher sur le prix doré, on reste sur l'accueil
  await G(() => {
    const g = __g();
    g.save.gold = 1000;
    g.save.boost = 0;
  });
  await ouvre('marchand', '');
  await tap('#batV .pm-l[data-p=boost] [data-a=prix]');
  r = await G(() => ({
    or: __g().save.gold,
    boost: __g().save.boost,
    pg: document.querySelector('#batV .pm-carte').dataset.pm,
    p: document.querySelector('#batV .pm-l[data-p=boost] [data-a=prix]').textContent
  }));
  ok(
    'un toucher sur le prix : la bourse est achetée, l’or baisse, on reste sur l’accueil',
    r.boost === 1 && r.or < 1000 && r.pg === 'accueil' && /Prête/.test(r.p),
    r
  );
  const o1 = await G(() => __g().save.gold);
  await tap('#batV .pm-l[data-p=eclats] [data-a=prix]');
  r = await G(() => ({ or: __g().save.gold, pg: document.querySelector('#batV .pm-carte').dataset.pm }));
  ok('éclats : un toucher, +100 éclats payés', r.or < o1 && r.pg === 'accueil', r);
  // ---------- un étal ouvre l'accueil du marchand, sa ligne brille
  await G(() => {
    const g = __g();
    for (const v of document.querySelectorAll('.veil')) v.hidden = true;
    g.shopOpen('boost');
  });
  r = await G(() => ({ k: __g().BATO.k, hl: [...document.querySelectorAll('#batV .pm-l.hl')].map(l => l.dataset.p) }));
  ok('un étal ouvre le marchand, sa ligne brille', r.k === 'marchand' && r.hl.join() === 'boost', r);
  // ---------- une arme exposée ouvre la page Armes sur elle
  await G(() => {
    for (const v of document.querySelectorAll('.veil')) v.hidden = true;
    __g().armesVoir('sniper');
  });
  await W(300);
  r = await G(() => ({
    k: __g().BATO.k,
    sel: __g().BATO.sel,
    pg: document.querySelector('#batV .pm-carte').dataset.pm
  }));
  ok('une arme exposée ouvre la page Armes avec elle', r.k === 'armes' && r.sel === 'sniper' && r.pg === 'armes', r);
  await p.screenshot({ path: 'shots/bat-armes-page.png' });
  // un héros du Hall : sa page
  await G(() => {
    for (const v of document.querySelectorAll('.veil')) v.hidden = true;
    __g().hallOpen('terre');
  });
  await W(300);
  r = await G(() => ({ sel: __g().BATO.sel, pg: document.querySelector('#batV .pm-carte').dataset.pm }));
  ok('un héros du Hall ouvre sa page', r.sel === 'terre' && r.pg === 'heros', r);
  // les pages simples
  const pages = [
    ['hall', 'elem'],
    ['armes', 'elem'],
    ['elem', 'maitrise'],
    ['taverne', 'defis'],
    ['musee', 'artefacts'],
    ['musee', 'etoiles'],
    ['maison', 'chez'],
    ['elem', 'heros'],
    ['elem', 'armes'],
    ['hall', 'heros'],
    ['armes', 'armes']
  ];
  for (const [k, pg] of pages) {
    await ouvre(k, pg);
    await W(300);
    const t = await G(() => {
      const c = document.querySelector('#batV .pm-carte');
      return {
        pg: c.dataset.pm,
        n: c.querySelector('.pm-corps').children.length,
        ret: !!c.querySelector('[data-a=retour]')
      };
    });
    ok('page ' + k + '/' + pg + ' ouverte, avec « ‹ Retour »', t.pg === pg && t.n > 0 && t.ret, t);
    await p.screenshot({ path: 'shots/bat-p-' + k + '-' + pg + '.png' });
  }
  // la page Maîtrise : un toucher sur le prix
  await G(() => {
    const g = __g();
    g.save.gold = 3000;
    g.save.ma = {};
  });
  await ouvre('elem', 'maitrise');
  const m0 = await G(() => ({ or: __g().save.gold, l: __g().maL('feu') }));
  await tap('#batV button[data-e=feu]');
  r = await G(() => ({ or: __g().save.gold, l: __g().maL('feu') }));
  ok('maîtrise : un toucher achète le niveau', r.l === m0.l + 1 && r.or < m0.or, r);
  // défi réclamé et chez-toi
  await G(() => {
    const g = __g();
    g.qFill();
    g.save.q[0].p = g.save.q[0].n;
  });
  await ouvre('taverne', 'defis');
  const q0 = await G(() => __g().save.gold);
  await tap('#batV button[data-i="0"]');
  ok('un défi réussi se réclame', (await G(() => __g().save.gold)) > q0);
  // tenir dans l'écran, sans défiler, à 844 × 390 puis 667 × 375
  const tousTiennent = async (W2, H2) => {
    const q = await mk(W2, H2);
    const cas = [];
    for (const k of KS) cas.push([k, ''], [k, 'amel']);
    cas.push(
      ['hall', 'heros'],
      ['hall', 'elem'],
      ['armes', 'armes'],
      ['armes', 'elem'],
      ['elem', 'heros'],
      ['elem', 'armes'],
      ['elem', 'maitrise'],
      ['taverne', 'defis'],
      ['musee', 'artefacts'],
      ['musee', 'etoiles'],
      ['maison', 'chez']
    );
    let mal = [];
    for (const [k, pg] of cas) {
      const t = await q.evaluate(
        ([k, pg]) => {
          for (const v of document.querySelectorAll('.veil')) v.hidden = true;
          __g().batOuvrir(k, pg);
          const c = document.querySelector('#batV .pm-carte'),
            r = c.getBoundingClientRect(),
            co = c.querySelector('.pm-corps');
          return {
            sh: c.scrollHeight - c.clientHeight,
            cs: co ? co.scrollHeight - co.clientHeight : 0,
            top: r.top,
            bot: innerHeight - r.bottom,
            l: r.left,
            r: innerWidth - r.right
          };
        },
        [k, pg]
      );
      if (t.sh > 1 || t.cs > 1 || t.top < 0 || t.bot < 0 || t.l < 0 || t.r < 0) mal.push([k, pg, t]);
    }
    ok('tout tient sans défiler en ' + W2 + ' × ' + H2, !mal.length, mal);
    await q.close();
  };
  await tousTiennent(844, 390);
  await tousTiennent(667, 375);
  ok('aucune erreur de page', !errs.length, errs);
  await b.close();
  console.log(bad ? 'RATÉ : ' + bad : 'tout est bon');
  process.exit(bad ? 1 : 0);
})();
