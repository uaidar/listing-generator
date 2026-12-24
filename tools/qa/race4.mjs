import {chromium,phone,Cloud,newObj,ok,done} from './h.mjs';
const br=await chromium.launch();
await Promise.all([0,1,2,3].map(async g=>{const c=new Cloud(),A=await phone(br,c);const id=await newObj(A,{type:'flat',rooms:'2',price:'85000',currency:'usd',extra:'о'.repeat(g*3000)});await A.waitForTimeout(300);const P=[A,await phone(br,c),await phone(br,c)];const F=['note','landmark','nearby'];for(const p of P)await p.ev(`openItem('${id}')`);
 for(let i=0;i<14;i++){await Promise.all(P.map(async(p,w)=>{await p.waitForTimeout((i*w*(g+1)*7)%60);await p.ev(`(async()=>{screen('edit');f.elements['${F[w]}'].value='r${i}';dirty=true;update();await $('#save').onclick()})()`);await p.ev(`setMeta('${id}',f=>({shows:[...(f.shows||[]),{t:${i*10+w},fb:'like',who:'',c:''}]}),'')`)}));
  await A.waitForTimeout(1500);for(const p of P)await p.evaluate(()=>__evt('activated'));await A.waitForTimeout(500);
  const S=await Promise.all(P.map(p=>p.ev(`[hist.length,...['note','landmark','nearby'].map(x=>hist[0].st[x]),hist[0].shows.length].join()`)));const w=`1,r${i},r${i},r${i},${(i+1)*3}`;ok(`group ${g} round ${i}`,S.every(x=>x===w),[S,w]);if(!S.every(x=>x===w))break}
 const e=P.flatMap(p=>p.errs);ok('no errors',!e.length,e);const n=c.sets;await A.waitForTimeout(2500);ok('quiet afterwards',c.sets===n,[n,c.sets]);ok('one version in cloud',new Set([...c.m.keys()].filter(k=>k.startsWith('v_')).map(k=>k.split('_')[2])).size===1,[...c.m.keys()])}));
await br.close();done();
