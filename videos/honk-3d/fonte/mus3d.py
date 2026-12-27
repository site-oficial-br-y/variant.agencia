import numpy as np
from scipy.signal import butter,sosfilt,fftconvolve
from scipy.io import wavfile
S=48000;D=27.6;N=int(S*D);T=int(S*(D+3));rg=np.random.default_rng(7)
def flt(x,f,k,o=2): return sosfilt(butter(o,np.array(f)/(S/2),k,output='sos'),x)
L=np.zeros((T,2));wet=np.zeros((T,2));side=np.ones(T)
def put(b,x,t,g=1,p=0):
    i=int(t*S)
    if x.ndim==1:x=np.c_[x*np.cos((p+1)*np.pi/4),x*np.sin((p+1)*np.pi/4)]*1.414
    if i<0:x=x[-i:];i=0
    n=min(len(x),T-i);b[i:i+n]+=x[:n]*g
tt=lambda d:np.arange(int(d*S))/S
def kick():
    t=tt(.42);f=46+130*np.exp(-t*38);return np.tanh(1.9*np.sin(2*np.pi*np.cumsum(f)/S)*np.exp(-t*8.5))+flt(rg.normal(0,1,len(t)),2500,'high')*np.exp(-t*420)*.25
def clap():
    t=tt(.32);n=flt(rg.normal(0,1,len(t)),[950,6500],'band');e=sum(np.where(t>=d,np.exp(-(t-d)*150),0) for d in(0,.011,.022))*.5+np.exp(-t*19)*.6;return n*e
def hat(o=False):
    t=tt(.22 if o else .06);return flt(rg.normal(0,1,len(t)),8200,'high',4)*np.exp(-t*(16 if o else 85))
def bell(f,d=1.5):
    t=tt(d);m=np.sin(2*np.pi*f*3.51*t)*np.exp(-t*9)*2.1;return (np.sin(2*np.pi*f*t+m)*np.exp(-t*4.2)+.35*np.sin(2*np.pi*f*2.004*t)*np.exp(-t*7))*np.minimum(1,t/.002)
def bass(f,d):
    t=tt(d);x=np.sin(2*np.pi*f*t)+.38*np.sin(4*np.pi*f*t)+.16*np.sin(6*np.pi*f*t);return np.tanh(x*1.4)*np.minimum(1,t/.006)*np.minimum(1,(d-t)/.05)*np.exp(-t*.9)
def pad(fs,d):
    t=tt(d);o=np.zeros((len(t),2))
    for f in fs:
        for k in range(6):
            dt=1+rg.uniform(-.006,.006);x=((t*f*dt+rg.random())%1)*2-1;p=rg.uniform(-.9,.9);o+=np.c_[x*(1-p),x*(1+p)]*.5
    o=np.c_[flt(o[:,0],1500,'low',3),flt(o[:,1],1500,'low',3)];return o*(np.minimum(1,t/.25)*np.minimum(1,(d-t)/.35))[:,None]/len(fs)/3
def whoosh(d,peak,lo=300,hi=5200):
    t=tt(d);n=rg.normal(0,1,len(t));o=np.zeros(len(t));B=10
    e=np.where(t<peak,(t/peak)**2.4,np.exp(-(t-peak)*9))
    for b in range(B):
        f=lo*(hi/lo)**(b/(B-1));c=lo*(hi/lo)**np.minimum(1,t/peak);o+=flt(n,[f*.8,min(f*1.3,20000)],'band')*np.exp(-(np.log(c/f)/.45)**2)
    return o*e
def crack():
    t=tt(1.6);o=np.zeros(len(t))
    for i in range(46):
        s=int(rg.exponential(.16)*S);d=tt(.12)
        x=np.sin(2*np.pi*rg.uniform(2200,9500)*d)*np.exp(-d*rg.uniform(50,130))*rg.uniform(.2,1)
        if s+len(x)<len(o):o[s:s+len(x)]+=x
    return o*.5
def boom():
    t=tt(1.8);return np.tanh(1.7*np.sin(2*np.pi*np.cumsum(34+58*np.exp(-t*7))/S)*np.exp(-t*2.6))
