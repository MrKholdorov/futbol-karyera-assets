import json
from klub import K
SY={'uz':"hawk-emblem|eagle-emblem|lion|shoebill-stork|tiger-head|mining|cavalry|apple-seeds|sun|river|castle|mountains|desert|big-wave|anvil|crown",
'tr':"barbed-star|sunrise|raven|crystal-growth|anchor|barn-owl|eagle-head|mountaintop|locked-fortress|vine-leaf|sand-castle|lighthouse|lion|pine-tree|sun-radiations|falcon-moon|heron|beech",
'de':"eagle-emblem|anvil|river|ship-wheel|charging-bull|wheat|hawk-emblem|wolf-head|barbed-star|castle|big-gear|linden-leaf|bear-head|imperial-crown|stone-bridge|deer-head|oak-leaf|sailboat",
'fr':"fleur-de-lys|sailboat|mountains|anchor|trefoil-lily|bridge|unicorn|oak|peaks|lion|lighthouse|sunrise|pine-tree|heron|eagle-head|knight-banner|sea-cliff|arch-bridge",
'it':"mountaintop|wolf-head|crested-helmet|castle|eagle-emblem|white-tower|dolphin|hawk-emblem|flower-star|swan|crown|rock|trident|raven|seahorse|laurel-crown|olive|fountain|stone-tower|bear-head",
'en':"tower-bridge|imperial-crown|anchor|oak-leaf|compass|oak|stone-bridge|swan-breeze|north-star-shuriken|raven|horse-head|wolf-howl|sun|water-mill|fox-head|sailboat|hawk-emblem|swan|anvil|stag-head",
'es':"sun-radiations|crown|sailboat|mountains|volcano|vine-leaf|stone-tower|horse-head|palm-tree|dolphin|moon|castle|trident|dove|olive|flower-star|wolf-howl|bull-horns|scarab-beetle|lighthouse"}
SY={k:v.split('|') for k,v in SY.items()}
I=json.load(open('../dl_gi/package/icons.json'));IC=I['icons'];AL=I.get('aliases',{})
for k,v in SY.items():
    assert len(v)==len(K[k]),(k,len(v),len(K[k]))
    bad=[x for x in v if x not in IC];assert not bad or print(k,bad) or 1
meta=json.load(open('../dl_gi/package/chars.json')) if 0 else None
C=dict(W="#f4f5f7",K="#16181d",R="#d5152b",B="#1c50c4",N="#15224f",Y="#ffd41c",G="#0f9150",S="#79bdee",M="#7c1836",O="#f26a1f",P="#5d2c92",E="#8f98a8",D="#a5121f",F="#0c5138",T="#1fb5b0",V="#c9a24a",I="#f4a6c0")
import re
KN=json.load(open('kn.json'))
def lum(h):
    v=[int(h[i:i+2],16)/255 for i in(1,3,5)];v=[x/12.92 if x<=.04045 else((x+.055)/1.055)**2.4 for x in v];return .2126*v[0]+.7152*v[1]+.0722*v[2]
def ct(a,b):
    a,b=sorted((lum(a),lum(b)));return(b+.05)/(a+.05)
used={};E={}
for k,ns in K.items():
    for i,n in enumerate(ns):
        kit=KN[n].split('|')[1];a,b=kit[0],kit[1]
        cand=[c for c in kit[1:4]+'WNY' if ct(C[a],C[c])>2.2]
        if ct(C[a],C[b])<1.7:b=cand[0]
        # belgi rangi: maydonda eng aniq ko'rinadigani, klub rangi ustun
        s=next((c for c in [b]+list(kit[2:4])+['W','N'] if ct(C[a],C[c])>3),'W' if lum(C[a])<.4 else 'N')
        L=(i*3+len(k)*2+ord(k[0]))%7
        y=SY[k][i];used.setdefault(y,len(used));E[n]=[L,used[y],a+b+s]
P=[]
for y in used:
    b=IC[y]['body'];d=re.findall(r' d="([^"]+)"',b);assert d,y
    P.append(' '.join(d))
