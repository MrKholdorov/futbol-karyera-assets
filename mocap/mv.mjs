/* animatsiya o'lchovi: node mv.mjs <src papka> <mocap.bin> [soniya] */
import fs from'fs';import path from'path';import{pathToFileURL as U}from'url';
const S=path.resolve(process.argv[2]),bin=process.argv[3],SEC=+(process.argv[4]||40);
globalThis.window=globalThis;globalThis.localStorage={getItem(){return null},setItem(){}};globalThis.fetch=async()=>({ok:true,arrayBuffer:async()=>{const b=fs.readFileSync(bin);return b.buffer.slice(b.byteOffset,b.byteOffset+b.length)}});
const T=await import(U(S+'/../node_modules/three/build/three.module.js').href).catch(()=>import('three'));
const{Sim}=await import(U(S+'/sim.js').href),M=await import(U(S+'/mocap.js').href);await M.ready;const hy=Math.hypot,PI=Math.PI;
const src=fs.readFileSync(S+'/match3d.js','utf8'),i0=src.indexOf('function snapP('),i1=src.indexOf('\n',i0);const natS=/import\{[^}]*nat[^}]*\}/.test(src);const sm=await import(U(S+'/sim.js').href);const nat=sm.nat||(p=>p.i%4===1);const snapP=new Function('hy','PI','nat','return '+src.slice(i0,i1))(hy,PI,nat);
const near=(src.match(/function rivals\([\s\S]*?\n/)||[''])[0];const rivals=near?new Function('hy','return '+near)(hy):null;
const B=["hips","torso","head","armL","foreL","armR","foreR","legL","shinL","legR","shinR","footL","footR"];
const mk=i=>{const a={root:new T.Object3D,_i:i};a.root.rotation.order="YXZ";const k=1;a.root.scale.setScalar(k);for(const b of B)a[b]=new T.Object3D;return a};
const V=()=>new T.Vector3,Q=()=>new T.Quaternion;function fk(a){const o=a._m.o,r=[],R=a.root;for(const[x,l,s,f]of[[-.092,7,8,11],[.092,9,10,12]]){const h=V().set(x,-.05,0).applyQuaternion(o.q[0]).add(o.p),g=o.q[0].clone().multiply(o.q[l]);h.add(V().set(0,-.4,0).applyQuaternion(g));g.multiply(o.q[s]);h.add(V().set(0,-.37,0).applyQuaternion(g));g.multiply(o.q[f]);const w=q=>V().set(0,-.06,q).applyQuaternion(g).add(h).applyQuaternion(R.quaternion).multiplyScalar(R.scale.x).add(R.position);r.push([w(.155),w(-.05),w(.05)])}return r}
const st={};const add=(k,v)=>(st[k]||(st[k]=[])).push(v);const mvs={},locs={};let pops=0,frames=0;
const run=seed=>{const mkT=()=>Array.from({length:11},()=>({ovr:75}));const s=new Sim({teams:[mkT(),mkT()],seed,human:-1,half:150,diff:.6});const A=s.all.map((p,i)=>mk(i)),ball=new T.Object3D,pr=[],pq=[];const N=SEC*60;const dt=1/60;
for(let n=0;n<N;n++){s.step(dt);const ev=s.ev.splice(0);const b=s.b,fr=s.all.map(p=>snapP(p,b,s));ball.position.set(b.x,b.h+.12,b.y);if(rivals)rivals(fr);
for(let i=0;i<22;i++){const z=fr[i];if(z.off)continue;const a=A[i];a.root.position.set(z.x,0,z.y);a.root.visible=true;M.live(a,z,dt,i,ball,A[9]);if(!a._m)continue;const f=fk(a),m=a._m;if(m.mv)mvs[m.mv.n]=(mvs[m.mv.n]||0)+1;if(m.loc)locs[m.loc]=(locs[m.loc]||0)+1;
const rel=Math.abs(Math.atan2(Math.sin(PI/2-Math.atan2(z.vy,z.vx)-z.f),Math.cos(PI/2-Math.atan2(z.vy,z.vx)-z.f)));const cat=z.act?null:z.v<.5?'tik':rel>2.3?'orqaga':rel>.85?'yonga':m.dc_<-8?'toxtash':z.v<3?'yurish':z.v<6?'yugurish':'sprint';
const j=m.ja=(m.ja||0);if(pr[i]&&cat&&hy(z.x-pr[i].x,z.y-pr[i].y)<.4){for(let k=0;k<2;k++){const lo=Math.min(f[k][0].y,f[k][1].y);if(lo<.03){const w=f[k][0].y<f[k][1].y?0:1;const d=hy(f[k][w].x-pr[i].f[k][w].x,f[k][w].z-pr[i].f[k][w].z)/dt;add('sirpanish '+cat,d)}}
frames++;let mx=0;for(let k=0;k<11;k++)mx=Math.max(mx,2*Math.acos(Math.min(1,Math.abs(m.o.q[k].dot(pr[i].q[k]))))/dt);if(mx>28)pops++;const acc=z.v-(pr[i].v||0);m.dc_=(m.dc_||0)*.8+acc/dt*.2}
pr[i]={x:z.x,y:z.y,f,v:z.v,q:m.o.q.map(q=>q.clone())}}
for(const e of ev){if(e.k==='dt'){const p=e.p,i=s.all.indexOf(p),f=pr[i]&&pr[i].f;if(!f)continue;const D=Math.min(...f.flatMap(x=>x.map(w=>hy(w.x-b.x,w.z-b.y))));add('oyoq-top dribling',D)}}
for(const p of s.all)if(p.k===null&&p._k&&pr[s.all.indexOf(p)]){}
for(let i=0;i<22;i++){const p=s.all[i],z=fr[i];if(z.act&&(z.act==='pass'||z.act==='shot'||z.act==='long')&&z.at>=z.w&&z.at-dt<z.w&&pr[i]&&z.sk!=='heel'&&z.sk!=='volley'){const D=Math.min(...pr[i].f.flatMap(x=>x.map(w=>hy(w.x-b.x+b.vx*dt,w.z-b.y+b.vy*dt))));add('oyoq-top '+z.act,D)}}}};
for(const k of[3,8])run(k);
const q=(a,f)=>a.sort((x,y)=>x-y)[Math.min(a.length-1,a.length*f|0)].toFixed(2);for(const k of Object.keys(st).sort())console.log(k.padEnd(22),'n',String(st[k].length).padEnd(6),'50%',q(st[k],.5),'90%',q(st[k],.9));console.log('sakrash (28 rad/s dan tez)',(1e3*pops/frames).toFixed(2)+'‰','harakatlar',JSON.stringify(mvs),JSON.stringify(locs));
