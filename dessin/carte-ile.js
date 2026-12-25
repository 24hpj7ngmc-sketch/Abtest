// Le relief et le plan de la carte de l'île (l'Accueil de l'Atelier, src/js/13-carte.js), relevés dans le vrai jeu : dessin/src/carte-ile.json.
// À refaire quand l'île du jeu change (relief, chemins, place des bâtiments) :
//   (cd atelier && ./mktest.sh) puis node dessin/carte-ile.js, puis python3 dessin/fabriquer.py
// Il ouvre la page de test du jeu sur une île d'essai au maximum (le plan G, lobby/planG.js), sans dessiner, et lit le sol (terrM), la place et le
// nom des bâtiments (save.vil, CAT) et les places libres (PLANG_LIBRES). Rien n'est écrit dans le jeu.
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const PAS = 14, // mètres entre deux points du relevé
  N = 73; // points par côté (impair : un point au centre de l'île)
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await (await b.newContext({ viewport: { width: 844, height: 390 } })).newPage();
  await p.addInitScript(() => {
    const S = { shards: 300, lv: {}, hwAll: 1, dev: false, devOk: true, gold: 1240 },
      L = {
        'ile5-nom': 'Carte',
        'ile5-save': S,
        'ile5-essais': [{ id: 'e1', sorte: 'mien', depart: 'max', code: '', nom: 'Essai 1', cree: Date.now() }],
        'ile5-actif': 'e1',
        'ile5-slot/vraie/ile5-save': S,
        'ile5-apres': { max: 1 }
      };
    if (!localStorage.getItem('ile5-nom')) for (const k in L) localStorage.setItem(k, typeof L[k] === 'string' ? L[k] : JSON.stringify(L[k]));
    window.__norender = true;
    window.__nuage = false;
  });
  await p.goto('file://' + path.resolve(__dirname, '../atelier/construit/test3d.html'));
  await p.waitForFunction(() => typeof __g === 'function' && __g().save && __g().LB.on, null, { timeout: 40000 });
  await p.waitForTimeout(4000);
  const d = await p.evaluate(
    ([PAS, N]) => {
      const g = __g(),
        a = g.terrM.geometry.attributes,
        P = a.position,
        C = a.color,
        M = new Map(),
        cle = (x, z) => Math.round(x / PAS) + ',' + Math.round(z / PAS);
      // la couleur d'un point : la moyenne des sommets du sol autour de lui
      for (let i = 0; i < P.count; i++) {
        const k = cle(P.array[3 * i], P.array[3 * i + 2]),
          m = M.get(k) || [0, 0, 0, 0];
        for (let j = 0; j < 3; j++) m[j] += C.array[3 * i + j];
        m[3]++;
        M.set(k, m);
      }
      const h = [],
        c = [];
      for (let j = 0; j < N; j++)
        for (let i = 0; i < N; i++) {
          const x = (i - (N - 1) / 2) * PAS,
            z = (j - (N - 1) / 2) * PAS,
            m = M.get(cle(x, z));
          h.push(Math.round(g.hAt(x, z) * 10) / 10);
          c.push(m ? m.slice(0, 3).map(v => Math.round((255 * v) / m[3])) : null);
        }
      return {
        rayon: g.RI,
        h,
        c,
        bats: g.save.vil.filter(B => g.CAT[B.t] && g.CAT[B.t].up).map(B => ({ m: g.CAT[B.t].m, n: g.CAT[B.t].n, x: Math.round(B.x), z: Math.round(B.z), r: Math.round(B.r * 100) / 100 })),
        libres: g.PLANG_LIBRES,
        forets: g.PLANG_FORETS.map(f => f.slice(0, 4)),
        routes: (g.ROADS ? g.ROADS.edges : []).map(e => [e.ax, e.az, e.bx, e.bz].map(Math.round))
      };
    },
    [PAS, N]
  );
  await b.close();
  // le sol en base64 : par point, la hauteur (× 1,6, décalée de 60) et la couleur
  const o = Buffer.alloc(d.h.length * 4);
  d.h.forEach((v, i) => {
    const c = d.c[i] || [0, 0, 0];
    o.set([Math.max(0, Math.min(255, Math.round(v * 1.6) + 60)), ...c.map(x => Math.max(0, Math.min(255, x)))], i * 4);
  });
  delete d.h;
  delete d.c;
  const f = path.join(__dirname, 'src/carte-ile.json');
  fs.writeFileSync(f, JSON.stringify(Object.assign({ pas: PAS, n: N, sol: o.toString('base64') }, d)) + '\n');
  console.log('carte-ile.json :', fs.statSync(f).size, 'octets ·', d.bats.length, 'bâtiments ·', d.routes.length, 'chemins · rayon', d.rayon);
})();
