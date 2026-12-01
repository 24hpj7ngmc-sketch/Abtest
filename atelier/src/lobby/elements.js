// [lobby/elements.js] Le Hall des éléments : les règles des éléments (achetés pour UN héros ou UNE arme, maîtrise, prix), son panneau (elemOpen), ses six autels (elemVue, elemExpo, elemTick).
// ---- V16.2 (Neutre, demande du joueur : « les héros de base n'ont plus d'élément, ce sera aux joueurs d'acheter l'élément qu'ils voudront mettre à leur héros ; pareil pour les armes ») :
// un héros et une arme sont NEUTRES au départ (clé 'neutre', gris, aucun effet d'élément). Au Hall des éléments on achète un élément (or céleste, prix provisoire maPrix(1), aucune place demandée) pour UN héros ou
// pour UNE arme ; on peut en acheter plusieurs et choisir lequel porter (ou revenir à Neutre). save.hek = { héros : [éléments achetés] }, save.wek = { arme : [éléments achetés] },
// save.hel[héros] et save.wel[arme] = l'élément porté (absent = neutre). Contrat : docs/CONTRAT-NEUTRE.md.
// La maîtrise (V14.0) reste, en dessous : save.ma = { élément : niveau 0 à 10 }, +3 % par niveau aux dégâts de ce qui est de cet élément (balles d'une arme, compétence et ultime d'un héros), mais elle ne débloque plus rien.
// Conversion une fois (save.neu !== 1) : hel, wel, hek, wek vidés (tout repasse neutre) ; ma, or, héros et armes possédés ne changent pas ; rien n'est remboursé.
// Ce fichier est assemblé juste après interface/armes.js (qui appelle elH, wEl... : des fonctions, déclarées ici, jamais appelées au chargement avant lui).
const ELORD = ['eau', 'feu', 'bois', 'vent', 'terre', 'elec'], // l'ordre des autels autour du cœur (la boucle des faiblesses), celui du panneau
  MAMAX = 10,
  MAK = 0.03, // +3 % par niveau de maîtrise
  MAPX = [0, 300, 150, 250, 400, 600, 850, 1150, 1500, 1900, 2400]; // prix (or céleste) du niveau L ; le niveau 1 sert aussi de prix provisoire d'un élément acheté pour un héros ou une arme
if (!save.ma || typeof save.ma !== 'object') save.ma = {};
for (const e of HEROS) save.ma[e] = Math.max(0, Math.min(MAMAX, Math.floor(+save.ma[e] || 0)));
for (const k in save.ma) if (!HEROS.includes(k)) delete save.ma[k];
// le repère d'une sauvegarde qui existait déjà : un village, une évolution, la visite du Guide, de l'or, des arbres montés, un élément déjà choisi
// (V14.1 : lobby/deblocage.js s'en sert aussi, pour les héros et les armes)
function saveVieille() {
  const vide = o => !o || typeof o !== 'object' || !Object.keys(o).length;
  return (
    !!save.demo ||
    !!save.big ||
    (Array.isArray(save.vil) && save.vil.length > 0) ||
    (save.evo || 0) > 1 ||
    !!save.guide ||
    (save.gold || 0) > 0 ||
    HEROS.some(e => !vide(save.hl[e])) ||
    Object.values(save.wl || {}).some(o => !vide(o)) ||
    !vide(save.we) ||
    !vide(save.hel) ||
    !vide(save.wel)
  );
}
// elAll ne débloque plus rien d'élément (V16.2) ; il reste le repère « sauvegarde d'avant » que lobby/deblocage.js relit pour les héros et les armes : posé AVANT la conversion (qui vide hel et wel)
if (save.elAll !== 0 && save.elAll !== 1) {
  save.elAll = saveVieille() ? 1 : 0;
  persist();
}
for (const k of ['hek', 'wek']) if (!save[k] || typeof save[k] !== 'object' || Array.isArray(save[k])) save[k] = {};
for (const k of ['hel', 'wel']) if (!save[k] || typeof save[k] !== 'object' || Array.isArray(save[k])) save[k] = {};
if (save.neu !== 1) {
  save.hel = {};
  save.wel = {};
  save.hek = {};
  save.wek = {};
  save.neu = 1;
  persist();
}
// nettoyage au chargement : seulement des héros / armes qui existent, des éléments qui existent (sans doublon), un élément porté qui est acheté
for (const [ek, el, ok] of [
  ['hek', 'hel', h => HEROS.includes(h)],
  ['wek', 'wel', w => !!WT[w]]
]) {
  for (const k of Object.keys(save[ek])) {
    const l = Array.isArray(save[ek][k])
      ? save[ek][k].filter((e, i, a) => HEROS.includes(e) && a.indexOf(e) === i)
      : [];
    if (!ok(k) || !l.length) delete save[ek][k];
    else save[ek][k] = l;
  }
  for (const k of Object.keys(save[el])) if (!ok(k) || !(save[ek][k] || []).includes(save[el][k])) delete save[el][k];
}
const maL = e => (save.ma && save.ma[e]) || 0,
  maK = e => (e === 'neutre' ? 0 : MAK * maL(e)), // le neutre n'a aucune maîtrise
  // le prix du niveau L, moins 10 % par niveau du bâtiment au-dessus de 1 (comme le Marchand)
  maPrix = L => Math.round((MAPX[L] * (1 - 0.1 * bonus('elem'))) / 5) * 5,
  // la maîtrise envoyée à L'Île des Cinq pour les balles (le jeu l'ajoute selon l'élément de l'arme en main, choisi en partie) : { élément : fraction } ; rien pour neutre
  maTable = () => HEROS.reduce((o, e) => (maL(e) ? ((o[e] = +maK(e).toFixed(3)), o) : o), {}),
  // les éléments achetés pour un héros / une arme (la liste de la sauvegarde, sans le neutre qui est toujours là)
  elListH = h => (HEROS.includes(h) && save.hek[h]) || [],
  elListW = w => (WT[w] && save.wek[w]) || [];
