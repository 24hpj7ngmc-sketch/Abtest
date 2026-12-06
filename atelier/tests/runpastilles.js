// Les pastilles du lobby (V17.0) : les trois sortes dans les bons cas (à récupérer, améliorable, nouveauté), leur disparition, le « vu » gardé après rechargement
// (page neuve), la bulle touchée (vrai geste) qui récupère sans bouger la caméra, le crew (membre : pas de flèche ; adjoint : oui), le réglage « Pastilles : oui / non » gardé,
// les marques sur la carte, dans les menus et dans les panneaux d'aujourd'hui.
//   usage : ./mktest.sh puis node tests/runpastilles.js   (≈ 1 min ; SHOT=1 : captures dans shots/)
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch({
    args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']
  });
  const errs = [];
  let bad = 0,
    n = 0;
  const ctx = await b.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true });
  await ctx.addInitScript(() => {
    window.__autoPanel = false;
    window.__nodemo = true;
    window.__nohv = true; // on ne ramasse pas en passant : ici seule la bulle récupère
    window.__noguide = true;
    // l'historique de tout ce que #toast a dit (une annonce peut en remplacer une autre dans l'image suivante)
    window.__tt = [];
    addEventListener('DOMContentLoaded', () => {
      const e = document.getElementById('toast');
      if (e)
        new MutationObserver(rs =>
          rs.forEach(r => window.__tt.push(r.addedNodes.length ? r.addedNodes[0].textContent : e.textContent))
        ).observe(e, { childList: true, characterData: true, subtree: true });
    });
  });
  const ouvre = async () => {
    const p = await ctx.newPage();
    p.on('pageerror', e => errs.push('ERREUR ' + e.message.slice(0, 220)));
    p.on('console', m => {
      if (m.type() === 'error' && !/ERR_|Failed to load/.test(m.text())) errs.push('console ' + m.text().slice(0, 200));
    });
    await p.goto('file://' + path.resolve('construit/test.html'));
    await p.waitForTimeout(900);
    return p;
  };
  let p = await ouvre();
  const G = (f, a) => p.evaluate(f, a),
    W = ms => p.waitForTimeout(ms),
    ok = (nom, c, d) => {
      n++;
      if (!c) bad++;
      console.log((c ? 'ok  ' : 'RATÉ ') + nom + (c || d === undefined ? '' : ' · ' + JSON.stringify(d)));
    },
    // l'état des pastilles, recalculé tout de suite
    liste = () =>
      G(() => {
        const g = __g();
        g.pastMaj();
        return g
          .pastListe()
          .map(q => q.sorte + ':' + q.ou + ':' + q.k + (q.n != null && q.sorte === 'rec' ? ':' + q.n : ''));
      }),
    a = (L, s) => L.some(x => x.startsWith(s)),
    toastTxt = () => G(() => document.getElementById('toast').textContent),
    dit = re => G(r => window.__tt.some(t => new RegExp(r).test(t)), re.source),
    tape = async sel => {
      const r = await G(s => {
        const e = document.querySelector(s);
        if (!e) return null;
        const q = e.getBoundingClientRect();
        return { x: q.x + q.width / 2, y: q.y + q.height / 2 };
      }, sel);
      if (!r) return false;
      await p.touchscreen.tap(r.x, r.y);
      await W(150);
      return true;
    },
    // se poser à 45 m de l'étiquette d'un bâtiment (côté centre de l'île), face à elle, le sol sous les pieds ; tenu à chaque image
    // (qualité) les bâtiments sont des géants (étiquette à 30 m de haut et plus) : avant, on se posait à 13 m du centre ; on calcule la place de l'étiquette comme le fait pastPlace
    devant = t =>
      G(t => {
        const g = __g(),
          B = g.save.vil.find(B => B.t === t),
          v = g.vilV.get(B.id),
          lab = v.userData.lab,
          c = Math.cos(v.rotation.y),
          sn = Math.sin(v.rotation.y),
          wx = v.position.x + lab.position.x * c + lab.position.z * sn,
          wz = v.position.z - lab.position.x * sn + lab.position.z * c,
          haut = v.position.y + lab.position.y + lab.scale.y * (1 - lab.center.y),
          d = Math.hypot(wx, wz) || 1,
          x = wx - (wx / d) * 45,
          z = wz - (wz / d) * 45;
        clearInterval(window.__hold);
        const f = () => {
          g.LB.x = x;
          g.LB.z = z;
          g.LB.y = g.hAt(x, z);
          g.LB.vy = 0;
          g.LB.yaw = Math.atan2(x - wx, z - wz);
          g.LB.pitch = Math.max(0, Math.min(1.2, Math.atan2(haut - (g.LB.y + 1.7), 45))); // l'étiquette au milieu de l'écran
        };
        f();
        window.__hold = setInterval(f, 8);
      }, t),
    persiste = () => G(() => __g().persist());
  // ---- le village d'exemple, tout à zéro : aucune pastille
  await G(() => {
    const g = __g();
    g.vilDemo();
    // (ressources) la Carrière du village d'exemple vient d'être récoltée : sa première récolte (1 h) n'est pas l'objet de ce test (runcarrieres.js)
    g.save.carr = Object.fromEntries(g.carrBats().map(B => [g.carrCle(B), Date.now()]));
    // la Taverne et la Mine, absentes du village d'exemple, sur leurs parcelles réservées
    const d0 = g.save.dev;
    g.save.dev = true;
    for (const [t, i] of [
      ['taverne', 2],
      ['mine', 3]
    ])
      g.vilPlace(t, ...g.planPlace(t)); // (qualité) leur place du plan (géants) : les parcelles d'avant tombent dans les géants
    g.save.dev = d0;
    g.terraPlan();
    g.terrDraw();
    g.vilGround();
    g.save.dev = false;
    g.save.gold = 0;
    g.save.q = [
      { k: 'kills', n: 150, g: 130, p: 10 },
      { k: 'hero', n: 2, g: 120, p: 0, el: 'eau' },
      { k: 'jours', n: 8, g: 130, p: 3 }
    ];
    g.save.hv.t = Date.now();
    for (const k in g.HV) g.save.hv.s[k] = 0;
    g.save.coffre = { j: 1, d: g.sanctDate(), p: 1 }; // le coffre du jour du Sanctuaire (absence) est déjà pris : ici on ne parle que des autres pastilles
    g.save.prep = {};
    g.save.boost = 0;
    g.save.camp = {};
    delete g.save.pv;
    for (const v of document.querySelectorAll('.veil')) v.hidden = true;
  });
  await W(400);
  let L = await liste();
  ok('départ : sans or, sans récolte, sans défi réussi, sans nouveauté → aucune pastille', L.length === 0, L);
  ok(
    'une sauvegarde sans save.pv en reçoit un à la première lecture (up, camp, toit, evo, crew)',
    await G(() => {
      const v = __g().save.pv;
      return (
        !!v && typeof v.up === 'object' && v.camp === 0 && v.toit === 0 && v.evo >= 1 && typeof v.crew === 'object'
      );
    })
  );
  // ---- à récupérer : une récolte prête (mine), apparition annoncée, bulle, étiquette, ancienne étiquette cachée
  await G(() => {
    __g().save.hv.s.mine = 200;
  });
  await W(500);
  L = await liste();
  ok(
    'mine pleine : pastille « à récupérer » sur la mine (une seule, la mine)',
    L.length === 1 && a(L, 'rec:bat:mine'),
    L
  );
  ok(
    'annonce à l’apparition (pas au chargement) : « Mine d’étoiles : +… or à récupérer »',
    await dit(/Mine d.étoiles : \+\d+ or à récupérer/),
    await G(() => window.__tt.slice(-4))
  );
  await G(() => __g().lobSync());
  await W(300);
  const et = await G(() => {
    const g = __g(),
      B = g.save.vil.find(B => B.t === 'mine'),
      v = g.vilV.get(B.id);
    return {
      past: v.userData.lab.userData.past,
      hv: v.userData.hv ? v.userData.hv.visible : null,
      bulle: !!document.querySelector('#pastC .past-b[data-k=mine]')
    };
  });
  ok(
    'l’étiquette 3D de la mine porte la phrase « +N or » (rec) et la bulle HTML existe',
    et.past && et.past.sorte === 'rec' && /^\+\d+ or$/.test(et.past.phrase) && et.bulle,
    et
  );
  ok(
    'l’ancienne étiquette « à ramasser en passant » est cachée quand les pastilles sont à oui',
    et.hv === false || et.hv === null,
    et
  );
  // ---- la bulle, avec un vrai toucher : récupère, la caméra ne bouge pas, les pièces sont créditées
  await devant('mine');
  await W(600);
  const pos = await G(() => {
    const e = document.querySelector('#pastC .past-b[data-k=mine]');
    if (!e || e.style.display === 'none' || document.getElementById('pastC').hidden) return null;
    const q = e.getBoundingClientRect();
    return { x: q.x + q.width / 2, y: q.y + q.height / 2, vis: q.width > 0 };
  });
  ok(
    'devant la mine, la bulle est visible à l’écran',
    !!pos && pos.vis && pos.x > 0 && pos.x < 844 && pos.y > 0 && pos.y < 390,
    pos
  );
  if (process.env.SHOT) await p.screenshot({ path: 'shots/pastilles-bulle.png' });
  const av = await G(() => ({ g: __g().save.gold, yaw: __g().LB.yaw, pitch: __g().LB.pitch, s: __g().save.hv.s.mine }));
  if (pos) {
    await p.touchscreen.tap(pos.x, pos.y);
    await W(500);
  }
  const ap = await G(() => ({
    g: __g().save.gold,
    yaw: __g().LB.yaw,
    pitch: __g().LB.pitch,
    s: __g().save.hv.s.mine,
    b: !!document.querySelector('#pastC .past-b[data-k=mine]')
  }));
  ok(
    'toucher la bulle récupère la récolte (or crédité, réserve vidée) et la bulle disparaît',
    ap.g - av.g >= 5 && ap.s < av.s && !ap.b,
    [av, ap]
  );
  ok(
    'la caméra n’a pas bougé (ni lacet ni tangage) : le toucher de la bulle n’a pas tourné la vue',
    Math.abs(ap.yaw - av.yaw) < 1e-6 && Math.abs(ap.pitch - av.pitch) < 1e-6,
    [av, ap]
  );
  ok(
    'l’annonce « Récolte de la mine · +N or » (récupéré)',
    await dit(/Récolte de la mine · \+\d+ or/),
    await G(() => window.__tt.slice(-4))
  );
  // ---- les trois chantiers ensemble (vérifié à la fusion) : la bulle touchée fait voler les pièces (G), le compteur attend puis monte
  // jusqu'au vrai total, l'annonce est la pilule ✓ sous le bandeau (A), et la toucher la ferme
  await G(() => {
    const g = __g();
    g.save.hv.s.mine = 200;
    g.pastMaj();
  });
  await W(700);
  // une annonce (pilule sous le bandeau) peut couvrir la bulle : le toucher irait à l'annonce (elle se ferme). On attend que la bulle soit dessus (≤ 6 s).
  let pos2 = null;
  for (let i = 0; i < 30 && !pos2; i++) {
    pos2 = await G(() => {
      const e = document.querySelector('#pastC .past-b[data-k=mine]');
      if (!e || e.style.display === 'none') return null;
      const q = e.getBoundingClientRect(),
        x = q.x + q.width / 2,
        y = q.y + q.height / 2,
        h = document.elementFromPoint(x, y);
      return h && h.closest && h.closest('.past-b') === e ? { x, y } : null;
    });
    if (!pos2) await W(200);
  }
  if (pos2) await p.touchscreen.tap(pos2.x, pos2.y);
  await W(120);
  const vol = await G(() => ({
    pieces: document.querySelectorAll('#volC > *').length,
    aff: __g().GV.aff.or,
    vrai: __g().save.gold
  }));
  ok(
    'ensemble : la bulle touchée lance des pièces vers le compteur, l’or affiché attend leur arrivée',
    !!pos2 && vol.pieces >= 5 && vol.aff < vol.vrai,
    vol
  );
  await W(1800);
  const fin = await G(() => {
    const s = document.querySelector('#band [data-k=or] b'),
      pil = [...document.querySelectorAll('.ath-alertes > div')].find(d => /Récolte de la mine/.test(d.textContent));
    return {
      aff: __g().GV.aff.or,
      vrai: __g().save.gold,
      band: s ? s.textContent : '',
      pieces: document.querySelectorAll('#volC > *').length,
      pilule: !!pil && !!pil.querySelector('[data-mk=rec]')
    };
  });
  ok(
    'ensemble : le compteur finit sur le vrai total, plus de pièces, et l’annonce est la pilule avec la marque ✓',
    fin.aff === fin.vrai && fin.band === String(fin.vrai) && fin.pieces === 0 && fin.pilule,
    fin
  );
  const pil = await G(() => {
    const d = [...document.querySelectorAll('.ath-alertes > div')].find(d => /Récolte de la mine/.test(d.textContent));
    if (!d) return null;
    const q = d.getBoundingClientRect();
    return { x: q.x + q.width / 2, y: q.y + q.height / 2 };
  });
  if (pil) await p.touchscreen.tap(pil.x, pil.y);
  await W(500);
  ok(
    'ensemble : toucher l’annonce la ferme',
    !!pil &&
      !(await G(() =>
        [...document.querySelectorAll('.ath-alertes > div')].some(
          d => /Récolte de la mine/.test(d.textContent) && getComputedStyle(d).opacity > 0.5
        )
      ))
  );
  L = await liste();
  ok('la pastille « rec » de la mine est partie', !a(L, 'rec:bat:mine'), L);
  // ---- la taverne : un défi réussi → ✓ + bulle trophée ; toucher réclame tous les défis réussis
  await G(() => {
    const g = __g();
    g.save.q[0].p = g.save.q[0].n;
    g.save.q[2].p = g.save.q[2].n;
  });
  L = await liste();
  ok('deux défis réussis : « rec » sur la taverne avec n = 2', a(L, 'rec:bat:taverne:2'), L);
  await G(() => __g().lobSync());
  await W(300);
  ok(
    'bulle de la taverne avec l’icône trophée ; étiquette « 2 défis réussis »',
    await G(() => {
      const g = __g(),
        v = g.vilV.get(g.save.vil.find(B => B.t === 'taverne').id);
      return (
        !!document.querySelector('#pastC .past-b[data-k=taverne] svg') &&
        v.userData.lab.userData.past.phrase === '2 défis réussis'
      );
    })
  );
  await G(() => {
    __g().tavOpen();
  });
  await W(200);
  // V17.0 : le panneau commun des bâtiments (#batV). L'accueil : la ligne « Défis » porte ✓ ; la page Défis : chaque défi réussi porte ✓
  ok(
    'le panneau de la Taverne (#batV) : la ligne « Défis » porte la marque ✓, et la couche des bulles est cachée sous le panneau',
    await G(
      () =>
        document.querySelectorAll('#batV .pm-l[data-p=defis] .mk-p[data-mk=rec]').length === 1 &&
        document.querySelectorAll('#batV .pm-l .mk-p').length === 1 &&
        document.getElementById('pastC').hidden
    ),
    await G(() => document.querySelectorAll('#batV .mk-p').length)
  );
  await G(() => {
    __g().batAller('defis');
  });
  await W(500);
  ok(
    'la page Défis porte la marque ✓ sur chaque défi réussi (2), pas sur les autres',
    await G(() => document.querySelectorAll('#batV .bp-r .mk-p[data-mk=rec]').length === 2),
    await G(() => document.querySelectorAll('#batV .bp-r .mk-p').length)
  );
  await G(() => {
    __g().batFermer();
  });
  await devant('taverne');
  await W(600);
  const pt = await G(() => {
    const e = document.querySelector('#pastC .past-b[data-k=taverne]');
    if (!e || e.style.display === 'none') return null;
    const q = e.getBoundingClientRect();
    return { x: q.x + q.width / 2, y: q.y + q.height / 2 };
  });
  ok('devant la taverne, sa bulle est à l’écran', !!pt && pt.x > 0 && pt.x < 844 && pt.y > 0 && pt.y < 390, pt);
  const gq = await G(() => ({ g: __g().save.gold, qd: __g().save.qd }));
  if (pt) {
    await p.touchscreen.tap(pt.x, pt.y);
    await W(400);
  }
  const gq2 = await G(() => ({
    g: __g().save.gold,
    qd: __g().save.qd,
    q: __g().save.q.length,
    done: __g().save.q.filter(q => q.p >= q.n).length
  }));
  ok(
    'toucher la bulle de la taverne réclame les deux défis (130 + 130 = 260 or ; qd +2 ; trois défis de nouveau)',
    gq2.g - gq.g === 260 && gq2.qd - gq.qd === 2 && gq2.q === 3 && gq2.done === 0,
    [gq, gq2]
  );
  ok(
    'annonce « 2 défis réussis · +260 or · +20 renom »',
    await dit(/2 défis réussis · \+260 or · \+20 renom/),
    await G(() => window.__tt.slice(-4))
  );
  L = await liste();
  ok('plus de pastille sur la taverne', !a(L, 'rec:bat:taverne'), L);
  // ---- préparatif prêt (bourse du marchand) et affûtage : « rec » aussi ; récupérer par la fonction commune
  await G(() => {
    const g = __g();
    g.save.hv.s.marchand = 1;
    g.save.hv.s.armes = 1;
  });
  L = await liste();
  ok('bourse et affûtage prêts : deux « rec » (marchand, armes)', a(L, 'rec:bat:marchand') && a(L, 'rec:bat:armes'), L);
  await G(() => {
    const g = __g();
    g.pastRecuperer(g.save.vil.find(B => B.t === 'marchand'));
  });
  L = await liste();
  ok(
    'récupérer la bourse : save.boost = 1, la pastille du marchand part, celle de la salle d’armes reste',
    (await G(() => __g().save.boost)) === 1 && !a(L, 'rec:bat:marchand') && a(L, 'rec:bat:armes'),
    L
  );
  await G(() => {
    const g = __g();
    g.pastRecuperer(g.save.vil.find(B => B.t === 'armes'));
  });
  // ---- améliorable : de l'or, le Hall haut ; seule la règle d'upDraw compte
  await G(() => {
    const g = __g(),
      H = g.save.vil.find(B => B.t === 'hall');
    H.l = 5;
    g.save.gold = g.save.az = g.save.mb = 99999; // (ressources) améliorer coûte aussi de l'Alzium et du Marbrufle
    delete g.save.pv.up;
    g.pastLire();
  });
  const att = await G(() => {
    const g = __g();
    g.pastMaj();
    const ups = g
        .pastListe()
        .filter(q => q.sorte === 'up')
        .map(q => q.k)
        .sort(),
      att = g.save.vil
        .filter(
          B =>
            g.CAT[B.t].up &&
            (() => {
              const U = g.upWhy(B);
              return !U.mx && !U.why;
            })()
        )
        .map(B => B.t)
        .sort();
    return { ups, att };
  });
  ok(
    '« up » exactement sur les bâtiments que upWhy dit améliorables (le Hall, en retard sur le village, n’en a pas)',
    att.ups.length >= 3 && JSON.stringify(att.ups) === JSON.stringify(att.att) && !att.ups.includes('hall'),
    att
  );
  ok(
    'annonce « ↑ Le … peut passer au niveau 2 » à l’apparition',
    await dit(/peut passer au niveau 2/),
    await G(() => window.__tt.slice(-4))
  );
  await G(() => {
    const g = __g(),
      B = g.save.vil.find(B => B.t === 'marchand');
    g.batOuvrir('marchand', '', { B });
  });
  await W(150);
  // V17.0 : le panneau commun (#batV) : la flèche est sur la ligne « Améliorer » de l'accueil ; ouvrir la page Améliorer = vu
  const pan = await G(() => ({
    mk: document.querySelectorAll('#batV .pm-l[data-p=amel] .mk-p[data-mk=up]').length,
    autres: document.querySelectorAll('#batV .pm-l .mk-p').length,
    ouvert: !document.getElementById('batV').hidden
  }));
  ok(
    'le panneau du marchand porte la flèche ↑ sur sa ligne « Améliorer » (et sur elle seule)',
    pan.mk === 1 && pan.autres === 1 && pan.ouvert,
    pan
  );
  L = await liste();
  ok('l’accueil du panneau ouvert ne compte pas comme vu : la flèche du marchand reste', a(L, 'up:bat:marchand'), L);
  await G(() => {
    __g().batAller('amel');
  });
  await W(500);
  L = await liste();
  ok(
    'page Améliorer ouverte = vu : la flèche du marchand part, les autres restent',
    !a(L, 'up:bat:marchand') && L.filter(x => x.startsWith('up:')).length >= 2,
    L
  );
  await G(() => {
    __g().batAller('');
  });
  await W(500);
  ok(
    'de retour à l’accueil du panneau, la ligne « Améliorer » n’a plus sa flèche',
    await G(() => document.querySelectorAll('#batV .pm-l[data-p=amel] .mk-p').length === 0),
    await G(() => document.querySelectorAll('#batV .mk-p').length)
  );
  await G(() => {
    __g().batFermer();
  });
  await persiste();
  // une page neuve : le vu est gardé
  await p.close();
  p = await ouvre();
  const G2 = await G(() => {
    const g = __g();
    g.save.gold = g.save.az = g.save.mb = 99999; // (ressources) améliorer coûte aussi de l'Alzium et du Marbrufle
    const H = g.save.vil.find(B => B.t === 'hall');
    g.pastMaj();
    return {
      pv: JSON.stringify(g.save.pv.up),
      hall: H && H.l,
      up: g
        .pastListe()
        .filter(q => q.sorte === 'up')
        .map(q => q.k)
    };
  });
  ok(
    'page neuve : save.pv.up est gardé (le marchand vu), pas de flèche sur le marchand, les autres bâtiments en gardent une',
    /"marchand":1/.test(G2.pv) && !G2.up.includes('marchand') && G2.up.length >= 2,
    G2
  );
  // un nouveau niveau payable du même bâtiment : la flèche revient
  await G(() => {
    const g = __g(),
      B = g.save.vil.find(B => B.t === 'marchand');
    if (g.save.vil.find(B => B.t === 'hall').l < 5) g.save.vil.find(B => B.t === 'hall').l = 5;
    B.l = 2;
    g.pastMaj();
  });
  L = await liste();
  ok('le marchand passe niveau 2 : sa flèche revient (nouvelle possibilité : niveau 3)', a(L, 'up:bat:marchand'), L);
  // ---- nouveautés : campagne
  await G(() => {
    const g = __g();
    g.save.camp = { feu: 1 };
  });
  L = await liste();
  ok(
    'un niveau de campagne fini après la dernière visite : « new » sur le portail de L’Île',
    a(L, 'new:portail:ile'),
    L
  );
  ok(
    'la ligne « Partie » du menu du portail porte NEW (pastLigne) et la marque est dans le menu',
    await (async () => {
      await G(() => __g().portailOpen('ile'));
      await W(250);
      const r = await G(() => ({
        l: __g().pastLigne('ile', 'partie'),
        mk: !!document.querySelector('#start .pm-l[data-p=partie] .mk-p[data-mk=new]')
      }));
      return r.l === 'new' && r.mk;
    })()
  );
  await G(() => __g().PORTAILMENU.aller(document.getElementById('start'), 'partie'));
  await W(300);
  L = await liste();
  ok('ouvrir la page Partie du portail = vu : la nouveauté part', !a(L, 'new:portail:ile'), L);
  await G(() => {
    __g().PORTAILMENU.fermer(document.getElementById('start'));
    __g().save.camp = { feu: 2 };
  });
  L = await liste();
  ok('un niveau de plus : elle revient', a(L, 'new:portail:ile'), L);
  await G(() => __g().pastVu('camp', 'ile'));
  // ---- nouveau bâtiment après une évolution : sur le Hall, vu = le marteau
  await G(() => {
    const g = __g();
    g.save.evo = 2;
    g.pastVu('evo');
    g.save.evo = 3;
  });
  L = await liste();
  ok('l’évolution passe à 3 : « new » sur le Hall (nouveau bâtiment)', a(L, 'new:bat:hall'), L);
  ok('l’annonce dit « Nouveau bâtiment : … »', await dit(/Nouveau bâtiment : /), await G(() => window.__tt.slice(-4)));
  await G(() => __g().lobTool('marteau'));
  L = await liste();
  ok('le marteau pris en main = vu : la nouveauté part', !a(L, 'new:bat:hall'), L);
  await G(() => __g().lobTool('main'));
  // ---- une sauvegarde sans save.pv : rien de neuf pour « new », mais « up » compte
  await G(() => {
    const g = __g();
    delete g.save.pv;
    g.save.camp = { feu: 4 };
    g.save.evo = 3;
  });
  L = await liste();
  ok(
    'sans save.pv : la campagne et l’évolution déjà là comptent comme vues (rien de neuf), les flèches « up » existent',
    !a(L, 'new:') && a(L, 'up:'),
    L
  );
  // ---- le crew : un membre qui arrive → NEW sur Multi et Crew et îles ; vu = crewOpen
  await G(() => {
    const g = __g();
    g.CREW.home = true;
    g.CREW.code = 'ABCDEF';
    g.CREW.membres = { moi: { nom: 'Moi', role: 'chef' } };
  });
  L = await liste();
  ok('la première fois qu’on voit une île de crew, personne n’est « nouveau »', !a(L, 'new:crew'), L);
  await G(() => {
    __g().CREW.membres = { moi: { nom: 'Moi', role: 'chef' }, lea: { nom: 'Léa', role: 'membre' } };
  });
  await W(100);
  L = await liste();
  ok('Léa rejoint : « new » sur le crew', a(L, 'new:crew:crew'), L);
  ok('annonce « Léa a rejoint ton crew »', await dit(/Léa a rejoint ton crew/), await G(() => window.__tt.slice(-4)));
  await G(() => {
    for (const v of document.querySelectorAll('.veil')) v.hidden = true; // (l'écran « premier héros » revient quand l'évolution change : on le referme)
    __g().lobMapOpen();
  });
  await W(600); // (un toucher dans les 450 ms qui suivent l'ouverture de la carte est avalé exprès : lGuard)
  const mc = await G(() => ({
    multi: !!document.querySelector('#mapOpt [data-onglet=multi] .mk-p[data-mk=new]'),
    param: document.querySelector('#mapOpt [data-onglet=param] .mk-p')
  }));
  ok('le menu de la carte : la ligne « Multi » porte NEW', mc.multi && !mc.param, mc);
  await tape('#mapOpt [data-onglet=multi]');
  await W(250);
  ok(
    'la page Multi : la ligne « Crew et îles » porte NEW',
    await G(() => !!document.querySelector('#mapOpt [data-a=crew] .mk-p[data-mk=new]'))
  );
  await tape('#mapOpt [data-a=crew]');
  await W(300);
  L = await liste();
  ok('ouvrir « Crew et îles » (crewOpen) = vu : la nouveauté part', !a(L, 'new:crew'), L);
  await G(() => {
    document.getElementById('crewV').hidden = true;
    document.getElementById('mapV').hidden = true;
  });
  // ---- les droits : membre sans flèche, adjoint avec (en visite d'une île de crew)
  await G(() => {
    const g = __g();
    g.CREW.home = false;
    g.CREW.code = '';
    g.CREW.membres = {};
    g.VISIT.on = true;
    g.VISIT.mine = { vil: JSON.parse(JSON.stringify(g.save.vil)), evo: g.save.evo };
    g.CREW.on = true;
    g.CREW.code = 'ZZZZZZ';
    g.CREW.role = 'membre';
  });
  await W(100);
  L = await liste();
  ok('en visite d’une île de crew comme simple membre : aucune flèche verte (« up »)', !a(L, 'up:'), L);
  await G(() => {
    __g().CREW.role = 'adjoint';
  });
  L = await liste();
  ok('adjoint : les flèches vertes sont là (il bâtit)', a(L, 'up:'), L);
  await G(() => {
    __g().CREW.role = 'chef';
  });
  L = await liste();
  ok('chef : aussi', a(L, 'up:'), L);
  await G(() => {
    const g = __g();
    g.CREW.on = false;
    g.CREW.role = '';
    g.CREW.code = '';
    g.VISIT.on = false;
    g.VISIT.mine = null;
  });
  await W(100);
  L = await liste();
  ok('de retour chez soi : les flèches reviennent, rien de la visite ne reste', a(L, 'up:'), L);
  // ---- la mini-carte et la grande carte dessinent les marques
  await G(() => {
    const g = __g();
    g.save.hv.s.musee = 200;
    window.__marques = [];
    const o = g.ATH.dessineMarque;
    g.ATH.dessineMarque = function (...q) {
      window.__marques.push(q[1]);
      return o.apply(this, q);
    };
    g.pastMaj();
    g.lobMini(document.getElementById('mini').getContext('2d'), 208);
    g.lobMini(document.getElementById('mapC').getContext('2d'), 720, true);
    g.ATH.dessineMarque = o;
  });
  const mm = await G(() => window.__marques);
  ok(
    'mini-carte et grande carte : les marques ✓ (rec) et ↑ (up) sont dessinées à la place des carrés',
    mm.includes('rec') && mm.includes('up') && mm.length >= 4,
    mm
  );
  // ---- le réglage « Pastilles : oui / non »
  await G(() => {
    for (const v of document.querySelectorAll('.veil')) v.hidden = true;
    __g().lobMapOpen();
  });
  await W(600);
  await tape('#mapOpt [data-onglet=param]');
  await W(250);
  ok(
    'Paramètres : la ligne « Pastilles » vaut « oui » au départ',
    (await G(() => document.querySelector('#mapOpt [data-a=past] b').textContent)) === 'oui'
  );
  await tape('#mapOpt [data-a=past]');
  await W(300);
  const non = await G(() => ({
    v: document.querySelector('#mapOpt [data-a=past] b').textContent,
    s: __g().save.past,
    n: __g().pastListe().length,
    b: document.querySelectorAll('#pastC .past-b').length,
    ls: JSON.parse(localStorage.getItem('ile5-save')).past,
    hv: (() => {
      const g = __g();
      return g.vilV.get(g.save.vil.find(B => B.t === 'musee').id).userData.hv.visible;
    })()
  }));
  ok(
    '« non » : save.past = false (gardé), plus aucune pastille ni bulle, et l’ancienne étiquette « à ramasser » revient pour le musée',
    non.v === 'non' && non.s === false && non.n === 0 && non.b === 0 && non.ls === false && non.hv === true,
    non
  );
  ok(
    'pastilles à non : on récupère toujours dans les panneaux (hvTake marche)',
    await G(() => {
      const g = __g(),
        B = g.save.vil.find(B => B.t === 'musee'),
        o = g.save.gold;
      return g.hvTake(g.hvB('musee')) && g.save.gold > o;
    })
  );
  await p.close();
  p = await ouvre();
  ok('page neuve : le réglage « non » est gardé', (await G(() => __g().save.past)) === false);
  await G(() => {
    for (const v of document.querySelectorAll('.veil')) v.hidden = true;
    __g().lobMapOpen();
  });
  await W(600);
  await tape('#mapOpt [data-onglet=param]');
  await W(250);
  await tape('#mapOpt [data-a=past]');
  await W(300);
  ok(
    'retour à « oui » : save.past absent',
    await G(
      () => document.querySelector('#mapOpt [data-a=past] b').textContent === 'oui' && __g().save.past === undefined
    )
  );
  ok('aucune erreur dans la console', errs.length === 0, errs);
  console.log(bad ? `${n} vérifs, ${bad} RATÉ(S)` : `${n} ok, 0 raté`);
  await b.close();
  process.exit(bad ? 1 : 0);
})();
