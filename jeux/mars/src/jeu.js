// [jeu.js] La partie : options reçues de l'île, écran commun (ATH), roue, menu de la carte, effets, écran de fin, boucle. Rien n'est gardé ici : or, éclats et réglages restent à l'île.
const LOBBY = window.MARS_LOBBY && typeof window.MARS_LOBBY === 'object' ? window.MARS_LOBBY : null,
  O = LOBBY || {},
  vers = m => {
    if (LOBBY && parent !== window) parent.postMessage(m, '*');
  },
  { sin, cos, hypot, atan2 } = Math;
const save = Object.assign(
  { son: true, sautAuto: true, camera: 1 },
  JSON.parse(JSON.stringify(PONT.reglages(O.reglages || {})))
);
save.camera = CARTEMENU.camera(save.camera);
let dev = O.dev === true,
  devOk = O.devOk === true || !LOBBY,
  devVu = dev; // une aide du menu DEV a servi : la partie n'est pas payée
const HERO = EL[O.heros] && O.heros !== 'neutre' ? O.heros : 'feu',
  elArme = w => (O.elements && EL[O.elements[w]] ? O.elements[w] : 'neutre');
// jusqu'à trois armes, choisies au portail
const ARS = (Array.isArray(O.arsenal) ? O.arsenal : [])
  .filter(a => a && REGLES.ARMES[a.arme])
  .slice(0, 3)
  .map(a => ({
    arme: a.arme,
    el: EL[a.element] ? a.element : elArme(a.arme)
  }));
if (!ARS.length && REGLES.ARMES[O.arme]) ARS.push({ arme: O.arme, el: elArme(O.arme) });
if (!ARS.length) ['assaut', 'pompe', 'pistolet'].forEach(w => ARS.push({ arme: w, el: 'neutre' }));

if (O.encoche)
  for (const [a, b] of [
    ['haut', 'haut'],
    ['bas', 'bas'],
    ['gauche', 'gauche'],
    ['droite', 'droite']
  ])
    if (Number.isFinite(+O.encoche[a])) document.documentElement.style.setProperty('--enc-' + b, +O.encoche[a] + 'px');
CHARTE.css();
ATH.fit(stage);

let S = null, // l'état des règles
  arme = 0, // la place de l'arme en main
  outil = null, // null : l'arme ; 'main' : les mains vides ; 'pelle' ; 'pioche' ; 'repare' (le marteau) ; 'mur', 'porte'… : ce qu'on bâtit
  vue = null, // la vue d'en haut : { x, z }
  tirBas = false,
  saut = false,
  accroupi = false,
  ouvert = false, // la carte
  partie = 0,
  finO = null,
  finPaie = null,
  secousse = 0,
  zoom = 1,
  tournePose = 0;
const enJeu = () => !!S && S.phase !== 'fin' && !ouvert && !SAC.ouvert() && !FIN.ouvert(),
  A = () => REGLES.ARMES[ARS[arme].arme],
  bati = () => (outil && REGLES.BATS[outil] ? outil : null);

const ath = ATH.creer(stage, {
  surface: cv,
  actif: enJeu,
  peutViser: () => enJeu() && !outil && !vue && !S.j.rover && S.j.mort <= 0,
  couleur: '#c0703c',
  son: () => save.son,
  noms: { sneak: 'Sneak', comp: 'Compétence', ult: 'Ultime' },
  sur: {
    camera(dx, dy, v) {
      if (!S) return;
      if (vue) {
        vue.x += dx * 0.05;
        vue.z += dy * 0.05;
        return;
      }
      const k = (v ? 0.0032 / Math.sqrt(A().z) : 0.0052) * save.camera;
      S.j.yaw -= dx * k;
      S.j.pitch = Math.max(-1.35, Math.min(1.35, S.j.pitch - dy * k));
    },
    tir(bas, info) {
      SON.reveille();
      if (bas === false && info && info.relache) {
        if (
          S &&
          REGLES.tire(S, {
            arme: ARS[arme].arme,
            el: ARS[arme].el,
            visee: true
          })
        )
          secousse = 0.5;
        ath.finVisee();
        return;
      }
      if (S && S.j.rover) return;
      if (bas && bati()) return poseIci();
      tirBas = !!bas;
    },
    visee(v) {
      SON.reveille();
      if (v && outil) prendOutil(null);
    },
    saut(b) {
      SON.reveille();
      saut = !!b;
    },
    accroupi(b) {
      if (b) ath.accroupiOn((accroupi = !accroupi));
    },
    comp: () => S && enJeu() && REGLES.comp(S),
    ult: () => S && enJeu() && REGLES.ult(S),
    libre: () => bati() && (tournePose += Math.PI / 2),
    arme: id =>
      (arme = Math.max(
        0,
        ARS.findIndex(a => a.arme === id)
      )),
    outil: id => prendOutil(id),
    minicarte: carteOuvre,
    dev: () => ($('devM').hidden = !$('devM').hidden),
    ping: type =>
      PINGS.push({
        id: 'p' + ++pingN,
        type,
        t: performance.now(),
        p: type === 'aide' ? [S.j.x, S.j.y + 1, S.j.z] : viseSol(60)
      })
  }
});
const PINGS = [];
let pingN = 0;

// ---- les effets de la partie (module commun) : ce qu'ils changent dans les règles de Mars
const pc = t => '+' + Math.round(t * 100) + ' %';
const EFX = EFFETS.creer({
  ath,
  propres: [
    {
      k: 'poumons',
      ic: '◌',
      nom: 'Grands poumons',
      d: '−15 % d’oxygène consommé',
      r: 'c',
      v: 0.15,
      max: 0.6,
      aff: t => '−' + Math.round(t * 100) + ' %'
    },
    {
      k: 'mineur',
      ic: '⛏',
      nom: 'Bon mineur',
      d: '+25 % de matières',
      r: 'c',
      v: 0.25,
      aff: pc
    }
  ],
  exclus: ['multi', 'perfo', 'ricochet', 'explosif', 'onde', 'pieces', 'chanceux', 'chance'],
  applique: () => effetsPoses(),
  son: s => SON.joue(s),
  actif: enJeu
});
// ce que valent les effets pris, dans les règles
function effetsPoses() {
  if (!S) return;
  const m = S.mods,
    T = q => EFX.total(q),
    v0 = REGLES.vieMax(S);
  Object.assign(m, {
    degats: T('degats'),
    cadence: T('cadence'),
    crit: 0.04 + T('oeil'),
    vie: T('sante'),
    peau: T('peau'),
    regen: T('regen'),
    vampire: T('vampire'),
    vitesse: T('vitesse'),
    comp: T('comp'),
    ultime: T('ultime'),
    grace: T('grace'),
    air: T('poumons'),
    mineur: T('mineur')
  });
  S.j.vie += Math.max(0, REGLES.vieMax(S) - v0);
}

// ---- l'oxygène, l'eau, la faim : trois barres de la même forme que la vie (.ath-vie), juste au-dessus d'elle
const BARRES = {
  air: ['Oxygène', '#6fdcff', '<path d="M7 9a5 5 0 0 1 10 0v11H7zM12 4V2M9 2h6M7 13h10"/>'],
  eau: ['Eau', '#4a8dff', '<path d="M12 3s6.5 7 6.5 11.5a6.5 6.5 0 0 1-13 0C5.5 10 12 3 12 3z"/>'],
  faim: ['Faim', '#ffa640', '<path d="M7 3v7a2.5 2.5 0 0 0 5 0V3M9.5 3v18M17 21V3c-2.600 1.500-3.500 5-3.500 9H17"/>']
};
const JAUGES = {};
{
  const g = document.createElement('div');
  g.className = 'jauges';
  for (const k in BARRES) {
    const l = document.createElement('div');
    l.className = 'jauge';
    l.title = BARRES[k][0];
    l.style.setProperty('--j', BARRES[k][1]);
    l.innerHTML = '<svg viewBox="0 0 24 24">' + BARRES[k][2] + '</svg><div class="ath-vie"><i></i></div>';
    g.appendChild(l);
    JAUGES[k] = { l, i: l.querySelector('i'), v: -1 };
  }
  ath.racine.querySelector('.ath-vie').parentNode.appendChild(g);
}
function barres(j) {
  for (const k in JAUGES) {
    const q = JAUGES[k],
      v = Math.ceil(j[k]);
    if (v === q.v) continue;
    q.v = v;
    q.i.style.width = v + '%';
    q.l.classList.toggle('bas', v < 30);
  }
}

