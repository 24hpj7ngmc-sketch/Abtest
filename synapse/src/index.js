// Synapse : la mémoire privée de tous ses Claude. /mcp : le branchement (jamais sans jeton) ; /authorize : la porte ; / : l'adresse à copier.
import { AuthorizationError, CimdFetchError, OAuthProvider } from '@cloudflare/workers-oauth-provider';
import { preparer, sujets, voir, vus } from './memoire.js';
import { repondre } from './outils.js';
import { net, page, verifier } from './porte.js';

const PORTEE = 'memoire';
// un jeton ne part que vers Claude, ou vers Claude Code sur l'ordinateur de la personne
const connu = d => d.redirectIsLoopback || ['claude.ai', 'claude.com'].includes(d.redirectHost.replace(/:\d+$/, ''));

function formulaire(d, mal, partage) {
  return `<h1>Ouvrir ${partage ? 'la mémoire partagée' : 'ta mémoire'} à Claude ?</h1><p><b>${net(d.clientName)}</b> pourra lire Synapse et y noter. L’accès part vers <b>${net(d.redirectHost)}</b>.</p>${
    d.redirectIsLoopback ? '<p class="mal">C’est une application sur un ordinateur : continue seulement si tu viens de lancer Claude Code.</p>' : ''
  }${mal ? `<p class="mal" role="alert">${net(mal)}</p>` : ''}<form method="post"><input type="password" name="phrase" aria-label="Ta phrase secrète" placeholder="Ta phrase secrète" autocomplete="current-password" autofocus><button name="choix" value="oui">Ouvrir</button><button class="non" name="choix" value="non">Refuser</button></form>`;
}
async function autoriser(req, env) {
  const o = env.OAUTH_PROVIDER;
  try {
    // La demande entière est dans l'adresse : revérifiée à chaque envoi, sans cookie ni ticket à usage unique. Un double toucher, un retour en arrière ou un cookie perdu (iPhone) ne la cassent donc pas ; la phrase, exigée à chaque fois, protège des envois forgés.
    const q = await o.parseAuthRequest(new Request(req.url, { headers: req.headers })),
      d = await o.describeConsent(q);
    if (!connu(d)) return page('Synapse', '<h1>Refusé</h1><p>Cette application n’est pas Claude.</p>', 403);
    if (req.method !== 'POST') return page('Ouvrir Synapse', formulaire(d, '', env.PARTAGE === '1'));
    const f = await req.formData();
    if (f.get('choix') !== 'oui') {
      const non = new URL(q.redirectUri);
      non.searchParams.set('error', 'access_denied');
      if (q.state) non.searchParams.set('state', q.state);
      if (q.issuer) non.searchParams.set('iss', q.issuer);
      return repartir(non);
    }
    const mal = await verifier(req, env, f.get('phrase'));
    if (mal) return page('Ouvrir Synapse', formulaire(d, mal, env.PARTAGE === '1'), 403);
    const scope = [PORTEE, 'offline_access'],
      { redirectTo } = await o.completeAuthorization({ request: { ...q, scope }, userId: 'moi', metadata: {}, scope, props: { qui: 'moi' } });
    return repartir(redirectTo);
  } catch (e) {
    if (e instanceof AuthorizationError && e.redirectTo) return repartir(e.redirectTo);
    if (e instanceof CimdFetchError) return page('Synapse', '<h1>Ça n’a pas marché</h1><p>Synapse n’a pas réussi à vérifier que c’est bien Claude (raison : fiche de Claude). Recommence depuis Claude.</p>', 502);
    if (e instanceof AuthorizationError) return page('Synapse', `<h1>Ça n’a pas marché</h1><p>La demande de Claude est incomplète. Recommence depuis Claude.</p><p>Raison : ${net(e.description || e.message)}</p>`, 400);
    throw e;
  }
}
const repartir = vers => new Response(null, { status: 302, headers: { location: String(vers), 'cache-control': 'no-store', 'referrer-policy': 'no-referrer' } });
async function accueil(req, env) {
  const saisie = mal => `<h1>${env.PARTAGE === '1' ? 'Synapse partagée</h1><p>La mémoire du travail commun.' : 'Synapse</h1><p>Ta mémoire privée.'}</p>${mal ? `<p class="mal" role="alert">${net(mal)}</p>` : ''}<form method="post"><input type="password" name="phrase" aria-label="Ta phrase secrète" placeholder="Ta phrase secrète" autocomplete="current-password"><button>Entrer</button></form>`;
  if (req.method !== 'POST') return page('Synapse', saisie());
  const f = await req.formData(),
    mal = await verifier(req, env, f.get('phrase'));
  if (mal) return page('Synapse', saisie(mal), 403);
  const coupe = f.get('couper');
  if (coupe) await env.OAUTH_PROVIDER.revokeGrant(String(coupe), 'moi');
  const n = (await sujets(env.BASE, 1000)).length;
  return page('Synapse', `<h1>Synapse est prête</h1><p>${n ? n + (n > 1 ? ' sujets gardés.' : ' sujet gardé.') : 'Elle est encore vide.'}</p><p>L’adresse à donner à Claude :</p><code>${net(new URL(req.url).origin)}/mcp</code>${await branchements(env, coupe)}`);
}
// les Claude branchés, et de quoi en couper un ; la phrase est redemandée à chaque coupure
async function branchements(env, coupe) {
  const L = [],
    quand = await vus(env.BASE),
    dit = ms => new Date(ms).toLocaleString('fr-FR', { timeZone: 'Europe/Paris', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });
  let cursor;
  do {
    const r = await env.OAUTH_PROVIDER.listUserGrants('moi', { cursor });
    L.push(...r.items);
    cursor = r.cursor;
  } while (cursor);
  // le coffre de Cloudflare peut montrer encore une minute un accès déjà coupé
  const G = L.filter(g => g.id !== coupe).sort((a, b) => (quand.get(b.id) || 0) - (quand.get(a.id) || 0) || b.createdAt - a.createdAt);
  return `${coupe ? '<p class="mal" role="status">Branchement coupé. Compte une minute au plus.</p>' : ''}<h2>Claude branchés</h2>${
    G.length
      ? `<form method="post">${G.map(g => `<label><input type="radio" name="couper" value="${net(g.id)}" required><span><b>Branché le ${dit(g.createdAt * 1000)}</b><br>${quand.has(g.id) ? 'A servi le ' + dit(quand.get(g.id)) : 'Pas servi depuis que cette liste existe'}</span></label>`).join('')}<input type="password" name="phrase" aria-label="Ta phrase secrète" placeholder="Ta phrase secrète" autocomplete="current-password" required><button>Couper ce branchement</button></form>`
      : '<p>Aucun.</p>'
  }`;
}
const reste = {
  async fetch(req, env) {
    const u = new URL(req.url),
      ok = ['GET', 'POST'].includes(req.method);
    if (ok && u.pathname === '/authorize') return autoriser(req, env);
    if (ok && u.pathname === '/') return accueil(req, env);
    return new Response('Rien ici.', { status: 404 });
  }
};
export default {
  async fetch(req, env, ctx) {
    await preparer(env.BASE);
    const o = new URL(req.url).origin;
    return new OAuthProvider({
      apiRoute: '/mcp',
      apiHandler: {
        fetch: (r, _, c) => {
          // le jeton, déjà vérifié ici, porte le nom de son branchement : moi:<branchement>:<secret>
          const acces = (r.headers.get('authorization') || '').split(':')[1];
          if (acces) c.waitUntil(voir(env.BASE, acces).catch(() => {}));
          return repondre(r, env.BASE, env.PARTAGE === '1');
        }
      },
      defaultHandler: reste,
      authorizeEndpoint: '/authorize',
      tokenEndpoint: '/oauth/token',
      // Claude se présente par son document officiel ; l'inscription libre ne sert qu'aux essais (INSCRIPTION=1)
      clientIdMetadataDocumentEnabled: true,
      ...(env.INSCRIPTION === '1' && { clientRegistrationEndpoint: '/oauth/register' }),
      scopesSupported: [PORTEE, 'offline_access'],
      requiredScopes: [PORTEE],
      resourceMetadata: { resource: o + '/mcp', authorization_servers: [o] },
      refreshTokenTTL: 180 * 86400,
      refreshTokenIdleTTL: 180 * 86400
    }).fetch(req, env, ctx);
  }
};
