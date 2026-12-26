# Le paysage autour de la ville : relief, vue d'en haut peinte (jpg), maisons lointaines.
import json,math,random,base64,io,numpy as np,shapely
from PIL import Image,ImageDraw,ImageFilter
from shapely.geometry import shape,box,Point,Polygon
from shapely.ops import unary_union
from shapely import STRtree
random.seed(5);rng=np.random.default_rng(5)
k=111320*math.cos(math.radians(47.804))
def T(g): return shapely.transform(shape(g),lambda a:np.c_[(a[:,0]+3.2785)*k,-(a[:,1]-47.804)*110950])
L=lambda n:json.load(open(f'/tmp/h/loin/{n}.json'))
R=2400;ZM=box(-R,-R,R,R);INT=box(-490,-490,485,695)   # zone fine = plan
D=json.loads(open('/home/user/abtest/dessin/modeles/hennebont/hennebont-plan.js').read().split('() => (',1)[1].rsplit(');',1)[0])
INT=box(D['x0'],D['z0'],D['x1'],D['z1'])
n=2**13*256
G=np.vstack([np.hstack([np.asarray(Image.open(f'/tmp/h/loin/t_{x}_{y}.png').convert('RGB')).astype(float) for x in range(4019,4024)]) for y in range(2852,2857)])
H0=G[...,0]*256+G[...,1]+G[...,2]/256-32768
def alt(X,Z):
  lo=-3.2785+X/k;la=47.804-Z/110950
  px=(lo+180)/360*n-4019*256;py=(1-np.arcsinh(np.tan(np.radians(la)))/math.pi)/2*n-2852*256
  i=np.clip(py.astype(int),0,H0.shape[0]-2);j=np.clip(px.astype(int),0,H0.shape[1]-2);a,b=py-i,px-j
  return H0[i,j]*(1-a)*(1-b)+H0[i+1,j]*a*(1-b)+H0[i,j+1]*(1-a)*b+H0[i+1,j+1]*a*b
eau=unary_union([T(w['geometry']).buffer(0).intersection(ZM) for w in L('water') if w['geometry']['type'] in('Polygon','MultiPolygon') and w['subtype'] in('ocean','river','pond','lake','water')])
bois=unary_union([T(r['geometry']).buffer(0).intersection(ZM) for r in L('land') if r['subtype']=='forest' and 'olygon' in r['geometry']['type']]+[T(r['geometry']).buffer(0).intersection(ZM) for r in L('land_cover') if r['subtype']=='forest']).difference(eau)
# relief : des lignes tous les 30 m, calées sur le bord de la zone fine
hp=np.array(D['H']).reshape(D['nz']+1,D['nx']+1)/10
def hz(x,z):
  u=np.clip((x-D['x0'])/D['pas'],0,D['nx']-1e-6);v=np.clip((z-D['z0'])/D['pas'],0,D['nz']-1e-6);i=v.astype(int);j=u.astype(int);a=v-i;b=u-j
  return hp[i,j]*(1-a)*(1-b)+hp[i+1,j]*a*(1-b)+hp[i,j+1]*(1-a)*b+hp[i+1,j+1]*a*b
def lignes(a,b,n):
  o=list(np.arange(a,-R,-30))[::-1]+[a+26*i for i in range(1,math.ceil(n/2)) if a+26*i<b]+list(np.arange(b,R,30));o[0]=-R;o[-1]=R;return [float(v) for v in o]
xs=lignes(D['x0'],D['x1'],D['nx']);zs=lignes(D['z0'],D['z1'],D['nz'])
XX,ZZ=np.meshgrid(np.array(xs),np.array(zs));NX,NZ=len(xs),len(zs)
A=np.maximum(sum(alt(XX+a,ZZ+b) for a in(-12,0,12) for b in(-12,0,12))/9,3.4)
shapely.prepare(eau);shapely.prepare(bois)
pts=shapely.points(XX,ZZ);de=shapely.distance(pts,eau);fb=shapely.contains(bois,pts)
dx=np.maximum(np.maximum(D['x0']-XX,XX-D['x1']),0);dz=np.maximum(np.maximum(D['z0']-ZZ,ZZ-D['z1']),0);d=np.hypot(dx,dz)
t=np.clip(d/90,0,1);A=A*t+hz(XX,ZZ)*(1-t)
A=np.where((de<16)&(d>0),0.2-2*(de<=0),A)
def ha(x,z):
  j=max(0,min(NX-2,int(np.searchsorted(xs,x))-1));i=max(0,min(NZ-2,int(np.searchsorted(zs,z))-1));return max(3.4,float(np.median(A[i:i+2,j:j+2])))
E1=[]
for p in getattr(eau.difference(INT),'geoms',[eau.difference(INT)]):
  if p.geom_type!='Polygon' or p.area<30: continue
  for q3 in shapely.constrained_delaunay_triangles(p.simplify(1)).geoms: E1+=[round(v) for c in list(q3.exterior.coords)[:3] for v in c]
# vue d'en haut : 2048 px, vue 4800 m
S=2048;q=lambda p:((p[0]+R)/(2*R)*S,(p[1]+R)/(2*R)*S)
im=Image.new('RGB',(S,S),(122,138,84));d2=ImageDraw.Draw(im)
def peint(g,c,dr=d2):
  for h in getattr(g,'geoms',[g]):
    if h.geom_type=='Polygon' and not h.is_empty: dr.polygon([q(p) for p in h.exterior.coords],fill=c)
    elif hasattr(h,'geoms'): peint(h,c,dr)
