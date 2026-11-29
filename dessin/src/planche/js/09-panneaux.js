// La barre d’outils, le panneau (Outil, Couleur, Calques) et la barre contextuelle.
const TOOLS=[['brush','Pinceau','B','brush'],['eraser','Gomme','E','eraser'],['fill','Remplissage','G','fill'],['picker','Pipette','I','picker'],['shape','Formes','U','shape'],['lasso','Sélection','L','lasso'],['transform','Transformer','V','move'],['hand','Main (déplacer la vue)','H','hand']];
$('#tools').innerHTML=TOOLS.map(([t,l,k,ic])=>`<button type="button" class="tb" data-tool="${t}" title="${l} (${k})" aria-label="${l}">${icon(ic,23)}</button>`).join('');
function setTool(t){if(!D)return;if(S.on)return;if(t===E.tool){if(t==='transform'&&!E.T)tStart();return}
  if(E.T&&t!=='transform')tCommit();if(!['picker','transform'].includes(E.tool))E.prev=E.tool;E.tool=t;
  renderRail();renderToolPanel();syncQuick();stageCursor();ovDirty=true;req();if(t==='transform')tStart();updateCbar()}
function renderRail(){$$('#tools .tb').forEach(b=>b.classList.toggle('on',b.dataset.tool===E.tool))}
function stageCursor(){stageEl.classList.remove(...[...stageEl.classList].filter(c=>c.startsWith('t-')));stageEl.classList.add('t-'+E.tool);stageEl.classList.toggle('space',spaceDown)}
function renderToolPanel(){const t=E.tool;let h='';const sizeSl=o=>slH('oSize','Taille',0,1000,1,Math.round(vFromSize(o.size,maxSize())*1000),o.size+' px');
  if(t==='brush'){const p=curPreset();h+=`<h3>Pinceaux</h3><div class="presets">${E.presets.map(q=>`<button type="button" class="pre${q.id===E.pid?' on':''}" data-pre="${q.id}"><canvas width="300" height="80" aria-hidden="true"></canvas><span>${q.nom}</span></button>`).join('')}</div>`+sizeSl(p)+slH('oOp','Opacité',1,100,1,Math.round(p.op*100),Math.round(p.op*100)+' %')+(p.pixel?'<p class="hint">Pixel : bords nets, idéal pour des sprites en pixel art. Zoome fort pour placer chaque point.</p>':slH('oSm','Stabilisateur (lisse le trait)',0,100,1,p.smooth,p.smooth)+tgH('oPs','Pression → épaisseur',p.pSize)+tgH('oPf','Pression → densité',p.pFlow))}
  else if(t==='eraser'){const e=E.eraser;h+=`<h3>Gomme</h3>`+segH('ekind',[['dure','Dure'],['douce','Douce'],['pixel','Pixel']],e.kind)+sizeSl(e)+slH('oOp','Opacité',1,100,1,Math.round(e.op*100),Math.round(e.op*100)+' %')+(e.kind==='pixel'?'':slH('oSm','Stabilisateur',0,100,1,e.smooth,e.smooth)+tgH('oPs','Pression → épaisseur',e.pSize))}
  else if(t==='fill'){const f=E.fill;h+=`<h3>Remplissage</h3>`+slH('oTol','Tolérance',0,100,1,f.tol,f.tol+' %')+slH('oGrow','Déborder sous le trait',0,4,1,f.grow,f.grow+' px')+`<div class="sl"><label>Zone détectée sur</label></div>`+segH('fref',[['tous','Tous les calques'],['calque','Ce calque']],f.all?'tous':'calque')+slH('oOp','Opacité',1,100,1,Math.round(f.op*100),Math.round(f.op*100)+' %')+`<p class="hint">Astuce : dessine le contour sur un calque et remplis sur un calque en dessous, avec « Tous les calques ».</p>`}
  else if(t==='shape'){const s=E.shape;h+=`<h3>Formes</h3>`+segH('skind',[['ligne','Ligne'],['rect','Rectangle'],['ellipse','Ellipse']],s.kind)+tgH('oFilled','Forme pleine',s.filled)+sizeSl(s)+slH('oOp','Opacité',1,100,1,Math.round(s.op*100),Math.round(s.op*100)+' %')+`<p class="hint">Maintiens <kbd>Maj</kbd> pour des angles à 45° ou des formes parfaites.</p>`}
  else if(t==='picker')h+=`<h3>Pipette</h3><p class="hint">Touche le dessin pour prendre sa couleur, puis tu reviens à l'outil précédent. Raccourci : <kbd>Alt</kbd> + clic avec le pinceau.</p>`;
  else if(t==='lasso')h+=`<h3>Sélection</h3><p class="hint">Entoure une zone. Ensuite tu peux la déplacer ou la redimensionner (Transformer), l'effacer ou la copier sur un nouveau calque. Le pinceau ne peint plus qu'à l'intérieur.</p><div class="btnrow"><button type="button" class="btn sm" data-cb="sall">Tout sélectionner</button>${E.sel?'<button type="button" class="btn sm" data-cb="snone">Désélectionner</button>':''}</div>`;
  else if(t==='transform')h+=`<h3>Transformer</h3><p class="hint">Glisse pour déplacer. Tire un coin pour agrandir ou réduire, la poignée ronde pour tourner (<kbd>Maj</kbd> : par 15°). Agit sur la sélection, sinon sur tout le calque.</p>`;
  else h+=`<h3>Main</h3><p class="hint">Glisse pour déplacer la vue. Partout ailleurs : deux doigts pour zoomer et tourner, ou <kbd>Espace</kbd> + glisser à la souris, molette pour zoomer.</p>`;
  h+=`<h3>Réglages</h3>`+tgH('oSym','Symétrie verticale (miroir gauche/droite)',E.opts.sym)+tgH('oPen','Stylet uniquement : les doigts servent à naviguer',E.opts.penOnly)+tgH('oRot','Rotation de la vue à deux doigts',E.opts.rot)+`<div class="sl"><label>Sensibilité du stylet</label></div>`+segH('curve',[['douce','Douce'],['normale','Normale'],['ferme','Ferme']],E.opts.curve);
  $('#pOutil').innerHTML=h;if(t==='brush')drawPresetPreviews()}
