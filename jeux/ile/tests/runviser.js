// test de V3.8 : « Viser » + tir auto. En visant, l'arme tire seule quand le viseur est sur un ennemi, pas à côté ; sniper : rien en gardant, un coup au relâcher ; hors visée, rien ne tire (même si le module envoie encore tir(true)) ; l'outil garde son action.   usage : node tests/runviser.js
const {chromium}=require('playwright');const path=require('path');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const errs=[];let bad=0;
 const ctx=await b.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true});const p=await ctx.newPage();
 p.on('pageerror',e=>errs.push('ERREUR '+e.message.slice(0,220)));
 // vieille sauvegarde : le réglage « fire » du lobby est ignoré
 await p.addInitScript(o=>{window.__noCiel=true;window.__armesAuto=true;window.ILE_LOBBY=o;},{heros:'terre',arme:'pistolet',reglages:{fire:'auto'}});await p.goto('file://'+path.resolve('construit/test.html'));
 const G=(f,a)=>p.evaluate(f,a),ok=(n,c,d)=>{if(!c)bad++;console.log((c?'ok  ':'RATÉ ')+n+(c||d===undefined?'':' — '+JSON.stringify(d)));};
 await p.waitForTimeout(400);
 ok('vieille valeur « fire » ignorée, plus de Mode de tir dans les options',await G(()=>{const g=__g();return !('fire' in g.save);})&&!(await p.locator('#mapOpt').innerHTML()).includes('Mode de tir'));
 // un ennemi immobile 12 m devant (cap 0 = vers -z), le héros à plat ; on rejoue 12 images et on regarde si l'arme est partie
 const poser=async dx=>{await G(dx=>{const g=__g(),s=g.sim,h=s.hero;g.setTool('pistolet');s.enemies.length=0;h.x=20;h.z=10;h.y=0;h.yaw=0;h.pitch=0;h.cd=0;h.down=0;const id=s.nid++;s.enemies.push({id,el:'terre',path:0,d:0,hp:1e6,max:1e6,sp:0,k:'b',arm:0,rev:0,atk:0,bur:false,ang:0,boss:false,bt:0,off:0,slow:0,burn:0,stun:0,x:20+dx,z:-2,fm:true,tc:null,ox:0,oz:0,dx:0,dz:0,gy:0});},dx);};
 const tire=async ms=>{let n=0,fire=false;for(let t=0;t<ms;t+=50){await p.waitForTimeout(50);const r=await G(()=>{const g=__g();g.sim.hero.cd=Math.min(g.sim.hero.cd,0.05);return {f:g.inp.fire,cd:g.sim.hero.cd};});fire=fire||r.f;}return fire;};
 const noms=['pistolet','assaut','pompe','lance'];
 await G(()=>{__g().getArs().length=0;});await poser(0);
 ok('pas de visée, viseur sur l\'ennemi : ça tire quand même (tir auto sans visée, V3.9)',await tire(500));
 await G(()=>__g().ath.viser(true));await p.waitForTimeout(150);
 ok('visée tenue, viseur sur l\'ennemi : ça tire',await tire(600));
 await poser(30);ok('visée tenue, viseur à côté : ça ne tire pas',!(await tire(500)));
 await poser(30);await G(()=>__g().ath.viser(false));await G(()=>{__g().ath.tir&&0;});
 await p.evaluate(()=>{const e=document.getElementById('bFire');e.dispatchEvent(new PointerEvent('pointerdown',{pointerId:21,pointerType:'touch',bubbles:true,cancelable:true}));});
 ok('appui sur le bouton, ennemi à côté du viseur : ne tire pas',!(await tire(500)));
 await p.evaluate(()=>{const e=document.getElementById('bFire');e.dispatchEvent(new PointerEvent('pointerup',{pointerId:21,pointerType:'touch',bubbles:true,cancelable:true}));});
 // lance-flammes : à sa portée seulement
 await G(()=>__g().gameWeap('lance'));await poser(0);await G(()=>__g().ath.viser(true));await p.waitForTimeout(150);
 await G(()=>{const g=__g(),e=g.sim.enemies[0];e.z=g.sim.hero.z-30;});ok('lance-flammes : ennemi trop loin, ne tire pas',!(await tire(400)));
 await G(()=>{const g=__g(),e=g.sim.enemies[0];e.z=g.sim.hero.z-5;});ok('lance-flammes : ennemi à portée, tire',await tire(500));
 await G(()=>__g().ath.viser(false));
 // sniper : rien en gardant ; un coup au relâcher
 await G(()=>__g().gameWeap('sniper'));await poser(0);await G(()=>__g().ath.viser(true));await p.waitForTimeout(300);
 ok('sniper en visée, viseur sur l\'ennemi : pas de tir auto',!(await tire(600)));
 await G(()=>{const g=__g();g.athTir&&g.athTir(false,{relache:true,visee:true});});
 const c0=await G(()=>({fq:__g().getAim().fireQ}));
 await p.waitForTimeout(250);const c1=await G(()=>({cd:__g().sim.hero.cd,aim:__g().ath.visee}));
 ok('sniper : un coup au relâcher, la lunette se referme',c1.cd>0&&!c1.aim,{c0,c1});
 // outil : le marteau garde son action
 await G(()=>{const g=__g();g.gameWeap('pistolet');g.setTool('marteau');});await p.waitForTimeout(200);
 ok('au marteau, le bouton n\'envoie pas de tir',!(await G(()=>__g().inp.fire)));
 console.log(errs.length?errs.join('\n'):'aucune erreur de page');if(errs.length)bad++;await b.close();console.log(bad?'RATÉS : '+bad:'tout ok');process.exit(bad?1:0);})();
