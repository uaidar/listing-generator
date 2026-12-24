// общая заготовка: телефон с объектом и настоящими фото (папка PH), шрифты Google
import fs from 'fs';import {execSync} from 'child_process';
import {phone,Cloud,newObj} from './h.mjs';
const mem={},get=u=>mem[u]||(mem[u]=execSync(`curl -sf '${u}'`,{maxBuffer:1e8}));
export const O={type:'flat',rooms:'3',area:'82',floor:'9',floors:'12',district:'Джал',landmark:'Парк Ынтымак',year:'2021',condition:'Евроремонт',docs:'Красная книга',price:'118000',currency:'usd',contact:'Риелтор · Этажи · +996 555 00 00 00'};
export async function make(br,{ios=false,obj={},files=(process.env.PH||'/tmp/yt/ph').split(',').flatMap(d=>fs.readdirSync(d).sort().map(f=>d+'/'+f)),lang}={}){const p=await phone(br,new Cloud(),{ios,...(lang?{lang}:{})});
 await p.open();
 const id=await newObj(p,{...O,...obj});if(files.length){await p.ev(`openItem('${id}');screen('edit');etab('data')`);await p.setInputFiles('#fadd',files);await p.waitForFunction(n=>document.querySelectorAll('#fgrid .ph').length===n,files.length,{timeout:30000});await p.waitForTimeout(800)}
 await p.ev(`openItem('${id}')`);return {p,id}}
