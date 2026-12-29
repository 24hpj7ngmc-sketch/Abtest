// La porte : la phrase secrète, demandée à chaque nouveau branchement et pour voir la page. Trop d'essais ratés la ferment un moment.
const net = v => String(v ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`),
  hache = async t => new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t))),
  hexa = u => [...u].map(x => x.toString(16).padStart(2, '0')).join('');
const TETE = { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'referrer-policy': 'no-referrer', 'x-content-type-options': 'nosniff', 'x-frame-options': 'DENY' };
export const page = (titre, corps, etat = 200, entetes = {}) => {
  const h = new Headers(entetes);
  for (const k in TETE) h.set(k, TETE[k]);
  if (!h.has('content-security-policy')) h.set('content-security-policy', "default-src 'none'; style-src 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'");
  return new Response(
    `<!doctype html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="robots" content="noindex"><title>${net(titre)}</title>
<style>*{box-sizing:border-box}body{margin:0;min-height:100vh;display:grid;place-items:center;padding:24px;background:#05070f;color:#eef2ff;font:17px/1.45 -apple-system,system-ui,sans-serif}main{width:100%;max-width:400px}h1{font-size:28px;line-height:1.15;margin:0 0 10px}p{color:#b6c1e2;margin:0 0 16px}b{color:#fff}input,button{width:100%;font:inherit;min-height:52px;border-radius:14px;padding:0 16px;margin-top:10px}input{background:#10172e;color:#fff;border:1px solid #3a4a86}button{border:0;background:#dfe7ff;color:#0a1024;font-weight:650}button.non{background:transparent;color:#b6c1e2}code{display:block;background:#10172e;border-radius:12px;padding:14px;overflow-wrap:anywhere;color:#fff;font-size:15px;-webkit-user-select:all;user-select:all}.mal{color:#ffd166}</style><main>${corps}</main></html>`,
    { status: etat, headers: h }
  );
};
export { net };

// La clé du chemin de secours : tirée au sort, montrée une seule fois ; seule son empreinte est gardée. En créer une autre éteint la précédente.
export async function creerCle(b) {
  const cle = 'syn_' + hexa(crypto.getRandomValues(new Uint8Array(24)));
  await b.prepare("INSERT INTO cles (nom, empreinte) VALUES ('code', ?1) ON CONFLICT (nom) DO UPDATE SET empreinte = ?1").bind(hexa(await hache(cle))).run();
  return cle;
}
export async function cleBonne(req, b) {
  const dite = /^Bearer (syn_[0-9a-f]{48})$/.exec(req.headers.get('authorization') || '')?.[1];
  return !!dite && !!(await b.prepare("SELECT 1 FROM cles WHERE nom = 'code' AND empreinte = ?").bind(hexa(await hache(dite))).first());
}

const PAR_QUI = 5,
  PAR_TOUS = 60,
  FERME = 15 * 6e4;
// null si la phrase est bonne, sinon ce qu'il faut dire
export async function verifier(req, env, phrase) {
  const vraie = env.PHRASE || '';
  if (vraie.length < 12) return 'La phrase secrète n’est pas encore réglée, ou elle fait moins de 12 lettres.';
  const qui = [hexa(await hache('qui ' + (req.headers.get('cf-connecting-ip') || 'ici'))), 'tous'],
    or = Date.now(),
    L = (await env.BASE.prepare('SELECT qui, n FROM essais WHERE qui IN (?, ?) AND fin > ?').bind(...qui, or).all()).results;
  if (L.some(l => l.n >= (l.qui === 'tous' ? PAR_TOUS : PAR_QUI))) return 'Trop d’essais. Attends 15 minutes, puis recommence.';
  const [a, b] = await Promise.all([hache(String(phrase ?? '')), hache(vraie)]);
  if (crypto.subtle.timingSafeEqual(a, b)) {
    await env.BASE.prepare('DELETE FROM essais WHERE qui = ? OR fin <= ?').bind(qui[0], or).run();
    return null;
  }
  const p = env.BASE.prepare('INSERT INTO essais (qui, n, fin) VALUES (?1, 1, ?2) ON CONFLICT (qui) DO UPDATE SET n = CASE WHEN fin > ?3 THEN n + 1 ELSE 1 END, fin = CASE WHEN fin > ?3 THEN fin ELSE ?2 END');
  await env.BASE.batch(qui.map(q => p.bind(q, or + FERME, or)));
  return 'Ce n’est pas la bonne phrase.';
}