// acheté ? (neutre : toujours)
function elAchH(h, e) {
  return e === 'neutre' || (HEROS.includes(e) && elListH(h).includes(e));
}
function elAchW(w, e) {
  return e === 'neutre' || (HEROS.includes(e) && elListW(w).includes(e));
}
// l'élément porté : celui qu'on a choisi s'il est acheté, sinon neutre (une arme ne prend plus l'élément du héros)
function elH(h) {
  const e = save.hel[h];
  return HEROS.includes(h) && HEROS.includes(e) && elAchH(h, e) ? e : 'neutre';
}
function wEl(w, h) {
  const e = save.wel[w];
  return WT[w] && HEROS.includes(e) && elAchW(w, e) ? e : 'neutre';
}
// porter un élément déjà acheté (ou revenir à neutre)
function setHEl(h, e) {
  if (!HEROS.includes(h) || !elAchH(h, e)) return false;
  if (e === 'neutre') delete save.hel[h];
  else save.hel[h] = e;
  persist();
  return true;
}
function setWEl(w, e) {
  if (!WT[w] || !elAchW(w, e)) return false;
  if (e === 'neutre') delete save.wel[w];
  else save.wel[w] = e;
  persist();
  return true;
}
// acheter un élément pour un héros / une arme possédés : or céleste, prix provisoire maPrix(1), aucune place ; acheté = porté tout de suite
function elBuy(kind, id, e) {
  const H = kind === 'h',
    ok = H ? hOk(id) : wOk(id),
    nom = H ? EL[id] && EL[id].hero : WT[id] && WT[id].short;
  if (!HEROS.includes(e) || !ok || (H ? elAchH(id, e) : elAchW(id, e))) return false;
  const c = maPrix(1);
  if ((save.gold || 0) < c) {
    toast('Il te manque ' + (c - (save.gold || 0)) + ' or céleste');
    toastT = 3;
    return false;
  }
  save.gold -= c;
  const o = H ? save.hek : save.wek;
  o[id] = (o[id] || []).concat(e);
  (H ? setHEl : setWEl)(id, e);
  persist();
  SND.play('win');
  toast(EL[e].n + ' : ' + nom + ' le porte');
  toastT = 3.5;
  lobSync();
  return true;
}
// le nombre d'éléments achetés (pour des héros et pour des armes), pour l'étiquette du bâtiment
// V16.2 : un élément reçu du réseau (présence, tirs, compétences) : l'un des six, ou « neutre » (gris) ; toute autre valeur est refusée par l'appelant, qui retombe sur son ancien comportement
const elNetOk = e => e === 'neutre' || HEROS.includes(e),
  elNb = () => [save.hek, save.wek].reduce((n, o) => n + Object.values(o).reduce((m, l) => m + l.length, 0), 0),
  elBuyH = (h, e) => elBuy('h', h, e),
  elBuyW = (w, e) => elBuy('w', w, e),
  // les éléments qu'on peut prendre pour une arme possédée (neutre en premier) ; l'union pour toutes les armes possédées = ce que L'Île des Cinq reçoit en « ouverts »
  elListeW = w => ['neutre'].concat(HEROS.filter(e => elListW(w).includes(e))),
  elOuverts = h => ['neutre'].concat(HEROS.filter(e => Object.keys(WT).some(w => wOk(w) && elListW(w).includes(e))));
