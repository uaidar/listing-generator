// новые поля, обложки и ролик вместе с остальным: поиск, копия, перевод, быстрый ввод, крайние данные
import {chromium,phone,Cloud,newObj,ok,done} from './h.mjs';
const br=await chromium.launch();const O={type:'flat',rooms:'2',area:'65',floor:'5',floors:'12',district:'Джал',year:'2028',price:'85000',currency:'usd'};
const only=process.argv[2];
const T=async(n,f)=>{if(only&&n!==only)return;try{await f()}catch(e){ok(n+' crashed',false,String(e).slice(0,300))}};
await Promise.all([
T('search',async()=>{const p=await phone(br,new Cloud());await newObj(p,{...O,complex:'ЖК «Ала-Тоо»',developer:'ОсОО "Авангард Стиль"'});await newObj(p,{...O,complex:'Звёздный'});await newObj(p,{...O,type:'plot',complex:'Старый',developer:'Старый'});
 const s=q=>p.ev(`(()=>{screen('list');$('#hq').value=${JSON.stringify(q)};renderHist();return $$('#hl li').length})()`);
 for(const [q,n] of [['жк ала-тоо',1],['Ала-Тоо',1],['ала тоо',1],['алатоо',1],['ЖК «Ала-Тоо»',1],['жк "ала-тоо"',1],['ЖК “Ала-Тоо”',1],['осоо авангард',1],['ОсОО «Авангард Стиль»',1],['звездный',1],['звёздный',1],['старый',0],['85к',3],['джал1',1],['jal2',1],['',3],['«',3]]){const r=await s(q);ok('search '+q,r===n,r)}}),
T('quotes',async()=>{const p=await phone(br,new Cloud());const c=v=>p.ev(`G.facts({type:'flat',complex:${JSON.stringify(v)}}).complex`);
 for(const [v,w] of [['ЖК «Ала-Тоо» 2 очередь','Ала-Тоо 2 очередь'],['«Ала-Тоо», блок 3','Ала-Тоо, блок 3'],['ЖК',''],['жк. "Ала-Тоо".','Ала-Тоо'],['Жилой комплекс Ала-Тоо','Ала-Тоо'],['ж/к Ала-Тоо','Ала-Тоо'],["O'Hara","O'Hara"],['Жкырма','Жкырма']]){const r=await c(v);ok('complex '+v,r===w,r)}}),
T('quick',async()=>{const p=await phone(br,new Cloud());const q=v=>p.ev(`parseQuick(${JSON.stringify(v)}).p`);
 let r=await q('2к 65м 5/9 82к центральное отопление');ok('central heating is not district',!r.district&&r.heating==='Центральное',r);
 r=await q('2к 65м Центр 82к');ok('center district',r.district==='Центр',r);r=await q('2к 65м в центре 82к');console.log('  в центре',JSON.stringify(r));
 r=await q('3к 90м 7/12 ЖК Ала-Тоо Джал 120к псо');console.log('  жк',JSON.stringify(r))}),
...['en','es','zh','ky'].map(L=>T('i18n',async()=>{const p=await phone(br,new Cloud(),{lang:L});await p.evaluate(L=>localStorage.setItem('lg.lang',L),L);await p.open();
  const id=await newObj(p,{...O,complex:'Парковка',developer:'Мебель',landmark:'Лифт',nearby:'Рынок, школа'});await p.ev(`openItem('${id}')`);await p.waitForTimeout(300);
  const v=await p.locator('#vrows dd').allInnerTexts();ok(L+' names untouched',v.includes('Парковка')&&v.includes('Мебель')&&v.includes('Лифт'),v);
  await p.click('#vIg');await p.waitForFunction(()=>!document.querySelector('#igGo').disabled);const a=await p.evaluate(()=>document.querySelector('#igCapT').textContent),b=await p.ev('igCaption()');ok(L+' caption same',a===b,a.slice(0,200));
  const x=await p.evaluate(()=>[...document.querySelectorAll('#igv *')].filter(e=>e.offsetParent&&!e.children.length&&e.id!=='igCapT').map(e=>e.textContent.trim()).filter(Boolean).join('|'));ok(L+' ig window',L==='ky'||!/[а-яё]/i.test(x),x);
  await p.locator('#igSty button').nth(2).click();await p.waitForTimeout(900);ok(L+' err',!p.errs.length,p.errs)})),
T('copy',async()=>{const p=await phone(br,new Cloud());const id=await newObj(p,{...O,complex:'Ала-Тоо',developer:'Авангард'});
 await p.ev(`setMeta('${id}',{yt:{id:'abcDEF12345',at:1}},'')`);await p.waitForTimeout(400);
 await p.ev(`openItem('${id}');copyItem('${id}')`);await p.waitForTimeout(100);ok('copy keeps complex',await p.inputValue('[name=complex]')==='Ала-Тоо');await p.fill('[name=price]','90000');await p.ev(`$('#save').onclick()`);await p.waitForTimeout(500);
 ok('copy has no video',await p.ev(`hist.length===2&&hist.filter(x=>x.yt).length===1`),await p.ev('hist.map(x=>x.yt)'));
 const js=await p.ev(`JSON.stringify({items:hist})`);const q=await phone(br,new Cloud());await q.setInputFiles('#himp',{name:'b.json',mimeType:'application/json',buffer:Buffer.from(js)});await q.waitForTimeout(600);
 ok('restore',await q.ev(`hist.length===2&&hist.every(x=>x.st.complex==='Ала-Тоо'&&x.st.developer==='Авангард')&&hist.some(x=>x.yt&&x.yt.id==='abcDEF12345')`),await q.ev('hist'))}),
T('type',async()=>{const p=await phone(br,new Cloud());await newObj(p,{...O,complex:'Ала-Тоо',developer:'Авангард'});await p.ev(`screen('edit');etab('data')`);
 await p.click('#type [data-v=plot]');ok('plot hides',!await p.locator('[name=complex]').isVisible()&&!await p.locator('[name=developer]').isVisible());ok('plot text clean',!/Ала-Тоо|Авангард/.test(await p.ev('JSON.stringify(build())')));
 await p.click('#type [data-v=commercial]');ok('back',await p.locator('[name=complex]').isVisible()&&/Ала-Тоо/.test(await p.ev('build().house.text')))}),
T('video facts',async()=>{const p=await phone(br,new Cloud());await newObj(p,O);const s=()=>p.ev(`ytData().facts.find(x=>/год|сдач/i.test(x.l+x.say)).say`);ok('future year',!/построен в/.test(await s()),await s());
 await p.ev(`st.year='2019'`);ok('past year',/построен в 2019/.test(await s()),await s());
 for(const o of [{},{type:'plot',land:'6'},{type:'commercial',area:'100'},{type:'house',rooms:'5',land:'4'},{complex:'x'.repeat(300)+' '+'ы'.repeat(300),developer:'щ'.repeat(400),district:'ж'.repeat(200)}]){await p.ev(`st={...EMPTY,...${JSON.stringify(o)}};fill();show()`);
  const d=await p.ev(`(()=>{const D=ytData();return [D.title,D.hook,D.pitch,D.facts.map(x=>x.say),ytText(D).slice(0,60)]})()`);ok('yt data '+(o.type||'')+Object.keys(o).length,!/undefined|null|NaN/.test(JSON.stringify(d)),d);
  await p.ev(`(()=>{igFmt='post';igShow()})()`);await p.waitForFunction(()=>!document.querySelector('#igGo').disabled,null,{timeout:20000})}ok('err',!p.errs.length,p.errs)}),
T('photos offline',async()=>{const p=await phone(br,new Cloud(),{ios:true});await newObj(p,{...O,files:[{fid:'FILEID9999999991',kind:'photo',name:'a'},{fid:'FILEID9999999992',kind:'photo',name:'b'}]});await p.waitForTimeout(400);
 await p.route('**/api/file*',r=>r.abort());await p.open();await p.waitForTimeout(500);await p.ev(`openItem(hist[0].id)`);
 for(const b of ['#vIg','#vStat']){await p.click(b);await p.waitForFunction(()=>/Готово|Фото|фото/.test(document.querySelector('#igN').textContent),null,{timeout:15000});const t=await p.innerText('#igN');ok(b+' says photos did not load',!/у объекта нет/.test(t)&&/не загруз/.test(t),t);await p.click('#igX')}
 await p.click('#vYt');await p.click('#ytM [data-v=cinema]');await p.waitForFunction(()=>!/Готовлю/.test(document.querySelector('#ytN').textContent),null,{timeout:15000});const y=await p.innerText('#ytN');ok('yt says',/не загрузились|не умеет/.test(y),y)}),
]);await br.close();done();process.exit();
