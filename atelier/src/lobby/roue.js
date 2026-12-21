// [lobby/roue.js] (V21.4, commande « la roue du Marteau et la charte du pivert », étape 2 ; ses réponses « 1a 2a 3a ») LA ROUE sur son île d'essai (roueOn) : le module commun
// commun/roue.js (LAROUE), branché sur les outils du lobby. Elle remplace la barre Main | Marteau | Pelle, le sélecteur d'armes et le sous-menu du haut à droite.
// (V25.6) Au centre, la main : lâcher sans rien viser, c'est la main vide. Les sept parts : Armes (leurs photos WPHOTO et le liseré de leur élément ; lâcher sur la part : la dernière arme), Bâtiments et Décors (les vraies maquettes 3D, rendues
// une fois puis gardées : roueVign), Déplacer (viser un bâtiment, Prendre, Poser), Pelle (Monter, Creuser, Aplanir, Lisser, Peindre, l'eau),
// Vue d'en haut (allume ou éteint, garde l'outil), et en rouge L'île (vider, mettre à plat : lobby/ile-zero.js ; on reste 1 seconde sur la case). Un appui court : l'arme suivante (un outil en main : l'arme revient).
// Après la roue, quelque chose en main : Poser en vert sous le pouce, Tourner et Annuler en neutre à côté, la roue en petit ; Ultime, Compétence et Sneak cachés (Sneak reste
// en vol : il fait descendre). Avec l'arme en main, devant une porte : le petit bouton à côté de Viser devient Entrer, Ouvrir, Voir ou Parler.
// Les vraies îles gardent la barre d'avant (étape 3). Rien ne passe par le réseau ; la sauvegarde ne change pas.
const ROUE = { R: null, vign: {}, file: [], tour: 0, n4: 0, flou: true },
  // l'ordre de l'arc des bâtiments (réponse 1a : celui du master créa), les autres à la suite
  ROUEB = ['marchand', 'mine', 'taverne', 'musee', 'camp', 'mairie', 'sanct', 'maison', 'hall', 'elem', 'armes'],
  // la famille et la phrase de chaque bâtiment, pour la fiche
  ROUEF = {
    marchand: ['ressources', 'Ses marchandises s’achètent avec ton or.'],
    mine: ['ressources', 'Les mineurs y creusent l’or des étoiles.'],
    taverne: ['village', 'Les défis du jour et le mur des records.'],
    musee: ['village', 'Les artefacts gagnés sur les boss, exposés.'],
    camp: ['village', 'Des troupes s’entraînent devant les mannequins.'],
    mairie: ['village', 'Les métiers des habitants : qui mine, qui bâtit, qui garde.'],
    sanct: ['village', 'L’arche à runes et le coffre du jour.'],
    maison: ['crew', 'Un étage d’appart par membre du crew.'],
    hall: ['halls', 'On y choisit son héros et on le fait monter.'],
    elem: ['halls', 'On y débloque et on y maîtrise les six éléments.'],
    armes: ['halls', 'On y débloque et on y améliore ses armes.'],
    atelier: ['village', 'La boutique de construction de l’île.'],
    carriere: ['ressources', 'Les carriers taillent le Marbrufle d’un nuage d’orage.']
  },
  ROUED = {
    fontaine: 'L’eau chante au milieu de la place.',
    astre: 'Il suit les étoiles au-dessus des nuages.',
    statue: 'Un héros de pierre, pour la place.',
    arche: 'On passe dessous.',
    colonne: 'Une colonne seule, ou toute une allée.',
    lanterne: 'Une petite lumière au bord du chemin.',
    banniere: 'Aux couleurs de ton élément.',
    barriere: 'Pour border un chemin ou un champ.',
    caisses: 'Des caisses empilées, pour le décor.',
    arbre: 'Un arbre, à planter où tu veux.',
    pin: 'Un pin, pour un coin de forêt.',
    palmier: 'Un air de plage sur l’île.',
    rocher: 'Un rocher, gros ou petit.',
    buisson: 'Un buisson, pour adoucir un coin.',
    fleurs: 'Des fleurs, en touffes.',
    champi: 'Des champignons, au pied des arbres.'
  };
