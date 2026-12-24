import fs from 'fs';import crypto from 'crypto';import {createRequire} from 'module';
const require=createRequire('/tmp/qa/');export const {chromium,devices}=require('playwright');
const R=(process.env.SRC||'/tmp/qa/src/').replace(/\/?$/,'/');
import {execFileSync} from 'child_process';
const fget=u=>{const f='/tmp/fc/'+crypto.createHash('md5').update(u).digest('hex');if(!fs.existsSync(f)){const t=f+process.pid;execFileSync('curl',['-sf',u,'-o',t]);fs.renameSync(t,f)}return fs.readFileSync(f)};
export const TOKEN='111:TEST',OWNER=777;
let w=fs.readFileSync(R+'worker/index.js','utf8').replace("import { DurableObject } from 'cloudflare:workers';","class DurableObject{constructor(c){this.ctx=c}}");
const wf='/tmp/qa/w'+process.pid+'.mjs';fs.writeFileSync(wf,w);process.on('exit',()=>{try{fs.unlinkSync(wf)}catch(e){}});
export const W=await import(wf);
export const tgLog=[];export const tgFail=[];let n=0;const files=new Map();
const PNG=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==','base64');
globalThis.fetch=async(u,o={})=>{u=String(u);const J=(x,s=200)=>new Response(JSON.stringify(x),{status:s});
 if(globalThis.__google&&/google/.test(new URL(u).host))return globalThis.__google(u,o,J);
 if(globalThis.__meta&&/^graph\./.test(new URL(u).host))return globalThis.__meta(u,o,J);
 if(u.includes('/file/bot')){return new Response(files.get(u.split('/').pop().split('.')[0])||PNG)}
 const m=u.match(/bot[^/]+\/(\w+)/)[1];const b=o.body?Object.fromEntries(o.body.entries()):{};tgLog.push([m,b]);
 if(tgFail.length){const f=tgFail.shift();if(f==='net')throw new Error('x '+u);if(f)return J(f,f.error_code)}
 if(m==='getMe')return J({ok:true,result:{username:'testbot'}});
 if(m==='getFile'){const id=new URL(u).searchParams.get('file_id');return J({ok:true,result:{file_path:'photos/'+id+'.jpg'}})}
 const id='FILEID'+String(++n).padStart(8,'0');
 if(m==='sendPhoto'){if(typeof b.photo!=='string')files.set(id,Buffer.from(await b.photo.arrayBuffer()));return J({ok:true,result:{message_id:n,photo:[{file_id:id,width:320},{file_id:id,width:1280}]}})}
 if(m==='sendDocument'){if(typeof b.document!=='string')files.set(id,Buffer.from(await b.document.arrayBuffer()));return J({ok:true,result:{message_id:n,document:{file_id:id}}})}
 return J({ok:true,result:{message_id:n,id:'prep'}})};
let kvs={};const st=new W.Store({storage:{put:async(k,v)=>{kvs[k]=v},get:async k=>kvs[k]}});
export const env={BOT_TOKEN:TOKEN,OWNER_ID:String(OWNER),STORE:{idFromName:()=>1,get:()=>st}};
export function initData(uid=OWNER,ad=Math.floor(Date.now()/1000),tok=TOKEN){const p={auth_date:String(ad),query_id:'q',user:JSON.stringify({id:uid,language_code:'ru'})};
 const s=crypto.createHmac('sha256','WebAppData').update(tok).digest();const h=crypto.createHmac('sha256',s).update(Object.keys(p).sort().map(k=>k+'='+p[k]).join('\n')).digest('hex');return new URLSearchParams({...p,hash:h}).toString()}
export class Cloud{constructor(){this.m=new Map();this.hang=false;this.fail=null;this.sets=0}
 async call(m,a){if(this.hang)await new Promise(()=>{});if(this.fail)throw this.fail;await new Promise(r=>setTimeout(r,4));
  if(m==='getKeys')return [...this.m.keys()];if(m==='getItem')return this.m.get(a[0])||'';if(m==='getItems')return Object.fromEntries(a[0].map(k=>[k,this.m.get(k)||'']));
  if(m==='setItem'){if(!/^[\w-]{1,128}$/.test(a[0]))throw 'KEY_INVALID';if(a[1].length>4096)throw 'VALUE_INVALID';if(!this.m.has(a[0])&&this.m.size>=1024)throw 'KEYS_TOO_MANY';this.m.set(a[0],a[1]);this.sets++;return true}
  if(m==='removeItem'){this.m.delete(a[0]);return true}if(m==='removeItems'){a[0].forEach(k=>this.m.delete(k));return true}}}
