// Pinceaux, gomme, formes, remplissage et pipette.
const tipCache=new Map();
function getTip(pr,color){const S0=clamp(Math.ceil(pr.size),8,600),key=pr.id+'|'+S0+'|'+color+'|'+pr.hard;let t=tipCache.get(key);if(t)return t;
  if(tipCache.size>24)tipCache.clear();
  const c=mk(S0,S0),g=c.getContext('2d'),r=S0/2,[R,G2,B]=hexRgb(color),col=a=>`rgba(${R},${G2},${B},${a})`;
  if(pr.hard>=.97){g.fillStyle=color;g.beginPath();g.arc(r,r,r-.5,0,7);g.fill()}
  else{const gr=g.createRadialGradient(r,r,0,r,r,r),h=pr.hard;gr.addColorStop(0,col(1));gr.addColorStop(Math.max(.01,h),col(1));gr.addColorStop(Math.min(.99,h+(1-h)*.5),col(.35));gr.addColorStop(1,col(0));g.fillStyle=gr;g.fillRect(0,0,S0,S0)}
  if(pr.grain){const id=g.getImageData(0,0,S0,S0),d=id.data;for(let i=3;i<d.length;i+=4){const n=Math.random();d[i]=d[i]*(n<.3?0:.45+.55*n)}g.putImageData(id,0,0)}
  tipCache.set(key,c);return c}
const curveP=p=>Math.pow(clamp(p,0,1),{douce:.6,normale:1,ferme:1.7}[E.opts.curve]||1);
const diamAt=p=>S.size*(S.pr.pSize?(S.pr.minSize+(1-S.pr.minSize)*curveP(p)):1);
const stepAt=p=>S.pr.pixel?.5:Math.max(.35,diamAt(p)*S.pr.spacing);
function grow(x,y,w,h){const r={x,y,w,h};S.bb=U(S.bb,r);S.dirtyR=U(S.dirtyR,r)}
function dabAt(x,y,p){const c=SB.ctx,pr=S.pr,pts=E.opts.sym?[[x,y],[D.W-x,y]]:[[x,y]];
  if(pr.pixel){const s=Math.max(1,Math.round(S.size));c.globalAlpha=1;c.fillStyle=S.erase?'#000':E.color;for(const[px,py]of pts){const X=Math.floor(px-s/2+.5),Y=Math.floor(py-s/2+.5);c.fillRect(X,Y,s,s);grow(X,Y,s,s)}return}
  const d=diamAt(p);if(d<.25)return;const pp=curveP(p);c.globalAlpha=clamp(pr.flow*(pr.pFlow?(.12+.88*pp):1),0,1);
  for(const[px,py]of pts){if(pr.grain){c.save();c.translate(px,py);c.rotate(Math.random()*6.283);c.drawImage(S.tip,-d/2,-d/2,d,d);c.restore()}else c.drawImage(S.tip,px-d/2,py-d/2,d,d);grow(px-d/2-1,py-d/2-1,d+2,d+2)}}
function segTo(a,b){const dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy);if(len<1e-3)return;let t=S.rest;while(t<=len){const f=t/len,p=a.p+(b.p-a.p)*f;dabAt(a.x+dx*f,a.y+dy*f,p);t+=stepAt(p)}S.rest=t-len}
function strokeBegin(e,dp){const er=E.tool==='eraser',pr=er?eraserPreset():curPreset();
  S={on:true,kind:'stroke',ptr:e.pointerId,erase:er,pr,op:pr.op,size:pr.size,bb:null,dirtyR:null,rest:0,k:pr.pixel?0:clamp(pr.smooth,0,100)/100*.9};
  if(!pr.pixel)S.tip=getTip(pr,er?'#000000':E.color);
  const p=prs(e);S.last={x:dp.x,y:dp.y,p};S.sm={x:dp.x,y:dp.y,p};dabAt(dp.x,dp.y,p);S.rest=stepAt(p);
  if(!er)pushRecent(E.color);markRect(S.dirtyR);S.dirtyR=null}
