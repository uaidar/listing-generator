import {chromium,phone,Cloud,newObj,ok,done} from './h.mjs';
const br=await chromium.launch();const from=+process.argv[2]||1;
const run=async(seed)=>{let s=seed*7919+3;const R=n=>(s=(s*1103515245+12345)&0x7fffffff,(s>>8)%n);const c=new Cloud();const p=await phone(br,c,{ios:seed%2===0});if(seed%4===3){await p.evaluate(()=>localStorage.setItem('lg.lang','en'));await p.open()}
 const V=['85000','1 млн 200','2,5','5/9','Джал','0','-3','abc','120 тыс долларов','"><img src=x>','3%','😀 тест','999999999999','2к 65м 5/9 Джал 82к'];
 for(const o of [{type:'flat',rooms:'2',area:'65',floor:'5',floors:'9',district:'Джал',price:'85000',currency:'usd',files:[{fid:'FILEID00000001',kind:'photo',mid:1},{fid:'FILEID00000002',kind:'photo',mid:2},{fid:'FILEID00000003',kind:'doc',mid:3,name:'a.pdf'}]},{type:'plot',land:'6',price:'30000'},{type:'house',rooms:'5',area:'180',land:'6',price:'14500000',currency:'som'}])await newObj(p,o);
 const log=[],bad=new Set();const end=Date.now()+45000;let n=0;
 while(Date.now()<end){n++;const r=R(1000),v=V[R(V.length)],k=R(10);
  const d=await p.evaluate(({r,v,k})=>{const vis=[...document.querySelectorAll(k<7?'button,summary,label.pick,#hl li':'input:not([type=file]),select,textarea')].filter(e=>{const b=e.getBoundingClientRect();return b.width&&b.height&&!e.disabled&&getComputedStyle(e).visibility!=='hidden'});if(!vis.length)return '-';const e=vis[r%vis.length],nm=(e.id||e.name||e.textContent.trim().slice(0,25));
   if(k<7)e.click();else if(e.tagName==='SELECT'){e.selectedIndex=r%e.options.length;e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))}else if(e.type==='checkbox'||e.type==='radio')e.click();else{if(e.type!=='date'&&e.type!=='datetime-local'&&e.type!=='time')e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))}return nm+(k<7?'':'='+v)},{r,v,k});
  log.push(d);if(n%40===0)await p.evaluate(()=>{const T=Telegram.WebApp;(document.hidden?T.BackButton:T.MainButton).f?.()});if(n%25===0)await p.evaluate(()=>Telegram.WebApp.BackButton.f?.());
  if(n%4===0)await p.waitForTimeout(15);
  const t=await p.evaluate(()=>{const m=document.body.innerText.match(/.{0,40}(\bundefined\b|\bNaN\b|\[object|\bnull\b|Infinity|\{\d\}).{0,30}/);return m&&m[0]});if(t&&!bad.has(t)){bad.add(t);console.log('  text',seed,JSON.stringify(t),log.slice(-4))}
  if(p.errs.length){console.log('  err',seed,p.errs[0],log.slice(-6));bad.add(p.errs[0]);p.errs.length=0}
  if(bad.size>4)break}
 await p.waitForTimeout(500);const h=await p.ev('JSON.stringify(hist)');await p.open();await p.waitForTimeout(400);const h2=await p.ev('JSON.stringify(hist)');const z=x=>JSON.parse(x).map(i=>i.id+i.updated).sort().join();ok(`monkey ${seed}: ${n} actions, no errors`,!bad.size,[...bad]);ok(`monkey ${seed}: base survives restart`,z(h)===z(h2),[z(h),z(h2)]);await p.context().close()};
await Promise.all([0,1].map(i=>run(from+i)));await br.close();done();
