// переключение типа объекта туда и обратно: форма, подсветка, тексты и отметка о несохранённом
import {chromium,phone,Cloud,newObj,ok,done} from './h.mjs';
const br=await chromium.launch();
for(const saved of [false,true]){const p=await phone(br,new Cloud(),{ios:true});
 if(saved){const id=await newObj(p,{type:'flat',rooms:'2',area:'65',price:'85000',currency:'usd'});await p.open();await p.waitForTimeout(300);await p.ev(`openItem('${id}')`);await p.ev(`screen('edit');etab('data')`)}
 else await p.ev(`newAd(true);screen('edit');etab('data')`);
 for(const t of ['house','plot','commercial','flat','plot','flat','house']){await p.click(`#type [data-v=${t}]`);await p.waitForTimeout(60);
  const s=await p.evaluate(()=>[...document.querySelectorAll('#type button')].filter(b=>b.getAttribute('aria-pressed')==='true').map(b=>b.dataset.v).join());
  ok((saved?'saved ':'new ')+t,s===t&&await p.locator('[name=complex]').isVisible()===(t!=='plot')&&await p.ev('st.type')===t&&await p.ev('unsaved'),s)}
 if(saved){await p.ev(`$('#save').onclick()`);await p.waitForTimeout(500);ok('saved type',await p.ev('hist[0].st.type')==='house')}ok('err',!p.errs.length,p.errs)}
await br.close();done();process.exit();
