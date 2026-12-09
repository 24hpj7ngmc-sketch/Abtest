// [lobby/guide.js] Le Guide du lobby : la visite pas à pas du village, ses sujets quand on lui reparle.
// ---- LE GUIDE : le personnage qui explique les vraies règles. Il attend près de la maison (là où l'on arrive), accueille le joueur à sa première venue et lui fait faire la visite du
// village : à chaque arrêt on fait le geste (ouvrir le hall, ramasser une récolte, améliorer…), et l'étape ne passe que lorsqu'il est fait. « Passer » arrête tout de suite. Ensuite il reste à sa
// place : on lui reparle (main, Action) et on choisit un sujet. Il n'arrête pas le joueur (on passe à travers), se pose toujours hors des bâtiments, et change de place en un clin d'œil d'étoile.
// save.guide : 1 = visite passée, 2 = visite finie (le cadeau est donné une seule fois, à la première visite finie). Le même personnage tient les « Règles » dans chaque mini-jeu (RULES, interface/guide.js).
const GUIDE = { g: null, lab: null, pil: null, x: 0, z: 0, ry: 0, tp: null, s: 1 };
let GD = null; // la visite en cours : { i : étape, L : la liste des étapes de cette visite, op : un panneau a été vu ouvert, tool : outil pris }
const gFree = (x, z) =>
    Math.hypot(x, z) < RI - 4 &&
    !LOBS.some(o => Math.hypot(x - o[0], z - o[1]) < o[2] + 0.9) &&
    !save.vil.some(B => Math.hypot(x - B.x, z - B.z) < rOf(B) + 0.9),
  // un point libre à d mètres de (x, z), d'abord dans la direction a, puis en tournant autour
  gSpot = (x, z, a, d) => {
    for (let k = 0; k < 16; k++) {
      const q = a + (k % 2 ? -1 : 1) * Math.ceil(k / 2) * 0.4,
        px = x + Math.sin(q) * d,
        pz = z + Math.cos(q) * d;
      if (gFree(px, pz)) return [px, pz];
    }
    return [x + Math.sin(a) * d, z + Math.cos(a) * d];
  },
  gB = k => save.vil.find(B => B.t === k),
  gDoor = (B, side) => gSpot(B.x, B.z, B.r + (side || 0.55), rOf(B) + 2.6);