IC.lock = '<rect x="6" y="11" width="12" height="9" rx="2"/><path d="M8.5 11V8a3.5 3.5 0 0 1 7 0v3"/>';
// une pastille d'élément pas encore acheté (Hall des héros, salle d'armes, portails) : grisée, son cadenas ; la toucher dit où l'acheter
const elLockChip = (e, nom) =>
  `<button class="tchip lock" data-lock="${e}" data-nom="${nom}" title="Hall des éléments">${ico('lock')}${EL[e].n}</button>`;
function elLockHook(root) {
  root.querySelectorAll('.tchip.lock').forEach(
    b =>
      (b.onclick = () => {
        toast(EL[b.dataset.lock].n + ' : pas encore acheté pour ' + b.dataset.nom + '. Hall des éléments');
        toastT = 3.5;
        SND.play('tick');
      })
  );
}
// l'étiquette d'un autel : « Eau · maîtrise 3 / 10 · +9 % »
function elemLab(e) {
  const L = maL(e);
  return EL[e].n + ' · maîtrise ' + L + ' / ' + MAMAX + ' · +' + Math.round(L * MAK * 100) + ' %';
}
// acheter le niveau suivant de maîtrise
function elemBuy(e) {
  if (!HEROS.includes(e)) return false;
  const L = maL(e);
  if (L >= MAMAX) return false;
  const c = maPrix(L + 1);
  if ((save.gold || 0) < c) {
    toast('Il te manque ' + (c - (save.gold || 0)) + ' or céleste');
    toastT = 3;
    return false;
  }
  save.gold -= c;
  save.ma[e] = L + 1;
  persist();
  SND.play('coin');
  toast('Maîtrise ' + EL[e].n + ' : niveau ' + (L + 1) + ' · +' + Math.round((L + 1) * MAK * 100) + ' %');
  toastT = 4;
  lobSync();
  return true;
}
// ---- le panneau du Hall des éléments : en haut « Héros » / « Armes », les héros (ou armes) possédés en pastilles, pour celui qu'on a choisi Neutre et les six éléments (acheté : on le porte ;
// pas acheté : « Acheter · N or »), puis la maîtrise des six éléments ; ouvert devant un autel, sa ligne est surlignée
let elemVu = null,
  elemTab = 'h',
  elemSel = { h: '', w: '' };
