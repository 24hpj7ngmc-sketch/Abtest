#!/usr/bin/env python3
# Fabrique la visionneuse 3D du dessinateur : dessin/index.html (Île céleste, le lobby), dessin/toit.html (Dernier Toit), dessin/ile.html (L'Île des Cinq).
# Chaque page est autonome (un seul fichier) : moteur d'aperçu three-lite + kit K + les modèles du jeu + le code de la visionneuse (dessin/src/).
# Sources de la visionneuse : src/page.html (squelette), src/style.css, src/js/*.js (dans l'ordre des numéros), src/catalogue.py (la liste des modèles).
# Les retouches envoyées par le dessinateur (dessin/retouches/*.json) sont injectées dans les trois pages (voir retouches()).
# Pour « Comparer » (src/js/12-comparer.js), chaque page reçoit l'historique de ses propositions (versions(), tiré de git) et la liste des dessins
# de dessin/images/ ; pour « Reprendre » de l'accueil, les dates de leurs changements (dates(), tirées de git) ; pour les scènes (src/js/12-scenes.js), les scènes partagées de dessin/scenes/*.json ; pour la liste et l'accueil,
# les vignettes prêtes d'avance de dessin/vignettes/ (faites par dessin/vignettes.js, voir vignettes()) ; pour « Dernières avancées » de
# l'accueil (étape 7), l'image de la première version de chaque modèle de dessin/modeles/ (vignettes.js --versions, voir premieres()).
# Elle fabrique aussi dessin/planche.html, Planche (l'appli de dessin 2D) : src/planche/page.html, style.css, js/*.js (voir planche()).
# Depuis l'étape 9 de l'Atelier pro (04/12), planche.html reçoit aussi les icônes de l'Atelier (src/js/12-icones.js) et ses règles de style
# pour l'en-tête, la page 3D et les feuilles (styles_atelier()) : la page 2D de Planche est faite des mêmes morceaux que la page 3D.
# Les modèles viennent des mêmes fichiers, dans le même ordre que pour le jeu (atelier/build.py, jeux/dt/build.py, jeux/ile/build.py).
# usage : python3 dessin/fabriquer.py        (depuis n'importe où ; rien n'est modifié hors de dessin/)
import base64, datetime, difflib, glob, gzip, hashlib, json, os, re, subprocess, sys

ICI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(ICI, 'src'))
RACINE = os.path.dirname(ICI)
A = os.path.join(RACINE, 'atelier')
DT = os.path.join(RACINE, 'jeux', 'dt')
IL = os.path.join(RACINE, 'jeux', 'ile')


def lire(p):
    with open(p, encoding='utf-8') as f:
        return f.read()


def strip(js):
    # retire les lignes de commentaire entières (comme le fait build.py du jeu)
    return '\n'.join(l for l in js.split('\n') if not l.strip().startswith('//'))


# les lignes « MODELS['clé'].origine = { … }; » (d'où il vient), « .categorie = '…'; » et « .categorieIcone = '…'; » (sa catégorie dans
# l'Atelier, étape 4) d'un modèle sont sa fiche (LISEZMOI § 2), pas une modification : ni « Comparer » ni la date de modification ne les comptent
ORIGINE = re.compile(r"^\s*MODELS\[[^\]]+\]\.(?:origine|categorie|categorieIcone)\s*=.*$\n?", re.M)


def texte_modele(js):
    return ORIGINE.sub('', strip(js)).strip()


def ordre(build_py):
    # la liste ORDER = [...] écrite dans le build.py du jeu : la visionneuse suit donc le jeu sans qu'on la remette à jour
    m = re.search(r"^ORDER=\[([^\]]*)\]", lire(build_py), re.M)
    return re.findall(r"'([^']+)'", m.group(1))


def kit_de(dossier):
    # le kit du jeu, tel quel ; puis K.make retient sa graine (b.seed) : le mode « Retoucher » de l'Atelier recuit les pièces avec la même graine
    k = strip(lire(os.path.join(dossier, 'gfx', 'kit.js')).replace("if(typeof module!=='undefined')module.exports=K;", '')).strip()
    return k + "\nK.make=(m0=>seed=>{const b=m0(seed);b.seed=seed===undefined?1:seed;return b;})(K.make);"


