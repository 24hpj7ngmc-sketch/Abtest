#!/usr/bin/env python3
# Le Direct, le guetteur (25/12) : montre dans l'onglet Direct un modèle du jeu pendant que Claude l'écrit. Lancé, une fois, par
# « direct_blender.py --blend … --modele atelier/gfx/models/cel-hall.js --cle cel.hall », il s'arrête à --fin (ou après 3 h sans changement).
# Il ne regarde que ce fichier : à chaque enregistrement, les lignes changées et les seules pièces 3D qui ont changé partent (sans Blender).
# Une ligne « //: J'agrandis les ailes pour qu'on les voie de loin. » dans le fichier part dans le journal de bord, avant la pièce.
import difflib, fcntl, hashlib, json, os, re, subprocess, sys, time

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


def guetter(sac, dossier):
    etat, fin = os.path.join(sac, 'modele.json'), time.time() + 3 * 3600
    with open(os.path.join(sac, 'modele.verrou'), 'w') as v:
        try:
            fcntl.flock(v, fcntl.LOCK_EX | fcntl.LOCK_NB)
        except OSError:
            return  # il guette déjà
        texte = None
        while time.time() < fin:
            m = lire_json(etat, {})
            if m.get('fini'):
                return
            f = m['fichier']
            try:
                vu = [os.stat(f).st_mtime_ns, m['niveau']]
            except OSError:
                vu = m.get('fait')
            if m.get('fait') == vu:
                time.sleep(0.15)
                continue
            fin = time.time() + 3 * 3600
            with open(f, encoding='utf-8') as x:
                neuf = x.read()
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
            r = subprocess.run(['nice', '-n', '10', 'node', os.path.join(ICI, 'direct_modele.js'), f, m['cle'], str(m['niveau'])], capture_output=True, timeout=60)
            m = lire_json(etat, m)
            m['fait'] = vu
            if r.returncode:
                # le fichier est au milieu d'une retouche : on garde la 3D d'avant
                print('Direct : modèle illisible pour l’instant (%s)' % r.stderr.decode() and next((l for l in r.stderr.decode().split('\n') if 'Error' in l), '')[:200], flush=True)
                ecrire_json(etat, m)
                lancer_facteur(sac, {'dossier': dossier})
                continue
            envoyes, L, la = m.setdefault('envoyes', {}), [], set()
            for p in json.loads(r.stdout):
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
            q = subprocess.run(['git', '-C', c, 'status', '--porcelain', '-uall', '-z'], capture_output=True, text=True).stdout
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
        try:
            fcntl.flock(v, fcntl.LOCK_EX | fcntl.LOCK_NB)
        except OSError:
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
        while time.time() < fin:
            m = lire_json(etat, {})
            if m.get('fini'):
                if photo:
                    g = voulu and photo.prendre()
                    if g:
                        ajouter_ligne(sac, 'G', g)
                        lancer_facteur(sac, {'dossier': dossier})
                    photo.fermer()
                return
            if m.get('page') and vue(m) != V:
                # un autre écran à montrer : une photo tout de suite
                if photo:
                    photo.fermer()
                V = vue(m)
                photo, voulu, page = Photographe(*V), time.time(), re.sub(r'[?#].*$', '', m['page'])
                faite = datee()
            la = fichiers(m['chemins'])
            if C != m['chemins']:
                # ce qui est déjà là ne part pas : seulement ce qui change ensuite
                C, vus = m['chemins'], dict(la, **(vus or {}))
                T.update({f: lire(f) for f in la if f not in T and f.lower().endswith(TEXTE)})
            G = []
            for f in sorted(la, key=lambda f: (f.lower().endswith(IMAGE), la[f])):
                if vus.get(f) == la[f]:
                    continue
                vus[f] = la[f]
                if f.lower().endswith(IMAGE):
                    with open(f, 'rb') as x:
                        G.append({'t': maintenant(), 'o': [{'o': 'img', 'src': 'data:image/%s;base64,%s' % (f.lower().rsplit('.', 1)[1].replace('jpg', 'jpeg'), base64.b64encode(x.read()).decode())}]})
                    continue
                neuf = lire(f)
                c = lignes_changees(T[f] if f in T else au_depart(f), neuf)
                T[f] = neuf
                if c:
                    G.append({'t': maintenant(), 'a': dict(c, s=os.path.basename(f)), 'o': []})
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


if __name__ == '__main__':
    if len(sys.argv) > 3:
        suivre(sys.argv[1], sys.argv[2] or None)
        sys.exit()
    guetter(sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else None)
