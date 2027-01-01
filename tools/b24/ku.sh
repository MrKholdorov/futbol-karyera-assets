cd /tmp/claude-0/s/246657443010/scratchpad
for c in ${C:-4 8}; do for n in 0 ${N:-10}; do N0=$n timeout 115 node mc/ko/kuch.mjs $c ${N:-10} yangi & done; done; wait
