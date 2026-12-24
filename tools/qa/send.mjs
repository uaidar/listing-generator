// Все отправки (статус, сторис, Instagram, WhatsApp, Телеграм, ролики) на четырёх видах телефонов по строгим правилам:
// настоящий скрипт Телеграма (npm @twa-dev/sdk, путь в SDK), меню «Поделиться» только сразу после нажатия и по одному,
// ссылка и сторис позже 10 секунд после нажатия молча пропадают, как в Телеграме. Аргументы: виды телефонов (по умолчанию все).
// iphone — меню есть в Телеграме; iphone-old — меню нет; android — меню нет (так, судя по исходникам Телеграма, и на деле); android-menu — меню есть
import fs from 'fs';import {chromium,phone,Cloud,newObj,initData,tgLog,ok,done} from './h.mjs';
const SDK=process.env.SDK||'/tmp/qa/sdk/package/src/telegram-web-apps.js',sdk=fs.readFileSync(SDK,'utf8');
const D='/tmp/yt/ph5/',photos=fs.readdirSync(D).filter(f=>f.endsWith('.jpg')).sort().slice(0,4).map(f=>D+f);
const P={iphone:{ios:true,share:true},'iphone-old':{ios:true},android:{},'android-menu':{share:true}};
const strict=({share})=>{window.__sent=[];window.__drop=[];let tap=0,busy=false;for(const e of ['pointerdown','touchstart','click'])addEventListener(e,x=>{if(x.isTrusted)tap=Date.now()},true);
 window.__late=ms=>{tap=Date.now()-ms};
 if(!share){delete navigator.share;Object.defineProperty(navigator,'share',{value:undefined,configurable:true});Object.defineProperty(navigator,'canShare',{value:undefined,configurable:true})}
 else{const can=d=>!!d&&(!d.files||d.files.length>0&&d.files.every(f=>f instanceof File&&f.size>0&&/^(image|video)\//.test(f.type)&&/\.(jpe?g|png|mp4)$/i.test(f.name)));
  const er=(n,m)=>Object.assign(new Error(m),{name:n});
  Object.defineProperty(navigator,'canShare',{value:can,configurable:true});
  Object.defineProperty(navigator,'share',{configurable:true,value:async d=>{if(busy)throw er('InvalidStateError','busy');if(!navigator.userActivation.isActive){window.__drop.push('share без нажатия');throw er('NotAllowedError','no tap')}if(!can(d)||!(d.files||d.text||d.url||d.title))throw er('TypeError','cannot');
   busy=true;window.__sent.push({t:'share',keys:Object.keys(d).join(),n:(d.files||[]).length,types:[...new Set((d.files||[]).map(f=>f.type))].join(),text:d.text||'',min:Math.min(...(d.files||[]).map(f=>f.size))});await new Promise(r=>setTimeout(r,150));busy=false}})}
 if(location.hash.includes('tgWebAppData')||window.name==='tg'){window.name='tg';const back=(t,d)=>setTimeout(()=>window.Telegram.WebView.receiveEvent(t,d),3);
  window.TelegramWebviewProxy={postEvent(t,js){const d=JSON.parse(js||'null')||{};
   if(t==='web_app_invoke_custom_method'){const m={getStorageKeys:['getKeys',[]],getStorageValues:['getItems',[d.params.keys]],saveStorageValue:['setItem',[d.params.key,d.params.value]],deleteStorageValues:['removeItems',[d.params.keys]]}[d.method];
    if(!m)return back('custom_method_invoked',{req_id:d.req_id,error:'UNSUPPORTED'});window.__cs(...m).then(r=>back('custom_method_invoked',r.e?{req_id:d.req_id,error:r.e}:{req_id:d.req_id,result:r.v}));return}
   if(['web_app_open_link','web_app_share_to_story','web_app_open_tg_link'].includes(t)){if(Date.now()-tap>10000){window.__drop.push(t+' поздно');return}window.__sent.push({t,...d})}}}}};
const br=await chromium.launch();
for(const name of process.argv.slice(2).length?process.argv.slice(2):Object.keys(P)){const o=P[name],cloud=new Cloud(),p=await phone(br,cloud,{ios:!!o.ios,tg:false}),c=p.context(),T=(n,x,y)=>ok(name+': '+n,x,y);
 await c.route('https://telegram.org/js/**',r=>r.fulfill({body:sdk,contentType:'text/javascript'}));await c.addInitScript(strict,{share:!!o.share});
 await p.goto('about:blank');await p.open('#'+new URLSearchParams({tgWebAppData:initData(),tgWebAppVersion:'8.0',tgWebAppPlatform:o.ios?'ios':'android',tgWebAppThemeParams:'{}'}));await p.waitForTimeout(500);
 T('настоящий скрипт Телеграма',await p.ev("TG.version==='8.0'&&TG.isVersionAtLeast('7.8')&&typeof TG.shareToStory==='function'"));
 T('меню телефона определено верно',await p.ev('!!fileShareOK0')===!!o.share);
 const id=await newObj(p,{type:'flat',rooms:'3',area:'82',floor:'9',floors:'12',district:'Джал',price:'118000',currency:'usd',ownerPhone1:'0700111222',ownerName:'СЕКРЕТ'});
 await p.ev(`openItem('${id}');screen('edit');etab('data')`);await p.setInputFiles('#fadd',photos);await p.waitForFunction(()=>document.querySelectorAll('#fgrid .ph').length===4,null,{timeout:20000});await p.waitForTimeout(1200);await p.ev(`openItem('${id}')`);
 const take=()=>p.evaluate(()=>({s:window.__sent.splice(0),d:window.__drop.splice(0)})),note=s=>p.locator(s).innerText(),rdy=()=>p.waitForFunction(()=>!document.querySelector('#igGo').disabled,null,{timeout:30000});
 // страница отправки в обычном браузере телефона: меню есть, Телеграма нет
 const safari=async(l,want,what)=>{const h=String(l.url||'');T(what+': ссылка на страницу',/#ad=/.test(h),l);if(!/#ad=/.test(h))return;T(what+': без контактов собственника',!/0700111222|СЕКРЕТ/.test(decodeURIComponent(h)));
  const q=await phone(br,new Cloud(),{ios:!!o.ios,tg:false});await q.context().addInitScript(strict,{share:true});await q.goto('about:blank');await q.open(h.slice(h.indexOf('#')));
  await q.waitForFunction(()=>document.querySelector('#shsGo')&&!document.querySelector('#shsGo').disabled,null,{timeout:30000}).catch(()=>{});await q.tap('#shsGo').catch(()=>{});await q.waitForTimeout(400);
  const r=await q.evaluate(()=>({s:window.__sent,n:document.querySelector('#shsN')?.textContent}));T(what+': меню на странице, файлов '+want,r.s.length===1&&r.s[0].n===want&&r.s[0].min>1000,r);T(what+': страница без ошибок',!q.errs.length,q.errs);await q.context().close();return r.s[0]};
 const story=async(what,sel,n)=>{await p.waitForTimeout(100);let r;for(let i=0;i<60;i++){r=await take();if(r.s.length||r.d.length)break;await p.waitForTimeout(250)}T(what,r.s.length===1&&r.s[0].t==='web_app_share_to_story'&&/^https:.*api\/pub/.test(r.s[0].media_url)&&!r.d.length,{r,n:await note(n)});if(!r.s.length)return;
  const x=await p.evaluate(async u=>{const q=await fetch(u);return {s:q.status,t:q.headers.get('content-type'),n:(await q.arrayBuffer()).byteLength}},r.s[0].media_url);T(what+': файл открывается',x.s===200&&/^(image|video)\//.test(x.t)&&x.n>1000,x)};
 // 1. картинка в статус
 await p.tap('#vStat');await rdy();await p.tap('#igGo');await p.waitForTimeout(o.share?400:1500);let r=await take();
 if(o.share)T('статус: одна картинка в меню',r.s.length===1&&r.s[0].n===1&&r.s[0].keys==='files',r);else{T('статус: страница',r.s[0]?.t==='web_app_open_link',{r,n:await note('#igN')});if(r.s[0])await safari(r.s[0],1,'статус')}
 T('сторис видны',await p.locator('#igSt').isVisible());await p.tap('#igSt');await story('сторис картинкой','#igSt','#igN');
 // медленный интернет: загрузка дольше 8 секунд, второе нажатие уже быстрое
 await p.ev('igSentC=null;window.__su0=window.__statusUp;window.__statusUp=async f=>{await new Promise(r=>setTimeout(r,11000));return window.__su0(f)};0');
 await p.tap('#igSt');await p.waitForFunction(()=>/ещё раз/.test(document.querySelector('#igN').textContent),null,{timeout:20000}).catch(()=>{});r=await take();T('медленно: ничего не потеряно молча',!r.s.length&&!r.d.length&&/ещё раз/.test(await note('#igN')),{r,n:await note('#igN')});await p.tap('#igSt');await story('медленно: второе нажатие','#igSt','#igN');
 await p.ev('window.__statusUp=window.__su0;0');await p.tap('#igX');
 // 2. Instagram, пост и сторис
 for(const f of ['post','story']){await p.tap('#vIg');await rdy();await p.tap(`#igFmt [data-v=${f}]`);await p.waitForTimeout(100);await rdy();const n=await p.ev('igFiles.length'),lab=await note('#igGo');await take();const l0=tgLog.length;
  if(name==='iphone'){T(f+': кнопка ролика',/Собрать ролик/.test(lab),lab);await p.tap('#igOne');await p.waitForTimeout(400);r=await take();T(f+': сохранить все',r.s.length===1&&r.s[0].n===n&&r.s[0].keys==='files',r);await p.tap('#igOne');await p.waitForTimeout(200);r=await take();T(f+': открыть Instagram',/instagram\.com/.test(r.s[0]?.url||''),r);
   if(f==='post'){await p.tap('#igGo');await p.waitForFunction(()=>/Отправить/.test(document.querySelector('#igGo').textContent)||/Не получилось|не умеет|не загрузились/.test(document.querySelector('#igN').textContent),null,{timeout:120000});await p.tap('#igGo');await p.waitForTimeout(400);r=await take();T('Instagram роликом: один файл без текста',r.s.length===1&&r.s[0].keys==='files'&&r.s[0].n===1&&r.s[0].types==='video/mp4',{r,n:await note('#igN')})}}
  else if(o.share){await p.tap('#igGo');await p.waitForTimeout(400);r=await take();T(f+': все картинки в меню',r.s.length===1&&r.s[0].n===n,r)}
  else{await p.tap('#igGo');await p.waitForFunction(()=>/Готово: \d/.test(document.querySelector('#igN').textContent),null,{timeout:30000}).catch(()=>{});T(f+': картинки в чат с ботом',tgLog.length>l0&&new RegExp('Готово: '+n).test(await note('#igN')),await note('#igN'));await p.tap('#igGo');await p.waitForTimeout(200);r=await take();T(f+': открыть чат',r.s[0]?.t==='web_app_open_tg_link',r)}
  await p.tap('#igX')}
 // кнопка «Назад» Телеграма закрывает картинки и глушит ролик
 await p.tap('#vIg');await rdy();await p.evaluate(()=>{const v=document.createElement('video');v.pause=()=>{window.__paused=1};document.querySelector('#igPrev').append(v);window.Telegram.WebView.receiveEvent('back_button_pressed')});T('назад: закрыто и тихо',await p.evaluate(()=>document.querySelector('#igv').hidden&&window.__paused===1));await p.waitForTimeout(500);
 // 3. объявление с фото
 for(const [what,sel] of [['поделиться','#vShare'],['WhatsApp','#soWa'],['Телеграм','#soTg']]){await take();if(sel!=='#vShare'){await p.ev(`openItem('${id}')`);await p.locator('#vMore').tap()}
  /* «Поделиться» в карточке: нижняя кнопка самого Телеграма; клиент считает её нажатием, а айфон выполняет её код как жест */
  const press=()=>sel==='#vShare'?p.evaluate(()=>{window.__late(0);window.Telegram.WebView.receiveEvent('main_button_pressed')}):p.locator(sel).tap({timeout:5000});
  await p.waitForTimeout(700);await press();await p.waitForTimeout(700);r=await take();
  if(!r.s.length&&/ещё раз/.test(await note('#st'))){await p.waitForTimeout(2500);if(sel!=='#vShare')await p.locator('#vMore').tap();await press();await p.waitForTimeout(700);r=await take();console.log('  (второе нажатие)',name,what)}
  if(o.share)T(what+': 4 фото и текст',r.s.length===1&&r.s[0].n===4&&r.s[0].text.length>50&&!/0700111222|СЕКРЕТ/.test(r.s[0].text),{r,n:await note('#st')});else{T(what+': страница',r.s[0]?.t==='web_app_open_link',{r,n:await note('#st')});if(r.s[0]){const s=await safari(r.s[0],4,what);T(what+': текст с фото',!!s&&s.text.length>50,s)}}}
 // 4. ролики (сборка проверяется отдельно, здесь только отправка)
 await p.ev(`openItem('${id}')`);await p.tap('#vYt');await p.waitForTimeout(400);await p.ev(`YT.job++;YT.busy='';YT.blob=new File([new Uint8Array(3e6)],'a.mp4',{type:'video/mp4'});YT.up=null;YT.tx={yt:'описание для ютуба',ig:'описание для инстаграма',st:'описание для статуса'};$('#ytT').value='Трёшка в Джале';ytDraw()`);
 for(const a of ['yt','ig','st','any']){await take();await p.locator(`#ytTo [data-a=${a}]`).tap();await p.waitForTimeout(o.share?400:1500);r=await take();if(o.share)T('ролик '+a,r.s.length===1&&r.s[0].n===1&&r.s[0].types==='video/mp4'&&(!o.ios||r.s[0].keys==='files'),r);else{T('ролик '+a+': страница',r.s[0]?.t==='web_app_open_link',{r,n:await note('#ytH')});if(r.s[0])await safari(r.s[0],1,'ролик '+a)}}
 await take();await p.locator('#ytTo [data-a=tg]').tap();await story('ролик в сторис','','#ytH');
 T('без ошибок',!p.errs.length,p.errs);T('ничего не пропало молча',!(await take()).d.length);await c.close()}
await br.close();done();
