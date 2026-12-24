from pro import *
P8=[0,.5,1,1.5,2,2.5,3,3.5];six=[(i/4,[1,.4,.75,.45][i%4]) for i in range(16)]
NK=[b for b in range(16) if b not in(7,15)]
def ends(s):
    B=s.bars
    s.hits+=[('kk','bd_haus',B*4,1,0,None,0,0),('cp','perc_snap',B*4,.8,0,None,0,0),('cy','drum_splash_hard',B*4,.5,0,1.8,0,0)];s.kicks.append(B*4)
def trans(s):
    s.part('rs','rise',.42,0,.3)
    for b in(28,60):s.add('rs',b,4,60,95,tight=True)
    s.hit('cy','drum_splash_hard',[0],.5,cut=1.8,bars=[0,8])
def nana():# вокальный дэнс-поп
    s=Pro('nana',122,['C','F','Am','G'],seed=21,final='C')
    s.part('bs','bsaw',1.0,0,.0,duck=.6).part('sb','sub',.62,0,0,duck=.6).part('ch','ssaw',.6,0,.2,duck=.65,hp=230).part('pn',1,.62,0,.12,duck=.3,hp=180).part('pk','plk',.5,.2,.2,dly=.28,duck=.3).part('ld','ssaw',.6,0,.2,dly=.2,duck=.3,hp=400)
    s.vmix={'ld':dict(gain=.95,rev=.2,dly=.14),'hi':dict(gain=.55,rev=.3,pan=.25),'lo':dict(gain=.5,rev=.2,pan=-.25),'hey':dict(gain=.75,rev=.4)}
    s.dmix={'kk':dict(gain=.62),'cp':dict(gain=0.58,rev=.18),'ht':dict(gain=0.31,hp=6000),'cy':dict(gain=0.48,rev=.2),'pc':dict(gain=0.25,rev=.12)}
    s.hit('kk','bd_haus',[0,1,2,3],1,bars=NK,kick=True);s.hit('kk','bd_haus',[0,1],1,bars=[7,15],kick=True)
    s.hit('cp','sn_zome',[1,3],.55,bars=NK);s.hit('cp','perc_snap',[1,3],1);s.hit('cp','sn_dolf',[(3,.5),(3.25,.6),(3.5,.8),(3.75,1)],.7,bars=[7,15])
    s.hit('ht','drum_cymbal_open',[.5,1.5,2.5,3.5],1,semi=3,cut=.16);s.hit('ht','drum_cymbal_closed',six,.6,semi=4,pan=.2);s.hit('pc','elec_wood',[.75,2.25,(3.5,.7)],.8,semi=5,cut=.12,pan=-.4,bars=range(4,16))
    trans(s)
    H='na:G4/.75 na:G4/.75 na:E4/.5 na:G4/.5 na:A4/.5 nah:G4/1 | na:A4/.75 na:A4/.75 na:F4/.5 na:A4/.5 na:C5/.5 nah:A4/1 | na:C5/.75 na:C5/.75 na:A4/.5 na:C5/.5 na:D5/.5 nah:C5/1 | na:B4/.75 na:A4/.75 nah:G4/1 r/1.5'
    for i in range(4):s.voc(H.replace('na:','nah:'),i*16,track='ld')
    for i in(2,3):
        s.voc('nah:E4/.75 nah:E4/.75 nah:C4/.5 nah:E4/.5 nah:F4/.5 nah:E4/1 | nah:F4/.75 nah:F4/.75 nah:C4/.5 nah:F4/.5 nah:A4/.5 nah:F4/1 | nah:A4/.75 nah:A4/.75 nah:E4/.5 nah:A4/.5 nah:B4/.5 nah:A4/1 | nah:G4/.75 nah:F4/.75 nah:D4/1 r/1.5',i*16,track='lo')
        s.voc(H.replace('na:','nah:'),i*16,tr=12,vel=70,track='hi')
    for i in range(4):s.voc('hey:D5/.5 hey:D5/.5',i*16+15,track='hey',vel=100)
    s.comp('pn',[(0,.5,1),(.75,.5,.85),(1.5,.4,.95),(2.5,.4,.9),(3.25,.5,.9)],64,4,vel=94);s.comp('ch',[(0,.6,1),(.75,.6,.9),(1.5,.8,1),(2.5,.6,.9),(3.25,.6,.95)],65,4,vel=92,bars=range(8,16))
    s.arp('pk',[0,2,3,1,4,2,3,5],.25,72,4,dur=.12,vel=70,bars=range(4,16))
    B=[(.5,.4,'r'),(1,.2,'r'),(1.5,.4,'8'),(2.5,.4,'r'),(3,.2,'r'),(3.5,.4,'8')];s.bass('bs',B,33,98);s.bass('sb',[(0,.9,'r'),(1.5,.9,'r'),(2.5,1.3,'r')],33,96)
    L='G5/.75 G5/.75 E5/.5 G5/.5 A5/.5 G5/1 | A5/.75 A5/.75 F5/.5 A5/.5 C6/.5 A5/1 | C6/.75 C6/.75 A5/.5 C6/.5 D6/.5 C6/1 | B5/.75 A5/.75 G5/1 D6/.5 D6/.5 r/.5'
    for i in range(4):s.mel('ld',L,i*16,90 if i>1 else 74,leg=.55)
    ends(s);s.end([('bs',[36],2,100),('sb',[36],2.4,100),('ch',-65,2.6,96),('pn',[48,60,64,67,72],3,98)]);s.vx.append((64,1.6,nn('C5'),100,'hey','ld',None));return s