function elemOpen(e) {
  elemVu = HEROS.includes(e) ? e : null;
  elemTab = elemTab === 'w' ? 'w' : 'h';
  $('elemV').hidden = false;
  SND.play('tick');
  elemDraw();
  const c = elemVu && $('elemB').querySelector('.srow.vu');
  if (c && c.scrollIntoView) c.scrollIntoView({ block: 'center' });
}
function elemDraw() {
  const H = elemTab === 'h',
    lv = bLv('elem') || 1,
    liste = H ? HEROS.filter(hOk) : Object.keys(WT).filter(wOk);
  // la cible : celle déjà choisie, sinon le héros incarné / l'arme en main
  if (!liste.includes(elemSel[elemTab]))
    elemSel[elemTab] = liste.includes(H ? tHero : tWeap) ? (H ? tHero : tWeap) : liste[0] || '';
  const id = elemSel[elemTab],
    cur = !id ? 'neutre' : H ? elH(id) : wEl(id),
    ach = e => (H ? elAchH(id, e) : elAchW(id, e)),
    PX = maPrix(1);
  setTxt('elemG', '', String(save.gold || 0));
  $('elemT').textContent =
    'Tes héros et tes armes sont neutres au départ. Ici tu achètes un élément pour un héros ou pour une arme (' +
    PX +
    ' or chacun) ; tu peux en acheter plusieurs et choisir lequel il porte. Dessous, la maîtrise : chaque niveau ajoute +' +
    Math.round(MAK * 100) +
    ' % aux dégâts de cet élément, sur L’Île des Cinq comme sur Dernier Toit.' +
    (lv > 1 ? ' Hall niveau ' + lv + ' : prix −' + 10 * (lv - 1) + ' %.' : '');
  $('elemTabs').innerHTML =
    `<button class="tchip${H ? ' sel' : ''}" data-tab="h">Héros</button><button class="tchip${H ? '' : ' sel'}" data-tab="w">Armes</button>`;
  $('elemWho').innerHTML = liste
    .map(
      k =>
        `<button class="tchip${k === id ? ' sel' : ''}" data-who="${k}" style="border-color:${elc(H ? elH(k) : wEl(k))};color:${elc(H ? elH(k) : wEl(k))}">${H ? EL[k].hero : WT[k].short}</button>`
    )
    .join('');
  $('elemSev').innerHTML = !id
    ? ''
    : ['neutre']
        .concat(ELORD)
        .map(e =>
          ach(e)
            ? `<button class="ech${e === cur ? ' sel' : ''}" data-pe="${e}" style="--c:${elc(e)}"><b>${EL[e].n}</b><small>${e === cur ? 'porté' : 'acheté'}</small></button>`
            : `<div class="ech lock" style="--c:${elc(e)}"><b>${ico('lock')}${EL[e].n}</b><button class="solid" data-buy="${e}"${(save.gold || 0) < PX ? ' disabled' : ''}>Acheter · ${PX} or</button>${(save.gold || 0) < PX ? `<small>il te manque ${PX - (save.gold || 0)} or</small>` : ''}</div>`
        )
        .join('');
  $('elemM').textContent =
    'Maîtrise : elle ne débloque rien, elle rend plus fort. Plus tu montes, plus les balles d’une arme, la compétence et l’ultime d’un héros de cet élément frappent fort. Le neutre n’en a pas.';
  $('elemB').innerHTML = ELORD.map(e => {
    const L = maL(e),
      c = L < MAMAX ? maPrix(L + 1) : 0,
      dots = Array.from({ length: MAMAX }, (_, k) => `<i${k < L ? ' class="on"' : ''}></i>`).join(''),
      pc = n => '+' + Math.round(n * MAK * 100) + ' %',
      d =
        (L ? pc(L) + ' aux dégâts ' + elDe(e) + '.' : 'Pas encore de maîtrise ' + elDe(e) + '.') +
        (L < MAMAX ? ' Niveau ' + (L + 1) + ' : ' + pc(L + 1) + '.' : ''),
      bt = L >= MAMAX ? 'Maximum' : (L ? 'Améliorer' : 'Maîtrise 1') + ' · ' + c + ' or';
    return `<div class="srow erow${e === elemVu ? ' vu' : ''}" data-k="${e}" style="--c:${elc(e)}"><span><b>${EL[e].n} <em>maîtrise ${L} / ${MAMAX}</em></b><span class="mdots">${dots}</span><small>${d}</small></span><button class="solid" data-e="${e}"${L >= MAMAX || (save.gold || 0) < c ? ' disabled' : ''}>${bt}</button></div>`;
  }).join('');
  const again = () => elemDraw();
  $('elemTabs')
    .querySelectorAll('[data-tab]')
    .forEach(
      b =>
        (b.onclick = () => {
          elemTab = b.dataset.tab;
          again();
        })
    );
  $('elemWho')
    .querySelectorAll('[data-who]')
    .forEach(
      b =>
        (b.onclick = () => {
          elemSel[elemTab] = b.dataset.who;
          again();
        })
    );
  $('elemSev')
    .querySelectorAll('[data-pe]')
    .forEach(
      b =>
        (b.onclick = () => {
          (H ? setHEl : setWEl)(id, b.dataset.pe);
          SND.play('tick');
          lobSync();
          again();
        })
    );
  $('elemSev')
    .querySelectorAll('[data-buy]')
    .forEach(
      b =>
        (b.onclick = () => {
          if ((H ? elBuyH : elBuyW)(id, b.dataset.buy)) again();
        })
    );
  $('elemB')
    .querySelectorAll('button[data-e]')
    .forEach(
      b =>
        (b.onclick = () => {
          if (elemBuy(b.dataset.e)) again();
        })
    );
}
$('elemX').onclick = () => {
  $('elemV').hidden = true;
  elemVu = null;
};
// ---- les six autels du sanctuaire : ce qu'ils montrent (elem.autels) suit l'état de chaque élément, refait seulement quand il change ;
// les six plaques sur UNE toile (même maillage que les plaques du Musée) ; une lueur sur l'autel qu'on regarde ; le cœur palpite
// « de Feu », « d'Eau », « de Nature », « d'Élec »…
const elDe = e => (/^[AEÉIOU]/.test(EL[e].n) ? 'd’' : 'de ') + EL[e].n;
const elemEtat = () => HEROS.reduce((o, e) => ((o[e] = maL(e)), o), {});
function elemVue(B, inn, pr) {
  const P = (pr.autels || []).map(A => Object.assign({}, A, { k: A.e, y: pr.yf + 1.05 })),
    cv = document.createElement('canvas');
  cv.width = 1024;
  cv.height = 512;
  const tex = new THREE.CanvasTexture(cv),
    plm = new THREE.Mesh(musPlaqueG(P), new THREE.MeshBasicMaterial({ map: tex })),
    glow = new THREE.Sprite(glowM(0xffffff, 0.5)),
    hg = new THREE.Sprite(glowM(0xd9c8ff, 0.5));
  inn.add(plm);
  glow.visible = false;
  inn.add(glow);
  hg.position.set(pr.coeur[0], pr.coeur[1], pr.coeur[2]);
  hg.scale.setScalar(3.2);
  inn.add(hg);
  const o = {
    B,
    inn,
    P,
    cv,
    tex,
    plm,
    glow,
    hg,
    m: null,
    key: '',
    sp: '',
    k: 0,
    vu: '',
    y: pr.yf,
    sy: P.length ? P[0].sy : 1.48
  };
  elemModele(o);
  return o;
}
// ce que montrent les autels (dès la pose, visite comprise) ; les plaques sont peintes à la première image (elemExpo : leurs prix dépendent du niveau du bâtiment,
// et le barème des bâtiments est déclaré après le village)
function elemModele(o) {
  const ma = elemEtat(),
    key = ELORD.map(e => ma[e]).join() + '|' + o.y;
  if (key === o.key) return;
  if (o.m) o.inn.remove(o.m);
  o.m = mdlOf('elem.autels', { ma, y: o.y, sy: o.sy }, key, { cast: false });
  o.inn.add(o.m);
  o.key = key;
}
function elemExpo(o) {
  elemModele(o);
  const sp = o.key + '|' + maPrix(1);
  if (sp !== o.sp) {
    o.sp = sp;
    elemPlaques(o);
  }
}
// une plaque par autel : le nom de l'élément, sa maîtrise et ce qu'elle donne
function elemPlaques(o) {
  const g = o.cv.getContext('2d');
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  o.P.forEach((P, i) => {
    const x = (i % 4) * 256,
      y = Math.floor(i / 4) * 128,
      e = P.e,
      L = maL(e);
    g.fillStyle = '#2b2440';
    g.fillRect(x, y, 256, 128);
    g.strokeStyle = elc(e);
    g.lineWidth = 7;
    g.strokeRect(x + 6, y + 6, 244, 116);
    g.fillStyle = elc(e);
    g.font = "700 34px 'Chakra Petch',sans-serif";
    g.fillText(EL[e].n.toUpperCase(), x + 128, y + 40, 228);
    g.fillStyle = '#f2eaff';
    g.font = "600 24px 'Barlow',sans-serif";
    g.fillText('Maîtrise ' + L + ' / ' + MAMAX, x + 128, y + 76, 228);
    g.font = "600 20px 'Barlow',sans-serif";
    g.fillStyle = '#ffcf5a';
    g.fillText('+' + Math.round(L * MAK * 100) + ' % de dégâts', x + 128, y + 104, 228);
  });
  o.tex.needsUpdate = true;
}
// à chaque image : de loin (plus de 60 m), l'intérieur, les autels, les plaques et les lueurs ne sont pas dessinés ; de près, les autels suivent les maîtrises
function elemTick(u, g, t, dt) {
  const o = u.elem,
    vu = Math.hypot(LB.x - g.position.x, LB.z - g.position.z) < 60,
    nd = u.m.userData.nodes,
    A = LB.near && LB.near.k === 'autel' && LB.near.B === o.B && o.P.find(q => q.e === LB.near.i);
  nd.dedans.visible = o.plm.visible = o.hg.visible = vu;
  if (o.m) o.m.visible = vu;
  if (!vu) {
    o.glow.visible = false;
    return;
  }
  elemExpo(o);
  K.pose(o.m, t, 0, 1);
  o.hg.material.opacity = 0.4 + 0.12 * Math.sin(t * 1.3) + 0.05 * Math.sin(t * 3.7);
  if (A && o.vu !== A.e) {
    o.vu = A.e;
    o.glow.material = glowM(new THREE.Color(elc(A.e)).getHex(), 0.5);
    o.glow.position.set(A.x, A.y + 0.4, A.z);
  }
  o.k += ((A ? 1 : 0) - o.k) * Math.min(1, dt * 5);
  o.glow.visible = o.k > 0.02;
  o.glow.scale.setScalar(1.6 + 0.6 * o.k + Math.sin(t * 2.2) * 0.08);
  o.glow.material.opacity = 0.5 * o.k;
}
