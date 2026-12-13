# assemble le jeu : src/page (enveloppe, style) + les fichiers de src/ORDRE + gfx/kit.js + gfx/models/*.js + dt/ et ile/ (Dernier Toit et L'Île des Cinq, tels quels)  →  construit/ile-des-cinq.html (le jeu), construit/publie.html (la page à publier), construit/all.js (le script seul)
import re,sys,os,subprocess
# maison.js = la Maison où l'on entre (MODELS['vil.maison'] : chez toi, le lit, le coffre, le phonographe, l'établi, la maquette de l'île), après musee.js
# taverne.js = la Taverne où l'on entre (MODELS['vil.taverne'], MODELS['tav.trophees'] : les trophées du manteau), après musee.js
# V13.7 : marchand.js = la boutique du Marchand où l'on entre (MODELS['vil.marchand'], MODELS['mar.articles'] : les marchandises exposées), après musee.js
# V14.0 : elements.js = le Hall des éléments où l'on entre (MODELS['vil.elem'], MODELS['elem.autels'] : ce que montrent les six autels selon la maîtrise), après mine.js
# V13.7 : mine.js = la Mine d'étoiles où l'on entre (MODELS['vil.mine'], MODELS['mine.charge'] : la charge du wagonnet de la réserve), après musee.js
# V13.6 : musee.js = le Musée où l'on entre (MODELS['vil.musee'], MODELS['mus.pieces'] : le butin exposé), après arsenal.js
# V13.5 : arsenal.js = l'Arsenal, la salle d'armes où l'on entre (MODELS['vil.armes'], MODELS['arm.expo'] : les armes exposées), après lobby.js
# V13.2 : roc, sylve, volt, ondine, zephyr = les cinq autres héros (MODELS['hero.roc'] …), communs aux trois jeux ; hero.avatar aiguille vers les six modèles par identité
# V12.8 : braise.js = Braise, le Mage de feu (MODELS['hero.braise']), fichier commun aux trois jeux ; hero.avatar (mains.js) le rend quand el = 'feu'
# V12.7 : armes.js = copie de jeux/dt/gfx/models/mains.js (les armes en main vm.*) ; il passe AVANT mains.js pour que le hero.avatar du lobby l'emporte sur le sien
ORDER=['shared.js','nature.js','monde.js','citadelle-plan.js','citadelle.js','armes.js','braise.js','roc.js','sylve.js','volt.js','ondine.js','zephyr.js','mains.js','lobby.js','cathedrale.js','arsenal.js','musee.js','maison.js','taverne.js','marchand.js','mine.js','sanctuaire.js','mairie.js','elements.js','pay_a.js','pnj.js','dragon.js','requin.js','requin-lisse.js','atelier-batisseurs.js','carriere.js','bebe.js','cel-commun.js','cel-mairie.js','cel-camp.js','cel-sanct.js','cel-autres.js','taverne-celeste.js','cel-musee.js','cel-marchand.js','cel-mine.js','cel-prat.js','cel-hall.js','cel-elem.js','cel-maison.js','cel-palais.js','cel-arsenal.js']   # V11.1 : les modèles de l'ancienne partie intégrée (ennemis, boss, défenses, navire) sont retirés ; ils vivent dans l'atelier de L'Île des Cinq
def strip(js):   # retire les lignes de commentaire entières (les commentaires en fin de ligne restent)
    return '\n'.join(l for l in js.split('\n') if not l.strip().startswith('//'))
kit=open('gfx/kit.js').read().replace("if(typeof module!=='undefined')module.exports=K;","")
parts=['// ---------- atelier 3D : K (formes → maillages colorés par sommet), SH (motifs partagés), MODELS (un modèle par objet du jeu) ----------',strip(kit).strip(),'const MODELS={};']
used=[]
for f in ORDER:
    p='gfx/models/'+f
    if not os.path.exists(p):continue
    if subprocess.run(['node','--check',p],capture_output=True).returncode!=0:sys.exit('  ! '+p+' : erreur de syntaxe (node --check '+p+')')
    src=strip(open(p).read()).strip()
    if f=='shared.js':src=src.replace('var SH=','const SH=',1)
    parts.append(src);used.append(f)
