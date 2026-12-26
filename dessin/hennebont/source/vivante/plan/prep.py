import json,math,random,numpy as np,shapely,sys
sys.path.insert(0,'/tmp/h')
from plot import T,L
from mnt import alt
from shapely.geometry import Polygon,LineString,Point,box,MultiPolygon
from shapely.ops import unary_union,split
from shapely import STRtree
random.seed(7)
X0,Z0,X1,Z1=-490,-490,490,690;PAS=13
NX=math.ceil((X1-X0)/PAS);NZ=math.ceil((Z1-Z0)/PAS);X1=X0+NX*PAS;Z1=Z0+NZ*PAS
Z=box(X0,Z0,X1,Z1)
polys=lambda g:[h for h in (getattr(g,'geoms',[g])) if h.geom_type=='Polygon' and h.area>.05] if not g.is_empty else []
def allp(g):
  o=[]
  for h in getattr(g,'geoms',[g]):
    if h.geom_type=='Polygon': o.append(h)
    elif hasattr(h,'geoms'): o+=allp(h)
  return [x for x in o if x.area>.05]
S=[dict(r,g=T(r['geometry'])) for r in L('segment')]
B=[dict(r,g=T(r['geometry']).buffer(0)) for r in L('building')]
LU=[dict(r,g=T(r['geometry'])) for r in L('land_use')];LA=[dict(r,g=T(r['geometry'])) for r in L('land')]
W=[dict(r,g=T(r['geometry'])) for r in L('water')];IN=[dict(r,g=T(r['geometry'])) for r in L('infrastructure')]
eau=unary_union([w['g'].buffer(0).intersection(Z) for w in W if w['g'].geom_type in('Polygon','MultiPolygon') and w['subtype'] in('ocean','river')]).simplify(.6)
print('eau',eau.area)
# ---- relief
xs=[X0+i*PAS for i in range(NX+1)];zs=[Z0+j*PAS for j in range(NZ+1)]
def al(x,z): return sum(alt(x+a,z+b) for a in(-9,0,9) for b in(-9,0,9))/9
H=np.array([[al(x,z) for x in xs] for z in zs])
rails=[s['g'] for s in S if s['subtype']=='rail' and s['g'].intersects(Z)]
voie=unary_union(rails);print('voies',len(rails),[ [round(v) for v in g.bounds] for g in rails])
hr=lambda x:20+(x+490)/507*4 if x<17 else 24+(x-17)/215*1.5
via=LineString([(16.5,569),(231.5,624)])
for j,z in enumerate(zs):
  for i,x in enumerate(xs):
    p=Point(x,z);H[j,i]=max(H[j,i],4.0)
    if 40<=x<=236: continue          # sous le viaduc
    d=p.distance(voie) if x<17 else p.distance(LineString([(17,569),(500,692)]))
    if d<30:
      t=min(1,max(0,(d-9)/21));H[j,i]=(hr(x)-.2)*(1-t)+H[j,i]*t
H=np.round(H,1)
# ---- classes de sol
lar={'secondary':8,'tertiary':7,'residential':5.4,'unclassified':5.4,'living_street':5,'service':3.8,'unknown':3.6,'pedestrian':4.5,'footway':2,'path':1.8,'steps':2.4,'track':2.6,'cycleway':2.2}
ROU=('secondary','tertiary','residential','unclassified','living_street','service','unknown')
rt=[s for s in S if s['subtype']=='road' and s['g'].intersects(Z)]
U=lambda L:unary_union([g.buffer(0).intersection(Z) for g in L]) if L else Polygon()
route=unary_union([s['g'].buffer(lar[s['class']]/2,cap_style='round',quad_segs=2) for s in rt if s['class'] in ROU]).simplify(.25)
trot=unary_union([s['g'].buffer(lar[s['class']]/2+1.7,cap_style='flat',quad_segs=2) for s in rt if s['class'] in ROU[:5]]).simplify(.3)
chem=unary_union([s['g'].buffer(lar[s['class']]/2,quad_segs=1) for s in rt if s['class'] not in ROU]).simplify(.25)
cl=lambda L,*k:[r['g'] for r in L if r['class'] in k and r['g'].geom_type in('Polygon','MultiPolygon')]
centre=Polygon([(-150,10),(-20,95),(60,40),(340,-20),(400,-170),(330,-420),(20,-400),(-60,-330),(-170,-170)])
couches=[('route',route),('place',U(cl(LU,'plaza','pedestrian'))),('chemin',chem),('trottoir',trot),('ballast',voie.buffer(3.2)),('parking',U(cl(IN,'parking'))),
 ('bois',U(cl(LA,'forest','wood'))),('herbe',U(cl(LU,'grass','park','pitch','playground','meadow'))),('gravier',U(cl(LU,'cemetery'))),('paves',centre),('jardin',Z)]
