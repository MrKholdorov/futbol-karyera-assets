/* Har futbolchining o'z uslubi, charchoq ko'rinishi va mayda jonli harakatlar. Barchasi asl, kod bilan yozilgan. */
import*as T from"three";import{arm}from"./moves.js";
const PI=Math.PI,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ss=x=>{x=cl(x);return x*x*(3-2*x)},lerp=(a,b,t)=>a+(b-a)*t,wr=a=>Math.atan2(Math.sin(a),Math.cos(a)),ea=new T.Euler,q1=new T.Quaternion,q2=new T.Quaternion;
const e=(x,y=0,z=0)=>q1.setFromEuler(ea.set(x,y,z)),set=(o,k,w,x,y=0,z=0)=>{w>.001&&o.q[k].slerp(e(x,y,z),cl(w))},add=(o,k,x,y=0,z=0)=>o.q[k].premultiply(e(x,y,z)),bend=(o,k,x)=>o.q[k].multiply(e(x));
/* yugurish uslubi: q.tr=[egilish, qo'l siltash, qo'l kengligi, tirsak, yelka, tizza]; q.ft charchoq 0..1 */
export function gait(o,s,q,dt,free){const z=Math.min(1,dt*5),t=q.tr,f=s.tf=(s.tf||0)+((q.ft||0)-(s.tf||0))*Math.min(1,dt*.8);
s.gw_=(s.gw_||0)+((free&&t?1:0)-(s.gw_||0))*z;const W=s.gw_;if(W<.02)return;const v=q.v,r=cl((v-1)/3)*W;
if(t&&r>.02){const amp=1+(t[1]-f*.22)*r;for(const g of[-1,1]){const a=g<0?3:5;if(Math.abs(amp-1)>.01){/* siltash kengligi */q2.copy(o.q[a]);o.q[a].copy(e(.12,0,g*.14)).slerp(q2,amp)}add(o,a,0,0,g*(t[2]+f*.05)*r);bend(o,a+1,-t[3]*r+f*.22*r)}
add(o,1,(t[0]+f*.1)*r,0,0);add(o,2,(-t[0]*.7+f*.07)*r);if(t[4]){const y=(Math.asin(cl(2*(o.q[5].x*o.q[5].w),-1,1)))*t[4]*r;add(o,1,0,-y,0);add(o,2,0,y*.8,0)}if(v>3&&t[5])for(const h of[7,9]){/* oldinga ko'tarilgan son balandroq */const x=-2*o.q[h].x*o.q[h].w;if(x>.25)add(o,h,-(x-.25)*t[5]*r)}}
/* nafas: charchagan sari chuqurroq va tezroq */s.br=(s.br||0)+dt*(1.7+3.4*f);const b=Math.sin(s.br),A=(.006+.034*f)*W*(1-cl((v-3)/4)*.6);add(o,1,b*A+f*.05*W*(1-cl(v/3)));add(o,3,0,0,-b*A*1.1);add(o,5,0,0,b*A*1.1)}
/* ---- mayda harakatlar ---- */
const D={look:1.5,wipe:1.5,sock:2.3,shake:1.3,point:1.5,roll:1.9,hop:1.5,gclap:1.2,shorts:1.4,arms:1.8};
const FAR=["look","wipe","look","sock","shake","roll","shorts","arms","point"],NEAR=["look","point","look"],GKS=["gclap","hop","look","arms","gclap","point"];
const rnd=(s,i)=>{s.rs=(s.rs??(i*7919+13)*48271)%2147483647;s.rs=s.rs*48271%2147483647;return s.rs/2147483647};
const env=(t,d,a=.24,b=.3)=>ss(t/a)*ss((d-t)/b);
export function pose2(o,n,t,w,i,s,ball,R){const g=i%2?1:-1;
if(n==="adv"){/* ustunlik: ikki qo'l oldinga */const u=Math.sin(t*5)*.04;for(const m of[-1,1])arm(o,m,m*.2,o.p.y+.36+u,.62,w)}
else if(n==="ear"){/* quloqchinini bosib, VAR xonasini tinglaydi */arm(o,1,.17,o.p.y+.62,.05,w);add(o,2,.06*w,-.12*w,-.1*w)}
else if(n==="tv"){/* ekran shaklini chizadi */const u=(t*1.15)%2,k=cl(u<1?u*2:4-u*2,0,2),x=.07+.27*Math.min(1,k),y=k>1?(k-1)*.3:0;for(const m of[-1,1])arm(o,m,m*x,o.p.y+.62-y,.42,w)}
else if(n==="fup"){arm(o,1,.13,o.p.y+1.2,.04,w);add(o,2,-.05*w)}
else if(n==="fhigh"||n==="fmid"||n==="flow"){arm(o,1,.12,o.p.y+(n==="fhigh"?.78:n==="fmid"?.46:.14),n==="fmid"?.62:.52,w)}
else if(n==="fdir"){const a=wr((s.pa??0)-s.yaw),m=a>=0?1:-1;arm(o,1,Math.sin(a)*.5,o.p.y+.86,Math.cos(a)*.42+.1,w);add(o,1,0,m*.12*w);add(o,2,0,m*.3*w)}
else if(n==="fdown"){const a=wr((s.pa??0)-s.yaw);arm(o,1,Math.sin(a)*.42,o.p.y+.02,Math.cos(a)*.3+.18,w);add(o,2,.12*w,cl(a,-1,1)*.3*w)}
else if(n==="whis"){/* sudya hushtakni og'ziga olib puflaydi */arm(o,1,-.02,o.p.y+.4,.3,w);add(o,1,-.05*w);add(o,2,-.06*w)}
else if(n==="wipe"){const u=Math.sin(t*7)*.05;arm(o,g,g*.03+u,o.p.y+.62,.19,w);add(o,2,.16*w,-g*.1*w);add(o,1,.05*w)}
else if(n==="sock"){/* paypog'ini ko'taradi */const u=Math.max(0,Math.sin(t*5))*.06;add(o,0,.42*w);set(o,1,w,.95);set(o,2,w,-.35);for(const h of[7,9])add(o,h,-(.42+.42)*w);for(const h of[8,10])bend(o,h,.62*w);for(const h of[11,12])add(o,h,-.2*w);o.p.y-=.05*w;o.p.z-=.12*w;for(const m of[-1,1])arm(o,m,g*.1+m*.07,.36+u,.13,w)}
else if(n==="shake"){const u=Math.sin(t*22)*.14;for(const m of[-1,1]){const a=m<0?3:5;set(o,a,w,.05,0,m*(.2+u*.4));set(o,a+1,w,-.2+u)}}
else if(n==="point"||n==="wave"){/* to'p yoki sherik tomonni ko'rsatadi */let a=.3*g;if(s.pa!=null)a=wr(s.pa-s.yaw);else if(ball&&R){a=wr(Math.atan2(ball.position.x-R.position.x,ball.position.z-R.position.z)-s.yaw)}const m=a>=0?1:-1,c=cl(a,-1.5,1.5),wv=n==="wave";if(wv){const u=Math.sin(t*6)*.28;arm(o,m,m*.42,o.p.y+1+u*.5,.34+u,w)}else arm(o,m,Math.sin(c)*.75,o.p.y+.36,Math.cos(c)*.75,w);add(o,1,0,c*.18*w);add(o,2,0,c*.3*w)}
else if(n==="roll"){const u=t/D.roll*PI*2;add(o,2,Math.sin(u)*.3*w,0,Math.cos(u)*.26*w)}
else if(n==="hop"){const u=Math.sin(t*13);o.p.y-=(.035-.03*u)*w;for(const h of[7,9])add(o,h,-(.13-.1*u)*w);for(const h of[8,10])bend(o,h,(.26-.2*u)*w);for(const h of[11,12])add(o,h,(-.13+.24*Math.max(0,u))*w);for(const m of[-1,1]){const a=m<0?3:5;set(o,a,w*.8,-.35,0,m*.35);set(o,a+1,w*.8,-1.2+u*.12)}}
else if(n==="gclap"){const u=Math.abs(Math.sin(t*9))*.13;for(const m of[-1,1])arm(o,m,m*(.03+u),o.p.y+.2,.34,w)}
else if(n==="shorts"){for(const m of[-1,1])arm(o,m,m*.2,o.p.y+.02+Math.max(0,Math.sin(t*8))*.05,.05,w);add(o,2,.22*w);add(o,1,.06*w)}
else if(n==="arms"){/* yelkani cho'zadi */arm(o,g,-g*.3,o.p.y+.28,.26,w);arm(o,-g,g*.02,o.p.y+.2,.32,w);add(o,1,0,-g*.22*w);add(o,2,0,-g*.15*w)}
else if(n==="shin"){/* zarb yegan oyog'ini ushlaydi */const u=Math.sin(t*6)*.05;add(o,0,.3*w);set(o,1,w,.8);set(o,2,w,-.1);add(o,7,-.72*w);add(o,9,-.72*w);bend(o,8,.68*w);bend(o,10,.68*w);add(o,11,-.24*w);add(o,12,-.24*w);o.p.y-=.05*w;o.p.z-=.08*w;arm(o,g,g*.12,.44+u,.17,w);arm(o,-g,-g*.15,.62,.16,w*.9)}
else if(n==="thumb"){arm(o,g,g*.34,o.p.y+.42,.42,w)}
else if(n==="look"){const u=Math.sin(t/D.look*PI*2)*g;add(o,1,0,u*.16*w);add(o,2,0,u*.7*w)}}
/* tinch turganda o'zi tanlaydi; yugurayotganda yelkasi osha qarab oladi */
export function rest(o,s,q,i,k,dt,ball,R){const gk=i%11===0&&i<22,bd=ball?Math.hypot(ball.position.x-R.position.x,ball.position.z-R.position.z):99,fr=!k&&!q.cue&&!q.hold&&!q.att&&!q.gs&&!q.ask&&q.tk==null&&!(q.stm>0)&&!q.jk&&i<22;
const ok=fr&&q.v<.7&&bd>(gk?17:9);let r=s.rg;s.rn=(s.rn??1+rnd(s,i)*5)-(ok?dt:0);
if(!r&&ok&&s.rn<=0){const L=gk?GKS:bd<22?NEAR:FAR;r=s.rg={n:L[rnd(s,i)*L.length|0],t:0,w:0};s.rn=2.5+rnd(s,i)*6.5}
if(r){r.t+=dt;const go=ok&&r.t<D[r.n];r.w+=((go?1:0)-r.w)*Math.min(1,dt*(ok?8:14));if(r.w>.01)pose2(o,r.n,r.t,ss(r.w),i,s,ball,R);else if(!go)s.rg=null}
/* yugurishda atrofga qarash */
const sc=fr&&q.v>1&&q.v<6.6&&bd>5&&bd<48&&!(q.sh>.1)&&!(Math.abs(q.du)>.1);s.sn_=(s.sn_??rnd(s,i)*4)-(sc?dt:0);if(s.sn_<=0){s.sn_=(2.2+rnd(s,i)*4.2)*(q.tr&&q.tr[7]||1);s.sc_={t:0,d:.5+rnd(s,i)*.3,g:rnd(s,i)<.5?-1:1}}
const c=s.sc_;if(c){c.t+=dt;const u=env(c.t,c.d,.16,.18)*(sc?1:0);s.su=(s.su||0)+(u*c.g-(s.su||0))*Math.min(1,dt*18);if(c.t>c.d+.25)s.sc_=null}else s.su=(s.su||0)*(1-Math.min(1,dt*12));
if(Math.abs(s.su)>.01){const h=s.hy||0,y=cl(h+s.su*1.05,-1.25,1.25)-h;add(o,2,0,y*.85,0);add(o,1,0,y*.18,0)}}
