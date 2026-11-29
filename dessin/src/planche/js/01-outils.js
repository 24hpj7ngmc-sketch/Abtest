// Petits outils (sélecteurs, couleurs, toiles, noms de fichiers) et les icônes.
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,9);
const now=()=>Date.now();
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const LS={get(k,d){try{const v=localStorage.getItem('planche.'+k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem('planche.'+k,JSON.stringify(v))}catch(e){}}};
const okHex=c=>typeof c==='string'&&/^#[0-9a-f]{6}$/i.test(c);
const okId=s=>typeof s==='string'&&/^[A-Za-z0-9_.:@+~-]{1,120}$/.test(s);
const hexRgb=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
const rgbHex=(r,g,b)=>'#'+[r,g,b].map(v=>Math.round(clamp(v,0,255)).toString(16).padStart(2,'0')).join('');
function hsv2rgb(h,s,v){const f=n=>{const k=(n+h/60)%6;return(v-v*s*Math.max(0,Math.min(k,4-k,1)))*255};return[f(5),f(3),f(1)]}
function rgb2hsv(r,g,b){r/=255;g/=255;b/=255;const mx=Math.max(r,g,b),mn=Math.min(r,g,b),d=mx-mn;let h=0;if(d){if(mx===r)h=((g-b)/d)%6;else if(mx===g)h=(b-r)/d+2;else h=(r-g)/d+4;h*=60;if(h<0)h+=360}return[h,mx?d/mx:0,mx]}
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w));c.height=Math.max(1,Math.round(h));return c};
const cv=(w,h)=>{const c=mk(w,h);return{c,ctx:c.getContext('2d')}};
const toBlob=(c,t='image/png',q)=>new Promise((res,rej)=>c.toBlob(b=>b?res(b):rej(new Error('encode')),t,q));
async function toBitmap(b){if(window.createImageBitmap){try{return await createImageBitmap(b)}catch(e){}}return new Promise((res,rej)=>{const u=URL.createObjectURL(b),im=new Image();im.onload=()=>{res(im);setTimeout(()=>URL.revokeObjectURL(u),2000)};im.onerror=()=>{URL.revokeObjectURL(u);rej(new Error('image'))};im.src=u})}
const slug=s=>String(s||'').normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^A-Za-z0-9]+/g,'-').replace(/^-+|-+$/g,'').toLowerCase()||'dessin';
function ago(t){if(!t)return'';const s=(now()-t)/1000;if(s<60)return'à l’instant';if(s<3600)return'il y a '+Math.floor(s/60)+' min';if(s<86400)return'il y a '+Math.floor(s/3600)+' h';if(s<172800)return'hier';return new Date(t).toLocaleDateString('fr-FR',{day:'numeric',month:'short'})}
const STATUTS={brouillon:'Brouillon',avalider:'À valider',valide:'Validé'};
const assetsOf=m=>[...(m.calques||[]).map(c=>c.asset),m.image,m.vignette].filter(okId);
const BLENDS=[['source-over','Normal'],['multiply','Produit'],['screen','Écran'],['overlay','Incrustation'],['soft-light','Lumière douce'],['color','Couleur'],['lighter','Ajout']];
const blendOk=b=>BLENDS.some(x=>x[0]===b)?b:'source-over';
const errMsg=e=>{const c=e&&e.code;if(c==='quota_or_state'||c==='quota_exceeded')return'Stockage plein : supprime d’anciens dessins pour faire de la place.';if(c==='too_large')return'Image trop lourde pour être enregistrée (20 Mo max par calque).';if(c==='rate_limited'||c==='resource_exhausted')return'Trop de requêtes d’un coup, réessaie dans un instant.';return'L’enregistrement a échoué. Réessaie.'};

