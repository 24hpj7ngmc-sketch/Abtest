import os,json,time,sys
from urllib.parse import urlparse
import pyarrow.fs as fs, pyarrow.dataset as ds, pyarrow.compute as pc, shapely
from concurrent.futures import ThreadPoolExecutor
ca=os.path.expanduser('~/.ccr/ca-bundle.crt')
kw={}
p=os.environ.get('HTTPS_PROXY') or os.environ.get('https_proxy')
if p: kw['proxy_options']=p
S=fs.S3FileSystem(anonymous=True,region='us-west-2',tls_ca_file_path=ca,**kw)
b=(-3.36,47.715,-3.18,47.89)
F=lambda n:pc.field('bbox',n)
flt=(F('xmin')<b[2])&(F('xmax')>b[0])&(F('ymin')<b[3])&(F('ymax')>b[1])
def go(a):
  th,ty=a;t=time.time()
  d=ds.dataset(f'overturemaps-us-west-2/release/2026-12-16.0/theme={th}/type={ty}/',filesystem=S,format='parquet')
  cols=[c for c in d.schema.names if c in('id','geometry','height','num_floors','class','subtype','names','roof_shape','categories','road_flags','level','is_bridge','source_tags')]
  T=d.to_table(filter=flt,columns=cols).to_pylist()
  for r in T:
    r['geometry']=shapely.geometry.mapping(shapely.from_wkb(r['geometry']))
    r['n']=(r.pop('names',None) or {}).get('primary')
    if 'categories' in r: r['class']=(r.pop('categories') or {}).get('primary')
  json.dump(T,open(f'/tmp/h/zone/{ty}.json','w'),default=str)
  print(ty,len(T),round(time.time()-t),flush=True)
A=[('divisions','division'),('buildings','building'),('transportation','segment'),('base','water'),('base','land_use'),('base','land'),('base','land_cover')]
def g(a):
  try: go(a)
  except Exception as e: print(a,repr(e)[:400],flush=True)
with ThreadPoolExecutor(7) as x: list(x.map(g,A))
