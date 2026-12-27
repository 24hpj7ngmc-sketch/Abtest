// Synapse (27/12, « une représentation de toi-même ») : Claude lui-même, le centre de neurones au milieu du cerveau. C'est le chantier « Centre de
// contrôle » (dans les commandes, son titre ne change pas) : toujours là, sans panneau ni compte à rebours ; son nom, dessous, ouvre son direct.
// Il réagit à un vrai son, jamais à un son inventé : la voix du téléphone quand il parle, et le micro si on touche l'oreille. Le micro ne sert qu'à
// mesurer la force du son, dans le téléphone : rien n'est enregistré ni envoyé, et il se coupe dès que l'appli n'est plus à l'écran.
// Sur iPhone, une page n'entend pas les autres applis, et ouvrir le micro pendant un appel peut couper ou baisser l'appel : jamais ouvert tout seul.
const SYN = { n: 26, bandes: new Float32Array(26), son: 0, micro: null, avis: '', tAvis: 0, tSyllabe: 0 };
const sessionMoi = () => listeChantiers().find(s => champChantier(s, 'fiche').titre === MOI);
function construireSynapse() {
  const b = cree('div', 'synapse'),
    o = btnAcc('synoreille', basculerMicro);
  b.id = 'synapse';
  b.hidden = true;
  o.setAttribute('aria-label', 'Me laisser entendre');
  o.innerHTML = '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3"/></svg>';
  b.append(btnAcc('synnom', () => ((s = sessionMoi()) => s && (ouvrirDemande(s) || allerChantier(s)))(), cree('b', '', MOI), cree('span', '', '')), o);
  return b;
}
function etatSynapse(s) {
  const f = champChantier(s, 'fiche');
  if (performance.now() - SYN.tAvis < 4500) return SYN.avis;
  if (f.etat === 'attend') return 'T’attend';
  if (SYN.micro) return 'T’écoute';
  return FINIS.includes(f.etat) || Date.now() - Date.parse(f.heure) > 12e5 ? 'Au repos' : rythmeChantier(s);
}
function avisSynapse(t) {
  SYN.avis = t;
  SYN.tAvis = performance.now();
}
async function basculerMicro() {
  if (SYN.micro) return couperMicro();
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return avisSynapse('Pas de micro ici');
  // créé pendant le toucher, sinon l'iPhone le garde en pause
  const ctx = new (window.AudioContext || window.webkitAudioContext)();
  ctx.resume();
  try {
    const flux = await navigator.mediaDevices.getUserMedia({ audio: true }),
      a = ctx.createAnalyser();
    if (document.visibilityState !== 'visible') throw flux.getTracks().forEach(t => t.stop());
    a.fftSize = 256;
    a.smoothingTimeConstant = 0.55;
    ctx.createMediaStreamSource(flux).connect(a);
    SYN.micro = { ctx, flux, a, d: new Uint8Array(a.frequencyBinCount) };
    // repris par un appel ou une autre appli : on ne fait pas semblant d'écouter
    for (const t of flux.getTracks()) t.onended = t.onmute = couperMicro;
  } catch (_) {
    ctx.close();
    avisSynapse('Micro refusé');
  }
}
function couperMicro() {
  const m = SYN.micro;
  if (!m) return;
  SYN.micro = null;
  for (const t of m.flux.getTracks()) {
    t.onended = t.onmute = null;
    t.stop();
  }
  m.ctx.close();
}
document.addEventListener('visibilitychange', () => document.visibilityState !== 'visible' && couperMicro());
// la force du son, en tout et par bande : une bande par filament
function entendre(dt, t) {
  const m = SYN.micro;
  if (m) m.a.getByteFrequencyData(m.d);
  // sa propre voix : à chaque mot ; un téléphone qui ne dit pas ses mots donne au moins qu'il parle
  SYN.tSyllabe = SPH.syllabe > 0.9 ? 0 : SYN.tSyllabe + dt;
  const voix = SPH.parle ? (SYN.tSyllabe > 0.5 ? 0.35 + 0.35 * Math.abs(Math.sin(t * 7)) : SPH.syllabe) : 0;
  let S = 0;
  for (let i = 0; i < SYN.n; i++) {
    const x = m ? Math.max(0, (m.d[2 + Math.floor((i * 7) % SYN.n * 1.6)] - 55) / 170) : 0,
      v = Math.max(x, voix * (0.45 + 0.55 * Math.abs(Math.sin(i * 2.4 + t * 5))));
    SYN.bandes[i] += (v - SYN.bandes[i]) * Math.min(1, dt * (v > SYN.bandes[i] ? 22 : 7));
    S += x;
  }
  SYN.son += (Math.min(1, (S / SYN.n) * 2.2) - SYN.son) * Math.min(1, dt * 14);
  return Math.max(SPH.syllabe, SYN.son);
}
// ses filaments : ils ondulent doucement, et s'allongent avec le son
function filamentsSynapse(tracer, S) {
  const N = LUM.noyaux[0];
  if (!N) return;
  const r = S.R * 0.105 * N.t * N.f * 0.42;
  for (let i = 0; i < SYN.n; i++) {
    const a = (i / SYN.n) * 6.2832 + Math.sin(S.t * 0.3 + i) * 0.09,
      v = SYN.bandes[i],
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
// son nom suit le noyau
function suivreSynapse(c, dpr) {
  const b = $('#synapse'),
    s = sessionMoi(),
    vu = !!s && !CC.pack && LUM.intro > 0.8;
  if (b.hidden === vu) b.hidden = !vu;
  if (!vu) return;
  const [nom, etat] = b.firstChild.children,
    t = etatSynapse(s),
    N = LUM.noyaux[0],
    y = Math.min(innerHeight - 40, (c.height - N.py) / dpr + 26 + ((LUM.rayon || 0) * 0.17) / dpr);
  if (etat.textContent !== t) etat.textContent = t;
  if (nom.textContent !== MOI) nom.textContent = MOI;
  b.classList.toggle('attend', t === 'T’attend');
  b.lastChild.setAttribute('aria-pressed', !!SYN.micro);
  b.style.transform = `translate(${(N.px / dpr - b.offsetWidth / 2).toFixed(1)}px,${y.toFixed(1)}px)`;
}
