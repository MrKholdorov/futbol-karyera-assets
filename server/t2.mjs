import{q,e,ok,J,join,fin}from"./t1.mjs";
const P=["Bir","Ikki","Uch","Tort","Besh","Olti"].map(n=>join(n)),a=P[0],f=(p,fn,x="")=>J(`select ${fn}('${p[0]}','${p[1]}'${x})`);
const S=(o={})=>JSON.stringify({my:0,op:0,g:0,a:0,tr:0,pn:0,wl:0,x2:0,...o}),end=(p,t,s)=>f(p,"fk_wt_end",`,'${t}','${s}'`),age=(t,s)=>q(`update fk.tk set at=now()-interval '${s} seconds' where id='${t}'`);
ok("eski put yopiq",/denied/.test(e(`select fk_dc_put('${a[0]}','${a[1]}',current_date,1,1,1)`,"anon")));
let t=f(a,"fk_wt_go");ok("darhol rad",end(a,t.t,S({my:5,g:5})).bad);t=f(a,"fk_wt_go");age(t.t,190);let r=end(a,t.t,S({my:3,op:1,g:2,a:1,tr:4,pn:1,wl:2,x2:1}));ok("ball 300+300-40+40+30+10+40",r.pts===680&&r.v===680&&r.pl===1,r);ok("qayta yuborish",end(a,t.t,S({my:5})).pts===680);
t=f(a,"fk_wt_go");age(t.t,120);ok("erta tugagan",end(a,t.t,S({my:2})).bad);ok("to'rtinchi",f(a,"fk_wt_go").max);ok("used",f(a,"fk_wt_get").used===3);
/* besh eng yaxshi */q(`insert into fk.tk(player,kind,day,done,pts) select '${a[0]}','wt',fk.gw_week(),true,x from unnest(array[100,200,300,400,900]) x`);q(`delete from fk.tk where id in(select id from fk.tk where player='${a[0]}' and pts is null and done limit 1)`);
t=f(a,"fk_wt_go");age(t.t,60);r=end(a,t.t,S({my:5,g:5}));ok("eng yaxshi besh",r.pts===800&&r.v===900+800+680+400+300,r);const g=f(a,"fk_wt_get");ok("get",g.me.pl===1&&g.best.length===5&&g.list[0].me===true&&g.left>0,g);ok("anonim",J("select fk_wt_get()").used===0);
ok("hali sovg'a yo'q",f(a,"fk_wt_claim").coins===0);
/* o'tgan hafta */q(`delete from fk.wt`);P.forEach((p,i)=>q(`insert into fk.wt(week,player,v,n) values(fk.gw_week()-7,'${p[0]}',${1000-i*100},3)`));r=f(a,"fk_wt_claim");ok("1-o'rin",r.coins===1000&&r.kit===true,r);ok("bir marta",f(a,"fk_wt_claim").coins===0);r=f(P[3],"fk_wt_claim");ok("4-o'rin",r.coins===300&&r.kit===false,r);
/* klanlar */const cl=P.slice(0,4).map((p,i)=>f(p,"fk_cl_new",`,'Klan ${"ABCD"[i]}'`).my.code);f(P[4],"fk_cl_join",`,'${cl[0]}'`);
const add=(p,n)=>f(p,"fk_cl_add",","+n);const dow=+q("select extract(isodow from now() at time zone 'Asia/Tashkent')");add(a,30);ok("yakka: raqib yo'q",f(a,"fk_cl_get").war===null);add(P[1],20);
if(dow<7){r=f(a,"fk_cl_get").war;ok("juft",r&&r.name==="Klan B"&&r.my===30&&r.op===20&&r.top.length===1,r);add(P[2],20);ok("uchinchi kutadi",f(P[2],"fk_cl_get").war===null);add(P[3],20);ok("ikkinchi juft",f(P[2],"fk_cl_get").war.name==="Klan D");ok("qator",q("select count(*) from fk.cw")==="4")}
else{ok("yakshanba: jang ochilmaydi",f(a,"fk_cl_get").war===null);console.log("  yakshanba shoxi")}
/* o'tgan hafta jangi */q("delete from fk.cw;update fk.clan_pts set week=week-7;");const id=c=>q(`select id from fk.clans where code='${c}'`);q(`insert into fk.cw values(fk.gw_week()-7,'${id(cl[0])}','${id(cl[1])}'),(fk.gw_week()-7,'${id(cl[1])}','${id(cl[0])}')`);ok("o'tgan jang",f(a,"fk_cl_get").wlast.my===30);
r=f(a,"fk_cl_claim");ok("g'olib",r.list.some(x=>x.k==="war"&&x.n===1)&&r.coins===700||r.coins===300,r);r=f(P[1],"fk_cl_claim");ok("mag'lub",r.list.some(x=>x.k==="war"&&x.n===-1),r);ok("qayta emas",f(a,"fk_cl_claim").coins===0);
f(P[1],"fk_cl_leave");ok("klan o'chsa jang ham",q("select count(*) from fk.cw")==="0");for(const s of["select * from fk.wt","select fk.cw_pair(now()::date,gen_random_uuid())"])ok("anon",/denied/.test(e(s,"anon")));fin();
