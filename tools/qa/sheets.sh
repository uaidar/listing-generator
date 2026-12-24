cd /tmp/qa; export PH=${1:-/tmp/yt/ph5} OUT=${2:-/tmp/yt/s4}; mkdir -p $OUT; O="${3:-{\}}"
(node sheets.mjs dynamic,cinema,host,guess "$O")& (node sheets.mjs album,gloss,prime,detective "$O")& (node sheets.mjs lift,chat,news "$O")& (node sheets.mjs receipt,reasons,day "$O")& wait
cd $OUT; convert host.jpg dynamic.jpg cinema.jpg guess.jpg -append a.jpg; convert album.jpg gloss.jpg prime.jpg detective.jpg -append b.jpg; convert lift.jpg chat.jpg news.jpg -append c.jpg;convert receipt.jpg reasons.jpg day.jpg -append d.jpg
