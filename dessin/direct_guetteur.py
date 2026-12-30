#!/usr/bin/env python3
# Le Direct, le guetteur (25/12) : montre dans l'onglet Direct un modèle du jeu pendant que Claude l'écrit. Lancé, une fois, par
# « direct_blender.py --blend … --modele atelier/gfx/models/cel-hall.js --cle cel.hall », il s'arrête à --fin (ou après 3 h sans changement).
# Il ne regarde que ce fichier : à chaque enregistrement, les lignes changées et les seules pièces 3D qui ont changé partent (sans Blender).
# Une ligne « //: J'agrandis les ailes pour qu'on les voie de loin. » dans le fichier part dans le journal de bord, avant la pièce.
import difflib, fcntl, hashlib, json, os, re, select, subprocess, sys, time

ICI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, ICI)
from direct_blender import ajouter_ligne, ecrire_json, lancer_facteur, lire_json, maintenant


def lignes_changees(avant, apres):
    # ce qui part (m, le plus gros morceau), ce qui arrive (x, tous les morceaux), et le nombre de lignes en tout
    A, B = ([l for l in t.split('\n') if not l.lstrip().startswith('//:')] for t in (avant, apres))
    L = [c for c in difflib.SequenceMatcher(None, A, B, autojunk=False).get_opcodes() if c[0] != 'equal']
    if not L:
        return None
    n = sum(max(b - a, d - c) for _, a, b, c, d in L)
    _, a, b, c, d = max(L, key=lambda o: o[4] - o[3] + 0.5 * (o[2] - o[1]))
    code = os.environ.get('DIRECT_CODE') or '\0'
    f = lambda T: '\n'.join(l[:160] for l in T).replace(code, '•••')
    M, X = A[a:b], B[c:d]
    if len(M) == len(X):
        # une ligne longue : on commence juste avant ce qui change
        for i, (u, v) in enumerate(zip(M, X)):
            k = max(0, len(os.path.commonprefix([u, v])) - 14)
            if k:
                M[i], X[i] = '…' + u[k:], '…' + v[k:]
    else:
        r = min((len(l) - len(l.lstrip()) for l in M + X if l.strip()), default=0)
        M, X = [l[r:] for l in M], [l[r:] for l in X]
    if len(L) > 1:
        # les autres morceaux aussi, dans l'ordre du fichier (la frappe à l'écran ne s'arrête pas après le plus gros)
        X = [l for _, _, _, i, j in L for l in B[i:j]] or X
    return {'m': f(M[:12]), 'x': f(X[:240]), 'n': n}


def version():
    # la date des outils du Direct : corrigés pendant un chantier, ils servent aussitôt
    try:
        return max(os.stat(os.path.join(ICI, x)).st_mtime_ns for x in ('direct_guetteur.py', 'direct_blender.py', 'direct_modele.js'))
    except OSError:
        return 0


def lire_modele(f, cle, niveau):
    # les pièces du modèle, ou pourquoi il ne se lit pas (jamais d'arrêt du guetteur)
    try:
        r = subprocess.run(['nice', '-n', '10', 'node', os.path.join(ICI, 'direct_modele.js'), f, cle, str(niveau)], capture_output=True, timeout=60)
        if r.returncode:
            E = r.stderr.decode(errors='replace').split('\n')
            return None, (next((l for l in E if 'Error' in l), '') or E[0] or 'arrêt')[:200]
        P = json.loads(r.stdout)
        return (P, None) if any(p['ops'] for p in P if not p.get('muet')) else (None, 'aucune pièce dans « %s »' % cle)
    except (OSError, ValueError, KeyError, subprocess.TimeoutExpired) as e:
        return None, (type(e).__name__ + ' ' + str(e))[:200]