def retouches():
    # les retouches envoyées par le dessinateur (dessin/retouches/*.json, faites dans le mode « Retoucher » de l'Atelier) : l'Atelier les montre à tous
    # tant que son Claude ne les a pas intégrées au modèle. Un fichier illisible est sauté (avec un avertissement) : il ne doit jamais casser la publication.
    tout = {}
    for f in sorted(glob.glob(os.path.join(ICI, 'retouches', '*.json'))):
        try:
            d = json.loads(lire(f))
            cle = d['cle']
            assert isinstance(cle, str) and isinstance(d.get('variantes'), dict)
        except Exception as e:
            print('retouches : fichier sauté, illisible : %s (%s)' % (os.path.relpath(f, ICI), e))
            continue
        t = tout.setdefault(cle, {'cle': cle, 'variantes': {}})
        t['variantes'].update(d['variantes'])
    return tout


def git(*a):
    return subprocess.run(['git', *a], cwd=RACINE, capture_output=True, text=True, check=True, timeout=60).stdout


def ops(a, b):
    # les différences ligne à ligne pour passer de a (version plus récente) à b (plus ancienne) : n > 0 = garder n lignes,
    # n < 0 = sauter -n lignes, une liste = lignes à mettre (12-comparer.js refait la version avec appliquerOps)
    r = []
    for tag, i1, i2, j1, j2 in difflib.SequenceMatcher(None, a, b, autojunk=False).get_opcodes():
        if tag == 'equal':
            r.append(i2 - i1)
            continue
        if i2 > i1:
            r.append(-(i2 - i1))
        if j2 > j1:
            r.append(b[j1:j2])
    return r


def versions(dossier):
    # l'historique des propositions de dessin/modeles/<dossier>/ pour « Comparer » : pour chaque fichier, ses versions publiées (git log, la plus
    # récente d'abord, 40 au plus), sans les commentaires ; deux versions de suite au même texte n'en font qu'une (datée de la plus ancienne).
    # La plus récente en entier, les autres en différences avec la suivante, le tout en JSON compressé (gzip sans date : même résultat à chaque
    # fabrication) puis base64. Les dernières versions au texte d'aujourd'hui sont laissées de côté (c'est « Maintenant ») : la page fabriquée
    # ne change donc pas quand on publie (commit) ce qu'on vient de fabriquer, ni quand atelier/publier.sh la refabrique ensuite.
    # Facultatif : sans git (ou en cas d'erreur), l'Atelier compare sans l'historique, rien ne casse.
    try:
        out = {}
        for f in sorted(glob.glob(os.path.join(ICI, 'modeles', dossier, '*.js'))):
            rel = os.path.relpath(f, RACINE).replace(os.sep, '/')
            actuel = texte_modele(lire(f))
            textes, commits = [], []
            for l in git('log', '--format=%H%x1f%cI%x1f%s', '--', rel).splitlines()[:40]:
                q = l.split('\x1f')
                if len(q) != 3:
                    continue
                try:
                    t = texte_modele(git('show', q[0] + ':' + rel))
                except Exception:
                    continue
                if not textes and t == actuel:
                    continue
                if textes and t == textes[-1]:
                    commits[-1] = {'d': q[1], 'm': q[2]}
                    continue
                textes.append(t)
                commits.append({'d': q[1], 'm': q[2]})
            if not textes:
                continue
            lignes = [t.split('\n') for t in textes]
            out[os.path.basename(f)] = {'c': commits, 'base': textes[0], 'diffs': [ops(lignes[i - 1], lignes[i]) for i in range(1, len(lignes))]}
        if not out:
            return ''
        return base64.b64encode(gzip.compress(json.dumps(out, ensure_ascii=False, separators=(',', ':')).encode('utf-8'), 9, mtime=0)).decode('ascii')
    except Exception as e:
        print('versions : historique indisponible (%s) ; « Comparer » fera sans' % e)
        return ''


def date_git(rel, pareil):
    # la date (auteur, ISO) du plus ancien commit de la dernière suite de commits où le fichier est tel qu'il est maintenant (pareil(commit)
    # dit si le fichier de ce commit est le même) ; None si ce qu'il y a maintenant n'est pas encore dans un commit. La date d'auteur ne
    # change pas avec « git commit --amend » : la page refabriquée après le commit reste la même.
    d = None
    for l in git('log', '--format=%H%x1f%aI', '--', rel).splitlines()[:60]:
        q = l.split('\x1f')
        if len(q) != 2:
            continue
        try:
            if not pareil(q[0]):
                break
        except Exception:
            break
        d = q[1]
    return d


