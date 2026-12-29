# finition photo : halo doux, vignette, grain
import sys,numpy as np
from PIL import Image,ImageFilter
a=np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(float)/255; h,w,_=a.shape
hl=Image.fromarray((np.clip(a-.55,0,1)/.45*255).astype('uint8'))
for r,k in((w/110,.10),(w/22,.08)): b=np.asarray(hl.filter(ImageFilter.GaussianBlur(r))).astype(float)/255; a=1-(1-a)*(1-b*k)
y,x=np.mgrid[0:h,0:w]; d=((x/w-.45)**2*1.1+(y/h-.42)**2*1.6); a*=np.clip(1.06-d*.9,0,1)[...,None]
g=np.random.default_rng(3).normal(0,1,(h,w)); g=(g*2+np.roll(g,1,0)+np.roll(g,1,1)+np.roll(g,(1,1),(0,1)))/2.65
l=a.mean(2); a+=(g*.016*(.35+1.3*np.sqrt(np.clip(l,0,1))*(1-l)))[...,None]
Image.fromarray((np.clip(a,0,1)*255+.5).astype('uint8')).save(sys.argv[2])