function drawPresetPreviews(){const ink=getComputedStyle(document.body).color.match(/\d+/g)||[22,23,26];const col=rgbHex(+ink[0],+ink[1],+ink[2]);
  $$('#pOutil .pre').forEach(b=>{const p=E.presets.find(q=>q.id===b.dataset.pre),c=b.querySelector('canvas'),g=c.getContext('2d');g.clearRect(0,0,c.width,c.height);
    if(p.pixel){g.fillStyle=col;for(let i=0;i<14;i++){const x=40+i*16,y=40+Math.round(Math.sin(i/13*Math.PI*2)*14/8)*8;g.fillRect(x,y-4,8,8)}return}
    const sz=clamp(p.size,4,22)*1.6,tip=getTip({...p,size:sz,id:'prev-'+p.id},col);
    for(let t=0;t<=1;t+=.004){const x=24+t*252,y=40+Math.sin(t*Math.PI*2)*18,pp=Math.sin(t*Math.PI);const d=sz*(p.pSize?(p.minSize+(1-p.minSize)*pp):1);g.globalAlpha=clamp(p.flow*(p.pFlow?(.12+.88*pp):1)*p.op,0,1)*(p.flow<.2?1:.9);
      if(p.grain){g.save();g.translate(x,y);g.rotate(Math.random()*6.28);g.drawImage(tip,-d/2,-d/2,d,d);g.restore()}else g.drawImage(tip,x-d/2,y-d/2,d,d)}g.globalAlpha=1})}
function syncQuick(){const o=toolObj(),hasSize=o&&'size'in o;$('#vsSizeW').classList.toggle('off',!hasSize);$('#vsOpW').classList.toggle('off',!o);
  if(hasSize){$('#vsSize').style.setProperty('--v',vFromSize(o.size,maxSize()));$('#vsSizeL').textContent=o.size;$('#vsSize').setAttribute('aria-valuenow',o.size)}
  if(o){$('#vsOp').style.setProperty('--v',o.op);$('#vsOpL').textContent=Math.round(o.op*100)+'%';$('#vsOp').setAttribute('aria-valuenow',Math.round(o.op*100))}}
function vslider(el,onv){let drag=false;const set=e=>{const r=el.getBoundingClientRect();onv(clamp(1-(e.clientY-r.top-14)/(r.height-28),0,1))};
  el.addEventListener('pointerdown',e=>{e.preventDefault();drag=true;try{el.setPointerCapture(e.pointerId)}catch(_){}set(e)});el.addEventListener('pointermove',e=>{if(drag)set(e)});
  const end=()=>{if(!drag)return;drag=false;persistTool();renderToolPanel()};el.addEventListener('pointerup',end);el.addEventListener('pointercancel',end);
  el.addEventListener('keydown',e=>{const v=+getComputedStyle(el).getPropertyValue('--v')||0;if(e.key==='ArrowUp'||e.key==='ArrowRight'){onv(clamp(v+.03,0,1));e.preventDefault()}else if(e.key==='ArrowDown'||e.key==='ArrowLeft'){onv(clamp(v-.03,0,1));e.preventDefault()}})}
