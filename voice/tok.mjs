// wav -> [[belgi, vaqt]] ; 28 s bo'laklarda, jim joydan kesib
import ort from"onnxruntime-node";import{readFileSync as r,writeFileSync as w}from"node:fs";const O={intraOpNumThreads:2};const A=await ort.InferenceSession.create("../stt/features.onnx",O),B=await ort.InferenceSession.create("../stt/ctc.onnx",O),TK=JSON.parse(r("../stt/tokens.json"));
for(const F of process.argv.slice(2)){const b=r(F),h=b.indexOf("data")+8,x=new Int16Array(b.buffer.slice(b.byteOffset+h,b.byteOffset+h+((b.length-h)&~1))),R=24000,out=[];let s=0;
while(s<x.length){let e=Math.min(x.length,s+26*R);if(e<x.length){let best=1e18,bi=e;for(let c=s+18*R;c<e;c+=1200){let q=0;for(let i=c-3600;i<c+3600;i+=4)q+=Math.abs(x[i]);if(q<best){best=q;bi=c}}e=bi}
const n=Math.floor((e-s)/1.5),m=n+12000,a=new Float32Array(m);for(let i=0;i<n;i++){const q=s+i*1.5,j=q|0;a[i+6000]=((x[j]||0)*(1-q+j)+(x[j+1]||0)*(q-j))/32768}
const f=await A.run({audio:new ort.Tensor("float32",a,[1,m])}),o=await B.run({features:f.features,feature_lengths:f.length}),[,S,V]=o.log_probs.dims,d=o.log_probs.data;let l=-1;for(let i=0;i<S;i++){let k=0;for(let v=1;v<V;v++)if(d[i*V+v]>d[i*V+k])k=v;if(k!==l&&k<TK.length)out.push([TK[k],+(s/R+i/S*m/16000-.375).toFixed(3)]);l=k}s=e}
w(F.replace(/wav$/,"tok"),JSON.stringify(out));console.log(F,out.length,out.slice(0,30).map(z=>z[0]).join(""))}
