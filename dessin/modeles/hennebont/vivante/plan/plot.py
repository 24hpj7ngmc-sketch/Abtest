import json,math,shapely,numpy as np
from shapely.geometry import shape,box
from PIL import Image,ImageDraw
k=111320*math.cos(math.radians(47.804))
def T(g): return shapely.transform(shape(g),lambda a:np.c_[(a[:,0]+3.2785)*k,-(a[:,1]-47.804)*110950])
L=lambda n:json.load(open(f'/tmp/h/{n}.json'))
if __name__=='__main__':
  im=Image.new('RGB',(1500,1700),'#e8e4d8');d=ImageDraw.Draw(im);q=lambda p:((p[0]+480)*1.55,(p[1]+480)*1.55)
  B=box(-490,-490,490,610)
  def P(g,c):
    g=g.intersection(B)
    for h in getattr(g,'geoms',[g]):
      if h.is_empty: continue
      if h.geom_type=='Polygon': d.polygon([q(p) for p in h.exterior.coords],fill=c)
      elif h.geom_type=='LineString': d.line([q(p) for p in h.coords],fill=c,width=2)
  for r in L('land_use'):P(T(r['geometry']),{'grass':'#a8d08a','park':'#8fcf8f','plaza':'#e8c890','pedestrian':'#e8c890','cemetery':'#bbb'}.get(r['class'],'#ddd8c8'))
  for r in L('land'):
    if r['subtype']=='forest':P(T(r['geometry']),'#5f9f5f')
  for r in L('water'):
    if r['geometry']['type']=='Polygon' and r['subtype']!='physical':P(T(r['geometry']),'#69a8d8')
  for r in L('segment'):P(T(r['geometry']),{'secondary':'red','tertiary':'orange','standard_gauge':'black','footway':'#c9c','path':'#c9c','steps':'#90c'}.get(r['class'],'#777'))
  for r in L('infrastructure'):
    if r['class'] in('city_wall','bridge'):P(T(r['geometry']),'#a0f')
  for r in L('building'):P(T(r['geometry']),'#555' if not r['n'] else '#06f')
  im.save('/tmp/h/plan.png')
