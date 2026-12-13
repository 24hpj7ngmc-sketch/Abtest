// [lobby/dev.js] Le mode dev du lobby : raccourcis de test.
// ---- mode dev du lobby : raccourcis de test (le mode dev s'active dans la maison ou dans le panneau du portail ; tout se pose alors gratuitement)
const ldev = { fast: false, clip: false };
// (V18.6) sur l'île d'un autre (visite, île du crew d'un pote) : seulement les outils à soi (vol, vitesse, or, éclats, armes, héros…), pas ceux qui changent son île
const LDEV_ILE = [
  'hv',
  'bmax',
  'evo',
  'btout',
  'chfin',
  'demo',
  'demoniv',
  'rangerG',
  'avantG',
  'inv5',
  'clear',
  'flat',
  'celsim',
  'sim5'
];
// (crew céleste) les cinq faux membres de « Simuler 5 membres dans mon crew » (CREW.simMembres, lus par palaisEtages et par les tests du palais)
const LDEV_SIM = ['Maxou', 'Léa', 'Tom', 'Inès', 'Sacha'];
function ldevDraw() {
  const B = (id, txt, on) =>
      VISIT.on && LDEV_ILE.includes(id) ? '' : `<button class="dv${on ? ' on' : ''}" data-a="${id}">${txt}</button>`,
    all = LOOT.every(L => save.loot[L[0]] > 0) && HEROS.every(e => save.loot['etoile_' + e]);
  $('lDevP').innerHTML =
    B('x', 'Fermer ✕') +
    essaiDevHtml() + // (îles d'essai) la ligne « Îles d'essai » et le champ du mot secret (lobby/essais.js)
    packsDevHtml(B) +
    vieDevHtml(B) +
    l5DevHtml(B) + // (le livre, lot 5) « Les expéditions : oui / non » et ses outils (lobby/expe.js)
    l4DevHtml(B) + // (le livre, lot 4) « Mon perso et ses compagnons : oui / non » et ses outils (lobby/perso.js)
    l3DevHtml(B) + // (le livre, lot 3) « Les bâtiments : oui / non » et ses outils (lobby/bientot.js)
    qtDevHtml(B) + // (le livre, lot 2) « Les quêtes : oui / non » et ses outils (lobby/quetes.js)
    // (le livre, lot 1) « La vie du village : oui / non » et ses outils (lobby/vie-village.js)
    rnDevHtml(B) + // (nouveau rendu) « Nouveau rendu : oui / non » et un bouton par effet (lobby/rendu.js)
    palDevHtml(B) + // (V19.20) l'aperçu des paliers 1 à 6 (lobby/paliers.js) // (socle des packs) « Essai des packs : oui / non », sur une île d'essai (lobby/packs.js)
    B('charte', 'La charte du pivert') + // (V21.3) la planche des couleurs (commun/charte.js)
    B('rflou', 'La roue : monde flou derrière : ' + (ROUE.flou ? 'oui' : 'non (voile brun)'), ROUE.flou) + // (V21.4) lobby/roue.js
    B('fly', 'Vol libre : ' + (dev.fly ? 'oui' : 'non'), dev.fly) +
    B('fast', 'Vitesse ×3 : ' + (ldev.fast ? 'oui' : 'non'), ldev.fast) +
    B('clip', 'Traverser tout : ' + (ldev.clip ? 'oui' : 'non'), ldev.clip) +
    B('faux', 'Faux coéquipier : ' + (LN.faux ? 'oui' : 'non'), LN.faux) +
    // (crew céleste) les outils du crew : un pote sur l'île (le faux coéquipier, et « qui est dessus » dans le sélecteur), le crew sans réseau, 5 membres de plus au palais, le salon par mot
    B('pote', 'Simuler un pote sur l’île : ' + (CREW.simPote ? 'oui' : 'non'), !!CREW.simPote) +
    B('celsim', CREW.simCel ? 'Arrêter le crew sans réseau' : 'Devenir un crew sans réseau', !!CREW.simCel) +
    B('sim5', 'Simuler 5 membres dans mon crew : ' + (CREW.simMembres ? 'oui' : 'non'), !!CREW.simMembres) +
    B('salon', 'Salon par mot (outil DEV)') +
    B('hv', 'Remplir les récoltes') +
    B('beb', 'Faire venir une bande de bébés dragons') +
    B('gold', '+1000 or') +
    B('mat', '+500 Alzium et +500 Marbrufle') +
    B('ren', '+200 renom') +
    B('bmax', 'Bâtiments au max') +
    B('evo', 'Évolution +1 (le village s’écarte)') +
    B('btout', 'Tous les bâtiments +1 niveau') +
    B('chfin', 'Finir tous les chantiers') +
    B('sh', '+500 éclats (' + EL[tHero].hero + ')') +
    B('loot', all ? 'Vider le musée' : 'Tout le butin', all) +
    B('wmax', "Maxer l'arme en main") +
    B('hmax', 'Maxer ' + EL[tHero].hero) +
    B('zero', 'Arbres à zéro') +
    (razPeut() ? B('raz', 'Remettre mon île à zéro') : '') + // (îles d'essai, partie C) sa vraie île, chez lui, chef : lobby/raz.js
    B('demo', "Village d'exemple") +
    B('demoniv', "Village d'exemple au niveau de l'île") +
    (planGOn() ? B('rangerG', 'Ranger au plan du village') : '') + // (V21.6) le plan G, sur la grande île au niveau 6 (lobby/planG.js)
    (save.vilG0 ? B('avantG', 'Remettre comme avant') : '') +
    B('inv5', '5 décors dans l’inventaire') +
    B('clear', 'Tout ranger') +
    B('flat', 'Aplanir le relief') +
    B('home', 'Aller à la maison') +
    B('gate', 'Aller aux portails') +
    B('off', 'Quitter le mode dev');
  $('lDevP')
    .querySelectorAll('.dv')
    .forEach(
      b =>
        (b.onclick = () => {
          const a = b.dataset.a;
          if (VISIT.on && LDEV_ILE.includes(a)) return; // (V18.6) pas sur l'île d'un autre
          if (a === 'raz') return razOuvrir(); // (îles d'essai) la double confirmation, lobby/raz.js
          if (a === 'charte') return charteVoir(); // (V21.3) la planche de la charte du pivert
          if (a === 'x') {
            $('lDevP').hidden = true;
            return;
          }
          if (a === 'fly') {
            dev.fly = !dev.fly;
            devKeep();
          } else if (a === 'fast' || a === 'clip') ldev[a] = !ldev[a];
          else if (a === 'faux') LN.faux = !LN.faux;
          else if (a === 'rflou')
            ROUE.flou = !ROUE.flou; // (V21.4) si le flou rame sur iPhone : le voile brun sans flou
          else if (vieDev(a)) {
            // (le livre, lot 1) lobby/vie-village.js
          } else if (l5Dev(a)) {
            // (le livre, lot 5) lobby/expe.js
          } else if (l4Dev(a)) {
            // (le livre, lot 4) lobby/perso.js
          } else if (l3Dev(a)) {
            // (le livre, lot 3) lobby/bientot.js
          } else if (qtDev(a)) {
            // (le livre, lot 2) lobby/quetes.js
          } else if (rnDev(a)) {
            // (nouveau rendu) lobby/rendu.js
          } else if (palDev(a))
            return; // (V19.20) lobby/paliers.js
          else if (a === 'pks')
            packsBascule(); // (socle des packs) lobby/packs.js
          else if (a === 'pote') {
            CREW.simPote = CREW.simPote ? '' : CREW.on ? CREW.code : VISIT.on ? '' : 'moi';
            LN.faux = !!CREW.simPote;
            toast(CREW.simPote ? 'Un pote (simulé) est sur l’île' : 'Le pote simulé est parti');
          } else if (a === 'celsim') {
            CREW.simCel = !CREW.simCel;
            crewPalais(true);
            toast(
              CREW.simCel ? 'Ton île est un crew (sans réseau, pour voir)' : 'Ton île est redevenue seule (sans réseau)'
            );
          } else if (a === 'sim5') {
            const t = Date.now();
            CREW.simMembres = CREW.simMembres
              ? null
              : LDEV_SIM.map((nom, i) => ({ u: 'sim' + (i + 1), nom, depuis: t - (LDEV_SIM.length - i) * 864e5 }));
            crewPalais(true);
            toast(CREW.simMembres ? '5 membres simulés : le palais a 6 étages' : 'Plus de membres simulés');
          } else if (a === 'salon') {
            $('lDevP').hidden = true;
            netOpen();
            return;
          } else if (a === 'hv') {
            for (const k in HV) {
              const o = hvB(k);
              if (o) save.hv.s[k] = hvCap(k, lvOf(o));
            }
            toast('Récoltes remplies');
          } else if (a === 'mat') {
            // (ressources) sur une île de crew d'au moins 2 : dans la caisse, comme un vrai gain (matGagner ne regarde pas le mode dev)
            matGagner({ az: 500, mb: 500 });
            toast('+500 Alzium et +500 Marbrufle');
          } else if (a === 'gold') {
            save.gold += 1000;
            toast('+1000 or');
          } else if (a === 'beb') {
            // (ressources) une bande de bébés dragons tout de suite (chez soi seulement)
            bebVenir();
            toast('Une bande de bébés dragons arrive');
          } else if (a === 'ren') {
            save.qd += 20;
          } else if (a === 'chfin') {
            // (ressources) tous les chantiers en cours se terminent tout de suite
            const n = chanToutFinir();
            toast(n ? n + ' chantier' + (n > 1 ? 's' : '') + ' fini' + (n > 1 ? 's' : '') : 'Aucun chantier en cours');
          } else if (a === 'bmax') {
            for (const o of save.vil) {
              const C = CAT[o.t];
              if (C.up) {
                o.l = C.mx || 3;
                vilRe(o);
              }
            }
            toast('Tous les bâtiments au niveau maximum');
          } else if (a === 'evo') {
            // (géants) le Hall monte d'un niveau, chantier fini : l'évolution suit (ilCheck) et le village s'écarte
            const H = save.vil.find(o => o.t === 'hall' && !o.o);
            if (!H || lvOf(H) >= (CAT.hall.mx || 6))
              toast(H ? 'Le Hall est au niveau maximum' : 'Pas de Hall sur l’île');
            else {
              H.l = lvOf(H) + 1;
              delete H.ch;
              vilRe(H);
              toast('Évolution ' + H.l);
            }
          } else if (a === 'btout') {
            // (géants) chaque bâtiment monte d'un niveau sans dépasser celui du Hall ; ceux qui touchent un voisin le font reculer
            const hl = bLv('hall');
            let n = 0;
            for (const o of save.vil)
              if (CAT[o.t].up && !o.o && o.t !== 'hall' && lvOf(o) < Math.min(hl, CAT[o.t].mx || 3)) {
                o.l = lvOf(o) + 1;
                delete o.ch;
                vilRe(o);
                n++;
              }
            const r = vilEcarte(save.evo || 1, save.evo || 1);
            vilMsgInv(r.n);
            toast(
              n
                ? n + ' bâtiment' + (n > 1 ? 's' : '') + ' monté' + (n > 1 ? 's' : '') + ' d’un niveau'
                : 'Tous au niveau du Hall'
            );
          } else if (a === 'demoniv') {
            vilDemo(null, false, true);
            lobSpawn();
            toast("Village d'exemple au niveau de l'île");
          } else if (a === 'rangerG') {
            const r = planGRanger(true);
            vilMsgInv(r.n);
            toast(r.ok ? 'Le village est rangé au plan du village' : 'Seulement sur la grande île au niveau 6');
          } else if (a === 'avantG') {
            const r = planGAvant();
            if (r) vilMsgInv(r.n);
            toast(r ? 'Le village est revenu comme avant' : 'Rien à remettre');
          } else if (a === 'inv5') {
            for (const k of ['lanterne', 'fleurs', 'arbre', 'statue', 'fontaine']) invAjoute(k);
            toast('5 décors dans l’inventaire');
          } else if (a === 'sh') {
            save.sh[tHero] += 500;
            toast('+500 éclats pour ' + EL[tHero].hero);
          } else if (a === 'loot') {
            if (all) save.loot = {};
            else {
              for (const L of LOOT) save.loot[L[0]] = save.loot[L[0]] || 1;
              for (const e of HEROS) save.loot['etoile_' + e] = 1;
            }
            toast(all ? 'Musée vidé' : 'Tout le butin est au musée');
          } else if (a === 'wmax') {
            armNodes(tWeap).forEach(n => (save.wl[tWeap][n.id] = n.max));
            ET.nodes.forEach(n => (save.we[n.id] = n.max));
            toast(WT[tWeap].title + ' et élément des balles au maximum');
          } else if (a === 'hmax') {
            HT[tHero].nodes.forEach(n => (save.hl[tHero][n.id] = n.max));
            toast(EL[tHero].hero + ' au maximum');
          } else if (a === 'zero') {
            for (const w in WT) save.wl[w] = {};
            save.we = {};
            for (const e of HEROS) save.hl[e] = {};
            toast('Arbres des héros et des armes remis à zéro');
          } else if (a === 'demo') {
            vilDemo();
            lobSpawn();
            toast("Village d'exemple installé");
          } else if (a === 'clear') {
            vilClear();
            toast('Île vidée');
          } else if (a === 'flat') {
            TH.fill(0);
            terrDraw();
            terrSave();
            vilGround();
            toast('Relief aplani');
          } else if (a === 'home') {
            if (hasB('maison'))
              lobSpawn('maison'); // (V21.6) devant le Palais, même au plan G (sinon on arrive sur la Grand-Place)
            else toast("Pas de maison sur l'île");
          } else if (a === 'gate') lobSpawn('game');
          else if (a === 'off') {
            save.dev = false;
            ldev.fast = ldev.clip = false;
            LN.faux = false;
            CREW.simPote = '';
            $('lDevP').hidden = true;
          }
          persist();
          syncHeroes();
          lobSync();
          if (save.dev) ldevDraw();
        })
    );
  essaiDevLier();
}

// (V21.3) la page DEV « La charte du pivert » : la planche de commun/charte.js, en plein écran, « ✕ » pour fermer
function charteVoir() {
  $('lDevP').hidden = true;
  let d = $('pvPlanche');
  if (!d) {
    d = document.createElement('div');
    d.id = 'pvPlanche';
    d.style.cssText = 'position:fixed;inset:0;z-index:90;overflow:auto;-webkit-overflow-scrolling:touch';
    document.body.appendChild(d);
  }
  d.innerHTML =
    CHARTE.planche() +
    '<button class="pv-btn neutre" data-a="pvx" style="position:fixed;top:14px;right:16px;min-height:40px;padding:4px 16px">Fermer ✕</button>';
  d.hidden = false;
  d.querySelector('[data-a=pvx]').onclick = () => (d.hidden = true);
}
