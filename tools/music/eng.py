# Мелодии для роликов: ноты -> MIDI по партиям -> сэмплы MuseScore_General (MIT) -> сведение
import numpy as np, mido, subprocess, os, re, sys, wave
from scipy.signal import fftconvolve, butter, sosfilt
import pyloudnorm as pyln, syn, soundfile as sf
SR=44100; SF='/usr/share/sounds/sf3/MuseScore_General.sf3'
N={'C':0,'D':2,'E':4,'F':5,'G':7,'A':9,'B':11}
def nn(s):
    m=re.match(r'([A-G])([#b]?)(-?\d)$',s);return N[m[1]]+{'#':1,'b':-1,'':0}[m[2]]+12*(int(m[3])+1)
Q={'':(0,4,7),'m':(0,3,7),'7':(0,4,7,10),'m7':(0,3,7,10),'maj7':(0,4,7,11),'m9':(0,3,7,10,14),'maj9':(0,4,7,11,14),'9':(0,4,7,10,14),'6':(0,4,7,9),'m6':(0,3,7,9),'dim':(0,3,6),'sus4':(0,5,7),'sus2':(0,2,7),'add9':(0,4,7,14),'5':(0,7,12),'m7b5':(0,3,6,10),'7b9':(0,4,7,10,13)}
def chord(c):
    m=re.match(r'([A-G][#b]?)([^/]*)(?:/([A-G][#b]?))?$',c);pc=lambda x:N[x[0]]+{'#':1,'b':-1}.get(x[1:],0)
    r=pc(m[1])%12;return r,[(r+i)%12 for i in Q[m[2]]],(pc(m[3])%12 if m[3] else r)
def voice(ch,center,n=4,prev=None):
    """тесное расположение около center, с плавным голосоведением"""
    pcs=chord(ch)[1];pcs=pcs if len(pcs)<=n else pcs[1:n+1] if len(pcs)==5 else pcs[:n];best=None
    base=[p+12*o for o in range(2,9) for p in pcs];base=sorted(set(base))
    for i in range(len(base)-len(pcs)+1):
        v=base[i:i+len(pcs)]
        if len({x%12 for x in v})<len(pcs):continue
        cost=abs(np.mean(v)-center)*(1 if prev is None else .5)+(0 if prev is None else sum(min(abs(x-y) for y in prev) for x in v))
        if best is None or cost<best[0]:best=(cost,v)
    return best[1]
