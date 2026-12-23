/* Ролик об объекте для Shorts, Reels и статусов: 1080x1920, H.264, собирается на телефоне из фото объекта.
   Четырнадцать монтажей (ещё семь в more.js), склейки попадают в доли музыки. Данные (тексты, обложка, зайчик) передаёт index.html. */
import {Output,Mp4OutputFormat,BufferTarget,CanvasSource,EncodedAudioPacketSource,EncodedPacketSink,Input,BlobSource,MP4,canEncodeVideo} from './mediabunny.js';
import more from './more.js?v=4';
const W=1080,H=1920,FPS=30,BITRATE=8e6;
/* Справа и снизу у Shorts кнопки и подпись: текст держим выше LOW и левее SAFE */
const LOW=1500,SAFE=W-150;
const cl=t=>Math.max(0,Math.min(1,t)),out3=t=>1-Math.pow(1-cl(t),3),io=t=>{t=cl(t);return t*t*(3-2*t)};
const back=t=>{t=cl(t)-1;return 1+2.7*t*t*t+1.7*t*t};
const FF='-apple-system,"Segoe UI",Roboto,system-ui,sans-serif';
const MO=(w,s)=>`${w} ${s}px Montserrat,${FF}`,PL=(w,s)=>`700 ${s}px RealtoDig,"Playfair Display",Georgia,serif`,NU=(w,s)=>`${w>700?900:800} ${s}px Nunito,${FF}`;
/* У Playfair цифры старинные («з-комнатная»), а единица Prata похожа на букву l: цифры берём отсюда (Playfair Display, OFL, только нужные знаки) */
const DIG=[['RealtoDig','700','U+30-39','d09GMgABAAAAAAWIAA4AAAAACPgAAAU0AAEz+AAAAAAAAAAAAAAAAAAAAAAAAAAAGyAcKgZgP1NUQVREADQRCAqLFIk3ATYCJAMsCxgABCAFbAcgGxIHII7THbWzqdxkEH/az76m96PWIQonBZhU8knJGQg+7DZANJXFictpY0yOl2DiifwYO98YTcqiLuoSGhTIWDyWaGLY2zJKzF7DYfPKBvvtaxAATIghBUlO1RWCDhoATE0BAJgU3OEJajP7zrrBbvAN7bhOowqpK7AFKANVCiBL3IRUw5UEg6sJbkp9OrADGkTQIqdsgbYQ/5gRFPffASCHDQj20kEBcBVs6qGRltZBAuAvlxFiBwIaHF3zhEZdgcYiRezT0pQCCgOpITFOg9xOsxM6oixBM8VsTgYBWSc4gGYJdu44GyDfANScOliaWKdAbhkK5Acc2cIQPd01MsYzOrrDaDZjlsnENFgsZLbVWmQwYZaZZbSS2ZYO2qyte1nYZ2EaTGpiPH+c2Mw+do5JrFbHflMhy3hZxlqzYfRJ2AZLMLluZdCdeNTPXeDvvYpZV5iGa2T2cY/DCDUl2QxQVsN93zGyrrOMpl312rMsIxipa/YQsU4m1j+y1nIeEzCnnonXy28tsYM92abHLXb+/PZWSceaLVCsELALL1tZFc7zPpROenwdK58xDaZw94q9rG2XRR3Gs2fd9h69hHXnZOmJ6VQE80Vir29nzZUTYlerNb5IZncRN2bDVDRrawjSyufjfNmGK2LmZjJ7l/Ss2cgyHgX5EruF3MOnd4ekrmSYYn4VVhbnChJPUXx8GiGG07BGw8Y9733XKnIeCTy3CpZLCDsDfcX566dVPFPUM6kvCyaLkncM9Kbun16Vtwzu7N+hc4qJPHvoeNKRKPHPBOKnnbIT/4o5uXrKW1tD7eC4b+e7X1Jp/vLm1LGG5MDL2Hr38KyIkODaisb+vpiUX4W6NB5TZs+lkoNcEvNIneuagtKsxoguxVBsrCw1WiL4ZNfnDJHqM6mqQiL6JufNfAEcX1b161ICInX1wVeTyaBvSn6M1l+XF9IqighIdVq2bCFXulCtvKMQqxYMbxaHpGlVxSH6xJo997xY9HN0xp92b5ys5fkURqeEZGn4P5x6ky9Ufi5TVkhFj2rOFnKx7KWsm/LV3aiz4axTtKpXv3PTtU4PP/dMzHZN6LitvtJ1GBd+Y3OdeH6RevvnwjxuQHKLNromKTOtdTRcp0x3OLXiikC+WS2bq5J5PTz0VCR2quLkxcfKiqZ7cBIcJS6isiDBPRUnCy3Zz30nevJrofyRSrVQKvzrrbcvOClO+hUKV/XVOk/IUiY5ooei6tx2baWnvV7+qPOkbZJWny73CK3WRNRl5SS394ekzp5zYPek7oyhHv/c5owntgU2qVqd+pC4EGdpmLsHWxLtNhI7mj2Q31kT7uPZl8UL0Dr5aTQlpERR0EHg9zK2SlnlE1qUrVNOT+pby40JSdZ4vufmo83QJZQk6FK02ZrwpIJBjS6hxy1FF64JzCwKC5reKy/x9+frZwSoI2/I/TWZmYnFcZmJmmxtWGxaiwo+L8cWHtw7nn16YX25/J8PKxkixUO1Yq2S9/VXX19wku/0zxMt7WxxniVL6+CI3xLW5LZpKj0dYoOe1Z6clhaQn67yC6rURNRn5ia1DYYAAEAAkKA/ff4f1tQ4RP9Gt7H5EgAskhwdAHyRl34M9KmfqUrqdxBMA+WIfI9FaqmB7b8lIOA2iwpEdHteSxZARokgpQKgojxBp5ygoqoRSP6CgMqG95L2CdBgQS/BBL5mi0Q2IDQGKNABKCIAG/QZGlR2O7frs/ZgQo5EPTo1KtGkTYtWgzIMqhsX2zTI16NLnW42gFpTW7gC'],
  ['RealtoOne','400','U+31','d09GMgABAAAAAAHEAA4AAAAAA5AAAAFyAAEz+AAAAAAAAAAAAAAAAAAAAAAAAAAAGyAcKgZgP1NUQVRIADQRCApUZwE2AiQDCAsGAAQgBXIHIBuoAgCO02W2Nj6SCOrtoO95u2cjApwK0V0uIeNn5UyJTRIFKXDCCSYUXlgmfDxYAHgADTxk4VUwNklUoKz6GorhI8dPV1oORQEIlNVSa2nDKq6av2mN2ssb5Kl3HFSCdCDNxrhMYo7q0Z0plGLk9NE810WXvG9RgnyvfxCQUnqNxjIhlJZQXUJzaevSZZsCyzfNXxUVhFx1GVJEHCQ9RiakqAgCJGSoLhOoLtcYuVygS1Gob/FRgBBFoRJIIEegLhoDckDUnZtvO3Knh7NfdeALce/esci2X31bfP31j+8WudWuSvUhw7RqPcGh6ocefeN1s85tOtSYVG5OYyAQ3f58dnrnxbmV+v9WOssmwVcNJo2HH6bcWzNiaHqPkhIITgymrpppFkMFACClrvrHYs0EkrpAAmwlDJWJvIykIn0E5VV0qIgrKK/ugyoqq6WpFltqs1Xm22CWxZZbaplNxthkvlWWW2iqtVabb40MKA6rzgA=']];
