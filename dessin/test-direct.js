// Le Direct seul, en quelques secondes : node dessin/test-direct.js (après python3 dessin/fabriquer.py ; sans réseau ni Firebase, sur un petit chantier d'essai).
// Un iPhone 13 debout et un couché, en même temps : ce qui est déjà fait, une retouche qui arrive (note, code, pièce), le plein écran, « Revoir ».
// Ne vérifie pas : le vrai Firebase, l'envoi (direct_blender.py, direct_guetteur.py), la fluidité, le reste de l'Atelier (node dessin/test.js).
const http = require('http'),
  fs = require('fs'),
  path = require('path'),
  os = require('os'),
  zlib = require('zlib'),
  { execFileSync } = require('child_process'),
  { chromium, devices } = require('playwright');
const RACINE = path.join(__dirname, '..'),
  TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.webmanifest': 'application/json' },
  NOTE = 'Je refais le socle, plus large, pour qu’on y monte à pied. '.repeat(6).trim();
let ok = 0,
  rates = 0;
const t0 = Date.now(),
  verifie = (nom, vrai, vu) => (vrai ? ok++ : (rates++, console.log('RATÉ', nom, vu === undefined ? '' : JSON.stringify(vu))));

// le chantier d'essai : les vraies pièces du Hall des héros, puis une retouche de la première
// (avec une part qui bouge et deux scènes, ajoutées dans un fichier à part)
const MODELE = path.join(os.tmpdir(), 'essai-direct-' + process.pid + '.js');
fs.writeFileSync(MODELE, `MODELS['essai'] = ctx => {
  const r = MODELS['cel.hall'](ctx), b = K.make(1);
  b.add(K.box(6, 2, 2), { at: [15, 8, 0], c: 0xd9503f });
  r.parts.push({ name: 'bras', b, parent: 'body', pivot: [12, 8, 0], anim: [{ k: 'pos', axis: 'y', amp: 0.1, sp: 2 }] });
  r.scenes = [{ nom: 'Il salue', duree: 4, pose: t => ({ bras: { r: [0, 0, Math.sin(t * Math.PI / 2)] } }) }, { nom: 'Il dort', duree: 6, pose: () => ({ bras: { r: [0, 0, -1], a: 0 } }) }];
  return r;
};`);
const sorties = JSON.parse(execFileSync('node', [path.join(__dirname, 'direct_modele.js'), MODELE, 'essai', '1'], { maxBuffer: 1 << 28 }));
fs.unlinkSync(MODELE);
const pieces = sorties,
  groupe = (p, k, plus) => ({ t: new Date().toISOString(), ph: p.nom, o: p.ops.map((o, i) => ({ o: '+', ...o, id: 'm' + k + '.' + i })), ...plus }),
  lot = L => ({ d: zlib.gzipSync(JSON.stringify(L)).toString('base64') }),
  avant = lot(pieces.map((p, k) => ({ ...groupe(p, k), no: 'Je pose ' + p.nom + ', à sa place.', t: new Date(Date.now() - 6e5).toISOString() })));

