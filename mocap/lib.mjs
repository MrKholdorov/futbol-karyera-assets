import fs from 'fs';import*as T from 'three';
export function load(n){const L=fs.readFileSync(`bvh/${n}.bvh`,'utf8').split(/\r?\n/);const js=[],st=[];let i=0,cur=null,end=false;
for(;i<L.length;i++){const w=L[i].trim().split(/\s+/);if(w[0]=='ROOT'||w[0]=='JOINT'){const j={n:w[1],p:cur,o:null,c:0};js.push(j);st.push(cur);cur=j}else if(w[0]=='End'){end=true;const j={n:cur.n+'_end',p:cur,c:0,o:null};js.push(j);st.push(cur);cur=j}else if(w[0]=='OFFSET')cur.o=new T.Vector3(+w[1],+w[2],+w[3]);else if(w[0]=='CHANNELS')cur.c=+w[1];else if(w[0]=='}')cur=st.pop();else if(w[0]=='MOTION')break}
const N=+L[i+1].split(':')[1];const F=[];for(let k=0;k<N;k++){const v=L[i+3+k].trim().split(/\s+/).map(Number);let q=0;const f={};for(const j of js){let pos=j.o.clone(),r=new T.Quaternion();if(j.c==6){pos.set(v[q],v[q+1],v[q+2]);q+=3}if(j.c){const d=Math.PI/180;r.setFromEuler(new T.Euler(v[q+2]*d,v[q+1]*d,v[q]*d,'ZYX'));q+=3}
if(j.p){const a=f[j.p.n];f[j.n]={p:pos.applyQuaternion(a.r).add(a.p),r:a.r.clone().multiply(r)}}else f[j.n]={p:pos,r}}F.push(f)}
return{js,F,dt:1/120}}
