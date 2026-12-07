// Test du Studio (07/12 : dessin/src/js/12-studio.js), comme sur un iPhone 13 (profil de Playwright, Chromium, de vrais touchers), en
// portrait puis en paysage :
// - l'onglet Studio de l'en-tête (cinq segments, Studio entre 2D et Direct), ses six colonnes, l'adresse #studio ;
// - « ＋ » : le nom obligatoire, la carte arrive dans sa colonne, choisie, sa fiche ouverte ;
// - la fiche de commande : à quoi ça sert, taille, élément, budget, qui s'en occupe, pour quel jeu, une image de référence (sa vignette
//   sur la carte), « Il manque… » puis « Fiche complète » ; « Concept › » fait avancer la carte ;
// - l'écran d'une étape : la barre (retour, STUDIO / nom, les six étapes, annuler, rétablir, Claude), annuler et rétablir, les notes
//   d'une étape qui n'a pas encore ses outils, « Amener la carte ici » ;
// - « Claude » : la demande obligatoire, une idée toute prête, l'envoi (ici sans partage : le fichier de la création téléchargé), le
//   message (code, nom, étape, fiche, dossier du jeu, LISEZMOI § 13, le Direct), la demande gardée sur la fiche ;
// - le rechargement rend le même écran (l'étape ouverte, puis le tableau et sa carte choisie) ; le ⋯ : renommer, déplacer, supprimer ;
// - Direct, 3D et Accueil quittent le Studio ; depuis Planche (2D), le segment Studio y ramène ;
// - 44 px pour tout ce qui se touche, rien qui dépasse de l'écran, aucune erreur.
// Appelé par dessin/test.js (SEUL=studio), qui compte les OK et les ratés. CAPTURES=<dossier> : des captures de chaque écran.
const { devices } = require('playwright');
const path = require('path');
const zlib = require('zlib');
const { serveur } = require('./test-outils.js');

// une petite image PNG unie (l'image de référence du test)
function png(l, h, [r, g, b]) {
  const crc = buf => {
    let c = ~0;
    for (const x of buf) {
      c ^= x;
      for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (0xedb88320 & -(c & 1));
    }
    return ~c >>> 0;
  };
  const bloc = (t, d) => {
    const n = Buffer.alloc(4),
      c = Buffer.alloc(4),
      td = Buffer.concat([Buffer.from(t), d]);
    n.writeUInt32BE(d.length);
    c.writeUInt32BE(crc(td));
    return Buffer.concat([n, td, c]);
  };
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(l, 0);
  ihdr.writeUInt32BE(h, 4);
  ihdr.set([8, 2, 0, 0, 0], 8);
  const ligne = Buffer.concat([Buffer.from([0]), Buffer.alloc(l * 3).map((_, i) => [r, g, b][i % 3])]);
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    bloc('IHDR', ihdr),
    bloc('IDAT', zlib.deflateSync(Buffer.concat(Array(h).fill(ligne)))),
    bloc('IEND', Buffer.alloc(0))
  ]);
}

