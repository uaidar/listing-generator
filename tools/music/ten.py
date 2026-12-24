from pro import *
P8=[0,.5,1,1.5,2,2.5,3,3.5];six=[(i/4,[1,.4,.75,.45][i%4]) for i in range(16)]
NK=[b for b in range(16) if b not in(7,15)]
UP=(1,2,3)
def ends(s):
    B=s.bars
    s.hits+=[('kk','bd_haus',B*4,1,0,None,0,0),('cp','perc_snap',B*4,.8,0,None,0,0),('cy','drum_splash_hard',B*4,.5,0,1.8,0,0)];s.kicks.append(B*4)
def trans(s):
    s.part('rs','rise',.42,0,.3)
    for b in(12,28,60):s.add('rs',b,4,60,95,tight=True)
    s.hit('cy','drum_splash_hard',[0],.5,cut=1.8,bars=[0,4,8])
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
    for i in UP:
        s.voc('nah:E4/.75 nah:E4/.75 nah:C4/.5 nah:E4/.5 nah:F4/.5 nah:E4/1 | nah:F4/.75 nah:F4/.75 nah:C4/.5 nah:F4/.5 nah:A4/.5 nah:F4/1 | nah:A4/.75 nah:A4/.75 nah:E4/.5 nah:A4/.5 nah:B4/.5 nah:A4/1 | nah:G4/.75 nah:F4/.75 nah:D4/1 r/1.5',i*16,track='lo')
        s.voc(H.replace('na:','nah:'),i*16,tr=12,vel=70,track='hi')
    for i in range(4):s.voc('hey:D5/.5 hey:D5/.5',i*16+15,track='hey',vel=100)
    s.comp('pn',[(0,.5,1),(.75,.5,.85),(1.5,.4,.95),(2.5,.4,.9),(3.25,.5,.9)],64,4,vel=94);s.comp('ch',[(0,.6,1),(.75,.6,.9),(1.5,.8,1),(2.5,.6,.9),(3.25,.6,.95)],65,4,vel=92,bars=range(4,16))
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
    for i in UP:s.mel('mr',K,i*16,82,leg=.5);s.mel('k2',K,i*16,80,12,leg=.7)
    V='oh:F#4/1 eh:A4/.5 oh:F#4/1.5 r/1 | r/.5 oh:D4/.5 eh:F#4/.5 oh:D4/.5 oh:B3/1 r/1 | oh:G4/1 eh:B4/.5 oh:G4/1.5 r/1 | r/.5 eh:A4/.5 eh:C#5/.5 eh:A4/.5 oh:E4/1.5 r/.5'.replace('eh:','hey:')
    for i in range(4):s.voc(V,i*16,track='ld',leg=.95)
    for i in UP:s.voc('oh:D4/1 hey:F#4/.5 oh:D4/1.5 r/1 | r/.5 oh:B3/.5 hey:D4/.5 oh:B3/.5 oh:F#3/1 r/1 | oh:D4/1 hey:G4/.5 oh:D4/1.5 r/1 | r/.5 hey:E4/.5 hey:A4/.5 hey:E4/.5 oh:C#4/1.5 r/.5',i*16,track='lo',leg=.95);s.voc(V,i*16,tr=12,vel=62,track='hi',leg=.95)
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
    s.hit('ht','drum_cymbal_open',[.5,1.5,2.5,3.5],1,semi=2,cut=.2);s.hit('ht','drum_cymbal_closed',six,.8,semi=3,pan=.2);s.hit('pc','drum_cowbell',[(.5,.6),(1.5,1),(2.75,.6),(3.5,.9)],.7,semi=2,cut=.12,pan=-.3,bars=range(4,16));trans(s)
    V='la:A4/.5 la:C5/.5 la:C5/.5 la:A4/1 la:C5/.5 la:D5/1 | la:C5/.5 la:A4/.5 la:G4/.5 la:A4/1.5 r/1 | la:A4/.5 la:D5/.5 la:D5/.5 la:A4/1 la:D5/.5 la:F5/1 | la:E5/.5 la:D5/.5 la:C5/.5 la:G4/1.5 r/1'.replace('la:','lah:')
    for i in range(4):s.voc(V,i*16,track='ld',leg=.88)
    for i in UP:s.voc('lah:F4/.5 lah:A4/.5 lah:A4/.5 lah:F4/1 lah:A4/.5 lah:A4/1 | lah:A4/.5 lah:F4/.5 lah:E4/.5 lah:F4/1.5 r/1 | lah:F4/.5 lah:A4/.5 lah:A4/.5 lah:F4/1 lah:A4/.5 lah:D5/1 | lah:C5/.5 lah:Bb4/.5 lah:G4/.5 lah:E4/1.5 r/1',i*16,track='lo',leg=.88);s.voc(V,i*16,tr=12,vel=58,track='hi',leg=.88)
    s.bass('bs',[(0,.4,'r'),(.75,.2,'8'),(1,.2,'r'),(1.5,.35,'5'),(2,.35,'r'),(2.75,.2,'8'),(3,.2,'5'),(3.25,.2,'7'),(3.5,.35,'a')],29,104);s.bass('b2',[(0,.9,'r'),(2,.9,'r')],29,92)
    G=[(0,.1,.6),(.25,.1,1),(.5,.1,.5),(.75,.18,.95),(1.25,.1,.7),(1.5,.18,1),(2.25,.1,1),(2.5,.1,.5),(2.75,.18,.9),(3.25,.1,.7),(3.5,.18,1)]
    s.comp('gt',G,69,3,strum=.006,vel=90);s.comp('g2',[(.5,.2,1),(1.75,.15,.8),(2.5,.2,1),(3.75,.15,.8)],62,3,strum=-.006,vel=84);s.comp('ep',[(0,.8,1),(1.5,.4,.85),(2.5,1.1,.9)],62,4,vel=84)
    s.comp('br',[(2.5,.2,.9),(3,.2,1),(3.5,.4,1)],68,3,bars=[1,3,5,7,9,11,13,15],vel=108);s.comp('st',[(0,3.8,1)],74,3,bars=range(4,16),vel=88)
    for i in range(4):s.mel('wh','A5/.5 C6/.5 C6/.5 A5/1 C6/.5 D6/1 | C6/.5 A5/.5 G5/.5 A5/1.5 r/1 | A5/.5 D6/.5 D6/.5 A5/1 D6/.5 F6/1 | E6/.5 D6/.5 C6/.5 G5/1.5 r/1',i*16,84,leg=.5)
    ends(s);s.end([('bs',[29],2,106),('b2',[29],2.2,98),('br',[65,69,72,77],.7,110),('ep',-62,2.6,92),('gt',-69,1,96)]);s.vx.append((64,1.2,nn('F4'),100,'lah','ld',None));s.vx.append((64,1.2,nn('C5'),90,'lah','hi',None));return s

