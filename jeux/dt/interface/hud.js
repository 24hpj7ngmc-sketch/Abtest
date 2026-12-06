// hud.js — le HUD pendant la partie : le modèle commun ATH (créé ici : `ath`), messages (toast, grand message, gains qui flottent), bandeau « jour · stats »,
// alertes, alliés du multi, boutons du jeu, panneau du jour, noms et états des boutons (uiTick, appelé à chaque image), repères au bord de l'écran,
// réticule et tir auto (onTarget).
// Utilise des règles : HEROS, NLV, SLOTS, DOORS, PLANKS_MAX, TT, ZT, ROADS, FACES, FACEN, FDI, H, weapOf, shopNear, zipSpot, climbSpot,
// doorPick, placedCount, inPlaza, viewDir, eyeP, rayWall ; de l'affichage : camera (pour placer les gains à l'écran).
// Les tests appellent uiTick et lisent #toast, #big, #bJump, #wheelL (l'étiquette d'action), #band…

// ---------------------------------------------------------------- l'écran de jeu : le modèle commun ATH (interface/ath.js, mode d'emploi : atelier/ath/LISEZMOI.md)
// Il construit mini-carte (#mini), DEV, alliés, bandeau, alertes, barre d'outils, sous-menu, boutons du jeu, sélecteur d'armes, joystick, vie, coin de commandes,
// viseur (#cross), étiquette d'action, toast. Ce qui est propre au jeu reste dans la page : panneau du jour (#wave), lunette, gains, repères, grand message.
const ath = ATH.creer($('stage'), {
  surface: $('game'),
  couleur: '#e6dcc8', // le sable de ses traits (--line) : le bord des annonces sans marque (annonce commune)
  actif: () => running && !ov(),
  // (touche, V7.8) le petit son de touche suit le réglage du son (carte, menu, lobby)
  son: () => save.snd !== false,
  peutViser: () => running && !ov() && tool === 'fusil' && !(S.p.down > 0),
  noms: { sneak: 'Sneak', comp: 'Missile', ult: 'Onde' },
  sur: {
    camera: (dx, dy) => turn(dx, dy),
    tir: athTir,
    saut: athSaut,
    accroupi: athAccroupi,
    comp: athComp,
    ult: athUlt,
    libre: padFree,
    arme: athChoixArme,
    outil: athChoixOutil,
    verrou: () => SND.play('no'),
    visee: v => {
      ads = v;
    },
    minicarte: () => {
      if (running) openMap();
    },
    // V6.4 : le bouton Ping du module (toucher : « Ici », roue : Danger, Attaque, Repli, Aide, J'arrive) : multi.js
    ping: type => multiPing(type),
    dev: () => {
      devOpen = !devOpen;
      SND.play('click');
      devBuild();
    }
  }
});
// sous les panneaux du jeu (la lunette, les gains, les repères et le grand message passent par-dessus)
$('stage').insertBefore(ath.racine, $('hud'));
ath.zones.panneaux.append($('wave'));
ath.zones.gauche.append($('devP'), $('fps'));
// le joystick du module : joy.f (avant), joy.r (côté) entre −1 et 1 ; joy.id vaut null quand aucun doigt n'est posé
const joy = ath.joy;
// V4.9 : le bouclier de la Soigneuse, une barre bleue par-dessus la vie du module (#hp)
{
  const bouclier = document.createElement('i');
  bouclier.id = 'hpS';
  $('hp').appendChild(bouclier);
}

