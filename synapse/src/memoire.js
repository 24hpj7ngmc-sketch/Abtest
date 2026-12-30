// La mémoire : une ligne par sujet (où on en est) et toutes les notes, gardées dans l'ordre.
export const ETATS = ['encours', 'attend', 'pause', 'fini'];
export const ORIGINES = ['code', 'cowork', 'discussion'];
const CHAMPS = ['projet', 'origine', 'etat', 'voulu', 'fait', 'reste', 'lien'];
export const simple = t => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

let prete;
// les tables se créent seules à la première demande
export const preparer = b =>
  (prete ||= b
    .batch([
      b.prepare('CREATE TABLE IF NOT EXISTS sujets (cle TEXT PRIMARY KEY, titre TEXT NOT NULL, projet TEXT, origine TEXT, etat TEXT, voulu TEXT, fait TEXT, reste TEXT, lien TEXT, maj TEXT NOT NULL, retire INTEGER NOT NULL DEFAULT 0)'),
      b.prepare('CREATE TABLE IF NOT EXISTS notes (id INTEGER PRIMARY KEY AUTOINCREMENT, cle TEXT NOT NULL, heure TEXT NOT NULL, origine TEXT, voulu TEXT, fait TEXT, reste TEXT, cherche TEXT NOT NULL)'),
      b.prepare('CREATE INDEX IF NOT EXISTS notes_cle ON notes (cle, id)'),
      b.prepare('CREATE TABLE IF NOT EXISTS vus (acces TEXT PRIMARY KEY, heure INTEGER NOT NULL)'),
      b.prepare('CREATE TABLE IF NOT EXISTS essais (qui TEXT PRIMARY KEY, n INTEGER NOT NULL, fin INTEGER NOT NULL)')
    ])
    .catch(e => {
      prete = null;
      throw e;
    }));

// quand chaque branchement a servi pour la dernière fois, pour savoir lequel couper
export const voir = (b, acces) => b.prepare('INSERT INTO vus (acces, heure) VALUES (?, ?) ON CONFLICT (acces) DO UPDATE SET heure = excluded.heure').bind(acces, Date.now()).run();
export const vus = async b => new Map((await b.prepare('SELECT acces, heure FROM vus').all()).results.map(v => [v.acces, v.heure]));

// un champ absent garde ce qu'on savait déjà ; un champ vide ('') l'efface
export async function noter(b, n) {
  const cle = simple(n.sujet);
  if (!cle) throw new Error('Il faut un sujet.');
  const maj = new Date().toISOString(),
    v = CHAMPS.map(c => n[c] ?? null);
  await b.batch([
    b
      .prepare(
        `INSERT INTO sujets (cle, titre, ${CHAMPS.join(', ')}, maj) VALUES (?, ?, ${CHAMPS.map(() => '?').join(', ')}, ?)
         ON CONFLICT (cle) DO UPDATE SET ${CHAMPS.map(c => `${c} = COALESCE(excluded.${c}, sujets.${c})`).join(', ')}, maj = excluded.maj, retire = 0`
      )
      .bind(cle, n.sujet.trim(), ...v, maj),
    b
      .prepare('INSERT INTO notes (cle, heure, origine, voulu, fait, reste, cherche) VALUES (?, ?, ?, ?, ?, ?, ?)')
      .bind(cle, maj, n.origine ?? null, n.voulu ?? null, n.fait ?? null, n.reste ?? null, simple([n.sujet, n.projet, n.voulu, n.fait, n.reste].filter(Boolean).join(' ')))
  ]);
  return b.prepare('SELECT * FROM sujets WHERE cle = ?').bind(cle).first();
}
export const sujets = async (b, max = 40) => (await b.prepare('SELECT * FROM sujets WHERE retire = 0 ORDER BY maj DESC LIMIT ?').bind(max).all()).results;
export async function fiche(b, sujet) {
  const s = await b.prepare('SELECT * FROM sujets WHERE cle = ? AND retire = 0').bind(simple(sujet)).first();
  return s && { ...s, notes: (await b.prepare('SELECT heure, origine, voulu, fait, reste FROM notes WHERE cle = ? ORDER BY id DESC LIMIT 15').bind(s.cle).all()).results };
}
// tous les mots doivent être dans la note, sans se soucier des accents ni des majuscules
export async function chercher(b, texte) {
  const mots = simple(texte).split(' ').filter(Boolean).slice(0, 8);
  if (!mots.length) return [];
  return (
    await b
      .prepare(`SELECT s.titre, s.etat, n.heure, n.origine, n.voulu, n.fait, n.reste FROM notes n JOIN sujets s ON s.cle = n.cle WHERE s.retire = 0 AND ${mots.map(() => 'instr(n.cherche, ?) > 0').join(' AND ')} ORDER BY n.id DESC LIMIT 20`)
      .bind(...mots)
      .all()
  ).results;
}
// mis de côté, pas effacé : une nouvelle note sur ce sujet le ramène
export const retirer = async (b, sujet) => (await b.prepare('UPDATE sujets SET retire = 1 WHERE cle = ? AND retire = 0').bind(simple(sujet)).run()).meta.changes > 0;
