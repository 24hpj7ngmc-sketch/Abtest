#!/usr/bin/env python3
# Le Direct, le chantier (25/12) : montre dans l'onglet Direct de l'Atelier un script Blender qui travaille, pièce par pièce (12-direct2-chantier.js).
#   <python avec bpy> dessin/direct_blender.py mon_script.py --titre "L'île des dragons" [--qui "master prod"] [--dossier /tmp/essai]
# Un vrai travail avance par morceaux : ajoute --blend /tmp/hall.blend, et chaque lancement continue la même scène et le même chantier
# (les murs, puis le toit, puis une correction : seul ce qui change part). Entre deux, l'onglet dit « Claude réfléchit… » ;
#   direct_blender.py --blend /tmp/hall.blend --pense "Je cherche la forme du toit"     (ce que tu fais, avant d'écrire la suite)
#   direct_blender.py --blend /tmp/hall.blend --fin                                      (le travail est terminé)
# Avec --blend, un morceau ne vide pas la scène (pas de read_factory_settings) ; s'il plante, la scène d'avant est gardée.
# Le script Blender n'a rien à changer : chaque objet qu'il crée part dès que le suivant commence. Il peut en plus dire où il en est, une
# ligne de commentaire « #: Je pose le toit », et montrer une image, « #:image /tmp/croquis.webp ».
# Où vont les pièces : la base Firestore (celle du projet Firebase du jeu, à part de ses données ; DIRECT_CODE, le code secret, dans
# l'environnement, jamais dans le dépôt : il est public), ou --dossier pour un essai. L'envoi se fait à part : il ne ralentit pas le travail.
import argparse, base64, datetime, gzip, hashlib, json, os, queue, re, sys, threading, time, urllib.error, urllib.request, uuid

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

    def fiche(self, data):
        self.ecrire('fiche', data)

    def lot(self, session, n, data):
        self.ecrire('%s/%d' % (session, n), data)


class Firestore:
    def __init__(self):
        e = os.environ
        if not e.get('DIRECT_CODE'):
            sys.exit('Direct : il manque DIRECT_CODE (ou utilise --dossier pour un essai).')
        self.base = e.get('DIRECT_HOTE', 'https://firestore.googleapis.com') + '/v1/projects/%s/databases/(default)/documents/direct/%s' % (e.get('DIRECT_PROJET', 'abtest-jeu'), e['DIRECT_CODE'])

    def ecrire(self, url, data):
        champs = {k: {'integerValue': str(v)} if isinstance(v, int) else {'stringValue': v} for k, v in data.items()}
        r = urllib.request.Request(url, json.dumps({'fields': champs}).encode(), {'Content-Type': 'application/json'}, method='PATCH')
        urllib.request.urlopen(r, timeout=60).read()

    def fiche(self, data):
        self.ecrire(self.base, data)

    def lot(self, session, n, data):
        self.ecrire('%s/%s/%d' % (self.base, session, n), data)


