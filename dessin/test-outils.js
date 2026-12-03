// Test des outils de l'Atelier : l'accueil au style pro (03/12 : en-tête, Nouveau, Reprendre, Projets, Collections, la liste « Mes modèles »,
// Suggestions de Claude, Scènes, Réglages), le rangement, les vignettes prêtes d'avance, les scènes, comparer, la barre d'outils de la vue,
// le passage d'une île à l'autre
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
    // tout ce qui se touche dans l'accueil fait 44 px de haut au moins ; rien ne dépasse en largeur (la page ouverte, ni l'écran)
    const mesure = () =>
      ev(() => {
        const A = document.querySelector('#accueil');
        const petits = [...A.querySelectorAll('button,a,input')]
          .filter(e => {
            const r = e.getBoundingClientRect();
            return e.offsetParent && r.width > 0 && r.height < 43.5;
          })
          .map(e => e.id || e.className || e.textContent.slice(0, 20));
        const pg = [...A.querySelectorAll('.apanneau')].find(x => !x.hidden);
        const large =
          pg.scrollWidth <= pg.clientWidth + 1 &&
          document.documentElement.scrollWidth <= innerWidth + 1 &&
          A.querySelector('#ahaut').scrollWidth <= innerWidth + 1;
        return { petits, large, page: pg.id };
      });
    const taille44 = async quoi => {
      const m = await mesure();
      verifie(quoi + ' : 44 px de haut au moins, rien ne dépasse', !m.petits.length && m.large, JSON.stringify(m));
    };
    // pas d'émoji dans l'accueil (des icônes au trait)
    const sansEmoji = () => ev(() => !/\p{Extended_Pictographic}/u.test(document.querySelector('#accueil').innerText));
    const page = () => ev(() => window.VIS.accueil.ACC.page);

    // ---------------------------------------------------------------- l'accueil s'ouvre au démarrage
    await p.goto(base + 'index.html');
    await p.waitForFunction(() => window.VIS && window.VIS.info);
    await p.waitForTimeout(300);
    verifie("l'accueil s'ouvre au démarrage", await vu('#accueil'));
    // l'en-tête : le logo, « Atelier », l'étiquette « Abtest » (pas un bouton), Réglages ; Accueil, 3D, 2D dans cet ordre
    const haut = await ev(() => ({
      segs: [...document.querySelectorAll('#ahaut .asegs button')].map(b => b.id + ':' + b.textContent.trim()).join(),
      actif: (document.querySelector('#ahaut .asegs button.actif') || {}).id,
      projet:
        (document.querySelector('#ahaut .aprojet') || {}).tagName +
        ':' +
        (document.querySelector('#ahaut .aprojet') || {}).textContent,
      nom: (document.querySelector('#ahaut .anom') || {}).textContent,
      reglages: !!document.querySelector('#areglages'),
      tabs: !!document.querySelector('#atabs')
    }));
    verifie(
      'en-tête : Atelier, « Abtest » en simple étiquette, Réglages ; 3 segments Accueil · 3D · 2D (Accueil allumé) ; plus d’onglets en bas',
      haut.segs === 'aaccueil:Accueil,aferme:3D,a2d:2D' &&
        haut.actif === 'aaccueil' &&
        haut.projet === 'SPAN:Abtest' &&
        haut.nom === 'Atelier' &&
        haut.reglages &&
        !haut.tabs,
      JSON.stringify(haut)
    );
    // la page d'accueil, dans l'ordre : recherche, Nouveau / Importer, Reprendre, Projets, Collections ; plus de carte « Ton modèle » ni de
    // grosses cartes d'inspiration
    const ordre = await ev(() => ({
      blocs: [...document.querySelectorAll('#acorps .arech,#acorps .anv,#acorps .asec h2')].map(e =>
        e.tagName === 'H2' ? e.textContent : e.className.split(' ')[0]
      ),
      importer: (document.querySelector('#aimporter') || {}).href || '',
      anciens: document.querySelectorAll('#amodele,.inspi,.tuile,.tonmod').length
    }));
    verifie(
      'accueil : recherche, Nouveau et Importer, Reprendre, Projets, Collections (sans « Ton modèle » ni inspiration en grand)',
      ordre.blocs.join() === 'arech,anv,Reprendre,Projets,Collections' &&
        /github\.com\/.*\/upload\/main\/dessin\/images$/.test(ordre.importer) &&
        ordre.anciens === 0,
      JSON.stringify(ordre)
    );
    verifie("accueil : pas d'émoji", await sansEmoji());
    // Reprendre : le modèle en cours d'abord (8 cartes au plus)
    const rep = await ev(() => ({
      premier: (document.querySelector('#areprendre .acarte') || { dataset: {} }).dataset.r,
      en: 'index.html|' + window.VIS.etat.it.id,
      badge: !!document.querySelector('#areprendre .acarte.ouvert .abadge'),
      n: document.querySelectorAll('#areprendre .acarte').length
    }));
    verifie(
      'Reprendre : le modèle en cours en premier',
      rep.premier === rep.en && rep.badge && rep.n >= 1 && rep.n <= 8,
      JSON.stringify(rep)
    );
    // Projets : les trois îles et leurs nombres de modèles
    const pj = await ev(() =>
      [...document.querySelectorAll('#aprojets .arow')].map(b => ({
        p: b.dataset.p,
        n: (b.querySelector('.anb') || {}).textContent,
        attendu: window.VIS.accueil.nb(b.dataset.p)
      }))
    );
    verifie(
      'Projets : Île céleste, Dernier Toit, L’Île des Cinq, avec leurs nombres',
      pj.map(x => x.p).join() === 'index.html,toit.html,ile.html' &&
        pj.every(x => x.attendu > 20 && x.n === x.attendu + ' modèles'),
      JSON.stringify(pj)
    );
    const colls = await ev(() => [...document.querySelectorAll('#acollections .arow')].map(b => b.dataset.c).join());
    verifie(
      'Collections : Favoris, Récents, Mes créations, Scènes, Suggestions de Claude',
      colls === 'fav,recents,miens,scenes,suggestions' && (await vu('#anvdossier')),
      colls
    );
    await taille44('accueil');
    // deux colonnes en paysage : à gauche la recherche, Nouveau, Reprendre ; à droite Projets et Collections
    const cols = await ev(() => {
      const c = [...document.querySelectorAll('#acorps .acol')].map(x => x.getBoundingClientRect());
      return {
        cote: c.length === 2 && c[1].left > c[0].right - 1,
        dessous: c.length === 2 && c[1].top >= c[0].bottom - 1
      };
    });
    verifie(
      profil.includes('landscape') ? 'paysage : deux colonnes' : 'portrait : une colonne',
      profil.includes('landscape') ? cols.cote : cols.dessous,
      JSON.stringify(cols)
    );
    if (profil === 'Pixel 7') await p.screenshot({ path: path.join(captures, 'outils-accueil.png') });
    // Nouveau : trois lignes juste dessous (Dessin 2D, Scène 3D, Modèle 3D qui ouvre la page d'envoi)
    await tape('#anouveau');
    const nv = await ev(() => ({
      l: [...document.querySelectorAll('#anvmenu .arow b')].map(b => b.textContent).join(),
      lien: (document.querySelector('#anvmodele') || {}).href || '',
      ouvert: document.querySelector('#anouveau').getAttribute('aria-expanded')
    }));
    verifie(
      'Nouveau : Dessin 2D, Scène 3D, Modèle 3D (la page d’envoi)',
      nv.l === 'Dessin 2D,Scène 3D,Modèle 3D' && /upload\/main\/dessin\/images$/.test(nv.lien) && nv.ouvert === 'true',
      JSON.stringify(nv)
    );
    await taille44('accueil, Nouveau ouvert');
    await tape('#anouveau');
    verifie('Nouveau se replie', !(await vu('#anvmenu')));
    // les collections ouvrent la liste au bon filtre ; « ‹ Accueil » revient
    for (const [c, f, fil] of [
      ['fav', 'fav', 'Favoris'],
      ['recents', 'recents', 'Récents'],
      ['miens', 'miens', 'Mes créations']
    ]) {
      await tape('#acollections [data-c="' + c + '"]');
      const l = await ev(() => ({
        page: window.VIS.accueil.ACC.page,
        f: window.VIS.accueil.ACC.filtre,
        chip: (document.querySelector('#afiltres button.actif') || { dataset: {} }).dataset.f,
        fil: (document.querySelector('#afil b') || {}).textContent
      }));
      verifie(
        'Collections → ' + fil + ' : la liste filtrée',
        l.page === 'liste' && l.f === f && l.chip === f && l.fil === fil,
        JSON.stringify(l)
      );
      await tape('#apm .aretour');
      verifie('« ‹ Accueil » revient à l’accueil (' + fil + ')', (await page()) === 'accueil' && (await vu('#acorps')));
    }
    // Suggestions de Claude : les trois idées de son Claude, en liste (petite image, titre, une ligne)
    await tape('#acollections [data-c="suggestions"]');
    await p.waitForTimeout(500);
    const sg = await ev(() => ({
      t: [...document.querySelectorAll('#asuggestions .arow b')].map(b => b.textContent).join(),
      img: [...document.querySelectorAll('#asuggestions img')].map(i => i.complete && i.naturalWidth > 0)
    }));
    verifie(
      'Suggestions de Claude : Raie d’orage, Tortue-bosquet, La rencontre, avec leurs images',
      sg.t === 'Raie d’orage,Tortue-bosquet,La rencontre' && sg.img.length === 3 && sg.img.every(Boolean),
      JSON.stringify(sg)
    );
    verifie("Suggestions : pas d'émoji", await sansEmoji());
    await taille44('Suggestions');
    if (profil === 'Pixel 7') await p.screenshot({ path: path.join(captures, 'outils-suggestions.png') });
    await tape('#apg .aretour');
    // Scènes : « Nouvelle scène » et la scène partagée « La rencontre »
    await tape('#acollections [data-c="scenes"]');
    verifie(
      'Scènes : « Nouvelle scène » et la scène partagée « La rencontre »',
      (await vu('#asnouvelle')) && (await p.locator('#aps .sccarte:has-text("La rencontre")').count()) === 1
    );
    await taille44('Scènes');
    await tape('#aps .aretour');
    verifie('Scènes → « ‹ Accueil »', (await page()) === 'accueil');
    // Réglages (le bouton de l'en-tête) : Animation coupe et relance ; le fond de départ est Studio
    await tape('#areglages');
    const an0 = await ev(() => window.VIS.etat.anim);
    await tape('#aranim');
    const an1 = await ev(() => window.VIS.etat.anim);
    await tape('#aranim');
    verifie(
      'Réglages : « Animation » coupe et relance',
      (await page()) === 'reglages' && an0 !== an1 && (await ev(() => window.VIS.etat.anim)) === an0
    );
    verifie(
      'Réglages : le fond Studio, choisi au départ, avec Ciel, Blanc, Gris, Nuit',
      (await ev(() =>
        [...document.querySelectorAll('#apr .afonds button')]
          .map(b => b.dataset.f + (b.classList.contains('actif') ? '*' : ''))
          .join()
      )) === 'ciel,blanc,gris,nuit,studio*'
    );
    await taille44('Réglages');
    await tape('#apr .aretour');
    verifie('Réglages → « ‹ Accueil »', (await page()) === 'accueil');
    // Échap : d'une page à l'accueil, puis ferme l'accueil
    await tape('#areglages');
    await p.keyboard.press('Escape');
    await p.waitForTimeout(150);
    const e1 = await page();
    await p.keyboard.press('Escape');
    await p.waitForTimeout(150);
    verifie("Échap : d'une page à l'accueil, puis la 3D", e1 === 'accueil' && !(await vu('#accueil')));
    await tape('#baccueil');
    // la recherche : la liste de l'île, le clavier prêt
    await tape('#arecherche');
    const rc = await ev(() => ({
      page: window.VIS.accueil.ACC.page,
      f: window.VIS.accueil.ACC.filtre,
      focus: document.activeElement && document.activeElement.id,
      fil: document.querySelector('#afil').textContent
    }));
    verifie(
      'la recherche ouvre la liste de l’île (Abtest › Île céleste), prête à écrire',
      rc.page === 'liste' &&
        rc.f === 'tout' &&
        rc.focus === 'achercher' &&
        /^Abtest›Île céleste\d+ éléments$/.test(rc.fil),
      JSON.stringify(rc)
    );
    // la liste : en-tête NOM / STATUT, une ligne par modèle (vignette, nom, type et triangles), en liste au départ, sans émoji
    const ls = await ev(() => {
      const l = document.querySelector('#alignes .alig');
      return {
        tete: document.querySelector('#apm .atable').innerText.replace(/\s+/g, ' ').trim(),
        grille: document.querySelector('#alignes').classList.contains('grille'),
        vig: (l.querySelector('.vigw') || {}).offsetWidth + 'x' + (l.querySelector('.vigw') || {}).offsetHeight,
        meta: l.querySelector('.ameta').textContent,
        n: document.querySelectorAll('#alignes .alig').length,
        tous: window.VIS.tous.length,
        modifie: /modifi/i.test(document.querySelector('#apm').innerText)
      };
    });
    verifie(
      'la liste : NOM / STATUT, vignettes 52 × 39, type et triangles, en liste au départ, pas de colonne « Modifié »',
      /^nom statut$/i.test(ls.tete) &&
        !ls.grille &&
        ls.vig === '52x39' &&
        /^.+ · [\d  ]+ triangles$/.test(ls.meta) &&
        ls.n > 20 &&
        ls.n <= ls.tous &&
        !ls.modifie,
      JSON.stringify(ls)
    );
    verifie("la liste : pas d'émoji", await sansEmoji());
    await p.locator('#achercher').fill('tortue');
    await p.waitForTimeout(200);
    const tr = await ev(() => [...document.querySelectorAll('#alignes .alig .anm b')].map(b => b.textContent));
    verifie(
      'chercher « tortue » : la tortue-bosquet',
      tr.some(t => /Tortue-bosquet/.test(t)),
      tr.join(' | ')
    );
    await p.locator('#achercher').fill('rencontre');
    await p.waitForTimeout(200);
    verifie(
      'chercher « rencontre » : la scène aussi',
      (await p.locator('#alignes .alig:has-text("La rencontre") .ameta:has-text("Scène")').count()) === 1
    );
    await p.locator('#achercher').fill('');
    await p.waitForTimeout(150);
    await taille44('la liste');
    // les vignettes prêtes d'avance (dessin/vignettes.js) : tous les modèles en ont une, et elles se chargent
    await p.waitForTimeout(800);
    const vg = await ev(() => {
      const R = window.VIS.rangement,
        sans = window.VIS.tous.filter(i => !R.vigDepot('index.html|' + i.id)).map(i => i.id);
      const imgs = [...document.querySelectorAll('#alignes img.vig')].slice(0, 4);
      return {
        sans,
        n: imgs.length,
        src: imgs.filter(i => /^vignettes\//.test(i.getAttribute('src') || '')).length,
        ok: imgs.every(i => i.complete && i.naturalWidth === 320)
      };
    });
    verifie(
      "vignettes prêtes d'avance : tous les modèles en ont une, elles s'affichent dans la liste",
      vg.sans.length === 0 && vg.n === 4 && vg.src === 4 && vg.ok,
      JSON.stringify(vg)
    );
    // un autre projet s'ouvre sur sa page, directement sur la liste ; et l'on revient par le projet de l'Île céleste
    await tape('#apm .aretour');
    await ev(() =>
      window.addEventListener('pagehide', () =>
        sessionStorage.setItem(
          'test.voyage',
          document.querySelector('#voyage').hidden ? '' : document.querySelector('#voyage b').textContent
        )
      )
    );
    await p.locator('#aprojets [data-p="toit.html"]').tap();
    await p.waitForURL(/toit\.html/);
    await p.waitForFunction(() => window.VIS && window.VIS.info);
    await p.waitForTimeout(300);
    const toit = await ev(() => ({
      voyage: sessionStorage.getItem('test.voyage'),
      acc: !document.querySelector('#accueil').hidden,
      page: window.VIS.accueil.ACC.page,
      fil: document.querySelector('#afil b').textContent,
      n: document.querySelectorAll('#alignes .alig').length
    }));
    verifie(
      'Projets → Dernier Toit : un voile, puis sa liste ouverte (Abtest › Dernier Toit)',
      toit.voyage === 'Dernier Toit' && toit.acc && toit.page === 'liste' && toit.fil === 'Dernier Toit' && toit.n > 20,
      JSON.stringify(toit)
    );
    await tape('#apm .aretour');
    const pt = await ev(() => document.querySelector('#aprojets .arow.ici').dataset.p);
    verifie('sur Dernier Toit, son projet est marqué « Ouvert »', pt === 'toit.html', pt);
    await p.locator('#aprojets [data-p="index.html"]').tap();
    await p.waitForURL(/index\.html/);
    await p.waitForFunction(() => window.VIS && window.VIS.info);
    await p.waitForTimeout(300);
    verifie(
      'Projets → Île céleste : sa liste ouverte',
      (await vu('#apm')) &&
        (await page()) === 'liste' &&
        (await ev(() => document.querySelector('#afil b').textContent)) === 'Île céleste'
    );
    await tape('#apm .aretour');
    // 3D ferme l'accueil ; il ne revient pas au rechargement ; 🏠 le rouvre ; 2D ouvre Planche
    await tape('#aferme');
    verifie('3D : la vue 3D du modèle en cours', !(await vu('#accueil')) && (await vu('#cv')));
    await p.reload();
    await p.waitForFunction(() => window.VIS && window.VIS.info);
    verifie("l'accueil ne revient pas au rechargement (une fois par lancement)", !(await vu('#accueil')));
    await tape('#baccueil');
    verifie("le bouton 🏠 rouvre l'accueil", (await vu('#accueil')) && (await page()) === 'accueil');
    await p.locator('#a2d').tap();
    await p.waitForURL(/planche\.html\?de=index\.html/);
    verifie('2D : Planche', /planche\.html/.test(p.url()));
    await p.goto(base + 'index.html');
    await p.waitForFunction(() => window.VIS && window.VIS.info);
    await p.waitForTimeout(200);
    if (await vu('#accueil')) await tape('#aferme');

    if (profil === 'Pixel 7') {
      // ---------------------------------------------------------------- le rangement, depuis la liste « Mes modèles »
      await ev(() => {
        localStorage.removeItem('atelier.rangement');
        const R = window.VIS.rangement.RG;
        R.fav = [];
        R.dossiers = [];
        R.statut = {};
      });
      await ev(() => window.VIS.accueil.liste('tout'));
      await p.waitForTimeout(250);
      const ligne = '#alignes .alig:has(.anm b:text-is("Raie d’orage, type élec (inspiration)"))';
      verifie(
        "la raie d'orage est dans la liste (type « Suggestion »)",
        (await p.locator(ligne).count()) === 1 &&
          (await p.locator(ligne + ' .ameta').textContent()).startsWith('Suggestion · ')
      );
      await tape(ligne + ' .aopt');
      // Retoucher est dans les options
      verifie(
        'les options du modèle : Favori, dossier, statut, scène, Comparer, Retoucher',
        (await vu('#mmenu')) &&
          (await p.locator('#mmcorps button:has-text("Comparer")').count()) === 1 &&
          (await p.locator('#mmretoucher').count()) === 1 &&
          (await p.locator('#mmcorps .statuts button').allTextContents()).join() === 'Idée,En cours,À retoucher,Validé'
      );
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
      const pill = await ev(s => {
        const l = [...document.querySelectorAll('#alignes .alig')].find(
          x => x.querySelector('.anm b').textContent === s
        );
        return l
          ? [l.querySelector('.apill') && l.querySelector('.apill').textContent, !!l.querySelector('.afav')]
          : null;
      }, 'Raie d’orage, type élec (inspiration)');
      verifie(
        'la ligne montre sa pastille « En cours » et son étoile',
        pill && pill[0] === 'En cours' && pill[1],
        JSON.stringify(pill)
      );
      const chips = await ev(() => [...document.querySelectorAll('#afiltres button')].map(b => b.dataset.f || b.id));
      verifie(
        'filtres : Favoris, Récents, statut, dossier, + Dossier',
        ['fav', 'recents', 's:cours'].every(f => chips.includes(f)) &&
          chips.some(f => /^d:/.test(f)) &&
          chips.includes('achipdossier'),
        chips.join(',')
      );
      await tape('#afiltres button[data-f="fav"]');
      verifie(
        'filtre Favoris : la raie seule',
        (await p.locator('#alignes .alig').count()) === 1 && (await p.locator(ligne).count()) === 1
      );
      await tape('#afiltres button[data-f^="d:"]');
      verifie(
        'filtre du dossier : la raie seule, le fil au nom du dossier',
        (await p.locator('#alignes .alig').count()) === 1 &&
          (await ev(() => document.querySelector('#afil b').textContent)) === 'Créatures du test' &&
          (await vu('#adossieropt'))
      );
      await tape('#afiltres button[data-f="s:cours"]');
      verifie(
        'filtre du statut : la raie',
        (await p.locator('#alignes .alig').count()) === 1 && (await p.locator(ligne + ' .apill').count()) === 1
      );
      // le dossier est aussi dans les collections de l'accueil
      await tape('#apm .aretour');
      await tape('#adossiers .arow[data-c^="d:"]');
      verifie(
        "le dossier dans les Collections de l'accueil ouvre la liste sur lui",
        (await ev(() => window.VIS.accueil.ACC.filtre)).startsWith('d:') &&
          (await p.locator('#alignes .alig').count()) === 1
      );
      await tape('#afiltres button[data-f="tout"]');
      // le tri : Nom, Récents, Statut (la raie, seule avec un statut, en tête)
      await tape('#atri');
      verifie(
        'le tri : Nom, Récents, Statut',
        (await p.locator('#atrimenu button').allTextContents()).join() === 'Nom,Récents,Statut'
      );
      await tape('#atrimenu button[data-t="statut"]');
      verifie(
        'trié par statut : la raie (En cours) en tête',
        (await ev(() => document.querySelector('#alignes .alig .anm b').textContent)) ===
          'Raie d’orage, type élec (inspiration)' && (await p.locator('#atri').textContent()).includes('Statut')
      );
      const g0 = await ev(() => document.querySelector('#alignes').classList.contains('grille'));
      await tape('#avue');
      const g1 = await ev(() => document.querySelector('#alignes').classList.contains('grille'));
      verifie('liste / vignettes : la bascule', !g0 && g1);
      await taille44('la liste en vignettes');
      await tape('#avue');
      await p.screenshot({ path: path.join(captures, 'outils-liste.png') });
      // Retoucher, depuis les options : la 3D du modèle, puis le mode Retoucher
      await tape(ligne + ' .aopt');
      await tape('#mmretoucher', 1500);
      await p
        .waitForFunction(() => window.VIS.retouche.etat().on, null, { timeout: 20000 })
        .catch(() => null);
      verifie(
        'options → Retoucher : la raie en mode Retoucher',
        !(await vu('#accueil')) &&
          (await ev(() => window.VIS.etat.it.id)) === 'inspi.raie' &&
          (await ev(() => !!(window.VIS.retouche.etat().on)))
      );
      await tape('#edfini', 500);
      verifie(
        "on sort de Retoucher, la raie s'affiche sans erreur",
        !(await ev(() => window.VIS.retouche.etat().on)) && !(await ev(() => window.VIS.info.erreur))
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
      verifie(
        'Affichage : cinq fonds, Studio compris',
        (await p.locator('#rpop .fonds button').count()) === 5 && (await vu('#rpop .fonds button[data-f="studio"].on'))
      );
      await tape('#rpop .fonds button[data-f="nuit"]');
      verifie('fond de nuit (retenu)', (await ev(() => localStorage.getItem('atelier.fond'))) === 'nuit');
      await tape('#rpop .fonds button[data-f="studio"]');
      // le sol éclairé a la couleur du fond : un point du sol (en bas à gauche) et un point du fond (en haut) à moins de 4 près
      await p.waitForTimeout(300);
      const horizon = await ev(
        () =>
          new Promise(ok => {
            const im = new Image();
            im.onload = () => {
              const c = document.createElement('canvas');
              c.width = im.width;
              c.height = im.height;
              const g = c.getContext('2d');
              g.drawImage(im, 0, 0);
              const px = (x, y) => [...g.getImageData(x, y, 1, 1).data].slice(0, 3);
              ok({ fond: px(Math.round(im.width / 2), 2), sol: px(4, im.height - 4) });
            };
            im.src = window.VIS.photo();
          })
      );
      verifie(
        'fond Studio : le sol a la couleur du fond, pas d’horizon',
        (await ev(() => localStorage.getItem('atelier.fond'))) === 'studio' &&
          horizon.fond.every((v, i) => Math.abs(v - horizon.sol[i]) <= 4) &&
          Math.abs(horizon.fond[0] - 0x2c) <= 2,
        JSON.stringify(horizon)
      );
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

      // comparer, par les options : le dragon tête 2 (ses dessins, les versions de son Claude, maintenant)
      await tape('#baccueil');
      await tape('#arecherche');
      await p.locator('#achercher').fill('tête 2');
      await p.waitForTimeout(200);
      await tape('#alignes .alig:has(.anm b:text-is("Dragon, type feu, tête 2 (essai)")) .aopt');
      await tape('#mmcorps button:has-text("Comparer")');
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
          choix: C.choix.slice(),
          places: C.choix.map(i => (C.etats[i] ? C.etats[i].type + ':' + (C.etats[i].k || '') : '')),
          puces: [...document.querySelectorAll('#cpchoix .place button:first-child span')].map(b => b.textContent)
        };
      });
      verifie(
        'options → Comparer : dessins, versions de ton Claude et maintenant',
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

      // une scène, par Nouveau → Scène 3D (une scène vide) : ＋ Ajouter (la liste sert à choisir), annuler / refaire, Fini
      const avant = await ev(() => window.VIS.scene.SCST.l.length);
      await tape('#baccueil');
      await tape('#anouveau');
      await tape('#anvscene', 600);
      verifie('Nouveau → Scène 3D : le mode Scène', await ev(() => window.VIS.scene.SC.on));
      const scenes = await ev(() => window.VIS.scene.SCST.l.map(s => s.id + ':' + s.items.length));
      verifie(
        'la scène partagée « La rencontre » est arrivée (11 modèles)',
        scenes.includes('depot-la-rencontre:11'),
        scenes.join(',')
      );
      const n0 = await ev(() => window.VIS.scene.courante().items.length);
      verifie('une nouvelle scène, vide', n0 === 0 && scenes.length === avant + 1, scenes.length + ' / ' + avant);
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

      // Suggestions de Claude : « La rencontre » s'ouvre en scène
      await tape('#baccueil');
      await tape('#acollections [data-c="suggestions"]');
      await tape('#asuggestions .arow:has-text("La rencontre")', 600);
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
        "Suggestions : « La rencontre » s'ouvre en scène",
        (await ev(() => window.VIS.scene.SC.on && window.VIS.scene.courante().id)) === 'depot-la-rencontre'
      );
      await tape('#scfini', 500);
      // Reprendre : toucher une carte ouvre le modèle en 3D
      await tape('#baccueil');
      const carte = await ev(() => {
        const c = [...document.querySelectorAll('#areprendre .acarte')].find(
          x => !x.classList.contains('ouvert') && x.dataset.r.startsWith('index.html|')
        );
        return c ? c.dataset.r : null;
      });
      if (carte) {
        await tape('#areprendre .acarte[data-r="' + carte + '"] .acmain', 600);
        await p
          .waitForFunction(r => 'index.html|' + window.VIS.etat.it.id === r && !window.VIS.rangement.CHG.it, carte, {
            timeout: 30000
          })
          .catch(() => null);
      }
      verifie(
        'Reprendre : toucher une carte ouvre le modèle en 3D',
        !!carte && !(await vu('#accueil')) && (await ev(() => 'index.html|' + window.VIS.etat.it.id)) === carte,
        String(carte)
      );
      // les raccourcis : A rouvre l'accueil, Entrée le ferme
      await p.keyboard.press('a');
      await p.waitForTimeout(200);
      const aOuvre = await vu('#accueil');
      await p.keyboard.press('Enter');
      await p.waitForTimeout(200);
      verifie("touche A : l'accueil ; Entrée : la 3D", aOuvre && !(await vu('#accueil')));
      // un gros modèle (le dragon tête 2) : sa vignette et « Préparation… » s'affichent d'abord, puis il est prêt
      await ev(() => window.VIS.afficher('inspi.raie', { recentrer: true }));
      const voile = await ev(() => {
        window.VIS.rangement.CHG.faits.clear();
        window.VIS.rangement.ouvrir('dragon.feu.v2');
        const c = document.querySelector('#charge');
        return (
          !c.hidden && /tête 2/.test(c.textContent) && /^vignettes\//.test(c.querySelector('img').getAttribute('src'))
        );
      });
      await p.waitForFunction(
        () => document.querySelector('#charge').hidden && window.VIS.etat.it.id === 'dragon.feu.v2',
        null,
        {
          timeout: 30000
        }
      );
      verifie('un gros modèle : sa vignette et « Préparation… » le temps de le fabriquer', voile);
      // changer d'île depuis la liste plein écran (☰ de la vue 3D) : la liste se rouvre sur l'autre île
      await tape('#bmod');
      await ev(() =>
        window.addEventListener('pagehide', () =>
          sessionStorage.setItem(
            'test.voyage',
            document.querySelector('#voyage').hidden ? '' : document.querySelector('#voyage b').textContent
          )
        )
      );
      await p.locator('#onglets a[href="toit.html"]').tap();
      await p.waitForURL(/toit\.html/);
      await p.waitForFunction(() => window.VIS && window.VIS.info);
      await p.waitForTimeout(300);
      const voyage = await ev(() => sessionStorage.getItem('test.voyage'));
      verifie(
        "changer d'île depuis la liste plein écran : un voile, puis la liste ouverte sur Dernier Toit",
        voyage === 'Dernier Toit' && (await vu('#liste')) && (await vu('#onglets a.on[href="toit.html"]')),
        voyage
      );
      await tape('#lferme');
      await tape('#baccueil');
      await p.locator('#aprojets [data-p="index.html"]').tap();
      await p.waitForURL(/index\.html/);
      await p.waitForFunction(() => window.VIS && window.VIS.info);
      await p.waitForTimeout(300);
      verifie(
        "de retour sur l'Île céleste : au dernier modèle vu là",
        (await vu('#accueil')) && (await ev(() => window.VIS.etat.it.id)) === 'dragon.feu.v2'
      );
      await tape('#aferme');
    } else {
      // en paysage : la liste en vignettes aussi
      await tape('#baccueil');
      await tape('#arecherche');
      await tape('#avue');
      await taille44('paysage, la liste en vignettes');
      await tape('#avue');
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
