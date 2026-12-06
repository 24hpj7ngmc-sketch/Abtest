// test (V17.7) : quand le code de mon île ne vient pas, « Mon île » dit pourquoi au lieu d'attendre en silence, et « Réessayer » repart tout de suite.
// Faux serveur (tests/fauxnuage.js) réglé comme un Firebase mal configuré : connexion anonyme coupée, puis règles qui refusent l'écriture, puis tout remis.
// Aussi : le pote qui tape un code alors que le serveur refuse voit la raison.   usage : node tests/runcrewpanne.js   (≈ 40 s)   SHOT=1 : shots/crew-panne-*.png
const { chromium } = require('playwright');
const path = require('path');
const faux = require('./fauxnuage.js');
const SHOT = !!process.env.SHOT;
(async () => {
  const PORT = 19900 + Math.floor(Math.random() * 90),
    srv = faux(PORT),
    b = await chromium.launch(),
    errs = [];
  await srv.pret;
  srv.etat.refusConnexion = 'ADMIN_ONLY_OPERATION';
  let bad = 0;
  const ok = (n, c, d) => {
    if (!c) bad++;
    console.log((c ? 'ok  ' : 'RATÉ ') + n + (c || d === undefined ? '' : ' — ' + JSON.stringify(d)));
  };
  const mk = async name => {
    const ctx = await b.newContext({
      viewport: { width: 844, height: 390 },
      deviceScaleFactor: SHOT ? 2 : 1,
      hasTouch: true,
      isMobile: true
    });
    const p = await ctx.newPage();
    p.on('pageerror', e => errs.push(name + ' ERREUR ' + e.message.slice(0, 300)));
    await p.addInitScript(
      ([port, nm]) => {
        localStorage.setItem('ile5-save', '{"shards":300,"lv":{},"hwAll":1}');
        localStorage.setItem('ile5-nom', nm);
        window.__nuage = { auth: 'http://127.0.0.1:' + port + '/auth', db: 'http://127.0.0.1:' + port + '/db' };
        window.__nohv = true;
      },
      [PORT, name]
    );
    await p.goto('file://' + path.resolve('construit/test.html'));
    await p.waitForTimeout(800);
    return p;
  };
  const G = (p, f, a) => p.evaluate(f, a),
    att = async (f, ms) => {
      for (let t = 0; t < (ms || 9000) / 150; t++) {
        let r = false;
        try {
          r = await f();
        } catch (_) {}
        if (r) return true;
        await new Promise(r => setTimeout(r, 150));
      }
      return false;
    };
  // la page « Mon île » ouverte, son texte
  const monIle = p =>
    G(p, () => {
      const g = __g(),
        el = document.getElementById('crewV');
      if (el.hidden) g.crewOpen();
      g.crewDraw();
      g.PORTAILMENU.aller(el, 'mon');
      const c = el.querySelector(':scope > .pm-carte:not(.pm-sort)');
      return c ? c.textContent.replace(/\s+/g, ' ') : '';
    });
  const A = await mk('Alice');
  // le premier essai (≈ 5 s après le chargement) échoue : connexion anonyme coupée
  await att(() => G(A, () => !!__g().CR.err && !__g().CR.creating));
  let t = await monIle(A);
  ok(
    'connexion anonyme coupée : « Mon île » le dit et dit quoi faire (Authentication → Anonyme → Activer)',
    /Pas de code/.test(t) &&
      /connexion anonyme est coupée/i.test(t) &&
      /Anonyme → Activer/.test(t) &&
      /ADMIN_ONLY_OPERATION/.test(t),
    t.slice(0, 400)
  );
  ok(
    'un bouton « Réessayer »',
    await G(A, () => !!document.querySelector('#crewV .pm-carte:not(.pm-sort) button[data-a=reessai]'))
  );
  if (SHOT) await A.waitForTimeout(900);
  if (SHOT) await A.screenshot({ path: 'shots/crew-panne-anonyme.png' });
  // Frédéric active la connexion anonyme, mais les règles refusent : Réessayer
  srv.etat.refusConnexion = '';
  srv.etat.refusRegles = true;
  const e0 = await G(A, () => __g().CR.essais);
  await G(A, () => document.querySelector('#crewV .pm-carte:not(.pm-sort) button[data-a=reessai]').click());
  await att(() => G(A, e0 => __g().CR.essais > e0 && !__g().CR.creating && !!__g().CR.err, e0));
  t = await monIle(A);
  ok(
    'Réessayer repart tout de suite ; règles qui refusent : « Les règles de la base refusent »',
    /règles de la base refusent/.test(t) && /Permission denied/.test(t),
    t.slice(0, 400)
  );
  if (SHOT) await A.waitForTimeout(900);
  if (SHOT) await A.screenshot({ path: 'shots/crew-panne-regles.png' });
  // le pote qui tape un code pendant ce temps : la raison aussi
  const B = await mk('Bob');
  await att(() => G(B, () => !!__g().CR.err && !__g().CR.creating));
  const mb = await G(B, async () => {
    const g = __g();
    await g.crewRejoindre('ABCDEFGHJK');
    return g.CR.msg;
  });
  ok(
    'le pote qui tape un code : le message dit la raison (règles), pas seulement « pas de réseau »',
    /règles de la base refusent/.test(mb) || /Code inconnu/.test(mb),
    mb
  );
  // tout remis : Réessayer → le code arrive
  srv.etat.refusRegles = false;
  await G(A, () => document.querySelector('#crewV .pm-carte:not(.pm-sort) button[data-a=reessai]').click());
  await att(() => G(A, () => !!__g().save.monCrew));
  t = await monIle(A);
  ok(
    'serveur bien réglé : le code arrive (île seule : « Code de ton île »), plus de message d’erreur',
    /Code de ton île/.test(t) && !/Pas de code/.test(t),
    t.slice(0, 300)
  );
  if (SHOT) await A.waitForTimeout(900);
  if (SHOT) await A.screenshot({ path: 'shots/crew-panne-ok.png' });
  for (const e of errs) console.log(e);
  console.log(bad || errs.length ? bad + ' raté(s), ' + errs.length + ' erreur(s)' : 'tout est bon');
  await b.close();
  srv.fermer();
  process.exit(bad || errs.length ? 1 : 0);
})();
