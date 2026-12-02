// Test des outils de l'Atelier ajoutés le 02/12 (page d'accueil devenue page principale, rangement, vignettes prêtes d'avance, scènes,
// comparer, barre d'outils de la vue, inspiration, passage d'une île à l'autre)
// comme sur un téléphone Android : profil Pixel 7 de Playwright, en portrait puis en paysage. Appelé par dessin/test.js, qui compte les OK
// et les ratés. Les pages sont servies par un petit serveur (le dossier dessin/, comme GitHub Pages) pour que les images se chargent.
const http = require('http');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { devices } = require('playwright');

function serveur(dir) {
  const types = {
    '.html': 'text/html; charset=utf-8',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.webp': 'image/webp',
    '.webmanifest': 'application/manifest+json',
    '.json': 'application/json'
  };
  const s = http.createServer((q, r) => {
    const u = decodeURIComponent(new URL(q.url, 'http://x').pathname);
    const f = path.join(dir, u.endsWith('/') ? u + 'index.html' : u);
    if (!f.startsWith(dir) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) {
      r.writeHead(404);
      r.end();
      return;
    }
    r.writeHead(200, { 'Content-Type': types[path.extname(f)] || 'application/octet-stream' });
    fs.createReadStream(f).pipe(r);
  });
  return new Promise(res => s.listen(0, '127.0.0.1', () => res(s)));
}

