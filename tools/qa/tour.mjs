// пример: телефон, объект с фото, снимки экранов. env OUT. args: android|ios lang scheme
import fs from 'fs';import {chromium,phone,Cloud,newObj} from './h.mjs';import {make,O} from './ytc.mjs';
const [,,os='android',lang='ru']=process.argv,OUT=process.env.OUT||'/tmp/yt/vf';
const br=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']}),{p,id}=await make(br,{ios:os==='ios',lang});
p.setDefaultTimeout(5000);
const sh=async n=>{await p.waitForTimeout(500);await p.screenshot({path:`${OUT}/${n}.png`})};
await sh('card');await p.screenshot({path:`${OUT}/card-full.png`,fullPage:true});
await p.click('#vIg');await p.waitForTimeout(2500);await sh('ig');await p.click('#igX');
await p.click('#vYt');await sh('yt');await p.click('#ytX');
await p.ev("screen('home')");await sh('home');await p.click('#goBase');await sh('base');
console.log('errs',p.errs);await br.close();process.exit()
