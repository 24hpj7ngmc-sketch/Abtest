// Synapse : la mémoire privée de tous ses Claude. /mcp : le branchement (jamais sans jeton) ; /authorize : la porte ; / : l'adresse à copier.
import { AuthorizationError, CimdFetchError, OAuthProvider } from '@cloudflare/workers-oauth-provider';
import { preparer, sujets } from './memoire.js';
import { repondre } from './outils.js';
import { cleBonne, creerCle, net, page, verifier } from './porte.js';

const PORTEE = 'memoire';
// un jeton ne part que vers Claude, ou vers Claude Code sur l'ordinateur de la personne
const connu = d => d.redirectIsLoopback || ['claude.ai', 'claude.com'].includes(d.redirectHost.replace(/:\d+$/, ''));

function formulaire(d, mal) {
  return `<h1>Ouvrir ta mémoire à Claude ?</h1><p><b>${net(d.clientName)}</b> pourra lire Synapse et y noter. L’accès part vers <b>${net(d.redirectHost)}</b>.</p>${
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
    if (req.method !== 'POST') return page('Ouvrir Synapse', formulaire(d));
    const f = await req.formData();
    if (f.get('choix') !== 'oui') {
      const non = new URL(q.redirectUri);
      non.searchParams.set('error', 'access_denied');
      if (q.state) non.searchParams.set('state', q.state);
      if (q.issuer) non.searchParams.set('iss', q.issuer);
      return repartir(non);
    }
    const mal = await verifier(req, env, f.get('phrase'));
    if (mal) return page('Ouvrir Synapse', formulaire(d, mal), 403);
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
  const saisie = mal => `<h1>Synapse</h1><p>Ta mémoire privée.</p>${mal ? `<p class="mal" role="alert">${net(mal)}</p>` : ''}<form method="post"><input type="password" name="phrase" aria-label="Ta phrase secrète" placeholder="Ta phrase secrète" autocomplete="current-password"><button name="choix" value="entrer">Entrer</button><button class="non" name="choix" value="cle">Créer la clé de Claude Code</button></form>`;
  if (req.method !== 'POST') return page('Synapse', saisie());
  const f = await req.formData(),
    mal = await verifier(req, env, f.get('phrase'));
  if (mal) return page('Synapse', saisie(mal), 403);
  if (f.get('choix') === 'cle')
    return page('Synapse', `<h1>La clé de Claude Code</h1><p>Copie-la maintenant : elle ne s’affichera plus. Colle-la seulement dans les réglages de Claude, jamais dans une discussion.</p><code>${net(await creerCle(env.BASE))}</code>`);
  const n = (await sujets(env.BASE, 1000)).length;
  return page('Synapse', `<h1>Synapse est prête</h1><p>${n ? n + (n > 1 ? ' sujets gardés.' : ' sujet gardé.') : 'Elle est encore vide.'}</p><p>L’adresse à donner à Claude :</p><code>${net(new URL(req.url).origin)}/mcp</code>`);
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
    const u = new URL(req.url),
      o = u.origin;
    // chemin de secours des sessions Claude Code en ligne : une clé à part, ajoutée par leur environnement
    if (u.pathname === '/mcp' && (await cleBonne(req, env.BASE))) return repondre(req, env.BASE);
    return new OAuthProvider({
      apiRoute: '/mcp',
      apiHandler: { fetch: r => repondre(r, env.BASE) },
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
