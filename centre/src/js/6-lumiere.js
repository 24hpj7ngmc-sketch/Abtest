// Le cerveau (27/12, d'après son image ; en arbre depuis le 29/12) : Synapse au milieu, ses projets autour, leurs sujets, dossiers et fichiers au bout.
// Leur place est décidée par 6-arbre.js, ici on les fait naître et on les dessine. Rien n'y est inventé : chaque bulle est une vraie information (une fiche,
// un fichier lu ou écrit, une étape, une image), et un faisceau ne part que quand Claude lit ou écrit vraiment un fichier. Il n'est que sur « En direct » ;
// un pack montre sa maquette (6-maquettes.js). Le téléphone calcule la place des points, la carte graphique dessine tout en trois ou quatre fois.
const LUM = { gl: null, groupes: new Map(), noyaux: [], fils: [], cometes: [], onde: 9, dpr: 0, lent: 0, intro: 0, coul: [0.8, 0.88, 1], bouge: 0, maq: 0, forme: 1, de: 0, vers: 0, vu: 1 };
const COULEURS = ['#5eeaf5', '#c58bff', '#7cf0b4', '#f77fd6', '#ffb84d', '#ff7a8f', '#fdf07a', '#86a8ff'];
const rvb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
const auHasard = g => () => ((g = (g * 16807 + 11) % 2147483647) % 1e6) / 1e6;
const grainDe = t => [...t].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 99991, 7);
// chaque chantier garde sa couleur (d'après son titre), jamais deux fois la même à l'écran
const TEINTES = new Map();
function couleurDe(entier) {
  // une tâche porte la couleur de son chantier, un chantier celle de son projet (29/12, avec l'arbre) : son onglet, sa branche et son panneau vont ensemble
  const titre = projetDe(entier) || entier;
  if (titre === MOI) return '#dbe6ff';
  const f = [...CC.tous.keys()].map(s => champChantier(s, 'fiche')).find(f => f.titre === titre),
    i = packDe(f || { titre });
  if (i) return PACKS[i].ac;
  if (!TEINTES.has(titre)) {
    let i = grainDe(titre) % COULEURS.length;
    for (let n = 0; n < COULEURS.length && [...TEINTES.values()].includes(COULEURS[i]); n++) i = (i + 1) % COULEURS.length;
    TEINTES.set(titre, COULEURS[i]);
  }
  return TEINTES.get(titre);
}
// ---------------------------------------------------------------- les points et les fils
// x, y, z : sa place, dans une boule de rayon 1 ; t : sa taille ; a : ce qu'on en voit ; ph : son flottement à lui
const pointCerveau = (o, h) => ({ x: 0, y: 0, z: 0, bx: 0, by: 0, bz: 0, t: 1, a: 0, va: 1, ph: h() * 6.28, r: 0.5 + h(), px: 0, py: 0, f: 1, eclat: 0, X: 0, Y: 0, d: 6, voir: 0, voir1: 0, enf: [], ...o });
function noyauxCerveau() {
  LUM.noyaux = [pointCerveau({ t: 3.1, c: [1, 1, 1], blanc: true, centre: true, voir: 1 }, auHasard(5))];
}
const MAX_BULLES = 22;
function grappe(s, titre) {
  const g = { s, titre, moi: titre === MOI, P: [], h: auHasard(grainDe(titre) + 3), infos: new Map(), lu: 0, vuLe: '', vu: 0, but: [0, 0, 0] };
  g.P.push(pointCerveau({ dx: 0, dy: 0, dz: 0, t: 1.4, c: rvb(couleurDe(titre)), g }, g.h));
  return g;
}
// une information de plus : sa bulle naît du cœur de la grappe ; au-delà de vingt-deux, la plus ancienne s'en va.
// un fichier se range autour de son dossier ; sa place : 6-arbre.js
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
    // un dossier ne part qu'une fois vide ; sa fiche et son direct restent
    const v = [...g.infos].find(([, x]) => x !== D && !x.mem && !x.dir && !g.P.some(y => y.D === x));
    if (v) oterBulle(g, ...v);
  }
  const O = D || g.P[0];
  p = pointCerveau({ dx: 0, dy: 0, dz: 0, t: 0.6, c: g.P[0].c, nom, g, D, dos, cle, x: O.x, y: O.y, z: O.z, X: O.X || 0, Y: O.Y || 0, d: 6, voir1: 0 }, g.h);
  g.infos.set(cle, p);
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
      p.k = g.lu + 1;
      if (recent(x.t)) voyage(g, p, true);
    } else if (x.no) bulle(g, 'no' + x.t, x.no.slice(0, 60), 'Étapes').k = g.lu + 1;
    else if (x.img) bulle(g, 'img', 'image').k = g.lu + 1;
  }
  let L = [];
  try {
    L = JSON.parse(f.lus || '[]');
  } catch (_) {}
  // sa mémoire : une bulle pleine, reliée à lui ; la toucher ouvre sa fiche
  // (les autres fiches du même chantier sont des sujets à part : 6-arbre.js)
  const M = memoiresDe(g.titre).slice(0, 1);
  for (const m of M) bulle(g, 'mem' + m.titre, 'Sa fiche').mem = m;
  if (G.length || f.n) bulle(g, 'direct', 'Son direct').dir = true;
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
  // rien ne part tant que l'arbre n'est pas en place
  if (!g.P[0].par) return;
  g.pause = 1.1;
  const [p, ecrit] = g.file.shift();
  if (!g.P.includes(p) || !p.par) return;
  const R = routeVers(p),
    bout = R[R.length - 1],
    blanc = [1, 1, 1];
  const fin = () => ((bout.eclat = 1), nommer(bout, (ecrit ? 'écrit ' : 'lit ') + p.nom));
  // il écrit : une goutte porte ce qu'il écrit (6-spectacle.js) ; il lit : une goutte va chercher, deux rapportent
  if (ecrit) eclair(R, blanc, { fin });
  else {
    eclair(R, blanc, { fin });
    const e = LUM.eclairs[LUM.eclairs.length - 1],
      la = (e && e.route === R ? e.attente : 0) + R.length / 4.6 + 0.25;
    for (let i = 0; i < 2; i++) eclair(R, p.c, { retour: true, attente: la + i * 0.17 });
  }
}
// pendant qu'un fichier s'écrit, lettre par lettre, les éclairs ne cessent de courir jusqu'à lui
function courir(g, nom) {
  const p = (nom && g.infos.get(nom)) || g.P[0];
  // un geste est en route : celui-là suffit
  if (!p.par || BON.envoi || LUM.eclairs.some(e => !e.retour && e.attente > 0)) return;
  const R = routeVers(p),
    bout = R[R.length - 1];
  eclair(R, p.c, { fin: () => (bout.eclat = Math.max(bout.eclat, 0.7)) });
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
    let vu = e._p && performance.now() - e._t < 5000 && !CC.pack && VUE.z > 0.6;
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
  // son nom compte comme elle
  const nom = p => p.elVu && x > p.bx0 - 4 && x < p.bx0 + p.l + 4 && y > p.by0 - 4 && y < p.by0 + p.h + 4,
    // deux noms qui se frôlent : celui dont le milieu est sous le doigt
    loin = p => (nom(p) ? Math.abs(x - p.bx0 - p.l / 2) / (p.l || 1) + Math.abs(y - p.by0 - p.h / 2) / (p.h || 1) - 2 : Math.hypot(p.px / LUM.dpr - x, (c.height - p.py) / LUM.dpr - y) + (p.enf.length ? 0 : 3)),
    P = ARB.N.filter(p => p.a > 0.05 && p.voir1 > 0.3).sort((a, b) => loin(a) - loin(b));
  return P[0] && loin(P[0]) < 24 * Math.sqrt(Math.max(1, VUE.z)) && !surBonhomme(x, y) ? P[0] : null;
}
function oterBulle(g, k, v) {
  g.infos.delete(k);
  g.P = g.P.filter(x => x !== v);
  if (v.el) v.el.remove();
  ARB.N = ARB.N.filter(x => x !== v);
  LUM.fils = LUM.fils.filter(f => f.a !== v && f.b !== v);
}
function oublierGrappe(k, g) {
  LUM.groupes.delete(k);
  for (const p of g.P) if (p.el) p.el.remove();
  ARB.N = ARB.N.filter(p => !g.P.includes(p));
  LUM.fils = LUM.fils.filter(f => !g.P.includes(f.a) && !g.P.includes(f.b));
}
// une grappe par chantier ; elle suit son panneau (gauche, droite, hauteur) ; hors du pack regardé, elle recule et s'éteint presque
function majGrappes() {
  if (!LUM.noyaux.length) noyauxCerveau();
  const T = chantiersArbre(),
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
      el = V.includes(s) && e.tuile && e.tuile.el;
    // ce qui tourne ressort ; le reste est là, un peu plus calme
    g.vise = CC.pack ? 0 : el || g.moi ? 1 : 0.86;
    g.actif = g.moi ? !FINIS.includes(f.etat) && Date.now() - Date.parse(f.heure) < 12e5 : !!el && el.dataset.etat === 'encours';
    g.el = el;
  }
  planter(T);
  for (const g of LUM.groupes.values()) if (g.seule) g.vise = CC.pack ? 0 : g.P[0].niv ? 0.86 : 1;
}
// le code qui s'écrit part du panneau vers le cœur de sa grappe (dans un pack, vers la maquette)
function envoyer(g, dpr, hauteur) {
  // une branche ouverte cache les panneaux : rien n'en part
  if ($('#dicmur').classList.contains('ouvre')) return;
  const el = g.el,
    c = el.dataset.cote === 'g';
  LUM.cometes.push({ a: { px: (el.offsetLeft + (c ? el.offsetWidth - 3 : 3)) * dpr, py: hauteur - (el.offsetTop + el.offsetHeight * (0.3 + Math.random() * 0.4)) * dpr, f: 1, a: 1 }, b: CC.pack ? LUM.centre : g.P[0], k: 0, v: 0.8, c: g.P[0].c });
}
// ---------------------------------------------------------------- les trois programmes
const FOND_V = 'attribute vec2 q;void main(){gl_Position=vec4(q,0.,1.);}';
// le soleil entre en haut à gauche : de larges rayons doux, qui glissent à peine, et se colorent comme au travers d'un vitrail ; puis deux nappes de couleur
// très pâles. Tout est doux : calculé aux coins d'un quadrillage, pas à chaque point de l'écran, pour ménager le téléphone
const SOLEIL_V = `precision highp float;attribute vec2 q;uniform vec2 res,cen;uniform float R,t,ma;varying vec3 so;void main(){gl_Position=vec4(q,0.,1.);
 vec2 p=(q*.5+.5)*res,l=(p-vec2(-.12*res.x,res.y*1.1))/max(res.x,res.y);float an=atan(l.y,l.x),D=length(l),ra=(.55+.45*sin(an*13.+t*.05))*(.5+.5*sin(an*29.-t*.08+1.))+.35*(.5+.5*sin(an*7.-t*.03));
 vec3 te=mix(mix(vec3(1.,.62,.34),vec3(.78,.4,1.),smoothstep(-1.45,-.9,an)),vec3(.3,.78,.95),smoothstep(-.85,-.25,an));
 so=(te*.72+vec3(1.,.86,.62)*.28)*ra*.17*exp(-D*1.9)*(1.-ma*.7)+vec3(1.,.8,.52)*.2*exp(-D*D*11.);
 so+=te*.045*(.5+.5*sin(p.x/R*1.3+t*.05+sin(p.y/R*1.1-t*.04)*1.4))*smoothstep(2.6,.4,length(p-cen)/R);}`;
