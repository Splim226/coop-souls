"""Власні фонки для аура батлу: python3 tools/make_phonk.py [тека] -> snd/*.mp3 і js/tracks.js (потрібні numpy й ffmpeg).
Мелодія задана кроками по 1/16; ноти ритм-гри беруться з її наголосів, тому завжди збігаються з музикою."""
import numpy as np,subprocess,sys,os,json
SR=44100;rng=np.random.default_rng(5);OUT=sys.argv[1] if len(sys.argv)>1 else '.'
def filt(x,lo=0,hi=1e9,o=2):
    F=np.fft.rfft(x);f=np.fft.rfftfreq(len(x),1/SR);g=np.ones_like(f)
    if lo:g*=1/np.sqrt(1+(lo/np.maximum(f,1e-3))**(2*o))
    if hi<1e8:g*=1/np.sqrt(1+(f/hi)**(2*o))
    return np.fft.irfft(F*g,len(x))
def verb(x,t=1.1,lo=300,hi=5000):
    n=int(SR*t);ir=filt(rng.standard_normal(n)*np.exp(-6*np.arange(n)/n),lo,hi);ir/=np.sqrt((ir**2).sum());N=len(x)+n;return np.fft.irfft(np.fft.rfft(x,N)*np.fft.rfft(ir,N),N)[:len(x)]
sat=lambda x,g:np.tanh(x*g)/np.tanh(g)
hz=lambda n:440*2**((n-69)/12)
T=lambda d:np.arange(int(SR*d))/SR
def cowbell(n,d=.32,drv=3):
    t=T(d);f=hz(n);x=sum(a*np.sign(np.sin(2*np.pi*f*r*t+p)) for r,a,p in((1,1,0),(1.482,.8,1),(2.01,.25,2)));x=filt(np.pad(x,(0,2000)),f*.75,min(9000,f*7))[:len(t)];return sat(x*(.75*np.exp(-t*26)+.45*np.exp(-t*8)),drv)*np.minimum(1,(d-t)*60)
def kick(d=.34):
    t=T(d);ph=2*np.pi*np.cumsum(46+150*np.exp(-t*38))/SR;return sat(np.sin(ph)*np.exp(-t*8.5),3.2)+.25*filt(rng.standard_normal(len(t)),2000)*np.exp(-t*300)
def b808(n,d,n2=None,drv=7):
    t=T(d);f0=hz(n);f=np.full(len(t),f0)
    if n2:k=np.clip((t-d*.45)/(d*.3),0,1);f=f0*(hz(n2)/f0)**k
    ph=2*np.pi*np.cumsum(f*(1+.9*np.exp(-t*60)))/SR;x=sat((np.sin(ph)+.15*np.sin(2*ph))*np.exp(-t*1.6),drv);return filt(np.pad(x,(0,500)),25,1500)[:len(t)]*np.minimum(1,(d-t)*80)
def clap(d=.24):
    t=T(d);e=sum(np.where(t>=q,np.exp(-(t-q)*w),0) for q,w in((0,220),(.011,220),(.022,19)));return sat(filt(rng.standard_normal(len(t)),900,6500)*e*1.3,2)+.3*np.sin(2*np.pi*190*t)*np.exp(-t*30)
def hat(d=.05,k=90):t=T(d);return filt(rng.standard_normal(len(t)),7500)*np.exp(-t*k)
def perc(f=620,d=.12):t=T(d);return np.sin(2*np.pi*np.cumsum(f*(1+.6*np.exp(-t*70)))/SR)*np.exp(-t*32)
def saw(n,d,cut=1400):
    t=T(d);x=sum(((hz(n)*c*t+p)%1)*2-1 for c,p in((1,0),(1.007,.3),(.993,.6)))/3;return filt(x,120,cut)*np.minimum(1,t*30)*np.minimum(1,(d-t)*12)
