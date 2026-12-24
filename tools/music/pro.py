# Третий набор: живые CC0-сэмплы ударных (Sonic Pi), поющий голос (CMU flite slt + WORLD), инструменты MuseScore, сведение через pedalboard
import subprocess, os, sys, json, glob
import numpy as np, pyworld as pw, soundfile as sf, pyloudnorm as pyln
from scipy.signal import resample_poly, butter, sosfilt, fftconvolve
from pedalboard import Pedalboard as PB, Compressor, Limiter, Reverb, HighShelfFilter, LowShelfFilter, PeakFilter, HighpassFilter, LowpassFilter, Chorus, Distortion, Delay, Gain
import eng, syn
from eng import Song, nn, voice, chord, SF
SR=44100; SD='/usr/share/sonic-pi/samples/'
R=np.random.default_rng(11)
_s={}
def smp(name,semi=0,cut=None):
    k=(name,semi,cut)
    if k not in _s:
        x,sr=sf.read(SD+name+'.flac');x=x if x.ndim==2 else np.repeat(x[:,None],2,1)
        r=2**(semi/12)*sr/SR
        if abs(r-1)>1e-6:t=np.arange(0,len(x)-1,r);x=np.stack([np.interp(t,np.arange(len(x)),x[:,c]) for c in(0,1)],1)
        if cut:n=int(cut*SR);x=x[:n].copy();m=min(len(x),int(.03*SR));x[-m:]*=np.linspace(1,0,m)[:,None]
        _s[k]=x/np.abs(x).max()
    return _s[k]
# --- голос
_v={}
def syl(t):
    if t not in _v:
        f=f'/tmp/realto-music/w/s_{t}.wav';subprocess.run(['flite','-voice','slt','-t',t,'-o',f],check=True,stdout=subprocess.DEVNULL)
        x,sr=sf.read(f);e=np.abs(x);i=np.where(e>e.max()*.04)[0];x=x[max(0,i[0]-160):i[-1]+160].astype(float)
        f0,tt=pw.harvest(x,sr,f0_floor=90,f0_ceil=400,frame_period=5);sp=pw.cheaptrick(x,f0,tt,sr);ap=pw.d4c(x,f0,tt,sr)
        en=np.sqrt(sp.sum(1));vo=np.where(f0>0)[0];pk=vo[np.argmax(en[vo])];hi=[q for q in vo if en[q]>en[pk]*.6]
        a=min(hi)+4;b=max(hi)-3;b=max(b,a+3);_v[t]=(sr,f0,sp,ap,a,b)
    return _v[t]
def sing(t,x,dur,v,fm=1.06,glide=None,vib=1.):
    sr,f0,sp,ap,a,b=syl(t);n=int((dur+.05)/.005);tail=min(10,len(f0)-b)
    m=max(1,n-a-tail);w=np.abs(((np.arange(m)*.55)%(2*(b-a)))-(b-a)) if m>(b-a)*1.4 else np.linspace(b-a,0,m);w=a+(b-a)-w # гласная тянется туда-обратно
    ix=np.concatenate([np.arange(a),w,np.arange(b,b+tail)])[:n];n=len(ix);i0=np.floor(ix).astype(int).clip(0,len(f0)-1);i1=np.minimum(i0+1,len(f0)-1);fr=(ix-i0)[:,None]
    S=np.exp(np.log(sp[i0]+1e-16)*(1-fr)+np.log(sp[i1]+1e-16)*fr);A=(ap[i0]*(1-fr)+ap[i1]*fr).clip(1e-6,1)
    K=S.shape[1];q=np.arange(K)/fm;S=np.stack([np.interp(q,np.arange(K),r) for r in S]);tm=np.arange(n)*.005
    st=glide-x if glide is not None else -1.3
    p=st*np.exp(-tm/.028)+vib*.22*np.sin(2*np.pi*5.4*tm)*np.clip((tm-.22)/.2,0,1)+np.cumsum(R.standard_normal(n))*.006
    F=440*2**((x-69+p)/12);S*=(np.sqrt(S.sum(1).max())/np.sqrt(S.sum(1)+1e-12)).clip(1,2)[:,None]**1.2
    y=pw.synthesize(np.ascontiguousarray(F),np.ascontiguousarray(S),np.ascontiguousarray(A*.8),sr,5.0);y=resample_poly(y,441,160);N=min(len(y),int((dur+.05)*SR));y=y[:N]
    f=int(.045*SR);y[-f:]*=np.linspace(1,0,f);return y/(np.sqrt((y**2).mean())+1e-9)*.1*v/90
