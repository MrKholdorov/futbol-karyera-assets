/* Havodagi talashuv, zarba va pas turlari, darvozabon harakatlari. Barchasi asl, kod bilan yozilgan pozalar. */
import*as T from"three";
const PI=Math.PI,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ss=x=>{x=cl(x);return x*x*(3-2*x)},lerp=(a,b,t)=>a+(b-a)*t,ea=new T.Euler,q1=new T.Quaternion;
const e=(x,y=0,z=0)=>q1.setFromEuler(ea.set(x,y,z)),set=(o,k,w,x,y=0,z=0)=>{w>.001&&o.q[k].slerp(e(x,y,z),cl(w))},add=(o,k,x,y=0,z=0)=>o.q[k].premultiply(e(x,y,z)),bell=(t,a,b)=>Math.sin(PI*cl((t-a)/(b-a)));
const APEX=.29,UP=.075,DOWN=.505;
/* boshda o'ynash: cho'kish, uchish, orqaga egilish, bosh bilan urish, yerga tushish. Bosh to'p balandligiga yetadi */
export function leap(o,s,q,ball,sc,gk){const hd=q.act==="head",lp=q.cue==="leap";if(!hd&&!lp){s.hj=null;return false}
let L=s.hj;if(!L||hd&&L.hd&&L.aid!==q.aid)L=s.hj={h:lp?Math.abs(q.cs||0)/100:ball?ball.position.y-.12:1.6,hd:0,aid:-1,a:0,j:lp};if(hd&&!L.hd){L.hd=1;L.aid=q.aid;L.bx=ball?ball.position.x:0;L.bz=ball?ball.position.z:0;L.a=null}
const t=lp?q.cu:q.at+.04,J=L.j?cl((L.h+.1)/sc-(gk?2.12:1.68),gk?.12:.06,gk?.8:.72):0,low=L.j?0:cl(1.62-(L.h+.1)/sc,0,.5);
/* to'p ketgan tomon: gavda o'sha yoqqa buriladi */if(hd&&L.a===null&&ball){const x=ball.position.x-L.bx,z=ball.position.z-L.bz;if(Math.hypot(x,z)>.12){const a=Math.atan2(x,z)-s.yaw;L.a=cl(Math.atan2(Math.sin(a),Math.cos(a)),-1.1,1.1);L.at=t}}const tw=L.a?L.a*bell(t,.2,.62):0;
const air=L.j?bell(t,UP,DOWN):0,pre=L.j?bell(t,0,.15):0,land=L.j?bell(t,DOWN-.03,DOWN+.2):0,w=L.j?ss(t/.08)*(1-ss((t-DOWN-.02)/.2)):bell(t,.05,.62),arch=bell(t,.12,.3),hit=bell(t,.24,.47);
if(L.j){o.p.y+=(.83-o.p.y)*w*.8;o.p.y+=J*air-.13*pre-.12*land}else o.p.y-=low*.32*w;
add(o,0,.12*pre-.1*arch*w+.1*hit*w,tw*.3,0);
if(gk){/* oshirmani ushlash yoki mushtlash: bir tizza oldinda, qo'llar to'pda */const fist=q.cs<0&&lp||L.f;L.f=fist;const up=ss((t-.05)/.18)*(1-ss((t-.46)/.16)),ex=fist?bell(t,.22,.42):0;set(o,1,w,-.1+.15*ex);set(o,2,w,-.35);set(o,9,w*.95,-1.05*air,0,.1);set(o,10,w*.95,.2+1.35*air);set(o,7,w*.9,.1);set(o,8,w*.9,.25+.2*air);
for(const g of[-1,1]){const a=g<0?3:5;set(o,a,up,lerp(-2.7,-2.45,ex),0,-g*(fist?.2:.1));set(o,a+1,up,fist?lerp(-1.25,-.12,ex):-.16)}return true}
set(o,1,w*.9,-.34*arch+(L.j?.5:.72)*hit+.35*low,tw*.5,0);set(o,2,w*.9,.22*arch*-1+.42*hit-.25*low,tw*.45,0);
if(L.j){const rise=1-ss((t-.17)/.12),bk=bell(t,.14,.36);
set(o,9,w*.92,-1.05*rise*air+.32*bk-.38*hit,0,.08);set(o,10,w*.92,.25+1.15*rise*air+.85*bk+.15*hit);set(o,7,w*.92,.22*rise+.42*bk-.3*hit,0,-.08);set(o,8,w*.92,.22+.95*bk+.15*hit);
for(const f of[11,12])set(o,f,air*.9,.6);set(o,7,land*.8,-.5,0,-.1);set(o,8,land*.8,.9);set(o,9,land*.8,-.42,0,.1);set(o,10,land*.8,.8);
for(const g of[-1,1]){const a=g<0?3:5;set(o,a,w*.95,lerp(.75,-.85,ss((t-.03)/.16))+.55*hit,0,g*lerp(.35,1,air));set(o,a+1,w*.95,lerp(-.35,-1.05,air))}}
else for(const g of[-1,1]){const a=g<0?3:5;set(o,a,w*.85,-.35+.6*hit,0,g*.85);set(o,a+1,w*.85,-.85)}
return true}
/* zarba va pas turlari: u tegish lahzasiga nisbatan vaqt (soniya), manfiy: silkinish */
const wide=(o,w,z=1)=>{set(o,3,w,-.25,0,-z);set(o,4,w,-.6);set(o,5,w,-.25,0,z);set(o,6,w,-.6)};
export function kicks(o,q){const k=q.sk,u=q.at-q.w,b=ss((u+.14)/.12),f=ss((u+.02)/.1)*(1-ss((u-.2)/.16)),h=b*(1-ss((u-.2)/.16)),wd=bell(u,-.2,.02);
if(k==="tri"){/* tashqi oyoq: gavda yonga, oyoq to'p ustidan kesib o'tadi */add(o,1,.12*h,.32*h,-.2*h);add(o,0,0,0,-.1*h);set(o,9,f*.85,-.72,-.6,-.42);set(o,10,f*.8,.28);set(o,12,f*.8,.25,-.4,0);wide(o,h*.85,1.15)}
else if(k==="knuck"){/* qattiq, burilishsiz: qisqa to'xtovchi harakat, tana ustida */add(o,1,.26*h,.18*wd,0);set(o,9,f*.9,-.62,0,.02);set(o,10,f*.9,.42);set(o,12,f,.75);o.p.y+=.06*bell(u,-.02,.24);wide(o,h*.95,1.2)}
else if(k==="poke"){/* uch bilan: silkinishsiz sanchish */set(o,9,h*.95,-.78,0,.03);set(o,10,h*.95,.14);set(o,12,h*.9,-.15);add(o,1,-.14*h);set(o,7,h*.6,-.3);set(o,8,h*.6,.75);o.p.y-=.08*h;wide(o,h*.7)}
else if(k==="outs"){/* tashqi oyoq bilan pas */set(o,9,f*.85,-.45,-.7,.42);set(o,10,f*.8,.3);set(o,12,f*.8,.2,-.5,0);add(o,1,.04*h,.3*h,.08*h);wide(o,h*.6,.8)}
else if(k==="scoop"){/* to'p tagiga kirib ko'tarish */add(o,1,-.24*h);set(o,9,f*.9,-.85,0,.05);set(o,10,f*.9,.62);set(o,12,f*.9,-.5);set(o,7,h*.5,-.25);set(o,8,h*.5,.6);o.p.y-=.05*h;wide(o,h*.75,.9)}
else if(k==="drvp"){add(o,1,.2*h,.24*wd-.2*f,0);set(o,9,f*.6,-.8,0,-.12);set(o,12,f,.6);wide(o,h*.8)}
else if(k==="whip"){/* aylantirib oshirish: gavda orqaga va yonga, oyoq ko'ndalang */add(o,1,-.16*h,.38*wd-.5*f,.24*h);add(o,0,-.05*h,-.18*f,.12*h);set(o,9,f*.85,-.95,.5,-.12);set(o,10,f*.8,.22);set(o,5,h*.6,-.3,0,1.3);set(o,3,h,-.6,0,-1.25);set(o,4,h*.8,-.35)}
else if(k==="lng"){add(o,1,-.24*h,.3*wd-.3*f,.1*h);set(o,9,f*.8,-1.15,.1,-.05);set(o,10,f*.8,.2);set(o,3,h,-.5,0,-1.3);set(o,4,h*.8,-.3)}
else return false;return true}
/* oyoq maysaga kirmaydi: to'piq yerdan past bo'lsa tos ko'tariladi */
const yq=new T.Quaternion,yv=new T.Vector3,yu=new T.Vector3;
export function yer(o,h=.072){let m=9;for(const g of[-1,1]){const l=g<0?7:9;yq.copy(o.q[0]).multiply(o.q[l]);yv.set(g*.092,-.05,0).applyQuaternion(o.q[0]).add(o.p).add(yu.set(0,-.4,0).applyQuaternion(yq));yq.multiply(o.q[l+1]);yv.add(yu.set(0,-.37,0).applyQuaternion(yq));m=Math.min(m,yv.y)}if(m<h)o.p.y+=Math.min(.6,h-m)}
/* zarba oldidan darvozabon: mayda sakrab, keng va past turib oladi */
export function setp(o,q){if(q.cue!=="set")return;const t=q.cu,j=bell(t,0,.15),c=ss((t-.1)/.1)*(1-ss((t-.34)/.1)),w=ss(t/.07)*(1-ss((t-.34)/.1));o.p.y+=.07*j-.13*c;set(o,0,w*.8,.1);set(o,1,w*.8,.34);set(o,2,w*.8,-.3);for(const g of[-1,1]){const l=g<0?7:9,a=g<0?3:5;set(o,l,w*.9,-.5-.1*c,0,g*(.16+.12*c));set(o,l+1,w*.9,.62+.3*c);set(o,g<0?11:12,w*.9,-.2,0,-g*.15);set(o,a,w*.95,-.62,0,g*.62);set(o,a+1,w*.95,-.85)}yer(o)}
/* yaqindan zarba: yulduzcha shaklida to'sish. Yolg'iz hujumchi: oyoq ostiga yotish */
export function gkx(o,d,stand){const n=d.vr,w=ss(d.pr*1.7),m=(k,x,y=0,z=0)=>set(o,k,w,x,y,z),R=d.dir;
if(n==="star"){o.p.x=lerp(0,cl(d.tgt.x*.35,-.3,.3),w);o.p.y=lerp(.8,.6,w);o.p.z=lerp(0,.12,w);m(0,.02);m(1,.18,0,-R*.08);m(2,-.2);for(const g of[-1,1]){const l=g<0?7:9,a=g<0?3:5;m(l,-.55,0,g*.82);m(l+1,.62);m(g<0?11:12,.1,0,-g*.35);m(a,-.3,0,g*1.12);m(a+1,-.18)}stand();return true}
if(n==="smo"){const k=ss(d.af*3);o.p.x=0;o.p.y=lerp(.8,.2,w);o.p.z=lerp(0,-.25,w);set(o,0,w,1.18,0,R*.55);m(1,.15);m(2,-.75);m(7,.05,0,-.12);m(8,.5);m(9,-.75,0,.16);m(10,1.2);m(11,.8);m(12,.8);for(const g of[-1,1]){const a=g<0?3:5;m(a,lerp(-2.35,-1.7,d.hug?k:0),0,-g*lerp(.05,.3,k));m(a+1,lerp(-.2,-1.25,d.hug?k:0))}stand();return true}
return false}
