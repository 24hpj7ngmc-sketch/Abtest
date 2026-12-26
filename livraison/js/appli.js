'use strict';
// La tournée : ticket, départ, SMS à l'arrêt, route, encaissement, client suivant. Tout est simulé : clients inventés, rien n'est envoyé.
{
  const $ = id => document.getElementById(id), haut = $('haut'), bas = $('bas'), photo = $('photo'), V = Carte.VUE;
  const esc = t => String(t).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const euros = c => (c / 100).toFixed(2).replace('.', ',') + ' €';
  const calme = matchMedia('(prefers-reduced-motion:reduce)').matches;

  // les numéros 06 39 98 xx xx sont réservés aux fictions
  // (x, y) : la commune, en mètres depuis le magasin, car le même nom de rue existe dans plusieurs ; dit : ce qu'il répond ; rappel : il appelle en route
  const TICKETS = [
    { nom: 'Léa', rue: 'Rue du Docteur Ferdinand Thomas', ville: 'Hennebont', x: 300, y: 0, tel: '06 39 98 00 00', L: [['Margherita', 1190], ['Reine', 1300]], dit: 'Je descends, je suis devant le portail bleu.' },
    { nom: 'Karim', rue: 'Rue Vieille Ville', ville: 'Hennebont', x: 0, y: 0, tel: '06 39 98 00 01', L: [['4 fromages', 1390], ['Cola', 250]], paye: 1, dit: 'Sonnez à l\'interphone, deuxième étage.' },
    { nom: 'Nathalie', rue: 'Rue du Blavet', ville: 'Lochrist', x: 2100, y: 2300, tel: '06 39 98 00 02', L: [['Orientale', 1450]], imprevu: 1, dit: 'D\'accord, merci de m\'avoir prévenue.' },
    { nom: 'Yann', rue: 'Rue Émile Zola', ville: 'Lochrist', x: 2100, y: 2300, tel: '06 39 98 00 03', L: [['Chorizo', 1350], ['Calzone', 1420], ['Eau', 200]], muet: 1 },
    { nom: 'Sofia', rue: 'Rue des Charmes', ville: 'Inzinzac', x: 1000, y: 4200, tel: '06 39 98 00 04', L: [['Végétarienne', 1290]], paye: 1, dit: 'Parfait, j\'allume devant la maison.', rappel: 'Vous êtes encore loin ?' },
    { nom: 'Gwen', rue: 'Rue de la Gavotte', ville: 'Penquesten', x: 3300, y: 6500, tel: '06 39 98 00 05', L: [['Campagnarde', 1390], ['Margherita', 1190]], dit: 'C\'est la maison avec les volets rouges.' },
    { nom: 'Malo', rue: 'Rue du Souvenir', ville: 'Kervignac', x: 2900, y: -4300, tel: '06 39 98 00 06', L: [['Pepperoni', 1290]], dit: 'Je vous attends sur le trottoir.', rappel: 'Le portail est fermé, appelez-moi en arrivant.' }
  ];
  const total = c => c.L.reduce((s, l) => s + l[1], 0);
  const TEL = '<svg viewBox="2 3 19 19"><path fill="currentColor" d="M6.6 10.8c1.4 2.8 3.8 5.1 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1C10.6 21 3 13.4 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.2.2 2.4.6 3.6.1.3 0 .7-.2 1z"/></svg>';
  const fleche = a => `<svg viewBox="0 0 74 74" fill="none" stroke="#fff" stroke-width="11" stroke-linejoin="round" stroke-linecap="round"><g ${a > 0 ? '' : 'transform="matrix(-1 0 0 1 74 0)"'}>${Math.abs(a) > 2.6 ? '<path d="M18 66V30a15 15 0 0 1 30 0v24M36 44l12 12 12-12"/>' : '<path d="M18 66V36q0-12 12-12h28M45 9l15 15-15 15"/>'}</g></svg>`;
  const DROIT = '<svg viewBox="0 0 74 74" fill="none" stroke="#fff" stroke-width="11" stroke-linejoin="round" stroke-linecap="round"><path d="M37 66V14M19 32l18-18 18 18"/></svg>';

  let carte, magasin, clients = [], tour, etat = '', dernier = 0, sale = true, vol = null, suivi = null, marge = 0, vitesse = 5, choix = null;
  let verrou = true, centre = null, raccord = 1, elan = null, bords = [-2600, 2400, -2050, 2600];

  // ---- l'écran
  function montrer(html, actions = {}) {
    bas.innerHTML = html;
    $('toast').classList.remove('vu');
    for (const [id, f] of Object.entries(actions)) $(id).onclick = f;
    cadre();
  }
  function cadre() {
    const couche = matchMedia('(orientation:landscape) and (max-height:500px)').matches;
    const h = haut.hidden || couche ? 0 : haut.offsetHeight, b = couche ? 0 : Math.max(bas.offsetHeight, $('carton').offsetHeight);
    Carte.marges(h, b + 24, couche ? bas.offsetWidth : 0);
    $('credit').hidden = !photo.hidden;
    $('credit').firstChild.textContent = `V${VERSION}${Carte.enVille ? '' : ' (carte simple)'} · `;
    $('vitesse').style.top = h + 12 + 'px';
    $('credit').style.bottom = b + 4 + 'px';
    $('centrer').style.bottom = b + 14 + 'px';
    $('imprevu').style.bottom = b + 48 + 'px';
    sale = true;
    marge = b;
    return [h, b];
  }
  function dire(t) {
    $('toast').textContent = t;
    $('toast').classList.add('vu');
    clearTimeout(dire.t);
    dire.t = setTimeout(() => $('toast').classList.remove('vu'), Math.max(2200, t.length * 70));
  }
  const appel = '<button class="appel" id="appel">' + TEL + 'APPELER</button>';
  // une carte par-dessus le panneau du bas : appel ou imprévu, la route continue dessous
  let montre = 0;
  function carton(html, actions = {}) {
    clearInterval(montre);
    $('carton').innerHTML = html;
    $('carton').hidden = !html;
    for (const [id, f] of Object.entries(actions)) $(id).onclick = f;
    cadre();
  }
  const salut = () => { const h = new Date().getHours(); return h >= 18 || h < 5 ? 'Bonsoir' : 'Bonjour'; };

  // ---- les appels, simulés : rien ne sonne chez personne ; la voix du téléphone lit le client
  function parler(t) {
    try { speechSynthesis.cancel(); const v = new SpeechSynthesisUtterance(t); v.lang = 'fr-FR'; speechSynthesis.speak(v); } catch (e) { /* pas de voix ici : le texte suffit */ }
  }
  function raccrocher() { try { speechSynthesis.cancel(); } catch (e) { /* idem */ } carton(''); }
  function enLigne(c, t, reponse) {
    carton(`<h1>${esc(c.nom)}</h1><p><span id="duree">0:00</span>, appel simulé</p><div class="bulle">« ${esc(t)} »</div>${reponse ? `<p style="margin-top:10px">Toi : « ${esc(reponse)} »</p>` : ''}<button class="gros" id="fini2">RACCROCHER</button>`, { fini2: raccrocher });
    parler(t);
    let s = 0;
    montre = setInterval(() => { s++; $('duree').textContent = `${s / 60 | 0}:${String(s % 60).padStart(2, '0')}`; }, 1000);
  }
  const appeler = c => () => {
    carton(`<h1>Appel de ${esc(c.nom)}</h1><p>Ça sonne… ${c.tel}, appel simulé</p><button class="gros" id="fini2">RACCROCHER</button>`, { fini2: raccrocher });
    montre = setTimeout(() => {
      if (!c.muet) return enLigne(c, `${salut()} ! ${c.dit}`);
      carton(`<h1>${esc(c.nom)} ne répond pas</h1><p>Appel simulé</p><div class="deux"><button class="gros bord" id="fini2">FERMER</button><button class="gros" id="re">RAPPELER</button></div>`, { fini2: raccrocher, re: () => { c.muet = 0; c.dit = 'Désolé, j\'étais sous la douche. Je descends !'; appeler(c)(); } });
    }, 2500);
  };
  function sonner(c) {
    c.vu = 1;
    carton(`<h1>${esc(c.nom)} t'appelle</h1><p>${c.tel}, appel simulé</p><div class="deux"><button class="gros" id="non2">REFUSER</button><button class="gros vert" id="oui2">RÉPONDRE</button></div>`, {
      non2: raccrocher,
      oui2: () => { const m = suivi ? Math.max(1, Math.ceil((suivi.R.temps - suivi.s) / 60)) : 0; enLigne(c, `${salut()} ! ${c.rappel}`, m ? `J'arrive dans ${m} minute${m > 1 ? 's' : ''}.` : 'Je suis en bas de chez vous.'); }
    });
  }

  // ---- les imprévus : une rue barrée, évitée par tous les trajets jusqu'à son heure de fin, gardée sur ce téléphone
  const CLE_B = 'livraison.barrages';
  let barrages = [];
  const TYPES = { accident: 'Accident', travaux: 'Travaux' };
  // travaux : jusqu'au prochain 6 h du matin, donc la journée et la soirée
  const jusqua = type => { const d = new Date(); if (type === 'accident') return +d + 20 * 6e4; if (d.getHours() >= 2) d.setDate(d.getDate() + 1); d.setHours(6, 0, 0, 0); return +d; };
  const garder = () => { try { localStorage.setItem(CLE_B, JSON.stringify(barrages.filter(b => !b.demo).map(({ i, ...b }) => b))); } catch (e) { /* pas gardé */ } };
  function lireBarrages() {
    try { barrages = JSON.parse(localStorage.getItem(CLE_B)) || []; } catch (e) { barrages = []; }
    for (const b of barrages) b.i = carte.rues.findIndex(r => marque(r) === b.rue);
    trier();
  }
  // ce qui est fini s'efface tout seul
  function trier() {
    const n = barrages.length;
    barrages = barrages.filter(b => b.i >= 0 && b.fin > Date.now());
    Trajet.bloques.clear();
    for (const b of barrages) Trajet.bloques.add(b.i);
    if (n !== barrages.length) { garder(); vus = null; }
    return n !== barrages.length;
  }
  // les clients à partir du n-ième, dans l'ordre le plus rapide ; ceux d'avant (livrés, ou déjà prévenus par SMS) ne bougent pas
  function ranger(n) {
    const reste = clients.slice(n), d = n ? clients[n - 1].ici : magasin, o = Trajet.ordre(d, reste.map(c => c.ici), magasin);
    if (o) clients = [...clients.slice(0, n), ...o.map(i => reste[i])];
    if (tour) for (let k = n; k <= clients.length; k++) tour.trajets[k] = Trajet.route(k ? clients[k - 1].ici : magasin, k < clients.length ? clients[k].ici : magasin);
  }
  const reperesBarres = () => barrages.map(b => ({ x: b.x, y: b.y, t: '!', barre: 1, nom: b.type === 'travaux' ? 'Travaux, la journée' : `Accident, ${Math.max(1, Math.round((b.fin - Date.now()) / 6e4))} min` }));
  function signaler(type, qui) {
    if (!suivi) return;
    const o = Trajet.ou(suivi.R, suivi.s, 's'), B = Trajet.barrer(suivi.R, o.m, qui ? 250 : 0);
    carton('');
    if (!B) return qui ? 0 : dire('Tu es presque arrivé : rien à contourner');
    if (B.neuf) barrages.push({ i: B.i, rue: marque(carte.rues[B.i]), type, x: B.p[0], y: B.p[1], fin: jusqua(type), ...(qui ? { demo: 1 } : {}) });
    garder();
    const quoi = type === 'travaux' ? 'travaux, toute la journée' : 'accident, 20 min', note = qui ? `${qui}, un autre livreur, signale : ${quoi}` : `Noté : ${quoi}`;
    const plus = B.R ? Math.round((B.R.temps - (suivi.R.temps - suivi.s)) / 60) : 0, reste = Math.ceil((suivi.R.metres - o.m) / 10) * 10;
    if (plus > 5 && reste < 300) dire(`${note}. Il reste ${reste} m : plus vite à pied`);
    else if (B.R) {
      tour.metres += o.m;
      tour.temps += suivi.s;
      suivi.R = tour.trajets[tour.n] = B.R;
      suivi.s = 0;
      Carte.itineraire([B.R.p]);
      dire(`${note}. ${B.R.demi ? 'Demi-tour, détour' : 'Détour'}\u00a0: ${plus > 0 ? '+' + plus + ' min' : 'moins d\'une minute'}`);
    } else dire(`${note}. Pas d'autre chemin par ici`);
    // les clients d'après sont retriés et leurs trajets l'évitent aussi
    if (tour.n < clients.length) ranger(tour.n + 1);
    reperes();
  }
  const demander = () => carton('<h1>Qu\'est-ce qui bloque ?</h1><button class="gros jaune" id="acc">ACCIDENT · 20 MIN</button><button class="gros jaune" id="tra">TRAVAUX · LA JOURNÉE</button><button class="lien" id="rien">Annuler</button>', { acc: () => signaler('accident'), tra: () => signaler('travaux'), rien: () => carton('') });

  // ---- la caméra : un vol doux vers une vue
  const envoyerVue = () => Carte.dessiner(); // la place et le scooter d'abord, l'ordre ensuite
  function verrouiller() { verrou = true; elan = null; $('centrer').hidden = true; }
  // « libre » : un vol demandé au doigt, le livreur continue sans la caméra
  function aller(vue, ms = 900, libre) {
    if (!libre) { suivi = null; centre = vue; verrouiller(); }
    if (Carte.enVille) { vol = null; envoyerVue(); return Ville.mener({ voler: { x: vue.x, y: vue.y, loin: vue.loin, cap: vue.cap, ms: calme ? 1 : ms } }); }
    const de = { ...V }, d = vue.cap - de.cap;
    vol = { de, vers: { ...vue, cap: de.cap + Math.atan2(Math.sin(d), Math.cos(d)) }, t: 0, ms: calme ? 1 : ms };
    sale = true;
  }
  function tout(ms) {
    const [h, b] = cadre(), pts = [[0, 0]];
    if (tour) tour.trajets.forEach(R => pts.push(...R.p));
    else if (clients.length) apercu().forEach(R => pts.push(...R.p));
    else pts.push(...(Carte.enVille ? [[-190, -150], [190, 150]] : [[-500, -400], [600, 600]]));
    aller(Carte.cadrer(pts, h, b), ms);
  }

  // ---- le magasin
  const reperes = () => Carte.reperes([{ x: 0, y: 0, t: 'C', nom: "CD Test", bleu: 1 },
    ...clients.map((c, i) => ({ ...lieu(c), t: i + 1, nom: c.nom, fait: c.livre }))
      .filter((c, i) => !tour || etat === 'bilan' || i === tour.n || c.fait), ...reperesBarres()]);
  const lieu = c => ({ x: carte.points[2 * c.ici] / 10, y: carte.points[2 * c.ici + 1] / 10 });
  let vus = null;
  function apercu() {
    return vus = vus || [magasin, ...clients.map(c => c.ici), magasin].slice(0, clients.length ? undefined : 0).flatMap((c, i, L) => i ? [Trajet.route(L[i - 1], c)] : []);
  }

  function accueil(ms) {
    etat = 'accueil';
    Carte.basculer(true);
    tour = null;
    carton('');
    barrages = barrages.filter(b => !b.demo);
    trier();
    haut.hidden = $('imprevu').hidden = $('vitesse').hidden = photo.hidden = true;
    Carte.moi(null);
    Carte.choisir(null);
    reperes();
    Carte.itineraire(apercu().map(R => R.p));
    const L = clients.map((c, i) => `<li><i>${i + 1}</i>${esc(c.nom)}<em>${esc(c.ville)}</em></li>`).join('');
    const min = Math.ceil(apercu().reduce((s, R) => s + R.temps, 0) / 60);
    montrer(L
      ? `<h1>${clients.length} livraison${clients.length > 1 ? 's' : ''}, ${min} min de route</h1><ol>${L}</ol><button class="gros" id="go">DÉPART</button><button class="lien" id="plus">Ajouter un ticket</button>`
      : '<h1>Aucune livraison</h1><p>Simulation : clients inventés, rien n\'est envoyé.</p><button class="gros" id="plus">PHOTO DU TICKET</button><button class="gros bord" id="zone">TOURNÉE DE TOUTE LA ZONE</button><button class="lien" id="rue">Corriger une rue</button>' + (barrages.length ? `<button class="lien" id="rouvrir">${barrages.length > 1 ? barrages.length + ' rues barrées : tout rouvrir' : '1 rue barrée : la rouvrir'}</button>` : ''),
    { plus: ticket, ...(L ? { go: partir } : { rue: corriger, zone: tournee, ...(barrages.length ? { rouvrir: () => { barrages = []; garder(); trier(); accueil(); } } : {}) }) });
    if (L && clients.length === TICKETS.length) $('plus').remove();
    tout(ms);
  }

  // ---- la tournée de démonstration : un client ou deux dans chaque commune de la zone, un imprévu signalé, des appels
  function tournee() {
    clients = TICKETS.map(c => ({ ...c, ici: Trajet.rue(c.rue, c.x, c.y) }));
    ranger(0);
    vus = null;
    accueil();
  }

  // ---- le ticket
  function ticket() {
    etat = 'ticket';
    const c = TICKETS.find(t => !clients.some(d => d.nom === t.nom));
    if (!c) return accueil();
    photo.className = '';
    photo.innerHTML = `<div class="ticket"><b>TICKET INVENTÉ</b><hr>${c.L.map(l => `<p><span>1 ${l[0]}</span><span>${euros(l[1])}</span></p>`).join('')}
      <p class="lu"><span>${c.paye ? 'PAYÉ EN LIGNE' : 'À RÉGLER'}</span><span>${euros(total(c))}</span></p><hr><p class="lu"><span>${esc(c.nom)}<br>${esc(c.rue)}<br>${esc(c.ville)}</span></p><p class="lu">${c.tel}</p></div>`;
    photo.hidden = false;
    montrer(`<h1>Ticket ${clients.length + 1}</h1><button class="gros" id="clic">PRENDRE LA PHOTO</button><button class="lien" id="non">Annuler</button>`, { clic: () => lire(c), non: () => accueil() });
  }
  function lire(c) {
    photo.className = 'flash';
    photo.querySelectorAll('.lu').forEach((p, i) => setTimeout(() => p.classList.add('vu'), 250 + 220 * i));
    c = { ...c, ici: Trajet.rue(c.rue, c.x, c.y) };
    clients.push(c);
    ranger(0);
    vus = null;
    const reste = clients.length < TICKETS.length;
    montrer(`<div class="tete"><div><h1>${esc(c.nom)}</h1><p>${esc(c.rue)}, ${esc(c.ville)}<br>${c.tel}</p></div><h1 style="color:var(--rouge)">${c.paye ? '<span class="paye">DÉJÀ PAYÉ</span>' : euros(total(c))}</h1></div>
      ${reste ? '<div class="deux"><button class="gros bord" id="encore">TICKET SUIVANT</button><button class="gros" id="fini">C\'EST TOUT</button></div>' : '<button class="gros" id="fini">C\'EST TOUT</button>'}`,
    { fini: () => accueil(), ...(reste ? { encore: ticket } : {}) });
  }

  // ---- la tournée
  function partir() {
    clients.forEach(c => { c.livre = 0; c.par = ''; });
    tour = { n: 0, trajets: apercu(), metres: 0, temps: 0 };
    preparer();
  }
  // à l'arrêt : le SMS du prochain client est prêt
  function preparer() {
    if (trier()) ranger(tour.n); // une rue vient de rouvrir
    const c = clients[tour.n], R = tour.trajets[tour.n];
    etat = 'sms';
    haut.hidden = $('imprevu').hidden = $('vitesse').hidden = true;
    reperes();
    const o = R.p[0];
    Carte.moi({ x: o[0], y: o[1], cap: Trajet.capVers(R, 0, Math.min(12, R.metres)) });
    Carte.itineraire([R.p]);
    // au moins 2 minutes : le temps que le client descende
    const min = Math.max(2, Math.ceil(R.temps / 60));
    montrer(`<h1>SMS à ${esc(c.nom)}</h1><div class="bulle">${salut()}, c'est le livreur de CD Test 🍕 Je serai en bas de chez vous d'ici ${min} minutes.<br><b>${c.paye ? '✅ Déjà payé, rien à régler' : '💶 À régler : ' + euros(total(c)).replace(' ', '&nbsp;')}</b><br>À tout de suite, merci beaucoup !</div><button class="gros" id="envoi">ENVOYER ET PARTIR</button>`,
    { envoi: () => { rouler(); dire(`Simulation : SMS envoyé à ${c.nom}`); } });
    const [a, b] = cadre();
    aller(Carte.cadrer(R.p, a, b));
  }
  function rouler() {
    const c = clients[tour.n], R = tour.trajets[tour.n];
    etat = 'route';
    haut.hidden = $('imprevu').hidden = $('vitesse').hidden = false;
    haut.innerHTML = '';
    $('vitesse').textContent = 'Simulation ×' + vitesse;
    montrer(c ? `<div class="tete"><div><h2>${esc(c.nom)}</h2><p>${esc(c.ville)}</p><p id="reste"></p></div>${appel}</div>` : '<h2>Retour au magasin</h2><p id="reste"></p>', c ? { appel: appeler(c) } : {});
    vol = null;
    raccord = 0; // la caméra se pose en douceur derrière le scooter
    verrouiller();
    suivi = { R, s: 0, cap: Trajet.capVers(R, 0, Math.min(25, R.metres)) };
    guider(0);
    cadre();
  }
  function guider(dt) {
    const { R } = suivi;
    suivi.s = Math.min(R.temps, suivi.s + dt * vitesse);
    const o = Trajet.ou(R, suivi.s, 's'), cap = Trajet.capVers(R, Math.max(0, Math.min(o.m, R.metres - 12)), Math.min(R.metres, o.m + 25));
    const vers = (a, b, k) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * k;
    suivi.cap = vers(suivi.cap, cap, 1 - Math.exp(-dt * (2 + vitesse / 2)));
    Carte.moi({ x: o.p[0], y: o.p[1], cap: suivi.cap });
    if (Carte.enVille) { if (!raccord) { raccord = 1; envoyerVue(); Ville.mener({ suivre: 1 }); } } else if (verrou) {
    // la caméra rattrape doucement le scooter
    raccord = calme ? 1 : Math.min(1, raccord + dt / 1.1);
    const k = calme ? 1 : (1 - Math.exp(-dt * 3.5)) * raccord * raccord, H = innerHeight, but = { loin: 150, pente: 0.62, sy: Math.min(0.7, (H - marge - 90) / H) };
    V.x += (o.p[0] - V.x) * Math.min(1, k * vitesse);
    V.y += (o.p[1] - V.y) * Math.min(1, k * vitesse);
    V.cap = vers(V.cap, suivi.cap, k);
    for (const q in but) V[q] += (but[q] - V[q]) * k;
    }
    const w = R.virages.find(w => w.m > o.m + 1), d = (w ? w.m : R.metres) - o.m, c = clients[tour.n];
    const titre = d < 15 ? (w ? 'Maintenant' : 'Tu arrives') : Math.round(d / 10) * 10 + ' m';
    const nom = w ? carte.noms[carte.rues[w.i][1]] || 'Rue sans nom' : c ? c.nom : 'Magasin', cle = titre + nom;
    if (haut.dataset.cle !== cle || !haut.firstChild) {
      haut.dataset.cle = cle;
      haut.innerHTML = `${w ? fleche(w.a) : DROIT}<div><b>${titre}</b><span>${esc(nom)}</span></div>`;
    }
    const r = R.temps - o.s;
    $('reste').textContent = r < 60 ? 'Moins d\'une minute' : `Dans ${Math.ceil(r / 60)} min`;
    // la démonstration : un collègue signale un accident, et des clients appellent
    if (c && $('carton').hidden) {
      if (c.imprevu && !c.barre && suivi.s > R.temps * 0.15) { c.barre = 1; signaler('accident', 'Enzo'); } else if (c.rappel && !c.vu && suivi.s > R.temps * 0.45) sonner(c);
    }
    if (suivi && suivi.s >= suivi.R.temps) arriver();
  }
  function arriver() {
    const c = clients[tour.n], R = tour.trajets[tour.n];
    tour.metres += R.metres;
    tour.temps += R.temps;
    haut.hidden = $('imprevu').hidden = $('vitesse').hidden = true;
    if (!c) return bilan();
    etat = 'arrivee';
    Carte.itineraire([]);
    montrer(`<div class="tete"><div><h1>${esc(c.nom)}</h1>${c.paye ? '<span class="paye">DÉJÀ PAYÉ</span>' : '<p>À encaisser</p>'}</div>${appel}</div>
      ${c.paye ? '' : `<div class="euros">${euros(total(c))}</div><div class="deux"><button class="gros bord" id="cb" aria-pressed="false">Carte</button><button class="gros bord" id="es" aria-pressed="false">Espèces</button></div>`}<button class="gros" id="ok">LIVRÉ</button>`,
    { appel: appeler(c), ok: () => {
      if (!c.paye && !c.par) return dire('Carte ou espèces ?');
      c.livre = 1;
      reperes();
      tour.n++;
      if (tour.n < clients.length) preparer();
      else { Carte.itineraire([tour.trajets[tour.n].p]); rouler(); }
    } });
    if (!c.paye) for (const [id, p] of [['cb', 'carte'], ['es', 'especes']]) $(id).onclick = () => {
      c.par = p;
      $('cb').setAttribute('aria-pressed', p === 'carte');
      $('es').setAttribute('aria-pressed', p === 'especes');
    };
    const [, b] = cadre(), l = lieu(c);
    const vue = { x: l.x, y: l.y, cap: Carte.enVille ? undefined : suivi.cap, pente: 0.75, loin: 130, sy: (innerHeight - b) * 0.62 / innerHeight };
    // il cherchait une maison : on ne lui reprend pas la vue
    if (verrou) aller(vue, 700); else { suivi = null; centre = vue; }
  }
  function bilan() {
    etat = 'bilan';
    Carte.moi(null);
    reperes();
    const s = p => clients.filter(c => c.par === p).reduce((t, c) => t + total(c), 0);
    Carte.itineraire(tour.trajets.map(R => R.p));
    montrer(`<h1>Tournée finie</h1><ol><li>Livraisons<em>${clients.length}</em></li><li>Route<em>${(tour.metres / 1000).toFixed(1).replace('.', ',')} km, ${Math.ceil(tour.temps / 60)} min</em></li><li>Espèces à rendre<em>${euros(s('especes'))}</em></li><li>Carte<em>${euros(s('carte'))}</em></li></ol><button class="gros" id="neuf">NOUVELLE TOURNÉE</button>`,
    { neuf: () => { clients = []; vus = null; accueil(); } });
    tout();
  }

  // ---- corriger une rue : gardé sur ce téléphone
  const CLE = 'livraison.rues', marque = r => r.slice(5, 7).concat(r.slice(-2)).join();
  let corrections = {};
  try { corrections = JSON.parse(localStorage.getItem(CLE)) || {}; } catch (e) { /* rien de gardé */ }
  function appliquer() {
    for (const r of carte.rues) {
      const n = corrections[marque(r)];
      if (!n) continue;
      let i = carte.noms.indexOf(n);
      if (i < 0) i = carte.noms.push(n) - 1;
      r[1] = i;
    }
  }
  function corriger() {
    etat = 'corriger';
    Carte.basculer(false); // à plat, pour bien toucher la rue
    choix = null;
    Carte.choisir(null);
    montrer('<h1>Corriger une rue</h1><p>Touche la rue sur la carte.</p><button class="lien" id="fin">Terminé</button>', { fin: () => accueil() });
    verrouiller();
    centre = null;
    if (V.loin > 500) aller({ ...V, x: 0, y: 0, loin: 420, pente: Math.PI / 2, cap: 0 });
  }
  function toucher(px, py) {
    const p = Carte.sol(px, py), pas = Carte.sol(px + 24, py);
    if (!p || !pas) return;
    let mieux = Math.hypot(pas[0] - p[0], pas[1] - p[1]), r = null;
    for (const q of carte.rues) {
      if (q[0] > 8) continue;
      for (let j = 5; j + 3 < q.length; j += 2) {
        const ax = q[j] / 10, ay = q[j + 1] / 10, bx = q[j + 2] / 10 - ax, by = q[j + 3] / 10 - ay;
        const t = Math.min(1, Math.max(0, ((p[0] - ax) * bx + (p[1] - ay) * by) / (bx * bx + by * by || 1))), d = Math.hypot(p[0] - ax - t * bx, p[1] - ay - t * by);
        if (d < mieux) { mieux = d; r = q; }
      }
    }
    if (!r) return;
    choix = r[1] < 0 ? [r] : carte.rues.filter(q => q[1] === r[1]);
    Carte.choisir(choix);
    const n = carte.noms[r[1]];
    montrer(`<h1>${n ? esc(n) : 'Rue sans nom'}</h1><input id="nom" aria-label="Le vrai nom de la rue" placeholder="Son vrai nom" maxlength="60" autocomplete="off" enterkeyhint="done"><button class="gros" id="ok">CORRIGER</button><button class="lien" id="fin">Terminé</button>`,
    { fin: () => accueil(), ok: () => {
      const neuf = $('nom').value.trim();
      if (!neuf) return $('nom').focus();
      choix.forEach(q => { corrections[marque(q)] = neuf; });
      let garde = true;
      try { localStorage.setItem(CLE, JSON.stringify(corrections)); } catch (e) { garde = false; }
      appliquer();
      Carte.lireNoms();
      corriger();
      dire(garde ? 'Corrigé, gardé sur ce téléphone' : 'Corrigé, mais pas gardé');
    } });
  }

  // ---- les doigts sur la carte simple (dans la ville, ce sont les gestes de sa page) : un doigt fait glisser (avec élan), deux doigts zooment et tournent, toucher s'approche
  // La vue est verrouillée sur le livreur ; un doigt la libère, « Centrer » (ou l'étape suivante) la reverrouille.
  const doigts = new Map(), toile = $('dessus'), LOIN = [40, 4500];
  let bouge = 0, touche = 0;
  const milieu = () => { const P = [...doigts.values()], n = P.length; return [P.reduce((s, q) => s + q[0], 0) / n, P.reduce((s, q) => s + q[1], 0) / n, n > 1 ? Math.hypot(P[0][0] - P[1][0], P[0][1] - P[1][1]) : 0, n > 1 ? Math.atan2(P[1][1] - P[0][1], P[1][0] - P[0][0]) : 0]; };
  function liberer() {
    vol = null;
    if (!verrou || etat === 'corriger') return;
    verrou = false;
    $('centrer').hidden = false;
  }
  function borner() {
    V.x = Math.max(bords[0], Math.min(bords[1], V.x));
    V.y = Math.max(bords[2], Math.min(bords[3], V.y));
    sale = true;
  }
  toile.onpointerdown = e => {
    toile.setPointerCapture(e.pointerId);
    if (e.isPrimary) doigts.clear(); // un doigt dont l'iPhone a oublié la fin ne compte plus
    if (!doigts.size) { bouge = 0; touche = e.timeStamp; }
    doigts.set(e.pointerId, [e.clientX, e.clientY]);
    elan = null;
    if (document.activeElement) document.activeElement.blur();
  };
  toile.onpointermove = e => {
    const p = doigts.get(e.pointerId);
    if (!p) return;
    const avant = milieu();
    bouge += Math.hypot(e.clientX - p[0], e.clientY - p[1]);
    doigts.set(e.pointerId, [e.clientX, e.clientY]);
    if (bouge < 9) return;
    liberer();
    const m = milieu();
    const a = Carte.sol(avant[0], avant[1]);
    if (avant[2] && m[2]) { zoomer(avant[2] / m[2]); V.cap -= Math.atan2(Math.sin(m[3] - avant[3]), Math.cos(m[3] - avant[3])); }
    const b = Carte.sol(m[0], m[1]);
    if (!a || !b) return;
    // près de l'horizon, un petit geste irait trop loin
    const dx = a[0] - b[0], dy = a[1] - b[1], k = Math.min(1, V.loin * 0.3 / (Math.hypot(dx, dy) || 1));
    V.x += dx * k;
    V.y += dy * k;
    const dt = Math.max(0.008, (e.timeStamp - (toile.t || 0)) / 1000), r = dt > 0.1 ? 0 : 0.6;
    toile.v = [(toile.v ? toile.v[0] : 0) * r + dx * k / dt * (1 - r), (toile.v ? toile.v[1] : 0) * r + dy * k / dt * (1 - r)];
    toile.t = e.timeStamp;
    borner();
  };
  toile.onpointerup = toile.onpointercancel = e => {
    if (!doigts.delete(e.pointerId) || doigts.size) { toile.v = null; return; }
    if (bouge < 9) {
      if (e.type !== 'pointerup' || e.timeStamp - touche > 500) return;
      if (etat === 'corriger') return toucher(e.clientX, e.clientY);
      const p = Carte.sol(e.clientX, e.clientY);
      if (!p) return;
      liberer();
      const haut = V.loin > 85, loin = haut ? Math.max(58, V.loin / 3) : V.loin;
      aller({ x: p[0], y: p[1], cap: V.cap, sy: V.sy, loin, pente: V.pente }, 900, true);
    } else if (toile.v && e.timeStamp - toile.t < 80 && !calme) elan = toile.v;
    toile.v = null;
  };
  const zoomer = k => { V.loin = Math.max(LOIN[0], Math.min(LOIN[1], V.loin * k)); sale = true; };
  toile.onwheel = e => { e.preventDefault(); liberer(); zoomer(Math.exp(e.deltaY / 500)); };
  $('centrer').onclick = () => {
    verrouiller();
    if (suivi) raccord = 0; else if (centre) aller(centre, 700);
    sale = true;
  };
  $('imprevu').onclick = demander;
  $('vitesse').onclick = () => { vitesse = { 1: 5, 5: 15, 15: 1 }[vitesse]; $('vitesse').textContent = 'Simulation ×' + vitesse; };

  // ---- une image, seulement quand quelque chose bouge
  function image(t) {
    const dt = Math.min(0.1, (t - dernier) / 1000);
    dernier = t;
    if (vol) {
      vol.t = Math.min(1, vol.t + dt * 1000 / vol.ms);
      const k = vol.t * vol.t * (3 - 2 * vol.t);
      for (const q in vol.de) V[q] = q === 'loin' ? vol.de.loin * (vol.vers.loin / vol.de.loin) ** k : vol.de[q] + (vol.vers[q] - vol.de[q]) * k;
      if (vol.t === 1) vol = null;
      sale = true;
    }
    if (elan) {
      const f = Math.exp(-dt * 3.1);
      V.x += elan[0] * dt; V.y += elan[1] * dt;
      elan = elan.map(v => v * f);
      if (Math.hypot(...elan) < V.loin * 0.01) elan = null;
      borner();
    }
    if (suivi) { guider(dt); sale = true; }
    if (sale && photo.hidden) sale = !Carte.dessiner();
    requestAnimationFrame(image);
  }

  async function demarrer() {
    try {
      const r = await fetch('donnees/carte.json?v=' + VERSION);
      if (!r.ok) throw new Error(r.status);
      carte = await r.json();
      appliquer();
      Trajet.charger(carte);
      if (!Carte.charger(carte, $('fond'), toile)) throw new Error('webgl');
    } catch (e) {
      bas.innerHTML = `<h1>La carte ne s'ouvre pas</h1><p>${e.message === 'webgl' ? 'Ce navigateur ne sait pas afficher la 3D.' : 'Vérifie ta connexion, puis recharge la page.'}</p>`;
      return;
    }
    magasin = Trajet.carrefour(0, 0);
    bords = [0, 1].flatMap(a => { let u = 1e9, v = -1e9; for (let i = a; i < carte.points.length; i += 2) { u = Math.min(u, carte.points[i] / 10); v = Math.max(v, carte.points[i] / 10); } return [u, v]; });
    addEventListener('resize', () => { Carte.taille(); cadre(); if (etat === 'accueil') tout(1); });
    document.fonts.ready.then(() => { cadre(); });
    lireBarrages();
    accueil(1);
    const heure = () => { const d = new Date(); Carte.heure = d.getHours() + d.getMinutes() / 60; };
    heure();
    setInterval(() => { heure(); if (trier() || barrages.length) reperes(); }, 60000);
    const simple = /[?&]simple\b/.test(location.search), tard = setTimeout(() => { Carte.attendre(false); sale = true; }, 12000);
    Carte.attendre(!simple);
    if (!simple) Ville.charger({
      prete: () => { clearTimeout(tard); Carte.attendre(false); if (etat !== 'corriger') Carte.basculer(true); cadre(); if (etat === 'accueil') tout(1); else if (suivi) raccord = 0; sale = true; },
      image: m => {
        if (!Carte.enVille) return;
        Carte.vueVille(m);
        if (m.libre === verrou) { verrou = !m.libre; $('centrer').hidden = verrou; }
      },
      lente: t => { Carte.attendre(false); Carte.basculer(false); cadre(); dire(t); }
    }).catch(() => { Ville.fermer(); Carte.attendre(false); sale = true; });
    requestAnimationFrame(t => { dernier = t; image(t); });
  }
  demarrer();

  // une version plus neuve est en ligne : l'appli se recharge seule, jamais pendant une tournée
  async function nouvelle() {
    if (document.hidden || etat !== 'accueil' || clients.length) return;
    try {
      const { v } = await (await fetch('version.json?t=' + Date.now(), { cache: 'no-store' })).json();
      if (!v || v === VERSION || sessionStorage.getItem('livraison.version') === v) return;
      sessionStorage.setItem('livraison.version', v);
      await fetch(location.pathname, { cache: 'reload' }); // remplace la page gardée par le téléphone
      if (etat === 'accueil' && !clients.length) location.reload();
    } catch (e) { /* hors ligne : on garde celle-ci */ }
  }
  setTimeout(nouvelle, 1500);
  document.addEventListener('visibilitychange', nouvelle);
  addEventListener('gesturestart', e => e.preventDefault(), { passive: false }); // l'iPhone n'agrandit pas la page à la place de la carte
}
