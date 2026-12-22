// [lobby/atelier.js] (ressources, 5/12/2026, contrat docs/RESSOURCES-CONTRAT.md) L'Atelier des bâtisseurs : on y entre, les maquettes sur les tables, son panneau (Bâtiments, Décors, Chantiers, Améliorer) ; le Marteau ne fait plus que déplacer et ranger ; l'Atelier posé sur les îles d'avant (agent « atelier »).
// Bâtir = la carte d'une maquette (ou la page Bâtiments) → Construire › → la vue du ciel (lobby/ciel.js) → ✓ : on paie les trois prix, on pose, le chantier part (lobby/chantiers.js).
UPD.atelier = ['Durée des chantiers', l => '−' + 5 * (l - 1) + ' %']; // chaque niveau : chantiers 5 % plus courts (BAR.atelier)
const ATGRIS = new THREE.MeshLambertMaterial({ color: 0x9aa4b4 }),
  ATMATS = { m: ATGRIS, s: ATGRIS, g: ATGRIS, x: ATGRIS },
  atEsc = s => PORTAILMENU.esc(s);
// les bâtiments qui ont une maquette (ceux qui s'améliorent), dans l'ordre du catalogue
const atelListe = () => CATK.filter(k => CAT[k] && CAT[k].up),
  atelDecors = () => CATK.filter(k => CAT[k] && !CAT[k].up && !CAT[k].place && k !== 'place');
