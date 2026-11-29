// Le stockage sur le téléphone : IndexedDB (base « planche » : dessins, images, brouillons de secours).
function idbOpen(){return new Promise((res,rej)=>{try{const r=indexedDB.open('planche',1);r.onupgradeneeded=()=>{const d=r.result;['dessins','blobs','brouillons'].forEach(n=>{if(!d.objectStoreNames.contains(n))d.createObjectStore(n)})};r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error);r.onblocked=()=>rej(new Error('blocked'))}catch(e){rej(e)}})}
async function makeKV(){
  try{const d=await Promise.race([idbOpen(),sleep(3000).then(()=>{throw new Error('timeout')})]);
    const op=(s,mode,f)=>new Promise((res,rej)=>{let r;try{const tx=d.transaction(s,mode);r=f(tx.objectStore(s));tx.oncomplete=()=>res(r?r.result:undefined);tx.onerror=()=>rej(tx.error);tx.onabort=()=>rej(tx.error)}catch(e){rej(e)}});
    return{persistent:true,get:(s,k)=>op(s,'readonly',o=>o.get(k)),put:(s,k,v)=>op(s,'readwrite',o=>o.put(v,k)),del:(s,k)=>op(s,'readwrite',o=>o.delete(k)),all:s=>op(s,'readonly',o=>o.getAll())};
  }catch(e){const m={dessins:new Map(),blobs:new Map(),brouillons:new Map()};
    return{persistent:false,get:async(s,k)=>m[s].get(k),put:async(s,k,v)=>{m[s].set(k,v)},del:async(s,k)=>{m[s].delete(k)},all:async s=>[...m[s].values()]}}
}
function LocalStore(kv){
  const subs=new Set(),urls=new Map();
  const emit=async()=>{const all=await kv.all('dessins');subs.forEach(f=>f(all||[]))};
  const st={kind:'local',readOnly:false,persistent:kv.persistent,
    subscribe(cb){subs.add(cb);emit();return()=>subs.delete(cb)},
    async get(id){return(await kv.get('dessins',id))||null},
    async write(id,meta){await kv.put('dessins',id,{...meta,id});emit()},
    async patch(id,p){const m=await kv.get('dessins',id);if(m){await kv.put('dessins',id,{...m,...p});emit()}},
    async remove(id){const m=await kv.get('dessins',id);await kv.del('dessins',id);if(m)for(const a of assetsOf(m))await st.del(a);emit()},
    async put(blob){const id='b'+uid();await kv.put('blobs',id,blob);return id},
    async blob(id){const b=await kv.get('blobs',id);if(!b)throw new Error('introuvable');return b},
    async del(id){try{await kv.del('blobs',id)}catch(e){}const u=urls.get(id);if(u){URL.revokeObjectURL(u);urls.delete(id)}},
    async src(id){if(!okId(id))return'';if(urls.has(id))return urls.get(id);const b=await kv.get('blobs',id);if(!b)return'';const u=URL.createObjectURL(b);urls.set(id,u);return u}};
  return st;
}
// demander au navigateur de garder les dessins même quand le téléphone manque de place (Android : accordé d'office à une appli installée, sinon selon l'usage du site)
async function protegerStockage(){APP.persistDemande=true;try{if(navigator.storage&&navigator.storage.persist)APP.protege=(await navigator.storage.persisted())||(await navigator.storage.persist())}catch(e){APP.protege=false}renderBadge()}
// la capture que l'Atelier passe à Planche pour « Dessiner par-dessus » : base IndexedDB « atelier-passage » (la même que dans dessin/src/js/10-photo.js) ; on la prend et on l'efface
const PASSAGE={db:'atelier-passage',st:'images',k:'capture'};
function passagePrendre(){return new Promise((res,rej)=>{const r=indexedDB.open(PASSAGE.db,1);r.onupgradeneeded=()=>{if(!r.result.objectStoreNames.contains(PASSAGE.st))r.result.createObjectStore(PASSAGE.st)};r.onerror=()=>rej(r.error);
  r.onsuccess=()=>{const d=r.result;let v=null;try{const tx=d.transaction(PASSAGE.st,'readwrite'),o=tx.objectStore(PASSAGE.st),g=o.get(PASSAGE.k);g.onsuccess=()=>{v=g.result||null;if(v)o.delete(PASSAGE.k)};tx.oncomplete=()=>{d.close();res(v)};tx.onerror=tx.onabort=()=>{d.close();rej(tx.error)}}catch(e){d.close();rej(e)}}})}
