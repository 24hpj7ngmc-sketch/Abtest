// [interface/commandes.js] L'écran de jeu du lobby : le module commun ATH (atelier/ath/ath.js) tient le joystick, la caméra au doigt, le coin de commandes, la barre d'outils, le sélecteur d'armes ; ici, ce que le lobby en fait.
// ---------- l'écran de jeu commun (ATH) : le lobby n'écrit que ses cases ----------
// Coin de commandes : Tir (= Action : l'outil en main, ou « Montrer » avec l'arme), Saut, Sneak et le bouton libre (Tourner, Ranger, Améliorer). Pas de Compétence ni d'Ultime au lobby.
// LA VISÉE : on appuie sur Tir et on glisse le doigt hors du coin ; avec l'arme en main la vue zoome (le grossissement de l'arme) et la caméra tourne plus fin. Une arme à lunette (le sniper) « tire »
// au relâcher : au lobby, le coup est l'inspection de l'arme.
// l'état des commandes : sneak (inp), joystick (joy, lu dans le module), Saut demandé ou tenu, Sneak tenu
const inp = { sneak: false };
let jumpQ = false,
  jumpHeld = false,
  sneakHeld = false,
  athRef = null; // athRef : le module, une fois créé (toast() peut être appelée avant)
const flying = () => !!(save.dev && dev.fly);
// le grossissement de la visée : celui de l'arme en main (1 hors visée)
const aimOn = () => !!ath.visee && LB.on && LB.tool === 'arme' && !lobOv(),
  aimZoom = () => (aimOn() ? WT[tWeap].zoom || 1.35 : 1);
// Action : l'outil en main du lobby (ouvrir, poser, monter, creuser, montrer l'arme)
function athTir(bas, info) {
  if (!LB.on) return;
  if (bas) {
    // une arme à lunette ne montre rien à l'appui : son coup part au relâcher
    if (LB.tool === 'arme' && WT[tWeap].scope) return;
    lGuard = performance.now() + 450;
    lobAct(1);
    if (LB.tool === 'pelle' && !lobOv()) LB.hold = true;
    return;
  }
  LB.hold = false;
  if (info && info.relache && LB.tool === 'arme' && !lobOv()) {
    armeShow();
    ath.finVisee();
  }
}
function athAccroupi(v) {
  sneakHeld = v;
  if (!v || flying()) return;
  inp.sneak = !inp.sneak;
  ath.accroupiOn(inp.sneak);
}
// le bouton libre (après ses deux appuis rapprochés) : l'action 2 ou 3 de l'outil en main
function athLibre() {
  if (!LB.on || lobOv()) return;
  lGuard = performance.now() + 450;
  lobAct(LB.fk || 2);
}
// la barre d'outils : Main, Marteau, Pelle ; « aucun outil » veut dire l'arme en main (LB.tool === 'arme')
function athOutil(id) {
  lobTool(id || 'arme');
}
// le sélecteur d'armes : choisir une arme la prend en main (même champ de sauvegarde que la salle d'armes)
function athArme(w) {
  if (!ARMES.includes(w) || !wOk(w)) return;
  setWeap(w);
  LB.sig = '';
}
const ath = ATH.creer($('stage'), {
  surface: canvas,
  actif: () => LB.on && !lobOv(),
  peutViser: () => LB.on && LB.tool === 'arme' && !lobOv(),
  sur: {
    camera: (dx, dy) => turn(dx, dy),
    tir: athTir,
    saut: v => {
      if (v) jumpQ = true;
      jumpHeld = v;
    },
    accroupi: athAccroupi,
    libre: athLibre,
    arme: athArme,
    ping: type => lobPing(type),
    outil: athOutil,
    outilMeme: () => {
      // retoucher la pelle efface le point A
      LB.a = null;
      LB.sig = '';
    },
    minicarte: e => {
      if (LB.on) lobMapOpen();
    },
    dev: () => {
      if (!LB.on || !save.dev || lobOv()) return;
      $('lDevP').hidden = !$('lDevP').hidden;
      if (!$('lDevP').hidden) ldevDraw();
    }
  }
});
athRef = ath;
$('stage').insertBefore(ath.racine, $('hud')); // sous les panneaux du lobby
ath.zones.panneaux.append($('gBub')); // la bulle du Guide, sous le bandeau
const joy = ath.joy;
// le lobby n'a ni Compétence, ni Ultime, ni barre de vie : ces cases restent cachées
ath.pad('comp', { visible: false });
ath.pad('ult', { visible: false });
ath.el.vie.hidden = true;