async function essai(nav, url, appareil) {
  const c = await nav.newContext({ ...devices[appareil], deviceScaleFactor: 1, serviceWorkers: 'block' }),
    p = await c.newPage(),
    dit = (n, v, vu) => verifie(appareil + ' : ' + n, v, vu),
    attend = async (n, f, ms = 8000, x = null) => dit(n, await p.waitForFunction(f, x, { timeout: ms, polling: 50 }).then(() => true, () => false)),
    clic = s => p.evaluate(s => document.querySelector(s).click(), s);
  let lots = 1,
    autres = [],
    apres = null;
  p.on('pageerror', e => dit('aucune erreur', false, e.message));
  await p.route('**/essai-direct/**', r => {
    const u = new URL(r.request().url()).pathname,
      autre = autres.find(x => u.endsWith('fiches/' + x.session + '.json')),
      j = u.endsWith('fiches.json') ? autres.map(x => x.session) : autre ? autre : u.endsWith('s0/1.json') ? { n: 1, ...lot([{ t: new Date().toISOString(), a: { m: '', x: "fetch('x')", n: 1, s: 'appli.js' }, o: [] }, { t: new Date().toISOString(), o: [{ o: 'img', src: 'data:image/gif;base64,R0lGODlhAQABAAAAACw=' }] }]) } : u.endsWith('fiche.json') ? { session: 's1', titre: 'Essai', qui: 'Essai', etat: 'pense', pense: '', n: lots, heure: new Date().toISOString() } : u.endsWith('/1.json') ? { n: 1, ...avant } : { n: 2, ...apres };
    return r.fulfill({ json: j });
  });
  // comme sur iPhone : pas de vrai plein écran du navigateur
  await p.addInitScript(() => {
    Element.prototype.requestFullscreen = undefined;
    // « avance » : on saute l'attente des animations
    const n = performance.now.bind(performance);
    window.avance = 0;
    performance.now = () => n() + window.avance;
  });
  await p.goto(url + '#direct=dossier:essai-direct', { waitUntil: 'commit' });
  await attend('ce qui est déjà fait est là', () => window.CHANTIER && CHANTIER.CH.G.length > 0 && CHANTIER.CH.tris > 100, 20000);
  await clic('#diplein');
  dit('sans code encore, la fenêtre est là', await p.evaluate(() => document.querySelector('#dicode').offsetHeight > 60 && /s’écriront ici/.test(document.querySelector('#dicode pre').textContent)));
  if (process.env.PHOTO) await p.screenshot({ path: process.env.PHOTO + 'vide' + (appareil.includes('land') ? 1 : 0) + '.png' });
  // une retouche arrive : la note et le code tout de suite, la pièce ensuite
  apres = lot([{ t: new Date().toISOString(), no: NOTE, o: [] }, { t: new Date().toISOString(), a: { s: 'essai.js', m: 'const a = 1;', x: 'const a = 2;\nconst b = 3;', n: 2 }, o: [] }, groupe(pieces[1], 1, { ph: 'Je reprends : ' + pieces[1].nom }), groupe(pieces.at(-1), pieces.length - 1)]);
  lots = 2;
  await attend('le mouvement qui vient d’être écrit se joue', () => document.querySelector('#discene').textContent === 'Il dort');
  await attend('la note s’écrit petit à petit', () => document.querySelector('#dinote').classList.contains('ecrit') && document.querySelector('#dinote span').textContent.length > 5);
  await attend('le code en cours', () => /const b = 3/.test(document.querySelector('#dicode ins')?.textContent));
  await p.evaluate(() => (window.avance += 6000));
  await attend('la note finit de s’écrire', () => !document.querySelector('#dinote').classList.contains('ecrit') && !document.querySelector('#dinote i').textContent);
  await attend('la pièce est posée', () => CHANTIER.CH.kVu === CHANTIER.CH.G.length && !CHANTIER.CH.anim.length && !!CHANTIER.CH.libre);
  const m = await p.evaluate(() => {
    const r = s => document.querySelector(s).getBoundingClientRect(),
      R = s => ((q = r(s)) => ({ g: q.left, h: q.top, d: q.right, b: q.bottom }))(),
      n = document.querySelector('#dinote'),
      l = CHANTIER.CH.libre;
    return { W: innerWidth, H: innerHeight, phrase: R('#diphrase'), quand: R('#diquand'), note: R('#dinote'), code: R('#dicode'), outils: R('#direct .dioutils'), lignes: Math.round(n.clientHeight / parseFloat(getComputedStyle(n).lineHeight)), libre: { g: l.x - l.w / 2, h: l.y - l.h / 2, d: l.x + l.w / 2, b: l.y + l.h / 2 } };
  });
  const croise = (a, b) => a.g < b.d - 1 && b.g < a.d - 1 && a.h < b.b - 1 && b.h < a.b - 1;
  dit('trois lignes au plus', m.lignes >= 1 && m.lignes <= 3, m.lignes);
  dit('le temps à droite de la phrase', m.quand.g >= m.phrase.d && Math.abs(m.quand.b - m.phrase.b) < 8, [m.phrase, m.quand]);
  const [enHaut, enBas] = m.W > m.H ? [m.note, m.code] : [m.code, m.note];
  dit('debout le code en haut, couché le texte ; les boutons libres', enHaut.b <= enBas.h && m.phrase.b <= m.code.h && !croise(enBas, m.outils), m);
  dit('la 3D a sa place', !croise(m.libre, m.code) && !croise(m.libre, m.note) && m.libre.b - m.libre.h > 200 && m.libre.d - m.libre.g > 300, m.libre);
  dit('rien ne dépasse', [m.note, m.code, m.outils].every(x => x.g >= 0 && x.d <= m.W && x.b <= m.H), m);
  // les mouvements : la part bouge autour de son pivot, le bouton garde une scène, puis les enchaîne de nouveau
  const bras = () => p.evaluate(() => (CHANTIER.bouger(performance.now() / 1000), (({ g: { rotation: r, position: o } }) => [r.x, r.y, r.z, o.x, o.y, o.z])(CHANTIER.CH.parts.get('bras')))),
    b1 = await bras();
  await p.evaluate(() => (window.avance += 700));
  const b2 = await bras();
  dit('la part bouge', b1.some((x, i) => Math.abs(x - b2[i]) > 0.01) && Math.abs(b1[3] - 12) < 0.01 && Math.abs(b1[4] - 8) < 0.2, [b1, b2]);
  const nomScene = () => p.evaluate(() => document.querySelector('#discene').textContent + document.querySelector('#discene').classList.contains('on'));
  await clic('#discene');
  await clic('#discene');
  await p.evaluate(() => (window.avance += 1000));
  const b3 = await bras();
  dit('le bouton garde une scène', (await nomScene()) === 'Il dorttrue' && Math.abs(b3[2] + 1) < 0.001 && b3[4] === 8, [await nomScene(), b3]);
  await clic('#discene');
  await p.evaluate(() => (window.avance += 6500));
  await bras();
  dit('puis elles s’enchaînent', (await nomScene()) === 'Il saluefalse', await nomScene());
  dit('le bouton des mouvements a sa place', await p.evaluate(() => ((a, b) => a.width > 60 && a.left >= 0 && a.right <= b.left)(document.querySelector('#discene').getBoundingClientRect(), document.querySelector('#direct .dioutils').getBoundingClientRect())));
  dit('le code reste quand rien ne s’écrit', await p.evaluate(() => /const b = 3/.test(document.querySelector('#dicode').textContent) && document.querySelector('#dicode').offsetHeight > 60));
  // les bulles : on les déplace, leur coin change leur taille, elles restent dans l'écran, la 3D va où il y a de la place
  const couche = m.W > m.H,
    mes = () => p.evaluate(() => {
      const R = s => ((q = document.querySelector(s).getBoundingClientRect()) => ({ g: q.left, h: q.top, d: q.right, b: q.bottom, w: q.width, t: q.height }))();
      return { note: R('#dinote'), code: R('#dicode'), garde: JSON.parse(localStorage.getItem('atelier.direct.bulles')), passe: document.querySelector('.dipasse').offsetHeight };
    }),
    // de : le point touché, depuis le coin haut gauche (ou bas droit si négatif)
    glisse = async (s, de, dx, dy) => {
      const q = await p.evaluate(([s, de]) => ((r = document.querySelector(s).getBoundingClientRect()) => [de < 0 ? r.right + de : r.left + de, de < 0 ? r.bottom + de : r.top + de])(), [s, de]);
      await p.mouse.move(...q);
      await p.mouse.down();
      await p.mouse.move(q[0] + dx, q[1] + dy, { steps: 4 });
      await p.mouse.up();
      return mes();
    },
    pres = (x, y) => Math.abs(x - y) < 2,
    a = await mes(),
    [dx, dy] = couche ? [-300, 90] : [0, -150],
    n1 = await glisse('#dinote', 20, dx, dy);
  dit('la bulle du texte suit le doigt', pres(n1.note.g, a.note.g + dx) && pres(n1.note.h, a.note.h + dy) && pres(n1.note.w, a.note.w) && pres(n1.code.g, a.code.g), [a, n1]);
  const n2 = await glisse('#dicoinnote', 15, -100, 45);
  dit('son coin change sa taille, de ligne en ligne', pres(n2.note.w, n1.note.w - 100) && pres(n2.note.t, n1.note.t + (couche ? 48 : 42)) && pres(n2.note.g, n1.note.g), [n1, n2]);
  dit('plus grande, elle montre les notes d’avant', n2.passe > 0);
  dit('la fin du texte se voit', await p.evaluate(() => ((n = document.querySelector('#dinote').getBoundingClientRect(), r = document.querySelector('#dinote i').getBoundingClientRect()) => r.top > n.top && r.top < n.bottom - 15)()));
  const c1 = await glisse('#dicode', 20, -20, couche ? -30 : 30),
    c2 = await glisse('#dicoincode', 15, -60, -40);
  dit('la bulle du code se déplace et change de taille', pres(c1.code.h, a.code.h + (couche ? -30 : 30)) && pres(c2.code.w, c1.code.w - 60) && pres(c2.code.t, c1.code.t - 40), [a, c1, c2]);
  await p.evaluate(() => (window.avance += 6000));
  await attend('la 3D va dans la place libre', () => {
    const l = CHANTIER.CH.libre,
      hors = s => ((r = document.querySelector(s).getBoundingClientRect()) => l.x + l.w / 2 <= r.left + 1 || l.x - l.w / 2 >= r.right - 1 || l.y + l.h / 2 <= r.top + 1 || l.y - l.h / 2 >= r.bottom - 1)();
    return l && hors('#dicode') && hors('#dinote');
  });
  if (process.env.PHOTO) await p.waitForTimeout(2500), await p.screenshot({ path: process.env.PHOTO + (couche ? 1 : 0) + '.png' });
  const loin = await glisse('#dinote', 20, 2000, 2000);
  dit('elle reste dans l’écran', loin.note.d <= m.W && loin.note.b <= m.H && loin.garde[couche ? 'c' : 'd'].note.x === loin.note.g, loin);
  dit('les boutons restent touchables', await p.evaluate(() => ((r = document.querySelector('#diplein').getBoundingClientRect()) => !!document.elementFromPoint(r.left + 22, r.top + 22).closest('#diplein'))()));
  // tourner le téléphone : chaque sens a ses places
  await p.setViewportSize({ width: m.H, height: m.W });
  await attend('tourné, les places de départ', () => (document.querySelector('#dicode').getBoundingClientRect().top < document.querySelector('#dinote').getBoundingClientRect().top) === innerHeight > innerWidth);
  await p.setViewportSize({ width: m.W, height: m.H });
  await attend('redressé, celles qu’on a choisies', x => document.querySelector('#dinote').getBoundingClientRect().left === JSON.parse(localStorage.getItem('atelier.direct.bulles'))[innerWidth > innerHeight ? 'c' : 'd'].note.x);
  // se déplacer (26/12) : un doigt perdu par l'iPhone ne compte plus, deux doigts déplacent sans zoomer, une grande scène se parcourt au sol
  const g = await p.evaluate(() => {
    const c = document.querySelector('#dicv'),
      v = CHANTIER.DI.vue,
      garde = { ...v },
      ev = (t, id, x, y) => c.dispatchEvent(new PointerEvent(t, { pointerId: id, isPrimary: id % 2 === 1, clientX: x, clientY: y, pointerType: 'touch' })),
      geste = (...L) => {
        const a = { ...v };
        L.forEach(([x, y], n) => ev('pointerdown', 51 + n, x, y));
        for (let i = 1; i < 6; i++) L.forEach(([x, y, dx, dy], n) => ev('pointermove', 51 + n, x + (dx * i) / 5, y + (dy * i) / 5));
        L.forEach((_, n) => ev('pointerup', 51 + n, 0, 0));
        return { az: v.az - a.az, d: v.d / a.d, x: Math.hypot(v.tx - a.tx, v.tz - a.tz), y: v.ty - a.ty };
      };
    ev('pointerdown', 40, 90, 90);
    const o = { perdu: geste([150, 200, 60, 0]), deux: geste([150, 200, 40, 30], [220, 200, 44, 30]), pince: geste([150, 200, -40, 0], [220, 200, 40, 0]) };
    Object.assign(v, garde);
    return o;
  });
  dit('un doigt tourne, même après un doigt perdu', Math.abs(g.perdu.az) > 10 && g.perdu.d === 1, g);
  dit('deux doigts déplacent sans zoomer, et zooment en s’écartant', g.deux.d === 1 && Math.abs(g.deux.y) + g.deux.x > 0.01 && g.pince.d < 0.6, g);
  // une grande scène se parcourt comme une carte (12-direct3-carte.js) : glisser, toucher, pincer, les bords, « Centrer »
  const k = await p.evaluate(() => {
    const C = CHANTIER,
      v = C.DI.vue,
      c = document.querySelector('#dicv'),
      q = c.getBoundingClientRect(),
      X = q.left + q.width / 2,
      Y = q.top + q.height / 2,
      garde = [{ ...v }, C.CH.boite, C.CH.sol],
      ev = (t, id, x, y) => c.dispatchEvent(new PointerEvent(t, { pointerId: id, isPrimary: id === 61, clientX: x, clientY: y, pointerType: 'touch' })),
      image = n => {
        for (let i = 0; i < n; i++) C.carte.pas(0.05);
      },
      o = {};
    C.CH.boite = { min: [-500, 0, -500], max: [500, 40, 500] };
    C.CH.auto = false;
    C.carte.CARTE.tout = 3000;
    Object.assign(v, { R: 700, d: 600, tx: 0, ty: 0, tz: 0, az: 30, el: 45 });
    image(60);
    const a = C.carte.sol(X + 10, Y + 6);
    ev('pointerdown', 61, X, Y);
    for (let i = 1; i < 6; i++) ev('pointermove', 61, X + i * 10, Y + i * 6);
    const b = C.carte.sol(X + 50, Y + 30);
    o.tient = Math.hypot(a[0] - b[0], a[1] - b[1]);
    const t = [v.tx, v.tz];
    o.tourne = v.az - 30;
    ev('pointerup', 61, X + 50, Y + 30);
    image(40);
    o.elan = Math.hypot(v.tx - t[0], v.tz - t[1]);
    Object.assign(v, { tx: 4000 });
    image(60);
    o.bord = v.tx;
    ev('pointerdown', 61, X - 40, Y);
    ev('pointerup', 61, X - 40, Y);
    o.vol = C.carte.CARTE.v && [C.carte.CARTE.v.d0, C.carte.CARTE.v.d];
    C.carte.CARTE.v.t -= 2000;
    image(60);
    o.pres = [v.d, v.el];
    ev('pointerdown', 61, X - 20, Y);
    ev('pointerdown', 62, X + 20, Y);
    for (let i = 1; i < 6; i++) ev('pointermove', 61, X - 20 - i * 6, Y), ev('pointermove', 62, X + 20 + i * 6, Y);
    ev('pointerup', 62, 0, 0);
    ev('pointerup', 61, 0, 0);
    o.pince = v.d;
    C.carte.CARTE.v = null;
    Object.assign(v, garde[0]);
    C.CH.boite = garde[1];
    C.CH.sol = garde[2];
    return o;
  });
  dit('grande scène : la carte reste sous le doigt, sans tourner, et glisse sur sa lancée', k.tient < 0.5 && k.tourne === 0 && k.elan > 5, k);
  dit('grande scène : les bords retiennent', k.bord < 500, k);
  dit('grande scène : toucher rapproche et penche la caméra', k.vol && k.vol[1] < k.vol[0] / 2.9 && Math.abs(k.pres[0] - k.vol[1]) < 1 && k.pres[1] < 46, k);
  dit('grande scène : pincer zoome', k.pince < k.pres[0] * 0.8, k);
  // sortir du plein écran, revenir en arrière, revenir au direct
  await clic('#diplein');
  dit('le journal revient hors du plein écran', await p.evaluate(() => getComputedStyle(document.querySelector('#dinote')).display === 'none' && document.querySelector('.dichn').offsetHeight > 0 && document.querySelector('.dihisto #dicode').offsetHeight > 0));
  dit('« Revoir » puis « En direct »', await p.evaluate(() => {
    const r = document.querySelector('#dichk'),
      C = CHANTIER.CH;
    r.value = 2;
    r.dispatchEvent(new Event('input'));
    const a = C.kVu === 2 && C.mode === 'pause';
    document.querySelector('#dichdir').click();
    return a && C.mode === 'direct' && C.kVu === C.G.length;
  }));
  // le centre de contrôle : un deuxième chantier arrive, puis un troisième
  autres = [{ session: 's0', titre: 'Une appli', etat: 'attend', pense: 'Je publie ?', n: 1, heure: new Date().toISOString() }];
  await attend('deux chantiers : un mur de deux cartes', () => document.querySelectorAll('.diccarte').length === 2 && document.querySelector('#dicmur').offsetHeight > 0);
  await attend('la photo de l’appli et son code, la 3D de l’autre', () => ((a, b) => /Une appli/.test(a.textContent) && !a.querySelector('img').hidden && /fetch/.test(a.querySelector('pre').textContent) && b.querySelector('canvas').width > 100 && !b.querySelector('canvas').hidden)(...[...document.querySelectorAll('.diccarte')].sort((x, y) => (/Une appli/.test(y.textContent) ? 1 : 0) - (/Une appli/.test(x.textContent) ? 1 : 0))));
  const carte = t => p.locator('.diccarte', { hasText: t });
  dit('celui qui attend le dit', /Attend ta réponse/.test(await carte('Une appli').textContent()) && /Je publie/.test(await carte('Une appli').textContent()) && /1 t’attend/.test(await p.locator('.diccht').textContent()));
  const images = await p.evaluate(() => CHANTIER.CH.images);
  await attend('la 3D du mur se dessine', n => CHANTIER.CH.images > n + 3, 8000, images);
  await carte('Essai').locator('.diccouvrir').tap();
  await attend('toucher ouvre en grand', () => !document.querySelector('#direct').classList.contains('centre') && document.querySelector('#dinom').textContent === 'Essai' && document.querySelector('.divue').offsetHeight > 0 && CHANTIER.CH.G.length > 3);
  await p.locator('#dictout').tap();
  await attend('« Tout voir » revient', () => document.querySelector('#direct').classList.contains('centre'));
  await carte('Une appli').locator('.diccouvrir').tap();
  await attend('l’autre aussi, sans mélanger', () => document.querySelector('#dinom').textContent === 'Une appli' && CHANTIER.CH.P.length === 0 && !document.querySelector('#dichimg').hidden);
  await p.locator('#dictout').tap();
  await attend('le mur revient', () => document.querySelector('#direct').classList.contains('centre'));
  autres.push({ session: 's2', titre: 'Un troisième', etat: 'enligne', pense: '', n: 0, heure: new Date().toISOString() });
  await attend('trois chantiers : la liste défile', () => ((l = document.querySelector('#dicc')) => l.children.length === 3 && (l.scrollHeight > l.clientHeight + 40 || l.scrollWidth > l.clientWidth + 40))());
  dit('le nouveau se voit tout de suite', await p.evaluate(() => ((l = document.querySelector('#dicc')) => l.scrollTop + l.scrollLeft < 2)()), await p.evaluate(() => [document.querySelector('#dicc').scrollTop, document.querySelector('#dicc').scrollLeft]));
  // la fin de l'ouverture en grand (0,3 s) ne prend pas le doigt
  await p.waitForFunction(() => !document.getAnimations().some(a => a.effect && /view-transition/.test(a.effect.pseudoElement || '')));
  const q = await p.locator('.diccprise').first().boundingBox(),
    noms = () => p.evaluate(() => [...document.querySelectorAll('.diccarte b:first-of-type')].map(b => b.textContent).join()),
    n0 = await noms();
  await p.mouse.move(q.x + 22, q.y + 22);
  await p.mouse.down();
  await p.mouse.move(q.x + 22 + (couche ? 330 : 0), q.y + 22 + (couche ? 0 : 280), { steps: 5 });
  await p.mouse.up();
  const n1b = await noms();
  dit('la poignée change l’ordre', n1b !== n0, [n0, n1b, q, await p.evaluate(q => document.elementFromPoint(q.x + 22, q.y + 22)?.className, q)]);
  await p.waitForTimeout(1500);
  dit('et il est gardé', (await noms()) === n1b, await noms());
  // l'appli à part (?centre) : la même page, reliée ou non
  await p.goto('about:blank');
  await p.goto(url + '?centre#direct', { waitUntil: 'commit' });
  await attend('l’appli « Centre de contrôle » : rien que les chantiers', () => document.querySelectorAll('.diccarte').length === 3 && document.querySelector('#direct').classList.contains('plein') && document.querySelector('#dicmur').getBoundingClientRect().top < 2 && !document.querySelector('#dicplein').offsetHeight, 15000);
  dit('elle garde le code dans son adresse, son nom et son icône', await p.evaluate(() => location.hash === '#direct=dossier:essai-direct' && document.title === 'Centre de contrôle' && !document.querySelector('link[rel=manifest]') && /centre-180/.test(document.querySelector('link[rel=apple-touch-icon]').href)), await p.evaluate(() => [location.hash, document.title]));
  await p.evaluate(() => localStorage.removeItem(CHANTIER.CH.cle));
  await p.goto('about:blank');
  await p.goto(url + '?centre', { waitUntil: 'commit' });
  await attend('pas reliée : elle demande le lien', () => ((b = document.querySelector('#direlier')) => b && ((r = b.getBoundingClientRect()) => r.height > 30 && r.top > 0 && b.contains(document.elementFromPoint(r.left + 30, r.top + 20)))())(), 15000);
  dit('l’appli : aucune erreur', !(await p.evaluate(() => window.VIS && VIS.erreurs && VIS.erreurs.length)));
  await c.close();
}
(async () => {
  const srv = http.createServer((q, r) => {
    const f = path.join(RACINE, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html'));
    if (!f.startsWith(RACINE + path.sep) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) return r.writeHead(404).end();
    r.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' });
    fs.createReadStream(f).pipe(r);
  });
  await new Promise(r => srv.listen(0, '127.0.0.1', r));
  const nav = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  try {
    await Promise.all(['iPhone 13', 'iPhone 13 landscape'].map(a => essai(nav, 'http://127.0.0.1:' + srv.address().port + '/dessin/', a)));
  } finally {
    await nav.close();
    srv.close();
  }
  console.log('Direct : ' + ok + ' OK, ' + rates + ' ratés, ' + ((Date.now() - t0) / 1000).toFixed(1) + ' s');
  process.exit(rates ? 1 : 0);
})();
