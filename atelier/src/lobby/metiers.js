// [lobby/metiers.js] L'île vivante (déc. 2026, commande claude/prompt-ile-vivante.md, croquis portail-iv1 et portail-ma1) : les métiers des villageois, la Mairie qui les répartit, le Camp et ses troupes.
// LES HABITANTS arrivent avec l'île (on ne les achète pas) : 4 + l'évolution + le nombre de Maisons de l'île (celles des membres du crew comprises), 12 au plus (metHab).
// LES MÉTIERS (METIERS) : chacun est lié à un bâtiment, avec son outil et son geste (lobby/habitants.js) ; les postes = la moitié du niveau du bâtiment (arrondie au-dessus)
//   + 1 par niveau de la Mairie au-dessus du premier (metPostes). Un villageois sans poste est « libre » : il se promène, comme avant.
// LA RÉPARTITION est celle de l'île : chez soi, save.met = { r: { métier: nombre }, t: heure du dernier changement, p: 1 une fois la Mairie posée dans une île d'avant } ;
//   sur une île de crew, elle passe par le serveur du crew (iles/<code>/metiers = { t, mineur: 2, … }) et TOUT LE MONDE peut la changer (choix de Frédéric), pas seulement le chef et les adjoints.
//   Chez soi, la plus récente (t) gagne : un changement fait hors réseau part au retour du réseau. Une île sans répartition a celle de départ : un villageois par métier, le reste libre.
// LES EFFETS (barème, à équilibrer avec les prix) : mineur +20 % d'or à la récolte de la Mine ; porteur (de la Mine au Marchand) +10 % ; forgeron : l'affûtage de l'Arsenal prêt 25 % plus vite ;
//   marchande −5 % sur les prix du Marchand ; garde : rondes autour de l'île (décor). Ils comptent sur SON île (les récoltes sont les siennes), même en visite.
// LE CAMP (débloqué à l'évolution 2) : des troupes s'entraînent devant les mannequins, 2 + le niveau du Camp (campTroupes) : du décor pour l'instant, prêtes à compter pour le raid plus tard.
const METIERS = [
  { k: 'mineur', b: 'mine', un: 'mineur', des: 'mineurs', o: 'pioche', eff: n => 'récolte +' + 20 * n + ' %' },
  {
    k: 'forgeron',
    b: 'armes',
    un: 'forgeron',
    des: 'forgerons',
    o: 'marteau',
    eff: n => 'affûtage prêt ' + 25 * n + ' % plus vite'
  },
  {
    k: 'marchande',
    b: 'marchand',
    un: 'marchande',
    des: 'marchandes',
    o: 'balance',
    eff: n => 'prix −' + 5 * n + ' %'
  },
  {
    k: 'porteur',
    b: 'marchand',
    avec: 'mine',
    un: 'porteur',
    des: 'porteurs',
    o: 'sac',
    eff: n => 'récolte de la mine +' + 10 * n + ' %'
  },
  { k: 'garde', b: 'hall', un: 'garde', des: 'gardes', o: 'garde', eff: () => 'rondes autour de l’île' },
  // (ressources) les carriers : ils taillent le nuage de la Carrière (lobby/carrieres.js) ; en dernier : une répartition d'avant n'en a pas
  { k: 'carrier', b: 'carriere', un: 'carrier', des: 'carriers', o: 'pioche', eff: n => 'Marbrufle +' + 25 * n + ' %' }
];
const METK = METIERS.map(m => m.k),
  METHAB = 12,
  METB = { mine: 'Mine', armes: 'Arsenal', marchand: 'Marchand', hall: 'Hall des héros', carriere: 'Carrière' };
let metT = 0; // l'heure du dernier changement fait ici (l'écho du serveur qui suit est ignoré)
// ---- les nombres
const campTroupes = l => (l ? 2 + Math.max(1, Math.min(5, l)) : 0),
  metNiv = (vil, t) => {
    const B = vil.find(B => B.t === t && !B.o);
    return B ? lvOf(B) : 0;
  };
