// all UI strings passed to st/say/note vs dictionary
import fs from 'fs';const R='/tmp/qa/src/';const s=fs.readFileSync(R+'index.html','utf8');global.window={};(0,eval)(fs.readFileSync(R+'i18n.js','utf8'));const {DICT,RX}=window.REALTO_I18N;
const main=s.slice(s.indexOf("const KEY='lg.v1'"),s.lastIndexOf('<script src="i18n.js'));const out=new Set();
for(const m of main.matchAll(/(?:textContent\s*=|say\(|setMeta\([^;]*?,|\bnote\.textContent=|\?|:)\s*(['`])((?:(?!\1).)*[а-яё](?:(?!\1).)*)\1/gi)){let t=m[2];if(t.length<4||/^#/.test(t))continue;const lit=!t.includes('${');const x=t.replace(/\$\{[^}]*\}/g,'5').trim();if(DICT[x]||RX.some(([r])=>r.test(x)))continue;out.add((lit?'S ':'T ')+t)}
console.log(out.size);console.log([...out].join('\n'));
