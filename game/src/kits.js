import{KITS as K,OPP_KITS as O}from'./characters.js';
const set=(id,p)=>{const k=K.find(x=>x.id===id);if(k)Object.assign(k,p)};
set('snow',{pat:'pin'});set('sun',{pat:'band'});set('noir',{pat:'pin'});
if(!K.find(x=>x.id==='sky'))K.push(
{id:'sky',name:'Osmon',shirt:'#5cc8f2',trim:'#ffffff',shorts:'#ffffff',socks:'#5cc8f2',pat:'half',price:600},
{id:'ruby',name:'Yoqut',shirt:'#8c1230',trim:'#f2c14e',shorts:'#8c1230',socks:'#8c1230',pat:'chevron',price:800},
{id:'check',name:'Shaxmat',shirt:'#f2f2f4',trim:'#c1121f',shorts:'#111111',socks:'#f2f2f4',pat:'check',price:900});
O.splice(0,O.length,
{shirt:'#e9e9ee',trim:'#c1121f',shorts:'#c1121f',socks:'#e9e9ee',pat:'pin'},
{shirt:'#ef7d1a',trim:'#111111',shorts:'#111111',socks:'#ef7d1a',pat:'band'},
{shirt:'#2a2f6e',trim:'#ffffff',shorts:'#2a2f6e',socks:'#2a2f6e',pat:'hoops'},
{shirt:'#7a1f3d',trim:'#f2c14e',shorts:'#7a1f3d',socks:'#7a1f3d',pat:'stripes'},
{shirt:'#2aa7c9',trim:'#ffffff',shorts:'#ffffff',socks:'#2aa7c9',pat:'half'},
{shirt:'#1f8a4c',trim:'#ffffff',shorts:'#ffffff',socks:'#1f8a4c',pat:'stripes'},
{shirt:'#f2f2f4',trim:'#1b3a8a',shorts:'#1b3a8a',socks:'#f2f2f4',pat:'chevron'},
{shirt:'#b3121f',trim:'#ffffff',shorts:'#ffffff',socks:'#b3121f',pat:'sash'},
{shirt:'#ffd21a',trim:'#1b3a8a',shorts:'#1b3a8a',socks:'#ffd21a',pat:'hoops'},
{shirt:'#1a1d24',trim:'#e63946',shorts:'#1a1d24',socks:'#1a1d24',pat:'check'},
{shirt:'#6b2fd0',trim:'#ffffff',shorts:'#241046',socks:'#6b2fd0',pat:'pin'},
{shirt:'#0f7a6e',trim:'#f2c14e',shorts:'#0f7a6e',socks:'#0f7a6e',pat:'band'});
import{KEEPER_KITS as GK}from'./characters.js';
GK.push({shirt:'#17b26a',trim:'#ffffff',shorts:'#17b26a',socks:'#17b26a',glove:'#ffffff'},{shirt:'#ff5c9d',trim:'#16181d',shorts:'#16181d',socks:'#ff5c9d',glove:'#ffffff'},{shirt:'#29b9e8',trim:'#16181d',shorts:'#16181d',socks:'#29b9e8',glove:'#ffd21a'});
