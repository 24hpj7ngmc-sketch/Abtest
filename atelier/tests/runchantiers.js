// Les chantiers (ressources, 5/12/2026, agent « chantiers ») : améliorer paie les trois et lance un chantier (niveau pas encore monté), 2 bâtisseurs = 2 chantiers puis « Aucun bâtisseur libre »,
// +1 avec la Mairie niveau 2, le chrono qui passe finit le chantier (niveau monté, « Bâti ! »), Accélérer −10 min / −1 h / Finir, le paquet de l'île garde le chantier et islParse le relit,
// une vieille entrée sans champs 6 à 8 marche, la liste de l'Atelier, « Pendant ton absence », le mode dev (tout de suite).
// Le temps est un faux `Date` (décalage `window.__off`, en ms).   usage : ./mktest.sh puis node tests/runchantiers.js   (SHOT=1 : shots/res-chantier.png et shots/res-accelerer.png, avec construit/test3d.html)
const { chromium } = require('playwright');
const path = require('path');
const SHOT = !!process.env.SHOT;
(async () => {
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
    window.__nodemo = true;
    window.__nohv = true;
    window.__noguide = true;
    window.__off = 0;
    window.__tt = [];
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
  const p = await ctx.newPage();
  p.on('pageerror', e => errs.push('ERREUR ' + e.message.slice(0, 240)));
  p.on('console', m => {
    if (m.type() === 'error' && !/ERR_|Failed to load/.test(m.text())) errs.push('console ' + m.text().slice(0, 200));
  });
  await p.goto('file://' + path.resolve(SHOT ? 'construit/test3d.html' : 'construit/test.html'));
  await p.waitForTimeout(SHOT ? 2500 : 900);
  const G = (f, a) => p.evaluate(f, a),
    W = ms => p.waitForTimeout(ms),
    dit = re => G(r => window.__tt.some(t => new RegExp(r).test(t)), re.source),
    avance = async ms => {
      await G(m => (window.__off += m), ms);
      await W(250);
    };
  // ---- le décor : un village avec quatre bâtiments au niveau 1, le Hall au niveau 4, un vrai portefeuille (pas de mode dev)
  const s0 = await G(() => {
    const g = __g(),
      s = g.save;
    s.hwAll = 1; // pas de choix du premier héros
    for (const v of document.querySelectorAll('.veil')) v.hidden = true;
    g.vilDemo();
    s.dev = true;
    for (const t of ['mine', 'taverne']) {
      const q = g.planPlace(t, 1); // (géants) les places du plan, plus les parcelles d'avant
      g.vilPlace(t, q[0], q[1], q[2]);
    }
    s.dev = false;
    for (const B of s.vil) {
      delete B.ch;
      if (['marchand', 'taverne', 'mine', 'musee', 'mairie'].includes(B.t)) B.l = 1;
      if (B.t === 'hall') B.l = 4;
    }
    s.gold = 50000;
    s.az = 5000;
    s.mb = 5000;
    g.lobSync();
    return { lib: g.chanLibres(), tot: g.chanTotal(), types: s.vil.map(B => B.t).join() };
  });
  ok('2 bâtisseurs au départ (Mairie niveau 1)', s0.tot === 2 && s0.lib === 2, s0);
  const prix = await G(() => {
    const g = __g(),
      E = g.upEtat(g.save.vil.find(B => B.t === 'marchand'));
    return { p: E.p, ch: E.chrono, why: E.why };
  });
  ok(
    'upEtat : trois prix du niveau 2 et chrono',
    prix.p.or === 400 && prix.p.az === 60 && prix.p.mb === 150 && prix.ch > 0 && !prix.why,
    prix
  );
  // ---- améliorer : paie les trois, lance le chantier, le niveau ne monte pas encore
  const a0 = await G(() => {
    const g = __g(),
      s = g.save,
      B = s.vil.find(B => B.t === 'marchand'),
      av = { or: s.gold, az: s.az, mb: s.mb };
    g.upFaire(B);
    return {
      av,
      ap: { or: s.gold, az: s.az, mb: s.mb },
      l: B.l,
      ch: B.ch,
      dur: B.ch && B.ch.f - B.ch.d,
      att: g.matChrono('marchand', 2),
      lib: g.chanLibres()
    };
  });
  ok(
    'améliorer paie les trois prix',
    a0.av.or - a0.ap.or === 400 && a0.av.az - a0.ap.az === 60 && a0.av.mb - a0.ap.mb === 150,
    a0
  );
  ok(
    'le niveau ne monte pas : chantier au niveau 2, durée = chrono du barème',
    a0.l === 1 && a0.ch && a0.ch.l === 2 && a0.dur === a0.att && a0.lib === 1,
    a0
  );
  ok('annonce « Chantier lancé »', await dit(/Chantier lancé/));
  // un 2e chantier, puis plus de bâtisseur
  const a1 = await G(() => {
    const g = __g(),
      s = g.save,
      T = s.vil.find(B => B.t === 'taverne'),
      M = s.vil.find(B => B.t === 'mine');
    g.upFaire(T);
    const E = g.upEtat(M),
      or = s.gold;
    g.upFaire(M);
    return { libres: g.chanLibres(), why: E.why, rien: or === s.gold && !M.ch, up: g.upWhy(M).why };
  });
  ok(
    '2 chantiers pour 2 bâtisseurs, puis « Aucun bâtisseur libre » (rien payé)',
    a1.libres === 0 && a1.why === 'Aucun bâtisseur libre' && a1.rien && a1.up === a1.why,
    a1
  );
  await W(600); // (géants) la liste des pastilles est refaite à l'image suivante : on lui laisse le temps (le test comptait sur un rendu plus rapide)
  const a2 = await G(() => {
    const g = __g(),
      s = g.save,
      pl = g.pastListe().some(q => q.sorte === 'up' && q.B && q.B.t === 'mine'),
      Mi = s.vil.find(B => B.t === 'mairie');
    Mi.l = 2;
    g.lobSync();
    return { pl, lib: g.chanLibres(), tot: g.chanTotal(), why: g.upEtat(s.vil.find(B => B.t === 'mine')).why };
  });
  ok('pas de pastille ↑ sans bâtisseur libre', !a2.pl, a2);
  ok('+1 bâtisseur avec la Mairie niveau 2', a2.tot === 3 && a2.lib === 1 && !a2.why, a2);
  const a3 = await G(() => {
    const g = __g(),
      M = g.save.vil.find(B => B.t === 'mine');
    g.upFaire(M);
    return { ch: !!M.ch, lib: g.chanLibres(), deja: g.upEtat(M).why };
  });
  ok('le 3e chantier part ; « Déjà en chantier » ensuite', a3.ch && a3.lib === 0 && a3.deja === 'Déjà en chantier', a3);
  // ---- ce qu'on voit
  await W(700);
  const v = await G(() => {
    const g = __g(),
      res = [];
    for (const B of g.save.vil.filter(B => B.ch)) {
      const gr = g.vilV.get(B.id);
      res.push({
        t: B.t,
        ech: !!(gr.userData.chan && gr.userData.chan.S),
        txt: gr.userData.chan && gr.userData.chan.lab.userData.args.join(' | ')
      });
    }
    return { res, pnj: g.PAY.pnj.filter(N => N.chan).length };
  });
  ok(
    'un échafaudage et une étiquette « en chantier · ⏱ … · Accélérer › » par chantier',
    v.res.length === 3 &&
      v.res.every(r => r.ech && /en chantier/.test(r.txt) && /⏱/.test(r.txt) && /Accélérer/.test(r.txt)),
    v
  );
  ok('un bâtisseur qui tape au marteau par chantier', v.pnj === 3 || v.pnj === 0, v); // 0 : l'aperçu sans villageois
  // ---- le panneau : la page Améliorer et la page Accélérer
  await G(() => {
    const g = __g();
    g.batOuvrir('marchand', 'amel', { B: g.save.vil.find(B => B.t === 'marchand') });
  });
  await W(300);
  const pa = await G(() => ({
    go: !!document.querySelector('#batV .ch-acc-go'),
    off: document.querySelector('#batV [data-a=action]').disabled,
    t: document.querySelector('#batV [data-a=action]').textContent,
    prix: !!document.querySelector('#batV .ch-prix .mat-prix') || !!document.querySelector('#batV .pm-info')
  }));
  ok(
    'page Améliorer en chantier : bouton grisé « Déjà en chantier », raccourci Accélérer',
    pa.off && /Déjà en chantier/.test(pa.t) && pa.go,
    pa
  );
  await G(() => document.querySelector('#batV .ch-acc-go').click());
  await W(500);
  const ac = await G(() => ({
    pg: document.querySelector('#batV .pm-carte').dataset.pm,
    gros: document.querySelector('#batV .ch-gros').textContent,
    bs: [...document.querySelectorAll('#batV [data-acc]')].map(
      e => e.dataset.acc + ':' + e.disabled + ':' + e.querySelectorAll('.mat-p').length
    )
  }));
  ok(
    'page Accélérer : le chrono en gros et −10 min / Finir (trois prix chacun)',
    ac.pg === 'acc' && /min|s/.test(ac.gros) && ac.bs.includes('10:false:3') && ac.bs.includes('fin:false:3'),
    ac
  );
  if (SHOT) await p.screenshot({ path: 'shots/res-accelerer.png' });
  // −10 min sur un chantier de 10 min (marchand niveau 2) : il se termine ; sur la mine (niveau 2, 10 min aussi) : le prix
  const ap = await G(() => {
    const g = __g(),
      B = g.save.vil.find(B => B.t === 'musee'),
      s = g.save;
    s.vil.find(B => B.t === 'mairie').l = 3;
    B.l = 3; // niveau 4 visé : 180 min
    g.upFaire(B);
    const f0 = B.ch.f,
      p10 = g.chanAccPrix(B, '10'),
      p60 = g.chanAccPrix(B, '60'),
      pf = g.chanAccPrix(B, 'fin'),
      av = { or: s.gold, az: s.az, mb: s.mb };
    g.chanAccelerer(B, '10');
    const f1 = B.ch.f;
    g.chanAccelerer(B, '60');
    const f2 = B.ch.f;
    return { f0, f1, f2, p10, p60, pf, av, ap: { or: s.gold, az: s.az, mb: s.mb }, niv: B.ch.l };
  });
  ok(
    '−10 min puis −1 h : le chrono baisse (autant de fois qu’on veut)',
    ap.f0 - ap.f1 === 600000 && ap.f1 - ap.f2 === 3600000,
    ap
  );
  ok(
    'prix ×niveau visé (4) : −10 min = 4 × 30 / 4 / 8 ; −1 h = 6 fois −10 min −10 %',
    ap.p10.or === 120 && ap.p10.az === 16 && ap.p10.mb === 32 && ap.p60.or === Math.round(120 * 5.4),
    ap
  );
  ok('Accélérer paie (−10 min + −1 h)', ap.av.or - ap.ap.or === ap.p10.or + ap.p60.or, ap);
  const fn = await G(() => {
    const g = __g(),
      B = g.save.vil.find(B => B.t === 'musee'),
      s = g.save,
      pf = g.chanAccPrix(B, 'fin'),
      n10 = Math.ceil(g.chanReste(B) / 600000),
      or = s.gold;
    g.chanAccelerer(B, 'fin');
    return { pf, n10, pay: or - s.gold, l: B.l, ch: !!B.ch };
  });
  ok(
    'Finir maintenant : paie les tranches restantes −15 %, le niveau monte',
    fn.l === 4 && !fn.ch && fn.pay === fn.pf.or && fn.pf.or === Math.round(120 * fn.n10 * 0.85),
    fn
  );
  ok('« Bâti ! · Musée niveau 4 »', await dit(/Bâti ! · Musée niveau 4/));
  // pas assez : rien n'est pris
  const pas = await G(() => {
    const g = __g(),
      s = g.save,
      B = s.vil.find(B => B.t === 'mine');
    s.az = 0;
    const av = s.gold,
      r = g.chanAccelerer(B, '10');
    s.az = 5000;
    return { r, rien: av === s.gold };
  });
  ok('Accélérer sans assez d’Alzium : refusé, rien de pris', pas.r === false && pas.rien, pas);
  // ---- le temps passe : les chantiers de 10 min se terminent
  await avance(10 * 60000 + 2500);
  const fi = await G(() => {
    const g = __g(),
      s = g.save,
      L = t => g.lvOf(s.vil.find(B => B.t === t));
    return {
      marchand: L('marchand'),
      taverne: L('taverne'),
      mine: L('mine'),
      ch: s.vil.filter(B => B.ch).length,
      lib: g.chanLibres(),
      chf: (s.chf || []).length,
      abs: g.chanAbsence().map(r => r.html)
    };
  });
  ok(
    'le chrono passe : les chantiers finissent, le niveau monte',
    fi.marchand === 2 && fi.taverne === 2 && fi.mine === 2 && fi.ch === 0 && fi.lib === 4,
    fi
  );
  ok('annonce « Bâti ! »', await dit(/Bâti ! · \S+ niveau 2/));
  ok(
    '« Pendant ton absence » : « Ton chantier de … est fini »',
    fi.abs.length >= 3 && fi.abs.some(h => /Ton chantier de la <b>Taverne<\/b> est fini/.test(h)),
    fi
  );
  // ---- fini appli fermée : au chargement ce qui est fini est fini (sans annonce)
  const ou = await G(() => {
    const g = __g(),
      B = g.save.vil.find(B => B.t === 'taverne');
    window.__tt.length = 0;
    g.upFaire(B);
    B.ch.d -= 3 * 864e5;
    B.ch.f -= 3 * 864e5; // il y a 3 jours : fini depuis longtemps
    return B.ch.l;
  });
  await W(400);
  const ou2 = await G(() => ({
    l: __g().lvOf(__g().save.vil.find(B => B.t === 'taverne')),
    tt: window.__tt.some(t => /Bâti/.test(t))
  }));
  ok('un chantier fini depuis longtemps se termine, sans annonce', ou2.l === ou && !ou2.tt, ou2);
  // ---- le paquet de l'île
  const pq = await G(() => {
    const g = __g(),
      s = g.save,
      B = s.vil.find(B => B.t === 'mine');
    g.upFaire(B);
    const I = g.islPack(),
      q = I.v.find(q => q[0] === 'mine'),
      C = g.crewPackNow().v.find(q => q[0] === 'mine'),
      P = g.islParse(JSON.parse(JSON.stringify(I)), true),
      R = P.v.find(o => o.t === 'mine'),
      N = I.v.find(q => q[0] === 'marchand'),
      old = g.islParse({ e: 1, v: [['mine', 5, 5, 0, 2, '']], t: '' }, true).v[0],
      neuf = g.islParse({ e: 1, v: [['taverne', 5, 5, 0, 1, '', Date.now() + 6e4, 1, Date.now()]], t: '' }, true).v[0];
    return { q, C, ch: B.ch, R: R && R.ch, rl: R && R.l, long: N.length, old: old.ch, neuf: neuf.ch };
  });
  ok(
    'le paquet de l’île : [t, x, z, r, l, el, f, niveau visé, d]',
    pq.q.length === 9 && pq.q[6] === pq.ch.f && pq.q[7] === pq.ch.l && pq.q[8] === pq.ch.d && pq.C.length === 9,
    pq
  );
  ok(
    'islParse relit le chantier ; une entrée sans chantier reste à 6 champs',
    pq.R && pq.R.f === pq.ch.f && pq.R.l === pq.ch.l && pq.rl === 2 && pq.long === 6,
    pq
  );
  ok(
    'une vieille entrée (sans champs 6 à 8) marche ; un bâtiment neuf se relit avec n',
    pq.old === undefined && pq.neuf && pq.neuf.n === 1,
    pq
  );
  // ---- la liste de l'Atelier
  const lp = await G(() => {
    const e = __g().chanPage();
    document.body.appendChild(e);
    const r = {
      rows: e.querySelectorAll('.ch-r').length,
      bat: e.querySelector('.ch-bat').textContent,
      ch: !!e.querySelector('[data-chrono]'),
      bt: e.querySelectorAll('[data-ch]').length
    };
    e.remove();
    return r;
  });
  ok(
    'chanPage : la liste des chantiers, « 3 / 4 libres », « Accélérer › »',
    lp.rows === 1 && /3 \/ 4 libres/.test(lp.bat) && lp.ch && lp.bt === 1,
    lp
  );
  // ---- membre d'un crew : accélérer passe par acc/<clé> ; la version du paquet est relue par tous
  const cw = await G(() => {
    const g = __g(),
      B = g.save.vil.find(B => B.t === 'mine'),
      f0 = B.ch.f;
    const cle = B.t + '_' + Math.round(B.x * 10) + '_' + Math.round(B.z * 10);
    g.CR.hv = { acc: { [cle]: { f: B.ch.f - 300000, d: B.ch.d } } };
    g.CREW.home = true;
    g.chanTick(0.01, 0);
    const f1 = B.ch.f;
    g.CR.hv = { acc: { [cle]: { f: B.ch.f - 300000, d: B.ch.d - 5 } } }; // celui d'un ancien chantier : ignoré
    g.chanTick(0.01, 0);
    const r = { f0, f1, f2: B.ch.f };
    g.CR.hv = null;
    g.CREW.home = false;
    return r;
  });
  ok(
    'une accélération de membre (acc/<clé>) est appliquée ; celle d’un ancien chantier est ignorée',
    cw.f0 - cw.f1 === 300000 && cw.f2 === cw.f1,
    cw
  );
  // ---- mode dev : gratuit et fini tout de suite
  const dv = await G(() => {
    const g = __g(),
      s = g.save,
      B = s.vil.find(B => B.t === 'taverne');
    g.chanToutFinir();
    s.dev = true;
    const or = s.gold,
      l0 = g.lvOf(B);
    g.upFaire(B);
    const r = { l0, l1: g.lvOf(B), ch: !!B.ch, or: or === s.gold };
    s.dev = false;
    return r;
  });
  ok('mode dev : gratuit et chantier fini tout de suite', dv.l1 === dv.l0 + 1 && !dv.ch && dv.or, dv);
  const tf = await G(() => {
    const g = __g(),
      s = g.save;
    g.upFaire(s.vil.find(B => B.t === 'marchand'));
    g.upFaire(s.vil.find(B => B.t === 'elem'));
    const av = s.vil.filter(B => B.ch).length;
    return { av, n: g.chanToutFinir(), ap: s.vil.filter(B => B.ch).length };
  });
  ok('DEV « Finir tous les chantiers »', tf.av === 2 && tf.n === 2 && tf.ap === 0, tf);
  // ---- un bâtiment neuf : chanLancer(B, 1) (appelé par l'Atelier après avoir posé)
  const ne = await G(() => {
    const g = __g(),
      s = g.save;
    for (const B of s.vil.filter(B => B.t === 'camp')) g.vilTake(B);
    const x = g.planPlace('camp', g.save.evo); // (géants) la place du plan à l'évolution de l'île (le village est écarté d'autant)
    g.save.evo = 6;
    g.vilPlace('camp', x[0], x[1], x[2]);
    const B = s.vil.find(B => B.t === 'camp'),
      r = g.chanLancer(B, 1),
      c = B.ch && { l: B.ch.l, n: B.ch.n, dur: B.ch.f - B.ch.d };
    return { r, l: B.l, c, att: g.matChrono('camp', 1) };
  });
  ok(
    'chanLancer(B, 1) : bâtiment neuf en chantier (B.l = 1, n = 1)',
    ne.r && ne.l === 1 && ne.c && ne.c.n === 1 && ne.c.dur === ne.att,
    ne
  );
  if (SHOT) {
    await G(() => {
      const g = __g(),
        B = g.save.vil.find(B => B.t === 'camp') || g.save.vil.find(B => B.ch);
      g.batFermer();
      for (const v of document.querySelectorAll('.veil')) v.hidden = true;
      g.save.past = false; // la capture : sans bulles ni annonces devant l'étiquette du chantier
      for (const e of document.querySelectorAll('.ath-alertes > div')) e.remove();
      const L = g.LB;
      L.x = B.x + 8;
      L.z = B.z + 9.5;
      L.yaw = Math.atan2(L.x - B.x, L.z - B.z);
      L.pitch = 0.16;
      L.y = g.hAt(L.x, L.z);
    });
    await W(1500);
    await p.screenshot({ path: 'shots/res-chantier.png' });
  }
  await W(200);
  ok('aucune erreur de page ni de console', errs.length === 0, errs.slice(0, 4));
  console.log(bad ? n + ' vérifs, ' + bad + ' RATÉ(S)' : 'tout est bon · ' + n + ' vérifs');
  await b.close();
  process.exit(bad ? 1 : 0);
})();