# les fichiers des modèles du jeu, page par page (ceux que gfx_lobby, gfx_toit, gfx_ile chargent)
def fichiers_jeu(page):
    if page == 'index.html':
        return [os.path.join(A, 'gfx', 'models', f) for f in ordre(os.path.join(A, 'build.py'))]
    if page == 'toit.html':
        return [os.path.join(DT, 'gfx', 'models', f + '.js') for f in ('shared', 'mains', 'braise', 'roc', 'sylve', 'volt', 'ondine', 'zephyr', 'toit', 'pnj')]
    return [os.path.join(IL, 'gfx', 'models', f) for f in ordre(os.path.join(IL, 'build.py'))] + [os.path.join(IL, 'gfx', 'armes', 'mains.js')]


def dates_jeu(page, cat):
    # pour « Récemment » (étape 4, 12-volet.js) : la date du dernier changement (git, date d'auteur) du fichier du jeu où chaque modèle du
    # catalogue est fabriqué (j : « page|id » → date). Seulement l'historique des fichiers de atelier/ et jeux/ ; un modèle fabriqué dans
    # plusieurs fichiers prend la plus récente ; une clé faite à partir d'un modèle (« z.{tenue}.{pose} ») : les fichiers où commencent ces clés.
    textes = {}
    for f in fichiers_jeu(page):
        if os.path.exists(f):
            rel = os.path.relpath(f, RACINE).replace(os.sep, '/')
            textes[rel] = lire(f)
    quand = {}
    out = {}
    for g in cat()['groupes']:
        for it in g['items']:
            cle = it.get('tpl') or it.get('k') or it['id']
            debut = cle.split('{')[0]
            motif = re.compile(r"MODELS\[\s*['\"]" + re.escape(debut) + (r"['\"]\s*\]\s*=(?!=)" if debut == cle else ''))
            ds = []
            for rel, t in textes.items():
                if not motif.search(t):
                    continue
                if rel not in quand:
                    quand[rel] = git('log', '-1', '--format=%aI', '--', rel).strip() or None
                if quand[rel]:
                    ds.append(quand[rel])
            if ds:
                out[page + '|' + it['id']] = max(ds, key=lambda d: datetime.datetime.fromisoformat(d))
    return out


def dates():
    # pour « Reprendre » de l'accueil (12-modifs.js) : quand chaque proposition de dessin/modeles/ a été créée ou changée par le Claude
    # du dessinateur (m : « page|clé » → date ; les clés lues dans le fichier : MODELS['clé'] = …), et quand chaque dessin de dessin/images/
    # a été envoyé (i : chemin → date) ; pour « Récemment » de la page 3D (étape 4) : quand le fichier du jeu de chaque modèle a changé
    # (j : « page|id » → date, dates_jeu). Les dates viennent de git ; sans historique git, rien (on n'invente pas de date).
    out = {'m': {}, 'i': {}, 'j': {}}
    try:
        for page, dossier in DOSSIER_PROPOS.items():
            for f in sorted(glob.glob(os.path.join(ICI, 'modeles', dossier, '*.js'))):
                rel = os.path.relpath(f, RACINE).replace(os.sep, '/')
                js = lire(f)
                actuel = texte_modele(js)
                d = date_git(rel, lambda c: texte_modele(git('show', c + ':' + rel)) == actuel)
                if d:
                    for k in sorted(set(re.findall(r"MODELS\[\s*['\"]([^'\"]+)['\"]\s*\]\s*=(?!=)", js))):
                        out['m'][page + '|' + k] = d
        for f in images():
            rel = os.path.relpath(os.path.join(ICI, f), RACINE).replace(os.sep, '/')
            blob = git('hash-object', os.path.join(ICI, f)).strip()
            d = date_git(rel, lambda c: git('rev-parse', c + ':' + rel).strip() == blob)
            if d:
                out['i'][f] = d
        for page, cat, _gfx, _nom in PAGES:
            out['j'].update(dates_jeu(page, cat))
    except Exception as e:
        print('dates : historique indisponible (%s) ; « Reprendre » fera sans' % e)
    return out


def scenes():
    # les scènes partagées (dessin/scenes/*.json, faites dans l'Atelier puis envoyées, ou préparées par le Claude du dessinateur) : chaque
    # téléphone les reçoit une fois dans « Mes scènes ». Un fichier illisible est sauté (avec un avertissement).
    tout = {}
    for f in sorted(glob.glob(os.path.join(ICI, 'scenes', '*.json'))):
        try:
            d = json.loads(lire(f))
            assert isinstance(d.get('items'), list) and isinstance(d.get('page', 'index.html'), str)
        except Exception as e:
            print('scènes : fichier sauté, illisible : %s (%s)' % (os.path.relpath(f, ICI), e))
            continue
        d['id'] = 'depot-' + os.path.splitext(os.path.basename(f))[0]
        tout[d['id']] = d
    return tout


