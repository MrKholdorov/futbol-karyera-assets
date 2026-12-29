/* Ko'cha futboli: to'psiz o'yin. Sheriklar bir-biriga xalal bermay ochiladi, vaziyatga qarab yuguradi, to'p yo'qolganda darhol qaytadi.
   s: simulyator (Kocha), T: jamoa. Hammasi asl hisob, animatsiyaga tegmaydi. */
const cl=(v,a=0,b=1)=>v<a?a:v>b?b:v,hy=Math.hypot,PI=Math.PI,wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),lerp=(a,b,t)=>a+(b-a)*t;
const go=(s,p,rt,t,ask)=>{p.run=t;p.rt=rt;p.rj=0;if(ask)p.ask=s.t+Math.min(t,1)};
export function ochil(s,T,LK,WK){const b=s.b,c=b.own,d=T.dir,O=s.T[1-T.t],on=c&&c.t===T.t,M=[];
for(const p of T.p){p.jk=0;if(p.off||p.gk||p===c)continue;p.tx=p.hx;p.ty=p.hy;p.sp=.7;if(p.stay)continue;
if(p.run>0){p.sp=1;if(p.rt==="short"&&c){const D=hy(p.x-c.x,p.y-c.y)||1;p.tx=c.x+(p.x-c.x)/D*4.5;p.ty=c.y+(p.y-c.y)/D*4.5;if(D<5)p.run=0}
else{/* yo'lida himoyachi tursa, uning yonidagi bo'sh tomonga buriladi */p.tx=p.x+d*7;p.ty=p.rt==="diag"?lerp(p.y,-Math.sign(p.y||1)*2.4,.6):p.y*.9;const[q,D]=s.near(O,p.x+d*2,p.y,null,true);if(q&&D<1.7)p.ty+=(p.y>=q.y?1:-1)*2.6;if(p.x*d>LK-3.2)p.run=0}
p.tx=cl(p.tx,-LK+1,LK-2);p.ty=cl(p.ty,-WK+1,WK-1);continue}
if(on)M.push(p)}
if(!on)return;
/* eng qulay nuqtalar navbat bilan bo'linadi: keyingi sherik oldingisining joyiga ham, pas yo'nalishiga ham kelmaydi */
const G=[],hu=s.hu(T.t),ja=c.f;M.sort((a,e)=>hy(a.x-c.x,a.y-c.y)-hy(e.x-c.x,e.y-c.y));
const pr=s.press(c),C=[];for(const r of pr<2.4?[5,7.5]:[6.5,9.5])for(let k=0;k<8;k++)C.push([c.x+Math.cos(k*PI/4)*r,c.y+Math.sin(k*PI/4)*r]);
for(const p of T.p)if(p.run>0&&p!==c&&!p.off&&!p.gk)G.push({x:p.x+p.vx*.6,y:p.y+p.vy*.6,a:Math.atan2(p.y-c.y,p.x-c.x)});
for(const p of M){let best=-9,bx=p.hx,by=p.hy;const at=(x,y,w)=>{x=cl(x,-LK+1.4,LK-2);y=cl(y,-WK+1.2,WK-1.2);const D=hy(x-c.x,y-c.y);if(D<3.6)return;const go_=hy(x-p.x,y-p.y),o=s.near(O,x,y)[1],a=Math.atan2(y-c.y,x-c.x);
const L=s.lane(c.x,c.y,x,y,1-T.t);let v=Math.min(o,4)*.42-L*1.9+(L<.3&&o>2&&D<14?.45:0)-Math.abs(D-8)*.05+s.xg(x,y,d)*1.3-w-Math.max(0,go_-4)*.09-hy(x-p.hx,y-p.hy)*.035;
if(p.i===3&&(x-c.x)*d>1)v-=.9;for(const g of G){const e=hy(g.x-x,g.y-y),u=Math.abs(wrap(g.a-a));if(e<6)v-=(6-e)*.36;if(u<.6)v-=(.6-u)*1.1}
/* foydalanuvchi qaragan tomonda doim bitta pas bo'lsin */if(hu&&!G.some(g=>Math.abs(wrap(g.a-ja))<.6))v+=Math.max(0,Math.cos(a-ja)-.6)*.8;
if(v>best){best=v;bx=x;by=y}};
if(p.ox!==undefined)at(p.hx+p.ox,p.hy+p.oy,-.35);at(p.hx,p.hy,0);for(let k=0;k<8;k++){const a=k*PI/4+p.i,r=k%2?2.6:4.6;at(p.hx+Math.cos(a)*r,p.hy+Math.sin(a)*r,.2)}if(M.indexOf(p)<2)for(const q of C)at(q[0],q[1],.22);
p.tx=bx;p.ty=by;p.ox=bx-p.hx;p.oy=by-p.hy;G.push({x:bx,y:by,a:Math.atan2(by-c.y,bx-c.x)});const far=hy(bx-p.x,by-p.y);p.sp=far>4.5||pr<1.8&&far>2?1:far>2?.8:.5;
/* ochiq turibdi va egasi bosim ostida: qo'l ko'tarib so'raydi */if(pr<1.9&&far<1.6&&best>.9&&s.rnd()<.12)p.ask=s.t+.8}
if(c.gk||s.phase!=="play"||b.held)return;const rn=s.sty(T).rn||1,run=T.p.filter(p=>!p.off&&p.run>0&&p.rt!=="short").length;
/* devorcha: pas berib, o'zi oldinga yuguradi */
const w=s.wl_&&s.t-s.wl_.t<1.2?s.wl_:null,pv=b.pv_;if(pv&&pv.p.t===T.t&&pv.p!==c&&!pv.p.off&&s.t-pv.t<.9&&!pv.u&&pv.p.run<=0&&!(w&&w.p===pv.p)){pv.u=1;const p=pv.p,o=s.near(O,p.x+d*4,p.y,null,true)[1];if(p.i!==3||c.x*d>4)if(o>2&&s.rnd()<.62*rn)go(s,p,Math.abs(p.y)>6&&s.rnd()<.5?"diag":"deep",1+s.rnd()*.5,1)}
if(s.rnd()>.42*rn)return;
/* bosim: yaqin sherik oyoqqa keladi, faqat boshqa ochiq pas bo'lmasa */
if(pr<1.9&&!M.some(p=>hy(p.x-c.x,p.y-c.y)<11&&s.near(O,p.x,p.y)[1]>2.4&&s.lane(c.x,c.y,p.x,p.y,1-T.t)<.3)){const p=M.filter(p=>hy(p.x-c.x,p.y-c.y)>5.5)[0];if(p){go(s,p,"short",.8,1);return}}
/* orqaga yugurish: qo'riqchisi to'pga qarab qolgan yoki oldi bo'sh sherik tanlanadi */
if(run>1||Math.cos(c.f)*d<-.3)return;let m=null,mv=.55;for(const p of M){if(p.i===3&&(c.x*d<2||p.x*d<-6))continue;if(p.x*d>LK-5)continue;const[q,D]=s.near(O,p.x,p.y,null,true),fr=s.near(O,p.x+d*4.5,p.y*.85,null,true)[1],away=q?Math.cos(wrap(Math.atan2(p.y-q.y,p.x-q.x)-q.f)):1;
if(T.p.some(z=>z!==p&&z!==c&&!z.off&&z.run>0&&hy(z.x-p.x,z.y-p.y)<6))continue;
const v=Math.min(fr,4)*.22+(q&&D<3?(away<.1?.35:0)+((q.x-p.x)*d<.4?.3:0):.2)-s.lane(b.x,b.y,p.x+d*4.5,p.y*.85,1-T.t)*.6-Math.max(0,hy(p.x-c.x,p.y-c.y)-14)*.08+s.rnd()*.3-(p.fat||0)*.4;if(v>mv){mv=v;m=p}}
if(m)go(s,m,m.i===9||m.i===3||Math.abs(m.y)<4?"deep":"diag",.9+s.rnd()*.8,1)}
/* himoya: qanotlar ham odam oladi, to'p ortida qolganlar darvoza tomonga yugurib qaytadi */
export function qayt(s,T,LK,WK){const b=s.b,O=s.T[1-T.t],c=b.own&&b.own.t!==T.t?b.own:null,d=T.dir,gx=-d*LK;if(s.phase!=="play"||b.held)return;const D=T.p.filter(p=>!p.off&&!p.gk),k=s.hu(T.t)?.8:lerp(.3,1,s.diff);
const tk=new Set(D.map(p=>p.mk).filter(Boolean)),F=D.filter(p=>!p.prs&&!p.mk&&!s.hm(p)),A=O.p.filter(q=>!q.off&&!q.gk&&q!==c&&!tk.has(q)).sort((a,e)=>hy(gx-a.x,a.y)-hy(gx-e.x,e.y));
for(const q of A){if(!F.length)break;if(hy(gx-q.x,q.y)>26)continue;F.sort((a,e)=>hy(a.x-q.x,a.y-q.y)-hy(e.x-q.x,e.y-q.y));const p=F[0];if(hy(p.x-q.x,p.y-q.y)>14)continue;F.shift();const a=Math.atan2(-q.y,gx-q.x),dg=hy(gx-q.x,q.y),r=cl(dg*.09,1,2.4);p.tx=lerp(p.hx,q.x+q.vx*.25+Math.cos(a)*r,.62*k);p.ty=lerp(p.hy,q.y+q.vy*.25+Math.sin(a)*r,.62*k);p.mk=q;p.trk=q.run>0?1:0;p.sp=q.run>0?1:hy(p.tx-p.x,p.ty-p.y)>3?.95:.6}
for(const p of D)if(p.prs!==1&&(p.x-b.x)*d>.5&&b.x*d<8&&hy(p.tx-p.x,p.ty-p.y)>1.5)p.sp=Math.max(p.sp,lerp(.8,1,k))}
