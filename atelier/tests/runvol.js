// V15.9 : en mode dev, deux appuis rapides sur Saut = vol libre oui / non (comme dans Dernier Toit).   usage : ./mktest.sh puis node tests/runvol.js   (≈ 10 s)
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch();
  let bad = 0;
  const ok = (n, c) => {
    if (!c) bad++;
    console.log((c ? 'ok  ' : 'RATÉ ') + n);
  };
  const ctx = await b.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true });
  const p = await ctx.newPage();
  await p.addInitScript(() => {
    if (!localStorage.getItem('ile5-save'))
      localStorage.setItem('ile5-save', '{"shards":300,"lv":{},"hwAll":1,"elAll":1,"devOk":true,"dev":true}');
    window.__nohv = window.__nodemo = window.__noguide = true;
    window.__autoPanel = false;
  });
  await p.goto('file://' + path.resolve('construit/test.html'));
  await p.waitForTimeout(1200);
  const tape = async ms => {
    const r = await p.locator('#bJump').boundingBox();
    await p.touchscreen.tap(r.x + r.width / 2, r.y + r.height / 2);
    await p.waitForTimeout(ms);
  };
  const vol = () => p.evaluate(() => !!__g().dev.fly);
  await tape(120);
  await tape(400);
  ok('deux appuis rapides sur Saut : vol libre', await vol());
  await tape(120);
  await tape(400);
  ok('deux appuis rapides de nouveau : vol coupé', !(await vol()));
  await tape(500);
  await tape(400);
  ok('deux appuis espacés : rien', !(await vol()));
  await p.evaluate(() => (__g().save.dev = false));
  await tape(120);
  await tape(400);
  ok('sans le mode dev : rien', !(await vol()));
  console.log(bad ? 'RATÉS : ' + bad : 'ratés 0');
  await b.close();
  process.exit(bad ? 1 : 0);
})();
