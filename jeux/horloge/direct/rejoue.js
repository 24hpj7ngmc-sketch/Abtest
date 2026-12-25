// La partie enregistrée, pour l'étape Simulation du Studio : MODELS['map.horloge'].film() rend la recette et ses poses (12 par seconde).
// Les nombres : 9 suites par pièce (rotation, position, taille, en centièmes), en écarts d'une image à l'autre, écrits par enregistre.js.
MODELS['map.horloge'].film = () => {
  const { parts, morceaux } = corpsPartie(ENR.champ.map(([cle, el]) => ({ cle, el }))),
    N = ENR.n,
    A = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_',
    I = {},
    P = {};
  for (let i = 0; i < 64; i++) I[A[i]] = i;
  let o = 0;
  const lire = () => {
    for (let v = 0, d = 0; ; d += 5) {
      const c = I[ENR.t[o++]];
      v += (c & 31) * 2 ** d;
      if (c < 32) return v % 2 ? -(v + 1) / 2 : v / 2;
    }
  };
  for (const nom of ENR.noms) {
    const V = (P[nom] = []);
    for (let c = 0; c < 9; c++) {
      const T = new Float32Array(N);
      for (let i = 0, v = 0, z = 0; i < N; i++) {
        if (z) z--;
        else {
          const e = lire();
          if (e) v += e;
          else z = lire() - 1;
        }
        T[i] = v / 100;
      }
      V.push(T);
    }
  }
  const D = N / 12;
  return {
    parts,
    morceaux,
    cadre: { tx: 0, ty: 2, tz: 0, d: 150 },
    scenes: [{
      nom: 'La partie', duree: D,
      pose: t => {
        const x = Math.max(0, Math.min(N - 1.001, t * 12)), i = Math.floor(x), f = x - i, q = {};
        for (const nom in P) {
          const V = P[nom],
            // un champion qui revient, un tir, un rouage neuf : pas de glissement d'un endroit à l'autre
            saute = [3, 4, 5].some(c => Math.abs(V[c][i + 1] - V[c][i]) > 2) || (V[6][i] === 0) !== (V[6][i + 1] === 0),
            v = V.map(T => (saute ? T[i] : T[i] + (T[i + 1] - T[i]) * f));
          q[nom] = { r: v.slice(0, 3), p: v.slice(3, 6), s: v.slice(6) };
        }
        return q;
      }
    }]
  };
};
