# Fleur Purple Store. Unité : 1 = 1 cm. usage : python fleur.py sortie.png largeur hauteur echantillons [cle=valeur]
import bpy,sys,time,math,random
import numpy as np
from mathutils import Vector,Matrix,noise
out,W,H,SPP=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4])
opt=dict(a.split('=') for a in sys.argv[5:])
R=random.Random(7); T0=time.time()
bpy.ops.wm.read_factory_settings(use_empty=True)
S=bpy.context.scene

# ---------- matières
def mat(name):
    m=bpy.data.materials.new(name); m.use_nodes=True; n=m.node_tree; n.nodes.clear()
    return m,n,n.nodes.new('ShaderNodeOutputMaterial')
def nd(n,t,**k):
    x=n.nodes.new(t)
    for a,b in k.items():
        if a[0]=='_': setattr(x,a[1:],b)
        else: x.inputs[a.replace('_',' ')].default_value=b
    return x
def ramp(n,fac,stops):
    r=n.nodes.new('ShaderNodeValToRGB'); e=r.color_ramp.elements
    while len(e)<len(stops): e.new(.5)
    for el,(p,c) in zip(e,stops): el.position=p; el.color=(*c,1)
    n.links.new(fac,r.inputs[0]); return r.outputs[0]
def plante(name,stops,trans):
    m,n,o=mat(name); L=n.links.new
    tc=nd(n,'ShaderNodeTexCoord').outputs['Object']; info=nd(n,'ShaderNodeObjectInfo').outputs['Random']
    a=nd(n,'ShaderNodeTexNoise',Scale=7.,Detail=6.); L(tc,a.inputs['Vector'])
    ad=nd(n,'ShaderNodeMath',_operation='MULTIPLY_ADD'); L(a.outputs[0],ad.inputs[0]); ad.inputs[1].default_value=.8
    mu=nd(n,'ShaderNodeMath',_operation='MULTIPLY_ADD'); L(info,mu.inputs[0]); mu.inputs[1].default_value=.7; mu.inputs[2].default_value=-.25; L(mu.outputs[0],ad.inputs[2])
    col=ramp(n,ad.outputs[0],stops)
    f=nd(n,'ShaderNodeTexNoise',Scale=70.,Detail=5.); L(tc,f.inputs['Vector'])
    b=nd(n,'ShaderNodeBump',Strength=.8,Distance=.008); L(f.outputs[0],b.inputs['Height'])
    p=nd(n,'ShaderNodeBsdfPrincipled',Roughness=.48); L(col,p.inputs['Base Color']); L(b.outputs[0],p.inputs['Normal'])
    t=nd(n,'ShaderNodeBsdfTranslucent'); L(col,t.inputs[0]); L(b.outputs[0],t.inputs['Normal'])
    x=nd(n,'ShaderNodeMixShader'); x.inputs[0].default_value=trans; L(p.outputs[0],x.inputs[1]); L(t.outputs[0],x.inputs[2]); L(x.outputs[0],o.inputs[0]); return m
M_br=plante('bractee',[(.1,(.07,.04,.10)),(.35,(.10,.15,.08)),(.6,(.21,.29,.11)),(.9,(.38,.44,.20))],.3)
M_fe=plante('feuille',[(.1,(.02,.04,.03)),(.5,(.04,.10,.045)),(.9,(.12,.2,.07))],.3)
M_pi=plante('pistil',[(.1,(.30,.09,.02)),(.45,(.60,.26,.06)),(.75,(.78,.42,.14)),(1.,(.8,.55,.3))],.35)
def cristal(name,c,rough):
    m,n,o=mat(name); L=n.links.new
    g=nd(n,'ShaderNodeBsdfPrincipled',Roughness=rough,IOR=1.45,Transmission_Weight=1.); g.inputs['Base Color'].default_value=(*c,1)
    t=nd(n,'ShaderNodeBsdfTranslucent'); t.inputs[0].default_value=(*c,1)
    x=nd(n,'ShaderNodeMixShader'); x.inputs[0].default_value=.07; L(g.outputs[0],x.inputs[1]); L(t.outputs[0],x.inputs[2])
    lp=nd(n,'ShaderNodeLightPath'); tr=nd(n,'ShaderNodeBsdfTransparent'); tr.inputs[0].default_value=(.86,.86,.86,1); y=nd(n,'ShaderNodeMixShader')   # ombre claire : le cristal laisse passer la lumière
    L(lp.outputs['Is Shadow Ray'],y.inputs[0]); L(x.outputs[0],y.inputs[1]); L(tr.outputs[0],y.inputs[2]); L(y.outputs[0],o.inputs[0]); return m