mid=lambda m:440*2**((m-69)/12)
mid=lambda m:440*2**((m-69)/12)
ON=[613,613,613,615,615,617,621,630,633,638,639,639,642,643,649,652,652,656,657,658,664,666,668,673,673,685,688,709,709,716,717,719,729,730,731,738,741]
CH=[(33,[57,60,64,71]),(29,[53,57,60,67]),(36,[55,60,64,67]),(31,[55,59,62,69])]
K,C=kick(),clap()
drums=lambda x:(4.38<=x<11.0) or (19.6<=x<26.2)
half=lambda x:(11.0<=x<16.9)
for b in range(int(D/.5)):
    x=b*.5
    if drums(x):
        put(L,K,x,.8);i=int(x*S);n=int(.28*S);side[i:i+n]=np.minimum(side[i:i+n],.35+.65*np.linspace(0,1,n)**1.4)
        if b%2==1:put(L,C,x,.28);put(wet,C,x,.10)
        put(L,hat(True),x+.25,.11,.15)
        for q in(0,.125,.375):put(L,hat(),x+q,.06+.04*rg.random(),.3*(-1)**int(q*8))
    elif half(x) and b%2==0: put(L,K,x,.45)
    elif x<4.38: put(L,hat(),x+.25,.035,.2)
mu=np.zeros((T,2))
for c in range(14):
    x=c*2.0;r,ch=CH[c%4];d=2.0
    if x>=D:break
    g=.30 if x<4 else (.26 if half(x+1) else .34)
    put(mu,pad([mid(m) for m in ch],d+.3),x,g);put(wet,pad([mid(m) for m in ch],d),x,.10)
    if drums(x+.1):
        for a,l in((0,.70),(.75,.45),(1.25,.65)):put(mu,bass(mid(r+12 if r<30 else r),l),x+a,.42)
    pat=[0,2,1,3,2,1,3,2]
    for s in range(16):
        y=x+s*.125
        if y>=D or (s%8 in(3,6)) or not (drums(y) or y<4.2):continue
        f=mid(ch[pat[s%8]]+12+(12 if s in(7,14) else 0));gg=(.10 if s%4==0 else .065)*(.55 if y<4.2 else 1);p=.55*np.sin(s*1.3);put(mu,bell(f),y,gg,p);put(wet,bell(f),y,gg*.55,-p)
L+=mu*side[:,None]
for t0,g in((4.38,.35),(6.97,.6),(10.0,.35),(16.97,.6),(19.65,.4),(23.0,.35),(25.07,.45)):put(L,whoosh(1.0,.55),t0-.55,g*.5,rg.uniform(-.3,.3));put(wet,whoosh(1.0,.55),t0-.55,g*.15)
for t0,g in((4.38,.45),(6.97,.6),(16.97,.7),(25.07,.5)):put(L,boom(),t0,g)
for t0,g in((4.38,.3),(6.97,.35)):x=crack();put(L,x,t0,g*.5);put(wet,x,t0,g*.4)
for j,f in enumerate(ON):
    m=[76,79,81,83,84,86,88][j%7];put(L,bell(mid(m),.9),f/30+.1,.11,np.sin(j*2.1)*.6);put(wet,bell(mid(m),.9),f/30+.1,.08)
for j,m in enumerate((72,76,79,84)):put(L,bell(mid(m),2.2),16.97+j*.06,.2);put(wet,bell(mid(m),2.2),16.97+j*.06,.18)
ir=rg.normal(0,1,(int(2.4*S),2))*np.exp(-np.arange(int(2.4*S))/S*2.7)[:,None];ir=np.c_[flt(ir[:,0],[250,7000],'band'),flt(ir[:,1],[250,7000],'band')];ir/=np.sqrt((ir**2).sum(0))
rv=np.c_[fftconvolve(wet[:,0],ir[:,0])[:T],fftconvolve(wet[:,1],ir[:,1])[:T]]
o=(L+rv*.95)[:N];o*=np.minimum(1,(D-np.arange(N)/S)/1.2)[:,None].clip(0,1)
o=np.c_[flt(o[:,0],28,'high'),flt(o[:,1],28,'high')];o=np.tanh(o/np.abs(o).max()*1.7);o/=np.abs(o).max()/.92
wavfile.write('m3d.wav',S,(o*32767).astype(np.int16))
