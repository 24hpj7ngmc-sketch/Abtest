// [interface/stats.js] Squelette : ce que la fin de partie a besoin de savoir : les vagues jouées par CE joueur (rejoindre en cours de partie), ses stats (tués, morts, défenses posées, or dépensé), et ce que les joueurs s'envoient à la fin.
// Rien ici ne change les règles : tout est compté en regardant la partie (sauf `sim.kBy`, un compteur de plus dans regles/boucle.js).
// ---------- les vagues jouées : une vague compte si le joueur était là quand elle a démarré ----------
// jou.prep : la dernière vague dont j'ai vu la préparation (-1 = aucune, ou je viens d'arriver) ; jou.w : les vagues que j'ai vues démarrer ; jou.bk : les boss tués pendant elles
const jou = { prep: -1, w: [], bk: 0, cur: -1, v0: null }; // v0 : ce que j'ai vu de la partie à mon arrivée ({ wave, phase }) ; arrivé après le début d'une vague : en retard
const stat = { morts: 0, down: false, sp: {}, df: {}, fs: null, dernier: null };
function jouReset() {
  jou.prep = -1;
  jou.w = [];
  jou.bk = 0;
  jou.cur = -1;
  jou.v0 = null;
}
function statReset() {
  jouReset();
  stat.morts = 0;
  stat.down = false;
  stat.sp = {};
  stat.df = {};
  stat.fs = null;
  stat.dernier = null;
  if (net.room) net.room.presence({ fs: null }).catch(() => {});
}
// à chaque image, après l'avancée de la partie
function statTick() {
  if (!running || !sim || sim.over) return;
  const d = sim.hero.down > 0;
  if (d && !stat.down) stat.morts++;
  stat.down = d;
  // chez un invité, rien ne compte avant le premier instantané de l'hôte (avant, la partie locale est vide)
  if (sim.client && !net.lastS) return;
  if (!jou.v0) jou.v0 = { wave: sim.wave, phase: sim.phase };
  if (sim.phase === 'prep') jou.prep = sim.wave;
  else if (jou.prep >= 0 && sim.wave > jou.prep) {
    if (jou.cur >= 0) jou.bk += sim.bossKills - jou.cur;
    for (let w = jou.prep + 1; w <= sim.wave; w++) jou.w.push(w);
    jou.cur = sim.bossKills;
    jou.prep = -1;
  }
}
// ce que ce joueur a dépensé et posé (compté par l'hôte, pour chaque joueur : « h » = l'hôte, sinon l'identifiant d'invité)
function statAct(h, or, tours) {
  const id = ownerOf(sim, h);
  if (id === undefined) return;
  if (or > 0) stat.sp[id] = (stat.sp[id] || 0) + Math.round(or);
  if (tours > 0) stat.df[id] = (stat.df[id] || 0) + tours;
}
// ---------- le compte de fin : ce que le lobby paie (les vagues jouées par ce joueur seulement) ----------
// Arrivé au début : exactement les nombres d'avant. Arrivé en cours : seules ses vagues comptent.
function jouFin(win, cleared) {
  if (jou.cur >= 0) {
    jou.bk += sim.bossKills - jou.cur; // les boss de la dernière vague jouée
    jou.cur = -1;
  }
  const mine = jou.w.filter(w => w <= cleared),
    late = !!jou.v0 && (jou.v0.wave > 0 || jou.v0.phase === 'wave'),
    r = {
      late,
      passees: late ? mine.length : cleared,
      unites: 0,
      boss: late ? jou.bk : sim.bossKills,
      joue: null
    };
  if (late) {
    r.unites = mine.length ? Math.round(lvl(sim, mine[mine.length - 1]) - lvl(sim, mine[0] - 1)) : 0;
    const total = win ? sim.maxW : sim.wave;
    // PONT.joue fabrique le champ ; arrivé trop tard pour jouer une vague entière : n = 0
    r.joue = jou.w.length ? PONT.joue(jou.w[0], jou.w[jou.w.length - 1], total) : { debut: sim.wave + 1, n: 0, total };
  } else r.unites = cleared > 0 ? Math.round(lvl(sim, cleared)) : 0;
  return r;
}
// ---------- les stats de fin ----------
// Mes nombres : l'hôte les connaît (tués par joueur : sim.kBy ; or et défenses : statAct) ; un invité les lit dans le message de l'hôte (fs.par).
const PAR0 = [0, 0, 0];
function statParLocal() {
  // l'hôte : [tués, or dépensé, défenses posées] de chaque joueur humain
  const ids = new Set([
      'h',
      ...statPairs().map(p => p.peer + p.el), // un invité présent qui n'a rien tué ni dépensé a des zéros, pas des « — »
      ...Object.keys(sim.kBy || {}),
      ...Object.keys(stat.sp),
      ...Object.keys(stat.df)
    ]),
    o = {};
  for (const id of ids) if (id) o[id] = [(sim.kBy && sim.kBy[id]) || 0, stat.sp[id] || 0, stat.df[id] || 0];
  return o;
}
// les pairs avec ce qu'ils ont envoyé en fin de partie : [{ peer, nom, el, ce, fs }]
function statPairs() {
  let L = [];
  try {
    L = net.room ? net.room.peers() : [];
  } catch (_) {}
  return L.filter(p => !p.isMe && p.presence && typeof p.presence === 'object').map(p => ({
    peer: p.peer,
    nom: typeof p.nom === 'string' ? p.nom : '',
    el: ELS.includes(p.presence.el) ? p.presence.el : 'feu',
    ce: ELV.includes(p.presence.ce) ? p.presence.ce : '',
    fs: p.presence.fs && typeof p.presence.fs === 'object' ? p.presence.fs : null
  }));
}
const fsN = (v, hi) => (Number.isFinite(+v) ? Math.max(0, Math.min(hi, Math.round(+v))) : undefined);
// les tableaux [tués, or, défenses] reçus de l'hôte : rien n'y est de confiance
function parLis(par, id) {
  const q = par && typeof par === 'object' && !Array.isArray(par) ? par[id] : null;
  if (!Array.isArray(q)) return null;
  return [fsN(q[0], 99999), fsN(q[1], 9999999), fsN(q[2], 9999)];
}
// ce que FIN.ouvrir reçoit : { communes, jeu, joueurs }. `moi` = les nombres de ce joueur ; `humains` = combien de joueurs étaient là à la fin
function statFin(moi, humains) {
  const hote = net.host,
    nbVu = x => (x === undefined ? undefined : x);
  let par = null;
  if (hote) par = statParLocal();
  else {
    const H = statPairs().find(p => p.peer === net.hostKey);
    par = H && H.fs ? H.fs.par : null;
  }
  const monId = hote ? 'h' : sim.myId,
    pm = hote ? par[monId] || PAR0 : parLis(par, monId) || [undefined, undefined, undefined];
  const seul = humains < 2;
  // seul : tout ce que l'équipe a tué (les défenses automatiques, les bots, les esclaves y sont) ; à plusieurs : ce que ce joueur et ses défenses ont tué
  const tues = seul ? sim.kills : pm[0];
  const st = {
    tues: nbVu(tues),
    morts: stat.morts,
    duree: moi.duree,
    'vagues tenues': moi.passees + ' / ' + sim.maxW,
    'défenses posées': pm[2] === undefined ? '—' : pm[2],
    'pièces dépensées': pm[1] === undefined ? '—' : pm[1],
    effets: EFX.pris // (effets) mon nombre pour le tableau à plusieurs ; le détail de mon build est dans stats.effets (partie.js)
  };
  return {
    st,
    par,
    communes: { tues: st.tues, duree: st.duree, morts: st.morts },
    jeu: [
      { nom: 'vagues tenues', val: st['vagues tenues'] },
      { nom: 'défenses posées', val: st['défenses posées'] },
      { nom: 'pièces dépensées', val: st['pièces dépensées'] }
    ]
  };
}
// ce que je publie pour les autres en fin de partie (champ facultatif `fs` de ma présence : un vieux téléphone l'ignore)
function statEnvoi(st, par) {
  const fs = { mo: st.morts, du: st.duree, vg: parseInt(st['vagues tenues'], 10) || 0, ef: EFX.pris };
  if (net.host && par) {
    fs.par = {};
    let n = 0;
    for (const id in par) if (n++ < 6) fs.par[id.slice(0, 80)] = par[id];
  }
  stat.fs = fs;
  if (net.room) net.room.presence({ fs }).catch(() => {});
}
// les colonnes de la comparaison : moi en premier, puis ceux qui ont déjà envoyé leurs stats (les autres : des « — »)
function statJoueurs(fin) {
  const hote = net.host,
    list = [
      {
        pseudo: 'Toi',
        heros: EL[sim.hero.el].hero,
        el: elOf(sim.hero),
        moi: true,
        stats: fin.st
      }
    ];
  for (const p of statPairs()) {
    const o = { pseudo: p.nom || 'Joueur', heros: EL[p.el].hero, el: p.ce || p.el, stats: {} };
    const id = hote ? p.peer + p.el : p.peer === net.hostKey ? 'h' : p.peer + p.el,
      q = fin.par ? (hote ? fin.par[id] : parLis(fin.par, id)) : null,
      f = p.fs;
    if (f) {
      const mo = fsN(f.mo, 999),
        du = fsN(f.du, 99999),
        vg = fsN(f.vg, 99),
        ef = fsN(f.ef, 999);
      if (mo !== undefined) o.stats.morts = mo;
      if (du !== undefined) o.stats.duree = du;
      if (vg !== undefined) o.stats['vagues tenues'] = vg + ' / ' + sim.maxW;
      if (ef !== undefined) o.stats.effets = ef;
    }
    if (q && f) {
      if (q[0] !== undefined) o.stats.tues = q[0];
      if (q[2] !== undefined) o.stats['défenses posées'] = q[2];
      if (q[1] !== undefined) o.stats['pièces dépensées'] = q[1];
    }
    list.push(o);
  }
  return list;
}
