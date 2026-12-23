/* Ролик об объекте для Shorts, Reels и статусов: 1080x1920, H.264, собирается на телефоне из фото объекта.
   Четырнадцать монтажей (ещё семь в more.js), склейки попадают в доли музыки. Данные (тексты, обложка, зайчик) передаёт index.html. */
import {Output,Mp4OutputFormat,BufferTarget,CanvasSource,EncodedAudioPacketSource,EncodedPacketSink,Input,BlobSource,MP4,canEncodeVideo} from './mediabunny.js';
import more from './more.js?v=3';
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
   o: F, up, ink, bg, on, tag, tagInk, badge, head, sub, old (старая цена, зачёркнута над новой), price, say (реплика вместо плашки), over */
const HOLD=1;
function poster(D,im,s,beat,o){const p=shot(im,0,.5),b=o.b||bunny(D,o.h||400),deco=o.deco&&o.deco(im),low=shade([[0,.25],[.2,.05],[.36,.12],[.55,.62],[.78,.82],[1,.86]]),X=70,w=W-X*2,up=t=>o.up?caps(t):String(t),lay=[];
  const add=(c,gap)=>c&&lay.push([c,gap]),pw=b?w-b.w-30:w;
  if(o.badge)add(label(up(o.badge),w,o.T,800,48,30,1,{ink:o.tagInk,bg:o.tag,pad:28,r:o.r}),18);
  add(label(up(o.head),w,o.F,800,o.size||140,64,3,{ink:o.ink,glow:1}),4);if(o.sub)add(place(o.sub,b&&o.price&&!o.over?pw:w,o.T,700,54,34,2,{ink:o.ink,glow:1}),24);
  const plate=o.price&&label(o.price,pw,o.T,800,120,44,1,{ink:o.on,bg:o.bg,pad:36,r:o.r});
  /* старая цена стоит прямо над новой */const was=o.old&&plate?label(o.old,pw,o.T,800,70,34,1,{ink:o.ink,glow:1,strike:'#ff4b3e'}):null,wh=was?was.height+2:0;
  const foot=1480,ph=Math.max(plate?plate.height+wh:0,b?b.h*(plate?.8:1.12):0);let y=foot-ph-lay.reduce((q,[c,g])=>q+c.height+g,0);const at=lay.map(([c,g])=>{const q=Math.round(y);y+=c.height+g;return [c,q]});
  return (g,t,d)=>{const m=Math.max(0,t-HOLD),out=o.fade?cl((s.d-t)/.45):1;p.draw(g,m/(d-HOLD),1.03);low(g);if(deco)deco(g);if(o.over)o.over(g,s.at+t);
    for(const [c,Y] of at)put(g,c,X-(c===at[at.length-1][0]?6:0),Y,out);if(was)put(g,was,X-2,foot-plate.height-wh,out);if(plate)put(g,plate,X,foot-plate.height,out,1+.03*Math.max(0,Math.sin(m/beat*Math.PI)),0,.5);
    if(b&&!o.over)b.draw(g,W-X-b.w+10,foot,{t:m,beat,amp:.08})}}

/* ===== 1. Динамичный: крючок с ценой, быстрая нарезка, фото под удары ===== */
function dynamic(D,n,beat){const Y='#ffd84a',K='#101418',low=shade([[0,.5],[.2,.05],[.42,0],[.6,.3],[1,.8]]);
  const S={H:MO,T:MO,up:1,ask:'ХОТИТЕ ПОСМОТРЕТЬ?',bg:Y,ink:K,soft:'rgba(16,20,24,.75)',card:K,hi:Y,btn:K,btnInk:Y};
  const sc=[{b:4,img:0,make:(im,s)=>poster(D,im,s,beat,{F:MO,T:MO,up:1,ink:'#fff',bg:Y,on:K,tag:'#e5322d',tagInk:'#fff',r:22,badge:D.badge,head:D.head,sub:D.where,price:D.price})}];
  /* нарезка: по одной доле на кадр, если фото хватает */
  if(n>=5)for(let i=1;i<=4;i++)sc.push({b:1,img:i===4?0:n-i,make:im=>{const p=shot(im,i,.35);return (g,t,d)=>p.draw(g,t/d,1.02+.14*(1-out3(t/.3)))},tr:'cut'});
  for(let i=1;i<n;i++)sc.push({b:4,img:i,tr:i%2?'whip':'zoom',make:im=>{const p=shot(im,i,1),f=D.facts[i-1],b=i%2?bunny(D,190):null;let v=null,l=null;
    if(f){v=label(caps(f.v),SAFE-64,MO,800,96,48,2,{ink:K,bg:Y,pad:34});l=label(f.l,SAFE-64,MO,800,44,30,1,{ink:'#fff',glow:1})}
    const y0=LOW-(v?v.height+(l?l.height:0):0)-40;
    return (g,t,d)=>{p.draw(g,t/d,1+.1*(1-out3(t/.45)));if(!v)return;low(g);const e=back((t-.22)/.3);
      if(b&&t>.5){const q=back((t-.5)/.35);b.draw(g,Math.max(64+v.width-b.w-24,64+l.width+16),y0+l.height+10+(1-q)*90,{t:t-.5,beat,a:(t-.5)/.1})}
      if(t>.22){put(g,l,64,y0,(t-.22)/.15);put(g,v,64,y0+l.height+4,(t-.22)/.08,.7+.3*e,0,.5)}}}});
  sc.push({b:6,img:0,tr:'flash',make:im=>offer(D,'bright',im,beat)},{b:6,img:null,tr:'whip',make:()=>finale(D,S,beat,560)});return sc}