// ---- la roue (module commun) : armes, bâtiments, réparer, pelle, vue d'en haut
const IC = {
  main: '<path d="M8 13V6.5a1.4 1.4 0 0 1 2.8 0V12M10.8 11V4.8a1.4 1.4 0 0 1 2.8 0V11M13.6 11V5.8a1.4 1.4 0 0 1 2.8 0V12M16.4 12V8.3a1.4 1.4 0 0 1 2.8 0V14c0 4-2.6 7-6.6 7-2.8 0-4.3-1.3-5.6-3.4L4.7 14"/>',
  bat: '<path d="M3.5 11 12 4l8.5 7M5.5 9.5V20h13V9.5M10 20v-5.5h4V20"/>',
  repare: '<path d="M4 9.5 9.5 4l4 4-2.2 2.2L20 18.8 18.8 20l-8.6-8.7L8 13.5z"/>',
  pelle: '<path d="M15.5 4.5 19.5 8.5M17.5 6.5l-8 8M6.5 13.5l4 4-2.2 2.2a2.8 2.8 0 0 1-4-4z"/>',
  pioche: '<path d="M4 10.5C7 5.6 13.4 3.6 20.5 6.4M4 10.5l.8-3.2M13.6 5.8 6 20.4M11.6 4.9l3.8 1.9"/>',
  sac: '<path d="M6 9.500a6 6 0 0 1 12 0V20H6zM9 5V3.800a3 3 0 0 1 6 0V5M8.500 13.500h7V20M8.500 16h7"/>',
  vue: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3.2"/>',
  armes:
    '<path d="M20 4 9.2 14.8M20 4l-1 4.2-8 8M20 4l-4.2 1-8 8M5.6 13l5.4 5.4M8.3 15.7 4 20M4 4l1 4.2 3.2 3.2M4 4l4.2 1 3.2 3.2M14.6 17.2l3.2-3.2M16.2 15.7 20 19.5"/>'
};
const PARTS = {
    main: 'Armes',
    bat: 'Bâtiments',
    pelle: 'Outils',
    sac: 'Sac',
    vue: 'Vue d’en haut'
  },
  ICP = {
    main: 'armes',
    bat: 'bat',
    pelle: 'pioche',
    sac: 'sac',
    vue: 'vue'
  },
  PHRASES = {
    pelle: 'Pelle, pioche ou marteau.',
    sac: 'Tes affaires. Lâche ici pour tout voir et fabriquer.',
    vue: 'Regarde ta base du ciel pour bâtir.',
    main: 'Tes armes choisies au portail.',
    bat: 'Ce que tu peux bâtir.'
  };
const roueActuel = () => (vue && !bati() ? 'vue' : bati() ? 'bat' : outil && outil !== 'main' ? 'pelle' : 'main');
// les trois outils, ensemble dans la même part de la roue ; `outilDer` : le dernier tenu, repris en lâchant sur la part elle-même
const TROIS = {
  pelle: {
    nom: 'Pelle',
    d: 'Creuse le sable : la glace dessous se boit ou se fond.'
  },
  pioche: { nom: 'Pioche', d: 'Casse les filons : fer, charbon, cristaux.' },
  repare: { nom: 'Marteau', d: 'Répare avec une pierre, puis renforce un mur en métal.' }
};
let outilDer = 'pioche';
const coulPart = k => (k === 'sac' ? CHARTE.C.vert : CHARTE.OUTILS[k].c),
  puces = de =>
    Object.keys(de).map(k => {
      const a = REGLES.combien(S, k);
      return { t: SURVIE.OBJETS[k].nom + ' ' + Math.min(a, 99) + '/' + de[k], sorte: a < de[k] ? 'non' : 'ok' };
    }),
  // « +2 cristal · +1 pierre »
  textL = L => L.map(q => '+' + q[1] + ' ' + SURVIE.OBJETS[q[0]].nom.toLowerCase()).join(' · ');
const R = LAROUE.creer(ath.racine, {
  outils: Object.keys(PARTS).map(k => ({
    id: k,
    nom: PARTS[k],
    c: coulPart(k),
    icone: IC[ICP[k]]
  })),
  centre: {
    nom: 'Main',
    icone: IC.main,
    c: CHARTE.C.ivoire,
    fiche: () => ({
      cap: '',
      nom: 'Main',
      phrase: 'Range tout : les mains vides.',
      puces: []
    })
  },
  arc(k) {
    if (k === 'pelle')
      return {
        items: Object.keys(TROIS).map(n => ({
          id: n,
          nom: TROIS[n].nom,
          ...(REGLES.outilDe(S, n) ? { sous: 'reste ' + REGLES.outilDe(S, n).u } : { sous: 'à fabriquer' }),
          img: VIGN[n],
          photo: true,
          icone: IC[n],
          lis: CHARTE.OUTILS.pelle.c,
          fiche: {
            cap: 'Outil',
            nom: TROIS[n].nom,
            phrase: TROIS[n].d,
            puces: REGLES.outilDe(S, n)
              ? [{ t: 'Reste ' + REGLES.outilDe(S, n).u + ' coups', sorte: 'ok' }]
              : puces(SURVIE.RECETTES.main.find(r => SURVIE.OBJETS[r.k].outil === n).de)
          }
        })),
        sel: TROIS[outil] ? outil : outilDer
      };
    if (k === 'sac')
      return {
        items: [
          {
            id: 'ouvre',
            nom: 'Ouvrir',
            icone: IC.sac,
            lis: CHARTE.C.vert,
            fiche: {
              cap: 'Sac',
              nom: 'Ton sac',
              phrase: PHRASES.sac,
              puces: [{ t: S.j.sac.length + ' / ' + REGLES.casesDe(S) + ' cases', sorte: 'neutre' }]
            }
          }
        ].concat(
          Object.keys(SURVIE.OBJETS)
            .filter(n => (SURVIE.OBJETS[n].sorte === 'soin' || n === 'glace') && SURVIE.combien(S.j.sac, n))
            .map(n => ({
              id: n,
              nom: SURVIE.OBJETS[n].nom,
              sous: '× ' + SURVIE.combien(S.j.sac, n),
              img: VIGN['o:' + n],
              lis: CHARTE.C.vert,
              fiche: { cap: 'Sac', nom: SURVIE.OBJETS[n].nom, phrase: SURVIE.OBJETS[n].d, puces: [] }
            }))
        ),
        sel: 'ouvre'
      };
    if (k === 'bat')
      return {
        items: Object.keys(REGLES.BATS)
          .filter(n => !REGLES.BATS[n].plan || S.plans[n])
          .map(n => {
            const T = REGLES.BATS[n];
            return {
              id: n,
              nom: T.nom,
              img: VIGN[n],
              photo: true,
              icone: IC.bat,
              lis: CHARTE.C.cannelle,
              fiche: {
                cap: 'Bâtiment · base',
                nom: T.nom,
                phrase: T.d,
                puces: puces(T.prix)
              }
            };
          }),
        sel: bati()
      };
    if (k === 'main')
      return {
        items: ARS.map(a => ({
          id: a.arme,
          nom: REGLES.ARMES[a.arme].nom,
          img: typeof WPHOTO !== 'undefined' ? WPHOTO[a.arme] : '',
          icone: IC.armes,
          lis: EL[a.el].c,
          fiche: {
            cap: 'Arme',
            nom: REGLES.ARMES[a.arme].nom,
            phrase: '',
            puces: [{ t: EL[a.el].n, sorte: 'neutre', c: EL[a.el].c }]
          }
        })),
        sel: ARS[arme].arme
      };
    return null;
  },
  fiche: k => ({
    cap: 'Outil',
    nom: PARTS[k] || '',
    phrase: PHRASES[k] || '',
    puces: []
  }),
  actuel: roueActuel,
  aide: k => (k === 'main' ? 'un appui court : l’arme suivante' : ''),
  flou: false,
  sur: {
    court() {
      if (outil || vue) prendOutil(null);
      else arme = (arme + 1) % ARS.length;
      armeDite();
    },
    choix(k, it) {
      if (k === 'bat') prendOutil(it || bati() || 'mur', !!vue);
      else if (k === 'main') {
        if (it)
          arme = Math.max(
            0,
            ARS.findIndex(a => a.arme === it)
          );
        prendOutil(null);
        armeDite();
      } else if (k === 'pelle') prendOutil(it || outilDer);
      else if (k === 'sac') {
        const i = S.j.sac.findIndex(p => p.k === it);
        i < 0
          ? SAC.ouvre(REGLES.presPoste(S) && REGLES.presPoste(S).L ? REGLES.presPoste(S) : null)
          : REGLES.utilise(S, i);
      } else if (k === 'vue') vueCiel();
    },
    centre: () => prendOutil('main'),
    ouvre: () => ath.viser(false)
  }
});
ath.racine.classList.add('roue-on');
ath.racine.querySelector('.ath-hd').appendChild(R.bouton);
const OUTILS = [
  { id: 'pelle', nom: 'Pelle' },
  { id: 'pioche', nom: 'Pioche' },
  { id: 'repare', nom: 'Marteau' },
  { id: 'batir', nom: 'Bâtir' }
];
ath.outils(OUTILS);
ath.multi(true);
const armeDite = () => vers({ mars: 'arme', arme: ARS[arme].arme });
function prendOutil(id, garde) {
  if (TROIS[id] && S && !REGLES.outilDe(S, id)) {
    ath.toast('Tu n’en as plus : fabrique-le dans ton sac', { cle: 'refus' });
    id = 'main';
  }
  outil = id || null;
  if (TROIS[id]) outilDer = id;
  tirBas = false;
  if (!garde) vue = null;
  ath.enMain(outil ? (bati() ? 'batir' : outil) : null);
}
function vueCiel() {
  if (S.j.mort > 0 || REGLES.dedans(S.j.x)) return ath.toast('Impossible ici', { cle: 'refus' });
  const b = bati() || 'mur',
    k = Math.min(1, 14 / (hypot(S.j.x, S.j.z) || 1));
  prendOutil(b);
  vue = { x: S.j.x * k, z: S.j.z * k };
}
// le point du sol regardé, à `max` m au plus
function viseSol(max) {
  const j = S.j,
    d = REGLES.direction(j.yaw, j.pitch),
    y = j.y + j.oeil;
  for (let t = 1.5; t < max; t += 0.4)
    if (y + d[1] * t < REGLES.sol(S, j.x + d[0] * t, j.z + d[2] * t))
      return [j.x + d[0] * t, y + d[1] * t, j.z + d[2] * t];
  const h = hypot(d[0], d[2]) || 1;
  return [j.x + (d[0] / h) * Math.min(max, 7), j.y, j.z + (d[2] / h) * Math.min(max, 7)];
}
function viseIci() {
  const p = vue ? [vue.x, 0, vue.z] : viseSol(11);
  return REGLES.vise(S, outil, p[0], p[2], (vue ? 0 : S.j.yaw) + tournePose);
}
function poseIci() {
  const p = vue ? [vue.x, 0, vue.z] : viseSol(11),
    r = REGLES.pose(S, outil, p[0], p[2], (vue ? 0 : S.j.yaw) + tournePose);
  if (!r.ok) {
    SON.joue('non');
    ath.toast(r.raison, { cle: 'refus' });
  }
}