def guetter(sac, dossier):
    etat, fin = os.path.join(sac, 'modele.json'), time.time() + 3 * 3600
    with open(os.path.join(sac, 'modele.verrou'), 'w') as v:
        try:
            fcntl.flock(v, fcntl.LOCK_EX | fcntl.LOCK_NB)
        except OSError:
            return  # il guette déjà
        texte, ne, bat, illisible = None, version(), 0, 0
        while time.time() < fin:
            if time.time() - bat > 5:
                # toutes les 5 s : il dit qu'il est là, relance l'envoi s'il reste quelque chose, et repart à neuf si ses outils ont changé
                bat = time.time()
                with open(os.path.join(sac, 'modele.vie'), 'w') as x:
                    x.write(str(bat))
                battre(sac, dossier)
                if version() != ne:
                    os.execv(sys.executable, [sys.executable, os.path.abspath(__file__), sac] + ([dossier] if dossier else []))
                if os.path.getsize(os.path.join(sac, 'lignes')) > lire_json(os.path.join(sac, 'poste.json'), {}).get('de', 0):
                    lancer_facteur(sac, {'dossier': dossier})
            m = lire_json(etat, {})
            if m.get('fini'):
                return
            f = m.get('fichier')
            try:
                vu = [os.stat(f).st_mtime_ns, m['niveau'], m['cle'], ne]
                if m.get('fait') == vu and not (m.get('panne') and time.time() - m['panne'][0] > 10):
                    time.sleep(0.15)
                    continue
                with open(f, encoding='utf-8') as x:
                    neuf = x.read()
            except (OSError, TypeError, KeyError, UnicodeDecodeError):
                time.sleep(0.3)  # le fichier est en train d'être remplacé
                continue
            if m.get('fait') != vu:
                fin = time.time() + 3 * 3600
            # les phrases nouvelles d'abord : on lit ce qu'il fait et pourquoi, puis on le voit
            dites = re.findall(r'^\s*//: *(.+)$', texte or '', re.M)
            for p in re.findall(r'^\s*//: *(.+)$', neuf, re.M):
                if p not in dites:
                    ajouter_ligne(sac, 'G', {'t': maintenant(), 'no': p.strip().replace(os.environ.get('DIRECT_CODE') or '\0', '•••')[:300], 'o': []})
            if texte is None and 'fait' not in m:
                # le chantier commence : le haut du fichier, pour que la fenêtre du code ne soit jamais vide
                c = dict(lignes_changees('', neuf) or {'x': '', 'm': ''}, m='', n=neuf.count('\n') + 1, d=1)
            else:
                c = texte is not None and lignes_changees(texte, neuf)
            if c:
                ajouter_ligne(sac, 'G', {'t': maintenant(), 'a': dict(c, s=os.path.basename(f)), 'o': []})
            texte = neuf
            lancer_facteur(sac, {'dossier': dossier})  # les phrases et les lignes partent sans attendre la 3D
            pieces, panne = lire_modele(f, m['cle'], m['niveau'])
            m = lire_json(etat, m)
            m['fait'] = vu
            if panne:
                # souvent un fichier au milieu d'une retouche : on garde la 3D d'avant et on réessaie ; direct_blender.py et chantier.py le disent à Claude
                print('Direct : modèle illisible pour l’instant (%s)' % panne, flush=True)
                m['panne'] = [time.time(), panne]
                ecrire_json(etat, m)
                # illisible au deuxième essai, dix secondes plus tard : plus une retouche en cours, le triangle jaune s'allume
                illisible = illisible or time.time()
                if time.time() - illisible > 9:
                    dire_panne(sac, dossier, True)
                continue
            m.pop('panne', None)
            illisible = 0
            dire_panne(sac, dossier, False)
            envoyes, L, la = m.setdefault('envoyes', {}), [], set()
            for p in pieces:
                k = 'm' + hashlib.md5(p['nom'].encode()).hexdigest()[:9]
                la.add(k)
                h = hashlib.md5(json.dumps(p['ops'], sort_keys=True).encode()).hexdigest()
                vieux = envoyes.get(k)
                if vieux and vieux[0] == h:
                    continue
                ops = [dict({'o': '+'}, **o, id='%s.%d' % (k, i)) for i, o in enumerate(p['ops'])]
                ops += [{'o': '-', 'id': '%s.%d' % (k, i)} for i in range(len(ops), vieux[1] if vieux else 0)]
                L.append({'t': maintenant(), 'ph': '' if p.get('muet') else ('Je reprends : ' if vieux else '') + p['nom'], 'o': ops})
                envoyes[k] = [h, len(p['ops'])]
            ote = [{'o': '-', 'id': '%s.%d' % (k, i)} for k in list(envoyes) if k not in la for i in range(envoyes.pop(k)[1])]
            if ote:
                L.append({'t': maintenant(), 'ph': 'J’enlève ce qui ne sert plus', 'o': ote})
            for g in L:
                ajouter_ligne(sac, 'G', g)
            ecrire_json(etat, m)
            lancer_facteur(sac, {'dossier': dossier})


