// [lobby/fiches.js] Les fiches des trois halls en 3D (bâtiments, V16.9) : Hall des héros (page Héros), salle d'armes (page Armes), Hall des éléments (pages Héros et Armes).
// Commande de Frédéric : « les héros complets, comme dans le vrai Hall des héros de CoC », « à la place du portrait, le héros en 3D qu'on peut faire pivoter ». Maquettes : portail-hf6, hf7, af2, he3.
// Trois colonnes : la liste à gauche (les 6 héros ou les 6 armes ; pas à toi = grisés avec un cadenas), le cadre 3D au milieu (VITRINE : le modèle seul, rien d'écrit dedans), les infos à droite
// (le nom en haut, hors des bulles, à la couleur de l'élément porté, puis les blocs). Le bouton doré est celui du module (PORTAILMENU, option `action`) : il est placé dans la colonne de droite par le CSS.
// Contrat : atelier/docs/BATIMENTS-CONTRAT.md, section « Les fiches des halls (H) ». L'état regardé vit dans BATO.sel (le héros ou l'arme) et BATO.onglet (Hall des éléments), écrits par le panneau
// des bâtiments (lobby/batpanneau.js, un autre chantier) ; sans lui (tests), FI.b les remplace. Les règles (prix, places, éléments, voies) ne sont pas ici : deblocage.js, elements.js, roles.js.
// Ordre d'assemblage : juste avant lobby/batiments.js.
const FI = {
  b: { k: '', B: null, sel: '', onglet: 'heros' }, // l'état de remplacement (sans panneau des bâtiments)
  cadre: null, // le cadre 3D : un seul élément, déplacé dans chaque page redessinée (la vitrine ne repart pas à zéro)
  q: null, // ce que la vitrine doit montrer (posé par la page, appliqué après son insertion)
  plan: false,
  ap: { cle: '', e: '' }, // Hall des éléments : l'élément regardé (aperçu), pas encore porté
  es: { heros: '', armes: '' }, // Hall des éléments : ce qui est regardé dans chaque onglet
  sync: null, // remplaçants des appels au panneau (tests seulement)
  aller: null,
  fermer: null
};
const fBato = () => (typeof BATO !== 'undefined' && BATO ? BATO : FI.b),
  fSync = () => {
    if (typeof batSync === 'function') batSync();
    else if (FI.sync) FI.sync();
  },
  fFermer = () => {
    if (typeof batFermer === 'function') batFermer();
    else if (FI.fermer) FI.fermer();
  },
  fPanneau = () => (typeof $ === 'function' ? $('batV') : null),
  // ouvre une page du panneau ouvert (aucun effet si le panneau n'a pas cette page)
  fAller = p => {
    const e = fPanneau();
    if (e && e._pm && e._pm.o.pages && e._pm.o.pages[p]) PORTAILMENU.aller(e, p);
    else if (FI.aller) FI.aller(p);
  },
  fN = n => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' '),
  fPremier = () => (hOk(tHero) ? tHero : HEROS.find(hOk) || tHero),
  fSelH = () => {
    const b = fBato();
    if (!HEROS.includes(b.sel)) b.sel = fPremier();
    return b.sel;
  },
  fSelW = () => {
    const b = fBato();
    if (!WT[b.sel]) b.sel = tWeap;
    return b.sel;
  },
  // l'onglet du Hall des éléments : la page réellement ouverte, sinon BATO.onglet
  fOnglet = () => {
    const e = fPanneau(),
      a = e && e._pm ? PORTAILMENU.actif(e) : '';
    if (a === 'heros' || a === 'armes') return a;
    return fBato().onglet === 'armes' ? 'armes' : 'heros';
  },
  // ce qui est regardé dans un onglet du Hall des éléments : toujours un héros ou une arme à toi
  fSelElem = q => {
    const b = fBato(),
      H = q === 'heros';
    let s = H ? (HEROS.includes(b.sel) ? b.sel : FI.es.heros) : WT[b.sel] ? b.sel : FI.es.armes;
    if (!(H ? hOk(s) : wOk(s))) s = H ? fPremier() : tWeap;
    FI.es[q] = s;
    b.sel = s;
    b.onglet = q;
    return s;
  },
  // l'aperçu d'un élément : celui qu'on a touché, jusqu'à ce qu'on change de héros ou d'arme (il repart de l'élément porté)
  fAp = (cle, cur) => {
    if (FI.ap.cle !== cle || !(FI.ap.e === 'neutre' || HEROS.includes(FI.ap.e))) FI.ap = { cle, e: cur };
    return FI.ap.e;
  },
  fGris = '#a3a3ad',
  fEnLe = w =>
    ptArmeDe[w]
      .replace(/^du /, 'le ')
      .replace(/^de l'/, "l'")
      .replace(/^de la /, 'la '),
  fPort = e => {
    const u = ptHpUrl(e, elH(e));
    return u ? `<img src="${u}" alt="">` : '<img alt="">';
  };
// ---- le cadre 3D : un seul élément, repris à chaque dessin de la page ; la vitrine s'ouvre ou change une fois la page insérée (un cadre pas encore dans la page la ferait fermer)
function fCadre(q, col) {
  const c = FI.cadre || (FI.cadre = document.createElement('div'));
  c.className = 'fi-cadre';
  c.style.setProperty('--c', col);
  FI.q = q;
  if (!FI.plan) {
    FI.plan = true;
    Promise.resolve().then(() => {
      FI.plan = false;
      const k = FI.cadre;
      if (!k || !k.isConnected || !FI.q) return;
      if (VITRINE.ouverte && k.querySelector('canvas')) VITRINE.changer(FI.q);
      else VITRINE.ouvrir(k, FI.q);
    });
  }
  return c;
}
// met le cadre à la place marquée dans la page
function fPlace(d, q, col) {
  const p = d.querySelector('.fi-place');
  if (p) p.replaceWith(fCadre(q, col));
}
// ---- les monnaies du haut de la page : l'or, et au Hall des héros les éclats du héros regardé
function ficheMonnaies(quoi) {
  const L = [{ texte: fN(save.gold || 0) + ' or', couleur: MAT.or.c }];
  if (quoi === 'heros') {
    const e = fSelH(),
      n = hOk(e) ? save.sh[e] || 0 : 0;
    L.push({ texte: fN(n) + ' éclat' + (n > 1 ? 's' : ''), couleur: n ? pvC(CHARTE.RES.eclats.c, '#3fa9ff') : fGris });
  }
  return L;
}
// ---- le bloc commun : la liste de gauche
function fListe(items) {
  return (
    '<div class="fi-liste">' +
    items
      .map(
        i =>
          `<button class="fi-it${i.sel ? ' sel' : ''}${i.lock ? ' lock' : ''}${i.enMain ? ' main' : ''}${i.arme ? ' arme' : ''}" type="button" data-fi="${i.k}" style="--c:${i.col}" aria-label="${i.nom}">${i.img}${i.lock ? ico('lock') : ''}</button>`
      )
      .join('') +
    '</div>'
  );
}
// la tête de la colonne de droite : le nom hors bulle à la couleur de l'élément, le rôle et le niveau, la puce de l'élément (ouvre sa page)
const fTete = (nom, col, sous, chip, lock) =>
  `<div class="fi-tete"><h2 class="fi-nom" style="color:${col}">${lock ? ico('lock') : ''}${nom}</h2><span class="fi-role">${sous}</span>${
    chip ? `<button class="fi-chip" type="button" data-a="elem" style="--c:${col}">${chip} ›</button>` : ''
  }</div>`;
function fLier(d, choisir) {
  d.querySelectorAll('.fi-it[data-fi]').forEach(
    b =>
      (b.onclick = () => {
        choisir(b.dataset.fi);
      })
  );
  d.querySelectorAll('[data-a=elem]').forEach(
    b =>
      (b.onclick = () => {
        SND.play('tick');
        fAller('elem');
      })
  );
}
// ---- Hall des héros : la fiche d'un héros
// recharge de la compétence de base, par héros (comme toitBonus) ; ce que l'arbre du héros ajoute : vie, dégâts de la compétence, recharge
const fCd = e =>
  ({ feu: BAL.fbCd, eau: BAL.tideCd, bois: BAL.ronceCd, terre: BAL.rempartCd, elec: BAL.dashCd, vent: 14 })[e] || 20;
function fStats(e) {
  const hm = {};
  for (const n of HT[e].nodes) hm[n.key] = (hm[n.key] || 0) + (save.hl[e][n.id] || 0) * n.inc;
  const dg = Math.round((hm.abDmg || 0) * 100),
    cd = Math.round(((hm.abCd || 0) / fCd(e)) * 100);
  return {
    vie: Math.round(BAL.heroHp + (hm.hHp || 0)),
    dmg: '+' + dg + ' %',
    cd: (cd > 0 ? '−' : '') + cd + ' %'
  };
}
function fVoie(e, own) {
  const V = VOIES[e];
  if (!own) return `<div class="fi-b fi-voie"><h3>Voie</h3><p>deux voies au niveau ${VOIE_NIV}</p></div>`;
  const nb = hBase(e);
  if (nb < VOIE_NIV)
    return `<div class="fi-b fi-voie"><h3>Voie</h3><p>au niveau ${VOIE_NIV} : <b class="or">${V.a.n}</b> ou <b class="or">${V.b.n}</b></p></div>`;
  const v = voieOf(e);
  return `<div class="fi-b fi-voie"><h3>Voie</h3><div class="fi-vs">${['a', 'b']
    .map(
      k =>
        `<button class="fi-v${k === v ? ' sel' : ''}" type="button" data-voie="${k}" style="--c:${hc(e)}" title="${V[k].d}">${V[k].n}</button>`
    )
    .join(
      ''
    )}<small>${v ? 'sa branche est ouverte dans son arbre' : 'choisis une voie : elle ouvre sa branche'}</small></div></div>`;
}
function ficheHeros(d) {
  const e = fSelH(),
    own = hOk(e),
    col = own ? hc(e) : fGris,
    nom = EL[e].hero;
  d.classList.add('fi');
  const liste = fListe(
    HEROS.map(h => ({
      k: h,
      nom: EL[h].hero,
      col: hOk(h) && h === tHero ? hc(h) : fGris,
      img: fPort(h),
      lock: !hOk(h),
      sel: h === e,
      enMain: h === tHero && hOk(h)
    }))
  );
  const kit = `<div class="fi-3 fi-kit"><div class="fi-b"><h3>Compétence</h3><p>${KIT[e].skill}</p></div><div class="fi-b"><h3>Ultime</h3><p>${KIT[e].ult}</p></div><div class="fi-b"><h3>Passif</h3><p>${PASSIF[e]}</p></div></div>`;
  let st = '';
  if (own) {
    const S = fStats(e);
    st = `<div class="fi-3 fi-st"><div class="fi-b"><p class="gros">${S.vie}</p><small>vie</small></div><div class="fi-b"><p class="gros">${S.dmg}</p><small>dégâts compétence</small></div><div class="fi-b"><p class="gros">${S.cd}</p><small>recharge</small></div></div>`;
  }
  d.innerHTML =
    liste +
    '<div class="fi-place"></div>' +
    '<div class="fi-info">' +
    fTete(
      nom,
      col,
      own ? ROLE[e] + ' · niveau ' + hLevel(e) : ROLE[e] + ' · pas encore à toi',
      own ? EL[elH(e)].n : '',
      !own
    ) +
    kit +
    st +
    fVoie(e, own) +
    '</div>';
  fPlace(d, { type: 'heros', heros: e, el: own ? elH(e) : 'neutre', gris: !own }, col);
  fLier(d, h => {
    fBato().sel = h;
    SND.play('tick');
    fSync();
  });
  d.querySelectorAll('.fi-v[data-voie]').forEach(
    b =>
      (b.onclick = () => {
        if (setVoie(e, b.dataset.voie)) {
          SND.play('pure');
          toast(nom + ' suit la voie ' + VOIES[e][b.dataset.voie].n);
        }
        lobSync();
        fSync();
      })
  );
}
// l'arbre du héros est celui du héros incarné : ouvrir celui d'un autre, c'est l'incarner (comme les onglets de l'arbre)
function fArbreHeros(e) {
  lobHero(e);
  fFermer();
  openTree('hero');
}
function ficheHerosAction() {
  const e = fSelH(),
    nom = EL[e].hero,
    N = nom.toUpperCase();
  if (!hOk(e)) {
    const E = dbEtat('h'),
      why = dbWhy(E);
    return {
      texte: 'DÉBLOQUER ' + N + ' · ' + E.prix + ' OR',
      desactive: !!why,
      raison: why,
      fait: () => {
        if (hBuy(e)) fSync();
      }
    };
  }
  const n = save.sh[e] || 0;
  if (e === tHero)
    return {
      texte: 'ARBRE ' + ptDe(nom).toUpperCase() + ' · ' + fN(n) + ' ÉCLAT' + (n > 1 ? 'S' : ''),
      fait: () => fArbreHeros(e),
      second: { texte: 'Incarné' + ('feu bois eau'.split(' ').includes(e) ? 'e' : '') + ' ✓', desactive: true }
    };
  return {
    texte: 'INCARNER ' + N,
    fait: () => {
      lobHero(e);
      fSync();
    },
    second: { texte: 'Arbre ›', fait: () => fArbreHeros(e) }
  };
}
// ---- salle d'armes : la fiche d'une arme
// 3 barres sur 5 (dégâts d'un tir, cadence, portée), d'après le profil de base de l'arme comparé à celui des six : dégâts et cadence à l'échelle des rapports, la portée en ligne droite
function fProfil(w) {
  const B = WT[w].base || {};
  return { d: (1 + (B.hDmg || 0)) * (B.hPel || 1), c: 1 / (0.26 * (1 - (B.hCd || 0))), p: 51 * (1 + (B.hLife || 0)) };
}
function fBarres(w) {
  const T = Object.keys(WT).map(fProfil),
    n = (k, v, log) => {
      const a = Math.min(...T.map(t => t[k])),
        b = Math.max(...T.map(t => t[k]));
      if (b <= a) return 3;
      const r = log ? Math.log(v / a) / Math.log(b / a) : (v - a) / (b - a);
      return Math.max(1, Math.min(5, Math.round(1 + 4 * r)));
    },
    P = fProfil(w);
  return { d: n('d', P.d, true), c: n('c', P.c, true), p: n('p', P.p, false) };
}
const fBar = (nom, v) =>
  `<div class="fi-b"><h3>${nom}</h3><div class="fi-bar" data-v="${v}">${[1, 2, 3, 4, 5].map(i => `<i${i <= v ? ' class="on"' : ''}></i>`).join('')}</div></div>`;
// ce que l'arme a de particulier, tiré de son profil ; sinon sa phrase
function fSpecial(w) {
  const W = WT[w],
    B = W.base || {},
    L = [];
  if (W.scope) L.push('lunette plein écran', 'le coup part quand tu lâches Viser');
  if (B.hPierce) L.push('traverse ' + B.hPierce + ' ennemi' + (B.hPierce > 1 ? 's' : ''));
  if (B.hPel) L.push(B.hPel + ' plombs en gerbe');
  if (B.hFlame) L.push('cône de feu qui enflamme');
  return L.length ? L.join(' · ') : W.about;
}
function ficheArme(d) {
  const w = fSelW(),
    W = WT[w],
    own = wOk(w),
    col = elc(wEl(w)),
    Br = fBarres(w);
  d.classList.add('fi');
  const liste = fListe(
    Object.keys(WT).map(k => ({
      k,
      nom: WT[k].short,
      col: wOk(k) && k === tWeap ? elc(wEl(k)) : fGris,
      img: WPHOTO[k] ? `<img src="${WPHOTO[k]}" alt="">` : '<img alt="">',
      lock: !wOk(k),
      sel: k === w,
      enMain: k === tWeap && wOk(k),
      arme: true
    }))
  );
  d.innerHTML =
    liste +
    '<div class="fi-place"></div>' +
    '<div class="fi-info">' +
    fTete(
      W.short,
      col,
      W.title + (own ? ' · niveau ' + wLevel(w) : ' · pas encore à toi'),
      own ? EL[wEl(w)].n : '',
      !own
    ) +
    `<div class="fi-3">${fBar('Dégâts', Br.d)}${fBar('Cadence', Br.c)}${fBar('Portée', Br.p)}</div>` +
    `<div class="fi-b"><h3>Spécial</h3><p>${fSpecial(w)}</p></div>` +
    `<div class="fi-b"><h3>Se joue dans</h3><p>${W.games.map(gameN).join(' · ')}</p></div>` +
    '</div>';
  fPlace(d, { type: 'arme', arme: w, elArme: wEl(w) }, col);
  fLier(d, k => {
    fBato().sel = k;
    SND.play('tick');
    fSync();
  });
}
function ficheArmeAction() {
  const w = fSelW(),
    W = WT[w];
  if (!wOk(w)) {
    const E = dbEtat('w'),
      why = dbWhy(E);
    return {
      texte: 'DÉBLOQUER ' + W.short.toUpperCase() + ' · ' + E.prix + ' OR',
      desactive: !!why,
      raison: why,
      fait: () => {
        // comme avant (écran des arbres) : l'arme achetée passe en main
        if (wBuy(w)) {
          setWeap(w);
          fSync();
        }
      }
    };
  }
  return {
    texte: 'ARBRE ' + ptArmeDe[w].toUpperCase() + ' ›',
    fait: () => {
      // l'arbre montré est celui de l'arme en main (comme à l'Arsenal : armesVoir)
      setWeap(w);
      fFermer();
      openTree('arme', w);
    },
    second:
      w === tWeap
        ? { texte: 'En main ✓', desactive: true }
        : {
            texte: 'Prendre en main',
            fait: () => {
              setWeap(w);
              lobSync();
              fSync();
            }
          }
  };
}
// ---- Hall des éléments : le héros (ou l'arme) regardé, tous les éléments en pastilles, toucher en recolore le modèle (aperçu) ; la maîtrise en dessous
function ficheElem(d, quoi) {
  const q = quoi === 'armes' ? 'armes' : 'heros',
    H = q === 'heros',
    id = fSelElem(q),
    cur = H ? elH(id) : wEl(id),
    e = fAp(q + ':' + id, cur),
    ach = x => (H ? elAchH(id, x) : elAchW(id, x)),
    nom = H ? EL[id].hero : WT[id].short,
    autre = H ? WT[tWeap].short : EL[fPremier()].hero,
    col = elc(e),
    PX = maPrix(1);
  d.classList.add('fi');
  const liste = fListe(
    (H ? HEROS : Object.keys(WT)).map(k => ({
      k,
      nom: H ? EL[k].hero : WT[k].short,
      col: (H ? hOk(k) : wOk(k)) && k === id ? elc(H ? elH(k) : wEl(k)) : fGris,
      img: H ? fPort(k) : WPHOTO[k] ? `<img src="${WPHOTO[k]}" alt="">` : '<img alt="">',
      lock: !(H ? hOk(k) : wOk(k)),
      sel: k === id,
      enMain: false,
      arme: !H
    }))
  );
  const chips = ['neutre']
    .concat(ELORD)
    .map(x => {
      const c = elc(x),
        o = x === cur,
        a = ach(x),
        t = x === 'neutre' ? 'Neutre' + (o ? ' ✓' : '') : EL[x].n + ' · ' + (o ? 'porté' : a ? 'acheté' : PX + ' or');
      return `<button class="fi-ch${o ? ' on' : ''}${a ? '' : ' lock'}${x === e ? ' ap' : ''}" type="button" data-ap="${x}" style="--c:${c}">${t}</button>`;
    })
    .join('');
  let mai = '';
  if (e === 'neutre') mai = `<div class="fi-b fi-mai"><p class="doux">Le neutre n’a pas de maîtrise.</p></div>`;
  else {
    const L = maL(e),
      c = L < MAMAX ? maPrix(L + 1) : 0;
    mai = `<div class="fi-b fi-mai" style="--c:${col}"><p><b>Maîtrise ${elDe(e)}</b> <small>niveau ${L} · +${Math.round(MAK * 100)} % par niveau</small></p><button class="fi-prix" type="button" data-a="mprix"${L >= MAMAX || (save.gold || 0) < c ? ' disabled' : ''}>${L >= MAMAX ? 'Maximum' : c + ' or ›'}</button></div>`;
  }
  d.innerHTML =
    liste +
    '<div class="fi-place"></div>' +
    '<div class="fi-info">' +
    `<div class="fi-tete"><h2 class="fi-nom" style="color:${col}">${nom} + ${autre}</h2><span class="fi-role">aperçu : <b style="color:${col}">${EL[e].n}</b></span></div>` +
    `<div class="fi-b fi-els"><h3>Éléments ${H ? ptDe(nom) : ptArmeDe[id]}</h3><div class="fi-chs">${chips}</div></div>` +
    mai +
    '</div>';
  // le héros avec son arme en main ; l'aperçu recolore les deux (au Hall des héros regardé), ou seulement l'arme (page Armes)
  fPlace(
    d,
    H
      ? { type: 'duo', heros: id, el: e, arme: tWeap, elArme: e }
      : { type: 'duo', heros: fPremier(), el: elH(fPremier()), arme: id, elArme: e },
    col
  );
  fLier(d, k => {
    if (!(H ? hOk(k) : wOk(k))) {
      toast((H ? EL[k].hero : WT[k].short) + ' : pas encore à toi');
      toastT = 3;
      SND.play('tick');
      return;
    }
    fBato().sel = k;
    SND.play('tick');
    fSync();
  });
  d.querySelectorAll('.fi-ch[data-ap]').forEach(
    b =>
      (b.onclick = () => {
        FI.ap.e = b.dataset.ap;
        SND.play('tick');
        fSync();
      })
  );
  const mp = d.querySelector('[data-a=mprix]');
  if (mp)
    mp.onclick = () => {
      if (elemBuy(e)) fSync();
    };
}
function ficheElemAction() {
  const q = fOnglet(),
    H = q === 'heros',
    id = fSelElem(q),
    cur = H ? elH(id) : wEl(id),
    e = fAp(q + ':' + id, cur),
    N = EL[e].n.toUpperCase();
  if (e === cur) return { texte: N + ' PORTÉ ✓', desactive: true };
  if (H ? elAchH(id, e) : elAchW(id, e))
    return {
      texte: 'PORTER ' + N,
      fait: () => {
        (H ? setHEl : setWEl)(id, e);
        SND.play('tick');
        lobSync();
        fSync();
      }
    };
  const PX = maPrix(1),
    man = PX - (save.gold || 0);
  return {
    texte: 'ACHETER ' + N + ' POUR ' + (H ? EL[id].hero.toUpperCase() : fEnLe(id).toUpperCase()) + ' · ' + PX + ' OR',
    desactive: man > 0,
    raison: man > 0 ? 'Il te manque ' + man + ' or' : '',
    fait: () => {
      if ((H ? elBuyH : elBuyW)(id, e)) fSync();
    }
  };
}
// les onglets Héros | Armes, dans l'en-tête de la page (haut(span))
function ficheElemOnglets(span) {
  const q = fOnglet();
  span.innerHTML = `<div class="pm-seg fi-seg"><button type="button" data-onglet="heros"${q === 'heros' ? ' class="on"' : ''}>Héros</button><button type="button" data-onglet="armes"${q === 'armes' ? ' class="on"' : ''}>Armes</button></div>`;
  span.querySelectorAll('[data-onglet]').forEach(
    b =>
      (b.onclick = () => {
        if (b.dataset.onglet === fOnglet()) return;
        fBato().onglet = b.dataset.onglet;
        SND.play('tick');
        fAller(b.dataset.onglet);
      })
  );
}