// ---- ce que les règles racontent
const proj = new THREE.Vector3();
function ecran(x, y, z) {
  const T = ath.taille();
  proj.set(x, y, z).project(cam);
  return {
    sx: ((proj.x + 1) / 2) * T.w,
    sy: ((1 - proj.y) / 2) * T.h,
    derriere: proj.z > 1
  };
}
let grosT = 0;
const gros = (t, s) => {
  ath.gros(t);
  grosT = s || 2.6;
};
const COUL = { cyan: 0x58e0ff, or: 0xffb02e, violet: 0x9b5cff },
  sangs = e => K.EL[e.el].main;
function raconte(e) {
  const j = S.j;
  if (e.e === 'tir') {
    const c = EL[e.el].c,
      b = boutCanon();
    SON.joue(e.arme, 50);
    if (REGLES.ARMES[e.arme].flamme)
      for (const p of e.traits)
        eclats(
          b[0] + (p[0] - b[0]) * 0.5,
          b[1] + (p[1] - b[1]) * 0.5,
          b[2] + (p[2] - b[2]) * 0.5,
          Math.random() < 0.5 ? 0xffb347 : 0xff6a3d,
          3,
          1.6,
          0.26
        );
    else {
      for (const p of e.traits) {
        trait(b, p, e.el === 'neutre' ? '#ffe2a8' : c, 0.022, 0.07);
        eclats(p[0], p[1], p[2], 0xd98a5a, 2, 2, 0.06);
      }
      feuT = 0.05;
      coupT = 0;
      j.pitch = Math.min(1.35, j.pitch + 0.0035);
    }
  } else if (e.e === 'touche') {
    const b = e.b,
      h = REGLES.BETES[b.k].h,
      q = ecran(b.x, b.y + h * 1.15, b.z);
    ath.touche({ tue: e.tue, tete: e.tete, crit: e.crit, fort: e.fort });
    if (!q.derriere)
      ath.degats(q.sx, q.sy, Math.round(e.n), {
        cle: b.id,
        sorte: e.tete ? 'tete' : e.fort ? 'fort' : 'normal',
        crit: e.crit
      });
    eclats(b.x, b.y + h * 0.5, b.z, sangs(b), 3, 3, 0.1);
  } else if (e.e === 'tue') {
    const v = VUES.get('e' + e.b.id);
    if (v) v.userData.tombe = true;
    eclats(e.b.x, e.b.y + 0.6, e.b.z, sangs(e.b), REGLES.BETES[e.b.k].boss ? 60 : 14, 5, 0.17);
    SON.joue('tue');
    if (REGLES.BETES[e.b.k].boss) {
      secousse = 1;
      onde(e.b.x, 0.5, e.b.z, 14, 0xffb347, 0.8);
      gros('Le ' + REGLES.BETES[e.b.k].nom + ' est tombé');
    }
  } else if (e.e === 'touche-moi') {
    mal = Math.min(1, mal + 0.35 + e.n / 60);
    secousse = Math.max(secousse, 0.4);
    SON.joue('mal', 120);
    SAC.ferme();
    if (vue) prendOutil(null);
  } else if (e.e === 'elan') {
    if (hypot(e.b.x - j.x, e.b.z - j.z) < 14) SON.joue('elan', 160);
  } else if (e.e === 'creuse' || e.e === 'coup') {
    coupT = 0;
    if (e.e === 'coup') return SON.joue('vide');
    SON.joue('creuse');
    SON.joue('cristal', 200);
    eclats(
      e.f.x + (j.x - e.f.x) * 0.3,
      MAP.haut(e.f.x, e.f.z) + 1,
      e.f.z + (j.z - e.f.z) * 0.3,
      COUL[e.f.c],
      9,
      4,
      0.13
    );
    ath.toast(textL(e.L) + (e.air ? ' · +' + e.air + ' oxygène' : ''), { cle: 'or', duree: 1.6 });
  } else if (e.e === 'terre') {
    coupT = 0;
    SON.joue('terre');
    eclats(e.t.x, REGLES.sol(S, e.t.x, e.t.z) + 0.2, e.t.z, 0xb5512d, 9, 3.4, 0.12);
  } else if (e.e === 'glace') {
    SON.joue('cristal', 200);
    eclats(e.t.x, REGLES.sol(S, e.t.x, e.t.z) + 0.3, e.t.z, 0x9fe4ff, 14, 4, 0.12);
    ath.toast(textL(e.L), { marque: 'rec' });
  } else if (e.e === 'vide') {
    eclats(e.f.x, MAP.haut(e.f.x, e.f.z) + 0.8, e.f.z, COUL[e.f.c], 24, 6, 0.18);
    onde(e.f.x, MAP.haut(e.f.x, e.f.z) + 0.3, e.f.z, 3, COUL[e.f.c]);
  } else if (e.e === 'caisse') {
    SON.joue('caisse');
    ath.toast(textL(e.L), { marque: 'rec', duree: 3 });
    eclats(e.c.x, 1, e.c.z, 0xffcf5a, 14, 4, 0.1);
  } else if (e.e === 'sac') {
    SON.joue('caisse');
    ath.toast(e.sorte === 'mort' ? 'Tes affaires sont retrouvées' : textL(e.L), { cle: 'sac', marque: 'rec' });
  } else if (e.e === 'glane') {
    SON.joue(e.g.k === 'pierre' ? 'creuse' : 'mange', 120);
    ath.toast(textL(e.L), { cle: 'or', duree: 1.4 });
    eclats(e.g.x, REGLES.sol(S, e.g.x, e.g.z) + 0.4, e.g.z, e.g.k === 'pierre' ? 0xc9744c : 0x9cc466, 7, 3, 0.1);
  } else if (e.e === 'plein') {
    ath.toast('Sac plein : le reste est par terre', { cle: 'plein' });
  } else if (e.e === 'use') {
    SON.joue('casse');
    ath.alerte(SURVIE.OBJETS[e.k].nom + (e.outil ? ' : usure finie, outil cassé' : ' : déchirée'), {
      niveau: 'orange',
      cle: 'use',
      duree: 4
    });
    if (e.outil && outil === e.outil && !REGLES.outilDe(S, e.outil)) prendOutil('main');
  } else if (e.e === 'fait' || e.e === 'enfile' || e.e === 'avale' || e.e === 'pris') {
    SON.joue(e.e === 'avale' ? (SURVIE.OBJETS[e.k].faim ? 'mange' : 'boit') : 'repare');
    const t = e.e === 'pris' ? textL(e.L) : SURVIE.OBJETS[e.k].nom + (e.e === 'fait' ? ' : c’est fait' : '');
    SAC.dit(t);
    if (!SAC.ouvert()) ath.toast(t, { marque: 'rec' });
  } else if (e.e === 'lance') SON.joue('repare');
  else if (e.e === 'pret') {
    if (e.fini) SON.joue('but');
    eclats(e.b.x, 1.4, e.b.z, 0xffcf5a, 10, 3, 0.1);
    if (e.fini && !SAC.ouvert())
      ath.toast(REGLES.BATS[e.b.type].nom + ' : ' + SURVIE.OBJETS[e.k].nom.toLowerCase() + ' à prendre', {
        cle: 'pret',
        duree: 3
      });
  } else if (e.e === 'metal') {
    coupT = 0;
    SON.joue('repare');
    SON.joue('pose');
    eclats(e.b.x, 1.4, e.b.z, 0xb9c4d0, 18, 4, 0.12);
    ath.toast('Mur renforcé en métal', { marque: 'rec' });
  } else if (e.e === 'orbe') EFX.proposer(1, '');
  else if (e.e === 'pose') {
    SON.joue('pose');
    onde(e.b.x, 0.3, e.b.z, 3.4, 0x58c8ff);
    eclats(e.b.x, 0.4, e.b.z, 0xd98a5a, 16, 4, 0.16);
    secousse = Math.max(secousse, 0.15);
  } else if (e.e === 'repare') {
    coupT = 0;
    SON.joue('repare');
    eclats(e.b.x, 1.4, e.b.z, 0x7dff9a, 6, 3, 0.08);
  } else if (e.e === 'mord') {
    SON.joue('mord', 90);
    eclats((e.b.x + e.de.x) / 2, 1.1, (e.b.z + e.de.z) / 2, 0xb5583a, 5, 3, 0.12);
    if (e.b === S.abri)
      ath.alerte('L’abri est attaqué', {
        niveau: 'rouge',
        cle: 'abri',
        duree: 3
      });
  } else if (e.e === 'casse') {
    SON.joue('casse');
    secousse = Math.max(secousse, 0.5);
    eclats(e.b.x, 1, e.b.z, 0x8a3f2c, 34, 6, 0.24);
    if (e.b !== S.abri)
      ath.alerte(
        (REGLES.BATS[e.b.type] || { nom: 'Mur' }).nom +
          ' détruit' +
          (/porte|serre|tourelle|forge|couture|infirmerie/.test(e.b.type) ? 'e' : ''),
        { niveau: 'orange', cle: 'casse', duree: 3 }
      );
  } else if (e.e === 'canon') {
    const v = VUES.get('b' + e.b.id);
    SON.joue('canon', 90);
    if (v)
      trait(
        [e.b.x + sin(e.b.cap) * 1.6, 2.3, e.b.z + cos(e.b.cap) * 1.6],
        [e.m.x, e.m.y + 0.8, e.m.z],
        '#ffb347',
        0.07,
        0.12
      );
    eclats(e.m.x, e.m.y + 0.8, e.m.z, 0xffb347, 6, 4, 0.13);
  } else if (e.e === 'crache') {
    if (hypot(e.q.x0 - j.x, e.q.z0 - j.z) < 30) SON.joue('crache', 90);
  } else if (e.e === 'acide') {
    const y = REGLES.sol(S, e.q.x1, e.q.z1);
    onde(e.q.x1, y + 0.2, e.q.z1, 1.6, e.q.feu ? 0xff7a1e : 0xb9f24a, 0.35);
    eclats(e.q.x1, y + 0.2, e.q.z1, e.q.feu ? 0xffb03a : 0xc8ff5a, 12, 4, 0.13);
    if (hypot(e.q.x1 - j.x, e.q.z1 - j.z) < 20) SON.joue('acide', 90);
  } else if (e.e === 'eclate') {
    SON.joue('boum', 80);
    onde(e.b.x, e.b.y + 0.8, e.b.z, e.r, 0xff8aa0, 0.45);
    eclats(e.b.x, e.b.y + 1, e.b.z, 0xffb03a, 26, 8, 0.24);
    eclats(e.b.x, e.b.y + 1, e.b.z, 0xe86a7c, 18, 6, 0.3);
    if (hypot(e.b.x - j.x, e.b.z - j.z) < 14) secousse = Math.max(secousse, 0.6);
  } else if (e.e === 'obus') {
    SON.joue('obus');
    eclats(e.b.x, 2.6, e.b.z, 0xffcf8a, 12, 4, 0.16);
  } else if (e.e === 'boum') {
    SON.joue('boum', 80);
    const y = REGLES.sol(S, e.q.x, e.q.z);
    onde(e.q.x, y + 0.4, e.q.z, 4.6, 0xff8a3d, 0.4);
    eclats(e.q.x, y + 0.5, e.q.z, 0xffb347, 22, 8, 0.24);
    eclats(e.q.x, y + 0.5, e.q.z, 0x8a3f2c, 10, 6, 0.28);
    if (hypot(e.q.x - j.x, e.q.z - j.z) < 14) secousse = Math.max(secousse, 0.4);
  } else if (e.e === 'refus') {
    SON.joue('non');
    SAC.dit(e.t);
    if (!SAC.ouvert()) ath.toast(e.t, { cle: 'refus' });
  } else if (e.e === 'rover') {
    SON.joue('repare');
    SON.joue('but');
    eclats(e.x, 1.8, e.z, 0x7dff9a, 26, 5, 0.14);
    ath.toast('Le rover est réparé', { marque: 'rec' });
  } else if (e.e === 'monte') {
    prendOutil(null);
    ath.viser(false);
    SON.joue('porte');
    ath.toast('Joystick : avancer et tourner. Fonce sur les bêtes.', {
      duree: 4,
      cle: 'rover'
    });
  } else if (e.e === 'descend') SON.joue('porte');
  else if (e.e === 'choc' || e.e === 'ecrase') {
    SON.joue('choc', 150);
    secousse = Math.max(secousse, e.e === 'choc' ? 0.6 : 0.35);
    if (e.b) eclats(e.b.x, e.b.y + 0.8, e.b.z, sangs(e.b), 12, 6, 0.18);
  } else if (e.e === 'carte') {
    SON.joue('coeur');
    ath.toast('Carte rouge trouvée : le labo s’ouvrira demain', {
      marque: 'rec',
      duree: 5
    });
  } else if (e.e === 'entre' || e.e === 'sort') {
    SON.joue('porte');
    noirT = 0.9;
    if (e.e === 'entre') {
      gros('Le labo enterré');
      if (S.phase === 'jour')
        ath.alerte('Tu ne respires pas ici : fais vite', {
          niveau: 'orange',
          duree: 4
        });
    }
  } else if (e.e === 'coeur') {
    SON.joue('coeur');
    secousse = 0.8;
    onde(e.x, 2.4, e.z, 9, 0x9b5cff, 0.9);
    eclats(e.x, 2.4, e.z, 0xc8a0ff, 50, 8, 0.2);
    ath.toast(textL(e.L), { marque: 'rec', duree: 4 });
    if (e.plan)
      ath.alerte('Plan appris : le Mortier. Il est dans la roue.', {
        niveau: 'orange',
        duree: 6
      });
    else EFX.proposer(2, '');
  } else if (e.e === 'largage') {
    SON.joue('vague');
    ath.alerte('Un ravitaillement tombe du ciel', {
      niveau: 'orange',
      duree: 5
    });
  } else if (e.e === 'atterrit') {
    onde(e.c.x, REGLES.sol(S, e.c.x, e.c.z) + 0.3, e.c.z, 5, 0xd98a5a);
    eclats(e.c.x, REGLES.sol(S, e.c.x, e.c.z) + 0.4, e.c.z, 0xd98a5a, 26, 6, 0.24);
    if (hypot(e.c.x - j.x, e.c.z - j.z) < 30) SON.joue('choc');
  } else if (e.e === 'jour') {
    $('noir').style.opacity = 0;
    j.pitch = 0;
    gros('Jour ' + e.n, 3);
    ath.toast(
      e.n === 2
        ? 'Le rover est au sud de la base, et la carte rouge ouvre le labo.'
        : 'Les bêtes reviennent plus fortes.',
      { duree: 6 }
    );
  } else if (e.e === 'comp' || e.e === 'ult') {
    SON.joue(e.e);
    secousse = Math.max(secousse, e.e === 'ult' ? 0.8 : 0.3);
    onde(j.x, j.y + 0.4, j.z, e.r, EL[HERO].c, e.e === 'ult' ? 0.9 : 0.5);
    if (e.e === 'ult') onde(j.x, j.y + 1.6, j.z, e.r * 0.8, '#ffffff', 0.7);
    for (let a = 0; a < 6.28; a += e.e === 'ult' ? 0.14 : 0.3)
      eclats(j.x + sin(a) * 2, j.y + 0.8, j.z + cos(a) * 2, EL[HERO].c, 1, e.r * 1.4, 0.2);
  } else if (e.e === 'but') {
    SON.joue('but');
    ath.toast(BUTFAITS[e.id], { marque: 'rec' });
  } else if (e.e === 'nuit') {
    SON.joue('nuit');
    gros('La nuit tombe');
    ath.alerte(
      (REGLES.dedans(j.x) ? 'Sors du labo' : 'Rentre à la base') +
        ' ou reste sur tes gardes : l’aube revient dans ' +
        minutes(REGLES.B.nuit),
      {
        niveau: 'orange',
        duree: 5
      }
    );
  } else if (e.e === 'geant') {
    SON.joue('vague');
    secousse = Math.max(secousse, 0.5);
    ath.alerte('Le sol tremble : le ' + e.nom + ' rôde. Abats-le ou évite-le.', { niveau: 'rouge', duree: 6 });
  } else if (e.e === 'mort') {
    $('noir').style.opacity = 0.86;
    prendOutil(null);
    ath.viser(false);
    gros('Tu es tombé', 4);
    ath.alerte(e.perdu ? 'Ton sac est resté là-bas : suis la colonne dorée' : 'Tu te réveilles à l’abri', {
      niveau: 'rouge',
      duree: 5
    });
  } else if (e.e === 'retour') {
    $('noir').style.opacity = 0;
    j.yaw = Math.PI;
    j.pitch = 0;
  } else if (e.e === 'fin') finPartie(e.gagne);
}
const BUTFAITS = {
  epave: 'Épave fouillée',
  air: 'La base respire',
  creuse: 'Quatre filons creusés',
  bois: 'Tu as bu',
  etabli: 'Établi en place',
  coffre: 'Tes affaires sont à l’abri',
  repas: 'Premier repas chaud sur Mars',
  forge: 'Tes premiers lingots',
  combi: 'Te voilà protégé',
  murs: 'La base est fermée',
  tour: 'Tourelle en place',
  rover: 'Tu sais conduire le rover',
  largage: 'Ravitaillement récupéré',
  coeur: 'Le cœur du labo est à toi',
  mortier: 'Mortier en place'
};

