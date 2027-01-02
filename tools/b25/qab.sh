# qab.sh nom h v [vx0] [dri] [ang]: to'p old tomondan h balandlikda v tezlikda keladi
D=7; G="const T=$(python3 -c "print(6.2/$3)");b.own=null;b.last=s.T[0].p[3];b.x=p.x+6.6+p.vx*T;b.y=p.y+(${YB:-0});b.h=.9;b.vx=-$3;b.vy=-(${YB:-0})/T;b.vh=$2>.05?($2-.9)/T+4.905*T:0;if($2<=.05)b.h=0;b.kt=s.t;b.pass=1;b.tgt=p;b.spin=0;b.shot=null;s.predict()"
bash "$(dirname $0)/duo.sh" $1 "{p:{vx:${4:-0}},q:{x:-12,y:40},mx:${MX:-0},at:.35,go:(p,q,s)=>{const b=s.b;p.dri=${5:-.8};$G},tick:(p,q,s)=>{q.y=40;s.b.last=s.T[0].p[3]},post:(p,q,s)=>{p.du=s.b.h}}" ${DU:-1.9} ${6:-.9}
