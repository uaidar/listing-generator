import {chromium,phone,Cloud,newObj,ok,done} from './h.mjs';
const br=await chromium.launch();const c=new Cloud();const a=await phone(br,c,{ios:true});
const id=await newObj(a,{type:'flat',rooms:'2',area:'65',floor:'5',floors:'12',district:'Джал',year:'2024',developer:'Авангард Стиль',price:'85000',currency:'usd'});await a.waitForTimeout(700);
const b=await phone(br,c);await b.waitForTimeout(400);
for(const p of [a,b])await p.ev(`openItem('${id}');screen('edit');etab('data')`);
await b.fill('[name=landmark]','Ахунбаева');await a.fill('[name=complex]','ЖК «Ала-Тоо»');await a.waitForTimeout(4600);
await a.locator('[name=complex]').evaluate(e=>e.scrollIntoView({block:'center'}));await a.screenshot({path:'/tmp/qa/cx-form.png'});
await a.ev(`$('#save').onclick()`);await a.waitForTimeout(600);await b.ev(`$('#save').onclick()`);await b.waitForTimeout(900);
ok('two phones',await b.ev(`hist[0].st.complex+'|'+hist[0].st.landmark`)==='ЖК «Ала-Тоо»|Ахунбаева');
await a.open();await a.waitForTimeout(900);await a.ev(`openItem('${id}')`);const v=await a.locator('#vrows').innerText();ok('card',/Жилой комплекс\s*ЖК «Ала-Тоо»/.test(v),v);await a.locator('#vrows').evaluate(e=>e.scrollIntoView({block:'center'}));await a.waitForTimeout(200);await a.screenshot({path:'/tmp/qa/cx-card.png'});
const T=await a.ev(`(()=>{st={...hist[0].st};return build()})()`);
for(const x in T)if(!/^story/.test(x))ok('text '+x,(/_en$/.test(x)?/complex: Ala-Too/:/house/.test(x)?/комплекс: Ала-Тоо/:/_ky$/.test(x)?/«Ала-Тоо» турак/:/ЖК «Ала-Тоо»/).test(T[x].text)&&!/ЖК ЖК|««/.test(T[x].text),T[x].text);
console.log(T.insta.text+'\n===\n'+T.lalafo_ky.text);
for(const [i,o] of [['ЖК Ала-Тоо','Ала-Тоо'],['жилой комплекс "Асман"','Асман'],['Асман','Асман'],['ЖК',''],['Жкан','Жкан'],['«Асман» 2','Асман 2'],['ж/к Манас.','Манас'],['','']])ok('name '+i,await a.ev(`G.facts({type:'flat',complex:${JSON.stringify(i)}}).complex`)===o,await a.ev(`G.facts({type:'flat',complex:${JSON.stringify(i)}}).complex`));
ok('plot hidden',await a.ev(`!/Ала-Тоо/.test(G.house({...st,type:'plot'}).text)`));
await a.ev(`screen('list')`);for(const q of ['ала-тоо','жк','авангард']){await a.fill('#hq',q);await a.waitForTimeout(350);ok('search '+q,await a.locator('#hl li.obj').count()===1)}
ok('hints',await a.locator('#cxl option').count()===1&&await a.locator('#devl option').count()===1);
ok('errors',!a.errs.length&&!b.errs.length,[a.errs,b.errs]);await br.close();done();
