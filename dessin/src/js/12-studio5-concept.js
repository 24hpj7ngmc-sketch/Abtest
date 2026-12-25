// Le Studio, étape 5 du chantier (07/12) : l'étape Concept, par-dessus Planche (l'appli de dessin 2D, dessin/planche.html).
// Trois feuilles par création : face, profil, dos. « Dessiner » fabrique une feuille guide (le sol, l'axe de symétrie, une règle en
// mètres à la taille de la fiche, un joueur de 1,80 m) et la passe à Planche par le chemin de « Dessiner par-dessus » (IndexedDB
// « atelier-passage », 10-photo.js) : Planche ouvre un dessin neuf, la feuille en calque de référence, la symétrie allumée (face et
// dos), et le garde lié à la carte (champ « studio » du dessin : { id, vue }). Au retour, le Studio relit les dessins de Planche
// (IndexedDB « planche », en lecture seule) et montre ceux de la carte ; un toucher rouvre le dessin dans Planche (?d=…).
const VUES_CONCEPT_STUDIO = [
  ['face', 'Face', 'La vue de devant. La symétrie est allumée : un côté dessine l’autre.'],
  ['profil', 'Profil', 'La vue de côté, à la même échelle.'],
  ['dos', 'Dos', 'La vue de derrière. La symétrie est allumée.']
];
const CONCEPT_STUDIO = { urls: new Map(), jeton: 0 };
// la base de Planche, ouverte comme elle (mêmes rangements) pour ne rien casser si elle n'existe pas encore
function basePlancheStudio() {
  return new Promise((res, rej) => {
    try {
      const r = indexedDB.open('planche', 1);
      r.onupgradeneeded = () => {
        for (const n of ['dessins', 'blobs', 'brouillons']) if (!r.result.objectStoreNames.contains(n)) r.result.createObjectStore(n);
      };
      r.onsuccess = () => res(r.result);
      r.onerror = () => rej(r.error);
      r.onblocked = () => rej(new Error('blocked'));
    } catch (e) {
      rej(e);
    }
  });
}
function lirePlancheStudio(rangement, cle) {
  return basePlancheStudio().then(
    d =>
      new Promise((res, rej) => {
        try {
          const tx = d.transaction(rangement, 'readonly'),
            o = tx.objectStore(rangement),
            g = cle === undefined ? o.getAll() : o.get(cle);
          tx.oncomplete = () => {
            d.close();
            res(g.result);
          };
          tx.onerror = tx.onabort = () => {
            d.close();
            rej(tx.error);
          };
        } catch (e) {
          d.close();
          rej(e);
        }
      })
  );
}
// les dessins de Planche liés à la carte : { face, profil, dos } (le plus récent de chaque vue), chacun { id, titre, modifieLe, vignette, image }
async function dessinsConceptStudio(c) {
  const R = {};
  let L = [];
  try {
    L = (await lirePlancheStudio('dessins')) || [];
  } catch (_) {}
  for (const m of L) {
    const s = m && m.studio;
    if (!s || s.id !== c.id || !VUES_CONCEPT_STUDIO.some(v => v[0] === s.vue)) continue;
    if (!R[s.vue] || (+m.modifieLe || 0) > (+R[s.vue].modifieLe || 0)) R[s.vue] = m;
  }
  return R;
}
async function imagePlancheStudio(id) {
  if (!id) return '';
  if (CONCEPT_STUDIO.urls.has(id)) return CONCEPT_STUDIO.urls.get(id);
  let b = null;
  try {
    b = await lirePlancheStudio('blobs', id);
  } catch (_) {}
  if (!b) return '';
  const u = URL.createObjectURL(b);
  CONCEPT_STUDIO.urls.set(id, u);
  return u;
}
// la feuille guide d'une vue (1500 × 2000) : sur fond transparent, pour être le calque de référence du dessin
function feuilleConceptStudio(c, vue) {
  const W = 1500,
    H = 2000,
    k = document.createElement('canvas');
  k.width = W;
  k.height = H;
  const x = k.getContext('2d'),
    nomVue = (VUES_CONCEPT_STUDIO.find(v => v[0] === vue) || VUES_CONCEPT_STUDIO[0])[1],
    haut = c.taille > 0 ? c.taille : 4,
    sol = H - 260,
    // (la création tient dans 1 450 px de haut : l'échelle, en pixels par mètre)
    pm = 1450 / Math.max(haut, 2),
    trait = '#3b4a8c';
  x.lineCap = 'round';
  x.strokeStyle = x.fillStyle = trait;
  // le titre
  x.font = '600 44px Inter, system-ui, sans-serif';
  x.textBaseline = 'top';
  x.fillText(nomVue.toUpperCase() + ' · ' + c.nom, 70, 60);
  x.font = '400 30px Inter, system-ui, sans-serif';
  x.fillText((c.taille ? '≈ ' + String(c.taille).replace('.', ',') + ' m de haut' : 'taille libre') + ' · un carreau = 1 m', 70, 122);
  // le sol
  x.lineWidth = 5;
  x.beginPath();
  x.moveTo(60, sol);
  x.lineTo(W - 60, sol);
  x.stroke();
  // les carreaux d'un mètre, en pointillé léger
  x.lineWidth = 1.5;
  x.globalAlpha = 0.35;
  x.setLineDash([6, 12]);
  for (let m = 1; sol - m * pm > 190; m++) {
    x.beginPath();
    x.moveTo(60, sol - m * pm);
    x.lineTo(W - 60, sol - m * pm);
    x.stroke();
  }
  for (let m = 1; W / 2 + m * pm < W - 60; m++)
    for (const s of [-1, 1]) {
      x.beginPath();
      x.moveTo(W / 2 + s * m * pm, 190);
      x.lineTo(W / 2 + s * m * pm, sol);
      x.stroke();
    }
  x.globalAlpha = 1;
  // l'axe de symétrie (face et dos) ou l'axe du milieu (profil)
  x.lineWidth = 3;
  x.setLineDash([22, 16]);
  x.beginPath();
  x.moveTo(W / 2, 190);
  x.lineTo(W / 2, sol + 40);
  x.stroke();
  x.setLineDash([]);
  // la règle, à gauche : un trait par mètre, le chiffre, et la hauteur de la fiche
  x.font = '600 30px Inter, system-ui, sans-serif';
  x.textBaseline = 'middle';
  x.lineWidth = 3;
  for (let m = 0; sol - m * pm > 190; m++) {
    x.beginPath();
    x.moveTo(60, sol - m * pm);
    x.lineTo(92, sol - m * pm);
    x.stroke();
    if (m) x.fillText(m + ' m', 102, sol - m * pm);
  }
  if (c.taille) {
    x.strokeStyle = x.fillStyle = '#c0453a';
    x.setLineDash([14, 10]);
    x.beginPath();
    x.moveTo(60, sol - haut * pm);
    x.lineTo(W - 60, sol - haut * pm);
    x.stroke();
    x.setLineDash([]);
    x.textAlign = 'right';
    x.fillText('hauteur de la fiche', W - 70, sol - haut * pm - 26);
    x.textAlign = 'left';
    x.strokeStyle = x.fillStyle = trait;
  }
  // le joueur de 1,80 m, à droite : une tête, un corps
  const jx = W - 150,
    jh = 1.8 * pm;
  x.globalAlpha = 0.55;
  x.fillRect(jx - 0.23 * pm, sol - 0.83 * jh, 0.46 * pm, 0.83 * jh);
  x.fillRect(jx - 0.13 * pm, sol - jh, 0.26 * pm, 0.15 * jh);
  x.globalAlpha = 1;
  x.textAlign = 'center';
  x.textBaseline = 'top';
  x.font = '400 26px Inter, system-ui, sans-serif';
  x.fillText('1,80 m', jx, sol + 14);
  x.textAlign = 'left';
  // le pied de page
  x.font = '400 28px Inter, system-ui, sans-serif';
  x.fillText(vue === 'profil' ? 'Profil : l’avant à gauche.' : 'Symétrie : dessine un côté, l’autre suit.', 70, sol + 80);
  if (c.sert) x.fillText(String(c.sert).slice(0, 84) + (c.sert.length > 84 ? '…' : ''), 70, sol + 126);
  return k;
}
// le croquis d'exemple d'une vue (la création d'exemple) : la feuille guide, et par-dessus le contour de chaque pièce du modèle
function croquisConceptStudio(c, vue) {
  const k = feuilleConceptStudio(c, vue),
    x = k.getContext('2d'),
    W = k.width,
    sol = k.height - 260,
    pm = 1450 / Math.max(c.taille > 0 ? c.taille : 4, 2),
    m = c.modele && Array.isArray(c.modele.pieces) ? c.modele : { pieces: [] },
    gris = SM.gris;
  SM.gris = false;
  x.strokeStyle = '#1c1d22';
  x.lineWidth = 5;
  x.lineJoin = 'round';
  for (const p of m.pieces) {
    if (p.cache) continue;
    for (const j of p.sym ? [false, true] : [false]) {
      const M = matricePieceStudio(p, j),
        P = [];
      // (les sommets de sa forme ; une pièce de l'Atelier : les coins de sa boîte)
      const F = p.f === 'modele' ? null : formePieceStudio(p).v,
        S = [];
      if (F) for (let i = 0; i < F.length; i += 3) S.push([F[i], F[i + 1], F[i + 2]]);
      else for (let i = 0; i < 8; i++) S.push(coinPieceStudio(p, i));
      for (const v of S) {
        const q = appliquerStudio(M, v, 1);
        P.push([W / 2 + (vue === 'profil' ? -q[2] : vue === 'dos' ? -q[0] : q[0]) * pm, sol - q[1] * pm]);
      }
      // l'enveloppe des huit coins
      P.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
      const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]),
        bas = [],
        haut = [];
      for (const q of P) {
        while (bas.length >= 2 && cr(bas[bas.length - 2], bas[bas.length - 1], q) <= 0) bas.pop();
        bas.push(q);
      }
      for (const q of P.slice().reverse()) {
        while (haut.length >= 2 && cr(haut[haut.length - 2], haut[haut.length - 1], q) <= 0) haut.pop();
        haut.push(q);
      }
      const E = bas.slice(0, -1).concat(haut.slice(0, -1));
      if (E.length < 3) continue;
      x.beginPath();
      E.forEach((q, i) => (i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1])));
      x.closePath();
      x.stroke();
    }
  }
  SM.gris = gris;
  return k;
}
const aCroquisStudio = c => !!(c.exemple && c.modele && c.modele.pieces && c.modele.pieces.length);
// (sa petite image, sur fond blanc)
function vignetteCroquisStudio(c, vue) {
  const g = croquisConceptStudio(c, vue),
    k = document.createElement('canvas');
  k.width = 360;
  k.height = 480;
  const x = k.getContext('2d');
  x.fillStyle = '#fff';
  x.fillRect(0, 0, 360, 480);
  x.drawImage(g, 0, 0, 360, 480);
  return k.toDataURL('image/jpeg', 0.8);
}
// « Dessiner » : rouvrir le dessin de la vue s'il existe, sinon passer une feuille guide à Planche
async function dessinerConceptStudio(c, vue) {
  const D = await dessinsConceptStudio(c);
  if (D[vue]) return versPlanche('&d=' + encodeURIComponent(D[vue].id));
  // (la création d'exemple : son croquis est déjà sur la feuille, on dessine par-dessus)
  const k = aCroquisStudio(c) ? croquisConceptStudio(c, vue) : feuilleConceptStudio(c, vue),
    nomVue = (VUES_CONCEPT_STUDIO.find(v => v[0] === vue) || VUES_CONCEPT_STUDIO[0])[1];
  try {
    const blob = await new Promise((res, rej) => k.toBlob(b => (b ? res(b) : rej(new Error('image'))), 'image/png'));
    await passageDeposer({ blob, nom: c.nom, dossier: c.nom, posture: vue, cle: 'studio-' + c.id, studio: { id: c.id, vue, nom: c.nom, vueNom: nomVue }, quand: Date.now() });
  } catch (e) {
    return direStudio('Impossible de passer la feuille à Planche sur ce navigateur.');
  }
  versPlanche('&calque=1');
}
// l'écran de l'étape Concept : les trois feuilles
function conceptStudio(w, c) {
  const jeton = ++CONCEPT_STUDIO.jeton,
    g = cree('div', 'stconcept');
  g.id = 'stconcept';
  w.appendChild(cree('p', 'sttx', 'Le concept se dessine dans Planche (la page Dessins 2D), sur une feuille guide : le sol, une règle en mètres, un joueur de 1,80 m. Chaque dessin reste lié à cette création.'));
  const cases = {};
  for (const [k, n, aide] of VUES_CONCEPT_STUDIO) {
    const b = btnAcc('stfeuillec', () => dessinerConceptStudio(c, k));
    b.dataset.v = k;
    const im = cree('div', 'stfim');
    im.appendChild(ico('pinceau'));
    const tx = cree('div', 'stftx');
    tx.append(cree('b', '', n), cree('span', '', 'Dessiner'));
    b.append(im, tx);
    b.setAttribute('aria-label', n + ' : dessiner dans Planche. ' + aide);
    cases[k] = b;
    g.appendChild(b);
  }
  w.appendChild(g);
  // les dessins déjà faits (lus dans Planche) : leur vignette, et « Continuer »
  dessinsConceptStudio(c).then(async D => {
    let premiere = '';
    for (const [k, n] of VUES_CONCEPT_STUDIO) {
      const m = D[k];
      if (!m && aCroquisStudio(c) && cases[k].isConnected) {
        // la création d'exemple : un croquis tracé d'après son modèle
        const b = cases[k],
          i = cree('img');
        i.alt = '';
        i.src = vignetteCroquisStudio(c, k);
        b.classList.add('fait');
        b.dataset.x = '1';
        b.querySelector('.stftx span').textContent = 'Croquis d’exemple';
        b.setAttribute('aria-label', n + ' : le croquis d’exemple ; toucher pour dessiner par-dessus dans Planche');
        b.querySelector('.stfim').replaceChildren(i);
      }
      if (!m) continue;
      const u = await imagePlancheStudio(m.vignette || m.image);
      if (jeton !== CONCEPT_STUDIO.jeton || !cases[k].isConnected) return;
      const b = cases[k];
      b.classList.add('fait');
      b.querySelector('.stftx span').textContent = 'Continuer';
      b.setAttribute('aria-label', n + ' : continuer le dessin dans Planche');
      if (u) {
        const i = cree('img');
        i.alt = '';
        i.src = u;
        b.querySelector('.stfim').replaceChildren(i);
        if (!premiere) premiere = u;
      }
    }
    // la carte du tableau montre le concept (tant qu'elle n'a ni image de référence ni photo de son modèle)
    if (premiere && !c.vig && !(c.modele && c.modele.pieces && c.modele.pieces.length)) {
      try {
        const i = new Image();
        i.src = premiere;
        await i.decode();
        const k = document.createElement('canvas');
        k.width = 240;
        k.height = 160;
        const x = k.getContext('2d'),
          e = Math.max(240 / i.width, 160 / i.height);
        x.fillStyle = '#fff';
        x.fillRect(0, 0, 240, 160);
        x.drawImage(i, (240 - i.width * e) / 2, (160 - i.height * e) / 2, i.width * e, i.height * e);
        c.vigc = k.toDataURL('image/jpeg', 0.72);
        ecrireStudio();
      } catch (_) {}
    }
  });
}
// les dessins du concept, en fichiers PNG, pour l'envoi à Claude
async function fichiersConceptStudio(c) {
  const D = await dessinsConceptStudio(c),
    F = [];
  for (const [k] of VUES_CONCEPT_STUDIO) {
    if (!D[k] || !D[k].image) continue;
    try {
      const b = await lirePlancheStudio('blobs', D[k].image);
      if (b) F.push(new File([b], 'studio-' + c.id + '-concept-' + k + '.png', { type: 'image/png' }));
    } catch (_) {}
  }
  return F;
}
