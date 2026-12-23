globalThis.window=globalThis;globalThis.localStorage={getItem(){return null},setItem(){}};
const{Sim}=await import(process.argv[2]);const N0=+process.argv[3],N=+process.argv[4],R={},c=(k,v=1)=>R[k]=(R[k]||0)+v;let n=0;
for(let i=N0;i<N0+N;i++){const mk=()=>Array.from({length:11},()=>({ovr:66}));const s=new Sim({teams:[mk(),mk()],style:["bal","bal"],seed:i*7919+3,human:-1,diff:.5,half:150,first:i%2});const cu=new Map;let ks=null;
while(!s.over){s.step(1/60);for(const e of s.ev.splice(0)){if(e.k==="kick")c("k:"+(e.kind)+":"+e.p.sk),ks=e;if(e.k==="shot")c("s:"+(e.head?"bosh":"")+e.sk);if(e.k==="goal"){c("GOL");const h=s.b.last;c("g:"+(e.og?"o'z":""))}if(e.k==="head")c("bosh"+(e.p.cue==="leap"?"-sakrab":""));if(e.k==="save")c("save"+(e.p.dv&&e.p.dv.sm?"-ostiga":""));if(e.k==="parry")c(e.tip?"tip":"parry");if(e.k==="corner")c("corner")}
const b=s.b;if(b.held&&!s.hh&&b.own){c("gk-ushlash");if(s.h0>1.6)c("gk-ushlash-baland")}s.hh=b.held;s.h0=b.h;for(const p of s.all){if(p.cue&&p.cue!==cu.get(p)&&(p.cue==="leap"||p.cue==="set"))c("cue:"+p.cue+(p.gk?"-gk":"")+(p.cue==="leap"&&p.gk&&p.cs<0?"-musht":""));cu.set(p,p.cue);if(!isFinite(p.x+p.f+s.b.x+s.b.h))c("NAN");if(p.act==="bike"&&!p.bk_){p.bk_=1;c("bike")}else if(p.act!=="bike")p.bk_=0}}
n++;}
console.log(n,Object.keys(R).sort().map(k=>k+" "+(R[k]/n).toFixed(1)).join(" | "));
