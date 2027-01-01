/* hisobot.html uchun buyum kodlari va nomlari */
import fs from"node:fs";const L="/tmp/claude-0/s/246657443010/scratchpad/live/",M=await import(L+"src/maxsus.js"),N={};
for(const k of Object.keys(M)){const p={KIT:"k:",BOO:"b:",HAI:"h:",CEL:"s:",BAL:"t:"}[k.slice(0,3)];if(p&&Array.isArray(M[k]))for(const x of M[k])if(x&&x.id)N[p+x.id]={"k:":"Forma","b:":"Butsa","h:":"Soch","s:":"Sevinch","t:":"To'p"}[p]+" "+x.name}
const s=fs.readFileSync(L+"src/karta.js","utf8"),m=s.match(/STARS = (\[\[[\s\S]*?\]\])\.map/)[1];new Function("return "+m)().forEach((r,i)=>N["p:d_"+i]="Qahramon "+r[0]);
const st=fs.readFileSync(L+"src/store.js","utf8"),g=(v,p,t)=>{const a=st.match(new RegExp("([\\w$]+) as "+v));const nm=a?a[1]:v,q=st.match(new RegExp("[,\\s]"+nm.replace("$","\\$")+"=\\[(.*?)\\]"));if(!q)return console.log("topilmadi",v);for(const z of q[1].matchAll(/id:"([^"]+)",name:"([^"]*)"/g))N[p+z[1]]=t+" "+z[2]};g("BALLS","t:","To'p");g("CELEBS","s:","Sevinch");
fs.writeFileSync(L+"public/hisobot.html",fs.readFileSync("/tmp/claude-0/s/246657443010/scratchpad/mc/b22/his.src.html","utf8").replace("/*NOM*/{}",JSON.stringify(N)));console.log(Object.keys(N).length);