M_ti=cristal('pied',(.95,.96,.93),.15); M_te=cristal('tete',(.97,.95,.9),.07); M_am=cristal('ambre',(.95,.6,.22),.08)
M_co,n,o=mat('coeur'); p=nd(n,'ShaderNodeBsdfPrincipled',Roughness=.9); p.inputs['Base Color'].default_value=(.012,.016,.008,1); n.links.new(p.outputs[0],o.inputs[0])

# ---------- géométrie
def mesh(name,V,F,mi,mats):
    m=bpy.data.meshes.new(name); m.from_pydata(V,[],F)
    for x in mats: m.materials.append(x)
    m.polygons.foreach_set('material_index',mi); m.polygons.foreach_set('use_smooth',[True]*len(F)); m.update(); return m
def grille(P,nu,nv,ferme):
    F=[]
    for i in range(nu-1):
        for j in range(nv if ferme else nv-1):
            k=(j+1)%nv; F.append((i*nv+j,i*nv+k,(i+1)*nv+k,(i+1)*nv+j))
    return F
import bmesh
bm=bmesh.new(); bmesh.ops.create_icosphere(bm,subdivisions=2,radius=1); ICV=np.array([v.co[:] for v in bm.verts]); ICF=[tuple(v.index for v in f.verts) for f in bm.faces]; bm.free()
def trichomes(V,F,mi,pts,r):
    """pts : (position, normale). pied effilé + tête ronde."""
    for p,nn in pts:
        d=(nn+Vector((r.gauss(0,.3),r.gauss(0,.3),r.gauss(0,.3)+.1))).normalized(); q=d.to_track_quat('Z','Y').to_matrix()
        h=r.choice([.006,.011,.016,.021,.025])*r.uniform(.75,1.2); hr=r.uniform(.0028,.0048); b=len(V); bend=Vector((r.gauss(0,.12),r.gauss(0,.12),0))*h
        for t,rad in((-.1,.0032),(.35,.0018),(1,.0014)):
            for k in range(6):
                a=k*math.pi/3; V.append(tuple(p+q@(Vector((rad*math.cos(a),rad*math.sin(a),t*h))+bend*t*t)))
        for i in range(2):
            for k in range(6): F.append((b+i*6+k,b+i*6+(k+1)%6,b+i*6+6+(k+1)%6,b+i*6+6+k)); mi.append(1)
        c=p+q@(Vector((0,0,h+hr*.6))+bend); b=len(V); M=np.array(q)
        V.extend(map(tuple,(ICV*[hr,hr,hr*.85])@M.T+np.array(c))); am=3 if r.random()<.10 else 2
        for f in ICF: F.append((f[0]+b,f[1]+b,f[2]+b)); mi.append(am)
def surface(V,F,n,r,cond):
    A=[];C=[]
    for f in F:
        a,b,c,d=[Vector(V[i]) for i in f]; nn=(c-a).cross(d-b); C.append(nn.length); A.append((a,b,c,d,nn))
    res=[]
    for a,b,c,d,nn in r.choices(A,C,k=n):
        u,v=r.random(),r.random(); p=(a*(1-u)+b*u)*(1-v)+(d*(1-u)+c*u)*v
        if nn.length>0 and cond(p): res.append((p,nn.normalized()))
    return res