def oheh():# афро-хаус
    s=Pro('oheh',114,['D','Bm7','G','A','D','F#m7','G','A'],swing=.25,seed=22,final='D')
    s.part('lg','log',1.0,0,.03,duck=.25).part('sb','sub',.55,0,0,duck=.5).part('kl',108,.85,-.2,.25,dly=.24,duck=.15).part('k2','kal',.5,.3,.25,dly=.2).part('gt',24,.6,.35,.16,hp=180).part('pd','wide',.4,0,.35,duck=.5,hp=250).part('mr',12,.5,-.35,.25)
    s.vmix={'ld':dict(gain=.9,rev=.32,dly=.22),'lo':dict(gain=.55,rev=.3,pan=-.3),'hi':dict(gain=.5,rev=.35,pan=.3)}
    s.dmix={'kk':dict(gain=.36),'cp':dict(gain=0.44,rev=.2),'ht':dict(gain=0.29,hp=5500),'cy':dict(gain=0.40,rev=.25),'pc':dict(gain=0.26,rev=.12)}
    s.hit('kk','bd_klub',[0,1,2,3],1,bars=NK,kick=True);s.hit('kk','bd_klub',[0,1,2],1,bars=[7,15],kick=True)
    s.hit('cp','perc_snap2',[1,3],1);s.hit('cp','sn_dub',[(.75,.4),(1.75,.5),(3,.8),(3.75,.4)],.6)
    s.hit('ht','drum_cymbal_closed',six,1,semi=5,pan=.15);s.hit('ht','drum_cymbal_pedal',[.5,1.5,2.5,3.5],1,semi=2)
    s.hit('pc','tabla_na',[(.75,.7),(1.5,.9),(2.75,.7),(3.5,.9)],1,pan=.35,cut=.3);s.hit('pc','tabla_ghe8',[(1.25,.8),(3.25,1)],1,pan=-.35);s.hit('pc','tabla_te1',[(.25,.4),(2.25,.5),(3.75,.6)],.8,pan=.1)
    s.hit('pc','drum_tom_mid_soft',[(3,.6),(3.25,.7),(3.5,.9)],.9,bars=[3,7,11,15]);trans(s)
    K='A5/.5 F#5/.5 D5/.5 A5/.75 B5/.25 A5/.5 F#5/1 | B5/.5 F#5/.5 D5/.5 B5/.75 D6/.25 B5/.5 A5/1 | B5/.5 G5/.5 D5/.5 B5/.75 D6/.25 B5/.5 G5/1 | A5/.5 E5/.5 C#5/.5 E5/.75 A5/.25 C#6/.5 E6/1'
    for i in range(4):s.mel('kl',K,i*16,94,leg=.9)
    for i in(2,3):s.mel('mr',K,i*16,82,leg=.5);s.mel('k2',K,i*16,80,12,leg=.7)
    V='oh:F#4/1 eh:A4/.5 oh:F#4/1.5 r/1 | r/.5 oh:D4/.5 eh:F#4/.5 oh:D4/.5 oh:B3/1 r/1 | oh:G4/1 eh:B4/.5 oh:G4/1.5 r/1 | r/.5 eh:A4/.5 eh:C#5/.5 eh:A4/.5 oh:E4/1.5 r/.5'.replace('eh:','hey:')
    for i in range(4):s.voc(V,i*16,track='ld',leg=.95)
    for i in(2,3):s.voc('oh:D4/1 hey:F#4/.5 oh:D4/1.5 r/1 | r/.5 oh:B3/.5 hey:D4/.5 oh:B3/.5 oh:F#3/1 r/1 | oh:D4/1 hey:G4/.5 oh:D4/1.5 r/1 | r/.5 hey:E4/.5 hey:A4/.5 hey:E4/.5 oh:C#4/1.5 r/.5',i*16,track='lo',leg=.95);s.voc(V,i*16,tr=12,vel=62,track='hi',leg=.95)
    s.comp('gt',[(.5,.3,.8),(.75,.2,.6),(1.5,.3,.9),(2.5,.3,.8),(2.75,.2,.6),(3.5,.3,.9)],62,3,strum=.012,vel=84);s.comp('pd',[(0,3.9,1)],62,4,vel=80)
    s.bass('lg',[(.75,.3,'r'),(1.5,.4,'r'),(2.25,.25,'5'),(2.75,.3,'r'),(3.5,.4,'8')],38,98);s.bass('sb',[(0,1.3,'r'),(2,1.6,'r')],33,92)
    ends(s);s.end([('kl',[nn('D5'),nn('A5'),nn('D6')],2,100),('lg',[38],1,100),('sb',[38],2.4,98),('pd',-62,3,88)]);s.vx.append((64,1.8,nn('F#4'),100,'oh','ld',None));return s