module.exports = async function testStudio(chromium, args, note) {
  const srv = await serveur(__dirname);
  const base = 'http://127.0.0.1:' + srv.address().port + '/';
  const b = await chromium.launch({ args });
  const CAP = process.env.CAPTURES || '';
  for (const profil of ['iPhone 13', 'iPhone 13 landscape']) {
    const paysage = profil.includes('landscape');
    const ctx = await b.newContext(Object.assign({}, devices[profil], { acceptDownloads: true }));
    await ctx.addInitScript(() => {
      try {
        sessionStorage.setItem('atelier.accueil', 'vu');
        localStorage.setItem('atelier.aide', '1');
        if (!localStorage.getItem('atelier.vitrine')) localStorage.setItem('atelier.vitrine', 'fixe');
      } catch (_) {}
    });
    // le Direct ne va pas sur le réseau pendant le test
    await ctx.route('**/direct/direct.json*', r => r.fulfill({ status: 404, body: '' }));
    const p = await ctx.newPage();
    const errs = [];
    p.on('pageerror', e => errs.push(e.message));
    p.on('console', m => {
      if (m.type() === 'error' && !/404/.test(m.text())) errs.push(m.text());
    });
    const verifie = (nom, cond, detail) => note('studio ' + profil + ' : ' + nom, cond, detail);
    const ev = (fn, a) => p.evaluate(fn, a);
    const tape = async (sel, attente) => {
      await p.locator(sel).first().tap();
      await p.waitForTimeout(attente || 200);
    };
    const vu = sel => p.locator(sel).first().isVisible();
    const pret = async () => {
      await p.waitForFunction(() => window.VIS && window.VIS.info && window.VIS.studio, null, { timeout: 60000 });
      await p.waitForTimeout(300);
    };
    const capture = async nom => {
      if (CAP) await p.screenshot({ path: path.join(CAP, 'studio-' + nom + (paysage ? '-paysage' : '-portrait') + '.png') });
    };
    const carte = () => ev(() => window.VIS.studio.lire().cartes[0] || null);
    // rien de ce qui se touche sous 44 px, rien qui dépasse de l'écran
    const mesures = racine =>
      ev(sel => {
        const petits = [],
          dehors = [];
        for (const e of document.querySelectorAll(sel + ' button,' + sel + ' label.stref,' + sel + ' input,' + sel + ' textarea')) {
          const r = e.getBoundingClientRect();
          if (!r.width || !r.height || e.closest('[hidden]') || e.type === 'file') continue;
          if (r.height < 43.5 || r.width < 43.5) petits.push((e.id || e.className || e.tagName) + ' ' + Math.round(r.width) + '×' + Math.round(r.height));
          // (ce qui est dans une zone qui défile de côté a le droit de sortir : les colonnes, les six étapes)
          if (!e.closest('.stcols,.stpas') && (r.left < -0.5 || r.right > innerWidth + 0.5)) dehors.push(e.id || e.className || e.tagName);
        }
        return { petits, dehors, large: document.documentElement.scrollWidth > innerWidth + 1 };
      }, racine);

    await p.goto(base + 'index.html');
    await pret();
    // ------------------------------------------------ l'onglet
    const segs = await ev(() => [...document.querySelectorAll('#ahaut .asegs button')].map(x => x.id));
    verifie('cinq segments, Studio entre 2D et Direct', segs.join() === 'aaccueil,aferme,a2d,astudio,adirect', segs.join());
    const lseg = await ev(() => [...document.querySelectorAll('#ahaut .asegs button')].map(x => x.scrollWidth - x.clientWidth));
    verifie('les cinq segments tiennent sans être coupés', lseg.every(x => x <= 1), lseg.join());
    await tape('#astudio');
    verifie('le Studio s’ouvre, son segment allumé, l’adresse #studio', (await vu('#studio')) && (await ev(() => document.querySelector('#astudio').classList.contains('actif') && !document.querySelector('#aferme').classList.contains('actif') && location.hash === '#studio')));
    const cols = await ev(() => [...document.querySelectorAll('#studio .stcol .stch span')].map(x => x.textContent));
    verifie('six colonnes, dans l’ordre des étapes', cols.join() === 'Commande,Concept,Maquette,Modèle,Animation,Au jeu', cols.join());
    verifie('le tableau commence juste sous l’en-tête', await ev(() => Math.abs(document.querySelector('#studio').getBoundingClientRect().top - document.querySelector('#ahaut').getBoundingClientRect().bottom) <= 1));
    await capture('1-vide');
    // ------------------------------------------------ une nouvelle carte
    await tape('#studio .stcol[data-e=commande] .stajout');
    verifie('＋ : la feuille « Nouvelle création », le bouton éteint sans nom', (await vu('#stfeuille')) && (await p.locator('#stfeuille .stgros').isDisabled()));
    await p.locator('#stfeuille input').fill('Tourelle de feu');
    await tape('#stfeuille .stgros', 300);
    let c = await carte();
    verifie('la carte est créée à l’étape Commande, avec un code', !!c && c.nom === 'Tourelle de feu' && c.etape === 0 && /^S[A-Z2-9]{5}$/.test(c.id), JSON.stringify(c));
    verifie('elle est dans sa colonne, choisie, sa fiche ouverte', (await ev(() => !!document.querySelector('#studio .stcol[data-e=commande] .stcarte.on'))) && (await vu('#stfiche .stfdefile')));
    verifie('la fiche dit ce qui manque', /Il manque : à quoi ça sert, la taille, le budget, une image/.test(await p.locator('#stfiche .stetat').textContent()));
    // ------------------------------------------------ la fiche de commande
    await p.locator('#stfiche textarea').fill('Défend le village contre les bébés dragons. Tire des boules de feu, portée 25 m.');
    await p.locator('#stfiche textarea').blur();
    await tape('#stfiche .stpuces [data-c=taille]');
    await tape('#stfeuille .stchoix button:has-text("8 m")', 300);
    await tape('#stfiche .stpuces [data-c=element]');
    await tape('#stfeuille .stchoix button:has-text("Feu")', 300);
    await tape('#stfiche .stpuces [data-c=budget]');
    await tape('#stfeuille .stchoix button:has-text("8 000")', 300);
    await tape('#stfiche .stqui button:has-text("Ton pote")', 300);
    await p.locator('#stfiche .stajref input').setInputFiles({ name: 'ref.png', mimeType: 'image/png', buffer: png(64, 40, [229, 72, 77]) });
    await p.waitForFunction(() => window.VIS.studio.lire().cartes[0].refs.length === 1, null, { timeout: 8000 }).catch(() => {});
    await p.waitForTimeout(250);
    c = await carte();
    verifie('la fiche est remplie (texte, 8 m, Feu, 8 000, ton pote, une image)', c.sert.startsWith('Défend') && c.taille === 8 && c.element === 'feu' && c.budget === 8000 && c.qui === 'pote' && c.refs.length === 1, JSON.stringify(c).slice(0, 300));
    verifie('« Fiche complète »', /Fiche complète/.test(await p.locator('#stfiche .stetat').textContent()));
    verifie('la carte montre l’image et qui s’en occupe', await ev(() => !!document.querySelector('#studio .stcarte .stvg img') && /Ton pote/.test(document.querySelector('#studio .stcarte .stcq').textContent)));
    verifie('les puces disent « ≈ 8 m », « Feu », « 8 000 tri. »', (await ev(() => [...document.querySelectorAll('#stfiche .stpuces button')].map(x => x.textContent).join('|'))) === '≈ 8 m|Feu|8 000 tri.');
    let m = await mesures('#studio');
    verifie('tableau et fiche : 44 px partout, rien qui dépasse', !m.petits.length && !m.dehors.length && !m.large, JSON.stringify(m));
    await capture('2-tableau');
    await tape('#stfiche .stsuite', 300);
    verifie('« Concept › » : la carte passe dans la colonne Concept', (await carte()).etape === 1 && (await ev(() => !!document.querySelector('#studio .stcol[data-e=concept] .stcarte.on'))));
    // ------------------------------------------------ l'écran d'une étape
    await tape('#stouvrir', 300);
    verifie('« Ouvrir » : l’écran de l’étape, par-dessus l’en-tête', (await vu('#stetape')) && (await ev(() => document.querySelector('#stetape .sttitre b').textContent === 'Tourelle de feu' && document.querySelector('#stetape').dataset.e === 'concept')));
    const pas = await ev(() => [...document.querySelectorAll('#stpas button')].map(x => x.className.trim() + ':' + x.textContent));
    verifie('la barre : Commande faite, Concept en cours, quatre à venir', pas.length === 6 && /^fait:Commande/.test(pas[0]) && /ici on:2Concept/.test(pas[1]) && pas[5] === ':6Au jeu', pas.join(' / '));
    verifie('l’étape sans outils le dit', /arrivent dans une prochaine version/.test(await p.locator('#stetape .stbientot').textContent()));
    m = await mesures('#stetape');
    verifie('écran d’étape : 44 px partout, rien qui dépasse', !m.petits.length && !m.dehors.length && !m.large, JSON.stringify(m));
    await capture('3-etape');
    await p.locator('#stetape textarea').fill('Trois croquis à faire.');
    await p.locator('#stetape textarea').blur();
    await p.waitForTimeout(200);
    verifie('les notes de l’étape sont gardées', (await carte()).notes.concept === 'Trois croquis à faire.');
    await tape('#stannule', 250);
    verifie('annuler enlève les notes', !(await carte()).notes.concept);
    await tape('#stannule', 250);
    verifie('annuler encore : la carte revient à Commande', (await carte()).etape === 0);
    await tape('#strefait', 250);
    await tape('#strefait', 250);
    c = await carte();
    verifie('rétablir deux fois : Concept et ses notes', c.etape === 1 && c.notes.concept === 'Trois croquis à faire.' && (await p.locator('#strefait').isDisabled()));
    await tape('#stpas button:nth-child(1)', 250);
    verifie('toucher « Commande » : la fiche, en grand', (await vu('#stetape textarea[aria-label="À quoi ça sert"]')) && (await vu('#stetape .stebas .stgros.contour')));
    await capture('4-commande');
    await tape('#stpas button:nth-child(3)', 250);
    await tape('#stetape .stebas .stgros', 250);
    verifie('« Amener la carte ici » : la carte passe à Maquette', (await carte()).etape === 2);
    // ------------------------------------------------ Claude
    await tape('#stclaude', 250);
    verifie('« Claude » : la feuille, l’envoi éteint sans demande', (await vu('#stfeuille')) && (await p.locator('#stenvoi').isDisabled()));
    await tape('#stfeuille .stidees button:nth-child(2)');
    verifie('une idée toute prête remplit la demande', (await p.locator('#stfeuille textarea').inputValue()) === 'Vérifie la taille à côté d’un joueur.');
    await capture('5-claude');
    await ev(() => {
      // sans le partage du téléphone : le fichier est téléchargé
      try {
        Object.defineProperty(navigator, 'share', { value: undefined, configurable: true });
      } catch (_) {}
    });
    const [tel] = await Promise.all([p.waitForEvent('download', { timeout: 8000 }).catch(() => null), tape('#stenvoi', 600)]);
    c = await carte();
    verifie('l’envoi : le fichier de la création (studio-<code>-tourelle-de-feu.json)', !!tel && tel.suggestedFilename() === 'studio-' + c.id + '-tourelle-de-feu.json', tel && tel.suggestedFilename());
    if (tel) {
      let o = null;
      try {
        o = JSON.parse(require('fs').readFileSync(await tel.path(), 'utf8'));
      } catch (_) {}
      verifie('le fichier porte la carte (sans les vignettes)', !!o && o.studio === 1 && o.carte.id === c.id && o.carte.taille === 8 && o.carte.refs.length === 1 && !o.carte.refs[0].vig);
    }
    verifie('la demande est gardée sur la carte', c.demandes.length === 1 && c.demandes[0].e === 'maquette');
    const msg = await ev(() => window.VIS.studio.message(window.VIS.studio.lire().cartes[0], 2, 'Vérifie la taille.'));
    verifie(
      'le message pour Claude : code, nom, étape, fiche, dossier du jeu, LISEZMOI § 13, le Direct',
      msg.includes(c.id) && msg.includes('« Tourelle de feu »') && msg.includes('étape 3 sur 6 : Maquette') && msg.includes('≈ 8 m') && msg.includes('Feu') && msg.includes('8 000 triangles') && msg.includes('dessin/modeles/lobby/') && msg.includes('studio.tourelle-de-feu') && msg.includes('§ 13') && msg.includes('dessin/direct.py'),
      msg
    );
    // ------------------------------------------------ le rechargement
    await p.waitForTimeout(400);
    await p.reload();
    await pret();
    verifie('rechargé : le même écran d’étape (Maquette)', (await vu('#stetape')) && (await ev(() => document.querySelector('#stetape').dataset.e === 'maquette')));
    await tape('#stetape .stret', 300);
    verifie('‹ : retour au tableau, la carte choisie, sa demande à Claude sur la fiche', !(await vu('#stetape')) && (await vu('#studio .stcarte.on')) && /Demandé à Claude/.test(await p.locator('#stfiche .stbulle').textContent()));
    await p.waitForTimeout(400);
    await p.reload();
    await pret();
    verifie('rechargé : le tableau et sa carte choisie', (await vu('#studio')) && !(await vu('#stetape')) && (await vu('#studio .stcarte.on')));
    // ------------------------------------------------ le ⋯ : renommer, déplacer
    await tape('#stfiche .stfbas .stico');
    await p.locator('#stfeuille input').fill('Tourelle de braise');
    await tape('#stfeuille .stligne .stgros', 300);
    verifie('⋯ › Renommer', (await carte()).nom === 'Tourelle de braise');
    await tape('#stfiche .stfbas .stico');
    await tape('#stfeuille .stchoix button:has-text("Modèle")', 300);
    verifie('⋯ › la déplacer à l’étape Modèle', (await carte()).etape === 3 && (await ev(() => !!document.querySelector('#studio .stcol[data-e=modele] .stcarte.on'))));
    // ------------------------------------------------ les autres onglets
    await tape('#adirect', 500);
    verifie('Direct : le Studio se ferme, le Direct s’ouvre', !(await vu('#studio')) && (await vu('#direct')) && (await ev(() => document.querySelector('#adirect').classList.contains('actif') && !document.querySelector('#astudio').classList.contains('actif'))));
    await tape('#astudio', 400);
    verifie('Studio depuis le Direct : le Direct se ferme', (await vu('#studio')) && !(await vu('#direct')));
    await tape('#aferme', 500);
    verifie('3D : le Studio se ferme, la page 3D revient', !(await vu('#studio')) && (await vu('#p3')) && (await ev(() => document.querySelector('#aferme').classList.contains('actif') && location.hash !== '#studio')));
    await tape('#astudio', 300);
    await tape('#aaccueil', 500);
    verifie('Accueil : le Studio se ferme, l’accueil s’ouvre', !(await vu('#studio')) && (await vu('#accueil')));
    // ------------------------------------------------ depuis Planche (2D)
    await p.goto(base + 'planche.html?de=index.html');
    await p.waitForSelector('#astudio', { timeout: 30000 });
    await p.waitForTimeout(500);
    const segs2 = await ev(() => [...document.querySelectorAll('#ahaut .asegs button')].map(x => x.id));
    verifie('Planche : les mêmes cinq segments', segs2.join() === 'aaccueil,aferme,a2d,astudio,adirect', segs2.join());
    await Promise.all([p.waitForNavigation({ timeout: 30000 }).catch(() => {}), p.locator('#astudio').tap()]);
    await pret();
    verifie('Planche › Studio : l’Atelier s’ouvre sur le Studio', (await vu('#studio')) && (await ev(() => location.pathname.endsWith('index.html'))));
    // ------------------------------------------------ supprimer
    await tape('#studio .stcarte', 300);
    await tape('#stfiche .stfbas .stico');
    await tape('#stfeuille .stgros.danger', 200);
    verifie('Supprimer demande un second toucher', !!(await carte()) && /Toucher encore/.test(await p.locator('#stfeuille .stgros.danger').textContent()));
    await tape('#stfeuille .stgros.danger', 400);
    verifie('la carte est supprimée, le tableau vide', !(await carte()) && (await ev(() => !document.querySelector('#studio .stcarte'))));
    verifie('aucune erreur', !errs.length, errs.slice(0, 3).join(' | '));
    await ctx.close();
  }
  await b.close();
  srv.close();
};
