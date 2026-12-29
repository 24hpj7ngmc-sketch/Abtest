// Le cerveau (27/12, d'après son image) : au milieu, des noyaux blancs ; autour, une grappe par chantier, de sa couleur et du côté de son
// panneau. Rien n'y est inventé : chaque bulle est une vraie information de ce chantier (un fichier lu ou écrit, une étape, une image), et un
// faisceau ne part que quand Claude lit ou écrit vraiment un fichier. Il n'est que sur « En direct » ; un pack montre sa maquette (6-maquettes.js).
// Le téléphone calcule la place d'une centaine de points, la carte graphique dessine tout en trois ou quatre fois.
const LUM = { gl: null, groupes: new Map(), noyaux: [], fils: [], cometes: [], onde: 9, dpr: 0, lent: 0, intro: 0, coul: [0.8, 0.88, 1], bouge: 0, maq: 0, forme: 1, de: 0, vers: 0, vu: 1 };
const COULEURS = ['#5eeaf5', '#c58bff', '#7cf0b4', '#f77fd6', '#ffb84d', '#ff7a8f', '#fdf07a', '#86a8ff'];
const rvb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
const auHasard = g => () => ((g = (g * 16807 + 11) % 2147483647) % 1e6) / 1e6;
const grainDe = t => [...t].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 99991, 7);
// chaque chantier garde sa couleur (d'après son titre), jamais deux fois la même à l'écran
const TEINTES = new Map();
function couleurDe(entier) {
  // une tâche porte la couleur de son chantier
  const titre = projetDe(entier) || entier;
  if (titre === MOI) return '#dbe6ff';
  if (!TEINTES.has(titre)) {
    let i = grainDe(titre) % COULEURS.length;
    for (let n = 0; n < COULEURS.length && [...TEINTES.values()].includes(COULEURS[i]); n++) i = (i + 1) % COULEURS.length;
    TEINTES.set(titre, COULEURS[i]);
  }
  return TEINTES.get(titre);
}
// ---------------------------------------------------------------- les points et les fils
// x, y, z : sa place, dans une boule de rayon 1 ; t : sa taille ; a : ce qu'on en voit ; ph : son flottement à lui
const pointCerveau = (o, h) => ({ x: 0, y: 0, z: 0, bx: 0, by: 0, bz: 0, t: 1, a: 0, va: 1, ph: h() * 6.28, r: 0.5 + h(), px: 0, py: 0, f: 1, eclat: 0, ...o });
const filCerveau = (a, b, base) => (LUM.fils.push({ a, b, base, l: 0 }), LUM.fils[LUM.fils.length - 1]);
function noyauxCerveau() {
  const h = auHasard(5);
  LUM.noyaux = [[0, 0, 0, 3.1], [0.3, 0.05, -0.2, 1.15], [-0.24, 0.27, 0.2, 0.95], [0.08, -0.36, 0.1, 0.7]].map(([bx, by, bz, t]) => pointCerveau({ bx, by, bz, t, c: [1, 1, 1], blanc: true }, h));
  LUM.noyaux[0].centre = true;
  for (let i = 1; i < 4; i++) filCerveau(LUM.noyaux[0], LUM.noyaux[i], 0.3);
}
const MAX_BULLES = 22;
function grappe(s, titre) {
  const g = { s, titre, moi: titre === MOI, P: [], F: [], h: auHasard(grainDe(titre) + 3), infos: new Map(), lu: 0, vuLe: '', vu: 0 };
  g.P.push(pointCerveau({ dx: 0, dy: 0, dz: 0, t: titre === MOI ? 0.01 : 1.4, c: rvb(couleurDe(titre)), place: 0, g, centre: titre === MOI }, g.h));
  g.F.push(filCerveau(LUM.noyaux[0], g.P[0], 0.3));
  // quelques fils entre les cœurs des grappes
  // les tâches d'un même chantier sont reliées pour de vrai, d'un fil bien visible
  const famille = t => projetDe(t) || t;
  for (const o of LUM.groupes.values()) g.F.push(filCerveau(o.P[0], g.P[0], famille(o.titre) === famille(titre) ? 0.75 : 0.1));
  return g;
}
// une information de plus : sa bulle naît du cœur de la grappe ; au-delà de vingt-deux, la plus ancienne s'en va.
// un fichier se range autour de son dossier
function bulle(g, cle, nom, dossier, dos) {
  const D = dossier === undefined ? null : bulle(g, 'D:' + dossier, nomDossier(dossier), undefined, true);
  let p = g.infos.get(cle);
  // son dossier vient d'être connu : il s'y range
  if (p && D && p.D !== D) p = oterBulle(g, cle, p);
  if (p) {
    g.infos.delete(cle);
    g.infos.set(cle, p);
    return p;
  }
  if (g.infos.size >= MAX_BULLES) {
    // un dossier ne part qu'une fois vide
    const [k, v] = [...g.infos].find(([, x]) => x !== D && !x.mem && !g.P.some(y => y.D === x)) || g.infos.entries().next().value;
    oterBulle(g, k, v);
  }
  const h = g.h,
    prises = g.P.map(x => x.place);
  let i = 1;
  while (prises.includes(i)) i++;
  const a = i * 2.39996 + g.titre.length,
    // celles de Synapse font le tour des noyaux, plus loin
    d = g.moi ? 0.37 + (i % 3) * 0.075 : 0.16 + 0.27 * Math.sqrt(i / MAX_BULLES);
  p = pointCerveau({ dx: Math.cos(a) * d, dy: Math.sin(a) * d * 0.92, dz: (h() - 0.5) * 0.6, t: dos ? 1.05 : 0.6 + h() * 0.3, c: g.P[0].c, place: i, nom, g, D, dos }, h);
  if (D) {
    // sa place à lui, autour du dossier, plutôt vers l'extérieur
    const n = g.P.filter(x => x.D === D).length,
      b = Math.atan2(D.dy, D.dx) + ((n + 1) >> 1) * (n % 2 ? 0.75 : -0.75),
      r = 0.17 + (n % 3) * 0.05;
    Object.assign(p, { dx: D.dx + Math.cos(b) * r, dy: D.dy + Math.sin(b) * r, dz: D.dz + (h() - 0.5) * 0.25 });
  }
  const O = D || g.P[0];
  Object.assign(p, { x: O.x, y: O.y, z: O.z });
  g.infos.set(cle, p);
  if (D) g.F.push(filCerveau(D, p, 0.24));
  else g.F.push(filCerveau(g.P[0], p, 0.2), filCerveau(LUM.noyaux[i % 5 === 1 ? 1 : i % 7 === 3 ? 2 : 0], p, 0.085));
  if (!D && g.P.length > 2) g.F.push(filCerveau(g.P[1 + ((h() * (g.P.length - 1)) | 0)], p, 0.13));
  g.P.push(p);
  return p;
}
const recent = t => Date.now() - Date.parse(t) < 45000;
// ce que le chantier a vraiment envoyé : ses fichiers écrits, ses étapes, ses images (les lots), et les fichiers qu'il ouvre (la fiche)
function informer(g, s, f) {
  const G = champChantier(s, 'G');
  if (g.lu > G.length) g.lu = 0;
  for (g.lu = Math.max(g.lu, G.length - 40); g.lu < G.length; g.lu++) {
    const x = G[g.lu];
    if (x.a && x.a.s) {
      const p = bulle(g, x.a.s, x.a.s, dossierDe(x.a.s, x.a.d));
      if (recent(x.t)) voyage(g, p, true);
    } else if (x.no) bulle(g, 'no' + x.t, x.no.slice(0, 60));
    else if (x.img) bulle(g, 'img', 'image');
  }
  let L = [];
  try {
    L = JSON.parse(f.lus || '[]');
  } catch (_) {}
  // sa mémoire : une bulle pleine, reliée à lui ; la toucher ouvre sa fiche
  const M = memoiresDe(g.titre);
  // celles qui n'ont pas de chantier ici tiennent à Synapse
  if (g.moi) M.push(...MEM.L.filter(m => !M.includes(m) && ![...LUM.groupes.values()].some(x => simple(x.titre) === simple(nomChantier(m)))));
  for (const m of M) Object.assign(bulle(g, 'mem' + m.titre, 'Mémoire · ' + m.titre), { mem: m, t: 1.2 });
  for (const [k, p] of g.infos) if (p.mem && !M.some(m => 'mem' + m.titre === k)) oterBulle(g, k, p);
  for (const [t, nom, d] of L) {
    if (t <= g.vuLe) continue;
    g.vuLe = t;
    // une recherche ouvre tout un dossier : c'est lui, la bulle
    const p = nom.endsWith('/') ? bulle(g, 'D:' + (d || nom.slice(0, -1)), nomDossier(d || nom.slice(0, -1)), undefined, true) : bulle(g, nom, nom, dossierDe(nom, d));
    if (recent(t)) voyage(g, p, false);
  }
}
// l'aller, puis le retour : il va chercher (lu) et rapporte, ou il porte ce qu'il écrit
function voyage(g, p, ecrit) {
  g.file = (g.file || []).slice(-7);
  g.file.push([p, ecrit]);
}
function voyager(g, dt) {
  if (!g.file || !g.file.length || (g.pause = (g.pause || 0) - dt) > 0) return;
  g.pause = 0.55;
  const [p, ecrit] = g.file.shift(),
    H = g.P[0],
    N = LUM.noyaux[0],
    pas = (a, b, c, t) => setTimeout(() => {
      // sa main n'a pas de fil : c'est celui de son cœur qui s'allume
      const d = a === BON.main ? (g.moi ? H : N) : a,
        f = LUM.fils.find(x => (x.a === d && x.b === b) || (x.a === b && x.b === d));
      if (f) f.l = 1;
      LUM.cometes.push({ a, b, k: 0, v: 1.5, c });
    }, t);
  if (!g.P.includes(p)) return;
  // c'est le bonhomme qui l'envoie : le faisceau part de sa main
  montrer(g.moi ? p : H);
  if (!g.moi) pas(BON.main, H, ecrit ? H.c : [1, 1, 1], 0);
  if (p.D) pas(g.moi ? BON.main : H, p.D, ecrit ? H.c : [1, 1, 1], 300);
  pas(p.D || (g.moi ? BON.main : H), p, ecrit ? H.c : [1, 1, 1], 600);
  setTimeout(() => ((p.eclat = 1), nommer(p, (ecrit ? 'écrit ' : 'lit ') + p.nom)), 1200);
  if (!ecrit) {
    pas(p, p.D || H, H.c, 1500);
    if (p.D) pas(p.D, H, H.c, 1800);
    if (!g.moi) pas(H, N, H.c, 2100);
  }
}
// le nom du fichier s'affiche à côté de sa bulle, quelques secondes ; trois à la fois
function nommer(p, texte) {
  const m = $('#dicmur');
  LUM.noms = (LUM.noms || Array.from({ length: 3 }, () => m.appendChild(cree('span', 'bulnom')))).sort((a, b) => (a._t || 0) - (b._t || 0));
  const e = LUM.noms.find(e => e._p === p) || LUM.noms[0];
  e._p = p;
  e._t = performance.now();
  e.textContent = texte;
}
function suivreNoms(c, dpr) {
  const pris = [];
  // le plus récent d'abord : un nom plus ancien qui se retrouve dessous s'en va
  for (const e of [...(LUM.noms || [])].sort((a, b) => (b._t || 0) - (a._t || 0))) {
    let vu = e._p && performance.now() - e._t < 5000 && !CC.pack;
    if (vu) {
      const l = e.offsetWidth,
        [X, Y] = placeNom(e._p, l, c.height, dpr),
        x = Math.max(4, Math.min(innerWidth - l - 4, X)),
        y = Math.min(innerHeight - 24, Y);
      if (pris.some(q => x < q[0] + q[2] && q[0] < x + l && Math.abs(y - q[1]) < 23)) e._t = vu = 0;
      else {
        pris.push([x, y, l]);
        e.style.transform = `translate(${x}px,${y}px)`;
      }
    }
    e.classList.toggle('vu', !!vu);
  }
}
// la bulle sous le doigt (x, y dans l'écran), pour ouvrir son direct ; sur le grand noyau, c'est toujours lui
function bulleSous(x, y) {
  const c = $('#sphere canvas'),
    n = LUM.noyaux[0];
  if (CC.pack || !n) return null;
  const loin = p => Math.hypot(p.px / LUM.dpr - x, (c.height - p.py) / LUM.dpr - y),
    P = [...LUM.groupes.values()].filter(g => g.vise).flatMap(g => g.P).filter(p => p.a > 0.05).sort((a, b) => loin(a) - loin(b));
  return P[0] && loin(P[0]) < 24 * Math.sqrt(Math.max(1, VUE.z)) && !surBonhomme(x, y) ? P[0] : null;
}
function oterBulle(g, k, v) {
  g.infos.delete(k);
  g.P = g.P.filter(x => x !== v);
  g.F = g.F.filter(f => f.a !== v && f.b !== v);
  LUM.fils = LUM.fils.filter(f => f.a !== v && f.b !== v);
}
function oublierGrappe(k, g) {
  LUM.groupes.delete(k);
  LUM.fils = LUM.fils.filter(f => !g.P.includes(f.a) && !g.P.includes(f.b));
}
// une grappe par chantier ; elle suit son panneau (gauche, droite, hauteur) ; hors du pack regardé, elle recule et s'éteint presque
function majGrappes() {
  if (!LUM.noyaux.length) noyauxCerveau();
  const T = listeChantiers(),
    V = listeVue();
  for (const s of T) {
    const f = champChantier(s, 'fiche'),
      titre = f.titre || 'Chantier';
    let g = LUM.groupes.get(s);
    if (g && (g.titre !== titre)) {
      oublierGrappe(s, g);
      g = null;
    }
    if (!g) LUM.groupes.set(s, (g = grappe(s, titre)));
    informer(g, s, f);
    const e = CC.tous.get(s),
      el = V.includes(s) && e.tuile && e.tuile.el,
      debout = innerHeight > innerWidth;
    // les autres dorment autour, toujours là ; quand un chantier tourne, il n'en reste que le cœur et la mémoire
    g.vise = el ? 1 : CC.pack ? 0 : 0.45;
    g.peu = !el && V.length > 0;
    g.actif = !!el && el.dataset.etat === 'encours';
    g.el = el;
    if (el && !CC.pack) {
      const c = el.dataset.cote === 'g' ? -1 : 1,
        y = (0.5 - (el.offsetTop + el.offsetHeight / 2) / $('#dicc').clientHeight) * 2,
        seul = [...$('#dicc').children].filter(x => x.dataset.cote === el.dataset.cote).length === 1;
      g.but = [c * (seul ? 0.6 : 0.9 - Math.abs(y) * 0.42) * (debout ? 0.8 : 1), seul ? c * 0.1 : Math.max(-0.56, Math.min(0.6, y * 1.05)), seul ? 0.15 : ((grainDe(titre) % 7) / 7 - 0.5) * 0.9];
    }
    if (!el && !CC.pack) {
      const a = (T.indexOf(s) / T.length) * 6.28 + 0.6;
      g.but = [Math.cos(a) * 0.95, Math.sin(a) * 0.66, -0.2];
    }
    if (g.moi) {
      g.peu = false;
      g.vise = CC.pack ? 0 : 1;
      g.actif = !FINIS.includes(f.etat) && Date.now() - Date.parse(f.heure) < 12e5;
      g.but = [0, 0, 0.1];
    }
    g.but = g.but || [0.3, 0.5, 0];
  }
  for (const [k, g] of LUM.groupes) if (!T.includes(k)) oublierGrappe(k, g);
}
// le code qui s'écrit part du panneau vers le cœur de sa grappe (dans un pack, vers la maquette)
function envoyer(g, dpr, hauteur) {
  const el = g.el,
    c = el.dataset.cote === 'g';
  LUM.cometes.push({ a: { px: (el.offsetLeft + (c ? el.offsetWidth - 3 : 3)) * dpr, py: hauteur - (el.offsetTop + el.offsetHeight * (0.3 + Math.random() * 0.4)) * dpr, f: 1, a: 1 }, b: CC.pack ? LUM.centre : g.P[0], k: 0, v: 0.8, c: g.P[0].c });
}
// ---------------------------------------------------------------- les trois programmes
const FOND_V = 'attribute vec2 q;void main(){gl_Position=vec4(q,0.,1.);}';
const FOND_F = `precision highp float;uniform vec2 res,cen;uniform float R,t,en,on,dp,ma;uniform vec3 ac;
float h(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}
void main(){vec2 p=gl_FragCoord.xy,d=(p-cen)/R;float r=length(d);
 vec3 c=mix(vec3(.026,.042,.082),vec3(.006,.01,.024),smoothstep(0.,2.6,r));
 c+=mix(vec3(.62,.72,1.),ac,.35)*(.2+en*.1)*(1.-ma*.6)*exp(-r*r*5.5)+vec3(.5,.62,1.)*.05*exp(-r*1.6);
 // la poussière d'étoiles, en deux profondeurs
 for(int i=0;i<2;i++){float g=(i==0?46.:29.)*dp;vec2 q=p/g+vec2(t*(i==0?.012:.02),float(i)*9.),k=floor(q),o=vec2(h(k),h(k+7.))*.8+.1;float v=h(k+3.);
  c+=vec3(.6,.7,.95)*smoothstep((.9+v)*dp/g,0.,length(fract(q)-o))*step(.62,v)*(.16+.2*sin(t*1.5+v*40.));}
 c+=mix(vec3(.6,.7,1.),ac,.5)*.12*exp(-pow((r-on*1.9)*6.,2.))*max(0.,1.-on*.9);
 // dans un pack, le socle de lumière sous la maquette
 if(ma>.01){vec2 b=vec2(d.x,(d.y+1.02)*4.4);float br=length(b),an=atan(b.y,b.x);
  c+=ac*ma*(.42*exp(-pow((br-.62)*30.,2.))+.28*exp(-pow((br-.98)*38.,2.))*step(.32,fract(an*3.82+t*.12))+.18*exp(-pow((br-1.3)*46.,2.))*step(.6,fract(an*9.55-t*.2))+.1*exp(-br*2.));}
 gl_FragColor=vec4(c+(h(p+fract(t))-.5)*.014,1.);}`;