// ---- par-dessus la 3D : la vie des bêtes et des murs abîmés, le but du moment
const tr = $('traits'),
  tg = tr.getContext('2d');
let mal = 0,
  noirT = 0; // le noir d'un passage de porte
function dessus(but) {
  const T = ath.taille(),
    k = Math.min(2, window.devicePixelRatio || 1);
  if (tr.width !== Math.round(T.w * k) || tr.height !== Math.round(T.h * k)) {
    tr.width = Math.round(T.w * k);
    tr.height = Math.round(T.h * k);
  }
  tg.setTransform(k, 0, 0, k, 0, 0);
  tg.clearRect(0, 0, T.w, T.h);
  const barre = (x, y, z, v, m, l, c) => {
    const q = ecran(x, y, z);
    if (q.derriere) return;
    tg.fillStyle = 'rgba(20,10,8,.7)';
    tg.fillRect(q.sx - l / 2 - 1, q.sy - 1, l + 2, 6);
    tg.fillStyle = c;
    tg.fillRect(q.sx - l / 2, q.sy, (l * Math.max(0, v)) / m, 4);
  };
  for (const e of S.betes) {
    const d = hypot(e.x - S.j.x, e.z - S.j.z);
    if (e.ter > 0.5 || (e.vie >= e.max && !REGLES.BETES[e.k].boss) || d > 45) continue;
    barre(e.x, e.y + REGLES.BETES[e.k].h * 1.25, e.z, e.vie, e.max, REGLES.BETES[e.k].boss ? 120 : 34, EL[e.el].c);
  }
  for (const b of S.bats)
    if (b.vie < b.max && hypot(b.x - S.j.x, b.z - S.j.z) < (vue ? 60 : 16))
      barre(b.x, b.type === 'abri' ? 4.6 : 2.9, b.z, b.vie, b.max, 40, b.vie < b.max * 0.35 ? '#ff7a6b' : '#7da35a');
  if (!but || vue) return;
  // la flèche du but : un losange doré, collé au bord quand il est hors de l'écran
  const d = hypot(but.x - S.j.x, but.z - S.j.z);
  if (d < 4) return;
  let q = ecran(but.x, REGLES.sol(S, but.x, but.z) + 3.4, but.z),
    x = q.sx,
    y = q.sy;
  if (q.derriere) {
    x = T.w - x;
    y = T.h * 0.62;
    x = x < T.w / 2 ? 0 : T.w;
  }
  const bord = x < 150 || x > T.w - 170;
  x = Math.max(150, Math.min(T.w - 170, x));
  y = Math.max(92, Math.min(T.h - 130, y));
  tg.save();
  tg.translate(x, y);
  tg.rotate(Math.PI / 4);
  tg.fillStyle = '#dcc35a';
  tg.strokeStyle = 'rgba(30,16,10,.85)';
  tg.lineWidth = 2;
  tg.fillRect(-6, -6, 12, 12);
  tg.strokeRect(-6, -6, 12, 12);
  tg.restore();
  tg.font = "700 12px 'Fira Sans', sans-serif";
  tg.textAlign = 'center';
  tg.lineWidth = 3;
  const t = (bord && x < T.w / 2 ? '‹ ' : '') + Math.round(d) + ' m' + (bord && x > T.w / 2 ? ' ›' : '');
  tg.strokeText(t, x, y + 24);
  tg.fillStyle = '#efe4d0';
  tg.fillText(t, x, y + 24);
}