reste=Z.difference(eau);NOM=[];MOR={}
for n,g in couches:
  m=reste.intersection(g);reste=reste.difference(g);MOR[n]=m
  if n in('trottoir','herbe','parking'): pass
# pavage exact : chaque triangle du relief découpé
V={};VL=[]
def vi(x,z):
  k=(round(x*10),round(z*10))
  if k not in V: V[k]=len(VL);VL.append(k)
  return V[k]
SOL={}
cell=[]
for j in range(NZ):
  for i in range(NX):
    a,b,c,d=(xs[i],zs[j]),(xs[i+1],zs[j]),(xs[i+1],zs[j+1]),(xs[i],zs[j+1]);cell+= [Polygon([a,b,c]),Polygon([a,c,d])]
tree=STRtree(cell)
def tri(p,out):
  for t in shapely.constrained_delaunay_triangles(p).geoms:
    q=[vi(*c) for c in list(t.exterior.coords)[:3]]
    if len(set(q))==3: 
      (ax,az),(bx,bz),(cx,cz)=[VL[i] for i in q]
      cr=(bx-ax)*(cz-az)-(bz-az)*(cx-ax)
      if abs(cr)<2: continue
      if cr>0:q=[q[0],q[2],q[1]]     # normale vers le haut (z vers le sud)
      out+=q
for n,g in MOR.items():
  o=[];
  for p in allp(g):
    shapely.prepare(p)
    for k in tree.query(p,predicate='intersects'):
      c=cell[k]
      if p.contains(c): tri(c,o);continue
      for q in allp(p.intersection(c)): tri(q,o)
  SOL[n]=o