// ---------------------------------------------------------------- messages
// petite annonce sous le bandeau (pilule de l'ATH, même forme que partout ; ms : durée, 2,2 s par défaut) ; #toast de l'ATH garde le texte, invisible
let toastT = null;
function toast(texte, ms) {
  if (ath && ath.toast) return ath.toast(texte, { duree: (ms || 2200) / 1000 });
  const el = $('toast');
  el.textContent = texte;
  el.classList.add('on');
  clearTimeout(toastT);
  toastT = setTimeout(() => el.classList.remove('on'), ms || 2200);
}
// grand message au tiers haut (cls : '' | 'red' | 'gold')
let bigT = null;
function bigMsg(titre, sous, cls, ms) {
  const el = $('big');
  el.querySelector('b').textContent = titre;
  el.querySelector('small').textContent = sous || '';
  el.className = 'on ' + (cls || '');
  clearTimeout(bigT);
  bigT = setTimeout(() => (el.className = cls || ''), ms || 2600);
}
// un point du monde → l'écran (−1 à 1 sur chaque axe), avec la caméra de l'affichage ; z = 9 s'il est derrière
function proj(x, y, z) {
  const c = camera.position,
    vx = x - c.x,
    vy = y - c.y,
    vz = z - c.z,
    cy = Math.cos(camera.rotation.y),
    sy = Math.sin(camera.rotation.y),
    cp = Math.cos(camera.rotation.x),
    sp = Math.sin(camera.rotation.x);
  const x1 = vx * cy - vz * sy,
    z1 = vx * sy + vz * cy,
    y2 = vy * cp + z1 * sp,
    z2 = -vy * sp + z1 * cp;
  if (z2 > -0.1) return { x: 9, y: 9, z: 9 };
  const f = Math.tan((camera.fov * Math.PI) / 360);
  return { x: x1 / (-z2 * f * camera.aspect), y: y2 / (-z2 * f), z: 0 };
}
// les gains qui flottent au-dessus d'un zombie abattu (« +12 $ ») : 8 au plus, réutilisés
const flos = [];
function floater(x, y, z, txt) {
  const ecran = proj(x, y, z);
  if (ecran.z > 1 || Math.abs(ecran.x) > 1.1 || Math.abs(ecran.y) > 1.1) return;
  let bulle = flos.find(f => f.t <= 0);
  if (!bulle) {
    if (flos.length >= 8) return;
    bulle = { el: document.createElement('div'), t: 0 };
    bulle.el.className = 'flo';
    $('floats').appendChild(bulle.el);
    flos.push(bulle);
  }
  const larg = $('hudIn').clientWidth,
    haut = $('hudIn').clientHeight;
  bulle.x = (ecran.x * 0.5 + 0.5) * larg;
  bulle.y = (-ecran.y * 0.5 + 0.5) * haut;
  bulle.t = 0.9;
  bulle.el.textContent = txt;
  bulle.el.style.display = 'block';
}
// fait monter et s'effacer les gains (0,9 s)
function flosTick(dt) {
  for (const bulle of flos) {
    if (bulle.t <= 0) continue;
    bulle.t -= dt;
    bulle.el.style.left = bulle.x + 'px';
    bulle.el.style.top = bulle.y - (0.9 - bulle.t) * 40 + 'px';
    bulle.el.style.opacity = Math.min(1, bulle.t * 2.5);
    if (bulle.t <= 0) bulle.el.style.display = 'none';
  }
}

