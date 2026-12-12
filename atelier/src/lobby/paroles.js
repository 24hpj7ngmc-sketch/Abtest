// [lobby/paroles.js] Les villageois te parlent (île vivante, déc. 2026) : quand tu passes près d'un villageois, une bulle apparaît au-dessus de lui quelques secondes ;
// une seule à la fois, puis il ne reparle pas avant un moment (45 s), et la suivante attend 7 s. Trois sortes de phrases (choix de Frédéric) :
// les NOUVELLES de l'île, tirées de ce qui se passe vraiment (les pastilles : bâtiment améliorable, récolte prête, coffre du jour, défi ; le journal du crew : un pote passé, un don,
// une amélioration ; les habitants sans travail), des CONSEILS, et des petites BLAGUES selon le métier. La boucle des habitants appelle parTick (lobby/habitants.js).
const PAR = { el: null, N: null, fin: 0, next: 0, der: [] };
const PCONSEILS = [
  'L’Eau bat le Feu : pense-y au portail.',
  'Le Feu bat la Nature, et la Nature bat le Vent.',
  'Le Vent bat la Terre, la Terre bat l’Élec, et l’Élec bat l’Eau.',
  'Un tir dans la tête fait bien plus mal. Vise haut !',
  'Le Marchand vend une bourse de départ pour ta prochaine partie.',
  'Plus il y a de mineurs, plus la Mine rapporte d’or.',
  'Une marchande de plus, et les prix du Marchand baissent.',
  'Avec un forgeron, l’affûtage de l’Arsenal est prêt plus vite.',
  'Chaque maison et chaque évolution de l’île amènent des habitants.',
  'À la Taverne, les défis réussis rapportent de l’or.',
  'Au Hall des éléments, on donne un élément à ses héros et à ses armes.',
  'Sur le toit, ne laisse pas filer la horde vers la ville !',
  'Le Sanctuaire a un coffre chaque jour. Ne rate pas la série !'
];
const PBLAGUES = {
  mineur: [
    'Je creuse, je creuse… et toujours pas de trésor dans ma poche !',
    'Une étoile par coup de pioche. Enfin, presque.',
    'Il fait noir dans la mine, mais j’ai des yeux de chat.'
  ],
  forgeron: [
    'Il faut battre le fer tant qu’il est chaud. Moi aussi, après le café.',
    'Mon marteau a plus de muscles que moi.',
    'Tes armes brillent ? C’est moi qui les frotte.'
  ],
  marchande: [
    'Un prix d’ami ? Pour toi, c’est le prix d’ami d’un ami.',
    'Ma balance ne ment jamais. Moi, un tout petit peu.',
    'Tout se vend, même les nuages. Enfin, je crois.'
  ],
  porteur: [
    'De la mine au marchand, du marchand à la mine… je connais chaque caillou.',
    'Mon sac est lourd, mais mes histoires sont légères.'
  ],
  garde: ['Halte ! Ah, c’est toi. Passe, passe.', 'Rien à signaler, à part un nuage en forme de dragon.'],
  troupe: [
    'Gauche, droite, gauche… c’était quoi après ?',
    'Un jour, on partira en raid. En attendant, le mannequin souffre.',
    'Ce mannequin ne riposte jamais. C’est mon préféré.'
  ],
  libre: ['Je cherche du travail. La Mairie, c’est par où ?', 'Belle journée pour flâner sur l’île !']
};
// « tout à l'heure », « ce matin », « hier »… pour une ligne du journal
function parQuand(t) {
  const d = new Date(t),
    n = new Date(),
    h = (n - d) / 3.6e6;
  if (h < 2) return 'tout à l’heure';
  if (d.toDateString() === n.toDateString())
    return d.getHours() < 12 ? 'ce matin' : d.getHours() < 18 ? 'cet après-midi' : 'ce soir';
  return h < 48 ? 'hier' : '';
}
const parArt = k => {
  const a = (typeof ART === 'object' && ART[k]) || (CAT[k] ? CAT[k].n : '');
  return a ? a.charAt(0).toLowerCase() + a.slice(1) : 'un bâtiment';
};
// les nouvelles de l'île, maintenant
function parNouvelles() {
  const L = [];
  try {
    for (const p of (typeof PAST === 'object' && PAST.l) || []) {
      if (p.sorte === 'up' && p.B && CAT[p.B.t])
        L.push(
          parArt(p.B.t).replace(/^./, c => c.toUpperCase()) +
            ' peut passer au niveau ' +
            (lvOf(p.B) + 1) +
            ' : il ne manque que toi !'
        );
      else if (p.sorte === 'rec' && p.k === 'mine') L.push('La récolte de la mine est prête, passe la prendre !');
      else if (p.sorte === 'rec' && p.k === 'sanct') L.push('Le coffre du Sanctuaire t’attend aujourd’hui.');
      else if (p.sorte === 'rec' && p.k === 'taverne') L.push('À la Taverne, un défi réussi t’attend.');
      else if (p.sorte === 'rec' && p.B && CAT[p.B.t])
        L.push(parArt(p.B.t).replace(/^./, c => c.toUpperCase()) + ' a quelque chose pour toi.');
    }
  } catch (_) {}
  // le journal du crew (lobby/crew.js) : ce que les potes ont fait depuis hier
  try {
    const d = typeof CR === 'object' ? (CREW.on ? CR.v : CR.hv) : null,
      J = d && d.journal && typeof d.journal === 'object' ? Object.values(d.journal) : [],
      moi = typeof crewUid === 'function' ? crewUid() : '';
    for (const e of J.filter(e => e && +e.t > Date.now() - 36 * 3.6e6 && e.qui !== moi).slice(-6)) {
      const nom = typeof nmClean === 'function' ? nmClean(String(e.nom || '')) : String(e.nom || '').slice(0, 24),
        q = parQuand(+e.t);
      if (!nom) continue;
      if (e.quoi === 'visite') L.push(nom + ' a fait un tour sur l’île ' + q + '.');
      else if (e.quoi === 'don' && +e.n > 0)
        L.push(nom + ' a mis ' + Math.round(+e.n) + ' or dans la caisse ' + q + '.');
      else if (e.quoi === 'amel' && CAT[e.k]) L.push(nom + ' a amélioré ' + parArt(e.k) + ' ' + q + '.');
      else if (e.quoi === 'bati' && CAT[e.k]) L.push(nom + ' a bâti ' + q + ' : ' + CAT[e.k].n + '.');
    }
  } catch (_) {}
  try {
    const l = metLibres(metRep());
    if (l > 0)
      L.push(
        l > 1
          ? 'Il reste ' + l + ' habitants sans travail : la Mairie peut les placer.'
          : 'Un habitant attend du travail : passe à la Mairie !'
      );
  } catch (_) {}
  return L;
}
// la phrase de ce villageois : une nouvelle (une fois sur deux s'il y en a), une blague de son métier, ou un conseil ; jamais une des 6 dernières
function parPhrase(N) {
  const news = parNouvelles(),
    met = N.job ? N.job.k : 'libre',
    blagues = PBLAGUES[met] || PBLAGUES.libre,
    tire = L => {
      const ok = L.filter(t => !PAR.der.includes(t));
      return (ok.length ? ok : L)[Math.floor(Math.random() * (ok.length || L.length))];
    };
  // (le livre, lot 1) sur l'île d'essai : il te salue par ton pseudo, et ce qu'il dit dépend de ce qu'il sait de toi (lobby/vie-pnj.js)
  const vie = N.P && vieOn();
  if (vie) {
    const v = viePhrase(N);
    if (v) return v;
  }
  const r = Math.random();
  let t = news.length && r < 0.5 ? tire(news) : r < 0.78 ? tire(blagues) : tire(PCONSEILS);
  if (vie) t = 'Salut ' + viePseudo() + ' ! ' + t;
  else if (Math.random() < 0.3 && tHero && EL[tHero]) t = 'Salut ' + EL[tHero].hero + ' ! ' + t;
  PAR.der.push(t.replace(/^Salut [^!]+! /, ''));
  if (PAR.der.length > 6) PAR.der.shift();
  return t;
}
function parBulle() {
  if (!PAR.el) {
    PAR.el = document.createElement('div');
    PAR.el.id = 'parole';
    PAR.el.className = 'parole';
    PAR.el.hidden = true;
    ath.racine.insertBefore(PAR.el, ath.racine.firstChild); // sous les boutons de l'ATH, au-dessus du dessin
  }
  return PAR.el;
}
// à chaque image (lobby/habitants.js) : N = le villageois le plus proche à moins de 3,4 m (ou null)
function parTick(N, now) {
  const jeu =
      (typeof IleDesCinq === 'object' && IleDesCinq.ouvert) || (typeof DernierToit === 'object' && DernierToit.ouvert),
    vis = LB.on && !jeu && !lobOv() && !(typeof VITRINE === 'object' && VITRINE.ouverte) && !window.__noparole;
  if (PAR.N && (now > PAR.fin || !vis || Math.hypot(LB.x - PAR.N.x, LB.z - PAR.N.z) > 9)) {
    PAR.N = null;
    if (PAR.el) PAR.el.hidden = true;
  }
  if (!PAR.N && N && vis && now > PAR.next && now > (N.parT || 0)) {
    const el = parBulle();
    el.textContent = parPhrase(N);
    el.hidden = false;
    PAR.N = N;
    PAR.fin = now + 4800;
    PAR.next = now + 7000;
    N.parT = now + 45000;
  }
  if (!PAR.N || !PAR.el) return;
  const T = ath.taille(),
    q = lobProj(PAR.N.x, PAR.N.y + 2.15, PAR.N.z, T.w, T.h),
    on = !q.derriere && q.sx > 0 && q.sx < T.w && q.sy > 20 && q.sy < T.h;
  PAR.el.style.visibility = on ? '' : 'hidden';
  if (on) PAR.el.style.transform = 'translate(' + q.sx.toFixed(1) + 'px,' + q.sy.toFixed(1) + 'px)';
}
// quand un jeu s'ouvre, la boucle du lobby ne tourne plus : la bulle se cache d'ici
setInterval(() => {
  if (
    PAR.el &&
    !PAR.el.hidden &&
    (!LB.on ||
      (typeof IleDesCinq === 'object' && IleDesCinq.ouvert) ||
      (typeof DernierToit === 'object' && DernierToit.ouvert))
  ) {
    PAR.el.hidden = true;
    PAR.N = null;
  }
}, 300);
