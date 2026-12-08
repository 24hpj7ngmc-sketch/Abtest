// [lobby/base.js] L'Île céleste, le lobby : sa scène à part (ciel, nuages, lumière, caméra), étiquettes, îlots lointains ; VISIT (visite chez un autre joueur).
// ---------- l'Île céleste : le lobby. Chaque joueur y bâtit son village, sculpte son relief, et part de là pour les mini-jeux ----------
// Une scène à part (sa lumière, son ciel, sa caméra). On s'y promène avec les mêmes commandes que dans les mini-jeux.
// VISIT : en visite sur l'île d'un autre joueur, save.vil et save.evo sont ceux de l'hôte le temps de la visite ; les siens attendent dans VISIT.mine. Voir « LE LOBBY À PLUSIEURS ».
const VISIT = (window.__visit = { on: false, mine: null, peer: '', nom: '' });
// CREW (V16.1, lobby/crew.js) : on = sur l'île d'un autre par le serveur (crew ou invité ; VISIT.on est vrai aussi, la sauvegarde du joueur n'est jamais touchée) ; home = chez soi, son île a un code et ses données sont là ;
// caisse = l'or commun ; role = chef | adjoint | membre | invite (crew céleste : un invité n'est pas membre) ; code, ile, membres, dons, caisse décrivent l'île où l'on est (la sienne chez soi)
// simMembres (outil DEV « Simuler 5 membres dans mon crew ») : [{ u, nom, depuis }] ajoutés aux étages du palais chez soi seulement (palaisEtages)
const CREW = (window.__crew = {
  on: false,
  home: false,
  code: '',
  role: '',
  ile: null,
  caisse: 0,
  az: 0, // (ressources) l'Alzium et le Marbrufle de la caisse (lobby/materiaux.js)
  mb: 0,
  membres: {},
  dons: {},
  touch: null,
  simMembres: null,
  simCel: false, // (outil DEV « Devenir / arrêter le crew sans réseau ») son île vue comme un crew céleste, chez soi, sans rien écrire
  simPote: '' // (outil DEV « Simuler un pote sur l'île ») l'île ('moi' ou un code) où un faux pote est « dessus » (sélecteur)
});
// crewIci : sur une île de crew où l'on compte (membre en visite, ou chez soi) ; un invité n'y est pas « ici » : ni caisse, ni 20 %, ni Cotiser, rien n'est écrit dans l'île (crew céleste) ;
// l'or pour bâtir (V16.1) : la caisse d'abord, la bourse de celui qui bâtit paie le reste ; lobPay(n) : rend (n > 0) ou dépense (n < 0) au bon endroit (crewPaie)
const CREWNO = 'Seuls le chef et les adjoints bâtissent ici';
const crewIci = () => (CREW.on && CREW.role !== 'invite') || (CREW.home && !VISIT.on),
  lobGold = () => (crewIci() ? CREW.caisse + save.gold : save.gold),
  // (crew céleste) en visite sur une île du serveur, seuls le chef et les adjoints bâtissent ; un membre et un invité non
  crewBatit = () => CREW.on && (CREW.role === 'chef' || CREW.role === 'adjoint');
function lobPay(n, quoi) {
  if (crewIci()) crewPaie(n, quoi);
  else save.gold += n;
}
const LSKY_F = `varying vec3 vDir;uniform vec3 sunDir;uniform float t;uniform vec3 cTop;uniform vec3 cMid;uniform vec3 cHor;uniform vec3 cAur;uniform vec3 cSun;uniform float kStar;uniform float kAur;
void main(){vec3 d=normalize(vDir);float h=d.y;
  vec3 col=mix(cMid,cTop,smoothstep(0.05,0.7,h));col=mix(cHor,col,smoothstep(-0.14,0.3,h));
  float s=max(dot(d,sunDir),0.0);col+=cSun*(pow(s,8.0)*0.28+pow(s,90.0)*0.7);
  col=mix(col,vec3(1.0,0.97,0.9),smoothstep(0.9988,0.9995,s));
  vec3 q=d*85.0,c=floor(q),f=fract(q)-0.5;float r=fract(sin(dot(c,vec3(12.9898,78.233,37.719)))*43758.5453);
  float st=step(0.982,r)*smoothstep(0.24,0.0,length(f))*(0.55+0.45*sin(t*2.0+r*90.0));
  col+=vec3(1.0,0.96,0.9)*st*smoothstep(0.02,0.4,h)*1.3*kStar;
  float au=sin(d.x*5.0+sin(d.z*3.0+t*0.2)*1.5)*0.5+0.5;
  col+=cAur*au*smoothstep(0.16,0.4,h)*smoothstep(0.8,0.42,h)*0.16*kAur;
  gl_FragColor=vec4(col,1.0);}`;
