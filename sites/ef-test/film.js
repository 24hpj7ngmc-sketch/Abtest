/* ---------- film : il joue tout seul derrière le menu */
const N=113,ec=$('#ecran'),cx=ec.getContext('2d',{alpha:false}),blobs=Array(N),bm=new Map,lo=new Map,encours=new Set;let dernier='';
// le film arrive en 5 paquets : le début d'abord, puis de plus en plus d'images entre les images
let filmLance=false;const chargeFilm=async()=>{if(filmLance)return;filmLance=true;for(let k=0;k<(navigator.connection?.saveData?3:5);k++)try{const r=await fetch(A+`film-${k}.json`);if(!r.ok)continue;for(const[i,t]of await r.json()){const c=atob(t),u=new Uint8Array(c.length);for(let j=0;j<c.length;j++)u[j]=c.charCodeAt(j);blobs[i]=new Blob([u],{type:'image/webp'})}dernier='';if(k<2)for(let i=0;i<N;i+=4)if(blobs[i]&&!lo.has(i))await createImageBitmap(blobs[i],{resizeWidth:320,resizeHeight:694}).then(b=>lo.set(i,b)).catch(()=>{})}catch{}};
function decode(i){if(!blobs[i]||bm.has(i)||encours.has(i))return;encours.add(i);createImageBitmap(blobs[i]).then(b=>{bm.set(i,b);dernier=''}).catch(()=>{}).finally(()=>encours.delete(i))}
const img=k=>bm.get(k)||lo.get(k),voisin=(i,s)=>{for(let k=i;k>=0&&k<N;k+=s)if(img(k))return k;return -1};
function dessineFilm(t){const x=t*(N-1),i=Math.floor(x);if(encours.size<6)for(let d=0;d<6;d++){if(i+d<N)decode(i+d);if(d<4&&i-d>=0)decode(i-d)}
 if(bm.size>15)for(const k of bm.keys())if(Math.abs(k-i)>7){bm.get(k).close?.();bm.delete(k)}
 const a=voisin(i,-1),b=voisin(Math.min(N-1,i+1),1);if(a<0&&b<0)return;const k=a<0?1:b<0?0:(x-a)/(b-a),cle=a+'|'+b+'|'+k.toFixed(2)+bm.has(a)+bm.has(b);if(cle===dernier)return;dernier=cle;if(!calme)$('#grain').style.transform=`translate(${Math.random()*120}px,${Math.random()*120}px)`;
 cx.globalAlpha=1;cx.drawImage(img(a<0?b:a),0,0,640,1388);if(a>=0&&b>=0&&k>.01){cx.globalAlpha=clamp(k);cx.drawImage(img(b),0,0,640,1388)}}
{const g=document.createElement('canvas');g.width=g.height=128;const c=g.getContext('2d'),d=c.createImageData(128,128);for(let i=0;i<d.data.length;i+=4){d.data[i]=d.data[i+1]=d.data[i+2]=Math.random()*255;d.data[i+3]=Math.random()*150}c.putImageData(d,0,0);$('#grain').style.backgroundImage=`url(${g.toDataURL()})`}
