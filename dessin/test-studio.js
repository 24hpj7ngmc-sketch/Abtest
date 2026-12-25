// Test du Studio (07/12 : dessin/src/js/12-studio.js), comme sur un iPhone 13 (profil de Playwright, Chromium, de vrais touchers), en
// portrait puis en paysage :
// - l'onglet Studio de l'en-tête (trois segments : Accueil, Studio, Direct), ses six colonnes, l'adresse #studio ;
// - « ＋ » : le nom obligatoire, la carte arrive dans sa colonne, choisie, sa fiche ouverte ;
// - la fiche de commande : à quoi ça sert, taille, élément, budget, qui s'en occupe, pour quel jeu, une image de référence (sa vignette
//   sur la carte), « Il manque… » puis « Fiche complète » ; « Concept › » fait avancer la carte ;
// - l'écran d'une étape : la barre (retour, STUDIO / nom, les six étapes, annuler, rétablir, Claude), annuler et rétablir, les notes
//   d'une étape qui n'a pas encore ses outils, « Amener la carte ici » ;
// - « Claude » : la demande obligatoire, une idée toute prête, l'envoi (ici sans partage : le fichier de la création téléchargé), le
//   message (code, nom, étape, fiche, dossier du jeu, LISEZMOI § 13, le Direct), la demande gardée sur la fiche ;
// - le rechargement rend le même écran (l'étape ouverte, puis le tableau et sa carte choisie) ; le ⋯ : renommer, déplacer, supprimer ;
// - l'étape Modèle (l'éditeur 3D) : une forme, les flèches (déplacer sur l'aimant, étirer, tourner), annuler / rétablir, toucher la vue,
//   les propriétés, « Apparaît au niveau », matière et palette, symétrie, dupliquer, grouper, cacher, les dix formes, le fichier du modèle
//   (il tourne seul avec le kit K, mêmes pièces et mêmes triangles), « Enregistrer le modèle », une création publiée devenue une carte ;
// - l'étape Concept : trois feuilles guides, « Face » ouvre Planche sur un dessin lié à la création, le retour montre sa vignette ;
// - l'étape Animation : choisir un groupe, « Animer », le type, l'axe, la durée, le sens, le pivot, lecture / pause, la frise, le fichier
//   écrit (une recette à pièces que le kit anime), « Enlever ce mouvement » ;
// - les étapes Test et Final : les six vérifications, les collisions (une pièce qu'on traverse), la version de loin, le fichier écrit (col, rad,
//   ctx.loin), « Sur l'île », « Envoyer au jeu » ;
// - Direct et Accueil quittent le Studio ; depuis Planche (2D), le segment Studio y ramène ;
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
  // (PROFIL=portrait ou paysage : un seul des deux, pour les lancer en même temps)
  for (const profil of ['iPhone 13', 'iPhone 13 landscape'].filter(q => !process.env.PROFIL || q.includes('landscape') === (process.env.PROFIL === 'paysage'))) {
    const paysage = profil.includes('landscape');
    const ctx = await b.newContext(Object.assign({}, devices[profil], { acceptDownloads: true }));
    await ctx.addInitScript(() => {
      try {
        sessionStorage.setItem('atelier.accueil', 'vu');
        localStorage.setItem('atelier.aide', '1');
        // le tableau du test part vide : les créations publiées (la tour de démonstration…) ne sont pas importées
        if (!localStorage.getItem('atelier.studio')) localStorage.setItem('atelier.studio', '{"v":1,"cartes":[],"oublies":["*"]}');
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
          if (!e.closest('.stcols,.stpas,.smformes') && (r.left < -0.5 || r.right > innerWidth + 0.5)) dehors.push(e.id || e.className || e.tagName);
        }
        return { petits, dehors, large: document.documentElement.scrollWidth > innerWidth + 1 };
      }, racine);

    await p.goto(base + 'index.html');
    await pret();
    // ------------------------------------------------ l'onglet
    const segs = await ev(() => [...document.querySelectorAll('#ahaut .asegs button')].map(x => x.id));
    verifie('trois segments : Accueil, Studio, Direct', segs.join() === 'aaccueil,astudio,adirect', segs.join());
    const lseg = await ev(() => [...document.querySelectorAll('#ahaut .asegs button')].map(x => x.scrollWidth - x.clientWidth));
    verifie('les trois segments tiennent sans être coupés', lseg.every(x => x <= 1), lseg.join());
    await tape('#astudio');
    verifie('le Studio s’ouvre, son segment allumé, l’adresse #studio', (await vu('#studio')) && (await ev(() => document.querySelector('#astudio').classList.contains('actif') && !document.querySelector('#aaccueil').classList.contains('actif') && location.hash === '#studio')));
    const cols = await ev(() => [...document.querySelectorAll('#studio .stcol .stch span')].map(x => x.textContent));
    verifie('six colonnes, dans l’ordre des étapes', cols.join() === 'Commande,2D/Concept,3D/Modèle,Animation,Test,Final', cols.join());
    verifie('le tableau commence juste sous l’en-tête', await ev(() => Math.abs(document.querySelector('#studio').getBoundingClientRect().top - document.querySelector('#ahaut').getBoundingClientRect().bottom) <= 1));
    await capture('1-vide');
    // ------------------------------------------------ une nouvelle carte
    await tape('#studio .stcol[data-e=commande] .stajout');
    verifie('＋ : la feuille « Nouvelle création », le bouton éteint sans nom', (await vu('#stfeuille')) && (await p.locator('#stfeuille .stgros').isDisabled()));
    await p.locator('#stfeuille input').fill('Tourelle de feu');
    await tape('#stfeuille .stgros', 300);
    let c = await carte();
    verifie('la carte est créée à l’étape Commande, avec un code', !!c && c.nom === 'Tourelle de feu' && c.etape === 0 && /^S[A-Z2-9]{5}$/.test(c.id), JSON.stringify(c));
    verifie('elle est dans sa colonne, choisie, sa fiche ouverte', (await ev(() => !!document.querySelector('#studio .stcol[data-e=commande] .stcarte.ici.on'))) && (await vu('#stfiche .stfdefile')));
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
    verifie('la carte montre l’image et qui s’en occupe', await ev(() => !!document.querySelector('#studio .stcarte.ici .stvg img') && /Ton pote/.test(document.querySelector('#studio .stcarte.ici .stcq').textContent)));
    verifie('les puces disent « ≈ 8 m », « Feu », « 8 000 tri. »', (await ev(() => [...document.querySelectorAll('#stfiche .stpuces button')].map(x => x.textContent).join('|'))) === '≈ 8 m|Feu|8 000 tri.');
    let m = await mesures('#studio');
    verifie('tableau et fiche : 44 px partout, rien qui dépasse', !m.petits.length && !m.dehors.length && !m.large, JSON.stringify(m));
    await capture('2-tableau');
    await tape('#stfiche .stsuite', 300);
    verifie('« Concept › » : la carte passe dans la colonne Concept', (await carte()).etape === 1 && (await ev(() => !!document.querySelector('#studio .stcol[data-e=concept] .stcarte.ici.on'))));
    // ------------------------------------------------ l'écran d'une étape
    await tape('#stouvrir', 300);
    verifie('« Ouvrir » : l’écran de l’étape, par-dessus l’en-tête', (await vu('#stetape')) && (await ev(() => document.querySelector('#stetape .sttitre b').textContent === 'Tourelle de feu' && document.querySelector('#stetape').dataset.e === 'concept')));
    const pas = await ev(() => [...document.querySelectorAll('#stpas button')].map(x => x.className.trim() + ':' + x.textContent));
    verifie('la barre : Commande faite, Concept en cours, quatre à venir', pas.length === 6 && /^fait:Commande/.test(pas[0]) && /ici on:22D\/Concept/.test(pas[1]) && pas[5] === ':6Final', pas.join(' / '));
    verifie('l’étape Concept montre ses trois feuilles guides', (await p.locator('#stconcept .stfeuillec').count()) === 3);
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
    await tape('#stpas button:nth-child(3)', 350);
    if (!paysage) await tape('.smtabs [data-t=forme]', 250);
    await tape('#smamener', 250);
    verifie('« Amener la carte ici » : la carte passe à 3D/Modèle', (await carte()).etape === 3);
    // ------------------------------------------------ Claude
    await tape('#stclaude', 250);
    verifie('« Claude » : la feuille, l’envoi éteint sans demande', (await vu('#stfeuille')) && (await p.locator('#stenvoi').isDisabled()));
    await tape('#stfeuille .stidees button:nth-child(2)');
    verifie('une idée toute prête remplit la demande', (await p.locator('#stfeuille textarea').inputValue()) === 'Style céleste.');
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
    verifie('la demande est gardée sur la carte', c.demandes.length === 1 && c.demandes[0].e === 'modele');
    const msg = await ev(() => window.VIS.studio.message(window.VIS.studio.lire().cartes[0], 3, 'Vérifie la taille.'));
    verifie(
      'le message pour Claude : code, nom, étape, fiche, dossier du jeu, LISEZMOI § 13, le Direct',
      msg.includes(c.id) && msg.includes('« Tourelle de feu »') && msg.includes('étape 3 sur 6 : 3D/Modèle') && msg.includes('≈ 8 m') && msg.includes('Feu') && msg.includes('8 000 triangles') && msg.includes('dessin/modeles/lobby/') && msg.includes('studio.tourelle-de-feu') && msg.includes('§ 13') && msg.includes('dessin/direct.py'),
      msg
    );
    // ------------------------------------------------ le rechargement
    await p.waitForTimeout(400);
    await p.reload();
    await pret();
    verifie('rechargé : le même écran d’étape (3D/Modèle)', (await vu('#stetape')) && (await ev(() => document.querySelector('#stetape').dataset.e === 'modele')));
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
    await tape('#stfeuille .stchoix button:has-text("3D/Modèle")', 300);
    verifie('⋯ › la déplacer à l’étape Modèle', (await carte()).etape === 3 && (await ev(() => !!document.querySelector('#studio .stcol[data-e=modele] .stcarte.ici.on'))));
    // ------------------------------------------------ les autres onglets
    await tape('#adirect', 500);
    verifie('Direct : le Studio se ferme, le Direct s’ouvre', !(await vu('#studio')) && (await vu('#direct')) && (await ev(() => document.querySelector('#adirect').classList.contains('actif') && !document.querySelector('#astudio').classList.contains('actif'))));
    await tape('#astudio', 400);
    verifie('Studio depuis le Direct : le Direct se ferme', (await vu('#studio')) && !(await vu('#direct')));
    await tape('#aaccueil', 500);
    await tape('#abib3d', 500);
    verifie('3D (par l’accueil) : le Studio se ferme, la page 3D revient', !(await vu('#studio')) && (await vu('#p3')) && (await ev(() => document.querySelector('#aaccueil').classList.contains('actif') && location.hash !== '#studio')));
    await tape('#astudio', 300);
    await tape('#aaccueil', 500);
    verifie('Accueil : le Studio se ferme, l’accueil s’ouvre', !(await vu('#studio')) && (await vu('#accueil')));
    // ------------------------------------------------ depuis Planche (2D)
    await p.goto(base + 'planche.html?de=index.html');
    await p.waitForSelector('#astudio', { timeout: 30000 });
    await p.waitForTimeout(500);
    const segs2 = await ev(() => [...document.querySelectorAll('#ahaut .asegs button')].map(x => x.id));
    verifie('Planche : les mêmes trois segments', segs2.join() === 'aaccueil,astudio,adirect', segs2.join());
    await Promise.all([p.waitForNavigation({ timeout: 30000 }).catch(() => {}), p.locator('#astudio').tap()]);
    await pret();
    verifie('Planche › Studio : l’Atelier s’ouvre sur le Studio', (await vu('#studio')) && (await ev(() => location.pathname.endsWith('index.html'))));
    // ------------------------------------------------ supprimer
    await tape('#studio .stcarte.ici', 300);
    await tape('#stfiche .stfbas .stico');
    await tape('#stfeuille .stgros.danger', 200);
    verifie('Supprimer demande un second toucher', !!(await carte()) && /Toucher encore/.test(await p.locator('#stfeuille .stgros.danger').textContent()));
    await tape('#stfeuille .stgros.danger', 400);
    verifie('la carte est supprimée, le tableau vide', !(await carte()) && (await ev(() => !document.querySelector('#studio .stcarte'))));
    // ================================================ l'étape Modèle : l'éditeur 3D (12-studio2-modele.js)
    const SMv = fn => ev(fn);
    const pieces = () => ev(() => JSON.parse(JSON.stringify(window.VIS.studio.pieces())));
    const cvBox = async () => await p.locator('#smcv').boundingBox();
    // glisser (souris : les mêmes événements « pointer » que le doigt) d'un point de la toile à un autre
    const glisse = async (x0, y0, x1, y1) => {
      const b = await cvBox();
      await p.mouse.move(b.x + x0, b.y + y0);
      await p.mouse.down();
      for (let i = 1; i <= 6; i++) await p.mouse.move(b.x + x0 + ((x1 - x0) * i) / 6, b.y + y0 + ((y1 - y0) * i) / 6);
      await p.mouse.up();
      await p.waitForTimeout(250);
    };
    const poignee = axe => ev(a => (window.VIS.studio.SM.poignees || []).find(q => q.axe === a) || null, axe);
    await tape('#studio .stcol[data-e=modele] .stajout');
    await p.locator('#stfeuille input').fill('Tour d’essai');
    await tape('#stfeuille .stgros', 300);
    await tape('#stouvrir', 600);
    verifie('Modèle : l’éditeur s’ouvre (rail, vue, formes), vide', (await vu('#smracine')) && (await vu('#smcv')) && (await vu('#smformes')) && (await vu('#smvide')) && (await pieces()).length === 0);
    const tc = await ev(() => { const c = document.querySelector('#smcv'); return [c.clientWidth, c.clientHeight, c.width]; });
    verifie('la vue 3D a de la place et sa toile est dessinée', tc[0] > 250 && tc[1] > 200 && tc[2] >= tc[0], tc.join());
    await tape('#smformes [data-f=cube]', 400);
    let P = await pieces();
    verifie('une forme : un cube d’un mètre posé sur le sol, choisi, outil Déplacer', P.length === 1 && P[0].f === 'cube' && P[0].p[1] === 0.5 && P[0].s.join() === '1,1,1' && (await SMv(() => window.VIS.studio.SM.sel.length === 1 && window.VIS.studio.SM.outil === 'deplacer')));
    verifie('le compteur dit 12 triangles', /^12/.test(await p.locator('#smtri .l').textContent()));
    await capture('6-modele-cube');
    // ---- déplacer avec la flèche verte (Y)
    let h = await poignee(1),
      c0 = await poignee(-1);
    verifie('les trois flèches et le rond du centre sont là', !!h && !!c0 && !!(await poignee(0)) && !!(await poignee(2)));
    await glisse(h.x, h.y, h.x, h.y - 60);
    P = await pieces();
    verifie('flèche Y vers le haut : la pièce monte, sur l’aimant de 0,25 m, sans bouger en X ni Z', P[0].p[1] > 0.5 && Math.abs((P[0].p[1] * 4) % 1) < 1e-6 && P[0].p[0] === 0 && P[0].p[2] === 0, P[0].p.join());
    const yHaut = P[0].p[1];
    await tape('#stannule', 300);
    verifie('annuler : la pièce redescend (un seul geste)', (await pieces())[0].p[1] === 0.5);
    await tape('#strefait', 300);
    verifie('rétablir : elle remonte', (await pieces())[0].p[1] === yHaut);
    // ---- étirer avec la poignée rouge (X)
    await tape('.smrail [data-o=etirer]', 300);
    h = await poignee(0);
    c0 = await poignee(-1);
    await glisse(h.x, h.y, h.x + (h.x - c0.x) * 0.8, h.y + (h.y - c0.y) * 0.8);
    P = await pieces();
    verifie('étirer en X : plus large, la face d’en face n’a pas bougé', P[0].s[0] > 1 && P[0].s[1] === 1 && Math.abs(P[0].p[0] - (P[0].s[0] - 1) / 2) < 1e-6, JSON.stringify(P[0]));
    // ---- tourner autour de Y
    await tape('.smrail [data-o=tourner]', 300);
    h = await poignee(1);
    const dessus = await ev(q => { const e = document.elementFromPoint(q.x, q.y); return e ? e.id || e.className : ''; }, h);
    await glisse(h.x, h.y, h.x + 70, h.y);
    P = await pieces();
    verifie('tourner autour de Y : un angle sur l’aimant de 15°', P[0].r[1] !== 0 && Math.abs(P[0].r[1] % 15) < 1e-6 && P[0].r[0] === 0 && P[0].r[2] === 0, P[0].r.join() + ' ' + JSON.stringify(h) + ' sur ' + dessus);
    // ---- toucher la vue : rien, puis la pièce
    const b0 = await cvBox();
    await p.mouse.click(b0.x + b0.width - 30, b0.y + 70);
    await p.waitForTimeout(250);
    verifie('toucher le vide : plus rien de choisi', await SMv(() => window.VIS.studio.SM.sel.length === 0));
    const ctr = await ev(() => { const q = window.VIS.studio.pieces()[0]; return window.VIS.studio.projeter(q.p); });
    await p.mouse.click(b0.x + ctr[0], b0.y + ctr[1]);
    await p.waitForTimeout(250);
    verifie('toucher la pièce : elle est choisie', await SMv(() => window.VIS.studio.SM.sel.length === 1));
    // ---- les propriétés
    if (!paysage) await tape('.smtabs [data-t=forme]', 250);
    await p.locator('#smd input[data-k="Position0"]').fill('2');
    await p.locator('#smd input[data-k="Position0"]').blur();
    await p.waitForTimeout(250);
    verifie('Position X = 2 dans les propriétés', (await pieces())[0].p[0] === 2);
    await p.locator('#smd input[aria-label="Nom de la pièce"]').fill('Fût');
    await p.locator('#smd input[aria-label="Nom de la pièce"]').blur();
    await p.waitForTimeout(250);
    await tape('#smd .smnivs button:nth-child(3)', 300);
    P = await pieces();
    verifie('son nom et « Apparaît au niveau 3 »', P[0].nom === 'Fût' && P[0].niv === 3 && (await vu('#smniv')));
    await tape('#smniv', 250);
    verifie('la puce du niveau : au niveau 1, la pièce n’est plus montrée (0 triangle)', (await SMv(() => window.VIS.studio.SM.niveau)) === 1 && /^0/.test(await p.locator('#smtri .l').textContent()));
    await SMv(() => { window.VIS.studio.SM.niveau = 6; window.VIS.studio.majModele(); });
    // ---- la matière et la couleur
    await tape('.smtabs [data-t=matiere]', 250);
    await tape('#smd .smmats [data-m=or]', 300);
    P = await pieces();
    verifie('matière Or : sa finition et sa couleur', P[0].mat === 'or' && P[0].c === '#e0b34a');
    await tape('#smd .smpal [data-c="el:main"]', 300);
    verifie('palette : la couleur de l’élément', (await pieces())[0].c === 'el:main');
    await capture('7-modele-matiere');
    // ---- symétrie, dupliquer, grouper, cacher
    await tape('#smsym', 300);
    verifie('symétrie X : une jumelle (24 triangles)', (await pieces())[0].sym === 1 && /^24/.test(await p.locator('#smtri .l').textContent()));
    await tape('#smdup', 300);
    P = await pieces();
    verifie('dupliquer : une copie à côté, choisie', P.length === 2 && P[1].nom === 'Fût copie' && P[1].p[0] > P[0].p[0] && (await SMv(() => window.VIS.studio.SM.sel.join() === window.VIS.studio.pieces()[1].id)));
    if (!paysage) await tape('.smtabs [data-t=calques]', 250);
    await tape('#smmulti', 200);
    await tape('#smcalques .smligne:nth-child(1) .smnom', 250);
    verifie('« Plusieurs » : deux pièces choisies', await SMv(() => window.VIS.studio.SM.sel.length === 2));
    await tape('#smmulti', 200);
    await tape('.smtabs [data-t=forme]', 250);
    await tape('#smgrouper', 300);
    P = await pieces();
    verifie('grouper : les deux dans un groupe', !!P[0].g && P[0].g === P[1].g);
    if (!paysage) await tape('.smtabs [data-t=calques]', 250);
    verifie('les calques : le groupe et ses deux pièces', (await ev(() => document.querySelectorAll('#smcalques .smgroupe').length === 1 && document.querySelectorAll('#smcalques .smligne.dans').length === 2)));
    await tape('#smcalques .smligne.dans .smoeil', 300);
    verifie('l’œil : la pièce est cachée', (await pieces())[0].cache === 1);
    await tape('#smcalques .smligne.dans .smoeil', 300);
    m = await mesures('#stetape');
    verifie('éditeur : 44 px partout, rien qui dépasse', !m.petits.length && !m.dehors.length && !m.large, JSON.stringify(m));
    await capture('8-modele-calques');
    // ---- d'autres formes, puis le fichier du modèle
    await tape('#smplus', 250);
    verifie('＋ : les dix formes, et « Pièces »', (await ev(() => document.querySelectorAll('#stfeuille .stformes button').length)) === 11);
    await tape('#stfeuille .stformes [data-f=arche]', 400);
    await tape('#smformes [data-f=escalier]', 400);
    await tape('#smformes [data-f=boule]', 400);
    const bilan = await ev(() => {
      const S = window.VIS.studio,
        c = S.carte(S.SM.id),
        code = S.code(c),
        M = {};
      new Function('K', 'MODELS', code)(K, M);
      const k = Object.keys(M)[0],
        b = M[k]({}),
        bk = b.bake({}),
        b1 = M[k]({ lvl: 1 });
      return { k, items: b.items.length, tris: bk.tris, items1: b1.items.length, nom: M[k].nom, cat: M[k].categorie, ori: M[k].origine && M[k].origine.de, carte: M[k].studio && M[k].studio.id === c.id && M[k].studio.modele.pieces.length, compteur: document.querySelector('#smtri .l b').textContent.replace(/\s/g, ''), min: bk.min, max: bk.max, code };
    });
    verifie('le fichier écrit est un vrai modèle du kit K : il tourne seul et donne les mêmes pièces', bilan.k === 'studio.tour-d-essai' && bilan.items === 7 && bilan.nom === 'Tour d’essai' && bilan.cat === 'Studio' && bilan.ori === 'app' && bilan.carte === 5, JSON.stringify(Object.assign({}, bilan, { code: '' })));
    verifie('ses triangles = le compteur de l’éditeur', String(bilan.tris) === bilan.compteur, bilan.tris + ' / ' + bilan.compteur);
    verifie('au niveau 1, les pièces du niveau 3 n’y sont pas', bilan.items1 === 3, String(bilan.items1));
    verifie('le fichier dit d’où il vient et garde la création (ligne .studio)', /^\/\/ Tour d’essai \(studio\.tour-d-essai\)/.test(bilan.code) && bilan.code.includes("MODELS['studio.tour-d-essai'].studio = {") && bilan.code.includes('if (L >= 3) b.add('));
    await SMv(() => { window.VIS.studio.SM.sel = []; window.VIS.studio.majModele(); });
    if (!paysage) await tape('.smtabs [data-t=forme]', 250);
    await tape('#smenregistrer', 300);
    verifie('« Enregistrer le modèle » : la feuille, la page d’envoi de dessin/modeles/lobby', (await vu('#smfichier')) && /\/upload\/main\/dessin\/modeles\/lobby$/.test(await p.locator('#smlien').getAttribute('href')));
    const [tel2] = await Promise.all([p.waitForEvent('download', { timeout: 8000 }).catch(() => null), tape('#smfichier', 600)]);
    verifie('le fichier : studio-tour-d-essai.js', !!tel2 && tel2.suggestedFilename() === 'studio-tour-d-essai.js', tel2 && tel2.suggestedFilename());
    await ev(() => document.querySelector('#stfeuille .stfent button').click());
    // ---- le rechargement, puis une création publiée qui devient une carte
    await p.waitForTimeout(400);
    await p.reload();
    await pret();
    await p.waitForTimeout(400);
    verifie('rechargé : l’éditeur et ses cinq pièces', (await vu('#smracine')) && (await pieces()).length === 5);
    // ---- l'étape 3 du chantier : creuser un groupe, l'usure, une pièce de l'Atelier, les versions
    await ev(() => {
      const S = window.VIS.studio, P = S.pieces();
      P.forEach((q, i) => { delete q.g; delete q.sym; q.niv = 1; q.r = [0, 0, 0]; q.p = [3 + i, 0.5, -3]; q.s = [1, 1, 1]; });
      Object.assign(P[0], { f: 'cylindre', p: [0, 1, 0], s: [2, 2, 2] });
      Object.assign(P[1], { f: 'cube', p: [0, 0.6, 0.8], s: [0.7, 1.2, 1] });
      S.carte(S.SM.id).modele.groupes = [];
      S.SM.multi = false; S.SM.outil = 'choisir'; S.SM.sel = [P[0].id, P[1].id]; S.SM.onglet = 'forme';
      S.majModele();
      document.querySelector('#smcadre').click();
    });
    await p.waitForTimeout(300);
    const triAvant = await ev(() => window.VIS.studio.triangles(window.VIS.studio.carte(window.VIS.studio.SM.id), 6));
    await tape('.smtabs [data-t=forme]', 200);
    await tape('#smgrouper', 300);
    await tape('#smd .smops button:nth-child(3)', 400);
    const creuse = await ev(() => {
      const S = window.VIS.studio, c = S.carte(S.SM.id), g = c.modele.groupes[0], code = S.code(c), M = {};
      new Function('K', 'MODELS', code)(K, M);
      const b = M[Object.keys(M)[0]]({}).bake();
      // (un point au milieu de la porte creusée : plus aucune face du cylindre devant lui)
      return { op: g && g.op, tri: S.triangles(c, 6), bake: b.tris, ecrit: code.includes('b.add({ v: [') && code.includes('(creuser)'), haut: +b.max[1].toFixed(2) };
    });
    verifie('« Creuser » : le groupe est assemblé, ses triangles changent', creuse.op === 'moins' && creuse.tri !== triAvant && creuse.tri > 40, JSON.stringify(creuse) + ' avant ' + triAvant);
    verifie('le fichier écrit le résultat du groupe, triangle par triangle (même compte que l’éditeur)', creuse.ecrit && creuse.bake === creuse.tri && creuse.haut === 2, JSON.stringify(creuse));
    await capture('9-modele-creuser');
    // le pinceau d'usure, sur une pièce seule (la troisième), puis la gomme, puis annuler
    await ev(() => { const S = window.VIS.studio, P = S.pieces(); P[2].p = [2.2, 0.5, 1]; S.SM.sel = []; S.majModele(); document.querySelector('#smcadre').click(); });
    await p.waitForTimeout(300);
    await tape('.smrail [data-o=usure]', 250);
    let ou = await ev(() => window.VIS.studio.projeter(window.VIS.studio.pieces()[2].p));
    await glisse(ou[0] - 3, ou[1], ou[0] + 3, ou[1] + 2);
    verifie('le pinceau d’usure : + 20 % sur la pièce touchée', (await pieces())[2].u === 0.2 && (await vu('#smgomme')), JSON.stringify((await pieces())[2]));
    await tape('#smgomme', 200);
    await glisse(ou[0] - 3, ou[1], ou[0] + 3, ou[1] + 2);
    verifie('la gomme : l’usure est enlevée', (await pieces())[2].u === undefined);
    await tape('#stannule', 300);
    verifie('annuler : l’usure revient', (await pieces())[2].u === 0.2);
    await tape('#smgomme', 150);
    await tape('.smrail [data-o=choisir]', 200);
    // une pièce de l'Atelier
    await tape('#smplus', 250);
    await tape('#stfeuille .stformes [data-f=pieces]', 350);
    await p.locator('#stfeuille input[type=search]').fill('tour de guet');
    await p.waitForTimeout(250);
    verifie('« Pièces » : la recherche trouve la Tour de guet', (await ev(() => [...document.querySelectorAll('#smpieces button')].map(b => b.dataset.k).join())) === 'studio.tour-de-guet');
    await tape('#smpieces button', 400);
    const posee = await ev(() => {
      const S = window.VIS.studio, c = S.carte(S.SM.id), q = S.pieces()[S.pieces().length - 1], code = S.code(c), M = Object.assign({}, MODELS);
      new Function('K', 'MODELS', code)(K, M);
      return { f: q.f, k: q.k, y: q.p[1], use: code.includes("b.use(x, {"), tri: S.triangles(c, 6), bake: M['studio.tour-d-essai']({}).bake().tris };
    });
    verifie('la pièce posée : un modèle de l’Atelier, à ses pieds, recopié par b.use dans le fichier', posee.f === 'modele' && posee.k === 'studio.tour-de-guet' && posee.y === 0 && posee.use && posee.tri === posee.bake && posee.tri > 1000, JSON.stringify(posee));
    // les versions
    await tape('#stversionsb', 300);
    await tape('#stvgarder', 400);
    const nbV = await ev(() => document.querySelectorAll('#stversions .stversion').length);
    await ev(() => document.querySelector('#stfeuille .stfent button').click());
    const nbP = (await pieces()).length;
    await tape('#smsup', 300);
    verifie('une version gardée, puis une pièce supprimée', nbV >= 1 && (await pieces()).length === nbP - 1, nbV + ' ' + nbP);
    await tape('#stversionsb', 300);
    await tape('#stversions .stversion button', 500);
    verifie('« Reprendre » : la création revient à la version gardée', (await pieces()).length === nbP && (await vu('#smracine')));
    await tape('#stannule', 300);
    verifie('annuler après « Reprendre » : retour à l’état d’avant', (await pieces()).length === nbP - 1);
    await tape('#strefait', 300);
    m = await mesures('#stetape');
    verifie('éditeur (étape 3) : 44 px partout, rien qui dépasse', !m.petits.length && !m.dehors.length && !m.large, JSON.stringify(m));
    // ---- l'étape 4 du chantier : la Maquette (le même éditeur, en gris, rangé à part du modèle)
    const nbModele = (await pieces()).length;
    await ev(() => { const S = window.VIS.studio; S.SM.onglet = 'matiere'; S.etape(S.SM.id, 2); });
    await p.waitForTimeout(400);
    const maq0 = await ev(() => {
      const S = window.VIS.studio, vis = q => { const e = document.querySelector(q); return !!e && getComputedStyle(e).display !== 'none'; };
      return { mode: document.querySelector('#smracine').dataset.mode, n: S.pieces().length, mat: vis('.smtabs [data-t=matiere]'), usure: vis('.smrail [data-o=usure]'), onglet: S.SM.onglet, tri: document.querySelector('#smtri').textContent };
    });
    verifie('Maquette : le même éditeur, vide, sans matière ni usure', maq0.mode === 'maquette' && maq0.n === 0 && !maq0.mat && !maq0.usure && maq0.onglet === 'forme' && /vide/.test(maq0.tri), JSON.stringify(maq0));
    await tape('#smformes [data-f=cube]', 350);
    if (!paysage) await tape('.smtabs [data-t=forme]', 250);
    await p.locator('#smd input[data-k="Taille0"]').fill('3');
    await p.locator('#smd input[data-k="Taille0"]').blur();
    await p.waitForTimeout(300);
    const maq1 = await ev(() => {
      const S = window.VIS.studio, c = S.carte(S.SM.id), code = S.code(c);
      return { maq: c.maquette.pieces.length, mod: c.modele.pieces.length, tri: document.querySelector('#smtri').textContent, gris: code.includes('0x9aa1ad') };
    });
    verifie('un bloc de la maquette : rangé à part du modèle, la taille du tout affichée (3 × 1 × 1 m)', maq1.maq === 1 && maq1.mod === nbModele && /^3 × 1 × 1 m/.test(maq1.tri), JSON.stringify(maq1));
    verifie('le fichier du modèle reste celui du modèle (pas de gris de maquette)', !maq1.gris);
    await tape('#smile', 500);
    verifie('« île » : la maquette posée sur un bout d’île', await ev(() => { const S = window.VIS.studio; return S.SM.ile && !!S.SM.ile3d && S.SM.ile3d.visible; }));
    await capture('10-maquette-ile');
    await tape('#smile', 200);
    await tape('#stannule', 300);
    await tape('#stannule', 300);
    verifie('annuler deux fois : la maquette est vide de nouveau', (await pieces()).length === 0);
    await tape('#strefait', 250);
    await tape('#strefait', 250);
    m = await mesures('#stetape');
    verifie('maquette : 44 px partout, rien qui dépasse', !m.petits.length && !m.dehors.length && !m.large, JSON.stringify(m));
    // une carte qui a une maquette et pas encore de modèle : « Partir des blocs de la maquette »
    await ev(() => {
      const S = window.VIS.studio, d = S.lire();
      d.cartes.push({ id: 'SMAQT1', nom: 'Essai maquette', etape: 3, qui: 'toi', sert: '', taille: 2, element: '', budget: 0, jeu: 'lobby', refs: [], notes: {}, demandes: [], cree: 1, modif: 1, maquette: { v: 1, pieces: [{ id: 'p1', nom: 'Bloc', f: 'cube', p: [0, 0.5, 0], r: [0, 0, 0], s: [1, 1, 1], c: '#cccccc', mat: 'pierre', niv: 1 }, { id: 'p2', nom: 'Chapeau', f: 'cone', p: [0, 1.5, 0], r: [0, 0, 0], s: [1.4, 1, 1.4], c: '#cccccc', mat: 'pierre', niv: 1 }], groupes: [] } });
      S.etape('SMAQT1', 3);
    });
    await p.waitForTimeout(400);
    if (!paysage) await tape('.smtabs [data-t=forme]', 250);
    await tape('#smdepuismaquette', 400);
    const repris = await ev(() => { const S = window.VIS.studio, c = S.carte('SMAQT1'); return { mode: document.querySelector('#smracine').dataset.mode, n: c.modele.pieces.length, mat: c.modele.pieces.map(q => q.mat + q.c).join(), maq: c.maquette.pieces.length }; });
    verifie('« Partir des blocs de la maquette » : le modèle reçoit ses deux blocs, en pierre', repris.mode === 'modele' && repris.n === 2 && repris.maq === 2 && repris.mat === 'pierre#8b93a1,pierre#8b93a1', JSON.stringify(repris));
    await ev(() => { const S = window.VIS.studio, d = S.lire(), id = d.cartes.find(c => c.nom === 'Tour d’essai').id; d.cartes = d.cartes.filter(c => c.id !== 'SMAQT1'); S.etape(id, 3); });
    await p.waitForTimeout(400);
    const importe = await ev(code => {
      const S = window.VIS.studio;
      new Function('K', 'MODELS', code.replace(/"id":"S[A-Z0-9]{5}"/, '"id":"SPUBL1"').replace(/studio\.tour-d-essai/g, 'studio.publiee'))(K, MODELS);
      S.STU.data.oublies = [];
      S.maj();
      localStorage.setItem('atelier.studio', JSON.stringify(S.STU.data));
      S.STU.data = null;
      const c = S.carte('SPUBL1');
      delete MODELS['studio.publiee'];
      return c ? c.modele.pieces.length + ':' + c.publie + (!S.carte('SEXCMD') && !S.carte('STGUET') && S.carte('STMOUL') && S.carte('STMOUL').etape === 6 ? '' : ':exemple absent') : '';
    }, bilan.code);
    verifie('une création publiée (ligne .studio) devient une carte de ce téléphone, et l’exemple unique (le Moulin) est là', /^\d+:studio\.publiee$/.test(importe), importe);
    await tape('#stetape .stret', 300);
    for (let i = 0; i < 2; i++) {
      if (!(await ev(() => document.querySelector('#studio .stcol[data-e=modele] .stcarte.ici').classList.contains('on')))) await tape('#studio .stcol[data-e=modele] .stcarte.ici', 300);
      await tape('#stfiche .stfbas .stico');
      await tape('#stfeuille .stgros.danger', 200);
      await tape('#stfeuille .stgros.danger', 400);
    }
    verifie('une création publiée supprimée ne reviendra pas (oublies)', await ev(() => { const S = window.VIS.studio, o = S.STU.data.oublies || []; S.STU.data = null; return o.length >= 1 && o.every(i => !S.carte(i)); }));
    // ---- une rangée = un élément (dans le tableau en six colonnes) ; l'exemple unique (le Moulin, le même aux six étapes)
    const lg = await ev(() => {
      const S = window.VIS.studio, d = S.lire();
      d.cartes.push({ id: 'SCONC1', nom: 'Pont de corde', etape: 1, qui: 'pote', sert: 'Relie l’île à l’îlot du marchand.', taille: 8, element: 'bois', budget: 1500, jeu: 'lobby', refs: [], notes: {}, demandes: [], cree: 5, modif: 5 });
      S.maj();
      const de = id => [...document.querySelectorAll('#stcols .stcol')].map(col => { const x = col.querySelector('.stliste > [data-id=' + id + ']'); return col.dataset.e + ':' + (x.classList.contains('stplace') ? 'vide' : x.classList.contains('ici') ? 'ici' : 'faite') + (x.querySelector('.stvg img') ? '+image' : '') + '@' + Math.round(x.getBoundingClientRect().top); }),
        mo = de('STMOUL'), po = de('SCONC1'), c = S.carte('STMOUL');
      return { cols: document.querySelectorAll('#stcols .stcol').length, mo: mo.map(t => t.split('@')[0]).join(), po: po.map(t => t.split('@')[0]).join(), hm: [...new Set(mo.map(t => t.split('@')[1]))].length, hp: [...new Set(po.map(t => t.split('@')[1]))].length, ex: d.cartes.filter(x => x.exemple).length, exemple: !!(c && c.exemple && c.etape === 6 && c.maquette.pieces.length === 5 && c.modele.parties.length === 1 && Object.keys(c.notes).length === 6), plus: document.querySelectorAll('#stcols .stajout').length };
    });
    verifie('le Moulin (seul exemple) : une carte dans chacune des six colonnes, avec l’image de l’étape, toutes sur la même rangée',
      lg.cols === 6 && lg.ex === 1 && lg.plus === 6 && lg.hm === 1 && lg.mo === 'commande:faite,concept:faite+image,modele:faite+image,animation:faite+image,test:faite+image,jeu:ici+image', JSON.stringify(lg));
    verifie('le pont (étape Concept) : deux cartes puis quatre places vides, sur sa rangée à lui', lg.hp === 1 && lg.po === 'commande:faite,concept:ici,modele:vide,animation:vide,test:vide,jeu:vide', JSON.stringify(lg));
    verifie('l’exemple est complet : fiche, notes des six étapes, maquette (5 blocs), modèle, un mouvement, à l’étape Final', lg.exemple);
    m = await mesures('#studio');
    verifie('tableau en rangées : 44 px partout, rien qui dépasse', !m.petits.length && !m.dehors.length && !m.large, JSON.stringify(m));
    await capture('rangees');
    await tape('#stcols .stcol[data-e=concept] .stcarte[data-id=STMOUL]', 900);
    const cx = await ev(() => ({ e: document.querySelector('#stetape').dataset.e, t: document.querySelector('#stetape .sttitre b').textContent, f: [...document.querySelectorAll('#stconcept .stfeuillec')].map(x => x.querySelector('.stftx span').textContent + ':' + x.querySelectorAll('img').length).join() }));
    verifie('la carte « Concept » du Moulin rouvre cette étape : trois croquis d’exemple', cx.e === 'concept' && cx.t === 'Moulin à vent' && cx.f === 'Croquis d’exemple:1,Croquis d’exemple:1,Croquis d’exemple:1', JSON.stringify(cx));
    await capture('exemple-concept');
    const mig = await ev(() => {
      const S = window.VIS.studio;
      localStorage.setItem('atelier.studio', JSON.stringify({ v: 1, oublies: ['STMOUL'], cartes: [{ id: 'SEXCMD', nom: 'Lanterne céleste', etape: 0, exemple: true }, { id: 'STGUET', nom: 'Tour de guet', etape: 3 }, { id: 'STMOUL', nom: 'Moulin à vent', etape: 4 }, { id: 'SAMOI1', nom: 'À moi', etape: 2 }, { id: 'SCONC1', nom: 'Pont de corde', etape: 1, qui: 'pote', taille: 8 }] }));
      S.STU.data = null;
      const d = S.lire();
      return d.cartes.map(c => c.id + c.etape).sort().join();
    });
    verifie('un téléphone qui avait les anciens exemples : ils sont retirés, ses créations restent, le Moulin arrive complet', mig.replace(/,(SQRVK3|SDRAGN)\d/g, '') === 'SAMOI13,SCONC11,STMOUL6', mig);
    // ---- le retour de Claude : un modèle publié avec « .pourCarte » entre dans la carte, une seule fois
    const ret = await ev(() => {
      const S = window.VIS.studio, k = 'studio.moulin-a-vent';
      localStorage.setItem('atelier.studio', JSON.stringify({ v: 1, ex: 2, oublies: ['STMOUL'], cartes: [{ id: 'SREND1', nom: 'Tête de lapin', etape: 2, qui: 'toi' }] }));
      MODELS[k].pourCarte = 'SREND1';
      S.STU.data = null;
      const c = S.lire().cartes.find(x => x.id === 'SREND1'), un = c.etape + ':' + c.rendu + ':' + c.modele.pieces.map(q => q.f + '=' + q.k).join() + ':' + JSON.parse(localStorage.getItem('atelier.studio')).cartes[0].recus.join();
      c.modele.pieces = [];
      localStorage.setItem('atelier.studio', JSON.stringify(S.STU.data));
      S.STU.data = null;
      const deux = S.lire().cartes.find(x => x.id === 'SREND1').modele.pieces.length;
      S.maj();
      const img = [...document.querySelectorAll('#stcols .stcarte[data-id=SREND1]')].map(x => (x.querySelector('.stvg img') ? 'image' : 'signe')).join();
      delete MODELS[k].pourCarte;
      return un + ' | ' + deux + ' | ' + img;
    });
    verifie('le retour de Claude (.pourCarte) : le modèle entre dans la carte, elle arrive à l’étape Modèle, c’est gardé, et il n’y entre qu’une fois', /^3:studio\.moulin-a-vent:modele=studio\.moulin-a-vent:studio\.moulin-a-vent \| 0 \| signe,signe,/.test(ret), ret);
    await ev(() => { const S = window.VIS.studio; localStorage.setItem('atelier.studio', JSON.stringify({ v: 1, oublies: ['STMOUL'], cartes: [{ id: 'SEXCMD', nom: 'Lanterne céleste', etape: 0, exemple: true }, { id: 'SCONC1', nom: 'Pont de corde', etape: 1, qui: 'pote', taille: 8 }] })); S.STU.data = null; S.lire(); });
    await ev(() => { const S = window.VIS.studio, d = S.lire(); d.cartes = d.cartes.filter(c => c.id !== 'SAMOI1'); S.maj(); });
    // ---- l'étape 6 du chantier : l'Animation (le modèle joué par le kit, une frise, des mouvements réguliers)
    await ev(() => {
      const S = window.VIS.studio, d = S.lire();
      const pc = (id, nom, f, pos, sz, g) => ({ id, nom, f, p: pos, r: [0, 0, 0], s: sz, c: '#8b93a1', mat: 'pierre', niv: 1, g });
      d.cartes.push({ id: 'SANIM1', nom: 'Essai hélice', etape: 4, qui: 'toi', sert: '', taille: 2, element: '', budget: 0, jeu: 'lobby', refs: [], notes: {}, demandes: [], cree: 1, modif: 1,
        modele: { v: 1, pieces: [pc('p1', 'Mât', 'cube', [0, 1, 0], [0.4, 2, 0.4]), pc('p2', 'Pale haute', 'cube', [0, 2.6, 0.3], [0.3, 1, 0.1], 'gH'), pc('p3', 'Pale basse', 'cube', [0, 1.4, 0.3], [0.3, 1, 0.1], 'gH')], groupes: [{ id: 'gH', nom: 'Hélice', op: '' }] } });
      S.etape('SANIM1', 4);
    });
    await p.waitForTimeout(500);
    const an0 = await ev(() => ({ mode: document.querySelector('#smracine').dataset.mode, frise: !!document.querySelector('#safrise') && getComputedStyle(document.querySelector('#safrise')).display !== 'none', rail: getComputedStyle(document.querySelector('.smrail')).display, plus: document.querySelector('#saplus').disabled, parts: window.VIS.studio.recette(window.VIS.studio.carte('SANIM1'), 6).parts.length }));
    verifie('Animation : la vue, la frise, sans le rail des outils ; rien ne bouge encore', an0.mode === 'animation' && an0.frise && an0.rail === 'none' && an0.plus && an0.parts === 1, JSON.stringify(an0));
    await ev(() => { const S = window.VIS.studio; S.SM.sel = ['p2', 'p3']; S.majModele(); });
    await p.waitForTimeout(200);
    verifie('une pièce d’un groupe choisie : « Animer « Hélice » »', await ev(() => !document.querySelector('#saplus').disabled && /Animer « Hélice »/.test(document.querySelector('#saplus').textContent) && !!document.querySelector('#saanimer')));
    await tape('#saplus', 300);
    await tape('#saaxes [data-a=z]', 200);
    await p.locator('.sapas[data-k=per] button').nth(1).tap();
    await p.waitForTimeout(200);
    await tape('#sasens', 300);
    const an1 = await ev(() => {
      const S = window.VIS.studio, c = S.carte('SANIM1'), R = S.recette(c, 6).parts;
      return { parties: c.modele.parties.length, pivot: c.modele.parties[0].pivot.join(), pistes: document.querySelectorAll('#sanoms .sapiste').length, courbes: document.querySelectorAll('#sacourbes canvas').length, type: document.querySelector('#satypes .on').dataset.t,
        parts: R.map(x => x.name + ':' + x.b.items.length).join(), anim: JSON.stringify(R[1] && R[1].anim) };
    });
    verifie('« Animer » : l’hélice tourne autour de Z, un tour en 6 s, sens inverse, pivot au centre (une recette à deux pièces)',
      an1.parties === 1 && an1.pivot === '0,2,0.3' && an1.pistes === 1 && an1.courbes === 1 && an1.type === 'tourne' && an1.parts === 'body:1,helice:2' && an1.anim === '[{"k":"rot","axis":"z","spin":true,"sp":-1.0472}]', JSON.stringify(an1));
    m = await mesures('#stetape');
    verifie('animation : 44 px partout, rien qui dépasse', !m.petits.length && !m.dehors.length && !m.large, JSON.stringify(m));
    const t1 = await ev(() => window.VIS.studio.SM.at);
    await p.waitForTimeout(700);
    const joue = await ev(() => { const S = window.VIS.studio.SM; return { at: S.at, rz: S.anim3d.userData.nodes.helice.rotation.z }; });
    verifie('l’animation joue : le temps avance, l’hélice a tourné (K.pose)', joue.at > t1 + 0.3 && Math.abs(joue.rz) > 0.2, JSON.stringify([t1, joue]));
    await capture('animation');
    await tape('#salecture', 250);
    const t2 = await ev(() => window.VIS.studio.SM.at);
    await p.waitForTimeout(400);
    verifie('pause : le temps s’arrête', (await ev(() => window.VIS.studio.SM.at)) === t2 && (await ev(() => !window.VIS.studio.SM.ajoue)));
    {
      const r = await ev(() => { const q = document.querySelector('#sazone').getBoundingClientRect(); return [q.left, q.top, q.width, q.height]; });
      await p.mouse.move(r[0] + r[2] * 0.5, r[1] + 10);
      await p.mouse.down();
      await p.mouse.up();
      await p.waitForTimeout(200);
    }
    const t3 = await ev(() => window.VIS.studio.SM.at);
    verifie('toucher la frise choisit l’instant (le milieu : 3 s sur 6)', Math.abs(t3 - 3) < 0.15 && /^3(,0)? s \/ 6 s$/.test(await p.locator('#satemps').textContent()), t3 + ' ' + (await p.locator('#satemps').textContent()));
    // un autre mouvement : se balancer
    await tape('#satypes [data-t=balance]', 300);
    await p.locator('.sapas[data-k=amp] button').nth(1).tap();
    await p.waitForTimeout(250);
    const an2 = await ev(() => JSON.stringify(window.VIS.studio.recette(window.VIS.studio.carte('SANIM1'), 6).parts[1].anim));
    verifie('« Balance » : 20° d’amplitude, un aller-retour en 6 s', an2 === '[{"k":"rot","axis":"z","amp":0.3491,"sp":1.0472}]', an2);
    await tape('#stannule', 300);
    verifie('annuler : l’amplitude revient à 15°', (await ev(() => window.VIS.studio.carte('SANIM1').modele.parties[0].mouv[0].amp)) === 15);
    // le fichier écrit : une recette à pièces, qui tourne seule avec le kit
    const anf = await ev(() => {
      const S = window.VIS.studio, c = S.carte('SANIM1'), code = S.code(c), M = {};
      new Function('K', 'MODELS', code)(K, M);
      const r = M['studio.essai-helice']({}), pr = K.prep(r);
      return { parts: r.parts.map(x => x.name + ':' + x.b.items.length + ':' + (x.pivot || '') + ':' + JSON.stringify(x.anim || 0)).join(' | '), tris: pr.tris, attendu: S.triangles(c, 6), garde: !!(M['studio.essai-helice'].studio.modele.parties || []).length };
    });
    verifie('le fichier écrit : { parts: [body, helice (pivot, anim)] }, mêmes triangles, la création gardée avec ses mouvements',
      anf.parts === 'body:1:: 0 | helice:2:0,2,0.3:[{"k":"rot","axis":"z","amp":0.2618,"sp":1.0472}]'.replace(':: 0', '::0') && anf.tris === anf.attendu && anf.garde, JSON.stringify(anf));
    await tape('#sasup', 300);
    const an3 = await ev(() => { const S = window.VIS.studio, c = S.carte('SANIM1'); return { parties: c.modele.parties.length, pistes: document.querySelectorAll('#sanoms .sapiste').length, simple: /\n    return b;\n/.test(S.code(c)) }; });
    verifie('« Enlever ce mouvement » : plus rien ne bouge, le fichier redevient un simple constructeur', an3.parties === 0 && an3.pistes === 0 && an3.simple, JSON.stringify(an3));
    await ev(() => window.VIS.studio.etape('SANIM1', 3));
    await p.waitForTimeout(400);
    const an4 = await ev(() => { const S = window.VIS.studio.SM; return { mode: document.querySelector('#smracine').dataset.mode, rail: getComputedStyle(document.querySelector('.smrail')).display, frise: getComputedStyle(document.querySelector('#safrise')).display, g: S.groupe3d.visible, a: !!S.anim3d }; });
    verifie('retour à l’étape Modèle : l’éditeur, ses outils, sans la frise', an4.mode === 'modele' && an4.rail !== 'none' && an4.frise === 'none' && an4.g && !an4.a, JSON.stringify(an4));
    await ev(() => { const S = window.VIS.studio, d = S.lire(); d.cartes = d.cartes.filter(c => c.id !== 'SANIM1'); S.etape('SCONC1', 1); });
    // ---- l'étape 7 du chantier : Au jeu (les vérifications, les collisions, la version de loin, l'envoi)
    await ev(() => {
      const S = window.VIS.studio, d = S.lire();
      const pc = (id, nom, pos, sz) => ({ id, nom, f: 'cube', p: pos, r: [0, 0, 0], s: sz, c: '#8b93a1', mat: 'pierre', niv: 1 });
      d.cartes.push({ id: 'SJEU01', nom: 'Essai porche', etape: 5, qui: 'toi', sert: '', taille: 3, element: '', budget: 0, jeu: 'lobby', refs: [], notes: {}, demandes: [], cree: 1, modif: 1,
        modele: { v: 1, pieces: [pc('p1', 'Dalle', [0, 0.1, 0], [3, 0.2, 2]), pc('p2', 'Mur', [0, 1.2, 0], [3, 2, 0.4]), pc('p3', 'Porte', [0, 1.2, 0.6], [0.8, 2, 0.2]), pc('p4', 'Clou', [0, 2.3, 0], [0.1, 0.1, 0.1])], groupes: [] } });
      S.etape('SJEU01', 5);
    });
    await p.waitForTimeout(500);
    const je0 = await ev(() => {
      const S = window.VIS.studio, c = S.carte('SJEU01');
      return { mode: document.querySelector('#smracine').dataset.mode, pret: document.querySelector('#sjpret').textContent, verifs: [...document.querySelectorAll('#sjverifs .sjverif')].map(x => x.dataset.k + x.dataset.ok).join(), col: S.collisions(c.modele).length, frise: getComputedStyle(document.querySelector('#safrise') || document.body).display };
    });
    verifie('Test : six vérifications, toutes bonnes (« Prêt pour le jeu 6 / 6 »), les collisions calculées (le mur et la porte, pas la dalle)',
      je0.mode === 'jeu' && /Prêt pour le jeu\s*6 \/ 6/.test(je0.pret) && je0.verifs === 'triangles1,taille1,sol1,collisions1,niveaux1,loin1' && je0.col === 11, JSON.stringify(je0));
    m = await mesures('#stetape');
    verifie('Test : 44 px partout, rien qui dépasse', !m.petits.length && !m.dehors.length && !m.large, JSON.stringify(m));
    await capture('jeu');
    // la porte : on passe à travers
    await ev(() => { const S = window.VIS.studio; S.SM.sel = ['p3']; S.majModele(); });
    await p.waitForTimeout(200);
    await tape('#sjtraverse', 300);
    const je1 = await ev(() => { const S = window.VIS.studio, c = S.carte('SJEU01'); return { traverse: (c.modele.traverse || []).join(), col: S.collisions(c.modele).length, texte: document.querySelector('#sjtraverse').textContent, v: document.querySelector('#sjverifs [data-k=collisions] span').textContent }; });
    verifie('« Porte » : on passe à travers (ses cercles sont enlevés)', je1.traverse === 'p3' && je1.col === 8 && /on passe à travers/.test(je1.texte) && /8 cercles · 1 traversée · emprise 1,9 m/.test(je1.v), JSON.stringify(je1));
    // la version de loin : sans le clou
    await tape('#sjloin', 400);
    const je2 = await ev(() => { const S = window.VIS.studio, c = S.carte('SJEU01'); return { loin: S.SM.loin, tris: S.SM.anim3d.userData.prep.tris, tout: S.triangles(c, 6) }; });
    verifie('« Vu de loin » : le modèle sans ses petites pièces', je2.loin && je2.tris === je2.tout - 12, JSON.stringify(je2));
    await tape('#sjloin', 300);
    // le fichier écrit : col, rad, ctx.loin, et il tourne seul avec le kit
    const jef = await ev(() => {
      const S = window.VIS.studio, c = S.carte('SJEU01'), code = S.code(c), M = {};
      new Function('K', 'MODELS', code)(K, M);
      const f = M['studio.essai-porche'], r = f({}), l = f({ loin: 1 });
      return { parts: r.parts.map(x => x.name).join(), col: r.col.length, premier: r.col[0].join(), rad: r.rad, tris: K.prep(r).tris, loin: K.prep(l).tris, attendu: S.triangles(c, 6), ligne: /if \(!ctx\.loin\) b\.add/.test(code) };
    });
    verifie('le fichier écrit : une recette avec col (cercles [x, z, rayon]), rad, et « if (!ctx.loin) » devant le clou',
      jef.parts === 'body' && jef.col === 8 && jef.premier === '-1.3,0,0.2' && jef.rad === 1.9 && jef.tris === jef.attendu && jef.loin === jef.attendu - 12 && jef.ligne, JSON.stringify(jef));
    // une vérification ratée : le budget dépassé
    await ev(() => { const S = window.VIS.studio; S.carte('SJEU01').budget = 20; S.majModele(); });
    await p.waitForTimeout(200);
    verifie('budget dépassé : « Pas encore prêt 5 / 6 »', /Pas encore prêt\s*5 \/ 6/.test(await p.locator('#sjpret').textContent()) && (await ev(() => document.querySelector('#sjverifs [data-k=triangles]').dataset.ok === '0')));
    await ev(() => { const S = window.VIS.studio; S.carte('SJEU01').budget = 0; S.majModele(); });
    // « Sur l'île », puis l'envoi (ici sans partage : le fichier du modèle téléchargé, le message copié)
    await tape('#sjile', 400);
    verifie('« Sur l’île » : la création posée sur le bout d’île', await ev(() => window.VIS.studio.SM.ile && window.VIS.studio.SM.ile3d.visible));
    await capture('jeu-ile');
    await tape('#sjile', 300);
    await tape('#sjessai', 300);
    verifie('« Essai en direct » : la demande à Claude, déjà écrite', (await p.locator('#stfeuille textarea').inputValue()) === 'Lance un essai dans le Direct.' && !(await p.locator('#stenvoi').isDisabled()));
    await tape('#stfeuille .stfent button', 200);
    await tape('#sjfini', 400);
    verifie('« Test fini » : la carte passe à Final, avec la même liste de vérifications qu’avant', (await ev(() => window.VIS.studio.carte('SJEU01').etape === 6 && document.querySelectorAll('#sjverifs .sjverif').length === 6)) && !(await vu('#sjessai')));
    m = await mesures('#stetape');
    verifie('Final : 44 px partout, rien qui dépasse', !m.petits.length && !m.dehors.length && !m.large, JSON.stringify(m));
    await tape('#sjenvoyer', 300);
    verifie('« Envoyer au jeu » : la feuille dit qui décide', /Grand Dieu tout-puissant le décide/.test(await p.locator('#stfeuille').textContent()));
    const [dl] = await Promise.all([p.waitForEvent('download', { timeout: 10000 }).catch(() => null), tape('#sjenvoi', 600)]);
    const je3 = await ev(() => { const S = window.VIS.studio, c = S.carte('SJEU01'), t = S.messageJeu(c); return { envoye: !!c.envoye, dit: !!document.querySelector('#sjenvoye'), msg: t.includes('SJEU01') && t.includes('« Essai porche »') && t.includes('étape 6 sur 6 : Final') && t.includes('studio-essai-porche.js') && t.includes('– Collisions : 8 cercles') && t.includes('Grand Dieu tout-puissant') && t.includes('dessin/modeles/lobby/') }; });
    verifie('envoyé : le fichier du modèle, le message (vérifications, collisions, qui décide), la carte le dit', !!dl && dl.suggestedFilename() === 'studio-essai-porche.js' && je3.envoye && je3.dit && je3.msg, JSON.stringify([dl && dl.suggestedFilename(), je3]));
    await ev(() => { const S = window.VIS.studio, d = S.lire(); d.cartes = d.cartes.filter(c => c.id !== 'SJEU01'); S.etape('SCONC1', 1); });
    // ---- l'étape 5 du chantier : le Concept (trois feuilles guides, dessinées dans Planche, liées à la création)
    await ev(() => window.VIS.studio.etape('SCONC1', 1));
    await p.waitForTimeout(500);
    const con0 = await ev(() => [...document.querySelectorAll('#stconcept .stfeuillec')].map(x => x.dataset.v + ':' + x.querySelector('.stftx span').textContent + ':' + x.querySelectorAll('img').length).join());
    verifie('Concept : trois feuilles (face, profil, dos) à dessiner, et les notes', con0 === 'face:Dessiner:0,profil:Dessiner:0,dos:Dessiner:0' && (await vu('#stetape textarea')), con0);
    m = await mesures('#stetape');
    verifie('concept : 44 px partout, rien qui dépasse', !m.petits.length && !m.dehors.length && !m.large, JSON.stringify(m));
    await capture('concept-vide');
    await tape('#stconcept [data-v=face]');
    await p.waitForURL(/planche\.html/);
    await p.waitForFunction(() => window.PLANCHE && window.PLANCHE.pret && window.PLANCHE.etat().vue === 'editeur', null, { timeout: 20000 });
    await p.waitForTimeout(1200);
    const pd = await ev(() => window.PLANCHE.etat().dessin);
    verifie('« Face » ouvre Planche : un dessin « Concept · Pont de corde · Face » sur sa feuille guide (calque de référence), prêt sur Calque 1',
      pd && pd.titre === 'Concept · Pont de corde · Face' && pd.W === 1500 && pd.H === 2000 && pd.dossier === 'Pont de corde' && pd.calques.length === 2 && pd.calques[0].ref && pd.calques[0].remplis > 1000 && pd.calques[1].actif && !pd.calques[1].remplis, JSON.stringify(pd));
    {
      const vp = p.viewportSize();
      await p.mouse.move(vp.width * 0.42, vp.height * 0.45);
      await p.mouse.down();
      for (let i = 1; i <= 12; i++) await p.mouse.move(vp.width * 0.42 - i * 2, vp.height * 0.45 + i * 7);
      await p.mouse.up();
      await p.waitForTimeout(400);
    }
    await capture('concept-planche');
    const trait = await ev(() => window.PLANCHE.etat().dessin.calques[1].remplis);
    verifie('un trait se pose sur Calque 1 (pas sur la feuille guide)', trait > 500, String(trait));
    await tape('#bBack', 800); // (la fenêtre « Quitter ce dessin ? » finit d'arriver)
    await p.getByText('Enregistrer et quitter').tap();
    await p.waitForFunction(() => window.PLANCHE.etat().vue !== 'editeur', null, { timeout: 10000 }).catch(() => {});
    await p.waitForTimeout(600);
    await p.goto(base + 'index.html#studio');
    await pret();
    await ev(() => window.VIS.studio.etape('SCONC1', 1));
    await p.waitForFunction(() => document.querySelector('#stconcept [data-v=face] img'), null, { timeout: 10000 }).catch(() => {});
    await p.waitForTimeout(300);
    const con1 = await ev(async () => {
      const S = window.VIS.studio, c = S.carte('SCONC1'), F = await S.fichiersConcept(c);
      return [...document.querySelectorAll('#stconcept .stfeuillec')].map(x => x.dataset.v + ':' + x.querySelector('.stftx span').textContent + ':' + x.querySelectorAll('img').length).join() + ' | ' + F.map(f => f.name + (f.size > 2000 ? '' : ' (vide)')).join();
    });
    verifie('de retour au Studio : la feuille Face montre le dessin (« Continuer »), et il partira avec la demande à Claude', con1 === 'face:Continuer:1,profil:Dessiner:0,dos:Dessiner:0 | studio-SCONC1-concept-face.png', con1);
    await capture('concept');
    await tape('#stconcept [data-v=face]');
    await p.waitForURL(/planche\.html/);
    await p.waitForFunction(() => window.PLANCHE && window.PLANCHE.pret && window.PLANCHE.etat().vue === 'editeur', null, { timeout: 20000 });
    await p.waitForTimeout(800);
    const pd2 = await ev(() => window.PLANCHE.etat().dessin);
    verifie('« Continuer » rouvre le même dessin, avec son trait', pd2 && pd2.id === pd.id && pd2.calques[1].remplis > 500, JSON.stringify(pd2));
    verifie('aucune erreur', !errs.length, errs.slice(0, 3).join(' | '));
    await ctx.close();
  }
  await b.close();
  srv.close();
};
