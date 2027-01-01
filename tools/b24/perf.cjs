// bir kadr uchun hisob vaqti (rendersiz): node perf.cjs <url>
const{chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const p=await(await b.newContext({viewport:{width:320,height:180}})).newPage(),er=[];p.on('pageerror',e=>/decode/.test(e.message)||er.push(e.message));
await p.addInitScript(()=>{localStorage.setItem('fk-cfg','{"hk":0,"gfx":"low","fps":30,"rep":"off"}')});await p.goto(process.argv[2]);await p.waitForFunction(()=>window.__game?.stadium&&window.__ctx,{timeout:60000});await p.waitForTimeout(3000);
console.log(await p.evaluate(()=>Object.keys(window.__game.A).filter(k=>/^k/.test(k)).join()));console.log('xato',er);await b.close()})()