// ---- la mini-carte et la grande carte : le même dessin
const LX = {
  base: ['Base', '#e9ecef'],
  fusee: ['Fusée', '#ff9a4a'],
  glacier: ['Glacier', '#8fd8ea'],
  mine: ['Mine', '#dcc35a'],
  labo: ['Labo', '#ff5a48'],
  nid: ['Nid', '#c98ad8']
};
// ce qu'on voit de Mars : le relief, la base, le rover, les filons
function carteMars(g, e, p, rond, grand) {
  rond(0, 0, 56 * e, '#b5583a');
  for (const s of MAP.solides) rond(s[0], s[1], s[2] * e, '#84402c');
  rond(35, -12, 9.5 * e, '#bfe4f0');
  rond(S.eauXZ.x, S.eauXZ.z, 3.6 * e, '#3f9fd0');
  rond(33, 28, 8 * e, '#6a3a62');
  const b0 = p(-9, -7);
  g.fillStyle = '#8f98a6';
  g.fillRect(b0.x, b0.y, 18 * e, 14 * e);
  for (const b of S.bats) {
    const q = p(b.x, b.z);
    if (REGLES.estMur(b)) {
      const v = Math.abs(sin(b.a)) > 0.5;
      g.fillStyle = b.type === 'porte' ? '#58e0ff' : '#3a2018';
      g.fillRect(q.x - (v ? 0.4 : 1.5) * e, q.y - (v ? 1.5 : 0.4) * e, (v ? 0.8 : 3) * e, (v ? 3 : 0.8) * e);
    } else
      rond(
        b.x,
        b.z,
        REGLES.BATS[b.type] ? REGLES.BATS[b.type].r * e : 3.2 * e,
        {
          abri: '#f4f6f8',
          oxygene: '#58e0ff',
          serre: '#5fd068',
          tourelle: '#ff9a4a'
        }[b.type] || '#ffcf5a'
      );
  }
  {
    const q = p(S.rover.x, S.rover.z);
    g.save();
    g.translate(q.x, q.y);
    g.rotate(-S.rover.cap);
    g.fillStyle = '#ff7a2a';
    g.fillRect(-1.5 * e, -2.4 * e, 3 * e, 4.8 * e);
    g.fillStyle = '#e9ecef';
    g.fillRect(-1 * e, -1.8 * e, 2 * e, 3 * e);
    g.restore();
  }
  for (const c of S.caisses) if (c.largage && !c.vide) rond(c.x, c.z, grand ? 11 : 7, '#ff7a2a');
  for (const f of S.filons)
    if (f.n > 0) rond(f.x, f.z, grand ? 7 : 4.5, { cyan: '#7feaff', or: '#ffcf5a', violet: '#b98aff' }[f.c]);
  if (grand) {
    g.font = "700 24px 'Fira Sans', sans-serif";
    g.textAlign = 'center';
    g.lineWidth = 5;
    for (const k in LX) {
      const L = MAP.lieux[k],
        q = p(L[0], L[1] + (k === 'base' ? 12 : L[2] * 0.95));
      g.strokeStyle = 'rgba(30,14,9,.85)';
      g.strokeText(LX[k][0], q.x, q.y);
      g.fillStyle = LX[k][1];
      g.fillText(LX[k][0], q.x, q.y);
    }
  }
}
function dessineCarte(g, n, grand) {
  const c = n / 2,
    e = grand ? ((n / 2) * 0.94) / (REGLES.dedans(S.j.x) ? 24 : 60) : n / 2 / (REGLES.dedans(S.j.x) ? 18 : 42), // pixels par mètre
    la = REGLES.dedans(S.j.x), // au labo : son plan, au lieu de la map
    ox = grand ? (la ? REGLES.B.laboX : 0) : S.j.x,
    oz = grand ? (la ? -12 : 0) : S.j.z,
    p = (x, z) => ({ x: c + (x - ox) * e, y: c + (z - oz) * e }),
    rond = (x, z, r, co) => {
      const q = p(x, z);
      g.fillStyle = co;
      g.beginPath();
      g.arc(q.x, q.y, Math.max(1.5, r), 0, 7);
      g.fill();
    };
  g.clearRect(0, 0, n, n);
  g.save();
  g.beginPath();
  g.arc(c, c, c, 0, 7);
  g.clip();
  g.fillStyle = la ? '#1c2029' : '#5a2e22';
  g.fillRect(0, 0, n, n);
  if (la) {
    const X = REGLES.B.laboX;
    g.fillStyle = '#4c5564';
    for (const [x0, x1, z0, z1] of [
      [-4, 4, 0, 8],
      [-2.5, 2.5, -14, 0],
      [-14, 14, -12, -4],
      [-10, 10, -32, -14]
    ]) {
      const a = p(X + x0, z0);
      g.fillRect(a.x, a.y, (x1 - x0) * e, (z1 - z0) * e);
    }
    g.fillStyle = '#b9c4d4';
    for (const b of S.labo.boites) {
      const a = p(b[0] - b[2], b[1] - b[3]);
      g.fillRect(a.x, a.y, b[2] * 2 * e, b[3] * 2 * e);
    }
    for (const s of S.labo.solides) rond(s[0], s[1], s[2] * e, '#7f8ca0');
    if (!S.labo.pris) rond(S.labo.coeur.x, S.labo.coeur.z, 1.6 * e, '#b98aff');
    rond(S.labo.sortie.x, S.labo.sortie.z, 0.8 * e, '#58e08a');
  } else carteMars(g, e, p, rond, grand);
  for (const s of S.sacs)
    if (REGLES.dedans(s.x) === la)
      rond(s.x, s.z, (grand ? 9 : 6) * (s.sorte === 'mort' ? 1.3 : 0.6), s.sorte === 'mort' ? '#ffcf5a' : '#ff9a4a');
  for (const o of S.orbes) if (REGLES.dedans(o.x) === la) rond(o.x, o.z, grand ? 9 : 6, '#ffe08a');
  for (const m of S.betes)
    if (REGLES.dedans(m.x) === la && (m.nuit || hypot(m.x - S.j.x, m.z - S.j.z) < (la ? 12 : 45)))
      rond(m.x, m.z, (REGLES.BETES[m.k].boss || m.gardien ? 2 : 1) * (grand ? 7 : 5), '#ff3b30');
  const but = REGLES.ouAller(S);
  if (but && S.phase === 'jour') {
    const q = p(but.x, but.z),
      d = hypot(q.x - c, q.y - c),
      m = c - 14;
    if (d > m) {
      q.x = c + ((q.x - c) * m) / d;
      q.y = c + ((q.y - c) * m) / d;
    }
    g.fillStyle = '#dcc35a';
    g.strokeStyle = '#24170f';
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(q.x, q.y - 9);
    g.lineTo(q.x + 8, q.y);
    g.lineTo(q.x, q.y + 9);
    g.lineTo(q.x - 8, q.y);
    g.closePath();
    g.fill();
    g.stroke();
  }
  g.restore();
  ATH.dessineJoueurs(
    g,
    [{ id: 'moi', moi: true, x: S.j.x, y: S.j.z, cap: -S.j.yaw - Math.PI / 2 }],
    p,
    [],
    grand ? { taille: n, echelle: 0.6 } : undefined
  );
}
let ong = '',
  jour1 = false; // « Recommencer au jour 1 » se touche deux fois
