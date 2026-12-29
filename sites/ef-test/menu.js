/* ---------- menu : 1 une barre en haut, 2 des mots géants où l'on plonge, 3 des mots géants qui se déplient */
const MOTS=[['fleurs','Fleurs'],['resines','Résines'],['ventes','Ventes'],['boutiques','Boutiques']],lienM=([h,t])=>`<a href="#${h}">${t}</a>`;
function poseMenu(){$('#haut nav').innerHTML=M.menu===3?lienM(['accueil','Menu']):MOTS.map(lienM).join('');
 $('#onglets').innerHTML=M.menu===3?lienM(['accueil','Menu']):M.menu===2?[['accueil','Accueil'],...MOTS].map(lienM).join(''):'';
 menu.className='';menu.innerHTML=M.menu===1?'':'<h1>Vos produits préférés en boutique comme en ligne</h1><ul>'+MOTS.map(([h,t],i)=>{const c='mot'+(i>2?' long':'');return M.menu===2?`<li><a class="${c}" href="#${h}"><i>${t}</i></a></li>`:`<li data-k="${h}"><button type="button" class="${c}" aria-expanded="false"><i>${t}</i></button><div class="plis"><div></div></div></li>`}).join('')+'</ul>';deplis()}
// les rayons sous chaque mot du menu
const bas=l=>l.reduce((a,b)=>num(b.prix)<num(a.prix)?b:a).prix,pli=(k,href,i,t,sous,prix)=>`<a class="pli" style="--i:${k}" href="#${href}"><img src="${A}v/${i}.webp" alt=""><span>${t}<small>${sous}</small></span>${prix?`<b><small>dès</small> ${prix} €</b>`:''}</a>`;
function deplis(){if(M.menu!==3)return;const F=P.filter(p=>p.rayon==='fleurs'),R=P.filter(p=>p.rayon==='resines'),c=(l,x)=>l.filter(p=>p.cat===x),n=l=>l.length+' produits',D={
 fleurs:pli(0,'fleurs-plus','cali-x','Fleurs +',n(c(F,'Fleurs +')),bas(c(F,'Fleurs +')))+pli(1,'fleurs-cbd','gusher','Fleurs CBD',n(c(F,'Fleurs CBD')),bas(c(F,'Fleurs CBD')))+pli(2,'fleurs','pulsar','Tout voir',n(F),bas(F)),
 resines:pli(0,'resines-plus','dry-ice-x','Résines +',n(c(R,'Résines +')),bas(c(R,'Résines +')))+pli(1,'resines-simples','4x-filtre-60-xt','Résines',n(c(R,'Résines')),bas(c(R,'Résines')))+pli(2,'resines','static-x','Tout voir',n(R),bas(R)),
 ventes:['black-out-x','static-x','amnesia-hct'].map((i,k)=>pli(k,'p-'+i,i,par[i].nom,par[i].cat,par[i].prix)).join('')+pli(3,'ventes','4x-filtre-60-xt','Tout voir','Nos meilleures ventes',''),
 boutiques:['Lorient','Quimper'].map((v,k)=>`<button type="button" class="pli" style="--i:${k}" data-ville="${v}" aria-pressed="${lieu===v}"><span>${v}<small>Retrait gratuit le jour même</small></span></button>`).join('')+`<button type="button" class="pli" style="--i:2" data-ville="Livraison" aria-pressed="${lieu==='Livraison'}"><span>Livraison<small>En France métropolitaine</small></span></button><a class="pli" style="--i:3" href="#boutiques"><span>Le retrait<small>Comment ça marche</small></span></a>`};
 for(const li of $$('#menu li'))$('.plis>div',li).innerHTML=D[li.dataset.k]}
const ouvre=li=>{if(M.menu===3)$$('#menu li').forEach(x=>{const o=x===li;x.classList.toggle('ouvert',o);$('.mot',x).setAttribute('aria-expanded',o)});menu.classList.toggle('deplie',!!li);zc=li?1.32:1};
menu.addEventListener('click',e=>{if(plonge)return;const m=e.target.closest('button.mot');if(m){const li=m.closest('li');return ouvre(li.classList.contains('ouvert')?null:li)}
 const a=e.target.closest('a');if(!a||e.metaKey||e.ctrlKey||e.shiftKey||calme)return;e.preventDefault();a.classList.add('pris');menu.classList.add('part');plonger(a.hash.slice(1))});
