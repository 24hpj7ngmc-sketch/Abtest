#!/usr/bin/env python3
# Le Direct, le chantier (25/12) : montre dans l'onglet Direct de l'Atelier un script Blender qui travaille, pièce par pièce (12-direct2-chantier.js).
#   <python avec bpy> dessin/direct_blender.py mon_script.py --titre "L'île des dragons" [--qui "master prod"] [--dossier /tmp/essai]
# Un vrai travail avance par morceaux : ajoute --blend /tmp/hall.blend, et chaque lancement continue la même scène et le même chantier
# (les murs, puis le toit, puis une correction : seul ce qui change part). Entre deux, l'onglet dit « Claude réfléchit… » ;
#   direct_blender.py --blend /tmp/hall.blend --pense "Je cherche la forme du toit"     (ce que tu fais, avant d'écrire la suite)
#   direct_blender.py --blend /tmp/hall.blend --fin                                      (le travail est terminé)
# Un modèle du jeu : « --blend … --titre … --modele atelier/gfx/models/cel-hall.js --cle cel.hall --niveau 1 », une fois au début. La 3D et les
# lignes changées suivent alors chaque enregistrement du fichier, sans Blender et sans rien demander ; « --blend … --niveau 2 » change de niveau.
# Une appli, une page, un script : « --blend /tmp/appli.blend --titre … --suivre livraison/ /tmp/captures/ », une fois au début (le .blend n'existe
# pas, il nomme le chantier). Chaque enregistrement se voit alors tout seul : les lignes changées, et toute image (500 Ko au plus) posée là.
# Avec --blend, un morceau ne vide pas la scène (pas de read_factory_settings) ; s'il plante, la scène d'avant est gardée.
# Le script Blender n'a rien à changer : chaque objet qu'il crée part dès que le suivant commence. Il peut en plus dire où il en est, une
# ligne de commentaire « #: Je pose le toit », et montrer une image, « #:image /tmp/croquis.webp ».
# Où vont les pièces : la base Firestore (celle du projet Firebase du jeu, à part de ses données ; DIRECT_CODE, le code secret, dans
# l'environnement, jamais dans le dépôt : il est public), ou --dossier pour un essai.
# Le Direct ne gêne jamais la création : Blender écrit les pièces dans un fichier (le sac), et un petit programme à part, le facteur,
# les envoie. Réseau coupé : rien n'attend, rien ne se perd, le facteur réessaie (et repart au lancement suivant).
# Le plus simple, pour toute conversation qui crée quelque chose : « direct_blender.py --chantier "Mon titre" --page appli/index.html --ecran "#bouton" », dès le début
# (l'écran sur lequel tu travailles, pas l'accueil ; « --ecran premier » si c'est le premier).
# Le centre de contrôle montre tous les chantiers ; l'onglet Direct de l'Atelier, ceux de l'Atelier (--ou atelier ou centre ; sinon deviné).
# Tout ce qui change dans le dépôt se voit alors tout seul. Ensuite, la même commande avec --note, --attend ou --en-ligne.
import argparse, base64, datetime, fcntl, gzip, hashlib, json, os, re, shutil, subprocess, sys, tempfile, time, urllib.error, urllib.request, uuid

LIMITE = 700000  # un document Firestore fait 1 Mo au plus


def maintenant():
    return datetime.datetime.now(datetime.timezone.utc).isoformat(timespec='milliseconds').replace('+00:00', 'Z')


class Dossier:
    def __init__(self, d):
        self.d = d

    def ecrire(self, rel, data):
        p = os.path.join(self.d, rel + '.json')
        os.makedirs(os.path.dirname(p), exist_ok=True)
        with open(p + '.tmp', 'w', encoding='utf-8') as f:
            json.dump(data, f, ensure_ascii=False)
        os.replace(p + '.tmp', p)

    def envoi(self, fiche, lot=None):
        if lot:
            self.ecrire('%s/%d' % (fiche['session'], lot['n']), lot)
        self.ecrire('fiches/' + fiche['session'], fiche)
        self.ecrire('fiche', fiche)
        if fiche.get('ou') == 'atelier':
            self.ecrire('atelier/derniere', fiche)


def code_du_projet():
    # dans une conversation du projet, le code secret est dans ses fichiers : rien à donner (il n'est jamais dans le dépôt)
    if os.environ.get('DIRECT_CODE'):
        return
    try:
        with open('/mnt/project-files/direct/regles-firestore.txt', encoding='utf-8') as f:
            m = re.search(r'\b[A-Za-z0-9_-]{26}(?![A-Za-z0-9_-])', f.read())
        if m:
            os.environ['DIRECT_CODE'] = m.group(0)
    except OSError:
        pass