def images():
    # les dessins rangés dans dessin/images/ (chemins relatifs à la page) : « Comparer » montre ceux qu'un modèle nomme (MODELS[k].dessins)
    return sorted(os.path.relpath(f, ICI).replace(os.sep, '/') for f in glob.glob(os.path.join(ICI, 'images', '*', '*'))
                  if f.lower().endswith(('.png', '.jpg', '.jpeg', '.webp')))


def vignettes():
    # les vignettes prêtes d'avance (dessin/vignettes/, faites par dessin/vignettes.js) : { "page|clé": [triangles, temps de fabrication (ms),
    # date (s), empreinte du fichier] } pour les trois pages (le rangement montre aussi les modèles des autres pages). Facultatif : sans
    # la liste, ou si elle est illisible, l'Atelier fait ses vignettes sur le téléphone, comme avant.
    try:
        d = json.loads(lire(os.path.join(ICI, 'vignettes', 'liste.json')))
        out = {}
        for r, v in sorted(d.items()):
            page, cle = r.split('|', 1)
            f = os.path.join(ICI, 'vignettes', page.replace('.html', ''), re.sub(r'[^A-Za-z0-9._-]', '_', cle) + '.jpg')
            if os.path.exists(f):
                with open(f, 'rb') as o:
                    out[r] = [int(v.get('t', 0)), int(v.get('ms', 0)), int(v.get('q', 0)), hashlib.md5(o.read()).hexdigest()[:8]]
        return out
    except FileNotFoundError:
        return {}
    except Exception as e:
        print('vignettes : liste illisible (%s) ; l\'Atelier fera ses vignettes sur le téléphone' % e)
        return {}


def premieres():
    # pour « Dernières avancées » de l'accueil (étape 7, src/js/12-avancees.js) : la première version de chaque modèle de dessin/modeles/
    # (la plus ancienne que « Comparer » connaît, VERSIONS_GZ), faite en image par dessin/vignettes.js --versions dans dessin/vignettes/versions/ :
    # { "page|clé": [date de la première version, nombre de versions (avec celle d'aujourd'hui), empreinte de l'image ('' : pas d'image),
    # date où le modèle apparaît dans cet historique (pour ranger les cartes d'un même fichier)] }.
    # Facultatif : sans la liste, ou si elle est illisible, la case PENDANT dit « 1 seule version » (ou montre le modèle de départ d'une variante).
    try:
        d = json.loads(lire(os.path.join(ICI, 'vignettes', 'versions', 'liste.json')))
        out = {}
        for r, v in sorted(d.items()):
            page, cle = r.split('|', 1)
            f = os.path.join(ICI, 'vignettes', 'versions', page.replace('.html', ''), re.sub(r'[^A-Za-z0-9._-]', '_', cle) + '.jpg')
            emp = ''
            if v.get('d') and os.path.exists(f):
                with open(f, 'rb') as o:
                    emp = hashlib.md5(o.read()).hexdigest()[:8]
            out[r] = [v.get('d') or '', int(v.get('n', 1)), emp, v.get('d0') or '']
        return out
    except FileNotFoundError:
        return {}
    except Exception as e:
        print('premières versions : liste illisible (%s) ; la case PENDANT fera sans' % e)
        return {}


def modele(dossier, nom):
    s = strip(lire(os.path.join(dossier, 'gfx', 'models', nom))).strip()
    if nom == 'shared.js':
        s = s.replace('var SH=', 'const SH=', 1)
    return s


# ---------------------------------------------------------------- ce que chaque jeu charge (même ordre que le jeu)
def gfx_lobby():
    parts = [kit_de(A), 'const MODELS={};']
    for f in ordre(os.path.join(A, 'build.py')):
        if os.path.exists(os.path.join(A, 'gfx', 'models', f)):
            parts.append(modele(A, f))
    return '\n'.join(parts)


