import{Stadium}from"./game3d.js";import{Comm}from"./comm.js";import{V,key}from"./voice.js";
/* Lahzalar rejimi sharhi: to'liq o'yindagi sharhlovchi, lekin hodisalar qisqa epizodlardan keladi */
const P=Stadium.prototype,hyp=Math.hypot,CF=()=>window.__cfg||{};let cur=null,box=null;
const show=(t,hot)=>{if(!box){box=document.createElement("div");box.id="lzc";document.getElementById("hud").append(box)}box.textContent=t;box.classList.toggle("hot",!!hot);box.classList.toggle("on",!!t&&CF().sub!==false)};
class Lahza extends Comm{
constructor(o){const T=[0,1].map(()=>({score:0,dir:1,p:[],s:{poss:0}}));super({sim:{T,b:{x:0,y:0},phase:"x",min:0},my:o.my,opp:o.opp,me:o.me,out:l=>{show(l.txt,/^goal/.test(l.k)&&l.k!=="goalop");return V.play(l,{me:key(o.me),my:"t_"+o.my.toLowerCase(),opp:"t_"+o.opp.toLowerCase()})}});
this.lz=true;this.hero={me:true,n:o.me,t:0,goals:0};const xi=(a,t)=>(a||[]).map(p=>p.me?this.hero:{n:p.n,t,goals:0});this.xi=[xi(o.xi,0),xi(o.oxi,1)];this.map=new Map;this.n=performance.now();this.iv=setInterval(()=>this.loop(),100);this.say("intro",{},4)}
pl(a){return this.map.get(a)||this.hero}
mate(){const X=this.xi[0].filter((p,i)=>i>4&&!p.me);return X[Math.random()*X.length|0]||{n:"",t:0,goals:0}}
foe(){const X=this.xi[1];return X[[9,9,8,10,6][Math.random()*5|0]]||{n:"",t:1,goals:0}}
sc(a,b){this.sim.T[0].score=a;this.sim.T[1].score=b}
/* epizod oldidan: vaqt va hisobga qarab bitta gap */
at(m){const s=this.sim,o=s.min,[A,B]=s.T.map(T=>T.score);s.min=m;const S=(k,v,pr=2)=>this.say(k,v||{},pr,{q:1.5});if(!o)return;
if(o<=45&&m>45)return S("start2",{i:0},3);if(m>=75&&!this.m.has("e")){this.m.add("e");return S(A===B?"m85d":A>B?"m85w":"m85l",{i:0},3)}
const c=[];if(m>20&&!A&&!B)c.push("nil");if(A+B>3)c.push("many");if(m>=58&&m<66)c.push("m60");c.push("mid");const k=c.find(k=>!this.m.has(k));if(k&&Math.random()<.75){this.m.add(k);S(k,k==="mid"?{i:2}:{})}}
roles(S,def){const A=S.actors,m=this.map;m.clear();m.set(A.shooter,this.hero);const put=(L,t,I)=>L.forEach((a,i)=>{const p=this.xi[t][I[i]];p&&!p.me&&m.set(a,p)});put(A.mates,0,def?[2,3,5]:[8,10,6]);put(A.opps,1,def?[9,8,10,6]:[2,3,1,4])}
/* hujum va himoya epizodi boshlandi */
open(g,ctr){this.roles(g.S,g.def);this.hold=null;this.hc=0;this.np=0;this.bx=0;if(g.def)this.say("attack",{t:1},2,{q:1.2});else if(ctr)this.say("counter",{},3,{q:.8});else this.say("attack",{t:0},2,{q:1.2})}
pass(a,X,Z,d,p){const q=this.pl(a);if(q.t===0&&++this.np>=3){this.np=0;if(this.say("combo",{},2,{cd:15}))return}
if(Math.abs(p.x)>12&&p.z<22&&Math.abs(X)<9)this.say("cross",{p:q},3,{cd:5});else if(p.z-Z>7)this.say("thr",{p:q},2,{cd:6});else if(d>17)this.say("long",{p:q},1,{cd:5});else this.say("pass",{p:q},1,{cd:2.5})}
beat(a){this.say(a===undefined||this.pl(a).t===0?"cut":"step",{p:a===undefined?this.hero:this.pl(a)},2,{cd:3})}
lost(g,o,own,k){const p=this.pl(o),h=own&&this.pl(own);if(k==="block")this.say("block",{p},4,{q:1.2});else if(k==="pass")this.say(Math.random()<.5?"inter":"defl",{p},3,{q:1});else if(k==="time")this.say("tack",{i:3},3,{q:1});else if(h&&h.me&&Math.random()<.5)this.say("tackme",{p:h},3,{q:1});else this.say("tack",{p},3,{q:1})}
won(a,k){this.say(k,{p:this.pl(a)},k==="block"?4:3,{q:1})}
one(k,a,pr=3,i){this.say(k,{p:a&&this.pl(a),i},pr,{q:2.2})}
shot(a,D,x={}){const p=this.pl(a);this.sh=this.t;this.ls={p,D,...x};if(x.pen)return;this.say(x.head?"head":x.sk==="chip"?"chip":x.sk==="curve"?"fin":D>22?"far":D<10?"close":x.pw>.85?"power":"shot",{p},3)}
/* zarba natijasi: r = goal, save, post, miss, block */
res(r,o={}){const p=this.ls?this.ls.p:this.hero,us=!p.t;if(this.pens||o.pen){if(r!=="goal")return this.say("penmiss",{},5);if(this.pens)return this.say("gpen",{},6)}
if(r==="goal"){this.pn=o.pen?this.t:0;return this.gol(p,o.as)}
if(r==="save")this.say(us?Math.random()<.3?"hold":"save":"savem",{},4,{q:1.6});else if(r==="post")this.say("post",{},4,{q:1.6});else if(r==="block")this.say("block",{p:o.by,i:o.by?undefined:2},4,{q:1.6});else{const s=Math.abs(o.tx||9)-3.66,h=(o.ty||0)-2.44;this.say(h>.1&&s<h?"over":s<.9&&h<.5?"near":"wide",{},4,{q:1.6})}}
gol(p,as,n=1){p.goals++;const T=this.sim.T[p.t];T.score+=n;if(this.ls&&this.ls.p!==p)this.ls=null;this.goal({p,t:p.t,as:as&&as!==p?as:null});this.ls=null}
/* sahna ichidagi gol: to'p darvozaga kirgan payt aytiladi */
plan(t){this.pg=t}
flush(){if(this.pg===undefined)return;const t=this.pg;this.pg=undefined;if(t){this.told=1;this.gol(this.foe())}else this.gol(this.mate(),this.hero)}
conc(){if(this.told){this.told=0;return}this.ls=null;this.gol(this.foe())}
full(a,b,pen){this.sc(a,b);this.pens=0;const w=pen?pen.win:a>b,k=w?"win":a<b||pen?"lose":"draw",l=this.line(k,{});if(pen)l.txt=`Penaltilar seriyasida ${w?this.my:this.opp} g'alaba qozondi, ${pen.my}:${pen.opp}.`;
this.q=this.t<this.end?[{raw:l,pr:5,x:this.t+9}]:[];this.t<this.end||this.speak(l,5);this.fin=1}
/* oddiy yozuvlar sharh bilan ustma-ust tushmasin */
hint(t){if(CF().sub===false)return false;if(this.t>this.end+.3&&!this.q.length&&!this.fin){show(t);this.end=this.t+1.6;this.pr=0}return true}
loop(){if(!this.fin&&document.getElementById("hud").hidden){this.stop();return V.stop()}const n=performance.now(),dt=Math.min(.3,(n-this.n)/1e3);this.n=n;this.tick(dt,true);const S=window.__game&&window.__game.stadium,g=window.__pl&&window.__pl();
if(S&&S.mode==="replay"){if(!this.rp){this.rp=1;this.say("replay",{},2,{q:2.5})}}else this.rp=0;if(g&&g.on&&g.S.mode==="play")this.look(g,dt);
if(this.t>this.end+.5&&!this.q.length){show("");if(this.fin)this.stop()}}
look(g,dt){const o=g.def?g.car:g.own;if(!o||g.sht)return;if(o!==this.hold){this.hold=o;this.hc=0}this.hc+=dt;const q=o.root.position,p=this.pl(o),v=o._v||0;
if(q.z<16.5&&Math.abs(q.x)<17&&this.bx!==o){this.bx=o;const D=g.def?[g.S.actors.shooter,...g.S.actors.mates]:g.S.actors.opps,fr=!D.some(d=>d.root.visible&&!(d._st>0)&&d.root.position.z<q.z+.5&&Math.abs(d.root.position.x-q.x)<5);this.say(fr?"one":"box",{p},3,{cd:5})}
else if(Math.abs(q.x)>15&&q.z<26)this.say("wing",{p},2,{cd:12});else if(v>5.6&&this.hc>1.2)this.say("run",{p},1,{cd:9});else if(this.hc>1.4)this.say("onball",{p},1,{cd:6})}
stop(){clearInterval(this.iv);show("");if(window.__cm===this)window.__cm=null;if(cur===this)cur=null}}
window.__lz=o=>{window.__lzs();V.load();window.__cm=cur=new Lahza(o)};
window.__lzs=()=>{if(cur){cur.stop();V.stop()}};
/* xavfsiz chaqiruv: sharh xatosi o'yinni to'xtatmaydi */
window.__ca=(f,...a)=>{const c=cur;if(c&&c===window.__cm)try{return c[f](...a)}catch(e){console.warn("sharh",e)}};
const ca=window.__ca;
/* nishonga olib uriladigan zarbalar */
const M=P.startMoment;P.startMoment=function(c){if(cur){const h=cur;h.map.clear();h.ls=null;c.type==="penalty"?ca("one","pentk",this.actors.shooter,4):c.type==="free"?ca("one",c.dist<28?"fkd":"fk",null,3):c.corner?ca("one","corner",null,3):(c.type==="one"||c.dist<16.5?ca("one",c.type==="one"?"one":"box",this.actors.shooter,3):cur.t>cur.end&&cur.say("attack",{t:0},2))}return M.apply(this,arguments)};
const Fi=P.fire;P.fire=function(){const c=this.cfg,a=this.actors.shooter,r=Fi.apply(this,arguments);const f=this.pre&&this.pre.flight;ca("shot",a,this.ballHome.z,{head:c.corner,pen:c.type==="penalty",fk:c.type==="free",sk:f&&f.skill,pw:this.pre&&this.pre.p});return r};
const B=P.beginReaction;P.beginReaction=function(f){if(cur){const g=window.__pl&&window.__pl();ca("res",f.result,{tx:f.tx,ty:f.ty,pen:f.type==="penalty",as:g&&g.last?cur.pl(g.last):null})}return B.apply(this,arguments)};
const R=P.react;P.react=function(k){if(cur&&cur.pg!==undefined&&(k==="my"||k==="opp"))ca("flush");return R.apply(this,arguments)};