TEXTE, IMAGE = ('.js', '.mjs', '.css', '.html', '.py', '.glsl', '.md'), ('.jpg', '.jpeg', '.png', '.webp')


def fichiers(chemins):
    # les fichiers écrits à la main et les images (pas ce qui est fabriqué ou installé, ni un très gros fichier), avec leur date
    V = {}
    for c in chemins:
        if os.path.isdir(os.path.join(c, '.git')) or os.path.isfile(os.path.join(c, '.git')):
            # tout un dépôt (--chantier) : seulement ce qui y a changé, sans les pages fabriquées (celles qui ont un dossier src/ à côté)
            q = subprocess.run(['git', '--no-optional-locks', '-C', c, 'status', '--porcelain', '-uall', '-z'], capture_output=True, text=True).stdout
            L = [os.path.join(c, x[3:]) for x in q.split('\0') if len(x) > 3 and x[2] == ' ' and x[:2].strip() != 'D']
            L = [f for f in L if not (f.endswith('.html') and os.path.isdir(os.path.join(os.path.dirname(f), 'src'))) and '/dessin/direct/' not in f]
        else:
            L = [c] if os.path.isfile(c) else [os.path.join(d, f) for d, S, F in os.walk(c) if not S.sort() and not S.__setitem__(slice(None), [x for x in S if x[0] != '.' and x != 'node_modules']) for f in F]
        for f in L:
            try:
                q = os.stat(f)
            except OSError:
                continue
            if f.lower().endswith(TEXTE) and q.st_size < 400000 or f.lower().endswith(IMAGE) and q.st_size < 520000:
                V[f] = q.st_mtime_ns
    return V


def confiee(sac):
    # vrai pour un fichier confié à une tâche (--tache) : c'est le panneau de la tâche qui le montre, pas celui du grand travail
    C = [c for L in lire_json(os.path.join(sac, 'taches.json'), {}).values() for c in L]
    return lambda f: any(f == c or f.startswith(c.rstrip('/') + '/') for c in C)


def dire_panne(sac, dossier, oui):
    # le petit triangle jaune « Réparation en cours » sur ce direct (28/12) : il s'allume et s'éteint tout seul, sans rien d'autre à dire
    f = derniere_fiche(sac)
    if f and bool(f.get('panne')) != bool(oui):
        ajouter_ligne(sac, 'F', dict(f, panne=int(bool(oui)), heure=maintenant()))
        lancer_facteur(sac, {'dossier': dossier})


def claude_travaille():
    # chaque commande qu'il lance touche le dossier « tasks » de sa conversation, ou son journal (leur date seulement, jamais ce qu'ils contiennent).
    # Rien depuis dix minutes, ou introuvable : non
    import glob
    racine = os.environ.get('CLAUDE_CONFIG_DIR') or os.path.expanduser('~/.claude')
    try:
        F = glob.glob(os.path.join(racine, 'projects', '*', '*.jsonl')) + glob.glob('/tmp/claude-*/*/*/tasks')
        return time.time() - max(os.stat(f).st_mtime for f in F) < 600
    except (OSError, ValueError):
        return False


