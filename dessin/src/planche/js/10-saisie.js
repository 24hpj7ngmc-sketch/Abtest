// La saisie : stylet, doigts (deux doigts : zoom, rotation ; tape à deux doigts : annuler), souris, clavier.
const P=new Map();let G=null,tap=null,spaceDown=false,shiftDown=false,srect=null,lastInput=0;
const touchCount=()=>{let n=0;P.forEach(p=>{if(p.type==='touch')n++});return n};
const prs=ev=>ev.pointerType==='pen'?(ev.pressure>0?ev.pressure:.5):1;
function local(e){const r=srect||stageEl.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top}}
function startPinch(){const ts=[...P.entries()].filter(([,p])=>p.type==='touch').slice(0,2);if(ts.length<2)return;const[[ia,a],[ib,b]]=ts;
  G={kind:'pinch',ids:[ia,ib],d0:Math.hypot(b.x-a.x,b.y-a.y)||1,a0:Math.atan2(b.y-a.y,b.x-a.x),s0:E.view.s,r0:E.view.r,m:toDoc((a.x+b.x)/2,(a.y+b.y)/2)};E.hover=null}
function pinchMove(){const a=P.get(G.ids[0]),b=P.get(G.ids[1]);if(!a||!b)return;const d=Math.hypot(b.x-a.x,b.y-a.y);E.view.s=clamp(G.s0*d/G.d0,.02,32);
  if(E.opts.rot){let r=G.r0+Math.atan2(b.y-a.y,b.x-a.x)-G.a0;r=Math.atan2(Math.sin(r),Math.cos(r));if(Math.abs(r)<.07)r=0;E.view.r=r}
  pinDoc(G.m,(a.x+b.x)/2,(a.y+b.y)/2);viewChanged()}
stageEl.addEventListener('pointerdown',e=>{if(!D||e.target.closest('#cbar'))return;e.preventDefault();srect=stageEl.getBoundingClientRect();try{stageEl.setPointerCapture(e.pointerId)}catch(_){}
  const pt=local(e);P.set(e.pointerId,{x:pt.x,y:pt.y,x0:pt.x,y0:pt.y,type:e.pointerType});lastInput=performance.now();
  if(e.pointerType==='pen'&&!E.penSeen){E.penSeen=true;if(!E.opts.penOnly){E.opts.penOnly=true;persistTool();if(E.tab==='outil')renderToolPanel();toast('Stylet détecté : tes doigts servent maintenant à zoomer et déplacer la vue.',4200)}}
  if(e.pointerType==='touch'){const n=touchCount();if(n===1)tap={t:performance.now(),max:1,moved:false};else if(tap)tap.max=Math.max(tap.max,n);
    if(n>=2){if(S.on){const sp=P.get(S.ptr);if(sp&&sp.type==='touch'){if(S.kind==='lasso'){S={on:false};ovDirty=true}else cancelStroke()}}if(E.T)E.T.drag=null;startPinch();return}
    if(E.opts.penOnly){G={kind:'pan',id:e.pointerId,lx:pt.x,ly:pt.y};return}}
  if(G||S.on)return;
  if(e.button===1||spaceDown||E.tool==='hand'){G={kind:'pan',id:e.pointerId,lx:pt.x,ly:pt.y};stageEl.classList.add('grabbing');return}
  if(e.pointerType==='mouse'&&e.button!==0)return;
  const dp=toDoc(pt.x,pt.y);if(e.altKey&&['brush','eraser','fill','shape'].includes(E.tool)){pick(dp,false);return}
  const t=E.tool,L=D.active;
  if(t==='picker'){pick(dp,true);return}if(t==='lasso'){lassoBegin(e,dp);return}
  if(t==='transform'){if(E.T||tStart())tDown(e,pt,dp);return}
  if(!L.visible){toast('Le calque actif est masqué : affiche-le pour dessiner dessus.');return}
  if(t==='fill'){doFill(dp);return}if(t==='shape'){shapeBegin(e,dp);return}strokeBegin(e,dp)});
stageEl.addEventListener('pointermove',e=>{if(!D)return;const p=P.get(e.pointerId),pt=local(e);shiftDown=e.shiftKey;
  if(!p){if(e.pointerType!=='touch'){E.hover=pt;ovDirty=true;req()}return}
  lastInput=performance.now();if(tap&&Math.hypot(pt.x-p.x0,pt.y-p.y0)>10)tap.moved=true;p.x=pt.x;p.y=pt.y;
  if(G){if(G.kind==='pinch'){if(G.ids.includes(e.pointerId))pinchMove();return}if(G.id===e.pointerId){E.view.tx+=pt.x-G.lx;E.view.ty+=pt.y-G.ly;G.lx=pt.x;G.ly=pt.y;viewChanged();return}}
  if(e.pointerType!=='touch'){E.hover=pt;ovDirty=true}
  if(S.on&&S.ptr===e.pointerId){
    if(S.kind==='stroke'){const evs=e.getCoalescedEvents?e.getCoalescedEvents():[];for(const ev of(evs&&evs.length?evs:[e])){const q=local(ev);strokeMove(toDoc(q.x,q.y),prs(ev))}markRect(S.dirtyR);S.dirtyR=null}
    else if(S.kind==='shape'){S.b=toDoc(pt.x,pt.y);shapeDraw(e.shiftKey)}
    else if(S.kind==='lasso'){const d=toDoc(pt.x,pt.y),l=S.pts[S.pts.length-1];if(Math.hypot(d.x-l.x,d.y-l.y)*E.view.s>2)S.pts.push(d);ovDirty=true;req()}
    return}
  if(E.T&&E.T.drag&&E.T.drag.id===e.pointerId){tMove(pt,e.shiftKey);return}req()});