// ce que dit la page ou la carte d'un bâtiment à bâtir : { reste, pose, lock, why }
function atelEtat(k) {
  const C = CAT[k],
    reste = catReste(k),
    lock = !!(C.lv && !save.dev && C.lv > (save.evo || 1)),
    p = matPrixNiv(k, 1);
  let why = '';
  if (VISIT.on && !crewBatit()) why = CREW.on ? CREWNO : VISITNO;
  else if (C.u && !reste) why = 'Déjà bâti';
  else if (!reste) why = 'Tu as toutes tes ' + C.n + 's : une de plus à chaque évolution';
  else if (lock) why = '🔒 évolution ' + C.lv;
  else if (C.up && typeof chanLibres === 'function' && chanLibres() <= 0) why = 'Aucun bâtisseur libre';
  else why = matPourquoi(p);
  return { C, reste, lock, why, pose: !!C.u && !reste, p };
}
// ---- les maquettes (montrées quand on s'approche : un grand nombre de modèles, inutiles de loin ; faites à l'avance, une par une)
function atelVue(B, inn, pr) {
  const hold = new THREE.Group();
  hold.visible = false;
  inn.add(hold);
  return { B, pr, hold, ms: [], npc: null, built: false, pret: false, t: 0 };
}
function atelMaq(u, i, k) {
  const C = CAT[k],
    B = save.vil.find(b => b.t === k && !b.o),
    l = 1, // (master prod 6) toujours le niveau 1, le plus léger : 13 modèles entiers au niveau du village pesaient ≈ 80 000 triangles
    m = mdlOf(
      C.ms[0],
      C.fix ? { lvl: l } : C.el ? elCtx(elH(tHero)) : undefined,
      C.fix ? 'n' + l : C.el ? elH(tHero) : undefined,
      B ? { cast: false, recv: false } : { cast: false, recv: false, mats: ATMATS }
    ),
    w = new THREE.Group(),
    q = u.pr.maq[i];
  m.scale.multiplyScalar(0.34 / radAt(k, 1)); // (géants) la taille du modèle au niveau 1 (rad de sa recette), plus le r fixe de CAT
  w.add(m);
  w.position.set(q[0], q[1], q[2]);
  w.rotation.y = i * 0.9;
  return w;
}
function atelBuild(u) {
  const ks = atelListe();
  u.ms = ks.slice(0, u.pr.maq.length).map((k, i) => ({ k, i, g: null, sig: '' }));
  const n = mdlOf('pnj.villageois', { th: 1, v: 1, o: 'marteau' }, 't1v1omarteau', { cast: false }),
    q = u.pr.pnj;
  n.position.set(q[0], q[1], q[2]);
  n.rotation.y = Math.PI - 0.75;
  u.hold.add(n);
  u.npc = n;
  u.built = true;
}
// (fluidité, 22/12) une seule maquette par appel : les 13 d'un coup arrêtaient l'image ≈ 175 ms quand on approchait. true : il en reste peut-être
function atelRefresh(u) {
  for (const M of u.ms) {
    const B = save.vil.find(b => b.t === M.k && !b.o),
      sig = B ? 'c' : 'g';
    if (sig === M.sig) continue;
    M.sig = sig;
    if (M.g) u.hold.remove(M.g);
    M.g = atelMaq(u, M.i, M.k);
    u.hold.add(M.g);
    return true;
  }
  return false;
}
function atelTick(dt, now) {
  for (const g of vilV.values()) {
    const u = g.userData.atel;
    if (!u) continue;
    const near = Math.hypot(LB.x - u.B.x, LB.z - u.B.z) < 11; // (master prod 6) seulement dedans ou sur le seuil : les murs les cachent de plus loin
    if (u.hold.visible !== near) u.hold.visible = near;
    // (fluidité) faites à l'avance, où que l'on soit : une toutes les 0,3 s ; une toutes les 60 ms si on est déjà devant. Toutes à jour : revues toutes les 0,8 s de près
    if (!near && u.pret) continue;
    if (now > u.t) {
      if (!u.built) atelBuild(u);
      else if (!atelRefresh(u)) u.pret = true;
      u.t = now + (u.pret ? 800 : near ? 60 : 300);
    }
    if (!near) continue;
    for (const M of u.ms) if (M.g) M.g.rotation.y += dt * 0.4;
  }
}
// ---- Action : une maquette ouvre sa carte, le reste de l'Atelier (la porte, le bâtisseur) ouvre le panneau
function atelierAction(N) {
  if (N.k === 'maquette') {
    const k = atelListe()[N.i];
    if (k) batOuvrir('atelier', 'carte', { B: N.B, sel: k });
    return;
  }
  batOuvrir('atelier', '', { B: N.B });
}
const atelLabel = () => 'Atelier des bâtisseurs · bâtir';
// ---- bâtir, poser un décor, déplacer
function atelBatir(k) {
  const E = atelEtat(k);
  if (E.why) {
    toast(E.why);
    toastT = 3;
    return;
  }
  batFermer();
  const q = planSpot(k); // (géants) la vue du ciel s'ouvre sur la place conseillée du plan, si elle est libre ; le joueur reste libre
  cielPoser(k, {
    pos: q,
    quand(x, z, ry) {
      const w = vilWhy(k, x, z);
      if (w) {
        toast(w);
        return false;
      }
      const p = matPrixNiv(k, 1);
      if (!matPayer(p, E.C.n)) {
        toast(matPourquoi(p));
        return false;
      }
      const B = vilPlace(k, x, z, ry);
      if (!B) {
        matRendre(p, E.C.n);
        return false;
      }
      if (typeof chanLancer === 'function') chanLancer(B, 1);
      // (le journal « bati » s'écrit à la fin du chantier : chanFin, lobby/chantiers.js)
      if (typeof chanLancer !== 'function' && !save.dev && typeof journalNote === 'function')
        journalNote('bati', { k });
      toast(E.C.n + (typeof chanLancer === 'function' ? ' : le chantier commence' : ' : bâti'));
      return true;
    }
  });
}
function atelDecor(k) {
  const C = CAT[k];
  if (VISIT.on && !crewBatit()) {
    toast(CREW.on ? CREWNO : VISITNO);
    return;
  }
  if (C.lv && !save.dev && C.lv > (save.evo || 1)) {
    toast('🔒 évolution ' + C.lv);
    return;
  }
  batFermer();
  cielPoser(k, {
    encore: true,
    quand(x, z, ry) {
      const w = vilWhy(k, x, z);
      if (w) {
        toast(w);
        return false;
      }
      const p = matPrixNiv(k, 1);
      if (!matPayer(p, C.n)) {
        toast(matPourquoi(p));
        return false;
      }
      const B = vilPlace(k, x, z, ry);
      if (!B) {
        matRendre(p, C.n);
        return false;
      }
      B.az = C.c || 0;
      persist();
      // (qualité) le journal du crew (« Pendant ton absence ») note aussi les décors, comme le faisait le Marteau avant la V18.1
      if (!save.dev && typeof journalNote === 'function') journalNote('bati', { k });
      toast(C.n + ' : posé');
      return true;
    }
  });
}
// le Marteau : toucher un bâtiment puis le glisser en vue du ciel
function atelDeplacer(B) {
  if (B.o) {
    toast('Cette maison est celle de ' + (B.on || 'un membre') + ' : lui seul la déplace');
    return;
  }
  cielPoser(B.t, {
    B,
    quand(x, z, ry) {
      B.x = x;
      B.z = z;
      B.r = Math.round(ry * 100) / 100;
      vilRe(B);
      TERQ = 0.15;
      persist();
      lobSync();
      SND.play('place');
      toast(CAT[B.t].n + ' : déplacé');
      return true;
    }
  });
}
// ---- le panneau
const atelImg = k =>
    typeof absImBat === 'function'
      ? absImBat(k).replace('class="ab-im ab-bat"', 'class="at-im"')
      : '<span class="at-im"></span>',
  atelMon = () => [
    { texte: matSep(matStock('az')) + ' Alzium', couleur: MAT.az.c },
    { texte: matSep(matStock('mb')) + ' Marbrufle', couleur: MAT.mb.c }
  ];