def battre(sac, dossier):
    # une longue étape sans fichier ni phrase (28/12, « il est pas en pause, on travaille dessus ») : le panneau reste en direct tant que Claude travaille
    f = derniere_fiche(sac)
    if not f or f.get('etat') not in ('encours', 'pense'):
        return
    try:
        muet = time.time() - os.stat(os.path.join(sac, 'lignes')).st_mtime
    except OSError:
        return
    # toutes les minutes (30/12) : `bat` dit au centre que ce signe de vie existe ; s'il cesse plus de trois minutes, le panneau l'avoue (« Signal coupé »)
    if (muet > 60 or not f.get('bat')) and claude_travaille():
        f.pop('lus', None)
        ajouter_ligne(sac, 'F', dict(f, bat=1, heure=maintenant()))
        lancer_facteur(sac, {'dossier': dossier})


def reste_a_partir(sac):
    # des pièces attendent dans le sac (un envoi refusé, une coupure) : le facteur est à relancer
    try:
        return lire_json(os.path.join(sac, 'poste.json'), {}).get('de', 0) < os.path.getsize(os.path.join(sac, 'lignes'))
    except OSError:
        return False


def tenir(travail, sac, dossier):
    # le guetteur ne meurt pas d'une erreur (28/12, « que ça n'arrive jamais ») : triangle, et il reprend, de moins en moins vite s'il retombe
    attente, t = 2, time.time()
    while True:
        try:
            return travail(sac, dossier)
        except Exception as x:
            print('Direct : le guetteur repart (%s)' % repr(x)[:200], flush=True)
            dire_panne(sac, dossier, True)
            attente = min(60, attente * 2) if time.time() - t < 120 else 2
            time.sleep(attente)
            t = time.time()


def derniere_fiche(sac):
    try:
        with open(os.path.join(sac, 'lignes'), 'rb') as f:
            f.seek(max(0, os.path.getsize(os.path.join(sac, 'lignes')) - 3000000))
            return json.loads([l for l in f.read().splitlines() if l[:1] == b'F'][-1][1:])
    except (OSError, IndexError, ValueError):
        return None


def dossier_de(f, chemins):
    # le dossier d'un fichier, vu du dépôt suivi : le centre de contrôle range les fichiers par dossier
    for c in chemins:
        if os.path.isdir(c) and not os.path.relpath(f, c).startswith('..'):
            return os.path.dirname(os.path.relpath(f, c)) or '.'
    return '.'


