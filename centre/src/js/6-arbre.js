// L'arbre (29/12, son choix « l'éclatement », comme son dessin) : Synapse au milieu, les projets autour (les onglets), puis leurs sujets, puis les dossiers,
// étapes et fichiers. Les bulles, leurs mouvements et Synapse n'ont pas changé : seule leur place est décidée ici.
// Rien n'est inventé : un projet n'existe que s'il a un sujet ; un sujet est une fiche de mémoire ou un chantier. Toucher un étage l'ouvre, toucher une
// feuille ouvre son vrai contenu ; toucher Synapse referme. ARB.chemin : les étages ouverts, par leur clé.
const ARB = { chemin: [], N: [], projets: [], x: 0, y: 0, sx: 0, sy: 0, zone: null, t: 0 };
const nomSujet = m => (simple(nomChantier(m)) === simple(MOI) ? 'Centre de contrôle' : m.titre);
const projetMemoire = m => packDe({ titre: m.titre }) || packDe({ titre: m.chantier });
// une bulle hors chantier (un projet, une fiche seule) : une grappe d'une seule bulle
function grappeSeule(k, nom, c, o) {
  let g = LUM.groupes.get(k);
  if (!g) {
    g = { s: null, titre: nom, seule: true, P: [], h: auHasard(grainDe(k) + 3), infos: new Map(), vu: 0, vise: 1, but: [0, 0, 0] };
    g.P.push(pointCerveau({ dx: 0, dy: 0, dz: 0, t: 1.2, c, g, cle: k }, g.h));
    LUM.groupes.set(k, g);
  }
  Object.assign(g.P[0], { nom, c }, o);
  return g.P[0];
}
// les six derniers chantiers, et ceux de chaque onglet : un sujet plus ancien garde son direct
const chantiersArbre = () => [...new Set([...listeChantiers(), ...PACKS.slice(1).flatMap((_, i) => listeChantiers(i + 1))])];
const ordreNoms = (a, b) => a.nom.localeCompare(b.nom, 'fr') || (a.cle < b.cle ? -1 : 1);
// qui tient à qui, d'après les chantiers et les fiches d'aujourd'hui
function planter(T) {
  const vues = new Set(),
    projets = new Map(),
    sujets = [];
  for (const g of LUM.groupes.values()) if (g.P[0].niv === 0) g.P[0].par = null;
  // un projet : le nom et la couleur de son onglet ; un titre qu'aucun onglet ne connaît va dans « Autres »
  const projet = i => {
    const k = 'p:' + i;
    if (!projets.has(i)) {
      projets.set(i, grappeSeule(k, i ? PACKS[i].nom : 'Autres', i ? rvb(PACKS[i].ac) : [0.72, 0.78, 0.9], { niv: 0, rang: i || 99, enf: [], sc: false }));
      vues.add(k);
    }
    return projets.get(i);
  };
  for (const s of T) {
    const g = LUM.groupes.get(s);
    if (!g) continue;
    vues.add(s);
    const p = g.P[0],
      m = memoiresDe(g.titre)[0],
      f = champChantier(s, 'fiche');
    // le nom clair de sa fiche ; à défaut, celui du chantier (une tâche : la sienne)
    Object.assign(p, { nom: m ? nomSujet(m) : g.moi ? 'Centre de contrôle' : projetDe(g.titre) ? g.titre.slice(projetDe(g.titre).length + 3) : g.titre, cle: 's:' + simple(g.titre), niv: 1, enf: [], mere: projetDe(g.titre), pr: g.moi ? PACKS.length - 1 : (m && projetMemoire(m)) || packDe(f) });
    sujets.push(p);
  }
  for (const m of MEM.L) {
    // celle d'un chantier présent est déjà une feuille chez lui
    if (sujets.some(p => p.g.s && memoiresDe(p.g.titre)[0] === m)) continue;
    const k = 'm:' + simple(m.titre),
      i = projetMemoire(m);
    vues.add(k);
    sujets.push(grappeSeule(k, nomSujet(m), projet(i).c, { niv: 1, enf: [], mem: m, pr: i, mere: '' }));
  }
  for (const p of sujets) {
    // une tâche tient à son chantier, quand il est là
    const mere = p.mere && sujets.find(q => q !== p && q.g.s && simple(q.g.titre) === simple(p.mere));
    p.par = mere || projet(p.pr);
    p.c = projet(p.pr).c;
    p.par.enf.push(p);
    // une réponse est attendue : sa bulle est ambre, comme Synapse
    p.ambre = !!p.g.s && champChantier(p.g.s, 'fiche').etat === 'attend';
    if (p.ambre) p.c = [0.98, 0.75, 0.14];
  }
  for (const p of sujets) {
    for (const q of p.g.P.slice(1)) {
      Object.assign(q, { par: q.D || p, c: p.ambre ? projet(p.pr).c : p.c, niv: q.D ? 3 : 2, enf: [] });
      q.rang = q.mem ? 0 : q.dir ? 1 : q.dos ? 2 : 3;
    }
    for (const q of p.g.P.slice(1)) q.par.enf.push(q);
  }
  // l'ordre (30/12) : Synapse mène l'Atelier et le Cerveau ; c'est l'Atelier qui fait naître les dossiers tests, alors c'est lui qui les porte
  const tests = [...projets].filter(([i]) => !DIRECTS.includes((PACKS[i] || {}).cle) || !i);
  if (tests.length) {
    const at = projet(PACKS.findIndex(p => p.cle === 'atelier'));
    for (const [, p] of tests) at.enf.push(Object.assign(p, { par: at }));
  }
  for (const p of sujets) prolonger(p, vues);
  nourrir(sujets, projets);
  for (const p of [...projets.values()]) sousChefs(p, projets, vues);
  for (const [k, g] of LUM.groupes) if (!vues.has(k)) oublierGrappe(k, g);
  ARB.projets = [...projets.values()].sort((a, b) => a.rang - b.rang);
  ARB.N = [];
  const descendre = p => {
    ARB.N.push(p);
    p.enf.sort((a, b) => (a.rang || 0) - (b.rang || 0) || ordreNoms(a, b));
    p.enf.forEach(descendre);
  };
  ARB.projets.filter(p => !p.par).forEach(descendre);
  montrer();
  // sa place se calcule avant la prochaine image
  ARB.t = 0;
  // une branche par bulle, vers son étage du dessus
  LUM.fils = ARB.N.map(p => Object.assign((p.fil = p.fil || { l: 0, base: 0, gros: 1 }), { a: p.par || LUM.noyaux[0], b: p }));
}
// ceux que Synapse mène lui-même ; tous les autres, les tests d'aujourd'hui et de demain, tiennent à l'Atelier
const DIRECTS = ['atelier', 'synapse'];
// un projet qui grandit (30/12, « s'il a besoin de sous-chefs… c'est ton job de les penser ») : au-delà de six sujets, ceux qui vivent dans le même vrai dossier
// du dépôt se rangent derrière un sous-chef, qui porte le nom de ce dossier. Rien n'est regroupé sans raison : deux sujets au moins, et pas tous dans le même
const NOMS_CHEFS = { centre: 'Centre', synapse: 'Synapse', 'jeux/mars': 'Mars', 'jeux/horloge': 'Horloge', 'jeux/dt': 'Dernier Toit', 'jeux/ile': 'Île des Cinq', 'dessin/hennebont': 'Hennebont', livraison: 'Livraison', 'ef-test': 'Boutique', sites: 'Sites', 'dessin/modeles': 'Modèles', dessin: 'Atelier 3D', atelier: 'Lobby' };
function sousChefs(p, projets, vues) {
  const S = p.enf.filter(q => q.niv === 1),
    T = new Map();
  if (S.length < 7) return;
  for (const q of S) {
    const d = racineDe(q);
    if (d) T.set(d, [...(T.get(d) || []), q]);
  }
  for (const [d, L] of T) {
    if (L.length < 2 || L.length === S.length) continue;
    const k = 'c:' + p.rang + d,
      c = grappeSeule(k, NOMS_CHEFS[d] || d.split('/').pop(), p.c, { niv: 0, sc: true, rang: p.rang, par: p, enf: L });
    vues.add(k);
    projets.set(k, c);
    for (const q of L) q.par = c;
    c.sang = { gros: 0.8 + Math.min(1, L.length * 0.12), vite: Math.max(0.35, ...L.map(q => (q.sang ? q.sang.vite : 0.35))) };
    p.enf = p.enf.filter(q => !L.includes(q)).concat(c);
  }
}
// quelles branches se voient (30/12, « quand il y en a pas d'active, il y a rien… on peut choisir d'en activer d'autres ») : celles qui travaillent ou attendent une
// réponse (la règle de « En direct », avec son petit délai), celles qu'il a choisi de garder (le bouton « Branches »), et celle qu'il est en train de regarder
const BRANCHES = { cle: 'centre.branches', L: null, el: null, ouvert: false };
function gardees() {
  if (!BRANCHES.L)
    try {
      BRANCHES.L = JSON.parse(localStorage.getItem(BRANCHES.cle)) || [];
    } catch (e) {
      BRANCHES.L = [];
    }
  return BRANCHES.L;
}
const vivante = p => (p.g.s && p.niv === 1 && enDirect(p.g.s)) || p.enf.some(vivante);
function montrer() {
  const vu = p => {
    // l'Atelier se montre dès qu'il porte quelqu'un : le chemin depuis Synapse reste entier
    const la = p.niv === 0 && !p.sc ? gardees().includes(p.cle) || p.enf.some(q => (q.niv === 1 && vivante(q)) || (q.sc && vivante(q))) || ARB.chemin.includes(p.cle) : p.par.la;
    p.la = p.enf.filter(q => q.niv === 0 && !q.sc).map(vu).some(Boolean) || la;
    const noter = q => ((q.la = p.la), q.enf.forEach(x => (x.niv > 0 || x.sc) && noter(x)));
    // un chef venu seulement pour en porter un autre garde ses propres sujets pour lui
    p.enf.forEach(q => (q.niv > 0 || q.sc) && noter(q));
    p.porte = !la;
    if (!la) for (const q of p.enf) if (q.niv > 0 || q.sc) (q.la = false), cacher(q);
    return p.la;
  };
  ARB.projets.filter(p => !p.par).forEach(vu);
  majBranches();
}
const cacher = p => ((p.la = false), p.enf.forEach(cacher));
// un bouton discret, au pouce ; il ouvre la liste des branches : allumée = elle reste affichée. Celle qui travaille s'affiche seule, et le dit
function majBranches() {
  const B = BRANCHES;
  if (!B.el) {
    B.el = $('#dicmur').appendChild(cree('div'));
    B.el.id = 'branches';
    B.liste = B.el.appendChild(cree('div'));
    B.liste.setAttribute('role', 'group');
    B.liste.setAttribute('aria-label', 'Branches affichées');
    B.b = B.el.appendChild(btnAcc('', () => ouvrirBranches(!B.ouvert), cree('i'), cree('span', '', 'Branches')));
    B.b.setAttribute('aria-expanded', 'false');
    document.addEventListener('pointerdown', e => B.ouvert && !B.el.contains(e.target) && ouvrirBranches(false), true);
  }
  const P = ARB.projets.filter(p => !p.sc),
    sig = P.map(p => p.cle + p.nom + gardees().includes(p.cle) + vivante(p)).join();
  B.el.hidden = !P.length;
  if (sig === B.sig) return;
  B.sig = sig;
  B.liste.replaceChildren(
    ...P.map(p => {
      const garde = gardees().includes(p.cle),
        vit = p.enf.some(q => (q.niv === 1 || q.sc) && vivante(q)),
        b = btnAcc('', () => garderBranche(p.cle), cree('i'), cree('span', '', p.nom), cree('small', '', vit ? 'travaille' : garde ? 'affichée' : 'cachée'));
      b.style.setProperty('--c', 'rgb(' + p.c.map(v => Math.round(v * 255)) + ')');
      b.setAttribute('aria-pressed', garde);
      b.toggleAttribute('data-vit', vit);
      return b;
    })
  );
}
function ouvrirBranches(oui) {
  BRANCHES.ouvert = oui;
  BRANCHES.el.classList.toggle('ouvert', oui);
  BRANCHES.b.setAttribute('aria-expanded', oui);
}
function garderBranche(cle) {
  const L = gardees(),
    i = L.indexOf(cle);
  if (i < 0) L.push(cle);
  else L.splice(i, 1);
  try {
    localStorage.setItem(BRANCHES.cle, JSON.stringify(L));
  } catch (e) {}
  // cachée pendant qu'on la regarde : on revient à la vue d'ensemble
  if (i >= 0 && ARB.chemin.includes(cle)) ARB.chemin = [];
  SPH.energie = 1;
  montrer();
  ARB.t = 0;
  if (!CC.pack && ARB.zone) ranger();
}
// ce que porte chaque vaisseau (29/12, « plus ou moins gros, plus ou moins rapides… si c'est bientôt fini ou pas »). Tout est vrai :
// gros : le temps de travail passé (tempsChantier) ; vite : ce qui tourne file, ce qui dort coule à peine ; avance : seulement si le chantier l'a dit (`--avance 60`)
function nourrir(sujets, projets) {
  for (const p of sujets) {
    const f = p.g.s ? champChantier(p.g.s, 'fiche') : null,
      age = f ? Date.now() - Date.parse(f.heure) : 1e12,
      cours = f && !FINIS.includes(f.etat) && !ficheVieille(f),
      sec = f ? travailDe(f) : 0;
    p.gros = 0.72 + Math.min(1.25, Math.log2(1 + sec / 1500) * 0.34);
    p.sang = { gros: p.gros, vite: p.g.actif ? 2.6 : age < 36e5 ? 1.3 : age < 864e5 ? 0.7 : 0.35, avance: cours && f.avance > 0 ? Math.min(1, f.avance / 100) : undefined };
    for (const q of p.enf) q.sang = { gros: q.enf.length ? 1.1 : 0.9, vite: p.sang.vite };
  }
  // l'Atelier en dernier : le sien porte aussi tout ce qui va aux tests
  for (const p of [...projets.values()].sort((a, b) => !!b.par - !!a.par)) p.sang = { gros: 0.8 + Math.min(1, p.enf.reduce((n, q) => n + (q.niv ? (q.gros || 0.72) - 0.72 : ((q.sang || SANG).gros - 0.8) / 2), 0) * 0.45), vite: Math.max(0.35, ...p.enf.map(q => (q.sang ? q.sang.vite : 0.35))) };
}
// les étages ouverts, du projet à la bulle au milieu ; un étage disparu referme jusqu'au précédent
function cheminArbre() {
  const C = [];
  let L = ARB.projets.filter(p => !p.par);
  for (const k of ARB.chemin) {
    const p = L.find(p => p.cle === k);
    if (!p || !(p.enf.length || p.plein)) break;
    C.push(p);
    L = p.enf;
  }
  ARB.chemin.length = C.length;
  return C;
}
// la taille d'une bulle : celle de ce qu'elle représente (30/12, « en fonction de réellement la taille des dossiers »), en octets, lue dans le dépôt par
// fabriquer.py (poids.json). L'échelle est douce : dix fois plus gros se voit bien, et le plus petit reste facile à toucher
function octets(p) {
  const T = DEPOT.T;
  if (!T) return 0;
  if (p.fich) return T.get(p.fich) || 0;
  if (p.chem) return T.get(p.chem + '/') || 0;
  const c = String(p.cle);
  if (c.startsWith('D:')) return T.get(c.slice(2) + '/') || 0;
  // un paquet de fichiers : leur somme
  if (c.startsWith('q:')) return p.enf.reduce((n, q) => n + octets(q), 0) || 4e4;
  if (p.niv === 1) return T.get(racineDe(p) + '/') || 0;
  // un fichier vu en direct : par son nom, s'il n'existe qu'une fois
  const d = p.nom && VUE.dossiers.get(p.nom);
  return d === undefined ? 0 : T.get((d === '.' ? '' : d + '/') + p.nom) || 0;
}
function tailleBulle(p) {
  const o = octets(p),
    k = o ? Math.pow(nette((Math.log10(o) - 2.4) / 4.9, 0, 1), 1.25) : 0,
    dossier = p.enf.length || p.plein || p.dos;
  if (p.niv === 1) return o ? 15 + 21 * k : 15 + Math.min(9, (p.gros || 1) * 4);
  if (p.mem || p.dir) return 12;
  return dossier ? 10.5 + 15 * k : 8 + 11 * k;
}
const nette = (v, a, b) => Math.max(a, Math.min(b, v));
// où pousse chaque bulle (29/12, « trop ordonné… il va être immense », puis « trop brouillon, les couleurs se mélangent ») : un monde sans bord autour de Synapse,
// en points de l'écran quand VUE.z vaut 1. Chaque projet a SON quartier, une part du cercle où lui seul pousse : ses branches n'en sortent jamais. Dedans, chaque
// sujet a son îlot, posé librement (le hasard vient de son nom : il repousse toujours pareil). Ouvrir un étage ne range rien : la vue vole jusqu'à lui (viser).
function pousser(debout) {
  const P = ARB.projets,
    // le hasard d'une bulle, toujours le même
    h = p => (p.hz = p.hz || auHasard(grainDe(p.cle || p.nom || '') + 17)()),
    h2 = p => (p.hy = p.hy || auHasard(grainDe((p.cle || p.nom || '') + '·') + 5)()),
    // un îlot : le sujet et tout ce qu'il porte, tourné vers la droite, puis le rond qui l'entoure
    ilot = s => {
      const L = [],
        met = (p, x, y, an, par) => {
          Object.assign(p, { d: p.sc ? 36 : tailleBulle(p), marge: p.sc ? 34 : p.niv === 1 ? 24 : 12 });
          const o = { p, x, y, par };
          L.push(o);
          const E = p.enf,
            n = E.length,
            // beaucoup de fichiers : une couronne qui s'élargit en tournant, comme un tournesol
            foule = n > 9,
            ouvre = par ? Math.min(2.4, 0.8 * (n - 1)) : Math.min(3.9, 0.85 * (n - 1));
          E.forEach((q, i) => {
            const a = foule ? an + i * 2.39996 : an + (n > 1 ? (i / (n - 1) - 0.5) * ouvre : 0) + (h(q) - 0.5) * (n > 1 ? Math.min(0.5, ouvre / n) : 0.5),
              r = foule ? 34 + 15.5 * Math.sqrt(i + 1) : Math.max(q.niv === 1 ? 70 : par ? 28 : 34, n > 3 ? (n * 23) / ouvre : 0, p.sc ? 96 : 0) + h2(q) * (par ? 16 : 24) + Math.max(0, p.d - 20) * 0.5;
            met(q, x + Math.cos(a) * r, y + Math.sin(a) * r, a, o);
          });
        };
      met(s, 0, 0, 0, null);
      for (let t = 0; t < 40; t++)
        for (let i = 0; i < L.length; i++)
          for (let j = i + 1; j < L.length; j++) {
            const a = L[i],
              b = L[j],
              m = (a.p.d + b.p.d + a.p.marge + b.p.marge) / 2,
              dx = b.x - a.x,
              dy = b.y - a.y,
              l = Math.hypot(dx, dy) || 0.01;
            if (l >= m) continue;
            const f = ((m - l) / l) * (i ? 0.5 : 1);
            if (i) (a.x -= dx * f), (a.y -= dy * f);
            (b.x += dx * f), (b.y += dy * f);
          }
      const X = L.map(o => o.x),
        Y = L.map(o => o.y),
        cx = (Math.min(...X) + Math.max(...X)) / 2,
        cy = (Math.min(...Y) + Math.max(...Y)) / 2;
      return { s, L, cx, cy, R: Math.max(...L.map(o => Math.hypot(o.x - cx, o.y - cy) + o.p.d / 2)) + 5 };
    },
    // chaque chef et ses îlots (un sous-chef et ses sujets n'en font qu'un)
    quartier = p => ({ p, I: p.enf.filter(q => (q.niv > 0 || q.sc) && q.la).map(ilot) }),
    poids = q => 130 + q.I.reduce((n, o) => n + Math.min(80, o.R), 0),
    vus = P.filter(p => p.la && !p.sc),
    racines = vus.filter(p => !p.par),
    at = racines.find(p => vus.some(q => q.par === p)),
    bas = debout ? Math.PI / 2 : 0;
  let bout = 170;
  // un quartier : un chef à r du centre (cx, cy), et ses îlots au-delà, dans une ouverture où personne d'autre ne pousse
  const planter1 = ({ p, I }, cx, cy, b, libre, r) => {
    if (p) Object.assign(p, { mx: cx + Math.cos(b) * r, my: cy + Math.sin(b) * r, d: p.enf.some(q => q.niv === 0 && !q.sc) ? 54 : 46, marge: 34 });
    const x0 = p ? p.mx : cx,
      y0 = p ? p.my : cy,
      // chaque îlot se pose au plus près de son chef, dans son quartier, sans toucher un autre îlot ni barrer le chemin de personne
      mis = [],
      seg = (x, y, X, Y) => {
        // à quelle distance passe la branche qui va du chef à (X, Y)
        const dx = X - x0,
          dy = Y - y0,
          k = nette(((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1), 0, 1);
        return Math.hypot(x - x0 - dx * k, y - y0 - dy * k);
      };
    for (const o of I) {
      let x = 0,
        y = 0,
        mieux = 1e9;
      for (let d = r + 30 + o.R * 0.8; d < mieux && d < 9000; d += 9) {
        const demi = Math.asin(Math.min(1, o.R / d)),
          bord = libre / 2 - demi;
        if (bord < 0) continue;
        // les angles possibles, en commençant à un endroit bien à lui
        for (let t = 0; t < 15; t++) {
          const an = b + (((h(o.s) + t / 15) % 1) * 2 - 1) * bord,
            X = cx + Math.cos(an) * d,
            Y = cy + Math.sin(an) * d;
          if (Math.hypot(X - x0, Y - y0) < o.R + 54 || mis.some(q => Math.hypot(q.x - X, q.y - Y) < q.R + o.R)) continue;
          // passer à travers un îlot coûte un détour : il préfère aller un peu plus loin
          const cout = d + mis.reduce((n, q) => n + (seg(q.x, q.y, X, Y) < q.R * 0.7 ? 170 : 0) + (seg(X, Y, q.x, q.y) < o.R * 0.7 ? 170 : 0), 0);
          if (cout < mieux) (mieux = cout), (x = X), (y = Y);
        }
      }
      mis.push({ x, y, R: o.R });
      const tour = Math.atan2(y - y0, x - x0) + (h2(o.s) - 0.5) * 0.6,
        C = Math.cos(tour),
        S = Math.sin(tour);
      for (const q of o.L) {
        const X = q.x - o.cx,
          Y = q.y - o.cy;
        Object.assign(q.p, { mx: x + X * C - Y * S, my: y + X * S + Y * C });
      }
      bout = Math.max(bout, Math.hypot(x, y) + o.R);
    }
  };
  // plusieurs quartiers autour d'un même centre se partagent une ouverture, selon ce qu'ils portent
  const partager = (Q, cx, cy, milieu, ouvre, A, B) => {
    const W = Q.map(poids),
      tot = W.reduce((a, b) => a + b, 0) || 1,
      // plus de projets : les chefs s'écartent, pour que deux voisins ne se touchent pas
      large = Math.max(1, 84 / A / Math.max(0.1, (Math.min(...W) / tot) * ouvre));
    let a = milieu - ouvre / 2;
    Q.forEach((q, i) => {
      const part = (W[i] / tot) * ouvre,
        libre = Math.min(2.7, part - Math.min(0.16, part * 0.14)),
        b = a + part / 2 + (q.p ? (h(q.p) - 0.5) * (part - libre) * 0.6 : 0),
        r = (large * (q.p ? 0.94 + h2(q.p) * 0.16 : 0.75)) / Math.hypot(Math.cos(b) / A, Math.sin(b) / B);
      a += part;
      planter1(q, cx, cy, b, libre, r);
    });
  };
  // l'Atelier d'un côté de Synapse, et derrière lui, en éventail, ses propres sujets et chacun des tests ; de l'autre côté, ceux qui tiennent à Synapse seul.
  // Les deux éventails s'ouvrent dos à dos : ils ne se croisent jamais, même très loin
  const seuls = racines.filter(p => p !== at);
  if (at) {
    const haut = seuls.length ? 2.5 : 1.3,
      D = debout ? 128 : 122,
      ax = Math.cos(bas) * D + (debout ? 16 : 0),
      ay = Math.sin(bas) * D + (debout ? 0 : 10),
      Q = vus.filter(p => p.par === at).map(quartier),
      soi = quartier(at);
    Object.assign(at, { mx: ax, my: ay, d: 54, marge: 34 });
    // ses propres sujets au milieu de l'éventail
    if (soi.I.length) Q.splice(Math.ceil(Q.length / 2), 0, { p: null, I: soi.I });
    partager(Q, ax, ay, bas, 2 * Math.PI - haut, debout ? 116 : 118, debout ? 122 : 128);
    if (seuls.length) partager(seuls.map(quartier), 0, 0, bas + Math.PI + (seuls.length > 1 ? 0 : debout ? -0.3 : 0.2), haut - (seuls.length > 1 ? 0.1 : 0.7), debout ? 112 : 118, debout ? 112 : 88);
  } else if (seuls.length) partager(seuls.map(quartier), 0, 0, bas + Math.PI, 2 * Math.PI, debout ? 112 : 176, debout ? 136 : 88);
  // ce qui est caché rentre dans l'étage du dessus : c'est de là qu'il repoussera
  for (const p of ARB.N) if (!p.la) Object.assign(p, { mx: p.par ? p.par.mx || 0 : 0, my: p.par ? p.par.my || 0 : 0, d: p.d || 12, marge: 0 });
  ARB.bout = bout;
}
function ranger() {
  const W = innerWidth,
    H = innerHeight,
    debout = H > W,
    C = cheminArbre(),
    ouvert = C.length > 0;
  $('#dicmur').classList.toggle('ouvre', ouvert && !CC.pack);
  // la place libre : sous l'historique, au-dessus ou entre les panneaux
  const packs = $('#packs'),
    Z = { x0: 8, x1: W - 8, y0: (ouvert && !debout ? packs.offsetTop + packs.offsetHeight : SPH.haut || 160) + 6, y1: H - (debout ? 16 : 8) };
  if (!ouvert) {
    const P = [...$('#dicc').children].filter(e => !e.classList.contains('libre'));
    if (debout) for (const e of P) Z.y1 = Math.min(Z.y1, e.offsetTop - 6);
    else if (P.length) {
      const l = largeurLibre();
      (Z.x0 = (W - l) / 2 + 4), (Z.x1 = (W + l) / 2 - 4);
    }
    Z.y1 = Math.max(Z.y1, Z.y0 + 180);
    // Synapse reste où il est quand une branche s'ouvre : c'est la vue qui part
    ARB.maison = Z;
  } else if (!ARB.sx) (ARB.sx = W / 2), (ARB.sy = H / 2);
  ARB.zone = Z;
  const sig = debout + !!DEPOT.T + ARB.N.map(p => p.cle + p.enf.length + (p.la ? 1 : 0)).join();
  if (sig !== ARB.sig) {
    ARB.sig = sig;
    pousser(debout);
  }
  // l'écran d'accueil montre au moins tous les chefs, même le jour où ils seront vingt
  const M = ARB.maison || Z,
    // (Synapse et ses chefs, ensemble, au milieu de la place)
    chefs = [{ mx: 0, my: 0 }, ...ARB.projets.filter(p => p.la && !p.sc)],
    cote = (k, v) => Math[v](...chefs.map(p => p[k])),
    [cx0, cx1, cy0, cy1] = [cote('mx', 'min'), cote('mx', 'max'), cote('my', 'min'), cote('my', 'max')],
    tient = Math.min(1, (M.x1 - M.x0 - 74) / Math.max(1, cx1 - cx0), (M.y1 - M.y0 - 92) / Math.max(1, cy1 - cy0)),
    ici = C[C.length - 1];
  if (!ouvert) (ARB.sx = (M.x0 + M.x1) / 2 - ((cx0 + cx1) / 2) * tient), (ARB.sy = (M.y0 + M.y1) / 2 - ((cy0 + cy1) / 2) * tient - (chefs.length > 1 ? 6 : 0));
  ARB.ech = tient;
  for (const p of ARB.N) Object.assign(p, { X: ARB.sx + p.mx * tient, Y: ARB.sy + p.my * tient, et: p.la && p.niv === 0 ? 1 : 0, voir1: p.la ? 1 : 0 });
  if (ici) {
    // le chemin et ce qui part de l'étage ouvert se lisent ; le reste du monde s'efface un peu
    const dedans = new Set(C),
      noter = p => (dedans.add(p), p.enf.forEach(noter));
    noter(ici);
    for (const p of ARB.N) if (p.la && !dedans.has(p)) p.voir1 = p.niv ? 0.4 : 0.8;
    for (const p of C) p.et = 1;
    if (ici.enf.length < 15) for (const q of ici.enf) q.et = q.la ? 1 : 0;
    // de quoi voir toutes ses branches, le nom compris
    const L = [ici, ...ici.enf.filter(q => q.la)],
      x0 = Math.min(...L.map(p => p.X)),
      x1 = Math.max(...L.map(p => p.X)),
      y0 = Math.min(...L.map(p => p.Y)),
      y1 = Math.max(...L.map(p => p.Y)),
      z = nette(Math.min((Z.x1 - Z.x0 - 128) / Math.max(30, x1 - x0), (Z.y1 - Z.y0 - 92) / Math.max(30, y1 - y0)), 0.66, 3.4);
    ARB.vue = { z, x: (x0 + x1) / 2, y: (y0 + y1) / 2, ex: (Z.x0 + Z.x1) / 2, ey: (Z.y0 + Z.y1) / 2 };
  } else ARB.vue = null;
  // le bouton « Branches » : en bas à gauche de la place libre
  if (!BRANCHES.el) majBranches();
  BRANCHES.el.style.transform = `translate(${(M.x0 + 4).toFixed(0)}px,${(M.y1 - 40).toFixed(0)}px)`;
  BRANCHES.el.classList.toggle('loin', ouvert);
  ARB.bouton = [M.x0 + 4, M.y1 - 42, 116, 40];
  placerEtiquettes(Z);
}
// la suite du chemin (29/12, « il y a plus rien, il va plus nulle part ») : sous chaque sujet, son vrai dossier du dépôt (arbre.json, fabriqué avec la page),
// dossier par dossier, jusqu'aux fichiers, qui s'ouvrent ; et ce qui y a été fait (la mémoire). Seul l'étage ouvert montre tout.
const RACINES = [
  [/centre de controle|bulles/, 'centre'], [/synapse/, 'synapse'], [/mars/, 'jeux/mars'], [/horloge/, 'jeux/horloge'], [/dernier toit/, 'jeux/dt'], [/ile des cinq/, 'jeux/ile'],
  [/hennebont|ville/, 'dessin/hennebont'], [/livraison|livreur|cd test/, 'livraison'], [/ef test|boutique/, 'ef-test'], [/\bsites?\b/, 'sites'], [/dragon|phare|hall/, 'dessin/modeles'],
  [/atelier|bibliotheque|studio/, 'dessin'], [/\bile\b|lobby|jeu\b/, 'atelier']
];
const DEPOT = { D: null, T: null };
fetch('poids.json')
  .then(r => r.json())
  .then(D => {
    // chaque fichier, et la somme de chaque dossier (« dossier/ »)
    const T = new Map();
    for (const d in D)
      for (const f in D[d]) {
        T.set((d === '.' ? '' : d + '/') + f, D[d][f]);
        for (let x = d; ; x = x.includes('/') ? x.slice(0, x.lastIndexOf('/')) : '.') {
          T.set(x + '/', (T.get(x + '/') || 0) + D[d][f]);
          if (x === '.') break;
        }
      }
    DEPOT.T = T;
    ARB.t = 0;
  })
  .catch(() => {});
fetch('arbre.json')
  .then(r => r.json())
  .then(D => {
    // chaque dossier : ses dossiers et ses fichiers
    const T = (DEPOT.D = new Map()),
      ou = d => {
        if (!T.has(d)) {
          T.set(d, { d: [], f: [] });
          const i = d.lastIndexOf('/');
          if (d !== '.') ou(i < 0 ? '.' : d.slice(0, i)).d.push(d);
        }
        return T.get(d);
      };
    for (const d in D) ou(d).f.push(...D[d]);
    ARB.t = 0;
  })
  .catch(() => {});
function racineDe(p) {
  const t = simple([p.nom, p.g.titre, p.mem && p.mem.titre].filter(Boolean).join(' ')).normalize('NFD').replace(/[\u0300-\u036f]/g, ''),
    r = RACINES.find(([q]) => q.test(t));
  return r && DEPOT.D && DEPOT.D.has(r[1]) ? r[1] : null;
}
function prolonger(p, vues) {
  const ouverts = new Set(ARB.chemin),
    vifs = new Set(p.enf.map(q => (q.dos ? String(q.cle).slice(2) : ''))),
    naitre = (par, cle, nom, o) => {
      const neuf = !LUM.groupes.has(cle),
        q = grappeSeule(cle, nom, par.c, { niv: Math.min(3, par.niv + 1), par, enf: [], pr: p.pr, rang: 1, mem: null, plein: false, ...o });
      // elle naît de sa branche
      if (neuf) Object.assign(q, { x: par.x + (par.g.but ? par.g.but[0] : 0), y: par.y, z: par.z });
      vues.add(cle);
      par.enf.push(q);
      return q;
    },
    dossier = (par, d, max) => {
      const T = DEPOT.D.get(d);
      if (!T) return;
      const la = new Set(par.enf.map(q => q.nom)),
        S = T.d.filter(x => !vifs.has(x)),
        F = T.f.filter(f => !la.has(f));
      for (const x of S.slice(0, max)) {
        const q = naitre(par, 'd:' + p.cle + x, x.split('/').pop() + '/', { dos: true, chem: x, plein: true });
        if (ouverts.has(q.cle)) dossier(q, x, 99);
      }
      const reste = max - S.length;
      if (reste <= 0) return;
      // plus de trente fichiers : par paquets, dans l'ordre
      if (F.length > 30 && max > 20) {
        for (let i = 0; i < F.length; i += 24) {
          const lot = F.slice(i, i + 24),
            q = naitre(par, 'q:' + p.cle + d + i, lot[0].slice(0, 12) + ' … ' + lot[lot.length - 1].slice(0, 12), { dos: true, plein: true });
          if (ouverts.has(q.cle)) for (const f of lot) naitre(q, 'f:' + p.cle + d + '/' + f, f, { fich: (d === '.' ? '' : d + '/') + f, rang: 3 });
        }
      } else for (const f of F.slice(0, reste)) naitre(par, 'f:' + p.cle + d + '/' + f, f, { fich: (d === '.' ? '' : d + '/') + f, rang: 3 });
    },
    // fermé, un aperçu : assez pour voir que le chemin continue
    ouvert = ouverts.has(p.cle),
    racine = racineDe(p),
    m = p.mem || memoiresDe(p.g.titre)[0],
    faits = (MEM.faits || []).filter(x => simple(x.c) === simple(p.g.titre) || (m && simple(x.c) === simple(nomChantier(m))));
  p.plein = !!(racine || faits.length);
  // une fiche sans chantier : la lire reste une branche parmi les autres
  if (p.mem && p.plein) naitre(p, 'l:' + p.cle, 'Sa fiche', { mem: p.mem, rang: 0 });
  if (racine) dossier(p, racine, ouvert ? 99 : Math.max(0, 5 - p.enf.length));
  if (faits.length) {
    const q = naitre(p, 'h:' + p.cle, 'Ce qui est fait', { dos: true, plein: true, rang: 0 });
    if (ouverts.has(q.cle)) faits.slice(0, 14).forEach(x => naitre(q, 'h:' + p.cle + x.h + x.t, x.t, { mem: m || null, fait: x, rang: Date.now() - Date.parse(x.h) }));
  }
  // un dossier vu en direct contient aussi ses autres fichiers
  for (const q of p.enf) {
    const d = q.dos && String(q.cle).startsWith('D:') ? q.cle.slice(2) : '';
    if (!d || !DEPOT.D || !DEPOT.D.has(d)) continue;
    q.plein = true;
    if (ouverts.has(q.cle)) dossier(q, d, 99);
  }
}
// chaque nom d'un étage ouvert a son côté, choisi une fois : dessous, dessus, à droite ou à gauche, là où il ne couvre rien
function placerEtiquettes(Z) {
  const m = $('#dicmur'),
    vue = ARB.vue || { z: 1, x: ARB.sx, y: ARB.sy, ex: ARB.sx, ey: ARB.sy },
    // là où elles seront, la vue arrivée
    // (près de Synapse, elles s'écartent de son vide : ecarter, 6-bonhomme.js)
    vide = ((BON.vide || 0) / (LUM.dpr || 1)) * Math.pow(vue.z / VUE.z, 0.55),
    ou = p => {
      const x = vue.ex + (p.X - vue.x) * vue.z,
        y = vue.ey + (p.Y - vue.y) * vue.z,
        cx = vue.ex + (ARB.sx - vue.x) * vue.z,
        cy = vue.ey + (ARB.sy - vue.y) * vue.z,
        m = vide + ((p.d || 0) * Math.pow(vue.z, 0.55)) / 2,
        d = Math.hypot(x - cx, y - cy);
      if (!p.d || d >= m * 2.3 || d < 0.01) return [x, y];
      const k = (m + d * (1 - 1 / 2.3)) / d;
      return [cx + (x - cx) * k, cy + (y - cy) * k];
    },
    [sx, sy] = ou({ X: ARB.sx, Y: ARB.sy }),
    gr = Math.pow(vue.z, 0.55),
    pris = [[sx - 36, sy - 44, 72, 92], ...(ARB.chemin.length ? [] : [ARB.bouton])],
    V = ARB.N.filter(p => p.la && (([x, y]) => x > -40 && x < innerWidth + 40 && y > -40 && y < innerHeight + 40)(ou(p)));
  for (const p of V) {
    // les bulles flottent : on leur garde une marge ; un chef est plus haut que large
    const l = p.d * gr * (p.niv ? 0.5 : 0.36) + (p.niv ? 4 : 0),
      h = (p.d * gr) / 2 + (p.niv ? 4 : 0),
      [x, y] = ou(p);
    pris.push([x - l, y - h, l * 2, h * 2, p]);
  }
  for (const p of ARB.N) {
    if (!p.et) continue;
    if (!p.el) {
      p.el = m.appendChild(cree('span', 'bulnom arb'));
      p.el.append(cree('b', '', ''));
    }
    const etage = (p.niv === 0 ? 'projet' : '') + (p.mem && p.niv > 1 ? ' memoire' : ''),
      sig = p.nom + etage;
    if (p.sig !== sig) {
      p.sig = sig;
      p.el.className = 'bulnom arb ' + etage;
      // un long chemin : la fin suffit, le début est l'étage du dessus
      p.el.firstChild.textContent = p.dos && p.nom.length > 18 ? p.nom.split('/').slice(-2).join('/') : p.nom;
      p.l = 0;
    }
    if (!p.l) (p.l = p.el.offsetWidth), (p.h = p.el.offsetHeight);
    const { l, h } = p,
      r = (p.d * gr) / 2 + 4,
      [PX, PY] = ou(p),
      choix = [[-l / 2, r], [-l / 2, -r - h], [r, -h / 2], [-r - l, -h / 2], [r * 0.6, r * 0.7], [-r * 0.6 - l, r * 0.7], [r * 0.6, -r * 0.7 - h], [-r * 0.6 - l, -r * 0.7 - h], [-l * 0.25, r], [-l * 0.75, r]].map(([x, y], i) => {
        const X = nette(PX + x, Z.x0 - 4, Z.x1 + 4 - l),
          Y = nette(PY + y, Z.y0 - 4, Z.y1 + 6 - h),
          // couvrir un nom est pire que couvrir une petite feuille
          cout = pris.reduce((s, [a, b, c, d, q]) => s + (q === p ? 0.6 : 1) * Math.max(0, Math.min(X + l, a + c) - Math.max(X, a)) * Math.max(0, Math.min(Y + h, b + d) - Math.max(Y, b)) * (q ? (q.enf.length || q.et ? 4 : 1) : 6), 0) + (Math.abs(X - PX - x) + Math.abs(Y - PY - y)) * 4 + i * 3;
        return [cout, X, Y];
      }).sort((a, b) => a[0] - b[0])[0];
    // hors de l'écran, son nom reste sous elle : il n'attend pas au bord
    const loin = PX < Z.x0 || PX > Z.x1 || PY < Z.y0 || PY > Z.y1;
    p.ex = loin ? -l / 2 : choix[1] - PX;
    p.ey = loin ? r : choix[2] - PY;
    p.gr = gr;
    if (!loin) pris.push([choix[1], choix[2], l, h]);
  }
}
// à chaque image : la place voulue passe des points de l'écran à la boule du cerveau (dessinerLumiere y amène les bulles)
function suivreArbre(dt, rx, ry, R, dpr) {
  if (!ARB.zone || performance.now() - ARB.t > 400 || ARB.W !== innerWidth + 'x' + innerHeight) {
    ARB.t = performance.now();
    ARB.W = innerWidth + 'x' + innerHeight;
    if (!CC.pack) ranger();
  }
  if (!ARB.zone) return;
  const k = 1 - Math.exp(-dt * 4.5),
    T = R * 0.105;
  if (!ARB.x) (ARB.x = ARB.sx), (ARB.y = ARB.sy);
  ARB.x += (ARB.sx - ARB.x) * k;
  ARB.y += (ARB.sy - ARB.y) * k;
  for (const p of ARB.N) {
    p.dx = ((p.X - ARB.x) * dpr) / rx;
    p.dy = (-(p.Y - ARB.y) * dpr) / ry;
    p.dz = p.niv ? Math.sin(p.ph) * 0.16 : 0;
    p.t += ((p.d * dpr) / T - p.t) * k;
    p.voir = (p.voir || 0) + (p.voir1 - (p.voir || 0)) * k;
    const f = p.fil;
    f.base += ([0.75, 0.55, 0.42, 0.36][p.niv] - f.base) * k;
    f.gros = [2, 1.5, 1.2, 1][p.niv];
  }
}
// une branche ouverte : les bulles flottent, leurs noms se rapprochent ; ceux qui vont se toucher s'écartent doucement (30/12). Q : [qui, x, y, l, h] ; l'écart est dans qui.ox, qui.oy
function desserrer(Q) {
  const t = performance.now(),
    k = 1 - Math.exp(-Math.min(0.1, Math.max(0, t - (ARB.tNoms || t)) / 1000) * 14),
    J = 5,
    P = Q.map(([, x, y, l, h]) => [x, y, l, h]);
  ARB.tNoms = t;
  for (let n = 0, bouge = ARB.chemin.length > 0; bouge && n < 8; n++) {
    bouge = false;
    for (let i = 0; i < P.length; i++)
      for (let j = i + 1; j < P.length; j++) {
        const [a, b] = [P[i], P[j]],
          mx = Math.min(a[0] + a[2], b[0] + b[2]) - Math.max(a[0], b[0]) + J,
          my = Math.min(a[1] + a[3], b[1] + b[3]) - Math.max(a[1], b[1]) + J;
        if (mx < 0.1 || my < 0.1) continue;
        bouge = true;
        // par le chemin le plus court, chacun la moitié
        const v = my <= mx ? 1 : 0,
          e = ((v ? my : mx) / 2) * (a[v] + a[v + 2] / 2 <= b[v] + b[v + 2] / 2 ? 1 : -1);
        a[v] -= e;
        b[v] += e;
      }
  }
  Q.forEach(([q, x, y], i) => {
    // un nom qui naît se pose tout de suite à sa place
    const f = q.ox === undefined ? 1 : k;
    q.ox = (q.ox || 0) + (P[i][0] - x - (q.ox || 0)) * f;
    q.oy = (q.oy || 0) + (P[i][1] - y - (q.oy || 0)) * f;
  });
}
// les noms suivent leur bulle
function poserArbre(c, dpr) {
  const T = LUM.rayon * 0.105,
    z = VUE.z,
    // de loin, les noms rapetissent, puis seuls les chefs gardent le leur
    ech = z < 1 ? Math.max(0.55, Math.pow(z, 0.6)) : 1,
    pris = [],
    Q = [];
  for (const p of ARB.N) {
    if (!p.el) continue;
    // de près, la bulle grossit : le nom s'écarte d'autant
    const g = Math.max(0, (T * p.t * 0.51) / dpr - (p.d * (p.gr || 1)) / 2),
      X = p.px / dpr,
      Y = (c.height - p.py) / dpr,
      dedans = X > 0 && X < innerWidth && Y > 0 && Y < innerHeight,
      l = p.l * ech,
      h = p.h * ech,
      x0 = X + p.ex * ech + (p.ex + p.l < 0 ? -g : p.ex > 0 ? g : 0),
      y = Y + p.ey * ech + (p.ey + p.h < 0 ? -g : p.ey > 0 ? g : 0),
      x = z > 1.05 || !dedans ? x0 : nette(x0, 2, innerWidth - l - 2),
      vu = !!p.et && !CC.pack && LUM.intro > 0.7 && p.voir > 0.35 && z > (p.niv ? 0.6 : 0.16) && !(ARB.chemin.length && p.voir1 < 1 && (x < 2 || y < 2 || x + l > innerWidth - 2 || y + h > innerHeight - 2)) && !(z < 0.7 && pris.some(q => x < q[0] + q[2] && q[0] < x + l && y < q[1] + q[3] && q[1] < y + h));
    if (vu !== p.elVu) p.el.classList.toggle('vu', (p.elVu = vu)), (p.ox = undefined);
    if (!vu) continue;
    pris.push([x, y, l, h]);
    Q.push([p, x, y, l, h]);
  }
  for (const e of VUE.noms) if (e._p) Q.push([e, ...placeNom(e._p, e._l, c.height, dpr), e._l, 21]);
  desserrer(Q);
  for (const [p, x, y] of Q) {
    if (!p.el) continue;
    p.bx0 = x + p.ox;
    p.by0 = y + p.oy;
    p.el.style.transform = `translate(${p.bx0.toFixed(1)}px,${p.by0.toFixed(1)}px)` + (ech < 1 ? ` scale(${ech.toFixed(3)})` : '');
  }
}
// ---------------------------------------------------------------- le doigt
// la vue vole jusqu'à l'étage ouvert (6-vue.js), ou rentre
function viser() {
  ARB.t = 0;
  SPH.energie = 1;
  majGrappes();
  // où voler se sait tout de suite
  if (!CC.pack && ARB.zone) ranger();
  recentrer();
  VUE.cible = ARB.chemin.length > 0;
}
const refermerArbre = () => ARB.chemin.length > 0 && ((ARB.chemin = []), viser(), true),
  // toucher le vide : on remonte d'un étage
  remonterArbre = () => ARB.chemin.length > 0 && (ARB.chemin.pop(), viser(), true);
// ouvert, un sujet plus ancien va chercher ses fichiers. Sans page (une création 3D), il faudrait relire toutes ses pièces : ce sera à l'ouverture de son direct
function lireSujet(p) {
  const q = p.niv === 0 && p.enf.length === 1 ? p.enf[0] : p,
    s = q.g.s;
  if (s && CC.tous.has(s) && champChantier(s, 'fiche').page && !champChantier(s, 'G').length) lireLots(s).catch(() => {});
}
function toucherBulle(p) {
  ouvrirBranches(false);
  const C = cheminArbre(),
    s = p.g.s;
  SPH.energie = 1;
  if ((p.enf.length || p.plein) && p !== C[C.length - 1]) {
    const L = [];
    for (let q = p; q; q = q.par) L.unshift(q.cle);
    // un projet qui n'a qu'un sujet s'ouvre tout de suite dessus
    if (p.niv === 0 && p.enf.length === 1 && (p.enf[0].enf.length || p.enf[0].plein)) L.push(p.enf[0].cle);
    ARB.chemin = L;
    lireSujet(p);
    return void viser();
  }
  // l'étage ouvert, touché encore : un projet se referme, un sujet montre sa fiche ou son direct
  if (p.niv === 0) return void refermerArbre();
  // un fichier du dépôt : son vrai contenu ; un dossier ouvert, touché encore : on remonte
  if (p.fich) return ouvrirFeuille({ f: p.fich });
  if (p.plein && p.niv > 1) return void remonterArbre();
  const m = p.mem || (p.niv === 1 && memoiresDe(p.g.titre)[0]);
  if (m) return ouvrirFeuille({ m });
  if (!s || !CC.tous.has(s)) return;
  if (ouvrirDemande(s)) return;
  allerChantier(s);
  // un fichier, une étape : le direct s'ouvre là où il a été écrit
  if (p.k && CC.seul === s && p.k < CH.G.length) {
    CH.k = p.k;
    CH.mode = 'pause';
    montrerChantier(p.k, true);
    majChantier();
  }
}
