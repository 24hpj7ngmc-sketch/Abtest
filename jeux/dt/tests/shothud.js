// Captures de l'écran de jeu (HUD) aux tailles du téléphone de Frédéric, pour juger l'encombrement à l'œil (pas de comparaison).
//   node tests/shothud.js [préfixe=shots/hud-]      (≈ 30 s)
// V6.2 (écran de jeu sur le modèle commun ATH) : 'app' = l'appli (844 × 390), 'petit' = un petit téléphone (667 × 375).
// Moments de plus : 'visee' (doigt glissé hors du coin pendant Tir, pistolet), 'sniper' (arme à lunette en visée).
// Moments : 'prep' (jour 1, avant « Lancer le jour »), 'jour' (jour en cours, arme en main), 'marteau' (jour en cours, marteau en main,
// emplacement visé alors qu'aucune tourelle n'est libre : la pose est refusée), 'dedans' (jour 6, des zombies dans l'immeuble).
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');
const pre = process.argv[2] || '/home/claude/captures-ath/dt-';
const SIZES = { app: [844, 390], petit: [667, 375] };
(async () => {
  fs.mkdirSync(path.dirname(path.resolve(pre + 'x')), { recursive: true });
  const b = await chromium.launch({
    args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']
  });
  const errs = [];
  for (const [nom, [w, h]] of Object.entries(SIZES)) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 });
    const p = await ctx.newPage();
    p.on('pageerror', e => errs.push(nom + ' ' + e.message.slice(0, 200)));
    await p.goto('file://' + path.resolve('test3d.html'));
    await p.waitForTimeout(900);
    await p.evaluate(() => {
      Object.assign(__dt.save, { mode: 'out', hero: 'feu', weap: 'fusil', cash: 140, snd: false, dev: false, fps: false });
      __dt.newGame(1);
    });
    await p.waitForTimeout(4200);
    await p.screenshot({ path: pre + nom + '-prep.png' });
    // le jour en cours, arme en main, le regard vers une rue
    await p.evaluate(() => {
      const S = __dt.S;
      S.p.invul = 1e9;
      __dt.startDay(S);
      S.p.pitch = -0.35;
    });
    await p.waitForTimeout(3500);
    await p.screenshot({ path: pre + nom + '-jour.png' });
    // marteau en main, un emplacement du toit visé, aucune tourelle libre (jour 1) : la pose est refusée
    await p.evaluate(() => {
      __dt.setTool('marteau');
      const S = __dt.S,
        P = S.p;
      let best = null;
      for (const s of SLOTS) if (slotOn(S.P, s, S.mode) && s.k === 'toit' && (!best || s.z < best.z)) best = s;
      if (!best) best = SLOTS.find(s => slotOn(S.P, s, S.mode));
      P.x = best.x * 0.55;
      P.z = best.z * 0.55;
      const oeil = eyeP(P),
        vx = best.x - oeil[0],
        vy = best.y + 0.4 - oeil[1],
        vz = best.z - oeil[2];
      P.yaw = Math.atan2(-vx, -vz);
      P.pitch = Math.atan2(vy, Math.hypot(vx, vz));
    });
    await p.waitForTimeout(800);
    await p.screenshot({ path: pre + nom + '-marteau.png' });
    // la visée : Tir tenu, le doigt glissé hors du coin (de vrais gestes), pistolet puis sniper
    const cdp = await ctx.newCDPSession(p);
    const tch = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y, id: 7 }] });
    for (const arme of ['pistolet', 'sniper']) {
      await p.evaluate(a => {
        __dt.setTool('fusil');
        __dt.S.weap = a;
        __dt.save.weap = a;
        __dt.S.p.pitch = -0.1;
      }, arme);
      await p.waitForTimeout(400);
      const r = await p.locator('#padMain').boundingBox();
      await tch('touchStart', r.x + r.width * 0.3, r.y + r.height * 0.85);
      await tch('touchMove', r.x - 120, r.y - 40);
      await tch('touchMove', w * 0.55, h * 0.6);
      await p.waitForTimeout(500);
      await p.screenshot({ path: pre + nom + '-visee' + (arme === 'sniper' ? '-sniper' : '') + '.png' });
      await tch('touchEnd');
      await p.waitForTimeout(900);
    }
    await p.evaluate(() => {
      __dt.setTool('marteau');
      __dt.S.weap = 'fusil';
      __dt.save.weap = 'fusil';
    });
    // jour 6 : des zombies sont entrés dans l'immeuble
    await p.evaluate(() => {
      __dt.setTool('fusil');
      __dt.newGame(6);
    });
    await p.waitForTimeout(3000);
    await p.evaluate(() => {
      const S = __dt.S;
      S.p.invul = 1e9;
      __dt.startDay(S);
    });
    await p.waitForTimeout(9000);
    await p.screenshot({ path: pre + nom + '-dedans.png' });
    await ctx.close();
  }
  console.log(errs.length ? errs.join('\n') : 'erreurs 0');
  await b.close();
})();