class Mix:
    def __init__(s,bpm,beats):s.b=60/bpm;s.n=int(SR*(beats*s.b+1.3));s.t={}
    def add(s,name,beat,x,v=1):
        a=s.t.setdefault(name,np.zeros(s.n));i=int(round(beat*s.b*SR));k=min(len(x),s.n-i)
        if k>0:a[i:i+k]+=x[:k]*v
    def out(s,kicks,duck=.65,send=dict(bell=.22,pad=.35,clap=.12,perc=.2),lo=46,hi=15000,drive=1.5):
        e=np.ones(s.n);t=T(.26);
        for q in kicks:i=int(q*s.b*SR);k=min(len(t),s.n-i);e[i:i+k]=np.minimum(e[i:i+k],1-duck*np.exp(-t[:k]*13))
        L=np.zeros(s.n);R=np.zeros(s.n)
        for k,x in s.t.items():
            if k not in('kick','clap','hat'):x=x*e
            L+=x;R+=x
            if k in send:L+=send[k]*verb(x);R+=send[k]*verb(x)
            if k in('bell','pad'):d=int(.75*s.b*SR);y=np.concatenate([np.zeros(d),x[:-d]])*.2;R+=y;L+=np.concatenate([np.zeros(d),y[:-d]])*.8
        y=np.stack([L,R]);y=np.stack([filt(c,lo,hi) for c in y]);y/=np.sqrt((y**2).mean())*4.2;y=np.tanh(y*drive)*.93
        f=int(SR*.9);y[:,-f:]*=np.linspace(1,0,f)**1.5;return y
B=24
def seq(p):  # 'крок:нота[!]' — ! означає ноту ритм-гри
    r=[]
    for q in p.split():s,n=q.split(':');r.append((int(s),int(n.strip('!')),'!' in n))
    return r
def chart(p,bars):return sorted({4+k*bars+s/4 for k in range(0,int(20/bars)+1) for s,n,a in p if a and 4+k*bars+s/4<=22})
def bells(m,p,bars,v,**k):
    for q in range(-1 if bars==4 else 0,int(20/bars)+1):
        for s,n,a in p:
            b=4+q*bars+s/4
            if 0<=b<=22.6:m.add('bell',b,cowbell(n,**k),v*(1 if a else .62)*(.7 if b<4 else 1))
def riser(m,v=.25):t=T(4*m.b);m.add('fx',0,filt(rng.standard_normal(len(t)),900,7000)*(t/t[-1])**2.5,v)
def drift():  # 150: агресивний дрифт-фонк
    bpm=150;m=Mix(bpm,B);p=seq('0:77! 3:77 4:80! 6:77 8:75! 10:77! 12:72! 14:75 16:77! 19:77 20:82! 22:80! 24:77! 26:75 28:72! 30:71!')
    bells(m,p,8,.5);
    for s,n,a in p[:8]:m.add('bell',s/4,cowbell(n),.32)
    K=[]
    for bar in range(1,6):
        o=bar*4;K+=[o,o+1.5,o+2.5]+([o+3.75] if bar%2 else []);root=29 if bar%4<3 else 27
        for q,d,n in((0,1.4,root),(1.5,.95,root),(2.5,1.4,root+(3 if bar%2 else -2))):m.add('bass',o+q,b808(n,d*m.b,n+12 if bar%2==0 and q==2.5 else None,9),.62)
        for q in(1,3):m.add('clap',o+q,clap(),.6)
        for i in range(16):m.add('hat',o+i/4,hat(),.2 if i%4 else .3)
        m.add('hat',o+3.5,hat(.2,14),.22)
    for q in K:m.add('kick',q,kick(),.85)
    riser(m);return bpm,chart(p,8),m.out(K,drive=1.9)
def gym():  # 128: фонк-хаус, рівна бочка й бас у протибій
    bpm=128;m=Mix(bpm,B);p=seq('0:72! 2:72 4:75! 6:72! 8:70! 11:72 12:79! 14:77! 16:72! 18:72 20:75! 22:72! 24:68! 27:70 28:67!')
    bells(m,p,8,.42,d=.26,drv=4)
    for s,n,a in p[:8]:m.add('bell',s/4,cowbell(n),.28)
    K=[o for o in range(4,24)]
    for bar in range(1,6):
        o=bar*4;r=[24,24,20,22,24][bar-1]+12
        for i in range(4):
            for q,v in((.25,.5),(.5,.75),(.75,.6)):m.add('bass',o+i+q,b808(r+(12 if q==.75 and i==3 else 0),.24*m.b,None,10),v*.8)
            m.add('hat',o+i+.5,hat(.14,20),.3)
        for q in(1,3):m.add('clap',o+q,clap(),.55)
        for n in(0,3,7):m.add('pad',o,saw(r+24+n,4*m.b,1100),.09)
    for q in K:m.add('kick',q,kick(.3),1)
    for n in(60,63,67):m.add('pad',0,saw(n,4*m.b,900),.1)
    riser(m);return bpm,chart(p,8),m.out(K,duck=.8)
