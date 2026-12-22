// test des îles d'essai (agent « essais », commande claude/prompt-iles-essai.md, contrat docs/ILES-ESSAI-CONTRAT.md, parties A et B) : deux téléphones sur le faux serveur (tests/fauxnuage.js),
// Fred (mode DEV, le mot secret du test) et son pote, le sélecteur d'île allumé (window.__nosel = false). Les points de « C'est fini quand » :
//  10. une sauvegarde d'avant se charge sans rien perdre ni changer ; 1. sans le mot, ni pastille DEV ni « + Nouvelle île d'essai » (« Ce n'est pas le mot ») ; avec, les deux ;
//  2. Île neuve, Copie de mon île (un autre code, la marque essai sur le serveur), Tout au maximum ; 8. un adjoint bâtit sur sa vraie île pendant qu'il est sur une île d'essai, et sur l'île d'essai pendant
//  qu'il est sur sa vraie île : il le retrouve en revenant ; 3. or, village, Dernier Toit à part ; 4. il rouvre l'appli sur une île d'essai : le sélecteur, l'île comme il l'a laissée ;
//  7. l'île d'essai devient un crew céleste, le pote la rejoint avec le code, lit le message, y joue avec un perso d'essai (ses dons en sortent, son vrai perso ne bouge pas) ; 6. le ✕ (téléphone et serveur),
//  pas de ✕ sur la vraie île ; l'île jetée : le perso d'essai du pote aussi (« n'existe plus »).
// usage : node tests/runessai.js   (≈ 2 min)   REGLES=1 : les règles du serveur (docs/firebase-regles.json) ; REGLES=ancien : les mêmes sans la ligne `essai` (les règles d'avant)
// Changer d'île recharge la page : ESSAI.aller sans recharger (window.__sansRecharger), puis le rechargement du test (helper `recharge` du socle, tests/runbascule.js).
require('./en-http.js'); // le stockage tient au rechargement
const { chromium } = require('playwright');
const path = require('path');
const crypto = require('crypto');
const faux = require('./fauxnuage.js');
const MOT = 'citron-vert-42',
  EMP = crypto.createHash('sha256').update(MOT).digest('hex');
