// Synapse (27/12, « une représentation de toi-même ») : Claude lui-même, le bonhomme au milieu du cerveau (6-bonhomme.js). C'est le chantier « Centre
// de contrôle » (dans les commandes, son titre ne change pas) : toujours là, sans panneau ni compte à rebours ; le toucher ouvre son direct.
// Ni voix ni micro (28/12, à sa demande : elle parle à Claude dans l'appli Claude) ; ne pas les remettre.
const FILAMENTS = 26;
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
// ses filaments : ils ondulent doucement, et s'allongent quand ça travaille
function filamentsSynapse(tracer, S) {
  const N = LUM.noyaux[0];
  if (!N) return;
  const r = S.R * 0.105 * N.t * N.f * 0.42;
  for (let i = 0; i < FILAMENTS; i++) {
    const a = (i / FILAMENTS) * 6.2832 + Math.sin(S.t * 0.3 + i) * 0.09,
      v = S.en * 0.4 * Math.abs(Math.sin(i * 2.4 + S.t * 1.7)),
      L = S.R * (0.1 + 0.05 * Math.sin(i * 5.3) + 0.03 * Math.sin(S.t * 1.3 + i * 1.7) + v * 0.34);
    let x = N.px + Math.cos(a) * r,
      y = N.py + Math.sin(a) * r;
    for (let k = 1; k <= 5; k++) {
      const q = k / 5,
        d = r + L * q,
        b = a + Math.sin(S.t * 1.9 + i * 2.1 - q * 4) * (0.1 + v * 0.16) * q,
        X = N.px + Math.cos(b) * d,
        Y = N.py + Math.sin(b) * d;
      tracer(x, y, X, Y, (0.85 - q * 0.75) * (0.5 + v * 0.7) * N.a, 1.5 + v - q * 0.7);
      x = X;
      y = Y;
    }
  }
}
function suivreSynapse(c, dpr) {
  const b = $('#synapse'),
    s = sessionMoi(),
    vu = !!s && !CC.pack && LUM.intro > 0.8;
  if (b.hidden === vu) b.hidden = !vu;
  if (!vu) return;
  const t = MOI + ', ' + etatSynapse(s) + ' : ouvrir son direct',
    l = (BON.H * 1.2) / dpr,
    h = (BON.H * 2.1) / dpr;
  if (b.getAttribute('aria-label') !== t) b.setAttribute('aria-label', t);
  b.style.cssText = `width:${l.toFixed(0)}px;height:${h.toFixed(0)}px;transform:translate(${(BON.cx / dpr - l / 2).toFixed(1)}px,${((c.height - BON.cy) / dpr - h / 2).toFixed(1)}px)`;
}
