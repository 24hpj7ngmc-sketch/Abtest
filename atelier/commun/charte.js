// [commun/charte.js] (V21.3, commande de Grand Dieu tout-puissant « la roue du Marteau et la charte du pivert », étape 1) La charte du pivert : LA source unique des couleurs
// des menus de l'île (plus tard des jeux). Les couleurs viennent d'un pivert (le brun, la cannelle de la calotte, la crème de la poitrine, le gris du bec) et des autres pics
// d'Europe (pic vert, pic épeiche, pic mar) : subtiles et naturelles. Plus de bleu nuit sur l'île.
// Ses règles : le rouge est réservé à ce qui refuse ou détruit (Supprimer, Refuser, Quitter, Ranger), aux dégâts et au danger ; le vert, c'est valider (Poser, Améliorer, Acheter,
// Jouer, Reprendre) ; le neutre est un contour crème (Retour, Fermer, Annuler) ; le jaune n'est plus la couleur des boutons. Chaque ressource a sa couleur partout (compteur, prix,
// gains qui volent). Désactivé : brun clair, texte crème à 40 %, un cadenas, et toujours la raison écrite dessous. Ce qui est choisi brille de sa couleur (liseré et halo).
// Le module est pur au chargement (aucun DOM) : CHARTE.css() pose les variables CSS (--pv-…) et les classes communes (.pv-…) ; CHARTE.planche() rend la planche (page DEV).
// Les couleurs ne passent jamais par le réseau.
const CHARTE = (() => {
  const C = {
    // fonds, toujours en brun
    fond: '#261a12',
    panneau: '#3a2a1f',
    panneauH: '#4a3627', // le haut du dégradé du panneau (→ fond)
    surface: '#4a3627', // cartes, lignes
    bord: 'rgba(239, 228, 208, 0.14)', // bordure crème à 14 %
    desactive: '#5a4636',
    // textes
    texte: '#efe4d0', // crème : titres et texte
    doux: '#b9a68a', // crème doux : sous-textes
    encre: '#24170f', // sur une couleur
    // les couleurs
    ivoire: '#ece9e2',
    cannelle: '#c0703c',
    rose: '#d48aa0',
    ardoise: '#6c90bd',
    lavande: '#9a8fd0',
    jaune: '#dcc35a',
    vert: '#7da35a',
    rouge: '#c23f55'
  };
  // (V21.3) la police des menus à la charte : Fira Sans, celle des croquis (« la police on verra plus tard, mets celle que tu penses le mieux pour le moment ») ;
  // chargée avec les autres polices du jeu (src/page/page.html) ; une seule ligne à changer
  const POLICE = "'Fira Sans', 'Barlow', system-ui, sans-serif";
  // la roue : une couleur par outil
  const OUTILS = {
    main: { nom: 'Armes', c: C.ivoire }, // (V25.6) la main est au centre de la roue
    bat: { nom: 'Bâtiments', c: C.cannelle },
    dec: { nom: 'Décors', c: C.rose },
    depl: { nom: 'Déplacer', c: C.ardoise },
    pelle: { nom: 'Pelle', c: C.lavande },
    vue: { nom: "Vue d'en haut", c: C.jaune },
    ile: { nom: 'L’île', c: C.rouge } // (V25.6) vider, mettre à plat
  };
  // les ressources, partout pareil
  const RES = {
    or: { nom: 'Or', c: C.jaune },
    eclats: { nom: 'Éclats', c: C.lavande },
    alzium: { nom: 'Alzium', c: C.ardoise },
    marbrufle: { nom: 'Marbrufle', c: C.ivoire }
  };
  // les pastilles
  const PASTILLES = {
    recup: { nom: 'à récupérer', c: C.jaune, txt: '✓' },
    up: { nom: 'améliorable', c: C.vert, txt: '↑' },
    nouveau: { nom: 'nouveau', c: C.ardoise, txt: 'NEW' }
  };
  // le crew : une couleur par membre (6 au plus), ni vert ni rouge
  const CREW = [C.cannelle, C.rose, C.jaune, C.lavande, C.ardoise, C.ivoire];
  // la rareté (effets, coffres, objets à venir)
  const RARETE = {
    commun: { nom: 'Commun', c: C.texte },
    rare: { nom: 'Rare', c: C.ardoise },
    epique: { nom: 'Épique', c: C.lavande },
    legendaire: { nom: 'Légendaire', c: C.jaune }
  };
  // les éléments adoucis (sur l'île seulement pour l'instant) ; les clés sont celles des jeux (bois = Nature) ; « avant » : les couleurs vives des jeux (EL)
  const EL = {
    feu: { nom: 'Feu', c: '#d9714a', avant: '#ff6a3d' },
    eau: { nom: 'Eau', c: '#5a9ad6', avant: '#3fa9ff' },
    bois: { nom: 'Nature', c: '#76ad62', avant: '#5fd068' },
    terre: { nom: 'Terre', c: '#b98a5a', avant: '#cf9a5c' },
    elec: { nom: 'Élec', c: '#e3c45a', avant: '#ffd93b' },
    vent: { nom: 'Vent', c: '#88c4bb', avant: '#8fe6dc' },
    neutre: { nom: 'Neutre', c: '#a8a199', avant: '#a3a3ad' }
  };
  // une couleur « #rrggbb » en nombre (three.js), et avec une transparence (CSS)
  const num = h => parseInt(h.slice(1), 16);
  const rgba = (h, a) => {
    const n = num(h);
    return 'rgba(' + (n >> 16) + ', ' + ((n >> 8) & 255) + ', ' + (n & 255) + ', ' + a + ')';
  };
  // ---- les variables et les classes communes
  function css() {
    if (typeof document === 'undefined' || document.getElementById('charte-pv')) return;
    const v = [];
    for (const k in C) v.push('--pv-' + k + ':' + C[k]);
    v.push('--pv-police:' + POLICE);
    for (const k in OUTILS) v.push('--pv-o-' + k + ':' + OUTILS[k].c);
    for (const k in RES) v.push('--pv-r-' + k + ':' + RES[k].c);
    for (const k in EL) v.push('--pv-e-' + k + ':' + EL[k].c);
    CREW.forEach((c, i) => v.push('--pv-crew' + i + ':' + c));
    const s = document.createElement('style');
    s.id = 'charte-pv';
    s.textContent = `:root{${v.join(';')}}
.pv-panneau{font-family:var(--pv-police);background:linear-gradient(180deg,var(--pv-panneauH),var(--pv-fond));border:1px solid var(--pv-bord);border-radius:22px;color:var(--pv-texte);box-shadow:0 18px 50px rgba(10,6,3,.55)}
.pv-surface{background:var(--pv-surface);border:1px solid var(--pv-bord);border-radius:16px}
.pv-titre{font-family:var(--pv-police);font-weight:700;color:var(--pv-texte)}
.pv-doux{color:var(--pv-doux)}
.pv-cap{font-size:11px;font-weight:700;letter-spacing:.22em;text-transform:uppercase;color:var(--pv-doux)}
.pv-btn{display:inline-flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:2px 0;min-height:46px;padding:8px 22px;border-radius:16px;font:700 16px var(--pv-police);letter-spacing:.04em;cursor:pointer;-webkit-tap-highlight-color:transparent;border:1.5px solid transparent;color:var(--pv-encre)}
.pv-btn small{flex-basis:100%;text-align:center;font:600 12px var(--pv-police);letter-spacing:0;opacity:.85}
.pv-btn.ok{background:linear-gradient(180deg,#9ac377,var(--pv-vert));box-shadow:0 4px 0 #56733d,0 6px 18px ${rgba(C.vert, 0.35)}}
.pv-btn.non{background:linear-gradient(180deg,#d95c71,var(--pv-rouge));color:#fff4f2;box-shadow:0 4px 0 #8a2a3b,0 6px 18px ${rgba(C.rouge, 0.35)}}
.pv-btn.neutre{background:rgba(38,26,18,.55);border-color:${rgba(C.texte, 0.55)};color:var(--pv-texte)}
.pv-btn.bloque{background:var(--pv-desactive);border:1.5px dashed ${rgba(C.texte, 0.22)};color:${rgba(C.texte, 0.4)};cursor:default}
.pv-btn.bloque::before{content:'';display:inline-block;width:12px;height:13px;margin-right:6px;vertical-align:-1px;background:currentColor;-webkit-mask:var(--pv-cadenas) no-repeat center/contain;mask:var(--pv-cadenas) no-repeat center/contain}
.pv-pastille{display:inline-flex;align-items:center;justify-content:center;box-sizing:border-box;min-width:28px;height:28px;padding:0 4px;border-radius:13px;font:800 12px var(--pv-police);color:var(--pv-encre);border:2px solid var(--pv-encre);box-shadow:0 0 0 1px ${rgba(C.texte, 0.15)}}
.pv-pastille.recup{background:var(--pv-jaune)}.pv-pastille.up{background:var(--pv-vert)}.pv-pastille.nouveau{background:var(--pv-ardoise);color:#fff;padding:0 8px}
.pv-info{display:flex;align-items:center;gap:10px;padding:10px 14px;border-radius:14px;background:${rgba(C.ardoise, 0.14)};border:1px solid ${rgba(C.ardoise, 0.55)};color:#a9c3e6;font-weight:600}
.pv-res{font-weight:700}.pv-res::before{content:'';display:inline-block;width:.8em;height:.8em;margin-right:.35em;border-radius:50%;background:currentColor;vertical-align:-.05em}
.pv-res.or{color:var(--pv-r-or)}.pv-res.eclats{color:var(--pv-r-eclats)}.pv-res.alzium{color:var(--pv-r-alzium)}.pv-res.marbrufle{color:var(--pv-r-marbrufle)}
.pv-choisi{border-color:var(--pv-lum,var(--pv-cannelle))!important;color:var(--pv-lum,var(--pv-cannelle));box-shadow:0 0 0 1px var(--pv-lum,var(--pv-cannelle)),0 0 22px ${rgba(C.cannelle, 0.45)}}
:root{--pv-cadenas:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 12 14'%3E%3Cpath d='M3 6V4a3 3 0 0 1 6 0v2h1v8H2V6zm1.5 0h3V4a1.5 1.5 0 0 0-3 0z'/%3E%3C/svg%3E")}`;
    document.head.appendChild(s);
  }
  // ---- la planche (page DEV « La charte du pivert »), comme le croquis charte-planche
  function planche() {
    css();
    const bloc = (cap, html, cls) =>
        `<div class="pv-pl-bloc${cls ? ' ' + cls : ''}"><div class="pv-cap">${cap}</div>${html}</div>`,
      nuance = (c, nom, sous, bord) =>
        `<div class="pv-pl-n"><i style="background:${c}${bord ? ';border:1px solid ' + C.bord : ''}"></i><b>${nom}</b>${sous ? `<span class="pv-doux">${sous}</span>` : ''}</div>`;
    const fonds =
      '<div class="pv-pl-grille">' +
      nuance(C.fond, 'Fond', 'brun profond', 1) +
      nuance(`linear-gradient(180deg,${C.panneauH},${C.fond})`, 'Panneau', 'brun du pivert', 1) +
      nuance(C.surface, 'Surface', 'cartes, lignes', 1) +
      nuance(C.texte, 'Texte', 'crème') +
      nuance(C.doux, 'Texte doux', 'sous-titres') +
      nuance(C.desactive, 'Désactivé', 'brun clair', 1) +
      '</div>';
    const boutons =
      '<div class="pv-pl-btns">' +
      '<button class="pv-btn ok">VALIDER</button><span class="pv-doux">Poser, Améliorer, Acheter, Jouer</span>' +
      '<button class="pv-btn non">SUPPRIMER</button><span class="pv-doux">Refuser, Quitter, Ranger, danger</span>' +
      '<button class="pv-btn neutre">‹ Retour</button><span class="pv-doux">Retour, Fermer, Annuler</span>' +
      '<button class="pv-btn bloque">BLOQUÉ</button><span class="pv-doux">et toujours la raison</span>' +
      '</div>';
    const res =
      '<div class="pv-pl-res">' +
      Object.keys(RES)
        .map(k => `<span class="pv-res ${k}">${RES[k].nom}</span>`)
        .join('') +
      '<span class="pv-doux">compteur, prix, gains qui volent</span></div>';
    const roue =
      '<div class="pv-pl-grille">' +
      Object.keys(OUTILS)
        .map(k => nuance(OUTILS[k].c, OUTILS[k].nom, k === 'dec' ? 'pic mar' : ''))
        .join('') +
      '</div>';
    const past =
      '<div class="pv-pl-past">' +
      Object.keys(PASTILLES)
        .map(k => `<span class="pv-pastille ${k}">${PASTILLES[k].txt}</span><span>${PASTILLES[k].nom}</span>`)
        .join('') +
      '</div><div class="pv-pl-rar">' +
      Object.keys(RARETE)
        .map(
          k =>
            `<div style="border-color:${RARETE[k].c};color:${RARETE[k].c};box-shadow:0 0 14px ${rgba(RARETE[k].c, 0.35)}">${RARETE[k].nom}</div>`
        )
        .join('') +
      '</div>';
    const crew =
      '<div class="pv-pl-crew">' +
      ['Toi', 'Léa', 'Max', 'Ana', 'Tom', 'Zoé']
        .map((n, i) => `<span style="color:${CREW[i]}"><i style="background:${CREW[i]}"></i>${n}</span>`)
        .join('') +
      '</div><div class="pv-doux">pseudo, ping, cartes, maison · ni vert ni rouge</div>';
    const els =
      '<div class="pv-pl-els">' +
      Object.keys(EL)
        .map(
          k =>
            `<div><div class="pv-pl-el"><i style="background:${EL[k].avant}"></i><i style="background:${EL[k].c}"></i></div><b>${EL[k].nom}</b></div>`
        )
        .join('') +
      '</div>';
    const lum =
      '<div class="pv-pl-lum"><div class="pv-surface">au repos</div><div class="pv-surface pv-choisi">choisi</div></div><div class="pv-doux">ce qui est choisi brille de sa couleur</div>';
    return `<style>
.pv-planche{position:relative;padding:26px 30px 30px;background:${C.panneau};color:${C.texte};font-family:var(--pv-police);min-height:100%;box-sizing:border-box}
.pv-planche h1{margin:0;font:700 34px var(--pv-police)}.pv-planche h1+div{margin:2px 0 18px}
.pv-pl-cols{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:18px;align-items:start}
.pv-pl-bloc{background:linear-gradient(180deg,${C.panneauH},${C.panneau});border:1px solid ${C.bord};border-radius:20px;padding:16px 18px}
.pv-pl-bloc .pv-cap{margin-bottom:12px}
.pv-pl-grille{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}
.pv-pl-n i{display:block;height:40px;border-radius:12px;margin-bottom:6px;box-shadow:inset 0 -3px 0 rgba(0,0,0,.18)}
.pv-pl-n b{display:block;font:700 14px var(--pv-police);white-space:nowrap}.pv-pl-n span{font-size:12px}
.pv-pl-btns{display:grid;grid-template-columns:auto 1fr;gap:10px 14px;align-items:center}.pv-pl-btns .pv-btn{min-width:130px}.pv-pl-btns span{font-size:13px}
.pv-pl-res{display:flex;flex-direction:column;gap:8px;font-size:19px}.pv-pl-res .pv-doux{font-size:14px;font-weight:400}
.pv-pl-past{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:14px;font-size:14px}.pv-pl-past span:not(.pv-pastille){margin-right:6px}
.pv-pl-rar{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px}.pv-pl-rar div{height:56px;font-size:11px!important;overflow:hidden;display:flex;align-items:flex-end;justify-content:center;padding-bottom:8px;border:2px solid;border-radius:14px;background:${C.fond};font-weight:700;font-size:14px}
.pv-pl-crew{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;font:700 17px var(--pv-police);margin-bottom:8px;white-space:nowrap}.pv-pl-crew i{display:inline-block;width:16px;height:16px;border-radius:50%;margin-right:7px;vertical-align:-1px}
.pv-pl-els{display:grid;grid-template-columns:repeat(7,1fr);gap:10px}.pv-pl-el{display:flex;height:40px;border-radius:12px;overflow:hidden;margin-bottom:6px}.pv-pl-el i{flex:1}.pv-pl-els b{font-size:14px}
.pv-pl-lum{display:flex;gap:12px;margin-bottom:8px}.pv-pl-lum div{flex:1;height:54px;display:flex;align-items:center;justify-content:center;font-weight:700;color:${C.doux}}
.pv-pl-bas{display:grid;grid-template-columns:minmax(0,2fr) minmax(0,1fr);gap:18px;margin-top:18px}
</style><div class="pv-planche"><h1>La charte du pivert</h1><div class="pv-doux">Le squelette des couleurs de l'île · plus tard les jeux</div>
<div class="pv-pl-cols">${bloc('Fonds et textes', fonds)}${bloc('Les boutons', boutons)}${bloc('Les ressources, partout pareil', res)}
${bloc('La roue : une couleur par outil', roue)}${bloc('Pastilles et rareté', past)}${bloc('Le crew : une couleur par membre', crew)}</div>
<div class="pv-pl-bas">${bloc('Les éléments, adoucis (avant → après)', els)}${bloc('La lumière', lum)}</div></div>`;
  }
  return { C, POLICE, OUTILS, RES, PASTILLES, CREW, RARETE, EL, num, rgba, css, planche };
})();
