// La barre du haut de l’éditeur et son menu ⋯.
$('#bBack').innerHTML=icon('back',22)+'<span>Terminé</span>';$('#bUndo').innerHTML=icon('undo');$('#bRedo').innerHTML=icon('redo');$('#bFlip').innerHTML=icon('flip');$('#bMore').innerHTML=icon('more');$('#bPanel').innerHTML=icon('panel');$('#icSave').innerHTML=icon('save',19);
$('#bUndo').addEventListener('click',undo);$('#bRedo').addEventListener('click',redo);
$('#bZoom').addEventListener('click',fit);
$('#bFlip').addEventListener('click',()=>{if(!D)return;E.view.flip=!E.view.flip;const c=toDoc(SCR.w/2,SCR.h/2);pinDoc(c,SCR.w/2,SCR.h/2);viewChanged()});
$('#bSave').addEventListener('click',()=>save());
$('#bInfo').addEventListener('click',editInfo);
$('#bBack').addEventListener('click',closeEditor);
$('#bMore').addEventListener('click',async e=>{if(!D)return;const ro=!APP.store||APP.store.readOnly;const items=[];
  if(!ro)items.push({k:'info',label:'Infos et statut',ic:'info'},{k:'send',label:'Envoyer à Grand Dieu tout-puissant',ic:'send'},{k:'f3d',label:F3.pourDessin(D.id)?'Sa 3D…':'Faire en 3D…',ic:'cube'});
  items.push({k:'export',label:'Exporter (PNG, JPEG, calques)',ic:'download'},{k:'import',label:'Importer une image',ic:'image'});
  if(!ro)items.push({k:'copy',label:'Enregistrer une copie',ic:'copy'});
  items.push({k:'flip',label:'Vue miroir',ic:'flip'},{k:'fit',label:'Ajuster à l’écran',ic:'move'},{k:'keys',label:'Raccourcis et gestes',ic:'keys'});
  const k=await popMenu(e.currentTarget,items);
  if(k==='info')editInfo();else if(k==='send')envoyer();else if(k==='f3d')faire3dEditeur();else if(k==='export')exportDialog();else if(k==='import')$('#fileIn').click();else if(k==='copy')save({copy:true});
  else if(k==='flip')$('#bFlip').click();else if(k==='fit')fit();else if(k==='keys')helpBox()});
function renderTitle(){if(!D)return;$('#eTitle').textContent=D.info.titre||'Sans titre';$('#eSub').textContent=[D.info.dossier,D.info.posture,STATUTS[D.info.statut]].filter(Boolean).join(' · ')}
function renderState(){const st=APP.store,el=$('#eState');let t,cls='estate';if(saving)t='Enregistrement…';else if(!st||st.readOnly)t='Lecture seule';else if(E.unsaved){t='Non enregistré';cls+=' dirty'}else t='Enregistré';el.textContent=t;el.className=cls;$('#bSave').disabled=saving;$('#bSave').hidden=!st||st.readOnly}
function updUndo(){$('#bUndo').disabled=!(H.i>0||E.T);$('#bRedo').disabled=H.i>=H.list.length||!!E.T}
function renderAll(){renderTitle();renderState();renderRail();renderToolPanel();syncQuick();colorUI();renderSwatches();renderLayers();renderBg();refreshOnionList();updUndo();updateCbar();stageCursor();openTab(E.tab);$('#bPanel').classList.toggle('on',E.panel);$('#onOp').value=Math.round(E.onion.op*100);$('#onOpO').textContent=Math.round(E.onion.op*100)+' %'}
async function editInfo(){if(!D)return;if(APP.store.readOnly){toast('Lecture seule.');return}const r=await infoDialog('edit',D.info);if(!r)return;Object.assign(D.info,r);renderTitle();refreshOnionList();setUnsaved()}
function helpBox(){modal({title:'Raccourcis et gestes',wide:true,html:`<div class="keys">
<kbd>2 doigts (tape)</kbd><span>Annuler</span><kbd>3 doigts (tape)</kbd><span>Rétablir</span><kbd>2 doigts (glisser)</kbd><span>Déplacer, zoomer, tourner la vue</span>
<kbd>Ctrl Z</kbd><span>Annuler — <kbd>Ctrl Maj Z</kbd> rétablir</span><kbd>Ctrl S</kbd><span>Enregistrer</span>
<kbd>B</kbd><span>Pinceau</span><kbd>E</kbd><span>Gomme</span><kbd>G</kbd><span>Remplissage</span><kbd>I</kbd><span>Pipette (ou <kbd>Alt</kbd> + clic)</span><kbd>U</kbd><span>Formes</span><kbd>L</kbd><span>Sélection</span><kbd>V</kbd><span>Transformer</span><kbd>H</kbd><span>Main</span>
<kbd>[ ]</kbd><span>Taille du pinceau</span><kbd>Espace</kbd><span>Maintenir pour déplacer la vue</span><kbd>M</kbd><span>Vue miroir (pour vérifier les proportions)</span><kbd>0</kbd><span>Ajuster à l'écran — <kbd>1</kbd> taille réelle</span>
<kbd>Ctrl A</kbd><span>Tout sélectionner — <kbd>Ctrl D</kbd> désélectionner</span><kbd>Suppr</kbd><span>Effacer la sélection</span><kbd>Tab</kbd><span>Afficher ou masquer le panneau</span><kbd>Ctrl V</kbd><span>Coller une image comme nouveau calque</span></div>`,buttons:[{label:'OK',cls:'primary',value:true}]})}