def gfx_toit():
    parts = [kit_de(DT), 'const MODELS={};']
    # les règles dont les modèles ont besoin : l'immeuble (BOX, FLOORS, OPEN, ZIPS…), collisions (levelOf), tables (HELI)
    for f in ('immeuble.js', 'collisions.js', 'tables.js'):
        parts.append(strip(lire(os.path.join(DT, 'regles', f))).strip())
    for f in ('shared', 'mains', 'braise', 'roc', 'sylve', 'volt', 'ondine', 'zephyr', 'toit', 'pnj'):
        parts.append(modele(DT, f + '.js'))
    return '\n'.join(parts)


def gfx_ile():
    parts = [kit_de(IL), 'const MODELS={};']
    for f in ordre(os.path.join(IL, 'build.py')):
        if os.path.exists(os.path.join(IL, 'gfx', 'models', f)):
            parts.append(modele(IL, f))
    # les six armes communes (jeux/ile/gfx/armes/mains.js) : le jeu garde la pelle, le marteau et l'avatar de L'Île et retire la masse, le leurre et la radio
    dtm = strip(lire(os.path.join(IL, 'gfx', 'armes', 'mains.js'))).strip()
    parts.append("{const GARDE=['vm.pelle','vm.marteau','hero.avatar'].map(k=>[k,MODELS[k]]);\n" + dtm +
                 "\nGARDE.forEach(q=>{MODELS[q[0]]=q[1];});for(const k of['vm.masse','vm.leurre','vm.radio'])delete MODELS[k];}")
    return '\n'.join(parts)


from catalogue import cat_lobby, cat_toit, cat_ile


PAGES = [('index.html', cat_lobby, gfx_lobby, 'Île céleste'), ('toit.html', cat_toit, gfx_toit, 'Dernier Toit'), ('ile.html', cat_ile, gfx_ile, 'L’Île des Cinq')]
# les propositions du dessinateur : dessin/modeles/<dossier>/*.js, chargées APRÈS les modèles du jeu (le jeu ne les lit jamais)
DOSSIER_PROPOS = {'index.html': 'lobby', 'toit.html': 'toit', 'ile.html': 'ile'}


def propositions(page):
    # chaque fichier dans son propre <script> (une faute de syntaxe ne casse que lui) et sa propre fonction (ses const ne heurtent pas ceux du jeu) ;
    # MODELS_JEU garde la version du jeu de chaque modèle, PROPOS liste les clés que les propositions ont changées ou ajoutées
    h = '\n</script>\n<script>const MODELS_JEU=Object.assign({},MODELS);const PROPOS_ERR=[];</script>\n'
    for f in sorted(glob.glob(os.path.join(ICI, 'modeles', DOSSIER_PROPOS[page], '*.js'))):
        nom = os.path.relpath(f, ICI).replace(os.sep, '/')
        js = strip(lire(f)).strip()
        assert '</script' not in js, 'une chaîne « </script » dans ' + nom
        h += '<script>try{(()=>{\n' + js + '\n})();}catch(e){PROPOS_ERR.push(' + json.dumps(nom) + "+' : '+e.message);}</script>\n"
    return h + '<script>const PROPOS=Object.keys(MODELS).filter(k=>MODELS[k]!==MODELS_JEU[k]);'


def lot(page, cat, gfx, dossier_kit):
    # le lot d'une île pour « Tout » (étape 5, 03/12, src/js/12-lots.js) : ses modèles (et ses propositions) et son catalogue, dans une seule
    # fonction (ses const ne heurtent ni ceux de la page qui le charge, ni ceux des autres îles) ; le kit K n'y est pas : les trois îles ont le
    # même (vérifié ici), celui de la page sert. La page l'ajoute par un <script src="lots/…js"> du même dossier quand elle montre « Tout ».
    kit = kit_de(dossier_kit)
    g = gfx()
    assert g.startswith(kit) and kit == kit_de(A), 'le kit de ' + page + ' n\'est plus celui de l\'Île céleste : « Tout » ne peut pas charger son lot'
    corps = g[len(kit):]
    h = '(()=>{\n' + corps + '\nconst MODELS_JEU=Object.assign({},MODELS);const PROPOS_ERR=[];\n'
    for f in sorted(glob.glob(os.path.join(ICI, 'modeles', DOSSIER_PROPOS[page], '*.js'))):
        nom = os.path.relpath(f, ICI).replace(os.sep, '/')
        h += 'try{(()=>{\n' + strip(lire(f)).strip() + '\n})();}catch(e){PROPOS_ERR.push(' + json.dumps(nom) + "+' : '+e.message);}\n"
    c = cat()
    for gr in c['groupes']:
        for it in gr['items']:
            if it.get('tpl'):
                it.pop('k', None)
    h += 'const PROPOS=Object.keys(MODELS).filter(k=>MODELS[k]!==MODELS_JEU[k]);\n'
    h += '(window.LOTS=window.LOTS||{})[' + json.dumps(page) + ']={MODELS,MODELS_JEU,PROPOS,PROPOS_ERR,CAT:' + json.dumps(c, ensure_ascii=False, separators=(',', ':')) + '};\n})();\n'
    os.makedirs(os.path.join(ICI, 'lots'), exist_ok=True)
    f = os.path.join(ICI, 'lots', page.replace('.html', '.js'))
    with open(f, 'w', encoding='utf-8') as o:
        o.write(h)
    print('lots/%s : %d octets · les modèles de %s pour « Tout »' % (os.path.basename(f), len(h.encode('utf-8')), page))


