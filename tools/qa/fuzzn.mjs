import {chromium,phone,Cloud,newObj,ok,done} from './h.mjs';
const br=await chromium.launch();const N=+process.argv[2]||34;
const run=async seed=>{let s=seed*7919+13;const R=n=>(s=(s*1103515245+12345)&0x7fffffff,(s>>8)%n);const log=[];
 const c=new Cloud(),A=await phone(br,c);const id=await newObj(A,{type:'flat',rooms:'2',area:'65',district:'Джал',price:'85000',currency:'usd'});await A.waitForTimeout(250);
 const P=[A,await phone(br,c),await phone(br,c)];const names=['A','B','C'];const dirty=[{},{},{}];const exp={price:'85000'};let files=[],status='sale',txt=null;const F=['note','landmark','nearby','area','extra','complex','developer'];
 for(const p of P)await p.ev(`openItem('${id}')`);let v=0;
 const set=(p,o)=>p.ev(`(()=>{screen('edit');for(const [k,v] of Object.entries(${JSON.stringify(o)}))f.elements[k].value=v;dirty=true;update()})()`);
 for(let i=0;i<N;i++){const w=R(3),p=P[w],op=R(9);v++;
  if(op<=2){const f=F[R(F.length)],val=f==='area'?String(40+v):'v'+v;await set(p,{[f]:val});dirty[w][f]=val;log.push(names[w]+' edit '+f+'='+val)}
  else if(op===3||op===4){await p.ev(`$('#save').onclick()`);Object.assign(exp,dirty[w]);if(dirty[w]._t){txt=dirty[w]._t}dirty[w]={};log.push(names[w]+' save')}
  else if(op===5){status=['sale','off','deposit'][R(3)];await p.ev(`setMeta('${id}',{status:'${status}'},'x')`);log.push(names[w]+' status '+status)}
  else if(op===6){await p.open();await p.waitForTimeout(150);log.push(names[w]+' restart')}
  else if(op===7){const add=!files.length||R(2);
    if(add){const fid='FID'+String(v).padStart(10,'0');files.push(fid);await p.ev(`(async()=>{const rec={fid:'${fid}',kind:'photo',mid:${v}};if(cur==='${id}'){st={...st,files:[...(st.files||[]),rec]};save()}await setMeta('${id}',it=>({st:{...it.st,files:[...(it.st.files||[]),rec]}}),'');baseFile('${id}',rec)})()`);log.push(names[w]+' +'+fid)}
    else{const fid=files.splice(R(files.length),1)[0];await p.ev(`(async()=>{goneFids.add('${fid}');st={...st,files:(st.files||[]).filter(x=>x.fid!=='${fid}')};save();await setMeta('${id}',it=>({st:{...it.st,files:(it.st.files||[]).filter(x=>x.fid!=='${fid}')}}),'')})()`);log.push(names[w]+' -'+fid)}}
  else{await p.evaluate(()=>__evt('activated'));log.push(names[w]+' focus')}
  await p.waitForTimeout(60)}
 for(const w of [0,1,2]){await P[w].evaluate(()=>__evt('activated'));await P[w].waitForTimeout(150);if(Object.keys(dirty[w]).length){await P[w].ev(`$('#save').onclick()`);Object.assign(exp,dirty[w]);await P[w].waitForTimeout(150)}}
 for(const p of P){await p.evaluate(()=>__evt('activated'));await p.waitForTimeout(200)}
 const bad=[];for(const w of [0,1,2]){const g=await P[w].ev(`({h:hist.length,st:hist[0].st,f:st,status:hist[0].status||'sale',un:unsaved})`);
  for(const k in exp){if((g.st[k]||'')!==exp[k])bad.push([names[w],k,g.st[k],'want '+exp[k]]);if((g.f[k]||'')!==exp[k])bad.push([names[w],'form '+k,g.f[k],exp[k]])}
  const gf=(g.st.files||[]).map(x=>x.fid).sort().join();if(gf!==[...files].sort().join())bad.push([names[w],'files',gf,files.join()]);if(g.status!==status)bad.push([names[w],'status',g.status,status]);if(g.h!==1)bad.push(['count',g.h]);if(P[w].errs.length)bad.push(P[w].errs)}
 ok('seed '+seed,!bad.length,{bad:bad.slice(0,5),log});for(const p of P)await p.context().close()};
const from=+process.argv[3]||1;for(let b=0;b<3;b++)await Promise.all([0,1,2,3].map(i=>run(from+b*4+i).catch(e=>ok('crash',false,String(e).slice(0,300)))));await br.close();done();
