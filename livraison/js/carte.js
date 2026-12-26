'use strict';
// La carte en relief : un seul paquet de triangles pour toute la ville (WebGL), les noms et les repères par-dessus (canvas 2D).
const Carte = (() => {
  const VUE = { x: 0, y: 0, cap: 0, pente: Math.PI / 2, loin: 1500, sy: 0.4 };
  const F = 0.757; // focale, en hauteurs d'écran de référence (760), comme sur le croquis
  // largeur en mètres : la même liste de classes que donnees/carte.json
  const LARGE = [11, 9, 8, 6.5, 6.5, 5, 3.6, 3, 4, 1.5, 1.5, 1.5];
  const VERS = `attribute vec3 p;attribute vec2 n;attribute vec3 c;uniform vec4 cam;uniform vec4 rot;uniform vec3 pro;uniform vec2 bord;uniform vec4 teinte;varying vec4 coul;varying float brume;
void main(){vec2 q=p.xy+n*bord.x+(length(n)>0.?normalize(n)*bord.y:vec2(0.));vec2 d=q-cam.xy;float f=d.x*rot.x+d.y*rot.y,r=d.x*rot.y-d.y*rot.x,z=p.z-cam.z;
float u=f*rot.z+z*rot.w,w=f*rot.w-z*rot.z;gl_Position=vec4(pro.x*r+cam.w*w,pro.y*u,w*1.0001-2.,w);coul=teinte.a>0.?teinte:vec4(c,1.);brume=smoothstep(.55,1.,w/pro.z);}`;
  const FRAG = `precision mediump float;varying vec4 coul;varying float brume;void main(){gl_FragColor=vec4(mix(coul.rgb,vec3(.914,.937,.949),brume)*coul.a,coul.a);}`;
  let C, gl, x2, L, H, dpr, prog, U, tampons = {}, route = null, reperes = [], moi = null, choisie = null, enVille = false, attente = false, lignes = [], noms = [], poses = [], posesA = 0, dedans = [0, 0], gauche = 0;

  const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));

  // un tampon : position (3 nombres), largeur de part et d'autre (2), couleur (3 octets)
  function Paquet() {
    let f = new Float32Array(5000), c = new Uint8Array(4000), n = 0;
    return {
      point(x, y, z, a, b, k) {
        if (n * 5 === f.length) { const F = new Float32Array(2 * f.length), G = new Uint8Array(2 * c.length); F.set(f); G.set(c); f = F; c = G; }
        f[5 * n] = x; f[5 * n + 1] = y; f[5 * n + 2] = z; f[5 * n + 3] = a; f[5 * n + 4] = b;
        c[4 * n] = k[0]; c[4 * n + 1] = k[1]; c[4 * n + 2] = k[2]; n++;
      },
      envoyer(vieux) {
        const t = vieux || { f: gl.createBuffer(), c: gl.createBuffer() };
        t.n = n;
        gl.bindBuffer(gl.ARRAY_BUFFER, t.f);
        gl.bufferData(gl.ARRAY_BUFFER, f.subarray(0, 5 * n), gl.STATIC_DRAW);
        gl.bindBuffer(gl.ARRAY_BUFFER, t.c);
        gl.bufferData(gl.ARRAY_BUFFER, c.subarray(0, 4 * n), gl.STATIC_DRAW);
        return t;
      }
    };
  }

  // un ruban de rue : un rectangle par morceau, un hexagone à chaque point
  function ruban(P, pts, large, k) {
    const w = large / 2;
    pts.forEach((a, i) => {
      const b = pts[i + 1];
      if (b) {
        const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l * w, ny = (b[0] - a[0]) / l * w;
        for (const [q, s] of [[a, 1], [b, 1], [b, -1], [a, 1], [b, -1], [a, -1]]) P.point(q[0], q[1], 0, nx * s, ny * s, k);
      }
      for (let t = 1; t < 5; t++) for (const u of [0, t, t + 1]) P.point(a[0], a[1], 0, Math.cos(u * Math.PI / 3) * w, Math.sin(u * Math.PI / 3) * w, k);
    });
  }

  const trace = r => { const q = []; for (let j = 5; j < r.length; j += 2) q.push([r[j] / 10, r[j + 1] / 10]); return q; };

  function charger(carte, fond, dessus) {
    C = carte;
    gl = fond.getContext('webgl', { antialias: true, alpha: false });
    if (!gl) return false;
    x2 = dessus.getContext('2d');
    prog = gl.createProgram();
    for (const [t, s] of [[gl.VERTEX_SHADER, VERS], [gl.FRAGMENT_SHADER, FRAG]]) {
      const o = gl.createShader(t);
      gl.shaderSource(o, s);
      gl.compileShader(o);
      gl.attachShader(prog, o);
    }
    ['p', 'n', 'c'].forEach((a, i) => { gl.bindAttribLocation(prog, i, a); gl.enableVertexAttribArray(i); });
    gl.linkProgram(prog);
    gl.useProgram(prog);
    U = Object.fromEntries(['cam', 'rot', 'pro', 'bord', 'teinte'].map(u => [u, gl.getUniformLocation(prog, u)]));
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

    lireNoms();
    taille();
    return true;
  }

  // les triangles de la carte simple, seulement quand elle sert (environ 40 Mo)
  function batir() {
    if (tampons.sol) return;
    const sol = Paquet(), chemins = Paquet(), rues = Paquet(), bat = Paquet();
    for (const [T, k] of [[C.vert, hex('#cfe6d5')], [C.eau, hex('#a6d2e8')]]) for (let i = 0; i < T.length; i += 2) sol.point(T[i] / 10, T[i + 1] / 10, 0, 0, 0, k);
    for (const r of C.rues) ruban(r[0] > 8 ? chemins : rues, trace(r), LARGE[r[0]], hex(r[0] > 8 ? '#d6dfe4' : '#ffffff'));
    for (const b of C.batiments) {
      const h = b[0] / 10 * 0.75, n = b[1], px = i => b[2 + 2 * (i % n)] / 10, py = i => b[3 + 2 * (i % n)] / 10;
      for (let i = 0; i < n; i++) {
        const t = Math.abs(Math.cos(Math.atan2(py(i + 1) - py(i), px(i + 1) - px(i)) - 0.7)), k = [184 + t * 24, 197 + t * 20, 205 + t * 18];
        for (const [j, z] of [[i, 0], [i + 1, 0], [i + 1, h], [i, 0], [i + 1, h], [i, h]]) bat.point(px(j), py(j), z, 0, 0, k);
      }
      for (let i = 2 + 2 * n; i < b.length; i++) bat.point(px(b[i]), py(b[i]), h, 0, 0, [224, 231, 235]);
    }
    tampons = { sol: sol.envoyer(), chemins: chemins.envoyer(), rues: rues.envoyer(), bat: bat.envoyer() };
  }
  function vider() {
    for (const t of Object.values(tampons)) { gl.deleteBuffer(t.f); gl.deleteBuffer(t.c); }
    tampons = {};
  }

  // une étiquette possible au milieu de chaque tronçon qui a un nom
  function lireNoms() {
    noms = [];
    C.rues.forEach(r => {
      if (r[1] < 0 || r[0] > 7) return;
      const q = trace(r), a = q[(q.length - 1) >> 1], b = q[((q.length - 1) >> 1) + 1];
      noms.push({ t: C.noms[r[1]], x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2, g: r[0] < 3 ? 0.75 : 1 });
    });
    poses = [];
    posesA = 0;
  }

  function taille() {
    dpr = Math.min(2, window.devicePixelRatio || 1);
    L = gl.canvas.clientWidth;
    H = gl.canvas.clientHeight;
    for (const c of [gl.canvas, x2.canvas]) { c.width = L * dpr; c.height = H * dpr; }
    gl.viewport(0, 0, gl.canvas.width, gl.canvas.height);
  }

  // la caméra : VUE.x, VUE.y se trouve au milieu de l'écran, à la hauteur VUE.sy
  function camera() {
    const f = F * 760, y = (VUE.sy - 0.5) * H, a = VUE.pente + Math.atan(y / f), haut = VUE.loin * Math.sin(a), recul = VUE.loin * Math.cos(a), s = Math.sin(VUE.cap), c = Math.cos(VUE.cap);
    return { f, x: VUE.x - s * recul, y: VUE.y - c * recul, z: haut, s, c, sp: Math.sin(VUE.pente), cp: Math.cos(VUE.pente) };
  }

  // le milieu de la carte visible : décalé quand les panneaux sont à gauche (téléphone couché)
  const milieu = () => (gauche + L) / 2;

  function ecran(x, y, z = 0, K = camera()) {
    if (enVille) z += Ville.sol(x, y);
    const dx = x - K.x, dy = y - K.y, f = dx * K.s + dy * K.c, r = dx * K.c - dy * K.s, q = z - K.z, w = f * K.cp - q * K.sp;
    return w < 4 ? null : [milieu() + K.f * r / w, (K.cy || H / 2) - K.f * (f * K.sp + q * K.cp) / w, w];
  }

  // du doigt au sol
  function sol(px, py) {
    const K = camera(), r = (px - milieu()) / K.f, u = (H / 2 - py) / K.f, bas = K.sp - u * K.cp;
    if (bas < 0.02) return null;
    const w = K.z / bas, f = w * (K.cp + u * K.sp), d = w * r;
    return [K.x + f * K.s + d * K.c, K.y + f * K.c - d * K.s];
  }

  function peindre(t, bord = [1, 0], teinte = [0, 0, 0, 0]) {
    if (!t || !t.n) return;
    gl.uniform2fv(U.bord, bord);
    gl.uniform4fv(U.teinte, teinte);
    gl.bindBuffer(gl.ARRAY_BUFFER, t.f);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 20, 0);
    gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 20, 12);
    gl.bindBuffer(gl.ARRAY_BUFFER, t.c);
    gl.vertexAttribPointer(2, 3, gl.UNSIGNED_BYTE, true, 4, 0);
    gl.drawArrays(gl.TRIANGLES, 0, t.n);
  }

  // la ville réaliste mène sa caméra elle-même ; les repères se posent sur chaque image qu'elle annonce
  function dessinerVille() {
    Ville.envoyer({ bas: dedans[1] + 54, milieu: milieu(), sy: (dedans[0] + (H - dedans[1] - dedans[0]) * (moi ? 0.6 : 0.5)) / H, moi, heure: Carte.heure });
    return true;
  }
  function vueVille(m) { Object.assign(VUE, m.but); ecrire(m.K); }

  function basculer(oui) {
    oui = oui && Ville.prete;
    if (oui === enVille) return;
    enVille = oui;
    poses = [];
    if (oui) vider();
    gl.canvas.style.visibility = oui ? 'hidden' : '';
    document.body.classList.toggle('ville', oui);
    if (oui) Ville.itineraire(lignes);
  }

  // rend vrai quand l'image demandée est à jour
  function dessiner() {
    if (enVille) return dessinerVille();
    if (!attente) batir();
    const K = camera(), plat = Math.max(0, (VUE.pente - 0.7) / 0.87), gros = 1 + Math.max(0, VUE.loin - 300) / 1500, px = VUE.loin / K.f;
    gl.clearColor(0.914, 0.937, 0.949, 1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniform4f(U.cam, K.x, K.y, K.z, 2 * milieu() / L - 1);
    gl.uniform4f(U.rot, K.s, K.c, K.sp, K.cp);
    gl.uniform3f(U.pro, 2 * K.f / L, 2 * K.f / H, plat > 0.6 ? 1e6 : VUE.loin + 900);
    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.BLEND);
    peindre(tampons.sol);
    if (VUE.loin < 700) peindre(tampons.chemins);
    peindre(tampons.rues, [gros, Math.max(0.8, px)], [0.725, 0.784, 0.82, 1]);
    peindre(tampons.rues, [gros, 0]);
    // l'itinéraire : plein sur la route, en transparence par-dessus les toits
    const ligne = () => { peindre(route, [gros, Math.max(1.2, 1.6 * px)], [1, 1, 1, 1]); peindre(route, [gros, 0], [0, 0.392, 0.569, 1]); };
    ligne();
    gl.enable(gl.DEPTH_TEST);
    if (VUE.loin < 2600) peindre(tampons.bat);
    gl.disable(gl.DEPTH_TEST);
    gl.enable(gl.BLEND);
    peindre(route, [gros, 0], [0, 0.392, 0.569, 0.5]);
    gl.disable(gl.BLEND);
    if (choisie) { peindre(choisie, [gros * 1.3, 2 * px], [1, 1, 1, 1]); peindre(choisie, [gros * 1.3, 0], [0.89, 0.094, 0.216, 1]); }
    ecrire(K);
    return true;
  }

  function ecrire(K) {
    const x = x2, pris = [], [haut, bas] = dedans;
    x.setTransform(dpr, 0, 0, dpr, 0, 0);
    x.clearRect(0, 0, L, H);
    x.textBaseline = 'middle';
    x.lineJoin = 'round';
    const libre = b => b[0] > gauche + 4 && b[2] < L - 4 && b[1] > haut && b[3] < H - bas && !pris.some(c => b[0] < c[2] && b[2] > c[0] && b[1] < c[3] && b[3] > c[1]);
    const texte = (t, a, b, couleur) => { x.lineWidth = 5; x.strokeStyle = '#e9eff2'; x.strokeText(t, a, b); x.fillStyle = couleur; x.fillText(t, a, b); };
    for (const r of reperes) {
      const q = ecran(r.x, r.y, 0, K);
      if (!q || q[0] < -20 || q[0] > L + 20) continue;
      const y = q[1] - 35;
      x.fillStyle = r.barre ? '#ffb21c' : r.bleu ? '#006491' : r.fait ? '#7d8d96' : '#e31837';
      x.beginPath(); x.moveTo(q[0], q[1]); x.lineTo(q[0] - 13, y + 11); x.lineTo(q[0] + 13, y + 11); x.fill();
      x.beginPath(); x.arc(q[0], y, 19, 0, 7); x.fill();
      x.fillStyle = r.barre ? '#0b2f42' : '#fff';
      x.textAlign = 'center';
      x.font = '700 22px "Barlow Semi Condensed",sans-serif';
      x.fillText(r.fait ? '✓' : r.t, q[0], y + 1);
      x.font = '700 20px "Barlow Semi Condensed",sans-serif';
      const l = x.measureText(r.nom).width, vers = q[0] + 26 + l > L - 6;
      x.textAlign = vers ? 'right' : 'left';
      const nb = vers ? [q[0] - 28 - l, y - 13, q[0] - 22, y + 13] : [q[0] + 22, y - 13, q[0] + 28 + l, y + 13];
      if (!pris.some(c => nb[0] < c[2] && nb[2] > c[0] && nb[1] < c[3] && nb[3] > c[1])) texte(r.nom, q[0] + (vers ? -26 : 26), y, '#0b2f42');
      pris.push([q[0] - 21, y - 21, q[0] + 21, q[1]], vers ? [q[0] - 28 - l, y - 13, q[0], y + 13] : [q[0], y - 13, q[0] + 28 + l, y + 13]);
    }
    if (moi && enVille) {
      const q = ecran(moi.x, moi.y, 0, K);
      if (q) pris.push([q[0] - 40, q[1] - 50, q[0] + 40, q[1] + 34]);
    } else if (moi) {
      const q = ecran(moi.x, moi.y, 0, K);
      if (q) {
        x.save();
        x.translate(q[0], q[1]);
        x.scale(1, 0.55 + 0.45 * Math.sin(VUE.pente));
        x.fillStyle = '#00649130'; x.beginPath(); x.arc(0, 0, 38, 0, 7); x.fill();
        x.rotate(moi.cap - VUE.cap);
        x.beginPath(); x.moveTo(0, -26); x.lineTo(20, 19); x.lineTo(0, 9); x.lineTo(-20, 19); x.closePath();
        x.strokeStyle = '#fff'; x.lineWidth = 6; x.stroke();
        x.fillStyle = '#e31837'; x.fill();
        x.restore();
        pris.push([q[0] - 34, q[1] - 34, q[0] + 34, q[1] + 30]);
      }
    }
    // les noms de rue : on garde les mêmes le plus longtemps possible, on n'en cherche d'autres que 3 fois par seconde
    x.font = '600 16px "Barlow Semi Condensed",sans-serif';
    x.textAlign = 'center';
    const place = n => {
      const q = ecran(n.x, n.y, 0, K);
      if (!q) return false;
      const l = (n.l = n.l || x.measureText(n.t).width) / 2, b = [q[0] - l - 6, q[1] - 13, q[0] + l + 6, q[1] + 13];
      if (!libre(b)) return false;
      pris.push(b);
      texte(n.t, q[0], q[1], '#33505f');
      return true;
    };
    poses = poses.filter(place);
    if (performance.now() - posesA > 330 && VUE.loin < 3500) {
      posesA = performance.now();
      const vus = new Set(poses.map(n => n.t)), portee = VUE.loin * 1.6;
      const pres = noms.filter(n => !vus.has(n.t) && Math.abs(n.x - VUE.x) < portee && Math.abs(n.y - VUE.y) < portee);
      pres.forEach(n => { n.d = Math.hypot(n.x - VUE.x, n.y - VUE.y) * n.g; });
      pres.sort((a, b) => a.d - b.d);
      for (const n of pres) {
        if (poses.length >= 9) break;
        if (!vus.has(n.t) && place(n)) { vus.add(n.t); poses.push(n); }
      }
    }
  }

  function itineraire(listes) {
    const P = Paquet();
    lignes = listes || [];
    if (enVille) Ville.itineraire(lignes);
    for (const p of lignes) ruban(P, p, 6, [0, 100, 145]);
    route = P.envoyer(route);
  }

  function choisir(L) {
    if (!L) { choisie = null; return; }
    const P = Paquet();
    for (const r of L) ruban(P, trace(r), 7, [227, 24, 55]);
    choisie = P.envoyer();
  }

  // cadrer des points entre le haut et le bas laissés libres
  function cadrer(pts, haut, bas) {
    const X = pts.map(p => p[0]), Y = pts.map(p => p[1]), a = Math.min(...X), b = Math.max(...X), c = Math.min(...Y), d = Math.max(...Y);
    const l = L - gauche - 130, h = Math.max(110, H - haut - bas - 125), f = F * 760;
    return { x: (a + b) / 2, y: (c + d) / 2, cap: 0, pente: Math.PI / 2, loin: Math.min(27000, Math.max(260, f * Math.max((b - a) / l, (d - c) / h))), sy: (haut + 70 + (H - haut - bas - 125) / 2) / H };
  }

  return {
    VUE, charger, taille, dessiner, itineraire, choisir, cadrer, ecran, sol, lireNoms, vueVille, basculer, heure: 12,
    get enVille() { return enVille; },
    // pendant que la ville arrive : le fond seul, pour ne pas porter les deux cartes à la fois
    attendre: a => { attente = a; },
    reperes: r => { reperes = r; }, moi: m => { moi = m; }, marges: (h, b, g) => { dedans = [h, b]; gauche = g; }
  };
})();