const IC={
brush:'<path d="M18.4 3.6a2 2 0 0 1 2.8 2.8L12 15.6 8.4 12z"/><path d="M8.4 12c-2.2 0-3.9 1.7-3.9 3.9 0 1.6-.8 2.9-2 3.6 4.4.7 8.3-1.1 9.5-3.9"/>',
eraser:'<path d="M8.5 20H20"/><path d="M4.6 15.4l9.9-9.9a2 2 0 0 1 2.8 0l2.2 2.2a2 2 0 0 1 0 2.8L11 19H8.2z"/><path d="M9 11l5 5"/>',
fill:'<path d="M5 11.5 11.5 5l7 7-6.5 6.5a2 2 0 0 1-2.8 0L5 14.3a2 2 0 0 1 0-2.8z"/><path d="M5 12h13.5"/><path d="M8.5 3.5l3 1.5"/><path d="M20.5 15.5s1.5 2 1.5 3a1.5 1.5 0 0 1-3 0c0-1 1.5-3 1.5-3z"/>',
picker:'<path d="M16.5 3.5a2.1 2.1 0 0 1 3 3l-2 2-3-3z"/><path d="M14.5 5.5l4 4"/><path d="M15.5 8.5 6 18v2h2l9.5-9.5"/>',
shape:'<rect x="3.5" y="10.5" width="9" height="9" rx="1.2"/><circle cx="15.5" cy="8.5" r="5"/>',
lasso:'<ellipse cx="12" cy="10" rx="8.5" ry="5.8" stroke-dasharray="3 2.6"/><path d="M8.3 15.4c-1.2 1.6-1 3.3.6 4.6"/>',
move:'<path d="M12 3v18M3 12h18"/><path d="M9 6l3-3 3 3M9 18l3 3 3-3M6 9l-3 3 3 3M18 9l3 3-3 3"/>',
hand:'<path d="M8 12V5.5a1.5 1.5 0 0 1 3 0V11"/><path d="M11 10V4.5a1.5 1.5 0 0 1 3 0V11"/><path d="M14 10.5V6a1.5 1.5 0 0 1 3 0v7"/><path d="M8 12V9.5a1.5 1.5 0 0 0-3 0V14c0 4 2.7 7 6.5 7h1c3 0 5.5-2.5 5.5-5.5V13"/>',
undo:'<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>',
redo:'<path d="M15 14l5-5-5-5"/><path d="M20 9H9.5a5.5 5.5 0 0 0 0 11H13"/>',
back:'<path d="M15 18l-6-6 6-6"/>',
flip:'<path d="M12 3v18" stroke-dasharray="2 2.4"/><path d="M9 7 4 17h5zM15 7l5 10h-5z"/>',
download:'<path d="M12 4v11"/><path d="M7 10l5 5 5-5"/><path d="M5 20h14"/>',
save:'<path d="M5 4h11l3 3v13H5z"/><path d="M8 4v5h7V4"/><path d="M8 20v-6h8v6"/>',
panel:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M15 4v16"/>',
plus:'<path d="M12 5v14M5 12h14"/>',
dup:'<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>',
merge:'<path d="M6 4h12M8 8h8"/><path d="M12 11v8"/><path d="M8.5 15.5 12 19l3.5-3.5"/>',
trash:'<path d="M4 7h16"/><path d="M10 11v6M14 11v6"/><path d="M6 7l1 13h10l1-13"/><path d="M9 7V4h6v3"/>',
eye:'<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
eyeoff:'<path d="M3 3l18 18"/><path d="M10.6 5.1A10 10 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3.2 4.2M6.6 6.6C3.7 8.4 2 12 2 12s3.6 7 10 7c1.9 0 3.5-.6 4.9-1.5"/>',
up:'<path d="M6 15l6-6 6 6"/>',down:'<path d="M6 9l6 6 6-6"/>',
image:'<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5L5 20"/>',
more:'<circle cx="5" cy="12" r="1.4" fill="currentColor"/><circle cx="12" cy="12" r="1.4" fill="currentColor"/><circle cx="19" cy="12" r="1.4" fill="currentColor"/>',
close:'<path d="M6 6l12 12M18 6 6 18"/>',check:'<path d="M5 12.5l4.5 4.5L19 7"/>',
search:'<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4-4"/>',
cloud:'<path d="M7 18a4.5 4.5 0 0 1-.6-9A6 6 0 0 1 18 8.5 4.8 4.8 0 0 1 17.5 18z"/>',
device:'<rect x="6" y="3" width="12" height="18" rx="2"/><path d="M11 18h2"/>',
info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>',
send:'<path d="M4 12 20 4l-6 16-3-7z"/><path d="M11 13l9-9"/>',
keys:'<rect x="2.5" y="6" width="19" height="12" rx="2"/><path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M7 14h10"/>',
copy:'<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>',
folder:'<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>'
};
const icon=(n,s=22)=>`<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[n]||''}</svg>`;
