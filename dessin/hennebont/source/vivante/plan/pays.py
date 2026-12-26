# Le pays autour de la ville : la zone de livraison et sa marge, en morceaux de 800 m chargés selon la position.
#   python3 pays.py   (extraits : get4.py dans /tmp/h/zone, relief terrarium z13 t_<x>_<y>.png, contour de la zone zone.json en mètres : gardé hors du dépôt)
# Sorties : ../loin.js (relief, eau et vue d'en haut de tout le pays) et ../../../morceaux/<i>_<j>.js (vue fine, maisons, rues, arbres). © contributeurs d’OpenStreetMap (Overture Maps, ODbL).
import json,math,base64,io,os,glob,numpy as np,shapely
from PIL import Image,ImageDraw
from shapely.geometry import shape,box,Point,Polygon
from shapely.ops import unary_union,substring
from shapely import STRtree
E='/tmp/h/zone/';ICI=os.path.dirname(os.path.abspath(__file__));SORTIE=ICI+'/../../../morceaux/'
rng=np.random.default_rng(5);k=111320*math.cos(math.radians(47.804))
def T(g): return shapely.transform(shape(g) if isinstance(g,dict) else g,lambda a:np.c_[(a[:,0]+3.2785)*k,-(a[:,1]-47.804)*110950])
L=lambda n:json.load(open(f'{E}{n}.json'))
X0,Z0,NI,NJ,C=-4000,-7200,13,20,800;X1,Z1=X0+NI*C,Z0+NJ*C;ZM=box(X0,Z0,X1,Z1)
D=json.loads(open(ICI+'/../../hennebont-plan.js').read().split('() => (',1)[1].rsplit(');',1)[0]);INT=box(D['x0'],D['z0'],D['x1'],D['z1'])
large=unary_union([Polygon(L('zone')).buffer(900),Point(2970,4480).buffer(900)]);shapely.prepare(large) # la marge : 900 m, et tout le bourg de Kervignac
MO=[(i,j) for i in range(NI) for j in range(NJ) if large.intersects(box(X0+i*C,Z0+j*C,X0+i*C+C,Z0+j*C+C))]
# le relief
n=2**21;F={tuple(map(int,f[:-4].split('_')[-2:])):f for f in glob.glob(E+'t_*.png')};tx=sorted({a for a,_ in F});ty=sorted({b for _,b in F})
G=np.vstack([np.hstack([np.asarray(Image.open(F[x,y]).convert('RGB')).astype(float) for x in tx]) for y in ty]);G=G[...,0]*256+G[...,1]+G[...,2]/256-32768
def alt(X,Z):
  lo=-3.2785+X/k;la=47.804-Z/110950;px=(lo+180)/360*n-tx[0]*256;py=(1-np.arcsinh(np.tan(np.radians(la)))/math.pi)/2*n-ty[0]*256
  i=np.clip(py.astype(int),0,G.shape[0]-2);j=np.clip(px.astype(int),0,G.shape[1]-2);a,b=py-i,px-j
  return G[i,j]*(1-a)*(1-b)+G[i+1,j]*a*(1-b)+G[i,j+1]*(1-a)*b+G[i+1,j+1]*a*b
plan=lambda t,s:[T(r['geometry']).buffer(0).intersection(ZM) for r in L(t) if 'olygon' in r['geometry']['type'] and r['subtype'] in s]
toute=unary_union(plan('water',('ocean','river','pond','lake','water','canal','stream','reservoir')))
# l'eau au niveau de la mer : une nappe ; plus haut (étangs, Blavet en amont) : peinte sur le relief
bas=[]
for i in range(NI*2):
  for j in range(NJ*2):
    q=box(X0+i*400,Z0+j*400,X0+i*400+400,Z0+j*400+400).intersection(toute)
    if q.area<30: continue
    p=q.representative_point() if q.area<4000 else None;P=np.array([[p.x,p.y]]) if p else rng.uniform((q.bounds[0],q.bounds[1]),(q.bounds[2],q.bounds[3]),(200,2))
    if not p: P=P[shapely.contains_xy(q,P[:,0],P[:,1])]
    if len(P) and np.median(alt(P[:,0],P[:,1]))<4.5: bas.append(q)
