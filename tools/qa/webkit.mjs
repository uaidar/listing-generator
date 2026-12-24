// WebKit (движок Safari) через WebKitWebDriver: открывается ли приложение и рисуются ли картинки, собирается ли ролик.
// Запуск: MB=/usr/lib/x86_64-linux-gnu/webkit2gtk-4.1/MiniBrowser WEBKIT_DISABLE_SANDBOX_THIS_IS_DANGEROUS=1 xvfb-run -a node webkit.mjs (apt: webkit2gtk-driver xvfb gstreamer1.0-plugins-{good,bad,ugly} gstreamer1.0-libav)
import http from 'http';import fs from 'fs';import {spawn} from 'child_process';import {W,env,initData} from './h.mjs';
const R='/tmp/qa/src/',B='http://127.0.0.1:8123';let html=fs.readFileSync(R+'index.html','utf8').replaceAll('https://listing-generator.uaidar-275.workers.dev',B).replace('https://telegram.org/js/telegram-web-app.js','/sdk.js');
const i=html.indexOf('<script src="i18n.js'),j=html.lastIndexOf('}',i);html=html.slice(0,j)+'window.__ev=s=>eval(s);\n'+html.slice(j);
http.createServer(async(q,s)=>{const u=new URL(q.url,B);const ch=[];for await(const c of q)ch.push(c);
 if(u.pathname.startsWith('/api')){const r=await W.default.fetch(new Request(B+q.url,{method:q.method,headers:q.headers,body:ch.length?Buffer.concat(ch):undefined}),env);s.writeHead(r.status,Object.fromEntries(r.headers));return s.end(Buffer.from(await r.arrayBuffer()))}
 if(u.pathname==='/sdk.js'){s.writeHead(200,{'content-type':'text/javascript'});return s.end(fs.readFileSync('/tmp/qa/sdk/package/src/telegram-web-apps.js'))}
 if(u.pathname.startsWith('/ph/')){s.writeHead(200,{'content-type':'image/jpeg'});return s.end(fs.readFileSync('/tmp/yt/ph5/'+u.pathname.slice(4)))}
 const f=u.pathname.replace(/^\//,'')||'index.html';if(f==='index.html'){s.writeHead(200,{'content-type':'text/html; charset=utf-8'});return s.end(html)}
 try{const b=fs.readFileSync(R+f);s.writeHead(200,{'content-type':f.endsWith('js')?'text/javascript':'audio/mp4'});s.end(b)}catch(e){s.writeHead(404);s.end()}}).listen(8123);
const drv=spawn('/usr/bin/WebKitWebDriver',['--port=8124'],{stdio:'inherit'});await new Promise(r=>setTimeout(r,1000));
const wd=async(m,p,b)=>{const r=await new Promise((ok,no)=>{const d=b?JSON.stringify(b):'';const x=http.request({host:'127.0.0.1',port:8124,path:p,method:m,headers:{'content-type':'application/json','content-length':Buffer.byteLength(d)}},s=>{let t='';s.on('data',c=>t+=c);s.on('end',()=>ok(JSON.parse(t)))});x.on('error',no);x.end(d)});if(r.value?.error)throw new Error(JSON.stringify(r.value).slice(0,600));return r.value};
let sid;try{const s=await wd('POST','/session',{capabilities:{alwaysMatch:{'webkitgtk:browserOptions':{binary:process.env.MB,args:['--automation']}}}});sid='/session/'+s.sessionId;await wd('POST',sid+'/timeouts',{script:240000});
const run=(code,...a)=>wd('POST',sid+'/execute/async',{script:`const cb=arguments[arguments.length-1],a=arguments;(async()=>{${code}})().then(cb,e=>cb('ERR '+e+' '+(e&&e.stack||'')))`,args:a});
await wd('POST',sid+'/url',{url:B+'/'});await new Promise(r=>setTimeout(r,2500));
console.log('ua',await run('return navigator.userAgent'));
console.log('app',await run("window.__er=[];addEventListener('error',e=>__er.push(e.message));return [document.title,!!document.querySelector('#vStat'),typeof __ev,document.querySelectorAll('button').length]"));
console.log('share page/links ok',await run("return __ev('typeof shareScreen')"));
const L=fs.readdirSync('/tmp/yt/ph5').filter(x=>x.endsWith('.jpg')).slice(0,4);
console.log('pictures',await run(`__ev("newAd(true);screen('edit');st={...st,type:'flat',rooms:'3',area:'82',floor:'9',floors:'12',district:'Джал',price:'118000',currency:'usd'};fill();dirty=unsaved=true;save();show();gen(true)");await __ev("$('#save').onclick()");await new Promise(r=>setTimeout(r,500));
 const fs=await Promise.all(a[0].map(async n=>new File([await(await fetch('/ph/'+n)).blob()],n,{type:'image/jpeg'})));window.__fs=fs;__ev("pics=window.__fs;afterPics()");const out=[];
 for(const f of ['post','story','status']){__ev("igFmt='"+f+"';igShow()");await new Promise(r=>setTimeout(r,300));for(let i=0;i<80&&document.querySelector('#igGo').disabled;i++)await new Promise(r=>setTimeout(r,250));out.push([f,__ev("igFiles.map(x=>x.type+' '+x.size)"),document.querySelector('#igN').textContent,document.querySelector('#igPrev img')?.naturalWidth])}return JSON.stringify([out,__er])`,L));
fs.writeFileSync('/tmp/wk.png',Buffer.from(await wd('GET',sid+'/screenshot'),'base64'));
console.log('video',await run("const M=await import('/video/video.js');return JSON.stringify([typeof VideoEncoder,typeof AudioEncoder,await M.supported()])"));
console.log('render',await run(`const M=await import('/video/video.js');const t=Date.now();const fs=__ev('igFiles');const all=window.__fs;const mus=await(await fetch('/video/citypop.m4a')).blob();const o=await M.render({},'slides',all.map(f=>()=>createImageBitmap(f)),{track:'citypop',music:mus,stop:()=>false,onProgress:p=>{window.__p=p}});const b=new Uint8Array(await o.arrayBuffer());let z='';for(let i=0;i<b.length;i+=32768)z+=String.fromCharCode(...b.subarray(i,i+32768));window.__v=btoa(z);return [o.size,o.type,(Date.now()-t)/1000]`));
fs.writeFileSync('/tmp/wk.mp4',Buffer.from(await run('return window.__v'),'base64'));
}catch(e){console.log('ERR',e.message)}finally{if(sid)await wd('DELETE',sid).catch(()=>{});drv.kill();process.exit()}
