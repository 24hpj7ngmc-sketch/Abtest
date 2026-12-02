// (touche, V7.8) Le retour quand on touche un zombie : le X du viseur, les chiffres de dégâts, le tir dans la tête (× 1,5, × 2 au
// sniper), le son, les plombs de la pompe en un chiffre, la masse sans tête, la tenue avec une foule. Deux parties :
//  1) les règles seules (Node) : la tête, les chiffres notés par tir (tch), l'équilibre (tirs pour tuer, avec et sans tête) ;
//  2) la page (Chromium, 844 × 390) : ce qui s'affiche vraiment (couleurs, « ! », X rouge, son), la foule, et les captures shots/touche-*.png.
//   node tests/touchetest.js   (≈ 30 s ; les captures sont refaites à chaque passage)
const fs = require('fs'),
  vm = require('vm'),
  path = require('path');
const { chromium } = require('playwright');
let ok = 0,
  ko = 0;
const T = (n, b, x) => {
  b ? ok++ : ko++;
  console.log((b ? 'OK   ' : 'RATÉ ') + n + (x !== undefined ? ' — ' + x : ''));
};

// ================================================================ 1) les règles
const SRC = fs.readFileSync(path.join(__dirname, '..', 'regles.js'), 'utf8');
const ctx0 = { console };
vm.createContext(ctx0);
vm.runInContext(
  SRC + ';this.A={newRun,startDay,ZT,eyeP,spawnOne,shoot,gridBuild,masseHit,WEAP,TETE_H,TETE_TOP,TETE_MULT,TETE_SNIPER,hpMul};',
  ctx0
);
const A = ctx0.A;
function partie(arme, jour) {
  const S = A.newRun({ cash: 0, lv: { root: 1 }, layout: {}, mode: 'out', hero: 'feu', weap: arme }, jour || 1, 5);
  S.god = true;
  A.startDay(S);
  S.toSpawn = 0;
  S.weap = arme;
  S.elArme = 'neutre'; // sans la prédilection (+ 10 % quand l’arme a l’élément du héros) : les chiffres sont ceux de l’arme seule
  S.P.rCrit = -1; // aucun critique au hasard (les critiques sont testés à part)
  Object.assign(S.p, { x: 0, y: 0, z: -18, ground: true, yaw: 0, pitch: 0 });
  S.ev.length = 0;
  return S;
}
// un zombie de type ty dans la rue, à d mètres devant le joueur (nord, z décroissant), vie hp
function zombie(S, d, ty, hp, x, st) {
  A.spawnOne(S);
  const i = S.act[S.nAct - 1],
    Z = S.z;
  Z.st[i] = st || 1;
  Z.ty[i] = ty || 0;
  Z.x[i] = x || 0;
  Z.z[i] = -18 - d;
  Z.y[i] = 0;
  Z.hp[i] = hp || 1e5;
  Z.root[i] = Z.slow[i] = Z.burn[i] = Z.psn[i] = 0;
  A.gridBuild(S);
  return i;
}
// le joueur vise le point q
function regarde(S, q) {
  const o = A.eyeP(S.p),
    dx = q[0] - o[0],
    dy = q[1] - o[1],
    dz = q[2] - o[2];
  S.p.yaw = Math.atan2(-dx, -dz);
  S.p.pitch = Math.atan2(dy, Math.hypot(dx, dz));
}
// un tir au point (x, h × sc, z) du zombie i ; renvoie l'événement 'shot' et les dégâts faits
function tire(S, i, h) {
  const Z = S.z,
    hp0 = Z.hp[i];
  regarde(S, [Z.x[i], h * A.ZT[Z.ty[i]].sc, Z.z[i]]);
  S.ev.length = 0;
  A.shoot(S);
  const ev = S.ev.filter(e => e.k === 'shot').pop();
  return { ev, fait: hp0 - Z.hp[i] };
}
const CORPS = 1.0,
  TETE = 1.75;
{
  // la tête : × 1,5 (pistolet : 14 au corps, 21 à la tête), sniper × 2 (46 → 92) ; le critique se multiplie (× 2,5 pour le pistolet)
  const S = partie('pistolet'),
    i = zombie(S, 10, 0);
  const c = tire(S, i, CORPS),
    t = tire(S, i, TETE);
  T(
    'pistolet au corps : 14 de dégâts, un chiffre normal (h = 0)',
    Math.abs(c.fait - 14) < 1e-6 && c.ev.tch.length === 1 && c.ev.tch[0].h === 0,
    c.fait
  );
  T(
    'pistolet dans la tête : 21 = 14 × 1,5, noté « tête »',
    Math.abs(t.fait - 21) < 1e-6 && t.ev.tch[0].h > 0 && Math.abs(t.ev.tch[0].d - 21) < 1e-6,
    t.fait
  );
  const S2 = partie('sniper'),
    j = zombie(S2, 20, 0);
  const sc = tire(S2, j, CORPS),
    st = tire(S2, j, TETE);
  T('sniper : 46 au corps, 92 = × 2 à la tête', Math.abs(sc.fait - 46) < 1e-6 && Math.abs(st.fait - 92) < 1e-6, sc.fait + ' / ' + st.fait);
  S.P.rCrit = 5;
  const cc = tire(S, i, TETE);
  T(
    'tête + critique se multiplient (14 × 2,5 × 1,5 = 52,5) ; le critique est noté',
    Math.abs(cc.fait - 52.5) < 1e-6 && cc.ev.tch[0].c === true && cc.ev.crit === true,
    cc.fait
  );
  S.P.rCrit = -1;
  // la limite du haut : un tir qui passe au-dessus de la tête n'est pas un tir dans la tête (et ne touche pas)
  const au = tire(S, i, 2.6);
  T('au-dessus du zombie : pas de tête', !au.ev.tch.some(e => e.h > 0), JSON.stringify(au.ev.tch.map(e => e.h)));
  // le haut de la poitrine (1,3 m) : pas la tête ; le cou et la tête (1,6 m) : la tête
  const poi = tire(S, i, 1.3),
    cou = tire(S, i, 1.62);
  T('la poitrine à 1,3 m n’est pas la tête, le cou à 1,62 m l’est', poi.ev.tch[0].h === 0 && cou.ev.tch[0].h > 0);
  // chaque sorte a sa hauteur : le sprinteur (penché) est dans la tête dès 1,4 m ; le colosse à 1,55 × 1,32 m
  const sp = zombie(S, 12, 4, undefined, 3),
    co = zombie(S, 12, 2, undefined, -3);
  const a = tire(S, sp, 1.45 / A.ZT[4].sc),
    b = tire(S, co, 1.4),
    d = tire(S, co, 1.6);
  T(
    'tête par sorte : sprinteur dès 1,4 m ; colosse pas à 1,4 × 1,32 m, oui à 1,6 × 1,32 m',
    a.ev.tch[0].h > 0 && b.ev.tch[0].h === 0 && d.ev.tch[0].h > 0
  );
}
{
  // un coup qui tue : tch.k et ev.kill
  const S = partie('pistolet'),
    i = zombie(S, 10, 0, 10);
  const t = tire(S, i, CORPS);
  T('un coup qui tue : kill dans l’événement et dans le chiffre', t.ev.kill === true && t.ev.tch[0].k === true);
}
{
  // la pompe : huit plombs, un seul chiffre par zombie, additionné ; la tête compte plomb par plomb
  const S = partie('pompe'),
    i = zombie(S, 5, 0);
  const t = tire(S, i, CORPS);
  T(
    'pompe : huit plombs sur un zombie = une seule entrée dont les dégâts s’additionnent',
    t.ev.tch.length === 1 && Math.abs(t.ev.tch[0].d - t.fait) < 0.05 && t.fait > 6.2 * 2,
    t.ev.tch.length + ' entrée, ' + t.fait.toFixed(1) + ' dégâts'
  );
  T('pompe : un seul événement « shot » pour toute la gerbe', S.ev.filter(e => e.k === 'shot').length === 1);
}
{
  // le lance-flammes : pas de tête (dégâts de zone), chiffres notés ; la masse : pas de tête, un coup par zombie, tué noté
  const S = partie('lance'),
    i = zombie(S, 4, 0);
  const t = tire(S, i, TETE);
  T('lance-flammes : un chiffre, jamais de tête', t.ev.tch.length === 1 && t.ev.tch[0].h === 0 && t.fait > 0);
  const M = partie('fusil'),
    k = zombie(M, 1.4, 0, 1e5, 0, 2);
  M.P.masse.reach = 2.3;
  M.ev.length = 0;
  regarde(M, [0, 1.0, M.z.z[k]]);
  A.masseHit(M);
  const e = M.ev.find(x => x.k === 'masse');
  T(
    'masse : un coup de 45 sur le zombie, sans tête',
    e && e.n === 1 && e.tch.length === 1 && e.tch[0].d === 45 && e.tch[0].h === 0,
    JSON.stringify(e && e.tch)
  );
}
{
  // au plus 8 chiffres par tir (une foule dans le cône du lance-flammes), mais tous les zombies sont brûlés
  const S = partie('lance');
  for (let q = 0; q < 20; q++) zombie(S, 3 + (q % 5), 0, 1e5, ((q % 4) - 1.5) * 0.4);
  S.ev.length = 0;
  regarde(S, [0, 1, -25]);
  A.shoot(S);
  const e = S.ev.find(x => x.k === 'shot');
  T('lance-flammes sur 20 zombies : 8 chiffres au plus par tir', e.tch.length <= 8 && e.tch.length > 1, e.tch.length + ' chiffres');
}
// ---- l'équilibre : combien de tirs pour tuer, au jour 1 (vie du rôdeur 20, du coureur 12, du colosse 160), avec et sans la tête
const EQ = [];
{
  const armes = ['fusil', 'pistolet', 'assaut', 'sniper'],
    types = [0, 1, 2];
  for (const arme of armes)
    for (const ty of types) {
      const ligne = { arme, ty };
      for (const [nom, h] of [
        ['corps', CORPS],
        ['tete', TETE]
      ]) {
        const S = partie(arme),
          i = zombie(S, arme === 'sniper' ? 20 : 10, ty, A.ZT[ty].hp * A.hpMul(1));
        let n = 0;
        while (S.z.hp[i] > 0 && n < 500) {
          tire(S, i, h * 1);
          n++;
        }
        ligne[nom] = n;
      }
      EQ.push(ligne);
    }
  for (const arme of ['pompe']) {
    const ligne = { arme, ty: 0 };
    for (const [nom, h] of [
      ['corps', CORPS],
      ['tete', TETE]
    ]) {
      const S = partie(arme),
        i = zombie(S, 5, 0, A.ZT[0].hp);
      let n = 0;
      while (S.z.hp[i] > 0 && n < 50) {
        tire(S, i, h);
        n++;
      }
      ligne[nom] = n;
    }
    EQ.push(ligne);
  }
  const NOM = ['rôdeur 20', 'coureur 12', 'colosse 160'];
  console.log('Équilibre, jour 1 (tirs pour tuer, au corps → à la tête) :');
  for (const l of EQ)
    console.log('  ' + l.arme.padEnd(9) + NOM[l.ty].padEnd(12) + String(l.corps).padStart(3) + ' → ' + String(l.tete).padStart(3));
  const pis = EQ.find(l => l.arme === 'pistolet' && l.ty === 0);
  T(
    'équilibre : le pistolet tue le rôdeur en 2 tirs au corps, 1 à la tête',
    pis.corps === 2 && pis.tete === 1,
    pis.corps + ' → ' + pis.tete
  );
  T(
    'équilibre : la tête ne rend jamais plus long',
    EQ.every(l => l.tete <= l.corps)
  );
}

