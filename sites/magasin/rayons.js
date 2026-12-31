// Les cinq façons de ranger les produits. Chacune : sa page, ce qu'elle dessine, ses gestes quand on ajoute.
const REGLAGES = `<details><summary>Réglages de la démonstration</summary><label for="nom">Nom affiché sur le site</label><input id="nom" class="champ" maxlength="28" placeholder="Votre magasin"><button class="bouton clair" id="comptoir">Voir le côté magasin</button><p>Maquette. Aucune commande n’est envoyée et aucun paiement n’est demandé.</p></details><p><a id="modif" href="#"><u>Modifier ce mélange</u></a></p>`;
const EXEMPLE = `Site d’exemple : les produits${MIX.ouverture === 6 ? ', les prix et les promos' : ' et les prix'} sont inventés.`, HEURES = 'Ouvert tous les jours, de 7 h 30 à 19 h 30.';
const BARRE = mot => `<button id="barre" data-ouvre-panier data-si-panier hidden><span><b data-nb>0</b> <span data-mot>article</span></span><b data-total>0 €</b><span>Voir le ${mot}</span></button>`;
const TROUVE = (t, r) => !t ? '' : r.length ? `${r.length} ${r.length > 1 ? 'produits' : 'produit'}` : 'Rien à ce nom. Essayez un mot plus court, ou regardez dans les rayons.';
const vignette = p => `<button class="photo" data-fiche="${p.id}" aria-label="Voir ${p.nom}"><img src="${photo(p.id)}" alt="" loading="lazy" width="480" height="480"></button>`;
const prixCarte = p => `<p class="prix">${barre(p)}${prixUnite(p)}</p>`;
const FIN = id => id === 'promos' ? `<p class="fin">Jusqu’au ${dimanche}.</p>` : '';
// le rayon qu'on lit s'allume dans la barre
const suitBarre = (barre, sections) => { const f = () => { if (barre.hidden) return; let ici; for (const s of $$(sections)) if (!ici || s.getBoundingClientRect().top < innerHeight * .4) ici = s.id; const a = ici && $(`a[href="#${ici}"]`, barre); if (!a || a.classList.contains('ici')) return; $$('a', barre).forEach(x => x.classList.toggle('ici', x === a)); barre.scrollTo({ left: a.offsetLeft - barre.clientWidth / 2 + a.offsetWidth / 2, behavior: calme ? 'auto' : 'smooth' }) }; addEventListener('scroll', f, { passive: true }); f() };
const chercheEn = (liste, dessine, tous, plan) => { $('#q').oninput = () => { const t = $('#q').value.trim(), r = t ? M.cherche(t) : []; plan.hidden = !!t; $(liste).innerHTML = !t ? tous() : r.length ? dessine('q', '', r) : ''; $('#q-dit').textContent = TROUVE(t, r) } };
const loupe = b => b.onclick = () => { const r = $('#recherche'); r.hidden = !r.hidden; $('#rayons').scrollIntoView(); if (!r.hidden) $('#q').focus({ preventScroll: true }); else { $('#q').value = ''; $('#q').oninput() } };
const vole = (id, r, dx, pas, fin) => { const b = $('#barre'), z = b.getBoundingClientRect(), c = new Image(); c.src = photo(id); c.className = 'vole'; c.style.cssText = `left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px`; ($('dialog[open]') || document.body).append(c); const x = z.left + dx - r.left - r.width / 2, y = z.top + 20 - r.top - r.height / 2; c.animate(pas(x, y), fin).onfinish = () => { c.remove(); b.classList.remove('saut'); void b.offsetWidth; b.classList.add('saut') } };

const MOMENTS = [
  ['matin', 'Petit déjeuner', 'Avant la plage, tartines au beurre demi-sel.', ['baguette', 'beurre', 'confiture', 'jus', 'oranges'], 'images/matin.webp'],
  ['midi', 'Pique-nique', 'Rien à cuisiner. Un couteau suffit.', ['boule', 'tomates', 'camembert', 'sardines', 'citrons'], 'images/midi.webp'],
  ['gouter', 'Goûter', 'Les glaces restent au congélateur jusqu’à votre arrivée.', ['batonnets', 'glaces', 'pommes', 'eau'], 'images/gouter.webp'],
  ['apero', 'Apéro', 'Pour le coucher du soleil, à partager.', ['citronnade', 'chips', 'saucisson', 'camembert', 'citrons'], 'images/apero.webp']
];
const peintTout = b => { const l = MOMENTS.find(m => m[0] === b.dataset.tout)[3], a = l.filter(i => Magasin.panier[i]).length, t = l.reduce((s, i) => s + (Magasin.panier[i] ? 0 : Math.round(P[i].prix * P[i].pas * 100 + 1e-6) / 100), 0); b.classList.toggle('pris', a === l.length); b.textContent = a === l.length ? 'Tout est dans le sac' : a ? `Ajouter le reste, ${euros(t)}` : `Tout prendre, ${euros(t)}` };
/* ---------- la vague : ce qu'on ajoute y tombe et y flotte */
const Vague = {
  objets: [], t: 0, marche: false,
  range() { const ids = Object.keys(Magasin.panier); this.objets = this.objets.filter(o => ids.includes(o.id)); for (const id of ids) if (!this.objets.some(o => o.id === id)) this.objets.push({ id, x: Math.random(), y: 0, v: 0, a: 0, chute: 0 }); this.objets.slice(-7).forEach((o, i, l) => o.cx = (i + .5) / l.length); this.lance() },
  lache(id, r) {
    const c = new Image(); c.src = photo(id); c.style.cssText = `position:fixed;z-index:9;pointer-events:none;left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px`; (document.querySelector('dialog[open]') || document.body).append(c);
    const o = this.objets.find(o => o.id === id), z = Math.min(64, innerWidth / 7), y = innerHeight - 92 - r.top - r.height / 2, x = (o?.cx ?? .5) * innerWidth - r.left - r.width / 2; if (o) o.cache = true;
    c.animate([{ transform: 'none' }, { transform: `translate(${x * .3}px,-46px) rotate(-10deg) scale(.86)`, offset: .3, easing: 'cubic-bezier(.6,0,.9,.5)' }, { transform: `translate(${x}px,${y}px) rotate(30deg) scale(${z * 1.5 / r.width})` }], { duration: 680, easing: 'cubic-bezier(.2,.7,.4,1)' }).onfinish = () => { c.remove(); if (o) { o.cache = false; o.v = 5.5; o.y = 8 } this.eclat = { x: o?.cx ?? .5, t: 0, g: Array.from({ length: 16 }, () => [(Math.random() - .5) * 5, -3 - Math.random() * 6, 1.5 + Math.random() * 3]) } }
  },
  lance() { if (this.marche || document.querySelector('#vague').hidden) return; this.marche = true; const tour = () => { if (document.querySelector('#vague').hidden) { this.marche = false; return } if (!document.querySelector('dialog[open]')) this.peint(); if (calme) { this.marche = false; return } requestAnimationFrame(tour) }; tour() },
  peint() {
    const c = document.querySelector('#vague canvas'), d = net(c), g = c.getContext('2d'), W = c.width, H = c.height, t = this.t += .016, n = 84 * d; g.clearRect(0, 0, W, H); eau(c, n, t, 5 * d, [BLEUS[0]]);
    const z = Math.min(66 * d, W / 6.2) * 1.5; for (const o of this.objets.slice(-7)) { o.v += -o.y * .05; o.v *= .93; o.y += o.v; if (o.cache) continue; const im = img(o.id); if (!im.complete || !im.width) continue; const x = o.cx * W, y = H - n - 6 * d + o.y * d + Math.sin(t * 1.7 + o.cx * 9) * 3 * d; g.save(); g.translate(x, y); g.rotate(Math.sin(t * 1.2 + o.cx * 7) * .12); g.drawImage(im, -z / 2, -z / 2, z, z); g.restore() }
    eau(c, n - 5 * d, t + 4, 5 * d, BLEUS.slice(1)); const e = this.eclat; if (e) { e.t++; g.fillStyle = '#fff'; for (const p of e.g) { g.globalAlpha = Math.max(0, 1 - e.t / 34); g.beginPath(); g.arc(e.x * W + p[0] * e.t * d, H - n + (p[1] * e.t + .22 * e.t * e.t) * d, p[2] * d, 0, 7); g.fill() } g.globalAlpha = 1; if (e.t > 34) this.eclat = null }
  }
};

