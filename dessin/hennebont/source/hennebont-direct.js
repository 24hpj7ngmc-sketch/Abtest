// Hennebont vivante dans le Direct : la ville, et 30 secondes de sa vie enregistrées (vie.js), en boucle. La vraie vie sans fin est dans vivante/.
MODELS['ville.hennebont.vivante'] = () => {
  //: Maintenant elle vit : voitures, bus, train, bateaux, habitants, chiens, cygnes et goélands. Zoome avec deux doigts pour les voir de près.
  const r = MODELS['ville.hennebont'](),
    V = VIE(null, MODELS['ville.hennebont'].outils, {}),
    D = 30,
    N = D * 12,
    pres = (L, n) => L.filter(o => o.vu).sort((a, b) => Math.hypot(a.x - 60, a.z + 120) - Math.hypot(b.x - 60, b.z + 120)).slice(0, n),
    tous = [],
    prendre = (nom, L, forme, teintes) => L.forEach((o, i) => {
      const b = K.make(3), c = teintes ? teintes[Math.floor(o.teinte * teintes.length * 0.9999)] : 0xffffff;
      for (const it of forme(o).items) b.items.push(it.o.c === 0xffffff ? { ...it, o: { ...it.o, c } } : it);
      const n = nom + ' ' + (i + 1);
      r.parts.push({ name: n, b, pivot: [0, 0, 0] });
      tous.push({ n, o, T: [] });
    });
  for (let i = 0; i < 200; i++) V.avance(0.05, 15);
  prendre('voiture', pres(V.voitures.filter(c => c.genre !== 'bus'), 46), o => ETRES.voiture(o.genre), ETRES.CARROS);
  prendre('bus', V.voitures.filter(c => c.genre === 'bus').slice(0, 3), () => ETRES.voiture('bus'));
  prendre('habitant', pres(V.habitants, 44), () => ETRES.habitant(), ETRES.HABITS);
  prendre('chien', pres(V.animaux.filter(a => a.genre === 'chien'), 6), () => ETRES.chien(), ETRES.POILS);
  prendre('goéland', V.oiseaux.filter(o => o.genre === 'goeland').slice(0, 10), () => ETRES.goeland());
  prendre('cygne', V.oiseaux.filter(o => o.genre === 'cygne').slice(0, 5), () => ETRES.nageur('cygne'));
  prendre('bateau', V.bateaux.slice(0, 3), o => ETRES.bateau(o.genre), ETRES.HABITS);
  prendre('train', V.train, o => ETRES.train(o.tete));
  for (let i = 0; i < N; i++) {
    for (const q of tous) {
      const o = q.o, p = q.T[i - 1];
      let a = o.ry + (o.genre === 'train' && (o.i === 0) !== V.train[0].x > V.train[1].x ? Math.PI : 0);
      if (p) a = p[3] + Math.atan2(Math.sin(a - p[3]), Math.cos(a - p[3]));
      const c = v => Math.round(v * 100) / 100, saut = p && Math.hypot(o.x - p[0], o.z - p[2]) > 6;
      if (saut) p[4] = 0;
      q.T.push([c(o.x), c(o.y), c(o.z), c(a), o.vu && !saut && i && i < N - 1 ? o.taille || 1 : 0]);
    }
    for (let k = 0; k < 2; k++) V.avance(D / N / 2, 15);
  }
  r.scenes = [{ nom: 'La ville vit', duree: D, pose: t => { const i = Math.min(N - 1, Math.round((t / D) * N)); return Object.fromEntries(tous.map(q => [q.n, { p: q.T[i].slice(0, 3), r: [0, q.T[i][3], 0], s: Array(3).fill(q.T[i][4]) }])); } }];
  return r;
};
