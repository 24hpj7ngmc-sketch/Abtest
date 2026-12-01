// [lobby/deblocage.js] LA RÈGLE DES PLACES (V14.1), écrite ici et nulle part ailleurs : tout se débloque en or céleste, dans son bâtiment, et chaque évolution de l'île ouvre une place de plus.
// ---- ce que le joueur a demandé : « un moyen de tout rendre débloquable de manière cohérente ». Trois bâtiments, la même règle :
//  · Hall des héros (la cathédrale) : au plus 1 + évolution héros. Le premier est gratuit (choisi à la première arrivée), les suivants s'achètent : DBH[nombre déjà possédé − 1] or céleste ;
//  · Arsenal (la salle d'armes) : au plus 1 + évolution armes. Le pistolet est gratuit, les suivantes s'achètent : DBW[nombre déjà possédé − 1] or céleste ;
//  · Hall des éléments : V16.2 (Neutre), plus de places : un élément s'achète pour un héros ou une arme (lobby/elements.js, prix provisoire). dbEtat('e') ne sert plus aux écrans.
// L'évolution est le niveau du Hall des héros (1 à 6). Aucune remise de bâtiment sur ces prix : la cathédrale n'en donne aucune (elle produit des éclats), la remise de l'Arsenal ne vaut que pour son arbre.
// Une sauvegarde d'avant (save.hwAll = 1, posé une fois au chargement avec le même repère que save.elAll) possède tous les héros et toutes les armes, sans autre cadeau.
// save.hown = { héros : 1 }, save.wown = { arme : 1 } (le pistolet est toujours à soi) ; save.hwAll = 1 : tout est possédé. Ce fichier est assemblé juste après lobby/elements.js.
const DBH = [400, 900, 1600, 2500, 3600], // le prix du héros suivant, selon le nombre de héros déjà possédés (1 à 5)
  DBW = [300, 700, 1200, 1900, 2800]; // le prix de l'arme suivante, selon le nombre d'armes déjà possédées (1 à 5)
if (!save.hown || typeof save.hown !== 'object' || Array.isArray(save.hown)) save.hown = {};
if (!save.wown || typeof save.wown !== 'object' || Array.isArray(save.wown)) save.wown = {};
for (const k in save.hown) if (!HEROS.includes(k) || save.hown[k] !== 1) delete save.hown[k];
for (const k in save.wown) if (!WT[k] || save.wown[k] !== 1) delete save.wown[k];
if (save.hwAll !== 0 && save.hwAll !== 1) {
  save.hwAll = save.elAll === 1 || saveVieille() ? 1 : 0;
  persist();
}
// le héros et l'arme en main restent à soi : le héros incarné d'une sauvegarde qui n'en possède qu'un autre, le pistolet sinon
if (save.hwAll !== 1) {
  const f = HEROS.find(h => save.hown[h]);
  if (f && !save.hown[tHero]) {
    tHero = f;
    save.last = f;
  }
  if (tWeap !== 'pistolet' && !save.wown[tWeap]) {
    tWeap = 'pistolet';
    save.weap = 'pistolet';
  }
}
function hOk(h) {
  return HEROS.includes(h) && (save.hwAll === 1 || save.hown[h] === 1);
}
function wOk(w) {
  return !!WT[w] && (save.hwAll === 1 || w === 'pistolet' || save.wown[w] === 1);
}
// les armes qu'un jeu accepte et que le joueur possède (les écrans des portails et ce qui part dans le jeu)
const armsOk = g => armsOf(g).filter(wOk),
  dbEvo = () => Math.max(1, Math.min(6, save.evo || 1));
