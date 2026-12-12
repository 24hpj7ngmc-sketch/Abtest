// [lobby/vie-pnj.js] (le livre, lot 1) Ce qui se voit sur les villageois, et ce qu'ils disent. La table des chiffres est dans lobby/vie-village.js (VIE_T).
// La boucle des habitants (lobby/habitants.js : pnjTick) appelle : vieTick (une fois par image : les règles lentes, deux fois par seconde), viePnj (par villageois, avant qu'il bouge :
// fuir, suivre, danser, sa vitesse), viePose (après sa pose de marche : la démarche selon l'humeur, le salut, les bras croisés de celui qui boude, le sursaut, la petite marque au-dessus de sa tête).
// lobby/paroles.js demande sa phrase à viePhrase : il te salue par ton pseudo, et ce qu'il dit dépend de ce qu'il sait de toi.
const VVR = { k: 1, dos: false, fuit: false, danse: false, ecoute: false, muet: false }; // ce que viePnj rend (le même objet à chaque fois)
// ---- les phrases
const VIE_DIT = {
  premier: [
    'Bonjour ! Tu dois être {moi}. Moi, c’est {nom}, {metier}.',
    'Ah, {moi} ! On m’a parlé de toi. Je suis {nom}, {metier}.',
    'Enchanté{e}, {moi} ! {nom}, {metier}, pour te servir.'
  ],
  salut: [
    ['{moi}…', 'Encore toi, {moi}.', 'Qu’est-ce que tu veux, {moi} ?'], // se méfie
    ['Bonjour, {moi}.', 'Tiens, {moi}.', 'Salut, {moi}.'], // te connaît à peine
    ['Salut {moi} !', 'Bonjour {moi} ! Ça va ?', 'Ah, {moi} ! Content{e} de te voir.'], // t'aime bien
    ['{moi} ! Quelle joie !', 'Mon ami{e} {moi} ! Viens par là.', 'Salut {moi} ! Tu tombes bien.'], // ami
    ['{moi} ! Tu es de la famille, ici.', 'Voilà {moi} ! Ma journée est belle.', '{moi} ! Je pensais justement à toi.'] // famille
  ],
  boude: ['…', 'Hmpf.', 'Je ne te parle plus, {moi}.', 'Tu m’as frappé{e}, {moi}. Laisse-moi.', 'Va-t’en.'],
  coup: [
    'Aïe ! Ça va pas, {moi} ?!',
    'Hé ! Qu’est-ce qui te prend ?',
    'Au secours ! {moi} me frappe !',
    'Ouille ! Je le dirai à tout le village !'
  ],
  peur: [
    'Ne me frappe pas, {moi} !',
    'Voilà la brute ! Sauve qui peut !',
    'Au secours, c’est {moi} !',
    'N’approche pas !'
  ],
  rumeur: [
    'Il paraît que tu as frappé {autre}. Ce n’est pas joli, {moi}.',
    'On raconte que tu as tapé {autre}… J’espère que c’est faux.',
    '{autre} m’a tout dit, {moi}. Tu devrais aller t’excuser.'
  ],
  temoin: ['J’ai tout vu, {moi} !', 'Tu as frappé {autre} ! Devant tout le monde !', 'Laisse {autre} tranquille !'],
  pardon: [
    'Bon… ça va pour cette fois, {moi}.',
    'D’accord, {moi}. On oublie. Mais ne recommence pas.',
    'Merci, {moi}. Je te pardonne.'
  ],
  platAime: [
    '{plat} ! Mon plat préféré ! Merci, {moi} !',
    'Oh, {plat} ! Comment as-tu deviné, {moi} ?',
    '{plat}… Tu me gâtes, {moi} !'
  ],
  platAutre: ['{plat} ? C’est gentil, {moi}, merci.', 'Merci pour {plat}, {moi}. Ça cale.', 'Oh, merci {moi}.'],
  souvenirPlat: ['Ton plat de l’autre jour, quel régal !', 'Je repense encore à ce que tu m’as offert. Merci !'],
  decorVu: [
    'Tu as vu ? Il y a {decor} près de chez moi. J’adore !',
    'Depuis qu’il y a {decor} près de chez moi, je dors mieux.'
  ],
  envie: [
    'Si seulement il y avait {decor} près de chez moi…',
    'Je rêve de {plat}. La Taverne en fait, tu sais.',
    'Vivement {fete} ! C’est ma fête préférée.',
    'Tu sais ce qui me ferait plaisir ? {plat}.'
  ],
  fete: [
    'Quelle fête, {moi} ! Viens danser !',
    'Écoute cette musique, {moi} !',
    'Ce soir, on danse jusqu’au bout de la nuit !',
    'Vive la fête, et vive {moi} !'
  ],
  feteAimee: ['{fete} ! Ma fête préférée ! Merci {moi} !'],
  content: [
    'Il fait bon vivre ici, {moi}.',
    'Le village est heureux en ce moment. C’est un peu grâce à toi.',
    'Bien mangé, bien logé : que demander de plus ?',
    'Tu as vu comme tout le monde sourit ?'
  ],
  grognon: {
    repas: ['On mange mal en ce moment, {moi}. La Taverne ne suit plus.', 'Encore de la soupe froide…'],
    logis: ['Ma maison tombe en ruine, {moi}. Tu as vu le Palais ?', 'On ne peut pas dire que ce soit joli, par ici.'],
    serre: ['On est trop serrés, {moi}. Il faudrait plus de place.', 'Trois dans la même chambre. Tu imagines ?'],
    travail: ['Du travail, du travail… On ne souffle jamais, ici.', 'Je n’ai pas eu un jour de repos, {moi}.'],
    attaque: [
      'Ces bébés dragons… Je n’ose plus sortir.',
      'Tu as vu les flammes, l’autre jour ? Qui nous protège, {moi} ?'
    ],
    coup: ['Des villageois se font frapper, maintenant. Où va-t-on ?', 'On n’est plus en sécurité ici.'],
    brute: ['On raconte des choses sur toi, {moi}…'],
    rale: ['Chasser un visiteur ! Ce n’est pas notre village, ça.'],
    autre: ['Bof.', 'Ça pourrait aller mieux, {moi}.', 'Pff…']
  },
  sifflet: [
    'Triiit ! Halte-là, {moi} !',
    'Triiit ! On ne frappe pas les villageois !',
    'Triiit ! Je t’ai à l’œil, {moi}.'
  ],
  aide: ['Tu m’aides ? Hmpf… continue.', 'Bon. Tiens ça. Et tais-toi.'],
  metier: ['Tu as un travail pour moi ? Merci, {moi}.']
};
const VIE_UN = {
  fleurs: 'des fleurs',
  lanterne: 'une lanterne',
  fontaine: 'une fontaine',
  statue: 'une statue',
  arbre: 'un arbre',
  banniere: 'une bannière',
  champi: 'des champignons',
  buisson: 'un buisson',
  palmier: 'un palmier',
  astre: 'un astrolabe'
};
const vieUnDecor = k => VIE_UN[k] || (CAT[k] ? CAT[k].n.toLowerCase() : 'un décor');
// remplit les { } d'une phrase pour cette personne
function vieTexte(t, p, o) {
  o = o || {};
  const F = VIE_T.fetes[o.fete || p.g[2]];
  return t
    .replace(/\{moi\}/g, viePseudo())
    .replace(/\{nom\}/g, p.n)
    .replace(/\{metier\}/g, vieMetier(p))
    .replace(/\{e\}/g, vieE(p))
    .replace(/\{autre\}/g, o.autre || 'quelqu’un')
    .replace(/\{plat\}/g, VIE_T.plats[o.plat || p.g[0]].un)
    .replace(/\{decor\}/g, vieUnDecor(p.g[1]))
    .replace(/\{fete\}/g, 'la ' + F.n.charAt(0).toLowerCase() + F.n.slice(1))
    .replace(/^./, c => c.toUpperCase());
}
// la phrase de ce villageois quand tu passes près de lui (lobby/paroles.js) ; null : la phrase d'avant
function viePhrase(N) {
  const p = N && N.P;
  if (!p || !vieOn()) return null;
  const m = vieMem(p),
    now = Date.now(),
    hu = vieHumeur(),
    dit = (L, o) => vieTexte(vieTire(L), p, o);
  if (vieBoude(p)) return dit(VIE_DIT.boude);
  if (vieBrute()) return dit(VIE_DIT.peur);
  // (le livre, lot 2) sa demande ou un rappel de sa quête ; le mot qui court au village (« Hic ! »)
  const q = (m.vu && qtPhrase(N)) || (m.vu && qtTic());
  if (q) return q;
  if (!m.vu) {
    m.vu = now;
    m.j = vieJour();
    vieAmitie(p, VIE_T.amitie.parler);
    persist();
    return dit(VIE_DIT.premier);
  }
  if ((m.r || 0) > now && m.rq && Math.random() < 0.7) return dit(VIE_DIT.rumeur, { autre: m.rq });
  // le bonjour du jour : il compte une fois par jour
  if (m.j !== vieJour()) {
    m.j = vieJour();
    vieAmitie(p, VIE_T.amitie.parler);
    persist();
  }
  const pal = Math.max(1, viePalier(m.a || 0)) - 1, // 0 se méfie … 4 famille
    salut = dit(VIE_DIT.salut[Math.min(4, pal)]);
  if (pal === 0) return salut;
  let suite = '';
  const r = Math.random();
  if (typeof vieFeteOn === 'function' && vieFeteOn())
    suite = dit(vieFete().th === p.g[2] && r < 0.5 ? VIE_DIT.feteAimee : VIE_DIT.fete, { fete: vieFete().th });
  else if (m.d && m.d[0] === 'plat' && now - m.d[1] < 48 * 3.6e6 && r < 0.3) suite = dit(VIE_DIT.souvenirPlat);
  else if (hu.etat === 0 && r < 0.75) {
    const k = hu.moins.length ? hu.moins[0][2] : 'autre';
    suite = dit(VIE_DIT.grognon[k] || VIE_DIT.grognon.autre);
  } else if (hu.etat === 2 && r < 0.4) suite = dit(VIE_DIT.content);
  else if (r < 0.55) suite = vieDecorPres(p) ? dit(VIE_DIT.decorVu) : dit(VIE_DIT.envie);
  else return null; // une nouvelle, une blague de son métier ou un conseil, comme avant : paroles.js y met « Salut <pseudo> ! »
  return suite.includes(viePseudo()) ? suite : salut + ' ' + suite;
}
// une bulle tout de suite au-dessus de lui (un coup, un merci, un sifflet), sans attendre son tour
function vieBulle(N, texte, ms) {
  if (!N || typeof parBulle !== 'function' || window.__noparole) return;
  const el = parBulle(),
    now = performance.now();
  el.textContent = texte;
  el.hidden = false;
  PAR.N = N;
  PAR.fin = now + (ms || 3600);
  PAR.next = now + (ms || 3600) + 2500;
  N.parT = now + 12000;
  VV.bulle = texte; // (tests)
}
// le villageois le plus proche de toi (à moins de r mètres)
function vieProche(r, filtre) {
  let b = null,
    bd = r || 6;
  for (const N of PAY.pnj) {
    if (!N.P || (filtre && !filtre(N))) continue;
    const d = Math.hypot(LB.x - N.x, LB.z - N.z);
    if (d < bd && N.g.visible) {
      bd = d;
      b = N;
    }
  }
  return b;
}
// ---- les règles lentes (deux fois par seconde)
function vieTick(dt, now) {
  if (now - (VV.t || 0) < 500) return;
  const pas = Math.min(2, (now - (VV.t || now)) / 1000);
  VV.t = now;
  if (!vieOn()) {
    if (VFE.g) vieFeteOter(); // (en visite, bouton éteint) le décor de la fête ne reste pas
    return;
  }
  const s = vieS(),
    A = VIE_T.amitie,
    C = VIE_T.coups,
    hu = vieHumeur(),
    brute = vieBrute(),
    nuit = typeof rnVieNuit === 'function' && rnVieNuit();
  vieHabitants();
  // un nouveau venu annoncé par son nom
  if (VV.arrive) {
    const L = vieGens('h'),
      p = L[L.length - 1];
    if (p && !vieMem(p).vu && vieN(p)) {
      VV.arrive = 0;
      vieDire(p.n + ' s’installe au village', 'new');
    }
  }
  // la rumeur : ses voisins (collègues, maisons voisines) apprennent le coup après quelques minutes
  if (Array.isArray(s.rum) && s.rum.length) {
    const t = Date.now();
    for (const r of s.rum.filter(r => t >= r.t)) {
      const v = s.h[r.p];
      if (v)
        for (const p of vieGens())
          if (p !== v && vieVoisins(p, v) && !vieBoude(p)) {
            const m = vieMem(p);
            if ((m.r || 0) < t) vieAmitie(p, A.temoin);
            m.r = t + C.boude * 3.6e6;
            m.rq = v.n;
          }
    }
    s.rum = s.rum.filter(r => t < r.t);
    persist();
  }
  for (const N of PAY.pnj) {
    const p = N.P;
    if (!p) continue;
    const m = vieMem(p),
      dp = Math.hypot(LB.x - N.x, LB.z - N.z);
    // son décor préféré vient d'être posé près de chez lui
    if (!m.dec && N.g.visible && vieDecorPres(p)) {
      m.dec = 1;
      vieAmitie(p, A.decorAime, 'decor');
      vieDire(
        p.n +
          ' a vu ' +
          vieUnDecor(p.g[1]) +
          ' près de chez ' +
          (p.t === 1 ? 'elle' : 'lui') +
          ' : ' +
          (p.t === 1 ? 'elle' : 'il') +
          ' est ravi' +
          vieE(p),
        'new'
      );
      VV.hu = null;
      persist();
    }
    // la brute : ils te fuient
    if (brute && !N.fixe && dp < C.fuiteBrute && LB.on && !(N.vf > now)) {
      N.vf = now + 2600;
      if (dp < 5 && now > (VV.peurT || 0)) {
        VV.peurT = now + 6000;
        vieBulle(N, vieTexte(vieTire(VIE_DIT.peur), p), 2400);
      }
    }
    // la quête de pardon, « l'aider à son travail » : rester à ses côtés pendant qu'il travaille
    if (m.q && vieBoude(p) && p.j !== 'libre' && dp < C.aiderDist && LB.on && !(N.vf > now) && vieAuTravail(N)) {
      m.q.aide = (m.q.aide || 0) + pas;
      VV.aide = { p, t: now };
      if (m.q.aide >= C.aider) viePardon(p, 'aide');
      else if (!m.q.dit) {
        m.q.dit = 1;
        vieBulle(N, vieTexte(vieTire(VIE_DIT.aide), p), 2600);
      }
    }
    // « lui trouver un travail » (celui qui n'a pas de métier) : la Mairie lui donne un poste
    if (m.q && vieBoude(p) && m.q.j === 'libre' && p.j !== 'libre') viePardon(p, 'metier');
  }
  // un village content se salue : deux villageois qui se croisent lèvent la main
  if (hu.etat === 2 && !brute) {
    const L = PAY.pnj.filter(N => N.P && !N.fixe && N.g.visible && N.w > 0.5 && !vieBoude(N.P) && !(N.vsalT > now));
    for (let i = 0; i < L.length; i++)
      for (let j = i + 1; j < L.length; j++) {
        const a = L[i],
          b = L[j];
        if (Math.hypot(a.x - b.x, a.z - b.z) < 2.6 && !(a.vsalT > now) && !(b.vsalT > now)) {
          a.vsal = b.vsal = now + 1500;
          a.vsalT = b.vsalT = now + 20000;
          a.vsalQ = b;
          b.vsalQ = a;
          a.wait = Math.max(a.wait, 1.3);
          b.wait = Math.max(b.wait, 1.3);
        }
      }
  }
  if (typeof vieFeteTick === 'function') vieFeteTick(now, nuit);
  if (typeof vieEncartTick === 'function') vieEncartTick();
}
// deux voisins : le même métier (des collègues) ou le même coin du village (leurs maisons se touchent)
function vieVoisins(a, b) {
  if (a.j === b.j && a.j !== 'libre') return true;
  const ca = vieChez(a),
    cb = vieChez(b);
  return !!ca && !!cb && Math.hypot(ca.x - cb.x, ca.z - cb.z) < 1;
}
// est-il en train de faire son métier ? (au poste, à l'entraînement, en ronde, en tournée)
function vieAuTravail(N) {
  const k = N.P && N.P.j;
  if (!k || k === 'libre') return false;
  if (N.fixe || k === 'garde' || k === 'veille' || k === 'porteur') return true;
  return !!N.geste && N.wait > 0 && N.etat === 'travail';
}
// ---- avant qu'il bouge (pnjTick) : rend sa vitesse (k), s'il te tourne le dos (dos), s'il fuit (fuit), s'il danse (danse)
function viePnj(N, dt, t, dp, now) {
  const V = VVR,
    p = N.P,
    hu = vieHumeur();
  V.k = hu.etat === 0 ? 0.72 : hu.etat === 2 ? 1.12 : 1;
  V.dos = vieBoude(p);
  V.fuit = V.danse = V.ecoute = false;
  V.muet = false;
  if (N.fixe) return V;
  if (N.vf > now) {
    // il fuit : droit devant, loin de toi
    const dx = N.x - LB.x,
      dz = N.z - LB.z,
      d = Math.hypot(dx, dz) || 1;
    N.path = null;
    N.wait = 0;
    N.tx = N.x + (dx / d) * 7;
    N.tz = N.z + (dz / d) * 7;
    N.stuck = 0;
    N.geste = null;
    V.k = VIE_T.coups.fuiteV / (N.sp || 1.4);
    V.fuit = true;
    V.dos = false;
    N.vfui = 1;
  } else if (N.vfui) {
    // la fuite est finie : il reprend sa vie
    N.vfui = 0;
    N.wait = 1.5 + Math.random() * 2;
  } else if (N.vsuit > now) {
    // un garde te suit, à trois pas
    const dx = LB.x - N.x,
      dz = LB.z - N.z,
      d = Math.hypot(dx, dz) || 1;
    N.path = null;
    N.geste = null;
    if (d > 3.2) {
      N.wait = 0;
      N.tx = LB.x - (dx / d) * 2.6;
      N.tz = LB.z - (dz / d) * 2.6;
      N.stuck = 0;
    } else N.wait = Math.max(N.wait, 0.3);
    V.k = 2.3 / (N.sp || 1);
    N.vsui = 1;
  } else if (N.vsui) {
    N.vsui = 0;
    N.wait = 1;
  } else if (typeof vieFeteDanse === 'function' && vieFeteDanse(N, dt, t, now)) V.danse = true;
  else if (qtPnj(N, dt, t, now)) V.ecoute = true; // (le livre, lot 2) la barde joue : il va l'écouter (lobby/quetes-monde.js)
  return V;
}
// reste-t-il dehors la nuit ? (la fête, un garde qui te suit, quelqu'un qui fuit)
function vieDehors(N) {
  if (!vieOn() || !N.P) return false;
  const now = performance.now();
  return N.vf > now || N.vsuit > now || (typeof vieFeteOn === 'function' && vieFeteOn() && N.fd !== undefined);
}
// ---- la petite marque au-dessus de la tête : il boude (gribouillis), il a peur (!), il est touché (étoile), il danse (note), il te remercie (cœur), il siffle
const VIE_MARQUES = {};
function vieMarqueTex(k) {
  if (VIE_MARQUES[k]) return VIE_MARQUES[k];
  if (k[0] === 'q') return (VIE_MARQUES[k] = qtMarqueTex(k)); // (le livre, lot 2) les marques de quête (lobby/quetes-monde.js)
  const cv = document.createElement('canvas');
  cv.width = cv.height = 64;
  const c = cv.getContext('2d'),
    C = CHARTE.C;
  c.lineCap = c.lineJoin = 'round';
  if (k === 'boude') {
    // un nuage sombre et son gribouillis
    c.fillStyle = 'rgba(40,30,24,.92)';
    for (const [x, y, r] of [
      [22, 34, 13],
      [36, 28, 15],
      [46, 36, 11],
      [30, 40, 12]
    ]) {
      c.beginPath();
      c.arc(x, y, r, 0, 7);
      c.fill();
    }
    c.strokeStyle = C.texte;
    c.lineWidth = 3.2;
    c.beginPath();
    for (let i = 0; i < 40; i++) {
      const a = i * 0.55,
        r = 2 + i * 0.28;
      c.lineTo(34 + Math.cos(a) * r, 34 + Math.sin(a) * r * 0.8);
    }
    c.stroke();
  } else if (k === 'peur' || k === 'sifflet') {
    c.fillStyle = k === 'peur' ? C.rouge : C.lavande;
    c.beginPath();
    c.arc(32, 32, 24, 0, 7);
    c.fill();
    c.fillStyle = C.texte;
    c.beginPath();
    c.moveTo(27, 14);
    c.lineTo(37, 14);
    c.lineTo(34.5, 38);
    c.lineTo(29.5, 38);
    c.fill();
    c.beginPath();
    c.arc(32, 46, 4, 0, 7);
    c.fill();
  } else if (k === 'coup') {
    c.fillStyle = '#ffd76a';
    c.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = (i * Math.PI) / 5 - 1.57,
        r = i % 2 ? 11 : 27;
      c.lineTo(32 + Math.cos(a) * r, 32 + Math.sin(a) * r);
    }
    c.fill();
  } else if (k === 'note') {
    c.fillStyle = c.strokeStyle = C.texte;
    c.lineWidth = 4;
    c.beginPath();
    c.ellipse(22, 46, 8, 6, -0.4, 0, 7);
    c.ellipse(46, 40, 8, 6, -0.4, 0, 7);
    c.fill();
    c.beginPath();
    c.moveTo(29, 45);
    c.lineTo(29, 14);
    c.lineTo(53, 9);
    c.lineTo(53, 39);
    c.stroke();
    c.lineWidth = 7;
    c.beginPath();
    c.moveTo(29, 17);
    c.lineTo(53, 12);
    c.stroke();
  } else {
    // cœur
    c.fillStyle = '#ff7a8a';
    c.beginPath();
    c.moveTo(32, 54);
    c.bezierCurveTo(4, 34, 12, 10, 32, 24);
    c.bezierCurveTo(52, 10, 60, 34, 32, 54);
    c.fill();
  }
  return (VIE_MARQUES[k] = new THREE.CanvasTexture(cv));
}
function vieMarque(N, k, t) {
  if (!k) {
    if (N.em) N.em.visible = false;
    return;
  }
  if (!N.em) {
    N.em = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, depthWrite: false, fog: false }));
    N.em.userData.rnSans = 1;
    N.g.add(N.em);
  }
  if (N.emK !== k) {
    N.emK = k;
    N.em.material.map = vieMarqueTex(k);
    N.em.material.needsUpdate = true;
  }
  const s = k === 'boude' ? 0.62 : 0.5;
  N.em.visible = true;
  N.em.scale.set(s, s, 1);
  N.em.position.set(0, 2.25 + 0.05 * Math.sin(t * 3 + N.ph), 0);
}
// ---- après la pose de marche et le geste de travail (pnjTick) : ce que l'humeur, la bouderie, la peur ou la fête changent à sa silhouette
function viePose(N, t, V, now) {
  const nd = N.g.userData.nodes,
    aR = nd.armR,
    aL = nd.armL,
    lL = nd.legL,
    lR = nd.legR,
    c = nd.corps,
    e = vieHumeur().etat,
    travaille = N.geste && (N.fixe || N.wait > 0);
  let marque = '';
  if (V.danse) {
    vieFetePose(N, t, nd);
    marque = N.fd % 3 === 0 ? 'note' : '';
  } else if (N.vsaut > now) {
    // touché : il sursaute, les bras en l'air
    const u = 1 - (N.vsaut - now) / 550;
    N.g.position.y += Math.sin(u * Math.PI) * 0.42;
    aR.rotation.x = aL.rotation.x = 2.9;
    aR.rotation.z = -0.3;
    aL.rotation.z = 0.3;
    c.rotation.x = -0.2;
    marque = 'coup';
  } else if (V.fuit) {
    // il court, penché, les bras au ciel
    c.rotation.x = 0.28;
    aR.rotation.x = 2.7 + 0.35 * Math.sin(t * 17 + N.ph);
    aL.rotation.x = 2.7 + 0.35 * Math.sin(t * 17 + N.ph + 2);
    lL.rotation.x *= 1.5;
    lR.rotation.x *= 1.5;
    marque = 'peur';
  } else if (N.vsiffle > now) {
    // le garde siffle : la main à la bouche
    aL.rotation.x = 2.1;
    aL.rotation.z = -0.5;
    marque = 'sifflet';
  } else if (N.vmerci > now) {
    aR.rotation.x = 2.6;
    aR.rotation.z = 0.35 * Math.sin(t * 11);
    N.g.position.y += Math.abs(Math.sin(t * 9)) * 0.07;
    marque = 'coeur';
  } else if (V.dos && !travaille) {
    // il boude : bras croisés, menton levé, il tape du pied
    aR.rotation.x = 1.05;
    aR.rotation.z = -0.85;
    aL.rotation.x = 1.05;
    aL.rotation.z = 0.85;
    c.rotation.x = -0.09;
    if (N.w < 0.2) lR.rotation.x = 0.16 * Math.max(0, Math.sin(t * 7 + N.ph));
    marque = 'boude';
  } else if (N.vsal > now) {
    // il salue celui qu'il croise
    aR.rotation.x = 2.75;
    aR.rotation.z = 0.4 * Math.sin(t * 12 + N.ph);
  } else if (!travaille) {
    if (e === 0) {
      // grognon : il traîne les pieds, le dos rond, les bras ballants
      const w = N.w;
      c.rotation.x += 0.2;
      aR.rotation.x = aR.rotation.x * 0.25 - 0.12;
      aL.rotation.x = aL.rotation.x * 0.25 - 0.12;
      lL.rotation.x *= 0.55;
      lR.rotation.x *= 0.55;
      N.g.position.y -= 0.03 * w;
    } else if (e === 2) {
      // content : le pas qui rebondit, les bras qui balancent
      N.g.position.y += Math.abs(Math.sin(t * 6 + N.ph)) * 0.06 * N.w;
      aR.rotation.x *= 1.35;
      aL.rotation.x *= 1.35;
      c.rotation.x -= 0.04;
    }
  }
  if (V.dos && travaille) marque = 'boude';
  // (le livre, lot 2) il écoute la barde ; sinon, la marque de sa quête : « ! » il en propose une, « … » tu la fais, « ? » reviens le voir
  if (!marque && V.ecoute && qtPosePnj(N, t, nd)) marque = 'note';
  if (!marque) marque = qtMarque(N);
  vieMarque(N, marque, t);
}
// le lot éteint (bouton DEV, remise à zéro) : plus rien du lot à l'écran
function vieEteindre() {
  for (const N of (typeof PAY === 'object' && PAY.pnj) || []) {
    if (N.em) N.em.visible = false;
    N.vf = N.vsuit = N.vsal = N.vsaut = 0;
    delete N.fd;
    if (!vieOn()) N.P = null;
  }
  if (typeof vieFeteOter === 'function') vieFeteOter();
  if (typeof vieEncartTick === 'function') vieEncartTick();
  if (typeof vieFicheFermer === 'function') vieFicheFermer();
}
