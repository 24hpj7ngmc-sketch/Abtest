// [lobby/boucle.js] La boucle du lobby : se déplacer, tourner, ramasser les récoltes, dessiner (lobbyTick) ; devant une pièce du Musée, un objet de la Maison, une marchandise du Marchand, un autel du Hall des éléments, son étiquette ; le wagonnet de la Mine.
// ---- la boucle du lobby
function lobTurn(dx, dy) {
  const k = (0.0055 * CARTEMENU.camera(save.cam)) / Math.pow(aimZoom(), 0.8); // en visée la caméra tourne moins vite, à proportion du zoom ; V16.1 : × le réglage « Caméra » (save.cam)
  if (archTourner(dx, dy, k)) return; // (V19.19) la vue d'en haut (lobby/archi.js)
  LB.yaw -= dx * k;
  LB.pitch = Math.max(-1.3, Math.min(1.3, LB.pitch - dy * k));
}
// les obstacles pleins au sol, en cercles [x, z, rayon] : les poteaux et arbres fixes, ceux du parvis, les bâtiments (les chemins se traversent) ;
// le Hall (une cathédrale), la salle d'armes (l'Arsenal), le Musée, la Maison et le Marchand, où l'on entre, donnent les leurs : murs, piliers, socles, présentoirs, forge, vitrines, cordons, meubles, clôture, étals, comptoir (cols, calculés à la pose)
// la Mine d'étoiles aussi : la butte, les parois de la galerie et de la salle, les wagonnets ; le Hall des éléments : ses pierres levées ou ses colonnes et leur balustrade, les autels, le bassin du cœur
// (ménage du 09/12) pendant une image (lobbyTick), la liste n'est faite qu'une fois pour chaque sorte (plusieurs milliers de cercles sur l'île d'essai au niveau 6) :
// la marche, l'arme en main, les tirs relisent la même ; hors de l'image (un appui, un message), elle est refaite à chaque appel
const LOBC = { on: false, tous: null, sans: null },
  LRI = { triangles: undefined, calls: undefined }; // (ménage du 09/12) les chiffres du dernier rendu de la scène (compteur DEV)
