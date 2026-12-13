// [lobby/etat.js] L'état du lobby (LB), ce qu'affiche le haut de l'écran, l'entrée et la sortie du lobby, le point d'apparition.
// ---- état du lobby
const LB = {
  env: 0,
  eye: 1.7,
  hm: null,
  on: false,
  x: 0,
  z: -19,
  y: 0,
  vy: 0,
  yaw: Math.PI,
  pitch: 0,
  bob: 0,
  spk: 0,
  spr: false,
  mg: 0,
  pas: 0,
  near: null,
  sig: '',
  seen: false,
  fov: 72,
  tool: 'main',
  item: '', // (ressources) le Marteau ne bâtit plus : 'place' seulement quand on déplace la place des portails
  rot: 0,
  mode: 'up',
  dig: false,
  flatH: 0,
  tx: 0,
  tz: 0,
  ok: false,
  why: '',
  dirty: 0
};
if (!Number.isFinite(save.gold)) save.gold = 300;
if (!save.loot || typeof save.loot !== 'object') save.loot = {};
const lootN = () => LOOT.filter(L => save.loot[L[0]] > 0).length,
  hasB = t => myVil().some(B => B.t === t);
function lobSync() {
  pastDirty(); // (pastilles) un achat, une récolte, une amélioration… : l'état des pastilles est refait à la prochaine image
  ilCheck();
  envSet(1);
  const cur = tHero;
  lobBandeau();
  if (museeV) {
    lobText(
      museeV.userData.lab,
      'MUSÉE',
      lootN() + ' / ' + LOOT.length + ' artefacts · niv. ' + bLv('musee'),
      '#ffcf5a'
    );
  }
  if (hallV) lobText(hallV.userData.lab, 'HALL DES HÉROS', EL[cur].hero + ' · hall niv. ' + bLv('hall'), hc(cur));
  {
    // les armes que tu possèdes (V14.1) ; si l'arme en main n'en est pas, on prend la première
    const A = armsOk('ile');
    if (!A.includes(tWeap) && A.length) setWeap(A[0]);
  }
  // V16.7 : les menus des portails ouverts se redessinent (lobby/portail.js)
  portailSync();
  batSync();
  LB.sig = '';
  LB.hm = null;
  lobBar();
}
function lobHero(el) {
  // V14.1 : seuls les héros possédés s'incarnent
  if (!hOk(el)) {
    toast(EL[el].hero + ' : pas encore à toi. Débloque-le au Hall des héros');
    toastT = 3;
    return;
  }
  if (tHero !== el) {
    tHero = el;
    save.last = el;
    persist();
    SND.play('pure');
    toast('Tu incarnes ' + EL[el].hero);
  }
  lobSync();
}
const LPAN = [
    'cielV',
    'batV',
    'vieV',
    'qtV',
    'l3V',
    'l4V',
    'l5V',
    'upV',
    'renV',
    'guideV',
    'netV',
    'crewV',
    'premV',
    'absV'
  ].concat(JEUX.map(J => J.menu.el)),
  lobOv = () => LPAN.some(id => !$(id).hidden) || !$('tree').hidden || !$('mapV').hidden || !$('end').hidden;