function carteOuvre() {
  if (!enJeu()) return;
  ouvert = true;
  jour1 = false;
  ong = '';
  ath.raz();
  ath.viser(false);
  tirBas = false;
  $('mapV').hidden = false;
  carteMaj();
}
function regle(k, v) {
  save[k] = v;
  if (k === 'son') SON.regle(v);
  vers({
    mars: 'reglages',
    son: save.son,
    sautAuto: save.sautAuto,
    camera: save.camera
  });
}
function carteMaj() {
  const B = $('mapBox'),
    s = Math.max(120, Math.min(B.clientWidth, B.clientHeight)) + 'px';
  $('mapC').style.width = $('mapC').style.height = s;
  dessineCarte($('mapC').getContext('2d'), 720, true);
  CARTEMENU.dessiner($('mapOpt'), {
    titre: 'Premier jour sur Mars',
    sous:
      (S.phase === 'nuit'
        ? 'Nuit ' + S.jour + ' · aube dans ' + minutes(REGLES.B.nuit - S.vt)
        : 'Jour ' + S.jour + ' · nuit dans ' + minutes(S.duree - S.heure)) +
      ' · ' +
      (S.mode === 'difficile' ? 'Difficile' : 'Normal'),
    actif: ong,
    onglets: [
      {
        id: 'param',
        nom: 'Paramètres',
        lignes: CARTEMENU.generaux({
          son: [() => save.son, v => regle('son', v)],
          sautAuto: [() => save.sautAuto, v => regle('sautAuto', v)],
          camera: [() => save.camera, v => regle('camera', CARTEMENU.camera(v))]
        })
      },
      {
        id: 'zone',
        nom: 'Partie',
        lignes: [
          {
            note: 'Oxygène près de l’abri et des machines. Eau au glacier, ou glace fondue. Tout le reste se fabrique : la roue, puis Sac.'
          },
          ...(S.jour > 1
            ? [
                {
                  id: 'jour1',
                  nom: jour1 ? 'Sûr ? Ta base sera perdue' : 'Recommencer au jour 1',
                  classe: 'warn',
                  fait: () => {
                    if (!jour1) return void (jour1 = true);
                    oublieJour();
                    reprendJeu();
                    demarre();
                    return false;
                  }
                }
              ]
            : []),
          { effets: EFX.page('jour ' + S.jour) }
        ]
      },
      {
        id: 'multi',
        nom: 'Multi',
        resume: 'seul',
        lignes: CARTEMENU.joueurs(
          [{ nom: EL[HERO].hero, couleur: EL[HERO].c, moi: true }],
          'Mars se joue seul pour l’instant.'
        )
      }
    ],
    choisir: id => {
      ong = id;
      carteMaj();
    },
    fermer: () => {
      ouvert = false;
      $('mapV').hidden = true;
      der = 0;
    },
    apres: carteMaj,
    quitter: {
      fait: () => {
        if (LOBBY) return vers({ mars: 'retour' });
        ouvert = false;
        $('mapV').hidden = true;
        demarre();
      }
    },
    version: {
      texte: 'V@VERSION@',
      secret: () => (LOBBY ? vers({ mars: 'reglages', devBascule: true }) : devMet(!dev))
    }
  });
}
const minutes = s => Math.floor(Math.max(0, s) / 60) + ':' + String(Math.floor(Math.max(0, s) % 60)).padStart(2, '0');

// ---- le menu DEV (jamais payé dès qu'une aide a servi)
{
  const m = document.createElement('div');
  m.id = 'devM';
  m.hidden = true;
  const b = (t, f) => {
    const q = document.createElement('button');
    q.textContent = t;
    q.addEventListener('pointerdown', e => {
      e.stopPropagation();
      devVu = true;
      f();
    });
    m.appendChild(q);
  };
  b('Des matières', () =>
    Object.keys(SURVIE.OBJETS).forEach(
      k => /brut|fait/.test(SURVIE.OBJETS[k].sorte) && SURVIE.range(S.j.sac, 99, k, 20)
    )
  );
  b('Tout remplir', () =>
    Object.assign(S.j, {
      air: 100,
      eau: 100,
      faim: 100,
      vie: REGLES.vieMax(S),
      ult: 100
    })
  );
  b('Lancer la nuit', () => REGLES.nuit(S));
  b('Jour suivant', () => {
    if (S.phase === 'fin') return;
    S.carte = true;
    REGLES.demain(S);
  });
  b('Des rôdeurs', () => REGLES.rodeurs(S));
  b('Le géant', () => REGLES.geant(S));
  b('Chasser la nuit', () => (S.betes = S.betes.filter(e => !e.nuit)));
  b('Un choix d’effet', () => EFX.proposer(1, ''));
  b('10 effets au hasard', () => EFX.hasard(10));
  ath.zones.gauche.appendChild(m);
}
function devMet(v) {
  dev = v;
  ath.dev(dev, null);
  if (!dev) $('devM').hidden = true;
}
ath.dev(dev, null);

// ---- la fin
function finPartie(gagne) {
  ath.raz();
  ath.viser(false);
  prendOutil(null);
  tirBas = false;
  ath.effetChoix(null);
  SON.joue(gagne ? 'but' : 'casse');
  gros(gagne ? 'Le jour se lève' : 'L’abri est détruit', 3);
  const st = S.st,
    duree = Math.round(S.t - S.t0),
    n = partie;
  // une nuit tenue : la base de demain matin est gardée sur ce téléphone ; perdue : on repart de la dernière aube
  const sauve = gagne ? null : lisJour(S.mode);
  finO = {
    issue: gagne ? 'victoire' : 'defaite',
    jeu: 'Premier jour sur Mars',
    partie: 'Jour ' + S.jour + ' · ' + (S.mode === 'difficile' ? 'Difficile' : 'Normal'),
    stats: {
      communes: { tues: st.tues, duree, morts: st.morts },
      jeu: [
        { nom: 'Heures de nuit tenues', val: S.vague + ' / 5' },
        { nom: 'Matières ramassées', val: st.minerai },
        { nom: 'Bâtiments posés', val: st.poses }
      ],
      effets: EFX.stats()
    },
    boutons: [
      gagne
        ? {
            id: 'encore',
            texte: 'Continuer : jour ' + (S.jour + 1),
            principal: true,
            fait: () => (FIN.fermer(), continuer())
          }
        : {
            id: 'encore',
            texte: sauve ? 'Reprendre le jour ' + sauve.g.jour : 'Recommencer le jour 1',
            principal: !LOBBY,
            fait: () => (FIN.fermer(), demarre())
          }
    ].concat(
      LOBBY
        ? [
            {
              id: 'lobby',
              texte: "Retour sur l'île",
              principal: !gagne,
              fait: () => vers({ mars: 'retour' })
            }
          ]
        : []
    ),
    attendre: true,
    son: () => save.son
  };
  if (PONT.uneFois('fin'))
    vers({
      mars: 'fin',
      victoire: gagne,
      raison: gagne ? 'aube' : 'abri',
      unites: S.vague,
      tues: st.tues,
      boss: st.boss,
      duree,
      heros: HERO,
      arme: ARS[arme].arme,
      mode: S.mode,
      joueurs: 1,
      hote: true,
      dev: devVu
    });
  // on voit d'abord le jour se lever (ou l'abri tomber)
  setTimeout(() => {
    if (n !== partie) return;
    FIN.ouvrir(stage, finO);
    if (!LOBBY) FIN.gains([{ t: 'Partie d’essai : rien à ramener sur l’île.' }]);
    if (finPaie) FIN.gains(finPaie);
    finPaie = null;
  }, 2200);
}
addEventListener('message', e => {
  const m = e.data;
  if (e.source !== parent || !m || typeof m !== 'object' || typeof m.mars !== 'string') return;
  if (m.mars === 'paie' && Array.isArray(m.lignes)) FIN.ouvert() ? FIN.gains(m.lignes) : (finPaie = m.lignes);
  if (m.mars === 'dev') devMet(m.v === true);
  if (m.mars === 'encoche')
    for (const k of ['haut', 'bas', 'gauche', 'droite'])
      if (Number.isFinite(+m[k])) document.documentElement.style.setProperty('--enc-' + k, +m[k] + 'px');
});

