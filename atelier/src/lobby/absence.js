// [lobby/absence.js] « Pendant ton absence » (absence, V17.3, chantier J ; contrat : docs/ABSENCE-CONTRAT.md, maquette portail-pa1).
// Une petite fenêtre au retour sur l'île (au chargement quand le serveur a répondu, au retour de l'appli au premier plan, en arrivant sur une autre île), SEULEMENT s'il y a du neuf depuis ce qui a déjà été montré :
//  - ce qu'ont fait les potes : le journal de l'île (iles/<code>/journal, écrit par journalNote de lobby/crew.js), sans mes propres lignes ;
//  - ce que le téléphone sait (chez soi seulement) : récoltes prêtes, défis réussis (pastCalc de lobby/pastilles.js), coffre du jour (sanctEtat, chantier S).
// 5 lignes au plus (les plus récentes d'abord, regroupées : « Max a mis 1 500 or dans la caisse, en 3 fois »), puis « + N autres ». Rien ne s'ouvre au-dessus d'un panneau ou d'une partie : on attend que l'île soit libre.
// Hors réseau : seulement ce que le téléphone sait. Le « déjà montré » est dans save.abs = { v : dernière activité, j : { code d'île : heure de la dernière ligne du journal vue }, p : { signature : 1 } (ce qui était prêt à récupérer à la dernière activité) }.
// Toucher une ligne « à récupérer » récupère tout de suite (pastRecuperer) ; la ligne du coffre ouvre la page de la série (sanctOuvrir) ; une ligne qui parle d'un bâtiment a le petit « Y aller › » (yaBouton, chantier Y).
const ABSMAX = 5,
  ABS = {
    pend: true, // il faut regarder s'il y a du neuf dès que l'île est libre
    min: 0, // pas avant (performance.now) : le temps que le reste se pose
    t1: 0, // l'heure (performance.now) où l'on a commencé à lire le journal : sans réponse au bout de 5 s, on ne montre que ce que le téléphone sait
    dep: 0, // l'heure de la dernière visite (activité)
    ctx: '',
    premier: false, // jamais joué avec ce système : ce qui est déjà prêt au tout premier chargement n'est pas du neuf (rien n'a été « manqué »)
    jr: null, // le journal lu sur le serveur pour cette demande : { code, J (objet, ou null s'il est vide), t (performance.now) } ; lire est en cours si lit
    lit: false,
    ouv: false,
    rows: []
  };
const absLire = () => {
    let a = save.abs;
    if (!a || typeof a !== 'object' || Array.isArray(a)) a = save.abs = {};
    if (!a.j || typeof a.j !== 'object' || Array.isArray(a.j)) a.j = {};
    if (!a.p || typeof a.p !== 'object' || Array.isArray(a.p)) a.p = {};
    if (!Number.isFinite(a.v)) a.v = 0;
    return a;
  },
  absNu = () => (typeof NUAGE === 'object' && NUAGE && NUAGE.actif ? NUAGE : null),
  absEsc = s => PORTAILMENU.esc(s),
  absNom = s => absEsc(nmClean(s) || 'Un pote');
// une réponse du serveur pour une île (appelée par crew.js quand ses données changent). Si l'on est là, sur l'île, appli au premier plan, et que la fenêtre n'attend rien :
// ce qui arrive en direct est vu, pas manqué (la marque avance). Le serveur ne rappelle pas quand rien n'a changé : le journal « frais » du retour est lu à part (absLit).
function absRecu(code) {
  if (!code || !absNu() || NUAGE.etat !== 'ok') return;
  if (ABS.pend || ABS.ouv || document.visibilityState === 'hidden' || !(typeof LB === 'object' && LB.on)) return;
  const S = absSource();
  if (!S || S === 'att' || S.code !== code || !S.v) return;
  const a = absLire(),
    m = absEntrees(S.v.journal).reduce((x, e) => Math.max(x, e.t), 0);
  if (m && (code in a.j || S.chez) && !(a.j[code] >= m)) a.j[code] = m;
}
function absDemande(min, dep) {
  ABS.pend = true;
  ABS.min = performance.now() + min;
  ABS.t1 = 0;
  ABS.jr = null; // le journal lu avant n'est plus frais
  if (dep !== undefined) ABS.dep = dep;
}
// ---------- l'île où l'on est : { code, v (ses données), chez } ; null = le salon d'un hôte (pas de code, pas de journal) ; 'att' = on y va
function absSource() {
  if (CREW.on) return { code: CREW.code, v: CR.v, chez: false };
  if (VISIT.on) return null;
  if (CR.away) return 'att';
  return { code: save.monCrew || '', v: CREW.home ? CR.hv : null, chez: true };
}
const absLibre = () =>
  typeof LB === 'object' &&
  LB.on &&
  !lobOv() &&
  document.visibilityState !== 'hidden' &&
  !jeuOuvert() &&
  !(typeof VITRINE === 'object' && VITRINE && VITRINE.ouverte) &&
  !PORTAILMENU.charge();
