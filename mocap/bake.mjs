import {load} from './lib.mjs';import*as T from 'three';import fs from 'fs';
const V=(x,y,z)=>new T.Vector3(x,y,z),Q=()=>new T.Quaternion();
const BN=['hips','torso','head','armL','foreL','armR','foreR','legL','shinL','legR','shinR','footL','footR'],PA={hips:null,torso:'hips',head:'torso',armL:'torso',foreL:'armL',armR:'torso',foreR:'armR',legL:'hips',shinL:'legL',legR:'hips',shinR:'legR',footL:'shinL',footR:'shinR'};
const SRC={hips:'Hips',torso:'Spine1',head:'Head',armL:'RightArm',foreL:'RightForeArm',armR:'LeftArm',foreR:'LeftForeArm',legL:'RightUpLeg',shinL:'RightLeg',legR:'LeftUpLeg',shinR:'LeftLeg',footL:'RightFoot',footR:'LeftFoot'};
const CH={armL:'RightForeArm',foreL:'RightHand',armR:'LeftForeArm',foreR:'LeftHand',legL:'RightLeg',shinL:'RightFoot',legR:'LeftLeg',shinR:'LeftFoot'};
const D=V(0,-1,0);
function conv(m){// world quats per frame
 const f0=m.F[0];const pre={},inv={};for(const b of BN){inv[b]=f0[SRC[b]].r.clone().invert();pre[b]=Q();if(CH[b]){const d=f0[CH[b]].p.clone().sub(f0[SRC[b]].p).normalize();pre[b].setFromUnitVectors(D,d)}}
 const hip0=f0.Hips.p.y-Math.min(f0.LeftToeBase.p.y,f0.RightToeBase.p.y);const k=.86/hip0;
 let lows=m.F.slice(1).map(f=>Math.min(f.LeftToeBase.p.y,f.RightToeBase.p.y,f.LeftFoot.p.y-.8,f.RightFoot.p.y-.8)).sort((a,b)=>a-b);const fl=lows[Math.floor(lows.length*.05)];
 return m.F.map(f=>{const w={};for(const b of BN)w[b]=f[SRC[b]].r.clone().multiply(inv[b]).multiply(pre[b]);
  // shin direction exact (knee) from positions
  const low=Math.max(0,(Math.min(f.LeftToeBase.p.y,f.RightToeBase.p.y,f.LeftFoot.p.y-.8,f.RightFoot.p.y-.8)-fl)*k);
  return{w,p:V(f.Hips.p.x*k,(f.Hips.p.y-fl)*k,f.Hips.p.z*k),low}})}
const mir=q=>q.clone().set(q.x,-q.y,-q.z,q.w);const SW=b=>b.endsWith('L')?b.slice(0,-1)+'R':b.endsWith('R')?b.slice(0,-1)+'L':b;
const mirror=F=>F.map(f=>{const w={};for(const b of BN)w[SW(b)]=mir(f.w[b]);return{w,p:V(-f.p.x,f.p.y,f.p.z),low:f.low}});
const rot=(F,a)=>{const r=Q().setFromAxisAngle(V(0,1,0),a);return F.map(f=>{const w={};for(const b of BN)w[b]=r.clone().multiply(f.w[b]);return{w,p:f.p.clone().applyQuaternion(r),low:f.low}})};
export const LEN={th:.4,sh:.4,hx:.092,hy:-.05};
export function feet(f,p){const r={};for(const s of['L','R']){const sx=s=='L'?-1:1;const hip=V(sx*LEN.hx,LEN.hy,0).applyQuaternion(f.w.hips).add(p);const kn=V(0,-LEN.th,0).applyQuaternion(f.w['leg'+s]).add(hip);const an=V(0,-LEN.sh+.03,0).applyQuaternion(f.w['shin'+s]).add(kn);const toe=V(0,-.06,.155).applyQuaternion(f.w['foot'+s]).add(an);const heel=V(0,-.06,-.05).applyQuaternion(f.w['foot'+s]).add(an);r[s]={an,toe,heel,kn}}return r}
function ground(F){const c=F.map(f=>{const r=feet(f,f.p);const lo=Math.min(r.L.toe.y,r.L.heel.y,r.R.toe.y,r.R.heel.y);return f.low-lo});const n=F.length;F.forEach((f,i)=>{let s=0,k=0;for(let j=-3;j<=3;j++){const q=Math.max(0,Math.min(n-1,i+j));s+=c[q];k++}f.p.y+=s/k});return F}
const face=q=>{const v=V(0,0,1).applyQuaternion(q);return Math.atan2(v.x,v.z)};
const dist=(a,b)=>{let s=0;for(const x of BN)s+=1-Math.abs(a.w[x].dot(b.w[x]));return s};
const slerpF=(a,b,t)=>{const w={};for(const x of BN)w[x]=a.w[x].clone().slerp(b.w[x],t);return{w,p:a.p.clone().lerp(b.p,t),low:a.low+(b.low-a.low)*t}};
function detrend(F,loop){const n=F.length,a=F[0].p.clone(),b=F[n-1].p.clone();return F.map((f,i)=>{const t=i/(n-1);return{...f,p:V(f.p.x-a.x-(b.x-a.x)*t,f.p.y,f.p.z-a.z-(b.z-a.z)*t)}})}
function loopb(F,ext,B){// F len n, ext frames after end; blend tail to head
 const n=F.length;return F.map((f,i)=>i<B?slerpF(ext[i],f,(i+1)/(B+1)):f)}
