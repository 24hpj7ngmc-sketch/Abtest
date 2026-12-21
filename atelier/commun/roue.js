// [commun/roue.js] (V21.4, commande de Grand Dieu tout-puissant « la roue du Marteau et la charte du pivert », étape 2) LA ROUE : le choix de l'outil et de ce qu'on tient,
// d'un seul geste. Un gros bouton « LA ROUE » sous le pouce ; garder le doigt dessus ouvre la roue au milieu de l'écran (le monde flou et assombri derrière) ;
// on glisse (un curseur suit le doigt depuis le centre de la roue), on lâche. Un appui court : l'arme suivante (le jeu décide).
// Dedans, les outils (6 ou 7), chacun sa couleur (la charte du pivert) ; dehors, un arc se déplie depuis la part visée : ses cases (vraies vignettes, icônes ou photos), 5 à la fois
// quand il y en a plus de 6 ; au bout de l'arc, une puce « +6 › » dit combien il en reste et l'arc tourne tout seul si le doigt y reste (« ‹ 3 » de l'autre côté,
// un fin rail sur le bord montre où on en est). Au centre, ce qu'on vise sur des rayons de lumière ; à droite, sa fiche.
// Module commun, pur au chargement (aucun DOM) : le lobby s'en sert (lobby/roue.js) ; les mini-jeux le reprendront pour leurs armes.
//
// LAROUE.creer(racine, o) rend R. o :
//   outils : [{ id, nom, c (couleur), icone (le dedans d'un <svg viewBox="0 0 24 24">, au trait) }] : les parts, dans le sens des aiguilles d'une montre depuis le haut
//   arc(id) : { items: [{ id, nom, img (url), icone (svg), lis (couleur du liseré), bloque (raison courte), sous (2e ligne), fiche }], sel (id de l'item en main), partSeule (V21.5 : lâcher sur la part elle-même a un sens ; le centre et la fiche montrent alors la part) }
//     ou null (pas d'arc : Déplacer, Vue d'en haut). fiche : { cap, nom, phrase, puces: [{ t, sorte: 'ok' | 'non' | 'neutre', c }] }
//   fiche(id) : la fiche d'un outil sans item visé ; actuel() : l'outil en main (le centre de la roue au départ) ; aide(id) : une ligne sous « GARDE · GLISSE · LÂCHE »
//   (V25.6) centre : { nom, icone, c, fiche() } : lâcher au centre a un sens (sur.centre()) ; tant que rien n'est visé, le centre le montre. Sans cette option, lâcher au centre ne fait rien
//   (V25.6) un item avec tenir (ms) : il ne se choisit pas en lâchant ; il faut rester dessus, un rond se remplit autour du curseur ; plein : la roue se ferme et sur.choix part tout de suite.
//     Lâcher trop tôt : sur.tropTot(outil, item) ; quitter la case : le rond repart de zéro
//   flou : vrai (défaut) le monde flou derrière ; faux : un voile brun sans flou (ou une fonction qui le dit à chaque ouverture)
//   sur : { court(), choix(outil, item | null), centre(), tropTot(outil, item), ouvre(), ferme() }
// R : { bouton, ouvrir(), fermer(lacher), ouverte(), maj() (les images ont changé), petit(oui), montre(oui), etat() (pour les tests), viser(x, y) (pour les tests) }
const LAROUE = (() => {
  const HOLD = 230, // ms : au-delà, l'appui ouvre la roue ; avant, c'est un appui court
    DA = 36, // degrés par case de l'arc
    VIS = 5, // cases montrées quand il y en a plus de 6
    RH = 46, // le centre
    R1 = 108, // le bord des six outils
    RA0 = 114, // l'arc
    RA1 = 196,
    GAIN = 1.25, // le curseur va un peu plus vite que le doigt
    GMAX = 5, // (V21.5) au plus, du côté du bord de l'écran
    AUTO0 = 380, // ms au bout de l'arc avant qu'il tourne tout seul
    AUTO = 250; // ms par case quand il tourne
  const C =
    typeof CHARTE === 'object'
      ? CHARTE.C
      : {
          fond: '#261a12',
          panneau: '#3a2a1f',
          panneauH: '#4a3627',
          surface: '#4a3627',
          bord: 'rgba(239, 228, 208, 0.14)',
          desactive: '#5a4636',
          texte: '#efe4d0',
          doux: '#b9a68a',
          encre: '#24170f',
          vert: '#7da35a',
          rouge: '#c23f55'
        };
  const POLICE = typeof CHARTE === 'object' ? CHARTE.POLICE : "'Fira Sans', 'Barlow', system-ui, sans-serif";
  const rgba = (h, a) => {
    const n = parseInt(String(h).slice(1), 16);
    return 'rgba(' + (n >> 16) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')';
  };
  const esc = s =>
    String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const rad = d => (d * Math.PI) / 180;
  const pt = (r, a) => [Math.cos(rad(a)) * r, Math.sin(rad(a)) * r];
  // une part d'anneau (angles en degrés, 0 = droite, sens des aiguilles d'une montre)
  function sect(r0, r1, a0, a1) {
    const g = a1 - a0 > 180 ? 1 : 0,
      [x0, y0] = pt(r1, a0),
      [x1, y1] = pt(r1, a1),
      [x2, y2] = pt(r0, a1),
      [x3, y3] = pt(r0, a0),
      f = v => v.toFixed(1);
    return `M${f(x0)} ${f(y0)}A${r1} ${r1} 0 ${g} 1 ${f(x1)} ${f(y1)}L${f(x2)} ${f(y2)}A${r0} ${r0} 0 ${g} 0 ${f(x3)} ${f(y3)}Z`;
  }
  function arcL(r, a0, a1) {
    const [x0, y0] = pt(r, a0),
      [x1, y1] = pt(r, a1);
    return `M${x0.toFixed(1)} ${y0.toFixed(1)}A${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1.toFixed(1)} ${y1.toFixed(1)}`;
  }
  const norm = a => ((((a + 180) % 360) + 360) % 360) - 180;
  const CADENAS =
    '<svg viewBox="0 0 12 14" width="10" height="12"><path fill="currentColor" d="M3 6V4a3 3 0 0 1 6 0v2h1v8H2V6zm1.5 0h3V4a1.5 1.5 0 0 0-3 0z"/></svg>';
  const ROUEIC =
    '<svg viewBox="0 0 24 24" class="rr-ic"><circle cx="12" cy="12" r="9.5"/><circle cx="12" cy="12" r="2.6" class="rr-moyeu"/><path d="M12 2.5v7M12 14.6v6.9M2.5 12h7M14.6 12h6.9M5.3 5.3l5 5M13.7 13.7l5 5M18.7 5.3l-5 5M10.3 13.7l-5 5"/></svg>';
  function css() {
    if (document.getElementById('laroue-css')) return;
    const s = document.createElement('style');
    s.id = 'laroue-css';
    s.textContent = `
.rr-bouton{position:absolute;z-index:41;width:84px;height:84px;border-radius:50%;padding:0;border:0;pointer-events:auto;touch-action:none;-webkit-tap-highlight-color:transparent;cursor:pointer;
box-shadow:0 4px 14px rgba(10,6,3,.55);font-family:${POLICE}}
.rr-bouton::before{content:'';position:absolute;inset:6px;border-radius:50%;background:radial-gradient(circle at 50% 35%,${C.panneauH},${C.fond});box-shadow:inset 0 0 0 1px rgba(239,228,208,.12)}
.rr-bouton span{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;height:100%;gap:2px;color:${C.texte};font:800 11.5px ${POLICE};letter-spacing:.02em;white-space:nowrap}
.rr-bouton .rr-ic{width:26px;height:26px;fill:none;stroke:${C.texte};stroke-width:1.6}
.rr-bouton .rr-moyeu{fill:var(--rrc,${C.texte});stroke:none}
.rr-bouton.on{transform:scale(.94)}
.rr-bouton.petit{width:58px;height:58px}.rr-bouton.petit::before{inset:4.5px}.rr-bouton.petit span{font-size:9px}.rr-bouton.petit .rr-ic{width:19px;height:19px}
.rr-bouton[hidden]{display:none}
.rr-voile{position:absolute;inset:0;z-index:40;pointer-events:none;background:${rgba(C.fond, 0.42)};-webkit-backdrop-filter:blur(5px) saturate(.85);backdrop-filter:blur(5px) saturate(.85);font-family:${POLICE};color:${C.texte};opacity:0;transition:opacity .12s}
.rr-voile.sansflou{-webkit-backdrop-filter:none;backdrop-filter:none;background:${rgba(C.fond, 0.62)}}
.rr-voile.vu{opacity:1}
.rr-roue{position:absolute;left:0;top:0;width:0;height:0}
.rr-roue>svg{position:absolute;overflow:visible;left:0;top:0}
.rr-p{fill:${C.panneau};stroke:${rgba(C.texte, 0.16)};stroke-width:1}
.rr-p.sel{fill:var(--c)}
.rr-rim{fill:none;stroke-width:5;stroke-linecap:butt}
.rr-cas{fill:${rgba(C.fond, 0.92)};stroke:${rgba(C.texte, 0.13)};stroke-width:1}
.rr-cas.sel{fill:var(--c);fill-opacity:.62;stroke:var(--c);stroke-width:2;filter:drop-shadow(0 0 7px var(--c))}
.rr-cas.bloque{fill:${C.desactive};fill-opacity:.9;stroke-dasharray:4 3}
.rr-lis{fill:none;stroke-width:3.5}
.rr-rail{fill:none;stroke:${rgba(C.texte, 0.16)};stroke-width:2.5}
.rr-rail.on{stroke:var(--c);stroke-width:3.5;stroke-linecap:round}
.rr-lab{position:absolute;left:0;top:0;transform:translate(-50%,-50%);display:flex;flex-direction:column;align-items:center;pointer-events:none;text-align:center}
.rr-lab b{font:700 12.5px/1.05 ${POLICE};color:${C.texte};text-shadow:0 1px 3px rgba(10,6,3,.9);max-width:86px}
.rr-lab.serre b{font-size:10.5px}
.rr-lab.serre svg{width:24px;height:24px}
.rr-lab.sel b{color:${C.encre};text-shadow:none}
.rr-lab svg{width:27px;height:27px;fill:none;stroke:var(--c);stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round;margin-bottom:3px}
.rr-lab.sel svg{stroke:${C.encre}}
.rr-it{position:absolute;left:0;top:0;width:max-content;transform:translate(-50%,-50%);display:flex;flex-direction:column;align-items:center;pointer-events:none;text-align:center;transition:opacity .1s}
.rr-it img{display:block;flex:none;width:68px;height:68px;object-fit:contain;filter:drop-shadow(0 3px 4px rgba(10,6,3,.55))}
.rr-it img.photo{width:108px;height:46px;margin:10px 0 4px}
.rr-it svg{width:30px;height:30px;fill:none;stroke:var(--c);stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round;margin:6px 0 6px}
.rr-it b{font:700 12.5px/1.08 ${POLICE};color:${C.texte};text-shadow:0 1px 3px rgba(10,6,3,.95);max-width:100px}
.rr-it small{font:600 10.5px ${POLICE};color:${rgba(C.texte, 0.55)};white-space:nowrap}
.rr-it.sel b{color:#fff8ec;text-shadow:0 1px 2px rgba(10,6,3,1),0 0 6px rgba(10,6,3,.8)}
.rr-it.bloque img{filter:grayscale(.7) brightness(.55)}
.rr-it.bloque b{color:${rgba(C.texte, 0.45)};font-size:11.5px}
.rr-it.bloque b svg{width:9px;height:11px;margin:0 3px 0 0;stroke:none;vertical-align:-1px}
.rr-it.loin{opacity:0}
.rr-ctr{position:absolute;left:0;top:0;transform:translate(-50%,-50%);border-radius:50%;overflow:hidden;pointer-events:none;
background:repeating-conic-gradient(from 0deg,${rgba(C.fond, 0.95)} 0 7.5deg,var(--cr) 7.5deg 15deg),${C.fond};box-shadow:0 0 0 3px var(--c),0 0 18px var(--c),inset 0 0 22px rgba(10,6,3,.9);display:flex;align-items:center;justify-content:center}
.rr-ctr img{width:82%;height:82%;object-fit:contain;filter:drop-shadow(0 3px 4px rgba(10,6,3,.6))}
.rr-ctr img.photo{width:90%;height:50%}
.rr-ctr svg{width:44%;height:44%;fill:none;stroke:var(--c);stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}
.rr-ctr b{position:absolute;left:0;right:0;bottom:17%;text-align:center;font:800 14px ${POLICE};color:${C.texte}}
.rr-ctr.nomme{background:${C.fond}}
.rr-ctr.nomme svg{margin-bottom:22%}
.rr-puce{position:absolute;left:0;top:0;transform:translate(-50%,-50%);padding:6px 12px;border-radius:16px;background:${rgba(C.fond, 0.9)};border:1.5px solid var(--c);color:${C.texte};font:800 15px ${POLICE};white-space:nowrap;box-shadow:0 0 12px ${rgba(C.fond, 0.6)}}
.rr-cur{position:absolute;left:0;top:0;width:34px;height:34px;margin:-17px 0 0 -17px;border-radius:50%;border:2.5px solid rgba(255,255,255,.88);background:rgba(255,255,255,.14);box-shadow:0 0 10px rgba(10,6,3,.5)}
.rr-cur[hidden]{display:none}
.rr-tenir{position:absolute;left:50%;top:50%;width:66px;height:66px;margin:-33px 0 0 -33px;transform:rotate(-90deg);fill:none;stroke-width:8;filter:drop-shadow(0 0 5px rgba(10,6,3,.6))}
.rr-tenir circle{stroke:rgba(255,255,255,.28)}.rr-tenir circle+circle{stroke:#fff}
.rr-fiche{position:absolute;box-sizing:border-box;padding:14px 18px 16px;border-radius:20px;background:linear-gradient(180deg,${C.panneauH},${C.fond});border:1.5px solid var(--c);box-shadow:0 14px 36px rgba(10,6,3,.55),0 0 18px ${rgba(C.fond, 0.4)}}
.rr-fiche .cap{font:700 10.5px ${POLICE};letter-spacing:.22em;text-transform:uppercase;color:${C.doux};margin-bottom:4px}
.rr-fiche h2{margin:0 0 6px;font:800 25px/1.1 ${POLICE};color:var(--cl)}
.rr-fiche p{margin:0 0 10px;font:400 14.5px/1.35 ${POLICE};color:${C.texte}}
.rr-fiche .puces{display:flex;flex-wrap:wrap;gap:7px}
.rr-fiche .puces span{padding:5px 11px;border-radius:13px;background:${rgba(C.fond, 0.85)};border:1px solid ${C.bord};font:700 13.5px ${POLICE};color:${C.texte}}
.rr-fiche .puces span.ok{color:#b9d79c;background:${rgba(C.vert, 0.22)};border-color:${rgba(C.vert, 0.45)}}
.rr-fiche .puces span.non{color:#f0a3b0;background:${rgba(C.rouge, 0.2)};border-color:${rgba(C.rouge, 0.5)}}
.rr-fiche .puces span.c{color:var(--pc);background:color-mix(in srgb,var(--pc) 22%,transparent);border-color:color-mix(in srgb,var(--pc) 45%,transparent)}
.rr-aide{position:absolute;text-align:center;font:800 12.5px ${POLICE};letter-spacing:.24em;color:${rgba(C.texte, 0.88)};text-shadow:0 1px 4px rgba(10,6,3,.9)}
.rr-aide small{display:block;margin-top:9px;font:700 12.5px ${POLICE};letter-spacing:0;color:${C.doux}}`;
    document.head.appendChild(s);
  }
  function creer(racine, opt) {
    const o = opt || {},
      sur = o.sur || {},
      OUT = o.outils || [],
      R = {};
    css();
    const rotOn = () => document.documentElement.classList.contains('rot'),
      gx = e => (rotOn() ? e.clientY : e.clientX),
      gy = e => (rotOn() ? innerWidth - e.clientX : e.clientY);
    // ---- le bouton
    const bt = (R.bouton = document.createElement('button'));
    bt.type = 'button';
    bt.className = 'rr-bouton';
    bt.setAttribute('aria-label', 'La roue');
    // le tour du bouton : une couleur par part, dans le même ordre que la roue
    const PAS = 360 / Math.max(1, OUT.length);
    bt.style.background = `conic-gradient(from ${(-PAS / 2).toFixed(2)}deg,${OUT.map((t, i) => `${t.c} ${(i * PAS).toFixed(2)}deg ${((i + 1) * PAS).toFixed(2)}deg`).join(',')})`;
    bt.innerHTML = '<span>' + ROUEIC + '<b>LA ROUE</b></span>';
    R.petit = oui => bt.classList.toggle('petit', !!oui);
    R.montre = oui => {
      if (bt.hidden === !oui) return;
      bt.hidden = !oui;
      if (!oui) R.fermer(false);
    };
    // ---- l'état de la roue ouverte
    let S = null; // { id, t0, x0, y0, ouverte, cx, cy, k, vx, vy, part, item, arcs: {}, off, offV, bout, boutT, autoT, el… }
    const outil = id => OUT.find(t => t.id === id) || OUT[0];
    const angleDe = i => -90 + i * (360 / Math.max(1, OUT.length));
    const arcDe = id => {
      if (!S.arcs[id]) S.arcs[id] = (o.arc && o.arc(id)) || null;
      return S.arcs[id];
    };
    const nVis = A => (A.items.length <= 6 ? A.items.length : VIS);
    function ouvrir() {
      if (!S) S = { id: null, ouverte: false };
      if (S.ouverte) return;
      S.ouverte = true;
      S.arcs = {};
      const W = racine.offsetWidth || innerWidth,
        H = racine.offsetHeight || innerHeight;
      S.k = Math.max(0.62, Math.min(1.12, (H - 14) / 2 / (RA1 + 10)));
      const fw = Math.min(300, Math.max(210, W * 0.29));
      // la place du bouton à droite : la fiche et l'aide s'arrêtent avant lui
      let res = 0;
      if (!bt.hidden && bt.offsetWidth) {
        const rb = bt.getBoundingClientRect(),
          rr = racine.getBoundingClientRect();
        res = Math.max(0, Math.round(rr.right - rb.left + 6 - 18));
      }
      const fx = Math.round(W - fw - 18 - res);
      S.cx = Math.round(Math.max(RA1 * S.k + 12, Math.min(W * 0.435, fx - 8 - (RA1 + 4) * S.k)));
      S.cy = Math.round(H / 2);
      S.vx = S.vy = 0;
      // (V21.5) la place qu'a le pouce de chaque côté (le bouton est au bord de l'écran) : de quoi aller jusqu'au bout de l'arc dans les quatre directions
      if (S.x0 !== undefined) {
        const loin = (RA1 + 16) * S.k,
          g = place => Math.max(GAIN, Math.min(GMAX, loin / Math.max(14, place)));
        S.gD = g(W - S.x0 - 6);
        S.gG = g(S.x0 - 6);
        S.gB = g(H - S.y0 - 6);
        S.gH = g(S.y0 - 6);
      }
      S.part = null;
      S.item = null;
      S.off = S.offV = 0;
      S.bout = 0;
      const act = o.actuel ? o.actuel() : null;
      S.depart = act;
      // le voile, la roue, la fiche, l'aide
      const v = (S.el = document.createElement('div'));
      v.className = 'rr-voile' + ((typeof o.flou === 'function' ? o.flou() : o.flou) === false ? ' sansflou' : '');
      v.innerHTML = `<div class="rr-roue" style="transform:translate(${S.cx}px,${S.cy}px) scale(${S.k.toFixed(3)})"><svg class="rr-svg" width="1" height="1"></svg><div class="rr-labs"></div><div class="rr-its"></div><div class="rr-ctr"></div><div class="rr-cur"></div></div>
<div class="rr-fiche" style="left:${fx}px;top:${Math.round(H * 0.17)}px;width:${Math.round(fw)}px"></div>
<div class="rr-aide" style="left:${fx}px;width:${Math.round(fw)}px;top:${Math.round(H * 0.17)}px">GARDE · GLISSE · LÂCHE<small></small></div>`;
      racine.appendChild(v);
      S.svg = v.querySelector('.rr-svg');
      S.labs = v.querySelector('.rr-labs');
      S.its = v.querySelector('.rr-its');
      S.ctr = v.querySelector('.rr-ctr');
      S.cur = v.querySelector('.rr-cur');
      S.fiche = v.querySelector('.rr-fiche');
      S.aide = v.querySelector('.rr-aide');
      S.ctr.style.width = S.ctr.style.height = RH * 2 - 4 + 'px';
      // les six parts : formes et étiquettes (une fois)
      const pas = 360 / OUT.length;
      let svg = '',
        labs = '';
      OUT.forEach((t, i) => {
        const a = angleDe(i);
        svg += `<path class="rr-p" data-o="${esc(t.id)}" style="--c:${t.c}" d="${sect(RH + 3, R1, a - pas / 2 + 0.8, a + pas / 2 - 0.8)}"/>`;
        svg += `<path class="rr-rim" stroke="${t.c}" d="${arcL(R1 - 2.5, a - pas / 2 + 0.8, a + pas / 2 - 0.8)}"/>`;
        const [x, y] = pt((RH + R1) / 2 + 2, a);
        labs += `<div class="rr-lab${OUT.length > 6 ? ' serre' : ''}" data-o="${esc(t.id)}" style="--c:${t.c};transform:translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-50%)"><svg viewBox="0 0 24 24">${t.icone || ''}</svg><b>${esc(t.nom)}</b></div>`;
      });
      S.base = svg;
      S.labs.innerHTML = labs;
      R.dessine();
      requestAnimationFrame(() => S && S.el && S.el.classList.add('vu'));
      bt.classList.add('on');
      if (sur.ouvre) sur.ouvre();
      boucle();
    }
    R.ouvrir = () => {
      if (!S) S = { id: null };
      ouvrir();
    };
    R.ouverte = () => !!(S && S.ouverte);
    // ---- viser : le curseur (vx, vy, depuis le centre de la roue) choisit la part, puis la case de l'arc
    function viser() {
      const d = Math.hypot(S.vx, S.vy),
        a = (Math.atan2(S.vy, S.vx) * 180) / Math.PI,
        pas = 360 / OUT.length;
      const partSous = () => OUT[Math.round(norm(a + 90) / pas + OUT.length) % OUT.length].id;
      // le geste : vers l'extérieur (vers l'arc) ou de côté (vers une autre part)
      const mx = S.vx - (S.pvx || 0),
        my = S.vy - (S.pvy || 0),
        ml = Math.hypot(mx, my),
        dehors = ml > 0.5 && d > 0 && (mx * S.vx + my * S.vy) / d > 0.45 * ml;
      S.pvx = S.vx;
      S.pvy = S.vy;
      S.bout = 0;
      if (d < RH * 0.75) {
        S.part = null;
        S.item = null;
        return;
      }
      // l'arc de la part visée : la case sous le doigt (null : loin de l'arc)
      const relDe = q => {
        const A = arcDe(q);
        if (!A || !A.items.length) return null;
        const V = nVis(A),
          r = norm(a - angleDe(OUT.findIndex(t => t.id === q))) / DA + (V - 1) / 2;
        return r < -1.6 || r > V - 1 + 1.6 ? null : r;
      };
      if (d <= R1 + 4) {
        // en route vers l'arc déplié, on traverse le bord d'une autre part en diagonale : la part visée reste
        const r = S.part && dehors && d > RH + (R1 - RH) * 0.4 ? relDe(S.part) : null,
          V = r === null ? 0 : nVis(arcDe(S.part));
        if (r !== null && r > -0.6 && r < V - 0.4) {
          S.item = null;
          return;
        }
        const p = partSous();
        if (p !== S.part) {
          S.part = p;
          S.item = null;
          const A = arcDe(p);
          S.off = S.offV = A
            ? Math.max(0, Math.min(A.items.length - nVis(A), A.items.findIndex(x => x.id === A.sel) - 2))
            : 0;
        }
        S.item = null;
        return;
      }
      // dehors : l'arc de la part visée, ou une autre part si le doigt est loin de son arc
      let p = S.part || partSous(),
        rel = relDe(p);
      if (rel === null) {
        p = partSous();
        rel = relDe(p);
      }
      if (p !== S.part) {
        S.part = p;
        const A = arcDe(p);
        S.off = S.offV = A
          ? Math.max(0, Math.min(A.items.length - nVis(A), A.items.findIndex(x => x.id === A.sel) - 2))
          : 0;
      }
      if (rel === null) {
        S.item = null;
        return;
      }
      const A = arcDe(p);
      const V = nVis(A),
        n = A.items.length;
      if (rel > V - 1 + 0.45 && S.off < n - V) S.bout = 1;
      else if (rel < -0.45 && S.off > 0) S.bout = -1;
      const j = Math.max(0, Math.min(V - 1, Math.round(rel)));
      S.item = A.items[Math.min(n - 1, Math.round(S.offV) + j)] || null;
    }
    // (V25.6) la case à tenir : le temps passé dessus (0 à 1) ; une autre case, ou aucune : de zéro
    const TOUR = 2 * Math.PI * 28;
    const aTenir = () => (S && S.item && S.item.tenir && !S.item.bloque ? S.item : null);
    function tenuK(t) {
      const it = aTenir(),
        k = it ? S.part + '|' + it.id : '';
      if (k !== (S.tenK || '')) {
        S.tenK = k;
        S.ten0 = t;
      }
      return it ? Math.min(1, (t - S.ten0) / it.tenir) : 0;
    }
    // à chaque image : le rond autour du curseur ; plein, c'est fait (vrai : la roue est fermée)
    function tenu(t) {
      const k = tenuK(t);
      if (k >= 1) {
        R.fermer(true);
        return true;
      }
      if (k !== S.tenV) {
        S.tenV = k;
        S.cur.innerHTML = k
          ? `<svg class="rr-tenir" viewBox="0 0 66 66"><circle cx="33" cy="33" r="28"/><circle cx="33" cy="33" r="28" stroke-dasharray="${(k * TOUR).toFixed(1)} 999"/></svg>`
          : '';
      }
      return false;
    }
    // l'arc tourne tout seul quand le doigt reste au bout
    let raf = 0;
    function boucle() {
      cancelAnimationFrame(raf);
      const pas = () => {
        if (!S || !S.ouverte) return;
        const t = performance.now();
        if (S.bout) {
          if (!S.boutT) S.boutT = t + AUTO0;
          if (t >= S.boutT) {
            const A = arcDe(S.part);
            if (A) {
              S.off = Math.max(0, Math.min(A.items.length - nVis(A), S.off + S.bout));
              S.boutT = t + AUTO;
            }
          }
        } else S.boutT = 0;
        if (tenu(t)) return;
        const avant = S.offV;
        S.offV += (S.off - S.offV) * 0.35;
        if (Math.abs(S.off - S.offV) < 0.01) S.offV = S.off;
        if (S.offV !== avant) {
          viser();
          R.dessine();
        }
        raf = requestAnimationFrame(pas);
      };
      raf = requestAnimationFrame(pas);
    }
    const ficheHtml = (F, c) => {
      if (!F) return '';
      const cl = c;
      return (
        `<div class="cap">${esc(F.cap || '')}</div><h2 style="--cl:${cl}">${esc(F.nom || '')}</h2>` +
        (F.phrase ? `<p>${esc(F.phrase)}</p>` : '') +
        `<div class="puces">${(F.puces || [])
          .map(
            p =>
              `<span class="${p.c ? 'c' : esc(p.sorte || '')}"${p.c ? ` style="--pc:${p.c}"` : ''}>${esc(p.t)}</span>`
          )
          .join('')}</div>`
      );
    };
    // ---- dessiner (à chaque changement : part, case, défilement)
    R.dessine = () => {
      if (!S || !S.ouverte) return;
      const ctr = !S.part && o.centre ? o.centre : null, // (V25.6) rien de visé : le centre a un sens
        part = S.part || S.depart,
        T = outil(part),
        c = ctr ? ctr.c : T.c,
        A = S.part ? arcDe(S.part) : null;
      let svg = S.base,
        its = '';
      for (const p of S.labs.children) p.classList.toggle('sel', p.dataset.o === S.part);
      if (A && A.items.length) {
        const i0 = OUT.findIndex(t => t.id === S.part),
          a0 = angleDe(i0),
          V = nVis(A),
          n = A.items.length;
        for (let i = 0; i < n; i++) {
          const r = i - S.offV;
          if (r < -0.6 || r > V - 0.4) continue;
          const it = A.items[i],
            a = a0 + (r - (V - 1) / 2) * DA,
            sel = S.item === it,
            cl = it.bloque ? 'bloque' : sel ? 'sel' : '';
          svg += `<path class="rr-cas ${cl}" style="--c:${it.lis || c}" d="${sect(RA0, RA1, a - DA / 2 + 1, a + DA / 2 - 1)}"/>`;
          if (it.lis)
            svg += `<path class="rr-lis" stroke="${it.lis}" d="${arcL(RA1 - 2, a - DA / 2 + 1.5, a + DA / 2 - 1.5)}"/>`;
          const [x, y] = pt((RA0 + RA1) / 2 + 2, a),
            fade = r < 0 ? 1 + r : r > V - 1 ? V - r : 1,
            vis = it.img
              ? `<img src="${esc(it.img)}" class="${it.photo ? 'photo' : ''}" alt="">`
              : `<svg viewBox="0 0 24 24">${it.icone || ''}</svg>`;
          its += `<div class="rr-it ${cl}" style="--c:${it.lis || c};--cl:${rgba(it.lis || c, 1)};opacity:${Math.max(0, Math.min(1, fade)).toFixed(2)};transform:translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-50%)${sel ? ' scale(1.12)' : ''}">${vis}<b>${it.bloque ? CADENAS : ''}${esc(it.nom)}</b>${it.bloque || it.sous ? `<small>${esc(it.bloque || it.sous)}</small>` : ''}</div>`;
        }
        // le rail (où on en est) et les puces « ‹ 3 » « +6 › »
        if (n > V) {
          const b0 = a0 - (V * DA) / 2,
            b1 = a0 + (V * DA) / 2,
            u0 = b0 + ((b1 - b0) * S.offV) / n,
            u1 = b0 + ((b1 - b0) * (S.offV + V)) / n;
          svg += `<path class="rr-rail" d="${arcL(RA1 + 9, b0, b1)}"/><path class="rr-rail on" style="--c:${c}" d="${arcL(RA1 + 9, u0, u1)}"/>`;
          const apres = n - V - Math.round(S.off),
            avant = Math.round(S.off);
          const dans = ([x, y]) => {
            const L = ((racine.offsetHeight || innerHeight) / 2 - 22) / S.k;
            return [x, Math.max(-L, Math.min(L, y))];
          };
          if (apres > 0) {
            const [x, y] = dans(pt(RA1 + 30, b1 + 8));
            its += `<div class="rr-puce" style="--c:${c};transform:translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-50%)">+${apres} ›</div>`;
          }
          if (avant > 0) {
            const [x, y] = dans(pt(RA1 + 30, b0 - 8));
            its += `<div class="rr-puce" style="--c:${c};transform:translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-50%)">‹ ${avant}</div>`;
          }
        }
      }
      S.svg.innerHTML = svg;
      S.its.innerHTML = its;
      for (const p of S.svg.querySelectorAll('.rr-p')) p.classList.toggle('sel', p.dataset.o === S.part);
      // le centre : ce qu'on vise, sur des rayons de sa couleur
      const it = S.item || (A && !A.partSeule && A.items.find(x => x.id === A.sel)) || null; // (V21.5) partSeule : la part elle-même a un sens (Main : la main vide)
      S.ctr.style.setProperty('--c', c);
      S.ctr.style.setProperty('--cr', rgba(c, 0.3));
      const vis = ctr
        ? `<svg viewBox="0 0 24 24">${ctr.icone || ''}</svg><b>${esc(ctr.nom)}</b>`
        : it && it.img
          ? `<img src="${esc(it.img)}" class="${it.photo ? 'photo' : ''}" alt="">`
          : `<svg viewBox="0 0 24 24">${(it && it.icone) || T.icone || ''}</svg>`;
      if (S.ctrK !== vis) {
        S.ctrK = vis;
        S.ctr.innerHTML = vis;
        S.ctr.classList.toggle('nomme', !!ctr);
      }
      S.cur.hidden = !!ctr; // au centre, il cacherait ce qu'on choisit
      S.cur.style.transform = `translate(${(S.vx / S.k).toFixed(1)}px,${(S.vy / S.k).toFixed(1)}px)`;
      // la fiche
      const F = ctr ? ctr.fiche && ctr.fiche() : it ? it.fiche : o.fiche ? o.fiche(part) : null;
      S.fiche.style.setProperty('--c', c);
      const fh = ficheHtml(F, it && it.lis && !it.bloque && part === 'main' ? it.lis : c);
      if (S.ficheK !== fh) {
        S.ficheK = fh;
        S.fiche.innerHTML = fh;
        S.fiche.hidden = !fh;
      }
      S.aide.style.top = (S.fiche.hidden ? 0 : S.fiche.offsetTop + S.fiche.offsetHeight) + 22 + 'px';
      const ad = (o.aide && o.aide(ctr ? 'centre' : part)) || '';
      if (S.aideK !== ad) {
        S.aideK = ad;
        S.aide.lastChild.textContent = ad;
      }
    };
    // ---- fermer : lâcher sur une case ou une part la choisit ; au centre, rien ne change (ou sur.centre, avec l'option centre)
    R.fermer = lacher => {
      if (!S) return;
      const tot = lacher && S.ouverte && !!aTenir() && tenuK(performance.now()) < 1, // (V25.6) lâché avant que le rond soit plein
        s = S;
      S = null;
      clearTimeout(s.t);
      cancelAnimationFrame(raf);
      bt.classList.remove('on');
      if (!s.ouverte) return;
      if (s.el) s.el.remove();
      if (sur.ferme) sur.ferme();
      if (!lacher) return;
      if (tot) {
        if (sur.tropTot) sur.tropTot(s.part, s.item.id);
      } else if (s.part) {
        if (sur.choix) sur.choix(s.part, s.item ? s.item.id : null);
      } else if (o.centre && sur.centre) sur.centre();
    };
    // ---- le geste
    bt.addEventListener('pointerdown', e => {
      e.preventDefault();
      e.stopPropagation();
      if (S) return;
      try {
        bt.setPointerCapture(e.pointerId);
      } catch (_) {}
      S = { id: e.pointerId, ouverte: false, x: gx(e), y: gy(e), x0: gx(e), y0: gy(e) };
      bt.classList.add('on');
      S.t = setTimeout(() => S && !S.ouverte && ouvrir(), HOLD);
    });
    bt.addEventListener('pointermove', e => {
      if (!S || S.id !== e.pointerId) return;
      const x = gx(e),
        y = gy(e);
      if (!S.ouverte) {
        if (Math.hypot(x - S.x0, y - S.y0) > 14) {
          clearTimeout(S.t);
          ouvrir();
        } else return;
      }
      const lim = (RA1 + 16) * S.k,
        dx = x - S.x0,
        dy = y - S.y0;
      // (V21.5) le curseur suit le doigt depuis son point de départ ; du côté où le pouce manque de place (le bord de l'écran), il va plus vite
      S.vx = dx * (dx > 0 ? S.gD || GAIN : S.gG || GAIN);
      S.vy = dy * (dy > 0 ? S.gB || GAIN : S.gH || GAIN);
      const d = Math.hypot(S.vx, S.vy);
      if (d > lim) {
        S.vx *= lim / d;
        S.vy *= lim / d;
      }
      S.x = x;
      S.y = y;
      const av = (S.part || '') + '|' + (S.item ? S.item.id : '') + '|' + S.bout;
      viser();
      if (av !== (S.part || '') + '|' + (S.item ? S.item.id : '') + '|' + S.bout) R.dessine();
      else S.cur.style.transform = `translate(${(S.vx / S.k).toFixed(1)}px,${(S.vy / S.k).toFixed(1)}px)`;
    });
    const fin = e => {
      if (!S || S.id !== e.pointerId) return;
      if (!S.ouverte) {
        clearTimeout(S.t);
        S = null;
        bt.classList.remove('on');
        if (e.type === 'pointerup' && sur.court) sur.court();
        return;
      }
      R.fermer(e.type === 'pointerup');
    };
    bt.addEventListener('pointerup', fin);
    bt.addEventListener('pointercancel', fin);
    // pour les tests : poser le curseur (en pixels depuis le centre de la roue, à l'échelle 1) et lire l'état
    R.viser = (x, y) => {
      if (!S || !S.ouverte) return;
      S.vx = x * S.k;
      S.vy = y * S.k;
      viser();
      R.dessine();
    };
    R.tourne = () => {
      if (!S || !S.ouverte || !S.bout) return;
      const A = arcDe(S.part);
      S.off = S.offV = Math.max(0, Math.min(A.items.length - nVis(A), S.off + S.bout));
      viser();
      R.dessine();
    };
    R.etat = () =>
      S && S.ouverte
        ? {
            ouverte: true,
            part: S.part,
            item: S.item ? S.item.id : null,
            off: S.off,
            bout: S.bout,
            tenu: S.tenV || 0, // (V25.6) le rond d'une case à tenir (0 à 1)
            centre: S.ctr.textContent,
            vis: [...S.its.querySelectorAll('.rr-it')].map(e => e.textContent),
            puces: [...S.its.querySelectorAll('.rr-puce')].map(e => e.textContent),
            fiche: S.fiche.textContent,
            k: S.k,
            cx: S.cx,
            cy: S.cy,
            g: { d: S.gD || GAIN, gch: S.gG || GAIN, b: S.gB || GAIN, h: S.gH || GAIN } // (V21.5) la vitesse du curseur de chaque côté
          }
        : { ouverte: false };
    R.maj = () => {
      if (!S || !S.ouverte) return;
      S.arcs = {};
      S.ctrK = '';
      viser();
      R.dessine();
    };
    // l'angle d'un outil et d'une case (pour les tests et les photos) : le point où poser le curseur
    R.ou = (id, j) => {
      const i = OUT.findIndex(t => t.id === id),
        a = angleDe(i);
      if (j === undefined) return pt((RH + R1) / 2, a);
      const A = S && S.ouverte ? arcDe(id) : null,
        V = A ? nVis(A) : VIS;
      return pt((RA0 + RA1) / 2, a + (j - (V - 1) / 2) * DA);
    };
    return R;
  }
  return { creer, css };
})();
