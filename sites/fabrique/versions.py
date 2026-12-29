# remet en route chaque version depuis l'historique ; film, photos et polices sont partages avec le site
import subprocess as sp,os,re
R='/home/user/abtest/ef-test/versions'
for n,c in((1,'eae7b04'),(2,'8031d6e'),(3,'c829349')):
    d=f'{R}/{n}';os.makedirs(d,exist_ok=True);T={}
    for f in('index.html','style.css','site.js','relief.js','produits.js'):T[f]=sp.check_output(['git','-C','/home/user/abtest','show',f'{c}:ef-test/{f}']).decode()
    T['style.css']=re.sub(r'url\((gothic|hanken)',r'url(../../\1',T['style.css'])+'\n#demo a{display:inline-block;padding:9px 12px;margin:-4px 0 -4px 4px;color:#f0642a;font-weight:700;pointer-events:auto}\n'
    s=T['site.js'].replace('`film-${k}.json`','`../../film-${k}.json`').replace("'ps-'",f"'ps{n}-'")
    if n==1:
        os.makedirs(d+'/v',exist_ok=True)
        for f in sp.check_output(['git','-C','/home/user/abtest','ls-tree','--name-only',c,'ef-test/v/']).decode().split():open(d+'/v/'+f.split('/')[-1],'wb').write(sp.check_output(['git','-C','/home/user/abtest','show',f'{c}:{f}']))
        s+="\n// ouvrir directement un morceau de l'accueil (page de comparaison)\naddEventListener('load',()=>{const e=['#ventes','#retrait'].includes(location.hash)&&document.querySelector(location.hash);if(e)setTimeout(()=>scrollTo(0,e.offsetTop+innerHeight*.9),350)});\n"
    else:s=s.replace('"v/','"../../v/').replace('`v/','`../../v/')
    T['site.js']=s;T['relief.js']=T['relief.js'].replace('`p/','`../../p/')
    h=T['index.html'].replace('<title>EF Test</title>',f'<title>EF Test, version {n}</title>').replace('Démo, aucune vente</p>',f'Démo, aucune vente · version {n} <a href="../">Comparer</a></p>')
    h=h.replace('<script src="produits.js">',f"<script>{{const l=new URLSearchParams(location.search).get('lieu');if(l)try{{l==='0'?localStorage.removeItem('ps{n}-lieu'):localStorage.setItem('ps{n}-lieu',JSON.stringify(l))}}catch{{}}}}if(location.search.includes('panier')&&(localStorage.getItem('ps{n}-panier')||'{{}}')==='{{}}'){{localStorage.setItem('ps{n}-panier','{{\"cali-x\":3,\"dry-ice-x\":2}}')}}if(location.search.includes('panier')&&location.hash!=='#retrait')addEventListener('load',()=>setTimeout(()=>document.querySelector('#bpanier').click(),500))</script><script src=\"produits.js\">")
    T['index.html']=h
    for f,x in T.items():open(f'{d}/{f}','w').write(x)
    print(n,re.findall(r'[`"\'(](?:v|p|film)[/-][^`"\']{0,14}',s+T['relief.js']+h)[:4],h.count('Comparer'))