// l'état des places d'un bâtiment : k = 'h' (héros), 'w' (armes), 'e' (éléments)
//  nb : déjà à soi · pl : places ouvertes · tot : le total · prix : du prochain · evoNext : l'évolution qui ouvre la place suivante (0 s'il n'y en a plus) · tout : une vieille sauvegarde
function dbEtat(k) {
  const tot = k === 'w' ? Object.keys(WT).length : HEROS.length,
    nb =
      k === 'h'
        ? HEROS.filter(hOk).length
        : k === 'w'
          ? Object.keys(WT).filter(wOk).length
          : HEROS.filter(e => maL(e) >= 1).length,
    off = k === 'e' ? 0 : 1,
    pl = Math.min(tot, dbEvo() + off),
    tout = k === 'e' ? save.elAll === 1 : save.hwAll === 1;
  return {
    k,
    nb,
    pl,
    tot,
    tout,
    prix: k === 'h' ? DBH[Math.max(0, nb - 1)] || 0 : k === 'w' ? DBW[Math.max(0, nb - 1)] || 0 : maPrix(1),
    evoNext: nb < tot && pl < tot ? pl + 1 - off : 0
  };
}
// pourquoi on ne peut pas débloquer (vide : on peut) ; le prix est celui du prochain
function dbWhy(E) {
  if (E.tout) return 'Ton île est ancienne : tout est déjà à toi';
  if (E.nb >= E.tot) return 'Tout est déjà à toi';
  if (E.nb >= E.pl) return 'Pas de place : la prochaine s’ouvre à l’évolution ' + E.evoNext;
  if ((save.gold || 0) < E.prix) return 'Il te manque ' + (E.prix - (save.gold || 0)) + ' or céleste';
  return '';
}
// la ligne que chaque bâtiment affiche, de la même façon : « Places : 2 / 3 · la prochaine s'ouvre à l'évolution 3 »
function dbLigne(k) {
  const E = dbEtat(k);
  if (E.tout) return 'Ton île est ancienne : tout est déjà à toi.';
  return (
    'Places : ' +
    E.nb +
    ' / ' +
    E.pl +
    (E.nb >= E.tot ? ' · tout est à toi' : E.evoNext ? ' · la prochaine s’ouvre à l’évolution ' + E.evoNext : '')
  );
}
// la phrase commune, pour le Guide et les panneaux
function dbRegle() {
  return (
    'Chaque évolution de l’île ouvre une place de plus de héros et d’armes, et chaque chose s’achète en or céleste dans son bâtiment : au Hall des héros un héros de plus (' +
    DBH.join(', ') +
    ' or), à l’Arsenal une arme de plus (' +
    DBW.join(', ') +
    ' or). Un élément s’achète au Hall des éléments pour un héros ou pour une arme (' +
    maPrix(1) +
    ' or chacun), sans place à attendre. Tu commences avec un héros de ton choix et le pistolet, tous deux neutres ; avec l’évolution 1 tu as deux places de héros et d’armes, avec la 5 les six héros et les six armes. Une île d’avant garde ses héros et ses armes, mais ses éléments sont à racheter.'
  );
}
// le texte du bouton d'achat
const dbBtn = E => 'Débloquer · ' + E.prix + ' or';
function hBuy(h) {
  if (!HEROS.includes(h) || hOk(h)) return false;
  const E = dbEtat('h'),
    why = dbWhy(E);
  if (why) {
    toast(why);
    toastT = 3;
    return false;
  }
  save.gold -= E.prix;
  save.hown[h] = 1;
  persist();
  SND.play('win');
  toast(EL[h].hero + ' rejoint ton équipe');
  toastT = 4;
  lobSync();
  return true;
}
function wBuy(w) {
  if (!WT[w] || wOk(w)) return false;
  const E = dbEtat('w'),
    why = dbWhy(E);
  if (why) {
    toast(why);
    toastT = 3;
    return false;
  }
  save.gold -= E.prix;
  save.wown[w] = 1;
  persist();
  SND.play('win');
  toast(WT[w].title + ' rejoint ton arsenal');
  toastT = 4;
  lobSync();
  return true;
}
// ---- le premier héros : une sauvegarde neuve n'en a aucun ; à sa première arrivée au lobby elle choisit parmi les six (le Guide attend : premV est dans LPAN)
const premNeeded = () => save.hwAll !== 1 && !HEROS.some(hOk);
let premSel = '';
// V16.8 : la fenêtre au modèle du menu des portails (PORTAILMENU) : l'accueil dit la règle et montre le héros touché, la ligne « Héros › » ouvre les six héros (photo, rôle, compétence, ultime, passif),
// le bouton doré « CHOISIR ONDINE » est sur l'accueil comme sur la page. Pas de ✕ : ce choix n'est pas facultatif (comme avant).
function premOpen() {
  premSel = '';
  PORTAILMENU.ouvrir($('premV'), premDesc(), '');
}
function premDraw() {
  const el = $('premV');
  if (!el.hidden) PORTAILMENU.dessiner(el, premDesc());
}
function premDesc() {
  const act = {
    texte: premSel ? 'CHOISIR ' + EL[premSel].hero.toUpperCase() : 'TOUCHE UN HÉROS',
    id: 'premGo',
    desactive: !premSel,
    fait: () => {
      if (premSel) hStart(premSel);
    }
  };
  return {
    ids: { fermer: 'premX', jouer: 'premGo' },
    titre: 'Choisis ton premier héros',
    sous: 'Chaque héros a son rôle, sa compétence et son ultime. Celui-ci est gratuit et reste à toi : tu l’incarnes, avec le pistolet en main. Les autres s’achètent au Hall des héros, une place de plus à chaque évolution de l’île.',
    lignes: [
      {
        id: 'heros',
        nom: 'Héros',
        image: premSel ? hPic(premSel).replace('class="hpic"', `class="pm-mini" style="--c:${hc(premSel)}"`) : '',
        titre: premSel ? EL[premSel].hero : 'Touche un héros',
        sous: premSel ? ROLE[premSel] + ' · ' + KIT[premSel].skill + ' · ' + KIT[premSel].ult : 'six héros, six rôles'
      }
    ],
    pages: {
      heros: {
        titre: 'Les six héros',
        largeur: 780,
        action: act,
        corps: d => {
          d.innerHTML = `<div class="pt-hgrille">${HEROS.map(
            e =>
              `<button class="pt-hc pick${e === premSel ? ' cur' : ''}" type="button" style="--c:${hc(e)}" data-el="${e}">${hPic(e)}<b>${EL[e].hero}</b><small>${ROLE[e]}</small><small class="kit">${KIT[e].skill}</small><small class="kit">${KIT[e].ult}</small><small class="pts">${PASSIF[e]}</small></button>`
          ).join('')}</div>`;
          d.querySelectorAll('.pick').forEach(
            b =>
              (b.onclick = () => {
                premSel = b.dataset.el;
                SND.play('tick');
                premDraw();
              })
          );
        }
      }
    },
    jouer: act,
    tic: () => SND.play('tick'),
    son: { go: () => SND.play('go') },
    fermer: () => {}
  };
}
// choisir le premier héros : il est à toi, incarné, avec le pistolet en main
function hStart(h) {
  if (!premNeeded() || !HEROS.includes(h)) return false;
  save.hown[h] = 1;
  tHero = h;
  save.last = h;
  tWeap = 'pistolet';
  save.weap = 'pistolet';
  persist();
  $('premV').hidden = true;
  SND.play('win');
  toast(EL[h].hero + ' est ton premier héros · le pistolet est en main');
  toastT = 5;
  lobSync();
  return true;
}
