/* ---------- commande : 1 le panier sur le côté (socle.js), 3 une page de retrait */
/* ---------- retrait : trois étapes et le QR code */
const qr=$('#qr').getContext('2d'),Q=29,cases=[];{let g=7;const al=()=>(g=(g*16807)%2147483647)/2147483647,oeil=(x,y)=>[[0,0],[Q-7,0],[0,Q-7]].some(([a,b])=>x>=a-1&&x<=a+7&&y>=b-1&&y<=b+7);
 for(const[a,b]of[[0,0],[Q-7,0],[0,Q-7]])for(let y=0;y<7;y++)for(let x=0;x<7;x++)if(x%6===0||y%6===0||(x>1&&x<5&&y>1&&y<5))cases.push([a+x,b+y,al(),al()]);
 for(let y=0;y<Q;y++)for(let x=0;x<Q;x++)if(!oeil(x,y)&&al()>.5&&!(Math.abs(x-14)<4&&Math.abs(y-14)<4))cases.push([x,y,al(),al()])}
let qv=-1;function majQR(k){if(Math.abs(k-qv)<.002)return;qv=k;const c=580/Q;qr.clearRect(0,0,580,580);for(const[x,y,a,b]of cases){const e=1-ss(a*.45,a*.45+.55,k),s=c*(1-e*.7)+.6;qr.save();qr.translate((x+.5)*c+(a-.5)*900*e,(y+.5)*c+(b-.5)*900*e-120*e);qr.rotate(e*(b-.5)*8);qr.fillStyle=(x+y)%9===4&&e>.02?'#f0642a':'#0a0710';qr.fillRect(-s/2,-s/2,s,s);qr.restore()}
 qr.fillStyle='#8d5bff';const z=c*2.4*ss(.7,1,k);qr.beginPath();qr.arc(290,290,z,0,7);qr.fill()}
const pas=$$('.pas'),clic=$$('.clics i');
function majRetrait(now){pas.forEach((p,i)=>{const r=p.getBoundingClientRect();if(r.top>innerHeight||r.bottom<0)return;const k=1-clamp(r.top/innerHeight);$('h3',p).style.setProperty('--s',calme?1:lerp(.25,1,ss(.15,.95,k)));
  if(i===1){const c=(k-.4)*1.9;clic.forEach((e,j)=>e.style.setProperty('--c',calme?.75:Math.max(0,ss(j*.24,j*.24+.3,c)*.72+Math.sin(now/260-j*1.1)*.05*ss(.5,1,c))))}
  if(i===2)majQR(calme?1:ss(.3,.9,k))});}

let vol=null;document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(!a||e.defaultPrevented)return;try{history.replaceState({y:scrollY},'')}catch{}const i=$('img',a);vol=null;if(M.produit===1||!i||!a.hash.startsWith('#p-'))return;const id=a.hash.slice(3),b=par[id].b;let r=i.getBoundingClientRect();if('carre'in i.dataset)r={left:r.left+b[0]*r.width,top:r.top+b[1]*r.height,width:(b[2]-b[0])*r.width,height:(b[3]-b[1])*r.height};vol={id,r}});
/* ---------- étape 3 : retrait ou livraison */
let qrt=0;const qrE=$('#qr'),qrP=qrE.parentNode;
function retrait(){const el=$('#v-retrait'),l=lieu==='Livraison',vide=!Object.keys(panier).length;qrt=0;qrP.append(qrE);
 el.innerHTML=`<div class="boite"><div><h1>${l?'Livré en France métropolitaine':'Retirez le jour même'}</h1><p class="dit">${l?'Livraison à domicile.':(lieu?`Boutique de ${lieu}. `:'')+"Présentez votre QR code en boutique, c'est tout."}</p><div class="ou" style="margin-top:20px">${choixVilles()}</div></div>
 <div>${vide?'<p class="dit">Votre panier est vide. Parcourez les rayons pour le remplir.</p><a class="noir" href="#accueil">Voir les produits</a>':`${lignes()}<div class="somme"><span>Total</span><b>${eur(total())}</b></div><button type="button" class="noir" id="valider">Commander</button><p class="info" id="info" role="status"></p>`}</div></div>`;
 const b=$('#valider');if(b)b.onclick=()=>{if(!lieu){$('#info').textContent='Choisissez votre boutique.';return}$('#info').textContent="C'est une démo : aucune commande n'est envoyée."+(l?'':' Voici le QR code, pour l’exemple.');b.hidden=true;if(!l){$('#info').after(qrE);qrt=performance.now();qrE.scrollIntoView({behavior:calme?'auto':'smooth',block:'center'})}}}
$('#liens').innerHTML=[['Acheter',[['Fleurs','#fleurs'],['Résines','#resines'],['Meilleures ventes','#ventes'],'Livraison & retours','Paiement sécurisé','Questions fréquentes','Nous contacter']],['Vos droits',['Droit de rétractation','Garanties légales','Réclamations & médiation','Conditions générales de vente',"Conditions d'utilisation"]],['Conformité',['Qualité, analyses & conformité','Mentions légales','Politique de confidentialité','Politique de cookies','Accessibilité']],['EF Test',[['Accueil','#accueil'],['Nos boutiques','#boutiques'],"L'app EF Test",'Devenir franchisé','Plan du site']]].map(([t,l])=>`<div><h3>${t}</h3>${l.map(x=>Array.isArray(x)?`<a href="${x[1]}">${x[0]}</a>`:`<span>${x}</span>`).join('')}</div>`).join('');

