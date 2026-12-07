// Les dessins : leur fiche (normMeta), leurs infos, copie, téléchargement, ZIP d’un dossier, palette ; créer un dessin. Depuis l'étape 9 de
// l'Atelier pro (04/12), l'ancienne galerie (rangée par dossier) est remplacée par la page 2D (04-page2d.js), faite comme la page 3D.
const APP={store:null,kv:null,items:[],loaded:false,err:'',me:'',names:{},palette:null,persistDemande:false,protege:null};
const DEF_PAL=['#111111','#3a3b41','#7b7c83','#c5c5c9','#ffffff','#f7d9c4','#e3ab84','#a9673f','#5b3420','#e5392b','#ff8a2a','#ffd23f','#7cc242','#1f8a5b','#2fb5d6','#2457ff','#6a3fd1','#d63fa8'];
function normMeta(m){const n=v=>Math.round(clamp(+v||1,1,4096));return{id:String(m.id),titre:String(m.titre||'Sans titre').slice(0,80),dossier:String(m.dossier||'').slice(0,60),posture:String(m.posture||'').slice(0,60),statut:STATUTS[m.statut]?m.statut:'brouillon',note:String(m.note||'').slice(0,800),w:n(m.w),h:n(m.h),fond:okHex(m.fond)?m.fond:'',
  calques:Array.isArray(m.calques)?m.calques.filter(c=>c&&okId(c.asset)).slice(0,40).map(c=>({id:okId(c.id)?c.id:uid(),nom:String(c.nom||'Calque').slice(0,40),opacite:Number.isFinite(+c.opacite)?clamp(+c.opacite,0,1):1,visible:c.visible!==false,fusion:blendOk(c.fusion),verrou:!!c.verrou,ref:!!c.ref,asset:c.asset})):[],
  image:okId(m.image)?m.image:'',vignette:okId(m.vignette)?m.vignette:'',version:+m.version||0,creeLe:+m.creeLe||0,modifieLe:+m.modifieLe||0,auteur:okId(m.auteur)?m.auteur:'',modifiePar:okId(m.modifiePar)?m.modifiePar:'',...extraDe(m)}}
// étape 9 : les champs facultatifs d'un dessin (un dessin d'avant n'en a aucun et s'ouvre comme avant) : sa catégorie choisie (sinon elle se
// déduit de son dossier, 04-page2d.js), son origine (« main » : parti d'une photo), le modèle 3D sous lequel il a été dessiné (Dessiner
// par-dessus : son île, sa clé, son nom), le fichier envoyé à Frédéric (« heros/braise_debout.png », dans dessin/images/)
function extraDe(m){const x=m||{},d=x.dessus&&typeof x.dessus==='object'?x.dessus:null;
  return{categorie:typeof x.categorie==='string'&&/^(heros|batiments|cartes|divers|c:\d{1,6})$/.test(x.categorie)?x.categorie:'',origine:x.origine==='main'?'main':'app',
    dessus:d?{page:['index.html','toit.html','ile.html'].includes(d.page)?d.page:'',cle:String(d.cle||'').slice(0,120),nom:String(d.nom||'').slice(0,80)}:null,
    envoi:typeof x.envoi==='string'?x.envoi.slice(0,160):'',
    // (le Studio de l'Atelier, étape Concept : la création et la vue que ce dessin montre, dessin/src/js/12-studio5-concept.js)
    studio:x.studio&&typeof x.studio==='object'&&/^S[A-Z0-9]{5}$/.test(String(x.studio.id))&&['face','profil','dos'].includes(x.studio.vue)?{id:String(x.studio.id),vue:x.studio.vue}:null}}

