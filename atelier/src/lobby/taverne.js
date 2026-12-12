// [lobby/taverne.js] La taverne et ses défis ; le panneau du renom ; dans la Taverne où l'on entre, le tableau des défis, le mur des records et les trophées (tavVue, tavTick).
// ---- taverne : trois défis en cours, qui avancent à chaque partie. On vient y chercher la récompense ; un nouveau défi prend la place.
// LES DÉFIS COMPTENT TOUS LES JEUX (chantier « jeux », docs/JEUX-CONTRAT.md §4) : trois sont communs (win, hero, tues) ; les autres sont propres à un jeu et viennent de sa fiche (`defis` : L'Île waves et hard, Dernier Toit jours et secours).
// Les anciens défis kills, boss, obj (L'Île) et zomb (Dernier Toit) ne sont plus tirés, mais un défi en cours de ce type dans une sauvegarde est encore lu, compté et réclamé comme avant.
const QMOTS = () => {
    const m = JEUX.map(J => J.mot);
    return ' (' + (m.length > 1 ? m.slice(0, -1).join(', ') + ' ou ' + m[m.length - 1] : m.join('')) + ')';
  },
  QT = {
    kills: {
      n: [80, 150, 250],
      g: [80, 130, 200],
      t: n => 'Élimine ' + n + " ennemis sur l'île",
      vieux: true,
      compte: 'kills',
      jeu: 'ile'
    },
    boss: {
      n: [2, 4, 6],
      g: [90, 150, 220],
      t: n => 'Bats ' + n + " boss sur l'île",
      vieux: true,
      compte: 'boss',
      jeu: 'ile'
    },
    win: {
      n: [1, 2],
      g: [120, 220],
      t: n => (n > 1 ? 'Gagne ' + n + ' parties' : 'Gagne une partie') + QMOTS()
    },
    tues: { n: [150, 500, 1500], g: [80, 130, 200], t: n => 'Élimine ' + n + ' ennemis' + QMOTS() },
    obj: {
      n: [2, 4],
      g: [100, 170],
      t: n => 'Réussis ' + n + " objectifs de vague sur l'île",
      vieux: true,
      compte: 'obj',
      jeu: 'ile'
    },
    hero: {
      n: [1, 2],
      g: [70, 120],
      t: (n, el) => (n > 1 ? 'Termine ' + n + ' parties' : 'Termine une partie') + ' avec ' + EL[el].hero
    },
    zomb: {
      n: [400, 1200, 3000],
      g: [80, 130, 200],
      t: n => 'Abats ' + n + ' zombies sur le toit',
      vieux: true,
      compte: 'kills',
      jeu: 'toit'
    }
  };
// les défis propres à chaque jeu (fiches) : { n, g, t, jeu, compte, si }
for (const J of JEUX)
  for (const d of J.defis)
    if (!QT[d.cle])
      QT[d.cle] = {
        n: d.n,
        g: d.g,
        t: typeof d.texte === 'function' ? n => String(d.texte(n)) : () => d.texte,
        jeu: J.id,
        compte: d.compte,
        si: d.si
      };
