cd /tmp/claude-0/s/246657443010/scratchpad;D=dl/deb/x/usr/share/makehuman/data
[ "$1" = g ] && { python3 -I mc/bosh.py $D bosh >/dev/null && python3 -I mc/npz2raw.py bosh && python3 -I mc/niq1.py bosh; }
node mo/pack.mjs bosh live/public/yuz/bosh1.bin | grep 'bosh\|qulf\|KB'; python3 -I mc/niq2.py $D bosh live/public/yuz/niqob1.webp mc/bosh.py 1,4,9,12 2>/dev/null | tail -1; python3 -I mc/sochtex.py $D live/public/yuz bosh
