/* Yuz ifodalari: o'yin davomida har bir futbolchi yuzi holatiga mos o'zgaradi.
   Gol paytidagi quvonch va xafalik match3d.js da, bu yerda qolgani: zo'riqish, og'riq, afsus, charchab nafas olish */
import{emo}from"./yuz.js";
const GS={head:"afsus",fist:"shout",point:"shout",clap:"smile",thumb:"smile",wave:"shout",arms:"afsus",knees:"nafas",hips:"nafas"};
export function mimika(a,q,dt){const m=a.yz;if(!m||!m.userData.v)return;let k=null;
if(q.act==="shot"||q.act==="long"||q.act==="bike"){if(q.at>(q.w||0)-.18&&q.at<(q.w||0)+.2)k="zor"}
else if(q.act==="tackle"||q.act==="slide"||q.act==="head"||q.act==="dhead"||q.act==="dive")k="zor";
else if(q.act==="fall")k=q.at<1.1?"ogriq":"afsus";
else if(q.stm>.12)k="zor";
if(!k&&q.gs)k=GS[q.gs]||null;if(!k&&q.ask)k="shout";
/* charchagan: og'zi ochilib-yopilib nafas oladi, qancha charchasa shuncha tez */
if(!k&&q.ft>.45&&!q.cele){a.nf_=(a.nf_||0)+dt*(.75+.7*q.ft);if(a.nf_%1<.3+.3*q.ft)k="nafas"}
if(!k&&q.sh>.35)k="zor";if(k)emo(m,k,160)}