function strokeMove(dp,p){const k=S.k,m=S.sm;m.x+=(dp.x-m.x)*(1-k);m.y+=(dp.y-m.y)*(1-k);m.p+=(p-m.p)*(1-Math.min(k,.5));segTo(S.last,m);S.last={x:m.x,y:m.y,p:m.p}}
function strokeEnd(dp){if(dp)segTo(S.last,{x:dp.x,y:dp.y,p:S.sm.p});commitStroke()}
function commitStroke(){const L=D.active,r=clipR(S.bb);
  if(r.w&&r.h){const before=L.ctx.getImageData(r.x,r.y,r.w,r.h);applyStroke(L.ctx,L);L.dirty=true;record(pixEntry(L,r,before));thumbSoon(L)}
  SB.ctx.clearRect(0,0,D.W,D.H);S={on:false};markRect(r)}
function cancelStroke(){const r=S.bb;SB.ctx.clearRect(0,0,D.W,D.H);S={on:false};markRect(r)}
function shapeBegin(e,dp){S={on:true,kind:'shape',ptr:e.pointerId,erase:false,op:E.shape.op,bb:null,dirtyR:null,a:dp,b:dp,drawn:null};pushRecent(E.color);shapeDraw(e.shiftKey)}
function shapeDraw(shift){const c=SB.ctx;if(S.drawn){c.clearRect(S.drawn.x,S.drawn.y,S.drawn.w,S.drawn.h);S.dirtyR=U(S.dirtyR,S.drawn)}
  const sh=E.shape,a=S.a;let b={...S.b};
  if(shift){const dx=b.x-a.x,dy=b.y-a.y;if(sh.kind==='ligne'){const an=Math.round(Math.atan2(dy,dx)/(Math.PI/4))*(Math.PI/4),l=Math.hypot(dx,dy);b={x:a.x+Math.cos(an)*l,y:a.y+Math.sin(an)*l}}else{const m=Math.max(Math.abs(dx),Math.abs(dy));b={x:a.x+Math.sign(dx||1)*m,y:a.y+Math.sign(dy||1)*m}}}
  c.save();c.globalAlpha=1;c.globalCompositeOperation='source-over';c.strokeStyle=c.fillStyle=E.color;c.lineWidth=sh.size;c.lineCap='round';c.lineJoin='round';
  const one=mir=>{const ax=mir?D.W-a.x:a.x,bx=mir?D.W-b.x:b.x;c.beginPath();
    if(sh.kind==='ligne'){c.moveTo(ax,a.y);c.lineTo(bx+(ax===bx&&a.y===b.y?.01:0),b.y);c.stroke();return}
    const x=Math.min(ax,bx),y=Math.min(a.y,b.y),w=Math.abs(bx-ax),h=Math.abs(b.y-a.y);
    if(sh.kind==='rect')c.rect(x,y,w,h);else c.ellipse(x+w/2,y+h/2,Math.max(.5,w/2),Math.max(.5,h/2),0,0,Math.PI*2);
    if(sh.filled)c.fill();else c.stroke()};
  one(false);if(E.opts.sym)one(true);c.restore();
  const pad=sh.size/2+2;let bb={x:Math.min(a.x,b.x)-pad,y:Math.min(a.y,b.y)-pad,w:Math.abs(b.x-a.x)+pad*2,h:Math.abs(b.y-a.y)+pad*2};
  if(E.opts.sym)bb=U(bb,{x:D.W-Math.max(a.x,b.x)-pad,y:bb.y,w:bb.w,h:bb.h});
  S.drawn=clipR(bb);S.bb=U(S.bb,S.drawn);S.dirtyR=U(S.dirtyR,S.drawn);markRect(S.dirtyR);S.dirtyR=null}

