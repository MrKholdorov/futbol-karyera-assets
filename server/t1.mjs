import{execFileSync as x}from"node:child_process";import fs from"node:fs";
export const q=(s,role)=>{const o=x("psql",["-h","/var/tmp","-p","5499","-U","postgres","-d","fk2","-qAt","-v","ON_ERROR_STOP=1","-c",(role?`set role ${role};`:"")+s],{encoding:"utf8",stdio:["ignore","pipe","pipe"]}).trim();return o};
export const e=(s,r)=>{try{return q(s,r)}catch(z){return"ERR "+(String(z.stderr).match(/ERROR:\s+(.*)/)||[])[1]}};
let bad=0,n=0;export const ok=(t,c,d)=>{n++;if(!c){bad++;console.log("XATO",t,d??"")}};
export const J=(s,r="anon")=>{const v=e(s,r);if(v.startsWith("ERR"))return v;return JSON.parse(v||"null")};
export const fin=()=>console.log(bad?`${bad}/${n} xato`:`hammasi ok (${n})`);
export const join=(nm,k=nm.padEnd(30,"x"))=>[e(`select fk_join('${nm}','${k}')`,"anon"),k];
if(process.argv[1].endsWith("t1.mjs")){
/* vazifa: js bilan bir xilmi */
const src=fs.readFileSync("../../live/src/chaqiriq.js","utf8"),rng=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
ok("rng manbada",src.includes("const rng=s=>()=>{s=s+0x6D2B79F5|0"));
const N=11,order=p=>{const r=rng(p*104729+5),a=[...Array(N).keys()];for(let i=N-1;i>0;i--){const j=r()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a},task=d=>{const p=Math.floor(d/N),o=order(p),v=order(p-1);if(o[0]===v[N-1])[o[0],o[4]]=[o[4],o[0]];return o[d%N]};
const sq=JSON.parse(q("select json_agg(fk.dc_task(date '2026-12-01'+i) order by i) from generate_series(0,1500) i"));let df=0;const d0=Date.parse("2026-12-01")/864e5;sq.forEach((v,i)=>{if(v!==task(d0+i))df++});ok("vazifa js=sql",df===0,df);
const[a,ka]=join("Ali"),[b,kb]=join("Vali");
/* chipta */
let t=J(`select fk_dc_go('${a}','${ka}')`);ok("chipta",t.t&&t.n===1,t);
const S=(o={})=>JSON.stringify({my:0,op:0,g:0,a:0,tr:0,pn:0,wl:0,x2:0,...o}),end=(tk,s,p=a,k=ka)=>J(`select fk_dc_end('${p}','${k}','${tk}','${s}')`),age=(tk,s)=>q(`update fk.tk set at=now()-interval '${s} seconds' where id='${tk}'`);
ok("darhol natija rad",end(t.t,S({my:5,g:5,tr:10})).bad===true);ok("shubha yozildi",q("select count(*) from fk.susp")==="1");ok("reytingda yo'q",q("select count(*) from fk.dc")==="0");
t=J(`select fk_dc_go('${a}','${ka}')`);age(t.t,125);let r=end(t.t,S({my:3,op:1,g:2,a:1,tr:4,pn:1,wl:5,x2:1}));const j=+q("select fk.dc_task(fk.dc_day())");ok("natija",r.pl===1&&r.pts>0,[r,j]);
ok("ikkinchi marta o'zgarmaydi",end(t.t,S({my:5,g:5})).pts===r.pts);ok("begona chipta",end(t.t,S(),b,kb)==="ERR ticket");
t=J(`select fk_dc_go('${a}','${ka}')`);age(t.t,70);ok("erta tugagan (gol yetmagan)",end(t.t,S({my:2,g:1})).bad===true);ok("to'rtinchi urinish yo'q",J(`select fk_dc_go('${a}','${ka}')`).max===true);
/* ballar js bilan */
const sc=src.match(/export function score\(c,R\)\{[\s\S]*?\n/)[0].replace("export ",""),Jt=src.match(/w=r=>r\.my>r\.opp,J=(\[[\s\S]*?\n?.*?\}\]);/)[1];const{score,T}=new Function("const w=r=>r.my>r.opp,cl=(v,a,b)=>Math.max(a,Math.min(b,v));"+sc+";return{score,T:"+Jt+"}")();
ok("11 vazifa",T.length===11);const rows=[],R=()=>Math.random();for(let i=0;i<3000;i++){const j=R()*11|0,s=T[j].sc||[0,0],my=s[0]+(R()*6|0),opp=s[1]+(R()*5|0),v=[my,opp,R()*(my+1)|0,R()*(my+1)|0,R()*14|0,R()*5|0,R()*14|0,R()*4|0];rows.push([j,v,score({j:T[j]},{my,opp,goals:v[2],assists:v[3],st:[{trick:v[4],panna:v[5],wall:v[6],x2:v[7]}]})])}
fs.writeFileSync("/tmp/sc.sql",`select json_agg(json_build_array(x.ok,x.pts) order by i) from (values ${rows.map((r,i)=>`(${i},${r[0]},array[${r[1]}])`).join(",")}) t(i,j,v), lateral fk.dc_score(j,v) x`);const out=JSON.parse(x("psql",["-h","/var/tmp","-p","5499","-U","postgres","-d","fk2","-qAt","-f","/tmp/sc.sql"],{encoding:"utf8"}));let d=0;out.forEach((o,i)=>{if(!!o[0]!==!!rows[i][2].ok||o[1]!==rows[i][2].pts){if(!d)console.log(rows[i],o);d++}});ok("ball js=sql",d===0,d);
/* reyting */
const P=[["Bir"],["Ikki"],["Uch"],["Tort"],["Besh"]].map(([n])=>join(n)),mk=(h,g,s)=>q(`insert into fk.matches(host,guest,q,created_at) values('${h}','${g}',true,now()-interval '${s} seconds') returning id`),res=(p,m,x1,y)=>J(`select fk_result('${p[0]}','${p[1]}','${m}',${x1},${y})`),A=[a,ka];
let m=mk(a,P[0][0],200);res(A,m,3,1);ok("kelishildi",res(P[0],m,3,1).done===true);
m=mk(a,P[0][0],35);ok("tez 5:4 rad",res(A,m,5,4).done===false&&q(`select host_says is null from fk.matches where id='${m}'`)==="t");m=mk(a,P[0][0],200);res(A,m,9,0);ok("9 gol rad",q(`select host_says is null from fk.matches where id='${m}'`)==="t");
/* A har safar yolg'on aytadi: to'rtinchisida raqib so'zi qabul qilinadi */
for(let i=0;i<3;i++){m=mk(a,P[i+1][0],200);res(A,m,3,0);ok("nizo "+i,res(P[i+1],m,0,3).done===false)}
m=mk(a,P[0][0],200);res(A,m,3,0);const z=res(P[0],m,0,3);ok("nizochi yutqazdi",z.done===true&&z.w===1,z);
/* kompyuter */
const bt=s=>q(`insert into fk.bots(player,created_at) values('${b}',now()-interval '${s} seconds') returning id`),be=(i,x1,y)=>J(`select fk_bot_end('${b}','${kb}','${i}',${x1},${y})`);
ok("bot tez",be(bt(20),5,0).w===0);ok("bot 2:1 erta",be(bt(60),2,1).w===0);ok("bot 5:2",be(bt(70),5,2).w===1);ok("bot 2:1 to'liq",be(bt(190),2,1).w===2);ok("bot mag'lub",be(bt(5),0,3).l===1);
/* kunlik hisob */
q(`select fk_st('{"open":5,"new":1,"g:kocha":3,"min":900,"xato;drop":1,"i:kit:d3":1,"l:uz":1,"v:0.9.71":1}')`,"anon");ok("st",JSON.parse(q("select json_object_agg(k,n) from fk.st")).open===1&&q("select n from fk.st where k='min'")==="300"&&q("select count(*) from fk.st")==="7",q("select json_object_agg(k,n) from fk.st"));ok("st noto'g'ri",J("select fk_st('[1]')")==="ERR data");
/* egasi */
const K="ab".repeat(32);let o=J(`select fk_own('${K}')`);ok("kod",o.wait&&/^[A-Z0-9]{8}$/.test(o.code),o);ok("kod o'sha",J(`select fk_own('${K}')`).code===o.code);q(`update fk.own set ok=true where code='${o.code}'`);o=J(`select fk_own('${K}',30)`);ok("hisobot",o.st&&o.pl.all===7&&o.sus.nizo===8,o);console.log(JSON.stringify(o).slice(0,900));
/* taklif */
const c=J(`select fk_rf_get('${a}','${ka}')`).code;ok("taklif kodi",/^[A-Z0-9]{7}$/.test(c));ok("kim",J(`select fk_rf_who('${c.toLowerCase()}')`).by==="Ali");ok("o'ziga",J(`select fk_rf_join('${a}','${ka}','${c}')`)==="ERR self");ok("eski o'yinchi",J(`select fk_rf_join('${b}','${kb}','${c}')`)==="ERR old");
const N1=join("Yangi");r=J(`select fk_rf_join('${N1[0]}','${N1[1]}','${c}')`);ok("qo'shildi",r.me.by==="Ali"&&!r.me.ok);ok("erta",J(`select fk_rf_ok('${N1[0]}','${N1[1]}')`).wait>200);ok("hali claim yo'q",J(`select fk_rf_claim('${a}','${ka}')`).coins===0);q("update fk.rf_in set at=at-interval '5 minutes'");ok("200",J(`select fk_rf_ok('${N1[0]}','${N1[1]}')`).coins===200);ok("ikki marta emas",J(`select fk_rf_ok('${N1[0]}','${N1[1]}')`).coins===0);r=J(`select fk_rf_claim('${a}','${ka}')`);ok("taklif qilganga",r.coins===200&&r.all===1,r);ok("qayta emas",J(`select fk_rf_claim('${a}','${ka}')`).coins===0);
ok("kod yo'q",J(`select fk_rf_join('${P[0][0]}','${P[0][1]}','ZZZZZZZ')`)==="ERR code");
/* ruxsat */
for(const s of["select * from fk.st","select * from fk.own","select fk.dc_task(now()::date)","update fk.own set ok=true"])ok("anon "+s,/denied/.test(e(s,"anon")));
/* ip cheki */
const H=`select set_config('request.headers','{"cf-connecting-ip":"1.2.3.4"}',false);`;ok("ip",e(H+"select count(*) filter (where fk.ip_ok('x',3)) from generate_series(1,5)").endsWith("3"));ok("ip xesh",q("select length(h) from fk.ipn")==="32");
fin()}
