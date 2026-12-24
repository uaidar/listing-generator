cd /tmp/qa; # up to 4 at once
t(){ n=$1;shift; timeout 240 node "$@" >$n.log 2>&1; echo "exit $?" >>$n.log; }
export -f t
printf '%s\n' "$@" | xargs -P4 -I{} bash -c 't {}'
for x in "$@";do n=${x%% *};echo "== $n FAIL:$(grep -c '^FAIL' $n.log) ok:$(grep -c '^  ok' $n.log) $(tail -1 $n.log)";grep -v '^  ok' $n.log|grep -v '^exit\|^$'|sort -s -k1,1.4r|grep -a . |cut -c1-${W:-500}|head -${H:-8};done