def hop():# зайчик: прыгучий, озорной
    s=Pro('hop',112,['C','Am7','Dm7','G7'],swing=.4,seed=31,final='C')
    s.part('pz',45,.75,-.15,.16).part('p2',45,.5,.35,.16).part('bs',32,.85,0,.03).part('sb','sub',.42,0,0,duck=.3).part('xy',13,.8,.1,.22,dly=.14).part('wh',78,.5,-.1,.28,dly=.14).part('cl',71,.45,.3,.16).part('ac',21,.32,-.35,.14,hp=250)
    s.vmix={'ld':dict(gain=.85,rev=.22),'hi':dict(gain=.45,rev=.25,pan=.25)}
    s.dmix={'kk':dict(gain=.5),'cp':dict(gain=.55,rev=.16),'ht':dict(gain=.26,hp=6000),'cy':dict(gain=.35,rev=.2),'pc':dict(gain=.3,rev=.12)}
    s.hit('kk','bd_haus',[0,(1.5,.7),2],1,bars=NK,kick=True);s.hit('kk','bd_haus',[0],1,bars=[7,15],kick=True)
    s.hit('cp','perc_snap',[1,3],1);s.hit('cp','sn_zome',[1,3],.45,bars=range(4,16));s.hit('ht','drum_cymbal_closed',[(x,.6 if x%1==0 else 1) for x in P8],1,semi=4);s.hit('pc','elec_wood',[(1.5,.8),(2.5,.6),(3.5,1)],1,semi=7,cut=.1,pan=-.3);s.hit('pc','elec_pop',[(3.75,1)],1,semi=3,pan=.3);trans(s)
    H='G5/.5 E5/.5 G5/.5 C6/1 A5/.5 G5/1 | A5/.5 G5/.5 E5/.5 A5/1 G5/.5 E5/1 | F5/.5 D5/.5 F5/.5 A5/1 C6/.5 A5/1 | B5/.5 A5/.5 G5/.5 D6/1 r/1.5'
    for i in range(4):s.mel('xy',H,i*16,94,leg=.5);s.voc('r/3 hop:G4/.5 hop:G4/.5 | r/4 | r/3 hop:A4/.5 hop:A4/.5 | r/2.5 hop:G4/.5 hop:B4/.5 hop:D5/.5',i*16,leg=.7,vel=98)
    for i in UP:s.mel('wh',H,i*16,86,leg=.85);s.voc('r/3 hop:E5/.5 hop:E5/.5 | r/4 | r/3 hop:F5/.5 hop:F5/.5 | r/2.5 hop:D5/.5 hop:G5/.5 hop:B5/.5',i*16,track='hi',leg=.7);s.mel('cl','r/3 C5/.5 B4/.5 | A4/1 r/2 G4/.5 A4/.5 | D5/1 r/2 E5/.5 F5/.5 | G5/1 r/3',i*16,82,leg=.8)
    s.comp('pz',[(.5,.25,1),(1.5,.25,.9),(2.5,.25,1),(3.5,.25,.9)],64,4,vel=96);s.comp('p2',[(0,.25,.8),(2,.25,.8)],72,3,vel=88,bars=range(4,16));s.comp('ac',[(.5,.3,.9),(1.5,.3,1),(2.5,.3,.9),(3.5,.3,1)],60,3,bars=range(4,16),vel=84)
    s.bass('bs',[(0,.5,'r'),(1,.4,'5'),(2,.5,'r'),(3,.4,'5'),(3.5,.3,'a')],36,98);s.bass('sb',[(0,.6,'r'),(2,.6,'r')],36,90)
    ends(s);s.end([('xy',[nn('C6'),nn('G5')],.6,100),('pz',[48,60,64,67,72],.5,104),('bs',[36],1.2,100),('sb',[36],1.4,96)]);s.vx.append((64,.5,nn('C5'),104,'hop','ld',None));return s