/* ===== 2. Кино: медленно, засечки, тонкая рамка =====
   Рамка, зайчик и место надписи одни и те же во всех кадрах, поэтому при наплыве меняется только фото.
   Надпись гаснет до наплыва: две надписи никогда не накладываются. */
function cinema(D,n,beat){const C='#fffaec',GO='#ffd98a',veil=shade([[0,.42],[.2,.06],[.5,.06],[.68,.55],[1,.86]]),X=92,TOP=1250,TW=W-X-250;
  const S={H:PL,T:MO,ask:'Приезжайте посмотреть',bg:'#17604a',ink:'#fbf5e6',soft:'rgba(251,245,230,.8)',card:'#0b3024',hi:'#f2b84b',btn:'#f2b84b',btnInk:'#0b3024'};
  const b=bunny(D,200),deco=(g,T)=>{veil(g);g.globalAlpha=.8;g.strokeStyle=C;g.lineWidth=3;g.strokeRect(44,250,W-88,H-580);g.globalAlpha=1;if(b)b.draw(g,W-62-b.w-24,H-326,{t:T,beat:beat*2,amp:.04})};
  /* строка-подпись, черта, крупное значение: всегда от одной и той же высоты */
  const cap=(small,big,size,lead)=>{const l=small?label(small,TW,MO,700,lead||42,28,1,{ink:GO,glow:1}):null,v=label(big,TW,PL,700,size,52,2,{ink:C,glow:1});
    return (g,t,t0,end)=>{const o=cl((end-t)/.45),e=out3((t-t0)/.9);if(l)put(g,l,X,TOP-l.height,Math.min(o,cl((t-t0)/.6)));g.globalAlpha=Math.min(o,cl((t-t0)/.4));g.fillStyle=GO;g.fillRect(X+6,TOP+10,120*e,4);g.globalAlpha=1;put(g,v,X,TOP+28+(1-e)*18,Math.min(o,cl((t-t0-.12)/.6)))}};
  const sc=[{b:6,img:0,make:(im,s)=>poster(D,im,s,beat*2,{F:PL,T:MO,ink:C,bg:GO,on:'#0b3024',tag:'#17604a',tagInk:C,r:8,badge:D.badge,head:D.head,sub:D.where,price:D.price,over:deco,fade:1})}];
  for(let i=1;i<n;i++)sc.push({b:6,img:i,tr:'fade',make:(im,s)=>{const p=shot(im,0,.55),f=D.facts[i-1],c=f&&cap(f.l,f.v,96);return (g,t,d)=>{p.draw(g,t/d,1.03);deco(g,s.at+t);if(c)c(g,t,.85,s.d)}}});
  sc.push({b:7,img:0,tr:'fade',make:im=>offer(D,'mag',im,beat*2,{pop:0})},{b:7,img:null,tr:'dip',make:()=>finale(D,S,beat*2,480)});return sc}

