# détourage, taille commune, et carte de relief (pour rééclairer la vraie photo en violet)
import json,sys,numpy as np
from PIL import Image,ImageFilter,ImageDraw
from concurrent.futures import ProcessPoolExecutor as X
OUT='/tmp/film/app/p/'
import os; os.makedirs(OUT,exist_ok=True)
def bl(a,r): return np.asarray(Image.fromarray(np.clip(a*255,0,255).astype('uint8')).filter(ImageFilter.GaussianBlur(r))).astype(float)/255
def go(p):
    im=Image.open('/tmp/film/prod/'+p['id']+'.src').convert('RGBA'); im.thumbnail((1000,1000)); a=np.asarray(im).astype(float)/255; rgb,al=a[...,:3],a[...,3]
    if al.mean()>.6 and al.min()<.5: rgb=rgb*al[...,None]+(1-al[...,None]); al=al*0+1
    how='alpha'
    if al.mean()>.9:                                     # fond blanc : on part des bords
        how='blanc'; dist=np.abs(1-rgb).max(2); m=Image.fromarray(((dist<.07)*255).astype('uint8')); m=ImageDraw.Draw(m) and m
        w,h=m.size
        for x in range(0,w,20):
            for y in(0,h-1):
                if m.getpixel((x,y))==255: ImageDraw.floodfill(m,(x,y),128)
        for y in range(0,h,20):
            for x in(0,w-1):
                if m.getpixel((x,y))==255: ImageDraw.floodfill(m,(x,y),128)
        fond=(np.asarray(m)==128)
        from scipy import ndimage as nd
        sat=rgb.max(2)-rgb.min(2); g_=p['id'] in('purple-gaz','wedding-cake-hct'); pale=(rgb.min(2)>(.34 if g_ else .72))&(sat<(.10 if g_ else .07)); L_,n_=nd.label(nd.binary_opening(pale|fond,iterations=2)); b_=np.bincount(L_.ravel()); b_[0]=0
        fond=fond|(nd.binary_dilation(np.isin(L_,np.where(b_>260)[0]),iterations=2)&(rgb.min(2)>(.3 if g_ else .55))&(sat<(.16 if g_ else .12))); fond=fond.astype(float); f2=np.asarray(Image.fromarray((fond*255).astype('uint8')).filter(ImageFilter.MaxFilter(3))).astype(float)/255
        al=1-bl(f2,.8); al=np.clip((al-.25)/.6,0,1)
    # garder les gros morceaux (retire titres et poussières)
    from scipy import ndimage as nd
    h,w=al.shape; L,n=nd.label(al>.5); s=np.bincount(L.ravel()); s[0]=0; keep=np.isin(L,np.where(s>s.max()*.16)[0])
    k=bl(keep.astype(float),2.5); al=al*np.clip(k*3,0,1)
    ys,xs=np.where(al>.3); y0,y1,x0,x1=ys.min(),ys.max(),xs.min(),xs.max(); q=8
    y0=max(0,y0-q);x0=max(0,x0-q); y1=min(h,y1+q); x1=min(w,x1+q)
    rgb,al=rgb[y0:y1,x0:x1],al[y0:y1,x0:x1]
    # bord blanc : on tire la couleur vers l'intérieur
    if how=='blanc':
        ins=(al>.97)[...,None].astype(float); num=np.dstack([bl(rgb[...,c]*ins[...,0],3) for c in range(3)]); den=bl(ins[...,0],3)[...,None]+1e-3
        rgb=np.where(al[...,None]>.97,rgb,np.clip(num/den,0,1))
    lum=rgb@[.3,.6,.1]; hh=al*0
    for r,c in((60,.9),(28,.55),(12,.3)): hh+=c*bl(al,r)*al
    hh+=.10*(lum-bl(lum,14))+.05*bl(lum,1.2)
    gy,gx=np.gradient(bl(np.clip(hh/2,0,1),1.0)*2); s_=26; n_=np.dstack([-gx*s_,gy*s_,np.ones_like(gx)]); n_/=np.linalg.norm(n_,axis=2,keepdims=True)
    A=(al*255).astype('uint8'); I=Image.fromarray(np.dstack([(rgb*255).astype('uint8'),A])); N=Image.fromarray(((n_*.5+.5)*255).astype('uint8'))
    sz=720; sc=sz/max(I.size); T=(round(I.width*sc),round(I.height*sc)); I=I.resize(T,3); N=N.resize(T,3)
    C=Image.new('RGBA',(sz,sz)); C.paste(I,((sz-T[0])//2,(sz-T[1])//2)); M=Image.new('RGB',(sz,sz),(128,128,255)); M.paste(N,((sz-T[0])//2,(sz-T[1])//2))
    C.save(OUT+p['id']+'.webp',quality=82); M.save(OUT+p['id']+'-n.webp',quality=78)
    return p['id'],how
P=[p for p in json.load(open('/tmp/film/prod.json')) if p['prix']]
if __name__=='__main__':
    with X(3) as e: print(list(e.map(go,P)))
    S=Image.new('RGB',(9*220,3*220),(20,14,26))
    for i,p in enumerate(P): im=Image.open(OUT+p['id']+'.webp').resize((216,216)); S.paste(im,(i%9*220,i//9*220),im)
    S.save('/tmp/film/c.png')