def sled():# детектив: крадущийся фанк-джаз
    s=Pro('sled',100,['C6','C6','F9','G7'],swing=.55,seed=32,final='C6')
    s.part('bs',32,1.05,0,.03).part('sb','sub',.35,0,0).part('tp',59,.8,.05,.25,dly=.14).part('vb',11,.55,.35,.25).part('pn',0,.5,-.3,.14).part('cl',71,.5,-.15,.2).part('br',61,.45,.1,.18,hp=200)
    s.vmix={};s.dmix={'kk':dict(gain=.46),'cp':dict(gain=.55,rev=.2),'ht':dict(gain=.3,hp=5000),'cy':dict(gain=.35,rev=.2),'pc':dict(gain=.22,rev=.2)}
    s.hit('kk','bd_klub',[0,(1.75,.6),2.5],1,bars=NK,kick=True);s.hit('kk','bd_klub',[0],1,bars=[7,15],kick=True)
    s.hit('cp','perc_snap',[1,3],1.1);s.hit('cp','drum_snare_soft',[1,3],.8,bars=range(4,16));s.hit('ht','drum_cymbal_pedal',[1,3],1,semi=2);s.hit('ht','drum_cymbal_soft',[(0,.6),(1,.8),(1.5,.5),(2,.6),(3,.8),(3.5,.5)],.8,semi=3,cut=.25);s.hit('pc','elec_tick',[(x,.7) for x in P8],1,semi=-5);trans(s)
    H='r/.5 G4/.5 A4/.5 C5/1 A4/.5 E5/1 | r/.5 G4/.5 A4/.5 C5/.5 D5/.5 E5/.5 G5/1 | r/.5 A4/.5 C5/.5 Eb5/1 D5/.5 C5/1 | B4/.5 D5/.5 F5/1 D5/.5 B4/.5 G4/1'
    for i in range(4):s.mel('tp',H,i*16,98,leg=.8)
    for i in UP:s.mel('vb',H,i*16,80,12,leg=.8);s.mel('cl','r/3 E4/.5 F4/.5 | G4/1 r/2 A4/.5 G4/.5 | A4/1 r/2 C5/.5 A4/.5 | B4/1 r/3',i*16,84)
    s.comp('pn',[(1.5,.2,.9),(3.5,.25,1)],62,4,vel=88);s.comp('br',[(3,.2,1),(3.5,.2,1)],67,3,bars=[7,11,15],vel=104)
    s.bass('bs',[(0,.9,'r'),(1,.9,'3'),(2,.9,'5'),(3,.6,'7'),(3.5,.4,'a')],36,100);s.bass('sb',[(0,.8,'r'),(2,.8,'5')],36,88)
    ends(s);s.end([('tp',[nn('G5')],.5,104),('br',[60,64,67,69],.4,112),('pn',[48,60,64,67,69],1.6,96),('bs',[36],1.6,100)]);return s
