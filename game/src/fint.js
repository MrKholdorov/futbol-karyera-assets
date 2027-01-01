/* Fintlar: har bir tegish to'pning haqiqiy joyiga bog'langan, tayanch oyoq qadami tegish vaqtiga moslanadi. Barchasi asl, kod bilan yozilgan. */
import*as T from"three";
const PI=Math.PI,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ss=x=>{x=cl(x);return x*x*(3-2*x)},lerp=(a,b,t)=>a+(b-a)*t;
const ea=new T.Euler,qa=new T.Quaternion,e=(x,y=0,z=0)=>qa.setFromEuler(ea.set(x,y,z)),bell=(u,a,b)=>u<=a||u>=b?0:Math.sin(PI*(u-a)/(b-a));
/* Yo'llar: a = chiqish tomoniga qarama-qarshi oyoq, e = chiqish tomonidagi oyoq.
   Kalit: [u, x, y, z, kaft egilishi, kaft burilishi]; x chiqish tomoniga musbat, hammasi to'p markaziga nisbatan (body: tanaga nisbatan) */
const over=(l,u0,u1)=>{const g=l==="e"?1:-1,n=u1-u0;return{l,k:[[u0,-g*.2,.13,-.16,.1,0],[u0+n*.3,-g*.13,.27,.06,.15,0],[u0+n*.6,g*.12,.29,.09,.1,g*.25],[u1,g*.29,.1,-.08,0,g*.3]]}};
const S={
step:{t:[over("e",.05,.3),over("a",.36,.62),{l:"e",k:[[.8,-.15,.1,-.08,.1,.25],[.9,-.14,.1,-.04,.1,.25]]}],c:[["e",.2],["a",.5],["e",.85]]},
elast:{t:[{l:"a",k:[[.1,.15,.11,-.05,.2,.35],[.36,.14,.11,-.04,.2,.3],[.45,.02,.17,-.17,.1,0],[.52,-.15,.1,-.05,0,-.2],[.66,-.14,.1,-.02,0,-.1]]}],c:[["a",.12],["a",.6,1]]},
croq:{t:[{l:"a",k:[[.06,-.15,.09,-.03,0,-.25],[.34,-.14,.09,0,0,-.1]]},{l:"e",k:[[.52,.15,.09,-.02,0,.25],[.74,.12,.1,-.1,.1,.1]]}],c:[["a",.2],["e",.62]]},
cut:{t:[{l:"a",k:[[.12,-.21,.17,.06,.05,-.1],[.24,-.16,.1,.03,0,.3],[.5,-.15,.09,.01,0,.35]]}],c:[["a",.3]]},
drag:{t:[{l:"a",k:[[.04,0,.29,-.02,-.1,0],[.4,0,.29,-.05,.1,0]]},{l:"e",k:[[.66,0,.1,-.2,.25,0],[.8,0,.1,-.17,.25,0]]}],c:[["a",.2],["e",.72]]},
roul:{t:[{l:"a",k:[[.04,0,.29,-.04,-.05,0],[.28,0,.29,-.04,.05,0]]},{l:"e",k:[[.42,0,.29,-.02,.05,0],[.7,0,.28,-.04,0,0]]}],c:[["a",.16],["e",.58]]},
knock:{t:[{l:"a",k:[[0,0,.1,-.2,.35,0],[.14,0,.11,-.16,.35,0]]}],c:[["a",.08]]},
sharp:{t:[{l:"a",k:[[0,0,.1,-.2,.35,0],[.18,0,.11,-.16,.35,0]]}],c:[["a",.1]]},
body:{t:[{l:"a",b:1,k:[[.14,-.44,.12,.16,0,-.3],[.24,-.46,.07,.12,0,-.3],[.4,-.42,.07,-.1,.1,-.3]]},{l:"e",k:[[.54,-.15,.1,-.08,.1,.3],[.68,-.14,.1,-.03,.1,.3]]}],c:[["a",.26],["e",.62]]},
fake:{t:[{l:"a",k:[[.55,-.17,.13,-.08,0,.1],[.63,-.15,.09,0,0,.35],[.76,-.14,.09,.02,0,.35]]}],c:[["a",.63]]},
roll:{t:[{l:"a",k:[[.08,-.02,.28,-.03,0,0],[.3,0,.29,-.02,0,0],[.54,.02,.28,-.02,0,.1]]},{l:"e",k:[[.68,.13,.1,-.06,.05,.2],[.82,.12,.1,-.12,.1,.1]]}],c:[["a",.18],["e",.74]]},
chop:{t:[{l:"a",k:[[.1,-.2,.2,.1,-.1,.2],[.3,-.16,.1,.04,0,.6],[.48,-.15,.09,.01,0,.7]]}],c:[["a",.3],["e",.7]]},
heel:{t:[{l:"e",k:[[.06,0,.13,.17,-.1,0],[.34,0,.12,.16,-.1,0]]},{l:"a",k:[[.36,0,.14,.17,.45,0],[.5,0,.17,-.16,.55,0],[.58,0,.24,-.2,.7,0]]}],c:[["e",.14],["a",.46]]},
rain:{t:[{l:"e",k:[[.08,0,.12,-.17,.3,0],[.28,0,.14,-.16,.5,0]]},{l:"a",k:[[.2,0,.12,.17,.2,0],[.28,0,.16,.15,.6,0],[.34,0,.16,.13,.9,0]]}],c:[["e",.2],["a",.36]]}};
const R=.1,out=[{w:0},{w:0}];
/* u paytida har oyoq qayerda bo'lishi kerak. bl: to'pning tanaga nisbatan joyi */
export function contacts(q,bl){const E=q.fx>0?-1:1,u=q.at/(q.ad||.5);out[0].w=out[1].w=0;const s=S[q.fk]||S.cut;for(const t of s.t){const K=t.k,n=K.length,u0=K[0][0],u1=K[n-1][0],w=Math.min(ss((u-u0+R)/R),1-ss((u-u1)/R));if(w<=0)continue;const k=(t.l==="e")===(E>0)?1:0,c=out[k];if(w<=c.w)continue;let i=0;while(i<n-2&&u>K[i+1][0])i++;const a=K[i],b=K[i+1],f=cl((u-a[0])/(b[0]-a[0])),v=j=>lerp(a[j],b[j],f);c.w=w;c.x=v(1)*E+(t.b?0:bl.x);c.y=Math.max(.065,v(2)+(t.b?0:cl(bl.y-.115,0,.42)));c.z=v(3)+(t.b?0:bl.z);c.p=v(4);c.r=v(5)*E}return out}
/* qadam fazasi: tegadigan oyoq shu lahzada oldinda bo'ladi. x0: 0 fazada oldinda turgan oyoq */
export function phase(q,x0,cad){const E=q.fx>0?-1:1,u=q.at/(q.ad||.5),c=(S[q.fk]||S.cut).c;let p=0,u0=0,ph=0;for(let i=0;i<c.length;i++){const k=(c[i][0]==="e")===(E>0)?1:0,h=k===x0?0:.5;let n=h;if(i){n=ph+((h-ph)%1+1)%1;if(c[i][2])n=ph+.08}if(u<=c[i][1]){return i?lerp(ph,n,(u-u0)/(c[i][1]-u0)):n-(c[i][1]-u)*q.ad*cad}ph=n;u0=c[i][1]}return ph+(u-u0)*q.ad*cad}
/* gavda, yelka va qo'llar */
export function fpose(o,q){const E=q.fx>0?-1:1,u=cl(q.at/(q.ad||.5)),k=q.fk;const lean=(j,x,turn=0,side=0)=>o.q[j].premultiply(e(x,E*turn,-E*side)),dn=y=>o.p.y-=y;
/* qarama-qarshi (a) va chiqish (e) tomondagi qo'l */const arm=(l,w,x,ab,f)=>{const g=(l==="e"?E:-E),z=g>0?5:3;o.q[z].slerp(e(x,0,g*ab),cl(w));o.q[z+1].slerp(e(f),cl(w))};const both=(w,x,ab,f)=>{arm("a",w,x,ab,f);arm("e",w,x,ab,f)};
if(k==="step"){const f1=bell(u,0,.36),f2=bell(u,.3,.72),g=ss((u-.66)/.2);dn(.09*(1-g));lean(1,.17,.22*f1-.34*f2+.2*g,.1*f1-.26*f2+.2*g);lean(2,-.08,-.15*f1+.24*f2);both(.75*(1-g),-.2,.75,-.7);arm("a",.4*f2,-.35,1.15,-.5)}
else if(k==="elast"){const a=bell(u,0,.5),b=bell(u,.4,1);dn(.12*Math.max(a,b));lean(1,.14,-.3*a+.35*b,-.26*a+.3*b);lean(2,-.05,.2*a-.1*b);arm("a",.8*Math.max(a,b),-.25,.8,-.6);arm("e",.85*Math.max(a,b),-.1,1.15,-.45)}
else if(k==="croq"){const w=bell(u,0,1);dn(.1*w);lean(1,.13*w,.08*w,.16*w-.1*bell(u,.5,1));both(w*.75,-.2,.85,-.65)}
else if(k==="cut"){const a=bell(u,0,.45),b=bell(u,.25,1);dn(.12*Math.max(a,b));lean(1,.14,-.18*a+.42*b,-.16*a+.24*b);lean(2,0,.35*b);arm("a",.8*b,-.6,.7,-.7);arm("e",.8*Math.max(a,b),.1,1.05,-.5)}
else if(k==="drag"){const w=bell(u,0,.62),b=bell(u,.4,1);dn(.1*w+.06*b);lean(1,.2*w+.14*b,.2*b,.05*b);lean(2,.12*w);both(w*.8,-.1,.85,-.55)}
else if(k==="roul"){const w=bell(u,0,1);dn(.08*w);lean(1,.1*w,.32*bell(u,.05,.6),.06*w);lean(2,0,.4*bell(u,.15,.75));arm("e",w*.85,.15,.95,-.7);arm("a",w*.85,-.45,.75,-.8)}
else if(k==="roll"){const w=bell(u,0,.72),b=bell(u,.5,1);dn(.1*w);lean(1,.1*w+.12*b,-.1*w+.12*b,.14*w);lean(2,.1*w);arm("a",.85*w,-.1,1.1,-.45);arm("e",.8*w,.1,.95,-.6)}
else if(k==="chop"){const a=bell(u,0,.46),b=bell(u,.3,1);dn(.1*a+.1*b);lean(1,.1*a+.18*b,-.3*a+.45*b,-.1*a+.26*b);lean(2,.1*a,.4*b);arm("a",.85*Math.max(a,b),.35,.9,-.6);arm("e",.85*Math.max(a,b),-.5,1.05,-.5)}
else if(k==="heel"){const a=bell(u,0,.5),b=bell(u,.36,.9);dn(.07*a);lean(1,.08*a+.26*b);lean(2,.16*a-.12*b);both(Math.max(a,b)*.85,-.35,.9,-.6)}
else if(k==="knock"||k==="sharp"){const w=bell(u,0,.7);lean(1,.2*w)}
else if(k==="body"){const a=bell(u,0,.54),b=bell(u,.44,1);dn(.17*a+.05*b);lean(0,.03,0,-.12*a+.08*b);lean(1,.2*a+.12*b,-.42*a+.32*b,-.34*a+.2*b);lean(2,-.08*a,.12*a);arm("a",.85*a,.1,.95,-.5);arm("e",.85*a,-.55,.75,-.7)}
else if(k==="fake"){const a=1-ss((u-.42)/.13),w=ss(u/.12)*a,b=bell(u,.48,1),g=-E,H=g>0?9:7;/* zarbaga siltanish */o.q[H].slerp(e(1.0,0,g*.16),w*.97);o.q[H+1].slerp(e(1.5),w*.97);o.q[H>8?12:11].slerp(e(.5),w*.8);dn(.06*w+.1*b);lean(1,-.1*w+.14*b,-.36*w+.38*b,-.12*w+.2*b);lean(2,.14*w,.1*w);arm("e",w*.95,-.5,1.2,-.35);arm("a",w*.85,.7,.45,-.4)}
else if(k==="rain"){const a=bell(u,0,.34),b=bell(u,.24,.62);dn(.09*a-.03*b);lean(1,.2*a+.16*b);lean(2,-.1*b);both(Math.max(a,b)*.85,-.3,.95,-.5)}}
