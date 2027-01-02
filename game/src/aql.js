/* Ko'cha futboli: to'psiz o'yin. Sheriklar bir-biriga xalal bermay ochiladi, vaziyatga qarab yuguradi, to'p yo'qolganda darhol qaytadi.
   s: simulyator (Kocha), T: jamoa. Hammasi asl hisob, animatsiyaga tegmaydi. */
const cl=(v,a=0,b=1)=>v<a?a:v>b?b:v,hy=Math.hypot,PI=Math.PI,wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),lerp=(a,b,t)=>a+(b-a)*t;
const D9=(p,c)=>hy(p.x-c.x,p.y-c.y);
const go=(s,p,rt,t,ask)=>{p.ck=0;p.rg=null;p.run=t;p.rt=rt;p.rj=0;if(ask)p.ask=s.t+Math.min(t,1)};
/* egasiga nisbatan eng qulay burchak: pas yo'li ochiq, raqibdan uzoq, sherik tez yetadi. r masofada qidiradi */
const burch=(s,T,c,p,r,LK,WK,fw=0)=>{const O=s.T[1-T.t],d=T.dir,a0=Math.atan2(p.y-c.y,p.x-c.x);let b=-9,m=null;for(const k of[0,.3,-.3,.6,-.6,.95,-.95,1.35,-1.35]){const a=a0+k,x=c.x+Math.cos(a)*r,y=c.y+Math.sin(a)*r;if(Math.abs(x)>LK-1.4||Math.abs(y)>WK-1)continue;let v=-s.lane(c.x,c.y,x,y,1-T.t)*2.4+Math.min(s.near(O,x,y)[1],3)*.3-hy(x-p.x,y-p.y)*.13+Math.cos(a)*d*fw;for(const z of T.p)if(z!==p&&z.i!==c.i&&!z.off&&!z.gk){const e=hy(z.x-x,z.y-y);if(e<4)v-=(4-e)*.35;if(Math.abs(wrap(Math.atan2(z.y-c.y,z.x-c.x)-a))<.45)v-=.5}if(v>b){b=v;m=[x,y]}}return m||[p.x,p.y]};
/* bo'sh joy: oldinda raqibdan avval o'zi yetadigan, pas yo'li ochiq, sheriklar egallamagan nuqta */
const bosh=(s,T,p,c,LK,WK)=>{const O=s.T[1-T.t],d=T.dir;let b=-9,m=null;for(const dx of[3,5.5,8])for(const k of[-6.5,-4.3,-2.1,0,2.1,4.3,6.5]){const x=p.x+d*dx,y=p.y+k;if(x*d>LK-2||Math.abs(y)>WK-1.1||Math.hypot(k,dx)>9)continue;const me=s.rt(p,x,y);let to=9;for(const q of O.p)if(!q.off&&!(q.gk&&x*d<LK-5))to=Math.min(to,s.rt(q,x,y));let v=cl(to-me,-.8,.8)*.9+Math.min(s.near(O,x,y)[1],4)*.1-s.lane(c.x,c.y,x,y,1-T.t)*1.1+s.xg(x,y,d)*1.5+dx*.035-Math.max(0,hy(x-c.x,y-c.y)-13)*.07;for(const z of T.p)if(z!==p&&z.i!==c.i&&!z.off&&!z.gk){const e=hy((z.run>0&&z.rg?z.rg[0]:z.x)-x,(z.run>0&&z.rg?z.rg[1]:z.y)-y);if(e<4.5)v-=(4.5-e)*.25}const g=p.rg;if(g&&hy(g[0]-x,g[1]-y)<2.5)v+=.15;if(v>b){b=v;m=[x,y,v]}}return m};
export function ochil(s,T,LK,WK){const b=s.b,/* pas yo'lda: sheriklar uni qabul qiluvchiga qarab oldindan ochiladi */fl=!b.own&&b.tgt&&b.tgt.t===T.t&&!b.tgt.off&&!b.shot&&s.phase==="play",c0=b.own||(fl?b.tgt:null),d=T.dir,O=s.T[1-T.t],on=c0&&c0.t===T.t,z_=fl?cl(b.tgt.it<3?b.tgt.it:.4,0,.8):.3,
/* egasi yaqin yarim soniyada qayerda bo'ladi */c=c0&&{...c0,x:cl(fl&&c0.ix!==undefined&&c0.it<3?c0.ix:c0.x+c0.vx*z_,-LK+.6,LK-.6),y:cl(fl&&c0.iy!==undefined&&c0.it<3?c0.iy:c0.y+c0.vy*z_,-WK+.5,WK-.5)},M=[];
/* darvozabon to'pni ushladi: bitta sherik darhol oldinga, bo'sh qanotga chopadi (uzoq voley uchun) */
let kr=null;if(on&&s.gkout&&c0.gk&&b.held&&s.phase==="play"){let K=s.kb;if(!K||K.c!==c0||K.h>c0.hold){let q=null,bv=-99;for(const p of T.p){if(p.off||p.gk||p.stay||s.hm&&s.hm(p))continue;const v=(p.x-c0.x)*d+(p.pace||.6)*4-(p.i===3?5:0);if(v>bv){bv=v;q=p}}K=s.kb={c:c0,p:q,y:null}}K.h=c0.hold;kr=K.p;if(kr){let bv=-99;const x=cl(Math.max(kr.x*d+3,c0.x*d+17),-LK+3,LK-7)*d;for(const y of[-8,-4.5,0,4.5,8]){const v=Math.min(s.near(O,x,y)[1],5)*.5-Math.abs(y-kr.y)*.07-Math.abs(y-c0.y)*.03-s.lane(c0.x,c0.y,x,y,1-T.t)*.4+(y===K.y?.7:0);if(v>bv){bv=v;K.b=y}}K.y=K.b;kr.tx=x;kr.ty=K.y;kr.sp=1;kr.run=0}}
for(const p of T.p){p.jk=0;if(p===kr)continue;if(p.off||p.gk||p===c0)continue;p.tx=p.hx;p.ty=p.hy;p.sp=.7;if(p.stay)continue;
if(p.run>0){p.sp=1;if(p.rt==="short"&&c){const m=burch(s,T,c,p,4.9,LK,WK);p.tx=m[0];p.ty=m[1];if(hy(m[0]-p.x,m[1]-p.y)<.6)p.run=0}
else{/* yo'lida himoyachi tursa, uning yonidagi bo'sh tomonga buriladi */p.tx=p.x+d*7;p.ty=p.rt==="diag"?lerp(p.y,-Math.sign(p.y||1)*2.4,.6):p.y*.9;const[q,D]=s.near(O,p.x+d*2,p.y,null,true);if(q&&D<1.7)p.ty+=(p.y>=q.y?1:-1)*2.6;/* egasidan ko'rinadigan yo'lak: yugurish chizig'i ozgina egilib, pas yo'li ochiq tomonga ketadi */if(on){let v0=9,y0=p.ty;for(const k of[0,2.2,-2.2,4.2,-4.2]){const y=cl(p.ty+k,-WK+1.2,WK-1.2),v=s.lane(c.x,c.y,p.x+d*4,y*.6+p.y*.4,1-T.t)*2+Math.abs(k)*.1-Math.min(s.near(O,p.x+d*4,y)[1],3)*.15;if(v<v0-.01){v0=v;y0=y}}p.ty=y0}if(p.x*d>LK-3.2)p.run=0;/* bo'sh joy topilsa, aynan o'sha yerga yuguradi */if(c&&p.run>0){const g=bosh(s,T,p,c,LK,WK);p.rg=g&&g[2]>.35?g:null;if(p.rg){const D=hy(g[0]-p.x,g[1]-p.y)||1;p.tx=p.x+(g[0]-p.x)/D*Math.max(D,5);p.ty=p.y+(g[1]-p.y)/D*Math.max(D,5)}}}
p.tx=cl(p.tx,-LK+1,LK-2);p.ty=cl(p.ty,-WK+1,WK-1);continue}
if(on)M.push(p)}
if(!on)return;
/* eng qulay nuqtalar navbat bilan bo'linadi: keyingi sherik oldingisining joyiga ham, pas yo'nalishiga ham kelmaydi */
const G=[],hu=s.hu(T.t),ja=c.f;M.sort((a,e)=>hy(a.x-c.x,a.y-c.y)-hy(e.x-c.x,e.y-c.y));
const pr=s.near(O,c.x,c.y,null,true)[1],C=[];for(const r of pr<2.4?[5,7.5]:[6.5,9.5])for(let k=0;k<8;k++)C.push([c.x+Math.cos(k*PI/4)*r,c.y+Math.sin(k*PI/4)*r]);
for(const p of T.p)if(p.run>0&&p!==c0&&!p.off&&!p.gk)G.push({x:p.x+p.vx*.6,y:p.y+p.vy*.6,a:Math.atan2(p.y-c.y,p.x-c.x)});
for(const p of M){let best=-9,bx=p.hx,by=p.hy;const at=(x,y,w)=>{x=cl(x,-LK+1.4,LK-2);y=cl(y,-WK+1.2,WK-1.2);const D=hy(x-c.x,y-c.y);if(D<3.6)return;const go_=hy(x-p.x,y-p.y),o=s.near(O,x,y)[1],a=Math.atan2(y-c.y,x-c.x);
const L=s.lane(c.x,c.y,x,y,1-T.t);const kl=p.dn?p.dn.u:0;let v=Math.min(o,3.4)*.42-L*2.5+(L<.3&&o>1.7&&D<13?.6:0)-Math.abs(D-(kl===0?6.2:kl===1?9:7.5))*.055+(kl===1?.05*(x-c.x)*d:kl===2?-.02*(x-c.x)*d:0)+s.xg(x,y,d)*1.3-w-Math.max(0,go_-4)*.09-hy(x-p.hx,y-p.hy)*.035;
if(p.i===3&&(x-c.x)*d>1)v-=.9;for(const g of G){const e=hy(g.x-x,g.y-y),u=Math.abs(wrap(g.a-a));if(e<6)v-=(6-e)*.36;if(u<.6)v-=(.6-u)*1.1;/* uchburchak: ikki sherik turli tomonda, bir-biriga ham pas bera oladigan burchakda */else if(u<2.3&&e>4&&e<12&&s.lane(x,y,g.x,g.y,1-T.t)<.4)v+=.34}
/* foydalanuvchi qaragan tomonda doim bitta pas bo'lsin */if(hu&&!G.some(g=>Math.abs(wrap(g.a-ja))<.6))v+=Math.max(0,Math.cos(a-ja)-.6)*.8;
if(v>best){best=v;bx=x;by=y}};
if(p.ox!==undefined)at(p.hx+p.ox,p.hy+p.oy,-.35);at(p.hx,p.hy,0);for(let k=0;k<8;k++){const a=k*PI/4+p.i,r=k%2?2.6:4.6;at(p.hx+Math.cos(a)*r,p.hy+Math.sin(a)*r,.2)}if(M.indexOf(p)<2)for(const q of C)at(q[0],q[1],.22);
/* himoyachi soyasidan chiqish: to'pdan qaraganda yon tomonga ikki-uch qadam, pas yo'li ochiladi */{const D=hy(p.x-c.x,p.y-c.y)||1,ux=(p.x-c.x)/D,uy=(p.y-c.y)/D;for(const k of[-3.4,-1.8,1.8,3.4]){at(p.x-uy*k,p.y+ux*k,0);at(p.x-uy*k-ux*2,p.y+ux*k-uy*2,.04)}at(p.x,p.y,-.05);const D1=cl(D,4.6,10),q=burch(s,T,c,p,D1,LK,WK,.12);at(q[0],q[1],-.1);if(D>9){const q=burch(s,T,c,p,7,LK,WK,.1);at(q[0],q[1],0)}}
p.tx=bx;p.ty=by;p.ox=bx-p.hx;p.oy=by-p.hy;G.push({x:bx,y:by,a:Math.atan2(by-c.y,bx-c.x)});const far=hy(bx-p.x,by-p.y),bl=s.lane(c.x,c.y,p.x,p.y,1-T.t)>.35;p.sp=far>4.5||(pr<2.6||bl)&&far>1.2?1:far>1.6?.85:.5;
/* aldab chiqish: qo'riqchisi yaqin bo'lsa, avval to'pdan uzoqlashib ergashtiradi, keyin keskin burilib ochiladi */
if(p.ck>0){const z=(p.ck-=8/60);if(z>.75){const D=hy(p.x-c.x,p.y-c.y)||1;p.tx=cl(p.x+(p.x-c.x)/D*3+d*.8,-LK+1.2,LK-1.6);p.ty=cl(p.y+(p.y-c.y)/D*3,-WK+1,WK-1);p.sp=.72}else{if(!p.ckd){p.ckd=1;const[q,e]=s.near(O,p.x,p.y,null,true);if(q&&e<3.2&&!s.hm(q)){/* aldangan qo'riqchi bir lahza kechikadi */const m=.16+.2*s.rnd()+.25*((p.dri+p.pace)/2-q.def);if(m>0){q.lag=Math.max(q.lag||0,m);q.dT=0}}p.bst=Math.max(p.bst||0,.35);p.ckT=s.t}p.sp=1}}
else if(pr<5&&D9(p,c)<13&&p.i!==3&&s.t>(p.ckn||0)){const[q,e]=s.near(O,p.x,p.y,null,true);if(q&&e<2.6&&s.rnd()<(p.dn&&p.dn.u===2?.2:.11)){p.ck=1.35;p.ckd=0;p.ckn=s.t+3.5+s.rnd()*3}}
/* ochiq turibdi va egasi bosim ostida: qo'l ko'tarib so'raydi */if(pr<1.9&&far<1.6&&best>.9&&s.rnd()<.12)p.ask=s.t+.8}
/* uchinchi sherik: pas yo'lda ekan, pasda qatnashmayotgan sherik oldindan bo'sh joyga yuguradi */
if(fl&&b.pv_&&!b.pv_.z&&!c.gk){b.pv_.z=1;if(s.rnd()<.5*(s.sty(T).rn||1)&&!T.p.some(p=>!p.off&&p.run>0&&p!==b.pv_.p)){let m=null,mv=.75;for(const p of M){if(p===b.pv_.p||p.i===3||p.x*d>LK-5||(p.fat||0)>.75)continue;const g=bosh(s,T,p,c,LK,WK);if(g&&g[2]>mv){mv=g[2];m=p}}if(m)go(s,m,"deep",1.1+s.rnd()*.4,1)}}
if(fl||c.gk||s.phase!=="play"||b.held)return;const rn=s.sty(T).rn||1,run=T.p.filter(p=>!p.off&&p.run>0&&p.rt!=="short").length;
/* devorcha: pas berib, o'zi oldinga yuguradi */
const w=s.wl_&&s.t-s.wl_.t<1.2?s.wl_:null,pv=b.pv_;if(pv&&pv.p.t===T.t&&pv.p!==c0&&!pv.p.off&&s.t-pv.t<.9&&!pv.u&&pv.p.run<=0&&!(w&&w.p===pv.p)){pv.u=1;const p=pv.p,o=s.near(O,p.x+d*4,p.y,null,true)[1];if(p.i!==3||c.x*d>4){const g=o>2?[0,0,1]:bosh(s,T,p,c,LK,WK);if(g&&g[2]>.5&&s.rnd()<(hu?.85:.7)*rn)go(s,p,Math.abs(p.y)>6&&s.rnd()<.5?"diag":"deep",1.1+s.rnd()*.5,1)}}
if(s.rnd()>.42*rn)return;
/* bosim: yaqin sherik oyoqqa keladi, faqat boshqa ochiq pas bo'lmasa */
if(pr<1.9&&!M.some(p=>hy(p.x-c.x,p.y-c.y)<11&&s.near(O,p.x,p.y)[1]>2.4&&s.lane(c.x,c.y,p.x,p.y,1-T.t)<.3)){const p=M.filter(p=>hy(p.x-c.x,p.y-c.y)>5.5)[0];if(p){go(s,p,"short",.8,1);return}}
/* orqaga yugurish: qo'riqchisi to'pga qarab qolgan yoki oldi bo'sh sherik tanlanadi */
if(run>1||Math.cos(c.f)*d<-.3)return;let m=null,mv=.55;for(const p of M){if(p.i===3&&(c.x*d<2||p.x*d<-6))continue;if(p.x*d>LK-5)continue;const[q,D]=s.near(O,p.x,p.y,null,true),fr=s.near(O,p.x+d*4.5,p.y*.85,null,true)[1],away=q?Math.cos(wrap(Math.atan2(p.y-q.y,p.x-q.x)-q.f)):1;
if(T.p.some(z=>z!==p&&z!==c0&&!z.off&&z.run>0&&hy(z.x-p.x,z.y-p.y)<6))continue;
const v=Math.min(fr,4)*.22+(q&&D<3?(away<.1?.35:0)+((q.x-p.x)*d<.4?.3:0):.2)-s.lane(b.x,b.y,p.x+d*4.5,p.y*.85,1-T.t)*.6-Math.max(0,hy(p.x-c.x,p.y-c.y)-14)*.08+s.rnd()*.3-(p.fat||0)*.4;if(v>mv){mv=v;m=p}}
if(m)go(s,m,m.i===9||m.i===3||Math.abs(m.y)<4?"deep":"diag",.9+s.rnd()*.8,1)}
/* himoya: qanotlar ham odam oladi, to'p ortida qolganlar darvoza tomonga yugurib qaytadi */
export function qayt(s,T,LK,WK){const b=s.b,O=s.T[1-T.t],c=b.own&&b.own.t!==T.t?b.own:null,d=T.dir,gx=-d*LK;if(s.phase!=="play"||b.held)return;const D=T.p.filter(p=>!p.off&&!p.gk),k=s.hu(T.t)?.8:lerp(.3,1,s.diff);
const tk=new Set(D.map(p=>p.mk).filter(Boolean)),F=D.filter(p=>!p.prs&&!p.mk&&!s.hm(p)),A=O.p.filter(q=>!q.off&&!q.gk&&q!==c&&!tk.has(q)).sort((a,e)=>hy(gx-a.x,a.y)-hy(gx-e.x,e.y));
for(const q of A){if(!F.length)break;if(hy(gx-q.x,q.y)>26)continue;F.sort((a,e)=>hy(a.x-q.x,a.y-q.y)-hy(e.x-q.x,e.y-q.y));const p=F[0];if(hy(p.x-q.x,p.y-q.y)>14)continue;F.shift();const a=Math.atan2(-q.y,gx-q.x),dg=hy(gx-q.x,q.y),r=cl(dg*.09,1,2.4);p.tx=lerp(p.hx,q.x+q.vx*.25+Math.cos(a)*r,.62*k);p.ty=lerp(p.hy,q.y+q.vy*.25+Math.sin(a)*r,.62*k);p.mk=q;p.trk=q.run>0?1:0;p.sp=q.run>0?1:hy(p.tx-p.x,p.ty-p.y)>3?.95:.6}
for(const p of D)if(p.prs!==1&&(p.x-b.x)*d>.5&&b.x*d<8&&hy(p.tx-p.x,p.ty-p.y)>1.5)p.sp=Math.max(p.sp,lerp(.8,1,k))}
