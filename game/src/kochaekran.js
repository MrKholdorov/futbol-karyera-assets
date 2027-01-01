/* Ko'cha o'yinining ekrani: olov o'lchagichi, to'p izi, kirish kadri va kamera o'lchamlari */
import*as T from"three";
const cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),hy=Math.hypot;
export const ZS={near:[13.5,6.4,38],mid:[16.2,7.8,37.500],far:[20.5,10.8,36]};
const st=document.createElement("style");st.textContent=`
#mc.str .rd,#mc.str .od,#mc.str .varb{display:none!important}
#mc .ov{display:none}#mc.str .ov{position:absolute;left:50%;bottom:calc(env(safe-area-inset-bottom,0px) + 12px);transform:translateX(-50%);width:186px;pointer-events:none;display:grid;gap:5px}
#mc .ov p{margin:0;display:grid;grid-template-columns:26px 1fr;gap:7px;align-items:center}
#mc .ov svg{width:26px;height:26px;display:block;fill:rgba(255,255,255,.28);transition:fill .2s}
#mc .ov u{display:block;height:11px;transform:skewX(-14deg);background:rgba(21,22,24,.68);box-shadow:0 0 0 1.500px rgba(255,255,255,.55);overflow:hidden}
#mc .ov i{display:block;height:100%;width:100%;transform-origin:left;transform:scaleX(0);background:linear-gradient(90deg,#ffc400,#ff6a13)}
#mc .ov .q{grid-template-columns:1fr;width:110px;justify-self:center}#mc .ov .q u{height:5px;box-shadow:0 0 0 1px rgba(255,255,255,.4)}#mc .ov .q i{background:#ff6b7c}
#mc .ov .hot svg{fill:#ff6a13}#mc .ov .hot u{box-shadow:0 0 0 2px #ffc400,0 0 18px 3px rgba(255,106,19,.75)}#mc .ov .q.hot u{box-shadow:0 0 0 2px #ff6b7c,0 0 14px 3px rgba(255,59,74,.7)}
#mc .ov b{position:absolute;left:50%;bottom:calc(100% + 3px);transform:translateX(-50%);white-space:nowrap;font:900 condensed 19px/1 KF,KB,sans-serif;color:#ffc400;text-shadow:0 2px 6px #000}#mc .ov b:empty{display:none}
#mc.str .nm{bottom:calc(env(safe-area-inset-bottom,0px) + 62px);font-size:14px}#mc.str .nm:has(+.x){display:none}#mc.str.olv .nm{bottom:calc(env(safe-area-inset-bottom,0px) + 84px)}
#mc.str.cut .ov{visibility:hidden}#mc.str.duel .ov,#mc.str.duel .kq{display:none}.sb-min:has(#sbMin:empty){visibility:hidden}
#mc .kin{position:absolute;left:calc(env(safe-area-inset-left,0px) + 26px);bottom:calc(env(safe-area-inset-bottom,0px) + 24px);pointer-events:none;display:none;max-width:62%}#mc .kin.on{display:block}
#mc .kin strong{display:block;font:900 condensed clamp(40px,15vh,84px)/.92 KF,KB,sans-serif;text-shadow:0 4px 22px rgba(0,0,0,.6);text-wrap:balance}
#mc .kin span{display:inline-block;margin-top:9px;background:#ffc400;color:#1b1c1e;padding:6px 14px;font:800 semi-condensed clamp(15px,4.500vh,21px)/1.2 KF,KB,sans-serif;transform:skewX(-10deg)}
#mc .kq{display:none}#mc.str .kq{position:absolute;left:calc(env(safe-area-inset-left,0px) + 50px);top:calc(env(safe-area-inset-top,0px) + 38px);display:flex;gap:5px;pointer-events:none;font:700 semi-condensed 12px/1 KF,KB,sans-serif}#mc .kq span{background:rgba(21,22,24,.72);padding:4px 7px;border-radius:0;white-space:nowrap}#mc .kq span[hidden]{display:none}#mc .kq b{font-weight:900;font-variant-numeric:tabular-nums}#mc .kq b.w{color:#ffc400}#mc .kq b.r{color:#ff8a76}#mc .kq .c{background:#c4162a}#mc.str.cut .kq{visibility:hidden}
#mc.str:has(.bn.on) .cm{opacity:0!important}html.hc #mc.str .cm,#mc.str .cm{top:calc(env(safe-area-inset-top,0px) + 63px)}
@media (max-height:340px){#mc.str .ov{width:150px}}`;document.head.append(st);
const FL='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13 1c1 4-1.500 5.500-3 8-.8-1-.9-2-.8-3C6 8 4 11 4 14.500 4 19 7.500 23 12 23s8-3.700 8-8.300c0-3-1.500-5-2.700-6.700-.3 1.300-.9 2.200-1.900 2.800C15.700 7 15.500 3.500 13 1zM12 20.500c-2.200 0-3.600-1.600-3.600-3.500 0-1.700 1-2.800 2.100-4 .2 1 .7 1.600 1.500 2 .3-1.200.8-2 1.600-2.800 1 1.300 2 2.700 2 4.600 0 2.100-1.500 3.700-3.600 3.700z"/></svg>';
let el=null,D=null;
export function mount(root){el=root;const d=document.createElement("div");d.className="ov";d.innerHTML=`<b></b><p class="q"><u><i></i></u></p><p class="m">${FL}<u><i></i></u></p>`;const k=document.createElement("div");k.className="kin";k.innerHTML="<strong></strong><span></span>";const z=document.createElement("div");z.className="kq";z.innerHTML="<span></span><span class=\"c\" hidden></span><span class=\"c\" hidden></span>";el.append(d,k,z);D={z,d,b:d.children[0],q:d.children[1],m:d.children[2],k}}
/* to'p izi va olov uchqunlari */
function fx(F){if(F.fx)return F.fx;const n=22,g=new T.Group,a=[];for(let i=0;i<n;i++){const s=new T.Sprite(new T.SpriteMaterial({map:F.gl,color:"#fff",transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false,fog:false}));s.visible=false;g.add(s);a.push({s,l:0,x:0,y:0,h:0,v:0})}F.scene.add(g);return F.fx={g,a,i:0,t:0}}
export function start(g,F){el.classList.add("str");el.classList.toggle("duel",!!g.sim.pn);fx(F);g.kfx=1;window.__alm&&window.__alm.reset();D.b.textContent="";g.intro=0;const o=g.o;D.k.children[0].textContent=F.court.n;D.k.children[1].textContent=F.court.ft||`${o.myName} va ${o.oppName}`}
export function end(F){el.classList.remove("str","duel");D.k.classList.remove("on");if(F&&F.fx)for(const p of F.fx.a){p.s.visible=false;p.l=0}}
/* kirish: kamera maydon ustidan suzib, o'z joyiga keladi */
const V=new T.Vector3,C=new T.Vector3;
export function intro(g,F,dt){const c=g.S.camera,t=g.pt+=dt,u=cl(t/3.3),e=u*u*(3-2*u),d=g.o.st.n%2?-1:1;D.k.classList.toggle("on",t>.15&&t<3.1);V.set(d*(17-17*e),2.2+5.6*e*(1.25-.25*e),13+4.2*e);C.set(d*(-10+10*e),3.6-3.4*e,-9+7.5*e);c.position.copy(V);c.fov=54-16.500*e;c.updateProjectionMatrix();c.lookAt(C);if(t>=3.3){D.k.classList.remove("on");return true}return false}
export const clock=s=>{/* duelda zarba vaqti */if(s.pn){const S=s.set;return s.phase==="set"&&S.type==="pen"&&S.t>4&&s.hu(S.team)?String(Math.max(0,Math.ceil(12-S.t))):""}if(s.gold)return"OLTIN";const r=Math.max(0,Math.ceil(s.half-s.ht));return`${r/60|0}:${String(r%60).padStart(2,"0")}`};
export function step(g,F,dt){window.__alm&&window.__alm.tick(g);const s=g.sim,b=s.b,X=F.fx,hot=s.burn(0)?0:s.burn(1)?1:-1;for(const[t,e]of[[0,D.m],[1,D.q]]){const on=s.burn(t),v=on?(s.fr_[t]-s.t)/11:s.fl[t],i=e.querySelector("i"),k=cl(v).toFixed(3);if(i.dataset.v!==k){i.dataset.v=k;i.style.transform=`scaleX(${k})`}e.classList.toggle("hot",on)}
const tx=s.burn(0)?"OLOV! Gol ikki hisoblanadi":s.burn(1)?"Raqibda olov":"";if(D.b.__v!==tx){D.b.__v=tx;D.b.textContent=tx;el.classList.toggle("olv",!!tx)};F.ring.material.color.set(s.burn(0)?"#ff7a1a":"#19d3c8");
/* qoidabuzarliklar yoki maydonda qolganlar, qizil kartochka vaqti */{const w=n=>n>=s.fm?"r":n===s.fm-1?"w":"",t=s.ko?`Maydonda <b>${4-s.kx[0].length} : ${4-s.kx[1].length}</b>`:`Qoidabuzarlik <b class="${w(s.nf[0])}">${s.nf[0]}</b> : <b class="${w(s.nf[1])}">${s.nf[1]}</b>`,z=D.z.children;if(D.zt!==t){D.zt=t;z[0].innerHTML=t}for(const i of[0,1]){const q=s.sb[i],e=z[i+1],r=q.length?Math.max(0,Math.ceil(Math.min(...q.map(x=>x.t))-s.ht)):-1,x=r<0?"":`${i?"Raqibda":"Sizda"} ${q.length>1?`${q.length} kishi`:"bir kishi"} kam, ${r/60|0}:${String(r%60).padStart(2,"0")}`;if(e.textContent!==x){e.textContent=x;e.hidden=!x}}}
/* iz */const v=hy(b.vx,b.vy,b.vh),own=b.own;X.t-=dt;if(X.t<=0&&!g.ph&&(v>13&&!own||hot>=0&&(own?own.t===hot:v>4))){X.t=.022;const p=X.a[X.i=(X.i+1)%X.a.length];p.l=p.m=hot>=0?.5:.24;p.x=b.x+(Math.random()-.5)*.1;p.y=b.y+(Math.random()-.5)*.1;p.h=b.h+.13;p.v=hot>=0?.9+Math.random()*.8:0;p.r=hot>=0?.75:.34;p.s.material.color.set(hot===0?Math.random()<.5?"#ff8a1f":"#ffcf4a":hot===1?"#ff3b5c":"#cfe4ff");p.o=hot>=0?.85:.38}
for(const p of X.a){if(p.l<=0){p.s.visible=false;continue}p.l-=dt;p.h+=p.v*dt;const k=cl(p.l/p.m);p.s.visible=k>0;p.s.position.set(p.x,p.h,p.y);p.s.scale.setScalar(p.r*(.35+.65*k));p.s.material.opacity=p.o*k}}
