// L’éditeur : son état (outil, couleur, vue), la vue (zoom, rotation, miroir) et le rendu à l’écran.
const BASE_PRESETS=[
  {id:'crayon',nom:'Crayon',size:5,op:.9,hard:.75,flow:.55,spacing:.14,minSize:.35,pSize:true,pFlow:true,grain:true,smooth:15},
  {id:'encre',nom:'Encre',size:7,op:1,hard:.98,flow:1,spacing:.06,minSize:.12,pSize:true,pFlow:false,smooth:45},
  {id:'feutre',nom:'Feutre',size:20,op:.6,hard:.92,flow:1,spacing:.08,minSize:1,pSize:false,pFlow:false,smooth:25},
  {id:'pinceau',nom:'Pinceau',size:30,op:1,hard:.5,flow:.3,spacing:.1,minSize:.3,pSize:true,pFlow:true,smooth:20},
  {id:'aero',nom:'Aérographe',size:110,op:1,hard:0,flow:.05,spacing:.07,minSize:.7,pSize:false,pFlow:true,smooth:10},
  {id:'pixel',nom:'Pixel',size:1,op:1,pixel:true,smooth:0,pSize:false,pFlow:false,flow:1,spacing:.5,minSize:1}];
const PKEYS=['size','op','smooth','pSize','pFlow'];
function loadPresets(){const o=LS.get('presets',{});return BASE_PRESETS.map(p=>{const q={...p},v=o[p.id]||{};for(const k of PKEYS)if(v[k]!==undefined)q[k]=v[k];return q})}
const E={tool:'brush',prev:'brush',color:okHex(LS.get('color',''))?LS.get('color'):'#1d1e24',prevColor:'#ffffff',hsv:[0,0,0],recent:(LS.get('recent',[])||[]).filter(okHex),
  presets:loadPresets(),pid:LS.get('pid','encre'),
  eraser:Object.assign({kind:'dure',size:30,op:1,smooth:10,pSize:true},LS.get('eraser',{})),
  fill:Object.assign({tol:30,grow:1,all:true,op:1},LS.get('fill',{})),
  shape:Object.assign({kind:'ligne',filled:false,size:6,op:1},LS.get('shape',{})),
  opts:Object.assign({sym:false,penOnly:false,curve:'normale',rot:true},LS.get('opts',{})),
  view:{s:1,r:0,tx:0,ty:0,flip:false},sel:null,T:null,unsaved:false,hover:null,penSeen:false,palEdit:false,
  onion:{id:'',op:.3,img:null},panel:innerWidth>900,tab:'outil'};
if(!E.presets.some(p=>p.id===E.pid))E.pid='encre';
{const[r,g,b]=hexRgb(E.color);E.hsv=rgb2hsv(r,g,b)}
let D=null,CC=null,WK=null,SB=null,S={on:false},saving=false;
const SCR={c:$('#view')},OV={c:$('#ov')};SCR.ctx=SCR.c.getContext('2d');OV.ctx=OV.c.getContext('2d');
const stageEl=$('#stage');
const curPreset=()=>E.presets.find(p=>p.id===E.pid)||E.presets[1];
const eraserPreset=()=>{const e=E.eraser;return{id:'gomme-'+e.kind,size:e.size,op:e.op,smooth:e.smooth,pSize:e.pSize&&e.kind!=='pixel',pFlow:false,flow:1,spacing:.07,minSize:.3,hard:e.kind==='douce'?.15:.98,pixel:e.kind==='pixel'}};
const toolObj=()=>E.tool==='brush'?curPreset():E.tool==='eraser'?E.eraser:E.tool==='shape'?E.shape:E.tool==='fill'?E.fill:null;
const maxSize=()=>(E.tool==='brush'&&curPreset().pixel)||(E.tool==='eraser'&&E.eraser.kind==='pixel')?64:E.tool==='shape'?200:600;
const sizeFromV=(v,mx)=>Math.max(1,Math.round(1+(mx-1)*Math.pow(clamp(v,0,1),2.2)));
const vFromSize=(s,mx)=>Math.pow(clamp((s-1)/(mx-1),0,1),1/2.2);
function persistTool(){const o={};E.presets.forEach(p=>{o[p.id]={};PKEYS.forEach(k=>o[p.id][k]=p[k])});LS.set('presets',o);LS.set('eraser',E.eraser);LS.set('fill',E.fill);LS.set('shape',E.shape);LS.set('opts',E.opts)}

