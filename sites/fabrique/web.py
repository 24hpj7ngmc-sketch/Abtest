# images du film : halo doux, vignette, WebP
import glob,os,numpy as np
from PIL import Image,ImageFilter
os.makedirs('/tmp/film/app/f',exist_ok=True)
for f in sorted(glob.glob('/tmp/film/f/*.png')):
    o='/tmp/film/app/f/'+os.path.basename(f)[:3]+'.webp'
    if os.path.exists(o) or os.path.getsize(f)<1000: continue
    a=np.asarray(Image.open(f).convert('RGB')).astype('float32')/255; hl=Image.fromarray((np.clip(a-.5,0,1)*2*255).astype('uint8'))
    for r,k in((6,.12),(30,.10)): a=1-(1-a)*(1-np.asarray(hl.filter(ImageFilter.GaussianBlur(r))).astype('float32')/255*k)
    Image.fromarray((np.clip(a,0,1)*255+.5).astype('uint8')).save(o,quality=72,method=6)