class Lectures:
    # où Claude va chercher (27/12) : les fichiers du dépôt qui s'ouvrent pendant qu'il travaille, par leur nom seulement (inotify). Rien n'est deviné :
    # ce qu'il lit sur internet ou hors du dépôt ne se voit pas ici
    SAUF = ('direct_blender.py', 'direct_guetteur.py', 'direct_photo.js', 'direct.py', 'chantier.py')

    def __init__(self, chemins):
        import ctypes
        self.fd, self.w, self.vus, self.envoi, self.L = -1, {}, {}, 0, []
        self.F, self.tF, self.rafale = {}, 0, 0
        racines = [c for c in chemins if os.path.isdir(c)]
        try:
            c = ctypes.CDLL(None)
            self.fd = c.inotify_init1(os.O_NONBLOCK | os.O_CLOEXEC)
            for racine in racines if self.fd >= 0 else []:
                for d, S, _ in os.walk(racine):
                    S[:] = [x for x in S if x[0] != '.' and x not in ('node_modules', '__pycache__', 'direct')]
                    self.w[c.inotify_add_watch(self.fd, os.fsencode(d), 0x10)] = (d, racine)  # fermé après une simple lecture
        except (OSError, AttributeError):
            self.fd = -1

    def nouvelles(self):
        import struct
        F = {}
        while self.fd >= 0:
            try:
                b = os.read(self.fd, 65536)
            except OSError:
                break
            i = 0
            while i < len(b):
                w, m, _, n = struct.unpack_from('iIII', b, i)
                nom = b[i + 16:i + 16 + n].rstrip(b'\0').decode('utf-8', 'replace')
                i += 16 + n
                d, racine = self.w.get(w, ('', ''))
                f = os.path.join(d, nom)
                if not d or not nom.lower().endswith(TEXTE) or nom in self.SAUF or (nom.endswith('.html') and os.path.isdir(os.path.join(d, 'src'))):
                    continue
                try:
                    # ce qu'il vient d'écrire part déjà comme une écriture
                    if time.time() - os.path.getmtime(f) < 6:
                        continue
                except OSError:
                    continue
                F[f] = os.path.relpath(d, racine)
        # un outil qui balaie le dépôt (contrôle, fabrication, git) n'est pas une lecture de Claude (28/12) : plus de huit fichiers à la suite, rien ne se montre
        t = time.time()
        if F:
            self.rafale = (self.rafale if t - self.tF < 2.5 else 0) + len(F)
            self.tF = t
            self.F.update(F)
        if self.rafale > 8:
            self.F = {}
        if t - self.tF < 2.5:
            return
        L, self.F = self.F, {}
        for f in L:
            x = os.path.basename(f)
            if t - self.vus.get(x, 0) > 12:
                self.vus[x] = t
                self.L.append([maintenant(), x, L[f]])
        self.L = self.L[-14:]

    def partir(self, sac):
        # dans la fiche, pas dans les lots : l'historique garde le code et les images, et la base n'est écrite que toutes les 4 s au plus
        if not self.L or time.time() - self.envoi < 4 or (self.envoi and self.L[-1][0] == self.dernier):
            return False
        fiche = derniere_fiche(sac)
        if not fiche:
            return False
        self.envoi, self.dernier = time.time(), self.L[-1][0]
        if fiche.get('etat') not in ('encours', 'pense'):
            return False
        ajouter_ligne(sac, 'F', dict(fiche, heure=maintenant(), lus=json.dumps(self.L, ensure_ascii=False)))
        return True


class Photographe:
    # la page telle qu'on la verrait au téléphone, à chaque changement : on regarde ce que le code fait, pas seulement ses lignes
    def __init__(self, page, avant, couche=False):
        self.couche = couche
        self.voulu, self.vue, self.p, self.page, self.avant = 0, '', None, page, avant

    def prendre(self, film=False):
        try:
            if not self.p or self.p.poll() is not None:
                env = dict(os.environ)
                env['NODE_PATH'] = subprocess.run(['npm', 'root', '-g'], capture_output=True, text=True).stdout.strip()
                env.pop('DIRECT_CODE', None)
                self.p = subprocess.Popen(['nice', '-n', '10', 'node', os.path.join(ICI, 'direct_photo.js'), self.page] + [self.avant or ''] + (['couche'] if self.couche else []), stdin=subprocess.PIPE, stdout=subprocess.PIPE, text=True, env=env)
            self.p.stdin.write('film\n' if film else '\n')
            self.p.stdin.flush()
            # une page qui ne répond plus n'arrête pas le direct : ce navigateur se ferme, un neuf prendra la photo suivante
            if not select.select([self.p.stdout], [], [], 45)[0]:
                self.p.kill()
                self.p = None
                return None
            b = self.p.stdout.readline().strip()
        except OSError:
            return None
        if film:
            # la page qui bouge, trois secondes ; rien si elle ne bouge pas
            pas, *L = b.split(' ')
            if len(L) < 4:
                return None
            L = ['data:image/jpeg;base64,' + x for x in L]
            return {'t': maintenant(), 'o': [{'o': 'img', 'src': L[0], 'film': L, 'pas': int(pas)}]}
        if not b or b == self.vue or len(b) > 690000:
            return None
        self.vue = b
        return {'t': maintenant(), 'o': [{'o': 'img', 'src': 'data:image/jpeg;base64,' + b}]}

    def fermer(self):
        if self.p:
            self.p.stdin.close()


def au_depart(f):
    # le texte d'un fichier avant ce chantier : celui du dernier commit, ou rien s'il est nouveau
    q = subprocess.run(['git', '-C', os.path.dirname(f), 'show', 'HEAD:./' + os.path.basename(f)], capture_output=True)
    return q.stdout.decode('utf-8', 'replace') if q.returncode == 0 else ''


