// Le module commun des effets (commun/effets.js), hors navigateur : catalogue, totaux (simples à 90 %, spéciaux à leur limite), tirage (3 cartes différentes, raretés),
// file des choix (« 1 / 3 »), chrono (au bout de 8 s : au hasard), build (ordre, « neuf »), page Partie, stats, état et rechargement, raz.   usage : node atelier/commun/test-effets.js
const E0 = require('./effets.js');
let bad = 0,
  n = 0;
const ok = (nom, c, d) => {
  n++;
  if (!c) bad++;
  console.log((c ? 'ok  ' : 'RATÉ ') + nom + (c || d === undefined ? '' : ' · ' + JSON.stringify(d)));
};
const vu = { choix: [], build: [], toast: [] },
  ath = {
    effetChoix: c => vu.choix.push(c),
    effetChrono: () => {},
    build: (l, neuf) => vu.build.push({ l, neuf }),
    toast: (t, o) => vu.toast.push({ t, o })
  };
let s = 7;
const hasard = () => (s = (s * 16807) % 2147483647) / 2147483647;
const app = [];
const E = E0.creer({
  ath,
  hasard,
  applique: (k, m) => app.push(k + m),
  propres: [{ k: 'masse', ic: '⚒', nom: 'Masse lourde', d: 'la Masse +30 % de dégâts', r: 'c', v: 0.3 }],
  exclus: ['ricochet']
});
ok('19 effets communs, 4 raretés', E0.COMMUNS.length === 19 && Object.keys(E0.RARETES).join() === 'c,r,e,l');
ok('exclus et propres : ricochet absent, masse présente', !E.de('ricochet') && !!E.de('masse'));
for (let i = 0; i < 3; i++) E.prendre('degats', true);
ok('Dégâts ×3 = 15 + 13,5 + 12,15 %', Math.abs(E.total('degats') - 0.4065) < 1e-9, E.total('degats'));
ok(
  'Peau dure plafonnée à 60 %',
  (() => {
    for (let i = 0; i < 40; i++) E.prendre('peau', true);
    return Math.abs(E.total('peau') - 0.6) < 1e-9;
  })()
);
ok(
  'Tir multiple : 3 au plus, puis refusé',
  E.prendre('multi', true) === 1 &&
    E.prendre('multi', true) === 2 &&
    E.prendre('multi', true) === 3 &&
    E.prendre('multi', true) === 0 &&
    E.total('multi') === 3
);
ok('applique appelée à chaque prise', app.includes('degats3') && app.includes('multi3'));
// le tirage : 3 cartes différentes, jamais un spécial à sa limite, jamais un exclu ; les raretés à peu près 60 / 28 / 10 / 2
const F = E0.creer({ ath, hasard });
const cpt = { c: 0, r: 0, e: 0, l: 0 };
let dif = true;
for (let i = 0; i < 3000; i++) {
  F.raz();
  F.proposer(1);
  const c = vu.choix[vu.choix.length - 1];
  if (!c) continue;
  const ks = c.cartes.map(x => x.k);
  if (new Set(ks).size !== 3) dif = false;
  for (const x of c.cartes) cpt[Object.keys(E0.RARETES).find(r => E0.RARETES[r].nom === x.rar)]++;
}
const tot = cpt.c + cpt.r + cpt.e + cpt.l;
ok('tirage : toujours 3 cartes différentes', dif);
ok(
  'raretés ≈ 60 / 28 / 10 / 2 % (par carte, un peu aplaties : pas deux fois le même)',
  cpt.c / tot > 0.45 && cpt.l / tot < 0.06 && cpt.l > 0,
  cpt
);
const G = E0.creer({ ath, hasard });
G.prendre('multi', true);
G.prendre('multi', true);
G.prendre('multi', true);
let sort = false;
for (let i = 0; i < 400; i++) {
  G.proposer(1);
  if (vu.choix[vu.choix.length - 1].cartes.some(x => x.k === 'multi')) sort = true;
  G.choisir(0);
}
ok('un spécial à sa limite ne sort plus', !sort);
// la file : « 1 / 3 », puis « 2 / 3 »… ; le chrono : au bout de 8 s, une carte au hasard
const H = E0.creer({ ath, hasard });
vu.choix.length = 0;
H.proposer(3, 'Léa a ramassé un effet · choisis le tien');
ok(
  'file : 3 choix, « 1 / 3 », en-tête du pote',
  vu.choix.at(-1).file === '1 / 3' && /Léa/.test(vu.choix.at(-1).titre) && H.enAttente() === 3
);
H.choisir(1);
ok('après un choix : « 2 / 3 »', vu.choix.at(-1).file === '2 / 3' && H.pris === 1);
for (let i = 0; i < 17; i++) H.tick(0.5);
ok('8 s sans toucher : une carte au hasard, puis « 3 / 3 »', H.pris === 2 && vu.choix.at(-1).file === '3 / 3', {
  pris: H.pris,
  f: vu.choix.at(-1).file
});
H.choisir(0);
ok('file vide : les cartes se cachent', vu.choix.at(-1) === null && !H.ouvert());
ok(
  'carte d’un effet déjà pris : « ×1 → ×2 » et la valeur de la prise suivante',
  (() => {
    const I = E0.creer({ ath, hasard: () => 0 });
    I.prendre('degats', true);
    I.proposer(1);
    const c = vu.choix.at(-1).cartes.find(x => x.k === 'degats');
    return !c || (c.pied === '×1 → ×2' && /13,5 %/.test(c.d));
  })()
);
// le build : rareté, puis nombre, puis ordre ; 10 + « +N » est à l'ATH ; neuf = la dernière prise
const J = E0.creer({ ath, hasard });
J.prendre('degats', true);
J.prendre('degats', true);
J.prendre('chance', true);
J.prendre('cadence', true);
const b = J.build();
ok(
  'build : légendaire d’abord, puis le plus pris',
  b.map(x => x.k).join() === 'chance,degats,cadence' && b[1].n === 2,
  b
);
ok('le build part à l’ATH avec la lueur sur le dernier', vu.build.at(-1).neuf === 'cadence');
const P = J.page('vague 7');
ok(
  'page Partie : « Tes effets · 4 pris », le total à droite',
  P.titre === 'Tes effets · 4 pris' && P.droite === 'vague 7' && P.liste[1].tot === '+29 %',
  P.liste
);
const S = J.stats();
ok('stats de fin : pris et build', S.pris === 4 && S.build.length === 3 && S.build[0].couleur === '#ffcf5a');
const et = J.etat(),
  K = E0.creer({ hasard });
K.charger(Object.assign({ inconnu: 3 }, et));
ok('état et rechargement (un effet inconnu est ignoré)', K.pris === 4 && K.nb('degats') === 2 && !K.nb('inconnu'));
J.raz();
ok('raz : plus rien', J.pris === 0 && J.build().length === 0 && !J.ouvert());
let actif = false;
const T2 = E0.creer({ ath, hasard, actif: () => actif });
T2.proposer(1);
const t1 = !T2.ouvert() && T2.enAttente() === 1;
T2.tick(0.1);
actif = true;
T2.tick(0.1);
ok('actif() faux : le choix attend en file, et s’ouvre quand le jeu reprend', t1 && T2.ouvert());
ok(
  'annonce d’un effet pris : l’icône et la couleur de sa rareté',
  (() => {
    const U = E0.creer({ ath, hasard });
    U.prendre('multi');
    const t = vu.toast.at(-1);
    return /Tir multiple · 2 balles par tir/.test(t.t) && t.o.effet.couleur === '#c07bff';
  })()
);
console.log(`\n${n - bad} sur ${n} · ${bad} raté(s)`);
process.exit(bad ? 1 : 0);
