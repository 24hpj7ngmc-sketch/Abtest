// test des fiches des trois halls en 3D (lobby/fiches.js) : Hall des héros (héros à toi, pas à toi, incarner, arbre, voie), salle d'armes (barres, spécial, en main, débloquer), Hall des éléments (aperçu qui recolore le cadre, acheter, porter, maîtrise en 1 toucher),
// la vitrine fermée en quittant la page, tout tient sans défiler en 844 × 390 et 667 × 375 ; captures dans shots/ (fiche-heros, fiche-lock, fiche-arme, fiche-elem).
// Le panneau des bâtiments (lobby/batpanneau.js, autre chantier) n'est pas là : une petite page d'essai ouvre PORTAILMENU sur #batV avec les pages de fiches.js, FI.sync / FI.aller / FI.fermer le remplacent.
// À la fusion, si batOuvrir existe, `ouvre` passe par lui (voir plus bas).    usage : ./mktest.sh puis node tests/runfiches.js   (≈ 60 s)
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');
const { installeFiches } = require('./fichesshim.js');
(async () => {
  const b = await chromium.launch({
    args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']
  });
  const errs = [];
  const ctx = await b.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true });
  const p = await ctx.newPage();
  p.on('pageerror', e =>
    errs.push('ERREUR ' + e.message.slice(0, 220) + ' ' + String(e.stack).split('\n').slice(1, 3).join('|'))
  );
  p.on('console', m => {
    if (m.type() === 'error' && !/ERR_|Failed to load/.test(m.text())) errs.push('console ' + m.text().slice(0, 200));
  });
  await p.addInitScript(() => {
    if (!localStorage.getItem('ile5-save')) localStorage.setItem('ile5-save', '{"shards":300,"lv":{},"elAll":1}');
    window.__autoPanel = false;
    window.__nodemo = true;
    window.__nohv = true;
  });
  await p.goto('file://' + path.resolve('construit/test3d.html'));
  await p.waitForTimeout(1500);
  const G = (f, a) => p.evaluate(f, a),
    W = ms => p.waitForTimeout(ms);
  let bad = 0;
  const ok = (n, c, d) => {
    if (!c) bad++;
    console.log((c ? 'ok  ' : 'RATÉ ') + n + (c || d === undefined ? '' : ' · ' + JSON.stringify(d)));
  };
  fs.mkdirSync('shots', { recursive: true });
  const n0 = await G(() => document.querySelectorAll('canvas').length);
  await installeFiches(p);
  // une sauvegarde de test : Ondine et Roc à toi, le pistolet et le sniper, de l'or
  await G(() => {
    const g = __g(),
      s = g.save;
    s.hwAll = 0;
    s.hown = { eau: 1, terre: 1 };
    s.wown = { pistolet: 1, sniper: 1 };
    s.evo = 2;
    s.gold = 5000;
    s.sh.eau = 620;
    s.hek = { eau: ['eau'] };
    s.hel = { eau: 'eau' };
    s.wek = {};
    s.wel = {};
    g.lobHero('eau');
    g.setWeap('pistolet');
  });
  const ouvre = (k, page, sel) => G(a => window.__ouvre(...a), [k, page, sel]);
  const txt = s => G(s => (document.querySelector(s) || {}).textContent, s);
  const clic = async s => {
    await G(s => document.querySelector(s).click(), s);
    await W(250);
  };
  const diag = () => G(() => __g().VITRINE.diag());
  const act = () =>
    G(() => {
      const a = document.querySelector('#batV [data-a=action]'),
        s = document.querySelector('#batV [data-a=second]');
      return {
        t: a && a.firstChild.textContent,
        off: a && a.disabled,
        small: (a.querySelector('small') || {}).textContent,
        s: s && s.textContent,
        soff: s && s.disabled
      };
    });
  const couleur = () =>
    G(() => {
      const c = document.querySelector('#batV .fi-cadre canvas'),
        g = c.getContext('2d'),
        d = g.getImageData(0, 0, c.width, c.height).data;
      let r = 0,
        v = 0,
        bl = 0,
        n = 0;
      for (let i = 0; i < d.length; i += 4) {
        const m = Math.max(d[i], d[i + 1], d[i + 2]);
        if (m > 120) {
          r += d[i];
          v += d[i + 1];
          bl += d[i + 2];
          n++;
        }
      }
      return n ? [r / n, v / n, bl / n, n] : [0, 0, 0, 0];
    });
  // tient sans défiler : la carte dans l'écran, rien qui dépasse de la colonne de droite, le cadre assez grand
  const tient = () =>
    G(() => {
      const c = document.querySelector('#batV .pm-carte'),
        r = c.getBoundingClientRect(),
        i = document.querySelector('#batV .fi-info'),
        k = document.querySelector('#batV .fi-cadre').getBoundingClientRect(),
        a = document.querySelector('#batV [data-a=action]'),
        ar = a ? a.getBoundingClientRect() : { bottom: 0 };
      return {
        dedans: r.left >= 0 && r.top >= 0 && r.right <= innerWidth + 0.5 && r.bottom <= innerHeight + 0.5,
        info: i.scrollHeight <= i.clientHeight + 1 && i.scrollWidth <= i.clientWidth + 1,
        carte: c.scrollHeight <= c.clientHeight + 1,
        bouton: ar.bottom <= r.bottom + 1,
        cadre: [Math.round(k.width), Math.round(k.height)],
        wh: [innerWidth, innerHeight, Math.round(r.width), Math.round(r.height)]
      };
    });
  const shot = n => p.screenshot({ path: 'shots/' + n + '.png' });

  // ================= Hall des héros
  await ouvre('hall', 'heros', 'eau');
  await W(900);
  let r = await G(() => ({
    liste: document.querySelectorAll('#batV .fi-it').length,
    lock: document.querySelectorAll('#batV .fi-it.lock').length,
    cad: document.querySelectorAll('#batV .fi-cadre').length,
    cadTxt: document.querySelector('#batV .fi-cadre').textContent,
    nom: document.querySelector('#batV .fi-nom').textContent,
    col: document.querySelector('#batV .fi-nom').style.color,
    chip: (document.querySelector('#batV .fi-chip') || {}).textContent,
    role: document.querySelector('#batV .fi-role').textContent,
    blocs: [...document.querySelectorAll('#batV .fi-b')].map(x => x.textContent.replace(/\s+/g, ' ')),
    mon: [...document.querySelectorAll('#batV .pm-mon')].map(x => x.textContent),
    ouvert: __g().VITRINE.ouverte
  }));
  ok(
    'Hall des héros : six héros dans la liste, quatre au cadenas, un seul cadre 3D, rien d’écrit dedans',
    r.liste === 6 && r.lock === 4 && r.cad === 1 && r.cadTxt === '',
    r
  );
  ok(
    'le nom est à droite, hors des bulles, à la couleur de son élément (Eau), avec rôle, niveau et puce « Eau › »',
    r.nom === 'Ondine' && !!r.col && /Support · niveau \d+/.test(r.role) && /^Eau/.test(r.chip),
    r
  );
  ok(
    'compétence, ultime et passif sont les vrais (KIT, PASSIF), les 3 stats viennent de son arbre, la voie dit « au niveau 10 »',
    /Compétence ?Répulsion/.test(r.blocs[0]) &&
      /Ultime ?Sanctuaire/.test(r.blocs[1]) &&
      /Passif ?se soigne en continu/.test(r.blocs[2]) &&
      /^\d+vie$/.test(r.blocs[3]) &&
      /dégâts compétence/.test(r.blocs[4]) &&
      /^[+]\d+ %/.test(r.blocs[4]) &&
      /recharge/.test(r.blocs[5]) &&
      /Voie ?au niveau 10 : \S+ ou \S+/.test(r.blocs[6]),
    r.blocs
  );
  ok('les monnaies du haut : l’or et les éclats d’Ondine', r.mon.join('|') === '5 000 or|620 éclats', r.mon);
  let d = await diag();
  ok(
    'la vitrine est ouverte sur le héros regardé, sans arme',
    d.ouverte && d.quoi.type === 'heros' && d.quoi.heros === 'eau' && d.quoi.el === 'eau' && !d.quoi.gris,
    d.quoi
  );
  let a = await act();
  ok(
    'héros incarné : bouton « ARBRE D’ONDINE · 620 ÉCLATS » et « Incarnée ✓ » grisé',
    /^ARBRE D.ONDINE · 620 ÉCLATS$/.test(a.t) && a.s === 'Incarnée ✓' && a.soff,
    a
  );
  r = await tient();
  ok('tient dans 844 × 390 sans défiler', r.dedans && r.info && r.carte && r.bouton && r.cadre[1] >= 150, r);
  await shot('fiche-heros');
  // un héros à toi mais pas incarné
  await clic('#batV .fi-it[data-fi=terre]');
  a = await act();
  d = await diag();
  ok(
    'Roc (à toi, pas incarné) : « INCARNER ROC », la vitrine change de héros',
    a.t === 'INCARNER ROC' && d.quoi.heros === 'terre',
    [a, d.quoi]
  );
  await clic('#batV [data-a=action]');
  r = await G(() => ({ h: __g().getHero(), nom: document.querySelector('#batV .fi-nom').textContent }));
  a = await act();
  ok(
    'INCARNER : Roc est incarné, le bouton devient « ARBRE DE ROC · … » + « Incarné ✓ »',
    r.h === 'terre' && /^ARBRE DE ROC · \d+ ÉCLAT/.test(a.t) && a.s === 'Incarné ✓',
    [r, a]
  );
  // un héros pas à toi : gris, cadenas, vrai prix
  await clic('#batV .fi-it[data-fi=bois]');
  await W(500);
  const E = await G(() => __g().dbEtat('h'));
  r = await G(() => ({
    nom: document.querySelector('#batV .fi-nom').textContent,
    lock: !!document.querySelector('#batV .fi-nom svg'),
    role: document.querySelector('#batV .fi-role').textContent,
    blocs: [...document.querySelectorAll('#batV .fi-b')].map(x => x.textContent.replace(/\s+/g, ' ')),
    mon: [...document.querySelectorAll('#batV .pm-mon')].map(x => x.textContent),
    cadre: getComputedStyle(document.querySelector('#batV .fi-cadre')).borderTopColor,
    stats: document.querySelectorAll('#batV .fi-st').length
  }));
  d = await diag();
  a = await act();
  ok(
    'Sylve (pas à toi) : nom grisé avec cadenas, « pas encore à toi », pas de stats, « 0 éclat », vitrine en gris',
    r.nom === 'Sylve' &&
      r.lock &&
      /pas encore à toi/.test(r.role) &&
      r.stats === 0 &&
      r.mon[1] === '0 éclat' &&
      d.quoi.gris === true &&
      r.blocs.length === 4,
    [r, d.quoi]
  );
  ok(
    'bouton « DÉBLOQUER SYLVE · » avec le vrai prix de dbEtat (' + E.prix + ' or)',
    a.t === 'DÉBLOQUER SYLVE · ' + E.prix + ' OR' && !a.off,
    [a, E]
  );
  await shot('fiche-lock');
  const or0 = await G(() => __g().save.gold);
  await clic('#batV [data-a=action]');
  r = await G(() => ({
    own: __g().hOk('bois'),
    or: __g().save.gold,
    lock: document.querySelectorAll('#batV .fi-it.lock').length
  }));
  ok(
    'DÉBLOQUER : Sylve est à toi, le prix est payé, trois cadenas restent',
    r.own && r.or === or0 - E.prix && r.lock === 3,
    [r, or0, E]
  );
  // plus de place : la raison est dite dans le bouton
  await clic('#batV .fi-it[data-fi=elec]');
  a = await act();
  ok('plus de place : bouton grisé avec la raison (évolution)', a.off && /évolution \d/.test(a.small || ''), a);
  // la voie : avant le niveau 10, puis les deux choix
  await clic('#batV .fi-it[data-fi=terre]');
  r = await G(() => {
    const g = __g();
    let n = 0;
    for (const nd of g.HT.terre.base) {
      while (n < g.VOIE_NIV && (g.save.hl.terre[nd.id] || 0) < nd.max) {
        g.save.hl.terre[nd.id] = (g.save.hl.terre[nd.id] || 0) + 1;
        n++;
      }
    }
    g.FI.sync();
    return { b: g.hBase('terre'), v: [...document.querySelectorAll('#batV .fi-v')].map(x => x.textContent) };
  });
  ok(
    'au niveau 10 de l’arbre : les deux voies de Roc se choisissent',
    r.b >= 10 && r.v.join() === 'Gardien,Avant-garde',
    r
  );
  await clic('#batV .fi-v[data-voie=a]');
  r = await G(() => ({ v: __g().voieOf('terre'), sel: (document.querySelector('#batV .fi-v.sel') || {}).textContent }));
  ok('choisir une voie : gardée, marquée', r.v === 'a' && r.sel === 'Gardien', r);
  // la puce de l'élément ouvre la page « elem »
  await clic('#batV .fi-chip');
  r = await G(() => ({ p: document.querySelector('#batV .pm-corps').dataset.page }));
  ok('la puce de l’élément ouvre la page Élément du panneau', r.p === 'elem', r);
  await G(() => __g().PORTAILMENU.aller(document.getElementById('batV'), 'heros'));
  await W(400);
  // l'arbre : incarne et ouvre l'écran des arbres, le panneau se ferme
  await clic('#batV [data-a=action]');
  await W(300);
  r = await G(() => ({ tree: !document.getElementById('tree').hidden, pan: document.getElementById('batV').hidden }));
  ok('ARBRE : l’écran des arbres s’ouvre, le panneau se ferme', r.tree && r.pan, r);
  await G(() => document.getElementById('tClose').click());
  await W(300);
  // la vitrine se ferme en quittant la page
  await ouvre('hall', 'heros', 'eau');
  await W(500);
  ok('(avant de partir) la vitrine est ouverte', (await diag()).ouverte);
  await G(() => __g().PORTAILMENU.aller(document.getElementById('batV'), ''));
  await W(900);
  d = await diag();
  ok(
    'quitter la page ferme la vitrine (canvas libérés, plus d’écouteurs)',
    !d.ouverte && d.ecouteurs === 0 && d.objets === 0,
    d
  );
  await ouvre('hall', 'heros', 'eau');
  await W(500);
  await G(() => (document.getElementById('batV').hidden = true));
  await W(2500);
  ok('fermer le panneau ferme aussi la vitrine', !(await diag()).ouverte, await diag());

  // ================= salle d'armes
  await ouvre('armes', 'armes', 'sniper');
  await W(900);
  r = await G(() => ({
    liste: document.querySelectorAll('#batV .fi-it').length,
    lock: document.querySelectorAll('#batV .fi-it.lock').length,
    nom: document.querySelector('#batV .fi-nom').textContent,
    role: document.querySelector('#batV .fi-role').textContent,
    chip: (document.querySelector('#batV .fi-chip') || {}).textContent,
    barres: [...document.querySelectorAll('#batV .fi-bar')].map(x => +x.dataset.v),
    blocs: [...document.querySelectorAll('#batV .fi-b')].map(x => x.textContent.replace(/\s+/g, ' ')),
    cad: document.querySelector('#batV .fi-cadre').textContent
  }));
  d = await diag();
  ok(
    'salle d’armes : six armes, quatre au cadenas, l’arme seule en 3D, rien d’écrit dans le cadre',
    r.liste === 6 && r.lock === 4 && d.ouverte && d.quoi.type === 'arme' && d.quoi.arme === 'sniper' && r.cad === '',
    [r, d.quoi]
  );
  ok(
    'le nom « Sniper », « Fusil de sniper · niveau N », puce « Neutre › »',
    r.nom === 'Sniper' && /^Fusil de sniper · niveau \d+$/.test(r.role) && /^Neutre/.test(r.chip),
    r
  );
  ok(
    'trois barres sur 5 (dégâts 5, cadence 1 pour le sniper), le spécial et « Se joue dans »',
    r.barres.length === 3 &&
      r.barres[0] === 5 &&
      r.barres[1] === 1 &&
      r.barres.every(v => v >= 1 && v <= 5) &&
      /lunette plein écran/.test(r.blocs[3]) &&
      /traverse 1 ennemi/.test(r.blocs[3]) &&
      /L’?'?Île des Cinq · Dernier Toit/.test(r.blocs[4]),
    r
  );
  a = await act();
  ok(
    'bouton « ARBRE DU SNIPER › » et « Prendre en main » (le pistolet est en main)',
    a.t === 'ARBRE DU SNIPER ›' && a.s === 'Prendre en main' && !a.soff,
    a
  );
  r = await tient();
  ok('salle d’armes tient dans 844 × 390', r.dedans && r.info && r.carte && r.bouton && r.cadre[1] >= 150, r);
  await clic('#batV [data-a=second]');
  r = await G(() => (__g().getWeap ? __g().getWeap() : null));
  a = await act();
  ok(
    '« Prendre en main » : le sniper est en main, le bouton dit « En main ✓ » grisé',
    a.s === 'En main ✓' && a.soff,
    a
  );
  await shot('fiche-arme');
  await clic('#batV .fi-it[data-fi=assaut]');
  const Ew = await G(() => __g().dbEtat('w'));
  a = await act();
  d = await diag();
  ok(
    'arme pas à toi : « DÉBLOQUER ASSAUT · prix » avec le vrai prix',
    a.t === 'DÉBLOQUER ASSAUT · ' + Ew.prix + ' OR' && d.quoi.arme === 'assaut',
    [a, Ew]
  );
  await clic('#batV [data-a=action]');
  r = await G(() => ({ own: __g().wOk('assaut') }));
  ok('DÉBLOQUER : l’assaut est à toi', r.own, r);
  await clic('#batV .fi-it[data-fi=sniper]');
  await clic('#batV [data-a=action]');
  await W(300);
  r = await G(() => ({
    tree: !document.getElementById('tree').hidden,
    pan: document.getElementById('batV').hidden,
    tab: document.getElementById('tTitle').textContent
  }));
  ok('ARBRE DU SNIPER : l’écran des arbres s’ouvre sur l’arme, le panneau se ferme', r.tree && r.pan, r);
  await G(() => document.getElementById('tClose').click());
  await W(300);

  // ================= Hall des éléments
  await G(() => __g().setWeap('pistolet'));
  await G(() => {
    const s = __g().save;
    s.gold = 5000;
    s.ma = Object.assign({}, s.ma, { feu: 0, eau: 0 });
  });
  await ouvre('elem', 'heros', 'eau');
  await W(900);
  r = await G(() => ({
    onglets: [...document.querySelectorAll('#batV .fi-seg button')].map(
      x => x.textContent + (x.classList.contains('on') ? '*' : '')
    ),
    nom: document.querySelector('#batV .fi-nom').textContent,
    role: document.querySelector('#batV .fi-role').textContent,
    chips: [...document.querySelectorAll('#batV .fi-ch')].map(x => x.textContent),
    mai: document.querySelector('#batV .fi-mai').textContent.replace(/\s+/g, ' ').trim()
  }));
  d = await diag();
  const PX = await G(() => __g().maPrix(1));
  ok(
    'Hall des éléments : onglets Héros* | Armes, « Ondine + Pistolet », aperçu : Eau',
    r.onglets.join() === 'Héros*,Armes' && r.nom === 'Ondine + Pistolet' && /aperçu : Eau/.test(r.role),
    r
  );
  ok(
    'la bulle : Neutre, Eau · porté, les quatre autres avec leur prix',
    r.chips.join() ===
      'Neutre,Eau · porté,Feu · ' +
        PX +
        ' or,Nature · ' +
        PX +
        ' or,Vent · ' +
        PX +
        ' or,Terre · ' +
        PX +
        ' or,Élec · ' +
        PX +
        ' or',
    r.chips
  );
  ok(
    'le héros est montré avec son arme en main (duo)',
    d.ouverte && d.quoi.type === 'duo' && d.quoi.heros === 'eau' && d.quoi.arme === 'pistolet',
    d.quoi
  );
  const c0 = await couleur();
  await clic('#batV .fi-ch[data-ap=feu]');
  await W(500);
  const c1 = await couleur();
  d = await diag();
  ok(
    'toucher Feu recolore aussitôt le héros et l’arme dans le cadre (aperçu, rien d’acheté)',
    d.quoi.el === 'feu' &&
      d.quoi.elArme === 'feu' &&
      c1[0] > c0[0] + 15 &&
      c1[2] < c0[2] - 15 &&
      (await G(() => __g().elAchH('eau', 'feu'))) === false,
    [c0, c1, d.quoi]
  );
  await shot('fiche-elem');
  r = await tient();
  ok('Hall des éléments tient dans 844 × 390', r.dedans && r.info && r.carte && r.bouton && r.cadre[1] >= 150, r);
  r = await G(() => document.querySelector('#batV .fi-mai').textContent.replace(/\s+/g, ' ').trim());
  ok(
    'la maîtrise du Feu en ligne avec son prix en un toucher',
    /Maîtrise de Feu niveau 0 · \+3 % par niveau/.test(r) && r.includes(PX + ' or'),
    r
  );
  a = await act();
  ok(
    'bouton « ACHETER FEU POUR ONDINE · ' + PX + ' OR »',
    a.t === 'ACHETER FEU POUR ONDINE · ' + PX + ' OR' && !a.off,
    a
  );
  const g0 = await G(() => __g().save.gold);
  await clic('#batV [data-a=action]');
  r = await G(() => ({ el: __g().elH('eau'), or: __g().save.gold }));
  a = await act();
  ok(
    'ACHETER : Ondine porte Feu, le prix est payé, le bouton dit « FEU PORTÉ ✓ » grisé',
    r.el === 'feu' && r.or === g0 - PX && a.t === 'FEU PORTÉ ✓' && a.off,
    [r, a]
  );
  await clic('#batV .fi-ch[data-ap=eau]');
  a = await act();
  ok('Eau (déjà achetée) : « PORTER EAU »', a.t === 'PORTER EAU' && !a.off, a);
  await clic('#batV [data-a=action]');
  r = await G(() => ({ el: __g().elH('eau'), or: __g().save.gold }));
  ok('PORTER : Ondine porte Eau, sans rien payer', r.el === 'eau' && r.or === g0 - PX, r);
  const m0 = await G(() => ({ L: __g().maL('eau'), or: __g().save.gold, P: __g().maPrix(1) }));
  await clic('#batV [data-a=mprix]');
  r = await G(() => ({ L: __g().maL('eau'), or: __g().save.gold }));
  ok('la maîtrise s’achète en un seul toucher (niveau +1, prix payé)', r.L === m0.L + 1 && r.or === m0.or - m0.P, [
    m0,
    r
  ]);
  await clic('#batV .fi-ch[data-ap=neutre]');
  r = await txt('#batV .fi-mai');
  ok('Neutre : pas de maîtrise', /pas de maîtrise/.test(r), r);
  // un héros pas à toi ne se choisit pas ici
  await clic('#batV .fi-it[data-fi=elec]');
  r = await txt('#batV .fi-nom');
  ok('un héros pas à toi ne se choisit pas au Hall des éléments', r === 'Ondine + Pistolet', r);
  // l'onglet Armes
  await clic('#batV .fi-seg [data-onglet=armes]');
  await W(700);
  r = await G(() => ({
    onglets: [...document.querySelectorAll('#batV .fi-seg button')].map(
      x => x.textContent + (x.classList.contains('on') ? '*' : '')
    ),
    nom: document.querySelector('#batV .fi-nom').textContent,
    liste: document.querySelectorAll('#batV .fi-it').length
  }));
  d = await diag();
  ok(
    'onglet Armes : « Pistolet* … » liste des six armes, l’arme en duo avec le héros',
    r.onglets.join() === 'Héros,Armes*' &&
      /^(Pistolet|Sniper|Assaut) \+ /.test(r.nom) &&
      r.liste === 6 &&
      d.quoi.type === 'duo',
    [r, d.quoi]
  );
  await clic('#batV .fi-it[data-fi=pistolet]');
  await clic('#batV .fi-ch[data-ap=bois]');
  a = await act();
  ok('arme : « ACHETER NATURE POUR LE PISTOLET · … »', /^ACHETER NATURE POUR LE PISTOLET · \d+ OR$/.test(a.t), a);
  await clic('#batV [data-a=action]');
  r = await G(() => ({ el: __g().wEl('pistolet'), h: __g().elH('eau') }));
  ok('l’élément acheté va à l’arme, pas au héros', r.el === 'bois' && r.h === 'eau', r);
  r = await tient();
  ok('onglet Armes tient dans 844 × 390', r.dedans && r.info && r.carte && r.bouton, r);

  // ================= 667 × 375 : les trois fiches tiennent
  await p.setViewportSize({ width: 667, height: 375 });
  await W(300);
  for (const [k, pg, sel, n] of [
    ['hall', 'heros', 'eau', 'héros'],
    ['hall', 'heros', 'sylve', 'héros pas à toi'],
    ['armes', 'armes', 'sniper', 'armes'],
    ['elem', 'heros', 'eau', 'éléments'],
    ['elem', 'armes', 'pistolet', 'éléments (armes)']
  ]) {
    await ouvre(k, pg, sel === 'sylve' ? 'bois' : sel);
    await W(600);
    r = await tient();
    ok(
      '667 × 375 : ' + n + ' tient sans défiler',
      r.dedans && r.info && r.carte && r.bouton && r.cadre[0] >= 100 && r.cadre[1] >= 130,
      r
    );
    if (k === 'hall' && sel === 'eau') await shot('fiche-heros-667');
  }
  await p.setViewportSize({ width: 844, height: 390 });
  await W(300);
  // la fiche pas à toi à la taille de l'iPhone
  await ouvre('hall', 'heros', 'bois');
  await W(600);
  r = await tient();
  ok('844 × 390 : héros pas à toi tient aussi', r.dedans && r.info && r.carte && r.bouton, r);

  // ================= une seule vitrine à la fois, pas de fuite
  const dn = await diag();
  ok('une seule vitrine ouverte à la fois', dn.canvas <= n0 + 2, [dn.canvas, n0]);
  ok('aucune erreur de page', errs.length === 0, errs.slice(0, 4));
  await b.close();
  console.log(bad ? bad + ' RATÉ(S)' : 'tout est vert');
  process.exit(bad ? 1 : 0);
})();
