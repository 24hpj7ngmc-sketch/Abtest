// [lobby/gardien.js] (lot C, V22.25) Le chapitre 5 « Le gardien des nuages » : armer le grand bateau (au quai), la grande expédition, le combat dans le lobby, ouvrir le Colisée.
// LE COMBAT : le gardien (MODELS['lc.gardien'], lobby/gardien-modeles.js) se dresse au-delà du bord de l'île, du côté du Colisée ; on se bat depuis le belvédère avec l'arme
// du lobby (lobby/combat.js : ses boules de touche passent par drgHurt, comme le dragon du ciel, et les tirs portent 3 fois plus loin). Trois phases (les nuages, l'orage,
// le masque fendu) ; ses attaques s'esquivent (boules de nuage lancées, éclairs annoncés par un cercle, le poing d'orage) ; ma vie de combat (100) ; à terre, il reprend
// des forces. Les compagnons qui m'accompagnent tirent aussi. Sa vie : LC_T.secondes de mes dégâts par seconde, plus avec chaque joueur. Après le chapitre : au Colisée,
// un combat par semaine, plus dur chaque fois. L'état gardé : save.qt.lc (dans la clé du lot 2) : { w: la semaine du dernier combat du Colisée, n: combats gagnés }.
const LC = { on: false, g: null, cib: [], att: [], hud: null };
const lcOn = () => typeof qtOn === 'function' && qtOn() && vieOpts().lc !== 0; // (V26.4) aussi sur une île sans Colisée : le combat est au bord de l'île
function lcS() {
  const s = qtS();
  if (!s.lc || typeof s.lc !== 'object' || Array.isArray(s.lc)) s.lc = {};
  if (!Number.isFinite(s.lc.n)) s.lc.n = 0;
  return s.lc;
}
// ---- où : le gardien au-delà du bord, du côté du Colisée ; le belvédère, au bord, en face de lui
function lcAngle() {
  const S = typeof l3Site === 'function' ? l3Site('colisee') : null;
  return S ? Math.atan2(S.x, S.z) : Math.PI;
}
function lcLieu(k) {
  if (k === 'quai' && !(typeof l5Quai === 'function' && l5Quai())) k = 'belvedere'; // pas encore de quai : au bord, du côté du Colisée
  if (k === 'quai') {
    const q = l5Quai(),
      a = Math.atan2(q.x, q.z),
      r = Math.hypot(q.x, q.z) - 9;
    return { x: Math.sin(a) * r, z: Math.cos(a) * r };
  }
  if (k === 'belvedere') {
    const a = lcAngle(),
      r = RI - LC_T.belvedere;
    for (const da of [0, 0.05, -0.05, 0.1, -0.1, 0.16, -0.16])
      for (const dr of [0, 6, 12]) {
        const x = Math.sin(a + da) * (r - dr),
          z = Math.cos(a + da) * (r - dr);
        if (typeof qtLibre !== 'function' || qtLibre(x, z, 4)) return { x, z };
      }
    return { x: Math.sin(a) * r, z: Math.cos(a) * r };
  }
  return null;
}
// le lieu de l'étape en cours du chapitre 5 (lobby/quetes-monde.js : qtChapLieuK)
function lcLieuK() {
  const C = typeof qtChapPorteur === 'function' ? qtChapPorteur() : null,
    E = C && C.ch === 5 ? qtEtape(C) : null;
  if (!E) return 'colisee';
  return E.t === 'contribuer' || E.t === 'expedition' ? 'quai' : E.t === 'boss' ? 'belvedere' : 'colisee';
}
const lcPos = () => {
  const a = lcAngle(),
    r = RI + LC_T.loin;
  const B = lcLieu('belvedere');
  return { x: Math.sin(a) * r, z: Math.cos(a) * r, y: hAt(B.x, B.z) + LC_T.y, ry: a + Math.PI };
};
// ---- mes dégâts par seconde avec l'arme en main (les chiffres de lobby/combat.js : cbFire1)
function lcDps() {
  try {
    const m = cbMods(),
      w = typeof curW !== 'undefined' ? curW : null,
      el = w && typeof wEl === 'function' ? wEl(w) : 'neutre',
      he = typeof elH === 'function' ? elH(tHero) : '',
      dmg = BAL.gun * (1 + (m.hDmg || 0)) * (el === he && el !== 'neutre' ? 1 + BAL.predi : 1),
      cd = Math.max(0.05, 0.26 * (1 - (m.hCd || 0))),
      np = m.hPel > 0 ? Math.round(m.hPel) : 1;
    return Math.max(10, (dmg * np) / cd);
  } catch (_) {
    return 60;
  }
}
const lcJoueurs = () =>
  1 +
  Math.max(
    typeof LN === 'object' && LN && LN.av ? Object.values(LN.av).filter(o => o && o.g).length : 0,
    typeof lcCrewJoueurs === 'function' ? lcCrewJoueurs() : 0
  ); // (lot D) ceux du crew dans le combat