// ================================================================ 2) la page
(async () => {
  const b = await chromium.launch({
    args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']
  });
  const errs = [];
  const ctx = await b.newContext({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
  const p = await ctx.newPage();
  p.on('pageerror', e => errs.push(e.message));
  p.on('console', m => {
    if (m.type() === 'error' && !m.text().includes('Failed to load resource')) errs.push(m.text());
  });
  await p.goto('file://' + path.resolve('test3d.html'));
  await p.waitForTimeout(800);
  fs.mkdirSync('shots', { recursive: true });
  // le son : un faux contexte audio qui compte les oscillateurs créés (un clic = 1 voix, le coup qui tue = 2)
  await p.evaluate(() => {
    window.__voix = 0;
    window.AudioContext = window.webkitAudioContext = class {
      constructor() {
        this.currentTime = 0;
        this.state = 'running';
        this.destination = {};
      }
      resume() {}
      createGain() {
        return { gain: { setValueAtTime() {}, exponentialRampToValueAtTime() {} }, connect() {} };
      }
      createOscillator() {
        window.__voix++;
        return { frequency: { setValueAtTime() {}, exponentialRampToValueAtTime() {} }, connect() {}, start() {}, stop() {} };
      }
    };
    Object.assign(__dt.save, { mode: 'out', hero: 'feu', weap: 'pistolet', cash: 0, snd: true });
    __dt.save.lv = { root: 1 };
    __dt.newGame(1);
    const S = __dt.S;
    S.god = true;
    S.toSpawn = 0;
    S.P.rCrit = -1;
    S.elArme = 'neutre'; // sans prédilection : 14 pour le pistolet
    document.getElementById('big').style.display = 'none';
    document.getElementById('wave').style.display = 'none';
    document.querySelectorAll('.ath-alertes').forEach(e => (e.style.display = 'none')); // la capture ne montre que le retour de touche
    window.__zs = [];
    // le joueur dans la rue, face au nord ; un zombie « posé » (entravé) à d m, décalé de x
    Object.assign(S.p, { x: 0, y: 0, z: -18, ground: true, yaw: 0, pitch: 0 });
    S.p.fireT = 1e9; // le tir auto sur cible du jeu (V6.8) ne tire pas pendant l'attente : seuls les tirs du test comptent
    window.__pose = (d, ty, hp, x) => {
      spawnOne(S);
      const i = S.act[S.nAct - 1],
        Z = S.z;
      Z.st[i] = 1;
      Z.ty[i] = ty || 0;
      Z.x[i] = x || 0;
      Z.z[i] = -18 - d;
      Z.y[i] = 0;
      Z.hp[i] = hp || 1e5;
      Z.root[i] = 1e9;
      Z.atk[i] = 0;
      gridBuild(S);
      return i;
    };
    window.__vise = (i, h) => {
      const Z = S.z,
        o = eyeP(S.p),
        q = [Z.x[i], h * ZT[Z.ty[i]].sc, Z.z[i]],
        dx = q[0] - o[0],
        dy = q[1] - o[1],
        dz = q[2] - o[2];
      S.p.yaw = Math.atan2(-dx, -dz);
      S.p.pitch = Math.atan2(dy, Math.hypot(dx, dz));
    };
    // un tir (ou la masse) sur le zombie i à la hauteur h, puis les événements comme le fait la boucle ; renvoie ce que l'ATH montre
    window.__tire = (i, h, fn) => {
      __vise(i, h);
      S.ev.length = 0;
      (fn || shoot)(S);
      events();
    };
    window.__etat = () => {
      const t = document.querySelector('.ath-touche');
      return { tue: t.classList.contains('tue'), dg: ath.degatsListe(), voix: window.__voix };
    };
    // plus aucun zombie (ceux des cas d'avant gêneraient la balle : ils sont tous au même endroit)
    window.__vide = () => {
      for (let k = 0; k < S.nAct; k++) S.z.st[S.act[k]] = 0;
      compact(S);
      gridBuild(S);
    };
  });
  await p.waitForTimeout(2000); // la caméra rejoint le joueur posé dans la rue (elle glisse) : sinon les chiffres seraient projetés de travers
  const attends = () => p.waitForTimeout(750); // un chiffre vit 0,6 s : on laisse passer le précédent
  const cas = async (nom, h, ty, hp, arme, avant) => {
    await p.evaluate(
      ([h, ty, hp, arme, avant]) => {
        const S = __dt.S;
        __vide();
        S.weap = arme || 'pistolet';
        S.P.rCrit = avant && avant.crit ? 5 : -1;
        window.__i = __pose(8, ty, hp);
        __vise(__i, h);
      },
      [h, ty, hp, arme, avant]
    );
    await p.waitForTimeout(250);
    await p.evaluate(h => __tire(__i, h), h);
    return p.evaluate(() => __etat());
  };

  let e = await cas('normal', 1.0, 0, 1e5, 'pistolet');
  T(
    'coup normal : « 14 », blanc, sans « ! », X blanc',
    e.dg.length === 1 && e.dg[0].texte === '14' && e.dg[0].sorte === 'normal' && !e.dg[0].crit && !e.tue,
    JSON.stringify(e.dg)
  );
  await p.screenshot({ path: 'shots/touche-normale-brut.png' });
  const capture = async nom => {
    // on fige l'éclair du X et le chiffre à leur plus beau moment, puis on photographie
    await p.evaluate(() => {
      document.querySelectorAll('.ath-touche').forEach(el => el.getAnimations().forEach(a => ((a.currentTime = 30), a.pause())));
      document.querySelectorAll('.ath-dg').forEach(el => el.getAnimations().forEach(a => ((a.currentTime = 170), a.pause())));
    });
    await p.screenshot({ path: 'shots/touche-' + nom + '.png' });
    // on les laisse finir (une animation en pause ne rend jamais la main : le chiffre resterait)
    await p.evaluate(() => document.querySelectorAll('.ath-touche, .ath-dg').forEach(el => el.getAnimations().forEach(a => a.finish())));
  };
  await capture('normale');
  fs.unlinkSync('shots/touche-normale-brut.png');
  await attends();

  e = await cas('tete', 1.75, 0, 1e5, 'pistolet');
  T(
    'tir dans la tête : « 21 », orange (tête), X blanc',
    e.dg.length === 1 && e.dg[0].texte === '21' && e.dg[0].sorte === 'tete' && !e.tue,
    JSON.stringify(e.dg)
  );
  const orange = await p.evaluate(() => document.querySelector('.ath-dg').style.color);
  T('la couleur de la tête est l’orange du module', orange === 'rgb(255, 154, 46)', orange);
  await capture('tete');
  await attends();

  e = await cas('sniper', 1.75, 0, 1e5, 'sniper');
  T(
    'sniper dans la tête : « 92 » (× 2), orange',
    e.dg.length === 1 && e.dg[0].texte === '92' && e.dg[0].sorte === 'tete',
    JSON.stringify(e.dg)
  );
  await attends();

  e = await cas('crit', 1.0, 0, 1e5, 'pistolet', { crit: true });
  T(
    'critique au hasard : « 35! », gros, couleur du coup (blanc)',
    e.dg.length === 1 && e.dg[0].texte === '35!' && e.dg[0].crit && e.dg[0].sorte === 'normal',
    JSON.stringify(e.dg)
  );
  const gros = await p.evaluate(() => !!document.querySelector('.ath-dg.crit'));
  T('le critique a la classe « crit » (plus gros)', gros);
  await capture('critique');
  await attends();

  e = await cas('critTete', 1.75, 0, 1e5, 'pistolet', { crit: true });
  T(
    'critique + tête : « 52! » orange (l’orange l’emporte, × 1,5 × 2,5)',
    e.dg[0].texte === '53!' || e.dg[0].texte === '52!' ? e.dg[0].sorte === 'tete' : false,
    JSON.stringify(e.dg)
  );
  await attends();

  e = await cas('tue', 1.0, 0, 10, 'pistolet');
  T('coup qui tue : X rouge, chiffre « 14 »', e.tue && e.dg.length === 1 && e.dg[0].texte === '14', JSON.stringify(e));
  await capture('tue');
  await attends();

  // l'élément fort (jaune) n'existe pas dans ce jeu : aucun coup ne l'envoie ; la capture montre le rendu du module (mis en scène)
  e = await cas('fort', 1.0, 0, 1e5, 'pistolet');
  T('aucun coup du jeu n’est jaune (les zombies n’ont pas d’élément)', e.dg[0].sorte !== 'fort');
  await p.evaluate(() => {
    const o = ath.degatsListe();
    const T = ath.taille(),
      q = multiProj(__dt.S.z.x[__i], __dt.S.z.y[__i] + 2.1, __dt.S.z.z[__i], T.w, T.h);
    ath.degats(q.sx + 70, q.sy + 20, 31, { cle: 'mise-en-scene', sorte: 'fort' });
  });
  await capture('fort-mise-en-scene');
  await attends();

  // la pompe : huit plombs sur un zombie proche = un seul chiffre
  await p.evaluate(() => {
    const S = __dt.S;
    __vide();
    S.weap = 'pompe';
    window.__i = __pose(5, 0, 1e5);
  });
  await p.waitForTimeout(250);
  await p.evaluate(() => __tire(__i, 1.0));
  e = await p.evaluate(() => __etat());
  T('pompe : un seul chiffre pour toute la gerbe (zombie de la gerbe)', e.dg.length === 1 && +e.dg[0].n > 12, JSON.stringify(e.dg));
  await attends();

  // la masse : un chiffre, blanc, jamais orange ; le X compte
  await p.evaluate(() => {
    const S = __dt.S;
    __vide();
    S.weap = 'pistolet';
    S.P.masse.reach = 2.3;
    const i = __pose(1.4, 0, 1e5);
    __dt.S.z.st[i] = 2;
    window.__i = i;
    __tire(i, 1.0, masseHit);
  });
  e = await p.evaluate(() => __etat());
  T(
    'masse : « 45 », blanc, jamais orange',
    e.dg.length === 1 && e.dg[0].texte === '45' && e.dg[0].sorte === 'normal',
    JSON.stringify(e.dg)
  );
  await attends();

  // le son : allumé, un clic par coup (le X blanc = 1 voix, le coup qui tue = 2) ; coupé : aucune voix
  await p.evaluate(() => {
    const S = __dt.S;
    __vide();
    S.weap = 'pistolet';
    window.__i = __pose(8, 0, 1e5);
    window.__voix = 0;
  });
  await p.evaluate(() => __tire(__i, 1.0));
  const v1 = await p.evaluate(() => window.__voix);
  await p.waitForTimeout(120);
  await p.evaluate(() => (__dt.save.snd = false));
  await p.evaluate(() => {
    window.__voix = 0;
    __tire(__i, 1.0);
  });
  const v2 = await p.evaluate(() => window.__voix);
  await p.evaluate(() => (__dt.save.snd = true));
  T('son allumé : un clic par coup ; son coupé (réglage du jeu) : aucune voix', v1 === 1 && v2 === 0, v1 + ' puis ' + v2);
  await p.waitForTimeout(120);
  await p.evaluate(() => {
    __vide();
    window.__voix = 0;
    window.__i = __pose(8, 0, 1);
    __tire(__i, 1.0);
  });
  const v3 = await p.evaluate(() => window.__voix);
  T('le coup qui tue a son son plus sec (2 voix)', v3 === 2, v3);

  // la foule : 300 zombies serrés devant, la pompe puis l'assaut en rafale ; coût d'un tir (tir + événements + chiffres) et nombre de chiffres vivants
  const foule = await p.evaluate(() => {
    const S = __dt.S;
    S.weap = 'assaut';
    S.P.rDmg = 2; // les zombies tiennent : on veut mesurer des touches, pas des morts
    const ids = [];
    for (let q = 0; q < 300; q++) ids.push(__pose(6 + (q % 20) * 0.9, q % 3 === 0 ? 1 : 0, 1e6, (((q * 7) % 11) - 5) * 0.9));
    __vise(ids[0], 1.2);
    const mesure = (n, avecAth) => {
      const t0 = performance.now(),
        reel = [ath.degats, ath.touche];
      if (!avecAth) ath.degats = ath.touche = () => {};
      let touches = 0,
        chiffres = 0;
      for (let k = 0; k < n; k++) {
        // le regard balaye la foule : un tir touche, un autre non
        S.p.yaw = Math.sin(k * 0.37) * 0.14;
        S.p.pitch = -0.02 + Math.sin(k * 0.21) * 0.03;
        S.ev.length = 0;
        shoot(S);
        for (const ev of S.ev) if (ev.k === 'shot' && ev.hit) (touches++, (chiffres += ev.tch.length));
        events();
      }
      [ath.degats, ath.touche] = reel;
      return { ms: performance.now() - t0, touches, chiffres };
    };
    mesure(60, true); // échauffement
    const sans = mesure(400, false),
      avec = mesure(400, true);
    const noeuds = document.querySelectorAll('.ath-dg').length;
    // une salve de pompe dans la foule
    S.weap = 'pompe';
    __vise(ids[2], 1.2);
    const s0 = performance.now();
    let plombs = 0;
    for (let k = 0; k < 200; k++) {
      S.ev.length = 0;
      shoot(S);
      for (const ev of S.ev) if (ev.k === 'shot') plombs += ev.tch.length;
      events();
    }
    const pompe = performance.now() - s0;
    return { sans, avec, vivants: ath.degatsListe().length, noeuds, pompe, plombs };
  });
  const mst = foule.avec,
    base = foule.sans;
  console.log(
    '  foule (assaut, 300 zombies serrés) : 400 tirs, ' +
      mst.touches +
      ' touchent (' +
      mst.chiffres +
      ' chiffres) ; ' +
      (base.ms / 400).toFixed(3) +
      ' ms par tir sans le retour de touche, ' +
      (mst.ms / 400).toFixed(3) +
      ' ms avec (' +
      ((mst.ms - base.ms) / 400).toFixed(3) +
      ' ms de plus par tir) ; pompe : ' +
      (foule.pompe / 200).toFixed(3) +
      ' ms par tir, ' +
      (foule.plombs / 200).toFixed(1) +
      ' zombies touchés par gerbe'
  );
  T(
    'foule : au plus 28 chiffres en même temps, éléments repris',
    foule.vivants <= 28 && foule.noeuds <= 28,
    foule.vivants + ' vivants, ' + foule.noeuds + ' éléments'
  );
  T('foule : le retour de touche coûte moins de 1 ms par tir', (mst.ms - base.ms) / 400 < 1, ((mst.ms - base.ms) / 400).toFixed(3) + ' ms');

  console.log(errs.length ? errs.join('\n') : 'erreurs 0');
  T('aucune erreur dans la page', errs.length === 0);
  console.log(ok + ' OK, ' + ko + ' ratés');
  await b.close();
})();
