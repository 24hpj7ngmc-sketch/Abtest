// [sac.js] L'écran du sac, des coffres et des établis : à gauche ce qu'on porte, à droite l'objet touché, le coffre ou les recettes. Le temps continue ; un coup reçu referme tout.
// Les règles (regles.js) font tout ; ici on dessine et on transmet les doigts. SAC.ouvre(b) : b, le bâtiment sous la main, ou null (le sac seul).
const SAC = (() => {
  const V = SURVIE,
    boite = document.getElementById('sacV');
  let ouvert = false,
    b = null, // le coffre ou l'établi ouvert
    sel = -1, // la case touchée
    vu = '',
    mot = '',
    motT = 0;
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const photo = k => (VIGN['o:' + k] ? `<img src="${VIGN['o:' + k]}" alt="">` : '');
  const usure = p => {
    const u = V.OBJETS[p.k].u;
    if (!u) return '';
    const q = Math.max(0, p.u / u);
    return `<i class="us" style="--u:${Math.round(q * 100)}%;--uc:${q < 0.25 ? '#ff7a6b' : q < 0.5 ? '#ffb05a' : '#7da35a'}"></i>`;
  };
  const case_ = (p, act, i, on) =>
    p
      ? `<button class="case${on ? ' on' : ''}" data-a="${act}" data-i="${i}" aria-label="${esc(V.OBJETS[p.k].nom)}">${photo(p.k)}${p.n > 1 ? `<b>${p.n}</b>` : ''}${usure(p)}</button>`
      : '<span class="case vide"></span>';
  const grille = (L, n, act, s) =>
    '<div class="cases">' +
    Array.from({ length: Math.max(n, L.length) }, (_, i) => case_(L[i], act, i, i === s)).join('') +
    '</div>';
  const bouton = (a, t, c = '', i = '') =>
    `<button class="cm-l${c ? ' ' + c : ''}" data-a="${a}" data-i="${i}">${t}</button>`;
  // ce que coûte une recette : une puce par objet, rouge s'il en manque
  const prix = de =>
    '<span class="prix">' +
    Object.keys(de)
      .map(k => {
        const a = REGLES.combien(S, k);
        return `<em class="${a < de[k] ? 'non' : ''}">${photo(k)}${a}/${de[k]}</em>`;
      })
      .join('') +
    '</span>';
  const recettes = (type, actif) =>
    V.RECETTES[type]
      .map((r, i) => {
        const O = V.OBJETS[r.k],
          peut = !V.manque(REGLES.reserves(S), r.de).length && (actif < 0 || actif === i);
        return `<div class="rec${peut ? '' : ' non'}">${photo(r.k)}<span class="nom"><b>${O.nom}${r.n > 1 ? ' × ' + r.n : ''}</b>${prix(r.de)}</span>${bouton('fait', type === 'main' ? 'Fabriquer' : '+ 1', 'go', i)}${type === 'main' || O.place || O.outil ? '' : bouton('fait5', '+ 5', '', i)}</div>`;
      })
      .join('');
  const effets = O =>
    [
      O.vie && '+' + O.vie + ' vie',
      O.faim && '+' + O.faim + ' faim',
      O.eau && '+' + O.eau + ' eau',
      O.air && '+' + O.air + ' oxygène',
      O.peau && '−' + Math.round(O.peau * 100) + ' % de dégâts',
      O.cases && '+' + O.cases + ' cases'
    ]
      .filter(Boolean)
      .join(' · ');
  // à droite, sans établi : l'objet touché, ce qu'on a sur soi, ce qui se fait à la main
  function fiche() {
    const p = S.j.sac[sel],
      T = S.j.tenue;
    let h = '';
    if (p) {
      const O = V.OBJETS[p.k],
        agit = O.place
          ? 'Enfiler'
          : O.outil
            ? 'Prendre en main'
            : O.air
              ? 'Respirer'
              : O.eau && !O.faim
                ? 'Boire'
                : O.faim
                  ? 'Manger'
                  : O.vie || O.sain
                    ? 'Se soigner'
                    : '';
      h += `<div class="fiche">${photo(p.k)}<div><b>${O.nom}</b><p>${esc(O.d)}</p><small>${effets(O)}${O.u ? (effets(O) ? ' · ' : '') + 'reste ' + Math.ceil(p.u) + ' / ' + O.u : ''}</small></div></div><div class="deux">${agit ? bouton('sert', agit, 'go') : ''}${bouton('jette', 'Poser par terre')}</div>`;
    } else h += '<p class="cm-note">Touche un objet pour t’en servir.</p>';
    h += '<h3>Sur toi</h3><div class="deux">';
    for (const [k, n] of [
      ['corps', 'Combinaison'],
      ['dos', 'Dos']
    ])
      h += T[k]
        ? `<button class="cm-l tenue" data-a="retire" data-i="${k}">${photo(T[k].k)}<span>${V.OBJETS[T[k].k].nom}<small>toucher pour enlever</small></span>${usure(T[k])}</button>`
        : `<span class="cm-l tenue rien">${n} : rien</span>`;
    return h + '</div><h3>À la main</h3>' + recettes('main', -1);
  }
  function poste() {
    const F = b.file,
      r = F && V.RECETTES[b.type][F.i],
      P = (b.pret || []).filter(p => p.n > 0);
    let h = '';
    if (F)
      h += `<div class="fiche">${photo(r.k)}<div><b>${V.OBJETS[r.k].nom}</b><p>encore ${F.n} à faire</p><div class="barre"><i></i></div></div>${bouton('arrete', 'Arrêter', 'warn')}</div>`;
    if (P.length)
      h += `<div class="fiche pret">${P.map(p => photo(p.k) + '<b>× ' + p.n + '</b>').join('')}${bouton('prend', 'Prendre', 'go')}</div>`;
    return h + recettes(b.type, F ? F.i : -1);
  }
  function dessine() {
    const n = REGLES.casesDe(S),
      coffre = b && b.L,
      titre = b ? REGLES.BATS[b.type].nom : 'Ton sac',
      haut = [...boite.querySelectorAll('.col')].map(e => e.scrollTop);
    boite.innerHTML = `<div class="cm col"><div class="cm-haut"><h2 class="cm-titre">${b ? 'Ton sac' : titre}</h2><small>${S.j.sac.length} / ${n}</small></div>${grille(S.j.sac, n, coffre ? 'range' : b ? 'rien' : 'touche', sel)}${coffre ? bouton('tout', 'Ranger toutes les matières', 'go') : ''}<p class="cm-note">${esc(mot || (coffre ? 'Touche une pile pour la passer de l’autre côté.' : b ? REGLES.BATS[b.type].d : ''))}</p></div><div class="cm col droite"><div class="cm-haut"><h2 class="cm-titre">${b ? titre : 'Objet'}</h2>${bouton('ferme', 'Fermer', 'go ferme')}</div>${coffre ? grille(b.L, V.COFFRE, 'sort') : b ? poste() : fiche()}</div>`;
    boite.querySelectorAll('.col').forEach((e, i) => (e.scrollTop = haut[i] || 0));
  }
  const etat = () =>
    JSON.stringify([
      S.j.sac.map(p => [p.k, p.n, Math.ceil(p.u || 0)]),
      S.j.tenue,
      b && [b.L, b.pret, b.file && [b.file.i, b.file.n]],
      sel,
      mot,
      b &&
        REGLES.reserves(S)
          .slice(1)
          .map(L => L.length)
    ]);
  // à chaque image : suivre l'établi, la barre, et se refermer si on s'éloigne ou si on tombe
  function tic(dt) {
    if (!ouvert) return;
    if (S.j.mort > 0 || S.phase === 'fin' || (b && (!S.bats.includes(b) || REGLES.presPoste(S) !== b))) return ferme();
    if (motT > 0 && (motT -= dt) <= 0) mot = '';
    const e = etat();
    if (e !== vu) {
      vu = e;
      dessine();
    }
    const i = b && b.file && boite.querySelector('.barre i');
    if (i) i.style.width = Math.round((1 - b.file.t / V.RECETTES[b.type][b.file.i].t) * 100) + '%';
  }
  function dit(t) {
    mot = t;
    motT = 2.6;
  }
  function ouvre(q) {
    if (ouvert) return;
    ouvert = true;
    b = q || null;
    sel = -1;
    mot = vu = '';
    boite.hidden = false;
    ath.raz();
    ath.viser(false);
    prendOutil(null, true);
    vue = null;
    SON.joue('caisse');
    tic(0);
  }
  function ferme() {
    ouvert = false;
    b = null;
    boite.hidden = true;
  }
  boite.addEventListener('click', e => {
    const q = e.target.closest('[data-a]');
    if (!q || !ouvert) return;
    const a = q.dataset.a,
      i = +q.dataset.i,
      p = S.j.sac[sel];
    if (a === 'ferme') return ferme();
    if (a === 'touche') sel = sel === i ? -1 : i;
    if (a === 'range') REGLES.deplace(S, b, i, 1);
    if (a === 'sort') REGLES.deplace(S, b, i, -1);
    if (a === 'tout') REGLES.toutRanger(S, b);
    if (a === 'fait') REGLES.fabrique(S, b, i, 1);
    if (a === 'fait5') REGLES.fabrique(S, b, i, 5);
    if (a === 'arrete') REGLES.arrete(S, b);
    if (a === 'prend') REGLES.prend(S, b);
    if (a === 'retire') REGLES.retire(S, q.dataset.i);
    if (a === 'jette' && REGLES.jette(S, sel)) sel = -1;
    if (a === 'sert' && p) {
      const O = V.OBJETS[p.k];
      if (O.outil) {
        ferme();
        return prendOutil(O.outil);
      }
      REGLES.utilise(S, sel);
      if (S.j.sac[sel] !== p) sel = -1;
    }
    SON.joue('tac');
    tic(0);
  });
  return { ouvre, ferme, tic, dit, photo, ouvert: () => ouvert };
})();