/* ===== 3. Зайчик-ведущий: показывает объект и говорит репликами ===== */
function host(D,n,beat){const IN='#57434a',RO='#d14d66',soft=shade([[0,.12],[.3,0],[.6,0],[1,.35]]);
  const S={H:NU,T:NU,ask:'Хотите посмотреть?',bg:'#fbdde1',ink:IN,soft:'rgba(87,67,74,.8)',card:IN,hi:'#ffc9d1',btn:RO,btnInk:'#fff'};
  /* реплика в облачке с хвостиком к зайчику */
  const say=(t,hi)=>{const p=44,B=block(t,W-128-p*2,NU,900,74,42,3),h=B.lh*B.L.length+p*1.5,w=B.w+p*2,[c,x]=cv(w+40,h+70);x.shadowColor='rgba(60,30,38,.28)';x.shadowBlur=26;x.shadowOffsetY=8;x.fillStyle='#fff';rr(x,20,14,w,h,48);x.fill();x.shadowColor='transparent';
    if(D.bun){x.beginPath();x.moveTo(110,h+8);x.quadraticCurveTo(116,h+44,84,h+64);x.quadraticCurveTo(160,h+50,184,h+8);x.fill()}x.font=B.f;x.fillStyle=hi?RO:IN;x.textBaseline='middle';B.L.forEach((l,i)=>x.fillText(l,20+p,14+p*.75+B.lh*(i+.54)));return c};
  /* без зайчика реплика остаётся обычной подписью */
  const talk=(im,i,text,o={})=>{const p=shot(im,i,1),b=bunny(D,o.h||470),c=say(text,o.hi),by=LOW+130,cy=(b?by-b.h:LOW)-c.height-14;
    return (g,t,d)=>{p.draw(g,t/d,1+.07*(1-out3(t/.5)));soft(g);const t0=o.first?0:.12;if(b){const e=o.first?1:back((t-t0)/.35);b.draw(g,70,by+(1-e)*620,{t:Math.max(0,t-.3),beat,amp:.08})}
      const q=o.first?1:back((t-t0-.2)/.3);if(o.first||t>t0+.2)put(g,c,54,cy,o.first?1:(t-t0-.2)/.08,.5+.5*q,.12,1)}};
  const sc=[{b:5,img:0,make:(im,s)=>poster(D,im,s,beat,{F:NU,T:NU,ink:'#fff',bg:'#fff',on:RO,tag:RO,tagInk:'#fff',r:44,badge:D.hello,head:D.head,sub:D.where,price:D.price,h:500})}];
  for(let i=1;i<n;i++)sc.push({b:4,img:i,tr:'slide',make:im=>{const f=D.facts[i-1];return talk(im,i,f?f.say:['Смотрите сами','И это ещё не всё','Ближе к деталям','Ещё один ракурс'][(i-1-D.facts.length)%4])}});
  sc.push({b:6,img:0,tr:'slide',make:im=>offer(D,'pastel',im,beat)},{b:6,img:null,tr:'slide',make:()=>finale(D,S,beat,560)});return sc}

