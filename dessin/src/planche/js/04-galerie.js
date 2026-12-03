// La galerie : les dessins rangés par héros, les infos d’un dessin, copie, suppression, ZIP d’un dossier, palette.
const APP={store:null,kv:null,items:[],loaded:false,err:'',me:'',names:{},filter:{q:'',st:'tous'},palette:null,persistDemande:false,protege:null};
const DEF_PAL=['#111111','#3a3b41','#7b7c83','#c5c5c9','#ffffff','#f7d9c4','#e3ab84','#a9673f','#5b3420','#e5392b','#ff8a2a','#ffd23f','#7cc242','#1f8a5b','#2fb5d6','#2457ff','#6a3fd1','#d63fa8'];
function normMeta(m){const n=v=>Math.round(clamp(+v||1,1,4096));return{id:String(m.id),titre:String(m.titre||'Sans titre').slice(0,80),dossier:String(m.dossier||'').slice(0,60),posture:String(m.posture||'').slice(0,60),statut:STATUTS[m.statut]?m.statut:'brouillon',note:String(m.note||'').slice(0,800),w:n(m.w),h:n(m.h),fond:okHex(m.fond)?m.fond:'',
  calques:Array.isArray(m.calques)?m.calques.filter(c=>c&&okId(c.asset)).slice(0,40).map(c=>({id:okId(c.id)?c.id:uid(),nom:String(c.nom||'Calque').slice(0,40),opacite:Number.isFinite(+c.opacite)?clamp(+c.opacite,0,1):1,visible:c.visible!==false,fusion:blendOk(c.fusion),verrou:!!c.verrou,ref:!!c.ref,asset:c.asset})):[],
  image:okId(m.image)?m.image:'',vignette:okId(m.vignette)?m.vignette:'',version:+m.version||0,creeLe:+m.creeLe||0,modifieLe:+m.modifieLe||0,auteur:okId(m.auteur)?m.auteur:'',modifiePar:okId(m.modifiePar)?m.modifiePar:''}}

// le badge « Sur ce téléphone » et la phrase sous le titre : où sont les dessins, et s'ils sont protégés
function renderBadge(){const b=$('#storeBadge'),st=APP.store;if(!st){b.hidden=true;return}b.hidden=false;
  b.innerHTML=icon('device',17)+'<span>Sur ce téléphone</span>';
  const t=!st.persistent?'Stockage indisponible ici : tes dessins disparaîtront à la fermeture de la page. Exporte-les ou envoie-les avant.'
    :'Tes dessins restent sur ce téléphone tant que tu ne les envoies pas à Frédéric (« Envoyer à Frédéric », dans le menu ⋯ d’un dessin) : rien ne part tout seul sur internet.'+(APP.protege===true?' Stockage protégé : le téléphone ne les effacera pas pour faire de la place.':APP.protege===false?' Le téléphone peut les effacer s’il manque de place : exporte ou envoie ceux qui comptent.':'');
  $('#stockNote').textContent=t;b.title=t;$('#bNew').hidden=false}