// les habitants de l'île où l'on est
function metHab(vil, evo) {
  const ici = !vil; // (le livre, lot 1) sur l'île où l'on est : l'humeur du village amène ou fait partir des habitants (lobby/vie-village.js)
  vil = vil || save.vil;
  evo = Math.max(1, Math.min(6, evo || save.evo || 1));
  return Math.max(1, Math.min(METHAB, 4 + evo + vil.filter(B => B.t === 'maison').length + (ici ? vieHabPlus() : 0)));
}
// les postes d'un métier sur une île (vil : ses bâtiments)
function metPostes(k, vil) {
  vil = vil || save.vil;
  // (ressources) les carriers : la moitié du niveau de CHAQUE Carrière de l'île (une de plus par évolution), plus ceux de la Mairie
  if (k === 'carrier') {
    const L = vil.filter(B => B.t === 'carriere' && !B.o);
    return L.length ? L.reduce((a, B) => a + Math.ceil(lvOf(B) / 2), 0) + Math.max(0, metNiv(vil, 'mairie') - 1) : 0;
  }
  const M = METIERS.find(m => m.k === k),
    l = M ? metNiv(vil, M.b) : 0;
  if (!l || (M.avec && !metNiv(vil, M.avec))) return 0;
  return Math.ceil(l / 2) + Math.max(0, metNiv(vil, 'mairie') - 1);
}
// une répartition lue prudemment (du serveur ou de la sauvegarde) : { métier: entier ≥ 0 } ; null si rien d'utilisable
function metLire(o) {
  if (!o || typeof o !== 'object' || Array.isArray(o)) return null;
  const r = {};
  let vu = false;
  for (const k of METK) {
    const v = Math.floor(+o[k]);
    if (Number.isFinite(v) && v >= 0) {
      r[k] = Math.min(METHAB, v);
      vu = true;
    }
  }
  return vu ? r : null;
}
// la répartition de départ : un villageois par métier (là où il y a un poste)
// (les carriers : aucun au départ, c'est à la Mairie de les engager ; ça ne bouge rien à une île d'avant)
const metDefaut = () => METK.reduce((o, k) => ((o[k] = k === 'carrier' ? 0 : 1), o), {});
// bornée aux postes et aux habitants de l'île (dans l'ordre des métiers)
function metBorne(r, vil, evo) {
  const R = {};
  let reste = metHab(vil, evo);
  for (const k of METK) {
    const v = Math.max(0, Math.min(r[k] || 0, metPostes(k, vil), reste));
    R[k] = v;
    reste -= v;
  }
  return R;
}
// ---- la répartition de l'île où l'on est (pour les villageois et la Mairie), et celle de son île (pour les effets)
function metBrute() {
  if (VISIT.on) return (CREW.on && CR.v && metLire(CR.v.metiers)) || metDefaut();
  return (save.met && metLire(save.met.r)) || metDefaut();
}
const metRep = () => metBorne(metBrute()),
  metLibres = R => metHab() - METK.reduce((a, k) => a + (R[k] || 0), 0);
// sur son île : combien travaillent à ce métier (les effets)
function metN(k) {
  const r = (save.met && metLire(save.met.r)) || metDefaut(),
    vil = myVil();
  return Math.max(0, Math.min(r[k] || 0, metPostes(k, vil)));
}
// les effets, lus par les règles des bâtiments (lobby/recoltes.js, lobby/evolution.js)
// (le livre, lot 1) l'humeur du village fait produire plus ou moins vite (vieProd : 1 hors de l'île d'essai) ; une marchande qui boude vend plus cher (viePrixK)
const metMine = () => (1 + 0.2 * metN('mineur') + 0.1 * metN('porteur')) * vieProd(),
  metForge = () => (1 + 0.25 * metN('forgeron')) * vieProd(),
  metPrix = () => Math.max(0.5, 1 - 0.05 * metN('marchande')) * viePrixK();
