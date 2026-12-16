// [lobby/carte.js] La carte du lobby : mini-carte, grande carte et options.
// ---- la carte du lobby : on touche la mini-carte (en haut à gauche, comme en partie) pour voir l'île en grand ; les petits réglages y sont rangés
const mg = $('mini').getContext('2d'),
  mapC = $('mapC'),
  mapG = mapC.getContext('2d');
const LMC = {
  hall: '#ffcf5a',
  maison: '#7cf07a',
  musee: '#c9a2ff',
  armes: '#ff8a6a',
  shop: '#6fc8ff',
  mine: '#ffe9a8',
  taverne: '#ffb26b',
  elem: '#ff8fd0',
  sanct: '#ffd25a',
  mairie: '#7fb2ff',
  camp: '#ff8a7a'
};
function lobView() {
  let r = 50;
  const f = (x, z) => {
    const d = Math.hypot(x, z) + 16;
    if (d > r) r = d;
  };
  for (const B of save.vil) if (CAT[B.t].act) f(B.x, B.z);
  r = Math.max(r, Math.hypot(CIT.x, CIT.z) + CIT.P.Rout + 6); // (citadelle) tout le cercle des remparts
  f(LB.x, LB.z);
  if (typeof pgCoinsCarte === 'function' && planGOn())
    for (const c of PLANG_COINS) if (pgVus().includes(c[3])) f(c[1], c[2]); // (V21.9) les coins découverts
  return Math.min(r, RI + 8);
}
function lobMini(g, px, big) {
  const S = 208,
    k = S / 2 / lobView(),
    X = x => S / 2 + x * k,
    Z = z => S / 2 + z * k;
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.clearRect(0, 0, px, px);
  g.setTransform(px / 208, 0, 0, px / 208, 0, 0);
  g.lineJoin = g.lineCap = 'round';
  g.save();
  g.beginPath();
  g.arc(S / 2, S / 2, S / 2, 0, 7);
  g.clip();
  g.fillStyle = 'rgba(111,181,101,.85)';
  g.beginPath();
  g.arc(S / 2, S / 2, RI * k, 0, 7);
  g.fill();
  if (MASS.h > 3) {
    g.fillStyle = 'rgba(128,120,160,.9)';
    g.beginPath();
    g.arc(X(MASS.x), Z(MASS.z), MASS.r * k, 0, 7);
    g.fill();
  }
  g.strokeStyle = '#e4dcf6';
  g.lineWidth = big ? 1.5 : 2.6;
  g.beginPath();
  for (const e of ROADS.edges) {
    g.moveTo(X(e.ax), Z(e.az));
    g.lineTo(X(e.bx), Z(e.bz));
  }
  g.stroke();
  planGCarte(g, X, Z, k, big); // (V21.6) les places libres du plan G
  // (citadelle) le cercle des remparts, la tour au milieu et la porte (le cercle grandit avec l'évolution)
  {
    const cx = X(CIT.x),
      cz = Z(CIT.z),
      R = CIT.P.Rout * k;
    g.fillStyle = 'rgba(226,214,255,.28)';
    g.strokeStyle = '#c9b6ff';
    g.lineWidth = big ? 2 : 3;
    g.beginPath();
    g.arc(cx, cz, R, 0, 7);
    g.fill();
    g.stroke();
    g.fillStyle = '#b79cff';
    g.beginPath();
    g.arc(cx, cz, CIT.P.tour.r * k, 0, 7);
    g.fill();
    const pt = citMonde(0, CIT.P.Rout);
    g.fillStyle = '#ffffff';
    g.fillRect(X(pt[0]) - (big ? 2 : 3), Z(pt[1]) - (big ? 2 : 3), big ? 4 : 6, big ? 4 : 6);
  }
  g.strokeStyle = '#10202a';
  g.lineWidth = 1.5;
  for (const B of save.vil) {
    const C = CAT[B.t],
      a = X(B.x),
      b = Z(B.z);
    if (!C.act) {
      if (big) {
        g.fillStyle = 'rgba(16,32,42,.55)';
        g.fillRect(a - 0.9, b - 0.9, 1.8, 1.8);
      }
      continue;
    }
    const r = B.t === 'hall' ? (big ? 5 : 8) : big ? 3.6 : 6;
    // (pastilles) un bâtiment qui a une pastille : sa marque en petit rond, à la place du carré (le ✓ remplace l'ancien cercle doré)
    const pp = pastOn() ? pastDe(B) : null;
    if (pp) {
      ATH.dessineMarque(g, pp.sorte, a, b, big ? 5.6 : 9.5);
      continue;
    }
    g.fillStyle = LMC[C.act] || '#ecf7f8';
    g.beginPath();
    if (B.t === 'hall') {
      g.moveTo(a, b - r);
      g.lineTo(a + r, b);
      g.lineTo(a, b + r);
      g.lineTo(a - r, b);
      g.closePath();
    } else g.rect(a - r * 0.8, b - r * 0.8, r * 1.6, r * 1.6);
    g.fill();
    g.stroke();
    if (!pastOn() && hvLabel(B)) {
      g.strokeStyle = '#ffcf5a';
      g.lineWidth = big ? 1.6 : 3;
      g.beginPath();
      g.arc(a, b, r + (big ? 3.5 : 6), 0, 7);
      g.stroke();
      g.strokeStyle = '#10202a';
      g.lineWidth = 1.5;
    }
  } // cercle doré : quelque chose à ramasser
  if (GUIDE.g) {
    const a = X(GUIDE.x),
      b = Z(GUIDE.z),
      r = big ? 3 : 5;
    g.fillStyle = '#ffcf5a';
    g.beginPath();
    g.moveTo(a, b - r);
    g.lineTo(a + r, b);
    g.lineTo(a, b + r);
    g.lineTo(a - r, b);
    g.closePath();
    g.fill();
    g.stroke();
  }
  if (GD && GD.p) {
    const a = X(GD.p[0]),
      b = Z(GD.p[1]),
      r = (big ? 6 : 11) + (big ? 2 : 4) * Math.sin(performance.now() / 260);
    g.strokeStyle = '#ffcf5a';
    g.lineWidth = big ? 2 : 3.5;
    g.beginPath();
    g.arc(a, b, r, 0, 7);
    g.stroke();
    g.strokeStyle = '#10202a';
    g.lineWidth = 1.5;
  }
  yaCarte(g, X, Z, big); // (Y aller) le point doré du but, et la bulle choisie sur la grande carte
  if (typeof bebCarte === 'function') bebCarte(g, X, Z, big); // (ressources) les bébés dragons : un point de couleur chacun
  for (const G of LGAMES) {
    const a = X(G.x),
      b = Z(G.z),
      pp = pastOn() ? PAST.l.find(p => p.ou === 'portail' && p.k === G.id) : null;
    if (pp) {
      ATH.dessineMarque(g, pp.sorte, a, b, big ? 5.6 : 9.5);
      continue;
    }
    g.fillStyle = G.open ? '#7ff3ff' : '#6c6480';
    g.beginPath();
    g.arc(a, b, big ? 4 : 6.5, 0, 7);
    g.fill();
    g.stroke();
  }
  // les joueurs démarqués (aide commune de l'ATH) : moi, flèche blanche qui montre où je regarde ; les autres, un rond à leur couleur avec leur initiale ; les pings en cours
  ATH.dessineJoueurs(
    g,
    lobJoueurs().map(q => Object.assign({}, q, { y: q.z })),
    (x, z) => ({ x: X(x), y: Z(z) }),
    LN.pgL.filter(o => performance.now() - o.t0 < 6000).map(o => ({ type: o.type, x: o.x, y: o.z })),
    { taille: S, echelle: big ? 0.6 : 1 }
  );
  if (big) {
    g.font = '700 6px sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'alphabetic';
    g.lineWidth = 2;
    g.strokeStyle = 'rgba(8,28,38,.9)';
    g.fillStyle = '#ecf7f8';
    // un nom ne recouvre jamais un autre : on essaie au-dessus, en dessous, puis plus loin
    const used = [],
      lab = (n, x0, y) => {
        const w = g.measureText(n).width / 2 + 2;
        for (const dy of [-7, 11, -15, 19, -23]) {
          const yy = y + dy,
            // (ménage du 09/12) un nom près du bord reste entier dans le rond de la carte (« SANCTUA », « R DES BÂTISSEURS ») : on le rentre vers le milieu
            e = Math.max(Math.abs(yy - 5 - S / 2), Math.abs(yy + 1 - S / 2)),
            hc = Math.sqrt(Math.max(0, (S / 2) * (S / 2) - e * e)) - 1,
            x = hc > w ? Math.max(S / 2 - hc + w, Math.min(S / 2 + hc - w, x0)) : x0;
          if (!used.some(u => Math.abs(u[0] - x) < u[2] + w && Math.abs(u[1] - yy) < 7.5)) {
            used.push([x, yy, w]);
            g.strokeText(n, x, yy);
            g.fillText(n, x, yy);
            return;
          }
        }
      };
    for (const G of LGAMES) lab(G.etage ? G.n + ' ↑' : G.n, X(G.x), Z(G.z)); // ↑ : sur le chemin de ronde (l'étage)
    for (const B of save.vil) {
      const C = CAT[B.t];
      if (C.act) lab(C.n.toUpperCase(), X(B.x), Z(B.z));
    }
    // (nouveau rendu, étape 10) les noms des lieux de l'île d'essai (forêts, lac, montagne, coins découverts), en crème, après ceux des bâtiments
    g.font = 'italic 700 5.5px sans-serif';
    g.fillStyle = '#ffe9b8';
    for (const L of rnLieux()) lab(L[0], X(L[1]), Z(L[2]) + 7);
  }
  g.restore();
  g.font = '700 ' + (big ? 9 : 21) + "px 'Chakra Petch',sans-serif";
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.lineWidth = big ? 2.5 : 5;
  g.strokeStyle = 'rgba(8,28,38,.9)';
  g.fillStyle = '#fff';
  const cr = big ? 99 : 88;
  [
    ['N', 0, -1],
    ['E', 1, 0],
    ['S', 0, 1],
    ['O', -1, 0]
  ].forEach(c => {
    const x = S / 2 + c[1] * cr,
      y = S / 2 + c[2] * cr + 1;
    g.strokeText(c[0], x, y);
    g.fillText(c[0], x, y);
  });
  g.textBaseline = 'alphabetic';
}
function lobBig() {
  const b = $('mapBox'),
    s = Math.max(120, Math.min(b.clientWidth, b.clientHeight)) + 'px';
  if (mapC.style.width !== s) mapC.style.width = mapC.style.height = s;
  lobMini(mapG, 720, true);
}
// V15.0 : le mode dev est caché ; 5 touches rapides sur le numéro de version le montrent, 5 autres le cachent.
// V15.3 : une vraie zone à toucher (pointerdown, 44 px), fenêtre de 4 s, AUCUN message (le secret reste secret) : le bouton DEV qui apparaît sous la mini-carte est le seul retour.
// Débloquer allume aussi le mode dev ; le même geste marche depuis les réglages des jeux (message `devBascule`, devPousse leur répond).
// (les 5 touches en 4 s sont comptées par le menu commun, CARTEMENU : il appelle devSecret à la cinquième)
function devSecret() {
  devBascule();
  lobMapDraw();
}
function devBascule() {
  save.devOk = !save.devOk;
  save.dev = save.devOk;
  if (!save.devOk) LN.faux = false;
  persist();
  lobSync();
  devPousse();
}
// le jeu ouvert (L'Île, Dernier Toit) apprend tout de suite l'état du mode dev
function devPousse() {
  try {
    for (const J of JEUX) {
      const o = jeuJ(J.id);
      if (o && o.ouvert && o.dev) o.dev(jeuC(J.id).dev ? jeuC(J.id).dev() : save.devOk === true && save.dev === true);
    }
  } catch (_) {}
}
// V16.1 (demande de Frédéric) : le menu de la carte est le menu commun (CARTEMENU, commun/carte-menu.js) : trois lignes comme avant, chacune ouvre sa page :
// « Paramètres » (les réglages généraux, les mêmes dans tous les jeux : Son, Saut auto, Caméra ; en bas le numéro de version, et son secret),
// « Île » (« Lobby » avant la V17.4 ; ce qui ne regarde que l'île : Tout ranger, Village d'exemple), « Multi » (changer d'île, « Crew et îles », les joueurs sur l'île).
// Plus de « Mode dev » ni d'« Outils dev » ici : le bouton DEV sous la mini-carte ouvre les outils (l'établi de la Maison garde son interrupteur).
let lobOng = ''; // '' = l'accueil du menu (les lignes Paramètres, Lobby, Multi), sinon la page ouverte
function lobMapDraw() {
  const act = save.vil.filter(B => CAT[B.t].act).length,
    zone = VISIT.on
      ? [{ note: 'Tu visites une autre île : rien à régler ici.' }]
      : [
          {
            id: '!clear',
            nom: LB.arm === 'clear' ? 'Confirmer : tout ranger' : 'Tout ranger',
            val: save.vil.length + ' bât.',
            fait: () => lobSousChoix('!clear')
          },
          {
            id: '!demo',
            nom: LB.arm === 'demo' ? 'Confirmer : remplace tout' : 'Village d’exemple',
            fait: () => lobSousChoix('!demo')
          }
        ],
    moi = lobJoueurs();
  CARTEMENU.dessiner($('mapOpt'), {
    titre: 'Île céleste',
    sous:
      'Évolution ' +
      (save.evo || 1) +
      ' / 6 · ' +
      act +
      ' bâtiment' +
      (act > 1 ? 's' : '') +
      (typeof pgCoinsTexte === 'function' ? pgCoinsTexte() : ''), // (V21.9) « · 3 / 7 coins découverts » (lobby/planG-coins.js)
    actif: lobOng,
    onglets: [
      {
        id: 'param',
        nom: 'Paramètres',
        // (nouveau rendu, bloc B) « Qualité : haute / basse », juste sous « Musique », seulement là où le nouveau rendu tourne (lobby/rendu.js)
        lignes: lobAvecQualite(
          CARTEMENU.generaux({
            son: [() => save.snd !== false, () => sndToggle()],
            // (île vivante) la musique, séparée du son : non = plus de musique, les bruitages restent
            musique: [
              () => save.mus !== false,
              v => {
                if (v) delete save.mus;
                else save.mus = false;
                persist();
                MUSIQUE.set(v);
              }
            ],
            // (15/12) la barre de la musique, 0 à 100 : 0 = coupée (save.mus = false, comme « non »), sinon le volume (save.musV ; absent = 70)
            musVol: [
              () => (save.mus === false ? 0 : MUSIQUE.vol()),
              v => {
                if (v > 0) {
                  save.musV = v;
                  MUSIQUE.vol(v);
                }
                const on = v > 0;
                if (on !== (save.mus !== false)) {
                  if (on) delete save.mus;
                  else save.mus = false;
                  MUSIQUE.set(on);
                }
                persist();
              }
            ],
            sautAuto: [
              () => save.aj === true,
              v => {
                save.aj = v;
                persist();
              }
            ],
            camera: [
              () => CARTEMENU.camera(save.cam),
              v => {
                save.cam = v;
                persist();
              }
            ]
          })
        ).concat([
          // (pastilles) général au lobby, gardé (save.past : faux = non, absent = oui) ; non : ni pastille, ni bulle, ni annonce de pastille
          {
            id: 'past',
            nom: 'Pastilles',
            val: pastOn() ? 'oui' : 'non',
            fait: () => {
              if (pastOn()) save.past = false;
              else delete save.past;
              persist();
              pastMaj();
            }
          },
          // (absence, « Y aller ») le chemin vers un bâtiment ; gardé (save.ya : faux = non, absent = oui) ; non : plus de bouton, de chemin du Guide, de chemin ni de point doré
          {
            id: 'ya',
            nom: 'Y aller',
            val: yaOn() ? 'oui' : 'non',
            fait: () => {
              if (yaOn()) save.ya = false;
              else delete save.ya;
              persist();
              if (!yaOn()) {
                yAllerStop();
                yaCarteRaz();
              }
            }
          }
          // pas de note sous la ligne : la page Paramètres doit tenir sans défiler en 844 × 390 (règle du menu de la carte)
        ])
      },
      { id: 'zone', nom: 'Île', lignes: zone }, // V17.4 : « Île » (lexique : le mot « lobby » ne se lit plus nulle part)
      // (crew céleste) plus de page « Salon » ni de mot de salon : jouer ensemble, c'est être sur la même île ; « Changer d'île » ouvre le sélecteur (le mot de salon est dans les outils DEV)
      {
        id: 'multi',
        nom: 'Multi',
        pastille: pastLigne('crew', 'multi'),
        resume: netLine(),
        lignes: [
          {
            id: 'ile',
            nom: 'Changer d’île',
            val: crewActif() ? (CREW.on ? crewNomIle() : 'Mon île') : 'bientôt',
            fait: () => {
              $('mapV').hidden = true;
              selOuvrir({ enJeu: true });
              return false;
            }
          },
          {
            id: 'crew',
            nom: 'Crew et îles',
            pastille: pastLigne('crew', 'crew'),
            val: crewLine(),
            fait: () => {
              $('mapV').hidden = true;
              crewOpen();
              return false;
            }
          }
        ].concat(
          CARTEMENU.joueurs(
            moi.map(q => ({ nom: q.nom, couleur: q.couleur, moi: !!q.moi })),
            moi.length < 2 ? 'Personne d’autre sur l’île pour l’instant.' : ''
          )
        )
      }
    ].concat(qtOnglet()), // (le livre, lot 2) l'onglet « Quêtes » : le journal (lobby/quetes-journal.js) ; rien hors de l'île d'essai
    choisir: id => {
      lobOng = id;
      LB.arm = '';
      lobMapDraw();
    },
    fermer: () => {
      $('mapV').hidden = true;
      LB.arm = '';
    },
    apres: () => lobMapDraw(),
    version: { texte: 'V@VERSION@', secret: devSecret }
  });
}
function lobMapOpen(e) {
  if (e) e.preventDefault();
  if (lobOv()) return;
  lGuard = performance.now() + 450;
  $('lDevP').hidden = true;
  $('mapV').hidden = false;
  lobOng = ''; // la carte s'ouvre toujours sur l'accueil du menu
  yaCarteRaz(); // (Y aller) pas de bulle restée d'une ouverture d'avant
  lobMapDraw();
  lobBig();
  SND.play('tick');
}