def suivre(sac, dossier):
    # une appli, une page, un script (26/12) : tout ce qui s'enregistre sous ces chemins part, le code puis l'image, sans y penser
    import base64
    etat, fin = os.path.join(sac, 'suivi.json'), time.time() + 3 * 3600
    with open(os.path.join(sac, 'suivi.verrou'), 'w') as v:
        # celui d'avant s'efface en trois secondes, mais il peut être en train de filmer la page. Partir trop tôt laissait le travail sans personne pour le
        # signaler (30/12 : 7 min de silence en plein travail) : on attend donc deux minutes, bien plus qu'un film
        for i in range(170):
            try:
                fcntl.flock(v, fcntl.LOCK_EX | fcntl.LOCK_NB)
                break
            except OSError:
                time.sleep(0.7)
        else:
            return
        lire = lambda f: open(f, encoding='utf-8', errors='replace').read()
        T, vus, C = {}, None, None
        m = lire_json(etat, {})
        vue = lambda m: [m.get('page'), m.get('avant'), m.get('couche')]
        V = vue(m)
        photo = Photographe(*V) if V[0] else None
        voulu = time.time() if photo else 0
        # la page elle-même, même fabriquée ou très grosse : refaite, elle se rephotographie
        page = re.sub(r'[?#].*$', '', m.get('page') or '')
        datee = lambda: os.path.getmtime(page) if page and os.path.isfile(page) else 0
        faite = datee()
        lectures, ou, veille, ne, relance, repris = None, None, False, os.stat(__file__).st_mtime_ns, time.time(), 0
        while time.time() < fin:
            if time.time() - relance > 20:
                # toutes les 20 secondes, le lien avec la base se vérifie : ce qui attend encore part
                relance = time.time()
                if not lire_json(etat, {}).get('fini'):
                    battre(sac, dossier)
                    # tant que Claude travaille, il reste, même des heures sans un fichier
                    if claude_travaille():
                        fin = time.time() + 3 * 3600
                if reste_a_partir(sac):
                    lancer_facteur(sac, {'dossier': dossier})
                elif not repris:
                    repris = 1
                    if not os.path.exists(os.path.join(sac, 'modele.json')):
                        dire_panne(sac, dossier, False)
            m = lire_json(etat, {})
            if m.get('fini'):
                if photo:
                    g = voulu and photo.prendre()
                    if g:
                        ajouter_ligne(sac, 'G', g)
                        lancer_facteur(sac, {'dossier': dossier})
                    photo.fermer()
                    photo = None
                # fini, mais il veille (28/12, « je vois le direct terminé ») : si le travail reprend sans le dire, le panneau se rallume seul
                la = fichiers(m['chemins'])
                ailleurs = confiee(sac)
                neufs = [f for f in la if (vus or {}).get(f) != la[f] and f.lower().endswith(TEXTE) and not ailleurs(f)]
                if not veille or vus is None:
                    veille, vus, V, voulu = True, dict(vus or {}, **la), [None] * 3, 0
                    fin = time.time() + 3 * 3600
                elif neufs:
                    f = derniere_fiche(sac)
                    if f:
                        f.pop('lus', None)
                        ecrire_json(etat, {k: x for k, x in lire_json(etat, {}).items() if k != 'fini'})
                        ajouter_ligne(sac, 'F', dict(f, etat='encours', pense='J’ai repris le travail.', heure=maintenant()))
                        lancer_facteur(sac, {'dossier': dossier})
                        veille = False
                        continue
                time.sleep(1.5)
                continue
            if veille or os.stat(__file__).st_mtime_ns != ne:
                # rallumé, ou rebranché par une commande (l'outil vient d'être recopié) : un guetteur neuf prend la suite
                return
            if m.get('page') and vue(m) != V:
                # un autre écran à montrer : une photo tout de suite
                if photo:
                    photo.fermer()
                V = vue(m)
                photo, voulu, page = Photographe(*V), time.time(), re.sub(r'[?#].*$', '', m['page'])
                faite = datee()
            if ou != m['chemins']:
                ou, lectures = m['chemins'], Lectures(m['chemins'])
            lectures.nouvelles()
            if lectures.partir(sac):
                lancer_facteur(sac, {'dossier': dossier})
            la = fichiers(m['chemins'])
            if C != m['chemins']:
                # ce qui est déjà là ne part pas : seulement ce qui change ensuite
                C, vus = m['chemins'], dict(la, **(vus or {}))
                T.update({f: lire(f) for f in la if f not in T and f.lower().endswith(TEXTE)})
                # ce que le guetteur vient de relire lui-même n'est pas une lecture de Claude
                lectures.nouvelles()
                lectures.L, lectures.vus = [], {}
            G, ailleurs = [], confiee(sac)
            for f in sorted(la, key=lambda f: (f.lower().endswith(IMAGE), la[f])):
                if vus.get(f) == la[f]:
                    continue
                vus[f] = la[f]
                if ailleurs(f):
                    if f.lower().endswith(TEXTE):
                        T[f] = lire(f)
                    continue
                if f.lower().endswith(IMAGE):
                    with open(f, 'rb') as x:
                        G.append({'t': maintenant(), 'o': [{'o': 'img', 'src': 'data:image/%s;base64,%s' % (f.lower().rsplit('.', 1)[1].replace('jpg', 'jpeg'), base64.b64encode(x.read()).decode())}]})
                    continue
                neuf = lire(f)
                c = lignes_changees(T[f] if f in T else au_depart(f), neuf)
                T[f] = neuf
                if c:
                    G.append({'t': maintenant(), 'a': dict(c, s=os.path.basename(f), d=dossier_de(f, m['chemins'])), 'o': []})
            if G:
                fin = time.time() + 3 * 3600
                for g in G:
                    ajouter_ligne(sac, 'G', g)
                lancer_facteur(sac, {'dossier': dossier})
                voulu = time.time() if photo else 0
            elif photo and datee() != faite:
                faite, voulu = datee(), time.time()
            elif voulu and time.time() - voulu > 0.5:
                # plus rien ne s'écrit depuis une demi-seconde : la photo du résultat
                voulu = 0
                for film in (False, True):
                    g = photo.prendre(film)
                    if g:
                        ajouter_ligne(sac, 'G', g)
                        lancer_facteur(sac, {'dossier': dossier})
            time.sleep(0.5)


