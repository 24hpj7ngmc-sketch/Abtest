// Banc d'équilibre, mode « Ils s'échappent » : un joueur simulé (reste sur le toit, vise le plus proche, tire avec une précision donnée,
// se sert de son héros, achète dans l'arbre et pose ses tourelles entre deux jours) joue des parties à la suite en gardant son argent et
// ses cases d'une partie à l'autre, comme un vrai joueur qui revient. On note le jour atteint à chaque partie et la partie de la première victoire.
//   node tests/banc.js [précision 0,6] [parties 8] [graine 1]          (≈ quelques minutes ; ne vérifie rien : un banc, pas un test)
const fs = require('fs'),
  vm = require('vm'),
  path = require('path');
// Options (variables d'environnement) : FX=1 le joueur simulé ramasse toutes les orbes (au bout de 2 s) et choisit 1 effet parmi 3 au hasard (chantier effets) ;
// DIFF=0.07 règle DIFF_PAR_JOUR (la vie des zombies × (1 + DIFF × (jour − 1)) : regles/effets.js)
let SRC = fs.readFileSync(path.join(__dirname, '..', 'regles.js'), 'utf8');
if (process.env.DIFF !== undefined) SRC = SRC.replace(/const DIFF_PAR_JOUR = [0-9.]+;/, 'const DIFF_PAR_JOUR = ' + +process.env.DIFF + ';');
const FX = process.env.FX === '1';
const PREC = +process.argv[2] || 0.6,
  PARTIES = +process.argv[3] || 8,
  GRAINE = +process.argv[4] || 1;