const clips={};
function add(n,F,o={}){const st=o.st||4;const fr=[];for(let i=0;i<F.length;i+=st)fr.push(F[i]);clips[n]={fps:120/st*(o.rate||1),loop:!!o.loop,...o.meta,fr}}
function cycle(n,file,lo,hi,s0,s1,st=2){let F=conv(load(file)).slice(1);let best=[9];for(let s=s0;s<s1;s+=2)for(let L=lo;L<=hi;L+=1){if(s+L+(n=='sprint'?1:10)>=F.length)break;const d=dist(F[s],F[s+L])+dist(F[s+6],F[Math.min(F.length-1,s+L+6)]);if(d<best[0])best=[d,s,L]}
 const[d,s,L]=best;const a=F[s].p,b=F[s+L].p;const h=Math.atan2(b.x-a.x,b.z-a.z);F=rot(F,-h);const sp=Math.hypot(b.x-a.x,b.z-a.z)/(L/120);const all=detrend2(F,s,L);let A=ground(all.slice(0,L));while(all.length<L+18)all.push(all.at(-1));const B=n=='sprint'?18:10;A=loopb(A,ground(all.slice(L,L+B)),B);console.log(n,file,'d',d.toFixed(3),'s',s,'L',L,'speed',sp.toFixed(2));
 // phase align: left foot strike at 0 => rotate so that legL most forward
 let bi=0,bv=-9;A.forEach((f,i)=>{const r=feet(f,f.p);const v=r.L.an.z-r.R.an.z;if(v>bv){bv=v;bi=i}});A=[...A.slice(bi),...A.slice(0,bi)];add(n,A,{loop:1,st,meta:{speed:sp,dur:L/120}})}
