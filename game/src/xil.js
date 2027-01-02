/* Futbolchining o'z uslubi: yugurishi, fintlari, zarbasi va qarorlari bir-biridan farq qiladi. Hammasi asl hisob.
   tr  qomatga qo'shimcha: [egilish, qo'l siltash, qo'l kengligi, tirsak, yelka, tizza], qr - atrofga qarash tezligi (kichik = tez-tez)
   e portlovchanlik, tg to'pni oldinga tashlash, cd qadam chastotasi, h bo'yi, bb gavdasi, st tana kuchi, u to'psiz uslubi (shaxs.js)
   fn fintga moyillik, uz uzoqdan zarba, ps pas, tz oldinga pas va yugurish, dv devor; nr/fr yaqin va uzoqdagi raqibga fintlari
   kn to'g'ri kuchli zarba, tr_ tashqi yoq bilan burama ehtimoliga qo'shimcha */
const O={tr:[0,0,0,0,0,0],qr:1,e:0,tg:0,cd:0,h:0,bb:0,st:0};
export const XIL={
uni:{...O},
tez:{...O,tr:[.085,.24,-.05,.22,.05,.2],e:.6,tg:.17,cd:.03,h:-.008,bb:-.02,u:1,fn:-.1,tz:.25,nr:["cut","drag","roll","sharp"],fr:["body","sharp","step","sharp","rain"],cl:["slide","punch"]},
kuc:{...O,tr:[-.01,-.12,.15,.08,.2,-.1],e:-.6,tg:.06,cd:-.035,h:.028,bb:.07,st:.1,fn:-.2,uz:.08,nr:["roul","drag","roll"],fr:["body","body","chop"],cl:["punch","sky"]},
fin:{...O,tr:[-.03,-.2,.09,-.15,-.12,.1],e:.3,tg:-.2,cd:.035,h:-.022,bb:-.045,st:-.06,u:2,fn:.4,ps:-.12,dv:.15,tr_:.25,nr:["roul","croq","elast","roul","croq","chop"],fr:["step","elast","rain","heel","step","elast"],cl:["flip","heart"]},
zar:{...O,tr:[-.06,.1,.03,-.05,.12,.02],e:-.1,tg:.05,bb:.02,st:.02,u:1,uz:.34,kn:.3,nr:["cut","chop","drag"],fr:["cut","body","chop"],cl:["punch","slide"]},
pas:{...O,tr:[-.07,-.24,.02,.15,-.08,-.06],qr:.5,e:0,tg:-.06,bb:-.01,u:0,fn:-.25,ps:.3,tz:.18,nr:["drag","roll","heel"],fr:["body","cut"],cl:["sky","heart"]},
dev:{...O,tr:[.035,-.05,.1,.02,.06,-.08],e:-.3,tg:-.02,cd:-.015,h:.016,bb:.04,st:.07,fn:-.35,ps:.14,nr:["drag","cut"],fr:["body","cut"],cl:["sky","punch"]}};
const ST=["pace","sho","pas","dri","def"],SX=["tez","zar","pas","fin","dev"],HX=["tez","fin","dev","pas","zar","kuc"];
/* o'z futbolchimiz uslubi oshirgan mahoratidan kelib chiqadi: eng kuchli tomoni qolganidan ajralib tursa */
export function oz(a){let m=0;const V=ST.map(k=>a[k]||0);for(const v of V)m+=v/5;let b=0;for(let i=1;i<5;i++)if(V[i]>V[b])b=i;if((a.sta||0)>V[b]+.02)return"kuc";let c=0;V.forEach((v,i)=>{if(i!==b&&v>c)c=v});return V[b]-m>.045&&V[b]-c>.015?SX[b]:"uni"}
/* h: ismdan chiqadigan 0..5 son, sim.js dagi kuchli tomoni bilan bir xil */
export const xilOf=(o,i,h)=>!i?"uni":XIL[o.ut]?o.ut:o.me?oz(o):o.n?HX[h]:"uni";
export const xq=(p,f)=>p.gk?0:(XIL[p.xl]||O)[f]||0;
export function boyi(d,x,cl){const X=XIL[x]||O;if(X===XIL.uni)return d;const c=(v,a,b)=>Math.max(a,Math.min(b,v));d.e=c(d.e*.5+X.e,-1,1);d.tg=c(d.tg+X.tg,.7,1.36);d.cd=c(d.cd+X.cd,.93,1.08);d.h=c(d.h+X.h,.93,1.075);d.v=1-.012*d.e;d.bb=X.bb;if(X.u!==undefined&&d.u!==3)d.u=X.u;for(let k=0;k<6;k++)d.tr[k]=d.tr[k]*.55+X.tr[k]+(k===5?.08:0);return d}
