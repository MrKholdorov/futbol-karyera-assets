/* VAR: ofsayd va jarima maydonchasi chizig'ini qayta ko'rish */
import*as T from"three";
const L=52.5,W=34,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),V=new T.Vector3;
let M=null;
function gear(F){if(M&&M.F===F)return M;const mat=c=>new T.MeshBasicMaterial({color:c,transparent:true,opacity:.95,toneMapped:false}),bx=(m,x,y,z)=>{const q=new T.Mesh(new T.BoxGeometry(x,y,z),m);q.visible=false;q.renderOrder=3;F.scene.add(q);return q},B=mat("#2f8bff"),R=mat("#ff3347");
M={F,b:bx(B,.07,.02,W*2),r:bx(R,.07,.02,W*2),bp:bx(B,.05,1.9,.05),rp:bx(R,.05,1.9,.05),bz:bx(B,1,.02,.09)};M.o=new T.Mesh(new T.RingGeometry(.42,.56,28),mat("#ffc21a"));M.o.rotation.x=-Math.PI/2;M.o.visible=false;F.scene.add(M.o);return M}
const hide=()=>{if(M)for(const k of["b","r","bp","rp","bz","o"])M[k].visible=false};
const cm=m=>{const c=Math.max(1,Math.round(Math.abs(m)*100));return c>=100?`${(c/100).toFixed(1)} m`:`${c} sm`};
/* k: "off" yoki "pen"; rec: kadrlar; t: kerakli lahza vaqti */
export function start(g,o){const n=o.rec?o.rec.findIndex(f=>f.t>=o.t-.001):-1;g.vs={...o,i:n>=0&&Math.abs(o.rec[n].t-o.t)<.35?n:-1,pt:0,st:-1};g.ph="var";g.cut=true;g.skip=()=>{g.vs.pt>.5&&(g.vs.pt=99)}}
const TT=[1.7,6.2,8.4];
/* h: {pose, frame, mix, ref, ui, whis, fresh, cut} */
export function step(g,F,dt,h){const z=g.vs,c=g.S.camera;z.pt+=dt;let st=z.pt<TT[0]?0:z.pt<TT[1]&&z.i>=0?1:2;if(st===2&&z.st===1&&z.pt<TT[1])st=1;if(z.i<0&&z.st===0&&st===2&&z.pt<TT[1])z.pt=TT[1];
if(st!==z.st){z.st=st;h.cut();h.fresh();hide();if(st===0)h.ui(z.k==="off"?"Gol tekshirilmoqda: ofsayd bormi?":"Penalti tekshirilmoqda");if(st===2){h.ui(z.txt,z.ok?"y":"n");h.verdict(z)}}
if(z.pt>TT[2]){hide();h.ui(null);g.vs=null;return true}
const r=g.ref;if(st!==1){if(r)r.vg=st===0?"ear":z.pt<TT[1]+1.5?"tv":null;h.pose(h.frame(),dt);h.ref(dt);if(r){r.a.root.visible=true;const a=r.f,k=st?3.1:3.5;c.position.set(r.x+Math.cos(a+.25)*k,1.62,r.y+Math.sin(a+.25)*k);c.fov=36;c.updateProjectionMatrix();c.lookAt(V.set(r.x,1.32,r.y))}return false}
if(r){r.vg=null;r.a.root.visible=false}const u=(z.pt-TT[0])*30*.42,a=Math.min(z.i,Math.max(0,z.i-15)+u),i=Math.floor(a),j=Math.min(z.i,i+1),fr=h.mix(z.rec[i],z.rec[j],a-i),on=a>=z.i-.01;h.pose(fr,on?0:dt*.42);
const q=z.k==="off"?off(g,F,z,fr,c,on):pen(F,z,c,on);if(on&&!z.said){z.said=1;h.ui(q)}return false}
function off(g,F,z,fr,c,on){const v=z.v,d=z.dir,m=gear(F),lx=v.ln*d,ax=(v.ln+v.m)*d,p=fr.p[v.p.id],dy=v.dy??p.y,cy=(p.y+dy)/2,k=cl((z.pt-TT[0])/3.2),e=k*k*(3-2*k);c.position.set(lx-d*(3.5-3.5*e),7.4-1.4*e,cy+21-4*e);c.fov=27-5*e;c.updateProjectionMatrix();c.lookAt(V.set((lx+ax)/2,.75,cy));
if(on){m.b.visible=m.r.visible=m.bp.visible=m.rp.visible=true;m.b.position.set(lx,.035,0);m.r.position.set(ax,.045,0);m.bp.position.set(lx,.95,dy);m.rp.position.set(ax,.95,p.y)}
return v.m>0?`Hujumchi ${cm(v.m)} oldinda`:`Hujumchi ${cm(v.m)} orqada`}
function pen(F,z,c,on){const m=gear(F),d=z.dir,k=cl((z.pt-TT[0])/3.2),e=k*k*(3-2*k),sd=z.y>0?1:-1;c.position.set(z.x-d*(4-2*e),8.6-1.6*e,z.y+12-2.5*e);c.fov=30-5*e;c.updateProjectionMatrix();c.lookAt(V.set(z.x,.4,z.y));
if(on){m.bz.visible=true;const front=z.side!==1;m.bz.scale.set(front?.09:16.5,1,front?40.32/.09:1);m.bz.position.set(front?d*(L-16.5):d*(L-8.25),.04,front?0:sd*20.16);m.o.visible=true;m.o.position.set(z.x,.05,z.y)}
return z.pen?`Qoidabuzarlik chiziqdan ${cm(z.e)} ichkarida`:`Qoidabuzarlik chiziqdan ${cm(z.e)} tashqarida`}