const c = { console, Math };
vm.createContext(c);
vm.runInContext(
  SRC + ';this.A={newRun,step,startDay,H,BX,BZ,NODES,nodeCost,derive,SLOTS,slotOn,buildTurrets,useHeroSkill,useHeroUlt,HELI,eyeP,TKEYS,ZT,NLV,EFFETS,fxMaj}',
  c
);
const A = c.A;
// un hasard à soi, pour les erreurs de visée
let g = GRAINE * 7919;
const rnd = () => {
  g = (g * 16807) % 2147483647;
  return g / 2147483647;
};
const save = { cash: 0, lv: { root: 1 }, layout: {}, mode: 'out', hero: 'feu', weap: 'fusil' };
// achète tout ce qui est abordable, les moins chers d'abord, puis pose les tourelles (toit, puis couloirs) selon les types débloqués
function achats(S) {
  let acheté = true;
  while (acheté) {
    acheté = false;
    const L = save.lv,
      cand = A.NODES.filter(
        n => (L[n.id] || 0) < n.max && (!n.req || (L[n.req] || 0) > 0) && A.nodeCost(n, L[n.id] || 0) <= save.cash
      ).sort((a, b) => A.nodeCost(a, L[a.id] || 0) - A.nodeCost(b, L[b.id] || 0));
    if (cand.length) {
      const n = cand[0];
      save.cash -= A.nodeCost(n, L[n.id] || 0);
      L[n.id] = (L[n.id] || 0) + 1;
      acheté = true;
    }
  }
  S.P = A.derive(save.lv);
  const types = A.TKEYS.filter(t => S.P[t] && S.P[t].on),
    emp = A.SLOTS.filter(s => A.slotOn(S.P, s, 'out') && (s.k === 'toit' || s.k === 'int'));
  save.layout = {};
  let k = 0;
  for (const s of emp) {
    if (k >= S.P.turrets) break;
    const ty = types[k % types.length];
    if (s.k === 'int' && ty === 'mo') continue;
    save.layout[s.id] = ty;
    k++;
  }
  S.save.layout = save.layout;
  A.buildTurrets(S);
}
// une partie : le jour atteint, victoire ou non
function partie(n) {
  const S = A.newRun(save, 1, GRAINE * 1000 + n);
  S.save = save;
  Object.assign(S.p, { x: 2, z: -A.BZ + 0.55, y: A.H });
  // effets : le module (sans affichage) ; les orbes sont ramassées 2 s après leur chute, 1 choix au hasard parmi 3 (le hasard du banc, pas celui de la partie)
  const E = A.EFFETS.creer({ hasard: rnd, propres: [{ k: 'ville', ic: 'v', nom: 'Ville', d: 'x', r: 'r', v: 0.15, max: 0.6 }, { k: 'masse', ic: 'm', nom: 'Masse', d: 'x', r: 'c', v: 0.3 }], applique: k => A.fxMaj(S, k, E.total(k)) });
  const parJour = [];
  let attente = 0;
  let t = 0,
    jourT = 0,
    bloque = false;
  const t0 = Date.now();
  while (S.phase !== 'dead' && S.phase !== 'won') {
    if (S.phase === 'prep') {
      achats(S);
      A.startDay(S);
      jourT = 0;
    }
    if (S.phase === 'rescue') Object.assign(S.p, { x: A.HELI[0], z: A.HELI[1], y: A.H });
    // la cible : d'abord ce qui est monté sur le toit (à moins de 14 m), sinon le fuyard le plus avancé vers le bout d'une rue, à portée
    // de 90 m ; le joueur se porte au bord du toit, du côté de sa cible (il peut se pencher : eyeP)
    const Z = S.z;
    let best = -1,
      bs = 1e9;
    for (let k = 0; k < S.nAct; k++) {
      const i = S.act[k],
        st = Z.st[i];
      if (st === 0 || st === 7 || (st === 3 && Z.lv[i] < A.NLV)) continue;
      let sc;
      if (st === 3) sc = Math.hypot(Z.x[i] - S.p.x, Z.z[i] - S.p.z) < 14 ? Math.hypot(Z.x[i] - S.p.x, Z.z[i] - S.p.z) - 1000 : 1e9;
      else {
        // près de la façade (hall, balcons) : caché par le parapet
        const r = Math.max(Math.abs(Z.x[i]), Math.abs(Z.z[i]));
        if (r < A.BX + 6 || r > 120) continue;
        sc = 120 - r;
      }
      if (sc < bs) {
        bs = sc;
        best = i;
      }
    }
    let yaw = S.p.yaw,
      pitch = S.p.pitch;
    if (best >= 0 && Z.st[best] !== 3) {
      const dx = Z.x[best],
        dz = Z.z[best];
      if (Math.abs(dz) >= Math.abs(dx)) {
        S.p.z = Math.sign(dz) * (A.BZ - 0.45);
        S.p.x = Math.max(-8, Math.min(8, dx * 0.3));
      } else {
        S.p.x = Math.sign(dx) * (A.BX - 0.45);
        S.p.z = Math.max(-8, Math.min(8, dz * 0.3));
      }
    }
    if (best >= 0) {
      // trois passes : l'œil se penche par-dessus le parapet quand on regarde vers le bas (eyeP), ce qui change l'origine de la balle
      const sd = (1 - PREC) * 0.06;
      for (let passe = 0; passe < 3; passe++) {
        const o = A.eyeP(S.p),
          dx = Z.x[best] - o[0],
          dz = Z.z[best] - o[2],
          dy = Z.y[best] + 1 - o[1];
        yaw = Math.atan2(-dx, -dz);
        pitch = Math.atan2(dy, Math.hypot(dx, dz));
        S.p.yaw = yaw;
        S.p.pitch = pitch;
      }
      yaw += (rnd() - 0.5) * 2 * sd;
      pitch += (rnd() - 0.5) * 2 * sd;
    }
    S.p.yaw = yaw;
    S.p.pitch = pitch;
    if (S.phase === 'day' && S.hero) {
      if (S.hab <= 0 && best >= 0) A.useHeroSkill(S);
      if (S.ult >= 1) A.useHeroUlt(S);
    }
    A.step(S, 1 / 30, { f: 0, r: 0, yaw, pitch, fire: best >= 0 });
    if (FX && S.orbes.length) {
      attente += 1 / 30;
      if (attente > 2) {
        attente = 0;
        const o = S.orbes[0];
        S.orbes.shift();
        S.fxN++;
        parJour[S.day] = (parJour[S.day] || 0) + 1;
        E.proposer(1, '');
        E.choisir(Math.floor(rnd() * 3));
      }
    }
    S.ev.length = 0;
    t += 1 / 30;
    if (S.phase === 'day') jourT += 1 / 30;
    if (jourT > 900) {
      bloque = true;
      break;
    }
  }
  return {
    jour: S.day,
    gagne: S.phase === 'won',
    fin: S.why || (bloque ? 'bloqué (jour de plus de 15 min)' : ''),
    min: Math.round(t / 60),
    s: Math.round((Date.now() - t0) / 1000),
    tues: S.kills,
    effets: E.pris,
    orbes: parJour.slice(1).map(n => n || 0).join(' ')
  };
}
let premiere = 0;
for (let n = 1; n <= PARTIES; n++) {
  const r = partie(n);
  console.log(
    'partie ' +
      n +
      ' : ' +
      (r.gagne ? 'VICTOIRE' : 'défaite au jour ' + r.jour + (r.fin ? ' (' + r.fin + ')' : '')) +
      ' · ' +
      r.min +
      ' min de jeu · ' +
      r.tues +
      ' tués · ' +
      r.s +
      ' s de calcul · argent ' +
      Math.round(save.cash) +
      (FX ? ' · effets ' + r.effets + ' (orbes par jour : ' + r.orbes + ')' : '')
  );
  if (r.gagne && !premiere) {
    premiere = n;
    break;
  }
}
console.log(
  premiere
    ? 'victoire à la ' + premiere + 'e partie (précision ' + PREC + ')'
    : 'pas de victoire en ' + PARTIES + ' parties (précision ' + PREC + ')'
);