def bractee(s):
    r=random.Random(s); nu,nv=44,40; L=.46*r.uniform(.85,1.2); a=r.uniform(.125,.165); bend=r.uniform(.05,.2); tw=r.uniform(-.6,.6); V=[]
    for i in range(nu):
        u=i/(nu-1); rad=a*2.25*(u+.012)**.55*max(1-u,0)**(.95)+.004*(1-u)
        for j in range(nv):
            v=2*math.pi*j/nv+tw*u
            k=1+.05*math.sin(9*v+3*u)*math.sin(math.pi*u)+.22*max(0,math.cos(v))**10*(1-u)   # nervures et carène
            k-=.30*max(0,-math.cos(v))**14*math.sin(math.pi*u)                                # fente de la bractée
            x=rad*k*math.sin(v); y=-rad*k*.72*math.cos(v)+bend*u*u*L*2; z=u*L
            q=Vector((x,y,z)); d=noise.noise_vector(q*9+Vector((s*3.1,0,0)))*.022*math.sin(math.pi*min(1,u*1.1))+noise.noise_vector(q*24+Vector((0,s*2.,0)))*.006
            V.append(tuple(q+d))
    F=grille(V,nu,nv,True); mi=[0]*len(F)
    pts=surface(V,F,900,r,lambda p:p.z>.1*L); tip=Vector(V[-1]); trichomes(V,F,mi,pts,r)
    return mesh('br%d'%s,V,F,mi,[M_br,M_ti,M_te,M_am]),tip
def feuille(s):
    r=random.Random(100+s); nu,nv=150,25; L=r.uniform(.7,1.15); w=r.uniform(.07,.115); c=r.uniform(-.5,1.1); tw=r.uniform(-1.2,1.2); V=[]
    for i in range(nu):
        u=i/(nu-1); dent=1-.32*((u*9)%1); ww=w*2.1*u**.5*(1-u)**.8*dent+.002; an=c*u*u*1.6
        for j in range(nv):
            t=2*j/(nv-1)-1; x=t*ww; y=abs(t)**1.3*ww*.6+.010*math.exp(-(t*9)**2)*(1-u)+.0035*math.sin(abs(t)*7-u*60)*(1-abs(t)); ca,sa=math.cos(tw*u),math.sin(tw*u); x,y=x*ca-y*sa,x*sa+y*ca
            q=Vector((x,y*math.cos(an)-L*u*math.sin(an)*.6,L*u*math.cos(an*.7)+y*math.sin(an)-abs(t)*ww*.4)); V.append(tuple(q+noise.noise_vector(q*7+Vector((s*5.,0,0)))*.03*u))
    F=grille(V,nu,nv,False); mi=[0]*len(F); pts=surface(V,F,620,r,lambda p:True)
    pts=[(p,k if r.random()<.5 else -k) for p,k in pts]; trichomes(V,F,mi,pts,r)
    return mesh('fe%d'%s,V,F,mi,[M_fe,M_ti,M_te,M_am])
def pistil(s):
    r=random.Random(300+s); n,k=170,9; L=r.uniform(.16,.42); V=[]; p=Vector((0,0,-.03)); d=Vector((r.gauss(0,.4),r.gauss(0,.4),1)).normalized(); ax=Vector((r.gauss(0,1),r.gauss(0,1),r.gauss(0,1))).normalized(); cu=r.uniform(.6,3.2)
    for i in range(n):
        u=i/(n-1); d=(Matrix.Rotation(cu/n*(.4+1.8*u),3,ax)@d+noise.noise_vector(p*20+Vector((s*7.,0,0)))*.075).normalized(); p=p+d*L/n; q=d.to_track_quat('Z','Y')
        rad=.0043*(1-u)**.45*(1+.35*noise.noise(Vector((u*22,s,0))))+.0005
        for j in range(k):
            a=j*2*math.pi/k+u*5; V.append(tuple(p+q@(Vector((rad*1.25*math.cos(a),rad*.8*math.sin(a),0))*(1+(1.1 if r.random()<.16 else 0)+r.uniform(-.2,.2)))))
    F=grille(V,n,k,True); return mesh('pi%d'%s,V,F,[0]*len(F),[M_pi])
BR=[bractee(i) for i in range(16)]; FE=[feuille(i) for i in range(10)]; PI=[pistil(i) for i in range(18)]
col=bpy.data.collections.new('fleur'); S.collection.children.link(col)
def pose(me,p,d,roll,sc,up=None):
    o=bpy.data.objects.new(me.name,me); q=d.to_track_quat('Z','Y').to_matrix().to_4x4()@Matrix.Rotation(roll,4,'Z')
    o.matrix_world=Matrix.Translation(p)@q@Matrix.Scale(sc,4); col.objects.link(o); return o
