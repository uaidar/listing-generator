import {chromium,phone,Cloud,newObj,ok,done} from './h.mjs';
const br=await chromium.launch();const c=new Cloud();const old=()=>process.env.SRC='/tmp/qa/live/',nw=()=>{delete process.env.SRC};
old();const A=await phone(br,c),id=await newObj(A,{type:'flat',rooms:'2',price:'85000',currency:'usd',extra:'x'.repeat(9000)});await A.ev(`setMeta('${id}',{status:'deposit'},'')`);await A.waitForTimeout(300);
nw();const B=await phone(br,c);ok('new app reads old base',(await B.ev('hist.length'))===1&&(await B.ev('hist[0].status'))==='deposit');
ok('new code is running',await B.evaluate(()=>!!window.__ev("typeof setMeta")));
const set=(p,f,v)=>p.ev(`(async()=>{openItem('${id}');screen('edit');f.elements['${f}'].value='${v}';dirty=true;update();await $('#save').onclick()})()`);
const act=async()=>{for(const p of [A,B])await p.evaluate(()=>__evt('activated'));await A.waitForTimeout(400)};
const val=async f=>[await A.ev(`hist[0].st['${f}']`),await B.ev(`hist[0].st['${f}']`)].join();
for(let i=0;i<4;i++){await set(B,'note','b'+i);await B.waitForTimeout(250);await act();ok('old sees new '+i,(await val('note'))===`b${i},b${i}`,await val('note'));await set(A,'landmark','a'+i);await A.waitForTimeout(250);await act();ok('new sees old '+i,(await val('landmark'))===`a${i},a${i}`,await val('landmark'));
 await set(A,'price',String(80000-i));await A.waitForTimeout(250);await act();ok('price from old '+i,(await val('price'))===`${80000-i},${80000-i}`,await val('price'));await set(B,'price',String(70000-i));await B.waitForTimeout(250);await act();ok('price from new '+i,(await val('price'))===`${70000-i},${70000-i}`,await val('price'))}
await A.open();await A.waitForTimeout(400);ok('upgrade keeps data',(await val('price'))==='69997,69997'&&(await A.ev('hist.length'))===1);
await set(A,'note','up');await A.waitForTimeout(250);await act();ok('after upgrade',(await val('note'))==='up,up');
const f=await A.ev('JSON.stringify(hist)');await A.ev(`(async()=>{armed='${id}';await delItem('${id}')})()`);await A.waitForTimeout(400);await act();ok('delete reaches other phone',(await B.ev('hist.length'))===0);
ok('no errors',!A.errs.length&&!B.errs.length,[A.errs,B.errs]);await br.close();done();
