/* Kesh nomi o'zgarmaydi: aks holda har yangilanishda o'nlab megabayt qayta yuklanadi. Fayl o'zgarsa, nomi ham o'zgaradi */
const V="fk-v4",CORE=["/manifest.webmanifest","/icon-192.png","/icon.svg"];
/* bitta fayl bir vaqtda ikki marta yuklanmaydi */
const fly=new Map(),get=u=>{let p=fly.get(u);if(!p){p=fetch(u);fly.set(u,p);const d=()=>setTimeout(()=>fly.delete(u),4000);p.then(d,()=>fly.delete(u))}return p.then(r=>r.clone())};
const refs=h=>[...h.matchAll(/["'](\/assets\/[^"']+)["']/g)].map(m=>m[1]);
/* bosh sahifani saqlash: unga kerakli JS va CSS ham birga olinadi, ikki versiyadan eskisi o'chiriladi */
const keep=async r=>{if(!r||!r.ok||r.redirected||!/html/.test(r.headers.get("content-type")||""))return;const c=await caches.open(V),h=await r.clone().text(),n=refs(h);if(!n.length)return;const o=await c.match("/"),p=o?refs(await o.text()):[];
await Promise.all(n.map(async u=>{if(!await c.match(u)){const f=await get(u);if(!f.ok)throw 0;await c.put(u,f)}}));await c.put("/",r);const ok=new Set([...n,...p]);if(p.some(u=>!n.includes(u)))for(const q of await c.keys()){const u=new URL(q.url);if(u.origin===location.origin&&u.pathname.startsWith("/assets/")&&!ok.has(u.pathname))await c.delete(q)}};
self.addEventListener("install",e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(CORE)).then(()=>fetch("/")).then(keep).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(t=>Promise.all(t.filter(n=>n!==V).map(n=>caches.delete(n)))).then(()=>self.clients.claim()))});
/* sahifa: avval tarmoqdagi eng yangisi. Tarmoq 2,5 soniyada javob bermasa yoki internet bo'lmasa, saqlangani ochiladi, yangisi orqada yuklanib, sahifaga xabar beriladi */
const full=async h=>{const c=await caches.open(V),n=refs(h);return n.length>0&&(await Promise.all(n.map(u=>c.match(u)))).every(Boolean)};
const tell=async to=>{const o=await caches.match("/");if(!o)return;const n=refs(await o.text());for(const c of to||await self.clients.matchAll({type:"window"}))c.postMessage({fk:"sahifa",refs:n})};
self.addEventListener("message",e=>{if(e.data==="fk-holat"&&e.source)e.waitUntil(tell([e.source]));if(e.data==="fk-tekshir"&&e.source)e.waitUntil(fetch("/",{cache:"no-cache"}).then(keep).then(()=>tell([e.source]),()=>e.source.postMessage({fk:"yoq"})))});
const page=async e=>{const u=new URL(e.request.url),root=u.pathname==="/",net=fetch(e.request).then(r=>{if(root){const k=keep(r.clone()).then(()=>tell()).catch(()=>{});try{e.waitUntil(k)}catch{}}return r}),old=root?await caches.match("/"):null;
if(!old)return net.catch(async x=>await caches.match("/")||Promise.reject(x));e.waitUntil(net.catch(()=>{}));const ms=await full(await old.clone().text())?2500:6000;
return Promise.race([net.then(r=>r.status>=500?old:r,()=>old),new Promise(q=>setTimeout(()=>q(old),ms))])};
self.addEventListener("fetch",e=>{const t=e.request;if(t.method!=="GET")return;const n=new URL(t.url);if(n.origin!==location.origin&&!n.host.includes("fonts.g"))return;if(t.mode==="navigate")return e.respondWith(page(e));
e.respondWith(caches.match(t).then(s=>s||(n.origin===location.origin&&n.pathname.startsWith("/assets/index")?get(n.pathname):fetch(t)).then(c=>{if(c.status===200){const i=c.clone();e.waitUntil(caches.open(V).then(h=>h.put(t,i)).catch(()=>{}))}return c})))});