// ---- changer : + ou − sur un métier (la Mairie)
function metPeut() {
  return !VISIT.on || crewIci(); // (crew céleste) pas un invité
}
function metChanger(k, d) {
  if (!metPeut()) {
    toast('En visite : la Mairie se règle sur ton île ou sur celle de ton crew');
    toastT = 3;
    return false;
  }
  const R = metRep(),
    v = (R[k] || 0) + d;
  if (v < 0 || v > metPostes(k) || (d > 0 && metLibres(R) <= 0)) {
    SND.play('tick');
    return false;
  }
  R[k] = v;
  metT = performance.now();
  const t = Date.now(),
    nu = typeof NUAGE === 'object' && NUAGE && NUAGE.actif ? NUAGE : null;
  if (CREW.on) {
    // l'île du crew visitée : la répartition est la sienne, elle part au serveur (tout le monde peut la changer)
    if (CR.v) CR.v.metiers = Object.assign({ t }, R);
    if (nu) nu.ecrire('iles/' + CREW.code + '/metiers', Object.assign({ t }, R)).catch(() => {});
  } else {
    save.met = Object.assign({}, save.met, { r: R, t });
    persist();
    if (nu && save.monCrew) nu.ecrire('iles/' + save.monCrew + '/metiers', Object.assign({ t }, R)).catch(() => {});
  }
  SND.play('place');
  if (typeof batSync === 'function') batSync();
  return true;
}
// ---- le serveur du crew : chez soi, la répartition reçue (iles/<moncode>/metiers) remplace la sienne si elle est plus récente ; la sienne part si c'est elle la plus récente
function metRecuChez(v) {
  if (!v || typeof v !== 'object' || VISIT.on || performance.now() - metT < 2500) return;
  const c = v.metiers && typeof v.metiers === 'object' ? v.metiers : null,
    r = metLire(c),
    tc = c ? +c.t || 0 : 0,
    tl = (save.met && +save.met.t) || 0;
  if (r && tc > tl) {
    if (JSON.stringify(metBorne(r)) !== JSON.stringify(metRep())) {
      save.met = Object.assign({}, save.met, { r, t: tc });
      persist();
      if (typeof batSync === 'function') batSync();
    } else save.met = Object.assign({}, save.met, { t: tc });
  } else if (
    tl > tc &&
    save.met &&
    metLire(save.met.r) &&
    typeof NUAGE === 'object' &&
    NUAGE &&
    NUAGE.actif &&
    save.monCrew
  )
    NUAGE.ecrire('iles/' + save.monCrew + '/metiers', Object.assign({ t: tl }, metLire(save.met.r))).catch(() => {});
}
// ---- la Mairie dans une île d'avant : posée toute seule, une seule fois, sur une parcelle libre (comme le Sanctuaire) ; une île neuve l'a déjà par vilDemo.
// Le Camp aussi, une seule fois, dans une île d'avant qui a déjà l'évolution 2 (sinon il arrive avec l'évolution, au marteau, comme la Mine)
function metInstall() {
  if (VISIT.on) return;
  const m = save.met && typeof save.met === 'object' && !Array.isArray(save.met) ? save.met : (save.met = {});
  if (m.p || window.__nodemo) return;
  m.p = 1;
  const poser = k => {
    if (hasB(k) || !CAT[k]) return 0;
    const q = planCherche(k); // (géants) la place du plan, ou la première libre autour du Hall
    if (!q) return -1;
    lQuiet = true;
    vilPlace(k, q[0], q[1], q[2]);
    lQuiet = false;
    return 1;
  };
  const a = poser('mairie'),
    b = (save.evo || 1) >= 2 ? poser('camp') : 0;
  if (a || b) {
    vilGround();
    lobSync();
    const dit = [a > 0 ? 'la Mairie' : '', b > 0 ? 'le Camp' : ''].filter(Boolean).join(' et ');
    setTimeout(() => {
      toast(
        dit
          ? 'Nouveau : ' + dit + ' · tes villageois ont un métier'
          : 'Nouveau bâtiment : la Mairie, à bâtir à l’Atelier des bâtisseurs',
        { marque: 'new' }
      );
      toastT = 6;
    }, 1300);
  }
  persist();
}
// ---- l'étiquette quand on s'approche (lobby/boucle.js)
function metLabel(k) {
  if (k === 'camp') {
    const n = campTroupes(metNiv(save.vil, 'camp'));
    return 'Camp · ' + n + ' troupe' + (n > 1 ? 's' : '') + ' à l’entraînement';
  }
  const L = metLibres(metRep());
  return 'Mairie · ' + metHab() + ' habitants · ' + L + ' libre' + (L > 1 ? 's' : '');
}
// ---- le panneau de la Mairie (croquis portail-ma1) : une ligne « Villageois › » qui ouvre la répartition, puis « Améliorer »
const metEsc = s => PORTAILMENU.esc(s);
function metCorps(d) {
  const R = metRep(),
    L = metLibres(R),
    peut = metPeut();
  d.className += ' bp-page mt-page';
  d.innerHTML =
    `<p class="pm-info mt-ph">${
      peut
        ? 'Chaque maison et chaque évolution de l’île amènent des habitants.' +
          (CREW.on || (CREW.home && crewN() >= 2) ? ' Tout le crew peut répartir.' : '')
        : 'En visite : regarde, mais la Mairie se règle sur ton île ou sur celle de ton crew.'
    }</p>` +
    METIERS.filter(M => M.k !== 'carrier' || metPostes(M.k)) // pas de ligne « Carrière » sans Carrière
      .map(M => {
        const P = metPostes(M.k),
          n = R[M.k] || 0,
          bat = M.avec ? 'Mine → Marchand' : METB[M.b],
          gens =
            Array.from({ length: n }, () => `<img src="${PNJPHOTO[M.o] || PNJPHOTO.libre}" alt="">`).join('') +
            Array.from({ length: Math.max(0, P - n) }, () => '<i></i>').join('');
        return (
          `<div class="mt-l${P ? '' : ' off'}" data-k="${M.k}"><span class="mt-n"><b>${metEsc(bat)}</b><small>${metEsc(
            P
              ? (n > 1 ? M.des : M.un) + ' · ' + M.eff(Math.max(1, n))
              : 'pas encore de ' + (M.avec ? 'mine ou de marchand' : METB[M.b])
          )}</small></span><span class="mt-g">${gens}</span>` +
          `<button type="button" class="mt-b" data-a="moins" data-m="${M.k}"${!peut || n <= 0 ? ' disabled' : ''}>−</button>` +
          `<b class="mt-c">${n} / ${P}</b>` +
          `<button type="button" class="mt-b plus" data-a="plus" data-m="${M.k}"${!peut || n >= P || L <= 0 ? ' disabled' : ''}>+</button></div>`
        );
      })
      .join('');
  d.querySelectorAll('button[data-m]').forEach(
    b => (b.onclick = () => metChanger(b.dataset.m, b.dataset.a === 'plus' ? 1 : -1))
  );
}
BATD.mairie = () => {
  const R = metRep(),
    L = metLibres(R),
    H = metHab(),
    tr = H - L;
  return {
    sous: 'Les villageois de l’île : choisis qui travaille où.',
    mon: [{ texte: H + ' habitants · ' + L + ' libre' + (L > 1 ? 's' : ''), couleur: pvC(CHARTE.C.vert, '#5fd068') }],
    lignes: [
      {
        id: 'postes',
        nom: 'Villageois',
        titre: tr + ' au travail · ' + L + ' libre' + (L > 1 ? 's' : ''),
        sous: METIERS.filter(M => R[M.k])
          .map(M => R[M.k] + ' ' + (R[M.k] > 1 ? M.des : M.un))
          .join(', ')
      }
    ],
    pages: {
      postes: {
        titre: 'Répartir les villageois',
        largeur: 780,
        monnaies: [
          { texte: H + ' habitants · ' + L + ' libre' + (L > 1 ? 's' : ''), couleur: pvC(CHARTE.C.vert, '#5fd068') }
        ],
        corps: metCorps,
        action: null
      }
    }
  };
};
BATD.camp = () => {
  const l = metNiv(save.vil, 'camp') || 1,
    n = campTroupes(l);
  return {
    sous: 'Des troupes s’entraînent devant les mannequins. Plus tard, elles partiront en raid.',
    lignes: [
      {
        id: 'troupes',
        nom: 'Troupes',
        titre: n + ' troupes à l’entraînement',
        sous: 'au niveau suivant : ' + campTroupes(Math.min(5, l + 1)) + ', et plus d’équipement'
      }
    ],
    pages: {}
  };
};
