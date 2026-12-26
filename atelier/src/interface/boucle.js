// [interface/boucle.js] La boucle de la page : resize, frame() (une image du lobby, ou la pause quand un mini-jeu est ouvert dans son cadre), démarrage.
// ---------- boucle ----------
// le rapport largeur / hauteur de l'écran, relu par la caméra du lobby (lobbyTick)
let aspect = 1;
function resize() {
  const w = canvas.clientWidth,
    h = canvas.clientHeight,
    pr = renderer.getPixelRatio();
  if (canvas.width !== Math.floor(w * pr) || canvas.height !== Math.floor(h * pr)) {
    renderer.setSize(w, h, false);
    aspect = w / h;
  }
}
let last = performance.now();
function frame(now) {
  requestAnimationFrame(frame);
  if (CADENCE.trop(now)) return; // 60 images par seconde au plus (commun/cadence.js)
  // un jeu est ouvert dans son cadre (lobby/jeux.js : jeuOuvert) : le lobby est en pause (ni boucle, ni rendu, ni sons), le facteur du multi continue
  const jo = jeuOuvert();
  if (jo) {
    const c = jeuC(jo),
      pv = c.pause || '__jeuPause';
    last = now;
    window[pv] = (window[pv] || 0) + 1;
    if (c.net) c.net(now);
    else jeuNet(jo, now);
    return;
  }
  const dt = Math.max(0, Math.min(0.05, (now - last) / 1000));
  last = now;
  resize();
  if (LB.on) {
    LOBC.on = true; // (ménage du 09/12) les obstacles de l'île, faits une fois par image (lobCercles, lobby/boucle.js)
    try {
      lobbyTick(dt, now);
    } finally {
      LOBC.on = false;
      LOBC.tous = LOBC.sans = null;
    }
  }
  netTick(dt);
}
lobbyEnter();
requestAnimationFrame(frame);
