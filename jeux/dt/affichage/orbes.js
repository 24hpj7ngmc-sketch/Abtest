// ===================== LES ORBES D'EFFET (chantier « effets ») : l'orbe dorée « ? » au sol =====================
// Même dessin que L'Île des Cinq : une orbe dorée avec « ? » sur une pastille sombre, un halo, un anneau doré au sol, une colonne de lumière dorée qui monte.
// S.orbes (règles, effets.js) : [{ id, x, y, z, t }] ; une vue par orbe, créée à son apparition et retirée à sa disparition (les matières et formes sont partagées :
// rien à libérer). Aucun tirage au hasard (la phase de chaque orbe vient de son numéro) : les images de test restent figées.
// Fournit : orbesInit (gfxInit), orbesFrame (gfxFrame).
const OB = { vues: new Map() };
function orbesInit() {
  const or = '#ffcf5a',
    c = document.createElement('canvas');
  c.width = c.height = 128;
  let g = c.getContext('2d');
  g.beginPath();
  g.arc(64, 64, 56, 0, 7);
  g.fillStyle = 'rgba(30,22,6,.93)';
  g.fill();
  g.lineWidth = 9;
  g.strokeStyle = or;
  g.stroke();
  g.fillStyle = or;
  g.font = '700 76px sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText('?', 64, 70);
  const h = document.createElement('canvas');
  h.width = h.height = 64;
  g = h.getContext('2d');
  const d = g.createRadialGradient(32, 32, 2, 32, 32, 32);
  d.addColorStop(0, 'rgba(255,214,110,.85)');
  d.addColorStop(1, 'rgba(255,214,110,0)');
  g.fillStyle = d;
  g.fillRect(0, 0, 64, 64);
  OB.ico = new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, fog: false });
  OB.halo = new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(h), transparent: true, depthWrite: false, fog: false });
  OB.col = new THREE.MeshBasicMaterial({
    color: 0xffcf5a,
    transparent: true,
    opacity: 0.22,
    depthWrite: false,
    side: THREE.DoubleSide,
    fog: false
  });
  OB.ring = new THREE.MeshBasicMaterial({ color: 0xffcf5a });
  OB.colG = new THREE.CylinderGeometry(0.55, 0.55, 26, 10, 1, true);
  OB.ringG = new THREE.TorusGeometry(1.25, 0.07, 6, 28);
}
function orbeVue(o) {
  const g = new THREE.Group(),
    col = new THREE.Mesh(OB.colG, OB.col),
    ring = new THREE.Mesh(OB.ringG, OB.ring),
    gl = new THREE.Sprite(OB.halo),
    ic = new THREE.Sprite(OB.ico);
  col.position.y = 13;
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 0.22;
  gl.scale.setScalar(4.6);
  ic.scale.setScalar(2.1);
  g.add(col);
  g.add(ring);
  g.add(gl);
  g.add(ic);
  g.userData = { ic, gl, ring, ph: (o.id * 2.1) % 6.28 };
  g.position.set(o.x, o.y, o.z);
  scene.add(g);
  return g;
}
function orbesFrame(S) {
  const now = G.time * 1000,
    vivantes = new Set();
  for (const o of S.orbes || []) {
    vivantes.add(o.id);
    let v = OB.vues.get(o.id);
    if (!v) OB.vues.set(o.id, (v = orbeVue(o)));
    const u = v.userData,
      y = 1.75 + Math.sin(now / 260 + u.ph) * 0.22;
    v.position.set(o.x, o.y, o.z);
    u.ic.position.y = y;
    u.gl.position.y = y;
    u.gl.scale.setScalar(4.6 + Math.sin(now / 170 + u.ph) * 0.7);
    u.ring.scale.setScalar(1 + Math.sin(now / 210 + u.ph) * 0.08);
    // les 6 dernières secondes : elle clignote
    v.visible = o.t > 6 || Math.sin(now / 70) > -0.2;
  }
  for (const [id, v] of OB.vues)
    if (!vivantes.has(id)) {
      scene.remove(v);
      OB.vues.delete(id);
    }
}
