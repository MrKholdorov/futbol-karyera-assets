cd /tmp/claude-0/s/246657443010/scratchpad; export NODE_PATH=$(npm root -g) GFX=low W=160 H=160 U=${U:-http://127.0.0.1:5190/}
JS="$(cat mc/b24/oyoq.js);window.__log=()=>{__oy();return 0}" timeout 110 node mc/b24/rec2.cjs ${1:-8} ${2:-4}
