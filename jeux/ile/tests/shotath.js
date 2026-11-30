// captures de l'écran de jeu avec l'ATH commun (V3.3) : paysage 844 × 390 et 667 × 375, marteau en main, pendant la visée.   usage : node tests/shotath.js [dossier=/home/claude/captures-ath]   (après ./mktest.sh)
const {chromium}=require('playwright');const path=require('path');const D=process.argv[2]||'/home/claude/captures-ath';
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 for(const [w,h] of [[844,390],[667,375]]){
  const ctx=await b.newContext({viewport:{width:w,height:h},hasTouch:true,isMobile:true});const p=await ctx.newPage();
  p.on('pageerror',e=>console.log('ERREUR',e.message));
  await p.addInitScript(()=>{window.__noCiel=true;window.ILE_LOBBY={heros:'feu',dev:true};});
  await p.goto('file://'+path.resolve('construit/test3d.html'));await p.waitForTimeout(2500);
  await p.evaluate(()=>{const g=__g();g.sim.hero.x=30;g.sim.hero.z=30;g.sim.hero.yaw=2.3;});await p.waitForTimeout(500);
  await p.screenshot({path:`${D}/ile-${w}.png`});
  if(w===844){
   await p.evaluate(()=>__g().setTool('marteau'));await p.waitForTimeout(600);await p.screenshot({path:`${D}/ile-${w}-marteau.png`});
   await p.evaluate(()=>__g().setTool('pistolet'));await p.waitForTimeout(300);
   const doigt=(t,dx,dy)=>p.evaluate(([t,dx,dy])=>{const e=document.getElementById('bFire'),c=__g().ath.coin(),o={pointerId:13,pointerType:'touch',clientX:c.x+dx,clientY:c.y+dy,bubbles:true,cancelable:true};e.dispatchEvent(new PointerEvent(t,o));},[t,dx,dy]);
   const ray=await p.evaluate(()=>__g().ath.coin().ray);
   await doigt('pointerdown',-85,-25);await doigt('pointermove',-ray-40,-30);await p.waitForTimeout(800);await p.screenshot({path:`${D}/ile-${w}-visee.png`});await doigt('pointerup',-ray-40,-30);
  }
  await ctx.close();}
 await b.close();})();
