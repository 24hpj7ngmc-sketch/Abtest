// Les tests de l'appli « Centre de contrôle » : timeout 115 node centre/test.js (des chantiers d'essai, sans réseau, couché et debout ensemble).
const http = require('http'),
  fs = require('fs'),
  path = require('path'),
  zlib = require('zlib'),
  { execSync } = require('child_process');
module.paths.push(execSync('npm root -g').toString().trim());
const { chromium, devices } = require('playwright');
let ok = 0,
  rates = 0;
const t0 = Date.now(),
  lot = (n, G) => ({ n, d: zlib.gzipSync(JSON.stringify(G)).toString('base64') }),
  ici = () => new Date().toISOString(),
  GIF = c => 'data:image/gif;base64,R0lGODlhAQABAIAA' + c + 'AAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
async function essai(nav, url, appareil, onglets) {
  const dit = (n, v, d) => (v ? ok++ : (rates++, console.log('RATÉ ' + appareil + ' : ' + n, d === undefined ? '' : JSON.stringify(d)))),
    c = await nav.newContext({ ...devices[appareil], deviceScaleFactor: 1 }),
    p = await c.newPage(),
    erreurs = [],
    dehors = [],
    attend = async (n, f, x, ms = 9000) => dit(n, await p.waitForFunction(f, x, { timeout: ms, polling: 60 }).then(() => true, () => false)),
    base = Date.now() - 5000,
    F = ['a', 'b', 'c'].map((s, i) => ({ session: s, titre: 'Chantier ' + s, ou: s === 'c' ? 'atelier' : 'centre', qui: 'Claude', etat: ['pense', 'attend', 'enligne'][i], pense: ['', 'Je publie ?', ''][i], n: 1, heure: new Date(base - i * 1000).toISOString() })).concat({ session: 'moi', titre: 'Centre de contrôle', qui: 'Claude', etat: 'enligne', pense: '', n: 0, heure: new Date(base - 9000).toISOString() }),
    L = { moi: [], a: [lot(1, [{ t: ici(), no: 'Je commence la page.', a: { m: '', x: 'const debut = 1;', n: 1, s: 'page.js', d: 'jeux/ile/src' }, o: [] }])], b: [lot(1, [{ t: '2026-01-01T00:00:00Z', a: { m: '', x: 'deja ecrit', n: 1, s: 'b.js' }, o: [{ o: 'img', src: GIF('A') }] }])], c: [lot(1, [{ t: '2026-01-01T00:00:00Z', no: 'Fini.', a: { m: '', x: 'c', n: 1, s: 'c.js' }, o: [] }])] };
  p.setDefaultTimeout(8000);
  p.on('pageerror', e => erreurs.push(e.message));
  p.on('request', r => !/\/centre\/|essai\/|^data:|^blob:/.test(r.url()) && dehors.push(r.url()));
  await p.addInitScript(() => {
    // toutes les branches affichées, sauf quand un essai choisit (6-arbre.js, gardees)
    try { if (!localStorage.getItem('centre.branches')) localStorage.setItem('centre.branches', JSON.stringify(['p:0', 'p:1', 'p:2', 'p:3', 'p:4', 'p:5'])); } catch (e) {}
    window.DITS = [];
    const s = { speak: u => (DITS.push(u.text), u.onstart && u.onstart(), setTimeout(() => u.onend && u.onend(), 200)), cancel() {}, getVoices: () => [], pending: false };
    Object.defineProperty(window, 'speechSynthesis', { value: s });
  });
  let coupe = false;
  await c.route('**/essai/**', r => {
    if (coupe) return setTimeout(() => r.abort().catch(() => {}), 9000);
    const u = r.request().url().split('?')[0].split('/essai/')[1],
      m = /^(\w+)\/(\d+)\.json$/.exec(u),
      j = u === 'memoire.json' ? { heure: ici(), d: JSON.stringify([{ titre: 'Historique', etat: 'fini', faits: ['Le toit est peint', 'La porte est posée', 'Le jardin est semé', 'Le puits est creusé'].map((t, i) => ({ t, c: i ? 'Chantier a' : 'Projet rangé', h: new Date(Date.now() - i * 864e5).toISOString() })) }, { titre: 'Fiche de A', chantier: 'Chantier a', etat: 'fini', ou: 'La porte est peinte.', suite: 'Peindre le toit.', refuse: ['Le vert.'], maj: ici() }, { titre: 'Projet rangé', etat: 'attend', ou: 'Prêt.', maj: ici() }]) } : u === 'fiche.json' ? [...F].sort((a, b) => (a.heure < b.heure ? 1 : -1))[0] : u === 'fiches.json' ? F.map(f => f.session) : /^fiches\//.test(u) ? F.find(f => u === 'fiches/' + f.session + '.json') : m && L[m[1]][m[2] - 1];
    return j ? r.fulfill({ json: j }) : r.fulfill({ status: 404 });
  });
  await p.goto(url, { waitUntil: 'commit' });
  await attend('pas reliée : elle demande le lien', () => document.querySelector('#direlier') && document.querySelector('#direlier').offsetHeight > 40);
  await p.goto('about:blank');
  await p.goto(url + '#direct=dossier:/essai', { waitUntil: 'commit' });
  await attend('trois chantiers, un panneau chacun', () => document.querySelectorAll('.diccarte').length === 3);
  // les onglets, dans une fenêtre à part, en même temps que le reste
  if (onglets === 2) {
    await lArbre(p, { dit, attend, F, l: appareil.includes('landscape'), vw: p.viewportSize() });
    dit('aucune erreur dans l’arbre', !erreurs.length, erreurs);
    return c.close();
  }
  if (onglets) {
    await lesOnglets(p, { dit, attend, F, L, l: appareil.includes('landscape'), vw: p.viewportSize() });
    dit('aucune erreur dans les onglets', !erreurs.length, erreurs);
    return c.close();
  }
  await p.waitForTimeout(700);
  const lieu = await p.evaluate(() => [...document.querySelectorAll('.diccarte')].map(e => ((r = e.getBoundingClientRect()) => [e.querySelector('.diccn b').textContent, r.left, r.right, r.top, r.bottom])()));
  const l = appareil.includes('landscape'),
    vw = p.viewportSize();
  dit('à gauche et à droite, le milieu libre', lieu.every(r => r[2] < vw.width * (l ? 0.36 : 0.36) || r[1] > vw.width * 0.64) && lieu.some(r => r[1] > vw.width / 2) && lieu.some(r => r[2] < vw.width / 2), lieu);
  dit('tous entiers à l’écran, sans se toucher', lieu.every(r => r[3] >= 0 && r[4] <= vw.height) && lieu.every((r, i) => lieu.every((s, j) => i === j || r[2] <= s[1] || s[2] <= r[1] || r[4] <= s[3] || s[4] <= r[3])), lieu);
  dit('rien de l’Atelier n’est chargé', !dehors.length, dehors);
  dit('elle garde le code dans son adresse', await p.evaluate(() => location.hash === '#direct=dossier:/essai' && document.title === 'Centre de contrôle' && !document.querySelector('link[rel=manifest]')));
  await attend('celui qui attend le dit', () => /T’attend/.test(document.querySelector('[data-etat=attend]').textContent) && /1 t’attend/.test(document.querySelector('.diccht').textContent));
  const vive = async () => (await p.screenshot({ clip: { x: vw.width / 2 - 40, y: vw.height / 2, width: 80, height: 80 } })).toString('base64'),
    v1 = await vive();
  await p.waitForTimeout(200);
  dit('la sphère vit', v1 !== (await vive()));
  // le cerveau : un fichier lu devient une bulle et son nom s'affiche ; l'arbre s'ouvre au toucher (lArbre) ; un panneau se rétrécit et reste ainsi
  F[0].lus = JSON.stringify([[ici(), 'carte.js']]);
  F[0].heure = ici();
  await attend('ce que Claude lit se voit, par son nom', () => [...document.querySelectorAll('.bulnom.vu')].some(e => e.textContent === 'lit carte.js'), null, 12000);
  const ou = [vw.width / 2, vw.height / 2];
  // se promener : deux doigts zooment, les noms des dossiers puis des fichiers se lisent, les noms ne clignotent pas, deux doigts déplacent, un doigt fait tourner, « En direct » recadre
  F[0].lus = JSON.stringify([[ici(), 'carte.js', 'jeux/ile/src'], [ici(), 'mer.js', 'jeux/ile/src']]);
  F[0].heure = ici();
  const cdp = await p.context().newCDPSession(p),
    doigts = (type, ...P) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: P.map(([x, y], id) => ({ x, y, id })) }),
    [mx, my] = ou,
    coeur = () => p.evaluate(() => Math.round(document.querySelector('#synapse').getBoundingClientRect().left));
  await doigts('touchStart', [mx, my - 25], [mx, my + 25]);
  for (let i = 1; i < 9; i++) await doigts('touchMove', [mx, my - 25 - i * 4], [mx, my + 25 + i * 4]);
  await doigts('touchEnd');
  dit('deux doigts : on zoome, les panneaux s’effacent', await p.evaluate(() => document.querySelector('#dicmur').classList.contains('pres')));
  // (30/12, « que ça arrête d'afficher tous les noms ») : de près aussi, une bulle ne dit son nom que si un vrai fichier l'atteint
  dit('de près, les bulles gardent leur nom pour elles', await p.evaluate(() => !document.querySelector('.bulnom.fixe.vu')));
  const avantGlisse = await coeur();
  await doigts('touchStart', [mx, my - 30], [mx, my + 30]);
  for (let i = 1; i < 5; i++) await doigts('touchMove', [mx - i * 12, my - 30], [mx - i * 12, my + 30]);
  await p.waitForTimeout(150);
  const apresGlisse = await coeur();
  await doigts('touchEnd');
  dit('deux doigts déplacent', avantGlisse - apresGlisse > 40 && avantGlisse - apresGlisse < 56, [avantGlisse, apresGlisse]);
  // sans y toucher, aucun nom ne s'allume et ne s'éteint sans arrêt
  const change = await p.evaluate(() => new Promise(fini => {
    // la vue finit de glisser : un nom peut arriver ou partir une fois ; clignoter, c'est le même qui revient
    const C = {}, o = new MutationObserver(L => L.forEach(m => /\bvu\b/.test(m.oldValue) !== m.target.classList.contains('vu') && (C[m.target.textContent] = (C[m.target.textContent] || 0) + 1)));
    document.querySelectorAll('.bulnom.fixe').forEach(e => o.observe(e, { attributes: true, attributeOldValue: true, attributeFilter: ['class'] }));
    setTimeout(() => (o.disconnect(), fini(Math.max(0, ...Object.values(C)))), 3000);
  }));
  dit('les noms ne clignotent pas', change < 3, change);
  const ecarts = () => p.evaluate(() => [...document.querySelectorAll('.bulnom:is(.fixe,.arb).vu')].map(e => [e.textContent, e.getBoundingClientRect().left - document.querySelector('#synapse').getBoundingClientRect().left])),
    e0 = await ecarts(),
    c0 = await coeur();
  const haut = [vw.width / 2 - 30, vw.height * 0.36];
  await doigts('touchStart', haut);
  for (let i = 1; i < 9; i++) await doigts('touchMove', [haut[0] + i * 9, haut[1]]);
  await p.waitForTimeout(150);
  const e1 = await ecarts();
  dit('un doigt fait tourner', Math.abs((await coeur()) - c0) < 40 && e0.some(a => e1.some(b => a[0] === b[0] && Math.abs(a[1] - b[1]) > 8)), [e0, e1]);
  await doigts('touchEnd');
  await p.locator('#packs button').first().tap();
  await attend('« En direct » recadre', () => !document.querySelector('#dicmur').classList.contains('pres'));
  await p.waitForTimeout(500);
  const pa = p.locator('.diccarte', { hasText: 'Chantier a' }),
    r0 = await pa.boundingBox(),
    coin = await pa.locator('.dicccoin').boundingBox(),
    sg = (await pa.getAttribute('data-cote')) === 'g' ? 1 : -1;
  await p.mouse.move(coin.x + 22, coin.y + 22);
  await p.mouse.down();
  await p.mouse.move(coin.x + 22 - sg * 6, coin.y + 2, { steps: 4 });
  await p.mouse.up();
  const r1 = await pa.boundingBox();
  dit('le coin rétrécit le panneau, et c’est gardé', r1.width < r0.width - 3 && r1.height < r0.height - 20 && (await p.evaluate(() => Object.keys(JSON.parse(localStorage['centre.tailles'])).length === 1)), [r0, r1]);
  // les packs : « Atelier » ne garde que ce qui vient de l'Atelier, « En direct » ramène tout le monde, un pack vide ne se montre pas
  const pack = i => p.locator('#packs button').nth(i),
    titres = () => p.evaluate(() => [...document.querySelectorAll('.diccarte .diccn b')].map(b => b.textContent));
  dit('un bouton par pack rempli', (await pack(4).isVisible()) && !(await pack(2).isVisible()));
  await pack(4).tap();
  dit('l’onglet Atelier : son seul chantier', (await titres()).join() === 'Chantier c', await titres());
  await p.waitForTimeout(700);
  await pack(0).tap();
  dit('« En direct » les ramène tous', (await titres()).length === 3, await titres());
  await p.waitForTimeout(900);
  // le fil des actus (29/12) : replié, presque invisible mais facile à toucher ; déplié, ce qui se fait, ce qui n'est pas validé, ce qui l'est ; une fiche de mémoire se lit
  await p.waitForTimeout(400);
  const fil = () => p.evaluate(() => ((e = document.querySelector('#suivi'), b = e.querySelector('.suiplus'), r = b.getBoundingClientRect(), z = getComputedStyle(b, '::before')) => ({ y: r.top, h: r.height, pale: +getComputedStyle(b).opacity, fond: getComputedStyle(e).backgroundColor, touche: r.height - 2 * parseFloat(z.top), texte: b.textContent, points: b.querySelectorAll('u').length, milieu: r.left + r.width / 2, lignes: e.querySelectorAll('.suiligne').length }))()),
    f0 = await fil();
  dit('le fil : une ligne pâle, sans cadre, facile à toucher', f0.pale < 0.5 && f0.h <= 32 && f0.touche >= 44 && f0.fond === 'rgba(0, 0, 0, 0)' && !f0.lignes && f0.y < vw.height * 0.2 && Math.abs(f0.milieu - vw.width / 2) < 3, f0);
  dit('le fil dit combien tournent et combien attendent', /^1 en cours · 2 à valider$/.test(f0.texte) && f0.points === 3, f0);
  await p.locator('.suiplus').tap();
  const actus = () => p.evaluate(() => [...document.querySelectorAll('.suiliste>*')].map(e => (e.matches('h3') ? '# ' + e.textContent : [...e.querySelectorAll('.suitxt>*,em')].map(x => x.textContent).join(' | ')))),
    A = await actus(),
    entre = (a, b) => A.slice(A.indexOf('# ' + a) + 1, b ? A.indexOf('# ' + b) : undefined);
  dit('déplié : en ce moment', /^Chantier a \| Je commence la page\. \|/.test(entre('En ce moment', 'Pas encore validé').join('/')) && entre('En ce moment', 'Pas encore validé').length === 1, A);
  dit('déplié : pas encore validé', /^Chantier b \| Je publie \? \|/.test(entre('Pas encore validé', 'Validé').join('/')), A);
  dit('déplié : validé, le plus récent en haut', entre('Validé').length === 4 && /^Le toit est peint \| \d+ h \d\d$/.test(entre('Validé')[0]) && entre('Validé')[1] === 'La porte est posée | hier', A);
  if (process.env.PHOTOS) await p.waitForTimeout(500), await p.screenshot({ path: path.join(process.env.PHOTOS, (l ? 'c' : 'd') + '-fil.png') });
  dit('déplié : entier à l’écran, « Replier » compris', await p.evaluate(() => [document.querySelector('#suivi'), document.querySelector('.suiplus')].every(e => ((r = e.getBoundingClientRect()) => r.top >= 0 && r.left >= 0 && r.right <= innerWidth && r.bottom <= innerHeight)())));
  dit('« Centre de contrôle · … » ne se voit plus', await p.evaluate(() => [...document.querySelectorAll('.diccht>*')].every(e => +getComputedStyle(e).opacity === 0)));
  await p.locator('.suiligne', { hasText: 'Le toit est peint' }).tap();
  dit('une fiche se lit', /Projet rangé[\s\S]*Prêt\./.test(await p.locator('#feuille').innerText()));
  await p.locator('.feuretour').tap();
  dit('retour au cerveau, le fil replié', !(await p.locator('#feuille').count()) && !(await fil()).lignes);
  await p.locator('.suiplus').tap();
  await p.locator('.suiplus').tap();
  dit('« Replier » le replie', !(await fil()).lignes);
  // du code et un film arrivent : lettre par lettre, et l'image bouge
  const suite = Array.from({ length: 30 }, (_, i) => 'ligne' + i + ' = ' + i + ';').join('\n');
  L.a.push(lot(2, [{ t: ici(), a: { m: '', x: suite, n: 30, s: 'suite.js' }, o: [] }, { t: ici(), no: 'La page bouge.', o: [{ o: 'img', src: GIF('A'), film: [GIF('A'), GIF('B'), GIF('C'), GIF('D')], pas: 80 }] }]));
  F[0].n = 2;
  F[0].heure = ici();
  const pre = p.locator('.diccarte', { hasText: 'Chantier a' }).locator('pre');
  await attend('le nouveau code arrive', () => [...document.querySelectorAll('.dicck b')].some(b => b.textContent === 'suite.js'));
  const n = [];
  for (let i = 0; i < 6; i++) {
    n.push((await pre.textContent()).length);
    await p.waitForTimeout(120);
  }
  await attend('le panneau dit qu’il écrit', () => /Écrit le code/.test([...document.querySelectorAll('.diccarte')].map(e => e.textContent).join()));
  dit('il s’écrit peu à peu', n[5] > n[0] && n[5] < suite.length && n.every((x, i) => !i || x - n[i - 1] < 60), n);
  dit('à l’accueil, aucun film en mémoire', await p.evaluate(() => ![...document.querySelectorAll('.diccarte img')].some(i => /^blob:/.test(i.src))));
  await p.locator('.diccarte', { hasText: 'Chantier a' }).locator('.diccouvrir').tap();
  await attend('en grand, le film arrive', () => /^blob:/.test(document.querySelector('#dichimg').src));
  const srcs = new Set();
  for (let i = 0; i < 12; i++) {
    srcs.add(await p.locator('#dichimg').getAttribute('src'));
    await p.waitForTimeout(60);
  }
  dit('le film tourne', srcs.size > 2, srcs.size);
  await p.locator('#dictout').tap();
  await p.waitForTimeout(400);
  await attend('puis qu’il réfléchit, et depuis quand', () => /Réfléchit \d+ s/.test([...document.querySelectorAll('.diccarte')].map(e => e.textContent).join()), null, 26000);
  // toucher le bonhomme, juste au-dessus de son nom : son direct
  const nom = await p.locator('#synapse').boundingBox();
  await p.touchscreen.tap(nom.x + nom.width / 2, nom.y + nom.height / 2);
  await attend('toucher le bonhomme ouvre son direct', () => !document.querySelector('#direct').classList.contains('centre') && document.querySelector('#dinom').textContent === 'Synapse');
  await p.waitForTimeout(400);
  await p.locator('#dictout').tap();
  await p.waitForTimeout(700);
  // à côté de lui, tout en bas : le vide ne fait rien ; ni voix, ni micro, ni invitation à toucher
  await p.touchscreen.tap(l ? vw.width - 60 : vw.width / 2, vw.height - 26);
  await p.waitForTimeout(300);
  dit('le vide ne fait rien, plus de voix ni de micro', await p.evaluate(() => document.querySelector('#direct').classList.contains('centre') && !DITS.length && !document.querySelector('#dit, .synoreille') && !/m’entendre/.test(document.body.innerText)));
  // ouvrir en grand, revenir
  await p.locator('.diccarte', { hasText: 'Chantier a' }).locator('.diccouvrir').tap();
  await attend('un panneau s’ouvre en grand, avec son code', () => !document.querySelector('#direct').classList.contains('centre') && document.querySelector('#dinom').textContent === 'Chantier a' && document.querySelector('#dicode').offsetHeight > 40 && /suite\.js/.test(document.querySelector('#dicode').textContent));
  await p.waitForTimeout(400);
  await p.locator('#dictout').tap();
  await attend('« Tout voir » revient', () => document.querySelector('#direct').classList.contains('centre'));
  await p.waitForTimeout(500);
  // resté sur « Revoir », puis rouvert : toujours l'instant présent
  await p.locator('.diccarte', { hasText: 'Chantier a' }).locator('.diccouvrir').tap();
  await p.waitForTimeout(400);
  await p.evaluate(() => ((r = document.querySelector('#dichk')) => ((r.value = 1), r.dispatchEvent(new Event('input'))))());
  dit('« Revoir » recule', await p.evaluate(() => !document.querySelector('#dichdir').classList.contains('on')));
  await p.locator('#dictout').tap();
  await p.waitForTimeout(600);
  await p.locator('.diccarte', { hasText: 'Chantier a' }).locator('.diccouvrir').tap();
  await attend('rouvert : le direct, à la dernière étape, avec son image', () => document.querySelector('#dichdir').classList.contains('on') && +document.querySelector('#dichk').value === 3 && !document.querySelector('#dichimg').hidden && document.querySelector('#diattente').hidden);
  dit('l’image remplit l’écran', await p.evaluate(() => ((i = document.querySelector('#dichimg').getBoundingClientRect()) => i.width >= innerWidth - 1 && i.height >= innerHeight - 1)()));
  await p.touchscreen.tap(l ? 200 : 195, vw.height * 0.55);
  await attend('toucher l’image : elle seule', () => +getComputedStyle(document.querySelector('#dictout')).opacity === 0);
  await p.touchscreen.tap(l ? 200 : 195, vw.height * 0.55);
  await p.locator('#dictout').tap();
  await p.waitForTimeout(600);
  await p.locator('.diccarte', { hasText: 'Chantier c' }).locator('.diccouvrir').tap();
  await attend('sans image encore : elle le dit, pas de fond vide', () => document.querySelector('#diattente').offsetHeight > 0 && document.querySelector('#dicv').hidden);
  await p.locator('#dictout').tap();
  await p.waitForTimeout(600);
  // un panneau reste là où on le lâche, même après un rechargement ; les autres ne bougent pas
  const places = () => p.evaluate(() => [...document.querySelectorAll('.diccarte')].map(e => ((q = e.getBoundingClientRect()) => [q.left, q.top].map(Math.round))())),
    pres = (u, v) => Math.hypot(u[0] - v[0], u[1] - v[1]) < 4,
    P0 = await places(),
    but = [vw.width * 0.4, vw.height * 0.42];
  await p.mouse.move(P0[0][0] + 30, P0[0][1] + 30);
  await p.mouse.down();
  await p.mouse.move(but[0] + 30, but[1] + 30, { steps: 6 });
  await p.mouse.up();
  const P1 = await places();
  dit('un panneau reste là où on le lâche', pres(P1[0], but) && P1.slice(1).every((x, i) => pres(x, P0[i + 1])), [P0, P1, but]);
  await p.waitForTimeout(1300);
  dit('il y reste, et rien ne s’est ouvert', pres((await places())[0], but) && (await p.evaluate(() => document.querySelector('#direct').classList.contains('centre'))));
  // une nouvelle version : elle se recharge seule, une fois, et retrouve ses chantiers
  await c.route('**/version.json*', r => r.fulfill({ json: { v: 'neuve' } }));
  const charges = [];
  p.on('load', () => charges.push(1));
  const retour = () => p.evaluate(() => void document.dispatchEvent(new Event('visibilitychange')));
  await retour();
  await attend('nouvelle version : elle se recharge', () => sessionStorage.getItem('centre.version') === 'neuve' && document.querySelectorAll('.diccarte').length === 3);
  await p.waitForTimeout(1200);
  dit('rechargée : le panneau déplacé est toujours là', (await places()).some(x => pres(x, but)), await places());
  await retour();
  await p.waitForTimeout(700);
  dit('une seule fois', charges.length === 1, charges.length);
  // un nouveau projet apparaît tout seul
  F.push({ session: 'd', titre: 'Tout nouveau', qui: 'Claude', etat: 'encours', pense: '', n: 0, heure: ici() });
  L.d = [];
  await attend('un nouveau chantier apparaît tout seul', () => document.querySelectorAll('.diccarte').length === 4 && /Tout nouveau/.test([...document.querySelectorAll('.diccarte')].map(e => e.textContent).join()));
  // une tâche d'un chantier : sa carte et sa bulle, à la couleur du chantier ; en panne, le petit triangle jaune, qui part tout seul
  F[4].titre = 'Chantier a · Les monstres';
  F[4].panne = 1;
  F[4].heure = ici();
  await attend('une tâche : sa carte, reliée à son chantier (nom et couleur)', () => ((T = [...document.querySelectorAll('.diccarte')], t = T.find(e => e.querySelector('.diccn b').textContent === 'Les monstres'), a = T.find(e => e.querySelector('.diccn b').textContent === 'Chantier a')) => t && a && t.querySelector('.diccn b').dataset.projet === 'Chantier a' && t.style.getPropertyValue('--c') === a.style.getPropertyValue('--c'))());
  await attend('une panne : le triangle jaune sur sa carte seulement', () => ((T = [...document.querySelectorAll('[data-panne] .diccetat')]) => T.length === 1 && T[0].textContent === 'Réparation en cours')());
  F[4].titre = 'Tout nouveau';
  F[4].panne = 0;
  F[4].heure = ici();
  await attend('réparée : le triangle s’en va', () => !document.querySelector('[data-panne]'));
  // deux touchers : l'image seule, sans code ni texte, sans rien ouvrir ni zoomer ; gardé ; deux autres ramènent tout ; un seul ouvre toujours
  const carteA = p.locator('.diccarte', { hasText: 'Chantier a' }).first(),
    deuxFois = async () => {
      const b = await p.evaluate(() => ((r = [...document.querySelectorAll('.diccarte')].find(e => e.querySelector('.diccn b').textContent === 'Chantier a').getBoundingClientRect()) => [r.left + r.width / 2, r.top + r.height / 2])());
      await p.touchscreen.tap(...b);
      await p.waitForTimeout(70);
      await p.touchscreen.tap(...b);
    },
    vuA = () => p.evaluate(() => ((e = [...document.querySelectorAll('.diccarte')].find(e => e.querySelector('.diccn b').textContent === 'Chantier a')) => ({ nue: e.classList.contains('nue'), sans: e.classList.contains('sans'), code: e.querySelector('.dicck').offsetHeight, texte: e.querySelector('.diccn').offsetHeight, phrase: e.querySelector('.diccn p').offsetHeight, image: [...e.querySelectorAll('canvas,img')].filter(x => x.offsetWidth > e.offsetWidth - 6).length, centre: document.querySelector('#direct').matches('.centre'), pres: document.querySelector('#dicmur').matches('.pres'), zoom: visualViewport.scale, garde: localStorage['centre.nues'] }))()),
    v0 = await vuA();
  await deuxFois();
  await p.waitForTimeout(600);
  const v1n = await vuA();
  dit('deux touchers : l’image seule, sans titre, rien ne s’ouvre ni ne zoome', !v0.nue && v1n.nue && !v1n.code && !v1n.texte && (v1n.sans || v1n.image) && v1n.centre && !v1n.pres && v1n.zoom === 1 && /chantier a/i.test(v1n.garde), [v0, v1n]);
  if (process.env.PHOTOS) await p.screenshot({ path: path.join(process.env.PHOTOS, (l ? 'c' : 'd') + '-nue.png') });
  await deuxFois();
  await p.waitForTimeout(600);
  const v2n = await vuA();
  dit('deux autres ramènent le code et les textes', !v2n.nue && v2n.texte > 0 && v2n.code === v0.code && v2n.centre, v2n);
  // un direct ouvert : aucune pastille des autres en haut (29/12, « il faut que ça dégage ») ; « Tout voir » ramène au centre
  await carteA.locator('.diccouvrir').tap();
  await attend('un direct ouvert : pas de pastille des autres, « Tout voir » est là', () => !document.querySelector('#direct').matches('.centre') && document.querySelector('#dinom').textContent === 'Chantier a' && ![...document.querySelectorAll('#direct button')].some(b => b.offsetParent && /^(Synapse|Tout nouveau|Chantier [bc])$/.test(b.textContent.trim()) && b.checkVisibility({ visibilityProperty: true, opacityProperty: true }) && ((r = b.getBoundingClientRect()) => r.top < 160 && document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2) === b)()) && document.querySelector('#dictout').offsetHeight >= 44);
  if (process.env.PHOTOS) await p.waitForTimeout(600), await p.screenshot({ path: path.join(process.env.PHOTOS, (l ? 'c' : 'd') + '-direct.png') });
  await p.locator('#dictout').tap();
  await attend('« Tout voir » ramène au centre', () => document.querySelector('#direct').matches('.centre'));
  await p.waitForTimeout(700);
  // la base ne répond plus du tout : le triangle, puis tout reprend seul
  coupe = true;
  await attend('coupure : le triangle, même quand rien ne répond', () => document.querySelectorAll('.diccarte[data-panne]').length === document.querySelectorAll('.diccarte').length, null, 15000);
  coupe = false;
  F[4].pense = 'Je suis revenu.';
  F[4].heure = ici();
  await attend('le réseau revient : elle reprend seule, sans triangle', () => !document.querySelector('[data-panne]') && /Je suis revenu/.test(document.body.textContent), null, 12000);
  F[4].pense = '';
  // une question avec sa vidéo et ses choix : elle s'ouvre seule, une fois ; répondue, elle s'en va
  L.d.push(lot(1, [0, 1].map(i => ({ t: ici(), o: [{ o: 'vm', id: 'z', i, d: 'AAAA' }] }))), lot(2, [{ t: ici(), o: [{ o: 'img', src: GIF('A') }, { o: 'dem', id: 'z', n: 2, q: 'A ou B ?', choix: [{ titre: 'A · Un', texte: 'Le premier.' }, { titre: 'B · Deux', texte: 'Le second.' }], conseil: 2 }] }]));
  Object.assign(F[4], { etat: 'attend', pense: 'A ou B ?', n: 2, heure: ici() });
  await attend('la question s’ouvre seule, avec sa vidéo et ses choix', () => ((d = document.querySelector('#demande')) => d && d.offsetHeight === innerHeight && /^blob:/.test(d.querySelector('video').src) && d.querySelector('video').poster && d.querySelector('h2').textContent === 'A ou B ?' && d.querySelectorAll('li').length === 2 && /Deux.*conseil.*second/.test(d.querySelectorAll('li')[1].textContent) && /voix/.test(d.textContent))());
  await p.waitForTimeout(300);
  await p.locator('#demande .demtete button').first().tap();
  await p.waitForTimeout(800);
  dit('« Tout voir » la ferme, elle ne revient pas seule', await p.evaluate(() => !document.querySelector('#demande') && document.querySelector('#direct').classList.contains('centre')));
  await p.locator('.diccarte', { hasText: 'Tout nouveau' }).locator('.diccouvrir').tap();
  await attend('toucher son panneau la rouvre', () => document.querySelector('#demande'));
  Object.assign(F[4], { etat: 'pense', pense: '', heure: ici() });
  await attend('répondue, elle s’en va', () => !document.querySelector('#demande'));
  await p.locator('.diccarte', { hasText: 'Chantier b' }).locator('.diccouvrir').tap();
  await attend('une question simple s’ouvre aussi en grand', () => ((d = document.querySelector('#demande')) => d && d.querySelector('h2').textContent === 'Je publie ?' && d.querySelector('img'))());
  await p.locator('#demande .demtete button').last().tap();
  await attend('« Voir le code » ouvre le chantier', () => !document.querySelector('#demande') && document.querySelector('#dinom').textContent === 'Chantier b');
  // le compteur : la somme des conversations du même travail, celle qui est rangée comprise ; jamais inventé
  await p.locator('#dictout').tap();
  F.push({ session: 'z', titre: 'Chantier c', qui: 'Claude', etat: 'enligne', pense: '', n: 0, sec: 3600, range: 1, heure: new Date(Date.now() - 864e5).toISOString() });
  Object.assign(F[2], { sec: 720, heure: ici() });
  await attend('le temps de travail s’additionne, le plus long ressort', () => ((T = [...document.querySelectorAll('.diccarte')]) => T.some(e => /Chantier c/.test(e.textContent) && (e.querySelector('.plus') || e).textContent === '1 h 12') && T.some(e => /Chantier b/.test(e.textContent) && !e.querySelector('.diccduree').textContent))());
  await p.locator('.diccarte', { hasText: 'Chantier c' }).locator('.diccouvrir').tap();
  // validé : la coche et l'heure, sur le panneau et en grand ; elle s'éteint quand le chantier reprend
  await p.locator('#dictout').tap();
  dit('un chantier en ligne est « Validé », avec l’heure et la coche', await p.evaluate(() => ((e = document.querySelector('.diccarte[data-etat=enligne]')) => /Validé (à \d+ h \d\d|le )/.test(e.textContent) && getComputedStyle(e, '::after').backgroundImage.includes('svg') && document.querySelectorAll('.diccarte[data-etat=enligne]').length === 1)()));
  await p.locator('.diccarte', { hasText: 'Chantier c' }).locator('.diccouvrir').tap();
  await attend('en grand aussi', () => document.querySelector('#direct').hasAttribute('data-valide') && /Validé/.test(document.querySelector('#diphrase').textContent) && getComputedStyle(document.querySelector('#dietat')).backgroundImage.includes('svg'));
  dit('sans page connue, pas de bouton « Ouvrir »', !(await p.locator('#diouvrir').isVisible()));
  Object.assign(F[2], { page: 'livraison/index.html', heure: ici() });
  await attend('« Ouvrir » apparaît', () => !document.querySelector('#diouvrir').hidden);
  for (const u of ['https://x.fr/', '../x', 'centre/index.html']) {
    Object.assign(F[2], { page: u, heure: ici() });
    await attend('pas de bouton pour ' + u, () => document.querySelector('#diouvrir').hidden);
    Object.assign(F[2], { page: 'livraison/index.html', heure: ici() });
    await attend('il revient', () => !document.querySelector('#diouvrir').hidden);
  }
  dit('en bas à droite, seulement « Ouvrir »', await p.evaluate(() => document.querySelectorAll('.dioutils button').length === 1));
  await p.locator('#diouvrir').tap();
  await p.waitForURL(/ouvrir\.html/);
  await attend('la vraie page s’ouvre, le centre est quitté, le retour reste visible', () => ((f = document.querySelector('iframe')) => f && f.src.endsWith('/livraison/') && !document.querySelector('canvas') && document.querySelector('a').getBoundingClientRect().height >= 44)());
  await p.locator('a').tap();
  await attend('le retour ramène au centre', () => document.querySelectorAll('.diccarte').length >= 3);
  await p.waitForTimeout(700);
  await p.locator('.diccarte', { hasText: 'Chantier c' }).locator('.diccouvrir').tap();
  Object.assign(F[2], { etat: 'encours', heure: ici() });
  await attend('la coche s’éteint quand il reprend', () => !document.querySelector('#direct').hasAttribute('data-valide'));
  Object.assign(F[2], { etat: 'enligne', heure: ici() });
  // le tri : une nouvelle conversation du même travail reprend son panneau ; un chantier rangé quitte l'écran, son prochain envoi le ramène
  await p.locator('#dictout').tap();
  F.push({ session: 'e', titre: 'chantier C ', qui: 'Claude', etat: 'encours', pense: '', n: 0, heure: ici() });
  L.e = [];
  await attend('le même travail garde un seul panneau', () => ((T = [...document.querySelectorAll('.diccarte')].map(e => e.textContent)) => T.length === 4 && T.some(t => /chantier C/.test(t)) && !T.some(t => /Chantier c/.test(t)))());
  Object.assign(F[4], { range: 1, heure: ici() });
  await p.waitForTimeout(1100);
  F.find(f => f.session === 'e').heure = ici();
  await attend('un chantier rangé quitte l’écran', () => document.querySelectorAll('.diccarte').length === 3 && !/Tout nouveau/.test([...document.querySelectorAll('.diccarte')].map(e => e.textContent).join()));
  delete F[4].range;
  F[4].heure = ici();
  await attend('il revient quand on y retravaille', () => /Tout nouveau/.test([...document.querySelectorAll('.diccarte')].map(e => e.textContent).join()));
  // « En direct » se trie seul : un chantier validé depuis plus de dix minutes n'est plus que dans son pack, et revient s'il reprend
  const e2 = F.find(f => f.session === 'e');
  Object.assign(e2, { titre: 'Atelier C', etat: 'enligne', heure: ici() });
  await attend('tout juste validé : sa coche se voit', () => [...document.querySelectorAll('.diccarte[data-etat=enligne]')].some(e => /Atelier C/.test(e.textContent)));
  const reste = () => p.evaluate(() => [...document.querySelectorAll('.diccarte')].find(e => /Atelier C/.test(e.textContent)).querySelector('.diccreste').textContent),
    r9 = await reste();
  let r8 = '';
  await p.waitForTimeout(2100);
  dit('son compte à rebours descend', /^Sort dans (10:00|9:5\d)$/.test(r9) && /^Sort dans 9:5\d$/.test((r8 = await reste())) && r8 !== r9, [r9, r8]);
  await p.evaluate(() => ((n = Date.now) => (Date.now = () => n() + 11 * 6e4))());
  await attend('dix minutes après, il sort de « En direct »', () => !/Atelier C/.test([...document.querySelectorAll('.diccarte')].map(e => e.textContent).join()));
  // Synapse : toujours là, sans panneau ; le toucher ouvre son direct
  F.find(f => f.session === 'moi').heure = new Date(Date.now() + 1000).toISOString();
  await attend('Synapse est là, au repos, sans panneau', () => /Synapse, (Au repos|Un chantier t’attend)/.test(((e = document.querySelector('#synapse:not([hidden])')) => e && e.getAttribute('aria-label'))()) && !/Synapse|Centre de/.test([...document.querySelectorAll('.diccarte')].map(e => e.textContent).join()));
  const la = await p.locator('#synapse').boundingBox();
  await p.touchscreen.tap(la.x + la.width / 2, la.y + la.height / 2);
  await attend('son nom ouvre son direct', () => !document.querySelector('#direct').classList.contains('centre') && /Synapse/.test(document.querySelector('.ditete').textContent));
  await p.locator('#dictout').tap();
  await pack(4).tap();
  await attend('il est toujours dans son pack', () => /Atelier C/.test([...document.querySelectorAll('.diccarte')].map(e => e.textContent).join()));
  await pack(0).tap();
  dit('aucune erreur', !erreurs.length, erreurs);
  await c.close();
}
async function lArbre(p, { dit, attend, F, l, vw }) {
  // les éclairs (29/12) : rien ne court tant que rien ne travaille ; une lecture en fait partir, qui s'arrêtent ensuite
  const partis = () => p.evaluate(() => +document.querySelector('#sphere').dataset.eclairs || 0);
  await attend('un petit être par projet, à son humeur', () => /Cerveau:\w+/.test(document.querySelector('#sphere').dataset.chefs) && /Autres:attend/.test(document.querySelector('#sphere').dataset.chefs));
  // les lectures déjà là à l'ouverture finissent de passer, puis plus rien ne part pendant 2,5 s
  let e0 = -1,
    calmeDepuis = Date.now();
  for (const t = Date.now(); Date.now() - t < 14000 && Date.now() - calmeDepuis < 2500; await p.waitForTimeout(150)) {
    const n = await partis();
    if (n !== e0) (e0 = n), (calmeDepuis = Date.now());
  }
  dit('au repos, aucun éclair', Date.now() - calmeDepuis >= 2500, e0);
  F[0].lus = JSON.stringify([[ici(), 'carte.js']]);
  F[0].heure = ici();
  // un éclair passe : Synapse, puis le chef, battent la mesure ; ensuite ils se reposent
  await p.evaluate(() => {
    window.MES = { synapse: 0, chef: 0 };
    new MutationObserver(() => ((d = document.querySelector('#sphere').dataset) => ((MES.synapse += d.synapse === 'dirige'), (MES.chef += /Autres:sent/.test(d.chefs))))()).observe(document.querySelector('#sphere'), { attributes: true });
  });
  await attend('un fichier lu : trois éclairs', n => +document.querySelector('#sphere').dataset.eclairs === n + 3, e0, 9000);
  await attend('Synapse et le chef dirigent chaque passage', () => MES.synapse > 0 && MES.chef > 0);
  await attend('le passage fini, Synapse pose sa baguette', () => document.querySelector('#sphere').dataset.synapse !== 'dirige');
  // l'arbre (29/12) : Synapse, les projets, leurs sujets, leurs fichiers ; toucher un étage l'ouvre, toucher un fichier ouvre son direct là où il a été écrit
  const noms = () => p.evaluate(() => [...document.querySelectorAll('.bulnom.arb.vu')].map(e => e.textContent)),
    nomVu = t => attend('dans l’arbre : ' + t, t => [...document.querySelectorAll('.bulnom.arb.vu')].some(e => e.textContent === t), t),
    // le toucher part quand la bulle est arrivée à sa place
    pose = async t => {
      await nomVu(t);
      let b, a, n = 0;
      for (let i = 0; i < 40; i++) {
        a = b;
        b = await p.evaluate(t => ((e = [...document.querySelectorAll('.bulnom.arb.vu')].find(e => e.textContent === t)) => e && ((r = e.getBoundingClientRect()) => [r.left + r.width / 2, r.top + r.height / 2, r.left, r.top, r.right, r.bottom])())(), t);
        // immobile trois fois de suite, sur des images vraiment différentes (ordinateur chargé)
        if (a && b && Math.hypot(a[0] - b[0], a[1] - b[1]) < 2 && ++n > 2) break;
        await p.evaluate(() => new Promise(f => requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(f)))));
        await p.waitForTimeout(60);
      }
      return b;
    },
    toucher = async t => {
      const b = await pose(t);
      if (!b) return;
      await p.touchscreen.tap(b[0], b[1]);
      await p.waitForTimeout(150);
    };
  // les chefs se parlent : une question, puis la vraie réponse (sa question à lui, en ambre), à l'écran, sans rien toucher ni lancer d'éclair
  await attend('un chef en interroge un autre', () => [...document.querySelectorAll('.parole.vu')].some(e => / \?$/.test(e.textContent.replace(/\u00a0/g, ' ')) && !/réponse/.test(e.textContent)), null, 16000);
  await attend('l’autre répond ce qui est vrai', () => [...document.querySelectorAll('.parole.vu')].some(e => e.textContent.replace(/\u00a0/g, ' ') === 'J’attends une réponse : Je publie ?'), null, 16000);
  dit('les paroles sont à l’écran, et ne prennent pas le doigt', await p.evaluate(() => [...document.querySelectorAll('.parole.vu')].every(e => ((r = e.getBoundingClientRect()) => r.left >= 0 && r.top >= 0 && r.right <= innerWidth && r.bottom <= innerHeight && getComputedStyle(e).pointerEvents === 'none')())));
  // réfléchir se voit aussi (30/12, « il y a pas lieu que ça s'arrête ») : sans un seul fichier, la lumière remonte la branche du chantier en cours
  const vag = await p.evaluate(() => +document.querySelector('#sphere').dataset.vagues || 0);
  await attend('il travaille sans toucher de fichier : sa branche vit quand même', v => +document.querySelector('#sphere').dataset.vagues > v + 1, vag, 15000);
  await nomVu('Autres');
  dit('les projets portent le nom des onglets', (await noms()).sort().join() === 'Atelier,Autres,Cerveau', await noms());
  await toucher('Autres');
  if (process.env.PHOTOS) await p.waitForTimeout(1500), await p.screenshot({ path: path.join(process.env.PHOTOS, (l ? 'c' : 'd') + '-autres.png') });
  await attend('une branche ouverte : les chefs se taisent', () => !document.querySelector('.parole.vu'));
  await nomVu('Fiche de A');
  await nomVu('Chantier b');
  await nomVu('Projet rangé');
  dit('une branche ouverte prend la place des panneaux', await p.waitForFunction(() => [...document.querySelectorAll('.diccarte')].every(e => +getComputedStyle(e).opacity < 0.1), null, { timeout: 3000 }).then(() => true, () => false));
  for (const t of ['Fiche de A', 'Chantier b', 'Projet rangé']) await pose(t);
  const ecran = await p.evaluate(() => [...document.querySelectorAll('.bulnom.arb.vu')].map(e => ((r = e.getBoundingClientRect()) => [e.textContent, r.left, r.top, r.right, r.bottom])()));
  dit('les noms sont entiers, à l’écran, l’un à côté de l’autre', ecran.every((a, i) => a[1] >= 0 && a[2] >= 0 && a[3] <= vw.width && a[4] <= vw.height && ecran.every((b, j) => i >= j || a[3] <= b[1] + 2 || b[3] <= a[1] + 2 || a[4] <= b[2] + 2 || b[4] <= a[2] + 2)), ecran);
  await toucher('Projet rangé');
  await toucher('Sa fiche');
  await attend('une fiche seule se lit d’un toucher', () => /Projet rangé[\s\S]*Prêt\./.test((document.querySelector('#feuille') || { innerText: '' }).innerText));
  await p.locator('.feuretour').tap();
  // toucher le vide remonte d'un étage
  await p.evaluate(() => { const c = document.querySelector('#sphere'); for (let y = innerHeight - 6; y > 150; y -= 20) if (document.querySelector('#dicmur').classList.contains('ouvre')) { c.dispatchEvent(new MouseEvent('click', { clientX: 4, clientY: y, bubbles: true })); break; } });
  await toucher('Fiche de A');
  if (process.env.PHOTOS) await p.waitForTimeout(900), await p.screenshot({ path: path.join(process.env.PHOTOS, (l ? 'c' : 'd') + '-arbre.png') });
  // les bulles flottent (30/12) : pendant 4 s, jamais deux noms l'un sur l'autre plus d'un quart de seconde
  const colle = await p.evaluate(() => new Promise(fin => {
    const t0 = performance.now(), D = {};
    let pire = [0];
    const T = setInterval(() => {
      const t = performance.now(), L = [...document.querySelectorAll('.bulnom.arb.vu, .bulnom.fixe.vu')].filter(e => +getComputedStyle(e).opacity > 0.3).map(e => [e.textContent, e.getBoundingClientRect()]), la = new Set();
      L.forEach(([a, r], i) => L.slice(i + 1).forEach(([b, s]) => {
        if (r.right <= s.left + 2 || s.right <= r.left + 2 || r.bottom <= s.top + 2 || s.bottom <= r.top + 2) return;
        const c = a + ' / ' + b;
        la.add(c), (D[c] = D[c] || t), t - D[c] > pire[0] && (pire = [Math.round(t - D[c]), c]);
      }));
      for (const c in D) if (!la.has(c)) delete D[c];
      if (t - t0 > 4000) clearInterval(T), fin(pire);
    }, 50);
  }));
  dit('une branche ouverte : les noms ne se chevauchent pas quand les bulles flottent', colle[0] < 250, colle);
  await toucher('Sa fiche');
  await attend('la fiche d’un chantier aussi', () => /La porte est peinte/.test((document.querySelector('#feuille') || { innerText: '' }).innerText));
  await p.locator('.feuretour').tap();
  await toucher('jeux/ile/src/');
  await toucher('page.js');
  await attend('toucher un fichier ouvre son direct', () => !document.querySelector('#direct').classList.contains('centre') && /Chantier a/.test(document.querySelector('.ditete').textContent));
  await p.locator('#dictout').tap();
  await p.locator('#packs button').first().tap();
  await attend('retoucher « En direct » referme l’arbre', () => !document.querySelector('#dicmur').classList.contains('ouvre') && document.querySelector('#direct').classList.contains('centre'));
  // les branches (30/12) : le bouton les affiche ou les cache, son choix est retenu ; celle qui travaille ou attend reste là, avec l'Atelier qui la porte
  const branche = async t => {
    await p.locator('#branches>button').tap();
    await p.locator('#branches>div button', { hasText: t }).tap();
    await p.locator('#branches>button').tap();
  };
  dit('chaque nom de la liste est assez grand pour le pouce', await p.evaluate(() => [...document.querySelectorAll('#branches>div button')].every(b => b.offsetHeight >= 44) && document.querySelector('#branches>button').offsetHeight >= 40));
  await nomVu('Cerveau');
  await branche('Cerveau');
  await attend('une branche cachée s’en va', () => ![...document.querySelectorAll('.bulnom.arb.vu')].some(e => e.textContent === 'Cerveau'));
  dit('c’est retenu', await p.evaluate(() => !JSON.parse(localStorage.getItem('centre.branches')).includes('p:5')));
  await branche('Autres');
  await p.waitForTimeout(700);
  dit('celle qui attend une réponse reste, avec l’Atelier', (N => N.includes('Autres') && N.includes('Atelier'))(await noms()), await noms());
  dit('au repos, seuls les chefs ont leur nom', await p.evaluate(() => [...document.querySelectorAll('.bulnom.vu:not(.pop)')].every(e => e.classList.contains('projet'))), await p.evaluate(() => [...document.querySelectorAll('.bulnom.vu')].map(e => e.className + ':' + e.textContent)));
  await branche('Cerveau');
  await branche('Autres');
  // le chemin continue (29/12, « il va plus nulle part ») : du sujet au dossier, du dossier au fichier, qui s'ouvre ; toucher le vide remonte
  await toucher('Cerveau');
  // son seul sujet s'ouvre avec lui
  await nomVu('Centre de contrôle');
  await nomVu('src/');
  await toucher('src/');
  await nomVu('js/');
  await toucher('page.html');
  await attend('au bout du chemin, le vrai fichier', () => /<!DOCTYPE html>/.test((document.querySelector('#feuille') || { textContent: '' }).textContent));
  await p.locator('.feuretour').tap();
  await p.locator('#packs button').first().tap();
  await attend('la vue rentre', () => !document.querySelector('#dicmur').classList.contains('ouvre') && !document.querySelector('#dicmur').classList.contains('pres'));
  // dézoomer très loin : tout l'arbre tient, les noms s'effacent, rien ne casse ; puis retour
  const molette = d => p.evaluate(d => document.querySelector('#sphere').dispatchEvent(new WheelEvent('wheel', { deltaY: d, clientX: innerWidth / 2, clientY: innerHeight / 2, bubbles: true, cancelable: true })), d);
  await molette(1400);
  await attend('dézoomé très loin : les panneaux et les noms s’effacent', () => document.querySelector('#dicmur').classList.contains('pres') && !document.querySelector('.bulnom.arb.vu'));
  await p.locator('#packs button').first().tap();
  await nomVu('Autres');
}
async function lesOnglets(p, { dit, attend, F, L, l, vw }) {
  const pack = i => p.locator('#packs button').nth(i),
    titres = () => p.evaluate(() => [...document.querySelectorAll('.diccarte .diccn b')].map(b => b.textContent));
  // les onglets portent le nom des projets (29/12) : chacun ne montre que les siens, la barre se glisse jusqu'au dernier, sa maquette se forme
  for (const [i, t] of ['Appli CD Test', 'EF Test', 'Atelier des sites', 'Synapse, le cerveau général', 'Premier jour sur Mars', 'Atelier et bibliothèque'].entries()) {
    L['o' + i] = [];
    F.push({ session: 'o' + i, titre: t, ou: 'centre', qui: 'Claude', etat: 'pense', pense: '', n: 0, heure: ici() });
  }
  await attend('six onglets, au nom des projets', () => [...document.querySelectorAll('#packs button')].filter(b => !b.hidden).map(b => b.firstChild.textContent).join() === 'En direct,AB Test,CD Test,EF Test,Atelier,Cerveau', null, 14000);
  for (const [i, t] of [[2, 'Appli CD Test'], [3, 'EF Test'], [4, 'Atelier des sites,Atelier et bibliothèque,Chantier c'], [5, 'Synapse,Synapse, le cerveau général']]) {
    await pack(i).tap();
    dit('onglet ' + i + ' : seulement les siens', (await titres()).sort().join() === t, await titres());
    await p.waitForTimeout(process.env.PHOTOS ? 2600 : 500);
    const b = await pack(i).boundingBox();
    dit('onglet ' + i + ' : entier à l’écran', b.x >= 0 && b.x + b.width <= vw.width, b);
    if (process.env.PHOTOS) await p.screenshot({ path: path.join(process.env.PHOTOS, (l ? 'c' : 'd') + i + '.png') });
  }
  // au-delà des six derniers chantiers, un plus ancien s'ouvre quand même
  await pack(4).tap();
  // les panneaux finissent d'entrer : un toucher sur un panneau qui bouge tombe à côté
  await p.waitForTimeout(900);
  await p.locator('.diccarte', { hasText: 'Chantier c' }).locator('.diccouvrir').tap();
  await attend('un chantier plus ancien s’ouvre depuis son onglet', () => !document.querySelector('#direct').classList.contains('centre') && document.querySelector('#dinom').textContent === 'Chantier c');
  await p.locator('#dictout').tap();
  await p.waitForTimeout(400);
  await pack(1).tap();
  dit('l’onglet AB Test ne prend pas l’Atelier des sites', (await titres()).includes('Premier jour sur Mars') && !(await titres()).includes('Atelier des sites'), await titres());
  await pack(0).tap();
  if (process.env.PHOTOS) await p.waitForTimeout(1500), await p.screenshot({ path: path.join(process.env.PHOTOS, (l ? 'c' : 'd') + '0.png') });
}
(async () => {
  const srv = http.createServer((q, r) => {
    const f = path.join(__dirname, '..', q.url.split(/[?#]/)[0].replace(/\/$/, '/index.html'));
    if (!f.startsWith(__dirname + path.sep) || !fs.existsSync(f)) return r.writeHead(404).end();
    r.writeHead(200, { 'content-type': f.endsWith('.png') ? 'image/png' : f.endsWith('.json') ? 'application/json' : 'text/html' });
    fs.createReadStream(f).pipe(r);
  });
  await new Promise(r => srv.listen(0, '127.0.0.1', r));
  const nav = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  // SEUL="iPhone 13" : un seul téléphone ; PARTIE=2 : l'arbre seul (1 : les onglets, 0 : le reste), pour aller plus vite
  await Promise.all((process.env.SEUL ? [process.env.SEUL] : ['iPhone 13 landscape', 'iPhone 13']).flatMap(a => (process.env.PARTIE ? [+process.env.PARTIE] : [0, 1, 2]).map(o => essai(nav, 'http://127.0.0.1:' + srv.address().port + '/centre/', a, o))));
  await nav.close();
  srv.close();
  console.log('Centre : ' + ok + ' OK, ' + rates + ' ratés, ' + ((Date.now() - t0) / 1000).toFixed(1) + ' s');
  process.exit(rates ? 1 : 0);
})();
