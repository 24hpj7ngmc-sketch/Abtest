// [lobby/elements.js] Le Hall des éléments : les règles des éléments (ouverts, maîtrise, prix), son panneau (elemOpen), ses six autels (elemVue, elemExpo, elemTick).
// ---- LES ÉLÉMENTS SE DÉBLOQUENT (V14.0, demande du joueur : « un Hall des éléments, pour les améliorer, débloquer ») :
// au début, chaque héros n'a que son élément d'origine (sa clé). Au Hall des éléments, on achète en or céleste la maîtrise de chaque élément, du niveau 1 au niveau 10 :
// le niveau 1 le débloque (il s'ouvre alors à tous les héros et à toutes les armes), chaque niveau donne +3 % aux dégâts de ce qui est de cet élément
// (les balles d'une arme de cet élément ; la compétence et l'ultime d'un héros de cet élément), dans les deux jeux. save.ma = { élément : niveau 0 à 10 }.
// Une sauvegarde d'avant (elle a déjà un village ou de la progression) garde tout ouvert (save.elAll = 1), sans niveau de maîtrise offert ; une sauvegarde neuve, save.elAll = 0.
// Ce fichier est assemblé juste après interface/armes.js : elH et wEl (l'élément choisi d'un héros, d'une arme) demandent elOk avant que quoi que ce soit ne les appelle.
const ELORD = ['eau', 'feu', 'bois', 'vent', 'terre', 'elec'], // l'ordre des autels autour du cœur (la boucle des faiblesses), celui du panneau
  MAMAX = 10,
  MAK = 0.03, // +3 % par niveau de maîtrise
  MAPX = [0, 300, 150, 250, 400, 600, 850, 1150, 1500, 1900, 2400]; // prix (or céleste) du niveau L ; le niveau 1 débloque l'élément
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
if (save.elAll !== 0 && save.elAll !== 1) {
  save.elAll = saveVieille() ? 1 : 0;
  persist();
}
// un élément est ouvert (à tous les héros, à toutes les armes) dès son niveau 1 de maîtrise, ou dans une vieille sauvegarde
function elOk(e) {
  return HEROS.includes(e) && (save.elAll === 1 || (!!save.ma && save.ma[e] >= 1));
}
const maL = e => (save.ma && save.ma[e]) || 0,
  maK = e => MAK * maL(e),
  // le prix du niveau L, moins 10 % par niveau du bâtiment au-dessus de 1 (comme le Marchand)
  maPrix = L => Math.round((MAPX[L] * (1 - 0.1 * bonus('elem'))) / 5) * 5,
  // les éléments qu'une arme (ou le jeu, pour l'écran des armes de L'Île des Cinq) peut prendre quand on joue le héros h : les ouverts, et l'élément du héros (son défaut)
  elOuverts = h => HEROS.filter(e => elOk(e) || e === elH(h)),
  // la maîtrise envoyée à L'Île des Cinq pour les balles (le jeu l'ajoute selon l'élément de l'arme en main, choisi en partie) : { élément : fraction }
  maTable = () => HEROS.reduce((o, e) => (maL(e) ? ((o[e] = +maK(e).toFixed(3)), o) : o), {});
IC.lock = '<rect x="6" y="11" width="12" height="9" rx="2"/><path d="M8.5 11V8a3.5 3.5 0 0 1 7 0v3"/>';
// une pastille d'élément verrouillé (Hall des héros, salle d'armes, portails) : grisée, son cadenas ; la toucher dit où le débloquer
const elLockChip = e =>
  `<button class="tchip lock" data-lock="${e}" title="Hall des éléments">${ico('lock')}${EL[e].n}</button>`;
