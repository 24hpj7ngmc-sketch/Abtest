// [lobby/pivert.js] (V21.5, « la roue du Marteau et la charte du pivert », étape « tous les menus de l'île à la charte ») La charte du pivert sur l'île :
// CHARTE.css() pose les variables --pv-… dès le chargement (src/page/style.css s'en sert pour --fg, --panel-solid, --line, --mute, --gold, --ok… : tous les menus de l'île) ;
// puis l'habit de l'île pour les modules communs qu'on ne change pas ici (l'ATH, ath/ath.js, et le menu de la carte, commun/carte-menu.js, ont des copies dans les jeux) :
// Sur son île d'essai seulement (« On ne met rien sur les vraies îles pour l'instant ! ») : la classe `pivert` de <html>, posée à chaque image par pivertTick()
// quand consOn() ; les règles sont sous `html.pivert` (ici, et à la fin de src/page/style.css). Les mini-jeux (dans leur iframe) n'en ont jamais.
// pvC(charte, avant) : la couleur de la charte sur l'île d'essai, celle d'avant ailleurs (pour les couleurs écrites par le code).
// Les couleurs viennent toutes de CHARTE (commun/charte.js) : rien n'est écrit en dur ici.
CHARTE.css();
const pvOn = () => document.documentElement.classList.contains('pivert'),
  pvC = (charte, avant) => (pvOn() ? charte : avant);
function pivertTick() {
  const on = typeof consOn === 'function' && consOn();
  if (on !== pvOn()) document.documentElement.classList.toggle('pivert', on);
}
(() => {
  const C = CHARTE.C,
    a = CHARTE.rgba,
    L = 'html.pivert ',
    fond = a(C.fond, 0.82),
    fondF = a(C.fond, 0.92),
    ok = `linear-gradient(180deg,#9ac377,${C.vert})`;
  const css = `
${L}{--pm-fond:linear-gradient(180deg,${C.panneauH},${C.fond})}
${L}.pm-carte{box-shadow:0 18px 50px rgba(10,6,3,.55)}
${L}.pm-retour,${L}.cm .cm-retour{background:${a(C.fond, 0.55)};border-color:${a(C.texte, 0.55)}}
${L}.pm-rond{background:${a(C.fond, 0.55)};border-color:${a(C.texte, 0.55)}}
${L}.pm-l,${L}.pm-bloc,${L}.pm-lig{background:${a(C.surface, 0.55)}}
${L}.veil.pm,${L}.veil{background:${a(C.fond, 0.6)}}
/* le menu de la carte : Reprendre en vert, Quitter en rouge, les lignes en brun */
${L}.cm .cm-l{background:${a(C.surface, 0.75)}}
${L}.cm .cm-l b{color:${C.texte}}
${L}.cm .cm-bas{border:0;gap:8px;overflow:visible}
${L}.cm .cm-bas button{border-radius:14px}
${L}.cm .cm-bas .cm-reprendre{background:${ok};color:${C.encre};box-shadow:0 3px 0 #56733d}
${L}.cm .cm-bas .cm-quitter{background:${a(C.fond, 0.55)};color:#f0a3b0;border:1.5px solid ${a(C.rouge, 0.7)}}
${L}.cm .cm-bas .cm-quitter.arme{background:${C.rouge};color:#fff4f2}
${L}.cm .cm-fermer{background:${a(C.fond, 0.55)};border-color:${a(C.texte, 0.55)};color:${C.texte}}
${L}.cm-sort{background:${C.panneau}}
${L}#mapV{background:${a(C.fond, 0.93)}}
/* l'écran de jeu de l'île (ATH) : les fonds bleu nuit deviennent bruns */
${L}.ath-pads .pad{background:${a(C.fond, 0.5)};border-color:${a(C.texte, 0.45)}}
${L}.ath-pads .sp{background:${a(C.fond, 0.36)};border-color:${a(C.texte, 0.4)}}
${L}.ath-alertes div{background:${fondF}}
${L}.ath-alertes div .ath-act{background:${ok};color:${C.encre}}
${L}.ath-alertes div .ath-act.x{background:none;color:${C.doux}}
${L}.ath-mk .ic,${L}.ath-rc i{background:${fond}}
${L}.ath-ps .nm{background:${a(C.fond, 0.62)}}
${L}.ath-joy{background:${a(C.fond, 0.3)}}
${L}.ath-armes{background:${a(C.fond, 0.4)}}
${L}.ath-a{background:${a(C.fond, 0.6)}}
${L}.ath-a.cu{background:${fond}}
${L}.ath-vie{background:${fond}}
${L}.ath-choix .ct{background:${fondF}}
${L}.ath-choix .ca,${L}.ath-build span,${L}.ath-alertes div .ath-ef{background:${fondF}}
${L}.ath-roue::before{background:${a(C.fond, 0.5)}}
${L}.ath-dev{color:${C.jaune}}
/* les pastilles (la charte : ✓ à récupérer en jaune, ↑ améliorable en vert, NEW en bleu ardoise ; un liseré d'encre) */
${L}.mk-p.mk-p{border-color:${C.encre};box-shadow:0 0 0 1px ${a(C.texte, 0.15)},0 2px 6px rgba(0,0,0,.35)}
${L}.mk-p.mk-rec,${L}.mk-p.mk-va{background:${C.jaune};color:${C.encre}}
${L}.mk-p.mk-up{background:${C.vert};color:${C.encre}}
${L}.mk-p.mk-new{background:${C.ardoise};color:#fff}
${L}.cm .cm-l b{color:#a9c3e6}
`;
  const s = document.createElement('style');
  s.id = 'pivert-ile';
  s.textContent = css;
  document.head.appendChild(s);
})();
