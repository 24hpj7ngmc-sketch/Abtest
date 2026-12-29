/* ---------- page produit : 1 son nom en géant derrière, 2 et 3 la vitrine */
let actif=null;
function produit(id){const p=par[id],el=$('#v-produit'),B=bornes(p);let g=1;
 el.innerHTML=`${M.produit===1?`<div class="geant"><b aria-hidden="true">${p.nom}</b>`:vitrine(id)}<div class="titre"><div><p>${p.cat}</p><h1>${p.nom}</h1></div><p class="prix"><small>dès</small> ${p.prix} € <small>/g</small></p></div>${M.produit===1?'</div>':''}
 <div class="achat"><div><h2>Plus vous en prenez, moins c'est cher</h2>${B.map((b,i)=>`<button type="button" class="palier" data-g="${b.min}" style="--w:${b.prix/B[0].prix*100}"><span>${b.t}</span><i></i><b>${eur(b.prix)} /g</b></button>`).join('')}</div>
 <div><h2>Quantité</h2><div class="qte"><button type="button" data-d="-1" aria-label="Moins">−</button><output id="qg"></output><button type="button" data-d="1" aria-label="Plus">+</button></div><div class="total"><span id="dt"></span><span class="prix" id="tt"></span></div><button type="button" class="plein" id="aj" data-ajout="${id}">Ajouter au panier</button>
 <ul><li>Retrait en boutique ou livraison à domicile — à choisir au panier.</li><li>Produit non destiné aux mineurs ni aux femmes enceintes ou allaitantes.</li><li>Ne pas conduire après consommation. Tenir hors de portée des enfants.</li><li>Produit de bien-être, sans finalité thérapeutique : ne se substitue pas à un avis médical.</li></ul></div></div>
 <section class="suite"><h2>Dans le même rayon</h2>${range(P.filter(x=>x.rayon===p.rayon&&x.id!==id).slice(0,M.rayon===1?4:parEtage()))}</section>`;
 const maj=()=>{const c=auGramme(p,g);$('#qg').textContent=g+' g';$('#dt').textContent=`${g} g × ${eur(c)} /g`;$('#tt').textContent=eur(c*g);$('#aj').dataset.g=g;$$('.palier',el).forEach((b,i)=>b.setAttribute('aria-pressed',g>=B[i].min&&(!B[i+1]||g<B[i+1].min)))};maj();
 el.onclick=e=>{const d=e.target.closest('[data-d]'),l=e.target.closest('.palier');if(d)g=clamp(g+ +d.dataset.d,1,200);if(l)g=+l.dataset.g;if(d||l)maj()};
 guette(el);if(M.produit===1){vol=null;actif=id;naiss=performance.now();const G=$('.geant',el),b=$('b',G);G.append(rl.cv);rl.charge(id);document.fonts.ready.then(()=>{if(!b.isConnected)return;ajuste(b,large()*.96,innerHeight*(innerWidth>innerHeight?.5:.62));b.style.transform=`translate(-50%,-50%) scaleY(${b.k})`});return}
 const sc=$('.scene',el);sc.classList.add('allume');regle(sc);
 // le produit touché sur l'étagère vient se poser dans la vitrine
 if(vol&&vol.id===id&&!calme){const[l,t,w,h]=sc.p.r,r=vol.r,im=new Image;im.src=`${A}v/${id}.webp`;im.className='volp';im.style.width=w+'px';im.style.height=h+'px';document.body.append(im);
  im.animate([{transform:`translate(${r.left}px,${r.top}px) scale(${r.width/w})`},{transform:`translate(${lerp(r.left,l,.5)}px,${Math.min(r.top,t)+(Math.abs(r.top-t))*.3-30}px) scale(${lerp(r.width/w,1.08,.62)})`,offset:.55},{transform:`translate(${l}px,${t}px) scale(1)`}],{duration:680,easing:'cubic-bezier(.45,0,.2,1)',fill:'forwards'});
  const fin=(n=0)=>{if(rl.t[id]?.pret>1||n>40){eclaire(sc,false);naiss=performance.now()-700;setTimeout(()=>im.remove(),120)}else setTimeout(fin,60,n+1)};rl.charge(id);setTimeout(fin,680)}
 else eclaire(sc,true);vol=null}

function majGeant(now){const r=rl.cv.getBoundingClientRect();if(!rl.ok||r.bottom<0)return;allege(now);rl.vide();const k=(now-naiss)/1500,s=clamp(-r.top/r.height);rl.dessine(actif,{e:Math.max(calme?0:1-ss(0,1,k),ss(.35,1.1,s)*.8),t:Math.min(large()*1.02,innerHeight*.62),y:.12,rot:Math.sin(now/3800)*.07,lum:lampe1(now,now/9000),op:1,tps:now/1000})}
