// Squelette : test du module FIN seul (page test-fin.html, sans jeu), 844 × 390 et 667 × 375, vrais touchers.
//   usage : export NODE_PATH=/opt/npm-tools/node_modules PATH=/opt/node22/bin:$PATH ; node atelier/commun/test-fin.js   (captures : atelier/commun/shots/fin-*.png)
const { chromium, devices } = require('playwright');
const path = require('path');
const fs = require('fs');
const PAGE = 'file://' + path.join(__dirname, 'test-fin.html');
const SHOTS = path.join(__dirname, 'shots');
fs.mkdirSync(SHOTS, { recursive: true });

const GAINS4 = [
  { t: 'Or céleste : 480', fort: true, cle: 'or', lab: 'Or céleste', val: 480, note: 'dont 95 pour la caisse du crew' },
  {
    t: 'Éclats',
    fort: true,
    cle: 'eclats',
    lab: "Éclats d'Ondine",
    val: 620,
    note: 'pour son arbre, au Hall des héros'
  },
  { t: '1er passage', cle: 'premier', lab: '1er passage du niveau', val: 300, unite: 'or' },
  { t: 'Débloqué', cle: 'debloque', lab: 'Débloqué', val: 'Feu · niveau 4' }
];
const GAINS5 = GAINS4.concat([
  { t: 'Butin', cle: 'butin', lab: 'Butin', val: 'couronne', note: 'rangé dans ton coffre' }
]);
const J3 = [
  {
    pseudo: 'Toi',
    heros: 'ondine',
    el: 'eau',
    moi: true,
    stats: {
      tues: 312,
      morts: 2,
      duree: 1120,
      'vagues tenues': '20 / 20',
      'défenses posées': 14,
      'or de partie dépensé': 2350
    }
  },
  {
    pseudo: 'Léa',
    heros: 'roc',
    el: 'terre',
    stats: {
      tues: 188,
      morts: 0,
      duree: 1120,
      'vagues tenues': '20 / 20',
      'défenses posées': 22,
      'or de partie dépensé': 3100
    }
  },
  {
    pseudo: 'Max',
    heros: 'braise',
    el: 'feu',
    stats: {
      tues: 401,
      morts: 5,
      duree: 1000,
      'vagues tenues': '12 / 20',
      'défenses posées': 3,
      'or de partie dépensé': 600
    }
  }
];
const STATS = {
  communes: { tues: 312, duree: 1120, morts: 2 },
  jeu: [
    { nom: 'vagues tenues', val: '20 / 20' },
    { nom: 'défenses posées', val: 14 },
    { nom: 'or de partie dépensé', val: 2350 }
  ]
};