function renderGallery(){
  const g=$('#galBody');
  const items=APP.items;const counts={tous:items.length,brouillon:0,avalider:0,valide:0};items.forEach(i=>counts[i.statut]++);
  $('#chips').innerHTML=[['tous','Tous'],['brouillon','Brouillons'],['avalider','À valider'],['valide','Validés']].map(([k,l])=>`<button type="button" class="chip${APP.filter.st===k?' on':''}${k==='avalider'&&counts.avalider?' hot':''}" data-st="${k}">${l}<span class="n">${counts[k]}</span></button>`).join('');
  if(!APP.loaded){g.innerHTML=(APP.err?`<div class="note">${esc(APP.err)}</div>`:'')+`<div class="cards" style="margin-top:24px">${'<div class="skel"></div>'.repeat(6)}</div>`;return}
  const q=APP.filter.q.trim().toLowerCase();
  const list=items.filter(i=>(APP.filter.st==='tous'||i.statut===APP.filter.st)&&(!q||(i.titre+' '+i.dossier+' '+i.posture).toLowerCase().includes(q)));
  let html=APP.err?`<div class="note">${esc(APP.err)}</div>`:'';
  if(!items.length){
    html+=`<div class="empty">${ILL}<h2>La planche est vide</h2><p>Crée un premier dessin : choisis un héros, une posture, et c'est parti. Tout est rangé ici par héros.</p>${APP.store&&!APP.store.readOnly?'<button type="button" class="btn primary" data-newin="">+ Nouveau dessin</button>':''}</div>`;
    g.innerHTML=html;return}
  if(!list.length){g.innerHTML=html+`<div class="empty"><h2>Rien ne correspond</h2><p>Change la recherche ou le filtre.</p></div>`;return}
  const groups=new Map();
  for(const i of list){const k=i.dossier.trim().toLowerCase();if(!groups.has(k))groups.set(k,{name:i.dossier.trim()||'Sans dossier',items:[]});groups.get(k).items.push(i)}
  const keys=[...groups.keys()].sort((a,b)=>a===''?1:b===''?-1:a.localeCompare(b,'fr'));
  const ro=!APP.store||APP.store.readOnly;
  for(const k of keys){const gr=groups.get(k);gr.items.sort((a,b)=>b.modifieLe-a.modifieLe);
    html+=`<section class="grp"><div class="grp-h"><h2>${esc(gr.name)}</h2><span class="cnt">${gr.items.length} dessin${gr.items.length>1?'s':''}</span>${ro?'':`<button type="button" class="btn sm ghost" data-newin="${esc(k?gr.name:'')}">+ Posture</button>`}<button type="button" class="btn sm ghost" data-zip="${esc(k)}" title="Télécharger toutes les images de ce dossier">${icon('download',17)}ZIP</button></div><div class="cards">`+
    gr.items.map(i=>`<article class="card"><button type="button" class="card-open" data-open="${esc(i.id)}" aria-label="Ouvrir ${esc(i.titre)}"><div class="th chk"><img alt="" loading="lazy" data-asset="${esc(i.vignette)}"></div></button><div class="card-b"><div class="card-t"><span class="ttl" title="${esc(i.titre)}">${esc(i.titre)}</span><button type="button" class="ib sm" data-menu="${esc(i.id)}" aria-label="Options de ${esc(i.titre)}">${icon('more',19)}</button></div><div class="card-s">${esc(i.posture||'—')} · ${i.w}×${i.h}</div><div class="card-f"><span class="pill st-${i.statut}">${STATUTS[i.statut]}</span><span>${esc(ago(i.modifieLe))}</span><span class="who" data-uid="${esc(i.modifiePar)}">${esc(APP.names[i.modifiePar]||'')}</span></div></div></article>`).join('')+`</div></section>`}
  g.innerHTML=html;hydrateImgs(g);
}
function hydrateImgs(root){$$('img[data-asset]',root).forEach(im=>{const id=im.dataset.asset;if(!id||!APP.store)return;APP.store.src(id).then(u=>{if(u)im.src=u}).catch(()=>{})})}
const ILL=`<svg viewBox="0 0 330 190" aria-hidden="true"><g transform="rotate(-9 92 96)"><rect class="ill-card" x="40" y="30" width="104" height="132" rx="10"/><path class="ill-fig" d="M92 53a9 9 0 1 1 0 .1M92 71v37M92 80 72 95M92 80l21-11M92 108l-13 30M92 108l15 30"/></g><g transform="rotate(8 238 96)"><rect class="ill-card" x="186" y="30" width="104" height="132" rx="10"/><path class="ill-fig" d="M236 53a9 9 0 1 1 0 .1M236 71l2 34M237 80l-24 6M237 80l26-3M238 105l-20 31M238 105l20 31"/><path class="ill-acc" d="M263 77l18-26"/></g><rect class="ill-card" x="113" y="26" width="104" height="140" rx="10"/><path class="ill-fig" d="M165 50a9 9 0 1 1 0 .1M165 68v38M165 78l-17 18M165 78l19 16M165 106l-11 34M165 106l13 34"/><path class="ill-acc" d="M138 152c12-4 34-4 54 0"/></svg>`;

