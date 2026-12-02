// commandes.js — ce que le jeu fait des commandes tactiles universelles. V6.2 : le modèle commun ATH (interface/ath.js, créé dans hud.js) tient le coin de commandes,
//   le joystick, la caméra au doigt, la visée (V6.7 : le gros bouton « Viser » : appui = visée, le doigt qui glisse tourne la caméra) et le sélecteur d'armes ; ici, ce que Tir, Saut, Sneak, Compétence, Ultime
//   et le bouton libre font (Retirer une tourelle au marteau), et le clavier pour essayer sur ordinateur.
// La visée est celle du module (ads suit ath.visee). V6.7 : au fusil, tenir Viser tire seul sur une cible (boucle.js) ; le sniper tire au relâcher (fireQ), puis la lunette se referme (ath.finVisee).
// Utilise des règles : useMissile, useOnde, useLeurre, useAir, useHeroSkill, useHeroUlt, startDay, buildTurrets, placedCount, turOff,
// SLOTS, TT, HEROS, weapOf ; de l'affichage : renderer, gfxResize ; des sons : SND.
// Les tests passent par de vrais appuis tactiles sur ces boutons (v15ui, sprinttest, devtest, v37test…) : ids et classes du module ATH à garder.

// ---------------------------------------------------------------- le coin de commandes vu par le jeu
// noms et états du bouton Action (Tir), du bouton libre et de l'étiquette d'action ; ne touche la page que si quelque chose change (le module le vérifie)
//   action / actionSous : texte du bouton Tir ; cls : '' | 'go' (doré) | 'poor' (grisé) | 'idle' (estompé)
//   libre / libreSous / libreOn : bouton libre ('' = caché), allumé ou non ; etiq / etiqSous / etiqRouge : l'étiquette sous le viseur
function padSet(action, actionSous, cls, libre, libreSous, libreOn, etiq, etiqSous, etiqRouge) {
  ath.pad('tir', { texte: action, sous: actionSous || '', go: cls === 'go', poor: cls === 'poor', idle: cls === 'idle' });
  ath.pad('libre', { texte: libre || '', sous: libreSous || '', visible: !!libre, on: !!libreOn });
  ath.etiquette(etiq && etiqSous ? etiq + ' \u00b7 ' + etiqSous : etiq || etiqSous || '', !!etiqRouge);
}
// Tir : appuyé / relâché. Action au marteau, au leurre, à la frappe, au grappin (à la masse les coups partent dans la boucle tant que c'est tenu ; au fusil, voir plus bas).
// Arme à lunette (le Sniper) : le coup part au relâcher (info.relache), la boucle le tire (fireQ) puis ferme la lunette
function athTir(bas, info) {
  // V6.7 : une arme qui vise (le fusil et ses armes) ne tire plus par le bouton : le module appelle visee(), et la boucle tire seule sur une cible
  // (le sniper : au relâcher). Seuls la masse et les outils gardent « tenu ».
  if (tool === 'fusil') {
    firing = false;
    if (!bas && info && info.relache) fireQ = performance.now();
    return;
  }
  firing = bas;
  if (bas) {
    padAct();
    return;
  }
  if (info && info.relache) fireQ = performance.now();
}
// Action : tirer (fusil, tenu), frapper (masse, tenu), poser / remplacer une tourelle ou barricader une porte (marteau, tenu),
// lancer le leurre ou la frappe
function padAct() {
  if (!running || ov()) return;
  // masse : les coups partent dans la boucle tant que c'est tenu
  if (tool === 'masse') {
    if (!S.P.masse.on) {
      toast("Masse : à débloquer dans l'arbre de l'immeuble (Survie)");
      SND.play('no');
    }
    return;
  }
  // marteau : une porte visée, les planches se posent dans la boucle tant que c'est tenu
  if (tool === 'marteau') {
    if (aimSlot < 0 && aimDoor >= 0) return;
    placeAct();
    return;
  }
  if (tool === 'leurre') {
    if (!S.P.leu.on) return;
    if (S.phase !== 'day') {
      toast('Le leurre sert pendant le jour');
      return;
    }
    if (S.leuCd > 0) {
      SND.play('no');
      return;
    }
    if (useLeurre(S)) {
      SND.play('decoy');
      setTool(bras);
    } else toast('Vise le sol');
    return;
  }
  // V4.7 : le grappin : on est tiré jusqu'au point visé (à toute heure)
  if (tool === 'grappin') {
    if (!S.P.grap.on) return;
    if (S.grapCd > 0) {
      SND.play('no');
      return;
    }
    const g = grappinVise(S);
    if (!g) {
      toast('Rien à attraper ici (' + S.P.grap.r + ' m au plus)');
      SND.play('no');
      return;
    }
    useGrappin(S, g);
    return;
  }
  if (tool === 'frappe') {
    if (!S.P.air.on) return;
    if (S.phase !== 'day') {
      toast('La frappe sert pendant le jour');
      return;
    }
    if (S.airCd > 0) {
      SND.play('no');
      return;
    }
    if (useAir(S)) {
      SND.play('jet');
      toast('Frappe aérienne en approche !');
      setTool(bras);
    }
    return;
  }
}
// marteau sur un emplacement : poser ou remplacer une tourelle du type choisi (plan gardé dans save.layout)
// V4.6 : à plusieurs, la tourelle d'un autre joueur posée sur l'emplacement slot (sinon null) : chez l'hôte, une tourelle d'invité
// (t.own) ; chez l'invité, une tourelle de l'instantané de l'hôte qui n'est pas celle de son plan
function tourelleAutre(slot) {
  for (const t of S.tur) if (t.slot === slot) return t.own !== undefined || (S.invite && save.layout[slot] !== t.ty) ? t : null;
  return null;
}
function placeAct() {
  const P = S.P;
  if (turOff(S)) {
    toast("Jour 1 : pas de tourelle, c'est à toi de jouer. Elles arrivent au jour 2.", 2600);
    SND.play('no');
    return;
  }
  if (aimSlot < 0) {
    toast(S.mode === 'out' ? 'Vise un cercle blanc, ou une porte de près' : 'Vise un emplacement (cercle blanc)');
    return;
  }
  if (tourelleAutre(aimSlot)) {
    toast("Pris : la tourelle d'un autre joueur est ici");
    SND.play('no');
    return;
  }
  const emp = SLOTS[aimSlot],
    posee = save.layout[aimSlot];
  if (posee === ptype) {
    toast('Déjà une ' + TT[ptype].n.toLowerCase() + ' ici');
    return;
  }
  if (emp.k === 'int' && ptype === 'mo') {
    toast('Pas de mortier dans les couloirs');
    SND.play('no');
    return;
  }
  if (!posee && placedCount(save) >= P.turrets) {
    toast('Plus de tourelle libre : retires-en une, ou achète « Tourelle +1 »');
    SND.play('no');
    return;
  }
  save.layout[aimSlot] = ptype;
  buildTurrets(S);
  store();
  SND.play('place');
  toast((posee ? 'Remplacée par ' : '') + TT[ptype].n + ' · ' + emp.n);
}
// bouton libre (deux appuis rapprochés, le module les compte) : Retirer la tourelle visée (marteau)
function padFree() {
  if (!running || ov()) return;
  if (tool === 'marteau' && aimSlot >= 0 && save.layout[aimSlot]) {
    delete save.layout[aimSlot];
    buildTurrets(S);
    store();
    SND.play('remove');
    toast('Tourelle retirée');
  }
}
// mode dev : deux appuis rapides sur Saut = vol libre oui / non (comme dans Minecraft)
let jumpTapT = 0;
function toggleFly() {
  devO.fly = !devO.fly;
  if (devO.fly) {
    sneak = false;
    ath.accroupiOn(false);
  }
  devKeep();
  if (devOpen) devBuild();
  toast(devO.fly ? 'Vol libre : Saut monte, Sneak descend, on traverse tout' : 'Vol coupé');
}
function athSaut(bas) {
  jumpHeld = bas;
  if (!bas) return;
  jumpQ = true;
  if (save.dev && running) {
    const maintenant = performance.now();
    if (maintenant - jumpTapT < 350) {
      jumpTapT = 0;
      jumpQ = false;
      toggleFly();
    } else jumpTapT = maintenant;
  }
}
// Sneak : interrupteur (accroupi oui / non) ; en vol libre, tenu = descendre
function athAccroupi(bas) {
  sneakHeld = bas;
  if (!bas || flying()) return;
  sneak = !sneak;
  ath.accroupiOn(sneak);
}
// héros (mode fuite) : compétence et ultime à la place du Missile et de l'Onde
function heroSk() {
  const hero = HEROS[S.hero];
  if (S.hab > 0) {
    SND.play('no');
    return;
  }
  if (S.hero !== 'elec' && S.hero !== 'vent' && S.phase !== 'day') {
    toast(hero.sk + ' sert pendant le jour');
    return;
  }
  if (useHeroSkill(S)) SND.play(S.hero === 'elec' || S.hero === 'vent' ? 'dash' : 'launch');
}
function heroUl() {
  const hero = HEROS[S.hero];
  if (S.ult < 1) {
    toast(hero.ul + ' se charge en tuant des zombies');
    return;
  }
  if (S.phase !== 'day') {
    toast(hero.ul + ' sert pendant le jour');
    return;
  }
  if (useHeroUlt(S)) {
    SND.play('onde');
    bigMsg(hero.ul.toUpperCase(), hero.n, 'gold', 1200);
  }
}
// change le nom d'un bouton rond (son premier nœud de texte, avant le <small>) seulement s'il a changé
function setLbl(id, texte) {
  const btn = $(id);
  if (btn._l !== texte) {
    btn._l = texte;
    btn.firstChild.nodeValue = texte;
  }
}
// Compétence (deux appuis, comptés par le module) : celle du héros, sinon le Missile
function athComp() {
  if (!running || ov()) return;
  if (S.hero) {
    heroSk();
    return;
  }
  if (!S.P.mis.on) {
    toast("Missile : à débloquer dans l'arbre de l'immeuble");
    return;
  }
  if (S.phase !== 'day') {
    toast('Le missile sert pendant le jour');
    return;
  }
  if (S.misCd > 0) {
    SND.play('no');
    return;
  }
  if (useMissile(S)) SND.play('launch');
}
// Ultime (deux appuis) : celui du héros, sinon l'Onde de choc
function athUlt() {
  if (!running || ov()) return;
  if (S.hero) {
    heroUl();
    return;
  }
  if (!S.P.onde.on) {
    toast("Onde de choc : à débloquer dans l'arbre de l'immeuble");
    return;
  }
  if (S.ult < 1) {
    toast("L'onde se charge en tuant des zombies");
    return;
  }
  if (useOnde(S)) {
    SND.play('onde');
    bigMsg('ONDE DE CHOC', '', 'gold', 1200);
  }
}
// « Lancer le jour » (panneau du jour)
$('go').addEventListener('pointerdown', e => {
  e.preventDefault();
  if (!running || !S || S.phase !== 'prep') return;
  // V4.3 (multi) : seul l'hôte lance le jour
  if (multiInvite()) {
    toast("C'est le chef qui lance le jour");
    return;
  }
  startDay(S);
});