class Chantier:
    def __init__(self, sortie, titre, qui='Claude', memoire=None):
        self.sortie, self.titre, self.qui = sortie, titre, qui
        self.session = 's' + datetime.datetime.now(datetime.timezone.utc).strftime('%Y%m%d%H%M%S')
        self.n, self.phrase, self.envoyes, self.perdu = 0, '', {}, 0
        # memoire : le fichier qui garde le chantier d'un lancement à l'autre (à côté du .blend)
        self.memoire, self.ids, self.pense = memoire, {}, ''
        if memoire and os.path.exists(memoire):
            m = json.load(open(memoire, encoding='utf-8'))
            self.session, self.n, self.envoyes, self.titre, self.qui, self.phrase = (m[k] for k in ('session', 'n', 'envoyes', 'titre', 'qui', 'phrase'))
        self.file = queue.Queue()

    def demarrer(self):
        self.fil = threading.Thread(target=self._envoyer, daemon=True)
        self.fil.start()

    # ------------------------------------------------ l'envoi, à part : une fois par seconde au plus, tout ce qui attend
    def _fiche(self, etat):
        self.sortie.fiche({'session': self.session, 'titre': self.titre, 'qui': self.qui, 'etat': etat, 'n': self.n, 'pense': self.pense, 'heure': maintenant()})

    def _sur(self, f, *a):
        for essai in range(6):
            try:
                return f(*a) or True
            except (urllib.error.URLError, OSError) as e:
                if isinstance(e, urllib.error.HTTPError) and e.code in (400, 401, 403, 404):
                    print('Direct : refusé (HTTP %d) : %s' % (e.code, e.read()[:200]))
                    return False
                time.sleep(2 ** essai)
        return False

    def _envoyer(self):
        self._sur(self._fiche, 'encours')
        fini = False
        while not fini:
            g = self.file.get()
            L, poids = [], 0
            while g is not None:
                L.append(g)
                poids += len(g)
                if poids > LIMITE:
                    break
                try:
                    g = self.file.get_nowait()
                except queue.Empty:
                    break
            fini = g is None
            if L:
                d = base64.b64encode(gzip.compress(('[' + ','.join(L) + ']').encode(), 6)).decode()
                # un lot refusé ne laisse pas de trou : son numéro resservira
                if self._sur(self.sortie.lot, self.session, self.n + 1, {'n': self.n + 1, 'd': d}):
                    self.n += 1
                    self._sur(self._fiche, 'encours')
                else:
                    self.perdu += len(L)
            if not fini:
                time.sleep(1)
        self._sur(self._fiche, 'pense' if self.memoire else 'fini')
        self.garder()

    def garder(self):
        if self.memoire:
            with open(self.memoire + '.tmp', 'w', encoding='utf-8') as f:
                json.dump({k: getattr(self, k) for k in ('session', 'n', 'envoyes', 'titre', 'qui', 'phrase')}, f)
            os.replace(self.memoire + '.tmp', self.memoire)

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
            self.file.put(json.dumps({'t': maintenant(), 'ph': self.phrase, 'o': ops}, ensure_ascii=False, separators=(',', ':')))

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
            p = self.piece(o, dg)
            if not p:
                continue
            h = hashlib.md5(json.dumps(p, sort_keys=True).encode()).hexdigest()
            if self.envoyes.get(k) == h:
                continue
            if len(p['v']) + len(p['i']) > 2 * LIMITE:
                print('Direct : « %s » est trop lourd pour le Direct, il n’est pas montré.' % o.name)
                self.envoyes[k] = h
                continue
            op = dict(p, o='+', id=k)
            if tout:
                change.append(op)
            else:
                self.groupe([op])
            self.envoyes[k] = h
        if tout:
            for k in [k for k in self.envoyes if k not in la]:
                del self.envoyes[k]
                change.append({'o': '-', 'id': k})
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

    def fin(self):
        self.suivre()
        self.suivre(tout=True)
        self.file.put(None)
        self.fil.join(300)
        print('Direct : %d lots envoyés, %d étapes perdues.' % (self.n, self.perdu))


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

    def ligne(cadre, quoi, _a):
        if quoi != 'line':
            return ligne
        n = cadre.f_lineno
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
            else:
                ch.phrase = p
        return ligne

    code = compile(source, chemin, 'exec')
    sys.argv = [chemin]
    sys.settrace(lambda c, q, a: ligne if c.f_code.co_filename == chemin else None)
    try:
        exec(code, {'__name__': '__main__', '__file__': chemin})
    finally:
        sys.settrace(None)
        ch.fin()


if __name__ == '__main__':
    a = argparse.ArgumentParser(description='Montrer un script Blender dans le Direct de l’Atelier, pièce par pièce.')
    a.add_argument('script', nargs='?')
    a.add_argument('--titre')
    a.add_argument('--qui', default='Claude')
    a.add_argument('--dossier')
    a.add_argument('--blend', help='la scène gardée d’un lancement à l’autre : le même chantier continue')
    a.add_argument('--pense', help='ce que tu fais entre deux morceaux')
    a.add_argument('--fin', action='store_true', help='le travail est terminé')
    a = a.parse_args()
    blend = a.blend and os.path.abspath(a.blend)
    memoire = blend and blend + '.direct.json'
    connu = memoire and os.path.exists(memoire)
    if not a.titre and not connu:
        sys.exit('Direct : --titre manque (le premier lancement d’un chantier).')
    if not a.script and not (a.pense or a.fin):
        sys.exit('Direct : donne un script, --pense ou --fin.')
    if (a.pense or a.fin) and not blend:
        sys.exit('Direct : --pense et --fin vont avec --blend.')
    ch = Chantier(Dossier(a.dossier) if a.dossier else Firestore(), a.titre, a.qui, memoire)
    if a.script:
        import bpy
        import numpy as np
        if blend and os.path.exists(blend):
            bpy.ops.wm.open_mainfile(filepath=blend)
        elif blend:
            bpy.ops.wm.read_factory_settings(use_empty=True)
        ch.demarrer()
        lancer(os.path.abspath(a.script), ch)
        if blend:
            bpy.ops.wm.save_as_mainfile(filepath=blend, compress=True)
    if a.pense or a.fin:
        ch.pense = a.pense or ''
        if not ch._sur(ch._fiche, 'fini' if a.fin else 'pense'):
            sys.exit(1)
        ch.garder()
