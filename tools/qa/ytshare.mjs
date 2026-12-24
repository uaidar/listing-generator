// ролик → все направления. android: меню телефона; ios: страница Safari; сторис Телеграма на обоих. arg: android|ios, монтаж
import {chromium,phone,Cloud,ok,done} from './h.mjs';import {make} from './ytc.mjs';
const br=await chromium.launch();const t=(p,s)=>p.locator(s).innerText();
for(const ios of process.argv[2]?[process.argv[2]==='ios']:[false,true]){const n=ios?'ios':'android',{p}=await make(br,{ios});
 await p.evaluate(()=>{window.__cp=[];const o=document.execCommand.bind(document);document.execCommand=c=>{if(c==='copy')window.__cp.push(document.activeElement.value);return o(c)||true}});
 await p.click('#vYt');await p.waitForTimeout(500);await p.screenshot({path:`/tmp/yt/s-${n}-1.png`});ok(n+' no google',!/канал|Google/i.test(await t(p,'#ytv')));
 await p.click(`#ytM [data-v=${process.argv[3]||(ios?'album':'guess')}]`);await p.waitForFunction(()=>!document.querySelector('#ytOut').hidden,null,{timeout:160000});
 const sz=await p.ev('YT.blob.size');console.log(n,'MB',(sz/1e6).toFixed(1));ok(n+' under limit',sz<19.5e6,sz);ok(n+' no text yet',!await p.locator('#ytTx').isVisible());
 for(const a of ['yt','ig','st','any']){await p.evaluate(()=>{window.__cp=[];window.__shares=[];window.__links=[]});await p.click(`#ytTo [data-a=${a}]`);await p.waitForTimeout(ios?2500:400);const cp=await p.evaluate(()=>window.__cp),how=await t(p,'#ytH');
  ok(`${n} ${a} copied`,a==='yt'?cp.length===1&&/квартира/.test(cp[0].split('\n')[0])&&cp[0].split('\n')[0].length<=100&&cp[0].split('\n')[1]===''&&cp[0].length>150:cp.length===1&&cp[0].length>20,cp);ok(`${n} ${a} title field`,await p.locator('#ytT').isVisible()===(a==='yt'));ok(`${n} ${a} text`,cp[0].endsWith((await p.inputValue('#ytD')).trim()));
  if(!ios){const s=await p.evaluate(()=>window.__shares);ok(`${a} shared`,s.length===1&&s[0].n===1&&s[0].sizes[0]===sz&&cp[0].endsWith(s[0].text)&&/квартира/.test(s[0].title)&&/квартира.*\.mp4$/.test(s[0].names[0]),s);ok(`${a} hint`,/копирован/.test(how),how)}
  else{const u=(await p.evaluate(()=>window.__links)).pop()||'';ok(a+' link',/#ad=/.test(u),how);const q=await phone(br,new Cloud(),{ios:true,tg:false});await q.goto('about:blank');await q.open(u.slice(u.indexOf('#')));
   await q.waitForFunction(()=>document.querySelector('#shsGo')&&!document.querySelector('#shsGo').disabled,null,{timeout:30000}).catch(()=>{});await q.waitForTimeout(400);console.log(a,'|',await t(q,'#shs h2'),'|',await t(q,'#shsN'));await q.screenshot({path:`/tmp/yt/s-safari-${a}.png`});
   await q.click('#shsGo');await q.waitForTimeout(300);const s=await q.evaluate(()=>window.__shares);ok(a+' safari',s.length===1&&s[0].n===1&&!s[0].text&&/\.mp4$/.test(s[0].names[0]),s);ok(a+' safari hint',/копирован/.test(await t(q,'#shsN')),await t(q,'#shsN'));ok(a+' one button',!await q.locator('#shsIg').count()&&/^Отправить$/.test((await t(q,'#shsGo')).trim()));ok(a+' ct',await q.locator('#shsCT').isVisible()===(a==='yt'));await q.click('#shsCD');ok(a+' cd',/писание скопирован/.test(await t(q,'#shsN')));if(a==='yt'){/* YouTube не завершил отправку: страница после возврата перечитывается и кнопки живы */
    await q.evaluate(()=>{navigator.share=()=>new Promise(()=>{});window.__old=1});await q.click('#shsGo');const vis=h=>q.evaluate(h=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>h});document.dispatchEvent(new Event('visibilitychange'))},h);await vis(true);await q.waitForTimeout(300);await vis(false);await q.waitForTimeout(3500);
    ok('yt reload after stuck share',!await q.evaluate(()=>window.__old));await q.click('#shsCD');await q.waitForTimeout(200);ok('yt copy alive after return',/скопирован/.test(await t(q,'#shsN')),await t(q,'#shsN'))}
   ok(a+' safari errs',!q.errs.length,q.errs);await q.context().close()}
  if(a==='yt'){await p.locator('#ytCD').scrollIntoViewIfNeeded();await p.screenshot({path:`/tmp/yt/s-${n}-2.png`})}}
 await p.click('#ytCD');ok(n+' cd',/писание скопирован/.test(await t(p,'#ytH')));
 await p.click('#ytTo [data-a=tg]');await p.waitForTimeout(1500);const l=(await p.evaluate(()=>window.__links)).pop()||'';ok(n+' story',/^story https:.*api\/pub/.test(l),l);
 await p.click('#ytX');ok(n+' errs',!p.errs.length,p.errs);await p.context().close()}
await br.close();done();
