// [interface/hud.js] L'état de la partie côté page (sim, outil en main), la barre d'outils, la roulette des éléments, les entrées, les textes du HUD.
// ---------- état & HUD ----------
let sim = null,
  running = false,
  nearT = null,
  nearA = null,
  toastT = 0,
  placing = false,
  gx = 0,
  gz = 0,
  gWhy = '',
  placeType = 'mortier',
  gKey = '',
  gChk = { why: '', all: [], cells: [], cost: 0 },
  wallA = -1;
const isLine = k => k === 'mur' || k === 'pelle',
  gold = c => (c < 0 ? '+' + -c : c) + (Math.abs(c) > 1 ? ' pièces' : ' pièce');
// ---------- l'écran de jeu : le modèle commun ATH (interface/ath.js) ----------
// Barre d'outils : Pelle et Marteau. Le pistolet n'y est plus : les armes de la partie sont dans le sélecteur à droite, et « aucun outil en main » veut dire l'arme en main.
// Pelle : creuser ou monter un mur. Marteau : construire une défense. On ne tire qu'avec l'arme en main.
const TOOLS = { pelle: 'Pelle', marteau: 'Marteau' };
let tool = 'pistolet',
  hamType = 'mortier',
  shMode = 'pelle',
  swing = 0;
// icônes de la barre d'outils, dessinées sur une case de 48 px
function iconeOutil(k) {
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
    } else {
      g.rect(7, 6, 34, 15);
      g.rect(21, 21, 6, 23);
    }
    g.fill();
  };
}
const ath = ATH.creer($('stage'), {
  surface: canvas,
  son: () => save.snd !== false, // (touche) le clic de touche suit le réglage du son du jeu
  couleur: '#aae1eb', // le cyan de ses traits (--line) : le bord des annonces sans marque (annonce commune)
  actif: () => running,
  cede: () => cielOn(),
  peutViser: () => running && tool === 'pistolet' && !ov() && !(sim.hero.down > 0),
  extra: { id: 'bRenf', nom: 'Renfort' },
  sur: {
    camera: (dx, dy, visee) => turn(dx, dy),
    tir: athTir,
    saut: athSaut,
    accroupi: athAccroupi,
    comp: athComp,
    ult: athUlt,
    extra: padRenf,
    libre: padFree,
    arme: gameWeap,
    outil: id => setTool(id || 'pistolet'),
    ping: pingEnvoi,
    minicarte: () => {
      if (!running) return;
      optOuvre();
    },
    dev: () => {
      if (!running || !save.dev) return;
      $('devP').hidden = !$('devP').hidden;
      if (!$('devP').hidden) drawDev();
    }
  }
});
$('stage').insertBefore(ath.racine, $('hud')); // sous les panneaux du jeu (la roulette des éléments passe par-dessus)
ath.zones.panneaux.append($('wave'), $('cDown'));
ath.zones.gauche.append($('buffs'), $('tutoB'));
ath.outils(Object.keys(TOOLS).map(k => ({ id: k, nom: TOOLS[k], icone: iconeOutil(k) })));
// Changer d'arme en partie : le profil et l'arbre de l'ancienne arme sortent des réglages du héros, ceux de la nouvelle y entrent. Les armes proposées sont celles choisies au début.
function gameWeap(w) {
  if (!running || !sim || !WT[w] || w === tWeap || (arsenal.length && !armOf(w))) return;
  const el = sim.hero.el,
    o = heroMods(el);
  setWeap(w);
  const n = heroMods(el);
  for (const k of new Set(Object.keys(o).concat(Object.keys(n))))
    sim.m[k] = (sim.m[k] || 0) + (n[k] || 0) - (o[k] || 0);
  ath.viser(false);
  fireQ = false;
  armApply();
  if (!$('armV').hidden) armDraw();
}
// la liste du sélecteur : seulement les armes choisies au début, à la couleur de leur élément
function athArmes() {
  const L = arsenal.length ? arsenal : Object.keys(WT).map(w => ({ w, el: '' }));
  ath.armes(
    L.map(o => ({
      id: o.w,
      nom: WT[o.w].short,
      sous: o.el ? EL[o.el].n : '',
      couleur: o.el ? EL[o.el].c : '',
      relache: !!WT[o.w].scope
    })),
    tWeap
  );
}
// le sous-menu de l'outil en main : défenses du marteau, fosse ou mur de la pelle
function athSous() {
  if (tool === 'pistolet') {
    ath.sousMenu([], null);
    return;
  }
  const L =
    tool === 'marteau'
      ? TKEYS.map(k => ({ id: k, nom: TYPES[k].s, valeur: placeCost(sim, k), actif: k === placeType }))
      : [
          { id: 'pelle', nom: 'Fosse', valeur: BAL.dig + '/bloc', actif: placeType === 'pelle' }, // le même mot que dans le ciel
          { id: 'mur', nom: 'Mur', valeur: BAL.wall + '/bloc', actif: placeType === 'mur' }
        ];
  ath.sousMenu(L, k => {
    if (tool === 'marteau') hamType = k;
    else shMode = k;
    placeType = k;
    wallA = -1;
    gKey = '';
  });
}
function setTool(k) {
  if (k !== tool) ath.viser(false);
  tool = k;
  placing = k !== 'pistolet';
  wallA = -1;
  gKey = '';
  if (placing) placeType = k === 'marteau' ? hamType : shMode;
  ath.enMain(k === 'pistolet' ? null : k);
}
// ---------- roulette des éléments : pose (outil en main) ou amélioration (près d'une défense), sans arrêter le jeu ----------
let wheelCtx = null,
  wheelAdv = -1;
