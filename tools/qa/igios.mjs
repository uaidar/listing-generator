// iPhone, где меню «Поделиться» есть прямо в Телеграме: в Instagram уходят только файлы, без текста; текст копируется
import fs from 'fs';import {chromium,phone,Cloud,newObj,ok,done} from './h.mjs';
const D='/tmp/yt/ph5/',br=await chromium.launch(),p=await phone(br,new Cloud(),{ios:true});
await p.addInitScript(()=>{navigator.canShare=()=>true;navigator.share=async d=>{window.__shares.push({first:d.files[0].name,last:d.files[d.files.length-1].name,keys:Object.keys(d).join(),n:d.files.length,types:d.files.map(f=>f.type)});if(window.__abort){const e=new Error('x');e.name='AbortError';throw e}}});
await p.open();const id=await newObj(p,{type:'flat',rooms:'3',area:'82',floor:'9',floors:'12',district:'Джал',price:'118000',currency:'usd'});
await p.ev(`openItem('${id}');screen('edit');etab('data')`);await p.setInputFiles('#fadd',fs.readdirSync(D).slice(0,4).map(f=>D+f));await p.waitForFunction(()=>document.querySelectorAll('#fgrid .ph').length===4,null,{timeout:15000});await p.waitForTimeout(700);await p.ev(`openItem('${id}')`);
const wait=()=>p.waitForFunction(()=>!document.querySelector('#igGo').disabled,null,{timeout:20000}),sh=()=>p.evaluate(()=>window.__shares.splice(0)),note=()=>p.locator('#igN').innerText();
await p.click('#vIg');await wait();ok('button',/Собрать ролик для Instagram/.test(await p.locator('#igGo').innerText()));ok('cover button at once',await p.locator('#igOne').isVisible());
const mk=async()=>{const t0=Date.now();await p.click('#igGo');await p.waitForFunction(()=>/Отправить/.test(document.querySelector('#igGo').textContent)||/Не получилось|не умеет|не загрузились/.test(document.querySelector('#igN').textContent),null,{timeout:90000});console.log('render s',(Date.now()-t0)/1000,await note())};
await mk();ok('ready',/Ролик готов/.test(await note()),await note());ok('nothing shared yet',!(await sh()).length);
if(process.argv[2])fs.writeFileSync(process.argv[2],Buffer.from(await p.ev(`igReel.arrayBuffer().then(b=>{const a=new Uint8Array(b);let s='';for(let i=0;i<a.length;i+=32768)s+=String.fromCharCode(...a.subarray(i,i+32768));return btoa(s)})`),'base64'));
await p.locator('#igGo').scrollIntoViewIfNeeded();await p.screenshot({path:'/tmp/yt/igreel.png'});
await p.click('#igGo');await p.waitForTimeout(200);let s=await sh();ok('one video, files only',s.length===1&&s[0].keys==='files'&&s[0].n===1&&s[0].types[0]==='video/mp4',s);ok('caption copied',/Описание скопировано/.test(await note()),await note());
await p.click('#igOne');await p.waitForTimeout(200);s=await sh();ok('carousel: all files',s.length===1&&s[0].keys==='files'&&s[0].n>4&&s[0].types.every(x=>x==='image/jpeg'),s);ok('then open instagram',/Открыть Instagram/.test(await p.locator('#igOne').innerText()),await note());
await p.ev("window.__ol=[];TG.openLink=u=>window.__ol.push(u)");await p.click('#igOne');ok('opened',(await p.ev('window.__ol.join()')).includes('instagram.com'),await note());ok('back to save',/Сохранить картинки/.test(await p.locator('#igOne').innerText()));
await p.selectOption('#igMu','coffee');await p.waitForFunction(()=>/Собираю/.test(document.querySelector('#igGo').textContent));await p.waitForFunction(()=>/Отправить/.test(document.querySelector('#igGo').textContent),null,{timeout:60000});ok('new music rebuilds',await p.ev("igMus==='coffee'&&localStorage.getItem('lg.igm')==='coffee'"),await note());
if(process.argv[2])fs.writeFileSync(process.argv[2].replace('.mp4','-2.mp4'),Buffer.from(await p.ev(`igReel.arrayBuffer().then(b=>{const a=new Uint8Array(b);let s='';for(let i=0;i<a.length;i+=32768)s+=String.fromCharCode(...a.subarray(i,i+32768));return btoa(s)})`),'base64'));
await p.click('#igTh [data-v=light]');await wait();ok('new style needs a new video',/Собрать/.test(await p.locator('#igGo').innerText())&&!await p.locator('#igPrev video').count());
await p.click('#igGo');await p.waitForTimeout(1500);await p.click('#igFmt [data-v=story]');await wait();await p.waitForTimeout(1500);ok('change while making',/Собрать/.test(await p.locator('#igGo').innerText())&&await p.ev('!igReel'));
await p.click('#igX');
await p.click('#vYt');await p.waitForTimeout(300);await p.ev(`YT.blob=new File(['x'],'a.mp4',{type:'video/mp4'});YT.tx={yt:'опис',ig:'опис',st:'опис'};$('#ytT').value='имя';ytDraw()`);
for(const a of ['yt','ig','st','any']){await p.click(`#ytTo [data-a=${a}]`);await p.waitForTimeout(200);s=await sh();ok('video '+a+': file only',s.length===1&&s[0].keys==='files'&&s[0].n===1,s)}
await br.close();done();
