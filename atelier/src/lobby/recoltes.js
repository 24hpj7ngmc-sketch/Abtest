// [lobby/recoltes.js] Les récoltes : chaque bâtiment qui produit a une réserve, qu'on ramasse en passant ; préparatifs pour la prochaine partie.
// ---- LES RÉCOLTES : le village travaille pour le joueur. Chaque bâtiment qui produit a une réserve, qui se remplit à chaque partie terminée et, plus lentement, avec le temps.
// On ramasse en passant devant le bâtiment : rien à toucher. Trois réserves de ressources (mine et musée : or ; hall : éclats du héros incarné)
// et deux préparatifs pour la prochaine partie, un seul d'avance chacun (marchand : bourse de départ ; salle d'armes : affûtage).
const HVH = 6,
  HVI = 8; // heures pour remplir une réserve de ressources vide sans jouer ; heures pour qu'un préparatif soit prêt sans jouer (sinon : deux parties)
const artN = () => LOOT.filter(A => save.loot[A[0]] > 0).length;
const HV = {
  // (le livre, lot 3) sur l'île d'essai, la Mine d'étoiles devient la Mine d'Alzium : sa réserve compte en Alzium (hvAz, lobby/bientot.js) ; partout ailleurs, de l'or comme avant
  mine: {
    get u() {
      return hvAz() ? 'Alzium' : 'or';
    },
    per: l =>
      Math.round(
        MINEG[l] * metMine() * (hvAz() ? l3MineK() : 1) * (typeof l4Bonus === 'function' ? l4Bonus('mine') : 1)
      ) // (le livre, lot 4) Roc au travail à la Mine (lobby/perso.js)
  }, // (île vivante) mineurs et porteurs : +20 % et +10 % chacun (lobby/metiers.js)
  musee: { u: 'or', per: l => 5 * l + 5 * artN() },
  hall: { u: 'éclats', per: l => 20 + 10 * l },
  marchand: { it: 'boost', n: 'Bourse de départ', v: () => BOOST_G, t: v => '+' + v + ' or au départ' },
  armes: { it: 'aff', n: 'Affûtage', v: l => 8 + 2 * l, t: v => '+' + v + ' % de dégâts' }
};
if (!save.hv || typeof save.hv !== 'object' || !save.hv.s || typeof save.hv.s !== 'object')
  save.hv = { t: Date.now(), s: {} };
if (!save.prep || typeof save.prep !== 'object') save.prep = {};
const hvAz = () => typeof l3MineAz === 'function' && l3MineAz();
const hvB = k => myVil().find(B => B.t === k),
  hvCap = (k, l) => (HV[k].it ? 1 : HV[k].per(l) * 3),
  hvHeld = k => (HV[k].it === 'boost' ? !!save.boost : !!save.prep[HV[k].it]);
