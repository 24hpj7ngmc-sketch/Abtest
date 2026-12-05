// evenements.js — les événements de la partie (S.ev, remplis par les règles à chaque pas) → sons, messages, effets.
// Chaque événement passe d'abord à l'affichage (gfxEvent : éclairs, sang, explosions…), puis ici : son (SND.play, ou SND.at s'il est
// placé dans la ville), toast ou grand message, gains qui flottent, fin de partie. La liste est vidée après.
// Utilise des règles : ROADS, INV_DAY, H, ZT, VARD ; de l'affichage : gfxEvent ; des sons : SND.
// Les tests appellent events (après avoir fait avancer la partie à la main).

// ---------------------------------------------------------------- les événements du jeu → sons, messages, effets
// groanT : prochain grognement au hasard (boucle) ;
// escT / invT : derniers messages « s'échappe » / « envahissent » (pas plus d'un toutes les 2,5 à 4 s)
let groanT = 2,
  escT = 0,
  invT = 0;
// V4.2 : le voile du joueur tombé (mode fuite) : « Tu es tombé », le compte à rebours du relevé (S.p.down), ce que ça coûte
const chuteV = document.createElement('div');
chuteV.id = 'chuteV';
chuteV.hidden = true;
chuteV.innerHTML =
  '<b>Tu es tombé</b><span id="chuteT"></span><small>La horde file pendant ce temps. Rien n\'est perdu : tes pièces sont gardées.</small>';