const MAILLE = 36;
function quadrillage() {
  const L = [],
    v = i => (i / MAILLE) * 2 - 1;
  for (let y = 0; y < MAILLE; y++) for (let x = 0; x < MAILLE; x++) L.push(v(x), v(y), v(x + 1), v(y), v(x), v(y + 1), v(x), v(y + 1), v(x + 1), v(y), v(x + 1), v(y + 1));
  return new Float32Array(L);
}
const FOND_F = `precision highp float;varying vec3 so;uniform vec2 res,cen;uniform float R,t,en,on,dp,ma;uniform vec3 ac;
float h(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}
void main(){vec2 p=gl_FragCoord.xy,d=(p-cen)/R;float r=length(d);
 vec3 c=mix(vec3(.026,.042,.082),vec3(.006,.01,.024),smoothstep(0.,2.6,r));
 c+=mix(vec3(.62,.72,1.),ac,.35)*(.2+en*.1)*(1.-ma*.6)*exp(-r*r*5.5)+vec3(.5,.62,1.)*.05*exp(-r*1.6);
 // la poussière d'étoiles, en deux profondeurs
 for(int i=0;i<2;i++){float g=(i==0?46.:29.)*dp;vec2 q=p/g+vec2(t*(i==0?.012:.02),float(i)*9.),k=floor(q),o=vec2(h(k),h(k+7.))*.8+.1;float v=h(k+3.);
  c+=vec3(.6,.7,.95)*smoothstep((.9+v)*dp/g,0.,length(fract(q)-o))*step(.62,v)*(.16+.2*sin(t*1.5+v*40.));}
 c+=so;
 c+=mix(vec3(.6,.7,1.),ac,.5)*.12*exp(-pow((r-on*1.9)*6.,2.))*max(0.,1.-on*.9);
 // dans un pack, le socle de lumière sous la maquette
 if(ma>.01){vec2 b=vec2(d.x,(d.y+1.02)*4.4);float br=length(b),an=atan(b.y,b.x);
  c+=ac*ma*(.42*exp(-pow((br-.62)*30.,2.))+.28*exp(-pow((br-.98)*38.,2.))*step(.32,fract(an*3.82+t*.12))+.18*exp(-pow((br-1.3)*46.,2.))*step(.6,fract(an*9.55-t*.2))+.1*exp(-br*2.));}
 gl_FragColor=vec4(c+(h(p+fract(t))-.5)*.014,1.);}`;
