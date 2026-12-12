// [lobby/vitrine.js] La vitrine 3D des halls (VITRINE) : un héros entier, une arme seule ou un héros avec son arme en main, posé sur un socle lumineux à la couleur de son élément, qui tourne tout seul et que le doigt fait pivoter. Un seul contexte WebGL (celui du jeu), le lobby est figé tant qu'elle est ouverte.
// ---- la vitrine 3D
// VITRINE.ouvrir(cadre, quoi) : cadre = un div du panneau (taille fixée par la page) ; quoi = { type: 'heros' | 'arme' | 'duo', heros: 'ondine' (ou la clé 'eau'), el: 'eau' | 'neutre', arme: 'sniper', elArme: 'feu', gris: false }
// (facultatif : quoi.angle = l'angle de départ en radians, pour les tests)
// VITRINE.changer(quoi) : change ce qui est montré sans fermer (l'angle reste) ; VITRINE.fermer() : tout est libéré ; VITRINE.ouverte : vrai tant qu'elle est ouverte
// Comment : le renderer du jeu dessine la vitrine à la taille du cadre, l'image est copiée aussitôt dans un canvas 2D du cadre ; le lobby, lui, est figé (lobbyTick rend la main à VITRINE.tick) et son dernier
// dessin est gardé dans un second canvas 2D posé par-dessus le canvas du jeu (le canvas WebGL n'a plus la taille de l'écran tant que la vitrine est ouverte). À la fermeture, tout est retiré, le jeu reprend sa taille.
const VITRINE = (() => {
  const TOUR = 12, // secondes pour un tour, au repos
    REPRISE = 2.5, // secondes sans doigt avant que la rotation reprenne
    FOND = 0x0b2230,
    NOMS = { braise: 'feu', roc: 'terre', sylve: 'bois', volt: 'elec', ondine: 'eau', zephyr: 'vent' };
  let V = null;
  // 'ondine', 'Ondine', 'eau' → 'eau' ; ce qui est inconnu → Braise
  const heroCle = h => {
    const s = String(h || '')
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .toLowerCase();
    return HEROS.includes(s) ? s : NOMS[s] || 'feu';
  };
  const elCle = e => (e === 'neutre' || HEROS.includes(e) ? e : 'neutre');
  const colEl = e => (K.EL[e] || K.EL.neutre).main;
  // ce qui est montré : { type, heros (clé), el, arme, elArme, gris }
  function norme(q, ancien) {
    const o = Object.assign(
      {},
      ancien || { type: 'heros', heros: 'feu', el: 'neutre', arme: 'pistolet', elArme: 'neutre', gris: false },
      q || {}
    );
    o.type = o.type === 'arme' || o.type === 'duo' || o.type === 'libre' ? o.type : 'heros'; // (le livre, lot 4) 'libre' : un modèle donné par quoi.fab (mon perso)
    o.heros = heroCle(o.heros);
    o.el = elCle(o.el);
    o.arme = ARMES.includes(o.arme) ? o.arme : 'pistolet';
    o.elArme = elCle(o.elArme);
    o.gris = !!o.gris;
    if (typeof o.angle !== 'number') delete o.angle;
    return o;
  }
  // le modèle : un groupe dont l'origine est au centre du pied (héros) ou au centre de l'arme, et sa mesure
  function fabrique(q) {
    const g = new THREE.Group();
    let m, pr, half, hauteur, y0, tourne;
    if (q.type === 'libre' && typeof q.fab === 'function') {
      // (le livre, lot 4) un personnage du kit (il regarde vers −Z, comme un villageois) : mon perso, à la création et au Hall des héros
      m = q.fab();
      pr = m.userData.prep;
      const s = pr.scale || 1;
      g.add(m);
      hauteur = Math.max(pr.max[1] * s, q.haut || 0);
      half = Math.max(0.5, Math.hypot(pr.max[0] - pr.min[0], pr.max[2] - pr.min[2]) * s * 0.42);
      y0 = 0;
      tourne = { m };
      return { g, m, half, hauteur, y0, tourne };
    }
    if (q.type === 'arme') {
      m = mdlOf('arm.expo', { a: q.arme, el: q.elArme }, q.arme + '|' + q.elArme, { cast: false, recv: false });
      pr = m.userData.prep;
      const lg0 = Math.max(0.2, Math.max(pr.max[2] - pr.min[2], pr.max[0] - pr.min[0])),
        s = Math.min(2.6, 1.15 / lg0),
        cx = ((pr.min[0] + pr.max[0]) / 2) * s,
        cz = ((pr.min[2] + pr.max[2]) / 2) * s,
        lg = (pr.max[2] - pr.min[2]) * s,
        ht = (pr.max[1] - pr.min[1]) * s;
      // à une taille qui tient dans le cadre (le modèle en main est petit), posée sur le socle, long côté en travers : à l'angle 0 on la voit de profil
      m.scale.setScalar(s);
      m.position.set(-cx, -pr.min[1] * s + 0.12, -cz);
      const pv = new THREE.Group();
      pv.add(m);
      pv.rotation.y = Math.PI / 2;
      g.add(pv);
      half = Math.max(lg, (pr.max[0] - pr.min[0]) * s) / 2;
      hauteur = ht + 0.12;
      y0 = 0;
      tourne = null;
    } else {
      const eh = q.gris ? 'neutre' : q.el,
        duo = q.type === 'duo';
      m = mdlOf(duo ? 'hero.avatar.arme' : 'hero.avatar', avCtx(q.heros, eh), avKey(q.heros, eh), {
        cast: false,
        recv: false
      });
      pr = m.userData.prep;
      const s = pr.scale || 1;
      g.add(m);
      hauteur = pr.max[1] * s;
      half = Math.max(0.5, Math.hypot(pr.max[0] - pr.min[0], pr.max[2] - pr.min[2]) * s * 0.42);
      y0 = 0;
      tourne = { m };
      if (duo) {
        // l'arme en main, comme chez un coéquipier (avMake)
        const N = m.userData.nodes,
          vis = new THREE.Group(),
          gun = armeInst(q.arme, q.gris ? 'neutre' : q.elArme, eh).g;
        N.armL.rotation.order = N.armR.rotation.order = 'YXZ';
        vis.position.set(0.12, 1.4, 0);
        gun.scale.setScalar(0.9);
        gun.position.set(0.07, -0.06, -0.42);
        vis.add(gun);
        m.add(vis);
        tourne.N = N;
        half = Math.max(half, 0.95);
      }
      g.rotation.y = Math.PI;
    }
    return { g, m, half, hauteur, y0, tourne };
  }
  // la caméra : tout le modèle (et son socle) tient dans le cadre, de la tête aux pieds, quel que soit l'angle
  function cadrage() {
    const c = V.cam,
      fov = c.fov * (Math.PI / 180),
      R = Math.max(V.mod.half, 0.62) * 1.04,
      H = V.mod.hauteur + 0.12,
      dv = (H / 2 + 0.05) / Math.tan(fov / 2),
      dh = R / (Math.tan(fov / 2) * c.aspect),
      d = Math.max(dv, dh) + R,
      cy = H / 2 - 0.05,
      el = (11 * Math.PI) / 180;
    c.position.set(0, cy + d * Math.sin(el), d * Math.cos(el));
    c.lookAt(0, cy, 0);
    c.updateMatrixWorld();
  }
  function teinte() {
    const q = V.q,
      e = q.gris ? 'neutre' : q.type === 'arme' ? q.elArme : q.el,
      c = typeof q.coul === 'number' ? q.coul : colEl(e);
    V.socle.material.color.setHex(K.mix(c, 0x000000, 0.45));
    V.anneau.material.color.setHex(c);
    V.lueur.material.color.setHex(c);
    V.cv.style.filter = q.gris ? 'grayscale(1) brightness(0.55)' : '';
  }
  function monte() {
    if (V.mod) V.pivot.remove(V.mod.g);
    V.mod = fabrique(V.q);
    V.pivot.add(V.mod.g);
    cadrage();
    teinte();
  }
  function ecoute(el, ev, f, opt) {
    el.addEventListener(ev, f, opt);
    V.ecouteurs.push([el, ev, f, opt]);
  }
  function ouvrir(cadre, quoi) {
    fermer();
    if (!cadre || !cadre.appendChild) return false;
    const cv = document.createElement('canvas'),
      scene = new THREE.Scene(),
      cam = new THREE.PerspectiveCamera(30, 1, 0.1, 60),
      pivot = new THREE.Group();
    // le dernier dessin du lobby, gardé tel quel par-dessus le canvas du jeu (qui va changer de taille)
    const fige = document.createElement('canvas');
    renderer.render(lob, lcam);
    fige.width = canvas.width;
    fige.height = canvas.height;
    fige.getContext('2d').drawImage(renderer.domElement, 0, 0);
    fige.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;display:block;pointer-events:none';
    canvas.parentNode.insertBefore(fige, canvas.nextSibling);
    cv.style.cssText =
      'display:block;width:100%;height:100%;touch-action:none;-webkit-user-select:none;user-select:none';
    cadre.appendChild(cv);
    scene.background = new THREE.Color(FOND);
    const socle = new THREE.Mesh(
        new THREE.CylinderGeometry(0.5, 0.56, 0.07, 36),
        new THREE.MeshBasicMaterial({ color: 0x555555 })
      ),
      anneau = new THREE.Mesh(
        new THREE.CylinderGeometry(0.52, 0.52, 0.012, 36),
        new THREE.MeshBasicMaterial({ color: 0xffffff })
      ),
      lueur = new THREE.Mesh(
        new THREE.PlaneGeometry(2.6, 2.6),
        new THREE.MeshBasicMaterial({
          map: glowT,
          color: 0xffffff,
          transparent: true,
          opacity: 0.85,
          blending: THREE.AdditiveBlending,
          depthWrite: false
        })
      );
    socle.position.y = -0.035;
    anneau.position.y = 0.002;
    lueur.rotation.x = -Math.PI / 2;
    lueur.position.y = 0.004;
    lueur.renderOrder = 2;
    for (const o of [new THREE.HemisphereLight(0xffffff, 0x5d6a78, 0.95), socle, anneau, lueur, pivot]) scene.add(o);
    const dl = new THREE.DirectionalLight(0xffffff, 0.75);
    dl.position.set(2.2, 3.6, 3);
    scene.add(dl);
    V = {
      cadre,
      cv,
      fige,
      g2: cv.getContext('2d'),
      scene,
      cam,
      pivot,
      socle,
      anneau,
      lueur,
      q: norme(quoi),
      mod: null,
      ang: -0.35,
      repos: 0,
      doigt: -1,
      x: 0,
      t: 0,
      w: 0,
      h: 0,
      cache: 0,
      ecouteurs: [],
      pr0: renderer.getPixelRatio()
    };
    const stop = e => {
      e.stopPropagation();
    };
    ecoute(cv, 'pointerdown', e => {
      stop(e);
      e.preventDefault();
      if (V.doigt >= 0) return;
      V.doigt = e.pointerId;
      V.x = e.clientX;
      V.repos = REPRISE;
      try {
        cv.setPointerCapture(e.pointerId);
      } catch (_) {}
    });
    ecoute(cv, 'pointermove', e => {
      stop(e);
      if (e.pointerId !== V.doigt) return;
      e.preventDefault();
      V.ang += (e.clientX - V.x) * 0.013;
      V.x = e.clientX;
      V.repos = REPRISE;
    });
    const fin = e => {
      stop(e);
      if (e.pointerId !== V.doigt) return;
      V.doigt = -1;
      V.repos = REPRISE;
    };
    ecoute(cv, 'pointerup', fin);
    ecoute(cv, 'pointercancel', fin);
    ecoute(cv, 'lostpointercapture', fin);
    // rien ne passe dessous : ni défilement, ni clic, ni les gestes de la caméra du jeu
    for (const ev of [
      'touchstart',
      'touchmove',
      'touchend',
      'mousedown',
      'mousemove',
      'mouseup',
      'click',
      'wheel',
      'contextmenu'
    ])
      ecoute(
        cv,
        ev,
        e => {
          stop(e);
          if (e.cancelable) e.preventDefault();
        },
        { passive: false }
      );
    if (typeof V.q.angle === 'number') V.ang = V.q.angle;
    monte();
    tick(0, performance.now());
    return true;
  }
  function changer(quoi) {
    if (!V) return false;
    const a = V.q;
    V.q = norme(quoi, a);
    const b = V.q;
    if (quoi && typeof quoi.angle === 'number') V.ang = quoi.angle;
    if (
      a.type !== b.type ||
      a.heros !== b.heros ||
      a.el !== b.el ||
      a.arme !== b.arme ||
      a.elArme !== b.elArme ||
      a.gris !== b.gris ||
      a.cle !== b.cle
    )
      monte();
    tick(0, performance.now());
    return true;
  }
  function fermer() {
    if (!V) return;
    const v = V;
    V = null;
    for (const [el, ev, f, opt] of v.ecouteurs) el.removeEventListener(ev, f, opt);
    for (const o of [v.socle, v.anneau, v.lueur]) {
      o.geometry.dispose();
      o.material.dispose();
    }
    if (v.cv.parentNode) v.cv.parentNode.removeChild(v.cv);
    v.cv.width = v.cv.height = 1;
    if (v.fige.parentNode) v.fige.parentNode.removeChild(v.fige);
    v.fige.width = v.fige.height = 1;
    for (const o of v.scene.children.slice()) v.scene.remove(o);
    // le canvas du jeu reprend sa taille (la boucle le refait aussi, à la prochaine image)
    renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
    if (canvas.clientHeight) aspect = canvas.clientWidth / canvas.clientHeight;
  }
  // à chaque image du lobby figé : rotation, pose, dessin, copie dans le canvas du cadre
  function tick(dt, now) {
    if (!V) return;
    const cadre = V.cadre,
      cw = Math.round(cadre.clientWidth),
      ch = Math.round(cadre.clientHeight);
    // le cadre a disparu (panneau fermé sans fermer la vitrine) : on libère tout, le lobby reprend
    if (!cadre.isConnected || !cadre.getClientRects().length) {
      V.cache += dt || 0.016;
      if (!cadre.isConnected || V.cache > 1.5) fermer();
      return;
    }
    V.cache = 0;
    if (!cw || !ch) return;
    const pr = V.pr0;
    if (cw !== V.w || ch !== V.h) {
      V.w = cw;
      V.h = ch;
      V.cv.width = Math.round(cw * pr);
      V.cv.height = Math.round(ch * pr);
      renderer.setSize(cw, ch, false);
      V.cam.aspect = cw / ch;
      V.cam.updateProjectionMatrix();
      cadrage();
    }
    V.t += dt;
    if (V.doigt < 0) {
      if (V.repos > 0) V.repos -= dt;
      else V.ang += ((Math.PI * 2) / TOUR) * dt;
    }
    V.pivot.rotation.y = V.ang;
    const T = V.mod.tourne;
    if (T) {
      K.pose(T.m, V.t, 0, 0.12);
      if (T.N) {
        T.N.armR.rotation.set(1.39, 0.25, 0);
        T.N.armL.rotation.set(1.45, -0.62, 0);
      }
    }
    renderer.render(V.scene, V.cam);
    V.g2.drawImage(renderer.domElement, 0, 0, V.cv.width, V.cv.height);
  }
  // pour les tests : ce que la vitrine tient en ce moment
  const diag = () => ({
    ouverte: !!V,
    ecouteurs: V ? V.ecouteurs.length : 0,
    objets: V ? V.scene.children.length : 0,
    angle: V ? V.ang : 0,
    doigt: V ? V.doigt >= 0 : false,
    repos: V ? V.repos : 0,
    quoi: V ? Object.assign({}, V.q) : null,
    canvas: document.querySelectorAll('canvas').length
  });
  return {
    ouvrir,
    changer,
    fermer,
    tick,
    diag,
    get ouverte() {
      return !!V;
    }
  };
})();