document.body.appendChild(chuteV);
function chuteTick() {
  const d = S && running && S.p.down > 0 ? S.p.down : 0;
  if (!d) {
    if (!chuteV.hidden) chuteV.hidden = true;
    return;
  }
  chuteV.hidden = false;
  $('chuteT').textContent = 'De retour sur le toit dans ' + Math.ceil(d) + ' s';
}
// le son d'un sort suit l'élément choisi du héros (ev.ec) : un son par élément (sons/sound.js). Pour l'élément d'origine de l'événement (nat),
// son son habituel (def) ; sinon celui de l'élément choisi
const SON_SORT = { feu: 'fireball', eau: 'vague', bois: 'ronces', terre: 'rempart', elec: 'eclair', vent: 'rafale' };
const sonSort = (ev, nat, def) => (ev.ec && ev.ec !== nat && SON_SORT[ev.ec] ? SON_SORT[ev.ec] : def);
function events() {
  for (const ev of S.ev) {
    gfxEvent(ev, S);
    // k : la sorte d'événement
    const k = ev.k;
    if (k === 'orbePris' || k === 'chance') fxEvenement(ev); // effets-jeu.js
    if (k === 'shot') {
      if (!ev.extra) SND.play('shot', ev.w); // (une balle de Tir multiple n'a pas son propre son)
      // V4.9 : Sniper, tir chargé
      if (ev.charge) SND.play('percant');
      // (touche, V7.8) le retour de touche : le X du viseur et les chiffres, pour MES tirs seulement (chez un invité du multi, ce
      // sont ses propres tirs qui passent ici ; ceux des autres n'arrivent jamais dans S.ev)
      if (ev.hit) toucheAffiche(ev, !!ev.kill, !!ev.crit);
    } else if (k === 'tracer') SND.at('mg', ev.x0, ev.z0, 0, ev.y0);
    else if (k === 'boom') SND.at(ev.kind === 'A' || ev.kind === 'M' ? 'big' : 'boom', ev.x, ev.z, ev.r, ev.y);
    else if (k === 'mortar') SND.at('mortar', ev.x, ev.z);
    else if (k === 'pkill') {
      SND.play('coin');
      floater(ev.x, ev.y, ev.z, '+' + fmt(ev.c) + ' pièces');
    } else if (k === 'road') {
      SND.play('road');
      if (S.mode !== 'out')
        bigMsg('NOUVELLE ROUTE', (ROADS[ev.r].w > 6 ? "L'avenue " + ROADS[ev.r].n : 'La ' + ROADS[ev.r].n) + ' est ouverte', 'red');
    } else if (k === 'dawn') {
      jourJoue(ev.d); // Squelette : un jour compte pour moi si j'étais là à son début
      SND.play('siren');
      bigMsg(
        'JOUR ' + ev.d,
        S.mode === 'out'
          ? ev.d === INV_DAY
            ? 'Ils sortent… certains t’attaquent, d’autres montent dans les étages !'
            : ev.d === 1
              ? 'Ils sortent… et certains foncent sur toi !'
              : 'Ils sortent !'
          : dayLine(ev.d),
        'red',
        S.mode === 'out' && ev.d === INV_DAY ? 3500 : 2200
      );
    } else if (k === 'escape') {
      SND.play('esc');
      if (performance.now() - escT > 2500) {
        escT = performance.now();
        toast(
          S.mode === 'out'
            ? "Un zombie s'échappe par le bout " + ROADS[ev.r].n.toLowerCase() + " de l'avenue !"
            : "Un zombie s'échappe par " + (ROADS[ev.r].w > 8 ? "l'avenue " : 'la ') + ROADS[ev.r].n.toLowerCase() + ' !',
          1800
        );
      }
    } else if (k === 'boss') {
      SND.play('boss');
      toast(
        S.mode === 'out'
          ? "Un MASTODONTE sort de l'immeuble !"
          : 'Un MASTODONTE arrive par ' + (ROADS[ev.r].w > 8 ? "l'avenue " : 'la ') + ROADS[ev.r].n.toLowerCase() + ' !',
        3000
      );
    } else if (k === 'bossdead') bigMsg('MASTODONTE ABATTU', '', 'gold', 1600);
    else if (k === 'clear') {
      SND.play('clear');
      bigMsg('JOUR ' + ev.d + ' TENU', '+' + fmt(ev.bonus) + ' pièces de prime', 'gold', 3000);
      store();
    } else if (k === 'prep') {
      // V5.9 : le jour où reprendre si la partie s'arrête (menu.js)
      noteReprise();
      prepUI();
      if (S.day === 2 && save.runs <= 2)
        toast(
          S.mode === 'out'
            ? 'Pour dépenser tes pièces : va à une boutique, sur le toit ou au rez-de-chaussée'
            : "Entre deux jours : dépense tes pièces dans l'arbre de l'immeuble (en haut à droite)",
          4200
        );
    } else if (k === 'heli') {
      bigMsg('JOUR 10 TENU', "L'hélicoptère arrive !", 'gold', 3500);
    } else if (k === 'won') {
      // victoire : le niveau de campagne choisi est marqué fini (mode fuite, hors partie sans fin)
      SND.play('win');
      // V5.9 : niveau fini, la prochaine partie de ce rang repart du jour 1
      finReprise();
      if (S.mode === 'out' && !S.endless) {
        const niveau = campOf();
        save.camp[niveau.el] = Math.max(save.camp[niveau.el] || 0, niveau.l);
      }
      store();
      setTimeout(() => showEnd(true), 900);
    } else if (k === 'tombe') {
      SND.play('hurt');
      chuteTick();
    } else if (k === 'releve') {
      SND.play('click');
      bigMsg('DE RETOUR', 'La partie continue', 'gold', 1400);
      chuteTick();
    } else if (k === 'dead') {
      SND.play('dead');
      store();
      setTimeout(() => showEnd(false), 1400);
    } else if (k === 'over') {
      if (Math.random() < 0.3) SND.at('groan', ev.x, ev.z, 0, H);
    } else if (k === 'win') {
      SND.at('groan', ev.x, ev.z, 0, ev.y);
      if (performance.now() - escT > 3000) {
        escT = performance.now();
        toast('Ils entrent par les fenêtres !', 1800);
      }
    } else if (k === 'inv') {
      if (performance.now() - invT > 4000) {
        invT = performance.now();
        ath.alerte('Ils envahissent le ' + (ev.lv === 1 ? '1er' : ev.lv + 'e') + ' étage !', { niveau: 'rouge', cle: 'inv', duree: 2.5 });
        SND.play('boss');
      }
    }
    // cloisons, masse, planches
    else if (k === 'wallhit') SND.at('wallhit', ev.x, ev.z, 0, ev.y);
    else if (k === 'wallbreak') SND.at('wallbreak', ev.x, ev.z, 0, ev.y);
    else if (k === 'swing') SND.play('swing');
    else if (k === 'masse') {
      if (ev.n || ev.wall) SND.at('masse', ev.x, ev.z, ev.wall ? 2 : 1, ev.y);
      // la masse : un X et un chiffre par zombie touché, jamais de tête
      if (ev.n && ev.tch)
        toucheAffiche(
          ev,
          ev.tch.some(e => e.k),
          false
        );
    } else if (k === 'plank') {
      SND.at('plank', ev.x, ev.z, 0, ev.y);
      if (ev.pay > 0) {
        SND.play('coin');
        floater(ev.x, ev.y + 0.5, ev.z, '+' + fmt(ev.pay) + ' pièces');
      }
    } else if (k === 'sprint') {
      SND.play('dash');
    } else if (k === 'tear') {
      SND.at('tear', ev.x, ev.z, 0, ev.y);
      if (!S.toldTear) {
        S.toldTear = 1;
        escT = performance.now() + 1500;
        toast('Ils arrachent tes planches !', 3200);
      }
    }
    // ('decoy', 'mlaunch' et les autres : rien de plus que l'affichage)
    // variantes de zombies (la première de chaque sorte, dans la partie)
    else if (k === 'variant') {
      SND.play('boss');
      toast(ZT[ev.ty].n.toUpperCase() + ' : ' + VARD[ev.ty], 3600);
    } else if (k === 'hurle') SND.at('hurle', ev.x, ev.z, 0, ev.y);
    // V4.7 : la tyrolienne se débloque (l'escalade est offerte)
    else if (k === 'tyro_lock') {
      if (!S.toldClimb) {
        S.toldClimb = 1;
        toast('Tyrolienne : à débloquer à la Boutique (branche Survie)', 3200);
      }
    } else if (k === 'climb') SND.play('swing');
    else if (k === 'zip') SND.play('dash');
    else if (k === 'grappin')
      SND.play('dash'); // V4.7 : le crochet part (la traction fait le bruit de l'escalade)
    // héros
    else if (k === 'refus') {
      SND.play('no');
      toast(ev.why, 1600);
    } else if (k === 'brasier0') SND.play(sonSort(ev, 'feu', 'fireball'));
    else if (k === 'meteor') SND.at(sonSort(ev, 'feu', 'meteor'), ev.x, ev.z, 0, 25);
    else if (k === 'maree') SND.at(sonSort(ev, 'eau', 'vague'), ev.x, ev.z, 0, ev.y);
    else if (k === 'ronces') SND.at(sonSort(ev, 'bois', 'ronces'), ev.x, ev.z, 0, ev.y);
    else if (k === 'fleche') SND.at(sonSort(ev, 'bois', 'fleche'), ev.x0, ev.z0, 0, ev.y0);
    else if (k === 'rempart') SND.at(sonSort(ev, 'terre', 'rempart'), ev.x, ev.z, 0, 0);
    else if (k === 'rempart_fin') SND.at(sonSort(ev, 'terre', ev.broke ? 'eboul' : 'enfonce'), ev.x, ev.z, 0, 0);
    else if (k === 'zap') {
      if (ev.small) SND.at('zap', ev.x1, ev.z1, 0, ev.y1);
      else SND.at(sonSort(ev, 'elec', 'tonnerre'), ev.x1, ev.z1, 0, ev.y1);
    } else if (k === 'eclair') SND.play(sonSort(ev, 'elec', 'eclair'));
    // V4.9 : les voies
    else if (k === 'acheve') SND.at('zap', ev.x, ev.z, 0, ev.y);
    else if (k === 'relance') toast('Fulgurance relancé !', 1200);
    else if (k === 'bouclier') SND.play('vague');
    else if (k === 'plonge') SND.play('dash');
    else if (k === 'onde_roc') SND.at(sonSort(ev, 'terre', 'eboul'), ev.x, ev.z, 0, 0);
    // V4.8 : Zéphyr
    else if (k === 'rafale') SND.play(sonSort(ev, 'vent', 'rafale'));
    else if (k === 'percant') SND.play(sonSort(ev, 'vent', 'percant'));
    else if (k === 'hult') SND.play('ult', ev.ec && ev.ec !== 'neutre' ? ev.ec : ev.h);
  }
  chuteTick();
  S.ev.length = 0;
}
// (touche, V7.8) le retour quand je touche un zombie : le X autour du viseur (une fois par tir, rouge s'il en tue un) et, au-dessus
// de chaque zombie touché (ev.tch : un coup par zombie, les plombs de la pompe déjà additionnés par les règles), son chiffre de dégâts. Blanc : coup
// normal ; orange : au moins la moitié des dégâts viennent de la tête ; « ! » : critique au hasard. (« fort », jaune : l'élément qui bat celui de
// l'ennemi, n'existe pas ici : les zombies n'ont pas d'élément.) Les points sont projetés par la caméra du jeu dans le repère de ath.taille().
let toucheTaille = { t: -1e9, T: null };
function toucheAffiche(ev, tue, crit) {
  const L = ev.tch || [];
  let tete = false;
  for (const e of L) if (e.h > 0 && e.h * 2 >= e.d) tete = true;
  ath.touche({ tue, tete, crit, fort: false });
  if (!L.length) return;
  // la taille de l'écran du module : relue deux fois par seconde au plus (offsetWidth force un calcul de la page à chaque tir)
  const now = performance.now();
  if (now - toucheTaille.t > 500) toucheTaille = { t: now, T: ath.taille() };
  const T = toucheTaille.T;
  for (const e of L) {
    const q = multiProj(e.x, e.y, e.z, T.w, T.h);
    if (q.derriere) continue;
    ath.degats(q.sx, q.sy, e.d, { cle: 'z' + e.i, sorte: e.h > 0 && e.h * 2 >= e.d ? 'tete' : 'normal', crit: e.c });
  }
}
