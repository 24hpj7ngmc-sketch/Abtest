/* ---------- accueil : 1 le film suit le doigt, 2 il joue seul, 3 on choisit d'abord sa ville */
const vilE=$('#choixville'),noir=$('#noir'),menu=$('#menu'),a1=$('#a1'),INTRO=.2,BOUT=.8;
$('#a2').innerHTML=$('#a2').textContent.split(' ').map(m=>`<span>${m}</span>`).join(' ');const mots=$$('#a2 span');
const montre=(el,o)=>{el.style.opacity=o;el.style.visibility=o>.01?'visible':'hidden'},avance=el=>{const r=el.getBoundingClientRect(),l=r.height-innerHeight;return l<9?0:clamp(-r.top/l)};
let zf=1,zc=1,fx=calme?36:0,ta=0,pause=0,plonge=null,film=0,intro=0,ti=0,arrivee=0;
const vitesse=x=>x<28?9:x<54?lerp(9,4.6,ss(28,36,x)):lerp(4.6,9.5,ss(54,64,x))*(1-.55*ss(98,112,x));   // images par seconde : lent quand la fleur est belle à voir
const voisinB=i=>{for(let k=i;k<N;k++)if(blobs[k])return k;return -1};
const plonger=vers=>{plonge={t:performance.now(),de:fx,a:fx<70?Math.max(fx+22,72):Math.min(N-1,fx+16),vers}};
function debutAccueil(){film=0;intro=calme?1:0;ti=0;arrivee=performance.now();zf=zc=1;montre(a1,0);for(const x of[menu,vilE]){x.classList.remove('part','la');$$('.pris',x).forEach(a=>a.classList.remove('pris'))}dernier='';ta=performance.now()}
// le titre et ses deux boutons : k son arrivée, s sa sortie
function titre(k,s){montre(a1,1-ss(.05,.13,s));$$('i',a1).forEach((e,i)=>e.style.setProperty('--m',Math.max(1-ss(.12+i*.07,.36+i*.07,k),0)-ss(.02+i*.012,.10+i*.012,s)));$('p',a1).style.opacity=$('.choix',a1).style.opacity=ss(.38,.6,k)}
function majFilm(now){const dt=clamp((now-ta)/1000,0,.06),doigt=M.accueil===1,pret=ti||blobs[0]||now-arrivee>900;ta=now;if(pret&&!ti)ti=now;if(ti&&intro<1)intro=clamp((now-ti)/3400);
 const ville=!vilE.hidden,fin=$('.colle').getBoundingClientRect();if(doigt&&fin.bottom<0)return;
 zf=lerp(zf,zc,.07);let zoom=zf,o=1,t;
 if(plonge){const k=clamp((now-plonge.t)/950);fx=lerp(plonge.de,plonge.a,k*k*(3-2*k));zoom=zf+1.5*k*k*k;noir.style.opacity=ss(.72,1,k);if(k>=1&&!plonge.fini){plonge.fini=true;location.hash=plonge.vers}t=fx/(N-1)}
 else if(doigt){const s=avance($('#v-accueil')),i1=1-Math.pow(1-intro,2.2);film=calme?s:lerp(film,s,.16);if(Math.abs(film-s)<1e-4)film=s;t=lerp(INTRO*i1,long()?1:BOUT,clamp(film/.93));fx=t*(N-1);
  titre(calme?1:intro,film);$('#v-accueil').style.setProperty('--v',long()?Math.max(1-ss(.05,.14,film),ss(.44,.5,film)*(1-ss(.68,.74,film))*.4):Math.max(1-ss(.05,.14,film),ss(.44,.5,film)*.6,ss(.8,.88,film)));
  const k=(film-.44)/.2;montre($('#a2'),ss(.43,.47,film)*(1-ss(.68,.74,film)));mots.forEach((m,i)=>m.style.opacity=lerp(.1,1,clamp((k*mots.length-i)/3)));
  if(long()){montre($('#a3'),ss(.77,.82,film)*(1-ss(.94,.985,film)));$$('#a3 h2 span').forEach((e,i)=>e.style.transform=`translateX(${(i?1:-1)*(1-ss(.77,.86,film))*24+(i?-1:1)*ss(.92,1,film)*30}vw)`);o=1-ss(.965,1,film)}
  else{const la=film>.8;if(la!==menu.classList.contains('la')){menu.classList.toggle('la',la);if(!la)ouvre(null)}}
  $('#fil').style.setProperty('--p',film)}
 else{if(pret)(ville?vilE:menu).classList.add('la');if(M.menu===1&&!ville)titre(calme?1:intro,0);
  if(!calme&&blobs[0]){const lim=voisinB(Math.floor(fx)+1);if(fx<N-1){if(lim>0)fx=Math.min(N-1,fx+vitesse(fx)*dt)}else{pause+=dt;o=1-ss(1.6,2.7,pause);if(pause>2.9){fx=0;pause=0;dernier=''}}}t=fx/(N-1)}
 dessineFilm(t);
 const w=ec.offsetWidth,h=ec.offsetHeight,couvre=Math.max(innerWidth/w,innerHeight/h),large=innerWidth/innerHeight>.6?Math.min(couvre,Math.max(1,innerWidth*.62/w)):couvre;
 const g=doigt?1:1.12,z=lerp(large,Math.min(g,innerWidth/w*g),ss(.84,1,t))*zoom,dx=innerWidth/innerHeight>.9?innerWidth*.2*(doigt&&long()?1-ss(.3,.5,t):1):0;ec.style.transform=`translate(calc(-50% + ${dx}px),-50%) scale(${z})`;ec.style.opacity=o}
vilE.addEventListener('click',e=>{const b=e.target.closest('[data-lieu]');if(!b||vilE.classList.contains('part'))return;b.classList.add('pris');vilE.classList.add('part');choisirVille(b.dataset.lieu);zc=1.5;setTimeout(()=>{if(location.hash==='#accueil'||!location.hash)route();else location.hash='accueil'},calme?0:520)});
