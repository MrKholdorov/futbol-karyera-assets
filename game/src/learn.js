import*as S from"./store.js";import{sfx}from"./audio.js";import{OPP_KITS}from"./characters.js";
/* Boshqaruv darsi: har bosqichda bitta tugma yoki surish o'rgatiladi */
const hy=Math.hypot,L=52.5,PI=Math.PI,TC=matchMedia("(pointer:coarse)").matches||navigator.maxTouchPoints>0;
const NM={step:"qaychi",rain:"kamalak",drag:"orqaga tortish",roul:"ruletka",elast:"elastiko",knock:"otib o'tish",cut:"burilish",croq:"kroketa",body:"tana bilan aldash",fake:"yolg'on zarba"};
export const COIN=10;
/* t: telefon matni, k: klaviatura matni, b: tugma, a: surish yo'nalishi */
export const STEPS=[
{t:"Joystik bilan sariq belgigacha boring",k:"WASD yoki strelkalar bilan sariq belgigacha boring",go(d){d.show();d.give(d.me,-6,3,0);d.goal(6,-4)},tick(d){if(d.at())d.end(1,"Zo'r!",1)}},
{t:"TEZ ni bosib turing yoki joystikni oxirigacha itaring: belgiga yuguring",k:"Shift ni bosib turib, belgiga yuguring",b:"sp",go(d){d.show();d.give(d.me,-14,0,0);d.goal(16,3);d.run=0},tick(d,dt){if(d.g.sim.inp.sprint)d.run+=dt;if(d.at())d.run>.5?d.end(1,"Tez!",1):d.end(0,"Endi TEZ bilan yuguring",0)}},
{t:"Joystikni sherikka qarating va PAS ni bosing",k:"Sherik tomonga yo'nalib, J ni bosing",b:"pa",go(d){d.show(d.m1);d.give(d.me,-4,0,0);d.place(d.m1,9,-4,PI);d.mark(d.m1)},tick(d){if(d.own(d.m1))d.end(1,"Aniq pas!",1)}},
{t:"Devor: PAS ni bosib tepaga suring va oldinga yuguring",k:"Devor: J ni ushlab, Alt + yuqori strelka, keyin oldinga yuguring",b:"pa",a:"u",go(d){d.show(d.m1);d.give(d.me,-8,2,0);d.place(d.m1,4,-5,PI);d.mark(d.m1);d.wt=0},ev(d,e){if(e.k==="kick"&&e.p===d.me&&d.la.mod!=="one")d.end(0,"PAS ni bosib, tepaga suring",0)},tick(d,dt){const s=d.g.sim;if(d.own(d.m1)&&(d.wt+=dt)>.18&&!d.m1.act){d.ret=1;s.doPass(d.m1,d.me,{thr:{x:1,y:.1}})}if(d.ret&&d.own(d.me))d.end(1,"Devor chiqdi!",1)}},
{t:"OLDINGA: yugurayotgan sherikning oldiga pas bering",k:"L: yugurayotgan sherikning oldiga pas bering",b:"th",go(d){d.show(d.m1);d.give(d.me,-10,3,0);d.place(d.m1,0,-5,0);d.mark(d.m1)},ev(d,e){if(e.k==="kick"&&e.p===d.me&&d.la.k!=="thr")d.end(0,"OLDINGA tugmasini bosing",0)},tick(d){const m=d.m1;if(!d.kt){m.tx=m.x+6;m.ty=m.y;m.sp=.55;m.hx=m.x+6;if(m.x>14){m.x-=0;m.tx=m.hx=m.x}}if(d.own(m)&&d.kt)d.end(1,"Bo'sh joyga!",1)}},
{t:"Raqib yo'lni to'sgan. UZUN ni bosib tepaga suring: ustidan oshiring",k:"Raqib yo'lni to'sgan. I ni ushlab, Alt + yuqori strelka",b:"lo",a:"u",go(d){d.show(d.m1,d.o);d.give(d.me,-14,1,0);d.place(d.o,-2,.5,PI);d.place(d.m1,16,0,PI);d.mark(d.m1)},ev(d,e){if(e.k==="kick"&&e.p===d.me&&d.la.mod!=="hi")d.end(0,"UZUN ni bosib, tepaga suring",0)},tick(d){if(d.own(d.m1))d.end(1,"Ustidan oshdi!",1)}},
{t:"ZARBA ni bosib turing: kuch yig'iladi. Qo'yib yuborsangiz, tepadi",k:"K ni bosib turing: kuch yig'iladi. Qo'yib yuborsangiz, tepadi",b:"sh",go(d){d.show(d.gk);d.give(d.me,L-17,4,-.2);d.place(d.gk,L-1.2,0,PI)},ev(d,e){if(e.k==="shot"){d.sh=d.t;if(d.la.pw<.18)d.end(0,"Kuchsiz. Uzoqroq bosib turing",0)}else if(e.k==="dgoal")d.end(1,"GOOOL!",1)},tick(d){if(d.sh&&d.t-d.sh>1.6)d.end(1,"Yaxshi zarba",1)}},
{t:"ZARBA ni ushlab, tepaga suring: darvozabon ustidan oshirib tepish",k:"K ni ushlab, Alt + yuqori strelka: oshirib tepish",b:"sh",a:"u",go(d){d.show(d.gk);d.give(d.me,L-19,-3,.15);d.place(d.gk,L-7,-1,PI)},ev(d,e){if(e.k==="shot"){if(e.sk!=="chip")d.end(0,"Qo'yib yuborishdan oldin tepaga suring",0);else d.sh=d.t}else if(e.k==="dgoal"&&d.sh)d.end(1,"GOOOL!",1)},tick(d){if(d.sh&&d.t-d.sh>1.8)d.end(1,"Oshirib tepdingiz",1)}},
{t:"FINT ni bosib tepaga suring: to'p raqib boshi ustidan o'tadi",k:"Space ni ushlab, yuqori strelka: to'p raqib boshi ustidan o'tadi",b:"sk",a:"u",go(d){d.show(d.o);d.give(d.me,-6,0,0);d.place(d.o,-2.6,0,PI)},ev(d,e){d.fint(e,["rain"],"Tepaga suring")},tick(d){d.fok()}},
{t:"TEZ ni ushlab turib, FINT ni istalgan tomonga suring",k:"Shift bilan Space va istalgan strelka",b:"sk",b2:"sp",a:"x",go(d){d.show(d.o);d.give(d.me,-8,1,0);d.place(d.o,0,1,PI)},ev(d,e){d.fint(e,["knock","cut","croq","body"],"TEZ ni qo'yib yubormang")},tick(d){d.fok()}},
{t:"Himoya: OLISH ni bosib turing, futbolchi o'zi to'pga boradi",k:"Himoya: J ni bosib turing, futbolchi o'zi to'pga boradi",b:"pa",go(d){d.show(d.o);d.give(d.o,4,-1,PI);d.place(d.me,-5,2,0);d.mark(d.o)},tick(d){if(d.own(d.me))d.end(1,"To'p sizda!",1)}}];
/* Drill sinfiga qo'shiladigan usullar */
export const mix={
init_learn(){const s=this.g.sim,a=s.act;this.max=STEPS.length;this.m1=s.T[0].p[10];this.o=s.T[1].p[5];this.gk=s.T[1].p[0];this.la={};s.act=(k,pw,bf,mod)=>{if(!bf)this.la={k,pw:pw||0,mod};return a.call(s,k,pw,bf,mod)};this.fr=1},
go_learn(){this.fr=1},
show(...a){const s=this.g.sim;for(const p of s.all)if(p!==this.me)p.off=!a.includes(p)},
goal(x,y){this.gl=[x,y];this.mk.visible=true;this.mk.position.set(x,1,y);this.rg.visible=true;this.rg.position.set(x,.05,y)},
mark(p){this.mp=p;this.mk.visible=true},
at(){return this.gl&&hy(this.me.x-this.gl[0],this.me.y-this.gl[1])<1.5},
own(p){return this.g.sim.b.own===p},
fint(e,ks,t){if(e.k!=="feint"||e.p!==this.me||this.fo)return;ks.includes(e.kind)?(this.fo=this.t,this.fk=e.kind):this.end(0,`Bu ${NM[e.kind]||"boshqa fint"}. ${t}`,0)},
fok(){if(this.fo&&this.t-this.fo>.95)this.end(1,(n=>n[0].toUpperCase()+n.slice(1)+"!")(NM[this.fk]),1)},
tick_learn(dt){const q=STEPS[this.i],s=this.g.sim,b=s.b;if(this.fr){this.fr=0;this.gl=this.mp=this.sh=this.fo=this.ret=this.kt=null;this.la={};s.q2=s.buf=null;this.mk.visible=this.rg.visible=false;q.go(this);this.ui&&this.ui(q,TC?q.t:q.k,this.i)}
for(const p of[this.o])if(!p.off)p.stun=.5;if(this.mp){const p=this.mp;this.mk.position.set(p.x,2.75+Math.sin(this.t*5)*.08,p.y)}else if(this.gl)this.mk.position.y=1+Math.sin(this.t*5)*.12;
q.tick(this,dt);if(this.st!=="go")return;if(this.kt&&this.t-this.kt>6||Math.abs(b.y)>33||Math.abs(b.x)>L+2&&!this.sh)this.end(0,"Yana bir marta",0)},
ev_learn(e){if(this.st!=="go"||this.fr)return;const q=STEPS[this.i];if(e.k==="kick"&&e.p===this.me)this.kt=this.t;q.ev&&q.ev(this,e);if(this.st==="go"&&e.k==="dout"&&!this.sh)this.end(0,"Yana bir marta",0)}};
/* ---------- kirish ---------- */
const X=()=>window.__ctx,KEY="fk-learn",get=()=>{try{return JSON.parse(localStorage.getItem(KEY))||{}}catch{return{}}},put=o=>{try{localStorage.setItem(KEY,JSON.stringify(o))}catch{}};
export const learned=()=>!!get().done;
let busy=false;
export async function start(){const c=X(),s=c&&c.s(),w=window.__game&&window.__game.stadium;if(busy||!s||!w||!w.playDrill)return;busy=true;c.closeModal();put({...get(),ask:1});const kit=c.kit();let r=null;try{try{w.setTheme(S.getMeta().sel.stad)}catch{}try{w.setBall(S.itemOf("ball"))}catch{}
r=await w.playDrill({kind:"learn",name:s.name,look:s.look,kit,oppKit:OPP_KITS.find(k=>k.shirt!==kit.shirt)||OPP_KITS[0],lv:45,meAt:{sho:.7,pace:.6,pas:.85,dri:.7,sta:.95},reward:(p,d)=>{const g=get(),n=Math.max(0,d.ok-(g.n||0));put({...g,n:Math.max(g.n||0,d.ok),done:g.done||d.ok>=STEPS.length});if(n){S.addCoins(n*COIN);c.refreshCoins()}return`${d.ok}/${STEPS.length} bosqich bajarildi.${n?` +${n*COIN} tanga`:""}`}})}catch(e){console.error(e)}busy=false;c.hub()}
export function init(){const A=window.__game.A;A.learn=()=>{sfx.click();start()};A["learn-no"]=()=>{put({...get(),ask:1});X().closeModal()};
const ui=document.getElementById("ui"),md=document.getElementById("modal");const chk=()=>{const g=get();if(g.ask||g.done||busy||!ui.querySelector('[data-screen="hub"]')&&ui.dataset.screen!=="hub"||!md.hidden||navigator.webdriver&&!window.__learnAsk)return;const s=X().s();if(!s)return;X().dialog(`<h2>Boshqaruvni o'rganamizmi?</h2><p style="margin:8px 0 14px">Fintlar, devor, oshirma zarba va himoya. ${STEPS.length} ta qisqa bosqich, taxminan 2 daqiqa. Har biri uchun ${COIN} tanga.</p><div class="btnrow"><button class="btn" data-act="learn">Darsni boshlash</button><button class="btn ghost" data-act="learn-no">Keyinroq</button></div>`)};let tm=0;new MutationObserver(()=>{clearTimeout(tm);tm=setTimeout(chk,700)}).observe(ui,{childList:true});setTimeout(chk,900)}
