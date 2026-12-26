import math,numpy as np
from PIL import Image
n=2**15*256
G=np.vstack([np.hstack([np.asarray(Image.open(f'/tmp/h/t_{x}_{y}.png').convert('RGB')).astype(float) for x in(16084,16085,16086)]) for y in(11415,11416,11417,11418)])
H=G[...,0]*256+G[...,1]+G[...,2]/256-32768
def alt(X,Z):
  lo=-3.2785+X/(111320*math.cos(math.radians(47.804)));la=47.804-Z/110950
  px=(lo+180)/360*n-16084*256;py=(1-math.asinh(math.tan(math.radians(la)))/math.pi)/2*n-11415*256
  i,j=int(py),int(px);a,b=py-i,px-j
  return (H[i,j]*(1-a)*(1-b)+H[i+1,j]*a*(1-b)+H[i,j+1]*(1-a)*b+H[i+1,j+1]*a*b)
if __name__=='__main__':
  for z in range(-480,601,60): print(z,' '.join('%3d'%alt(x,z) for x in range(-480,481,48)))
