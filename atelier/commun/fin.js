// [commun/fin.js] L'écran de fin, le même dans tous les mini-jeux : FIN.
// Squelette (1er déc. 2026, maquettes validées par Frédéric : portail-fa à portail-fe) : VICTOIRE / DÉFAITE, deux onglets Gains | Stats,
// les gains qui montent l'un après l'autre, les stats seul ou comparées à plusieurs, un ou deux boutons (+ ceux du jeu).
// Le module est pur : il ne sait rien du jeu, ne garde rien, ne parle pas au lobby. Contrat : atelier/docs/CONTRAT-SQUELETTE.md §1 et §2.
// L'original est atelier/commun/fin.js ; les jeux en ont une copie refaite par atelier/outils/communs.sh (ne jamais modifier une copie).
// Mode d'emploi : atelier/commun/SQUELETTE.md.
const FIN = (() => {
  // le CSS est injecté par le fichier, comme carte-menu.js ; variables du jeu avec une valeur de secours
  const CSS = `
.fin-voile{position:absolute;inset:0;z-index:1000;display:flex;align-items:center;justify-content:center;box-sizing:border-box;background:rgba(5,18,25,.72);
  padding:max(10px,env(safe-area-inset-top,0px)) max(24px,env(safe-area-inset-right,0px)) max(10px,env(safe-area-inset-bottom,0px)) max(24px,env(safe-area-inset-left,0px));
  touch-action:none;-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent;color:var(--fg,#ecf7f8);font:14px var(--body,'Fira Sans','Segoe UI',system-ui,sans-serif)}
.fin-voile *{box-sizing:border-box}
.fin-carte{display:flex;flex-direction:column;gap:8px;width:min(720px,100%);max-height:100%;overflow:hidden;padding:12px 16px;border-radius:14px;
  background:var(--panel-solid,#0d2a37);border:1px solid var(--line,rgba(170,225,235,.24))}
.fin-carte>*{flex:none}
.fin-fh{display:flex;align-items:center;gap:10px}
.fin-fh>div{min-width:0}
.fin-ft{font:900 30px var(--display,'Fira Sans','Trebuchet MS',sans-serif);letter-spacing:.08em;line-height:1;color:var(--gold,#ffcf5a)}
.fin-ft.def{color:var(--danger,#ff7a6b)}
.fin-fs{margin-top:3px;color:var(--mute,#a2c0c7);font-size:12.5px;line-height:1.25}
.fin-esp{flex:1}
.fin-rec{flex:none;border:1px solid var(--gold,#ffcf5a);color:var(--gold,#ffcf5a);border-radius:999px;padding:5px 12px;font:700 13px var(--display,'Fira Sans',sans-serif);white-space:nowrap}
.fin-seg{display:flex;border:1px solid var(--line,rgba(170,225,235,.24));border-radius:999px;overflow:hidden}
.fin-seg button{position:relative;flex:1;margin:0;border:0;border-radius:0;background:transparent;color:var(--mute,#a2c0c7);padding:6px 8px;font:700 13px var(--display,'Fira Sans',sans-serif);touch-action:manipulation}
.fin-seg button::after{content:'';position:absolute;left:0;right:0;top:-9px;bottom:-9px}
.fin-seg button.on{background:var(--gold,#ffcf5a);color:#1b1505}
.fin-corps{display:flex;flex-direction:column;gap:8px;min-height:0}
.fin-tard{border:1px dashed var(--gold,#ffcf5a);border-radius:10px;padding:7px 12px;font-size:13px;line-height:1.3}
.fin-tard b{color:var(--gold,#ffcf5a)}
.fin-gains{display:flex;flex-direction:column;gap:5px}
.fin-gl{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:6px 12px;border:1px solid var(--line,rgba(170,225,235,.24));border-radius:10px;background:rgba(0,0,0,.18)}
.fin-gl.cache{visibility:hidden}
.fin-gl .fin-lab{font:700 14px var(--display,'Fira Sans',sans-serif);min-width:0}
.fin-gl small{display:block;font:500 11.5px var(--body,'Fira Sans',sans-serif);color:var(--mute,#a2c0c7)}
.fin-gl b{flex:none;font:800 17px var(--display,'Fira Sans',sans-serif);color:var(--gold,#ffcf5a);white-space:nowrap;font-variant-numeric:tabular-nums}
.fin-gl.gros b{font-size:24px}
.fin-gl.vert b{color:var(--bois,#5fd068);font-size:15px}
.fin-gl.texte .fin-lab{font-weight:600;color:var(--mute,#a2c0c7)}
.fin-attente{padding:14px 12px;border:1px solid var(--line,rgba(170,225,235,.24));border-radius:10px;background:rgba(0,0,0,.18);color:var(--mute,#a2c0c7);text-align:center;font:600 14px var(--body,'Fira Sans',sans-serif)}
.fin-st{margin:0;font:700 11.5px var(--display,'Fira Sans',sans-serif);color:var(--mute,#a2c0c7);text-transform:uppercase;letter-spacing:.06em}
.fin-tuiles{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
.fin-tuiles.q4{grid-template-columns:repeat(4,1fr)}
.fin-build{display:flex;flex-wrap:wrap;gap:5px 12px;padding:6px 10px;border:1px solid var(--line,rgba(170,225,235,.24));border-radius:10px;background:rgba(0,0,0,.18)}
.fin-bf{display:flex;align-items:center;gap:5px;font:700 12px var(--display,'Fira Sans',sans-serif);white-space:nowrap}
.fin-bf i{--r:#c9d6db;width:24px;height:24px;flex:none;border-radius:50%;display:grid;place-items:center;font:900 12px/1 var(--display,'Fira Sans',sans-serif);font-style:normal;color:var(--r);background:rgba(8,24,32,.88);border:2px solid var(--r);box-sizing:border-box}
.fin-bf small{color:var(--mute,#a2c0c7);font-weight:600}
.fin-tu{display:flex;flex-direction:column;min-width:0;padding:6px 10px;border:1px solid var(--line,rgba(170,225,235,.24));border-radius:10px;background:rgba(0,0,0,.18)}
.fin-tu b{font:800 21px var(--display,'Fira Sans',sans-serif);white-space:nowrap}
.fin-tu small{color:var(--mute,#a2c0c7);font-size:11.5px}
.fin-cmp{width:100%;border-collapse:collapse;font:600 13px var(--body,'Fira Sans',sans-serif)}
.fin-cmp th{padding:2px 4px;text-align:center;font:700 12px var(--display,'Fira Sans',sans-serif);color:var(--fg,#ecf7f8)}
.fin-cmp th span{display:inline-flex;align-items:center;gap:5px;white-space:nowrap}
.fin-cmp th img,.fin-cmp th i{width:26px;height:26px;flex:none;border-radius:50%;border:2px solid var(--c,#a3a3ad);object-fit:cover}
.fin-cmp th i{background:var(--c,#a3a3ad);opacity:.85}
.fin-cmp td{padding:3px 4px;text-align:center;border-top:1px solid var(--line,rgba(170,225,235,.24));color:var(--fg,#ecf7f8)}
.fin-cmp td.lb{text-align:left;color:var(--mute,#a2c0c7)}
.fin-cmp td.best{color:var(--gold,#ffcf5a);font-weight:800}
.fin-bts{display:flex;gap:8px}
.fin-bt{flex:1;min-height:44px;margin:0;border:1px solid var(--line,rgba(170,225,235,.24));border-radius:10px;background:transparent;color:var(--fg,#ecf7f8);padding:8px 10px;font:700 14px var(--display,'Fira Sans',sans-serif);touch-action:manipulation}
.fin-bt.princ{flex:2;border:0;background:var(--gold,#ffcf5a);color:#1b1505;font:800 19px var(--display,'Fira Sans',sans-serif);letter-spacing:.08em;text-transform:uppercase}
.fin-bt:active{filter:brightness(1.15)}
/* trop de lignes pour la fenêtre : le module resserre de lui-même (s1 puis s2), pour ne jamais défiler */
.fin-s1{padding:9px 14px;gap:6px}
.fin-s1 .fin-corps,.fin-s1 .fin-gains{gap:4px}
.fin-s1 .fin-ft{font-size:25px}
.fin-s1 .fin-fs{font-size:12px;margin-top:2px}
.fin-s1 .fin-rec{padding:3px 10px;font-size:12px}
.fin-s1 .fin-tard{padding:4px 10px;font-size:12px}
.fin-s1 .fin-gl{padding:3px 10px}
.fin-s1 .fin-gl .fin-lab{font-size:13px}
.fin-s1 .fin-gl small{font-size:11px;line-height:1.2}
.fin-s1 .fin-gl b{font-size:15px}
.fin-s1 .fin-gl.gros b{font-size:20px}
.fin-s1 .fin-tu{padding:4px 9px}
.fin-s1 .fin-tu b{font-size:18px}
.fin-s1 .fin-cmp td{padding:2px 4px}
.fin-s1 .fin-cmp th img,.fin-s1 .fin-cmp th i{width:22px;height:22px}
.fin-s1 .fin-bt.princ{font-size:17px}
.fin-s2{padding:7px 12px;gap:4px}
.fin-s2 .fin-corps,.fin-s2 .fin-gains{gap:3px}
.fin-s2 .fin-fh{gap:8px}
.fin-s2 .fin-ft{font-size:21px}
.fin-s2 .fin-fs{font-size:11.5px;margin-top:1px}
.fin-s2 .fin-seg button{padding:3px 8px;font-size:12px}
.fin-s2 .fin-tard{padding:3px 8px;font-size:11.5px}
.fin-s2 .fin-gl{padding:2px 9px}
.fin-s2 .fin-gl small{display:inline;margin-left:7px;font-size:10.5px}
.fin-s2 .fin-gl .fin-lab{font-size:12.5px}
.fin-s2 .fin-gl b{font-size:14px}
.fin-s2 .fin-gl.gros b{font-size:17px}
.fin-s2 .fin-tu{padding:2px 8px}
.fin-s2 .fin-tu b{font-size:16px}
.fin-s2 .fin-st{font-size:10.5px}
.fin-s2 .fin-cmp{font-size:12px}
.fin-s2 .fin-cmp td{padding:1px 4px}
.fin-s2 .fin-bt{min-height:44px}
.fin-s2 .fin-bt.princ{font-size:16px}`;

  // les couleurs des éléments (celles des maquettes) ; un héros se ramène à son élément
  const COUL = {
    feu: '#ff6a3d',
    eau: '#3fa9ff',
    bois: '#5fd068',
    terre: '#cf9a5c',
    elec: '#ffd93b',
    vent: '#8fe6dc',
    neutre: '#a3a3ad'
  };
  const DE_HEROS = { braise: 'feu', ondine: 'eau', sylve: 'bois', roc: 'terre', volt: 'elec', zephyr: 'vent' };
  const coulDe = c => COUL[c] || COUL[DE_HEROS[c]] || COUL.neutre;

  const esc = s =>
    String(s == null ? '' : s).replace(
      /[&<>"']/g,
      c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]
    );
  const nb = n => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  // 1120 s → « 18 min 40 » ; 45 s → « 45 s » ; 3900 s → « 1 h 05 »
  function duree(s) {
    s = Math.max(0, Math.round(+s || 0));
    if (s < 60) return s + ' s';
    const m = Math.floor(s / 60),
      r = s % 60;
    if (m < 60) return m + ' min ' + String(r).padStart(2, '0');
    return Math.floor(m / 60) + ' h ' + String(m % 60).padStart(2, '0');
  }
  const aff = v =>
    v == null || v === '' || (typeof v === 'number' && !isFinite(v)) ? '—' : typeof v === 'number' ? nb(v) : String(v);
  // la valeur qui sert à comparer : le nombre de tête (« 20 / 20 » → 20, « 2 350 » → 2350), sinon rien
  function numDe(v) {
    if (typeof v === 'number') return isFinite(v) ? v : null;
    const m = /^\s*(-?\d[\d\s  ]*(?:[.,]\d+)?)/.exec(String(v == null ? '' : v));
    return m ? parseFloat(m[1].replace(/[\s  ]/g, '').replace(',', '.')) : null;
  }

  let E = null; // l'écran ouvert : { o, voile, carte, corps, onglet, lignes, attente, t, timer, ... }
  let ac = null; // le contexte audio, créé seulement si le son est allumé
  let sonDe = null;

  function css() {
    if (document.getElementById('fin-css')) return;
    const st = document.createElement('style');
    st.id = 'fin-css';
    st.textContent = CSS;
    document.head.appendChild(st);
  }

  // un « tic » très court ; rien si le son est coupé, aucune erreur si l'audio est bloqué
  function tic(i) {
    try {
      if (!sonDe || !sonDe()) return;
      if (!ac) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        ac = new AC();
      }
      if (ac.state === 'suspended' && ac.resume) ac.resume().catch(() => {});
      const t = ac.currentTime,
        o = ac.createOscillator(),
        g = ac.createGain();
      o.type = 'triangle';
      o.frequency.value = 820 + Math.min(i, 14) * 38;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.05, t + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.035);
      o.connect(g);
      g.connect(ac.destination);
      o.start(t);
      o.stop(t + 0.04);
    } catch (e) {
      /* audio bloqué : on se tait */
    }
  }

  // ---------- Gains ----------
  // une ligne de gain → { lab, note, num (nombre qui monte) | texte (valeur fixe), unite, classe }
  function lisLigne(l) {
    l = l || {};
    const cle = l.cle || '',
      gros = !!l.fort || cle === 'or' || cle === 'eclats';
    if (!l.lab) return { texte: l.t != null ? String(l.t) : l.val != null ? String(l.val) : '', classe: 'texte' };
    const num = typeof l.val === 'number' && isFinite(l.val) ? l.val : null;
    return {
      lab: String(l.lab),
      note: l.note ? String(l.note) : '',
      num,
      texte: num == null && l.val != null && l.val !== '' ? String(l.val) : '',
      unite: l.unite ? String(l.unite) : '',
      classe: (gros ? 'gros ' : '') + (num == null && l.val != null && l.val !== '' ? 'vert' : '')
    };
  }
  const valNum = (L, n) => '+ ' + nb(n) + (L.unite ? ' ' + esc(L.unite) : '');

  function htmlGains() {
    if (E.attente) return '<div class="fin-attente" data-fin="attente">Calcul des gains…</div>';
    const tard = E.o.tard ? `<div class="fin-tard" data-fin="tard">${htmlTard(E.o.tard)}</div>` : '';
    const L = E.lignes.map(lisLigne);
    if (!L.length)
      return (
        tard +
        '<div class="fin-gains"><div class="fin-gl texte"><span class="fin-lab">Rien à ramener sur l’île.</span></div></div>'
      );
    return (
      tard +
      '<div class="fin-gains" data-fin="gains">' +
      L.map((g, i) =>
        g.lab
          ? `<div class="fin-gl ${g.classe} cache" data-i="${i}"><span class="fin-lab">${esc(g.lab)}${
              g.note ? `<small>${esc(g.note)}</small>` : ''
            }</span>${
              g.num != null
                ? `<b data-fin="val" data-final="${g.num}">${valNum(g, 0)}</b>`
                : g.texte
                  ? `<b data-fin="val">${esc(g.texte)}</b>`
                  : ''
            }</div>`
          : `<div class="fin-gl texte cache" data-i="${i}"><span class="fin-lab">${esc(g.texte)}</span></div>`
      ).join('') +
      '</div>'
    );
  }
  function htmlTard(t) {
    const j = t.unite === 'jour',
      pl = (n, mot, fem) =>
        n + ' ' + mot + (n > 1 ? 's' : '') + (fem ? (n > 1 ? ' jouées' : ' jouée') : n > 1 ? ' joués' : ' joué');
    const jou = +t.joues || 0,
      tot = +t.total || 0,
      mot = j ? 'jour' : 'vague';
    return (
      `Tu as rejoint ${j ? 'au jour' : 'à la vague'} ${esc(t.debut)} : <b>${pl(jou, mot, !j)} sur ${tot}</b>, ` +
      `donc les gains de ${jou > 1 ? 'ces ' + jou + ' ' + mot + 's' : 'ce ' + mot}.`
    );
  }

  // la suite des lignes : chacune apparaît à son tour, les nombres montent (≈ 0,6 s par ligne)
  function lanceGains() {
    arreteGains();
    const racine = E.corps.querySelector('[data-fin=gains]');
    if (!racine) return;
    const L = E.lignes.map(lisLigne);
    const plan = [];
    let t = 150;
    L.forEach((g, i) => {
      const compte = g.lab && g.num != null && g.num > 0;
      plan.push({ i, debut: t, long: compte ? 520 : 0 });
      t += compte ? 600 : g.lab ? 260 : 120;
    });
    E.plan = plan;
    E.t0 = performance.now();
    E.dernierTic = -999;
    E.nTic = 0;
    E.timer = setInterval(() => pas(), 30);
    pas();
  }
  function arreteGains() {
    if (E && E.timer) clearInterval(E.timer);
    if (E) E.timer = 0;
  }
  function pas() {
    if (!E || !E.plan) return;
    const racine = E.corps.querySelector('[data-fin=gains]');
    if (!racine) return arreteGains();
    const t = performance.now() - E.t0,
      L = E.lignes.map(lisLigne);
    let fini = true;
    for (const p of E.plan) {
      const el = racine.children[p.i];
      if (!el) continue;
      if (t < p.debut) {
        fini = false;
        continue;
      }
      if (el.classList.contains('cache')) {
        el.classList.remove('cache');
        tic(E.nTic++);
      }
      const b = el.querySelector('[data-final]');
      if (b) {
        const k = Math.min(1, (t - p.debut) / Math.max(1, p.long)),
          v = k >= 1 ? +b.dataset.final : Math.round(+b.dataset.final * (1 - Math.pow(1 - k, 2.2)));
        if (b._v !== v) {
          b._v = v;
          b.innerHTML = valNum(L[p.i], v);
        }
        if (k < 1) {
          fini = false;
          if (t - E.dernierTic > 70) {
            E.dernierTic = t;
            tic(E.nTic++);
          }
        }
      }
    }
    if (fini) toutMontrer();
  }
  // toucher l'écran : tout est là tout de suite
  function toutMontrer() {
    if (!E) return;
    arreteGains();
    E.plan = null;
    const racine = E.corps.querySelector('[data-fin=gains]');
    if (racine) {
      const L = E.lignes.map(lisLigne);
      Array.from(racine.children).forEach((el, i) => {
        el.classList.remove('cache');
        const b = el.querySelector('[data-final]');
        if (b) b.innerHTML = valNum(L[i], +b.dataset.final);
      });
      racine.dataset.fini = '1';
    }
  }

  // ---------- Stats ----------
  const tuile = (v, nom) => `<div class="fin-tu"><b>${esc(aff(v))}</b><small>${esc(nom)}</small></div>`;
  const maj1 = s => String(s).charAt(0).toUpperCase() + String(s).slice(1);
  // (effets, commun/effets.js) stats.effets = { pris, build: [{ ic, nom, n, couleur }] } (facultatif) : une tuile « effets pris » et le bloc « Ton build » ;
  // à plusieurs, chaque joueur peut avoir stats.effets = un nombre : une ligne « Effets pris » dans le tableau
  const couleurOk = c => (/^#[0-9a-f]{3,8}$/i.test(String(c || '')) ? c : '#c9d6db');
  function htmlBuild(ef) {
    const B = Array.isArray(ef.build) ? ef.build.slice(0, 24) : [];
    if (!B.length) return '';
    return (
      '<h3 class="fin-st">Ton build</h3><div class="fin-build" data-fin="build">' +
      B.map(
        b =>
          `<span class="fin-bf"><i style="--r:${couleurOk(b.couleur)}">${esc(String(b.ic || '?').slice(0, 2))}</i>${esc(b.nom || '')}${
            b.n > 1 ? ` <small>×${esc(b.n)}</small>` : ''
          }</span>`
      ).join('') +
      '</div>'
    );
  }
  function htmlStats() {
    const o = E.o,
      s = o.stats || {},
      c = s.communes || {},
      js = Array.isArray(s.jeu) ? s.jeu : [],
      ef = s.effets && typeof s.effets === 'object' ? s.effets : null;
    if (Array.isArray(o.joueurs) && o.joueurs.length >= 2) return htmlTableau(o.joueurs, js);
    return (
      `<h3 class="fin-st">Dans tous les jeux</h3><div class="fin-tuiles${ef ? ' q4' : ''}">` +
      tuile(c.tues, 'ennemis tués') +
      tuile(c.duree == null ? null : duree(c.duree), 'durée') +
      tuile(c.morts, 'morts') +
      (ef ? tuile(ef.pris, 'effets pris') : '') +
      '</div>' +
      (js.length
        ? `<h3 class="fin-st">${esc(o.jeu || 'Le jeu')}</h3><div class="fin-tuiles">${js.map(x => tuile(x.val, x.nom)).join('')}</div>`
        : '') +
      (ef ? htmlBuild(ef) : '')
    );
  }
  function htmlTableau(J, js) {
    const lignes = [
      { nom: 'Ennemis tués', cle: 'tues', min: false },
      { nom: 'Morts', cle: 'morts', min: true }
    ]
      .concat(js.map(x => ({ nom: maj1(x.nom), cle: x.nom, min: /mort|chute/i.test(x.nom) })))
      .concat(
        J.some(j => j.stats && j.stats.effets != null) ? [{ nom: 'Effets pris', cle: 'effets', min: false }] : []
      );
    const tete = J.map(j => {
      const c = coulDe(j.el || j.heros),
        img = E.o.portrait ? safe(() => E.o.portrait(j.heros)) : '';
      const nom = j.moi ? 'Toi' : j.pseudo || '?';
      return `<th><span style="--c:${c}">${
        /^(data:image\/|blob:|https?:|\.{0,2}\/)/.test(img || '') ? `<img src="${esc(img)}" alt="">` : '<i></i>'
      }${esc(nom)}${j.heros ? ' · ' + esc(maj1(j.heros)) : ''}</span></th>`;
    }).join('');
    const corps = lignes
      .map(L => {
        const vals = J.map(j => (j.stats || {})[L.cle]);
        const nums = vals.map(numDe);
        const bons = nums.filter(n => n != null);
        let best = null;
        if (bons.length >= 2 && Math.max(...bons) !== Math.min(...bons))
          best = L.min ? Math.min(...bons) : Math.max(...bons);
        return `<tr><td class="lb">${esc(L.nom)}</td>${vals
          .map((v, i) => `<td${best != null && nums[i] === best ? ' class="best"' : ''}>${esc(aff(v))}</td>`)
          .join('')}</tr>`;
      })
      .join('');
    return `<table class="fin-cmp" data-fin="cmp"><tr><th></th>${tete}</tr>${corps}</table>`;
  }
  const safe = f => {
    try {
      return f();
    } catch (e) {
      return '';
    }
  };

  // ---------- Dessin ----------
  function sousTitre(o) {
    let s = [o.jeu, o.partie].filter(Boolean).join(' · ');
    const a = Array.isArray(o.avec) ? o.avec.filter(Boolean) : [];
    if (a.length === 1) s += ' · avec ' + a[0];
    else if (a.length >= 2) s += ' · à ' + (a.length + 1);
    return s;
  }
  function dessine() {
    const o = E.o,
      def = o.issue === 'defaite';
    const bts = (o.boutons || [])
      .map(
        (b, i) =>
          `<button class="fin-bt${b.principal ? ' princ' : ''}" type="button" data-fin-bt="${esc(b.id || i)}" data-i="${i}">${esc(b.texte)}</button>`
      )
      .join('');
    E.carte.className = 'fin-carte';
    E.carte.innerHTML =
      `<div class="fin-fh"><div><div class="fin-ft${def ? ' def' : ''}" data-fin="titre">${def ? 'DÉFAITE' : 'VICTOIRE'}</div>` +
      `<div class="fin-fs" data-fin="sous">${esc(sousTitre(o))}</div></div><span class="fin-esp"></span>` +
      (o.record ? '<span class="fin-rec">🏆 Nouveau record</span>' : '') +
      '</div>' +
      `<div class="fin-seg"><button type="button" data-fin-onglet="gains" class="${E.onglet === 'gains' ? 'on' : ''}">Gains</button>` +
      `<button type="button" data-fin-onglet="stats" class="${E.onglet === 'stats' ? 'on' : ''}">Stats</button></div>` +
      '<div class="fin-corps" data-fin="corps"></div>' +
      (bts ? `<div class="fin-bts">${bts}</div>` : '');
    E.corps = E.carte.querySelector('.fin-corps');
    E.corps.innerHTML = E.onglet === 'stats' ? htmlStats() : htmlGains();
    E.corps.dataset.onglet = E.onglet;
    ajuste();
    if (E.onglet === 'gains' && !E.attente && !E.montre) lanceGains();
    else if (E.onglet === 'gains' && !E.attente) toutMontrer();
  }
  // trop haut pour la fenêtre : on resserre, jamais de défilement
  function ajuste() {
    const c = E.carte;
    c.classList.remove('fin-s1', 'fin-s2');
    if (c.scrollHeight > c.clientHeight + 0.5) c.classList.add('fin-s1');
    if (c.scrollHeight > c.clientHeight + 0.5) c.classList.add('fin-s2');
  }

  function ouvrir(parent, o) {
    css();
    if (E) fermer();
    o = o || {};
    sonDe = typeof o.son === 'function' ? o.son : null;
    const voile = document.createElement('div');
    voile.className = 'fin-voile';
    voile.id = 'fin-voile';
    voile.setAttribute('role', 'dialog');
    const carte = document.createElement('div');
    voile.appendChild(carte);
    parent = parent || document.body;
    let posAvant = null;
    if (getComputedStyle(parent).position === 'static') {
      posAvant = parent.style.position;
      parent.style.position = 'relative';
    }
    E = {
      o,
      parent,
      posAvant,
      voile,
      carte,
      onglet: 'gains',
      lignes: [],
      attente: !!o.attendre,
      montre: false,
      timer: 0,
      plan: null
    };
    E.carte = carte;
    // rien d'autre ne réagit au doigt pendant que la fin est ouverte : les gestes s'arrêtent ici
    for (const ev of [
      'pointerdown',
      'pointermove',
      'pointerup',
      'touchstart',
      'touchmove',
      'touchend',
      'mousedown',
      'mouseup',
      'click',
      'wheel'
    ])
      voile.addEventListener(
        ev,
        e => {
          e.stopPropagation();
          if (ev === 'touchmove' || ev === 'wheel') e.preventDefault();
        },
        { passive: false }
      );
    voile.addEventListener('pointerdown', () => {
      if (E && E.plan) toutMontrer();
    });
    voile.addEventListener('click', e => {
      const t = e.target.closest && e.target.closest('button');
      if (!t || !E) return;
      if (t.dataset.finOnglet) return onglet(t.dataset.finOnglet);
      if (t.dataset.finBt != null) {
        const b = (E.o.boutons || [])[+t.dataset.i];
        if (b && typeof b.fait === 'function') b.fait();
      }
    });
    parent.appendChild(voile);
    dessine();
    return voile;
  }
  function gains(lignes) {
    if (!E) return;
    E.lignes = Array.isArray(lignes) ? lignes.filter(Boolean) : [];
    E.attente = false;
    E.montre = false;
    if (E.onglet === 'gains') dessine();
  }
  function onglet(n) {
    if (!E || (n !== 'gains' && n !== 'stats') || n === E.onglet) return;
    // le jeu a déjà tout montré (ou on revient dessus) : pas de seconde animation
    if (E.onglet === 'gains') arreteGains();
    E.montre = E.montre || !E.attente;
    E.onglet = n;
    dessine();
  }
  function fermer() {
    if (!E) return;
    arreteGains();
    if (E.voile.parentNode) E.voile.parentNode.removeChild(E.voile);
    if (E.posAvant !== null) E.parent.style.position = E.posAvant;
    E = null;
  }
  const ouvert = () => !!E;

  return { ouvrir, gains, onglet, fermer, ouvert };
})();