function qFill() {
  if (!hasB('taverne')) return;
  save.q = save.q.filter(q => q && QT[q.k]);
  while (save.q.length < 3) {
    const ks = Object.keys(QT).filter(k => !QT[k].vieux && !save.q.some(q => q.k === k)),
      k = ks[Math.floor(Math.random() * ks.length)],
      T = QT[k],
      i = Math.floor(Math.random() * T.n.length),
      q = { k, n: T.n[i], g: T.g[i], p: 0 };
    if (k === 'hero') q.el = ELS[Math.floor(Math.random() * 5)];
    save.q.push(q);
  }
}
// o : ce qu'une partie finie apporte aux défis : { game (l'id du jeu), kills, boss, units (niveau de vague sur l'île, jours sur le toit…), days, win, hard, obj, fini (trois vagues ou trois jours tenus), el }
function qGame(o) {
  if (!hasB('taverne')) return;
  qFill();
  for (const q of save.q) {
    const T = QT[q.k];
    let d = 0;
    if (q.k === 'win') d = o.win ? 1 : 0;
    else if (q.k === 'tues') d = o.kills;
    else if (q.k === 'hero') d = o.el === q.el && o.fini ? 1 : 0;
    else if (T.jeu === o.game) {
      // un défi d'un jeu ne compte que dans ce jeu ; les anciens comptent comme avant (kills, boss, obj sur l'île ; zomb sur le toit)
      const c = T.compte;
      d =
        c === 'win'
          ? o.win && (T.si !== 'hard' || o.hard)
            ? 1
            : 0
          : c === 'units'
            ? o.units
            : c === 'days'
              ? o.days
              : c === 'kills'
                ? o.kills
                : c === 'boss'
                  ? o.boss
                  : c === 'obj'
                    ? o.obj
                    : 0;
    }
    q.p = Math.min(q.n, q.p + Math.round(d || 0));
  }
}
// ouvert devant une affiche du tableau (i : son numéro), la page Défis met ce défi en valeur ; par la porte, l'accueil
function tavOpen(i) {
  qFill();
  persist();
  batOuvrir('taverne', Number.isInteger(i) ? 'defis' : '', { hl: Number.isInteger(i) ? i : '' });
}
// (pastilles) réclamer un défi réussi : ce que fait le bouton « Réclamer » de la page Défis (batpanneau.js), écrit une fois pour que la bulle de la taverne, le passage devant et le panneau fassent la même chose.
// Rend l'or gagné (0 : rien à réclamer). `lot` ({ g, n }, facultatif) : on cumule sans son, sans annonce ni pièces (tavReclamerTout les fait une fois pour tout le lot)
function tavReclamer(i, lot) {
  const q = save.q[i];
  if (!q || q.p < q.n) return 0;
  const g = Math.round((q.g * tavK()) / 5) * 5;
  save.gold += g;
  save.qd++;
  qtFait('defi'); // (le livre, lot 2) « réclame la récompense d'un défi »
  save.q.splice(i, 1);
  BATO.hl = '';
  qFill();
  persist();
  if (lot) {
    lot.g += g;
    lot.n++;
  } else tavGain(g, 1);
  return g;
}
// tous les défis réussis d'un coup (la bulle de la taverne) ; rend l'or gagné
function tavReclamerTout() {
  const lot = { g: 0, n: 0 };
  for (let i = save.q.length - 1; i >= 0; i--) tavReclamer(i, lot);
  if (lot.n) tavGain(lot.g, lot.n);
  return lot.g;
}
// le son, l'annonce et les pièces qui volent vers le compteur : après avoir crédité save
function tavGain(g, n) {
  SND.play('coin');
  toast((n > 1 ? n + ' défis réussis' : 'Défi réussi') + ' · +' + g + ' or · +' + 10 * n + ' renom', { marque: 'rec' });
  if (typeof gainsVol === 'function') gainsVol({ de: pastAffiche('taverne'), or: g });
  lobSync();
}
$('upX').onclick = () => {
  $('upV').hidden = true;
};
// ---- panneau du renom : d'où il vient, et ce que débloque le prochain niveau. Ouvert devant le mur des records de la Taverne (vu = 'rec'),
// il met en valeur les records et les défis réussis
// V16.8 : au modèle du menu des portails (PORTAILMENU) : l'accueil dit l'évolution et la règle, deux lignes « › » (la prochaine évolution et ce qu'il faut pour y arriver ; le renom et d'où il vient) ;
// devant le mur des records la page « Renom » s'ouvre tout de suite, records et défis en valeur. La liste du renom défile dans sa partie du milieu.
function renOpen(vu) {
  SND.play('tick');
  PORTAILMENU.ouvrir($('renV'), renDesc(vu), vu === 'rec' ? 'renom' : '');
  const d = $('renV').querySelector('.pm-defile'),
    v = d && d.querySelector('.vu');
  if (v) d.scrollTop = Math.max(0, v.offsetTop - (d.clientHeight - v.offsetHeight) / 2);
}
function renDesc(vu) {
  const r = renom(),
    L = save.evo || 1,
    el = $('renV'),
    row = (n, v, d, hi) =>
      `<div class="rn-r${hi && vu === 'rec' ? ' vu' : ''}"><span><b>${n}</b><small>${d}</small></span><em>${v}</em></div>`,
    lag = [...new Set(save.vil.filter(o => o.t !== 'hall' && CAT[o.t].up && lvOf(o) < L).map(o => CAT[o.t].n))],
    ks = CATK.filter(k => CAT[k].lv === L + 1).map(k => CAT[k].n),
    pour = lag.length
      ? "Pour y arriver : monte d'abord au niveau " +
        L +
        ' : <b>' +
        lag.join(', ') +
        '</b>, puis améliore le Hall des héros.'
      : 'Tout le village est au niveau ' + L + ' : <b>améliore le Hall des héros</b>.';
  const o = {
    ids: { fermer: 'renX' },
    titre: 'Évolution ' + L + ' / 6',
    sous: "Tout ce que tu accomplis rapporte du renom. Le renom fait monter le niveau de ton île : elle s'agrandit, de nouveaux bâtiments arrivent, et les tiens peuvent s'améliorer.",
    largeurLab: 100,
    lignes: [],
    pages: {},
    jouer: null,
    tic: () => SND.play('tick'),
    fermer: () => {
      el.hidden = true;
    }
  };
  o.lignes.push(
    L >= 6
      ? { id: 'suite', nom: 'Évolution', titre: 'Évolution finale atteinte.', fixe: true }
      : {
          id: 'suite',
          nom: 'Évolution',
          titre: 'Prochaine : évolution ' + (L + 1),
          sous: UPC[L + 1] + ' or · ' + (lag.length ? 'monte le village au niveau ' + L : 'améliore le Hall des héros')
        },
    { id: 'renom', nom: 'Renom', titre: 'Renom : ' + r.tot, sous: 'd’où il vient · il ne débloque rien' }
  );
  if (L < 6)
    o.pages.suite = {
      titre: 'Prochaine : évolution ' + (L + 1),
      action: null,
      corps: d => {
        d.innerHTML =
          `<div class="rn-r"><span><b>Prochaine : évolution ${L + 1}</b><small>Île plus grande, relief plus haut${ks.length ? ' · nouveau : ' + ks.join(', ') : ''}.</small></span><em>${UPC[L + 1]} or</em></div>` +
          `<p class="pm-info">${pour}</p>`;
      }
    };
  o.pages.renom = {
    titre: 'Renom : ' + r.tot,
    action: null,
    corps: d => {
      d.innerHTML =
        '<div class="pm-defile">' +
        row('Artefacts du musée', r.art, '25 par artefact différent, 3 par exemplaire en plus.') +
        row('Étoiles de victoire', r.star, '20 par héros victorieux.') +
        row(
          'Records',
          r.rec,
          "Sur l'île, meilleure vague : 3,5 par vague en Normal, 4 en Difficile. Sur le toit : 7 par jour tenu.",
          1
        ) +
        row('Bâtiments', r.bat, '10 par bâtiment à rôle, 20 par niveau en plus.') +
        row('Héros et armes', r.her, "1 par niveau de héros, 2 par niveau d'arme.") +
        row('Défis de la taverne', r.def, '10 par défi réussi.', 1) +
        row('Maîtrise des éléments', r.ma, '5 par niveau de maîtrise, au Hall des éléments.') +
        '<p class="pm-info">Le renom est ton score : il ne débloque rien.</p></div>';
    }
  };
  return o;
}
// ---- la Taverne où l'on entre : le tableau des défis (trois affiches peintes sur une toile, cochées quand le défi est réussi), le mur des records
// au-dessus de la cheminée (une seconde toile), les trophées du manteau (tav.trophees : gagnés en métal, sinon en pierre grise). En visite, chacun y voit
// ses propres défis et records. Les toiles sont peintes au premier coup d'œil (de près), puis refaites seulement quand ce qu'elles montrent change ;
// celle qu'on regarde (affiche, mur) prend un cadre doré. Appelée à la pose du bâtiment (avant que l'état des défis ne soit chargé) : rien n'y est lu.
function tavVue(B, inn, pr) {
  const toile = S => {
    const cv = document.createElement('canvas');
    cv.width = 1024;
    cv.height = 512;
    const tex = new THREE.CanvasTexture(cv),
      me = new THREE.Mesh(new THREE.PlaneGeometry(S.w, S.h), new THREE.MeshBasicMaterial({ map: tex }));
    me.position.set(S.x, S.y, S.z);
    me.rotation.y = S.ry;
    inn.add(me);
    return { cv, tex, me, sig: '' };
  };
  return {
    B,
    inn,
    D: pr.defis ? toile(pr.defis) : null,
    R: pr.records ? toile(pr.records) : null,
    tro: null,
    tk: '',
    pt: pr.trophees
  };
}
// les trophées gagnés : l'île en Normal, l'île en Difficile, le toit, les défis
function tavTro() {
  const r = save.rec || {};
  return [r.normal > 0, r.hard > 0, r.toit > 0, save.qd > 0].map(v => (v ? 1 : 0));
}
// ce que dit une affiche du tableau (l'étiquette, devant elle)
function tavLab(i) {
  const q = (save.q || [])[i];
  if (!q || !QT[q.k])
    return 'Tableau des défis · ' + (hasB('taverne') ? 'un nouveau défi arrive' : 'pose ta propre taverne');
  return QT[q.k].t(q.n, q.el) + (q.p >= q.n ? ' · réussi !' : ' · ' + q.p + ' / ' + q.n);
}
const tavLieu = k =>
  k === 'zomb' || k === 'jours' || k === 'secours'
    ? 'SUR LE TOIT'
    : k === 'win' || k === 'hero'
      ? 'PARTOUT'
      : "SUR L'ÎLE";