// f : en parties terminées pour une ressource (1 = le gain d'une partie), en part de préparatif sinon (1 = prêt). Un bâtiment tout neuf arrive avec une première récolte.
function hvAdd(k, f) {
  const B = hvB(k);
  if (!B) return;
  if (k === 'armes') f *= metForge(); // (île vivante) les forgerons : l'affûtage prêt plus vite (lobby/metiers.js)
  const l = lvOf(B),
    H = HV[k];
  if (typeof save.hv.s[k] !== 'number') save.hv.s[k] = H.it ? 1 : H.per(l);
  save.hv.s[k] = Math.min(hvCap(k, l), save.hv.s[k] + (H.it ? f : f * H.per(l)));
}
function hvGrow() {
  const now = Date.now(),
    h = Math.max(0, Math.min(48, (now - (save.hv.t || now)) / 3.6e6));
  if (h < 0.01 && !Object.keys(HV).some(k => hvB(k) && typeof save.hv.s[k] !== 'number')) return;
  save.hv.t = now;
  for (const k in HV) hvAdd(k, HV[k].it ? h / HVI : (3 * h) / HVH);
}
function hvGame() {
  for (const k in HV) hvAdd(k, HV[k].it ? 0.5 : 1);
}
// ce qu'il y a à ramasser dans un bâtiment : {n: quantité} pour une ressource (par paquets de 5, à partir d'une demi-partie), {it: 1} pour un préparatif prêt qu'on n'emporte pas déjà
function hvReady(B) {
  const H = HV[B.t];
  if (!H) return null;
  const s = save.hv.s[B.t] || 0,
    l = lvOf(B);
  if (H.it) return s >= 1 && !hvHeld(B.t) ? { it: 1 } : null;
  const n = Math.floor(s / 5) * 5;
  return n >= Math.max(5, Math.floor(H.per(l) / 2)) ? { n } : null;
}
function hvTake(B) {
  const R = hvReady(B),
    H = HV[B.t],
    C = CAT[B.t];
  if (!R) return false;
  if (typeof qsSemFait === 'function') qsSemFait('recolte'); // (lot A) « la grande récolte »
  if (typeof l6Evt === 'function') l6Evt('recolte'); // (lot B) le défi de la Tour
  // (pastilles, V17.0) quel que soit le chemin (bulle, passage devant, panneau) : l'annonce « récupéré », et les gains qui volent depuis le bâtiment affiché
  // (gainsVol est écrit par un autre chantier : gardé par typeof) ; appelés APRÈS avoir crédité save
  if (R.it) {
    const v = H.v(lvOf(B));
    if (H.it === 'boost') save.boost = 1;
    else save.prep[H.it] = v;
    save.hv.s[B.t] -= 1;
    toast(C.n + ' : ' + H.n.toLowerCase() + ' (' + H.t(v) + ' à ta prochaine partie)', { marque: 'rec' });
  } else {
    const az = H.u === 'Alzium'; // (le livre, lot 3) la Mine d'Alzium
    save.hv.s[B.t] -= R.n;
    if (az) matGagner({ az: R.n }, pastAffiche(B.t));
    else if (H.u === 'or') save.gold += R.n;
    else save.sh[tHero] += R.n;
    toast(
      'Récolte ' +
        ({ mine: 'de la mine', musee: 'du musée', hall: 'du Hall des héros' }[B.t] || 'de ' + C.n) +
        ' · +' +
        R.n +
        (az ? ' Alzium' : H.u === 'or' ? ' or' : ' éclats pour ' + EL[tHero].hero),
      { marque: 'rec' }
    );
    if (!az && typeof gainsVol === 'function')
      gainsVol(H.u === 'or' ? { de: pastAffiche(B.t), or: R.n } : { de: pastAffiche(B.t), ecl: R.n });
  }
  toastT = 3;
  SND.play('coin');
  persist();
  lobSync();
  return true;
}
// à la Mine d'étoiles : « Voir » sur le wagonnet ramasse ce qu'il y a dedans s'il y a de quoi ; sinon (et sur le grand filon) la fiche de la mine s'ouvre.
// En visite, on ne ramasse que ce que sa propre mine a produit, et la fiche ne s'ouvre pas (on n'améliore rien chez l'hôte)
function mineVoir(N) {
  const Bm = myB(N.B);
  if (N.k === 'wagon' && Bm && hvTake(Bm)) return;
  if (VISIT.on && !crewBatit()) {
    toast(CREW.on ? CREWNO : VISITNO);
    toastT = 3.5;
  } else batOuvrir('mine', '', { B: N.B });
}
// l'étiquette du wagonnet (ce qu'il contient : sa propre réserve) et du grand filon (le niveau de la mine, ce qu'elle rapporte)
function mineLab(N) {
  const Bm = myB(N.B),
    s = Math.floor(save.hv.s.mine || 0),
    R = Bm && hvReady(Bm);
  const u = ' ' + HV.mine.u; // (le livre, lot 3) « or », ou « Alzium » à la Mine d'Alzium
  if (N.k === 'filon') return 'Grand filon · niv. ' + lvOf(N.B) + ' · +' + HV.mine.per(lvOf(N.B)) + u + ' par partie';
  return !Bm
    ? 'Wagonnet · pas de mine sur ton île'
    : R
      ? 'Wagonnet · +' + R.n + u + ' à ramasser'
      : 'Wagonnet · ' + s + u + ' · se remplit à chaque partie';
}
// l'étiquette qui flotte au-dessus d'un bâtiment quand il a quelque chose pour le joueur (visible de loin, reprise sur la carte)
function hvLabel(B) {
  if (B.t === 'taverne') return save.q.some(q => q && q.p >= q.n) ? ['DÉFI RÉUSSI', 'récompense à réclamer'] : null;
  const R = hvReady(B);
  if (!R) return null;
  const H = HV[B.t];
  return R.it
    ? [H.n.toUpperCase(), 'prête : passe devant']
    : ['+' + R.n + (H.u === 'Alzium' ? ' ALZIUM' : H.u === 'or' ? ' OR' : ' ÉCLATS'), 'à ramasser en passant'];
}
function hvSync() {
  for (const g of vilV.values()) {
    const h = g.userData.hv;
    if (!h) continue;
    const Bm = myB(g.userData.B),
      // (pastilles) la bulle et la phrase de l'étiquette remplacent « à ramasser en passant » quand les pastilles sont à oui
      tx = Bm && !pastOn() ? hvLabel(Bm) : null;
    if (h.visible !== !!tx) h.visible = !!tx;
    if (tx) lobText(h, tx[0], tx[1], '#ffcf5a');
  }
}
// l'amélioration d'un bâtiment : la page « Améliorer » du panneau commun (lobby/batpanneau.js)
function upOpen(B) {
  batOuvrir(B.t, 'amel', { B });
}
function vilRe(B) {
  const old = vilV.get(B.id);
  if (old) lob.remove(old);
  const g = vilView(B);
  vilV.set(B.id, g);
  if (B.t === 'hall') hallV = g;
  if (B.t === 'musee') museeV = g;
  g.userData.pop = 0;
  terrLocks();
  vilGround();
}
// l'or de qui paie : sur une île de crew (la sienne comprise), la caisse d'abord puis sa bourse ; mais la Maison d'un membre se paie avec son or à lui (B.o)
const upOr = B => (crewIci() && !B.o ? CREW.caisse + save.gold : save.gold),
  upHall = () => (CREW.on ? lvOf(save.vil.find(o => o.t === 'hall') || { t: 'hall' }) : bLv('hall'));
