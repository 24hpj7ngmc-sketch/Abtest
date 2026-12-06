// test des autres fenêtres au modèle du menu des portails (V16.8, bâtiments, agent F) : le Guide, le salon (netOpen), « Crew et îles », le choix du premier héros, le renom de l'île, et le haut de l'écran des arbres.
// Pour chacune : elle s'ouvre au nouveau modèle (carte .pm-carte, « ‹ Retour » sur les pages), ✕ ferme (sauf le premier héros : choix obligatoire), l'action principale marche, tout tient sans défiler en 844 × 390
// et en 667 × 375 (une liste qui défile dans sa partie du milieu est permise : elle est dite). Captures : shots/fen-<nom>.png (844 × 390).   usage : node tests/runfenetres.js   (≈ 1 min)   mktest.sh avant
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');
const faux = require('./fauxnuage.js');
(async () => {
  fs.mkdirSync('shots', { recursive: true });
  const PORT = 19900 + Math.floor(Math.random() * 90),
    srv = faux(PORT),
    b = await chromium.launch(),
    errs = [];
  await srv.pret;
  let bad = 0;
  const ok = (n, c, x) => {
    if (!c) bad++;
    console.log((c ? 'ok  ' : 'RATÉ ') + n + (c || x === undefined ? '' : ' ' + JSON.stringify(x)));
  };
  // save : texte de sauvegarde (null = aucune : une sauvegarde neuve, le premier héros est à choisir) ; nuage : le faux serveur du crew
  const mk = async (W, H, save, nuage) => {
    const ctx = await b.newContext({
      viewport: { width: W, height: H },
      deviceScaleFactor: W === 844 ? 2 : 1,
      hasTouch: true,
      isMobile: true
    });
    const p = await ctx.newPage();
    p.on('pageerror', e => errs.push(W + ' ERREUR ' + e.message.slice(0, 300)));
    await p.addInitScript(
      ([s, port, nu]) => {
        if (s && !localStorage.getItem('ile5-save')) localStorage.setItem('ile5-save', s);
        if (!localStorage.getItem('ile5-nom')) localStorage.setItem('ile5-nom', 'Fred');
        window.__nuage = nu
          ? { auth: 'http://127.0.0.1:' + port + '/auth', db: 'http://127.0.0.1:' + port + '/db' }
          : false;
        window.__nohv = true;
        window.__noguide = true;
      },
      [save, PORT, !!nuage]
    );
    await p.goto('file://' + path.resolve('construit/test.html'));
    await p.waitForTimeout(1800);
    await p.evaluate(() => {
      for (const v of document.querySelectorAll('.veil')) v.hidden = true;
    });
    return p;
  };
  const SAVE = '{"shards":300,"lv":{},"hwAll":1,"gold":500}';
  for (const [W, H] of [
    [844, 390],
    [667, 375]
  ]) {
    const T = W + '×' + H + ' · ',
      big = W === 844,
      shot = (p, n) => (big ? p.screenshot({ path: 'shots/fen-' + n + '.png' }) : null);
    const p = await mk(W, H, SAVE);
    const G = (f, a) => p.evaluate(f, a),
      tap = async (s, w) => {
        await p.locator(s).first().tap();
        await p.waitForTimeout(w === undefined ? 330 : w);
      },
      vis = id => G(id => !document.getElementById(id).hidden, id),
      // la carte ouverte : sa page, et tient-elle toute dans l'écran sans que rien ne défile (hors de la liste du milieu, .pm-defile : dite) ?
      etat = id =>
        G(id => {
          const v = document.getElementById(id),
            c = v.querySelector(':scope > .pm-carte:not(.pm-sort)');
          if (!c) return null;
          const r = c.getBoundingClientRect(),
            d = c.querySelector('.pm-defile'),
            bas = c.querySelector('.pm-jouer'),
            enfants = [...c.children].map(e => e.getBoundingClientRect());
          return {
            page: c.dataset.pm,
            dedans: r.top >= 0 && r.left >= 0 && r.bottom <= innerHeight + 0.5 && r.right <= innerWidth + 0.5,
            sansDefiler: c.scrollHeight <= c.clientHeight + 1 && v.scrollHeight <= v.clientHeight + 1,
            enfantsDedans: enfants.every(e => e.bottom <= r.bottom + 1 && e.right <= r.right + 1),
            bouton: bas ? bas.getBoundingClientRect().bottom <= r.bottom + 1 : null,
            defile: d ? { sh: d.scrollHeight, ch: d.clientHeight } : null,
            haut: Math.round(r.height),
            txt: c.innerText.replace(/\s+/g, ' ').slice(0, 400)
          };
        }, id),
      tient = async (n, id) => {
        const e = await etat(id);
        ok(
          T + n + ' : tient dans l’écran, sans défiler',
          e && e.dedans && e.sansDefiler && e.enfantsDedans && e.bouton !== false,
          e
        );
        return e;
      };

    // ---------- le Guide
    await G(() => __g().guideTalk());
    await p.waitForTimeout(300);
    let e = await tient('Guide, accueil', 'guideV');
    ok(
      T + 'Guide : le modèle du portail, cinq lignes, le bouton doré « Refaire la visite »',
      e.page === 'accueil' &&
        (await G(() => document.querySelectorAll('#guideV .pm-l').length)) === 5 &&
        /Refaire la visite/i.test(await G(() => document.getElementById('guA').textContent)) &&
        (await G(() => !!document.querySelector('#guideV .pm-titre'))),
      e
    );
    await shot(p, 'guide');
    await tap('#guideV .pm-l[data-p=g1]');
    e = await tient('Guide, page Bâtiments', 'guideV');
    ok(
      T + 'Guide : la page des bâtiments (liste qui défile dans sa partie du milieu), « ‹ Retour » revient',
      e.page === 'g1' && (await G(() => document.querySelectorAll('#guideV .gu-r').length)) === 8 && !!e.defile,
      e
    );
    await shot(p, 'guide-page');
    await tap('#guideV [data-a=retour]', 450);
    ok(T + 'Guide : « ‹ Retour » ramène à l’accueil', (await etat('guideV')).page === 'accueil');
    await tap('#guideV [data-a=close]');
    ok(T + 'Guide : ✕ ferme', !(await vis('guideV')));
    await G(() => __g().guideTalk());
    await tap('#guA', 500);
    ok(
      T + 'Guide : « Refaire la visite » ferme la fenêtre et lance la visite',
      !(await vis('guideV')) && (await G(() => !!__g().getGD())),
      await G(() => !!__g().getGD())
    );
    await G(() => {
      __g().guideEnd(false);
    });

    // ---------- le salon
    await G(() => __g().netOpen());
    await p.waitForTimeout(300);
    e = await tient('salon', 'netV');
    ok(
      T + 'salon : la page Salon, le nom, le mot de salon, Serveur, le bouton doré « REJOINDRE LE SALON »',
      e.page === 'salon' &&
        (await p.locator('#netName').isVisible()) &&
        (await p.locator('#mq2').isVisible()) &&
        (await p.locator('#mq2Srv').isVisible()) &&
        /REJOINDRE LE SALON/.test(await p.locator('#mq2Go').textContent()) &&
        !(await p.locator('#mq2Out').isVisible()),
      e
    );
    await shot(p, 'salon');
    await p.locator('#netName').fill('Zoé<b>');
    ok(
      T + 'salon : le nom tapé est nettoyé et gardé',
      (await G(() => __g().LN.nm)) === 'Zoéb',
      await G(() => __g().LN.nm)
    );
    await p.locator('#mq2').fill('Fred 56!');
    await tap('#mq2Go', 400);
    ok(
      T + 'salon : « REJOINDRE LE SALON » rejoint (mot nettoyé, gardé), Quitter apparaît, le champ garde son texte',
      (await G(() => localStorage.getItem('ile5-mq'))) === 'fred56' &&
        (await p.locator('#mq2').inputValue()) === 'fred56' &&
        (await p.locator('#mq2Out').isVisible()) &&
        /fred56/.test(await G(() => document.getElementById('netP').textContent)),
      await G(() => localStorage.getItem('ile5-mq'))
    );
    await tient('salon, dans un salon', 'netV');
    await tap('#mq2Srv');
    ok(T + 'salon : Serveur passe au suivant', (await p.locator('#mq2Srv').textContent()) === 'Serveur 2');
    await tap('#mq2Out');
    ok(
      T + 'salon : Quitter sort du salon',
      !(await G(() => !!__g().net.room)) && !(await p.locator('#mq2Out').isVisible())
    );
    await tap('#netV [data-a=retour]', 450);
    e = await tient('salon, accueil', 'netV');
    ok(T + 'salon : l’accueil dit où l’on en est', e.page === 'accueil' && /Pas de salon/.test(e.txt), e);
    await tap('#netV [data-a=close]');
    ok(T + 'salon : ✕ ferme', !(await vis('netV')));

    // ---------- le renom
    await G(() => __g().renOpen());
    await p.waitForTimeout(300);
    e = await tient('renom, accueil', 'renV');
    ok(
      T + 'renom : titre « Évolution 1 / 6 », la règle, deux lignes',
      e.page === 'accueil' &&
        /Évolution 1 \/ 6/.test(e.txt) &&
        /Tout ce que tu accomplis rapporte du renom/.test(e.txt) &&
        (await G(() => document.querySelectorAll('#renV .pm-l').length)) === 2,
      e
    );
    await shot(p, 'renom');
    await tap('#renV .pm-l[data-p=suite]');
    e = await tient('renom, prochaine évolution', 'renV');
    ok(
      T + 'renom : la prochaine évolution et ce qu’il faut pour y arriver',
      /Prochaine : évolution 2/.test(e.txt) && /améliore le Hall des héros|monte d’abord|monte d'abord/.test(e.txt),
      e
    );
    await tap('#renV [data-a=retour]', 450);
    await tap('#renV .pm-l[data-p=renom]');
    e = await tient('renom, d’où il vient', 'renV');
    ok(
      T + 'renom : les sept sources du renom (liste qui défile dans sa partie du milieu)',
      (await G(() => document.querySelectorAll('#renV .rn-r').length)) === 7 && !!e.defile,
      e
    );
    await shot(p, 'renom-page');
    await tap('#renV [data-a=close]');
    ok(T + 'renom : ✕ ferme', !(await vis('renV')));
    await G(() => __g().renOpen('rec'));
    await p.waitForTimeout(300);
    e = await etat('renV');
    ok(
      T + 'renom devant le mur des records : la page Renom, records et défis en valeur',
      e.page === 'renom' && (await G(() => document.querySelectorAll('#renV .rn-r.vu').length)) === 2,
      e
    );
    await tap('#renV [data-a=close]');

    // ---------- l'écran des arbres : le même haut
    for (const mode of ['hero', 'arme']) {
      await G(m => __g().openTree(m), mode);
      await p.waitForTimeout(400);
      const t = await G(() => {
        const r = id => document.getElementById(id).getBoundingClientRect(),
          bar = r('tBar'),
          top = [r('tHeroes'), r('tArms')].filter(q => q.height > 0),
          info = r('tInfo');
        return {
          retour: document.getElementById('tClose').textContent,
          titre: document.getElementById('tTitle').textContent,
          mon: document.getElementById('tCur').textContent.replace(/\s+/g, ' ').trim(),
          x: document.getElementById('tX').textContent,
          barDedans: bar.top >= 0 && bar.bottom <= innerHeight && bar.right <= innerWidth,
          dessous: top.every(q => q.top >= bar.bottom - 1),
          infoDessous: info.top >= bar.bottom - 1,
          infoDedans: info.bottom <= innerHeight,
          classes:
            document.getElementById('tClose').className +
            '|' +
            document.getElementById('tX').className +
            '|' +
            document.getElementById('tCur').className
        };
      });
      ok(
        T + 'arbre (' + mode + ') : le haut « ‹ Retour », nom, monnaie, ✕ aux classes du module, rien ne le recouvre',
        t.retour === '‹ Retour' &&
          t.titre.length > 3 &&
          /\d/.test(t.mon) &&
          t.x === '✕' &&
          t.barDedans &&
          t.dessous &&
          t.infoDessous &&
          t.infoDedans &&
          t.classes === 'pm-retour|pm-rond|pm-mon',
        t
      );
      await shot(p, 'arbre' + (mode === 'arme' ? '-arme' : ''));
      if (mode === 'hero') {
        await tap('#tX');
        ok(T + 'arbre : ✕ ferme', !(await G(() => !document.getElementById('tree').hidden)));
      } else {
        await tap('#tClose');
        ok(T + 'arbre : « ‹ Retour » ferme', !(await G(() => !document.getElementById('tree').hidden)));
      }
    }
    // une capture de plus de l'arbre du héros, nommée comme le brief
    if (big) {
      await G(() => __g().openTree('hero'));
      await p.waitForTimeout(400);
      await p.screenshot({ path: 'shots/fen-arbre.png' });
      await G(() => document.getElementById('tClose').click());
    }
    await p.context().close();

    // ---------- le premier héros (sauvegarde neuve)
    const q = await mk(W, H, null);
    const Q = (f, a) => q.evaluate(f, a);
    await Q(() => __g().premOpen());
    await q.waitForTimeout(300);
    const etatQ = async id => {
      // même mesure que plus haut, sur la page q
      return Q(id => {
        const v = document.getElementById(id),
          c = v.querySelector(':scope > .pm-carte:not(.pm-sort)'),
          r = c.getBoundingClientRect();
        return {
          page: c.dataset.pm,
          dedans: r.top >= 0 && r.left >= 0 && r.bottom <= innerHeight + 0.5 && r.right <= innerWidth + 0.5,
          sansDefiler: c.scrollHeight <= c.clientHeight + 1 && v.scrollHeight <= v.clientHeight + 1,
          enfantsDedans: [...c.children].every(x => x.getBoundingClientRect().bottom <= r.bottom + 1),
          txt: c.innerText.replace(/\s+/g, ' ').slice(0, 300)
        };
      }, id);
    };
    let f = await etatQ('premV');
    ok(
      T + 'premier héros, accueil : tient dans l’écran, sans défiler',
      f.dedans && f.sansDefiler && f.enfantsDedans,
      f
    );
    ok(
      T + 'premier héros : la règle, « TOUCHE UN HÉROS » grisé, pas de ✕ (choix obligatoire)',
      /Celui-ci est gratuit et reste à toi/.test(f.txt) &&
        (await Q(
          () =>
            document.getElementById('premGo').disabled &&
            /TOUCHE UN HÉROS/.test(document.getElementById('premGo').textContent)
        )) &&
        !(await q.locator('#premV [data-a=close]').isVisible()),
      f
    );
    await shot(q, 'premier-heros');
    await q.locator('#premV .pm-l[data-p=heros]').tap();
    await q.waitForTimeout(400);
    f = await etatQ('premV');
    ok(
      T + 'premier héros, les six héros : tient dans l’écran, sans défiler',
      f.page === 'heros' && f.dedans && f.sansDefiler && f.enfantsDedans,
      f
    );
    ok(
      T + 'premier héros : six cartes (photo, rôle, compétence, ultime)',
      (await Q(() => document.querySelectorAll('#premV .pick').length)) === 6 &&
        (await Q(() => document.querySelectorAll('#premV .pick img.hpic').length)) === 6 &&
        /Tank/.test(f.txt) &&
        /Support/.test(f.txt),
      f
    );
    await q.locator('#premV .pick[data-el=eau]').tap();
    await q.waitForTimeout(300);
    ok(
      T + 'premier héros : toucher Ondine la marque et le bouton doré dit « CHOISIR ONDINE »',
      (await Q(() => [...document.querySelectorAll('#premV .pick.cur')].map(c => c.dataset.el).join())) === 'eau' &&
        (await Q(
          () =>
            !document.getElementById('premGo').disabled &&
            /CHOISIR ONDINE/.test(document.getElementById('premGo').textContent)
        ))
    );
    await shot(q, 'premier-heros-page');
    await q.locator('#premGo').tap();
    await q.waitForTimeout(500);
    ok(
      T + 'premier héros : le bouton doré choisit Ondine (à toi, incarnée, pistolet en main) et ferme',
      (await Q(() => document.getElementById('premV').hidden)) &&
        (await Q(() => __g().hOk('eau') && __g().getHero() === 'eau' && __g().save.weap === 'pistolet')),
      await Q(() => [__g().hOk('eau'), __g().getHero(), __g().save.weap])
    );
    await q.context().close();

    // ---------- crew : sans réglages (« bientôt »), puis sur le faux serveur
    const c0 = await mk(W, H, SAVE, false);
    await c0.evaluate(() => __g().crewOpen());
    await c0.waitForTimeout(300);
    const txt0 = await c0.evaluate(() => document.getElementById('crewV').innerText.replace(/\s+/g, ' '));
    ok(
      T + 'crew sans serveur : « bientôt », rien de cliquable de trop',
      /pas encore branché/.test(txt0) && /Mon île/.test(txt0),
      txt0
    );
    await c0.context().close();
    const c = await mk(W, H, SAVE, true);
    const C = (f, a) => c.evaluate(f, a);
    for (let i = 0; i < 60 && !(await C(() => __g().save.monCrew)); i++) await c.waitForTimeout(300);
    const code = await C(() => __g().save.monCrew);
    ok(T + 'crew : l’île a son code', !!code, code);
    // (crew céleste) une île commence seule : elle devient un crew céleste pour avoir la caisse et Cotiser
    await C(() => __g().crewDevenir('Crew test'));
    for (let i = 0; i < 20 && !(await C(() => __g().crewCelChez())); i++) await c.waitForTimeout(150);
    await C(() => __g().crewOpen());
    await c.waitForTimeout(300);
    const etatC = async () =>
      C(() => {
        const v = document.getElementById('crewV'),
          k = v.querySelector(':scope > .pm-carte:not(.pm-sort)'),
          r = k.getBoundingClientRect(),
          d = k.querySelector('.pm-defile');
        return {
          page: k.dataset.pm,
          dedans: r.top >= 0 && r.left >= 0 && r.bottom <= innerHeight + 0.5 && r.right <= innerWidth + 0.5,
          sansDefiler: k.scrollHeight <= k.clientHeight + 1 && v.scrollHeight <= v.clientHeight + 1,
          enfantsDedans: [...k.children].every(x => x.getBoundingClientRect().bottom <= r.bottom + 1),
          defile: d ? { sh: d.scrollHeight, ch: d.clientHeight } : null,
          txt: k.innerText.replace(/\s+/g, ' ').slice(0, 500)
        };
      });
    let g = await etatC();
    ok(
      T + 'crew, accueil : trois lignes, tient dans l’écran',
      g.page === 'accueil' &&
        g.dedans &&
        g.sansDefiler &&
        g.enfantsDedans &&
        (await C(() => document.querySelectorAll('#crewV .pm-l').length)) === 3,
      g
    );
    await shot(c, 'crew');
    await c.locator('#crewV .pm-l[data-p=mon]').tap();
    await c.waitForTimeout(400);
    g = await etatC();
    ok(
      T +
        'crew, Mon île : le code, Copier, la caisse et Cotiser (liste qui défile dans sa partie du milieu si besoin), tient dans l’écran',
      g.page === 'mon' &&
        g.dedans &&
        g.sansDefiler &&
        g.enfantsDedans &&
        g.txt.includes(code) &&
        /Copier/.test(g.txt) &&
        /Caisse du crew/.test(g.txt) &&
        /Cotiser/.test(g.txt),
      g
    );
    await shot(c, 'crew-mon');
    await C(() => {
      window.__copie = null;
      document.querySelector('#crewV [data-a=copie]').click();
    });
    await c.waitForTimeout(200);
    ok(T + 'crew : Copier donne le code', (await C(() => document.getElementById('toast').textContent)).includes(code));
    await C(() => {
      __g().save.gold = 800;
    });
    await C(() => __g().crewDraw());
    const g0 = await C(() => __g().CREW.caisse);
    await c.locator('#crewV [data-a="cot:100"]').tap();
    await c.waitForTimeout(500);
    ok(T + 'crew : Cotiser 100 verse à la caisse', (await C(() => __g().CREW.caisse)) === g0 + 100, [
      g0,
      await C(() => __g().CREW.caisse)
    ]);
    await c.locator('#crewV [data-a=retour]').tap();
    await c.waitForTimeout(450);
    await c.locator('#crewV .pm-l[data-p=iles]').tap();
    await c.waitForTimeout(400);
    g = await etatC();
    ok(
      T + 'crew, Îles où je suis membre : « Aucune pour l’instant », tient dans l’écran',
      g.page === 'iles' && /Aucune pour l’instant/.test(g.txt) && g.dedans && g.sansDefiler,
      g
    );
    await c.locator('#crewV [data-a=retour]').tap();
    await c.waitForTimeout(450);
    await c.locator('#crewV .pm-l[data-p=rejoindre]').tap();
    await c.waitForTimeout(400);
    g = await etatC();
    ok(
      T + 'crew, Rejoindre : le champ du code et le bouton doré, tient dans l’écran',
      g.page === 'rejoindre' &&
        g.dedans &&
        g.sansDefiler &&
        g.enfantsDedans &&
        (await c.locator('#crewCode').isVisible()) &&
        /REJOINDRE/.test(g.txt),
      g
    );
    await shot(c, 'crew-rejoindre');
    await c.locator('#crewCode').fill('abc');
    await c.locator('#crewV [data-a=action]').tap();
    await c.waitForTimeout(400);
    ok(
      T + 'crew : un code trop court est refusé dans la page, le champ garde son texte',
      /Code inconnu : un code a 10 caractères/.test(await C(() => document.getElementById('crewMsg').textContent)) &&
        (await c.locator('#crewCode').inputValue()) === 'abc'
    );
    await C(() => __g().crewDraw());
    ok(
      T + 'crew : un redessin du réseau ne refait pas le champ',
      (await c.locator('#crewCode').inputValue()) === 'abc'
    );
    await c.locator('#crewV [data-a=close]').tap();
    await c.waitForTimeout(300);
    ok(T + 'crew : ✕ ferme', await C(() => document.getElementById('crewV').hidden));
    await c.context().close();
  }
  console.log(errs.length ? 'erreurs de page : ' + errs.join(' | ') : 'aucune erreur de page');
  if (errs.length) bad++;
  console.log(bad ? bad + ' raté(s)' : 'tout est bon');
  await b.close();
  srv.close && srv.close();
  process.exit(bad ? 1 : 0);
})();
