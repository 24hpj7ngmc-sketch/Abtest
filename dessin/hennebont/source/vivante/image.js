// L'image finale : ombres dans les creux, lumière qui bave, flou de maquette au loin et tout près, couleurs de cinéma.
// niveau 2 : tout ; 1 : sans les ombres des creux ; 0 : image directe (téléphone qui peine).
import * as THREE from 'three';
export function image(R) {
  const cam2 = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), sc = new THREE.Scene(), g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
  const tri = new THREE.Mesh(g); tri.frustumCulled = false; sc.add(tri);
  const T = (type, o = {}) => new THREE.WebGLRenderTarget(4, 4, { type, depthBuffer: false, ...o });
  const plein = T(THREE.HalfFloatType, { depthBuffer: true, samples: 4 }); plein.depthTexture = new THREE.DepthTexture(4, 4, THREE.UnsignedIntType);
  const creux = T(THREE.UnsignedByteType), creux2 = T(THREE.UnsignedByteType), D = [0, 1, 2, 3].map(() => T(THREE.HalfFloatType)), M = [0, 1, 2].map(() => T(THREE.HalfFloatType));
  const passe = (frag, u) => new THREE.ShaderMaterial({ uniforms: Object.fromEntries(Object.entries(u).map(([k, v]) => [k, { value: v }])), depthTest: false, depthWrite: false, toneMapped: false, vertexShader: 'varying vec2 u; void main(){ u = position.xy * .5 + .5; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: 'varying vec2 u;\n' + frag });
  const V2 = () => new THREE.Vector2(), LOIN = 'float loin(vec2 p){ float z = texture2D(prof, p).r; return near * far / (far - z * (far - near)); }\n';
  // les creux : on compare la profondeur autour de chaque point
  const mCreux = passe('uniform sampler2D prof; uniform float near, far, tan2, asp, rayon; uniform vec2 px;\n' + LOIN + `vec3 pos(vec2 p){ float z = loin(p); return vec3((p * 2. - 1.) * vec2(asp, 1.) * tan2 * z, -z); }
void main(){ vec3 c = pos(u); if (-c.z > far * .5) { gl_FragColor = vec4(1.); return; }
 vec3 a = pos(u + vec2(px.x, 0.)) - c, b = c - pos(u - vec2(px.x, 0.)), e = pos(u + vec2(0., px.y)) - c, f = c - pos(u - vec2(0., px.y));
 vec3 n = normalize(cross(abs(a.z) < abs(b.z) ? a : b, abs(e.z) < abs(f.z) ? e : f));
 float r = clamp(rayon / (-c.z * tan2 * 2.), px.y * 3., .09), t = fract(52.98 * fract(dot(gl_FragCoord.xy, vec2(.0671, .00584)))) * 6.283, o = 0.;
 for (int i = 0; i < 10; i++) { float k = (float(i) + .5) / 10., an = t + float(i) * 2.4; vec3 d = pos(u + vec2(cos(an) / asp, sin(an)) * r * sqrt(k)) - c; float l = length(d); o += max(0., dot(n, d) / (l + .001) - .06) * smoothstep(rayon * 2.6, rayon * .6, l); }
 gl_FragColor = vec4(vec3(clamp(1. - o * .24, 0., 1.)), 1.); }`, { prof: plein.depthTexture, near: 1, far: 100, tan2: 1, asp: 1, rayon: 3, px: V2() });
  const mLisse = passe('uniform sampler2D t; uniform vec2 px; void main(){ float s = 0.; for (int i = -1; i < 3; i++) for (int j = -1; j < 3; j++) s += texture2D(t, u + (vec2(float(i), float(j)) - .5) * px).r; gl_FragColor = vec4(vec3(s / 16.), 1.); }', { t: creux.texture, px: V2() });
  const mBas = passe('uniform sampler2D t; uniform vec2 px; void main(){ vec3 s = texture2D(t, u).rgb * 4.; s += texture2D(t, u + px * vec2(1., 1.)).rgb + texture2D(t, u + px * vec2(-1., 1.)).rgb + texture2D(t, u + px * vec2(1., -1.)).rgb + texture2D(t, u - px).rgb; gl_FragColor = vec4(min(s / 8., vec3(40.)), 1.); }', { t: null, px: V2() });
  const mHaut = passe('uniform sampler2D t, d; uniform vec2 px; uniform float k; void main(){ vec3 s = vec3(0.); s += texture2D(t, u + px * vec2(2., 0.)).rgb + texture2D(t, u - px * vec2(2., 0.)).rgb + texture2D(t, u + px * vec2(0., 2.)).rgb + texture2D(t, u - px * vec2(0., 2.)).rgb; s += 2. * (texture2D(t, u + px).rgb + texture2D(t, u - px).rgb + texture2D(t, u + px * vec2(1., -1.)).rgb + texture2D(t, u + px * vec2(-1., 1.)).rgb); gl_FragColor = vec4(mix(texture2D(d, u).rgb, s / 12., k), 1.); }', { t: null, d: null, px: V2(), k: 0.6 });
  const mFin = passe('uniform sampler2D t, flou, lueur, cr, prof; uniform float near, far, net, maquette, ao, nuit, expo; uniform vec2 soleil; uniform vec3 csol; uniform float rayons;\n' + LOIN + `vec3 aces(vec3 c){ c *= expo; c = mat3(.59719,.07600,.02840,.35458,.90834,.13383,.04823,.01566,.83777) * c; c = (c * (c + .0245786) - .000090537) / (c * (.983729 * c + .4329510) + .238081); return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602) * c, 0., 1.); }
void main(){ vec3 c = texture2D(t, u).rgb; float z = loin(u), o = mix(1., texture2D(cr, u).r, ao * smoothstep(1400., 300., z)); c *= mix(vec3(.16, .17, .22) + .0, vec3(1.), o);
 vec3 f = texture2D(flou, u).rgb; float q = maquette * smoothstep(.0, 1., abs(z - net) / net * 1.15 - .35); c = mix(c, f, clamp(q, 0., .92));
 vec3 l = texture2D(lueur, u).rgb; c += max(l - mix(1.2, .5, nuit), 0.) * mix(.35, .5, nuit) + l * .035;
 if (rayons > 0.) { vec2 d = (soleil - u) / 14.; float s = 0.; vec2 p = u; for (int i = 0; i < 14; i++) { p += d; s += step(far * .45, loin(clamp(p, 0., 1.))) * (1. - float(i) / 16.); } c += csol * s / 14. * rayons * smoothstep(1.1, 0., distance(u, soleil)); }
 c = aces(c); float g = dot(c, vec3(.3, .59, .11)); c = mix(vec3(g), c, 1.13); c = mix(c, c * c * (3. - 2. * c), .28); c *= mix(vec3(.97, .99, 1.04), vec3(1.03, 1., .96), g);
 float v = length((u - .5) * vec2(.9, 1.)); c *= 1. - .34 * smoothstep(.42, .85, v);
 c = mix(c * 12.92, 1.055 * pow(max(c, 0.), vec3(1. / 2.4)) - .055, step(.0031308, c)); c += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5) - .5) / 200.;
 gl_FragColor = vec4(c, 1.); }`, { t: plein.texture, flou: M[1].texture, lueur: M[0].texture, cr: creux2.texture, prof: plein.depthTexture, near: 1, far: 100, net: 100, maquette: 0, ao: 1, nuit: 0, expo: 1, soleil: V2(), csol: new THREE.Vector3(), rayons: 0 });
  const joue = (m, cible) => { tri.material = m; R.setRenderTarget(cible); R.render(sc, cam2); };
  const taille = V2(), voir = new THREE.Vector3();
  let W = 0, H = 0;
  const self = {
    niveau: 2,
    dessiner(S, cam, o) {
      if (!self.niveau) { R.setRenderTarget(null); R.render(S, cam); return; }
      R.getDrawingBufferSize(taille);
      if (taille.x !== W || taille.y !== H) { W = taille.x; H = taille.y; plein.setSize(W, H); const w = k => Math.max(2, Math.round(W / k)), h = k => Math.max(2, Math.round(H / k)); creux.setSize(w(2), h(2)); creux2.setSize(w(2), h(2)); D.forEach((d, i) => d.setSize(w(2 << i), h(2 << i))); M.forEach((d, i) => d.setSize(w(2 << i), h(2 << i))); }
      const tm = R.toneMapping, ex = R.toneMappingExposure;
      R.toneMapping = THREE.NoToneMapping; // la couleur finale se règle à la fin
      R.setRenderTarget(plein); R.render(S, cam);
      const auto = R.shadowMap.autoUpdate; R.shadowMap.autoUpdate = false;
      const u = mFin.uniforms, tan2 = Math.tan((cam.fov * Math.PI) / 360);
      if (self.niveau > 1) { Object.assign(mCreux.uniforms, {}); const c = mCreux.uniforms; c.near.value = cam.near; c.far.value = cam.far; c.tan2.value = tan2; c.asp.value = cam.aspect; c.rayon.value = Math.min(9, Math.max(0.9, o.net * 0.03)); c.px.value.set(1 / W, 1 / H).multiplyScalar(1.5); joue(mCreux, creux); mLisse.uniforms.px.value.set(2 / W, 2 / H); joue(mLisse, creux2); }
      let s = plein; for (const d of D) { mBas.uniforms.t.value = s.texture; mBas.uniforms.px.value.set(1 / s.width, 1 / s.height); joue(mBas, d); s = d; }
      for (let i = 2; i >= 0; i--) { const h = i === 2 ? D[3] : M[i + 1]; mHaut.uniforms.t.value = h.texture; mHaut.uniforms.d.value = D[i].texture; mHaut.uniforms.px.value.set(0.5 / h.width, 0.5 / h.height); mHaut.uniforms.k.value = i ? 0.7 : 0.75; joue(mHaut, M[i]); }
      u.near.value = cam.near; u.far.value = cam.far; u.net.value = o.net; u.maquette.value = o.maquette; u.ao.value = self.niveau > 1 ? 1 : 0; u.nuit.value = o.nuit; u.expo.value = ex / 0.6;
      voir.copy(cam.position).addScaledVector(o.astre, 1000).project(cam);
      u.soleil.value.set(voir.x * 0.5 + 0.5, voir.y * 0.5 + 0.5); u.rayons.value = voir.z < 1 && Math.abs(voir.x) < 1.5 && Math.abs(voir.y) < 1.5 ? 0.22 * (1 - o.nuit) : 0; u.csol.value.set(o.coul.r, o.coul.g, o.coul.b);
      joue(mFin, null);
      R.shadowMap.autoUpdate = auto; R.toneMapping = tm;
    }
  };
  return self;
}