vslider($('#vsSize'),v=>{const o=toolObj();if(!o||!('size'in o))return;o.size=sizeFromV(v,maxSize());syncQuick();ovDirty=true;if(!E.hover&&SCR.w)E.hover={x:SCR.w/2,y:SCR.h/2};req()});
vslider($('#vsOp'),v=>{const o=toolObj();if(!o)return;o.op=Math.max(.01,Math.round(v*100)/100);syncQuick()});
$('#pOutil').addEventListener('input',e=>{const t=e.target,o=toolObj(),out=s=>{const x=$('#'+t.id+'O');if(x)x.textContent=s};
  if(t.id==='oSize'&&o){o.size=sizeFromV(t.value/1000,maxSize());out(o.size+' px');ovDirty=true;req()}
  else if(t.id==='oOp'&&o){o.op=t.value/100;out(t.value+' %')}
  else if(t.id==='oSm'&&o){o.smooth=+t.value;out(t.value)}
  else if(t.id==='oTol'){E.fill.tol=+t.value;out(t.value+' %')}
  else if(t.id==='oGrow'){E.fill.grow=+t.value;out(t.value+' px')}
  else return;persistTool();syncQuick()});
$('#pOutil').addEventListener('change',e=>{const t=e.target;if(t.type!=='checkbox')return;
  if(t.id==='oPs'){(E.tool==='eraser'?E.eraser:curPreset()).pSize=t.checked;if(E.tool==='brush')drawPresetPreviews()}else if(t.id==='oPf'){curPreset().pFlow=t.checked;drawPresetPreviews()}
  else if(t.id==='oFilled')E.shape.filled=t.checked;else if(t.id==='oSym'){E.opts.sym=t.checked;ovDirty=true;req()}else if(t.id==='oPen')E.opts.penOnly=t.checked;
  else if(t.id==='oRot'){E.opts.rot=t.checked;if(!t.checked&&D&&E.view.r){const c=toDoc(SCR.w/2,SCR.h/2);E.view.r=0;pinDoc(c,SCR.w/2,SCR.h/2);viewChanged()}}persistTool()});
$('#pOutil').addEventListener('click',e=>{const pre=e.target.closest('[data-pre]');if(pre){E.pid=pre.dataset.pre;LS.set('pid',E.pid);renderToolPanel();syncQuick();return}
  const sg=e.target.closest('.seg button');if(sg){const n=sg.parentElement.dataset.seg,v=sg.dataset.v;if(n==='ekind'){E.eraser.kind=v;renderToolPanel();syncQuick()}else if(n==='skind')E.shape.kind=v;else if(n==='fref')E.fill.all=v==='tous';else if(n==='curve')E.opts.curve=v;persistTool();return}
  const cb=e.target.closest('[data-cb]');if(cb)cbarAct(cb.dataset.cb)});
$('#tools').addEventListener('click',e=>{const b=e.target.closest('[data-tool]');if(b)setTool(b.dataset.tool)});
$('#bSwatch').addEventListener('click',()=>{openTab('couleur',true)});
function openTab(t,force){E.tab=t;$$('.tabs button').forEach(b=>b.classList.toggle('on',b.dataset.tab===t));$('#pOutil').hidden=t!=='outil';$('#pCouleur').hidden=t!=='couleur';$('#pCalques').hidden=t!=='calques';if(force&&!E.panel)togglePanel(true);if(t==='couleur')colorUI()}
$$('.tabs button').forEach(b=>b.addEventListener('click',()=>openTab(b.dataset.tab)));
function togglePanel(v){E.panel=v===undefined?!E.panel:v;$('#panel').hidden=!E.panel;$('#bPanel').classList.toggle('on',E.panel)}
$('#bPanel').addEventListener('click',()=>togglePanel());
function updateCbar(){const b=$('#cbar');let h='';
  if(E.T)h=`<span class="cb-l">${tLabel()}</span><button type="button" data-cb="fh" title="Retourner horizontalement">↔</button><button type="button" data-cb="fv" title="Retourner verticalement">↕</button><button type="button" data-cb="tcancel">Annuler</button><button type="button" data-cb="tok" class="primary">Valider</button>`;
  else if(E.sel)h=`<button type="button" data-cb="snone">Désélectionner</button><button type="button" data-cb="sclear">Effacer</button><button type="button" data-cb="slayer">Copier en calque</button><button type="button" data-cb="stransform">Transformer</button>`;
  b.hidden=!h;b.innerHTML=h;if(E.tool==='lasso'&&$('#pOutil').querySelector('[data-cb="sall"]'))renderToolPanel()}
