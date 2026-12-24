// случайные настоящие нажатия; после каждого экран обязан совпадать с данными. аргумент: первое зерно
import {chromium,phone,Cloud,newObj,ok,done} from './h.mjs';
const br=await chromium.launch(),from=+process.argv[2]||1,N=+process.argv[3]||110;
const run=async seed=>{let s=seed*7919+3;const R=n=>(s=(s*1103515245+12345)&0x7fffffff,(s>>8)%n);const c=new Cloud(),p=await phone(br,c,{ios:seed%2===0});p.setDefaultTimeout(1500);const log=[];
 await newObj(p,{type:'flat',rooms:'2',area:'65',district:'Джал',complex:'Ала-Тоо',price:'85000',currency:'usd'});await newObj(p,{type:'house',rooms:'5',area:'200',land:'6',developer:'Имарат',price:'250000',currency:'usd'});
 const V={complex:['','ЖК «Ала-Тоо»','Бишкек Парк'],developer:['','Авангард','ОсОО "Имарат"'],price:['','90000','1,2 млн сом','80к'],area:['','70','55,5'],rooms:['1','3',''],land:['8',''],district:['Асанбай','Центр',''],note:['x','']};
 const SEL='#type button,#goBase,#goNew,#toHome,#newobj,#vBack,#vEdit,#vTexts,#vDrop,#vdropOk,#vdropX,#vCalc,#vAnal,#vMoreAct,#vCopy,#vDel,#vIg,#vYt,#vStat,#igX,#ytX,#igSty button,#igFmt button,#igBn button,#ytB button,#toList,.etabs button,#out .tabs button,#lang button,#again,#rebuild,#clear,#save,#save2,#goTexts,#hl li,.today li button,.stat,#flt button,#feat label,#quickgo,#anuse,#shAdd,#shSave,#shX,#vstatus,#vpub button,#markPubB,#vBackEd,#vdealE,#dlOk,#dlX';
 for(let i=0;i<N;i++){const el=await p.evaluateHandle(([SEL,r])=>{const a=[...document.querySelectorAll(SEL)].filter(e=>{const b=e.getBoundingClientRect();if(!b.width||e.disabled||!e.offsetParent)return false;e.scrollIntoView({block:'center'});const q=e.getBoundingClientRect(),t=document.elementFromPoint(q.x+q.width/2,q.y+q.height/2);return t&&(e.contains(t)||t.contains(e))});return a[r%Math.max(1,a.length)]||null},[SEL,R(997)]);
  const e=el.asElement();const form=await p.locator('[name=price]').isVisible();
  if(form&&R(3)===0){const ks=Object.keys(V),k=ks[R(ks.length)],v=V[k][R(V[k].length)];if(await p.locator(`[name=${k}]`).isVisible()){await p.fill(`[name=${k}]`,v);log.push(k+'='+v)}}
  else if(e){const n=await e.evaluate(x=>(x.id||x.parentElement.id||x.className)+':'+x.textContent.slice(0,18));log.push(n);try{if(n.startsWith('vstatus'))await e.selectOption(['sale','deposit','sold','off'][R(4)]);else await e.tap({timeout:1200})}catch(x){}}
  else{await p.evaluate(()=>{const b=Telegram.WebApp.BackButton;if(b.v)b.f()});log.push('back')}
  await p.waitForTimeout(45);
  const bad=await p.ev(`(()=>{const o=[],sc=document.body.dataset.screen;const on=$$('#type button').filter(b=>b.getAttribute('aria-pressed')==='true').map(b=>b.dataset.v).join();if(on!==st.type)o.push('type '+on+' vs '+st.type);
   for(const el of f.elements){if(!el.name)continue;const a=el.type==='checkbox'?el.checked:el.value,b=el.type==='checkbox'?!!st[el.name]:(st[el.name]??'');if(String(a)!==String(b)&&!(['mkind','currency'].includes(el.name)&&!b))o.push('field '+el.name+' '+a+' vs '+b)}
   for(const el of $$('[data-for]'))if(el.hidden===el.dataset.for.split(' ').includes(st.type))o.push('visibility '+(el.textContent||'').slice(0,20));
   const b=build();for(const x in b)if(!ed.has(x)&&res[x]&&res[x].text!==b[x].text)o.push('stale text '+x);
   if(sc==='view'){const it=hist.find(x=>x.id===cur);if(!it)o.push('card without object');else{const w=G.money(G.facts(it.st))||'Цена не указана';if(!$('#vprice').textContent.startsWith(w))o.push('card price '+$('#vprice').textContent+' vs '+w);if(!unsaved){for(const k of new Set([...Object.keys(it.st),...Object.keys(st)]))if(!['example','files'].includes(k)&&String(it.st[k]||'')!==String(st[k]||''))o.push('form differs from saved: '+k)}}}
   if(new Set(hist.map(x=>x.num)).size!==hist.length)o.push('dup num');if(!['home','list','view','edit'].includes(sc))o.push('screen '+sc);return o})()`);
  if(bad.length||p.errs.length){ok('seed '+seed,false,{bad,errs:p.errs,log:log.slice(-10)});await p.context().close();return}}
 ok('seed '+seed,true);await p.context().close()};
await Promise.all([0,1].map(async g=>{for(let k=0;k<3;k++)await run(from+k*2+g)}));await br.close();done();process.exit();