// ---------------------------------------------------------------- l'interface pendant la partie
// le bouton « Améliorations » entre deux jours (« Ils arrivent ») ; en mode fuite, les améliorations s'achètent aux boutiques (toit, rez-de-chaussée) :
// « Boutique » n'apparaît qu'à côté d'une boutique, à tout moment. Son état (btnTree) est lu par athBoutons.
let btnTree = { visible: false, nom: 'Arbre', actif: false };
function treeBtn() {
  const btn = btnTree;
  if (!S) {
    btn.visible = false;
    return;
  }
  if (S.mode === 'out') {
    const boutique = shopNear(S);
    btn.visible = boutique >= 0 && S.phase !== 'dead' && S.phase !== 'won' && !S.p.clb;
    btn.nom = 'Boutique';
  } else {
    btn.visible = S.phase === 'prep';
    btn.nom = 'Arbre';
  }
  // (comme le Marchand de L'Île des Cinq) : le bouton pâlit quand rien n'est achetable, et se dore sinon.
  // Recalculé seulement quand l'argent ou l'arbre changent.
  // V6.1 : l'invité d'une partie à plusieurs n'achète pas (l'arbre est celui de l'hôte) : le bouton ne se dore jamais
  if (btn.visible && arbreDeLHote()) btn.actif = false;
  else if (btn.visible) {
    let niveaux = 0;
    for (const id in save.lv) niveaux += save.lv[id] || 0;
    const cle = save.cash + ':' + niveaux;
    if (btn._k !== cle) {
      btn._k = cle;
      btn.actif = NODES.some(n => {
        const niv = save.lv[n.id] || 0;
        return visible(n) && niv < n.max && save.cash >= nodeCost(n, niv);
      });
    }
  }
}
// les boutons du jeu, sous le sous-menu de l'outil (haut à droite) : Améliorations / Boutique (V6.3 : « Règles » n'y est plus, il reste dans la carte)
function athBoutons() {
  ath.boutons([{ id: 'bTree', nom: btnTree.nom, visible: btnTree.visible, actif: btnTree.actif, sur: () => openTree('run') }]);
}
// au début de chaque préparation (et d'une partie) : sous-menu et bouton d'améliorations
function prepUI() {
  subBuild();
  treeBtn();
}
// le bandeau du haut : « Jour 1/10 · 1 sur le toit · Ville 150 · $ 92,1k · Niv. Toit » (la Vie seulement dans « Ils arrivent », les zombies restants pendant le jour),
// l'alerte rouge « Dedans » et les alliés du multi
let dedansT = 0,
  dedansN = 0,
  alliesT = 0;