def onglets(actif):
    h = ''
    for f, _, _, nom in PAGES:
        lien = './' if f == 'index.html' else f
        h += '<a href="%s"%s>%s</a>' % (lien, ' class="on"' if f == actif else '', nom)
    return h


def visionneuse():
    # le code de la visionneuse : les fichiers src/js/*.js dans l'ordre des numéros, dans une même fonction (ils partagent leurs variables)
    # (sans l'indentation du début des lignes : plus léger, le code reste le même)
    js = '\n'.join(lire(f).rstrip('\n') for f in sorted(glob.glob(os.path.join(ICI, 'src', 'js', '*.js'))))
    js = '\n'.join(l.lstrip(' ') for l in js.split('\n'))
    return '(()=>{\n' + js + '\n})();\n'


def blocs_css(css):
    # les blocs du niveau du dessus d'une feuille de style (sans commentaires) : [(prélude, corps)]
    out, i, n = [], 0, len(css)
    while i < n:
        j = css.find('{', i)
        if j < 0:
            break
        d, k = 1, j + 1
        while d:
            d += {'{': 1, '}': -1}.get(css[k], 0)
            k += 1
        out.append((css[i:j].strip(), css[j + 1:k - 1]))
        i = k
    return out


def selecteurs_css(pre):
    # « a, :is(b,c) d » → ['a', ':is(b,c) d'] (les virgules entre parenthèses ne coupent pas)
    s, d, cur = [], 0, ''
    for c in pre:
        d += {'(': 1, ')': -1}.get(c, 0)
        if c == ',' and d == 0:
            s.append(cur.strip())
            cur = ''
        else:
            cur += c
    return s + [cur.strip()]


# les règles de l'Atelier qui servent à la page 2D de Planche : celles qui visent l'en-tête (#ahaut), la page 3D (#p3…, la vitrine #scene,
# ses boutons #v3, #prec, #suiv), les feuilles (#mm…), tirer pour actualiser (#tirer), ou les blocs au style pro (.pro, .aori, .vigw, .alig)
UTILE_PLANCHE = re.compile(r'#(ahaut|areglages|p3[\w-]*|scene|v3|v3ouvrir|prec|suiv|mm[\w-]*|tirer)(?![\w-])|\.pro(?![\w-])|^\.(aori|vigw|alig)(?![\w-])')


def styles_atelier():
    # Les règles de dessin/src/style.css que la page 2D de Planche partage avec la page 3D (étape 9) : recopiées telles quelles, sans
    # être réécrites. Seulement les règles sûres : chaque sélecteur vise un identifiant de l'Atelier (#…) ou un bloc au style pro (.pro…),
    # jamais une balise seule (button, body, html, *) qui changerait l'éditeur de Planche ; et seulement celles qui servent à la page 2D
    # (UTILE_PLANCHE). :root : seulement les couleurs du style pro (--a-…). Pas le bloc « @media (orientation:landscape) » de la page 3D
    # (ses deux colonnes : la page 2D garde une colonne en paysage). Les animations (@keyframes) que ces règles nomment viennent avec.
    css = re.sub(r'/\*.*?\*/', '', lire(os.path.join(ICI, 'src', 'style.css')), flags=re.S)
    sur = lambda s: '#' in s or s.startswith(('.pro', '.aori', '.aparcours', '.aparcico', '.vigw', '.alig'))
    anims = {}

    def filtrer(texte):
        h = ''
        for pre, corps in blocs_css(texte):
            if pre.startswith('@keyframes'):
                anims[pre.split()[1]] = pre + '{' + corps + '}\n'
            elif pre.startswith('@'):
                if re.sub(r'\s', '', pre) == '@media(orientation:landscape)':
                    continue
                dedans = filtrer(corps)
                if dedans:
                    h += pre + '{\n' + dedans + '}\n'
            elif pre == ':root':
                if all(x.strip().startswith('--a-') for x in corps.split(';') if x.strip()):
                    h += pre + '{' + corps + '}\n'
            else:
                S = selecteurs_css(pre)
                if all(sur(s) for s in S) and any(UTILE_PLANCHE.search(s) for s in S):
                    h += pre + '{' + corps + '}\n'
        return h

    h = filtrer(css)
    deja = set(re.findall(r'@keyframes\s+([\w-]+)', lire(os.path.join(ICI, 'src', 'planche', 'style.css'))))
    for nom in sorted(set(re.findall(r'animation(?:-name)?:\s*([\w-]+)', h))):
        if nom in anims and nom not in deja:
            h += anims[nom]
    return '/* les règles de l\'Atelier (dessin/src/style.css), recopiées par fabriquer.py (styles_atelier) */\n' + h


