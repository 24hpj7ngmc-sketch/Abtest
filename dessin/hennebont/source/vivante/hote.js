// La ville comme carte GPS de l'appli de livraison (livraison/js/ville.js) : la page est dans un cadre, avec seulement ses boutons pour tourner et zoomer.
// L'appli envoie l'itinéraire, le scooter et où regarder ; la caméra et les gestes sont ceux de la page, et chaque image renvoie sa vue, pour que les repères de l'appli restent collés au sol.
// Repère de l'appli : mètres depuis le magasin, x vers l'est, y vers le nord.
import * as THREE from 'three';
const X0 = 21.6, Z0 = -37.5, PAS = 20; // le magasin dans la ville ; le pas de la grille des hauteurs

export function hote({ S, cam, PAYS, vue, ciel, mene }) {
  const { haut, bords } = PAYS; // la hauteur du sol, en ville comme dans tout le pays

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

  const livreur = { genre: 'scooter', vu: false, x: 0, y: 0, z: 0, ry: 0 }, dir = new THREE.Vector3();
  // un doigt a pris la vue (glisser ou toucher), jusqu'au prochain ordre de l'appli
  let pris = false, appui = null;
  addEventListener('pointerdown', e => { appui = [e.clientX, e.clientY]; });
  addEventListener('pointermove', e => { if (appui && Math.hypot(e.clientX - appui[0], e.clientY - appui[1]) > 9) pris = true; });
  addEventListener('pointerup', () => { if (appui) pris = true; appui = null; });
  addEventListener('gesturestart', e => e.preventDefault(), { passive: false });
  document.body.classList.add('livraison');
  let etat = null, ordre = null, cadrage = '', images = 0, depuis = 0;
  addEventListener('message', e => {
    if (e.source !== parent || !e.data || !e.data.livraison) return;
    if (e.data.milieu) { etat = e.data; document.body.style.setProperty('--bas', etat.bas + 'px'); }
    if (e.data.ordre) ordre = e.data.ordre;
    if (e.data.route) { listes = e.data.route; large = 0; }
  });
  const dire = (m, t) => parent.postMessage({ ville: 1, ...m }, '*', t);
  document.head.insertAdjacentHTML('beforeend', '<style>body>:not(#vue):not(#mains){display:none!important}</style>');

  return {
    get heure() { return etat && etat.heure !== undefined ? etat.heure : 12; },
    // la page est prête : l'appli reçoit les hauteurs du sol, pour poser ses noms et ses repères
    pret() {
      const [x0, x1, z0, z1] = bords, c = Math.ceil(Math.max(x1 - x0, z1 - z0) / PAS) + 1, g = new Float32Array(c * c);
      for (let j = 0; j < c; j++) for (let i = 0; i < c; i++) g[j * c + i] = haut(x0 + i * PAS, z0 + j * PAS);
      dire({ pret: 1, hauteurs: g, cote: c, pas: PAS, x0: x0 - X0, y0: Z0 - z0 }, [g.buffer]);
    },
    // la caméra est celle de la page (camera, voler, suivre) ; ici, seulement le cadrage entre les panneaux et le scooter à suivre
    avant() {
      if (!etat) return;
      const { milieu, sy, moi } = etat, L = innerWidth, H = innerHeight, cle = [milieu, sy, L, H].join();
      if (cle !== cadrage) { cadrage = cle; cam.setViewOffset(L, H, L / 2 - milieu, (0.5 - sy) * H, L, H); }
      livreur.vu = scooter.visible = !!moi;
      if (moi) {
        const x = moi.x + X0, z = Z0 - moi.y, a = Math.sin(moi.cap), b = -Math.cos(moi.cap);
        Object.assign(livreur, { x, z, y: haut(x, z), ry: Math.PI - moi.cap });
        scooter.position.set(x, livreur.y + 0.1, z);
        scooter.rotation.set(Math.atan2(haut(x + a * 2, z + b * 2) - haut(x - a * 2, z - b * 2), 4), -moi.cap, 0);
        scooter.scale.setScalar(Math.max(1.4, vue.d / 45));
      }
      const o = ordre; ordre = null;
      if (o) pris = false;
      if (o && o.suivre && moi) { mene.tourne(0); mene.suivre(livreur); }
      else if (o && o.voler) {
        const { x, y, loin, cap, ms } = o.voler;
        mene.suivre(null);
        // la focale de la page n'est pas celle de la carte simple : même largeur à l'écran
        mene.voler({ x: x + X0, z: Z0 - y, d: (loin * H) / (2 * 575 * Math.tan((cam.fov * Math.PI) / 360)), az: cap === undefined ? vue.az : -cap + Math.round((vue.az + cap) / (2 * Math.PI)) * 2 * Math.PI }, ms / 1000);
      }
    },
    // la vue de cette image, pour les noms et les repères de l'appli
    apres() {
      ciel.position.copy(cam.position);
      // la largeur du trajet suit le zoom, par paliers
      const w = 2.1 * 1.25 ** Math.round(Math.log(Math.max(1, vue.d / 260)) / Math.log(1.25));
      if (w !== large) { large = w; ruban(bleu, w); ruban(blanc, w * 1.45); }
      if (!etat) return;
      cam.getWorldDirection(dir);
      const cp = Math.hypot(dir.x, dir.z) || 1e-6;
      dire({
        K: { x: cam.position.x - X0, y: Z0 - cam.position.z, z: cam.position.y, s: dir.x / cp, c: -dir.z / cp, sp: -dir.y, cp, f: innerHeight / 2 / Math.tan((cam.fov * Math.PI) / 360), cy: etat.sy * innerHeight },
        but: { x: vue.x - X0, y: Z0 - vue.z, loin: vue.d }, libre: pris && (mene.suivi() !== livreur || Math.abs(mene.tourne()) > 0.1)
      });
    },
    perdue() { dire({ perdue: 1 }); },
    // après chaque image : l'appli sait laquelle est à l'écran, et si le téléphone peine
    fin(t) {
      if (!depuis) depuis = t;
      images++;
      if (t - depuis > 4000) { dire({ cadence: (images * 1000) / (t - depuis) }); depuis = t; images = 0; }
    }
  };
}