// un sommet : x, y (points de l'écran), u (en travers du fil, ou la taille du point), genre, puis sa couleur et ce qu'on en voit
const TRAIT_V = 'attribute vec4 p;attribute vec4 c;uniform vec2 res;varying vec4 k;varying vec2 u;void main(){gl_Position=vec4(p.xy/res*2.-1.,0.,1.);gl_PointSize=p.z;k=c;u=p.zw;}';
const FIL_F = 'precision mediump float;varying vec4 k;varying vec2 u;void main(){float a=k.a*smoothstep(1.,.35,abs(u.x));gl_FragColor=vec4(k.rgb*a,a*.25);}';
// 0 : un halo ; 1 : une bulle, petite bille de verre pleine de lumière ; 2 : une perle (mémoires, noyaux), pleine et claire ; 3 : une lueur
const POINT_F = `precision highp float;varying vec4 k;varying vec2 u;void main(){vec2 q=(gl_PointCoord-.5)*2.;float d=length(q),px=2.6/u.x;
 if(u.y<.5){float g=max(0.,1.-d);gl_FragColor=vec4(k.rgb*g*g*g*k.a,0.);return;}
 if(u.y>2.5){float g=max(0.,1.-d);gl_FragColor=vec4((k.rgb+g*.5)*g*g*k.a,0.);return;}
 float z=sqrt(max(0.,1.-d*d)),a=smoothstep(1.,1.-px,d),l=max(0.,dot(vec3(q,z),vec3(-.42,-.6,.68))),b=1.-z,p=u.y-1.;
 vec3 v=mix(k.rgb,vec3(1.),.6),c;
 // la lumière d'en haut à gauche, le bord qui s'allume, un reflet doux, et la lueur au fond, à l'opposé
 c=k.rgb*mix(.34+.6*l,.5+.5*l,p)+mix(k.rgb,v,.45)*b*b*mix(.8,.35,p)+v*smoothstep(.75,0.,length(q-vec2(.16,.26)))*mix(.42,.14,p)+vec3(1.)*.62*smoothstep(.27,.0,length((q+vec2(.34,.42))*vec2(1.,1.3)));
 // loin, elle s'assombrit sans devenir transparente : les fils ne se voient pas au travers
 float o=min(1.,k.a*2.6);gl_FragColor=vec4(c*k.a+vec3(.02,.035,.07)*(o-k.a),o)*a;}`;