names=list(used)
js="""/* Klub emblemalari: shu yerda chiziladi, haqiqiy klub emblemasiga aloqasi yo'q.
   Belgilar: game-icons.net mualliflari, CC BY 3.0 (rangi va joylashuvi o'zgartirilgan). Yaratuvchi: voice/nom/emb.py */
const C=%s;
const S=%s;
const E=%s;
const HS="M64 5C48 14 30 17 12 17V62C12 92 34 112 64 124C94 112 116 92 116 62V17C98 17 80 14 64 5Z",SW="M10 12Q64 2 118 12V66Q118 104 64 125Q10 104 10 66Z",HX="M64 3L116 24V84L64 125L12 84V24Z",FL="M18 8H110L118 26Q108 60 112 80Q100 112 64 125Q28 112 16 80Q20 60 10 26Z";
let u=0;const mx=(h,t,k)=>"#"+[1,3,5].map(i=>Math.round(parseInt(h.slice(i,i+2),16)*(1-k)+t*k).toString(16).padStart(2,"0")).join("");
const sy=(i,x,y,s,f,o)=>`<path d="${S[i]}" transform="translate(${x-s/2} ${y-s/2}) scale(${s/512})" fill="${f}"${o?` stroke="${o}" stroke-width="${26}" paint-order="stroke" stroke-linejoin="round"`:""}/>`;
const fs=(t,w,m)=>Math.min(m,w/(t.length*.66));
export const clubNames=()=>Object.keys(E);
export function emblem(n,size){const e=E[n],[L,i,c]=e,a=C[c[0]],b=C[c[1]],s=C[c[2]],id="em"+ ++u,big=size>=40,dk=mx(a,0,.32),T=n.toUpperCase(),rim=c[1]==="W"||c[1]==="Y"||c[1]==="V"?b:"#f4f5f7",ln=c[0]==="W"||c[0]==="Y"?"#16181d":dk;
let g="",sh="";const clip=d=>`<clipPath id="${id}"><path d="${d}"/></clipPath>`,wrap=(d,inner)=>`<defs>${clip(d)}</defs><g clip-path="url(#${id})">${inner}</g><path d="${d}" fill="none" stroke="${rim}" stroke-width="9"/><path d="${d}" fill="none" stroke="${ln}" stroke-width="4"/>`,R=(x,y,w,h,f)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}"/>`;
const tx=(t,x,y,w,m,f)=>`<text x="${x}" y="${y}" text-anchor="middle" font-family="Archivo,Arial Narrow,sans-serif" font-weight="800" font-stretch="75%%" font-size="${fs(t,w,m).toFixed(1)}" fill="${f}">${t}</text>`,on=h=>{const v=[1,3,5].map(k=>parseInt(h.slice(k,k+2),16));return v[0]*.3+v[1]*.59+v[2]*.11>140?"#16181d":"#fff"};
if(L===0)g=wrap(HS,R(0,0,128,128,a)+R(0,0,128,40,b)+R(0,38,128,4,ln)+(big?tx(T,64,33,90,15,on(b))+sy(i,64,76,60,s):sy(i,64,70,72,s,a)));
else if(L===1||L===5){const o=L===1?b:a,q=L===1?a:b,m=L===1?s:on(b)==="#fff"?"#fff":C[c[0]]===C.W||c[0]==="Y"?"#16181d":a,st=t=>`<circle cx="64" cy="64" r="${t}"`;g=`${st(61)} fill="${ln}"/>${st(59)} fill="${rim}"/>${st(56)} fill="${o}"/>${st(big?39:46)} fill="${q}" stroke="${rim}" stroke-width="3"/>`+sy(i,64,64,big?54:66,m);
if(big){const f=fs(T,128,13.5);g+=`<defs><path id="${id}" d="M64 64m-43.500 0a43.500 43.500 0 0 1 87 0"/></defs><text font-family="Archivo,Arial Narrow,sans-serif" font-weight="800" font-stretch="85%%" font-size="${f.toFixed(1)}" letter-spacing=".6" fill="${on(o)}" text-anchor="middle"><textPath href="#${id}" startOffset="50%%">${T}</textPath></text>`+[-1,0,1].map(k=>`<path d="M0-4.500L1.300-1.400 4.500-1.200 2 .9 2.800 4.200 0 2.400-2.800 4.200-2 .9-4.500-1.200-1.300-1.400Z" fill="${on(o)}" transform="translate(${64+k*17} ${112.500-Math.abs(k)*3})"/>`).join("")}}
else if(L===2){g=wrap(SW,R(0,0,128,128,a)+[0,1,2,3].map(k=>R(20+k*26,0,13,128,b)).join("")+`<circle cx="64" cy="60" r="36" fill="${a}" stroke="${rim}" stroke-width="4"/>`+sy(i,64,60,big?52:56,s))}
else if(L===3)g=wrap(HX,R(0,0,64,128,a)+R(64,0,64,128,mx(a,0,.22))+`<path d="M0 84L64 104L128 84V128H0Z" fill="${b}"/>`+sy(i,64,big?57:60,big?64:74,s,big?"":a));
else if(L===4)g=wrap(FL,R(0,0,128,128,a)+`<path d="M0 74L64 104L128 74V94L64 124L0 94Z" fill="${b}"/>`+sy(i,64,48,big?62:70,s));
else g=wrap(SW,R(0,0,128,128,a)+`<path d="M-6 104L104 -6H128V14L14 128H-6Z" fill="${b}" opacity=".9"/>`+`<path d="M64 24L98 60L64 98L30 60Z" fill="${a}" stroke="${rim}" stroke-width="4"/>`+sy(i,64,60,big?40:46,s));
return`<svg class="crest" role="img" aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 128 128">${g}</svg>`}
"""%(json.dumps(C,separators=(',',':')),json.dumps(P,separators=(',',':')),json.dumps(E,ensure_ascii=False,separators=(',',':')))
open('../live/src/emblem.js','w',encoding='utf8').write(js);print(len(js),len(used),[names.count(x) for x in []])
from collections import Counter
print(Counter((v[0],v[1],v[2]) for v in E.values()).most_common(2))
