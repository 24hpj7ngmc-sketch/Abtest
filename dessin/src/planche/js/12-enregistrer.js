// Enregistrer sur le téléphone, rouvrir un dessin, brouillons de secours.
function flatten({bg=true,only=null,envoi=false}={}){const o=mk(D.W,D.H),g=o.getContext('2d');if(bg&&D.bg){g.fillStyle=D.bg;g.fillRect(0,0,D.W,D.H)}
  for(const L of only?[only]:D.layers){if(!only&&(!L.visible||(envoi&&L.ref)))continue;g.globalAlpha=only?1:L.opacity;g.globalCompositeOperation=only?'source-over':L.blend;g.drawImage(L.canvas,0,0)}return o}
function scaled(src,s){if(s===1)return src;const o=mk(src.width*s,src.height*s),g=o.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(src,0,0,o.width,o.height);return o}
async function save(opt={}){
  if(!D||saving)return false;const st=APP.store;if(!st||st.readOnly){toast('Lecture seule : tu peux exporter, pas enregistrer.');return false}
  if(E.T)tCommit();if(S.on)return false;
  const copy=!!opt.copy,id=copy?uid():D.id,up=[];saving=true;renderState();
  try{
    const calques=[];
    for(const L of D.layers){let a=L.asset;if(copy||L.dirty||!a){a=await st.put(await toBlob(L.canvas));up.push(a)}calques.push({id:L.id,nom:L.name,opacite:Math.round(L.opacity*1000)/1000,visible:L.visible,fusion:L.blend,verrou:L.lockAlpha,ref:!!L.ref,asset:a})}
    const flat=flatten({bg:true}),img=await st.put(await toBlob(flat));up.push(img);
    const s=Math.min(1,360/Math.max(D.W,D.H)),th=scaled(flat,s),vig=await st.put(await toBlob(th));up.push(vig);flat.width=0;if(th!==flat)th.width=0;
    const t=now(),meta={titre:copy?(D.info.titre+' (copie)').slice(0,80):D.info.titre,dossier:D.info.dossier,posture:D.info.posture,statut:copy?'brouillon':D.info.statut,note:D.info.note||'',w:D.W,h:D.H,fond:D.bg||'',calques,image:img,vignette:vig,version:copy?1:(D.version||0)+1,creeLe:copy||!D.created?t:D.created,modifieLe:t,auteur:copy||!D.auteur?(APP.me||''):D.auteur,modifiePar:APP.me||'',...extraDe(D.extra)};if(copy)meta.envoi='';
    await st.write(id,meta);
    const old=copy?[]:[...D.known].filter(a=>!assetsOf(meta).includes(a));
    if(copy){draftDel(D.id);Object.assign(D.info,{titre:meta.titre,statut:'brouillon'});D.extra=extraDe(meta)}P2.cur=id;
    Object.assign(D,{id,version:meta.version,created:meta.creeLe,auteur:meta.auteur,known:new Set(assetsOf(meta))});
    try{sessionStorage.setItem('planche.ouvert',id)}catch(e){}
    D.layers.forEach((L,i)=>{L.asset=calques[i].asset;L.dirty=false});
    saving=false;E.unsaved=false;renderState();renderTitle();draftDel(id);for(const a of old)st.del(a);
    if(!opt.silent)toast(copy?'Copie enregistrée — tu travailles maintenant sur la copie.':'Enregistré sur ce téléphone');return true;
  }catch(e){saving=false;renderState();for(const a of up)st.del(a);toast(errMsg(e),4200);return false}
}
async function closeEditor(){
  openTok++;if(!D){showView('gal');return}if(S.on)return;if(E.T)tCommit();
  if(E.unsaved){const ro=!APP.store||APP.store.readOnly;
    const ch=await modal({title:'Quitter ce dessin ?',html:`<p>${ro?'Tu es en lecture seule : tes modifications seront perdues (pense à exporter).':'Tes dernières modifications ne sont pas enregistrées.'}</p>`,buttons:ro?[{label:'Annuler',value:null},{label:'Quitter',value:'quit',cls:'primary'}]:[{label:'Annuler',value:null},{label:'Quitter sans enregistrer',value:'quit'},{label:'Enregistrer et quitter',value:'save',cls:'primary'}]});
    if(!ch)return;if(ch==='save'){if(!await save())return}else draftDel(D.id)}
  // étape 9 : « ‹ Terminé » revient à la page 2D, sur ce dessin
  P2.cur=D.id;freeDoc();showView('gal');montrerCourant2()}
