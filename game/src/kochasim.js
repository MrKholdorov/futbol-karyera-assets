/* Ko'cha futboli 5x5: sim.js dvigateli ustida. Atrofi devor: aut, burchak va ofsayd yo'q.
   Jamoada 11 o'rin saqlanadi (indekslar o'zgarmasin), lekin faqat 5 tasi maydonda: 0 darvozabon, 3 himoya, 8 va 10 qanot, 9 hujum. */
import{pitch,ballStep,rollV}from"./sim.js";import{Zarba}from"./zarba.js";import{ochil,qayt}from"./aql.js";
export const SLOT=[0,3,8,10,9],LK=21,WK=12.5,GK_=1.75,HK=2.15,FENCE=4.2;
const KP={L:LK,W:WK,GW:GK_,GH:HK,BX:6,BY:5,B1:5,B2:5,B3:5.6,B4:4.6,B5:5.8,B6:5,VK:.88,GS:.48,HS:.84,RS:.8,CT:8,DG:9,HC:6,ND:1.05,LP:6,KX:[0,0,0],KD:[9,6.5,8],RT:.15,VS:.84};
export const field=on=>pitch(on?KP:null);
const cl=(v,a=0,b=1)=>v<a?a:v>b?b:v,hy=Math.hypot,PI=Math.PI,wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),lerp=(a,b,t)=>a+(b-a)*t;
/* hujumda va himoyada o'rinlar: [oldinga, yonga (-1..1)] */
const AT={3:[-7.5,0],8:[1.5,-.72],10:[1.5,.72],9:[7.5,0]},DF={3:[-8.5,0],8:[-3.5,-.42],10:[-3.5,.42],9:[2,0]};
/* odam kam qolganda o'rinlar: orqadan oldinga */
const AN={3:[[-6.5,0],[2.5,-.6],[2.5,.6]],2:[[-5,.2],[4.5,-.25]],1:[[-1,0]]},DN={3:[[-8.5,0],[-4,-.42],[-4,.42]],2:[[-8.5,0],[-3.5,0]],1:[[-7,0]]};
export const FIRE=11;
export class Kocha extends Zarba{
constructor(o){super({...o,cage:true});this.nq=true;this.hf=2;this.goalTo=o.goalTo||5;/* qoidabuzarliklar hisobi va jarima, chetga chiqqanlar {i, qaytish vaqti}, "gol yeding, chiqding" */this.nf=[0,0];this.fm=this.half>240?4:3;this.sb=[[],[]];this.sbT=Math.min(120,this.half*.4);this.ko=!!o.ko;this.kx=[[],[]];if(this.ko)this.goalTo=4;/* liga o'yini durang tugashi mumkin */this.dr=!!o.draw;/* zaxira: chiqqan o'yinchi dam olib, qaytib kira oladi. bk - zaxiradagilar, sq - navbat {i,k} */if(o.bk&&!this.ko){this.bk=o.bk.map(L=>L.map(src=>({src,fat:0,yel:0,goals:0,ast:0})));this.sq=[[],[]];this.sqt=[0,0];this.T.forEach((T,t)=>T.p.forEach((p,i)=>{p.src=o.teams[t][i]}))}this.fl=[0,0];this.fr_=[0,0];this.gold=false;this.combo=[0,0];this.st=[0,1].map(()=>({trick:0,panna:0,wall:0,fire:0,x2:0}))}
get min(){return Math.max(1,this.ht/60)}
late(T){const g=T.score-this.T[1-T.t].score,l=this.half-this.ht;return l>35?0:g<0?1:g>0?-1:0}
oline(){return LK}
burn(t){return(this.fr_?this.fr_[t]:0)>this.t}
/* olovda zarba og'irroq: darvozabon yetib bo'lmaydi */
kd(k){if(this.drill)return this.b.shot&&this.b.shot.set?.86:.5;return(this.burn(1-k.t)?.86:1)*(this.gold?.92:1)*(this.human<0?1:this.hu(k.t)?1.04:lerp(.94,1.5,this.diff))}
/* devor: to'p qaytadi. Darvoza ichiga ketayotgan to'pga tegmaydi */
bs(b,dt){ballStep(b,dt);const X=LK-.11,Y=WK-.11;let hit=0;if(Math.abs(b.y)>Y){const s=Math.sign(b.y);if(b.vy*s>0){hit=Math.abs(b.vy);b.vy*=-.74;b.vx*=.93;b.spin=0}b.y=s*Y}
const ax=Math.abs(b.x);if(ax>X&&!b.net){const s=Math.sign(b.x),ay=Math.abs(b.y);if(b.vx*s>0||ax>LK+.3){if(ay<GK_-.02&&b.h<HK-.02);else if(ay<GK_+.13&&b.h<HK+.13){hit=99;b.x=s*(X-.02);b.vx*=-.58;if(ay>GK_-.02)b.vy+=Math.sign(b.y)*(ay>GK_+.05?1:-1)*2.4;else b.vh=-Math.abs(b.vh)*.35-.6}else{hit=Math.max(hit,Math.abs(b.vx));b.vx*=-.7;b.vy*=.93;b.spin=0;b.x=s*X}}}
if(b.h>FENCE){b.h=FENCE;if(b.vh>0)b.vh*=-.4}
if(hit&&b===this.b)this.wall(hit)}
wall(v){const b=this.b;b.lift=0;b.kn=0;b.bn=(b.bn||0)+1;if(b.shot&&b.shot.p)b.shot.on=false;if(v===99){this.rbt=this.t;this.emit("post",{})}else if(v>2)this.emit("wall",{v,x:b.x,y:b.y,h:b.h});b.wn=(b.wn||0)+1;b.wt=this.t;this.tick%5&&(this._rp=1)}
/* ---------- joylashuv ---------- */
off_(){for(const p of this.all)if(!SLOT.includes(p.i)||this.kx&&(this.kx[p.t].includes(p.i)||this.sb[p.t].some(q=>q.i===p.i))){p.off=true;p.x=0;p.y=60}else if(p.off&&this.kx){p.off=false;p.x=0;p.y=-WK+.8}this.fixC()}
/* boshqarilayotgan o'yinchi maydondan chiqqan bo'lsa, boshqasiga o'tadi. Bo'sh o'yinchi qolmasa darvozabonda kutadi */
fixC(){for(const T of this.T){const L=T.p.filter(p=>!p.off&&!p.gk),co=this.co&&!T.t;if(T.p[T.ctl].off){const q=L.find(p=>!co||p.i!==T.c2);if(q)T.ctl=q.i;else if(co)T.ctl=0}if(co&&T.p[T.c2].off){const q=L.find(p=>p.i!==T.ctl);T.c2=q?q.i:0}}}
/* to'xtagan to'p: kim tepadi yoki kim yaqin turadi. Ikki do'st navbat bilan */
put(T,p){if(!this.co||T.t){T.ctl=p.i;return}if(this.hm(p))return;const g=u=>{const q=this.cp(u);return q.gk||q.off},u=g(2)&&!g(0)?2:g(0)&&!g(2)?0:(this.alt=2-this.alt);if(u===2)T.c2=p.i;else T.ctl=p.i}
hk(){return null}
/* maydondagi o'yinchilar, orqadan oldinga */
men(T){return[3,8,10,9].map(i=>T.p[i]).filter(p=>!p.off)}
/* jarima vaqti tugadi yoki jamoasi gol o'tkazdi: o'yinchi chetdan qaytadi */
ret(t,i){const p=this.T[t].p[i];this.sb[t]=this.sb[t].filter(q=>q.i!==i);if(this.kx[t].includes(i))return;Object.assign(p,{off:false,x:0,y:-WK+.8,vx:0,vy:0,act:null,k:null,stun:0,cool:.3,run:0,stay:0,f:PI/2});super.emit("ret",{p})}
/* ---------- almashtirish ---------- */
/* i-o'rindagi o'yinchi charchagan bo'lsa, uning o'rniga tushadigan zaxira */
fresh(t,f=.2){let m=-1,v=-1;(this.bk?this.bk[t]:[]).forEach((q,k)=>{if(q.fat<=f&&!this.sq[t].some(z=>z.k===k)){const w=(q.src.ovr||60)-q.fat*40;if(w>v){v=w;m=k}}});return m}
tired(t,f=.34){let m=null;if(this.bk)for(const p of this.men(this.T[t]))if(!p.me&&p.fat>f&&!this.sq[t].some(z=>z.i===p.i)&&(!m||p.fat>m.fat))m=p;return m}
ask5(t,i,k){if(!this.bk||!this.bk[t][k]||this.sq[t].length>2)return false;const p=this.T[t].p[i];if(p.me||p.off||p.gk||this.sq[t].some(z=>z.i===i||z.k===k))return false;this.sq[t].push({i,k,t:this.t});return true}
swap5(t,z){const p=this.T[t].p[z.i],q=this.bk[t][z.k],o={src:p.src,fat:p.fat,yel:p.yel,goals:p.goals,ast:p.ast},n=this.mk_(t,z.i,q.src);this.sq[t]=this.sq[t].filter(v=>v!==z);for(const k of["n","num","str","pace","sho","pas","dri","def","sta","tr"])p[k]=n[k];p.look=q.src.look;Object.assign(p,{src:q.src,fat:q.fat,st:1-.45*q.fat,yel:q.yel,goals:q.goals,ast:q.ast,act:null,k:null,stun:0,run:0});this.bk[t][z.k]=o;this.sqt[t]=this.t;super.emit("alm",{p,was:o.src})}
/* chiqayotgan o'yinchi yon chiziqqa yuguradi, o'sha yerda sherigi kiradi */
moveAll(dt,dead){if(this.bk&&this.phase==="play")for(const t of[0,1])for(const z of this.sq[t]){const p=this.T[t].p[z.i],b=this.b;if(p.off){this.sq[t]=this.sq[t].filter(v=>v!==z);break}if(b.own===p||b.tgt===p||p.act)continue;if(this.T[t].ctl===z.i){const q=this.men(this.T[t]).filter(q=>q!==p&&!this.sq[t].some(v=>v.i===q.i)).sort((a,c)=>hy(a.x-b.x,a.y-b.y)-hy(c.x-b.x,c.y-b.y))[0];if(!q)continue;this.T[t].ctl=q.i}p.tx=p.x*.8;p.ty=-WK+.5;p.sp=1;p.run=0;if(p.y<-WK+1.1){this.swap5(t,z);break}}return super.moveAll(dt,dead)}
setPiece(type,team,x,y){if(this.bk)for(const t of[0,1])for(const z of this.sq[t].slice())this.T[t].p[z.i].off?this.sq[t]=[]:this.swap5(t,z);this.off_();const T=this.T[team],O=this.T[1-team],b=this.b,d=T.dir;this.endCele();b.own=null;b.vx=b.vy=b.vh=b.h=b.spin=b.lift=0;b.shot=b.tgt=null;b.held=false;b.net=0;this.offs=this.ofl=this.vr=null;this.asst=null;this.qk=null;for(const u of this.U)u.buf=null;
let ten=0;if(type==="kick"&&x*d>LK-6&&Math.abs(y)<5)type="pen";else if(type==="kick"&&this.tenN===team){type="pen";ten=1}this.tenN=-1;if(type==="pen"){x=d*(LK-(ten?10:7));y=0}else if(type==="kickoff")x=y=0;else{type="kick";x=cl(x,-LK+1.6,LK-3);y=cl(y,-WK+1.4,WK-1.4)}b.x=x;b.y=y;
for(const q of this.all){q.act=null;q.k=null;q.stun=q.cool=0;q.vx=q.vy=0;q.run=0;q.mk=q.jb=q.wk=q.dc=null;q.stay=0;q.dT=0;q.wl=q.wj=0;q.lag=0}
this.shape(T,true,true);this.shape(O,true,false);const av=T.p.filter(p=>!p.off&&!p.gk);let tk=type==="kickoff"&&!T.p[9].off?T.p[9]:type==="kickoff"?av[av.length-1]:this.hk(T,av,type,x,y)||(type==="pen"?av.reduce((a,p)=>p.sho+(p.me?.1:0)>a.sho+(a.me?.1:0)?p:a):av.reduce((a,p)=>hy(p.hx-x,p.hy-y)<hy(a.hx-x,a.hy-y)?p:a));
for(const S of this.T)for(const p of S.p){if(p.off)continue;let px=p.hx,py=p.hy;if(type==="kickoff"&&!p.gk){const q=(S===T?{3:[-9,0],8:[-2.2,-.52],10:[-2.2,.52],9:[0,0]}:{3:[-10,0],8:[-5.2,-.45],10:[-5.2,.45],9:[-4.2,0]})[p.i];px=S.dir*q[0];py=q[1]*WK*S.dir}
if(p.gk&&(type==="kickoff"||S===T)){px=-S.dir*(LK-1.1);py=0}
if(type==="pen"&&p!==tk){if(p.gk&&S===O){px=d*(LK-.25);py=0}else if(!p.gk){px=d*(LK-(ten?13:10)-(p.i%2)*.8);py=(S===T?1:-1)*(5.6+(p.i%3)*1.7)}}
if(type==="kick"&&S===O&&!p.gk&&!S.wl){const D=hy(px-x,py-y);if(D<3.6){const a=Math.atan2(-y*.5,-d*-LK-x);px=x+Math.cos(a)*3.8;py=y+Math.sin(a)*3.8+(p.i-8)*.8}}
p.x=p.hx=cl(px,-LK+.5,LK-.5);p.y=p.hy=cl(py,-WK+.7,WK-.7);p.f=Math.atan2(y-p.y,x-p.x);p.stay=1}
const face=type==="kickoff"?Math.atan2(-6*d,-2*d):Math.atan2(-y,d*LK-x);tk.f=face;tk.x=x-Math.cos(face)*.55;tk.y=y-Math.sin(face)*.55;b.own=tk;b.last=tk;this.phase="set";this.set={type,team,tk,t:0,wait:type==="kickoff"?.55:.7,x,y,q:false,ten};this.prep(T,O,tk);this.put(T,tk);this.put(O,type==="pen"?O.p[0]:this.near(O,x,y)[0]||this.men(O)[0]||O.p[9]);this.emit("cut",{type,team,p:tk,q:false,ten})}
plan(){return false}
shape(T,force,has){const b=this.b,d=T.dir,own=b.own?b.own.t:b.last?b.last.t:0,at=has!==undefined?has:own===T.t,bx=b.x*d,lt=this.late(T),S=this.sty(T);T.line=LK;const M=this.men(T),n=M.length;
for(const p of T.p){if(p.off)continue;if(p.gk){const D=hy(b.x+d*LK,b.y),o=cl(D*.12,.55,at?3.2:[2.3,1.2,1.8][p.kp||0]+(b.own&&!b.held&&D<13?.55:0)),a=Math.atan2(b.y,b.x+d*LK);p.hx=-d*LK+Math.cos(a)*o*d*(d>0?1:-1)*(1);p.hx=-d*LK+Math.cos(a)*o;p.hy=cl(Math.sin(a)*o,-1.35,1.35);continue}
const few=n<4,[q,r]=few?((at?AN:DN)[n]||AN[1])[Math.max(0,M.indexOf(p))]:(at?AT:DF)[p.i]||AT[3];let x=q+cl(bx*(at?.62:.68)+(at?1.5+lt*2:-1+lt*2.5+(S.ln||0)*.25),-11,at?10:8),y=r*WK+b.y*d*(at?.1:.42);
/* pivot to'p tomonda turmaydi, qanot uzoq ustunga kiradi */if(few){if(at&&n===2&&p===M[1]&&bx>2)y=-Math.sign(b.y*d||1)*2.6;if(at&&n>1&&p===M[0])x=Math.min(x,bx-3);if(!at&&p===M[0])y=b.y*d*.5}else{if(at&&p.i===9&&bx>2)y=-Math.sign(b.y*d||1)*2.2;if(at&&(p.i===8||p.i===10)&&bx>7&&b.y*d*r<0){x=LK-4.2;y=r*4.2}if(at&&p.i===3)x=Math.min(x,bx-4)}
if(!at)x=Math.max(x,-LK+(p.i===3?3.2:4.6));p.hx=cl(x,-LK+1.5,LK-2.4)*d;p.hy=cl(y,-WK+1.3,WK-1.3)*d}}
/* sheriklar ochiladi: pas yo'li ochiq va raqibdan uzoq joyga siljiydi, vaqti-vaqti bilan darvoza tomon yuguradi */
support(T){ochil(this,T,LK,WK)}
defend(T){super.defend(T);qayt(this,T,LK,WK)}
/* qaytgan to'p va bo'sh darvoza */
box(at){if(this.phase!=="play"||this.drill)return;const b=this.b,O=this.T[1-at],d=this.T[at].dir,gx=d*LK,K=O.p[0];if(hy(gx-b.x,b.y)<10&&(hy(K.x-gx,K.y)>3||K.act==="dive")){let m=null,e=8;for(const p of O.p){if(p.off||p.gk||p.act||p.prs===1||this.hm(p))continue;const q=hy(p.x-gx,p.y-b.y*.3);if(q<e){e=q;m=p}}if(m){m.tx=gx-d*.7;m.ty=cl(b.y*.35,-1.1,1.1);m.sp=1}}}
xg(x,y,d){const D=hy(d*LK-x,y),a=Math.abs(Math.atan2(GK_-y,d*LK-x)-Math.atan2(-GK_-y,d*LK-x)),an=Math.min(a,PI*2-a);return cl(an*1.25*Math.exp(-D/13))}
/* darvozabon to'pni qanday oshiradi: tinch bo'lsa yerga qo'yib oyoqda, uzoqqa oyoq bilan, qolganini qo'lda */
gkout(p,m){const O=this.T[1-p.t],D=hy(m.x-p.x,m.y-p.y),pr=this.near(O,p.x,p.y)[1],r=this.lane(p.x,p.y,m.x,m.y,1-p.t),z=this.rnd(),F=p.kp===0?.62:p.kp===2?.35:.48;
/* tez hujum: oldinga chopgan sherik bo'shagan bo'lsa, uzoq voley. U yetib borguncha ozgina kutadi */if(p.kv===undefined||p.kvt!==this.kb){p.kv=this.rnd()<.3+.6*F;p.kvt=this.kb}
if(p.kv){let q=null,bv=-9;for(const n of this.T[p.t].p){if(n.off||n.gk||n===p)continue;/* to'p tushadigan joyga kim birinchi yetadi */const e0=hy(n.x-p.x,n.y-p.y),t=cl(.36+e0*.04,.75,2.7)*.8,nx=n.x+n.vx*t,ny=n.y+n.vy*t,e=hy(nx-p.x,ny-p.y);if(e<11||e>21)continue;const tm=this.rt(n,nx,ny);let to=9;for(const q of O.p)if(!q.off)to=Math.min(to,this.rt(q,nx,ny));if(to-Math.min(tm,t)<.12)continue;const v=Math.min(to-tm,1.2)+e*.04;if(v>bv){bv=v;q=n}}
if(q){p.kv=false;return this.doFoot(p,q,hy(q.x-p.x,q.y-p.y)>21?"drop":"vol")}if(p.hold<2.1&&pr>1.6){p.think=.12;return}p.kv=false}
if(pr>3.6&&D<17&&r<.4&&z<F*1.15)return this.doFoot(p,m,"put");if(D>10.5&&(r>.35||this.rnd()<F))return this.doFoot(p,m,D>21?"drop":"vol");return this.doHand(p,m)}
/* ---------- sun'iy aql ---------- */
brain(p){const T=this.T[p.t],O=this.T[1-p.t],d=T.dir,b=this.b,sk=this.hu(p.t)?.6:lerp(.3,1.25,this.diff),[on,pr]=this.near(O,p.x,p.y,null,true),set=this.phase==="set"?this.set.type:null,mates=T.p.filter(m=>m!==p&&!m.off);if(!mates.length&&p.gk)return;
if(set&&this.set.aim&&this.aimd(this.set)){if(this.set.ru)return;const D=hy(d*LK-p.x,p.y);if(set==="pen"||this.rnd()<cl(1.32-D*.045,.4,.92))return this.aimAI(p);return this.run(p,.24,this.set.a0,()=>{this.set.pas=1;this.brain(p)})}
if(set==="kickoff"&&mates.length>1){const L=mates.filter(q=>!q.gk).sort((a,c)=>this.near(O,c.x,c.y)[1]-this.near(O,a.x,a.y)[1]),m=L[this.rnd()<.6?0:1]||L[0];return this.doPass(p,m)}
const D=hy(d*LK-p.x,p.y),face=Math.cos(wrap(Math.atan2(-p.y,d*LK-p.x)-p.f)),block=this.lane(b.x,b.y,d*LK,p.y*.1,1-p.t,1),xg=this.xg(p.x,p.y,d)*(1-.6*block),nz=Math.max(0,1.05-sk)*.4+(this.vs(p)?.1:0);
if(!p.gk&&(face>-.1||set)){const th=lerp(.27,.17,sk)+(pr>2.2&&D>7?.05:0)+this.rnd()*.07+(set?.05:0);if(xg>th||D<13&&block<.35&&this.rnd()<.05+.06*sk)return this.doShot(p,cl(.36+D*.018+this.gs()*.09,.25,.9),null)}
const pv=b.pv_&&b.pv_.p.t===p.t&&this.t-b.pv_.t<2.2?b.pv_.p:null;let best=null,bv=-9;for(const m of mates){if(m.gk&&(p.x*d>-6||pr>2))continue;const dx=(m.x-p.x)*d,q=hy(m.x-p.x,m.y-p.y);if(q<2.6)continue;const a=Math.abs(wrap(Math.atan2(m.y-p.y,m.x-p.x)-p.f)),op=this.near(O,m.x,m.y)[1],r=this.lane(b.x,b.y,m.x+m.vx*.4,m.y+m.vy*.4,1-p.t),x=this.xg(m.x,m.y,d);
const v=.3*dx/9+Math.min(op,4)*.13+x*2.2-1.7*r-(a>2.2&&!set?.25:0)-(m.gk?.55:0)+(this.wl_&&this.wl_.q===p&&this.wl_.p===m&&this.t-this.wl_.t<2?(r<.4&&dx>-1?.62:.4):0)
/* uchburchak: uchinchi sherik ochiq bo'lsa to'p qaytmasdan davom etadi. Aldab chiqqan yoki so'ragan sherik ko'rinadi */+(pv&&pv!==m&&!m.gk&&op>1.5&&r<.4?.16:0)+(this.t-(m.ckT??-9)<.9&&r<.45?.26:0)+(pr<1.9&&op>1.9&&r<.3?.16:0)+this.gs()*nz;if(v>bv){bv=v;best=["p",m]}
if(!m.gk&&m.run>0&&m.rt!=="short"&&!set&&!b.held){const tx=cl(m.x+d*4.5,-LK+2,LK-2.2),ty=m.y*.8,r2=this.lane(b.x,b.y,tx,ty,1-p.t),race=this.near(O,tx,ty,null,true)[1]-2.4,w=.35*(tx-p.x)*d/9+this.xg(tx,ty,d)*2.4-1.7*r2+cl(race*.22,-.8,.4)+this.gs()*nz;if(w>bv){bv=w;best=["t",m]}}}
const adv=this.near(O,p.x+d*3,p.y*.93,null,true)[1],dv=p.gk||set?-9:.28+Math.min(adv,5)*.12-(pr<1.3?.4:pr<2?.12:0)+(p.dri-.5)*.5+(p.hold<.45?.28:0)-(p.hold>3?.3:0);
if(dv>bv&&!set){if(pr<2.1&&on&&!on.gk&&p.fcool<=0&&this.rnd()<.3+.42*sk){const a=Math.atan2(on.y-p.y,on.x-p.x);if(Math.cos(a-p.f)>.1)this.feint(p,Math.cos(p.f),Math.sin(p.f),(pr<1.5?["roul","croq","elast","drag","cut"]:["step","body","sharp","elast","rain"])[this.rnd()*5|0]);return}
if(pr<2.4&&on&&WK-Math.abs(p.y)<4.5&&this.rnd()<.2*sk)return this.doWall(p,d,Math.sign(p.y));return}
if(!best)return p.gk||set?this.doPass(p,mates[0]):0;const m=best[1];if(b.held)return this.gkout(p,m);if(best[0]==="p")return this.doPass(p,m,{fast:pr<1.8});const a=Math.atan2(m.y*-.3,d*6);return this.doPass(p,m,{thr:{x:Math.cos(a),y:Math.sin(a)}})}
steer(p){const O=this.T[1-p.t],d=this.T[p.t].dir,ga=Math.atan2(-p.y*(p.x*d>6?1:.4),d*(LK-1)-p.x);let bs=-9,ba=ga;for(let k=-4;k<=4;k++){const a=ga+k*.42,x=p.x+Math.cos(a)*3.2,y=p.y+Math.sin(a)*3.2;let s=Math.cos(k*.42)*1.1-Math.abs(wrap(a-p.f))*.14;for(const q of O.p){if(q.off)continue;const dx=q.x-p.x,dy=q.y-p.y,D=hy(dx,dy);if(D>6.5)continue;const c=Math.cos(Math.atan2(dy,dx)-a);if(c>.2)s-=c*c*Math.max(0,(5.6-D)/5.6)*1.5}if(Math.abs(y)>WK-1)s-=1.4;if(x*d>LK-1.2)s-=2;if(s>bs){bs=s;ba=a}}p.tx=p.x+Math.cos(ba)*5;p.ty=p.y+Math.sin(ba)*5;const pr=this.press(p);p.sp=p.shT>0?.3:pr<3.5?1:.85;if(this.hu(1-p.t))p.sp*=lerp(.8,1,this.diff)}
/* ---------- devor orqali o'ziga pas ---------- */
doWall(p,dx,dy){const b=this.b;if(p.act||b.held||this.phase!=="play")return false;const s=Math.abs(dy)>.15?Math.sign(dy):Math.sign(p.y||1),g=Math.abs(dx)>.15?Math.sign(dx):this.T[p.t].dir,Y=WK-.11,h=Math.abs(s*Y-b.y);if(h>11)return false;
/* to'p devordan qaytib, yuguruvchi yo'lini kesib o'tadi */const k=.74,V=5.9+1.6*p.pace,ang=v=>{let t=0,x=b.x,y=b.y;const u={x,y,h:0,vx:g*v[0],vy:s*v[1],vh:0,spin:0};while(t<2.2){ballStep(u,.025);t+=.025;if(u.y*s>Y){u.y=s*Y;u.vy*=-k;u.vx*=.93}if((u.y-p.y)*s<.25&&u.vy*s<0)return{t,x:u.x}}return{t:9,x:u.x}};let B=null,e=9;for(const vy of[7,9,11.5,14])for(const vx of[3,4.5,6,7.5,9]){const q=ang([vx,vy]);if(q.t>2)continue;const need=Math.abs(q.x-p.x)/V,z=Math.abs(q.t-need-.12)+(q.t<.55?.5:0)+Math.abs(Math.abs(q.x-p.x)-5)*.06;if(Math.abs(q.x)>LK-1.5)continue;if(z<e){e=z;B=[vx,vy,q.x]}}if(!B)return false;
p.pa=Math.atan2(s*B[1],g*B[0]);p.sk="outs";p.f0=p.f;return this.kick(p,"pass",.08,z=>{z.vx=g*B[0];z.vy=s*B[1];z.tgt=p;this.dw={p,t:this.t};p.bst=1.1;p.cool=.2})}
/* ---------- foydalanuvchi ---------- */
act(k,pw=0,buffered,mod,tm=this.human){const T=this.tu(tm),p=this.cp(tm),b=this.b;if(!p||this.phase==="dead"||this.over)return;if(this.aimAct(k,pw,mod,tm))return;
/* darvozabon qo'lidan UZUN: kuch masofani beradi. O'rtachaga yon voley, undan uzoqqa tushirib tepish */if(k==="long"&&mod!=="drv"&&b.own===p&&b.held&&p.gk&&!p.act&&this.phase==="play"){const[x,y]=this.stickDir(p),R=11+19*cl(pw),q=this.longPlan(p,x,y,R),m=q&&Math.abs(hy(q.x-p.x,q.y-p.y)-R)<7?q:null,X=cl(p.x+x*R,-LK+2.5,LK-2.5),Y=cl(p.y+y*R,-WK+2,WK-2),D=m?hy(m.x-p.x,m.y-p.y):hy(X-p.x,Y-p.y);p.f=Math.atan2((m?m.y:Y)-p.y,(m?m.x:X)-p.x);return this.doLong(p,X,Y,m,{gk:D>21?"drop":"vol",k:mod==="hi"?1.3:D>21?1.05:.8})}
if(b.own===p&&this.phase==="play"&&!b.held&&!p.act){if(k==="pass"&&mod==="wall"){const[x,y]=this.stickDir(p);if(this.doWall(p,x,y))return;mod=undefined}
if(k==="long"){const[x,y]=this.stickDir(p),R=8+14*pw,m=this.longPlan(p,x,y,R);if(mod==="drv")return super.act("pass",Math.max(.5,pw),buffered,undefined,tm);const X=cl(p.x+x*R,-LK+2.5,LK-2.5),Y=cl(p.y+y*R,-WK+2,WK-2);return this.doLong(p,X,Y,m,{hi:mod==="hi"})}
if(k==="skill"&&mod==="wall"){const[x,y]=this.stickDir(p);return this.doWall(p,x,y)}}
if(this.phase==="set"&&b.own===p&&this.set.type==="kick"&&k==="long")k="shoot";return super.act(k,pw,buffered,mod,tm)}
/* ---------- olov: chiroyli o'yin yig'iladi, to'lganda gol ikki hisoblanadi ---------- */
heat(t,v,k){if(this.drill||this.over||this.phase!=="play"&&k!=="gol")return;if(this.burn(t))return;const c=this.combo[t]=this.t-(this.cT||0)<4&&this.cS===t?Math.min(3,this.combo[t]+1):1;this.cT=this.t;this.cS=t;this.fl[t]+=v*(1+.25*(c-1));if(this.fl[t]>=1){this.fl[t]=0;this.fr_[t]=this.t+FIRE;this.st[t].fire++;super.emit("olov",{t})}}
emit(k,d){super.emit(k,d);if(!this.st||!this.fl)return;const h=(t,v)=>this.heat(t,v*(this.hu(t)?1:.5+.3*this.diff),k);switch(k){case"feint":if(d.nb){this.st[d.p.t].trick++;h(d.p.t,.15+.07*(d.nb-1));if(/croq|elast/.test(d.kind)){const q=this.near(this.opp(d.p),d.p.x,d.p.y)[0];if(q&&q.stun>0&&hy(q.x-d.p.x,q.y-d.p.y)<1.5&&this.rnd()<.6){this.st[d.p.t].panna++;h(d.p.t,.14);super.emit("panna",{p:d.p,c:q})}}}else h(d.p.t,.02);break;case"tackle":h(d.p.t,.07);break;case"shot":if(/volley|bike|dhead|chip/.test(d.sk||""))h(d.p.t,.14);else if(d.on)h(d.p.t,.04);break;case"save":if(d.p)h(d.p.t,.08);break;case"goal":this.fl[1-d.t]=Math.min(.95,this.fl[1-d.t]+.22);break}}
take(p){const w=this.dw,pv=this.b.last,ps=this.b.pass;super.take(p);if(this.b.own===p){this.b.pv_=ps&&pv&&pv.t===p.t&&pv!==p&&!p.gk?{p:pv,t:this.t}:null;if(w&&w.p===p&&this.t-w.t<2.6&&this.t-w.t>.25){this.st[p.t].wall++;this.heat(p.t,.16,"wall");super.emit("dwall",{p})}else if(ps&&pv&&pv.t===p.t&&pv!==p&&!p.gk)this.heat(p.t,.03,"pas")}this.dw=null}
goal(T){const b=this.b,x2=this.burn(T.t)&&!this.ko;super.goal(T);const g=this.goals[this.goals.length-1];if(x2){T.score++;g.x2=true;const q=this.ev.filter(v=>v.k==="goal").pop();if(q)q.x2=true;this.st[T.t].x2++;this.fr_[T.t]=0}const O=this.T[1-T.t];/* kam qolgan jamoa gol o'tkazsa, chetdagi o'yinchisi qaytadi */if(this.sb[O.t][0]&&!this.ko)this.ret(O.t,this.sb[O.t][0].i);let out=0;if(this.ko){const c=(this.hu(O.t)||this.human<0||O.t===0?[10,8,3,9]:[8,10,3,9]).find(i=>!this.kx[O.t].includes(i));if(c!==undefined){this.kx[O.t].push(c);this.sb[O.t]=this.sb[O.t].filter(q=>q.i!==c);out=1;super.emit("chiq",{p:O.p[c],n:4-this.kx[O.t].length})}}const w=this.ko?this.kx[O.t].length>3||this.gold:T.score>=this.goalTo||this.gold;if(w)this.next=["end",0,0,0]}
/* 5x5 qoidasi: jamoa qoidabuzarliklari sanaladi, chegaradan keyin devorsiz 10 metrlik zarba. Qo'pol podkat: qizil, jamoa vaqtincha bir kishi kam o'ynaydi */
foul(p,c,sl,back){this.T[p.t].s.foul++;const n=++this.nf[p.t];let card=0,why=0;if(sl&&!p.gk&&!this.drill&&this.men(this.T[p.t]).length>1){const D=this.T[c.t].dir,X=c.x*D,last=X>-2&&!this.T[p.t].p.some(q=>q!==p&&!q.gk&&!q.off&&q.x*D>X-.3&&Math.abs(q.y-c.y*.6)<6),r=this.rnd();if(last&&r<.55){card=2;why=1}else if(back>.5&&r<.3){card=2;why=2}else if(r<.45){p.yel++;this.T[p.t].s.yel++;card=p.yel>1?2:1}}c.act="fall";c.at=0;c.ad=1.9;c.k=null;if(!sl){p.act="prot";p.at=0;p.ad=1.6;p.k=null}const d=this.T[c.t].dir,pen=c.x*d>LK-6&&Math.abs(c.y)<5,ten=!pen&&n>=this.fm;if(ten)this.tenN=c.t;if(card===2){p.yel=0;this.sb[p.t].push({i:p.i,t:this.ht+this.sbT})}this.die("kick",c.t,c.x,c.y,card===2?2.2:1.5,"foul",{p,c,card,pen,why,ten:ten?1:0,nf:n});this.b.own=null;if(card===2){p.off=true;p.act=null;p.x=0;p.y=60;const T=this.T[p.t];if(this.co)this.fixC();else if(T.ctl===p.i)T.ctl=(this.near(T,c.x,c.y)[0]||T.p[0]).i}}
advt(p,c){const b=this.b;if(b.own!==c||this.t-(this.at_||-99)<12||this.rnd()>.55)return false;this.at_=this.t;this.T[p.t].s.foul++;this.nf[p.t]++;p.stun=.5;p.stm=.45;p.cool=.8;c.stm=.5;c.dz=this.t+1.8;return true}
quick(){return null}
nextPen(){}
/* ---------- chegara: devor ---------- */
edge(p){const b=this.b,X=LK-.13,Y=WK-.13,m=Math.abs(b.y)<GK_;if(Math.abs(b.y)>Y){b.y=Math.sign(b.y)*Y;b.vy*=-.35}if(Math.abs(b.x)>X&&!m){b.x=Math.sign(b.x)*X;b.vx*=-.35}return false}
bounds(){const b=this.b,s=Math.sign(b.x);if(b.own)return;if(Math.abs(b.x)>=LK&&Math.abs(b.y)<GK_+.05&&b.h<HK+.05){const T=this.T[0].dir===s?this.T[0]:this.T[1];b.net=s;this.goal(T)}}
box_(){for(const p of this.all){if(p.off)continue;const m=.36;if(Math.abs(p.y)>WK-m){p.y=Math.sign(p.y)*(WK-m);if(p.vy*p.y>0)p.vy*=-.05}if(Math.abs(p.x)>LK-m){p.x=Math.sign(p.x)*(LK-m);if(p.vx*p.x>0)p.vx*=-.05}}const b=this.b;if(b.own){this.edge(b.own);if(Math.abs(b.x)>=LK&&Math.abs(b.y)<GK_&&!b.held&&this.phase==="play"){const o=b.own;b.own=null;b.last=o;b.px=b.x;b.net=Math.sign(b.x);this.goal(this.T[0].dir===b.net?this.T[0]:this.T[1])}}}
step(dt){if(this.phase==="play")for(const t of[0,1])for(const q of this.sb[t])if(this.ht>=q.t){this.ret(t,q.i);break}/* yolg'iz qolgan o'yinchi to'pni o'zi yurgizib boshlaydi */if(this.phase==="set"&&this.set.type!=="pen"&&!this.drill&&this.set.t>this.set.wait-.06&&!this.set.tk.k&&!this.set.ru&&!this.set.tk.gk&&this.men(this.T[this.set.team]).length<2){this.phase="play";this.set.kt=this.t;this.b.own=this.set.tk}for(const p of this.all)p.vb=(this.burn(p.t)?1.07:1)*(this.bk&&!p.me&&!p.gk?1-.14*p.fat:1);if(this.bk&&this.phase==="play"){for(const L of this.bk)for(const q of L)q.fat=Math.max(0,q.fat-dt/this.half*.9);if(this.tick%60===0)for(const t of[0,1])if(!this.hu(t)&&!this.sq[t].length&&this.t-this.sqt[t]>15&&this.half-this.ht>12){const p=this.tired(t),k=p?this.fresh(t):-1;if(k>=0)this.ask5(t,p.i,k)}}for(const t of[0,1])if(this.fr_[t]&&this.fr_[t]<=this.t){this.fr_[t]=0;super.emit("sovi",{t})}
if(this.phase==="dead"&&!this.hold&&this.next&&this.next[0]==="end"&&this.dead-dt<=0&&!this.fin){this.fin=1;this.dead=.3;super.emit("full",{});return}
super.step(dt);this.box_();if(this._rp&&this.phase==="play"&&!this.b.own){this._rp=0;this.predict()}
if(this.phase==="play"&&!this.drill&&this.ht>=this.half&&!this.gold){if(this.T[0].score===this.T[1].score&&!this.dr){this.gold=true;super.emit("oltin",{})}else if(!this.b.shot&&(this.ht>this.half+4||Math.abs(this.b.x)<LK-7)){this.fin=1;this.die("end",0,0,0,.9,"full",{})}}}
}
