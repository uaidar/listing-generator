// «Зайчик-ведущий»: 11 приветствий, обложка и вторая сцена; плюс очередь приветствий и мелодий
import fs from 'fs';import {chromium} from './h.mjs';import {make} from './ytc.mjs';const D=process.env.PH+'/';
const br=await chromium.launch(),{p}=await make(br,{files:fs.readdirSync(D).sort().map(f=>D+f)});
const u=await p.ev(`(async()=>{const M=await import('./video/video.js');const S=document.createElement('canvas');S.width=11*216;S.height=768;const s=S.getContext('2d'),c=document.createElement('canvas');c.width=1080;c.height=1920;const g=c.getContext('2d');for(let i=0;i<11;i++){const D=Object.assign(ytData(),{hi:i});await igFont(D.I);const P=await M.film(D,'host',igList().map(x=>async()=>createImageBitmap(await x.blob())));for(const q of [0,1]){await P.frame(g,P.sc[q].at+(q?.8:.1));s.drawImage(c,i*216,q*384,216,384)}}return S.toDataURL('image/jpeg',.88)})()`);
fs.writeFileSync('/tmp/yt/hi.jpg',Buffer.from(u.split(',')[1],'base64'));
console.log('errs',p.errs);await br.close();process.exit()
