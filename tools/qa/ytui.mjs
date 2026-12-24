// перевод окна ролика и крайние случаи монтажа
import fs from 'fs';import {chromium,env,ok,done} from './h.mjs';import {make} from './ytc.mjs';
env.YT_CLIENT_ID='c';env.YT_CLIENT_SECRET='s';const br=await chromium.launch();
await Promise.all(['en','es','zh','ky'].map(async L=>{const {p}=await make(br,{lang:L,files:[]});await p.evaluate(L=>localStorage.setItem('lg.lang',L),L);await p.open();await p.ev(`openItem(hist[0].id)`);await p.click('#vYt');await p.waitForTimeout(500);
 await p.ev(`(YT.blob=new Blob(['x']),YT.ch={configured:true,connected:true,channel:'X'},ytDraw())`);await p.waitForTimeout(200);const x=await p.evaluate(()=>[...document.querySelectorAll('#ytv *')].filter(e=>e.offsetParent&&!e.children.length&&!e.closest('[data-noi18n]')).map(e=>e.textContent.trim()).filter(Boolean).join('|'));
 ok(L,L==='ky'||!/[а-яё]/i.test(x),x);await p.ev(`ytDrop()`);await p.click('#ytM [data-v=host]');ok(L+' no photos blocks',await p.ev('!YT.busy'));ok(L+' err',!p.errs.length,p.errs)}));
await br.close();done();