function lobSpawn(from) {
  // 'game' : devant le premier portail ; un id de jeu : devant le sien
  const G = from === 'game' ? LGAMES[0] : from ? LGAMES.find(g => g.id === from) : null;
  if (G) {
    LB.x = G.reveil.x; // devant le portail, à son étage (CITPLAN : reveil)
    LB.z = G.reveil.z;
    LB.yaw = G.reveil.yaw;
  } else if (from !== 'maison' && typeof planGOn === 'function' && planGOn() && save.vil.some(B => B.t === 'hall')) {
    // (V21.6) le plan G : on arrive sur la Grand-Place, tourné vers la montagne (le Palais est au fond des bois, un hameau à découvrir)
    // (ménage du 09/12) depuis la V22.1, la fontaine est au milieu de la place : on arrive devant elle (côté sud), et non plus dedans
    LB.x = PLANG_PLACE[0];
    LB.z = PLANG_PLACE[1] - (typeof PGV_FONT === 'number' ? 2.4 * PGV_FONT + 3 : 0);
    LB.yaw = Math.PI;
  } else {
    const H = save.vil.find(B => B.t === 'maison');
    if (H) {
      LB.x = H.x + Math.sin(H.r) * (rOf(H) + 3); // (géants) devant le bâtiment, hors de son emprise
      LB.z = H.z + Math.cos(H.r) * (rOf(H) + 3);
      LB.yaw = H.r + Math.PI;
    } else {
      LB.x = 0;
      LB.z = -19;
      LB.yaw = Math.PI;
    }
  }
  LB.pitch = 0;
  LB.y = walkAt(LB.x, LB.z, 1e9);
  LB.vy = 0;
}
function lobbyEnter(from) {
  if (!save.big) {
    save.big = 1;
    if (save.vil.length && !window.__nodemo) {
      save.demo = 1;
      vilMigrate();
      save.geants = 1; // (géants) réinstallé sur le plan
      setTimeout(() => {
        toast('Nouvelle île, dix fois plus grande : ton village est réinstallé sur le nouveau plan');
        toastT = 7;
      }, 700);
    }
  }
  if (!save.demo) {
    save.demo = 1;
    if (!save.vil.length && !window.__nodemo) {
      vilDemo(null, true); // (ressources) île neuve : le Hall, une Carrière, l'Atelier, la Mairie et le Sanctuaire (plus le village d'exemple), sur le plan (géants)
      save.geants = 1; // une île neuve est déjà sur le plan
      save.atel = 1;
      save.ve = save.ve2 = 1; // pas de Hall des éléments offert à une île neuve : on le bâtit à l'Atelier
    } else persist();
  }
  // V14.0 : un village déjà installé reçoit le Hall des éléments sur la parcelle de l'ancien Verger, une seule fois (sinon, à poser au Marteau)
  if (!save.ve) {
    save.ve = 1;
    if (save.vil.length && CAT.elem && !hasB('elem') && !window.__nodemo) {
      const p = planCherche('elem'), // (géants) la place du plan, ou la première libre autour du Hall
        d0 = save.dev;
      save.dev = true;
      const ok = !!p && !!vilPlace('elem', p[0], p[1], p[2]);
      save.dev = d0;
      setTimeout(() => {
        toast(
          ok
            ? "Nouveau bâtiment : le Hall des éléments, à l'est du village"
            : 'Nouveau bâtiment : le Hall des éléments, à bâtir à l’Atelier des bâtisseurs'
        );
        toastT = 6;
      }, 900);
    }
    persist();
  }
  // V14.1 : le Hall des éléments, posé au niveau 1 dans les îles existantes en V14.0, arrive au niveau du village (une seule fois, sans or retiré ni rendu)
  if (!save.ve2) {
    save.ve2 = 1;
    const E = save.vil.find(B => B.t === 'elem'),
      L = Math.max(save.evo || 1, bLv('hall'));
    if (E && CAT.elem && lvOf(E) < Math.min(CAT.elem.mx || 3, L)) {
      E.l = Math.min(CAT.elem.mx || 3, L);
      vilRe(E);
    }
    persist();
  }
  // (géants) une île d'avant : une seule fois, ses bâtiments s'écartent autour du Hall (niveaux et chantiers gardés), les décors gênants rentrent dans l'inventaire
  if (!save.geants && !window.__nodemo) {
    const m = vilGeants();
    if (m)
      setTimeout(() => {
        toast(m);
        toastT = 8;
      }, 1300);
  }
  sanctInstall(); // (absence) le Sanctuaire, posé tout seul dans une île d'avant (une seule fois)
  if (typeof atelierInstall === 'function') atelierInstall(); // (ressources) l'Atelier des bâtisseurs, posé tout seul dans une île d'avant (une seule fois : lobby/atelier.js)
  metInstall(); // (île vivante) la Mairie (et le Camp dès l'évolution 2), posés tout seuls dans une île d'avant (une seule fois)
  hvGrow();
  ilCheck();
  LB.on = true;
  document.documentElement.classList.add('lobby'); // lexique: ok
  for (const id of LPAN.concat(['end', 'mapV', 'tree'])) $(id).hidden = true;
  if (from === 'game' || !LB.seen) lobSpawn(from);
  inp.sneak = false;
  ath.accroupiOn(false);
  lobTool('main');
  ath.raz();
  ath.joyEtat(false);
  lobSync();
  // V14.1 : une sauvegarde neuve choisit son premier héros avant tout (le Guide attend que le panneau soit refermé)
  // (crew céleste) à l'ouverture de l'appli, le sélecteur d'île vient d'abord (lobby/selecteur.js) ; le premier héros attend qu'on ait choisi son île
  // (îles d'essai) on arrive après un changement de sauvegarde (ESSAI.aller) : ce qu'il y avait à faire, et pas de sélecteur (on vient de choisir) ; lobby/essais.js
  const ess = !LB.seen && from !== 'game' && essaiArrivee();
  const sel = !ess && !LB.seen && from !== 'game' && typeof selDemarrage === 'function' && selDemarrage();
  if (!sel) {
    if (premNeeded()) premOpen();
    else if (window.__autoPanel) portailOpen('ile');
    else if (!LB.seen && from !== 'game')
      toast(save.vil.length ? 'Bienvenue sur ton île' : 'Ton île est vide : va à l’Atelier des bâtisseurs pour bâtir');
  }
  LB.seen = true;
}