// un sommet : x, y (points de l'écran), u (en travers du fil, ou la taille du point), genre, puis sa couleur et ce qu'on en voit
const TRAIT_V = 'attribute vec4 p;attribute vec4 c;uniform vec2 res;varying vec4 k;varying vec2 u;void main(){gl_Position=vec4(p.xy/res*2.-1.,0.,1.);gl_PointSize=p.z;k=c;u=p.zw;}';
// un vaisseau : une paroi fine, un dedans sombre, et des gouttes qui le gonflent en passant (29/12, « difficile à distinguer aisément »). Une goutte a une tête claire
// et une queue qui s'effile derrière elle : le sens se lit même sur une image. u.y : où l'on est dans le flux ; k.a : 4 × l'activité (0 à 3), plus l'opacité.
const FIL_F = `precision highp float;varying vec4 k;varying vec2 u;void main(){float n=floor(k.a/4.),o=k.a-n*4.,v=n/3.,x=abs(u.x),w=fract(u.y),
 d=w-.74,q=d>0.?exp(-d*d*260.):exp(d*mix(4.4,3.2,v)),r=.5+.4*(d>0.?exp(-d*d*90.):exp(-d*d*mix(22.,13.,v)))*mix(.8,1.,v),
 t=smoothstep(r,r-.14,x),b=smoothstep(r-.3,r-.1,x)*t,g=q*smoothstep(r*mix(.3,1.,q),0.,x),h=(d>0.?exp(-d*d*260.):exp(-d*d*60.))*smoothstep(r*.72,0.,x);
 vec3 c=k.rgb*(t*.1+b*mix(.42,.5,v)+g*mix(2.,2.5,v))+vec3(1.)*h*mix(.6,1.1,v);
 gl_FragColor=vec4(c*o,t*o*.55);}`;