// Actions galerie
async function infoDialog(mode,m={}){
  const isNew=mode==='new';
  const dossiers=[...new Set(APP.items.map(i=>i.dossier.trim()).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'fr'));
  const FMTS=[['2048x2048','Carré 2048'],['1024x1024','Carré 1024'],['1536x2048','Portrait'],['2048x1536','Paysage'],['512x512','Sprite 512'],['perso','Perso']];
  let html=`<label class="fld"><span>Titre</span><input id="fTitre" maxlength="60" value="${esc(m.titre||'')}" placeholder="ex. Garde haute" autofocus></label>
  <div class="two"><label class="fld"><span>Héros (dossier)</span><input id="fDossier" list="dlDos" maxlength="40" value="${esc(m.dossier||'')}" placeholder="ex. Roc"></label>
  <label class="fld"><span>Posture</span><input id="fPosture" maxlength="40" value="${esc(m.posture||'')}" placeholder="ex. Attaque"></label></div>
  <datalist id="dlDos">${dossiers.map(d=>`<option value="${esc(d)}">`).join('')}</datalist>`;
  if(isNew)html+=`<div class="fld"><span>Format de la feuille</span>${segH('fmt',FMTS,LS.get('fmt','2048x2048'),true)}</div>
  <div class="two" id="fCustom" hidden><label class="fld"><span>Largeur (px)</span><input id="fW" type="number" inputmode="numeric" min="16" max="4096" value="${LS.get('cw',1200)}"></label><label class="fld"><span>Hauteur (px)</span><input id="fH" type="number" inputmode="numeric" min="16" max="4096" value="${LS.get('ch',1600)}"></label></div>
  <div class="fld"><span>Fond</span>${segH('fond',[['none','Transparent'],['#ffffff','Blanc']],LS.get('fond','none'))}</div>
  <p class="hint">Transparent est idéal pour les héros du jeu : tu pourras les poser directement sur n'importe quel décor.</p>`;
  else html+=`<div class="fld"><span>Statut</span>${segH('statut',Object.entries(STATUTS),m.statut||'brouillon')}</div><label class="fld"><span>Note pour toi (elle reste sur le téléphone)</span><textarea id="fNote" maxlength="800" placeholder="ex. Version avec l'épée plus longue">${esc(m.note||'')}</textarea></label>`;
  return modal({title:isNew?'Nouveau dessin':'Infos du dessin',html,
    onOpen:mm=>{const sync=()=>{const c=$('#fCustom',mm);if(c)c.hidden=segVal(mm,'fmt')!=='perso'};sync();mm.addEventListener('click',sync)},
    buttons:[{label:'Annuler',value:null},{label:isNew?'Créer':'OK',cls:'primary',
      validate:mm=>{const t=$('#fTitre',mm);if(!t.value.trim()){t.classList.add('bad');t.focus();return false}return true},
      collect:mm=>{const r={titre:$('#fTitre',mm).value.trim().slice(0,60),dossier:$('#fDossier',mm).value.trim().slice(0,40),posture:$('#fPosture',mm).value.trim().slice(0,40)};
        if(isNew){const f=segVal(mm,'fmt')||'2048x2048';LS.set('fmt',f);let w,h;if(f==='perso'){w=Math.round(clamp(+$('#fW',mm).value||1200,16,4096));h=Math.round(clamp(+$('#fH',mm).value||1600,16,4096));LS.set('cw',w);LS.set('ch',h)}else[w,h]=f.split('x').map(Number);r.w=w;r.h=h;r.fond=segVal(mm,'fond')||'none';LS.set('fond',r.fond)}
        else{r.statut=segVal(mm,'statut')||'brouillon';r.note=$('#fNote',mm).value.trim().slice(0,800)}
        return r}}]});
}
async function newDrawing(dossier){
  if(!APP.store||APP.store.readOnly){toast('Tu n’as pas les droits pour créer un dessin ici.');return}
  const r=await infoDialog('new',{dossier:dossier||''});if(!r)return;
  const d={id:uid(),W:r.w,H:r.h,bg:r.fond==='none'?null:r.fond,info:{titre:r.titre,dossier:r.dossier,posture:r.posture,statut:'brouillon',note:''},layers:[],version:0,created:0,auteur:'',known:new Set(),nameN:1};
  D=d;d.layers.push(makeLayer('Calque 1'));
  showView('ed');setupDoc(d);E.unsaved=true;renderState();
  await save({silent:true});
}
// « Nouvelle création › Dessiner en 2D » de l'Atelier (étape 4, 12-volet.js) : un dessin neuf, sans la fenêtre des infos, avec l'identifiant
// que l'Atelier a déjà rangé dans le projet (?neuf=<id>&titre=…&dossier=…) ; le format et le fond : les derniers choisis
async function nouveauDepuisAtelier(id,titre,dossier){
  if(!APP.store||APP.store.readOnly){toast('Tu n’as pas les droits pour créer un dessin ici.');return}
  let [w,h]=String(LS.get('fmt','2048x2048')).split('x').map(Number);
  if(!(w>0&&h>0)){w=clamp(+LS.get('cw',1200)||1200,16,4096);h=clamp(+LS.get('ch',1600)||1600,16,4096)}
  const fond=LS.get('fond','none');
  const d={id,W:w,H:h,bg:fond==='none'?null:fond,info:{titre:String(titre||'Dessin').slice(0,60),dossier:String(dossier||'').slice(0,40),posture:'',statut:'brouillon',note:''},layers:[],version:0,created:0,auteur:'',known:new Set(),nameN:1};
  D=d;d.layers.push(makeLayer('Calque 1'));
  showView('ed');setupDoc(d);E.unsaved=true;renderState();
  await save({silent:true});
}
async function cardMenu(id,anchor){
  const m=APP.items.find(i=>i.id===id);if(!m)return;const ro=APP.store.readOnly;
  const items=[{k:'open',label:'Ouvrir',ic:'brush'}];
  if(!ro)items.push({k:'info',label:'Infos et statut',ic:'info'},{k:'dup',label:'Dupliquer (nouvelle posture)',ic:'dup'});
  items.push({k:'png',label:'Télécharger en PNG',ic:'download'});
  if(!ro)items.push({k:'del',label:'Supprimer',ic:'trash',danger:true});
  const k=await popMenu(anchor,items);
  if(k==='open')openDrawing(id);
  else if(k==='info'){const r=await infoDialog('edit',m);if(r){try{await APP.store.patch(id,{...r,modifieLe:now(),modifiePar:APP.me||''});toast('Infos mises à jour')}catch(e){toast(errMsg(e))}}}
  else if(k==='dup')dupDrawing(m);
  else if(k==='png')dlDrawing(m);
  else if(k==='del'){if(await confirmBox('Supprimer ce dessin ?',`« ${m.titre} » sera supprimé de ce téléphone, avec tous ses calques. Impossible de revenir en arrière.`,'Supprimer',true)){try{await APP.store.remove(id);toast('Dessin supprimé')}catch(e){toast('La suppression a échoué.')}}}
}
async function dupDrawing(m){
  toast('Copie en cours…',8000);const up=[];const st=APP.store;
  try{const cal=[];for(const c of m.calques){const a=await st.put(await st.blob(c.asset));up.push(a);cal.push({...c,asset:a})}
    const img=m.image?await st.put(await st.blob(m.image)):'';if(img)up.push(img);
    const vig=m.vignette?await st.put(await st.blob(m.vignette)):'';if(vig)up.push(vig);
    const t=now(),meta={...m,titre:(m.titre+' (copie)').slice(0,80),posture:m.posture,statut:'brouillon',calques:cal,image:img,vignette:vig,version:1,creeLe:t,modifieLe:t,auteur:APP.me||'',modifiePar:APP.me||''};delete meta.id;
    await st.write(uid(),meta);toast('Copie créée : renomme la posture dans ses infos.')}
  catch(e){for(const a of up)st.del(a);toast('La copie a échoué.')}
}
async function dlDrawing(m){if(!m.image){toast('Ce dessin n’a pas encore d’image.');return}try{const b=await APP.store.blob(m.image);await saveFile(fileName(m)+'.png',b)}catch(e){toast('Téléchargement impossible.')}}
const fileName=m=>[m.dossier,m.posture||m.titre].filter(Boolean).map(slug).join('_')||'dessin';
async function zipGroup(key){
  const its=APP.items.filter(i=>i.dossier.trim().toLowerCase()===key&&i.image);if(!its.length){toast('Aucune image à télécharger dans ce dossier.');return}
  toast('Préparation du ZIP…',10000);
  try{const files=[],used=new Set();
    for(const i of its){let n=slug(i.posture||i.titre),k=n,c=2;while(used.has(k))k=n+'-'+c++;used.add(k);files.push({name:k+'.png',blob:await APP.store.blob(i.image)})}
    await saveFile(slug(its[0].dossier||'sans-dossier')+'.zip',await zipBlob(files))}
  catch(e){toast('Impossible de préparer le ZIP ici.')}
}
// enregistrer un fichier sur le téléphone : un vrai lien de téléchargement (<a download>), le fichier va dans « Téléchargements »
async function saveFile(name,blob){const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=name;a.rel='noopener';a.hidden=true;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),60000);toast('Téléchargé : '+name+' (dans Téléchargements)',3200);return true}
// la palette : gardée sur le téléphone
async function loadPalette(){const p=(LS.get('palette',null)||[]).filter(okHex);APP.palette=p.length?p.slice(0,60):DEF_PAL.slice();if(D)renderSwatches()}
function savePalette(){LS.set('palette',APP.palette)}
