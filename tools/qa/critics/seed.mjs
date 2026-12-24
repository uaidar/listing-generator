import {chromium,phone,Cloud,tgLog,W,env} from '/tmp/qa/h.mjs';export {tgLog,W,env};
const D=86400000,N=Date.now();
const F=(rooms,area,fl,fls,district,price,x={})=>({type:'flat',rooms:String(rooms),area:String(area),floor:String(fl),floors:String(fls),district,price:String(price),currency:'usd',contact:'Риелтор 0555 000 000',...x});
const S=[
[F(2,65,5,9,'Джал',85000,{ownerName:'Бакыт',ownerPhone1:'0555 123 456',ownerWa1:true,landmark:'Ахунбаева',complex:'Ала-Тоо'}),20,{house:10,lalafo:9,insta:3}],
[F(1,38,3,5,'10 мкр',42000,{ownerName:'Гульнара',ownerPhone1:'+996 700 11 22 33'}),30,{house:8}],
[F(3,82,9,12,'Джал',118000,{ownerName:'Азамат',ownerPhone1:'0777 445 566',ownerWa1:true,tags:'срочно, эксклюзив',developer:'Авангард Стиль'}),12,{house:1,lalafo:1,insta:1}],
[F(3,82,4,12,'Джал',121000,{}),12,{house:2}],
[F(2,54,2,4,'Асанбай',6200000,{currency:'som',ownerPhone1:'0312 65 43 21',ownerName:'Ирина Петровна'}),9,{}],
[{type:'house',rooms:'5',area:'180',land:'6',floors:'2',district:'Кок-Жар',price:'210000',currency:'usd',ownerName:'Нурлан',ownerPhone1:'0500 909 090'},40,{house:15}],
[{type:'plot',land:'4.5',district:'Арча-Бешик',price:'38000',currency:'usd',landuse:'ИЖС'},25,{}],
[{type:'commercial',area:'120',floor:'1',floors:'9',district:'Центр',price:'240000',currency:'usd'},50,{lalafo:30}],
[F(1,30,7,9,'Магистраль',39500,{studio:true}),5,{insta:2}],
[F(4,140,10,14,'Золотой квадрат',320000,{complex:'Монарх',ownerPhone1:'0555777888'}),70,{house:20,lalafo:20}],
];
const ds=['Джал','Асанбай','Восток-5','Тунгуч','Аламедин-1','11 мкр','12 мкр'];
for(let i=0;i<17;i++)S.push([F(1+i%4,40+i*3,1+i%9,9,ds[i%7],50000+i*3500,{ownerPhone1:'0550 '+(100200+i*37),ownerName:['Анна','Эрмек','Жылдыз'][i%3]}),3+i*2,i%3?{house:i%9}:{}]);
export const seed=S.map(([st,c,pub],i)=>({id:'s'+i,num:i+1,created:N-c*D,updated:N-(i%9+1)*D-i*60000,st,k:0,res:{},ed:[],code:st.district.replace(/[\d\s-]/g,'').toUpperCase()+(i+1),pub:Object.fromEntries(Object.entries(pub).map(([k,v])=>[k,N-v*D-1000])),ph:[{t:N-c*D,p:+st.price,c:st.currency}]}));
export async function go(br,{ios=false,mod=x=>x,lang='ru',cloud=new Cloud()}={}){const p=await phone(br,cloud,{ios,lang});p.setDefaultTimeout(5000);
 const h=mod(JSON.parse(JSON.stringify(seed)));await p.ev(`(()=>{hist=${JSON.stringify(h)};localSave();renderHist();screen('home')})()`);await p.waitForTimeout(1500);
 p.taps=0;p.T=async(s,w=500)=>{p.taps++;await (typeof s==='string'?p.locator(s).first():s).tap();await p.waitForTimeout(w)};
 p.bb=async()=>{p.taps++;await p.evaluate(()=>{const b=Telegram.WebApp.BackButton;if(b.v)b.f()});await p.waitForTimeout(400)};
 p.mb=async()=>{p.taps++;await p.evaluate(()=>{const b=Telegram.WebApp.MainButton;if(b.v)b.f()});await p.waitForTimeout(900)};
 p.S=n=>p.screenshot({path:`/tmp/a/a02/s/${n}.png`});p.SF=n=>p.screenshot({path:`/tmp/a/a02/s/${n}.png`,fullPage:true});
 p.toast=()=>p.evaluate(()=>document.querySelector('#toast').hidden?'':document.querySelector('#toast').textContent);
 p.txt=s=>p.locator(s).first().innerText();p.scr=()=>p.evaluate(()=>document.body.dataset.screen);return p}
export {chromium,Cloud,D,N,phone};
