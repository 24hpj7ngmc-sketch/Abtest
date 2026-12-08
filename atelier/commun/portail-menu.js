// [commun/portail-menu.js] Le menu d'un portail, le même pour tous les jeux (L'Île des Cinq, Dernier Toit, plus tard Percée Céleste) : PORTAILMENU.
// V16.7, commande de Frédéric (1er déc. 2026) : « le menu du portail n'est pas beau, trop chargé, pas assez intuitif » ; « un deuxième menu s'ouvre et ça casse la dynamique ».
// Un accueil fait de grosses lignes « › » (Héros, Armes, Partie, Bonus), chacune ouvre sa page, un gros bouton doré JOUER toujours visible, tout tient sur l'écran d'un téléphone
// en paysage sans défiler (844 × 390 et 667 × 375). Même style et mêmes polices que CARTEMENU (commun/carte-menu.js, collé juste avant dans le lobby) ; les pages glissent de la même façon.
// Ce module fait le CADRE (en-tête « ‹ Retour » / titre / ✕, « ? », JOUER en bas, fondu d'ouverture, glissement des pages, écran de chargement) et quelques composants de pages
// (onglets, pastilles, blocs, cartes de choix). Le jeu qui s'en sert (au lobby, lobby/portail.js) donne le CONTENU de l'accueil et dessine le contenu de chaque page.
// Original : atelier/commun/portail-menu.js (collé dans le lobby par src/ORDRE ; les jeux n'ont pas de portail). Mode d'emploi : atelier/commun/LISEZMOI.md.
const PORTAILMENU = (() => {
  // les variables du jeu (--fg, --panel-solid, --line, --mute, --gold, --display, --body) avec une valeur de secours
  const CSS = `
.pm{overflow:hidden!important;touch-action:none!important;-webkit-backdrop-filter:blur(3px);backdrop-filter:blur(3px)}
.pm.pm-ouvre{animation:pmFondu .2s ease-out}
.pm-carte{--g:7px;box-sizing:border-box;position:relative;width:min(var(--pm-l,720px),100%);max-height:100%;margin:auto;display:flex;flex-direction:column;gap:var(--g);padding:10px 14px 12px;background:var(--pm-fond,var(--panel-solid,#3a2a1f));border:1px solid var(--line,rgba(239,228,208,.14));border-radius:14px;color:var(--fg,#efe4d0);font-family:var(--body,system-ui)}
.pm-carte.pm-accueil{--pm-l:600px}
.pm-carte button{font-family:var(--display,system-ui);touch-action:manipulation;-webkit-tap-highlight-color:transparent;margin:0}
.pm-haut{display:flex;align-items:center;gap:10px;flex:none;min-height:40px;min-width:0}
.pm-titre{margin:0;font:700 22px var(--display,system-ui);letter-spacing:.02em;white-space:nowrap;flex:none}
.pm-page .pm-titre{font-size:19px}
.pm-ver{font:600 12px var(--display,system-ui);color:var(--mute,#b9a68a);flex:none}
.pm-esp{flex:1}
.pm-rond{flex:none;width:40px;height:40px;padding:0;border-radius:999px;border:1px solid var(--line,rgba(239,228,208,.14));background:rgba(255,255,255,.04);color:var(--fg,#efe4d0);font:700 17px var(--display,system-ui);display:grid;place-items:center}
.pm-retour{flex:none;min-height:36px;padding:6px 12px 6px 8px;border-radius:999px;border:1px solid var(--line,rgba(239,228,208,.14));background:var(--panel-solid,#3a2a1f);color:var(--fg,#efe4d0);font:700 13px var(--display,system-ui)}
.pm-sous{margin:0;color:var(--mute,#b9a68a);font-size:12.5px;line-height:1.3;flex:none}
.pm-lignes{display:flex;flex-direction:column;gap:var(--g);flex:none}
.pm-l{display:flex;align-items:center;gap:12px;width:100%;min-height:50px;text-align:left;border:1px solid var(--line,rgba(239,228,208,.14));border-radius:10px;background:rgba(0,0,0,.18);padding:4px 12px 4px 10px;color:var(--fg,#efe4d0)}
.pm-l .pm-lab{width:58px;flex:none;font:700 12.5px var(--display,system-ui);color:var(--mute,#b9a68a);text-transform:uppercase;letter-spacing:.06em}
.pm-l .pm-val{flex:1;min-width:0;display:flex;align-items:center;gap:10px}
.pm-l .pm-t{min-width:0;display:flex;flex-direction:column}
.pm-l .pm-val b{font:700 15.5px var(--display,system-ui);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pm-l .pm-val small{color:var(--mute,#b9a68a);font:500 12.5px var(--body,system-ui);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pm-l i{font-style:normal;font-size:26px;line-height:1;color:var(--mute,#b9a68a);flex:none}
.pm-l.or .pm-val b{color:var(--gold,#dcc35a)}
.pm-l.grise .pm-val{opacity:.6}
.pm-l.fixe{background:rgba(0,0,0,.3);border-style:dashed}
.pm-l.fixe i{visibility:hidden}
.pm-l.fixe .pm-lab{opacity:.7}
.pm-l:active:not(.fixe){background:rgba(255,255,255,.08)}
.pm-mini{width:42px;height:42px;flex:none;border-radius:9px;border:2px solid var(--c,#a8a199);background:rgba(255,255,255,.06);object-fit:cover}
.pm-arme{height:24px;width:60px;flex:none;object-fit:contain;filter:drop-shadow(0 1px 0 rgba(0,0,0,.4))}
.pm-armes{display:flex;align-items:center;gap:6px;flex:none}
.pm-potes{flex:1;min-width:0;display:flex;gap:8px;overflow:hidden}
.pm-pote{flex:none;max-width:170px;display:flex;align-items:center;gap:7px;padding:3px 10px 3px 3px;border-radius:999px;border:1px solid var(--line,rgba(239,228,208,.14));background:rgba(0,0,0,.2)}
.pm-pote>i{width:30px;height:30px;flex:none;border-radius:50%;border:2px solid var(--c,#a8a199);background:rgba(255,255,255,.08) center/cover;display:grid;place-items:center;font:700 13px var(--display,system-ui);font-style:normal}
.pm-pote>span{min-width:0;display:flex;flex-direction:column}
.pm-pote b{font:700 12.5px var(--display,system-ui);line-height:1.1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pm-pote small{color:var(--mute,#b9a68a);font-size:11px;line-height:1.15;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pm-plus{flex:none;align-self:center;color:var(--mute,#b9a68a);font:700 12px var(--display,system-ui)}
.pm-jouer{flex:none;width:100%;min-height:48px;padding:4px 10px;border:0;border-radius:10px;background:var(--ok,linear-gradient(180deg,#9ac377,#7da35a));color:var(--encre,#24170f);font:800 19px var(--display,system-ui);letter-spacing:.08em;box-shadow:0 3px 0 var(--ok-ombre,#56733d);transition:transform .06s,box-shadow .06s}
.pm-jouer small{display:block;font:600 11.5px var(--body,system-ui);letter-spacing:0;opacity:.78;margin-top:1px}
.pm-jouer:active,.pm-jouer.pm-enfonce{transform:translateY(3px);box-shadow:0 0 0 var(--ok-ombre,#56733d)}
.pm-jouer[disabled]{background:var(--pv-desactive,#5a4636);color:rgba(239,228,208,.42);border:1.5px dashed rgba(239,228,208,.22);box-shadow:none}
.pm-jouer[disabled]::before{content:"";display:inline-block;width:.62em;height:.7em;margin-right:.4em;vertical-align:-.02em;background:currentColor;-webkit-mask:var(--pv-cadenas) no-repeat center/contain;mask:var(--pv-cadenas) no-repeat center/contain}
.pm-corps{display:flex;flex-direction:column;gap:var(--g);flex:0 1 auto;min-height:0}
.pm-seg{display:flex;flex:none;border:1px solid var(--line,rgba(239,228,208,.14));border-radius:999px;overflow:hidden}
.pm-seg button{flex:1;min-height:32px;padding:5px 8px;border:0;border-radius:0;background:none;color:var(--mute,#b9a68a);font:700 13px var(--display,system-ui)}
.pm-seg button.on{background:var(--choisi,#c0703c);color:var(--encre,#24170f)}
.pm-puces{display:flex;flex-wrap:wrap;gap:6px;align-items:center;flex:none;min-height:32px}
.pm-puces>span{color:var(--mute,#b9a68a);font-size:12.5px;margin-right:2px}
.pm-puce{display:inline-flex;align-items:center;gap:4px;padding:5px 11px;border-radius:999px;border:1px solid var(--c,#a8a199);background:rgba(255,255,255,.03);color:var(--c,#a8a199);font:700 12.5px var(--display,system-ui)}
.pm-puce.on{background:var(--c,#a8a199);color:var(--encre,#24170f)}
.pm-puce.lock{opacity:.4;border-style:dashed}
.pm-puce svg{width:12px;height:12px;fill:none;stroke:currentColor;stroke-width:2.2}
.pm-bloc{border:1px solid var(--line,rgba(239,228,208,.14));border-radius:10px;padding:7px 10px;background:rgba(0,0,0,.18);display:flex;flex-direction:column;gap:2px;min-width:0}
.pm-bloc h3{margin:0 0 2px;font:700 12px var(--display,system-ui);color:var(--mute,#b9a68a);text-transform:uppercase;letter-spacing:.06em}
.pm-bl{display:flex;justify-content:space-between;align-items:baseline;gap:8px;padding:5px 0;border-bottom:1px solid var(--line,rgba(239,228,208,.14))}
.pm-bl b{font:700 14px var(--display,system-ui);white-space:nowrap}
.pm-bl small{color:var(--mute,#b9a68a);font-size:12px;text-align:right}
.pm-bl.off{opacity:.45}
.pm-bl.or b{color:var(--gold,#dcc35a)}
.pm-note{margin:2px 0 0;color:var(--mute,#b9a68a);font-size:11.5px;line-height:1.3}
.pm-deux{display:grid;grid-template-columns:1fr 1fr;gap:10px;align-items:start}
.pm-cartes{display:grid;gap:8px}
.pm-choix{display:flex;flex-direction:column;gap:3px;align-items:flex-start;text-align:left;min-width:0;border:2px solid var(--line,rgba(239,228,208,.14));border-radius:12px;padding:9px 11px;background:rgba(255,255,255,.04);color:var(--fg,#efe4d0)}
.pm-choix b{font:800 17px var(--display,system-ui)}
.pm-choix em{font-style:normal;color:var(--gold,#dcc35a);font:700 13px var(--display,system-ui)}
.pm-choix small{color:var(--mute,#b9a68a);font:500 12px var(--body,system-ui);line-height:1.3}
.pm-choix.cur{border-color:var(--choisi,#c0703c);box-shadow:0 0 0 1px var(--choisi,#c0703c),0 0 18px rgba(192,112,60,.4)}
.pm-choix.lock{opacity:.4}
.pm-choix.fait b{color:var(--pv-vert,#7da35a)}
.pm-regles{display:flex;flex-direction:column;gap:6px}
.pm-regles div{display:flex;gap:10px;align-items:center;font-size:13.5px;line-height:1.3}
.pm-regles i{font-style:normal;width:22px;height:22px;border-radius:50%;background:var(--gold,#dcc35a);color:var(--encre,#24170f);font:800 12px var(--display,system-ui);display:grid;place-items:center;flex:none}
.pm-regles b{color:var(--gold,#dcc35a)}
.pm-cycle{display:flex;gap:6px;align-items:center;justify-content:center;flex-wrap:wrap;padding:6px;border:1px solid var(--line,rgba(239,228,208,.14));border-radius:10px;background:rgba(0,0,0,.18);font:700 13.5px var(--display,system-ui)}
.pm-cycle span{color:var(--mute,#b9a68a);font:500 11.5px var(--body,system-ui)}
.pm-lig{display:flex;align-items:center;justify-content:space-between;gap:10px;width:100%;min-height:44px;padding:5px 12px;text-align:left;border:1px solid var(--line,rgba(239,228,208,.14));border-radius:10px;background:rgba(0,0,0,.18);color:var(--fg,#efe4d0);font:500 12.5px var(--body,system-ui)}
.pm-lig b{font:700 15px var(--display,system-ui);margin-right:6px}
.pm-lig i{font-style:normal;font-size:24px;line-height:1;color:var(--mute,#b9a68a)}
.pm-info{margin:0;color:var(--mute,#b9a68a);font-size:12px;line-height:1.35;flex:none}
.pm-info b{color:var(--fg,#efe4d0)}
.pm-entre{animation:pmEntre .2s cubic-bezier(.2,.8,.25,1) backwards}
.pm-sort{position:absolute;margin:0;z-index:3;pointer-events:none;animation:pmSort .2s cubic-bezier(.5,0,.8,.4) both}
@keyframes pmFondu{from{opacity:0}to{opacity:1}}
@keyframes pmEntre{from{transform:translateX(110vw)}to{transform:none}}
@keyframes pmSort{from{transform:none}to{transform:translateX(110vw)}}
@media (max-height:400px){
.pm-carte{--g:6px;padding:8px 12px 10px}
.pm-haut{min-height:38px}
.pm-rond{width:38px;height:38px}
.pm-l{min-height:44px}
.pm-mini{width:36px;height:36px}
.pm-jouer{min-height:44px}
}
@media (max-height:360px){
.pm-carte{--g:5px;padding:6px 12px 8px}
.pm-haut{min-height:34px}
.pm-rond{width:34px;height:34px;font-size:15px}
.pm-titre{font-size:20px}
.pm-page .pm-titre{font-size:17px}
.pm-retour{min-height:32px}
.pm-sous{font-size:12px}
.pm-l{min-height:40px}
.pm-mini{width:32px;height:32px}
.pm-jouer{min-height:40px;font-size:17px}
}
@media (prefers-reduced-motion:reduce){.pm.pm-ouvre,.pm-entre,.pm-sort{animation:none}}
.pm-charge{position:fixed;inset:0;z-index:2147483200;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:10px 24px;box-sizing:border-box;background:radial-gradient(circle at 50% 40%,#4a3627,#1a110b 70%);color:var(--fg,#efe4d0);font-family:var(--body,system-ui);text-align:center;animation:pmFondu .15s ease-out;transition:opacity .25s}
.pm-charge.fini{opacity:0;pointer-events:none}
.pm-charge .pm-ct{font:800 26px var(--display,system-ui);letter-spacing:.12em;text-transform:uppercase}
.pm-charge .pm-cimg{width:110px;height:110px;border-radius:50%;border:3px solid var(--c,#6c90bd);object-fit:cover;background:rgba(255,255,255,.06);box-shadow:0 0 30px color-mix(in srgb,var(--c,#6c90bd) 55%,transparent)}
.pm-charge .pm-cl{font:700 16px var(--display,system-ui);color:var(--gold,#dcc35a)}
.pm-charge .pm-barre{width:min(320px,70vw);height:8px;border-radius:999px;background:rgba(255,255,255,.12);overflow:hidden}
.pm-charge .pm-barre span{display:block;width:8%;height:100%;background:var(--gold,#dcc35a);border-radius:999px;animation:pmBarre 10s cubic-bezier(.1,.6,.3,1) forwards}
.pm-charge.fini .pm-barre span{animation:none;width:100%;transition:width .15s}
.pm-charge .pm-ca{color:var(--mute,#b9a68a);font-size:13px;max-width:520px}
@keyframes pmBarre{from{width:8%}to{width:92%}}
.pm-niv{flex:none;border:1px solid var(--line,rgba(239,228,208,.14));border-radius:999px;padding:3px 10px;font:700 12px var(--display,system-ui);color:var(--mute,#b9a68a);white-space:nowrap}
.pm-mon{display:inline-flex;align-items:center;gap:5px;flex:none;border:1px solid var(--c,#dcc35a);color:var(--c,#dcc35a);border-radius:999px;padding:4px 9px;font:700 12.5px var(--display,system-ui);white-space:nowrap}
.pm-mon::before{content:"";width:.85em;height:.85em;border-radius:50%;background:currentColor;flex:none}
.pm-hx{display:flex;align-items:center;gap:8px;min-width:0;flex:none}
.pm-l .pm-lab{width:var(--pm-lab,58px)}
.pm-l .pm-lab.pm-mk{display:flex;align-items:center;gap:6px;width:auto;min-width:var(--pm-lab,58px)}
.pm-l.amel{border-color:rgba(125,163,90,.5);background:rgba(125,163,90,.08)}
.pm-l.sans i{visibility:hidden}
.pm-prix{flex:none;min-height:40px;padding:6px 6px;border:0;border-radius:8px;background:none;color:var(--gold,#dcc35a);font:800 15px var(--display,system-ui);white-space:nowrap}
.pm-prix:active{background:rgba(220,195,90,.14)}
.pm-prix[disabled]{opacity:.45}
.pm-bts{display:flex;gap:8px;flex:none;width:100%}
.pm-bts .pm-jouer{flex:2;width:auto}
.pm-bt2{flex:1;min-height:44px;padding:4px 10px;border:1px solid var(--line,rgba(239,228,208,.14));border-radius:10px;background:transparent;color:var(--fg,#efe4d0);font:700 14px var(--display,system-ui)}
.pm-bt2[disabled]{opacity:.7}
.pm-jouer.pm-act{font-size:16px}
@media (max-height:400px){.pm-bt2{min-height:40px}}`;
  const esc = s =>
    String(s == null ? '' : s).replace(
      /[&<>"']/g,
      c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]
    );
  const couleurSure = c =>
    /^#[0-9a-f]{3,8}$|^rgba?\([0-9., ]+\)$|^var\(--[a-z]+\)$/i.test(String(c || '')) ? c : '#a3a3ad';
  function css() {
    if (document.getElementById('pm-css')) return;
    const st = document.createElement('style');
    st.id = 'pm-css';
    st.textContent = CSS;
    document.head.appendChild(st);
  }
  const rond = (a, t, id, nom) =>
    `<button class="pm-rond" data-a="${a}"${id ? ` id="${esc(id)}"` : ''} type="button" aria-label="${nom}">${t}</button>`;
  // l'en-tête : l'accueil (titre, version ou les potes du salon, « ? », ✕) ou une page (« ‹ Retour », titre, ✕)
  function haut(o, id) {
    const ids = o.ids || {};
    // (bâtiments) les monnaies utiles en haut à droite : [{ texte, couleur }] ; une page peut avoir les siennes
    const mon = M =>
      (Array.isArray(M) ? M : [])
        .map(m => `<span class="pm-mon" style="--c:${couleurSure(m.couleur || '#dcc35a')}">${esc(m.texte)}</span>`)
        .join('');
    if (id) {
      const P = o.pages[id];
      return (
        `<div class="pm-haut"><button class="pm-retour" data-a="retour" type="button">‹ Retour</button>` +
        `<h1 class="pm-titre">${esc(P.titre)}</h1>${P.haut ? '<span class="pm-hx"></span>' : ''}<span class="pm-esp"></span>${mon(P.monnaies || o.monnaies)}${rond('close', '✕', ids.fermer, 'Fermer')}</div>`
      );
    }
    const P = Array.isArray(o.potes) ? o.potes : [];
    const potes = P.slice(0, 3)
      .map(
        p =>
          `<span class="pm-pote" style="--c:${couleurSure(p.couleur)}"><i${
            p.image ? ` style="background-image:url('${esc(p.image)}')"` : ''
          }>${
            p.image
              ? ''
              : esc(
                  String(p.nom || '?')
                    .charAt(0)
                    .toUpperCase()
                )
          }</i><span><b>${esc(p.nom)}</b>${p.info ? `<small>${esc(p.info)}</small>` : ''}</span></span>`
      )
      .join('');
    return (
      `<div class="pm-haut"><h1 class="pm-titre">${esc(o.titre)}</h1>` +
      (o.niveau ? `<span class="pm-niv">${esc(o.niveau)}</span>` : '') +
      (P.length
        ? `<div class="pm-potes">${potes}${P.length > 3 ? `<span class="pm-plus">+${P.length - 3}</span>` : ''}</div>`
        : (o.version ? `<span class="pm-ver">${esc(o.version)}</span>` : '') + '<span class="pm-esp"></span>') +
      mon(o.monnaies) +
      (o.pages && o.pages.aide ? rond('aide', '?', ids.aide, 'Comment jouer') : '') +
      rond('close', '✕', ids.fermer, 'Fermer') +
      `</div>` +
      (!P.length && o.sous ? `<p class="pm-sous">${esc(o.sous)}</p>` : '')
    );
  }
  // une ligne de l'accueil : { id, nom, image (html fait par le lobby), titre, sous, or, grise, fixe }
  // (bâtiments) et : amel (la ligne « Améliorer », dorée), pastille ('rec' | 'up' | 'new' : la marque ATH.marque en petit après le nom ; facultative, rien sans elle), prix { texte, fait, desactive } (le prix doré à droite : 1 toucher = acheter, sans page),
  // fait (une ligne sans page qui fait quelque chose). Une ligne sans page, sans fait ni fixe n'a pas de « › ».
  function ligne(l, o) {
    const page = !!(o.pages && o.pages[l.id]),
      cl =
        'pm-l' +
        (l.or ? ' or' : '') +
        (l.grise ? ' grise' : '') +
        (l.fixe ? ' fixe' : '') +
        (l.amel ? ' amel' : '') +
        (page || l.fait || l.fixe ? '' : ' sans'),
      dedans =
        `<span class="pm-lab${l.pastille && typeof ATH === 'object' && ATH.marque ? ' pm-mk' : ''}">${esc(l.nom)}${
          l.pastille && typeof ATH === 'object' && ATH.marque ? ATH.marque(l.pastille, { petit: true }) : ''
        }</span><span class="pm-val">${l.image || ''}<span class="pm-t"><b>${esc(l.titre)}</b>${
          l.sous ? `<small>${esc(l.sous)}</small>` : ''
        }</span></span>` +
        (l.prix
          ? `<button class="pm-prix" type="button" data-a="prix"${l.prix.desactive ? ' disabled' : ''}>${esc(l.prix.texte)}</button>`
          : '') +
        '<i>›</i>';
    // un bouton ne peut pas en contenir un autre : avec un prix, la ligne est un div qui se touche
    return l.prix
      ? `<div class="${cl}" role="button" tabindex="0" data-p="${esc(l.id)}"${l.fixe ? ' data-fixe="1"' : ''}>${dedans}</div>`
      : `<button class="${cl}" type="button" data-p="${esc(l.id)}"${l.fixe ? ' data-fixe="1"' : ''}>${dedans}</button>`;
  }
  // (bâtiments) le bouton doré d'une page : { texte, sous, desactive, raison, fait, id, second: { texte, fait, desactive } }
  const actionHtml = a => {
    if (!a) return '';
    const b =
      `<button class="pm-jouer pm-act" type="button" data-a="action"${a.id ? ` id="${esc(a.id)}"` : ''}${a.desactive ? ' disabled' : ''}>` +
      `${esc(a.texte)}${a.sous || (a.desactive && a.raison) ? `<small>${esc(a.desactive && a.raison ? a.raison : a.sous)}</small>` : ''}</button>`;
    return a.second
      ? `<div class="pm-bts">${b}<button class="pm-bt2" type="button" data-a="second"${a.second.desactive ? ' disabled' : ''}>${esc(a.second.texte)}</button></div>`
      : b;
  };
  const jouerHtml = o => {
    const j = o.jouer || {};
    return `<button class="pm-jouer" type="button" data-a="jouer"${(o.ids || {}).jouer ? ` id="${esc(o.ids.jouer)}"` : ''}${
      j.desactive ? ' disabled' : ''
    }>${esc(j.texte || 'JOUER')}${j.sous ? `<small>${esc(j.sous)}</small>` : ''}</button>`;
  };
  // construit la carte de l'accueil (id = '') ou d'une page, branche ses boutons
  function construire(el, o, id) {
    const c = document.createElement('div');
    c.className = 'pm-carte ' + (id ? 'pm-page' : 'pm-accueil');
    c.dataset.pm = id || 'accueil';
    // (bâtiments) o.jouer null ou false : pas de JOUER ; une page qui a `action` (objet, fonction, ou null pour rien) a son bouton doré à elle
    const P = id ? o.pages[id] : null,
      act = P && 'action' in P ? (typeof P.action === 'function' ? P.action() : P.action) : undefined,
      bas = act !== undefined ? actionHtml(act) : o.jouer === null || o.jouer === false ? '' : jouerHtml(o),
      larg = (P && P.largeur) || (!id && o.largeur);
    if (larg) c.style.setProperty('--pm-l', Math.round(+larg) + 'px');
    if (o.largeurLab) c.style.setProperty('--pm-lab', Math.round(+o.largeurLab) + 'px');
    if (id) {
      c.innerHTML = haut(o, id) + '<div class="pm-corps"></div>' + bas;
      const corps = c.querySelector('.pm-corps');
      corps.dataset.page = id;
      if (P.haut) P.haut(c.querySelector('.pm-hx'));
      P.corps(corps);
    } else {
      c.innerHTML =
        haut(o, '') +
        `<div class="pm-lignes">${(o.lignes || [])
          .filter(Boolean)
          .map(l => ligne(l, o))
          .join('')}</div>` +
        bas;
    }
    c.querySelectorAll('[data-a=close]').forEach(
      b =>
        (b.onclick = () => {
          if (o.fermer) o.fermer();
          else el.hidden = true;
        })
    );
    const r = c.querySelector('[data-a=retour]');
    if (r) r.onclick = () => aller(el, '');
    const q = c.querySelector('[data-a=aide]');
    if (q) q.onclick = () => aller(el, 'aide');
    const laLigne = id => (o.lignes || []).find(l => l && l.id === id);
    c.querySelectorAll('.pm-l[data-p]').forEach(
      b =>
        (b.onclick = () => {
          const l = laLigne(b.dataset.p);
          if (b.dataset.fixe || !(o.pages && o.pages[b.dataset.p])) {
            if (o.tic) o.tic();
            if (!b.dataset.fixe && l && l.fait) l.fait();
            return;
          }
          aller(el, b.dataset.p);
        })
    );
    c.querySelectorAll('.pm-l [data-a=prix]').forEach(
      b =>
        (b.onclick = e => {
          e.stopPropagation();
          const l = laLigne(b.closest('.pm-l').dataset.p);
          if (!b.disabled && l && l.prix && l.prix.fait) l.prix.fait();
        })
    );
    const ac = c.querySelector('[data-a=action]'),
      se = c.querySelector('[data-a=second]');
    if (ac)
      ac.onclick = () => {
        if (act && act.fait && !ac.disabled) {
          ac.classList.add('pm-enfonce');
          if (o.tic) o.tic();
          act.fait();
        }
      };
    if (se)
      se.onclick = () => {
        if (act && act.second && act.second.fait && !se.disabled) {
          if (o.tic) o.tic();
          act.second.fait();
        }
      };
    const j = c.querySelector('[data-a=jouer]');
    if (j)
      j.onclick = () => {
        j.classList.add('pm-enfonce');
        if (o.son && o.son.go) o.son.go();
        if (o.jouer && o.jouer.fait) o.jouer.fait();
      };
    return c;
  }
  // la carte qui s'en va : plus rien de cliquable ni d'identifiable (les tests ne la confondent pas avec la nouvelle), clouée où elle était
  function figer(c) {
    const g = { l: c.offsetLeft, t: c.offsetTop, w: c.offsetWidth, h: c.offsetHeight };
    for (const n of [c].concat([...c.querySelectorAll('*')]))
      for (const a of [...n.attributes]) if (a.name === 'id' || a.name.startsWith('data-')) n.removeAttribute(a.name);
    c.setAttribute('aria-hidden', 'true');
    c.style.cssText = `left:${g.l}px;top:${g.t}px;width:${g.w}px;height:${g.h}px;max-height:none`;
  }
  // sens : 'avant' (la page arrive par la droite), 'arriere' (la page s'en va par la droite), '' (sans mouvement)
  function rendre(el, sens) {
    const E = el._pm,
      o = E.o;
    if (E.page && !(o.pages && o.pages[E.page])) E.page = '';
    for (const s of el.querySelectorAll(':scope > .pm-sort')) s.remove();
    const vieille = el.querySelector(':scope > .pm-carte');
    const c = construire(el, o, E.page);
    if (sens === 'avant') c.classList.add('pm-entre');
    if (sens === 'arriere' && vieille) {
      figer(vieille);
      vieille.classList.add('pm-sort');
      el.replaceChildren(c, vieille);
      setTimeout(() => vieille.isConnected && vieille.remove(), 260);
    } else el.replaceChildren(c);
  }
  // el est le conteneur plein écran (#start, #toitV) ; o : voir LISEZMOI.md
  function ouvrir(el, o, page) {
    css();
    el.classList.add('pm');
    el._pm = { o, page: page && o.pages && o.pages[page] ? page : '' };
    el.hidden = false;
    rendre(el, '');
    el.classList.remove('pm-ouvre');
    void el.offsetWidth;
    el.classList.add('pm-ouvre');
  }
  // redessine ce qui est ouvert (un choix vient d'être fait) : même page, sans mouvement ; rien si le menu est fermé
  function dessiner(el, o) {
    css();
    el.classList.add('pm');
    if (!el._pm) el._pm = { o, page: '' };
    el._pm.o = o;
    if (!el.hidden) rendre(el, '');
  }
  // ouvre la page id (« '' » : l'accueil) en la faisant glisser
  function aller(el, id) {
    const E = el._pm;
    if (!E || E.page === id || (id && !(E.o.pages && E.o.pages[id]))) return;
    if (E.o.tic) E.o.tic();
    E.page = id;
    rendre(el, id ? 'avant' : 'arriere');
    if (E.o.surPage) E.o.surPage(id);
  }
  const actif = el => (el._pm ? el._pm.page : '');
  function fermer(el) {
    el.hidden = true;
  }
  // L'écran de chargement : de JOUER jusqu'au « prêt » du jeu. c = { titre, image, couleur, ligne, astuce (html) }
  function chargement(c) {
    css();
    chargementFin(true);
    const d = document.createElement('div');
    d.id = 'pmCharge';
    d.className = 'pm-charge';
    d.style.setProperty('--c', couleurSure(c.couleur));
    d.innerHTML =
      `<div class="pm-ct">${esc(c.titre)}</div>` +
      (c.image ? `<img class="pm-cimg" alt="" src="${esc(c.image)}">` : '') +
      (c.ligne ? `<b class="pm-cl">${esc(c.ligne)}</b>` : '') +
      `<div class="pm-barre"><span></span></div>` +
      (c.astuce ? `<small class="pm-ca">${c.astuce}</small>` : '');
    document.body.appendChild(d);
  }
  // le jeu est prêt (ou on revient sur l'île) : la barre finit, l'écran s'efface ; vite = tout de suite
  function chargementFin(vite) {
    const d = document.getElementById('pmCharge');
    if (!d) return;
    d.removeAttribute('id');
    if (vite) {
      d.remove();
      return;
    }
    d.classList.add('fini');
    setTimeout(() => d.remove(), 320);
  }
  const charge = () => !!document.getElementById('pmCharge');
  return { ouvrir, dessiner, aller, actif, fermer, chargement, chargementFin, charge, esc };
})();
if (typeof module !== 'undefined') module.exports = PORTAILMENU;
