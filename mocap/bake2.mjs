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

const med=a=>[...a].sort((x,y)=>x-y)[a.length>>1];
/* tos yo'li silliqlangan: tezlik va yo'nalish */
function path(F,w=18){const n=F.length,g=[];for(let i=0;i<n;i++){let x=0,z=0,k=0;for(let j=-w;j<=w;j++){const q=Math.max(0,Math.min(n-1,i+j)),c=1-Math.abs(j)/(w+1);x+=F[q].p.x*c;z+=F[q].p.z*c;k+=c}g.push([x/k,z/k])}return g.map((p,i)=>{const a=g[Math.max(0,i-6)],b=g[Math.min(n-1,i+6)],d=(Math.min(n-1,i+6)-Math.max(0,i-6))/120;return{x:p[0],z:p[1],v:Math.hypot(b[0]-a[0],b[1]-a[1])/d,h:Math.atan2(b[0]-a[0],b[1]-a[1])}})}
const meanface=(F,s,e)=>{let x=0,z=0;for(let i=s;i<e;i++){const a=face(F[i].w.hips);x+=Math.sin(a);z+=Math.cos(a)}return Math.atan2(x,z)};
/* aylanma siklni yonga/orqaga: tana oldinga qaragan holda */
function cyc2(n,file,lo,hi,s0,s1,B,o={}){let F=conv(load(file)).slice(1);let best=[9];for(let s=s0;s<s1;s+=2)for(let L=lo;L<=hi;L++){if(s+L+B>=F.length)break;const d=dist(F[s],F[s+L])+dist(F[s+6],F[Math.min(F.length-1,s+L+6)]);if(d<best[0])best=[d,s,L]}
 const[d,s,L]=best,a=F[s].p,b=F[s+L].p,h=Math.atan2(b.x-a.x,b.z-a.z),sp=Math.hypot(b.x-a.x,b.z-a.z)/(L/120);const f=meanface(F,s,s+L);let r=Math.atan2(Math.sin(h-f),Math.cos(h-f));F=rot(F,-f);if(o.dir&&Math.sign(r)!==o.dir){F=mirror(F);r=-r}
 const all=detrend2(F,s,L);while(all.length<L+B)all.push(all.at(-1));let A=ground(all.slice(0,L));A=loopb(A,ground(all.slice(L,L+B)),B);console.log(n,file,'d',d.toFixed(3),'s',s,'L',L,'v',sp.toFixed(2),'rel',(r*57.3).toFixed(0));add(n,A,{loop:1,st:3,meta:{speed:sp,rel:r}})}
cyc2('shuf','102_27',44,90,36,100,8,{dir:1});cyc2('shufB','102_28',44,90,384,412,8,{dir:1});cyc2('shufC','102_28',44,90,190,215,8,{dir:1});cyc2('shufD','102_28',44,90,505,560,8,{dir:1});
cyc2('back','143_39',95,150,330,440,12);
/* bir martalik: yo'lga nisbatan burchakda, tezlik jadvali bilan */
function one(n,file,s,e,o={}){let F=conv(load(file)).slice(1);if(o.mirror)F=mirror(F);const P=path(F);let hl=0,A=F.slice(s,e).map((f,i)=>{const q=P[s+i];if(q.v>.9)hl=q.h;else if(i===0)hl=P[e-1].h;const h=o.fix?P[o.fix].h:hl;const r=Q().setFromAxisAngle(V(0,1,0),-h),w={};for(const b of BN)w[b]=r.clone().multiply(f.w[b]);return{w,p:V(0,f.p.y,0),low:f.low}});A=ground(A);const sp=[];for(let i=0;i<A.length;i+=3)sp.push(+P[s+i].v.toFixed(2));const tu=(P[e-1].h-P[s].h);console.log(n,file,(A.length/120).toFixed(2)+'s','v',sp.filter((_,i)=>i%5===0).join(' '),'burilish',(Math.atan2(Math.sin(tu),Math.cos(tu))*57.3).toFixed(0),'yuz',face(A[0].w.hips).toFixed(2),face(A.at(-1).w.hips).toFixed(2));add(n,A,{st:3,meta:{sp}})}
one('stop','143_02',40,185,{fix:60});
one('stop2','127_19',50,215,{fix:60});
one('go','102_30',8,150,{fix:150});
one('cutL','16_52',24,120,{});
one('cutL2','16_51',30,130,{});
// yozish: eski fayl + yangi kliplar
const ob=fs.readFileSync('../live/public/hero/mocap.bin'),hn=ob.readUInt32LE(0),hd=JSON.parse(ob.slice(4,4+hn));const od=ob.slice(4+hn);let off=od.length/2;const buf=[od];
for(const n of Object.keys(clips)){const c=clips[n];const nf=c.fr.length;const a=new Int16Array(nf*55);let q=0,prev={};for(const f of c.fr){for(const b of BN){const l=PA[b]?f.w[PA[b]].clone().invert().multiply(f.w[b]):f.w[b].clone();if(prev[b]&&prev[b].dot(l)<0)l.set(-l.x,-l.y,-l.z,-l.w);prev[b]=l;for(const x of[l.x,l.y,l.z,l.w])a[q++]=Math.round(x*32767)}a[q++]=Math.round(f.p.x*4000);a[q++]=Math.round(f.p.y*4000);a[q++]=Math.round(f.p.z*4000)}
 hd.c[n]={n:nf,fps:c.fps,l:c.loop?1:0,o:off,...(c.speed&&{v:+c.speed.toFixed(3),r:+c.rel.toFixed(3)}),...(c.sp&&{s:c.sp})};off+=a.length;buf.push(Buffer.from(a.buffer))}
const h=Buffer.from(JSON.stringify(hd));const pad=Buffer.alloc((4-(h.length%4))%4,32);const L=Buffer.alloc(4);L.writeUInt32LE(h.length+pad.length);const out=Buffer.concat([L,h,pad,...buf]);fs.writeFileSync('mocap2.bin',out);console.log('bytes',out.length);
