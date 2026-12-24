# Современные тембры: всё считается здесь, без сэмплов. Одна функция на партию: ноты -> стерео
import numpy as np
from scipy.signal import butter, sosfilt
SR=44100;TL=4096
R=np.random.default_rng(7)
_c={}
def table(f,shape,cut,q=0):
    """один период: гармоники до cut Гц (мягкий срез), без наложения частот"""
    b=int(round(12*np.log2(f/27.5)));key=(b,shape,int(np.log2(max(cut,40))*6),q)
    if key in _c:return _c[key]
    n=np.arange(1,TL//2);h=n*f;a=np.zeros(TL//2+1,complex)
    if shape=='saw':A=1/n
    elif shape=='sq':A=np.where(n%2==1,1/n,0)
    elif shape=='pul':A=np.sin(np.pi*n*.28)/n
    elif shape in('ah','oh','eh'):
        F={'ah':((800,90,1),(1200,110,.6),(2700,170,.25),(3600,220,.12)),'oh':((480,80,1),(860,100,.45),(2500,170,.12),(3300,220,.06)),'eh':((560,80,1),(1800,130,.45),(2600,170,.3),(3600,220,.12))}[shape]
        A=sum(g/(1+((h-c)/(w*1.6))**2) for c,w,g in F)*n**-.35+.25/n**1.6
    lp=1/np.sqrt(1+(h/cut)**6)*(1+q*np.exp(-((h-cut)/(cut*.25))**2));A=A*lp*(h<SR*.45)
    a[1:TL//2]=-1j*A;w=np.fft.irfft(a,TL)*TL/2
    _c[key]=np.append(w,w[0]);return _c[key]
def osc(t,ph):
    p=(ph%1)*TL;i=p.astype(np.int32);f=p-i;return t[i]*(1-f)+t[i+1]*f
def env(n,a,d,s,r,gate):
    t=np.arange(n)/SR;e=np.minimum(1,t/a)*(s+(1-s)*np.exp(-np.maximum(0,t-a)/d));g=gate
    return e*np.where(t>g,np.exp(-(t-g)/r),1)
def note(kind,x,dur,v):
    f=440*2**((x-69)/12);V=v/100
    if kind=='ssaw' or kind=='brs' or kind=='wide':# стопка расстроенных пил
        n=int((dur+(.35 if kind!='brs' else .12))*SR);t=np.arange(n)/SR;y=np.zeros((n,2));cut=(5200 if kind=='ssaw' else 3000 if kind=='brs' else 2600)*(.6+.5*V)
        hi,lo=table(f,'saw',cut*1.7),table(f,'saw',cut*.45);m=np.exp(-t/(.16 if kind!='wide' else .6))[:,None]
        for i,d in enumerate(np.linspace(-1,1,7)):
            ph=t*f*(1+d*.0065)+R.random();pan=.5+.5*d*(-1)**i;w=np.array([np.cos(pan*np.pi/2),np.sin(pan*np.pi/2)])*(1 if i!=3 else 1.3);y+=(osc(hi,ph)[:,None]*(.25+.75*m)+osc(lo,ph)[:,None]*(.75-.75*m))*w
        return y*env(n,.006 if kind!='wide' else .05,.5,.75,.09,dur)[:,None]*V
    if kind in('plk','plk2','key'):# короткий щипок с закрывающимся фильтром
        n=int((max(dur,.12)+.5)*SR);t=np.arange(n)/SR;sh={'plk':'saw','plk2':'sq','key':'pul'}[kind];c=(3800 if kind!='key' else 3000)*(.5+.7*V)
        hi,lo=table(f,sh,c*1.6),table(f,sh,min(c*.3,f*2.2+200));m=np.exp(-t/(.07 if kind!='key' else .2));y=np.zeros((n,2))
        for d,p in((-.0035,(1,.5)),(.0035,(.5,1))):
            ph=t*f*(1+d)+R.random();y+=(osc(hi,ph)*m+osc(lo,ph)*(1-m))[:,None]*np.array(p)
        return y*(env(n,.002,.22 if kind!='key' else .6,.0 if kind!='key' else .25,.08,max(dur,.1)))[:,None]*V
    if kind=='vox':# вокальный слог с подъездом снизу
        n=int((dur+.1)*SR);t=np.arange(n)/SR;s=['ah','oh','eh'][int(x)%3];b=f*2**((-1.6*np.exp(-t/.035)+.16*np.sin(2*np.pi*5.6*t)*np.clip((t-.18)/.2,0,1))/12);ph=np.cumsum(b)/SR
        T=table(f,s,7000);y=np.stack([osc(T,ph*(1-.002)+.1)+.6*osc(T,ph+.4),osc(T,ph*(1+.002)+.6)+.6*osc(T,ph+.4)],1);y+=R.standard_normal((n,2))*.012*np.exp(-t/.05)[:,None]
        return y*env(n,.012,.4,.7,.05,dur)[:,None]*V
    if kind=='bell':
        n=int(1.4*SR);t=np.arange(n)/SR;y=np.sin(2*np.pi*f*t+1.6*V*np.exp(-t/.12)*np.sin(2*np.pi*f*3.5*t))*np.exp(-t/.38)+.35*np.sin(2*np.pi*f*2*t)*np.exp(-t/.2);y*=np.minimum(1,t/.002);d=.0018;y2=np.sin(2*np.pi*f*(1+d)*t+1.6*V*np.exp(-t/.12)*np.sin(2*np.pi*f*3.5*t))*np.exp(-t/.38)*np.minimum(1,t/.002);return np.stack([y,y2],1)*V
    if kind=='kal':# калимба
        n=int(.9*SR);t=np.arange(n)/SR;y=np.sin(2*np.pi*f*t)*np.exp(-t/.26)+.3*np.sin(2*np.pi*f*5.4*t)*np.exp(-t/.03)+.12*np.sin(2*np.pi*f*2*t)*np.exp(-t/.1);return np.repeat((y*np.minimum(1,t/.0015))[:,None],2,1)*V
    if kind=='sub' or kind=='b808':
        n=int((dur+.06)*SR);t=np.arange(n)/SR;d=0 if kind=='sub' else 7*np.exp(-t/.02);ph=2*np.pi*np.cumsum(f*2**(d/12))/SR;y=np.tanh(1.7*np.sin(ph)+.35*np.sin(2*ph));return np.repeat((y*env(n,.005,.9,.7 if kind=='sub' else .45,.03,dur))[:,None],2,1)*V
    if kind=='bsaw':# яркий бас
        n=int((dur+.06)*SR);t=np.arange(n)/SR;hi,lo=table(f,'saw',1900*(.5+.7*V),.6),table(f,'saw',420);m=np.exp(-t/.09);ph=t*f;y=osc(hi,ph)*m+osc(lo,ph)*(1-m)+.8*np.sin(2*np.pi*ph);return np.repeat((np.tanh(y*1.1)*env(n,.003,.3,.6,.025,dur))[:,None],2,1)*V
    if kind=='log':# лог-драм
        n=int((max(dur,.2)+.12)*SR);t=np.arange(n)/SR;ph=2*np.pi*np.cumsum(f*(1+1.3*np.exp(-t/.018)))/SR;y=np.tanh(2.6*np.sin(ph+.5*np.sin(ph)*np.exp(-t/.08)));return np.repeat((y*env(n,.002,.24,.18,.05,dur))[:,None],2,1)*V
    if kind=='drum':return drum(x,V)
def hp(x,f,o=2):return sosfilt(butter(o,f,'hp',fs=SR,output='sos'),x,axis=0)
def bp(x,a,b):return sosfilt(butter(2,[a,b],'bp',fs=SR,output='sos'),x,axis=0)
_d={}
def drum(x,V):
    k=int(x)
    if k not in _d:_d[k]=[_drum(k) for _ in range(3)]
    return _d[k][R.integers(3)]*V
def _drum(k):
    N=lambda s:R.standard_normal((int(s*SR),2));T=lambda s:np.arange(int(s*SR))/SR
    if k==36:# бочка
        t=T(.36);ph=2*np.pi*np.cumsum(47+150*np.exp(-t/.028)+500*np.exp(-t/.004))/SR;y=np.tanh(1.8*np.sin(ph))*np.exp(-t/.15)*np.minimum(1,(.36-t)/.03);y+=hp(N(.36),3000)[:,0]*np.exp(-t/.004)*.25;return np.repeat(y[:,None],2,1)
    if k==39:# хлопок
        t=T(.32);e=sum(np.where(t>=o,np.exp(-np.maximum(0,t-o)/.007),0) for o in(0,.011,.023))*.7+np.where(t>.03,np.exp(-np.maximum(0,t-.03)/.075),0);return bp(N(.32),900,7500)*e[:,None]*1.7
    if k==38:# малый
        t=T(.28);b=np.sin(2*np.pi*np.cumsum(185+90*np.exp(-t/.02))/SR)*np.exp(-t/.07);return b[:,None]*.8+hp(N(.28),1500)*np.exp(-t/.085)[:,None]*.6
    if k==37:# щелчок пальцами
        t=T(.16);return bp(N(.16),1400,4200)*(np.exp(-t/.018)+.25*np.exp(-t/.06))[:,None]*2.2
    if k==42:t=T(.07);return hp(N(.07),7500,4)*np.exp(-t/.016)[:,None]
    if k==46:t=T(.3);return hp(N(.3),7000,4)*np.exp(-t/.085)[:,None]*np.minimum(1,(.3-t)/.02)[:,None]
    if k==82:t=T(.11);return bp(N(.11),5000,13000)*(np.minimum(1,t/.02)*np.exp(-np.maximum(0,t-.02)/.025))[:,None]
    if k==54:t=T(.16);m=sum(np.sin(2*np.pi*f*t+f) for f in(6100,7350,8420,9870));return (hp(N(.16),6500,4)*.7+m[:,None]*.18)*np.exp(-t/.045)[:,None]
    if k==49:t=T(1.8);return hp(N(1.8),4200)*(np.exp(-t/.5)*np.minimum(1,(1.8-t)/.1))[:,None]*.8
    if k in(62,63,64):f={62:390,63:300,64:205}[k];t=T(.25);y=np.sin(2*np.pi*np.cumsum(f*(1+.25*np.exp(-t/.012)))/SR)*np.exp(-t/.075);return np.repeat((y+hp(N(.25),2000)[:,0]*np.exp(-t/.005)*.2)[:,None],2,1)
    if k==76:t=T(.1);return np.repeat((np.sin(2*np.pi*1180*t)*np.exp(-t/.02)+.5*np.sin(2*np.pi*1790*t)*np.exp(-t/.012))[:,None],2,1)
    if k==56:t=T(.22);y=np.sign(np.sin(2*np.pi*562*t))+np.sign(np.sin(2*np.pi*845*t));return np.repeat((bp(np.stack([y,y],1),600,3500)[:,0]*np.exp(-t/.05))[:,None],2,1)*.6
    raise KeyError(k)
def riser(n):# шум, который открывается к сильной доле
    t=np.arange(n)/n;x=R.standard_normal((n,2));a=bp(x,500,1800);b=bp(x,1800,5000);c=hp(x,5000);return (a*(1-t)[:,None]+b*np.sin(np.pi*t)[:,None]+c*t[:,None]**2)*(t**2.2)[:,None]
def part(kind,notes,bpm,T):
    y=np.zeros((T+SR*3,2));sp=60/bpm*SR
    for b,d,x,v in notes:
        i=int(b*sp)
        if i>=T:continue
        q=riser(int(d*sp))*v/100 if kind=='rise' else note(kind,x,d*sp/SR,v)
        if kind!='rise':q=q[:len(y)-i]
        y[i:i+len(q)]+=q[:len(y)-i]
    return y[:T]