// ---------------------------------------------------------------- toucher
// V6.2 : le joystick, la caméra au doigt et la visée sont dans le modèle commun ATH ; ici, la rotation de l'écran et la sensibilité
// téléphone tenu en portrait : la page tourne de 90° (classe rot sur <html>) et ATH lit déjà les doigts dans le repère du jeu
let rot = false;
const stage = $('stage'),
  canvas = $('game');
function fit() {
  rot = ATH.fit(stage);
  const larg = rot ? innerHeight : innerWidth,
    haut = rot ? innerWidth : innerHeight;
  if (renderer) gfxResize(larg, haut);
}
addEventListener('resize', fit);
addEventListener('orientationchange', () => setTimeout(fit, 200));
// tourner la caméra de (dx, dy) pixels ; plus lent en visée (zoom), selon le réglage « Caméra »
function turn(dx, dy) {
  if (!S) return;
  const zoom = ads && tool === 'fusil' ? weapOf(S).zoom : 1,
    vitesse = (0.0055 * (save.sens || 1)) / Math.pow(zoom, 0.8);
  S.p.yaw -= dx * vitesse;
  S.p.pitch = Math.max(-1.45, Math.min(1.3, S.p.pitch - dy * vitesse));
}
canvas.addEventListener('contextmenu', e => e.preventDefault());
// clavier (pour essayer sur ordinateur) : ZQSD / flèches, espace, F = Action, 1 Fusil, 2 Marteau, 3 Masse
const keys = {};
addEventListener('keydown', e => {
  keys[e.key.toLowerCase()] = 1;
  if (e.key === ' ') jumpQ = true;
  if (e.key === '1') setTool('fusil');
  if (e.key === '2') setTool('marteau');
  if (e.key === '3' && S && toolOk(TOOLS[1])) setTool('masse');
});
addEventListener('keyup', e => {
  keys[e.key.toLowerCase()] = 0;
  // le sniper tire au relâcher, au clavier aussi
  if (e.key.toLowerCase() === 'f' && running && S && tool === 'fusil' && weapOf(S).scope) fireQ = performance.now();
});
