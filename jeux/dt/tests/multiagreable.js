// V6.4 : le multi agréable sur le toit (pseudos toujours affichés, joueurs démarqués sur la mini-carte, pings, saut auto du lobby).
// Même harnais que multitest.js (deux lobbies, un facteur), cadres en paysage 844 × 390. Captures : /home/claude/captures-multi/toit-*.png
//   node tests/multiagreable.js   (après python3 build.py)
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

(async () => {
  const url = f => JSON.stringify('file://' + path.resolve(f));
  // un lobby : le pont, et ce qu'il reçoit (pret, fin, retour, etat) ; il demande sa liste au facteur (page du dessus) toutes les 100 ms
  const lobby =
    '<!DOCTYPE html><html><head><meta charset="utf-8"></head><body style="margin:0;background:#123">' +
    '<script src=' +
    url('dt-pour-lobby.js') +
    '></script><script>DernierToit.troisJs = ' +
    url('gfx/three-lite.js') +
    ';\nwindow.recu = []; window.etat = null; window.nEtat = 0; window.tMax = 0; window.ouvert = () => DernierToit.ouvert;\n' +
    'function lance(o){ etat = null; DernierToit.ouvrir(o, { pret: m => recu.push(m), fin: m => recu.push(m),' +
    ' retour: () => recu.push({ dt: "retour-lobby" }), etat: d => { etat = d; nEtat++; tMax = Math.max(tMax, JSON.stringify(d).length); } }); }\n' +
    'setInterval(() => { if (!DernierToit.ouvert) return; const r = parent.facteur(frameElement.id); if (r) DernierToit.pairs(r.liste, r.moi); }, 100);\n' +
    '</script></body></html>';
  const hote = path.resolve('shots/hote-multi.html');
  fs.mkdirSync(path.dirname(hote), { recursive: true });
  fs.writeFileSync(
    hote,
    '<!DOCTYPE html><html><head><meta charset="utf-8"></head><body style="margin:0;background:#000">' +
      '<iframe id="A" style="position:absolute;left:0;top:0;width:844px;height:390px;border:0"></iframe>' +
      '<iframe id="B" style="position:absolute;left:0;top:394px;width:844px;height:390px;border:0"></iframe><script>\n' +
      'const LOB = ' +
      JSON.stringify(lobby).replace(/</g, '\\u003c') +
      ';\nA.srcdoc = LOB; B.srcdoc = LOB;\n' +
      // les joueurs (id, nom, héros, rang, depuis) ; coupe[id] : il est parti ; faux : un faux joueur ajouté aux listes ; marche : le facteur tourne
      "window.joueurs = { A: { id: 'a', nom: 'Alice', heros: 'feu', rang: 1, depuis: 1000 }, B: { id: 'b', nom: 'Bob', heros: 'eau', rang: 2, depuis: 2000 } };\n" +
      'window.coupe = {}; window.faux = null; window.marche = false;\n' +
      'window.facteur = moi => {\n' +
      '  if (!marche || coupe[moi]) return null;\n' +
      '  const liste = [];\n' +
      '  for (const k in joueurs) { if (k === moi || coupe[k]) continue; const w = document.getElementById(k).contentWindow;\n' +
      '    if (!w.ouvert || !w.ouvert()) continue;\n' +
      '    const j = joueurs[k]; liste.push({ id: j.id, nom: j.nom, heros: j.heros, rang: j.rang, depuis: j.depuis, etat: w.etat }); }\n' +
      '  if (faux) liste.push(faux);\n' +
      '  const j = joueurs[moi];\n' +
      '  return { liste, moi: { id: j.id, nom: j.nom, depuis: j.depuis } };\n' +
      '};\n' +
      '</script></body></html>'
  );
  const b = await chromium.launch({
    args: [
      '--use-gl=angle',
      '--use-angle=swiftshader',
      '--enable-unsafe-swiftshader',
      '--ignore-gpu-blocklist',
      '--allow-file-access-from-files'
    ]
  });
  let ok = 0,
    ko = 0;
  const T = (n, c, x) => {
    c ? ok++ : ko++;
    console.log((c ? 'OK  ' : 'RATÉ') + ' ' + n + (x !== undefined ? ' — ' + x : ''));
  };
  const errs = [];
  const ctx = await b.newContext({ viewport: { width: 844, height: 784 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 });
  const p = await ctx.newPage();
  p.on('pageerror', e => errs.push(e.message));
  p.on('console', m => {
    if (m.type() === 'error' && !m.text().includes('Failed to load resource')) errs.push(m.text());
  });
  await p.goto('file://' + hote);
  const lob = {};
  for (const k of ['A', 'B']) lob[k] = await (await p.$('#' + k)).contentFrame();
  const attend = async (fn, ms) => {
    const t0 = Date.now();
    for (;;) {
      if (await fn()) return true;
      if (Date.now() - t0 > ms) return false;
      await p.waitForTimeout(100);
    }
  };
  T(
    'les deux lobbies chargent le pont (accepte multi)',
    await attend(
      async () =>
        (await lob.A.evaluate(() => typeof DernierToit === 'object' && DernierToit.accepte.includes('multi'))) &&
        (await lob.B.evaluate(() => typeof DernierToit === 'object' && typeof DernierToit.pairs === 'function')),
      8000
    )
  );
  // le jeu d'un lobby (le cadre dans le cadre), une fois chargé
  const jeu = async k => {
    let f = null;
    await attend(async () => {
      f = lob[k].childFrames()[0];
      return !!f && (await f.evaluate(() => typeof window.__dt === 'object' && !!S).catch(() => false));
    }, 15000);
    // les messages (toast) sont notés : un message peut en remplacer un autre avant qu'on le lise ;
    // la 3D n'est dessinée qu'à la demande (__rendu) : deux cadres 3D en logiciel (swiftshader) tournent à 2 ou 3 images par seconde,
    // sans elle à ~50 (ce test vérifie le tuyau, pas l'image : l'affichage des autres joueurs a son propre test)
    await f.evaluate(() => {
      window.__toasts = [];
      const vrai = toast;
      toast = (t, ms) => {
        __toasts.push(t);
        vrai(t, ms);
      };
      // la 3D ne se dessine que sur demande (__rend : captures) ; sinon seule la caméra est mise à jour (les pseudos et pings la lisent)
      const dessine = gfxFrame;
      window.__rend = false;
      gfxFrame = (S_, dt_, V_) => {
        if (window.__rend) dessine(S_, dt_, V_);
        else cameraFrame(S_, dt_, V_);
      };
    });
    return f;
  };

  const fs2 = require('fs');
  const CAP = '/home/claude/captures-multi';
  fs2.mkdirSync(CAP, { recursive: true });
  const pose = (f, o) =>
    f.evaluate(o => {
      Object.assign(S.p, o);
    }, o);
  const H = 19.4;

  // ---- seul : le bouton Ping est là (V6.5) ; le saut auto est actif par défaut (opts.sautAuto absent), coupé par opts.sautAuto = false
  const hmax = async (f, ms) => {
    await f.evaluate(() => {
      window.__hmax = 0;
      window.__z = 0;
      const poll = () => {
        if (window.__stop) return;
        window.__hmax = Math.max(window.__hmax, S.p.y - H);
        window.__z = S.p.z;
        requestAnimationFrame(poll);
      };
      window.__stop = false;
      poll();
      keys['z'] = 1;
    });
    await p.waitForTimeout(ms);
    const r = await f.evaluate(() => {
      window.__stop = true;
      keys['z'] = 0;
      return { h: window.__hmax, z: window.__z };
    });
    return r;
  };
  await lob.A.evaluate(() => lance({ heros: 'feu', arme: 'fusil' }));
  let seul = await jeu('A');
  await p.waitForTimeout(600);
  T('seul (V6.5) : le bouton Ping est là', await seul.evaluate(() => document.getElementById('bPing').hidden === false));
  T('seul : saut auto actif par défaut (opts.sautAuto absent)', await seul.evaluate(() => sautAutoOn === true));
  await seul.evaluate(H => {
    Object.assign(S.p, { x: -7.3, z: 6.2, y: H, yaw: Math.PI, pitch: 0, vx: 0, vz: 0 });
    S.god = true;
  }, H);
  let r = await hmax(seul, 1800);
  T(
    'seul : contre un climatiseur de 1 m, il saute tout seul et passe',
    r.h > 0.8 && r.z > 10.4,
    'haut ' + r.h.toFixed(2) + ' z ' + r.z.toFixed(2)
  );
  await lob.A.evaluate(() => DernierToit.fermer());
  await lob.A.evaluate(() => lance({ heros: 'feu', arme: 'fusil', sautAuto: false }));
  seul = await jeu('A');
  await p.waitForTimeout(600);
  T('opts.sautAuto = false : coupé', await seul.evaluate(() => sautAutoOn === false));
  await seul.evaluate(H => {
    Object.assign(S.p, { x: -7.3, z: 6.2, y: H, yaw: Math.PI, pitch: 0, vx: 0, vz: 0 });
    S.god = true;
  }, H);
  r = await hmax(seul, 1800);
  T(
    'opts.sautAuto = false : le climatiseur arrête, aucun saut',
    r.h < 0.01 && r.z < 9.3,
    'haut ' + r.h.toFixed(2) + ' z ' + r.z.toFixed(2)
  );
  await lob.A.evaluate(() => DernierToit.fermer());

  // ---- à deux : Alice (hôte) et Bob (invité) ; Bob regarde vers le nord, Alice est à 7 m devant lui
  await lob.A.evaluate(() => lance({ heros: 'feu', arme: 'fusil', multi: { nom: 'Alice', depuis: 1000 } }));
  await lob.B.evaluate(() => lance({ heros: 'eau', arme: 'assaut', multi: { nom: 'Bob', depuis: 2000 } }));
  const fa = await jeu('A'),
    fb = await jeu('B');
  await p.evaluate(() => (marche = true));
  await p.waitForTimeout(1500);
  // les deux sont figés à leur place (le test lit l'écran, il ne joue pas)
  await pose(fa, { x: 2, z: -11, y: H, yaw: Math.PI, pitch: -0.3 });
  await pose(fb, { x: 2, z: -4, y: H, yaw: 0, pitch: -0.05 });
  await p.waitForTimeout(1200);
  T(
    'à deux : le bouton Ping apparaît chez les deux',
    (await fa.evaluate(() => !document.getElementById('bPing').hidden)) &&
      (await fb.evaluate(() => !document.getElementById('bPing').hidden))
  );
  // les appels à dessineJoueurs (carte) sont notés chez Bob
  await fb.evaluate(() => {
    window.__dj = [];
    const vrai = ATH.dessineJoueurs;
    ATH.dessineJoueurs = (ctx, joueurs, vers, pings, opt) => {
      window.__dj.push({
        joueurs: joueurs.map(j => ({ id: j.id, nom: j.nom, moi: !!j.moi, couleur: j.couleur, x: j.x, y: j.y, cap: j.cap })),
        pings: pings.slice(),
        opt,
        p: vers(2, -11)
      });
      return vrai(ctx, joueurs, vers, pings, opt);
    };
  });
  await p.waitForTimeout(700);
  const ps = await fb.evaluate(() => {
    const e = [...document.querySelectorAll('.ath-ps')].map(x => ({
      t: x.textContent,
      tr: x.style.transform,
      bord: x.classList.contains('bord')
    }));
    return e;
  });
  T('Bob voit le pseudo « Alice » (HTML, toujours affiché)', ps.length === 1 && /^Alice/.test(ps[0].t) && !ps[0].bord, JSON.stringify(ps));
  const w = await fb.evaluate(() => ath.taille().w);
  const mx = ps[0] && /translate\(([\d.-]+)px/.exec(ps[0].tr);
  T('le pseudo est au milieu de l’écran (Alice est droit devant)', mx && Math.abs(+mx[1] - w / 2) < 80, mx && mx[1] + ' / ' + w / 2);
  const dj = await fb.evaluate(() => window.__dj.slice(-1)[0]);
  const al = dj && dj.joueurs.find(j => j.id === 'a'),
    moi = dj && dj.joueurs.find(j => j.moi);
  T(
    'mini-carte : moi (flèche) et Alice (à sa couleur, à sa place)',
    !!al &&
      !!moi &&
      Math.abs(al.x - 2) < 0.3 &&
      Math.abs(al.y + 11) < 0.3 &&
      /^#/.test(al.couleur) &&
      Math.abs(moi.x - 2) < 0.3 &&
      Math.abs(moi.y + 4) < 0.3,
    JSON.stringify(dj && dj.joueurs)
  );
  T('mini-carte : le regard de Bob (vers le nord) = -yaw - π/2 = -π/2', moi && Math.abs(moi.cap + Math.PI / 2) < 0.05, moi && moi.cap);
  // les pixels de la mini-carte autour d'Alice sont à sa couleur
  const px = await fb.evaluate(() => {
    const q = document.getElementById('mini'),
      g = q.getContext('2d'),
      c = window.__dj.slice(-1)[0].joueurs.find(j => j.id === 'a').couleur,
      v = window.__dj.slice(-1)[0].p,
      d = g.getImageData(Math.round(v.x) - 10, Math.round(v.y) - 10, 20, 20).data,
      h = [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
    let n = 0;
    for (let i = 0; i < d.length; i += 4) if (Math.abs(d[i] - h[0]) + Math.abs(d[i + 1] - h[1]) + Math.abs(d[i + 2] - h[2]) < 60) n++;
    return { n, c };
  });
  T('mini-carte : les pixels d’Alice sont à sa couleur (' + px.c + ')', px.n > 15, px.n + ' pixels');
  // la grande carte aussi
  // lu dans le même appel : sinon la mini-carte, redessinée 8 fois par seconde, passe parfois après (raté sous la charge)
  const dj2 = await fb.evaluate(() => {
    window.__dj.length = 0;
    openMap();
    return window.__dj.find(d => d.opt && d.opt.echelle === 0.6) || window.__dj.slice(-1)[0];
  });
  T(
    'grande carte : mêmes joueurs, signes plus petits (échelle 0,6)',
    !!dj2 && dj2.joueurs.length === 2 && dj2.opt && dj2.opt.echelle === 0.6,
    JSON.stringify(dj2 && dj2.opt)
  );
  await fb.evaluate(() => ($('mapV').hidden = true));

  // ---- le ping : Alice vise le sol à 5,2 m devant elle (vers le sud) et envoie « Danger »
  await fa.evaluate(() => multiPing('danger'));
  await p.waitForTimeout(900);
  const pa = await fa.evaluate(() => ({ pg: MULTI.pg, l: MULTI.pgL.map(o => o.id), pub: etatDernier && 0 })).catch(() => null);
  const pubA = await lob.A.evaluate(() => etat && etat.p && etat.p.pg);
  T(
    'ping : dans l’état publié (p.pg = { n, t, x, y, z })',
    pubA &&
      pubA.n === 1 &&
      pubA.t === 'danger' &&
      Math.abs(pubA.x - 2) < 0.6 &&
      Math.abs(pubA.z + 5.76) < 0.8 &&
      Math.abs(pubA.y - H) < 0.3,
    JSON.stringify(pubA)
  );
  const pb = await fb.evaluate(() => MULTI.pgL.map(o => ({ a: o.auteur, t: o.type, x: o.x, y: o.y, z: o.z })));
  const gb = pb.find(o => o.a === 'a');
  T(
    'ping : Bob le reçoit au bon endroit (le sol visé par Alice)',
    !!gb && gb.t === 'danger' && Math.abs(gb.x - 2) < 0.6 && Math.abs(gb.z + 5.76) < 0.8 && Math.abs(gb.y - H) < 0.3,
    JSON.stringify(pb)
  );
  const dom = await fb.evaluate(() => ({
    mk: [...document.querySelectorAll('.ath-mk')].map(e => e.textContent),
    al: document.body.innerText.includes('Alice : Danger')
  }));
  T(
    'ping : affiché chez Bob (marqueur « Alice · N m » et alerte « Alice : Danger »)',
    dom.mk.some(t => /Alice/.test(t)) && dom.al,
    JSON.stringify(dom)
  );
  const mapPing = await fb.evaluate(() => {
    openMap();
    const d = window.__dj.slice(-1)[0];
    $('mapV').hidden = true;
    return d.pings;
  });
  T('ping : aussi sur la carte (type danger)', mapPing.length === 1 && mapPing[0].type === 'danger', JSON.stringify(mapPing));
  const moiA = await fa.evaluate(() => MULTI.pgL.some(o => o.auteur === 'moi' && o.type === 'danger'));
  T('ping : Alice se le montre aussi', moiA);
  // capture : pseudo + mini-carte + ping reçu
  await fb.evaluate(() => (window.__rend = true));
  await p.waitForTimeout(3500);
  T(
    'l’étiquette 3D d’Alice est cachée (le pseudo HTML la remplace)',
    await fb.evaluate(() => JR.l.length === 1 && JR.l.every(r => r.lab.visible === false))
  );
  await p.screenshot({ path: CAP + '/toit-multi-ping.png', clip: { x: 0, y: 394, width: 844, height: 390 } });
  // capture 2 : Alice au loin (coin sud-est du toit), un ping « Attaque », pseudo à distance et mini-carte lisible
  await pose(fa, { x: 14, z: 9, y: H, yaw: 0.6, pitch: -0.2 });
  await pose(fb, { x: -14, z: -9, y: H, yaw: -2.14, pitch: -0.05 });
  await fa.evaluate(() => multiPing('aide'));
  await p.waitForTimeout(3500);
  await p.screenshot({ path: CAP + '/toit-multi-loin.png', clip: { x: 0, y: 394, width: 844, height: 390 } });
  // « Aide » = ma position ; le ping qui part dans le vide : 40 m devant
  await pose(fa, { x: 2, z: -11, y: H, yaw: 0, pitch: 0.3 });
  const vide = await fa.evaluate(() => multiPingPoint('ici'));
  T('ping dans le vide : un point à 40 m devant', Math.abs(Math.hypot(vide[0] - 2, vide[2] + 11) - 40) < 1, JSON.stringify(vide));
  const aide = await fa.evaluate(() => multiPingPoint('aide'));
  T('ping « Aide » : ma position', Math.abs(aide[0] - 2) < 0.01 && Math.abs(aide[2] + 11) < 0.01, JSON.stringify(aide));
  await pose(fa, { x: 2, z: -11, y: H, yaw: Math.PI, pitch: -0.3 });
  // un mur : le cabanon (z −2,8 à −1,5) à hauteur d'yeux
  await pose(fa, { x: 0, z: -6, y: H, yaw: Math.PI, pitch: 0 });
  const mur = await fa.evaluate(() => multiPingPoint('attaque'));
  T('ping sur un mur : le point touché (face nord du cabanon, z ≈ −2,8)', Math.abs(mur[2] + 2.8) < 0.3, JSON.stringify(mur));
  // le ping s'efface de l'état publié au bout de 7 s
  await p.waitForTimeout(6500);
  T('ping : retiré de l’état publié après 7 s', (await lob.A.evaluate(() => etat && etat.p && etat.p.pg)) === undefined);

  // ---- derrière Bob : le pseudo est rabattu au bord avec une flèche
  await fb.evaluate(() => (window.__rend = false));
  await pose(fb, { yaw: Math.PI });
  await p.waitForTimeout(700);
  const ps2 = await fb.evaluate(() =>
    [...document.querySelectorAll('.ath-ps')].map(x => ({ t: x.textContent, bord: x.classList.contains('bord') }))
  );
  T('derrière Bob : le pseudo d’Alice est au bord de l’écran (flèche)', ps2.length === 1 && ps2[0].bord, JSON.stringify(ps2));
  await pose(fb, { yaw: 0 });

  // ---- des pings hostiles ne passent pas
  const mauvais = await fb.evaluate(() => {
    const ok = { n: 3, t: 'danger', x: 1, y: 2, z: 3 },
      essais = [
        Object.assign({}, ok, { t: 'constructor' }),
        Object.assign({}, ok, { t: '__proto__' }),
        Object.assign({}, ok, { n: 1.5 }),
        Object.assign({}, ok, { n: -1 }),
        Object.assign({}, ok, { x: NaN }),
        Object.assign({}, ok, { x: 1e9 }),
        Object.assign({}, ok, { z: '3' }),
        Object.assign({}, ok, { y: null }),
        'danger',
        [1, 2, 3],
        null
      ];
    return { rejetes: essais.map(g => pingPropre(g)).every(x => x === null), valide: JSON.stringify(pingPropre(ok)) };
  });
  T('pings hostiles (type inconnu, n décimal, nombres infinis, textes…) : tous refusés', mauvais.rejetes, JSON.stringify(mauvais));
  T('ping valide : accepté tel quel', mauvais.valide === '{"n":3,"t":"danger","x":1,"y":2,"z":3}');
  const cap12 = await fb.evaluate(() => {
    const j = { id: 'z', nom: 'Zed', pgVu: undefined };
    for (let n = 0; n < 30; n++) multiPingRecu(j, { n, t: 'ici', x: 0, y: 0, z: 0 });
    multiPingRecu(j, { n: 29, t: 'ici', x: 0, y: 0, z: 0 });
    return MULTI.pgL.length;
  });
  T('au plus 12 pings gardés, le même numéro n’est jamais montré deux fois', cap12 === 12, cap12);
  // deux joueurs au même héros : une couleur chacun
  const col = await fb.evaluate(() => {
    MULTI.pairs.set('c', { id: 'c', nom: 'Cat', heros: 'eau', etat: null });
    const c = multiCouleurs();
    MULTI.pairs.delete('c');
    return c;
  });
  T(
    'deux joueurs au même héros : une couleur par joueur',
    col.b === undefined && col.c !== col.moi && /^#/.test(col.c),
    JSON.stringify(col)
  );
  console.log(errs.length ? errs.join('\n') : 'erreurs 0');
  console.log(ok + ' OK, ' + ko + ' ratés');
  await b.close();
  process.exit(ko || errs.length ? 1 : 0);
})();