class Pro(Song):
    def __init__(s,*a,**k):
        super().__init__(*a,**k);s.vx=[];s.hits=[];s.fxs={}
    def voc(s,text,start,tr=0,vel=92,track='ld',leg=.9):
        """слог:нота/длина"""
        b=start;pr=None
        for t in text.replace('|',' ').split():
            q,d=t.split('/');d=float(d)
            if q!='r':
                y,n=q.split(':');x=nn(n)+tr;s.vx.append((b,d*leg,x,vel+(5 if b%4==0 else 0),y,track,pr if leg>.97 else None));pr=x
            else:pr=None
            b+=d
    def hit(s,grp,name,beats,g=1.,semi=0,cut=None,bars=None,pan=0,kick=False,hum=.004):
        for br in bars if bars is not None else range(s.bars):
            for q in beats:
                o,v=q if isinstance(q,tuple) else(q,1)
                s.hits.append((grp,name,br*4+o,g*v,semi,cut,pan,hum))
                if kick:s.kicks.append(br*4+o)
    def render(s,out):
        spb=60/s.bpm;T=(s.bars+1)*s.F*1024;st={};pr=[]
        for k,p in s.parts.items():
            if isinstance(p['prog'],str):st[k]=syn.part(p['prog'],p['n'],s.bpm,T);continue
            import mido
            mid=mido.MidiFile(ticks_per_beat=960);tr=mido.MidiTrack();mid.tracks.append(tr);c=0
            tr.append(mido.MetaMessage('set_tempo',tempo=mido.bpm2tempo(s.bpm)));tr.append(mido.Message('program_change',channel=c,program=p['prog']));ev=[]
            for b,d,x,v in p['n']:ev+=[(int(b*960),1,x,v),(int((b+d)*960)-1,0,x,0)]
            ev.sort();t=0
            for a,on,x,v in ev:tr.append(mido.Message('note_on' if on else 'note_off',channel=c,note=x,velocity=v,time=max(0,a-t)));t=max(t,a)
            f=f'/tmp/realto-music/w/{s.name}-{k}';mid.save(f+'.mid');pr.append((k,f,subprocess.Popen(['fluidsynth','-ni','-R','0','-C','0','-g','.6','-r',str(SR),'-O','float','-T','wav','-F',f+'.wav',SF,f+'.mid'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)))
        for k,f,q in pr:q.wait();x,_=sf.read(f+'.wav');x=x[:T];st[k]=np.vstack([x,np.zeros((T-len(x),2))])
        for b,d,x,v,y,tk,gl in s.vx:
            q=sing(y,x,d*spb,v,glide=gl);i=int(b*spb*SR);k='v_'+tk;st.setdefault(k,np.zeros((T,2)))
            if i<T:q=q[:T-i];st[k][i:i+len(q)]+=q[:,None]
        dr={}
        for grp,name,b,g,semi,cut,pan,hum in s.hits:
            i=int((b*spb+(0 if grp=='kk' else abs(R.normal(0,hum))))*SR);x=smp(name,semi,cut)
            if i>=T:continue
            x=x[:T-i];a=(pan+1)*np.pi/4;dr.setdefault(grp,np.zeros((T,2)))[i:i+len(x)]+=x*g*np.array([np.cos(a),np.sin(a)])*1.414
        duck=np.ones(T);e=int(.24*SR);cv=(np.arange(e)/e)**1.5
        for b in s.kicks:
            i=int(b*spb*SR)
            if i<T:m=min(e,T-i);duck[i:i+m]=np.minimum(duck[i:i+m],cv[:m])
        bus=np.zeros((T,2));send=np.zeros((T,2));f32=lambda x:x.T.astype(np.float32)
        def lay(k,x,p):
            nonlocal bus,send
            if p.get('fx'):x=PB(p['fx'])(f32(x),SR).T[:T]
            if not p.get('raw'):
                r=np.sqrt((x**2).mean())+1e-9;act=np.abs(x).max(1)>r*.1;x=x/np.sqrt((x[act]**2).mean())*.1
            x=x*p.get('gain',1);a=(p.get('pan',0)+1)*np.pi/4;x=x*np.array([np.cos(a),np.sin(a)])*1.414
            if p.get('hp'):x=sosfilt(butter(2,p['hp'],'hp',fs=SR,output='sos'),x,axis=0)
            if p.get('lp'):x=sosfilt(butter(2,p['lp'],'lp',fs=SR,output='sos'),x,axis=0)
            if p.get('duck'):x=x*(1-p['duck']*(1-duck))[:,None]
            if p.get('dly'):D=int(.75*spb*SR);y=np.zeros_like(x);y[D:]=x[:-D,::-1]*p['dly'];y[2*D:]+=x[:-2*D]*p['dly']**2;x=x+y
            bus=bus+x;send=send+x*p.get('rev',0)
            s.lv[k]=float(round(20*np.log10(np.sqrt((x**2).mean())+1e-9),1))
        s.lv={};s.dbg=st
        for k,p in s.parts.items():lay(k,st[k],{**p,'fx':s.fxs.get(k)})
        for k in st:
            if k.startswith('v_'):
                x=st[k];y=x.copy();d1,d2=int(.011*SR),int(.017*SR) # дубли по краям делают голос широким
                y[d1:,0]+=.45*x[:-d1,0];y[d2:,1]+=.45*x[:-d2,1];air=PB([HighpassFilter(3500),Distortion(14),HighpassFilter(6500)])(f32(x),SR).T[:T]
                lay(k,y+air*.35,{**s.vmix[k[2:]],'fx':[HighpassFilter(170),PeakFilter(420,-2.5,1),PeakFilter(3000,3,.8),HighShelfFilter(7000,4),Compressor(-24,3.5,4,90)]})
        for k,x in dr.items():lay(k,x,{'raw':1,**s.dmix[k]})
        wet=PB([HighpassFilter(280),Reverb(.62,.45,1,0,1),LowpassFilter(9000)])(f32(send),SR).T[:T];y=bus+wet*.9
        y=PB([HighpassFilter(30),LowShelfFilter(90,1),PeakFilter(320,-1.5,.8),PeakFilter(4500,1.5,.7),HighShelfFilter(8000,3),Compressor(-13,2,15,120)])(f32(y),SR).T.astype(float)[:T];y=np.tanh(y*1.05)
        m=pyln.Meter(SR)
        y=y*10**((-12-m.integrated_loudness(y))/20);y=PB([Limiter(-2,90)])(f32(y),SR).T.astype(float)[:T];y=y*10**((-14-m.integrated_loudness(y))/20)
        y=np.clip(y,-.9,.9);f=int(s.F*1024*.6);y[-f:]*=(np.cos(np.linspace(0,np.pi,f))*.5+.5)[:,None];sf.write(out,y,SR,subtype='PCM_16');s.y=y;return y