// ---------- les mots : bâtiments, temps, phrases
const ABN = {
    hall: ['le ', 'Hall des héros'],
    maison: ['la ', 'Maison'],
    musee: ['le ', 'Musée'],
    armes: ['l’', 'Arsenal'],
    marchand: ['le ', 'Marchand'],
    mine: ['la ', 'Mine d’étoiles'],
    taverne: ['la ', 'Taverne'],
    elem: ['le ', 'Hall des éléments']
  },
  absBat = k => (ABN[k] ? ABN[k][0] + '<b>' + ABN[k][1] + '</b>' : '<b>' + absEsc(CAT[k] ? CAT[k].n : k) + '</b>'),
  absNomBat = k => (ABN[k] ? ABN[k][1] : CAT[k] ? CAT[k].n : k),
  JOURS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'],
  MOIS = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
// « depuis hier, 23 h »
function absDepuis(t) {
  const d = new Date(t),
    n = new Date(),
    j0 = x => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime(),
    dj = Math.round((j0(n) - j0(d)) / 864e5),
    h = d.getHours() + ' h';
  if (Date.now() - t < 36e5) return 'depuis ' + Math.max(1, Math.round((Date.now() - t) / 6e4)) + ' min';
  if (dj <= 0) return 'depuis ' + h;
  if (dj === 1) return 'depuis hier, ' + h;
  if (dj < 7) return 'depuis ' + JOURS[d.getDay()] + ', ' + h;
  return 'depuis le ' + d.getDate() + ' ' + MOIS[d.getMonth()];
}
// « il y a 5 h »
function absIlYa(t) {
  const m = Math.max(0, Math.round((Date.now() - t) / 6e4));
  if (m < 2) return 'à l’instant';
  if (m < 60) return 'il y a ' + m + ' min';
  if (m < 1440) return 'il y a ' + Math.round(m / 60) + ' h';
  return 'il y a ' + Math.round(m / 1440) + ' j';
}
// ---------- le journal de l'île : les lignes valides, les plus récentes en dernier
function absEntrees(J0) {
  const J = J0 && typeof J0 === 'object' ? J0 : {},
    lim = Date.now() - 7 * 864e5,
    L = [];
  for (const id of Object.keys(J)) {
    const e = J[id];
    if (!e || typeof e !== 'object' || !JQUOI.includes(e.quoi) || !(+e.t > lim) || +e.t > Date.now() + 864e5) continue;
    L.push({
      id,
      qui: String(e.qui || ''),
      nom: nmClean(e.nom),
      quoi: e.quoi,
      t: +e.t,
      h: typeof e.h === 'string' ? e.h : '',
      k: typeof e.k === 'string' && CAT[e.k] ? e.k : '',
      l: Math.max(0, Math.min(9, +e.l || 0)),
      n: Math.max(0, +e.n || 0),
      m: e.m ? 1 : 0,
      cu: String(e.cu || ''),
      cn: nmClean(e.cn),
      x: e.x ? 1 : 0
    });
  }
  return L.sort((a, b) => a.t - b.t || (a.id < b.id ? -1 : 1));
}
// des lignes aux phrases : regroupées par pote et par sorte, la plus récente d'abord
function absGroupes(E, moi, chez) {
  const G = new Map();
  for (const e of E) {
    const mon = e.cu === moi, // une ligne qui parle de moi (je suis devenu adjoint)
      deco = e.quoi === 'bati' && e.k && !CAT[e.k].up && !e.m;
    if (e.qui === moi && !mon) continue;
    if ((e.quoi === 'bati' || e.quoi === 'amel') && !e.k) continue;
    const cle =
      e.quoi === 'adjoint' ? 'adjoint|' + e.cu : e.quoi === 'parti' ? 'parti|' + (e.cu || e.qui) : e.quoi + '|' + e.qui;
    const c = cle + (e.quoi === 'amel' || (e.quoi === 'bati' && !deco) ? '|' + e.k + e.m : deco ? '|deco' : '');
    let g = G.get(c);
    if (!g)
      G.set(
        c,
        (g = {
          e,
          quoi: e.quoi,
          qui: e.qui,
          nom: e.nom,
          k: e.k,
          m: e.m,
          n: 0,
          somme: 0,
          l: 0,
          t: 0,
          h: '',
          deco,
          mon,
          ks: []
        })
      );
    g.n++;
    g.somme += e.n;
    g.l = Math.max(g.l, e.l);
    g.t = Math.max(g.t, e.t);
    g.nom = e.nom || g.nom;
    g.h = e.h || g.h;
    g.k = e.k || g.k;
    g.e = e;
    if (deco && !g.ks.includes(e.k)) g.ks.push(e.k);
  }
  return [...G.values()].map(g => absPhrase(g, chez)).filter(Boolean);
}
const absEnFois = n => (n > 1 ? ', en ' + n + ' fois' : '');
// { html, marque, bat (le type de bâtiment dont on parle), t, h } d'un groupe
function absPhrase(g, chez) {
  const nom = '<b>' + absNom(g.e.quoi === 'parti' && g.e.cu ? g.e.cn : g.nom) + '</b>',
    crew = chez ? 'ton crew' : 'le crew';
  let html = '',
    marque = '',
    bat = '';
  switch (g.quoi) {
    case 'bati':
      if (g.m) html = nom + ' a posé sa <b>maison</b>';
      else if (g.deco)
        html = nom + ' a posé ' + (g.n > 1 ? '<b>' + g.n + '</b> décors' : '<b>' + absEsc(absNomBat(g.k)) + '</b>');
      else {
        html = nom + ' a bâti ' + absBat(g.k) + absEnFois(g.n);
        bat = g.k;
      }
      marque = 'new';
      break;
    case 'amel':
      html =
        nom + ' a amélioré ' + (g.m ? 'sa <b>maison</b>' : absBat(g.k)) + (g.l ? ' au niveau <b>' + g.l + '</b>' : '');
      marque = 'up';
      if (!g.m) bat = g.k;
      break;
    case 'don':
      html = nom + ' a mis <b>' + crewSep(g.somme) + ' or</b> dans la caisse' + absEnFois(g.n);
      marque = 'don';
      break;
    case 'rejoint':
      html = nom + ' a rejoint ' + crew;
      marque = 'new';
      break;
    case 'parti':
      html = g.e.x ? nom + ' a été retiré du crew' : nom + ' a quitté ' + crew;
      break;
    case 'adjoint':
      html = g.mon ? 'Tu es devenu <b>adjoint</b>' : '<b>' + absNom(g.e.cn) + '</b> est devenu <b>adjoint</b>';
      marque = 'new';
      break;
    case 'visite':
      html = nom + ' a visité ' + (chez ? 'ton île' : 'l’île') + (g.n > 1 ? ', ' + g.n + ' fois' : '');
      marque = 'new';
      break;
    default:
      return null;
  }
  return { html, marque, bat, t: g.t, h: g.h, qui: g.qui, quoi: g.quoi };
}
// ---------- ce que le téléphone sait : à récupérer (pastCalc), coffre du jour (sanctEtat)
function absTelephone(a) {
  const L = [];
  if (typeof pastCalc === 'function') {
    let P = [];
    try {
      P = pastCalc();
    } catch (_) {}
    for (const p of P) {
      // (fusion) le Sanctuaire s'appelle 'sanct' dans CAT : sa pastille est remplacée par la ligne du coffre du jour (plus bas), pas de doublon
      if (p.sorte !== 'rec' || p.ou !== 'bat' || !p.B || p.B.t === 'sanct' || p.B.t === 'sanctuaire') continue;
      let html;
      if (p.B.t === 'taverne')
        html = '<b>' + absEsc(p.phrase.replace(/^(\d+) /, '$1 ')) + '</b> : à récupérer à la <b>Taverne</b>';
      else if (p.B.t === 'mine' && /^\+\d+ or$/.test(p.phrase))
        html = 'Ta <b>mine</b> a récolté <b>' + absEsc(p.phrase.slice(1)) + '</b> : à récupérer';
      else if (p.B.t === 'carriere')
        html = 'Ta <b>Carrière</b> a récolté <b>' + absEsc(p.phrase.slice(1)) + '</b> : à récupérer'; // (ressources) « +180 Marbrufle »
      else html = absBat(p.B.t) + ' : <b>' + absEsc(p.phrase) + '</b>, à récupérer';
      // une réserve qui regrossit compte comme du neuf quand elle double (sinon un reste minuscule d'avant cacherait la récolte pleine)
      const sig = p.sig + (p.B.t !== 'taverne' && p.n > 1 ? ':' + Math.floor(Math.log2(p.n)) : '');
      L.push({ html, marque: 'rec', bat: p.B.t, B: p.B, sig, tel: 1, sous: 'prête à récupérer' });
    }
  }
  if (typeof chanAbsence === 'function') L.push(...chanAbsence()); // (ressources) « Ton chantier de la Taverne est fini »
  if (typeof sanctEtat === 'function') {
    let S = null;
    try {
      S = sanctEtat();
    } catch (_) {}
    if (S && S.pret) {
      const j = new Date();
      L.push({
        html: 'Ton <b>coffre du jour</b> est prêt' + (S.jour ? ' : jour <b>' + S.jour + '</b> sur 7' : ''),
        marque: 'rec',
        bat: 'sanctuaire',
        coffre: 1,
        tel: 1,
        sig: 'coffre:' + j.getFullYear() + '-' + j.getMonth() + '-' + j.getDate(),
        sous: 'à ouvrir'
      });
    }
  }
  return L;
}
// ce que le téléphone savait prêt à la dernière activité (save.abs.p) : une récolte prête qui n'y est pas est du neuf. Photographié à chaque pulsation de l'appli, quand elle passe en arrière-plan,
// et quand on récupère ; jamais pendant qu'on attend de montrer (sinon le neuf serait déjà « vu »). Rend vrai si la photo a changé
function absSnap(force) {
  if (!force && (ABS.pend || ABS.ouv)) return false;
  const a = absLire(),
    o = {};
  for (const r of absTelephone(a)) o[r.sig] = 1;
  const ch = JSON.stringify(Object.keys(o).sort()) !== JSON.stringify(Object.keys(a.p).sort());
  a.p = o;
  return ch;
}
// ---------- le calcul : ce qu'il y a de neuf. marque = vrai pour noter ce qui sera montré (comme déjà vu) ; tout = ignorer le « déjà vu » (le DEV, les tests)
function absCalc(S, tout, marque, J) {
  const a = absLire(),
    moi = crewUid(),
    jok = !!(S && S.code && J !== undefined),
    E = jok ? absEntrees(J) : [],
    vu = tout ? 0 : S && S.code && S.code in a.j ? +a.j[S.code] || 0 : S && !S.chez ? Infinity : 0,
    neufs = E.filter(e => e.t > vu),
    jrows = absGroupes(neufs, moi, !!(S && S.chez)).sort((x, y) => y.t - x.t),
    tel = S && S.chez && !(ABS.premier && !tout) ? absTelephone(a).filter(r => tout || !a.p[r.sig]) : [];
  const rows = tel.concat(jrows),
    maxT = E.reduce((m, e) => Math.max(m, e.t), 0);
  if (marque) {
    // ce qui est montré (ou compté dans « + N autres ») ne revient plus ; une île de crew vue pour la première fois ne montre rien : ce qui s'y est passé avant n'est pas du neuf
    let ch = false;
    if (jok && S.code) {
      const m = !(S.code in a.j) && !S.chez ? Math.max(maxT, Date.now()) : maxT;
      if (m && !(a.j[S.code] >= m)) {
        a.j[S.code] = m;
        ch = true;
      }
    }
    if (S && S.chez) {
      const o = absSnap(true);
      if (o) ch = true;
    }
    if (ch) persist();
  }
  return { rows, jrows, tel, E };
}
// ---------- l'image à gauche : le portrait du pote (selon son héros, sinon neutre), ou le bâtiment
const absPort = h => {
    const src = h && typeof HPHOTO === 'object' ? HPHOTO[h] : '';
    return src
      ? `<img class="ab-im" alt="" src="${src}">`
      : '<span class="ab-im ab-neutre"><svg viewBox="0 0 38 38" aria-hidden="true"><circle cx="19" cy="14" r="6.5" fill="#7fa4ad"/><path d="M6 36c1-8.5 6-12.5 13-12.5S31 27.5 32 36z" fill="#7fa4ad"/></svg></span>';
  },
  absImBat = k => {
    const C = CAT[k],
      col = C && /^#[0-9a-f]{6}$/i.test(C.col || '') ? C.col : '#cdb27a';
    return k === 'sanctuaire'
      ? '<span class="ab-im ab-bat"><svg viewBox="0 0 38 38" aria-hidden="true"><rect x="7" y="16" width="24" height="15" rx="3" fill="#b8892a" stroke="#6b4a10" stroke-width="2"/><path d="M7 20h24" stroke="#6b4a10" stroke-width="2"/><rect x="16" y="19" width="6" height="7" rx="1.5" fill="#ffcf5a" stroke="#6b4a10" stroke-width="1.5"/><path d="M7 16a12 8 0 0 1 24 0z" fill="#ffcf5a" stroke="#6b4a10" stroke-width="2"/></svg></span>'
      : `<span class="ab-im ab-bat"><svg viewBox="0 0 38 38" aria-hidden="true"><path d="M5 19L19 6l14 13z" fill="${col}" stroke="#10202a" stroke-width="2" stroke-linejoin="round"/><rect x="9" y="19" width="20" height="14" fill="${col}" fill-opacity=".72" stroke="#10202a" stroke-width="2"/><rect x="16" y="24" width="6" height="9" rx="1" fill="#10202a"/></svg></span>`;
  },
  // la marque : celle des pastilles ; le « + » doré de l'or mis dans la caisse a la même forme
  absMarque = m =>
    typeof ATH !== 'object' || !ATH.marque
      ? ''
      : m === 'don'
        ? ATH.marque('rec')
            .replace('>✓<', '>+<')
            .replace('data-mk="rec"', 'data-mk="don"')
            .replace('à récupérer', 'or dans la caisse')
        : m
          ? ATH.marque(m)
          : '';
