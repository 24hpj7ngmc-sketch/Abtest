// [interface/carte.js] La grande carte et les options de la partie (on y entre en touchant la mini-carte).
// ---------- grande carte et options de la partie (on y entre en touchant la mini-carte) ----------
const mapC = $('mapC'),
  mapG = mapC.getContext('2d'),
  ov = () => !$('tree').hidden || !$('mapV').hidden || !$('hireV').hidden || !$('arsV').hidden || !$('armV').hidden;
let optSig = '',
  ileOng = ''; // V3.12 : la page ouverte du menu commun ('' = l'accueil : les lignes Paramètres, Partie, Multi) ; la carte s'ouvre toujours sur l'accueil
function quitGame() {
  running = false;
  placing = false;
  tuto = null;
  tutoHTML();
  FK.on = false;
  versLobby({ ile: 'retour' });
}
// toucher la mini-carte : la grande carte et son menu, ouvert sur l'accueil
function optOuvre() {
  if (!running) return;
  placing = false;
  ileOng = '';
  $('mapV').hidden = false;
  drawOpt(true);
}
// V3.12 (lobby V16.1, demande de Frédéric) : le menu commun de la grande carte (CARTEMENU, interface/carte-menu.js, copie de l'original du lobby).
// « Paramètres » : les réglages généraux, les mêmes partout (Son, Saut auto, Caméra), gardés par le lobby (persist) ; en bas le numéro de version (secret du mode dev).
// « Partie » : ce qui ne regarde que L'Île des Cinq (défenses auto en mode normal). « Multi » : les joueurs de la partie (le multi se règle au lobby).
// « Quitter » (abandonner la partie, deux appuis) est à gauche de « Reprendre », en bas de l'accueil (sa demande du 1/12).
// Plus de ligne « Outils dev » : le bouton DEV sous la mini-carte les ouvre.
function drawOpt(force) {
  const nm = sim.mode === 'normal',
    na = sim.towers.filter(t => t.auto).length,
    J = ileOng === 'multi' ? joueursListe() : [],
    // ne redessiner que ce qui se voit : les défenses ne comptent que sur la page Partie (un menu refait sous le doigt peut perdre l'appui)
    sig = [
      ileOng,
      sim.mode,
      sim.wave,
      net.n,
      save.snd,
      save.aj,
      save.cam,
      ileOng === 'zone' ? EFX.pris : '',
      ileOng === 'zone' ? [sim.autoNew, na, sim.towers.length].join('/') : '',
      J.map(q => q.nom + q.couleur).join()
    ].join();
  if (sig === optSig && !force) return;
  optSig = sig;
  CARTEMENU.dessiner($('mapOpt'), {
    titre: 'L’Île des Cinq',
    sous:
      'Vague ' + sim.wave + '/' + sim.maxW + ' · ' + MODES[sim.mode] + (net.n > 1 ? ' · ' + net.n + ' joueurs' : ''),
    actif: ileOng,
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
              persist();
            }
          ],
          // (île vivante) la ligne n'existe que dans le lobby (c'est lui qui joue la musique)
          musique:
            parent !== window
              ? [
                  () => save.mus !== false,
                  v => {
                    save.mus = v;
                    persist();
                  }
                ]
              : null,
          sautAuto: [
            () => save.aj,
            v => {
              save.aj = v;
              persist();
            }
          ],
          camera: [
            () => save.cam,
            v => {
              save.cam = CARTEMENU.camera(v);
              persist();
            }
          ]
        })
      },
      {
        id: 'zone',
        nom: 'Partie',
        lignes: [
          nm && {
            id: 'an',
            nom: 'Nouvelles défenses auto',
            val: sim.autoNew ? 'oui' : 'non',
            fait: () => {
              send(['an']);
            }
          },
          nm && {
            texte: 'Défenses en auto : ' + na + ' sur ' + sim.towers.length,
            boutons: [
              {
                id: 'a1',
                nom: 'Tout en auto',
                fait: () => {
                  send(['aa', 1]);
                }
              },
              {
                id: 'a0',
                nom: 'Tout en manuel',
                fait: () => {
                  send(['aa', 0]);
                }
              }
            ]
          },
          !nm && { note: 'Rien à régler dans ce mode.' },
          { effets: EFX.page('vague ' + sim.wave) }
        ]
      },
      {
        id: 'multi',
        nom: 'Multi',
        resume: net.n > 1 ? net.n + ' joueurs' : 'seul',
        lignes: CARTEMENU.joueurs(
          J.map(q => ({ nom: q.nom, couleur: q.couleur, moi: !!q.moi })),
          (J.length < 2 ? 'Tu joues seul. ' : '') + 'Le multi se règle sur l’île.'
        )
      }
    ],
    choisir: id => {
      ileOng = id;
      drawOpt(true);
    },
    fermer: () => {
      $('mapV').hidden = true;
    },
    apres: () => drawOpt(true),
    // « Quitter » (deux appuis, le menu commun demande la confirmation) : abandonner la partie, retour sur l'île
    quitter: { fait: quitGame },
    // 5 touches rapides (4 s) sur le numéro de version : le lobby débloque (ou cache) le mode dev ; il répond par IleDesCinq.dev. Aucun message ici.
    version: {
      texte: 'V@VERSION@',
      secret: () => {
        if (parent !== window) versLobby({ ile: 'reglages', devBascule: true });
      }
    }
  });
}
function drawBig() {
  const b = $('mapBox'),
    s = Math.max(120, Math.min(b.clientWidth, b.clientHeight)) + 'px';
  if (mapC.style.width !== s) mapC.style.width = mapC.style.height = s;
  drawMini(mapG, 720, true);
  drawOpt();
}
// le lobby dit l'état du mode dev (après les 5 touches, d'ici ou de sa propre carte)
addEventListener('message', e => {
  const m = e.data;
  if (e.source !== parent || !m || typeof m !== 'object' || m.ile !== 'dev') return;
  save.dev = m.v === true;
  if (!save.dev) {
    FK.on = false;
    $('devP').hidden = true;
  }
  drawOpt(true);
});
$('mini').onpointerdown = () => optOuvre();