function lobCercles(sansCombat) {
  if (LOBC.on) {
    const k = sansCombat ? 'sans' : 'tous';
    return LOBC[k] || (LOBC[k] = lobCerclesFaire(sansCombat));
  }
  return lobCerclesFaire(sansCombat);
}
function lobCerclesFaire(sansCombat) {
  const L = LOBS.slice();
  // V15.4 : les mannequins d'entraînement et les blocs du Rempart de Roc (lobby/combat.js) ; les tirs ne s'arrêtent pas sur les mannequins (ils sont des cibles : sansCombat)
  if (!sansCombat) for (const o of CB.cols) L.push(o);
  for (const o of CB.tmp) L.push(o);
  if (PAY) for (const o of PAY.obs) L.push(o);
  if (typeof L5M !== 'undefined') for (const o of L5M.obs) L.push(o); // (le livre, lot 5) le quai du Port des nuages, sa capitainerie (lobby/expe-monde.js)
  if (typeof LM !== 'undefined') for (const o of LM.obs) L.push(o); // (le livre, lot 3) les chantiers, le Moulin, la Serre, les mâts (lobby/bientot-monde.js)
  if (typeof QM !== 'undefined') for (const o of QM.obs) L.push(o); // (le livre, lot 2) le brasero, l'œuf, la tente… (lobby/quetes-monde.js)
  if (typeof PGK !== 'undefined') for (const o of PGK.obs) L.push(o); // (V21.9) les décors des coins à découvrir du plan G (lobby/planG-coins.js)
  if (typeof PGV !== 'undefined') for (const o of PGV.obs) L.push(o); // (V22.1) la fontaine et les bancs du village (lobby/planG-vie.js)
  if (typeof RNM !== 'undefined' && RNM.grp && RNM.grp.parent) for (const o of RNM.obs) L.push(o); // (nouveau rendu, bloc C) les maisons du kit et les troncs des bosquets (lobby/rendu-modeles.js)
  if (typeof bioVus === 'function' && bioVus()) for (const B of BIO.L) for (const o of B.obs || []) L.push(o); // (nouveau rendu, bloc D) les troncs, rochers et murs des biomes (lobby/rendu-biomes*.js)
  if (PKS && PKS.on) for (const o of PKS.obs) L.push(o); // (socle des packs) les troncs et les rochers de la forêt (lobby/packs.js)
  if (typeof ipCercles === 'function') for (const o of ipCercles()) L.push(o); // (V25.3) les falaises, la cascade et la grotte (lobby/ile-pres.js)
  if (typeof decoCercles === 'function') for (const o of decoCercles()) L.push(o); // (crew céleste, partie C) les décors des apparts, à leur étage
  for (const B of save.vil) {
    const C = CAT[B.t];
    if (C.pass) continue;
    const g = C.fix && vilV.get(B.id);
    if (g && g.userData.cols) {
      for (const o of g.userData.cols) L.push(o);
      continue;
    }
    const br = rOf(B);
    L.push([B.x, B.z, Math.max(0.45, br * (br > 2 ? 0.72 : 1))]);
  }
  return L;
}
// distance (au plus tmax) de l'œil à l'obstacle le plus proche dans la direction du regard ; les cercles qui contiennent déjà l'œil ne comptent pas
function lobRayon(cercles, tmax) {
  const c = Math.cos(LB.pitch),
    dx = -Math.sin(LB.yaw) * c,
    dz = -Math.cos(LB.yaw) * c;
  let best = tmax;
  if (c < 0.05) return best;
  for (const o of cercles) {
    const ox = LB.x - o[0],
      oz = LB.z - o[1],
      b = ox * dx + oz * dz,
      q = ox * ox + oz * oz - o[2] * o[2];
    if (q <= 0) continue;
    const d = b * b - q;
    if (d < 0) continue;
    const t = -b - Math.sqrt(d);
    if (t >= 0 && t < best) best = t;
  }
  return best;
}
function lobbyTick(dt, now) {
  // V16.7 : une vitrine 3D est ouverte dans un panneau : le lobby est figé (ni déplacement, ni dessin), la vitrine dessine avec le même renderer
  if (VITRINE.ouverte) {
    VITRINE.tick(dt, now);
    return;
  }
  const t = now / 1000,
    free = !lobOv();
  // la course, comme dans Dernier Toit : sprint lissé (LB.spk), balancement de la tête (LB.bob), pas, roulis, champ de vision
  LB.spr = false;
  LB.mg = 0;
  // déplacement : mêmes commandes qu'en partie (joystick, sprint à fond, saut) ; on suit le relief
  if (free) {
    const mag = Math.hypot(joy.f, joy.r),
      dv = !!save.dev,
      fly = flying(),
      hm = LB.hm || (LB.hm = heroMods(tHero)),
      snk = inp.sneak && !fly,
      // le déplacement commun (commun/marche.js) : sprint au joystick tenu à fond, vitesses, saut, gravité, saut auto
      spr = MARCHE.sprint(joy, dt, snk),
      sp = MARCHE.vitesse({
        sprint: spr,
        accroupi: snk,
        vol: fly,
        bonus: hm,
        multSprint: tHero === 'elec' ? BAL.voltSprint : 1,
        mult: (dv && ldev.vit > 1 ? ldev.vit : 1) * cbSlow()
      }),
      vo = MARCHE.voulu(LB.yaw, joy.f, joy.r, sp);
    // V15.4 : le recul d'un coup reçu (CB.kx, CB.kz en m/s, qui retombe vite) s'ajoute à la marche
    const mx = (vo.x + CB.kx) * dt,
      mz = (vo.z + CB.kz) * dt,
      // (ménage du 09/12) seuls les cercles à portée du pas comptent (les points essayés sont à moins de |mx| + |mz| de LB) : même résultat, sans relire toute l'île trois fois
      pas = Math.abs(mx) + Math.abs(mz) + 0.01,
      cercles = lobCercles().filter(o => Math.abs(LB.x - o[0]) < o[2] + pas && Math.abs(LB.z - o[1]) < o[2] + pas),
      hit = (x, z) => {
        if (fly || (dv && ldev.clip)) return Math.hypot(x, z) > RI + 150;
        if (Math.hypot(x, z) > RI - 1.6) return true;
        // (citadelle) les remparts et les parapets selon la hauteur ; les piliers d'un portail (4e valeur de LOBS : son étage) seulement à son étage
        if (citBloque(x, z, LB.y) && !citBloque(LB.x, LB.z, LB.y)) return true;
        if (tgBloque(LB.x, LB.z, x, z, LB.y)) return true; // (V21.6) le muret des terrasses (lobby/planG.js)
        for (const o of cercles)
          if (
            Math.hypot(x - o[0], z - o[1]) < o[2] &&
            Math.hypot(LB.x - o[0], LB.z - o[1]) >= o[2] &&
            !(o.length === 4 && Math.abs(LB.y - o[3]) > 3) &&
            !(o.length > 4 && !(LB.y < o[4] && LB.y + 1.8 > o[3]))
          )
            return true;
        return false;
      };
    if (!hit(LB.x + mx, LB.z + mz)) {
      LB.x += mx;
      LB.z += mz;
    } else if (!hit(LB.x + mx, LB.z)) LB.x += mx;
    else if (!hit(LB.x, LB.z + mz)) LB.z += mz;
    const gy = Math.hypot(LB.x, LB.z) < RI ? walkAt(LB.x, LB.z, LB.y) : -30;
    if (fly) {
      LB.vy = 0;
      LB.y = Math.max(gy, Math.min(160, LB.y + ((jumpHeld ? 1 : 0) - (sneakHeld ? 1 : 0)) * 16 * dt));
    } else {
      // saut auto : en avançant contre une marche ou un talus qu’un saut franchit, on saute tout seul (réglage « Saut auto », oui au départ)
      const vl = Math.hypot(vo.x, vo.z) || 1,
        solA = (x, z) => (Math.hypot(x, z) < RI ? walkAt(x, z, LB.y) : -30),
        auto = MARCHE.sautAuto({
          actif: save.aj,
          accroupi: snk,
          vol: fly,
          auSol: LB.y <= gy + MARCHE.C.posee,
          mag,
          haut: d => solA(LB.x + (vo.x / vl) * d, LB.z + (vo.z / vl) * d) - gy
        }),
        v = MARCHE.vertical({ y: LB.y, vy: LB.vy }, gy, dt, jumpQ || auto, hm.hJump);
      LB.y = v.y;
      LB.vy = v.vy;
    }
    LB.eye = MARCHE.oeil(LB.eye, snk, dt);
    LB.spr = spr;
    LB.mg = mag;
    if (mag > 0.1 && !fly && LB.y <= gy + 0.05) {
      LB.bob += dt * (spr ? 13 : 9) * mag;
      const pas = Math.floor(LB.bob / Math.PI);
      if (pas !== LB.pas) {
        LB.pas = pas;
        SND.play('step');
      }
    }
    ath.joyEtat(spr);
    citTick(dt); // (citadelle) les colonnes de lumière : monter, descendre
  }
  jumpQ = false;
  LB.spk += ((LB.spr ? 1 : 0) - LB.spk) * Math.min(1, dt * 7);
  lcam.aspect = aspect;
  if (lcam.userData.a !== lcam.aspect) {
    lcam.userData.a = lcam.aspect;
    lcam.updateProjectionMatrix();
  }
  // champ de vision : +8° en sprint
  let ft = (lcam.aspect < 1 ? 86 : 72) + 8 * LB.spk;
  // la visée : le champ de vision se resserre du grossissement de l'arme
  if (aimOn()) ft = (2 * Math.atan(Math.tan((ft * Math.PI) / 360) / aimZoom()) * 180) / Math.PI;
  if (Math.abs(ft - LB.fov) > 0.05) {
    LB.fov += (ft - LB.fov) * Math.min(1, dt * 14);
    lcam.fov = LB.fov;
    lcam.updateProjectionMatrix();
  }
  lcam.position.set(LB.x, LB.eye + LB.y + Math.sin(LB.bob) * (LB.spr ? 0.06 : 0.035) * Math.min(1, LB.mg), LB.z);
  lcam.rotation.y = LB.yaw;
  lcam.rotation.x = LB.pitch;
  lcam.rotation.z = Math.sin(LB.bob * 0.5) * 0.014 * LB.spk;
  archCamera(dt); // (V19.19) la vue d'en haut et les effets de construction (lobby/archi.js)
  archTick(dt);
  palMontee(dt); // (V19.21) « l'île grandit sous tes yeux » : la caméra et le dessin (lobby/paliers.js)
  palTick(); // (V19.20) les îlots du palier 6 (lobby/paliers.js)
  solTick(performance.now()); // (V26.1) l'île d'essai telle que je la vois, pour les potes en visite (lobby/ile-vue.js)
  eauTick(dt); // (V21.2) l'eau qui coule, sur son île d'essai (lobby/eau.js)
  armeFrame(dt);
  lsky.position.copy(lcam.position);
  if (typeof cielFrame === 'function') cielFrame(dt); // (ressources) la vue du ciel pour poser : lobby/ciel.js
  document.documentElement.classList.toggle('lfly', flying());
  if (!save.dev && !$('lDevP').hidden) $('lDevP').hidden = true;
  gvTic(dt); // (pastilles G) les gains qui volent et les compteurs du bandeau
  lobEcran();
  ldvEcran(); // (V25.5) la barre DEV et le compteur à l'écran (lobby/dev.js)
  if (now - (LB.mt || 0) >= 120) {
    LB.mt = now;
    lobMini(mg, 208);
  }
  if (!$('mapV').hidden) lobBig();
  // récoltes : le temps fait son œuvre, et on ramasse ce qui est prêt en passant devant le bâtiment (quatre fois par seconde)
  if (now - (LB.hvT || 0) > 250) {
    LB.hvT = now;
    hvGrow();
    if (free && !window.__nohv)
      for (const B of save.vil)
        if (HV[B.t] && Math.hypot(LB.x - B.x, LB.z - B.z) < rOf(B) + 4.2 && myB(B) && hvTake(myB(B))) break;
    hvSync();
  }
  yaTick(dt, now); // (Y aller) le chemin au sol, la distance, l'arrivée (lobby/yaller.js)
  if (typeof pgCoinsTick === 'function') pgCoinsTick(now); // (V21.9) les coins à découvrir du plan G (lobby/planG-coins.js)
  pastTick(now); // (pastilles) l'état au plus 4 fois par seconde, les bulles à chaque image (lobby/pastilles.js)
  // (ressources) les chantiers, les Carrières, les bébés dragons (chacun dans son fichier ; gardés par typeof le temps que les chantiers se rejoignent)
  if (typeof chanTick === 'function') chanTick(dt, now);
  if (typeof carrTick === 'function') carrTick(dt, now);
  if (typeof bebTick === 'function') bebTick(dt, now);
  if (typeof atelTick === 'function') atelTick(dt, now); // (ressources) les maquettes de l'Atelier : lobby/atelier.js
  palaisTick(dt, now); // (crew céleste) le palais suit les étages du crew et l'évolution : lobby/palais.js
  if (typeof decoTick === 'function') decoTick(dt, now); // (crew céleste, partie C) les décors des apparts, le mode Décorer : lobby/deco.js
  // outils
  let near = null,
    nd = 1e9;
  LB.takeB = null;
  LB.takeP = false;
  const see = (o, x, z, r) => {
    const d = Math.hypot(LB.x - x, LB.z - z);
    if (d < r && d / r < nd) {
      nd = d / r;
      near = o;
    }
  };
  // (V21.4) avec la roue, l'arme en main voit aussi les portes (le petit bouton à côté de Viser devient Entrer, Ouvrir…)
  const roueArme = LB.tool === 'arme' && roueOn();
  if (roueArme) {
    lobAim();
    LB.why = '';
  }
  if (LB.tool === 'main' || roueArme) {
    if (GUIDE.g && !GUIDE.tp) see({ k: 'guide', id: 'guide' }, GUIDE.x, GUIDE.z, 4.4);
    l5Voir(see); // (le livre, lot 5) le Port des nuages, le bateau au bout du quai (lobby/expe-monde.js)
    l4Voir(see); // (le livre, lot 4) un compagnon, ma statue devant le Hall des héros (lobby/perso-monde.js)
    l3Voir(see); // (le livre, lot 3) les panneaux des chantiers, le Moulin, la Serre, la bannière (lobby/bientot-monde.js)
    qtVoir(see); // (le livre, lot 2) le visiteur, le gardien, le brasero, la mère dragon (lobby/quetes-monde.js)
    vieVoir(see); // (le livre, lot 1) près d'un villageois : « Parler » ouvre sa fiche (lobby/vie-fiche.js)
    for (const G of LGAMES) if (Math.abs(LB.y - G.y) < 3) see({ k: 'portal', G, id: G.id }, G.x, G.z, 7.5); // un portail ne s'ouvre qu'à son étage
    const pgOn = typeof planGOn === 'function' && planGOn();
    for (const B of save.vil) {
      const C = CAT[B.t],
        u = C.fix && vilV.get(B.id) && vilV.get(B.id).userData;
      // au Hall, à l'Arsenal et au Musée : la porte ouvre le panneau, comme avant ; dedans, chaque héros, chaque arme, chaque pièce exposée se regarde de l'allée (Action ouvre le panneau sur lui, sur elle)
      if (u && u.porte) {
        const q = vilMonde(B, u.porte[0], u.porte[1]);
        see({ k: C.act, id: B.t + lvOf(B), B }, q[0], q[1], 4.4);
        // (ménage du 09/12) une porte qu'on n'atteint pas : au plan G, elle tombe loin sous le bâtiment (l'escalier du Sanctuaire céleste dépasse sa terrasse, les lacets
        // arrivent sur son flanc) ; ailleurs, un bâtiment voisin est posé dessus (au palier 3, la Taverne sur l'escalier du Sanctuaire). On ouvre aussi au pied de ses murs, à son niveau.
        if (
          Math.abs(LB.y - B.y) < 3 &&
          Math.hypot(u.porte[0], u.porte[1]) > rOf(B) + 1 &&
          ((pgOn && hAt(q[0], q[1]) < B.y - 4) ||
            save.vil.some(V => V !== B && CAT[V.t].up && Math.hypot(V.x - q[0], V.z - q[1]) < rOf(V)))
        ) {
          const d = Math.hypot(LB.x - B.x, LB.z - B.z) || 1,
            R = rOf(B) + 2.5;
          see({ k: C.act, id: B.t + lvOf(B), B }, B.x + ((LB.x - B.x) / d) * R, B.z + ((LB.z - B.z) / d) * R, 4.4);
        }
        for (const H of u.heroes || []) {
          const a = vilMonde(B, H.x - Math.sign(H.x) * 1.6, H.z);
          see({ k: 'heros', e: H.el, id: 'heros' + H.el, B }, a[0], a[1], 2.3);
        }
        for (const A of u.expo || []) {
          const a = vilMonde(B, A.x - A.sd * 1.55, A.z);
          see({ k: 'vitrine', w: A.w, id: 'vitrine' + A.w, B }, a[0], a[1], 1.9);
        }
        for (const P of u.pieces || [])
          for (const q of P.a) {
            const a = vilMonde(B, q[0], q[1]);
            see({ k: 'piece', p: P.k, id: 'piece' + P.k, B }, a[0], a[1], P.et !== undefined ? 0.95 : 1.15);
          }
        // à la Maison, chaque objet du panneau (lit, coffre, phonographe, établi, maquette de l'île) se regarde de près ;
        // (palais) chaque appart a les siens, à son étage (et : l'étage, −1 le hall ; sol : la hauteur de son plancher) : on ne voit que ceux de l'étage où l'on est
        for (const O of u.chez ? u.chez.C : []) {
          if (O.sol !== undefined && Math.abs(LB.y - B.y - O.sol) > 2.2) continue;
          for (const q of O.a) {
            const a = vilMonde(B, q[0], q[1]);
            see(
              {
                k: 'chez',
                ch: O.k,
                id: 'chez' + O.k + (O.et === undefined ? '' : O.et),
                B,
                et: O.et === undefined ? null : O.et
              },
              a[0],
              a[1],
              1.15
            );
          }
        }
        // à la Taverne : devant une affiche du tableau des défis (k = 'defi', i = son numéro) ou devant le mur des records (k = 'record')
        for (const V of u.voir || []) {
          const a = vilMonde(B, V.a[0], V.a[1]);
          see({ k: V.k, i: V.i, id: V.k + (V.i === undefined ? '' : V.i), B }, a[0], a[1], V.r);
        }
        for (const A of u.articles || [])
          for (const q of A.a) {
            const a = vilMonde(B, q[0], q[1]);
            see({ k: 'article', a: A.k, id: 'article' + A.k, B }, a[0], a[1], 1.15);
          }
        // à la Mine d'étoiles : le wagonnet de la réserve, devant la galerie, et le grand filon, au fond de la salle
        for (const V of u.mineV || [])
          for (const q of V.a) {
            const a = vilMonde(B, q[0], q[1]);
            see({ k: V.k, id: V.k, B }, a[0], a[1], V.r);
          }
      } else if (C.act) see({ k: C.act, id: B.t + lvOf(B), B }, B.x, B.z, rOf(B) + 3.6);
    }
  } else if (LB.tool === 'marteau') {
    lobAim();
    for (const B of save.vil) {
      const d = Math.hypot(LB.tx - B.x, LB.tz - B.z);
      if (d < rOf(B) + 1.2 && d < nd) {
        nd = d;
        LB.takeB = B;
      }
    }
    // un portail visé : le Marteau prend toute la place des portails (on ne déplace pas un portail seul)
    if (!LB.takeB)
      LB.takeP =
        LGAMES.some(G => !G.y && Math.hypot(LB.tx - G.x, LB.tz - G.z) < 4.6) || citDist(LB.tx, LB.tz) < CIT.P.Rout;
    nd = 1e9;
    LB.why = free ? (LB.item === 'place' ? placeWhy(LB.tx, LB.tz, LB.yaw + LB.rot) : '') : '';
  } else {
    lobAim();
    LB.why = '';
  }
  const gOn = free && LB.tool === 'marteau' && LB.item === 'place';
  if (typeof bioTick === 'function') bioTick(free); // (nouveau rendu, bloc D) le cercle d'un biome à poser (lobby/rendu-biomes.js)
  if (!consTick(free)) lGhost.visible = gOn; // (V19.17) le fantôme du catalogue, ou le bâtiment pris (lobby/construire.js)
  if (gOn) {
    lGhostSet(LB.item);
    lGhost.position.set(LB.tx, hAt(LB.tx, LB.tz), LB.tz);
    lGhost.rotation.y = LB.yaw + LB.rot;
    lGhostM.color.setHex(LB.why ? 0xff6b5a : 0x7cf07a);
  }
  if (LB.hold) {
    if (!free || LB.tool !== 'pelle') LB.hold = false;
    else if (
      LB.last &&
      (Math.hypot(LB.tx - LB.last[0], LB.tz - LB.last[1]) >= Math.min(4.4, pelleRayon()) || pelleFlot()) &&
      !lobLineWhy(LB.tx, LB.tz, LB.tx, LB.tz)
    ) {
      pelleCoup(LB.tx, LB.tz); // (V19.18) sculpter ou peindre à la chaîne, en marchant (lobby/pelle.js)
      LB.last = [LB.tx, LB.tz];
    }
  }
  {
    const on = free && LB.tool === 'pelle',
      col = LB.why ? 0xff6b5a : LB.mode === 'down' ? 0x6fc8ff : LB.mode === 'flat' ? 0xffffff : 0xffcf5a;
    lRing.visible = on && !pelleOn();
    pelleCercle(on && pelleOn(), LB.tx, LB.tz, pelleRayon(), pelleCouleur(col)); // (V21.2) sur son île d'essai : un cercle posé sur le sol (lobby/pelle.js)
    lRingA.visible = lBar3.visible = on && !!LB.a;
    if (on) {
      lRing.material.color.setHex(pelleCouleur(col)); // (V19.18) la couleur de la peinture, la taille du pinceau
      lRing.scale.setScalar(pelleRayon() / BRUSH);
      const ty = hAt(LB.tx, LB.tz) + 0.25;
      lRing.position.set(LB.tx, ty, LB.tz);
      if (LB.a) {
        const ay = hAt(LB.a[0], LB.a[1]) + 0.25,
          dx = LB.tx - LB.a[0],
          dz = LB.tz - LB.a[1],
          l = Math.hypot(dx, dz);
        lRingA.position.set(LB.a[0], ay, LB.a[1]);
        lBar3.position.set((LB.a[0] + LB.tx) / 2, (ay + ty) / 2 + 0.15, (LB.a[1] + LB.tz) / 2);
        lBar3.rotation.set(0, Math.atan2(-dz, dx), Math.atan2(ty - ay, Math.max(0.01, l)));
        lBar3.scale.set(Math.max(0.2, Math.hypot(l, ty - ay)), 1, 1);
      }
    }
  }
  LB.near = near;
  const sig =
    LB.tool +
    '|' +
    (near ? near.id : '') +
    '|' +
    free +
    '|' +
    tHero +
    '|' +
    save.gold +
    '|' +
    lootN() +
    '|' +
    LB.item +
    '|' +
    LB.why +
    '|' +
    LB.mode +
    '|' +
    (LB.a ? 1 : 0) +
    '|' +
    (LB.takeB ? LB.takeB.id : '') +
    (LB.takeP ? 'P' : '') +
    (near && near.e ? elH(near.e) : '') +
    (near && near.w ? wEl(near.w) + wLevel(near.w) : '') +
    (near && near.p ? (save.loot[near.p] || 0) + elH(musK(near.p) || 'feu') : '') +
    (near && near.ch ? palaisLab(near) : '') +
    (near && near.k === 'record' ? tavTro().join('') : '') +
    (near && near.a ? marLab(near.a) : '') +
    (near && (near.k === 'wagon' || near.k === 'filon') ? Math.floor(save.hv.s.mine || 0) : '') +
    (near && near.k === 'autel' ? elemLab(near.i) : '') +
    (near && near.k === 'carriere' ? carrStock(near.B) : '') +
    '|' +
    save.vil.length +
    '|' +
    tWeap +
    wLevel(tWeap) +
    wEl(tWeap) +
    (LA.ins >= 0 ? 'i' : '') +
    '|' +
    (save.evo || 1) +
    '|' +
    save.q.map(q => q.p).join();
  // les boutons ne sont jamais cachés puis remontrés d'un coup : sur téléphone, cela couperait l'appui en cours (pose à la chaîne)
  if (sig !== LB.sig) {
    LB.sig = sig;
    let t1 = '',
      t2 = '',
      t3 = '',
      alt = false,
      poor = false,
      w = 'Action'; // w : le mot du bouton Action ; t1 : son étiquette ; t2, t3 : le bouton libre
    if (free) {
      if (LB.tool === 'marteau') {
        if (LB.item === 'place') {
          t1 = LB.why || 'Poser la place des portails';
          poor = !!LB.why;
          t2 = 'Tourner';
          w = 'Poser';
        } else {
          // (ressources) le Marteau déplace (Action) et range (bouton libre) ; on bâtit à l'Atelier des bâtisseurs
          t1 = LB.takeB
            ? 'Déplacer ' + CAT[LB.takeB.t].n
            : LB.takeP
              ? 'Déplacer la place des portails'
              : 'Vise un bâtiment pour le déplacer';
          poor = !LB.takeB && !LB.takeP;
          if (LB.takeB)
            t3 =
              'Ranger ' +
              CAT[LB.takeB.t].n +
              (LB.takeB.c ? ' · +' + LB.takeB.c + ' or' : '') +
              (LB.takeB.az ? ' · +' + LB.takeB.az + ' Alzium' : '');
          w = 'Déplacer';
        }
        // (V19.17) sur son île d'essai : Prendre, Poser, Tourner (lobby/construire.js)
        const ce = (typeof bioEtiquette === 'function' && bioEtiquette()) || consEtiquette();
        if (ce) {
          t1 = ce.t1;
          w = ce.w;
          poor = ce.poor;
          if (ce.t2) {
            t2 = ce.t2;
            t3 = '';
          }
        }
      } else if (LB.tool === 'pelle') {
        t1 = pelleEtiquette(); // (V19.18) Lisser, Peindre · Sable…
        w = t1.startsWith('Peindre') ? 'Peindre' : t1;
      } else if (LB.tool === 'arme' && !(near && roueArme)) {
        t1 = WT[tWeap].short + ' · ' + (WT[tWeap].scope ? 'garde Viser, lâche pour tirer' : EL[wEl(tWeap)].n);
        t2 = 'Montrer';
        w = 'Viser';
      } else if (near) {
        w =
          near.k === 'guide'
            ? 'Parler'
            : near.k === 'portal' || near.k === 'maison'
              ? 'Entrer'
              : near.k === 'heros' ||
                  near.k === 'vitrine' ||
                  near.k === 'piece' ||
                  near.k === 'chez' ||
                  near.k === 'article'
                ? 'Voir'
                : near.k === 'maquette'
                  ? 'Voir'
                  : 'Ouvrir';
        t1 =
          near.k === 'heros'
            ? EL[near.e].hero +
              ' · ' +
              ROLE[near.e] +
              (hOk(near.e)
                ? ' · ' + EL[elH(near.e)].n + (near.e === tHero ? ' · incarné' : '')
                : ' · à débloquer · ' +
                  (dbEtat('h').nb < dbEtat('h').pl ? dbEtat('h').prix + ' or' : 'évolution ' + dbEtat('h').evoNext))
            : near.k === 'piece' || near.k === 'chez' || near.k === 'article'
              ? near.k === 'chez'
                ? palaisLab(near)
                : near.k === 'article'
                  ? marLab(near.a)
                  : musLab(near.p)
              : near.k === 'vitrine'
                ? WT[near.w].title +
                  (wOk(near.w)
                    ? ' · niv. ' + wLevel(near.w) + ' · ' + EL[wEl(near.w)].n + (near.w === tWeap ? ' · en main' : '')
                    : ' · à débloquer · ' +
                      (dbEtat('w').nb < dbEtat('w').pl ? dbEtat('w').prix + ' or' : 'évolution ' + dbEtat('w').evoNext))
                : near.k === 'guide'
                  ? GD
                    ? 'Le Guide · la visite continue'
                    : 'Le Guide · pose-lui une question'
                  : near.k === 'portal'
                    ? near.G.open
                      ? 'Entrer · ' + near.G.t
                      : 'Portail scellé'
                    : near.k === 'hall'
                      ? 'Hall des héros · ' + EL[tHero].hero
                      : near.k === 'armes'
                        ? 'Arsenal · ' + WT[tWeap].title.toLowerCase() + ' niv. ' + wLevel(tWeap)
                        : near.k === 'musee'
                          ? 'Musée · ' + lootN() + ' / ' + LOOT.length
                          : near.k === 'shop'
                            ? 'Marchand · ' + save.gold + ' or'
                            : near.k === 'mine'
                              ? "Mine d'étoiles · +" + HV.mine.per(bLv('mine')) + ' or par partie'
                              : near.k === 'taverne'
                                ? 'Taverne · ' + save.q.filter(q => q.p >= q.n).length + ' défi(s) à réclamer'
                                : near.k === 'sanct'
                                  ? 'Sanctuaire · ' + (sanctEtat().pret ? 'coffre du jour prêt' : 'reviens demain')
                                  : near.k === 'atelier'
                                    ? atelLabel()
                                    : near.k === 'carriere'
                                      ? carrLabel(near.B)
                                      : near.k === 'mairie' || near.k === 'camp'
                                        ? metLabel(near.k)
                                        : near.k === 'elem'
                                          ? 'Hall des éléments · ' +
                                            elNb() +
                                            ' élément' +
                                            (elNb() > 1 ? 's' : '') +
                                            ' acheté' +
                                            (elNb() > 1 ? 's' : '')
                                          : 'Entrer chez toi';
        // (palais) la porte : « Entrer chez toi » seul, « Palais du crew · 4 apparts » à plusieurs
        if (near.k === 'maison') t1 = palaisPorteLab(near.B);
        // à la Taverne : l'affiche du tableau des défis, le mur des records (Action : « Voir »)
        if (near.k === 'defi' || near.k === 'record') {
          w = 'Voir';
          t1 =
            near.k === 'defi'
              ? tavLab(near.i)
              : 'Mur des records · ' + tavTro().reduce((a, v) => a + v, 0) + ' / 4 trophées';
        }
        // au Hall des éléments : l'autel d'un élément (son étiquette : sa maîtrise ; Action ouvre le panneau sur lui)
        if (near.k === 'autel') {
          w = 'Voir';
          t1 = elemLab(near.i);
        }
        // à la Mine d'étoiles : le wagonnet et le grand filon se regardent (voir mineLab, mineVoir)
        if (near.k === 'wagon' || near.k === 'filon') {
          w = 'Voir';
          t1 = mineLab(near);
        }
        if (near.k === 'pnj') {
          w = 'Parler';
          t1 = vieEtiquette(near.N);
        }
        if (near.k === 'qt') [w, t1] = qtEtiquette(near);
        if (near.k === 'l3') [w, t1] = l3Etiquette(near);
        if (near.k === 'l4') [w, t1] = l4Etiquette(near);
        if (near.k === 'l5') [w, t1] = l5Etiquette(near);
        if (near.k === 'maquette') {
          w = 'Voir';
          t1 = typeof atelMaqLab === 'function' ? atelMaqLab(near.i) : 'Maquette';
        }
        alt = near.k === 'portal' && !near.G.open;
        if (
          near.B &&
          CAT[near.B.t].up &&
          near.k !== 'mine' &&
          near.k !== 'heros' &&
          near.k !== 'vitrine' &&
          near.k !== 'piece' &&
          near.k !== 'chez' &&
          near.k !== 'defi' &&
          near.k !== 'record' &&
          near.k !== 'article' &&
          near.k !== 'wagon' &&
          near.k !== 'filon' &&
          near.k !== 'autel' &&
          near.k !== 'maquette'
        )
          t2 =
            near.B.t === 'maison'
              ? 'Évolution · niv. ' + lvOf(near.B) // (palais) il grandit avec l'île : le petit bouton montre ce que l'évolution lui donne
              : lvOf(near.B) < (CAT[near.B.t].mx || 3)
                ? 'Améliorer · niv. ' + (lvOf(near.B) + 1)
                : 'Niveau maximum';
      }
    }
    // marteau : le bouton libre range le bâtiment visé s'il y en a un, sinon il tourne celui qu'on pose
    const entre = !!(free && near && roueArme); // (V21.4) l'arme en main devant une porte : le bouton libre l'ouvre (lobAct(4))
    if (entre) t2 = t3 = '';
    LB.fk = entre ? 4 : t3 ? 3 : 2;
    const ft = t3 || t2,
      fw = entre
        ? w
        : !ft
          ? ''
          : t3
            ? LB.takeB
              ? 'Ranger'
              : 'Déplacer'
            : ft === 'Tourner' || ft === 'Montrer'
              ? ft
              : ft.startsWith('Améliorer')
                ? 'Améliorer'
                : ft.startsWith('Évolution')
                  ? 'Évolution'
                  : 'Niv. max';
    ath.pad('tir', { texte: w, sous: '', go: !!t1 && !poor && !alt, poor: !!t1 && (poor || alt), idle: !t1 });
    ath.pad('libre', { texte: fw, sous: '', visible: !!fw });
    ath.etiquette(
      [LB.tool === 'pelle' ? '' : t1, ft === 'Tourner' || ft === 'Montrer' ? '' : ft].filter(Boolean).join(' · '),
      poor
    );
  }
  guideTick(dt, t);
  // vie du lieu
  if (TERQ > 0 && (TERQ -= Math.max(0, dt)) <= 0) {
    TERQ = 0;
    terraPlan();
    terrDraw();
    terrLocks();
    vilGround();
  }
  payTick(dt, t);
  l4Image(dt, t); // (le livre, lot 4) les compagnons, leurs bulles, ma statue (lobby/perso-monde.js)
  l5Image(dt, t); // (le livre, lot 5) le Port des nuages, le bateau volant qui part et revient (lobby/expe-monde.js)
  l3Image(dt, t); // (le livre, lot 3) les chantiers « Bientôt », le Moulin, la Serre, la bannière du crew (lobby/bientot-monde.js)
  qtImage(dt, t); // (le livre, lot 2) les quêtes : leurs règles lentes et tout ce qui se voit (lobby/quetes-monde.js)
  vieFeteImage(dt, t); // (le livre, lot 1) les lanternes et les feux d'artifice de la fête du village (lobby/vie-fete.js)
  packsTick(dt); // (socle des packs) l'essai des packs, le compteur DEV (lobby/packs.js)
  lskyU.t.value = t;
  lcldU.t.value = t;
  for (const g of llive) K.pose(g, t, 0, 1);
  citAnime(t);
  drgTick(); // (V17.5) le dragon du ciel (lobby/dragon.js)
  for (const g of vilV.values()) {
    const u = g.userData;
    if (u.hv && u.hv.visible) u.hv.position.y = u.hvY + Math.sin(t * 2.4 + g.position.x) * 0.18;
    if (u.live) K.pose(u.m, t, 0, 1);
    if (u.npc) K.pose(u.npc, t, 0, 1);
    if (u.pop !== undefined) {
      u.pop = Math.min(1, u.pop + dt * 3.2);
      const q = u.pop - 1;
      g.scale.setScalar(Math.max(0.05, 1 + 2.70158 * q * q * q + 1.70158 * q * q));
      if (u.pop >= 1) {
        g.scale.setScalar(1);
        u.pop = undefined;
      }
    }
    // au Hall, les héros exposés ne bougent pas (figures de cire ; seule la magie de leurs mains tourne) ; celui qu'on incarne a la lumière la plus forte.
    // De loin (plus de 60 m), l'intérieur n'est pas dessiné.
    if (u.heroes) {
      const vu = Math.hypot(LB.x - g.position.x, LB.z - g.position.z) < 60,
        HE = vu ? dbEtat('h') : null;
      for (const H of u.heroes) {
        const own = hOk(H.el),
          me = own && H.el === tHero;
        // V14.1 : un héros pas encore à toi est une silhouette de drap, sans lumière ni halo, et sa plaque dit son prix
        H.av.visible = H.beam.visible = H.glow.visible = vu && own;
        H.vo.visible = vu && !own;
        H.pl.visible = vu;
        if (!vu) continue;
        hallPlPaint(H.pl, H.el, HE);
        if (!own) continue;
        if (H.ee !== elH(H.el)) hallAv(H);
        H.w += ((me ? 1 : 0) - H.w) * Math.min(1, dt * 5);
        K.pose(H.av, t, H.x, 0);
        H.beam.material.opacity = 0.09 + 0.2 * H.w + 0.02 * Math.sin(t * 2 + H.z);
        H.glow.scale.setScalar(2.2 + 1.8 * H.w + Math.sin(t * 2.2 + H.z) * 0.12);
        H.glow.material.opacity = 0.25 + 0.4 * H.w;
      }
    }
    // à l'Arsenal, les armes exposées tournent lentement sous leur lumière ; l'arme en main a la plus forte ; la plaque et la couleur suivent le niveau et l'élément.
    // De loin (plus de 60 m), l'intérieur n'est pas dessiné (présentoirs, forge, charpente, armes, lumières)
    if (u.expo) {
      const vu = Math.hypot(LB.x - g.position.x, LB.z - g.position.z) < 60,
        nd = u.m.userData.nodes;
      if (nd.dedans) nd.dedans.visible = nd.soufflet.visible = vu;
      if (u.forge) {
        u.forge.visible = vu;
        u.forge.material.opacity = 0.5 + 0.12 * Math.sin(t * 7.3) + 0.08 * Math.sin(t * 13.1);
      }
      const WE = vu ? dbEtat('w') : null;
      for (const A of u.expo) {
        const own = wOk(A.w);
        // V14.1 : une arme pas encore à toi est sous sa housse, sans lumière ; sa plaque dit son prix
        A.piv.visible = A.beam.visible = A.glow.visible = vu && own;
        A.vo.visible = vu && !own;
        A.pl.visible = vu;
        if (!vu) continue;
        if (A.sg !== armSig(A.w, WE)) {
          if (A.el !== wEl(A.w)) armExpo(A);
          else armPlaque(A, WE);
        }
        if (!own) continue;
        A.k += ((A.w === tWeap ? 1 : 0) - A.k) * Math.min(1, dt * 5);
        // le pistolet tourne sur lui-même ; les armes longues se balancent de trois quarts, sans jamais montrer leur bout
        if (A.w === 'pistolet') A.piv.rotation.y += dt * 0.45;
        else A.piv.rotation.y = A.sd * 0.35 + Math.sin(t * 0.35 + A.z) * 0.6;
        A.piv.position.y = A.y + Math.sin(t * 1.3 + A.z) * 0.03;
        A.beam.material.opacity = 0.08 + 0.2 * A.k + 0.02 * Math.sin(t * 2 + A.z);
        A.glow.scale.setScalar(1.7 + 1.5 * A.k + Math.sin(t * 2.2 + A.z) * 0.1);
        A.glow.material.opacity = 0.22 + 0.4 * A.k;
      }
    }
    // à la Maison : le feu, le phonographe, la lampe de l'établi, la maquette, les portraits, la lueur de l'objet regardé ; de loin, l'intérieur n'est pas dessiné
    if (u.chez) chezTick(u, t, dt);
    // au Musée, ce qui est exposé suit le butin et l'élément de chaque héros (refait quand ils changent) ; la pièce qu'on regarde prend une lueur de sa couleur.
    // De loin (plus de 60 m), l'intérieur n'est pas dessiné (galerie, vitrines, pièces, plaques)
    if (u.mus) {
      const o = u.mus,
        vu = Math.hypot(LB.x - g.position.x, LB.z - g.position.z) < 60,
        nd = u.m.userData.nodes,
        P = LB.near && LB.near.k === 'piece' && LB.near.B === u.B && o.P.find(q => q.k === LB.near.p);
      nd.dedans.visible = o.plm.visible = vu;
      if (o.m) o.m.visible = vu;
      if (vu) {
        musExpo(o);
        if (o.m) K.pose(o.m, t, 0, 1);
        if (P && o.vu !== P.k) {
          o.vu = P.k;
          o.glow.material = glowM(new THREE.Color(save.loot[P.k] ? musCol(P.k) : '#8a8478').getHex(), 0.5);
          o.glow.position.set(P.x, P.y + 0.35, P.z);
        }
        o.k += ((P ? 1 : 0) - o.k) * Math.min(1, dt * 5);
        o.glow.visible = o.k > 0.02;
        o.glow.scale.setScalar(1.4 + 0.5 * o.k + Math.sin(t * 2.2) * 0.08);
        o.glow.material.opacity = 0.5 * o.k;
      } else o.glow.visible = false;
    }
    // à la Taverne : le tableau des défis, le mur des records et les trophées suivent l'état du joueur ; de loin, l'intérieur n'est pas dessiné
    if (u.tav) tavTick(u, g);
    // au Marchand, ses marchandises suivent l'élément de chaque héros et la bourse (modèle refait quand ils changent), les plaques suivent les prix et les éclats ;
    // celle qu'on regarde prend une lueur de sa couleur. De loin (plus de 60 m), l'intérieur n'est pas dessiné (boutique, marchandises, plaques, le Marchand)
    if (u.mar) {
      const o = u.mar,
        vu = Math.hypot(LB.x - g.position.x, LB.z - g.position.z) < 60,
        nd = u.m.userData.nodes,
        A = LB.near && LB.near.k === 'article' && LB.near.B === u.B && o.P.find(q => q.k === LB.near.a);
      nd.dedans.visible = o.plm.visible = vu;
      if (u.npc) u.npc.visible = vu;
      if (o.m) o.m.visible = vu;
      if (vu) {
        marExpo(o);
        K.pose(o.m, t, 0, 1);
        if (A && o.vu !== A.k) {
          o.vu = A.k;
          o.glow.material = glowM(new THREE.Color(marE(A.k) ? hc(marE(A.k)) : '#ffcf5a').getHex(), 0.5);
          o.glow.position.set(A.x, A.y + (marE(A.k) ? 0.75 : 0.4), A.z);
        }
        o.k += ((A ? 1 : 0) - o.k) * Math.min(1, dt * 5);
        o.glow.visible = o.k > 0.02;
        o.glow.scale.setScalar(1.4 + 0.5 * o.k + Math.sin(t * 2.2) * 0.08);
        o.glow.material.opacity = 0.5 * o.k;
      } else o.glow.visible = false;
    }
    // au Hall des éléments, les six autels suivent les maîtrises, l'autel regardé prend une lueur de sa couleur, le cœur palpite ; de loin, l'intérieur n'est pas dessiné
    if (u.elem) elemTick(u, g, t, dt);
    // (absence) au Sanctuaire, la lueur dorée quand le coffre du jour est prêt (lobby/sanctuaire.js)
    if (u.sanct) sanctTick(u, t);
    // à la Mine d'étoiles, le wagonnet suit la réserve d'or (sa charge et la plaque du heurtoir), le grand filon palpite ;
    // de loin (plus de 60 m), la galerie et la salle ne sont pas dessinées
    if (u.mineW) {
      const o = u.mineW,
        vu = Math.hypot(LB.x - g.position.x, LB.z - g.position.z) < 60;
      u.m.userData.nodes.dedans.visible = o.f.visible = vu;
      mineCharge(o);
      if (vu) o.f.material.opacity = 0.42 + 0.1 * Math.sin(t * 1.7) + 0.05 * Math.sin(t * 4.1);
    }
  }
  for (const G of LGAMES) {
    G.u.t.value = t;
    if (G.gl) G.gl.scale.setScalar(7.5 + Math.sin(t * 2.4) * 0.7);
  }
  for (const I of lIsles) {
    I.g.position.y = I.y + Math.sin(t * 0.35 + I.ph) * 1.6;
    I.g.rotation.y += dt * 0.02;
  }
  {
    const im = lmotes.im;
    for (let i = 0; i < lmotes.n; i++) {
      const b = lmotes.b[i];
      DUM.position.set(
        LB.x + b[0] + Math.sin(t * 0.3 + b[3]) * 1.5,
        LB.y + ((b[1] + t * 0.5 * b[4]) % 14) + 0.3 - 2,
        LB.z + b[2] + Math.cos(t * 0.25 + b[3]) * 1.5
      );
      DUM.rotation.set(t * b[4], t * 0.7, 0);
      DUM.scale.setScalar(b[4] * (0.6 + 0.4 * Math.sin(t * 2 + b[3] * 3)));
      DUM.updateMatrix();
      im.setMatrixAt(i, DUM.matrix);
    }
    im.instanceMatrix.needsUpdate = true;
  }
  lShootT -= dt;
  if (lShootT <= 0) {
    lShootT = 3 + Math.random() * 6;
    const S = lShoot.find(s => s.t <= 0);
    if (S) {
      const a = Math.random() * 6.28,
        r = 260,
        dir = a + 2 + Math.random();
      S.p = [Math.cos(a) * r, 150 + Math.random() * 120, Math.sin(a) * r];
      S.v = [Math.cos(dir) * 170, -55 - Math.random() * 40, Math.sin(dir) * 170];
      S.T = S.t = 0.9 + Math.random() * 0.6;
      S.m.visible = true;
    }
  }
  for (const S of lShoot)
    if (S.t > 0) {
      S.t -= dt;
      const u = 1 - S.t / S.T;
      S.m.position.set(S.p[0] + S.v[0] * u * S.T, S.p[1] + S.v[1] * u * S.T, S.p[2] + S.v[2] * u * S.T);
      S.m.material.opacity = Math.sin(u * 3.1416) * 0.9;
      const cy = Math.cos(LB.yaw),
        sy = Math.sin(LB.yaw),
        sx = S.v[0] * cy - S.v[2] * sy;
      S.m.material.rotation = Math.atan2(S.v[1], sx);
      if (S.t <= 0) S.m.visible = false;
    }
  // un message gardé plus de 2,2 s (toastT, posé après toast()) : la dernière annonce reste jusque-là, puis on n'y touche plus (annonce commune : #toast ne s'allume plus)
  if (toastT > 0) {
    if (toastT > 4) ath.prolonge(toastT);
    toastT = 0;
  }
  cbTick(dt, now);
  if (!window.__norender) {
    chauffeTick(dt); // (fluidité) shaders et images préparés avant d'être vus : lobby/chauffe.js
    rnRendre(dt); // (nouveau rendu) la chaîne de lobby/rendu.js sur l'île d'essai, sinon renderer.render(lob, lcam) comme avant
    // (ménage du 09/12) les chiffres du rendu de la scène, gardés pour le compteur DEV : renderer.info est remis à zéro à chaque rendu, et les petites vues (vignettes de la roue…) passent parfois après
    const RI = renderer.info.render;
    LRI.triangles = RI.triangles;
    LRI.calls = RI.calls;
  }
  window.__lframes = (window.__lframes || 0) + 1;
}