def lounge():# спокойный стильный бит, светлый
    s=Pro('lounge',88,['Dmaj9','Bm7','Gmaj7','A7'],swing=.3,seed=33,final='Dmaj9')
    s.part('ep',4,.95,-.1,.2,duck=.25).part('gt',24,.75,.3,.22,dly=.18).part('bs',33,.85,0,.02,duck=.3).part('sb','sub',.6,0,0,duck=.4).part('kl','bell',.42,.15,.35,dly=.25).part('pd','wide',.32,0,.35,duck=.4,hp=250).part('fl',73,.42,-.2,.3,dly=.16)
    s.vmix={'ld':dict(gain=.4,rev=.45,dly=.2)};s.dmix={'kk':dict(gain=.5),'cp':dict(gain=.5,rev=.16),'ht':dict(gain=.28,hp=5500),'cy':dict(gain=.3,rev=.25),'pc':dict(gain=.25,rev=.2)}
    s.hit('kk','bd_klub',[0,(1.75,.7),2.5],1,bars=NK,kick=True);s.hit('kk','bd_klub',[0],1,bars=[7,15],kick=True)
    s.hit('cp','sn_dub',[1,3],.8);s.hit('cp','perc_snap',[1,3],.7);s.hit('ht','drum_cymbal_closed',[(i/4,[1,.35,.8,.5][i%4]) for i in range(16)],1,semi=4,pan=.2,bars=range(4,16));s.hit('ht','drum_cymbal_closed',P8,.9,semi=4,pan=.2,bars=range(4));s.hit('pc','tabla_te1',[(.75,.7),(2.25,.8),(3.75,.6)],1,pan=-.35,bars=range(4,16));trans(s)
    H='r/.5 F#5/.5 A5/.5 F#5/.5 E5/.5 D5/1.5 | r/.5 D5/.5 F#5/.5 A5/1 F#5/1.5 | r/.5 B5/.5 A5/.5 F#5/.5 G5/.5 D5/1.5 | r/.5 E5/.5 G5/.5 A5/1 E5/1.5'
    for i in range(4):s.mel('gt',H,i*16,94)
    for i in UP:s.mel('kl',H,i*16,78,leg=.9);s.voc('ooh:A4/4 | ooh:F#4/4 | ooh:B4/4 | ooh:A4/4',i*16,leg=.98,vel=80)
    for i in(2,3):s.mel('fl','F#5/3 E5/1 | D5/3 F#5/1 | B5/3 A5/1 | C#5/2 E5/2',i*16,82)
    s.comp('ep',[(0,1.3,1),(1.5,.4,.8),(2.5,1.2,.9)],62,4,strum=.01,vel=86);s.comp('pd',[(0,3.9,1)],62,4,vel=80,bars=range(4,16))
    for k in('bs','sb'):s.bass(k,[(0,1.4,'r'),(1.75,.5,'8'),(2.5,.9,'r'),(3.5,.4,'5')],33,94)
    ends(s);s.end([('ep',-62,2.6,92),('gt',[nn('D5'),nn('F#5'),nn('A5')],2.4,94),('sb',[38],2.4,96)]);return s