def rv(s): return Vector((R.gauss(0,s),R.gauss(0,s),R.gauss(0,s)))
def profil(z): t=z/5.2; return 1.35*(t+.06)**.35*max(1-t,0)**.62
GA=math.pi*(3-5**.5); lobes=[]
for i in range(30):
    z=.25+4.75*(i/29)**.92; a=i*GA+R.uniform(-.25,.25); rr=profil(z)*.62; s=.62*(1-.42*z/5.2)*R.uniform(.85,1.15)
    lobes.append((Vector((rr*math.cos(a),rr*math.sin(a),z)),s,Vector((math.cos(a),math.sin(a),.35)).normalized()))
lobes.append((Vector((0,0,5.0)),.4,Vector((0,0,1))))
nb=0; GR=[]
for c,s,ex in lobes:
    n=int(150*s*s/.36)+18
    for k in range(n):
        zz=1-2*(k+.5)/n; ro=(1-zz*zz)**.5; a=k*GA; nn=(Vector((ro*math.cos(a),ro*math.sin(a),zz))+rv(.14)).normalized()
        if nn.dot(ex)<-.25: continue
        d=(nn*.85+Vector((0,0,.62))+ex*.25+rv(.2)).normalized(); p=c+Vector((nn.x*s,nn.y*s,nn.z*s*1.15))*R.uniform(.72,.98)-d*.2
        b,tip=R.choice(BR); sc=R.uniform(.72,1.12); roll=0
        o=pose(b,p,d,R.uniform(0,6.3),sc); nb+=1; G=[o]; GR.append((G,p,ex,nn))
        for _ in range(R.choice([0,1,1,2,2])):
            G.append(pose(R.choice(PI),o.matrix_world@(tip*R.uniform(.8,.98)),(d*.55+rv(.6)).normalized(),R.uniform(0,6.3),R.uniform(.7,1.2)))
        if R.random()<.10: G.append(pose(R.choice(FE),p,(d+ex*.35+rv(.35)).normalized(),R.uniform(0,6.3),R.uniform(.6,1.)))
bm=bmesh.new(); bmesh.ops.create_uvsphere(bm,u_segments=24,v_segments=16,radius=1); me=bpy.data.meshes.new('coeur'); bm.to_mesh(me); bm.free(); me.materials.append(M_co)
CO=[(pose(me,c,Vector((0,0,1)),0,s*.72),c,s*.72) for c,s,ex in lobes]
axe=pose(me,Vector((0,0,2.4)),Vector((0,0,1)),0,1); axe.scale=(.6,.6,2.4)

# ---------- caméra
def g(k,d): return float(opt.get(k,d))
cam=bpy.data.objects.new('cam',bpy.data.cameras.new('cam')); S.collection.objects.link(cam); S.camera=cam
cible=Vector((g('cx',.25),0,g('cz',3.75))); pos=Vector((g('px',1.2),g('py',-9.),g('pz',4.6))); cam.location=pos; cam.rotation_euler=(cible-pos).to_track_quat('-Z','Y').to_euler()
cam.rotation_euler.rotate_axis('Z',g('roll',.22))
cam.data.sensor_fit='VERTICAL'; cam.data.sensor_height=36; cam.data.lens=g('lens',125); cam.data.clip_start=.01
bpy.context.view_layer.update(); dg=bpy.context.evaluated_depsgraph_get()
fx,fy=g('fx',.0),g('fy',.0); fr=cam.data.view_frame(scene=S)
hit=S.ray_cast(dg,pos,(cible-pos).normalized()); dist=(hit[1]-pos).length if hit[0] else 8
cam.data.dof.use_dof=True; cam.data.dof.focus_distance=dist+g('df',.12); cam.data.dof.aperture_fstop=g('f',.26); cam.data.dof.aperture_blades=9
# ---------- studio : fond noir, bandes de lumière
def lampe(p,to,sx,sy,c,w):
    l=bpy.data.lights.new('l','AREA'); l.shape='RECTANGLE'; l.size=sx; l.size_y=sy; l.color=c; l.energy=w
    o=bpy.data.objects.new('l',l); o.location=p; o.rotation_euler=(Vector(to)-Vector(p)).to_track_quat('-Z','Y').to_euler(); S.collection.objects.link(o); o.visible_camera=False; return o
