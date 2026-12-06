// test court de la V10.3 : le Guide du lobby (accueil, visite où l'on fait les gestes, Passer, cadeau, sujets) et le même personnage en « Règles » dans L'Île des Cinq.   usage : node tests/runguide.js
const {chromium}=require('playwright');const path=require('path');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const errs=[];let bad=0;
 const ctx=await b.newContext({viewport:{width:966,height:366},hasTouch:true,isMobile:true});const p=await ctx.newPage();
 p.on('pageerror',e=>errs.push('ERREUR '+e.message.slice(0,220)));p.on('console',m=>{if(m.type()==='error'&&!/ERR_|Failed to load/.test(m.text()))errs.push('console '+m.text().slice(0,200));});
 await ctx.addInitScript(()=>{if(!localStorage.getItem('ile5-save'))localStorage.setItem('ile5-save','{"shards":300,"lv":{},"hwAll":1}');});await ctx.addInitScript(()=>{window.__autoPanel=false;window.__guide=true;window.__nomount=true;window.__flat=true;});await p.goto('file://'+path.resolve('construit/test.html'));await p.waitForTimeout(900);
 const G=(f,a)=>p.evaluate(f,a),ok=(n,c,x)=>{if(!c)bad++;console.log((c?'ok  ':'RATÉ ')+n+(x!==undefined&&!c?' — '+JSON.stringify(x):''));},W=ms=>p.waitForTimeout(ms);
 const st=()=>G(()=>{const g=__g(),D=g.getGD();return{i:D?D.i:-1,n:D?D.L.length:0,bub:!document.getElementById('gBub').hidden,head:document.getElementById('gHead').textContent,txt:document.getElementById('gTxt').textContent,btn:document.getElementById('gNext').hidden?'':document.getElementById('gNext').textContent,pil:g.GUIDE.pil?g.GUIDE.pil.visible:null,p:D&&D.p?D.p.map(v=>+v.toFixed(1)):null};});
 const goto=(x,z)=>G(q=>{const g=__g(),L=g.LB;L.x=q[0];L.z=q[1];L.y=g.hAt(L.x,L.z);},[x,z]),seen=(k,pg)=>G(async q=>{__g().batOuvrir(q[0],q[1]||'');await new Promise(r=>setTimeout(r,120));__g().batFermer();},[k,pg]);
 // ---------- l'accueil (une île neuve : le Hall, la Mairie, le Sanctuaire, l'Atelier des bâtisseurs et une Carrière ; pas de Maison)
 // (qualité) V18.1 : le village de départ n'a plus la Maison, l'Arsenal, le Marchand… ; le Guide attend au point d'accueil (guideHome) et la visite saute les arrêts des bâtiments absents
 const s0=await st(),g0=await G(()=>{const g=__g(),U=g.GUIDE,Hm=g.guideHome();return{has:!!U.g,dH:Math.hypot(U.x-Hm[0],U.z-Hm[1]),dP:Math.hypot(U.x-g.LB.x,U.z-g.LB.z),free:!g.lobCercles(true).some(o=>Math.hypot(U.x-o[0],U.z-o[1])<o[2]&&(o.length<5||(g.hAt(U.x,U.z)<o[4]&&g.hAt(U.x,U.z)+1.8>o[3]))),vil:g.save.vil.map(B=>B.t).sort().join(),gold:g.save.gold,guide:g.save.guide||0};});
 ok('première venue : le Guide est là, à son point d\'accueil et près du joueur, hors de leurs murs (cercles de collision)',g0.has&&g0.dH<1&&g0.dP<60&&g0.free,g0);
 ok('il prend la parole tout seul : bulle « LE GUIDE · 1 / 7 » (les arrêts des bâtiments absents sont sautés), bouton « C\'est parti », bouton « Passer »',s0.i===0&&s0.n===7&&s0.bub&&s0.head==='LE GUIDE · 1 / 7'&&/Bienvenue/.test(s0.txt)&&/parti/.test(s0.btn)&&await p.locator('#gSkip').isVisible(),s0);
 ok('île neuve : seulement le Hall, la Mairie, le Sanctuaire, l\'Atelier des bâtisseurs et une Carrière',g0.vil==='atelier,carriere,hall,mairie,sanct',g0.vil);
 await p.locator('#gNext').evaluate(e=>e.click());await W(700);
 // arrêt 2 : on bâtit la Maison à l'Atelier (la Maison n'existe pas encore)
 let s=await st();ok('arrêt 2, l\'Atelier : « bâtis une Maison », la colonne de lumière est devant l\'Atelier, sans bouton',s.i===1&&s.pil===true&&/Atelier des bâtisseurs/.test(s.txt)&&/Maison/.test(s.txt)&&!s.btn,s);
 await W(500);ok('sans le geste (la Maison bâtie), la visite n\'avance pas',(await st()).i===1);
 await G(()=>{const g=__g(),d0=g.save.dev;g.save.dev=true;g.vilPlace('maison',...g.planPlace('maison'));g.save.dev=d0;});await W(500);
 s=await st();ok('la Maison est bâtie : arrêt 3, le Hall',s.i===2&&/Hall des héros/.test(s.txt)&&s.pil===true,s);
 await p.locator('#gSkip').evaluate(e=>e.click());await W(400);
 ok('« Passer » : la visite s\'arrête (save.guide = 1)',await G(()=>__g().getGD()===null&&__g().save.guide===1));
 // ---------- la visite complète, sur le village d'exemple (Maison, Arsenal, Musée, Marchand, Hall des éléments…)
 await G(()=>{const g=__g();g.vilDemo();g.save.guide=0;g.save.gold=0;g.guideStart();});await W(500);
 const gold0=0;
 s=await st();ok('le village d\'exemple : « LE GUIDE · 1 / 12 », bienvenue',s.i===0&&s.n===12&&s.head==='LE GUIDE · 1 / 12'&&/Bienvenue/.test(s.txt),s);
 await p.locator('#gNext').evaluate(e=>e.click());await W(900);
 // la Maison est déjà là : l'arrêt « bâtis une Maison » passe tout seul
 s=await st();ok('arrêt 3, le Hall (l\'Atelier est passé tout seul : la Maison existe) : la colonne de lumière est devant sa porte, le Guide s\'y est rendu',s.i===2&&s.pil===true&&/Hall des héros/.test(s.txt)&&!s.btn&&await G(()=>{const g=__g(),H=g.save.vil.find(B=>B.t==='hall'),D=g.getGD(),P=g.vilV.get(H.id).userData.porte,d=g.vilMonde(H,P[0],P[1]);return Math.hypot(D.p[0]-d[0],D.p[1]-d[1])<2&&Math.hypot(g.GUIDE.x-D.p[0],g.GUIDE.z-D.p[1])<6;}),s);
 await W(500);ok('sans le geste, la visite n\'avance pas',(await st()).i===2);
 // le geste pour le Hall : ouvrir son panneau (avant : Action devant lui ; aujourd'hui Action demande d'être à un socle, dans le géant : c'est le travail de runhall/runbatiments)
 await G(()=>__g().batOuvrir('hall'));await W(650);
 const h1=await G(()=>({hall:!document.getElementById('batV').hidden,bub:!document.getElementById('gBub').hidden}));ok('le panneau du Hall est ouvert ; la bulle se cache derrière le panneau',h1.hall&&!h1.bub,h1);
 ok('panneau ouvert : pas encore validé',(await st()).i===2);await p.locator('#batX').evaluate(e=>e.click());await W(300);
 s=await st();ok('panneau refermé : arrêt 4, l\'Arsenal',s.i===3&&/Arsenal/.test(s.txt)&&s.bub,s);
 await G(()=>__g().openTree('arme'));await W(200);await G(()=>{document.getElementById('tree').hidden=true;});await W(300);
 s=await st();ok('arrêt 5, le Marchand',s.i===4&&/Marchand/.test(s.txt),s);await seen('marchand');await W(300);
 s=await st();ok('arrêt 6, le Musée',s.i===5&&/Musée/.test(s.txt),s);await seen('musee');await W(300);
 s=await st();ok('arrêt 7, le Hall des éléments : débloquer, maîtriser',s.i===6&&/Hall des éléments/.test(s.txt)&&/autel/.test(s.txt),s);await seen('elem');await W(300);
 s=await st();ok('arrêt 8, le palais : il grandit avec l\'évolution (plus rien à payer)',s.i===7&&/palais/.test(s.txt)&&/évolution/.test(s.txt),s);await seen('maison','amel');await W(300);
 // (qualité) l'ancien arrêt « Marteau » puis « reprends la Main » n'existe plus : le Marteau ne bâtit plus. L'arrêt de l'évolution (texte seul) passe tout seul, puis vient l'Atelier des bâtisseurs
 s=await st();ok('l\'arrêt de l\'évolution (texte seul) est passé tout seul : arrêt 10, l\'Atelier des bâtisseurs (on y bâtit)',s.i===9&&/Atelier des bâtisseurs/.test(s.txt)&&/on y bâtit/.test(s.txt),s);await seen('atelier');await W(300);
 s=await st();ok('arrêt 11, les portails',s.i===10&&/portails/.test(s.txt),s);await G(()=>{const g=__g(),P=g.LGAMES[1],L=g.LB;L.x=P.x+Math.sin(P.ry)*7;L.z=P.z+Math.cos(P.ry)*7;L.y=g.hAt(L.x,L.z);});await W(400);
 s=await st();ok('dernier arrêt : le bilan, bouton « Terminer »',s.i===11&&s.btn==='Terminer'&&/or/.test(s.txt),s);
 await p.locator('#gNext').evaluate(e=>e.click());await W(800);
 const e1=await G(()=>{const g=__g(),U=g.GUIDE,H=g.save.vil.find(B=>B.t==='maison'),Hm=g.guideHome();return{gd:g.getGD(),gold:g.save.gold,guide:g.save.guide,bub:!document.getElementById('gBub').hidden,pil:U.pil.visible,home:Math.hypot(U.x-Hm[0],U.z-Hm[1]),dMaison:Math.hypot(U.x-H.x,U.z-H.z)-g.rOf(H)};});
 ok('visite finie : +100 or, bulle et colonne éteintes, le Guide est rentré près de la maison (à son point d\'accueil)',e1.gd===null&&e1.gold-gold0===100&&e1.guide===2&&!e1.bub&&!e1.pil&&e1.home<1.5&&e1.dMaison<12,e1);
 // ---------- lui reparler : ses sujets
 await G(()=>{const g=__g(),U=g.GUIDE,L=g.LB;L.x=U.x+2.2;L.z=U.z;L.y=g.hAt(L.x,L.z);L.yaw=Math.PI/2;});await W(400);
 ok('près de lui, main en main : « Parler · Le Guide »',/Le Guide/.test(await p.locator('#wheelL').innerText()),await p.locator('#wheelL').innerText());
 {const bb=await p.locator('#padMain').boundingBox();await p.touchscreen.tap(bb.x+bb.width*.28,bb.y+bb.height*.74);await W(650);}
 const t1=await G(()=>({vis:!document.getElementById('guideV').hidden,tabs:[...document.querySelectorAll('#guideV .pm-l .pm-lab')].map(b=>b.textContent.trim()).join('|'),rows:document.querySelectorAll('#guideV .pm-l').length,act:document.getElementById('guA')?document.getElementById('guA').textContent:''}));
 ok('Action lui parle : cinq sujets, et « Refaire la visite »',t1.vis&&t1.tabs.toLowerCase()==="l'île|bâtiments|héros|armes|portails"&&t1.rows>=5&&t1.act==='REFAIRE LA VISITE',t1);
 await p.locator('#guideV .pm-l[data-p=g1]').evaluate(e=>e.click());await W(400);
 const t2=await G(()=>[...document.querySelectorAll('#guideV .gu-r b')].map(b=>b.textContent).join(' | '));ok('sujet Bâtiments : les huit bâtiments, avec leur niveau ou l\'évolution qui les ouvre (le Hall des éléments compris)',/Hall des héros · niveau 1/.test(t2)&&/Hall des éléments · niveau 1/.test(t2)&&/Mine d.étoiles · à l.évolution 2/.test(t2)&&/Taverne · à l.évolution 3/.test(t2)&&t2.split('|').length===8,t2);
 const und=await G(()=>{const g=__g();return JSON.stringify(g.guideTopics());});ok('aucun texte cassé (undefined, NaN) dans les sujets',!/undefined|NaN|\[object/.test(und));
 // ---------- refaire, puis passer : pas de second cadeau
 await p.locator('#guideV [data-a=retour]').evaluate(e=>e.click());await W(450);await p.locator('#guA').evaluate(e=>e.click());await W(400);s=await st();ok('« Refaire la visite » la relance à l\'arrêt 1',s.i===0&&s.bub&&await G(()=>document.getElementById('guideV').hidden),s);
 await p.locator('#gSkip').evaluate(e=>e.click());await W(400);
 ok('« Passer » l\'arrête tout de suite, sans cadeau',await G(g1=>{const g=__g();return g.getGD()===null&&document.getElementById('gBub').hidden&&g.save.gold===g1&&g.save.guide===2;},e1.gold));
  // (le Guide en partie et sa fiche « Règles » ont suivi le jeu dans son atelier — tests/runpartie.js de L'Île des Cinq)
 // ---------- la sauvegarde : la visite ne se relance pas toute seule
 // (qualité) le rechargement : la sauvegarde écrite par persist() est recopiée dans un contexte neuf (le localStorage de Chromium sur file:// n'est pas relu de façon sûre par une page neuve ou rechargée : parfois l'ancienne sauvegarde, sans rapport avec le Guide)
 await G(()=>__g().persist());
 {const sv=await G(()=>localStorage.getItem('ile5-save')),c2=await b.newContext({viewport:{width:966,height:366},hasTouch:true,isMobile:true});
  await c2.addInitScript(s=>{localStorage.setItem('ile5-save',s);window.__autoPanel=false;window.__guide=true;window.__nomount=true;window.__flat=true;},sv);
  const q=await c2.newPage();q.on('pageerror',e=>errs.push('ERREUR '+e.message.slice(0,220)));await q.goto('file://'+path.resolve('construit/test.html'));await q.waitForTimeout(1000);for(let i=0;i<20&&!await q.evaluate(()=>!!__g().GUIDE.g);i++)await q.waitForTimeout(250);
  const r=await q.evaluate(()=>{const g=__g();return{gd:g.getGD(),bub:document.getElementById('gBub').hidden,g:!!g.GUIDE.g,sg:g.save.guide,nv:g.save.vil.length};});ok('après rechargement (la sauvegarde relue) : la visite ne se relance pas, le Guide est toujours là',r.gd===null&&r.bub&&r.g&&r.sg===2,r);await c2.close();}
 console.log('runguide : ratés',bad,'· erreurs',errs.length,errs.slice(0,6).join('\n'));await b.close();process.exit(bad||errs.length?1:0);})();