function makeLayer(name){const o=cv(D.W,D.H);return{id:uid(),name,canvas:o.c,ctx:o.ctx,opacity:1,visible:true,blend:'source-over',lockAlpha:false,ref:false,dirty:true,asset:null}}
// revenir à la galerie oublie le dessin gardé pour un rechargement (sessionStorage « planche.ouvert », 12-enregistrer.js)
// étape 9 : la page 2D (04-page2d.js) est sombre, comme l'Atelier : les fenêtres de Planche ouvertes depuis elle aussi ; l'éditeur garde
// le thème du téléphone, comme avant
function showView(v){$('#gal').hidden=v!=='gal';$('#ed').hidden=v!=='ed';
  // la couleur du haut de l'écran (sous l'heure) = celle de la barre du haut : l'en-tête de l'Atelier, ou la barre de l'éditeur
  const tc=document.querySelector('meta[name=theme-color]');if(tc)requestAnimationFrame(()=>{tc.content=!$('#ed').hidden?getComputedStyle($('#ed .ebar')).backgroundColor:'#0e1014'});if(v==='ed')requestAnimationFrame(resizeStage);
  if(v==='gal')document.documentElement.dataset.theme='dark';else delete document.documentElement.dataset.theme;
  if(v==='gal'){try{sessionStorage.removeItem('planche.ouvert')}catch(e){}pageMontree2()}}
function setupDoc(d){
  D=d;CC=cv(D.W,D.H);WK=cv(D.W,D.H);SB=cv(D.W,D.H);
  if(!D.layers.length)D.layers.push(makeLayer('Calque 1'));
  D.active=D.layers[D.layers.length-1];D.nameN=D.nameN||D.layers.length;
  H.list=[];H.i=0;H.bytes=0;E.sel=null;E.T=null;S={on:false};E.unsaved=false;E.onion={id:'',op:E.onion.op,img:null};E.view.flip=false;
  if(E.tool==='transform'||E.tool==='picker')E.tool='brush';
  $('#panel').hidden=!E.panel;$('#busy').hidden=true;
  resizeStage();fit();renderAll();markFull();
}
function freeLayers(ls){ls.forEach(L=>{L.canvas.width=L.canvas.height=0})}
function freeDoc(){if(!D)return;freeLayers(D.layers);[CC,WK,SB].forEach(o=>{if(o)o.c.width=o.c.height=0});H.list=[];H.i=0;D=null;E.sel=null;E.T=null;S={on:false};E.onion.img=null}

// Vue
function mat(){const v=E.view,fx=v.flip?-v.s:v.s,co=Math.cos(v.r),si=Math.sin(v.r);return[co*fx,si*fx,-si*v.s,co*v.s,v.tx,v.ty]}
function toDoc(X,Y){const[a,b,c,d,e,f]=mat(),dx=X-e,dy=Y-f,det=a*d-b*c;return{x:(d*dx-c*dy)/det,y:(-b*dx+a*dy)/det}}
function toScr(x,y){const[a,b,c,d,e,f]=mat();return{x:a*x+c*y+e,y:b*x+d*y+f}}
function pinDoc(p,X,Y){const[a,b,c,d]=mat();E.view.tx=X-(a*p.x+c*p.y);E.view.ty=Y-(b*p.x+d*p.y)}
function zoomAt(ns,X,Y){const p=toDoc(X,Y);E.view.s=clamp(ns,.02,32);pinDoc(p,X,Y);viewChanged()}
function fit(){if(!D)return;const w=SCR.w||stageEl.clientWidth,h=SCR.h||stageEl.clientHeight;if(!w||!h)return;E.view.s=Math.min(w/D.W,h/D.H)*.9;E.view.r=0;pinDoc({x:D.W/2,y:D.H/2},w/2,h/2);viewChanged()}
function viewChanged(){scrDirty=true;ovDirty=true;req();const v=E.view;let r=Math.round(((v.r*180/Math.PI)%360+540)%360-180);$('#bZoom').textContent=Math.round(v.s*100)+' %'+(r?` · ${r}°`:'');$('#bFlip').classList.toggle('on',v.flip)}
function resizeStage(){const w=stageEl.clientWidth,h=stageEl.clientHeight;if(!w||!h)return;const dpr=Math.min(2,window.devicePixelRatio||1);
  const had=SCR.w&&D?toDoc(SCR.w/2,SCR.h/2):null;
  for(const o of[SCR,OV]){o.c.width=Math.round(w*dpr);o.c.height=Math.round(h*dpr);o.dpr=dpr;o.w=w;o.h=h}
  checker=null;if(had)pinDoc(had,w/2,h/2);scrDirty=ovDirty=true;req()}
