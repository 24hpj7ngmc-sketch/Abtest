// [interface/arsenal.js] Tes armes dans la partie : le choix de 3 armes et de leur élément au début, le marchand d'armes, les effets des améliorations à l'écran, et ce que le multi en dit.
// Les règles (éléments des balles, améliorations, prix) sont dans regles/armes.js. Ici : l'état de la page pour soi (arsenal, armUp), les écrans, les effets.
const WTK = Object.keys(WT),
  WDESC = {
    pistolet: 'polyvalent',
    assaut: 'rafales rapides',
    sniper: 'très précis, lent',
    fusil: 'longue portée',
    pompe: 'à bout portant',
    lance: 'brûle de près'
  },
  // silhouettes des six armes (vue de profil, canon vers la droite), viewBox 0 0 48 20
  WSVG = {
    pistolet: '<path d="M8 6h26v5H22l-2 2h-3l-2 6h-6l2-8H8z"/>',
    assaut: '<path d="M2 7l8-1h28l2-1h6v3h-6v3H30l-2 7h-5l1-7h-6l-3 7h-5l2-7H9L2 12z"/>',
    sniper: '<path d="M1 9l9-1h37v2H31v2H21l-2 6h-5l1-6H9L1 13zM16 4h12v3H16z"/>',
    fusil: '<path d="M2 8l9-1h34v3H25v2h-6l-2 5h-5l2-5H10L2 13z"/>',
    pompe: '<path d="M3 8l9-1h33v4H40v2H26v-2h-6l-2 6h-5l2-6H11L3 13z"/>',
    lance: '<path d="M4 5h12v11H4zM16 8h20l4-2h6v6h-6l-4-2H26l-2 7h-5l1-7h-4z"/>'
  };
IC.crit = '<circle cx="12" cy="12" r="7"/><path d="M12 2v6M12 16v6M2 12h6M16 12h6"/>';
IC.boom = '<path d="M12 2l2 5 5-2-2 5 5 2-5 2 2 5-5-2-2 5-2-5-5 2 2-5-5-2 5-2-2-5 5 2z"/>';
IC.flame = '<path d="M12 3c1 4 5 5 5 10a5 5 0 0 1-10 0c0-3 2-4 2-6 2 1 3 3 3 5 1-2 1-5 0-9z"/>';
let arsHero = '';
let arsenal = [], // [{ w: arme, el: élément }] : 1 à 3 armes, choisies au début de la partie (« Rejouer » garde le choix)
  armUp = {}, // { arme: { id: niveau } } : ce que j'ai acheté au marchand d'armes dans cette partie
  armNear = false,
  armEfT = 0;
const armOf = w => arsenal.find(o => o.w === w);
// V3.0 : les éléments que les armes peuvent prendre (opts.ouverts : ceux que le joueur a débloqués au Hall des éléments du lobby, et celui de son héros) ;
// absent ou vide : les six, comme avant
const ELOK = (() => {
    const l = Array.isArray(LOBBY.ouverts) ? ELS.filter(e => LOBBY.ouverts.includes(e)) : [];
    return l.length ? l : ELS.slice();
  })(),
  // V16.2 (Neutre) : opts.elArmes = { arme: ['neutre', 'feu', …] }, les éléments achetés POUR CETTE ARME (Hall des éléments) ; il remplace `ouverts` arme par arme.
  // Absent : comme avant (les six pastilles, `ouverts`), plus Neutre qu'on peut toujours prendre si le lobby l'envoie dans opts.elements.
  EAR = LOBBY.elArmes && typeof LOBBY.elArmes === 'object' && !Array.isArray(LOBBY.elArmes) ? LOBBY.elArmes : null,
  ELP = EAR ? ELV : ELS, // les pastilles montrées
  elLibre = (e, w) =>
    e === NEUTRE ? true : EAR ? !!w && Array.isArray(EAR[w]) && EAR[w].includes(e) : ELOK.includes(e),
  // V3.1 : les armes que le joueur possède (opts.armes : acheter une arme se fait à l'Arsenal du lobby) ; absent ou vide : les six, comme avant
  WOK = (() => {
    const l = Array.isArray(LOBBY.armes) ? Object.keys(WT).filter(w => LOBBY.armes.includes(w)) : [];
    return l.length ? l : Object.keys(WT);
  })(),
  wLibre = w => WOK.includes(w),
  // V3.0 : la maîtrise de chaque élément (opts.maitrise, { élément : fraction, 0 à 0,3 }) : en plus aux dégâts des balles de cet élément, pour le héros du joueur
  maiOf = e => {
    const m = LOBBY.maitrise && typeof LOBBY.maitrise === 'object' ? +LOBBY.maitrise[e] : 0;
    return Number.isFinite(m) ? Math.max(0, Math.min(0.3, m)) : 0;
  };
