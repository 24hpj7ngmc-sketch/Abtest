#!/usr/bin/env python3
# Télécharge les extraits d'Overture Maps autour de Hennebont : python3 telecharger.py <dossier>   (pip install pyarrow shapely)
import os,json,sys,time
import pyarrow.fs as fs,pyarrow.dataset as ds,pyarrow.compute as pc,shapely
from concurrent.futures import ThreadPoolExecutor
kw={}
p=os.environ.get('HTTPS_PROXY') or os.environ.get('https_proxy')
if p: kw['proxy_options']=p
S=fs.S3FileSystem(anonymous=True,region='us-west-2',**kw)
b=(-3.335,47.722,-3.19,47.872)  # la zone de livraison et sa marge
F=lambda n:pc.field('bbox',n)
flt=(F('xmin')<b[2])&(F('xmax')>b[0])&(F('ymin')<b[3])&(F('ymax')>b[1])
def go(a):
  th,ty=a;t=time.time()
  try:
    d=ds.dataset(f'overturemaps-us-west-2/release/2026-12-16.0/theme={th}/type={ty}/',filesystem=S,format='parquet')
    cols=[c for c in d.schema.names if c in('id','geometry','height','num_floors','class','subtype','names','categories','connectors','access_restrictions','addresses','number','street')]
    T=d.to_table(filter=flt,columns=cols).to_pylist()
    for r in T:
      r['geometry']=shapely.geometry.mapping(shapely.from_wkb(r['geometry']))
      r['n']=(r.pop('names',None) or {}).get('primary')
      if 'categories' in r: r['class']=(r.pop('categories') or {}).get('primary')
    json.dump(T,open(os.path.join(sys.argv[1],ty+'.json'),'w'),default=str)
    print(ty,len(T),round(time.time()-t),flush=True)
  except Exception as e: print(a,repr(e)[:300],flush=True)
A=[('buildings','building'),('transportation','segment'),('base','water'),('base','land_use'),('base','land'),('places','place')]
with ThreadPoolExecutor(3) as x: list(x.map(go,A))
