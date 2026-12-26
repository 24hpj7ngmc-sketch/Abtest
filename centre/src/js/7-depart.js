// Le départ, et la boucle qui dessine tout.
function majDirect() {
  if (!CH.on) return;
  if (CC.on) majMur(listeChantiers());
  else majChantier();
}
function boucle(now) {
  requestAnimationFrame(boucle);
  // une page ouverte par-dessus : le centre se repose, toute la puissance est pour elle
  if (document.visibilityState !== 'visible' || OUV.el) return;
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
// l'appli passe seule à la nouvelle version (jamais sous un doigt, ni pendant qu'elle parle) ; une seule fois par version
const VERSION = '@VERSION@';
async function passerALaNouvelle() {
  if (document.visibilityState !== 'visible' || OUV.el || CC.prise || SPH.voix || DEM.s) return;
  try {
    const v = (await (await fetch('version.json?t=' + Date.now(), { cache: 'no-store' })).json()).v;
    if (!v || v === VERSION || sessionStorage.getItem('centre.version') === v) return;
    sessionStorage.setItem('centre.version', v);
    // la page neuve remplace celle que le téléphone garde
    await fetch(location.pathname, { cache: 'reload' });
    location.reload();
  } catch (_) {}
}
setInterval(passerALaNouvelle, 45000);
document.addEventListener('visibilitychange', passerALaNouvelle);