def reveiller():
    # la machine a redémarré, ou la conversation a fait une pause : chaque guetteur arrêté en plein travail repart, sur les mêmes fichiers (30/12, « fais en sorte
    # que ça n'arrive plus »). Lancé par .claude/hooks/direct-veille.sh, à chaque message et à chaque outil de Claude ; rien n'est relancé deux fois (verrou)
    import glob
    for sac in glob.glob('/tmp/direct-*.direct'):
        for quoi, plus in (('suivi', ['suivre']), ('modele', [])):
            m = lire_json(os.path.join(sac, quoi + '.json'), {})
            if not m or m.get('fini') or 'dossier' not in m:
                continue
            try:
                with open(os.path.join(sac, quoi + '.verrou'), 'a') as v:
                    fcntl.flock(v, fcntl.LOCK_EX | fcntl.LOCK_NB)
            except OSError:
                continue
            copie = os.path.join(sac, 'outils', 'direct_guetteur.py')
            with open(os.path.join(sac, 'journal'), 'a') as j:
                subprocess.Popen([sys.executable, copie if plus and os.path.exists(copie) else os.path.abspath(__file__), sac, m['dossier'] or '', *plus],
                                 stdin=subprocess.DEVNULL, stdout=j, stderr=j, start_new_session=True)


if __name__ == '__main__':
    if sys.argv[1:] == ['--reveiller']:
        sys.exit(reveiller())
    if len(sys.argv) > 3:
        tenir(suivre, sys.argv[1], sys.argv[2] or None)
        sys.exit()
    tenir(guetter, sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else None)
