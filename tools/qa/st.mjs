import {chromium} from '/tmp/qa/h.mjs';import {make} from '/tmp/qa/ytc.mjs';import fs from 'fs';
const t=process.argv[2],D='/tmp/yt/ph/',br=await chromium.launch(),{p,id}=await make(br,{ios:t==='ios',obj:{oldPrice:'130000'},files:fs.readdirSync(D).sort().slice(0,5).map(f=>D+f)});
let bad=0;const ok=(n,c)=>{console.log((c?'ok ':'FAIL ')+n);if(!c)bad++},rdy=()=>p.waitForFunction(()=>!document.querySelector('#igGo').disabled,null,{timeout:15000});
const src=()=>p.evaluate(async()=>{const b=await(await fetch(document.querySelector('#igPrev img').src)).arrayBuffer();return [...new Uint8Array(await crypto.subtle.digest('SHA-1',b))].join()});
await p.tap('#vStat');await rdy();const a=await src();ok('strip',await p.locator('#igPick button').count()===5&&await p.locator('#igPickW').isVisible());ok('label',await p.locator('#igPickW .iglab').first().innerText().then(x=>/фото на картинке/i.test(x)));ok('no styles',!await p.locator('#igSty').isVisible());
await p.locator('#igPick button').nth(2).tap();await p.waitForTimeout(400);await rdy();ok('image changed',await src()!==a);ok('pressed',await p.locator('#igPick button').nth(2).getAttribute('aria-pressed')==='true');
await p.waitForTimeout(500);await p.screenshot({path:`/tmp/agt/st-${t}.png`});await p.tap('#igX');await p.tap('#vIg');await rdy();ok('ig label',await p.locator('#igPickW .iglab').first().innerText().then(x=>/обложку/i.test(x)));ok('errs',!p.errs.length);
await p.tap('#igX');await p.evaluate(()=>{localStorage.setItem('lg.lang','en')});await p.reload();await p.waitForTimeout(1500);
await p.ev(`(()=>{hist[0].shows=[{t:Date.now()-864e5*3,fb:'plan',who:'',c:''},{t:Date.now()+6e4,fb:'plan',who:'Bek',c:''}];screen('home');renderHome()})()`);await p.waitForTimeout(300);console.log(await p.locator('#agenda').innerText());
console.log('BAD',bad);await br.close();process.exit()
