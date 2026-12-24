import fs from 'fs';import {chromium,Cloud,phone} from './h.mjs';
let f=0;const ok=(n,c)=>{console.log((c?'  ok ':'FAIL ')+n);if(!c)f++};
const src=fs.readFileSync('/tmp/qa/src/index.html','utf8');const V=src.match(/window\.APPV='([\w.-]+)'/)[1];
const br=await chromium.launch();
async function go(name,{alwaysOld=false,typed=false,hash=''}={},exp){
  const p0=await phone(br,new Cloud(),{ios:true});const ctx=p0.context(),errs=[];await p0.evaluate(()=>sessionStorage.clear());let n=0,docs=0;
  await ctx.route(u=>u.host==='uaidar.github.io'&&!/\.(js|m4a)$/.test(u.pathname),async r=>{const nav=r.request().isNavigationRequest();if(nav)docs++;n++;
    if(!nav&&typed)await new Promise(q=>setTimeout(q,1500));
    const old=nav&&(alwaysOld||docs===1);return r.fulfill({body:old?src.replace(`window.APPV='${V}'`,"window.APPV='old-1'"):src,contentType:'text/html'})});
  const p=await ctx.newPage();p.on('pageerror',e=>errs.push(String(e)));await p.goto('https://uaidar.github.io/listing-generator/'+hash).catch(()=>{});
  if(typed)await p.keyboard.press('Tab');
  await p.waitForTimeout(4000);
  const v=await p.evaluate(()=>window.APPV);console.log(name,'loads',docs,'ver',v);
  ok(name,exp(docs,v));if(!hash&&!typed&&!alwaysOld)ok('version line in settings',(await p.locator('#appv').textContent()).includes(V));
  ok(name+' no page errors '+errs,!errs.length);await ctx.close()}
await go('old page updates itself once',{},(d,v)=>d===2&&v===V);
await go('no reload loop',{alwaysOld:true},(d,v)=>d===2&&v==='old-1');
await go('does not reload while in use',{typed:true},d=>d===1);
await go('share page untouched',{hash:'#ad=%7B%7D'},d=>d===1);
await br.close();process.exit(f?1:0)
