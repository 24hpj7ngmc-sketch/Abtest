// [interface/tactile.js] Les commandes tactiles côté lobby : la caméra (sensibilité) et la rotation de l'écran. Joystick, regard et coin de commandes sont dans le modèle commun ATH.
// ---------- commandes tactiles ----------
// la caméra : plus fine en visée, à proportion du zoom
function turn(dx, dy) {
  if (LB.on && !lobOv()) lobTurn(dx, dy);
}
// en paysage forcé (téléphone tenu droit), la scène est tournée d'un quart de tour : ATH.fit pose les classes `rot` et `sm` sur <html>
let rot = false;
const stage = $('stage');
function fit() {
  rot = ATH.fit(stage);
}
addEventListener('resize', fit);
addEventListener('orientationchange', () => setTimeout(fit, 200));
fit();
canvas.addEventListener('contextmenu', e => e.preventDefault());
