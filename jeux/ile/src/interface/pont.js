// [commun/pont.js] Ce qui est vraiment pareil dans les deux jeux pour parler au lobby, côté jeu : PONT.
// Squelette (1er déc. 2026), contrat §6. Les messages lobby ↔ jeux ne changent pas : ce module ne fait que les petits gestes communs.
// Pur : ne sait rien du jeu, ne touche pas au DOM. L'original est atelier/commun/pont.js ; les jeux en ont une copie refaite par
// atelier/outils/communs.sh (ne jamais modifier une copie). Mode d'emploi : atelier/commun/SQUELETTE.md.
const PONT = (() => {
  const ELEMENTS = ['feu', 'eau', 'bois', 'terre', 'elec', 'vent'];
  const deja = new Set();
  const nombre = v => (typeof v === 'number' && isFinite(v) ? v : null);

  // appel protégé d'un rappel du lobby : jamais d'erreur qui remonte ; rend ce que rend le rappel, ou undefined (absent ou en erreur)
  function dire(rappel, donnees) {
    if (typeof rappel !== 'function') return undefined;
    try {
      return rappel(donnees);
    } catch (e) {
      return undefined;
    }
  }

  // vrai la première fois que la clé est vue dans cette partie (« fin » une seule fois) ; PONT.recommence() à chaque nouvelle partie
  function uneFois(cle) {
    cle = String(cle);
    if (deja.has(cle)) return false;
    deja.add(cle);
    return true;
  }
  function recommence() {
    deja.clear();
  }

  // l'élément voulu : une des six clés ou 'neutre' si elle est connue, sinon la clé du héros (comme avant l'option elHeros)
  function element(v, cleHeros) {
    return ELEMENTS.includes(v) || v === 'neutre' ? v : cleHeros;
  }

  // les réglages généraux reçus du lobby, sous les deux formes : { snd, aj, cam } (L'Île) ou { son, sautAuto, camera } (Dernier Toit)
  // → { son, sautAuto, camera } ; une clé absente reste undefined (le jeu garde alors sa valeur)
  function reglages(o) {
    o = o || {};
    const pick = (a, b) => (o[a] !== undefined ? o[a] : o[b]);
    const son = pick('son', 'snd'),
      mus = pick('musique', 'mus'),
      aj = pick('sautAuto', 'aj'),
      cam = nombre(pick('camera', 'cam'));
    return {
      son: son === undefined ? undefined : !!son,
      // (île vivante) le réglage « Musique » : absent = undefined (le jeu garde sa valeur)
      musique: mus === undefined ? undefined : !!mus,
      sautAuto: aj === undefined ? undefined : !!aj,
      camera: cam != null && cam > 0 ? cam : undefined
    };
  }

  // le champ facultatif `joue` du message « fin » : { debut, n, total } (première vague / premier jour joué en entier, combien, combien en tout).
  // Rend null (champ absent = toute la partie) si les nombres ne tiennent pas, ou si le joueur a tout joué.
  // Arrivé pendant la dernière vague / le dernier jour : n = 0 (et pas null, qui paierait toute la partie).
  function joue(debut, fin, total) {
    debut = nombre(debut);
    fin = nombre(fin);
    total = nombre(total);
    if (debut == null || fin == null || total == null || total < 1) return null;
    debut = Math.max(1, Math.round(debut));
    const n = Math.min(Math.round(total), Math.round(fin) - debut + 1);
    if (n < 1) return { debut, n: 0, total: Math.round(total) };
    if (debut === 1 && n >= total) return null;
    return { debut, n, total: Math.round(total) };
  }

  return { dire, uneFois, recommence, element, reglages, joue };
})();
