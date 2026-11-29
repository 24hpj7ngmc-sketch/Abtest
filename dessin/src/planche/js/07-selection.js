// Sélection au lasso et transformation (déplacer, agrandir, tourner).
function makeSel(pts){const p=new Path2D();pts.forEach((q,i)=>i?p.lineTo(q.x,q.y):p.moveTo(q.x,q.y));p.closePath();let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const q of pts){x0=Math.min(x0,q.x);y0=Math.min(y0,q.y);x1=Math.max(x1,q.x);y1=Math.max(y1,q.y)}return{pts,path:p,bb:clipR({x:x0,y:y0,w:x1-x0,h:y1-y0})}}
function lassoBegin(e,dp){S={on:true,kind:'lasso',ptr:e.pointerId,pts:[dp]};E.sel=null;updateCbar();ovDirty=true;req()}
function lassoEnd(){const pts=S.pts;S={on:false};let a=0;for(let i=0;i<pts.length;i++){const p=pts[i],q=pts[(i+1)%pts.length];a+=p.x*q.y-q.x*p.y}
  E.sel=pts.length>2&&Math.abs(a/2)*E.view.s*E.view.s>30?makeSel(pts):null;if(E.sel&&!E.sel.bb.w)E.sel=null;updateCbar();ovDirty=true;req()}
function selAll(){E.sel=makeSel([{x:0,y:0},{x:D.W,y:0},{x:D.W,y:D.H},{x:0,y:D.H}]);updateCbar();req()}
function selNone(){E.sel=null;updateCbar();ovDirty=true;req()}
function selClear(){if(!E.sel)return;const L=D.active,r=E.sel.bb;if(!r.w)return;const before=L.ctx.getImageData(r.x,r.y,r.w,r.h);L.ctx.save();L.ctx.clip(E.sel.path);L.ctx.clearRect(r.x,r.y,r.w,r.h);L.ctx.restore();L.dirty=true;record(pixEntry(L,r,before));markRect(r);thumbSoon(L)}
function selToLayer(){if(!E.sel)return;if(D.layers.length>=30){toast('30 calques maximum.');return}const src=D.active,sel=E.sel;structOp(()=>{const L=makeLayer(src.name+' (extrait)');L.ctx.save();L.ctx.clip(sel.path);L.ctx.drawImage(src.canvas,0,0);L.ctx.restore();D.layers.splice(D.layers.indexOf(src)+1,0,L);D.active=L});toast('Sélection copiée sur un nouveau calque')}

// Transformation
function contentBox(im){const d=im.data,W=im.width,Hh=im.height;let x0=W,y0=Hh,x1=-1,y1=-1;for(let y=0;y<Hh;y++){const row=y*W*4;let any=false;for(let x=0;x<W;x++)if(d[row+x*4+3]){any=true;if(x<x0)x0=x;if(x>x1)x1=x}if(any){if(y<y0)y0=y;y1=y}}return x1<0?null:{x:x0,y:y0,w:x1-x0+1,h:y1-y0+1}}
function tStart(){const L=D.active;if(!L.visible){toast('Le calque actif est masqué.');setTool(E.prev);return false}
  const before=L.ctx.getImageData(0,0,D.W,D.H);const bb=E.sel?E.sel.bb:contentBox(before);
  if(!bb||bb.w<1||bb.h<1){toast(E.sel?'La sélection est vide sur ce calque.':'Rien à transformer sur ce calque.');setTool(E.prev);return false}
  const f=mk(bb.w,bb.h),fc=f.getContext('2d');fc.translate(-bb.x,-bb.y);if(E.sel)fc.clip(E.sel.path);fc.drawImage(L.canvas,0,0);
  L.ctx.save();if(E.sel){L.ctx.clip(E.sel.path);L.ctx.clearRect(bb.x,bb.y,bb.w,bb.h)}else L.ctx.clearRect(0,0,D.W,D.H);L.ctx.restore();
  E.T={L,before,f,bb,cx:bb.x+bb.w/2,cy:bb.y+bb.h/2,tx:0,ty:0,s:1,rot:0,fx:1,fy:1,drag:null};markFull();ovDirty=true;updateCbar();updUndo();return true}
function tCorners(T){const hw=T.bb.w/2,hh=T.bb.h/2,co=Math.cos(T.rot),si=Math.sin(T.rot);return[[-hw,-hh],[hw,-hh],[hw,hh],[-hw,hh]].map(([u,v])=>{u*=T.s*T.fx;v*=T.s*T.fy;return toScr(T.cx+T.tx+u*co-v*si,T.cy+T.ty+u*si+v*co)})}
function tScreen(){const T=E.T,cs=tCorners(T),C=toScr(T.cx+T.tx,T.cy+T.ty);const top=T.fy>0?[cs[0],cs[1]]:[cs[2],cs[3]];const mid={x:(top[0].x+top[1].x)/2,y:(top[0].y+top[1].y)/2};let dx=mid.x-C.x,dy=mid.y-C.y;const l=Math.hypot(dx,dy)||1;return{cs,C,mid,rh:{x:mid.x+dx/l*30,y:mid.y+dy/l*30}}}
const tLabel=()=>{const T=E.T;return`${Math.round(T.s*100)} % · ${Math.round(((T.rot*180/Math.PI)%360+540)%360-180)}°`};
function tDown(e,pt,dp){const T=E.T,g=tScreen(),hit=e.pointerType==='touch'?30:16;
  if(Math.hypot(pt.x-g.rh.x,pt.y-g.rh.y)<hit)T.drag={id:e.pointerId,k:'rot',a0:Math.atan2(pt.y-g.C.y,pt.x-g.C.x),r0:T.rot};
  else if(g.cs.some(c=>Math.hypot(pt.x-c.x,pt.y-c.y)<hit))T.drag={id:e.pointerId,k:'scale',d0:Math.hypot(pt.x-g.C.x,pt.y-g.C.y)||1,s0:T.s};
  else T.drag={id:e.pointerId,k:'move',p0:dp,tx0:T.tx,ty0:T.ty}}
function tMove(pt,shift){const T=E.T,d=T.drag,g=tScreen();
  if(d.k==='move'){const dp=toDoc(pt.x,pt.y);T.tx=d.tx0+dp.x-d.p0.x;T.ty=d.ty0+dp.y-d.p0.y}
  else if(d.k==='scale')T.s=clamp(d.s0*Math.hypot(pt.x-g.C.x,pt.y-g.C.y)/d.d0,.02,20);
  else{let r=d.r0+(E.view.flip?-1:1)*(Math.atan2(pt.y-g.C.y,pt.x-g.C.x)-d.a0);if(shift)r=Math.round(r/(Math.PI/12))*(Math.PI/12);T.rot=r}
  markFull();ovDirty=true;const l=$('#cbar .cb-l');if(l)l.textContent=tLabel()}
function tCommit(){const T=E.T;if(!T)return;const L=T.L;drawT(L.ctx,T);L.dirty=true;record(pixEntry(L,{x:0,y:0,w:D.W,h:D.H},T.before));E.T=null;E.sel=null;markFull();ovDirty=true;thumbSoon(L);updateCbar();updUndo()}
function tCancel(){const T=E.T;if(!T)return;T.L.ctx.putImageData(T.before,0,0);E.T=null;markFull();ovDirty=true;updateCbar();updUndo()}
