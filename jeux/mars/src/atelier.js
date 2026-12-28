// Dans le programme à part (Worker, lancé par scene.js) : préparer le requin et le dragon de l'Atelier sans figer l'image, puis envoyer leurs triangles au jeu.
const nu = class {},
  T3 = {
    BufferGeometry: class {
      constructor() {
        this.a = {};
      }
      setAttribute(k, v) {
        this.a[k[0]] = v;
      }
    },
    BufferAttribute: function (a) {
      return a;
    },
    MeshLambertMaterial: nu,
    MeshPhongMaterial: nu,
    MeshBasicMaterial: nu
  };
K.init(T3);
for (const nom of ['mars.requin', 'mars.dragon']) {
  const r = MODELS[nom](),
    p = K.prep(r, r.bake || {}),
    L = [];
  for (const q of p.parts)
    for (const c in q.gs) {
      q.gs[c] = q.gs[c].a;
      for (const x of ['p', 'n', 'c']) L.push(q.gs[c][x].buffer);
    }
  RENDRE({ nom, p: { parts: p.parts, min: p.min, max: p.max, tris: p.tris, petit: p.petit } }, L);
}
