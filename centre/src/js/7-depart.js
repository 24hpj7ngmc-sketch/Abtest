// Le départ, et la boucle qui dessine tout.
function majDirect() {
  if (!CH.on) return;
  if (CC.on) majMur(listePack());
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
// ce qu'on savait la dernière fois, en attendant la base (jamais un écran vide)
try {
  if (sourceChantier()) rangerMemoire(JSON.parse(localStorage.getItem('centre.memoire')));
} catch (_) {}
document.addEventListener('visibilitychange', () => document.visibilityState === 'visible' && garderEcranDirect(true));
requestAnimationFrame(boucle);
// l'appli passe seule à la nouvelle version (jamais sous un doigt) ; une seule fois par version
const VERSION = '@VERSION@';
async function passerALaNouvelle() {
  if (document.visibilityState !== 'visible' || CC.prise || DEM.s || MEM.el) return;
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
