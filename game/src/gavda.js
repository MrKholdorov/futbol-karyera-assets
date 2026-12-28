/* Gavda tikligi: yugurganda va turganda bel haddan ortiq bukilmaydi, yonga yiqilib ketmaydi, bosh ko'krakka
   nisbatan emas, dunyoga nisbatan tik turadi. Faqat ortiqcha qismi yumshoq qisiladi, shu sabab yozuvdagi jonlilik qoladi. */
import*as T from"three";
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),lerp=(a,b,t)=>a+(b-a)*t,X=new T.Vector3(1,0,0),Z=new T.Vector3(0,0,1),u=new T.Vector3,G=new T.Quaternion,H=new T.Quaternion,I=new T.Quaternion,r=new T.Quaternion;
/* c markazdan l gacha erkin, keyin tobora qattiqroq; h dan oshmaydi */
const sq=(x,l,h)=>{const a=Math.abs(x);if(a<=l)return x;const e=h-l;return Math.sign(x)*(l+e*(1-Math.exp(-(a-l)/e)))};
export function rost(o,s,q,k,dt,i,ball,R){const cue=q.cue&&q.cue!=="turn",fr=(!k||k==="tackle")&&!cue&&!q.att&&!s.kick,z=Math.min(1,dt*(fr?7:16));s.rw=q.cut?+fr:(s.rw||0)+((fr?1:0)-(s.rw||0))*z;const W=s.rw*(1-.6*cl(q.stm||0));if(W<.02)return;
const v=q.v,gk=i%11===0&&i<22,go=s.mv&&(s.mv.n==="go"||s.mv.n[0]==="c")?1:0;s.rg_=(s.rg_||0)+(go-(s.rg_||0))*Math.min(1,dt*8);
/* tik tursa 5, yengil yugurishda 9, tezlikda 17 gradusgacha erkin */
const L=v<1?lerp(.09,.13,v):v<4.5?lerp(.13,.17,(v-1)/3.5):lerp(.17,.27,cl((v-4.5)/3)),low=Math.max(gk&&!q.hold?1-cl((v-2)/3):0,q.jk?.8:0,cl(q.sh||0)*.6),lp=L+.16*low+.12*s.rg_,hp=lp+.1+.08*s.rg_;
const ax=s.lp_||0,az=s.lr_||0;G.copy(o.q[0]).multiply(o.q[1]);u.set(0,1,0).applyQuaternion(G);
const p=Math.atan2(u.z,Math.max(.05,u.y))+ax,b=Math.atan2(-u.x,Math.max(.05,u.y))+az,dp=(p-(p>0?sq(p,lp,hp):sq(p,.08,.2)))*W,db=(b-sq(b,.1+.1*s.rg_,.2+.14*s.rg_))*W;
/* yarmi beldan, yarmi tosdan olinmaydi: oyoqlar joyida qoladi, faqat gavda ko'tariladi */
H.copy(G).multiply(o.q[2]);I.copy(o.q[0]).invert();G.premultiply(r.setFromAxisAngle(X,-dp)).premultiply(r.setFromAxisAngle(Z,-db));o.q[1].copy(I).multiply(G);
/* boshning qarashi saqlanadi: gavda ko'tarilganda bosh osmonga ketmaydi */H.premultiply(r.setFromAxisAngle(X,-dp*.12)).premultiply(r.setFromAxisAngle(Z,-db*.75));
/* bosh: to'p uzoqda bo'lsa yerga tikilmaydi, to'p baland bo'lmasa osmonga ham qaramaydi */if(ball){const d=Math.hypot(ball.x-R.position.x,ball.z-R.position.z),h=ball.y-1.6;u.set(0,0,1).applyQuaternion(H);const e=Math.asin(cl(u.y,-1,1))-ax,c=cl(Math.atan2(h,Math.max(.8,d)),-.5,.45),w=(e-c-sq(e-c,.1,.24))*W;if(Math.abs(w)>.004){u.y=0;u.normalize();H.premultiply(r.setFromAxisAngle(u.set(-u.z,0,u.x).multiplyScalar(-1),w))}}
o.q[2].copy(G.invert()).multiply(H)}
