cd /tmp/claude-0/s/246657443010/scratchpad
[ "$1" = 2 ] && { python3 mc/tana/t2.py shirt 1 >/dev/null & python3 mc/tana/t2.py short 1 > /dev/null & wait; }
[ -n "$1" ] && python3 mc/tana/t3a.py >/dev/null
python3 mc/tana/t3b.py 2>/dev/null| tail -1 && python3 mc/tana/t3c.py 2>/dev/null| tail -3 && node mc/tana/t4.mjs tn/raw.json tn/body2.bin $PWD/mo/node_modules/meshoptimizer/meshopt_simplifier.js && cp tn/body2.bin live/public/hero/body2.bin && cp tn/tana1a.webp tn/tana1b.webp live/public/hero/; ls -la live/public/hero/{body2.bin,tana1a.webp,tana1b.webp}; gzip -c tn/body2.bin | wc -c