const LCLD_F = `varying vec3 vW;uniform float t;uniform vec3 fogCol;uniform vec3 cLo;uniform vec3 cHi;uniform vec3 cGl;
float hh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float nn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(hh(i),hh(i+vec2(1.0,0.0)),f.x),mix(hh(i+vec2(0.0,1.0)),hh(i+vec2(1.0,1.0)),f.x),f.y);}
void main(){vec2 p=vW.xz*0.011+vec2(t*0.012,t*0.005);float v=nn(p)*0.5+nn(p*2.1+3.0)*0.3+nn(p*4.3+7.0)*0.2;
  vec3 col=mix(cLo,cHi,smoothstep(0.3,0.74,v));
  col=mix(col,cGl,smoothstep(0.62,0.9,v)*0.5);
  col=mix(col,fogCol,smoothstep(140.0,660.0,length(vW.xz)));
  gl_FragColor=vec4(col,1.0);}`;
const LFOG = 0xb9a0cf,
  LSUN = new THREE.Vector3(-0.42, 0.1, -0.9).normalize();
const lob = new THREE.Scene();
lob.background = new THREE.Color(LFOG);
lob.fog = new THREE.Fog(LFOG, 140, 860);
const lcam = new THREE.PerspectiveCamera(72, 1, 0.1, 1100);
lcam.rotation.order = 'YXZ';
lob.add(lcam);
const lHemi = new THREE.HemisphereLight(0xd9dcff, 0x7a6aa0, 0.82),
  lSunL = new THREE.DirectionalLight(0xffe6cc, 0.78),
  lRimL = new THREE.DirectionalLight(0xff9d8a, 0.3);
lob.add(lHemi);
lSunL.position.set(60, 110, 90);
lob.add(lSunL);
lRimL.position.set(LSUN.x * 100, 30, LSUN.z * 100);
lob.add(lRimL);
const V3 = h => {
    const c = new THREE.Color(h);
    return new THREE.Vector3(c.r, c.g, c.b);
  },
  lskyU = {
    sunDir: { value: LSUN },
    t: { value: 0 },
    cTop: { value: V3(0x0f123d) },
    cMid: { value: V3(0x5447a3) },
    cHor: { value: V3(0xffbda3) },
    cAur: { value: V3(0x33bf9e) },
    cSun: { value: V3(0xffcc9e) },
    kStar: { value: 1 },
    kAur: { value: 1 }
  },
  lsky = new THREE.Mesh(
    new THREE.SphereGeometry(900, 24, 12),
    new THREE.ShaderMaterial({
      uniforms: lskyU,
      vertexShader: SKY_V,
      fragmentShader: LSKY_F,
      side: THREE.BackSide,
      depthWrite: false,
      depthTest: false
    })
  );
lsky.renderOrder = -10;
lsky.frustumCulled = false;
lob.add(lsky);
const lcldU = {
  t: { value: 0 },
  fogCol: { value: new THREE.Color(LFOG) },
  cLo: { value: V3(0x574f9e) },
  cHi: { value: V3(0xffdedb) },
  cGl: { value: V3(0xffc7a8) }
};
{
  const m = new THREE.Mesh(
    new THREE.CircleGeometry(1000, 40),
    new THREE.ShaderMaterial({ uniforms: lcldU, vertexShader: SEA_V, fragmentShader: LCLD_F })
  );
  m.rotation.x = -Math.PI / 2;
  m.position.y = -34;
  m.renderOrder = -4;
  lob.add(m);
}
const llive = []; // modèles articulés du sanctuaire
const lput = (name, x, y, z, ry, ctx, key, par) => {
  const g = mdlOf(name, ctx, key, { cast: false });
  g.position.set(x, y, z);
  g.rotation.y = ry || 0;
  (par || lob).add(g);
  if (g.userData.prep.parts.some(q => q.anim)) llive.push(g);
  return g;
};
// étiquette à deux lignes, qu'on peut réécrire (niveau du héros, compte du butin…)
// (pastilles, V17.0) past : l'étiquette d'un bâtiment ou d'un portail peut porter une 3e ligne colorée (la phrase de sa pastille) et une marque au coin haut droit
// (userData.past = { sorte, phrase }, posé par lobby/pastilles.js). Sa toile fait alors 64 px de plus en bas, transparents tant qu'il n'y a pas de pastille : sans pastille,
// l'étiquette est exactement celle d'avant (même place, même taille à l'écran) ; avec, le bas de la boîte reste où il était et elle monte (center.y).
function lobLabel(w, h, past) {
  const c = document.createElement('canvas');
  c.width = 384;
  c.height = past ? 192 : 128;
  const t = new THREE.CanvasTexture(c),
    sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false })),
    hb = h || (w || 4.4) / 3;
  sp.scale.set(w || 4.4, past ? hb * 1.5 : hb, 1);
  if (past) sp.center.set(0.5, 2 / 3);
  sp.userData = { c, t, sig: '', hb, ext: !!past };
  return sp;
}
const LLABS = new Set(),
  LPCOL = { rec: '#ffd98a', up: '#5fd068', new: '#8fd3ff' }; // la couleur de la phrase de chaque sorte de pastille
