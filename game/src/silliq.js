/* Bo'g'imlar bir kadrda sakramaydi. Yozuvlar almashganda yoki qo'l-oyoq hisobida bir kadrlik xato chiqsa, bo'g'im yangi holatga
   tezlashib boradi: burilish tezligi avvalgi kadrdagidan cheklangan darajada oshadi. Oddiy harakatga tegmaydi. */
import*as T from"three";
const R=Math.PI/180,q=new T.Quaternion,
/* bo'g'im turi: [doim ruxsat etilgan burchak, o'sish, qo'shimcha], daraja, 1/60 soniyada */K=[[6,1.4,4],[3.5,1.35,2.2],[3.5,1.35,2.2],[5,1.4,3.4],[5.5,1.45,3.8],[5,1.4,3.4],[5.5,1.45,3.8],[6.5,1.45,4.5],[8.5,1.5,5.5],[6.5,1.45,4.5],[8.5,1.5,5.5],[9,1.5,8],[9,1.5,8]],
F={dive:3,slide:2.2,fall:2.2,bike:3,dhead:3,head:2,shot:2,long:2,pass:1.7,gthrow:3,throw:3,feint:1.6,tackle:1.8};
export function silliq(s,act,dt,cut){const o=s.o.q,P=s.sq_||(s.sq_=o.map(v=>({q:v.clone(),w:0})));
if(cut||!(dt>0)||s.t-(s.sqt??-9)>.12){for(let j=0;j<P.length;j++){P[j].q.copy(o[j]);P[j].w=0}s.sqt=s.t;return}
s.sqt=s.t;const k=Math.min(4,dt*60),f=F[act]||1;s.sf_=f>(s.sf_||1)?f:Math.max(1,(s.sf_||1)-dt*4);
for(let j=0;j<P.length;j++){const p=P[j],c=K[j],g=p.q.angleTo(o[j]),/* yerdagi oyoq tayanch nuqtasini ushlab turishi kerak: unga ko'proq erkinlik */y=j>6&&s.ft&&s.ft[j===7||j===8||j===11?0:1].on?1.6:1,m=Math.max(c[0],p.w*c[1]+c[2]*s.sf_)*y*k*R;if(g>m&&g>1e-4){q.copy(p.q).slerp(o[j],m/g);o[j].copy(q)}p.w=Math.min(g,m)/k/R;p.q.copy(o[j])}}