module.exports = async function testOutils(chromium, args, note) {
  const dir = __dirname;
  const srv = await serveur(dir);
  const base = 'http://127.0.0.1:' + srv.address().port + '/';
  const captures = process.env.CAPTURES || os.tmpdir();
  const b = await chromium.launch({ args });
  for (const profil of ['Pixel 7', 'Pixel 7 landscape']) {
    const ctx = await b.newContext(Object.assign({}, devices[profil], { acceptDownloads: true }));
    const p = await ctx.newPage();
    const errs = [];
    p.on('pageerror', e => errs.push(e.message));
    p.on('console', m => {
      if (m.type() === 'error') errs.push(m.text());
    });
    const verifie = (nom, cond, detail) => note('outils ' + profil + ' : ' + nom, cond, detail);
    const tape = async (sel, attente) => {
      await p.locator(sel).first().tap();
      await p.waitForTimeout(attente || 250);
    };
    const vu = sel => p.locator(sel).first().isVisible();
    const ev = (fn, a) => p.evaluate(fn, a);

    // la page d'accueil s'ouvre au démarrage
    await p.goto(base + 'index.html');
    await p.waitForFunction(() => window.VIS && window.VIS.info);
    await p.waitForTimeout(300);
    verifie("l'accueil s'ouvre au démarrage", await vu('#accueil'));
    await p.waitForFunction(() => /triangles/.test((document.querySelector('#amodele .inf') || {}).textContent || ''));
    const acc = await ev(() => {
      const c = document.querySelector('#acorps');
      return {
        tuiles: document.querySelectorAll('#acorps .tuile').length,
        carte: !!document.querySelector('#amodele #areprendre') && !!document.querySelector('#amodele #atcomparer'),
        infos: document.querySelector('#amodele .inf').textContent,
        mondes: document.querySelectorAll('#ahaut .mondes button').length,
        onglets: [...document.querySelectorAll('#atabs button')].map(b => b.dataset.o).join(),
        inspi: document.querySelectorAll('#acorps .inspi .icarte').length,
        large: c.scrollWidth <= c.clientWidth + 1 && document.documentElement.scrollWidth <= innerWidth + 1
      };
    });
    verifie(
      'accueil : ton modèle (infos, Voir en 3D, Comparer), 4 tuiles, 3 îles, 4 onglets, 3 inspirations, rien ne dépasse',
      acc.carte &&
        /triangles .* m$/.test(acc.infos) &&
        acc.tuiles === 4 &&
        acc.mondes === 3 &&
        acc.onglets === 'atelier,modeles,scenes,reglages' &&
        acc.inspi === 3 &&
        acc.large,
      JSON.stringify(acc)
    );
    const petits = await ev(() =>
      [...document.querySelectorAll('#acorps button,#acorps a.tuile,#ahaut button,#atabs button')]
        .filter(b => b.offsetParent && b.getBoundingClientRect().height < 43.5)
        .map(b => b.id || b.textContent.slice(0, 20))
    );
    verifie('accueil : tous les boutons font 44 px de haut au moins', petits.length === 0, petits.join(','));
    await ev(() => (document.querySelector('#acorps').scrollTop = 1e5));
    await p.waitForTimeout(600);
    const imgs = await ev(() =>
      [...document.querySelectorAll('#acorps .inspi img')].map(i => i.complete && i.naturalWidth > 0)
    );
    verifie(
      "accueil : les trois images d'inspiration se chargent",
      imgs.length === 3 && imgs.every(Boolean),
      JSON.stringify(imgs)
    );
    if (profil === 'Pixel 7') await p.screenshot({ path: path.join(captures, 'outils-accueil.png') });
    await tape('#aferme');
    verifie("« Aller à la 3D » ferme l'accueil", !(await vu('#accueil')));
    await p.reload();
    await p.waitForFunction(() => window.VIS && window.VIS.info);
    verifie("l'accueil ne revient pas au rechargement (une fois par lancement)", !(await vu('#accueil')));
    await tape('#baccueil');
    verifie("le bouton 🏠 rouvre l'accueil", await vu('#accueil'));
    // ◀ ▶ sur la carte : un autre modèle, sans quitter l'accueil
    const m0 = await ev(() => window.VIS.etat.it.id);
    await tape('#amodele .tmact button.fl:last-child', 400);
    await p.waitForFunction(m => window.VIS.etat.it.id !== m && !window.VIS.rangement.CHG.it, m0, { timeout: 20000 });
    const m1 = await ev(() => [window.VIS.etat.it.n, document.querySelector('#amodele .tmtxt b').textContent]);
    verifie(
      "▶ sur la carte « Ton modèle » : le modèle suivant, l'accueil reste ouvert",
      (await vu('#accueil')) && m1[1].endsWith(m1[0]),
      m1.join(' / ')
    );
    await tape('#amodele .tmact button.fl:first-child', 400);
    await p.waitForFunction(m => window.VIS.etat.it.id === m, m0, { timeout: 20000 });
    // les onglets Scènes et Réglages
    await tape('#atabs button[data-o="scenes"]');
    verifie(
      'onglet Scènes : « Nouvelle scène » et la scène partagée « La rencontre »',
      (await vu('#asnouvelle')) && (await p.locator('#aps .sccarte:has-text("La rencontre")').count()) === 1
    );
    await tape('#atabs button[data-o="reglages"]');
    const an0 = await ev(() => window.VIS.etat.anim);
    await tape('#aranim');
    const an1 = await ev(() => window.VIS.etat.anim);
    await tape('#aranim');
    verifie('onglet Réglages : « Animation » coupe et relance', an0 !== an1 && (await ev(() => window.VIS.etat.anim)) === an0);
    await tape('#atabs button[data-o="atelier"]');
    await tape('#atmodeles');
    verifie(
      "« Tous mes modèles » : l'onglet Modèles, la liste dans l'accueil",
      (await vu('#accueil')) && (await vu('#apm #lcorps')) && !(await vu('#liste')) && (await vu('#atabs button.on[data-o="modeles"]'))
    );
    // les vignettes prêtes d'avance (dessin/vignettes.js) : tous les modèles en ont une, et elles se chargent
    const vg = await ev(() => {
      const R = window.VIS.rangement,
        sans = window.VIS.tous.filter(i => !R.vigDepot('index.html|' + i.id)).map(i => i.id);
      const imgs = [...document.querySelectorAll('#lcorps img.vig')].slice(0, 4);
      return { sans, n: imgs.length, src: imgs.filter(i => /^vignettes\//.test(i.getAttribute('src') || '')).length };
    });
    await p.waitForTimeout(800);
    const vgOk = await ev(() =>
      [...document.querySelectorAll('#lcorps img.vig')].slice(0, 4).every(i => i.complete && i.naturalWidth === 320)
    );
    verifie(
      "vignettes prêtes d'avance : tous les modèles en ont une, elles s'affichent dans la liste",
      vg.sans.length === 0 && vg.n === 4 && vg.src === 4 && vgOk,
      JSON.stringify(vg) + ' ' + vgOk
    );

    if (profil === 'Pixel 7') {
      // le rangement : favori, dossier, statut, filtres, vignettes ou liste serrée
      await ev(() => {
        localStorage.removeItem('atelier.rangement');
        const R = window.VIS.rangement.RG;
        R.fav = [];
        R.dossiers = [];
        R.statut = {};
      });
      await tape('#lfiltres button[data-f="tout"]');
      const ligne = '#lcorps .ligne:has(button.mod:has-text("Raie d’orage"))';
      verifie(
        "la raie d'orage est dans la liste (groupe Inspiration)",
        (await p.locator(ligne).count()) === 1 &&
          (await p.locator('#lcorps h3', { hasText: 'Inspiration' }).count()) === 1
      );
      await tape(ligne + ' button.opt');
      await tape('#mmcorps button:has-text("Ajouter aux favoris")');
      verifie(
        '⭐ ajoute aux favoris (et le bouton devient « Retirer »)',
        (await ev(() => window.VIS.rangement.RG.fav.length)) === 1 &&
          (await p.locator('#mmcorps button:has-text("Retirer des favoris")').count()) === 1
      );
      await tape('#mmcorps button:has-text("En cours")');
      verifie(
        'statut « En cours »',
        (await ev(() => Object.values(window.VIS.rangement.RG.statut))).join() === 'cours'
      );
      await tape('#mmcorps button:has-text("Ranger dans un dossier")');
      await tape('#mmcorps button:has-text("Nouveau dossier")');
      await p.locator('#mmnom').fill('Créatures du test');
      await p.locator('#mmnom').press('Enter');
      await p.waitForTimeout(250);
      const d = await ev(() => window.VIS.rangement.RG.dossiers.map(d => d.nom + ':' + d.m.length));
      verifie(
        'nouveau dossier, le modèle y est rangé',
        d.join() === 'Créatures du test:1' && (await p.locator('#mmcorps button:has-text("✓ ")').count()) >= 1,
        d.join()
      );
      await tape('#mmcorps button:has-text("C’est bon")');
      const chips = await ev(() =>
        [...document.querySelectorAll('#lfiltres button')].map(b => b.dataset.f || b.textContent)
      );
      verifie(
        'filtres : Favoris, Récents, statut, dossier, ＋ Dossier',
        ['fav', 'recents', 's:cours'].every(f => chips.includes(f)) &&
          chips.some(f => /^d:/.test(f)) &&
          chips.includes('＋ Dossier'),
        chips.join(',')
      );
      await tape('#lfiltres button[data-f="fav"]');
      verifie(
        'filtre ⭐ Favoris : la raie seule',
        (await p.locator('#lcorps .ligne').count()) === 1 && (await p.locator(ligne).count()) === 1
      );
      await tape('#lfiltres button[data-f^="d:"]');
      verifie(
        'filtre du dossier : la raie seule',
        (await p.locator('#lcorps .ligne').count()) === 1 && (await p.locator('#lcorps .dtete').count()) === 1
      );
      await tape('#lfiltres button[data-f="s:cours"]');
      verifie(
        'filtre du statut : la raie, avec sa pastille',
        (await p.locator('#lcorps .ligne').count()) === 1 &&
          (await p.locator('#lcorps button.mod[data-st="cours"][data-fav="1"]').count()) === 1
      );
      await tape('#lfiltres button[data-f="tout"]');
      const g0 = await ev(() => document.querySelector('#lcorps').classList.contains('grille'));
      await tape('#lvue');
      const g1 = await ev(() => document.querySelector('#lcorps').classList.contains('grille'));
      await tape('#lvue');
      verifie('▦ / ☰ : vignettes en grille ou liste serrée', g0 !== g1);
      await p.screenshot({ path: path.join(captures, 'outils-liste.png') });
      // la raie s'ouvre depuis la liste
      await tape(ligne + ' button.mod', 600);
      verifie(
        "la raie s'ouvre, sans erreur",
        !(await vu('#liste')) &&
          (await ev(() => window.VIS.etat.it.id)) === 'inspi.raie' &&
          !(await ev(() => window.VIS.info.erreur))
      );

      // la barre d'outils de la vue : vues, plein écran, fond, raccourcis
      await tape('#rvues');
      verifie('🎥 ouvre les vues', await vu('#rpop .grillev'));
      await tape('#rpop button[data-v="dessus"]', 900);
      verifie('vue de dessus', (await ev(() => window.VIS.vue.el)) > 80, String(await ev(() => window.VIS.vue.el)));
      await p.keyboard.press('1');
      await p.waitForTimeout(900);
      verifie('touche 1 : vue de face', Math.abs((await ev(() => window.VIS.vue.el)) - 8) < 1);
      await tape('#raff');
      await tape('#rpop .fonds button[data-f="nuit"]');
      verifie('fond de nuit (retenu)', (await ev(() => localStorage.getItem('atelier.fond'))) === 'nuit');
      await tape('#rpop .fonds button[data-f="ciel"]');
      await tape('#rpop button:has-text("Plein écran")');
      verifie(
        'plein écran : les barres se cachent',
        (await ev(() => document.body.classList.contains('plein'))) && !(await vu('#bas'))
      );
      await tape('#rplein');
      verifie(
        'on sort du plein écran',
        !(await ev(() => document.body.classList.contains('plein'))) && (await vu('#bas'))
      );

      // comparer : le dragon tête 2 (ses dessins, les versions de son Claude, maintenant)
      await ev(() => window.VIS.afficher('dragon.feu.v2', { recentrer: true }));
      await tape('#baccueil');
      await tape('#atcomparer');
      await p.waitForFunction(
        () => window.VIS.comparer.CP.on && !window.VIS.comparer.CP.cherche && window.VIS.comparer.CP.etats.length > 1,
        null,
        { timeout: 60000 }
      );
      await p.waitForTimeout(1500);
      const cp = await ev(() => {
        const C = window.VIS.comparer.CP;
        return {
          types: [...new Set(C.etats.map(e => e.type))],
          n: C.etats.length,
          choix: C.choix.slice(),
          mode: C.mode,
          places: C.choix.map(i => (C.etats[i] ? C.etats[i].type + ':' + (C.etats[i].k || '') : '')),
          puces: [...document.querySelectorAll('#cpchoix .place button:first-child span')].map(b => b.textContent)
        };
      });
      verifie(
        'comparer : dessins, versions de ton Claude et maintenant',
        ['dessin', 'version', 'maintenant'].every(t => cp.types.includes(t)) && cp.choix[0] >= 0 && cp.choix[2] >= 0,
        JSON.stringify(cp)
      );
      verifie(
        'comparer, la famille du dragon : Avant son dessin, Pendant la tête 1, Après la tête 2',
        cp.places.join() === 'dessin:,maintenant:dragon.feu,maintenant:dragon.feu.v2' &&
          cp.puces.join() === '✍️ Ton dessin,🤖 Tête 1,🤖 Tête 2',
        JSON.stringify(cp)
      );
      await p.screenshot({ path: path.join(captures, 'outils-comparer.png') });
      await tape('#cpmode [data-m="rideau"]', 800);
      verifie(
        'comparer : rideau',
        (await ev(() => window.VIS.comparer.CP.mode)) === 'rideau' && (await vu('#cprideau'))
      );
      await tape('#cpmode [data-m="un"]', 800);
      verifie('comparer : une à la fois', (await ev(() => window.VIS.comparer.CP.mode)) === 'un');
      await tape('#cpmode [data-m="cote"]', 800);
      await tape('#cpfini', 500);
      verifie(
        'on sort de Comparer (le modèle revient)',
        !(await ev(() => window.VIS.comparer.CP.on)) && (await ev(() => window.VIS.info.tris)) > 0
      );

      // une scène : ＋ Ajouter (la liste sert à choisir), annuler / refaire, Fini
      await tape('#baccueil');
      await tape('#atscene', 600);
      verifie('« Composer une scène » ouvre le mode Scène', await ev(() => window.VIS.scene.SC.on));
      const scenes = await ev(() => window.VIS.scene.SCST.l.map(s => s.id + ':' + s.items.length));
      verifie(
        'la scène partagée « La rencontre » est arrivée (11 modèles)',
        scenes.includes('depot-la-rencontre:11'),
        scenes.join(',')
      );
      await tape('#scplus');
      await tape('#edscorps button:has-text("Mes scènes")');
      await tape('#edscorps button:has-text("Nouvelle scène")', 500);
      const n0 = await ev(() => window.VIS.scene.courante().items.length);
      verifie(
        '⋯ → Mes scènes → Nouvelle scène (vide)',
        n0 === 0 && (await ev(() => window.VIS.scene.SCST.l.length)) === scenes.length + 1
      );
      for (const q of ['Tortue-bosquet', 'Raie d’orage']) {
        await tape('#scitems button.ajout');
        verifie(
          '＋ Ajouter : la liste sert à choisir',
          (await vu('#liste')) && (await ev(() => document.querySelector('#liste').classList.contains('choisir')))
        );
        await p.locator('#chercher').fill(q.slice(0, 6));
        await p.waitForTimeout(150);
        await tape('#lcorps button.mod:has-text("' + q + '")', 900);
      }
      const sc = await ev(() => ({
        n: window.VIS.scene.courante().items.length,
        objs: window.VIS.scene.SC.objs.length
      }));
      verifie('deux modèles ajoutés à la scène', sc.n === n0 + 2 && sc.objs === sc.n, JSON.stringify(sc));
      await tape('#scannule', 500);
      verifie('↶ annule le dernier ajout', (await ev(() => window.VIS.scene.courante().items.length)) === n0 + 1);
      await tape('#screfait', 500);
      verifie('↷ le refait', (await ev(() => window.VIS.scene.courante().items.length)) === n0 + 2);
      await tape('#scoutils [data-o="bouge"]');
      verifie('outil Déplacer choisi', (await ev(() => window.VIS.scene.SC.outil)) === 'bouge');
      await p.screenshot({ path: path.join(captures, 'outils-scene.png') });
      await tape('#scfini', 500);
      verifie('Fini : on sort de la scène', !(await ev(() => window.VIS.scene.SC.on)) && (await vu('#bas')));

      // l'inspiration : la scène « La rencontre » s'ouvre depuis l'accueil
      await ev(() => (document.querySelector('#acorps').scrollTop = 0));
      await tape('#baccueil');
      await tape('#acorps .inspi .icarte:has-text("La rencontre")', 600);
      await p
        .waitForFunction(
          () =>
            window.VIS.scene.SC.on &&
            window.VIS.scene.SC.objs.length === 11 &&
            window.VIS.scene.SC.objs.every(o => o && o.h),
          null,
          { timeout: 60000 }
        )
        .catch(() => null);
      verifie(
        "inspiration : « La rencontre » s'ouvre en scène",
        (await ev(() => window.VIS.scene.SC.on && window.VIS.scene.courante().id)) === 'depot-la-rencontre'
      );
      await tape('#scfini', 500);
      // les raccourcis : A rouvre l'accueil, Entrée le ferme
      await p.keyboard.press('a');
      await p.waitForTimeout(200);
      const aOuvre = await vu('#accueil');
      await p.keyboard.press('Enter');
      await p.waitForTimeout(200);
      verifie("touche A : l'accueil ; Entrée : la 3D", aOuvre && !(await vu('#accueil')));
      // un gros modèle (le dragon tête 2) : sa vignette et « Préparation… » s'affichent d'abord, puis il est prêt
      const voile = await ev(() => {
        window.VIS.rangement.ouvrir('dragon.feu.v2');
        const c = document.querySelector('#charge');
        return !c.hidden && /tête 2/.test(c.textContent) && /^vignettes\//.test(c.querySelector('img').getAttribute('src'));
      });
      await p.waitForFunction(() => document.querySelector('#charge').hidden && window.VIS.etat.it.id === 'dragon.feu.v2', null, {
        timeout: 30000
      });
      verifie('un gros modèle : sa vignette et « Préparation… » le temps de le fabriquer', voile);
      // changer d'île depuis la liste : la liste se rouvre sur l'autre île ; depuis l'accueil, l'accueil s'y rouvre
      await tape('#bmod');
      // le voile au moment de partir (noté avant que la page ne change)
      await ev(() =>
        window.addEventListener('pagehide', () =>
          sessionStorage.setItem('test.voyage', document.querySelector('#voyage').hidden ? '' : document.querySelector('#voyage b').textContent)
        )
      );
      await p.locator('#onglets a[href="toit.html"]').tap();
      await p.waitForURL(/toit\.html/);
      await p.waitForFunction(() => window.VIS && window.VIS.info);
      await p.waitForTimeout(300);
      const voyage = await ev(() => sessionStorage.getItem('test.voyage'));
      verifie(
        "changer d'île depuis la liste : un voile, puis la liste ouverte sur Dernier Toit",
        voyage === 'Dernier Toit' && (await vu('#liste')) && (await vu('#onglets a.on[href="toit.html"]')),
        voyage
      );
      await tape('#lferme');
      await tape('#baccueil');
      await p.locator('#ahaut .mondes button[data-p="index.html"]').tap();
      await p.waitForURL(/index\.html/);
      await p.waitForFunction(() => window.VIS && window.VIS.info);
      await p.waitForTimeout(300);
      verifie(
        "changer d'île depuis l'accueil : l'accueil se rouvre sur l'Île céleste, au dernier modèle vu là",
        (await vu('#accueil')) && (await ev(() => window.VIS.etat.it.id)) === 'dragon.feu.v2'
      );
      await tape('#aferme');
    } else {
      await tape('#aferme');
      await p.screenshot({ path: path.join(captures, 'outils-paysage.png') });
    }
    // une adresse qui vise un modèle ne passe pas par l'accueil
    const p2 = await ctx.newPage();
    await p2.goto(base + 'index.html#m=inspi.tortue');
    await p2.waitForFunction(() => window.VIS && window.VIS.info);
    verifie(
      'une adresse #m=… ouvre la 3D directement (la tortue-bosquet)',
      !(await p2.locator('#accueil').isVisible()) && (await p2.evaluate(() => window.VIS.etat.it.id)) === 'inspi.tortue'
    );
    await p2.close();
    verifie('aucune erreur de page (outils)', errs.length === 0, [...new Set(errs)].join(' | '));
    await ctx.close();
  }
  await b.close();
  srv.close();
};