/* ===== 4. Угадайте цену: факты как подсказки, в конце цена ===== */
function guess(D,n,beat){const K='#1d1b3a',Y='#ffd84a',RO='#ff5f6d',low=shade([[0,.6],[.32,.52],[.46,0],[.6,.25],[1,.8]]),dark=shade([[0,.8],[1,.8]]),P=D.price;
  const S={H:MO,T:MO,up:1,ask:'ХОТИТЕ ПОСМОТРЕТЬ?',bg:K,ink:'#fff',soft:'rgba(255,255,255,.8)',card:'#2f2b5c',hi:Y,btn:Y,btnInk:K};
  /* ценник с закрытыми цифрами висит внизу до самой развязки */
  const b=bunny(D,250),tag=P?label(P.replace(/\d/g,'?'),SAFE-64-(b?b.w+30:0),MO,800,100,52,1,{ink:K,bg:Y,pad:38,r:34}):null,ty=tag?LOW-tag.height:LOW;
  const foot=(g,T)=>{if(tag)put(g,tag,64,ty,1,1+.025*Math.max(0,Math.sin(T/beat*Math.PI)),0,.5);if(b)b.draw(g,tag?64+tag.width+20:64,LOW,{t:T,beat,amp:.07})};
  const pill=t=>label(t,W-128,MO,800,44,28,1,{ink:'#fff',bg:RO,pad:30,r:40});
  const sc=[{b:4,img:0,make:(im,s)=>poster(D,im,s,beat,{F:MO,T:MO,up:1,size:168,ink:'#fff',bg:Y,on:K,tag:RO,tagInk:'#fff',r:34,badge:D.head,head:P?'Угадайте цену':'Как вам такой вариант?',sub:D.where,price:P&&P.replace(/\d/g,'?'),h:460})}];
  /* хотя бы две подсказки, даже если фото одно */const N=Math.max(n,Math.min(D.facts.length,2)+1);for(let i=1;i<N;i++)sc.push({b:4,img:i%n,tr:i%2?'slide':'zoom',make:(im,s)=>{const p=shot(im,i,1),f=D.facts[i-1],h=f&&pill(P?'Подсказка '+i:f.l),v=f&&label(caps(f.v),W-128,MO,800,108,54,2,{ink:'#fff',glow:1}),l=f&&P?label(f.l,W-128,MO,700,46,30,1,{ink:Y,glow:1}):null;
    return (g,t,d)=>{p.draw(g,t/d,1+.08*(1-out3(t/.45)));low(g);foot(g,s.at+t);if(!f)return;put(g,h,64,250,(t-.12)/.08,.7+.3*back((t-.12)/.3),0,.5);
      if(l)put(g,l,58,268+h.height,(t-.22)/.15);const e=back((t-.27)/.3);put(g,v,58,268+h.height+(l?l.height:0),(t-.27)/.1,.8+.2*e,0,.5)}}});
  /* барабанная дробь: цифры крутятся и останавливаются слева направо */
  if(P)sc.push({b:8,img:0,tr:'whip',make:im=>{const p=shot(im,1,.5),q=label('ВАШ ВАРИАНТ?',W-128,MO,800,92,50,1,{ink:'#fff',center:1}),h=label(D.hook[0],W-128,MO,700,54,34,2,{ink:'#fff',center:1}),B=block(P.replace(/\d/g,'0'),W-140,MO,800,190,70,1),big=bunny(D,460);
    const nd=P.replace(/\D/g,'').length,T0=beat*2,T1=beat*4,ts=i=>T0+(T1-T0)*(i+1)/nd,hs=(i,k)=>{const s=Math.sin(i*k)*43758.5453;return s-Math.floor(s)},R=[...Array(46)].map((_,i)=>[(i*.618)%1,hs(i+1,12.9898),hs(i+1,78.233)]);
    probe.font=B.f;const dg=probe.measureText('0').width,ws=[...P].map(c=>/\d/.test(c)?dg:probe.measureText(c).width),sw=ws.reduce((a,b)=>a+b,0);
    return (g,t,d)=>{p.draw(g,t/d,1.04);dark(g);const won=t>=T1,y=760;put(g,won?h:q,W/2-(won?h:q).width/2,y-250,won?(t-T1)/.2:1);
      let k=0;const cur=[...P].map(ch=>/\d/.test(ch)?(t>=ts(k++)?ch:t<T0?'?':String(Math.floor(t*24+k*7)%10)):ch).join('');
      const e=won?1+.16*(1-out3((t-T1)/.45)):1;g.save();g.translate(W/2,y);g.scale(e,e);g.font=B.f;g.textAlign='center';g.textBaseline='middle';g.fillStyle=won?Y:'#fff';/* пока цифры крутятся, каждая стоит в своей клетке: строка не дрожит */if(won)g.fillText(cur,0,0);else{let X=-sw/2;[...cur].forEach((c,i)=>{g.fillText(c,X+ws[i]/2,0);X+=ws[i]})}g.restore();
      if(big)big.draw(g,W/2-big.w/2,1420,{t,beat:won?beat:beat/2,amp:won?.14:.03});
      if(won){const z=t-T1;R.forEach(([u,v,w],i)=>{const X=W*(.5+(u-.5)*(.1+1.9*out3(z/.9))),Yy=y-100-520*v*out3(z/.5)+620*z*z*(.4+w*.6);if(Yy>H)return;g.save();g.translate(X,Yy);g.rotate(z*(3+w*6)+i);g.fillStyle=[Y,RO,'#7ee0c0','#fff'][i%4];g.fillRect(-13,-7,26,14);g.restore()})}}}});
  sc.push({b:6,img:0,tr:'flash',make:im=>offer(D,'panel',im,beat)},{b:6,img:null,tr:'whip',make:()=>finale(D,S,beat,520)});return sc}

