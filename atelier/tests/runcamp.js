// test rapide de la campagne (V9.1) : la grille du portail (cinq types, quatre niveaux), le verrou, le départ d'un niveau, ses vagues, sa difficulté, la victoire qui ouvre le suivant.   usage : node tests/runcamp.js   (≈ 5 s)
const {chromium}=require('playwright');const path=require('path');
(async()=>{const b=await chromium.launch();const errs=[];let bad=0;const ctx=await b.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true});const p=await ctx.newPage();
 p.on('pageerror',e=>errs.push('ERREUR '+e.message.slice(0,220)));p.on('console',m=>{if(m.type()==='error'&&!/ERR_|Failed to load/.test(m.text()))errs.push('console '+m.text().slice(0,200));});
 await p.addInitScript(()=>{if(!localStorage.getItem('ile5-save'))localStorage.setItem('ile5-save','{"shards":300,"lv":{},"hwAll":1}');});
 await p.goto('file://'+path.resolve('construit/test.html'));await p.waitForTimeout(600);
 const G=(f,a)=>p.evaluate(f,a),ok=(n,c)=>{if(!c)bad++;console.log((c?'ok  ':'RATÉ ')+n);},tap=async s=>{await p.locator(s).first().evaluate(el=>el.click());await p.waitForTimeout(80);};
 await G(()=>{__g().portailOpen('ile','partie');});await p.waitForTimeout(350);
 ok('grille (menu du portail, V16.7) : 6 colonnes de 4 niveaux, dans l\'ordre du dessin, le Vent en dernier, le niveau 1 en bas',await p.locator('#start .pt-camp .pt-nv').count()===24&&(await p.locator('#start .pt-camp b').allInnerTexts()).join(' ')==='Eau Feu Élec Terre Nature Vent'&&await G(()=>[...document.querySelectorAll('#start .pt-camp .pt-nv')].slice(-6).every(b=>b.dataset.l==='1')));
 ok('au départ seul le niveau 1 de chaque type est ouvert, et le prochain niveau à faire (Eau 1) est choisi à l\'ouverture',await p.locator('#start .pt-nv:not(.lock)').count()===6&&await G(()=>{const c=__g().campOf();return c&&c.el==='eau'&&c.l===1;}));
 // V12.6 : la colonne Vent (L'Île des Cinq V2.2)
 await p.locator('#start .pt-nv[data-s=vent1]').evaluate(e=>e.click());await p.waitForTimeout(150);{const r=await G(()=>{const c=document.getElementById('pmCharge');__g().ptCharge('ile','eau');const t=document.getElementById('pmCharge').textContent;__g().PORTAILMENU.chargementFin(true);return{c:__g().campOf(),d:document.querySelector('#start .pm-info').textContent,t,camps:IleDesCinq.tables.CAMPS.vent,k:(IleDesCinq.tables.KINDS.tou||{}).n};});ok('la colonne Vent s\'ouvre : niveau 1 choisi, sa ligne le dit, l\'écran de chargement donne l\'astuce (Nature le bat) et son attaquant spécial, le Tourbillon',r.c&&r.c.el==='vent'&&r.c.l===1&&/Vent · niveau 1/.test(r.d)&&/ennemis de base/.test(r.d)&&/Nature bat le Vent/.test(r.t)&&/Tourbillon/.test(r.t)&&r.camps==='tou'&&r.k==='Tourbillon',r);}
 await p.locator('#start .pm-seg button[data-t=libre]').evaluate(e=>e.click());await p.locator('#start .pm-choix[data-k=normal]').evaluate(e=>e.click());await p.waitForTimeout(150);
 await p.locator('#start .pm-seg button[data-t=camp]').evaluate(e=>e.click());await tap('#start .pt-nv[data-s=feu2]');ok('un niveau fermé ne se choisit pas',await G(()=>__g().campOf()===null&&!__g().save.stage));
 await tap('#start .pt-nv[data-s=feu1]');ok('Feu 1 choisi : gardé, la partie libre n\'est plus choisie, la ligne sous la grille l\'explique',await G(()=>{const c=__g().campOf();return c&&c.el==='feu'&&c.l===1&&JSON.parse(localStorage.getItem('ile5-save')).stage==='feu1';})&&/Feu · niveau 1 — ennemis de base · gains ×1 · 1er passage : \+100 or/.test(await p.locator('#start .pm-info').innerText()));
  // ---------- la partie se joue dans le cadre de L'Île des Cinq (V11.0) : le lobby donne le niveau, puis retient ce que le jeu lui dit à la fin
  await G(tl=>{IleDesCinq.troisJs=tl;},'file://'+path.resolve('gfx/three-lite.js'));await G(()=>__g().lobHero('eau'));await tap('#sGo');
  for(let i=0;i<60&&!(await G(()=>{const T=__g().getIR();return!!(T&&T.pret);}));i++)await p.waitForTimeout(250);
  const fr=()=>p.frames().find(f=>f!==p.mainFrame());
  ok('la partie s\'ouvre en campagne : le jeu reçoit Feu, niveau 1',await fr().evaluate(()=>{const o=window.ILE_LOBBY;return o.campagne&&o.campagne.el==='feu'&&o.campagne.l===1&&o.heros==='eau';}));
  const FIN={ile:'fin',victoire:true,mode:'normal',campagne:{el:'feu',l:1},vague:20,vagues:20,passees:20,unites:35,tues:600,boss:4,objectifs:3,butin:[],heros:'eau',arme:'pistolet',invite:false};
  // Squelette (V16.8) : le jeu montre la paie sur l'écran de fin commun ; on lit ici les lignes que le lobby lui envoie (IleDesCinq.paie), comme runile
  await G(()=>{const o=IleDesCinq.paie;window.__paies=[];IleDesCinq.paie=L=>{window.__paies.push(L);return o(L);};});
  const g0=await G(()=>__g().save.gold);await fr().evaluate(m=>parent.postMessage(m,'*'),FIN);let eg='';for(let i=0;i<40;i++){await p.waitForTimeout(150);eg=await G(()=>(window.__paies||[]).slice(-1).map(L=>L.map(l=>l.t).join(' · '))[0]||'');if(/Débloqué/.test(eg))break;}const g1=await G(()=>__g().save.gold);
  ok('victoire : Feu 2 débloqué, prime de 100 or céleste (le jeu l\'affiche : «'+eg.slice(0,60)+'»)',eg.includes('Débloqué : Feu · niveau 2')&&eg.includes('Première fois : +100 or céleste')&&g1-g0>100&&await G(()=>__g().save.camp.feu===1),{eg,d:g1-g0});
  await fr().evaluate(m=>parent.postMessage(m,'*'),FIN);for(let i=0;i<40;i++){await p.waitForTimeout(150);eg=await G(()=>(window.__paies||[]).slice(-1).map(L=>L.map(l=>l.t).join(' · '))[0]||'');if(/Ouvert/.test(eg))break;}
  ok('rejouer un niveau déjà fini ne redonne pas la prime',!eg.includes('Première fois')&&eg.includes('Ouvert : Feu · niveau 2'));
  await fr().evaluate(()=>parent.postMessage({ile:'retour'},'*'));await p.waitForTimeout(500);
  await G(()=>{for(const v of document.querySelectorAll('.veil'))v.hidden=true;__g().portailOpen('ile','partie');});await p.waitForTimeout(350);await tap('#start .pt-nv[data-s=feu2]');
 ok('Feu 2 est choisi (la suite de la campagne), Feu 1 est coché, Feu 3 reste fermé',await G(()=>{const c=__g().campOf();return c&&c.l===2;})&&(await p.locator('#start .pt-nv[data-s=feu1]').innerText()).includes('✓')&&await p.locator('#start .pt-nv[data-s=feu3].lock').count()===1&&/ennemis \+35 % de vie/.test(await p.locator('#start .pm-info').innerText()));
 await p.screenshot({path:'shots/95-campagne.png'});
 await tap('#start .pm-seg button[data-t=libre]');await tap('#start .pm-choix[data-k=hard]');ok('toucher un mode revient en partie libre',await G(()=>__g().campOf()===null&&__g().save.mode==='hard'));
 console.log('ratés',bad,'· erreurs',errs.length);console.log(errs.slice(0,8).join('\n'));await b.close();})();
