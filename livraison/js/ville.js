'use strict';
// La ville réaliste (dessin/hennebont/), dans un cadre sous les repères : on lui envoie la caméra, l'itinéraire et le scooter, elle répond à chaque image.
// Tant qu'elle n'est pas prête, ou si le téléphone peine, l'appli garde la carte simple (carte.js).
const Ville = (() => {
  let cadre = null, prete = false, H, numero = 0, attente = 0, envoyees = new Map(), lent = 0, retour = {};
  const dire = m => cadre.contentWindow.postMessage({ livraison: 1, ...m }, '*');

  // une page tuée par le téléphone n'efface pas cette marque : à l'ouverture suivante, carte simple pendant un jour
  const CLE = 'livraison.ville', noter = v => { try { v ? localStorage.setItem(CLE, v) : localStorage.removeItem(CLE); } catch (e) { /* rien */ } };
  const plantee = () => { try { return Date.now() - localStorage.getItem(CLE) < 864e5; } catch (e) { return false; } };
  const marquer = () => noter(cadre && !document.hidden ? Date.now() : 0);

  async function charger(suites) {
    retour = suites;
    if (plantee() && !Ville.forcee) return retour.lente('La ville a fait planter : carte simple');
    noter(Date.now());
    document.addEventListener('visibilitychange', marquer);
    addEventListener('pagehide', arret);
    const r = await fetch(document.documentElement.dataset.ville);
    if (!r.ok) throw new Error(r.status);
    const page = await r.text();
    cadre = document.createElement('iframe');
    cadre.id = 'ville';
    cadre.title = 'Hennebont en relief';
    cadre.setAttribute('sandbox', 'allow-scripts');
    cadre.tabIndex = -1;
    cadre.srcdoc = page.replace('<head>', '<head><script>window.LIVRAISON=1</' + 'script>');
    addEventListener('message', ecouter);
    document.body.prepend(cadre);
  }

  function ecouter(e) {
    if (!cadre || e.source !== cadre.contentWindow || !e.data || !e.data.ville) return;
    const m = e.data;
    if (m.pret) { H = m; prete = true; retour.prete(); }
    if (m.n) { attente = 0; const K = envoyees.get(m.n); for (const n of envoyees.keys()) if (n <= m.n) envoyees.delete(n); if (K) retour.image(K); }
    // moins de 12 images par seconde pendant 12 secondes de suite : trop lent pour guider
    if (m.cadence) { lent = m.cadence < 12 && !document.hidden ? lent + 1 : 0; Ville.cadence = m.cadence; if (lent > 2 && !Ville.forcee) { fermer(); retour.lente('Téléphone trop lent : carte simple'); } }
    if (m.perdue) { fermer(); noter(Date.now()); retour.lente('La ville a fait planter : carte simple'); }
  }

  const arret = () => noter(0);
  function fermer() {
    document.removeEventListener('visibilitychange', marquer);
    noter(0);
    removeEventListener('message', ecouter);
    if (cadre) cadre.remove();
    cadre = null;
    prete = false;
  }

  // la hauteur du sol, en mètres (grille envoyée par la ville)
  function sol(x, y) {
    if (!H) return 0;
    const c = H.cote, a = Math.min(c - 1.001, Math.max(0, (x - H.x0) / H.pas)), b = Math.min(c - 1.001, Math.max(0, (H.y0 - y) / H.pas)), i = a | 0, j = b | 0, u = a - i, v = b - j, h = H.hauteurs, k = j * c + i;
    return (h[k] * (1 - u) + h[k + 1] * u) * (1 - v) + (h[k + c] * (1 - u) + h[k + c + 1] * u) * v;
  }

  // une image à la fois : la suivante part quand la précédente est affichée
  function envoyer(m) {
    if (attente && performance.now() - attente < 700) return false;
    attente = performance.now();
    envoyees.set(++numero, m.K);
    dire({ n: numero, ...m });
    return true;
  }

  return { charger, fermer, sol, envoyer, itineraire: route => { if (prete) dire({ route }); }, get prete() { return prete; }, cadence: 0, forcee: /[?&]ville\b/.test(location.search) };
})();
