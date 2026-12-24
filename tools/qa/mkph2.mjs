// трудные фото: белая комната, тёмная, пёстрая, панорама, высокое, скриншот -> /tmp/yt/ph2
import fs from 'fs';import {chromium} from './h.mjs';const br=await chromium.launch();const p=await br.newPage();fs.mkdirSync('/tmp/yt/ph2',{recursive:true});
const S=[[2400,1800,'white'],[1800,2400,'dark'],[2400,1800,'busy'],[4000,1300,'pano'],[1080,2340,'shot'],[1500,1500,'busy'],[2400,1800,'room']];
for(const [k,[w,h,t]] of S.entries()){const b=await p.evaluate(([w,h,t])=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');const R=(a,b,d,e,f)=>{x.fillStyle=f;x.fillRect(a*w,b*h,d*w,e*h)};
if(t==='white'){R(0,0,1,1,'#fbfbf9');R(0,.75,1,.25,'#efece6');R(.1,.15,.3,.4,'#ffffff');R(.55,.5,.35,.3,'#f3f0ea')}
if(t==='dark'){R(0,0,1,1,'#14110f');R(.2,.2,.3,.2,'#3a2d1c');R(0,.8,1,.2,'#1f1a16')}
if(t==='busy'){for(let i=0;i<900;i++){x.fillStyle=`hsl(${i*47%360} 70% ${30+i*13%50}%)`;x.fillRect((i*7919%w),(i*104729%h),w/12,h/14)}}
if(t==='pano'){const g=x.createLinearGradient(0,0,w,0);g.addColorStop(0,'#9cc3e6');g.addColorStop(.5,'#fff6d8');g.addColorStop(1,'#6d8f5a');x.fillStyle=g;x.fillRect(0,0,w,h);R(.4,.4,.2,.6,'#a55')}
if(t==='shot'){R(0,0,1,1,'#fff');for(let i=0;i<30;i++)R(.08,.05+i*.03,.5+(i%5)*.08,.012,'#444')}
if(t==='room'){R(0,0,1,1,'#d9cbb5');R(0,.7,1,.3,'#8a6a48');R(.1,.1,.35,.4,'#bfe0f5');R(.55,.45,.4,.35,'#53606e');R(.6,.1,.25,.25,'#e8b04a')}
return c.toDataURL('image/jpeg',.97)},[w,h,t]);fs.writeFileSync(`/tmp/yt/ph2/q${k}.jpg`,Buffer.from(b.split(',')[1],'base64'))}
await br.close();process.exit()
