# vignettes des etageres : photo naturelle, eclairee d'en haut, coupee au plus juste pour se poser sur l'etagere
import json,re,glob,os,sys
import numpy as np
from PIL import Image
R=sys.argv[1]; B={}
for f in sorted(glob.glob(R+'/p/*.webp')):
    i=os.path.basename(f)[:-5]
    if i.endswith('-n'): continue
    a=np.asarray(Image.open(f).convert('RGBA')).astype(float)/255; n=np.asarray(Image.open(f[:-5]+'-n.webp').convert('RGB').resize((a.shape[1],a.shape[0]))).astype(float)/127.5-1
    n/=np.linalg.norm(n,axis=2,keepdims=True)+1e-6; m=a[...,3]>.35
    ys=np.where(m.sum(1)>a.shape[1]*.012)[0]; xs=np.where(m.sum(0)>a.shape[0]*.012)[0]; y0,y1,x0,x1=ys[0],ys[-1]+1,xs[0],xs[-1]+1
    H,W=m.shape; B[i]=[round(x0/W,3),round(y0/H,3),round(x1/W,3),round(y1/H,3)]
    c=a[...,:3]**2.2; L=np.array([.12,.72,.68]);d=np.clip((n*L).sum(2),0,1); bord=np.clip(1-n[...,2],0,1)**1.5*np.clip(n[...,1]*.8+.2,0,1)
    yy=np.linspace(0,1,H)[:,None]; bas=1-.38*np.clip((yy-y0/H)/max((y1-y0)/H,.01),0,1)**1.6
    o=c*(.30+1.25*d[...,None])*bas[...,None]*1.25+bord[...,None]*np.array([.50,.34,.95])*.55*(1-yy[...,None]*.6)
    o=np.clip(o/(1+o*.22),0,1)**(1/2.2); im=Image.fromarray((np.dstack([o,a[...,3]])*255).astype('uint8')).crop((x0,y0,x1,y1))
    k=320/max(im.size); im=im.resize((round(im.width*k),round(im.height*k)),Image.LANCZOS); im.save(R+'/v/'+i+'.webp',quality=80,method=6)
s=open(R+'/produits.js').read()
for i,b in B.items(): s=re.sub(r'\{"id": "%s",( "b": \[[^\]]*\],)?'%re.escape(i),lambda _:'{"id": "%s", "b": %s,'%(i,json.dumps(b)),s)
open(R+'/produits.js','w').write(s); print(len(B),sum(os.path.getsize(x) for x in glob.glob(R+'/v/*'))//1024,'Ko')
L=[Image.open(R+'/v/'+i+'.webp').convert('RGBA') for i in B]; S=Image.new('RGBA',(9*200,3*200),(20,16,26,255))
for k,x in enumerate(L): x.thumbnail((190,190)); S.paste(x,(k%9*200+5,k//9*200+195-x.height),x)
S.convert('RGB').save('/tmp/film/vg.png')