function athEcran(dt, phase, dedans) {
  const p = S.p,
    multi = MULTI.actif ? 1 + MULTI.pairs.size : 0,
    // petit téléphone (moins de 720 px de large dans le repère du jeu) : le bandeau, coincé entre la mini-carte et la barre d'outils, perd « Niv. » et raccourcit « Zombies »
    etroit = (rot ? innerHeight : innerWidth) < 720,
    stats = [
      multi ? { nom: '', valeur: multi + ' sur le toit' } : null,
      S.mode === 'out'
        ? { nom: 'Ville', valeur: Math.ceil(S.city), couleur: S.city < ((S.invite && S.mVilleMax) || S.P.hp) * 0.3 ? '#ff7a6b' : '' }
        : { nom: 'Vie', valeur: Math.ceil(p.hp), couleur: p.hp < p.hpMax * 0.3 ? '#ff7a6b' : '' },
      phase === 'day' ? { nom: etroit ? 'Zomb.' : 'Zombies', valeur: fmt(Math.max(0, S.left)) } : null,
      { nom: 'Pièces', valeur: fmt(caisseAffichee()), couleur: '#ffcf5a' },
      etroit ? null : { nom: 'Niv.', valeur: S.plv >= NLV ? 'Toit' : S.plv === 0 ? 'RdC' : S.plv + 'e' }
    ].filter(Boolean);
  ath.bandeau(phase === 'rescue' ? "L'hélico arrive" : 'Jour ' + S.day + (S.endless ? ' (sans fin)' : '/10'), stats);
  // « Dedans » : les zombies entrés dans l'immeuble, en alerte rouge (réaffirmée toutes les secondes, elle s'efface seule)
  dedansT -= dt;
  if (dedans && (dedans !== dedansN || dedansT <= 0)) {
    dedansN = dedans;
    dedansT = 0.6;
    ath.alerte(dedans + ' dedans', { niveau: 'rouge', cle: 'dedans', duree: 1.2 });
  } else if (!dedans) dedansN = 0;
  // alliés (multi) : portrait = rond de la couleur de leur héros avec son initiale (le module), nom, vie publiée dans la présence (hp, en pour cent)
  alliesT -= dt;
  if (alliesT <= 0) {
    alliesT = 0.25;
    // V6.4 : la couleur de chaque allié est celle de la mini-carte et des pseudos (une couleur par joueur si deux ont le même héros)
    const col = multiCouleurs();
    ath.allies(
      joueursDistants()
        .filter(j => j && typeof j.id === 'string') // (qualité) liste abîmée : ignorée, comme pour les corps
        .map(j => ({
          id: j.id,
          nom: j.nom,
          hp: j.hp,
          max: 100,
          couleur: col[j.id] || (HEROS[j.heros] ? HEROS[j.heros].c : '#cfe')
        }))
    );
  }
  ath.dev(!!save.dev && running && !ov(), null);
}
// à chaque image pendant la partie : chiffres, panneau du jour, noms des boutons, Action selon l'outil, réticule, voile rouge, repères
function uiTick(dt) {
  const p = S.p,
    P = S.P;
  // le panneau du jour (dans la case « panneaux » du haut) ne sert qu'entre deux jours (aperçu, « Lancer le jour »), au jour tenu et à l'hélico ;
  // pendant le jour, c'est le bandeau qui porte les zombies restants, et l'alerte rouge ceux entrés dans l'immeuble
  const phase = S.phase;
  $('go').hidden = phase !== 'prep';
  $('wBar').hidden = true;
  $('wave').classList.toggle('vide', phase === 'day');
  let dedans = 0;
  if (phase === 'day')
    for (let k = 0; k < S.nAct; k++) {
      const i = S.act[k],
        etat = S.z.st[i];
      if (etat === 7 || (etat === 3 && S.z.lv[i] < NLV)) dedans++;
    }
  treeBtn();
  athBoutons(); // Améliorations / Boutique
  athEcran(dt, phase, dedans);
  // la vie (barre fine du module ; le bouclier de la Soigneuse n'a plus sa barre : il est dans le bandeau d'état des alliés et chez soi dans la vie affichée)
  ath.vie(p.hp, p.hpMax);
  $('hpS').style.width = Math.min(100, ((p.boucl || 0) / p.hpMax) * 100) + '%';
  if (phase === 'prep') {
    setTxt('wT', '', 'JOUR ' + S.day + (S.endless ? ' (sans fin)' : ''));
    $('wI').innerHTML =
      dayLine(S.day).replace(/(nouvelle route : .*)/, '<em>$1</em>') +
      (S.mode === 'out' ? "<br>Ils vont sortir de l'immeuble : couvre les sorties." : '<br>Pose tes tourelles, puis lance le jour.');
  } else if (phase === 'clear') {
    setTxt('wT', '', 'JOUR ' + S.day + ' TENU');
    $('wI').textContent = 'Le soleil se lève…';
  } else if (phase === 'rescue') {
    setTxt('wT', '', "L'HÉLICO ARRIVE");
    $('wI').textContent = S.heliT < 9 ? 'Tiens bon encore un peu…' : "Cours jusqu'à l'hélicoptère !";
  }
  // boutons du coin
  // tyrolienne et escalade : Saut change de nom au bon endroit (V4.7 : l'escalade est offerte, la tyrolienne se débloque)
  {
    const fuite = S.mode === 'out' && !flying(),
      tyro = fuite && S.P.tyro.on ? zipSpot(S) : null,
      prise = fuite && !tyro ? climbSpot(S) : null,
      escalade = prise && (prise.free || S.P.grimpe.on) ? prise : null,
      clb = !!(escalade || tyro || S.p.zip);
    setLbl('bJump', S.p.zip ? 'Lâcher' : tyro ? 'Tyrolienne' : escalade ? (escalade.dir > 0 ? 'Grimper' : 'Descendre') : 'Saut');
    ath.el.bJump.classList.toggle('clb', clb);
  }
  // compétence et ultime : ceux du héros (mode fuite), sinon Missile et Onde
  const btnComp = ath.el.bAb,
    btnUlt = ath.el.bUlt;
  if (S.hero) {
    const hero = HEROS[S.hero];
    setLbl('bAb', hero.sk);
    setLbl('bUlt', hero.ul);
    btnComp.style.borderColor = S.hab > 0 ? '' : elCouleur(elH(S));
    ath.pad('comp', { cd: S.hab > 0, sous: S.hab > 0 ? Math.ceil(S.hab) + ' s' : 'prêt' });
    ath.pad('ult', { rdy: S.ult >= 1, idle: false, sous: Math.floor(S.ult * 100) + ' %' });
  } else {
    setLbl('bAb', 'Missile');
    setLbl('bUlt', 'Onde');
    btnComp.style.borderColor = '';
    ath.pad('comp', { cd: !P.mis.on || S.misCd > 0, sous: !P.mis.on ? '—' : S.misCd > 0 ? Math.ceil(S.misCd) + ' s' : 'prêt' });
    ath.pad('ult', { rdy: P.onde.on && S.ult >= 1, idle: !P.onde.on, sous: !P.onde.on ? '—' : Math.floor(S.ult * 100) + ' %' });
  }
  // Action et bouton libre selon l'outil en main
  if (tool === 'fusil') {
    const arme = weapOf(S);
    // V6.7 : le gros bouton est « Viser » (le module l'étiquette) : tenu, l'arme tire seule sur une cible ; le Sniper tire au relâcher
    if (arme.scope) padSet('Viser', 'relâche', '', '', '', false, 'Sniper', 'garde Viser, lâche pour tirer');
    else padSet('Viser', autoOn && ath.visee ? 'auto' : '', '', '', '', false);
  } else if (tool === 'masse') {
    padSet('Frapper', '', '', '', '', false, 'Masse', 'casse les cloisons');
  } else if (tool === 'marteau') {
    aimSlot = pickSlot();
    aimDoor = doorPick(S);
    // un emplacement et une porte visés : la porte passe avant un emplacement lointain (vu par l'embrasure)
    if (aimSlot >= 0 && aimDoor >= 0) {
      const emp = SLOTS[aimSlot],
        oeil = eyeP(S.p);
      if (Math.hypot(emp.x - oeil[0], emp.y - oeil[1], emp.z - oeil[2]) < 3.2) aimDoor = -1;
      else aimSlot = -1;
    }
    if (aimSlot >= 0 && tourelleAutre(aimSlot)) {
      // V4.6 : à plusieurs, la tourelle d'un autre joueur occupe l'emplacement
      const posee = save.layout[aimSlot];
      padSet('—', '', 'idle', posee ? 'Retirer' : '', '', false, SLOTS[aimSlot].n, "pris par la tourelle d'un autre joueur", true);
    } else if (aimSlot >= 0) {
      const emp = SLOTS[aimSlot],
        posee = save.layout[aimSlot],
        plein = !posee && placedCount(save) >= P.turrets;
      padSet(
        posee === ptype ? '—' : posee ? 'Remplacer' : 'Poser',
        '',
        plein ? 'poor' : 'go',
        posee ? 'Retirer' : '',
        '',
        false,
        emp.n,
        posee ? TT[posee].n + (posee !== ptype ? ' → ' + TT[ptype].n : '') : plein ? 'plus de tourelle libre' : 'vide → ' + TT[ptype].n,
        plein
      );
    } else if (aimDoor >= 0) {
      const porte = DOORS[aimDoor],
        plein = porte.planks >= PLANKS_MAX;
      padSet(
        'Barricader',
        plein ? 'Complet' : porte.planks + ' / ' + PLANKS_MAX,
        plein ? 'idle' : 'go',
        '',
        '',
        false,
        doorName(porte),
        plein ? 'barricadée' : firing || keys['f'] ? 'on cloue…' : 'maintiens appuyé'
      );
    } else padSet('Poser', '', 'idle', '', '', false, '', S.mode === 'out' ? 'Vise un cercle blanc ou une porte' : 'Vise un cercle blanc');
  } else if (tool === 'leurre') {
    const recharge = S.leuCd;
    padSet(
      'Lancer',
      recharge > 0 ? Math.ceil(recharge) + ' s' : '',
      recharge > 0 || phase !== 'day' ? 'idle' : 'go',
      '',
      '',
      false,
      'Leurre',
      'attire la horde au sol'
    );
  } else if (tool === 'grappin') {
    // V4.7 : le grappin : où il mène, sous le viseur
    const recharge = S.grapCd || 0,
      g = S.p.clb ? null : grappinVise(S);
    padSet(
      'Lancer',
      recharge > 0 ? recharge.toFixed(1) + ' s' : '',
      g && recharge <= 0 ? 'go' : 'idle',
      '',
      '',
      false,
      'Grappin',
      S.p.clb ? '' : g ? 'vers ' + g.n : 'rien à attraper (' + S.P.grap.r + ' m)',
      !g && !S.p.clb
    );
  } else if (tool === 'frappe') {
    const recharge = S.airCd;
    padSet(
      'Appeler',
      recharge > 0 ? Math.ceil(recharge) + ' s' : '',
      recharge > 0 || phase !== 'day' ? 'idle' : 'go',
      '',
      '',
      false,
      'Frappe aérienne',
      'vise une rue'
    );
  }
  if (tool !== 'marteau') aimSlot = aimDoor = -1;
  // le panneau du jour ne cache pas la porte qu'on barricade
  $('wave').classList.toggle('mini', aimDoor >= 0 && aimSlot < 0);
  hotTick();
  // réticule, douleur
  const reticule = ath.el.viseur;
  reticule.classList.toggle('on', autoOn);
  // V4.9 : Sniper, le tir est chargé
  reticule.classList.toggle('charge', !!(S.voie && tirCharge(S)));
  if (p.hp > lastHp) hurtAcc = 0;
  if (p.hp < lastHp) {
    hurtV = Math.min(1, hurtV + (lastHp - p.hp) / 25 + 0.15);
    // V4.0 : le joueur mordu s'entend enfin (le son existait sans être joué) : un coup sourd tous les 3 PV perdus, au plus toutes les 0,2 s
    hurtAcc += lastHp - p.hp;
    if (hurtAcc >= 3) {
      hurtAcc = 0;
      SND.play('hurt');
    }
  }
  lastHp = p.hp;
  hurtV = Math.max(0, hurtV - dt * 0.9);
  $('hurt').style.opacity = Math.max(hurtV, p.hp < p.hpMax * 0.25 ? 0.35 + Math.sin(performance.now() / 180) * 0.15 : 0);
  edgeTick();
}
// mode fuite : les rues où ils sont nombreux à filer (hors de la vue), sur les bords de l'écran (les 4 côtés groupent les 8 rues)
function edgeOut() {
  const Z = S.z,
    parRue = [0, 0, 0, 0, 0, 0, 0, 0];
  for (let k = 0; k < S.nAct; k++) {
    const i = S.act[k];
    if (Z.st[i] && !inPlaza(Z.x[i], Z.z[i])) parRue[Z.road[i]]++;
  }
  const cotes = [[], [], [], []];
  for (let r = 0; r < 8; r++) {
    if (!parRue[r]) continue;
    const rue = ROADS[r],
      angle = Math.atan2(-(rue.b[0] - S.p.x), -(rue.b[1] - S.p.z)) - S.p.yaw,
      ecart = Math.atan2(Math.sin(angle), Math.cos(angle));
    if (Math.abs(ecart) < 0.55) continue;
    cotes[ecart > 0 ? 0 : 1].push([rue.n, parRue[r]]);
  }
  // V6.9 (sa capture) : plus d'étiquettes au milieu de l'écran : une seule alerte sous le bandeau, « ◀ 4 Nord · 29 Sud ▶ s'enfuient »
  const parts = [];
  for (let k = 0; k < 4; k++) {
    edgeEls[k].hidden = true;
    const liste = cotes[k];
    if (!liste || !liste.length) continue;
    const nombre = liste.reduce((somme, q) => somme + q[1], 0),
      noms = liste.map(q => q[0].replace('ruelle ', '')).join(', ');
    parts.push((k === 0 ? '◀ ' : '') + nombre + ' ' + noms + (k === 1 ? ' ▶' : ''));
  }
  const txt = parts.length ? parts.join(' · ') + ' s’enfuient' : '',
    now = performance.now();
  if (txt && (txt !== fuiteTxt || now - fuiteT > 400)) {
    fuiteT = now;
    ath.alerte(txt, { cle: 'fuite', duree: 0.8 });
  }
  fuiteTxt = txt;
}
let fuiteTxt = '',
  fuiteT = 0;