k=g('k',1)
VI=lampe((g('lx',3.6),g('ly',-1.3),g('lz',6.0)),(.3,0,g('lc',4.1)),.5,1.8,(.42,.13,1.),g('viol',900)*k)       # la violette, rasante
CJ=lampe((3.2,4.5,6.),(.2,0,3.9),3,2,(.62,.36,1.),g('contre',700)*k)       # contre-jour, allume les cristaux
BL=lampe((1.5,-7,8.5),(.3,0,3.7),1.2,1.2,(1.,.86,.72),g('blanc',260)*k)      # filet de blanc : garde le vert et l'orange
w=bpy.data.worlds.new('w'); S.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[1].default_value=0
# ---------- rendu
S.render.engine='CYCLES'; c=S.cycles; c.device='CPU'; c.samples=SPP; c.use_adaptive_sampling=True; c.adaptive_threshold=g('seuil',.03)
c.use_denoising=True; c.denoiser='OPENIMAGEDENOISE'; c.denoising_input_passes='RGB_ALBEDO_NORMAL'; c.transparent_max_bounces=24; c.max_bounces=10; c.transmission_bounces=8; c.diffuse_bounces=3; c.glossy_bounces=3; c.sample_clamp_indirect=6; c.caustics_reflective=False; c.caustics_refractive=False
S.render.resolution_x=W; S.render.resolution_y=H; S.render.resolution_percentage=100
if 'crop' in opt:
    x0,x1,y0,y1=map(float,opt['crop'].split(',')); r_=S.render; r_.use_border=r_.use_crop_to_border=True; r_.border_min_x,r_.border_max_x,r_.border_min_y,r_.border_max_y=x0,x1,y0,y1
S.view_settings.view_transform='AgX'; S.view_settings.look='AgX - Medium High Contrast'; S.view_settings.exposure=g('exp',0)
S.render.image_settings.file_format='PNG'; S.render.image_settings.color_depth='16'; S.render.filepath=out

# ---------- le film : un seul plan, t de 0 à 1
S.render.use_persistent_data=True; S.render.image_settings.color_depth='8'
def ss(a,b,x): x=max(0,min(1,(x-a)/(b-a))); return x*x*(3-2*x)
def lerp(a,b,k): return a+(b-a)*k
P0,T0c=pos.copy(),cible.copy()
o_=S.ray_cast(dg,Vector((1.6,-6,5.2)),(Vector((.62,0,4.15))-Vector((1.6,-6,5.2))).normalized()); H_=o_[1]; dirp=(Vector((1.6,-6,5.2))-H_).normalized()
h0=S.ray_cast(dg,P0,(T0c-P0).normalized())[1]; F0=h0+(T0c-P0).normalized()*.36
r2=random.Random(5); AL=[]
for G,p,ex,nn in GR:
    v=Vector((p.x,p.y,(p.z-2.6)*.55)); v=(v.normalized()+Vector((r2.gauss(0,.28),r2.gauss(0,.28),r2.gauss(0,.28))))*r2.uniform(1.6,6.5)
    AL.append((v,Vector((r2.gauss(0,1),r2.gauss(0,1),r2.gauss(0,1))).normalized(),r2.uniform(1.,5.5),r2.uniform(0,.10),[o.matrix_world.copy() for o in G]))
KEYS=[ # t, position, cible, distance de netteté (None = mesurée), ouverture
 (0.,  P0+Vector((.5,-.6,-.5)), T0c+Vector((0,0,-.25)), None, .38),
 (.26, P0, T0c, None, .38),
 (.46, H_+dirp*2.0, H_, 2.0, .62),
 (.52, H_+dirp*1.8+Vector((.06,0,.02)), H_, 1.82, .62),
 (.72, Vector((2.2,-8.5,4.6)), Vector((.2,0,3.1)), 7.6, .42),
 (.80, Vector((1.6,-13,4.2)), Vector((.1,0,2.8)), 12.4, .42),
 (1.,  Vector((0,-23,3.6)), Vector((0,0,2.45)), 22.2, .5)]
