# page de comparaison : une ligne par morceau, une colonne par version
import subprocess as sp,os
R='/home/user/abtest/ef-test/versions/';FF='/tmp/film/venv/lib/python3.13/site-packages/imageio_ffmpeg/binaries/ffmpeg-linux-x86_64-v9.0.2'
VER=[(1,'Le film au doigt','1/'),(2,'Le menu géant','2/'),(3,"Boutique d'abord",'3/')]
L=[('accueil',"L'accueil",[("Le film avance avec ton doigt",'1/'),("Le film joue seul derrière le menu",'2/'),("On choisit sa ville, puis le menu",'3/?lieu=0')]),
('menu','Le menu',[("Une petite barre en haut",'1/'),("Un mot, et on plonge dans la fleur",'2/'),("Les mots se déplient en rayons",'3/?lieu=Lorient')]),
('rayon','Les rayons',[("Deux par ligne, sur fond noir",'1/#fleurs'),("Des étagères qui s'allument",'2/#fleurs'),("Étagères, avec Fleurs + et CBD à part",'3/?lieu=Lorient#fleurs')]),
('ventes','Les ventes',[("Le produit éclate en morceaux",'1/#ventes'),("Une vitrine éclairée par produit",'2/#ventes'),("Comme la 2, avec les étapes",'3/?lieu=Lorient#ventes')]),
('produit','La page produit',[("Son nom en géant violet derrière",'1/#p-cali-x'),("Il vole de l'étagère à la vitrine",'2/#p-cali-x'),("Comme la 2, avec les étapes",'3/?lieu=Lorient#p-cali-x')]),
('commande','La commande',[("Un panier qui s'ouvre sur le côté",'1/?panier#fleurs'),("Le même panier",'2/?panier#fleurs'),("Une page de retrait, avec QR code",'3/?lieu=Lorient&amp;panier#retrait')])]
Q={'accueil-1':.3,'menu-3':.5,'ventes-1':.12,'produit-1':.5,'produit-2':.55,'produit-3':.55,'commande-3':.05}
for r,_,_ in L:
    for v in(1,2,3):
        f=R+f'clips/{r}-{v}';d=[l for l in sp.run([FF,'-i',f+'.mp4'],capture_output=True,text=True).stderr.split('\n') if 'Duration' in l][0].split('Duration: ')[1][:11].split(':');t=float(d[2])*Q.get(f'{r}-{v}',.85 if r!='accueil' else .6)
        sp.run([FF,'-y','-loglevel','error','-ss',str(t),'-i',f+'.mp4','-frames:v','1','-q:v','5',f+'.jpg'])
cel=lambda r,n,v,t,u:f'<a class="cel" href="{u}" aria-label="{n}, version {v} : {t}. Ouvrir"><div class="v"><video src="clips/{r}-{v}.mp4" poster="clips/{r}-{v}.jpg" muted loop playsinline preload="none" width="360" height="720"></video><b>{v}</b></div><span>{t}</span></a>'
H=f'''<!DOCTYPE html>
<html lang="fr"><head><meta charset="utf-8"><title>EF Test, les versions côte à côte</title><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">
<style>
@font-face{{font-family:Gothic;src:url(../gothic.woff2);font-stretch:75% 100%;font-display:swap}}@font-face{{font-family:Hanken;src:url(../hanken.woff2);font-weight:400 700;font-display:swap}}
:root{{color-scheme:dark;--n:{len(VER)};--g:max(4vw,14px);--e:clamp(8px,1.6vw,28px)}}*{{box-sizing:border-box;min-width:0}}body{{margin:0;background:#060408;color:#efeae2;font:17px/1.4 Hanken,system-ui,sans-serif;-webkit-tap-highlight-color:transparent}}
h1,h2,b{{font-family:Gothic,Impact,sans-serif;font-weight:400;text-transform:uppercase;line-height:.92;margin:0}}a{{color:inherit;text-decoration:none}}:focus-visible{{outline:3px solid #f0642a;outline-offset:3px}}
.large{{max-width:1320px;margin:auto}}header{{padding:34px var(--g) 22px}}h1{{font-size:clamp(58px,17vw,150px)}}header p{{margin:14px 0 0;max-width:34em;color:#c4bccd}}
.rang{{display:grid;grid-template-columns:repeat(var(--n),minmax(104px,1fr));gap:var(--e);padding:0 var(--g)}}
#tetes{{position:sticky;top:0;z-index:5;background:#060408;border-bottom:1px solid #ffffff2e}}#tetes .rang{{padding-top:calc(8px + env(safe-area-inset-top,0px));padding-bottom:8px}}#tetes a{{display:flex;align-items:center;gap:8px;min-height:48px;font-size:14px;line-height:1.12;font-weight:600}}#tetes b{{font-size:46px;color:#f0642a}}
section{{padding:34px 0 8px}}h2{{font-size:clamp(44px,12vw,92px);padding:0 var(--g) 14px}}
.cel{{display:block;position:relative}}.cel video{{display:block;width:100%;height:auto;aspect-ratio:1/2;background:#120d18;object-fit:cover}}.cel .v{{display:block;position:relative}}.cel b{{position:absolute;left:0;bottom:0;background:#f0642a;color:#0a0710;font-size:24px;padding:5px 9px 3px}}.cel span{{display:block;margin-top:8px;font-size:14px;line-height:1.25;color:#d5cede}}.cel:active video{{opacity:.7}}
@media(min-width:760px){{.cel span{{font-size:18px}}#tetes a{{font-size:19px}}.cel b{{font-size:40px;padding:8px 14px 5px}}}}@media(hover:hover){{.cel:hover span,#tetes a:hover{{color:#f0642a}}}}
footer{{padding:44px var(--g) 60px}}footer p{{margin:0;font-size:clamp(24px,6vw,44px);line-height:1.15;font-weight:600;letter-spacing:-.02em;max-width:20em}}footer small{{display:block;margin-top:22px;color:#a79fb0;font-size:14px}}
</style></head><body><div class="large"><header><h1>Trois versions, côte à côte</h1><p>Chaque ligne montre un morceau du site. Touche une image pour ouvrir cette version en vrai, à cet endroit.</p></header></div>
<div id="tetes"><div class="large"><div class="rang">{''.join(f'<a href="{u}" aria-label="Ouvrir la version {v}, {t}"><b>{v}</b>{t}</a>' for v,t,u in VER)}</div></div></div>
<main class="large">{''.join(f'<section id="{r}"><h2>{n}</h2><div class="rang">'+''.join(cel(r,n,v+1,*x) for v,x in enumerate(c))+'</div></section>' for r,n,c in L)}</main>
<footer class="large"><p>Tu veux mélanger ? <a href="../../sites/" style="color:#f0642a;font-weight:700;display:inline-block;padding:10px 0">Ouvrir l'Atelier des sites</a></p><small>Démo, aucune vente. La version 3 est celle en ligne en ce moment.</small></footer>
<script>
// seules les lignes visibles jouent, les trois ensemble depuis le début
const calme=matchMedia('(prefers-reduced-motion:reduce)').matches;
if(!calme){{const o=new IntersectionObserver(L=>L.forEach(x=>{{for(const v of x.target.querySelectorAll('video'))if(x.isIntersecting){{v.currentTime=0;v.play().catch(()=>{{}})}}else v.pause()}}),{{threshold:.25}});document.querySelectorAll('section').forEach(s=>o.observe(s))}}
</script></body></html>'''
open(R+'index.html','w').write(H)