// ---------------------------------------------------------------------------------------------------------------------------------------------
// LE COMBAT
// ---------------------------------------------------------------------------------------------------------------------------------------------
function lcPourquoi(mode) {
  if (!lcOn()) return 'Pas ici';
  if (LC.on) return 'Le combat est en cours';
  if (mode === 'colisee') {
    if (!(l3Etat('colisee') === 'bati')) return 'Le Colisée n’est pas bâti';
    if (!qtS().ch.fini[5]) return 'Après le chapitre 5';
    if (lcS().w === (typeof l6Sem === 'function' ? l6Sem() : 0)) return 'Un combat par semaine : reviens lundi';
    return '';
  }
  const C = qtChapPorteur(),
    E = C && C.ch === 5 && qtEtape(C);
  if (!E || E.t !== 'boss') return 'Le chapitre 5 n’en est pas là';
  return '';
}
function lcDebut(mode) {
  mode = mode || 'histoire';
  if (lcPourquoi(mode)) return false;
  const n = lcJoueurs(),
    dur = mode === 'colisee' ? Math.pow(LC_T.semaine.k, lcS().n + 1) : 1,
    max = Math.round(lcDps() * LC_T.secondes * (1 + LC_T.parJoueur * (n - 1)) * dur),
    P = lcPos();
  Object.assign(LC, {
    on: true,
    mode,
    n,
    max,
    vie: max,
    phase: 0,
    moi: 100,
    ko: 0,
    debout: 0,
    t0: performance.now(),
    prochain: 3,
    compT: 0,
    att: [],
    fin: 0,
    P
  });
  // au belvédère, face à lui
  const B = lcLieu('belvedere');
  LB.x = B.x;
  LB.z = B.z;
  LB.y = hAt(B.x, B.z);
  LB.yaw = Math.atan2(B.x - P.x, B.z - P.z);
  LB.pitch = 0.18;
  lcHud();
  if (typeof ath === 'object' && ath.alerte) ath.alerte('☁ ' + LC_TXT.debut, { duree: 5, cle: 'lc' });
  SND.play('boom', 0.8);
  if (typeof lcCrewDebut === 'function') lcCrewDebut(); // (lot D) le combat à plusieurs
  return true;
}
function lcFin(gagne, raison) {
  if (!LC.on) return;
  LC.on = false;
  for (const A of LC.att) if (A.m && A.m.parent) A.m.parent.remove(A.m);
  LC.att = [];
  if (LC.hud) LC.hud.remove();
  LC.hud = null;
  if (gagne) {
    LC.part = { t: performance.now() }; // il s'enfonce dans les nuages (lcImage)
    if (LC.mode === 'colisee') {
      const s = lcS(),
        c = LC_T.semaine.cadeau,
        k = 1 + 0.25 * s.n;
      s.w = typeof l6Sem === 'function' ? l6Sem() : 0;
      s.n++;
      const or = Math.round((c.or * k) / 5) * 5,
        ecl = Math.round(c.ecl * k);
      save.gold += or;
      save.sh[tHero] += ecl;
      matGagner({ az: Math.round(c.az * k), mb: Math.round(c.mb * k) });
      if (typeof gainsVol === 'function') gainsVol({ or, ecl });
      qtAnnonce(
        'Colisée · le gardien des nuages (combat ' + s.n + ') vaincu · +' + or + ' or, +' + ecl + ' éclats',
        'rec'
      );
    } else {
      qtAnnonce(LC_TXT.gagne, 'rec');
      const C = qtChapPorteur(),
        E = C && C.ch === 5 && qtEtape(C);
      if (E && E.t === 'boss') {
        qtChapAide(5);
        if (!(typeof l7Pote === 'function' && l7Pote() && l7On())) qtAvance(C); // (lot D) chez un pote : lcCrewFin l'envoie au chef
      }
    }
    SND.play('win');
  } else {
    qtAnnonce(raison || LC_TXT.fuite);
    if (LC.g) LC.g.visible = false;
  }
  if (typeof lcCrewFin === 'function') lcCrewFin(gagne); // (lot D)
  persist();
  if (typeof lobSync === 'function') lobSync();
}
// ---- ses boules de touche (lobby/combat.js : avec le dragon du ciel) : la tête, le torse, les deux poings
function lcCibles() {
  if (!LC.on || !LC.g) return [];
  return LC.cib;
}
function lcCiblesMaj() {
  const P = LC.P,
    c = Math.cos(P.ry),
    s = Math.sin(P.ry),
    T = LC_T.taille,
    W = (lx, y, lz) => [P.x + (lx * c + lz * s) * T, P.y + y * T, P.z + (-lx * s + lz * c) * T],
    L = [
      ['t', 0, 31, 2, 6, 1],
      ['c', 0, 12, 0, 10, 0],
      ['d', 18.5, 1, 10, 4.5, 0],
      ['g', -18.5, 1, 9.5, 4, 0]
    ];
  LC.cib = L.map(q => {
    const w = W(q[1], q[2] - q[4], q[3]);
    return {
      k: 'dra',
      ref: LC,
      id: 'lc' + q[0],
      x: w[0],
      y: w[1],
      z: w[2],
      r: q[4] * T,
      h: q[4] * 2 * T,
      tete: q[5],
      portee: LC_T.portee
    };
  });
}
LC.gardien = 1;
// un coup reçu (lobby/dragon.js : drgHurt passe la main)
function lcHurt(g, dmg, el, o) {
  if (!LC.on || LC.ko > 0) return;
  const k = LC.phase === 2 && g.tete ? LC_T.masque : 1,
    p = drgImpact(g);
  LC.vie = Math.max(0, LC.vie - dmg * k);
  cbBurst(p[0], p[1], p[2], el, o && o.crit ? 14 : 9, 2.2);
  LC.fr = performance.now();
  if (typeof lcCrewCoup === 'function') lcCrewCoup(dmg * k); // (lot D)
  lcPhase();
}
function lcPhase() {
  const f = LC.vie / LC.max;
  if (LC.vie <= 0) return lcFin(true);
  const ph = f <= LC_T.phases[2] ? 2 : f <= LC_T.phases[1] ? 1 : 0;
  if (ph > LC.phase) {
    LC.phase = ph;
    if (typeof ath === 'object' && ath.alerte)
      ath.alerte(ph === 1 ? '⚡ ' + LC_TXT.phase2 : '💥 ' + LC_TXT.phase3, { duree: 4, cle: 'lc' });
    SND.play('boom', 0.9);
    LC.gSig = ''; // le masque se fend : le modèle change
  }
}
// ---- ses attaques
function lcAttaque() {
  const ph = LC.phase,
    sorte = ph === 0 ? 'nuage' : [ph === 2 ? 'nuage' : 'eclair', 'eclair', 'poing'][Math.floor(Math.random() * 3)],
    me = [LB.x, LB.y, LB.z],
    now = performance.now();
  if (sorte === 'nuage') {
    // une boule de nuage lancée de sa main gauche vers là où je suis
    const P = LC.P,
      m = new THREE.Mesh(new THREE.SphereGeometry(1.6, 10, 8), new THREE.MeshLambertMaterial({ color: 0xf4f6fa }));
    const c = Math.cos(P.ry),
      s = Math.sin(P.ry),
      T = LC_T.taille,
      d = [P.x + (-18.5 * c + 9.5 * s) * T, P.y + 3 * T, P.z + (18.5 * s + 9.5 * c) * T];
    m.position.set(d[0], d[1], d[2]);
    LM.root.add(m);
    const Tn = LC_T.nuage;
    LC.att.push({
      k: 'nuage',
      m,
      de: d,
      a: [me[0], me[1] + 1, me[2]],
      t0: now,
      dur: Tn.vol * (ph === 2 ? 0.8 : 1) * 1000
    });
  } else if (sorte === 'eclair') {
    const T = LC_T.eclair;
    for (let i = 0; i < T.n; i++) {
      const a = Math.random() * 6.28,
        r = i ? 3 + Math.random() * 5 : 0,
        x = me[0] + Math.sin(a) * r,
        z = me[2] + Math.cos(a) * r,
        y = hAt(x, z) + 0.15;
      cbRing(x, y, z, T.r, 'elec', T.avant + 0.2, 0.25);
      LC.att.push({ k: 'eclair', x, y, z, t0: now + i * 180, dur: T.avant * 1000 });
    }
  } else {
    const T = LC_T.poing,
      y = hAt(me[0], me[2]) + 0.15;
    cbRing(me[0], y, me[2], T.r, 'elec', T.avant + 0.3, 0.5);
    LC.att.push({ k: 'poing', x: me[0], y, z: me[2], t0: now, dur: T.avant * 1000 });
  }
}
function lcTouche(deg) {
  if (LC.ko > 0) return;
  LC.moi = Math.max(0, LC.moi - deg);
  cbRecu(deg, 'elec', 0, 0, false);
  if (LC.moi <= 0) {
    LC.ko = LC_T.ko.debout;
    LC.ko0 = LC.ko;
    LC.vie = Math.min(LC.max, LC.vie + LC.max * LC_T.ko.soin);
    LC.nko = (LC.nko || 0) + 1;
    if (typeof ath === 'object' && ath.alerte) ath.alerte(LC_TXT.ko, { duree: 3, cle: 'lc' });
  }
}
function lcAttTic(now) {
  for (let i = LC.att.length - 1; i >= 0; i--) {
    const A = LC.att[i],
      a = (now - A.t0) / A.dur;
    if (a < 0) continue;
    if (A.k === 'nuage') {
      const q = Math.min(1, a);
      A.m.position.set(
        A.de[0] + (A.a[0] - A.de[0]) * q,
        A.de[1] + (A.a[1] - A.de[1]) * q + Math.sin(q * Math.PI) * 8,
        A.de[2] + (A.a[2] - A.de[2]) * q
      );
      if (a >= 1) {
        if (Math.hypot(LB.x - A.a[0], LB.z - A.a[2]) < LC_T.nuage.r) lcTouche(LC_T.nuage.deg);
        cbSmoke(A.a[0], A.a[1], A.a[2], 6);
        A.m.parent && A.m.parent.remove(A.m);
        LC.att.splice(i, 1);
      }
    } else if (a >= 1) {
      const T = A.k === 'eclair' ? LC_T.eclair : LC_T.poing;
      cbBeam(A.x, A.y + 60, A.z, A.x, A.y, A.z, 'elec', A.k === 'poing' ? 2.2 : 0.7, 0.35);
      cbBurst(A.x, A.y + 0.5, A.z, 'elec', A.k === 'poing' ? 16 : 8, A.k === 'poing' ? 2.5 : 1.4);
      if (A.k === 'poing') SND.play('boom', 0.7);
      if (Math.hypot(LB.x - A.x, LB.z - A.z) < T.r) lcTouche(T.deg);
      LC.att.splice(i, 1);
    }
  }
}
// ---- les compagnons tirent aussi
function lcCompTic(dt) {
  LC.compT += dt;
  if (LC.compT < LC_T.comp.tous) return;
  LC.compT = 0;
  const eq = typeof l4Equipe === 'function' ? l4Equipe() : [];
  for (const e of eq) {
    const A = typeof PM === 'object' && PM.act ? PM.act[e] : null,
      x = A ? A.x : LB.x,
      z = A ? A.z : LB.z,
      y = (A ? A.y : LB.y) + 1.4,
      g = LC.cib[Math.random() < 0.5 ? 0 : 1],
      dmg = lcDps() * LC_T.comp.tous * LC_T.comp.part * (0.5 + l4C(e).a / 6);
    if (!g) continue;
    cbBeam(x, y, z, g.x, g.y + g.r, g.z, e === 'bois' ? 'bois' : e, 0.35, 0.25);
    LC.vie = Math.max(0, LC.vie - dmg);
    LC.comp = (LC.comp || 0) + dmg;
  }
  lcPhase();
}
// ---------------------------------------------------------------------------------------------------------------------------------------------
// à chaque image (lobby/bientot-monde.js : l3Image) : le modèle, ses attaques, la barre
// ---------------------------------------------------------------------------------------------------------------------------------------------
function lcImage(dt, t) {
  const R = typeof LM === 'object' ? LM.root : null;
  if (!R) return;
  const vu = LC.on || (LC.part && performance.now() - LC.part.t < 6000);
  if (!vu) {
    if (LC.g) LC.g.visible = false;
    return;
  }
  const sig = LC.phase === 2 ? 'f' : 'n';
  if (!LC.g || LC.gSig !== sig) {
    if (LC.g && LC.g.parent) LC.g.parent.remove(LC.g);
    LC.g = mdlOf('lc.gardien', { fendu: sig === 'f' }, 'lc-gardien-' + sig, { cast: false });
    LC.g.scale.setScalar(LC_T.taille);
    LC.gSig = sig;
    R.add(LC.g);
  }
  const P = LC.P || lcPos(),
    fr = LC.fr && performance.now() - LC.fr < 120 ? 0.25 : 0;
  let y = P.y + Math.sin(t * 0.5) * 1.2 * LC_T.taille;
  if (!LC.on && LC.part) y -= ((performance.now() - LC.part.t) / 6000) * 60 * LC_T.taille; // vaincu : il s'enfonce dans la mer de nuages
  LC.g.visible = true;
  LC.g.position.set(P.x + fr * Math.sin(t * 60), y, P.z);
  LC.g.rotation.y = P.ry;
  K.pose(LC.g, t, 0, 1);
  if (!LC.on) return;
  LC.P.y = P.y;
  lcCiblesMaj();
  const now = performance.now();
  // à terre : je me relève
  if (LC.ko > 0) {
    LC.ko -= dt;
    if (LC.ko <= 0) LC.moi = 100;
  } else {
    LC.prochain -= dt;
    if (LC.prochain <= 0) {
      LC.prochain = LC_T.entre[LC.phase] * (0.8 + Math.random() * 0.4);
      lcAttaque();
    }
  }
  lcAttTic(now);
  lcCompTic(dt);
  // trop loin du belvédère : le combat s'arrête
  const B = lcLieu('belvedere');
  if (Math.hypot(LB.x - B.x, LB.z - B.z) > 90) lcFin(false);
  lcHudMaj();
}
// ---- la barre : son nom, la phase, sa vie ; ma vie ; « Fuir »
function lcHud() {
  if (LC.hud) LC.hud.remove();
  const d = document.createElement('div');
  d.id = 'lcHud';
  d.style.cssText =
    'position:fixed;left:50%;top:40px;transform:translateX(-50%);width:min(440px,60vw);z-index:40;pointer-events:none;font:700 13px var(--display,system-ui);color:#f3e6c8;text-align:center;text-shadow:0 1px 2px #000';
  d.innerHTML =
    '<div id="lcNom"></div><div style="height:12px;border-radius:6px;background:rgba(20,24,36,.7);border:1px solid rgba(243,230,200,.5);overflow:hidden;margin-top:3px"><i id="lcVie" style="display:block;height:100%;background:linear-gradient(90deg,#e8b83a,#f5d36a)"></i></div>' +
    '<div style="display:flex;align-items:center;gap:6px;margin-top:5px;justify-content:center"><span>Toi</span><div style="width:120px;height:8px;border-radius:4px;background:rgba(20,24,36,.7);overflow:hidden"><i id="lcMoi" style="display:block;height:100%;background:#6fd08a"></i></div>' +
    '<button id="lcFuir" type="button" style="pointer-events:auto;margin-left:8px;padding:3px 10px;border-radius:8px;border:1px solid rgba(243,230,200,.5);background:rgba(20,24,36,.7);color:#f3e6c8;font:700 12px var(--display,system-ui)">Fuir</button></div>';
  document.body.appendChild(d);
  d.querySelector('#lcFuir').onclick = () => lcFin(false);
  LC.hud = d;
  lcHudMaj();
}
function lcHudMaj() {
  const d = LC.hud;
  if (!d) return;
  d.querySelector('#lcNom').textContent =
    LC_TXT.nom +
    ' · ' +
    LC_TXT.phases[LC.phase] +
    (LC.n > 1 ? ' · ' + LC.n + ' joueurs' : '') +
    (LC.mode === 'colisee' ? ' · Colisée, combat ' + (lcS().n + 1) : '');
  d.querySelector('#lcVie').style.width = Math.max(0, (100 * LC.vie) / LC.max).toFixed(1) + '%';
  const m = d.querySelector('#lcMoi');
  m.style.width = (LC.ko > 0 ? 0 : LC.moi) + '%';
  m.style.background = LC.moi < 35 ? '#e8604a' : '#6fd08a';
}
// ---------------------------------------------------------------------------------------------------------------------------------------------
// le chapitre : la grande expédition, la fin (le Colisée s'ouvre, le masque y est en trophée, le très gros cadeau), le bouton sur l'île, le panneau du Colisée
// ---------------------------------------------------------------------------------------------------------------------------------------------
// (lobby/quetes-suite.js : qsExpe) une expédition longue (4 h ou plus) est la grande expédition
function lcExpe(x) {
  const C = qtChapPorteur(),
    E = C && C.ch === 5 && qtEtape(C);
  if (!E || E.t !== 'expedition' || x.d === 'court') return false;
  qtChapAide(3);
  if (typeof l7Geste === 'function' && l7Geste('expe')) return true; // (lot D) chez un pote : le chef avance l'étape
  qtAnnonce(
    'Chapitre 5 · la grande expédition est rentrée : le gardien des nuages vous attend au bord de l’île',
    'rec'
  );
  qtAvance(C);
  return true;
}
// (lobby/quetes-suite.js : qsChapFin) la fin du chapitre 5 : les portes du Colisée s'ouvrent (il est bâti, niveau 1), le très gros cadeau
function lcChapFin() {
  if (typeof l6DevBatir === 'function') l6DevBatir('colisee', 1);
  const c = LC_T.cadeau;
  save.sh[tHero] += c.ecl;
  if (qtSans()) return 'le gardien des nuages est vaincu · +' + c.ecl + ' éclats';
  return ' · le Colisée des boss s’ouvre, le masque du gardien y trône · +' + c.ecl + ' éclats';
}
// le bouton « Affronter » au belvédère (lobby/quetes-monde.js : qtVoir, qtEtiquette, qtAct)
function lcVoir(see) {
  if (!lcOn() || LC.on || lcPourquoi('histoire')) return;
  const B = lcLieu('belvedere');
  see({ k: 'qt', q: 'qslc', id: 'qslc' }, B.x, B.z, 6);
}
const lcEtiquette = () => ['Affronter', LC_TXT.nom + ' · chapitre 5'];
const lcAct = () => lcDebut('histoire');
// le panneau du Colisée (lobby/batis-panneaux.js)
function lcColiseeTexte() {
  if (!qtS().ch.fini[5]) return 'le chapitre 5 de l’histoire s’y joue';
  const why = lcPourquoi('colisee');
  return (
    why ||
    'combat ' +
      (lcS().n + 1) +
      ' de la semaine : il est plus fort chaque fois (×' +
      Math.pow(LC_T.semaine.k, lcS().n + 1).toFixed(1) +
      ')'
  );
}
function lcColiseeBouton() {
  if (!qtS().ch.fini[5]) return undefined;
  const why = lcPourquoi('colisee');
  return {
    texte: why ? '—' : 'Combattre',
    desactive: !!why,
    fait: () => {
      if (typeof l3PageFermer === 'function') l3PageFermer();
      lcDebut('colisee');
    }
  };
}
// ---------------------------------------------------------------------------------------------------------------------------------------------
// LE DEV du lot C
// ---------------------------------------------------------------------------------------------------------------------------------------------
function lcDevHtml(B) {
  if (!vieIci() || !vieOn()) return '';
  const on = vieOpts().lc !== 0;
  let h = B('lc:lc', 'Lot C · le gardien des nuages : ' + (on ? 'oui' : 'non'), on);
  if (on && lcOn()) {
    const C = qtChapPorteur();
    h +=
      B('lc:ch5', '· Histoire : (re)vivre le chapitre 5', !!(C && C.ch === 5)) +
      B('lc:boss', '· Aller au combat (étape 3)') +
      B('lc:go', '· Lancer le combat', LC.on) +
      B('lc:phase', '· Combat : phase suivante') +
      B('lc:gagne', '· Combat : le gagner') +
      B('lc:sem', '· Colisée : combat de la semaine à nouveau') +
      B('lc:raz', '· Remettre le lot C à zéro');
  }
  return h;
}
function lcDev(a) {
  if (typeof a !== 'string' || !a.startsWith('lc:')) return false;
  if (a === 'lc:lc') {
    vieOptPose('lc', vieOpts().lc !== 0 ? 0 : 1);
    if (LC.on) lcFin(false);
    return true;
  }
  if (!lcOn()) return true;
  const s = qtS().ch;
  if (a === 'lc:ch5' || a === 'lc:boss') {
    if (LC.on) lcFin(false);
    qtChapLancer(5, true);
    if (a === 'lc:boss') s.e = 2;
  } else if (a === 'lc:go') {
    if (!LC.on) lcDebut(qtS().ch.fini[5] ? 'colisee' : 'histoire');
  } else if (a === 'lc:phase' && LC.on) {
    LC.vie = Math.min(LC.vie, LC.max * LC_T.phases[Math.min(2, LC.phase + 1)] - 1);
    lcPhase();
  } else if (a === 'lc:gagne' && LC.on) {
    LC.vie = 0;
    lcPhase();
  } else if (a === 'lc:sem') delete lcS().w;
  else if (a === 'lc:raz') {
    if (LC.on) lcFin(false);
    delete qtS().lc;
    delete s.fini[5];
    if (s.k === 5) s.k = 0;
    toast('Lot C remis à zéro');
  }
  persist();
  return true;
}
