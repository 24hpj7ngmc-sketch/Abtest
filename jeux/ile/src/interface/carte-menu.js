// [commun/carte-menu.js] Le menu de la grande carte, le même partout (lobby et mini-jeux) : CARTEMENU.
// V16.1, demande de Frédéric (1er déc. 2026) : « un onglet Paramètres dans la mini-carte, à gauche, qui regroupe tous les paramètres
// généraux (saut auto, son…) » ; « un onglet paramètre supplémentaire pour chaque zone (lobby / mini-jeux) pour leurs réglages
// indépendants et spécifiques » ; l'onglet Multi (en partie : les joueurs de la partie, le multi se règle au lobby) ; puis « la présentation
// d'avant m'allait bien » : des lignes comme avant, chacune ouvre sa page (pas de barre d'onglets) ; plus de
// « Mode dev » ni d'« Outils dev » dans ce menu : le bouton DEV sous la mini-carte suffit (5 touches en 4 s sur le numéro de version,
// en bas de l'onglet Paramètres, le montrent ou le cachent ; aucun message, c'est voulu).
// L'original est atelier/commun/carte-menu.js ; les jeux en ont une copie refaite par atelier/outils/communs.sh (ne jamais modifier une copie).
// Mode d'emploi : atelier/commun/LISEZMOI.md.
const CARTEMENU = (() => {
  // le réglage général « Caméra » : la vitesse de rotation au doigt est multipliée par v (1 = la vitesse d'avant)
  const CAMERA = [
    { v: 0.7, n: 'lente' },
    { v: 1, n: 'normale' },
    { v: 1.35, n: 'rapide' },
    { v: 1.7, n: 'très rapide' }
  ];
  const camera = v => (CAMERA.some(c => c.v === +v) ? +v : 1);
  const camNom = v => CAMERA.find(c => c.v === camera(v)).n;
  const camSuivante = v => CAMERA[(CAMERA.findIndex(c => c.v === camera(v)) + 1) % CAMERA.length].v;
  // les variables du jeu (--fg, --panel-solid, --line, --mute, --gold, --danger, --display, --body), avec une valeur de secours
  const CSS = `
.cm .cm-haut{display:flex;align-items:center;justify-content:space-between;gap:10px;flex:none}
.cm .cm-titre{margin:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;flex:none}
.cm .cm-fermer{flex:none;margin:0;padding:7px 12px;border-radius:999px;border:1px solid var(--gold,#ffcf5a);background:var(--gold,#ffcf5a);color:#10202a;font:700 13px var(--display,system-ui);touch-action:manipulation;-webkit-tap-highlight-color:transparent}
.cm .cm-retour{flex:none;margin:0;min-height:36px;padding:6px 12px 6px 8px;border-radius:999px;border:1px solid var(--line,rgba(255,255,255,.18));background:var(--panel-solid,#0d2a37);color:var(--fg,#ecf7f8);font:700 13px var(--display,system-ui);touch-action:manipulation;-webkit-tap-highlight-color:transparent}
.cm .cm-bas{display:flex;flex:none;margin-top:2px;border:1px solid var(--gold,#ffcf5a);border-radius:9px;overflow:hidden}
.cm .cm-bas button{flex:1 1 0;min-width:0;min-height:42px;margin:0;border:0;border-radius:0;padding:9px 8px;font:700 14px var(--display,system-ui);touch-action:manipulation;-webkit-tap-highlight-color:transparent}
.cm .cm-bas .cm-reprendre{background:var(--gold,#ffcf5a);color:#10202a}
.cm .cm-bas .cm-quitter{background:var(--panel-solid,#0d2a37);color:var(--danger,#ff7a6b);border-right:1px solid var(--gold,#ffcf5a)}
.cm .cm-bas .cm-quitter.arme{background:var(--danger,#ff7a6b);color:#fff}
.cm .cm-sous{margin:0;color:var(--mute,#a2c0c7);font-size:12px;line-height:1.3;flex:none}
.cm .cm-ouvre b{margin-left:auto}
.cm .cm-ouvre i{font-style:normal;font-size:20px;line-height:1;color:var(--mute,#a2c0c7);margin-left:2px}
.cm .cm-corps{display:flex;flex-direction:column;gap:7px;flex:none}
.cm .cm-corps:has(> :nth-child(6)){gap:5px}
.cm .cm-corps:has(> :nth-child(6)) > .cm-l{min-height:37px;padding-top:7px;padding-bottom:7px}
.cm .cm-cur{box-sizing:border-box}.cm .cm-cur input{flex:1;min-width:60px;height:16px;margin:0;padding:0;accent-color:var(--accent,#e8b04a)}.cm .cm-cur b{min-width:42px;text-align:right}
.cm .cm-l{display:flex;justify-content:space-between;align-items:center;gap:8px;width:100%;min-height:42px;margin:0;text-align:left;border:1px solid var(--line,rgba(255,255,255,.18));border-radius:9px;background:var(--panel-solid,#0d2a37);color:var(--fg,#ecf7f8);padding:9px 12px;font:600 13px var(--body,system-ui);touch-action:manipulation;-webkit-tap-highlight-color:transparent}
.cm .cm-l b{font-family:var(--display,inherit);font-weight:700;color:var(--gold,#ffcf5a);white-space:nowrap}
.cm .cm-l small{color:var(--mute,#a2c0c7);font-weight:500}
.cm .cm-l.warn{color:var(--danger,#ff7a6b);border-color:var(--danger,#ff7a6b)}
.cm .cm-rang{display:flex;flex-direction:column;gap:5px;color:var(--mute,#a2c0c7);font-size:12px}
.cm .cm-rang>div{display:flex;gap:6px}
.cm .cm-rang .cm-l{flex:1;justify-content:center;padding:8px 6px}
.cm .cm-l .mk-p{margin-left:7px}
.cm .cm-note{margin:0;color:var(--mute,#a2c0c7);font-size:12px;line-height:1.35}
.cm .cm-j{display:flex;align-items:center;gap:9px;min-height:38px;padding:5px 10px;border-radius:9px;background:rgba(0,0,0,.22);border:1px solid var(--line,rgba(255,255,255,.18))}
.cm .cm-j i{width:24px;height:24px;flex:none;border-radius:50%;display:grid;place-items:center;background:var(--c,#cfe);color:#10202a;font:700 12px var(--display,system-ui);font-style:normal}
.cm .cm-j span{flex:1;min-width:0;color:var(--fg,#ecf7f8);font-weight:600;font-size:13px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.cm .cm-j small{flex:none;color:var(--mute,#a2c0c7);font-size:11px}
.cm .cm-ef{display:flex;flex-direction:column;gap:4px}
.cm .cm-ef-t{display:flex;justify-content:space-between;margin:2px 0 0;font:700 11px var(--display,system-ui);color:var(--mute,#a2c0c7);text-transform:uppercase;letter-spacing:.06em}
.cm .cm-ef-l{display:grid;grid-template-columns:repeat(auto-fill,minmax(215px,1fr));gap:4px 8px}
.cm .cm-ef-l div{display:flex;align-items:center;gap:7px;min-width:0;padding:3px 8px 3px 4px;border:1px solid var(--line,rgba(255,255,255,.18));border-radius:9px;background:rgba(0,0,0,.18)}
.cm .cm-ef-l i{--r:#c9d6db;width:24px;height:24px;flex:none;border-radius:50%;display:grid;place-items:center;font:900 12px/1 var(--display,system-ui);font-style:normal;color:var(--r);background:rgba(8,24,32,.88);border:2px solid var(--r);box-sizing:border-box}
.cm .cm-ef-l span{flex:1;min-width:0;line-height:1.15}
.cm .cm-ef-l b{display:block;font:800 12.5px var(--display,system-ui);color:var(--fg,#ecf7f8)}
.cm .cm-ef-l small{display:block;color:var(--mute,#a2c0c7);font-size:11px}
.cm .cm-ef-l em{flex:none;font-style:normal;font:800 12.5px var(--display,system-ui);color:var(--gold,#ffcf5a);white-space:nowrap}
.cm .cm-ef p{margin:0;color:var(--mute,#a2c0c7);font-size:12px}
.cm{position:relative;overflow-x:hidden!important}
.cm-entre{animation:cmEntre .2s cubic-bezier(.2,.8,.25,1) backwards}
.cm-sort{position:absolute;left:0;top:0;width:100%;min-height:100%;box-sizing:border-box;z-index:3;pointer-events:none;display:flex;flex-direction:column;gap:7px;padding:inherit;background:var(--panel-solid,#0d2a37);animation:cmSort .2s cubic-bezier(.5,0,.8,.4) both}
@keyframes cmEntre{from{transform:translateX(110%)}to{transform:none}}
@keyframes cmSort{from{transform:none}to{transform:translateX(110%)}}
@media (prefers-reduced-motion:reduce){.cm-entre,.cm-sort{animation:none}}
.cm-ver{position:absolute;z-index:4;top:calc(4px + env(safe-area-inset-top,0px));right:max(10px,env(safe-area-inset-right,0px));min-width:44px;min-height:44px;margin:0;padding:0 8px;border:0;background:none;color:var(--mute,#a2c0c7);font:600 13px var(--display,system-ui);text-align:right;touch-action:manipulation;-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent}`;
  const esc = s =>
    String(s == null ? '' : s).replace(
      /[&<>"']/g,
      c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]
    );
  // (pastilles) la marque d'une ligne ou d'une page : option `pastille: 'rec' | 'up' | 'new'` (ATH.marque, petit) ; rien si le jeu ne la donne pas ou si ATH n'est pas là
  const marque = s => (s && typeof ATH === 'object' && ATH.marque ? ATH.marque(s, { petit: true }) : '');
  const couleurSure = c => (/^#[0-9a-f]{3,8}$|^rgba?\([0-9., ]+\)$/i.test(String(c || '')) ? c : '#cfe');
  function css() {
    if (document.getElementById('cm-css')) return;
    const st = document.createElement('style');
    st.id = 'cm-css';
    st.textContent = CSS;
    document.head.appendChild(st);
  }
  // Les réglages généraux : toujours les mêmes, dans le même ordre, partout. r = { son: [lire, écrire], musique: [lire, écrire] (facultatif), sautAuto: [lire, écrire], camera: [lire, écrire] }
  // (lire() rend la valeur, écrire(v) la change, la garde et la transmet : c'est au jeu de le faire).
  // (île vivante) « Musique : oui / non », juste sous le Son et séparé de lui : couper la musique garde les bruitages ; un jeu d'avant qui ne donne pas `musique` n'a pas la ligne.
  function generaux(r) {
    return [
      { id: 'snd', nom: 'Son', val: r.son[0]() ? 'activé' : 'coupé', fait: () => r.son[1](!r.son[0]()) },
      // (15/12) avec musVol: [lire, écrire] (0 à 100, 0 = coupée), la ligne Musique devient une barre de volume (même place, même hauteur)
      r.musVol && { id: 'mus', nom: 'Musique', curseur: 1, val: r.musVol[0](), fait: v => r.musVol[1](v) },
      !r.musVol &&
        r.musique && {
          id: 'mus',
          nom: 'Musique',
          val: r.musique[0]() ? 'oui' : 'non',
          fait: () => r.musique[1](!r.musique[0]())
        },
      { id: 'aj', nom: 'Saut auto', val: r.sautAuto[0]() ? 'oui' : 'non', fait: () => r.sautAuto[1](!r.sautAuto[0]()) },
      { id: 'cam', nom: 'Caméra', val: camNom(r.camera[0]()), fait: () => r.camera[1](camSuivante(r.camera[0]())) }
    ];
  }
  // L'onglet Multi d'une partie : les joueurs (liste de { nom, couleur, info, moi }), puis une note.
  function joueurs(liste, note) {
    const L = (liste || []).map(j => ({ joueur: j }));
    if (note) L.push({ note });
    return L;
  }
  // (effets, commun/effets.js) le détail des effets de la partie, dans la page « Partie » : { effets: E.page(droite) } = { titre, droite, liste: [{ ic, couleur, nom, d, tot }] }
  function blocEffets(f) {
    const L = Array.isArray(f.liste) ? f.liste : [];
    return (
      `<div class="cm-ef" data-ef="${L.length}"><p class="cm-ef-t"><span>${esc(f.titre || 'Tes effets')}</span><span>${esc(f.droite || '')}</span></p>` +
      (L.length
        ? `<div class="cm-ef-l">${L.map(
            x =>
              `<div><i style="--r:${couleurSure(x.couleur)}">${esc(String(x.ic || '?').slice(0, 2))}</i><span><b>${esc(x.nom)}</b><small>${esc(
                x.d || ''
              )}</small></span><em>${esc(x.tot || '')}</em></div>`
          ).join('')}</div>`
        : '<p>Ramasse les effets au sol : choisis-en 1 sur 3, ils durent toute la partie.</p>') +
      '</div>'
    );
  }
  function ligne(l) {
    if (l.effets) return blocEffets(l.effets);
    if (l.note != null) return `<p class="cm-note">${l.note}</p>`;
    if (l.joueur) {
      const j = l.joueur,
        n = String(j.nom || '?');
      return `<div class="cm-j" style="--c:${couleurSure(j.couleur)}"><i>${esc(n.charAt(0).toUpperCase())}</i><span>${esc(n)}${
        j.moi ? ' <small>(toi)</small>' : ''
      }</span>${j.info ? `<small>${esc(j.info)}</small>` : ''}</div>`;
    }
    if (l.curseur)
      return `<label class="cm-l cm-cur" data-a="${esc(l.id)}"><span>${l.nom}</span><input type="range" min="0" max="100" step="5" value="${+l.val || 0}" data-c="${esc(l.id)}"><b>${+l.val || 0} %</b></label>`;
    if (l.boutons)
      return `<div class="cm-rang"><span>${l.texte || ''}</span><div>${l.boutons.map(bouton).join('')}</div></div>`;
    return bouton(l);
  }
  function bouton(l) {
    return `<button class="cm-l${l.classe ? ' ' + l.classe : ''}" data-a="${esc(l.id)}" type="button"><span>${l.nom}${marque(l.pastille)}</span>${
      l.val != null ? `<b>${l.val}</b>` : ''
    }</button>`;
  }
  // 5 touches en 4 s sur le numéro de version : le secret du mode dev (aucun message ici)
  let taps = [];
  // le dernier doigt posé l'a-t-il été dans un menu de carte ? (voir dessiner)
  let dedans = false,
    ecoute = false;
  // Dessine le menu dans el (la colonne de gauche de la grande carte, #mapOpt). Présentation « comme avant » (choix de Frédéric, 1/12) :
  // l'accueil est une liste de grosses lignes, une par page (« Paramètres › », « Lobby › » ou « Partie › », « Multi › »), puis « Quitter | Reprendre » ;
  // une page montre « ‹ Retour » et « Reprendre » en haut, son titre, ses lignes. Le numéro de version est dans le coin haut droit de la grande carte.
  //   o.titre, o.sous (une ligne sous le titre, facultative), o.onglets = [{ id, nom, resume, lignes, pastille }] (resume : un mot à droite de la ligne d'accueil),
  //   o.actif ('' = l'accueil, sinon l'id de la page ouverte), o.choisir(id) (le jeu garde la page et redessine ; '' = retour à l'accueil),
  //   o.fermer() (« Reprendre »), o.apres(ligne) (après chaque réglage touché : le jeu redessine ; une action qui rend false ne redessine pas),
  //   o.version = { texte, secret() } : le numéro de version, toujours visible en haut à droite de la grande carte (le parent de el, #mapV),
  //   sur l'accueil comme sur les pages (sa capture du 1/12, 9 h : « la version n'est plus affichée… remets la version » ; elle était en bas de Paramètres).
  //   o.quitter = { fait() } (facultatif ; les jeux, pas le lobby) : « Quitter » à gauche de « Reprendre », dans la même case en bas de l'accueil
  //   (demande de Frédéric, 1/12, sa capture : « Quitter à gauche / Reprendre à droite ») ; un premier appui l'arme (« Confirmer », 4 s), le second appelle fait().
  // Une ligne : { id, nom, val, fait, classe, pastille } (un bouton ; id = data-a, pour les tests ; pastille: 'rec' | 'up' | 'new' : la marque ATH.marque après le nom, comme sur l'onglet de l'accueil) ; { texte, boutons: [lignes] } ; { note } ; { joueur }.
  // Pour les tests : les lignes d'accueil portent data-onglet="<id>", « ‹ Retour » data-a="retour", « Reprendre » data-a="close" ;
  // .cm-corps porte data-onglet-ouvert = l'id de la page, ou « accueil ».
  function dessiner(el, o) {
    css();
    el.classList.add('cm');
    const ong = o.onglets.filter(Boolean),
      on = ong.find(t => t.id === o.actif) || null,
      lignes = on ? on.lignes.filter(Boolean) : [],
      vue = on ? on.id : 'accueil';
    // V16.7 : les pages glissent (la page arrive par la droite, « ‹ Retour » la renvoie à droite) ; le contenu neuf est dans le DOM tout de suite,
    // la page qui s'en va n'est plus qu'une image (sans data-*) qui glisse 0,2 s au-dessus, puis disparaît
    const avant = el.dataset.cmOnglet,
      sens = avant && avant !== vue ? (vue === 'accueil' ? 'arriere' : 'avant') : '';
    el.querySelectorAll(':scope > .cm-sort').forEach(n => n.remove());
    let sortant = null;
    if (sens === 'arriere' && el.childNodes.length) {
      sortant = document.createElement('div');
      sortant.className = 'cm-sort';
      sortant.append(...el.childNodes);
      for (const n of [...sortant.querySelectorAll('*')])
        for (const a of [...n.attributes]) if (a.name.startsWith('data-')) n.removeAttribute(a.name);
      sortant.setAttribute('aria-hidden', 'true');
    }
    // « Quitter » armé : seulement sur l'accueil, pendant 4 s après le premier appui
    if (el.dataset.cmOnglet !== vue) el._cmQuitT = 0;
    const arme = !on && el._cmQuitT > 0 && performance.now() - el._cmQuitT < 4000;
    el.innerHTML = on
      ? `<div class="cm-haut"><button class="cm-retour" data-a="retour" type="button">‹ Retour</button><button class="cm-fermer" data-a="close" type="button">Reprendre</button></div>` +
        `<h2 class="cm-titre">${esc(on.nom)}</h2>` +
        `<div class="cm-corps" data-onglet-ouvert="${esc(on.id)}">${lignes.map(ligne).join('')}</div>`
      : `<h2 class="cm-titre">${esc(o.titre)}</h2>` +
        (o.sous ? `<p class="cm-sous">${esc(o.sous)}</p>` : '') +
        `<div class="cm-corps" data-onglet-ouvert="accueil">${ong
          .map(
            t =>
              `<button class="cm-l cm-ouvre" type="button" data-onglet="${esc(t.id)}"><span>${esc(t.nom)}${marque(t.pastille)}</span>${
                t.resume != null && t.resume !== '' ? `<b>${esc(t.resume)}</b>` : ''
              }<i>›</i></button>`
          )
          .join('')}</div>` +
        `<div class="cm-bas">${
          o.quitter
            ? `<button class="cm-quitter${arme ? ' arme' : ''}" data-a="quit" type="button">${arme ? 'Confirmer' : 'Quitter'}</button>`
            : ''
        }<button class="cm-reprendre" data-a="close" type="button">Reprendre</button></div>`;
    // Le doigt qui touche la mini-carte ouvre le menu, et le clic qui suit tombait sur la ligne apparue dessous (« Paramètres ») :
    // un vrai clic ne compte que si le dernier doigt posé (pointerdown, n'importe où dans la page) l'a été dans un menu de carte.
    // Retenu au moment du pointerdown : un menu redessiné entre-temps (L'Île le refait quand une défense apparaît) ne perd pas l'appui.
    // Les clics des tests (.click(), non « isTrusted ») passent.
    if (!ecoute) {
      ecoute = true;
      document.addEventListener(
        'pointerdown',
        e => (dedans = !!(e.target && e.target.closest && e.target.closest('.cm'))),
        true
      );
    }
    const vrai = e => !(e && e.isTrusted) || dedans;
    el.querySelector('[data-a=close]').onclick = e => vrai(e) && o.fermer && o.fermer();
    const q = el.querySelector('[data-a=quit]');
    if (q)
      q.onclick = e => {
        if (!vrai(e)) return;
        // armé seulement par un premier appui (au début de la page, performance.now() est petit : ne pas le compter comme armé)
        if (el._cmQuitT > 0 && performance.now() - el._cmQuitT < 4000) {
          el._cmQuitT = 0;
          o.quitter.fait();
          return;
        }
        el._cmQuitT = performance.now();
        q.textContent = 'Confirmer';
        q.classList.add('arme');
        setTimeout(() => {
          if (!q.isConnected || performance.now() - el._cmQuitT < 3990) return;
          q.textContent = 'Quitter';
          q.classList.remove('arme');
        }, 4000);
      };
    const r = el.querySelector('[data-a=retour]');
    if (r) r.onclick = e => vrai(e) && o.choisir && o.choisir('');
    el.querySelectorAll('[data-onglet]').forEach(b => {
      b.onclick = e => vrai(e) && o.choisir && o.choisir(b.dataset.onglet);
    });
    const tous = [];
    for (const l of lignes) {
      if (l.boutons) tous.push(...l.boutons);
      else if (l.fait) tous.push(l);
    }
    // les barres : le réglage suit le doigt, sans redessiner le menu (le doigt garderait la barre)
    el.querySelectorAll('.cm-corps input[data-c]').forEach(c => {
      const l = lignes.find(x => x && String(x.id) === c.dataset.c);
      if (!l) return;
      c.oninput = () => {
        l.fait(+c.value);
        const b = c.nextElementSibling;
        if (b) b.textContent = c.value + ' %';
      };
    });
    el.querySelectorAll('.cm-corps button[data-a]').forEach(b => {
      const l = tous.find(x => String(x.id) === b.dataset.a);
      if (!l) return;
      b.onclick = e => {
        if (vrai(e) && l.fait() !== false && o.apres) o.apres(l);
      };
    });
    // le numéro de version, dans le coin haut droit de la grande carte : un seul bouton, gardé d'un dessin à l'autre
    const coin = el.parentElement;
    let v = coin && coin.querySelector(':scope > .cm-ver');
    if (o.version && coin) {
      if (!v) {
        v = document.createElement('button');
        v.type = 'button';
        v.id = 'mapVer';
        v.className = 'cm-ver';
        coin.appendChild(v);
        v.addEventListener('pointerdown', e => {
          e.preventDefault();
          e.stopPropagation();
          const t = performance.now();
          taps = taps.filter(x => t - x < 4000);
          taps.push(t);
          if (taps.length < 5) return;
          taps = [];
          if (v._secret) v._secret();
        });
      }
      v._secret = o.version.secret;
      if (v.textContent !== o.version.texte) v.textContent = o.version.texte;
    } else if (v) v.remove();
    // une autre page : on repart du haut (un réglage touché garde la place)
    if (el.dataset.cmOnglet !== vue) el.scrollTop = 0;
    if (sens === 'avant') for (const c of el.children) c.classList.add('cm-entre');
    if (sortant) {
      el.appendChild(sortant);
      setTimeout(() => sortant.remove(), 260);
    }
    el.dataset.cmOnglet = vue;
  }
  return { CAMERA, camera, camNom, camSuivante, generaux, joueurs, dessiner };
})();
if (typeof module !== 'undefined') module.exports = CARTEMENU;
