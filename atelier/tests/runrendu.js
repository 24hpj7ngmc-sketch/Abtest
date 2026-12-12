// (nouveau rendu de l'île d'essai, lobby/rendu*.js) ≈ 1 min : ./mktest.sh puis node tests/runrendu.js
//   sans rien : le moteur d'aperçu des tests → le rendu d'avant reste, aucun bouton DEV du rendu, le cycle (25 min de jour, 15 de nuit) se calcule
//   R128=1 THREE_R128=<three.min.js> : le vrai three.js r128 → la chaîne s'allume sur l'île d'essai, « Nouveau rendu : non » remet tout comme avant, le lac a de l'eau
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');
const RACINE = path.resolve(__dirname, '..', '..'),
  R128 = process.env.R128 === '1',
  TY = {
    '.html': 'text/html',
    '.js': 'text/javascript',
    '.glb': 'model/gltf-binary',
    '.jpg': 'image/jpeg',
    '.png': 'image/png'
  };
let rate = 0;
const ok = (nom, v, d) => {
  if (!v) rate++;
  console.log((v ? 'ok   ' : 'RATÉ ') + nom + (d !== undefined ? ' · ' + JSON.stringify(d) : ''));
};
(async () => {
  let page = fs.readFileSync(path.join(RACINE, 'atelier/construit/test3d.html'), 'utf8');
  if (R128) {
    const lite = '<script>' + fs.readFileSync(path.join(RACINE, 'atelier/gfx/three-lite.js'), 'utf8') + '</script>';
    page = page.replace(lite, '<script src="/three.min.js"></script>');
  }
  const b = await chromium.launch({
    args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']
  });
  const mk = async essai => {
    const ctx = await b.newContext({
        viewport: { width: 844, height: 390 },
        deviceScaleFactor: 1,
        hasTouch: true,
        isMobile: true
      }),
      p = await ctx.newPage(),
      errs = [];
    p.on('pageerror', e => errs.push(e.message.slice(0, 200)));
    p.on('console', m => {
      if (m.type() === 'error' && !/favicon|net::ERR|Failed to load resource/.test(m.text()))
        errs.push(m.text().slice(0, 200));
    });
    await p.route('http://jv.test/**', r => {
      const u = new URL(r.request().url()).pathname;
      if (u === '/jeu.html') return r.fulfill({ status: 200, contentType: 'text/html', body: page });
      if (u === '/three.min.js')
        return r.fulfill({
          status: 200,
          contentType: 'text/javascript',
          body: fs.readFileSync(process.env.THREE_R128)
        });
      const f = path.join(RACINE, decodeURIComponent(u));
      if (!f.startsWith(RACINE) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
      r.fulfill({
        status: 200,
        contentType: TY[path.extname(f)] || 'application/octet-stream',
        body: fs.readFileSync(f)
      });
    });
    await p.route(/^https?:\/\/(?!jv\.test)/, r => r.abort());
    const S = { shards: 300, lv: {}, hwAll: 1, dev: true, devOk: true };
    await p.addInitScript(
      ([init]) => {
        if (!localStorage.getItem('ile5-nom')) {
          localStorage.setItem('ile5-nom', 'Fred');
          for (const [k, v] of Object.entries(init))
            localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v));
        }
        window.__nuage = false;
        window.__nosel = window.__nohv = window.__noabs = window.__nobebes = window.__nodragon = true;
        window.__packsURL = '/packs/';
      },
      [
        essai
          ? {
              'ile5-save': S,
              'ile5-essais': [
                { id: 'e1', sorte: 'mien', depart: 'max', code: '', nom: 'Essai 1 · au maximum', cree: Date.now() }
              ],
              'ile5-actif': 'e1',
              'ile5-slot/vraie/ile5-save': S,
              'ile5-apres': { max: 1 }
            }
          : { 'ile5-save': S }
      ]
    );
    await p.goto('http://jv.test/jeu.html');
    await p.waitForFunction(() => typeof __g === 'function' && __g().save, null, { timeout: 120000 });
    await p.evaluate(() => {
      for (const v of document.querySelectorAll('.veil')) v.hidden = true;
    });
    const img = async n => {
      const f0 = await p.evaluate(() => window.__lframes || 0);
      await p.waitForFunction(([f0, n]) => (window.__lframes || 0) > f0 + n, [f0, n], { timeout: 240000 });
    };
    return { p, errs, img };
  };
  // ---- 1. une vraie île : jamais le nouveau rendu, aucun bouton
  {
    const { p, errs, img } = await mk(false);
    await img(5);
    const r = await p.evaluate(() => {
      const g = __g();
      g.ldevDraw();
      return [
        g.RN.on,
        g.rnVoulu(),
        /Nouveau rendu/.test(document.getElementById('lDevP').innerHTML),
        g.lsky.material.fragmentShader.includes('cAur'),
        g.rnLieux().length
      ];
    });
    ok('vraie île : le rendu d’avant, pas de bouton DEV du rendu', !r[0] && !r[1] && !r[2] && r[3] && r[4] === 0, r);
    ok('vraie île : aucune erreur', !errs.length, errs);
    await p.context().close();
  }
  // ---- 2. l'île d'essai
  {
    const { p, errs, img } = await mk(true);
    await p.waitForFunction(() => __g().PKS.on && __g().PKS.foret, null, { timeout: 180000 });
    await img(8);
    // le cycle : 40 minutes, 25 de jour puis 15 de nuit, cinq ciels en fondu, le soleil d'est en ouest
    const c = await p.evaluate(() => {
      const g = __g(),
        f = t => {
          const A = g.rnCycle(t);
          return [
            A.nuit,
            A.sunI,
            A.el,
            Math.round(Math.cos(A.az) * 100) / 100,
            Math.round(-Math.sin(A.az) * 100) / 100,
            A.kStar
          ];
        };
      return {
        aube: f(90),
        jour: f(600),
        doree: f(1170),
        crep: f(1410),
        nuit: f(1950),
        bascule: f(1500),
        fondu: f(1020),
        cles: Object.keys(g.RN_AMB)
      };
    });
    ok('le cycle : cinq ciels', c.cles.sort().join() === 'aube,crepuscule,doree,jour,nuit', c.cles);
    ok('le plein jour : pas de nuit, soleil fort et haut', c.jour[0] === 0 && c.jour[1] > 1 && c.jour[2] > 0.5, c.jour);
    ok(
      'la nuit : fenêtres allumées, étoiles, une lune qui éclaire (jamais noire)',
      c.nuit[0] === 1 && c.nuit[5] > 1 && c.nuit[1] > 0.5,
      c.nuit
    );
    ok('le soleil va d’est (aube) en ouest (crépuscule)', c.aube[4] > 0.9 && c.crep[4] < -0.9, [c.aube, c.crep]);
    ok('au passage du jour à la nuit, la lumière baisse à zéro (pas de saut d’ombres)', c.bascule[1] === 0, c.bascule);
    ok('un fondu entre deux ciels', c.fondu[1] > 1.3 && c.fondu[1] < 1.7, c.fondu);
    // (12/12) l'astre à anneau à partir du palier 4, l'aurore au palier 6 seulement ; rayHaut dans les cinq ciels (les fondus ne font pas de NaN)
    const pa = await p.evaluate(() => {
      const g = __g(),
        e0 = g.save.evo,
        ph0 = g.RN.photo,
        f = n => {
          g.save.evo = n;
          g.RN.photo = { m: 'nuit' };
          const A = g.rnAmbiance();
          return [A.pOn > 0 ? 1 : 0, A.kAur > 0 ? 1 : 0];
        },
        r = { p3: f(3), p4: f(4), p5: f(5), p6: f(6), ray: Object.values(g.RN_AMB).map(A => A.rayHaut) };
      g.save.evo = e0;
      g.RN.photo = ph0;
      g.rnAmbiance();
      return r;
    });
    ok(
      'l’astre à anneau à partir du palier 4, l’aurore au palier 6 seulement',
      pa.p3.join() === '0,0' && pa.p4.join() === '1,0' && pa.p5.join() === '1,0' && pa.p6.join() === '1,1',
      pa
    );
    ok(
      'la part des rayons gardée en altitude : un nombre dans chaque ciel',
      pa.ray.length === 5 && pa.ray.every(Number.isFinite),
      pa.ray
    );
    const li = await p.evaluate(() =>
      __g()
        .rnLieux()
        .map(l => l[0])
    );
    ok(
      'la grande carte : des noms de lieux sur l’île d’essai',
      li.length >= 2 && li.every(n => typeof n === 'string'),
      li
    );
    ok(
      'le moment du jour se lit',
      ['aube', 'jour', 'doree', 'crepuscule', 'nuit'].includes(await p.evaluate(() => __g().rnMoment(100)))
    );
    if (!R128) {
      const r = await p.evaluate(() => [__g().RN.on, __g().rnVoulu()]);
      ok('moteur d’aperçu des tests : le rendu d’avant', !r[0] && !r[1], r);
    } else {
      await img(45);
      const etat = () =>
        p.evaluate(() => {
          const g = __g();
          return {
            on: g.RN.on,
            panne: g.RN.panne,
            err: g.RN.err,
            ciel: g.lsky.material.fragmentShader.includes('cAur'),
            brume: [g.lob.fog.near, g.lob.fog.far],
            ombre: g.lSunL.castShadow,
            loin: g.lcam.far,
            eau: g.EAUM.m.material === g.EAUM.mat,
            lum: g.K.MAT.g.color.r,
            tri: g.LRI.triangles,
            herbe: g.RNH.n,
            lac: g.EAUM.n,
            reflet: g.RNE.plat
          };
        });
      const a = await etat();
      ok('île d’essai, vrai three.js : la chaîne tourne', a.on && !a.panne && a.tri > 0 && a.ombre && !a.ciel, a);
      ok('l’herbe haute est posée, légère (moins de 20 000 touffes)', a.herbe > 500 && a.herbe < 20000, a.herbe);
      ok('le lac de la montagne a de l’eau', a.lac > 300, a.lac);
      await img(140);
      const vie = await p.evaluate(() => {
        const V = __g().RNV;
        return [
          !!(V.grp && V.grp.parent),
          V.scan,
          V.pres.length,
          V.mout.length,
          !!__g().rnLac(),
          typeof __g().SND.lieu,
          __g().MUSIQUE.morceaux.includes('ilenuit')
        ];
      });
      ok(
        'la vie : le groupe est dans la scène, les prés sont cherchés, des moutons',
        vie[0] && vie[2] >= 1 && vie[3] >= 6,
        vie
      );
      ok('les sons du lieu et la musique de nuit existent', vie[5] === 'function' && vie[6], vie);
      // la nuit : les gardes (4 au moins) sortent la lanterne, les habitants prennent le chemin de la maison ; au jour, tout revient
      await p.evaluate(() => {
        window.__rnHeure = 1950;
        for (const N of __g().PAY.pnj) N.wait = Math.min(N.wait, 0.2);
      });
      await img(40);
      const nt = await p.evaluate(() => {
        const g = __g(),
          P = g.PAY.pnj,
          G = P.filter(N => N.job && N.job.k === 'garde');
        return [
          g.rnVieNuit(),
          G.length,
          G.filter(N => N.lant && N.lant.visible).length,
          P.filter(N => N.rentre != null).length,
          P.filter(N => !N.an && !N.fixe).length - G.length,
          g.MUSIQUE.etat().voulu
        ];
      });
      ok('la nuit : 4 gardes au moins, tous la lanterne allumée', nt[0] && nt[1] >= 4 && nt[2] === nt[1], nt);
      ok('la nuit : les habitants rentrent', nt[4] === 0 || nt[3] >= 1, nt);
      await p.evaluate(() => (window.__rnHeure = 600));
      await img(12);
      const jr = await p.evaluate(() => {
        const g = __g(),
          P = g.PAY.pnj;
        return [
          g.rnVieNuit(),
          P.filter(N => N.lant && N.lant.visible).length,
          P.filter(N => N.veille && N.g.visible).length
        ];
      });
      ok('le jour : plus de lanterne, les veilleurs sont rentrés', !jr[0] && jr[1] === 0 && jr[2] === 0, jr);
      await p.evaluate(() => delete window.__rnHeure);
      // le bouton DEV « Nouveau rendu : non » : tout comme avant
      await p.evaluate(() => {
        const g = __g();
        g.ldevDraw();
        document.querySelector('#lDevP [data-a="rn:r"]').click();
      });
      await img(6);
      const e = await etat();
      ok(
        '« Nouveau rendu : non » : le ciel, la brume, la lumière, l’eau et la caméra d’avant',
        !e.on &&
          e.ciel &&
          e.brume[0] === 140 &&
          e.brume[1] === 860 &&
          !e.ombre &&
          e.loin === 1100 &&
          e.eau &&
          e.lum === 1,
        e
      );
      const reste = await p.evaluate(() => {
        const g = __g();
        let n = 0;
        g.lob.traverse(o => {
          if (
            o.customDepthMaterial ||
            (o.name || '').startsWith('rn_') ||
            (o.material && /^rn_/.test(o.material.name || ''))
          )
            n++;
        });
        return n;
      });
      ok('éteint : plus rien du nouveau rendu dans la scène', reste === 0, reste);
      // (12/12) le soleil du jeu d'avant retrouve sa direction : sa cible est bien revenue au centre (sinon l'éclairage d'avant restait faussé)
      const cib = await p.evaluate(() => {
        const e = __g().lSunL.target.matrixWorld.elements;
        return [e[12], e[13], e[14]];
      });
      ok(
        'éteint : la cible du soleil est revenue au centre',
        cib.every(v => v === 0),
        cib
      );
      await p.evaluate(() => document.querySelector('#lDevP [data-a="rn:r"]').click());
      await img(8);
      const r = await etat();
      ok('rallumé : la chaîne repart', r.on && !r.panne && r.ombre, r);
      await img(12);
      // (bloc B) « Qualité : haute / basse » : par appareil, rien dans la sauvegarde ; basse = ni reflet, ni rayons, ni occlusion, ombres à 60 m en 1 024,
      // herbe sur deux anneaux, 3D à 0,6 ; haute : tout revient
      const q1 = await p.evaluate(() => {
        const g = __g();
        g.RN.photo0 = g.RN.photo;
        g.RN.photo = null;
        const r = {
          lig: g
            .lobAvecQualite([{ id: 'snd' }, { id: 'mus' }, { id: 'aj' }])
            .map(l => l.id)
            .join(),
          haut: [g.rnOpt('ray'), g.rnOpt('occ'), g.rnOpt('reflet')].join()
        };
        g.rnQualite(true);
        r.cle = localStorage.getItem('ile5-qualite');
        r.bas = [g.rnOpt('ray'), g.rnOpt('occ'), g.rnOpt('reflet'), g.rnOpt('omb'), g.rnOpt('herbe')].join();
        r.ech = g.rnEch();
        r.sauve = JSON.stringify(g.save).indexOf('qual') >= 0;
        return r;
      });
      await img(8);
      const q2 = await p.evaluate(() => {
        const g = __g(),
          S = g.lSunL.shadow,
          r = {
            carte: S.mapSize.x,
            demi: Math.round(S.camera.right),
            anneaux: g.RNH.lots.map(l => (l.visible ? 1 : 0)).join(''),
            pr: Math.round((g.renderer.getPixelRatio() / g.RN.pr0) * 100) / 100
          };
        g.rnQualite(false);
        return r;
      });
      await img(8);
      const q3 = await p.evaluate(() => {
        const g = __g(),
          r = {
            carte: g.lSunL.shadow.mapSize.x,
            anneaux: g.RNH.lots.map(l => (l.visible ? 1 : 0)).join(''),
            cle: localStorage.getItem('ile5-qualite'),
            haut: [g.rnOpt('ray'), g.rnOpt('occ'), g.rnOpt('reflet')].join()
          };
        g.RN.photo = g.RN.photo0;
        return r;
      });
      const hb = await p.evaluate(() => {
        const g = __g();
        return g.RNH.nb.map((n, k) => [n, g.RN_HERBE[k][6]]);
      });
      ok(
        'l’herbe : aucun anneau à son plafond (sinon elle manque d’un côté)',
        hb.length === 5 && hb.some(a => a[0] > 0) && hb.every(a => a[0] < a[1]),
        hb
      );
      ok('Paramètres : la ligne « Qualité » juste sous « Musique »', q1.lig === 'snd,mus,qual,aj', q1.lig);
      ok(
        'Qualité basse : ni rayons, ni occlusion, ni reflet du décor ; ombres et herbe gardées ; 3D à 0,6',
        q1.bas === 'false,false,false,true,true' && q1.ech === 0.6 && q2.pr === 0.6,
        [q1, q2]
      );
      ok(
        'Qualité basse : ombres à 60 m dans une carte de 1 024, herbe jusqu’à 28 m (3 anneaux sur 5)',
        q2.carte === 1024 && q2.demi === 60 && q2.anneaux === '11100',
        q2
      );
      ok(
        'Qualité : gardée sur l’appareil (pas dans la sauvegarde)',
        q1.cle === 'basse' && q3.cle === null && !q1.sauve,
        [q1.cle, q3.cle, q1.sauve]
      );
      ok('Qualité haute : tout revient', q3.haut === q1.haut && q3.carte === 1536 && q3.anneaux === '11111', q3);
      // chaque effet a son bouton
      const bt = await p.evaluate(() => {
        __g().ldevDraw();
        return [...document.querySelectorAll('#lDevP [data-a^="rn:"]')].map(b => b.dataset.a);
      });
      ok(
        'un bouton DEV par effet et l’outil « Moment »',
        ['rn:omb', 'rn:occ', 'rn:halo', 'rn:ray', 'rn:herbe', 'rn:reflet', 'rn:fee', 'rn:mom'].every(k =>
          bt.includes(k)
        ),
        bt
      );
      // (12/12) les boutons DEV « Sons : une couche à la fois » (8 positions, rien de gardé) et « Remettre le lac en eau »
      const sl = await p.evaluate(() => {
        const g = __g(),
          clic = a => document.querySelector('#lDevP [data-a="' + a + '"]').click(),
          r = {
            boutons: ['rn:son', 'rn:lac', 'rn:sol', 'rn:mes', 'rn:ech'].every(
              a => !!document.querySelector('#lDevP [data-a="' + a + '"]')
            ),
            solo: []
          };
        for (let i = 0; i < g.RN_SOLO.length; i++) {
          clic('rn:son');
          g.ldevDraw();
          r.solo.push(g.RNV.solo);
        }
        g.save.eauLac = 1;
        clic('rn:lac');
        r.lac = g.save.eauLac;
        r.garde =
          JSON.stringify(g.save).indexOf('solo') < 0 && (localStorage.getItem('ile5-rendu') || '').indexOf('solo') < 0;
        return r;
      });
      ok(
        'DEV : « Sons : une couche à la fois » fait le tour des 8 positions, « Remettre le lac en eau » remplit le lac',
        sl.boutons && sl.solo.join() === '1,2,3,4,5,6,7,0' && sl.lac === 1 && sl.garde,
        sl
      );
      // (bloc C) les vrais modèles : construits sans panne, à leur place, dans le budget ; on ne traverse pas les murs ; le bouton DEV les enlève
      await p.waitForFunction(() => __g().RNM.pret || __g().RNM.panne, null, { timeout: 120000 }).catch(() => {});
      await img(3);
      const vm = await p.evaluate(() => {
        const g = __g(),
          M = g.RNM,
          S = M.sites || { hameaux: [] },
          h0 = S.hameaux[0],
          dans = () => !!M.obs.length && g.lobCercles().includes(M.obs[0]),
          r = {
            bouton: !!document.querySelector('#lDevP [data-a="rn:mod"]'),
            panne: M.panne || '',
            pret: M.pret,
            hameaux: S.hameaux.length,
            lieux: ['mas', 'pont', 'cerisiers', 'erables', 'rive'].filter(k => S[k]).join(),
            tri: M.tri,
            arbres: M.arbres ? M.arbres.L.length : -1,
            poses: 0,
            scene: !!(M.grp && M.grp.parent),
            murs: dans(),
            marche: !S.rive || g.LWALK.includes(M.marche[0]),
            vitre: M.mat ? M.mat.on.emissiveIntensity : -1,
            nuit: g.RN.A.nuit || 0
          };
        if (M.arbres) for (const k in M.arbres.niv) for (const lot of M.arbres.niv[k]) r.poses += lot[0].count;
        // une maison à taille d'homme : la boîte du premier hameau ne dépasse pas 10 m de haut (deux niveaux de 3 m et le toit)
        const hm = M.grp && M.grp.children.find(o => o.name === 'hameau0');
        if (hm && h0) {
          let y1 = -1e9;
          hm.traverse(o => {
            if (!o.isMesh) return;
            o.geometry.computeBoundingBox();
            y1 = Math.max(y1, o.geometry.boundingBox.max.y);
          });
          r.haut = +(y1 - g.hAt(h0.x, h0.z)).toFixed(1);
        }
        document.querySelector('#lDevP [data-a="rn:mod"]').click();
        return r;
      });
      await img(3);
      const vm2 = await p.evaluate(() => {
        const g = __g(),
          M = g.RNM,
          r = {
            scene: !!(M.grp && M.grp.parent),
            murs: !!M.obs.length && g.lobCercles().includes(M.obs[0]),
            marche: !!M.marche.length && g.LWALK.includes(M.marche[0]),
            garde: JSON.stringify(g.save).indexOf('hameau') < 0
          };
        document.querySelector('#lDevP [data-a="rn:mod"]').click();
        return r;
      });
      await img(3);
      ok(
        'vrais modèles : 3 hameaux, mas, pont rouge, cerisiers et érables construits sans panne, au plus 150 000 triangles, maisons à taille d’homme, vitres allumées selon la nuit',
        vm.bouton &&
          !vm.panne &&
          vm.pret &&
          vm.hameaux === 3 &&
          ['mas', 'pont', 'cerisiers', 'erables'].every(k => vm.lieux.split(',').includes(k)) &&
          vm.tri > 20000 &&
          vm.tri <= 150000 &&
          vm.arbres >= 20 &&
          vm.poses === vm.arbres &&
          vm.haut > 6 &&
          vm.haut < 14 &&
          Math.abs(vm.vitre - 2.6 * Math.min(1, vm.nuit * 1.5)) < 0.3, // les vitres suivent la nuit
        vm
      );
      ok(
        'vrais modèles : dans la scène, leurs murs bloquent, on marche sur le ponton ; le bouton DEV enlève tout (rien dans la sauvegarde)',
        vm.scene && vm.murs && vm.marche && !vm2.scene && !vm2.murs && !vm2.marche && vm2.garde,
        [vm, vm2]
      );
      // (bloc D) les biomes : des pièces de l'outil de construction, dans la roue des décors ; gardés sur l'appareil, jamais dans la sauvegarde
      const b1 = await p.evaluate(() => {
        const g = __g(),
          B = g.BIO,
          R = g.BIO_T.riziere.R;
        g.roueChoix('dec', 'bio:riziere');
        const t = [B.taille];
        g.roueChoix('dec', 'bio:riziere');
        t.push(B.taille);
        g.roueChoix('dec', 'bio:riziere');
        t.push(B.taille);
        g.roueChoix('dec', 'bio:riziere');
        t.push(B.taille);
        // une place libre, la plus proche du centre
        let lieu = null;
        for (let r = 30; r < 200 && !lieu; r += 6)
          for (let a = 0; a < 6.28 && !lieu; a += 0.2) {
            const x = Math.sin(a) * r,
              z = 60 + Math.cos(a) * r;
            if (!g.bioWhy('riziere', x, z, R)) lieu = [x, z];
          }
        const roue = g.roueArc('dec');
        if (!lieu) return { t, lieu };
        B.x = lieu[0];
        B.z = lieu[1];
        B.why = '';
        const fait = g.bioAct(1);
        return {
          t,
          lieu,
          fait,
          roue: JSON.stringify(roue).includes('bio:riziere'),
          n: B.L.length,
          item: B.item,
          outil: g.LB.tool,
          place: g.bioWhy('riziere', 0, 100, R),
          bord: g.bioWhy('riziere', 430, 0, R),
          dessus: g.bioWhy('riziere', lieu[0] + 3, lieu[1], R),
          garde: localStorage.getItem('ile5-biomes') || '',
          save: /riziere|"bio/.test(JSON.stringify(g.save))
        };
      });
      await p
        .waitForFunction(() => __g().BIO.grp && __g().BIO.grp.children.length === 1 && !__g().BIO.enCours, null, {
          timeout: 60000
        })
        .catch(() => {});
      await img(3);
      const b2 = await p.evaluate(() => {
        const g = __g(),
          B = g.BIO,
          L = B.L[0],
          haut = () => {
            let m = 0;
            for (let a = 0; a < 6.28; a += 0.4)
              for (const r of [0, 0.3, 0.6]) {
                const x = L.x + Math.sin(a) * L.R * r,
                  z = L.z + Math.cos(a) * L.R * r;
                m = Math.max(m, g.walkAt(x, z, g.hAt(x, z) + 1) - g.hAt(x, z));
              }
            return m;
          },
          o = {
            gene: g.bioGene('maison', L.x, L.z) + '|' + g.bioGene('maison', L.x + 300, L.z),
            scene: !!(B.grp && B.grp.parent),
            tri: B.tri,
            panne: B.panne || '',
            haut: haut(),
            n: B.grp ? B.grp.children[0].children.length : 0
          };
        document.querySelector('#lDevP [data-a="rn:bio"]').click();
        return o;
      });
      await img(4);
      const b3 = await p.evaluate(() => {
        const g = __g(),
          B = g.BIO,
          L = B.L[0],
          o = {
            scene: !!(B.grp && B.grp.parent),
            n: B.L.length,
            haut: L ? g.walkAt(L.x, L.z, g.hAt(L.x, L.z) + 1) - g.hAt(L.x, L.z) : -1
          };
        document.querySelector('#lDevP [data-a="rn:bio"]').click();
        return o;
      });
      await p.waitForFunction(() => __g().BIO.grp && __g().BIO.grp.parent, null, { timeout: 60000 }).catch(() => {});
      const b4 = await p.evaluate(() => {
        const g = __g(),
          B = g.BIO,
          o = { scene: !!(B.grp && B.grp.parent) };
        B.item = '';
        g.LB.item = '';
        B.vise = B.L[0];
        o.range = g.bioAct(1);
        o.n = B.L.length;
        o.garde = localStorage.getItem('ile5-biomes') || '';
        return o;
      });
      await img(4);
      const b5 = await p.evaluate(() => [__g().BIO.grp && __g().BIO.grp.parent ? 1 : 0, __g().LWALK.some(W => W.f)]);
      ok(
        'biomes : la rizière est dans la roue des décors ; la rechoisir change sa taille (moyenne, grande, petite, moyenne)',
        b1.roue && b1.t.join() === '1,2,0,1' && b1.outil === 'marteau' && b1.item === 'riziere',
        b1
      );
      ok(
        'biomes : posée sur une place libre, gardée sur l’appareil, rien dans la sauvegarde ; refusée sur la place, au bord et sur une autre',
        !!b1.lieu &&
          b1.fait &&
          b1.n === 1 &&
          /riziere/.test(b1.garde) &&
          !b1.save &&
          /place/.test(b1.place) &&
          /bord/.test(b1.bord) &&
          /Rizière/.test(b1.dessus),
        b1
      );
      ok(
        'biomes : la rizière est construite sans panne (sol, eau, riz), entre 3 000 et 40 000 triangles ; on marche sur ses bassins ; pas de bâtiment dessus',
        b2.scene &&
          /^Trop près : Rizière[^|]*\|$/.test(b2.gene) &&
          !b2.panne &&
          b2.n >= 3 &&
          b2.tri > 3000 &&
          b2.tri < 40000 &&
          b2.haut > 0.2 &&
          b2.haut < 2.2,
        b2
      );
      ok(
        'biomes : le bouton DEV les enlève (le sol de l’île revient, la liste reste) et les remet ; « Ranger » la retire de l’île et de l’appareil',
        !b3.scene &&
          b3.n === 1 &&
          Math.abs(b3.haut) < 0.01 &&
          b4.scene &&
          b4.range &&
          b4.n === 0 &&
          !/riziere/.test(b4.garde) &&
          b5[0] === 0,
        [b3, b4, b5]
      );
      // (bloc D) chaque autre biome : dans la roue, une place libre, construit sans panne et dans son budget, puis rangé
      const bCles = await p.evaluate(() => Object.keys(__g().BIO_T));
      const bT = {};
      for (const k of bCles) {
        if (k === 'riziere') continue;
        const lieu = await p.evaluate(k => {
          const g = __g(),
            B = g.BIO,
            R = g.BIO_T[k].R;
          for (let r = 20; r < g.RI; r += 5)
            for (let a = 0; a < 6.28; a += 0.12) {
              const x = Math.sin(a) * r,
                z = 60 + Math.cos(a) * r;
              if (g.bioWhy(k, x, z, R)) continue;
              B.L.push({ k, t: 1, x, z, r: 0.4, R });
              B.n++;
              return [x, z];
            }
          return null;
        }, k);
        if (!lieu) {
          bT[k] = { lieu };
          continue;
        }
        await p
          .waitForFunction(() => __g().BIO.L[0].tri !== undefined && !__g().BIO.enCours && __g().BIO.grp.parent, null, {
            timeout: 90000
          })
          .catch(() => {});
        await img(3);
        bT[k] = await p.evaluate(() => {
          const g = __g(),
            B = g.BIO,
            L = B.L[0],
            o = {
              lieu: 1,
              tri: L.tri,
              panne: B.panne || '',
              n: B.grp.children[0] ? B.grp.children[0].children.length : 0,
              obs: (L.obs || []).length,
              cercles: !(L.obs || []).length || g.lobCercles().includes(L.obs[0]),
              roue: JSON.stringify(g.roueArc('dec')).includes('bio:' + L.k)
            };
          B.L.length = 0;
          B.n++;
          return o;
        });
        await img(3);
      }
      if (process.env.VOIR)
        console.log('BIOMES', JSON.stringify(Object.fromEntries(Object.entries(bT).map(([k, o]) => [k, o.tri]))));
      const bMal = bCles.filter(k => {
        const o = bT[k];
        return (
          k !== 'riziere' &&
          !(o && o.lieu && !o.panne && o.n >= 1 && o.tri > 100 && o.tri < 60000 && o.cercles && o.roue)
        );
      });
      ok(
        'biomes : les ' +
          (bCles.length - 1) +
          ' autres pièces sont dans la roue, trouvent une place, se construisent sans panne (moins de 60 000 triangles), arrêtent le joueur',
        bCles.length >= 11 && !bMal.length,
        [bMal, bT]
      );
      // un bosquet posé, puis « Nouveau rendu : non » : plus rien des biomes dans la scène ni sous les pieds ; rallumé : il revient
      const bo = await p.evaluate(() => {
        const g = __g(),
          B = g.BIO;
        for (let r = 20; r < g.RI; r += 5)
          for (let a = 0; a < 6.28; a += 0.12) {
            const x = Math.sin(a) * r,
              z = 60 + Math.cos(a) * r;
            if (g.bioWhy('cerisaie', x, z, 13)) continue;
            B.L.push({ k: 'cerisaie', t: 1, x, z, r: 0, R: 13 });
            B.n++;
            return 1;
          }
        return 0;
      });
      await p
        .waitForFunction(() => __g().BIO.L[0].tri !== undefined && !__g().BIO.enCours && __g().BIO.grp.parent, null, {
          timeout: 90000
        })
        .catch(() => {});
      await img(3);
      const bo1 = await p.evaluate(() => {
        const g = __g(),
          o = [!!(g.BIO.grp && g.BIO.grp.parent), g.lobCercles().includes(g.BIO.L[0].obs[0])];
        document.querySelector('#lDevP [data-a="rn:r"]').click();
        return o;
      });
      await img(4);
      const bo2 = await p.evaluate(() => {
        const g = __g(),
          o = [
            !!(g.BIO.grp && g.BIO.grp.parent),
            g.lobCercles().includes(g.BIO.L[0].obs[0]),
            g.LWALK.some(W => W.f),
            g.BIO.L.length
          ];
        g.ldevDraw();
        document.querySelector('#lDevP [data-a="rn:r"]').click();
        return o;
      });
      await p.waitForFunction(() => __g().BIO.grp && __g().BIO.grp.parent, null, { timeout: 90000 }).catch(() => {});
      await img(4);
      const bo3 = await p.evaluate(() => {
        const g = __g(),
          o = [!!(g.BIO.grp && g.BIO.grp.parent), /cerisaie/.test(JSON.stringify(g.save))];
        g.BIO.L.length = 0;
        g.BIO.n++;
        return o;
      });
      await img(3);
      ok(
        'biomes : « Nouveau rendu : non » enlève le bosquet de la scène et ses troncs des obstacles (la liste reste) ; rallumé, il revient ; rien dans la sauvegarde',
        bo && bo1[0] && bo1[1] && !bo2[0] && !bo2[1] && !bo2[2] && bo2[3] === 1 && bo3[0] && !bo3[1],
        [bo, bo1, bo2, bo3]
      );
      for (const k of ['omb', 'occ', 'halo', 'ray', 'herbe', 'reflet', 'fee']) {
        await p.evaluate(k => document.querySelector('#lDevP [data-a="rn:' + k + '"]').click(), k);
        await img(3);
      }
      const s = await etat();
      ok(
        'tous les effets éteints un par un : la chaîne tourne encore, sans herbe ni ombres',
        s.on && !s.panne && !s.ombre && s.herbe >= 0,
        s
      );
      // (fluidité) la 3D dessinée plus petite, et le bouton « Mesurer »
      const taille = () =>
        p.evaluate(() => {
          const g = __g(),
            c = g.renderer.domElement;
          return [c.width, c.clientWidth, g.renderer.getPixelRatio(), g.RN.pr0];
        });
      await p.evaluate(() => (window.__rnEch = 0.75));
      await img(3);
      const t1 = await taille();
      ok('la 3D est dessinée à 0,75 de l’écran', Math.abs(t1[0] - t1[1] * t1[3] * 0.75) <= 1, t1);
      await p.evaluate(() => {
        window.__rnEch = 0;
        window.__rnMesA = 30;
        window.__rnMesD = 60;
        localStorage.setItem('ile5-avant', localStorage.getItem('ile5-rendu') || '');
        document.querySelector('#lDevP [data-a="rn:mes"]').click();
      });
      for (let i = 0; i < 60 && !(await p.evaluate(() => !!document.getElementById('rnMes'))); i++) await img(20);
      const me = await p.evaluate(() => {
        const g = __g(),
          d = document.getElementById('rnMes');
        return {
          txt: d ? d.querySelector('pre').textContent : '',
          force: g.RN.force,
          mes: g.RN.mes,
          opts: localStorage.getItem('ile5-rendu') === localStorage.getItem('ile5-avant'),
          bandeau: !!document.getElementById('rnMesB'),
          copier: d ? !!d.querySelector('[data-m=c]') : false
        };
      });
      if (process.env.VOIR) console.log(me.txt);
      const lg = me.txt.split('\n').filter(l => /\d M/.test(l));
      ok(
        '« Mesurer » : 23 lignes (jeu d’avant, chaque effet seul, trois tailles, tout sauf chacun en pleine taille, deux contrôles), un bouton « Copier »',
        lg.length === 23 &&
          /^Jeu d’avant/.test(lg[0]) &&
          /^Tout allumé, 3D à 1 /.test(lg[12]) &&
          /^3D à 1, à nouveau/.test(lg[21]) &&
          /^Tout allumé, à nouveau/.test(lg[22]) &&
          (me.txt.match(/Contrôle /g) || []).length === 2 &&
          me.copier &&
          !me.bandeau,
        me.txt
      );
      // (mesure du 12/12 sur l'iPhone) allumer et éteindre les effets n'empile rien : « Tout allumé » dessine autant à la fin qu'au milieu
      const tri = l => parseFloat((l.match(/([\d,]+) M/) || [0, '0'])[1].replace(',', '.')),
        app = l => +(l.match(/ M\s+(\d+)/) || [0, 0])[1],
        lA = lg.find(l => /^Tout allumé  /.test(l)) || '',
        lB = lg[22] || '';
      ok(
        '« Mesurer » : « Tout allumé » dessine autant à la fin qu’au milieu (rien ne s’empile), et plus que la chaîne seule',
        tri(lA) > 0 &&
          Math.abs(tri(lB) - tri(lA)) <= 0.03 + tri(lA) * 0.05 &&
          Math.abs(app(lB) - app(lA)) <= 8 + app(lA) * 0.05 &&
          tri(lA) > tri(lg[1]),
        [lA, lB, lg[1]]
      );
      ok('« Mesurer » fini : plus rien d’imposé, les boutons DEV comme avant', !me.force && !me.mes && me.opts, me);
      await p.evaluate(() => {
        document.querySelector('#rnMes [data-m=x]').click();
        localStorage.removeItem('ile5-avant');
      });
      await p.evaluate(() => document.querySelector('#lDevP [data-a="rn:r"]').click());
      await img(4);
      const t2 = await taille();
      ok(
        '« Nouveau rendu : non » : la taille de dessin d’avant',
        t2[2] === t2[3] && t2[0] === Math.floor(t2[1] * t2[3]),
        t2
      );
      await p.evaluate(() => {
        __g().ldevDraw();
        document.querySelector('#lDevP [data-a="rn:r"]').click();
      });
      await img(4);
      const sv = await p.evaluate(() => /"(omb|occ|halo|ray|herbe|reflet|fee|mom)":/.test(JSON.stringify(__g().save)));
      ok('rien dans la sauvegarde', !sv);
      const mo = await p.evaluate(() => {
        const e = document.getElementById('rnMom');
        return e ? [e.hidden, e.style.background.length] : null;
      });
      ok('le petit soleil / la petite lune existe près de la mini-carte', !!mo && mo[1] > 0, mo);
    }
    ok('île d’essai : aucune erreur', !errs.length, errs);
  }
  console.log(rate ? rate + ' RATÉ(S)' : 'tout passe');
  await b.close();
  process.exit(rate ? 1 : 0);
})();
