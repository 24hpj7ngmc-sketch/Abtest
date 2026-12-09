// [atelier/ath/ath.js] L'ATH commun : l'écran de jeu du lobby et de tous les mini-jeux (original ; les jeux en ont une copie identique, voir atelier/outils/communs.sh).
// Mode d'emploi pour un jeu : atelier/ath/LISEZMOI.md. Une seule variable globale : ATH. ATH.creer(racine, options) construit l'écran dans `racine` et rend l'objet que le jeu pilote.
// Le module possède tout l'écran de jeu et ses gestes (joystick, caméra au doigt, coin de commandes, visée, sélecteur d'armes, barre d'outils) ; le jeu remplit les cases et lit les commandes.
// Aucune référence à une variable d'un jeu : tout passe par `options` (ce que le jeu veut savoir) et par les méthodes de l'objet rendu (ce que le jeu dit).
const ATH = (() => {
  const CSS = `
:root{--edge:calc(0px - max(16px, var(--enc-droite, env(safe-area-inset-right, 0px))));--low:calc(-2px - var(--enc-bas, env(safe-area-inset-bottom, 0px)))}
.rot{--edge:0px;--low:0px}
.ath{position:absolute;inset:0;pointer-events:none;z-index:2;color:var(--fg,#ecf7f8);font-family:var(--body,'Barlow','Segoe UI',system-ui,sans-serif);font-size:14px;
  --a-panel:var(--panel,rgba(8,28,38,.8));--a-solid:var(--panel-solid,#0d2a37);--a-line:var(--line,rgba(170,225,235,.24));--a-mute:var(--mute,#a2c0c7);--a-gold:var(--gold,#ffcf5a);--a-bad:var(--danger,#ff7a6b);--a-good:var(--bois,#5fd068);--a-disp:var(--display,'Chakra Petch','Trebuchet MS',sans-serif);
  padding-block:calc(8px + var(--enc-haut, env(safe-area-inset-top, 0px))) calc(10px + var(--enc-bas, env(safe-area-inset-bottom, 0px)));padding-left:max(16px, var(--enc-gauche, env(safe-area-inset-left, 0px)));padding-right:max(16px, var(--enc-droite, env(safe-area-inset-right, 0px)))}
.rot .ath{padding-block:8px 10px;padding-left:max(16px, var(--enc-haut, env(safe-area-inset-top, 0px)));padding-right:max(16px, var(--enc-bas, env(safe-area-inset-bottom, 0px)))}
.ath *{box-sizing:border-box}
.ath button{font:inherit;color:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent;touch-action:none;pointer-events:auto}
.ath [hidden]{display:none!important}
.ath-in{position:relative;width:100%;height:100%}
.ath-p{background:var(--a-panel);border:1px solid var(--a-line);border-radius:10px;backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px)}
.ath-hg{position:absolute;left:0;top:0;display:flex;flex-direction:column;align-items:flex-start;gap:6px;width:246px}
.ath-mm{display:flex;flex-direction:column;align-items:flex-start;gap:4px}
#mini{width:104px;height:104px;border-radius:50%;border:1px solid var(--a-line);background:rgba(8,28,38,.55);pointer-events:auto;touch-action:none}
.ath-dev{padding:3px 8px;border:1px solid var(--a-line);border-radius:8px;background:var(--a-solid);color:var(--elec,#ffd93b);font:700 11px var(--a-disp);letter-spacing:.06em}
.ath-mmb{display:flex;align-items:center;gap:6px}
.ath-ping{width:32px;height:30px;padding:0;border:1px solid var(--a-line);border-radius:15px;background:var(--a-solid);display:grid;place-items:center}
.ath-ping svg{width:18px;height:18px}
.ath-ping.on{border-color:var(--a-gold);background:rgba(255,207,90,.2)}
.ath-couche{position:absolute;inset:0;overflow:hidden;pointer-events:none}
.ath-roue{position:absolute;width:0;height:0}
.ath-roue::before{content:'';position:absolute;left:-26px;top:-26px;width:52px;height:52px;border-radius:50%;border:2px dashed rgba(255,255,255,.4);background:rgba(8,28,38,.5)}
.ath-roue::after{content:'x';position:absolute;left:-26px;top:-26px;width:52px;line-height:52px;text-align:center;font:700 14px var(--a-disp);color:rgba(255,255,255,.55)}
.ath-roue.rien::before{border-color:#fff}
.ath-rc{position:absolute;left:0;top:0;width:0;height:0}
.ath-rc i{position:absolute;left:-23px;top:-23px;width:46px;height:46px;border-radius:50%;background:rgba(8,28,38,.82);border:2px solid var(--c);display:grid;place-items:center;transition:transform .08s}
.ath-rc svg{width:26px;height:26px}
.ath-rc small{position:absolute;left:-40px;top:25px;width:80px;text-align:center;font:700 11px var(--a-disp);color:var(--c);text-shadow:0 1px 3px #000,0 0 5px #000;white-space:nowrap}
.ath-rc.sel i{transform:scale(1.25);background:var(--c)}
.ath-rc.sel svg{stroke:#10202a!important}
.ath-mk{position:absolute;left:0;top:0;width:0;height:0;will-change:transform}
.ath-mk .ic{position:absolute;left:-17px;top:-17px;width:34px;height:34px;border-radius:50%;background:rgba(8,28,38,.8);border:2px solid var(--c);display:grid;place-items:center;box-shadow:0 0 10px var(--c)}
.ath-mk .ic svg{width:20px;height:20px}
.ath-mk .tx{position:absolute;left:-70px;top:19px;width:140px;text-align:center;font:700 11px var(--a-disp);color:#fff;text-shadow:0 1px 3px #000,0 0 5px #000;white-space:nowrap}
.ath-mk .fl,.ath-ps .fl{position:absolute;left:-7px;top:-6px;width:0;height:0;border-left:7px solid transparent;border-right:7px solid transparent;border-bottom:12px solid var(--c);filter:drop-shadow(0 0 2px #000)}
.ath-mk.bord .ic{opacity:.92}
.ath-ps{position:absolute;left:0;top:0;width:0;height:0;will-change:transform}
.ath-ps .nm{position:absolute;left:0;top:0;transform:translate(-50%,-100%);display:flex;align-items:baseline;gap:4px;padding:1px 7px;border-radius:9px;background:rgba(8,28,38,.62);border:1px solid var(--c);font:700 11px var(--a-disp);color:#fff;white-space:nowrap;text-shadow:0 1px 2px #000}
.ath-ps .nm small{font:600 10px var(--body,'Barlow',sans-serif);color:var(--a-mute)}
.ath-ps .nm b{font-weight:700;max-width:170px;overflow:hidden;text-overflow:ellipsis}
.ath-ps .nm::after{content:'';position:absolute;left:50%;bottom:-5px;margin-left:-4px;border:4px solid transparent;border-top-color:var(--c);border-bottom:0}
.ath-ps.bord .nm{transform:translate(-50%,-50%)}
.ath-ps.bord .nm::after{display:none}
.ath-allies{display:flex;flex-direction:column;gap:4px}
.ath-al{display:flex;align-items:center;gap:6px;padding:3px 8px 3px 3px;border-radius:14px;background:var(--a-panel);border:1px solid var(--a-line);font-size:11px;font-weight:600;white-space:nowrap}
.ath-al i{width:20px;height:20px;border-radius:50%;display:grid;place-items:center;font:700 11px var(--a-disp);font-style:normal;color:#10202a;background:var(--c,#fff) center/cover;flex:none}
.ath-al span{max-width:64px;overflow:hidden;text-overflow:ellipsis}
.ath-al em{display:block;width:42px;height:4px;border-radius:2px;background:rgba(255,255,255,.18);overflow:hidden}
.ath-al em u{display:block;height:100%;background:var(--a-good);text-decoration:none}
.ath-al.low em u{background:var(--a-bad)}
.ath-gauche{display:flex;flex-direction:column;gap:6px;align-items:flex-start;pointer-events:none}
.ath-hc{position:absolute;left:var(--ath-gl,130px);right:calc(var(--ath-hd, 0px) + 12px);top:0;display:flex;flex-direction:column;align-items:center;gap:4px;pointer-events:none}
.ath-encart{position:absolute;left:var(--ath-el,130px);top:var(--ath-et,6px);display:flex;flex-direction:column;gap:1px;min-width:96px;max-width:150px;padding:4px 9px 5px;font:700 12px var(--a-disp);font-variant-numeric:tabular-nums;white-space:nowrap;pointer-events:none}
.ath-encart .t{color:var(--a-gold);overflow:hidden;text-overflow:ellipsis;margin-bottom:1px}
.ath-encart .s{display:flex;justify-content:space-between;align-items:baseline;gap:8px}
.ath-encart .s small{font:600 9.5px var(--body,'Barlow',sans-serif);color:var(--a-mute);letter-spacing:.05em;text-transform:uppercase}
.ath-band{max-width:100%;padding:3px 10px;display:flex;gap:7px;align-items:baseline;white-space:nowrap;overflow:hidden;font:700 13px var(--a-disp);font-variant-numeric:tabular-nums;border-radius:10px}
.ath-band .o{color:var(--a-gold);overflow:hidden;text-overflow:ellipsis;min-width:0;flex:0 1 auto}
.ath-band .s{display:inline-flex;gap:4px;align-items:baseline;flex:none}
.ath-band .s small{font:600 10px var(--body,'Barlow',sans-serif);color:var(--a-mute);letter-spacing:.05em;text-transform:uppercase}
.ath-band .d{color:var(--a-mute);flex:none}
.ath-band .s.brille{padding:0 7px;border-radius:999px;background:rgba(255,207,90,.22);box-shadow:0 0 0 2px var(--a-gold);transition:background .2s}
.ath-band .s.brille.moins{background:rgba(255,122,107,.18);box-shadow:0 0 0 2px var(--a-bad)}
.ath-band .s i.dl{font-style:normal;font:800 11px var(--a-disp);color:#9dffa8}
.ath-band .s.moins i.dl{color:#ffb3a8}
.ath-alertes{display:flex;flex-direction:column;align-items:center;gap:4px;max-width:100%;pointer-events:none}
.ath-alertes div{--ab:var(--a-line);--at:#eaf6f8;display:flex;align-items:center;gap:6px;box-sizing:border-box;padding:3px 11px;border-radius:16px;font:700 12px/1.2 var(--a-disp);background:rgba(8,28,38,.86);color:var(--at);border:1.5px solid var(--ab);box-shadow:0 2px 8px rgba(0,0,0,.35);max-width:100%;pointer-events:auto;cursor:pointer;touch-action:manipulation;animation:athAn .22s ease-out;transition:opacity .28s}
.ath-alertes div.mq{padding-left:3px}
.ath-alertes div.rouge{--at:var(--a-bad);--ab:rgba(255,122,107,.6)}
.ath-alertes div.orange{--at:#ffb85a;--ab:rgba(255,184,90,.6)}
.ath-alertes div.sort{opacity:0;pointer-events:none}
.ath-alertes div .ath-act{flex:none;font:800 11px/1 var(--a-disp);color:#1b1505;background:#ffcf5a;border:0;border-radius:11px;padding:4px 9px;margin:-1px -6px -1px 2px;cursor:pointer;touch-action:manipulation}
.ath-alertes div .ath-act.x{background:none;color:#cfe3e8;font-size:17px;padding:2px 6px;margin:-2px -8px -2px 4px}
.ath-alertes div>span:not(.mk-p){display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden;min-width:0;text-align:center}
@keyframes athAn{from{opacity:0;transform:translateY(-8px)}to{opacity:1;transform:none}}
.ath-panneaux{display:flex;flex-direction:column;align-items:center;gap:6px;max-width:min(100%,var(--ath-pan,100%))}
.ath-panneaux>*{pointer-events:auto}
.ath-hd{position:absolute;right:0;top:0;display:flex;flex-direction:column;align-items:flex-end;gap:5px;max-width:270px}
.ath-outils{display:flex;gap:4px;padding:3px;transition:opacity .35s}
.ath-ch{position:absolute;left:0;right:0;bottom:0;height:0;background:rgba(0,0,0,.55);pointer-events:none}
.ath-o{overflow:hidden;width:50px;height:40px;border:1px solid transparent;border-radius:8px;background:transparent;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;position:relative;padding:0}
.ath-o canvas{width:18px;height:18px}
.ath-o small{font-size:9.5px;font-weight:600;color:var(--a-mute);line-height:1}
.ath-o.sel{border-color:var(--a-gold);background:rgba(255,207,90,.14)}
.ath-o.sel small{color:var(--a-gold)}
.ath-o.lock{opacity:.4}
.ath-o.lock::after{content:'';position:absolute;right:4px;top:4px;width:7px;height:6px;border-radius:1px;background:#fff;box-shadow:0 -3px 0 -1px #fff}
.ath-sous{display:flex;flex-wrap:wrap;gap:5px;justify-content:flex-end}
.ath-chip{border:1px solid var(--a-line);border-radius:999px;padding:2px 8px;background:var(--a-solid);color:var(--a-mute);font-weight:600;font-size:11.5px;white-space:nowrap;font-variant-numeric:tabular-nums}
.ath-chip b{font-family:var(--a-disp)}
.ath-chip.sel{border-color:var(--a-gold);color:var(--a-gold)}
.ath-btns{display:flex;flex-wrap:wrap;gap:5px;justify-content:flex-end}
.ath-btn{padding:3px 9px;font-weight:600;font-size:12px;border-radius:8px;white-space:nowrap}
.ath-btn b{font-family:var(--a-disp);font-variant-numeric:tabular-nums}
.ath-btn.on{border-color:var(--a-gold);color:var(--a-gold)}
.ath-droite{display:flex;flex-direction:column;align-items:flex-end;gap:5px;pointer-events:none}
.ath-rang{display:flex;flex-direction:row;align-items:flex-start;justify-content:flex-end;gap:5px}
.ath-armes{position:relative;display:flex;flex-direction:row;align-items:center;gap:4px;padding:3px;touch-action:none;pointer-events:auto;border-radius:10px;background:rgba(8,28,38,.4);border:1px solid var(--a-line)}
.ath-a{position:relative;border-radius:8px;border:1px solid var(--c,rgba(255,255,255,.3));background:rgba(8,28,38,.6);display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;line-height:1.05;overflow:hidden;white-space:nowrap}
.ath-a b{font-family:var(--a-disp);font-weight:700}
.ath-a small{font-size:9.5px;color:var(--c,var(--a-mute));font-weight:600}
.ath-a.ph,.ath-a.nx{width:46px;height:34px;opacity:.5;font-size:10px}
.ath-a.cu{width:66px;height:46px;font-size:12.5px;border-width:2px;background:rgba(8,28,38,.8);transition:transform .12s}
.ath-a.vide{visibility:hidden}
.ath-armes.outil .ath-a.cu{opacity:.45}
.ath-armes.un .ath-a.ph,.ath-armes.un .ath-a.nx{display:none}
.sm .ath-armes .ath-a.ph,.sm .ath-armes .ath-a.nx{width:40px;height:30px;font-size:9px}
.sm .ath-armes .ath-a.cu{width:56px;height:40px;font-size:11px}
.ath-joy{position:absolute;left:4px;bottom:4px;width:112px;height:112px;border-radius:50%;border:2px solid rgba(255,255,255,.28);background:rgba(8,28,38,.3);opacity:.32;transition:opacity .25s}
.ath-joy.on{opacity:1}
.ath-joy.sprint{border-color:var(--a-gold)}
.ath-joy i{position:absolute;left:50%;top:50%;width:46px;height:46px;margin:-23px;border-radius:50%;background:rgba(255,255,255,.5)}
.ath-joy.sprint i{background:var(--a-gold)}
.ath-choix{align-self:flex-start;margin-left:6px;width:var(--ath-ch,480px);display:flex;flex-direction:column;align-items:center;gap:4px;pointer-events:none}
.ath-choix[hidden]{display:none}
.ath-choix .ct{display:flex;align-items:center;gap:7px;max-width:100%;padding:3px 11px 3px 4px;border-radius:16px;background:rgba(8,20,26,.9);border:1.5px solid rgba(255,207,90,.7);font:600 12px/1.2 var(--a-disp);color:#eaf6f8;white-space:nowrap;overflow:hidden;box-sizing:border-box}
.ath-choix .ct .ai{flex:none;display:grid;place-items:center;width:20px;height:20px;border-radius:50%;background:var(--a-gold);color:#1b1505;font:900 11px var(--a-disp)}
.ath-choix .ct span{overflow:hidden;white-space:normal;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;line-height:1.15}
.sm .ath-choix .ct small{display:none}
.sm .ath-choix .ct .ch{width:40px}
.ath-choix .ct small{color:var(--a-mute);font-weight:600}
.ath-choix .ct .fi{flex:none;padding:1px 7px;border-radius:999px;background:rgba(255,255,255,.14);font:800 11px var(--a-disp)}
.ath-choix .ct .ch{flex:none;width:64px;height:5px;border-radius:3px;background:rgba(255,255,255,.18);overflow:hidden}
.ath-choix .ct .ch i{display:block;height:100%;width:100%;background:var(--a-gold);transform-origin:0 50%}
.ath-choix .ct b{flex:none;font:800 12px var(--a-disp);font-variant-numeric:tabular-nums;min-width:22px;text-align:right}
.ath-choix .cs{display:flex;gap:7px;width:100%}
.ath-choix .ca{--r:#c9d6db;flex:1 1 0;min-width:0;position:relative;margin:0;padding:19px 6px 6px;border-radius:11px;background:rgba(8,24,32,.93);border:2px solid var(--r);color:#eaf6f8;display:flex;flex-direction:column;align-items:center;gap:2px;text-align:center;box-shadow:0 0 12px color-mix(in srgb,var(--r) 40%,transparent);pointer-events:auto;touch-action:manipulation;cursor:pointer;-webkit-tap-highlight-color:transparent;animation:athCa .2s ease-out backwards}
.ath-choix .ca:nth-child(2){animation-delay:.05s}.ath-choix .ca:nth-child(3){animation-delay:.1s}
.ath-choix .ca:active{transform:translateY(-2px);box-shadow:0 0 0 2px #fff,0 0 16px var(--r)}
.ath-choix .ca .rar{position:absolute;top:0;left:0;right:0;padding:2px 0;border-radius:8px 8px 0 0;background:color-mix(in srgb,var(--r) 30%,transparent);color:var(--r);font:800 9px var(--a-disp);letter-spacing:.12em;text-transform:uppercase}
.ath-choix .ca .ic{width:32px;height:32px;flex:none;border-radius:50%;display:grid;place-items:center;font:900 17px var(--a-disp);color:#10202a;background:var(--r)}
.ath-choix .ca b{font:800 13.5px/1.1 var(--a-disp)}
.ath-choix .ca small{color:var(--a-mute);font:500 11px/1.22 var(--a-body,system-ui)}
.ath-choix .ca em{margin-top:auto;font-style:normal;padding:1px 8px;border-radius:999px;border:1px solid var(--a-line);font:700 10.5px var(--a-disp)}
.ath-choix .ca em.neuf{border-color:#2f8cff;color:#8fc3ff}
@keyframes athCa{from{opacity:0;transform:translateY(-8px)}}
.ath-build{position:absolute;left:40%;bottom:16px;display:flex;gap:4px;pointer-events:none}
.ath-build[hidden]{display:none}
.ath-build span{--r:#c9d6db;position:relative;width:24px;height:24px;flex:none;border-radius:50%;display:grid;place-items:center;background:rgba(8,24,32,.88);border:2px solid var(--r);color:var(--r);font:900 12px/1 var(--a-disp);box-sizing:border-box}
.ath-build span sup{position:absolute;right:-6px;top:-7px;min-width:14px;height:14px;padding:0 3px;border-radius:7px;background:#fff;color:#10202a;font:900 9px/14px var(--a-disp);text-align:center;box-sizing:border-box}
.ath-build span.neuf{box-shadow:0 0 0 2px #fff,0 0 10px var(--r);animation:athNeuf .5s ease-out 3}
.ath-build span.plus{border-style:dashed;border-color:var(--a-mute);color:#eaf6f8;font-size:10px}
@keyframes athNeuf{50%{transform:scale(1.25)}}
.sm .ath-build{bottom:15px;gap:3px}
.sm .ath-build span{width:21px;height:21px;font-size:10.5px}
.ath-alertes div .ath-ef{flex:none;width:20px;height:20px;border-radius:50%;display:grid;place-items:center;background:rgba(8,24,32,.9);border:2px solid var(--ab);color:var(--ab);font:900 10.5px/1 var(--a-disp);box-sizing:border-box;margin-left:-8px}
.ath-vie{position:absolute;left:50%;bottom:6px;transform:translateX(-50%);width:180px;height:6px;border-radius:3px;background:rgba(8,28,38,.8);border:1px solid var(--a-line);overflow:hidden}
.ath-vie i{position:absolute;left:0;top:0;bottom:0;width:100%;background:var(--a-good)}
.ath-vie.low i{background:var(--a-bad)}
.ath-viseur{position:fixed;left:50%;top:50%;width:18px;height:18px;margin:-11px 0 0 -11px;border:2px solid rgba(255,255,255,.75);border-radius:50%;transition:transform .07s,border-color .07s}
.ath-viseur::after{content:'';position:absolute;left:50%;top:50%;width:3px;height:3px;margin:-1.5px;border-radius:50%;background:#fff}
.ath-viseur.ads{width:10px;height:10px;margin:-7px 0 0 -7px}
/* (touche, V17.1) le marqueur de touche : quatre traits en X autour du viseur, blancs, le temps d'un éclair ; rouges et plus grands pour le coup qui tue (A.touche) */
.ath-touche{position:fixed;left:50%;top:50%;width:0;height:0;margin:-1px 0 0 -1px;pointer-events:none;opacity:0}
.ath-touche i{position:absolute;left:0;top:0;width:3px;height:8px;margin:-4px 0 0 -1.5px;border-radius:1px;background:#fff;box-shadow:0 0 2px rgba(0,0,0,.7)}
.ath-touche i:nth-child(1){transform:rotate(45deg) translateY(-11px)}
.ath-touche i:nth-child(2){transform:rotate(135deg) translateY(-11px)}
.ath-touche i:nth-child(3){transform:rotate(225deg) translateY(-11px)}
.ath-touche i:nth-child(4){transform:rotate(315deg) translateY(-11px)}
.ath-touche.tue i{height:11px;margin-top:-5.5px;background:#ff3b30}
.ath-touche.tue i:nth-child(1){transform:rotate(45deg) translateY(-14px)}
.ath-touche.tue i:nth-child(2){transform:rotate(135deg) translateY(-14px)}
.ath-touche.tue i:nth-child(3){transform:rotate(225deg) translateY(-14px)}
.ath-touche.tue i:nth-child(4){transform:rotate(315deg) translateY(-14px)}
/* (touche) les chiffres de dégâts, au-dessus de l'ennemi touché (A.degats) : blanc normal, jaune élément fort, orange tête ; critique plus gros avec « ! » */
.ath-dg{position:absolute;left:0;top:0;transform:translate(-50%,-100%);font:800 15px var(--a-disp);color:#fff;white-space:nowrap;text-shadow:0 1px 0 #000,0 0 3px rgba(0,0,0,.85),0 0 1px #000;will-change:transform,opacity}
.ath-dg.crit{font-size:21px}
.ath-etiq{position:fixed;left:50%;top:calc(50% + 16px);transform:translateX(-50%);display:flex;flex-direction:column;align-items:center;font:600 12px var(--a-disp);text-shadow:0 1px 3px #000,0 0 6px #000;white-space:nowrap;line-height:1.25}
.ath-etiq small{font:600 11px var(--body,'Barlow',sans-serif);color:var(--a-mute)}
.ath-etiq.warn{color:#ffb85a}
.ath-etiq:empty{display:none}
#toast{position:absolute;left:0;top:0;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);clip-path:inset(50%);white-space:nowrap;pointer-events:none}
.ath-gros{position:absolute;left:50%;top:46%;transform:translate(-50%,-50%);text-align:center;font:700 22px var(--a-disp);text-shadow:0 2px 8px #000;white-space:pre-line;line-height:1.3}
.ath-pads{position:absolute;right:var(--edge);bottom:var(--low);width:0;height:0}
.ath-pads .pad{border-radius:50%;border:2px solid rgba(255,255,255,.45);background:rgba(8,28,38,.5);font-family:var(--a-disp);font-weight:700;display:flex;align-items:center;justify-content:center;flex-direction:column;line-height:1.1;padding:0}
.ath-pads .pad.on{background:rgba(255,255,255,.3)}
.ath-pads .pad small{display:block;font-family:var(--body,'Barlow',sans-serif);font-size:11px;font-weight:600;color:var(--a-mute);white-space:nowrap}
.ath-pads .pad small:empty{display:none}
.ath-pads .pad.vh{visibility:hidden}
.ath-pads .pad.arm{box-shadow:0 0 0 3px rgba(255,255,255,.6);background:rgba(255,255,255,.2)}
.ath-pads .pad.idle{opacity:.5}
.ath-pads .pad.cd{opacity:.55}
#padMain{position:absolute;right:0;bottom:0;width:124px;height:124px;border:solid rgba(255,255,255,.42);border-width:2px 0 0 2px;border-radius:100% 0 0 0;overflow:hidden;pointer-events:auto}
#padMain::after{content:'';position:absolute;inset:0;pointer-events:none;background:linear-gradient(to top right,transparent calc(50% - 1px),rgba(255,255,255,.42) calc(50% - 1px),rgba(255,255,255,.42) calc(50% + 1px),transparent calc(50% + 1px))}
#padMain .pad{position:absolute;inset:0;border:0;border-radius:0;background:rgba(8,28,38,.36)}
#padMain .pad.on{background:rgba(255,255,255,.3)}
#bFire{clip-path:polygon(0 0,100% 100%,0 100%);justify-content:flex-end;padding:0 34px 14px 16px;text-align:center;font-size:13px;border-color:var(--hero,#fff)}
#bFire b{font-weight:700;font-size:12px;letter-spacing:-.01em}
#bFire.go{color:var(--a-gold);background:rgba(74,54,8,.68)}
#bFire.poor{color:var(--a-mute)}
#bJump{clip-path:polygon(0 0,100% 0,100% 100%);align-items:flex-end;justify-content:flex-start;padding:45px 14px 0 0;font-size:14px}
.ath-pads .sp{position:absolute;width:57px;height:57px;font-size:11px;background:rgba(8,28,38,.36);border-color:rgba(255,255,255,.4)}
.ath-pads .sp.libre{right:202px;bottom:.5px;border-color:var(--a-gold);color:var(--a-gold)}
.ath-pads .sp.libre.on{border-color:var(--a-good);color:var(--a-good)}
.ath-pads .sp.libre b{font-size:10.5px;letter-spacing:-.03em}
.ath-pads .sp.sneak{right:140.5px;bottom:.5px}
.ath-pads .sp.sneak.on{border-color:var(--a-gold);color:var(--a-gold)}
.ath-pads .sp.comp{right:121px;bottom:56px;font-size:8px;letter-spacing:-.02em}
.ath-pads .sp.ult{right:83px;bottom:102px;border-color:rgba(255,207,90,.55);color:var(--a-mute)}
.ath-pads .sp.extra{right:32px;bottom:133px;font-size:10.5px}
.ath-pads .sp.ult.rdy{border-color:var(--a-gold);color:#1b1505;background:var(--a-gold);animation:athPulse .9s ease-in-out infinite}
.ath-pads .sp.ult.rdy small{color:#1b1505}
@keyframes athPulse{0%,100%{transform:scale(1)}50%{transform:scale(1.07)}}
.sm .ath-pads{transform:scale(.88);transform-origin:100% 100%}
.sm .ath-hc{align-items:center}
.sm .ath-band{font-size:12px;gap:5px;padding:3px 8px}
.sm .ath-encart{font-size:11px;min-width:88px;padding:3px 8px 4px}
.sm .ath-chip{padding:2px 7px;font-size:11px}
.ath.ciel .ath-joy,.ath.ciel .ath-pads,.ath.ciel .ath-armes,.ath.ciel .ath-hd,.ath.ciel .ath-vie,.ath.ciel .ath-viseur,.ath.ciel .ath-touche,.ath.ciel .ath-etiq{display:none!important}
.ath.cache-outils .ath-outils,.ath.cache-outils .ath-sous{display:none}
.ath.cache-armes .ath-armes{display:none}
@media (prefers-reduced-motion:reduce){.ath-pads .sp.ult.rdy{animation:none}}
`;
  // ---------- aides ----------
  const mk = (tag, cls, parent, id) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (id) e.id = id;
    if (parent) parent.appendChild(e);
    return e;
  };
  const rotOn = () => document.documentElement.classList.contains('rot');
  // le doigt dans le repère du jeu (la page tourne d'un quart de tour quand le téléphone est tenu droit)
  const gx = e => (rotOn() ? e.clientY : e.clientX),
    gy = e => (rotOn() ? innerWidth - e.clientX : e.clientY);
  const DBL = 420; // deux appuis rapprochés pour activer un petit bouton
  const SEUIL = 30; // pixels de glissé pour passer à l'arme suivante

  // ---------- les pings (J'arrive, Aide, Danger… comme dans Wild Rift) : table commune ----------
  // d : tracé SVG (viewBox 24 × 24, trait seul), utilisé par l'écran et par la mini-carte (Path2D)
  const PINGS = {
    ici: { nom: 'Ici', couleur: '#ffe27a', d: 'M12 3a9 9 0 1 0 0.01 0M12 10v4', son: [660] },
    arrive: { nom: 'J’arrive', couleur: '#5fd068', d: 'M5 13l7-7 7 7M5 20l7-7 7 7', son: [520, 700] },
    aide: { nom: 'Aide', couleur: '#4fb3ff', d: 'M12 4v16M4 12h16', son: [600, 600] },
    danger: { nom: 'Danger', couleur: '#ff5a4a', d: 'M12 3L22 20H2ZM12 9v5M12 17v1', son: [440, 330, 440] },
    attaque: { nom: 'Attaque', couleur: '#ff9a2e', d: 'M5 19L17 7M12 5h7v7M7 17l-3 3', son: [500, 750] },
    repli: { nom: 'Repli', couleur: '#b78cff', d: 'M12 4v14M6 12l6 6 6-6', son: [700, 480] }
  };
  // l'ordre de la roue : un cran tous les 72°, Danger en haut
  const ROUE = ['danger', 'attaque', 'repli', 'aide', 'arrive'];
  const PING_MS = 6000, // un ping dure ~6 s
    SPAM_N = 3, // au plus 3 pings
    SPAM_MS = 4000; // par fenêtre de 4 s et par joueur
  const HOLD = 260; // garder le doigt cette durée ouvre la roue
  const svgPing = (t, w) => {
    const q = PINGS[t] || PINGS.ici;
    return (
      '<svg viewBox="0 0 24 24" fill="none" stroke="' +
      q.couleur +
      '" stroke-width="' +
      (w || 2.4) +
      '" stroke-linecap="round" stroke-linejoin="round"><path d="' +
      q.d +
      '"/></svg>'
    );
  };
  // un petit son bref (WebAudio), créé au premier besoin
  let actx = null;
  function bip(t) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!actx) actx = new AC();
      if (actx.state === 'suspended') actx.resume();
      const q = PINGS[t] || PINGS.ici;
      q.son.forEach((f, i) => {
        const o = actx.createOscillator(),
          g = actx.createGain(),
          t0 = actx.currentTime + i * 0.09;
        o.type = 'sine';
        o.frequency.value = f;
        g.gain.setValueAtTime(0.0001, t0);
        g.gain.exponentialRampToValueAtTime(0.06, t0 + 0.015);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.12);
        o.connect(g);
        g.connect(actx.destination);
        o.start(t0);
        o.stop(t0 + 0.14);
      });
    } catch (_) {}
  }
  // (touche, V17.1) le petit son de touche : un clic aigu ; le coup qui tue : un « toc » plus sec et plus grave (WebAudio, le même contexte que les pings)
  function tac(tue) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!actx) actx = new AC();
      if (actx.state === 'suspended') actx.resume();
      const t0 = actx.currentTime,
        voix = tue
          ? [
              ['square', 1150, 620, 0.07, 0.07],
              ['triangle', 2600, 2200, 0.05, 0.03]
            ]
          : [['square', 2300, 1600, 0.04, 0.035]];
      voix.forEach(([type, f0, f1, vol, d]) => {
        const os = actx.createOscillator(),
          g = actx.createGain();
        os.type = type;
        os.frequency.setValueAtTime(f0, t0);
        os.frequency.exponentialRampToValueAtTime(f1, t0 + d);
        g.gain.setValueAtTime(vol, t0);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + d);
        os.connect(g);
        g.connect(actx.destination);
        os.start(t0);
        os.stop(t0 + d + 0.02);
      });
    } catch (_) {}
  }
  // un point de l'écran du jeu : tel quel s'il est visible ; sinon rabattu sur le bord (derriere : la projection est miroir, on l'inverse)
  function placer(sx, sy, derriere, W, H, mx, my) {
    const cx = W / 2,
      cy = H / 2;
    if (!derriere && sx >= mx && sx <= W - mx && sy >= my && sy <= H - my) return { x: sx, y: sy, bord: false };
    let dx = sx - cx,
      dy = sy - cy;
    if (derriere) {
      dx = -dx;
      dy = -dy;
    }
    if (Math.hypot(dx, dy) < 1) {
      dx = 0;
      dy = 1;
    }
    const t = Math.min((cx - mx) / Math.max(Math.abs(dx), 1e-6), (cy - my) / Math.max(Math.abs(dy), 1e-6));
    return { x: cx + dx * t, y: cy + dy * t, bord: true, ang: (Math.atan2(dy, dx) * 180) / Math.PI };
  }

  // les cases à ne pas recouvrir quand un pseudo ou un ping est rabattu au bord (coin de commandes, sélecteur d'armes, barre d'outils, mini-carte, Ping, DEV) : leurs rectangles dans le repère du jeu
  function casesPleines(els) {
    const L = [];
    for (const e of els) {
      if (!e || !e.getBoundingClientRect) continue;
      const r = e.getBoundingClientRect();
      if (r.width < 2 || r.height < 2) continue;
      const a = { clientX: r.left, clientY: r.top },
        b = { clientX: r.right, clientY: r.bottom },
        x0 = gx(a),
        x1 = gx(b),
        y0 = gy(a),
        y1 = gy(b);
      L.push([Math.min(x0, x1), Math.min(y0, y1), Math.max(x0, x1), Math.max(y0, y1)]);
    }
    return L;
  }
  // décale le long du bord (de haut en bas sur un bord vertical, de gauche à droite sur un bord horizontal) un repère centré en (x, y), de demi-taille (hw, hh), jusqu'à ce qu'il ne recouvre plus aucune case ; rend le décalage [dx, dy]
  function evite(x, y, hw, hh, W, H, cases) {
    const rec = (px, py) =>
      cases.some(c => px + hw > c[0] - 4 && px - hw < c[2] + 4 && py + hh > c[1] - 4 && py - hh < c[3] + 4);
    if (!rec(x, y)) return [0, 0];
    // le bord le plus proche : on glisse le long de lui ; si tout est pris, on rentre peu à peu vers le centre
    const dl = x,
      dr = W - x,
      dh = y,
      db = H - y,
      m = Math.min(dl, dr, dh, db),
      vert = m === dl || m === dr,
      dedans = vert ? (m === dl ? 1 : -1) : m === dh ? 1 : -1;
    for (let p = 0; p <= 260; p += 26)
      for (let d = 0; d < Math.max(W, H); d += 6)
        for (const s of d ? [1, -1] : [1]) {
          const px = vert ? x + dedans * p : x + s * d,
            py = vert ? y + s * d : y + dedans * p;
          if (px < hw || px > W - hw || py < hh || py > H - hh) continue;
          if (!rec(px, py)) return [px - x, py - y];
        }
    return [0, 0];
  }
  // Aide commune pour la mini-carte (et la grande carte) : à appeler en dessinant, après les ennemis et le reste.
  //   joueurs : [{ id, nom, couleur, x, y, cap, moi }] ; (x, y) : le point sur le plan de la carte (pour un monde en 3D : x et z), cap = sens du regard dans le repère du canevas (0 : vers la droite, sens horaire)
  //   versCarte(x, y) : { x, y } en pixels du canevas (ou null) ; pings : [{ type, x, y }] (même repère que les joueurs)
  // Moi : grande flèche blanche (le regard) ; les autres : un rond à leur couleur avec leur initiale, contour sombre, et une pointe de regard ; hors de la carte : collés au bord, plus pâles.
  //   opt (facultatif) : { taille (côté du repère de dessin, 208 par défaut), echelle (taille des signes, 1 ; 0,6 sur la grande carte) }
  function dessineJoueurs(ctx, joueurs, versCarte, pings, opt) {
    const W = (opt && opt.taille) || 208,
      H = W,
      ec = (opt && opt.echelle) || 1,
      R = W / 2 - 9 * ec;
    const bord = q => {
      const dx = q.x - W / 2,
        dy = q.y - H / 2,
        l = Math.hypot(dx, dy);
      return l <= R ? [q.x, q.y, false] : [W / 2 + (dx / l) * R, H / 2 + (dy / l) * R, true];
    };
    ctx.save();
    ctx.lineJoin = 'round';
    // (ménage du 09/12) les pings sont dessinés par-dessus les autres joueurs (un ping posé à ses pieds était caché sous son rond chez ses coéquipiers), sous ma flèche
    let pingsFaits = false;
    const dessinePings = () => {
      pingsFaits = true;
      for (const g of pings || []) {
        const q = versCarte(g.x, g.y);
        if (!q) continue;
        const [x, y, hors] = bord(q),
          c = (PINGS[g.type] || PINGS.ici).couleur;
        ctx.globalAlpha = hors ? 0.7 : 1;
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(ec, ec);
        ctx.fillStyle = 'rgba(8,28,38,.85)';
        ctx.strokeStyle = c;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(0, 0, 10, 0, 6.2832);
        ctx.fill();
        ctx.stroke();
        ctx.translate(-7, -7);
        ctx.scale(14 / 24, 14 / 24);
        ctx.lineWidth = 3;
        ctx.lineCap = 'round';
        ctx.stroke(new Path2D((PINGS[g.type] || PINGS.ici).d));
        ctx.restore();
      }
    };
    const L = (joueurs || []).slice().sort((a, b) => (a.moi ? 1 : 0) - (b.moi ? 1 : 0));
    for (const g of L) {
      if (g.moi && !pingsFaits) dessinePings();
      const q = versCarte(g.x, g.y);
      if (!q) continue;
      const [x, y, hors] = bord(q),
        cap = typeof g.cap === 'number' ? g.cap : null;
      ctx.globalAlpha = hors ? 0.7 : 1;
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(ec, ec);
      if (g.moi) {
        // la flèche blanche : pointe vers le regard
        ctx.rotate(cap === null ? -1.5708 : cap);
        ctx.beginPath();
        ctx.moveTo(17, 0);
        ctx.lineTo(-11, -11);
        ctx.lineTo(-5, 0);
        ctx.lineTo(-11, 11);
        ctx.closePath();
        ctx.fillStyle = '#fff';
        ctx.strokeStyle = 'rgba(8,20,28,.95)';
        ctx.lineWidth = 3;
        ctx.stroke();
        ctx.fill();
      } else {
        const c = g.couleur || '#cfe';
        if (cap !== null) {
          ctx.save();
          ctx.rotate(cap);
          ctx.beginPath();
          ctx.moveTo(21, 0);
          ctx.lineTo(10, -8);
          ctx.lineTo(10, 8);
          ctx.closePath();
          ctx.fillStyle = c;
          ctx.strokeStyle = 'rgba(8,20,28,.95)';
          ctx.lineWidth = 2.5;
          ctx.stroke();
          ctx.fill();
          ctx.restore();
        }
        ctx.beginPath();
        ctx.arc(0, 0, 12, 0, 6.2832);
        ctx.fillStyle = c;
        ctx.strokeStyle = 'rgba(8,20,28,.95)';
        ctx.lineWidth = 3;
        ctx.stroke();
        ctx.fill();
        ctx.fillStyle = '#10202a';
        ctx.font = '700 15px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(
          String(g.nom || '?')
            .slice(0, 1)
            .toUpperCase(),
          0,
          1
        );
      }
      ctx.restore();
    }
    if (!pingsFaits) dessinePings();
    ctx.restore();
  }

  // ---------- Les marques des pastilles (V17.0, commande de Frédéric « pastilles », style C + D validé, maquette portail-stcd) ----------
  // Trois sortes, les mêmes partout (bâtiments, cartes, menus, portails, annonces) :
  //   'rec' (à récupérer) : ✓ dans un rond doré ; 'up' (améliorable) : ↑ dans un rond vert, bord blanc ; 'new' (nouveauté) : « NEW » dans une pilule bleue ('N' en petit rond sur une carte).
  // ATH.marque(sorte, opt) rend le HTML d'une marque (opt.petit : la taille des lignes de menu) ; le CSS est posé une fois dans <head> (#ath-mk-css), hors de l'écran de jeu,
  // pour servir aussi aux menus (CARTEMENU, PORTAILMENU) et aux bulles du lobby. ATH.dessineMarque(ctx, sorte, x, y, r) : la même sur un canevas (mini-carte, grande carte, étiquettes 3D).
  // ATH.MARQUES : leurs couleurs et leurs signes (pour qui dessine lui-même).
  const MARQUES = {
    rec: { t: '✓', court: '✓', fond: '#ffcf5a', encre: '#1b1505', bord: 'rgba(255,207,90,.6)', nom: 'à récupérer' },
    up: { t: '↑', court: '↑', fond: '#2fbf4a', encre: '#fff', bord: 'rgba(47,191,74,.6)', nom: 'améliorable' },
    new: { t: 'NEW', court: 'N', fond: '#2f8cff', encre: '#fff', bord: 'rgba(47,140,255,.6)', nom: 'nouveau' },
    // (absence, « Y aller ») 'va' : ➜ dans un rond doré, l'annonce « En route vers… » (le même doré que ✓ ; sert seulement aux annonces et aux cartes)
    va: { t: '➜', court: '➜', fond: '#ffcf5a', encre: '#1b1505', bord: 'rgba(255,207,90,.6)', nom: 'en route' }
  };
  const MK_CSS = `
/* classe doublée : plus forte que les règles des panneaux qui touchent tous leurs span (.srow span : display flex en colonne) */
.mk-p.mk-p{display:inline-grid;place-items:center;box-sizing:border-box;flex:none;align-self:center;min-width:24px;height:24px;padding:0 5px;border-radius:999px;border:2px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,.4);font:900 13px var(--display,'Chakra Petch',system-ui);line-height:1;font-style:normal;vertical-align:middle;white-space:nowrap}
.mk-p.mk-rec{background:#ffcf5a;color:#1b1505}
.mk-p.mk-up{background:#2fbf4a;color:#fff;font-size:16px}
.mk-p.mk-va{background:#ffcf5a;color:#1b1505}
.mk-p.mk-new{background:#2f8cff;color:#fff;font-size:10.5px;letter-spacing:.04em}
.mk-p.mk-petit{min-width:20px;height:20px;padding:0 4px;border-width:1.5px;font-size:11px;box-shadow:0 1px 3px rgba(0,0,0,.35)}
.mk-p.mk-petit.mk-up{font-size:13.5px}
.mk-p.mk-petit.mk-new{font-size:9px}`;
  function marqueCss() {
    if (typeof document === 'undefined' || document.getElementById('ath-mk-css')) return;
    const st = document.createElement('style');
    st.id = 'ath-mk-css';
    st.textContent = MK_CSS;
    document.head.appendChild(st);
  }
  function marque(sorte, opt) {
    const M = MARQUES[sorte];
    if (!M) return '';
    marqueCss();
    const p = opt || {};
    return `<span class="mk-p mk-${sorte}${p.petit ? ' mk-petit' : ''}" data-mk="${sorte}" aria-label="${M.nom}">${M.t}</span>`;
  }
  // sur un canevas : un rond (ou la pilule NEW si opt.pilule) à la couleur de la sorte, bord blanc, centré en (x, y), rayon r
  function dessineMarque(ctx, sorte, x, y, r, opt) {
    const M = MARQUES[sorte];
    if (!M) return;
    const p = opt || {},
      t = p.pilule ? M.t : M.court,
      w = p.pilule && t.length > 1 ? r * 1.25 : 0;
    ctx.save();
    ctx.beginPath();
    if (w) {
      ctx.moveTo(x - w, y - r);
      ctx.lineTo(x + w, y - r);
      ctx.arc(x + w, y, r, -Math.PI / 2, Math.PI / 2);
      ctx.lineTo(x - w, y + r);
      ctx.arc(x - w, y, r, Math.PI / 2, (3 * Math.PI) / 2);
    } else ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.closePath();
    ctx.fillStyle = M.fond;
    ctx.fill();
    ctx.lineWidth = Math.max(1, r * 0.2);
    ctx.strokeStyle = '#fff';
    ctx.stroke();
    ctx.fillStyle = M.encre;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font =
      '900 ' + Math.round(r * (t.length > 1 ? 0.95 : sorte === 'up' ? 1.45 : 1.2)) + "px 'Chakra Petch',sans-serif";
    ctx.fillText(t, x, y + r * 0.06);
    ctx.restore();
  }

  // Mise en page : la classe `rot` (page tournée) et `sm` (moins de 800 px de large) sur <html>. À appeler au démarrage et à chaque changement d'écran ; rend vrai si la page est tournée.
  function fit(scene) {
    const rot = innerHeight > innerWidth,
      d = document.documentElement;
    d.classList.toggle('rot', rot);
    if (scene) {
      scene.style.width = rot ? innerHeight + 'px' : '';
      scene.style.height = rot ? innerWidth + 'px' : '';
    }
    d.classList.toggle('sm', (rot ? innerHeight : innerWidth) < 800);
    return rot;
  }

  function creer(racine, options) {
    const o = options || {},
      sur = o.sur || {},
      A = {};
    if (!document.getElementById('ath-css')) {
      const st = mk('style', '', document.head, 'ath-css');
      st.textContent = CSS;
    }
    const ex = o.extra || null; // un bouton de plus sur l'arc : { id, nom } (Renfort dans l'île)
    const B = (A.racine = mk('div', 'ath', racine));
    const IN = mk('div', 'ath-in', B);
    // ----- haut gauche : mini-carte, DEV, alliés, puis la case « gauche » du jeu -----
    const hg = mk('div', 'ath-hg', IN),
      mm = mk('div', 'ath-mm', hg),
      mini = (A.minicarte = mk('canvas', '', mm, 'mini')),
      mmb = mk('div', 'ath-mmb', mm),
      bping = mk('button', 'ath-ping', null, 'bPing'), // posé à droite du sélecteur d'armes plus bas
      bdev = mk('button', 'ath-dev', mmb, 'bDev'),
      al = mk('div', 'ath-allies', hg);
    mini.width = mini.height = 208;
    bdev.textContent = 'DEV';
    bdev.hidden = true;
    bping.hidden = true; // montré par ath.multi(true)
    bping.innerHTML = svgPing('ici', 2.4);
    bping.setAttribute('aria-label', 'Ping');
    mini.addEventListener('pointerdown', () => sur.minicarte && sur.minicarte());
    bdev.addEventListener('pointerdown', e => {
      e.preventDefault();
      if (sur.dev) sur.dev();
    });
    // ----- haut gauche, à droite de la mini-carte : l'encart (V16.6, lobby : les stats de l'île, publiques ; caché tant qu'on ne s'en sert pas) -----
    const encart = mk('div', 'ath-encart ath-p', IN, 'encart');
    encart.hidden = true;
    // ----- haut centre : bandeau, alertes, panneaux du jeu -----
    const hc = mk('div', 'ath-hc', IN),
      band = mk('div', 'ath-band ath-p', hc, 'band'),
      choixE = mk('div', 'ath-choix', hc, 'effetChoix'), // (effets) le choix d'un effet : 3 cartes sous le bandeau, au-dessus des alertes
      alertes = mk('div', 'ath-alertes', hc),
      panneaux = mk('div', 'ath-panneaux', hc);
    // ----- haut droite : barre d'outils, sous-menu, boutons du jeu -----
    const hd = mk('div', 'ath-hd', IN),
      barre = mk('div', 'ath-outils ath-p', hd, 'outils'),
      // V15.4 : sous la barre d'outils, le sélecteur d'armes et, collé à son bout droit, le bouton Ping
      rang = mk('div', 'ath-rang', hd),
      sous = mk('div', 'ath-sous', hd, 'sous'),
      btns = mk('div', 'ath-btns', hd, 'btns');
    // V15.5 : la ligne du bandeau n'évite que la barre d'outils (le sélecteur est plus bas) : --ath-hd = largeur de la barre ;
    // les panneaux du jeu, plus bas, évitent tout le bloc de droite : --ath-pan = la largeur qui leur reste
    // bord droit d'un élément dans le repère de l'ATH (offsets, justes aussi en portrait tourné), plus une marge
    const bordDroit = e => {
      if (!e || !e.offsetWidth) return 0;
      let x = e.offsetWidth + 10;
      for (let n = e; n && n !== IN && n !== B; n = n.offsetParent) x += n.offsetLeft;
      return Math.round(x);
    };
    // haut d'un élément dans le repère de l'ATH
    const hautDe = e => {
      let y = 0;
      for (let n = e; n && n !== IN && n !== B; n = n.offsetParent) y += n.offsetTop;
      return Math.round(y);
    };
    const mesureHd = () => {
      const wb = barre.hidden ? 0 : barre.offsetWidth,
        wh = hd.offsetWidth,
        W = IN.offsetWidth,
        sm = document.documentElement.classList.contains('sm'),
        gm = bordDroit(mini) || (sm ? 112 : 130),
        // V16.6 : l'encart se colle à droite de la mini-carte (en haut, au même niveau) ; le bandeau commence après lui
        el = gm - 4,
        et = mini.offsetWidth ? hautDe(mini) : 6,
        gl = encart.hidden ? gm : el + encart.offsetWidth + 10,
        cx = (gl + W - wb - 12) / 2,
        pan = Math.max(160, Math.round(2 * Math.min(cx - gl, W - wh - 12 - cx))),
        ch = Math.max(260, Math.min(560, W - gl - wh - 20)),
        k = wb + '|' + wh + '|' + W + '|' + sm + '|' + gl + '|' + el + '|' + et + '|' + ch;
      if (k !== A._hd) {
        A._hd = k;
        B.style.setProperty('--ath-el', el + 'px');
        B.style.setProperty('--ath-et', et + 'px');
        B.style.setProperty('--ath-hd', wb + 'px');
        B.style.setProperty('--ath-gl', gl + 'px');
        B.style.setProperty('--ath-pan', pan + 'px');
        B.style.setProperty('--ath-ch', ch + 'px');
      }
    };
    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(mesureHd);
      ro.observe(hd);
      ro.observe(barre);
      ro.observe(mini);
      ro.observe(encart);
    }
    addEventListener('resize', mesureHd);
    barre.hidden = true;
    // ----- droite, mi-hauteur : le sélecteur d'armes -----
    const sel = mk('div', 'ath-armes', rang, 'armes'),
      cPh = mk('div', 'ath-a ph', sel),
      cCu = mk('div', 'ath-a cu', sel),
      cNx = mk('div', 'ath-a nx', sel);
    sel.hidden = true;
    rang.appendChild(bping);
    // ----- bas gauche : joystick ; bas centre : vie ; centre : viseur, étiquette, toast, gros message -----
    const joyE = mk('div', 'ath-joy', IN, 'joy'),
      knob = mk('i', '', joyE, 'knob'),
      vie = mk('div', 'ath-vie', IN, 'hp'),
      buildE = mk('div', 'ath-build', IN, 'effetBuild'), // (effets) la rangée du build, juste au-dessus de la vie
      vieF = mk('i', '', vie, 'hpF'),
      viseur = mk('div', 'ath-viseur', IN, 'cross'),
      touche = mk('div', 'ath-touche', IN), // (touche) le X autour du viseur
      etiq = mk('div', 'ath-etiq', IN, 'wheelL'),
      toastE = mk('div', '', IN, 'toast'), // zone aria-live, invisible : l'annonce visible est la pilule (A.toast)
      gros = mk('div', 'ath-gros', IN, 'downV');
    gros.hidden = true;
    toastE.setAttribute('aria-live', 'polite');
    touche.innerHTML = '<i></i><i></i><i></i><i></i>';
    // ----- bas droite : le coin de commandes -----
    const pads = mk('div', 'ath-pads', IN, 'pads'),
      pad = (cls, id, html, par) => {
        const b = mk('button', 'pad ' + cls, par || pads, id);
        b.innerHTML = html;
        return b;
      };
    const bFree = pad('sp libre vh', 'bFree', '<b></b><small></small>'),
      bSneak = pad('sp sneak', 'bSneak', (o.noms && o.noms.sneak) || 'Sneak'),
      bAb = pad('sp comp', 'bAb', ((o.noms && o.noms.comp) || 'Compétence') + '<small></small>'),
      bUlt = pad('sp ult', 'bUlt', ((o.noms && o.noms.ult) || 'Ultime') + '<small></small>'),
      bExtra = ex ? pad('sp extra', ex.id || 'bExtra', ex.nom + '<small></small>') : null,
      main = mk('div', '', pads, 'padMain'),
      bFire = pad('', 'bFire', '<b>Viser</b><small></small>', main),
      bJump = pad('', 'bJump', 'Saut', main);
    A.el = {
      mini,
      viseur,
      joy: joyE,
      vie,
      etiq,
      toast: toastE,
      bFire,
      bJump,
      bSneak,
      bAb,
      bUlt,
      bFree,
      bExtra,
      barre,
      sel,
      band,
      encart
    };
    A.zones = { panneaux, gauche: mk('div', 'ath-gauche', hg), droite: mk('div', 'ath-droite', hd) };

    // ---------- état lu par le jeu ----------
    A.joy = { id: null, x0: 0, y0: 0, f: 0, r: 0, full: 0 }; // f : avant (−1 à 1), r : droite ; `full` est au jeu (temps passé à fond vers l'avant, pour le sprint)
    A.tir = false; // le doigt est sur le bouton du coin (Viser, Frapper ou Action)
    A.visee = false; // la visée est active
    A.main = 'arme'; // ce qu'on tient : 'arme' ou 'outil'
    const looks = {};
    // (effets) une couleur venue du jeu, vérifiée (sinon le gris des effets communs)
    const couleurSure = c => (/^#[0-9a-f]{3,8}$|^rgba?\([0-9., ]+\)$/i.test(String(c || '')) ? c : '#c9d6db');
    let armes = [],
      armeId = null,
      outils = [],
      outilId = null,
      fireP = null,
      viseeT = 0;
    const actif = () => (o.actif ? !!o.actif() : true),
      cede = () => !!(o.cede && o.cede());
    // le rayon de l'arc : Sneak, Compétence, Ultime et le bouton en plus (le bouton libre, au ras du bas, n'en fait pas partie)
    // quand l'écran est tourné, le coin de commandes est tourné aussi : on calcule son centre et le rayon de l'arc dans le repère du jeu
    function coin() {
      const r = main.getBoundingClientRect(),
        c = { clientX: r.left + r.width / 2, clientY: r.top + r.height / 2 },
        s = rotOn() ? r.height : r.width,
        cx = gx(c) + s / 2,
        cy = gy(c) + s / 2;
      let ray = 0;
      for (const b of [bSneak, bAb, bUlt, bExtra]) {
        if (!b) continue;
        const q = b.getBoundingClientRect(),
          p = { clientX: q.left + q.width / 2, clientY: q.top + q.height / 2 };
        ray = Math.max(ray, Math.hypot(gx(p) - cx, gy(p) - cy) + (rotOn() ? q.height : q.width) / 2);
      }
      return { x: cx, y: cy, ray };
    }
    A.coin = coin;

    // ---------- joystick et caméra (le doigt qui ne touche aucune case) ----------
    function surfDown(e) {
      if (!actif() || cede()) return;
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch (_) {}
      const x = gx(e),
        y = gy(e),
        W = rotOn() ? innerHeight : innerWidth,
        H = rotOn() ? innerWidth : innerHeight;
      if (A.joy.id === null && x < W * 0.4 && y > H * 0.3) {
        A.joy.id = e.pointerId;
        A.joy.x0 = x;
        A.joy.y0 = y;
        joyE.classList.add('on'); // à peine visible au repos, il s'allume sous le pouce
        return;
      }
      looks[e.pointerId] = { x, y };
    }
    function bouge(e) {
      const x = gx(e),
        y = gy(e);
      if (e.pointerId === A.joy.id) {
        const dx = x - A.joy.x0,
          dy = y - A.joy.y0,
          l = Math.hypot(dx, dy),
          m = 44,
          k = l > m ? m / l : 1;
        A.joy.r = (dx * k) / m;
        A.joy.f = (-dy * k) / m;
        knob.style.transform = `translate(${dx * k}px,${dy * k}px)`;
        return;
      }
      if (fireP && fireP.id === e.pointerId) return fireMove(e, x, y);
      const p = looks[e.pointerId];
      if (!p) return;
      if (sur.camera) sur.camera(x - p.x, y - p.y, false);
      p.x = x;
      p.y = y;
    }
    function fini(e) {
      if (e.pointerId === A.joy.id) {
        A.joy.id = null;
        A.joy.f = A.joy.r = 0;
        A.joy.full = 0;
        knob.style.transform = '';
        joyE.classList.remove('on');
      }
      delete looks[e.pointerId];
    }
    const surf = o.surface;
    if (surf) {
      surf.addEventListener('pointerdown', surfDown);
      surf.addEventListener('pointermove', bouge);
      surf.addEventListener('pointerup', fini);
      surf.addEventListener('pointercancel', fini);
    }
    // les petits boutons et Tir : un doigt posé dessus puis glissé tourne aussi la caméra
    const touches = [bFire, bJump, bFree, bSneak, bAb, bUlt];
    if (bExtra) touches.push(bExtra);
    for (const b of touches) {
      b.addEventListener('pointerdown', e => {
        if (!actif()) return;
        try {
          b.setPointerCapture(e.pointerId);
        } catch (_) {}
        // Viser : le doigt tourne la caméra par la visée (fireMove) ; Frapper et Action : par la caméra normale
        if (b !== bFire || !visable()) looks[e.pointerId] = { x: gx(e), y: gy(e) };
      });
      b.addEventListener('pointermove', bouge);
      b.addEventListener('pointerup', fini);
      b.addEventListener('pointercancel', fini);
    }

    // ---------- Tir, la visée, Saut, Sneak ----------
    const armeNow = () => armes.find(a => a.id === armeId) || null;
    function viseeSet(v) {
      v = !!v;
      if (A.visee === v) return;
      A.visee = v;
      viseur.classList.toggle('ads', v);
      if (sur.visee) sur.visee(v);
    }
    // l'arme en main se vise-t-elle ? (`vise: false` dans la liste des armes : mêlée, Masse) ; un outil en main : jamais
    const visable = () => A.main === 'arme' && !(armeNow() && armeNow().vise === false);
    // le bouton du coin : « Viser » (arme qui vise), « Frapper » (mêlée), sinon le texte du jeu (« Action » par défaut)
    let texteJeu = '';
    function majTir() {
      const t = A.main === 'arme' ? (visable() ? 'Viser' : 'Frapper') : texteJeu || 'Action',
        e = bFire.querySelector('b');
      if (e && e.textContent !== t) e.textContent = t;
    }
    A._majTir = majTir;
    // doigt gardé sur Viser : la caméra tourne, avec la sensibilité fine de la visée
    function fireMove(e, x, y) {
      if (fireP.on) {
        if (sur.camera) sur.camera(x - fireP.x, y - fireP.y, true);
        fireP.x = x;
        fireP.y = y;
      } else if (looks[e.pointerId]) {
        const p = looks[e.pointerId];
        if (sur.camera) sur.camera(x - p.x, y - p.y, false);
        p.x = x;
        p.y = y;
      }
    }
    bFire.addEventListener('pointerdown', e => {
      if (!actif()) return;
      fireP = { id: e.pointerId, on: false, x: gx(e), y: gy(e) };
      A.tir = true;
      bFire.classList.add('on');
      // arme qui vise : la visée commence tout de suite (le zoom), le doigt garde la main sur la caméra
      const vise = visable();
      if (vise && (!o.peutViser || o.peutViser())) {
        fireP.on = true;
        viseeSet(true);
      }
      // contrat : une arme qui vise n'appelle pas sur.tir à l'appui (seulement sur.visee(true)) ; mêlée et outil : sur.tir(true) comme avant
      if (!vise && sur.tir) sur.tir(true, { main: A.main, relache: false, visee: false, vise: false });
      fireP.vise = vise;
    });
    for (const ev of ['pointerup', 'pointercancel'])
      bFire.addEventListener(ev, e => {
        if (!fireP || fireP.id !== e.pointerId) return;
        const a = armeNow(),
          vise = !!fireP.vise,
          vis = A.visee,
          rel = ev === 'pointerup' && A.main === 'arme' && !!(a && a.relache);
        fireP = null;
        A.tir = false;
        bFire.classList.remove('on');
        // arme à lunette : le coup part au relâcher ; si la visée est active, il part visé, puis la lunette se referme (le jeu appelle finVisee)
        if (rel && vis) viseeT = performance.now();
        else viseeSet(false);
        // arme qui vise sans lunette : seule la visée finit (sur.visee(false)) ; lunette : le coup part (relache) ; mêlée, outil : tir(false) comme avant
        if (sur.tir && (rel || !vise)) sur.tir(false, { main: A.main, relache: rel, visee: vis });
      });
    // le gros bouton est coupé en diagonale (clip-path) : par sécurité, on calcule nous-mêmes la moitié touchée (sous la diagonale : Tir ; au-dessus : Saut) et on renvoie l'appui au bon bouton
    main.addEventListener(
      'pointerdown',
      e => {
        if (!e.isTrusted) return;
        const r = main.getBoundingClientRect(),
          u = rotOn() ? (e.clientY - r.top) / r.height : (e.clientX - r.left) / r.width,
          v = rotOn() ? (r.right - e.clientX) / r.width : (e.clientY - r.top) / r.height,
          t = v > u ? bFire : bJump;
        if (Math.abs(v - u) < 0.06 || e.target === t || t.contains(e.target)) return;
        e.stopPropagation();
        e.preventDefault();
        t.dispatchEvent(
          new PointerEvent('pointerdown', {
            bubbles: true,
            cancelable: true,
            pointerId: e.pointerId,
            pointerType: e.pointerType,
            isPrimary: e.isPrimary,
            clientX: e.clientX,
            clientY: e.clientY
          })
        );
      },
      true
    );
    bJump.addEventListener('pointerdown', () => sur.saut && sur.saut(true));
    for (const ev of ['pointerup', 'pointercancel']) {
      bJump.addEventListener(ev, () => sur.saut && sur.saut(false));
      bSneak.addEventListener(ev, () => sur.accroupi && sur.accroupi(false));
    }
    bSneak.addEventListener('pointerdown', e => {
      e.preventDefault();
      if (sur.accroupi) sur.accroupi(true);
    });
    // petits boutons : deux appuis rapprochés pour activer (le pouce qui tourne la caméra ne déclenche rien par accident). Un appui seul arme le bouton (liseré blanc).
    let dblId = '',
      dblT = 0;
    function dbl(b) {
      const now = performance.now();
      if (dblId === b.id && now - dblT < DBL) {
        dblId = '';
        clearTimeout(b._at);
        b.classList.remove('arm');
        return true;
      }
      if (dblId && dblId !== b.id) {
        const p = document.getElementById(dblId);
        if (p) p.classList.remove('arm');
      }
      dblId = b.id;
      dblT = now;
      b.classList.add('arm');
      clearTimeout(b._at);
      b._at = setTimeout(() => b.classList.remove('arm'), DBL);
      return false;
    }
    A.dbl = dbl;
    for (const [b, nom] of [
      [bFree, 'libre'],
      [bAb, 'comp'],
      [bUlt, 'ult'],
      [bExtra, 'extra']
    ])
      if (b)
        b.addEventListener('pointerdown', e => {
          e.preventDefault();
          if (!actif() || !dbl(b)) return;
          if (sur[nom]) sur[nom]();
        });

    // ---------- la barre d'outils ----------
    function dessineOutils() {
      barre.innerHTML = '';
      barre.hidden = !outils.length;
      for (const t of outils) {
        const b = mk('button', 'ath-o', barre);
        b.dataset.t = t.id;
        b.dataset.o = t.id;
        mk('i', 'ath-ch', b);
        const c = mk('canvas', '', b);
        c.width = c.height = 48;
        if (typeof t.icone === 'function') t.icone(c.getContext('2d'), 48, 48);
        mk('small', '', b).textContent = t.nom;
        b.addEventListener('pointerdown', e => {
          e.preventDefault();
          if (!actif()) return;
          if (t.verrou) {
            if (t.msg) A.toast(t.msg);
            if (sur.verrou) sur.verrou(t.id);
            return;
          }
          if (outilId === t.id) {
            if (sur.outilMeme) sur.outilMeme(t.id);
            A.rendre(armeId); // toucher l'outil déjà en main remet l'arme
            return;
          }
          A.prendre(t.id);
        });
      }
      majOutils();
    }
    function majOutils() {
      for (const b of barre.children) {
        const t = outils.find(x => x.id === b.dataset.o);
        b.classList.toggle('sel', A.main === 'outil' && outilId === b.dataset.o);
        b.classList.toggle('lock', !!(t && t.verrou));
        if (t) {
          // charge (0 à 1) : la part qui reste à recharger, un voile qui descend ; reste : un petit texte (« 12 s ») à la place du nom
          const nom = t.reste || t.nom,
            h = Math.max(0, Math.min(1, t.charge || 0)) * 100 + '%';
          if (b.lastChild.textContent !== nom) b.lastChild.textContent = nom;
          if (b.firstChild.style.height !== h) b.firstChild.style.height = h;
        }
      }
    }
    // Le jeu donne la liste : [{ id, nom, icone(g, l, h) facultatif, verrou, msg, charge, reste }]. Le module ne la redessine que si elle a changé.
    // charge (facultatif, 0 à 1) : la part qui reste à recharger (voile qui descend sur la case) ; reste (facultatif) : un petit texte à la place du nom (« 12 s »). Rappeler la liste à chaque image.
    A.outils = liste => {
      const k = JSON.stringify((liste || []).map(t => [t.id, t.nom, !!t.verrou]));
      outils = liste || [];
      if (A._ok !== k) {
        A._ok = k;
        dessineOutils();
      } else majOutils();
    };
    // L'outil en main (id) ou null : l'arme en main. Le jeu l'appelle pour aligner l'écran sur son état.
    A.enMain = id => {
      const ancien = A.main;
      outilId = id || null;
      A.main = id ? 'outil' : 'arme';
      if (A.main === 'outil' || ancien !== A.main) viseeSet(false);
      majTir();
      majOutils();
      dessineArmes();
    };
    A.prendre = id => {
      // le joueur choisit un outil
      if (A.main === 'outil' && outilId === id) return;
      A.enMain(id);
      if (sur.outil) sur.outil(id);
    };
    A.rendre = id => {
      // le joueur remet l'arme (id : l'arme à prendre ; sinon celle d'avant)
      A.enMain(null);
      if (sur.outil) sur.outil(null);
      if (id && sur.arme && id !== armeId) sur.arme(id);
    };

    // ---------- le sélecteur d'armes ----------
    function remplit(c, a) {
      c.classList.toggle('vide', !a);
      c.style.setProperty('--c', (a && a.couleur) || '');
      c.innerHTML = a
        ? `<b>${esc(a.nom)}</b><small>${esc(a.reste || a.sous || '')}</small>` +
          (a.charge > 0 ? `<i class="ath-ch" style="height:${Math.min(100, a.charge * 100).toFixed(0)}%"></i>` : '')
        : '';
      c.dataset.w = a ? a.id : '';
      // V15.8 : un nom trop long pour la case (« Pistolet ») réduit sa police au lieu d'être coupé
      if (a)
        for (const e of c.children) {
          if (e.tagName === 'I') continue;
          e.style.fontSize = '';
          const w = c.clientWidth - 6,
            s = e.scrollWidth;
          if (w > 0 && s > w) e.style.fontSize = ((parseFloat(getComputedStyle(e).fontSize) * w) / s).toFixed(1) + 'px';
        }
    }
    const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
    function dessineArmes() {
      const n = armes.length,
        i = Math.max(
          0,
          armes.findIndex(a => a.id === armeId)
        );
      sel.hidden = !n;
      sel.classList.toggle('un', n < 2);
      sel.classList.toggle('outil', A.main === 'outil');
      if (!n) return;
      const at = k => armes[(((i + k) % n) + n) % n];
      remplit(cCu, armes[i]);
      remplit(cPh, n >= 3 ? at(-1) : null);
      remplit(cNx, n >= 2 ? at(1) : null);
    }
    // Le jeu donne les armes de la partie [{ id, nom, sous (ex. l'élément), couleur, relache (arme à lunette : le coup part au relâcher), charge (0 à 1, la part qui reste à recharger : voile), reste (petit texte à la place de `sous`) }] et celle en main.
    A.armes = (liste, id) => {
      // la charge est arrondie à 5 % près : le sélecteur ne se redessine pas à chaque image
      const k = JSON.stringify([
        (liste || []).map(a => ({ ...a, charge: Math.round((a.charge || 0) * 20) })),
        id,
        A.main
      ]);
      if (A._ak === k) return;
      A._ak = k;
      armes = liste || [];
      armeId = id;
      majTir();
      dessineArmes();
    };
    function pas(d) {
      const n = armes.length;
      if (n < 2) return;
      const i = armes.findIndex(a => a.id === armeId),
        w = armes[(((i + d) % n) + n) % n];
      choisir(w.id);
    }
    function choisir(id) {
      if (!actif()) return;
      const m = A.main;
      A.enMain(null);
      if (m === 'outil' && sur.outil) sur.outil(null);
      if (id !== armeId) {
        armeId = id;
        if (sur.arme) sur.arme(id);
      }
      majTir();
      dessineArmes();
    }
    let sg = null;
    sel.addEventListener('pointerdown', e => {
      e.preventDefault();
      try {
        sel.setPointerCapture(e.pointerId);
      } catch (_) {}
      sg = { id: e.pointerId, y: gx(e), acc: 0, moved: false, t: e.target.closest ? e.target.closest('.ath-a') : null };
    });
    sel.addEventListener('pointermove', e => {
      if (!sg || sg.id !== e.pointerId) return;
      const y = gx(e);
      sg.acc += y - sg.y;
      sg.y = y;
      if (Math.abs(sg.acc) > 6) sg.moved = true;
      if (Math.abs(sg.acc) >= SEUIL) {
        // glisser vers la droite : la précédente vient au centre
        pas(sg.acc > 0 ? -1 : 1);
        sg.acc = 0;
      }
    });
    const sFin = e => {
      if (!sg || sg.id !== e.pointerId) return;
      const g = sg;
      sg = null;
      if (g.moved || e.type === 'pointercancel') return;
      const t = g.t;
      if (!t || t.classList.contains('vide')) return;
      if (t === cCu) {
        if (A.main === 'outil') choisir(armeId); // l'arme est pâlie quand un outil est en main : la toucher la remet
      } else choisir(t.dataset.w);
    };
    sel.addEventListener('pointerup', sFin);
    sel.addEventListener('pointercancel', sFin);

    // ---------- pings et pseudos : une couche plein écran, sans doigt ----------
    const couche = mk('div', 'ath-couche', B),
      cPs = mk('div', '', couche),
      cMk = mk('div', '', couche);
    let roue = null; // { id, el, cx, cy, sel, ouvert, t }
    const envois = []; // mes pings récents (anti-spam)
    // la taille de l'écran du jeu (son repère : celui de sx, sy), pour projeter les points du monde
    A.taille = () => ({ w: couche.offsetWidth, h: couche.offsetHeight });
    // ---------- (touche, V17.1) le retour quand on touche un ennemi, le même dans tous les jeux (commande « touche » de Frédéric : « partout pareil ») ----------
    // A.touche({ tue, tete, crit, fort }) : à chaque touche, le X blanc autour du viseur (≈ 0,15 s) et le clic ; tue : le X rouge, plus grand, et le son sec.
    // Le son suit o.son (une fonction : vrai = son allumé, comme pour FIN) ; sans o.son, aucun son. A.son(f) le change en route.
    // A.degats(sx, sy, n, { cle, sorte: 'normal' | 'fort' | 'tete', crit }) : le chiffre au-dessus de l'ennemi, en (sx, sy) dans le repère de l'écran du jeu
    // (celui des pings, A.taille()) ; il monte un peu et s'efface (≈ 0,6 s). Les coups sur la même cle à moins de 0,25 s l'un de l'autre (plombs, rafale)
    // s'ajoutent dans le même chiffre ; la couleur la plus forte l'emporte (tête > élément fort > normal), « ! » et plus gros s'il y a un critique au hasard.
    let sonDe = typeof o.son === 'function' ? o.son : null,
      tacT = 0;
    A.son = f => (sonDe = typeof f === 'function' ? f : null);
    const tAnim = (el, kf, ms) => (el.animate ? el.animate(kf, { duration: ms, easing: 'ease-out' }) : null);
    A.touche = op => {
      const p = op || {},
        tue = !!p.tue;
      touche.classList.toggle('tue', tue);
      if (touche._a) touche._a.cancel();
      touche._a = tAnim(
        touche,
        [
          { opacity: 1, transform: 'scale(' + (tue ? 1.3 : 1.2) + ')' },
          { opacity: 1, transform: 'scale(1)', offset: 0.45 },
          { opacity: 0, transform: 'scale(1)' }
        ],
        tue ? 260 : 150
      );
      const now = performance.now();
      if (sonDe && sonDe() && (tue || now - tacT > 45)) {
        tacT = now;
        tac(tue);
      }
    };
    const cDg = mk('div', '', couche),
      DG_COUL = { normal: '#ffffff', fort: '#ffe14a', tete: '#ff9a2e' },
      DG_RANG = { normal: 0, fort: 1, tete: 2 },
      DG_CUMUL = 250,
      DG_MAX = 28,
      dgs = [], // les chiffres en vie : { el, cle, n, sorte, crit, t, a }
      dgLibres = []; // éléments à reprendre (pas de nouvel élément à chaque coup)
    function dgFin(d) {
      const i = dgs.indexOf(d);
      if (i >= 0) dgs.splice(i, 1);
      if (d.a) d.a.cancel();
      d.el.style.opacity = '0';
      dgLibres.push(d.el);
    }
    A.degats = (sx, sy, n, op) => {
      const p = op || {};
      if (!(n > 0) || !isFinite(sx) || !isFinite(sy)) return;
      const now = performance.now(),
        sorte = DG_COUL[p.sorte] ? p.sorte : 'normal';
      let d = p.cle != null ? dgs.find(q => q.cle === p.cle && now - q.t < DG_CUMUL) : null;
      if (d) {
        d.n += n;
        if (DG_RANG[sorte] > DG_RANG[d.sorte]) d.sorte = sorte;
        d.crit = d.crit || !!p.crit;
      } else {
        if (dgs.length >= DG_MAX) dgFin(dgs[0]);
        d = { el: dgLibres.pop() || mk('b', 'ath-dg', cDg), cle: p.cle, n, sorte, crit: !!p.crit };
        dgs.push(d);
      }
      d.t = now;
      const el = d.el;
      el.textContent = Math.max(1, Math.round(d.n)) + (d.crit ? '!' : '');
      el.className = 'ath-dg' + (d.crit ? ' crit' : '');
      el.style.color = DG_COUL[d.sorte];
      el.style.left = Math.round(sx) + 'px';
      el.style.top = Math.round(sy) + 'px';
      el.style.opacity = '1';
      if (d.a) d.a.cancel();
      const b = 'translate(-50%,-100%) ';
      d.a = tAnim(
        el,
        [
          { transform: b + 'translateY(0) scale(1.25)', opacity: 1 },
          { transform: b + 'translateY(-8px) scale(1)', opacity: 1, offset: 0.2 },
          { transform: b + 'translateY(-20px) scale(1)', opacity: 1, offset: 0.65 },
          { transform: b + 'translateY(-28px) scale(1)', opacity: 0 }
        ],
        600
      );
      const moi = d;
      if (d.a) d.a.onfinish = () => moi.t === now && dgFin(moi);
      else setTimeout(() => moi.t === now && dgFin(moi), 600);
    };
    // pour les tests : les chiffres en vie (texte, couleur, critique)
    A.degatsListe = () =>
      dgs.map(d => ({ cle: d.cle, n: Math.round(d.n), sorte: d.sorte, crit: d.crit, texte: d.el.textContent }));
    A.multi = oui => {
      bping.hidden = !oui;
      if (!oui) fermeRoue(false);
    };
    // choisir un ping : l'envoie au jeu (3 au plus par 4 s)
    function envoie(type) {
      const now = performance.now();
      while (envois.length && now - envois[0] > SPAM_MS) envois.shift();
      if (envois.length >= SPAM_N) {
        A.toast('Doucement avec les pings');
        return;
      }
      envois.push(now);
      if (sur.ping) sur.ping(type);
    }
    function fermeRoue(envoyer) {
      if (!roue) return;
      const r = roue;
      roue = null;
      clearTimeout(r.t);
      bping.classList.remove('on');
      if (r.el) r.el.remove();
      const t = r.ouvert ? r.sel : 'ici';
      if (envoyer && t) envoie(t);
    }
    const slotPos = i => {
      const a = ((-90 + i * 72) * Math.PI) / 180;
      return [Math.cos(a) * 66, Math.sin(a) * 66];
    };
    function ouvreRoue() {
      if (!roue || roue.ouvert) return;
      roue.ouvert = true;
      const W = couche.offsetWidth,
        H = couche.offsetHeight,
        R = 100,
        rc = bping.getBoundingClientRect(),
        c = { clientX: rc.left + rc.width / 2, clientY: rc.top + rc.height / 2 };
      // centrée sur le bouton, mais gardée dans l'écran
      roue.cx = Math.max(R, Math.min(W - R, gx(c) - 70));
      roue.cy = Math.max(R, Math.min(H - R, gy(c) + 40));
      const el = (roue.el = mk('div', 'ath-roue', couche));
      el.style.transform = 'translate(' + roue.cx + 'px,' + roue.cy + 'px)';
      ROUE.forEach((t, i) => {
        const [x, y] = slotPos(i),
          q = PINGS[t],
          s = mk('div', 'ath-rc', el);
        s.dataset.p = t;
        s.style.transform = 'translate(' + x + 'px,' + y + 'px)';
        s.style.setProperty('--c', q.couleur);
        mk('i', '', s).innerHTML = svgPing(t, 2.4);
        mk('small', '', s).textContent = q.nom;
      });
      el.classList.add('rien');
    }
    bping.addEventListener('pointerdown', e => {
      e.preventDefault();
      try {
        bping.setPointerCapture(e.pointerId);
      } catch (_) {}
      if (roue) return;
      bping.classList.add('on');
      roue = { id: e.pointerId, el: null, cx: 0, cy: 0, sel: null, ouvert: false, t: setTimeout(ouvreRoue, HOLD) };
    });
    bping.addEventListener('pointermove', e => {
      if (!roue || !roue.ouvert || e.pointerId !== roue.id) return;
      const dx = gx(e) - roue.cx,
        dy = gy(e) - roue.cy;
      let sel = null;
      if (Math.hypot(dx, dy) > 36) {
        const a = (Math.atan2(dy, dx) * 180) / Math.PI + 90,
          i = Math.round((((a % 360) + 360) % 360) / 72) % 5;
        sel = ROUE[i];
      }
      roue.sel = sel;
      roue.el.classList.toggle('rien', !sel);
      for (const s of roue.el.querySelectorAll('.ath-rc')) s.classList.toggle('sel', s.dataset.p === sel);
    });
    bping.addEventListener('pointerup', e => {
      if (roue && e.pointerId === roue.id) fermeRoue(true);
    });
    bping.addEventListener('pointercancel', e => {
      if (roue && e.pointerId === roue.id) fermeRoue(false);
    });
    // pings reçus ou envoyés : [{ id, auteur, nom, type, couleur, sx, sy, dist, derriere }] à chaque image ; le module garde ~6 s, prévient (alerte + son) et rabat au bord ce qui est hors champ
    const vusP = new Map(),
      recus = {};
    // les cases à ne pas recouvrir : le coin de commandes, le sélecteur d'armes, la barre d'outils, la mini-carte (avec Ping et DEV)
    const aEviter = () =>
      casesPleines([main, bSneak, bAb, bUlt, bExtra, bFree, bJump, sel, barre, sous, btns, mini, bping, bdev]);
    A.pings = liste => {
      const now = performance.now(),
        W = couche.offsetWidth,
        H = couche.offsetHeight,
        cases = aEviter(),
        garde = new Set();
      for (const p of liste || []) {
        if (!p || p.id === undefined || p.id === null) continue;
        const id = String(p.id),
          type = PINGS[p.type] ? p.type : 'ici',
          q = PINGS[type];
        garde.add(id);
        let r = vusP.get(id);
        if (!r) {
          r = { t0: now, ok: true, el: null, cle: '' };
          const a = String(p.auteur === undefined ? p.nom : p.auteur),
            h = (recus[a] = (recus[a] || []).filter(t => now - t < SPAM_MS));
          if (h.length >= SPAM_N) r.ok = false;
          else {
            h.push(now);
            A.alerte(String(p.nom || '?').slice(0, 24) + ' : ' + q.nom, {
              niveau: type === 'danger' ? 'rouge' : 'orange',
              duree: 4,
              cle: 'ping-' + a
            });
            bip(type);
          }
          vusP.set(id, r);
        }
        const age = now - r.t0;
        if (!r.ok || age > PING_MS) {
          if (r.el) {
            r.el.remove();
            r.el = null;
          }
          continue;
        }
        if (!r.el) {
          const e = (r.el = mk('div', 'ath-mk', cMk));
          e.style.setProperty('--c', q.couleur);
          mk('div', 'ic', e).innerHTML = svgPing(type, 2.4);
          mk('div', 'tx', e);
          mk('i', 'fl', e);
        }
        const e = r.el,
          pl = placer(+p.sx || 0, +p.sy || 0, !!p.derriere, W, H, 34, 34),
          tx = String(p.nom || '').slice(0, 24) + ' · ' + Math.round(+p.dist || 0) + ' m';
        // rabattu au bord : il se décale le long du bord pour ne pas recouvrir les commandes
        if (pl.bord) {
          const dd = evite(pl.x, pl.y + 8, 70, 30, W, H, cases);
          pl.x += dd[0];
          pl.y += dd[1];
        }
        const k = Math.round(pl.x) + ',' + Math.round(pl.y) + tx + pl.bord;
        if (r.cle !== k) {
          r.cle = k;
          e.style.transform = 'translate(' + pl.x.toFixed(1) + 'px,' + pl.y.toFixed(1) + 'px)';
          e.classList.toggle('bord', pl.bord);
          e.lastChild.hidden = !pl.bord;
          if (pl.bord) {
            const a = (pl.ang * Math.PI) / 180;
            e.lastChild.style.transform =
              'translate(' + Math.cos(a) * 30 + 'px,' + Math.sin(a) * 30 + 'px) rotate(' + (pl.ang + 90) + 'deg)';
          }
          e.children[1].textContent = tx;
        }
        e.style.opacity = age > PING_MS - 1000 ? Math.max(0, (PING_MS - age) / 1000).toFixed(2) : '1';
      }
      for (const [id, r] of vusP)
        if (!garde.has(id)) {
          if (r.el) r.el.remove();
          vusP.delete(id);
        }
    };
    // pseudos toujours affichés, à travers les murs et à toute distance : [{ id, nom, couleur, sx, sy, dist, derriere }] à chaque image (sx, sy : juste au-dessus de la tête)
    const vusN = new Map();
    A.pseudos = liste => {
      const W = couche.offsetWidth,
        H = couche.offsetHeight,
        cases = aEviter(),
        garde = new Set(),
        L = (liste || [])
          .filter(p => p && p.id !== undefined && p.id !== null)
          .sort((a, b) => (+a.dist || 0) - (+b.dist || 0)),
        poses = [];
      for (const p of L) {
        const id = String(p.id);
        garde.add(id);
        let r = vusN.get(id);
        if (!r) {
          const e = mk('div', 'ath-ps', cPs);
          mk('div', 'nm', e).innerHTML = '<b></b><small></small>';
          mk('i', 'fl', e);
          r = { el: e, cle: '' };
          vusN.set(id, r);
        }
        const e = r.el,
          pl = placer(+p.sx || 0, +p.sy || 0, !!p.derriere, W, H, 14, 14),
          ca = pl.bord ? Math.cos((pl.ang * Math.PI) / 180) : 0,
          sa = pl.bord ? Math.sin((pl.ang * Math.PI) / 180) : 0,
          // sur le bord, la flèche est collée à l'écran et le nom se tient en retrait, de son côté intérieur
          xb = pl.bord ? Math.max(52, Math.min(W - 52, pl.x - ca * 52)) : pl.x,
          yb = pl.bord ? Math.max(16, Math.min(H - 16, pl.y - sa * 18)) : pl.y;
        let x = xb,
          y = yb;
        // rabattu au bord : le nom (et sa flèche) se décale le long du bord pour ne pas recouvrir les commandes
        if (pl.bord) {
          const dd = evite(x, y, 52, 12, W, H, cases);
          x += dd[0];
          y += dd[1];
          pl.x += dd[0];
          pl.y += dd[1];
        }
        // les étiquettes plus loin qui en recouvrent une plus proche pâlissent
        let n = 0;
        for (const q of poses) if (Math.abs(q[0] - x) < 70 && Math.abs(q[1] - y) < 18) n++;
        poses.push([x, y]);
        const k = [Math.round(x), Math.round(y), pl.bord, n, p.nom, p.couleur, Math.round(+p.dist || 0)].join('|');
        if (r.cle === k) continue;
        r.cle = k;
        e.style.setProperty('--c', p.couleur || '#cfe');
        e.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px)';
        e.style.opacity = n === 0 ? '1' : n === 1 ? '0.55' : '0.3';
        e.classList.toggle('bord', pl.bord);
        const nm = e.firstChild;
        nm.firstChild.textContent = String(p.nom || '?').slice(0, 24);
        nm.lastChild.textContent = Math.round(+p.dist || 0) + ' m';
        e.lastChild.hidden = !pl.bord;
        if (pl.bord) {
          const fx = pl.x - x,
            fy = pl.y - y;
          e.lastChild.style.transform = 'translate(' + fx + 'px,' + fy + 'px) rotate(' + (pl.ang + 90) + 'deg)';
        }
      }
      for (const [id, r] of vusN)
        if (!garde.has(id)) {
          r.el.remove();
          vusN.delete(id);
        }
    };

    // ---------- ce que le jeu écrit dans les cases ----------
    const cle = {};
    const change = (nom, v) => {
      const k = typeof v === 'string' ? v : JSON.stringify(v);
      if (cle[nom] === k) return false;
      cle[nom] = k;
      return true;
    };
    // Bandeau : { objectif: 'texte', stats: [{ nom, valeur, couleur }] }
    A.bandeau = (objectif, stats) => {
      const l = (stats || []).filter(s => s && s.valeur !== undefined && s.valeur !== null);
      if (!change('band', [objectif || '', l])) return;
      band.innerHTML = '';
      band.hidden = !objectif && !l.length;
      if (objectif) mk('span', 'o', band).textContent = objectif;
      l.forEach((s, i) => {
        if (i || objectif) mk('span', 'd', band).textContent = '·';
        const e = mk('span', 's', band);
        // (pastilles) cle : le compteur que visent les gains qui volent ([data-k] dans #band) ; brille 'plus' | 'moins' : le compteur s'allume
        // (doré quand il monte, rouge quand il descend) ; delta : « +150 » / « −600 » à côté de la valeur, un court instant (le jeu le retire)
        if (s.cle) e.dataset.k = s.cle;
        if (s.brille) e.classList.add('brille', s.brille === 'moins' ? 'moins' : 'plus');
        if (s.nom) mk('small', '', e).textContent = s.nom;
        const b = mk('b', '', e);
        b.textContent = String(s.valeur);
        if (s.couleur) b.style.color = s.couleur;
        if (s.delta) mk('i', 'dl', e).textContent = s.delta;
      });
    };
    // V16.6 : l'encart, à droite de la mini-carte : un titre puis des lignes « nom … valeur » (le lobby y met les stats de l'île, les mêmes pour tous).
    // ath.encart('Île de Fred', [{ nom: 'Évolution', valeur: '6 / 6' }, { nom: 'Caisse', valeur: '1 250', couleur: '#ffcf5a' }]) ; ath.encart(null) le cache.
    A.encart = (titre, stats) => {
      const l = (stats || []).filter(s => s && s.valeur !== undefined && s.valeur !== null);
      if (!change('encart', [titre || '', l])) return;
      encart.innerHTML = '';
      const vide = !titre && !l.length;
      if (encart.hidden !== vide) {
        encart.hidden = vide;
        A._hd = '';
      }
      if (titre) mk('div', 't', encart).textContent = titre;
      for (const s of l) {
        const e = mk('div', 's', encart);
        mk('small', '', e).textContent = s.nom || '';
        const b = mk('b', '', e);
        b.textContent = String(s.valeur);
        if (s.couleur) b.style.color = s.couleur;
      }
      mesureHd();
    };
    // Annonces sous le bandeau, une seule forme pour alerte et toast (annonce commune, V17.0 (pastilles)) : une pilule sombre, la marque ATH.marque(sorte) à gauche s'il y en a une,
    // le bord de la couleur de la marque, sinon de la couleur du jeu (option `couleur` de creer), ou rouge / orange selon `niveau`. 3 au plus, la même clé remplace, toucher ferme.
    const annonce = (texte, p, k) => {
      texte = String(texte == null ? '' : texte);
      k = k || texte;
      const M = MARQUES[p.marque];
      let e = [...alertes.children].find(x => x._k === k && !x.classList.contains('sort'));
      if (!e) {
        e = mk('div', '', alertes);
        e._k = k;
        // toucher la pilule la ferme (ni caméra ni tir derrière)
        e.addEventListener('pointerdown', ev => {
          ev.stopPropagation();
          ev.preventDefault();
          ferme(e);
        });
        const vivantes = [...alertes.children].filter(x => !x.classList.contains('sort'));
        while (vivantes.length > 3) vivantes.shift().remove();
      }
      const EF = p.effet && typeof p.effet === 'object' ? p.effet : null; // (effets) { ic, couleur } : l'icône ronde de l'effet à gauche, le bord de la couleur de sa rareté
      e.className = (M || EF ? 'mq ' : '') + (p.niveau === 'orange' ? 'orange' : p.niveau === 'rouge' ? 'rouge' : '');
      e.style.setProperty('--ab', EF ? couleurSure(EF.couleur) : M ? M.bord : !p.niveau && o.couleur ? o.couleur : ''); // vide : le CSS (gris, rouge ou orange)
      // (absence, « Y aller ») p.action = { nom, f } : un petit bouton à droite dans la pilule ; le toucher lance f (et ferme la pilule, sauf si f rend false), le reste de la pilule ferme comme avant.
      // Même clé, même marque, même nom d'action : seul le texte change (le bouton reste en place : une distance qui baisse ne fait pas sauter un toucher).
      const ac = p.action && typeof p.action.f === 'function' ? p.action : null,
        sig = (p.marque || '') + '|' + (ac ? ac.nom : '') + '|' + (EF ? EF.ic + EF.couleur : '');
      e._ac = ac;
      if (e._sig !== sig || !e.lastChild) {
        e._sig = sig;
        e.innerHTML =
          (M ? marque(p.marque, { petit: true }) : '') + (EF ? '<i class="ath-ef"></i>' : '') + '<span></span>';
        if (EF) e.querySelector('.ath-ef').textContent = String(EF.ic || '?').slice(0, 2);
        if (ac) {
          const bt = mk('button', 'ath-act', e);
          bt.type = 'button';
          if (ac.nom === '✕') bt.className += ' x'; // une simple croix (maquette portail-ya2), pas un bouton doré
          bt.textContent = ac.nom;
          // pointerdown : un seul geste, ni caméra ni tir derrière, et la pilule ne se ferme pas par le toucher du bouton
          bt.addEventListener('pointerdown', ev => {
            ev.stopPropagation();
            ev.preventDefault();
            const f = e._ac && e._ac.f;
            if (f && f() !== false) ferme(e);
          });
        }
      }
      e.querySelector('span:not(.mk-p)').textContent = texte;
      clearTimeout(e._t);
      e._fin = Date.now() + (p.duree || 4) * 1000;
      e._t = setTimeout(() => ferme(e), (p.duree || 4) * 1000);
      return e;
    };
    const ferme = e => {
      clearTimeout(e._t);
      if (e.classList.contains('sort')) return;
      e.classList.add('sort');
      setTimeout(() => e.remove(), 300);
    };
    // Alertes sous le bandeau : texte court, niveau 'rouge' ou 'orange', durée en secondes, marque 'rec' | 'up' | 'new' ; la même clé remplace l'alerte au lieu de s'empiler (3 au plus)
    A.alerte = (texte, opt) => {
      const p = opt || {};
      annonce(texte, p, p.cle);
    };
    // (absence, « Y aller ») ath.annonceVive(cle) : une annonce de cette clé est-elle encore à l'écran ? ; ath.annonceFerme(cle) : la ferme (le lobby met à jour « En route vers… » seulement tant qu'elle y est)
    const vive = k => [...alertes.children].find(x => x._k === k && !x.classList.contains('sort'));
    A.annonceVive = k => !!vive(k);
    A.annonceFerme = k => {
      const e = vive(k);
      if (e) ferme(e);
    };
    // ath.prolonge(secondes) : la dernière annonce reste au moins ce temps à partir de maintenant (le lobby garde certains messages plus longtemps : toastT)
    A.prolonge = sec => {
      const e = [...alertes.children].reverse().find(x => !x.classList.contains('sort'));
      if (!e || e._fin >= Date.now() + sec * 1000) return;
      e._fin = Date.now() + sec * 1000;
      clearTimeout(e._t);
      e._t = setTimeout(() => ferme(e), sec * 1000);
    };
    // Toast : la même pilule (sans niveau) ; le texte passe aussi dans #toast (invisible, aria-live) ; le même texte (ou la même clé) remplace
    A.toast = (t, opt) => {
      const p = opt || {};
      toastE.textContent = t;
      annonce(t, { marque: p.marque, duree: p.duree, action: p.action, effet: p.effet }, p.cle);
    };
    A.gros = t => {
      gros.hidden = !t;
      if (change('gros', t || '')) gros.textContent = t || '';
    };
    // Étiquette d'action sous le viseur : une ligne sans cadre, orange si refusé
    A.etiquette = (texte, refus) => {
      if (change('etiq', [texte || '', !!refus])) {
        etiq.textContent = texte || '';
        etiq.classList.toggle('warn', !!refus);
      }
    };
    // Sous-menu de l'outil en main : [{ id, nom, valeur, actif }] et sa fonction de choix (null : vide)
    A.sousMenu = (liste, choix) => {
      const l = liste || [];
      if (
        change(
          'sous',
          l.map(x => [x.id, x.nom, !!x.actif, x.style || ''])
        ) ||
        A._sc !== choix
      ) {
        A._sc = choix;
        sous.innerHTML = '';
        for (const x of l) {
          const b = mk('button', 'ath-chip' + (x.actif ? ' sel' : ''), sous);
          b.dataset.k = x.id;
          if (x.style) b.style.cssText = x.style;
          b.appendChild(document.createTextNode(x.nom));
          if (x.valeur !== undefined) {
            b.appendChild(document.createTextNode(' · '));
            mk('b', '', b);
          }
          b.addEventListener('pointerdown', e => {
            e.preventDefault();
            if (choix) choix(x.id);
          });
        }
      }
      for (const b of sous.children) {
        const x = l.find(y => String(y.id) === b.dataset.k);
        if (x && x.valeur !== undefined && b.lastChild.textContent !== String(x.valeur))
          b.lastChild.textContent = String(x.valeur);
      }
    };
    // Boutons du jeu sous la barre d'outils : [{ id (id de la page), nom, valeur, visible, actif, sur }]
    A.boutons = liste => {
      for (const x of liste) {
        let b = document.getElementById(x.id);
        if (!b) {
          b = mk('button', 'ath-btn ath-p', btns, x.id);
          b.innerHTML = '<span></span> <b></b>';
          b.addEventListener('pointerdown', e => {
            e.preventDefault();
            if (b._sur) b._sur();
          });
        }
        b._sur = x.sur;
        const v = x.visible !== false;
        if (b.hidden === v) b.hidden = !v;
        if (b.firstChild.textContent !== x.nom) b.firstChild.textContent = x.nom;
        const val = x.valeur === undefined ? '' : String(x.valeur);
        if (b.lastChild.textContent !== val) b.lastChild.textContent = val;
        b.lastChild.hidden = val === '';
        b.classList.toggle('on', !!x.actif);
      }
    };
    // Alliés du multi sous la mini-carte : [{ id, nom, hp, max, couleur, image }] (vide : caché)
    A.allies = liste => {
      const l = (liste || []).map(a => [
        a.id,
        a.nom,
        Math.round(a.hp),
        Math.round(a.max),
        a.couleur || '',
        a.image || ''
      ]);
      if (!change('allies', l)) return;
      al.innerHTML = '';
      for (const a of liste || []) {
        const e = mk('div', 'ath-al' + (a.hp < a.max * 0.35 ? ' low' : ''), al),
          p = mk('i', '', e);
        p.style.setProperty('--c', a.couleur || '#cfe');
        if (a.image) p.style.backgroundImage = `url("${String(a.image).replace(/"/g, '')}")`;
        else
          p.textContent = String(a.nom || '?')
            .slice(0, 1)
            .toUpperCase();
        mk('span', '', e).textContent = String(a.nom || '').slice(0, 10);
        const bar = mk('em', '', e),
          u = mk('u', '', bar);
        u.style.width = Math.max(0, Math.min(100, (100 * a.hp) / (a.max || 1))).toFixed(0) + '%';
      }
    };
    A.dev = (visible, sur2) => {
      bdev.hidden = !visible;
      if (sur2) sur.dev = sur2;
    };
    // ---------- (effets, commun/effets.js) le choix d'un effet et le build ----------
    // ath.effetChoix(c) : c = null cache ; sinon { titre, sous, file ('1 / 3'), reste, total (secondes), cartes: [{ ic, nom, d, rar, couleur, pied, neuf }], choisir(i) }.
    // Trois cartes sous le bandeau, SANS pause : le jeu continue, rien au milieu de l'écran (le viseur reste libre). Toucher une carte appelle choisir(i) (ni caméra ni tir derrière).
    choixE.hidden = true;
    let choixSig = '';
    A.effetChoix = c => {
      if (!c || !Array.isArray(c.cartes) || !c.cartes.length) {
        choixE.hidden = true;
        choixE.innerHTML = '';
        choixSig = '';
        return;
      }
      const sig = JSON.stringify([c.titre, c.sous, c.file, c.cartes.map(x => [x.k || x.nom, x.pied])]);
      choixE._choisir = typeof c.choisir === 'function' ? c.choisir : null;
      if (sig !== choixSig) {
        choixSig = sig;
        choixE.innerHTML = '';
        const ct = mk('div', 'ct', choixE);
        mk('span', 'ai', ct).textContent = '✦';
        const tx = mk('span', '', ct);
        mk('b', '', tx).textContent = String(c.titre || 'Choisis un effet');
        if (c.sous) mk('small', '', tx).textContent = ' · ' + c.sous;
        if (c.file) mk('span', 'fi', ct).textContent = c.file;
        mk('i', '', mk('span', 'ch', ct));
        mk('b', 'sec', ct);
        const cs = mk('div', 'cs', choixE);
        c.cartes.forEach((x, i) => {
          const b = mk('button', 'ca', cs);
          b.type = 'button';
          b.style.setProperty('--r', couleurSure(x.couleur));
          mk('span', 'rar', b).textContent = String(x.rar || '');
          mk('span', 'ic', b).textContent = String(x.ic || '?').slice(0, 2);
          mk('b', '', b).textContent = String(x.nom || '');
          mk('small', '', b).textContent = String(x.d || '');
          const pi = mk('em', x.neuf ? 'neuf' : '', b);
          pi.textContent = String(x.pied || '');
          b.dataset.i = i;
          b.addEventListener('pointerdown', ev => {
            ev.preventDefault();
            ev.stopPropagation();
            if (choixE._choisir) choixE._choisir(i);
          });
        });
      }
      choixE.hidden = false;
      A.effetChrono(c.reste, c.total);
    };
    // le chrono du choix ouvert : la barre et les secondes qui restent
    A.effetChrono = (reste, total) => {
      const i = choixE.querySelector('.ch i'),
        b = choixE.querySelector('.sec');
      if (!i || !b) return;
      const f = Math.max(0, Math.min(1, (+reste || 0) / (+total || 8)));
      i.style.transform = 'scaleX(' + f.toFixed(3) + ')';
      const t = Math.max(0, Math.ceil(+reste || 0)) + ' s';
      if (b.textContent !== t) b.textContent = t;
    };
    // ath.build(liste, neuf) : la rangée du build au-dessus de la vie : [{ k, ic, couleur, n }] dans l'ordre d'importance ; les 10 premiers (moins si la place manque, en 667 × 375), puis « +N » ; neuf = la clé qui brille un instant
    // la place qu'il y a au-dessus de la vie : entre le bord droit du joystick et le premier bouton visible du coin (bouton libre, Sneak…), centrée sur l'écran
    const gaucheDe = e => {
      let x = 0;
      for (let n = e; n && n !== IN && n !== B; n = n.offsetParent) x += n.offsetLeft;
      return Math.round(x);
    };
    function buildPlace() {
      const W = IN.offsetWidth || 844,
        jd = joyE.offsetWidth ? gaucheDe(joyE) + joyE.offsetWidth + 8 : 130;
      let cd = W;
      for (const b of [bFree, bSneak, bAb, bExtra, main])
        if (b && b.offsetWidth && !b.hidden && getComputedStyle(b).display !== 'none')
          cd = Math.min(cd, gaucheDe(b) - 8);
      const pas = document.documentElement.classList.contains('sm') ? 24 : 28;
      return { W, jd, cd, pas, max: Math.max(3, Math.min(11, Math.floor((cd - jd + 4) / pas))) };
    }
    let buildL = [],
      buildN = '';
    addEventListener('resize', () => {
      A.build(buildL, buildN);
    });
    A.build = (liste, neuf) => {
      const L = Array.isArray(liste) ? liste : [];
      buildL = L;
      buildN = neuf || '';
      const P = buildPlace(),
        max = P.max,
        vus = L.length > max ? max - 1 : L.length,
        // centrée sur l'écran (au-dessus de la vie) si elle tient, sinon décalée juste ce qu'il faut pour rester entre le joystick et le coin
        w = Math.min(L.length, max) * P.pas,
        x = Math.round(Math.max(P.jd, Math.min(P.cd - w, P.W / 2 - w / 2)));
      if (!change('build', JSON.stringify([L.map(x => [x.k, x.n, x.couleur]), neuf || '', max, x]))) return;
      buildE.style.left = x + 'px';
      buildE.innerHTML = '';
      buildE.hidden = !L.length;
      L.slice(0, Math.min(10, vus)).forEach(x => {
        const s = mk('span', x.k && x.k === neuf ? 'neuf' : '', buildE);
        s.style.setProperty('--r', couleurSure(x.couleur));
        s.textContent = String(x.ic || '?').slice(0, 2);
        if (x.n > 1) mk('sup', '', s).textContent = '×' + Math.min(99, x.n);
      });
      const montres = Math.min(10, vus);
      if (L.length > montres) mk('span', 'plus', buildE).textContent = '+' + (L.length - montres);
    };
    A.vie = (hp, max) => {
      const f = Math.max(0, Math.min(1, hp / (max || 1)));
      if (change('vie', Math.round(f * 100))) {
        vieF.style.width = (f * 100).toFixed(0) + '%';
        vie.classList.toggle('low', f < 0.35);
      }
    };
    // Un bouton du coin : nom 'tir' | 'saut' | 'libre' | 'sneak' | 'comp' | 'ult' | 'extra' ; propriétés { texte, sous, visible, go, poor, idle, cd, rdy, on }
    const PADS = { tir: bFire, saut: bJump, libre: bFree, sneak: bSneak, comp: bAb, ult: bUlt, extra: bExtra };
    A.pad = (nom, p) => {
      const b = PADS[nom];
      if (!b) return;
      const k = 'pad' + nom;
      if (!change(k, p)) return;
      if (p.texte !== undefined) {
        if (nom === 'tir') {
          texteJeu = p.texte; // l'étiquette de l'arme (Viser, Frapper) est celle du module ; le texte du jeu ne sert qu'avec un outil
          majTir();
        } else {
          const t = b.querySelector('b');
          if (t) t.textContent = p.texte;
        }
      }
      if (p.sous !== undefined) {
        const s = b.querySelector('small');
        if (s) s.textContent = p.sous;
      }
      for (const c of ['go', 'poor', 'idle', 'cd', 'rdy']) if (c in p) b.classList.toggle(c, !!p[c]);
      if ('on' in p && nom !== 'tir') b.classList.toggle('on', !!p.on);
      if ('visible' in p) b.classList.toggle('vh', !p.visible);
    };
    A.accroupiOn = v => bSneak.classList.toggle('on', !!v);
    A.joyEtat = sprint => joyE.classList.toggle('sprint', !!sprint);
    // L'arme à lunette a tiré : la visée se referme
    A.finVisee = () => {
      viseeT = 0;
      viseeSet(false);
    };
    A.viser = v => {
      if (!v) {
        viseeT = 0;
        if (fireP) fireP.on = false;
      }
      viseeSet(v);
    };
    // mode 'ciel' (ou tout autre mode sans commandes : joystick, coin, armes, outils cachés) ; cacher('outils' | 'armes', oui)
    A.mode = m => B.classList.toggle('ciel', m === 'ciel');
    A.cacher = (zone, oui) => B.classList.toggle('cache-' + zone, !!oui);
    // le jeu s'arrête ou change d'écran : plus aucun doigt posé
    A.raz = () => {
      A.joy.id = null;
      A.joy.f = A.joy.r = A.joy.full = 0;
      knob.style.transform = '';
      joyE.classList.remove('on');
      for (const k in looks) delete looks[k];
      fireP = null;
      A.tir = false;
      bFire.classList.remove('on');
      sg = null;
      A.viser(false);
      fermeRoue(false);
    };
    // à appeler à chaque image : referme la lunette qui n'a pas servi
    A.tic = () => {
      if (viseeT && performance.now() - viseeT > 900) A.finVisee();
    };
    return A;
  }
  // ---------- le faux coéquipier du DEV (V15.3) : de quoi tester pseudos, cartes et pings sans second joueur ----------
  // ATH.fauxCoeq(graine) rend { nom, pas(dt, mx, mz), ping(dt) } ; il ne touche à rien d'autre et n'utilise pas le hasard du jeu (générateur à lui).
  //   pas(dt, mx, mz) : mx, mz = ma place (mètres, plan du sol) ; rend { x, z, dx, dz } : sa place et sa direction (vecteur unitaire).
  //   Il tourne autour de moi à 10 à 40 m, et s'éloigne parfois vers 80 m. ping(dt) : tous les ~8 s { t, x, z, aide } (t : type à tour de rôle, (x, z) :
  //   le point, « aide » = sa place ; sinon 20 m devant lui), sinon null.
  function fauxCoeq(graine) {
    let s = (graine || 7) >>> 0 || 7;
    const rnd = () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296,
      ORDRE = ['danger', 'aide', 'attaque', 'ici', 'repli', 'arrive'];
    const f = { nom: 'Léa (faux)', x: 0, z: 0, dx: 0, dz: -1, r: 20, a: 0, tR: 0, tP: 3, n: 0, init: false };
    f.pas = (dt, mx, mz) => {
      if (!f.init) {
        f.init = true;
        f.a = rnd() * 6.283;
        f.x = mx + Math.cos(f.a) * 15;
        f.z = mz + Math.sin(f.a) * 15;
      }
      f.tR -= dt;
      if (f.tR <= 0) {
        f.r = rnd() < 0.25 ? 70 + rnd() * 12 : 10 + rnd() * 30;
        f.tR = f.r > 60 ? 16 : 6 + rnd() * 6; // une sortie vers 80 m dure assez pour y arriver
        f.a += (rnd() - 0.5) * 3;
      }
      const cx = mx + Math.cos(f.a) * f.r,
        cz = mz + Math.sin(f.a) * f.r,
        vx = cx - f.x,
        vz = cz - f.z,
        d = Math.hypot(vx, vz);
      if (d > 0.3) {
        const k = Math.min(d, 5 * Math.min(dt, 0.1)) / d;
        f.x += vx * k;
        f.z += vz * k;
        f.dx = vx / d;
        f.dz = vz / d;
      }
      return { x: f.x, z: f.z, dx: f.dx, dz: f.dz };
    };
    f.ping = dt => {
      f.tP -= dt;
      if (f.tP > 0) return null;
      f.tP = 8;
      const t = ORDRE[f.n++ % ORDRE.length],
        aide = t === 'aide';
      return { t, aide, x: aide ? f.x : f.x + f.dx * 20, z: aide ? f.z : f.z + f.dz * 20 };
    };
    return f;
  }
  return { creer, fit, dessineJoueurs, PINGS, fauxCoeq, MARQUES, marque, dessineMarque };
})();
