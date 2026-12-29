cd /tmp/film
C="cx=.5 cz=4.4 pz=5.4 lens=108 lc=4.3 blanc=130 exp=.6"
exec nice -n 10 venv/bin/python film.py /tmp/film/f/%03d.png 640 1388 22 $C n=113 ordre=1 > f.log 2>&1