def ecrire_page(f, h):
    # la page et son empreinte (tout son contenu), pour la mise à jour toute seule (src/js/12-a-jour.js) ; main() les écrit dans a-jour.json
    assert h.count('/*@EMPREINTE@*/') == 1, f
    EMPREINTES[f] = hashlib.sha256(h.encode('utf-8')).hexdigest()[:16]
    h = h.replace('/*@EMPREINTE@*/', EMPREINTES[f])
    with open(os.path.join(ICI, f), 'w', encoding='utf-8') as o:
        o.write(h)
    return len(h.encode('utf-8'))


EMPREINTES = {}
NUMERO = 0  # main() le calcule (numero()) avant de fabriquer les pages


def numero():
    # le numéro de version de l'Atelier (demandé par Frédéric le 05/12 : « la version en haut de l'entête, à côté du Abtest ») : le nombre de
    # commits qui ont changé l'Atelier (dessin/, sans les pages fabriquées ni les lots), plus un si des changements attendent encore leur
    # commit (une page est fabriquée juste avant son commit). Refaite juste après le commit (le « --amend » du LISEZMOI § 2), elle garde le
    # même numéro. Chaque publication de l'Atelier a donc le sien, un de plus que la précédente. 0 (rien d'affiché) sans historique git.
    # (ni dessin/direct/ : les étapes du Direct, poussées par dessin/direct.py à chaque étape d'un modèle, ne sont pas des publications)
    spec = ['--', 'dessin'] + [':(exclude)dessin/' + f for f in ('index.html', 'toit.html', 'ile.html', 'planche.html', 'a-jour.json', 'lots', 'direct')]
    # (07/12 : un Claude a fabriqué les pages dans une copie sans tout l'historique, et l'Atelier est retombé à « V0.1 » : on refuse)
    try:
        if git('rev-parse', '--is-shallow-repository').strip() == 'true':
            raise SystemExit("fabriquer.py : cette copie du dépôt n'a pas tout l'historique (le numéro de version serait faux). Lance d'abord : git fetch --unshallow origin")
    except SystemExit:
        raise
    except Exception:
        pass
    try:
        # moins un : la publication du 05/12 qui a mis le format « 9.7 » est la 9.7 (demandé par Frédéric)
        n = int(git('rev-list', '--count', 'HEAD', *spec).strip()) - 1
        if git('status', '--porcelain', *spec).strip():
            n += 1
        return n
    except Exception as e:
        print('numéro de version : indisponible (%s)' % e)
        return 0


