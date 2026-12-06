// [lobby/carrieres.js] (ressources, 5/12/2026, contrat docs/RESSOURCES-CONTRAT.md) Les Carrières de Marbrufle : une de plus par évolution, les carriers, la récolte (agent « carrières »).
// LA PRODUCTION : chaque Carrière fait BAR.carr[niveau] Marbrufle par heure, × (1 + BAR.carrier × ses carriers), jusqu'au plafond (BAR.carrCap heures de production). On ne garde qu'UNE chose par Carrière :
//   l'heure de sa dernière récolte (ms) ; la réserve = production × min(plafond, heures écoulées). Une Carrière toute neuve (jamais vue) arrive avec une première récolte : 1 h.
//   Chez soi : save.carr = { clé: heure } ; sur une île de crew d'au moins 2 membres : la Carrière est à l'île, l'heure est sur le serveur du crew (iles/<code>/carr/<clé> = heure, lue dans CR.v / CR.hv),
//   donc le Marbrufle n'est jamais compté deux fois et tout le monde le récolte à tour de rôle (il va à la caisse, matGagner). En visite chez un ami (hors crew) : la Carrière est la sienne, rien à récolter.
//   La clé d'une Carrière est sa place arrondie (« 12_m4 » : le signe moins devient « m », un chemin du serveur n'aime pas « - »).
// LES CARRIERS : un métier de la Mairie (METIERS, lobby/metiers.js) ; les carriers d'une île se répartissent sur ses Carrières dans l'ordre (poste = la moitié du niveau, arrondie au-dessus) ;
//   dans l'île ils montent sur la plate-forme du haut de l'échafaudage (prep.plate du modèle) et tapent le nuage à la pioche (lobby/habitants.js appelle carrHabitants).
// LA RÉCOLTE : la bulle ✓ des pastilles (lobby/pastilles.js : carrPastilles, pastRecuperer), la ligne « Pendant ton absence » (lobby/absence.js), la page Récolte du panneau.
const CARR = { c: {}, t: 0 }; // c : les heures lues ou écrites pour une île de crew (code/clé), pour ne pas attendre l'écho du serveur ; t : dernier rafraîchissement du panneau
const CARRH = 3600000,
  carrCle = B => (Math.round(B.x) + '_' + Math.round(B.z)).replace(/-/g, 'm'),
  carrBats = () => save.vil.filter(B => B.t === 'carriere' && !B.o),
  carrNiv = B => Math.max(1, Math.min(5, lvOf(B))),
  carrSep = n => matSep(n);
// où est la réserve : null = en visite chez un ami (la Carrière n'est pas à nous) ; { code, v } = île de crew (serveur) ; { code: '' } = chez soi (save.carr)
function carrCtx() {
  if (VISIT.on && !crewIci()) return null; // (crew céleste) un invité ne récolte pas la Carrière de l'île
  const code = CREW.on ? CREW.code : save.monCrew;
  if (matCrew() && code) return { code, v: CREW.on ? CR.v : CR.hv };
  return { code: '', v: null };
}
const carrSave = () =>
  save.carr && typeof save.carr === 'object' && !Array.isArray(save.carr) ? save.carr : (save.carr = {});
// l'heure de la dernière récolte d'une Carrière (ms) ; une Carrière jamais vue : 1 h de production d'avance (première récolte)
function carrT(B) {
  const c = carrCtx(),
    k = carrCle(B),
    now = Date.now();
  if (!c) return now;
  if (c.code) {
    const ck = c.code + '/' + k,
      sv = c.v && c.v.carr && +c.v.carr[k],
      t = Math.max(+CARR.c[ck] || 0, Number.isFinite(sv) ? sv : 0);
    if (t) return t;
    if (!c.v) return now; // les données du crew ne sont pas encore là : on n'invente rien
    CARR.c[ck] = now - CARRH;
    carrEcrire(c.code, k, CARR.c[ck]);
    return CARR.c[ck];
  }
  const s = carrSave();
  if (!(s[k] > 0)) {
    s[k] = now - CARRH;
    persist();
  }
  return s[k];
}
function carrPoser(B, t) {
  const c = carrCtx(),
    k = carrCle(B);
  if (!c) return;
  if (c.code) {
    CARR.c[c.code + '/' + k] = t;
    if (c.v) c.v.carr = Object.assign({}, c.v.carr, { [k]: t });
    carrEcrire(c.code, k, t);
  } else {
    carrSave()[k] = t;
    persist();
  }
}
function carrEcrire(code, k, t) {
  const nu = typeof NUAGE === 'object' && NUAGE && NUAGE.actif ? NUAGE : null;
  if (nu) nu.ecrire('iles/' + code + '/carr/' + k, t).catch(() => {});
}
// ---- les carriers : répartis sur les Carrières de l'île où l'on est, dans l'ordre ; un poste par moitié de niveau (arrondie au-dessus), la Mairie en ajoute à la première
function carrAffectes() {
  const L = carrBats(),
    R = typeof metRep === 'function' ? metRep() : {},
    o = new Map();
  let reste = R.carrier || 0;
  L.forEach((B, i) => {
    const n = Math.min(reste, Math.ceil(carrNiv(B) / 2) + (i ? 0 : Math.max(0, metNiv(save.vil, 'mairie') - 1)));
    o.set(B, n);
    reste -= n;
  });
  return o;
}
const carrNb = B => carrAffectes().get(B) || 0,
  carrPostes = B => Math.ceil(carrNiv(B) / 2) + (carrBats()[0] === B ? Math.max(0, metNiv(save.vil, 'mairie') - 1) : 0),
  carrRate = B => Math.round(BAR.carr[carrNiv(B)] * (1 + BAR.carrier * carrNb(B))),
  carrCap = B => carrRate(B) * BAR.carrCap;
