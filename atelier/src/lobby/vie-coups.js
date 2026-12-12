// [lobby/vie-coups.js] (le livre, lot 1) On peut taper les villageois, mais ils s'en souviennent. Un tir ou une compétence qui touche un villageois (lobby/combat.js : vieCibles, cbHurt → vieCoup) :
// il sursaute, proteste, s'enfuit ; personne ne meurt, personne ne perd de vie (aucun chiffre de dégâts). Il boude (il te tourne le dos, refuse de te parler, la marchande vend plus cher),
// ceux qui l'ont vu t'en veulent, ses collègues l'apprennent quelques minutes plus tard, et une quête de pardon s'ouvre dans sa fiche (lobby/vie-fiche.js). Trop de coups : « la brute du village ».
// La nuit, un garde qui te voit frapper siffle et te suit (Proposition : VIE_T.coups.gardes). Tous les chiffres : VIE_T.coups et VIE_T.amitie (lobby/vie-village.js).
// les villageois que le tir peut toucher : un cylindre debout, comme un joueur
function vieCibles() {
  const L = [];
  if (!vieOn() || typeof PAY !== 'object' || !PAY.pnj) return L;
  for (const N of PAY.pnj)
    if (N.P && N.g.visible)
      L.push({ k: 'pnj', ref: N, id: 'v' + N.P.id, x: N.x, y: N.y, z: N.z, r: 0.42, h: 1.78, tete: 1.3 });
  return L;
}
function vieCoup(N, o, el) {
  const p = N && N.P;
  if (!p || !vieOn()) return;
  const now = performance.now(),
    t = Date.now(),
    C = VIE_T.coups,
    A = VIE_T.amitie,
    s = vieS();
  if (typeof cbBurst === 'function') cbBurst(N.x, N.y + 1.3, N.z, el || 'feu', 3, 0.5);
  if (typeof l4Evt === 'function') l4Evt('moque'); // (le livre, lot 4) un compagnon se moque
  if (now < (N.vcoupT || 0)) return; // une rafale, les plombs d'un même tir : un seul coup
  N.vcoupT = now + 1200;
  // il sursaute, proteste, s'enfuit
  N.vsaut = now + 550;
  if (!N.fixe) N.vf = now + C.fuite * 1000;
  N.vsal = N.vmerci = 0;
  if (o && (o.kx || o.kz) && !N.fixe) {
    N.x += (o.kx || 0) * 0.5;
    N.z += (o.kz || 0) * 0.5;
  }
  vieBulle(N, vieTexte(vieTire(VIE_DIT.coup), p), 2800);
  SND.play('hit');
  // il s'en souvient, il boude, sa quête de pardon s'ouvre
  const m = vieMem(p);
  m.k = (m.k || 0) + 1;
  m.kt = t;
  m.b = t + C.boude * 3.6e6;
  if (!m.q) m.q = { t, j: p.j, aide: 0 };
  vieAmitie(p, A.coup, 'coup');
  // la rancune se répand : ceux qui l'ont vu tout de suite, ses collègues dans quelques minutes
  let temoin = null,
    garde = null;
  const nuit = typeof rnVieNuit === 'function' && rnVieNuit();
  for (const M of PAY.pnj) {
    if (M === N || !M.P || !M.g.visible) continue;
    const d = Math.hypot(M.x - N.x, M.z - N.z);
    if (d < C.temoins && !vieBoude(M.P)) {
      const mm = vieMem(M.P);
      if ((mm.r || 0) < t) vieAmitie(M.P, A.temoin);
      mm.r = t + C.boude * 3.6e6;
      mm.rq = p.n;
      if (!temoin) temoin = M;
    }
    if (C.gardes && nuit && (M.P.j === 'garde' || M.P.j === 'veille') && d < C.gardeVoit && !garde) garde = M;
  }
  if (!Array.isArray(s.rum)) s.rum = [];
  s.rum.push({ p: p.id, t: t + C.rumeur * 60000 });
  if (garde) {
    // le garde siffle et te suit
    garde.vsiffle = now + 1600;
    garde.vsuit = now + C.gardeSuit * 1000;
    SND.play('sifflet');
    setTimeout(() => vieBulle(garde, vieTexte(vieTire(VIE_DIT.sifflet), garde.P), 3200), 900);
  } else if (temoin)
    setTimeout(() => {
      if (temoin.P && vieOn()) vieBulle(temoin, vieTexte(vieTire(VIE_DIT.temoin), temoin.P, { autre: p.n }), 3000);
    }, 2900);
  // la brutalité
  const avant = vieBrute();
  vieBrutalite();
  s.br.n += 1;
  vieEv('coup');
  if (!avant && vieBrute()) vieDire('Tu es devenu la brute du village : ils te fuient, et l’humeur baisse', '');
  else if (m.k === 1 || now > (VV.boudeT || 0)) {
    toast(p.n + ' boude. Sa fiche dit comment te faire pardonner');
    toastT = 4;
  }
  VV.boudeT = now + 20000;
  VV.hu = null;
  persist();
  if (typeof vieFicheSync === 'function') vieFicheSync();
}
