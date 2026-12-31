// Les six ouvertures. Quatre films en images, puis deux mers en 3D calculées en direct (mer.js).
const sur = `<div class="sur"><span class="nom" data-nom>Votre magasin</span><button data-ouvre-panier>Panier <b data-nb>0</b></button></div>`;
const titres = l => l.map(([de, a, t], i) => `<h${i ? 2 : 1} class="t" data-de="${de}" data-a="${a}">${t}</h${i ? 2 : 1}>`).join('');
const toile = '<canvas id="ecran" aria-hidden="true"></canvas>', entrer = t => `<a class="bouton" href="#rayons">${t}</a>`;
const enMer = (l) => ({ html: toile + sur + titres(l) + '<div id="bouees"></div><p id="cale" role="status"></p><p id="barrer">Glissez le doigt de côté pour barrer</p><p id="abord" role="status"></p>' + entrer('Voir les rayons'), lance: () => traversee() });
const OUVERTURES = {
  1: { html: toile + sur + `<div class="titres">${titres([[0, .24, 'Il fait beau.'], [.36, .60, 'Prenez le large.'], [.74, 1.1, 'On s’occupe des courses.']])}</div><div class="bas">${entrer('Faire mes courses')}<p>Commandez ici, passez prendre au magasin.</p></div>`, lance: () => film(98) },
  2: { html: toile + sur + titres([[0, .20, 'Tout est frais.'], ['.30', .66, 'Plongez dans les rayons.'], [.78, 1.1, 'Remontez, c’est prêt.']]) + entrer('Commander'), lance: () => film(96) },
  3: { html: toile + sur + titres([[0, .17, 'Votre magasin, tout près.'], ['.30', .48, 'Ouvert dès le matin.'], [.56, .76, 'Et encore là le soir.']]) + entrer('Entrer'), lance: () => film(86) },
  4: { html: toile + sur + `<div class="cadran"><p id="montre">8 h</p><div class="dits">${titres([[0, .21, 'Bonjour.'], [.28, .46, 'À table.'], [.53, .71, 'Une glace ?'], [.78, 1.1, 'Santé.']])}</div></div>` + entrer('Remplir mon sac'), lance() { let der = ''; const m = $('#montre'); film(100, v => { const t = heure(Math.round((8 + v * 11.5) * 2) / 2); if (t !== der) m.textContent = der = t }, v => { const q = Math.min(.999, v) * 4 % 1; return .14 + .62 * q * q * (3 - 2 * q) }) } },
  5: enMer([[0, .09, 'Cap sur les courses.'], [.13, .27, 'Touchez ce qui flotte, c’est dans le sac.'], [.93, 1.2, 'Terre ! Le magasin est juste là.']]),
  6: enMer([[0, .09, 'Les promos prennent le large.'], [.13, .27, 'Touchez une promo, elle monte à bord.'], [.93, 1.2, 'Terre ! La suite est en rayon.']]),
  7: { html: toile + sur + `<h1 class="fixe">Prenez un chariot.</h1><p class="aide">Touchez un produit, le chariot y va.<br>Ou tirez le rond.</p><div id="manche" aria-hidden="true"><i></i></div><p id="abord" role="status"></p>` + entrer('Rayons'), lance: () => { Mondes[7]($('#film'), $('#ecran'), { choisit: prise() }) } },
  8: { html: toile + sur + titres([[0, .11, 'Tout le marché tient sur une petite planète.'], [.17, .3, 'Tournez-la, touchez ce qui vous plaît.'], [.9, 1.2, 'Le tour est fait.']]) + '<div id="bouees"></div><p id="abord" role="status"></p>' + entrer('Voir les rayons'), lance: () => { const l = $$('#film .t'), choisit = prise(), b = $('#bouees'); b.innerHTML = '<button></button>'; let ici, monde; const bt = b.firstChild; bt.onclick = () => { monde?.prendre(ici); choisit(ici) }; monde = Mondes[8]($('#film'), $('#ecran'), { choisit, suit(v, vus) { Titres(l, v); const o = vus[0]; bt.classList.toggle('la', !!o); if (!o) return; if (ici !== o.id) { ici = o.id; const p = P[ici]; bt.innerHTML = `${p.nom}<span>${barre(p)}<b>${euros(p.prix)}</b>${p.kilo ? ' le kilo' : ''}</span>`; bt.setAttribute('aria-label', `Ajouter ${p.nom}, ${euros(p.prix)}`) }  } }) } },
  9: { html: '<div class="mots" aria-hidden="true"><b class="ici">FRAIS</b><b>BON</b><b>GLACÉ</b></div>' + toile + sur + '<h1 class="fixe">Il pleut des courses.</h1><p class="aide">Touchez, c’est attrapé.</p><p id="abord" role="status"></p>' + entrer('Voir les rayons'), lance: () => { Mondes[9]($('#film'), $('#ecran'), { choisit: prise(), etage(k) { $('.scene').dataset.lot = k; $$('.mots b').forEach((b, i) => b.classList.toggle('ici', i === k)) } }) } }
};
// ce qu'on touche dans un monde entre dans le panier, et on peut changer d'avis
const prise = () => { let t; const a = $('#abord'); a.addEventListener('click', () => a.classList.remove('la')); return id => { M.ajoute(id); const p = P[id]; a.innerHTML = `${p.nom}, ${euros(p.prix * p.pas)} <button class="lien" data-moins="${id}">Retirer</button>`; a.classList.add('la'); clearTimeout(t); t = setTimeout(() => a.classList.remove('la'), 3200) } };
// un film en images, qui avance avec le doigt
const Film = (section, toile, base, N, suit, pan = () => .5) => {
  const g = toile.getContext('2d'), images = [], brut = []; let vu = calme ? 1 : 0, dernier = -1;
  const taille = () => { const r = toile.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2); toile.width = r.width * d; toile.height = r.height * d; dernier = -1 };
  const dessine = (im, a) => { const W = toile.width, H = toile.height, k = Math.max(W / im.width, H / im.height); g.globalAlpha = a; g.drawImage(im, (W - im.width * k) / 2, (H - im.height * k) * pan(vu), im.width * k, im.height * k) };
  const proche = i => { for (let d = 0; d < N; d++) { if (images[i - d]) return images[i - d]; if (images[i + d]) return images[i + d] } };
  (async () => { for (let k = 0; k < 4; k++) try { for (const [i, t] of await (await fetch(`films/${base}-${k}.json`)).json()) brut.push(createImageBitmap(new Blob([Uint8Array.from(atob(t), c => c.charCodeAt(0))], { type: 'image/webp' })).then(b => { images[i] = b; dernier = -1 }).catch(() => {})); await Promise.all(brut) } catch {} })();
  const tour = () => { if (window.REPOS) return void requestAnimationFrame(tour); const r = section.getBoundingClientRect(); if (r.bottom > 0 && r.top < innerHeight) { const but = calme ? 1 : Math.round(Math.min(1, Math.max(0, -r.top / (r.height - innerHeight))) * (N - 1)) / (N - 1); vu += (but - vu) * .14; if (Math.abs(but - vu) < .0004) vu = but; const f = vu * (N - 1); if (f !== dernier) { const i = Math.floor(f), a = proche(i), b = images[i + 1]; if (a) { dessine(a, 1); if (b && f - i > .02 && images[i]) dessine(b, f - i); dernier = f } } suit(vu) } requestAnimationFrame(tour) };
  addEventListener('resize', taille); taille(); tour()
};
const Titres = (l, v) => l.forEach(t => { const d = +t.dataset.de, a = +t.dataset.a, e = Math.min(1, Math.max(0, (v - d) / .05 + (d ? 0 : 1))) * Math.min(1, Math.max(0, (a - v) / .05)); t.style.opacity = e; t.style.transform = `translateY(${(1 - e) * (v > (d + a) / 2 ? -26 : 26)}px)` });