// (pastilles) la même règle pour les pastilles « améliorable » (lobby/pastilles.js) : mx = au niveau maximum ; c = le prix du niveau suivant ; why = ce qui l'empêche (vide : on peut améliorer maintenant)
const upWhy = B => {
  const E = upEtat(B);
  return { mx: E.mx, c: E.c, why: E.why };
};
// l'état de l'amélioration d'un bâtiment : niveau, maximum, prix, la condition (cond : { ok, texte }) et pourquoi on ne peut pas (why, vide : on peut)
function upEtat(B) {
  const C = CAT[B.t],
    l = lvOf(B),
    mx = l >= (C.mx || 3) || B.t === 'maison', // (crew céleste) le palais ne s'améliore plus : il prend le niveau de l'évolution de l'île
    c = UPC[l + 1],
    lag =
      B.t === 'hall'
        ? save.vil.filter(
            o =>
              o !== B &&
              !o.o &&
              CAT[o.t].up &&
              !['sanct', 'mairie', 'camp', 'atelier', 'carriere'].includes(o.t) &&
              lvOf(o) < l
          )
        : [], // le Sanctuaire (le coffre du jour), la Mairie et le Camp (île vivante) ne retiennent pas l'évolution du Hall
    cond0 = mx
      ? null
      : B.t === 'hall'
        ? lag.length
          ? {
              ok: false,
              texte:
                "Monte d'abord tout le village au niveau " +
                l +
                ' : ' +
                [...new Set(lag.map(o => CAT[o.t].n))].join(', ')
            }
          : { ok: true, texte: 'Tout le village est au niveau ' + l }
        : l >= upHall()
          ? { ok: false, texte: "Fais d'abord évoluer le Hall des héros (niveau " + (l + 1) + ')' }
          : { ok: true, texte: 'Le Hall est au niveau ' + upHall() },
    // (le livre, lot 2) sur l'île d'essai, le Hall attend la fin du chapitre de l'histoire du crew, au lieu des compteurs (lobby/quetes-chapitres.js)
    cond = cond0 && B.t === 'hall' ? qtHallCond(l, cond0) : cond0,
    // (ressources) les trois prix (or, Alzium, Marbrufle), le chrono et un bâtisseur libre ; la Maison d'un membre (B.o) n'a ni chantier ni bâtisseur
    p = mx ? matPrix() : matPrixNiv(B.t, l + 1),
    chrono = mx || B.o ? 0 : matChrono(B.t, l + 1),
    why =
      mx || save.dev
        ? ''
        : !cond.ok
          ? cond.texte
          : B.o
            ? upPourquoi(B, p)
            : chanEnCours(B)
              ? 'Déjà en chantier'
              : chanLibres() <= 0
                ? 'Aucun bâtisseur libre'
                : upPlaceWhy(B) || upPourquoi(B, p); // (géants) pas la place : refusé avant de payer
  return { C, l, mx, c, p, chrono, cond, why };
}
// la récolte ou le préparatif d'un bâtiment, en deux phrases : { t (pour la page Améliorer), s (la ligne Récolte de la Mine) } ; rien s'il n'en a pas
function upRecolte(B) {
  const H = HV[B.t];
  if (!H) return null;
  const l = lvOf(B),
    s = save.hv.s[B.t] || 0;
  return H.it
    ? {
        t: `${H.n} : ${H.t(H.v(l))} à ta prochaine partie. Prête toutes les deux parties, ou en ${HVI} h. ${s >= 1 ? (hvHeld(B.t) ? 'Prête, mais tu en emportes déjà une.' : 'Prête : passe devant le bâtiment.') : 'En préparation : ' + Math.round(s * 100) + ' %.'}`,
        s: ''
      }
    : {
        t: `Récolte : +${H.per(l)} ${H.u} à chaque partie terminée, et un peu avec le temps. En réserve : ${Math.floor(s)} sur ${hvCap(B.t, l)}. On ramasse en passant devant.`,
        s: `en réserve : ${Math.floor(s)} sur ${hvCap(B.t, l)} · on ramasse en passant`
      };
}
// (ressources) ce qui manque pour payer p : « Il manque 48 Alzium » ; la Maison d'un membre (B.o) paie son or avec l'or de son propriétaire, pas avec la caisse
function upPourquoi(B, p) {
  if (!B.o) return matPourquoi(p);
  const q = matManque(Object.assign({}, p, { or: 0 }));
  q.or = Math.max(0, p.or - Math.floor(save.gold));
  const L = ['or', 'az', 'mb'].filter(m => q[m] > 0).map(m => matSep(q[m]) + ' ' + MAT[m].n);
  return L.length ? 'Il manque ' + L.join(' et ').replace(/ et (?=.* et )/, ', ') : '';
}
// payer les trois prix et lancer le chantier (le bouton doré de la page Améliorer) ; le niveau monte à la fin du chantier (lobby/chantiers.js)
function upFaire(B) {
  const E = upEtat(B),
    C = E.C,
    l = E.l;
  if (E.mx || E.why) return;
  const quoi = C.n + ' ' + (l + 1);
  if (B.o) {
    // la Maison d'un membre : son or à lui, les matériaux de l'île ; pas de chantier, elle monte tout de suite
    if (!save.dev) {
      if (!matPayer(Object.assign({}, E.p, { or: 0 }), quoi)) return;
      save.gold -= E.p.or;
    }
    B.l = l + 1;
    vilRe(B);
    crewMaisonMaj(B);
    persist();
    SND.play('pure');
    toast(C.n + ' : niveau ' + B.l, { marque: 'up' });
    lobSync();
    return;
  }
  if (!matPayer(E.p, quoi)) return;
  if (!chanLancer(B, l + 1)) {
    matRendre(E.p, quoi);
    return;
  }
  qtFait('ameliorer'); // (le livre, lot 2) « lance l'amélioration d'un bâtiment »
  if (B.ch) {
    SND.play('tick');
    toast('Chantier lancé : ' + C.n + ' niveau ' + (l + 1) + ' · ⏱ ' + chanDuree(E.chrono));
    if (typeof bpVu === 'function' && bpVu()) batSync();
  }
}