// Remplissage & pipette
function doFill(dp){const x=Math.floor(dp.x),y=Math.floor(dp.y),W=D.W,Hh=D.H;if(x<0||y<0||x>=W||y>=Hh)return;
  let src;if(E.fill.all){const t=mk(W,Hh),g=t.getContext('2d');for(const L of D.layers){if(!L.visible)continue;g.globalAlpha=L.opacity;g.globalCompositeOperation=L.blend;g.drawImage(L.canvas,0,0)}src=g.getImageData(0,0,W,Hh).data;t.width=0}
  else src=D.active.ctx.getImageData(0,0,W,Hh).data;
  const i0=(y*W+x)*4,tr=src[i0],tg=src[i0+1],tb=src[i0+2],ta=src[i0+3],tol=E.fill.tol*2.55;
  const match=ta<=8?(i=>src[i+3]<=Math.max(8,tol)):(i=>Math.abs(src[i]-tr)<=tol&&Math.abs(src[i+1]-tg)<=tol&&Math.abs(src[i+2]-tb)<=tol&&Math.abs(src[i+3]-ta)<=tol);
  const mask=new Uint8Array(W*Hh),st=[x,y];let x0=x,x1=x,y0=y,y1=y;
  while(st.length){const py=st.pop(),px=st.pop(),row=py*W;if(mask[row+px])continue;let l=px,r=px;
    while(l>0&&!mask[row+l-1]&&match((row+l-1)*4))l--;while(r<W-1&&!mask[row+r+1]&&match((row+r+1)*4))r++;
    for(let i=l;i<=r;i++)mask[row+i]=1;if(l<x0)x0=l;if(r>x1)x1=r;if(py<y0)y0=py;if(py>y1)y1=py;
    for(const ny of[py-1,py+1]){if(ny<0||ny>=Hh)continue;const nr=ny*W;let i=l;while(i<=r){while(i<=r&&(mask[nr+i]||!match((nr+i)*4)))i++;if(i>r)break;st.push(i,ny);while(i<=r&&!mask[nr+i]&&match((nr+i)*4))i++}}}
  for(let k=0;k<E.fill.grow;k++){const cp=mask.slice(),ax=Math.max(0,x0-1),bx=Math.min(W-1,x1+1),ay=Math.max(0,y0-1),by=Math.min(Hh-1,y1+1);
    for(let yy=ay;yy<=by;yy++)for(let xx=ax;xx<=bx;xx++){const i=yy*W+xx;if(cp[i])continue;if((xx>0&&cp[i-1])||(xx<W-1&&cp[i+1])||(yy>0&&cp[i-W])||(yy<Hh-1&&cp[i+W]))mask[i]=1}x0=ax;x1=bx;y0=ay;y1=by}
  const r={x:x0,y:y0,w:x1-x0+1,h:y1-y0+1},im=new ImageData(r.w,r.h),[R,G2,B]=hexRgb(E.color);
  for(let yy=0;yy<r.h;yy++){const sr=(yy+r.y)*W+r.x,dr=yy*r.w*4;for(let xx=0;xx<r.w;xx++)if(mask[sr+xx]){const j=dr+xx*4;im.data[j]=R;im.data[j+1]=G2;im.data[j+2]=B;im.data[j+3]=255}}
  const t=mk(r.w,r.h);t.getContext('2d').putImageData(im,0,0);
  const L=D.active,before=L.ctx.getImageData(r.x,r.y,r.w,r.h),c=L.ctx;c.save();if(E.sel)c.clip(E.sel.path);c.globalAlpha=E.fill.op;c.globalCompositeOperation=L.lockAlpha?'source-atop':'source-over';c.drawImage(t,r.x,r.y);c.restore();t.width=0;
  L.dirty=true;record(pixEntry(L,r,before));pushRecent(E.color);markRect(r);thumbSoon(L)}
function pick(dp,fromTool){const x=Math.floor(dp.x),y=Math.floor(dp.y);if(x<0||y<0||x>=D.W||y>=D.H)return;
  const t=mk(1,1),g=t.getContext('2d',{willReadFrequently:true});if(D.bg){g.fillStyle=D.bg;g.fillRect(0,0,1,1)}
  for(const L of D.layers){if(!L.visible)continue;g.globalAlpha=L.opacity;g.globalCompositeOperation=L.blend;g.drawImage(L.canvas,x,y,1,1,0,0,1,1)}
  const d=g.getImageData(0,0,1,1).data;if(d[3]<10){toast('Rien à prélever ici (transparent).');return}
  setColor(rgbHex(d[0],d[1],d[2]));pushRecent(E.color);if(fromTool)setTool(E.prev)}