// ---------- la fenêtre
function absLigne(r, i) {
  const ya =
      r.bat && typeof yaBouton === 'function' && r.bat !== 'sanctuaire' && r.bat !== 'sanct'
        ? (() => {
            try {
              return yaBouton({ t: r.bat }) || '';
            } catch (_) {
              return '';
            }
          })()
        : '',
    im = r.tel ? absImBat(r.bat) : absPort(r.h),
    act = r.tel;
  return (
    `<div class="ab-l${act ? ' ab-rec' : ''}" data-i="${i}"${act ? ' role="button" tabindex="0"' : ''}>${im}` +
    `<span class="ab-tx"><span class="ab-ph">${r.html}</span><small>${absEsc(r.sous || absIlYa(r.t))}</small></span>` +
    `<span class="ab-dr">${ya}${absMarque(r.marque)}</span></div>`
  );
}
function absOuvrirRows(rows, dep) {
  const vis = rows.slice(0, ABSMAX),
    reste = rows.length - vis.length,
    el = $('absV'),
    tJ = rows.filter(r => !r.tel).map(r => r.t),
    depuis = tJ.length || dep ? Math.min(dep || Infinity, tJ.length ? Math.min(...tJ) : Infinity) : 0;
  ABS.rows = vis;
  ABS.ouv = true;
  for (const id of LPAN) if (id !== 'absV') $(id).hidden = true;
  PORTAILMENU.ouvrir(
    el,
    {
      titre: 'Pendant ton absence',
      version: Number.isFinite(depuis) && depuis ? absDepuis(depuis) : '',
      ids: { fermer: 'absX', jouer: 'absOk' },
      jouer: { texte: 'OK', fait: absFermer },
      lignes: [],
      pages: {},
      largeur: 600,
      tic: () => SND.play('tick'),
      fermer: absFermer
    },
    ''
  );
  const L = el.querySelector('.pm-lignes');
  L.className = 'pm-lignes ab-lignes';
  L.innerHTML =
    vis.map(absLigne).join('') + (reste > 0 ? `<p class="ab-plus">+ ${reste} autre${reste > 1 ? 's' : ''}</p>` : '');
  L.querySelectorAll('.ab-l').forEach(n => {
    n.onclick = e => {
      if (e.target.closest('[data-ya]')) return;
      absToucher(+n.dataset.i, n);
    };
  });
  SND.play('tick');
}
function absFermer() {
  const el = $('absV');
  if (el) el.hidden = true;
  ABS.ouv = false;
}
// toucher une ligne « à récupérer » : on récupère tout de suite (les gains volent) ; le coffre : la page de la série
function absToucher(i, n) {
  const r = ABS.rows[i];
  if (!r || !r.tel || n.classList.contains('ab-fait')) return;
  if (r.coffre) {
    absFermer();
    if (typeof sanctOuvrir === 'function') sanctOuvrir();
    return;
  }
  if (typeof pastRecuperer === 'function' && pastRecuperer(r.B)) {
    absSnap(true);
    n.classList.add('ab-fait');
    const s = n.querySelector('small');
    if (s) s.textContent = 'récupéré';
    ABS.rows[i] = Object.assign({}, r, { fait: 1 });
  }
}
// ouvrir la fenêtre à la main (le DEV, les tests) : tout ce qu'il y a (le « déjà vu » est ignoré et rien n'est noté), ou la liste donnée
function absOuvrir(liste) {
  const S = absSource();
  const C = Array.isArray(liste)
    ? { rows: liste }
    : S && S !== 'att'
      ? absCalc(S, true, false, S.v && absNu() && NUAGE.etat === 'ok' ? S.v.journal || null : undefined)
      : { rows: [] };
  if (!C.rows.length) return false;
  absOuvrirRows(C.rows, ABS.dep);
  return true;
}
// ---------- le moment : à chaque demi-seconde, si on attend de montrer et que l'île est libre
function absTick() {
  if (window.__noabs) return; // les pages de test n'ont pas la fenêtre, sauf runabsence (window.__noabs = false) : elle s'ouvrirait en plein milieu des autres tests
  const ctx = CREW.on ? 'c:' + CREW.code : VISIT.on ? 'v' : CR.away ? ABS.ctx || 'h' : 'h';
  if (ctx !== ABS.ctx) {
    if (ABS.ctx && ctx !== 'v') absDemande(1200); // une autre île : ce qui s'y est passé depuis ma dernière visite
    ABS.ctx = ctx;
  }
  if (!ABS.pend || ABS.ouv) return;
  const now = performance.now();
  if (now < ABS.min || !absLibre()) return;
  const S = absSource();
  if (S === 'att') return;
  if (!S) {
    ABS.pend = false;
    return;
  }
  // le journal de l'île, lu sur le serveur (sans réseau, ou si le serveur ne répond pas en 5 s : seulement ce que le téléphone sait)
  let J;
  if (S.code && absNu() && NUAGE.etat !== 'hors') {
    if (!ABS.jr || ABS.jr.code !== S.code || now - ABS.jr.t > 30000) {
      if (!ABS.t1) ABS.t1 = now;
      if (!ABS.lit && now - ABS.t1 < 5000) absLit(S.code);
      if (now - ABS.t1 < 5000) return;
      ABS.jr = null;
    } else J = ABS.jr.J;
  }
  ABS.pend = false;
  ABS.jr = null;
  const C = absCalc(S, false, true, J);
  if (S.chez) ABS.premier = false;
  if (C.rows.length) absOuvrirRows(C.rows, ABS.dep);
}
// lire le journal sur le serveur (une lecture de ce seul chemin) ; hors réseau, la lecture rend la copie du téléphone : l'état dit alors « hors » et on ne s'en sert pas
async function absLit(code) {
  ABS.lit = true;
  try {
    const J = await NUAGE.lire('iles/' + code + '/journal');
    if (NUAGE.etat === 'ok' && absSource() && absSource().code === code) {
      ABS.jr = { code, J: J && typeof J === 'object' ? J : null, t: performance.now() };
      if (CREW.home && code === save.monCrew && typeof journalElague === 'function' && NUAGE.etat === 'ok')
        journalElague(code, J); // le chef efface ce qui a plus de 7 jours
    }
  } catch (_) {}
  ABS.lit = false;
}
// au démarrage : la dernière activité d'avant ; ensuite elle est tenue à jour (et gardée quand l'appli passe en arrière-plan)
{
  const a = absLire();
  ABS.dep = a.v || 0;
  ABS.premier = !a.v;
  a.v = Date.now();
  absDemande(1500);
  setInterval(absTick, 500);
  setInterval(() => {
    if (document.visibilityState !== 'hidden') {
      absLire().v = Date.now();
      absSnap();
    }
  }, 20000);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') {
      absLire().v = Date.now();
      absSnap();
      ABS.dep = absLire().v;
      ABS.hid = true;
      try {
        persist();
      } catch (_) {}
    } else if (ABS.hid) {
      ABS.hid = false;
      absDemande(300, ABS.dep);
    }
  });
  // « Y aller › » d'une ligne : la fenêtre se ferme, le chemin guide (le chantier Y lance yAller lui-même)
  const yaFin = e => {
    if (ABS.ouv && e.target && e.target.closest && e.target.closest('#absV [data-ya]')) setTimeout(absFermer, 0);
  };
  window.addEventListener('click', yaFin, true);
  window.addEventListener('pointerup', yaFin, true);
}