class Firestore:
    def __init__(self):
        e = os.environ
        code_du_projet()
        if not e.get('DIRECT_CODE'):
            sys.exit('Direct : il manque DIRECT_CODE, rien n’est envoyé (les pièces restent dans le sac).')
        self.nom = 'projects/%s/databases/(default)/documents' % e.get('DIRECT_PROJET', 'abtest-jeu')
        self.url = e.get('DIRECT_HOTE', 'https://firestore.googleapis.com') + '/v1/' + self.nom + ':commit'
        self.doc = self.nom + '/direct/' + e['DIRECT_CODE']

    def envoi(self, fiche, lot=None):
        # le lot et la fiche en une seule fois : moitié moins d'attente, et jamais l'un sans l'autre. La fiche part à deux
        # endroits : la dernière qui a bougé, et celle de ce chantier (le centre de contrôle les montre tous). Un chantier de l'Atelier part
        # aussi dans « atelier/derniere », la seule que relit l'onglet Direct de l'Atelier (26/12)
        L = ([('%s/%s/%d' % (self.doc, fiche['session'], lot['n']), lot)] if lot else []) + [('%s/fiches/%s' % (self.doc, fiche['session']), fiche), (self.doc, fiche)]
        if fiche.get('ou') == 'atelier':
            L.append((self.doc + '/atelier/derniere', fiche))
        champs = lambda d: {k: {'integerValue': str(v)} if isinstance(v, int) else {'stringValue': v} for k, v in d.items()}
        r = urllib.request.Request(self.url, json.dumps({'writes': [{'update': {'name': n, 'fields': champs(d)}} for n, d in L]}).encode(), {'Content-Type': 'application/json'})
        urllib.request.urlopen(r, timeout=60).read()

    def panneaux(self):
        # les fiches que le centre de contrôle montre (toutes, sauf les rangées)
        u = '%s/%s/fiches?pageSize=300' % (self.url[:self.url.index('/v1/') + 3], self.doc)
        L = json.loads(urllib.request.urlopen(u, timeout=20).read()).get('documents', [])
        F = [{k: int(v['integerValue']) if 'integerValue' in v else v.get('stringValue', '') for k, v in d['fields'].items()} for d in L]
        return [f for f in F if not f.get('range')]

    def ranger(self, titre):
        # hors de l'écran, rien d'effacé : son prochain envoi le fait revenir (l'heure change pour que l'appli ouverte le voie)
        L = [f for f in self.panneaux() if meme(f.get('titre', '')) == meme(titre)]
        champs = {'range': {'integerValue': '1'}, 'heure': {'stringValue': maintenant()}}
        W = [{'update': {'name': '%s/fiches/%s' % (self.doc, f['session']), 'fields': champs}, 'updateMask': {'fieldPaths': list(champs)}, 'currentDocument': {'exists': True}} for f in L]
        if W:
            urllib.request.urlopen(urllib.request.Request(self.url, json.dumps({'writes': W}).encode(), {'Content-Type': 'application/json'}), timeout=60).read()
        return len(W)


def meme(titre):
    return titre.strip().lower()


def sac_du_chantier(titre):
    depot = subprocess.run(['git', 'rev-parse', '--show-toplevel'], capture_output=True, text=True).stdout.strip() or os.getcwd()
    return depot, '/tmp/direct-%s.blend' % hashlib.sha1((depot + titre).encode()).hexdigest()[:10]


def lire_json(p, defaut):
    try:
        with open(p, encoding='utf-8') as f:
            return json.load(f)
    except (OSError, ValueError):
        return defaut


def ecrire_json(p, data):
    with open(p + '.tmp', 'w', encoding='utf-8') as f:
        json.dump(data, f, ensure_ascii=False)
    os.replace(p + '.tmp', p)


def ajouter_ligne(sac, genre, data):
    # une ligne d'un seul coup, chacun son tour : Blender et le guetteur du modèle écrivent dans le même sac
    with open(os.path.join(sac, 'lignes'), 'ab', buffering=0) as f:
        fcntl.flock(f, fcntl.LOCK_EX)
        f.write((genre + json.dumps(data, ensure_ascii=False, separators=(',', ':')) + '\n').encode())


def lancer_facteur(sac, ou):
    # inutile s'il tourne déjà (il tient son verrou)
    with open(os.path.join(sac, 'verrou'), 'a') as v:
        try:
            fcntl.flock(v, fcntl.LOCK_EX | fcntl.LOCK_NB)
        except OSError:
            return
    with open(os.path.join(sac, 'journal'), 'a') as j:
        subprocess.Popen([sys.executable, os.path.join(os.path.dirname(os.path.abspath(__file__)), 'direct_blender.py'), '--facteur', sac] + (['--dossier', ou['dossier']] if ou.get('dossier') else []),
                         stdin=subprocess.DEVNULL, stdout=j, stderr=j, start_new_session=True)


# ---------------------------------------------------- le facteur : un programme à part (sans Blender), un seul par sac
# Le sac : lignes (une par groupe « G… » ou par état de la fiche « F… »), poste.json (jusqu'où c'est parti ; « lot » : celui en route).
def facteur(sac, sortie):
    lignes, poste = os.path.join(sac, 'lignes'), os.path.join(sac, 'poste.json')
    verrou = open(os.path.join(sac, 'verrou'), 'w')
    while True:
        try:
            fcntl.flock(verrou, fcntl.LOCK_EX | fcntl.LOCK_NB)
        except OSError:
            return  # un autre facteur s'en occupe
        vider_sac(lignes, poste, sortie)
        fcntl.flock(verrou, fcntl.LOCK_UN)
        # une ligne arrivée juste avant de rendre la clé : on recommence
        if lire_json(poste, {}).get('refus') or os.path.getsize(lignes) <= lire_json(poste, {}).get('de', 0):
            return


PAUSE = 600


def temps_de_travail(dates):
    # le compteur (26/12) : le temps entre deux envois ; un silence de plus de 10 min est une pause, il ne compte pas
    T = sorted(datetime.datetime.fromisoformat(d.replace('Z', '+00:00')).timestamp() for d in dates if d)
    return int(sum(b - a for a, b in zip(T, T[1:]) if b - a <= PAUSE))


