// Le multi agréable (V3.5) : pseudos, joueurs sur les cartes, pings, déplacement commun, saut auto par défaut.   usage : node tests/runmultiping.js
// Deux téléphones simulés (Ana l'hôte, Bob l'invité) ; ce test joue le facteur à la place du lobby (« etat » de l'un → « pairs » de l'autre, avec le pseudo).
const {chromium}=require('playwright');const path=require('path');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const errs=[];let bad=0;
 const ok=(n,c)=>{if(!c)bad++;console.log((c?'ok  ':'RATÉ ')+n);};
 const ouvre=async(nom,heros,extra)=>{const ctx=await b.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true});const p=await ctx.newPage();
  p.on('pageerror',e=>errs.push(nom+' ERREUR '+e.message.slice(0,220)));p.on('console',m=>{if(m.type()==='error'&&!/ERR_|Failed to load/.test(m.text()))errs.push(nom+' console '+m.text().slice(0,200));});
  await p.addInitScript(o=>{window.__noCiel=true;window.ILE_LOBBY=o;window.__etat=null;const pm=window.postMessage.bind(window);window.postMessage=(m,q)=>{if(m&&m.ile==='etat')window.__etat=JSON.stringify(m.d);return pm(m,q);};},Object.assign({heros,multi:{nom,depuis:1,max:2800}},extra||{}));
  await p.goto('file://'+path.resolve('construit/test.html'));await p.waitForTimeout(500);return p;};
 const A=await ouvre('Ana','feu'),B=await ouvre('Bob','eau');
 let go=true;const lit=p=>p.evaluate(()=>window.__etat).catch(()=>null),donne=(p,e,id,nom,heros)=>p.evaluate(o=>window.postMessage({ile:'pairs',liste:o.e?[{id:o.id,nom:o.nom,heros:o.heros,etat:JSON.parse(o.e)}]:[],moi:{id:'x'}},'*'),{e,id,nom,heros}).catch(()=>{});
 let aLa=true,override;const facteur=(async()=>{while(go){let ea=aLa?await lit(A):null;const eb=await lit(B);if(ea&&override!==undefined)ea=JSON.stringify(Object.assign(JSON.parse(ea),{pg:override}));if(aLa)await donne(A,eb,'B','Bob','eau');await donne(B,ea,'A','Ana','feu');await new Promise(r=>setTimeout(r,100));}})();
 // Ana à 20 m devant Bob (Bob regarde vers −z)
 const place=(p,x,z,yaw,pitch)=>p.evaluate(o=>{const h=__g().sim.hero;h.x=o.x;h.z=o.z;h.y=0;h.vy=0;h.yaw=o.yaw;h.pitch=o.pitch;},{x,z,yaw,pitch});
 await place(A,20,-10,0,-0.2);await place(B,20,10,0,0);await B.waitForTimeout(2500);await place(B,20,10,0,0);await B.waitForTimeout(800);
 const n=await B.evaluate(()=>__g().net.n);ok('les deux parties se voient (B : '+n+' joueurs)',n===2);
 // 1. le pseudo
 const ps=await B.evaluate(()=>[...document.querySelectorAll('.ath-ps')].map(e=>({t:e.innerText.replace(/\s+/g,' '),x:e.getBoundingClientRect().left+e.getBoundingClientRect().width/2,y:e.getBoundingClientRect().top,bord:e.classList.contains('bord')})));
 ok('B voit le pseudo de A au milieu de l’écran, avec la distance ('+JSON.stringify(ps)+')',ps.length===1&&/Ana/.test(ps[0].t)&&/\b2[01] m/.test(ps[0].t)&&Math.abs(ps[0].x-422)<60&&!ps[0].bord);
 ok('l’ancienne étiquette 3D de l’autre joueur n’existe plus',await B.evaluate(()=>{const g=__g();return [...g.views.o.values()].every(v=>v.children.length===1);}));
 // 2. la flèche et le rond de la mini-carte (couleurs lues dans le canevas)
 const pix=(p,wx,wz)=>p.evaluate(o=>{const g=__g(),c=document.getElementById('mini'),k=104/(g.R_ISLE+8),s=c.width/208,ctx=c.getContext('2d'),X=Math.round((104+o.x*k)*s),Z=Math.round((104+o.z*k)*s),d=ctx.getImageData(X-12,Z-12,25,25).data,r=[];for(let i=0;i<d.length;i+=4)r.push([d[i],d[i+1],d[i+2]]);return r;},{x:wx,z:wz});
 const proche=(L,hex)=>{const c=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));return L.filter(q=>q.every((v,i)=>Math.abs(v-c[i])<30)).length;};
 await B.waitForTimeout(300);const pm=await pix(B,20,10),pa=await pix(B,20,-10),feu=await B.evaluate(()=>__g().EL.feu.c);
 ok('mini-carte de B : moi en flèche blanche ('+pm.filter(q=>q.every(v=>v>235)).length+' pixels blancs), Ana au rond de la couleur de Braise ('+proche(pa,feu)+' pixels '+feu+')',pm.filter(q=>q.every(v=>v>235)).length>25&&proche(pa,feu)>25);
 // 3. un ping Danger d'Ana arrive chez Bob au bon endroit
 const mine=await A.evaluate(()=>{__g().pingEnvoi('danger');return __g().PG.cur;});
 ok('Ana envoie un ping Danger au point que vise son viseur ('+JSON.stringify(mine)+')',mine&&mine.t==='danger'&&Math.abs(mine.x-20)<1&&Math.abs(mine.z-(-18.4))<1.5);
 await B.waitForTimeout(900);
 const got=await B.evaluate(()=>__g().PG.list.map(o=>({a:o.auteur,t:o.type,x:o.x,y:o.y,z:o.z,nom:o.nom})));
 ok('Bob reçoit le ping Danger d’Ana, au même point ('+JSON.stringify(got)+')',got.length===1&&got[0].t==='danger'&&got[0].nom==='Ana'&&Math.abs(got[0].x-mine.x)<.11&&Math.abs(got[0].z-mine.z)<.11&&Math.abs(got[0].y-mine.y)<.11);
 const mk=await B.evaluate(()=>({n:document.querySelectorAll('.ath-mk').length,txt:document.getElementById('stage').innerText.includes('Ana : Danger'),btn:!document.getElementById('bPing').hidden&&getComputedStyle(document.getElementById('bPing')).display!=='none'}));
 ok('chez Bob : marqueur de ping affiché, alerte « Ana : Danger », bouton Ping présent ('+JSON.stringify(mk)+')',mk.n>=1&&mk.txt&&mk.btn);
 await B.screenshot({path:'/home/claude/captures-multi/ile-1-pseudo-minicarte-ping.png'});
 // ping hors champ : Bob se retourne
 await place(B,20,10,Math.PI,0);await B.waitForTimeout(500);await B.screenshot({path:'/home/claude/captures-multi/ile-2-ping-derriere.png'});
 const der=await B.evaluate(()=>[...document.querySelectorAll('.ath-ps')].map(e=>e.classList.contains('bord')));
 ok('Bob tourné dos à Ana : son pseudo est rabattu au bord de l’écran avec une flèche ('+der+')',der.length===1&&der[0]);
 await place(B,20,10,0,0);
 // Bob envoie aussi (toucher = Ici) : Ana le reçoit ; Aide = ma position
 await B.evaluate(()=>__g().pingEnvoi('aide'));await A.waitForTimeout(900);
 const ga=(await A.evaluate(()=>__g().PG.list.map(o=>({t:o.type,x:o.x,z:o.z,nom:o.nom})))).filter(o=>o.nom==='Bob');
 ok('Ana reçoit « Aide » de Bob = la position de Bob ('+JSON.stringify(ga)+')',ga.length===1&&ga[0].t==='aide'&&Math.abs(ga[0].x-20)<.2&&Math.abs(ga[0].z-10)<.2);
 // 4. rien n'est de confiance : des pings mal formés dans l'état d'Ana sont ignorés
 const L0=await B.evaluate(()=>__g().PG.list.length);
 for(const m of [{n:1.5,t:'danger',x:1,y:1,z:1},{n:9,t:'zzz',x:1,y:1,z:1},{n:10,t:'danger',x:null,y:1,z:1},{n:11,t:'danger',x:1e9,y:1,z:1},{n:12,t:'danger',x:'1',y:1,z:1},'x',{t:'danger'},[1,2]]){override=m;await B.waitForTimeout(350);}
 ok('des pings mal formés (n non entier, type inconnu, nombre non fini ou énorme, texte, tableau) sont ignorés ('+L0+' → '+await B.evaluate(()=>__g().PG.list.length)+')',await B.evaluate(()=>__g().PG.list.length)<=L0);
 override=undefined;
 // 5. le ping s'efface au bout de ~7 s (des deux côtés), et part de l'état
 let fin,af;for(let i=0;i<30;i++){await B.waitForTimeout(400);fin=await B.evaluate(()=>({l:__g().PG.list.length,mk:document.querySelectorAll('.ath-mk').length}));af=await A.evaluate(()=>({cur:__g().PG.cur,pg:(JSON.parse(window.__etat||'{}')).pg}));if(!fin.l&&!af.cur)break;}
 ok('après 7 s : les pings ont disparu chez Bob ('+JSON.stringify(fin)+') et l’état d’Ana n’en porte plus ('+JSON.stringify(af)+')',fin.l===0&&fin.mk===0&&af.cur===null&&(af.pg===undefined||af.pg===null));
 override={n:5,t:'attaque',x:5,y:0,z:5};await B.waitForTimeout(500);override=undefined;
 {const L=await B.evaluate(()=>({l:__g().PG.list,last:__g().PG.last}));ok('contrôle : un ping bien formé est accepté '+JSON.stringify(L),L.l.some(o=>o.type==='attaque'&&o.x===5));}
 // 6. (V3.6) seul : le bouton Ping reste là et le ping s'affiche chez moi (il ne part nulle part : plus d'autre joueur)
 aLa=false;await A.context().close();await B.waitForTimeout(4500);
 const solo=await B.evaluate(()=>{const g=__g();g.pingEnvoi('ici');return {n:g.net.n,loc:g.PG.list.filter(o=>o.auteur==='moi'&&o.type==='ici').length,btn:getComputedStyle(document.getElementById('bPing')).display};});
 ok('seul : bouton Ping visible, mon ping s’affiche chez moi ('+JSON.stringify(solo)+')',solo.n===1&&solo.loc===1&&solo.btn!=='none');
 go=false;await facteur;
 // 7. déplacement commun : mêmes vitesses qu'avant (marche 9, sprint 14,5, accroupi 4), saut 9,2
 const vit=await B.evaluate(()=>{const g=__g(),h=g.sim.hero,r={};const run=(inp)=>{h.x=0;h.z=30;h.yaw=0;h.y=0;h.vy=0;h.m.hSpd=0;h.m.hSprint=0;for(let i=0;i<20;i++)g.heroStep(g.sim,h,Object.assign({f:1,r:0,fire:false,jump:false,sneak:false,sprint:false},inp),0.05,true);return Math.abs(h.z-30);};
  r.marche=run({});r.sprint=run({sprint:true});r.accroupi=run({sneak:true});h.x=0;h.z=30;h.y=0;h.vy=0;g.heroStep(g.sim,h,{f:0,r:0,jump:true,sneak:false},0.05,true);r.vy=h.vy;return r;});
 ok('déplacement commun : marche '+vit.marche.toFixed(2)+' m/s, sprint '+vit.sprint.toFixed(2)+', accroupi '+vit.accroupi.toFixed(2)+', saut vy '+vit.vy.toFixed(2),Math.abs(vit.marche-9)<.05&&Math.abs(vit.sprint-14.5)<.05&&Math.abs(vit.accroupi-4)<.05&&Math.abs(vit.vy-(9.2-22*.05))<.05);
 // 8. saut auto : activé par défaut, et opts.sautAuto / reglages.aj respectés
 const aj=async(extra)=>{const p=await ouvre('Zed','terre',extra);const v=await p.evaluate(()=>__g().save.aj);await p.context().close();return v;};
 ok('saut auto : oui par défaut (rien dans opts)',await aj({})===true);
 ok('opts.sautAuto=false respecté',await aj({sautAuto:false})===false);
 ok('opts.sautAuto=true respecté',await aj({sautAuto:true})===true);
 ok('opts.sautAuto=false l’emporte sur reglages.aj=true',await aj({sautAuto:false,reglages:{aj:true}})===false);
 ok('un lobby plus ancien (reglages.aj=false, sans sautAuto) reste obéi',await aj({reglages:{aj:false}})===false);
 // le test en situation : un mur d'un bloc, saut auto par défaut, puis coupé
 const C=await ouvre('Cyd','terre',{});const push=async ms=>{await C.evaluate(()=>{const c=document.getElementById('game'),o={pointerId:7,clientX:60,clientY:300,bubbles:true};c.dispatchEvent(new PointerEvent('pointerdown',o));c.dispatchEvent(new PointerEvent('pointermove',Object.assign({},o,{clientY:240})));});let top=0;for(let t=0;t<ms;t+=60){await C.waitForTimeout(60);top=Math.max(top,await C.evaluate(()=>__g().sim.hero.y));}await C.evaluate(()=>{document.getElementById('game').dispatchEvent(new PointerEvent('pointerup',{pointerId:7,bubbles:true}));});await C.waitForTimeout(200);return top;};
 const mur=()=>C.evaluate(()=>{const g=__g(),s=g.sim,h=s.hero;s.gold=5000;h.x=20;h.z=10;h.yaw=0;h.pitch=0;h.y=0;h.vy=0;return true;});
 await C.waitForTimeout(300);await C.evaluate(()=>{const g=__g();g.sim.gold=5000;g.addWalls(g.sim,16,4,24,4);});await mur();
 let top=await push(1500),z=await C.evaluate(()=>__g().sim.hero.z);ok('saut auto par défaut : le héros saute le mur d’un bloc tout seul (z = '+z.toFixed(1)+', hauteur max '+top.toFixed(2)+' m)',z<1.5&&top>1.5);
 await C.evaluate(()=>{__g().save.aj=false;});await mur();top=await push(1500);z=await C.evaluate(()=>__g().sim.hero.z);ok('saut auto coupé : il bute contre le mur (z = '+z.toFixed(1)+', hauteur max '+top.toFixed(2)+' m)',z>3&&top<.3);
 await C.evaluate(()=>{__g().save.aj=true;});
 console.log('ratés',bad,'· erreurs',errs.length);console.log(errs.slice(0,8).join('\n'));await b.close();process.exit(bad?1:0);})();