# V10.1 : les photos des six armes viennent telles quelles de l'atelier de Dernier Toit (dt/photos.js). V11.1 : leurs modèles en main (dt/mains.js) ne sont plus collés ici : seuls les mini-jeux les montrent.
parts.append(strip(open('dt/photos.js').read()).strip())   # WPHOTO : les photos des six armes (salle d'armes, portails)
parts.append(strip(open('gfx/heros-photos.js').read()).strip())   # HPHOTO : les portraits des cinq héros (hall, portails), V11.4
parts.append(strip(open('gfx/pnj-photos.js').read()).strip())   # PNJPHOTO : les villageois en pied, un par métier (la Mairie, île vivante)
gfx='\n'.join(parts)
# V10.8 (le grand rangement) : la page n'est plus un seul gros fichier. src/page/page.html est l'enveloppe ; src/page/style.css la feuille de style ;
# le script est la suite des fichiers listés dans src/ORDRE (règles, interface, sons, affichage, lobby), remis bout à bout dans cet ordre.
def lire(p):return open(p,encoding='utf-8').read()
js=[]
for l in lire('src/ORDRE').split('\n'):
    l=l.strip()
    if not l or l.startswith('#'):continue
    if l=='@ouvre':js.append('(function(){')
    elif l=='@ferme':js.append('})();')
    elif l=='@gfx':js.append(gfx)
    else:js.append(lire('src/'+l).rstrip('\n'))
h=lire('src/page/page.html')
for tag,code in(('/*@STYLE@*/',lire('src/page/style.css').rstrip('\n')),('/*@JS@*/','\n'.join(js))):
    assert h.count(tag)==1,tag
    h=h.replace(tag,code)
# V10.8 : le numéro de version est écrit une seule fois, dans le fichier VERSION ; @VERSION@ le reprend (titre, panneau du portail, haut de l'écran du lobby)
ver=lire('VERSION').strip();assert h.count('@VERSION@')==2,h.count('@VERSION@');h=h.replace('@VERSION@',ver)
# V8.0 : la page livrée perd ses commentaires, ses retraits et ses lignes vides (les sources les gardent).
def squeeze(js):
    out=[];i=0;n=len(js);RX='(,=:[!&|?{};+-*%<>~^\n'
    def last():
        k=len(out)-1
        while k>=0 and out[k] in ' \t':k-=1
        return out[k] if k>=0 else '\n'
    def word():
        t=''.join(out[-12:]).rstrip();m=re.search(r'[A-Za-z_$][\w$]*$',t);return m.group(0) if m else ''
    def code(depth_stop):
        nonlocal i
        d=0
        while i<n:
            c=js[i]
            if c in '\'"':
                j=i+1
                while js[j]!=c:j+=2 if js[j]=='\\' else 1
                out.append(js[i:j+1]);i=j+1;continue
            if c=='`':
                out.append(c);i+=1
                while js[i]!='`':
                    if js[i]=='\\':out.append(js[i:i+2]);i+=2;continue
                    if js[i]=='$' and js[i+1]=='{':out.append('${');i+=2;code(True);out.append('}');i+=1;continue
                    out.append(js[i]);i+=1
                out.append('`');i+=1;continue
            if c=='/' and js[i+1]=='/':
                j=js.find('\n',i);j=n if j<0 else j
                if js.startswith('//<',i):out.append(js[i:j])
                else:
                    while out and out[-1] in ' \t':out.pop()
                i=j;continue
            if c=='/' and js[i+1]=='*':
                j=js.index('*/',i)+2
                if out and (out[-1].isalnum() or out[-1] in '_$') and j<n and (js[j].isalnum() or js[j] in '_$'):out.append(' ')
                i=j;continue
            if c=='/' and (last() in RX or word() in('return','typeof','case','in','of','else','do','void')):
                j=i+1;cl=False
                while True:
                    ch=js[j]
                    if ch=='\\':j+=2;continue
                    if ch=='\n':j=-1;break
                    if ch=='[':cl=True
                    elif ch==']':cl=False
                    elif ch=='/' and not cl:break
                    j+=1
                if j>0:
                    out.append(js[i:j+1]);i=j+1;continue
            if c=='\n':
                while out and out[-1] in ' \t':out.pop()
                if out and out[-1]!='\n':out.append('\n')
                i+=1
                while i<n and js[i] in ' \t':i+=1
                continue
            if depth_stop:
                if c=='{':d+=1
                elif c=='}':
                    if d==0:return
                    d-=1
            out.append(c);i+=1
    code(False);return ''.join(out)