def vider_sac(lignes, poste, sortie):
    e = lire_json(poste, {'n': 0, 'de': 0})
    if 'sec' not in e:
        # un sac d'avant le compteur : son temps se relit dans ses propres envois
        with open(lignes, 'rb') as f:
            e['sec'] = temps_de_travail([json.loads(l[1:]).get('t') for l in f.read(e['de']).splitlines() if l[:1] == b'G'])
    e.pop('refus', None)
    fiche, vide, attente = e.get('fiche') or {}, 0, 1

    def envoyer(f, *a):
        nonlocal attente
        while True:
            try:
                f(*a)
                attente = 1
                return True
            except (urllib.error.URLError, OSError) as x:
                refus = isinstance(x, urllib.error.HTTPError) and x.code in (400, 401, 403, 404)
                if refus or attente > 300:
                    # on garde tout : le prochain lancement réessaiera
                    print('Direct : envoi arrêté (%s), les pièces restent dans le sac.' % x, flush=True)
                    e['refus'] = 1
                    ecrire_json(poste, e)
                    return False
                time.sleep(attente)
                attente *= 2

    while vide < 60:
        t0 = time.time()
        if 'lot' not in e:
            with open(lignes, 'rb') as f:
                f.seek(e['de'])
                a, g, n = e['de'], 0, 0
                for l in f:
                    if not l.endswith(b'\n') or (g and g + len(l) > LIMITE):
                        break
                    a += len(l)
                    if l[:1] == b'F':
                        fiche = json.loads(l[1:])
                    else:
                        g += len(l)
                        n += 1
            if a == e['de']:
                vide += 1
                time.sleep(0.15)
                continue
            # le lot est décidé avant de partir : s'il faut le renvoyer, ce sera exactement le même
            # le compteur avance, sauf après une question ou une fin, ou un silence trop long
            t = time.time()
            if e.get('vu') and t - e['vu'] <= PAUSE and (e.get('fiche') or {}).get('etat') in ('encours', 'pense'):
                e['sec'] += t - e['vu']
            e.update(lot=[a, n], fiche=fiche, vu=t)
            ecrire_json(poste, e)
        vide = 0
        a, n = e['lot']
        lot = None
        if n:
            with open(lignes, 'rb') as f:
                f.seek(e['de'])
                L = [l[1:].decode().rstrip() for l in f.read(a - e['de']).splitlines() if l[:1] == b'G']
            d = base64.b64encode(gzip.compress(('[' + ','.join(L) + ']').encode(), 6)).decode()
            lot = {'n': e['n'] + 1, 'd': d}
        if not envoyer(sortie.envoi, dict(fiche, sec=int(e['sec']), n=e['n'] + (1 if n else 0), heure=maintenant() if n else fiche['heure']), lot):
            return
        e['n'] += 1 if n else 0
        e['de'] = a
        del e['lot']
        ecrire_json(poste, e)
        time.sleep(max(0, 1 - (time.time() - t0)))


def confier(sac, titre, chemins):
    # les fichiers d'une tâche ne se montrent plus dans le panneau du grand travail, même la tâche finie : retouchés, c'est son panneau à elle qui se rallume
    p = os.path.join(sac, 'taches.json')
    os.makedirs(sac, exist_ok=True)
    ecrire_json(p, dict(lire_json(p, {}), **{titre: [os.path.abspath(c) for c in chemins]}))


