// [lobby/outils.js] La barre d'outils du lobby : main, marteau, pelle ; viser, tracer, agir (lobAct).
// ---- barre d'outils du lobby : la main (entrer, parler), le marteau (bâtir, ranger), la pelle (monter, creuser, aplanir le terrain)
const LTOOLS = { main: 'Main', marteau: 'Marteau', pelle: 'Pelle' },
  LMODES = { up: 'Monter', down: 'Creuser', flat: 'Aplanir' };
// les icônes de la barre d'outils commune, dessinées sur une case de 48 px
function lobIcone(k) {
  return g => {
    g.fillStyle = '#ecf7f8';
    g.beginPath();
    if (k === 'pelle') {
      g.rect(21, 4, 6, 22);
      g.moveTo(10, 24);
      g.lineTo(38, 24);
      g.lineTo(34, 38);
      g.lineTo(24, 45);
      g.lineTo(14, 38);
      g.closePath();
    } else if (k === 'marteau') {
      g.rect(7, 6, 34, 15);
      g.rect(21, 21, 6, 23);
    } else {
      g.rect(14, 20, 22, 22);
      for (let i = 0; i < 4; i++) g.rect(14 + i * 5.7, 7 + (i % 3 ? 0 : 4), 4.6, 16);
      g.rect(6, 24, 9, 6);
    }
    g.fill();
  };
}
// la barre d'outils : Main, Marteau, Pelle (l'arme n'y est plus : « aucun outil en main » veut dire l'arme, choisie dans le sélecteur). En visite : le marteau et la pelle sont verrouillés.
function athOutils() {
  ath.outils(
    Object.keys(LTOOLS).map(k => ({
      id: k,
      nom: LTOOLS[k],
      icone: lobIcone(k),
      verrou: VISIT.on && !crewBatit() && k !== 'main',
      msg: CREW.on ? CREWNO : VISITNO
    }))
  );
}
// le sous-menu de l'outil en main (case sous la barre d'outils). Pelle : le mode. Marteau : le bâtiment à poser, d'un cran à l'autre (◀ ▶ : il y en a trop pour les montrer tous). « Tout ranger » et « Village d'exemple » sont dans les réglages de la carte (la mini-carte).
function lobBar() {
  let L = [];
  if (LB.tool === 'pelle' && pelleOn())
    L = pelleMenu(); // (V19.18) sur son île d'essai : Sculpter / Peindre, Pinceau, Annuler (lobby/pelle.js)
  else if (LB.tool === 'pelle')
    L = Object.keys(LMODES)
      .map(k => ({ id: k, nom: LMODES[k], actif: k === LB.mode }))
      .concat(packsPelleMenu()); // (relief de base) « Tout à plat », « Relief de base » (lobby/packs.js)
  // (ressources) le Marteau ne bâtit plus (il faut aller à l'Atelier des bâtisseurs) : plus de sélection de bâtiment, il déplace et range
  // (V19.17) sauf sur son île d'essai : le catalogue, le fantôme, Annuler (lobby/construire.js)
  if (LB.tool === 'marteau' && consOn()) L = consMenu();
  ath.sousMenu(L, lobSousChoix);
}
function lobSousChoix(k) {
  if (consChoix(k) || pelleChoix(k) || archChoix(k)) {
    lobBar();
    LB.sig = '';
    return;
  }
  if (k[0] === '!') {
    const a = k.slice(1);
    if (LB.arm !== a) {
      LB.arm = a;
      lobBar();
      return;
    }
    LB.arm = '';
    if ((a === 'plat' || a === 'base') && pelleOn()) pelleGarde(); // (V19.18) Annuler le rend
    if (a === 'plat' || a === 'base') packsRelief(a);
    else if (a === 'demo') {
      vilDemo();
      lobSpawn();
      toast("Village d'exemple installé");
    } else {
      vilClear();
      toast('Île vidée');
    }
    lobBar();
    LB.sig = '';
    return;
  }
  LB.arm = '';
  if (LB.tool === 'pelle') {
    LB.mode = k;
    LB.a = null;
  } else if (k === '<' || k === '>') {
    const i = CATK.indexOf(LB.item);
    LB.item = CATK[(i + (k === '>' ? 1 : CATK.length - 1)) % CATK.length];
    LB.rot = 0;
  } else {
    LB.item = k;
    LB.rot = 0;
  }
  lobBar();
  LB.sig = '';
}
function lobTool(k) {
  if (VISIT.on && !crewBatit() && k !== 'main' && k !== 'arme') {
    toast(CREW.on ? CREWNO : VISITNO);
    toastT = 3.5;
    k = 'main';
  }
  if (k !== LB.tool) ath.viser(false);
  if (CONS.B) consLacher(); // (V19.17) un bâtiment pris au Marteau revient à sa place
  LB.arm = '';
  LB.tool = k;
  LB.a = null;
  LB.sig = '';
  if (k === 'marteau') pastVu('evo'); // (pastilles) le marteau en main : le nouveau bâtiment a été vu
  if (k === 'marteau') LB.item = '';
  if (LB.dirty && k !== 'pelle') {
    terrSave();
    persist();
    LB.dirty = 0;
  }
  ath.enMain(k === 'arme' ? null : k);
  lobBar();
}
// fantôme de pose et anneau de la pelle
const lGhostM = new THREE.MeshBasicMaterial({ color: 0x7cf07a, transparent: true, opacity: 0.72, depthWrite: false }), // (V19.17) plus visible
  lGhostMs = { m: lGhostM, s: lGhostM, g: lGhostM, x: lGhostM },
  lGhost = new THREE.Group();