const WPOS = [
  [258, 24],
  [248, 74],
  [229, 121],
  [201, 164],
  [165, 200],
  [122, 228]
]; // un second arc, plus large que celui des petits boutons ; le Vent prend une sixième place, au même pas, au bout de l'arc
function wheelGo(k) {
  const w = wheelCtx,
    e = ELS[k];
  if (!w || !running || !e) return;
  const c = w.els.filter(x => x === e).length;
  if (w.why) {
    toast(w.why);
    return;
  }
  if (c >= MAXLV) {
    toast('Niveau maximum');
    return;
  }
  if (!c && new Set(w.els).size >= MAXEL) {
    toast('Déjà 3 éléments');
    return;
  }
  if (sim.gold < w.cost) {
    toast('Pas assez de pièces');
    return;
  }
  if (w.place) send(['pl', TKEYS.indexOf(w.type), r1(gx), r1(gz), k]);
  else send(['up', w.t.id, k]);
}
const wheelB = ELS.map((e, k) => {
  const b = document.createElement('button');
  b.className = 'wb';
  b.style.setProperty('--c', elc(e));
  b.style.right = WPOS[k][0] - 23 + 'px';
  b.style.bottom = WPOS[k][1] - 23 + 'px';
  b.innerHTML = `${EL[e].n}<small></small>`;
  b.addEventListener('pointerdown', ev => {
    ev.preventDefault();
    wheelGo(k);
  });
  $('wheel').appendChild(b);
  return b;
});
function drawWheel(w) {
  const nd = new Set(w.els).size,
    cn = e => w.els.filter(x => x === e).length,
    poor = sim.gold < w.cost,
    adv = w.why ? null : advise(sim, w.place ? gx : w.t.x, w.place ? gz : w.t.z, w.els);
  let nx = null;
  ELS.forEach((e, k) => {
    const c = cn(e),
      full = c >= MAXLV,
      noRoom = !c && nd >= MAXEL,
      b = wheelB[k],
      lab = full ? 'max' : noRoom ? 'complet' : w.place ? 'poser' : c ? c + ' → ' + (c + 1) : 'ajouter';
    if (b._l !== lab) {
      b._l = lab;
      b.lastChild.textContent = lab;
    }
    b.classList.toggle('off', full || noRoom || poor || !!w.why);
    b.classList.toggle('adv', !!adv && adv.el === e);
    if (c === MAXLV - 1 && !nx) nx = e;
  });
  wheelAdv = w.why ? -1 : adv ? ELS.indexOf(adv.el) : ELS.findIndex(e => cn(e) < MAXLV && (cn(e) > 0 || nd < MAXEL)); // l'élément que pose ou monte le bouton Action
  const warn = !!w.why || poor;
  ath.etiquette(
    w.why ||
      TYPES[w.type].s +
        ' · ' +
        w.cost +
        ' pièces' +
        (poor
          ? ' · il manque ' + (w.cost - sim.gold)
          : adv
            ? ' · conseil : ' +
              EL[adv.el].n +
              (BEATS[adv.el] === adv.vs
                ? ' contre ' + EL[adv.vs].n + ' (' + adv.share + ' %)'
                : ", le mieux qu'il reste")
            : nx
              ? ' · ' + EL[nx].n + ' 3 : ' + FXN[w.type][nx]
              : ''),
    warn
  );
}

