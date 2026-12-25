// L'Atelier se met à jour tout seul (demandé par Grand Dieu tout-puissant le 25/12 : « ça devrait se faire tout seul, j'en ai marre de
// redémarrer l'app »). Rien ne se voit : pas de bouton, pas de message (il n'en veut pas), la page se recharge sur le même écran.
// Chaque page porte son empreinte (EMPREINTE_PAGE) ; fabriquer.py écrit les quatre dans dessin/a-jour.json, relu au départ, au retour dans
// l'appli et chaque minute quand elle est à l'écran. Une autre empreinte : la nouvelle page est d'abord téléchargée en entier (elle entre
// dans le cache, et on vérifie que c'est bien elle), puis la page se recharge dès que rien n'est en cours : libre(), donnée par la page
// (13-demarrage.js pour l'Atelier, planche/js/20-demarrage.js pour Planche). L'empreinte vient du contenu : une étape du Direct, qui
// republie le site sans changer les pages, ne recharge rien.
const EMPREINTE_PAGE = '/*@EMPREINTE@*/';
const AJOUR = { periode: 60000, repos: 4000, encore: 600000, cle: 'atelier.maj', prete: '', cherche: false, touche: 0, verifier: null };
// libre(retour) : peut-on recharger ici ? retour : on revient juste dans l'appli, sans avoir encore rien touché ; noter() : garder l'écran
function suivreMiseAJour(page, libre, noter) {
  let retour = false;
  const visible = () => document.visibilityState === 'visible',
    ecrit = () => {
      const a = document.activeElement;
      return !!a && (/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) || a.isContentEditable);
    };
  async function verifier() {
    if (AJOUR.cherche || !visible()) return;
    AJOUR.cherche = true;
    try {
      const r = await fetch('a-jour.json', { cache: 'no-store' }),
        e = r.ok ? (await r.json())[page] : '';
      if (!e || e === EMPREINTE_PAGE) AJOUR.prete = '';
      else if (e !== AJOUR.prete && !dejaEssayee(e)) {
        const h = await fetch(page, { cache: 'reload' });
        // GitHub peut servir encore l'ancienne page un instant : on repassera
        if (h.ok && (await h.text()).includes("EMPREINTE_PAGE = '" + e + "'")) AJOUR.prete = e;
      }
    } catch (_) {}
    AJOUR.cherche = false;
    passer();
  }
  // jamais en boucle : la même version n'est essayée qu'une fois toutes les dix minutes
  function dejaEssayee(e) {
    try {
      const o = JSON.parse(sessionStorage.getItem(AJOUR.cle) || 'null');
      return !!o && o.e === e && Date.now() - o.t < AJOUR.encore;
    } catch (_) {
      return true;
    }
  }
  function passer() {
    if (!AJOUR.prete || !visible() || ecrit() || !(retour || Date.now() - AJOUR.touche > AJOUR.repos) || !libre(retour)) return;
    try {
      sessionStorage.setItem(AJOUR.cle, JSON.stringify({ e: AJOUR.prete, t: Date.now() }));
    } catch (_) {
      return;
    }
    AJOUR.prete = '';
    noter();
    location.reload();
  }
  for (const ev of ['pointerdown', 'pointermove', 'pointerup', 'keydown', 'input', 'wheel', 'scroll'])
    document.addEventListener(
      ev,
      () => {
        AJOUR.touche = Date.now();
        if (ev !== 'scroll') retour = false;
      },
      { capture: true, passive: true }
    );
  document.addEventListener('visibilitychange', () => {
    retour = visible();
    if (!retour) return;
    passer();
    verifier();
  });
  AJOUR.verifier = verifier;
  setInterval(verifier, AJOUR.periode);
  setInterval(passer, 1000);
  setTimeout(verifier, 1500);
}
