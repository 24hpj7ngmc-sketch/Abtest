// Synapse : la mémoire privée de tous ses Claude. /mcp : le branchement (jamais sans jeton) ; /authorize : la porte ; / : l'adresse à copier.
import { AuthorizationError, CimdFetchError, OAuthProvider } from '@cloudflare/workers-oauth-provider';
import { preparer, sujets } from './memoire.js';
import { repondre } from './outils.js';
import { net, page, verifier } from './porte.js';

const PORTEE = 'memoire';
// un jeton ne part que vers Claude, ou vers Claude Code sur l'ordinateur de la personne
const connu = d => d.redirectIsLoopback || ['claude.ai', 'claude.com'].includes(d.redirectHost.replace(/:\d+$/, ''));

function formulaire(d, handle, mal) {
  return `<h1>Ouvrir ta mémoire à Claude ?</h1><p><b>${net(d.clientName)}</b> pourra lire Synapse et y noter. L’accès part vers <b>${net(d.redirectHost)}</b>.</p>${
    d.redirectIsLoopback ? '<p class="mal">C’est une application sur un ordinateur : continue seulement si tu viens de lancer Claude Code.</p>' : ''
  }${mal ? `<p class="mal" role="alert">${net(mal)}</p>` : ''}<form method="post"><input type="hidden" name="handle" value="${net(handle)}"><input type="password" name="phrase" aria-label="Ta phrase secrète" placeholder="Ta phrase secrète" autocomplete="current-password" autofocus><button name="choix" value="oui">Ouvrir</button><button class="non" name="choix" value="non">Refuser</button></form>`;
}
async function autoriser(req, env) {
  const o = env.OAUTH_PROVIDER;
  try {
    if (req.method === 'POST') {
      const f = await req.formData(),
        handle = String(f.get('handle'));
      if (f.get('choix') !== 'oui') return new Response(null, { status: 302, headers: (await o.denyConsent(req, handle)).headers });
      const mal = await verifier(req, env, f.get('phrase'));
      // la demande reste valable : revenir en arrière suffit pour réessayer
      if (mal) return page('Synapse', `<h1>Pas encore</h1><p class="mal" role="alert">${net(mal)}</p><p>Reviens en arrière pour réessayer.</p>`, 403);
      const a = await o.approveConsent(req, handle, { scope: [PORTEE, 'offline_access'] });
      const { redirectTo } = await o.completeAuthorization({ request: a.request, userId: 'moi', metadata: {}, scope: a.request.scope, props: { qui: 'moi' } });
      a.headers.set('location', redirectTo);
      return new Response(null, { status: 302, headers: a.headers });
    }
    const q = await o.parseAuthRequest(req),
      d = await o.describeConsent(q);
    if (!connu(d)) return page('Synapse', '<h1>Refusé</h1><p>Cette application n’est pas Claude.</p>', 403);
    const c = await o.beginConsent(q);
    return page('Ouvrir Synapse', formulaire(d, c.handle), 200, c.headers);
  } catch (e) {
    if (e instanceof AuthorizationError && e.redirectTo) return Response.redirect(e.redirectTo, 302);
    if (e instanceof AuthorizationError || e instanceof CimdFetchError) return page('Synapse', '<h1>Ça n’a pas marché</h1><p>La demande a expiré ou n’a pas pu être vérifiée. Recommence depuis Claude.</p>', 400);
    throw e;
  }
}
async function accueil(req, env) {
  const saisie = mal => `<h1>Synapse</h1><p>Ta mémoire privée.</p>${mal ? `<p class="mal" role="alert">${net(mal)}</p>` : ''}<form method="post"><input type="password" name="phrase" aria-label="Ta phrase secrète" placeholder="Ta phrase secrète" autocomplete="current-password"><button>Entrer</button></form>`;
  if (req.method !== 'POST') return page('Synapse', saisie());
  const mal = await verifier(req, env, (await req.formData()).get('phrase'));
  if (mal) return page('Synapse', saisie(mal), 403);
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
    const o = new URL(req.url).origin;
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