def premiera():# торжественная премьера, половинный ритм
    s=Pro('premiera',90,['F','C','Bb','C'],seed=34,final='F')
    s.part('pn',0,.9,-.05,.25).part('st',48,.75,0,.35,hp=160,duck=.2).part('ch',52,.45,0,.4,hp=250).part('sb','b808',.95,0,0,duck=.3).part('sp',45,.55,.25,.2).part('hn',60,.55,-.15,.3).part('ld','bell',.4,.1,.4,dly=.3).part('ss','ssaw',.42,0,.25,duck=.45,hp=250)
    s.vmix={'ld':dict(gain=.5,rev=.5,dly=.2)};s.dmix={'kk':dict(gain=.62,rev=.05),'cp':dict(gain=.65,rev=.35),'ht':dict(gain=.28,hp=6000),'cy':dict(gain=.5,rev=.35),'pc':dict(gain=.5,rev=.3)}
    s.hit('kk','bd_boom',[0],.8,cut=.6,bars=range(4),kick=True);s.hit('kk','bd_haus',[0,(1.5,.8),(2.5,.7)],1,bars=[4,5,6]+list(range(8,15)),kick=True);s.hit('kk','bd_haus',[0],1,bars=[7,15],kick=True)
    s.hit('cp','sn_dolf',[2],1,bars=range(4,16));s.hit('cp','perc_snap',[2],1);s.hit('ht','drum_cymbal_closed',[(i/4,[1,.4,.7,.4][i%4]) for i in range(16)]+[(3.625,.6),(3.875,.7)],1,semi=5,bars=range(4,16),pan=.15);s.hit('pc','drum_tom_lo_hard',[(3,.6),(3.25,.7),(3.5,.9),(3.75,1)],1,bars=[3,7,15]);trans(s)
    H='A5/1.5 C6/.5 F6/2 | E6/1.5 C6/.5 G5/2 | F5/1 Bb5/1 D6/1.5 C6/.5 | C6/1 G5/1 E6/2'
    for i in range(4):s.mel('pn',H,i*16,98);s.mel('ld',H,i*16,72)
    for i in UP:s.mel('st',H,i*16,94,leg=1);s.mel('ch',H,i*16,84,-12,leg=1);s.mel('hn','F4/2 A4/2 | G4/2 E4/2 | F4/2 D4/2 | G4/2 C5/2',i*16,92)
    s.comp('pn',[(0,1,.9),(1,.9,.7),(2,1,.8),(3,.9,.7)],58,3,vel=78);s.arp('sp',[0,1,2,3,2,1,2,1],.5,64,4,dur=.2,vel=88);s.comp('ss',[(0,1.4,1),(1.5,.9,.9),(2.5,1.4,1)],62,4,vel=92,bars=range(8,16))
    s.bass('sb',[(0,1.4,'r'),(1.5,.9,'r'),(2.5,1.3,'r')],29,98)
    ends(s);s.end([('pn',[41,53,60,65,69,77],3,108),('st',-65,3,100),('ch',[65,69,72],3,92),('sb',[29],3,104),('hn',[53,60],2.6,98)]);return s