function pUp(e){const p=P.get(e.pointerId);if(!p)return;const pt=local(e);P.delete(e.pointerId);
  if(G){if(G.kind==='pinch'&&G.ids.includes(e.pointerId)){G=null;const rest=[...P.entries()].find(([,q])=>q.type==='touch');if(rest&&E.opts.penOnly)G={kind:'pan',id:rest[0],lx:rest[1].x,ly:rest[1].y}}else if(G.kind==='pan'&&G.id===e.pointerId){G=null;stageEl.classList.remove('grabbing')}}
  if(S.on&&S.ptr===e.pointerId){if(S.kind==='stroke')strokeEnd(toDoc(pt.x,pt.y));else if(S.kind==='shape'){S.b=toDoc(pt.x,pt.y);shapeDraw(e.shiftKey);commitStroke()}else if(S.kind==='lasso')lassoEnd()}
  if(E.T&&E.T.drag&&E.T.drag.id===e.pointerId)E.T.drag=null;
  if(!touchCount()&&tap){if(!tap.moved&&performance.now()-tap.t<400){if(tap.max===2)undo();else if(tap.max===3)redo()}tap=null}
  if(!P.size)srect=null;if(e.pointerType==='touch'){E.hover=null;ovDirty=true;req()}}
stageEl.addEventListener('pointerup',pUp);stageEl.addEventListener('pointercancel',pUp);
stageEl.addEventListener('pointerleave',()=>{if(!P.size){E.hover=null;ovDirty=true;req()}});
stageEl.addEventListener('contextmenu',e=>e.preventDefault());
stageEl.addEventListener('wheel',e=>{if(!D)return;e.preventDefault();const p=local(e);
  if(e.ctrlKey||e.metaKey)zoomAt(E.view.s*Math.exp(-e.deltaY*.01),p.x,p.y);
  else if(e.deltaMode===1||(Math.abs(e.deltaY)>=50&&!e.deltaX&&Number.isInteger(e.deltaY)))zoomAt(E.view.s*(e.deltaY<0?1.15:1/1.15),p.x,p.y);
  else{E.view.tx-=e.deltaX;E.view.ty-=e.deltaY;viewChanged()}},{passive:false});
document.addEventListener('gesturestart',e=>{if(!$('#ed').hidden)e.preventDefault()});

document.addEventListener('keydown',e=>{if(!D||$('#ed').hidden||document.querySelector('.modal,.pop'))return;const tg=e.target.tagName;if(tg==='INPUT'||tg==='TEXTAREA'||tg==='SELECT')return;
  const k=e.key.toLowerCase(),mod=e.ctrlKey||e.metaKey;shiftDown=e.shiftKey;
  if(mod&&k==='z'){e.preventDefault();e.shiftKey?redo():undo();return}if(mod&&k==='y'){e.preventDefault();redo();return}
  if(mod&&k==='s'){e.preventDefault();save();return}if(mod&&k==='a'){e.preventDefault();selAll();return}if(mod&&k==='d'){e.preventDefault();selNone();return}
  if(mod)return;
  if(e.key===' '){if(!spaceDown){spaceDown=true;stageCursor()}e.preventDefault();return}
  const map={b:'brush',e:'eraser',g:'fill',i:'picker',u:'shape',l:'lasso',v:'transform',h:'hand'};
  if(map[k]){setTool(map[k]);return}
  if(k==='['||k===']'){const o=toolObj();if(o&&'size'in o){const mx=maxSize();o.size=sizeFromV(clamp(vFromSize(o.size,mx)+(k===']'?.04:-.04),0,1),mx);syncQuick();persistTool();ovDirty=true;req()}return}
  if(k==='m'){E.view.flip=!E.view.flip;const c=toDoc(SCR.w/2,SCR.h/2);pinDoc(c,SCR.w/2,SCR.h/2);viewChanged();return}
  if(k==='0'){fit();return}if(k==='1'){zoomAt(1,SCR.w/2,SCR.h/2);return}
  if(k==='+'||k==='='){zoomAt(E.view.s*1.25,SCR.w/2,SCR.h/2);return}if(k==='-'){zoomAt(E.view.s/1.25,SCR.w/2,SCR.h/2);return}
  if(e.key==='Enter'&&E.T){cbarAct('tok');return}if(e.key==='Escape'){if(E.T)cbarAct('tcancel');else selNone();return}
  if((e.key==='Delete'||e.key==='Backspace')&&E.sel){e.preventDefault();selClear();return}
  if(e.key==='Tab'){e.preventDefault();togglePanel();return}});
document.addEventListener('keyup',e=>{if(e.key===' '){spaceDown=false;stageCursor()}shiftDown=e.shiftKey});
document.addEventListener('paste',e=>{if(!D||$('#ed').hidden)return;const it=[...(e.clipboardData&&e.clipboardData.items||[])].find(i=>i.type.startsWith('image/'));if(it){e.preventDefault();importImage(it.getAsFile())}});