lGhost.visible = false;
lob.add(lGhost);
const BRUSH = 3.2,
  lRing = new THREE.Mesh(
    new THREE.TorusGeometry(BRUSH, 0.07, 6, 40),
    new THREE.MeshBasicMaterial({
      color: 0xffcf5a,
      transparent: true,
      opacity: 0.9,
      depthWrite: false,
      depthTest: false,
      fog: false
    })
  );
lRing.renderOrder = 5;
lRing.rotation.x = Math.PI / 2;
lRing.visible = false;
lob.add(lRing);
const lRingA = new THREE.Mesh(lRing.geometry, lRing.material),
  lBar3 = new THREE.Mesh(new THREE.BoxGeometry(1, 0.1, 0.35), lRing.material);
lRingA.rotation.x = Math.PI / 2;
lRingA.renderOrder = lBar3.renderOrder = 5;
lRingA.visible = lBar3.visible = false;
lob.add(lRingA);
lob.add(lBar3);
function lGhostSet(k) {
  if (k === 'place') k += LGAMES.length + '_' + CITE;
  if (lGhost.userData.k === k) return;
  lGhost.userData.k = k;
  while (lGhost.children.length) lGhost.remove(lGhost.children[0]);
  if (k.startsWith('place')) {
    // la place : la porte est au point visé ; le fantôme montre l'emprise de la Citadelle (un cercle de rayon Rout derrière la porte), la tour, la porte et un disque par portail, à leur hauteur (il tourne avec le regard)
    const n = LGAMES.length,
      P = CITPLAN(n, CITE),
      ring = new THREE.Mesh(new THREE.RingGeometry(P.Rout - 0.5, P.Rout, 64), lGhostM),
      tour = new THREE.Mesh(new THREE.CircleGeometry(P.tour.r, 32), lGhostM),
      porte = new THREE.Mesh(new THREE.PlaneGeometry(P.porte.w, 1.4), lGhostM);
    ring.rotation.x = tour.rotation.x = porte.rotation.x = -Math.PI / 2;
    ring.position.set(0, 0.05, -P.Rout);
    tour.position.set(0, 0.05, -P.Rout);
    porte.position.set(0, 0.06, 0);
    lGhost.add(ring, tour, porte);
    for (const o of placePos(0, 0, 0, n, CITE)) {
      const disc = new THREE.Mesh(new THREE.CircleGeometry(3.3, 24), lGhostM);
      disc.position.set(o[0], o[3] + 3.3, o[1]);
      disc.rotation.y = o[2];
      lGhost.add(disc);
    }
    return;
  }
  const C = CAT[k],
    g = K.inst(prepOf(C.ms[0], C.el ? elCtx(elH(tHero)) : undefined, C.el ? elH(tHero) : undefined), {
      cast: false,
      recv: false,
      mats: lGhostMs
    }),
    p = g.userData.prep;
  if (p.scale) g.scale.setScalar(p.scale);
  lGhost.add(g);
}
// point visé sur le terrain : on suit le regard jusqu'à toucher le sol (au plus `max` mètres devant soi)
function lobAim() {
  if (archAim()) return; // (V19.19) d'en haut : le point visé est au milieu de l'écran
  const cp = Math.cos(LB.pitch),
    dx = -Math.sin(LB.yaw),
    dz = -Math.cos(LB.yaw),
    dy = Math.sin(LB.pitch),
    ey = LB.y + LB.eye;
  if (consOn() && lobVise(dx * cp, dy, dz * cp, ey)) return; // (V21.2) sur son île d'essai : le point visé suit le milieu de l'écran, même de loin (en vol aussi)
  let d = 16;
  if (dy < -0.05)
    for (d = 3; d < 16; d += 0.3) {
      if (ey + dy * d <= hAt(LB.x + dx * cp * d, LB.z + dz * cp * d)) break;
    }
  const g = Math.max(3, Math.min(16, d * (dy < -0.05 ? cp : 1)));
  LB.tx = LB.x + dx * g;
  LB.tz = LB.z + dz * g;
}
// (V21.2) le rayon du regard (du milieu de l'écran) jusqu'au sol, à 320 m au plus : rend vrai s'il le touche (LB.tx, LB.tz : le point touché)
function lobVise(vx, vy, vz, ey) {
  const ox = LB.x,
    oz = LB.z,
    au = d => ey + vy * d - hAt(ox + vx * d, oz + vz * d);
  let a = 0.5,
    d = 0.5;
  while (d < 320) {
    const n = d + Math.max(0.5, d * 0.06);
    if (au(n) <= 0) {
      a = d;
      d = n;
      for (let k = 0; k < 12; k++) {
        const m = (a + d) / 2;
        if (au(m) <= 0) d = m;
        else a = m;
      }
      LB.tx = ox + vx * d;
      LB.tz = oz + vz * d;
      return Math.hypot(LB.tx, LB.tz) < RI + 2;
    }
    d = n;
  }
  return false;
}
// pelle : Monter ajoute un cran (1,6 m) à l'endroit visé, Creuser en retire un, Aplanir ramène le sol à la hauteur de ses pieds. Un appui = une fois ; doigt maintenu = à la chaîne.
const LSTEP = 1.6,
  LLINE = 96,
  LBR = 6.4;