def baile():  # 135: бразильський фонк, ритм тамборзау
    bpm=135;m=Mix(bpm,B);p=seq('0:76! 3:76! 6:76! 8:77 10:76! 12:74! 14:71')
    p2=seq('0:76! 3:76! 6:79! 8:77 10:76! 12:74! 14:71!');P=[(s,n,a and s%2==0) for s,n,a in p]+[(s+16,n,a and s%2==0) for s,n,a in p2]
    for i,(s,n,a) in enumerate(P):
        if s%16==0:P[i]=(s,n,True)
    P+=[(4,64,True),(20,64,True)]
    bells(m,P,8,.46,d=.2,drv=6)
    for s,n,a in P[:7]:m.add('bell',s/4,cowbell(n,.2),.3)
    K=[]
    for bar in range(1,6):
        o=bar*4;K+=[o,o+.75,o+1.5,o+2,o+3]
        for q in(.75,1.5,2.75,3.5):m.add('perc',o+q,perc(420 if q<2 else 560),.4)
        for q in(1,2.5,3):m.add('clap',o+q,clap(.16),.42)
        for q,d,n in((0,.7,28),(.75,.7,28),(1.5,.5,29),(2,.95,28),(3,.9,26 if bar%2 else 31)):m.add('bass',o+q,b808(n+12,d*m.b,None,14),.55)
        for i in range(8):m.add('hat',o+i/2+.25,hat(.04,110),.22)
    for q in K:m.add('kick',q,kick(.24),.8)
    riser(m,.3);return bpm,chart(P,8),m.out(K,duck=.5,drive=2.1)
def night():  # 118: повільний нічний, мемфіський
    bpm=118;m=Mix(bpm,B);p=seq('0:74! 4:77! 6:76! 8:74! 11:72 12:69! 16:74! 18:74! 20:81! 22:79! 24:77! 27:76 28:74! 30:72!')
    bells(m,p,8,.36,d=.5,drv=2)
    for s,n,a in p[:6]:m.add('bell',s/4,cowbell(n,.5,2),.26)
    K=[]
    for bar in range(1,6):
        o=bar*4;K+=[o,o+1.75,o+2.5];r=[26,26,22,24,26][bar-1]
        for q,d,n in((0,1.7,r),(1.75,.7,r),(2.5,1.4,r+(3 if bar%2 else 0))):m.add('bass',o+q,b808(n+(0 if n>=24 else 12),d*m.b,None,5),.6)
        for q in(1,3):m.add('clap',o+q,clap(.3),.55)
        for i in range(8):m.add('hat',o+i/2,hat(),.24)
        for i in range(6):m.add('hat',o+3.5+i/12,hat(.03,140),.14)
    for i,(r,c) in enumerate(((50,(0,3,7)),(50,(0,3,7)),(50,(0,3,7)),(46,(0,4,7)),(48,(0,4,7)),(50,(0,3,7)))):
        for n in c:m.add('pad',i*4,saw(r+n+12,4*m.b,1300),.13)
    for q in K:m.add('kick',q,kick(),.8)
    m.add('fx',0,filt(rng.standard_normal(m.n),1500,6000),.006);return bpm,chart(p,8),m.out(K,duck=.5,hi=9500,drive=1.3)
os.makedirs(OUT+'/snd',exist_ok=True);L=[dict(file='phonk',name='Phonk sample — Zanahary',bpm=140,notes=[4,5,6,7,8,9,10,10.5,11,12,13,14,14.5,15,16,16.5,17,18,18.5,19,20,20.5,21,22])]
for f,name,fn in(('drift','Дрифт',drift),('gym','Жим лежачи',gym),('baile','Байле',baile),('night','Нічна траса',night)):
    bpm,ch,y=fn();y*=.255/np.sqrt((y[:,:SR*9]**2).mean());raw=(np.clip(y,-1,1).T*32767).astype('<i2').tobytes()
    subprocess.run(['ffmpeg','-v','error','-y','-f','s16le','-ar',str(SR),'-ac','2','-i','-','-b:a','160k',f'{OUT}/snd/{f}.mp3'],input=raw,check=True)
    L.append(dict(file=f,name=name,bpm=bpm,notes=[int(q) if q==int(q) else q for q in ch]));print(f,bpm,len(ch),'gap',min(np.diff(ch))*60/bpm,'rms',round(float(np.sqrt((y**2).mean())),3))
with open(OUT+'/js/tracks.js','w') as h:
    h.write("// Треки аура батлу: темп і ноти в долях. Файл створює tools/make_phonk.py\nconst TRACKS=[\n"+''.join('  '+json.dumps(t,ensure_ascii=False,separators=(',',':'))+',\n' for t in L)+'];\n')
