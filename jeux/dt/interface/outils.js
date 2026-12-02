// outils.js — la barre d'outils (haut à droite : Marteau, Leurre, Frappe, Grappin), le sélecteur d'armes (à droite : les armes du joueur et la Masse), le sous-menu
// de l'outil en main (les types de tourelle du marteau), le choix de l'arme (setWeap) et la visée d'un emplacement de tourelle au marteau (pickSlot).
// V6.2 : le modèle commun ATH dessine la barre, le sélecteur et le sous-menu ; ici, la liste de chacun et ce que fait le choix. Le « fusil » (l'arme en main) et la Masse
// ne sont plus des outils de la barre : ce sont des entrées du sélecteur (tool reste 'fusil' ou 'masse' ; bras = celui des deux qu'on retrouve en reposant un outil).
// Utilise des règles : WEAP / WKEYS, weapOf, TKEYS / TT (tourelles), SLOTS, slotOn, placedCount, viewDir, eyeP, rayWall ; des sons : SND.
// Les tests appellent setTool (aussi par __dt.setTool), setWeap et lisent tool, ptype.

// ---------------------------------------------------------------- la barre d'outils (haut à droite) et le sélecteur d'armes
// l'icône de chaque outil, dessinée sur une case de 48 px
const ICONE = {
  marteau: g => {
    g.rect(7, 6, 34, 15);
    g.rect(21, 21, 6, 23);
  },
  leurre: g => {
    g.rect(9, 18, 30, 22);
    g.rect(21, 4, 6, 14);
  },
  frappe: g => {
    g.moveTo(24, 3);
    g.lineTo(31, 19);
    g.lineTo(45, 24);
    g.lineTo(31, 29);
    g.lineTo(24, 45);
    g.lineTo(17, 29);
    g.lineTo(3, 24);
    g.lineTo(17, 19);
    g.closePath();
  },
  // le grappin : un crochet à trois griffes au bout de sa corde
  grappin: g => {
    g.rect(22, 3, 4, 26);
    g.moveTo(10, 22);
    g.lineTo(38, 22);
    g.lineTo(34, 40);
    g.lineTo(24, 46);
    g.lineTo(14, 40);
    g.closePath();
  }
};
function iconeOutil(k) {
  return g => {
    g.fillStyle = '#ecf7f8';
    g.beginPath();
    ICONE[k](g);
    g.fill();
  };
}
// need : la case de l'arbre qui débloque l'outil (S.P[need].on) ; out : mode « Ils s'échappent » seulement ; arme : pas dans la barre (sélecteur d'armes)
// la Masse : seulement en mode fuite, verrouillée tant que le nœud « Masse » n'est pas acheté
const TOOLS = [
  { k: 'fusil', n: 'Fusil', arme: 1 },
  { k: 'masse', n: 'Masse', need: 'masse', out: 1, arme: 1 },
  { k: 'marteau', n: 'Marteau' },
  { k: 'leurre', n: 'Leurre', need: 'leu' },
  { k: 'frappe', n: 'Frappe', need: 'air' },
  { k: 'grappin', n: 'Grappin', need: 'grap', out: 1 } // V4.7 : Survie → Tyrolienne → Grappin
];
const MSG_VERROU = {
  masse: "Masse : à débloquer dans l'arbre de l'immeuble (Survie)",
  grappin: "Grappin : à débloquer dans l'arbre de l'immeuble (Survie, après la Tyrolienne)"
};
// l'outil est utilisable dans cette partie (mode et déblocage)
const toolOk = t => (!t.out || S.mode === 'out') && (!t.need || !!S.P[t.need].on);
// ce qu'on retrouve en reposant un outil : 'fusil' (l'arme choisie) ou 'masse'
let bras = 'fusil';
// la barre d'outils (appelée à chaque image : verrous et modes changent)
// la recharge de chaque outil : { charge : la part qui reste (0 à 1), reste : « 12 s » } (V6.2 : le voile des cases du module, comme avant)
function rechargeOutil(k) {
  const P = S.P,
    r = k === 'leurre' ? [S.leuCd, P.leu.cd] : k === 'frappe' ? [S.airCd, P.air.cd] : k === 'grappin' ? [S.grapCd || 0, P.grap.cd] : [0, 1];
  return r[0] > 0 ? { charge: Math.min(1, r[0] / r[1]), reste: Math.ceil(r[0]) + ' s' } : { charge: 0 };
}
function athOutils() {
  ath.outils(
    TOOLS.filter(t => !t.arme && (!t.out || S.mode === 'out')).map(t => ({
      id: t.k,
      nom: t.n,
      icone: iconeOutil(t.k),
      verrou: !toolOk(t),
      msg: MSG_VERROU[t.k] || "À débloquer dans l'arbre de l'immeuble",
      ...(toolOk(t) ? rechargeOutil(t.k) : {})
    }))
  );
}
// le sélecteur : toutes les armes que le joueur possède (armesLobby : celles du lobby ; sans liste, les six), plus la Masse en mode fuite (grisée tant qu'elle n'est pas achetée) ;
// hors mode fuite, le fusil seul. refusMasse : change à chaque refus, pour que le module redessine le sélecteur sur l'arme réellement en main
let refusMasse = 0;
function athArmes() {
  const fuite = S.mode === 'out',
    L = fuite ? armesLobby() : ['fusil'],
    liste = L.map(k => ({ id: k, nom: WEAP[k].short, sous: '', couleur: WCOL[k], relache: !!WEAP[k].scope }));
  if (fuite) {
    const ok = !!S.P.masse.on;
    liste.push({
      id: 'masse',
      nom: 'Masse',
      sous: ok ? '' : 'bloquée',
      couleur: '#d9b38c',
      relache: false,
      vise: false,
      v: ok ? 0 : refusMasse,
      charge: ok && S.swingT > 0 ? Math.min(1, S.swing / S.swingT) : 0
    });
  }
  ath.armes(liste, bras === 'masse' ? 'masse' : fuite ? S.weap : 'fusil');
}
// le joueur choisit une arme dans le sélecteur (le module a déjà changé son écran ; rend faux pour le refuser)
function athChoixArme(k) {
  if (!running || !S) return;
  if (k === 'masse') {
    if (S.mode !== 'out') return;
    if (!S.P.masse.on) {
      refusMasse++;
      toast(MSG_VERROU.masse);
      SND.play('no');
      return;
    }
    setTool('masse');
    return;
  }
  if (tool === 'masse') setTool('fusil');
  setWeap(k);
}
// le joueur pose un outil (id) ou le repose (null : l'arme en main)
function athChoixOutil(id) {
  if (!running || !S) return;
  setTool(id || bras);
}
// prendre un outil en main (changer d'outil annule le coup de masse en cours, la visée et le tir du sniper)
function setTool(k) {
  if (tool === k) return;
  if (tool === 'masse' && S) {
    S.swing = 0;
    S.swingHit = 1;
  }
  tool = k;
  if (k === 'fusil' || k === 'masse') bras = k;
  ads = false;
  fireQ = 0;
  ath.viser(false);
  SND.play('click');
  ath.enMain(k === 'fusil' || k === 'masse' ? null : k);
  subBuild();
}
// couleur de chaque arme (menu, sélecteur)
const WCOL = { fusil: '#d8dde2', pistolet: '#ffcf5a', assaut: '#ff8a3d', sniper: '#7fd8ff', pompe: '#b9d66a', lance: '#ff5a36' };
// changer d'arme (mode fuite) : gardée dans la sauvegarde ; un court délai avant le premier tir
function setWeap(k) {
  if (!S || S.mode !== 'out' || !WEAP[k] || S.weap === k || !armesLobby().includes(k)) return;
  S.weap = k;
  save.weap = k;
  // V16.2 (Neutre) : l'élément des balles est celui de l'arme prise (opts.elementsArmes du lobby) ; absent : inchangé. Les gants et le modèle de l'arme le suivent
  const ea = elArmeDe(k);
  if (ea && ea !== S.elArme) {
    S.elArme = ea;
    heroGear();
  }
  store();
  ads = false;
  fireQ = 0;
  ath.viser(false);
  S.p.fireT = Math.max(S.p.fireT, 0.25);
  SND.play('click');
  subBuild();
  toast(WEAP[k].n + (WEAP[k].scope ? ' : garde Viser, lâche pour tirer' : ''), 1600);
}
// le sous-menu de l'outil en main : au marteau, les types de tourelle et le compte ; ailleurs rien
function subBuild() {
  if (!S || tool !== 'marteau') {
    ath.sousMenu([], null);
    return;
  }
  const P = S.P;
  ath.sousMenu(
    TKEYS.filter(k => P[k].on)
      .map(k => ({ id: k, nom: TT[k].n, actif: k === ptype, style: `--c:${TT[k].c}` }))
      .concat([{ id: 'compte', nom: placedCount(save) + ' / ' + P.turrets + ' tourelles', actif: false }]),
    choixSous
  );
}
// le joueur touche un type de tourelle du sous-menu (la puce du compte ne fait rien)
function choixSous(k) {
  if (k === 'compte') return;
  ptype = k;
  SND.play('click');
  subBuild();
}
// à chaque image : barre d'outils, sélecteur, sous-menu (le compte des tourelles change quand on en pose), recharges
function hotTick() {
  athOutils();
  athArmes();
  if (tool === 'marteau') subBuild();
  // les cases cachées à l'écran du jeu (arbre, carte, menu…) : le module les cache avec le reste de l'écran quand la partie ne tourne pas
  // mode fuite : la classe mOut sur <html>
  const fuite = S.mode === 'out';
  if (hotTick._m !== fuite) {
    hotTick._m = fuite;
    document.documentElement.classList.toggle('mOut', fuite);
  }
}