function lobLineWhy(ax, az, bx, bz) {
  if (Math.hypot(bx - ax, bz - az) > LLINE) return 'Tracé trop long';
  if (Math.hypot(bx, bz) > RI - 2 || Math.hypot(ax, az) > RI - 2) return "Hors de l'île";
  return '';
}
function lobLine(ax, az, bx, bz, m, href) {
  if (lobLineWhy(ax, az, bx, bz)) return false;
  const vx = bx - ax,
    vz = bz - az,
    l2 = vx * vx + vz * vz,
    hA = href === undefined ? hAt(ax, az) : href,
    BR = pelleRayon(); // (V19.18) la taille du pinceau (lobby/pelle.js) ; sur une vraie île, LBR
  const ST = LSTEP * Math.min(4, Math.max(1, BR / 12)); // (V21.2) un gros pinceau monte ou creuse plus d'un coup (6,4 m au plus)
  let ch = false;
  for (let i = 0; i < TH.length; i++) {
    if (TLOCK[i]) continue;
    const x = -VH + (i % VW) * VC,
      z = -VH + Math.floor(i / VW) * VC;
    let t = l2 > 0 ? ((x - ax) * vx + (z - az) * vz) / l2 : 0;
    t = Math.max(0, Math.min(1, t));
    const d = Math.hypot(x - ax - vx * t, z - az - vz * t);
    if (d >= BR) continue;
    const w = 0.5 + 0.5 * Math.cos((Math.PI * d) / BR);
    let hh = TH[i];
    if (m === 'lisse') {
      // (V19.18) Lisser : chaque sommet va vers la moyenne de ses voisins (les bosses et les marches s'adoucissent)
      const av = (HTT[i - 1] + HTT[i + 1] + HTT[i - VW] + HTT[i + VW]) / 4;
      if (Number.isFinite(av)) hh += (av - HTT[i]) * w * 0.7;
    } else if (m === 'up') hh += ST * w;
    else if (m === 'down') hh -= ST * w;
    else hh += (hA - MH[i] - hh) * Math.min(1, w * 1.6);
    hh = Math.max(tMinQ(i), Math.min(tMaxQ(i), hh)); // (V21.2) sur son île d'essai, bien plus profond, et dans la montagne (lobby/terrain.js)
    if (hh !== TH[i]) {
      TH[i] = hh;
      ch = true;
    }
  }
  if (ch) {
    terrDraw();
    terrSave();
    vilGround();
    pksSuivreSol((ax + bx) / 2, (az + bz) / 2, BR + Math.sqrt(l2) / 2); // (V21.2) la forêt suit le sol (lobby/packs.js)
    persist();
    SND.play('stone');
  }
  return ch;
}
function lobAct(n) {
  const N = LB.near;
  if (lobOv()) return;
  if (LB.tool === 'marteau') {
    if (typeof bioAct === 'function' && bioAct(n)) return; // (nouveau rendu, bloc D) poser ou ranger un biome (lobby/rendu-biomes.js)
    if (consAct(n)) return; // (V19.17) construire en se promenant, sur son île d'essai (lobby/construire.js)
    if (LB.item === 'place') {
      // la place des portails en main : Poser (elle change d'endroit), Tourner
      if (n === 1) {
        if (vilPlace('place', LB.tx, LB.tz, LB.yaw + LB.rot)) {
          LB.item = '';
          lobBar();
          toast('Place des portails : déplacée');
        } else if (LB.why) toast(LB.why);
      } else if (n === 2) LB.rot += Math.PI / 4;
      return;
    }
    if (n === 1 && LB.takeB) {
      // déplacer le bâtiment touché : la vue du ciel
      if (typeof atelDeplacer === 'function') atelDeplacer(LB.takeB);
    } else if (n === 1 && LB.takeP && (!VISIT.on || crewBatit())) {
      // toucher un portail prend la place entière : on vise le nouvel endroit, puis Poser
      LB.item = 'place';
      LB.rot = 0;
      lobBar();
      toast('Place des portails en main : vise où la poser, puis Poser');
      toastT = 3.5;
    } else if (n === 1) {
      toast('Pour bâtir, va à l’Atelier des bâtisseurs');
      toastT = 3;
    } else if (n === 3 && LB.takeB) {
      const B = LB.takeB;
      if (B.o) {
        toast('Cette maison est celle de ' + (B.on || 'un membre') + ' : lui seul la range');
        toastT = 3.5;
        return;
      }
      if (B.t === 'carriere' && save.vil.filter(V => V.t === 'carriere').length < 2) {
        // (V18.5) la dernière Carrière : sans Marbrufle, plus rien ne se bâtit
        toast('C’est ta seule Carrière : elle ne se range pas. Déplace-la avec Action');
        toastT = 3.5;
        return;
      }
      if (B.t === 'atelier') {
        // (V18.2) sans lui, plus rien ne se bâtit : il se déplace (Action) mais ne se range pas
        toast('L’Atelier des bâtisseurs ne se range pas : c’est là qu’on bâtit. Déplace-le avec Action');
        toastT = 3.5;
        return;
      }
      consNote('range', B);
      vilTake(B);
      toast(CAT[B.t].n + ' : rangé' + (B.c ? ' · +' + B.c + ' or' : '') + (B.az ? ' · +' + B.az + ' Alzium' : ''));
    }
    return;
  }
  // avec l'arme en main, Viser tire tout seul sur une cible (cbTick) ; le bouton libre « Montre » l'arme (inspection)
  // (V21.4) avec la roue, l'arme en main devant une porte : le bouton libre (n = 4) ouvre comme la main
  if (LB.tool === 'arme' && n !== 4) {
    if (n === 2) armeShow();
    return;
  }
  if (LB.tool === 'main' && n === 2) {
    if (N && N.B && N.k !== 'heros') {
      if (VISIT.on && N.B.t !== 'maison' && !(crewBatit() && !N.B.o)) {
        toast(CREW.on ? CREWNO : VISITNO);
        toastT = 3.5;
      } else upOpen(N.B);
    }
    return;
  }
  if (LB.tool === 'pelle') {
    if (n !== 1) return;
    const w = lobLineWhy(LB.tx, LB.tz, LB.tx, LB.tz);
    if (w) {
      toast(w);
      return;
    }
    LB.flatH = flying() ? hAt(LB.tx, LB.tz) : LB.y; // (V21.2) en vol : la hauteur du sol visé
    LB.last = [LB.tx, LB.tz];
    if (!pelleCoup(LB.tx, LB.tz, true)) toast('Rien à modifier ici'); // (V19.18) sculpter ou peindre (lobby/pelle.js)
    return;
  }
  if (!N) return;
  if (N.k === 'guide') {
    guideTalk();
    return;
  }
  // (le livre, lot 1) un villageois : sa fiche (lobby/vie-fiche.js)
  if (N.k === 'pnj') {
    vieFiche(N.N.P);
    return;
  }
  // (le livre, lot 2) un personnage ou un objet d'une quête (lobby/quetes-monde.js)
  if (N.k === 'qt') {
    qtAct(N);
    return;
  }
  // (le livre, lot 4) un compagnon : sa fiche ; ma statue : mon perso (lobby/perso-monde.js)
  if (N.k === 'l4') {
    l4Act(N);
    return;
  }
  // (V26.1) un invité regarde les bâtiments des places, il n'y touche pas
  if ((N.k === 'l3' || N.k === 'l5') && solInvite()) {
    toast(VISITNO);
    toastT = 3.5;
    return;
  }
  // (le livre, lot 5) le Port des nuages : sa page (lobby/expe-monde.js)
  if (N.k === 'l5') {
    l5Act(N);
    return;
  }
  // (le livre, lot 3) le panneau d'un chantier, le Moulin, la Serre, la bannière du crew (lobby/bientot-monde.js)
  if (N.k === 'l3') {
    l3Act(N);
    return;
  }
  // (ressources) un bâtiment en chantier : Action ouvre « Accélérer » (lobby/chantiers.js) ; en visite d'un crew, tout le monde peut
  if (N.B && !N.B.o && typeof chanEnCours === 'function' && chanEnCours(N.B) && N.k !== 'heros') {
    if (chanPeutAcc()) chanAccOuvrir(N.B);
    else {
      toast(VISITNO);
      toastT = 3.5;
    }
    return;
  }
  // (crew céleste) le palais : sa porte et les objets de chaque appart ouvrent le panneau du palais, chez soi comme ailleurs (son appart : « Chez toi » ; celui d'un autre : « Appart de X »)
  if ((N.k === 'maison' || N.k === 'chez') && N.B && N.B.t === 'maison') {
    palaisAction(N);
    return;
  }
  if (VISIT.on && N.B && !myB(N.B)) {
    toast("Tu n'as pas encore ce bâtiment sur ton île : ici, il ne s'ouvre pas pour toi");
    toastT = 3.5;
    return;
  }
  if (N.k === 'portal') {
    if (!N.G.open) toast('Ce portail est encore scellé');
    else portailOpen(N.G.id);
  } else if (N.k === 'hall') hallOpen();
  else if (N.k === 'heros') hallOpen(N.e);
  else if (N.k === 'armes') batOuvrir('armes', '', { B: N.B });
  else if (N.k === 'vitrine') armesVoir(N.w);
  else if (N.k === 'piece') lootOpen(N.p);
  else if (N.k === 'chez') homeOpen(N.ch);
  else if (N.k === 'defi') tavOpen(N.i);
  else if (N.k === 'record') renOpen('rec');
  else if (N.k === 'article') shopOpen(N.a);
  else if (N.k === 'wagon' || N.k === 'filon') mineVoir(N);
  else if (N.k === 'autel') elemOpen(N.i);
  else if (N.k === 'elem') elemOpen();
  else if (N.k === 'sanct') sanctOuvrir();
  else if (N.k === 'atelier' || N.k === 'maquette') {
    if (typeof atelierAction === 'function') atelierAction(N); // (ressources) lobby/atelier.js
  } else if (N.k === 'carriere') {
    if (typeof carriereAction === 'function') carriereAction(N); // (ressources) lobby/carrieres.js
  } else if (N.k === 'mairie' || N.k === 'camp')
    batOuvrir(N.k, '', { B: N.B }); // (île vivante) lobby/metiers.js
  else if (N.k === 'musee') lootOpen();
  else if (N.k === 'shop') shopOpen();
  else if (N.k === 'maison') homeOpen();
  else if (N.k === 'taverne') tavOpen();
  else if (N.k === 'mine') {
    if (VISIT.on && !crewBatit()) {
      toast(CREW.on ? CREWNO : VISITNO);
      toastT = 3.5;
    } else batOuvrir('mine', '', { B: N.B });
  }
}
// les boutons du lobby répondent dès que le doigt se pose (même avec l'autre pouce sur le joystick) ; le « clic » qui suit ne doit pas traverser vers le panneau qui vient de s'ouvrir
let lGuard = 0;
document.addEventListener(
  'click',
  e => {
    if (performance.now() < lGuard) {
      e.stopPropagation();
      e.preventDefault();
    }
  },
  true
);
