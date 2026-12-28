// Le Direct, deuxième partie (25/12) : le chantier, une création longue (une île, un bâtiment…) qui se construit pièce par pièce sous les
// yeux de Grand Dieu tout-puissant, et qu'on peut revoir depuis le début. Le Claude qui travaille lance son script Blender avec
// dessin/direct_blender.py : chaque objet créé part aussitôt (sa forme et ses couleurs, pas une photo), et c'est le téléphone qui le
// dessine ; on tourne donc autour pendant que ça se construit. Des images (croquis, rendus) peuvent se glisser entre les pièces.
// Les pièces n'arrivent pas par le site (rien à republier) mais par une base Firestore : cet onglet relit sa fiche toutes les secondes et
// ne demande la suite que s'il y en a. Le réglage « projet/code » vient d'un lien (…/dessin/#direct=projet/code), gardé sur le téléphone,
// jamais dans le dépôt (il est public). « dossier:… » lit les mêmes fichiers dans un dossier du site (les essais).
// Une fiche : { session, titre, qui, etat (encours, pense, fini), pense (ce que le Claude cherche), n (le dernier lot), heure }. Un lot : { n, d } ; d = base64(gzip(JSON)), une liste de groupes
// { t (heure), ph (phrase), a: { s (fichier), m (lignes enlevées), x (lignes écrites), n (combien), d (le début du fichier, au départ) }, no (une note du journal de bord), o: [opérations] } : { o:'+', id, b, v, i, c, m, l } (une pièce), { o:'-', id } (enlevée), { o:'img', src }.
// Un modèle animé (direct_modele.js) : pt = la part d'une pièce, { o:'parts', L } la table des parts, { o:'scene', id, nom, d, n, P } une scène.
const CH = {
  cle: 'atelier.direct.flux',
  src: null,
  fiche: null,
  on: false,
  lu: 0,
  G: [],
  P: [],
  vivant: new Map(),
  blocs: [],
  anim: [],
  // la pièce en train de monter
  cours: null,
  // l'image montrée : depuis quand (elle reste 3 secondes)
  tImg: -1e9,
  // les mouvements : les parts (un groupe chacune, null : pas encore monté), les scènes, celle qu'on garde (null : toutes à la suite)
  parts: new Map(),
  scenes: new Map(),
  scene: null,
  joue: null,
  ecrit: null,
  sol: null,
  // le plein écran : le décalage de l'image, vers la place laissée libre
  ox: 0,
  oy: 0,
  libre: null,
  // k : le nombre de groupes montrés ; mode : direct, film ou pause
  k: 0,
  kVu: 0,
  mode: 'direct',
  auto: true,
  boite: null,
  minuterie: 0,
  occupe: false,
  racine: null,
  tPrec: 0
};
const CH_BLOC = 12000;
(function () {
  const m = /^#direct=(.+)$/.exec(location.hash);
  if (!m) return;
  try {
    localStorage.setItem(CH.cle, decodeURIComponent(m[1]));
    history.replaceState(null, '', '#direct');
  } catch (_) {}
})();
// ---------------------------------------------------------------- lire la base (ou un dossier)
function sourceChantier() {
  let r = '';
  try {
    r = localStorage.getItem(CH.cle) || '';
  } catch (_) {}
  if (!r) return null;
  if (r.startsWith('dossier:')) {
    const base = new URL(r.slice(8).replace(/\/*$/, '/'), location.href);
    if (base.origin !== location.origin) return null;
    const lire = async f => {
      const x = await chercher(base + f + '?t=' + Date.now(), { cache: 'no-store' });
      if (x.status === 404) return null;
      if (!x.ok) throw new Error('HTTP ' + x.status);
      return x.json();
    };
    return {
      fiche: () => lire('atelier/derniere.json'),
      lots: async (s, de, a) => (await Promise.all(Array.from({ length: Math.min(20, a - de) }, (_, i) => lire(s + '/' + (de + 1 + i) + '.json')))).filter(Boolean)
    };
  }
  const m = /^([a-z0-9-]+)\/([A-Za-z0-9_-]+)$/.exec(r);
  if (!m) return null;
  const doc = 'https://firestore.googleapis.com/v1/projects/' + m[1] + '/databases/(default)/documents/direct/' + m[2],
    val = v => ('integerValue' in v ? +v.integerValue : v.stringValue),
    champs = d => Object.fromEntries(Object.entries(d.fields || {}).map(([k, v]) => [k, val(v)]));
  return {
    // le dernier chantier de l'Atelier (26/12 : les autres ne se voient que dans l'appli centre/)
    fiche: async () => {
      const x = await chercher(doc + '/atelier/derniere', { cache: 'no-store' });
      if (x.status === 404) return null;
      if (!x.ok) throw new Error('HTTP ' + x.status);
      return champs(await x.json());
    },
    lots: async (s, de) => {
      const q = {
        from: [{ collectionId: s }],
        where: { fieldFilter: { field: { fieldPath: 'n' }, op: 'GREATER_THAN', value: { integerValue: String(de) } } },
        orderBy: [{ field: { fieldPath: 'n' } }],
        limit: 20
      };
      const x = await chercher(doc + ':runQuery', { method: 'POST', body: JSON.stringify({ structuredQuery: q }) });
      if (!x.ok) throw new Error('HTTP ' + x.status);
      return (await x.json()).filter(r => r.document).map(r => champs(r.document));
    }
  };
}
// une lecture qui ne répond pas est coupée (12 s ; 40 s pour les gros envois) et refaite : une coupure de réseau ne fige jamais le Direct
function chercher(url, o) {
  const c = new AbortController(),
    t = setTimeout(() => c.abort(), o.method ? 40000 : 12000);
  return fetch(url, { ...o, signal: c.signal }).then(async r => {
    const texte = await r.text();
    clearTimeout(t);
    return { ok: r.ok, status: r.status, json: async () => JSON.parse(texte), text: async () => texte };
  });
}
const octetsB64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
async function ouvrirLot(d) {
  const f = new Blob([octetsB64(d)]).stream().pipeThrough(new DecompressionStream('gzip'));
  return JSON.parse(await new Response(f).text());
}
// la connexion se surveille toute seule (28/12, « que ça n'arrive jamais ») : aucune demande ne reste sans réponse, et un raté se retente vite,
// puis toutes les 10 secondes au plus. Au bout de 3 secondes sans succès, le triangle jaune ; il part dès que ça remarche.
const PANNE = { rates: 0, depuis: 0, attente: 0 };
function connexion(ok) {
  if (ok) return void Object.assign(PANNE, { rates: 0, depuis: 0, attente: 0 });
  PANNE.depuis = PANNE.depuis || Date.now();
  PANNE.attente = Date.now() + Math.min(10000, 1000 * 2 ** PANNE.rates++);
}
const enPanne = f => (PANNE.depuis > 0 && Date.now() - PANNE.depuis > 3000) || (!!f && (!!f.trou || (!!f.panne && !['fini', 'enligne'].includes(f.etat) && Date.now() - Date.parse(f.heure) < 12e5)));
// le réseau ou l'appli revient : tout de suite
for (const [o, n] of [[window, 'online'], [document, 'visibilitychange']])
  o.addEventListener(n, () => {
    PANNE.attente = 0;
    if (document.visibilityState === 'visible') verifierChantier();
  });
// un lot manque : attendu dix secondes (triangle au bout de trois), puis sauté ; un trou n'arrête jamais le direct
function trouDuDirect(e, n) {
  const t = Date.now();
  if (e.trouA !== e.lu) Object.assign(e, { trouA: e.lu, trouT: t });
  if (t - e.trouT > 10000) e.lu = n;
  return t - e.trouT > 3000 && t - e.trouT <= 10000;
}
async function verifierChantier() {
  if (!DI.on || CH.occupe || Date.now() < PANNE.attente || document.visibilityState !== 'visible') return;
  if (!CH.src) CH.src = sourceChantier();
  if (!CH.src) return proposerRelier();
  CH.occupe = true;
  try {
    const f = await CH.src.fiche();
    CH.reseau = 'ok';
    if (f && f.session) {
      if (!CH.fiche || CH.fiche.session !== f.session) {
        viderChantier();
        // un chantier qui commence pendant qu'on regarde se construit depuis le début
        CH.neuf = !CH.lue;
      }
      CH.fiche = f;
      // le chantier passe devant l'ancien Direct tant qu'il est le plus récent
      const passe = !DI.data || String(f.heure) >= String(DI.data.heure || '');
      if (passe !== CH.on) basculerChantier(passe);
      while (CH.on && DI.on && CH.lu < f.n) {
        const L = await CH.src.lots(f.session, CH.lu, f.n);
        if (!L.length) {
          f.trou = trouDuDirect(CH, f.n);
          break;
        }
        // les lots se suivent : un trou (un lot pas encore lisible) attend la relecture suivante
        let suite = false;
        for (const l of L.sort((a, b) => a.n - b.n)) {
          if (l.n !== CH.lu + 1) break;
          const L = await ouvrirLot(l.d);
          for (const g of L)
            try {
              ajouterGroupe(g);
            } catch (e) {
              console.warn('Direct : un envoi illisible est passé', e);
            }
          CH.lu = l.n;
          suite = true;
        }
        f.trou = !suite && trouDuDirect(CH, L[0].n - 1);
        if (!suite) break;
      }
      // on arrive en cours de route : tout ce qui est déjà fait est là d'un coup, la suite se construit sous les yeux
      if (CH.neuf && CH.G.length) {
        CH.neuf = false;
        CH.k = CH.G.length;
        montrerChantier(CH.k, true);
      }
    }
    CH.lue = true;
    connexion(true);
  } catch (e) {
    CH.reseau = 'horsligne';
    connexion(false);
  } finally {
    CH.occupe = false;
    if (CH.on) majChantier();
  }
}
// L'appli de l'écran d'accueil (iPhone) n'a pas la mémoire de Safari : le lien ouvert dans Safari n'y sert à rien.
// Tant que cet appareil n'est pas relié, l'onglet propose de coller le lien (ou le code seul), une fois.
function proposerRelier() {
  if ($('#direlier')) return;
  const b = cree('form', 'direlier'),
    i = cree('input'),
    m = cree('p', ''),
    ok = btnAcc('', null, cree('span', '', 'Relier'));
  b.id = 'direlier';
  i.type = 'text';
  i.placeholder = 'Colle ton lien du Direct';
  i.autocomplete = 'off';
  i.autocapitalize = 'off';
  i.spellcheck = false;
  i.setAttribute('aria-label', 'Lien du Direct');
  ok.type = 'submit';
  m.setAttribute('role', 'status');
  m.textContent = 'Pour voir ici les créations de Claude, à faire une seule fois.';
  b.addEventListener('submit', async e => {
    e.preventDefault();
    if (ok.disabled) return;
    let v = i.value.trim();
    try {
      v = decodeURIComponent(v.split('#direct=').pop());
    } catch (_) {}
    if (/^[A-Za-z0-9_-]{16,}$/.test(v)) v = 'abtest-jeu/' + v;
    const rate = t => {
      try {
        localStorage.removeItem(CH.cle);
      } catch (_) {}
      m.textContent = t;
      ok.disabled = false;
    };
    if (!/^[a-z0-9-]+\/[A-Za-z0-9_-]+$/.test(v)) return rate('Ce n’est pas le lien du Direct. Copie-le en entier, puis colle-le ici.');
    ok.disabled = true;
    m.textContent = 'Je vérifie…';
    try {
      localStorage.setItem(CH.cle, v);
      const src = sourceChantier();
      await src.fiche();
      CH.src = src;
      b.remove();
      verifierChantier();
    } catch (x) {
      rate(/HTTP 4/.test(x.message) ? 'Ce lien n’est pas le bon.' : 'Pas de réseau pour l’instant : réessaie.');
    }
  });
  b.append(i, ok, m);
  $('#direct .dihisto').prepend(b);
}
// ---------------------------------------------------------------- les pièces
function viderChantier() {
  for (const b of CH.blocs) if (b.mesh) b.mesh.geometry.dispose();
  for (const a of CH.anim) a.mesh.geometry.dispose();
  if (CH.racine) while (CH.racine.children.length) CH.racine.remove(CH.racine.children[0]);
  CH.parts.clear();
  CH.scenes.clear();
  fermerPartie();
  CH.scene = CH.joue = null;
  Object.assign(CH, { lu: 0, G: [], P: [], vivant: new Map(), blocs: [], anim: [], k: 0, kVu: 0, mode: 'direct', auto: true, sol: null, boite: null, neuf: true, cours: null, gVu: undefined, tImg: -1e9 });
}
// une partie jouée par le robot (direct_film.py, 28/12, « je veux voir le direct de sa simulation ») : ses images à la suite, la dernière reçue seulement
function garderPartie(g, L, pas) {
  fermerPartie();
  g.suite = true;
  const U = L.filter(u => String(u).startsWith('data:image/')).map(u => URL.createObjectURL(new Blob([octetsB64(u.split(',')[1])], { type: 'image/jpeg' })));
  CH.partie = { g, U, V: U.map(u => Object.assign(new Image(), { src: u })), pas: Math.max(40, +pas || 120) };
}
function fermerPartie() {
  if (CH.partie) CH.partie.U.forEach(u => URL.revokeObjectURL(u));
  CH.partie = null;
}
// la partie reste à l'écran tant que rien d'autre ne s'est montré après elle
const partieVue = k => {
  const g = CH.G.slice(0, k).filter(x => x.img || x.P.length).pop();
  return g && g.suite ? g : null;
};
function jouerPartie(now) {
  const p = CH.partie,
    im = $('#dichimg');
  if (!p || im.hidden || im._g !== p.g || !p.V.every(v => v.complete)) return;
  const u = p.U[Math.floor((now - (p.t0 ??= now)) / p.pas) % p.U.length];
  if (im.src !== u) im.src = u;
}
function ajouterGroupe(g) {
  const n = CH.G.length + 1;
  g.P = [];
  g.ote = [];
  for (const o of g.o || []) {
    if (o.o === 'img') {
      g.img = String(o.src).startsWith('data:image/') ? o.src : '';
      if (o.suite && Array.isArray(o.film)) garderPartie(g, o.film, o.pas);
    }
    if (o.o === 'parts') poserParts(o.L);
    if (o.o === 'tex') CH_PEAUX.set(o.nom, matierePeau(o));
    if (o.o === 'scene') {
      CH.scenes.set(o.id, o);
      // le mouvement que Claude vient d'écrire se joue aussitôt (le premier, s'il en a changé plusieurs)
      if (CH.neuf === false && !CH.scenes.has(CH.ecrit)) CH.ecrit = o.id;
    }
    if (o.o === '-') CH.scenes.delete(o.id);
    const vieux = (o.o === '+' || o.o === '-') && CH.vivant.get(o.id);
    if (vieux) {
      vieux.g1 = n;
      CH.vivant.delete(o.id);
      g.ote.push(vieux);
    }
    if (o.o !== '+') continue;
    const p = lirePiece(o);
    p.g0 = n;
    p.g1 = Infinity;
    g.P.push(p);
    CH.vivant.set(o.id, p);
    CH.P.push(p);
    // un bloc ne mélange pas les parts : chacune bouge seule
    p.pt = o.pt || 'body';
    let b = CH.blocs.filter(b => b.pt === p.pt && b.tx === p.tx).pop();
    if (!b || b.n + p.n > CH_BLOC) CH.blocs.push((b = { n: 0, P: [], mesh: null, forme: false, pt: p.pt, tx: p.tx }));
    p.de = b.n;
    p.bloc = b;
    b.n += p.n;
    b.P.push(p);
    b.forme = false;
  }
  g.o = null;
  g.n = n;
  // une phrase ou des lignes seules gardent le nom de la pièce d'avant
  if (!g.ph && n > 1) g.ph = CH.G[n - 2].ph;
  // sa part du temps de montage : une grosse pièce monte plus longtemps, sans écraser les petites
  g.u = g.P.length + g.ote.length ? 1 + Math.min(4, Math.sqrt(g.P.reduce((a, p) => a + p.n, 0) / 3000)) : 0.05;
  CH.G.push(g);
}
// une pièce : v = les sommets (16 bits, dans la boîte b), i = les triangles, m = la couleur de chaque triangle (dans c), l = lisse
function lirePiece(o) {
  const V = new Uint16Array(octetsB64(o.v).buffer),
    brut = octetsB64(o.i).buffer,
    I = o.g ? new Uint32Array(brut) : new Uint16Array(brut),
    M = o.m ? octetsB64(o.m) : null,
    [x0, y0, z0, dx, dy, dz] = o.b,
    n = I.length,
    pos = new Float32Array(n * 3),
    nor = new Float32Array(n * 3),
    col = new Float32Array(n * 3),
    som = o.l ? new Float32Array(V.length) : null;
  for (let t = 0; t < n; t += 3) {
    for (let j = 0; j < 3; j++) {
      const s = I[t + j] * 3,
        q = (t + j) * 3;
      pos[q] = x0 + (V[s] / 65535) * dx;
      pos[q + 1] = y0 + (V[s + 1] / 65535) * dy;
      pos[q + 2] = z0 + (V[s + 2] / 65535) * dz;
      const c = o.c[M ? M[t / 3] : 0] || o.c[0];
      col.set(c, q);
    }
    const a = t * 3,
      ux = pos[a + 3] - pos[a],
      uy = pos[a + 4] - pos[a + 1],
      uz = pos[a + 5] - pos[a + 2],
      vx = pos[a + 6] - pos[a],
      vy = pos[a + 7] - pos[a + 1],
      vz = pos[a + 8] - pos[a + 2],
      N = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx],
      l = Math.hypot(...N) || 1;
    for (let j = 0; j < 3; j++) {
      if (som) for (let e = 0; e < 3; e++) som[I[t + j] * 3 + e] += N[e];
      else for (let e = 0; e < 3; e++) nor[a + j * 3 + e] = N[e] / l;
    }
  }
  if (som)
    for (let t = 0; t < n; t++) {
      const s = I[t] * 3,
        l = Math.hypot(som[s], som[s + 1], som[s + 2]) || 1;
      for (let e = 0; e < 3; e++) nor[t * 3 + e] = som[s + e] / l;
    }
  let uv = null;
  if (o.tx) {
    const U = new Uint16Array(octetsB64(o.u).buffer);
    uv = new Float32Array(n * 2);
    for (let t = 0; t < n; t++) for (let e = 0; e < 2; e++) uv[t * 2 + e] = U[I[t] * 2 + e] / 65535;
  }
  return { n, pos, nor, col, uv, tx: o.tx || '', min: [x0, y0, z0], max: [x0 + dx, y0 + dy, z0 + dz] };
}
const viePiece = (p, k) => p.g0 <= k && k < p.g1;
let CH_MAT = null;
// les peaux à images d'un modèle (couleur, relief dans le repère de la pièce, brillance et lueur) : la même matière que dans le jeu (matPeau, atelier/gfx/kit.js)
const CH_PEAUX = new Map();
function matierePeau(q) {
  const im = u => {
      const i = new Image(),
        t = new THREE.Texture(i);
      i.onload = () => {
        t.needsUpdate = true;
        DI.dirty = true;
      };
      i.src = u;
      t.anisotropy = 4;
      return t;
    },
    M = new THREE.MeshPhongMaterial({ map: im(q.c), specularMap: im(q.m), shininess: q.dur || 28, specular: q.spec || 0x625c56 });
  if (q.r) {
    M.normalMap = im(q.r);
    M.normalMapType = 1;
  }
  M.onBeforeCompile = s => {
    s.uniforms.bord = { value: new THREE.Color(q.bord || 0xffb98a) };
    s.fragmentShader =
      'uniform vec3 bord;\n' +
      s.fragmentShader.replace(
        '#include <emissivemap_fragment>',
        'vec3 vP=normalize(vViewPosition);float cr=pow(1.-clamp(dot(normal,vP),0.,1.),3.5);totalEmissiveRadiance+=diffuseColor.rgb*texture2D(specularMap,vUv).g*1.5+bord*cr*(.10+.25*texture2D(specularMap,vUv).r)*(.55+.45*normal.y);'
      );
  };
  M.customProgramCacheKey = () => 'peau';
  return M;
}
function meshChantier(pos, nor, col, idx, uv, tx) {
  if (!CH_MAT) CH_MAT = new THREE.MeshLambertMaterial({ color: 0xffffff, vertexColors: true });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  if (uv) g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  if (idx) g.setIndex(new THREE.BufferAttribute(idx, 1));
  const m = new THREE.Mesh(g, (uv && CH_PEAUX.get(tx)) || CH_MAT);
  m.castShadow = m.receiveShadow = true;
  // la boîte change à chaque pièce : on ne trie pas par le champ de vue
  m.frustumCulled = false;
  return m;
}
// un bloc : ses pièces dans un seul maillage (peu d'ordres de dessin, même pour une île) ; l'index dit lesquelles se voient
function formerBloc(b) {
  if (!b.forme) {
    if (b.mesh) {
      b.mesh.parent.remove(b.mesh);
      b.mesh.geometry.dispose();
    }
    const pos = new Float32Array(b.n * 3),
      nor = new Float32Array(b.n * 3),
      col = new Float32Array(b.n * 3),
      uv = b.tx ? new Float32Array(b.n * 2) : null;
    for (const p of b.P) {
      pos.set(p.pos, p.de * 3);
      nor.set(p.nor, p.de * 3);
      col.set(p.col, p.de * 3);
      if (uv) uv.set(p.uv, p.de * 2);
    }
    b.mesh = meshChantier(pos, nor, col, new Uint32Array(b.n), uv, b.tx);
    partChantier(b.pt).dedans.add(b.mesh);
    b.forme = true;
  }
  const ix = b.mesh.geometry.index;
  let n = 0;
  for (const p of b.P) if (viePiece(p, CH.kVu) && !p.anim) for (let i = 0; i < p.n; i++) ix.array[n++] = p.de + i;
  ix.count = n;
  ix.needsUpdate = true;
  b.mesh.visible = n > 0;
  b.sale = false;
}
// montrer les k premiers groupes ; les pièces qui viennent d'arriver tombent en place
function montrerChantier(k, saut) {
  k = Math.max(0, Math.min(CH.G.length, k));
  const a = CH.kVu,
    lo = Math.min(a, k),
    hi = Math.max(a, k);
  finirAnims();
  CH.cours = null;
  CH.kVu = k;
  let mn = null,
    mx = null,
    tris = 0;
  for (const p of CH.P) {
    if ((p.g0 > lo && p.g0 <= hi) || (p.g1 > lo && p.g1 <= hi)) p.bloc.sale = true;
    if (!viePiece(p, k)) continue;
    tris += p.n / 3;
    mn = mn ? mn.map((v, i) => Math.min(v, p.min[i])) : p.min.slice();
    mx = mx ? mx.map((v, i) => Math.max(v, p.max[i])) : p.max.slice();
  }
  CH.boite = mn && { min: mn, max: mx };
  CH.tris = tris;
  majChantier();
}
// ---------------------------------------------------------------- les mouvements
// une part : un groupe posé sur son pivot (dans celui de son parent, comme K.inst), et dedans ses pièces, qui gardent les mesures du modèle
function partChantier(nom) {
  let q = CH.parts.get(nom);
  if (!q) {
    q = { g: new THREE.Group(), dedans: new THREE.Group(), repos: [0, 0, 0], anim: [], v: null };
    q.g.add(q.dedans);
    CH.racine.add(q.g);
    CH.parts.set(nom, q);
  }
  return q;
}
function poserParts(L) {
  const T = new Map(L.map(x => [x[0], x]));
  for (const [nom, parent, pivot, anim] of L) {
    const q = partChantier(nom),
      a = T.get(parent),
      pp = a ? a[2] : [0, 0, 0];
    (a && a[0] !== nom ? partChantier(parent).g : CH.racine).add(q.g);
    q.repos = pivot.map((v, i) => v - pp[i]);
    q.dedans.position.set(-pivot[0], -pivot[1], -pivot[2]);
    q.anim = anim;
  }
}
const REPOS_PART = [0, 0, 0, 0, 0, 0, 1, 1, 1, 1];
// une valeur d'une scène à l'instant u (0 à 1, en boucle) : une courbe lisse (Catmull-Rom) entre les poses reçues
function valeurScene(c, u) {
  if (typeof c === 'number') return c;
  const n = c.length,
    x = u * n,
    i = Math.floor(x),
    f = x - i,
    [a, b, d, e] = [c[(i + n - 1) % n], c[i % n], c[(i + 1) % n], c[(i + 2) % n]];
  return b + 0.5 * f * (d - a + f * (2 * a - 5 * b + 4 * d - e + f * (3 * (b - d) + e - a)));
}
// à chaque image : les anim du kit (K.pose), et la scène par-dessus ; d'une scène à l'autre, une demi-seconde de fondu
function bougerParts(t) {
  const S = [...CH.scenes.values()];
  let j = CH.joue;
  if (!S.length) j = CH.joue = null;
  else {
    const garde = CH.scenes.get(CH.scene),
      ecrit = CH.scenes.get(CH.ecrit);
    CH.ecrit = null;
    let s = garde || ecrit || (j && CH.scenes.get(j.s.id)) || S[0];
    if (!garde && !ecrit && j && s === j.s && t - j.t >= s.d) s = S[(S.indexOf(s) + 1) % S.length];
    if (!j || s !== j.s || (!garde && t - j.t >= s.d)) {
      for (const q of CH.parts.values()) q.de = q.v;
      j = CH.joue = { s, t, fondu: !!j };
      majScene();
    }
  }
  const u = j ? ((t - j.t) / j.s.d) % 1 : 0,
    f = j && j.fondu ? Math.min(1, (t - j.t) / 0.5) : 1,
    k = f * f * (3 - 2 * f);
  for (const [nom, q] of CH.parts) {
    const P = j && j.s.P[nom];
    if (!P && !q.v && !q.anim.length) continue;
    const v = (q.v = REPOS_PART.map((r, i) => {
        let b = P ? valeurScene(P[i], u) : r;
        // la courbe dépasse un peu : une échelle ne passe pas sous zéro
        if (i > 5) b = Math.max(0, b);
        return k < 1 && q.de ? q.de[i] + (b - q.de[i]) * k : b;
      })),
      m = { rot: v.slice(0, 3), pos: v.slice(3, 6), scl: v.slice(6, 9) };
    for (const a of q.anim) {
      const i = 'xyz'.indexOf(a.axis),
        w = t * (a.sp || 1) + (a.ph || 0),
        x = (a.base || 0) + (a.spin ? w : (a.abs ? Math.abs(Math.sin(w)) : Math.sin(w)) * (a.amp === undefined ? 1 : a.amp) * v[9]);
      if (a.k === 'scl') m.scl[i] *= 1 + x;
      else (m[a.k] || m.rot)[i] += x;
    }
    q.g.position.set(q.repos[0] + m.pos[0], q.repos[1] + m.pos[1], q.repos[2] + m.pos[2]);
    q.g.rotation.set(...m.rot);
    // une échelle nulle n'a pas d'inverse : la part se cache
    q.g.visible = m.scl.every(x => Math.abs(x) > 0.002);
    if (q.g.visible) q.g.scale.set(...m.scl);
  }
}
// le bouton des mouvements : toucher garde la scène suivante ; après la dernière, elles s'enchaînent de nouveau
function sceneSuivante() {
  const L = [...CH.scenes.keys()],
    i = L.indexOf(CH.scene);
  CH.scene = i + 1 < L.length ? L[i + 1] : null;
  if (CH.scene) bougerParts(performance.now() / 1000);
  majScene();
}
function majScene() {
  const b = $('#discene'),
    s = CH.joue && CH.scenes.get(CH.joue.s.id);
  if (!b) return;
  b.hidden = !s;
  if (!s) return;
  b.lastChild.textContent = s.nom;
  b.classList.toggle('on', !!CH.scene);
  b.setAttribute('aria-label', (CH.scene ? 'Mouvement gardé : ' : 'Les mouvements à la suite : ') + s.nom + '. Toucher pour le suivant');
}
// une pièce monte de bas en haut (l'index, trié par hauteur, s'allonge) ; celle qu'elle remplace rougit, puis s'efface par le bas
let CH_VIF = null,
  CH_ROUGE = null;
function monterGroupe(g, d) {
  if (!CH_VIF) {
    CH_VIF = new THREE.MeshLambertMaterial({ color: 0xffffff, vertexColors: true, emissive: 0x24366f });
    CH_ROUGE = new THREE.MeshLambertMaterial({ color: 0xff7a66, vertexColors: true, emissive: 0x7a140c });
  }
  const t = performance.now(),
    corrige = g.ote.length > 0,
    mettre = (p, neuf) => {
      // du plus bas au plus haut pour monter ; l'inverse pour s'effacer par le bas quand une nouvelle pièce monte à la place
      const N = p.n / 3,
        h = new Float32Array(N),
        o = new Uint32Array(N),
        sens = neuf || !g.P.length ? 1 : -1,
        ix = new Uint32Array(p.n);
      for (let i = 0; i < N; i++) {
        o[i] = i;
        h[i] = (p.pos[i * 9 + 1] + p.pos[i * 9 + 4] + p.pos[i * 9 + 7]) * sens;
      }
      o.sort((x, y) => h[x] - h[y]);
      for (let i = 0; i < N; i++) for (let j = 0; j < 3; j++) ix[i * 3 + j] = o[i] * 3 + j;
      const m = meshChantier(p.pos, p.nor, p.col, ix, p.uv, p.tx);
      m.material = neuf ? CH_VIF : CH_ROUGE;
      m.geometry.index.count = neuf ? 0 : p.n;
      m.visible = !neuf;
      partChantier(p.pt).dedans.add(m);
      if (neuf) p.anim = true;
      CH.anim.push({ p, mesh: m, neuf, t, d, corrige });
    };
  for (const p of g.ote.slice(0, 24)) mettre(p, false);
  for (const p of g.P.slice(0, 24)) mettre(p, true);
}
function finirAnims(t) {
  if (CH.anim.length && t !== undefined) CH_VIF.emissiveIntensity = 1 - Math.pow(Math.min(1, (t - CH.anim[0].t) / CH.anim[0].d), 4);
  CH.anim = CH.anim.filter(x => {
    let u = t === undefined ? 1 : (t - x.t) / x.d;
    if (u < 1) {
      // une correction : l'ancienne reste rouge un instant avant de laisser la place
      const r = x.corrige ? Math.min(0.3, 1200 / x.d) : 0;
      u = Math.max(0, (u - r) / (1 - r));
      const n = Math.round((x.p.n / 3) * (x.neuf ? u : 1 - u)) * 3;
      x.mesh.geometry.index.count = n;
      x.mesh.visible = n > 0;
      return true;
    }
    if (x.neuf) {
      x.p.anim = false;
      x.p.bloc.sale = true;
    }
    x.mesh.parent.remove(x.mesh);
    x.mesh.geometry.dispose();
    return false;
  });
}
// combien de temps monter le groupe suivant : du direct, sans retard ajouté ; tout ce qui attend est posé en 6 secondes, une pièce seule en 2,5
function dureeGroupe() {
  const N = CH.G.length;
  if (CH.mode === 'film') return Math.min(2000, 40000 / N);
  let u = 0;
  for (let i = CH.kVu; i < N; i++) u += CH.G[i].u;
  return Math.max(120, Math.min(2500, (6000 * CH.G[CH.kVu].u) / u));
}
// ---------------------------------------------------------------- le dessin (appelé par boucleDirect)
function boucleChantier(now) {
  const dt = Math.min(0.1, (now - CH.tPrec) / 1000 || 0);
  CH.tPrec = now;
  jouerPartie(now);
  const N = CH.G.length;
  // une image reste 3 secondes à l'écran avant la pièce suivante
  const g = CH.G[CH.kVu - 1];
  if (g !== CH.gVu) {
    CH.gVu = g;
    CH.tImg = g && g.img ? now : -1e9;
  }
  // une pièce à la fois : la suivante commence quand celle-ci est montée (l'horloge de la page, pas celle de l'image)
  const ici = performance.now();
  if (CH.neuf === false && CH.k !== CH.kVu) montrerChantier(CH.k, true);
  if (CH.kVu < N && CH.mode !== 'pause' && now - CH.tImg > 3000 && (!CH.cours || ici >= CH.cours.fin)) {
    const d = dureeGroupe(),
      // l'onglet était caché longtemps : le retard se rattrape d'un coup, sauf les dernières pièces
      k = CH.mode === 'direct' && N - CH.kVu > 40 && d <= 120 ? N - 10 : CH.kVu + 1;
    montrerChantier(k);
    CH.k = k;
    const x = CH.G[k - 1];
    if (d >= 250) monterGroupe(x, d);
    CH.cours = { g: x, fin: ici + d, d };
    if (k >= N && CH.mode === 'film') CH.mode = 'direct';
  }
  if (CH.anim.length) finirAnims(ici);
  bougerParts(ici / 1000);
  for (const b of CH.blocs) if (b.sale || !b.forme) formerBloc(b);
  const v = DI.vue;
  const z = placeLibre();
  if (CH.boite) {
    // une île (elle descend sous zéro) flotte, sans le sol de l'Atelier ; un bâtiment est posé dessus, un rien plus haut
    const b = poserDirect(CH.boite, { ref: 0, sol: CH.boite.min[1] < -0.3 ? 0 : 1 });
    DI.sol.position.y = -0.02;
    // le cadrage suit la construction tant qu'on n'a pas touché la vue
    const c = $('#dicv'),
      a = c.clientHeight ? Math.max(0.2, z ? z.w / z.h : c.clientWidth / c.clientHeight) : 1,
      loin = z ? c.clientHeight / z.h : 1,
      // une partie jouée par le robot dit d'où la regarder (`cadre` de la scène, 28/12) : près de lui, pas toute la map
      pres = CH.joue && CH.joue.s.cadre,
      but = pres ? { tx: pres.tx, ty: pres.ty, tz: pres.tz, d: pres.d * loin, el: pres.el || v.el } : { tx: b.cx, ty: b.cy, tz: b.cz, d: b.R * recul(a) * 0.86 * loin },
      // la caméra va vers la pièce qui monte, si elle monte assez longtemps ; toucher la vue l'arrête, « Centrer » la relance
      x = CH.auto && CH.anim.length && CH.cours && CH.cours.d >= 1000 ? CH.cours.g : null,
      carte = carteDirect(),
      f = CH.cadre || carte ? 1 - Math.exp(-dt * (x ? 1.2 : carte ? 1.6 : 2)) : 1;
    if (carte) {
      CARTE.tout = but.d;
      but.d *= 0.6;
      // l'arrivée : de haut et de loin, la caméra descend en tournant
      if (!CH.cadre) Object.assign(v, { tx: b.cx, ty: b.cy, tz: b.cz, d: but.d * 2.4, el: 82, az: v.az - 40 });
    }
    if (x) {
      const L = x.P.length ? x.P : x.ote,
        q = [0, 1, 2].map(i => (Math.min(...L.map(p => p.min[i])) + Math.max(...L.map(p => p.max[i]))) / 2),
        r = Math.max(...L.map(p => Math.hypot(...p.max.map((m, i) => m - p.min[i])))) / 2,
        dx = q[0] - b.cx,
        dz = q[2] - b.cz;
      but.tx += dx * 0.55;
      but.ty += (q[1] - b.cy) * 0.55;
      but.tz += dz * 0.55;
      but.d = Math.min(but.d, Math.max(but.d * 0.55, r * recul(a) * 1.5 * loin));
      if (DI.tourne && Math.hypot(dx, dz) > b.R * 0.2) {
        const e = ((((Math.atan2(dx, dz) * 180) / Math.PI + 20 - v.az) % 360) + 540) % 360 - 180;
        v.az += e * (1 - Math.exp(-dt * 0.7));
      }
    }
    Object.assign(v, b);
    if (CH.auto) for (const x in but) v[x] += (but[x] - v[x]) * f;
    if (carte) pasCarte(dt);
    CH.suit = !!x;
    CH.cadre = true;
  } else {
    DI.rep.visible = false;
    fondDirect(false);
  }
  if (DI.tourne) v.az += dt * (CH.suit || carteDirect() ? 3 : 9);
  const c = $('#dicv'),
    w = c.clientWidth,
    h = c.clientHeight;
  if (!w || !h) return;
  if (renderer._cw !== w || renderer._ch !== h) renderer.setSize(w, h, false);
  if (c.width !== cv.width || c.height !== cv.height) {
    c.width = cv.width;
    c.height = cv.height;
  }
  camDirect(w / h);
  // le plein écran : la pièce se place au milieu de ce que le journal et le code laissent libre
  const gl = 1 - Math.exp(-dt * 4);
  CH.ox += ((z ? w / 2 - z.x : 0) - CH.ox) * gl;
  CH.oy += ((z ? h / 2 - z.y : 0) - CH.oy) * gl;
  // (camDirect refait la matrice à chaque image)
  const m = DI.cam.projectionMatrix.elements;
  m[8] += (2 * CH.ox) / w;
  m[9] -= (2 * CH.oy) / h;
  renderer.render(DI.scene, DI.cam);
  c.getContext('2d').drawImage(cv, 0, 0);
  CH.images = (CH.images || 0) + 1;
}
// la hauteur du sol sous le regard : les points les plus bas des pièces à moins de 12 m (sinon 40 m), sans le dessous de la scène
function solChantier(x, z) {
  for (const r of [12, 40]) {
    const Y = [];
    for (const p of CH.P) {
      if (!viePiece(p, CH.kVu) || p.min[0] > x + r || p.max[0] < x - r || p.min[2] > z + r || p.max[2] < z - r) continue;
      for (let i = 0; i < p.pos.length; i += 3) if (Math.abs(p.pos[i] - x) < r && Math.abs(p.pos[i + 2] - z) < r && p.pos[i + 1] > CH.boite.min[1] + 1 && p.nor[i + 1] > 0.3) Y.push(p.pos[i + 1]);
    }
    if (Y.length > 5) return Y.sort((a, b) => a - b)[Math.floor(Y.length * 0.2)];
  }
  return null;
}
// en plein écran, la 3D se met au milieu du plus grand espace que l'en-tête, les deux bulles et les boutons laissent libre ;
// mesuré deux fois par seconde (null : rien d'assez grand, elle reste au milieu de l'écran)
function placeLibre() {
  if (!DI.plein) return (CH.libre = null);
  const t = performance.now();
  if (CH.libre && t < CH.libre.t) return CH.libre;
  const W = innerWidth,
    H = innerHeight,
    O = ['#direct .ditete', '#dicode', '#dinote', '#direct .dioutils'].map((s, i) => ((r = $(s).getBoundingClientRect()) => ({ g: r.left, h: r.top, d: r.right, b: r.bottom - (i ? 0 : 20) }))()).filter(o => o.d > o.g && o.b > o.h),
    X = [0, W, ...O.flatMap(o => [o.g, o.d])],
    Y = [0, H, ...O.flatMap(o => [o.h, o.b])];
  let m = null;
  for (const g of X)
    for (const d of X)
      if (d - g >= 110)
        for (const h of Y)
          for (const b of Y) {
            const w = d - g,
              k = b - h;
            if (k < 110 || O.some(o => o.g < d && g < o.d && o.h < b && h < o.b)) continue;
            const note = w * k * Math.sqrt(Math.min(w / k, k / w));
            if (!m || note > m.note) m = { x: (g + d) / 2, y: (h + b) / 2, w, h: k, note };
          }
  if (m) m.t = t + 500;
  return (CH.libre = m);
}
// ---------------------------------------------------------------- l'onglet
function construireChantier() {
  if ($('#dichantier')) return;
  const p = cree('div', 'dichantier');
  p.id = 'dichantier';
  const r = cree('input');
  r.type = 'range';
  r.id = 'dichk';
  r.min = 0;
  r.step = 1;
  r.setAttribute('aria-label', 'Revoir la construction');
  r.addEventListener('input', () => {
    CH.k = +r.value;
    CH.mode = CH.k >= CH.G.length ? 'direct' : 'pause';
    montrerChantier(CH.k, true);
  });
  const l = cree('div', 'dichl'),
    film = btnAcc('', () => {
      CH.k = 0;
      CH.mode = 'film';
      montrerChantier(0, true);
    }, ico('tourne'), cree('span', '', 'Revoir du début')),
    dir = btnAcc('', () => {
      CH.k = CH.G.length;
      CH.mode = 'direct';
      montrerChantier(CH.k, true);
    }, ico('direct'), cree('span', '', 'En direct'));
  film.id = 'dichfilm';
  dir.id = 'dichdir';
  l.append(film, dir);
  // le journal de bord : des notes écrites pour Grand Dieu tout-puissant (pas la réflexion brute) ; toucher une note y retourne
  const j = cree('div', 'dichj');
  j.id = 'dichj';
  j.setAttribute('aria-label', 'Journal de bord');
  // le fichier que Claude écrit : ses dernières lignes changées
  const e = cree('div', 'dicode');
  e.id = 'dicode';
  e.hidden = true;
  e.append(cree('b', '', ''), cree('span', '', ''), cree('pre', '', ''));
  p.append(e, j, r, l);
  // la dernière note, pour le plein écran (bullesChantier)
  const no = cree('p', 'dinote');
  no.id = 'dinote';
  no.append(cree('div', 'dipasse'), cree('span', '', ''), cree('i', '', ''));
  $('#direct .dihisto').appendChild(p);
  $('#direct .ditete').appendChild(no);
  const sc = btnAcc('', sceneSuivante, ico('lecture'), cree('span', '', ''));
  sc.id = 'discene';
  sc.hidden = true;
  $('#direct .dioutils').after(sc);
  bullesChantier();
  const im = cree('img', 'dichimg');
  im.id = 'dichimg';
  im.alt = 'Image de l’étape';
  im.hidden = true;
  $('#dicv').after(im);
  const touche = () => {
    CH.auto = false;
    CH.sol = null;
  };
  $('#dicv').addEventListener('pointerdown', touche);
  $('#dicv').addEventListener('wheel', touche, { passive: true });
  $('#dicentre').addEventListener('click', () => (CH.auto = true));
}
// le code et le texte, deux bulles en plein écran (25/12, sa demande) : on les déplace au doigt (le code par son titre), leur coin
// change leur taille ; places et tailles gardées à part debout (d) et couché (c). Hors du plein écran, le code reprend sa place dans l'onglet
function bullesChantier() {
  const cle = 'atelier.direct.bulles',
    p = $('#direct'),
    B = { code: $('#dicode'), note: $('#dinote') },
    coin = {},
    sens = () => (innerWidth > innerHeight ? 'c' : 'd');
  let T = { d: {}, c: {} };
  try {
    const L = JSON.parse(localStorage.getItem(cle));
    if (L && L.d && L.c) T = L;
  } catch (_) {}
  // l'écran sans l'encoche, et la place de départ : debout le code en haut et le texte en bas, couché les deux à droite
  const ecran = () => {
      const o = $('#direct .dioutils').getBoundingClientRect(),
        t = getComputedStyle($('#direct .ditete'));
      return { g: parseFloat(t.paddingLeft) - 16 || 0, h: parseFloat(t.paddingTop) - 10 || 0, d: o.right + 10, b: o.bottom + 12, o: o.top, og: o.left };
    },
    depart = (n, E) => {
      if (sens() === 'c') {
        const x = innerWidth / 2;
        return n === 'note' ? { x, y: E.h + 10, w: E.d - x - 10, h: 92 } : { x, y: E.h + 108, w: E.d - x - 10, h: E.o - E.h - 116 };
      }
      const w = E.d - E.g - 20;
      return n === 'note' ? { x: E.g + 10, y: E.o - 91, w, h: 83 } : { x: E.g + 10, y: E.h + 66, w, h: 134 };
    },
    borne = (x, a, b) => Math.round(Math.max(a, Math.min(b, x))),
    placer = () => {
      if (!DI.plein) {
        if (B.code.parentNode === p) {
          $('#dichantier').prepend(B.code);
          B.code.removeAttribute('style');
        }
        return;
      }
      if (B.code.parentNode !== p) p.append(B.code, coin.code, B.note, coin.note);
      const E = ecran();
      for (const n in B) {
        const v = T[sens()][n] || depart(n, E),
          w = borne(v.w, 130, E.d - E.g - 8),
          x = borne(v.x, E.g + 4, E.d - w - 4),
          // jamais sous les boutons : son coin ne s'attraperait plus
          bas = x + w + 12 > E.og ? E.o - 4 : E.b,
          h = borne(v.h, n === 'note' ? (sens() === 'c' ? 44 : 41) : 74, bas - E.h - 8),
          y = borne(v.y, E.h + 4, bas - h - 4);
        Object.assign(B[n].style, { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px' });
        Object.assign(coin[n].style, { left: x + w + 'px', top: y + h + 'px' });
      }
      p.classList.toggle('grandn', B.note.clientHeight > (sens() === 'c' ? 24 : 21) * 3.5);
      CH.libre = null;
      calerNote();
    },
    // e : ce qu'on touche ; bouge(départ, x, y) rend la nouvelle place
    prendre = (e, n, bouge) => {
      let d = null;
      e.addEventListener('pointerdown', q => {
        if (!DI.plein || d || q.target.closest('pre')) return;
        const s = B[n].style;
        d = { x: q.clientX, y: q.clientY, v: { x: parseFloat(s.left), y: parseFloat(s.top), w: parseFloat(s.width), h: parseFloat(s.height) }, id: q.pointerId };
        for (const x of [B[n], coin[n]]) {
          x.classList.add('tenu');
          x.style.zIndex = 4;
        }
        for (const x in B) if (x !== n) B[x].style.zIndex = coin[x].style.zIndex = '';
        e.setPointerCapture(q.pointerId);
        q.preventDefault();
      });
      e.addEventListener('pointermove', q => {
        if (!d || q.pointerId !== d.id) return;
        T[sens()][n] = bouge(d.v, q.clientX - d.x, q.clientY - d.y);
        placer();
      });
      const lache = q => {
        if (!d || q.pointerId !== d.id) return;
        d = null;
        B[n].classList.remove('tenu');
        coin[n].classList.remove('tenu');
        // ce qui est gardé est ce qu'on voit (dans l'écran), pas jusqu'où le doigt est allé
        const s = B[n].style;
        if (T[sens()][n]) T[sens()][n] = { x: parseFloat(s.left), y: parseFloat(s.top), w: parseFloat(s.width), h: parseFloat(s.height) };
        try {
          localStorage.setItem(cle, JSON.stringify(T));
        } catch (_) {}
      };
      for (const x of ['pointerup', 'pointercancel', 'lostpointercapture']) e.addEventListener(x, lache);
    };
  for (const n in B) {
    coin[n] = cree('div', 'dicoin');
    coin[n].id = 'dicoin' + n;
    coin[n].setAttribute('aria-hidden', 'true');
    prendre(B[n], n, (v, x, y) => ({ ...v, x: v.x + x, y: v.y + y }));
    // le texte grandit de ligne en ligne
    const l = () => (sens() === 'c' ? 24 : 21);
    prendre(coin[n], n, (v, x, y) => ({ ...v, w: v.w + x, h: n === 'note' ? Math.max(1, Math.round((v.h + y - 20) / l())) * l() + 20 : v.h + y }));
  }
  CH.ranger = placer;
  addEventListener('resize', placer);
  placer();
}
function basculerChantier(oui) {
  construireChantier();
  CH.on = oui;
  $('#direct').classList.toggle('chantier', oui);
  if (oui) {
    retirerDirect();
    DI.affiche = 0;
    if (!CH.racine) CH.racine = new THREE.Group();
    DI.scene.add(CH.racine);
    CH.cadre = false;
  } else {
    DI.scene.remove(CH.racine);
    DI.sol.position.y = 0;
    $('#dichimg').hidden = true;
    $('#direct .dihtitre').firstChild.textContent = 'Dernières étapes';
    DI.cleVue = '';
    afficherEtapeDirect();
  }
  DI.dirty = true;
  majDirect();
}
// le fichier en cours : tout de suite en direct, à sa place dans « Revoir » ; les lignes s'écrivent
function majCode() {
  const e = $('#dicode'),
    direct = CH.mode === 'direct';
  let g = null;
  for (let i = direct ? CH.G.length : CH.kVu; i > 0 && !g; i--) if (CH.G[i - 1].a) g = CH.G[i - 1];
  // la fenêtre reste toujours là (25/12, sa demande) : les dernières lignes, ou un mot tant que rien n'est écrit
  e.hidden = false;
  if (!g) {
    clearInterval(CH.frappe);
    CH.codeVu = null;
    e.firstChild.textContent = 'Code';
    e.children[1].textContent = '';
    if (!e.lastChild.querySelector('.divient')) e.lastChild.replaceChildren(cree('span', 'divient', 'Les lignes de code s’écriront ici.'));
    return;
  }
  const a = g.a,
    pre = e.lastChild,
    s = Math.round((Date.now() - Date.parse(g.t)) / 1000);
  e.firstChild.textContent = a.s;
  e.children[1].textContent = nb(a.n) + (a.d ? ' lignes' : a.n > 1 ? ' lignes changées' : ' ligne changée') + (direct && s < 600 ? ', il y a ' + (s < 60 ? Math.max(0, s) + ' s' : Math.floor(s / 60) + ' min') : '');
  if (CH.codeVu === g) return;
  CH.codeVu = g;
  clearInterval(CH.frappe);
  pre.textContent = '';
  if (a.m) pre.appendChild(cree('del', '', a.m.replace(/^/gm, '− ')));
  if (!a.x) return;
  // d : le fichier tel qu'il est au départ du chantier, rien n'y a encore changé
  const t = a.d ? a.x : a.x.replace(/^/gm, '+ '),
    ins = cree(a.d ? 'span' : 'ins', '', '');
  pre.appendChild(ins);
  // il s'écrit en 4 secondes au plus ; une page ouverte après coup le montre entier
  if (!direct || s > 30 || matchMedia('(prefers-reduced-motion: reduce)').matches) {
    ins.textContent = t;
    return;
  }
  let n = 0;
  CH.frappe = setInterval(() => {
    n += Math.max(2, Math.ceil(t.length / 80));
    ins.textContent = t.slice(0, n);
    pre.scrollTop = pre.scrollHeight;
    if (n >= t.length) clearInterval(CH.frappe);
  }, 50);
}
// la dernière note s'écrit comme au clavier, en 5 secondes au plus ; la fin, invisible, garde déjà sa place : rien ne saute.
// Le texte agrandi montre aussi les notes d'avant, au-dessus
function majNote(notes) {
  const g = notes[notes.length - 1] || null;
  if (CH.noteVu === g) return;
  CH.noteVu = g;
  clearInterval(CH.plume);
  CH.plume = 0;
  const e = $('#dinote'),
    t = g ? g.no : '',
    ecrire = n => {
      e.children[1].textContent = t.slice(0, n);
      e.children[2].textContent = t.slice(n);
      e.classList.toggle('ecrit', n < t.length);
      calerNote();
    };
  e.firstChild.innerHTML = '';
  for (const x of notes.slice(-12, -1)) e.firstChild.appendChild(cree('p', '', x.no));
  if (!g || CH.mode !== 'direct' || Date.now() - Date.parse(g.t) > 30000 || matchMedia('(prefers-reduced-motion: reduce)').matches) return ecrire(t.length);
  const t0 = performance.now(),
    v = Math.max(0.03, t.length / 5000);
  ecrire(0);
  CH.plume = setInterval(() => {
    const n = Math.min(t.length, Math.floor((performance.now() - t0) * v));
    ecrire(n);
    if (n >= t.length) clearInterval(CH.plume);
  }, 33);
}
// un texte plus long que sa place monte à mesure qu'il s'écrit ; une note ancienne se lit depuis son début
function calerNote() {
  const e = $('#dinote');
  if (!e || !e.clientHeight) return;
  const h = parseFloat(getComputedStyle(e).lineHeight) || 21,
    n = Math.max(1, Math.round(e.clientHeight / h)),
    ligne = Math.round(e.children[2].offsetTop / h);
  e.scrollTop = CH.plume || $('#direct').classList.contains('grandn') ? (ligne - n + 1) * h : 0;
}
function majChantier() {
  const f = CH.fiche,
    p = $('#direct');
  if (!f || !p || !CH.on) return;
  const N = CH.G.length,
    k = CH.kVu,
    g = CH.G[k - 1],
    panne = enPanne(f),
    hors = CH.reseau === 'horsligne' || panne,
    vieux = !(Date.now() - Date.parse(f.heure) < DI.perime),
    et = hors ? 'horsligne' : (f.etat === 'fini' || f.etat === 'enligne' || vieux) && !(k < N && CH.mode === 'direct') ? 'fini' : 'encours';
  p.dataset.etat = et;
  p.toggleAttribute('data-panne', panne);
  p.classList.toggle('sansmodele', !k);
  $('#dietat').lastChild.textContent = hors ? (panne ? 'Réparation en cours' : 'Reconnexion') : et === 'fini' ? 'Terminé' : k < N && CH.mode !== 'direct' ? 'Revoir' : 'En direct';
  $('#dinom').textContent = f.titre || 'Direct';
  // tout ce qui est fait est montré, et la suite s'écrit : on dit que ça réfléchit, à quoi, et depuis quand
  const pense = f.etat === 'pense' && et === 'encours' && k === N && CH.mode === 'direct' && !(CH.cours && performance.now() < CH.cours.fin);
  p.classList.toggle('pense', pense);
  $('#diphrase').textContent = pense ? 'Claude réfléchit… ' + (f.pense || '') : (g && g.ph) || (et === 'encours' ? 'Le travail commence…' : '');
  const l = [];
  if (pense) l.push(ilYaDirect(f.heure).replace('il y a', 'depuis'));
  else if (g) l.push(CH.mode === 'direct' && k === N && et === 'encours' ? 'Dernière pièce ' + ilYaDirect(g.t) : ilYaDirect(g.t));
  if (CH.tris) l.push(nb(CH.tris) + ' triangles');
  $('#diquand').textContent = l.join(' · ');
  $('#direct .dihtitre').firstChild.textContent = 'Étape ' + nb(k) + ' sur ' + nb(N);
  $('#diverif').textContent = '';
  $('#divide').hidden = $('#dimsg').hidden = $('#diancien').hidden = true;
  const r = $('#dichk');
  r.max = N;
  r.value = k;
  r.style.setProperty('--p', (N ? (100 * k) / N : 0) + '%');
  $('#dichdir').classList.toggle('on', CH.mode === 'direct');
  $('#dichfilm').classList.toggle('on', CH.mode === 'film');
  const notes = CH.G.filter(x => x.no && (x.n <= k || CH.mode === 'direct')),
    j = $('#dichj'),
    cle = f.session + notes.map(x => x.n).join();
  majNote(notes);
  if (j.dataset.cle !== cle) {
    j.dataset.cle = cle;
    j.innerHTML = '';
    if (notes.length) j.appendChild(cree('b', '', 'Journal de bord'));
    for (const x of notes.reverse())
      j.appendChild(
        btnAcc('dichn', () => {
          CH.k = x.n;
          CH.mode = CH.k >= CH.G.length ? 'direct' : 'pause';
          montrerChantier(CH.k, true);
        }, cree('span', '', x.no))
      );
  }
  majScene();
  majCode();
  const im = $('#dichimg'),
    // un chantier sans pièce 3D (une appli, 26/12) : sa dernière image reste à l'écran, au lieu d'un fond vide
    seule = !CH.P.length,
    film = partieVue(k),
    s = (g && g.img) || (film && film.img) || (seule && CH.G.slice(0, k).reduce((x, y) => y.img || x, '')) || '';
  // un film prend la suite de sa première image
  im._g = film;
  if (s && im._s !== s) im.src = im._s = s;
  // en direct, la dernière photo laisse la 3D revenir après quelques secondes ; en « Revoir », elle reste
  im.hidden = !s || (!seule && !film && CH.mode === 'direct' && k === N && performance.now() - CH.tImg > 6000);
}
window.CHANTIER = { CH, DI, bouger: bougerParts, verifier: verifierChantier, ranger: () => CH.ranger && CH.ranger() };