export async function phone(br,cloud,{ios=false,scheme='light',lang='ru',tg=true}={}){
 const ctx=await br.newContext({...(ios?devices['iPhone 13']:devices['Pixel 7']),colorScheme:scheme,defaultBrowserType:undefined});
 const errs=[];
 await ctx.exposeFunction('__cs',async(m,a)=>{try{return {v:await cloud.call(m,a)}}catch(e){return {e:String(e)}}});
 await ctx.addInitScript(({ios,scheme,lang,tg,init})=>{window.__links=[];window.__shares=[];
  if(!ios){navigator.canShare=()=>true;navigator.share=async d=>{window.__shares.push({n:(d.files||[]).length,title:d.title,names:(d.files||[]).map(f=>f.name),text:d.text,sizes:(d.files||[]).map(f=>f.size)})}}
  else{navigator.canShare=undefined;navigator.share=async d=>{window.__shares.push({n:(d.files||[]).length,title:d.title,names:(d.files||[]).map(f=>f.name),text:d.text})}; if(!tg)navigator.canShare=()=>true}
  if(!tg)return;const CS={};for(const m of ['getKeys','getItem','getItems','setItem','removeItem','removeItems'])CS[m]=(...a)=>{const cb=typeof a[a.length-1]==='function'?a.pop():()=>{};window.__cs(m,a).then(r=>r.e?cb(r.e):cb(null,r.v))};
  const ev={};const btn=()=>({onClick(f){this.f=f},setText(t){this.text=t},setParams(){},show(){this.v=true},hide(){this.v=false}});
  window.__evt=n=>(ev[n]||[]).forEach(f=>f());
  window.Telegram={WebApp:{platform:ios?'ios':'android',version:'8.0',colorScheme:scheme,initData:init,initDataUnsafe:{user:{id:777,language_code:lang}},isVersionAtLeast:()=>true,CloudStorage:CS,ready(){},expand(){},setHeaderColor(){},setBackgroundColor(){},onEvent(n,f){(ev[n]=ev[n]||[]).push(f)},MainButton:btn(),BackButton:btn(),openLink(u){window.__links.push(u)},openTelegramLink(u){window.__links.push(u)},shareToStory(u,o){window.__links.push('story '+u+' '+JSON.stringify(o))},HapticFeedback:{impactOccurred(){},notificationOccurred(){}}}};
 },{ios,scheme,lang,tg,init:initData()});
 await ctx.route('**/*',async r=>{const u=new URL(r.request().url());
  if(u.host==='uaidar.github.io'){const vf=u.pathname.match(/\/video\/([\w.]+)$/);if(vf)return r.fulfill({body:fs.readFileSync(R+'video/'+vf[1]),contentType:vf[1].endsWith('js')?'text/javascript':'audio/mp4'});const f=u.pathname.endsWith('i18n.js')?'i18n.js':'index.html';let b=fs.readFileSync(R+f,'utf8');
   if(f==='index.html'){const i=b.indexOf('<script src="i18n.js');const j=b.lastIndexOf('}',i);b=b.slice(0,j)+'window.__ev=s=>eval(s);\n'+b.slice(j)}
   return r.fulfill({body:b,contentType:f.endsWith('js')?'text/javascript':'text/html; charset=utf-8'})}
  if(u.host.endsWith('workers.dev')){if(phone.apiDown)return r.abort();const q=r.request();const h=await q.allHeaders();const rs=await W.default.fetch(new Request(q.url(),{method:q.method(),headers:Object.fromEntries(Object.entries(h).filter(([k])=>!k.startsWith(':')&&k!=='content-length')),body:q.postDataBuffer()||undefined}),env);
   return r.fulfill({status:rs.status,headers:Object.fromEntries(rs.headers),body:Buffer.from(await rs.arrayBuffer())})}
  if(/fonts\.(googleapis|gstatic)\.com/.test(u.host)){try{return r.fulfill({body:fget(r.request().url()),contentType:u.host.includes('googleapis')?'text/css':'font/ttf',headers:{'access-control-allow-origin':'*'}})}catch(e){return r.abort()}}
  return r.abort()});
 const p=await ctx.newPage();p.on('pageerror',e=>errs.push(String(e)));p.on('console',m=>{if(m.type()==='error'&&!/ERR_FAILED|Failed to load/.test(m.text()))errs.push(m.text())});
 p.errs=errs;p.ev=s=>p.evaluate(s=>window.__ev(s),s);p.open=async(hash='')=>{await p.goto('https://uaidar.github.io/listing-generator/'+hash);await p.waitForTimeout(500)};
 await p.open();return p}
export const newObj=async(p,o)=>{await p.ev(`(async()=>{newAd(true);screen('edit');st={...st,...${JSON.stringify(o)}};fill();dirty=true;unsaved=true;save();show();gen(true);await $('#save').onclick()})()`);await p.waitForTimeout(250);return p.ev('cur')};
let bad=0;export const ok=(n,c,x='')=>{if(!c)bad++;console.log((c?'  ok ':'FAIL ')+n+(c?'':' → '+JSON.stringify(x)))};export const done=()=>console.log(bad?`\n${bad} FAILED`:'\nall ok');
