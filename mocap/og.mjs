globalThis.window=globalThis;globalThis.localStorage={getItem(){return null},setItem(){}};
const{Sim}=await import(process.argv[2]);let og=0,gk=0,g=0,tip=0,tg=0;const N0=+process.argv[3],N=+process.argv[4];
for(let i=N0;i<N0+N;i++){const mk=()=>Array.from({length:11},()=>({ovr:66}));const s=new Sim({teams:[mk(),mk()],seed:i*7919+3,human:-1,diff:.5,half:150,first:i%2});let lt=-9;while(!s.over){s.step(1/60);for(const e of s.ev.splice(0)){if(e.k==="parry"&&e.tip){tip++;lt=s.t}if(e.k==="goal"){g++;if(e.og){og++;if(e.p&&e.p.gk)gk++}if(s.t-lt<1)tg++}}}}
console.log(process.argv[2].slice(-22),"o'yin",N,"gol",g,"avtogol",og,"darvozabondan",gk,"tip",tip,"tipdan keyin gol",tg);
