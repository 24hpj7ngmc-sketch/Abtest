// carte.js — la mini-carte (en haut à gauche, redessinée 8 fois par seconde par la boucle) et la grande carte (mini-carte touchée)
// avec le menu commun de la carte (V7.0, CARTEMENU) : Paramètres (Son, Saut auto, Caméra), Partie (Règles), Multi ; « Quitter | Reprendre » en bas de l’accueil.
// Utilise des règles : PLAZA, PLAZAX, ROADS, roadOpen, BX, BZ, SLOTS, TT, turretReach, ZIPS, SHOPS ; de l'interface : GUIDEP, rulesOpen (regles.js) ;
// des sons : SND.
// Les tests appellent openMap.

// ---------------------------------------------------------------- mini-carte et grande carte (options)
const mg = $('mini').getContext('2d');
// dessine la ville vue de dessus dans un disque (repère de 208 × 208 mis à l'échelle de `taille` pixels), `rayon` mètres autour du centre :
// place, rues (fermées : croix rouge), immeuble, zombies (500 points au plus), tourelles (portées sur la grande carte),
// tyroliennes et boutiques (mode fuite), leurre, joueur (flèche) ; `full` : la grande carte
function drawMap(g, partie, taille, rayon, full) {
  g.setTransform(taille / 208, 0, 0, taille / 208, 0, 0);
  g.clearRect(0, 0, 208, 208);
  const echelle = 104 / rayon,
    X = x => 104 + x * echelle,
    Y = z => 104 + z * echelle;
  g.save();
  g.beginPath();
  g.arc(104, 104, 103, 0, 7);
  g.clip();
  g.fillStyle = 'rgba(40,42,46,.9)';
  g.fillRect(0, 0, 208, 208);
  // V6.0, « Ils s'échappent » : ni place, ni rue fermée, ni croix rouge : seulement la grande route nord-sud (52 m) et ses trottoirs, qui touchent l'immeuble
  const fuite = !!partie && partie.mode === 'out';
  g.fillStyle = '#55524c';
  if (fuite) g.fillRect(X(-BX - 6), Y(-95), (2 * BX + 12) * echelle, 190 * echelle);
  else g.fillRect(X(-PLAZAX), Y(-PLAZA), PLAZAX * 2 * echelle, PLAZA * 2 * echelle);
  for (let r = 0; r < ROADS.length; r++) {
    const route = ROADS[r],
      ouverte = roadOpen(r, partie ? partie.day : 1);
    if (fuite && !ouverte) continue;
    g.strokeStyle = ouverte ? '#8a857a' : '#3a3c40';
    g.lineWidth = route.w * echelle;
    g.beginPath();
    g.moveTo(X(route.a[0]), Y(route.a[1]));
    if (fuite) g.lineTo(X(0), Y(0));
    else g.lineTo(X(route.b[0]), Y(route.b[1]));
    g.stroke();
    if (!ouverte) {
      g.strokeStyle = '#c0392b';
      g.lineWidth = 2;
      const cx = X(route.b[0] - route.dx * 3),
        cy = Y(route.b[1] - route.dz * 3);
      g.beginPath();
      g.moveTo(cx - 4, cy - 4);
      g.lineTo(cx + 4, cy + 4);
      g.moveTo(cx + 4, cy - 4);
      g.lineTo(cx - 4, cy + 4);
      g.stroke();
    }
  }
  g.fillStyle = '#c9b48f';
  g.fillRect(X(-BX), Y(-BZ), BX * 2 * echelle, BZ * 2 * echelle);
  if (partie) {
    const Z = partie.z;
    g.fillStyle = '#ff4a3a';
    const pas = Math.max(1, Math.floor(partie.nAct / 500));
    for (let q = 0; q < partie.nAct; q += pas) {
      const i = partie.act[q];
      g.fillRect(X(Z.x[i]) - 1, Y(Z.z[i]) - 1, full ? 2.5 : 2, full ? 2.5 : 2);
    }
    if (full)
      for (const t of partie.tur) {
        const portee = turretReach(partie, SLOTS[t.slot], t.ty);
        if (!portee) continue;
        g.strokeStyle = TT[t.ty].c;
        g.fillStyle = TT[t.ty].c;
        g.globalAlpha = 0.07;
        g.beginPath();
        g.arc(X(t.x), Y(t.z), portee.r * echelle, 0, 7);
        g.fill();
        g.globalAlpha = 0.55;
        g.lineWidth = 0.8;
        g.beginPath();
        g.arc(X(t.x), Y(t.z), portee.r * echelle, 0, 7);
        g.stroke();
        // mortier : distance minimale en pointillés
        if (portee.rmin > 0) {
          g.setLineDash([2, 2]);
          g.beginPath();
          g.arc(X(t.x), Y(t.z), portee.rmin * echelle, 0, 7);
          g.stroke();
          g.setLineDash([]);
        }
        g.globalAlpha = 1;
      }
    for (const t of partie.tur) {
      g.fillStyle = TT[t.ty].c;
      g.beginPath();
      g.arc(X(t.x), Y(t.z), full ? 2.5 : 1.8, 0, 7);
      g.fill();
    }
    // tyroliennes : câble doré et passerelle
    if (partie.mode === 'out') {
      g.strokeStyle = 'rgba(255,207,90,.7)';
      g.lineWidth = 1;
      for (const tyro of ZIPS) {
        g.beginPath();
        g.moveTo(X(tyro.a[0]), Y(tyro.a[2]));
        g.lineTo(X(tyro.b[0]), Y(tyro.b[2]));
        g.stroke();
        const axeX = Math.abs(tyro.n[0]) > 0.5;
        g.fillStyle = '#d9b24a';
        g.fillRect(
          X(tyro.c[0] - (axeX ? 1.25 : tyro.hw)),
          Y(tyro.c[2] - (axeX ? tyro.hw : 1.25)),
          (axeX ? 2.5 : tyro.hw * 2) * echelle,
          (axeX ? tyro.hw * 2 : 2.5) * echelle
        );
      }
    }
    // boutiques : carré vert, plein sur l'étage du joueur
    if (partie.mode === 'out')
      for (const s of SHOPS) {
        const monEtage = Math.abs(partie.p.y - s.y) < 1.3;
        g.fillStyle = monEtage ? '#3dff8e' : 'rgba(61,255,142,.45)';
        g.fillRect(X(s.x) - (full ? 4 : 3), Y(s.z) - (full ? 4 : 3), full ? 8 : 6, full ? 8 : 6);
        if (full) {
          g.fillStyle = '#0f3a24';
          g.font = 'bold 8px sans-serif';
          g.textAlign = 'center';
          g.fillText('$', X(s.x), Y(s.z) + 3);
        }
      }
    // V4.2 : le Guide « Règles » (regles.js) : losange doré, comme dans L'Île des Cinq
    if (partie.mode === 'out') {
      const gx = X(GUIDEP.x),
        gy = Y(GUIDEP.z),
        t = full ? 5 : 4;
      g.fillStyle = '#ffcf5a';
      g.strokeStyle = '#10202a';
      g.lineWidth = 1.5;
      g.beginPath();
      g.moveTo(gx, gy - t);
      g.lineTo(gx + t, gy);
      g.lineTo(gx, gy + t);
      g.lineTo(gx - t, gy);
      g.closePath();
      g.fill();
      g.stroke();
    }
    if (partie.decoy) {
      g.fillStyle = '#ffd23a';
      g.beginPath();
      g.arc(X(partie.decoy.x), Y(partie.decoy.z), 3, 0, 7);
      g.fill();
    }
    // V6.4 : moi (grande flèche blanche) et les autres joueurs (rond à leur couleur, initiale, regard), puis les pings reçus : le module commun ATH
    const jp = multiCarte(partie);
    ATH.dessineJoueurs(g, jp.joueurs, (x, z) => ({ x: X(x), y: Y(z) }), jp.pings, { echelle: full ? 0.6 : 1 });
  }
  g.fillStyle = 'rgba(255,255,255,.75)';
  g.font = 'bold 11px sans-serif';
  g.textAlign = 'center';
  g.fillText('N', 104, 12);
  g.fillText('S', 104, 203);
  g.fillText('E', 200, 108);
  g.fillText('O', 8, 108);
  g.restore();
}
// (toucher la mini-carte ouvre la grande : sur.minicarte du modèle commun ATH, hud.js)
let dtOng = ''; // V7.0 : la page ouverte du menu commun ('' = l'accueil : les lignes Paramètres, Partie, Multi)
// la grande carte : la partie est en pause tant qu'elle est ouverte (voir ov) ; elle s'ouvre toujours sur l'accueil du menu
function openMap() {
  dtOng = '';
  $('mapV').hidden = false;
  mapDraw();
}
// V7.0 : un réglage général changé ici : gardé, et renvoyé au lobby qui le garde pour tous les jeux
function reglageGeneral() {
  store();
  versLobby({
    dt: 'reglages',
    son: save.snd !== false,
    musique: musiqueOn,
    sautAuto: sautAutoOn,
    camera: CARTEMENU.camera(save.sens)
  });
}
// dessine la grande carte et refait le menu commun de la carte (CARTEMENU, carte-menu.js, copie de l'original du lobby) :
// V7.0 (lobby V16.1, demande de Frédéric) : « Paramètres » = les réglages généraux, les mêmes partout (Son, Saut auto, Caméra), et en bas le numéro
// de version (5 touches rapides en 4 s : le lobby débloque ou cache le mode dev ; secret, aucun message) ; « Partie » = Règles (mode fuite) ; « Quitter » (abandonner) à gauche de « Reprendre » ;
// « Multi » = les joueurs de la partie (le multi se règle au lobby). Plus de ligne « Mode dev » : le bouton DEV sous la mini-carte ouvre les outils.
function mapDraw() {
  drawMap($('mapC').getContext('2d'), S, 720, 100, true);
  const col = multiCouleurs(),
    J = [{ nom: MULTI.moi.nom, couleur: col.moi, moi: true }].concat(
      joueursDistants().map(j => ({ nom: j.nom, couleur: col[j.id], info: HEROS[j.heros] ? HEROS[j.heros].n : '' }))
    );
  CARTEMENU.dessiner($('mapOpt'), {
    titre: 'Dernier Toit',
    sous: S ? (S.phase === 'rescue' ? 'L’hélico arrive' : 'Jour ' + S.day + (S.endless ? ' (sans fin)' : '/10')) : '',
    actif: dtOng,
    onglets: [
      {
        id: 'param',
        nom: 'Paramètres',
        lignes: CARTEMENU.generaux({
          son: [
            () => save.snd !== false,
            v => {
              save.snd = v;
              SND.set(v);
              reglageGeneral();
            }
          ],
          // (île vivante) la musique, séparée du son (jouée par le lobby : pas de ligne sur la page seule)
          musique: LOBBY
            ? [
                () => musiqueOn,
                v => {
                  musiqueOn = v;
                  reglageGeneral();
                }
              ]
            : null,
          sautAuto: [
            () => sautAutoOn,
            v => {
              sautAutoOn = v;
              save.aj = v;
              reglageGeneral();
            }
          ],
          camera: [
            () => save.sens,
            v => {
              save.sens = CARTEMENU.camera(v);
              reglageGeneral();
            }
          ]
        })
      },
      {
        id: 'zone',
        nom: 'Partie',
        lignes: [
          // V4.2 : la fiche des règles du Guide (regles.js) ; « Retour » y ramène ici
          S && S.mode === 'out'
            ? { id: 'regles', nom: 'Règles <small>(le Guide)</small>', fait: () => rulesOpen('carte') }
            : { note: 'Rien à régler dans ce mode.' }
        ].concat(S && S.mode === 'out' ? [{ effets: E.page('jour ' + S.day) }] : [])
      },
      {
        id: 'multi',
        nom: 'Multi',
        resume: J.length > 1 ? J.length + ' joueurs' : 'seul',
        lignes: CARTEMENU.joueurs(J, (J.length < 2 ? 'Tu joues seul. ' : '') + "Le multi se règle sur l'île.")
      }
    ],
    choisir: id => {
      dtOng = id;
      SND.play('click');
      mapDraw();
    },
    fermer: () => {
      $('mapV').hidden = true;
    },
    apres: () => {
      SND.play('click');
      mapDraw();
    },
    // « Quitter » à gauche de « Reprendre », en bas de l'accueil (sa demande du 1/12) ; deux appuis (le menu commun confirme) : abandonner la partie
    quitter: {
      fait: () => {
        $('mapV').hidden = true;
        S.phase = 'dead';
        S.p.dead = true;
        S.abandon = true;
        showEnd(false);
      }
    },
    version: {
      texte: document.title.replace(/^.*\. /, ''),
      // depuis le lobby : il bascule le mode dev et répond par { dt: 'dev' } ; page seule : le mode dev se bascule ici
      secret: () => {
        if (LOBBY && window.parent !== window) versLobby({ dt: 'dev' });
        else {
          save.dev = !save.dev;
          store();
          mapDraw();
        }
      }
    }
  });
}
// toucher la carte la referme
$('mapC').addEventListener('click', () => {
  $('mapV').hidden = true;
});