function elLockHook(root) {
  root.querySelectorAll('.tchip.lock').forEach(
    b =>
      (b.onclick = () => {
        toast(EL[b.dataset.lock].n + ' : scellé. Débloque-le au Hall des éléments');
        toastT = 3.5;
        SND.play('tick');
      })
  );
}
// l'étiquette d'un autel : « Eau · maîtrise 3 / 10 · +9 % » ; scellé : « Feu · scellé · débloquer : 300 or »
function elemLab(e) {
  const L = maL(e);
  return !elOk(e)
    ? EL[e].n + ' · scellé · débloquer : ' + maPrix(1) + ' or'
    : EL[e].n + ' · maîtrise ' + L + ' / ' + MAMAX + ' · +' + Math.round(L * MAK * 100) + ' %';
}
// acheter le niveau suivant (le niveau 1 débloque)
function elemBuy(e) {
  if (!HEROS.includes(e)) return false;
  const L = maL(e),
    ouv = elOk(e);
  if (L >= MAMAX) return false;
  // V14.1 : débloquer demande une place (une par évolution de l'île, lobby/deblocage.js) ; monter la maîtrise d'un élément ouvert n'en demande pas
  if (!ouv) {
    const why = dbWhy(dbEtat('e'));
    if (why && !why.startsWith('Il te manque')) {
      toast(why);
      toastT = 3.5;
      return false;
    }
  }
  const c = maPrix(L + 1);
  if ((save.gold || 0) < c) {
    toast('Il te manque ' + (c - (save.gold || 0)) + ' or céleste');
    toastT = 3;
    return false;
  }
  save.gold -= c;
  save.ma[e] = L + 1;
  persist();
  SND.play(ouv ? 'coin' : 'win');
  toast(
    ouv
      ? 'Maîtrise ' + EL[e].n + ' : niveau ' + (L + 1) + ' · +' + Math.round((L + 1) * MAK * 100) + ' %'
      : EL[e].n + ' débloqué : ouvert à tous tes héros et à toutes tes armes'
  );
  toastT = 4;
  lobSync();
  return true;
}
// ---- le panneau du Hall des éléments : les six éléments, chacun son niveau, ce qu'il donne, le prix du suivant ; ouvert devant un autel, sa ligne est surlignée
let elemVu = null;
function elemOpen(e) {
  elemVu = HEROS.includes(e) ? e : null;
  $('elemV').hidden = false;
  SND.play('tick');
  elemDraw();
  const c = elemVu && $('elemB').querySelector('.srow.vu');
  if (c && c.scrollIntoView) c.scrollIntoView({ block: 'center' });
}
function elemDraw() {
  const lv = bLv('elem') || 1;
  setTxt('elemG', '', String(save.gold || 0));
  $('elemT').textContent =
    "Chaque autel garde un élément. Débloquer un élément l'ouvre à tous tes héros (Hall des héros) et à toutes tes armes (salle d'armes) ; chaque niveau de maîtrise ajoute +" +
    Math.round(MAK * 100) +
    ' % aux dégâts de ce qui est de cet élément : les balles d’une arme de cet élément, la compétence et l’ultime d’un héros de cet élément, sur L’Île des Cinq comme sur Dernier Toit. ' +
    (save.elAll === 1
      ? 'Ton île est ancienne : tous les éléments y sont déjà ouverts, il reste à les maîtriser.'
      : 'Au début, chaque héros n’a que son élément d’origine.') +
    (lv > 1 ? ' Hall niveau ' + lv + ' : prix −' + 10 * (lv - 1) + ' %.' : '');
  $('elemDb').textContent = dbLigne('e');
  const PL = dbEtat('e'),
    plWhy = PL.nb >= PL.pl && !PL.tout ? 'Pas de place : la prochaine s’ouvre à l’évolution ' + PL.evoNext : '';
  $('elemB').innerHTML = ELORD.map(e => {
    const L = maL(e),
      ok = elOk(e),
      c = L < MAMAX ? maPrix(L + 1) : 0,
      dots = Array.from({ length: MAMAX }, (_, k) => `<i${k < L ? ' class="on"' : ''}></i>`).join(''),
      pc = n => '+' + Math.round(n * MAK * 100) + ' %',
      d = !ok
        ? 'Scellé : seul ' +
          EL[e].hero +
          ' le porte (son élément d’origine). Débloqué, il s’ouvre à tous tes héros et à toutes tes armes.' +
          (plWhy ? ' ' + plWhy + '.' : '')
        : (L
            ? pc(L) +
              ' aux dégâts ' +
              elDe(e) +
              ' : balles d’une arme ' +
              elDe(e) +
              ', compétence et ultime d’un héros ' +
              elDe(e) +
              '.'
            : 'Ouvert à tous tes héros et à toutes tes armes.') +
          (L < MAMAX ? ' Niveau ' + (L + 1) + ' : ' + pc(L + 1) + '.' : ''),
      bt = L >= MAMAX ? 'Maximum' : (ok ? (L ? 'Améliorer' : 'Maîtrise 1') : 'Débloquer') + ' · ' + c + ' or',
      sansPlace = !ok && !!plWhy;
    return `<div class="srow erow${e === elemVu ? ' vu' : ''}${ok ? '' : ' lock'}" data-k="${e}" style="--c:${elc(e)}"><span><b>${ok ? '' : ico('lock')}${EL[e].n} <em>${ok ? 'maîtrise ' + L + ' / ' + MAMAX : 'scellé'}</em></b><span class="mdots">${dots}</span><small>${d}</small></span><button class="solid" data-e="${e}"${L >= MAMAX || (save.gold || 0) < c || sansPlace ? ' disabled' : ''}>${bt}</button></div>`;
  }).join('');
  $('elemB')
    .querySelectorAll('button[data-e]')
    .forEach(
      b =>
        (b.onclick = () => {
          if (elemBuy(b.dataset.e)) elemDraw();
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
const elemEtat = () => HEROS.reduce((o, e) => ((o[e] = elOk(e) ? maL(e) : -1), o), {});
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
  const sp = o.key + '|' + maPrix(1) + '|' + (save.elAll || 0);
  if (sp !== o.sp) {
    o.sp = sp;
    elemPlaques(o);
  }
}
// une plaque par autel : le nom de l'élément, sa maîtrise et ce qu'elle donne, ou « scellé » et le prix pour le débloquer
function elemPlaques(o) {
  const g = o.cv.getContext('2d');
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  o.P.forEach((P, i) => {
    const x = (i % 4) * 256,
      y = Math.floor(i / 4) * 128,
      e = P.e,
      ok = elOk(e),
      L = maL(e);
    g.fillStyle = ok ? '#2b2440' : '#2a2630';
    g.fillRect(x, y, 256, 128);
    g.strokeStyle = ok ? elc(e) : '#7a7484';
    g.lineWidth = 7;
    g.strokeRect(x + 6, y + 6, 244, 116);
    g.fillStyle = ok ? elc(e) : '#d8d0e4';
    g.font = "700 34px 'Chakra Petch',sans-serif";
    g.fillText(EL[e].n.toUpperCase(), x + 128, y + 40, 228);
    g.fillStyle = ok ? '#f2eaff' : '#b8b0c4';
    g.font = "600 24px 'Barlow',sans-serif";
    g.fillText(ok ? 'Maîtrise ' + L + ' / ' + MAMAX : 'Scellé', x + 128, y + 76, 228);
    g.font = "600 20px 'Barlow',sans-serif";
    g.fillStyle = ok ? '#ffcf5a' : '#b8b0c4';
    g.fillText(
      ok ? '+' + Math.round(L * MAK * 100) + ' % de dégâts' : 'débloquer : ' + maPrix(1) + ' or',
      x + 128,
      y + 104,
      228
    );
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
    o.glow.material = glowM(new THREE.Color(elOk(A.e) ? elc(A.e) : '#8a8478').getHex(), 0.5);
    o.glow.position.set(A.x, A.y + 0.4, A.z);
  }
  o.k += ((A ? 1 : 0) - o.k) * Math.min(1, dt * 5);
  o.glow.visible = o.k > 0.02;
  o.glow.scale.setScalar(1.6 + 0.6 * o.k + Math.sin(t * 2.2) * 0.08);
  o.glow.material.opacity = 0.5 * o.k;
}