// le tableau : le liège, l'en-tête, trois affiches de parchemin (lieu, défi, barre d'avancement, récompense ; tampon vert « RÉUSSI » et coche quand il l'est)
function tavDefis(T, vu) {
  const g = T.cv.getContext('2d');
  let s = 7;
  const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  g.fillStyle = '#8e6238';
  g.fillRect(0, 0, 1024, 512);
  for (let i = 0; i < 900; i++) {
    g.fillStyle = rnd() < 0.5 ? 'rgba(70,42,20,.35)' : 'rgba(210,165,112,.3)';
    g.fillRect(rnd() * 1024, rnd() * 512, 3 + rnd() * 5, 2 + rnd() * 3);
  }
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillStyle = '#3e2818';
  g.fillRect(0, 0, 1024, 66);
  g.fillStyle = '#ffcf5a';
  g.font = "700 42px 'Chakra Petch',sans-serif";
  g.fillText('DÉFIS DE LA TAVERNE', 512, 35);
  for (let i = 0; i < 3; i++) {
    const q = (save.q || [])[i],
      on = q && QT[q.k],
      ok = on && q.p >= q.n,
      w = 296,
      h = 372,
      top = -h / 2;
    g.save();
    g.translate(30 + i * 333 + w / 2, 84 + h / 2);
    g.rotate([-0.022, 0.016, -0.012][i]);
    if (vu === i) {
      g.shadowColor = '#ffd27a';
      g.shadowBlur = 34;
      g.fillStyle = '#ffd27a';
      g.fillRect(-w / 2 - 9, top - 9, w + 18, h + 18);
      g.shadowBlur = 0;
    }
    g.fillStyle = on ? (ok ? '#f4ecd0' : '#f1e3c2') : '#c9bb98';
    g.fillRect(-w / 2, top, w, h);
    g.strokeStyle = 'rgba(122,74,38,.55)';
    g.lineWidth = 3;
    g.strokeRect(-w / 2 + 9, top + 9, w - 18, h - 18);
    g.fillStyle = '#b8322a';
    g.beginPath();
    g.arc(0, top + 18, 11, 0, 7);
    g.fill();
    if (on) {
      g.fillStyle = '#8a5a2e';
      g.font = "700 22px 'Barlow',sans-serif";
      g.fillText(tavLieu(q.k), 0, top + 52);
      g.fillStyle = '#33210f';
      g.font = "700 33px 'Barlow',sans-serif";
      const ls = musLignes(g, QT[q.k].t(q.n, q.el), w - 44).slice(0, 4),
        y0 = top + 138 - (ls.length - 1) * 19;
      ls.forEach((l, j) => g.fillText(l, 0, y0 + j * 38));
      const by = h / 2 - 116,
        bw = w - 64,
        rec = Math.round((q.g * tavK()) / 5) * 5 + ' or · 10 renom';
      if (!ok) {
        // en cours : la barre d'avancement, le compte, la récompense
        g.fillStyle = 'rgba(60,40,20,.22)';
        g.fillRect(-bw / 2, by, bw, 24);
        g.fillStyle = '#e0962e';
        g.fillRect(-bw / 2, by, bw * Math.min(1, q.p / q.n), 24);
        g.strokeStyle = '#33210f';
        g.lineWidth = 2;
        g.strokeRect(-bw / 2, by, bw, 24);
        g.fillStyle = '#33210f';
        g.font = "700 30px 'Barlow',sans-serif";
        g.fillText(q.p + ' / ' + q.n, 0, by + 52);
        g.fillStyle = '#8a5a2e';
        g.font = "600 23px 'Barlow',sans-serif";
        g.fillText(rec, 0, by + 86);
      } else {
        // réussi : la coche verte dans le coin, le tampon « RÉUSSI » à la place de la barre, « à réclamer »
        g.save();
        g.translate(w / 2 - 40, top + 40);
        g.strokeStyle = 'rgba(46,140,62,.95)';
        g.fillStyle = 'rgba(46,140,62,.16)';
        g.lineWidth = 5;
        g.beginPath();
        g.arc(0, 0, 26, 0, 7);
        g.fill();
        g.stroke();
        g.lineWidth = 8;
        g.lineCap = 'round';
        g.beginPath();
        g.moveTo(-12, 1);
        g.lineTo(-3, 11);
        g.lineTo(14, -11);
        g.stroke();
        g.restore();
        g.save();
        g.translate(0, by + 18);
        g.rotate(-0.12);
        g.strokeStyle = 'rgba(46,140,62,.9)';
        g.lineWidth = 5;
        g.strokeRect(-112, -30, 224, 60);
        g.fillStyle = 'rgba(46,140,62,.95)';
        g.font = "700 42px 'Chakra Petch',sans-serif";
        g.fillText('RÉUSSI', 0, 2);
        g.restore();
        g.fillStyle = '#2e7a3a';
        g.font = "700 25px 'Barlow',sans-serif";
        g.fillText('à réclamer : ' + rec.replace(' · 10 renom', ''), 0, by + 76);
      }
    } else {
      g.fillStyle = '#6a5a40';
      g.font = "700 34px 'Barlow',sans-serif";
      g.fillText('PAS DE DÉFI', 0, -20);
      g.font = "600 24px 'Barlow',sans-serif";
      musLignes(g, hasB('taverne') ? 'Un nouveau défi arrive' : 'Pose ta propre taverne pour en recevoir', w - 50)
        .slice(0, 2)
        .forEach((l, j) => g.fillText(l, 0, 24 + j * 30));
    }
    g.restore();
  }
  g.fillStyle = '#3e2818';
  g.fillRect(0, 474, 1024, 38);
  g.fillStyle = '#f1e3c2';
  g.font = "600 25px 'Barlow',sans-serif";
  g.fillText(
    'Défis réussis : ' + (save.qd || 0) + ' · un défi réussi se réclame ici, un nouveau prend sa place',
    512,
    494,
    990
  );
  T.tex.needsUpdate = true;
}
// une étoile à cinq branches (le mur des records)
function tavEtoile(g, x, y, r) {
  g.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = (i * Math.PI) / 5,
      q = i % 2 ? r * 0.45 : r;
    g.lineTo(x + Math.sin(a) * q, y - Math.cos(a) * q);
  }
  g.closePath();
  g.fill();
}
// le mur des records : bois sombre veiné, cadre d'or, les records de l'île et du toit, les défis réussis
function tavRecords(T, vu) {
  const g = T.cv.getContext('2d'),
    r = save.rec || {},
    L = [
      ["L'Île des Cinq · Normal", r.normal ? 'vague ' + r.normal + ' / ' + BALN.waves : '—'],
      ["L'Île des Cinq · Difficile", r.hard ? 'vague ' + r.hard : '—'],
      ['Dernier Toit', r.toit ? r.toit + (r.toit > 1 ? ' jours' : ' jour') : '—'],
      ['Défis réussis', String(save.qd || 0)]
    ];
  g.fillStyle = '#3a2414';
  g.fillRect(0, 0, 1024, 512);
  for (let i = 0; i < 26; i++) {
    g.strokeStyle = i % 2 ? 'rgba(90,58,34,.5)' : 'rgba(30,18,10,.45)';
    g.lineWidth = 2 + (i % 3);
    g.beginPath();
    g.moveTo(0, 10 + i * 19.5);
    g.bezierCurveTo(300, i * 19.5 + 14 * Math.sin(i), 700, i * 19.5 - 12 * Math.cos(i * 1.7), 1024, 12 + i * 19.5);
    g.stroke();
  }
  if (vu) {
    g.shadowColor = '#ffd27a';
    g.shadowBlur = 30;
  }
  g.strokeStyle = vu ? '#ffe08a' : '#c9952a';
  g.lineWidth = vu ? 14 : 10;
  g.strokeRect(12, 12, 1000, 488);
  g.shadowBlur = 0;
  g.textBaseline = 'middle';
  g.textAlign = 'center';
  g.fillStyle = '#ffcf5a';
  g.font = "700 72px 'Chakra Petch',sans-serif";
  g.fillText('RECORDS', 512, 78);
  for (const sd of [1, -1]) tavEtoile(g, 512 + sd * 215, 76, 24);
  L.forEach((q, i) => {
    const y = 180 + i * 86;
    g.fillStyle = 'rgba(255,207,90,.18)';
    g.fillRect(50, y + 38, 924, 2);
    g.textAlign = 'left';
    g.fillStyle = '#efe2c6';
    g.font = "600 46px 'Barlow',sans-serif";
    g.fillText(q[0], 56, y);
    g.textAlign = 'right';
    g.fillStyle = q[1] === '—' ? '#9a8a70' : '#ffcf5a';
    g.font = "700 50px 'Chakra Petch',sans-serif";
    g.fillText(q[1], 968, y);
  });
  T.tex.needsUpdate = true;
}
// chaque image, de près (moins de 60 m) : l'intérieur est dessiné, les toiles et les trophées suivent ; de loin, rien de l'intérieur n'est dessiné
function tavTick(u, g) {
  const o = u.tav,
    vu = Math.hypot(LB.x - g.position.x, LB.z - g.position.z) < 60,
    nd = u.m.userData.nodes,
    N = LB.near && LB.near.B === o.B ? LB.near : null,
    vd = N && N.k === 'defi' ? N.i : -1,
    vr = N && N.k === 'record' ? 1 : 0;
  for (const k of ['dedans', 'feu', 'patron']) if (nd[k]) nd[k].visible = vu;
  if (o.D) o.D.me.visible = vu;
  if (o.R) o.R.me.visible = vu;
  if (o.tro) o.tro.visible = vu;
  if (!vu) return;
  const q = save.q || [],
    r = save.rec || {},
    sd =
      q.map(x => (x ? x.k + x.n + '/' + x.p + (x.el || '') : '')).join() +
      '|' +
      (save.qd || 0) +
      '|' +
      tavK() +
      '|' +
      hasB('taverne') +
      '|' +
      vd,
    sr = [r.normal || 0, r.hard || 0, r.toit || 0, save.qd || 0, vr].join(),
    t = tavTro(),
    tk = t.join('') + '|' + (o.pt || []).join(); // (géants) le manteau change de place avec le niveau
  if (o.D && sd !== o.D.sig) {
    o.D.sig = sd;
    tavDefis(o.D, vd);
  }
  if (o.R && sr !== o.R.sig) {
    o.R.sig = sr;
    tavRecords(o.R, vr);
  }
  if (tk !== o.tk) {
    if (o.tro) o.inn.remove(o.tro);
    o.tro = mdlOf('tav.trophees', { t, p: o.pt }, tk, { cast: false });
    o.inn.add(o.tro);
    o.tk = tk;
  }
}
function envSet(k) {
  const P = k === 1 ? palCiel() : null, // (V19.20) le ciel du palier (lobby/paliers.js)
    E = P || ENV[k],
    ke = P ? 'p' + palN() : k;
  if (!E || (LB.env === k && LB.envP === ke)) return;
  LB.env = k;
  LB.envP = ke;
  TC = E.tc;
  const U = lskyU,
    S = E.sky;
  U.cTop.value = V3(S[0]);
  U.cMid.value = V3(S[1]);
  U.cHor.value = V3(S[2]);
  U.cAur.value = V3(S[3]);
  U.cSun.value = V3(S[4]);
  U.kStar.value = S[5];
  if (U.kAur) U.kAur.value = E.aur === undefined ? 1 : E.aur;
  lcldU.cLo.value = V3(E.cld[0]);
  lcldU.cHi.value = V3(E.cld[1]);
  lcldU.cGl.value = V3(E.cld[2]);
  lcldU.fogCol.value = new THREE.Color(E.fog);
  lob.fog.color.setHex(E.fog);
  lob.background.setHex(E.fog);
  lHemi.color.setHex(E.hemi[0]);
  lHemi.groundColor.setHex(E.hemi[1]);
  lHemi.intensity = E.hemi[2];
  lSunL.color.setHex(E.sun[0]);
  lSunL.intensity = E.sun[1];
  lRimL.color.setHex(E.rim[0]);
  lRimL.intensity = E.rim[1];
  lWater.material.color.setHex(E.water[0]);
  lWater.material.opacity = E.water[1];
  lmotes.im.material.color.setHex(E.mote);
  for (const G of LGAMES) if (G.gl) G.gl.material.color.setHex(E.glow);
  if (NATK !== k && (NATK || 1) !== k) {
    NATK = k;
    mountSet(MHc);
    terrLocks();
    if (LB.on) LB.y = Math.max(LB.y, hAt(LB.x, LB.z));
  }
  NATK = k;
  terrDraw();
  vilGround();
  payTheme();
}
