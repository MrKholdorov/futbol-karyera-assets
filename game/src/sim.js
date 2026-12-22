/* Uzluksiz 11x11 o'yin simulyatori. Grafikaga bog'liq emas: Node'da ham ishlaydi.
   x: maydon bo'yi (-52.5..52.5), y: eni (-34..34), h: balandlik. Birliklar metr va soniya. */
export const L=52.5,W=34,GW=3.66,GH=2.44;
const cl=(v,a=0,b=1)=>v<a?a:v>b?b:v,hy=Math.hypot,PI=Math.PI,wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),lerp=(a,b,t)=>a+(b-a)*t;
export const POS=["GK","LB","CB","CB","RB","DM","CM","CM","LW","ST","RW"];
const SH=[[-30,0],[-15,-.78],[-20,-.27],[-20,.27],[-15,.78],[-7,0],[2,-.4],[2,.4],[15,-.76],[19,0],[15,.76]];
const RC=1.5,RK=.011,G=9.81,DR=.011;
export const rollV=(d,v1)=>Math.sqrt(Math.max(1,((RC+RK*v1*v1)*Math.exp(2*RK*d)-RC)/RK));
const rollT=(d,v0)=>{let v=v0,t=0,s=0;while(s<d&&v>.5&&t<6){v-=(RC+RK*v*v)*.05;s+=v*.05;t+=.05}return t};
export function ballStep(b,dt){
if(b.h>.001||b.vh>0){const v=hy(b.vx,b.vy,b.vh),k=1-DR*v*dt;b.vx*=k;b.vy*=k;b.vh=b.vh*k-G*dt;if(b.spin){const ax=-b.vy*b.spin*dt,ay=b.vx*b.spin*dt;b.vx+=ax;b.vy+=ay;b.spin*=1-.35*dt}
b.x+=b.vx*dt;b.y+=b.vy*dt;b.h+=b.vh*dt;if(b.h<=0){b.h=0;if(b.vh<-1.1){b.vh*=-.52;b.vx*=.8;b.vy*=.8;b.spin*=.4;b.bn=(b.bn||0)+1}else{b.vh=0;b.spin=0}}}
else{const v=hy(b.vx,b.vy);if(v>0){const n=Math.max(0,v-(RC+RK*v*v)*dt)/v;b.vx*=n;b.vy*=n}b.x+=b.vx*dt;b.y+=b.vy*dt;b.h=0}}
/* jamoa uslublari: ln himoya chizig'i, two ikkinchi pressing, pg oldinga intilish, sf ehtiyotkorlik, lg uzun pas, rn yugurishlar */
export const STY={bal:{n:"Muvozanat",ln:0,two:0,pg:.75,sf:2.1,lg:0,rn:1},press:{n:"Pressing",ln:5,two:1,pg:.85,sf:2,lg:0,rn:1.15},poss:{n:"To'p nazorati",ln:2,two:0,pg:.55,sf:2.7,lg:-.2,rn:.9},count:{n:"Qarshi hujum",ln:-2.5,two:0,pg:.8,sf:2,lg:.12,rn:1.1,ctr:1},block:{n:"Zich himoya",ln:-8,two:0,pg:.75,sf:2.1,lg:.15,rn:.8,deep:1}};
const STR=[.1,0,.1,.1,0,.06,0,0,-.06,.06,-.06];
function mkP(t,i,o){return{str:cl((o.ovr||60)/100+STR[i],.1,1),bal:1,du:0,shield:0,shT:0,cue:null,cu:0,rj:0,sk:null,t,i,id:t*11+i,gk:i===0,pos:POS[i],n:o.n||POS[i],me:!!o.me,num:o.num||i+1,
pace:o.pace,sho:o.sho,pas:o.pas,dri:o.dri,def:o.def,sta:o.sta,x:0,y:0,vx:0,vy:0,f:0,act:null,at:0,ad:0,k:null,cool:0,stun:0,st:1,tx:0,ty:0,sp:0,think:Math.random()*.3,run:0,yel:0,off:false,it:9,ix:0,iy:0,fx:0,fcool:0,goals:0,ast:0,hd:0}}
export function attrs(ovr,pos,extra){const o=ovr/100,g=pos==="GK",d=/B$|DM/.test(pos),a=/W$|ST/.test(pos),r={pace:o+(a?.06:d?-.02:0),sho:o+(a?.07:d?-.13:-.02),pas:o+(pos==="CM"||pos==="DM"?.06:d?-.03:0),dri:o+(a?.06:d?-.08:.02),def:o+(d?.09:a?-.18:-.03),sta:o};if(g){r.def=o+.05;r.sho=.2}Object.assign(r,extra);for(const k in r)r[k]=cl(r[k],.12,.99);return r}
export class Sim{
constructor(o){this.o=o;this.seed=(o.seed||1)>>>0;this.human=o.human??0;this.diff=cl(o.diff??.5);this.half=o.half||150;this.T=[0,1].map(t=>({t,dir:t?-1:1,score:0,ctl:9,p:o.teams[t].map((q,i)=>mkP(t,i,{...attrs(q.ovr,POS[i],q.at),...q})),s:{shots:0,on:0,poss:0,pass:0,passOk:0,tack:0,corn:0,foul:0,off:0,save:0,yel:0},press2:false,line:0,style:(o.style||[])[t]||"bal",win:-9}));
this.all=[...this.T[0].p,...this.T[1].p];this.b={x:0,y:0,h:0,vx:0,vy:0,vh:0,spin:0,own:null,last:null,tgt:null,shot:null,held:false};this.t=0;this.ht=0;this.hf=1;this.phase="dead";this.dead=0;this.next=null;this.ev=[];this.inp={x:0,y:0,sprint:false,pass:false,long:false};this.buf=null;this.swT=0;this.asst=null;this.offs=null;this.tick=0;this.goals=[];this.over=false;this.pred=[];
this.setPiece("kickoff",o.first??0,0,0)}
rnd(){this.seed=this.seed+0x6D2B79F5|0;let t=Math.imul(this.seed^this.seed>>>15,1|this.seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}
gs(){return(this.rnd()+this.rnd()+this.rnd()+this.rnd()-2)*1.2}
emit(k,d){this.ev.push({k,...d})}
get min(){return Math.min(this.hf===1?45:90,(this.hf-1)*45+this.ht/this.half*45)}
dk(p){return this.human<0||p.t===this.human?1:.93+.19*this.diff}
sty(T){return STY[T.style]||STY.bal}
late(T){const m=this.min;if(m<70)return 0;const g=T.score-this.T[1-T.t].score;return g<0?1:g>0?-1:0}
opp(p){return this.T[1-p.t]}
near(T,x,y,skip,gk){let b=null,d=1e9;for(const p of T.p){if(p.off||p===skip||p.gk&&!gk)continue;const q=hy(p.x-x,p.y-y);if(q<d){d=q;b=p}}return[b,d]}
press(p){return this.near(this.opp(p),p.x,p.y,null,true)[1]}
/* ---------- standart holatlar ---------- */
setPiece(type,team,x,y){const T=this.T[team],O=this.T[1-team],b=this.b,d=T.dir;b.own=null;b.vx=b.vy=b.vh=b.h=b.spin=0;b.shot=b.tgt=null;b.held=false;this.offs=null;this.asst=null;this.buf=null;
if(type==="kick"&&(x*d>L-16.5)&&Math.abs(y)<20.1)type="pen";
if(type==="pen"){x=d*(L-11);y=0}if(type==="goalkick"){x=-d*(L-5.5);y=(y>0?1:-1)*5}if(type==="corner"){x=d*(L-.3);y=Math.sign(y||1)*(W-.3)}if(type==="throw"){x=cl(x,-L+1,L-1);y=Math.sign(y)*(W+.1)}if(type==="kickoff")x=y=0;
if(type==="kick"){x=cl(x,-L+2,L-2);y=cl(y,-W+1,W-1)}
b.x=x;b.y=y;let tk;const av=T.p.filter(p=>!p.off&&!p.gk);
if(type==="goalkick")tk=T.p[0];else if(type==="kickoff")tk=T.p[9].off?av[0]:T.p[9];else if(type==="pen"||type==="kick"&&(L-x*d)<32)tk=av.reduce((a,p)=>p.sho+(p.me?.08:0)>a.sho+(a.me?.08:0)?p:a);else if(type==="corner")tk=[T.p[8],T.p[10],T.p[6],T.p[7]].filter(p=>!p.off&&!p.me)[y*d<0?0:1]||av[0];else tk=av.filter(p=>type!=="throw"||p.i!==9).reduce((a,p)=>hy(p.hx-x,p.hy-y)<hy(a.hx-x,a.hy-y)?p:a,av[0]);
for(const q of this.all){q.act=null;q.k=null;q.stun=q.cool=0;q.vx=q.vy=0;q.run=0}
for(const S of this.T){this.shape(S,true,S===T);for(const p of S.p){if(p.off)continue;let px=p.hx,py=p.hy;
if(type==="kickoff"){const q=SH[p.i];px=S.dir*cl(-(L-4)*.0+q[0]*1.0-13,-L+3,-1.2);if(p.gk)px=-S.dir*(L-3);py=q[1]*W*.8*S.dir;if(S!==T&&hy(px,py)<10)px=-S.dir*Math.sqrt(100-Math.min(99,py*py));if(S===T&&p.i===6){px=-S.dir*1.5;py=-7*S.dir}if(S===T&&p.i===7){px=-S.dir*9;py=3*S.dir}}
p.x=px;p.y=py;p.f=Math.atan2(y-py,x-px)}}
const place=(p,px,py)=>{if(p&&!p.off&&p!==tk){p.x=p.hx=px;p.y=p.hy=py;p.f=Math.atan2(y-py,x-px);p.stay=1}};
for(const p of this.all)p.stay=0;
if(type==="corner"){const s=Math.sign(y),A=[[9,6,-1],[2,9.5,3],[3,7,-4],[8,11,-7],[10,5,3.5],[7,17,0],[6,21,-9*s]];A.forEach(([i,dx,py])=>place(T.p[i]===tk?T.p[10]===tk?T.p[8]:T.p[10]:T.p[i],d*(L-dx),py));place(T.p[1],d*2,-10);place(T.p[4],d*2,10);place(T.p[5],d*18,0);
[[2,4.5,-1.5],[3,7.6,2.2],[1,5.5,-4.5],[4,9.4,-6],[5,3.6,3],[6,10,.5],[7,15,-2],[8,19,8],[10,18,-10],[9,40,0]].forEach(([i,dx,py])=>place(O.p[i],d*(L-dx),py));place(O.p[0],d*(L-1),0)}
if(type==="kick"){const gx=d*L,D=hy(gx-x,y);if(D<32){const a=Math.atan2(-y,gx-x);[5,6,7,9].forEach((i,k)=>place(O.p[i],x+Math.cos(a)*9.15-Math.sin(a)*(k-1.5)*.62,y+Math.sin(a)*9.15+Math.cos(a)*(k-1.5)*.62));this.wall=1}}
if(type==="pen"){let k=0;for(const p of this.all){if(p===tk||p.off)continue;if(p.gk&&p.t!==team){place(p,d*(L-.25),0);continue}if(p.gk)continue;place(p,d*(L-17.5-(k%3)*.9),(k%2?1:-1)*(3+Math.floor(k/2)*1.9));k++}}
for(const p of O.p)if(!p.off&&!p.stay&&type!=="kickoff"){const D=hy(p.x-x,p.y-y);if(D<9.6&&!p.gk){const a=D<.2?0:Math.atan2(p.y-y,p.x-x);p.x=cl(x+Math.cos(a)*9.8,-L,L);p.y=cl(y+Math.sin(a)*9.8,-W,W)}}
const face=type==="corner"||type==="throw"?Math.atan2(-y,(type==="corner"?d*(L-9):x+d*4)-x):type==="kickoff"?Math.atan2(-7*d,-1.5*d):Math.atan2(-y,d*L-x);
tk.f=face;tk.x=x-Math.cos(face)*(type==="throw"?.1:.55);tk.y=y-Math.sin(face)*(type==="throw"?.1:.55);tk.stay=1;b.own=tk;b.last=tk;this.phase="set";this.set={type,team,tk,t:0,wait:type==="kickoff"?.8:type==="throw"?.5:.8,x,y};if(type==="throw"){b.h=1.9;tk.act="throwp";tk.at=0}
T.ctl=tk.i;O.ctl=this.near(O,x,y)[0].i;this.emit("cut",{type,team,p:tk})}
die(type,team,x,y,wait,k,d){if(this.phase!=="play")return;this.phase="dead";this.dead=wait;this.next=[type,team,x,y];this.buf=null;k&&this.emit(k,d)}
/* ---------- jamoa shakli ---------- */
shape(T,force,has){const b=this.b,d=T.dir,own=b.own?b.own.t:b.last?b.last.t:0,at=has!==undefined?has:own===T.t,bx=b.x*d,S=this.sty(T),lt=this.late(T),sh=cl(bx*.66+(at?7+lt*3+(S.ctr&&this.t-T.win<6?5:0):-7+S.ln+lt*4),-25,at?25:19),O=this.T[1-T.t];
const xs=O.p.filter(p=>!p.off).map(p=>p.x*d).sort((a,c)=>c-a);T.line=Math.max(xs[1]??0,bx,0);
for(const p of T.p){if(p.off)continue;if(p.gk){const D=hy(b.x+d*L,b.y),o=cl(D*.13,.9,at?14:6),a=Math.atan2(b.y,b.x+d*L);p.hx=-d*L+Math.cos(a)*o;p.hy=cl(Math.sin(a)*o,-3.2,3.2);continue}
let[q,r]=SH[p.i];const def=p.i<5;q=at?q*1.05+(def?-1:3):q*.72-(def?1:0);let x=q+sh,y=r*W*(at?1:.66)+b.y*d*(at?.14:.34);
if(at&&(p.i===1||p.i===4)&&bx>0&&b.y*d*r>0)x+=11;if(at&&p.i===9&&bx>22)x=Math.max(x,38);if(at&&(p.i===8||p.i===10)&&bx>18&&b.y*d*r<-3){x=Math.max(x,L-13);y*=.42}
if(!at&&def)x=Math.min(x,Math.max(bx-3,-L+9));if(!at)x=Math.max(x,-L+7+(def?0:4));
if(at&&!def)x=Math.min(x,T.line-.7);p.hx=cl(x,-L+3,L-3)*d;p.hy=cl(y,-W+2,W-2)*d}}
support(T){const b=this.b,c=b.own;for(const p of T.p){if(p.off||p.gk||p===c)continue;p.tx=p.hx;p.ty=p.hy;p.sp=.6;if(!c||c.t!==T.t||p.stay)continue;
if(p.run>0){p.sp=1;p.tx=p.x+T.dir*9;p.ty=lerp(p.y,cl(p.y*.6,-15,15),.35);if(p.x*T.dir>T.line-.5+p.rj&&!b.tgt)p.tx=T.dir*(T.line-.6+p.rj);if(p.x*T.dir>L-7){p.run=0}continue}
const dc=hy(p.x-c.x,p.y-c.y);if(dc<30){let best=-9,bx=p.hx,by=p.hy;for(let k=0;k<6;k++){const a=k*PI/3+p.i,r=k?4.5:0,x=cl(p.hx+Math.cos(a)*r,-L+3,L-3),y=cl(p.hy+Math.sin(a)*r,-W+2,W-2);if(T.line>0&&x*T.dir>T.line-.5&&p.i>4)continue;const o=this.near(this.T[1-T.t],x,y)[1],s=Math.min(o,8)*.3-this.lane(c.x,c.y,x,y,1-T.t)*2.2-Math.abs(hy(x-c.x,y-c.y)-15)*.03-(k?.25:0);if(s>best){best=s;bx=x;by=y}}p.tx=bx;p.ty=by}
const far=hy(p.tx-p.x,p.ty-p.y);p.sp=far>12?.95:far>5?.72:.5}
if(c&&c.t===T.t&&!c.gk&&this.phase==="play"&&this.rnd()<.3*this.sty(T).rn*(this.late(T)>0?1.3:1)*(this.sty(T).ctr&&this.t-T.win<6?1.9:1)){const q=[8,9,10,6,7][Math.floor(this.rnd()*5)],p=T.p[q];if(!p.off&&p!==c&&p.run<=0&&p.x*T.dir>c.x*T.dir-6&&T.line<L-9&&hy(p.x-c.x,p.y-c.y)<34){p.run=1.6+this.rnd()*1.2;p.rj=this.rnd()<.24?1.7:0}}}
defend(T){const b=this.b,O=this.T[1-T.t],c=b.own&&b.own.t!==T.t&&!b.held?b.own:null,d=T.dir,hu=T.t===this.human;const D=T.p.filter(p=>!p.off&&!p.gk);for(const p of D){p.tx=p.hx;p.ty=p.hy;p.sp=.6;p.mk=null;p.prs=0}
if(this.phase!=="play"||b.held)return;const bx=b.x,by=b.y,gx=-d*L,taken=new Set;
const s=D.map(p=>[p,hy(p.x-bx,p.y-by)+((p.x-bx)*d>1?4:0)]).sort((a,e)=>a[1]-e[1]);
if(c&&s[0]){const S=this.sty(T),first=s[0][0];first.prs=S.deep&&bx*d>8&&s[0][1]>3?2:1;if(s[1]&&s[1][1]<22)s[1][0].prs=(S.two||this.late(T)>0)&&s[1][1]<15?1:2;if(S.two&&s[2]&&s[2][1]<18)s[2][0].prs=2;if(hu){const u=T.p[T.ctl];for(const q of D)q.prs=0;u.prs=1;const o=s.find(q=>q[0]!==u);if(o)o[0].prs=T.press2?1:(s[0][0]!==u&&s[0][1]<8&&s.find(q=>q[0]===u)[1]>9)?1:2}}
for(const p of D){if(p.prs===1){const lead=.25;p.tx=bx+(c?c.vx*lead:0)-d*.5;p.ty=by+(c?c.vy*lead:0);p.sp=1;continue}
if(p.prs===2){const a=Math.atan2(-by,gx-bx),r=5.5;p.tx=bx+Math.cos(a)*r;p.ty=by+Math.sin(a)*r;p.sp=.85;continue}
let m=null,md=13;for(const q of O.p){if(q.off||q.gk||q===c||taken.has(q))continue;const e=hy(q.x-p.hx,q.y-p.hy)+(p.i<5?0:3);if(e<md){md=e;m=q}}
if(m&&(p.i<8)){taken.add(m);const a=Math.atan2(-m.y,gx-m.x),dg=hy(gx-m.x,m.y),r=cl(dg*.075,1.1,3.6),k=dg<32?.86:.5;p.tx=lerp(p.hx,m.x+Math.cos(a)*r,k);p.ty=lerp(p.hy,m.y+Math.sin(a)*r,k);if(p.i<5&&(p.tx-p.hx)*d>7)p.tx=p.hx+d*7;p.mk=m}
const f=hy(p.tx-p.x,p.ty-p.y);p.sp=f>9||dangerous(p,b,gx)?1:f>4?.8:.55}
function dangerous(p,b,gx){return Math.abs(b.x-gx)<30&&(p.x-b.x)*d>0}}
lane(x0,y0,x1,y1,t,ng){const dx=x1-x0,dy=y1-y0,l=hy(dx,dy)||1;let r=0;for(const q of this.T[t].p){if(q.off||ng&&q.gk)continue;const a=((q.x-x0)*dx+(q.y-y0)*dy)/l;if(a<.6||a>l+.5)continue;const e=Math.abs((q.x-x0)*dy-(q.y-y0)*dx)/l,v=1-(e-.6)/(.7+a*.2);if(v>r)r=v}return cl(r)}
/* ---------- zarba va paslar ---------- */
kick(p,kind,w,fn){if(p.act&&p.act!=="throwp")return false;p.act=kind;p.at=0;p.ad=w+(kind==="shot"?.38:.24);p.k={w,fn,kind};return true}
release(p){const b=this.b,k=p.k;p.k=null;if(b.own!==p)return;if(this.phase==="set"){this.phase="play";for(const q of this.all)q.stay=0;if(k.kind!=="throw"&&this.set.type==="throw")k.kind="throw"}
const st=this.set&&this.set.tk===p&&this.set.rel!==1?this.set.type:null;if(this.set){this.set.rel=1;if(st)this.set.kt=this.t}
b.own=null;b.held=false;b.hdp=0;b.last=p;b.shot=null;b.tgt=null;b.spin=0;b.bn=0;b.st=st;if(b.h<.05)b.h=0;k.fn(b);p.cool=.5;b.kt=this.t;
const T=this.T[p.t];if(k.kind!=="shot"){T.s.pass++;b.pass=1}else b.pass=0;
this.offs=null;if(st!=="goalkick"&&st!=="corner"&&st!=="throw"){const ln=this.oline(T,p);const s=T.p.filter(q=>q!==p&&!q.off&&q.x*T.dir>ln+.25&&q.x*T.dir>0);if(s.length)this.offs=s}
this.emit("kick",{p,pw:hy(b.vx,b.vy,b.vh)/32,kind:k.kind,thr:b.th});b.th=0;this.predict();if(b.tgt&&p.t===this.human)this.ctl(b.tgt)}
oline(T,p){const xs=this.T[1-T.t].p.filter(q=>!q.off).map(q=>q.x*T.dir).sort((a,c)=>c-a);return Math.max(xs[1]??0,p.x*T.dir,0)}
err(p,at){const pr=this.press(p);return(.012+.055*(1-at))*(1+(pr<1.6?.8:pr<3?.3:0))*(1+(hy(p.vx,p.vy)>7?.25:0))}
doPass(p,m,o={}){const thr=o.thr,b=this.b;if(this.set&&this.phase==="set"&&this.set.type==="throw")return this.doThrow(p,m);if(b.held&&b.own===p)return this.doHand(p,m,thr);
return this.kick(p,"pass",o.fast?.06:.1,B=>{let tx=m.x,ty=m.y,v=10;const v1=thr?6.2:9.8;for(let i=0;i<3;i++){const D=hy(tx-B.x,ty-B.y);v=rollV(D,v1);const t=rollT(D,v);if(thr){const s=6.4+2.5*m.pace,dx=thr.x,dy=thr.y;tx=m.x+dx*s*t*.95+dx*1.2;ty=m.y+dy*s*t*.95+dy*1.2}else{tx=m.x+m.vx*t*.75;ty=m.y+m.vy*t*.75}}
tx=cl(tx,-L+1.5,L-1.5);ty=cl(ty,-W+1,W-1);const D=hy(tx-B.x,ty-B.y),e=this.err(p,p.pas)*this.gs(),a=Math.atan2(ty-B.y,tx-B.x)+e;v=Math.min(27,v*(1+this.gs()*.05*(1.2-p.pas)));B.vx=Math.cos(a)*v;B.vy=Math.sin(a)*v;B.tgt=m;if(thr){m.run=1.8;B.th=1}})}
doHand(p,m,thr){p.f=Math.atan2(m.y-p.y,m.x-p.x);return this.kick(p,"gthrow",.26,B=>{B.h=1.9;const D0=hy(m.x-B.x,m.y-B.y),T0=.4+cl(D0,3,36)*.034,k=thr?1.1:.8,tx=cl(m.x+(m.vx||0)*T0*k,-L+2,L-2),ty=cl(m.y+(m.vy||0)*T0*k,-W+2,W-2),D=cl(hy(tx-B.x,ty-B.y),3,36),a=Math.atan2(ty-B.y,tx-B.x)+this.gs()*.02,T=.4+D*.034;B.vx=Math.cos(a)*D/T;B.vy=Math.sin(a)*D/T;B.vh=(G*T*T/2-1.75)/T;if(m.t!==undefined)B.tgt=m})}
drop(p){const b=this.b;if(b.own!==p||!b.held)return;b.held=false;b.h=0;p.hold=0;p.fcool=.35;this.emit("drop",{p})}
doSpace(p,dx,dy,v){if(this.b.held)return this.doHand(p,{x:p.x+dx*v*1.3,y:p.y+dy*v*1.3});return this.kick(p,"pass",.09,B=>{const l=hy(dx,dy)||1;B.vx=dx/l*v;B.vy=dy/l*v})}
doThrow(p,m){return this.kick(p,"throw",.3,B=>{B.h=2;const D=cl(hy(m.x-B.x,m.y-B.y),3,22),a=Math.atan2(m.y+m.vy*.5-B.y,m.x+m.vx*.5-B.x),T=.35+D*.045;B.vx=Math.cos(a)*D/T;B.vy=Math.sin(a)*D/T;B.vh=(G*T*T/2-1.7)/T;B.tgt=m;B.y=cl(B.y,-W+.05,W-.05)})}
lob(B,tx,ty,th,T){const D=hy(tx-B.x,ty-B.y),a=Math.atan2(ty-B.y,tx-B.x);let v=D/T,vh=G*T/2+(th-B.h)/T;for(let i=0;i<4;i++){const q={x:0,y:0,h:B.h,vx:v,vy:0,vh,spin:0};let g=0;while(g++<160){ballStep(q,.025);if(q.vh<0&&q.h<=th||q.bn)break}v*=cl(D/Math.max(1,q.x),.6,1.6)}B.vx=Math.cos(a)*v;B.vy=Math.sin(a)*v;B.vh=vh}
doLong(p,x,y,m,o={}){return this.kick(p,"long",this.b.held?.3:o.cross?.15:.18,B=>{let tx=x,ty=y;const D0=hy(x-B.x,y-B.y),T=cl(.52+D0*.028,.75,2.3);if(m){tx=m.x+m.vx*T*.8;ty=m.y+m.vy*T*.8;if(o.thr){tx+=this.T[p.t].dir*6}}tx=cl(tx,-L+(o.cross?6:2),L-(o.cross?6:2));if(!o.out)ty=cl(ty,-W+2,W-2);const D=hy(tx-B.x,ty-B.y),e=this.err(p,p.pas)*D*1.05;tx+=this.gs()*e;ty+=this.gs()*e;this.lob(B,tx,ty,o.cross?1.75:.4,cl(.52+D*.028,.75,2.3)*(o.cross?.88:1));B.tgt=m||null})}
doShot(p,pw,ay,o={}){const T=this.T[p.t],d=T.dir,gx=d*L,b=this.b,set=this.phase==="set",me=p.t===this.human&&this.human>=0,D1=hy(gx-p.x,p.y),K1=this.T[1-p.t].p[0],out=hy(K1.x-gx,K1.y);
let sk="drive";if(!set){if(b.h>.2)sk="volley";else if(out>3.4&&D1>8&&D1<27&&(K1.x-p.x)*d>2.5&&(me?pw<.2:this.rnd()<.4))sk="chip";else if(pw>.85)sk="power";else if(D1>11&&D1<28&&(me?pw<.62&&!this.inp.sprint:this.rnd()<.4))sk="fin"}if(sk==="chip")o={...o,chip:1};
const vh=b.h,ok=this.kick(p,"shot",o.w??.2,B=>{const D=hy(gx-B.x,B.y),K=this.T[1-p.t].p[0];let ty=ay===undefined||ay===null?(K.y>B.y*.1?-1:1)*(1.9+.9*this.rnd()):cl(ay,-1,1)*3.05;let th=pw<.3?.22:.22+Math.pow((pw-.3)/.7,1.25)*2.5,v=17.5+16*Math.pow(pw,.8)+p.sho*3;if(o.chip){v=9+D*.42;th=1.9}if(sk==="volley")v*=1.08;if(sk==="fin"){v*=.9;ty=Math.sign(ty||1)*Math.max(Math.abs(ty),2.5)}
const off=Math.abs(wrap(Math.atan2(-B.y,gx-B.x)-p.f)),pr=this.press(p),e=(.048+.1*(1-p.sho))*(1+(pr<1.5?.7:pr<2.6?.25:0))*(1+Math.max(0,pw-.82)*2.5)*(1+Math.min(1.4,off)*.45)*(1+(hy(p.vx,p.vy)>7.4?.2:0))*(this.set&&this.set.tk===p&&this.t-this.set.kt<1?.75:1)*(sk==="volley"?1.3:sk==="fin"?.85:1);ty+=this.gs()*e*D;th=Math.max(.12,th+this.gs()*e*D*.55);
const sp=D>13&&pw<.86?-Math.sign(ty-B.y||1)*(sk==="fin"?.25:.13)*(.5+p.sho):0;let a=Math.atan2(ty-B.y,gx-B.x),e0=Math.atan2(th-B.h+.5*G*(D/v)*(D/v),D);for(let i=0;i<4;i++){const q={x:B.x,y:B.y,h:B.h,vx:Math.cos(a)*Math.cos(e0)*v,vy:Math.sin(a)*Math.cos(e0)*v,vh:Math.sin(e0)*v,spin:sp};let g=0;while((gx-q.x)*d>0&&g++<200)ballStep(q,.0125);a-=(q.y-ty)/Math.max(4,D)*d;e0=cl(e0-(q.h-th)/Math.max(4,D),-.1,.9)}
B.vx=Math.cos(a)*Math.cos(e0)*v;B.vy=Math.sin(a)*Math.cos(e0)*v;B.vh=Math.sin(e0)*v;B.spin=sp;B.shot={p,t:this.t,set:this.set&&this.set.tk===p?this.set.type:0};T.s.shots++;const on=Math.abs(ty)<GW&&th<GH;if(on)T.s.on++;B.shot.on=on;B.shot.chip=sk==="chip";this.emit("shot",{p,on,D,sk})});if(ok){p.sk=sk;if(sk==="volley"&&p.k)p.k.vh=vh}return ok}
/* ---------- to'p yo'lini oldindan ko'rish ---------- */
predict(){const b=this.b,q={...b};this.pred.length=0;for(let i=0;i<34;i++){this.pred.push([q.x,q.y,q.h]);for(let k=0;k<4;k++)ballStep(q,.025)}
for(const p of this.all){p.it=9;if(p.off)continue;const v=(7+2.5*p.pace)*(p.st*.12+.88)*this.dk(p);for(let i=0;i<34;i++){const[x,y,h]=this.pred[i];if(Math.abs(y)>W+.5||Math.abs(x)>L+.5)break;const mh=p.gk&&Math.abs(x)>L-16.5&&Math.abs(y)<20&&x*this.T[p.t].dir<0?2.5:1.05;if(h>mh&&!(h<2.2&&i>3))continue;const D=hy(p.x-x,p.y-y)-.55,t=i*.1;if(D<=Math.max(0,t-Math.max(0,p.stun)-.1-(b.last&&b.last.t!==p.t?Math.max(0,.5-this.t+(b.kt||0)):0))*v*.93){p.it=t+(h>1.05?.15:0);p.ix=x;p.iy=y;break}}if(p.it===9){const e=this.pred[33];p.ix=e[0];p.iy=e[1]}}}
/* ---------- to'pni egallash ---------- */
take(p){const b=this.b,T=this.T[p.t],prev=b.last,h0=b.own?0:b.h,v0=b.own?0:hy(b.vx,b.vy);if(this.offs&&this.offs.includes(p)&&prev&&prev.t===p.t){T.s.off++;this.offs=null;this.die("kick",1-p.t,p.x,p.y,1.2,"offside",{p});return}
this.offs=null;if(prev&&prev!==p){if(prev.t===p.t){if(b.pass)T.s.passOk++;this.asst=prev}else this.asst=null}const back=b.pass&&prev&&prev!==p&&prev.t===p.t&&!b.hdp;b.hdp=0;b.pass=0;b.own=p;b.last=p;b.vh=0;b.h=0;b.spin=0;b.shot=null;b.tgt=null;b.st=null;p.think=.07+this.rnd()*.14*(1.3-this.diff);p.run=0;p.hold=0;b.ox=b.x-p.x;b.oy=b.y-p.y;p.tk=0;if(p.gk&&this.inBox(p)&&!back){b.held=true;p.hold=0;p.act=p.act==="dive"?p.act:null;this.emit("claim",{p})}
;if(prev&&prev.t!==p.t)T.win=this.t;if(!b.held&&this.phase==="play")this.receive(p,h0,v0);if(p.t===this.human){this.ctl(p);if(this.buf&&this.t-this.buf.t<.75){const q=this.buf;this.buf=null;this.act(q.b,q.pw,true)}}else this.emit("own",{p})}
receive(p,h,v){const b=this.b,me=p.t===this.human&&this.human>=0,i=this.inp;p.cue=null;p.cu=0;if(h>.98||h>.38){p.cue=h>.98?"chest":"thigh";p.ch=b.h=Math.min(h,1.3);if(!me&&hy(this.T[p.t].dir*L-p.x,p.y)<20)p.think=.03;return}
const m=me?hy(i.x,i.y):0,a=me?m>.3?wrap(Math.atan2(i.y,i.x)-p.f):0:wrap((this.T[p.t].dir>0?0:PI)-p.f),[q,D]=this.near(this.opp(p),p.x,p.y);
if(Math.abs(a)>1&&v>5&&(me||D<4&&this.rnd()<.25+.4*p.dri)){p.cue="turn";p.cs=Math.sign(a);p.bst=.45;if(q&&D<2.4&&this.rnd()<.32+.6*(p.dri-q.def)){q.stun=Math.max(q.stun,.35);q.stm=.4}}else if(v>8)p.cue="cush"}
/* yelka bilan kurash va to'pni tana bilan to'sish */
duel(dt){const b=this.b,c=b.own;for(const p of this.all){p.du*=1-Math.min(1,dt*7);if(p!==c)p.shield=Math.max(0,p.shield-dt*5);if(p.bal<1)p.bal=Math.min(1,p.bal+dt*.22)}
if(!c||c.gk||b.held||this.phase!=="play"||c.act==="fall")return;const[q,D]=this.near(this.opp(c),c.x,c.y);if(!q)return;const me=c.t===this.human&&this.human>=0;c.shT-=dt;if(!me&&D<1.8&&c.shT<-1.5&&this.rnd()<dt*1.4*c.str)c.shT=.9;
const want=!c.act&&(me?D<2.6&&hy(this.inp.x,this.inp.y)<.3:c.shT>0&&D<2.6);c.shield=cl(c.shield+(want?6:-6)*dt);c.shA=Math.atan2(c.y-q.y,c.x-q.x);
if(D>1.15||q.act||q.stun>0||q.off)return;const u=q.t===this.human&&q.i===this.T[q.t].ctl,w=u?this.inp.pass?1:.3:q.t===this.human?.6:lerp(.15,1.35,this.diff),sd=(p,o)=>Math.sign((o.x-p.x)*Math.sin(p.f)-(o.y-p.y)*Math.cos(p.f))||1,k=Math.min(1,dt*14);
c.du+=(sd(c,q)-c.du)*k;q.du+=(sd(q,c)-q.du)*k;const nx=(c.x-q.x)/(D||1),ny=(c.y-q.y)/(D||1),g=q.str-c.str,f1=w*(3+6*g)*(1-.6*c.shield)*dt,f2=(3-6*g)*dt;c.vx+=nx*f1;c.vy+=ny*f1;q.vx-=nx*f2;q.vy-=ny*f2;if(!this.duT||this.t-this.duT>3)this.emit("bump",{p:q,c});this.duT=this.t;
c.bal-=dt*(.3+1.25*w*Math.max(.15,.55+1.3*g+(hy(c.vx,c.vy)>7?.2:0)))*(1-.5*c.shield)*(c.act==="feint"?.4:1);if(c.bal>0)return;c.bal=1;const back=Math.cos(wrap(Math.atan2(c.y-q.y,c.x-q.x)-c.f));
if(this.rnd()<(back>.5?.3:.08)){this.foul(q,c,false,back);return}
this.T[q.t].s.tack++;this.asst=null;c.stm=.55;c.stun=.3;c.cool=.7;c.act=null;c.k=null;b.last=q;if(this.rnd()<.25){c.act="fall";c.at=0;c.ad=1.3}
if(this.rnd()<.6)this.take(q);else{b.own=null;const a=q.f+(this.rnd()-.5)*1.2,v=3.5+this.rnd()*3;b.vx=Math.cos(a)*v;b.vy=Math.sin(a)*v;b.vh=0;b.kt=this.t;b.tgt=null;b.pass=0;this.predict()}this.emit("tackle",{p:q,c,duel:1})}
inBox(p,t=p.t){const d=this.T[t].dir;return p.x*d<-L+16.5&&Math.abs(p.y)<20.16}
ctl(p){const T=this.T[p.t];if(p.off||p.gk&&!(this.b.own===p))return;if(T.ctl!==p.i){T.ctl=p.i;this.swT=this.t}}
gkFeet(p){return p&&p.gk&&this.b.own===p&&!this.b.held}
touch(p){const b=this.b,v=hy(b.vx-p.vx,b.vy-p.vy),mate=b.last&&b.last.t===p.t,T=this.T[p.t];
if(p.gk&&this.inBox(p)&&!(mate&&b.pass)){if(v>17&&this.rnd()<.4){this.parry(p);return}this.take(p);return}
if(b.h>.98){const D=hy(this.T[p.t].dir*L-b.x,b.y),box=D<13&&Math.abs(b.y)<11,own=b.x*this.T[p.t].dir<-L+15;if(!box&&!(own&&this.press(p)<3)&&(b.h<1.65||b.vh<0&&this.press(p)>1.6&&b.h<2)&&this.rnd()<(mate?.95:.7)){const t=this.press(p);this.take(p);if(b.own===p)p.stun=t<2?.06:.1;return}this.header(p);return}
let c=mate?1-.012*Math.max(0,v-12)*(1.4-p.dri):v>10?.42+.45*p.def-(v-10)*.03:.95;if(b.shot&&b.shot.p.t!==p.t)c=.12;
if(this.rnd()<c)return this.take(p);
this.offs=null;b.last=p;b.pass=0;b.shot=null;b.tgt=null;this.asst=null;const a=Math.atan2(b.vy,b.vx)+(this.rnd()-.5)*(v>14?2.2:3.4),s=v*(.25+this.rnd()*.3);b.vx=Math.cos(a)*s;b.vy=Math.sin(a)*s;b.vh=v>15?1+this.rnd()*3:.5;if(Math.abs(b.y)>W-7&&this.rnd()<.6)b.vy=Math.sign(b.y)*(4+this.rnd()*5);p.cool=.35;this.emit("block",{p});this.predict()}
header(p){const b=this.b,T=this.T[p.t],d=T.dir,gx=d*L,D=hy(gx-b.x,b.y),mate=b.last&&b.last.t===p.t;if(this.offs&&this.offs.includes(p)&&mate){return this.take(p)}this.offs=null;if(mate&&b.pass){T.s.passOk++;this.asst=b.last}else if(!mate)this.asst=null;b.pass=0;
let air=null;if(D<16&&Math.abs(b.y)<13){const ga=Math.atan2(-b.y,gx-b.x),fc=Math.cos(wrap(ga-p.f)),us=p.t===this.human&&this.buf&&this.buf.b==="shoot";if(b.h>.98&&b.h<2.05&&fc<.5&&this.press(p)>.7&&this.rnd()<(us?.85:.25+.5*p.sho)){air="bike";p.f=wrap(ga+PI)}else if(b.h<1.5&&hy(p.vx,p.vy)>2.6&&fc>.1&&D<13&&this.rnd()<(us?.8:.55)){air="dhead";p.f=ga}}
p.act=air||"head";p.at=air?.2:.25;p.ad=air?1.75:.75;p.cool=air?1.6:.6;b.last=p;b.tgt=null;b.shot=null;b.spin=0;b.kt=this.t;
if(D<15&&Math.abs(b.y)<13){const K=this.T[1-p.t].p[0];if(hy(K.x-b.x,K.y-b.y)<2.6&&this.rnd()<.6&&K.act!=='dive'){this.T[K.t].s.save++;this.emit('save',{p:K,by:p,hold:0});return this.parry(K)}let ty=(K.y>0?-1:1)*(1.2+this.rnd()*1.7);const u=p.t===this.human&&T.ctl===p.i&&Math.abs(this.inp.y)>.3?Math.sign(this.inp.y)*2.6:null;if(u!==null)ty=u;const e=(.075+.13*(1-p.sho))*D*(air==="bike"?1.2:1);ty+=this.gs()*e;let th=.3+this.rnd()*1.4+Math.abs(this.gs())*e*.5,v=11+this.rnd()*4+p.sho*3+(air?4:0);const t=D/v,a=Math.atan2(ty-b.y,gx-b.x);b.vx=Math.cos(a)*v;b.vy=Math.sin(a)*v;b.vh=(th-b.h+.5*G*t*t)/t;const on=Math.abs(ty)<GW&&th<GH;b.shot={p,t:this.t,on,head:1};T.s.shots++;if(on)T.s.on++;this.emit("shot",{p,on,D,head:1,sk:air})}
else if(b.x*d<-L+32){const a=Math.atan2(cl(b.y*1.3,-W,W)-b.y+(this.rnd()-.5)*8,d*14);b.vx=Math.cos(a)*11;b.vy=Math.sin(a)*11;b.vh=5}
else{const[m]=this.near(T,b.x+d*4,b.y,p);const a=m?Math.atan2(m.y-b.y,m.x-b.x):p.f,q=m?cl(hy(m.x-b.x,m.y-b.y),3,14):6;b.vx=Math.cos(a)*q*1.25;b.vy=Math.sin(a)*q*1.25;b.vh=-1.5;b.tgt=m;b.hdp=1;for(const z of this.all)if(z!==p&&hy(z.x-p.x,z.y-p.y)<2.5)z.cool=Math.max(z.cool,.3);b.pass=1;T.s.pass++}
this.emit("head",{p});this.predict();if(b.tgt&&p.t===this.human)this.ctl(b.tgt)}
/* ---------- darvozabon ---------- */
keeper(p,dt){const b=this.b,T=this.T[p.t],d=T.dir,gx=-d*L;if(p.act==="dive"){const q=p.dv;q.t+=dt;if(!q.done&&(b.x-p.x)*d<=.25){q.done=1;if(!b.own&&q.save){const s=this.b.shot;if(s){T.s.save++;s.saved=1;this.emit("save",{p,by:s.p,hold:q.hold})}if(q.hold){b.x=p.x+d*.3;b.y=q.y;this.take(p);b.h=q.h}else this.parry(p,q)}}
if(p.at>q.dur+1.05){p.y+=q.ox;p.act=null;p.dv=null;p.stun=.1}return}
if(b.own===p){return}
const v=hy(b.vx,b.vy);
if(!b.own&&b.vx*d<-5&&(!b.last||b.last.t!==p.t||b.shot)){const tG=(gx-b.x)/b.vx;if(tG<1.6){const q={...b};let g=0,tp=0,hit=null;while(g++<220&&(q.x-gx)*d>0){ballStep(q,.0125);tp+=.0125;if(!hit&&(q.x-p.x)*d<=0)hit={y:q.y,h:q.h,t:tp}}const on=Math.abs(q.y)<GW+.45&&q.h<GH+.3;if(on){if(!b.rk||b.rk.k!==b.kt){const pen=b.shot&&b.shot.set==="pen";b.rk={k:b.kt,at:this.t+(pen?0:.205-.1*p.def+Math.abs(this.gs())*.05+(this.press(p)<1.3?.06:0)),n:this.gs()*(.42-.22*p.def),pen,gs:pen&&this.rnd()<.52?1:0}}
if(hit&&this.t>=b.rk.at){const dy=hit.y-p.y,ad=Math.abs(dy),av=hit.t,R=p.def;let reach=.75+(3.6+2*R)*Math.max(0,av-.02);reach=Math.min(reach,2.35+.65*R)+b.rk.n;const need=ad+Math.max(0,hit.h-1.75)*(b.shot&&b.shot.chip?2.6:.75)+(hit.h<.5&&ad<.8?.15:0);let sv=need<=reach;if(b.rk.pen)sv=sv&&b.rk.gs===1&&ad<2.75;if(!sv&&av>.42&&ad>.5){p.tx=p.x;p.ty=p.y+Math.sign(dy)*2;p.sp=1;return true}
if(av<.55||b.rk.pen){let kd=dy;if(b.rk.pen&&!sv&&this.rnd()<.75)kd=-dy;p.act="dive";p.at=0;p.ad=9;p.f=Math.atan2(0,d);p.vx=p.vy=0;const vv=hy(b.vx,b.vy,b.vh);p.dv={t:0,dur:Math.max(.12,av),dy:cl(kd,-3.1,3.1),y:hit.y,h:cl(hit.h,.1,2.5),save:sv,hold:sv&&(vv<17||need<.75)&&this.rnd()<.85,ox:cl(kd,-2.6,2.6)*.75};return true}
p.tx=p.x;p.ty=cl(hit.y,-3.4,3.4);p.sp=.8;return true}}}}
if(!b.own&&this.phase==="play"&&p.it<8){const inb=p.ix*d<-L+16&&Math.abs(p.iy)<19;const o=Math.min(...this.T[1-p.t].p.filter(q=>!q.off).map(q=>q.it)),m=Math.min(...T.p.filter(q=>q!==p&&!q.off).map(q=>q.it));if(inb&&p.it<o-.05&&(p.it<m+.35)){p.tx=p.ix;p.ty=p.iy;p.sp=1;return true}}
const c=b.own;if(c&&c.t!==p.t){const D=hy(c.x-gx,c.y);if(D<19){let free=true;for(const q of T.p)if(!q.gk&&!q.off&&(c.x-q.x)*d>0&&(c.x-q.x)*d<8&&Math.abs(q.y-c.y)<3.2)free=false;if(free){const a=Math.atan2(c.y,c.x-gx),o=cl(D*.5,1.5,7.5);p.tx=gx+Math.cos(a)*o;p.ty=Math.sin(a)*o;p.sp=.95;if(hy(b.x-p.x,b.y-p.y)<1.5&&this.rnd()<dt*(2+3*p.def)){this.take(p);T.s.save++;this.emit("save",{p,by:c,hold:1})}return true}}}
p.tx=p.hx;p.ty=p.hy;p.sp=hy(p.hx-p.x,p.hy-p.y)>3?.8:.45;return false}
parry(p,q){const b=this.b,d=this.T[p.t].dir;const s=Math.sign((q?q.dy:b.y-p.y)||1),v=5+this.rnd()*6;const wide=this.rnd()<.6;b.vx=d*(wide?-1.5-this.rnd()*2:3+this.rnd()*4);b.vy=s*v;b.vh=1+this.rnd()*3;if(wide){const e=Math.max(.05,(GW+.7-Math.abs(b.y))/Math.abs(b.vy));b.vx=-d*Math.min(9,Math.max(.4,L-Math.abs(b.x))/e*.85);b.vy=(Math.sign(b.y)||s)*Math.abs(b.vy)}b.last=p;b.shot=null;b.pass=0;b.tgt=null;b.kt=this.t;p.cool=.8;this.asst=null;this.emit("parry",{p});this.predict()}
/* ---------- himoya harakatlari ---------- */
tackle(p){if(p.act||p.stun>0||p.cool>0)return false;p.act="tackle";p.at=0;p.ad=.5;p.hit=0;const b=this.b;p.f=Math.atan2(b.y-p.y,b.x-p.x);return true}
slide(p){if(p.act||p.stun>0)return false;p.act="slide";p.at=0;p.ad=1.15;p.hit=0;const b=this.b,dx=b.x+(b.own?b.own.vx:b.vx)*.25-p.x,dy=b.y+(b.own?b.own.vy:b.vy)*.25-p.y,D=hy(dx,dy);if(D<6)p.f=Math.atan2(dy,dx);const v=Math.max(7.4,hy(p.vx,p.vy)+1);p.vx=Math.cos(p.f)*v;p.vy=Math.sin(p.f)*v;return true}
contest(p){const b=this.b,c=b.own;if(p.hit)return;if(!c){if(p.act==="slide"&&hy(b.x-p.x-Math.cos(p.f)*.6,b.y-p.y-Math.sin(p.f)*.6)<1&&b.h<.6&&p.cool<=0){p.hit=1;b.vx=p.vx*1.3;b.vy=p.vy*1.3;b.last=p;b.shot=null;b.pass=0;b.tgt=null;p.cool=.5;this.predict()}return}
if(c.t===p.t||b.held||this.phase!=="play")return;const sl=p.act==="slide",ex=p.x+Math.cos(p.f)*(sl?.75:.35),ey=p.y+Math.sin(p.f)*(sl?.75:.35),D=hy(b.x-ex,b.y-ey),M=hy(c.x-ex,c.y-ey);const back=Math.cos(wrap(Math.atan2(c.y-p.y,c.x-p.x)-c.f));/* 1: orqadan */
if(D<(sl?.95:.85)){p.hit=1;const pr=(sl?.74:.5)+.55*(p.def-c.dri)-(back>.6?.2:0)-(c.act==="feint"?c.fk==="roul"?.45:.33:0)-.35*c.shield+(hy(c.vx,c.vy)>7.4?.1:0);if(this.rnd()<pr){this.T[p.t].s.tack++;this.asst=null;if(sl||this.rnd()<.35){b.own=null;b.last=p;let a=p.f+(this.rnd()-.5)*.9,v=5+this.rnd()*4;if(Math.abs(b.y)>W-9&&this.rnd()<.7){a=Math.atan2(Math.sign(b.y)*(1+this.rnd()),(this.rnd()-.5)*1.6);v+=4}b.vx=Math.cos(a)*v;b.vy=Math.sin(a)*v;b.vh=0;b.kt=this.t;c.cool=.6;c.stun=.35;c.stm=.55;p.cool=sl?.4:.12;b.tgt=null;if(sl&&this.rnd()<.45){c.act="fall";c.at=0;c.ad=1.3}this.emit("tackle",{p,c});this.predict()}else{b.last=p;c.stun=.3;c.stm=.5;c.cool=.7;p.act=null;this.take(p);this.emit("tackle",{p,c})}}
else if(this.rnd()<(back>.5?.42:.15)+(sl?.15:0))this.foul(p,c,sl,back);else p.stun=sl?.3:.42}
else if(sl&&M<.62){p.hit=1;if(this.rnd()<.8)this.foul(p,c,true,back)}}
foul(p,c,sl,back){this.T[p.t].s.foul++;c.act="fall";c.at=0;c.ad=2.6;c.k=null;let card=0;if(this.rnd()<(sl?.36:.13)+(back>.5?.12:0)){card=1;p.yel++;this.T[p.t].s.yel++;if(p.yel>1){card=2;p.off=true;p.x=p.i*2-10;p.y=W+30}}const d=this.T[c.t].dir;if(!sl&&!p.off&&(card||this.rnd()<.6)){p.act="prot";p.at=0;p.ad=2.4;p.k=null;const m=this.near(this.T[p.t],p.x,p.y,p)[0];if(card&&m&&!m.act){m.act="prot";m.at=0;m.ad=2.2}}this.die("kick",c.t,c.x,c.y,card?2.7:1.9,"foul",{p,c,card,pen:c.x*d>L-16.5&&Math.abs(c.y)<20.16});this.b.own=null;if(p.off){const T=this.T[p.t];if(T.ctl===p.i)T.ctl=this.near(T,c.x,c.y)[0].i}}
feint(p,sx,sy,kd){if(p.act||p.fcool>0||this.b.own!==p)return false;const m=hy(sx,sy);let a=m>.3?Math.atan2(sy,sx):p.f,df=wrap(a-p.f);if(Math.abs(df)<.35){const o=this.near(this.opp(p),p.x+Math.cos(p.f)*2,p.y+Math.sin(p.f)*2)[0];const s=o?Math.sign(wrap(Math.atan2(o.y-p.y,o.x-p.x)-p.f)||1):1;df=-s*.8}const d0=m>.3?wrap(Math.atan2(sy,sx)-p.f):0,ad0=Math.abs(d0),[nq,nd]=this.near(this.opp(p),p.x+Math.cos(p.f)*1.5,p.y+Math.sin(p.f)*1.5),spr=p.t===this.human?this.inp.sprint:this.rnd()<.35;
const fk=kd||(m<=.3?"step":ad0>2.1?"drag":ad0>.6?"cut":spr&&nd>2?"knock":"roul");p.fk=fk;p.act="feint";p.at=0;p.ad={step:.62,drag:.5,cut:.42,roul:.66,knock:.5}[fk];p.fx=Math.sign(m>.3&&ad0>.15?d0:df)||1;
p.fa=fk==="step"||fk==="roul"||fk==="knock"?p.f+(m>.3?cl(d0,-.6,.6):0):fk==="drag"?p.f+d0:p.f+cl(df,-1.5,1.5);p.f0=p.f;p.fcool=.95;
for(const q of this.opp(p).p)if(!q.off&&!q.gk){const D=hy(q.x-p.x,q.y-p.y);if(D<(fk==="knock"?2.4:3.2)&&this.rnd()<({step:.34,drag:.46,cut:.44,roul:.5,knock:.36})[fk]+.75*(p.dri-q.def)){q.stun=.45+this.rnd()*.35;q.vx*=.25;q.vy*=.25;q.stm=.45}}this.emit("feint",{p,kind:fk});return true}
/* ---------- sun'iy aql: to'p bilan ---------- */
xg(x,y,d){const D=hy(d*L-x,y),a=Math.abs(Math.atan2(GW-y,d*L-x)-Math.atan2(-GW-y,d*L-x)),an=Math.min(a,PI*2-a);return cl(an*1.05*Math.exp(-D/17))}
brain(p){const T=this.T[p.t],O=this.T[1-p.t],d=T.dir,b=this.b,sk=p.t===this.human?.6:lerp(.35,1.25,this.diff),[on,pr]=this.near(O,p.x,p.y,null,true),set=this.phase==="set"?this.set.type:null;
if(set==="pen")return this.doShot(p,.62+this.rnd()*.2,(this.rnd()<.5?-1:1)*(.6+this.rnd()*.35));
if(set==="corner"){const m=[9,2,3,8,10].map(i=>T.p[i]).filter(q=>q!==p&&!q.off)[Math.floor(this.rnd()*4)];return this.doLong(p,d*(L-7),0,m,{cross:1})}
const D=hy(d*L-p.x,p.y),face=Math.cos(wrap(Math.atan2(-p.y,d*L-p.x)-p.f)),block=this.lane(b.x,b.y,d*L,p.y*.1,1-p.t,1),xg=this.xg(p.x,p.y,d)*(1-.45*block);
if(set==="kick"&&D<29&&Math.abs(p.y)<17)return this.doShot(p,.66+this.rnd()*.16,(this.rnd()<.5?-1:1)*(.75+this.rnd()*.3));
if(!set&&!p.gk&&face>-.2&&D<27){const th=lerp(.15,.085,sk)+(pr>3.5?.035:0)+this.rnd()*.03;if(xg>th||D<26&&this.rnd()<.09*sk&&block<.5)return this.doShot(p,cl(.42+D*.014+this.gs()*.08,.35,.92),null)}
let best=null,bv=-9;const nz=(1-sk)*.55,S=this.sty(T),ct=S.ctr&&this.t-T.win<6?.45:0;
for(const m of T.p){if(m===p||m.off||m.gk&&(pr>4||p.x*d>-5))continue;const dx=m.x-p.x,dy=m.y-p.y,q=hy(dx,dy);if(q<4||q>46)continue;const a=Math.abs(wrap(Math.atan2(dy,dx)-p.f)),op=this.near(O,m.x,m.y)[1],off=!set&&m.x*d>this.oline(T,p)+(this.rnd()<.22?1.7:.2);if(off)continue;
const pg=dx*d/28,r=this.lane(b.x,b.y,m.x+m.vx*.6,m.y+m.vy*.6,1-p.t),base=(S.pg+ct+(this.late(T)>0?.2:0))*pg+Math.min(op,7)*.075+this.xg(m.x,m.y,d)*2.1+(m.gk?-.5:0)-(op<2.6?(2.6-op)*.3:0);
if(q<33&&(set!=="throw"||q<19)){const v=base-S.sf*r-(a>2&&!set?.3:0)-Math.abs(q-15)*.007+this.gs()*nz;if(v>bv){bv=v;best=["p",m]}}
if(set==="throw")continue;
if(m.i>5&&m.x*d>p.x*d-4&&!set&&T.line<L-10&&m.run>0){const tx=m.x+d*10,ty=m.y*.85,r2=this.lane(b.x,b.y,tx,ty,1-p.t),v=.5+.7*(tx-p.x)*d/28+this.xg(tx,ty,d)*2.2-1.5*r2+this.gs()*nz;if(v>bv){bv=v;best=["t",m]}}
if(q>20&&op>3){const v=base-.35+S.lg-.012*q+(p.gk?.45:0)+(r>.6?.25:0)+this.gs()*nz;if(v>bv){bv=v;best=["l",m]}}}
if(!set&&p.x*d>L-19&&Math.abs(p.y)>14&&(pr<5||p.x*d>L-9)){const bx=T.p.filter(m=>m!==p&&!m.off&&m.x*d>L-17&&Math.abs(m.y)<11);if(bx.length){const v=.75+.22*bx.length+this.gs()*nz;if(v>bv){bv=v;best=["c",bx[Math.floor(this.rnd()*bx.length)]]}}}
const adv=this.near(O,p.x+d*5,p.y*.93,null,true)[1],dv=p.gk||set?-9:.32+Math.min(adv,7)*.085-(pr<1.7?.45:pr<2.8?.15:0)+(p.x*d>20?.12:0)+(p.dri-.5)*.4+(p.hold<.5?.3:0);
if(!set&&!p.gk&&(p.x*d<-L+24&&pr<2.2&&bv<.35||p.x*d<-L+38&&pr<1.7&&this.rnd()<.3)){return Math.abs(p.y)>9&&this.rnd()<.7?this.doLong(p,p.x+d*22,Math.sign(p.y)*(W+7),null,{out:1}):this.doLong(p,p.x+d*36,cl(p.y*1.2,-26,26),null)}
if(dv>bv&&!set){if(pr<2.4&&on&&!on.gk&&this.rnd()<.34*sk+.12&&p.fcool<=0){const a=Math.atan2(on.y-p.y,on.x-p.x);if(Math.cos(a-p.f)>.2)this.feint(p,Math.cos(p.f),Math.sin(p.f),["step","cut","roul","cut","drag"][Math.floor(this.rnd()*(pr<1.7?5:4))])}return}
if(!best)return set?this.doLong(p,p.x+d*30,p.y*.5,null):0;const m=best[1];
if(best[0]==="p")this.doPass(p,m,{fast:pr<2});else if(best[0]==="t"){const a=Math.atan2(m.y*-.25,d*10);this.doPass(p,m,{thr:{x:Math.cos(a),y:Math.sin(a)}})}else this.doLong(p,m.x,m.y,m,{cross:best[0]==="c"})}
steer(p){const T=this.T[p.t],O=this.T[1-p.t],d=T.dir,ga=Math.atan2(-p.y*(p.x*d>25?1:.35),d*L-p.x);let bs=-9,ba=ga;for(let k=-4;k<=4;k++){const a=ga+k*.42,x=p.x+Math.cos(a)*5,y=p.y+Math.sin(a)*5;let s=Math.cos(k*.42)*1.15-Math.abs(wrap(a-p.f))*.16;for(const q of O.p){if(q.off)continue;const dx=q.x-p.x,dy=q.y-p.y,D=hy(dx,dy);if(D>10)continue;const c=Math.cos(Math.atan2(dy,dx)-a);if(c>.2)s-=c*c*Math.max(0,(8.5-D)/8.5)*1.5}if(Math.abs(y)>W-1.5)s-=1.6;if(x*d>L-1.5)s-=2;if(s>bs){bs=s;ba=a}}p.tx=p.x+Math.cos(ba)*8;p.ty=p.y+Math.sin(ba)*8;const pr=this.press(p);p.sp=p.shT>0?.3:pr<5||p.x*d>15?1:.75}
/* ---------- foydalanuvchi buyruqlari ---------- */
stickDir(p){const i=this.inp,m=hy(i.x,i.y);return m>.25?[i.x/m,i.y/m,m]:[Math.cos(p.f),Math.sin(p.f),0]}
pickMate(p,dx,dy,want,wide){const T=this.T[p.t];let b=null,bs=9;for(const m of T.p){if(m===p||m.off)continue;const x=m.x+m.vx*.4-p.x,y=m.y+m.vy*.4-p.y,q=hy(x,y);if(q<2.5||q>55)continue;const a=Math.abs(wrap(Math.atan2(y,x)-Math.atan2(dy,dx)));if(a>(wide||1.05))continue;const s=a*1.55+Math.abs(q-want)*.022+this.lane(p.x,p.y,m.x,m.y,1-p.t)*.35+(m.gk?.8:0)+(this.oline(T,p)+.3<m.x*T.dir?.45:0);if(s<bs){bs=s;b=m}}return b}
act(k,pw=0,buffered){const T=this.T[this.human],p=T.p[T.ctl],b=this.b,d=T.dir;if(!p||this.phase==="dead"||this.over)return;
if(b.own===p){if(this.phase==="set"&&this.set.t<.35)return;if(p.act&&p.act!=="throwp"&&p.act!=="feint")return;if(p.act==="feint"){p.act=null;p.bst=0}const[dx,dy,m]=this.stickDir(p),set=this.phase==="set"?this.set.type:null;
if(m>.25&&!set)p.f=Math.atan2(dy,dx);
if(set==="throw"){const q=this.pickMate(p,dx,dy,k==="long"?18:9,1.6)||this.near(T,p.x+d*4,p.y*.7,p)[0];return this.doThrow(p,q)}
if(k==="shoot"&&b.held)return this.act("long",Math.max(.6,pw));if(k==="shoot"){const D=hy(d*L-p.x,p.y);if(set==="corner"||p.gk)return this.act("long",pw);if(D>38){return this.doLong(p,p.x+dx*36,p.y+dy*36,this.pickMate(p,dx,dy,34,.5))}return this.doShot(p,cl(pw,.12,1),Math.abs(this.inp.y)>.22?cl(this.inp.y*1.25,-1,1):null,{w:buffered?.09:.15})}
if(k==="pass"){const want=pw>.45?28:13,q=this.pickMate(p,dx,dy,want);return q?this.doPass(p,q,{fast:1}):this.doSpace(p,dx,dy,11+8*pw)}
if(k==="thr"){const q=this.pickMate(p,dx,dy,20,1.2);if(!q)return this.doSpace(p,dx,dy,14);let ax=q.vx,ay=q.vy;const v=hy(ax,ay);if(v<2.5||ax*d<0){ax=d;ay=-q.y*.02}const l=hy(ax,ay)||1;return this.doPass(p,q,{thr:{x:lerp(d,ax/l,.5),y:lerp(0,ay/l,.5)}})}
if(k==="long"){const box=(p.x*d>L-26&&Math.abs(p.y)>11)||set==="corner";if(box){const c=T.p.filter(q=>q!==p&&!q.off&&q.x*d>L-20&&Math.abs(q.y)<13);const ay=this.inp.y;const q=c.sort((a,e)=>Math.abs(a.y-ay*6)-Math.abs(e.y-ay*6))[0];return this.doLong(p,d*(L-8),cl(ay*4,-5,5),q,{cross:1})}if(b.held){const R=38+16*pw;return this.doLong(p,p.x+dx*R,p.y+dy*R,null)}const R=22+22*pw;return this.doLong(p,p.x+dx*R,p.y+dy*R,this.pickMate(p,dx,dy,R,.75))}
if(k==="skill"&&!set){if(b.held)return this.drop(p);return this.feint(p,this.inp.x,this.inp.y)}return}
if(b.own&&b.own.t===p.t)return;
if(!b.own&&(b.tgt===p||b.last&&b.last.t===p.t&&p.it<1.4)&&k!=="skill"){this.buf={b:k,pw,t:this.t};return}
if(!b.own&&k!=="thr"&&k!=="shoot"&&p.it<1){this.buf={b:k,pw,t:this.t};return}
if(k==="thr"||k==="skill")return this.swap();if(k==="shoot")return this.slide(p);if(k==="pass"&&b.own&&hy(b.x-p.x,b.y-p.y)<2.2)return this.tackle(p)}
swap(){const T=this.T[this.human],b=this.b,cur=T.p[T.ctl];if(b.own&&b.own.t===T.t)return;const c=T.p.filter(p=>!p.off&&!p.gk&&p!==cur).map(p=>[p,b.own?hy(p.x-b.x,p.y-b.y)+((p.x-b.x)*T.dir>1?5:0)+(p===this.lastSw&&this.t-this.swT<1.5?14:0):p.it*7]).sort((a,e)=>a[1]-e[1]);if(c[0]){this.lastSw=cur;this.ctl(c[0][0]);this.emit("swap",{p:c[0][0]})}}
autoSwitch(){if(this.human<0)return;const T=this.T[this.human],b=this.b,cur=T.p[T.ctl];if(b.own&&b.own.t===T.t){if(b.own!==cur)this.ctl(b.own);return}if(this.t-this.swT<.9&&!cur.off&&!cur.gk)return;if(b.own){if(b.held)return;const s=q=>hy(q.x-b.x,q.y-b.y)+((q.x-b.x)*T.dir>1.5?6:0);let best=null,bd=99;for(const q of T.p)if(!q.off&&!q.gk){const v=s(q);if(v<bd){bd=v;best=q}}if(best&&best!==cur&&(cur.gk||s(cur)>bd+6.5||cur.act==="slide"&&bd<8))this.ctl(best)}
else if(!b.tgt||b.tgt.t!==T.t){let best=null;for(const q of T.p)if(!q.off&&!q.gk&&(!best||q.it<best.it))best=q;if(best&&best!==cur&&(cur.gk||best.it<cur.it-.5))this.ctl(best)}}
/* ---------- asosiy qadam ---------- */
step(dt){if(this.over)return;this.t+=dt;this.tick++;const b=this.b;
if(this.phase==="dead"){this.dead-=dt;this.moveAll(dt,true);if(!b.own){this.pb(dt)}if(this.dead<=0&&!this.hold){const n=this.next;this.next=null;if(n[0]==="half"){this.hf=2;this.ht=0;this.T.forEach(T=>T.dir*=-1);for(const p of this.all)p.st=Math.min(1,p.st+.25);this.setPiece("kickoff",1-(this.o.first??0),0,0)}else if(n[0]==="end"){this.over=true;this.emit("end")}else this.setPiece(...n)}return}
if(this.phase==="play"||this.set.type!=="kickoff"||this.ht>0)this.ht+=dt;
if(this.ht>=this.half&&this.phase==="play"){const q=b.own?this.T[b.own.t].dir*b.x:0;if(this.ht>this.half+7||!b.shot&&Math.abs(b.x)<30&&b.h<3||q<0){const h=this.hf===1;this.die(h?"half":"end",0,0,0,h?.6:1,h?"half":"full");return}}
const own=b.own;if(own)this.T[own.t].s.poss+=dt;else if(b.last)this.T[b.last.t].s.poss+=dt*.6;
if(!own&&this.tick%5===0&&this.phase==="play")this.predict();
if(this.tick%8===0||this.phase==="set"&&this.set.t===0){for(const T of this.T)this.shape(T);const at=own?own.t:b.last?b.last.t:0;this.T[0].press2=this.human===0&&this.inp.long;this.support(this.T[at]);this.defend(this.T[1-at]);this.autoSwitch()}
if(this.phase==="set"){const s=this.set;s.t+=dt;const p=s.tk;p.vx=p.vy=0;if(p.t===this.human){const m=hy(this.inp.x,this.inp.y);if(m>.3&&p.act!=="pass"){const a=Math.atan2(this.inp.y,this.inp.x);if(s.type!=="throw"&&s.type!=="pen"&&s.type!=="corner")p.f+=wrap(a-p.f)*Math.min(1,dt*7);if(s.type!=="throw"&&s.type!=="corner"&&s.type!=="pen"){p.x=s.x-Math.cos(p.f)*.55;p.y=s.y-Math.sin(p.f)*.55}}if(s.t>(s.type==="kickoff"?5:8)&&!p.k){this.brain(p)}}else if(s.t>s.wait&&!p.k)this.brain(p);if(s.t>s.wait+2.5&&!p.k&&p.t!==this.human){p.act=null;this.doLong(p,p.x+this.T[p.t].dir*25,p.y*.4,null)}}
else if(own&&!own.act&&own.stun<=0){own.hold+=dt;if(own.t!==this.human){if((own.think-=dt)<=0){own.think=(.16+this.rnd()*.24)*(1.5-.7*this.diff);if(own.gk){if(b.held){if(own.hold>1.1+(own.i+this.goals.length)%3*.5)this.brain(own)}else if(own.hold>.25)this.brain(own)}else{this.steer(own);this.brain(own)}}}else if(own.gk){if(own.hold>9||!b.held&&own.hold>4&&!hy(this.inp.x,this.inp.y))this.brain(own)}}
// himoyachilar to'p olishga urinadi
if(own&&this.phase==="play"&&!b.held)for(const p of this.T[1-own.t].p){if(p.off||p.gk||p.act||p.stun>0||p.cool>0)continue;const D=hy(b.x-p.x,b.y-p.y),hu=p.t===this.human,me=hu&&p.i===this.T[p.t].ctl;if(me){if(this.inp.pass&&D<1.25&&this.rnd()<dt*5)this.tackle(p);continue}if(D<1.25){const r=hu?(p.prs===1?.9:.45):lerp(.35,1.9,this.diff);if(this.rnd()<dt*r*(1-.62*own.shield))this.tackle(p)}else if(!hu&&D<2.4&&this.rnd()<dt*.05&&Math.abs(b.x)<L-20)this.slide(p)}
this.duel(dt);this.moveAll(dt,false);this.pb(dt);
if(!b.own&&this.phase==="play")this.claim();if(this.phase==="play")this.bounds()}
claim(){const b=this.b;let best=null,bd=9;for(const p of this.all){if(p.off||p.cool>0||p.act==="fall"||p.act==="slide"||p.act==="dive"||p.act==="bike"||p.act==="dhead"||p.act==="prot"||p.stun>.15&&!p.gk)continue;const gk=p.gk&&this.inBox(p),mh=gk?2.55:2.25;if(b.h>mh)continue;const R=gk?(b.shot&&this.t-b.shot.t<.45?.6:1.05):b.h>.98?.95:b.shot&&b.shot.p.t!==p.t?.55:b.tgt===p?.95:b.pass&&b.last&&b.last.t!==p.t?.55:.8,D=hy(b.x-p.x-Math.cos(p.f)*.15,b.y-p.y-Math.sin(p.f)*.15);if(D>R)continue;if(b.h>.98&&!gk&&b.shot)continue;if(b.shot&&b.shot.p.t===p.t&&!b.bn&&this.t-b.shot.t<.5)continue;const s=D-(b.h>.98?this.rnd()*.7*(.5+(p.def+p.sho)*.5):0)-(gk?.5:0);if(s<bd){bd=s;best=p}}if(best)this.touch(best)}
moveAll(dt,dead){const b=this.b,own=b.own;for(const T of this.T)for(const p of T.p){if(p.off)continue;p.cool-=dt;p.stun-=dt;p.stm=Math.max(0,(p.stm||0)-dt);p.fcool-=dt;p.run-=dt;if(p.cue&&(p.cu+=dt)>(p.cue==="chest"?.5:.4))p.cue=null;if(p.act){p.at+=dt;if(p.k&&p.at>=p.k.w)this.release(p);if(p.act==="tackle"&&p.at>.1&&p.at<.34)this.contest(p);if(p.act==="slide"&&p.at<.6)this.contest(p);if(p.at>=p.ad&&p.act!=="throwp"){p.act=null}}
const me=p.t===this.human&&p.i===T.ctl;let wx=0,wy=0,ws=0;const vm=(7+2.5*p.pace)*(.86+.14*p.st)*this.dk(p);
if(dead&&!p.act){const e=p.cele;if(e){wx=e.x-p.x;wy=e.y-p.y;const D=hy(wx,wy);ws=D<.6?0:Math.min(vm*.85,D*2.5)}else{ws=0}}
else if(this.phase==="set"&&(p===this.set.tk||p.stay)){ws=0;if(p!==this.set.tk)p.f+=wrap(Math.atan2(b.y-p.y,b.x-p.x)-p.f)*Math.min(1,dt*6)}
else if(p.gk&&!(me&&own===p&&p.act!=="dive")){if(this.keeper(p,dt)===undefined&&p.act==="dive")continue;wx=p.tx-p.x;wy=p.ty-p.y;const D=hy(wx,wy);ws=Math.min(vm*p.sp,D*4);if(b.own===p){wx=T.dir;wy=0;ws=b.held&&p.t!==this.human&&p.hold>.3&&p.x*T.dir<-L+14?2.2:0}}
else if(me){const i=this.inp,m=Math.min(1,hy(i.x,i.y));let as=null;if(!own){const a=Math.atan2(p.iy-p.y,p.ix-p.x);if(b.tgt===p||m<.25&&p.it<3.2||m>=.25&&p.it<2&&Math.cos(a-Math.atan2(i.y,i.x))>.45)as=[p.ix,p.iy,1]}else if(own.t!==p.t&&i.pass)as=[b.x+own.vx*.22-T.dir*.35,b.y+own.vy*.22,1];
if(as){wx=as[0]-p.x;wy=as[1]-p.y;const D=hy(wx,wy);ws=Math.min(vm*(i.sprint||b.tgt===p&&p.it>.5?1:.9),D*6)}else if(m>.12){wx=i.x;wy=i.y;ws=vm*(i.sprint&&p.st>.06?1:.72)*m}else if(own&&own.t!==p.t&&m<=.12){/* joyida, to'pga qarab */}}
else{let x=p.tx,y=p.ty,s=p.sp;if(!own){const at=b.tgt===p;let f=at;if(!f&&p.it<8&&!(b.pass&&b.last&&b.last.t!==p.t&&(this.t-b.kt<.3||b.tgt&&b.tgt.it<p.it-.15))){let r=0;for(const q of T.p)if(q!==p&&!q.off&&q.it<p.it-.01&&!(q.gk&&!this.inBox(q)))r++;f=r===0||r===1&&p.it<1.2&&T.t!==(b.last?b.last.t:9)}if(f){x=p.ix;y=p.iy;s=1}}wx=x-p.x;wy=y-p.y;const D=hy(wx,wy);ws=D<.35?0:Math.min(vm*s,D*(s>.9?5:1.6))}
if(p.stun>0||p.act==="prot"||p.act==="fall"||p.act==="cele")ws=0;
const car=own===p&&!b.held;if(car)ws*=.95;if((p.bst=(p.bst||0)-dt)>0)ws*=1.13;
if(p.act==="slide"){const k=1-dt*(p.at<.35?1.2:4.5);p.vx*=k;p.vy*=k}
else if(p.act==="shot"||p.act==="long"||p.act==="gthrow"||p.act==="bike"||p.act==="dhead"){const k=1-dt*3.2;p.vx*=k;p.vy*=k}else if(p.act==="throw"||p.act==="throwp"){p.vx=p.vy=0}
else if(p.act==="feint"){const u=p.at/p.ad,q=p.fk;let v=vm*(p.at<.14?.5:1),a=p.fa;if(q==="step"){v=vm*(u<.72?.42:.95)}else if(q==="drag"){v=u<.38?0:vm*.8}else if(q==="roul"){v=vm*.72}else if(q==="knock"){v=vm*1.12}if(u>.9)p.bst=.55;p.vx+=(Math.cos(a)*v-p.vx)*Math.min(1,dt*14);p.vy+=(Math.sin(a)*v-p.vy)*Math.min(1,dt*10)}
else{const l=hy(wx,wy)||1;let dx=wx/l*ws,dy=wy/l*ws;const v=hy(p.vx,p.vy);if(p.act==="tackle"||p.act==="head"){dx*=.55;dy*=.55}const ex=dx-p.vx,ey=dy-p.vy,e=hy(ex,ey),tr=v>.5&&ws>.5?1-Math.cos(Math.atan2(dy,dx)-Math.atan2(p.vy,p.vx)):0,ac=(ws<v-.3?21:(v<4?17:11.5)+4*p.dri)*(1+tr*.45)*(me?1.3:1.05)*(car&&v>7?.85:1)*dt;if(me&&ws>.5&&v>.8&&p.act!=="tackle"){const va=Math.atan2(p.vy,p.vx),df=wrap(Math.atan2(dy,dx)-va),mx=(v<4.5?17:v<7?11:7.5)*(car?.75+.4*p.dri:1)*dt,t=cl(df,-mx,mx),ls=1-Math.min(.5,Math.abs(t)*(car?.34:.26)),na=va+t;let nv=v*ls;const dv=ws-nv;nv+=cl(dv,-24*dt,(v<4?19:13)*dt)*(Math.abs(df)>2.2?.2:1);p.vx=Math.cos(na)*nv;p.vy=Math.sin(na)*nv}else{const k=e>ac?ac/e:1;p.vx+=ex*k;p.vy+=ey*k}}
p.x+=p.vx*dt;p.y+=p.vy*dt;if(p.gk&&own===p&&b.held&&this.phase==="play"){const s=-T.dir;p.x=s*cl(p.x*s,L-15.9,L-.6);p.y=cl(p.y,-19.5,19.5)}p.x=cl(p.x,-L-2.5,L+2.5);p.y=cl(p.y,-W-2,W+2);const v=hy(p.vx,p.vy);
if(p.act!=="slide"&&p.act!=="dive"&&!(this.phase==="set"&&p===this.set.tk)&&p.act!=="fall"&&p.act!=="cele"&&p.act!=="bike"&&p.act!=="dhead"&&p.act!=="prot"){const ba=Math.atan2(b.y-p.y,b.x-p.x),df=own&&own.t!==p.t||!own;let a=v>.7?Math.atan2(p.vy,p.vx):car?p.f:ba;if(!car&&v>.7&&v<4.2&&df&&Math.abs(wrap(a-ba))<2.5&&hy(b.x-p.x,b.y-p.y)<14)a=ba;if(p.act==="shot"||p.act==="gthrow")a=p.f;if(p.act==="feint"&&p.fk==="drag")a=p.at<p.ad*.3?p.f0:p.fa;if(car&&p.shield>.25&&!p.act)a=p.shA;const m=(car?me?19:12:me?17:13)*dt;p.f=wrap(p.f+cl(wrap(a-p.f),-m,m))}
const h=v/vm;p.st=cl(p.st+(h>.85?-.03-.03*(1-p.sta):h<.6?.028:.008)*dt*(150/this.half),0,1)}
const A=this.all;for(let i=0;i<22;i++)for(let j=i+1;j<22;j++){const p=A[i],q=A[j];if(p.off||q.off)continue;const dx=q.x-p.x,dy=q.y-p.y,D=dx*dx+dy*dy;if(D<.42&&D>1e-6){const l=Math.sqrt(D),k=(.65-l)*.5/l;if(p.t!==q.t&&!own&&this.phase==="play"&&this.t>(p.bc||0)&&this.t>(q.bc||0)&&hy(b.x-p.x,b.y-p.y)<3.5&&!p.act&&!q.act){const rv=hy(p.vx-q.vx,p.vy-q.vy);if(rv>4.5){p.bc=q.bc=this.t+1.5;const w=p.str+this.rnd()*.4<q.str+this.rnd()*.4?p:q;w.stm=.5;w.stun=.18;if(rv>8.5&&this.rnd()<.3){w.act="fall";w.at=0;w.ad=1.3}this.emit("bump",{p,c:q})}}const a=p.act==="slide"||p.act==="dive"||q.act==="fall"?0:k,c=q.act==="slide"||q.act==="dive"||p.act==="fall"?0:k;if(!(p.stay&&this.phase==="set")){p.x-=dx*a;p.y-=dy*a}if(!(q.stay&&this.phase==="set")){q.x+=dx*c;q.y+=dy*c}}}}
pb(dt){const b=this.b,p=b.own;if(p){if(this.phase==="set"){b.vx=b.vy=b.vh=0;const s=this.set;if(s.type!=="throw"){b.x=s.x;b.y=s.y;b.h=0}return}if(b.held){b.h=1.05;const pk=p.act==="long"&&p.k?cl(p.at/p.k.w):0;if(pk){b.h=1.05-.7*pk;b.x=p.x+Math.cos(p.f)*(.32+.3*pk);b.y=p.y+Math.sin(p.f)*(.32+.3*pk);return}if(p.act==="gthrow"){b.h=1.05+.85*cl(p.at/.26);b.x=p.x-Math.cos(p.f)*.15-Math.sin(p.f)*-.35;b.y=p.y-Math.sin(p.f)*.15+Math.cos(p.f)*-.35;return}b.x=p.x+Math.cos(p.f)*.32;b.y=p.y+Math.sin(p.f)*.32;if(p.act==="dive"&&p.dv){b.h=Math.max(.2,p.dv.h-p.at*1.5);b.y=p.y+p.dv.ox}return}
const v=hy(p.vx,p.vy);p.tk=(p.tk||0)+dt*(1.5+v*.16);const ph=Math.abs(Math.sin(p.tk*PI)),r=.42+ph*(.1+v*.085),k0=p.act&&p.k?.45:r,fe=p.act==="feint"?p.at/p.ad:0,fq=fe?p.fk:"",sd=!fe?0:fq==="cut"?Math.sin(fe*PI)*.4*-p.fx:fq==="roul"?Math.sin(fe*PI*2)*.38*p.fx:fq==="step"?Math.sin(fe*PI*4)*.05:0;let kx=k0;if(!p.k&&(p.cue==="chest"||p.cue==="thigh"))kx=.36;if(fq==="knock")kx=.45+2.3*Math.sin(Math.min(1,fe*1.15)*PI*.85);else if(fq==="drag")kx=fe<.38?.5-.35*Math.sin(fe/.38*PI/2):.35;else if(fq==="roul")kx=.4-.18*Math.sin(fe*PI);else if(fq==="step")kx=.5;const x=p.x+Math.cos(p.f)*kx-Math.sin(p.f)*(sd+.06),y=p.y+Math.sin(p.f)*kx+Math.cos(p.f)*(sd+.06),k=Math.min(1,dt*20);const ox=b.x,oy=b.y;b.x+=(x-b.x)*k+p.vx*dt*(1-k);b.y+=(y-b.y)*k+p.vy*dt*(1-k);b.vx=(b.x-ox)/dt;b.vy=(b.y-oy)/dt;b.h=p.k&&p.k.vh?Math.max(.3,p.k.vh*(1-p.at)):!p.k&&(p.cue==="chest"||p.cue==="thigh")&&p.cu<.42?p.ch*(1-(p.cu/.42)**2):0;
if(Math.abs(b.y)>W+.12||Math.abs(b.x)>L+.12){b.own=null;b.last=p}return}
b.px=b.x;b.py=b.y;b.ph=b.h;ballStep(b,dt);
if(b.net){const s=b.net;if(b.x*s>L+1.75){b.x=s*(L+1.75);b.vx*=-.12;b.vy*=.4}if(Math.abs(b.y)>GW-.1){b.y=Math.sign(b.y)*(GW-.1);b.vy*=-.2}if(b.h>GH-.12&&b.vh>0)b.vh=0;b.vx*=1-3*dt;b.vy*=1-3*dt;if(b.x*s<L+.15){b.x=s*(L+.15);b.vx=Math.abs(b.vx)*s*.3}}}
bounds(){const b=this.b,s=Math.sign(b.x);if(Math.abs(b.x)>=L&&b.px!==undefined){const t=Math.abs(b.px)<L?(L-Math.abs(b.px))/Math.max(1e-6,Math.abs(b.x)-Math.abs(b.px)):0,y=lerp(b.py,b.y,t),h=lerp(b.ph||0,b.h,t),ay=Math.abs(y);
if((Math.abs(ay-GW-.05)<.15&&h<GH+.12||Math.abs(h-GH-.05)<.15&&ay<GW+.12)&&Math.abs(b.px)<L){b.x=s*(L-.12);b.vx*=-.55;b.y=y;b.h=h;if(Math.abs(ay-GW-.05)<.15)b.vy+=Math.sign(y)*(ay>GW+.05?1:-1)*3;else b.vh=-Math.abs(b.vh)*.4;if(b.shot)b.shot.on=false;b.kt=this.t;this.emit("post",{});b.last&&this.predict();return}
if(ay<GW&&h<GH){const T=this.T[0].dir===s?this.T[0]:this.T[1];b.net=s;this.goal(T);return}
if(Math.abs(b.x)<L+.12)return;const at=this.T[0].dir===s?0:1,l=b.last;b.own=null;if(l&&l.t!==at){this.T[at].s.corn++;this.die("corner",at,b.x,b.y,.9,"corner",{t:at,shot:b.shot})}else this.die("goalkick",1-at,b.x,b.y,.9,"out",{shot:b.shot,D:ay,t:at});return}
if(Math.abs(b.y)>W+.12){const l=b.last;b.own=null;this.die("throw",l?1-l.t:0,b.x,b.y,.55,"throw",{t:l?1-l.t:0})}}
goal(T){const b=this.b,l=b.last,sh=b.shot;let p=l&&l.t===T.t?l:sh&&sh.p.t===T.t?sh.p:null,og=false;if(!p){og=true;p=l}T.score++;if(sh&&!sh.on&&!og)T.s.on++;let as=!og&&this.asst&&this.asst.t===T.t&&this.asst!==p?this.asst:null;if(!og)p.goals++;if(as)as.ast++;const g={t:T.t,p,as,og,min:Math.max(1,Math.ceil(this.min))};this.goals.push(g);
const cx=T.dir*(L-7),cy=(b.y>0?1:-1)*(W-9);let k=0;for(const q of this.all){q.cele=null;q.act=null;q.k=null;if(q.off)continue;if(og?q.t===T.t&&q.i===9:q===p)q.cele={x:cx,y:cy,m:1};else if(q.t===T.t&&!q.gk&&hy(q.x-cx,q.y-cy)<48&&k<5){const a=k++*1.15+2;q.cele={x:cx+Math.cos(a)*1.9,y:cy+Math.sin(a)*1.9,m:1}}}
this.die("kickoff",1-T.t,0,0,3.2,"goal",g)}
endCele(){for(const q of this.all)q.cele=null;this.b.net=0}
}
const _s=Sim.prototype.setPiece;Sim.prototype.setPiece=function(...a){this.endCele();return _s.apply(this,a)};
