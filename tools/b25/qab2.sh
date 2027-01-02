# qab2.sh nom h v vx0 dri ang: to'p 1.1 m oldinda paydo bo'ladi
G="b.own=null;b.last=s.T[0].p[3];b.x=p.x+1.15;b.y=p.y+${YB:-.1};b.h=$2;b.vx=p.vx-$3;b.vy=0;b.vh=${VH:--1.5};b.kt=s.t;b.pass=1;b.tgt=p;b.spin=0;b.shot=null;p.dri=${5:-.8}"
bash "$(dirname $0)/duo.sh" $1 "{p:{vx:${4:-0}},q:{x:-12,y:40},mx:${MX:-0},sp:${SP:-0},at:.3,go:(p,q,s)=>{const b=s.b;$G},tick:(p,q,s,t)=>{q.y=40;if(t<.3){s.b.y=30;s.b.own=null}s.b.last=s.T[0].p[3]},post:(p,q,s)=>{p.du=s.b.h}}" ${DU:-1.4} ${6:-.9}