// ---- le jour gardé : à chaque aube, la base, les plans et les effets, sur ce téléphone, un par difficulté (l'or et les éclats restent à l'île)
const CLE = m => 'mars-jour-' + (m === 'difficile' ? 'difficile' : 'normal');
function lisJour(m) {
  try {
    const q = JSON.parse(localStorage.getItem(CLE(m)));
    return q && q.g && (q.g.v === 1 || q.g.v === 2) && q.g.jour > 1 ? q : null;
  } catch (_) {
    return null;
  }
}
function gardeJour() {
  if (devVu) return;
  try {
    localStorage.setItem(CLE(S.mode), JSON.stringify({ g: REGLES.garde(S), e: EFX.etat() }));
  } catch (_) {}
}
function oublieJour() {
  try {
    localStorage.removeItem(CLE(O.mode));
  } catch (_) {}
}
function reprendJeu() {
  SAC.ferme();
  ouvert = false;
  $('mapV').hidden = true;
  der = 0;
}
// le jour d'après, dans la même partie
function continuer() {
  partie++;
  PONT.recommence();
  finPaie = null;
  REGLES.demain(S);
  gardeJour();
  vers({ mars: 'pret', heros: HERO, mode: S.mode });
}
function demarre() {
  partie++;
  PONT.recommence();
  devVu = false;
  finPaie = null;
  for (const [k, v] of VUES) (scene.remove(v), VUES.delete(k));
  mourants.splice(0).forEach(v => scene.remove(v));
  const opts = { map: MAP, labo: LABO, heros: HERO, mode: O.mode },
    q = lisJour(O.mode),
    suite = q && REGLES.reprend(opts, q.g);
  S = suite || REGLES.creer(opts);
  EFX.raz();
  if (suite) {
    EFX.charger(q.e);
    effetsPoses();
    S.j.vie = REGLES.vieMax(S);
  }
  SAC.ferme();
  arme = 0;
  accroupi = false;
  ath.accroupiOn(false);
  prendOutil(null);
  nuitK = 0;
  der = 0;
  $('noir').style.opacity = 0;
  gros('Jour ' + S.jour, 3);
  ath.toast(suite ? 'Ta base est comme tu l’as laissée.' : 'Ta fusée s’est écrasée. La base est à l’est.', {
    duree: 6
  });
  vers({ mars: 'pret', heros: HERO, mode: S.mode });
}

// ---- la boucle
const CMD = {
    x: 0,
    z: 0,
    sprint: false,
    saut: false,
    accroupi: false,
    creuse: false
  },
  TOUCHES = {};
let der = 0,
  lent = 0,
  dpr = Math.min(window.devicePixelRatio || 1, 2),
  pasT = 0,
  airT = 0,
  carteT = 0;
function taille() {
  ATH.fit(stage);
  const w = stage.clientWidth,
    h = stage.clientHeight;
  ren.setPixelRatio(dpr);
  ren.setSize(w, h, false);
  cam.aspect = w / h;
  cam.updateProjectionMatrix();
}
addEventListener('resize', () => setTimeout(taille, 60));
addEventListener('orientationchange', () => setTimeout(taille, 250));
// au clavier (essai sur ordinateur) : ZQSD ou flèches, espace, clic
for (const t of ['keydown', 'keyup']) addEventListener(t, e => (TOUCHES[e.code] = t === 'keydown'));