let openTok=0;
// le dessin ouvert est gardé (sessionStorage « planche.ouvert ») : un rechargement de la page le rouvre (20-demarrage.js)
async function openDrawing(id){const m=APP.items.find(i=>i.id===id);if(!m)return;const tok=++openTok;
  if(D)freeDoc();P2.cur=id;showView('ed');try{sessionStorage.setItem('planche.ouvert',id)}catch(e){}$('#busy').hidden=false;$('#busy').textContent='Ouverture…';
  try{const loaded=await Promise.all(m.calques.map(async c=>({c,bm:await toBitmap(await APP.store.blob(c.asset))})));if(tok!==openTok)return;
    const d={id:m.id,W:m.w,H:m.h,bg:m.fond||null,info:{titre:m.titre,dossier:m.dossier,posture:m.posture,statut:m.statut,note:m.note},extra:extraDe(m),layers:[],version:m.version,created:m.creeLe,auteur:m.auteur,known:new Set(assetsOf(m))};D=d;
    for(const{c,bm}of loaded){const L=makeLayer(c.nom);L.ctx.drawImage(bm,0,0);if(bm.close)bm.close();Object.assign(L,{id:c.id,opacity:c.opacite,visible:c.visible,blend:c.fusion,lockAlpha:c.verrou,ref:!!c.ref,asset:c.asset,dirty:false});d.layers.push(L)}
    d.nameN=d.layers.length;setupDoc(d);
    const dr=await draftGet(d.id);
    if(dr&&tok===openTok&&D===d&&dr.savedAt>(m.modifieLe||0)+1500&&dr.W===d.W&&dr.H===d.H){
      const ok=await modal({title:'Version non enregistrée retrouvée',html:`<p>Ce dessin a des modifications non enregistrées sur cet appareil (${esc(new Date(dr.savedAt).toLocaleString('fr-FR',{dateStyle:'short',timeStyle:'short'}))}). Tu veux les reprendre ?</p>`,buttons:[{label:'Non, les jeter',value:false},{label:'Reprendre',value:true,cls:'primary'}]});
      if(ok&&D===d)await applyDraft(dr);else if(ok===false)draftDel(d.id)}
  }catch(e){if(tok!==openTok)return;$('#busy').hidden=true;D=null;showView('gal');toast('Impossible d’ouvrir ce dessin.')}}
// Brouillons de secours (sur l'appareil)
let draftT=0;
function draftSoon(){clearTimeout(draftT);draftT=setTimeout(draftSave,9000)}
async function draftSave(){if(!D||!E.unsaved||saving||S.on||!APP.kv)return;if(performance.now()-lastInput<2500){draftSoon();return}const d=D;
  try{const layers=[];for(const L of d.layers)layers.push({id:L.id,nom:L.name,opacite:L.opacity,visible:L.visible,fusion:L.blend,verrou:L.lockAlpha,ref:!!L.ref,blob:await toBlob(L.canvas)});
    if(D!==d)return;await APP.kv.put('brouillons',d.id,{id:d.id,savedAt:now(),W:d.W,H:d.H,bg:d.bg,info:{...d.info},layers})}catch(e){}}
async function draftGet(id){try{return APP.kv?await APP.kv.get('brouillons',id):null}catch(e){return null}}
function draftDel(id){try{if(APP.kv)APP.kv.del('brouillons',id).catch(()=>{})}catch(e){}}
async function applyDraft(dr){const ls=[];for(const x of dr.layers){const bm=await toBitmap(x.blob);const L=makeLayer(String(x.nom||'Calque'));L.ctx.drawImage(bm,0,0);Object.assign(L,{id:x.id||uid(),opacity:clamp(+x.opacite,0,1),visible:x.visible!==false,blend:blendOk(x.fusion),lockAlpha:!!x.verrou,ref:!!x.ref,dirty:true});ls.push(L)}
  freeLayers(D.layers);D.layers=ls.length?ls:[makeLayer('Calque 1')];D.active=D.layers[D.layers.length-1];D.bg=okHex(dr.bg)?dr.bg:null;Object.assign(D.info,dr.info||{});H.list=[];H.i=0;E.unsaved=true;renderAll();markFull();toast('Version récupérée — pense à enregistrer.')}