eau=unary_union(bas).buffer(0);print('eau basse',round(eau.area/1e6,2),'km² sur',round(toute.area/1e6,2))
bois=unary_union(plan('land',('forest',))+plan('land_cover',('forest',))).difference(toute)
hp=np.array(D['H']).reshape(D['nz']+1,D['nx']+1)/10
def hz(x,z):
  u=np.clip((x-D['x0'])/D['pas'],0,D['nx']-1e-6);v=np.clip((z-D['z0'])/D['pas'],0,D['nz']-1e-6);i=v.astype(int);j=u.astype(int);a=v-i;b=u-j
  return hp[i,j]*(1-a)*(1-b)+hp[i+1,j]*a*(1-b)+hp[i,j+1]*(1-a)*b+hp[i+1,j+1]*a*b
def lignes(a,b,n,g,d):
  g2=np.linspace(g,a,round((a-g)/40)+1)[:-1];d2=np.linspace(b,d,round((d-b)/40)+1)
  return [round(float(v),2) for v in [*g2,a,*[a+26*i for i in range(1,math.ceil(n/2)) if a+26*i<b],*d2]]
xs=lignes(D['x0'],D['x1'],D['nx'],X0,X1);zs=lignes(D['z0'],D['z1'],D['nz'],Z0,Z1)
XX,ZZ=np.meshgrid(np.array(xs),np.array(zs));NX,NZ=len(xs),len(zs)
A=np.maximum(sum(alt(XX+a,ZZ+b) for a in(-12,0,12) for b in(-12,0,12))/9,3.4)
shapely.prepare(eau);de=shapely.distance(shapely.points(XX,ZZ),eau)
d=np.hypot(np.maximum(np.maximum(D['x0']-XX,XX-D['x1']),0),np.maximum(np.maximum(D['z0']-ZZ,ZZ-D['z1']),0))
t=np.clip(d/90,0,1);A=A*t+hz(XX,ZZ)*(1-t);A=np.where((de<16)&(d>0),0.2-2*(de<=0),A)
def ha(x,z):
  j=max(0,min(NX-2,int(np.searchsorted(xs,x))-1));i=max(0,min(NZ-2,int(np.searchsorted(zs,z))-1));u=(x-xs[j])/(xs[j+1]-xs[j]);v=(z-zs[i])/(zs[i+1]-zs[i])
  return max(3.2,float((A[i,j]*(1-u)+A[i,j+1]*u)*(1-v)+(A[i+1,j]*(1-u)+A[i+1,j+1]*u)*v))
E1=[]
for p in getattr(eau.difference(INT),'geoms',[eau.difference(INT)]):
  if p.geom_type=='Polygon' and p.area>30:
    for q in shapely.constrained_delaunay_triangles(p.simplify(2)).geoms: E1+=[round(v) for c in list(q.exterior.coords)[:3] for v in c]
# la vue d'en haut, 1,56 m par point
PX=512/C;W,Hh=NI*512,NJ*512;im=Image.new('RGB',(W,Hh),(122,138,84));dr=ImageDraw.Draw(im);pt=lambda c:[((x-X0)*PX,(z-Z0)*PX) for x,z in c]
def peint(g,c):
  for h in getattr(g,'geoms',[g]):
    if h.geom_type=='Polygon' and not h.is_empty: dr.polygon(pt(h.exterior.coords),fill=c)
    elif hasattr(h,'geoms'): peint(h,c)
CH=[(134,148,86),(118,140,74),(150,152,96),(158,144,98),(104,130,70),(141,133,92),(126,146,80)]
champs=list(shapely.voronoi_polygons(shapely.multipoints(rng.uniform((X0,Z0),(X1,Z1),(4400,2))),extend_to=ZM).geoms)
champs=[c.intersection(ZM) for c in champs]
for c in champs: peint(c,CH[int(rng.integers(7))])
for c in champs:
  if c.geom_type=='Polygon': dr.line(pt(c.exterior.coords),fill=(62,82,44),width=3)
