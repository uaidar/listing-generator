import fs from 'fs';import {execSync} from 'child_process';
import {chromium,phone,Cloud,newObj,ok,done} from './h.mjs';
const br=await chromium.launch();const SHOT=process.argv[2]||'/tmp/qa/ig';fs.mkdirSync(SHOT,{recursive:true});
const get=u=>execSync(`curl -sf '${u}'`,{maxBuffer:1e8});
const fonts=async p=>p.context().route(/fonts\.(googleapis|gstatic)\.com/,r=>{const u=r.request().url();try{r.fulfill({body:get(u),contentType:u.includes('css2')?'text/css':'font/ttf',headers:{'access-control-allow-origin':'*'}})}catch(e){r.abort()}});
// рисованные «фото»: дом с деревьями, у каждого свой цвет неба
const mk=(p,n)=>p.evaluate(async n=>{const out=[];for(let k=0;k<n;k++){const c=document.createElement('canvas');c.width=1200;c.height=1500;const x=c.getContext('2d');const g=x.createLinearGradient(0,0,0,1000);g.addColorStop(0,['#5d8fd6','#d68f5d','#7a5dd6'][k%3]);g.addColorStop(1,'#eef3f8');x.fillStyle=g;x.fillRect(0,0,1200,1500);x.fillStyle='#8a8f5a';x.fillRect(0,1150,1200,350);x.fillStyle='#c9b48c';x.fillRect(60,380,980,790);for(let i=0;i<6;i++)for(let j=0;j<5;j++){x.fillStyle='#3e5468';x.fillRect(110+i*155,430+j*145,95,95)}x.fillStyle='#3a2c20';x.fillRect(250,0,46,1300);x.fillRect(880,0,60,1350);
 const b=await new Promise(r=>c.toBlob(r,'image/jpeg',.85));out.push([...new Uint8Array(await b.arrayBuffer())])}return out},n);