class Chantier:
    def __init__(self, titre, qui='Claude', sac=None, dossier=None, ou=None):
        # sac : gardé à côté du .blend, le même chantier continue d'un lancement à l'autre ; sinon un sac neuf
        self.suite, self.dossier = bool(sac), dossier
        self.sac = sac or tempfile.mkdtemp(prefix='direct.')
        os.makedirs(self.sac, exist_ok=True)
        self.lignes, self.etat = os.path.join(self.sac, 'lignes'), os.path.join(self.sac, 'chantier.json')
        m = lire_json(self.etat, {})
        self.session = m.get('session') or 's' + datetime.datetime.now(datetime.timezone.utc).strftime('%Y%m%d%H%M%S')
        self.titre, self.qui = titre or m.get('titre'), qui or m.get('qui') or 'Claude'
        # d'où vient le chantier : « atelier » (il se voit aussi dans l'onglet Direct de l'Atelier) ou « centre » (le centre de contrôle seulement)
        self.ou = ou or m.get('ou') or 'centre'
        self.phrase, self.envoyes, self.ids = m.get('phrase', ''), m.get('envoyes', {}), {}
        # le modèle du jeu se montre déjà tout seul (--modele) : les pièces de Blender feraient double
        self.muet = os.path.exists(os.path.join(self.sac, 'modele.json'))

    def ligne(self, genre, data):
        ajouter_ligne(self.sac, genre, data)

    def fiche(self, etat, pense=''):
        f = {'session': self.session, 'titre': self.titre, 'qui': self.qui, 'ou': self.ou, 'etat': etat, 'pense': pense, 'heure': maintenant()}
        # l'écran travaillé, retenu avec le panneau : la prochaine conversation du même travail le remontre seule (chantier.py)
        s = lire_json(os.path.join(self.sac, 'suivi.json'), {})
        if s.get('page') and not os.path.isabs(s['page']):
            f.update(page=s['page'], avant=s.get('avant') or '', couche=int(bool(s.get('couche'))))
        # où en est le travail, de 1 à 100, seulement si Claude l'a dit (--avance) : son vaisseau se remplit au centre
        av = lire_json(os.path.join(self.sac, 'avance.json'), 0)
        if av and etat not in ('enligne', 'fini'):
            f['avance'] = av
        # une panne en cours reste dite (le triangle jaune) : seul le guetteur l'éteint (direct_guetteur.py, dire_panne)
        if etat in ('encours', 'pense') and self.panne():
            f['panne'] = 1
        self.ligne('F', f)

    def panne(self):
        try:
            with open(self.lignes, 'rb') as g:
                g.seek(max(0, os.path.getsize(self.lignes) - 3000000))
                return json.loads([l for l in g.read().splitlines() if l[:1] == b'F'][-1][1:]).get('panne')
        except (OSError, IndexError, ValueError):
            return 0

    def facteur(self):
        lancer_facteur(self.sac, {'dossier': self.dossier})

    def guetter(self, modele, cle, niveau):
        # un modèle du jeu : le guetteur (direct_guetteur.py) le montre à chaque enregistrement, jusqu'à --fin
        q = os.path.join(self.sac, 'modele.json')
        m = lire_json(q, {})
        if modele:
            m.update(fichier=os.path.abspath(modele), cle=cle)
        m['niveau'] = niveau or m.get('niveau', 1)
        m.pop('fini', None)
        m['dossier'] = self.dossier or ''
        ecrire_json(q, m)
        with open(os.path.join(self.sac, 'journal'), 'a') as j:
            subprocess.Popen([sys.executable, os.path.join(os.path.dirname(os.path.abspath(__file__)), 'direct_guetteur.py'), self.sac] + ([self.dossier] if self.dossier else []),
                             stdin=subprocess.DEVNULL, stdout=j, stderr=j, start_new_session=True)

    def sante(self, delai=2):
        # le modèle suivi se voit-il vraiment ? Un guetteur arrêté est relancé ; un modèle illisible ou un envoi bloqué se dit tout de suite à Claude
        q, t, relance = os.path.join(self.sac, 'modele.json'), time.time(), False
        if lire_json(q, {}).get('fini', not os.path.exists(q)):
            return True
        while True:
            m = lire_json(q, {})
            try:
                vie = time.time() - os.stat(os.path.join(self.sac, 'modele.vie')).st_mtime
            except OSError:
                vie = 1e9
            if vie > 75 and not relance:
                relance = True
                self.guetter(None, None, None)
            try:
                jour = m.get('fait', [0, 0, 0])[:3] == [os.stat(m['fichier']).st_mtime_ns, m['niveau'], m['cle']]
            except (OSError, KeyError):
                jour = False
            p = lire_json(os.path.join(self.sac, 'poste.json'), {})
            parti = p.get('de', 0) >= os.path.getsize(self.lignes)
            if jour and not m.get('panne') and parti:
                print('Direct : « %s » est affiché (%d pièces).' % (m['cle'], len(m.get('envoyes', {}))))
                return True
            if (jour and m.get('panne')) or p.get('refus') or time.time() - t > delai:
                break
            time.sleep(0.2)
        pb = m.get('panne') and m['panne'][1] or p.get('refus') and 'envoi refusé : %s' % str(p['refus'])[:160] or (not jour and 'le modèle n’est pas encore lu') or 'l’envoi n’est pas fini'
        print('DIRECT EN PANNE, à réparer avant de continuer (l’écran reste sur l’ancienne image) : ' + pb, file=sys.stderr)
        return False

    def suivre_fichiers(self, chemins, page, avant, couche=False):
        ecrire_json(os.path.join(self.sac, 'suivi.json'), {'chemins': [os.path.abspath(c) for c in chemins], 'page': page, 'avant': avant, 'couche': couche, 'dossier': self.dossier or ''})
        # les outils recopiés dans le sac : si on les modifie pendant le chantier, le direct ne s'arrête pas
        ici, outils = os.path.dirname(os.path.abspath(__file__)), os.path.join(self.sac, 'outils')
        os.makedirs(outils, exist_ok=True)
        for f in ('direct_blender.py', 'direct_guetteur.py', 'direct_photo.js'):
            shutil.copy(os.path.join(ici, f), os.path.join(outils, f))
        with open(os.path.join(self.sac, 'journal'), 'a') as j:
            subprocess.Popen([sys.executable, os.path.join(outils, 'direct_guetteur.py'), self.sac, self.dossier or '', 'suivre'],
                             stdin=subprocess.DEVNULL, stdout=j, stderr=j, start_new_session=True)

    def guet_fini(self):
        for q in (os.path.join(self.sac, x) for x in ('modele.json', 'suivi.json')):
            if not os.path.exists(q):
                continue
            time.sleep(1.5)  # le dernier enregistrement part encore
            ecrire_json(q, dict(lire_json(q, {}), fini=1))

    def garder(self):
        ecrire_json(self.etat, {k: getattr(self, k) for k in ('session', 'titre', 'qui', 'ou', 'phrase', 'envoyes')})

    def arrive(self, delai=20):
        # attend que tout soit parti (à la fin d'un travail seulement)
        t = time.time()
        while time.time() - t < delai:
            p = lire_json(os.path.join(self.sac, 'poste.json'), {})
            if p.get('de', 0) >= os.path.getsize(self.lignes):
                return print('Direct : tout est arrivé (%d lots).' % p['n'])
            if p.get('refus'):
                break
            time.sleep(0.2)
        print('Direct : pas encore tout parti ; rien n’est perdu, les pièces attendent dans ' + self.sac)

    def note(self, texte):
        # le journal de bord : une ou deux phrases pour Grand Dieu tout-puissant (ce que je fais, pourquoi, ce que je corrige)
        self.ligne('G', {'t': maintenant(), 'ph': self.phrase, 'no': texte.strip()[:300], 'o': []})

    def ident(self, o):
        # un nom à vie, gardé dans l'objet (session_uid change à chaque lancement) ; une copie d'objet en reçoit un autre
        k = o.get('direct_id')
        if not k or self.ids.setdefault(k, o.session_uid) != o.session_uid:
            k = uuid.uuid4().hex[:10]
            o['direct_id'] = k
            self.ids[k] = o.session_uid
        return k

    def groupe(self, ops):
        if ops:
            self.ligne('G', {'t': maintenant(), 'ph': self.phrase, 'o': ops})

    # ------------------------------------------------ la scène Blender
    def piece(self, o, dg):
        ev = o.evaluated_get(dg)
        me = ev.to_mesh()
        try:
            me.calc_loop_triangles()
            nt, nv = len(me.loop_triangles), len(me.vertices)
            if not nt:
                return None
            v = np.empty(nv * 3, np.float32)
            me.vertices.foreach_get('co', v)
            w = np.array(ev.matrix_world, np.float32)
            v = v.reshape(-1, 3) @ w[:3, :3].T + w[:3, 3]
            v = np.stack([v[:, 0], v[:, 2], -v[:, 1]], 1)  # l'axe du haut : Z dans Blender, Y dans l'Atelier
            i = np.empty(nt * 3, np.int32)
            me.loop_triangles.foreach_get('vertices', i)
            m = np.empty(nt, np.int32)
            me.loop_triangles.foreach_get('material_index', m)
            if np.linalg.det(w[:3, :3]) < 0:
                i = i.reshape(-1, 3)[:, ::-1].ravel()
            lisse = bool(len(me.polygons)) and me.polygons[0].use_smooth
            c = [couleur(s.material) for s in ev.material_slots] or [couleur(None)]
        finally:
            ev.to_mesh_clear()
        mn = v.min(0)
        t = np.maximum(v.max(0) - mn, 1e-6)
        q = np.round((v - mn) / t * 65535).astype('<u2')
        # un gros objet part en plusieurs bouts (un document Firestore est limité) : 25 000 triangles chacun
        bouts = []
        for d in range(0, nt, 25000):
            u, k = np.unique(i[d * 3:(d + 25000) * 3], return_inverse=True) if nt > 25000 else (np.arange(nv), i)
            bouts.append(self.bout(q[u], k, m[d:d + 25000], mn, t, c, lisse))
        return bouts

    def bout(self, q, i, m, mn, t, c, lisse):
        nv = len(q)
        b64 = lambda a: base64.b64encode(a.tobytes()).decode()
        p = {'b': [round(float(x), 4) for x in (*mn, *t)], 'v': b64(q), 'i': b64(i.astype('<u4' if nv > 65535 else '<u2')), 'c': c}
        if nv > 65535:
            p['g'] = 1
        if lisse:
            p['l'] = 1
        if len(c) > 1:
            p['m'] = b64(np.clip(m, 0, 255).astype(np.uint8))
        return p

    def suivre(self, sauf=None, tout=False):
        # les objets nouveaux (un groupe chacun) ; avec tout, aussi ceux qui ont changé ou disparu (un seul groupe : ils se remplacent d'un coup)
        if self.muet:
            return
        dg = bpy.context.evaluated_depsgraph_get()
        la, change = set(), []
        for o in list(bpy.context.scene.objects):
            if o.type not in ('MESH', 'CURVE', 'SURFACE', 'FONT', 'META') or o.hide_render:
                continue
            if o.session_uid == sauf:
                continue
            k = self.ident(o)
            la.add(k)
            if k in self.envoyes and not tout:
                continue
            L = self.piece(o, dg)
            if not L:
                continue
            h = hashlib.md5(json.dumps(L, sort_keys=True).encode()).hexdigest()
            vieux = self.envoyes.get(k)
            if vieux and vieux[0] == h:
                continue
            ops = [dict(p, o='+', id='%s.%d' % (k, x)) for x, p in enumerate(L)]
            ops += [{'o': '-', 'id': '%s.%d' % (k, x)} for x in range(len(L), vieux[1] if vieux else 0)]
            if tout:
                change += ops
            else:
                for op in ops:
                    self.groupe([op])
            self.envoyes[k] = [h, len(L)]
        if tout:
            for k in [k for k in self.envoyes if k not in la]:
                change += [{'o': '-', 'id': '%s.%d' % (k, x)} for x in range(self.envoyes.pop(k)[1])]
            self.groupe(change)

    def image(self, chemin):
        ext = os.path.splitext(chemin)[1].lower().lstrip('.').replace('jpg', 'jpeg')
        if ext not in ('webp', 'jpeg', 'png'):
            return print('Direct : image non lue (webp, jpg ou png) : ' + chemin)
        with open(chemin, 'rb') as f:
            b = f.read()
        if len(b) > LIMITE * 3 // 4:
            return print('Direct : image trop lourde (500 Ko au plus) : ' + chemin)
        self.groupe([{'o': 'img', 'src': 'data:image/%s;base64,%s' % (ext, base64.b64encode(b).decode())}])

    def montrer(self, chemin, question='', choix=(), conseil=0):
        # un croquis ou une vidéo en grand dans le centre de contrôle, avec la question et les choix (« A · Titre : explication »)
        ops, morceaux, ident = [], [], uuid.uuid4().hex[:8]
        if chemin:
            image, video = alleger(chemin)
            if not image:
                return False
            ops.append({'o': 'img', 'src': 'data:image/jpeg;base64,' + base64.b64encode(image).decode()})
            morceaux = [video[i:i + LIMITE * 3 // 4] for i in range(0, len(video), LIMITE * 3 // 4)]
            for i, m in enumerate(morceaux):
                self.groupe([{'o': 'vm', 'id': ident, 'i': i, 'd': base64.b64encode(m).decode()}])
        coupe = [re.split(r'\s*:\s+', c, maxsplit=1) + [''] for c in choix]
        ops.append({'o': 'dem', 'id': ident, 'n': len(morceaux), 'q': question, 'choix': [{'titre': c[0], 'texte': c[1]} for c in coupe], 'conseil': conseil})
        self.groupe(ops)
        return True

    def fin(self):
        self.suivre()
        self.suivre(tout=True)
        self.fiche('pense' if self.suite else 'fini')
        self.garder()


def alleger(chemin):
    # (l'image en JPEG, la vidéo en mp4 lu par l'iPhone ou vide) : 500 Ko au plus pour l'image, 2 Mo pour la vidéo, muette
    if not os.path.exists(chemin):
        print('Direct : fichier absent : ' + chemin)
        return None, b''
    film = os.path.splitext(chemin)[1].lower() in ('.mp4', '.mov', '.webm', '.gif')
    with tempfile.TemporaryDirectory() as d:
        def ff(sortie, *options):
            r = subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', chemin, *options, os.path.join(d, sortie)], capture_output=True, text=True)
            if r.returncode:
                raise OSError(r.stderr[-200:])
            with open(os.path.join(d, sortie), 'rb') as f:
                return f.read()

        def assez(sortie, essais, limite):
            for o in essais:
                b = ff(sortie, *o)
                if len(b) <= limite:
                    return b
            raise OSError('trop lourd même allégé')

        taille = lambda n: "scale='min(%d,iw)':'min(%d,ih)':force_original_aspect_ratio=decrease:force_divisible_by=2" % (n, n)
        try:
            image = assez('i.jpg', [('-frames:v', '1', '-vf', taille(n), '-q:v', str(q)) for n, q in ((1800, 3), (1500, 6), (1100, 10))], LIMITE * 3 // 4)
            video = assez('v.mp4', [('-an', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-vf', taille(n), '-crf', str(q)) for n, q in ((1280, 27), (1080, 31), (800, 35))], 2000000) if film else b''
            return image, video
        except OSError as x:
            # (ffmpeg absent compris)
            print('Direct : « %s » ne part pas : %s' % (chemin, x))
            return None, b''


def couleur(m):
    # la couleur de base du matériau, telle qu'on la voit (sRGB)
    c = (0.8, 0.8, 0.8)
    if m:
        c = m.diffuse_color[:3]
        n = m.node_tree and next((x for x in m.node_tree.nodes if x.type == 'BSDF_PRINCIPLED'), None)
        # un matériau dont seule la couleur d'affichage est réglée garde le gris d'origine (0,8) dans ses nœuds : on prend celle d'affichage
        if n and any(abs(x - 0.8) > 1e-3 for x in n.inputs['Base Color'].default_value[:3]):
            c = n.inputs['Base Color'].default_value[:3]
    return [round(12.92 * x if x <= 0.0031308 else 1.055 * min(1, x) ** (1 / 2.4) - 0.055, 3) for x in c]


def lancer(chemin, ch):
    # suit le script ligne à ligne : ses phrases « #: … », et la scène dès qu'un objet de plus existe
    source = open(chemin, encoding='utf-8').read()
    dire = {i: m.group(1).strip() for i, l in enumerate(source.split('\n'), 1) if (m := re.match(r'\s*#:(.*)', l))}
    vu = [len(bpy.data.objects), 0.0, 0]

    def sans_risque(f, *a):
        # une erreur du Direct n'arrête jamais la création : il se tait, le script continue
        try:
            return f(*a)
        except Exception as x:
            sys.settrace(None)
            print('Direct : arrêté (%s : %s), la création continue.' % (type(x).__name__, x))

    def ligne(cadre, quoi, _a):
        if quoi == 'line':
            sans_risque(regarder, cadre.f_lineno)
        return ligne

    def regarder(n):
        # trois fois par seconde au plus, et moins souvent si la scène est grosse : l'envoi prend au plus un cinquième du temps du travail
        if time.time() > vu[1] and len(bpy.data.objects) != vu[0]:
            t0, vu[0] = time.time(), len(bpy.data.objects)
            # le dernier créé n'est peut-être pas fini (taille, matériau) : il part quand le suivant arrive
            d = max(bpy.context.scene.objects, key=lambda o: o.session_uid, default=None)
            ch.suivre(sauf=d and d.session_uid)
            vu[1] = time.time() + max(0.3, 4 * (time.time() - t0))
        # une phrase juste avant une boucle ne compte qu'une fois, pas à chaque tour
        if n - 1 in dire and vu[2] != n:
            vu[2] = n
            ch.suivre()
            ch.suivre(tout=True)
            p = dire[n - 1]
            if p.startswith('image '):
                ch.image(p[6:].strip())
            elif p.startswith('note '):
                ch.note(p[5:])
            else:
                ch.phrase = p

    code = compile(source, chemin, 'exec')
    sys.argv = [chemin]
    sys.settrace(lambda c, q, a: ligne if c.f_code.co_filename == chemin else None)
    try:
        exec(code, {'__name__': '__main__', '__file__': chemin})
    finally:
        sys.settrace(None)
        sans_risque(ch.fin)


if __name__ == '__main__':
    a = argparse.ArgumentParser(description='Montrer un script Blender dans le Direct de l’Atelier, pièce par pièce.')
    a.add_argument('script', nargs='?')
    a.add_argument('--titre')
    a.add_argument('--qui')
    a.add_argument('--dossier', help='un essai : écrire là au lieu de la base')
    a.add_argument('--blend', help='la scène gardée d’un lancement à l’autre : le même chantier continue')
    a.add_argument('--pense', help='ce que tu cherches entre deux morceaux (l’onglet dit « Claude réfléchit… »)')
    a.add_argument('--note', help='une ou deux phrases pour le journal de bord')
    a.add_argument('--modele', help='le fichier .js du modèle du jeu, reconstruit à chaque enregistrement, sans Blender')
    a.add_argument('--cle', help='sa clé dans MODELS (cel.hall)')
    a.add_argument('--niveau', type=int, help='le niveau montré (1 à 6)')
    a.add_argument('--image', help='montrer une photo ou un croquis (500 Ko au plus)')
    a.add_argument('--suivre', nargs='+', help='sans 3D (une appli, une page) : les fichiers ou dossiers dont chaque enregistrement se voit, code et images')
    a.add_argument('--page', help='avec --suivre : la page (fichier ou adresse) photographiée au format téléphone après chaque changement')
    a.add_argument('--avant', help='avec --page : du JavaScript joué avant la photo (ouvrir le bon écran)')
    a.add_argument('--ecran', nargs='+', metavar='BOUTON', help='avec --page : les boutons à toucher pour arriver à l’écran travaillé (« "#abiblio" »), ou « premier » ; à redonner seul quand on change d’écran')
    a.add_argument('--couche', action='store_true', help='avec --page : le téléphone est couché')
    a.add_argument('--chantier', metavar='TITRE', help='tout en un : ce titre, et tout ce qui change dans le dépôt se voit')
    a.add_argument('--tache', metavar='NOM', help='avec --chantier : une tâche de ce travail, en même temps que d’autres : son panneau à elle, qui ne suit que ses fichiers (--suivre, --page ou --modele)')
    a.add_argument('--nouveau', action='store_true', help='avec --chantier : c’est vraiment un nouveau travail, il lui faut son panneau (sinon reprendre le titre d’un panneau existant)')
    a.add_argument('--ranger', metavar='TITRE', help='sortir ce chantier de l’écran du centre de contrôle, sans rien effacer')
    a.add_argument('--ou', choices=['atelier', 'centre'], help='d’où vient le chantier (sinon deviné : un modèle 3D ou un fichier de dessin/ est à l’Atelier) ; le centre de contrôle montre tout')
    a.add_argument('--attend', help='le chantier attend sa réponse : la question, en une phrase')
    a.add_argument('--montrer', metavar='FICHIER', help='un croquis ou une vidéo, en grand dans le centre de contrôle (avec --attend : sous la question)')
    a.add_argument('--choix', action='append', default=[], metavar='"A · Titre : explication"', help='avec --attend : un choix possible (à répéter)')
    a.add_argument('--conseil', type=int, default=0, help='avec --choix : le numéro du choix conseillé (1, 2…)')
    a.add_argument('--en-ligne', action='store_true', help='le chantier est fini, vérifié et publié : grande coche « Validé » au centre de contrôle')
    a.add_argument('--avance', type=int, metavar='1-100', help='où en est vraiment le travail (les étapes faites sur le total) : son vaisseau se remplit au centre ; 0 l’enlève')
    a.add_argument('--fin', action='store_true', help='le travail est terminé')
    a.add_argument('--facteur', help=argparse.SUPPRESS)
    a = a.parse_args()
    code_du_projet()
    if a.ranger:
        sys.exit(print('Direct : %d chantier(s) rangé(s).' % Firestore().ranger(a.ranger)))
    if a.chantier:
        parent = a.chantier
        if a.tache:
            a.chantier = parent + ' · ' + a.tache.strip()
        depot, b = sac_du_chantier(a.chantier)
        a.titre, a.blend = a.chantier, a.blend or b
        if not a.nouveau and not a.dossier and not os.path.exists(a.blend + '.direct/chantier.json'):
            # un même travail garde son panneau : un titre inconnu est refusé, sauf --nouveau
            try:
                T = sorted({f.get('titre', '') for f in Firestore().panneaux()})
            except (OSError, ValueError):
                T = []
            if T and not {meme(a.chantier), meme(parent)} & set(map(meme, T)):
                sys.exit('Direct : aucun panneau ne s’appelle « %s ». Un même travail garde son panneau : reprends un de ces titres (%s), ou ajoute --nouveau si c’est vraiment un nouveau travail. Rien n’est branché.' % (a.chantier, ' ; '.join('« %s »' % t for t in T)))
        # la suite d'un chantier déjà branché (une note, la fin) ne le rebranche pas
        s = lire_json(a.blend + '.direct/suivi.json', {})
        if a.tache:
            # une tâche ne montre que ce qui est à elle ; le panneau du grand travail garde le reste (direct_guetteur.py, taches.json)
            if a.page and not (a.suivre or s.get('chemins')) and not os.path.isfile(a.page):
                sys.exit('Direct : pour une tâche, dis aussi quels fichiers sont à elle : --suivre <fichiers ou dossiers>.')
            if a.page or (s.get('fini') and not (a.fin or a.en_ligne)):
                a.suivre = a.suivre or s.get('chemins') or [a.page]
            if a.suivre or a.modele:
                confier(sac_du_chantier(parent)[1] + '.direct', a.chantier, a.suivre or [a.modele])
        elif not s or a.page or a.suivre or (s.get('fini') and not (a.fin or a.en_ligne)):
            a.suivre = a.suivre or [depot]
    if a.ecran:
        # toucher chaque bouton, dès qu'il est là (4 s au plus)
        a.avant = '' if a.ecran == ['premier'] else '(async () => { for (const s of %s) { for (let i = 0; i < 40 && !document.querySelector(s); i++) await new Promise(r => setTimeout(r, 100)); const b = document.querySelector(s); if (!b) throw new Error("ECRAN " + s); b.click(); await new Promise(r => setTimeout(r, 600)); } })()' % json.dumps(a.ecran)
        s = lire_json((a.blend or '') + '.direct/suivi.json', {})
        if not a.page and s.get('page'):
            # le même chantier, un autre écran
            a.page, a.suivre, a.couche = s['page'], a.suivre or s['chemins'], a.couche or s.get('couche')
    if a.page and a.avant is None and '#' not in a.page:
        sys.exit('Direct : quel écran montrer ? Ajoute --ecran "#bouton" (ce qu’il faut toucher pour y arriver), ou --ecran premier si c’est le premier écran de la page.')
    premiere = ''
    if a.page and not a.facteur:
        # une photo d'essai, tout de suite : le mauvais écran ne part jamais
        env = dict(os.environ, NODE_PATH=subprocess.run(['npm', 'root', '-g'], capture_output=True, text=True).stdout.strip())
        env.pop('DIRECT_CODE', None)
        q = subprocess.run(['node', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'direct_photo.js'), a.page, a.avant or ''] + (['couche'] if a.couche else []), input='\n', capture_output=True, text=True, env=env)
        premiere = q.stdout.strip()
        if not premiere:
            r = re.search(r'ECRAN (.+)', q.stderr)
            sys.exit('Direct : ' + ('le bouton « %s » n’existe pas sur cette page, corrige --ecran.' % r.group(1) if r else 'la page ne s’ouvre pas : ' + q.stderr.strip()[:200]) + ' Rien n’est branché.')
    if a.facteur:
        facteur(a.facteur, Dossier(a.dossier) if a.dossier else Firestore())
        sys.exit()
    blend = a.blend and os.path.abspath(a.blend)
    sac = blend and blend + '.direct'
    if not a.titre and not (sac and os.path.exists(os.path.join(sac, 'chantier.json'))):
        sys.exit('Direct : --titre manque (le premier lancement d’un chantier).')
    if a.en_ligne and not a.dossier:
        # « Validé » au centre de contrôle : jamais pour un travail qui n'est pas publié
        g = lambda *o: subprocess.run(['git', *o], capture_output=True, text=True)
        if g('fetch', '-q', 'origin', 'main').returncode == 0 and (g('merge-base', '--is-ancestor', 'HEAD', 'FETCH_HEAD').returncode or g('status', '--porcelain', '-uno').stdout.strip()):
            sys.exit('Direct : pas validé, ce travail n’est pas encore sur main (commit, puis push). La coche « Validé » attend ; --fin si le travail s’arrête sans être publié.')
    a.fin = a.fin or a.en_ligne
    guet = bool(a.modele or a.niveau)
    if not (a.script or a.pense or a.note or a.fin or a.image or guet or a.suivre or a.attend or a.montrer):
        sys.exit('Direct : donne un script, --modele, --image, --pense, --note ou --fin.')
    if (a.pense or a.fin or guet or a.suivre or a.attend) and not blend:
        sys.exit('Direct : --modele, --suivre, --niveau, --pense et --fin vont avec --blend.')
    if bool(a.modele) != bool(a.cle):
        sys.exit('Direct : --modele et --cle vont ensemble.')
    if a.niveau and not a.modele and not os.path.exists(os.path.join(sac, 'modele.json')):
        sys.exit('Direct : --niveau va avec un modèle déjà suivi (--modele … --cle …).')
    # au premier lancement seulement (ensuite, le chantier s'en souvient)
    ou = a.ou or (lire_json(os.path.join(sac, 'chantier.json'), {}).get('ou') if sac else None)
    if not ou and (a.modele or a.script or any(re.search(r'(^|/)dessin(/|$)', c) for c in (a.suivre or []) + [a.page or ''])):
        ou = 'atelier'
    ch = Chantier(a.titre, a.qui, sac, a.dossier and os.path.abspath(a.dossier), ou)
    if a.avance is not None or a.fin:
        ecrire_json(os.path.join(ch.sac, 'avance.json'), 0 if a.fin else max(0, min(100, a.avance)))
    if guet:
        ch.fiche('encours')
        ch.garder()
        ch.guetter(a.modele, a.cle, a.niveau)
        ch.facteur()
    if a.suivre:
        ch.fiche('encours')
        ch.garder()
        if premiere and len(premiere) < LIMITE:
            # l'écran travaillé se voit dès l'ouverture, avant la première ligne de code
            ch.groupe([{'o': 'img', 'src': 'data:image/jpeg;base64,' + premiere}])
        ch.suivre_fichiers(a.suivre, a.page, a.avant, a.couche)
        if a.page:
            # la page est connue maintenant : la fiche la dit (« Ouvrir », et l'historique court du centre)
            ch.fiche('encours')
        ch.facteur()
    if a.note:
        ch.note(a.note)
    if a.image:
        ch.image(a.image)
    if (a.montrer or a.choix) and not ch.montrer(a.montrer, a.attend or '', a.choix, a.conseil):
        sys.exit(1)
    if a.script:
        ch.fiche('encours')
        ch.facteur()
        import bpy
        import numpy as np
        if blend and os.path.exists(blend):
            bpy.ops.wm.open_mainfile(filepath=blend)
        elif blend:
            bpy.ops.wm.read_factory_settings(use_empty=True)
        try:
            lancer(os.path.abspath(a.script), ch)
            if blend:
                bpy.ops.wm.save_as_mainfile(filepath=blend, compress=True)
        finally:
            ch.facteur()
    if a.fin:
        ch.guet_fini()
    if a.pense or a.fin or a.attend or ((a.note or a.image or a.montrer) and not a.script):
        ch.fiche('enligne' if a.en_ligne else 'fini' if a.fin else 'attend' if a.attend else 'pense', a.attend or a.pense or '')
        ch.garder()
        ch.facteur()
    if a.fin or not blend:
        ch.arrive()
    elif not ch.sante(45 if guet else 20):
        sys.exit(3)
