// La ville comme carte GPS de l'appli de livraison (livraison/js/ville.js) : la page est dans un cadre, sans ses boutons.
// L'appli envoie la caméra, l'itinéraire et le scooter ; la ville les dessine et répond à chaque image, pour que les repères de l'appli restent collés au sol.
// Repère de l'appli : mètres depuis le magasin, x vers l'est, y vers le nord.
import * as THREE from 'three';
const X0 = 21.6, Z0 = -37.5, RL = 2400, PAS = 10; // le magasin dans la ville ; l'étendue et le pas de la grille des hauteurs

export function hote({ S, cam, V, PL, LOIN, vue, ciel, etoiles }) {
  const { xs, zs, H } = LOIN, n = xs.length, rang = (L, v) => { let a = 0, b = L.length - 1; while (b - a > 1) { const m = (a + b) >> 1; L[m] <= v ? (a = m) : (b = m); } return a; };
  // la hauteur du sol, en ville comme dans le paysage autour (mêmes triangles que le dessin)
  const haut = (x, z) => {
    if (x > PL.x0 && x < PL.x1 && z > PL.z0 && z < PL.z1) return V.haut(x, z);
    const i = rang(xs, x), j = rang(zs, z), u = Math.min(1, Math.max(0, (x - xs[i]) / (xs[i + 1] - xs[i]))), v = Math.min(1, Math.max(0, (z - zs[j]) / (zs[j + 1] - zs[j]))), k = j * n + i, a = H[k], d = H[k + n + 1];
    return (v > u ? a + (H[k + n] - a) * v + (d - H[k + n]) * u : a + (H[k + 1] - a) * u + (d - H[k + 1]) * v) / 10;
  };

  // l'itinéraire : un ruban posé sur le relief, un bord blanc dessous, et en transparence à travers les maisons
  const bleu = new THREE.BufferGeometry(), blanc = new THREE.BufferGeometry();
  const matiere = (couleur, ordre, o) => { const m = new THREE.Mesh(ordre % 2 ? blanc : bleu, new THREE.MeshBasicMaterial({ color: couleur, side: THREE.DoubleSide, fog: false, depthWrite: false, transparent: true, ...o })); m.renderOrder = ordre; m.frustumCulled = false; S.add(m); return m; };
  const traits = [matiere(0x1f9fe0, 20, { depthTest: false, opacity: 0.4 }), matiere(0xffffff, 21, { polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8 }), matiere(0x0a78c8, 22, { polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -16 })];
  let listes = [], large = 0;
  function ruban(g, w) {
    const p = [], t = [];
    for (const L of listes) {
      let debut = true;
      const pose = (x, z, nx, nz) => { for (const s of [-1, 1]) { const a = x + nx * w * s, b = z + nz * w * s; p.push(a, haut(a, b) + 0.35, b); } const k = p.length / 3 - 4; if (!debut) t.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); debut = false; };
      for (let i = 0; i + 1 < L.length; i++) {
        const [ax, ay] = L[i], [bx, by] = L[i + 1], l = Math.hypot(bx - ax, by - ay), m = Math.max(1, Math.ceil(l / 4));
        if (l < 0.01) continue;
        const nx = (by - ay) / l, nz = (bx - ax) / l;
        for (let q = 0; q <= m; q++) pose(ax + ((bx - ax) * q) / m + X0, Z0 - ay - ((by - ay) * q) / m, nx, nz);
      }
    }
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(p), 3));
    g.setIndex(t);
  }

  // le scooter : bleu et rouge, un peu plus gros que nature pour se voir de haut
  const scooter = new THREE.Group(), rouge = 0xd8142f, nuitB = 0x0a5f95, noir = 0x17191d;
  const piece = (g, c, x, y, z, rx = 0) => { const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: c, roughness: 0.5, transparent: true })); m.renderOrder = 24; m.position.set(x, y, z); m.rotation.x = rx; // après le trajet, sinon il le recouvre
    m.castShadow = true; scooter.add(m); return m; };
  const boite = (l, h, p) => new THREE.BoxGeometry(l, h, p), tube = (r, l) => new THREE.CapsuleGeometry(r, l, 3, 8);
  for (const z of [-0.68, 0.62]) piece(new THREE.CylinderGeometry(0.25, 0.25, 0.13, 14).rotateZ(Math.PI / 2), noir, 0, 0.25, z);
  piece(boite(0.36, 0.1, 0.75), nuitB, 0, 0.33, -0.05);
  piece(boite(0.4, 0.42, 0.72), nuitB, 0, 0.56, 0.5);
  piece(boite(0.42, 0.8, 0.09), nuitB, 0, 0.72, -0.5, 0.22);
  piece(boite(0.32, 0.1, 0.6), noir, 0, 0.81, 0.32);
  piece(boite(0.66, 0.05, 0.05), noir, 0, 1.12, -0.42);
  piece(boite(0.56, 0.52, 0.52), rouge, 0, 1.12, 0.82);
  piece(boite(0.58, 0.07, 0.54), 0xffffff, 0, 1.4, 0.82);
  piece(tube(0.2, 0.36), nuitB, 0, 1.2, 0.18, -0.12);
  piece(new THREE.SphereGeometry(0.19, 14, 10), rouge, 0, 1.68, 0.1);
  for (const s of [-1, 1]) { piece(tube(0.075, 0.42), noir, s * 0.17, 0.82, 0, 1.3); piece(tube(0.07, 0.36), noir, s * 0.17, 0.55, -0.24, 0.1); piece(tube(0.06, 0.42), nuitB, s * 0.27, 1.25, -0.12, 1.15); }
  const rond = (r0, r1, c, op) => { const m = new THREE.Mesh(new THREE.RingGeometry(r0, r1, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: op, depthTest: false, depthWrite: false, fog: false })); m.renderOrder = 23; m.position.y = 0.2; scooter.add(m); };
  rond(0, 2.1, 0x1f9fe0, 0.35); rond(2.1, 2.35, 0xffffff, 0.95);
  const pointe = new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array([-0.7, 0.2, -2.5, 0.7, 0.2, -2.5, 0, 0.2, -3.6]), 3)), new THREE.MeshBasicMaterial({ color: rouge, side: THREE.DoubleSide, transparent: true, depthTest: false, depthWrite: false, fog: false }));
  pointe.renderOrder = 23; scooter.add(pointe);
  scooter.rotation.order = 'YXZ'; scooter.visible = false; S.add(scooter);

  let etat = null, rendu = 0, images = 0, depuis = 0;
  addEventListener('message', e => {
    if (e.source !== parent || !e.data || !e.data.livraison) return;
    if (e.data.K) etat = e.data;
    if (e.data.route) { listes = e.data.route; large = 0; }
  });
  const dire = (m, t) => parent.postMessage({ ville: 1, ...m }, '*', t);
  document.head.insertAdjacentHTML('beforeend', '<style>body>:not(#vue){display:none!important}</style>');

  return {
    get heure() { return etat && etat.heure !== undefined ? etat.heure : 12; },
    // la page est prête : l'appli reçoit les hauteurs du sol, pour poser ses noms et ses repères
    pret() {
      const c = (2 * RL) / PAS + 1, g = new Float32Array(c * c);
      for (let j = 0; j < c; j++) for (let i = 0; i < c; i++) g[j * c + i] = haut(i * PAS - RL, j * PAS - RL);
      dire({ pret: 1, hauteurs: g, cote: c, pas: PAS, x0: -RL - X0, y0: RL + Z0 }, [g.buffer]);
    },
    // K : position de l'œil (x, y, z), cap (s, c), inclinaison (sp, cp), focale en points d'écran ; milieu : l'axe de la carte visible
    camera() {
      if (!etat) return;
      const { K, but, milieu, moi } = etat, L = innerWidth;
      cam.fov = (360 / Math.PI) * Math.atan(innerHeight / 2 / K.f);
      cam.position.set(K.x + X0, K.z, Z0 - K.y);
      cam.near = Math.min(8, Math.max(0.4, but.loin * 0.03));
      cam.up.set(K.s * K.sp, K.cp, -K.c * K.sp);
      cam.lookAt(cam.position.x + K.s * K.cp, cam.position.y - K.sp, cam.position.z - K.c * K.cp);
      cam.setViewOffset(L, innerHeight, L / 2 - milieu, 0, L, innerHeight);
      Object.assign(vue, { x: but.x + X0, y: but.z, z: Z0 - but.y, d: but.loin, az: -Math.atan2(K.s, K.c), el: Math.atan2(K.sp, K.cp) });
      ciel.position.copy(cam.position); etoiles.position.set(cam.position.x, 0, cam.position.z);
      // la largeur suit le zoom, par paliers
      const w = 2.1 * 1.25 ** Math.round(Math.log(Math.max(1, but.loin / 260)) / Math.log(1.25));
      if (w !== large) { large = w; ruban(bleu, w); ruban(blanc, w * 1.45); }
      scooter.visible = !!moi;
      if (moi) {
        const x = moi.x + X0, z = Z0 - moi.y, a = Math.sin(moi.cap), b = -Math.cos(moi.cap);
        scooter.position.set(x, haut(x, z) + 0.1, z);
        scooter.rotation.set(Math.atan2(haut(x + a * 2, z + b * 2) - haut(x - a * 2, z - b * 2), 4), -moi.cap, 0);
        scooter.scale.setScalar(2.8 * Math.max(1, but.loin / 170));
      }
    },
    // après chaque image : l'appli sait laquelle est à l'écran, et si le téléphone peine
    fin(t) {
      if (etat && etat.n !== rendu) { rendu = etat.n; dire({ n: rendu }); }
      if (!depuis) depuis = t;
      images++;
      if (t - depuis > 4000) { dire({ cadence: (images * 1000) / (t - depuis) }); depuis = t; images = 0; }
    }
  };
}