// le premier élément pas encore pris (et permis), en partant de celui du héros ; s'ils sont tous pris, le premier permis
function armNextEl(list, el) {
  if (EAR) return NEUTRE;
  const i0 = Math.max(0, ELS.indexOf(el));
  for (let k = 0; k < ELS.length; k++) {
    const e = ELS[(i0 + k) % ELS.length];
    if (elLibre(e) && !list.some(o => o.el === e)) return e;
  }
  return elLibre(el) ? el : ELOK[0];
}
// l'élément que le joueur a choisi au lobby pour cette arme (opts.elements, V2.1 : salle d'armes ou portail), sinon rien
const lobbyEl = w =>
  LOBBY.elements &&
  typeof LOBBY.elements === 'object' &&
  ELV.includes(LOBBY.elements[w]) &&
  elLibre(LOBBY.elements[w], w)
    ? LOBBY.elements[w]
    : null;
// V3.17 : les armes choisies au portail du lobby (opts.arsenal = [{ arme, element }], 1 à 3, dans l'ordre des places, la 1re en main au départ) :
// la partie part directement avec elles, sans l'écran « Tes armes » ; « Rejouer » les garde. Une arme inconnue, pas possédée ou en double est sautée ;
// un élément pas permis pour cette arme devient celui choisi au lobby pour elle, sinon neutre. Absent ou vide (page seule, tests) : l'écran comme avant.
const ARSL = (() => {
  if (!Array.isArray(LOBBY.arsenal)) return null;
  const l = [];
  for (const o of LOBBY.arsenal.slice(0, 3)) {
    if (!o || typeof o !== 'object' || !WT[o.arme] || !wLibre(o.arme) || l.some(a => a.w === o.arme)) continue;
    l.push({
      w: o.arme,
      el: ELV.includes(o.element) && elLibre(o.element, o.arme) ? o.element : lobbyEl(o.arme) || NEUTRE
    });
  }
  return l.length ? l : null;
})();
let arsLobby = false; // l'arsenal du portail a été pris (une fois : ensuite « Rejouer » garde ce qui est dans `arsenal`)
// sans choix (tutoriel, tests) : l'arme du lobby, puis deux autres ; chacune avec l'élément choisi au lobby, sinon celui du héros pour la première et des éléments différents pour les autres
function armDefault(el) {
  const w0 = WT[tWeap] && wLibre(tWeap) ? tWeap : WOK[0],
    out = [{ w: w0, el: lobbyEl(w0) || (EAR ? NEUTRE : elLibre(el) ? el : ELOK[0]) }];
  for (const w of ['fusil', 'assaut', 'sniper', 'pompe', 'pistolet'])
    if (wLibre(w) && out.length < 3 && !out.some(o => o.w === w)) out.push({ w, el: lobbyEl(w) || armNextEl(out, el) });
  return out;
}
// le héros porte l'élément et les améliorations de l'arme en main (les règles les lisent à chaque tir)
function armApply() {
  if (!sim) return;
  const h = sim.hero,
    a = armOf(tWeap);
  h.wk = tWeap;
  h.wEl = a ? a.el : elOf(h);
  h.wu = Object.assign({}, armUp[tWeap] || {});
  // V3.0 : la maîtrise de l'élément de l'arme en main s'ajoute aux dégâts des balles (sim.m, envoyé tel quel à l'hôte en multi) ; on retire celle de l'arme d'avant
  const mb = h.wEl === NEUTRE ? 0 : maiOf(h.wEl); // V16.2 (Neutre) : pas de maîtrise en neutre
  sim.m.hDmg = (sim.m.hDmg || 0) + mb - (sim.maiB || 0);
  sim.maiB = mb;
  $('bFire').style.setProperty('--hero', elc(h.wEl));
  setGun(h.wEl); // le cristal de l'arme en main prend la couleur de son élément
}
// au début de chaque partie (appelé par begin)
function armBegin(el) {
  armUp = {};
  arsHero = el; // l'élément de prédilection du héros : une étoile sur l'écran du choix
  if (ARSL && !arsLobby) {
    arsLobby = true;
    arsenal = ARSL.map(o => ({ w: o.w, el: o.el }));
    gameWeap(arsenal[0].w);
  }
  const ok =
    arsenal.length > 0 &&
    arsenal.length <= 3 &&
    arsenal.every(o => WT[o.w] && wLibre(o.w) && ELV.includes(o.el) && elLibre(o.el, o.w));
  if (!ok) arsenal = armDefault(el);
  if (!armOf(tWeap)) gameWeap(arsenal[0].w);
  armApply();
  athArmes();
  if (!tuto && !window.__armesAuto && !ARSL) arsOpen(); // V3.17 : pas d'écran « Tes armes » quand le portail les a choisies
}
// ---------- l'écran du choix des armes ----------
function arsOpen() {
  $('arsV').hidden = false;
  $('arsM').hidden = true;
  arsDraw();
}
function arsMsg(t) {
  $('arsM').textContent = t;
  $('arsM').hidden = false;
}
function arsDraw() {
  $('arsW').innerHTML = WTK.map(w => {
    const i = arsenal.findIndex(o => o.w === w),
      a = arsenal[i];
    return `<button class="wcard${a ? ' on' : ''}${wLibre(w) ? '' : ' lock'}" data-w="${w}"${a ? ` style="--c:${EL[a.el].c}"` : ''}><svg viewBox="0 0 48 20">${WSVG[w]}</svg><b>${WT[w].short}</b><small>${wLibre(w) ? WDESC[w] : 'à débloquer'}</small>${a ? `<i>${i + 1}</i>` : ''}</button>`;
  }).join('');
  $('arsE').innerHTML = arsenal
    .map(
      (a, i) =>
        `<div class="erow"><span class="en"><i>${i + 1}</i>${WT[a.w].short}</span><span class="ebs">${ELP.map(e => `<button class="ech${a.el === e ? ' on' : ''}${elLibre(e, a.w) ? '' : ' lock'}" style="--c:${EL[e].c}" data-i="${i}" data-e="${e}">${EL[e].n}${e === arsHero && e !== NEUTRE ? '★' : ''}</button>`).join('')}</span></div>`
    )
    .join('');
  arsTeam();
  $('arsGo').disabled = !arsenal.length;
}
// les choix des coéquipiers (ce qu'ils envoient en direct) ; armTick la refait toutes les demi-secondes pendant que l'écran est ouvert
function arsTeam() {
  const now = performance.now(),
    tm = [];
  for (const k in net.aL) {
    const q = net.aL[k];
    if (now - q.t < 3000 && q.l.length)
      tm.push(
        `<b style="color:${EL[ELV.includes(q.ce) ? q.ce : q.el].c}">${EL[q.el].hero}</b> ${q.l.map(o => WT[o.w].short + ' ' + EL[o.el].n).join(' · ')}`
      );
  }
  $('arsC').innerHTML = tm.length ? 'Coéquipiers : ' + tm.join(' — ') : '';
  $('arsC').hidden = !tm.length;
}
let arsTeamT = 0;
$('arsW').addEventListener('click', ev => {
  const b = ev.target.closest('.wcard');
  if (!b) return;
  const w = b.dataset.w,
    i = arsenal.findIndex(o => o.w === w);
  if (!wLibre(w)) return arsMsg(WT[w].short + " : pas encore à toi. Elle s'achète à l'Arsenal, sur ton île.");
  if (i >= 0) {
    if (arsenal.length < 2) return arsMsg('Garde au moins une arme.');
    arsenal.splice(i, 1);
  } else {
    if (arsenal.length >= 3) return arsMsg('3 armes au plus : touche une arme choisie pour la retirer.');
    arsenal.push({ w, el: lobbyEl(w) || armNextEl(arsenal, sim ? elOf(sim.hero) : 'feu') });
  }
  $('arsM').hidden = true;
  arsDraw();
});
$('arsE').addEventListener('click', ev => {
  const b = ev.target.closest('.ech');
  if (!b) return;
  const a = arsenal[+b.dataset.i];
  if (!a || !ELV.includes(b.dataset.e)) return;
  if (!elLibre(b.dataset.e, a.w))
    return arsMsg(
      EAR
        ? EL[b.dataset.e].n + ' : pas encore acheté pour cette arme. Achète-le au Hall des éléments, sur ton île.'
        : EL[b.dataset.e].n + ' : scellé. Il se débloque au Hall des éléments, sur ton île.'
    );
  a.el = b.dataset.e;
  $('arsM').hidden = true;
  arsDraw();
});
$('arsGo').onclick = () => {
  if (!arsenal.length) return;
  $('arsV').hidden = true;
  if (!armOf(tWeap)) gameWeap(arsenal[0].w);
  armApply();
  athArmes();
  const a = armOf(tWeap);
  if (a && arsEntree) {
    toast(arsEntree + ' · ' + WT[a.w].short + ' ' + EL[a.el].n + ' en main');
    toastT = 4.5;
  } else if (a)
    toast(
      WT[a.w].short + ' ' + EL[a.el].n + ' en main · tu changes d’arme dans le sélecteur à droite, pendant la vague'
    );
  arsEntree = '';
};
// ---------- le marchand d'armes ----------
function openArmes() {
  if (!running || !sim) return;
  $('mapV').hidden = true;
  $('armV').hidden = false;
  armDraw();
}
function armDraw() {
  if (!sim) return;
  const w = tWeap,
    a = armOf(w),
    col = a ? EL[a.el].c : '#ecf7f8',
    up = armUp[w] || {};
  $('armG').textContent = sim.gold;
  $('armTabs').innerHTML = arsenal
    .map(
      o =>
        `<button class="tchip${o.w === w ? ' sel' : ''}" data-w="${o.w}" style="--c:${EL[o.el].c}"><i></i>${WT[o.w].short} · ${EL[o.el].n}</button>`
    )
    .join('');
  $('armB').innerHTML = ARMUP.filter(u => armOk(w, u.id))
    .map(u => {
      const L = up[u.id] || 0,
        mx = L >= u.max,
        c = u.cost[L],
        poor = !mx && sim.gold < c;
      let pips = '';
      for (let i = 0; i < u.max; i++) pips += `<i class="${i < L ? 'on' : ''}"></i>`;
      return `<div class="au${L ? ' own' : ''}" style="--c:${col}"><span class="ai">${ico(u.ico)}</span><span class="at"><b>${u.n}</b><small>${mx ? u.v(L, w) : u.v(L, w) + ' › ' + u.v(L + 1, w)}</small><span class="pips">${pips}</span></span>${mx ? '<span class="tchip sel">Max</span>' : poor ? `<span class="tchip">${c} or</span>` : `<button class="solid" data-u="${u.id}">${c} or</button>`}</div>`;
    })
    .join('');
}
$('armTabs').addEventListener('click', ev => {
  const b = ev.target.closest('.tchip');
  if (!b || !armOf(b.dataset.w)) return;
  gameWeap(b.dataset.w);
  armDraw();
});
$('armB').addEventListener('click', ev => {
  const b = ev.target.closest('button[data-u]');
  if (b) armBuy(b.dataset.u);
});
$('armX').onclick = () => {
  $('armV').hidden = true;
};
// acheter pour l'arme en main : l'hôte paie tout de suite ; un invité paie de son côté et prévient l'hôte, qui retire l'or de l'équipe
function armBuy(id) {
  if (!running || !sim || !armOk(tWeap, id)) return;
  const i = ARMUP.findIndex(u => u.id === id),
    up = armUp[tWeap] || (armUp[tWeap] = {}),
    L = up[id] || 0,
    c = armCost(id, L);
  if (i < 0 || !c) return;
  if (sim.gold < c) {
    toast('Il manque ' + (c - sim.gold) + ' pièces');
    return;
  }
  if (!net.host) {
    // un invité demande ; l'hôte paie et tient le compte : le niveau n'arrive qu'avec sa réponse (armPaid), jamais avant
    send(['wb', i, L + 1, WTK.indexOf(tWeap)]);
    return;
  }
  if (!armPay(sim, id, L)) return;
  statAct(sim.hero, c, 0);
  up[id] = L + 1;
  armGot(tWeap, i, L + 1);
}
// un niveau vient d'être acquis : l'arme se met à jour, et ça se voit
function armGot(w, i, L) {
  armApply();
  SND.play('coin');
  const h = sim.hero;
  burst(h.x, h.y + 1.4, h.z, h.wEl, 16, 1.2);
  ringFx(h.x, h.z, 3, h.wEl, 0.5);
  toast(WT[w].short + ' : ' + ARMUP[i].n + ' niveau ' + L);
  if (!$('armV').hidden) armDraw();
}
// les niveaux payés, tels que l'hôte les tient (présence de l'hôte, clé wp) : « arme:chiffres » séparés par des points, un chiffre par ligne d'ARMUP
function wpayEnc(P) {
  const o = {};
  for (const id in P)
    o[id] = Object.keys(P[id])
      .filter(w => WTK.includes(w))
      .map(w => WTK.indexOf(w) + ':' + ARMUP.map(u => P[id][w][u.id] || 0).join(''))
      .join('.');
  return o;
}
function wpayDec(o, base) {
  const P = Object.assign({}, base || {});
  if (!o || typeof o !== 'object') return P;
  for (const id of Object.keys(o).slice(0, 16)) {
    if (typeof o[id] !== 'string' || id.length > 40) continue;
    const W = {};
    for (const g of o[id].split('.').slice(0, 6)) {
      const [wi, ds] = g.split(':'),
        w = WTK[+wi];
      if (!w || typeof ds !== 'string') continue;
      W[w] = {};
      ARMUP.forEach((u, k) => {
        const v = +ds[k];
        if (v > 0 && v <= u.max) W[w][u.id] = v;
      });
    }
    P[id] = W;
  }
  return P;
}
// chez un invité : l'hôte a répondu ; nos niveaux deviennent les siens (un achat refusé, faute d'or, disparaît)
function armPaid(str) {
  if (net.host || typeof str !== 'string' || str === net.wpMine) return;
  net.wpMine = str;
  const mine = wpayDec({ x: str }).x || {};
  let got = null;
  for (const o of arsenal) {
    const w = o.w,
      was = armUp[w] || {},
      now = mine[w] || {};
    ARMUP.forEach((u, i) => {
      if ((now[u.id] || 0) > (was[u.id] || 0)) got = [w, i, now[u.id]];
    });
    armUp[w] = Object.assign({}, now);
  }
  if (got) armGot(got[0], got[1], got[2]);
  else armApply();
}
// ---------- le multi : chacun dit à tous l'arme qu'il tient, son élément et ses améliorations ; l'hôte s'en sert pour calculer ses tirs ----------
// aw : [arme, élément] (indices) · au : les niveaux des améliorations de l'arme en main, un chiffre par ligne de ARMUP · aL : son choix d'armes (« 13,24,50 »)
function armPres(pa) {
  const h = sim.hero;
  pa.aw = [WTK.indexOf(tWeap), ELV.indexOf(h.wEl || elOf(h))]; // V16.2 (Neutre) : neutre = rang 6
  pa.au = ARMUP.map(u => armL(h, u.id)).join('');
  pa.aL = arsenal.map(o => WTK.indexOf(o.w) + '' + ELV.indexOf(o.el)).join(',');
}
// ce qui vient d'un autre téléphone : vérifié avant usage
function armPeer(o, pr, peer) {
  const aw = pr.aw;
  if (Array.isArray(aw) && WTK[aw[0]] && ELV[aw[1]]) {
    o.wk = WTK[aw[0]];
    o.wEl = ELV[aw[1]];
  } else {
    o.wk = null;
    o.wEl = null;
  }
  const wu = {},
    paid = net.host && o.wk ? ((sim.wpay || {})[o.id] || {})[o.wk] || {} : null; // l'hôte n'accorde que ce qui a été payé
  if (typeof pr.au === 'string' && pr.au.length <= ARMUP.length)
    ARMUP.forEach((u, i) => {
      const v = Math.min(+pr.au[i], paid ? paid[u.id] || 0 : 9);
      if (v > 0 && v <= u.max) wu[u.id] = v;
    });
  o.wu = wu;
  const l = [];
  if (typeof pr.aL === 'string' && pr.aL.length <= 12)
    for (const q of pr.aL.split(',')) {
      const w = WTK[+q[0]],
        e = ELV[+q[1]];
      if (q.length === 2 && w && e && l.length < 3) l.push({ w, el: e });
    }
  net.aL[peer] = { el: o.el, ce: o.ce, l, t: performance.now() };
}
// ---------- les effets à l'écran ----------
const armZ = [],
  armSegG = new THREE.BoxGeometry(1, 1, 1);
