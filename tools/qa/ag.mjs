import {go,chromium} from '/tmp/a/a02/seed.mjs';
const ios=process.argv[2]==='ios',br=await chromium.launch();let bad=0;const ok=(n,c)=>{console.log((c?'ok ':'FAIL ')+n);if(!c)bad++};
const d=(n,h,m=0)=>{const x=new Date();x.setHours(h,m,0,0);x.setDate(x.getDate()+n);return x.getTime()},no=n=>d(n,12);
const mod=h=>{const s=(i,...a)=>h[i].shows=a;const P=(t,who)=>({t,fb:'plan',who,c:''});
 s(4,P(d(0,23,40),'Марат'));s(2,P(d(-1,17),'Айгуль'),{t:d(-3,10),fb:'like',who:'Х',c:''});s(1,P(no(0),''));s(7,P(d(1,11,30),'Нурбек'));s(8,P(d(4,11),'Далеко'));s(9,P(d(-6,15),'Элина'));
 h[0].status='deposit';h[0].deal={dealOn:no(1)};h[3].status='sold';s(3,P(d(0,23,50),'Продан'));h[5].status='deposit';h[5].deal={dealOn:no(-2)};return h};
for(const lang of ios?['ru']:['ru','ky','en','es','zh']){const p=await go(br,{ios,lang,mod});await p.waitForTimeout(500);
 const T=()=>p.locator('#agenda li').allInnerTexts();const l=await T();console.log(await p.locator('#agenda').innerText());
 ok(lang+' 5 rows',l.length===5);if(lang!=='ru')ok(lang+' no russian ui',!/Сегодня|Завтра|показ|сделка|Показать/.test(l.join().replace(/№.*/g,'')+await p.locator('#agenda h3').innerText()));
 ok(lang+' no overflow',await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 await p.screenshot({path:`/tmp/agt/${ios?'ios':'and'}-${lang}.png`});
 if(lang==='ru'){await p.T('#agenda .link');const m=await T();ok('7 rows',m.length===7);ok('no far/sold',!/Далеко|Продан/.test(m.join()));
  await p.T('#agenda li:nth-child(2) button');ok('opens card',await p.scr()==='view');ok('shows in view',await p.evaluate(()=>{const r=document.querySelector('#vshows').getBoundingClientRect();return r.top<innerHeight&&r.bottom>0}));
  await p.locator('#vshl .shres button').first().tap();await p.waitForTimeout(1200);await p.bb();ok('back home',await p.scr()==='home');ok('marked gone',(await T()).length===6);
  await p.ev("hist.forEach(x=>{delete x.shows;delete x.deal});renderHome()");ok('hidden when empty',await p.locator('#agenda').count()===0)}
 ok(lang+' errs',!p.errs.length);await p.context().close()}
console.log('BAD',bad);await br.close();process.exit()