def image(t):
    k=max(i for i in range(len(KEYS)-1) if KEYS[i][0]<=t); a,b=KEYS[k],KEYS[k+1]; u=(t-a[0])/(b[0]-a[0]); 
    # vitesse continue (Hermite)
    def tg(i,j):
        if i in(0,len(KEYS)-1): return (KEYS[i][j]-KEYS[i][j])*0.
        return (KEYS[i+1][j]-KEYS[i-1][j])/(KEYS[i+1][0]-KEYS[i-1][0])*.75
    h=b[0]-a[0]; her=lambda j:a[j]*(2*u**3-3*u*u+1)+tg(k,j)*(h*(u**3-2*u*u+u))+b[j]*(3*u*u-2*u**3)+tg(k+1,j)*(h*(u**3-u*u))
    cp,ct=her(1),her(2); cam.location=cp; cam.rotation_euler=(ct-cp).to_track_quat('-Z','Y').to_euler(); cam.rotation_euler.rotate_axis('Z',.22*(1-ss(.5,.95,t)))
    fd=lambda q:(q[1]-q[2]).length-.75 if q[3] is None else q[3]
    vd=(ct-cp).normalized(); pf=(F0.lerp(H_,ss(.2,.44,t))-cp).dot(vd)      # le point net se déplace dans la fleur
    lo=lerp(a[3] or 1.82,b[3] or 1.82,u*u*(3-2*u)); cam.data.dof.focus_distance=lerp(pf,lo,ss(.50,.56,t)); cam.data.dof.aperture_fstop=lerp(a[4],b[4],u)
    # lumière : elle glisse de bas en haut
    g_=ss(0,.24,t); z=lerp(.6,6.0,g_); VI.location=(3.6,lerp(3.2,.9,g_),z); VI.rotation_euler=(Vector((.3,0,lerp(1.5,4.3,g_)))-VI.location).to_track_quat('-Z','Y').to_euler()
    e=ss(.52,.95,t); VI.data.energy=lerp(0,520,ss(0,.05,t))*(1+1.6*e); CJ.data.energy=420*ss(.06,.26,t)*(1+1.2*e); BL.data.energy=130*ss(.1,.28,t)*(1+3.2*e)
    # éclatement puis retour
    for (G,p,ex,nn),(v,ax,sp,dl,M0) in zip(GR,AL):
        x=ss(.515+dl*.4,.74,t)**.8*(1-ss(.76+dl,.90+dl,t)); 
        x+=.10*ss(.60,.70,t)*(1-ss(.72,.80,t))
        if x>0: M=Matrix.Translation(p+v*x)@Matrix.Rotation(sp*x,4,ax)@Matrix.Translation(-p)
        for o,m in zip(G,M0): o.matrix_world=(M@m) if x>0 else m
    kc=max(1-ss(.515,.55,t),ss(.93,.99,t)); 
    for o,c_,sc in CO: o.matrix_world=Matrix.Translation(c_)@Matrix.Scale(max(sc*kc,1e-4),4)
    axe.scale=(max(.6*kc,1e-4),max(.6*kc,1e-4),max(2.4*kc,1e-4))
c.adaptive_threshold=g('seuil',.06); c.max_bounces=8; c.transmission_bounces=6
N=int(opt['n']); lst=[int(x) for x in opt['i'].split(',')] if 'i' in opt else list(range(N))
if 'part' in opt: a_,b_=map(int,opt['part'].split('/')); lst=lst[a_::b_]
if 'ordre' in opt: lst=[f for k_ in (0,2,1,3) for f in lst if f%4==k_]
import os
for f in lst:
    fn=out%f
    if os.path.exists(fn): continue
    image(f/(N-1)); S.render.filepath=fn; t=time.time(); bpy.ops.render.render(write_still=True); print('IMG',f,'%.0fs'%(time.time()-t),flush=True)