// ---------- ce que la partie écrit dans les cases de l'ATH commun : bandeau, alertes, boutons du jeu, alliés ----------
const HEROS_NOM = { feu: 'Braise', eau: 'Ondine', bois: 'Sylve', terre: 'Roc', elec: 'Volt', vent: 'Zéphyr' };
function objectifTxt() {
  const ob = sim.obj;
  if (!ob || sim.phase !== 'wave') return '';
  return ob.k === 'bomb'
    ? 'Abats le porteur de bombe · côté ' + PATHS[ob.path].name
    : ob.k === 'zone'
      ? 'Tiens la zone ' + Math.floor(ob.got) + '/' + BAL.zoneNeed + ' s · reste ' + Math.ceil(ob.t) + ' s'
      : (ob.car ? 'Ramène la relique au cœur' : 'Va chercher la relique') + ' · reste ' + Math.ceil(ob.t) + ' s';
}
function athEcran(now) {
  const inW = sim.phase === 'wave',
    S = [
      { nom: 'Vague', valeur: sim.wave + '/' + sim.maxW },
      inW ? { nom: 'Ennemis', valeur: sim.enemies.length + sim.queue.length } : null,
      { nom: 'Cœur', valeur: sim.core, couleur: sim.core <= 6 ? '#ff7a6b' : '' },
      { nom: 'Pièces', valeur: sim.gold, couleur: '#ffcf5a' },
      sim.mode === 'normal' && running ? { nom: 'Pot', valeur: Math.round(sim.pot), couleur: '#ffcf5a' } : null,
      net.n > 1 ? { nom: 'Joueurs', valeur: net.n + (net.host ? ' · chef' : ' · invité') } : null
    ].filter(Boolean);
  ath.bandeau(objectifTxt(), S);
  if (running && sim.core <= 6 && sim.core > 0)
    ath.alerte('Le cœur est en danger : ' + sim.core + ' PV', { niveau: 'rouge', cle: 'core', duree: 2 });
  const L = [];
  for (const k in sim.others) {
    const o = sim.others[k];
    if (o.bot && !save.dev) continue;
    L.push({
      id: o.id,
      nom: o.bot ? 'Bot' : HEROS_NOM[o.el] || o.el,
      hp: o.vp === undefined ? 100 : o.vp,
      max: 100,
      couleur: elc(elOf(o))
    });
  }
  if (FK.o) L.push({ id: 'faux', nom: FK.o.nm, hp: FK.o.vp, max: 100, couleur: elc(elOf(FK.o)) });
  ath.allies(running && (net.n > 1 || FK.o) ? L : []);
  ath.dev(running && save.dev, null);
}
function athBoutons() {
  ath.boutons([
    {
      id: 'bGrid',
      nom: 'Marchand',
      valeur: sim.pts + (sim.pts > 1 ? ' pts' : ' pt'),
      visible: running,
      actif: sim.pts > 0,
      sur: () => {
        if (!running) return;
        if (shopNear) openTree();
        else toast("Le marchand t'attend près du cœur");
      }
    },
    {
      id: 'bHire',
      nom: 'Esclaves',
      valeur: hireNear ? hireCost(sim) + ' pièces' : '',
      visible: hireNear,
      sur: hireOpen
    },
    {
      id: 'bArmes',
      nom: 'Armes',
      visible: armNear,
      sur: () => {
        if (armNear) openArmes();
      }
    },
    { id: 'bRules', nom: 'Règles', visible: rulesNear, sur: rulesOpen }
  ]);
}
const inp = { f: 0, r: 0, fire: false, jump: false, sneak: false, sprint: false };
const joy = ath.joy;
let jumpQ = false,
  jumpHeld = false,
  sneakHeld = false;