function detrend2(F,s,L){const a=F[s].p.clone(),b=F[s+L].p.clone();return F.slice(s,s+L+20).map((f,i)=>({...f,p:V(f.p.x-a.x-(b.x-a.x)*i/L,f.p.y,f.p.z-a.z-(b.z-a.z)*i/L)}))}
cycle('walk','02_01',115,150,20,150,4);
cycle('jog','35_17',78,100,5,70);
cycle('run','09_01',70,95,5,60);
cycle('sprint','143_01',80,90,2,12);
function stand(n,file,s,e,o={}){let F=conv(load(file));const B=o.loop?(o.B||60):0;let h=0;let sx=0,sz=0;for(let i=s;i<e;i+=5){const a=face(F[i].w.hips);sx+=Math.sin(a);sz+=Math.cos(a)}h=o.h0!==undefined?face(F[o.h0].w.hips):Math.atan2(sx,sz);F=rot(F,-h);if(o.mirror)F=mirror(F);let A=F.slice(s,e);const o0=o.c?A[0].p.clone():A.reduce((q,f)=>q.add(f.p),V(0,0,0)).multiplyScalar(1/A.length);let ex=F.slice(e,e+B);const sh=f=>({...f,p:V(f.p.x-o0.x,f.p.y,f.p.z-o0.z)});A=A.map(sh);ex=ex.map(sh);if(!o.free){A=ground(A);if(B)ex=ground(ex)}if(o.loop)A=loopb(A,ex,B);add(n,A,{loop:o.loop,st:o.st||6,rate:o.rate,meta:o.meta});console.log(n,(A.length/120/(o.rate||1)).toFixed(2)+'s')}
stand('idle','139_02',60,860,{loop:1,st:10});
stand('idle2','77_04',60,60+600,{loop:1,st:10});
stand('ready','77_03',480,880,{loop:1,st:8});
stand('gk','140_06',1000,1500,{loop:1,st:8});
stand('joy','33_02',612,1130,{st:6,h0:700});
stand('yes','79_69',95,520,{st:6});
stand('upset','79_74',185,560,{st:6});
stand('sad','79_71',90,560,{st:8});
stand('flip','87_04',78,214,{st:4,h0:60,c:1});
stand('spin','75_08',205,372,{st:4,h0:200,c:1});
stand('roll','127_23',40,275,{st:4,h0:20,c:1,free:1});
stand('jump','13_39',60,262,{st:4,c:1});
// kicks
function kick(n,file,pre,post){let F=conv(load(file));F=mirror(F);// kicking foot now R (+x)
 let bi=0,bv=0;for(let i=60;i<F.length-8;i++){const a=feet(F[i-3],F[i-3].p).R.toe,b=feet(F[i+3],F[i+3].p).R.toe;const v=Math.hypot(b.x-a.x,b.y-a.y,b.z-a.z)/.05;if(v>bv){bv=v;bi=i}}
 const a=feet(F[bi-3],F[bi-3].p).R.toe,b=feet(F[bi+3],F[bi+3].p).R.toe;const h=Math.atan2(b.x-a.x,b.z-a.z);F=rot(F,-h);
 let A=ground(F.slice(bi-pre,bi+post));const t=feet(A[pre],A[pre].p).R.toe;const pl=feet(A[pre],A[pre].p).L.an;A=A.map(f=>({...f,p:V(f.p.x-t.x,f.p.y,f.p.z-t.z-.1)}));
 const s=A[0].p,e=A.at(-1).p;console.log(n,file,'contact',bi,'footspeed',bv.toFixed(1),'toeY',t.y.toFixed(2),'start',s.x.toFixed(2),s.z.toFixed(2),'at',A[pre].p.x.toFixed(2),A[pre].p.z.toFixed(2),'plant',(pl.x-t.x).toFixed(2),(pl.z-t.z).toFixed(2),'end',e.x.toFixed(2),e.z.toFixed(2),'face end',face(A.at(-1).w.hips).toFixed(2));add(n,A,{st:3,meta:{contact:pre/120}})}
for(const[n,f]of[['k1','10_01'],['k2','10_02'],['k3','10_03'],['k5','10_05'],['k6','10_06'],['k11','11_01']])try{kick(n,f,110,130)}catch(e){console.log(n,e.message)}
// write
const keep=process.argv[2]?process.argv[2].split(','):Object.keys(clips);const hd={b:BN,c:{}};let off=0;const buf=[];
for(const n of keep){const c=clips[n];const nf=c.fr.length;const a=new Int16Array(nf*(13*4+3));let q=0,prev={};for(const f of c.fr){for(const b of BN){const l=PA[b]?f.w[PA[b]].clone().invert().multiply(f.w[b]):f.w[b].clone();if(prev[b]&&prev[b].dot(l)<0)l.set(-l.x,-l.y,-l.z,-l.w);prev[b]=l;for(const x of[l.x,l.y,l.z,l.w])a[q++]=Math.round(x*32767)}a[q++]=Math.round(f.p.x*4000);a[q++]=Math.round(f.p.y*4000);a[q++]=Math.round(f.p.z*4000)}
 hd.c[n]={n:nf,fps:c.fps,l:c.loop?1:0,o:off,...(c.speed&&{v:+c.speed.toFixed(3)}),...(c.contact&&{k:c.contact})};off+=a.length;buf.push(Buffer.from(a.buffer))}
const h=Buffer.from(JSON.stringify(hd));const pad=Buffer.alloc((4-(h.length%4))%4,32);const L=Buffer.alloc(4);L.writeUInt32LE(h.length+pad.length);const out=Buffer.concat([L,h,pad,...buf]);fs.writeFileSync('mocap.bin',out);console.log('bytes',out.length);
