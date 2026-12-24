// поиск несколькими словами
import {chromium,phone,Cloud,newObj,ok,done} from './h.mjs';
const br=await chromium.launch();const p=await phone(br,new Cloud());const O={type:'flat',rooms:'2',area:'65',floor:'5',floors:'9',district:'Джал',price:'85000',currency:'usd'};
await newObj(p,O);await newObj(p,{...O,rooms:'3',price:'120000',complex:'Ала-Тоо',ownerName:'Бакыт',ownerPhone1:'+996 555 11 22 33'});await newObj(p,{...O,studio:true,district:'Асанбай',price:'6500000',currency:'som'});await newObj(p,{type:'house',rooms:'5',area:'150',land:'6',district:'Кок-Жар',price:'180000',currency:'usd'});
const s=async q=>p.ev(`(()=>{screen('list');$('#hq').value=${JSON.stringify(q)};renderHist();return $$('#hl li .num').map(x=>x.textContent.replace(/\\D/g,'')).sort().join()})()`);
for(const [q,w] of [['джал 85к','1'],['85к джал','1'],['2к джал','1'],['3к джал','2'],['студия асанбай','3'],['2к студия','3'],['студия 6,5млн','3'],['джал квартира','1,2'],['дом кок-жар','4'],['дом кокжар','4'],['кок жар дом','4'],['ала-тоо джал','2'],['бакыт джал','2'],['+996 555 11 22 33','2'],['0555 112233','2'],['джал','1,2'],['4к джал',''],['джал  ','1,2'],['ёж абв',''],['85 000','1'],['джал,','1,2']]){const r=await s(q);ok('search «'+q+'»',r===w,r)}
ok('errs',!p.errs.length,p.errs);await br.close();done();