function allumerLumiere(c) {
  const gl = c.getContext('webgl', { alpha: false, antialias: false, depth: false, stencil: false });
  if (!gl) return null;
  const prog = (v, f, A) => {
      const p = gl.createProgram();
      for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) {
        const o = gl.createShader(t);
        gl.shaderSource(o, s);
        gl.compileShader(o);
        if (!gl.getShaderParameter(o, gl.COMPILE_STATUS) && !gl.isContextLost()) console.error('cerveau : ' + gl.getShaderInfoLog(o));
        gl.attachShader(p, o);
      }
      A.forEach((n, i) => gl.bindAttribLocation(p, i, n));
      gl.linkProgram(p);
      return { p, u: n => gl.getUniformLocation(p, n) };
    },
    q = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, q);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const fond = prog(FOND_V, FOND_F, ['q']);
  fond.U = Object.fromEntries(['res', 'cen', 'R', 't', 'en', 'on', 'dp', 'ma', 'ac'].map(n => [n, fond.u(n)]));
  const fil = prog(TRAIT_V, FIL_F, ['p', 'c']),
    point = prog(TRAIT_V, POINT_F, ['p', 'c']);
  fil.res = fil.u('res');
  point.res = point.u('res');
  const maq = prog(MAQ_V, MAQ_F, ['b', 'c', 'cb', 'cc', 's']),
    nuage = gl.createBuffer();
  maq.U = Object.fromEntries(['res', 'cen', 'R', 't', 'k', 'ma', 'ra', 're'].map(n => [n, maq.u(n)]));
  gl.bindBuffer(gl.ARRAY_BUFFER, nuage);
  gl.bufferData(gl.ARRAY_BUFFER, (LUM.nuage = LUM.nuage || nuageMaquettes()), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  const bon = allumerBonhomme(gl, prog);
  return { gl, fond, fil, point, maq, bon, nuage, q, b: gl.createBuffer(), d: new Float32Array(8 * 24000) };
}
// S : où il est et comment il va (6-sphere.js) ; dt : le temps passé
function dessinerLumiere(c, S, dt) {
  if (!LUM.gl) {
    if (LUM.rate) return;
    if (!(LUM.gl = allumerLumiere(c))) return void (LUM.rate = true);
    if (!LUM.ecoute) {
      LUM.ecoute = true;
      // le téléphone peut reprendre la carte graphique : tout se remet en place quand il la rend
      c.addEventListener('webglcontextlost', e => (e.preventDefault(), (LUM.gl = null), (LUM.rate = true)));
      c.addEventListener('webglcontextrestored', () => (LUM.rate = false));
    }
  }
  const { gl, fond, fil, point, maq, bon, nuage, q, b, d } = LUM.gl,
    [cx, cy] = S.cen,
    T = S.R * 0.105,
    doux = (v, k) => 1 - Math.exp(-dt * v * (k || 1)),
    ca = Math.cos(S.ra),
    sa = Math.sin(S.ra),
    ce = Math.cos(S.re),
    se = Math.sin(S.re),
    placer = (p, vu) => {
      const x = p.x + Math.sin(S.t * 0.7 * p.r + p.ph) * 0.028,
        y = p.y + Math.cos(S.t * 0.6 * p.r + p.ph * 1.7) * 0.034,
        X = x * ca + p.z * sa,
        Z0 = p.z * ca - x * sa,
        Y = y * ce - Z0 * se,
        Z = Z0 * ce + y * se;
      p.f = 3.4 / (3.4 - Z);
      p.pz = Z;
      // sa vraie place, puis celle qui laisse Synapse tranquille
      p.qx = cx + X * S.rx * p.f;
      p.qy = cy + Y * S.ry * p.f;
      p.rr = T * p.t * p.f * 0.55;
      [p.px, p.py] = p.centre ? [cx, cy] : ecarter(p.qx, p.qy, p.rr);
      p.ry = (T * p.t * p.f * 0.5) / S.dp + 3;
      p.a += (vu * Math.min(1, 0.72 + Z * 0.4) - p.a) * doux(4);
      p.eclat *= Math.exp(-dt * 2.2);
    };
  BON.x0 = cx;
  BON.y0 = cy;
  BON.vide = S.R * 0.235 * 1.22;
  // tout part du milieu, à l'arrivée comme pour un nouveau chantier
  let retard = 0;
  for (const p of LUM.noyaux) {
    p.x = p.bx;
    p.y = p.by;
    p.z = p.bz;
    placer(p, S.vu);
  }
  const P = [];
  for (const g of LUM.groupes.values()) {
    if (!g.but || S.t0 < 0.25 + retard++ * 0.13) continue;
    g.vu += (g.vise - g.vu) * doux(3);
    g.P.forEach((p, i) => {
      const k = doux(3.4 - (i / g.P.length) * 1.7);
      p.x += (g.but[0] + p.dx - p.x) * k;
      p.y += (g.but[1] + p.dy - p.y) * k;
      p.z += (g.but[2] + p.dz - p.z) * k;
      placer(p, g.peu && i && !p.mem ? 0 : g.vu * S.vu);
      P.push(p);
    });
  }
  const la = S.vu > 0.02 && LUM.noyaux.length;
  if (la) animerBonhomme(S, dt);
  let n = 0;
  const som = (x, y, u, w, c, a) => {
    if (n > 23990) return;
    d.set([x, y, u, w, c[0], c[1], c[2], a], n++ * 8);
  };
  for (const f of LUM.fils) {
    const { a: A, b: B } = f,
      v = Math.min(A.a, B.a);
    f.l *= Math.exp(-dt * 0.9);
    if (v < 0.02) continue;
    const vif = Math.min(1, f.l * 1.3),
      al = Math.min(1, f.base * (1 + S.en * 0.7) + vif * 0.85) * v * v,
      L = (0.95 + vif * 0.75) * S.dp,
      cA = A.blanc ? [0.78, 0.85, 1] : A.c,
      cB = B.c.map(x => x * 0.75 + 0.22),
      cc = vif > 0.1 ? cB : cA;
    // il contourne Synapse ; s'il en part, il sort doucement de son gaz
    const sx = B.qx - A.qx,
      sy = B.qy - A.qy,
      k0 = Math.max(0, Math.min(1, ((cx - A.qx) * sx + (cy - A.qy) * sy) / (sx * sx + sy * sy || 1))),
      N = A.centre || B.centre || Math.hypot(A.qx + sx * k0 - cx, A.qy + sy * k0 - cy) < BON.vide * 2.6 ? 20 : 1;
    if (A.centre && B.centre) continue;
    let x = 0,
      y = 0,
      a0 = 0,
      kP = 0;
    for (let i = 0; i <= N; i++) {
      // plus de points là où il tourne, tout près de lui
      const w = (2 * i) / N - 1,
        k = N === 1 ? i : w < 0 ? k0 * (1 - Math.pow(-w, 2.4)) : k0 + (1 - k0) * Math.pow(w, 2.4),
        [X, Y] = i === 0 && !A.centre ? [A.px, A.py] : i === N && !B.centre ? [B.px, B.py] : ecarter(A.qx + sx * k, A.qy + sy * k, A.rr + (B.rr - A.rr) * k),
        a = al * (A.centre ? Math.min(1, k * 3) : 1) * (B.centre ? Math.min(1, (1 - k) * 3) : 1);
      if (i) {
        const l = Math.hypot(X - x, Y - y) || 1,
          nx = (-(Y - y) / l) * L,
          ny = ((X - x) / l) * L,
          c0 = cc.map((v, j) => v + (cB[j] - v) * kP),
          c1 = cc.map((v, j) => v + (cB[j] - v) * k);
        som(x + nx, y + ny, 1, 0, c0, a0);
        som(x - nx, y - ny, -1, 0, c0, a0);
        som(X + nx, Y + ny, 1, 0, c1, a);
        som(X + nx, Y + ny, 1, 0, c1, a);
        som(x - nx, y - ny, -1, 0, c0, a0);
        som(X - nx, Y - ny, -1, 0, c1, a);
      }
      x = X;
      y = Y;
      a0 = a;
      kP = k;
    }
  }
  const nFils = n;
  for (const p of LUM.noyaux) som(p.px, p.py, Math.min(500, T * p.t * p.f * (3.6 + S.en)), 0, [0.55, 0.7, 1], p.a * (0.3 + S.en * 0.2));
  for (const p of P) som(p.px, p.py, Math.min(500, T * p.t * p.f * (5.2 + p.eclat * 2.5)), 0, p.c, p.a * p.a * (0.42 + p.eclat * 0.5 + (p.g.actif ? 0.16 + 0.12 * Math.sin(S.t * 3 + p.ph) : 0)));
  // les plus loin d'abord
  for (const p of [...P, ...LUM.noyaux].sort((x, y) => x.pz - y.pz)) {
    if (p.centre) continue;
    // chacune respire à son rythme
    som(p.px, p.py, T * p.t * p.f * (1.02 + p.eclat * 0.25 + Math.sin(S.t * 1.1 * p.r + p.ph) * 0.035), p.blanc || p.mem ? 2 : 1, p.mem ? p.c.map(x => x * 0.55 + 0.42) : p.c, Math.min(1, p.a * 1.15));
  }
  if (la) for (const [x, y, t, a] of BON.points) som(x, y, t * 2, 3, [0.6, 0.8, 1], a * S.vu);
  LUM.cometes = LUM.cometes.filter(o => (o.k += dt * o.v) < 1.25);
  for (const o of LUM.cometes)
    for (let i = 0; i < 7; i++) {
      const k = o.k - i * 0.034;
      if (k < 0 || k > 1) continue;
      const e = k * k * (3 - 2 * k);
      const [x, y] = ecarter(o.a.px + (o.b.px - o.a.px) * e, o.a.py + (o.b.py - o.a.py) * e, 0);
      som(x, y, Math.max(4, (11 - i * 1.2) * S.dp * 0.9), 3, o.c.map(x => x * 0.4 + 0.6), (1 - i * 0.13) * Math.min(1, o.b.a + 0.2));
    }
  gl.viewport(0, 0, c.width, c.height);
  gl.disable(gl.BLEND);
  gl.useProgram(fond.p);
  gl.uniform2f(fond.U.res, c.width, c.height);
  gl.uniform2f(fond.U.cen, cx, cy);
  gl.uniform3fv(fond.U.ac, LUM.coul);
  for (const k of ['R', 't', 'en', 'on', 'dp', 'ma']) gl.uniform1f(fond.U[k], S[k]);
  gl.bindBuffer(gl.ARRAY_BUFFER, q);
  gl.disableVertexAttribArray(1);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  gl.enable(gl.BLEND);
  if (S.ma > 0.01) {
    gl.useProgram(maq.p);
    gl.uniform2f(maq.U.res, c.width, c.height);
    gl.uniform2f(maq.U.cen, cx, cy);
    gl.uniform1f(maq.U.ra, S.tour);
    gl.uniform1f(maq.U.re, S.re + 0.42);
    gl.uniform1f(maq.U.R, S.R * 1.12);
    for (const k of ['t', 'k', 'ma']) gl.uniform1f(maq.U[k], S[k]);
    gl.bindBuffer(gl.ARRAY_BUFFER, nuage);
    const T = N_FORME * 24;
    [[3, S.de * T], [3, S.vers * T], [3, S.de * T + 12], [3, S.vers * T + 12], [2, FORMES.length * T]].forEach(([l, o], i) => (gl.enableVertexAttribArray(i), gl.vertexAttribPointer(i, l, gl.FLOAT, false, l === 3 ? 24 : 8, o)));
    gl.drawArrays(gl.POINTS, 0, N_FORME);
    for (let i = 2; i < 5; i++) gl.disableVertexAttribArray(i);
  }
  gl.bindBuffer(gl.ARRAY_BUFFER, b);
  gl.bufferData(gl.ARRAY_BUFFER, d.subarray(0, n * 8), gl.DYNAMIC_DRAW);
  gl.enableVertexAttribArray(1);
  gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 32, 0);
  gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 32, 16);
  gl.useProgram(fil.p);
  gl.uniform2f(fil.res, c.width, c.height);
  gl.drawArrays(gl.TRIANGLES, 0, nFils);
  gl.useProgram(point.p);
  gl.uniform2f(point.res, c.width, c.height);
  gl.drawArrays(gl.POINTS, nFils, n - nFils);
  if (la) dessinerBonhomme(gl, bon, q, c, S);
}