function cbarAct(k){if(!D)return;const T=E.T;
  if(k==='fh'&&T){T.fx*=-1;markFull();ovDirty=true}else if(k==='fv'&&T){T.fy*=-1;markFull();ovDirty=true}
  else if(k==='tok'||k==='tcancel'){if(k==='tok')tCommit();else tCancel();setTool(E.prev);if(D.apresT){if(D.layers.includes(D.apresT))D.active=D.apresT;D.apresT=null;renderLayers();toast('Dessine maintenant sur « '+D.active.name+' ».')}}
  else if(k==='snone')selNone();else if(k==='sclear')selClear();else if(k==='slayer')selToLayer();else if(k==='stransform')setTool('transform');else if(k==='sall')selAll();req()}
$('#cbar').addEventListener('click',e=>{const b=e.target.closest('[data-cb]');if(b)cbarAct(b.dataset.cb)});

// Panneau calques
$('.lytools').addEventListener('click',e=>{const b=e.target.closest('[data-lt]');if(!b||!D||S.on)return;if(E.T)tCommit();const k=b.dataset.lt;
  if(k==='add')addLayer();else if(k==='dup')dupLayer();else if(k==='merge')mergeDown();else if(k==='del')delLayer();else if(k==='import')$('#fileIn').click()});
$$('.lytools [data-lt]').forEach(b=>b.innerHTML=icon({add:'plus',dup:'dup',merge:'merge',import:'image',del:'trash'}[b.dataset.lt],20));
$('#fileIn').addEventListener('change',e=>{const f=e.target.files&&e.target.files[0];e.target.value='';if(f)importImage(f)});
$('#lyList').addEventListener('click',e=>{if(!D||S.on)return;const row=e.target.closest('.ly');if(!row)return;const L=D.layers.find(l=>l.id===row.dataset.id);if(!L)return;
  if(e.target.closest('[data-a="vis"]')){structOp(()=>{L.visible=!L.visible});return}if(E.T&&E.T.L!==L)tCommit();if(L!==D.active){D.active=L;renderLayers()}});
let opSnap=null;
$('#lyProps').addEventListener('input',e=>{if(!D)return;const L=D.active;if(e.target.id==='lyOp'){if(!opSnap)opSnap=snap();L.opacity=e.target.value/100;$('#lyOpO').textContent=e.target.value+' %';markFull();const s=$(`.ly[data-id="${CSS.escape(L.id)}"] .ly-sub`);if(s)s.firstChild.textContent=e.target.value+' %'}});
$('#lyProps').addEventListener('change',e=>{if(!D)return;const L=D.active,t=e.target;
  if(t.id==='lyOp'&&opSnap){const b=opSnap,a=snap();opSnap=null;record({bytes:0,undo(){restore(b)},redo(){restore(a)}});renderLayers()}
  else if(t.id==='lyName'){const v=t.value.trim().slice(0,40)||L.name;if(v!==L.name)structOp(()=>{L.name=v})}
  else if(t.id==='lyBlend')structOp(()=>{L.blend=blendOk(t.value)});
  else if(t.id==='lyLock')structOp(()=>{L.lockAlpha=t.checked});
  else if(t.id==='lyRef')structOp(()=>{L.ref=t.checked})});
$('#lyProps').addEventListener('click',e=>{const b=e.target.closest('[data-ly]');if(!b||!D||S.on)return;if(E.T)tCommit();const k=b.dataset.ly;if(k==='up')moveLayer(1);else if(k==='down')moveLayer(-1);else if(k==='clear')clearLayer()});
$('#bgSeg').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||!D)return;const v=b.dataset.v,nv=v==='none'?null:v==='cur'?E.color:'#ffffff';if(nv===D.bg)return;structOp(()=>{D.bg=nv})});
$('#onSel').addEventListener('change',async e=>{const id=e.target.value;E.onion.id=id;E.onion.img=null;markFull();if(!id)return;const m=APP.items.find(i=>i.id===id);if(!m||!m.image)return;
  try{const bm=await toBitmap(await APP.store.blob(m.image));if(E.onion.id===id&&D){E.onion.img=bm;markFull()}}catch(_){toast('Impossible de charger ce dessin.')}});
$('#onOp').addEventListener('input',e=>{E.onion.op=e.target.value/100;$('#onOpO').textContent=e.target.value+' %';if(E.onion.img)markFull()});
