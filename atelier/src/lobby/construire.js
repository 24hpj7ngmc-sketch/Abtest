// [lobby/construire.js] (V19.17, demande de Grand Dieu tout-puissant : « me balader avec mon marteau et la pelle, puis construire, avec une vraie expérience de construction » ;
// ses choix : le Marteau d'abord, gratuit, pose libre au mètre près) Construire en se promenant, sur son île d'essai seulement (les vraies îles gardent l'Atelier des bâtisseurs, qui reste posé).
// Le Marteau en main : en bas, « Bâtiments » ou « Décors », puis ‹ nom › pour feuilleter le catalogue ; le fantôme suit le regard (vert : la place est libre ; rouge : la raison s'affiche),
// « Tourner », « Poser » (gratuit, tout de suite). Viser un bâtiment posé et « Prendre » : il suit le regard, « Poser » le repose ailleurs, « Lâcher » le remet où il était.
// « Annuler » défait la dernière pose, le dernier déplacement ou le dernier rangement (30 au plus, oubliés au rechargement).
// Branché dans lobby/outils.js (lobBar, lobSousChoix, lobTool, lobAct) et lobby/boucle.js (consTick, l'étiquette du bouton Action).
const CONS = { cat: '', annul: [], B: null, x0: 0, z0: 0, r0: 0, x: 0, z: 0, ry: 0 },
  consRingM = new THREE.MeshBasicMaterial({
    color: 0x7cf07a,
    transparent: true,
    opacity: 0.85,
    depthWrite: false,
    depthTest: false,
    fog: false,
    side: THREE.DoubleSide
  }),
  consRing = new THREE.Mesh(new THREE.RingGeometry(0.85, 1.2, 64), consRingM);
