// La musique (île vivante) : elle démarre au premier toucher sur l'île (paisible), passe en fondu au thème d'un jeu, monte au combat et redescend,
// revient à l'île au retour ; le réglage « Musique : non » la coupe sans couper le son (et l'inverse) ; les trois morceaux rendus hors ligne ne sont ni muets ni saturés.
// usage : ./mktest.sh puis node tests/runmusique.js   (ECOUTE=dossier : écrit aussi les morceaux en .wav pour les écouter)
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');
(async () => {
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] }),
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
    if (!localStorage.getItem('ile5-save'))
      localStorage.setItem('ile5-save', '{"shards":300,"lv":{},"hwAll":1,"elAll":1}');
    window.__autoPanel = false;
    window.__nohv = true;
    window.__nomus = false;
  });
  const p = await ctx.newPage();
  p.on('pageerror', e => errs.push('ERREUR ' + e.message.slice(0, 240)));
  await p.goto('file://' + path.resolve('construit/test.html'));
  await p.waitForTimeout(800);
  const E = () => p.evaluate(() => __g().MUSIQUE.etat());
  ok('pas de musique avant le premier toucher', (await E()).ctx === 'aucun', await E());
  await p.touchscreen.tap(420, 200);
  await p.waitForTimeout(700);
  let e = await E();
  ok("au premier toucher : la musique de l'île joue", e.ctx === 'running' && e.joue.join() === 'ile' && e.notes > 3, e);
  // le thème d'un jeu, en fondu
  await p.evaluate(() => __g().MUSIQUE.jouer('ile5'));
  await p.waitForTimeout(300);
  e = await E();
  ok(
    "vers L'Île des Cinq : le thème du jeu entre, l'île sort en fondu",
    e.joue.join() === 'ile5' && e.fondus.join() === 'ile',
    e
  );
  await p.waitForTimeout(2000);
  ok('le fondu fini : un seul morceau', (await E()).fondus.length === 0, await E());
  await p.evaluate(() => __g().MUSIQUE.combat(true));
  await p.waitForTimeout(2600);
  e = await E();
  ok('au combat, la couche du combat monte', e.combat && e.couche > 0.9, e);
  await p.evaluate(() => __g().MUSIQUE.combat(false));
  await p.waitForTimeout(3800);
  e = await E();
  ok('entre deux vagues, elle redescend', !e.combat && e.couche < 0.05, e);
  // le message du jeu passe par le rappel `musique` (lobby/ile.js) : simulé ici par l'appel du lobby
  await p.evaluate(() => __g().MUSIQUE.jouer('toit'));
  await p.waitForTimeout(200);
  ok('Dernier Toit : son thème', (await E()).joue.join() === 'toit', await E());
  // retour sur l'île : mjReprise
  await p.evaluate(() => __g().MUSIQUE.jouer('ile'));
  await p.waitForTimeout(200);
  e = await E();
  ok("retour sur l'île : la musique paisible revient, plus de combat", e.joue.join() === 'ile' && !e.combat, e);
  // le réglage : la ligne « Musique » de la page Paramètres de la carte
  await p.evaluate(() => {
    for (const v of document.querySelectorAll('.veil')) v.hidden = true;
    __g().lobMapOpen();
  });
  await p.waitForTimeout(700);
  const clic = async sel => {
    const r = await p.evaluate(s => {
      const q = document.querySelector(s).getBoundingClientRect();
      return { x: q.x + q.width / 2, y: q.y + q.height / 2 };
    }, sel);
    await p.touchscreen.tap(r.x, r.y);
    await p.waitForTimeout(150);
  };
  await clic('#mapOpt [data-onglet=param]');
  await p.waitForTimeout(400);
  const lab = await p.evaluate(() =>
    [...document.querySelectorAll('#mapOpt .cm-corps [data-a]')].map(
      x => x.dataset.a + ':' + x.textContent.replace(/\s+/g, ' ').trim()
    )
  );
  ok('Paramètres : Son, puis la barre Musique à 70 %', /^snd:Son/.test(lab[0]) && /^mus:Musique ?70 %/.test(lab[1] || ''), lab);
  // (15/12) la barre : 0 = coupée, sinon le volume
  const barre = v =>
    p.evaluate(v => {
      const c = document.querySelector('#mapOpt input[data-c=mus]');
      c.value = v;
      c.dispatchEvent(new Event('input'));
    }, v);
  await barre(0);
  await p.waitForTimeout(2200);
  e = await E();
  const s1 = await p.evaluate(() => ({
    mus: __g().save.mus,
    snd: __g().save.snd,
    l: localStorage.getItem('ile5-save')
  }));
  ok(
    'Musique : non coupe la musique et le garde',
    !e.on && e.joue.length === 0 && s1.mus === false && /"mus":false/.test(s1.l),
    e
  );
  ok('… et ne touche pas au son', s1.snd !== false, s1.snd);
  await barre(40);
  await p.waitForTimeout(500);
  e = await E();
  ok(
    'Musique : oui la remet',
    e.on && e.joue.join() === 'ile' && (await p.evaluate(() => __g().save.mus)) === undefined,
    e
  );
  const vol = await p.evaluate(() => ({ v: __g().save.musV, m: __g().MUSIQUE.vol() }));
  ok('la barre à 40 % : le volume est gardé (save.musV) et appliqué', vol.v === 40 && vol.m === 40, vol);
  // couper le son garde la musique
  await clic('#mapOpt [data-a=snd]');
  await p.waitForTimeout(300);
  e = await E();
  ok(
    'Son coupé : la musique continue',
    (await p.evaluate(() => __g().save.snd)) === false && e.on && e.joue.join() === 'ile',
    e
  );
  // un réglage changé en partie (message reglages du jeu) : mjRegl
  await p.evaluate(() => __g().mjRegl({ son: true, musique: false }));
  await p.waitForTimeout(200);
  ok(
    'réglage reçu d’un jeu (musique : faux) : coupée',
    !(await E()).on && (await p.evaluate(() => __g().save.mus)) === false
  );
  await p.evaluate(() => __g().mjRegl({ snd: true, mus: true }));
  ok('réglage reçu de L’Île (mus : vrai) : remise', (await E()).on);
  // ---- les jeux disent « combat » au lobby (message musique) : L'Île des Cinq (une vague), Dernier Toit (le jour de horde)
  await p.evaluate(
    tl => {
      IleDesCinq.troisJs = tl;
      DernierToit.troisJs = tl;
    },
    'file://' + path.resolve('gfx/three-lite.js')
  );
  const fr = () => p.frames().find(f => f !== p.mainFrame());
  const attend = async (f, ms) => {
    for (let i = 0; i < (ms || 15000) / 250; i++) {
      if (await f()) return true;
      await p.waitForTimeout(250);
    }
    return false;
  };
  await p.evaluate(() => __g().ileGo('feu'));
  ok(
    "L'Île des Cinq s'ouvre : son thème joue",
    await attend(() =>
      p.evaluate(() => {
        const g = __g(),
          T = g.getIR();
        return !!(T && T.pret) && g.MUSIQUE.etat().joue.join() === 'ile5';
      })
    )
  );
  // « C'est parti » (les armes), puis « Prêt » dans la vue du ciel (comme tests/runilem.js)
  let lance = '';
  for (let k = 0; k < 40; k++) {
    lance = await fr().evaluate(() => {
      const a = document.getElementById('arsGo'),
        v = document.getElementById('arsV');
      if (a && v && !v.hidden) a.click();
      const r = document.getElementById('cReady');
      // « Prêt » s'arme au premier appui et part au second
      if (r && document.querySelector('.ciel') && !r.classList.contains('on')) {
        r.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
        setTimeout(() => r.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })), 130);
      }
      return r ? r.textContent : 'pas de Prêt';
    });
    if (await p.evaluate(() => __g().MUSIQUE.etat().combat)) break;
    await p.waitForTimeout(500);
  }
  ok(
    'une vague commence : le jeu le dit, la musique monte',
    await attend(() => p.evaluate(() => __g().MUSIQUE.etat().combat), 6000),
    lance
  );
  await fr().evaluate(() => parent.postMessage({ ile: 'retour' }, '*'));
  ok(
    "retour sur l'île : la musique de l'île, plus de combat",
    await attend(
      () =>
        p.evaluate(() => {
          const e = __g().MUSIQUE.etat();
          return e.joue.join() === 'ile' && !e.combat;
        }),
      6000
    )
  );
  await p.evaluate(() => __g().toitGo('feu'));
  ok(
    'Dernier Toit s’ouvre : son thème joue',
    await attend(() =>
      p.evaluate(() => {
        const g = __g(),
          T = g.getTR();
        return !!(T && T.pret) && g.MUSIQUE.etat().joue.join() === 'toit';
      })
    )
  );
  const jour = await fr().evaluate(() => {
    try {
      window.__dt.startDay(window.__dt.S);
      return window.__dt.S.phase;
    } catch (e) {
      return 'erreur ' + e.message;
    }
  });
  ok(
    'le jour de horde : la musique monte',
    await attend(() => p.evaluate(() => __g().MUSIQUE.etat().combat), 6000),
    jour
  );
  const ligne = await fr().evaluate(() => {
    const l = window.DT_LOBBY;
    return { musique: l && l.musique };
  });
  ok('Dernier Toit reçoit le réglage musique', ligne.musique === true, ligne);
  await fr().evaluate(() => parent.postMessage({ dt: 'retour' }, '*'));
  await p.waitForTimeout(800);
  // les trois morceaux rendus hors ligne (calme et combat) : ni muets, ni saturés
  const dir = process.env.ECOUTE;
  for (const id of ['ile', 'ile5', 'toit'])
    for (const cb of id === 'ile' ? [false] : [false, true]) {
      const R = await p.evaluate(
        async ([id, cb, ecoute]) => {
          const buf = await __g().MUSIQUE.rendre(id, cb, ecoute ? 24 : 8),
            d = buf.getChannelData(0);
          let pk = 0,
            s = 0;
          for (let i = 0; i < d.length; i++) {
            const a = Math.abs(d[i]);
            if (a > pk) pk = a;
            s += d[i] * d[i];
          }
          const r = { pk: Math.round(pk * 100) / 100, rms: Math.round(Math.sqrt(s / d.length) * 1000) / 1000 };
          if (ecoute) {
            const pcm = new Int16Array(d.length);
            for (let i = 0; i < d.length; i++)
              pcm[i] = Math.max(-1, Math.min(1, (d[i] / Math.max(pk, 0.3)) * 0.9)) * 32767;
            r.raw = Array.from(new Uint8Array(pcm.buffer));
          }
          return r;
        },
        [id, cb, !!dir]
      );
      ok(`${id}${cb ? ' (combat)' : ''} : ni muet ni saturé`, R.rms > 0.01 && R.pk < 1, { pk: R.pk, rms: R.rms });
      if (dir) fs.writeFileSync(path.join(dir, `${id}${cb ? '-combat' : ''}.raw`), Buffer.from(R.raw));
    }
  ok('aucune erreur de page', errs.length === 0, errs);
  console.log(`\n${n - bad} sur ${n} · ${bad} raté(s)`);
  await b.close();
  process.exit(bad ? 1 : 0);
})();