const flying = () => !!(save.dev && dev.fly);
const cache = {};
function setTxt(id, sel, v) {
  const k = id + sel;
  if (cache[k] === v) return;
  cache[k] = v;
  (sel ? $(id).querySelector(sel) : $(id)).textContent = v;
}
function toast(t) {
  ath.toast(t);
}
function chip(g) {
  if (g.boss)
    return `<span class="chip boss" style="--c:${elc(g.el)}"><i></i>${BN[g.bt || 1].toUpperCase()} ${EL[g.el].n}</span>`;
  if (g.hidden) return `<span class="chip"><i></i>? ×${g.count}</span>`;
  return `<span class="chip" style="--c:${elc(g.el)}"><i></i>${KINDS[g.k] && KINDS[g.k].n ? KINDS[g.k].n + ' ' : ''}${EL[g.el].n} ×${g.count}</span>`;
}
// l'aperçu de la vague : d'où ils viendront (de partout, ou d'un côté de l'île aux vagues 1 et 2), puis les ennemis par élément, tous mêlés
const COTES = ['Est', 'Sud-Est', 'Sud', 'Sud-Ouest', 'Ouest', 'Nord-Ouest', 'Nord', 'Nord-Est'],
  coteOf = a => COTES[((Math.round(a / 0.7854) % 8) + 8) % 8];
function apercuRows() {
  const A = sim.varc || [0, 6.2832],
    m = {};
  for (const g of sim.next || []) {
    const k = [g.el, g.k, g.hidden ? 1 : 0, g.boss ? g.bt || 1 : 0].join();
    if (m[k]) m[k].count += g.count;
    else m[k] = Object.assign({}, g);
  } // deux groupes pareils (même élément, même type) n'en font qu'un
  const gs = Object.values(m).sort((a, b) => (b.boss ? 1e3 : b.count) - (a.boss ? 1e3 : a.count)),
    lim = cielWant() ? 2 : 99, // dans le ciel, une seule rangée : les deux plus gros groupes, puis « +N » ennemis
    more = gs.slice(lim).reduce((n, g) => n + (g.boss ? 1 : g.count), 0);
  return `<div class="wr"><span class="wp">${A[1] >= 6.28 ? 'Partout' : coteOf(A[0])}</span><span class="wc">${gs
    .slice(0, lim)
    .map(chip)
    .join('')}${more ? `<span class="chip more">+${more}</span>` : ''}</span></div>`;
}
let wavePhase = '';
function drawWave() {
  const w = $('wave'),
    tu = tutoHTML();
  if (sim.phase === 'prep') {
    const n = sim.wave + 1;
    if (tuto && tuto.i < 2) w.innerHTML = tu;
    else
      w.innerHTML =
        tu +
        `<div class="wh">Vague ${n} · <span id="wT">aperçu</span></div>` + // dans le ciel, « dans 29 s » (interface/ciel.js)
        apercuRows() +
        (tuto && tuto.i >= 4 && !cielWant() ? `<button id="go">Lancer la vague</button>` : ''); // la vague part par « Prêt » dans la vue du ciel (le tuto aussi, à ses étapes « ciel »)
    if ($('go')) $('go').onpointerdown = () => send(['go']);
  } else
    w.innerHTML =
      tu +
      `<div id="objL" hidden></div><div id="bossL" hidden><span id="bossN"></span><div class="bbar"><i id="bossF"></i></div></div>`; // « Vague N » et les ennemis restants sont dans les chiffres en haut à droite
}