function commandes(dt) {
  const J = ath.joy,
    T = TOUCHES,
    f = Math.max(-1, Math.min(1, J.f + (T.KeyW || T.ArrowUp ? 1 : 0) - (T.KeyS || T.ArrowDown ? 1 : 0))),
    r = Math.max(-1, Math.min(1, J.r + (T.KeyD || T.ArrowRight ? 1 : 0) - (T.KeyA || T.ArrowLeft ? 1 : 0))),
    j = S.j;
  if (vue) {
    // vue d'en haut : le joystick déplace la case visée
    vue.x = Math.max(-28, Math.min(28, vue.x + r * dt * 13));
    vue.z = Math.max(-28, Math.min(28, vue.z - f * dt * 13));
    Object.assign(CMD, {
      x: 0,
      z: 0,
      sprint: false,
      saut: false,
      creuse: false
    });
    return;
  }
  if (j.rover) {
    ath.joyEtat(false);
    Object.assign(CMD, {
      x: 0,
      z: 0,
      sprint: false,
      saut: false,
      creuse: false,
      av: f,
      tourne: r
    });
    return;
  }
  const spr = MARCHE.sprint(J, dt, accroupi) || (T.ShiftLeft && f > 0),
    v = MARCHE.voulu(
      j.yaw,
      f,
      r,
      MARCHE.vitesse({
        sprint: spr,
        accroupi,
        mult: (1 + S.mods.vitesse) * (ath.visee ? 0.6 : 1)
      })
    ),
    mag = Math.min(1, hypot(f, r)),
    n = hypot(v.x, v.z) || 1;
  ath.joyEtat(spr);
  const auto = MARCHE.sautAuto({
    actif: save.sautAuto,
    accroupi,
    vol: false,
    auSol: j.auSol,
    mag,
    haut: d => REGLES.sol(S, j.x + (v.x / n) * d, j.z + (v.z / n) * d) - j.y
  });
  Object.assign(CMD, {
    x: v.x,
    z: v.z,
    sprint: spr && mag > 0.2,
    saut: saut || !!T.Space || auto,
    accroupi,
    creuse: tirBas && outil === 'pioche',
    fouille: tirBas && outil === 'pelle',
    frappe: tirBas && outil === 'main'
  });
}
function image(now) {
  requestAnimationFrame(image);
  if (CADENCE.trop(now) || !S) return;
  if (ouvert) return;
  const dt = Math.min(0.05, der ? (now - der) / 1000 : 0.016);
  // le téléphone peine : on dessine un peu moins fin, jamais l'inverse
  if (der) {
    lent += ((now - der > 27 ? 1 : 0) - lent) * 0.02;
    if (lent > 0.5 && dpr > 1) {
      dpr = Math.max(1, dpr - 0.25);
      lent = 0;
      taille();
    }
  }
  der = now;
  tour(dt);
}
function tour(dt) {
  const j = S.j;
  if (!FIN.ouvert()) {
    commandes(dt);
    REGLES.pas(S, dt, CMD);
    if (enJeu() && j.mort <= 0) {
      // en visant : tir auto dès que le viseur est sur une bête (sauf la lunette, qui part au relâcher)
      if (ath.visee && !A().lunette && !outil) {
        const d = REGLES.direction(j.yaw, j.pitch),
          h = REGLES.rayon(S, j.x, j.y + j.oeil, j.z, d[0], d[1], d[2], A().p, 0.45);
        if (h.b) {
          // l'aide à la visée : on glisse doucement vers la bête, jamais loin de la tête si on la vise déjà
          const b = h.b,
            dx = b.x - j.x,
            dz = b.z - j.z,
            q = atan2(-dx, -dz) - j.yaw,
            p = atan2(b.y + REGLES.BETES[b.k].h * 0.55 - j.y - j.oeil, hypot(dx, dz)) - j.pitch;
          j.yaw += atan2(sin(q), cos(q)) * Math.min(1, dt * 5);
          if (!h.tete) j.pitch += p * Math.min(1, dt * 5);
          REGLES.tire(S, {
            arme: ARS[arme].arme,
            el: ARS[arme].el,
            visee: true
          });
        }
      }
      if (TOUCHES.KeyF && !outil) REGLES.tire(S, { arme: ARS[arme].arme, el: ARS[arme].el });
      if (tirBas && outil === 'repare' && !REGLES.repare(S) && j.cd <= 0) {
        ath.toast(REGLES.marteau(S).non, { cle: 'refus' });
        j.cd = 0.7;
      }
    }
    // le module des effets ouvre et ferme ses cartes
    EFX.tick(dt);
  }
  montre(dt);
}
function montre(dt) {
  for (const e of S.evt.splice(0)) raconte(e);
  SAC.tic(dt);
  affiche(dt);
}
const bouton = (id, nom, visible, fait) => ({
  id,
  nom,
  visible: !!visible && S.j.mort <= 0,
  sur: () => enJeu() && fait()
});
function affiche(dt) {
  const j = S.j,
    va = hypot(CMD.x, CMD.z) > 0.5 && j.auSol && j.mort <= 0;
  // la caméra : les yeux du héros, ou le ciel
  secousse = Math.max(0, secousse - dt * 1.9);
  const z = ath.visee ? A().z : 1;
  zoom += (z - zoom) * Math.min(1, dt * 13);
  if (vue) {
    cam.position.x += (vue.x - cam.position.x) * Math.min(1, dt * 9);
    cam.position.y += (25 - cam.position.y) * Math.min(1, dt * 6);
    cam.position.z += (vue.z + 9 - cam.position.z) * Math.min(1, dt * 9);
    cam.rotation.set(-1.22, 0, 0);
  } else {
    const p = secousse * secousse * 0.09 + (j.rover ? Math.min(0.0025, Math.abs(S.rover.v) * 0.0002) : 0),
      m = va ? Math.sin(balance) * 0.022 : 0;
    cam.position.set(j.x, j.y + j.oeil + m - (j.mort > 0 ? Math.min(1.2, (REGLES.B.retour - j.mort) * 1.5) : 0), j.z);
    cam.rotation.set(
      j.pitch + (Math.random() - 0.5) * p,
      j.yaw + (Math.random() - 0.5) * p,
      j.mort > 0 ? Math.min(0.7, REGLES.B.retour - j.mort) : 0
    );
  }
  const f = Math.max(12, vue ? 52 : (Math.atan(Math.tan((72 * Math.PI) / 360) / zoom) * 360) / Math.PI);
  if (Math.abs(f - cam.fov) > 0.02) {
    cam.fov = f;
    cam.updateProjectionMatrix();
  }
  cam.updateMatrixWorld();
  prendre(
    outil ? { main: 'poing', pelle: 'pelleMars', pioche: 'pioche' }[outil] || 'marteauMars' : ARS[arme].arme,
    outil ? HERO : ARS[arme].el
  );
  poseMain(dt, ath.visee, va, CMD.sprint, !!vue || j.mort > 0 || j.rover || (A().lunette && zoom > 2.4 && !outil));
  vues(S, dt);
  const F = bati() && enJeu() && j.mort <= 0 ? viseIci() : null;
  fantome(outil, F);
  effets(dt);
  poussiere(dt);
  if (!REGLES.dedans(j.x)) fume(S.t);
  lumiere(S, dt);
  if (!window.__sansDessin) ren.render(scene, cam);
  // l'écran
  // un établi au travail se voit : des étincelles, ou de la vapeur
  if ((travailT -= dt) <= 0) {
    travailT = 0.45;
    for (const b of S.bats)
      if (b.file && hypot(b.x - j.x, b.z - j.z) < 25)
        eclats(
          b.x,
          1.3,
          b.z,
          { forge: 0xffa02a, rechaud: 0xffe2a0, extracteur: 0x9fe4ff }[b.type] || 0xffcf5a,
          3,
          2.4,
          0.09
        );
  }
  const but = S.phase === 'jour' ? S.buts[S.but] : null,
    c = v => (v < 12 ? '#ff5a48' : v < 32 ? '#ffb05a' : ''),
    n = S.phase === 'nuit';
  ath.bandeau(but ? but.t(S) : n ? 'Aube dans ' + minutes(REGLES.B.nuit - S.vt) : '', [
    {
      nom: 'Sac',
      valeur: j.sac.length + '/' + REGLES.casesDe(S),
      couleur: j.sac.length >= REGLES.casesDe(S) ? '#ffb05a' : '#dcc35a'
    },
    n
      ? {
          nom: 'Abri',
          valeur: Math.ceil((S.abri.vie / S.abri.max) * 100) + ' %',
          couleur: c((S.abri.vie / S.abri.max) * 100)
        }
      : {
          nom: 'Nuit',
          valeur: minutes(S.duree - S.heure),
          couleur: S.heure > S.duree - 60 ? '#ffb05a' : ''
        }
  ]);
  ath.vie(Math.ceil(j.vie), Math.round(REGLES.vieMax(S)));
  barres(j);
  ath.armes(
    ARS.map(a => ({
      id: a.arme,
      nom: REGLES.ARMES[a.arme].nom,
      sous: EL[a.el].n,
      couleur: EL[a.el].c,
      relache: !!REGLES.ARMES[a.arme].lunette
    })),
    ARS[arme].arme
  );
  ath.pad('comp', {
    cd: j.comp > 0,
    sous: j.comp > 0 ? Math.ceil(j.comp) + ' s' : 'prête'
  });
  ath.pad('ult', {
    rdy: j.ult >= 100,
    cd: j.ult < 100,
    sous: j.ult >= 100 ? 'prêt' : Math.floor(j.ult) + ' %'
  });
  const P = REGLES.presPoste(S);
  ath.boutons([
    bouton(
      'bPoste',
      P ? REGLES.BATS[P.type].nom + ((P.pret || []).length ? ' · prêt' : '') : '',
      P && !SAC.ouvert(),
      () => SAC.ouvre(P)
    ),
    {
      id: 'bNuit',
      nom: 'Lancer la nuit',
      visible: !!but && but.id === 'nuit',
      sur: () => {
        if (enJeu()) REGLES.nuit(S);
      }
    },
    bouton('bRover', S.rover.ok ? 'Monter' : 'Réparer', REGLES.presRover(S), () =>
      S.rover.ok ? REGLES.monte(S) : REGLES.repareRover(S)
    ),
    bouton('bDescend', 'Descendre', j.rover, () => REGLES.descend(S)),
    bouton('bLabo', 'Entrer', S.carte && S.jour > 1 && REGLES.presPorte(S), () => REGLES.entre(S)),
    bouton('bSort', 'Sortir', REGLES.presSortie(S), () => REGLES.sort(S)),
    bouton('bCoeur', 'Prendre le cœur', REGLES.presCoeur(S), () => REGLES.prendCoeur(S))
  ]);
  ath.racine.classList.toggle('roue-batit', !!bati());
  R.montre(enJeu() && j.mort <= 0 && !j.rover);
  R.petit(!!bati());
  R.bouton.style.setProperty('--rrc', coulPart(roueActuel()));
  ath.tic();
  const fil = outil === 'pioche' && REGLES.filonVise(S),
    creux = outil === 'pelle' && REGLES.trouVise(S),
    ma = outil === 'repare' && REGLES.marteau(S),
    ba = ma && ma.b,
    reste =
      TROIS[outil] && REGLES.outilDe(S, outil)
        ? ' · ' + TROIS[outil].nom.toLowerCase() + ' ' + REGLES.outilDe(S, outil).u
        : '';
  if (F) {
    ath.pad('tir', { texte: 'Poser', go: F.ok, poor: !F.ok });
    ath.pad('libre', { visible: true, texte: 'Tourner' });
    ath.etiquette(F.ok ? REGLES.BATS[outil].nom + ' · ' + SURVIE.ditPrix(REGLES.BATS[outil].prix) : F.raison, !F.ok);
  } else {
    ath.pad('libre', { visible: false });
    if (outil === 'main') ath.pad('tir', { texte: 'Frapper' });
    if (outil === 'pioche') ath.pad('tir', { texte: 'Casser', go: !!fil, idle: !fil });
    if (creux) ath.pad('tir', { texte: 'Creuser', go: !creux.non, idle: !!creux.non });
    if (outil === 'repare')
      ath.pad('tir', {
        texte: ma.quoi === 'metal' ? 'Renforcer' : 'Réparer',
        go: !ma.non,
        idle: !!ma.non
      });
    ath.etiquette(
      j.boit
        ? 'Tu bois'
        : fil
          ? 'Filon' + reste
          : creux
            ? creux.non || 'Sable' + (creux.t ? ' · ' + creux.t.n + '/' + REGLES.B.trou : '') + reste
            : ba
              ? ma.quoi === 'metal'
                ? 'Mur de métal · ' + SURVIE.ditPrix(ma.prix)
                : Math.round((ba.vie / ba.max) * 100) + ' % de vie' + reste
              : REGLES.presPorte(S) && !(S.carte && S.jour > 1)
                ? S.jour > 1
                  ? 'Labo verrouillé · il faut une carte rouge'
                  : 'Labo verrouillé · la carte rouge vient avec la première nuit'
                : '',
      false
    );
  }
  if (noirT > 0) {
    noirT = Math.max(0, noirT - dt);
    $('noir').style.opacity = Math.min(1, noirT * 1.6).toFixed(2);
  }
  if (j.rover && Math.abs(S.rover.v) > 1) SON.joue('moteur', 230);
  if (grosT > 0 && (grosT -= dt) <= 0) ath.gros('');
  // les annonces de survie, une fois à chaque passage sous la barre
  for (const [k, t] of [
    ['air', 'Oxygène bas : rentre à la base ou casse un cristal bleu'],
    ['eau', 'Tu as soif : va au glacier, ou bois une gourde'],
    ['faim', 'Tu as faim : ouvre ton sac et mange']
  ]) {
    if (j[k] < 30 && !bas[k]) {
      bas[k] = true;
      ath.alerte(t, {
        niveau: k === 'air' ? 'rouge' : 'orange',
        cle: k,
        duree: 5
      });
      if (k === 'air') SON.joue('air');
    }
    if (j[k] > 45) bas[k] = false;
  }
  airT -= dt;
  if (airT <= 0 && j.mort <= 0) {
    airT = j.air < 30 ? 1.7 : CMD.sprint ? 2.2 : 4.4;
    SON.joue(j.air < 14 ? 'air' : 'souffle', 300);
  }
  if (j.boit) SON.joue('boit', 260);
  if (va && (pasT -= dt * hypot(CMD.x, CMD.z)) <= 0) {
    pasT = 3.1;
    SON.joue('pas', 90);
  }
  mal = Math.max(0, mal - dt * 1.3);
  $('mal').style.opacity = Math.max(
    mal,
    j.vie < 30 && j.mort <= 0 ? 0.35 + Math.sin(S.t * 5) * 0.12 : 0,
    j.air <= 0 ? 0.5 : 0
  ).toFixed(2);
  dessus(but && REGLES.ouAller(S));
  carteT -= dt;
  if (carteT <= 0) {
    carteT = 0.1;
    dessineCarte(ath.minicarte.getContext('2d'), 208, false);
  }
  const t = performance.now();
  while (PINGS.length && t - PINGS[0].t > 6500) PINGS.shift();
  ath.pings(
    PINGS.map(p =>
      Object.assign(
        {
          id: p.id,
          auteur: 'moi',
          nom: EL[HERO].hero,
          type: p.type,
          dist: hypot(p.p[0] - j.x, p.p[2] - j.z)
        },
        ecran(p.p[0], p.p[1] + 0.6, p.p[2])
      )
    )
  );
}
let travailT = 0;
const bas = {};
document.addEventListener('visibilitychange', () => (der = 0));
SON.regle(save.son);
vignettes();
taille();
demarre();
if (!window.__sansBoucle) requestAnimationFrame(image);
// pour les tests : l'état, les règles, une image à la demande
window.__mars = {
  get S() {
    return S;
  },
  REGLES,
  ath,
  R,
  EFX,
  ren,
  scene,
  cam,
  tour,
  montre,
  SAC,
  SURVIE,
  VIGN,
  prendOutil,
  vueCiel,
  get vue() {
    return vue;
  },
  get outil() {
    return outil;
  },
  continuer,
  lisJour,
  regleYaw: y => (S.j.yaw = y)
};