a0=h.index('<script>\n')+9;b0=h.rindex('</script>');raw=len(h)
h=h[:a0]+squeeze(h[a0:b0])+h[b0:]
# Chantier « jeux » : une fiche par mini-jeu (jeux/<id>.js, docs/JEUX-CONTRAT.md §1) : toutes les fiches sont collées (ordre alphabétique) dans leur propre <script>, puis, pour chaque fiche, le fichier de jeu qu'elle nomme (`fichier`), tel quel
# dans son propre <script> (une seule variable globale : IleDesCinq, DernierToit…), avant le script du lobby. Nouvelle version d'un jeu = remplacer son fichier (ile/ile-pour-lobby.js, dt/dt-pour-lobby.js).
# Ids des balises : `fiche-<id>` pour une fiche ; <id> du jeu pour son fichier, sauf Dernier Toit qui garde `dt` (les tests s'y tiennent : tests/shotjeux.js et outils/mk3d.py remplacent le bloc `ile`).
fiches=[];jeux_coll=[]
for f in sorted(os.listdir('jeux')) if os.path.isdir('jeux') else []:
    if not f.endswith('.js'):continue
    src=lire('jeux/'+f)
    assert '</script' not in src.lower(),'jeux/'+f+' contient une balise de fin de script'
    if subprocess.run(['node','--check','jeux/'+f],capture_output=True).returncode!=0:sys.exit('  ! jeux/'+f+' : erreur de syntaxe')
    mid=re.search(r"^\s*id:\s*['\"]([a-z][a-z0-9]*)['\"]",src,re.M);mfi=re.search(r"^\s*fichier:\s*['\"]([^'\"]+)['\"]",src,re.M)
    assert mid,'jeux/'+f+' : pas de champ id'
    fiches.append('<script id="fiche-'+mid.group(1)+'">\n'+strip(src).strip()+'\n</script>\n')
    if mfi:jeux_coll.append((mid.group(1),mfi.group(1)))
for fid,fp in jeux_coll:
    code=lire(fp)
    assert '</script' not in code.lower(),fp+' contient une balise de fin de script'
    fiches.append('<script id="'+('dt' if fid=='toit' else fid)+'">\n'+code.rstrip('\n')+'\n</script>\n')
# (îles d'essai) src/interface/bascule.js dans son propre <script>, avant les jeux et le lobby : il termine un changement d'île coupé avant que quiconque lise sa sauvegarde
_bascule=lire('src/interface/bascule.js');assert '</script' not in _bascule.lower()
fiches.insert(0,'<script id="bascule">\n'+_bascule.rstrip('\n')+'\n</script>\n')
h=h[:a0-9]+''.join(fiches)+h[a0-9:]
os.makedirs('construit',exist_ok=True)
out=sys.argv[1] if len(sys.argv)>1 else 'construit/ile-des-cinq.html'
open(out,'w').write(h)
js=h[h.index('<script>\n')+9:h.rindex('</script>')] if '<script>\n' in h else ''
open('construit/all.js','w').write(js)
print('ok',out,len(h),'octets (',raw,'avec commentaires) · modèles :',' '.join(used))
# page complète à publier : même enveloppe que celle que le serveur ajoutait aux anciennes versions (le jeu dépend de la règle [hidden])
# V12.0 : l'en-tête porte aussi ce qui fait de la page une appli à installer sur l'écran d'accueil (plein écran, nom, icône, manifeste) ; les deux fichiers liés n'existent que dans le paquet de outils/mkappli.py, ailleurs ils manquent sans gêner
ENV='<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-status-bar-style" content="black-translucent"><meta name="apple-mobile-web-app-title" content="Abtest"><meta name="theme-color" content="#0d2a37"><link rel="apple-touch-icon" href="icon-180.png"><link rel="manifest" href="manifest.webmanifest"><script>if(/^http/.test(location.protocol)&&location.pathname.slice(-1)==="/")location.replace(location.pathname+"index.html"+location.search+location.hash)</script><style>:root{color-scheme:light;box-sizing:border-box;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}html{scroll-padding-top:env(safe-area-inset-top,0px)}body{margin:0;padding:0;font:14px -apple-system,BlinkMacSystemFont,sans-serif;background:#fff;color:#000}img{max-width:100%}[hidden]:not([hidden=until-found i]){display:none!important}</style></head><body>\n'
open('construit/publie.html','w').write(ENV+h+'\n</body></html>')
