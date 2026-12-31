/* Har futbolchining shaxsi: ko'rsatkichi va ismidan bir marta hisoblanadi, har o'yinda bir xil. Hammasi asl hisob.
   e  -1 uzun qadamli (sekin qo'zg'aladi, oxirida tezroq) .. +1 portlovchi (joyidan otiladi)
   cd qadam chastotasi, h bo'yi (1 = o'rtacha), tg to'pni oldinga tashlash (kichik = oyog'iga yopishgan), v to'psiz eng katta tezlik, bt to'p bilan tezligi
   u  to'psiz uslubi: 0 devorcha ustasi, 1 orqaga yuguruvchi, 2 to'pga keluvchi, 3 posbon */
const cl=(v,a=0,b=1)=>v<a?a:v>b?b:v,hy=Math.hypot,wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
export function dna(p,r){const m=(p.pace+p.str+p.dri+p.pas)/4,q=k=>r(k)*2-1,h=cl(1+q(31)*.034+(p.str-m)*.16-(p.dri-m)*.1+(p.gk?.03:0),.93,1.075),e=cl((p.pace-p.str)*1.3+(1-h)*7+q(32)*.45,-1,1),k=cl((p.dri-m)*4+(1-h)*6+q(33)*.35,-1,1);
return{e,h,cd:cl(1+.045*e+(1-h)*.55+q(34)*.015,.93,1.08),tg:cl(1-.24*k+.12*(p.pace-m)*3,.72,1.34),v:1-.012*e,bt:1+.018*k,u:p.i===3?3:p.pas+q(35)*.12>Math.max(p.pace,p.dri)?0:p.pace+q(36)*.12>p.dri+.03?1:r(37)<.5?0:2,
/* gavda: egilish, qo'l siltash, qo'l kengligi, tirsak, yelka burilishi, tizza, qadam chastotasi */tr:[q(1)*.06+e*.035,q(2)*.26-e*.1+k*.06,q(3)*.12+cl((p.str-m)*.7,-.05,.13),q(4)*.3+e*.1,q(5)*.32,.18+q(6)*.3-e*.12+(p.pace-m)*.5]}}
/* to'p qaysi oyoqda: raqib yonida bo'lsa uzoq oyoqqa olinadi (tanasi bilan to'sadi). Chap musbat */
export function yon(s,p,n,dt){let t=n?.09:-.09;const[q,D]=s.near(s.T[1-p.t],p.x,p.y,null,true);if(q&&D<1.9&&!q.act){const l=-(q.x-p.x)*Math.sin(p.f)+(q.y-p.y)*Math.cos(p.f);if(Math.abs(l)>.3)t=-Math.sign(l)*(.12+.12*cl((1.9-D)/.9))}p.yo=p.yo===undefined?t:p.yo+(t-p.yo)*Math.min(1,dt*5);return p.yo}
/* oldinda qancha bo'sh joy bor: raqibgacha yoki devorgacha */
export function bosh(s,p,a,LK,WK){const c=Math.cos(a),n=Math.sin(a);let m=14;if(Math.abs(c)>.05)m=Math.min(m,((c>0?LK:-LK)-p.x)/c-1.2);if(Math.abs(n)>.05)m=Math.min(m,((n>0?WK:-WK)-p.y)/n-1);for(const q of s.T[1-p.t].p){if(q.off)continue;const x=q.x+q.vx*.3-p.x,y=q.y+q.vy*.3-p.y,u=x*c+y*n;if(u>-.5&&u<m+2&&Math.abs(y*c-x*n)<1.3+u*.22)m=Math.min(m,u-1)}return m}
/* yelkama-yelka chopish: ikkisi bir tomonga yonma-yon ketmoqda */
export function yelka(c,q){const v=hy(c.vx,c.vy),w=hy(q.vx,q.vy);if(v<3.2||w<3.2)return false;if((c.vx*q.vx+c.vy*q.vy)/(v*w)<.78)return false;const x=q.x-c.x,y=q.y-c.y,u=(x*c.vx+y*c.vy)/v;return Math.abs(u)<.62}
