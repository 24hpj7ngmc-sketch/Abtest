// test du menu des portails (V16.7, remplace celui de la V11.3) : ouverture au portail, accueil (héros, armes, partie, bonus), ✕, chaque ligne ouvre sa page et « ‹ Retour » revient en glissant,
// toucher un héros le choisit sans lancer, ajouter / retirer une arme, la place 1, la Partie de L'Île et de Dernier Toit, JOUER en bas de chaque page (opts.arsenal, écran de chargement),
// rien ne défile en 844 × 390, 667 × 375 et 750 × 342 (le descripteur « iPhone 13 landscape » de Playwright), et la carte (réglages).   usage : node tests/runpanneau.js   (≈ 40 s)
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch();
  const mk = async (W, H, save) => {
    const ctx = await b.newContext({ viewport: { width: W, height: H }, hasTouch: true, isMobile: true });
    const p = await ctx.newPage();
    p.errs = [];
    p.on('pageerror', e => p.errs.push(e.message));
    await p.addInitScript(s => {
      if (!localStorage.getItem('ile5-save')) localStorage.setItem('ile5-save', s);
    }, save || '{"shards":300,"lv":{},"hwAll":1}');
    await p.goto('file://' + path.resolve('construit/test.html'));
    await p.waitForTimeout(2000);
    await p.evaluate(
      tl => {
        IleDesCinq.troisJs = tl;
        DernierToit.troisJs = tl;
      },
      'file://' + path.resolve('gfx/three-lite.js')
    );
    await p.evaluate(() => {
      for (const v of document.querySelectorAll('.veil')) v.hidden = true;
    });
    return p;
  };
  let bad = 0;
  const ok = (n, c, x) => {
    if (!c) bad++;
    console.log((c ? 'ok  ' : 'RATÉ ') + n + (c || x === undefined ? '' : ' ' + JSON.stringify(x)));
  };
  const p = await mk(844, 390);
  const G = (f, a) => p.evaluate(f, a),
    tap = async (s, w) => {
      await p.locator(s).first().tap();
      await p.waitForTimeout(w === undefined ? 330 : w);
    },
    sv = () => G(() => JSON.parse(localStorage.getItem('ile5-save') || '{}')),
    page = j =>
      G(j => (document.getElementById(j === 'ile' ? 'start' : 'toitV').querySelector('.pm-carte') || {}).dataset.pm, j),
    // la carte tient-elle sans défiler, et toute dans l'écran ? (JOUER compris)
    tient = j =>
      G(j => {
        const c = document.getElementById(j === 'ile' ? 'start' : 'toitV').querySelector('.pm-carte:not(.pm-sort)'),
          r = c.getBoundingClientRect(),
          jo = c.querySelector('.pm-jouer').getBoundingClientRect();
        return {
          sh: c.scrollHeight,
          ch: c.clientHeight,
          top: r.top,
          bot: r.bottom,
          jb: jo.bottom,
          H: innerHeight,
          W: innerWidth,
          l: r.left,
          r: r.right
        };
      }, j),
    ouvre = (j, pg) =>
      G(
        ([j, pg]) => {
          for (const v of document.querySelectorAll('.veil')) v.hidden = true;
          __g().portailOpen(j, pg);
        },
        [j, pg]
      );
  // ---------- ouvrir au portail
  await G(() => {
    const g = __g();
    g.LB.near = { k: 'portal', G: g.LGAMES[0] };
    g.lobAct();
  });
  await p.waitForTimeout(300);
  let r = await G(() => {
    const e = document.getElementById('start');
    return {
      vu: !e.hidden,
      pm: e.classList.contains('pm'),
      titre: e.querySelector('.pm-titre').textContent,
      ver: e.querySelector('.pm-ver').textContent,
      sous: e.querySelector('.pm-sous').textContent,
      lignes: [...e.querySelectorAll('.pm-l')].map(l => l.dataset.p),
      jouer: e.querySelector('#sGo').textContent,
      croix: !!e.querySelector('#sBack'),
      aide: !!e.querySelector('#sAide'),
      anciens: ['sGrid', 'sArms', 'sWel', 'sCamp', 'sMode', 'sPrep', 'sCycle', 'sTuto', 'sTree'].filter(i =>
        document.getElementById(i)
      )
    };
  });
  ok(
    "toucher le portail ouvre le nouveau menu de L'Île : titre, version du jeu, phrase, ? et ✕",
    r.vu && r.pm && r.titre === "L'Île des Cinq" && /^V\d/.test(r.ver) && /20 vagues/.test(r.sous) && r.croix && r.aide,
    r
  );
  ok(
    "quatre lignes dans l'ordre : héros, armes, partie, bonus ; le bouton dit seulement JOUER",
    r.lignes.join() === 'heros,armes,partie,bonus' && r.jouer === 'JOUER',
    r
  );
  ok(
    "plus de paragraphe de règles, de boucle des faiblesses, de tutoriel ni d'« Arbres des héros » sur l'accueil",
    !r.anciens.length &&
      !/Tutoriel|Arbres des héros|faiblesse/.test(await G(() => document.getElementById('start').textContent)),
    r.anciens
  );
  ok(
    "l'accueil est une seule carte dont le fond est l'île (pas de défilement)",
    await G(
      () =>
        document.getElementById('start').querySelectorAll('.pm-carte').length === 1 &&
        getComputedStyle(document.getElementById('start')).overflow === 'hidden'
    )
  );
  // ---------- ✕
  await tap('#sBack');
  ok(
    'la croix ferme le menu : on reste devant le portail',
    await G(() => document.getElementById('start').hidden && __g().LB.on)
  );
  await ouvre('ile');
  // ---------- chaque ligne ouvre sa page, « ‹ Retour » revient en glissant
  for (const [l, titre] of [
    ['heros', 'Ton héros'],
    ['armes', 'Tes 3 armes'],
    ['partie', 'Partie'],
    ['bonus', 'Bonus']
  ]) {
    await p.locator('#start .pm-l[data-p=' + l + ']').tap();
    // le contenu est dans le DOM tout de suite, la carte arrive par la droite
    const t0 = await G(l => {
      const e = document.getElementById('start'),
        c = e.querySelector('.pm-carte');
      return {
        pg: c.dataset.pm,
        corps: !!e.querySelector('.pm-corps[data-page=' + l + ']'),
        entre: c.classList.contains('pm-entre'),
        n: e.querySelectorAll('.pm-carte').length,
        titre: c.querySelector('.pm-titre').textContent
      };
    }, l);
    ok(
      '« ' + l + ' » : sa page est là dès le toucher, elle arrive en glissant',
      t0.pg === l && t0.corps && t0.entre && t0.n === 1 && t0.titre === titre,
      t0
    );
    await p.waitForTimeout(300);
    ok(
      '« ' + l + ' » : « ‹ Retour », son titre, ✕, JOUER en bas',
      await G(() => {
        const c = document.querySelector('#start .pm-carte');
        return !!c.querySelector('.pm-retour') && !!c.querySelector('#sBack') && c.lastElementChild.id === 'sGo';
      })
    );
    await p.locator('#start .pm-retour').tap();
    const t1 = await G(() => {
      const e = document.getElementById('start');
      return {
        pg: [...e.querySelectorAll('.pm-carte:not(.pm-sort)')].map(c => c.dataset.pm).join(),
        sort: e.querySelectorAll('.pm-sort').length,
        doublons: e.querySelectorAll('[data-a=retour]').length
      };
    });
    ok(
      "« ‹ Retour » ramène à l'accueil tout de suite, la page s'en va à droite (carte figée, sans doublon d'identifiants)",
      t1.pg === 'accueil' && t1.sort === 1 && t1.doublons === 0,
      t1
    );
    await p.waitForTimeout(450);
    ok(
      'la page partie est retirée après son glissement',
      await G(() => document.querySelectorAll('#start .pm-sort').length === 0)
    );
  }
  // la page « ? »
  await tap('#sAide');
  r = await G(() => {
    const c = document.querySelector('#start .pm-carte');
    return {
      pg: c.dataset.pm,
      regles: c.querySelectorAll('.pm-regles > div').length,
      cycle: c.querySelector('.pm-cycle').textContent,
      tuto: !!c.querySelector('[data-a=tuto]')
    };
  });
  ok(
    'page « ? » : quatre règles numérotées (dont les effets), la boucle des faiblesses (six éléments, lue dans BEATS), le tutoriel guidé',
    r.pg === 'aide' && r.regles === 4 && /Eau.*Feu.*Nature.*Vent.*Terre.*Élec/.test(r.cycle) && r.tuto,
    r
  );
  await tap('#start .pm-retour');
  // ---------- les héros : toucher un héros le choisit sans lancer la partie
  await tap('#start .pm-l[data-p=heros]');
  await tap('#start .pt-hc[data-el=terre]');
  r = await G(() => ({
    pg: document.querySelector('#start .pm-carte').dataset.pm,
    jeu: IleDesCinq.ouvert,
    cur: document.querySelector('#start .pt-hc.cur').dataset.el,
    h: __g().getHero(),
    n: document.querySelectorAll('#start .pt-hc').length,
    puces: document.querySelector('#start .pm-puces span').textContent
  }));
  ok(
    "toucher Roc le choisit, sans lancer, sur la même page ; l'élément affiché est celui de Roc",
    r.pg === 'heros' &&
      !r.jeu &&
      r.cur === 'terre' &&
      r.h === 'terre' &&
      r.n === 6 &&
      /Roc/.test(r.puces) &&
      (await sv()).last === 'terre',
    r
  );
  ok(
    "le héros choisi est aussi celui du lobby (lobHero), l'accueil le montre",
    await G(() => {
      document.querySelector('#start .pm-retour').click();
      return /Roc/.test(document.querySelector('#start .pm-l[data-p=heros]').textContent);
    })
  );
  // éléments : Neutre et ceux achetés pour CE héros, les autres au cadenas ; choisir ici = le réglage du Hall
  await G(() => {
    const g = __g();
    g.save.hek = { terre: ['terre', 'feu'] };
    g.persist();
    g.lobSync();
  });
  await tap('#start .pm-l[data-p=heros]');
  r = await G(() =>
    [...document.querySelectorAll('#start .pm-puce')]
      .map(
        c =>
          c.textContent.trim() +
          (c.classList.contains('lock') ? ':lock' : '') +
          (c.classList.contains('on') ? ':on' : '')
      )
      .join()
  );
  ok(
    'éléments de Roc : Neutre (porté), Feu et Terre ouverts, les autres cadenassés',
    r === 'Neutre:on,Feu,Eau:lock,Nature:lock,Terre,Élec:lock,Vent:lock',
    r
  );
  await tap('#start .pm-puce[data-e=feu]');
  ok(
    "choisir Feu pour Roc règle l'élément comme au Hall des éléments (save.hel) et le portrait suit",
    (await sv()).hel.terre === 'feu' && (await G(() => __g().elH('terre'))) === 'feu'
  );
  await tap('#start .pm-puce.lock');
  ok(
    "un élément au cadenas dit où l'acheter, sans rien changer",
    (await sv()).hel.terre === 'feu' &&
      (await G(() => document.getElementById('start').querySelectorAll('.pm-puce.on').length)) === 1
  );
  await tap('#start .pt-hc[data-el=eau]');
  // ---------- les armes : 3 places, ajouter / retirer, la place 1
  await G(() => {
    const g = __g();
    g.save.ars = { ile: ['pistolet'], toit: [] };
    g.setWeap('pistolet');
    g.persist();
    g.lobSync();
  });
  await tap('#start .pm-retour');
  await tap('#start .pm-l[data-p=armes]');
  r = await G(() => ({
    slots: [...document.querySelectorAll('#start .pt-slot')]
      .map(s => (s.classList.contains('vide') ? '-' : s.querySelector('b').textContent))
      .join(),
    grille: document.querySelectorAll('#start .pt-arme').length
  }));
  ok(
    'Armes : trois places numérotées (la 1 = pistolet, les autres libres) et la grille des six armes',
    r.slots === 'Pistolet,-,-' &&
      r.grille === 6 &&
      (await G(() => document.querySelectorAll('#start .pt-slot i').length)) === 3,
    r
  );
  await tap('#start .pt-arme[data-w=assaut]');
  await tap('#start .pt-arme[data-w=sniper]');
  r = await G(() => ({
    ars: __g().save.ars.ile,
    nums: [...document.querySelectorAll('#start .pt-arme.on i')].map(i => i.textContent).join(),
    pg: document.querySelector('#start .pm-carte').dataset.pm,
    jeu: IleDesCinq.ouvert
  }));
  ok(
    "toucher une arme l'ajoute dans la 1re place libre (2, puis 3), sur la même page, sans lancer",
    r.ars.join() === 'pistolet,assaut,sniper' && r.nums === '1,2,3' && r.pg === 'armes' && !r.jeu,
    r
  );
  await tap('#start .pt-arme[data-w=pompe]');
  ok(
    "trois places prises : une quatrième arme ne s'ajoute pas",
    (await G(() => __g().save.ars.ile.join())) === 'pistolet,assaut,sniper'
  );
  await tap('#start .pt-arme[data-w=assaut]');
  ok(
    'la retoucher la retire (on peut partir avec 2 armes), la place 3 devient la 2',
    (await G(() => __g().save.ars.ile.join())) === 'pistolet,sniper'
  );
  await tap('#start .pt-arme[data-w=pompe]');
  ok(
    'une arme ajoutée prend la 1re place libre',
    (await G(() => __g().save.ars.ile.join())) === 'pistolet,sniper,pompe'
  );
  await tap('#start .pt-arme[data-w=pistolet]');
  r = await G(() => ({ ars: __g().save.ars.ile.join(), main: __g().getWeap() }));
  ok(
    "retirer la place 1 : la suivante devient la 1re et prend l'arme en main du lobby (setWeap)",
    r.ars === 'sniper,pompe' && r.main === 'sniper',
    r
  );
  await tap('#start .pt-arme[data-w=pistolet]');
  r = await G(() => ({ ars: __g().save.ars.ile.join(), main: __g().getWeap() }));
  ok('ajouter une arme ne change pas la place 1', r.ars === 'sniper,pompe,pistolet' && r.main === 'sniper', r);
  // la place 1 suit l'arme en main du lobby : changée ailleurs (salle d'armes, sélecteur), elle est la 1re à la prochaine ouverture
  await G(() => {
    __g().setWeap('pistolet');
    __g().lobSync();
  });
  r = await G(() => ({ ars: __g().arsOf('ile').join(), main: __g().getWeap() }));
  ok(
    "si l'arme en main change ailleurs, elle passe en place 1 (l'ancienne place 1 prend sa place)",
    r.ars === 'pistolet,pompe,sniper',
    r
  );
  await tap('#start .pt-slot[data-i="1"]');
  r = await G(() => ({
    t: document.querySelector('#start .pm-puces span').textContent,
    cur: document.querySelector('#start .pt-slot.cur i').textContent,
    ars: __g().save.ars.ile.join()
  }));
  ok(
    "toucher une place la sélectionne : ses éléments s'affichent dessous (« Élément de la pompe »)",
    /pompe/.test(r.t) && r.cur === '2',
    r
  );
  await G(() => {
    __g().save.wek = { pompe: ['eau'] };
    __g().persist();
    __g().lobSync();
  });
  await p.waitForTimeout(100);
  await tap('#start .pm-puce[data-e=eau]');
  ok(
    "choisir un élément ici = le réglage de la salle d'armes (save.wel), la place prend sa couleur",
    (await sv()).wel.pompe === 'eau' &&
      (await G(() => __g().wEl('pompe'))) === 'eau' &&
      (await G(() => getComputedStyle(document.querySelector('#start .pt-slot.cur')).borderColor)) !==
        (await G(() => getComputedStyle(document.querySelector('#start .pt-slot:not(.cur)')).borderColor))
  );
  await tap('#start .pm-retour');
  ok(
    "l'accueil montre les 3 armes choisies, dans l'ordre",
    await G(
      () =>
        /Pistolet · Pompe · Sniper/.test(document.querySelector('#start .pm-l[data-p=armes]').textContent) &&
        document.querySelectorAll('#start .pm-l[data-p=armes] img').length === 3
    )
  );
  // ---------- la Partie de L'Île
  await G(() => {
    const g = __g();
    g.save.camp = { eau: 4, feu: 1 };
    g.save.stage = 'feu1';
    g.persist();
  });
  await ouvre('ile');
  r = await G(() => ({
    stage: __g().save.stage,
    t: document.querySelector('#start .pm-l[data-p=partie] .pm-t').textContent
  }));
  ok(
    "à l'ouverture le prochain niveau à faire est choisi (Feu 1 fini : on passe au 2)",
    r.stage === 'feu2' && /Campagne Feu · niveau 2/.test(r.t) && /suite de ta campagne/.test(r.t),
    r
  );
  await tap('#start .pm-l[data-p=partie]');
  r = await G(() => ({
    nv: document.querySelectorAll('#start .pt-nv').length,
    ordre: [...document.querySelectorAll('#start .pt-nv')]
      .slice(-6)
      .map(b => b.dataset.l)
      .join(),
    cur:
      (document.querySelector('#start .pt-nv.cur') || {}).dataset &&
      document.querySelector('#start .pt-nv.cur').dataset.s,
    lock: document.querySelectorAll('#start .pt-nv.lock').length,
    fait: document.querySelectorAll('#start .pt-nv.fait').length,
    info: document.querySelector('#start .pm-info').textContent,
    onglets: [...document.querySelectorAll('#start .pm-seg button')]
      .map(b => b.textContent + (b.classList.contains('on') ? '*' : ''))
      .join()
  }));
  ok(
    'Partie : onglets Campagne* | Partie libre, grille 6 × 4 (le niveau 1 en bas), fait / ouvert / cadenas, ligne du niveau choisi',
    r.nv === 24 &&
      r.ordre === '1,1,1,1,1,1' &&
      r.cur === 'feu2' &&
      r.onglets === 'Campagne*,Partie libre' &&
      r.fait === 5 &&
      r.lock > 10 &&
      /Feu · niveau 2/.test(r.info) &&
      /ennemis \+35 % de vie/.test(r.info) &&
      /gains ×1,25/.test(r.info) &&
      /1er passage : \+200 or/.test(r.info),
    r
  );
  await tap('#start .pt-nv[data-s=feu4]');
  ok(
    "un niveau fermé : on reste sur la page, rien n'est choisi",
    (await G(() => __g().save.stage)) === 'feu2' &&
      (await G(() => document.querySelector('#start .pm-carte').dataset.pm)) === 'partie'
  );
  await tap('#start .pt-nv[data-s=terre1]');
  ok(
    'toucher un niveau ouvert le choisit et reste sur la page',
    (await G(() => __g().save.stage)) === 'terre1' &&
      (await G(() => document.querySelector('#start .pt-nv.cur').dataset.s)) === 'terre1' &&
      !(await G(() => IleDesCinq.ouvert))
  );
  await tap('#start .pm-seg button[data-t=libre]');
  r = await G(() => ({
    cartes: [...document.querySelectorAll('#start .pm-choix')]
      .map(c => c.querySelector('b').textContent + ':' + c.querySelector('em').textContent)
      .join('|'),
    cur: document.querySelectorAll('#start .pm-choix.cur').length
  }));
  ok(
    'Partie libre : deux grandes cartes Normal (20 vagues) et Difficile (10 vagues, gains ×1,5)',
    /Normal:20 vagues\|Difficile:10 vagues · gains ×1,5/.test(r.cartes) && r.cur === 0,
    r
  );
  await tap('#start .pm-choix[data-k=hard]');
  r = await G(() => ({
    s: __g().save.stage,
    m: __g().save.mode,
    cur: document.querySelector('#start .pm-choix.cur b').textContent,
    ouvert: IleDesCinq.ouvert
  }));
  ok(
    'Difficile : partie libre difficile choisie (plus de niveau de campagne), sans lancer',
    r.s === '' && r.m === 'hard' && r.cur === 'Difficile' && !r.ouvert,
    r
  );
  await tap('#start .pm-retour');
  ok(
    "l'accueil : « Partie libre · Difficile »",
    await G(() => /Partie libre · Difficile/.test(document.querySelector('#start .pm-l[data-p=partie]').textContent))
  );
  // ---------- Bonus
  await G(() => {
    __g().save.prep = { aff: 10 };
    __g().save.boost = 0;
    __g().persist();
    __g().lobSync();
  });
  await tap('#start .pm-l[data-p=bonus]');
  r = await G(() => ({
    blocs: [...document.querySelectorAll('#start .pm-bloc h3')].map(h => h.textContent).join('|'),
    off: [...document.querySelectorAll('#start .pm-bl.off b')].map(x => x.textContent).join(),
    on: [...document.querySelectorAll('#start .pm-bl.or b')].map(x => x.textContent).join(),
    note: /Utilisés au lancement de la partie\./.test(document.querySelector('#start').textContent),
    toujours: document.querySelectorAll('#start .pm-bloc:last-child .pm-bl').length
  }));
  ok(
    'Bonus : « Pour cette partie » (affûtage pris, provisions et bourse grisées, note) et « Toujours actifs » (héros, armes, maîtrise)',
    r.blocs === 'Pour cette partie|Toujours actifs' &&
      r.on === 'Affûtage +10 %' &&
      r.off === 'Provisions,Bourse' &&
      r.note &&
      r.toujours >= 3,
    r
  );
  // ---------- JOUER sous chaque page lance la partie avec l'arsenal, derrière un écran de chargement
  await G(() => {
    const g = __g();
    g.save.stage = 'feu2';
    g.save.mode = 'normal';
    g.save.wek = { pistolet: ['feu'], pompe: ['eau'] };
    g.save.wel = { pistolet: 'feu', pompe: 'eau' };
    g.save.ars = { ile: ['pistolet', 'pompe', 'sniper'], toit: [] };
    g.setWeap('pistolet');
    window.__spy = null;
    const o = IleDesCinq.ouvrir;
    IleDesCinq.ouvrir = (opts, rap) => {
      window.__spy = { opts, rap };
      return o.call(IleDesCinq, opts, rap);
    };
    g.persist();
  });
  await ouvre('ile', 'bonus');
  await tap('#sGo', 120);
  r = await G(() => ({
    ch: !!document.getElementById('pmCharge'),
    txt: document.getElementById('pmCharge') ? document.getElementById('pmCharge').textContent : '',
    img: document.querySelector('#pmCharge img') ? document.querySelector('#pmCharge img').naturalWidth : 0,
    ferme: document.getElementById('start').hidden,
    jeu: IleDesCinq.ouvert
  }));
  ok(
    "JOUER depuis la page Bonus : l'écran de chargement (nom du jeu, portrait, partie lancée, barre, astuce) puis le jeu",
    r.ch &&
      /L'ÎLE DES CINQ|L'Île des Cinq/i.test(r.txt) &&
      /Campagne Feu · niveau 2/.test(r.txt) &&
      /Astuce/.test(r.txt) &&
      r.img > 0 &&
      r.ferme &&
      r.jeu,
    r
  );
  r = await G(() => {
    const o = window.__spy.opts;
    return { ars: o.arsenal, arme: o.arme, armes: o.armes, elements: o.elements, camp: o.campagne };
  });
  ok(
    "opts.arsenal : les 3 armes dans l'ordre des places avec leur élément ; arme = la 1re ; armes (toutes) et elements restent envoyés",
    JSON.stringify(r.ars) ===
      JSON.stringify([
        { arme: 'pistolet', element: 'feu' },
        { arme: 'pompe', element: 'eau' },
        { arme: 'sniper', element: 'neutre' }
      ]) &&
      r.arme === 'pistolet' &&
      r.armes.length >= 3 &&
      r.elements.pompe === 'eau' &&
      r.camp.el === 'feu' &&
      r.camp.l === 2,
    r
  );
  r = await G(() => (window.__spy.rap.pret({}), 0));
  // l'écran s'efface 320 ms après le « prêt » : on attend qu'il soit parti, 3 s au plus (sous la charge, la minuterie de la page de test peut tarder)
  for (let i = 0; i < 30 && (await G(() => !!document.querySelector('.pm-charge'))); i++) await p.waitForTimeout(100);
  ok(
    "au message « prêt » du jeu, l'écran de chargement s'efface",
    await G(() => !document.getElementById('pmCharge') && !document.querySelector('.pm-charge'))
  );
  await G(() => {
    IleDesCinq.fermer();
    __g().ileBack();
  });
  await p.waitForTimeout(300);
  // issue de secours : le bouton du lobby reste au-dessus de l'écran de chargement
  await G(() => {
    // un jeu qui ne dit jamais « prêt » : le chargement reste
    const o = IleDesCinq.ouvrir;
    IleDesCinq.ouvrir = (opts, rap) => o.call(IleDesCinq, opts, Object.assign({}, rap, { pret: () => {} }));
  });
  await ouvre('ile');
  await tap('#sGo', 200);
  await G(() => __g().ileSos(true));
  ok(
    "pendant le chargement, le bouton « ne démarre pas · Retour sur l'île » passe au-dessus",
    await G(
      () =>
        !!document.getElementById('pmCharge') &&
        !!document.getElementById('ileSos') &&
        +getComputedStyle(document.getElementById('ileSos')).zIndex >
          +getComputedStyle(document.getElementById('pmCharge')).zIndex
    )
  );
  await G(() => {
    IleDesCinq.fermer();
    __g().ileBack();
  });
  ok(
    "revenir sur l'île retire l'écran de chargement et le bouton de secours",
    await G(() => !document.getElementById('pmCharge') && !document.getElementById('ileSos'))
  );
  await p.waitForTimeout(300);
  // JOUER est en bas de chaque page et fait pareil (pris sur chaque page : le bouton existe, est actif, en bas de la carte)
  const jo = [];
  for (const pg of ['', 'heros', 'armes', 'partie', 'bonus', 'aide']) {
    await ouvre('ile', pg);
    jo.push(
      await G(() => {
        const c = document.querySelector('#start .pm-carte'),
          j = c.querySelector('#sGo');
        return !!j && j === c.lastElementChild && !j.disabled && j.textContent === 'JOUER';
      })
    );
  }
  ok("JOUER est le dernier élément de l'accueil et de chaque page", jo.every(Boolean), jo);
  // le tutoriel : seulement dans « ? »
  await ouvre('ile', 'aide');
  await tap('#start [data-a=tuto]', 100);
  r = await G(() => ({
    jeu: IleDesCinq.ouvert,
    tuto: window.__spy.opts.tuto,
    ch: !!document.getElementById('pmCharge')
  }));
  ok(
    'le tutoriel guidé se lance depuis « ? » (partie guidée, écran de chargement)',
    r.jeu && r.tuto === true && r.ch,
    r
  );
  await G(() => {
    IleDesCinq.fermer();
    __g().ileBack();
    for (const v of document.querySelectorAll('.veil')) v.hidden = true;
  });
  await p.waitForTimeout(300);
  // ---------- Dernier Toit
  await G(() => {
    const g = __g();
    g.save.toit = { r: 2, sel: 3 };
    g.save.rec = g.save.rec || {};
    g.save.rec.toit = 7;
    g.save.ars.toit = ['pistolet', 'assaut'];
    DernierToit.reprise = l => (l === 3 ? 4 : 0);
    g.toitOpen();
  });
  await p.waitForTimeout(300);
  r = await G(() => {
    const e = document.getElementById('toitV');
    return {
      pm: e.classList.contains('pm'),
      t: e.querySelector('.pm-titre').textContent,
      lignes: [...e.querySelectorAll('.pm-l')].map(l => l.dataset.p).join(),
      partie: e.querySelector('.pm-l[data-p=partie]').textContent,
      jouer: e.querySelector('#dtGo').textContent,
      toutLeTexte: e.textContent
    };
  });
  ok(
    'Dernier Toit : le même menu (module commun), ses 4 lignes, « Niveau 3 · tu reprends au jour 4 », jamais « Rang »',
    r.pm &&
      r.t === 'Dernier Toit' &&
      r.lignes === 'heros,armes,partie,bonus' &&
      /Niveau 3 · tu reprends au jour 4/.test(r.partie) &&
      r.jouer === 'JOUER' &&
      !/\bRang/i.test(r.toutLeTexte),
    r
  );
  await tap('#toitV .pm-l[data-p=partie]');
  r = await G(() => ({
    cartes: [...document.querySelectorAll('#toitV .pm-choix')]
      .map(
        c =>
          c.querySelector('b').textContent.trim() +
          (c.classList.contains('lock') ? ' [cadenas]' : '') +
          (c.classList.contains('cur') ? ' [choisi]' : '')
      )
      .join('|'),
    reprise: [...document.querySelectorAll('#toitV .pm-choix em')].map(e => e.textContent).join(),
    info: document.querySelector('#toitV .pm-info').textContent
  }));
  ok(
    'Dernier Toit, Partie : 4 cartes de niveau (fait ✓, ouvert, cadenas), « tu reprends au jour 4 », le but et le record',
    /Niveau 1 ✓\|Niveau 2 ✓\|Niveau 3 \[choisi\]\|.*Niveau 4 \[cadenas\]/.test(r.cartes) &&
      r.reprise === 'tu reprends au jour 4' &&
      /dix jours/.test(r.info) &&
      /record : 7 jours/.test(r.info),
    r
  );
  await tap('#toitV .pm-choix[data-l="4"]');
  ok(
    "un niveau fermé : toast « Sois d'abord secouru au niveau 3 » (jamais « rang »), rien ne change",
    (await G(() => __g().save.toit.sel)) === 3 &&
      /Sois d'abord secouru au niveau 3/.test(await G(() => document.getElementById('toast').textContent))
  );
  await tap('#toitV .pm-choix[data-l="2"]');
  ok(
    'toucher un niveau ouvert le choisit (save.toit.sel), sans lancer',
    (await G(() => __g().save.toit.sel)) === 2 && !(await G(() => DernierToit.ouvert))
  );
  await tap('#toitV .pm-retour');
  await tap('#toitV .pm-l[data-p=armes]');
  await tap('#toitV .pt-arme[data-w=sniper]');
  ok(
    "Dernier Toit : les 3 armes se règlent comme à L'Île, avec sa propre liste (save.ars.toit)",
    (await G(() => __g().save.ars.toit.join())) === 'pistolet,assaut,sniper' &&
      (await G(() => __g().save.ars.ile.join())) === 'pistolet,pompe,sniper'
  );
  await G(() => {
    window.__spyT = null;
    const o = DernierToit.ouvrir;
    DernierToit.ouvrir = (opts, rap) => {
      window.__spyT = { opts, rap };
      return o.call(DernierToit, opts, rap);
    };
  });
  await tap('#dtGo', 120);
  r = await G(() => ({
    ch: !!document.getElementById('pmCharge'),
    txt: (document.getElementById('pmCharge') || {}).textContent,
    ars: window.__spyT && window.__spyT.opts.arsenal,
    rang: window.__spyT && window.__spyT.opts.rang,
    arme: window.__spyT && window.__spyT.opts.arme
  }));
  ok(
    'JOUER sur le toit : écran de chargement (même écran), opts.arsenal, niveau choisi, arme = la 1re',
    r.ch &&
      /DERNIER TOIT|Dernier Toit/i.test(r.txt) &&
      r.ars.map(a => a.arme).join() === 'pistolet,assaut,sniper' &&
      r.rang === 2 &&
      r.arme === 'pistolet',
    r
  );
  await G(() => {
    window.__spyT.rap.pret({});
  });
  // l'écran s'efface 320 ms après le « prêt » : on attend qu'il soit parti, 3 s au plus (sous la charge, la minuterie de la page de test peut tarder)
  for (let i = 0; i < 30 && (await G(() => !!document.querySelector('.pm-charge'))); i++) await p.waitForTimeout(100);
  ok("« prêt » du toit : l'écran de chargement s'efface", await G(() => !document.getElementById('pmCharge')));
  await G(() => {
    DernierToit.fermer();
    __g().toitBack();
    delete DernierToit.reprise;
    for (const v of document.querySelectorAll('.veil')) v.hidden = true;
  });
  await p.waitForTimeout(300);
  await G(() => __g().toitOpen());
  ok(
    'sans DernierToit.reprise (jeu plus ancien) : pas de « tu reprends au jour »',
    await G(() => !/reprends/.test(document.getElementById('toitV').textContent))
  );
  // ---------- ni défilement ni débordement, aux trois écrans
  const pages = ['', 'heros', 'armes', 'partie', 'bonus', 'aide'];
  for (const [W, H] of [
    [844, 390],
    [667, 375],
    [750, 342]
  ]) {
    const q = W === 844 ? p : await mk(W, H);
    if (q !== p) {
      await q.evaluate(() => {
        const g = __g();
        g.save.camp = { eau: 4, feu: 2, elec: 1 };
        g.save.stage = 'feu3';
        g.save.prep = { aff: 10, prov: 20 };
        g.save.boost = 1;
        g.save.toit = { r: 2, sel: 3 };
        g.persist();
      });
    } else {
      await G(() => {
        const g = __g();
        g.save.camp = { eau: 4, feu: 2, elec: 1 };
        g.save.stage = 'feu3';
        g.save.prep = { aff: 10, prov: 20 };
        g.save.boost = 1;
        g.save.toit = { r: 2, sel: 3 };
        g.persist();
      });
    }
    const mal = [];
    for (const j of ['ile', 'toit'])
      for (const pg of pages) {
        const t = await q.evaluate(
          ([j, pg]) => {
            for (const v of document.querySelectorAll('.veil')) v.hidden = true;
            __g().portailOpen(j, pg);
            const c = document.getElementById(j === 'ile' ? 'start' : 'toitV').querySelector('.pm-carte'),
              r = c.getBoundingClientRect(),
              jo = c.querySelector('.pm-jouer').getBoundingClientRect(),
              e = document.getElementById(j === 'ile' ? 'start' : 'toitV');
            return {
              sh: c.scrollHeight,
              ch: c.clientHeight,
              top: r.top,
              bot: r.bottom,
              jb: jo.bottom,
              l: r.left,
              r: r.right,
              H: innerHeight,
              W: innerWidth,
              ev: e.scrollHeight - e.clientHeight
            };
          },
          [j, pg]
        );
        if (t.sh > t.ch || t.top < 0 || t.bot > t.H || t.jb > t.H || t.l < 0 || t.r > t.W || t.ev > 0)
          mal.push(j + '/' + (pg || 'accueil') + ' ' + JSON.stringify(t));
      }
    ok(
      'en ' +
        W +
        ' × ' +
        H +
        " : l'accueil et chaque page des deux portails tiennent sans défiler (carte entière dans l'écran, JOUER visible)",
      !mal.length,
      mal
    );
    if (q !== p) {
      ok('en ' + W + ' × ' + H + ' : aucune erreur de page', !q.errs.length, q.errs.slice(0, 3));
      await q.context().close();
    }
  }
  // ---------- la carte (réglages) : inchangée
  await G(() => {
    for (const v of document.querySelectorAll('.veil')) v.hidden = true;
    document.getElementById('mini').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
  });
  await p.waitForTimeout(700);
  await G(() => document.querySelector('#mapOpt [data-onglet=param]').click());
  ok(
    'carte (V16.1, page Paramètres) : Son, Saut auto, Caméra ; pas de Mode dev',
    await G(
      () =>
        ['snd', 'aj', 'cam'].every(a => document.querySelector('#mapOpt [data-a=' + a + ']')) &&
        !document.querySelector('#mapOpt [data-a=devm]')
    )
  );
  await G(() => {
    for (let i = 0; i < 5; i++)
      document.getElementById('mapVer').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
  });
  await p.waitForTimeout(150);
  ok(
    'carte : 5 touches sur la version débloquent le mode dev, sans ligne Mode dev (V16.1)',
    await G(() => __g().save.devOk === true && !document.querySelector('#mapOpt [data-a=devm]'))
  );
  ok(
    'carte : plus de réglage « Mode de tir » (tir auto en visant)',
    await G(
      () =>
        !document.querySelector('#mapOpt [data-a=fire]') &&
        !/Mode de tir/.test(document.getElementById('mapOpt').textContent)
    )
  );
  await tap('#mapOpt [data-a=snd]');
  ok(
    'carte : le son se coupe',
    (await sv()).snd === false &&
      (await G(() => document.querySelector('#mapOpt [data-a=snd] b').textContent === 'coupé'))
  );
  await tap('#mapOpt [data-a=snd]');
  ok(
    'carte : débloquer allume le mode dev, ses outils passent par le bouton DEV (V16.1)',
    (await sv()).dev === true &&
      (await G(() => !document.querySelector('#mapOpt [data-a=dev]') && !document.getElementById('bDev').hidden))
  );
  // multi : « Rejoindre » ouvre le menu, Partie verrouillée, JOUER = rejoindre
  await G(() => {
    for (const v of document.querySelectorAll('.veil')) v.hidden = true;
    __g().portailOpen('ile', '', { jeu: 'ile', hote: { nm: 'Léa', pa: 'Campagne · Feu 2' }, noms: ['Léa', 'Max'] });
  });
  r = await G(() => {
    const e = document.getElementById('start'),
      l = e.querySelector('.pm-l[data-p=partie]');
    return {
      vis: !e.hidden,
      jouer: document.getElementById('sGo').textContent,
      sous: l.textContent,
      fixe: l.dataset.fixe,
      page: e.querySelector('.pm-carte:not(.pm-sort)').dataset.pm
    };
  });
  ok(
    'rejoindre : le menu s’ouvre, la Partie est verrouillée (« choisie par Léa »), JOUER dit « tu rejoins Léa et Max »',
    r.vis &&
      /choisie par Léa/.test(r.sous) &&
      r.fixe === '1' &&
      /tu rejoins Léa et Max/.test(r.jouer) &&
      r.page === 'accueil',
    r
  );
  await G(() => {
    document.getElementById('start').hidden = true;
  });
  console.log('ratés', bad, '· erreurs', p.errs.length);
  console.log(p.errs.slice(0, 6).join('\n'));
  await b.close();
  process.exit(bad || p.errs.length ? 1 : 0);
})();
