// квартира-студия: форма, карточка, тексты, обложки, ролик, поиск, быстрый ввод; порядок вкладок с текстами
import {chromium,phone,Cloud,newObj,ok,done} from './h.mjs';
const br=await chromium.launch();const c=new Cloud();const a=await phone(br,c,{ios:true});a.setDefaultTimeout(6000);
const O={type:'flat',rooms:'2',area:'35',floor:'5',floors:'12',district:'Джал',condition:'Евроремонт',price:'45000',currency:'usd'};
const id2=await newObj(a,O);const id=await newObj(a,O);await a.waitForTimeout(500);
await a.ev(`openItem('${id}');screen('edit');etab('data')`);
ok('rooms visible',await a.locator('[name=rooms]').isVisible());
await a.locator('label:has([name=studio])').tap();ok('rooms stay',await a.locator('[name=rooms]').isVisible()&&await a.inputValue('[name=rooms]')==='2');for(let i=0;i<2;i++){await a.locator('label:has([name=studio])').tap();ok('rooms kept after tap',await a.inputValue('[name=rooms]')==='2'&&await a.ev('st.rooms')==='2')}
await a.locator('[name=studio]').evaluate(e=>e.scrollIntoView({block:'center'}));await a.screenshot({path:'/tmp/qa/stu-form.png'});
await a.tap('#type [data-v=house]');ok('house: no studio chip',!await a.locator('label:has([name=studio])').isVisible()&&await a.locator('[name=rooms]').isVisible());
ok('house text',await a.ev(`!/студи/i.test(build().house.text)`));await a.tap('#type [data-v=flat]');
await a.ev(`$('#save').onclick()`);await a.waitForTimeout(800);
const b=await phone(br,c);await b.waitForTimeout(500);ok('second phone',await b.ev(`hist.find(x=>x.id==='${id}').st.studio`)===true);
await a.ev(`openItem('${id}')`);const v=await a.locator('#viewScr').innerText();ok('card',/2-комнатная квартира-студия, 35/.test(v)&&/Студия\s*да/.test(v)&&/Комнат\s*2/.test(v),v);await a.screenshot({path:'/tmp/qa/stu-card.png'});
await a.ev(`screen('edit');etab('texts')`);
ok('tab order',(await a.locator('#out .tabs button').allInnerTexts()).join()==='lalafo,Instagram,Сторис,house.kg');
ok('first tab active',await a.locator('#out .tabs [data-t=lalafo]').getAttribute('aria-pressed')==='true');await a.screenshot({path:'/tmp/qa/stu-texts.png'});
await a.tap('#out .tabs [data-t=house]');ok('house opens',/Планировка: студия/.test(await a.inputValue('#text')));
await a.open();await a.waitForTimeout(500);ok('restart: not house',await a.ev('tab')==='lalafo');
for(const [n,ru,ky,en,no] of [['2',/2-комн(атная|\.) (квартира-)?студия/i,/2 бөлмөлүү студия батир/i,/2-room studio apartment/i,/undefined|null/],['',/студия/i,/студия батир/i,/studio apartment/i,/-комн|бөлмө|-room|Комнат:|undefined|null/]]){
const T=await a.ev(`(()=>{st={...hist.find(x=>x.id==='${id}').st,rooms:'${n}'};window.__a=[];for(let i=0;i<3;i++){k=i;__a.push(build())}k=0;return __a})()`);
for(const t of T)for(const x in t){const s=(t[x].title||'')+'\n'+t[x].text;ok('text '+x,(/_en$/.test(x)?en:/_ky$/.test(x)?ky:ru).test(s)&&!no.test(s),s)}
console.log(T[0].house.title+'\n'+T[0].house.text+'\n===\n'+T[0].lalafo.title+'\n'+T[0].lalafo.text+'\n===\n'+T[0].insta.text+'\n===\n'+T[0].story.text+'\n==='+T[0].lalafo_ky.text+'\n===\n'+T[0].lalafo_en.text);
const I=await a.ev(`(()=>{const I=igInfo();const D=ytData();return {name:I.name,fx:I.fx,cov:igCoverText(I),hook:D.hook,title:D.title,pitch:D.pitch,st:stCaption()}})()`);console.log(JSON.stringify(I));ok('covers '+n,I.cov.head==='Студия'&&I.cov.lines.includes('2 комнаты')===!!n&&/^(2-комнатная студия|Студия), Джал/.test(I.hook[0])&&/2-комн/.test(I.hook[0])===!!n&&I.fx.some(x=>x[2]==='Комнаты')===!!n,I)}
const Q=q=>a.ev(`parseQuick(${JSON.stringify(q)})`);
for(const [q,stu,rm] of [['студия 30м 5/9 Джал 40к',true],['1к студия 30м 40к',true,'1'],['студия 2к 50м',true,'2'],['квартира-студия 35 м2 50к',true],['2к 65м кухня-студия 82к',undefined,'2'],['2к кухня студия 65м',undefined,'2'],['помещение под студию 80м',undefined],['фотостудия 80м',undefined],['3к 80м 100к',undefined,'3']]){const r=await Q(q);ok('quick '+q,r.p.studio===stu&&r.p.rooms===rm,r)}
console.log(JSON.stringify(await Q('студия 30м 5/9 Джал 40к')));
await a.ev(`screen('list')`);for(const [x,n] of [['studio',1],['2',2],['1',0],['',2]]){await a.selectOption('#lrooms',x);await a.waitForTimeout(200);ok('filter '+x,await a.locator('#hl li.obj').count()===n)}
await a.fill('#hq','студия');await a.waitForTimeout(400);ok('search',await a.locator('#hl li.obj').count()===1);
ok('errors',!a.errs.length&&!b.errs.length,[a.errs,b.errs]);await br.close();done();process.exit();