/* ===== 5. Фотоальбом: снимки один за другим ложатся на стол, комната видна почти целиком ===== */
function album(D,n,beat){const BG='#efe3cd',G='#17604a',IN='#3b3428',CW=900,cards=[],ROT=[-.03,.028,-.018,.034,-.026,.02,-.034,.024];
  const S={H:PL,T:MO,ask:'Приезжайте в гости',bg:BG,ink:G,soft:'rgba(59,52,40,.8)',card:G,hi:'#f2b84b',btn:'#f2b84b',btnInk:'#0b3024'};
  const hd=block(D.hook[0],W-156,PL,700,76,54,1).cut?label(D.hook[0],W-144,PL,700,66,44,2,{ink:G}):label(D.hook[0],W-144,PL,700,76,54,1,{ink:G}),b=bunny(D,150),tag=D.hook[1]?label(D.hook[1],SAFE-72-(b?b.w+30:0),MO,800,66,34,1,{ink:'#0b3024',bg:'#f2b84b',pad:34,r:40}):null,cy=250+hd.height+30,PH=Math.min(860,1160-cy),CH=PH+202;
  const table=(g,T)=>{g.fillStyle=BG;g.fillRect(0,0,W,H);put(g,hd,66,250)};
  const foot=(g,T)=>{const y=LOW+30;if(tag)put(g,tag,72,y-tag.height);if(b)b.draw(g,tag?72+tag.width+24:72,y,{t:T,beat,amp:.06})};
  const card=(im,i)=>{const f=D.facts[i-1],p=26,ph=f||!i?PH:PH+150,[c,x]=cv(CW,CH),w=CW-p*2,s=Math.max(w/im.width,ph/im.height);x.fillStyle='#fffdf7';rr(x,0,0,c.width,c.height,14);x.fill();
    x.save();x.beginPath();x.rect(p,p,w,ph);x.clip();x.imageSmoothingQuality='high';x.drawImage(im,p+(w-im.width*s)/2,p+(ph-im.height*s)/2,im.width*s,im.height*s);x.restore();
    const t=f?[f.l,f.v]:['',i?'':'Смотрите, какая находка'];if(t[0]){const l=label(t[0],w-20,MO,700,34,24,1,{ink:'rgba(59,52,40,.7)'});x.drawImage(l,p+8,ph+p+12)}if(t[1]){const v=label(t[1],w-20,PL,700,66,34,1,{ink:IN});x.drawImage(v,p+8,ph+p+(t[0]?56:36))}return c};
  const lay=(g,c,i,dy,z,a)=>{const r=ROT[i%8];g.save();g.globalAlpha=cl(a);g.translate(W/2+(i%2?14:-14),cy+CH/2+dy);g.rotate(r+(z-1)*.25);g.scale(z,z);g.shadowColor='rgba(60,45,20,.35)';g.shadowBlur=30*z;g.shadowOffsetY=10+(z-1)*90;g.drawImage(c,-c.width/2,-c.height/2);g.restore()};
  const sc=[{b:4,img:0,make:(im,s)=>poster(D,im,s,beat,{F:PL,T:MO,ink:'#fffaec',bg:'#fffdf7',on:G,tag:'#f2b84b',tagInk:'#0b3024',r:12,badge:'Смотрите, какая находка',head:D.head,sub:D.where,price:D.price})}];for(let i=0;i<n;i++)sc.push({b:4,img:i,tr:i?'cut':'slide',make:(im,s)=>{cards[i]=card(im,i);delete cards[i-3];return (g,t)=>{table(g);for(let q=Math.max(0,i-2);q<i;q++)if(cards[q])lay(g,cards[q],q,0,1,1);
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
/* Фото в окне w×h: внутри медленно едет и приближается */
function pane(im,w,h,i=0){const s=Math.max(w/im.width,h/im.height)*1.02,dw=im.width*s,dh=im.height*s,[c,x]=cv(dw,dh);x.imageSmoothingQuality='high';x.drawImage(im,0,0,c.width,c.height);const sx=Math.min(dw-w,w*.35);
  return (g,X,Y,p,z=1)=>{const k=z*(1.03+.05*p),q=(i%2?.5-p:p-.5)*sx;g.save();g.beginPath();g.rect(X,Y,w,h);g.clip();g.translate(X+w/2,Y+h/2);g.scale(k,k);g.drawImage(c,-dw/2-q,-dh/2);g.restore()}}
/* Блик света один раз проходит по кадру */
function glint(g,e){if(e<=0||e>=1)return;const X=-900+e*2900,q=g.createLinearGradient(X,0,X+700,260);q.addColorStop(0,'rgba(255,246,230,0)');q.addColorStop(.5,`rgba(255,246,230,${.3*Math.sin(e*Math.PI)})`);q.addColorStop(1,'rgba(255,246,230,0)');g.save();g.globalCompositeOperation='lighter';g.fillStyle=q;g.fillRect(0,0,W,H);g.restore()}

/* ===== 6. Глянец: развороты журнала, фото открывается шторкой, крупная антиква ===== */
function gloss(D,n,beat){const BG='#ece7df',INK='#1c1a19',AC='#7a2431',SO='rgba(28,26,25,.62)';
  const S={H:CO,T:MO,ask:'Приезжайте посмотреть',bg:BG,ink:INK,soft:SO,card:AC,hi:'#fff',btn:INK,btnInk:BG},veil=shade([[0,.5],[.25,.2],[.42,.5],[.7,.62],[1,.72]]);
  const total=String(Math.max(1,n-1)).padStart(2,'0'),two=i=>String(i).padStart(2,'0');
  const sc=[{b:5,img:0,make:(im,s)=>{const p=shot(im,0,.4),k=track(D.badge,W-240,ML,800,40,'#fff',.4),h=label(D.head,W-120,CO,800,170,80,3,{ink:'#fff',center:1}),w=D.where&&track(D.where,W-200,ML,800,40,'#fff',.2),c=D.price&&label(D.price,W-160,CO,800,150,60,1,{ink:'#fff',center:1}),b=bunny(D,210);
    const mid=(g,q,y)=>g.drawImage(q,W/2-q.width/2,y);return (g,t,d)=>{p.draw(g,Math.max(0,t-HOLD)/(d-HOLD),1.03);veil(g);let y=960-h.height/2-60;mid(g,k,y-k.height-24);mid(g,h,y);y+=h.height+26;g.fillStyle='rgba(255,255,255,.8)';g.fillRect(W/2-70,y,140,2);y+=34;if(w){mid(g,w,y);y+=w.height+26}if(c)mid(g,c,y);
      if(b)b.draw(g,W/2-b.w/2,1690,{t:Math.max(0,t-HOLD),beat:beat*2,amp:.04})}}}];
  for(let i=1;i<n;i++)sc.push({b:6,img:i,tr:'page',make:(im,s)=>{const f=D.facts[i-1],k=(i-1)%3,no=track(two(i)+' / '+total,400,ML,500,32,SO,.2),l=f&&track(f.l,800,ML,800,34,k===2?'#fff':AC,.24);
    const v=f&&label(f.v,k===0?590:W-160,CO,800,k===0?120:140,60,2,{ink:k===2?'#fff':INK}),full=k===2,B=full?[0,0,W,H]:k===0?[0,230,900,1010]:[180,620,900,940],p=pane(im,B[2],B[3],i),low=full&&shade([[0,.3],[.2,0],[.5,0],[.75,.55],[1,.75]]),det=k===0?pane(im,330,330,i+1):null;
    return (g,t,d)=>{const T=t-.12,o=ex(T/1),pr=t/d;g.fillStyle=BG;g.fillRect(0,0,W,H);
      g.save();g.beginPath();if(full)g.rect(0,H*(1-o)/2,W,H*o);else if(k===0)g.rect(B[0],B[1],B[2]*o,B[3]);else g.rect(B[0],B[1]+B[3]*(1-o),B[2],B[3]*o);g.clip();p(g,B[0],B[1],pr,1.22-.22*o);if(low)low(g);g.restore();
      /* деталь того же снимка крупнее, в белой рамке */
      if(det){const q=ex((T-.45)/.9);if(q>0){g.save();g.beginPath();g.rect(680,1070+350*(1-q),350,350*q);g.clip();g.fillStyle=BG;g.fillRect(680,1070,350,350);det(g,690,1080,pr,1.9);g.restore()}}
      const X=80,y0=full?1130:k===0?1290:250;if(!full){g.fillStyle='rgba(28,26,25,.35)';g.fillRect(X,190,(W-160)*exo(T/1.2),2);rise(g,no,X,125,exo((T-.1)/.8))}
      if(f){const yy=full&&v?1470-v.height-l.height:y0;rise(g,l,X-2,yy,exo((T-.45)/.9));rise(g,v,X-6,yy+l.height+2,exo((T-.58)/1))}}}});
  /* разворот с характеристиками: строки прочерчиваются одна за другой */
  sc.push({b:8,img:0,tr:'page',make:im=>{const p=pane(im,W,540,0),h=label(D.head,W-160,CO,800,120,64,2,{ink:INK}),w=D.where&&track(D.where,W-160,ML,500,32,SO,.18),R=D.facts.filter(f=>f.v.length<25).slice(0,4).map(f=>[track(f.l,360,ML,500,28,SO,.14),label(f.v,W-160-400,CO,800,58,32,1,{ink:INK})]),c=D.price&&label(D.price,W-160,CO,800,150,60,1,{ink:AC});
    return (g,t,d)=>{const T=t-.3;g.fillStyle=BG;g.fillRect(0,0,W,H);p(g,0,0,t/d,1.15-.15*exo(T/1.4));let y=590;rise(g,h,74,y,exo(T/.9));y+=h.height+4;if(w){rise(g,w,80,y,exo((T-.15)/.9));y+=w.height+22}
      R.forEach(([a,b],i)=>{const e=exo((T-.35-i*.14)/.9);g.fillStyle='rgba(28,26,25,.3)';g.fillRect(80,y,(W-160)*e,2);rise(g,a,80,y+28,e);rise(g,b,W-80-b.width,y+12,e);y+=92});if(c){g.fillStyle='rgba(28,26,25,.3)';g.fillRect(80,y,(W-160)*exo((T-.9)/.9),2);rise(g,c,74,y+18,exo((T-1)/1))}}}},
    {b:7,img:null,tr:'page',make:()=>finale(D,S,beat*2,400)});return sc}

/* ===== 7. Премьера: въезд в кадр сквозь цифру, фото раскрываются створками и полосами ===== */
function prime(D,n,beat){const BG='#f3f1ec',INK='#12323a',LT='#fff',low=shade([[0,.34],[.2,.04],[.5,.02],[.7,.5],[1,.8]]);
  const S={H:ML,T:MO,ask:'Хотите увидеть вживую?',bg:INK,ink:BG,soft:'rgba(243,241,236,.75)',card:'rgba(255,255,255,.1)',hi:BG,btn:BG,btnInk:INK};
  const cap=f=>{if(!f)return null;const l=track(f.l,W-200,ML,500,34,'rgba(255,255,255,.85)',.28),v=label(f.v,W-190,ML,500,112,56,2,{ink:LT});return (g,t,end)=>{const y=1440-v.height,q=t>end-.55?1+ex((t-end+.55)/.5):0,e=k=>q||exo((t-k)/1);g.fillStyle=LT;g.fillRect(80,y-26,W*.32*(q?2-q:exo((t-.6)/1.1)),3);rise(g,l,78,y-26-l.height-12,e(.7));rise(g,v,74,y,e(.82))}};
  const sc=[{b:4,img:0,make:(im,s)=>{const p=shot(im,0,.4),k=track(D.badge,W-300,ML,800,36,LT,.34),h=label(D.head,W-140,ML,500,150,70,3,{ink:LT}),b=bunny(D,230),w=D.where&&track(D.where,W-160-(b?b.w+30:0),ML,800,38,LT,.16),c=D.price&&label(D.price,W-160-(b?b.w+30:0),ML,800,118,50,1,{ink:INK,bg:BG,pad:34,r:0}),lo=shade([[0,.3],[.25,.12],[.45,.5],[.7,.68],[1,.8]]);
    return (g,t,d)=>{p.draw(g,Math.max(0,t-HOLD)/(d-HOLD),1.03);lo(g);let y=1480-(c?c.height+34:0)-(w?w.height+14:0)-h.height;g.fillStyle=LT;g.fillRect(80,y-34,W-160,3);g.drawImage(k,78,y-46-k.height);g.drawImage(h,74,y);y+=h.height+8;if(w){g.drawImage(w,78,y);y+=w.height+28}if(c)g.drawImage(c,78,y);if(b)b.draw(g,W-80-b.w,1482,{t:Math.max(0,t-HOLD),beat:beat*2,amp:.05})}}}];
  /* огромное значение вырезано в светлом листе, за ним фото; камера проходит сквозь него */
  const key=D.facts.find(f=>f.v.length<=8)||{v:D.head.split(/[\s,-]/).pop(),l:'Смотрите'};
  sc.push({b:6,img:Math.min(1,n-1),tr:'doors',make:im=>{const p=shot(im,1,.5),t0=caps(key.v),B=block(t0,W-110,MO,800,520,90,1),l=track(key.l,W-240,ML,500,40,INK,.34),[c,x]=cv(W,H);
    /* точка входа: середина самой толстой части первой буквы, найденная по пикселям */
    probe.font=B.f;const tw=probe.measureText(t0).width,[q,z]=cv(tw+20,B.s*1.2);z.font=B.f;z.textBaseline='middle';z.fillText(t0,10,B.s*.6);let fx=q.width/2,fy=B.s*.6;{const A=z.getImageData(0,0,q.width,q.height).data;let best=0;for(let Y=4;Y<q.height;Y+=6)for(let X=4;X<q.width;X+=6){if(A[(Y*q.width+X)*4+3]<200)continue;let r=1;const on=(a,b)=>a>=0&&b>=0&&a<q.width&&b<q.height&&A[(b*q.width+a)*4+3]>200;while(r<90&&on(X+r,Y)&&on(X-r,Y)&&on(X,Y+r)&&on(X,Y-r))r+=2;if(r>best){best=r;fx=X;fy=Y}}}
    const cx=(W-tw)/2-10+fx,cy=900-B.s*.6+fy;
    return (g,t,d)=>{const e=cl((t-1.3)/1.5),k=Math.pow(90,e*e*(3-2*e)),pp=t/d;p.draw(g,pp,1.04);if(k<88){x.globalCompositeOperation='source-over';x.fillStyle=BG;x.fillRect(0,0,W,H);x.globalCompositeOperation='destination-out';const m=ex(e);x.save();x.translate(cx+(W/2-cx)*m,cy+(H/2-cy)*m);x.scale(k,k);x.translate(-cx,-cy);x.font=B.f;x.textBaseline='middle';x.fillText(t0,(W-tw)/2,900);x.restore();g.globalAlpha=1-cl((e-.82)/.18);g.drawImage(c,0,0);g.globalAlpha=1;
      put(g,l,W/2-l.width/2,900+B.s*.55+20,(1-cl(e/.18))*cl((t-.5)/.5))}glint(g,(t-2.7)/1.1)}}});
  for(let i=2,f=0;i<n;i++){while(D.facts[f]===key)f++;const F=D.facts[f++];sc.push({b:5,img:i,tr:i%2?'doors':'strips',make:(im,s)=>{const p=shot(im,i,.6),c=cap(F);return (g,t,d)=>{p.draw(g,t/d,1+.12*(1-exo(t/1.8)));low(g);glint(g,(t-.9)/1.2);if(c)c(g,t,s.d)}}})}
  /* цена: цифры прокручиваются барабаном */
  sc.push({b:7,img:0,tr:'strips',make:im=>{const [sm,q]=cv(54,96);{const a=Math.max(54/im.width,96/im.height);q.drawImage(im,27-im.width*a/2,48-im.height*a/2,im.width*a,im.height*a)}const P=D.price,h=label(D.head,W-160,ML,500,92,52,2,{ink:LT}),w=D.where&&track(D.where,W-160,ML,800,38,'rgba(255,255,255,.85)',.18),R=fresh(D.facts,D.head,D.where).map(f=>f.l==='Состояние'?f.l+': '+f.v.toLowerCase():f.v).filter(v=>v.length<31).slice(0,3).map(v=>label(v,W-160,ML,500,50,30,1,{ink:LT})),B=P&&block(P,W-160,MO,800,150,54,1);let ws=[];if(P){probe.font=B.f;const dg=probe.measureText('0').width;ws=[...P].map(c=>/\d/.test(c)?dg:probe.measureText(c).width);const sum=ws.reduce((a,b)=>a+b,0),k=Math.min(1,(W-150)/sum);ws=ws.map(x=>x*k)}
    return (g,t,d)=>{g.imageSmoothingQuality='high';const z=1.12-.08*t/d;g.drawImage(sm,W/2*(1-z),H/2*(1-z),W*z,H*z);g.fillStyle='rgba(13,38,45,.72)';g.fillRect(0,0,W,H);let y=470;rise(g,h,74,y,exo((t-.5)/1));y+=h.height+12;if(w){rise(g,w,78,y,exo((t-.62)/1));y+=w.height+40}
      R.forEach((r,i)=>{const e=exo((t-.75-i*.12)/1);g.fillStyle='rgba(255,255,255,.4)';g.fillRect(80,y,(W-160)*e,2);rise(g,r,74,y+16,e);y+=r.height+32});
      if(P){y+=40;const hh=B.s*1.25;g.save();g.beginPath();g.rect(0,y,W,hh);g.clip();g.font=B.f;g.fillStyle=LT;g.textBaseline='middle';let X=76;[...P].forEach((ch,i)=>{const e=exo((t-.9-i*.05)/1.7);if(/\d/.test(ch)){g.textAlign='center';const M=X+ws[i]/2,at=(+ch+10)*e,lo=Math.floor(at),fr=at-lo;g.fillText(String(lo%10),M,y+hh/2-fr*hh);g.fillText(String((lo+1)%10),M,y+hh/2+(1-fr)*hh);g.textAlign='left'}else g.fillText(ch,X,y+hh/2+(1-e)*hh);X+=ws[i]});g.restore()}}}},
    {b:6,img:null,tr:'doors',make:()=>finale(D,S,beat*2,400)});return sc}

/* Мелодии: F — длина такта в кадрах AAC (1024 отсчёта, 44,1 кГц). Такт равен целому числу кадров,
   поэтому части мелодии стыкуются точно в долю. В файле 16 тактов и ещё один с концовкой */
export const TRACKS={sunny:99,funk:94,neon:99,piano:123,lounge:89,jazz:103,bossa:92,premiere:115,lofi:126,tropic:96,alatoo:92,bunnymarch:89,spy:103,bigcity:112,party:86};
const BARS=16,barLen=k=>TRACKS[k]*1024/44100;
/* mus — мелодия, подобранная к монтажу */
export const MONTAGES={dynamic:{f:dynamic,mus:'funk',max:8},cinema:{f:cinema,mus:'piano',max:6},host:{f:host,mus:'bunnymarch',max:7},guess:{f:guess,mus:'party',max:6},album:{f:album,mus:'sunny',max:8},gloss:{f:gloss,mus:'lounge',max:6,ft:[CO(400,60),ML(500,60),ML(800,60)]},prime:{f:prime,mus:'premiere',max:7,ft:[ML(500,60),ML(800,60)]},
  ...more({W,H,LOW,SAFE,cl,out3,io,back,ex,exo,MO,PL,NU,FF,cv,rr,block,label,put,shot,shade,pane,finale,poster,place,fresh})};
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
