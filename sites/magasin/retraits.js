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
// le parasol vu de haut : son ombre tourne avec le soleil
const PARASOL = Array.from({ length: 10 }, (_, i) => { const a = i / 10 * 2 * Math.PI, b = (i + 1) / 10 * 2 * Math.PI, R = 58; return `<path d="M0 0L${(Math.cos(a) * R).toFixed(1)} ${(Math.sin(a) * R).toFixed(1)}A${R} ${R} 0 0 1 ${(Math.cos(b) * R).toFixed(1)} ${(Math.sin(b) * R).toFixed(1)}Z" fill="${i % 2 ? '#fff6e6' : '#ff5a3c'}"/>` }).join('') + '<circle r="5" fill="#0b3a4a"/>';
Object.assign(RETRAITS, {
 6: {
  panier: 'Le ticket', vide: 'Ticket vide', quand: 'À quelle heure ?', qui: 'À quel nom ?',
  heure: {
    html: d => `<div class="rouleau"><ul tabindex="0" role="slider" aria-label="Heure de retrait" aria-valuemin="${d.de}" aria-valuemax="${d.a}">${Array.from({ length: (d.a - d.de) * 2 + 1 }, (_, i) => `<li data-t="${d.de + i / 2}">${heure(d.de + i / 2)}</li>`).join('')}</ul></div>`,
    branche(regle) { const u = document.querySelector('.rouleau ul'), l = [...u.children]; let att; this.neuf = true; u.onscroll = () => { if (this.auto) { clearTimeout(att); att = setTimeout(() => this.auto = false, 140); return } const k = Math.max(0, Math.min(l.length - 1, Math.round(u.scrollTop / 70))); this.moi = true; regle(+l[k].dataset.t); this.moi = false }; u.onclick = e => { const t = e.target.closest('li'); if (t) regle(+t.dataset.t) }; u.onkeydown = e => { const s = { ArrowDown: .5, ArrowUp: -.5 }[e.key]; if (s) { e.preventDefault(); regle(this.h + s) } } },
    peint(h) { this.h = h; const u = document.querySelector('.rouleau ul'); if (!u) return; const l = [...u.children], k = l.findIndex(x => +x.dataset.t === h); l.forEach((x, i) => x.classList.toggle('ici', i === k)); u.setAttribute('aria-valuenow', h); u.setAttribute('aria-valuetext', heure(h)); if (!this.moi && k >= 0) { this.auto = !this.neuf; u.scrollTo({ top: k * 70, behavior: this.neuf || calme ? 'auto' : 'smooth' }); if (this.auto) { clearTimeout(this.fin); this.fin = setTimeout(() => this.auto = false, 700) } this.neuf = false } }
  },
  merci: (c) => `<div class="bon"><h3>N° ${c.no}</h3>${Object.entries(c.panier).slice(0, 6).map(([id, q]) => `<p><span>${P[id].nom}</span><span>${combien(P[id], q)}</span></p>`).join('')}<i class="code"></i></div>`
 },
 7: {
  panier: 'Votre panier', vide: 'Votre panier est vide', quand: 'Vous passez quand ?', qui: 'À quel nom ?',
  heure: {
    html: d => `<div class="sable"><svg viewBox="-195 -170 390 350" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g id="ombre"><ellipse cx="0" cy="-70" rx="50" ry="62" fill="#c98f4a" opacity=".55"/><path d="M-3 0V-60H3V0" fill="#c98f4a" opacity=".55"/></g><g transform="translate(-96 70) rotate(-14)"><rect x="-34" y="-58" width="68" height="116" rx="4" fill="#0f86b8"/><path d="M-34 -40H34M-34 40H34" stroke="#fff6e6" stroke-width="7"/></g><g transform="scale(.82)">${PARASOL}</g><g id="astre"><circle r="24" fill="#ffc62e"/><circle r="33" fill="none" stroke="#ffc62e" stroke-width="5" stroke-dasharray="4 13"/></g></svg><output></output><input type="range" min="${d.de}" max="${d.a}" step=".5" aria-label="Heure de retrait"></div>`,
    branche(regle) { const z = document.querySelector('.sable'), i = z.querySelector('input'); let t; const suis = e => { const r = z.getBoundingClientRect(); regle(8 + ((e.clientX - r.left) / r.width - .12) / .76 * 11) }; z.onpointerdown = e => { t = 1; try { z.setPointerCapture(e.pointerId) } catch {} suis(e) }; z.onpointermove = e => t && suis(e); z.onpointerup = z.onpointercancel = () => t = 0; i.oninput = () => regle(+i.value) },
    peint(h) { const z = document.querySelector('.sable'); if (!z) return; const f = (h - 8) / 11, x = -148 + f * 296, y = -58 - Math.sin(f * Math.PI) * 78, a = Math.atan2(x, -y) * 180 / Math.PI + 180, l = .75 + Math.abs(f - .5) * 1.5; z.querySelector('#astre').style.transform = `translate(${x}px,${y}px)`; z.querySelector('#ombre').style.transform = `rotate(${a}deg) scaleY(${l})`; z.querySelector('output').textContent = heure(h); const i = z.querySelector('input'); i.value = h; i.setAttribute('aria-valuetext', heure(h)) }
  },
  merci: (c, n) => `<div class="arrive"><svg viewBox="-195 -120 390 240" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g class="p" style="transform:translate(-60px,24px) rotate(${n * 24}deg)">${PARASOL}</g><g transform="translate(${[0, 170, 110, 56][n]} 34)"><path d="M-34 -44H34L30 46H-30Z" fill="#c98f4a"/><path d="M-16 -44C-16 -72 16 -72 16 -44" fill="none" stroke="#9a6a2f" stroke-width="5"/><circle cx="-12" cy="-52" r="13" fill="#e2331c"/><path d="M10 -46L30 -96" stroke="#d99b52" stroke-width="13" stroke-linecap="round"/></g></svg></div>`
 },
 8: {
  panier: 'Votre panier', vide: 'Votre panier est vide', quand: 'Allumez votre heure', qui: 'À quel nom ?',
  heure: {
    html: d => { const l = []; for (let v = d.de; v <= d.a; v += .5) l.push(v); return `<div class="immeuble">${l.map(v => `<button data-c="${v}">${heure(v)}</button>`).join('')}</div><div class="rue"></div>` },
    branche(regle) { document.querySelectorAll('.immeuble [data-c]').forEach(b => b.onclick = () => regle(+b.dataset.c)) },
    peint(h) { document.querySelectorAll('.immeuble [data-c]').forEach(x => x.setAttribute('aria-pressed', +x.dataset.c === h)) }
  },
  merci: (c, n) => `<div class="arrive n${n}"><p class="enseigne">${['', 'Reçu', 'On prépare', 'C’est prêt'][n]}</p></div>`
 }
});
// le panneau des départs : les palettes tournent jusqu'à la bonne heure
const palettes = t => [...t].map(c => `<i class="pal${c === ' ' ? ' vide' : ''}" data-c="${c}"><b>${c}</b></i>`).join('');
RETRAITS[9] = {
  panier: 'Votre panier', vide: 'Votre panier est vide', quand: 'Prochain retrait', qui: 'À quel nom ?',
  heure: {
    html: d => `<div class="gare"><div class="rang gros-rang" id="pal"></div><div class="rang petit-rang" aria-hidden="true">${palettes('À L’HEURE')}</div></div><input class="regle" type="range" min="${d.de}" max="${d.a}" step=".5" aria-label="Heure de retrait"><div class="bouts" aria-hidden="true"><span>${heure(d.de)}</span><span>${heure(d.a)}</span></div>`,
    branche(regle) { const i = document.querySelector('.regle'); i.oninput = () => regle(+i.value); this.vu = '' },
    peint(h) { const z = document.querySelector('#pal'); if (!z) return; const t = String(Math.floor(h)).padStart(2, '0') + ':' + (h % 1 ? '30' : '00'); if (!z.children.length) z.innerHTML = palettes(t); [...t].forEach((c, k) => { const p = z.children[k]; if (p.dataset.c === c) return; const S = '0123456789'; clearInterval(p.t); if (calme || c === ':') { p.dataset.c = c; p.firstChild.textContent = c; return } let n = Math.max(0, S.indexOf(p.firstChild.textContent)); p.dataset.c = c; p.t = setInterval(() => { n = (n + 1) % 10; p.firstChild.textContent = S[n]; p.classList.remove('tourne'); void p.offsetWidth; p.classList.add('tourne'); if (S[n] === c) clearInterval(p.t) }, 55) }); const i = document.querySelector('.regle'); i.value = h; i.setAttribute('aria-valuetext', heure(h)); z.setAttribute('aria-label', heure(h)); z.setAttribute('role', 'img') }
  },
  merci: (c, n) => `<div class="arrive gare"><div class="rang petit-rang">${palettes('N° ' + c.no)}</div><div class="rang petit-rang etat">${palettes(['', 'REÇUE    ', 'EN COURS ', 'PRÊTE    '][n])}</div></div>`
};
// le phare : son faisceau balaie la baie et s'arrête sur l'heure
RETRAITS[10] = {
  panier: 'Votre panier', vide: 'Votre panier est vide', quand: 'Éclairez votre heure', qui: 'À quel nom ?',
  heure: {
    html: d => { const n = []; for (let v = Math.ceil(d.de); v <= d.a; v++) n.push(v); return `<div class="baie"><svg viewBox="0 0 390 330" aria-hidden="true"><defs><linearGradient id="fais" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#ffe58a"/><stop offset="1" stop-color="#ffe58a" stop-opacity="0"/></linearGradient></defs><g id="faisceau"><path d="M-5 0L-44 -260H44L5 0Z" fill="url(#fais)"/></g>${n.map(v => { const [x, y] = polaire(v, 178); return `<text x="${x}" y="${y}" data-v="${v}">${v}</text>` }).join('')}<path d="M0 292Q50 276 100 292T200 292T300 292T400 292V330H0Z" fill="#0f5f8f"/><path d="M165 300Q195 270 225 300Z" fill="#0a2036"/><path d="M181 292L187 232H203L209 292Z" fill="#fff6e6"/><path d="M184.500 257L183 272H207L205.500 257ZM186.500 238L185.700 246H204.300L203.500 238Z" fill="#ff5a3c"/><rect x="186" y="220" width="18" height="12" fill="#ffe58a"/><path d="M183 220L195 208L207 220Z" fill="#ff5a3c"/></svg><output></output><input type="range" min="${d.de}" max="${d.a}" step=".5" aria-label="Heure de retrait"></div>` },
    branche(regle) { const z = document.querySelector('.baie'), i = z.querySelector('input'); let t; const suis = e => { const r = z.getBoundingClientRect(), k = 390 / r.width, x = (e.clientX - r.left) * k - 195, y = 226 - (e.clientY - r.top) * k; regle(13.5 + Math.atan2(x, Math.max(6, y)) / 1.3 * 6) }; z.onpointerdown = e => { t = 1; try { z.setPointerCapture(e.pointerId) } catch {} suis(e) }; z.onpointermove = e => t && suis(e); z.onpointerup = z.onpointercancel = () => t = 0; i.oninput = () => regle(+i.value) },
    peint(h) { const z = document.querySelector('.baie'); if (!z) return; z.querySelector('#faisceau').style.transform = `translate(195px,226px) rotate(${(h - 13.5) / 6 * 1.3 * 57.3}deg)`; z.querySelector('output').textContent = heure(h); z.querySelectorAll('text').forEach(x => x.classList.toggle('ici', Math.abs(+x.dataset.v - h) <= .5)); const i = z.querySelector('input'); i.value = h; i.setAttribute('aria-valuetext', heure(h)) }
  },
  merci: (c, n) => `<div class="arrive nuit n${n}"><svg viewBox="0 0 390 230" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g class="f"><path d="M0 -4L-420 -60V70L0 5Z" fill="#ffe58a"/></g><path d="M0 190Q50 174 100 190T200 190T300 190T400 190V230H0Z" fill="#0f5f8f"/><g class="b"><path d="M-30 0H34L24 20H-22Z" fill="#ff5a3c"/><path d="M3 -4V-72L42 -4ZM-3 -4V-58L-26 -4Z" fill="#fff6e6"/></g><path d="M296 194L304 100H326L334 194Z" fill="#fff6e6"/><path d="M301 138L299 160H331L329 138Z" fill="#ff5a3c"/><rect x="302" y="82" width="26" height="18" fill="#ffe58a"/><path d="M298 82L315 66L332 82Z" fill="#ff5a3c"/></svg></div>`
};
// le camembert : un cadran de douze parts, on coupe à son heure
const PART = (a, b, r) => { const p = x => `${(Math.sin(x * Math.PI / 180) * r).toFixed(1)} ${(-Math.cos(x * Math.PI / 180) * r).toFixed(1)}`; return `M0 0L${p(a)}A${r} ${r} 0 ${b - a > 180 ? 1 : 0} 1 ${p(b)}Z` };
const FROMAGE = '<g class="reste"><path d="' + PART(15, 345, 118) + '" fill="#e9dcc0" transform="translate(0,9)"/><path d="' + PART(15, 345, 118) + '" fill="#fffaf0" stroke="#e9dcc0" stroke-width="3"/><path d="M-60 -40q14 -10 26 2M20 60q16 -8 30 4M-70 40q10 10 24 4M60 -30q12 6 10 20M-10 84q12 6 22 -2" fill="none" stroke="#eadfc6" stroke-width="6" stroke-linecap="round"/></g><g class="part"><path d="' + PART(-15, 15, 118) + '" fill="#e2a93b" transform="translate(0,9)"/><path d="' + PART(-15, 15, 118) + '" fill="#ffe08a" stroke="#fffaf0" stroke-width="5"/><circle cx="-6" cy="-84" r="5" fill="#f2c45c"/><circle cx="9" cy="-62" r="3.500" fill="#f2c45c"/></g>';
RETRAITS[12] = {
  panier: 'Votre panier', vide: 'Votre panier est vide', quand: 'Coupez à votre heure', qui: 'À quel nom ?',
  heure: {
    html: d => `<div class="fromage"><svg viewBox="-170 -170 340 340" aria-hidden="true">${[...Array(12)].map((_, i) => `<text x="${(Math.sin(i * Math.PI / 6) * 150).toFixed(1)}" y="${(7 - Math.cos(i * Math.PI / 6) * 150).toFixed(1)}" data-i="${i}">${i || 12}</text>`).join('')}<g id="meule">${FROMAGE}</g></svg><output></output><input type="range" min="${d.de}" max="${d.a}" step=".5" aria-label="Heure de retrait"></div>`,
    branche(regle) { const z = document.querySelector('.fromage'), i = z.querySelector('input'), a = +i.min, b = +i.max; let t; const suis = e => { const r = z.querySelector('svg').getBoundingClientRect(), v = ((Math.atan2(e.clientX - r.left - r.width / 2, r.top + r.height / 2 - e.clientY) / Math.PI * 6) + 12) % 12, h = +i.value; let m = null; for (const x of [v, v + 12]) { const y = Math.round(x * 2) / 2; if (y >= a && y <= b && (m === null || Math.abs(y - h) < Math.abs(m - h))) m = y } if (m !== null) regle(m) }; z.onpointerdown = e => { t = 1; try { z.setPointerCapture(e.pointerId) } catch {} suis(e) }; z.onpointermove = e => t && suis(e); z.onpointerup = z.onpointercancel = () => t = 0; i.oninput = () => regle(+i.value) },
    peint(h) { const z = document.querySelector('.fromage'); if (!z) return; const m = z.querySelector('#meule'), v = h * 30, a = z.a ?? v, n = a + ((v - a) % 360 + 540) % 360 - 180; z.a = n; m.style.transform = `rotate(${n}deg)`; z.querySelector('output').textContent = heure(h); z.querySelectorAll('text').forEach(x => x.classList.toggle('ici', +x.dataset.i === Math.floor(h) % 12)); const i = z.querySelector('input'); i.value = h; i.setAttribute('aria-valuetext', heure(h)) }
  },
  merci: (c, n) => `<div class="arrive plateau n${n}"><svg viewBox="-170 -140 340 270" aria-hidden="true"><rect x="-160" y="-126" width="320" height="250" rx="30" fill="#c98a4e"/><path d="M-160 -60H160M-160 10H160M-160 76H160" stroke="#b87a40" stroke-width="3"/><g transform="translate(0,-2) scale(.92)">${FROMAGE}</g></svg></div>`
};
// la carte postale : on tourne la roue du tampon, le cachet marque l'heure
const CACHET = '<svg class="cachet13" viewBox="0 0 220 120" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="3.500"><circle cx="60" cy="60" r="52"/><circle cx="60" cy="60" r="38"/><path d="M116 34q12-9 24 0t24 0 24 0 24 0M118 52q12-9 24 0t24 0 24 0 22 0M118 70q12-9 24 0t24 0 24 0 22 0M116 88q12-9 24 0t24 0 24 0 24 0"/></g><text x="60" y="68" text-anchor="middle" fill="currentColor"></text></svg>';
RETRAITS[13] = {
  panier: 'Votre panier', vide: 'Votre panier est vide', quand: 'Tamponnez votre heure', qui: 'À quel nom ?',
  heure: {
    html: d => { const n = []; for (let v = d.de; v <= d.a; v += .5) n.push(v); return `<div class="tampon"><div class="roue"><div class="tambour">${n.map((v, i) => `<span data-v="${v}" style="--i:${i}">${heure(v)}</span>`).join('')}</div></div><input type="range" min="${d.de}" max="${d.a}" step=".5" aria-label="Heure de retrait"></div>` },
    branche(regle) { const z = document.querySelector('.tampon'), i = z.querySelector('input'); let t = null; z.onpointerdown = e => { t = { y: e.clientY, h: +i.value }; try { z.setPointerCapture(e.pointerId) } catch {} }; z.onpointermove = e => { if (t) regle(Math.min(+i.max, Math.max(+i.min, t.h - (e.clientY - t.y) / 44 * .5))) }; z.onpointerup = z.onpointercancel = () => t = null; i.oninput = () => regle(+i.value) },
    peint(h) { const z = document.querySelector('.tampon'); if (!z) return; const i = z.querySelector('input'); z.querySelector('.tambour').style.setProperty('--n', (h - i.min) * 2); z.querySelectorAll('span').forEach(x => { x.classList.toggle('ici', +x.dataset.v === h); x.style.visibility = Math.abs(+x.dataset.v - h) > 2 ? 'hidden' : '' }); i.value = h; i.setAttribute('aria-valuetext', heure(h)) }
  },
  merci: (c, n) => `<div class="arrive carte n${n}"><div class="vue"></div><div class="dos"><p>${['', 'Bien reçue !', 'On remplit le sac.', 'C’est prêt, venez !'][n]}</p><img src="f/bouee.webp" alt="">${CACHET.replace('></text>', '>' + c.no + '</text>')}</div></div>`
};
// la radio : on tourne le bouton, l'aiguille s'arrête sur l'heure
RETRAITS[14] = {
  panier: 'Votre panier', vide: 'Votre panier est vide', quand: 'Réglez votre heure', qui: 'À quel nom ?',
  heure: {
    html: d => { const n = []; const pas = d.a - d.de < 3 ? .5 : 1; for (let v = pas < 1 ? d.de : Math.ceil(d.de); v <= d.a; v += pas) n.push(v); return `<div class="radio" data-de="${d.de}" data-a="${d.a}"><div class="cadran14">${n.map(v => `<span style="--x:${(v - d.de) / Math.max(.5, d.a - d.de)}">${n.length > 8 && (v - n[0]) % 2 ? '' : v % 1 ? Math.floor(v) + 'h30' : v}</span>`).join('')}<i></i></div><div class="bas14"><output></output><b class="bouton14"></b></div><input type="range" min="${d.de}" max="${d.a}" step=".5" aria-label="Heure de retrait"></div>` },
    branche(regle) { const z = document.querySelector('.radio'), i = z.querySelector('input'), a = +i.min, b = +i.max, c = z.querySelector('.cadran14'), k = z.querySelector('.bouton14'); let t = null; const suis = e => { const r = c.getBoundingClientRect(); regle(a + Math.min(1, Math.max(0, (e.clientX - r.left - 36) / (r.width - 72))) * (b - a)) }, an = e => { const r = k.getBoundingClientRect(); return Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2) }; c.onpointerdown = e => { t = 'c'; try { c.setPointerCapture(e.pointerId) } catch {} suis(e) }; c.onpointermove = e => t === 'c' && suis(e); k.onpointerdown = e => { t = { a: an(e), h: +i.value }; try { k.setPointerCapture(e.pointerId) } catch {} }; k.onpointermove = e => { if (!t?.h) return; const x = an(e), d = Math.atan2(Math.sin(x - t.a), Math.cos(x - t.a)); t.a = x; t.h = Math.min(b, Math.max(a, t.h + d * 1.2)); regle(t.h) }; c.onpointerup = c.onpointercancel = k.onpointerup = k.onpointercancel = () => t = null; i.oninput = () => regle(+i.value) },
    peint(h) { const z = document.querySelector('.radio'); if (!z) return; const a = +z.dataset.de, b = +z.dataset.a; z.style.setProperty('--p', (h - a) / Math.max(.5, b - a)); z.style.setProperty('--r', (h - a) * 48 + 'deg'); z.querySelector('output').textContent = heure(h); const i = z.querySelector('input'); i.value = h; i.setAttribute('aria-valuetext', heure(h)) }
  },
  merci: (c, n) => `<div class="arrive onde n${n}"><div class="barres">${[...Array(21)].map((_, i) => `<i style="--i:${i};--h:${(30 + Math.abs(Math.sin(i * 1.7)) * 70).toFixed(0)}%"></i>`).join('')}</div><p>${['', 'Message reçu', 'On prépare', 'C’est prêt'][n]}</p></div>`
};
// l'ascenseur : chaque heure est un étage, les portes s'ouvrent quand le sac est prêt
RETRAITS[15] = {
  panier: 'Votre panier', vide: 'Votre panier est vide', quand: 'Quel étage ?', qui: 'À quel nom ?',
  heure: {
    html: d => { const n = []; for (let v = d.de; v <= d.a; v += d.a - d.de > 8 ? 1 : .5) n.push(v); return `<div class="ascenseur"><output></output><div class="etages">${n.map(v => `<button type="button" data-v="${v}" aria-label="${heure(v)}">${heure(v).replace(/ /g, '')}</button>`).join('')}</div></div>` },
    branche(regle) { document.querySelector('.etages').onclick = e => { const b = e.target.closest('button'); if (b) regle(+b.dataset.v) } },
    peint(h) { const z = document.querySelector('.ascenseur'); if (!z) return; const o = z.querySelector('output'), a = +(o.dataset.h || h); o.dataset.h = h; o.innerHTML = `<i class="${h < a ? 'desc' : ''}"></i>${heure(h)}`; z.querySelectorAll('button').forEach(b => b.classList.toggle('ici', +b.dataset.v === h)) }
  },
  merci: (c, n) => `<div class="arrive cabine n${n}"><div class="fond15">${Object.keys(c.panier).slice(0, 3).map(i => `<img src="f/${i}.webp" alt="">`).join('')}</div><div class="porte g"></div><div class="porte d"></div><p>${['', '1', '2', '3'][n]}<small>/3</small></p></div>`
};
// la montgolfière : plus elle monte, plus il est tard ; elle se pose quand le sac est prêt
const BALLON = '<svg viewBox="0 0 120 170"><path d="M60 4C24 4 6 30 6 58c0 32 32 50 40 70h28c8-20 40-38 40-70C114 30 96 4 60 4z" fill="#ff5a3c"/><path d="M60 4C44 4 34 30 34 58c0 32 12 50 16 70h20c4-20 16-38 16-70C86 30 76 4 60 4z" fill="#ffd15c"/><path d="M60 4c-6 0-11 26-11 54 0 32 5 50 6 70h10c1-20 6-38 6-70C71 30 66 4 60 4z" fill="#fff6e4"/><path d="M47 128l5 16M73 128l-5 16" stroke="#5b3a29" stroke-width="2"/><path d="M48 143h24l-3 21q-9 4-18 0z" fill="#b0713f"/><path d="M47 143h26v5H47z" fill="#7d4a28"/></svg>';
RETRAITS[16] = {
  panier: 'Votre panier', vide: 'Votre panier est vide', quand: 'Montez jusqu’à votre heure', qui: 'À quel nom ?',
  heure: {
    html: d => { const n = []; for (let v = Math.ceil(d.de); v <= d.a; v += d.a - d.de > 6 ? 2 : 1) n.push(v); return `<div class="vol16" data-de="${d.de}" data-a="${d.a}"><i class="nu1"></i><i class="nu2"></i>${n.map(v => `<span style="--y:${(v - d.de) / Math.max(.5, d.a - d.de)}">${v} h</span>`).join('')}<div class="ballon">${BALLON}</div><output></output><input type="range" min="${d.de}" max="${d.a}" step=".5" aria-label="Heure de retrait"></div>` },
    branche(regle) { const z = document.querySelector('.vol16'), i = z.querySelector('input'), a = +i.min, b = +i.max; let t = 0; const suis = e => { const r = z.getBoundingClientRect(); regle(a + Math.min(1, Math.max(0, (r.bottom - 74 - e.clientY) / (r.height - 148))) * (b - a)) }; z.onpointerdown = e => { t = 1; try { z.setPointerCapture(e.pointerId) } catch {} suis(e) }; z.onpointermove = e => t && suis(e); z.onpointerup = z.onpointercancel = () => t = 0; i.oninput = () => regle(+i.value) },
    peint(h) { const z = document.querySelector('.vol16'); if (!z) return; const a = +z.dataset.de, b = +z.dataset.a, j = Math.min(1, Math.max(0, (h - 7.5) / 12)); z.style.setProperty('--p', (h - a) / Math.max(.5, b - a)); const c = [[255, 214, 170], [140, 210, 255], [120, 196, 250], [255, 170, 120], [70, 62, 130]], u = j * 4, k = Math.min(3, Math.floor(u)), f = u - k, m = c[k].map((v, q) => Math.round(v + (c[k + 1][q] - v) * f)); z.style.setProperty('--ciel', `rgb(${m})`); z.classList.toggle('soir', j > .86); z.querySelector('output').textContent = heure(h); const i = z.querySelector('input'); i.value = h; i.setAttribute('aria-valuetext', heure(h)) }
  },
  merci: (c, n) => `<div class="arrive pose16 n${n}"><i class="colline"></i><div class="ballon">${BALLON}</div>${Object.keys(c.panier).slice(0, 3).map((i, k) => `<img style="--k:${k}" src="f/${i}.webp" alt="">`).join('')}</div>`
};
// le grille-pain : on baisse la manette jusqu'à son heure, la tartine saute quand c'est prêt
const TOAST = '<svg class="tartine" viewBox="0 0 100 96"><path d="M14 36C2 26 8 4 30 4h40c22 0 28 22 16 32v52q0 6-6 6H20q-6 0-6-6z" fill="#c07a35"/><path d="M21 34C12 26 16 11 31 11h38c15 0 19 15 10 23v50q0 3-3 3H24q-3 0-3-3z" fill="#f3cd8b"/><path d="M50 66c-14-10-19-16-19-23 0-9 13-12 19-3 6-9 19-6 19 3 0 7-5 13-19 23z" fill="#c07a35"/></svg>';
RETRAITS[17] = {
  panier: 'Votre panier', vide: 'Votre panier est vide', quand: 'Chaud pour quelle heure ?', qui: 'À quel nom ?',
  heure: {
    html: d => `<div class="grille17" data-de="${d.de}" data-a="${d.a}">${TOAST}<div class="corps17"><output></output><div class="fente17"><b class="manette17"></b></div><small>Baissez la manette</small></div><input type="range" min="${d.de}" max="${d.a}" step=".5" aria-label="Heure de retrait"></div>`,
    branche(regle) { const z = document.querySelector('.grille17'), i = z.querySelector('input'), f = z.querySelector('.fente17'), a = +i.min, b = +i.max; let t = 0; const suis = e => { const r = f.getBoundingClientRect(); regle(a + Math.min(1, Math.max(0, (e.clientY - r.top - 20) / (r.height - 40))) * (b - a)) }; z.onpointerdown = e => { t = 1; try { z.setPointerCapture(e.pointerId) } catch {} suis(e) }; z.onpointermove = e => t && suis(e); z.onpointerup = z.onpointercancel = () => t = 0; i.oninput = () => regle(+i.value) },
    peint(h) { const z = document.querySelector('.grille17'); if (!z) return; const a = +z.dataset.de, b = +z.dataset.a; z.style.setProperty('--p', (h - a) / Math.max(.5, b - a)); z.querySelector('output').textContent = heure(h); const i = z.querySelector('input'); i.value = h; i.setAttribute('aria-valuetext', heure(h)) }
  },
  merci: (c, n) => `<div class="arrive chaud17 n${n}">${TOAST}<div class="corps17"><i></i><i></i><i></i></div></div>`
};
// le tramway : chaque arrêt est une heure
const TRAM = '<svg class="tram18" viewBox="0 0 120 78"><path d="M60 2v12M46 2h28" stroke="#1d2a4a" stroke-width="3"/><rect x="6" y="14" width="108" height="50" rx="13" fill="#f04e37"/><path d="M6 44h108v7a13 13 0 0 1-13 13H19A13 13 0 0 1 6 51z" fill="#fff3df"/><g fill="#bfe8ff"><rect x="15" y="22" width="20" height="17" rx="4"/><rect x="40" y="22" width="17" height="17" rx="4"/><rect x="62" y="22" width="17" height="17" rx="4"/><rect x="84" y="22" width="21" height="17" rx="4"/></g><circle cx="107" cy="53" r="4" fill="#ffd15c"/><circle cx="32" cy="67" r="8" fill="#1d2a4a"/><circle cx="88" cy="67" r="8" fill="#1d2a4a"/><circle cx="32" cy="67" r="3" fill="#8fa0c4"/><circle cx="88" cy="67" r="3" fill="#8fa0c4"/></svg>', VOIE = 'M46 292H246Q300 292 300 246T246 200H96Q42 200 42 154T96 108H246Q300 108 300 70T256 40H60';
RETRAITS[18] = {
  panier: 'Votre panier', vide: 'Votre panier est vide', quand: 'Vous descendez où ?', qui: 'À quel nom ?',
  heure: {
    html: d => `<div class="ligne18"><svg viewBox="0 0 342 330" data-de="${d.de}" data-a="${d.a}"><path d="${VOIE}" class="voie"/><path d="${VOIE}" class="fait"/><g class="arrets"></g><g class="rame"><g transform="scale(.66) translate(-60 -74)">${TRAM.replace('class="tram18" ', 'width="120" height="78" ')}</g></g></svg><input type="range" min="${d.de}" max="${d.a}" step=".5" aria-label="Heure de retrait"></div>`,
    branche(regle) { const z = document.querySelector('.ligne18'), s = z.querySelector('svg'), i = z.querySelector('input'), v = s.querySelector('.voie'), a = +i.min, b = +i.max, l = v.getTotalLength(), pts = [...Array(121)].map((_, i) => v.getPointAtLength(l * i / 120)), n = Math.round((b - a) * 2) || 1; let t = 0;
      s.querySelector('.arrets').innerHTML = [...Array(n + 1)].map((_, i) => { const h = a + i / 2, p = v.getPointAtLength(l * i / n), g = n < 6 || h % (n > 14 ? 2 : 1) === 0; return `<circle cx="${p.x}" cy="${p.y}" r="${g ? 8 : 4}"/>${g ? `<text x="${p.x}" y="${p.y + 27}">${h % 1 ? Math.floor(h) + ' h 30' : h + ' h'}</text>` : ''}` }).join('');
      const suis = e => { const r = s.getBoundingClientRect(), k = 342 / r.width, x = (e.clientX - r.left) * k, y = (e.clientY - r.top) * k + (t === 2 ? 16 : 0); let m = 1e9, j = 0; const u = (+i.value - a) / ((b - a) || 1) * 120; pts.forEach((p, i) => { const q = Math.hypot(p.x - x, p.y - y) + (t === 2 ? Math.abs(i - u) * .5 : 0); if (q < m) { m = q; j = i } }); regle(a + j / 120 * (b - a)) }; s.onpointerdown = e => { t = 1; try { s.setPointerCapture(e.pointerId) } catch {} suis(e) }; s.onpointermove = e => { if (t) { t = 2; suis(e) } }; s.onpointerup = s.onpointercancel = () => t = 0; i.oninput = () => regle(+i.value) },
    peint(h) { const z = document.querySelector('.ligne18'); if (!z) return; const s = z.querySelector('svg'), a = +s.dataset.de, b = +s.dataset.a, v = s.querySelector('.fait'), l = v.getTotalLength(), r = s.querySelector('.rame'), but = l * (h - a) / ((b - a) || 1); let x = +(r.dataset.x ?? but); const pose = () => { const p = v.getPointAtLength(x); r.dataset.x = x; r.setAttribute('transform', `translate(${p.x} ${p.y})`); v.style.strokeDasharray = `${x} ${l}` }; cancelAnimationFrame(this.v); const f = () => { x += (but - x) * (matchMedia('(prefers-reduced-motion:reduce)').matches ? 1 : .2); if (Math.abs(but - x) < .5) x = but; else this.v = requestAnimationFrame(f); pose() }; f(); const i = z.querySelector('input'); i.value = h; i.setAttribute('aria-valuetext', heure(h)) }
  },
  merci: (c, n) => `<div class="arrive quai18 n${n}"><i class="abri"></i>${TRAM}<b></b>${Object.keys(c.panier).slice(0, 3).map((i, k) => `<img style="--k:${k}" src="f/${i}.webp" alt="">`).join('')}</div>`
};
// le sablier : on fait couler le sable jusqu'à son heure
let nSable = 0; const SABLIER = () => { const i = 'sb' + ++nSable; return `<svg class="sablier" viewBox="0 0 200 270"><defs><clipPath id="${i}h"><path d="M44 28h112c0 58-48 74-50 104H94C92 102 44 86 44 28z"/></clipPath><clipPath id="${i}b"><path d="M94 138h12c2 30 50 46 50 104H44c0-58 48-74 50-104z"/></clipPath></defs><path d="M40 24h120c0 64-48 80-48 111s48 47 48 111H40c0-64 48-80 48-111S40 88 40 24z" fill="#ffffffb0" stroke="#16324f" stroke-width="5"/><g clip-path="url(#${i}h)"><path class="shaut" d="M30 0q70 16 140 0v140H30z" fill="#ffb53d"/></g><g clip-path="url(#${i}b)"><path class="sbas" d="M20 34Q100-26 180 34v120H20z" fill="#ffb53d"/></g><path class="filet" d="M100 128v112" stroke="#ffb53d" stroke-width="5" stroke-linecap="round"/><path d="M58 50c4 22 14 32 22 42" stroke="#fff" stroke-width="7" stroke-linecap="round" fill="none"/><rect x="24" y="6" width="152" height="22" rx="8" fill="#e8553f"/><rect x="24" y="242" width="152" height="22" rx="8" fill="#e8553f"/></svg>` };
RETRAITS[19] = {
  panier: 'Votre panier', vide: 'Votre panier est vide', quand: 'Laissez couler', qui: 'À quel nom ?',
  heure: {
    html: d => `<div class="temps19" data-de="${d.de}" data-a="${d.a}">${SABLIER()}<div><output></output><small>Glissez le sable vers le bas</small></div><input type="range" min="${d.de}" max="${d.a}" step=".5" aria-label="Heure de retrait"></div>`,
    branche(regle) { const z = document.querySelector('.temps19'), i = z.querySelector('input'), a = +i.min, b = +i.max; let t = null; z.onpointerdown = e => { t = { y: e.clientY, h: +i.value }; try { z.setPointerCapture(e.pointerId) } catch {} }; z.onpointermove = e => { if (t) regle(Math.min(b, Math.max(a, t.h + (e.clientY - t.y) / 190 * Math.max(2, b - a)))) }; z.onpointerup = z.onpointercancel = () => t = null; i.oninput = () => regle(+i.value) },
    peint(h) { const z = document.querySelector('.temps19'); if (!z) return; const a = +z.dataset.de, b = +z.dataset.a; z.style.setProperty('--p', (h - a) / Math.max(.5, b - a)); z.querySelector('output').textContent = heure(h); const i = z.querySelector('input'); i.value = h; i.setAttribute('aria-valuetext', heure(h)) }
  },
  merci: (c, n) => `<div class="arrive sable19 n${n}">${SABLIER()}${Object.keys(c.panier).slice(0, 2).map((i, k) => `<img style="--k:${k}" src="f/${i}.webp" alt="">`).join('')}</div>`
};
// le téléphone à cadran : chaque trou est une heure, le cadran tourne et revient
RETRAITS[20] = {
  panier: 'Votre panier', vide: 'Votre panier est vide', quand: 'Composez votre heure', qui: 'À quel nom ?',
  heure: {
    html: d => { const l = [], pas = d.a - d.de > 5.5 ? 1 : .5; for (let v = pas < 1 ? d.de : Math.ceil(d.de); v <= d.a; v += pas) l.push(v); const n = l.length, T = 46, e = Math.min(26, 266 / Math.max(1, n - 1)); return `<div class="tel20"><div class="roue20">${l.map((v, i) => `<button type="button" data-v="${v}" data-i="${i}" style="--a:${T - 90 - i * e}deg;${n > 11 ? '--t:42px;' : ''}" aria-label="${heure(v)}">${v % 1 ? Math.floor(v) + '<small>30</small>' : v}</button>`).join('')}</div><i class="butee20"></i><output></output></div>` },
    branche(regle) { const z = document.querySelector('.tel20'), r = z.querySelector('.roue20'), c = matchMedia('(prefers-reduced-motion:reduce)').matches; r.onclick = e => { const b = e.target.closest('button'); if (!b) return; const n = 70 + +b.dataset.i * 20; regle(+b.dataset.v); if (!c) r.animate([{ rotate: '0deg' }, { rotate: n + 'deg', offset: .45, easing: 'cubic-bezier(.4,0,.6,1)' }, { rotate: '0deg' }], { duration: 500 + n * 2.6, easing: 'cubic-bezier(.3,0,.5,1)' }) } },
    peint(h) { const z = document.querySelector('.tel20'); if (!z) return; z.querySelector('output').textContent = heure(h); z.querySelectorAll('button').forEach(b => b.classList.toggle('ici', +b.dataset.v === h)) }
  },
  merci: (c, n) => `<div class="arrive sonne20 n${n}"><svg viewBox="0 0 220 170"><g class="combine"><path d="M22 52Q24 14 110 14T198 52v12q0 6-6 6h-30q-6 0-6-6V52q-14-8-46-8t-46 8v12q0 6-6 6H28q-6 0-6-6z" fill="#fff3e2"/></g><path d="M62 62h20v10h56V62h20l26 82q3 14-12 14H48q-15 0-12-14z" fill="#ff5f45"/><circle cx="110" cy="112" r="31" fill="#fff3e2"/><circle cx="110" cy="112" r="13" fill="#ff5f45"/><g fill="#3a1420"><circle cx="110" cy="90" r="4.500"/><circle cx="129" cy="101" r="4.500"/><circle cx="129" cy="123" r="4.500"/><circle cx="110" cy="134" r="4.500"/><circle cx="91" cy="123" r="4.500"/><circle cx="91" cy="101" r="4.500"/></g></svg><p>${['', 'Bien reçu.', 'On s’en occupe.', 'Dring ! C’est prêt.'][n]}</p></div>`
};
// l'éphéméride : une page par heure, on l'arrache pour passer à la suivante
RETRAITS[21] = {
  panier: 'Votre panier', vide: 'Votre panier est vide', quand: 'Arrachez la page', qui: 'À quel nom ?',
  heure: {
    html: d => `<div class="bloc21" data-de="${d.de}" data-a="${d.a}"><i></i><i></i><div class="page21"><small></small><output></output><em>Tirez vers le bas</em></div><input type="range" min="${d.de}" max="${d.a}" step=".5" aria-label="Heure de retrait"></div>`,
    branche(regle) { const z = document.querySelector('.bloc21'), p = z.querySelector('.page21'), i = z.querySelector('input'), a = +i.min, b = +i.max, calme = matchMedia('(prefers-reduced-motion:reduce)').matches; let t = null; const arrache = s => { const h = +i.value + s * .5; if (h > b || h < a) return; if (!calme && s > 0) { const c = p.cloneNode(true); c.classList.add('part21'); z.append(c); c.animate([{ transform: p.style.transform || 'none' }, { transform: 'translate(60px,380px) rotate(38deg)', opacity: 0 }], { duration: 620, easing: 'cubic-bezier(.4,0,.8,.6)' }).onfinish = () => c.remove() } p.style.transform = ''; regle(h) };
      p.onpointerdown = e => { t = { x: e.clientX, y: e.clientY }; try { p.setPointerCapture(e.pointerId) } catch {} }; p.onpointermove = e => { if (t) { const y = Math.max(-20, e.clientY - t.y); p.style.transform = `translateY(${y * .7}px) rotate(${y * .06}deg)` } }; p.onpointerup = e => { if (!t) return; const y = e.clientY - t.y; t = null; if (y > 34 || Math.abs(y) < 7) arrache(1); else if (y < -34) arrache(-1); p.style.transform = '' }; p.onpointercancel = () => { t = null; p.style.transform = '' }; i.oninput = () => regle(+i.value) },
    peint(h) { const z = document.querySelector('.bloc21'); if (!z) return; z.querySelector('.page21 small').textContent = h < 12 ? 'Matin' : h < 18 ? 'Après-midi' : 'Soir'; z.querySelector('.page21 output').innerHTML = `${Math.floor(h)}<sup>h${h % 1 ? '30' : ''}</sup>`; z.querySelector('.page21').dataset.m = h < 12 ? 'matin' : h < 18 ? 'jour' : 'soir'; z.querySelector('.page21 em').textContent = h >= +z.dataset.a ? 'Dernière page' : 'Tirez vers le bas'; const i = z.querySelector('input'); i.value = h; i.setAttribute('aria-valuetext', heure(h)) }
  },
  merci: (c, n) => `<div class="arrive note21 n${n}"><div class="page21"><small>Votre commande</small><ul>${['Reçue', 'Préparée', 'Prête'].map((x, i) => `<li class="${i < n ? 'fait' : ''}">${x}<svg viewBox="0 0 40 30"><path d="M4 16l11 10L37 3"/></svg></li>`).join('')}</ul></div></div>`
};
// la bougie : elle fond jusqu'à l'heure choisie
const FLAMME = '<span class="flamme22"><i></i></span>';
RETRAITS[22] = {
  panier: 'Votre panier', vide: 'Votre panier est vide', quand: 'La bougie fond jusqu’à…', qui: 'À quel nom ?',
  heure: {
    html: d => { const n = []; const p = d.a - d.de > 6 ? 2 : d.a - d.de > 2 ? 1 : .5; for (let v = p < 1 ? d.de : Math.ceil(d.de); v <= d.a; v += p) n.push(v); return `<div class="cire22" data-de="${d.de}" data-a="${d.a}"><div class="regle22">${n.map(v => `<span style="--y:${(v - d.de) / Math.max(.5, d.a - d.de)}">${v % 1 ? Math.floor(v) + ' h 30' : v + ' h'}</span>`).join('')}</div><div class="bougie22">${FLAMME}</div><output></output><input type="range" min="${d.de}" max="${d.a}" step=".5" aria-label="Heure de retrait"></div>` },
    branche(regle) { const z = document.querySelector('.cire22'), i = z.querySelector('input'), a = +i.min, b = +i.max; let t = 0; const suis = e => { const r = z.getBoundingClientRect(); regle(a + Math.min(1, Math.max(0, (e.clientY - r.top - 84) / (r.height - 138))) * (b - a)) }; z.onpointerdown = e => { t = 1; try { z.setPointerCapture(e.pointerId) } catch {} suis(e) }; z.onpointermove = e => t && suis(e); z.onpointerup = z.onpointercancel = () => t = 0; i.oninput = () => regle(+i.value) },
    peint(h) { const z = document.querySelector('.cire22'); if (!z) return; const a = +z.dataset.de, b = +z.dataset.a; z.style.setProperty('--p', (h - a) / Math.max(.5, b - a)); z.querySelector('output').textContent = heure(h); const i = z.querySelector('input'); i.value = h; i.setAttribute('aria-valuetext', heure(h)) }
  },
  merci: (c, n) => `<div class="arrive lueur22 n${n}">${[0, 1, 2].map(i => `<div class="bougie22 b${i}${i < n ? ' feu' : ''}">${FLAMME}</div>`).join('')}</div>`
};
// l'ancre : on la descend jusqu'à son heure ; la caisse remonte quand le sac est prêt
const BATEAU = '<svg class="bat23" viewBox="0 0 150 120"><path d="M72 8v72" stroke="#123b5c" stroke-width="5"/><path d="M78 12q48 30 44 62H78z" fill="#fff"/><path d="M66 22q-36 26-38 52h38z" fill="#ff6b4a"/><path d="M12 82h126q-10 30-34 30H42Q20 112 12 82z" fill="#123b5c"/><path d="M12 82h126l-3 9H15z" fill="#ffd15c"/></svg>', ANCRE = '<svg class="anc23" viewBox="0 0 60 70"><g fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"><circle cx="30" cy="10" r="6"/><path d="M30 16v46M18 26h24M6 42q2 20 24 20t24-20M2 48l4-7 7 4M58 48l-4-7-7 4"/></g></svg>';
RETRAITS[23] = {
  panier: 'Votre panier', vide: 'Votre panier est vide', quand: 'Jetez l’ancre', qui: 'À quel nom ?',
  heure: {
    html: d => { const n = [], p = d.a - d.de > 6 ? 2 : d.a - d.de > 2 ? 1 : .5; for (let v = p < 1 ? d.de : Math.ceil(d.de); v <= d.a; v += p) n.push(v); return `<div class="mer23" data-de="${d.de}" data-a="${d.a}">${BATEAU}<div class="eau23">${n.map(v => `<span style="--y:${(v - d.de) / Math.max(.5, d.a - d.de)}">${v % 1 ? Math.floor(v) + ' h 30' : v + ' h'}</span>`).join('')}<i class="corde23"></i><div class="bout23">${ANCRE}</div><output></output></div><input type="range" min="${d.de}" max="${d.a}" step=".5" aria-label="Heure de retrait"></div>` },
    branche(regle) { const z = document.querySelector('.mer23'), w = z.querySelector('.eau23'), i = z.querySelector('input'), a = +i.min, b = +i.max; let t = 0; const suis = e => { const r = w.getBoundingClientRect(); regle(a + Math.min(1, Math.max(0, (e.clientY - r.top - 50) / (r.height - 92))) * (b - a)) }; z.onpointerdown = e => { t = 1; try { z.setPointerCapture(e.pointerId) } catch {} suis(e) }; z.onpointermove = e => t && suis(e); z.onpointerup = z.onpointercancel = () => t = 0; i.oninput = () => regle(+i.value) },
    peint(h) { const z = document.querySelector('.mer23'); if (!z) return; const a = +z.dataset.de, b = +z.dataset.a; z.style.setProperty('--p', (h - a) / Math.max(.5, b - a)); z.querySelector('output').textContent = heure(h); const i = z.querySelector('input'); i.value = h; i.setAttribute('aria-valuetext', heure(h)) }
  },
  merci: (c, n) => `<div class="arrive remonte23 n${n}">${BATEAU}<div class="eau23"><i class="corde23"></i><div class="caisse23">${Object.keys(c.panier).slice(0, 3).map(i => `<img src="f/${i}.webp" alt="">`).join('')}</div></div></div>`
};
// le cerf-volant : plus on lâche de fil, plus l'heure est tardive ; il revient avec le sac quand c'est prêt
const VOLANT = '<g class="cv24"><path d="M0-46 30-6 0 40-30-6z" fill="#ff4f3a"/><path d="M0-46 30-6H0z" fill="#ffc93c"/><path d="M0 40-30-6H0z" fill="#2459d6"/><path d="M0-46V40M-30-6H30" stroke="#fff" stroke-width="2.5"/><path class="q24" d="M0 40q14 16 0 32t0 32" fill="none" stroke="#ff4f3a" stroke-width="3"/><path d="M-2 66l-13-7v14zM2 66l13-7v14zM-2 100l-13-7v14zM2 100l13-7v14z" fill="#ffc93c"/></g>';
RETRAITS[24] = {
  panier: 'Votre panier', vide: 'Votre panier est vide', quand: 'Lâchez du fil', qui: 'À quel nom ?',
  heure: {
    html: d => { const n = [], p = d.a - d.de > 6 ? 2 : d.a - d.de > 2 ? 1 : .5; for (let v = p < 1 ? d.de : Math.ceil(d.de); v <= d.a; v += p) n.push(v); return `<div class="ciel24" data-de="${d.de}" data-a="${d.a}"><i class="nue24"></i><i class="nue24 b"></i>${n.map(v => `<span style="--y:${(v - d.de) / Math.max(.5, d.a - d.de)}">${v % 1 ? Math.floor(v) + ' h 30' : v + ' h'}</span>`).join('')}<svg viewBox="0 0 340 370" aria-hidden="true"><path d="M0 338q90-26 180-6t160-8v46H0z" fill="#f6d79b"/><path class="fil24" fill="none" stroke="#17324d" stroke-width="2"/><g class="vol24">${VOLANT}</g></svg><output></output><input type="range" min="${d.de}" max="${d.a}" step=".5" aria-label="Heure de retrait"></div>` },
    branche(regle) { const z = document.querySelector('.ciel24'), i = z.querySelector('input'), a = +i.min, b = +i.max; let t = 0; const suis = e => { const r = z.getBoundingClientRect(); regle(a + Math.min(1, Math.max(0, (r.bottom - 118 - e.clientY) / (r.height - 184))) * (b - a)) }; z.onpointerdown = e => { t = 1; try { z.setPointerCapture(e.pointerId) } catch {} suis(e) }; z.onpointermove = e => t && suis(e); z.onpointerup = z.onpointercancel = () => t = 0; i.oninput = () => regle(+i.value) },
    peint(h) { const z = document.querySelector('.ciel24'); if (!z) return; const a = +z.dataset.de, b = +z.dataset.a, p = (h - a) / Math.max(.5, b - a), x = 150 + p * 38, y = 252 - p * 186; z.style.setProperty('--p', p); z.querySelector('.vol24').style.transform = `translate(${x}px,${y}px) rotate(${16 - p * 8}deg) scale(${1.05 - p * .25})`; z.querySelector('.fil24').setAttribute('d', `M34 344Q${70 + p * 30} ${344 - p * 40} ${x} ${y}`); z.querySelector('output').textContent = heure(h); const i = z.querySelector('input'); i.value = h; i.setAttribute('aria-valuetext', heure(h)) }
  },
  merci: (c, n) => `<div class="arrive retour24 n${n}"><svg viewBox="0 0 340 240" aria-hidden="true"><path d="M0 212q90-22 180-6t160-8v42H0z" fill="#f6d79b"/><g class="tire24"><g class="vol24">${VOLANT}</g></g></svg><div class="colis24">${Object.keys(c.panier).slice(0, 3).map(i => `<img src="f/${i}.webp" alt="">`).join('')}</div></div>`
};
// le rideau du magasin : on le tire, il s'arrête sur l'heure
RETRAITS[11] = {
  panier: 'Votre panier', vide: 'Votre panier est vide', quand: 'Tirez le rideau', qui: 'À quel nom ?',
  heure: {
    html: d => `<div class="vitrine" data-de="${d.de}" data-a="${d.a}"><div class="dedans">${['citrons', 'miel', 'tomates'].map(p => `<img src="p/${p}.webp" alt="">`).join('')}</div><div class="store"><output></output><i></i></div><div class="festons"></div><input type="range" min="${d.de}" max="${d.a}" step=".5" aria-label="Heure de retrait"></div>`,
    branche(regle) { const z = document.querySelector('.vitrine'), i = z.querySelector('input'), a = +z.dataset.de, b = +z.dataset.a; let t; const suis = e => { const r = z.getBoundingClientRect(); regle(a + Math.min(1, Math.max(0, ((e.clientY - r.top) / r.height - .34) / .56)) * (b - a)) }; z.onpointerdown = e => { t = 1; try { z.setPointerCapture(e.pointerId) } catch {} suis(e) }; z.onpointermove = e => t && suis(e); z.onpointerup = z.onpointercancel = () => t = 0; i.oninput = () => regle(+i.value) },
    peint(h) { const z = document.querySelector('.vitrine'); if (!z) return; const a = +z.dataset.de, b = +z.dataset.a; z.style.setProperty('--bas', 34 + (h - a) / Math.max(.5, b - a) * 56 + '%'); z.querySelector('output').textContent = heure(h); const i = z.querySelector('input'); i.value = h; i.setAttribute('aria-valuetext', heure(h)) }
  },
  merci: (c, n) => `<div class="arrive devanture n${n}"><div class="dedans">${['citrons', 'miel', 'tomates'].map(p => `<img src="p/${p}.webp" alt="">`).join('')}</div><div class="store"></div><div class="festons"></div></div>`
};
const polaire = (v, r) => { const a = (v - 13.5) / 6 * 1.3; return [(195 + Math.sin(a) * r).toFixed(1), (226 - Math.cos(a) * r + 5).toFixed(1)] };
const IMG = {}; const img = id => IMG[id] ||= Object.assign(new Image(), { src: `f/${id}.webp` });

// la commande passée : les courses flottent ensemble, de plus en plus haut
const flotte = (c, ids, n) => { if (!c) return; const t0 = performance.now(), va = () => { if (!c.isConnected) return; const d = net(c), g = c.getContext('2d'), W = c.width, H = c.height, t = calme ? 1 : (performance.now() - t0) / 1000, niv = H * [0, .36, .40, .46][n] * Math.min(1, .5 + t * .6); g.fillStyle = '#d8f1f0'; g.fillRect(0, 0, W, H); eau(c, niv, t, 12 * d, [BLEUS[0]]); const l = ids.slice(0, 6), z = Math.min(W / (l.length + .6) * 1.5, H * .5); l.forEach((id, i) => { const im = img(id); if (im.complete && im.width) { g.save(); g.translate((i + .8) / (l.length + .6) * W, H - niv - z * .1 + Math.sin(t * 1.5 + i * 2) * 7 * d); g.rotate(Math.sin(t + i * 3) * .14); g.drawImage(im, -z / 2, -z / 2, z, z); g.restore() } }); eau(c, niv - 10 * d, t + 3, 12 * d, BLEUS.slice(1)); requestAnimationFrame(va) }; va() };