U={'residential':(124,138,86),'industrial':(150,148,140),'retail':(150,148,140),'commercial':(150,148,140),'grass':(124,146,78),'park':(116,140,74),'pitch':(110,146,74),'cemetery':(160,158,146),'railway':(128,118,106)}
for r in L('land_use'):
  if r['class'] in U and 'olygon' in r['geometry']['type']: peint(T(r['geometry']).intersection(ZM),U[r['class']])
peint(bois,(58,80,42));peint(toute.buffer(4),(128,120,96));peint(toute,(58,76,72))
RU={'trunk':(0,8.5),'motorway':(0,8.5),'primary':(1,7.5),'secondary':(1,7),'tertiary':(2,6.2),'residential':(3,5.5),'living_street':(3,5),'unclassified':(3,4.8),'unknown':(3,4),'service':(3,3.6),'pedestrian':(3,4),'track':(4,2.8),'path':(4,1.6),'footway':(4,1.6),'cycleway':(4,2.2),'steps':(4,1.6),'bridleway':(4,2)}
rues=[];rails=[]
for r in L('segment'):
  g=T(r['geometry'])
  if not g.intersects(ZM): continue
  if r['subtype']=='rail': dr.line(pt(g.coords),fill=(112,100,90),width=5);rails.append(g);continue
  if r['subtype']!='road': continue
  cl,w=RU.get(r['class'],(4,2));dr.line(pt(g.coords),fill=(150,138,112) if cl==4 else (104,104,104),width=max(1,round(w*PX)),joint='curve')
  po=sorted(f['between'] or [0,1] for f in r.get('road_flags') or [] if 'is_bridge' in f['values']);s=0;bouts=[]
  for a,b in po:
    if a>s: bouts.append((s,a,0))
    bouts.append((max(a,s),b,1));s=b
  if s<1: bouts.append((s,1,0))
  for a,b,p in bouts:
    h=substring(g,a,b,normalized=True)
    if h.length>.5: rues.append((cl,w,p,h.simplify(.25)))
