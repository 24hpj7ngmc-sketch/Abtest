// Historique (annuler, rétablir), calques et couleurs.
const H={list:[],i:0,bytes:0},HMAX=380e6;
function record(en){H.list.splice(H.i);H.list.push(en);H.i=H.list.length;H.bytes=H.list.reduce((s,x)=>s+(x.bytes||0),0);
  while((H.bytes>HMAX||H.list.length>80)&&H.list.length>1){const x=H.list.shift();H.i--;H.bytes-=x.bytes||0}setUnsaved();updUndo()}
function setUnsaved(){if(!E.unsaved){E.unsaved=true;renderState()}draftSoon()}
function undo(){if(!D)return;if(E.T){tCancel();return}if(S.on||!H.i)return;H.list[--H.i].undo();setUnsaved();updUndo()}
function redo(){if(!D||E.T||S.on||H.i>=H.list.length)return;H.list[H.i++].redo();setUnsaved();updUndo()}
function pixEntry(L,r,before){const after=L.ctx.getImageData(r.x,r.y,r.w,r.h),ap=d=>{L.ctx.putImageData(d,r.x,r.y);L.dirty=true;markRect(r);thumbSoon(L)};return{bytes:before.data.length*2,undo(){ap(before)},redo(){ap(after)}}}
const snap=()=>({layers:D.layers.map(l=>({l,o:l.opacity,v:l.visible,b:l.blend,k:l.lockAlpha,f:l.ref,n:l.name})),active:D.active,bg:D.bg});
function restore(s){D.layers=s.layers.map(x=>{const l=x.l;l.opacity=x.o;l.visible=x.v;l.blend=x.b;l.lockAlpha=x.k;l.ref=x.f;l.name=x.n;return l});D.active=s.active;D.bg=s.bg;renderLayers();renderBg();markFull()}
function structOp(fn){const b=snap();fn();const a=snap();record({bytes:0,undo(){restore(b)},redo(){restore(a)}});renderLayers();renderBg();markFull()}

// Calques
function addLayer(){if(D.layers.length>=30){toast('30 calques maximum.');return}structOp(()=>{const L=makeLayer('Calque '+(++D.nameN));D.layers.splice(D.layers.indexOf(D.active)+1,0,L);D.active=L})}
function dupLayer(){if(D.layers.length>=30){toast('30 calques maximum.');return}const s=D.active;structOp(()=>{const L=makeLayer((s.name+' copie').slice(0,40));L.ctx.drawImage(s.canvas,0,0);Object.assign(L,{opacity:s.opacity,blend:s.blend,lockAlpha:s.lockAlpha,ref:s.ref,visible:s.visible});D.layers.splice(D.layers.indexOf(s)+1,0,L);D.active=L})}
function delLayer(){if(D.layers.length<2){toast('Il faut garder au moins un calque.');return}const L=D.active;structOp(()=>{const i=D.layers.indexOf(L);D.layers.splice(i,1);D.active=D.layers[Math.max(0,i-1)]})}
function mergeDown(){const up=D.active,i=D.layers.indexOf(up);if(i<1){toast('Pas de calque en dessous.');return}const lo=D.layers[i-1];
  const b=snap(),before=lo.ctx.getImageData(0,0,D.W,D.H);lo.ctx.save();lo.ctx.globalAlpha=up.opacity;lo.ctx.globalCompositeOperation=up.blend;lo.ctx.drawImage(up.canvas,0,0);lo.ctx.restore();
  const after=lo.ctx.getImageData(0,0,D.W,D.H);D.layers.splice(i,1);D.active=lo;lo.dirty=true;const a=snap();
  record({bytes:before.data.length*2,undo(){lo.ctx.putImageData(before,0,0);lo.dirty=true;restore(b)},redo(){lo.ctx.putImageData(after,0,0);lo.dirty=true;restore(a)}});renderLayers();markFull()}