new ResizeObserver(()=>resizeStage()).observe(stageEl);

// Rendu
let raf=0,compDirty=null,scrDirty=false,ovDirty=false,checker=null;const FULL={};
const U=(a,b)=>{if(!a)return b;if(!b)return a;const x=Math.min(a.x,b.x),y=Math.min(a.y,b.y);return{x,y,w:Math.max(a.x+a.w,b.x+b.w)-x,h:Math.max(a.y+a.h,b.y+b.h)-y}};
function clipR(r){if(!r||!D)return{x:0,y:0,w:0,h:0};const x0=Math.max(0,Math.floor(r.x)),y0=Math.max(0,Math.floor(r.y)),x1=Math.min(D.W,Math.ceil(r.x+r.w)),y1=Math.min(D.H,Math.ceil(r.y+r.h));return{x:x0,y:y0,w:Math.max(0,x1-x0),h:Math.max(0,y1-y0)}}
function markRect(r){if(!r)return;compDirty=compDirty===FULL?FULL:U(compDirty,r);req()}
function markFull(){compDirty=FULL;req()}
function req(){if(!raf)raf=requestAnimationFrame(frame)}
function frame(){raf=0;if(!D||$('#ed').hidden)return;
  if(compDirty){const full=compDirty===FULL,r=full?null:clipR(compDirty);compDirty=null;if(full||(r.w&&r.h))composite(r);scrDirty=true}
  if(scrDirty){scrDirty=false;drawScreen()}
  const anim=!!((E.sel&&!E.T)||(S.on&&S.kind==='lasso'));
  if(ovDirty||anim){ovDirty=false;drawOverlay()}
  if(anim)req()}
function drawFit(c,img){const iw=img.width,ih=img.height;if(iw===D.W&&ih===D.H){c.drawImage(img,0,0);return}const s=Math.min(D.W/iw,D.H/ih);c.drawImage(img,(D.W-iw*s)/2,(D.H-ih*s)/2,iw*s,ih*s)}
function composite(r){const c=CC.ctx;c.save();if(r){c.beginPath();c.rect(r.x,r.y,r.w,r.h);c.clip()}
  c.globalCompositeOperation='source-over';c.globalAlpha=1;c.clearRect(0,0,D.W,D.H);
  if(D.bg){c.fillStyle=D.bg;c.fillRect(0,0,D.W,D.H)}
  if(E.onion.img){c.globalAlpha=E.onion.op;drawFit(c,E.onion.img);c.globalAlpha=1}
  for(const L of D.layers){if(!L.visible)continue;let src=L.canvas;
    if(L===D.active){if(S.on&&(S.kind==='stroke'||S.kind==='shape'))src=prepStroke(L,r);else if(E.T&&E.T.L===L)src=prepT(L,r)}
    c.globalAlpha=L.opacity;c.globalCompositeOperation=L.blend;c.drawImage(src,0,0)}
  c.restore()}
