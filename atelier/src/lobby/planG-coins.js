// [lobby/planG-coins.js] (V21.9, plan G du village, étape 4) Les coins à découvrir de l'île d'essai au niveau 6 (planGOn, lobby/planG.js ; PLANG_COINS, lobby/planG-chemins.js).
// Chaque coin a son décor : les belvédères, une rambarde en pierre au bord du vide et un banc ; les ruines, une arche, des colonnes brisées et des murets ;
// le grand arbre, le plus grand arbre des packs, 2,8 fois plus grand (semé par pksSemer, lobby/packs.js) ; le ponton, des planches sur le lac et une barque ;
// la grotte, celle du paysage (payCave la pose près de son coin, pgGrotte) ; la cascade, là où une rivière tombe de l'île (des rochers sur ses deux rives, pksSemer).
// La première fois qu'on arrive dans un coin, son nom s'affiche en haut de l'écran (pgBandeau, aux couleurs de la charte du pivert : le nom en crème,
// « Découvert ! » en lavande), une seule fois par coin ; les coins découverts vont dans save.coinsG (un champ nouveau, que les vieilles versions ignorent ;
// rien ne passe par le réseau). Sur la carte : une étoile lavande par coin découvert (pgCoinsCarte) ; sous le titre du menu de la grande carte,
// « 3 / 7 coins découverts » (pgCoinsTexte).
const PGK = { root: null, obs: [], vide: [], marche: [], ancre: {}, t: 0, tb: 0 },
  PGK_R = 26; // on découvre un coin à moins de 26 m (ou à moins de 14 m de son décor)