function moveLayer(dir){const L=D.active,i=D.layers.indexOf(L),j=i+dir;if(j<0||j>=D.layers.length)return;structOp(()=>{D.layers.splice(i,1);D.layers.splice(j,0,L)})}
function clearLayer(){const L=D.active,before=L.ctx.getImageData(0,0,D.W,D.H);L.ctx.clearRect(0,0,D.W,D.H);L.dirty=true;record(pixEntry(L,{x:0,y:0,w:D.W,h:D.H},before));markFull();thumbSoon(L)}
async function importImage(file){if(!D||!file||!/^image\//.test(file.type)){toast('Choisis un fichier image.');return}if(D.layers.length>=30){toast('30 calques maximum.');return}
  try{const bm=await toBitmap(file);if(E.T)tCommit();const s=Math.min(1,D.W/bm.width,D.H/bm.height),w=bm.width*s,h=bm.height*s;
    structOp(()=>{const L=makeLayer((file.name||'Image importée').replace(/\.[a-z0-9]+$/i,'').slice(0,40));L.ctx.imageSmoothingQuality='high';L.ctx.drawImage(bm,(D.W-w)/2,(D.H-h)/2,w,h);D.layers.splice(D.layers.indexOf(D.active)+1,0,L);D.active=L});
    E.sel=null;setTool('transform');toast('Image importée : place-la puis valide.')}catch(e){toast('Impossible de lire cette image.')}}
let thumbT=new Map();
function thumbSoon(L){clearTimeout(thumbT.get(L.id));thumbT.set(L.id,setTimeout(()=>drawThumb(L),220))}
function drawThumb(L){if(!D)return;const c=$(`.ly[data-id="${CSS.escape(L.id)}"] canvas`);if(!c)return;const g=c.getContext('2d'),W=c.width,Hh=c.height;g.clearRect(0,0,W,Hh);const s=Math.min(W/D.W,Hh/D.H),w=D.W*s,h=D.H*s;g.imageSmoothingQuality='high';g.drawImage(L.canvas,(W-w)/2,(Hh-h)/2,w,h)}
function renderLayers(){if(!D)return;
  $('#lyList').innerHTML=[...D.layers].reverse().map(L=>`<div class="ly${L===D.active?' on':''}${L.visible?'':' hid'}" data-id="${esc(L.id)}"><button type="button" class="ib sm" data-a="vis" aria-label="${L.visible?'Masquer':'Afficher'} le calque">${icon(L.visible?'eye':'eyeoff',19)}</button><canvas class="ly-th chk" width="92" height="92"></canvas><div class="ly-meta"><div class="ly-name">${esc(L.name)}</div><div class="ly-sub">${Math.round(L.opacity*100)} %${L.blend!=='source-over'?' · '+esc(BLENDS.find(b=>b[0]===L.blend)[1]):''}${L.lockAlpha?' · transparence verrouillée':''}${L.ref?' · référence':''}</div></div></div>`).join('');
  D.layers.forEach(drawThumb);const L=D.active;
  $('#lyProps').innerHTML=`<label class="fld"><span>Nom du calque</span><input id="lyName" maxlength="40" value="${esc(L.name)}"></label>${slH('lyOp','Opacité',0,100,1,Math.round(L.opacity*100),Math.round(L.opacity*100)+' %')}<label class="fld"><span>Mode de fusion</span><select id="lyBlend">${BLENDS.map(([v,l])=>`<option value="${v}"${v===L.blend?' selected':''}>${l}</option>`).join('')}</select></label>${tgH('lyLock','Verrouiller la transparence (peindre seulement sur le dessin existant)',L.lockAlpha)}${tgH('lyRef','Calque de référence (pas envoyé à Grand Dieu tout-puissant)',!!L.ref)}<div class="btnrow"><button type="button" class="btn sm" data-ly="up">${icon('up',17)}Monter</button><button type="button" class="btn sm" data-ly="down">${icon('down',17)}Descendre</button><button type="button" class="btn sm" data-ly="clear">${icon('eraser',17)}Vider</button></div>`;
  const i=D.layers.indexOf(L);$('[data-lt="merge"]').disabled=i<1;$('[data-lt="del"]').disabled=D.layers.length<2}
function renderBg(){if(!D)return;const v=!D.bg?'none':D.bg==='#ffffff'?'#ffffff':'cur';$$('#bgSeg button').forEach(b=>b.classList.toggle('on',b.dataset.v===v))}
function refreshOnionList(){const s=$('#onSel');if(!s||!D)return;const mine=(D.info.dossier||'').trim().toLowerCase();
  const its=APP.items.filter(i=>i.id!==D.id&&i.image).sort((a,b)=>(b.dossier.trim().toLowerCase()===mine)-(a.dossier.trim().toLowerCase()===mine)||b.modifieLe-a.modifieLe);
  s.innerHTML='<option value="">Aucun</option>'+its.map(i=>`<option value="${esc(i.id)}"${i.id===E.onion.id?' selected':''}>${esc([i.dossier,i.posture||i.titre].filter(Boolean).join(' — '))}</option>`).join('')}

// Couleurs
function setColor(hex){if(!okHex(hex))return;hex=hex.toLowerCase();if(hex===E.color)return;E.prevColor=E.color;E.color=hex;const[r,g,b]=hexRgb(hex),[h,s,v]=rgb2hsv(r,g,b);E.hsv=[s?h:E.hsv[0],s,v];colorUI()}
function applyHSV(){const[r,g,b]=hsv2rgb(...E.hsv);E.color=rgbHex(r,g,b);colorUI()}
function colorUI(){const[h,s,v]=E.hsv;$('#sv').style.backgroundColor=`hsl(${h},100%,50%)`;$('#svK').style.left=s*100+'%';$('#svK').style.top=(1-v)*100+'%';$('#svK').style.background=E.color;
  $('#hueK').style.left=h/360*100+'%';$('#hueK').style.background=`hsl(${h},100%,50%)`;$('#cNow').style.background=E.color;$('#cPrev').style.background=E.prevColor;
  if(document.activeElement!==$('#hexIn'))$('#hexIn').value=E.color.slice(1).toUpperCase();$('#bSwatch').style.background=E.color;LS.set('color',E.color);if(E.tool==='brush'||E.tool==='shape')ovDirty=true}
function pushRecent(c){if(E.recent[0]===c)return;E.recent=[c,...E.recent.filter(x=>x!==c)].slice(0,16);LS.set('recent',E.recent);renderSwatches()}
function renderSwatches(){const sw=c=>`<button type="button" class="swb" data-c="${c}" style="background:${c}" aria-label="${c}" title="${c.toUpperCase()}"></button>`;
  $('#recent').innerHTML=E.recent.length?E.recent.map(sw).join(''):'<span class="hint" style="grid-column:1/-1;margin:0">Les couleurs que tu utilises apparaîtront ici.</span>';
  const p=APP.palette||DEF_PAL;$('#pal').innerHTML=p.map(sw).join('')+(APP.store&&APP.store.readOnly?'':`<button type="button" class="swadd" data-add aria-label="Ajouter la couleur actuelle" title="Ajouter la couleur actuelle">${icon('plus',18)}</button>`);
  $('#pal').classList.toggle('edit',E.palEdit);$('#palEdit').textContent=E.palEdit?'Terminé':'Modifier';$('#palEdit').hidden=!!(APP.store&&APP.store.readOnly);
  $('#palTitle').textContent=APP.store&&APP.store.kind==='cloud'?'Palette partagée':'Palette'}
function dragArea(el,fn){el.addEventListener('pointerdown',e=>{e.preventDefault();try{el.setPointerCapture(e.pointerId)}catch(_){}E.prevColor=E.color;fn(e);const mv=ev=>fn(ev),up=()=>{el.removeEventListener('pointermove',mv);el.removeEventListener('pointerup',up);el.removeEventListener('pointercancel',up)};el.addEventListener('pointermove',mv);el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up)})}
dragArea($('#sv'),e=>{const r=$('#sv').getBoundingClientRect();E.hsv=[E.hsv[0],clamp((e.clientX-r.left)/r.width,0,1),clamp(1-(e.clientY-r.top)/r.height,0,1)];applyHSV()});
dragArea($('#hue'),e=>{const r=$('#hue').getBoundingClientRect();E.hsv=[clamp((e.clientX-r.left)/r.width,0,1)*359.9,E.hsv[1],E.hsv[2]];applyHSV()});
$('#hexIn').addEventListener('change',e=>{const v='#'+e.target.value.replace(/[^0-9a-f]/gi,'').slice(0,6);if(okHex(v))setColor(v);else{e.target.value=E.color.slice(1).toUpperCase();toast('Code couleur invalide (6 caractères, ex. FF5533).')}});
$('#cPrev').addEventListener('click',()=>setColor(E.prevColor));
$('#recent').addEventListener('click',e=>{const b=e.target.closest('[data-c]');if(b)setColor(b.dataset.c)});
$('#pal').addEventListener('click',e=>{if(!APP.palette)APP.palette=DEF_PAL.slice();if(e.target.closest('[data-add]')){if(!APP.palette.includes(E.color)){APP.palette.push(E.color);savePalette();renderSwatches()}else toast('Cette couleur est déjà dans la palette.');return}
  const b=e.target.closest('[data-c]');if(!b)return;if(E.palEdit){APP.palette=APP.palette.filter(c=>c!==b.dataset.c);savePalette();renderSwatches()}else setColor(b.dataset.c)});
$('#palEdit').addEventListener('click',()=>{E.palEdit=!E.palEdit;renderSwatches()});