(async () => {
  const T0 = Date.now(),
    PORT = 19900 + Math.floor(Math.random() * 90);
  let regles;
  if (process.env.REGLES === 'ancien') {
    regles = JSON.parse(JSON.stringify(require('../docs/firebase-regles.json')));
    delete regles.rules.iles.$ile.essai;
  } else if (process.env.REGLES) regles = require('../docs/firebase-regles.json');
  const srv = faux(PORT, regles ? { regles } : undefined),
    b = await chromium.launch(),
    errs = [];
  await srv.pret;
  let bad = 0;
  const ok = (n, c, d) => {
    if (!c) bad++;
    console.log((c ? 'ok  ' : 'RATÉ ') + n + (c || d === undefined ? '' : ' — ' + JSON.stringify(d).slice(0, 700)));
  };
  const mk = async name => {
    const ctx = await b.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true });
    const p = await ctx.newPage();
    p.on('pageerror', e => errs.push(name + ' ERREUR ' + e.message.slice(0, 300)));
    p.on('console', m => {
      if (m.type() === 'error' && !/ERR_|Failed to load|net::|GLB packs|EventSource|401|403|Permission/.test(m.text()))
        errs.push(name + ' console ' + m.text().slice(0, 300));
    });
    await p.addInitScript(
      ([port, nm, emp]) => {
        if (!localStorage.getItem('ile5-save')) localStorage.setItem('ile5-save', '{"shards":300,"lv":{},"hwAll":1}');
        if (!localStorage.getItem('ile5-nom')) localStorage.setItem('ile5-nom', nm);
        window.__nuage = { auth: 'http://127.0.0.1:' + port + '/auth', db: 'http://127.0.0.1:' + port + '/db' };
        window.__nosel = false; // le sélecteur d'île s'ouvre comme sur le téléphone
        window.__nohv = true;
        window.__essaiEmpreinte = emp; // le mot du test (le vrai n'est écrit nulle part)
        window.__sansRecharger = true; // le test recharge lui-même (recharge)
        // poser des caisses payées 10 or (comme runcrew)
        window.__poseOr = k => {
          const g = __g();
          let q = null;
          for (let z = 20; z < 90 && !q; z += 4)
            for (let x = -100; x < 100; x += 4)
              if (!g.vilWhy(k, x, z, false)) {
                q = [x, z];
                break;
              }
          if (!q || !g.matPayer({ or: 10 }, 'Caisses')) return false;
          const B = g.vilPlace(k, q[0], q[1], 0);
          if (B && !g.save.dev) B.c = 10;
          g.persist();
          return !!B;
        };
      },
      [PORT, name, EMP]
    );
    await p.goto('file://' + path.resolve('construit/test.html'));
    await p.waitForFunction(() => typeof __g === 'function' && __g().save, null, { timeout: 60000 });
    await p.waitForTimeout(700);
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
    },
    // (le socle, tests/runbascule.js) recharger sans se faire avoir par Chromium (il vide parfois le stockage des pages file://)
    recharge = async p => {
      const dump = await G(p, () => {
        localStorage.setItem('zz-nonce', String(Math.random()));
        const d = JSON.stringify(Object.fromEntries(Object.entries(localStorage)));
        Storage.prototype.setItem = Storage.prototype.removeItem = () => {};
        return d;
      });
      for (let i = 0; i < 6; i++) {
        await p.reload();
        await p.waitForFunction(() => typeof __g === 'function' && __g().save, null, { timeout: 60000 });
        await p.waitForTimeout(900);
        if (await G(p, d => localStorage.getItem('zz-nonce') === JSON.parse(d)['zz-nonce'], dump)) break;
        console.log('  (stockage vidé par Chromium au rechargement : remis)');
        await G(
          p,
          d => {
            localStorage.clear();
            for (const [k, v] of Object.entries(JSON.parse(d))) localStorage.setItem(k, v);
            Storage.prototype.setItem = Storage.prototype.removeItem = () => {};
          },
          dump
        );
      }
      await p.waitForTimeout(1200);
    },
    // un geste qui change de sauvegarde (essaiAller), puis le rechargement
    bascule = async (p, f, a) => {
      await G(p, f, a);
      const fait = await att(
        () => G(p, () => window.__bascule === true && !localStorage.getItem('ile5-bascule')),
        8000
      );
      if (!fait) return false;
      await recharge(p);
      return true;
    },
    clic = (p, s) =>
      G(
        p,
        s => {
          const e = document.querySelector(s);
          if (!e) return false;
          e.click();
          return true;
        },
        s
      ),
    selTxt = p => G(p, () => document.getElementById('selV').innerText.replace(/\s+/g, ' ')),
    sel = p =>
      G(p, () => {
        const el = document.getElementById('selV');
        return {
          vis: !el.hidden,
          devb: !!el.querySelector('.sel-devb'),
          pless: !!el.querySelector('.sel-pless'),
          cartes: [...el.querySelectorAll('.sel-carte[data-k]')].map(c => ({
            k: c.dataset.k,
            dv: c.classList.contains('dv'),
            x: !!c.querySelector('.sel-enl'),
            txt: c.innerText.replace(/\s+/g, ' ')
          }))
        };
      }),
    ouvreSel = async p => {
      await G(p, () => __g().selOuvrir({ enJeu: true, force: true }));
      await p.waitForTimeout(300);
    },
    lire = (p, c) => G(p, c => __g().NUAGE.lire(c), c),
    st = p =>
      G(p, () => {
        const g = __g(),
          s = g.save;
        return {
          act: ESSAI.actif(),
          gold: s.gold,
          evo: s.evo,
          n: s.vil.length,
          caisses: s.vil.filter(B => B.t === 'caisses').length,
          mon: s.monCrew || '',
          crews: (s.crews || []).map(c => c.c),
          on: g.CREW.on,
          home: g.CREW.home,
          code: g.CREW.code,
          role: g.CREW.role,
          uid: g.NUAGE.uid,
          dt: localStorage.getItem('dernier-toit-v1'),
          sel: g.SEL.ouvert,
          dep: g.SEL.depart,
          membres: Object.keys(g.CREW.membres || {})
        };
      }),
    encart = p => G(p, () => document.querySelector('#encart').innerText.replace(/\s+/g, ' '));
  const A = await mk('Fred'),
    P = await mk('Pote');
  ok(
    'les deux téléphones ont le code de leur vraie île',
    await att(async () => (await st(A)).mon && (await st(P)).mon, 20000)
  );
  const vcode = (await st(A)).mon,
    aUid = (await st(A)).uid,
    pUid = (await st(P)).uid;
  // la vraie île de Fred : 7777 or, sa sauvegarde de Dernier Toit, un crew céleste
  await G(A, () => {
    const g = __g();
    g.save.gold = 7777;
    g.persist();
    localStorage.setItem('dernier-toit-v1', '{"vraie":1}');
  });
  await G(A, () => __g().crewDevenir('Crew de Fred'));
  ok(
    'la vraie île de Fred devient un crew céleste',
    await att(() => G(A, () => !!(__g().CR.hv && __g().CR.hv.celeste === 1)))
  );
  // ---------- 10. une sauvegarde d'avant (rien d'une île d'essai) : rien de perdu, rien de changé ----------
  {
    const k = () =>
      G(A, () => {
        const s = JSON.parse(localStorage.getItem('ile5-save'));
        return JSON.stringify([s.gold, s.monCrew, s.evo, s.vil, s.hl, s.wl, s.sh, s.crews, s.invites, s.hown, s.inv]);
      });
    const avant = await k();
    await recharge(A);
    const apres = await k(),
      cles = await G(A, () => Object.keys(localStorage).filter(c => /^ile5-(slot|actif|essais|bascule|apres)/.test(c)));
    ok(
      '10. une sauvegarde d’avant rechargée : la même (or, code, village, héros, armes…), rien d’une île d’essai',
      avant === apres && !cles.length && (await st(A)).act === '',
      { cles, egal: avant === apres }
    );
    ok('10. le sélecteur s’ouvre comme avant à l’ouverture de l’appli', (await st(A)).sel && (await st(A)).dep);
  }
  // le pote rejoint le crew de Fred avec son vrai perso ; Fred le nomme adjoint
  await G(P, () => {
    const g = __g();
    g.save.gold = 5555;
    g.persist();
    localStorage.setItem('dernier-toit-v1', '{"pote":1}');
  });
  await G(P, c => __g().crewRejoindre(c), vcode);
  ok(
    'le pote rejoint le crew de Fred (vraie île, vrai perso)',
    await att(async () => (await st(P)).on && (await st(P)).code === vcode)
  );
  ok('Fred voit son pote', await att(async () => (await st(A)).membres.includes(pUid)));
  await G(A, u => __g().crewRole(u, 'adjoint'), pUid);
  await G(P, () => __g().crewRetour());
  // ---------- 1. le mode DEV et le mot secret ----------
  await G(A, () => {
    const g = __g();
    g.save.dev = g.save.devOk = true;
    g.persist();
  });
  await ouvreSel(A);
  {
    const s = await sel(A);
    ok('1. DEV sans le mot : ni pastille DEV ni « + Nouvelle île d’essai »', s.vis && !s.devb && !s.pless, s);
  }
  await G(A, () => {
    __g().selFermer();
    __g().save.devOng = 'tq'; // (V25.5) l'onglet Technique
    __g().ldevDraw();
    document.getElementById('lDevP').hidden = false;
  });
  const mot = async m => {
    await G(A, m => (document.getElementById('lDevMot').value = m), m);
    await clic(A, '#lDevP [data-e="mot"]');
    await A.waitForTimeout(300);
    return G(A, () => ({ ok: ESSAI.motOk(), txt: document.getElementById('lDevP').innerText.replace(/\s+/g, ' ') }));
  };
  {
    const r0 = await G(A, () => document.getElementById('lDevP').innerText.replace(/\s+/g, ' '));
    const r = await mot('pas-le-bon');
    ok(
      '1. le menu DEV : la ligne « Îles d’essai » et son champ ; un mauvais mot : « Ce n’est pas le mot », rien de plus',
      /Îles d’essai/.test(r0) &&
        !!(await G(A, () => document.getElementById('lDevMot'))) &&
        !r.ok &&
        /Ce n.est pas le mot/.test(r.txt),
      r
    );
    const r2 = await mot(MOT);
    const tout = await G(A, () => JSON.stringify(Object.entries(localStorage)));
    ok(
      '1. le bon mot est gardé (son empreinte seulement, le mot nulle part)',
      r2.ok && !tout.includes(MOT) && /Le mot est tapé/.test(r2.txt),
      r2
    );
  }
  await G(A, () => (document.getElementById('lDevP').hidden = true));
  await ouvreSel(A);
  {
    const s = await sel(A),
      t = await selTxt(A);
    ok(
      '1. DEV et le mot : la pastille DEV, « + Nouvelle île d’essai » (Île neuve, Copie de mon île, Tout au maximum)',
      s.devb &&
        s.pless &&
        /Nouvelle île d’essai/.test(t) &&
        /Île neuve/.test(t) &&
        /Copie de mon île/.test(t) &&
        /Tout au maximum/.test(t),
      s
    );
  }
  await ouvreSel(P);
  {
    const s = await sel(P);
    ok('1. le pote (sans DEV ni mot) : rien de nouveau', !s.devb && !s.pless && s.cartes.length === 2, s);
  }
  await G(P, () => __g().selFermer());
  // ---------- 2. les trois départs ----------
  ok('2. « Île neuve » change d’île', await bascule(A, () => __g().selAction('ecreer:neuve')));
  {
    const s = await st(A);
    ok(
      '2. île neuve : sauvegarde à part (e1), comme un nouveau joueur (300 or, évolution 1, le Hall), pas de sélecteur en arrivant, pas de Dernier Toit',
      s.act === 'e1' && s.gold === 300 && s.evo === 1 && s.n > 0 && !s.sel && s.dt === null && !s.mon,
      s
    );
    ok(
      '2. l’encart en jeu porte « ÎLE D’ESSAI »',
      await att(async () => /ÎLE D.ESSAI/.test(await encart(A)), 3000),
      await encart(A)
    );
  }
  ok('2. l’île neuve reçoit son code', await att(async () => (await st(A)).mon, 20000));
  const c1 = (await st(A)).mon;
  {
    const i = await lire(A, 'iles/' + c1),
      e = await G(A, () => ESSAI.info('e1'));
    ok(
      '2. sur le serveur : la marque essai (et dans l’entrée du chef), son nom d’essai, un autre code que la vraie île ; le code noté dans la liste',
      i &&
        i.essai === 1 &&
        i.membres[aUid].essai === 1 &&
        i.nom === 'Essai 1 · île neuve' &&
        c1 !== vcode &&
        e.code === c1,
      { essai: i && i.essai, nom: i && i.nom, e }
    );
  }
  await ouvreSel(A);
  ok('2. « Copie de mon île » change d’île', await bascule(A, () => __g().selAction('ecreer:copie')));
  const vraieN = await G(A, () => JSON.parse(localStorage.getItem('ile5-slot/vraie/ile5-save')).vil.length);
  {
    const s = await st(A);
    ok(
      '2. copie : e2, l’or, le village et Dernier Toit de la vraie île, sans crews',
      s.act === 'e2' && s.gold === 7777 && s.n === vraieN && s.dt === '{"vraie":1}' && !s.crews.length,
      s
    );
  }
  ok('2. la copie reçoit un autre code', await att(async () => (await st(A)).mon, 20000));
  const c2 = (await st(A)).mon;
  ok(
    '2. copie : un code à elle, marquée essai',
    c2 !== vcode && c2 !== c1 && (await lire(A, 'iles/' + c2 + '/essai')) === 1
  );
  // 3. sur l'île d'essai : il dépense, bâtit, joue une partie de Dernier Toit
  await G(A, () => {
    const g = __g();
    g.save.dev = false; // (le mode DEV pose gratuitement)
    __poseOr('caisses');
    g.save.dev = true;
    g.persist();
    localStorage.setItem('dernier-toit-v1', '{"essai":2}');
  });
  const e2 = await st(A);
  ok('3. sur la copie : il bâtit (−10 or)', e2.gold === 7767 && e2.caisses === 1, e2);
  await ouvreSel(A);
  ok('2. « Tout au maximum » change d’île', await bascule(A, () => __g().selAction('ecreer:max')));
  {
    const r = await G(A, () => {
      const g = __g(),
        s = g.save;
      return {
        act: ESSAI.actif(),
        evo: s.evo,
        n: s.vil.length,
        bat: s.vil.filter(o => g.CAT[o.t].up).every(o => g.lvOf(o) === (g.CAT[o.t].mx || 3)),
        heros: g.HEROS.every(h => g.hOk(h) && g.HT[h].nodes.every(n => s.hl[h][n.id] === n.max)),
        armes: g.ARMES.every(w => g.wOk(w) && g.armNodes(w).every(n => s.wl[w][n.id] === n.max)),
        gold: s.gold,
        az: s.az
      };
    });
    ok(
      '2. tout au maximum : évolution 6, village au niveau de l’île, bâtiments, héros et armes au maximum, beaucoup d’or et de ressources',
      r.act === 'e3' && r.evo === 6 && r.n > 10 && r.bat && r.heros && r.armes && r.gold >= 100000 && r.az >= 20000,
      r
    );
  }
  // ---------- 8 (a). pendant qu'il est sur une île d'essai, l'adjoint bâtit sur sa vraie île ----------
  await G(P, c => __g().crewAller(c), vcode);
  ok(
    '8. le pote (adjoint) va sur la vraie île de Fred',
    await att(async () => (await st(P)).on && (await st(P)).role === 'adjoint')
  );
  const nv0 = (await lire(P, 'iles/' + vcode + '/ile/v')).length;
  await G(P, () => __poseOr('caisses'));
  ok(
    '8. il y bâtit (publié)',
    await att(async () => (await lire(P, 'iles/' + vcode + '/ile/v')).length === nv0 + 1, 8000)
  );
  await G(P, () => __g().crewRetour());
  await ouvreSel(A);
  {
    const s = await sel(A);
    ok(
      'sur une île d’essai, le sélecteur : la vraie île (sans ✕), ses trois îles d’essai (bord bleu ; pas de ✕ sur celle où il est), la pastille DEV',
      s.devb &&
        s.cartes.map(c => c.k).join() === 'moi,e1,e2,e3' &&
        !s.cartes[0].x &&
        s.cartes[1].x &&
        s.cartes[2].x &&
        !s.cartes[3].x &&
        s.cartes.slice(1).every(c => c.dv && /ÎLE D.ESSAI/.test(c.txt) && /sauvegarde à part/.test(c.txt)) &&
        /Crew de Fred/.test(s.cartes[0].txt),
      s
    );
  }
  ok('retour sur la vraie île', await bascule(A, () => __g().selAction('go:moi')));
  {
    ok(
      '8. de retour sur sa vraie île, il retrouve ce que l’adjoint a bâti',
      await att(async () => (await st(A)).caisses === 1, 10000),
      await st(A)
    );
    const s = await st(A);
    ok(
      '3. sa vraie île : son or (7777), son village, sa sauvegarde de Dernier Toit n’ont pas bougé',
      s.act === '' && s.gold === 7777 && s.n === vraieN + 1 && s.dt === '{"vraie":1}' && s.mon === vcode,
      s
    );
    ok('l’encart de la vraie île n’a pas la pastille', !/ÎLE D.ESSAI/.test(await encart(A)));
    const srv = await lire(A, 'iles/' + vcode + '/ile/v');
    await A.waitForTimeout(1500);
    ok(
      '8. il n’a pas réécrit par-dessus le travail de l’adjoint',
      (await lire(A, 'iles/' + vcode + '/ile/v')).length === srv.length && srv.length === nv0 + 1
    );
  }
  await ouvreSel(A);
  {
    const s = await sel(A);
    ok(
      'les mêmes cartes depuis la vraie île',
      s.cartes.map(c => c.k).join() === 'moi,e1,e2,e3' && !s.cartes[0].x && s.cartes.slice(1).every(c => c.x),
      s
    );
  }
  // ---------- 7. l'île d'essai devient un crew céleste ; le pote la rejoint avec le code ----------
  ok('Fred va sur sa copie', await bascule(A, () => __g().selAction('go:e2')));
  ok(
    '3. la copie est comme il l’a laissée',
    (await st(A)).gold === 7767 && (await st(A)).caisses === 1 && (await st(A)).dt === '{"essai":2}',
    await st(A)
  );
  await att(async () => await G(A, () => !!__g().CR.hv), 8000);
  await G(A, () => __g().crewDevenir('Essai Crew'));
  ok(
    '7. l’île d’essai devient un crew céleste',
    await att(async () => (await lire(A, 'iles/' + c2 + '/celeste')) === 1)
  );
  await ouvreSel(P);
  await G(P, c => (document.getElementById('selCode').value = c), c2);
  await clic(P, '#selV [data-a="rejoindre"]');
  ok('7. le pote tape le code : la question', await att(() => G(P, () => !!__g().ESS.q), 8000));
  {
    const t = await selTxt(P);
    ok(
      '7. « C’est une île d’essai. Tu y joues avec un perso d’essai : ton vrai perso ne bouge pas. » (Y aller / Annuler)',
      /C.est une île d.essai\. Tu y joues avec un perso d.essai : ton vrai perso ne bouge pas\./.test(t) &&
        /Y aller/.test(t) &&
        /Annuler/.test(t) &&
        (await st(P)).act === '',
      t
    );
  }
  const pOr = (await st(P)).gold; // (son vrai or : il a payé 10 or de caisses sur l'île de Fred)
  ok('7. « Y aller » : son perso d’essai', await bascule(P, () => __g().selAction('eq:oui')));
  ok(
    '7. le pote est sur l’île d’essai, membre',
    await att(async () => (await st(P)).on && (await st(P)).code === c2, 10000),
    await st(P)
  );
  {
    const s = await st(P),
      e = await G(P, () => ESSAI.essai());
    ok(
      '7. avec un perso d’essai (copie de son vrai perso : son or ; pas de village à lui, pas d’île à lui)',
      s.act === 'p1' && e.sorte === 'pote' && e.code === c2 && s.gold === pOr && !s.mon,
      { s, e }
    );
  }
  await G(P, () => __g().crewCotiser(1000));
  {
    const s = await st(P);
    ok(
      '7. ses dons à la caisse sortent du perso d’essai',
      s.gold === pOr - 1000 && (await att(async () => (await lire(P, 'iles/' + c2 + '/dons/' + pUid)) === 1000)),
      s
    );
  }
  ok('Fred voit le pote dans son crew d’essai', await att(async () => (await st(A)).membres.includes(pUid), 8000));
  await G(A, u => __g().crewRole(u, 'adjoint'), pUid);
  // ---------- 4. il ferme l'appli sur l'île d'essai et la rouvre ----------
  await recharge(A);
  {
    const s = await st(A);
    ok(
      '4. rouverte sur l’île d’essai : le sélecteur s’ouvre, l’île est comme il l’a laissée',
      s.act === 'e2' && s.sel && s.dep && s.gold === 7767 && s.caisses === 1 && s.dt === '{"essai":2}',
      s
    );
  }
  await G(A, () => __g().selAction('go:e2'));
  ok('4. « Y aller » sur l’île chargée : on y reste', !(await st(A)).sel && (await st(A)).act === 'e2');
  // ---------- 3 (l'inverse) et 8 (b). sur sa vraie île ; l'adjoint bâtit sur l'île d'essai ----------
  ok('Fred retourne sur sa vraie île', await bascule(A, () => __g().selAction('go:moi')));
  {
    const s = await st(A);
    ok(
      '3. sa vraie île n’a rien de la copie (or, village, Dernier Toit)',
      s.act === '' && s.gold === 7777 && s.n === vraieN + 1 && s.dt === '{"vraie":1}',
      s
    );
  }
  await att(async () => (await st(P)).role === 'adjoint', 6000);
  const nv2 = (await lire(P, 'iles/' + c2 + '/ile/v')).length;
  await G(P, () => __poseOr('caisses'));
  ok(
    '8. le pote (adjoint, perso d’essai) bâtit sur l’île d’essai',
    await att(async () => (await lire(P, 'iles/' + c2 + '/ile/v')).length === nv2 + 1, 8000)
  );
  ok('Fred retourne sur sa copie', await bascule(A, () => __g().selAction('go:e2')));
  ok(
    '8. il retrouve ce que l’adjoint a bâti sur l’île d’essai',
    await att(async () => (await st(A)).caisses === 2, 10000),
    await st(A)
  );
  // ---------- 7 (fin). le pote rentre : son vrai perso n'a pas bougé ; sa carte ----------
  await ouvreSel(P);
  {
    const s = await sel(P),
      c = s.cartes.find(c => c.k === 'p1');
    ok(
      '7. la carte du pote : « ÎLE D’ESSAI » et son rôle',
      !!c && c.dv && /ÎLE D.ESSAI/.test(c.txt) && /ADJOINT|MEMBRE/.test(c.txt),
      s
    );
  }
  ok('le pote retourne sur sa vraie île', await bascule(P, () => __g().selAction('go:moi')));
  {
    const s = await st(P);
    ok(
      '7. son vrai perso n’a pas bougé (son or, Dernier Toit)',
      s.act === '' && s.gold === pOr && s.dt === '{"pote":1}' && s.mon,
      s
    );
    await ouvreSel(P);
    const t = await sel(P);
    ok(
      '7. depuis sa vraie île, la carte de l’île d’essai est là (avec ✕)',
      t.cartes.some(c => c.k === 'p1' && c.x && c.dv),
      t
    );
  }
  // ---------- 6. le ✕ ----------
  await ouvreSel(A);
  await clic(A, '#selV [data-a="ejet:e1"]');
  {
    const t = await selTxt(A);
    ok(
      '6. le ✕ demande : « Jeter l’île d’essai « Essai 1 · île neuve » ? Elle sera effacée pour de bon. »',
      /Jeter l.île d.essai « Essai 1 · île neuve » \? Elle sera effacée pour de bon\./.test(t),
      t
    );
  }
  await clic(A, '#selV [data-a="ej:oui"]');
  ok(
    '6. jetée : du téléphone (liste et sauvegarde) et du serveur',
    await att(async () => {
      const r = await G(A, () => ({
        L: ESSAI.liste().map(o => o.id),
        k: Object.keys(localStorage).filter(k => k.startsWith('ile5-slot/e1/'))
      }));
      return (
        !r.L.includes('e1') &&
        !r.k.length &&
        (await lire(A, 'iles/' + c1)) === null &&
        (await lire(A, 'joueurs/' + aUid + '/iles/' + c1)) === null
      );
    }, 8000)
  );
  // l'île d'essai du pote jetée par son chef : son perso d'essai aussi
  ok('Fred retourne sur sa vraie île', await bascule(A, () => __g().selAction('go:moi')));
  await ouvreSel(A);
  await clic(A, '#selV [data-a="ejet:e2"]');
  await clic(A, '#selV [data-a="ej:oui"]');
  ok(
    '6. la copie (crew d’essai) jetée du serveur',
    await att(async () => (await lire(A, 'iles/' + c2)) === null, 8000)
  );
  await ouvreSel(P);
  ok(
    'B. l’île d’essai jetée : le perso d’essai du pote est jeté (« L’île d’essai « … » n’existe plus »)',
    (await att(async () => !(await G(P, () => ESSAI.liste().length)), 10000)) &&
      /n.existe plus/.test(await G(P, () => document.getElementById('toast').textContent)),
    await G(P, () => [ESSAI.liste(), document.getElementById('toast').textContent])
  );
  ok('aucune erreur dans les pages', errs.length === 0, errs);
  console.log((bad ? bad + ' RATÉ(S)' : 'tout est ok') + ' · ' + Math.round((Date.now() - T0) / 1000) + ' s');
  await b.close();
  srv.fermer();
  process.exit(bad ? 1 : 0);
})().catch(e => {
  console.error(e);
  process.exit(1);
});
