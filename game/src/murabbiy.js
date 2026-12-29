/* Birinchi o'yinlar: vaziyatga qarab bitta qisqa maslahat va kerakli tugma yonib turadi. Har maslahat ko'pi bilan ikki marta chiqadi */
import{TC,B4}from"./tugma.js";
const hy=Math.hypot;
const A={run:["Joystik bilan raqib darvozasi tomon yuring","WASD bilan raqib darvozasi tomon yuring",""],
pas:["Oldingizda raqib: PAS ni bosing, to'p sherikka ketadi","Oldingizda raqib: J ni bosing, to'p sherikka ketadi","pa"],
shot:["Darvoza yaqin: ZARBA ni bosib turing va qo'yib yuboring","Darvoza yaqin: K ni bosib turing va qo'yib yuboring","sh"],
fint:["Raqib yaqin: FINT ni bosib aldab o'ting","Raqib yaqin: Space ni bosib aldab o'ting","sk"],
def:["To'p raqibda: OLISH ni bosib turing, futbolchi o'zi to'pga boradi","To'p raqibda: J ni bosib turing, futbolchi o'zi to'pga boradi","pa"]};
const F4=["Raqib yaqin: TEZ ni bosib, yonga suring va aldab o'ting","","sp"];
export function yordam(g,dt,el,hint){const o=g.o.st;if(!o||!o.nw||g.net)return;const s=g.sim,b=s.b,me=g.me,M=g.mu_||(g.mu_={n:{},t:3.5,on:0,b:null,h:0});
const off=()=>{if(M.b){M.b.classList.remove("hl");M.b.dataset.ar="";M.b=null}M.on=0};
if(M.on){M.on-=dt;const a=s.phase!=="play"||M.k==="def"&&b.own&&b.own.t===0||M.k!=="def"&&M.k!=="run"&&b.own!==me;if(a||M.on<=0){if(a)hint("");off();M.t=3.2}return}
if(s.phase!=="play"||g.ph||g.cut||!me)return;if((M.t-=dt)>0)return;const c=b.own,d=s.T[0].dir,gx=d*21;let k=null;
if(c===me&&!me.gk&&!b.held){M.h+=dt;const D=hy(gx-me.x,me.y),p=s.press(me);if(D<9.5&&Math.cos(me.f-Math.atan2(-me.y,gx-me.x))>.3)k="shot";else if(p<2.4&&D>9)k=(M.n.pas|0)<=(M.n.fint|0)?"pas":"fint";else if(M.h>.5&&!M.n.run)k="run"}else{M.h=0;if(c&&c.t===1&&!c.gk&&hy(c.x-me.x,c.y-me.y)<8)k="def"}
if(!k||(M.n[k]|0)>=(k==="run"?1:k==="shot"?3:2))return;M.n[k]=(M.n[k]|0)+1;M.k=k;M.on=3.6;const q=k==="fint"&&TC&&B4()?F4:A[k];hint(TC?q[0]:q[1],3600);if(TC&&q[2]){M.b=el.querySelector(".p ."+q[2]);if(M.b){M.b.classList.add("hl");M.b.dataset.ar=q===F4?"r":""}}}