function armSeg(x1, y1, z1, x2, y2, z2, col, w, dur) {
  const m = new THREE.Mesh(
    armSegG,
    new THREE.MeshBasicMaterial({
      color: col,
      transparent: true,
      opacity: 0.95,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    })
  );
  m.position.set((x1 + x2) / 2, (y1 + y2) / 2, (z1 + z2) / 2);
  m.lookAt(x2, y2, z2);
  m.scale.set(w, w, Math.hypot(x2 - x1, y2 - y1, z2 - z1) || 0.01);
  scene.add(m);
  armZ.push({ m, t: 0, dur, w, s: 0 });
}
// un éclair en zigzag entre deux ennemis
function armBolt(x1, y1, z1, x2, y2, z2) {
  let px = x1,
    py = y1,
    pz = z1;
  for (let i = 1; i <= 4; i++) {
    const u = i / 4,
      j = i < 4 ? 0.7 : 0,
      x = x1 + (x2 - x1) * u + (Math.random() - 0.5) * j,
      y = y1 + (y2 - y1) * u + (Math.random() - 0.5) * j,
      z = z1 + (z2 - z1) * u + (Math.random() - 0.5) * j;
    armSeg(px, py, pz, x, y, z, 0xfff6b0, 0.18, 0.3); // plus épais et plus long, pour qu'on le voie à côté des explosions
    px = x;
    py = y;
    pz = z;
  }
  burst(x2, y2, z2, 'elec', 4, 0.6);
}
// explosion : un éclair de lumière qui gonfle, une onde au sol, une gerbe.
// Audit écran n° 10 : le halo plein éblouissait et cachait le viseur et les cibles ; il est plus petit, plus transparent, et pas plus de 4 à la fois.
const armBoomM = {};
for (const e of ELV) armBoomM[e] = glowM(new THREE.Color(elc(e)).getHex(), 0.4);
let armBoomN = 0;
function armBoom(ev) {
  ringFx(ev.x, ev.z, ev.r * 1.1, ev.el, 0.32);
  burst(ev.x, ev.y, ev.z, ev.el, 6, 1.1);
  if (armBoomN >= 4) return;
  const sp = new THREE.Sprite(armBoomM[ev.el] || armBoomM.feu);
  sp.position.set(ev.x, ev.y, ev.z);
  sp.scale.setScalar(ev.r * 0.6);
  scene.add(sp);
  armBoomN++;
  armZ.push({ m: sp, t: 0, dur: 0.2, s: ev.r * 0.9, boom: 1 });
}
function armTick(dt) {
  if (!$('arsV').hidden && (arsTeamT -= dt) <= 0) {
    arsTeamT = 0.5;
    arsTeam();
  }
  for (let i = armZ.length - 1; i >= 0; i--) {
    const z = armZ[i];
    z.t += dt;
    const k = 1 - z.t / z.dur;
    if (k <= 0) {
      if (z.boom) armBoomN--;
      scene.remove(z.m);
      if (!z.s && z.m.material.dispose) z.m.material.dispose(); // les éclats d'explosion partagent le matériau de leur élément : on ne le jette pas
      armZ.splice(i, 1);
      continue;
    }
    if (z.s) z.m.scale.setScalar(z.s * (0.45 + 0.55 * (1 - k)));
    else {
      z.m.material.opacity = 0.95 * k;
      z.m.scale.x = z.m.scale.y = z.w * (0.4 + 0.6 * k);
    }
  }
}
// l'efficacité de la dernière balle sur chaque ennemi touché (pour la couleur des chiffres : reperes.js)
const armEfOf = new Map();
function armEfCol(id) {
  const ef = armEfOf.get(id);
  return ef === 2 ? '#ffe066' : ef === 0 ? '#8fa3aa' : null;
}
function armEv(ev) {
  if (ev.k === 'aexp') {
    if (armZ.length < 60) armBoom(ev);
    if (ev.m !== false) SND.at('boom', ev.x, ev.z, Math.min(3, ev.r));
  } else if (ev.k === 'arico') {
    if (armZ.length < 60)
      armSeg(ev.x1, ev.y1, ev.z1, ev.x2, ev.y2, ev.z2, new THREE.Color(elc(ev.el)).getHex(), 0.1, 0.18);
    burst(ev.x2, ev.y2, ev.z2, ev.el, 3, 0.5);
  } else if (ev.k === 'azap') {
    if (armZ.length < 60) armBolt(ev.x1, ev.y1, ev.z1, ev.x2, ev.y2, ev.z2);
    SND.at('zap', ev.x2, ev.z2);
  } else if (ev.k === 'hit' && ev.m && ev.id !== undefined) {
    armEfOf.set(ev.id, ev.ef);
    if (armEfOf.size > 300) armEfOf.delete(armEfOf.keys().next().value);
    const now = performance.now();
    if ((ev.ef === 2 || ev.ef === 0) && now - armEfT > 1100) {
      armEfT = now;
      floater(
        ev.x,
        ev.y + 1.5,
        ev.z,
        ev.ef === 2 ? 'Efficace !' : 'Peu efficace',
        ev.ef === 2 ? elc(sim.hero.wEl || elOf(sim.hero)) : '#8fa3aa',
        ev.ef === 2 ? 14 : 11,
        1
      );
    }
  }
}