def planche():
    # Planche : une page à part dans le même dossier (donc dans le périmètre de l'appli Atelier installée), autonome (pas de réseau)
    src = os.path.join(ICI, 'src', 'planche')
    js = '\n'.join(lire(f).rstrip('\n') for f in sorted(glob.glob(os.path.join(src, 'js', '*.js'))))
    # étape 9 : les icônes de l'Atelier (ICO, ico()), pour la page 2D ; elles ne heurtent pas celles de Planche (IC, icon())
    js = lire(os.path.join(ICI, 'src', 'js', '12-icones.js')).rstrip('\n') + '\n' + js
    # les petits outils communs aux deux pages (src/js/00-commun.js)
    js = lire(os.path.join(ICI, 'src', 'js', '00-commun.js')).rstrip('\n') + '\n' + js
    # la mise à jour toute seule, partagée avec l'Atelier (src/js/12-a-jour.js)
    js = lire(os.path.join(ICI, 'src', 'js', '12-a-jour.js')).rstrip('\n') + '\n' + js
    # étape 11 : les fiches « du dessin à la 3D » (F3), partagées avec l'Atelier (src/js/12-fiche3d.js)
    js = lire(os.path.join(ICI, 'src', 'js', '12-fiche3d.js')).rstrip('\n') + '\n' + js
    # étape 9 : les dessins arrivés dans dessin/images/ (un dessin envoyé par Planche y est : « Envoyé »)
    assert js.count('/*@IMAGES@*/') == 1
    js = js.replace('/*@IMAGES@*/', json.dumps(images(), ensure_ascii=False))
    # l'adresse de la page d'envoi de GitHub : la même que le bouton « Envoyer un dessin » de l'Atelier
    lien = re.search(r"^const LIEN_DESSIN='([^']+)';", lire(os.path.join(ICI, 'src', 'js', '12-plus.js')), re.M).group(1)
    assert js.count('/*@LIEN_DESSIN@*/') == 1
    js = js.replace('/*@LIEN_DESSIN@*/', json.dumps(lien))
    assert js.count('/*@NUMERO@*/') == 1
    js = js.replace('/*@NUMERO@*/', str(NUMERO))
    assert '</script' not in js, 'une chaîne « </script » dans Planche'
    h = lire(os.path.join(src, 'page.html'))
    for tag, val in (('/*@STYLE@*/', styles_atelier() + lire(os.path.join(src, 'style.css'))), ('/*@CODE@*/', "{\n'use strict';\n" + js + '\n}\n')):
        assert h.count(tag) == 1, tag
        h = h.replace(tag, val)
    print('planche.html : %d octets · Planche, dessin 2D' % ecrire_page('planche.html', h))


def main():
    global NUMERO
    NUMERO = numero()
    print('Atelier : version %d' % NUMERO)
    tpl = lire(os.path.join(ICI, 'src', 'page.html')).replace('/*@STYLE@*/', lire(os.path.join(ICI, 'src', 'style.css')))
    tpl = tpl.replace('/*@VISIONNEUSE@*/', visionneuse())
    assert tpl.count('/*@RETOUCHES@*/') == 1
    ret = retouches()
    tpl = tpl.replace('/*@RETOUCHES@*/', json.dumps(ret, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/'))
    for tag, val in (('/*@SCENES@*/', scenes()), ('/*@IMAGES@*/', images()), ('/*@VIGNETTES@*/', vignettes()), ('/*@DATES@*/', dates()),
                     ('/*@PREMIERES@*/', premieres()), ('/*@NUMERO@*/', NUMERO),
                     ('/*@CARTE@*/', json.loads(lire(os.path.join(ICI, 'src', 'carte-ile.json'))))):
        assert tpl.count(tag) == 1, tag
        tpl = tpl.replace(tag, json.dumps(val, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/'))
    moteur = lire(os.path.join(A, 'gfx', 'three-lite.js'))
    assert '</script' not in moteur
    for f, cat, gfx, nom in PAGES:
        c = cat()
        for g in c['groupes']:
            for it in g['items']:
                if it.get('tpl'):
                    it.pop('k', None)
        g = gfx()
        assert '</script' not in g, 'une chaîne « </script » dans les modèles de ' + f
        j = json.dumps(c, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/')
        h = tpl.replace('/*@ONGLETS@*/', onglets(f)).replace('/*@TITRE@*/', nom)
        for tag, val in (('/*@MOTEUR@*/', moteur), ('/*@GFX@*/', g + propositions(f)), ('/*@CAT@*/', j), ('/*@VERSIONS@*/', json.dumps(versions(DOSSIER_PROPOS[f])))):
            assert h.count(tag) == 1, tag
            h = h.replace(tag, val)
        octets = ecrire_page(f, h)
        n = sum(len(x['items']) for x in c['groupes'])
        print('%s : %d octets · %d entrées dans %d groupes' % (f, octets, n, len(c['groupes'])))
    for (f, cat, gfx, _nom), dk in zip(PAGES, (A, DT, IL)):
        lot(f, cat, gfx, dk)
    if ret:
        print('retouches envoyées : ' + ', '.join('%s (%d)' % (k, len(v['variantes'])) for k, v in sorted(ret.items())))
    planche()
    with open(os.path.join(ICI, 'a-jour.json'), 'w', encoding='utf-8') as o:
        o.write(json.dumps(EMPREINTES, indent=1) + '\n')


if __name__ == '__main__':
    main()
