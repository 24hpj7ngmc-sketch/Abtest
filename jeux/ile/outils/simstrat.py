import os
# Deux manières de jouer, en Normal, 8 graines : « tout en défenses » (le joueur simulé pose et améliore, le héros n’aide qu’un peu : 13 de dégâts par seconde) et « ne fait que tirer » (aucune pose, le héros tire).
#   ./mktest.sh && python3 outils/simstrat.py && node $ILE_TMP/sim_strat.js
t=open('tests/t52.js').read();s=open('construit/all.js').read()
tail=t[t.index('// joueur simulé'):t.index('function bot')];k=t.index('function bot');m=t.index('\n// ',k+10);bot=t[k:m]
a=s.index('//<SIM>');b=s.index('//</SIM>')
r=t.index('function runM');e=t.index('\n',t.index('return (mode+',r))
out=os.environ.get('ILE_TMP','/tmp')+'/sim_strat.js'
open(out,'w').write(s[a:b]+'\n'+tail+bot+'\n'+t[r:e+1]+"\nconsole.log('tout en défenses :',runM('normal',13,true,8));console.log('ne fait que tirer :',runM('normal',30,false,8));\n");print('ok',out)
