/* Turgan futbolchi haykal emas: og'irligi bir oyoqdan ikkinchisiga o'tadi, nafas oladi, xavf yaqin bo'lsa oyoq uchida prujinadek turadi.
   Oyoq kaftlari feet.js da yerga qotadi, shuning uchun faqat tos va gavda siljiydi. */
import*as T from"three";
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),PI=Math.PI,ea=new T.Euler,q1=new T.Quaternion,e=(x,y=0,z=0)=>q1.setFromEuler(ea.set(x,y,z)),add=(o,k,x,y=0,z=0)=>o.q[k].premultiply(e(x,y,z)),bend=(o,k,x)=>o.q[k].multiply(e(x));
export function jon(o,s,q,i,k,dt,ball,R){const gk=i%11===0&&i<22,bd=ball?Math.hypot(ball.position.x-R.position.x,ball.position.z-R.position.z):20,free=!k&&!q.att&&!q.gs&&!q.hold&&q.tk==null&&(!q.cue||q.cue==="turn")&&!s.mv&&i<22;
const w=s.jw=(s.jw||0)+((free?cl(1-(q.v-.35)/.9):0)-(s.jw||0))*Math.min(1,dt*(free?4:12));if(w<.01)return;
/* xavf: yaqin to'p -> tez va past; uzoq -> sekin va erkin */const al=s.ja=(s.ja||0)+(cl((gk?19:12)-bd,0,8)/8-(s.ja||0))*Math.min(1,dt*2);
const f=.17+.2*al+(i%5)*.012;s.jp=(s.jp??i*1.37)+dt*f*2*PI;const a=Math.sin(s.jp)+.35*Math.sin(s.jp*.43+i),x=a/1.2*w,A=(gk?.05:.042)*(1-.25*al);
o.p.x+=x*A;add(o,0,0,x*.05,-x*.055);add(o,1,0,-x*.04,x*.075);add(o,2,0,-x*.02,-x*.03);/* bo'sh oyoq tizzasi yumshaydi */const g=x>0?[7,8]:[9,10];add(o,g[0],-.09*Math.abs(x));bend(o,g[1],.17*Math.abs(x));
/* nafas: yelkalar va qo'llar yengil ko'tarilib tushadi */const n=Math.sin(s.t*(1.55+.9*cl(q.ft||0))+i)*w;add(o,1,-.014*n);add(o,3,0,0,-.03*n);add(o,5,0,0,.03*n);add(o,3,.05*x);add(o,5,-.05*x);
/* oyoq uchida prujina */const b=al*w*(gk?1:.7);if(b>.03){s.jb_=(s.jb_||0)+dt*(1.55+(i%3)*.12)*2*PI;const u=(.5-.5*Math.cos(s.jb_))*b;for(const h of[7,9])add(o,h,-.13*u);for(const h of[8,10])bend(o,h,.25*u);for(const h of[11,12])bend(o,h,-.12*u);o.p.y-=.021*u;add(o,1,.035*u);add(o,4,-.1*u);add(o,6,-.1*u)}}
