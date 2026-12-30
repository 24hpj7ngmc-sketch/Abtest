// Les tests, sans compte Cloudflare : npm test. La vraie appli tourne ici, et le client officiel MCP s'y branche comme Claude.
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js';
const PORT = 8791,
  U = `http://localhost:${PORT}`,
  PHRASE = 'essai-seulement-local',
  D = mkdtempSync(join(tmpdir(), 'synapse-'));
let ok = 0,
  rates = 0;
const dit = (n, v, d) => (v ? ok++ : (rates++, console.log('RATÉ : ' + n, d === undefined ? '' : JSON.stringify(d)))),
  w = spawn('npx', ['wrangler', 'dev', '--port', PORT, '--persist-to', D, '--var', 'PHRASE:' + PHRASE, '--var', 'INSCRIPTION:1'], { env: { ...process.env, CI: '1', WRANGLER_SEND_METRICS: 'false' }, detached: true });
let sortie = '';
for (const s of [w.stdout, w.stderr]) s.on('data', d => (sortie += d));
const poste = (chemin, corps, entetes = {}) => fetch(U + chemin, { method: 'POST', redirect: 'manual', body: new URLSearchParams(corps), headers: entetes });
// ce que fait la personne sur la page d'autorisation
async function ouvrir(url, phrase, choix = 'oui', fois = 1) {
  const r = await fetch(url, { redirect: 'manual' }),
    h = await r.text(),
    envoi = () => poste(new URL(url).pathname + new URL(url).search, { phrase, choix });
  if (!/name="phrase"/.test(h)) return { r, h };
  if (fois > 1) return Promise.all(Array.from({ length: fois }, envoi));
  const p = await envoi();
  return { r: p, h, page: r, lieu: p.headers.get('location') };
}
function acces(retour = 'https://claude.ai/api/mcp/auth_callback') {
  const g = {};
  return { g, redirectUrl: retour, clientMetadata: { client_name: 'Claude <b>essai</b>', redirect_uris: [retour], token_endpoint_auth_method: 'none', grant_types: ['authorization_code', 'refresh_token'], response_types: ['code'] }, clientInformation: () => g.i, saveClientInformation: i => void (g.i = i), tokens: () => g.t, saveTokens: t => void (g.t = t), redirectToAuthorization: u => void (g.u = u), saveCodeVerifier: v => void (g.v = v), codeVerifier: () => g.v };
}
const brancher = async a => {
  const c = new Client({ name: 'essai', version: '1' }),
    t = new StreamableHTTPClientTransport(new URL(U + '/mcp'), { authProvider: a });
  return { c, t, e: await c.connect(t).then(() => null, e => e) };
};
try {
  for (let i = 0; i < 120 && !(await fetch(U).then(r => r.ok, () => false)); i++) await new Promise(r => setTimeout(r, 250));
  // la porte
  const sans = await fetch(U + '/mcp', { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{}' });
  dit('sans jeton : fermé, et Claude sait où demander', sans.status === 401 && /resource_metadata=/.test(sans.headers.get('www-authenticate') || ''), [sans.status, sans.headers.get('www-authenticate')]);
  dit('faux jeton : fermé', (await fetch(U + '/mcp', { method: 'POST', headers: { authorization: 'Bearer moi:x:y' } })).status === 401);
  const m = await (await fetch(U + '/.well-known/oauth-authorization-server')).json();
  dit('Claude peut se présenter par son document officiel', m.client_id_metadata_document_supported === true && m.token_endpoint_auth_methods_supported.includes('none') && m.code_challenge_methods_supported.join() === 'S256', m);
  const mechant = acces('https://mechant.example/retour');
  await brancher(mechant);
  dit('une autre application que Claude est refusée', mechant.g.u && (await ouvrir(mechant.g.u, PHRASE)).r.status === 403);
  const a = acces(),
    b1 = await brancher(a);
  dit('Claude est renvoyé vers la porte', !!b1.e && !!a.g.u, String(b1.e));
  const faux = await ouvrir(a.g.u, 'mauvaise phrase');
  dit('mauvaise phrase : refusée', faux.r.status === 403 && !faux.lieu);
  dit('la page ne se laisse ni piéger ni encadrer', !faux.h.includes('<b>essai</b>') && /frame-ancestors 'none'/.test(faux.page.headers.get('content-security-policy')), faux.page.headers.get('content-security-policy'));
  dit('refuser ne donne pas de code', !/[?&]code=/.test((await ouvrir(a.g.u, PHRASE, 'non')).lieu || ''));
  const refus = new URL((await ouvrir(a.g.u, PHRASE, 'non')).lieu);
  dit('refuser prévient Claude', refus.host === 'claude.ai' && refus.searchParams.get('error') === 'access_denied');
  dit('double toucher sur iPhone, sans cookie : les deux envois repartent vers Claude', (await ouvrir(a.g.u, PHRASE, 'oui', 2)).every(r => r.status === 302 && /^https:\/\/claude\.ai\/.*[?&]code=/.test(r.headers.get('location'))));
  dit('l’envoi direct d’une autre application est refusé, même avec la phrase', (await poste(new URL(mechant.g.u).pathname + new URL(mechant.g.u).search, { phrase: PHRASE, choix: 'oui' })).status === 403);
  const truque = new URL(a.g.u);
  truque.searchParams.set('redirect_uri', 'https://mechant.example/retour');
  const t2 = await poste(truque.pathname + truque.search, { phrase: PHRASE, choix: 'oui' });
  dit('un retour truqué est refusé', t2.status === 400 && !t2.headers.get('location'), t2.status);
  const bon = await ouvrir(a.g.u, PHRASE),
    code = bon.lieu && new URL(bon.lieu).searchParams.get('code');
  dit('bonne phrase : l’accès part vers claude.ai', /^https:\/\/claude\.ai\/api\/mcp\/auth_callback\?/.test(bon.lieu) && !!code, [bon.r.status, bon.lieu]);
  await b1.t.finishAuth(code);
  dit('un accès durable est donné', !!a.g.t?.access_token && !!a.g.t?.refresh_token);
  // la mémoire
  const { c, e } = await brancher(a);
  dit('branché', !e, String(e));
  const outil = async (name, args = {}) => {
    const r = await c.callTool({ name, arguments: args }),
      t = r.content[0].text;
    try {
      return { ...r, d: JSON.parse(t) };
    } catch {
      return { ...r, d: t };
    }
  };
  dit('la mémoire partagée se présente comme telle', c.getServerVersion().name === 'Synapse partagée' && /PARTAGÉE/.test(c.getInstructions()));
  dit('la consigne arrive à Claude', /synapse_noter/.test(c.getInstructions() || ''));
  dit('quatre outils', (await c.listTools()).tools.map(t => t.name).sort().join() === 'synapse_chercher,synapse_lire,synapse_noter,synapse_retirer');
  dit('vide au départ', (await outil('synapse_lire')).d.sujets.length === 0);
  await outil('synapse_noter', { sujet: 'Forêt enchantée', projet: 'AB Test', origine: 'code', etat: 'encours', voulu: 'Une forêt.', reste: 'Les arbres.' });
  await outil('synapse_noter', { sujet: 'foret  ENCHANTEE', origine: 'discussion', etat: 'fini', fait: 'L’été est posé, 100 % prêt.', reste: '' });
  const L = (await outil('synapse_lire')).d.sujets;
  dit('le même sujet, écrit autrement, reste un seul', L.length === 1 && L[0].etat === 'fini' && L[0].voulu === 'Une forêt.' && L[0].projet === 'AB Test' && L[0].reste === '', L);
  dit('ses notes sont toutes gardées', (await outil('synapse_lire', { sujet: 'Forêt enchantée' })).d.notes.length === 2);
  dit('chercher sans accent', (await outil('synapse_chercher', { texte: 'ETE foret' })).d.notes.length === 1);
  dit('chercher un mot absent', (await outil('synapse_chercher', { texte: "x' OR 1=1 --" })).d.notes.length === 0);
  dit('un lien qui n’est pas https est refusé', (await outil('synapse_noter', { sujet: 'x', origine: 'code', etat: 'fini', lien: 'javascript:alert(1)' })).isError === true);
  await Promise.all(Array.from({ length: 8 }, (_, i) => outil('synapse_noter', { sujet: 'Ensemble', origine: 'cowork', etat: 'encours', fait: 'note ' + i })));
  dit('huit Claude à la fois : rien de perdu', (await outil('synapse_lire', { sujet: 'Ensemble' })).d.notes.length === 8);
  await outil('synapse_retirer', { sujet: 'Ensemble' });
  dit('mis de côté : il disparaît partout', (await outil('synapse_lire')).d.sujets.length === 1 && (await outil('synapse_chercher', { texte: 'note' })).d.notes.length === 0);
  await outil('synapse_noter', { sujet: 'Ensemble', origine: 'code', etat: 'encours' });
  dit('une nouvelle note le ramène', (await outil('synapse_lire')).d.sujets.length === 2);
  for (let i = 0; i < 41; i++) await outil('synapse_noter', { sujet: 'Plein ' + i, origine: 'code', etat: 'encours' });
  const P = (await outil('synapse_lire')).d;
  dit('au-delà de 40 sujets, les plus anciens restent nommés', P.sujets.length === 40 && P.plus_anciens.length === 3 && P.plus_anciens.some(x => x.titre === 'Forêt enchantée' && x.etat === 'fini'), P.plus_anciens);
  for (let i = 0; i < 41; i++) await outil('synapse_retirer', { sujet: 'Plein ' + i });
  dit('à 40 ou moins, pas de suite', !('plus_anciens' in (await outil('synapse_lire')).d));
  a.g.t = { ...a.g.t, access_token: 'perime' };
  const b2 = await brancher(a);
  dit('l’accès se renouvelle seul', !b2.e && a.g.t.access_token !== 'perime', String(b2.e));
  // la page
  const p = await (await poste('/', { phrase: PHRASE })).text();
  dit('la page donne l’adresse du branchement', p.includes(U + '/mcp') && p.includes('2 sujets'), p.slice(-300));
  // deux Claude branchés : on en coupe un, l'autre reste
  const z = acces(),
    z1 = await brancher(z);
  await z1.t.finishAuth(new URL((await ouvrir(z.g.u, PHRASE)).lieu).searchParams.get('code'));
  dit('un deuxième Claude se branche', !(await brancher(z)).e);
  const nom = x => x.g.t.access_token.split(':')[1],
    liste = async () => (await poste('/', { phrase: PHRASE })).text(),
    l1 = await liste();
  dit('la page montre les deux, avec leur dernier passage', l1.includes(nom(a)) && l1.includes(nom(z)) && /A servi le/.test(l1));
  dit('la page ne montre aucun jeton', !l1.includes(z.g.t.access_token) && !l1.includes(z.g.t.refresh_token));
  dit('couper sans la phrase : refusé', (await poste('/', { phrase: 'faux', couper: nom(z) })).status === 403 && !(await brancher(z)).e);
  const l2 = await (await poste('/', { phrase: PHRASE, couper: nom(z) })).text();
  dit('coupé : il quitte la liste', !l2.includes(nom(z)) && l2.includes(nom(a)));
  const direct = await fetch(U + '/mcp', { method: 'POST', headers: { 'content-type': 'application/json', authorization: 'Bearer ' + z.g.t.access_token }, body: '{}' }),
    durable = await poste('/oauth/token', { grant_type: 'refresh_token', refresh_token: z.g.t.refresh_token, client_id: z.g.i.client_id });
  dit('coupé : ni son accès ni son accès durable ne marchent', direct.status === 401 && durable.status === 400, [direct.status, durable.status, await durable.text()]);
  dit('l’autre Claude reste branché et garde tout', !(await brancher(a)).e && (await outil('synapse_lire')).d.sujets.length === 2);
  dit('sans la phrase, elle ne dit rien', !/sujets|\/mcp/.test(await (await fetch(U)).text()));
  for (let i = 0; i < 5; i++) await poste('/', { phrase: 'non' + i });
  const f = await poste('/', { phrase: PHRASE });
  dit('après cinq ratés, fermé même avec la bonne phrase', f.status === 403 && /Trop d’essais/.test(await f.text()));
} catch (e) {
  rates++;
  console.log('RATÉ : ' + (e.stack || e) + '\n' + sortie.slice(-1500));
} finally {
  process.kill(-w.pid);
  rmSync(D, { recursive: true, force: true });
}
console.log(`Synapse : ${ok} OK, ${rates} ratés`);
process.exit(rates ? 1 : 0);
