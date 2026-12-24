// весь путь: сборка ролика, вход в канал, загрузка кусками с обрывом связи; аргумент: android|ios и монтаж
import fs from 'fs';import {chromium,env,W,ok,done} from './h.mjs';import {make} from './ytc.mjs';
const ios=process.argv[2]==='ios',K=process.argv[3]||'dynamic',OUT=process.argv[4];
let got=Buffer.alloc(0),meta=null,size=0,fails=1,log=[];
globalThis.__google=async(u,o,J)=>{const x=new URL(u);log.push(o.method+' '+x.host+x.pathname);
 if(x.pathname==='/token'){const g=o.body.get('grant_type');return J({access_token:'AT'+log.length,expires_in:3600,...(g==='authorization_code'?{refresh_token:'RT',scope:'https://www.googleapis.com/auth/youtube.upload https://www.googleapis.com/auth/youtube.readonly'}:{})})}
 if(x.pathname==='/youtube/v3/channels')return J({items:[{snippet:{title:'Квартиры <Бишкек>'}}]});
 if(x.pathname==='/upload/youtube/v3/videos'&&o.method==='POST'){meta=JSON.parse(o.body);size=+o.headers['X-Upload-Content-Length'];return new Response('{}',{status:200,headers:{Location:'https://www.googleapis.com/upload/youtube/v3/videos?upload_id=1'}})}
 if(o.method==='PUT'){const b=Buffer.from(o.body||[]),cr=o.headers['Content-Range'];if(b.length){const from=+cr.match(/bytes (\d+)/)[1];if(from!==got.length)return J({error:'gap'},400);got=Buffer.concat([got,b]);if(fails-->0)return J({},503)}
  if(got.length===size)return J({id:'abcDEF12345'},201);return new Response(null,{status:308,headers:got.length?{Range:'bytes=0-'+(got.length-1)}:{}})}
 return J({})};
const br=await chromium.launch(),{p,id}=await make(br,{ios});const t=s=>p.locator(s).innerText();
await p.click('#vYt');await p.waitForTimeout(400);ok('google hidden',!await p.locator('#ytCon').isVisible());
env.YT_CLIENT_ID='cid';env.YT_CLIENT_SECRET='sec';await p.click('#ytX');await p.click('#vYt');await p.waitForTimeout(400);
const t0=Date.now();await p.click(`#ytM [data-v=${K}]`);
await p.waitForFunction(()=>!document.querySelector('#ytOut').hidden||/Не получилось|не умеет|не загрузились/.test(document.querySelector('#ytN').textContent),null,{timeout:200000});console.log('render s',(Date.now()-t0)/1000,await t('#ytN'));
ok('connect shown',await p.locator('#ytCon').isVisible()&&!await p.locator('#ytGo').isVisible());
if(OUT)fs.writeFileSync(OUT,Buffer.from(await p.ev(`YT.blob.arrayBuffer().then(b=>{const a=new Uint8Array(b);let s='';for(let i=0;i<a.length;i+=32768)s+=String.fromCharCode(...a.subarray(i,i+32768));return btoa(s)})`),'base64'));
await p.click('#ytCon');await p.waitForTimeout(400);const l=new URL((await p.evaluate(()=>window.__links)).pop());ok('google url',l.host==='accounts.google.com'&&l.searchParams.get('access_type')==='offline',l.href);
const cb=q=>W.default.fetch(new Request(l.searchParams.get('redirect_uri')+'?'+new URLSearchParams(q)),env);
ok('bad state',(await cb({code:'c',state:'x'})).status===403);const c=await cb({code:'c',state:l.searchParams.get('state')}),h=await c.text();ok('callback',c.status===200&&h.includes('&#60;Бишкек&#62;'),h.slice(-300));ok('state once',(await cb({code:'c',state:l.searchParams.get('state')})).status===403);
await p.evaluate(()=>document.dispatchEvent(new Event('visibilitychange')));await p.waitForTimeout(500);ok('connected',await p.locator('#ytGo').isEnabled(),await t('#ytC'));
await p.locator('#ytVid').scrollIntoViewIfNeeded();await p.screenshot({path:`/tmp/yt/ui-${process.argv[2]}-2.png`,fullPage:false});await p.locator('#ytGo').scrollIntoViewIfNeeded();await p.screenshot({path:`/tmp/yt/ui-${process.argv[2]}-3.png`});
await p.click('#ytGo');await p.waitForFunction(()=>!document.querySelector('#ytL').hidden,null,{timeout:60000}).catch(()=>{});
ok('published',/на канале/.test(await t('#ytN')),await t('#ytN'));const sz=await p.ev('YT.blob.size');ok('bytes intact',got.length===sz&&size===sz&&got.slice(4,8).toString()==='ftyp',[got.length,sz]);ok('public',meta.status.privacyStatus==='public'&&!/[<>]/.test(meta.snippet.title));console.log(meta.snippet);
ok('saved on item',await p.ev(`hist.find(x=>x.id==='${id}').yt.id`)==='abcDEF12345');await p.click('#ytX');ok('closed',!await p.locator('#ytv').isVisible());await p.ev(`screen('edit')`);await p.ev(`$('#save').onclick()`);await p.waitForTimeout(400);ok('kept after save',await p.ev(`hist.find(x=>x.id==='${id}').yt.id`)==='abcDEF12345');
await p.ev(`openItem('${id}')`);await p.click('#vYt');await p.waitForTimeout(300);ok('remembers',await p.locator('#ytL').isVisible());await p.click(`#ytM [data-v=${K}]`);await p.waitForTimeout(700);await p.evaluate(()=>window.__evt);await p.click('#ytX');await p.waitForTimeout(800);ok('stop on close',await p.ev('!YT.blob&&!YT.busy'));
ok('errors',!p.errs.length,p.errs);await br.close();done();
