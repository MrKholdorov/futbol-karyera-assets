/* Yon sudyalar: ofsayd chizig'i bo'ylab yuradi, bayroq bilan ishora beradi */
import*as T from"three";import{live}from"./mocap.js";
const L=52.5,W=34,PI=Math.PI,cl=(v,a,b)=>Math.max(a,Math.min(b,v)),hy=Math.hypot,wr=a=>Math.atan2(Math.sin(a),Math.cos(a));
function flag(c){const g=new T.Group,p=new T.Mesh(new T.CylinderGeometry(.011,.011,.62,5),new T.MeshBasicMaterial({color:"#e9e4d6"}));p.position.y=-.26;g.add(p);const q=new T.PlaneGeometry(.4,.32,6,1);q.translate(.2,0,0);const m=new T.Mesh(q,new T.MeshLambertMaterial({color:c,side:T.DoubleSide}));m.position.y=-.4;g.add(m);g.position.set(0,-.34,.02);g._c=m;return g}
/* s=1: yaqin chiziq, maydonning x>0 yarmi; s=-1: narigi chiziq, x<0 yarmi */
export function setup(g,F,mk){g.ys=[1,-1].map((s,i)=>{const a=mk(i),f=flag(i?"#ffb400":"#ff4a1c");a.foreR.add(f);F.scene.add(a.root);return{a,f,s,x:s*20,y:s*(W+1),v:0,h:s>0?-PI/2:PI/2,gs:null,q:[]}})}
export function end(g,dispose){for(const r of g.ys||[]){r.f.traverse(o=>{o.geometry&&o.geometry.dispose();o.material&&o.material.dispose()});dispose(r.a)}g.ys=null}
const sig=(r,...q)=>{r.q=q;r.gt=0;r.wave=0};
export function ev(g,e){const Y=g.ys;if(!Y||g.sim.so)return;const s=g.sim,b=s.b,by=x=>Y[x>=0?0:1];switch(e.k){
case"offside":{const r=by(s.T[e.p.t].dir),near=Math.abs(e.p.y-r.y);sig(r,["fup",1.5],[near<24?"flow":near<45?"fmid":"fhigh",1.3]);break}
case"throw":{const r=Y.find(r=>Math.sign(b.y)===r.s)&&Math.abs(b.x)<L?by(b.x):null;if(r&&e.t!==undefined)sig(r,["fdir",1.6,s.T[e.t].dir]);break}
case"corner":{sig(by(b.x),["fdown",1.5,Math.sign(b.x)]);break}
case"out":{sig(by(b.x),["fmid",1.4]);break}
case"goal":{const r=by(s.T[e.t].dir);r.run=e.vr&&e.vr.m>0?0:2.2;break}
case"cut":for(const r of Y){r.q=[];r.run=0}}}
export function step(g,dt,F){const Y=g.ys;if(!Y)return;const s=g.sim,b=s.b,now=g.t;for(const r of Y){
/* himoyaning oxirgi chizig'i yoki to'p: qaysi biri darvozaga yaqin bo'lsa */
const t=s.T[0].dir===r.s?1:0,xs=s.T[t].p.filter(p=>!p.off).map(p=>p.x*r.s).sort((a,c)=>c-a),ln=Math.max(xs[1]??0,b.own&&b.own.gk?0:b.x*r.s,0);let tx=cl(ln,.6,L)*r.s;const S=s.set;if(s.phase==="set"&&S){if(S.type==="corner"&&b.x*r.s>0){tx=r.s*(L+.7)}else if(S.type==="pen"&&b.x*r.s>0)tx=r.s*L}
if(r.run>0){r.run-=dt;tx=r.x-r.s*6}const d=tx-r.x,vt=r.q.length?0:Math.abs(d)<.35?0:Math.sign(d)*Math.min(7.6,Math.abs(d)*2.1);r.v+=(vt-r.v)*Math.min(1,dt*6);r.x=cl(r.x+r.v*dt,-L-1,L+1);const v=Math.abs(r.v)<.12?0:Math.abs(r.v),fc=r.s>0?-PI/2:PI/2,h=v>2.4?(r.v>0?0:PI):fc;r.h+=wr(h-r.h)*Math.min(1,dt*7);
let gs=null;if(r.q.length){r.gt=(r.gt||0)+dt;gs=r.q[0][0];if(r.a._m)r.a._m.pa=r.q[0][2]?(r.q[0][2]>0?PI/2:-PI/2):null;if(r.gt>r.q[0][1]){r.q.shift();r.gt=0}}
r.a.root.visible=true;r.a.root.position.set(r.x,0,r.y);live(r.a,{f:PI/2-r.h,v,vx:r.v,vy:0,rev:false,act:null,at:0,stm:0,gs},dt,r.s>0?25:26,F.ball,null);
/* mato hilpiraydi */const P=r.f._c.geometry.attributes.position,k=.02+Math.min(.07,v*.012);for(let i=0;i<P.count;i++)P.setZ(i,Math.sin(now*9-P.getX(i)*14)*k*P.getX(i)*5);P.needsUpdate=true}}
