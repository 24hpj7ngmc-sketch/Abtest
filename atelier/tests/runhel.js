// test de l'élément choisi du héros (V12.9) : Braise en Eau au Hall (avatar, portrait, prédilection, portails), vieille sauvegarde, vu par un autre joueur.   usage : node tests/runhel.js   (≈ 25 s)
const { chromium } = require('playwright');
const path = require('path');
const broker = require('./mqbroker.js');
const { installeFiches } = require('./fichesshim.js');
(async () => {
  const PORT = 19340 + Math.floor(Math.random() * 100),
    B = await broker.start(PORT),
    b = await chromium.launch();
  const errs = [];
  let bad = 0;
  const ok = (n, c, d) => {
    if (!c) bad++;
    console.log((c ? 'ok  ' : 'RATÉ ') + n + (c || d === undefined ? '' : ' — ' + JSON.stringify(d)));
  };
  const mk = async (name, old) => {
    const ctx = await b.newContext({ viewport: { width: 966, height: 366 }, hasTouch: true, isMobile: true }); // le cadre de Dernier Toit charge three.js depuis internet, qu'on n'a pas ici : on lui sert three-lite, comme au lobby
    await ctx.route(/three\.min\.js/, r =>
      r.fulfill({ contentType: 'text/javascript', body: require('fs').readFileSync('gfx/three-lite.js', 'utf8') })
    );
    const p = await ctx.newPage();
    p.on('pageerror', e =>
      errs.push(name + ' ERREUR ' + e.message.slice(0, 300) + ' ' + String(e.stack).split('\n').slice(1, 4).join('|'))
    );
    p.on('console', m => {
      if (m.type() === 'error' && !/ERR_|Failed to load/.test(m.text()))
        errs.push(name + ' console ' + m.text().slice(0, 300));
    });
    await p.addInitScript(
      ([port, old]) => {
        window.__mq = ['ws://127.0.0.1:' + port + '/mqtt', 'ws://127.0.0.1:1/mqtt'];
        window.__nohv = true;
        window.__autoPanel = false;
        if (old && !localStorage.getItem('ile5-save'))
          localStorage.setItem('ile5-save', JSON.stringify({ last: 'feu', weap: 'pistolet' }));
        // V14.0 : une page neuve a tous les éléments ouverts (comme une sauvegarde d'avant le Hall des éléments)
        else if (!localStorage.getItem('ile5-save'))
          localStorage.setItem('ile5-save', '{"shards":300,"lv":{},"elAll":1}');
      },
      [PORT, old]
    );
    await p.goto('file://' + path.resolve('construit/test.html'));
    await p.waitForTimeout(1800);
    return p;
  };
  const G = (p, f, a) => p.evaluate(f, a),
    tap = async (p, s) => {
      await p
        .locator(s)
        .first()
        .evaluate(el => el.click());
      await p.waitForTimeout(150);
    };
  // ancienne sauvegarde (sans champ hel) : V16.2, tout est neutre
  const O = await mk('O', 1);
  let r = await G(O, () => {
    const g = __g();
    return { hel: JSON.stringify(g.save.hel), e: g.elH('feu'), w: g.wEl('pistolet', 'feu'), t: g.getHero() };
  });
  ok(
    "vieille sauvegarde : le champ est créé vide, Braise est neutre (V16.2), l'arme aussi",
    r.hel === '{}' && r.e === 'neutre' && r.w === 'neutre' && r.t === 'feu',
    r
  );
  await O.context().close();
  // le Hall : la fiche du héros et le Hall des éléments (lobby/fiches.js, ouverts par la page d'essai de tests/fichesshim.js)
  const A = await mk('A');
  await installeFiches(A);
  const ouvre = (k, page, sel) => G(A, a => window.__ouvre(...a), [k, page, sel]);
  await G(A, () => {
    const g = __g();
    g.save.wel = {};
    g.setWeap('pistolet');
  });
  await ouvre('elem', 'heros', 'feu');
  await A.waitForTimeout(400);
  r = await G(A, () =>
    [...document.querySelectorAll('#batV .fi-ch')]
      .map(b => b.textContent.replace(/ · \d+ or/, '') + (b.classList.contains('on') ? '*' : ''))
      .join(' ')
  );
  ok(
    'au Hall des éléments, Braise a sa rangée d’éléments : Neutre coché, les six éléments pas encore achetés (en pointillés)',
    /^Éléments de Feu|ÉLÉMENTS/i.test(await G(A, () => document.querySelector('#batV .fi-els h3').textContent)) &&
      r === 'Neutre ✓* Eau Feu Nature Vent Terre Élec' &&
      (await G(A, () => document.querySelectorAll('#batV .fi-ch.lock').length)) === 6,
    r
  );
  const before = await G(A, () => {
    return { p: document.querySelector('#batV .fi-it[data-fi=feu] img').src.length };
  });
  await G(A, () => {
    const g = __g();
    g.save.gold = 1000;
    g.elBuyH('feu', 'eau'); // V16.2 : l'Eau s'achète d'abord pour Braise (Hall des éléments)
  });
  // acheté = porté : la fiche du héros le montre en Eau
  await ouvre('hall', 'heros', 'feu');
  await A.waitForTimeout(600);
  r = await G(A, () => {
    const g = __g(),
      H = document.querySelector('#batV .fi-it[data-fi=feu]');
    return {
      s: JSON.parse(localStorage.getItem('ile5-save')).hel,
      c: H.style.getPropertyValue('--c'),
      pic: H.querySelector('img').src.length,
      chip: document.querySelector('#batV .fi-chip').textContent,
      role: document.querySelector('#batV .fi-role').textContent,
      quoi: g.VITRINE.diag().quoi,
      eau: g.EL.eau.c,
      hero: g.getHero()
    };
  });
  // le lobby est figé tant que la vitrine est ouverte : on la ferme, le Hall refait l'avatar à l'image suivante
  await G(A, () => {
    document.getElementById('batV').hidden = true;
    __g().VITRINE.fermer();
  });
  await A.waitForTimeout(900);
  Object.assign(
    r,
    await G(A, () => {
      const g = __g(),
        av = g.getHallV().userData.heroes.find(h => h.el === 'feu');
      const mean = o => {
        const c = [0, 0, 0];
        let n = 0;
        o.traverse(m => {
          const a = m.geometry && m.geometry.attributes && m.geometry.attributes.color;
          if (a)
            for (let i = 0; i < a.count; i++) {
              c[0] += a.getX(i);
              c[1] += a.getY(i);
              c[2] += a.getZ(i);
              n++;
            }
        });
        return c.map(v => (n ? v / n : 0));
      };
      return { col: mean(av.av), ee: av.ee, mdl: av.av.userData.prep.id };
    })
  );
  ok(
    'acheter puis porter Eau pour Braise : gardé dans la sauvegarde, couleur de la fiche et puce « Eau › », la vitrine la montre en Eau',
    r.s &&
      r.s.feu === 'eau' &&
      r.c.trim() === r.eau &&
      /^Eau/.test(r.chip) &&
      /^Mage · niveau/.test(r.role) &&
      r.quoi &&
      r.quoi.heros === 'feu' &&
      r.quoi.el === 'eau',
    r
  );
  ok(
    'le portrait de la liste est celui de Braise en Eau (pas celui de Braise neutre)',
    r.pic > 2000 && r.pic !== before.p
  );
  const rouge = r.col[0] > r.col[2];
  ok(
    "l'avatar du Hall est Braise (modèle propre, clé feu|eau) et il est bleu : plus de bleu que de rouge (" +
      r.col.map(v => v.toFixed(2)) +
      ')',
    r.ee === 'eau' && /\|feu\|eau$/.test(r.mdl) && !rouge,
    r
  );
  // V16.2 : l'arme ne prend plus l'élément du héros (neutre tant qu'on n'en a pas acheté pour elle) ; ★ sur Eau dans la salle d'armes une fois achetée
  r = await G(A, () => {
    const g = __g();
    return { w: g.wEl('pistolet'), w2: g.wEl('assaut', 'feu') };
  });
  ok(
    "l'arme sans choix reste neutre (elle ne prend plus l'élément du héros)",
    r.w === 'neutre' && r.w2 === 'neutre',
    r
  );
  await G(A, () => {
    const g = __g();
    g.elBuyW('pistolet', 'eau');
    g.elBuyW('pistolet', 'feu');
    g.setWEl('pistolet', 'eau');
  });
  await G(A, () => {
    for (const v of document.querySelectorAll('.veil')) v.hidden = true;
    __g().lobSync();
    __g().portailOpen('ile', 'armes');
  });
  r = await G(A, () =>
    [...document.querySelectorAll('#start .pm-puce')]
      .map(b => b.textContent + (b.classList.contains('on') ? '*' : ''))
      .join(' ')
  );
  ok(
    "au portail de l'île : l'élément de l'arme : Eau (achetée) cochée, Feu acheté aussi, Neutre en tête",
    /Eau\*/.test(r) && !/Feu\*/.test(r) && /^Neutre /.test(r),
    r
  );
  await G(A, () => {
    __g().setWEl('pistolet', 'feu');
  });
  r = await G(A, () => {
    const g = __g();
    return { o: g.ileOpts('feu'), w: g.wEl('pistolet', 'feu') };
  });
  ok(
    "arme réglée sur Feu, héros en Eau : l'arme garde son choix (Feu), le lobby envoie elHeros = eau et heros = feu",
    r.w === 'feu' && r.o.elHeros === 'eau' && r.o.heros === 'feu' && r.o.elements.pistolet === 'feu',
    [r.o.elHeros, r.o.heros]
  );
  // le portail du toit
  await G(A, () => {
    const g = __g();
    g.save.wel = { pistolet: 'eau' };
    for (const v of document.querySelectorAll('.veil')) v.hidden = true;
    g.portailOpen('toit');
    window.__dtO = null;
    const o = DernierToit.ouvrir;
    DernierToit.ouvrir = function (a, c) {
      window.__dtO = JSON.parse(JSON.stringify(a));
      return o.apply(this, arguments);
    };
  });
  await tap(A, '#dtGo');
  for (let i = 0; i < 40 && !(await G(A, () => DernierToit.ouvert)); i++) await A.waitForTimeout(150);
  await A.waitForTimeout(2000);
  r = await G(A, () => {
    const o = window.__dtO || {};
    return { h: o.heros, e: o.elHeros, a: o.elementArme };
  });
  ok(
    "au portail du toit : elHeros = eau part avec heros = feu ; l'arme y est en Eau (achetée pour elle)",
    r.h === 'feu' && r.e === 'eau' && r.a === 'eau',
    r
  );
  await G(A, () => {
    DernierToit.fermer && DernierToit.fermer();
    __g().toitBack && __g().toitBack();
    for (const v of document.querySelectorAll('.veil')) v.hidden = true;
  });
  await A.waitForTimeout(500);
  // un autre joueur voit Braise en bleu
  const C = await mk('C');
  await G(
    A,
    w => {
      __g().netOpen();
      document.getElementById('mq2').value = w;
      document.getElementById('mq2Go').click();
      document.getElementById('netV').hidden = true;
    },
    'helhel'
  );
  await G(
    C,
    w => {
      __g().netOpen();
      document.getElementById('mq2').value = w;
      document.getElementById('mq2Go').click();
      document.getElementById('netV').hidden = true;
    },
    'helhel'
  );
  await G(A, () => {
    const g = __g();
    g.lobHero && g.lobHero('feu');
    g.save.hek = { feu: ['eau'] };
    g.save.hel = { feu: 'eau' };
    g.lobSync();
    for (const v of document.querySelectorAll('.veil')) v.hidden = true;
  });
  let seen = null;
  for (let i = 0; i < 60 && !seen; i++) {
    await C.waitForTimeout(300);
    seen = await G(C, () => {
      const g = __g(),
        k = Object.keys(g.LN.av);
      if (!k.length) return null;
      const o = g.LN.av[k[0]];
      const c = [0, 0, 0];
      let n = 0;
      o.m.traverse(m => {
        const a = m.geometry && m.geometry.attributes && m.geometry.attributes.color;
        if (a)
          for (let i = 0; i < a.count; i++) {
            c[0] += a.getX(i);
            c[1] += a.getY(i);
            c[2] += a.getZ(i);
            n++;
          }
      });
      return { el: o.el, ee: o.ee, col: c.map(v => (n ? v / n : 0)) };
    });
  }
  ok(
    'un autre joueur voit Braise (feu) en Eau : présence vérifiée, avatar bleu (' +
      (seen ? seen.col.map(v => v.toFixed(2)) : '') +
      ')',
    seen && seen.el === 'feu' && seen.ee === 'eau' && seen.col[2] > seen.col[0],
    seen
  );
  // champ faux : l'émetteur ne l'envoie pas (elH vérifie : un élément pas acheté ou inconnu = neutre), le récepteur non plus ne l'accepte pas
  await G(A, () => {
    const g = __g();
    g.save.hel = { feu: 'zz' };
    g.lobSync();
  });
  let s2 = null;
  for (let i = 0; i < 40 && !(s2 && s2.ee === 'neutre'); i++) {
    await C.waitForTimeout(300);
    s2 = await G(C, () => {
      const g = __g(),
        k = Object.keys(g.LN.av);
      if (!k.length) return null;
      const o = g.LN.av[k[0]];
      return { el: o.el, ee: o.ee };
    });
  }
  ok(
    "un champ faux (zz) n'est pas un élément : l'autre joueur voit Braise neutre (V16.2)",
    s2 && s2.el === 'feu' && s2.ee === 'neutre',
    s2
  );
  console.log('ratés', bad, '· erreurs', errs.length);
  console.log(errs.slice(0, 6).join('\n'));
  await b.close();
  (await broker.stop) && broker.stop(B);
  process.exit(bad || errs.length ? 1 : 0);
})();
