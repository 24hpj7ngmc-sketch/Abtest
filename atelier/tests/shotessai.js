// (îles d'essai) les captures pour la fiche (844 × 390, deviceScaleFactor 2), pages avec le dessin, sans serveur (ce que le téléphone sait : la liste des îles d'essai, le résumé des cartes) :
//   usage : ./mktest.sh puis node tests/shotessai.js → shots/essai-selecteur.png (le sélecteur avec deux îles d'essai), essai-nouvelle.png (la carte « + Nouvelle île d'essai »),
//   essai-mot.png (le champ du mot secret dans le menu DEV, après un mauvais mot), essai-pote.png (le sélecteur d'un pote avec une île d'essai rejointe), essai-message.png (le message en la rejoignant)
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const EMP = crypto.createHash('sha256').update('mot-des-captures').digest('hex');
(async () => {
  const b = await chromium.launch({
      args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']
    }),
    errs = [];
  fs.mkdirSync('shots', { recursive: true });
  const mk = async (nm, init) => {
    const ctx = await b.newContext({
      viewport: { width: 844, height: 390 },
      deviceScaleFactor: 2,
      hasTouch: true,
      isMobile: true
    });
    const p = await ctx.newPage();
    p.on('pageerror', e => errs.push(nm + ' ERREUR ' + e.message.slice(0, 200)));
    await p.addInitScript(
      ([nm, emp, init]) => {
        if (!localStorage.getItem('ile5-nom')) {
          localStorage.setItem('ile5-nom', nm);
          for (const [k, v] of Object.entries(init))
            localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v));
        }
        window.__nuage = false;
        window.__nosel = false;
        window.__nohv = true;
        window.__essaiEmpreinte = emp;
      },
      [nm, EMP, init]
    );
    await p.goto('file://' + path.resolve('construit/test3d.html'));
    await p.waitForFunction(() => typeof __g === 'function' && __g().save, null, { timeout: 90000 });
    await p.waitForTimeout(2500);
    return p;
  };
  const t = Date.now();
  // Fred : le mode DEV, le mot tapé, deux îles d'essai
  const F = await mk('Fred', {
    'ile5-save': { shards: 300, lv: {}, hwAll: 1, dev: true, devOk: true },
    'ile5-essai-mot': EMP,
    'ile5-essais': [
      { id: 'e1', sorte: 'mien', depart: 'neuve', code: '', nom: 'Essai 1 · île neuve', cree: t, evo: 1, nh: 1 },
      { id: 'e2', sorte: 'mien', depart: 'max', code: '', nom: 'Essai 2 · au maximum', cree: t, evo: 6, nh: 6 }
    ]
  });
  await F.evaluate(() => __g().selOuvrir({ enJeu: true, force: true }));
  await F.waitForTimeout(1500);
  await F.screenshot({ path: 'shots/essai-selecteur.png' });
  await F.evaluate(() => {
    const r = document.querySelector('#selV .sel-rang'),
      c = document.querySelector('#selV .sel-pless');
    r.scrollLeft = c.offsetLeft - r.offsetLeft - 200;
  });
  await F.waitForTimeout(300);
  await F.screenshot({ path: 'shots/essai-nouvelle.png' });
  // le menu DEV sans le mot : le champ, après un mauvais mot
  await F.evaluate(async () => {
    const g = __g();
    g.selFermer();
    localStorage.removeItem('ile5-essai-mot');
    g.ldevDraw();
    document.getElementById('lDevP').hidden = false;
    document.getElementById('lDevMot').value = 'pomme';
    document.querySelector('#lDevP [data-e="mot"]').click();
  });
  await F.waitForTimeout(800);
  await F.evaluate(() => (document.getElementById('lDevMot').value = 'mot'));
  await F.screenshot({ path: 'shots/essai-mot.png' });
  // le pote : une île d'essai rejointe (membre), ce que son téléphone en sait
  const P = await mk('Léa', {
    'ile5-save': { shards: 300, lv: {}, hwAll: 1 },
    'ile5-essais': [{ id: 'p1', sorte: 'pote', code: 'ABCDEFGHJK', role: 'membre', nom: 'Essai Crew', cree: t }],
    'ile5-selinfo': {
      p1: { nom: 'Essai Crew', e: 6, n: 2, cel: true, ouv: false, past: 'MEMBRE', caisse: { or: 1000, az: 0, mb: 0 } }
    }
  });
  await P.evaluate(() => __g().selOuvrir({ enJeu: true, force: true }));
  await P.waitForTimeout(1500);
  await P.screenshot({ path: 'shots/essai-pote.png' });
  await P.evaluate(() => {
    const g = __g();
    g.ESS.q = { code: 'MNPQRSTUVW', nom: 'Essai 2 · au maximum', mode: 'rejoindre' };
    g.selDraw();
  });
  await P.waitForTimeout(300);
  await P.screenshot({ path: 'shots/essai-message.png' });
  console.log(errs.length ? errs.join('\n') : 'captures : shots/essai-*.png');
  await b.close();
  process.exit(errs.length ? 1 : 0);
})().catch(e => {
  console.error(e);
  process.exit(1);
});