# bocage : parcelles de Voronoï
pv=shapely.multipoints(rng.uniform(-R,R,(620,2)))
CH=[(134,148,86),(118,140,74),(150,152,96),(158,144,98),(104,130,70),(141,133,92),(126,146,80)]
cells=list(shapely.voronoi_polygons(pv,extend_to=ZM).geoms)
for c in cells: peint(c.intersection(ZM),CH[int(rng.integers(len(CH)))])
for c in cells:
  for h in [c.intersection(ZM)]:
    if h.geom_type=='Polygon': d2.line([q(p) for p in h.exterior.coords],fill=(62,82,44),width=2)
for r in L('land_use'):
  if r['geometry']['type']!='Polygon': continue
  c={'residential':(132,140,98),'industrial':(150,148,140),'retail':(150,148,140),'commercial':(150,148,140),'grass':(124,146,78),'park':(116,140,74),'pitch':(110,146,74),'cemetery':(160,158,146),'railway':(128,118,106)}.get(r['class'])
  if c: peint(T(r['geometry']).intersection(ZM),c)
peint(bois,(58,80,42))
B=[T(r['geometry']).buffer(0) for r in L('building')];hs=[r['height'] for r in L('building')]
for r in L('infrastructure') if False else []: pass
la={'trunk':20,'motorway':20,'primary':10,'secondary':8,'tertiary':7,'residential':6,'unclassified':6,'service':4}
for r in L('segment'):
  g=T(r['geometry']);w=la.get(r['class'],2.4)
  if r['subtype']=='road':
    for h in getattr(g,'geoms',[g]): d2.line([q(p) for p in h.coords],fill=(104,104,104) if w>3 else (150,138,112),width=max(1,round(w*S/(2*R))),joint='curve')
  if r['subtype']=='rail':
    for h in getattr(g,'geoms',[g]): d2.line([q(p) for p in h.coords],fill=(112,100,90),width=3)
peint(eau.buffer(4),(128,120,96));peint(eau,(58,76,72))
a=np.asarray(im).astype(float)
no=sum(np.asarray(Image.fromarray((rng.random((s,s))*255).astype('uint8')).resize((S,S),3)).astype(float)/255-.5 for s in(40,160,600,2048))
a=np.clip(a*(1+no[...,None]*.16),0,255).astype('uint8')
im=Image.fromarray(a);b=io.BytesIO();im.save(b,'JPEG',quality=80);im.save('/tmp/h/loin/vue.jpg',quality=80)
# maisons lointaines : cx cz l w angle h
ba=[]
shapely.prepare(INT)
for g,h in zip(B,hs):
  if g.is_empty or g.area<28 or not ZM.buffer(-20).contains(g) or g.intersects(INT): continue
  m=g.minimum_rotated_rectangle;c=list(m.exterior.coords);l=math.dist(c[0],c[1]);w=math.dist(c[1],c[2]);an=math.atan2(c[1][1]-c[0][1],c[1][0]-c[0][0])
  if l<w: l,w=w,l;an+=math.pi/2
  f=math.sqrt(g.area/m.area)
  e=h if h else (5 if g.area<220 else 6.5)
  cx,cz=m.centroid.x,m.centroid.y
  y=float(alt(np.array([cx]),np.array([cz]))[0])
  # le sol peint : hauteur de la grille, sans le bois
  y=ha(cx,cz)
  ba+= [round(cx),round(cz),round(l*f*10),round(w*f*10),round(an*100),round(min(max(e,3),14)*10),round(y*10)]
# arbres lointains (lisières et bois) : x z
ar=[]
ei=eau.buffer(6);shapely.prepare(ei);W=box(-1500,-1500,1500,1600)
for g in getattr(bois.intersection(W).difference(INT),'geoms',[]):
  if g.geom_type!='Polygon':continue
  x0,z0,x1,z1=g.bounds;nn=int((x1-x0)*(z1-z0)/420)
  if not nn: continue
  p=rng.uniform((x0,z0),(x1,z1),(nn,2));o=shapely.contains_xy(g,p[:,0],p[:,1])
  for x,z in p[o]:
    if not ei.contains(Point(x,z)): ar+=[round(float(x)),round(float(z))]
for c in cells:
  h=c.intersection(W).difference(INT)
  if h.geom_type!='Polygon' or h.is_empty: continue
  l=h.exterior
  for s in np.arange(0,l.length/2,17):
    p=l.interpolate(s+random.random()*6)
    if random.random()<.55 and not ei.contains(p) and not INT.contains(p): ar+=[round(p.x),round(p.y)]
print('maisons',len(ba)//7,'arbres',len(ar)//2,'jpg Ko',len(b.getvalue())//1024)
out=dict(R=R,xs=xs,zs=zs,eau=E1,H=[round(float(v)*10) for v in A.ravel()],bat=ba,arb=ar,vue='data:image/jpeg;base64,'+base64.b64encode(b.getvalue()).decode())
open('/home/user/abtest/dessin/modeles/hennebont/vivante/loin.js','w').write('// Le paysage autour de la ville (fabriqué par plan/loin.py) : relief, vue d’en haut peinte, maisons et arbres lointains. © contributeurs d’OpenStreetMap.\nvar LOIN='+json.dumps(out,separators=(',',':'))+';\n')