const pgCoin = id => PLANG_COINS.find(c => c[3] === id);
// les coins découverts (save.coinsG : leurs noms courts)
const pgVus = () => (Array.isArray(save.coinsG) ? save.coinsG : []);
// ---- le plan des décors : où va chaque pièce ; refait à chaque fois (quelques centaines de hAt), lu par pgCoinsDecor, pgCoinsMarche et planGVide
function pgCoinsPlan() {
  const o = { pieces: [], obs: [], vide: [], marche: [], ancre: {} };
  PGK.vide = o.vide;
  if (!planGOn()) return o;
  const piece = (m, x, z, ry, s, y) => o.pieces.push({ m, x, z, ry, s: s || 1, y: y === undefined ? hAt(x, z) : y });
  // les belvédères : au bord du vide, dans l'axe du centre de l'île vers le coin
  for (const id of ['nord', 'est']) {
    const c = pgCoin(id),
      l = Math.hypot(c[1], c[2]),
      ux = c[1] / l,
      uz = c[2] / l,
      tx = uz,
      tz = -ux,
      ry = Math.atan2(ux, uz),
      h = r => hAt(ux * r, uz * r);
    let E = l;
    for (let r = l; r <= RI - 6; r++) {
      if (h(r) - h(r + 3) > 0.9) break; // le bord : là où le sol se met à tomber
      E = r - 1;
    }
    for (const k of [-1, 0, 1]) {
      const r = E - Math.abs(k) * 0.5,
        x = ux * r + tx * k * 4.05,
        z = uz * r + tz * k * 4.05;
      piece('set.rambarde', x, z, ry - k * 0.02);
      for (const f of [-1.5, 0, 1.5]) o.obs.push([x + tx * f, z + tz * f, 0.7]);
    }
    const bx = ux * (E - 4.2),
      bz = uz * (E - 4.2);
    piece('set.banc', bx, bz, ry);
    o.obs.push([bx + tx * 0.6, bz + tz * 0.6, 0.45], [bx - tx * 0.6, bz - tz * 0.6, 0.45]);
    o.vide.push([ux * (E - 2.5), uz * (E - 2.5), 9]);
    o.ancre[id] = [ux * (E - 3), uz * (E - 3)];
  }
  // les ruines : l'arche face au centre de l'île, des colonnes brisées en rond, des murets
  {
    const c = pgCoin('ruines'),
      x = c[1],
      z = c[2],
      ry = Math.atan2(-x, -z);
    piece('set.arche', x, z, ry);
    o.obs.push(
      [x + Math.cos(ry) * 1.5, z - Math.sin(ry) * 1.5, 0.6],
      [x - Math.cos(ry) * 1.5, z + Math.sin(ry) * 1.5, 0.6]
    );
    [
      [0.5, 7, 1.15],
      [1.7, 8.5, 1],
      [2.9, 6.8, 1.3],
      [3.9, 8, 1.05],
      [5.2, 7.4, 1.2]
    ].forEach(([a, r, s], i) => {
      const cx = x + Math.sin(ry + a) * r,
        cz = z + Math.cos(ry + a) * r;
      piece('set.colonne', cx, cz, i * 1.3, s);
      o.obs.push([cx, cz, 0.55 * s]);
    });
    [
      [1.1, 11, 0.3],
      [2.4, 11.5, -0.4],
      [4.6, 10.5, 0.2]
    ].forEach(([a, r, d]) => {
      const cx = x + Math.sin(ry + a) * r,
        cz = z + Math.cos(ry + a) * r,
        rr = ry + a + Math.PI / 2 + d;
      piece('set.muret', cx, cz, rr);
      for (const f of [-0.9, 0.9]) o.obs.push([cx + Math.cos(rr) * f, cz - Math.sin(rr) * f, 0.45]);
    });
    o.vide.push([x, z, 14]);
    o.ancre.ruines = [x, z];
  }
  // le grand arbre (semé par pksSemer) : la place autour, nette
  {
    const c = pgCoin('arbre');
    let A = [c[1], c[2]],
      hb = hAt(c[1], c[2]);
    for (
      let r = 4;
      r <= 20;
      r += 4 // sur le haut du coin (un creux le cacherait), pas sur une pente raide
    )
      for (let a = 0; a < 6.28; a += 0.4) {
        const x = c[1] + Math.cos(a) * r,
          z = c[2] + Math.sin(a) * r,
          y = hAt(x, z),
          pe = Math.abs(hAt(x + 3, z) - hAt(x - 3, z)) + Math.abs(hAt(x, z + 3) - hAt(x, z - 3));
        if (pe < 3 && y > hb + 0.5 && Math.hypot(x, z) < RI - 16) {
          hb = y;
          A = [x, z];
        }
      }
    o.vide.push([A[0], A[1], 7]);
    o.ancre.arbre = A;
  }
  // le ponton : du bord du lac le plus proche du coin, droit sur l'eau, une barque amarrée au bout
  {
    const c = pgCoin('ponton');
    let best = null;
    for (let a = 0; a < 6.28; a += 0.09) {
      const ux = Math.cos(a),
        uz = Math.sin(a),
        h = r => hAt(c[1] + ux * r, c[2] + uz * r);
      let rs = -1;
      for (let r = 0; r < 70; r += 1)
        if (h(r) < 0.4) {
          rs = r;
          break;
        }
      if (rs < 0 || h(rs + 6) > -0.9 || h(rs + 10) > -0.9) continue; // de l'eau profonde devant le pied
      const sc = rs * 0.15 + (h(rs - 5) - h(rs)) * 1.5; // près du coin, et la rive la plus douce
      if (!best || sc < best.sc) best = { sc, rs, ux, uz };
    }
    if (best) {
      const { ux, uz } = best,
        sx = c[1] + ux * best.rs,
        sz = c[2] + uz * best.rs,
        yd = Math.max(hAt(sx, sz), -0.75) + 0.4, // le tablier
        y = yd - 0.5, // (le tablier du modèle est à 0,5 m au-dessus de son origine)
        ry = Math.atan2(ux, uz),
        mx = sx + ux * 4.6,
        mz = sz + uz * 4.6;
      piece('set.ponton', mx, mz, ry, 1, y);
      piece('set.barque', sx + ux * 8 + uz * 2.4, sz + uz * 8 - ux * 2.4, ry + 0.25, 1, -0.75);
      o.marche.push({ q: [sx, sz, uz, ux], x0: -1.2, x1: 1.2, z0: -0.7, z1: 9.5, ya: yd + 0.06, yb: yd + 0.06 });
      o.vide.push([sx, sz, 5], [mx, mz, 6]);
      o.ancre.ponton = [mx, mz];
    }
  }
  // la grotte : là où payCave l'a posée
  if (PAY.caveF) o.ancre.grotte = PAY.caveF;
  {
    const c = pgCoin('cascade');
    o.ancre.cascade = [c[1], c[2]];
  }
  return o;
}
// la grotte du plan G : sur une pente près de son coin, la bouche vers le bas de la pente (appelé par payCave, lobby/paysage-chemins.js)
function pgGrotte() {
  const c = pgCoin('grotte');
  let best = null;
  for (let r = 0; r <= 33; r += 3)
    for (let a = 0; a < 6.28; a += 0.26) {
      const x = c[1] + Math.cos(a) * r,
        z = c[2] + Math.sin(a) * r,
        gx = (hAt(x + 3, z) - hAt(x - 3, z)) / 6,
        gz = (hAt(x, z + 3) - hAt(x, z - 3)) / 6,
        sl = Math.hypot(gx, gz);
      if (sl < 0.3 || payNearRoad(x, z, 7)) continue;
      const d = [-gx / sl, -gz / sl],
        sc = Math.abs(sl - 0.6) + r * 0.012;
      if (!best || sc < best.sc) best = { sc, d, x, z, bx: x - d[0] * 4, bz: z - d[1] * 4 };
    }
  return best;
}
// ---- les décors dans la scène (après payCave, dans payBuild : lobby/paysage-vie.js)
function pgCoinsDecor() {
  if (PGK.root) {
    PAY.root.remove(PGK.root);
    PGK.root = null;
  }
  const o = pgCoinsPlan();
  PGK.obs = o.obs;
  PGK.marche = o.marche;
  PGK.ancre = o.ancre;
  if (!o.pieces.length) return;
  const G = new THREE.Group();
  for (const p of o.pieces) {
    const g = mdlOf(p.m, {}, '', { cast: false });
    g.position.set(p.x, p.y - 0.05, p.z);
    g.rotation.y = p.ry;
    if (p.s !== 1) g.scale.multiplyScalar(p.s);
    G.add(g);
  }
  PAY.root.add(G);
  PGK.root = G;
}
// le ponton, on y marche (dans tgMarche, lobby/planG.js)
function pgCoinsMarche() {
  for (const W of pgCoinsPlan().marche) LWALK.push(W);
}
// ---- la découverte : deux fois par seconde, le joueur près d'un coin pas encore vu (lobbyTick, lobby/boucle.js)
function pgCoinsTick(now) {
  if (now - PGK.t < 500) return;
  PGK.t = now;
  if (!planGOn() || VISIT.on || window.__palApercu) return;
  const vus = pgVus();
  for (const c of PLANG_COINS) {
    if (vus.includes(c[3])) continue;
    const A = PGK.ancre[c[3]];
    if (Math.hypot(LB.x - c[1], LB.z - c[2]) < PGK_R || (A && Math.hypot(LB.x - A[0], LB.z - A[1]) < 14)) {
      save.coinsG = vus.concat([c[3]]);
      persist();
      pgBandeau(c[0]);
      if ($('mapV') && !$('mapV').hidden) {
        lobMapDraw(); // la grande carte ouverte : l'étoile et le compte tout de suite
        lobBig();
      }
      return;
    }
  }
}
// l'annonce en haut de l'écran : le nom en crème, « Découvert ! » en lavande, sur le brun de la charte du pivert ; elle s'efface au bout de 4 s
function pgBandeau(nom) {
  const C = CHARTE.C;
  let d = $('pgBand');
  if (!d) {
    d = document.createElement('div');
    d.id = 'pgBand';
    d.style.cssText =
      'position:fixed;left:50%;top:calc(env(safe-area-inset-top, 0px) + 12px);z-index:60;pointer-events:none;text-align:center;' +
      'padding:10px 30px 9px;border-radius:16px;min-width:220px;transition:opacity .6s,transform .6s;opacity:0;transform:translate(-50%,-14px);' +
      'background:linear-gradient(' +
      C.panneauH +
      ',' +
      C.fond +
      ');border:1.5px solid ' +
      C.lavande +
      ';box-shadow:0 6px 26px rgba(0,0,0,.5);font-family:' +
      CHARTE.POLICE;
    document.body.appendChild(d);
  }
  d.innerHTML =
    '<div style="color:' +
    C.texte +
    ';font-size:26px;font-weight:700;letter-spacing:.02em;line-height:1.15"></div>' +
    '<div style="color:' +
    C.lavande +
    ';font-size:16px;font-weight:600;margin-top:3px">Découvert !</div>';
  d.firstChild.textContent = nom;
  requestAnimationFrame(() => {
    d.style.opacity = 1;
    d.style.transform = 'translate(-50%,0)';
  });
  clearTimeout(PGK.tb);
  PGK.tb = setTimeout(() => {
    d.style.opacity = 0;
    d.style.transform = 'translate(-50%,-14px)';
  }, 4000);
}
// ---- sur la carte : une étoile lavande par coin découvert (appelé par planGCarte, lobby/planG.js ; lobView élargit la carte jusqu'à eux) ;
// le compte, sous le titre du menu de la grande carte (lobMapDraw, lobby/carte.js)
const pgCoinsTexte = () => (planGOn() ? ' · ' + pgVus().length + ' / ' + PLANG_COINS.length + ' coins découverts' : '');
function pgCoinsCarte(g, X, Z, big) {
  const vus = pgVus(),
    C = CHARTE.C,
    r = big ? 5.5 : 7;
  g.save();
  g.fillStyle = C.lavande;
  g.strokeStyle = C.fond;
  g.lineWidth = big ? 1 : 1.6;
  for (const c of PLANG_COINS) {
    if (!vus.includes(c[3])) continue;
    const a = X(c[1]),
      b = Z(c[2]);
    g.beginPath();
    for (let i = 0; i < 10; i++) {
      const t = (i * Math.PI) / 5 - Math.PI / 2,
        q = i % 2 ? r * 0.45 : r;
      g.lineTo(a + Math.cos(t) * q, b + Math.sin(t) * q);
    }
    g.closePath();
    g.fill();
    g.stroke();
  }
  g.restore();
}
