import{PH,HOT,parts}from"./phrases.js";
/* Jonli sharhlovchi: o'yin hodisalarini kuzatadi, muhimligiga qarab gapiradi.
   Muhimlik: 1 oddiy o'yin, 2 qiziqarli, 3 xavfli, 4 hal qiluvchi, 5 gol */
const L=52.5,W=34;export const sur=n=>String(n||"").replace(/^(\S{1,4}\.\s*)+/,"").trim();
export class Comm{
constructor(o){Object.assign(this,o);/* sim, my, opp, me, out(line) */this.t=0;this.end=0;this.pr=0;this.q=[];this.gap=1;this.last={};this.cool={};this.own=null;this.chain=0;this.m=new Set;this.lt=-9;this.sh=null;this.first=true;this.adv=0}
nm(p){return p?p.me?this.me:sur(p.n):""}
tm(t){return t?this.opp:this.my}
line(k,v={}){let a=PH[k];if(!a)return null;let i=v.i??(Math.random()*a.length|0);if(v.i==null&&a.length>1&&i===this.last[k])i=(i+1)%a.length;if(this.sim.cage&&v.i==null){const o=a.map((_,j)=>j).filter(j=>!/stadion|tribuna|katta futbol/i.test(a[j]));if(o.length&&!o.includes(i))i=o[Math.random()*o.length|0]}if(!v.p&&v.i==null){const f=a.findIndex(s=>!s.includes("{p}"));if(a[i].includes("{p}")&&f>=0)i=f}this.last[k]=i;const s=a[i].split("|")[0],sc=this.sim.T.map(T=>T.score);
const txt=s.replace(/\{(\w)\}/g,(_,c)=>c==="p"?this.nm(v.p):c==="a"?this.nm(v.a):c==="t"?this.tm(v.t):c==="m"?this.my:c==="o"?this.opp:c==="s"?`${sc[0]}:${sc[1]}`:"");return{k,txt,p:v.p,hot:HOT.test(k),parts:parts(a[i]).map(([c,t])=>c==="p"||c==="a"?["n",v[c]&&v[c].me?null:sur(v[c]&&v[c].n)]:c==="t"?["t",this.tm(v.t)]:c==="m"?["t",this.my]:c==="o"?["t",this.opp]:[c,t])}}
/* navbat: muhimroq gap oddiysini to'xtatadi, q bo'lsa kutib turadi */
say(k,v,pr=1,{q=0,cd=0,gap=0}={}){if(cd&&this.t<(this.cool[k]||0))return false;if(this.t<this.end+(pr===1?this.gap+gap:0)){if(q){if(this.q.length<4)this.q.push({k,v,pr,x:this.t+q});return true}if(!(pr>this.pr&&pr>1))return false;if(pr<this.pr+1)return false}
if(cd)this.cool[k]=this.t+cd;return this.speak(this.line(k,v),pr)}
speak(l,pr){if(!l)return false;this.pr=pr;const d=this.out(l,pr)||0;this.end=this.t+Math.max(d,.75+l.txt.length*.042);this.gap=.5+Math.random()*1.5;return true}
score(){const s=this.sim.T.map(T=>T.score),a=Math.max(...s),b=Math.min(...s);if(a>7)return;this.q.push({raw:{k:"score",txt:`Hisob ${s[0]}:${s[1]}${a===b?", durang":`, ${this.tm(s[0]>s[1]?0:1)} oldinda`}.`,parts:a===b?[["g",`sc${a}${b}`]]:[["g",`sc${a}${b}`],["t",this.tm(s[0]>s[1]?0:1)],["g","ahead"]]},pr:4,x:this.t+12})}
tick(dt,quiet){this.t+=dt;const s=this.sim,b=s.b;if(this.t>=this.end+.1&&this.q.length){const n=this.q.shift();if(n.x>this.t)n.raw?this.speak(n.raw,n.pr):this.speak(this.line(n.k,n.v),n.pr);return}
if(this.t>this.end)this.pr=0;if(quiet||s.phase!=="play")return;
const o=b.own;if(o!==this.own){const p=this.own;if(o){if(this.lo&&this.lo.t!==o.t){if(!b.held&&this.t-this.lt>1&&this.t-(this.sh||-9)>1.5)this.say("inter",{p:o},2,{cd:8});this.chain=0;this.adv=0;this.wt=this.t;this.wx=b.x*s.T[o.t].dir}else if(this.lo&&this.lo!==o)this.chain++;this.lo=o;this.ot=this.t;this.bx=0}this.own=o}
if(o&&!b.held){const d=s.T[o.t].dir,x=b.x*d,v=Math.hypot(o.vx,o.vy);
if(x>L-16.5&&Math.abs(b.y)<17&&!this.bx){this.bx=1;const g=s.T[1-o.t].p[0],fr=!s.T[1-o.t].p.some(q=>!q.gk&&!q.off&&(q.x-o.x)*d>-.5&&Math.abs(q.y-o.y)<6);this.say(fr&&g?"one":"box",{p:o},3,{cd:fr?6:7})}
else if(this.wx!==undefined&&this.wx<0&&x>12&&this.t-this.wt<6){this.wx=undefined;this.say("counter",{t:o.t},2,{cd:22})}
else if(o.cue==="chest"&&this.say("chest",{p:o},2,{cd:30}));
else if(this.chain>=6){this.chain=0;this.say("combo",{},2,{cd:15})}
else if(Math.abs(b.y)>W-9&&x>14&&v>6)this.say("wing",{p:o},2,{cd:14});
else if(v>7.6&&this.t-this.ot>1.1)this.say("run",{p:o},1,{cd:11});
else if(x>22&&this.t-this.ot<.2)this.say("attack",{t:o.t},1,{cd:16});
else if(this.t-this.ot>1.3)this.say("onball",{p:o},1,{cd:9,gap:.8})}
/* vaqt va hisob */
const m=s.min,A=s.T[0].score,B=s.T[1].score,once=(k,c,f)=>{if(c&&!this.m.has(k)&&this.pr<2&&this.t>this.end){this.m.add(k);f()}};
once("m30",m>=30&&m<40,()=>this.say("m30",{},2));once("m60",m>=60&&m<70,()=>this.say("m60",{},2));once("m75",m>=75&&m<82,()=>this.say("m75",{},2));
once("m85",m>=85&&m<90,()=>this.say(A===B?"m85d":A>B?"m85w":"m85l",{},3));once("add",s.hf===2&&s.ht>s.half,()=>this.say("add",{},3));
if(this.t>this.end+3.2){const P=s.T[0].s.poss,Q=s.T[1].s.poss,r=P/(P+Q||1),me=s.T[0].p.find(p=>p.me&&!p.off),c=[];if(m>15&&(r>.6||r<.4))c.push(["poss",{t:r>.5?0:1},40]);if(m>25&&!A&&!B)c.push(["nil",{},50]);if(A+B>3)c.push(["many",{},60]);if(me&&me.st<.3&&m>55)c.push(["tired",{p:me},60]);c.push(["mid",{},22]);const z=c.filter(x=>!(this.t<(this.cool[x[0]]||0)))[0];z&&this.say(z[0],z[1],1,{cd:z[2]})}}
walk(c){this.first=2;if(c){this.say(c,{},4);this.q.push({k:"intro",pr:4,x:this.t+9})}else this.say("intro",{},4);this.q.push({k:"walk",pr:4,x:this.t+9})}
ev(e){const s=this.sim,b=s.b,p=e.p;switch(e.k){
case"so":if(e.ok){this.pn=0;this.say("sogoal",{},5,{q:1})}else if(this.pn){this.pn=0;this.say("penmiss",{},5,{q:1})}if(e.w)this.q.push({k:e.w===1?"sowin":"solose",v:{},pr:5,x:this.t+9});break;
case"cut":this.lo=this.own=null;this.chain=0;if(e.type==="kickoff"){if(this.first===2){this.first=false;this.q.length=0;this.say("start",{},4,{q:4})}else if(this.first){this.first=false;this.say("intro",{},4);this.q.push({k:"start",pr:4,x:this.t+9})}else if(s.hf>2&&this.et!==s.hf){this.et=s.hf;this.h2=0;this.q.length=0;this.say(s.hf===3?"et1":"et2",{},4,{q:4})}else if(this.h2){this.h2=0;this.say("start2",{},4,{q:4})}else this.say("restart",{},2,{q:2.5})}
else if(e.type==="corner")this.say("corner",{t:e.team},3,{q:2.5});else if(e.type==="goalkick")this.say("gk",{},1,{q:1.2,cd:14});else if(e.type==="throw")this.say("throw",{},1,{cd:9});
else if(e.type==="kick"){const D=Math.hypot(L*s.T[e.team].dir-s.set.x,s.set.y);this.say(D<28?"fkd":"fk",{t:e.team},D<28?3:2,{q:3,cd:3})}else if(e.type==="pen"){this.pn=this.t;if(s.so)break;this.say("pentk",{p},4,{q:5})}break;
case"kick":{const T=s.T[p.t],x=p.x*T.dir;if(e.thr&&x>-5)this.say("thr",{p},2,{cd:10});else if(e.kind==="long"){if(x>20&&Math.abs(p.y)>14)this.say("cross",{p},3,{cd:4});else if(x<-30&&!p.gk&&e.pw>.6)this.say("clear",{p},2,{cd:8});else this.say("long",{p},1,{cd:6})}else if(e.kind==="pass")this.say("pass",{p},1,{cd:3});break}
case"head":this.say("hdpass",{p},1,{cd:8});break;
case"shot":{this.sh=this.t;this.ls=e;if(this.pn&&this.t-this.pn<14)break;const k=e.sk==="bike"||e.sk==="dhead"||e.sk==="volley"?e.sk:e.head?"head":e.sk==="chip"||e.sk==="fin"||e.sk==="power"?e.sk:e.D>22?"far":e.D<11?"close":"shot";this.say(e.D>24&&k==="power"?"far":k,{p},3);break}
case"save":{if(this.pn&&this.t-this.pn<14){this.pn=0;this.say("penmiss",{},5)}else this.say(!p.t&&Math.random()<.5?"savem":e.hold?"hold":"save",{p},4,{q:1.6});break}
case"claim":if(this.t-(this.sh??-9)>2)this.say("claim",{p},1,{cd:12});break;
case"post":this.say("post",{},4,{q:1.5});break;
case"block":if(this.t-(this.sh??-9)<1.2)this.say("block",{p},4,{q:1.5});else this.say("defl",{p},2,{cd:7});break;
case"out":if(e.shot){if(this.pn&&this.t-this.pn<14){this.pn=0;this.say("penmiss",{},5);break}this.say(b.h>2.3&&e.D<9?"over":e.D<6.5?"near":"wide",{},4,{q:1.6})}break;
case"line":this.say("block",{p},4,{q:1.5});break;
case"defl":this.say("defl",{p},3,{cd:5});break;
case"stmb":this.say("bump",{},1,{cd:9});break;
case"corner":break;
case"tackle":this.lt=this.t;{const sl=p.act==="slide";if(e.c&&e.c.me&&Math.random()<.5)this.say("tackme",{p:e.c},2,{cd:6});else this.say(e.duel?"duel":sl?"slide":"tack",{p},2,{cd:4})}break;
case"bump":this.say("bump",{},1,{cd:9});break;
case"feint":this.say(e.kind,{p},2,{cd:7});break;
case"foul":this.q.length=0;if(e.pen){this.say("pen",{t:1-p.t},5);e.card&&this.q.push({k:e.card===2?"red":"yel",v:{p},pr:4,x:this.t+5})}else if(e.card)this.say(e.card===2?"red":"yel",{p},4);else this.say("foul",{p},3);break;
case"offside":this.say("offs",{p},4);break;
case"half":this.q.length=0;this.h2=1;this.say("half",{},4);break;
case"full":{this.q.length=0;const[A,B]=s.T.map(T=>T.score);if(A===B&&this.ko)break;this.say(A>B?"win":A<B?"lose":"draw",{},5);break}
case"goal":this.goal(e);break}}
goal(e){const s=this.sim,p=e.p,t=e.t,A=s.T[t].score,B=s.T[1-t].score,z=this.ls,pn=this.pn&&this.t-this.pn<14;this.q.length=0;this.pr=0;this.pn=0;const Q=(k,v)=>this.q.push({k,v,pr:4,x:this.t+11});
if(e.og)this.say("og",{},6);else this.say(p.me?"goalme":t?"goalop":"goal",{p},6);
if(!e.og){const fr=z&&this.t-this.sh<4&&z.p===p,k=pn?"gpen":fr?z.sk==="bike"?"gbike":z.sk==="volley"?"gvol":z.sk==="chip"?"gchip":z.fk?"gfk":z.head?"ghead":z.D>23?"gfar":0:0;k&&Q(k);p.goals>1&&Q(p.goals===2?"g2":p.goals===3?"g3":"g4",{p});e.as&&!pn&&Q("ast",{p,a:e.as})}
if(s.min>85&&Math.abs(A-B)<2)Q("lateg");else if(A===B)Q("eq");else if(A+B>1||Math.random()<.5)Q(A===B+1?"lead":A>B?"more":"less",{t});
/* ko'pi bilan ikkita izoh va hisob */if(this.q.length>2)this.q.splice(2);this.score()}
replay(){this.q.length=0;this.say("replay",{},2,{q:2})}
enter(p){this.q.push({k:"enter",v:{p},pr:4,x:this.t+6})}
}
