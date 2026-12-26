// Le départ, et la boucle qui dessine tout.
function majDirect() {
  if (!CH.on) return;
  if (CC.on) majMur(listeChantiers());
  else majChantier();
}
function boucle(now) {
  requestAnimationFrame(boucle);
  if (document.visibilityState !== 'visible') return;
  if (CC.on) boucleSphere(now);
  if (!CH.on) return;
  vivreChantiers(now);
  vivreDemandes(now);
  if (!renderer) return;
  if (CC.on) boucleCentre(now);
  else boucleChantier(now);
}
sceneDirect();
construireDirect();
construireChantier();
CC.on = true;
DI.on = true;
verifierChantier();
setInterval(verifierChantier, 1000);
// « il y a 2 min » avance tout seul
setInterval(majDirect, 10000);
garderEcranDirect(true);
document.addEventListener('visibilitychange', () => document.visibilityState === 'visible' && garderEcranDirect(true));
requestAnimationFrame(boucle);
