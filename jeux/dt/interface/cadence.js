// [commun/cadence.js] La cadence des images, commune au lobby, à L'Île des Cinq et à Dernier Toit (copies refaites par outils/communs.sh) : 60 images par seconde au plus.
// Un écran à 90, 120 ou 144 Hz (Samsung, iPhone Pro) faisait dessiner jusqu'à deux fois plus d'images : le téléphone chauffait pour rien.
// En tête de frame(now) : `if (CADENCE.trop(now)) return;` (saute cette image, la suivante est déjà demandée). À 60 Hz ou moins, aucune image n'est sautée.
const CADENCE = (() => {
  const T = 1000 / 60,
    JEU = 2; // ms : une image un peu en avance (l'horloge du téléphone n'est pas parfaite) passe quand même
  let du = 0; // l'heure de la prochaine image à dessiner
  return {
    trop(now) {
      const retard = now - du;
      if (retard < -JEU && retard > -1000) return true;
      // à l'heure : on se recale sur l'écran ; en retard : on garde le rythme (un écran à 90 Hz donne bien 60, pas 45)
      du = Math.abs(retard) <= JEU ? now + T : retard > 0 ? du + T * (1 + Math.floor(retard / T)) : now + T;
      return false;
    }
  };
})();
