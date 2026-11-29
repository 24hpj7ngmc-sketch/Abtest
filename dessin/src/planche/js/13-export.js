// Exporter : PNG, JPEG, ou tous les calques dans un ZIP.
async function exportDialog(){if(!D)return;if(E.T)tCommit();
  const r=await modal({title:'Exporter',wide:true,html:`<div class="fld"><span>Contenu</span>${segH('xw',[['image','Image complète'],['layer','Calque actif'],['layers','Tous les calques (ZIP)']],LS.get('xw','image'),true)}</div>
  <div class="two"><div class="fld"><span>Format</span>${segH('xf',[['png','PNG'],['jpg','JPEG']],LS.get('xf','png'))}</div><div class="fld"><span>Taille</span>${segH('xs',[['1','100 %'],['0.5','50 %'],['0.25','25 %']],LS.get('xs','1'))}</div></div>
  <div class="fld"><span>Fond</span>${segH('xb',[['transp','Transparent'],['fond','Avec le fond']],LS.get('xb','transp'))}</div>
  ${tgH('xTrim','Recadrer au plus près du dessin (pratique pour les sprites du jeu)',LS.get('xt',true))}
  <p class="hint">Le JPEG n'a pas de transparence : il prend un fond blanc. Pour le jeu, garde PNG + transparent.</p>`,
  buttons:[{label:'Annuler',value:null},{label:'Télécharger',cls:'primary',collect:m=>({w:segVal(m,'xw'),f:segVal(m,'xf'),s:+segVal(m,'xs'),b:segVal(m,'xb'),trim:$('#xTrim',m).checked})}]});
  if(!r)return;LS.set('xw',r.w);LS.set('xf',r.f);LS.set('xs',String(r.s));LS.set('xb',r.b);LS.set('xt',r.trim);
  const base=fileName(D.info);
  try{if(r.w==='layers'){toast('Préparation du ZIP…',9000);const files=[];let i=0;for(const L of D.layers){i++;let c=flatten({only:L});c=scaled(c,r.s);files.push({name:String(i).padStart(2,'0')+'-'+slug(L.name)+'.png',blob:await toBlob(c)})}await saveFile(base+'_calques.zip',await zipBlob(files));return}
    let c=r.w==='layer'?flatten({only:D.active}):flatten({bg:r.b==='fond'});
    if(r.f==='jpg'){const o=mk(c.width,c.height),g=o.getContext('2d');g.fillStyle=D.bg&&r.b==='fond'?D.bg:'#ffffff';g.fillRect(0,0,o.width,o.height);g.drawImage(c,0,0);c=o}
    if(r.trim){const bb=contentBox(c.getContext('2d').getImageData(0,0,c.width,c.height));if(bb&&r.f!=='jpg'){const o=mk(bb.w,bb.h);o.getContext('2d').drawImage(c,-bb.x,-bb.y);c=o}}
    c=scaled(c,r.s);await saveFile(base+(r.w==='layer'?'_'+slug(D.active.name):'')+(r.f==='jpg'?'.jpg':'.png'),await toBlob(c,r.f==='jpg'?'image/jpeg':'image/png',.92))}
  catch(e){toast(r.w==='layers'?'Impossible de préparer le ZIP ici.':'L’export a échoué.')}}
// un ZIP sans compression (les PNG sont déjà compressés), fabriqué ici : ni bibliothèque ni réseau. files = [{name, blob}]
const CRC=(()=>{const t=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xedb88320^(c>>>1):c>>>1;t[n]=c>>>0}return t})();
const crc32=u=>{let c=0xffffffff;for(let i=0;i<u.length;i++)c=CRC[(c^u[i])&255]^(c>>>8);return(c^0xffffffff)>>>0};
async function zipBlob(files){const enc=new TextEncoder(),parts=[],cen=[],d=new Date();let off=0;
  const tm=(d.getHours()<<11)|(d.getMinutes()<<5)|(d.getSeconds()>>1),dt=((d.getFullYear()-1980)<<9)|((d.getMonth()+1)<<5)|d.getDate();
  for(const f of files){const data=new Uint8Array(await f.blob.arrayBuffer()),nm=enc.encode(f.name),crc=crc32(data);
    const h=new DataView(new ArrayBuffer(30));h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);h.setUint16(6,0x0800,true);h.setUint16(10,tm,true);h.setUint16(12,dt,true);h.setUint32(14,crc,true);h.setUint32(18,data.length,true);h.setUint32(22,data.length,true);h.setUint16(26,nm.length,true);
    const c=new DataView(new ArrayBuffer(46));c.setUint32(0,0x02014b50,true);c.setUint16(4,20,true);c.setUint16(6,20,true);c.setUint16(8,0x0800,true);c.setUint16(12,tm,true);c.setUint16(14,dt,true);c.setUint32(16,crc,true);c.setUint32(20,data.length,true);c.setUint32(24,data.length,true);c.setUint16(28,nm.length,true);c.setUint32(42,off,true);
    parts.push(h.buffer,nm,data);cen.push(c.buffer,nm);off+=30+nm.length+data.length}
  const taille=cen.reduce((s,x)=>s+x.byteLength,0),e=new DataView(new ArrayBuffer(22));e.setUint32(0,0x06054b50,true);e.setUint16(8,files.length,true);e.setUint16(10,files.length,true);e.setUint32(12,taille,true);e.setUint32(16,off,true);
  return new Blob([...parts,...cen,e.buffer],{type:'application/zip'})}
