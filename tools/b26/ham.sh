# ham.sh N "maydonlar" : to'rttadan parallel
cd /tmp/claude-0/s/246657443010/scratchpad; for c in $2; do echo $c; done | xargs -P 4 -I{} node mc/b26/zina.mjs {} $1 | sort -n
