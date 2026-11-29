// Interface commune : message en bas (toast), fenêtres (modal), menus.
let toastT=0;
function toast(msg,ms=2600){const t=$('#toast');t.textContent=msg;t.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>t.classList.remove('on'),ms)}
const segVal=(root,name)=>{const b=root.querySelector(`[data-seg="${name}"] .on`);return b?b.dataset.v:null};
document.addEventListener('click',e=>{const b=e.target.closest('.seg button');if(b&&b.parentElement.dataset.seg)[...b.parentElement.children].forEach(x=>x.classList.toggle('on',x===b))},true);
const segH=(name,opts,val,wrap)=>`<div class="seg${wrap?' wrap':''}" data-seg="${name}">${opts.map(([v,l])=>`<button type="button" data-v="${esc(v)}" class="${v===val?'on':''}">${esc(l)}</button>`).join('')}</div>`;
const slH=(id,label,min,max,step,val,out)=>`<div class="sl"><label for="${id}">${label}</label><output id="${id}O">${out}</output><input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${val}"></div>`;
const tgH=(id,label,on)=>`<label class="tg"><input type="checkbox" id="${id}"${on?' checked':''}><span class="sw"></span><span>${label}</span></label>`;

function modal({title,html,buttons,onOpen,wide}){return new Promise(res=>{
  const m=document.createElement('div');m.className='modal';
  m.innerHTML=`<div class="mbox${wide?' wide':''}" role="dialog" aria-modal="true" aria-label="${esc(title)}"><div class="mhead"><h2>${esc(title)}</h2><button type="button" class="ib" data-x aria-label="Fermer">${icon('close')}</button></div><div class="mbody">${html}</div><div class="mfoot">${buttons.map((b,i)=>`<button type="button" class="btn ${b.cls||''}" data-b="${i}">${esc(b.label)}</button>`).join('')}</div></div>`;
  document.body.append(m);let done=false;
  const close=v=>{if(done)return;done=true;m.remove();document.removeEventListener('keydown',kd,true);res(v)};
  const kd=e=>{if(e.key==='Escape'){e.stopPropagation();e.preventDefault();close(null)}else if(e.key==='Enter'&&e.target.tagName==='INPUT'){const p=buttons.findIndex(b=>/primary/.test(b.cls||''));if(p>=0){e.preventDefault();m.querySelector(`[data-b="${p}"]`).click()}}};
  document.addEventListener('keydown',kd,true);
  m.addEventListener('pointerdown',e=>{if(e.target===m)m._down=true});
  m.addEventListener('click',e=>{if((e.target===m&&m._down)||e.target.closest('[data-x]')){close(null);return}m._down=false;const b=e.target.closest('[data-b]');if(!b)return;const bt=buttons[+b.dataset.b];if(bt.validate&&!bt.validate(m))return;close(bt.collect?bt.collect(m):(bt.value!==undefined?bt.value:bt.label))});
  if(onOpen)onOpen(m,close);
  setTimeout(()=>{const f=m.querySelector('[autofocus]')||m.querySelector('.mfoot .primary');if(f)f.focus()},40);
})}
function popMenu(anchor,items){return new Promise(res=>{
  const m=document.createElement('div');m.className='pop';m.setAttribute('role','menu');
  m.innerHTML=items.map(i=>`<button type="button" role="menuitem" data-k="${i.k}" class="${i.danger?'danger':''}">${i.ic?icon(i.ic,19):''}<span>${esc(i.label)}</span></button>`).join('');
  document.body.append(m);
  const r=anchor.getBoundingClientRect(),mw=m.offsetWidth,mh=m.offsetHeight;
  let x=clamp(r.right-mw,8,innerWidth-mw-8),y=r.bottom+6;if(y+mh>innerHeight-8)y=Math.max(8,r.top-mh-6);
  m.style.left=x+'px';m.style.top=y+'px';
  let done=false;const close=k=>{if(done)return;done=true;m.remove();document.removeEventListener('pointerdown',out,true);document.removeEventListener('keydown',kd,true);res(k)};
  const out=e=>{if(!m.contains(e.target))close(null)};const kd=e=>{if(e.key==='Escape'){e.stopPropagation();close(null)}};
  setTimeout(()=>{document.addEventListener('pointerdown',out,true);document.addEventListener('keydown',kd,true);const f=m.querySelector('button');if(f)f.focus()},0);
  m.addEventListener('click',e=>{const b=e.target.closest('[data-k]');if(b)close(b.dataset.k)});
})}
const confirmBox=(title,text,okLabel,danger)=>modal({title,html:`<p>${esc(text)}</p>`,buttons:[{label:'Annuler',value:false},{label:okLabel,value:true,cls:danger?'primary danger-p':'primary'}]});