def lala():# фанк-поп
    s=Pro('lala',118,['F','Am7','Bbmaj7','C7','F','Dm7','Bbmaj7','C7'],seed=23,final='F')
    s.part('bs',37,1.0,0,.02,duck=.25).part('b2','sub',.5,0,0,duck=.4).part('gt',27,.7,.42,.08,hp=300).part('g2',28,.5,-.42,.08,hp=300).part('br',61,.62,.1,.18,hp=200).part('st',48,.45,-.1,.3,hp=300,duck=.2).part('ep',4,.55,-.25,.14,duck=.2).part('wh','plk2',.5,.15,.25,dly=.2)
    s.vmix={'ld':dict(gain=.95,rev=.18,dly=.12),'lo':dict(gain=.55,rev=.2,pan=-.3),'hi':dict(gain=.5,rev=.3,pan=.3)}
    s.dmix={'kk':dict(gain=.6),'cp':dict(gain=0.58,rev=.16),'ht':dict(gain=0.31,hp=6000),'cy':dict(gain=0.44,rev=.2),'pc':dict(gain=0.20,rev=.12)}
    s.hit('kk','bd_haus',[0,1,2,3],1,bars=NK,kick=True);s.hit('kk','bd_haus',[0,1,2],1,bars=[7,15],kick=True)
    s.hit('cp','sn_generic',[1,3],.8,semi=2,cut=.3);s.hit('cp','perc_snap',[1,3],.9);s.hit('cp','drum_snare_hard',[(3,.5),(3.25,.7),(3.5,.8),(3.75,1)],.7,bars=[7,15])
    s.hit('ht','drum_cymbal_open',[.5,1.5,2.5,3.5],1,semi=2,cut=.2);s.hit('ht','drum_cymbal_closed',six,.8,semi=3,pan=.2);s.hit('pc','drum_cowbell',[(.5,.6),(1.5,1),(2.75,.6),(3.5,.9)],.7,semi=2,cut=.12,pan=-.3,bars=range(8,16));trans(s)
    V='la:A4/.5 la:C5/.5 la:C5/.5 la:A4/1 la:C5/.5 la:D5/1 | la:C5/.5 la:A4/.5 la:G4/.5 la:A4/1.5 r/1 | la:A4/.5 la:D5/.5 la:D5/.5 la:A4/1 la:D5/.5 la:F5/1 | la:E5/.5 la:D5/.5 la:C5/.5 la:G4/1.5 r/1'.replace('la:','lah:')
    for i in range(4):s.voc(V,i*16,track='ld',leg=.88)
    for i in(2,3):s.voc('lah:F4/.5 lah:A4/.5 lah:A4/.5 lah:F4/1 lah:A4/.5 lah:A4/1 | lah:A4/.5 lah:F4/.5 lah:E4/.5 lah:F4/1.5 r/1 | lah:F4/.5 lah:A4/.5 lah:A4/.5 lah:F4/1 lah:A4/.5 lah:D5/1 | lah:C5/.5 lah:Bb4/.5 lah:G4/.5 lah:E4/1.5 r/1',i*16,track='lo',leg=.88);s.voc(V,i*16,tr=12,vel=58,track='hi',leg=.88)
    s.bass('bs',[(0,.4,'r'),(.75,.2,'8'),(1,.2,'r'),(1.5,.35,'5'),(2,.35,'r'),(2.75,.2,'8'),(3,.2,'5'),(3.25,.2,'7'),(3.5,.35,'a')],29,104);s.bass('b2',[(0,.9,'r'),(2,.9,'r')],29,92)
    G=[(0,.1,.6),(.25,.1,1),(.5,.1,.5),(.75,.18,.95),(1.25,.1,.7),(1.5,.18,1),(2.25,.1,1),(2.5,.1,.5),(2.75,.18,.9),(3.25,.1,.7),(3.5,.18,1)]
    s.comp('gt',G,69,3,strum=.006,vel=90);s.comp('g2',[(.5,.2,1),(1.75,.15,.8),(2.5,.2,1),(3.75,.15,.8)],62,3,strum=-.006,vel=84);s.comp('ep',[(0,.8,1),(1.5,.4,.85),(2.5,1.1,.9)],62,4,vel=84)
    s.comp('br',[(2.5,.2,.9),(3,.2,1),(3.5,.4,1)],68,3,bars=[1,3,5,7,9,11,13,15],vel=108);s.comp('st',[(0,3.8,1)],74,3,bars=range(8,16),vel=88)
    for i in range(4):s.mel('wh','A5/.5 C6/.5 C6/.5 A5/1 C6/.5 D6/1 | C6/.5 A5/.5 G5/.5 A5/1.5 r/1 | A5/.5 D6/.5 D6/.5 A5/1 D6/.5 F6/1 | E6/.5 D6/.5 C6/.5 G5/1.5 r/1',i*16,84,leg=.5)
    ends(s);s.end([('bs',[29],2,106),('b2',[29],2.2,98),('br',[65,69,72,77],.7,110),('ep',-62,2.6,92),('gt',-69,1,96)]);s.vx.append((64,1.2,nn('F4'),100,'lah','ld',None));s.vx.append((64,1.2,nn('C5'),90,'lah','hi',None));return s