def novosti():# выпуск новостей, но современный
    s=Pro('novosti',104,['D','A','G','A','D','Bm7','G','A'],seed=35,final='D')
    s.part('pu','plk2',.6,.2,.12,dly=.18,duck=.3).part('br',61,.8,0,.2,hp=160).part('st',48,.55,-.1,.28,hp=220).part('bs','bsaw',.95,0,0,duck=.5).part('sb','sub',.5,0,0,duck=.5).part('xy',13,.4,.3,.2).part('ch','ssaw',.4,0,.18,duck=.6,hp=250).part('tm',47,.4,0,.25)
    s.vmix={};s.dmix={'kk':dict(gain=.58),'cp':dict(gain=.55,rev=.18),'ht':dict(gain=.28,hp=6000),'cy':dict(gain=.42,rev=.2),'pc':dict(gain=.24,rev=.12)}
    s.hit('kk','bd_haus',[0,1,2,3],1,bars=NK,kick=True);s.hit('kk','bd_haus',[0,1],1,bars=[7,15],kick=True);s.hit('cp','sn_zome',[1,3],.6);s.hit('cp','perc_snap',[1,3],.9)
    s.hit('ht','drum_cymbal_closed',six,1,semi=4);s.hit('ht','drum_cymbal_open',[.5,1.5,2.5,3.5],.7,semi=3,cut=.14,bars=range(4,16));s.hit('pc','elec_blip2',[(i/4,.8 if i%3 else 1) for i in(0,1,3,4,6,7,9,11,12,14)],.8,semi=5,cut=.08,pan=-.35);s.hit('cp','sn_dolf',[(3,.6),(3.25,.7),(3.5,.8),(3.75,1)],.7,bars=[7,15]);trans(s)
    H='D5/.75 D5/.25 F#5/.5 A5/1 F#5/.5 D6/1 | C#6/.75 A5/.25 E5/.5 A5/1.5 r/1 | B5/.75 B5/.25 A5/.5 G5/1 B5/.5 D6/1 | C#6/1 B5/.5 A5/1.5 r/1'
    for i in range(4):s.mel('br',H,i*16,102,-12 if i==0 else 0,leg=.75)
    for i in UP:s.mel('st',H,i*16,94);s.mel('xy',H,i*16,84,12,leg=.4)
    s.arp('pu',[0,1,2,4,2,1,3,2],.25,70,4,dur=.1,vel=78);s.comp('ch',[(0,.6,1),(.75,.5,.9),(1.5,.8,1),(2.5,.5,.9),(3,.8,1)],64,4,vel=90,bars=range(4,16))
    s.bass('bs',[(i/2,.4,'8' if i in(3,7) else 'r') for i in range(8)],33,98);s.bass('sb',[(0,.9,'r'),(2,.9,'r')],33,92);s.drum('tm',38,[(3.5,.8),(3.75,1)],96,bars=[3,7,15])
    ends(s);s.end([('br',[62,66,69,74],1,112),('st',-68,2.4,100),('bs',[38],1.6,102),('sb',[38],2,98),('ch',-64,2,96)]);return s
