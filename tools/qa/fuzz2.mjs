import {chromium,phone,Cloud,newObj,ok,done} from './h.mjs';
const br=await chromium.launch();const from=+process.argv[2]||1;
const run=async seed=>{let s=seed*104729+7;const R=n=>(s=(s*1103515245+12345)&0x7fffffff,(s>>8)%n);const log=[];const c=new Cloud();
 const ph=async()=>{const w={off:false,call(m,a){return this.off?Promise.reject('NET'):c.call(m,a)}};const p=await phone(br,w);p.w=w;return p};
 const A=await ph();const id=await newObj(A,{type:'flat',rooms:'2',district:'Джал',price:'85000',currency:'usd'});await A.waitForTimeout(250);const P=[A,await ph(),await ph()],F=[['note','area'],['landmark','extra'],['nearby','tags']],N='ABC',dirty=[{},{},{}],exp={},shows=new Set(),files=new Set();for(const p of P)await p.ev(`openItem('${id}')`);
 for(let i=1;i<=30;i++){const w=R(3),p=P[w],op=R(9);
  if(op<3){const f=F[w][R(2)],v=f==='area'?String(40+i):'v'+i;await p.ev(`(()=>{screen('edit');f.elements['${f}'].value='${v}';dirty=true;update()})()`);dirty[w][f]=v;log.push(N[w]+' '+f+'='+v)}
  else if(op<5){await p.ev(`$('#save').onclick()`);Object.assign(exp,dirty[w]);dirty[w]={};log.push(N[w]+' save')}
  else if(op===5){p.w.off=!p.w.off;if(!p.w.off)await p.evaluate(()=>__evt('activated'));log.push(N[w]+(p.w.off?' OFF':' ON'))}
  else if(op===6){await p.open();await p.waitForTimeout(100);log.push(N[w]+' restart')}
  else if(op===7){shows.add(i);await p.ev(`setMeta('${id}',f=>({shows:[...(f.shows||[]),{t:${i},fb:'like',who:'',c:''}]}),'')`);log.push(N[w]+' show '+i)}
  else{const r=`{fid:'FID${String(i).padStart(10,'0')}',kind:'photo',mid:${i}}`;files.add('FID'+String(i).padStart(10,'0'));await p.ev(`(async()=>{const rec=${r};st={...st,files:[...(st.files||[]),rec]};save();await setMeta('${id}',it=>({st:{...it.st,files:[...(it.st.files||[]),rec]}}),'');baseFile('${id}',rec)})()`);log.push(N[w]+' file '+i)}
  await p.waitForTimeout(40)}
 for(const p of P)p.w.off=false;
 for(let r=0;r<2;r++)for(const [w,p] of P.entries()){await p.evaluate(()=>__evt('activated'));await p.waitForTimeout(250);if(Object.keys(dirty[w]).length){await p.ev(`$('#save').onclick()`);Object.assign(exp,dirty[w]);dirty[w]={};await p.waitForTimeout(200)}}
 for(const p of P){await p.evaluate(()=>__evt('activated'));await p.waitForTimeout(250)}
 const bad=[];for(const [w,p] of P.entries()){const g=await p.ev('hist');if(g.length!==1)bad.push(['count',g.length]);const i=g[0];for(const k in exp)if((i.st[k]||'')!==exp[k])bad.push([N[w],k,i.st[k],exp[k]]);const sh=(i.shows||[]).map(x=>x.t).sort((a,b)=>a-b).join();if(sh!==[...shows].join())bad.push([N[w],'shows',sh,[...shows].join()]);const fl=(i.st.files||[]).map(x=>x.fid).sort().join();if(fl!==[...files].join())bad.push([N[w],'files',fl,[...files].join()]);if(p.errs.length)bad.push(p.errs)}
 ok('offline seed '+seed,!bad.length,{bad:bad.slice(0,4),log});for(const p of P)await p.context().close()};
for(let b=0;b<3;b++)await Promise.all([0,1,2,3].map(i=>run(from+b*4+i).catch(e=>ok('crash',false,String(e).slice(0,300)))));await br.close();done();
