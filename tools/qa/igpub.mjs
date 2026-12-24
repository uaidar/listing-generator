// Карусель в Instagram через Meta: имитация graph.instagram.com
import fs from 'fs';import {chromium,phone,Cloud,newObj,ok,done,env,W,tgLog,initData} from './h.mjs';
const D='/tmp/yt/ph5/',calls=[],drafts=new Map();let k=0,mode='',polls=0,pub=0;
globalThis.__meta=async(u,o,J)=>{const x=new URL(u),m=o.method||'GET',q=m==='GET'?x.searchParams:o.body,p=x.pathname.slice(1);calls.push([m,p,Object.fromEntries(q)]);
 if(mode==='dead')return J({error:{code:190,message:'expired'}},400);
 if(p==='me')return J({user_id:'17841400000000000',username:'test.home'});if(p==='refresh_access_token')return J({access_token:'IGNEW',expires_in:5184000});
 if(p.endsWith('/media')){const r=q.get('image_url')&&await W.default.fetch(new Request(q.get('image_url')),env);if(r&&(r.status!==200||r.headers.get('content-type')!=='image/jpeg'))return J({error:{code:9004,message:'bad image '+r.status+r.headers.get('content-type')}},400);
   if(mode==='perm')return J({error:{code:10,message:'no perm'}},400);const id=String(90000+ ++k);drafts.set(id,{s:'x'});return J({id})}
 if(p.endsWith('/media_publish')){pub++;drafts.get(q.get('creation_id')).s='PUBLISHED';if(mode==='lost'){mode='';return new Response('oops',{status:502})}return J({id:'555555'})}
 if(p==='555555')return J({permalink:'https://www.instagram.com/p/ABC/'});
 const d=drafts.get(p);return J({status_code:d.s==='PUBLISHED'?'PUBLISHED':polls++%2?'FINISHED':'IN_PROGRESS'})};
const br=await chromium.launch(),p=await phone(br,new Cloud(),{ios:true});
await p.addInitScript(()=>{navigator.canShare=()=>true});await p.open();
const id=await newObj(p,{type:'flat',rooms:'3',area:'82',floor:'9',floors:'12',district:'Джал',price:'118000',currency:'usd'});
await p.ev(`openItem('${id}');screen('edit');etab('data')`);await p.setInputFiles('#fadd',fs.readdirSync(D).slice(0,4).map(f=>D+f));await p.waitForFunction(()=>document.querySelectorAll('#fgrid .ph').length===4,null,{timeout:15000});await p.waitForTimeout(700);await p.ev(`openItem('${id}')`);
const wait=()=>p.waitForFunction(()=>!document.querySelector('#igGo').disabled,null,{timeout:20000}),go=()=>p.locator('#igGo').innerText(),note=()=>p.locator('#igN').innerText();
await p.click('#vIg');await wait();ok('without key as before',/Собрать ролик/.test(await go()),await go());await p.click('#igX');
env.IG_TOKEN='IGtest';await p.click('#vIg');await wait();ok('publish button',await go()==='Опубликовать в Instagram',await go());ok('account shown',/@test\.home/.test(await note()),await note());ok('no cover-only',!await p.locator('#igOne').isVisible());
await p.locator('#igGo').scrollIntoViewIfNeeded();await p.screenshot({path:'/tmp/yt/igpub.png'});
calls.length=0;const n=await p.ev('igFiles.length'),cap=await p.ev('igCaption()');await p.click('#igGo');await p.waitForFunction(()=>/опубликован|не |нет /i.test(document.querySelector('#igN').textContent),null,{timeout:40000});
ok('published',/опубликован/.test(await note()),await note());ok('open button',await go()==='Открыть пост',await go());
const kids=calls.filter(c=>c[2].is_carousel_item),car=calls.find(c=>c[2].media_type==='CAROUSEL');ok('all pictures, order',kids.length===n&&car[2].children.split(',').length===n,[n,kids.length]);ok('caption',car[2].caption===cap);ok('once',pub===1,pub);
await p.waitForTimeout(500);ok('temp files removed',tgLog.filter(x=>x[0]==='deleteMessage').length===n);
await p.click('#igGo');ok('link',(await p.evaluate(()=>window.__links)).pop()==='https://www.instagram.com/p/ABC/');
const again=async()=>{await p.click('#igX');await p.click('#vIg');await wait();await p.click('#igGo');await p.waitForFunction(()=>/опубликован|закрыл|разрешения|не /i.test(document.querySelector('#igN').textContent),null,{timeout:40000});return note()};
mode='lost';pub=0;let t=await again();ok('lost reply: not twice',/опубликован/.test(t)&&pub===1,[t,pub]);
mode='perm';t=await again();ok('no permission',/нет разрешения/.test(t),t);mode='';
await p.click('#igFmt [data-v=story]');await wait();ok('stories keep old way',!/Опубликовать/.test(await go()),await go());await p.click('#igFmt [data-v=post]');await wait();
const call=(path,h=initData())=>W.default.fetch(new Request('https://x.workers.dev'+path,{method:'POST',headers:{'X-Init-Data':h,'Content-Type':'application/json'},body:'{}'}),env);
ok('stranger refused',(await call('/api/ig/start',initData(5))).status===403);const st=await (await call('/api/ig/status')).text();ok('key not leaked',!/IGtest|IGNEW/.test(st),st);
const S=env.STORE.get();const a=await S.getKey('ig');await S.setKey('ig',{...a,at:Date.now()-8*864e5});calls.length=0;const w=[];await W.default.scheduled({},env,{waitUntil:x=>w.push(x)});await Promise.all(w);ok('key refreshed',(await S.getKey('ig')).token==='IGNEW');
env.IG_TOKEN='IGother';await call('/api/ig/status');ok('new key wins',(await S.getKey('ig')).token==='IGother');
mode='dead';await S.setKey('ig',null);const d=await (await call('/api/ig/status')).json();ok('dead key',d.configured&&!d.connected&&d.error==='ig_reconnect',d);
ok('errors',!p.errs.filter(e=>!/50[0-9]|40[0-9]/.test(e)).length,p.errs);await br.close();done();