def utro():# солнечное утро: гитара, свист, хлопки
    s=Pro('utro',104,['G','C','G','D','Em7','C','G','D'],seed=36,final='G')
    s.part('gt',25,.95,-.25,.12,hp=110).part('uk',24,.6,.35,.12,hp=200).part('bs',32,.8,0,.03,duck=.2).part('sb','sub',.42,0,0,duck=.3).part('wh',78,.75,.05,.3,dly=.16).part('gl',9,.45,.2,.28).part('pn',0,.5,-.1,.15,hp=160).part('st',48,.35,0,.3,hp=250)
    s.vmix={'ld':dict(gain=.75,rev=.3),'hi':dict(gain=.45,rev=.35,pan=.3)};s.dmix={'kk':dict(gain=.55),'cp':dict(gain=.6,rev=.22),'ht':dict(gain=.26,hp=6000),'cy':dict(gain=.35,rev=.2),'pc':dict(gain=.3,rev=.12)}
    s.hit('kk','bd_haus',[0,1,2,3],.9,bars=NK,kick=True);s.hit('kk','bd_haus',[0,1,2],.9,bars=[7,15],kick=True);s.hit('cp','perc_snap',[1,3],1);s.hit('cp','sn_generic',[1,3],.5,semi=3,cut=.25,bars=range(4,16));s.hit('cp','perc_snap',[(3.5,.8)],1,bars=[1,3,5,7,9,11,13,15])
    s.hit('ht','drum_cymbal_closed',six,1,semi=5,pan=.2);s.hit('pc','drum_tom_mid_soft',[(2.5,.7),(3,.8),(3.5,1)],.9,bars=[3,7,11,15]);trans(s)
    A='B5/.5 B5/.5 A5/.5 B5/1 D6/.5 B5/1 | G5/.5 G5/.5 E5/.5 G5/1 A5/.5 G5/1 | B5/.5 B5/.5 A5/.5 B5/1 D6/.5 G6/1 | F#6/.5 E6/.5 D6/.5 A5/1.5 r/1'
    B='B5/.5 B5/.5 A5/.5 G5/1 A5/.5 B5/1 | C6/.5 C6/.5 B5/.5 C6/1 D6/.5 E6/1 | D6/.5 D6/.5 B5/.5 D6/1 E6/.5 D6/1 | A5/.5 B5/.5 A5/.5 D6/1.5 r/1'
    for i in range(4):s.mel('wh',B if i%2 else A,i*16,94,leg=.85);s.voc('r/15 hey:D5/.5 hey:D5/.5',i*16,vel=100);s.voc('r/7 hey:G4/1',i*16,vel=94)
    for i in UP:s.mel('gl',B if i%2 else A,i*16,82,leg=.5);s.voc('r/15 hey:F#5/.5 hey:A5/.5',i*16,track='hi',vel=94)
    s.comp('gt',[(0,.45,1),(.5,.3,.6),(1,.45,.9),(1.5,.4,.8),(2,.3,.6),(2.5,.45,.95),(3,.45,.8),(3.5,.4,.8)],58,4,strum=.018,vel=92);s.comp('uk',[(0,.3,.9),(1,.25,1),(1.5,.25,.7),(2.5,.25,.9),(3,.25,1),(3.5,.25,.7)],69,4,strum=.012,vel=90)
    s.comp('pn',[(0,.9,1),(1.5,.4,.8),(2.5,1,.9)],62,4,vel=88,bars=range(4,16));s.comp('st',[(0,3.9,1)],70,3,vel=82,bars=range(8,16));s.bass('bs',[(0,.8,'r'),(1.5,.4,'5'),(2,.8,'r'),(3.5,.4,'a')],31,98);s.bass('sb',[(0,.9,'r'),(2,.9,'r')],31,90)
    ends(s);s.end([('gt',[43,50,55,59,62,67],2.6,104),('uk',-69,2,96),('wh',[nn('G5')],1,96),('bs',[31],2,100),('gl',[nn('G5'),nn('D6')],1.4,92)]);s.vx.append((64,.6,nn('G4'),104,'hey','ld',None));return s
