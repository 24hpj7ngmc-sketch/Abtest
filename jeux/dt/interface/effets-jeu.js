// effets-jeu.js — les effets de la partie dans Dernier Toit (chantier « effets », contrat atelier/docs/EFFETS-CONTRAT.md).
// Le module commun EFFETS (interface/effets.js, copie de atelier/commun/effets.js ; collé avec les règles par build.py, comme marche.js) tient le catalogue,
// le tirage des 3 cartes, le chrono (8 s, sans pause) et le build ; ici : ce qui est propre au jeu : les deux effets propres (Ville renforcée, Masse lourde),
// le branchement sur les règles (regles/effets.js : fxMaj pose S.fx), le choix quand une orbe est ramassée (par moi ou par un autre : « chacun le sien »),
// le rattrapage (jour de départ, pote qui arrive), le réseau (champs facultatifs de l'état publié : voir MULTI.md, « Effets »).
// Le module est créé au lancement (effetsInit, boucle.js : EFFETS est collé après l'interface). Mode « Ils s'échappent » seulement.
// Fournit : E (le module ; null avant le lancement), effetsInit, fxEvenement (evenements.js), fxRattrape, fxCodeEtat / fxLitEtat (multi.js), fxBonusEquipe.
let E = null;
// les effets propres à Dernier Toit
const FX_PROPRES = [
  {
    k: 'ville',
    ic: '▦',
    nom: 'Ville renforcée',
    d: 'un fuyard coûte 15 % de moins à la ville',
    r: 'r',
    v: 0.15,
    max: 0.6,
    aff: t => '−' + Math.round(t * 100) + ' %'
  },
  { k: 'masse', ic: '⚒', nom: 'Masse lourde', d: 'la Masse +30 % de dégâts', r: 'c', v: 0.3, aff: t => '+' + Math.round(t * 100) + ' %' }
];
// combien de choix une journée donne en moyenne (le lot d'orbes du jour : 4 à 6) : le rattrapage de « Repartir plus fort · jour N »
const FX_PAR_JOUR = 5;
function effetsInit() {
  E = EFFETS.creer({
    ath,
    propres: FX_PROPRES,
    // aucun effet commun retiré : Perforant, Ricochet, Balles explosives et Tir multiple sortent seulement si une arme du joueur peut s'en servir (retenir)
    exclus: [],
    applique: k => {
      if (!S) return;
      fxMaj(S, k, E.total(k));
      if (k === 'chanceux') fxBonusEquipe();
    },
    son: sorte => {
      if (save.snd !== false) SND.play(sorte === 'choix' ? 'fxchoix' : 'fxpris');
    },
    // faux : pas de nouveau choix, et le chrono attend (menu de la carte, arbre, écran de fin, menu de départ)
    actif: () => !!S && running && !ov(),
    retenir: k => !(['perfo', 'ricochet', 'explosif', 'multi'].includes(k) && armesLobby().every(a => WEAP[a] && WEAP[a].flame))
  });
}
// Chanceux de l'équipe : mes prises + celles des invités (leur état publié) → S.orbBonus (lu par l'hôte seul, qui décide des orbes)
function fxBonusEquipe() {
  if (!S || !E) return;
  let t = E.total('chanceux');
  if (MULTI.actif)
    for (const j of MULTI.pairs.values()) {
      const m = j.etat && j.etat.p.fx ? j.etat.p.fx.chanceux || 0 : 0;
      t += EFFETS.totalDe(E.de('chanceux'), m);
    }
  S.orbBonus = t;
}
// « Repartir plus fort · jour N » : N − 1 jours sautés = autant de choix que ces jours en auraient donné, enchaînés avant « Lancer le jour » ;
// pas chez l'invité d'un multi (c'est l'état de l'hôte qui le rattrape : fxArrivee)
function fxRattrape() {
  if (!E || !S || S.mode !== 'out' || S.day <= 1 || (MULTI.actif && !MULTI.hote)) return;
  const n = Math.round(FX_PAR_JOUR * (S.day - 1));
  S.fxN += n;
  E.proposer(n, 'Rattrapage : choisis tes effets');
}
// les événements des règles qui touchent les effets (evenements.js)
function fxEvenement(ev) {
  if (!E) return;
  if (ev.k === 'orbePris') {
    // chez celui qui fait tourner la partie : je le dis aux autres (champ facultatif de l'état) et je prends mon choix, ou celui de l'autre
    const moi = ev.qui === 1 || (MULTI.actif && ev.qui === MULTI.moi.id);
    if (MULTI.actif && MULTI.hote) {
      MULTI.oeLog.push([ev.n, moi ? MULTI.moi.id : String(ev.qui).slice(0, 64)]);
      if (MULTI.oeLog.length > 6) MULTI.oeLog.shift();
    }
    E.proposer(1, moi ? '' : nomDe(ev.qui) + ' a ramassé un effet · choisis le tien');
  } else if (ev.k === 'chance') {
    toast('Seconde chance : tu te relèves', 2400);
    if (save.snd !== false) SND.play('fxpris');
  }
}
// l'état des effets en petit pour le réseau : « degats2,multi1 » (clé + nombre de prises) ; fxLitEtat le relit (clés connues, nombres bornés) ou null
function fxCodeEtat() {
  if (!E) return '';
  const o = E.etat();
  return Object.keys(o)
    .map(k => k + o[k])
    .join(',')
    .slice(0, 300);
}
function fxLitEtat(s) {
  if (typeof s !== 'string' || s.length > 300) return null;
  const r = {};
  for (const m of s.split(',')) {
    const q = /^([a-z]{2,10})(\d{1,2})$/.exec(m);
    if (q && E && E.de(q[1])) r[q[1]] = Math.min(99, +q[2]);
  }
  return r;
}
