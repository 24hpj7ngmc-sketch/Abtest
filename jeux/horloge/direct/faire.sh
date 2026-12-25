cd /home/user/abtest; R=jeux/horloge/regles; cp dessin/modeles/lobby/map-horloge.js /tmp/partie/
{ cat /tmp/partie/tete.js; for f in $(cat $R/ordre.txt); do cat $R/$f; done; sed "s/GRAINE/$1/" /tmp/partie/queue.js; } > /tmp/partie/sortie/partie.js; cp dessin/modeles/lobby/map-horloge.js /tmp/partie/sortie/
