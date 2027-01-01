/* Tana og'irligi: futbolchi bir zumda to'xtamaydi va bir zumda burilmaydi.
   Har qadamda tezlik o'zgarishi oyoq yerga bera oladigan kuch bilan cheklanadi (ellips: oldinga itarish, tormoz, yonga),
   kuch ham birdan emas, ~0.07-0.1 soniyada to'liq bo'ladi. Birliklar m/s2. */
const cl=(v,a=0,b=1)=>v<a?a:v>b?b:v,hy=Math.hypot,lerp=(a,b,t)=>a+(b-a)*t;
/* o: {me boshqarilayotgan, car to'p bilan, gk, ws istalgan tezlik} ; vx,vy — istalgan yangi tezlik (chekssiz hisobdan) */
export function inersiya(p,vx,vy,dt,o){const v=hy(p.vx,p.vy),me=o.me,u=v>.9,d=hy(vx,vy)||1,
cx=u?p.vx/v:vx/d,cy=u?p.vy/v:vy/d;let ex=(vx-p.vx)/dt,ey=(vy-p.vy)/dt,t=ex*cx+ey*cy,n=-ex*cy+ey*cx;
/* boshqarilayotgan futbolchi chaqqonroq, odamga qarshi o'ynayotgan kompyuter og'irroq (osonroq darajada yana ham) */const zm=me?1.12:o.op?lerp(.72,.8,o.df):1,q=zm*(.9+.2*p.pace)*(p.lag>0?.75:1)*(p.bst>0?1.25:1)*(1-.12*(p.fat||0))*(1+.08*p.dn.e*(v<4?1:-.5));
/* oldinga: joyidan kuchli, tezlik oshgani sari kamayadi */const F=(me?lerp(15,8.5,cl((v-2.5)/6)):o.gk?lerp(13,7,cl((v-2)/6)):lerp(11.5,5.5,cl((v-1.5)/6.5)))*q,
/* tormoz */B=zm*(me?o.car?17:18:o.gk?15:13),
/* yonga */N=zm*(me?17:o.gk?14:12.5)*(o.car?.84+.26*p.dri:1)*(1+(1-p.dn.h)*.8);
const T=t>0?F:B,k=hy(t/T,n/N);if(k>1){t/=k;n/=k}ex=t*cx-n*cy;ey=t*cy+n*cx;
/* kuchning o'sishi */const J=(me?330:190)*dt,jx=ex-(p.Ax||0),jy=ey-(p.Ay||0),j=hy(jx,jy);if(j>J){ex=(p.Ax||0)+jx*J/j;ey=(p.Ay||0)+jy*J/j}
/* to'xtash oldidan kuch teskari tomonga o'tib ketmaydi */const X=p.vx+ex*dt,Y=p.vy+ey*dt;if(o.ws<.3&&hy(X,Y)<.35){p.Ax=p.Ay=0;p.vx=X*.6;p.vy=Y*.6;return}
p.Ax=ex;p.Ay=ey;p.vx=X;p.vy=Y}
/* D masofada to'xtash uchun ruxsat etilgan eng katta tezlik */
export const tormoz=(D,a=8.5)=>Math.sqrt(2*a*Math.max(0,D));
/* T soniyadan keyin o'yinchi qayerda bo'ladi: to'pni shu joyga turtadi. Og'irligi bor tana yangi tomonga birdan o'tolmaydi.
   w — eski, og'irliksiz hisobdagi ulush (kichik burilishlarda o'sha qoladi) */
export function siljish(p,vx,vy,T,w){const ex=vx-p.vx,ey=vy-p.vy,d=hy(ex,ey),a=15,t=Math.min(T,d/a),k=d>.01?Math.min(1,a*t/d):1,m=cl((d-3.5)/3),
ix=p.vx*t+ex*k*t/2+(T-t)*vx,iy=p.vy*t+ey*k*t/2+(T-t)*vy,ox=(p.vx*w+vx*(1-w))*T,oy=(p.vy*w+vy*(1-w))*T;return[lerp(ox,ix,m),lerp(oy,iy,m)]}