// ---------------------------------------------------------------- viser un emplacement de tourelle au marteau
// l'emplacement le plus proche de l'axe du regard (à moins de 95 m, pas derrière un mur) ; −1 si aucun
function pickSlot() {
  const p = S.p,
    dir = viewDir(p),
    oeil = eyeP(p),
    ex = oeil[0],
    ey = oeil[1],
    ez = oeil[2];
  let best = -1,
    bestScore = 1e9;
  for (const s of SLOTS) {
    if (!slotOn(S.P, s, S.mode)) continue;
    const sy = (s.k === 'mur' ? S.P.murH : s.y) + 0.4,
      vx = s.x - ex,
      vy = sy - ey,
      vz = s.z - ez,
      dist = Math.hypot(vx, vy, vz);
    if (dist > 95) continue;
    const cos = (vx * dir[0] + vy * dir[1] + vz * dir[2]) / dist;
    if (cos < 0.9) continue;
    const ang = Math.acos(Math.min(1, cos)),
      tol = Math.max(0.05, 1.6 / dist);
    if (ang > tol * 2.2) continue;
    if (rayWall(ex, ey, ez, vx / dist, vy / dist, vz / dist, dist) < dist - 0.9) continue;
    const score = ang / tol + dist * 0.002;
    if (score < bestScore) {
      bestScore = score;
      best = s.id;
    }
  }
  return best;
}
// le nom d'une porte barricadable (marteau en main, mode fuite) ; « arrivée » = l'escalier qui descend vers l'étage du dessous
function doorName(D) {
  return D.kind === 'toit'
    ? 'Porte du toit'
    : D.kind === 'escalier'
      ? D.sens === 'montée'
        ? 'Escalier (monte)'
        : 'Escalier (descend)'
      : 'Porte';
}