const film = (N, plus, pan) => { const l = $$('#film .t'); Film($('#film'), $('#ecran'), MIX.ouverture, N, v => { Titres(l, v); plus?.(v) }, pan) };

// sur l'eau : on touche un produit, il saute à bord et entre dans le sac
const traversee = () => {
  const lt = $$('#film .t'), bouees = {}; let dit, voile, mer;
  const embarque = id => { M.ajoute(id); mer?.ajoute(id); const p = P[id], a = $('#abord'); a.innerHTML = `${p.nom} à bord${p.moins ? `, −${p.moins} %` : ''}. <button class="lien" data-moins="${id}">Retirer</button>`; a.classList.add('la'); clearTimeout(dit); dit = setTimeout(() => a.classList.remove('la'), 3600) };
  $('#abord').addEventListener('click', () => $('#abord').classList.remove('la'));
  const cale = () => { const n = M.aBord(), c = $('#cale'); c.textContent = n ? `${n} ${n > 1 ? 'promos' : 'promo'} à bord, ${euros(M.gain())} de gagnés` : ''; c.classList.toggle('la', !!n) }; M.ecoute.push(cale); cale();
  mer = Mer($('#film'), $('#ecran'), {
    choisit: embarque,
    suit(v, l) {
      Titres(lt, v); $('#barrer').classList.toggle('la', v > .012 && v < .11 && !$('#film').classList.contains('conduit'));
      let n = 0; l.forEach(o => { let b = bouees[o.id]; const p = P[o.id]; if (!b) { b = bouees[o.id] = document.createElement('button'); b.innerHTML = `${p.nom}<span>${barre(p)}<b>${euros(p.prix)}</b>${p.kilo ? ' le kilo' : ''}</span>`; b.setAttribute('aria-label', `Ajouter ${p.nom}, ${euros(p.prix)}`); b.onclick = () => embarque(o.id); $('#bouees').append(b) }
        const vu = o.d > 21 && o.d < 47 && !n && v < .9; if (vu) { n++; b.classList.toggle('pris', !!M.panier[o.id]); if (p.moins && voile !== o.id) { voile = o.id; mer?.voile(`−${p.moins} %`) } const w = b.offsetWidth / 2 || 60; b.style.transform = `translate(${Math.max(12 + w, Math.min(innerWidth - 12 - w, o.x))}px,${Math.max(150, o.y)}px) translate(-50%,-100%)` } b.classList.toggle('la', vu) });
      for (const id in bouees) if (!l.some(o => o.id === id)) bouees[id].classList.remove('la')
    }
  })
};