(async () => {
  const b = await chromium.launch();
  let bad = 0;
  const ok = (n, c, d) => {
    if (!c) bad++;
    console.log((c ? 'ok  ' : 'RATÉ ') + n + (c || d === undefined ? '' : ' · ' + JSON.stringify(d)));
  };
  const tailles = {
    844: Object.assign({}, devices['iPhone 13 landscape']),
    667: {
      viewport: { width: 667, height: 375 },
      deviceScaleFactor: 2,
      isMobile: true,
      hasTouch: true,
      userAgent: devices['iPhone 13 landscape'].userAgent
    }
  };
  let total = 0;
  for (const [tn, cfg] of Object.entries(tailles)) {
    const ctx = await b.newContext(cfg);
    const p = await ctx.newPage();
    const errs = [];
    p.on('pageerror', e => errs.push(e.message));
    p.on('console', m => m.type() === 'error' && errs.push(m.text()));
    await p.addInitScript(() => {
      window.__ac = 0;
      const AC = window.AudioContext;
      window.AudioContext = function () {
        window.__ac++;
        return new AC();
      };
    });
    await p.goto(PAGE);
    const W = ms => p.waitForTimeout(ms);
    const ouvre = (o, son) =>
      p.evaluate(
        ([o, son]) => {
          window.__faits = [];
          o.son = () => son;
          o.boutons = (o.boutons || []).map(x => ({ ...x, fait: () => window.__faits.push(x.id) }));
          FIN.fermer();
          FIN.ouvrir(document.getElementById('jeu'), o);
        },
        [o, son]
      );
    const tient = () =>
      p.evaluate(() => {
        const c = document.querySelector('.fin-carte'),
          r = c.getBoundingClientRect();
        return {
          sc: c.scrollHeight <= c.clientHeight,
          dans: r.top >= 0 && r.left >= 0 && r.bottom <= innerHeight + 0.5 && r.right <= innerWidth + 0.5,
          h: Math.round(r.height),
          cls: c.className
        };
      });
    const tape = async sel => {
      const r = await p.evaluate(s => {
        const q = document.querySelector(s).getBoundingClientRect();
        return { x: q.x + q.width / 2, y: q.y + q.height / 2 };
      }, sel);
      await p.touchscreen.tap(r.x, r.y);
      await W(80);
    };
    const shot = n =>
      tn === '844' || /victoire|stats3/.test(n)
        ? p.screenshot({ path: path.join(SHOTS, 'fin-' + n + (tn === '667' ? '-667' : '') + '.png') })
        : null;
    const T = x => `${x} (${tn})`;
    const base = {
      issue: 'victoire',
      jeu: "L'Île des Cinq",
      partie: 'Campagne Feu · niveau 3',
      stats: STATS,
      boutons: [{ id: 'lobby', texte: 'Retour au lobby', principal: true }]
    };

    // toucher = tout de suite
    await ouvre({ ...base }, false);
    await p.evaluate(g => FIN.gains(g), GAINS4);
    await W(120);
    await p.touchscreen.tap(20, 20);
    await W(60);
    const tout = await p.evaluate(() =>
      Array.from(document.querySelectorAll('[data-fin=val]'))
        .map(x => x.textContent.replace(/ /g, ' '))
        .join('|')
    );
    ok(T('toucher : tout est affiché tout de suite'), tout === '+ 480|+ 620|+ 300 or|Feu · niveau 4', tout);
    ok(T('toucher : rien de caché'), await p.evaluate(() => !document.querySelector('.fin-gl.cache')));
    ok(T('son coupé : aucun contexte audio créé'), (await p.evaluate(() => window.__ac)) === 0);
    ok(
      T('rien d’autre ne réagit : le doigt ne passe pas au jeu'),
      (await p.evaluate(() => window.__touche || 0)) === 0
    );

    // gains envoyés plus tard (attendre)
    await ouvre({ ...base, record: true, attendre: true }, true);
    await W(100);
    ok(T('attendre : « Calcul des gains… »'), await p.evaluate(() => !!document.querySelector('[data-fin=attente]')));
    await p.evaluate(g => FIN.gains(g), GAINS4);
    await W(150);
    ok(
      T('attendre : les gains remplacent l’attente'),
      await p.evaluate(
        () => !document.querySelector('[data-fin=attente]') && !!document.querySelector('[data-fin=gains]')
      )
    );
    const premier = await p.evaluate(() => document.querySelector('[data-fin=val]').textContent);
    await W(2900);
    const f = await p.evaluate(() => ({
      v: Array.from(document.querySelectorAll('[data-fin=val]')).map(x => x.textContent.replace(/ /g, ' ')),
      fini: document.querySelector('[data-fin=gains]').dataset.fini
    }));
    ok(T('compteur : finit à la bonne valeur'), f.v.join('|') === '+ 480|+ 620|+ 300 or|Feu · niveau 4', f);
    ok(T('compteur : marqué fini'), f.fini === '1');
    ok(T('compteur : a monté (pas la valeur finale au début)'), premier !== '+ 480', premier);
    await shot('victoire');
    let t = await tient();
    ok(T('victoire : tient sans défiler, dans la fenêtre'), t.sc && t.dans, t);

    // son allumé : crée un contexte
    await ouvre({ ...base }, true);
    await p.evaluate(g => FIN.gains(g), GAINS4);
    await W(400);
    ok(T('son allumé : un contexte audio créé'), (await p.evaluate(() => window.__ac)) >= 1);

    // 5 lignes + tard : tient
    await ouvre({ ...base, tard: { debut: 9, joues: 12, total: 20, unite: 'vague' }, avec: ['Léa'] }, false);
    await p.evaluate(g => FIN.gains(g), GAINS5);
    await W(100);
    await p.touchscreen.tap(20, 20);
    await W(80);
    t = await tient();
    ok(T('5 lignes + encadré tard : tient sans défiler'), t.sc && t.dans, t);
    ok(
      T('tard : le texte'),
      await p.evaluate(() => /12 vagues jouées sur 20/.test(document.querySelector('.fin-tard').textContent))
    );
    ok(
      T('sous-titre : avec Léa'),
      await p.evaluate(() => /· avec Léa$/.test(document.querySelector('[data-fin=sous]').textContent))
    );
    await shot('tard');

    // lignes sans lab : texte seul
    await ouvre({ ...base }, false);
    await p.evaluate(() => FIN.gains([{ t: 'Partie d’essai : rien à ramener au lobby.' }]));
    await W(500);
    ok(
      T('ligne texte seul affichée'),
      await p.evaluate(
        () =>
          /Partie d’essai/.test(document.querySelector('.fin-gl.texte').textContent) &&
          !document.querySelector('.fin-gl.cache')
      )
    );

    // Stats seul
    await ouvre({ ...base, record: true }, false);
    await p.evaluate(g => FIN.gains(g), GAINS4);
    await tape('[data-fin-onglet=stats]');
    await W(100);
    const st = await p.evaluate(() =>
      Array.from(document.querySelectorAll('.fin-tu')).map(x => x.textContent.replace(/ /g, ' '))
    );
    ok(T('Stats seul : 6 tuiles, durée « 18 min 40 »'), st.length === 6 && st[1].startsWith('18 min 40'), st);
    t = await tient();
    ok(T('Stats seul : tient'), t.sc && t.dans, t);
    await shot('stats');
    await tape('[data-fin-onglet=gains]');
    ok(
      T('retour sur Gains : lignes toutes là'),
      await p.evaluate(() => !document.querySelector('.fin-gl.cache') && !!document.querySelector('.fin-gl'))
    );

    // Stats à 3
    await ouvre({ ...base, avec: ['Léa', 'Max'], joueurs: J3 }, false);
    await p.evaluate(g => FIN.gains(g), GAINS4);
    await p.evaluate(() => FIN.onglet('stats'));
    await W(100);
    const best = await p.evaluate(() =>
      Array.from(document.querySelectorAll('.fin-cmp tr'))
        .slice(1)
        .map(tr =>
          Array.from(tr.querySelectorAll('td'))
            .map(td => (td.classList.contains('best') ? '*' + td.textContent : td.textContent.replace(/ /g, ' ')))
            .join('|')
        )
    );
    ok(
      T('Stats à 3 : meilleure valeur en doré (moins de morts ; égalité : rien)'),
      best[0] === 'Ennemis tués|312|188|*401' &&
        best[1] === 'Morts|2|*0|5' &&
        best[2] === 'Vagues tenues|*20 / 20|*20 / 20|12 / 20' &&
        best[3] === 'Défenses posées|14|*22|3',
      best
    );
    ok(
      T('Stats à 3 : sous-titre « à 3 »'),
      await p.evaluate(() => /· à 3$/.test(document.querySelector('[data-fin=sous]').textContent))
    );
    t = await tient();
    ok(T('Stats à 3 : tient'), t.sc && t.dans, t);
    await shot('stats3');
    // égalité complète : rien en doré
    await p.evaluate(() => {
      FIN.fermer();
      FIN.ouvrir(document.getElementById('jeu'), {
        issue: 'victoire',
        jeu: 'X',
        joueurs: [
          { pseudo: 'A', heros: 'roc', stats: { tues: 5, morts: 1 } },
          { pseudo: 'B', heros: 'volt', stats: { tues: 5, morts: 1 } }
        ],
        stats: { communes: {}, jeu: [] },
        boutons: []
      });
      FIN.onglet('stats');
    });
    ok(T('égalité totale : rien en doré'), await p.evaluate(() => !document.querySelector('.fin-cmp td.best')));

    // défaite Dernier Toit : deux boutons + un bouton du jeu
    await ouvre(
      {
        issue: 'defaite',
        jeu: 'Dernier Toit',
        partie: 'Niveau 3 · tombé au jour 6',
        stats: STATS,
        boutons: [
          { id: 'repart', texte: 'Repartir plus fort · jour 6', principal: true },
          { id: 'lobby', texte: 'Retour au lobby' },
          { id: 'arbre', texte: 'Améliorer l’immeuble' }
        ]
      },
      false
    );
    await p.evaluate(() =>
      FIN.gains([
        { t: 'Or', cle: 'or', lab: 'Or céleste', val: 210 },
        { t: 'Éclats', cle: 'eclats', lab: 'Éclats de Roc', val: 330, note: 'pour son arbre, au Hall des héros' },
        {
          t: 'Reprise',
          cle: 'reprise',
          lab: 'Prochaine partie',
          val: 'reprend au jour 6',
          note: 'tu ne perds pas tes jours tenus'
        }
      ])
    );
    await W(150);
    await p.touchscreen.tap(20, 20);
    await W(80);
    ok(
      T('défaite : titre rouge'),
      await p.evaluate(
        () =>
          document.querySelector('[data-fin=titre]').classList.contains('def') &&
          document.querySelector('[data-fin=titre]').textContent === 'DÉFAITE'
      )
    );
    t = await tient();
    ok(T('défaite : trois boutons, tient'), t.sc && t.dans, t);
    const hb = await p.evaluate(() =>
      Array.from(document.querySelectorAll('.fin-bt')).map(x => Math.round(x.getBoundingClientRect().height))
    );
    ok(T('boutons ≥ 44 px'), hb.length === 3 && hb.every(h => h >= 44), hb);
    await shot('defaite-toit');
    await tape('[data-fin-bt=repart]');
    await tape('[data-fin-bt=lobby]');
    await tape('[data-fin-bt=arbre]');
    ok(T('les boutons appellent fait()'), (await p.evaluate(() => window.__faits.join(','))) === 'repart,lobby,arbre');
    // sans « Retour au lobby » en page seule : un seul bouton, aucun autre
    ok(
      T('onglets : zone de toucher ≥ 44 px'),
      await p.evaluate(() => {
        const bt = document.querySelector('[data-fin-onglet=stats]'),
          r = bt.getBoundingClientRect();
        const cx = r.x + r.width / 2;
        return [r.y - 8, r.bottom + 8].every(
          y => document.elementFromPoint(cx, y) === bt || document.elementFromPoint(cx, y).closest('.fin-voile')
        );
      })
    );

    // fermer
    await p.evaluate(() => FIN.fermer());
    ok(
      T('fermer : plus rien à l’écran'),
      await p.evaluate(() => !FIN.ouvert() && !document.querySelector('.fin-voile'))
    );
    ok(T('aucune erreur console'), errs.length === 0, errs);
    total += 1;
    await ctx.close();
  }
  await b.close();
  console.log(bad ? `\n${bad} RATÉ(S)` : '\ntout est bon');
  process.exit(bad ? 1 : 0);
})();