if __name__=='__main__':
    s=globals()[sys.argv[1]]()
    if len(sys.argv)>2:
        s.vx=[];s.name+='-inst'
        for k in('ld','wh','kl'):
            if k in s.parts:s.parts[k]['gain']*=1.5
    y=s.render(f'o/{s.name}.wav');m=pyln.Meter(SR)
    mono=y.mean(1);F=np.abs(np.fft.rfft(mono))**2;fr=np.fft.rfftfreq(len(mono),1/SR);E=F.sum();b=[round(100*F[(fr>=a)&(fr<z)].sum()/E,1) for a,z in((0,120),(120,400),(400,2000),(2000,6000),(6000,20000))]
    json.dump(dict(F=s.F,bpm=s.bpm),open(f'o/{s.name}.json','w'))
    subprocess.run(['ffmpeg','-v','error','-y','-i',f'o/{s.name}.wav','-c:a','libmp3lame','-b:a','192k',f'o/{s.name}.mp3'],check=True)
    print(s.name,round(s.bpm,2),s.F,'LUFS %.1f first4 %.1f pk %.2f'%(m.integrated_loudness(y),m.integrated_loudness(y[:SR*4]),np.abs(y).max()),'crest %.1f'%(20*np.log10(np.abs(y).max()/np.sqrt((y**2).mean()))),'bands',b,s.lv)

    from collections import Counter
    err=[]
    for b,d,x,v,yy,tk,gl in s.vx:
        if tk!='ld' or d<.6:continue
        q=sing(yy,x,d*60/s.bpm,v)[::3].copy();f,_=pw.harvest(np.ascontiguousarray(q[int(len(q)*.35):]),14700,f0_floor=120,f0_ceil=1100);f=f[f>0]
        err.append(round(69+12*np.log2(np.median(f)/440)-x,2) if len(f) else None)
    print('pitch err',Counter(err).most_common(6))
    for k in s.parts:
        if s.parts[k]['prog']!='drum':
            c=s.clash(k)
            if c[1]:print('clash',k,len(c[1]),c[0],c[1][:4])