function applyStroke(ctx,L){ctx.save();if(E.sel)ctx.clip(E.sel.path);ctx.globalAlpha=S.op;ctx.globalCompositeOperation=S.erase?'destination-out':(L.lockAlpha?'source-atop':'source-over');ctx.drawImage(SB.c,0,0);ctx.restore()}
function prepStroke(L,r){const w=WK.ctx;w.save();if(r){w.beginPath();w.rect(r.x,r.y,r.w,r.h);w.clip()}w.globalCompositeOperation='source-over';w.globalAlpha=1;w.clearRect(0,0,D.W,D.H);w.drawImage(L.canvas,0,0);applyStroke(w,L);w.restore();return WK.c}
function drawT(ctx,T){ctx.save();ctx.translate(T.cx+T.tx,T.cy+T.ty);ctx.rotate(T.rot);ctx.scale(T.s*T.fx,T.s*T.fy);ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';ctx.drawImage(T.f,-T.bb.w/2,-T.bb.h/2);ctx.restore()}
function prepT(L,r){const w=WK.ctx;w.save();if(r){w.beginPath();w.rect(r.x,r.y,r.w,r.h);w.clip()}w.globalCompositeOperation='source-over';w.globalAlpha=1;w.clearRect(0,0,D.W,D.H);w.drawImage(L.canvas,0,0);drawT(w,E.T);w.restore();return WK.c}
function checkerPat(c){if(checker&&checker.dpr===SCR.dpr)return checker.p;const s=Math.max(4,Math.round(8*SCR.dpr)),k=mk(s*2,s*2),g=k.getContext('2d');g.fillStyle='#ffffff';g.fillRect(0,0,s*2,s*2);g.fillStyle='#e4e4e4';g.fillRect(0,0,s,s);g.fillRect(s,s,s,s);checker={dpr:SCR.dpr,p:c.createPattern(k,'repeat')};return checker.p}
function drawScreen(){const c=SCR.ctx,dpr=SCR.dpr||1;c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,SCR.c.width,SCR.c.height);if(!D)return;
  const[a,b,cc,d,e,f]=mat();const T=[a*dpr,b*dpr,cc*dpr,d*dpr,e*dpr,f*dpr];
  c.save();c.setTransform(...T);c.shadowColor='rgba(0,0,0,.35)';c.shadowBlur=22*dpr;c.fillStyle='#fff';c.fillRect(0,0,D.W,D.H);c.restore();
  c.save();c.setTransform(...T);c.beginPath();c.rect(0,0,D.W,D.H);c.setTransform(1,0,0,1,0,0);c.clip();c.fillStyle=checkerPat(c);c.fillRect(0,0,SCR.c.width,SCR.c.height);c.restore();
  c.setTransform(...T);c.imageSmoothingEnabled=E.view.s<2;c.imageSmoothingQuality='high';c.drawImage(CC.c,0,0);c.setTransform(1,0,0,1,0,0)}
function drawOverlay(){const c=OV.ctx,dpr=OV.dpr||1;c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,OV.c.width,OV.c.height);if(!D)return;c.setTransform(dpr,0,0,dpr,0,0);
  if(E.opts.sym){const p=toScr(D.W/2,0),q=toScr(D.W/2,D.H);c.save();c.strokeStyle='rgba(91,124,250,.85)';c.lineWidth=1.5;c.setLineDash([7,6]);c.beginPath();c.moveTo(p.x,p.y);c.lineTo(q.x,q.y);c.stroke();c.restore()}
  const lasso=S.on&&S.kind==='lasso',pts=lasso?S.pts:(E.sel&&!E.T?E.sel.pts:null);
  if(pts&&pts.length>1){c.beginPath();pts.forEach((p,i)=>{const q=toScr(p.x,p.y);i?c.lineTo(q.x,q.y):c.moveTo(q.x,q.y)});if(!lasso)c.closePath();c.lineWidth=1.2;c.setLineDash([]);c.strokeStyle='#fff';c.stroke();c.setLineDash([5,5]);c.lineDashOffset=-((performance.now()/40)%10);c.strokeStyle='#111';c.stroke();c.setLineDash([])}
  if(E.T){const g=tScreen();c.save();c.strokeStyle='#5b7cfa';c.lineWidth=1.5;c.beginPath();g.cs.forEach((p,i)=>i?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y));c.closePath();c.stroke();c.beginPath();c.moveTo(g.mid.x,g.mid.y);c.lineTo(g.rh.x,g.rh.y);c.stroke();
    c.fillStyle='#fff';for(const p of g.cs){c.beginPath();c.rect(p.x-6,p.y-6,12,12);c.fill();c.stroke()}c.beginPath();c.arc(g.rh.x,g.rh.y,7,0,7);c.fill();c.stroke();c.restore()}
  const t=E.tool;
  if(E.hover&&!G&&(t==='brush'||t==='eraser'||t==='shape')){const h=E.hover;let d,px=false;
    if(t==='shape')d=E.shape.size;else{const p=t==='eraser'?eraserPreset():curPreset();d=p.pixel?Math.max(1,Math.round(p.size)):p.size;px=!!p.pixel}
    const r=d*E.view.s/2;c.save();c.lineWidth=1;
    if(r<3){c.strokeStyle='#fff';c.beginPath();c.moveTo(h.x-6,h.y);c.lineTo(h.x+6,h.y);c.moveTo(h.x,h.y-6);c.lineTo(h.x,h.y+6);c.lineWidth=3;c.stroke();c.strokeStyle='#111';c.lineWidth=1;c.stroke()}
    else{c.beginPath();if(px)c.rect(h.x-r,h.y-r,r*2,r*2);else c.arc(h.x,h.y,r,0,7);c.strokeStyle='rgba(255,255,255,.9)';c.lineWidth=2.5;c.stroke();c.strokeStyle='rgba(0,0,0,.8)';c.lineWidth=1;c.stroke()}
    c.restore()}}
