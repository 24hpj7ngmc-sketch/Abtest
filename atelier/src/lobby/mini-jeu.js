// [lobby/mini-jeu.js] Squelette : ce que les portails des mini-jeux (ile.js, toit.js) font pareil, écrit une seule fois (préfixe mj) : issue de secours, départ au multi, pause et reprise du lobby, réglages reçus, lignes de gains, réponse `paie`, `joue` (gains au prorata).
// Un nouveau mini-jeu s'en sert tel quel : il écrit son panneau, ses bonus et sa règle de paie (ce qui est propre au jeu reste dans son fichier : voir `docs/CONTRAT-SQUELETTE.md` §6).
// Rien de ce qui vient du jeu n'est cru sur parole : chaque nombre lu ici est borné.

// ---- l'issue de secours : si le jeu n'a pas dit « prêt » au bout de 12 s (cadre resté vide, réseau coupé…), un bouton du lobby passe par-dessus le cadre pour revenir sur l'île
function mjSos(on, id, nom, fermer, retour) {
  let b = $(id);
  if (!on) {
    if (b) b.remove();
    return;
  }
  if (b) return;
  b = document.createElement('button');
  b.id = id;
  b.textContent = nom + " ne démarre pas · Retour sur l'île";
  b.style.cssText =
    'position:fixed;left:50%;top:12px;transform:translateX(-50%);z-index:2147483600;padding:10px 16px;border-radius:999px;border:1px solid #ffcf5a;background:#0f2530;color:#ffcf5a;font:600 14px system-ui';
  b.onclick = () => {
    mjSos(false, id);
    fermer();
    retour();
  };
  document.body.appendChild(b);
}
// la minuterie : `pret()` dit si le jeu est toujours ouvert sans avoir dit « prêt » ; rend le numéro à passer à clearTimeout
const mjSecours = (pret, sos) =>
  setTimeout(() => {
    if (pret()) sos(true);
  }, 12000);

// ---- le départ : le lobby annonce aux autres du salon que le joueur entre dans un jeu (`tt` = l'heure de départ, toujours après celle des autres)
function mjDepart(etat, el, plus) {
  let mx = 0;
  if (net.room)
    try {
      for (const p of net.room.peers() || []) {
        const v = p.presence && +p.presence.tt;
        if (v > mx && v < Date.now() + 864e5) mx = v;
      }
    } catch (_) {}
  LN.tt = Math.max(Date.now(), mx + 1);
  lobNetSt(etat, Object.assign({ tt: LN.tt }, plus || {}, { nm: LN.nm, el, dn: null }));
}
// ce que le jeu reçoit à l'ouverture quand le joueur est dans un salon
const mjMulti = () => (net.room ? { multi: { nom: LN.nm, depuis: LN.tt, max: dnMax() } } : {});

// ---- la pause du lobby pendant la partie (la boucle ne fait plus rien, le son est suspendu), et la reprise au retour
function mjPause() {
  LB.a = null;
  LB.hold = false;
  ath.raz();
  SND.hold(true);
}
// `portail` : l'id du portail où l'on se réveille ; `minuterie` : celle de mjSecours ; `sos` : la fonction qui retire le bouton de secours
function mjReprise(portail, minuterie, sos) {
  SND.hold(false);
  SND.set(save.snd !== false);
  MUSIQUE.jouer('ile'); // (île vivante) retour sur l'île : fondu vers la musique paisible
  clearTimeout(minuterie);
  sos(false);
  lobSpawn(portail);
  lobSync();
  syncHeroes();
}

// ---- les réglages généraux changés en partie : le lobby les garde pour tous les jeux. Les deux formes reçues : { snd, mus, aj, cam } (L'Île) et { son, musique, sautAuto, camera } (Dernier Toit) ; seuls les booléens et les vitesses connues passent. Ne sauvegarde pas : à l'appelant.
function mjRegl(m) {
  if (!m || typeof m !== 'object') return false;
  if (typeof m.snd === 'boolean') save.snd = m.snd;
  if (typeof m.son === 'boolean') save.snd = m.son;
  // (île vivante) « Musique : oui / non » changé en partie (L'Île : mus ; Dernier Toit : musique) : la musique est jouée par le lobby, elle se coupe tout de suite
  for (const k of ['mus', 'musique'])
    if (typeof m[k] === 'boolean') {
      if (m[k]) delete save.mus;
      else save.mus = false;
      MUSIQUE.set(m[k]);
    }
  if (typeof m.aj === 'boolean') save.aj = m.aj;
  if (typeof m.sautAuto === 'boolean') save.aj = m.sautAuto;
  if (m.cam !== undefined) save.cam = CARTEMENU.camera(m.cam);
  if (m.camera !== undefined) save.cam = CARTEMENU.camera(m.camera);
  return true;
}

// ---- un entier venu du jeu, borné
const mjN = (v, lo, hi) => {
  v = Math.round(+v);
  return Number.isFinite(v) ? Math.max(lo, Math.min(hi, v)) : lo;
};
// ---- gains au prorata (contrat §3) : `joue` = { debut, n, total } (vagues ou jours joués en entier par ce joueur) ; `max` = le plus qu'une partie peut compter (20 vagues, 999 jours).
// Rend { debut, n, total, part } (part = n / total, de 0 à 1) ou null (absent ou illisible = toute la partie, comme avant) ; n ≥ 0, n ≤ total, rien de fou.
function mjJoue(j, max) {
  if (!j || typeof j !== 'object' || Array.isArray(j)) return null;
  if (!Number.isFinite(+j.n) || !Number.isFinite(+j.total) || j.n === null || j.total === null) return null;
  const total = mjN(j.total, 1, max),
    n = mjN(j.n, 0, total);
  return { debut: mjN(j.debut, 1, max), n, total, part: n / total };
}