// 0 : un halo ; 1 : une bulle ; 2 : une perle (mémoires), plus claire ; 3 : une lueur ; 4 : la lumière qu'une bulle laisse passer, derrière elle.
// Une bulle, c'est un verre de sirop au soleil (29/12) : le soleil est en haut à gauche ; il entre par un reflet, se colore dans le liquide, et se
// rassemble au fond, à l'opposé, puis sort en rayon de sa couleur sur le fond. On voit les vaisseaux au travers.
const POINT_F = `precision highp float;varying vec4 k;varying vec2 u;uniform float t;void main(){vec2 q=(gl_PointCoord-.5)*2.;float d=length(q),px=2.6/u.x;
 if(u.y<.5){float g=max(0.,1.-d);gl_FragColor=vec4(k.rgb*g*g*g*k.a,0.);return;}
 if(u.y>3.5){vec2 e=vec2(dot(q,vec2(.57,.82))+1.,dot(q,vec2(.82,-.57)))*.5;float w=.13+.2*max(e.x,0.),g=exp(-e.y*e.y/(w*w))*smoothstep(-.02,.2,e.x)*pow(max(0.,1.-e.x),2.2),n=exp(-pow(length((e-vec2(.3,0.))*vec2(1.,1.5))-.05,2.)*90.);
  gl_FragColor=vec4((k.rgb*g*1.15+mix(k.rgb,vec3(1.,.92,.75),.45)*n*.6)*k.a*smoothstep(1.,.75,d),0.);return;}
 if(u.y>2.5){float g=max(0.,1.-d);gl_FragColor=vec4((k.rgb+g*.5)*g*g*k.a,0.);return;}
 float z=sqrt(max(0.,1.-d*d)),a=smoothstep(1.,1.-px,d),b=1.-z,p=u.y-1.,s=dot(q,vec2(.57,.82))*.5+.5;
 // le liquide bouge à peine ; là où il est épais, sa couleur est plus profonde
 float m=.5+.5*sin(q.x*3.1+q.y*2.3+t*.7+k.r*9.)*sin(q.y*3.7-q.x*1.9-t*.5+k.g*7.);
 vec3 f=pow(k.rgb,vec3(1.+1.9*z*(1.-p*.35))),v=mix(k.rgb,vec3(1.,.96,.88),.6),c;
 c=f*(.16+1.5*s*s*(.6+.4*z)+.2*m*z);
 c+=mix(v,vec3(1.,.9,.66),.3)*(1.15*exp(-dot(q-vec2(.3,.43),q-vec2(.3,.43))*(10.-3.*m))+.75*b*b*smoothstep(.4,1.,s));
 c+=mix(k.rgb,vec3(1.),.35)*pow(b,2.4)*.62;
 c+=vec3(1.,.99,.95)*(.85*smoothstep(.24,.05,length((q+vec2(.36,.47))*vec2(1.,1.45)))+.3*smoothstep(.09,.0,length(q+vec2(.1,.7))));
 float o=mix(.26,.34,p)+.34*b+.08*s;gl_FragColor=vec4(c*k.a,o*min(1.,k.a*1.4))*a;}`;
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
  const maille = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, maille);
  gl.bufferData(gl.ARRAY_BUFFER, quadrillage(), gl.STATIC_DRAW);
  const fond = prog(SOLEIL_V, FOND_F, ['q']);
  fond.U = Object.fromEntries(['res', 'cen', 'R', 't', 'en', 'on', 'dp', 'ma', 'ac'].map(n => [n, fond.u(n)]));
  const fil = prog(TRAIT_V, FIL_F, ['p', 'c']),
    point = prog(TRAIT_V, POINT_F, ['p', 'c']);
  fil.res = fil.u('res');
  point.res = point.u('res');
  point.t = point.u('t');
  const maq = prog(MAQ_V, MAQ_F, ['b', 'c', 'cb', 'cc', 's']),
    nuage = gl.createBuffer();
  maq.U = Object.fromEntries(['res', 'cen', 'R', 't', 'k', 'ma', 'ra', 're'].map(n => [n, maq.u(n)]));
  gl.bindBuffer(gl.ARRAY_BUFFER, nuage);
  gl.bufferData(gl.ARRAY_BUFFER, (LUM.nuage = LUM.nuage || nuageMaquettes()), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  const bon = allumerBonhomme(gl, prog);
  return { gl, fond, fil, point, maq, bon, nuage, q, maille, b: gl.createBuffer(), d: new Float32Array(8 * 48000) };
}
// S : où il est et comment il va (6-sphere.js) ; dt : le temps passé
function dessinerLumiere(c, S, dt) {
  if (!LUM.gl) {
    if (LUM.rate) {
      if (!LUM.perdue || performance.now() - LUM.perdue < 3000) return;
      Object.assign(LUM, { rate: false, ecoute: false, perdue: 0 });
      return void c.replaceWith(cree('canvas'));
    }
    if (!(LUM.gl = allumerLumiere(c))) return void (LUM.rate = true);
    if (!LUM.ecoute) {
      LUM.ecoute = true;
      // le téléphone peut reprendre la carte graphique : tout se remet en place quand il la rend
      c.addEventListener('webglcontextlost', e => {
        e.preventDefault();
        LUM.gl = null;
        LUM.rate = true;
        // elle ne la rend pas toujours (longue veille de l'iPhone) : au bout de trois secondes à l'écran, une toile neuve
        LUM.perdue = performance.now();
      });
      c.addEventListener('webglcontextrestored', () => ((LUM.rate = false), (LUM.perdue = 0)));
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
      // le monde est large : une branche lointaine ne vient jamais se coller à l'œil
      p.f = 3.4 / (3.4 - Math.max(-2.2, Math.min(1.3, Z)));
      p.pz = Z;
      // sa vraie place, puis celle qui laisse Synapse tranquille
      p.qx = cx + X * S.rx * p.f;
      p.qy = cy + Y * S.ry * p.f;
      p.rr = T * p.t * p.f * 0.55;
      [p.px, p.py] = p.centre ? [cx, cy] : ecarter(p.qx, p.qy, p.rr);
      p.ry = (T * p.t * p.f * 0.5) / S.dp + 3;
      p.a += (vu * Math.min(1, Math.max(0.3, 0.72 + Z * 0.4)) - p.a) * doux(4);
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
    if (!g.but || S.t0 < 0.25 + Math.min(2.4, retard++ * 0.13)) continue;
    g.vu += (g.vise - g.vu) * doux(3);
    g.P.forEach((p, i) => {
      // étage par étage : les projets d'abord, les feuilles suivent
      const k = doux([4.6, 3.6, 3, 2.7][p.niv || 0]);
      // une place abîmée ne reste jamais
      if (!isFinite(p.x + p.y + p.z)) p.x = p.y = p.z = 0;
      p.x += (g.but[0] + p.dx - p.x) * k;
      p.y += (g.but[1] + p.dy - p.y) * k;
      p.z += (g.but[2] + p.dz - p.z) * k;
      placer(p, (p.voir || 0) * g.vu * S.vu);
      P.push(p);
    });
  }
  const la = S.vu > 0.02 && LUM.noyaux.length;
  if (la) animerBonhomme(S, dt);
  let n = 0;
  const c0 = c;
  const som = (x, y, u, w, c, a) => {
    // hors de l'écran, rien à dessiner
    if (n > 47990 || x < -u || y < -u || x > c0.width + u || y > c0.height + u) return;
    d.set([x, y, u, w, c[0], c[1], c[2], a], n++ * 8);
  };
  avancerEclairs(dt);
  n = dessinerVaisseaux(S, dt, d, n);
  const nFils = n;
  for (const p of LUM.noyaux) som(p.px, p.py, Math.min(500, T * p.t * p.f * (3.6 + S.en)), 0, [0.55, 0.7, 1], p.a * (0.3 + S.en * 0.2));
  for (const p of P) som(p.px, p.py, Math.min(500, T * p.t * p.f * ((p.niv > 1 ? 4 : 5.2) + p.eclat * 2.5)), 0, p.c, p.a * p.a * ((p.niv > 1 ? 0.28 : 0.42) + p.eclat * 0.5 + (p.g.actif ? 0.16 + 0.12 * Math.sin(S.t * 3 + p.ph) : 0)));
  // la lumière qui traverse chaque bulle tombe derrière elle, de sa couleur
  for (const p of P) if (p.niv && p.a > 0.03) som(p.px + T * p.t * p.f * 0.91, p.py - T * p.t * p.f * 1.31, Math.min(500, T * p.t * p.f * 3.2), 4, p.c, p.a * p.a * (0.5 + p.eclat * 0.4));
  // les plus loin d'abord
  for (const p of [...P].sort((x, y) => x.pz - y.pz)) {
    // un projet est un petit être de vapeur (6-chefs.js)
    if (p.niv === 0) continue;
    // chacune respire à son rythme
    som(p.px, p.py, T * p.t * p.f * (1.02 + p.eclat * 0.25 + Math.sin(S.t * 1.1 * p.r + p.ph) * 0.035), p.blanc || p.mem ? 2 : 1, p.mem ? p.c.map(x => x * 0.76 + 0.22) : p.c, Math.min(1, p.a * 1.15));
  }
  if (la) for (const [x, y, t, a] of BON.points) som(x, y, t * 2, 3, [0.6, 0.8, 1], a * S.vu);
  if (la) dessinerSpectacle(S, som), animerVie(dt), dessinerVie(S, som);
  dessinerBaguettes(S, som);
  dessinerEclairs(S, som);
  LUM.cometes = LUM.cometes.filter(o => (o.k += dt * o.v) < 1.25);
  for (const o of LUM.cometes)
    for (let i = 0; i < 7; i++) {
      const k = o.k - i * 0.034;
      if (k < 0 || k > 1) continue;
      const e = k * k * (3 - 2 * k);
      const [x, y] = ecarter(o.a.px + (o.b.px - o.a.px) * e, o.a.py + (o.b.py - o.a.py) * e, 0);
      som(x, y, Math.max(4, (11 - i * 1.2) * S.dp * 0.9), 3, o.c.map(x => x * 0.4 + 0.6), (1 - i * 0.13) * Math.min(1, o.b.a + 0.2));
    }
  // ce qui passe devant Synapse : les mêmes points, dessinés après lui
  const nDevant = n;
  if (la) for (const L of BON.devant) som(...L);
  gl.viewport(0, 0, c.width, c.height);
  gl.disable(gl.BLEND);
  gl.useProgram(fond.p);
  gl.uniform2f(fond.U.res, c.width, c.height);
  gl.uniform2f(fond.U.cen, cx, cy);
  gl.uniform3fv(fond.U.ac, LUM.coul);
  for (const k of ['R', 't', 'en', 'on', 'dp', 'ma']) gl.uniform1f(fond.U[k], S[k]);
  gl.bindBuffer(gl.ARRAY_BUFFER, LUM.gl.maille);
  gl.disableVertexAttribArray(1);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.drawArrays(gl.TRIANGLES, 0, MAILLE * MAILLE * 6);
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
  gl.uniform1f(point.t, S.t % 1000);
  gl.drawArrays(gl.POINTS, nFils, nDevant - nFils);
  if (la) {
    dessinerChefs(gl, bon, q, c, S, dt);
    dessinerBonhomme(gl, bon, q, c, S);
    if (n > nDevant) {
      gl.bindBuffer(gl.ARRAY_BUFFER, b);
      gl.enableVertexAttribArray(1);
      gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 32, 0);
      gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 32, 16);
      gl.useProgram(point.p);
      gl.drawArrays(gl.POINTS, nDevant, n - nDevant);
    }
  }
}
