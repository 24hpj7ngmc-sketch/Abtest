// Les cinq façons de passer commande : le mot du panier, l'heure de retrait, l'écran « merci ».
const eau = (c, niveau, t, amp, couleurs) => { // dessine l'eau : trois crêtes l'une devant l'autre
  const g = c.getContext('2d'), W = c.width, H = c.height; couleurs.forEach((col, k) => { g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W + 8; x += 8) g.lineTo(x, H - niveau + k * amp * .9 + Math.sin(x / W * (5 + k * 1.7) + t * (1.1 + k * .35) + k * 2) * amp * .6 + Math.sin(x / W * (11 - k) - t * 1.6) * amp * .25); g.lineTo(W, H); g.fillStyle = col; g.fill() })
};
const net = c => { const r = c.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2); if (c.width !== Math.round(r.width * d)) { c.width = Math.round(r.width * d); c.height = Math.round(r.height * d) } return d };
const BLEUS = ['#7fd6d3', '#20b0bd', '#0b7f98'];
const maree = { v: 0, but: 0 };
const TONS = [[7.5, '#ffd9b8'], [10, '#ffeccb'], [13, '#cdebf2'], [16, '#ffe9b0'], [19.5, '#ff9e74']];
const VOILIER = '<svg class="voilier" viewBox="0 0 44 46" aria-hidden="true"><path d="M21 2C10 14 6 24 5 33h16z" fill="#ffc62e"/><path d="M24 7c7 9 10 17 11 26H24z" fill="#ffd766"/><path d="M2 36h40c-3 6-7 9-12 9H12C7 45 4 42 2 36z" fill="#0b3d3a"/></svg>';
const cieux = [[7.5, '#2f6f8f', '#f4b487'], [10, '#1f7fae', '#cfe6dc'], [13, '#0f74ac', '#bfe4ea'], [16, '#1c7ba6', '#f0dcae'], [18, '#29628a', '#f7ab6b'], [19.5, '#2a3f6b', '#f0764a']];
const mele = (a, b, t) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('');
const RETRAITS = {
 1: {
  panier: 'Votre panier', vide: 'Rien dans le panier', quand: 'Vous passez quand ?', qui: 'À quel nom ?',
  heure: {
    html: d => `<div class="ciel"><div class="soleil"></div><img class="mer" src="images/mer.webp" alt=""><div class="reflet"></div><output></output><p>Glissez le soleil</p><input type="range" min="${d.de}" max="${d.a}" step=".5" aria-label="Heure de retrait"></div>`,
    branche(regle) { const c = document.querySelector('.ciel'), i = c.querySelector('input'), glisse = e => { const r = c.getBoundingClientRect(); regle(7 + ((e.clientX - r.left) / r.width - .13) / .74 * 13) }; c.onpointerdown = e => { c.classList.add('touche'); try { c.setPointerCapture(e.pointerId) } catch {} glisse(e); e.preventDefault(); c.onpointermove = glisse }; c.onpointerup = c.onpointercancel = () => c.onpointermove = null; i.oninput = () => regle(+i.value) },
    peint(h) { const c = document.querySelector('.ciel'); if (!c) return; const i = Math.max(0, cieux.findIndex((x, j) => h <= (cieux[j + 1]?.[0] ?? 99))), a = cieux[i], b = cieux[i + 1] || a, t = b === a ? 0 : (h - a[0]) / (b[0] - a[0]), f = (h - 7) / 13; c.style.background = `linear-gradient(${mele(a[1], b[1], t)},${mele(a[2], b[2], t)} 58%)`; const x = 13 + f * 74, y = 47 - Math.sin(f * Math.PI) * 27; document.querySelector('.soleil').style.cssText = `left:${x}%;top:${y}%`; document.querySelector('.reflet').style.cssText = `left:${x}%;opacity:${.55 + .45 * Math.abs(f - .5) * 2}`; document.querySelector('.mer').style.filter = `brightness(${.82 + .34 * Math.sin(f * Math.PI)}) saturate(1.1)`; document.querySelector('.ciel output').textContent = heure(h); document.querySelector('.ciel input').value = h; document.querySelector('.ciel input').setAttribute('aria-valuetext', heure(h)) }
  },
  merci: () => '<div class="arrive"><img src="images/pret.webp" alt="Un sac de courses posé sur la plage"></div>'
 },
 2: {
  panier: 'Bien rempli.', vide: 'Rien à bord.', quand: 'À quelle heure ?', qui: 'Et votre nom ?',
  heure: {
    html: d => `<div class="maree"><canvas></canvas><output></output><p>Tirez l’eau</p><input type="range" min="${d.de}" max="${d.a}" step=".5" aria-label="Heure de retrait"></div>`,
    branche(regle) {
      const z = document.querySelector('.maree'), i = z.querySelector('input'), c = z.querySelector('canvas'); maree.v = 0; let tire = false;
      const suis = e => { const r = z.getBoundingClientRect(); regle(7 + (1 - (e.clientY - r.top) / r.height - .28) / .60 * 12.5) };
      z.onpointerdown = e => { tire = true; try { z.setPointerCapture(e.pointerId) } catch {} suis(e) }; z.onpointermove = e => tire && suis(e); z.onpointerup = z.onpointercancel = () => tire = false; i.oninput = () => regle(+i.value);
      const t0 = performance.now(), va = () => { if (!z.isConnected) return; const d = net(c), g = c.getContext('2d'); g.clearRect(0, 0, c.width, c.height); maree.v += (maree.but - maree.v) * .12; const t = calme ? 0 : (performance.now() - t0) / 1000; eau(c, maree.v * c.height, t, 12 * d, BLEUS); if (!calme || Math.abs(maree.but - maree.v) > .001) requestAnimationFrame(va) }; va()
    },
    peint(h) { const z = document.querySelector('.maree'); if (!z) return; maree.but = .28 + (h - 7) / 12.5 * .60; z.querySelector('output').textContent = heure(h); const i = z.querySelector('input'); i.value = h; i.setAttribute('aria-valuetext', heure(h)) }
  },
  merci: (c, n) => { setTimeout(() => flotte(document.querySelector('.arrive canvas'), Object.keys(c.panier), n)); return '<div class="arrive"><canvas></canvas></div>' }
 },
 3: {
  panier: 'Dans votre panier', vide: 'Votre panier est vide', quand: 'À quelle heure passez-vous ?', qui: 'À quel nom, la commande ?',
  heure: {
    html: d => `<div class="pendule"><svg viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="103" r="97" fill="#12305c26"/><circle cx="100" cy="100" r="97" fill="#12305c"/><circle cx="100" cy="100" r="87" fill="#fff"/>${Array.from({ length: 60 }, (_, i) => `<path d="M100 ${i % 5 ? 18 : 17}V${i % 5 ? 21 : 26}" stroke="#12305c" stroke-width="${i % 5 ? 1 : 3}" transform="rotate(${i * 6} 100 100)"/>`).join('')}${[12, 3, 6, 9].map((n, i) => `<text x="${100 + [0, 60, 0, -60][i]}" y="${100 + [-52, 8, 68, 8][i]}" text-anchor="middle" font-family="Gloock" font-size="24" fill="#12305c">${n}</text>`).join('')}<g id="grande"><path d="M100 110V34" stroke="#12305c" stroke-width="5" stroke-linecap="round"/></g><g id="petite"><path d="M100 110V54" stroke="#c8321c" stroke-width="8" stroke-linecap="round"/><circle cx="100" cy="50" r="13" fill="#c8321c"/></g><circle cx="100" cy="100" r="7" fill="#12305c"/></svg><input type="range" min="${d.de}" max="${d.a}" step=".5" aria-label="Heure de retrait"></div><p class="dit-heure"></p>`,
    branche(regle) {
      const z = document.querySelector('.pendule'), i = z.querySelector('input'); let der = null, v = 0;
      const angle = e => { const r = z.getBoundingClientRect(); return Math.atan2(e.clientX - r.left - r.width / 2, -(e.clientY - r.top - r.height / 2)) * 6 / Math.PI };
      z.onpointerdown = e => { try { z.setPointerCapture(e.pointerId) } catch {} der = angle(e); let d = ((der - this.h % 12) % 12 + 18) % 12 - 6; v = this.h + d; regle(v) };
      z.onpointermove = e => { if (der === null) return; const a = angle(e), d = ((a - der) % 12 + 18) % 12 - 6; der = a; v = Math.min(+i.max + .4, Math.max(+i.min - .4, v + d)); regle(v) };
      z.onpointerup = z.onpointercancel = () => der = null; i.oninput = () => regle(+i.value)
    },
    peint(h) { this.h = h; const z = document.querySelector('.pendule'); if (!z) return; const t = calme ? '' : 'transform-origin:100px 100px;transition:transform .35s cubic-bezier(.2,1.4,.4,1);'; z.querySelector('#petite').style.cssText = t + `transform-origin:100px 100px;transform:rotate(${h * 30}deg)`; z.querySelector('#grande').style.cssText = t + `transform-origin:100px 100px;transform:rotate(${h * 360}deg)`; document.querySelector('.dit-heure').textContent = heure(h); const i = z.querySelector('input'); i.value = h; i.setAttribute('aria-valuetext', heure(h)) }
  },
  merci: (c, n) => `<div class="arrive"><img src="images/boutique.webp" alt="Le petit magasin, éclairé" style="filter:brightness(${[0, .7, .9, 1.12][n]})"></div>`
 },
 4: {
  panier: 'Votre sac', vide: 'Votre sac est vide', quand: 'Vous passez à quelle heure ?', qui: 'C’est à quel nom ?',
  heure: {
    html: d => `<div class="regle"><i></i><ul tabindex="0" role="slider" aria-label="Heure de retrait" aria-valuemin="${d.de}" aria-valuemax="${d.a}">${Array.from({ length: (d.a - d.de) * 2 + 1 }, (_, i) => `<li data-t="${d.de + i / 2}">${heure(d.de + i / 2)}</li>`).join('')}</ul><p>Faites glisser les heures</p></div>`,
    branche(regle) { const u = document.querySelector('.regle ul'), l = [...u.children]; this.moi = false; let att; const lis = () => { const c = u.scrollLeft + u.clientWidth / 2, m = l.reduce((a, b) => Math.abs(b.offsetLeft + 88 - c) < Math.abs(a.offsetLeft + 88 - c) ? b : a); this.moi = true; regle(+m.dataset.t); this.moi = false }; u.onscroll = () => { if (this.auto) { clearTimeout(att); att = setTimeout(() => this.auto = false, 140); return } lis() }; u.onclick = e => { const t = e.target.closest('li'); if (t) regle(+t.dataset.t) }; u.onkeydown = e => { const s = { ArrowRight: .5, ArrowLeft: -.5 }[e.key]; if (s) { e.preventDefault(); regle(this.h + s) } }; this.neuf = true },
    peint(h) { this.h = h; const z = document.querySelector('.regle'); if (!z) return; const u = z.querySelector('ul'), l = [...u.children], m = l.find(x => +x.dataset.t === h); l.forEach(x => x.classList.toggle('ici', x === m)); u.setAttribute('aria-valuenow', h); u.setAttribute('aria-valuetext', heure(h)); const i = TONS.findLastIndex(t => t[0] <= h), f = (h - 7) / 13; z.style.background = TONS[Math.max(0, i)][1]; z.querySelector('i').style.cssText = `left:${10 + f * 80}%;top:${40 - Math.sin(f * Math.PI) * 24}%`; if (!this.moi && m) { this.auto = !this.neuf; u.scrollTo({ left: m.offsetLeft + 88 - u.clientWidth / 2, behavior: this.neuf || calme ? 'auto' : 'smooth' }); if (this.auto) { clearTimeout(this.fin); this.fin = setTimeout(() => this.auto = false, 700) } this.neuf = false } }
  },
  merci: () => `<div class="arrive"><img src="images/apero.webp" alt="Des courses posées sur une nappe, au soleil du soir"></div>`
 },
 5: {
  panier: 'Dans votre sac', vide: 'Votre sac est vide', quand: 'Vous passez quand ?', qui: 'Au nom de qui ?',
  heure: {
    html: d => { const l = []; for (let v = d.de; v <= d.a; v += .5) l.push(v); const bloc = (t, f) => { const m = l.filter(f); return m.length ? `<h3>${t}</h3><div class="creneaux">${m.map(v => `<button data-c="${v}">${heure(v)}</button>`).join('')}</div>` : '' }; return `<div class="trajet" aria-hidden="true">${VOILIER}<i></i></div>` + bloc('Le matin', v => v < 12) + bloc('L’après-midi', v => v >= 12 && v < 17) + bloc('Le soir', v => v >= 17) },
    branche(regle) { document.querySelectorAll('[data-c]').forEach(b => b.onclick = () => regle(+b.dataset.c)) },
    peint(h, a, b) { document.querySelectorAll('[data-c]').forEach(x => { const o = +x.dataset.c === h; x.setAttribute('aria-pressed', o) }); const v = document.querySelector('.trajet .voilier'); if (v) v.style.left = `calc(${(h - a) / Math.max(.5, b - a)} * (100% - 74px))` }
  },
  merci: (c, n) => `<div class="arrive"><img src="images/arrivee.webp" alt="Le voilier arrive au phare" style="object-position:50% ${[0, 20, 45, 70][n]}%"></div>`
 }
};
const IMG = {}; const img = id => IMG[id] ||= Object.assign(new Image(), { src: `f/${id}.webp` });

// la commande passée : les courses flottent ensemble, de plus en plus haut
const flotte = (c, ids, n) => { if (!c) return; const t0 = performance.now(), va = () => { if (!c.isConnected) return; const d = net(c), g = c.getContext('2d'), W = c.width, H = c.height, t = calme ? 1 : (performance.now() - t0) / 1000, niv = H * [0, .36, .40, .46][n] * Math.min(1, .5 + t * .6); g.fillStyle = '#d8f1f0'; g.fillRect(0, 0, W, H); eau(c, niv, t, 12 * d, [BLEUS[0]]); const l = ids.slice(0, 6), z = Math.min(W / (l.length + .6) * 1.5, H * .5); l.forEach((id, i) => { const im = img(id); if (im.complete && im.width) { g.save(); g.translate((i + .8) / (l.length + .6) * W, H - niv - z * .1 + Math.sin(t * 1.5 + i * 2) * 7 * d); g.rotate(Math.sin(t + i * 3) * .14); g.drawImage(im, -z / 2, -z / 2, z, z); g.restore() } }); eau(c, niv - 10 * d, t + 3, 12 * d, BLEUS.slice(1)); requestAnimationFrame(va) }; va() };
