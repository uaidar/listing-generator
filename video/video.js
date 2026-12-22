/* Ролик об объекте для Shorts, Reels и статусов: 1080x1920, H.264, собирается на телефоне из фото объекта.
   Пять монтажей, склейки попадают в доли музыки. Данные (тексты, обложка, зайчик) передаёт index.html. */
import {Output,Mp4OutputFormat,BufferTarget,CanvasSource,EncodedAudioPacketSource,EncodedPacketSink,Input,BlobSource,MP4,canEncodeVideo} from './mediabunny.js';
const W=1080,H=1920,FPS=30,BITRATE=8e6;
/* Справа и снизу у Shorts кнопки и подпись: текст держим выше LOW и левее SAFE */
const LOW=1500,SAFE=W-150;
const cl=t=>Math.max(0,Math.min(1,t)),out3=t=>1-Math.pow(1-cl(t),3),io=t=>{t=cl(t);return t*t*(3-2*t)};
const back=t=>{t=cl(t)-1;return 1+2.7*t*t*t+1.7*t*t};
const FF='-apple-system,"Segoe UI",Roboto,system-ui,sans-serif';
const MO=(w,s)=>`${w} ${s}px Montserrat,${FF}`,PL=(w,s)=>`700 ${s}px "Playfair Display",Georgia,serif`,NU=(w,s)=>`${w>700?900:800} ${s}px Nunito,${FF}`;
const cv=(w,h)=>{const c=document.createElement('canvas');c.width=Math.ceil(w);c.height=Math.ceil(h);return [c,c.getContext('2d')]};
const probe=cv(1,1)[1];
const rr=(x,X,Y,w,h,r)=>{r=Math.min(r,w/2,h/2);x.beginPath();x.moveTo(X+r,Y);x.arcTo(X+w,Y,X+w,Y+h,r);x.arcTo(X+w,Y+h,X,Y+h,r);x.arcTo(X,Y+h,X,Y,r);x.arcTo(X,Y,X+w,Y,r);x.closePath()};
function wrap(x,t,w){const L=[];let l='';for(const s of String(t).split(' ')){const n=l?l+' '+s:s;if(l&&x.measureText(n).width>w){L.push(l);l=s}else l=n}if(l)L.push(l);return L}
/* Крупнейший размер, при котором текст встаёт в max строк шириной w */
function block(t,w,F,wt,size,min,max){let s=size,L;for(;;s-=2){probe.font=F(wt,s);L=wrap(probe,t,w);if(s<=min||(L.length<=max&&L.every(l=>probe.measureText(l).width<=w)))break}
  if(L.length>max){L.length=max;L[max-1]=L[max-1].replace(/[\s,;/·]*\S*$/,'')+'…'}return {s,f:F(wt,s),L,w:Math.max(...L.map(l=>probe.measureText(l).width)),lh:Math.round(s*1.16)}}
/* Надпись рисуется один раз в свой слой: в кадре он только двигается. o: ink, bg, pad, r, center */
function label(t,w,F,wt,size,min,max,o){const p=o.bg?o.pad||34:6,B=block(t,w-p*2,F,wt,size,min,max),h=B.L.length*B.lh+p*(o.bg?1.25:2),[c,x]=cv(B.w+p*2,h);
  if(o.bg){rr(x,0,0,c.width,h,o.r==null?26:o.r);x.fillStyle=o.bg;x.fill()}
  x.font=B.f;x.fillStyle=o.ink;x.textBaseline='middle';if(o.center)x.textAlign='center';if(o.glow){x.shadowColor='rgba(0,0,0,.55)';x.shadowBlur=18}
  B.L.forEach((l,i)=>x.fillText(l,o.center?c.width/2:p,p*(o.bg?.62:1)+B.lh*(i+.54)));return c}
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
  let card=null;if(A.phone||A.name){const n=A.name?block(A.name,w-100,S.T,800,58,34,1):null,r=A.rest?block(A.rest,w-100,S.T,700,36,24,2):null,p=A.phone?block(A.phone,w-100,S.T,800,88,44,1):null;
    let hh=44+(n?n.lh+8:0)+(r?r.lh*r.L.length+8:0)+(p?p.lh+16:0)+36;const [c,x]=cv(w,hh);rr(x,0,0,w,hh,44);x.fillStyle=S.card;x.fill();x.textBaseline='middle';let y=44;
    for(const [q,col,gap] of [[n,'#fff',8],[r,'rgba(255,255,255,.72)',8],[p,S.hi,16]])if(q){if(q===p)y+=10;x.font=q.f;x.fillStyle=col;q.L.forEach((l,i)=>x.fillText(l,50,y+q.lh*(i+.5)));y+=q.lh*q.L.length+gap}card=c}
  const cta=label(A.code?`Напишите «${A.code}»`+(A.phone?' в WhatsApp':''):'Напишите или позвоните',w,S.T,800,50,28,1,{ink:S.btnInk,bg:S.btn,pad:40,r:60});
  const b=bunny(D,big||520),lay=[];let y=230;for(const [c,gap] of [[h1,6],[sub,34],[card,34],[cta,0]])if(c){lay.push([c,y]);y+=c.height+gap}
  return (g,t)=>{g.fillStyle=S.bg;g.fillRect(0,0,W,H);lay.forEach(([c,Y],i)=>{const e=out3((t-.05-i*.13)/.4);const pulse=c===cta&&t>1.2?1+.03*Math.max(0,Math.sin((t-1.2)/beat*Math.PI)):1;put(g,c,X,Y+(1-e)*70,e,pulse,0,.5)});
    if(b){const e=out3((t-.2)/.5),Y=Math.min(H-150,Math.max(y+b.h+90,LOW+b.h*.3));b.draw(g,W/2-b.w/2,Y+(1-e)*500,{t:Math.max(0,t-.5),beat,amp:.07})}}}