// la phrase sous la liste de la page 2D : où sont les dessins, et s'ils sont protégés
function renderBadge(){const p=$('#v2stock'),st=APP.store;if(!st){p.textContent='';return}
  p.textContent=!st.persistent?'Stockage indisponible ici : tes dessins disparaîtront à la fermeture de la page. Exporte-les ou envoie-les avant.'
    :'Tes dessins restent sur ce téléphone tant que tu ne les envoies pas à Grand Dieu tout-puissant (« Envoyer à Grand Dieu tout-puissant », dans le menu ⋯ d’un dessin) : rien ne part tout seul sur internet.'+(APP.protege===true?' Stockage protégé : le téléphone ne les effacera pas pour faire de la place.':APP.protege===false?' Le téléphone peut les effacer s’il manque de place : exporte ou envoie ceux qui comptent.':'')}
function hydrateImgs(root){$$('img[data-asset]',root).forEach(im=>{const id=im.dataset.asset;if(!id||!APP.store)return;APP.store.src(id).then(u=>{if(u)im.src=u}).catch(()=>{})})}

// Les infos d'un dessin (titre, dossier, posture, statut, note) : la fenêtre de l'éditeur (11-barre.js, editInfo)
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
// le format et le fond de la feuille d'un dessin neuf : ceux donnés, sinon les derniers choisis (LS « fmt », « cw », « ch », « fond »)
function formatNeuf(o){let w=+o.w,h=+o.h;if(!(w>0&&h>0)){[w,h]=String(LS.get('fmt','2048x2048')).split('x').map(Number);if(!(w>0&&h>0)){w=clamp(+LS.get('cw',1200)||1200,16,4096);h=clamp(+LS.get('ch',1600)||1600,16,4096)}}
  const fond=o.fond!==undefined?o.fond:LS.get('fond','none');return{w:Math.round(w),h:Math.round(h),bg:okHex(fond)?fond:null}}
// un dessin neuf, une toile blanche : o = { id, titre, dossier, posture, w, h, fond, extra } ; l'éditeur s'ouvre dessus, il est enregistré tout de suite
async function creerDessin(o){
  if(!APP.store||APP.store.readOnly){toast('Tu n’as pas les droits pour créer un dessin ici.');return}
  const f=formatNeuf(o);if(D)freeDoc();
  const d={id:o.id||uid(),W:f.w,H:f.h,bg:f.bg,info:{titre:String(o.titre||'Dessin').slice(0,60),dossier:String(o.dossier||'').slice(0,40),posture:String(o.posture||'').slice(0,40),statut:'brouillon',note:''},extra:extraDe(o.extra),layers:[],version:0,created:0,auteur:'',known:new Set(),nameN:1};
  D=d;d.layers.push(makeLayer('Calque 1'));P2.cur=d.id;
  showView('ed');setupDoc(d);E.unsaved=true;renderState();
  await save({silent:true});
}
// « Nouvelle création › Dessiner en 2D » de l'Atelier (étape 4, 12-volet.js) : un dessin neuf, sans fenêtre, avec l'identifiant que l'Atelier
// a déjà rangé dans le projet (?neuf=<id>&titre=…&dossier=…) ; le format et le fond : les derniers choisis
const nouveauDepuisAtelier=(id,titre,dossier)=>creerDessin({id,titre,dossier});
async function dupDrawing(m){
  toast('Copie en cours…',8000);const up=[];const st=APP.store;
  try{const cal=[];for(const c of m.calques){const a=await st.put(await st.blob(c.asset));up.push(a);cal.push({...c,asset:a})}
    const img=m.image?await st.put(await st.blob(m.image)):'';if(img)up.push(img);
    const vig=m.vignette?await st.put(await st.blob(m.vignette)):'';if(vig)up.push(vig);
    const t=now(),meta={...m,titre:(m.titre+' (copie)').slice(0,80),posture:m.posture,statut:'brouillon',envoi:'',calques:cal,image:img,vignette:vig,version:1,creeLe:t,modifieLe:t,auteur:APP.me||'',modifiePar:APP.me||''};delete meta.id;
    const id=uid();await st.write(id,meta);toast('Copie créée : renomme la posture dans ses infos.');return id}
  catch(e){for(const a of up)st.del(a);toast('La copie a échoué.');return''}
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
