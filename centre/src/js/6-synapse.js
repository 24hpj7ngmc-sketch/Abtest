// Synapse (27/12, « une représentation de toi-même ») : Claude lui-même, l'être de gaz au milieu du cerveau (6-bonhomme.js). C'est le chantier « Centre
// de contrôle » (dans les commandes, son titre ne change pas) : toujours là, sans panneau ni compte à rebours ; le toucher ouvre son direct.
// Ni voix ni micro (28/12, à sa demande : elle parle à Claude dans l'appli Claude) ; ne pas les remettre.
const sessionMoi = () => listeChantiers().find(s => champChantier(s, 'fiche').titre === MOI);
const ouvrirSynapse = () => ((s = sessionMoi()) => s && (ouvrirDemande(s) || allerChantier(s), true))();
// le même bonhomme pour VoiceOver : un bouton invisible posé sur lui, que le doigt traverse
function construireSynapse() {
  const b = btnAcc('synapse', ouvrirSynapse);
  b.id = 'synapse';
  b.hidden = true;
  return b;
}
function etatSynapse(s) {
  const f = champChantier(s, 'fiche');
  if (f.etat === 'attend') return 'T’attend';
  return FINIS.includes(f.etat) || Date.now() - Date.parse(f.heure) > 12e5 ? (SPH.attend ? 'Un chantier t’attend' : 'Au repos') : rythmeChantier(s);
}
function suivreSynapse(c, dpr) {
  const b = $('#synapse'),
    s = sessionMoi(),
    vu = !!s && !CC.pack && LUM.intro > 0.8;
  if (b.hidden === vu) b.hidden = !vu;
  if (!vu) return;
  const t = MOI + ', ' + etatSynapse(s) + ' : ouvrir son direct',
    l = (BON.vide * 1.6) / dpr,
    h = (BON.vide * 2) / dpr;
  if (b.getAttribute('aria-label') !== t) b.setAttribute('aria-label', t);
  b.style.cssText = `width:${l.toFixed(0)}px;height:${h.toFixed(0)}px;transform:translate(${(BON.x0 / dpr - l / 2).toFixed(1)}px,${((c.height - BON.y0) / dpr - h / 2).toFixed(1)}px)`;
}
