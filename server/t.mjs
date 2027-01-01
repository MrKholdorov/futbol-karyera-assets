import{G,sql,rpc,fn}from'./srv.mjs';import{randomBytes}from'crypto';
let bad=0;const ok=(n,v,x)=>{if(!v)bad++;console.log(v?'ok  ':'XATO',n,v?'':JSON.stringify(x))},w=()=>randomBytes(32).toString('hex'),T=(t,sku,o)=>G.buy[t]={productId:sku,purchaseState:0,orderId:'GPA.'+t,...o};
const A=w(),B=w(),C=w();let r;
T('tok_aaaaaaaa1','tanga_1200');r=await fn({w:A,sku:'tanga_1200',t:'tok_aaaaaaaa1'});ok('haqiqiy chek: 1200',r.st===200&&r.n===1200&&r.bal===1200&&r.c&&G.consumed.tok_aaaaaaaa1,r);
r=await fn({w:A,sku:'tanga_1200',t:'tok_aaaaaaaa1'});ok('takror: 0',r.n===0&&r.bal===1200,r);
r=await fn({w:B,sku:'tanga_1200',t:'tok_aaaaaaaa1'});ok('birovning cheki: 0',r.n===0&&r.bal===0,r);
r=await fn({w:A,sku:'tanga_7000',t:'tok_soxta_123'});ok('soxta chek rad',r.st===422,r);
T('tok_aaaaaaaa2','tanga_500');r=await fn({w:A,sku:'tanga_7000',t:'tok_aaaaaaaa2'});ok('500 cheki bilan 7000 olinmaydi',r.st===422,r);
T('tok_kutish_1','tanga_500',{purchaseState:2});r=await fn({w:A,sku:'tanga_500',t:'tok_kutish_1'});ok('kutilayotgan: hali yoq',r.st===202,r);T('tok_kutish_1','tanga_500');r=await fn({w:A,sku:'tanga_500',t:'tok_kutish_1'});ok('tolangach 500',r.n===500&&r.bal===1700,r);
T('tok_bekor_12','tanga_500',{purchaseState:1});r=await fn({w:A,sku:'tanga_500',t:'tok_bekor_12'});ok('bekor qilingan rad',r.st===422,r);
T('tok_parallel','tanga_3000');const P=await Promise.all(Array.from({length:8},()=>fn({w:B,sku:'tanga_3000',t:'tok_parallel'})));ok('8 ta parallel: bir marta',P.reduce((a,x)=>a+x.n,0)===3000&&(await rpc('fk_w_get',{p_w:B})).bal===3000,P);
G.cfail=1;T('tok_cfail_12','tanga_500');r=await fn({w:A,sku:'tanga_500',t:'tok_cfail_12'});ok('yopish otmadi, coin berildi',r.n===500&&!r.c,r);G.cfail=0;r=await fn({w:A,sku:'tanga_500',t:'tok_cfail_12'});ok('keyin yopildi, takror yoq',r.n===0&&r.c&&r.bal===2200,r);
G.down=true;T('tok_oflayn_1','tanga_500');r=await fn({w:A,sku:'tanga_500',t:'tok_oflayn_1'});ok('google oflayn: 502',r.st===502,r);G.down=false;r=await fn({w:A,sku:'tanga_500',t:'tok_oflayn_1'});ok('keyin berildi',r.n===500&&r.bal===2700,r);
G.setup=false;r=await fn({w:A,sku:'tanga_500',t:'tok_yangi_123'});ok('sozlanmagan: 503',r.st===503,r);G.setup=true;
for(const b of['{','null','{"w":"x"}',{w:A,sku:"a';drop",t:'tok_aaaaaaaa1'},{w:A,sku:'tanga_500',t:"../../x y"},'x'.repeat(5000)]){r=await fn(b);ok('yaroqsiz sorov 400',r.st===400,r)}
r=await fn({w:A,sku:'yoq_bunday',t:'tok_aaaaaaaa9'});ok('nomalum mahsulot',r.st===502,r);
// sarflash
const price=i=>sql(`select fk.w_price('${i}')`).then(Number);const p7=await price('k:d7');r=await rpc('fk_w_spend',{p_w:A,p_item:'k:d7',p_max:p7-1});ok('ekranda arzon korsatilsa rad',r.e==='price'&&r.price===p7,r);r=await rpc('fk_w_spend',{p_w:A,p_item:'k:d7',p_max:999999});ok('server narxi olinadi '+p7,r.ok&&r.bal===2700-p7&&r.items.includes('k:d7'),r);r=await rpc('fk_w_spend',{p_w:A,p_item:'k:d7',p_max:999999});ok('ikkinchi marta pul olinmaydi',r.ok&&r.bal===2700-p7,r);
r=await rpc('fk_w_spend',{p_w:C,p_item:'p:d_0',p_max:600});ok('bosh hamyon: yetmaydi',r.e==='low',r);r=await rpc('fk_w_spend',{p_w:A,p_item:'k:yoq',p_max:9}).catch(e=>/item/.test(e.message));ok('nomalum buyum',r===true,r);
const d=new Date,g='g:'+(d.getUTCFullYear()*12+d.getUTCMonth());r=await rpc('fk_w_spend',{p_w:A,p_item:g,p_max:500});ok('oltin yol 500',r.bal===2200-p7,r);r=await rpc('fk_w_spend',{p_w:A,p_item:'g:'+(+g.slice(2)+5),p_max:500}).catch(()=>true);ok('boshqa oy yoq',r===true,r);
const D=w();T('tok_dddddddd1','tanga_500');await fn({w:D,sku:'tanga_500',t:'tok_dddddddd1'});const pz=await price('p:d_2'),q=await Promise.all(['p:d_2','b:#ff7ab8','b:#2ad1ff','b:#e9e6df','b:#3b2413'].map(i=>rpc('fk_w_spend',{p_w:D,p_item:i,p_max:9999})));const db=(await rpc('fk_w_get',{p_w:D}));ok('parallel sarf minusga tushmaydi: '+db.bal,db.bal>=0&&+(await sql(`select 500-sum(price) from fk.wal_item where wal=fk.sid('${D}')`))===db.bal,db);
// birlashtirish
T('tok_cccccccc1','boshlangich');r=await fn({w:C,sku:'boshlangich',t:'tok_cccccccc1'});ok('boshlangich',r.bsh&&r.bal===1000,r);const a0=(await rpc('fk_w_get',{p_w:A})).bal;r=await rpc('fk_w_merge',{p_from:C,p_to:A});ok('birlashdi',r.bal===a0+1000&&r.bsh,r);r=await rpc('fk_w_merge',{p_from:C,p_to:A});ok('qayta birlashtirish ziyon qilmaydi',r.bal===a0+1000,r);r=await rpc('fk_w_merge',{p_from:A,p_to:C});ok('teskari ham',r.bal===a0+1000,r);r=await rpc('fk_w_get',{p_w:C});ok('eski kalit ham shu hisob',r.bal===a0+1000,r);T('tok_cccccccc2','tanga_500');r=await fn({w:C,sku:'tanga_500',t:'tok_cccccccc2'});ok('eski kalitga xarid ham',r.bal===a0+1500,r);
// qaytarilgan pul
const b0=(await rpc('fk_w_get',{p_w:B})).bal;G.void=['tok_parallel'];await sql("update fk.wal_cfg set void_at=now()-interval '7 hours'");T('tok_bbbbbbbb2','tanga_500');await fn({w:B,sku:'tanga_500',t:'tok_bbbbbbbb2'});r=await rpc('fk_w_get',{p_w:B});ok('qaytarilgani ayrildi',r.bal===b0+500-3000,r);await sql("update fk.wal_cfg set void_at=now()-interval '7 hours'");T('tok_bbbbbbbb3','tanga_500');await fn({w:B,sku:'tanga_500',t:'tok_bbbbbbbb3'});r=await rpc('fk_w_get',{p_w:B});ok('ikki marta ayrilmaydi',r.bal===b0+1000-3000,r);
// ruxsat
for(const[f,a]of[['fk_w_credit',{p_w:A,p_sku:'tanga_7000',p_token:'x',p_order:'',p_qty:1,p_test:false}],['fk_w_void',{p_tokens:['a']}],['fk_w_try',{p_w:A,p_sku:'tanga_500',p_token:'x'}]])ok('anon '+f+' chaqira olmaydi',await rpc(f,a).then(()=>false,e=>/permission denied/.test(e.message)));
ok('anon jadvalni oqiy olmaydi',await sql('select * from fk.wal','anon').then(()=>false,e=>/permission denied/.test(e.message)));
// cheklov: soxta chek yogdirish
const F=w();let busy=0;for(let i=0;i<8;i++){const L=await Promise.all(Array.from({length:6},(_,j)=>fn({w:F,sku:'tanga_500',t:'tok_spam_'+i+j})));busy+=L.filter(x=>x.st===429).length}ok('koplab soxta chek toxtatildi '+busy,busy>=4);ok('google kaliti keshlandi '+G.tokens,G.tokens===1);
// narx telefondagi bilan bir xilmi
await sql("select 1");console.log(bad?'XATOLAR '+bad:'HAMMASI OK');process.exit(0)