const roueOn = () => consOn();
// les icônes au trait (le dedans d'un <svg viewBox="0 0 24 24">)
const ROUEIC = {
  main: '<path d="M8 13V6.5a1.4 1.4 0 0 1 2.8 0V12M10.8 11V4.8a1.4 1.4 0 0 1 2.8 0V11M13.6 11V5.8a1.4 1.4 0 0 1 2.8 0V12M16.4 12V8.3a1.4 1.4 0 0 1 2.8 0V14c0 4-2.6 7-6.6 7-2.8 0-4.3-1.3-5.6-3.4L4.7 14a1.4 1.4 0 0 1 2.4-1.5L8 14"/>',
  bat: '<path d="M3.5 11 12 4l8.5 7M5.5 9.5V20h13V9.5M10 20v-5.5h4V20"/>',
  dec: '<circle cx="12" cy="8.5" r="5"/><path d="M12 13.5V21M9 18h6"/>',
  depl: '<path d="M12 3v18M3 12h18M12 3 9.5 5.5M12 3l2.5 2.5M12 21l-2.5-2.5M12 21l2.5-2.5M3 12l2.5-2.5M3 12l2.5 2.5M21 12l-2.5-2.5M21 12l-2.5 2.5"/>',
  pelle: '<path d="M15.5 4.5 19.5 8.5M17.5 6.5l-8 8M6.5 13.5l4 4-2.2 2.2a2.8 2.8 0 0 1-4-4z"/>',
  vue: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3.2"/>',
  up: '<path d="M3 19c3-6 6-8 9-8s6 2 9 8M12 3v8M8.5 6.5 12 3l3.5 3.5"/>',
  down: '<path d="M3 11c3 6 6 8 9 8s6-2 9-8M12 3v10M8.5 9.5 12 13l3.5-3.5"/>',
  flat: '<path d="M3 17h18M6 13l2.5-3M18 13l-2.5-3M9 11h6"/>',
  lisse: '<path d="M3 13c2.2-2.5 4.3-2.5 6 0s3.8 2.5 6 0 4-2.5 6 0M3 18h18"/>',
  peindre: '<path d="M14.5 4.5 19.5 9.5 10 19H5v-5zM12.5 6.5l5 5"/>',
  verser: '<path d="M12 3.5s-6 6.5-6 10.5a6 6 0 0 0 12 0c0-4-6-10.5-6-10.5z"/>',
  eponger: '<path d="M4.5 8.5h15v9.5h-15zM8 12h.01M12 14h.01M16 12h.01M10 16h.01M14 10h.01"/>',
  source: '<path d="M12 3.5s-4 4.3-4 7a4 4 0 0 0 8 0c0-2.7-4-7-4-7zM4 18.5c2.5 1.6 5 1.6 8 0s5.5-1.6 8 0"/>',
  plat: '<path d="M3 15h18M3 19h18M8 10l4-4 4 4"/>',
  base: '<path d="M3 18l5-7 4 4 3-3 6 6zM3 21h18"/>',
  armes:
    '<path d="M20 4 9.2 14.8M20 4l-1 4.2-8 8M20 4l-4.2 1-8 8M5.6 13l5.4 5.4M8.3 15.7 4 20M4 4l1 4.2 3.2 3.2M4 4l4.2 1 3.2 3.2M14.6 17.2l3.2-3.2M16.2 15.7 20 19.5"/>',
  ile: '<path d="M3 9.5C5 6.5 8.5 5.5 12 5.5s7 1 9 4c-2 .8-3 2.3-4.3 4.5S14 19 12 19.5c-2-.5-3.4-3.3-4.7-5.5S5 10.3 3 9.5z"/>',
  vider: '<path d="M5 7h14M9 7V4.5h6V7M7 7l1 13h8l1-13"/>'
};
// ---- les vignettes 3D : chaque modèle est rendu une fois (une par image au plus), sur fond transparent, puis gardé (une image)
function roueVignCle(k) {
  const C = CAT[k],
    B = save.vil.find(b => b.t === k && !b.o),
    lv = B ? lvOf(B) : k === 'elem' ? Math.max(1, bLv('hall')) : 1;
  if (k === 'maison' && B) {
    const pal = palaisCtx(B, lv);
    return { cle: k + 'p' + pal.cle, m: C.ms[0], ctx: pal.ctx, key: 'p' + pal.cle };
  }
  if (C.fix) return { cle: k + 'n' + lv, m: C.ms[0], ctx: { lvl: lv }, key: 'n' + lv };
  if (C.el) return { cle: k + elH(tHero), m: C.ms[0], ctx: elCtx(elH(tHero)), key: elH(tHero) };
  return { cle: k, m: C.ms[0] };
}
function roueVign(k) {
  if (!CAT[k] || !CAT[k].ms.length) return '';
  const V = roueVignCle(k);
  if (ROUE.vign[V.cle] !== undefined) return ROUE.vign[V.cle];
  if (!ROUE.file.some(q => q.cle === V.cle)) ROUE.file.push(V);
  return '';
}
function roueVignRendre(V) {
  if (!renderer.readRenderTargetPixels || !THREE.WebGLRenderTarget) {
    ROUE.vign[V.cle] = ''; // (tests : three-lite) pas de rendu hors écran : l'icône à la place
    return;
  }
  const S = 288,
    O = 144;
  if (!ROUE.sc) {
    const sc = new THREE.Scene(),
      dl = new THREE.DirectionalLight(0xfff0dc, 0.85),
      dl2 = new THREE.DirectionalLight(0xffc7a8, 0.3);
    dl.position.set(-0.6, 1, 0.8);
    dl2.position.set(1, 0.4, -0.7);
    sc.add(new THREE.HemisphereLight(0xf2efff, 0x8a7a68, 0.85), dl, dl2);
    ROUE.sc = sc;
    ROUE.cam = new THREE.PerspectiveCamera(26, 1, 0.1, 2000);
    ROUE.rt = new THREE.WebGLRenderTarget(S, S);
    ROUE.px = new Uint8Array(S * S * 4);
    ROUE.cv = document.createElement('canvas');
    ROUE.cv.width = ROUE.cv.height = S;
    ROUE.cv2 = document.createElement('canvas');
    ROUE.cv2.width = ROUE.cv2.height = O;
  }
  let g = null;
  try {
    g = mdlOf(V.m, V.ctx, V.key, { cast: false, recv: false });
  } catch (e) {
    ROUE.vign[V.cle] = '';
    return;
  }
  const b = new THREE.Box3().setFromObject(g),
    c = b.getCenter(new THREE.Vector3()),
    r = Math.max(0.5, (b.getSize(new THREE.Vector3()).length() / 2) * 0.8),
    cam = ROUE.cam,
    d = r / Math.sin(((cam.fov / 2) * Math.PI) / 180),
    el = 0.5,
    az = 0.62;
  g.position.sub(c);
  ROUE.sc.add(g);
  cam.position.set(Math.sin(az) * Math.cos(el) * d, Math.sin(el) * d, Math.cos(az) * Math.cos(el) * d);
  cam.near = d - r * 1.5 > 0.1 ? d - r * 1.5 : 0.1;
  cam.far = d + r * 1.5;
  cam.lookAt(0, 0, 0);
  cam.updateProjectionMatrix();
  const cc = renderer.getClearColor(new THREE.Color()),
    ca = renderer.getClearAlpha(),
    sh = renderer.shadowMap.autoUpdate;
  renderer.shadowMap.autoUpdate = false;
  renderer.setRenderTarget(ROUE.rt);
  renderer.setClearColor(0x000000, 0);
  renderer.clear();
  renderer.render(ROUE.sc, cam);
  renderer.readRenderTargetPixels(ROUE.rt, 0, 0, S, S, ROUE.px);
  renderer.setRenderTarget(null);
  renderer.setClearColor(cc, ca);
  renderer.shadowMap.autoUpdate = sh;
  ROUE.sc.remove(g);
  // l'image est à l'envers (le bas d'abord) ; puis réduite de moitié (des bords plus doux)
  const g2 = ROUE.cv.getContext('2d'),
    im = g2.createImageData(S, S),
    P = ROUE.px,
    D = im.data,
    L = S * 4;
  for (let y = 0; y < S; y++) D.set(P.subarray((S - 1 - y) * L, (S - y) * L), y * L);
  g2.putImageData(im, 0, 0);
  const g3 = ROUE.cv2.getContext('2d');
  // recadrée sur ce qui est dessiné (un carré, un peu de marge) : toutes les maquettes ont la même taille dans leur case
  let x0 = S,
    y0 = S,
    x1 = -1,
    y1 = -1;
  for (let y = 0; y < S; y++)
    for (let x = 0; x < S; x++)
      if (D[(y * S + x) * 4 + 3] > 10) {
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
      }
  let cx = S / 2,
    cy = S / 2,
    w = S;
  if (x1 >= x0) {
    cx = (x0 + x1) / 2;
    cy = (y0 + y1) / 2;
    w = Math.max(x1 - x0, y1 - y0) * 1.08 + 4;
  }
  g3.clearRect(0, 0, O, O);
  g3.imageSmoothingQuality = 'high';
  g3.drawImage(ROUE.cv, cx - w / 2, cy - w / 2, w, w, 0, 0, O, O);
  ROUE.vign[V.cle] = ROUE.cv2.toDataURL('image/png');
}
// les photos des armes (WPHOTO), recadrées une fois sur l'arme (elles ont beaucoup de vide autour)
function roueWPhoto(w) {
  const src = WPHOTO[w] || '';
  if (!src || typeof Image === 'undefined') return src;
  const V = ROUE.vign;
  if (V['w:' + w] !== undefined) return V['w:' + w] || src;
  V['w:' + w] = '';
  const im = new Image();
  im.onload = () => {
    try {
      const W = im.naturalWidth,
        H = im.naturalHeight,
        c = document.createElement('canvas');
      c.width = W;
      c.height = H;
      const g = c.getContext('2d');
      g.drawImage(im, 0, 0);
      const D = g.getImageData(0, 0, W, H).data;
      let x0 = W,
        y0 = H,
        x1 = -1,
        y1 = -1;
      for (let y = 0; y < H; y++)
        for (let x = 0; x < W; x++)
          if (D[(y * W + x) * 4 + 3] > 12) {
            if (x < x0) x0 = x;
            if (x > x1) x1 = x;
            if (y < y0) y0 = y;
            if (y > y1) y1 = y;
          }
      if (x1 < x0) return;
      const cw = x1 - x0 + 5,
        ch = y1 - y0 + 5,
        o = document.createElement('canvas');
      o.width = cw;
      o.height = ch;
      o.getContext('2d').drawImage(c, x0 - 2, y0 - 2, cw, ch, 0, 0, cw, ch);
      V['w:' + w] = o.toDataURL('image/png');
      if (ROUE.R && ROUE.R.ouverte()) ROUE.R.maj();
    } catch (e) {}
  };
  im.src = src;
  return src;
}
// ---- ce que montre chaque part
const roueTaille = r => Math.round(r * 2) + ' m';
function roueBat(k, fam) {
  const C = CAT[k],
    B = save.vil.find(b => b.t === k && !b.o),
    L = consListe(fam),
    pose = !!(C.u && B),
    libre = L.includes(k),
    evo = !pose && C.lv && !save.dev && C.lv > (save.evo || 1) ? C.lv : 0, // comme vilWhy (lobby/village.js)
    F = ROUEF[k] || ['', ''],
    nom = k === 'maison' ? 'Palais du crew' : C.n,
    r = B ? rOf(B) : C.up ? radAt(k, k === 'elem' ? Math.max(1, bLv('hall')) : 1) : C.r,
    img = roueVign(k);
  return {
    id: k,
    nom,
    img,
    icone: ROUEIC[fam],
    bloque: evo ? 'évolution ' + evo : !pose && !libre ? (C.nb ? 'toutes posées' : 'déjà posé') : '',
    fiche: {
      cap: fam === 'bat' ? 'Bâtiment · ' + F[0] : 'Décor',
      nom,
      phrase: fam === 'bat' ? F[1] : ROUED[k] || '',
      puces: [
        { t: roueTaille(r) },
        evo
          ? { t: 'Évolution ' + evo + ' requise' }
          : pose
            ? { t: 'Sur ton île · à déplacer', sorte: 'neutre' }
            : { t: 'Gratuit', sorte: 'ok' }
      ]
    }
  };
}
function roueArc(id) {
  if (id === 'main') {
    const items = ARMES.map(w => {
      const ok = wOk(w),
        e = wEl(w),
        E = CHARTE.EL[e] || CHARTE.EL.neutre;
      return {
        id: w,
        nom: WT[w].short,
        img: roueWPhoto(w),
        photo: true,
        icone: ROUEIC.main,
        lis: E.c,
        bloque: ok ? '' : 'à l’Arsenal',
        fiche: {
          cap: 'Arme · élément ' + E.nom.toLowerCase(),
          nom: WT[w].title,
          phrase: WT[w].about || '',
          puces: ok
            ? [
                w === tWeap && LB.tool === 'arme' ? { t: 'En main', sorte: 'neutre' } : { t: 'Niv. ' + wLevel(w) },
                { t: E.nom, c: E.c }
              ]
            : [{ t: 'À débloquer à l’Arsenal' }]
        }
      };
    });
    return { items, sel: tWeap }; // (V25.6) lâcher sur « Armes » elle-même : la dernière arme tenue, montrée au centre
  }
  if (id === 'bat' || id === 'dec') {
    const ks =
      id === 'bat'
        ? ROUEB.filter(k => CAT[k]).concat(CATK.filter(k => CAT[k].up && !CAT[k].place && !ROUEB.includes(k)))
        : CATK.filter(k => !CAT[k].up && !CAT[k].place);
    // (nouveau rendu, bloc D) à la suite des décors : les biomes à poser (lobby/rendu-biomes.js), sur l'île d'essai
    const bio = id === 'dec' && typeof bioRoue === 'function' ? bioRoue() : [];
    return {
      items: ks.map(k => roueBat(k, id)).concat(bio),
      sel: LB.tool === 'marteau' && CONS.cat === id ? (bio.length && BIO.item ? 'bio:' + BIO.item : LB.item) : ''
    };
  }
  if (id === 'pelle') {
    const P = (k, nom, ic, cap, phrase, x) =>
      Object.assign(
        {
          id: k,
          nom,
          icone: ROUEIC[ic],
          fiche: {
            cap: 'Pelle · ' + cap,
            nom,
            phrase,
            puces: [{ t: 'Pinceau ' + PELLE_T[PELLE.taille] }, { t: 'Gratuit', sorte: 'ok' }]
          }
        },
        x || {}
      );
    const items = [
      P('up', 'Monter', 'up', 'sculpter', 'Le sol monte sous ton doigt. Garde appuyé pour monter plus.'),
      P('down', 'Creuser', 'down', 'sculpter', 'Le sol descend sous ton doigt. Garde appuyé pour creuser plus.'),
      P('flat', 'Aplanir', 'flat', 'sculpter', 'Le sol se met à la hauteur de tes pieds.'),
      P('lisse', 'Lisser', 'lisse', 'sculpter', 'Les bosses et les marches s’adoucissent.'),
      P(
        'peindre',
        'Peindre',
        'peindre',
        'peindre',
        'Herbe, sable, terre ou pavés : le bouton à côté change la couleur.'
      ),
      P('verser', 'Verser', 'verser', 'eau', 'L’eau coule, remplit les creux et tombe par le bord.'),
      P('eponger', 'Éponger', 'eponger', 'eau', 'L’eau sous ton doigt s’en va.'),
      P('source', 'Source', 'source', 'eau', 'Une source qui coule toute seule ; un appui dessus l’enlève.')
    ];
    return { items, sel: LB.tool === 'pelle' ? roueModePelle() : '' };
  }
  if (id === 'ile') {
    // (V25.6) ce qui change toute l'île : rester 1 seconde sur la case (tenir) ; Annuler rend tout (lobby/ile-zero.js)
    const I = (k, nom, ic, phrase) => ({
      id: k,
      nom,
      icone: ROUEIC[ic],
      lis: CHARTE.C.rouge,
      tenir: 1000,
      fiche: {
        cap: 'Toute l’île',
        nom,
        phrase,
        puces: [
          { t: 'Reste dessus 1 seconde', sorte: 'non' },
          { t: 'Annuler rend tout', sorte: 'ok' }
        ]
      }
    });
    return {
      items: [
        I('sans', 'Sans bâtiments', 'bat', 'Bâtiments et décors rangés. Le relief reste.'),
        I('plat', 'Île à plat', 'plat', 'Plus de montagne, de creux ni de lac. Les bâtiments restent.'),
        I('zero', 'Île à zéro', 'vider', 'Les deux d’un coup : une île plate et vide.'),
        I('eau', 'Vider l’eau', 'verser', 'Toute l’eau versée, les sources et les cascades posées s’en vont.'),
        I('base', 'Relief de base', 'base', 'Les collines et la montagne reviennent.')
      ],
      sel: ''
    };
  }
  return null;
}
const roueModePelle = () => (PELLE.tab === 'peindre' ? 'peindre' : PELLE.tab === 'eau' ? PELLE.eau : LB.mode);
function roueFiche(id) {
  const T = CHARTE.OUTILS[id];
  if (id === 'depl')
    return {
      cap: 'Outil',
      nom: 'Déplacer',
      phrase: 'Vise un bâtiment, Prendre, puis Poser ailleurs.',
      puces: [{ t: 'Gratuit', sorte: 'ok' }]
    };
  if (id === 'vue')
    return {
      cap: 'Vue',
      nom: ARCH.on ? 'Vue normale' : "Vue d'en haut",
      phrase: ARCH.on ? 'Retour à la vue du joueur.' : 'L’île vue du ciel, avec l’outil que tu as en main.',
      puces: []
    };
  if (id === 'ile')
    return { cap: 'Toute l’île', nom: 'L’île', phrase: 'La vider, ou la mettre à plat. Glisse vers l’arc.', puces: [] };
  if (id === 'centre')
    // (V25.6) la main est au centre : lâcher sans rien viser
    return {
      cap: 'Au centre',
      nom: 'Main vide',
      phrase: 'Reste au milieu et lâche : tu as les mains libres.',
      puces: [LB.tool === 'main' ? { t: 'En main', sorte: 'neutre' } : { t: 'Un seul geste', sorte: 'ok' }]
    };
  return { cap: 'Outil', nom: T ? T.nom : '', phrase: '', puces: [] };
}
// l'outil en main, vu de la roue
function roueActuel() {
  if (LB.tool === 'pelle') return 'pelle';
  if (LB.tool === 'marteau') return CONS.dep || (!LB.item && !CONS.B) ? 'depl' : CONS.cat === 'dec' ? 'dec' : 'bat';
  return 'main';
}
// ---- lâcher sur une part ou une case
function roueChoix(part, item) {
  LB.sig = '';
  if (part === 'main') {
    if (item && !wOk(item)) {
      toast(WT[item].title + ' : à débloquer à l’Arsenal');
      return;
    }
    if (!item) {
      athArme(tWeap); // (V25.6) lâcher sur « Armes » : la dernière arme tenue
      lobTool('arme');
      return;
    }
    athArme(item);
    lobTool('arme');
    return;
  }
  if (part === 'vue') {
    if (LB.tool === 'arme' || LB.tool === 'main') {
      lobTool('marteau');
      CONS.dep = 'depl';
    }
    archChoix('v:archi');
    lobBar();
    return;
  }
  if (part === 'depl') {
    lobTool('marteau');
    CONS.dep = 'depl';
    return;
  }
  if (part === 'bat' || part === 'dec') {
    if (part === 'dec' && typeof bioChoix === 'function' && bioChoix(item)) return; // (bloc D) un biome
    const A = roueArc(part),
      it = A.items.find(x => x.id === item) || A.items.find(x => x.id === A.sel) || A.items.find(x => !x.bloque);
    if (!it) return;
    if (it.bloque) {
      toast(CAT[it.id].n + ' : ' + it.bloque);
      return;
    }
    const B = save.vil.find(b => b.t === it.id && !b.o);
    lobTool('marteau');
    CONS.dep = '';
    if (CAT[it.id].u && B) {
      CONS.cat = part;
      consPrendre(B);
      return;
    }
    CONS.cat = part;
    LB.item = it.id;
    LB.rot = 0;
    lobBar();
    return;
  }
  if (part === 'ile') {
    if (item) ileFaire(item);
    else toast('Glisse sur une case de L’île et reste dessus 1 seconde');
    return;
  }
  if (part === 'pelle') {
    if (LB.tool !== 'pelle') lobTool('pelle');
    const k = item || roueModePelle();
    if (k === 'peindre') PELLE.tab = 'peindre';
    else if (EAUMODES[k]) {
      PELLE.tab = 'eau';
      PELLE.eau = k;
    } else {
      PELLE.tab = 'sculpter';
      LB.mode = k;
    }
    LB.a = null;
    lobBar();
  }
}
// un appui court : un outil en main, l'arme revient ; l'arme en main : la suivante
function roueCourt() {
  if (LB.tool !== 'arme') {
    lobTool('arme');
    return;
  }
  const L = ARMES.filter(wOk);
  if (L.length < 2) return;
  const w = L[(L.indexOf(tWeap) + 1) % L.length];
  athArme(w);
  ath.toast(WT[w].title);
}
// ---- les boutons après la roue (dans le coin de commandes de l'ATH) : Annuler ; la Pelle : la taille du pinceau, la couleur de la peinture
function roueBoutons() {
  const pads = ath.el.bSneak.parentNode,
    mk = (cls, nom, f) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'pad sp rr-pad ' + cls;
      b.innerHTML = '<b>' + nom + '</b><small></small>';
      b.hidden = true;
      b.addEventListener('pointerdown', e => {
        e.preventDefault();
        e.stopPropagation();
        if (!LB.on || lobOv()) return;
        lGuard = performance.now() + 450;
        f();
        LB.sig = '';
        roueTick(true);
      });
      pads.appendChild(b);
      return b;
    };
  ROUE.annul = mk('rr-annul', 'Annuler', () => {
    const q = ilezQuoi(); // (V25.6) la dernière action : L'île, la Pelle ou le Marteau
    if (q === 'ile') ileAnnuler();
    else if (q === 'pelle') pelleAnnuler();
    else if (q === 'cons') consAnnuler();
  });
  ROUE.pinceau = mk('rr-pinceau', 'Pinceau', () => pelleChoix('p:taille'));
  ROUE.peint = mk('rr-peint', 'Herbe', () => pelleChoix('p:c' + ((PELLE.peint + 1) % PEINTS.length)));
}
function roueInit() {
  if (ROUE.R || typeof LAROUE !== 'object') return;
  CHARTE.css();
  ROUE.R = LAROUE.creer(ath.racine, {
    outils: ['main', 'bat', 'dec', 'depl', 'pelle', 'vue', 'ile'].map(k => ({
      id: k,
      nom: CHARTE.OUTILS[k].nom,
      c: CHARTE.OUTILS[k].c,
      icone: ROUEIC[k === 'main' ? 'armes' : k]
    })),
    centre: { nom: 'Main', icone: ROUEIC.main, c: CHARTE.C.ivoire, fiche: () => roueFiche('centre') },
    arc: roueArc,
    fiche: roueFiche,
    actuel: roueActuel,
    flou: () => ROUE.flou,
    aide: k => (k === 'main' || k === 'centre' ? 'un appui court : l’arme suivante' : ''),
    sur: {
      court: roueCourt,
      choix: roueChoix,
      centre: () => {
        LB.sig = '';
        lobTool('main');
      },
      tropTot: () => toast('Reste dessus 1 seconde'),
      ouvre: () => {
        ROUE.ouverteT = performance.now();
        ath.viser(false);
      }
    }
  });
  // V21.5 : le bouton LA ROUE en haut à droite, dans la colonne du haut de l'ATH (la barre d'outils et les armes y sont cachées)
  ath.racine.querySelector('.ath-hd').appendChild(ROUE.R.bouton);
  roueBoutons();
  const s = document.createElement('style');
  s.textContent = `
.ath.roue-on .ath-outils,.ath.roue-on .ath-sous,.ath.roue-on .ath-armes{display:none!important}
.ath-hd .rr-bouton{top:44px;right:6px}
.ath.roue-batit #bUlt,.ath.roue-batit #bAb{visibility:hidden!important}
.ath.roue-batit:not(.roue-vol) #bSneak{visibility:hidden!important}
.ath.roue-batit #bFire.go{color:${CHARTE.C.encre};background:${CHARTE.C.vert}}
.ath.roue-batit #bFire.poor{color:${CHARTE.C.doux};background:${CHARTE.rgba(CHARTE.C.rouge, 0.35)}}
.ath-pads .rr-pad{color:${CHARTE.C.texte};border-color:${CHARTE.rgba(CHARTE.C.texte, 0.55)};background:${CHARTE.rgba(CHARTE.C.fond, 0.55)};font-family:${CHARTE.POLICE}}
.ath-pads .rr-pad b{font:700 11.5px ${CHARTE.POLICE}}
.ath-pads .rr-pad[hidden]{display:none}
.ath-pads .rr-annul{right:121px;bottom:56px}
.ath:not(.roue-batit) .ath-pads .rr-annul{right:186px;bottom:66px}
.ath-pads .rr-pinceau{right:202px;bottom:.5px}
.ath-pads .rr-peint{right:83px;bottom:102px}
.ath.roue-batit .ath-pads .sp.libre{color:${CHARTE.C.texte};border-color:${CHARTE.rgba(CHARTE.C.texte, 0.55)};background:${CHARTE.rgba(CHARTE.C.fond, 0.55)}}
.ath.roue-entre .ath-pads .sp.libre{color:${CHARTE.C.encre};border-color:${CHARTE.C.vert};background:${CHARTE.C.vert}}`;
  document.head.appendChild(s);
}
// à chaque image (lobby/ecran.js) : la roue sur son île d'essai, les classes de l'ATH, les boutons après la roue ; une vignette de plus si la roue en attend
function roueTick(force) {
  const on = !!(LB.on && roueOn());
  if (on && !ROUE.R) roueInit();
  if (!ROUE.R) return;
  const R = ROUE.R,
    batit = on && ((LB.tool === 'marteau' && (LB.item || CONS.B)) || LB.tool === 'pelle'),
    entre = on && LB.tool === 'arme' && LB.fk === 4,
    cl = ath.racine.classList;
  cl.toggle('roue-on', on);
  cl.toggle('roue-batit', !!batit);
  cl.toggle('roue-vol', flying());
  cl.toggle('roue-entre', !!entre);
  R.montre(on && !lobOv());
  R.petit(!!batit);
  R.bouton.style.setProperty('--rrc', CHARTE.OUTILS[roueActuel()].c);
  const pel = on && LB.tool === 'pelle',
    aq = on ? ilezQuoi() : '';
  ROUE.annul.hidden = !(aq === 'ile' || (aq && (batit || ILEZ.annul.length)));
  ROUE.annul.lastChild.textContent = aq === 'ile' ? 'l’île' : '';
  ROUE.pinceau.hidden = !(pel && PELLE.tab !== 'eau' ? true : pel && PELLE.eau !== 'source');
  ROUE.pinceau.firstChild.textContent = 'Pinceau';
  ROUE.pinceau.lastChild.textContent = PELLE_T[PELLE.taille];
  ROUE.peint.hidden = !(pel && PELLE.tab === 'peindre');
  ROUE.peint.firstChild.textContent = PEINTS[PELLE.peint];
  ROUE.peint.lastChild.textContent = 'couleur';
  // les vignettes : sur son île d'essai, 3 s après l'arrivée, toutes sont demandées ; rendues une toutes les 4 images (à chaque image, la roue ouverte)
  if (!on) ROUE.t0 = 0;
  else if (!ROUE.t0) ROUE.t0 = performance.now();
  else if (!ROUE.pre && performance.now() - ROUE.t0 > 3000) {
    ROUE.pre = 1;
    roueArc('bat');
    roueArc('dec');
  }
  if (on && ROUE.file.length && !force && (R.ouverte() || ++ROUE.n4 % 4 === 0)) {
    roueVignRendre(ROUE.file.shift());
    if (!ROUE.file.length && R.ouverte()) R.maj();
    else if (R.ouverte() && ++ROUE.tour % 3 === 0) R.maj();
  }
}