const O={type:'flat',rooms:'5',area:'195',floor:'4',floors:'9',district:'Центр',landmark:'Парк Ата Тюрк',price:'550000',currency:'usd',contact:''};
const wait=p=>p.waitForFunction(()=>!document.querySelector('#igGo').disabled,null,{timeout:20000});
const save=async(p,i,n)=>{const b=await p.evaluate(async i=>{const im=document.querySelectorAll('#igPrev img')[i];const r=await fetch(im.src).catch(()=>null);const c=document.createElement('canvas');await im.decode();c.width=im.naturalWidth;c.height=im.naturalHeight;c.getContext('2d').drawImage(im,0,0);return [c.toDataURL('image/jpeg',.9).split(',')[1],c.width,c.height,c.getContext('2d').getImageData(40,20,1,1).data.join()]},i);fs.writeFileSync(`${SHOT}/${n}.jpg`,Buffer.from(b[0],'base64'));return b.slice(1)};
for(const ios of [false,true]){const t=ios?'ios':'android';const p=await phone(br,new Cloud(),{ios});await fonts(p);await p.open();
 const id=await newObj(p,O);const im=await mk(p,3);
 await p.ev(`openItem('${id}');screen('edit');etab('data')`);
 await p.setInputFiles('#fadd',im.map((a,i)=>({name:`p${i}.jpg`,mimeType:'image/jpeg',buffer:Buffer.from(a)})));
 await p.waitForFunction(()=>document.querySelectorAll('#fgrid .ph').length===3,null,{timeout:15000});await p.waitForTimeout(800);
 await p.ev(`openItem('${id}')`);await p.click('#vIg');await wait(p);
 ok(t+' strip',await p.locator('#igPick button').count()===3);
 ok(t+' first chosen',await p.locator('#igPick button').first().getAttribute('aria-pressed')==='true');
 const c1=await save(p,0,t+'-1');ok(t+' size',c1[0]===1080&&c1[1]===1350,c1);
 ok(t+' montserrat',await p.evaluate(()=>[...document.fonts].some(f=>/Montserrat/.test(f.family)&&f.status==='loaded')));
 await p.click('#igPick button:nth-child(2)');await wait(p);const c2=await save(p,0,t+'-2');ok(t+' cover changed',c1[2]!==c2[2],[c1,c2]);
 ok(t+' no lost photo',await p.locator('#igPrev img').count()===5);
 ok(t+' files untouched',await p.ev(`hist.find(x=>x.id==='${id}').st.files.length`)===3);
 ok(t+' caption',/550 000/.test(await p.locator('#igCapT').innerText()));
 await p.waitForTimeout(300);await p.screenshot({path:`${SHOT}/${t}-screen.png`,fullPage:false});await p.locator('#igCapT').scrollIntoViewIfNeeded();await p.screenshot({path:`${SHOT}/${t}-screen2.png`});
 await p.click('#igGo');await p.waitForTimeout(1500);const sh=await p.evaluate(()=>window.__shares);
 if(!ios)ok(t+' shared',sh.length===1&&sh[0].n===5&&/550 000/.test(sh[0].text),sh);else ok(t+' bot',/чате с ботом/.test(await p.locator('#igN').innerText()),await p.locator('#igN').innerText());
 if(ios){await p.click('#igPick button:nth-child(3)');await wait(p);ok(t+' button resets',/Прислать/.test(await p.locator('#igGo').innerText()));await p.click('#igPick button:nth-child(2)');await wait(p)}
 ok(t+' six designs',await p.locator('#igSty button').count()===6);const pre=await p.locator('#igPrev img').first().getAttribute('src');
 for(const k of ['bottom','card','mag','bright','pastel']){await p.click(`#igSty [data-v=${k}]`);await wait(p);await save(p,0,t+'-'+k)}await save(p,4,t+'-contact');await save(p,1,t+'-facts');
 ok(t+' redrawn',pre!==await p.locator('#igPrev img').first().getAttribute('src')&&await p.locator('#igPrev img').count()===5);
 await p.locator('#igv').evaluate(e=>e.scrollTop=0);await p.screenshot({path:`${SHOT}/${t}-styles.png`});
 await p.click('#igBn [data-v=""]');await wait(p);await save(p,0,t+'-nobunny');
 await p.click('#igFmt [data-v=story]');await wait(p);const s=await save(p,0,t+'-story');ok(t+' story',s[1]===1920,s);ok(t+' story no caption',!await p.locator('#igCap').isVisible());
 await p.click('#igX');await p.click('#vStat');await wait(p);ok(t+' status has photo strip',await p.locator('#igPickW').isVisible()&&await p.locator('#igPrev img').count()===1);
 await p.open();await p.waitForTimeout(500);await p.ev(`openItem('${id}')`);await p.click('#vIg');await wait(p);
 ok(t+' choice remembered',await p.locator('#igPick button').nth(1).getAttribute('aria-pressed')==='true');
 ok(t+' style remembered',await p.locator('#igSty [data-v=pastel]').getAttribute('aria-pressed')==='true'&&await p.locator('#igBn [data-v=""]').getAttribute('aria-pressed')==='true');
 // быстрые нажатия подряд: остаётся последнее
 await p.evaluate(()=>{document.querySelector('#igSty [data-v=mag]').click();document.querySelector('#igSty [data-v=panel]').click();document.querySelector('#igBn [data-v="1"]').click()});await p.waitForTimeout(300);await wait(p);ok(t+' fast taps',await p.locator('#igSty [aria-pressed=true]').getAttribute('data-v')==='panel'&&await p.locator('#igSty button').count()===6&&await p.locator('#igPrev img').count()===5);
 const w=await p.evaluate(()=>document.querySelector('#igv').scrollWidth-innerWidth);ok(t+' fits width',w<=0,w);
 await p.click('#igX');
 if(!ios){const V={house:{type:'house',rooms:'7',area:'320.5',land:'6',floors:'2',floor:'',price:'145000000',currency:'som',landmark:'Южная магистраль / Токомбаева, за Азия Моллом',district:'Кок-Жар'},plot:{type:'plot',land:'4,5',price:'30000',landmark:'',district:'Арча-Бешик',rooms:'',area:'',floor:'',floors:''},com:{type:'commercial',area:'1200',floor:'1',rooms:'',price:'1200000',oldPrice:'1350000',landmark:'Ахунбаева / Токтоналиева',monthlyOn:true,mdown:'30',mrate:'14',myears:'10'},bare:{type:'flat',rooms:'',area:'',floor:'',price:'',landmark:'',district:''}};
  for(const [n,o] of Object.entries(V)){for(const f of ['post','story']){await p.ev(`(()=>{st={...st,...${JSON.stringify(o)}};igFmt='${f}';igShow()})()`);await wait(p);await save(p,0,n+'-'+f)}}
  await p.ev(`(()=>{st={...st,...${JSON.stringify(O)},files:[]};pics=[];igFmt='post';igShow()})()`);await wait(p);await save(p,0,'nophoto');ok('no strip w/o photos',!await p.locator('#igPickW').isVisible());
  await p.evaluate(()=>localStorage.setItem('lg.lang','en'));await p.open();await p.ev(`openItem('${id}')`);await p.click('#vIg');await wait(p);const tx=await p.evaluate(()=>[...document.querySelectorAll('#igv .iglab,#igSty span,#igN,#igv button')].map(e=>e.innerText+(e.getAttribute('aria-label')||'')).join('|'));ok('en',!/[а-я]/i.test(tx),tx)}
 ok(t+' errors',!p.errs.length,p.errs);await p.context().close()}
await br.close();done();