/* ===== 1. Динамичный: крючок с ценой, быстрая нарезка, фото под удары ===== */
function dynamic(D,n,beat){const Y='#ffd84a',K='#101418',low=shade([[0,.5],[.2,.05],[.42,0],[.6,.3],[1,.8]]);
  const S={H:MO,T:MO,up:1,ask:'ХОТИТЕ ПОСМОТРЕТЬ?',bg:Y,ink:K,soft:'rgba(16,20,24,.75)',card:K,hi:Y,btn:K,btnInk:Y};
  const sc=[{b:4,img:0,make:im=>{const p=shot(im,0,.7),a=label(D.hook[0].toUpperCase(),W-128,MO,800,112,60,3,{ink:'#fff',glow:1}),q=D.hook[1]?label(D.hook[1].toUpperCase(),W-128,MO,800,112,56,2,{ink:K,bg:Y,pad:36}):null,b=bunny(D,330);
    const top=Math.round(880-a.height/2);return (g,t,d)=>{p.draw(g,t/d,1+.16*(1-out3(t/.5)));low(g);
      put(g,a,58,top,1,1+.06*(1-out3(t/.25)),0,.5);if(q){const e=back((t-beat*.5)/.3);if(t>beat*.5)put(g,q,64,top+a.height+20,(t-beat*.5)/.08,.6+.4*e,0,.5)}
      if(b){const e=back((t-beat)/.35);if(t>beat)b.draw(g,W-b.w-190,top-10+(1-e)*160,{t:t-beat,beat,a:(t-beat)/.1})}}}}];
  /* нарезка: по одной доле на кадр, если фото хватает */
  if(n>=5)for(let i=1;i<=4;i++)sc.push({b:1,img:i===4?0:n-i,make:im=>{const p=shot(im,i,.35);return (g,t,d)=>p.draw(g,t/d,1.02+.14*(1-out3(t/.3)))},tr:'cut'});
  for(let i=1;i<n;i++)sc.push({b:4,img:i,tr:i%2?'whip':'zoom',make:im=>{const p=shot(im,i,1),f=D.facts[i-1],b=i%2?bunny(D,190):null;let v=null,l=null;
    if(f){v=label(f.v.toUpperCase(),SAFE-64,MO,800,96,48,2,{ink:K,bg:Y,pad:34});l=label(f.l,SAFE-64,MO,800,44,30,1,{ink:'#fff',glow:1})}
    const y0=LOW-(v?v.height+(l?l.height:0):0)-40;
    return (g,t,d)=>{p.draw(g,t/d,1+.1*(1-out3(t/.45)));low(g);if(!v)return;const e=back((t-.22)/.3);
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
  const sc=[{b:6,img:0,make:(im,s)=>{const p=shot(im,0,.55),c=cap(D.hook[1],D.hook[0],100,66);return (g,t,d)=>{p.draw(g,t/d,1.03);deco(g,s.at+t);c(g,t,-1,s.d)}}}];
  for(let i=1;i<n;i++)sc.push({b:6,img:i,tr:'fade',make:(im,s)=>{const p=shot(im,0,.55),f=D.facts[i-1],c=f&&cap(f.l,f.v,96);return (g,t,d)=>{p.draw(g,t/d,1.03);deco(g,s.at+t);if(c)c(g,t,.85,s.d)}}});
  sc.push({b:7,img:0,tr:'fade',make:im=>offer(D,'mag',im,beat*2,{pop:0})},{b:7,img:null,tr:'fade',make:()=>finale(D,S,beat*2,480)});return sc}

/* ===== 3. Зайчик-ведущий: показывает объект и говорит репликами ===== */
function host(D,n,beat){const IN='#57434a',RO='#d14d66',soft=shade([[0,.12],[.3,0],[.6,0],[1,.35]]);
  const S={H:NU,T:NU,ask:'Хотите посмотреть?',bg:'#fbdde1',ink:IN,soft:'rgba(87,67,74,.8)',card:IN,hi:'#ffc9d1',btn:RO,btnInk:'#fff'};
  /* реплика в облачке с хвостиком к зайчику */
  const say=(t,hi)=>{const p=44,B=block(t,W-128-p*2,NU,900,74,42,3),h=B.lh*B.L.length+p*1.5,w=B.w+p*2,[c,x]=cv(w+40,h+70);x.shadowColor='rgba(60,30,38,.28)';x.shadowBlur=26;x.shadowOffsetY=8;x.fillStyle='#fff';rr(x,20,14,w,h,48);x.fill();x.shadowColor='transparent';
    x.beginPath();x.moveTo(110,h+8);x.quadraticCurveTo(116,h+44,84,h+64);x.quadraticCurveTo(160,h+50,184,h+8);x.fill();x.font=B.f;x.fillStyle=hi?RO:IN;x.textBaseline='middle';B.L.forEach((l,i)=>x.fillText(l,20+p,14+p*.75+B.lh*(i+.54)));return c};
  /* без зайчика реплика остаётся обычной подписью */
  const talk=(im,i,text,o={})=>{const p=shot(im,i,1),b=bunny(D,o.h||470),c=say(text,o.hi),by=LOW+130,cy=(b?by-b.h:LOW)-c.height-14;
    return (g,t,d)=>{p.draw(g,t/d,1+.07*(1-out3(t/.5)));soft(g);const t0=o.first?0:.12;if(b){const e=o.first?1:back((t-t0)/.35);b.draw(g,70,by+(1-e)*620,{t:Math.max(0,t-.3),beat,amp:.08})}
      const q=o.first?1:back((t-t0-.2)/.3);if(o.first||t>t0+.2)put(g,c,54,cy,o.first?1:(t-t0-.2)/.08,.5+.5*q,.12,1)}};
  const sc=[{b:4,img:0,make:im=>talk(im,0,D.hello,{first:1,h:600})},{b:4,img:0,tr:'cut',make:im=>talk(im,1,D.pitch,{first:1,h:600,hi:1})}];
  for(let i=1;i<n;i++)sc.push({b:4,img:i,tr:'slide',make:im=>{const f=D.facts[i-1];if(f)return talk(im,i,f.say);const p=shot(im,i,1);return (g,t,d)=>p.draw(g,t/d)}});
  sc.push({b:6,img:0,tr:'slide',make:im=>offer(D,'pastel',im,beat)},{b:6,img:null,tr:'slide',make:()=>finale(D,S,beat,560)});return sc}

/* ===== 4. Угадайте цену: факты как подсказки, в конце цена ===== */
function guess(D,n,beat){const K='#1d1b3a',Y='#ffd84a',RO='#ff5f6d',low=shade([[0,.6],[.24,.12],[.45,0],[.6,.25],[1,.8]]),dark=shade([[0,.8],[1,.8]]),P=D.price;
  const S={H:MO,T:MO,up:1,ask:'ХОТИТЕ ПОСМОТРЕТЬ?',bg:K,ink:'#fff',soft:'rgba(255,255,255,.8)',card:'#2f2b5c',hi:Y,btn:Y,btnInk:K};
  /* ценник с закрытыми цифрами висит внизу до самой развязки */
  const b=bunny(D,250),tag=P?label(P.replace(/\d/g,'?'),SAFE-64-(b?b.w+30:0),MO,800,100,52,1,{ink:K,bg:Y,pad:38,r:34}):null,ty=tag?LOW-tag.height:LOW;
  const foot=(g,T)=>{if(tag)put(g,tag,64,ty,1,1+.025*Math.max(0,Math.sin(T/beat*Math.PI)),0,.5);if(b)b.draw(g,tag?64+tag.width+20:64,LOW,{t:T,beat,amp:.07})};
  const pill=t=>label(t,W-128,MO,800,44,28,1,{ink:'#fff',bg:RO,pad:30,r:40});
  const sc=[{b:4,img:0,make:(im,s)=>{const p=shot(im,0,.7),a=label(P?'УГАДАЙТЕ ЦЕНУ':'КАК ВАМ ТАКОЙ ВАРИАНТ?',W-128,MO,800,132,70,3,{ink:'#fff',glow:1}),q=label(D.hook[0],W-128,MO,700,58,36,2,{ink:Y,glow:1});
    return (g,t,d)=>{p.draw(g,t/d,1+.12*(1-out3(t/.5)));low(g);put(g,a,58,250,1,1+.06*(1-out3(t/.25)),0,.5);put(g,q,58,262+a.height,1);foot(g,s.at+t)}}}];
  for(let i=1;i<n;i++)sc.push({b:4,img:i,tr:i%2?'slide':'zoom',make:(im,s)=>{const p=shot(im,i,1),f=D.facts[i-1],h=f&&pill(P?'Подсказка '+i:f.l),v=f&&label(f.v.toUpperCase(),W-128,MO,800,108,54,2,{ink:'#fff',glow:1}),l=f&&P?label(f.l,W-128,MO,700,46,30,1,{ink:Y,glow:1}):null;
    return (g,t,d)=>{p.draw(g,t/d,1+.08*(1-out3(t/.45)));low(g);foot(g,s.at+t);if(!f)return;put(g,h,64,250,(t-.12)/.08,.7+.3*back((t-.12)/.3),0,.5);
      if(l)put(g,l,58,268+h.height,(t-.22)/.15);const e=back((t-.27)/.3);put(g,v,58,268+h.height+(l?l.height:0),(t-.27)/.1,.8+.2*e,0,.5)}}});
  /* барабанная дробь: цифры крутятся и останавливаются слева направо */
  if(P)sc.push({b:8,img:0,tr:'whip',make:im=>{const p=shot(im,1,.5),q=label('ВАШ ВАРИАНТ?',W-128,MO,800,92,50,1,{ink:'#fff',center:1}),h=label(D.hook[0],W-128,MO,700,54,34,2,{ink:'#fff',center:1}),B=block(P.replace(/\d/g,'0'),W-140,MO,800,190,70,1),big=bunny(D,460);
    const nd=P.replace(/\D/g,'').length,T0=beat*2,T1=beat*4,ts=i=>T0+(T1-T0)*(i+1)/nd,R=[...Array(46)].map((_,i)=>[(i*.618)%1,(i*.377)%1,(i*.731)%1]);
    return (g,t,d)=>{p.draw(g,t/d,1.04);dark(g);const won=t>=T1,y=760;put(g,won?h:q,W/2-(won?h:q).width/2,y-250,won?(t-T1)/.2:1);
      let k=0;const cur=[...P].map(ch=>/\d/.test(ch)?(t>=ts(k++)?ch:t<T0?'?':String(Math.floor(t*24+k*7)%10)):ch).join('');
      const e=won?1+.16*(1-out3((t-T1)/.45)):1;g.save();g.translate(W/2,y);g.scale(e,e);g.font=B.f;g.textAlign='center';g.textBaseline='middle';g.fillStyle=won?Y:'#fff';g.fillText(cur,0,0);g.restore();
      if(big)big.draw(g,W/2-big.w/2,1420,{t,beat:won?beat:beat/2,amp:won?.14:.03});
      if(won){const z=t-T1;R.forEach(([u,v,w],i)=>{const X=W*(.5+(u-.5)*(.5+1.5*out3(z/.9))),Yy=y-100-520*v*out3(z/.5)+620*z*z*(.4+w*.6);if(Yy>H)return;g.save();g.translate(X,Yy);g.rotate(z*(3+w*6)+i);g.fillStyle=[Y,RO,'#7ee0c0','#fff'][i%4];g.fillRect(-13,-7,26,14);g.restore()})}}}});
  sc.push({b:6,img:0,tr:'flash',make:im=>offer(D,'panel',im,beat)},{b:6,img:null,tr:'whip',make:()=>finale(D,S,beat,520)});return sc}

/* ===== 5. Фотоальбом: снимки один за другим ложатся на стол, комната видна почти целиком ===== */
function album(D,n,beat){const BG='#efe3cd',G='#17604a',IN='#3b3428',CW=900,cards=[],ROT=[-.03,.028,-.018,.034,-.026,.02,-.034,.024];
  const S={H:PL,T:MO,ask:'Приезжайте в гости',bg:BG,ink:G,soft:'rgba(59,52,40,.8)',card:G,hi:'#f2b84b',btn:'#f2b84b',btnInk:'#0b3024'};
  const hd=label(D.hook[0],W-144,PL,700,76,44,2,{ink:G}),b=bunny(D,190),tag=D.hook[1]?label(D.hook[1],SAFE-72-(b?b.w+30:0),MO,800,66,34,1,{ink:'#0b3024',bg:'#f2b84b',pad:34,r:40}):null,cy=250+hd.height+30;
  const table=(g,T)=>{g.fillStyle=BG;g.fillRect(0,0,W,H);put(g,hd,66,250)};
  const foot=(g,T)=>{const y=LOW+140;if(tag)put(g,tag,72,y-tag.height);if(b)b.draw(g,tag?72+tag.width+24:72,y,{t:T,beat,amp:.06})};
  const card=(im,i)=>{const f=D.facts[i-1],ph=im.width>im.height?760:860,p=26,[c,x]=cv(CW,ph+p*2+150),w=CW-p*2,s=Math.max(w/im.width,ph/im.height);x.fillStyle='#fffdf7';rr(x,0,0,c.width,c.height,14);x.fill();
    x.save();x.beginPath();x.rect(p,p,w,ph);x.clip();x.imageSmoothingQuality='high';x.drawImage(im,p+(w-im.width*s)/2,p+(ph-im.height*s)/2,im.width*s,im.height*s);x.restore();
    const t=f?[f.l,f.v]:['',i?'':'Смотрите, какая находка'];if(t[0]){const l=label(t[0],w-20,MO,700,34,24,1,{ink:'rgba(59,52,40,.7)'});x.drawImage(l,p+8,ph+p+12)}if(t[1]){const v=label(t[1],w-20,PL,700,66,34,1,{ink:IN});x.drawImage(v,p+8,ph+p+(t[0]?56:36))}return c};
  const lay=(g,c,i,dy,z,a)=>{const r=ROT[i%8];g.save();g.globalAlpha=cl(a);g.translate(W/2+(i%2?14:-14),cy+525+dy);g.rotate(r+(z-1)*.25);g.scale(z,z);g.shadowColor='rgba(60,45,20,.35)';g.shadowBlur=30*z;g.shadowOffsetY=10+(z-1)*90;g.drawImage(c,-c.width/2,-c.height/2);g.restore()};
  const sc=[];for(let i=0;i<n;i++)sc.push({b:4,img:i,make:(im,s)=>{cards[i]=card(im,i);delete cards[i-3];return (g,t)=>{table(g);for(let q=Math.max(0,i-2);q<i;q++)if(cards[q])lay(g,cards[q],q,0,1,1);
      const e=i?out3(t/.5):1;lay(g,cards[i],i,(1-e)*-260,1+.32*(1-e),i?t/.12:1);foot(g,s.at+t)}}});
  sc.push({b:6,img:0,tr:'slide',make:im=>offer(D,'card',im,beat)},{b:6,img:null,tr:'slide',make:()=>finale(D,S,beat,520)});return sc}

export const MONTAGES={dynamic:{f:dynamic,bpm:110,max:8},cinema:{f:cinema,bpm:84,max:6},host:{f:host,bpm:100,max:7},guess:{f:guess,bpm:120,max:6},album:{f:album,bpm:92,max:8}};
const TR={cut:0,whip:.3,zoom:.28,slide:.4,flash:.3,fade:1.1};
/* Переход: старый кадр a, новый b, доля e */
function mixIn(g,kind,e,a,b){const k=io(e);
  if(kind==='fade'){a();g.save();g.globalAlpha=1;const [c,x]=mixIn.c||(mixIn.c=cv(W,H));b(x);g.globalAlpha=k;g.drawImage(c,0,0);g.restore()}
  else if(kind==='zoom'){if(e<.5){const s=1+k*.7;g.save();g.translate(W/2*(1-s),H/2*(1-s));g.scale(s,s);a();g.restore()}else{const s=1+(1-k)*.35;g.save();g.translate(W/2*(1-s),H/2*(1-s));g.scale(s,s);b(g);g.restore()}}
  else if(kind==='flash'){b(g);g.fillStyle=`rgba(255,255,255,${.9*(1-out3(e))})`;g.fillRect(0,0,W,H)}
  else{const q=out3(e),y=kind==='slide';g.save();g.translate(y?0:-W*q,y?-H*q:0);a();g.restore();g.save();g.translate(y?0:W*(1-q),y?H*(1-q):0);b(g);g.restore()}}
/* Сцены готовятся по одной и сразу освобождаются: у iPhone мало памяти под холсты */
export async function film(D,key,photos){const M=MONTAGES[key],beat=60/M.bpm,n=Math.min(photos.length,M.max),sc=M.f(D,Math.max(1,n),beat);let at=0;sc.forEach((s,i)=>{s.at=at;s.d=s.b*beat;at+=s.d;/* D — сколько сцена видна вместе с уходом: движение фото не замирает во время перехода */s.D=s.d+(sc[i+1]?TR[sc[i+1].tr||'cut']:0)});
  const imgs=new Map(),live=new Map(),image=i=>{if(!imgs.has(i))imgs.set(i,photos[i]());return imgs.get(i)};
  const get=async i=>{if(!live.has(i)){const s=sc[i];live.set(i,s.make(s.img==null?null:await image(Math.min(s.img,Math.max(0,n-1))),s))}return live.get(i)};
  return {dur:at,sc,async frame(g,t){let i=sc.length-1;while(i&&sc[i].at>t+1e-6)i--;const s=sc[i],lt=t-s.at,T=i?TR[s.tr||'cut']:0,b=await get(i);
    if(T&&lt<T){const p=sc[i-1],a=await get(i-1);mixIn(g,s.tr,lt/T,()=>a(g,p.d+lt,p.D),x=>b(x,lt,s.D))}else b(g,lt,s.D);
    if(lt>=T)for(const k of live.keys())if(k<i)live.delete(k);
    /* снимок больше не нужен ни одной сцене — закрываем */
    if(lt>=T)for(const [k,v] of imgs)if(!sc.slice(i).some(q=>q.img===k)){imgs.delete(k);v.then(b=>b&&b.close&&b.close()).catch(()=>{})}},
    end(){for(const v of imgs.values())v.then(b=>b&&b.close&&b.close()).catch(()=>{});imgs.clear();live.clear()}}}
export async function supported(){try{return typeof VideoEncoder==='function'&&await canEncodeVideo('avc',{width:W,height:H,bitrate:BITRATE})}catch(e){return false}}
/* photos — функции, каждая отдаёт ImageBitmap; stop() — прервать; max — предел размера файла в байтах */
export async function render(D,key,photos,{music,onProgress,stop,max=0}={}){const P=await film(D,key,photos),[c,g]=cv(W,H);let o=null;
  try{o=new Output({format:new Mp4OutputFormat({fastStart:'in-memory'}),target:new BufferTarget()});
    const v=new CanvasSource(c,{codec:'avc',bitrate:max?Math.min(BITRATE,Math.floor(max*7.2/P.dur)-130000):BITRATE,keyFrameInterval:2});o.addVideoTrack(v,{frameRate:FPS});
    let a=null,tr=null;if(music){tr=await new Input({source:new BlobSource(music),formats:[MP4]}).getPrimaryAudioTrack();a=new EncodedAudioPacketSource('aac');o.addAudioTrack(a)}
    await o.start();
    if(a){const meta={decoderConfig:await tr.getDecoderConfig()};for await(const p of new EncodedPacketSink(tr).packets()){if(p.timestamp+p.duration>P.dur)break;if(p.timestamp>=0)await a.add(p,meta)}a.close()}
    const n=Math.round(P.dur*FPS);for(let i=0;i<n;i++){if(stop&&stop())throw new Error('stopped');await P.frame(g,i/FPS);await v.add(i/FPS,1/FPS);if(i%10===0){onProgress&&onProgress(i/n);await new Promise(r=>setTimeout(r))}}
    await o.finalize();return new Blob([o.target.buffer],{type:'video/mp4'})}
  catch(e){try{o&&o.state==='started'&&await o.cancel()}catch(x){}throw e}
  finally{P.end();c.width=c.height=0}}
