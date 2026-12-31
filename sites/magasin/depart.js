// Tout se met en marche, puis l'atelier peut demander à voir une ligne.
RAYONS_VUS[MIX.rayons].lance(); OUVERTURES[MIX.ouverture].lance();
if (Q.get('nom')) document.title = Q.get('nom');
$('#modif').href = `../?site=magasin&mix=${CODE}#mixer`; if (APERCU) $('#modif').parentElement.hidden = true;
document.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (!a || a.id === 'modif') return; e.preventDefault(); $(a.getAttribute('href')).scrollIntoView({ behavior: calme || a.closest('#film') ? 'auto' : 'smooth' }) });
{ const f = () => { const b = $('#film').getBoundingClientRect().bottom; $('#haut')?.classList.toggle('sol', b < 62); document.body.classList.toggle('au-large', b > innerHeight * .5) }; addEventListener('scroll', f, { passive: true }); addEventListener('resize', f); f() }
maj();

/* ---------- pour l'atelier : montrer le morceau d'une ligne, tout seul, jusqu'au premier toucher */
{
  let demo = 0; const stop = () => { demo++ }; for (const t of ['pointerdown', 'wheel', 'keydown']) addEventListener(t, e => e.isTrusted && stop(), { passive: true, capture: true });
  const glisse = (de, a, ms) => { const n = ++demo, t0 = performance.now(); scrollTo(0, de); if (calme) return; const va = t => { if (n !== demo) return; const k = Math.min(1, Math.max(0, (t - t0 - 500) / ms)); if (!window.REPOS) scrollTo(0, de + (a - de) * k); if (k < 1) requestAnimationFrame(va) }; requestAnimationFrame(va) };
  const montre = ligne => {
    $$('dialog[open]').forEach(d => d.close()); const film = $('#film'), h = film.offsetHeight - innerHeight;
    if (ligne === 'ouverture') return glisse(0, h * .985, 9000);
    if (ligne === 'rayons') { $('#rayons').scrollIntoView({ behavior: 'instant' }); const y = scrollY; return glisse(y, y + innerHeight * 1.1, 5200) }
    stop(); scrollTo(0, $('#rayons').getBoundingClientRect().top + scrollY); if (!M.lignes().length) for (const id of ['tomates', 'baguette', 'citronnade']) M.ajoute(id); caisse.showModal(); va('retrait'); if (calme) return; const n = demo; [13, 15.5, 17].forEach((v, i) => setTimeout(() => n === demo && caisse.open && etape === 'retrait' && regle(v), 900 + i * 900))
  };
  window.EF = { pose(mix, ligne) { mix = lireMix('magasin', mix).join('-'); if (mix !== CODE) return location.replace(location.origin + location.pathname + `?apercu&mix=${mix}`); montre(ligne) }, repos: v => { window.REPOS = v }, ou: () => location.hash, code: () => CODE };
  if (APERCU) parent.postMessage('ef-pret', '*');
}
