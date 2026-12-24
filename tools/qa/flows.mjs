import {chromium,phone,Cloud,newObj,ok,done,tgLog,env,W,tgFail} from './h.mjs';
const br=await chromium.launch();const wait=(p,n=400)=>p.waitForTimeout(n);
const O={type:'flat',rooms:'2',area:'65',kitchen:'10',floor:'5',floors:'9',district:'Джал',landmark:'Ахунбаева',series:'106',condition:'Евроремонт',price:'85000',currency:'usd',mortgage:true,feat:['Мебель'],ownerName:'СЕКРЕТИМЯ',ownerPhone1:'0555 987 654',ownerWa1:true,note:'СЕКРЕТНОТА',tags:'секреттег'};
const leak=s=>/СЕКРЕТ|секреттег|987 ?654/.test(decodeURIComponent(String(s).replace(/%(?![0-9A-F]{2})/gi,'%25')));
const mkPhotos=(p,n)=>p.evaluate(async n=>{const dt=new DataTransfer();for(let i=0;i<n;i++){const c=document.createElement('canvas');c.width=1200;c.height=900;const x=c.getContext('2d');x.fillStyle=`hsl(${i*50+90},40%,55%)`;x.fillRect(0,0,1200,900);x.fillStyle='#fff';x.font='300px sans-serif';x.fillText(i+1,500,550);const b=await new Promise(r=>c.toBlob(r,'image/jpeg',.8));dt.items.add(new File([b],`p${i}.jpg`,{type:'image/jpeg'}))}const e=document.querySelector('#fadd');e.files=dt.files;e.dispatchEvent(new Event('change'))},n);
const flow=async ios=>{const T=ios?'iPhone ':'Android ';const c=new Cloud(),p=await phone(br,c,{ios});p.setDefaultTimeout(6000);const id=await newObj(p,O);await p.ev(`openItem('${id}');screen('edit')`);await mkPhotos(p,4);
 await p.waitForFunction(()=>window.__ev("(hist[0].st.files||[]).length")===4,null,{timeout:15000});await wait(p,800);ok(T+'4 photos uploaded',true);
 await p.ev(`screen('view')`);await wait(p);ok(T+'gallery 4',await p.locator('#vgal img').count()===4);
 await wait(p,700);await p.evaluate(()=>Telegram.WebApp.MainButton.f());await wait(p,900);
 if(!ios){const s=await p.evaluate(()=>__shares.at(-1));ok(T+'share 4 files+text',s&&s.n===4&&/85 000/.test(s.text)&&!leak(s.text),s)}
 else{let l=await p.evaluate(()=>__links.at(-1));if(!l){await wait(p,1500);await p.evaluate(()=>Telegram.WebApp.MainButton.f());await wait(p,700);l=await p.evaluate(()=>__links.at(-1))}
  ok(T+'opens Safari link',/#ad=/.test(l||''),await p.textContent('#st'));ok(T+'link has no owner data',!leak(l));ok(T+'link length ok '+l.length,l.length<20000);
  const s=await phone(br,c,{ios,tg:false});await s.goto('about:blank');await s.open(l.slice(l.indexOf('#')));await wait(s,1500);ok(T+'Safari button',/Отправить 4 фото/.test(await s.textContent('#shsGo')),await s.textContent('#shsGo'));await s.click('#shsGo');const x=await s.evaluate(()=>__shares.at(-1));ok(T+'Safari shares 4+text',x.n===4&&/85 000/.test(x.text),x);ok(T+'Safari no errors',!s.errs.length,s.errs)}
 tgLog.length=0;await p.click('#vMore');await wait(p,200);await p.click('#soPost');await wait(p,900);const g=tgLog.find(x=>x[0]==='sendMediaGroup');ok(T+'bot album 4',g&&JSON.parse(g[1].media).length===4&&!leak(g[1].media),tgLog.map(x=>x[0]));
 await p.click('#vStat');await wait(p,1500);ok(T+'status picture',/Готово/.test(await p.textContent('#igN')),await p.textContent('#igN'));await p.locator('#igPrev img').first().screenshot({path:`/tmp/qa/${T.trim()}-status.png`});await p.click('#igGo');await wait(p,1200);const nn=ios?await p.evaluate(()=>__links.at(-1)):await p.evaluate(()=>__shares.at(-1).n);ok(T+'status sent',ios?/%22app%22%3A%22st%22/.test(nn):nn===1,nn);
 await p.click('#igX');await p.click('#vIg');await wait(p,2500);ok(T+'IG set',/Готово \d/.test(await p.textContent('#igN')),await p.textContent('#igN'));await p.click('#igX');
 // viewings, deal, report, drop
 await p.click('#vDrop');await p.fill('#vdropIn','80 тысяч');await p.click('#vdropOk');await wait(p,500);ok(T+'drop',await p.ev('hist[0].st.price')==='80000',await p.ev('hist[0].st.price'));ok(T+'text says dropped',/ЦЕНА СНИЖЕНА/.test(await p.ev('msgText(false)')));
 await p.click('#shAdd');await p.selectOption('#shF','plan');await p.fill('#shT','15:30');await p.fill('#shW','СЕКРЕТИМЯ покупателя');await p.click('#shSave');await wait(p);ok(T+'plan saved',await p.ev('hist[0].shows.length')===1);
 await p.locator('#shq button').first().click();await wait(p);ok(T+'plan resolved',await p.ev('hist[0].shows.length===1&&hist[0].shows[0].fb')==='like');
 await p.selectOption('#vstatus','deposit');await wait(p,500);await p.fill('#dlA','2000');await p.fill('#dlB','2027-01-15');await p.click('#dlOk');await wait(p);ok(T+'deposit',await p.ev('hist[0].deal.dep')===2000);await p.click('#vdealE');await p.fill('#dlB','');await p.click('#dlOk');await wait(p);ok(T+'deal date can be cleared',await p.ev('hist[0].deal.dealOn')===undefined&&await p.ev('hist[0].deal.dep')===2000);
 await p.selectOption('#vstatus','sold');await wait(p,500);await p.fill('#dlA','79000');await p.fill('#dlB','3%');await p.click('#dlOk');await wait(p);ok(T+'commission',await p.ev('hist[0].deal.comm')===2370,await p.ev('hist[0].deal'));
 await p.selectOption('#vstatus','sale');await wait(p,3600);await p.click('#vReport');await wait(p,300);const w=await p.evaluate(()=>__links.at(-1));ok(T+'report to owner',/wa\.me\/996555987654/.test(w)&&!/покупателя|СЕКРЕТНОТА/.test(decodeURIComponent(w)),w);
 // delete photo
 await p.click('#vEdit');await wait(p,200);const del=p.locator('#fgrid .ph').first().locator('button[aria-label="Удалить фото"]');await del.click();await p.locator('#fgrid .ph').first().locator('button').last().click();await wait(p,600);ok(T+'photo removed',await p.ev('hist[0].st.files.length')===3);
 const v=await W.default.fetch(new Request('https://x/api/ping'),env);ok(T+'ping',v.ok);
 // Telegram buttons
 ok(T+'main button',await p.evaluate(()=>Telegram.WebApp.MainButton.text));
 // backup & restore
 tgLog.length=0;await p.ev('screen("home")');await p.evaluate(()=>document.querySelector('#bkNow').click());await wait(p,500);const bk=tgLog.find(x=>x[0]==='sendDocument');const js=JSON.parse(await bk[1].document.text());ok(T+'backup has object',js.items.length===1);
 const q=await phone(br,new Cloud(),{ios});await q.evaluate(t=>{const dt=new DataTransfer();dt.items.add(new File([t],'b.json',{type:'application/json'}));const e=document.querySelector('#himp');e.files=dt.files;e.dispatchEvent(new Event('change'))},JSON.stringify(js));await wait(q,600);const same=await q.ev('JSON.stringify([hist[0].st,Object.entries(hist[0].deal).sort(),hist[0].shows,hist[0].ph,hist[0].num])');ok(T+'restore equal',same===JSON.stringify([js.items[0].st,Object.entries(js.items[0].deal).sort(),js.items[0].shows,js.items[0].ph,js.items[0].num]),same);
 await p.evaluate(()=>document.querySelector('#remTest').click());await wait(p,500);ok(T+'reminder',tgLog.some(x=>x[0]==='sendMessage'&&/Доброе утро/.test(x[1].text)));ok(T+'reminder no owner data',!leak(JSON.stringify(tgLog.filter(x=>x[0]==='sendMessage'))));
 // upload failure
 tgFail.push('net','net','net');await p.ev(`openItem('${id}');screen('edit')`);await mkPhotos(p,1);await wait(p,7000);ok(T+'upload error message',/не принял|Нет связи/.test(await p.textContent('#st')),await p.textContent('#st'));
 ok(T+'no js errors',!p.errs.length,p.errs)};
await Promise.all([flow(false),flow(true)].map(x=>x.catch(e=>ok('crash',false,String(e).slice(0,500)))));await br.close();done();
