import{PH,HOT,STL,GOL,BIZ,NOM,BG,RG,parts}from"./phrases.js";
/* Jonli sharhlovchi: o'yin hodisalarini kuzatadi, muhimligiga qarab gapiradi.
   Muhimlik: 1 oddiy o'yin, 2 qiziqarli, 3 xavfli, 4 hal qiluvchi, 5 gol.
   H: zo'riqish (0..1). Hujum darvozaga yaqinlashgani sari o'sadi: gaplar orasidagi jimlik qisqaradi, ovoz tezlashadi va balandlashadi, sokin gaplar aytilmaydi */
const cl=(v,a=0,b=1)=>v<a?a:v>b?b:v;export const sur=n=>String(n||"").replace(/^(\S{1,4}\.\s*)+/,"").trim();
export class Comm{
constructor(o){Object.assign(this,o);/* sim, my, opp, me, out(line) */this.t=0;this.end=0;this.pr=0;this.q=[];this.gap=1;this.bag={};this.cool={};this.own=null;this.chain=0;this.m=new Set;this.lt=-9;this.sh=null;this.first=true;this.H=0;this.L=o.sim.cage?21:52.5;this.W=o.sim.cage?12.5:34;/* nomi yozib olinmagan jamoalar (do'stlar xonasi) umumiy so'z bilan aytiladi */const k=n=>typeof window!=="undefined"&&window.__kop?window.__kop(n):n!=="Biz"&&n!==RG;this.nmd=[BIZ.includes(this.my)||NOM.includes(this.my),k(this.opp)];if(!this.nmd[0])this.my=BG[0];if(!this.nmd[1])this.opp=RG}
nm(p){return p?p.me?this.me:sur(p.n):""}
/* jamoa nomi: B, R doim nomi. b: ko'proq "Bizning yigitlar", r: ko'proq nomi, ba'zan "Raqib" */
tn(c){const q=Math.random();return c==="B"||c==="b"&&q>.7?this.my:c==="b"?BG[q<.45?0:1]:c==="r"&&q<.25?RG:this.opp}
/* variant tanlash: hammasi aytilmaguncha takrorlanmaydi */
pick(k,a,p){let B=this.bag[k];if(!B||!B.length){B=a.map((_,i)=>i).sort(()=>Math.random()-.5);if(B.length>1&&B[0]===this["z"+k])B.push(B.shift());this.bag[k]=B}let j=0;if(!p){j=B.findIndex(i=>!a[i].includes("{p}"));if(j<0){const f=a.findIndex(s=>!s.includes("{p}"));if(f>=0)return f;j=0}}const i=B.splice(j,1)[0];return this["z"+k]=i}
line(k,v={}){const a=PH[k];if(!a)return null;const s=a[v.i??this.pick(k,a,v.p)],st=STL[k]??0,W=c=>v[c]&&v[c].me?null:sur(v[c]&&v[c].n);
const J={},j=c=>J[c]=J[c]||this.tn(c),jt=/[bBrR]/;const txt=s.replace(/GOL\d+/,x=>GOL[x][0]).replace(/\{(\w)\}/g,(_,c)=>jt.test(c)?j(c):this.nm(v[c]));if(/\{[bBrR]\}/.test(s))this.jt=this.t;const P=parts(s).map(([c,t])=>c==="p"||c==="a"?["n",W(c)]:jt.test(c)?["j",j(c),/b/i.test(c)?0:1]:[c,t]);
/* gol urganning ismi ikki marta hayqiriladi */if(st===3&&v.p)P.push(["n",W("p")]);return{k,txt,p:v.p,st,H:this.H,hot:HOT.test(k),parts:P}}
/* navbat: muhimroq gap oddiysini to'xtatadi, q bo'lsa kutib turadi */
say(k,v,pr=1,{q=0,cd=0,gap=0}={}){if(cd&&this.t<(this.cool[k]||0))return false;if(this.t<this.end+(pr===1?this.gap+gap:pr===2?this.gap*.4:0)){if(q){if(this.q.length<4)this.q.push({k,v,pr,x:this.t+q});return true}if(pr<this.pr+1||pr<2)return false;/* aytilayotgan gapga oz qolgan bo'lsa, tugashini kutadi */const r=this.end-this.t,m=pr<3?1.7:pr<4?1.5:pr<5?.7:.25;if(r>0&&r<m){this.q=this.q.filter(x=>x.z!==1);this.q.unshift({k,v,pr,z:1,x:this.t+r+.4});if(cd)this.cool[k]=this.t+cd;return true}if(pr<3)return false}
if(cd)this.cool[k]=this.t+cd;return this.speak(this.line(k,v),pr)}
speak(l,pr){if(!l)return false;this.pr=pr;const d=this.out(l,pr)||0;this.end=this.t+Math.max(d,.6+l.txt.length*.035);this.gap=(.5+Math.random()*1.6)*(1-.65*this.H);return true}
score(){const s=this.sim.T.map(T=>T.score),a=Math.max(...s),b=Math.min(...s);if(a>7)return;const w=s[0]===s[1]?"":s[0]>s[1]?this.my:this.opp,W=PH.ahead[0].slice(3);this.q.push({raw:{k:"score",txt:`Hisob ${s[0]}:${s[1]}!${w?` ${w}${W}`:""}`,st:1,H:0,hot:true,q:w?1:0,parts:[["g",`sc${a}${b}`],...(w?[["j",w,s[0]>s[1]?0:1],...parts(W)]:[])]},pr:4,x:this.t+16})}
/* qolgan vaqt, soniya */
get left(){const s=this.sim;return s.gold||s.so||!(s.half>=60)?1e9:s.half-s.ht}
tick(dt,quiet){this.t+=dt;const s=this.sim,b=s.b,L=this.L,W=this.W;if(this.t>=this.end+.08&&this.q.length){const n=this.q.shift();if(n.x>this.t)n.raw?this.speak(n.raw.q&&this.t-(this.jt??-9)<5?/* nomi hozirgina aytildi */{...n.raw,txt:n.raw.txt.split("! ")[0]+"!",parts:n.raw.parts.slice(0,1)}:n.raw,n.pr):this.speak(this.line(n.k,n.v),n.pr);return}
if(this.t>this.end)this.pr=0;if(quiet||s.phase!=="play"){this.H*=1-Math.min(1,dt*.5);return}
const o=b.own,A=s.T[0].score,B=s.T[1].score,left=this.left;let h=0;
if(o!==this.own){if(o){if(this.lo&&this.lo.t!==o.t){if(!b.held&&this.t-this.lt>1&&this.t-(this.sh||-9)>1.5)this.say("inter",{p:o},2,{cd:7});this.chain=0;this.wt=this.t;this.wx=b.x*s.T[o.t].dir;this.lv=0}else if(this.lo&&this.lo!==o)this.chain++;this.lo=o;this.ot=this.t;this.bx=0}this.own=o}
if(o&&!b.held){const T=s.T[1-o.t],d=s.T[o.t].dir,x=b.x*d,v=Math.hypot(o.vx,o.vy),g=T.p[0],box=x>L*.56&&Math.abs(b.y)<W*.62,fr=!T.p.some(q=>!q.gk&&!q.off&&(q.x-o.x)*d>-.4&&Math.abs(q.y-o.y)<L*.12);
h=cl((x+L*.15)/L)*.75+(v>5?.1:0)+(box&&fr?.3:0);
if(box&&!this.bx&&x<L*.93){this.bx=1;this.say(fr&&g?"one":"box",{p:o},3,{cd:fr?8:6})}
else if(this.wx!==undefined&&this.wx<-L*.1&&x>L*.25&&this.t-this.wt<5){this.wx=undefined;this.say(o.t?"defend":"counter",{},2,{cd:14})}
else if(o.cue==="chest"&&this.say("chest",{p:o},2,{cd:45}));
else if(this.chain>=4){this.chain=0;o.t||this.say("combo",{},2,{cd:16})}
else if(Math.abs(b.y)>W*.72&&x>L*.3&&v>5)this.say("wing",{p:o},2,{cd:14});
else if(x>L*.3&&!this.lv){this.lv=1;this.say(o.t?"defend":"attack",{},2,{cd:9})}
else if(v>6.6&&this.t-this.ot>.8)this.say("run",{p:o},1,{cd:10});
else if(this.H<.55&&this.t-this.ot>.9&&this.t-(this.jt??-9)>10&&this.say(o.t?"ballo":"ball",{},1,{cd:15,gap:.3}));
else if(this.H<.5&&this.t-this.ot>1.1)this.say("onball",{p:o},1,{cd:7,gap:.5})}
/* vaqt va hisob */
if(left<25&&Math.abs(A-B)<2||s.gold)h+=.25;if(this.t-(this.sh??-9)<1.5)h=1;h=cl(h);this.H+=(h-this.H)*Math.min(1,dt*(h>this.H?3:.9));
const once=(k,c,f)=>{if(c&&!this.m.has(k)&&this.pr<3&&this.t>this.end){this.m.add(k);f()}};
if(s.half>=120)once("last",left<60&&left>35,()=>this.say(A===B?"last":A>B?"lastw":"lastl",{},3));once("sec",left<13&&left>3&&Math.abs(A-B)<2,()=>this.say("sec",{},3));
if(this.t>this.end+2.2){const me=s.T[0].p.find(p=>p.me&&!p.off),c=[];if(s.ht>35&&!A&&!B)c.push(["nil",{},45]);if(A+B>4)c.push(["many",{},90]);if(A>B&&s.ht>30)c.push(["midw",{},70]);if(B>A&&s.ht>30)c.push(["midl",{},70]);if(me&&me.st<.3)c.push(["tired",{p:me},60]);c.push(["mid",{},20]);const z=c.filter(x=>!(this.t<(this.cool[x[0]]||0)))[0];z&&this.say(z[0],z[1],1,{cd:z[2]})}}
walk(){this.first=2;this.say("intro",{},4);this.nmd[0]&&this.nmd[1]&&this.q.push({k:"teams",v:{},pr:4,x:this.t+12})}
/* ko'cha hodisalari: match3d buni ev dan oldin chaqiradi */
sev(e){switch(e.k){case"organ":this.say({g:"orgg",f:"orgf",q:"orgq"}[e.w],{},3,{q:6});break;case"panna":this.say("panna",{p:e.p},4,{cd:5});break;case"dwall":this.say("dwall",{p:e.p},3,{cd:12});break;case"olov":this.say(e.t?"olovo":"olov",{},4,{q:2.5});break;case"oltin":this.q.length=0;this.say("oltin",{},5,{q:3});break}}
ev(e){const s=this.sim,b=s.b,p=e.p,L=this.L;switch(e.k){
case"so":if(e.ok){this.pn=0;this.say("sogoal",{},5,{q:1})}else if(this.pn){this.pn=0;this.say("penmiss",{},5,{q:1})}if(e.w)this.q.push({k:e.w===1?"sowin":"solose",v:{},pr:5,x:this.t+9});break;
case"cut":this.lo=this.own=null;this.chain=0;if(e.type==="kickoff"){if(this.first===2){this.first=false;this.q=this.q.filter(x=>x.k==="teams");this.say("start",{},4,{q:4})}else if(this.first){this.first=false;this.say("intro",{},4);this.nmd[0]&&this.nmd[1]&&this.q.push({k:"teams",v:{},pr:4,x:this.t+10})}else this.say("restart",{},2,{q:2.5,cd:20})}
else if(e.type==="kick")this.say(e.team===1?"fko":"fk",{},2,{q:3,cd:8});else if(e.type==="pen"){this.pn=this.t;if(s.so)break;this.say("pentk",{p},4,{q:5})}break;
case"kick":{const x=p.x*s.T[p.t].dir;if(e.thr&&x>-L*.2)this.say("thr",{p},2,{cd:10});else if(e.kind==="long"){if(x>L*.4&&Math.abs(p.y)>this.W*.45)this.say("cross",{p},3,{cd:6});else if(x<-L*.6&&!p.gk&&e.pw>.6)this.say("clear",{p},2,{cd:8});else this.say("long",{p},1,{cd:6})}else if(e.kind==="pass"&&this.H<.7)this.say("pass",{p},1,{cd:2.5});break}
case"head":this.say("hdpass",{p},1,{cd:8});break;
case"shot":{this.sh=this.t;this.ls=e;if(this.pn&&this.t-this.pn<14)break;const f=L*.62,k=e.sk==="bike"||e.sk==="dhead"||e.sk==="volley"?e.sk:e.head?"head":e.sk==="chip"||e.sk==="fin"||e.sk==="power"?e.sk:e.D>f?"far":e.D<L*.3?"close":"shot";this.say(e.D>f*1.1&&k==="power"?"far":k,{p},3);break}
case"save":{if(this.pn&&this.t-this.pn<14){this.pn=0;this.say("penmiss",{},5)}else this.say(p.t&&Math.random()<.4?"saveo":!p.t&&Math.random()<.6?"savem":e.hold?"hold":"save",{p},4,{q:1.6});break}
case"claim":if(this.t-(this.sh??-9)>2)this.say("claim",{p},1,{cd:14});break;
case"post":this.say("post",{},5,{q:1.5});break;
case"block":if(this.t-(this.sh??-9)<1.2)this.say("block",{p},4,{q:1.5});else this.say("defl",{p},2,{cd:7});break;
case"out":if(e.shot){if(this.pn&&this.t-this.pn<14){this.pn=0;this.say("penmiss",{},5);break}this.say(b.h>2.3&&e.D<9?"over":e.D<6.5?"near":"wide",{},4,{q:1.6})}break;
case"line":this.say("block",{p},4,{q:1.5});break;
case"defl":this.say("defl",{p},3,{cd:5});break;
case"stmb":this.say("bump",{},1,{cd:9});break;
case"tackle":this.lt=this.t;{const sl=p.act==="slide";if(e.c&&e.c.me&&Math.random()<.5)this.say("tackme",{p:e.c},2,{cd:6});else this.say(e.duel?"duel":sl?"slide":"tack",{p},2,{cd:4})}break;
case"bump":this.say("bump",{},1,{cd:11});break;
case"feint":this.say({roll:"croq",chop:"cut",heel:"knock"}[e.kind]||e.kind,{p},2,{cd:6});break;
case"foul":this.q.length=0;if(e.pen)this.say("pen",{},5);else this.say("foul",{p},3);break;
case"full":{this.q.length=0;const[A,B]=s.T.map(T=>T.score);if(A===B&&this.ko)break;this.say(A>B?"win":A<B?"lose":"draw",{},5,{q:7});break}
case"goal":this.goal(e);break}}
goal(e){const s=this.sim,p=e.p,t=e.t,A=s.T[t].score,B=s.T[1-t].score,z=this.ls,pn=this.pn&&this.t-this.pn<14,lt=this.left<16&&Math.abs(A-B)<2;this.q.length=0;this.pr=0;this.pn=0;const Q=(k,v)=>this.q.push({k,v,pr:4,x:this.t+16});
if(e.og)this.say("og",{},6);else this.say(t?"goalop":s.gold?"ggold":lt?"glate":e.x2?"gfire":p.me?"goalme":"goal",{p},6);if(s.gold)return;
/* ko'pi bilan ikkita izoh va hisob */
if(!e.og&&!t){const fr=z&&this.t-this.sh<4&&z.p===p,k=pn?"gpen":fr?z.sk==="bike"?"gbike":z.sk==="volley"?"gvol":z.sk==="chip"?"gchip":z.fk?"gfk":z.head?"ghead":z.D>this.L*.66?"gfar":0:0;k&&Q(k);p.goals>1&&Q(p.goals===2?"g2":p.goals===3?"g3":"g4",{p});e.as&&!pn&&Q("ast",{p,a:e.as})}
if(A===B)Q(t?"eqo":"eq");else if(A+B===1)Q(t?"openo":"open");else Q((A===B+1?"lead":A>B?"more":"less")+(t?"o":""));if(this.q.length>2)this.q.splice(1,this.q.length-2);this.score()}
replay(){this.q=this.q.filter(x=>x.raw);this.say("replay",{},2,{q:2})}
enter(){this.say("sub",{},3,{q:4,cd:20})}
}
