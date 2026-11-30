// captures V3.2 (paysage 844×390) : la vue du ciel avec l'or des coéquipiers et « Retour en jeu », puis la vue en jeu avec le compte à rebours et « Vue du ciel ».   usage : node tests/shotbourse.js [dossier=/home/claude/captures-ile/]
const { chromium } = require('playwright');
const path = require('path');
const out = process.argv[2] || '/home/claude/captures-ile/';
(async () => {
  const b = await chromium.launch({
    args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']
  });
  const ouvre = async (nom, o) => {
    const ctx = await b.newContext({
      viewport: { width: 844, height: 390 },
      hasTouch: true,
      isMobile: true,
      deviceScaleFactor: 2
    });
    const p = await ctx.newPage();
    await p.addInitScript(o => {
      window.ILE_LOBBY = o;
      window.__etat = null;
      const pm = window.postMessage.bind(window);
      window.postMessage = (m, q) => {
        if (m && m.ile === 'etat') window.__etat = JSON.stringify(m.d);
        return pm(m, q);
      };
    }, o);
    await p.goto('file://' + path.resolve('construit/test3d.html'));
    await p.waitForTimeout(800);
    return p;
  };
  const X = await ouvre('Ana', { heros: 'feu', mode: 'normal', multi: { nom: 'Ana', depuis: Date.now(), max: 2800 } });
  await X.waitForTimeout(300);
  const Y = await ouvre('Bob', { heros: 'eau', mode: 'normal', multi: { nom: 'Bob', depuis: Date.now(), max: 2800 } });
  let go = true;
  const lit = q => q.evaluate(() => window.__etat).catch(() => null),
    donne = (q, e, id, nom, heros, moi) =>
      q
        .evaluate(
          o =>
            window.postMessage(
              {
                ile: 'pairs',
                liste: o.e ? [{ id: o.id, nom: o.nom, heros: o.heros, etat: JSON.parse(o.e) }] : [],
                moi: { id: o.moi }
              },
              '*'
            ),
          { e, id, nom, heros, moi }
        )
        .catch(() => {});
  const facteur = (async () => {
    while (go) {
      const ea = await lit(X),
        eb = await lit(Y);
      await donne(X, eb, 'B', 'Bob', 'eau', 'A');
      await donne(Y, ea, 'A', 'Ana', 'feu', 'B');
      await new Promise(r => setTimeout(r, 100));
    }
  })();
  await X.waitForTimeout(2500);
  await X.evaluate(() => {
    const g = __g(),
      s = g.sim;
    s.gold = 840;
    g.startWave(s);
    s.queue.length = 0;
    s.enemies.length = 0;
  });
  await X.waitForTimeout(3500);
  await Y.screenshot({ path: out + 'ciel-or-coequipiers.png' });
  await Y.evaluate(() => {
    const g = __g();
    g.sim.hero.x += 9; // loin du coéquipier, qui se tient au même endroit au départ
    g.sim.hero.z -= 6;
    g.ciel.dn = true;
  });
  await Y.waitForFunction(() => __g().ciel.k === 0, null, { timeout: 60000 });
  await Y.waitForTimeout(800);
  await Y.screenshot({ path: out + 'en-jeu-compte-a-rebours.png' });
  go = false;
  await facteur;
  await b.close();
})();