let digs=null;const digits=()=>digs||(digs=Promise.all(DIG.map(([n,weight,unicodeRange,b])=>{const f=new FontFace(n,'url(data:font/woff2;base64,'+b+') format("woff2")',{weight,unicodeRange});document.fonts.add(f);return f.load()})).catch(()=>{digs=null}));
const cv=(w,h)=>{const c=document.createElement('canvas');c.width=Math.ceil(w);c.height=Math.ceil(h);return [c,c.getContext('2d')]};
const probe=cv(1,1)[1];
const rr=(x,X,Y,w,h,r)=>{r=Math.min(r,w/2,h/2);x.beginPath();x.moveTo(X+r,Y);x.arcTo(X+w,Y,X+w,Y+h,r);x.arcTo(X+w,Y+h,X,Y+h,r);x.arcTo(X,Y+h,X,Y,r);x.arcTo(X,Y,X+w,Y,r);x.closePath()};
/* Короткие слова и числа не отрываются от следующего слова, косая черта не начинает строку */
const glue=t=>String(t).replace(/(^|[\s(«])([а-яёa-z]{1,2}) (?=\S)/gi,'$1$2\u00a0').replace(/ (?=[/·] )/g,'\u00a0').replace(/(\d) (?=\S)/g,'$1\u00a0');
const caps=t=>String(t).toUpperCase().replace(/М²/g,'м²');
function wrap(x,t,w){const L=[];let l='';for(const s of glue(t).split(' ')){const n=l?l+' '+s:s;if(l&&x.measureText(n).width>w){L.push(l);l=s}else l=n}if(l)L.push(l);return L}
/* Крупнейший размер, при котором текст встаёт в max строк шириной w */
function block(t,w,F,wt,size,min,max){let s=size,L;for(;;s-=2){probe.font=F(wt,s);L=wrap(probe,t,w);if(s<=min||(L.length<=max&&L.every(l=>probe.measureText(l).width<=w)))break}
  const wd=l=>probe.measureText(l).width,cut=L.length>max;
  /* последняя строка из одного короткого слова: выравниваем строки по длине */
  if(!cut&&L.length>1&&wd(L[L.length-1])<Math.max(...L.map(wd))*.42)for(let q=w-10;q>w*.5;q-=10){const N=wrap(probe,t,q);if(N.length>L.length)break;L=N}
  L=L.map(l=>l.replace(/\s*·\s*$/,''));
  if(cut){L.length=max;L[max-1]=L[max-1].replace(/[\s,;/·]*\S*$/,'')+'…'}return {s,cut,f:F(wt,s),L,w:Math.max(...L.map(l=>probe.measureText(l).width)),lh:Math.round(s*1.16)}}
/* «Район · площадь»: длинный район укорачивается по словам, площадь остаётся всегда. Сначала пробуем одну строку */
function place(t,w,F,wt,size,min,max,o){const [a,...r]=String(t).split(' · '),z=r.length?' · '+r.join(' · '):'',one=Math.round(size*.78);if(max>1&&!block(t,w-12,F,wt,size,one,1).cut)return label(t,w,F,wt,size,one,1,o);
  let A=a;while(block(A+z,w-12,F,wt,size,min,max).cut&&/[\s,-]/.test(A))A=A.replace(/[\s,-]*[^\s,-]+$/,'')+'…';return label(A+z,w,F,wt,size,min,max,o)}
/* Сведения, которых ещё нет в соседних строках */
const fresh=(F,...t)=>{const n=x=>String(x||'').replace(/\u00a0/g,' '),q=t.map(n).join(' · ');return F.filter(f=>!q.includes(n(f.v)))};
/* Надпись рисуется один раз в свой слой: в кадре он только двигается. o: ink, bg, pad, r, center, strike (цвет черты по старой цене) */
function label(t,w,F,wt,size,min,max,o){const p=o.bg?o.pad||34:6,B=block(t,w-p*2,F,wt,size,min,max),h=B.L.length*B.lh+p*(o.bg?1.25:2),[c,x]=cv(B.w+p*2,h);
  if(o.bg){rr(x,0,0,c.width,h,o.r==null?26:o.r);x.fillStyle=o.bg;x.fill()}
  x.font=B.f;x.fillStyle=o.ink;x.textBaseline='middle';if(o.center)x.textAlign='center';if(o.glow){x.shadowColor='rgba(0,0,0,.55)';x.shadowBlur=18}
  B.L.forEach((l,i)=>x.fillText(l,o.center?c.width/2:p,p*(o.bg?.62:1)+B.lh*(i+.54)));
  if(o.strike){x.shadowBlur=0;x.strokeStyle=o.strike;x.lineWidth=Math.max(4,B.s*.09);x.lineCap='round';const y=p*(o.bg?.62:1)+B.lh*.54;x.beginPath();x.moveTo(p-2,y+B.s*.14);x.lineTo(c.width-p+2,y-B.s*.14);x.stroke()}return c}
/* Поставить слой: a — прозрачность, s — масштаб вокруг точки (ax, ay) в долях слоя */
function put(g,c,X,Y,a=1,s=1,ax=.5,ay=.5){if(a<=0||s<=0)return;g.globalAlpha=cl(a);if(s===1)g.drawImage(c,Math.round(X),Y);else g.drawImage(c,X+c.width*ax*(1-s),Y+c.height*ay*(1-s),c.width*s,c.height*s);g.globalAlpha=1}
/* Фото на весь кадр: горизонтальное — камера едет по комнате, вертикальное — приближается */
function shot(im,i,amt=1){const s=Math.max(W/im.width,H/im.height)*1.02,dw=Math.round(im.width*s),dh=Math.round(im.height*s),[c,x]=cv(dw,dh);x.imageSmoothingQuality='high';x.drawImage(im,0,0,dw,dh);
  const wide=dw-W>W*.25,span=Math.min(dw-W,W*.62*amt),x0=(dw-W-span)/2;
  return {c,draw(g,p,z=1){p=cl(p);const q=i%2?1-p:p;let X,Y,k=z;if(wide)X=-(x0+span*q);else{X=(W-dw)/2;k=z*(1+.08*amt*q)}Y=(H-dh)/2;
    if(k===1)g.drawImage(c,X,Y);else{const cx=W/2,cy=H/2;g.drawImage(c,cx+(X-cx)*k,cy+(Y-cy)*k,dw*k,dh*k)}}}}
/* Затемнение под текст */
function shade(stops){const [c,x]=cv(8,H),q=x.createLinearGradient(0,0,0,H);for(const [p,a] of stops)q.addColorStop(p,`rgba(8,12,10,${a})`);x.fillStyle=q;x.fillRect(0,0,8,H);return g=>g.drawImage(c,0,0,W,H)}
/* Зайчик: hop — подпрыгивает в долю, приседает при приземлении */
function bunny(D,h){if(!D.bun)return null;const w=h*552/1080,m=12,[c,x]=cv(w+m*2,h+m*2);D.bunny(x,m,h+m,h);
  return {w,h,draw(g,X,Y,{t=0,beat=1,amp=.09,a=1,rot=0}={}){if(a<=0)return;const ph=(t/beat)%1,up=Math.sin(Math.min(1,ph/.62)*Math.PI),land=ph>.62?Math.sin((ph-.62)/.38*Math.PI):0,sy=1+up*.03-land*.05,sx=1-up*.02+land*.04;
    g.save();g.globalAlpha=cl(a);g.translate(X+w/2,Y-up*h*amp);g.rotate(rot+Math.sin(t/beat*Math.PI)*.025);g.scale(sx,sy);g.drawImage(c,-w/2-m,-h-m);g.restore();g.globalAlpha=1}}}
/* Обложка выбранного оформления; зайчик на ней отдельно, чтобы прыгал */
function offer(D,key,im,beat,{pop=.08}={}){const c=D.cover(key,im),b=c.bun&&bunny(D,c.bun.h);
  return (g,t)=>{const k=1+pop*(1-out3(t/.5));g.drawImage(c.canvas,W/2*(1-k),H/2*(1-k),W*k,H*k);
    if(b){const e=back((t-.25)/.45);if(t>.25)b.draw(g,c.bun.X+(1-e)*60,c.bun.Y+(1-e)*120,{t:t-.25,beat,a:(t-.25)/.15})}}}
/* Финал: призыв, имя, телефон, кодовое слово */
function finale(D,S,beat,big){const A=D.agent,X=72,w=W-144;
  const h1=label(S.ask,w,S.H,800,S.up?116:122,60,2,{ink:S.ink}),sub=label('Покажу сегодня или завтра',w,S.T,700,46,30,1,{ink:S.soft});
  let card=null;if(A.phone||A.name){const n=A.name?block(A.name,w-100,S.T,800,58,34,1):null,r=A.rest?block(A.rest,w-100,S.T,700,46,28,2):null,p=A.phone?block(A.phone,w-100,S.T,800,88,44,1):null;
    let hh=44+(n?n.lh+8:0)+(r?r.lh*r.L.length+8:0)+(p?p.lh+16:0)+36;const [c,x]=cv(w,hh);rr(x,0,0,w,hh,44);x.fillStyle=S.card;x.fill();x.textBaseline='middle';let y=44;
    for(const [q,col,gap] of [[n,'#fff',8],[r,'rgba(255,255,255,.72)',8],[p,S.hi,16]])if(q){if(q===p)y+=10;x.font=q.f;x.fillStyle=col;q.L.forEach((l,i)=>x.fillText(l,50,y+q.lh*(i+.5)));y+=q.lh*q.L.length+gap}card=c}
  const cta=label(A.code?`Напишите «${A.code}»`+(A.phone?' в WhatsApp':''):'Напишите или позвоните',w,S.T,800,50,28,1,{ink:S.btnInk,bg:S.btn,pad:40,r:60});
  const b=S.b||bunny(D,big||520),lay=[];let y=230;for(const [c,gap] of [[h1,6],[sub,34],[card,34],[cta,0]])if(c){lay.push([c,y]);y+=c.height+gap}
  return (g,t)=>{g.fillStyle=S.bg;g.fillRect(0,0,W,H);lay.forEach(([c,Y],i)=>{const e=out3((t-.05-i*.13)/.4);const pulse=c===cta&&t>1.2?1+.03*Math.max(0,Math.sin((t-1.2)/beat*Math.PI)):1;put(g,c,X,Y+(1-e)*70,e,pulse,0,.5)});
    if(b){const e=out3((t-.2)/.5),Y=Math.min(H-150,Math.max(y+b.h+90,LOW+b.h*.3));b.draw(g,W/2-b.w/2,Y+(1-e)*500,{t:Math.max(0,t-.5),beat,amp:.07})}}}

/* Обложка — первые кадры ролика: соцсети берут их для превью. Первую секунду стоит неподвижно.
   Всё важное внутри среднего квадрата (y 420–1500): так обрезает сетка профиля Instagram.
   o: F, up, ink, bg, on, tag, tagInk, badge, head, sub, old (старая цена, зачёркнута над новой), price, panel (цвет полосы под фото) */
const HOLD=1;
function poster(D,im,s,beat,o){const b=o.b||bunny(D,o.h||360),deco=o.deco&&o.deco(im),X=64,w=W-X*2,up=t=>o.up?caps(t):String(t),foot=1490,pw=b?w-b.w-24:w;
  /* фото сверху чистое; заголовок, место и цена стоят на цветной полосе под ним, метка — на границе */
  const plate=o.price&&label(o.price,pw,o.T,800,112,44,1,{ink:o.on,bg:o.bg,pad:34,r:o.r}),was=o.old&&plate?label(o.old,pw,o.T,800,66,34,1,{ink:o.ink,strike:'#ff4b3e'}):null;
  const sub=o.sub?place(o.sub,pw,o.T,700,50,32,2,{ink:o.ink}):null,hw=plate?w:pw,big=o.size||0,head=big?label(up(o.head),hw,o.F,800,big,60,2,{ink:o.ink}):fit(up(o.head),hw,o.F,800,104,230,{ink:o.ink},.74),tag=o.badge&&label(up(o.badge),w-60,o.T,800,46,28,1,{ink:o.tagInk,bg:o.tag,pad:26,r:o.r});
  let y=foot-(plate?plate.height+20:0)-(was?was.height-6:0)-(sub?sub.height+2:0)-head.height;const T0=Math.min(1150,Math.round(y-(tag?tag.height/2+10:26))),p=pane(im,W,T0,0),at=[[head,y]];y+=head.height+2;/* уши не заходят на широкий заголовок */const by=b&&head.width>pw+40?Math.max(foot+20,y+b.h*1.05):foot+20;if(sub){at.push([sub,y]);y+=sub.height+2}if(was)at.push([was,foot-plate.height-was.height-4]);
  return (g,t,d)=>{const m=Math.max(0,t-HOLD),out=o.fade?cl((s.d-t)/.45):1;p(g,0,0,m/(d-HOLD));g.fillStyle=o.panel;g.fillRect(0,T0,W,H);if(deco)deco(g);
    if(b)b.draw(g,W-X-b.w+14,by,{t:m,beat,amp:.07});for(const [c,Y] of at)put(g,c,X-6,Y,out);if(tag)put(g,tag,X,T0-tag.height/2,out);if(plate)put(g,plate,X,foot-plate.height,out,1+.03*Math.max(0,Math.sin(m/beat*Math.PI)),0,.5)}}

/* ===== 1. Динамичный: крючок с ценой, быстрая нарезка, фото под удары ===== */
function dynamic(D,n,beat){const Y='#ffd84a',K='#101418',S={H:MO,T:MO,up:1,ask:'ХОТИТЕ ПОСМОТРЕТЬ?',bg:Y,ink:K,soft:'rgba(16,20,24,.75)',card:K,hi:Y,btn:K,btnInk:Y};
  const sc=[{b:4,img:0,make:(im,s)=>poster(D,im,s,beat,{F:MO,T:MO,up:1,panel:K,ink:'#fff',bg:Y,on:K,tag:'#e5322d',tagInk:'#fff',r:22,badge:D.badge,head:D.head,sub:D.where,price:D.price})}];
  /* нарезка: по одной доле на кадр, если фото хватает */
  if(n>=5)for(let i=1;i<=4;i++)sc.push({b:1,img:i===4?0:n-i,make:im=>{const p=shot(im,i,.35);return (g,t,d)=>p.draw(g,t/d,1.02+.14*(1-out3(t/.3)))},tr:'cut'});
  /* фото чистое, факт на жёлтой полосе под ним; без факта фото во весь кадр */
  for(let i=1;i<n;i++)sc.push({b:4,img:i,tr:i%2?'whip':'zoom',make:im=>{const f=D.facts[i-1];if(!f){const p=shot(im,i,1);return (g,t,d)=>p.draw(g,t/d,1+.1*(1-out3(t/.45)))}
    const p=pane(im,W,1310,i),b=bunny(D,230),c=note(f.l,caps(f.v),W-150-(b?b.w:0),184,MO,100,K,'rgba(16,20,24,.72)');
    return (g,t,d)=>{p(g,0,0,t/d,1+.1*(1-out3(t/.45)));g.fillStyle=Y;g.beginPath();g.moveTo(0,1310);g.lineTo(W,1262);g.lineTo(W,H);g.lineTo(0,H);g.fill();
      put(g,c,58,1326+(184-c.height)/2,(t-.12)/.08,.75+.25*back((t-.12)/.3),0,.5);if(b)b.draw(g,W-56-b.w,1530,{t,beat})}}});
  sc.push({b:6,img:0,tr:'flash',make:im=>offer(D,'bright',im,beat)},{b:6,img:null,tr:'whip',make:()=>finale(D,S,beat,560)});return sc}

/* ===== 2. Кино: медленно, засечки, фото как на экране в тёмном зале =====
   Экран, черта, зайчик и место надписи одни и те же во всех кадрах, поэтому при наплыве меняется только фото. */
function cinema(D,n,beat){const C='#fffaec',GO='#ffd98a',BG='#0a2a20',X=70,PY=110,PH=1200;
  const S={H:PL,T:MO,ask:'Приезжайте посмотреть',bg:'#17604a',ink:'#fbf5e6',soft:'rgba(251,245,230,.8)',card:'#0b3024',hi:'#f2b84b',btn:'#f2b84b',btnInk:'#0b3024'};
  const b=bunny(D,190),hall=(g,T,h=PH)=>{g.fillStyle=BG;g.fillRect(0,0,W,PY);g.fillRect(0,PY+h,W,H);g.fillStyle=GO;g.fillRect(0,PY-4,W,4);g.fillRect(0,PY+h,W,4);if(b)b.draw(g,W-60-b.w,1530,{t:T,beat:beat*2,amp:.04})};
  const sc=[{b:6,img:0,make:(im,s)=>poster(D,im,s,beat*2,{panel:BG,F:PL,T:MO,ink:C,bg:GO,on:'#0b3024',tag:'#17604a',tagInk:C,r:8,badge:D.badge,head:D.head,sub:D.where,price:D.price,h:320,fade:1})}];
  for(let i=1;i<n;i++)sc.push({b:6,img:i,tr:'fade',make:(im,s)=>{const p=pane(im,W,PH,i),f=D.facts[i-1],c=f&&note(f.l,f.v,W-X-90-(b?b.w:0),180,PL,92,C,GO,MO);
    return (g,t,d)=>{p(g,0,PY,t/d);hall(g,s.at+t);if(c)put(g,c,X,1330+(1-out3((t-.7)/.9))*16,Math.min(cl((s.d-t)/.45),cl((t-.7)/.6)))}}});
  sc.push({b:7,img:0,tr:'fade',make:(im,s)=>{const ph=940,p=pane(im,W,ph,0),h=fit(D.head,W-X*2,PL,800,104,190,{ink:C}),w=D.where&&place(D.where,W-X*2,MO,700,46,30,1,{ink:GO}),c=D.price&&label(D.price,W-X*2-(b?b.w+20:0),MO,800,128,50,1,{ink:C});
    return (g,t,d)=>{p(g,0,PY,t/d);hall(g,s.at+t,ph);const e=k=>cl((t-k)/.6);let y=PY+ph+36;put(g,h,X-4,y,e(.6));y+=h.height+4;if(w){put(g,w,X-2,y,e(.8));y+=w.height+14}if(c)put(g,c,X-4,y,e(1))}}},{b:7,img:null,tr:'dip',make:()=>finale(D,S,beat*2,480)});return sc}

/* ===== 3. Зайчик-ведущий: здоровается, показывает объект и говорит репликами =====
   Фото сверху чистое, зайчик стоит под ним на розовой сцене, реплика рядом с ним. */
function host(D,n,beat){const IN='#57434a',RO='#d14d66',BG='#fbdde1',FL=1290;
  const S={H:NU,T:NU,ask:'Хотите посмотреть?',bg:BG,ink:IN,soft:'rgba(87,67,74,.8)',card:IN,hi:'#ffc9d1',btn:RO,btnInk:'#fff'};
  const stage=(g,p,k,z)=>{p(g,0,0,k,z);g.fillStyle='#fff';g.beginPath();g.ellipse(W/2,FL+392,910,410,0,0,7);g.fill();g.fillStyle=BG;g.beginPath();g.ellipse(W/2,FL+400,900,400,0,0,7);g.fill();g.fillRect(0,FL+400,W,H)};
  /* облачко: слои сверху вниз, хвостик слева к зайчику на высоте ty (доля) */
  const cloud=(L,min,ty)=>{const p=38,w=Math.max(min,...L.map(([c])=>c.width))+p*2,h=L.reduce((q,[c,m])=>q+c.height+m,0)+p*1.3,[c,x]=cv(w+70,h+50);x.shadowColor='rgba(60,30,38,.28)';x.shadowBlur=24;x.shadowOffsetY=7;x.fillStyle='#fff';rr(x,46,14,w,h,46);x.fill();x.shadowColor='transparent';
    if(D.bun){const Y=14+h*ty;x.beginPath();x.moveTo(50,Y-26);x.quadraticCurveTo(34,Y,4,Y+10);x.quadraticCurveTo(34,Y+24,50,Y+28);x.fill()}let y=14+p*.65;for(const [q,m] of L){x.drawImage(q,46+p,y);y+=q.height+m}return c};
  const b=bunny(D,340),big=bunny(D,540),X=b?66+b.w-10:14,talk=(im,i,text)=>{const p=pane(im,W,FL+86,i),c=cloud([[fit(text,W-X-70-76-40,NU,900,68,150,{ink:IN},.82),0]],0,.5);
    return (g,t,d)=>{stage(g,p,t/d,1+.05*(1-out3(t/.5)));if(b)b.draw(g,62,1590,{t,beat,amp:.07});const q=back((t-.15)/.32);put(g,c,X,1505-c.height,(t-.15)/.08,.5+.5*q,0,.5)}};
  const sc=[{b:6,img:0,make:im=>{const p=pane(im,W,FL+86,0),x0=big?46+big.w-16:14,w=W-x0-50-76-46,L=[[label(D.hello.split('!')[0]+'!',w,NU,900,46,30,1,{ink:RO}),-4],[label(D.head,w,NU,900,86,44,3,{ink:IN}),0]];if(D.where)L.push([place(D.where,w,NU,800,44,28,2,{ink:'rgba(87,67,74,.8)'}),10]);if(D.price)L.push([label(D.price,w,NU,900,110,44,1,{ink:'#fff',bg:RO,pad:30,r:40}),10]);const c=cloud(L,0,.42);
    return (g,t,d)=>{const m=Math.max(0,t-HOLD);stage(g,p,m/(d-HOLD));if(big)big.draw(g,46,1600,{t:m,beat,amp:.07});put(g,c,x0,1500-c.height)}}}];
  for(let i=1;i<n;i++)sc.push({b:5,img:i,tr:'slide',make:im=>{const f=D.facts[i-1];return talk(im,i,f?f.say:['Смотрите сами','И это ещё не всё','Ближе к деталям','Ещё один ракурс'][(i-1-D.facts.length)%4])}});
  sc.push({b:6,img:0,tr:'slide',make:im=>offer(D,'pastel',im,beat)},{b:6,img:null,tr:'slide',make:()=>finale(D,S,beat,560)});return sc}

/* ===== 4. Угадайте цену: факты как подсказки, в конце цена ===== */
function guess(D,n,beat){const K='#1d1b3a',Y='#ffd84a',RO='#ff5f6d',P=D.price,PH=1150;
  const S={H:MO,T:MO,up:1,ask:'ХОТИТЕ ПОСМОТРЕТЬ?',bg:K,ink:'#fff',soft:'rgba(255,255,255,.8)',card:'#2f2b5c',hi:Y,btn:Y,btnInk:K};
  /* ценник с закрытыми цифрами висит внизу до самой развязки */
  const b=bunny(D,250),TW=W-128-(b?b.w+20:0),tag=P?label(P.replace(/\d/g,'?'),TW,MO,800,76,44,1,{ink:K,bg:Y,pad:28,r:28}):null,ty=tag?1510-tag.height:1510;
  const foot=(g,T)=>{g.fillStyle=K;g.fillRect(0,PH,W,H);if(tag)put(g,tag,60,ty,1,1+.025*Math.max(0,Math.sin(T/beat*Math.PI)),0,.5);if(b)b.draw(g,W-56-b.w,1530,{t:T,beat,amp:.07})};
  const pill=t=>label(t,W-128,MO,800,44,28,1,{ink:'#fff',bg:RO,pad:30,r:40});
  const sc=[{b:4,img:0,make:(im,s)=>poster(D,im,s,beat,{F:MO,T:MO,up:1,size:150,panel:K,ink:'#fff',bg:Y,on:K,tag:RO,tagInk:'#fff',r:34,badge:D.head,head:P?'Угадайте цену':'Как вам такой вариант?',sub:D.where,price:P&&P.replace(/\d/g,'?'),h:400})}];
  /* хотя бы две подсказки, даже если фото одно */const N=Math.max(n,Math.min(D.facts.length,2)+1);for(let i=1;i<N;i++)sc.push({b:4,img:i%n,tr:i%2?'slide':'zoom',make:(im,s)=>{const p=pane(im,W,PH,i),f=D.facts[i-1],h=f&&pill(P?'Подсказка '+i:f.l),v=f&&note(P?f.l:'',caps(f.v),TW,ty-PH-44,MO,88,'#fff',Y);
    return (g,t,d)=>{p(g,0,0,t/d,1+.08*(1-out3(t/.45)));foot(g,s.at+t);if(!f)return;put(g,h,60,PH-h.height+26,(t-.12)/.08,.7+.3*back((t-.12)/.3),0,.5);put(g,v,56,PH+34,(t-.24)/.1,.85+.15*back((t-.24)/.3),0,.5)}}});
  /* барабанная дробь: цифры крутятся и останавливаются слева направо */
  if(P)sc.push({b:8,img:0,tr:'whip',make:im=>{const ph=1000,p=pane(im,W,ph,0),q=label('ВАШ ВАРИАНТ?',W-128,MO,800,72,44,1,{ink:'#fff',center:1}),h=fit(D.hook[0],W-128,MO,700,54,120,{ink:'#fff',center:1}),B=block(P.replace(/\d/g,'0'),W-140,MO,800,180,70,1),big=bunny(D,330);
    const nd=P.replace(/\D/g,'').length,T0=beat*2,T1=beat*4,ts=i=>T0+(T1-T0)*(i+1)/nd,hs=(i,k)=>{const s=Math.sin(i*k)*43758.5453;return s-Math.floor(s)},R=[...Array(46)].map((_,i)=>[(i*.618)%1,hs(i+1,12.9898),hs(i+1,78.233)]);
    probe.font=B.f;const dg=probe.measureText('0').width,ws=[...P].map(c=>/\d/.test(c)?dg:probe.measureText(c).width),sw=ws.reduce((a,b)=>a+b,0);
    return (g,t,d)=>{p(g,0,0,t/d);g.fillStyle=K;g.fillRect(0,ph,W,H);const won=t>=T1,y=1240,z0=won?h:q;put(g,z0,W/2-z0.width/2,ph+26+(110-z0.height)/2,won?(t-T1)/.2:1);
      let k=0;const cur=[...P].map(ch=>/\d/.test(ch)?(t>=ts(k++)?ch:t<T0?'?':String(Math.floor(t*24+k*7)%10)):ch).join('');
      const e=won?1+.16*(1-out3((t-T1)/.45)):1;g.save();g.translate(W/2,y);g.scale(e,e);g.font=B.f;g.textAlign='center';g.textBaseline='middle';g.fillStyle=won?Y:'#fff';/* пока цифры крутятся, каждая стоит в своей клетке: строка не дрожит */if(won)g.fillText(cur,0,0);else{let X=-sw/2;[...cur].forEach((c,i)=>{g.fillText(c,X+ws[i]/2,0);X+=ws[i]})}g.restore();
      if(big)big.draw(g,W/2-big.w/2,1700,{t,beat:won?beat:beat/2,amp:won?.14:.03});
      if(won){const z=t-T1;R.forEach(([u,v,w],i)=>{const X=W*(.5+(u-.5)*(.1+1.9*out3(z/.9))),Yy=y-100-520*v*out3(z/.5)+620*z*z*(.4+w*.6);if(Yy>H)return;g.save();g.translate(X,Yy);g.rotate(z*(3+w*6)+i);g.fillStyle=[Y,RO,'#7ee0c0','#fff'][i%4];g.fillRect(-13,-7,26,14);g.restore()})}}}});
  if(!P)sc.push({b:6,img:0,tr:'flash',make:im=>offer(D,'bright',im,beat)});sc.push({b:6,img:null,tr:'whip',make:()=>finale(D,S,beat,520)});return sc}

/* ===== 5. Фотоальбом: снимки один за другим ложатся на стол, комната видна почти целиком ===== */
function album(D,n,beat){const BG='#efe3cd',G='#17604a',IN='#3b3428',CW=990,cards=[],ROT=[-.03,.028,-.018,.034,-.026,.02,-.034,.024];
  const S={H:PL,T:MO,ask:'Приезжайте в гости',bg:BG,ink:G,soft:'rgba(59,52,40,.8)',card:G,hi:'#f2b84b',btn:'#f2b84b',btnInk:'#0b3024'};
  const hd=fit(D.hook[0],W-120,PL,700,66,120,{ink:G}),b=bunny(D,190),tag=D.price?label(D.price,470,MO,800,58,30,1,{ink:'#0b3024',bg:'#f2b84b',pad:28,r:40}):null,cy=170+hd.height+26,CH=1500-cy,PH=CH-172;
  const table=(g,T)=>{g.fillStyle=BG;g.fillRect(0,0,W,H);put(g,hd,60,170)};
  const foot=(g,T)=>{if(tag)put(g,tag,W-66-tag.width,1440);if(b)b.draw(g,80,1730,{t:T,beat,amp:.06})};
  const card=(im,i)=>{const f=D.facts[i-1],p=22,ph=PH,[c,x]=cv(CW,CH),w=CW-p*2,s=Math.max(w/im.width,ph/im.height);x.fillStyle='#fffdf7';rr(x,0,0,c.width,c.height,14);x.fill();
    x.save();x.beginPath();x.rect(p,p,w,ph);x.clip();x.imageSmoothingQuality='high';x.drawImage(im,p+(w-im.width*s)/2,p+(ph-im.height*s)/2,im.width*s,im.height*s);x.restore();
    const q=note(f?f.l:'',f?f.v:i?D.where||D.head:'Смотрите, какая находка',w-20-(tag?tag.width-10:0),134,PL,64,IN,'rgba(59,52,40,.7)',MO);x.drawImage(q,p+8,ph+p+6+(134-q.height)/2);return c};
  const lay=(g,c,i,dy,z,a)=>{const r=ROT[i%8]*.7;g.save();g.globalAlpha=cl(a);g.translate(W/2+(i%2?8:-8),cy+CH/2+dy);g.rotate(r+(z-1)*.25);g.scale(z,z);g.shadowColor='rgba(60,45,20,.35)';g.shadowBlur=30*z;g.shadowOffsetY=10+(z-1)*90;g.drawImage(c,-c.width/2,-c.height/2);g.restore()};
  const sc=[{b:4,img:0,make:(im,s)=>poster(D,im,s,beat,{panel:G,F:PL,T:MO,ink:'#fffaec',bg:'#fffdf7',on:G,tag:'#f2b84b',tagInk:'#0b3024',r:12,badge:'Смотрите, какая находка',head:D.head,sub:D.where,price:D.price})}];for(let i=0;i<n;i++)sc.push({b:4,img:i,tr:i?'cut':'slide',make:(im,s)=>{cards[i]=card(im,i);delete cards[i-3];return (g,t)=>{table(g);for(let q=Math.max(0,i-2);q<i;q++)if(cards[q])lay(g,cards[q],q,0,1,1);
      const e=i?out3(t/.5):1;lay(g,cards[i],i,(1-e)*-260,1+.32*(1-e),i?t/.12:1);foot(g,s.at+t)}}});
  sc.push({b:6,img:0,tr:'slide',make:im=>offer(D,'card',im,beat)},{b:6,img:null,tr:'slide',make:()=>finale(D,S,beat,520)});return sc}

/* ===== Элитные монтажи: плавный разгон и торможение, открытие шторкой, буквы с разрядкой ===== */
const ex=t=>{t=cl(t);return t<=0?0:t>=1?1:t<.5?Math.pow(2,20*t-10)/2:(2-Math.pow(2,10-20*t))/2},exo=t=>{t=cl(t);return t>=1?1:1-Math.pow(2,-10*t)};
const CO=(w,s)=>`400 ${s}px RealtoOne,Prata,Georgia,serif`,ML=(w,s)=>`${w>750?700:500} ${s}px Montserrat,${FF}`;
/* Строка заглавных с разрядкой tr (доля размера), ужимается под ширину w; если и так не входит, район обрезается по словам, площадь остаётся */
function track(t,w,F,wt,size,ink,tr=.18){t=caps(t);const j=t.lastIndexOf(' · '),z=j>0?t.slice(j):'';let h=j>0?t.slice(0,j):t,s=size,L;const m=()=>{probe.font=F(wt,s);L=[...t].map(c=>probe.measureText(c).width+s*tr);return L.reduce((a,b)=>a+b,0)-s*tr};while(m()>w&&s>size*.7)s-=1;while(m()>w&&h.length>2){h=/[\s,]/.test(h.trim())?h.replace(/[\s·,]+[^\s,]+$/u,'…'):h.replace(/[^…]…?$/u,'…');t=h+z}
  const [c,x]=cv(m()+8,s*1.5);x.font=F(wt,s);x.fillStyle=ink;x.textBaseline='middle';let X=4;[...t].forEach((ch,i)=>{x.fillText(ch,X,s*.78);X+=L[i]});return c}
/* Текст поднимается из-под невидимой линии; e: 0 — спрятан, 1 — на месте, больше 1 — уходит вверх */
function rise(g,c,X,Y,e){if(!c||e<=0||e>=2)return;g.save();g.beginPath();g.rect(X-4,Y,c.width+8,c.height);g.clip();g.drawImage(c,X,Y+(e<=1?1-e:-(e-1))*c.height);g.restore()}
/* Фото в окне w×h: внутри медленно едет, чтобы за сцену показать снимок почти целиком — широкий вбок, высокий вниз */
function pane(im,w,h,i=0){const s=Math.max(w/im.width,h/im.height)*1.01,dw=im.width*s,dh=im.height*s,[c,x]=cv(dw,dh);x.imageSmoothingQuality='high';x.drawImage(im,0,0,c.width,c.height);const sx=Math.min(dw-w,w*.5),sy=Math.min(dh-h,h*.22);
  return (g,X,Y,p,z=1)=>{const k=z*(1+.03*p),e=i%2?.5-p:p-.5;g.save();g.beginPath();g.rect(X,Y,w,h);g.clip();g.translate(X+w/2,Y+h/2);g.scale(k,k);g.drawImage(c,-dw/2-e*sx,-dh/2-(p-.5)*sy);g.restore()}}
/* Надпись в полосе высотой h под фото: сначала одной строкой, длинная — двумя помельче */
function fit(t,w,F,wt,size,h,o,k=.62){const one=Math.round(size*k);return block(t,w-12,F,wt,size,one,1).cut?label(t,w,F,wt,Math.floor((h-12)/2.32),26,2,o):label(t,w,F,wt,size,one,1,o)}
/* Подпись к фото: мелкая строка и крупное значение, вместе не выше h */
function note(l,v,w,h,F,size,ink,sub,LF){const a=l?label(l,w,LF||F,700,40,26,1,{ink:sub}):null,q=fit(v,w,F,800,size,h-(a?a.height-10:0),{ink}),[c,x]=cv(Math.max(q.width,a?a.width:0),q.height+(a?a.height-10:0));if(a)x.drawImage(a,0,0);x.drawImage(q,0,a?a.height-10:0);return c}
/* Блик света один раз проходит по кадру */
function glint(g,e){if(e<=0||e>=1)return;const X=-900+e*2900,q=g.createLinearGradient(X,0,X+700,260);q.addColorStop(0,'rgba(255,246,230,0)');q.addColorStop(.5,`rgba(255,246,230,${.3*Math.sin(e*Math.PI)})`);q.addColorStop(1,'rgba(255,246,230,0)');g.save();g.globalCompositeOperation='lighter';g.fillStyle=q;g.fillRect(0,0,W,H);g.restore()}

/* ===== 6. Глянец: развороты журнала, фото открывается шторкой, крупная антиква ===== */
function gloss(D,n,beat){const BG='#ece7df',INK='#1c1a19',AC='#7a2431',SO='rgba(28,26,25,.62)';
  const S={H:CO,T:MO,ask:'Приезжайте посмотреть',bg:BG,ink:INK,soft:SO,card:AC,hi:'#fff',btn:INK,btnInk:BG};
  const total=String(Math.max(1,n-1)).padStart(2,'0'),two=i=>String(i).padStart(2,'0');
  const sc=[{b:5,img:0,make:(im,s)=>{const k=track(D.badge,W-240,ML,800,36,AC,.4),h=fit(D.head,W-110,CO,800,112,270,{ink:INK,center:1},.72),w=D.where&&track(D.where,W-200,ML,800,38,SO,.2),c=D.price&&label(D.price,W-160,CO,800,150,60,1,{ink:AC,center:1}),b=bunny(D,230);
    const y0=1490-(c?c.height:0)-(w?w.height+10:0)-20-h.height-k.height,T0=y0-34,p=pane(im,W-120,T0-60,0),mid=(g,q,y)=>g.drawImage(q,W/2-q.width/2,y);return (g,t,d)=>{g.fillStyle=BG;g.fillRect(0,0,W,H);p(g,60,60,Math.max(0,t-HOLD)/(d-HOLD));let y=y0;mid(g,k,y);y+=k.height+4;mid(g,h,y);y+=h.height+6;if(w){mid(g,w,y);y+=w.height+4}if(c)mid(g,c,y);
      if(b)b.draw(g,W/2-b.w/2,1770,{t:Math.max(0,t-HOLD),beat:beat*2,amp:.04})}}}];
  for(let i=1;i<n;i++)sc.push({b:6,img:i,tr:'page',make:(im,s)=>{const f=D.facts[i-1],k=(i-1)%3,no=track(two(i)+' / '+total,400,ML,500,32,SO,.2),l=f&&track(f.l,800,ML,800,34,AC,.24);
    const v=f&&fit(f.v,k===0?640:W-160,CO,800,k===0?110:120,k===0?170:180,{ink:INK}),full=k===2,B=full?[0,0,W,1250]:k===0?[0,200,1010,1060]:[60,520,1020,1020],p=pane(im,B[2],B[3],i),det=k===0?pane(im,290,290,i+1):null;
    return (g,t,d)=>{const T=t-.12,o=ex(T/1),pr=t/d;g.fillStyle=BG;g.fillRect(0,0,W,H);
      g.save();g.beginPath();if(full)g.rect(0,B[3]*(1-o)/2,W,B[3]*o);else if(k===0)g.rect(B[0],B[1],B[2]*o,B[3]);else g.rect(B[0],B[1]+B[3]*(1-o),B[2],B[3]*o);g.clip();p(g,B[0],B[1],pr,1.22-.22*o);g.restore();
      /* деталь того же снимка крупнее, в белой рамке */
      if(det){const q=ex((T-.45)/.9);if(q>0){g.save();g.beginPath();g.rect(730,1190+310*(1-q),310,310*q);g.clip();g.fillStyle=BG;g.fillRect(730,1190,310,310);det(g,740,1200,pr,1.7);g.restore()}}
      const X=80,y0=full?1276:k===0?1290:220;if(!full){g.fillStyle='rgba(28,26,25,.35)';g.fillRect(X,172,(W-160)*exo(T/1.2),2);rise(g,no,X,110,exo((T-.1)/.8))}
      if(f){const yy=y0;rise(g,l,X-2,yy,exo((T-.45)/.9));rise(g,v,X-6,yy+l.height+2,exo((T-.58)/1))}}}});
  /* разворот с характеристиками: строки прочерчиваются одна за другой */
  sc.push({b:8,img:0,tr:'page',make:im=>{const p=pane(im,W,720,0),h=fit(D.head,W-160,CO,800,100,190,{ink:INK}),w=D.where&&track(D.where,W-160,ML,500,32,SO,.18),R=D.facts.filter(f=>f.v.length<25).slice(0,3).map(f=>[track(f.l,360,ML,500,28,SO,.14),label(f.v,W-160-400,CO,800,58,32,1,{ink:INK})]),c=D.price&&label(D.price,W-160,CO,800,136,60,1,{ink:AC});
    return (g,t,d)=>{const T=t-.3;g.fillStyle=BG;g.fillRect(0,0,W,H);p(g,0,0,t/d,1.15-.15*exo(T/1.4));let y=750;rise(g,h,74,y,exo(T/.9));y+=h.height+4;if(w){rise(g,w,80,y,exo((T-.15)/.9));y+=w.height+22}
      R.forEach(([a,b],i)=>{const e=exo((T-.35-i*.14)/.9);g.fillStyle='rgba(28,26,25,.3)';g.fillRect(80,y,(W-160)*e,2);rise(g,a,80,y+28,e);rise(g,b,W-80-b.width,y+12,e);y+=92});if(c){g.fillStyle='rgba(28,26,25,.3)';g.fillRect(80,y,(W-160)*exo((T-.9)/.9),2);rise(g,c,74,y+18,exo((T-1)/1))}}}},
    {b:7,img:null,tr:'page',make:()=>finale(D,S,beat*2,400)});return sc}

/* ===== 7. Премьера: въезд в кадр сквозь цифру, фото раскрываются створками и полосами ===== */
function prime(D,n,beat){const BG='#f3f1ec',INK='#12323a',LT='#fff',PH=1290;
  const S={H:ML,T:MO,ask:'Хотите увидеть вживую?',bg:INK,ink:BG,soft:'rgba(243,241,236,.75)',card:'rgba(255,255,255,.1)',hi:BG,btn:BG,btnInk:INK};
  const cap=f=>{if(!f)return null;const l=track(f.l,W-200,ML,500,34,'rgba(255,255,255,.85)',.28),v=fit(f.v,W-160,ML,500,96,126,{ink:LT});return (g,t,end)=>{const y=PH+88,q=t>end-.55?1+ex((t-end+.55)/.5):0,e=k=>q||exo((t-k)/1);g.fillStyle=LT;g.fillRect(80,y-26,W*.32*(q?2-q:exo((t-.6)/1.1)),3);rise(g,l,78,y-26-l.height,e(.7));rise(g,v,74,y,e(.82))}};
  const sc=[{b:4,img:0,make:(im,s)=>{const k=track(D.badge,W-300,ML,800,34,LT,.34),h=fit(D.head,W-140,ML,500,104,250,{ink:LT},.7),b=bunny(D,230),w=D.where&&track(D.where,W-160-(b?b.w+30:0),ML,800,38,LT,.16),c=D.price&&label(D.price,W-160-(b?b.w+30:0),ML,800,118,50,1,{ink:INK,bg:BG,pad:34,r:0}),y0=1480-(c?c.height+34:0)-(w?w.height+14:0)-h.height,T0=y0-70-k.height,p=pane(im,W,T0,0);
    return (g,t,d)=>{p(g,0,0,Math.max(0,t-HOLD)/(d-HOLD));g.fillStyle=INK;g.fillRect(0,T0,W,H);let y=y0;g.fillStyle=LT;g.fillRect(80,y-34,W-160,3);g.drawImage(k,78,y-46-k.height);g.drawImage(h,74,y);y+=h.height+8;if(w){g.drawImage(w,78,y);y+=w.height+28}if(c)g.drawImage(c,78,y);if(b)b.draw(g,W-80-b.w,1482,{t:Math.max(0,t-HOLD),beat:beat*2,amp:.05})}}}];
  /* огромное значение вырезано в светлом листе, за ним фото; камера проходит сквозь него */
  const key=D.facts.find(f=>f.v.length<=8)||{v:D.head.split(/[\s,-]/).pop(),l:'Смотрите'};
  sc.push({b:6,img:Math.min(1,n-1),tr:'doors',make:im=>{const p=shot(im,1,.5),t0=caps(key.v),B=block(t0,W-110,MO,800,520,90,1),l=track(key.l,W-240,ML,500,40,INK,.34),[c,x]=cv(W,H);
    /* точка входа: середина самой толстой части первой буквы, найденная по пикселям */
    probe.font=B.f;const tw=probe.measureText(t0).width,[q,z]=cv(tw+20,B.s*1.2);z.font=B.f;z.textBaseline='middle';z.fillText(t0,10,B.s*.6);let fx=q.width/2,fy=B.s*.6;{const A=z.getImageData(0,0,q.width,q.height).data;let best=0;for(let Y=4;Y<q.height;Y+=6)for(let X=4;X<q.width;X+=6){if(A[(Y*q.width+X)*4+3]<200)continue;let r=1;const on=(a,b)=>a>=0&&b>=0&&a<q.width&&b<q.height&&A[(b*q.width+a)*4+3]>200;while(r<90&&on(X+r,Y)&&on(X-r,Y)&&on(X,Y+r)&&on(X,Y-r))r+=2;if(r>best){best=r;fx=X;fy=Y}}}
    const cx=(W-tw)/2-10+fx,cy=900-B.s*.6+fy;
    return (g,t,d)=>{const e=cl((t-1.3)/1.5),k=Math.pow(90,e*e*(3-2*e)),pp=t/d;p.draw(g,pp,1.04);if(k<88){x.globalCompositeOperation='source-over';x.fillStyle=BG;x.fillRect(0,0,W,H);x.globalCompositeOperation='destination-out';const m=ex(e);x.save();x.translate(cx+(W/2-cx)*m,cy+(H/2-cy)*m);x.scale(k,k);x.translate(-cx,-cy);x.font=B.f;x.textBaseline='middle';x.fillText(t0,(W-tw)/2,900);x.restore();g.globalAlpha=1-cl((e-.82)/.18);g.drawImage(c,0,0);g.globalAlpha=1;
      put(g,l,W/2-l.width/2,900+B.s*.55+20,(1-cl(e/.18))*cl((t-.5)/.5))}glint(g,(t-2.7)/1.1)}}});
  for(let i=2,f=0;i<n;i++){while(D.facts[f]===key)f++;const F=D.facts[f++];sc.push({b:5,img:i,tr:i%2?'doors':'strips',make:(im,s)=>{const p=F?pane(im,W,PH,i):null,q=F?null:shot(im,i,.6),c=cap(F);return (g,t,d)=>{const z=1+.1*(1-exo(t/1.8));if(p){p(g,0,0,t/d,z);g.fillStyle=INK;g.fillRect(0,PH,W,H)}else q.draw(g,t/d,z);glint(g,(t-.9)/1.2);if(c)c(g,t,s.d)}}})}
  /* цена: цифры прокручиваются барабаном */
  sc.push({b:7,img:0,tr:'strips',make:im=>{const ph=800,p=pane(im,W,ph,0),P=D.price,h=fit(D.head,W-160,ML,500,84,160,{ink:LT}),w=D.where&&track(D.where,W-160,ML,800,38,'rgba(255,255,255,.85)',.18),R=fresh(D.facts,D.head,D.where).map(f=>f.l==='Состояние'?f.l+': '+f.v.toLowerCase():f.v).filter(v=>v.length<31).slice(0,2).map(v=>label(v,W-160,ML,500,48,30,1,{ink:LT})),B=P&&block(P,W-160,MO,800,150,54,1);let ws=[];if(P){probe.font=B.f;const dg=probe.measureText('0').width;ws=[...P].map(c=>/\d/.test(c)?dg:probe.measureText(c).width);const sum=ws.reduce((a,b)=>a+b,0),k=Math.min(1,(W-150)/sum);ws=ws.map(x=>x*k)}
    return (g,t,d)=>{p(g,0,0,t/d);g.fillStyle=INK;g.fillRect(0,ph,W,H);let y=ph+34;rise(g,h,74,y,exo((t-.5)/1));y+=h.height+12;if(w){rise(g,w,78,y,exo((t-.62)/1));y+=w.height+26}
      R.forEach((r,i)=>{const e=exo((t-.75-i*.12)/1);g.fillStyle='rgba(255,255,255,.4)';g.fillRect(80,y,(W-160)*e,2);rise(g,r,74,y+10,e);y+=r.height+20});
      if(P){y+=8;const hh=B.s*1.25;g.save();g.beginPath();g.rect(0,y,W,hh);g.clip();g.font=B.f;g.fillStyle=LT;g.textBaseline='middle';let X=76;[...P].forEach((ch,i)=>{const e=exo((t-.9-i*.05)/1.7);if(/\d/.test(ch)){g.textAlign='center';const M=X+ws[i]/2,at=(+ch+10)*e,lo=Math.floor(at),fr=at-lo;g.fillText(String(lo%10),M,y+hh/2-fr*hh);g.fillText(String((lo+1)%10),M,y+hh/2+(1-fr)*hh);g.textAlign='left'}else g.fillText(ch,X,y+hh/2+(1-e)*hh);X+=ws[i]});g.restore()}}}},
    {b:6,img:null,tr:'doors',make:()=>finale(D,S,beat*2,400)});return sc}

/* Мелодии: F — длина такта в кадрах AAC (1024 отсчёта, 44,1 кГц). Такт равен целому числу кадров,
   поэтому части мелодии стыкуются точно в долю. В файле 16 тактов и ещё один с концовкой */
export const TRACKS={sunny:99,funk:94,neon:99,piano:123,lounge:89,jazz:103,bossa:92,premiere:115,lofi:126,tropic:96,alatoo:92,bunnymarch:89,spy:103,bigcity:112,party:86};
const BARS=16,barLen=k=>TRACKS[k]*1024/44100;
/* mus — мелодия, подобранная к монтажу */
export const MONTAGES={dynamic:{f:dynamic,mus:'funk',max:8},cinema:{f:cinema,mus:'piano',max:6},host:{f:host,mus:'bunnymarch',max:7},guess:{f:guess,mus:'party',max:6},album:{f:album,mus:'sunny',max:8},gloss:{f:gloss,mus:'lounge',max:6,ft:[CO(400,60),ML(500,60),ML(800,60)]},prime:{f:prime,mus:'premiere',max:7,ft:[ML(500,60),ML(800,60)]},
  ...more({W,H,LOW,SAFE,cl,out3,io,back,ex,exo,MO,PL,NU,FF,cv,rr,block,label,put,shot,shade,pane,finale,poster,place,fresh,fit,note})};
for(const [k,m] of Object.entries({detective:'spy',lift:'bossa',chat:'lofi',news:'bigcity',receipt:'jazz',reasons:'neon',day:'tropic'}))MONTAGES[k].mus=m;
const TR={cut:0,whip:.3,zoom:.28,slide:.4,flash:.3,fade:1.1,dip:1,page:.95,doors:1,strips:1.1};
/* Переход: старый кадр a, новый b, доля e */
function mixIn(g,kind,e,a,b){const k=io(e);
  if(kind==='page'){const q=ex(e);g.save();g.translate(0,-H*.35*q);a();g.restore();g.fillStyle=`rgba(0,0,0,${.35*q})`;g.fillRect(0,0,W,H);g.save();g.beginPath();g.rect(0,H*(1-q),W,H*q);g.clip();g.translate(0,H*.35*(1-q));b(g);g.restore()}
  else if(kind==='doors'||kind==='strips'){const [c,x]=mixIn.c||(mixIn.c=cv(W,H));x.globalAlpha=1;
    if(kind==='doors'){const q=ex(e),z=1.18-.18*q;g.save();g.translate(W/2*(1-z),H/2*(1-z));g.scale(z,z);b(g);g.restore();a(x);const s=Math.round(W/2*q);g.drawImage(c,0,0,W/2,H,-s,0,W/2,H);g.drawImage(c,W/2,0,W/2,H,W/2+s,0,W/2,H)}
    else{a();b(x);const N=5,w=W/N;for(let i=0;i<N;i++){const q=ex((e*1.5-i*.125)),up=i%2?-1:1;if(q>0)g.drawImage(c,i*w,0,w,H,i*w,up*H*(1-q),w,H)}}}
  else if(kind==='fade'){a();g.save();g.globalAlpha=1;const [c,x]=mixIn.c||(mixIn.c=cv(W,H));b(x);g.globalAlpha=k;g.drawImage(c,0,0);g.restore()}
  /* через цвет финала: два текстовых экрана не накладываются */
  else if(kind==='dip'){if(e<.4)a();else b(g);g.fillStyle='#17604a';g.globalAlpha=e<.4?io(e/.4):1-io((e-.4)/.6);g.fillRect(0,0,W,H);g.globalAlpha=1}
  else if(kind==='zoom'){if(e<.5){const s=1+k*.7;g.save();g.translate(W/2*(1-s),H/2*(1-s));g.scale(s,s);a();g.restore()}else{const s=1+(1-k)*.35;g.save();g.translate(W/2*(1-s),H/2*(1-s));g.scale(s,s);b(g);g.restore()}}
  else if(kind==='flash'){b(g);g.fillStyle=`rgba(255,255,255,${.9*(1-out3(e))})`;g.fillRect(0,0,W,H)}
  else{const q=out3(e),y=kind==='slide',at=(X,Y,f)=>{g.save();g.translate(X,Y);g.beginPath();g.rect(0,0,W,H);g.clip();f(g);g.restore()};/* фото шире кадра: без обрезки оно заходит на соседнюю сцену */at(y?0:-W*q,y?-H*q:0,()=>a());at(y?0:W*(1-q),y?H*(1-q):0,b)}}
/* Сцены готовятся по одной и сразу освобождаются: у iPhone мало памяти под холсты */
export async function film(D,key,photos,mus){const M=MONTAGES[key];if(!TRACKS[mus])mus=M.mus;{const t=JSON.stringify([D.facts,D.head,D.where,D.price,D.old,D.badge,D.agent]);const T=t+t.toUpperCase()+'0123456789/·№ ЧТО ВЫ ПОЛУЧАЕТЕ ИТОГО Улика Ваша остановка Приезжайте посмотреть Смотрите Хотите увидеть вживую?';await Promise.race([Promise.all([digits(),...[MO(700,60),MO(800,60),PL(700,60),NU(800,60),NU(900,60),...(M.ft||[])].map(f=>document.fonts.load(f,T))]),new Promise(r=>setTimeout(r,4000))]).catch(()=>{})}
  const beat=barLen(mus)/4,n=Math.min(photos.length,M.max),sc=M.f(D,Math.max(1,n),beat);let at=0;
  /* целое число тактов: концовка мелодии приходится на финальный кадр */sc[sc.length-1].b+=(4-sc.reduce((q,s)=>q+s.b,0)%4)%4;sc.forEach((s,i)=>{s.at=at;s.d=s.b*beat;at+=s.d;/* D — сколько сцена видна вместе с уходом: движение фото не замирает во время перехода */s.D=s.d+(sc[i+1]?TR[sc[i+1].tr||'cut']:0)});
  const imgs=new Map(),live=new Map(),image=i=>{if(!imgs.has(i))imgs.set(i,photos[i]());return imgs.get(i)};
  const get=async i=>{if(!live.has(i)){const s=sc[i];live.set(i,s.make(s.img==null?null:await image(Math.min(s.img,Math.max(0,n-1))),s))}return live.get(i)};
  return {dur:at,sc,mus,bars:Math.round(sc.reduce((q,s)=>q+s.b,0)/4),async frame(g,t){let i=sc.length-1;while(i&&sc[i].at>t+1e-6)i--;const s=sc[i],lt=t-s.at,T=i?TR[s.tr||'cut']:0,b=await get(i);
    if(T&&lt<T){const p=sc[i-1],a=await get(i-1);mixIn(g,s.tr,lt/T,x=>a(x||g,p.d+lt,p.D),x=>b(x,lt,s.D))}else b(g,lt,s.D);
    if(lt>=T)for(const k of live.keys())if(k<i)live.delete(k);
    /* снимок больше не нужен ни одной сцене — закрываем */
    if(lt>=T)for(const [k,v] of imgs)if(!sc.slice(i).some(q=>q.img===k)){imgs.delete(k);v.then(b=>b&&b.close&&b.close()).catch(()=>{})}},
    end(){for(const v of imgs.values())v.then(b=>b&&b.close&&b.close()).catch(()=>{});imgs.clear();live.clear()}}}
export async function supported(){try{return typeof VideoEncoder==='function'&&await canEncodeVideo('avc',{width:W,height:H,bitrate:BITRATE})}catch(e){return false}}
/* photos — функции, каждая отдаёт ImageBitmap; stop() — прервать; max — предел размера файла в байтах */
/* Какие такты мелодии звучат: начало, затем два последних такта и концовка. Так фраза всегда договорена */
export function bars(n){const m=n-1,L=[];for(let i=0;i<m;i++)L.push(m>4&&m%8&&i>=m-2?BARS-(m-i):i%BARS);return [...L,BARS]}
export async function render(D,key,photos,{track,music,onProgress,stop,max=0}={}){const P=await film(D,key,photos,track),[c,g]=cv(W,H);let o=null;
  try{o=new Output({format:new Mp4OutputFormat({fastStart:'in-memory'}),target:new BufferTarget()});
    const v=new CanvasSource(c,{codec:'avc',bitrate:max?Math.min(BITRATE,Math.floor(max*7.2/P.dur)-130000):BITRATE,keyFrameInterval:2});o.addVideoTrack(v,{frameRate:FPS});
    let a=null,tr=null;if(music){tr=await new Input({source:new BlobSource(music),formats:[MP4]}).getPrimaryAudioTrack();a=new EncodedAudioPacketSource('aac');o.addAudioTrack(a)}
    await o.start();
    if(a){const meta={decoderConfig:await tr.getDecoderConfig()},all=[],F=TRACKS[P.mus],d=1024/44100;for await(const p of new EncodedPacketSink(tr).packets())all.push(p);
      /* первый пакет у AAC служебный (разгон кодека): пакет такта b стоит на месте b*F */
      let k=0;for(const b of bars(P.bars))for(let i=0;i<F;i++){const p=all[b*F+i];if(p){await a.add(p.clone({timestamp:k*d,duration:d}),meta)}k++}a.close()}
    const n=Math.round(P.dur*FPS);for(let i=0;i<n;i++){if(stop&&stop())throw new Error('stopped');await P.frame(g,i/FPS);await v.add(i/FPS,1/FPS);if(i%10===0){onProgress&&onProgress(i/n);await new Promise(r=>setTimeout(r))}}
    await o.finalize();return new Blob([o.target.buffer],{type:'video/mp4'})}
  catch(e){try{o&&o.state==='started'&&await o.cancel()}catch(x){}throw e}
  finally{P.end();c.width=c.height=0}}
