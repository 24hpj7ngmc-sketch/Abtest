// [interface/tactile.js] Les commandes tactiles côté jeu : la caméra (sensibilité), la rotation de l'écran, et les doigts de la vue du ciel. Joystick, regard et coin de commandes sont dans le modèle commun ATH.
// ---------- commandes tactiles ----------
function turn(dx, dy) {
  if (!sim) return;
  const h = sim.hero,
    k = (0.0055 * save.cam) / Math.pow(aimZoom(), 0.8); // V3.12 : × le réglage « Caméra » (onglet Paramètres)
  h.yaw -= dx * k;
  h.pitch = Math.max(-1.3, Math.min(1.3, h.pitch - dy * k));
} // en visée la caméra tourne moins vite, à proportion du zoom
// en paysage forcé, le doigt est lu dans le repère de la scène tournée
let rot = false;
const stage = $('stage');
function fit() {
  rot = ATH.fit(stage);
}
addEventListener('resize', fit);
addEventListener('orientationchange', () => setTimeout(fit, 200));
fit();
const px = e => (rot ? e.clientY : e.clientX),
  py = e => (rot ? innerWidth - e.clientX : e.clientY);
// la vue du ciel : toucher, glisser, pincer (interface/ciel.js) ; en vue normale, c'est le module ATH qui lit les doigts posés sur la vue
canvas.addEventListener('pointerdown', e => {
  if (!running || !cielOn()) return;
  try {
    canvas.setPointerCapture(e.pointerId);
  } catch (_) {}
  cielDown(e, px(e), py(e));
});
canvas.addEventListener('pointermove', e => {
  if (ciel.pts[e.pointerId]) cielMove(e, px(e), py(e));
});
for (const ev of ['pointerup', 'pointercancel'])
  canvas.addEventListener(ev, e => {
    if (ciel.pts[e.pointerId]) cielUp(e, px(e), py(e));
  });
canvas.addEventListener('contextmenu', e => e.preventDefault());