print({k:len(v)//3 for k,v in SOL.items()})
E1=[]
for p in allp(eau): tri(p,E1)
quais=[[[round(c[0]*10),round(c[1]*10)] for c in r.coords] for p in allp(eau) for r in [p.exterior,*p.interiors]]
# ---- hauteur
def h(x,z):
  u=min(max((x-X0)/PAS,0),NX-1e-6);v=min(max((z-Z0)/PAS,0),NZ-1e-6);i,j=int(u),int(v);a,b=u-i,v-j;q=H[j:j+2,i:i+2]
  return q[0,0]+(q[0,1]-q[0,0])*a+(q[1,1]-q[0,1])*b if a>=b else q[0,0]+(q[1,1]-q[1,0])*a+(q[1,0]-q[0,0])*b
# ---- bâtiments
sauf=('Basilique','Tours Bro','Tour Saint-Nic')
BAT=[];RAMP=[];emp=[]
viab=via.buffer(9)
clos=Polygon([(-140,-4),(-112,14),(-70,-84),(4,-165),(4,-205),(-60,-340),(-215,-70)])
for r in B:
  g=r['g']
  if not Z.buffer(-2).contains(g) or g.area<9 or g.intersects(viab): continue
  n=r['n'] or ''
  g=max(allp(g),key=lambda p:p.area) 
  emp.append(g)
  if n.startswith(sauf): continue
  c=g.representative_point()
  if (abs(g.area-792)<2 and g.length>300) or (abs(g.area-29)<1 and c.distance(Point(-7,-206))<12): RAMP.append(g);continue
  p=Polygon(g.exterior).simplify(.35)
  if p.geom_type!='Polygon' or p.area<8: continue
  hs=[h(*q) for q in p.exterior.coords];bas,ht=min(hs),max(hs)
  dc=c.distance(Point(120,-190));vieux=clos.contains(c)
  e=r['height'];A=p.area
  if e: e=min(max(e,3),16)
  else: e=(3 if A<35 else 5.4 if dc>330 else 8.2 if A>60 else 5)
  if dc<260 and A>60 and not vieux: e=max(e,7.6+random.random()*2.4)
  if vieux and A>60: e=max(e,5.8+random.random()*1.4)
  if r['num_floors']: e=max(e,r['num_floors']*2.9)
  if n.startswith('Mairie'): e=11
  mr=p.minimum_rotated_rectangle;q=list(mr.exterior.coords);l1=math.dist(q[0],q[1]);l2=math.dist(q[1],q[2])
  if l1<l2:q=q[1:4]+[q[1]];l1,l2=l2,l1
  mid=((q[1][0]+q[2][0])/2,(q[1][1]+q[2][1])/2);mi2=((q[0][0]+q[3][0])/2,(q[0][1]+q[3][1])/2)
  dx,dz=(mid[0]-mi2[0])/l1,(mid[1]-mi2[1])/l1
  plat=(A>(1500 if dc<330 else 700) and not n.startswith('Mairie') and 'glise' not in n) or l2>(30 if dc<330 else 19) or (A<30 and random.random()<.5) or r['class']=='apartments'
  pente=0 if plat else (1.0 if vieux or dc<330 else .85)
  if l2>12: pente*=max(.38,.7-(l2-12)*.022)
  dist=lambda x,z:abs((x-mid[0])*dz-(z-mid[1])*dx)
  per=[p]
  if not plat:
    lg=LineString([(mi2[0]-dx*50,mi2[1]-dz*50),(mid[0]+dx*50,mid[1]+dz*50)])
    try: per=[x for x in split(p,lg).geoms]
    except Exception: pass
    # les points du faîte entrent dans le contour des murs
    pts=[]
    co=list(p.exterior.coords)
    for a,b in zip(co,co[1:]):
      pts.append(a);sa=(a[0]-mid[0])*dz-(a[1]-mid[1])*dx;sb=(b[0]-mid[0])*dz-(b[1]-mid[1])*dx
      if sa*sb<0 and min(abs(sa),abs(sb))>.05: t=sa/(sa-sb);pts.append((a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t))
  else: pts=list(p.exterior.coords)[:-1]
  key=lambda q:(round(q[0]*10),round(q[1]*10))
  R=[];ix={}
  for q in pts:
    k=key(q)
    if k not in ix: ix[k]=len(R);R.append(k)
  ok=[]
  for m in per:
    for t in shapely.constrained_delaunay_triangles(m).geoms:
      i3=[]
      for c3 in list(t.exterior.coords)[:3]:
        k=key(c3)
        if k not in ix:
          k=min(ix,key=lambda u:abs(u[0]-k[0])+abs(u[1]-k[1]))
        i3.append(ix[k])
      if len(set(i3))<3: continue
      a,b,c4=[R[i] for i in i3]
      if (b[0]-a[0])*(c4[1]-a[1])-(b[1]-a[1])*(c4[0]-a[0])>0:i3=[i3[0],i3[2],i3[1]]
      ok+=i3
  if len(R)<3 or not ok: continue
  if not p.exterior.is_ccw: pass
  # sens : ordre du contour (aire signée) gardé dans s
  sg=sum(R[i][0]*R[(i+1)%len(R)][1]-R[(i+1)%len(R)][0]*R[i][1] for i in range(len(R)))
  if sg<0:
    n0=len(R);R=R[::-1];ok=[n0-1-i for i in ok]
  yb=ht*.6+bas*.4+e
  tops=[round((yb+(0 if plat else max(0,(l2/2-dist(x/10,z/10))*pente)))*10) for x,z in R]
  kind=0 if plat else 1
  if 'glise' in n: kind=2
  BAT.append([kind+(4 if vieux else 0)+(8 if n.startswith('Mairie') else 0)+(16 if dc<300 else 0),round((bas-.8)*10),round(yb*10),[v for i,(x,z) in enumerate(R) for v in(x,z,tops[i])],ok])
print('batiments',len(BAT),'tris',sum(len(b[4])//3+len(b[3])//3*2 for b in BAT),'remparts',len(RAMP))
R2=[]
for g in RAMP:
  o=[];p=g.simplify(.3)
  co=[[round(x*10),round(z*10)] for x,z in list(p.exterior.coords)[:-1]]
  ix={tuple(c):i for i,c in enumerate(co)};t3=[]
  for t in shapely.constrained_delaunay_triangles(p).geoms:
    i3=[ix[(round(x*10),round(z*10))] for x,z in list(t.exterior.coords)[:3]];a,b,c=[co[i] for i in i3]
    if (b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])>0:i3=[i3[0],i3[2],i3[1]]
    t3+=i3
  if sum(co[i][0]*co[(i+1)%len(co)][1]-co[(i+1)%len(co)][0]*co[i][1] for i in range(len(co)))<0:
    n0=len(co);co=co[::-1];t3=[n0-1-i for i in t3]
  R2.append([co,t3])
murs=[]
for r in IN:
  if r['class']=='city_wall' and r['g'].geom_type=='LineString' or r['class']=='city_wall' and r['g'].length<120:
    g=r['g'] if r['g'].geom_type=='LineString' else LineString(r['g'].exterior.coords[:8])
    if g.within(Z) and g.distance(Point(-3,-190))>4: murs.append([[round(x*10),round(z*10)] for x,z in g.coords])
empU=unary_union(emp);st=STRtree(emp)
libre=lambda p,d:len(st.query(p.buffer(d),predicate='intersects'))==0
# ---- arbres
arb=[]
veg=unary_union([route,chem,trot,voie.buffer(6),viab])
shapely.prepare(veg);shapely.prepare(eau)
def plant(x,z,k,f=False):
  p=Point(x,z)
  if Z.buffer(-3).contains(p) and not eau.buffer(1.5).contains(p) and libre(p,1.6) and (f or not veg.contains(p)): arb.append([round(x*10),round(z*10),k]);return True
for r in LA:
  if r['class']=='tree' and r['g'].geom_type=='Point': plant(r['g'].x,r['g'].y,0,True)
  if r['class']=='tree_row':
    for s in np.arange(0,r['g'].length,8): q=r['g'].interpolate(s);plant(q.x,q.y,0,True)
def sem(g,dens,k):
  for p in allp(g):
    x0,z0,x1,z1=p.bounds;shapely.prepare(p)
    for _ in range(int((x1-x0)*(z1-z0)/dens)):
      x,z=random.uniform(x0,x1),random.uniform(z0,z1)
      if p.contains(Point(x,z)): plant(x,z,k)
eb=eau.buffer(1.5);shapely.prepare(eb)
sem(MOR['bois'],80,1);sem(MOR['herbe'],420,0);sem(MOR['jardin'],650,2)
print('arbres',len(arb))
# ---- réseau
N={};NL=[]
def nd(c):
  k=(round(c[0],1),round(c[1],1))
  if k not in N:N[k]=len(NL);NL.append(k)
  return N[k]
AR=[];usage={}
cut=[]
for s in rt:
  for g in ([s['g']] if Z.contains(s['g']) else [x for x in getattr(s['g'].intersection(Z),'geoms',[s['g'].intersection(Z)]) if x.geom_type=='LineString']):
    c=[(round(x,1),round(z,1)) for x,z in g.coords];c=[p for i,p in enumerate(c) if i==0 or p!=c[i-1]]
    if len(c)>1: cut.append((s,c))
for s,c in cut:
  for i,p in enumerate(c): usage[p]=usage.get(p,0)+(2 if i in(0,len(c)-1) else 1)
for s,c in cut:
  acc=s['access_restrictions'] or [];sens=0;car=s['class'] in ROU
  for a in acc:
    if a['access_type']=='denied':
      w=a.get('when') or {}
      if w.get('mode') or w.get('during') or w.get('vehicle') or w.get('using') or w.get('recognized'): continue
      if w.get('heading')=='backward':sens=1
      elif w.get('heading')=='forward':sens=-1
      else: car=False
  i0=0
  for i in range(1,len(c)):
    if usage[c[i]]>1 or i==len(c)-1:
      q=c[i0:i+1] if sens>=0 else c[i0:i+1][::-1];i0=i
      AR.append([nd(q[0]),nd(q[-1]),round(lar[s['class']]*10),(1 if car else 0)|(2 if sens else 0)|(4 if s['class'] in ROU[:5] else 0)|(8 if s['class'] in('secondary','tertiary') else 0)|(16 if s['class']=='steps' else 0),[round(v*10) for p in q for v in p]])
print('réseau',len(NL),len(AR),'km',sum(LineString(np.array(a[4]).reshape(-1,2)/10).length for a in AR)/1000)
pas=[[round(r['g'].x*10),round(r['g'].y*10)] for r in IN if r['class']=='crossing' and r['g'].within(Z)]
bancs=[[round(r['g'].x*10),round(r['g'].y*10)] for r in IN if r['class']=='bench' and r['g'].within(Z)]
bus=[[round(r['g'].x*10),round(r['g'].y*10)] for r in IN if r['class']=='bus_stop' and r['g'].within(Z)]
# voitures garées
gar=[]
for r in IN:
  if r['class']=='parking' and r['g'].geom_type=='Polygon' and r['g'].within(Z):
    g=r['g'];q=list(g.minimum_rotated_rectangle.exterior.coords);
    if math.dist(q[0],q[1])<math.dist(q[1],q[2]):q=q[1:4]+[q[1]]
    l,w=math.dist(q[0],q[1]),math.dist(q[1],q[2]);ux,uz=(q[1][0]-q[0][0])/l,(q[1][1]-q[0][1])/l;vx,vz=(q[2][0]-q[1][0])/w,(q[2][1]-q[1][1])/w
    y=2.6
    while y<w-1.5:
      x=1.5
      while x<l-1:
        px,pz=q[0][0]+ux*x+vx*y,q[0][1]+uz*x+vz*y
        P=Point(px,pz)
        if random.random()<.6 and g.buffer(-1).contains(P) and libre(P,2.3) and not route.buffer(1.2).contains(P): gar.append([round(px*10),round(pz*10),round(math.atan2(vx,vz)*100)])
        x+=2.7
      y+=9
print('garées',len(gar))
rl=[[round(v*10) for p in g.intersection(Z).coords for v in p] for g in rails if g.intersection(Z).geom_type=='LineString']
riv=max([g for w in W if w['subtype']=='river' and w['g'].geom_type=='LineString' for g in getattr(w['g'].intersection(Z),'geoms',[w['g'].intersection(Z)])],key=lambda g:g.length)
print('blavet',riv.length)
D=dict(riv=[round(v*10) for p in riv.coords for v in p],x0=X0,z0=Z0,x1=X1,z1=Z1,pas=PAS,nx=NX,nz=NZ,H=[round(v*10) for v in H.ravel()],V=[c for v in VL for c in v],sol=SOL,eau=E1,quais=quais,bat=BAT,ramp=R2,murs=murs,arb=arb,noeuds=[round(v*10) for p in NL for v in p],ar=AR,passages=pas,bancs=bancs,bus=bus,gar=gar,rails=rl)
s=json.dumps(D,separators=(',',':'))
open('/home/user/abtest/dessin/modeles/hennebont/hennebont-plan.js','w').write("// Le vrai plan de Hennebont (56700), en décimètres : x vers l'est, z vers le sud, 0,0 = 47,804° N 3,2785° O. Fabriqué, ne pas modifier à la main.\n// Rues, bâtiments, Blavet : © les contributeurs d'OpenStreetMap (ODbL), par Overture Maps, 16/12/2026. Relief : Terrain Tiles (AWS).\nMODELS['hennebont.plan'] = () => ("+s+");\n")
print('Ko',len(s)//1024)
