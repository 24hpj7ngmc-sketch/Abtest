// « Du dessin à la 3D » (étape 11 de l'Atelier pro, 05/12, croquis validés par Frédéric et son pote) : ce que l'Atelier (12-nouveau.js) et
// Planche (src/planche/js/04-page2d.js) partagent pour les fiches en attente de la 3D. fabriquer.py recopie ce fichier au début de
// Planche, comme 12-icones.js : rien ici ne dépend de l'un ou de l'autre (seulement le navigateur), et tout est rangé dans F3.
// - Les fiches en attente : localStorage « atelier.fiches » (une liste : { code, nom, de: 'photo' | 'dessin', d: l'id du dessin de Planche,
//   page, projet, cat, q, env: quand elle est partie vers son Claude }) ; Planche en crée (« Faire en 3D… ») et l'Atelier aussi
//   (« Nouveau modèle »). Les fiches faites (leur modèle est arrivé) : localStorage « atelier.fichesfaites » ({ code, nom, de, d, fait:
//   'page|id' du modèle, q }), pour relier le dessin et son modèle (« 3D prête », « Voir en 3D », « Voir le dessin »).
// - L'envoi en un geste : le partage du téléphone, avec l'image et un message tout prêt pour son Claude (le code de la fiche et ce qu'il doit
//   faire : LISEZMOI § 2, point 8 ; depuis le 05/12, à la demande de Frédéric, d'abord ses questions, puis ses croquis, et la 3D seulement
//   quand ils sont validés : que tout le monde soit d'accord, sans malentendu ; depuis le 06/12, il est aussi écrit sous l'image, car
//   l'appli Claude d'Android jette le texte) ; le message est aussi copié (une appli peut ne garder que l'image) ; sans partage : l'image est
//   enregistrée et le message copié.
const F3 = (() => {
  const CLE = 'atelier.fiches',
    FAITES = 'atelier.fichesfaites';
  const liste = k => {
    try {
      const l = JSON.parse(localStorage.getItem(k) || '[]');
      return Array.isArray(l) ? l.filter(f => f && typeof f.code === 'string') : [];
    } catch (_) {
      return [];
    }
  };
  const ecrire = (k, L) => {
    try {
      localStorage.setItem(k, JSON.stringify(L));
      return true;
    } catch (_) {
      return false;
    }
  };
  // un code facile à dicter (sans 0/O ni 1/I/L), jamais déjà pris
  function code(L) {
    const A = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789',
      pris = new Set((L || liste(CLE)).concat(liste(FAITES)).map(f => f.code));
    let c;
    do {
      c = 'F';
      for (let i = 0; i < 5; i++) c += A[Math.floor(Math.random() * A.length)];
    } while (pris.has(c));
    return c;
  }
  // une fiche faite : gardée (200 au plus), pour relier le dessin et son modèle
  function noterFaite(f, ref) {
    const L = liste(FAITES).filter(x => x.code !== f.code);
    L.unshift({ code: f.code, nom: f.nom, de: f.de, d: f.d || '', fait: ref, q: Date.now() });
    ecrire(FAITES, L.slice(0, 200));
  }
  // où en est la 3D d'un dessin de Planche : la fiche faite ({ etat: 'faite', fait }), sinon celle en attente ('envoyee' ou 'prete'), sinon null
  function pourDessin(id) {
    if (!id) return null;
    const ff = liste(FAITES).find(f => f.d === id);
    if (ff) return { etat: 'faite', f: ff, fait: ff.fait };
    const f = liste(CLE).find(x => x.de === 'dessin' && x.d === id);
    return f ? { etat: f.env ? 'envoyee' : 'prete', f } : null;
  }
  // la fiche faite d'un modèle ('page|id'), s'il vient d'une fiche
  const pourModele = ref => liste(FAITES).find(f => f.fait === ref) || null;
  const ETATS = {
    prete: ['Fiche prête', '#9aa1ad'],
    envoyee: ['Envoyé à ton Claude', '#8fa5ff'],
    faite: ['3D prête', '#3ecf8e']
  };
  // le nom de l'image et son chemin dans dessin/images/ (le dossier d'après la catégorie)
  const slug = s =>
    String(s || '')
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 40);
  const dossier = cat => (/h[eé]ros/i.test(cat || '') ? 'heros' : /b[aâ]timent/i.test(cat || '') ? 'batiments' : /carte/i.test(cat || '') ? 'cartes' : 'divers');
  const nomImage = (f, type) => 'fiche-' + f.code + '-' + (slug(f.nom) || 'modele') + (/jpe?g/.test(type || '') ? '.jpg' : '.png');
  const chemin = (f, type) => dossier(f.cat) + '/' + nomImage(f, type);
  const ILES = { 'index.html': 'Île céleste', 'toit.html': 'Dernier Toit', 'ile.html': 'L’Île des Cinq' };
  // le message pour son Claude ; avec taille ({ w, h } : le dessin avant le cadre « Pour Claude », voir avecConsignes), l'étape 3 dit de
  // ranger le dessin seul
  function message(f, type, projet, taille) {
    const ch = chemin(f, type),
      cat = f.cat || 'Créatures';
    return [
      'Fiche ' + f.code + ' : fais ce dessin en 3D.',
      'Nom : ' + f.nom + ' · catégorie ' + cat + ' · ' + (ILES[f.page] || ILES['index.html']) + (projet ? ' · projet ' + projet : '') + '.',
      '1. D’abord, pose-moi toutes tes questions d’un coup, numérotées, avec pour chacune ta proposition (je réponds « ok » ou je change) :',
      '   – les couleurs de chaque partie ;',
      '   – sa taille à côté d’un joueur de 1,70 m ;',
      '   – ce que le dessin ne montre pas (le dos, les côtés, le dessous) ;',
      '   – symétrique ou pas ;',
      '   – ce qui bouge, et comment (flotte, marche, respire…) ;',
      '   – le rendu : dessin animé (cel shading) ou normal, lisse ou en facettes ;',
      '   – les détails qui peuvent se lire de deux façons (un trait, un accessoire, un motif).',
      '   Ne devine pas : si une réponse manque, redemande.',
      '2. Puis montre-moi ici des croquis de ce que tu vas faire : de face, de profil, de dos et de trois quarts, en couleurs, à côté d’un personnage de 1,70 m. Tant que je n’ai pas dit « ok », refais les croquis : pas de 3D avant.',
      taille
        ? '3. Une fois validé, range le dessin seul dans dessin/images/' + ch + ' : le haut à gauche de l’image jointe, ' + taille.w + ' × ' + taille.h + ' px, sans le cadre « Pour Claude ».'
        : '3. Une fois validé, range l’image jointe dans dessin/images/' + ch + '.',
      '4. Fabrique le modèle (une proposition de dessin/modeles/, LISEZMOI § 3 bis), avec ces lignes (LISEZMOI § 2, points 6 à 8) :',
      "   fiche = '" + f.code + "' ; origine = { de: '" + (f.de === 'photo' ? 'main' : 'app') + "', dessin: '" + ch + "' } ; categorie = '" + cat + "'.",
      '5. Publie : le modèle prend la place de la fiche tout seul dans mon Atelier.'
    ].join('\n');
  }
  async function copier(t) {
    try {
      await navigator.clipboard.writeText(t);
      return true;
    } catch (_) {
      return false;
    }
  }
  // les consignes écrites sur l'image (06/12, demandé par Frédéric : vu sur le téléphone de son pote, l'appli Claude d'Android envoie
  // l'image toute seule et jette le texte du partage) : sous le dessin, un cadre « Pour Claude » avec tout le message. Le dessin reste tel
  // quel en haut à gauche (un très grand est d'abord réduit) ; le cadre fait au moins 1200 px de large, pour rester lisible. Renvoie
  // { blob, texte } ; si le navigateur ne sait pas faire : l'image et le message d'avant.
  async function avecConsignes(blob, f, projet) {
    try {
      const bm = await createImageBitmap(blob);
      const k = Math.min(1, Math.sqrt(8e6 / (bm.width * bm.height))),
        w = Math.round(bm.width * k),
        h = Math.round(bm.height * k);
      const texte = message(f, blob.type, projet, { w, h }),
        L = Math.max(w, 1200),
        fs = Math.round(L / 46),
        pad = Math.round(fs * 1.4),
        lh = Math.round(fs * 1.45),
        haut = Math.round(fs * 1.15);
      const c = document.createElement('canvas'),
        x = c.getContext('2d');
      x.font = fs + 'px sans-serif';
      const lignes = [];
      for (const m of texte.split('\n')) {
        let l = m.match(/^ */)[0];
        for (const mot of m.trim().split(' ')) {
          const t = l.trim() ? l + ' ' + mot : l + mot;
          if (l.trim() && x.measureText(t).width > L - 2 * pad) {
            lignes.push(l);
            l = '   ' + mot;
          } else l = t;
        }
        lignes.push(l);
      }
      const hb = pad * 2 + Math.round(haut * 2) + lignes.length * lh;
      c.width = L;
      c.height = h + hb;
      x.drawImage(bm, 0, 0, w, h);
      bm.close && bm.close();
      x.fillStyle = '#f4f5f7';
      x.fillRect(0, h, L, hb);
      x.fillStyle = '#5b7cfa';
      x.fillRect(0, h, L, Math.round(fs * 0.35));
      x.fillStyle = '#1b1e24';
      x.font = 'bold ' + haut + 'px sans-serif';
      x.fillText('POUR CLAUDE · FICHE ' + f.code + ' · À LIRE AVANT DE COMMENCER', pad, h + pad + haut);
      x.fillStyle = '#2a2e36';
      x.font = fs + 'px sans-serif';
      lignes.forEach((l, i) => x.fillText(l, pad, h + pad + Math.round(haut * 2) + fs + i * lh));
      const jpg = /jpe?g/.test(blob.type || '');
      const b = await new Promise(r => c.toBlob(r, jpg ? 'image/jpeg' : 'image/png', 0.92));
      c.width = 0;
      if (b) return { blob: b, texte };
    } catch (_) {}
    return { blob, texte: message(f, blob.type, projet) };
  }
  // l'envoi : 'partage' (le partage du téléphone a servi), 'enregistre' (pas de partage : l'image téléchargée), 'annule' ; l'image part
  // avec ses consignes écrites dessous (avecConsignes), et le message aussi en texte (et copié)
  async function partager(blob0, f, projet) {
    const { blob, texte } = await avecConsignes(blob0, f, projet);
    const fichier = new File([blob], nomImage(f, blob.type), { type: blob.type || 'image/png' });
    await copier(texte);
    try {
      if (navigator.canShare && navigator.share) {
        const d = { files: [fichier], text: texte, title: 'Fiche ' + f.code };
        if (navigator.canShare(d)) {
          await navigator.share(d);
          return 'partage';
        }
      }
    } catch (e) {
      if (e && e.name === 'AbortError') return 'annule';
    }
    const a = document.createElement('a'),
      u = URL.createObjectURL(blob);
    a.href = u;
    a.download = fichier.name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(u), 4000);
    return 'enregistre';
  }
  // le suivi en trois étapes (la fiche des deux côtés) : un bloc <div class="f3suivi">
  function suivi(etat, f, quand) {
    const d = document.createElement('div');
    d.className = 'f3suivi';
    const q = t => (t && quand ? quand(t) : '');
    const L = [
      ['Fiche prête', q(f && f.q)],
      ['Envoyée à ton Claude', f && f.env ? q(f.env) + ' · ses questions, ses croquis, puis la 3D' : 'pas encore'],
      ['Modèle 3D prêt', etat === 'faite' ? q(f && f.q) : 'il apparaît tout seul, à la place de la fiche']
    ];
    const n = etat === 'faite' ? 3 : etat === 'envoyee' ? 2 : 1;
    L.forEach(([t, s], i) => {
      const e = document.createElement('div');
      e.className = 'f3et' + (i < n ? ' fait' : i === n ? ' en' : '');
      const r = document.createElement('span');
      r.className = 'f3rond';
      if (i < n) r.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
      const tx = document.createElement('span');
      tx.className = 'f3tx';
      const b = document.createElement('b');
      b.textContent = t;
      const p = document.createElement('span');
      p.textContent = s;
      tx.append(b, p);
      e.append(r, tx);
      d.appendChild(e);
    });
    return d;
  }
  // « Voir en 3D » : le modèle dans la page 3D de son île ('page|id')
  function voirEn3D(ref) {
    const i = String(ref || '').indexOf('|');
    if (i < 0) return;
    try {
      sessionStorage.setItem('atelier.ouvrir', 'p3');
      sessionStorage.setItem('atelier.accueil', 'vu');
    } catch (_) {}
    location.href = ref.slice(0, i) + '#m=' + encodeURIComponent(ref.slice(i + 1));
  }
  return {
    lire: () => liste(CLE),
    ecrire: L => ecrire(CLE, L),
    faites: () => liste(FAITES),
    code,
    noterFaite,
    pourDessin,
    pourModele,
    ETATS,
    nomImage,
    chemin,
    message,
    avecConsignes,
    copier,
    partager,
    suivi,
    voirEn3D,
    ILES
  };
})();