consRing.rotation.x = -Math.PI / 2;
consRing.renderOrder = 5;
consRing.visible = false;
lob.add(consRing);
// la construction libre est-elle ouverte ici ? Sur son île d'essai à soi seulement
function consOn() {
  const E = window.ESSAI && window.ESSAI.essai();
  return !!E && E.sorte === 'mien' && !VISIT.on;
}
// le catalogue d'une famille : 'bat' (les bâtiments) ou 'dec' (les décors) ; un bâtiment unique déjà posé n'y est plus
function consListe(c) {
  return CATK.filter(k => {
    const C = CAT[k];
    if (!C || C.place) return false;
    if ((c === 'bat') !== !!C.up) return false;
    if (C.nb && save.vil.filter(B => B.t === k).length >= C.nb()) return false; // (Carrières) une de plus à chaque évolution
    return !(C.u && save.vil.some(B => B.t === k && !B.o));
  });
}
// le rayon de ce qu'on a en main : le bâtiment pris garde le sien ; un neuf, celui de son modèle au niveau où il arrive
function consRayon() {
  if (CONS.B) return rOf(CONS.B);
  const C = CAT[LB.item];
  return C.up ? radAt(LB.item, LB.item === 'elem' ? Math.max(1, bLv('hall')) : 1) : C.r;
}
// le sous-menu du Marteau
function consMenu() {
  const L = [];
  if (CONS.B) L.push({ id: 'c:lacher', nom: 'Lâcher ' + CAT[CONS.B.t].n });
  else if (LB.item && LB.item !== 'place') {
    L.push({ id: 'c:<', nom: '‹' });
    L.push({ id: 'c:item', nom: CAT[LB.item].n, actif: true });
    L.push({ id: 'c:>', nom: '›' });
    L.push({ id: 'c:fermer', nom: 'Fermer' });
  } else {
    L.push({ id: 'c:bat', nom: 'Bâtiments' });
    L.push({ id: 'c:dec', nom: 'Décors' });
  }
  if (CONS.annul.length) L.push({ id: 'c:annul', nom: 'Annuler' });
  if (consOn()) L.push(archBouton()); // (V19.19) lobby/archi.js
  return L;
}
function consChoix(k) {
  if (typeof k !== 'string' || !k.startsWith('c:')) return false;
  const a = k.slice(2);
  if (a === 'bat' || a === 'dec') {
    const L = consListe(a);
    if (!L.length) {
      toast(a === 'bat' ? 'Tous les bâtiments sont déjà posés' : 'Aucun décor à poser');
      return true;
    }
    CONS.cat = a;
    LB.item = L[0];
    LB.rot = 0;
  } else if (a === '<' || a === '>') {
    const L = consListe(CONS.cat);
    if (L.length) {
      const i = L.indexOf(LB.item);
      LB.item = L[(i + (a === '>' ? 1 : L.length - 1) + (i < 0 ? 1 : 0)) % L.length];
    }
  } else if (a === 'fermer') LB.item = '';
  else if (a === 'lacher') consLacher();
  else if (a === 'annul') consAnnuler();
  return true;
}
// prendre un bâtiment posé : il suit le regard jusqu'à « Poser »
function consPrendre(B) {
  if (B.o) {
    toast('Cette maison est celle de ' + (B.on || 'un membre') + ' : lui seul la déplace');
    return;
  }
  CONS.B = B;
  CONS.x0 = B.x;
  CONS.z0 = B.z;
  CONS.r0 = B.r;
  LB.item = B.t;
  LB.rot = 0;
  SND.play('tick');
  lobBar();
}
// le bâtiment pris revient à sa place (on change d'outil, « Lâcher »)
function consLacher() {
  const B = CONS.B;
  if (!B) return;
  CONS.B = null;
  LB.item = '';
  const g = vilV.get(B.id);
  if (g) {
    g.position.set(B.x, B.y, B.z);
    g.rotation.y = B.r;
  }
  consRing.visible = false;
}
// une action à pouvoir défaire
function consNote(t, B) {
  if (!consOn()) return;
  CONS.annul.push({
    n: ++ILEZ.n,
    t,
    B,
    x: B.x,
    z: B.z,
    r: B.r,
    copie: t === 'range' ? JSON.parse(JSON.stringify(B)) : null
  });
  if (CONS.annul.length > 30) CONS.annul.shift();
}
function consAnnuler() {
  const A = CONS.annul.pop();
  if (!A) return;
  if (A.t === 'pose') {
    if (save.vil.includes(A.B)) vilTake(A.B);
    toast(CAT[A.B.t].n + ' : retiré');
  } else if (A.t === 'move') {
    if (!save.vil.includes(A.B)) return;
    Object.assign(A.B, { x: A.x, z: A.z, r: A.r });
    A.B.y = baseY(A.B);
    vilRe(A.B);
    persist();
    lobSync();
    toast(CAT[A.B.t].n + ' : remis à sa place');
  } else if (A.t === 'range') {
    const B = A.copie;
    delete B.id;
    save.vil.push(B);
    vilAdd(B).userData.pop = 0;
    terrLocks();
    vilGround();
    persist();
    lobSync();
    SND.play('place');
    consFx(B.x, B.z, rOf(B), true);
    toast(CAT[B.t].n + ' : reposé');
  }
}
// à chaque image, le Marteau en main avec quelque chose (un bâtiment pris, ou du catalogue) : la place visée, sa raison s'il ne tient pas, le fantôme et le cercle au sol.
// Rend vrai si c'est lui qui montre le fantôme (sinon lobby/boucle.js s'occupe de celui de la place des portails).
function consTick(free) {
  const tient = free && LB.tool === 'marteau' && LB.item && LB.item !== 'place' && CAT[LB.item] && consOn();
  if (!tient) {
    consRing.visible = false;
    if (CONS.B && LB.tool !== 'marteau') consLacher();
    return false;
  }
  const R = consRayon(),
    dx = -Math.sin(LB.yaw),
    dz = -Math.cos(LB.yaw),
    vise = Math.hypot(LB.tx - LB.x, LB.tz - LB.z),
    // (V21.2) là où l'on regarde (le milieu de l'écran, même loin) ; à pied, jamais sur soi ; en vol, juste sous soi s'il le faut
    d = Math.max(vise, flying() ? 0 : R + 3);
  CONS.x = d > vise + 0.01 ? LB.x + dx * d : LB.tx;
  CONS.z = d > vise + 0.01 ? LB.z + dz * d : LB.tz;
  CONS.ry = LB.yaw + LB.rot; // la façade vers soi
  LB.why = vilWhy(LB.item, CONS.x, CONS.z, !!CONS.B, CONS.B || undefined);
  // (nouveau rendu, bloc D) pas de bâtiment sur un biome posé (lobby/rendu-biomes.js)
  if (!LB.why && typeof bioGene === 'function') LB.why = bioGene(LB.item, CONS.x, CONS.z);
  const y = hAt(CONS.x, CONS.z);
  if (CONS.B) {
    // le bâtiment pris suit le regard lui-même
    lGhost.visible = false;
    const g = vilV.get(CONS.B.id);
    if (g) {
      g.position.set(CONS.x, y, CONS.z);
      g.rotation.y = CONS.ry;
    }
  } else {
    lGhostSet(LB.item);
    lGhost.visible = true;
    lGhost.position.set(CONS.x, y, CONS.z);
    lGhost.rotation.y = CONS.ry;
    lGhostM.color.setHex(LB.why ? 0xff6b5a : 0x7cf07a);
  }
  consRing.visible = true;
  // le cercle au sol : un trait de 35 cm, quelle que soit la taille de ce qu'on pose
  const rr = Math.max(1.2, R + 0.3);
  if (CONS.rr !== rr) {
    CONS.rr = rr;
    consRing.geometry.dispose();
    consRing.geometry = new THREE.RingGeometry(rr - 0.35, rr, 64);
  }
  consRing.position.set(CONS.x, y + 0.25, CONS.z);
  consRingM.color.setHex(LB.why ? 0xff6b5a : 0x7cf07a);
  return true;
}
// le bouton Action et le bouton libre du Marteau (n : 1 Action, 2 le bouton libre « Tourner ») ; rend vrai s'il a répondu
function consAct(n) {
  if (!consOn() || LB.tool !== 'marteau' || LB.item === 'place') return false;
  if (!LB.item) {
    if (n === 1 && LB.takeB) {
      consPrendre(LB.takeB);
      return true;
    }
    if (n === 1 && !LB.takeP && roueOn()) {
      // (V21.4) avec la roue : Déplacer, rien de visé
      toast('Vise un bâtiment pour le prendre');
      return true;
    }
    if (n === 1 && !LB.takeP) {
      // rien de visé : « Bâtir » ouvre les décors (en bas, « Bâtiments » pour changer)
      consChoix('c:dec');
      lobBar();
      LB.sig = '';
      return true;
    }
    return false;
  }
  if (n === 2) {
    LB.rot += Math.PI / 8;
    return true;
  }
  if (n !== 1) return true;
  if (LB.why) {
    toast(LB.why);
    return true;
  }
  if (CONS.B) {
    const B = CONS.B;
    consNote('move', { x: CONS.x0, z: CONS.z0, r: CONS.r0 });
    CONS.annul[CONS.annul.length - 1].B = B;
    CONS.B = null;
    B.x = Math.round(CONS.x * 100) / 100;
    B.z = Math.round(CONS.z * 100) / 100;
    B.r = Math.round(CONS.ry * 100) / 100;
    B.y = baseY(B);
    vilRe(B);
    TERQ = 0.15;
    persist();
    lobSync();
    SND.play('place');
    LB.item = '';
    consFx(B.x, B.z, rOf(B), true); // (V19.19) l'onde, la poussière, les éclats dorés (lobby/archi.js)
    toast(CAT[B.t].n + ' : déplacé');
  } else {
    const k = LB.item,
      B = vilPlace(k, CONS.x, CONS.z, CONS.ry);
    if (!B) return true;
    consNote('pose', B);
    consFx(B.x, B.z, rOf(B), true);
    toast(CAT[k].n + ' : posé');
    // un bâtiment se pose une fois ; un décor reste en main (on en pose à la chaîne)
    if (CAT[k].up) {
      LB.item = '';
      const L = consListe('bat');
      if (!L.length) CONS.cat = '';
    }
  }
  lobBar();
  LB.sig = '';
  return true;
}
// l'étiquette et les mots des boutons quand le Marteau tient quelque chose (lobby/boucle.js) ; null : l'étiquette d'avant
function consEtiquette() {
  if (!consOn() || LB.tool !== 'marteau') return null;
  if (LB.item && LB.item !== 'place' && CAT[LB.item]) {
    const nom = CAT[LB.item].n;
    return {
      t1: LB.why || (CONS.B ? 'Poser ' + nom + ' ici' : 'Poser ' + nom + ' · gratuit'),
      t2: 'Tourner',
      w: 'Poser',
      poor: !!LB.why
    };
  }
  if (LB.item === 'place') return null;
  return {
    t1: LB.takeB
      ? 'Prendre ' + CAT[LB.takeB.t].n
      : LB.takeP
        ? 'Déplacer la place des portails'
        : roueOn()
          ? 'Vise un bâtiment pour le prendre' // (V21.4) Déplacer, avec la roue
          : 'Bâtir un décor, ou vise un bâtiment pour le prendre',
    w: LB.takeB ? 'Prendre' : LB.takeP ? 'Déplacer' : roueOn() ? 'Prendre' : 'Bâtir',
    poor: !LB.takeB && !LB.takeP && roueOn(),
    t3: null
  };
}