// repères au bord de l'écran (4 étiquettes réutilisées) : « Ils arrivent », là où ils arrivent en haut des façades
const edgeEls = [0, 1, 2, 3].map(() => {
  const el = document.createElement('div');
  el.className = 'edge';
  el.hidden = true;
  $('edges').appendChild(el);
  return el;
});
// une image sur six seulement
let edgeT = 0;
function edgeTick() {
  if ((edgeT += 1) % 6) return;
  const Z = S.z,
    parFace = [0, 0, 0, 0];
  if (S.mode === 'out') {
    edgeOut();
    return;
  }
  for (let k = 0; k < S.nAct; k++) {
    const i = S.act[k];
    if (Z.st[i] === 2 && Z.y[i] > H - 5) parFace[Z.f[i]]++;
  }
  for (let face = 0; face < 4; face++) {
    const el = edgeEls[face],
      nombre = parFace[face];
    if (!nombre) {
      el.hidden = true;
      continue;
    }
    const fx = FACES[face][0] * FDI(face),
      fz = FACES[face][1] * FDI(face),
      angle = Math.atan2(-(fx - S.p.x), -(fz - S.p.z)) - S.p.yaw;
    let ecart = Math.atan2(Math.sin(angle), Math.cos(angle));
    if (Math.abs(ecart) < 0.55) {
      el.hidden = true;
      continue;
    }
    el.hidden = false;
    el.textContent = (ecart > 0 ? '◀ ' : '') + nombre + ' en haut · ' + FACEN[face] + (ecart < 0 ? ' ▶' : '');
    el.style.left = ecart > 0 ? '120px' : '';
    el.style.right = ecart < 0 ? '250px' : '';
  }
}
// le réticule devient rouge quand un zombie est dans l'axe (et l'arme tire toute seule si on vise) ; les murs arrêtent la vue
function onTarget() {
  const p = S.p,
    dir = viewDir(p),
    oeil = eyeP(p),
    Z = S.z;
  let portee = Math.min(150, weapOf(S).range);
  if (dir[1] < -1e-3) portee = Math.min(portee, oeil[1] / -dir[1]);
  portee = rayWall(oeil[0], oeil[1], oeil[2], dir[0], dir[1], dir[2], portee);
  for (let k = 0; k < S.nAct; k++) {
    const i = S.act[k];
    if (Z.st[i] === 0) continue;
    const type = ZT[Z.ty[i]],
      cx = Z.x[i] - oeil[0],
      cy = Z.y[i] + 1.05 * type.sc - oeil[1],
      cz = Z.z[i] - oeil[2],
      dist = cx * dir[0] + cy * dir[1] + cz * dir[2];
    if (dist < 0.3 || dist > portee + 0.4) continue;
    const ecart2 = cx * cx + cy * cy + cz * cz - dist * dist,
      tol = type.r * 1.05 + 0.15 + dist * 0.014;
    if (ecart2 < tol * tol) return true;
  }
  return false;
}