def quiz():# викторина: тикают часы, ответ всё ближе
    s=Pro('quiz',116,['Bb','Gm7','Eb','F7'],seed=37,final='Bb')
    s.part('pz',45,.8,-.15,.14).part('mr',12,.85,.15,.2,dly=.14).part('bs','bsaw',.8,0,0,duck=.4).part('sb','sub',.5,0,0,duck=.4).part('br',61,.55,0,.18,hp=200).part('pk','plk',.5,.3,.2,dly=.2,duck=.3).part('ch','ssaw',.35,0,.18,duck=.6,hp=250).part('xy',13,.4,-.25,.2)
    s.vmix={'ld':dict(gain=.6,rev=.3,dly=.12)};s.dmix={'kk':dict(gain=.56),'cp':dict(gain=.55,rev=.18),'ht':dict(gain=.27,hp=6000),'cy':dict(gain=.4,rev=.2),'pc':dict(gain=.34,rev=.14)}
    s.hit('kk','bd_haus',[0,1,2,3],1,bars=NK,kick=True);s.hit('kk','bd_haus',[0,1],1,bars=[7,15],kick=True);s.hit('cp','perc_snap',[1,3],1);s.hit('cp','sn_zome',[1,3],.5,bars=range(4,16))
    s.hit('pc','elec_wood',[0,1,2,3],1,semi=9,cut=.07,pan=-.2);s.hit('pc','elec_wood',[.5,1.5,2.5,3.5],.8,semi=4,cut=.07,pan=.2);s.hit('ht','drum_cymbal_closed',six,.9,semi=4,bars=range(4,16));s.hit('ht','drum_cymbal_open',[.5,1.5,2.5,3.5],.7,semi=3,cut=.14,bars=range(4,16));s.hit('pc','drum_roll',[2],1.1,cut=.95,bars=[3,7,15]);trans(s)
    H='F5/.5 D5/.5 F5/.5 Bb5/.5 r/.5 Bb5/.5 A5/.5 Bb5/.5 | G5/.5 F5/.5 D5/.5 G5/.5 r/.5 G5/.5 F5/1 | G5/.5 Eb5/.5 G5/.5 Bb5/.5 r/.5 Bb5/.5 C6/.5 D6/.5 | C6/.5 A5/.5 F5/.5 A5/.5 C6/1 r/1'
    for i in range(4):s.mel('mr',H,i*16,96,leg=.6)
    for i in UP:s.mel('pk',H,i*16,88,leg=.5);s.mel('xy',H,i*16,80,12,leg=.4);s.voc('r/14 ooh:F4/1 ooh:C5/1',i*16,leg=.95)
    s.comp('pz',[(0,.2,1),(.5,.2,.7),(1.5,.2,.9),(2,.2,.7),(3,.2,1),(3.5,.2,.8)],62,4,vel=96);s.comp('br',[(3,.2,1),(3.5,.35,1)],67,3,bars=[3,5,7,9,11,13,15],vel=108);s.comp('ch',[(0,.6,1),(.75,.5,.9),(1.5,.8,1),(2.5,.6,.9),(3.25,.5,.9)],64,4,vel=90,bars=range(4,16))
    s.bass('bs',[(0,.35,'r'),(.75,.2,'r'),(1.5,.35,'8'),(2,.35,'r'),(2.75,.2,'5'),(3.5,.35,'a')],34,98);s.bass('sb',[(0,.8,'r'),(2,.8,'r')],34,90)
    ends(s);s.end([('mr',[nn('F5'),nn('Bb5')],.8,104),('br',[58,62,65,70],.9,114),('bs',[34],1.4,102),('sb',[34],1.8,96),('pz',[46,58,62,65],.4,104),('ch',-64,1.8,94)]);return s
if __name__=='__main__':
    s=globals()[sys.argv[1]]()
    if len(sys.argv)>2:
        s.vx=[];s.name+='-inst'
        for k in('ld','wh','kl'):
            if k in s.parts:s.parts[k]['gain']*=1.5
    y=s.render(f'o/{s.name}.wav');m=pyln.Meter(SR)
    mono=y.mean(1);F=np.abs(np.fft.rfft(mono))**2;fr=np.fft.rfftfreq(len(mono),1/SR);E=F.sum();b=[float(round(100*F[(fr>=a)&(fr<z)].sum()/E,1)) for a,z in((0,120),(120,400),(400,2000),(2000,6000),(6000,20000))]
    json.dump(dict(F=s.F,bpm=s.bpm),open(f'o/{s.name}.json','w'))
    subprocess.run(['ffmpeg','-v','error','-y','-i',f'o/{s.name}.wav','-c:a','aac','-b:a','160k','-movflags','+faststart',f'o/{s.name}.m4a'],check=True);subprocess.run(['ffmpeg','-v','error','-y','-i',f'o/{s.name}.wav','-c:a','libmp3lame','-b:a','192k',f'o/{s.name}.mp3'],check=True)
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
