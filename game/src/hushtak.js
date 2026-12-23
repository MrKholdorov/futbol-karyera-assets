/* Sudya hushtagi: ichida sharchasi titraydigan hushtak, to'liq hisoblab yaratiladi (fayl yo'q). Har vaziyatning o'z signali bor.
   Har bir signal: [boshlanishi, davomiyligi, kuchi] */
export const SIG={kick:[[0,.42,.9]],foul:[[0,.3,1]],hard:[[0,.2,1],[.29,.62,1]],pen:[[0,.95,1]],off:[[0,.24,.85]],ready:[[0,.22,.75]],goal:[[0,.62,.85]],half:[[0,.3,.95],[.46,.95,1]],full:[[0,.32,.95],[.48,.32,.95],[.96,1.35,1]]};
const PI2=Math.PI*2,TAIL=.55;
export function render(kind,sr=44100){const S=SIG[kind]||SIG.foul,end=Math.max(...S.map(x=>x[0]+x[1]))+TAIL,n=Math.ceil(end*sr),o=new Float32Array(n);let seed=kind.length*7919+17;const R=()=>(seed=seed*48271%2147483647)/1073741823.5-1;
for(const[t0,d,g]of S){const i0=t0*sr|0,m=d*sr|0;let p1=0,p2=0,pt=0,j=0,b0=0,b1=0;const f0=2870*(1+R()*.012),tr=36+R()*3;
for(let i=0;i<m;i++){const t=i/sr,u=t/d,at=Math.min(1,t/.018),rl=Math.min(1,(d-t)/.045),env=at*Math.sqrt(Math.max(0,rl))*(.86+.14*Math.sin(Math.PI*Math.min(1,u*1.2)));if(i%96===0)j+=(R()-j)*.18;/* sharcha aylanishi: ohang va kuch tebranadi */pt+=PI2*tr*(1+j*.35)/sr;const tl=Math.sin(pt),f=f0*(1-.13*Math.exp(-t/.016)-.05*Math.exp(-(d-t)/.02))*(1+.02*tl+j*.006);p1+=PI2*f/sr;p2+=PI2*f*1.098/sr;
const am=.7+.3*Math.sin(pt+.9),x=Math.sin(p1)+.42*Math.sin(p2)+.13*Math.sin(p1*2)+.05*Math.sin(p1*3);/* puflash shovqini hushtak ohangi atrofida */const w=PI2*f0/sr,r=.965,nz=R();const y=nz+2*r*Math.cos(w)*b0-r*r*b1;b1=b0;b0=y;o[i0+i]+=env*g*(x*am*.52+y*.013)}}
/* stadion aks-sadosi */
const taps=[[.031,.16],[.057,.12],[.093,.1],[.141,.08],[.197,.06],[.271,.042],[.36,.028]],w=new Float32Array(o);for(const[t,g]of taps){const k=t*sr|0;let l=0;for(let i=k;i<n;i++){l+=(o[i-k]-l)*.5;w[i]+=l*g}}let mx=0;for(const v of w)mx=Math.max(mx,Math.abs(v));for(let i=0;i<n;i++)w[i]/=mx;return w}
const BUF=new Map;const buf=(c,k)=>{let b=BUF.get(k);if(!b){const d=render(k,22050);b=c.createBuffer(1,d.length,22050);b.getChannelData(0).set(d);BUF.set(k,b)}return b};
/* oldindan tayyorlash: o'yin vaqtida kechikish bo'lmasin */
export const warm=c=>{Object.keys(SIG).forEach((k,i)=>setTimeout(()=>{try{buf(c,k)}catch{}},400+i*180))};
export function blow(c,out,kind,vol=.34){const s=c.createBufferSource(),g=c.createGain();s.buffer=buf(c,kind);g.gain.value=vol;s.connect(g);g.connect(out);s.start();s.onended=()=>g.disconnect()}
