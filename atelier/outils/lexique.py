#!/usr/bin/env python3
# Balayage du lexique (commun/LEXIQUE.md) : cherche les anciens mots dans les textes que voient les joueurs,
# c'est-à-dire les chaînes du JS (sans les commentaires) et le texte du HTML. Les noms dans le code ne sont pas lus.
# usage (depuis la racine du dépôt) : python3 atelier/outils/lexique.py [dossiers…]   (défaut : atelier/src atelier/commun atelier/ath jeux/dt jeux/ile/src)
# Une ligne peut être exemptée par un commentaire « lexique: ok » sur la même ligne (à justifier dans les notes).
import os, re, sys

ANCIENS = [
    ('lobby', r'\b[Ll]obby\b'),  # V17.4 : aussi avec la majuscule (la ligne « Lobby › » de la carte avait échappé)
    ("Salle d'armes", r"[Ss]alle d[’']armes"),
    ('or céleste', r'\bor céleste\b|\bOr céleste\b'),
    ('argent', r'\b[Aa]rgent\b'),
    ('ta bourse', r'\b[Tt]a bourse\b'),
    ('améliorations', r'\b[Aa]méliorations\b'),
    ('hôte', r'\b[Hh]ôtes?\b'),
    ('équipe', r'\b[ÉéEe]quipes?\b'),
    ('Rang', r'(?<![\w-])[Rr]angs?(?![\w-])'),
    ('Azium', r'\bAzium\b'),  # (ressources, 5/12) son choix : le matériau des bébés dragons s'appelle « Alzium »
    ('effet (power-up, perk)', r'\b[Pp]ower-?ups?\b|\b[Pp]erks?\b'),  # (effets) le mot est « effet »  # pas les classes CSS (ath-rang, cm-rang)
]
PAT = [(n, re.compile(p)) for n, p in ANCIENS]
# copies des modules communs dans les jeux : on lit l'original seulement
COPIES = {'interface/ath.js', 'interface/marche.js', 'interface/carte-menu.js', 'interface/fin.js', 'interface/pont.js'}
SAUTE = ('node_modules', 'construit', 'tests', 'shots', 'gfx', 'outils', 'docs', 'dessin')


def suivis():
    """Les fichiers suivis par git : les pages fabriquées (toit.html, publie.html…) ne sont pas lues, leurs sources le sont."""
    import subprocess
    try:
        r = subprocess.run(['git', 'ls-files'], capture_output=True, text=True, check=True)
        return set(r.stdout.split('\n'))
    except Exception:
        return None


def chaines_js(src):
    """Rend [(ligne, texte)] des chaînes d'un source JS, commentaires sautés (approché : pas de regex littérales)."""
    out, i, n, ligne = [], 0, len(src), 1
    pile = []  # gabarits ouverts : profondeur d'accolades à l'intérieur de ${…}
    while i < n:
        c = src[i]
        if c == '\n':
            ligne += 1; i += 1; continue
        if pile and c == '}' and pile[-1] == 0:
            pile.pop(); i += 1
            c = '`'; i -= 1  # on reprend le gabarit
            src_i = i
        if c == '/' and i + 1 < n and src[i + 1] == '/':
            j = src.find('\n', i); i = n if j < 0 else j; continue
        if c == '/' and i + 1 < n and src[i + 1] == '*':
            j = src.find('*/', i + 2); j = n if j < 0 else j + 2
            ligne += src.count('\n', i, j); i = j; continue
        if c in '\'"`':
            q, j, buf, l0 = c, i + 1, [], ligne
            while j < n:
                d = src[j]
                if d == '\\':
                    buf.append(src[j:j + 2]); j += 2; continue
                if d == '\n':
                    ligne += 1
                    if q != '`': break
                if q == '`' and d == '$' and j + 1 < n and src[j + 1] == '{':
                    pile.append(0); j += 2; break
                if d == q:
                    j += 1; break
                buf.append(d); j += 1
            out.append((l0, ''.join(buf))); i = j; continue
        if pile:
            if c == '{': pile[-1] += 1
            elif c == '}': pile[-1] -= 1
        i += 1
    return out


def textes_html(src):
    out = []
    src = re.sub(r'<!--.*?-->', lambda m: '\n' * m.group(0).count('\n'), src, flags=re.S)
    for m in re.finditer(r'<script[^>]*>(.*?)</script>', src, flags=re.S):
        base = src.count('\n', 0, m.start(1))
        out += [(base + l, t) for l, t in chaines_js(m.group(1))]
    sans = re.sub(r'<(script|style)[^>]*>.*?</\1>', lambda m: '\n' * m.group(0).count('\n'), src, flags=re.S)
    for m in re.finditer(r'>([^<]+)<', sans):
        out.append((sans.count('\n', 0, m.start()) + 1, m.group(1)))
    for m in re.finditer(r'\b(?:title|placeholder|aria-label|alt|value)="([^"]*)"', sans):
        out.append((sans.count('\n', 0, m.start()) + 1, m.group(1)))
    return out


def balaye(dossiers):
    trouve, git = [], suivis()
    for d in dossiers:
        for racine, rep, fic in os.walk(d):
            rep[:] = [r for r in rep if r not in SAUTE]
            for f in fic:
                p = os.path.join(racine, f)
                if any(p.endswith(c) for c in COPIES) and not p.startswith('atelier/'):
                    continue
                if not (f.endswith('.js') or f.endswith('.html')):
                    continue
                # fabriqués (pas suivis par git, ou paquets *-pour-lobby.js faits depuis des sources lues) et tests
                if (git is not None and p not in git) or f.endswith('-pour-lobby.js') or f.startswith('test'):
                    continue
                src = open(p, encoding='utf-8').read()
                lignes = src.split('\n')
                txt = chaines_js(src) if f.endswith('.js') else textes_html(src)
                for l, t in txt:
                    if 0 < l <= len(lignes) and 'lexique: ok' in lignes[l - 1]:
                        continue
                    for nom, rx in PAT:
                        if rx.search(t):
                            trouve.append((p, l, nom, t.strip()[:110]))
    return trouve


if __name__ == '__main__':
    ds = sys.argv[1:] or ['atelier/src', 'atelier/commun', 'atelier/ath', 'jeux/dt', 'jeux/ile/src']
    r = balaye(ds)
    for p, l, nom, t in r:
        print(f'{p}:{l}: [{nom}] {t}')
    print(f'{len(r)} texte(s) avec un ancien mot')