// ce qui attend dans la Carrière (entier)
function carrStock(B) {
  if (!B || !carrCtx()) return 0;
  const h = Math.max(0, Math.min(BAR.carrCap, (Date.now() - carrT(B)) / CARRH));
  return Math.floor(carrRate(B) * h);
}
// la bulle ✓ apparaît à partir d'une demi-heure de production
const carrPret = B => carrStock(B) >= Math.max(1, carrRate(B) / 2);
// ---- la récolte : tout part à soi, ou à la caisse sur une île de crew (matGagner)
function carrRecolter(B) {
  if (!B) return false;
  if (!carrCtx()) {
    toast('En visite : la Carrière est celle de ton ami');
    toastT = 3;
    return false;
  }
  const n = carrStock(B);
  if (n < 1) {
    SND.play('tick');
    return false;
  }
  carrPoser(B, Date.now());
  matGagner({ mb: n }, B);
  toast('Carrière · +' + carrSep(n) + ' Marbrufle', { marque: 'rec' });
  toastT = 3;
  SND.play('coin');
  if (typeof pastDirty === 'function') pastDirty();
  lobSync();
  if (typeof batSync === 'function') batSync();
  return true;
}
// les pastilles « à récupérer » (lobby/pastilles.js : pastCalc les met à la suite des autres) : une par Carrière prête, avec sa clé à elle
function carrPastilles() {
  if (!carrCtx()) return [];
  const L = [];
  for (const B of carrBats()) {
    const n = carrStock(B);
    if (n < Math.max(1, carrRate(B) / 2)) continue;
    L.push({
      sorte: 'rec',
      ou: 'bat',
      k: 'carriere:' + carrCle(B),
      B,
      n,
      icone: 'marbre',
      phrase: '+' + carrSep(n) + ' Marbrufle',
      annonce: 'Carrière : +' + carrSep(n) + ' Marbrufle à récupérer',
      sig: 'rec:carriere:' + carrCle(B)
    });
  }
  return L;
}
// ---- l'étiquette quand on s'approche, le bouton Action
function carrLabel(B) {
  if (!carrCtx()) return 'Carrière de Marbrufle · chez ton ami';
  const n = carrStock(B);
  return (
    'Carrière · ' +
    (n >= 1 ? carrSep(n) + ' Marbrufle à récupérer' : '+' + carrSep(carrRate(B)) + ' Marbrufle par heure')
  );
}
function carriereAction(N) {
  batOuvrir('carriere', '', { B: N.B });
}
// ---- le tick (à chaque image du lobby) : le panneau ouvert montre la réserve qui monte
function carrTick(dt, now) {
  if (now - CARR.t < 4000) return;
  CARR.t = now;
  if (BATO.k === 'carriere' && bpVu() && !bpPage()) batSync();
}
// ---- les villageois : les carriers sur la plate-forme du haut (lobby/habitants.js : pnjMake)
function carrHabitants(n, i, base, mk, pose) {
  const A = carrAffectes();
  for (const B of carrBats()) {
    const g = vilV.get(B.id),
      pr = g && g.userData.m && g.userData.m.userData.prep,
      pl = pr && pr.plate,
      c = A.get(B) || 0;
    if (!pl || !c) continue;
    const s = pr.scale || 1,
      ny = (B.y || 0) + pl[1] * s,
      nb = vilMonde(B, 0.2, -0.6); // le nuage, vu de la plate-forme
    for (let j = 0; j < c; j++, i++) {
      const dx = (j - (c - 1) / 2) * 0.62,
        q = vilMonde(B, pl[0] + dx, pl[2] + 0.1),
        N = base(i, mk(i % 3, 'pioche'), q[0], q[1], {
          job: { k: 'carrier', o: 'pioche' },
          B,
          fixe: true,
          geste: 'pioche',
          sp: 0,
          hy: ny
        });
      N.ry = Math.atan2(-(nb[0] - q[0]), -(nb[1] - q[1]));
      N.wait = 1e9;
      pose(N);
      N.y = ny;
    }
  }
  return i;
}
// ---- le panneau de la Carrière (modèle : BATD.mairie) : Carriers, Récolte ; Améliorer est ajouté par le panneau commun
UPD.carriere = ['Marbrufle produit par heure', l => carrSep(BAR.carr[Math.max(1, Math.min(5, l))]) + ' par heure'];
const carrEsc = s => PORTAILMENU.esc(s);
function carrCorpsCarriers(d) {
  const B = BATO.B,
    n = B ? carrNb(B) : 0,
    P = B ? carrPostes(B) : 0,
    mairie = save.vil.find(o => o.t === 'mairie' && !o.o);
  d.className += ' bp-page';
  d.innerHTML =
    `<p class="pm-info">Les carriers montent sur l’échafaudage et taillent le nuage à la pioche. Chacun donne +${Math.round(BAR.carrier * 100)} % de Marbrufle. C’est à la Mairie qu’on choisit qui travaille où.</p>` +
    bpRow(
      'carriers',
      n + ' sur ' + P + ' poste' + (P > 1 ? 's' : ''),
      'Marbrufle +' + Math.round(BAR.carrier * 100 * n) + ' % sur cette Carrière'
    ) +
    (mairie ? '' : bpRow('mairie', 'Pas de Mairie sur l’île', 'Sans elle, personne ne peut être carrier'));
}
function carrCorpsRecolte(d) {
  const B = BATO.B;
  d.className += ' bp-page';
  if (!B) {
    d.innerHTML = '<p class="pm-info">Cette Carrière n’est pas sur ton île.</p>';
    return;
  }
  d.innerHTML =
    `<p class="pm-info">Le Marbrufle s’accumule dans la Carrière, jusqu’à ${BAR.carrCap} heures de production. Touche la bulle ✓ au-dessus, ou le bouton doré, pour le récupérer${
      crewIci() && matCrew() ? ' : il va dans la caisse du crew' : ''
    }.</p>` +
    bpRow('stock', carrSep(carrStock(B)) + ' Marbrufle en réserve', 'sur ' + carrSep(carrCap(B)) + ' au plus') +
    bpRow(
      'heure',
      '+' + carrSep(carrRate(B)) + ' par heure',
      carrNb(B) + ' carrier' + (carrNb(B) > 1 ? 's' : '') + ' · niveau ' + carrNiv(B)
    ) +
    bpRow('plafond', 'Pleine en ' + BAR.carrCap + ' h', 'après, elle attend que tu passes');
}
BATD.carriere = () => {
  const B = BATO.B,
    n = B ? carrStock(B) : 0,
    ni = B ? carrNb(B) : 0,
    P = B ? carrPostes(B) : 0,
    ok = !!B && !!carrCtx();
  return {
    sous: 'Un nuage d’orage captif : les carriers le taillent en blocs de Marbrufle.',
    mon: [{ texte: carrSep(matStock('mb')) + ' Marbrufle', couleur: MAT.mb.c }],
    lignes: [
      {
        id: 'carriers',
        nom: 'Carriers',
        titre: B ? ni + ' sur ' + P + ' poste' + (P > 1 ? 's' : '') : 'pas sur ton île',
        sous: 'chacun donne +' + Math.round(BAR.carrier * 100) + ' % · à répartir à la Mairie'
      },
      {
        id: 'recolte',
        nom: 'Récolte',
        pastille: B ? pastLigne('carriere:' + carrCle(B), 'recolte') : '',
        titre: B ? carrSep(n) + ' Marbrufle en réserve' : 'pas sur ton île',
        sous: B ? '+' + carrSep(carrRate(B)) + ' par heure · jusqu’à ' + carrSep(carrCap(B)) : '',
        prix: ok ? { texte: 'Récupérer', desactive: n < 1, fait: () => carrRecolter(B) } : undefined
      }
    ],
    pages: {
      carriers: {
        titre: 'Carriers',
        largeur: 700,
        corps: carrCorpsCarriers,
        action: () => {
          const M = save.vil.find(o => o.t === 'mairie' && !o.o);
          return {
            texte: 'ALLER À LA MAIRIE',
            desactive: !M || typeof yAller !== 'function',
            raison: M ? '' : 'Pas de Mairie sur l’île',
            fait: () => {
              batFermer();
              yAller({ B: M });
            }
          };
        }
      },
      recolte: {
        titre: 'Récolte',
        largeur: 700,
        corps: carrCorpsRecolte,
        action: () => {
          const n = B ? carrStock(B) : 0;
          return {
            texte: n >= 1 ? 'RÉCUPÉRER · ' + carrSep(n) + ' MARBRUFLE' : 'RIEN À RÉCUPÉRER',
            desactive: !ok || n < 1,
            raison: !ok ? 'En visite : la Carrière est celle de ton ami' : n < 1 ? 'Reviens dans un moment' : '',
            fait: () => carrRecolter(B)
          };
        }
      }
    }
  };
};
