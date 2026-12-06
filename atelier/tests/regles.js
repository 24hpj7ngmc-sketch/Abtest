// (crew céleste) un petit juge des règles Firebase Realtime Database pour le faux serveur (tests/fauxnuage.js, option `regles`).
// Il lit le même fichier que Frédéric colle dans sa console (docs/firebase-regles.json) et l'applique comme Firebase, pour ce que le jeu utilise :
//   .read / .write en cascade (accordé à un niveau = accordé dessous), $variables, .validate sur ce qu'on écrit et dessous (jamais sur un effacement),
//   une écriture multiple (PATCH) vérifiée clé par clé et refusée en entier si une clé l'est.
// Les expressions sont celles de Firebase (auth, data, newData, root, now, $variables ; .child, .val, .exists, .hasChild, .hasChildren, .numChildren,
// .parent, .isNumber, .isString, .isBoolean ; && || ! === !== < > + ?:) : elles s'écrivent aussi en JavaScript, c'est JavaScript qui les calcule.
const segs = p => (Array.isArray(p) ? p : String(p).split('/')).filter(s => s !== '');
const prendre = (t, s) => {
  let v = t;
  for (const k of s) {
    if (!v || typeof v !== 'object' || !(k in v)) return null;
    v = v[k];
  }
  return v === undefined ? null : v;
};
class Snap {
  constructor(t, s) {
    this.t = t;
    this.s = s;
  }
  val() {
    return prendre(this.t, this.s);
  }
  exists() {
    return this.val() !== null;
  }
  child(p) {
    return new Snap(this.t, this.s.concat(segs(p)));
  }
  parent() {
    return new Snap(this.t, this.s.slice(0, -1));
  }
  hasChild(p) {
    return this.child(p).exists();
  }
  hasChildren() {
    const v = this.val();
    return !!v && typeof v === 'object' && Object.keys(v).length > 0;
  }
  numChildren() {
    const v = this.val();
    return v && typeof v === 'object' ? Object.keys(v).length : 0;
  }
  isNumber() {
    return typeof this.val() === 'number';
  }
  isString() {
    return typeof this.val() === 'string';
  }
  isBoolean() {
    return typeof this.val() === 'boolean';
  }
  key() {
    return this.s.length ? this.s[this.s.length - 1] : null;
  }
}
const fns = new Map();
function evalue(expr, ctx, vars) {
  const noms = Object.keys(vars);
  const cle = noms.join(',') + '|' + expr;
  if (!fns.has(cle))
    fns.set(cle, new Function('auth', 'root', 'data', 'newData', 'now', ...noms, 'return (' + expr + ');'));
  try {
    return fns.get(cle)(ctx.auth, ctx.root, ctx.data, ctx.newData, Date.now(), ...noms.map(n => vars[n])) === true;
  } catch (e) {
    return false; // comme Firebase : une expression qui plante refuse
  }
}
// les nœuds de règles le long d'un chemin : [{ n (le nœud), s (le chemin jusqu'ici), vars }] depuis la racine ; s'arrête où il n'y a plus de règle
function noeuds(R, s) {
  const out = [];
  let n = R.rules,
    vars = {};
  out.push({ n, s: [], vars });
  for (let i = 0; i < s.length; i++) {
    if (!n || typeof n !== 'object') break;
    const k = s[i];
    let m = n[k],
      v = vars;
    if (m === undefined) {
      const w = Object.keys(n).find(x => x[0] === '$');
      if (!w) break;
      m = n[w];
      v = Object.assign({}, vars, { [w]: k });
    }
    n = m;
    vars = v;
    out.push({ n, s: s.slice(0, i + 1), vars });
  }
  return out;
}
const regle = (r, k) =>
  r && typeof r === 'object' && typeof r[k] === 'string' ? r[k] : typeof r[k] === 'boolean' ? String(r[k]) : null;
function juge(R) {
  const peutLire = (tree, chemin, auth) => {
    const s = segs(chemin);
    for (const q of noeuds(R, s)) {
      const e = regle(q.n, '.read');
      if (
        e &&
        evalue(e, { auth, root: new Snap(tree, []), data: new Snap(tree, q.s), newData: new Snap(tree, q.s) }, q.vars)
      )
        return true;
    }
    return false;
  };
  const valide = (avant, apres, s, auth) => {
    // .validate à l'endroit écrit et dessous, là où la nouvelle donnée existe
    const v = prendre(apres, s);
    if (v === null) return true;
    const Q = noeuds(R, s),
      q = Q[Q.length - 1];
    if (Q.length === s.length + 1) {
      const e = regle(q.n, '.validate');
      if (
        e &&
        !evalue(e, { auth, root: new Snap(avant, []), data: new Snap(avant, s), newData: new Snap(apres, s) }, q.vars)
      )
        return false;
    }
    if (v && typeof v === 'object')
      for (const k of Object.keys(v)) if (!valide(avant, apres, s.concat(k), auth)) return false;
    return true;
  };
  const peutEcrire = (avant, apres, chemin, auth) => {
    const s = segs(chemin);
    let ok = false;
    for (const q of noeuds(R, s)) {
      const e = regle(q.n, '.write');
      if (
        e &&
        evalue(
          e,
          { auth, root: new Snap(avant, []), data: new Snap(avant, q.s), newData: new Snap(apres, q.s) },
          q.vars
        )
      ) {
        ok = true;
        break;
      }
    }
    return ok && valide(avant, apres, s, auth);
  };
  return { peutLire, peutEcrire };
}
module.exports = { juge, Snap, segs };
