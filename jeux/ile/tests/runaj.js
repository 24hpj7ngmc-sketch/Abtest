// test en partie du saut auto (réglage dans la carte) et du double appui sur les petits boutons (V8.4 ; Sneak à un seul appui depuis la V8.5).   usage : node tests/runaj.js
const {chromium}=require('playwright');const path=require('path');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const errs=[];let bad=0;
 const ctx=await b.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true});const p=await ctx.newPage();
 p.on('pageerror',e=>errs.push('ERREUR '+e.message.slice(0,220)));p.on('console',m=>{if(m.type()==='error'&&!/ERR_|Failed to load/.test(m.text()))errs.push('console '+m.text().slice(0,200));});
 await p.addInitScript(o=>{window.__noCiel=true;window.ILE_LOBBY=o;window.__msgs=[];const pm=window.postMessage.bind(window);window.postMessage=(m,q)=>{if(m&&m.ile)window.__msgs.push(m);return pm(m,q);};},{heros:'terre'});await p.goto('file://'+path.resolve('construit/test.html'));await p.waitForTimeout(600);
 const G=(f,a)=>p.evaluate(f,a),ok=(n,c)=>{if(!c)bad++;console.log((c?'ok  ':'RATÉ ')+n);},tap=async s=>{await p.locator(s).tap({timeout:4000});await p.waitForTimeout(350);};
 const raw=async s=>{const bb=await p.locator(s).boundingBox();await p.touchscreen.tap(bb.x+bb.width/2,bb.y+bb.height/2);};   // l'ultime prêt bat comme un cœur : on le touche à ses coordonnées
 await p.waitForTimeout(300);
 // un mur d'un bloc en travers, six mètres devant le héros, sur un terrain plat (20, 10)
 const built=await G(()=>{const g=__g(),s=g.sim,h=s.hero;s.gold=5000;h.x=20;h.z=10;h.yaw=0;h.pitch=0;h.y=0;return g.addWalls(s,16,4,24,4);});ok('mur posé devant le héros',built);
 const push=async ms=>{await p.evaluate(()=>{const c=document.getElementById('game'),o={pointerId:7,clientX:60,clientY:300,bubbles:true};c.dispatchEvent(new PointerEvent('pointerdown',o));c.dispatchEvent(new PointerEvent('pointermove',Object.assign({},o,{clientY:230})));});
   let top=0;for(let t=0;t<ms;t+=60){await p.waitForTimeout(60);top=Math.max(top,await G(()=>__g().sim.hero.y));}
   await p.evaluate(()=>{document.getElementById('game').dispatchEvent(new PointerEvent('pointerup',{pointerId:7,bubbles:true}));});await p.waitForTimeout(200);return top;};
 const reset=()=>G(()=>{const h=__g().sim.hero;h.x=20;h.z=10;h.yaw=0;h.pitch=0;h.y=0;h.vy=0;});
 ok('saut auto activé par défaut (V3.5)',await G(()=>__g().save.aj===true));
 let top=await push(1500),z=await G(()=>__g().sim.hero.z);ok('par défaut : le héros saute le mur tout seul (z = '+z.toFixed(1)+', hauteur max '+top.toFixed(2)+' m)',z<1.5&&top>1.5);
 await reset();await tap('#mini');ok('option « Saut auto » dans la carte',(await p.locator('#mapOpt [data-a=aj]').innerText()).replace(/\s+/g,' ')==='Saut auto oui');await tap('#mapOpt [data-a=aj]');
 ok('option passée à non et gardée en mémoire',(await p.locator('#mapOpt [data-a=aj]').innerText()).includes('non')&&await G(()=>__g().save.aj===false&&window.__msgs.some(m=>m.ile==='reglages'&&m.aj===false)));await tap('#mapOpt [data-a=close]');
 top=await push(1500);z=await G(()=>__g().sim.hero.z);ok('sans saut auto : le héros bute contre le mur (z = '+z.toFixed(1)+', hauteur max '+top.toFixed(2)+' m)',z>3&&top<.3);
 await reset();await tap('#mini');await tap('#mapOpt [data-a=aj]');await tap('#mapOpt [data-a=close]');
 // accroupi : pas de saut auto
 await reset();await G(()=>{__g().inp.sneak=true;});top=await push(1500);z=await G(()=>__g().sim.hero.z);ok('accroupi : pas de saut auto (z = '+z.toFixed(1)+')',z>3&&top<.3);await G(()=>{__g().inp.sneak=false;});
 // ---- petits boutons : deux appuis
 await reset();await G(()=>{const h=__g().sim.hero;h.ab=0;h.ult=100;});await p.waitForTimeout(200);
 await tap('#bAb');await p.waitForTimeout(500);ok('un seul appui sur la compétence : rien ne part',await G(()=>__g().sim.hero.ab===0));
 await p.locator('#bAb').tap();await p.waitForTimeout(120);await p.locator('#bAb').tap();await p.waitForTimeout(300);ok('deux appuis rapprochés : la compétence part',await G(()=>__g().sim.hero.ab>0));
 await raw('#bUlt');await p.waitForTimeout(700);ok('un seul appui sur l\'ultime : rien ne part',await G(()=>__g().sim.hero.ult>=100));
 await raw('#bUlt');await p.waitForTimeout(120);await raw('#bUlt');await p.waitForTimeout(300);ok('deux appuis rapprochés : l\'ultime part',await G(()=>__g().sim.hero.ult<60));
 await tap('#bSneak');await p.waitForTimeout(300);ok('Sneak répond au premier appui',await G(()=>__g().inp.sneak===true));await tap('#bSneak');await p.waitForTimeout(300);ok('un deuxième appui relève le héros',await G(()=>__g().inp.sneak===false));
 // un doigt posé sur un petit bouton puis glissé tourne la caméra
 const y0=await G(()=>__g().sim.hero.yaw);await p.evaluate(()=>{const e=document.getElementById('bAb'),r=e.getBoundingClientRect(),o={pointerId:9,clientX:r.left+20,clientY:r.top+20,bubbles:true,cancelable:true};e.dispatchEvent(new PointerEvent('pointerdown',o));e.dispatchEvent(new PointerEvent('pointermove',Object.assign({},o,{clientX:o.clientX-80})));e.dispatchEvent(new PointerEvent('pointerup',Object.assign({},o,{clientX:o.clientX-80})));});
 await p.waitForTimeout(700);ok('glisser depuis un petit bouton tourne la caméra',Math.abs(await G(()=>__g().sim.hero.yaw)-y0)>.2);
 // ---- la visée (V3.3) : plus de bouton « Viser » ; Tir tenu + doigt glissé hors du coin de commandes = visée (zoom, caméra plus lente) ; au sniper, le coup part au relâcher et la lunette se referme
 const A=()=>G(()=>{const g=__g(),a=g.getAim();a.on=g.aimOn();a.zoom=g.aimZoom();a.cd=g.sim.hero.cd;a.nb=g.sim.bullets?g.sim.bullets.length:-1;a.tool=g.tool;return a;}),drag=async()=>{const y=await G(()=>__g().sim.hero.yaw);
   await p.evaluate(()=>{const c=document.getElementById('game'),o={pointerId:11,clientX:600,clientY:150,bubbles:true};c.dispatchEvent(new PointerEvent('pointerdown',o));c.dispatchEvent(new PointerEvent('pointermove',Object.assign({},o,{clientX:540})));c.dispatchEvent(new PointerEvent('pointerup',Object.assign({},o,{clientX:540})));});await p.waitForTimeout(150);return Math.abs(await G(()=>__g().sim.hero.yaw)-y);};
 // un doigt sur Tir : à `dx, dy` du coin bas droit de la commande (le coin est lu dans le module) ; ray = le rayon de l'arc
 const doigt=(type,dx,dy)=>p.evaluate(([t,dx,dy])=>{const e=document.getElementById('bFire'),c=__g().ath.coin(),o={pointerId:13,pointerType:'touch',clientX:c.x+dx,clientY:c.y+dy,bubbles:true,cancelable:true};e.dispatchEvent(new PointerEvent(t,o));},[type,dx,dy]);
 const ray=await G(()=>__g().ath.coin().ray);
 await reset();await G(()=>{const g=__g();g.setTool('pistolet');g.sim.enemies.length=0;});await p.waitForTimeout(400);let a=await A();
 ok('l\'arme en main : plus de bouton « Viser » (rayon de l\'arc '+Math.round(ray)+' px)',a.freeK!=='aim'&&!(await p.locator('#bFree').innerText()).includes('Viser'));
 const f0=a.fov,d0=await drag();
 await doigt('pointerdown',-85,-25);await p.waitForTimeout(300);a=await A();ok('Tir tenu dans le coin : pas de visée',!a.aim&&!a.on);
 await doigt('pointermove',-ray-40,-20);await p.waitForTimeout(500);a=await A();const yA=await G(()=>__g().sim.hero.yaw);
 ok('Tir tenu puis doigt hors du coin : on vise, la vue zoome (champ '+f0.toFixed(0)+'° → '+a.fov.toFixed(0)+'°)',a.aim&&a.on&&a.fov<f0-12&&await p.locator('#cross').evaluate(e=>e.classList.contains('ads')));
 await doigt('pointermove',-ray-100,-20);const d1=Math.abs(await G(()=>__g().sim.hero.yaw)-yA);
 ok('pendant la visée le doigt dehors tourne la caméra, moins vite qu\'à l\'ordinaire ('+d1.toFixed(3)+' pour 60 px, contre '+d0.toFixed(3)+' pour 60 px)',d1>0&&d1<d0*.9&&d1>d0*.5);ok('pas de lunette au pistolet',await p.locator('#scope').isHidden());
 await doigt('pointermove',-ray+30,-20);await p.waitForTimeout(500);a=await A();ok('retour dans le coin : la visée s\'enlève, le champ revient ('+a.fov.toFixed(0)+'°)',!a.aim&&!a.on&&Math.abs(a.fov-f0)<1.5);
 await doigt('pointermove',-ray-60,-20);await doigt('pointerup',-ray-60,-20);await p.waitForTimeout(300);a=await A();ok('lâcher : la visée s\'enlève',!a.aim&&!a.on);
 await doigt('pointerdown',-85,-25);await doigt('pointermove',-ray-60,-20);await G(()=>__g().setTool('marteau'));await p.waitForTimeout(300);a=await A();ok('changer d\'outil arrête la visée',!a.aim);await doigt('pointerup',-ray-60,-20);
 // le sniper : tenir Tir n'ouvre rien ; dehors, la lunette ; le coup part au relâcher, puis la lunette se referme
 await G(()=>{const g=__g();g.setTool('pistolet');g.setArs([{w:'pistolet',el:'feu'},{w:'sniper',el:'eau'}]);g.setWeap('sniper');g.sim.hero.cd=0;});await p.waitForTimeout(300);
 let n0=(await A()).nb;await doigt('pointerdown',-85,-25);await p.waitForTimeout(700);a=await A();
 ok('sniper : tenir Tir dans le coin n\'ouvre pas la lunette et ne tire pas',!a.on&&a.cd<=0&&a.nb===n0&&await p.locator('#scope').isHidden());
 await doigt('pointermove',-ray-40,-20);await p.waitForTimeout(500);a=await A();const y1=await G(()=>__g().sim.hero.yaw);await doigt('pointermove',-ray-100,-20);const d2=Math.abs(await G(()=>__g().sim.hero.yaw)-y1);
 ok('sniper : glisser dehors ouvre la lunette (champ '+a.fov.toFixed(0)+'°), la caméra tourne bien moins vite ('+d2.toFixed(3)+')',a.on&&a.zoom===4&&a.fov<26&&await p.locator('#scope').isVisible()&&d2<d0*.45&&a.cd<=0);await p.screenshot({path:'shots/90-lunette-test.png'});
 await doigt('pointerup',-ray-100,-20);await p.waitForTimeout(120);a=await A();ok('relâcher : le coup part (un seul), la lunette se referme',!a.aim&&!a.on&&a.cd>0&&!a.fireQ&&await p.locator('#scope').isHidden());
 await p.waitForTimeout(900);await G(()=>{__g().sim.hero.cd=0;});await p.waitForTimeout(500);ok('pas de deuxième coup sans nouvel appui',(await A()).cd<=0);
 await G(()=>{__g().setWeap('sniper');__g().sim.hero.cd=0;});await doigt('pointerdown',-85,-25);await p.waitForTimeout(200);await doigt('pointerup',-85,-25);await p.waitForTimeout(120);a=await A();ok('sniper non visé : le coup part aussi au relâcher',a.cd>0&&!a.on);
 await G(()=>{__g().setWeap('pistolet');__g().sim.hero.cd=0;});await doigt('pointerdown',-85,-25);await p.waitForTimeout(300);a=await A();ok('pistolet : tenir Tir tire tout de suite, sans lunette',a.cd>0&&!a.on&&await p.locator('#scope').isHidden());await doigt('pointerup',-85,-25);
 console.log('ratés',bad,'· erreurs',errs.length);console.log(errs.slice(0,8).join('\n'));await b.close();})();
