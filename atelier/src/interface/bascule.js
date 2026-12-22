// [interface/bascule.js] (îles d'essai, commande claude/prompt-iles-essai.md, contrat docs/ILES-ESSAI-CONTRAT.md) Les sauvegardes du téléphone : la vraie île et les îles d'essai.
// Son propre <script>, AVANT les jeux et le lobby (build.py) : il remet d'aplomb un changement d'île coupé avant que quiconque lise sa sauvegarde.
// La sauvegarde CHARGÉE est toujours dans les clés de toujours (CLES : `ile5-save`, `dernier-toit-v1`) : le lobby et Dernier Toit n'en savent rien.
// Les autres attendent dans `ile5-slot/<id>/<clé>` : id 'vraie' (la vraie île, quand une île d'essai est chargée), 'e1', 'e2'… (une île d'essai à soi), 'p1'… (le perso d'essai d'un pote).
// `ile5-actif` : l'id chargé ('' = la vraie île). `ile5-essais` : la liste (commune à toutes les sauvegardes) [{ id, nom, sorte: 'mien'|'pote', code, role, depart, cree }].
// Changer d'île (ESSAI.aller) : un journal `ile5-bascule` { de, vers, etape } : 1) la sauvegarde chargée est copiée dans son tiroir (étape 2 écrite ensuite), 2) celle d'arrivée est posée
// dans les clés de toujours, 3) `ile5-actif` = vers, le journal est effacé, la page est rechargée. Coupé à l'étape 1 : on reste où l'on était (rien n'a bougé) ; à l'étape 2 : on refait 2 et 3.
// Pendant ce temps plus rien n'écrit la sauvegarde (window.__bascule : persist() s'arrête), même la page qui part.
// Communs à toutes les sauvegardes : le nom (`ile5-nom`), le compte du serveur (`ile5-nuage*`), le mode DEV (dev, devOk, devOpt, recopiés d'une sauvegarde à l'autre), le mot secret (`ile5-essai-mot`), la liste.
(function () {
  const LS = window.localStorage,
    CLES = ['ile5-save', 'dernier-toit-v1'],
    KA = 'ile5-actif',
    KB = 'ile5-bascule',
    KL = 'ile5-essais',
    KP = 'ile5-apres',
    KM = 'ile5-essai-mot',
    MAXMIEN = 6,
    // l'empreinte (SHA-256) du mot secret de Frédéric : le mot n'est écrit nulle part ; un test peut en poser une autre (window.__essaiEmpreinte)
    EMPREINTE = window.__essaiEmpreinte || '4654d793972c3b6a1d48fb0ab58d9cb0de46c3d33d605f9222c283dfaa12d420';
  const tiroir = (id, k) => 'ile5-slot/' + id + '/' + k;
  const lit = k => {
    try {
      return LS.getItem(k);
    } catch (_) {
      return null;
    }
  };
  let memo = null; // la réponse d'ESSAI.essai(), effacée par toute écriture
  const met = (k, v) => {
    memo = null;
    if (v === null || v === undefined) LS.removeItem(k);
    else LS.setItem(k, v);
  };
  const json = (s, d) => {
    try {
      const v = JSON.parse(s);
      return v === null || v === undefined ? d : v;
    } catch (_) {
      return d;
    }
  };
  const actif = () => lit(KA) || '';
  // la sauvegarde d'arrivée posée dans les clés de toujours, avec le mode DEV de celle qui part
  function poser(vers, dev) {
    for (const k of CLES) {
      let v = lit(tiroir(vers || 'vraie', k));
      if (k === 'ile5-save') {
        const o = json(v, null) || { shards: 300, lv: {} }; // rien dans le tiroir : comme un joueur qui ouvre le jeu pour la première fois
        if (dev) Object.assign(o, dev);
        v = JSON.stringify(o);
      }
      met(k, v);
    }
  }
  // (au chargement) un changement d'île coupé : on le termine ou on l'oublie
  function reprendre() {
    const B = json(lit(KB), null);
    if (!B || typeof B !== 'object') return;
    if (B.etape >= 2) {
      poser(B.vers, B.dev);
      met(KA, B.vers || null);
    }
    met(KB, null);
  }
  try {
    reprendre();
  } catch (_) {}
  // (V25.5) « Retour » du menu DEV coupé au milieu (lobby/dev.js, ldvRetour) : on le termine
  try {
    const R = json(lit('ile5-retour'), null);
    if (R && R.go && typeof R.s2 === 'string' && R.id === actif()) {
      met('ile5-save', R.s2);
      met('dernier-toit-v1', R.d == null ? null : R.d);
      delete R.go;
      delete R.s2;
      met('ile5-retour', JSON.stringify(R));
    }
  } catch (_) {}
  const liste = () => {
    const L = json(lit(KL), []);
    return Array.isArray(L) ? L.filter(o => o && typeof o.id === 'string' && /^[ep]\d+$/.test(o.id)) : [];
  };
  const ecrireListe = L => met(KL, JSON.stringify(L));
  const info = id => liste().find(o => o.id === id) || null;
  const neuf = p => {
    const L = liste();
    for (let i = 1; i < 99; i++) if (!L.some(o => o.id === p + i)) return p + i;
    return p + Date.now();
  };
  // une copie de la vraie sauvegarde, sans ce qui la lie à ses îles en ligne (un nouveau code viendra tout seul) ; sansVillage : le perso seul (le perso d'essai d'un pote)
  function copieVraie(sansVillage) {
    const s = json(actif() ? lit(tiroir('vraie', 'ile5-save')) : lit('ile5-save'), null);
    if (!s) return null;
    Object.assign(s, { monCrew: '', monSync: '', crews: [], invites: [], apd: {}, rendus: {}, crewIci: '', selVu: {} });
    if (sansVillage)
      for (const k of ['vil', 'terr', 'evo', 'place', 'chf', 'carr', 'met', 'beb', 'geants']) delete s[k];
    return s;
  }
  const dtVraie = () => (actif() ? lit(tiroir('vraie', 'dernier-toit-v1')) : lit('dernier-toit-v1'));
  const E = {
    CLES,
    MAXMIEN,
    actif,
    liste,
    info,
    ecrireListe,
    // l'île chargée est-elle une île d'essai ? et laquelle (l'entrée de la liste)
    // (fluidité, 22/12) gardée jusqu'à la fin du tour de code : semer la forêt la demande des centaines de milliers de fois d'affilée, et relire puis
    // décoder la liste à chaque fois figeait le jeu 15 s (en entrant sur l'île, après chaque construction)
    essai() {
      if (!memo) {
        memo = { e: actif() ? info(actif()) : null };
        queueMicrotask(() => (memo = null));
      }
      return memo.e;
    },
    // la vraie sauvegarde (l'objet), où qu'elle soit ; null si c'est elle qui est chargée (lire `save`)
    vraie: () => (actif() ? json(lit(tiroir('vraie', 'ile5-save')), {}) : null),
    // le mot secret a-t-il été tapé sur ce téléphone ?
    motOk: () => lit(KM) === EMPREINTE,
    // essaie un mot : vrai s'il est bon (gardé dans le téléphone) ; SHA-256 (crypto.subtle)
    async tester(mot) {
      const m = String(mot || '').trim();
      if (!m || !(window.crypto && crypto.subtle)) return false;
      const h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(m)),
        x = Array.from(new Uint8Array(h), b => b.toString(16).padStart(2, '0')).join('');
      if (x !== EMPREINTE) return false;
      met(KM, x);
      return true;
    },
    // une nouvelle île d'essai à soi : depart 'neuve' | 'copie' | 'max' ; rend son entrée (ou null : 6 au plus)
    creer(depart, nom) {
      const L = liste();
      if (L.filter(o => o.sorte === 'mien').length >= MAXMIEN) return null;
      const id = neuf('e'),
        n = L.filter(o => o.sorte === 'mien').length + 1,
        o = {
          id,
          sorte: 'mien',
          depart,
          code: '',
          nom: String(
            nom || 'Essai ' + n + ' · ' + { neuve: 'île neuve', copie: 'copie', max: 'au maximum' }[depart]
          ).slice(0, 30),
          cree: Date.now()
        };
      for (const k of CLES) met(tiroir(id, k), null);
      if (depart === 'copie') {
        met(tiroir(id, 'ile5-save'), JSON.stringify(copieVraie(false) || { shards: 300, lv: {} }));
        met(tiroir(id, 'dernier-toit-v1'), dtVraie());
      }
      L.push(o);
      ecrireListe(L);
      return o;
    },
    // le perso d'essai d'un pote pour l'île d'essai `code` (une copie de son vrai perso, sans son village) ; rend l'entrée (déjà là : la même)
    creerPote(code, nom, role) {
      const L = liste(),
        d = L.find(o => o.sorte === 'pote' && o.code === code);
      if (d) {
        if (role) d.role = role;
        ecrireListe(L);
        return d;
      }
      const id = neuf('p'),
        o = {
          id,
          sorte: 'pote',
          code,
          role: role || 'invite',
          nom: String(nom || 'Île d’essai').slice(0, 30),
          cree: Date.now()
        };
      met(tiroir(id, 'ile5-save'), JSON.stringify(copieVraie(true) || { shards: 300, lv: {} }));
      met(tiroir(id, 'dernier-toit-v1'), dtVraie());
      L.push(o);
      ecrireListe(L);
      return o;
    },
    // changer une entrée de la liste (nom, code, rôle)
    maj(id, champs) {
      const L = liste(),
        o = L.find(x => x.id === id);
      if (!o) return;
      Object.assign(o, champs);
      ecrireListe(L);
    },
    // jeter une île d'essai (ou un perso d'essai) : sa sauvegarde et son entrée ; jamais celle qui est chargée ni la vraie
    jeter(id) {
      if (!id || id === 'vraie' || id === actif()) return false;
      for (const k of CLES) met(tiroir(id, k), null);
      ecrireListe(liste().filter(o => o.id !== id));
      return true;
    },
    // ce qu'il faut faire en arrivant (posé par aller) : lu une seule fois
    apres() {
      const a = json(lit(KP), null);
      met(KP, null);
      return a && typeof a === 'object' ? a : null;
    },
    // aller sur la sauvegarde `vers` ('' = la vraie île), puis faire `apres` en arrivant ({ aller: code }, { rejoindre: code }, { inviter: code }, { max: 1 }…) ;
    // o.coupe (tests) : s'arrêter juste après cette étape, comme une page coupée ; o.sansRecharger (tests)
    aller(vers, apres, o) {
      o = o || {};
      vers = vers || '';
      const de = actif();
      if (vers && !info(vers)) return false;
      window.__bascule = true; // plus aucune écriture de la sauvegarde d'ici au rechargement
      const cur = json(lit('ile5-save'), {}),
        dev = { dev: !!cur.dev, devOk: !!cur.devOk, devOpt: cur.devOpt || {} };
      if (vers === de) {
        met(KP, apres ? JSON.stringify(apres) : null);
        if (!o.sansRecharger) location.reload();
        return true;
      }
      met(KB, JSON.stringify({ de, vers, etape: 1, dev }));
      if (o.coupe === 1) return true;
      for (const k of CLES) met(tiroir(de || 'vraie', k), lit(k));
      met(KB, JSON.stringify({ de, vers, etape: 2, dev }));
      if (o.coupe === 2) return true;
      poser(vers, dev);
      if (o.coupe === 3) return true;
      met(KA, vers || null);
      met(KP, apres ? JSON.stringify(apres) : null);
      met(KB, null);
      for (const k of CLES) met(tiroir(vers || 'vraie', k), null); // la sauvegarde chargée ne reste pas en double (après le journal : coupé ici, rien ne manque)
      if (!o.sansRecharger) location.reload();
      return true;
    }
  };
  window.ESSAI = E;
})();