function atelCorpsBat(d) {
  d.className += ' bp-page';
  d.innerHTML =
    '<p class="pm-info">Touche un bâtiment : sa carte dit son prix et son chantier. Les bâtisseurs construisent pendant que tu joues.</p><div class="at-grid">' +
    atelListe()
      .map(k => {
        const E = atelEtat(k),
          ch = matChrono(k, 1),
          st = E.pose
            ? '<small class="at-ok">✓ posé</small>'
            : E.lock
              ? '<small class="at-lk">🔒 évolution ' + E.C.lv + '</small>'
              : CAT[k].u
                ? ''
                : '<small>Il en reste ' + E.reste + ' à bâtir</small>';
        return (
          `<button type="button" class="at-c${E.pose || E.lock ? ' off' : ''}" data-k="${k}">${atelImg(k)}<span class="at-t"><b>${atEsc(E.C.n)}</b>` +
          (E.pose ? '' : matPrixHTML(E.p)) +
          `<small>⏱ ${atEsc(cielDuree(ch))}</small>${st}</span></button>`
        );
      })
      .join('') +
    '</div>';
  d.querySelectorAll('.at-c').forEach(
    b =>
      (b.onclick = () => {
        BATO.sel = b.dataset.k;
        batSync();
        PORTAILMENU.aller(bpEl(), 'carte');
      })
  );
}
function atelCorpsDec(d) {
  d.className += ' bp-page';
  d.innerHTML =
    '<p class="pm-info">Des décors pour ta belle île : payés en Alzium, posés tout de suite. Ranger un décor te rend son Alzium.</p>' +
    atelDecors()
      .map(k => {
        const C = CAT[k],
          lock = C.lv && !save.dev && C.lv > (save.evo || 1);
        return bpRow(
          k,
          atEsc(C.n),
          lock ? '🔒 évolution ' + C.lv : matPrixHTML(matPrixNiv(k, 1)),
          bpBtn('dec', 'Poser ›', lock, '') + ''
        );
      })
      .join('');
  d.querySelectorAll('.bp-r').forEach(r => {
    const k = r.dataset.k;
    r.querySelector('button').onclick = () => atelDecor(k);
  });
}
// (géants) l'inventaire : les décors rentrés quand le village s'est écarté ; les reposer est gratuit (ils sont déjà payés)
function atelCorpsInv(d) {
  d.className += ' bp-page';
  const L = invListe();
  d.innerHTML =
    '<p class="pm-info">Les décors rentrés quand ton village s’est écarté. Les reposer ne coûte rien : ils sont déjà payés.</p>' +
    (L.length
      ? L.map(([k, n]) =>
          bpRow(k, atEsc(CAT[k].n) + ' · ' + n, 'Gratuit', bpBtn('inv', 'Poser ›', false, '') + '')
        ).join('')
      : '<p class="pm-info">Ton inventaire est vide.</p>');
  d.querySelectorAll('.bp-r').forEach(r => {
    const k = r.dataset.k;
    r.querySelector('button').onclick = () => atelInv(k);
  });
}
function atelInv(k) {
  const C = CAT[k];
  if (!C || invN(k) <= 0) return;
  if (VISIT.on && !crewBatit()) {
    toast(CREW.on ? CREWNO : VISITNO);
    return;
  }
  batFermer();
  const o = {
    encore: true,
    titre: 'Inventaire · ' + C.n,
    prix: '<span class="cl-ch">Gratuit · il en reste ' + invN(k) + '</span>',
    quand(x, z, ry) {
      const w = vilWhy(k, x, z);
      if (w) {
        toast(w);
        return false;
      }
      if (!invRetire(k)) return false;
      const B = vilPlace(k, x, z, ry);
      if (!B) {
        invAjoute(k);
        return false;
      }
      B.az = C.c || 0; // déjà payé : le ranger au Marteau rendra son Alzium comme avant
      persist();
      toast(C.n + ' : posé' + (invN(k) ? ' · il en reste ' + invN(k) : ''));
      o.encore = invN(k) > 0; // le dernier posé ferme la vue du ciel
      o.prix = '<span class="cl-ch">Gratuit · il en reste ' + invN(k) + '</span>';
      return true;
    }
  };
  cielPoser(k, o);
}
function atelCorpsChan(d) {
  d.className += ' bp-page';
  const e = typeof chanPage === 'function' ? chanPage() : null;
  if (e) d.appendChild(e);
  else d.innerHTML = '<p class="pm-info">Aucun chantier.</p>';
}
function atelCorpsCarte(d) {
  const k = CAT[BATO.sel] && CAT[BATO.sel].up ? BATO.sel : atelListe()[0],
    E = atelEtat(k);
  d.className += ' bp-page';
  d.innerHTML =
    `<div class="at-big">${atelImg(k)}<span><b>${atEsc(E.C.n)}</b><br><small>${atEsc(E.C.d || '')}</small></span></div>` +
    '<div class="bp-cond ok" style="background:none">' +
    matPrixHTML(E.p) +
    '</div>' +
    `<p class="pm-info">⏱ Chantier : ${atEsc(cielDuree(matChrono(k, 1)))} · 1 bâtisseur. ${E.C.u ? '' : 'Il en reste ' + E.reste + ' à bâtir. '}Tu poses le bâtiment en vue du ciel.</p>`;
}
BATD.atelier = () => {
  const lib = typeof chanLibres === 'function' ? chanLibres() : null,
    sel = CAT[BATO.sel] && CAT[BATO.sel].up ? BATO.sel : atelListe()[0],
    ES = atelEtat(sel),
    n = atelListe().filter(k => atelEtat(k).pose).length;
  return {
    sous: 'Ici on bâtit : choisis un bâtiment, pose-le en vue du ciel, les bâtisseurs font le reste. Chaque niveau de l’Atelier raccourcit les chantiers de 5 %.',
    mon: atelMon(),
    lignes: [
      {
        id: 'bat',
        nom: 'Bâtiments',
        titre: n + ' bâtis sur ' + atelListe().length,
        sous: 'prix, chantier, ce qu’il reste à bâtir'
      },
      {
        id: 'dec',
        nom: 'Décors',
        titre: 'Fontaines, arbres, lanternes…',
        sous: 'payés en Alzium, posés tout de suite'
      },
      {
        id: 'inv',
        nom: 'Inventaire',
        titre: invTotal()
          ? invTotal() + ' décor' + (invTotal() > 1 ? 's' : '') + ' rentré' + (invTotal() > 1 ? 's' : '')
          : 'Aucun décor',
        sous: 'les reposer ne coûte rien'
      },
      {
        id: 'chan',
        nom: 'Chantiers',
        titre:
          lib === null ? 'Aucun chantier' : lib + ' bâtisseur' + (lib > 1 ? 's' : '') + ' libre' + (lib > 1 ? 's' : '')
      }
    ],
    pages: {
      bat: { titre: 'Bâtiments', largeur: 760, monnaies: atelMon(), corps: atelCorpsBat, action: null },
      dec: { titre: 'Décors', largeur: 700, monnaies: atelMon(), corps: atelCorpsDec, action: null },
      inv: { titre: 'Inventaire', largeur: 700, monnaies: atelMon(), corps: atelCorpsInv, action: null },
      chan: { titre: 'Chantiers', largeur: 700, monnaies: atelMon(), corps: atelCorpsChan, action: null },
      carte: {
        titre: ES.C.n,
        largeur: 560,
        monnaies: atelMon(),
        corps: atelCorpsCarte,
        action: () => ({
          texte: 'CONSTRUIRE ›',
          desactive: !!ES.why,
          raison: ES.why,
          id: 'atBat',
          fait: () => atelBatir(sel)
        })
      }
    }
  };
};
// ---- l'Atelier (et une première Carrière) posés tout seuls dans une île d'avant, sur une parcelle libre, rien d'écrasé (comme la Mairie).
// (V18.2) L'Atelier est la seule façon de bâtir : s'il manque sur ton île (pas de parcelle libre à son arrivée, une vieille version qui l'a rangé…),
// il est reposé à chaque chargement, sur une parcelle ou, faute de mieux, à la première place libre autour du village. (V18.5) Pareil pour une Carrière s'il n'y en a
// aucune, et aussi quand l'île de crew arrive du serveur (crew.js, crewHomeApply : une copie d'avant les effaçait) ; persist() l'envoie alors au crew (CREW.touch).
function atelierInstall() {
  if (VISIT.on || window.__nodemo || (typeof CR !== 'undefined' && CR.away)) return;
  const premiere = !save.atel;
  if (!premiere && hasB('atelier') && hasB('carriere')) return;
  save.atel = 1;
  const mettre = (k, x, z, r) => {
    lQuiet = true;
    vilPlace(k, x, z, r);
    lQuiet = false;
    return 1;
  };
  const poser = k => {
    if (hasB(k) || !CAT[k]) return 0;
    const q = planCherche(k); // (géants) la place du plan, ou, faute de mieux, des cercles autour du Hall, du plus près au plus loin, le bâtiment tourné vers lui
    return q ? mettre(k, q[0], q[1], q[2]) : -1;
  };
  // (V18.5) une Carrière aussi s'il n'y en a aucune (pas seulement la première fois) : sans elle, pas de Marbrufle, donc plus rien à bâtir
  const a = poser('atelier'),
    c = poser('carriere');
  if (a || c) {
    if (a > 0 || c > 0) {
      vilGround();
      lobSync();
    }
    setTimeout(() => {
      toast(
        a > 0
          ? premiere
            ? 'Nouveau bâtiment : l’Atelier des bâtisseurs' + (c > 0 ? ' et une Carrière' : '')
            : 'L’Atelier des bâtisseurs est revenu sur ton île : c’est là qu’on bâtit'
          : a < 0
            ? 'Plus de place pour l’Atelier des bâtisseurs : range un bâtiment au Marteau, il reviendra au prochain chargement'
            : 'Nouveau bâtiment : une Carrière',
        { marque: 'new' }
      );
      toastT = 6;
    }, 1500);
  }
  persist();
}
// l'étiquette d'une maquette (le bouton Voir) : son nom et où elle en est
function atelMaqLab(i) {
  const k = atelListe()[i];
  if (!k) return 'Maquette';
  const E = atelEtat(k);
  return E.C.n + ' · ' + (E.pose ? 'déjà bâti' : E.lock ? '🔒 évolution ' + E.C.lv : 'à bâtir');
}