// ---- la caisse du crew : ce que le portail cumule pendant la visite (T = IR ou TR) après un payOut ; `plus` = l'or qui s'ajoute hors barème (la prime du 1er passage)
function mjCumul(T, P, plus) {
  T.gold += P.gold + (plus || 0);
  T.caisse = (T.caisse || 0) + P.caisse;
  T.sh += P.sh;
}

// ---- les lignes de gains (contrat §2), au même format pour tous les jeux : { t, fort } lus par une version d'avant, et cle / lab / val / unite / note pour l'écran de fin commun.
// Ordre : or, éclats, 1er passage, débloqué, butin, puis le reste (gains ×, reprise, texte du jeu, à ramasser). Pas d'« expérience ».
// o = { el, gold, sh, caisse, pk (multiplicateur de rang), premier: { prime, note } | null, debloque: { t, lab, val } | null, butin: [[nom, nombre]], reprise: jour | 0, autres: [texte], ramasser: [noms] }
const mjDe = n => (/^[AEIOUYÉ]/i.test(n) ? "d'" : 'de ') + n;
function mjLignes(o) {
  const L = [],
    hero = EL[o.el].hero;
  L.push({
    t: '+' + o.gold + ' or' + (o.caisse ? ' dont ' + o.caisse + ' or pour la caisse du crew' : ''),
    fort: true,
    cle: 'or',
    lab: 'Or',
    val: o.gold,
    note: o.caisse ? 'dont ' + o.caisse + ' pour la caisse du crew' : undefined
  });
  L.push({
    t: '+' + o.sh + ' éclats pour ' + hero,
    cle: 'eclats',
    lab: 'Éclats ' + mjDe(hero),
    val: o.sh,
    note: 'pour son arbre, au Hall des héros'
  });
  if (o.premier)
    L.push({
      t: 'Première fois : +' + o.premier.prime + ' or',
      fort: true,
      cle: 'premier',
      lab: '1er passage du niveau',
      val: o.premier.prime,
      unite: 'or',
      note: o.premier.note
    });
  if (o.debloque) L.push({ t: o.debloque.t, fort: true, cle: 'debloque', lab: o.debloque.lab, val: o.debloque.val });
  for (const b of o.butin || [])
    L.push({
      t: 'Butin : ' + b[0] + (b[1] > 1 ? ' × ' + b[1] : ''),
      fort: true,
      cle: 'butin',
      lab: 'Butin',
      val: b[0] + (b[1] > 1 ? ' × ' + b[1] : '')
    });
  // (le livre, lot 3) du Marbrufle dans le butin, parfois (île d'essai ; lobby/bientot.js : l3Butin)
  if (typeof L3 === 'object' && L3.butin > 0 && o.gold > 0)
    L.push({
      t: 'Butin : Marbrufle × ' + L3.butin,
      fort: true,
      cle: 'marbrufle',
      lab: 'Butin',
      val: 'Marbrufle × ' + L3.butin
    });
  // (le livre, lot 4) l'XP de mon perso, l'amitié de ses compagnons (île d'essai ; lobby/perso.js : l4Partie)
  if (typeof L4 === 'object' && L4.partie && L4.partie.xp > 0 && o.gold > 0 && l4On()) {
    const r = L4.partie,
      v = '+' + r.xp + ' XP' + (r.niv > 0 ? ' · niveau ' + l4Niv() + ' !' : '');
    L.push({ t: l4Nom() + ' : ' + v, fort: r.niv > 0, cle: 'perso', lab: l4Nom(), val: v });
    if (r.eq.length)
      L.push({
        t: 'Amitié : ' + r.eq.map(l4CompNom).join(' et '),
        cle: 'amitie',
        lab: 'Amitié',
        val: r.eq.map(l4CompNom).join(' et ')
      });
    L4.partie = null;
  }
  if (o.pk > 1 && o.gold > 0) L.push({ t: 'Gains ×' + payT(o.pk), cle: 'mult', lab: 'Gains', val: '×' + payT(o.pk) });
  // (le livre, lot 1) la fête du village : son bonus est déjà dans l'or et les éclats ci-dessus
  if (vieFeteK() > 1 && o.gold > 0) {
    const pc = '+' + Math.round((vieFeteK() - 1) * 100) + ' %';
    L.push({ t: 'Fête du village : ' + pc + ' d’or et d’éclats', cle: 'fete', lab: 'Fête du village', val: pc });
  }
  if (o.reprise > 1)
    L.push({
      t: 'Prochaine partie · reprend au jour ' + o.reprise,
      cle: 'reprise',
      lab: 'Prochaine partie',
      val: 'reprend au jour ' + o.reprise,
      note: 'tu ne perds pas tes jours tenus'
    });
  for (const t of o.autres || []) L.push(mjTexte(t));
  if (o.ramasser && o.ramasser.length)
    L.push({
      t: 'À ramasser sur ton île : ' + o.ramasser.join(', '),
      cle: 'ramasser',
      lab: 'À ramasser sur ton île',
      val: o.ramasser.join(', ')
    });
  return L;
}
// une ligne de texte seul (« Partie en mode dev : rien n'est compté. »)
const mjTexte = t => ({ t, cle: 'autre' });

// ---- la réponse au jeu : `paie(lignes)`. Rend vrai si le jeu l'a reçue. Un jeu qui annonce ses messages (`accepte`) sans 'paie' ne la reçoit pas ; jamais d'erreur qui remonte.
function mjPaie(J, lignes) {
  try {
    if (!J || typeof J.paie !== 'function') return false;
    if (Array.isArray(J.accepte) && !J.accepte.includes('paie')) return false;
    J.paie(lignes);
    return true;
  } catch (e) {
    console.error(e);
    return false;
  }
}