B=[(T(r['geometry']).buffer(0),r['height'],r['num_floors']) for r in L('building')]
B=[b for b in B if b[0].area>=24 and ZM.contains(b[0]) and not b[0].intersects(INT)]
for g,_,_ in B: peint(g,(92,96,102))
grand=np.asarray(im);br=sum(np.asarray(Image.fromarray((rng.random((s,s))*255).astype('uint8')).resize((512,512),3)).astype(float)/255-.5 for s in(10,40,512))
def salir(a,f): h,w=a.shape[:2];return np.clip(a*(1+np.tile(br,(h//512+1,w//512+1))[:h,:w,None]*f),0,255).astype('uint8')
def jpg(i,q): b=io.BytesIO();i.save(b,'JPEG',quality=q);return 'data:image/jpeg;base64,'+base64.b64encode(b.getvalue()).decode()
# les morceaux
arR=STRtree([r[3] for r in rues]);pris=STRtree([b[0] for b in B]);dans={}
for g,h,f in B: c=g.centroid;dans.setdefault((int((c.x-X0)//C),int((c.y-Z0)//C)),[]).append((g,h,f,c))
haies=[c.exterior for c in champs if c.geom_type=='Polygon'];arH=STRtree(haies)
os.makedirs(SORTIE,exist_ok=True)
for f in glob.glob(SORTIE+'*.js'): os.remove(f)
tot=[0,0,0,0]
for i,j in MO:
  ox,oz=X0+i*C,Z0+j*C;q=box(ox,oz,ox+C,oz+C);dm=lambda x,z:[round((x-ox)*10),round((z-oz)*10)];ba=[];po=[];ru=[];ar=[];r=np.random.default_rng(i*100+j)
  for g,h,f,c in dans.get((i,j),[]):
    m=g.minimum_rotated_rectangle;K=list(m.exterior.coords);l=math.dist(K[0],K[1]);w=math.dist(K[1],K[2]);an=math.atan2(K[1][1]-K[0][1],K[1][0]-K[0][0])
    if l<w: l,w,an=w,l,an+math.pi/2
    e=h or (f*2.9 if f else 2.7 if g.area<45 else 5.4 if g.area<260 else 6.5);e=min(max(e,2.4),40);y=min(ha(x,z) for x,z in K)
    if g.area>420 or w>17:
      s=g.simplify(.6);s=s.geoms[0] if hasattr(s,'geoms') else s;P=list(shapely.geometry.polygon.orient(s).exterior.coords)[:-1];po.append([round(e*10),round(y*10),*[v for a in P for v in dm(*a)]])
    else:
      s=math.sqrt(g.area/m.area);e=e if h is None else max(2.4,e-w*s*.3) # la hauteur connue est celle du faîte
      ba+=[*dm(m.centroid.x,m.centroid.y),round(l*s*10),round(w*s*10),round(an*100),round(e*10),round(y*10)]
      if g.area>60 and r.random()<.55:
        a=r.random()*6.28;x,z=c.x+math.cos(a)*(l/2+4),c.y+math.sin(a)*(l/2+4);ar.append((x,z,3+r.random()*4))
  for a in arR.query(q):
    cl,w,p,g=rues[a];g=g.difference(INT).intersection(q)
    for h in getattr(g,'geoms',[g]):
      if h.geom_type=='LineString' and h.length>.5: ru.append([cl,round(w*10),p,*[v for c in h.coords for v in dm(*c)]])
  b=bois.intersection(q)
  if b.area>200:
    P=r.uniform((ox,oz),(ox+C,oz+C),(1500,2));ar+=[(x,z,8+r.random()*6) for x,z in P[shapely.contains_xy(b,P[:,0],P[:,1])]]
  for a in arH.query(q):
    g=haies[a]
    for s in np.arange(0,g.length/2,19):
      p=g.interpolate(s+r.random()*6)
      if q.contains(p) and r.random()<.5: ar.append((p.x,p.y,6+r.random()*6))
  if ar:
    P=shapely.points([a[:2] for a in ar]);mal=np.zeros(len(ar),bool);mal[pris.query(P,'dwithin',2.5)[0]]=1;mal[arR.query(P,'dwithin',4.5)[0]]=1
    mal|=shapely.dwithin(P,toute,3)|shapely.contains(INT,P);ar=[a for a,m in zip(ar,mal) if not m]
  ch=dict(v=jpg(Image.fromarray(salir(grand[j*512:j*512+512,i*512:i*512+512],.2)),60),b=ba,p=po,r=ru,a=[v for x,z,h in ar for v in (*dm(x,z),round(h*10),round(ha(x,z)*10))])
  s=f'MORCEAU("{i}_{j}",'+json.dumps(ch,separators=(',',':'))+');\n';open(f'{SORTIE}{i}_{j}.js','w').write(s)
  tot[0]+=len(ba)//7+len(po);tot[1]+=len(ru);tot[2]+=len(ar);tot[3]+=len(s)
print(len(MO),'morceaux ; maisons, rues, arbres, octets',tot)
vue=Image.fromarray(salir(np.asarray(im.resize((NI*128,NJ*128),Image.LANCZOS)),.16))
H=np.round(A*10).astype(int);H[:,1:]-=H[:,:-1].copy()
out=dict(x0=X0,z0=Z0,c=C,ni=NI,nj=NJ,mo=[f'{i}_{j}' for i,j in MO],xs=xs,zs=zs,eau=E1,H=H.ravel().tolist(),vue=jpg(vue,78));s=json.dumps(out,separators=(',',':'))
open(ICI+'/../loin.js','w').write('// Le pays autour de la ville (fabriqué par plan/pays.py) : relief (écarts d’un point au suivant), eau, vue d’en haut, liste des morceaux. © contributeurs d’OpenStreetMap.\nvar LOIN='+s+';\n');print('loin.js',len(s)//1024,'Ko',NX,'x',NZ,'eau',len(E1)//6)
vue.save('/tmp/h/zone/vue.png')