// (citadelle) où le Guide attend aux portails : dans la cour, devant les portails du fond (entre eux et la tour)
function guideCour() {
  const p = citMonde(0, -(CIT.P.Rc - 3.5));
  return [p[0], p[1]];
}
// les portails de la cour, de gauche à droite vus de la porte (le plan met le premier jeu à droite : l'ordre est celui qu'on voit)
function guideCotes() {
  return LGAMES.filter(G => !G.etage)
    .map(G => [citLocal(G.x, G.z)[0], G])
    .sort((a, b) => a[0] - b[0])
    .map(q => q[1]);
}
function guideHome() {
  const H = gB('maison');
  return H ? gSpot(H.x, H.z, H.r + 0.42, rOf(H) + 5.4) : gSpot(0, -19, 2.6, 4);
}
function guideMake() {
  if (GUIDE.g || !MODELS['pnj.guide']) return;
  GUIDE.g = lput('pnj.guide', 0, 0, 0, 0, {}, 'guide');
  GUIDE.lab = lobLabel(2.5, 0.84);
  lobText(GUIDE.lab, 'LE GUIDE', 'parle-moi', '#ffcf5a');
  GUIDE.lab.position.y = 2.75;
  GUIDE.g.add(GUIDE.lab);
  // le repère de la visite : une colonne de lumière dorée au-dessus de l'endroit où aller
  GUIDE.pil = new THREE.Mesh(
    new THREE.CylinderGeometry(1.5, 1.5, 40, 14, 1, true),
    new THREE.MeshBasicMaterial({
      color: 0xffd76a,
      transparent: true,
      opacity: 0.45,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending
    })
  );
  GUIDE.pil.visible = false;
  lob.add(GUIDE.pil);
  const p = guideHome();
  GUIDE.x = p[0];
  GUIDE.z = p[1];
}
// il disparaît et reparaît à côté de l'endroit suivant (un quart de seconde pour rétrécir, autant pour revenir)
function guideGo(p) {
  if (Math.hypot(p[0] - GUIDE.x, p[1] - GUIDE.z) < 1.5) return;
  GUIDE.tp = { t: 0, to: p };
}
// LES ÉTAPES DE LA VISITE. t : ce qu'il dit · at : où aller (colonne de lumière, anneau sur la carte) · in : au début de l'étape · ok : le geste est fait · btn : étape qu'on valide par un bouton
// has : l'étape n'existe que si le bâtiment est là (la Mine et la Taverne arrivent avec l'évolution de l'île). Un panneau « vu » = ouvert puis refermé (GD.op).
const GSTEPS = [
  {
    btn: "C'est parti",
    t: () =>
      'Bienvenue sur ton île ! Je suis le Guide. Je te fais faire le tour : à chaque arrêt, tu fais le geste toi-même. Suis la colonne de lumière dorée.'
  },
  {
    b: 'atelier',
    t: () =>
      'D’abord, bâtis une Maison à l’Atelier des bâtisseurs : touche sa maquette, puis Construire. Il te faut un peu d’Alzium (tire sur les bébés dragons) et de Marbrufle (récolte ta Carrière).',
    ok: () => hasB('maison') || save.dev
  },
  {
    b: 'hall',
    t: () =>
      "Le Hall des héros, notre cathédrale : les six héros y sont exposés, chacun sur son socle (celui qui n'est pas encore à toi est sous un drap : on le débloque ici, une place de plus à chaque évolution de l'île). Entre par la grande porte, approche-toi d'un héros et touche Action : son élément (le sien, ou un élément débloqué au Hall des éléments), sa voie, son arbre (payé avec les éclats qu'il gagne aux portails), et de quoi l'incarner. Regarde, puis referme.",
    ok: () => batSeen('hall')
  },
  {
    b: 'armes',
    t: () =>
      "L'Arsenal : les six armes y sont exposées, la forge est au fond (une arme sous sa housse n'est pas encore à toi : on la débloque ici). Entre, approche-toi d'une arme et touche Action : ses arbres (payés en or), son élément (parmi ceux que tu as débloqués), et elle passe en main. Regarde les onglets, puis referme.",
    ok: () => {
      if (!$('tree').hidden) GD.op = 'tree';
      return GD.op === 'tree' && $('tree').hidden;
    }
  },
  {
    b: 'marchand',
    t: () =>
      "La boutique du Marchand : ce qu'il vend est exposé dedans, les éclats de chaque héros sur leur étal, la bourse de départ sur le comptoir. Entre, approche-toi d'une marchandise et touche Action : son prix, de quoi l'acheter. Ouvre, puis referme.",
    ok: () => batSeen('marchand')
  },
  {
    b: 'musee',
    t: () =>
      "Le Musée : le butin de tes parties y est exposé comme dans un vrai musée, chaque artefact dans sa vitrine, la Couronne au centre, les étoiles de tes héros au fond. Monte les marches, approche-toi d'une pièce et touche Action. Plus tu as d'artefacts, plus il rapporte d'or. Ouvre, puis referme.",
    ok: () => batSeen('musee')
  },
  {
    b: 'elem',
    t: () =>
      "Le Hall des éléments : six autels autour d'un cœur de cristal, un par élément. Au début, tes héros et tes armes sont neutres (gris, sans élément) : ici tu achètes un élément pour un héros ou pour une arme, tu en choisis un à porter, puis tu maîtrises chaque élément, +3 % de dégâts par niveau. Entre, approche-toi d'un autel et touche Action. Ouvre, puis referme.",
    ok: () => batSeen('elem')
  },
  {
    b: 'mine',
    t: () =>
      "La Mine d'étoiles : une galerie creusée sous la butte, étayée de poutres, où brillent des filons de cristaux. Elle produit de l'or à chaque partie finie : le wagonnet devant l'entrée se remplit, et tu le ramasses en passant. Entre jusqu'au grand filon, au fond, et touche Action pour voir sa fiche, puis referme.",
    ok: () => batSeen('mine')
  },
  {
    b: 'taverne',
    t: () =>
      "La Taverne : entre, les trois défis en cours sont affichés au tableau, sur le mur de droite, et cochés quand ils sont réussis. Approche-toi d'une affiche et touche Action : un défi réussi se réclame là, contre de l'or. Au-dessus de la cheminée, le mur des records et ses trophées. Ouvre, puis referme.",
    ok: () => batSeen('taverne')
  },
  {
    b: 'maison',
    t: () =>
      "Améliorer : ton palais n'a rien à payer, il grandit avec l'évolution de l'île. Devant sa porte, le petit bouton « Évolution » montre ce qu'elle lui donne : plus d'or gagné, une pièce de plus dans ton appart. Regarde, puis referme.",
    ok: () => batSeen('maison', 'amel')
  },
  {
    b: 'hall',
    side: -0.55,
    t: () =>
      "Un bâtiment ne dépasse jamais le Hall, et le Hall ne monte que si tout le village est à son niveau : c'est l'évolution de ton île, de 1 à 6. À chaque niveau la cathédrale s'embellit : vitraux, contreforts, tours, flèche, dorures. Pour bâtir, va à l’Atelier des bâtisseurs.",
    ok: () => true
  },
  {
    b: 'atelier',
    t: () =>
      'L’Atelier des bâtisseurs : on y bâtit. Touche une maquette sur les tables, ou ouvre le panneau : prix, chantier, puis on pose en vue du ciel. Ouvre, puis referme. Le Marteau déplace et range ; la Pelle modèle le terrain.',
    ok: () => batSeen('atelier')
  },
  {
    at: guideCour,
    t: () =>
      "Au nord, les portails : c'est là que tout se gagne. " +
      guideCotes()
        .map((G, i, L) => G.t + (i === 0 ? ' à gauche' : i === L.length - 1 ? ' à droite' : ' au milieu'))
        .join(', ') +
      '. Va devant ' +
      (LGAMES.length === 2 ? "l'un des deux" : "l'un d'eux") +
      '.',
    ok: () => LGAMES.some(G => Math.abs(LB.y - G.y) < 3 && Math.hypot(LB.x - G.x, LB.z - G.z) < 9.5)
  },
  {
    btn: 'Terminer',
    at: guideCour,
    t: () =>
      "Chaque partie rapporte de l'or, pour le village et les armes, et des éclats, pour ton héros. Voici " +
      GUIDEG +
      ' or pour commencer. Je reste près de ta maison : reviens me parler quand tu veux.'
  }
];
const GUIDEG = 100;
function guideStart() {
  if (VISIT.on) {
    toast('La visite guidée se fait sur ta propre île');
    return;
  }
  guideMake();
  GD = { i: 0, op: '', L: GSTEPS.filter(S => !S.b || gB(S.b)) };
  for (const id of LPAN.concat(['tree', 'mapV', 'guideV'])) $(id).hidden = true;
  guideStep();
  SND.play('pure');
}
function guideAt(S) {
  if (S.at) return S.at();
  if (!S.b) return null;
  const B = gB(S.b),
    u = CAT[B.t].fix && vilV.get(B.id) && vilV.get(B.id).userData;
  // le Hall (une cathédrale), la salle d'armes (l'Arsenal), le Musée, la Maison, la Taverne, le Marchand et la Mine : la colonne de lumière se pose devant leur grande porte (au Musée et au Marchand, au pied des marches ; à la Mine, à l'entrée du carreau)
  return u && u.porte ? vilMonde(B, u.porte[0], u.porte[1] + 0.6) : gDoor(B, S.side);
}
function guideStep() {
  const S = GD.L[GD.i];
  GD.op = '';
  if (S.in) S.in();
  const p = guideAt(S);
  GD.p = p;
  if (p) guideGo(gSpot(p[0], p[1], Math.atan2(LB.x - p[0], LB.z - p[1]) + 1.1, 2.2));
  guideDraw();
}
function guideDraw() {
  const el = $('gBub');
  if (!GD) {
    el.hidden = true;
    return;
  }
  const S = GD.L[GD.i];
  $('gHead').textContent = 'LE GUIDE · ' + (GD.i + 1) + ' / ' + GD.L.length;
  $('gTxt').textContent = S.t();
  const n = $('gNext');
  n.hidden = !S.btn;
  if (S.btn) n.textContent = S.btn;
}
function guideNext() {
  if (!GD) return;
  if (GD.i >= GD.L.length - 1) {
    guideEnd(true);
    return;
  }
  GD.i++;
  SND.play('pure');
  guideStep();
}
// fin de la visite : finie (le cadeau, une seule fois) ou passée (pas de cadeau). Dans les deux cas elle ne se relance plus toute seule.
function guideEnd(done) {
  if (!GD) return;
  GD = null;
  const had = save.guide;
  if (done) {
    if (had !== 2) {
      save.gold += GUIDEG;
      toast("Le Guide t'offre " + GUIDEG + ' or');
    }
    save.guide = 2;
  } else {
    if (!had) save.guide = 1;
    toast('Visite passée · le Guide reste près de ta maison');
  }
  persist();
  guideDraw();
  GUIDE.pil.visible = false;
  guideGo(guideHome());
  lobSync();
}
$('gSkip').onclick = () => guideEnd(false);
$('gNext').onclick = guideNext;
// lui parler : pendant la visite il répète l'étape ; sinon il ouvre ses sujets
function guideTalk() {
  if (GD) {
    guideDraw();
    toast('Suis la colonne de lumière dorée');
    return;
  }
  SND.play('tick');
  guideShow('Le Guide', guideTopics(), -1, [
    'Refaire la visite',
    () => {
      $('guideV').hidden = true;
      guideStart();
    }
  ]);
}
// ses sujets : les vraies règles du lobby, écrites à partir des chiffres du jeu (elles suivent donc les réglages)
function guideTopics() {
  const up = k => UPD[k][0].toLowerCase() + ' : ' + UPD[k][1](2) + ' par niveau',
    B = (k, d) => [
      CAT[k].n + (gB(k) ? ' · niveau ' + lvOf(gB(k)) : CAT[k].lv ? " · à l'évolution " + CAT[k].lv : ''),
      d
    ];
  return [
    [
      "L'île",
      [
        [
          "À quoi sert l'île",
          "C'est chez toi. Tu joues aux portails pour la faire grandir, elle et tes héros : tout ce que tu gagnes là-bas revient ici."
        ],
        [
          'Deux monnaies',
          "L'or paie le village et les armes. Les éclats paient l'arbre d'un héros : chaque héros a les siens, gagnés en jouant avec lui."
        ],
        [
          'Ramasser',
          "Tes bâtiments se remplissent à chaque partie finie, et un peu avec le temps. Étiquette dorée au-dessus, cercle doré sur la carte : passe devant, c'est ramassé."
        ],
        [
          'Améliorer',
          'Main en main, devant un bâtiment : deux appuis sur « Améliorer ». Prix : ' +
            UPC.slice(2).join(', ') +
            ' or du niveau 2 au niveau 6.'
        ],
        [
          "L'évolution",
          "Un bâtiment ne dépasse jamais le Hall, et le Hall ne monte que si tout le village est à son niveau. Le niveau du Hall est l'évolution de l'île (1 à 6) : elle agrandit l'île et ouvre de nouveaux bâtiments."
        ],
        ['Débloquer', dbRegle()],
        [
          'Bâtir',
          'On bâtit à l’Atelier des bâtisseurs (vue du ciel). Le Marteau déplace tes bâtiments et les range (bouton libre). La Pelle monte, creuse et aplanit le terrain. L’outil Arme sort ton arme, à la couleur de son élément : Action la montre, et les autres joueurs la voient dans la main de ton avatar.'
        ]
      ]
    ],
    [
      'Bâtiments',
      [
        B(
          'hall',
          "La cathédrale des six héros (ceux qui ne sont pas encore à toi sont sous un drap : touche Action devant, puis Débloquer) : entre, approche-toi d'un héros exposé et touche Action pour choisir son élément (Neutre, ou un élément acheté pour lui au Hall des éléments), sa voie, ouvrir son arbre ou l'incarner (la porte ouvre le panneau du héros incarné). Produit des éclats pour le héros incarné. " +
            up('hall') +
            '.'
        ),
        B(
          'maison',
          "Chez toi, là où tu te réveilles : un étage d'appart par membre du crew, le chef tout en haut. Dans le hall, l'établi ; monte l'escalier de la tour jusqu'à ton appart : ton lit, ton coffre (l'or en plus), le phonographe (le son), la maquette de ton île, tes portraits ; approche-toi de l'un d'eux et touche Action. Il grandit avec l'évolution de l'île, sans rien payer : " +
            UPD.maison[0].toLowerCase() +
            ' ' +
            UPD.maison[1](2) +
            ' par évolution.'
        ),
        B(
          'armes',
          "L'arsenal des six armes (celles qui ne sont pas encore à toi sont sous une housse : touche Action devant, puis Débloquer) : entre, approche-toi d'une arme exposée et touche Action pour ouvrir ses arbres, choisir son élément (Neutre, ou un élément acheté pour elle au Hall des éléments) et la prendre en main (la porte ouvre l'arme en main). La forge du fond prépare un affûtage (dégâts en plus à la prochaine partie). " +
            up('armes') +
            '.'
        ),
        B(
          'marchand',
          "La boutique : entre, approche-toi d'une marchandise exposée et touche Action pour l'acheter contre de l'or (les éclats d'un héros sur son étal : ce sont les siens ; la bourse de départ sur le comptoir). Il prépare aussi une bourse, qu'on ramasse en passant. " +
            up('marchand') +
            '.'
        ),
        B(
          'musee',
          "Ton butin, exposé : entre, approche-toi d'une vitrine ou d'une étoile et touche Action pour voir la pièce au panneau (une forme voilée, une étoile éteinte : pas encore trouvée). Produit de l'or selon tes artefacts. " +
            up('musee') +
            '.'
        ),
        B(
          'elem',
          'Le sanctuaire des six éléments : un autel par élément autour du cœur. Au début, tes héros et tes armes sont neutres ; ici tu achètes un élément pour UN héros ou UNE arme (' +
            maPrix(1) +
            " or chacun), tu peux en acheter plusieurs et choisir lequel il porte. La maîtrise ne débloque rien : chaque niveau (jusqu'à 10) ajoute +3 % aux dégâts de cet élément : balles d'une arme de cet élément, compétence et ultime d'un héros de cet élément, sur les deux portails. Approche-toi d'un autel et touche Action. " +
            up('elem') +
            '. À chaque niveau il s’embellit : temple, coupole, six tours, jardins et bassins, dorures et couronne d’énergie.'
        ),
        B(
          'mine',
          "Produit de l'or à chaque partie finie : " +
            MINEG[1] +
            ' au niveau 1, ' +
            MINEG[6] +
            " au niveau 6. Le wagonnet devant la galerie montre ce qui t'attend ; entre jusqu'au grand filon et touche Action pour sa fiche. À chaque niveau elle s'embellit : chevalement, rails, machine à vapeur, cristaux géants, dorures."
        ),
        B(
          'taverne',
          "Trois défis à la fois, sur l'île ou sur le toit : leurs affiches sont au tableau, dans la taverne, cochées quand ils sont réussis. Approche-toi d'une affiche et touche Action pour la réclamer ; devant la cheminée, le mur des records (et ses trophées) ouvre ton renom. " +
            up('taverne') +
            '.'
        )
      ]
    ],
    [
      'Héros',
      [
        [
          'Six héros, six rôles',
          HEROS.map(e => EL[e].hero + ' (' + ROLE[e] + ')').join(', ') +
            '. Tu en possèdes ' +
            dbEtat('h').nb +
            ' sur ' +
            dbEtat('h').tot +
            " : les autres s'achètent au Hall des héros. Le rôle, c'est qui tu es : le kit d'un héros est le même dans tous les jeux. L'élément, c'est comment tu frappes : au départ un héros est neutre ; tu lui achètes un ou plusieurs éléments au Hall des éléments et tu choisis lequel il porte (Braise est mage, mais pas forcément de feu). Chaque arme a aussi le sien, acheté pour elle. Quand les deux sont pareils (et pas neutres), l'arme frappe 10 % plus fort. Tu changes de héros au Hall ou au portail."
        ],
        [
          'Son arbre',
          'Compétence, ultime, passif et corps (vitesse, saut, points de vie). Il se paie avec les éclats de ce héros.'
        ],
        [
          'Gagner des éclats',
          "En jouant ce héros aux portails ; le Hall en produit pour celui que tu incarnes ; le Marchand en vend 100 contre de l'or."
        ],
        [
          'Aux deux portails',
          "Son arbre compte sur l'île comme sur le toit : vie, vitesse, compétence, ultime, passif."
        ]
      ]
    ],
    [
      'Armes',
      [
        [
          'Six armes',
          "Pistolet, fusil d'assaut, fusil de sniper, fusil, fusil à pompe, lance-flammes, aux deux portails. Le pistolet est à toi dès le début, tu en possèdes " +
            dbEtat('w').nb +
            ' sur ' +
            dbEtat('w').tot +
            " : les autres s'achètent à l'Arsenal."
        ],
        [
          'Quatre arbres chacune',
          "Général (partout), L'Île des Cinq, Dernier Toit, et Élément : tes balles prennent l'élément que ton arme porte (neutre au départ ; un élément s'achète pour elle au Hall des éléments, dont la maîtrise ajoute +3 % par niveau). Tout se paie en or."
        ],
        ["Changer d'arme", "À l'Arsenal, au panneau d'un portail, ou en partie dans la barre d'outils."],
        [
          'Préparatifs',
          "Un seul d'avance chacun : affûtage (Arsenal) et bourse (marchand). Ils partent avec toi à la prochaine partie."
        ]
      ]
    ],
    [
      'Portails',
      [
        ...JEUX.map(J => [J.nom, J.guide]),
        [
          'À plusieurs',
          (net.ext
            ? 'Touche la mini-carte, puis « Multi » : tapez tous le même mot de salon.'
            : 'Touche la mini-carte, puis « Multi ».') +
            " Le premier arrivé accueille les autres sur son île. On s'y promène ensemble, et quand l'un passe un portail (L'Île des Cinq ou Dernier Toit), les autres le rejoignent d'un bouton. On ne bâtit que chez soi."
        ],
        [
          'Ce que ça rapporte',
          GAINS.or +
            ' or et ' +
            GAINS.ecl +
            ' éclats par tranche de 45 secondes de jeu environ, +' +
            GAINS.orBoss +
            ' et +' +
            GAINS.eclBoss +
            ' par boss, +' +
            GAINS.orWin +
            ' et +' +
            GAINS.eclWin +
            " par victoire. La maison augmente l'or, le hall les éclats."
        ],
        [
          'Plus dur, mieux payé',
          'Niveaux de campagne et du toit : ' +
            PAYK.map(k => '×' + payT(k)).join(', ') +
            ". Difficile : ×1,5. La première fois qu'un niveau est fini : une prime."
        ],
        [
          'Les règles en partie',
          "Je suis aussi dans chaque jeu, sous le même chapeau et l'étiquette « RÈGLES » : près du cœur sur L'Île des Cinq, près de ton point de départ sur le toit."
        ]
      ]
    ]
  ];
}
// à chaque image du lobby : le Guide regarde le joueur, la visite avance quand le geste est fait
function guideTick(dt, t) {
  if (!GUIDE.g) {
    if (window.__noguide && !window.__guide) return;
    guideMake();
    if (!GUIDE.g) return;
  }
  const G = GUIDE;
  if (G.tp) {
    G.tp.t += dt;
    if (G.tp.to && G.tp.t >= 0.25) {
      G.x = G.tp.to[0];
      G.z = G.tp.to[1];
      G.tp.to = null;
    }
    if (G.tp.t >= 0.5) G.tp = null;
  }
  G.s = G.tp ? Math.abs(1 - G.tp.t / 0.25) : 1;
  const dx = LB.x - G.x,
    dz = LB.z - G.z,
    d = Math.hypot(dx, dz);
  if (d < 40) G.ry = Math.atan2(-dx, -dz);
  G.g.position.set(G.x, hAt(G.x, G.z), G.z);
  G.g.rotation.y = G.ry;
  G.g.scale.setScalar(Math.max(0.01, G.s));
  G.g.visible = d < 90;
  if (G.g.visible) K.pose(G.g, t, 0, 0);
  if (GD) {
    const S = GD.L[GD.i],
      p = GD.p,
      ov = lobOv();
    $('gBub').hidden = ov;
    G.pil.visible = !!p;
    if (p) {
      G.pil.position.set(p[0], hAt(p[0], p[1]) + 20, p[1]);
      G.pil.material.opacity = 0.42 + 0.14 * Math.sin(t * 3);
    }
    if (!S.btn && S.ok && S.ok()) guideNext();
  } else {
    if (!$('gBub').hidden) $('gBub').hidden = true;
    // première venue sur l'île (village installé, pas de panneau ouvert) : il prend la parole tout seul ; pas sur une île d'essai (V22.4, choix de Grand Dieu tout-puissant : on lui reparle si on veut la visite)
    if (
      !save.guide &&
      !window.__noguide &&
      !VISIT.on &&
      !(typeof ESS === 'object' && ESS.ici) &&
      save.vil.length &&
      !lobOv() &&
      LB.on
    )
      guideStart();
  }
}