// ce que partagent les rayons 6 et suivants
const HAUT = () => `<header id="haut"><span class="nom" data-nom>Votre magasin</span><button class="lien" id="loupe">Chercher</button><button class="lien" data-ouvre-panier>Panier <b data-nb>0</b></button></header>`;
const CHERCHE = `<div id="recherche" hidden><label for="q">Que vous faut-il ?</label><input id="q" class="champ" type="search" placeholder="Beurre, apéro, plage…" autocomplete="off"><p id="q-dit" role="status"></p></div>`;
const PRET = `<section id="retrait"><h2>On prépare, vous passez.</h2><p>Choisissez votre heure. L’équipe remplit le sac, garde le frais au froid, et vous payez sur place.</p><p>${HEURES} Retrait en magasin uniquement.</p></section>`;
const detoure = id => `f/${id}.webp`;
const VOL = [(x, y) => [{ transform: 'none' }, { transform: `translate(${x * .35}px,${Math.min(-70, y * .2 - 90)}px) scale(.72) rotate(-9deg)`, offset: .38, easing: 'cubic-bezier(.5,0,.9,.6)' }, { transform: `translate(${x}px,${y}px) scale(.12) rotate(14deg)`, opacity: .9 }], { duration: 620, easing: 'cubic-bezier(.2,.7,.4,1)' }];
const RAYONS_VUS = {
  1: {
    html: () => `<header id="haut"><a href="#film" class="nom" data-nom>Votre magasin</a><button class="lien" id="loupe">Rechercher</button><button class="lien" data-ouvre-panier>Panier <b data-nb>0</b></button></header>
<main id="rayons"><nav id="onglets" aria-label="Rayons"></nav><div id="recherche" hidden><label for="q">Que cherchez-vous ?</label><div><input id="q" type="search" placeholder="Pain, citron, apéro…" autocomplete="off"></div><p id="q-dit" role="status"></p></div><div id="etals"></div><p class="note">${EXEMPLE}</p></main>
<section id="passer"><h2>Passez, c’est prêt.</h2><ol><li><h3>Vous choisissez</h3><p>Dans les rayons, comme au magasin.</p></li><li><h3>On prépare</h3><p>Votre sac est fait à la main. Le frais reste au froid jusqu’à votre arrivée.</p></li><li><h3>Vous passez</h3><p>À l’heure que vous avez choisie. Vous payez sur place.</p></li></ol></section>
<footer><p class="nom" data-nom>Votre magasin</p><p>${HEURES}<br>Retrait en magasin uniquement.</p>${REGLAGES}</footer>${BARRE('panier')}`,
    lance() { const etal = (id, nom, l) => `<section class="etal" id="r-${id}">${nom ? `<h2>${nom}</h2>${FIN(id)}` : ''}<div class="grille">${l.map(p => `<article class="art" data-id="${p.id}">${vignette(p)}<h3>${p.nom}</h3>${prixCarte(p)}${dose(p)}</article>`).join('')}</div></section>`, tous = () => RAYONS.map(([id, nom]) => etal(id, nom, duRayon(id))).join(''); $('#onglets').innerHTML = RAYONS.map(([id, nom]) => `<a href="#r-${id}">${nom}</a>`).join(''); $('#etals').innerHTML = tous(); chercheEn('#etals', etal, tous, $('#onglets')); loupe($('#loupe')); suitBarre($('#onglets'), '.etal') },
    ajoute: (id, r) => vole(id, r, 60, (x, y) => [{ transform: 'none' }, { transform: `translate(${x * .35}px,${Math.min(-70, y * .2 - 90)}px) scale(.72) rotate(-9deg)`, offset: .38, easing: 'cubic-bezier(.5,0,.9,.6)' }, { transform: `translate(${x}px,${y}px) scale(.12) rotate(14deg)`, opacity: .9 }], { duration: 620, easing: 'cubic-bezier(.2,.7,.4,1)' })
  },
  2: {
    html: () => `<main id="rayons"><div class="tableau"><h2>Commandez ici.<br>Passez au magasin.</h2><label class="cherche" for="q"><span>Chercher un produit</span><input id="q" type="search" placeholder="Citron, pain, apéro…" autocomplete="off"></label><nav id="index" aria-label="Rayons"></nav><p id="q-dit" role="status"></p><div id="trouve"></div></div><div id="bandes"></div></main>
<footer><h2>${HEURES}</h2><p>Retrait en magasin uniquement. Vous payez sur place, une fois le sac entre les mains.</p><p>${EXEMPLE}</p>${REGLAGES}</footer>
<button id="vague" data-ouvre-panier data-si-panier hidden><canvas aria-hidden="true"></canvas><span class="dit"><b><span data-nb>0</span> <span data-mot>article</span></b><b data-total>0 €</b><b>Voir le panier</b></span></button>`,
    lance() { const carte = p => `<article class="art" data-id="${p.id}">${vignette(p)}<h3>${p.nom}</h3>${prixCarte(p)}${dose(p)}</article>`; $('#index').innerHTML = RAYONS.map(([id, nom]) => `<a class="r-${id}" href="#r-${id}">${nom}<img src="${photo(duRayon(id)[0].id)}" alt=""></a>`).join(''); $('#bandes').innerHTML = RAYONS.map(([id, nom]) => `<section class="bande r-${id}" id="r-${id}"><h2>${nom}</h2><div class="file">${duRayon(id).map(carte).join('')}</div></section>`).join(''); $('#q').oninput = e => { const t = e.target.value.trim(), r = t ? M.cherche(t) : []; $('#index').hidden = !!t; $('#trouve').innerHTML = r.map(carte).join(''); $('#q-dit').textContent = TROUVE(t, r) } },
    ajoute: (id, r) => Vague.lache(id, r), change: () => Vague.range()
  },
  3: {
    html: () => `<header id="enseigne"><div class="planche-bleue"><span class="nom" data-nom>Votre magasin</span><button class="lien" id="loupe">Chercher</button><button class="lien" data-ouvre-panier>Panier <b data-nb>0</b></button></div><i class="toile" aria-hidden="true"></i></header>
<main id="rayons"><div id="recherche" hidden><label for="q">Que vous faut-il ?</label><input id="q" class="champ" type="search" placeholder="Beurre, apéro, plage…" autocomplete="off"><p id="q-dit" role="status"></p></div><nav id="plan" aria-label="Rayons"></nav><div id="meubles"></div></main>
<section id="retrait"><h2>On prépare, vous passez.</h2><p>Choisissez vos produits et votre heure. L’équipe remplit le sac, garde le frais au froid, et vous le remet au comptoir. Vous payez sur place.</p><p>${HEURES} Retrait en magasin uniquement.</p></section>
<footer><p>${EXEMPLE}</p>${REGLAGES}</footer>${BARRE('panier')}`,
    lance() { const meuble = (id, nom, l) => `<section class="meuble" id="r-${id}">${nom ? `<h2>${nom}</h2>${FIN(id)}` : ''}<div class="etages">${l.map(p => `<article class="art" data-id="${p.id}">${vignette(p)}<div class="bord"><p class="etq">${barre(p)}${euros(p.prix)} <small>${p.kilo ? 'le kilo' : p.unite}</small></p><h3>${p.nom}</h3>${dose(p)}</div></article>`).join('')}</div></section>`, tous = () => RAYONS.map(([id, nom]) => meuble(id, nom, duRayon(id))).join(''); $('#plan').innerHTML = RAYONS.map(([id, nom]) => `<a href="#r-${id}">${nom}</a>`).join(''); $('#meubles').innerHTML = tous(); chercheEn('#meubles', meuble, tous, $('#plan')); loupe($('#loupe')) },
  ajoute(id, r) {
    const b = document.querySelector('#barre'), z = b.getBoundingClientRect(), c = new Image(); c.src = photo(id); c.className = 'vole'; c.style.cssText = `left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px`; (document.querySelector('dialog[open]') || document.body).append(c); const x = z.left + 50 - r.left - r.width / 2, y = z.top + 20 - r.top - r.height / 2;
    c.animate([{ transform: 'none' }, { transform: 'translateY(-34px) rotate(-6deg)', offset: .25 }, { transform: `translate(${x}px,${y}px) scale(.16) rotate(10deg)`, opacity: .85 }], { duration: 640, easing: 'cubic-bezier(.45,0,.55,1)' }).onfinish = () => { c.remove(); b.classList.remove('saut'); void b.offsetWidth; b.classList.add('saut') }
  }
  },
  4: {
    html: () => `<header id="haut"><span class="nom" data-nom>Votre magasin</span><button class="lien" data-ouvre-panier>Panier <b data-nb>0</b></button></header>
<main id="rayons"><div class="entree"><h2>Des courses pour toute la journée</h2><p>Prenez un panier déjà composé, ou choisissez dans les rayons. On prépare, vous passez au magasin.</p><label for="q">Chercher un produit</label><input id="q" class="champ" type="search" placeholder="Fromage, plage, apéro…" autocomplete="off"><div class="choix" role="group" aria-label="Ranger les produits"><button data-vue="moments">Par moment</button><button data-vue="rayons">Par rayon</button></div><p id="q-dit" role="status"></p></div><nav id="plan" aria-label="Aller à"></nav><div id="listes"></div></main>
<footer><h2>À tout à l’heure, au magasin.</h2><p>${HEURES} Retrait en magasin uniquement, vous payez sur place.</p><p>${EXEMPLE}</p>${REGLAGES}</footer>${BARRE('panier')}`,
    lance() {
      const rang = p => `<article class="art" data-id="${p.id}">${vignette(p)}<div><h3>${p.nom}</h3>${prixCarte(p)}</div>${dose(p)}</article>`; let vue = 'moments'; if (MIX.ouverture === 6) MOMENTS.unshift(['promos', 'Les promos', `Jusqu’au ${dimanche}.`, duRayon('promos').map(p => p.id), 'images/arrivee.webp']);
      const peint = () => {
        const t = $('#q').value.trim(), r = t ? M.cherche(t) : null; $('#plan').hidden = !!t; $('#q-dit').textContent = TROUVE(t, r);
        $('#plan').innerHTML = (vue === 'moments' ? MOMENTS : RAYONS).map(x => `<a href="#v-${x[0]}">${x[1]}</a>`).join('');
        $('#listes').innerHTML = r ? `<section class="moment plat"><div class="rangs">${r.map(rang).join('')}</div></section>` : vue === 'moments' ? MOMENTS.map(([id, nom, dit, l, im]) => `<section class="moment" id="v-${id}"><div class="vue"><img src="${im}" alt="" loading="lazy"></div><header><h2>${nom}</h2><p>${dit}</p><button class="bouton" data-tout="${id}"></button></header><div class="rangs">${l.map(i => rang(P[i])).join('')}</div></section>`).join('') : RAYONS.map(([id, nom]) => `<section class="moment plat" id="v-${id}"><header><h2>${nom}</h2></header><div class="rangs">${duRayon(id).map(rang).join('')}</div></section>`).join('');
        $$('[data-vue]').forEach(b => b.setAttribute('aria-pressed', b.dataset.vue === vue)); $$('[data-tout]').forEach(peintTout)
      };
      $('#q').oninput = peint; peint();
      document.addEventListener('click', e => { const v = e.target.closest('[data-vue]'); if (v) { vue = v.dataset.vue; $('#q').value = ''; peint(); return } const b = e.target.closest('[data-tout]'); if (b) { const s = b.closest('.moment'); let k = 0; for (const i of MOMENTS.find(m => m[0] === b.dataset.tout)[3]) if (!M.panier[i]) { const r = $(`[data-id="${i}"] img`, s).getBoundingClientRect(); M.ajoute(i); if (!calme) THEME.ajoute(i, r, k++) } } })
    },
  ajoute(id, r, k = 0) {
    const b = document.querySelector('#barre'), z = b.getBoundingClientRect(), c = new Image(); c.src = photo(id); c.className = 'vole'; c.style.cssText = `left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px`; (document.querySelector('dialog[open]') || document.body).append(c); const x = z.left + 60 - r.left - r.width / 2, y = z.top + 24 - r.top - r.height / 2;
    c.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${x * .4 + 30}px,${Math.min(-40, y * .3 - 60)}px) scale(1.25) rotate(-12deg)`, offset: .45 }, { transform: `translate(${x}px,${y}px) scale(.35) rotate(18deg)`, opacity: .9 }], { duration: 660, delay: k * 90, fill: 'backwards', easing: 'cubic-bezier(.4,0,.4,1)' }).onfinish = () => { c.remove(); b.classList.remove('saut'); void b.offsetWidth; b.classList.add('saut') }
  },
    change() { $$('[data-tout]').forEach(peintTout) }
  },
  5: {
    html: () => `<header id="haut"><span class="nom" data-nom>Votre magasin</span><button class="lien" id="loupe">Chercher</button><button class="lien" data-ouvre-panier>Sac <b data-nb>0</b></button></header>
<main id="rayons"><div id="recherche" hidden><label for="q">Que vous faut-il ?</label><input id="q" class="champ" type="search" placeholder="Beurre, apéro, plage…" autocomplete="off"><p id="q-dit" role="status"></p></div><nav id="plan" aria-label="Rayons"></nav><div id="listes"></div></main>
<section id="retrait"><h2>Le sac vous attend au comptoir.</h2><p>Choisissez l’heure. L’équipe prépare, garde le frais au froid, et vous payez sur place en passant.</p><p>${HEURES} Retrait en magasin uniquement.</p></section>
<footer><p>${EXEMPLE}</p>${REGLAGES}</footer>${BARRE('sac')}`,
    lance() { const rayon = (id, nom, l) => `<section class="rayon" id="r-${id}">${nom ? `<h2>${nom}</h2>${FIN(id)}` : ''}<div class="grille">${l.map(p => `<article class="art" data-id="${p.id}">${vignette(p)}${p.moins ? `<i class="moins">−${p.moins} %</i>` : ''}${dose(p)}<h3>${p.nom}</h3><p>${barre(p)}<b>${euros(p.prix)}</b> ${p.kilo ? 'le kilo' : p.unite}</p></article>`).join('')}</div></section>`, tous = () => RAYONS.map(([id, nom]) => rayon(id, nom, duRayon(id))).join(''); $('#plan').innerHTML = RAYONS.map(([id, nom]) => `<a href="#r-${id}">${nom}</a>`).join(''); $('#listes').innerHTML = tous(); chercheEn('#listes', rayon, tous, $('#plan')); loupe($('#loupe')); suitBarre($('#plan'), '.rayon') },
  ajoute(id, r) {
    const b = document.querySelector('#barre'), z = b.getBoundingClientRect(), c = new Image(); c.src = photo(id); c.className = 'vole'; c.style.cssText = `left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px`; (document.querySelector('dialog[open]') || document.body).append(c); const x = z.left + 50 - r.left - r.width / 2, y = z.top + 20 - r.top - r.height / 2;
    c.animate([{ transform: 'none' }, { transform: `translate(${x * .35}px,-46px) scale(.9) rotate(-10deg)`, offset: .35 }, { transform: `translate(${x}px,${y}px) scale(.2) rotate(14deg)`, opacity: .8 }], { duration: 620, easing: 'cubic-bezier(.4,0,.5,1)' }).onfinish = () => { c.remove(); b.classList.remove('saut'); void b.offsetWidth; b.classList.add('saut') }
  }
  },
  6: { // les cartes : une à la fois, on garde ou on passe
    html: () => `${HAUT()}<main id="rayons">${CHERCHE}<nav id="plan" aria-label="Rayons"></nav><section id="jeu" aria-label="Une carte à la fois"><div id="pile"></div><div class="choisir"><button id="passe">Passer</button><button id="garde">Je prends</button></div></section><div id="listes"></div></main>${PRET}<footer><p>${EXEMPLE}</p>${REGLAGES}</footer>${BARRE('panier')}`,
    lance() {
      const ligne = p => `<article class="art" data-id="${p.id}">${vignette(p)}<div><h3>${p.nom}</h3><p>${barre(p)}${prixUnite(p)}</p></div>${dose(p)}</article>`, bloc = (id, nom, l) => `<section class="rayon" id="r-${id}">${nom ? `<h2>${nom}</h2>${FIN(id)}` : ''}${l.map(ligne).join('')}</section>`, tous = () => '<h2 class="tout">Tout le magasin</h2>' + RAYONS.map(([id, nom]) => bloc(id, nom, duRayon(id))).join('');
      $('#listes').innerHTML = tous(); chercheEn('#listes', bloc, tous, $('#plan')); loupe($('#loupe')); const cache = $('#q').oninput; $('#q').oninput = () => { cache(); $('#jeu').hidden = !!$('#q').value.trim() };
      let l = [], k = 0, r = RAYONS[0][0], prise; const pile = $('#pile');
      const carte = (p, i) => `<article class="carte r-${p.rayon}" style="--i:${i}" data-id="${p.id}"><img src="${photo(p.id)}" alt=""><div><h3>${p.nom}</h3><p>${p.detail}</p><b>${barre(p)}${prixUnite(p)}</b></div><i class="oui">Je prends</i><i class="non">Je passe</i></article>`;
      const peint = () => { const n = l.slice(k, k + 3); pile.innerHTML = n.length ? n.map(carte).reverse().join('') : `<div class="fini"><h3>Rayon terminé.</h3><button class="bouton" id="apres">Rayon suivant</button></div>`; $('.choisir').hidden = !n.length; $('#apres') && ($('#apres').onclick = () => va_(RAYONS[(RAYONS.findIndex(x => x[0] === r) + 1) % RAYONS.length][0])) };
      const va_ = id => { r = id; l = duRayon(id); k = 0; $('#jeu').className = 'r-' + id; $$('#plan button').forEach(b => { b.setAttribute('aria-pressed', b.dataset.r === id); if (b.dataset.r === id) b.parentElement.scrollTo({ left: b.offsetLeft - b.parentElement.clientWidth / 2 + b.offsetWidth / 2, behavior: calme ? 'auto' : 'smooth' }) }); peint() };
      const sort = oui => { const c = pile.lastElementChild, p = l[k]; if (!c || !p) return; if (oui) M.ajoute(p.id); k++; c.classList.add('sort'); c.style.cssText = `--i:0;transform:translate(${oui ? 130 : -130}%,${oui ? 6 : -4}%) rotate(${oui ? 22 : -22}deg)`; $('.choisir').inert = true; setTimeout(() => { $('.choisir').inert = false; peint() }, calme ? 0 : 260) };
      $('#passe').onclick = () => sort(false); $('#garde').onclick = () => sort(true); $('#plan').innerHTML = RAYONS.map(([id, nom]) => `<button data-r="${id}">${nom}</button>`).join(''); $('#plan').onclick = e => e.target.dataset.r && va_(e.target.dataset.r);
      pile.onpointerdown = e => { const c = e.target.closest('.carte'); if (c && c === pile.lastElementChild) prise = { c, x: e.clientX, d: 0 } }; addEventListener('pointermove', e => { if (!prise) return; const d = prise.d = e.clientX - prise.x; prise.c.style.transition = 'none'; prise.c.style.transform = `translateX(${d}px) rotate(${d * .06}deg)`; prise.c.style.setProperty('--o', Math.min(1, Math.max(0, d / 90))); prise.c.style.setProperty('--n', Math.min(1, Math.max(0, -d / 90))) });
      const lache = e => { if (!prise) return; const { c, d } = prise; prise = null; c.style.transition = ''; if (e.type === 'pointerup' && Math.abs(d) > 80) sort(d > 0); else { if (e.type === 'pointerup' && Math.abs(d) < 5) ouvreFiche(c.dataset.id); c.style.transform = ''; c.style.setProperty('--o', 0); c.style.setProperty('--n', 0) } }; addEventListener('pointerup', lache); addEventListener('pointercancel', lache); va_(r)
    },
    ajoute: (id, r) => vole(id, r, 60, ...VOL)
  },
  7: { // le journal : la une, les colonnes, les petites annonces
    html: () => `${HAUT()}<main id="rayons">${CHERCHE}<div class="titre"><p id="date"></p><h2 data-nom>Votre magasin</h2><p>${HEURES} Retrait en magasin uniquement.</p></div><nav id="plan" aria-label="Rayons"></nav><div id="listes"></div></main>${PRET}<footer><p>${EXEMPLE}</p>${REGLAGES}</footer>${BARRE('panier')}`,
    lance() {
      $('#date').textContent = grand(new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }));
      const art = (p, une) => `<article class="art ${une ? 'une' : ''}" data-id="${p.id}">${vignette(p)}<div><h3>${p.nom}</h3><p>${p.detail}</p><p class="cout">${barre(p)}${euros(p.prix)} <small>${p.kilo ? 'le kilo' : p.unite}</small></p>${dose(p)}</div></article>`, bloc = (id, nom, l) => `<section class="rayon" id="r-${id}">${nom ? `<h2>${nom}</h2>${FIN(id)}` : ''}<div class="colonnes">${l.map((p, i) => art(p, !!nom && !i)).join('')}</div></section>`, tous = () => RAYONS.map(([id, nom]) => bloc(id, nom, duRayon(id))).join('');
      $('#plan').innerHTML = RAYONS.map(([id, nom]) => `<a href="#r-${id}">${nom}</a>`).join(''); $('#listes').innerHTML = tous(); chercheEn('#listes', bloc, tous, $('#plan')); loupe($('#loupe')); suitBarre($('#plan'), '.rayon')
    },
    ajoute: (id, r) => vole(id, r, 60, ...VOL)
  },
  8: { // la nuit : chaque rayon est une vitrine éclairée, on glisse de produit en produit
    html: () => `${HAUT()}<main id="rayons">${CHERCHE}<nav id="plan" aria-label="Rayons"></nav><div id="listes"></div></main>${PRET}<footer><p>${EXEMPLE}</p>${REGLAGES}</footer>${BARRE('panier')}`,
    lance() {
      const art = p => `<article class="art" data-id="${p.id}"><button class="photo" data-fiche="${p.id}" aria-label="Voir ${p.nom}"><img src="${detoure(p.id)}" alt="" loading="lazy"></button><h3>${p.nom}</h3><p>${barre(p)}<b>${euros(p.prix)}</b> ${p.kilo ? 'le kilo' : p.unite}</p>${dose(p)}</article>`, bloc = (id, nom, l) => `<section class="rayon r-${id}" id="r-${id}">${nom ? `<h2>${nom}</h2>${FIN(id)}` : ''}<div class="file">${l.map(art).join('')}</div></section>`, tous = () => RAYONS.map(([id, nom]) => bloc(id, nom, duRayon(id))).join('');
      $('#plan').innerHTML = RAYONS.map(([id, nom]) => `<a href="#r-${id}">${nom}</a>`).join(''); $('#listes').innerHTML = tous(); chercheEn('#listes', bloc, tous, $('#plan')); loupe($('#loupe')); suitBarre($('#plan'), '.rayon')
    },
    ajoute: (id, r) => vole(id, r, 60, ...VOL)
  },
  9: { // la liste : on l'écrit, le magasin la trouve
    html: () => `${HAUT()}<main id="rayons">${CHERCHE}<section id="ecrire"><h2>Écrivez votre liste.</h2><label class="cache" for="ma-liste">Votre liste, séparée par des virgules</label><textarea id="ma-liste" rows="3" placeholder="pain, tomates, beurre…"></textarea><div class="idees"><button data-idee="pain, beurre, confiture, jus">Petit déjeuner</button><button data-idee="chips, saucisson, citronnade, camembert">Apéro</button><button data-idee="baguette, tomates, sardines, eau, cornets">Pique-nique</button></div><div id="trouve" aria-live="polite"></div></section><nav id="plan" aria-label="Rayons"></nav><div id="listes"></div></main>${PRET}<footer><p>${EXEMPLE}</p>${REGLAGES}</footer>${BARRE('panier')}`,
    lance() {
      const ligne = p => `<article class="art" data-id="${p.id}">${vignette(p)}<div><h3>${p.nom}</h3><p>${barre(p)}${prixUnite(p)}</p></div>${dose(p)}</article>`, bloc = (id, nom, l) => `<section class="rayon" id="r-${id}">${nom ? `<h2>${nom}</h2>${FIN(id)}` : ''}${l.map(ligne).join('')}</section>`, tous = () => RAYONS.map(([id, nom]) => bloc(id, nom, duRayon(id))).join('');
      $('#plan').innerHTML = RAYONS.map(([id, nom]) => `<a href="#r-${id}">${nom}</a>`).join(''); $('#listes').innerHTML = tous(); chercheEn('#listes', bloc, tous, $('#plan')); loupe($('#loupe')); suitBarre($('#plan'), '.rayon');
      const t = $('#ma-liste'), z = $('#trouve'), lit = () => { const mots = t.value.split(/[,;\n]| et /).map(m => m.trim().replace(/^\d+\s*(x\s+)?/, '').replace(/^(des|du|de la|de l’|de l'|de|les|le|la|une|un)\s+/i, '')).filter(m => m.length > 2), l = [], non = []; for (const m of mots) { const r = M.cherche(m), n = m.toLowerCase(), p = r.find(p => p.nom.toLowerCase().startsWith(n.replace(/s$/, ''))) || r[0]; p ? l.includes(p) || l.push(p) : non.push(m) } z.innerHTML = l.map(ligne).join('') + (non.length ? `<p class="non">Pas trouvé : ${non.map(x => x.replace(/[<>&"]/g, '')).join(', ')}.</p>` : '') + (l.length > 1 ? `<button class="bouton" id="tout-mettre">Tout mettre dans le panier</button>` : ''); const b = $('#tout-mettre'); if (b) b.onclick = () => { l.forEach(p => M.panier[p.id] || M.ajoute(p.id)); b.textContent = 'C’est dans le panier' } };
      t.oninput = lit; $('.idees').onclick = e => { if (e.target.dataset.idee) { t.value = e.target.dataset.idee; lit() } }
    },
    ajoute: (id, r) => vole(id, r, 60, ...VOL)
  },
  10: { // plein écran : un rayon par écran, un produit par page
    html: () => `${HAUT()}<main id="rayons">${CHERCHE}<nav id="plan" aria-label="Rayons"></nav><div id="listes"></div></main>${PRET}<footer><p>${EXEMPLE}</p>${REGLAGES}</footer>${BARRE('panier')}`,
    lance() {
      const art = (p, i, l) => `<article class="art" data-id="${p.id}"><button class="photo" data-fiche="${p.id}" aria-label="Voir ${p.nom}"><img src="${detoure(p.id)}" alt="" loading="lazy"></button><div class="bas"><h3>${p.nom}</h3><p>${p.detail}</p><div class="achat"><p class="cout">${barre(p)}<b>${euros(p.prix)}</b> ${p.kilo ? 'le kilo' : p.unite}</p>${dose(p)}</div></div></article>`, bloc = (id, nom, l) => `<section class="rayon r-${id}" id="r-${id}">${nom ? `<h2>${nom}</h2>${FIN(id)}` : ''}<div class="file">${l.map(art).join('')}</div><div class="points" aria-hidden="true">${l.map((_, i) => `<i class="${i ? '' : 'ici'}"></i>`).join('')}</div></section>`, tous = () => RAYONS.map(([id, nom]) => bloc(id, nom, duRayon(id))).join('');
      $('#plan').innerHTML = RAYONS.map(([id, nom]) => `<a href="#r-${id}">${nom}</a>`).join(''); $('#listes').innerHTML = tous(); chercheEn('#listes', bloc, tous, $('#plan')); loupe($('#loupe')); suitBarre($('#plan'), '.rayon');
      $('#listes').addEventListener('scroll', e => { const f = e.target; if (!f.classList?.contains('file')) return; const w = f.children[0].offsetWidth, k = Math.round(f.scrollLeft / w); [...f.nextElementSibling.children].forEach((x, i) => x.classList.toggle('ici', i === k)); if (!calme) for (const [i, a] of [...f.children].entries()) { const d = Math.max(-1, Math.min(1, i - f.scrollLeft / w)); a.querySelector('img').style.transform = `translateX(${d * 34}%) rotate(${d * 24}deg) scale(${1 - Math.abs(d) * .25})` } }, { capture: true, passive: true })
    },
    ajoute: (id, r) => vole(id, r, 60, ...VOL)
  },
  11: { // les recettes : tout ce qu'il faut, d'un seul geste
    html: () => `${HAUT()}<main id="rayons">${CHERCHE}<section id="recettes"><h2>On mange quoi ?</h2><div class="cartes"></div></section><nav id="plan" aria-label="Rayons"></nav><div id="listes"></div></main>${PRET}<footer><p>${EXEMPLE}</p>${REGLAGES}</footer>${BARRE('panier')}`,
    lance() {
      const R = [['Omelette du jardin', '15 min, pour 3', ['oeufs', 'courgettes', 'beurre'], 'Battez, versez, repliez.'], ['Pique-nique de plage', '5 min, pour 4', ['baguette', 'camembert', 'saucisson', 'tomates', 'eau'], 'Un couteau, et c’est prêt.'], ['Goûter au soleil', '2 min, pour 4', ['boule', 'confiture', 'lait', 'pommes'], 'Des tartines, comme avant.'], ['Apéro au large', '5 min, pour 4', ['sardines', 'chips', 'citrons', 'citronnade'], 'Un filet de citron sur les sardines.']];
      const cout = l => l.reduce((s, id) => s + Math.round(P[id].prix * P[id].pas * 100 + 1e-6) / 100, 0);
      $('.cartes').innerHTML = R.map(([nom, temps, l, geste], i) => `<article class="recette c${i}"><div class="plat" aria-hidden="true">${l.map((id, k) => `<img src="${detoure(id)}" alt="" style="--k:${k};--n:${l.length}">`).join('')}</div><h3>${nom}</h3><p>${temps}. ${geste}</p><ul>${l.map(id => `<li>${P[id].nom}</li>`).join('')}</ul><button class="bouton" data-recette="${i}">Tout prendre, ${euros(cout(l))}</button></article>`).join('');
      $('.cartes').onclick = e => { const b = e.target.closest('[data-recette]'); if (!b) return; R[b.dataset.recette][2].forEach(id => M.panier[id] || M.ajoute(id)); b.textContent = 'C’est dans le panier'; b.closest('.recette').classList.add('pris') };
      const art = p => `<article class="art" data-id="${p.id}">${vignette(p)}<h3>${p.nom}</h3><p>${barre(p)}${prixUnite(p)}</p>${dose(p)}</article>`, bloc = (id, nom, l) => `<section class="rayon" id="r-${id}">${nom ? `<h2>${nom}</h2>${FIN(id)}` : ''}<div class="grille">${l.map(art).join('')}</div></section>`, tous = () => RAYONS.map(([id, nom]) => bloc(id, nom, duRayon(id))).join('');
      $('#plan').innerHTML = RAYONS.map(([id, nom]) => `<a href="#r-${id}">${nom}</a>`).join(''); $('#listes').innerHTML = tous(); chercheEn('#listes', bloc, tous, $('#plan')); loupe($('#loupe')); suitBarre($('#plan'), '.rayon'); const cache = $('#q').oninput; $('#q').oninput = () => { cache(); $('#recettes').hidden = !!$('#q').value.trim() }
    },
    ajoute: (id, r) => vole(id, r, 60, ...VOL)
  },
  12: { // le plan : le magasin vu d'en haut, on touche un rayon pour y aller
    html: () => `${HAUT()}<main id="rayons">${CHERCHE}<section id="carte"><h2>Par où on commence ?</h2><div class="sol3d"><div class="sol"></div></div></section><nav id="plan" aria-label="Rayons"></nav><div id="listes"></div></main>${PRET}<footer><p>${EXEMPLE}</p>${REGLAGES}</footer>${BARRE('panier')}`,
    lance() {
      const PL = { fruits: [0, 0, 5, 3], pain: [5.6, 0, 4.4, 3], frais: [0, 3.7, 2.6, 6], boucherie: [7.4, 3.7, 2.6, 6], boissons: [3.3, 3.7, 1.5, 6], epicerie: [5.2, 3.7, 1.5, 6], glaces: [0, 10.4, 5, 2.4], plage: [5.6, 10.4, 4.4, 2.4], promos: [3.3, 10, 3.4, .2] };
      $('.sol').innerHTML = RAYONS.map(([id, nom]) => { const [x, y, w, h] = PL[id] || [0, 0, 1, 1], im = duRayon(id).slice(0, 2); return `<a href="#r-${id}" class="bloc b-${id}" style="--x:${x};--y:${y};--w:${w};--h:${h}" aria-label="${nom}"><span>${nom.replace('Fruits et légumes', 'Fruits, légumes')}</span>${im.map(p => `<img src="${detoure(p.id)}" alt="">`).join('')}<b hidden></b></a>` }).join('') + '<i class="entree">Entrée</i>';
      const nb = () => $$('.sol .bloc').forEach(b => { const id = b.getAttribute('href').slice(3), n = duRayon(id).filter(p => M.panier[p.id]).length, z = b.querySelector('b'); z.hidden = !n; z.textContent = n }); this.nb = nb; nb();
      const ligne = p => `<article class="art" data-id="${p.id}">${vignette(p)}<div><h3>${p.nom}</h3><p>${p.detail}</p><p class="cout">${barre(p)}${prixUnite(p)}</p></div>${dose(p)}</article>`, bloc = (id, nom, l) => `<section class="rayon b-${id}" id="r-${id}">${nom ? `<h2>${nom}</h2>${FIN(id)}` : ''}<div class="grille">${l.map(ligne).join('')}</div></section>`, tous = () => RAYONS.map(([id, nom]) => bloc(id, nom, duRayon(id))).join('');
      $('#plan').innerHTML = '<a href="#rayons" class="retour">Le plan</a>' + RAYONS.map(([id, nom]) => `<a href="#r-${id}">${nom}</a>`).join(''); $('#listes').innerHTML = tous(); chercheEn('#listes', bloc, tous, $('#plan')); loupe($('#loupe')); suitBarre($('#plan'), '.rayon'); const cache = $('#q').oninput; $('#q').oninput = () => { cache(); $('#carte').hidden = !!$('#q').value.trim() }
    },
    change() { this.nb?.() },
    ajoute: (id, r) => { RAYONS_VUS[12].nb?.(); vole(id, r, 60, ...VOL) }
  },
  13: { // le tapis de caisse : chaque rayon défile sur son tapis, l'afficheur compte
    html: () => `${HAUT()}<main id="rayons">${CHERCHE}<h2 class="gros">Posez tout sur le tapis.</h2><div class="afficheur" aria-hidden="true"><span></span><b></b></div><nav id="plan" aria-label="Rayons"></nav><div id="listes"></div></main>${PRET}<footer><p>${EXEMPLE}</p>${REGLAGES}</footer>${BARRE('panier')}`,
    lance() {
      const ligne = p => `<article class="art" data-id="${p.id}"><button class="photo" data-fiche="${p.id}" aria-label="Voir ${p.nom}"><img src="${detoure(p.id)}" alt="" width="200" height="200"></button><div class="etiq"><h3>${p.nom}</h3><p class="cout">${barre(p)}${prixUnite(p)}</p></div>${dose(p)}</article>`, bloc = (id, nom, l) => `<section class="rayon" id="r-${id}">${nom ? `<h2>${nom}</h2>${FIN(id)}` : ''}<div class="tapis">${l.map(ligne).join('')}</div></section>`, tous = () => RAYONS.map(([id, nom]) => bloc(id, nom, duRayon(id))).join('');
      $('#plan').innerHTML = RAYONS.map(([id, nom]) => `<a href="#r-${id}">${nom}</a>`).join(''); $('#listes').innerHTML = tous(); chercheEn('#listes', bloc, tous, $('#plan')); loupe($('#loupe')); suitBarre($('#plan'), '.rayon'); this.dit()
    },
    dit(id) { const a = $('.afficheur'); if (!a) return; $('span', a).textContent = id ? P[id].nom : 'Bonjour'; $('b', a).textContent = euros(M.total()); if (id) { a.classList.remove('bip'); void a.offsetWidth; a.classList.add('bip') } },
    change(q, id) { this.dit(id) },
    ajoute: (id, r) => { RAYONS_VUS[13].dit(id); vole(id, r, 60, ...VOL) }
  },
  14: { // l'ardoise : la liste du jour à la craie, on coche ce qu'on veut
    html: () => `${HAUT()}<main id="rayons">${CHERCHE}<h2 class="gros">Aujourd’hui, on a :</h2><nav id="plan" aria-label="Rayons"></nav><div id="listes"></div></main>${PRET}<footer><p>${EXEMPLE}</p>${REGLAGES}</footer>${BARRE('panier')}`,
    lance() {
      const ligne = p => `<article class="art" data-id="${p.id}"><button class="photo" data-fiche="${p.id}" aria-label="Voir ${p.nom}"><img src="${detoure(p.id)}" alt="" loading="lazy" width="200" height="200"></button><div class="etiq"><h3>${p.nom}<svg viewBox="0 0 200 20" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M3 13C40 5 70 16 104 9S170 6 197 11"/></svg></h3><p class="cout">${barre(p)}${prixUnite(p)}</p></div>${dose(p)}</article>`, bloc = (id, nom, l) => `<section class="rayon" id="r-${id}">${nom ? `<h2>${nom}</h2>${FIN(id)}` : ''}<div class="grille">${l.map(ligne).join('')}</div></section>`, tous = () => RAYONS.map(([id, nom]) => bloc(id, nom, duRayon(id))).join('');
      $('#plan').innerHTML = RAYONS.map(([id, nom]) => `<a href="#r-${id}">${nom}</a>`).join(''); const chr = () => $$('.art').forEach(a => a.classList.toggle('pris', !!M.panier[a.dataset.id])); this.coche = chr; $('#listes').innerHTML = tous(); chercheEn('#listes', bloc, tous, $('#plan')); loupe($('#loupe')); suitBarre($('#plan'), '.rayon'); chr(); const f = $('#q').oninput; $('#q').oninput = () => { f(); chr() }
    },
    change() { this.coche?.() },
    ajoute: (id, r) => { RAYONS_VUS[14].coche?.(); vole(id, r, 60, ...VOL) }
  },
  15: { // les timbres : chaque produit est un timbre de l'album
    html: () => `${HAUT()}<main id="rayons">${CHERCHE}<h2 class="gros">Une belle collection.</h2><nav id="plan" aria-label="Rayons"></nav><div id="listes"></div></main>${PRET}<footer><p>${EXEMPLE}</p>${REGLAGES}</footer>${BARRE('panier')}`,
    lance() {
      const TEINTES = ['#ffd84d', '#ff9f8a', '#8ed8c8', '#9cc4f5', '#f7b4d4', '#cdb8f5'], ligne = (p, i) => `<article class="art" data-id="${p.id}"><button class="photo" data-fiche="${p.id}" aria-label="Voir ${p.nom}"><span class="timbre" style="--c:${TEINTES[(i * 5 + p.nom.length) % 6]}"><b>${euros(p.prix)}</b><img src="${detoure(p.id)}" alt="" loading="lazy" width="200" height="200"><i>${p.nom}</i></span><svg class="cachet" viewBox="0 0 100 100" aria-hidden="true"><circle cx="38" cy="50" r="30"/><circle cx="38" cy="50" r="21"/><path d="M68 34q8-6 16 0t16 0M70 45q8-6 16 0t14 0M70 56q8-6 16 0t14 0M67 67q8-6 16 0t16 0"/></svg></button><h3>${p.nom}</h3><p class="cout">${barre(p)}${prixUnite(p)}</p>${dose(p)}</article>`, bloc = (id, nom, l) => `<section class="rayon" id="r-${id}">${nom ? `<h2>${nom}</h2>${FIN(id)}` : ''}<div class="grille">${l.map(ligne).join('')}</div></section>`, tous = () => RAYONS.map(([id, nom]) => bloc(id, nom, duRayon(id))).join('');
      $('#plan').innerHTML = RAYONS.map(([id, nom]) => `<a href="#r-${id}">${nom}</a>`).join(''); const chr = () => $$('.art').forEach(a => a.classList.toggle('pris', !!M.panier[a.dataset.id])); this.coche = chr; $('#listes').innerHTML = tous(); chercheEn('#listes', bloc, tous, $('#plan')); loupe($('#loupe')); suitBarre($('#plan'), '.rayon'); chr(); const f = $('#q').oninput; $('#q').oninput = () => { f(); chr() }
    },
    change() { this.coche?.() },
    ajoute: (id, r) => { RAYONS_VUS[15].coche?.(); vole(id, r, 60, ...VOL) }
  },
  16: { // le distributeur : chaque produit a son code, on touche la case ou on tape le code
    html: () => `${HAUT()}<main id="rayons">${CHERCHE}<h2 class="gros">Faites tomber vos courses.</h2><nav id="plan" aria-label="Rayons"></nav><div class="machine"><div id="listes"></div><div class="clavier"><output aria-live="polite">Votre code ?</output><div class="touches">${'ABCDEFGH'.split('').map(x => `<button data-t="${x}">${x}</button>`).join('')}${'12345678'.split('').map(x => `<button data-t="${x}">${x}</button>`).join('')}</div></div><div class="trappe"><i></i></div></div></main>${PRET}<footer><p>${EXEMPLE}</p>${REGLAGES}</footer>${BARRE('panier')}`,
    lance() {
      const CODES = {}; RAYONS.filter(([id]) => id !== 'promos').forEach(([id], r) => duRayon(id).forEach((p, i) => CODES[p.id] ??= 'ABCDEFGH'[r] + (i + 1))); const ligne = p => `<article class="art" data-id="${p.id}"><button class="photo" data-fiche="${p.id}" aria-label="Voir ${p.nom}"><img src="${detoure(p.id)}" alt="" loading="lazy" width="200" height="200"></button><svg class="ressort" viewBox="0 0 120 26" preserveAspectRatio="none" aria-hidden="true"><path d="M2 14${'q5-22 11 0t-4 0'.repeat(16)}"/></svg><p class="code"><b>${CODES[p.id] || ''}</b> ${barre(p)}${euros(p.prix)}${p.kilo ? '/kg' : ''}</p><h3>${p.nom}</h3>${dose(p)}</article>`, bloc = (id, nom, l) => `<section class="rayon" id="r-${id}">${nom ? `<h2>${nom}</h2>${FIN(id)}` : ''}<div class="grille">${l.map(ligne).join('')}</div></section>`, tous = () => RAYONS.map(([id, nom]) => bloc(id, nom, duRayon(id))).join('');
      $('#plan').innerHTML = RAYONS.map(([id, nom]) => `<a href="#r-${id}">${nom}</a>`).join(''); $('#listes').innerHTML = tous(); chercheEn('#listes', bloc, tous, $('#plan')); loupe($('#loupe')); suitBarre($('#plan'), '.rayon');
      const o = $('.clavier output'); let code = ''; $('.touches').onclick = e => { const x = e.target.closest('[data-t]')?.dataset.t; if (!x) return; if (/[A-H]/.test(x)) { code = x; o.textContent = code + ' _'; return } if (!code) { o.textContent = 'Une lettre d’abord'; return } const id = Object.keys(CODES).find(k => CODES[k] === code + x); if (id) { M.ajoute(id); o.textContent = `${code + x} · ${P[id].nom}`; this.tombe(id) } else o.textContent = `${code + x} : case vide`; code = '' }
    },
    tombe(id) { const t = $('.trappe i'); if (!t) return; t.style.backgroundImage = `url(${detoure(id)})`; t.classList.remove('chute'); void t.offsetWidth; t.classList.add('chute') },
    ajoute(id, r) { RAYONS_VUS[16].tombe(id); vole(id, r, 60, ...VOL) }
  },
  17: { // la mosaïque : des cases de tailles différentes, une couleur par rayon
    html: () => `${HAUT()}<main id="rayons">${CHERCHE}<h2 class="gros">Tout le magasin, bien rangé.</h2><nav id="plan" aria-label="Rayons"></nav><div id="listes"></div></main>${PRET}<footer><p>${EXEMPLE}</p>${REGLAGES}</footer>${BARRE('panier')}`,
    lance() {
      const ligne = p => `<article class="art" data-id="${p.id}"><button class="photo" data-fiche="${p.id}" aria-label="Voir ${p.nom}"><img src="${detoure(p.id)}" alt="" loading="lazy" width="200" height="200"></button><div class="etiq"><h3>${p.nom}</h3><p class="cout">${barre(p)}${prixUnite(p)}</p></div>${dose(p)}</article>`, bloc = (id, nom, l) => `<section class="rayon m-${id} n${l.length % 3}" id="r-${id}"><div class="grille">${nom ? `<div class="titre"><h2>${nom}</h2>${FIN(id) || `<p>${l.length} produits</p>`}</div>` : ''}${l.map(ligne).join('')}</div></section>`, tous = () => RAYONS.map(([id, nom]) => bloc(id, nom, duRayon(id))).join('');
      $('#plan').innerHTML = RAYONS.map(([id, nom]) => `<a href="#r-${id}">${nom}</a>`).join(''); $('#listes').innerHTML = tous(); chercheEn('#listes', bloc, tous, $('#plan')); loupe($('#loupe')); suitBarre($('#plan'), '.rayon')
    },
    ajoute: (id, r) => vole(id, r, 60, ...VOL)
  },
  18: { // les mots géants : chaque produit est un titre, il s'ouvre quand on le touche
    html: () => `${HAUT()}<main id="rayons">${CHERCHE}<nav id="plan" aria-label="Rayons"></nav><div id="listes"></div></main>${PRET}<footer><p>${EXEMPLE}</p>${REGLAGES}</footer>${BARRE('panier')}`,
    lance() {
      const ligne = p => `<article class="art" data-id="${p.id}"><h3><button class="mot18" aria-expanded="false"><span>${p.nom}</span><small>${euros(p.prix)}${p.kilo ? '/kg' : ''}</small></button></h3><div class="plie"><div><button class="photo" data-fiche="${p.id}" aria-label="Voir ${p.nom}"><img src="${detoure(p.id)}" alt="" loading="lazy" width="300" height="300"></button><p class="cout">${barre(p)}${prixUnite(p)}</p>${dose(p)}</div></div></article>`, bloc = (id, nom, l) => `<section class="rayon m-${id}" id="r-${id}">${nom ? `<p class="titre"><b>${nom}</b>${FIN(id)}</p>` : ''}${l.map(ligne).join('')}</section>`, tous = () => RAYONS.map(([id, nom]) => bloc(id, nom, duRayon(id))).join('');
      const taille = () => $$('.mot18 span').forEach(s => { s.style.fontSize = '100px'; const l = s.parentElement.clientWidth, w = s.offsetWidth; s.style.fontSize = Math.min(innerWidth > 799 ? 150 : 104, 100 * l / w * .985) + 'px' }), ouvre = (a, o) => { a.classList.toggle('ouvert', o); $('.mot18', a).setAttribute('aria-expanded', o); $('.plie', a).inert = !o }, cale = () => { taille(); $$('.art').forEach(a => ouvre(a, false)); const p = $('.art'); p && ouvre(p, true) };
      $('#plan').innerHTML = RAYONS.map(([id, nom]) => `<a href="#r-${id}">${nom}</a>`).join(''); $('#listes').innerHTML = tous(); chercheEn('#listes', bloc, tous, $('#plan')); loupe($('#loupe')); suitBarre($('#plan'), '.rayon');
      const q = $('#q').oninput; $('#q').oninput = () => { q(); cale() }; $('#listes').addEventListener('click', e => { const b = e.target.closest('.mot18'); if (!b) return; const a = b.closest('.art'), o = a.classList.contains('ouvert'), y = b.getBoundingClientRect().top; $$('.art.ouvert').forEach(x => ouvre(x, false)); ouvre(a, !o); scrollBy({ top: b.getBoundingClientRect().top - y, behavior: 'instant' }) }); cale(); document.fonts?.ready.then(taille); addEventListener('resize', taille)
    },
    ajoute: (id, r) => vole(id, r, 60, ...VOL)
  }
};