class Song:
    def __init__(s,name,bpm,form,swing=0,seed=1,bars=16,final=None):
        s.F=round(240*SR/(bpm*1024));bpm=240*SR/(s.F*1024);s.name,s.bpm,s.swing,s.bars=name,bpm,swing,bars;s.form=[form[i%len(form)] for i in range(bars)];s.final=final or form[0]
        s.rng=np.random.default_rng(seed);s.parts={};s.kicks=[]
    def ch(s,beat):
        if beat>=s.bars*4:return s.final
        c=s.form[int(beat//4)];return c if isinstance(c,str) else c[0 if beat%4<2 else 1]
    def part(s,k,prog,gain=1.,pan=0.,rev=.15,bank=0,duck=0.,hp=0,lp=0,dly=0.):
        s.parts[k]=dict(prog=prog,bank=bank,gain=gain,pan=pan,rev=rev,duck=duck,hp=hp,lp=lp,dly=dly,n=[]);return s
    def add(s,k,beat,dur,note,vel=90,tight=False):
        f=beat%1
        if s.swing and abs(f-.5)<.01:beat+=s.swing*.5*.33*2
        elif s.swing and (abs(f-.25)<.01 or abs(f-.75)<.01):beat+=s.swing*.08
        j=0 if tight else s.rng.normal(0,.006)*s.bpm/60
        for i,x in enumerate(note if isinstance(note,(list,tuple)) else [note]):
            s.parts[k]['n'].append((max(0,beat+j),dur,int(x),int(np.clip(vel+s.rng.normal(0,4),1,127))))
    def mel(s,k,text,start=0,vel=92,tr=0,leg=.94):
        b=start
        for t in text.replace('|',' ').split():
            n,d=t.split('/');d=float(d)
            if n!='r':
                acc=6 if b%4==0 else 3 if b%2==0 else 0;s.add(k,b,d*leg,nn(n)+tr,vel+acc)
            b+=d
        return b
    def comp(s,k,pat,center=62,n=4,bars=None,strum=0,vel=78):
        prev=None
        for br in bars if bars is not None else range(s.bars):
            for o,d,v in pat:
                b=br*4+o;p=voice(s.ch(b),center,n,prev);prev=p
                for i,x in enumerate(p if strum>=0 else p[::-1]):s.add(k,b+abs(strum)*i,d,x,vel*v)
    def arp(s,k,order,step=.5,center=64,n=4,dur=None,vel=74,bars=None):
        prev=None
        for br in bars if bars is not None else range(s.bars):
            for i in range(int(4/step)):
                b=br*4+i*step;p=voice(s.ch(b),center,n,prev);prev=p;q=order[i%len(order)]
                if q is None:continue
                s.add(k,b,dur or step*1.6,p[q%len(p)]+12*(q//len(p)),vel+(8 if i%int(max(1,1/step))==0 else 0))
    def bass(s,k,pat,low=36,vel=92,bars=None):
        """pat: (доля, длина, ступень) r=основной, 5, 8, 3, a=подход к следующему"""
        for br in bars if bars is not None else range(s.bars):
            for o,d,deg in pat:
                b=br*4+o;r,pcs,bs=chord(s.ch(b));q=low+(bs-low)%12
                if deg=='r':x=q
                elif deg=='8':x=q+12
                elif deg=='5':x=q+((pcs[2]-bs)%12)
                elif deg=='3':x=q+((pcs[1]-bs)%12)
                elif deg=='7':x=q+((pcs[3]-bs)%12 if len(pcs)>3 else 10)
                elif deg=='a':
                    nx=low+(chord(s.ch(b+(4-o)))[2]-low)%12;x=nx-1 if s.rng.random()<.5 else nx+1
                s.add(k,b,d,x,vel+(5 if o==0 else 0))
    def drum(s,k,note,beats,vel=90,bars=None,every=4,kick=False):
        for br in bars if bars is not None else range(s.bars):
            for x in beats:
                o,v=(x if isinstance(x,tuple) else (x,1));s.add(k,br*4+o,.2,note,vel*v,tight=kick)
                if kick:s.kicks.append(br*4+o)
    def end(s,hits):
        """концовка на первой доле после последнего такта: (партия, ноты, длина, сила)"""
        B=s.bars*4
        for k,no,d,v in hits:
            no=voice(s.final,no,4) if isinstance(no,int) and no<0 else no;s.add(k,B,d,no,v,tight=True)
    def render(s,out):
        spb=60/s.bpm;T=(s.bars+1)*s.F*1024;bus=np.zeros((T,2));send=np.zeros((T,2));procs=[]
        for k,p in s.parts.items():
            if isinstance(p['prog'],str):
                f=f'/tmp/realto-music/w/{s.name}-{k}';sf.write(f+'.wav',syn.part(p['prog'],p['n'],s.bpm,T),SR,subtype='FLOAT')
                class Z:
                    def wait(q):pass
                procs.append((k,f,Z()));continue
            mid=mido.MidiFile(ticks_per_beat=960);tr=mido.MidiTrack();mid.tracks.append(tr);c=9 if p['bank']==128 else 0
            tr.append(mido.MetaMessage('set_tempo',tempo=mido.bpm2tempo(s.bpm)));tr.append(mido.Message('program_change',channel=c,program=p['prog']))
            ev=[]
            for b,d,x,v in p['n']:ev+=[(int(b*960),1,x,v),(int((b+d)*960)-1,0,x,0)]
            ev.sort();t=0
            for a,on,x,v in ev:tr.append(mido.Message('note_on' if on else 'note_off',channel=c,note=x,velocity=v,time=max(0,a-t)));t=max(t,a)
            tr.append(mido.Message('note_off',channel=c,note=0,velocity=0,time=960*8));f=f'/tmp/realto-music/w/{s.name}-{k}';mid.save(f+'.mid')
            procs.append((k,f,subprocess.Popen(['fluidsynth','-ni','-R','0','-C','0','-g','.6','-r',str(SR),'-O','float','-T','wav','-F',f+'.wav',SF,f+'.mid'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)))
        duck=np.ones(T);e=int(.26*SR);cv=.0+1*(np.arange(e)/e)**1.6
        for b in s.kicks:
            i=int(b*spb*SR)
            if i<T:m=min(e,T-i);duck[i:i+m]=np.minimum(duck[i:i+m],cv[:m])
        s.st={}
        for k,f,pr in procs:
            pr.wait();p=s.parts[k];x,_=sf.read(f+'.wav');os.remove(f+'.wav');x=x[:T];x=np.vstack([x,np.zeros((T-len(x),2))])
            if p['hp']:x=sosfilt(butter(2,p['hp'],'hp',fs=SR,output='sos'),x,axis=0)
            if p['lp']:x=sosfilt(butter(2,p['lp'],'lp',fs=SR,output='sos'),x,axis=0)
            r=np.sqrt((x**2).mean())+1e-9;act=np.abs(x).max(1)>r*.1;r=np.sqrt((x[act]**2).mean());x=x/r*.1*p['gain'] # партии выравниваются по громкости, gain — место в миксе
            a=(p['pan']+1)*np.pi/4;x=x*np.array([np.cos(a),np.sin(a)])*1.414
            if p['duck']:x*=(1-p['duck']*(1-duck))[:,None]
            if p['dly']:
                D=int(.75*spb*SR);y=np.zeros_like(x);y[D:]=x[:-D,::-1]*p['dly'];y[2*D:]+=x[:-2*D]*p['dly']**2;x=x+y
            bus+=x;send+=x*p['rev']
        rg=np.random.default_rng(3);n=int(1.9*SR);ir=rg.standard_normal((n,2))*np.exp(-np.arange(n)/SR*3.4)[:,None];ir[:int(.018*SR)]=0
        ir=sosfilt(butter(1,[250,6500],'bp',fs=SR,output='sos'),ir,axis=0);ir/=np.sqrt((ir**2).sum(0));wet=np.stack([fftconvolve(send[:,c],ir[:,c])[:T] for c in(0,1)],1)
        y=bus+wet;y=sosfilt(butter(2,32,'hp',fs=SR,output='sos'),y,axis=0)
        m=pyln.Meter(SR);y*=10**((-14-m.integrated_loudness(y))/20)
        # мягкая компрессия и ограничитель с упреждением
        for it in range(3):
            pk=np.abs(y).max(1);w=int(.004*SR);from_=np.lib.stride_tricks.sliding_window_view(np.pad(pk,(w,w)),2*w+1).max(1);g=np.minimum(1,.84/np.maximum(from_,1e-6))
            rel=np.exp(-1/(.09*SR));o=np.empty_like(g);c=1.
            for i in range(0,len(g),16):
                q=g[i:i+16].min();c=min(q,1-(1-c)*rel**16);o[i:i+16]=c
            o=fftconvolve(np.pad(o,(w,w),mode='edge'),np.hanning(2*w+1)/np.hanning(2*w+1).sum(),'valid');y=y*np.minimum(o,g*1.0)[:,None] if it==2 else y*o[:,None];y*=10**((-14-m.integrated_loudness(y))/20)
        y=np.clip(y,-.92,.92);f=int(s.F*1024*.6);y[-f:]*=(np.cos(np.linspace(0,np.pi,f))*.5+.5)[:,None]
        sf.write(out,y,SR,subtype='PCM_16');s.y=y;return y
    def clash(s,k):
        """доля длинных нот мелодии на сильных долях, которые дают малую секунду/нону к звуку аккорда"""
        bad=[];tot=0
        for b,d,x,v in s.parts[k]['n']:
            if d<.7 or b>=s.bars*4:continue
            tot+=1;pcs=chord(s.ch(b+.05))[1]
            if x%12 not in pcs and (x-1)%12 in pcs:bad.append((round(b,1),x,s.ch(b+.05)))
        return tot,bad
