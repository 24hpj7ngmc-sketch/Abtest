# le film en 5 paquets : l'intro, puis de plus en plus d'images entre les images
import json,base64,os
A='/tmp/film/app/'; G=[list(range(0,28,2)),list(range(28,113,4)),list(range(30,113,4)),list(range(29,113,4)),list(range(31,113,4))]
for k,g in enumerate(G):
    L=[[i,base64.b64encode(open(A+'f/%03d.webp'%i,'rb').read()).decode()] for i in g if os.path.exists(A+'f/%03d.webp'%i)]
    open(A+'film-%d.json'%k,'w').write('['+',\n'.join(json.dumps(x) for x in L)+']'); print(k,len(L),os.path.getsize(A+'film-%d.json'%k)//1024,'Ko')