function lobText(sp, a, b, col) {
  const pa = sp.userData.ext ? sp.userData.past || null : null,
    sig = a + '|' + b + '|' + col + '|' + (pa ? pa.sorte + pa.phrase : '');
  if (sp.userData.sig === sig) return;
  sp.userData.sig = sig;
  sp.userData.args = [a, b, col];
  LLABS.add(sp);
  const c = sp.userData.c,
    g = c.getContext('2d'),
    H = pa ? 186 : 122; // bas de la boîte
  if (sp.userData.ext) sp.center.y = pa ? 1 / 3 : 2 / 3;
  g.clearRect(0, 0, 384, c.height);
  g.fillStyle = 'rgba(10,14,40,.74)';
  g.beginPath();
  const r = 22;
  g.moveTo(r, 6);
  g.arcTo(378, 6, 378, H, r);
  g.arcTo(378, H, 6, H, r);
  g.arcTo(6, H, 6, 6, r);
  g.arcTo(6, 6, 378, 6, r);
  g.fill();
  g.strokeStyle = col;
  g.lineWidth = 3;
  g.stroke();
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillStyle = col;
  g.font = '700 ' + (b ? 50 : 58) + "px 'Chakra Petch',sans-serif";
  g.fillText(a, 192, b ? 46 : 66, 356);
  if (b) {
    g.fillStyle = '#ecf7f8';
    g.font = "600 30px 'Barlow',sans-serif";
    g.fillText(b, 192, 96, 356);
  }
  if (pa) {
    g.fillStyle = LPCOL[pa.sorte] || '#ecf7f8';
    g.font = "700 33px 'Barlow',sans-serif";
    g.textBaseline = 'middle';
    g.fillText(pa.phrase, 192, 150, 340);
    // la marque au coin haut droit (la bulle à toucher de « à récupérer » est en HTML, au-dessus)
    if (pa.sorte === 'up') ATH.dessineMarque(g, 'up', 350, 22, 22);
    else if (pa.sorte === 'new') ATH.dessineMarque(g, 'new', 328, 20, 18, { pilule: true });
  }
  sp.userData.t.needsUpdate = true;
}

// îlots à la dérive et nuages autour de l'île
const lIsles = [
  [-78, 8, -84, 0],
  [86, -4, -48, 1],
  [64, 12, 82, 2],
  [-92, -8, 40, 1],
  [10, 20, -132, 2],
  [-40, 2, 104, 0],
  [116, 6, 20, 0]
].map((q, i) => {
  const g = lput('lob.ilot', q[0], q[1], q[2], i * 1.3, { v: q[3] }, q[3]);
  g.scale.multiplyScalar(1.6 + ((i * 37) % 10) / 12);
  return { g, y: q[1], ph: i * 1.7, p: q };
});
for (let i = 0; i < 16; i++) {
  const a = i * 2.4 + 0.5,
    r = 250 + ((i * 53) % 140), // (géants) autour d'une île de 200 à 300 m
    g = lput(i % 2 ? 'nat.nuage1' : 'nat.nuage2', Math.cos(a) * r, -14 - ((i * 31) % 14), Math.sin(a) * r, a);
  g.scale.multiplyScalar((2.2 + ((i * 17) % 10) / 6) * 1.4);
}
