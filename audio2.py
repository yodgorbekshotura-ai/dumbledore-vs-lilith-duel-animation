import numpy as np, wave
SR=44100;D=321;N=SR*D;rng=np.random.default_rng(5)
dry=np.zeros((N,2),np.float32);wet=np.zeros((N,2),np.float32)
def add(t,s,g=1,pan=0,rv=.3):
    i=int(t*SR);j=0
    if i<0:j=-i;i=0
    n=min(len(s)-j,N-i)
    if n<=0:return
    s=s[j:j+n]*g;a=(pan+1)*np.pi/4;st=np.stack([s*np.cos(a),s*np.sin(a)],1)*1.3
    dry[i:i+n]+=st;wet[i:i+n]+=st*rv
T=lambda d:np.arange(int(d*SR))/SR
def bp(x,lo,hi):
    F=np.fft.rfft(x);f=np.fft.rfftfreq(len(x),1/SR);F*=1/(1+(lo/np.maximum(f,1))**4)/(1+(f/hi)**4);return np.fft.irfft(F,len(x))
nz=lambda d:rng.standard_normal(int(d*SR))
def fade(s,a,b):
    n=len(s);a=max(1,min(n,int(a*SR)));b=max(1,min(n,int(b*SR)));s=s.copy();s[:a]*=np.linspace(0,1,a);s[-b:]*=np.linspace(1,0,b)**1.5;return s
hz=lambda m:440*2**((m-69)/12)
cache={}
def pad(m,d,br=6,kind='str'):
    k=(m,round(d,2),br,kind)
    if k in cache:return cache[k]
    t=T(d);f=hz(m);o=np.zeros(len(t))
    for det in(-.0035,0,.004):
        ff=f*(1+det);vib=.0035*np.sin(2*np.pi*(4.8+det*90)*t+det*999)*np.minimum(1,t)
        ph=2*np.pi*np.cumsum(ff*(1+vib))/SR+rng.random()*6
        for h in range(1,24):
            fh=f*h
            if fh>9000:break
            if kind=='cho':
                a=sum(g*np.exp(-((fh-c)/w)**2) for c,w,g in((650,160,1),(1080,170,.6),(2650,300,.22),(300,200,.5)))/h**.35
            else:a=1/h*np.exp(-h/br)
            if a>.002:o+=a*np.sin(ph*h)
    o/=np.max(np.abs(o))+1e-9
    if kind=='cho':o=o*.93+.07*bp(nz(d),900,4000)[:len(o)]
    cache[k]=fade(o,min(.5,d*.25),min(1.0,d*.35));return cache[k]
def stac(m,d=.26,br=9):
    k=('s',m,d,br)
    if k not in cache:
        t=T(d);f=hz(m);o=sum(np.sin(2*np.pi*f*h*(1+dd)*t+dd*500)/h*np.exp(-h/br)*np.exp(-t*h*1.2) for h in range(1,18) for dd in(-.003,.003) if f*h<11000);o+=.25*bp(nz(d),1500,5000)*np.exp(-t*60);cache[k]=fade(o*np.exp(-t*7)/2,.006,.05)
    return cache[k]
def brass(m,d):
    k=('b',m,d)
    if k not in cache:
        t=T(d);f=hz(m);e=np.minimum(1,t/.09)*(.55+.45*np.exp(-t*1.4));o=np.zeros(len(t))
        for h in range(1,26):
            if f*h>8000:break
            for dd in(-.002,.0025):o+=np.sin(2*np.pi*f*h*(1+dd)*t+h*dd*300)/h**.8*e**(1+h*.22)
        cache[k]=fade(np.tanh(o*.5),.03,d*.4)
    return cache[k]
def taiko(p=62,d=1.2):
    t=T(d);f=p*(1+1.4*np.exp(-t*28));return np.tanh((np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*4.2)+.35*bp(nz(d),200,1800)*np.exp(-t*30))*1.6)
def hit(d=.3):t=T(d);return bp(nz(d),1200,8000)*np.exp(-t*22)*.6+np.sin(2*np.pi*190*t)*np.exp(-t*26)
def boom(d=5,p=42):
    t=T(d);f=p*(1+2.2*np.exp(-t*7));s=np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*1.1)+.8*bp(nz(d),30,320)*np.exp(-t*1.5)+.45*bp(nz(d),300,5000)*np.exp(-t*6);return np.tanh(s*1.7)
def bell(f=220,d=6):
    t=T(d);return sum(a*np.sin(2*np.pi*f*r*t)*np.exp(-t*k) for r,a,k in((.5,.6,.5),(1,1,.7),(1.19,.6,1),(1.5,.4,1.3),(2,.7,1.4),(2.74,.4,2.2),(3.76,.3,3.2),(5.4,.2,5)))/2.6
def whoosh(d=.8,a=300,b=4000,pk=.6):
    x=nz(d);n=len(x);t=np.linspace(0,1,n);o=np.zeros(n);K=8
    for i in range(K):
        c=a*(b/a)**(i/(K-1));o+=bp(x,c*.75,c*1.35)*np.exp(-((t-i/(K-1))*4.5)**2)
    e=np.where(t<pk,(t/pk)**2,((1-t)/(1-pk))**1.5);o*=e;return o/(np.max(np.abs(o))+1e-9)
def glass(d=2.5,n=70,sp=.8):
    o=np.zeros(int(d*SR))
    for i in range(n):
        s=int((rng.random()**2)*sp*SR);L=.12+rng.random()*.5;t=T(L);f=1800+rng.random()*7000;g=(np.sin(2*np.pi*f*t)+.5*np.sin(2*np.pi*f*1.51*t))*np.exp(-t*(9+rng.random()*20))*rng.random();e=min(len(o),s+len(g));o[s:e]+=g[:e-s]
    o+=bp(nz(d),2500,12000)*np.exp(-T(d)*16)*2;return o/np.max(np.abs(o))
def thunder(d=4):t=T(d);x=bp(nz(d),25,240)*np.exp(-t*1.1)*(1+.6*np.sin(t*21))*3+bp(nz(d),600,6000)*np.exp(-t*18);return np.tanh(x)
def zap(d=.7):t=T(d);g=(rng.random(len(t)//400+1)>.45).repeat(400)[:len(t)];return fade(bp(np.sign(np.sin(2*np.pi*95*t+4*np.sin(2*np.pi*37*t)))*.5+nz(d)*.7,700,7000)*g,.005,.3)
def fire(d):x=bp(nz(d),60,700)*1.2+bp(nz(d),1500,6000)*.25*(.5+np.abs(bp(nz(d),2,14))*6);return fade(np.tanh(x),.5,.8)
def roar(d=2,p=70):t=T(d);f=p*(1+.35*np.sin(np.pi*t/d))*(1+.05*bp(nz(d),5,40)*3);ph=2*np.pi*np.cumsum(f)/SR;s=sum(np.sin(ph*h)/h**.6 for h in range(1,22));s=s*(1+.7*np.sin(2*np.pi*31*t))+nz(d)*1.5;s=bp(s,120,950)+.5*bp(s,1000,2600);return fade(np.tanh(s*.6),.12,.6)
def shriek(d=2.6):t=T(d);f=1250+900*np.sin(np.pi*np.minimum(1,t/d*1.25))+40*np.sin(2*np.pi*9*t);ph=2*np.pi*np.cumsum(f)/SR;s=np.sin(ph)+.5*np.sin(2*ph)+.3*np.sin(3.01*ph)+.25*np.sin(.5*ph);return fade(s*.5,.08,1.1)
def laugh():
    o=np.zeros(int(2.6*SR))
    for i in range(9):
        d=.17;t=T(d);f=(330-i*13)*(1+.12*np.exp(-t*20));ph=2*np.pi*np.cumsum(f*np.ones(len(t)))/SR;s=sum(np.sin(ph*h)*sum(g*np.exp(-((320*h-c)/w)**2) for c,w,g in((820,180,1),(1250,200,.7),(2900,400,.35))) for h in range(1,16));s+=.12*bp(nz(d),900,5000);k=int(i*.235*SR);o[k:k+len(s)]+=fade(s,.02,.08)
    return o/np.max(np.abs(o))
def riser(d,a=80,b=900):t=T(d);u=t/d;f=a*(b/a)**u;s=np.sin(2*np.pi*np.cumsum(f)/SR)*.4+whoosh(d,200,7000,.97)*1.0;return fade(s*u**1.6,.05,.02)
heart=lambda:np.concatenate([taiko(48,.28)*.9,taiko(44,.7)*.6])
# ---- MUSIC
import json
def chord(t,ns,d,g=.1,kind='str',br=6):
    for i,m in enumerate(ns):add(t,pad(m,d,br,kind),g/len(ns)**.5,(i/(max(1,len(ns)-1))-.5)*1.1,.6)
def fx(t,s,g,p=0,r=.4):add(t,s,g,p,r)
DM,GM,AM,BmM,EmM,FsM=[50,57,62,66],[43,59,62,67],[45,57,61,69],[47,59,62,66],[52,59,64,67],[42,57,61,66]
Dm,Bb,Gm,A_,F_,C_=[50,57,62,65],[46,58,62,65],[43,55,62,70],[45,57,61,64],[41,57,60,65],[48,55,60,64]
harp=lambda m,d=1.6:stac(m,d,5)
def waltz(t0,t1,prog,b=.62,g=1):
    t=t0;k=0
    while t<t1-.1:
        c=prog[k%len(prog)];chord(t,c,b*3+.9,.075*g,'str',4);add(t,harp(c[0]),.13*g,-.3,.6)
        for i,m in enumerate((c[1]+12,c[2]+12,c[3]+12,c[2]+12,c[1]+12)):add(t+b*(.5+i*.5),harp(m),.07*g,-.4+.2*i,.8)
        t+=b*3;k+=1
def tune(ns,g=.12,br=5,pan=.2,o=0):
    for t,m,d in ns:add(t,pad(m+o,d+.35,br),g,pan,.8)
def battle(t0,t1,prog,g=1,oct=0,br=1,choir=1,bar=2.):
    t=t0;k=0;n=16
    while t<t1-.05:
        c=prog[k%len(prog)];d=min(bar,t1-t)
        for s in range(n):
            st=bar/n*s
            if st>=d:break
            p=[0,1,2,3,1,2,3,2,0,1,2,3,2,3,2,1][s];add(t+st,stac(c[p]+12+oct,.2,10),.11*g*(1.3 if s%4==0 else .8),-.45 if s%2 else .45,.3)
            if s%2==0:add(t+st,stac(c[0] if c[0]<50 else c[0]-12,.22,8),.15*g,0,.2)
        for b,v,p in((0,1,56),(.375,.55,72),(.5,.75,58),(.75,.6,78),(.875,.7,70)):
            if b*bar<d:add(t+b*bar,taiko(p),.38*g*v,.2*(p-66)/12,.35)
        for b in(.25,.75):
            if b*bar<d:add(t+b*bar,hit(),.11*g,.3,.4)
        if br and k%2==0:
            for j,m in enumerate(c[:3]):add(t,brass(m if m>42 else m+12,1.8),.10*g*br,(j-1)*.4,.5)
        if choir:chord(t,[x+12 for x in c[1:]],d+.4,.11*g*choir,'cho')
        t+=bar;k+=1
# --- PART 1
for i,m in enumerate((62,66,69,74,78,81)):add(.6+i*.33,bell(hz(m+12),4),.06,-.5+i*.2,.9)
chord(.5,DM,5,.09,'cho');waltz(4.6,48.4,[DM,GM,EmM,AM,DM,BmM,EmM,AM],.62,1)
tune([(6.4,78,1.2),(7.7,76,.6),(8.3,74,1.8),(10.2,71,1.2),(11.4,74,.6),(12.1,69,1.8),(14,66,1.1),(15.2,69,.6),(15.9,74,2)],.1)
def bz(d,f=215,mad=0):
    t=T(d);o=0
    for k in range(5):
        ff=f*(1+.02*k)*(1+.03*np.sin(2*np.pi*(1.3+k*.4)*t+k)+mad*.18*np.sin(2*np.pi*(7+k*3)*t+k));ph=2*np.pi*np.cumsum(ff)/SR;o=o+sum(np.sin(ph*h)/h for h in range(1,12))
    return fade(o/9,.8,.5)
fx(3.5,bz(45),.022,-.3);fx(12,bz(38,240),.018,.5)
for t in range(5,48,4):
    for j in range(3):
        d=.09;tt=T(d);f0=3200+rng.random()*1500;fx(t+rng.random()*2+j*.13,fade(np.sin(2*np.pi*np.cumsum(f0+900*np.sin(tt*60))/SR),.01,.04),.02,rng.uniform(-.8,.8),.8)
wat=lambda d:fade(bp(nz(d),500,3500)*(.7+.3*np.sin(T(d)*3)),.3,.4)
fx(14.7,wat(2.7)*bp(nz(2.7),4,30)*9,.035,-.1);fx(39.4,bell(1760,3),.1,.2,.8);fx(38.9,whoosh(.5),.12)
# ping
P0=49.2;c6=hz(84)
def ping(d=6,k=.7,f=c6):t=T(d);return (np.sin(2*np.pi*f*t)+.25*np.sin(2*np.pi*f*2.005*t)*np.exp(-t*2)+.1*np.sin(2*np.pi*f*5.1*t)*np.exp(-t*9))*np.exp(-t*k)
fx(P0,ping(5),.34,.1,1);t=T(1.95);fx(51.05,fade(np.sin(2*np.pi*np.cumsum(1046*(3.4**((t/1.95)**2)))/SR)*(.3+.7*t/1.95),.1,.01),.17,-.1,.6)
fx(53,glass(2.2,160,.5),.7,-.1);fx(53,hit(.3),.9);fx(53,bz(6.2,205,1),.2,-.5);fx(53.05,bz(6.1,163,1),.2,.5);fx(53,fade(bp(nz(4),80,900)*(1+np.sin(T(4)*70)),.1,1),.14)
for i in range(6):fx(57+i*.507,hit(.08),.3,.3,.4)
chord(56,[38,45,51],4.4,.1,'str',6)
def twang(f=110,d=1.6):t=T(d);return sum(np.sin(2*np.pi*f*h*t*(1+.0004*h*h))*np.exp(-t*(2+h*.7))/h**.6 for h in range(1,20))/3
fx(60.2,twang(98),.6,0,.6);fx(60.2,whoosh(.5,3000,300,.1),.4,-.3);fx(60.3,hit(.3),1.1);fx(60.32,bell(180,1.6),.35);fx(60.9,bp(nz(.8),500,3000)*np.exp(-T(.8)*4),.25,-.6)
battle(60.6,64,[Dm,Bb],.55,0,0,0);fx(64,hit(.15),1,-.4);fx(64.1,boom(3,55),.7,.2)
for i in range(22):fx(64.1+i*.04,bp(nz(.25),300,3500)*np.exp(-T(.25)*16),.3,rng.uniform(-.2,.7))
battle(64.6,70.6,[Dm,F_,Gm],.7,0,.5,.4)
fx(71.3,boom(4.5,33),1.2);t=T(2);fx(71.3,fade(np.tanh(3*np.sin(2*np.pi*36*t)*(.6+.4*np.sin(2*np.pi*11*t))),.02,.6),.6);fx(71.35,bp(nz(2.4),900,5000)*np.exp(-T(2.4)*1.4),.25,.1);fx(71.5,bp(nz(2),60,700)*np.exp(-T(2)*1.8),.7)
battle(73.2,83.8,[Dm,Bb,Gm,A_,Dm],.85,0,.8,.6);fx(77.1,whoosh(1.05,300,7000,.93),.5,.3);fx(78.1,boom(4,48),1);fx(78.1,hit(.3),1);fx(78.15,ping(3,1.2,hz(77)),.25);fx(78.5,bell(330,3),.3)
fx(81.2,whoosh(1.2,300,2500,.5),.5,-.4);fx(82.3,whoosh(1.4,400,4000,.3),.5,.3);fx(84.7,taiko(80,.4),.5,.3)
fx(85.6,riser(1.35,200,3000),.45);fx(87,hit(.35),1.6);fx(87,boom(.5,70)*np.exp(-T(.5)*9),1)
fx(89.4,boom(6,36),1.4);fx(89.4,thunder(4),.8);fx(89.0,whoosh(.4,300,2500),.3,-.3)
for i in range(6):fx(89.5+i*.95,roar(1.3,60+i*7),.22,.6-.1*i);fx(90+i*.85,glass(.6,12,.2),.2,-.4)
battle(90,95.2,[Dm,Gm,A_],.8,0,1,.7,1.75)
def fb(d,f):t=T(d);ph=2*np.pi*np.cumsum(f*(1+.03*np.sin(2*np.pi*6*t)))/SR;return fade(np.tanh(2*np.sin(ph)+np.sin(1.5*ph)),.05,.3)*.5
fx(96,whoosh(.6,300,5000,.95),.4,.4);fx(96.6,fb(5.6,1480),.1,.4,.9);fx(96.7,fb(5.4,1976),.07,-.4,.9)
for b in range(14):fx(96.6+b*.4,glass(1.7,80,.25),.45,rng.uniform(-.8,.8),.6);fx(96.6+b*.4,taiko(64 if b%2 else 52),.5);fx(96.6+b*.4,bell(hz([74,77,81,82][b%4]),1.2),.12,0,.8)
battle(96.6,102.2,[Dm,Bb,A_],.75,0,1,1,1.6);chord(102.4,[45,57,61,64,70],4.4,.12,'str',7)
fx(107,hit(.3),1);fx(107,boom(3,60),.8);fx(107,pad(62,4,3,'cho'),.3,0,1);fx(107.2,pad(69,3.6,3,'cho'),.2,.2,1);fx(107.4,pad(78,3.4,3,'cho'),.12,-.2,1)
fx(109.1,boom(6,34),1.1);fx(109.2,fade(bp(nz(5),40,900)*(1+.6*np.sin(T(5)*27)),.2,1.5),.7)
for i in range(18):fx(109.3+i*.14,taiko(48+rng.random()*50,.6),.32,rng.uniform(-.9,.9))
battle(109.6,113.4,[DM,GM],1,0,1.2,1.4,1.9);fx(111.4,riser(2,100,1500),.5);fx(113.4,glass(4,300,1.2),.9);fx(113.4,boom(5,44),1)
chord(113.4,[x+12 for x in DM],5,.13,'cho')
for i in range(26):fx(113.8+rng.random()*7,ping(1.4,3,2400+rng.random()*3800),.035,rng.uniform(-.9,.9),.9)
wd=lambda d:fade(bp(nz(d),150,900)*(.6+.4*np.sin(T(d)*1.7)),.8,.8)
fx(113.6,wd(18),.12);chord(118,[50,57,62,64],5,.09,'str',6);tune([(118.4,74,1.6),(120,77,1.2),(121.2,76,1.2)],.1,9)
chord(122.6,Bb,2.7,.07);chord(125.2,A_,2.8,.07);chord(127.8,Dm,4.6,.12,'str',8);fx(127.8,riser(4.6,60,900),.3);fx(130.2,bell(587,3),.12)
# --- PART 2
fx(132.5,brass(50,1.2),.4);fx(132.5,brass(57,1.2),.3);fx(132.6,thunder(4),.8);fx(132.6,boom(4,45),.9);fx(132.7,whoosh(1.4,300,4000,.8),.5);fx(134.5,boom(4,55),1.1);fx(134.5,bp(nz(2.2),100,2500)*np.exp(-T(2.2)*2.2),.7)
for i in range(14):fx(134.6+i*.1,taiko(90+rng.random()*80,.25),.25,rng.uniform(-.8,.8))
fx(137,hit(.12),1.5);fx(137,whoosh(.5,4000,200,.1),.4);fx(140,hit(.12),1.2,.4,.7)
def city(d):t=T(d);return fade(bp(nz(d),50,500)*(.8+.2*np.sin(t*.9))+.18*bp(nz(d),900,3500)*(.6+.4*np.sin(t*1.7+1)),.7,.05)
fx(137.8,city(44.3),.16,-.4,.15);fx(137.8,city(44.3),.16,.4,.15)
horn=lambda f,d:fade(np.tanh(sum(np.sin(2*np.pi*f*r*T(d)*h)/h for r in(1,1.26) for h in range(1,9))*.6),.02,.06)*.6
for t,f,d,p in((138.6,392,.25,-.6),(139,392,.4,-.6),(141.2,330,.3,.5),(145.6,440,.3,.7)):fx(t,horn(f,d),.09,p)
t=T(5);fx(144.8,fade(np.sin(2*np.pi*np.cumsum(700+260*np.sin(2*np.pi*.33*t))/SR),1,1.5),.05,.6)
for i in range(5):fx(145+i*.5,taiko(45,.3),.25,-.5)
fx(142.6,bell(130,1.2),.35,-.3);fx(142.6,taiko(60),.5);chord(144.6,[50,57,60,65],4,.07);chord(149,[46,57,62,65],3.4,.08);fx(150.6,riser(2.8,90,700),.35)
for f,p in((233,-.7),(277,-.2),(330,.2),(392,.6),(466,.8)):fx(153.4,horn(f,3.6),.17,p,.4)
fx(153.4,boom(4),.7);fx(153.5,fade(glass(3.6,200,3.2),.4,.3),.2,.6);battle(154.4,160.8,[Gm,Bb,Dm,A_],.8,0,1,.5,1.6)
fx(158.3,whoosh(.9,300,8000,.5),.6)
for i in range(6):fx(158.5+i*.42,zap(.45),.2,-.3+i*.12)
chord(161,[50,57,62,69],8,.08,'cho')
for i in range(20):fx(162+i*.33,bell(hz([62,66,69,74,78,81,74,69][i%8]),3),.085,-.6+.06*i,.9)
fx(161,fade(zap(3),.1,2),.1);fx(169.2,taiko(70),.8);fx(169.4,boom(6,30),1.3);fx(169.4,fade(np.sin(2*np.pi*31*T(4)),.05,1.5),.6)
battle(169.9,181.4,[Dm,F_,Gm,A_,Dm,Bb,Gm],.95,0,1.1,.8,1.65)
for i in range(7):fx(169.95+i*.28,bell(210+rng.random()*200,.9),.3,rng.uniform(-.7,.7));fx(170+i*.28,fade(bp(nz(1.6),2500,9000),.02,1),.16,rng.uniform(-.7,.7))
fx(172,fade(np.sin(2*np.pi*np.cumsum(120+40*np.sin(T(1.6)*30))/SR),.2,.3),.12,.6);fx(174.7,whoosh(.7),.3);fx(176.2,bell(240,1),.4);fx(176.3,whoosh(.8),.3)
for i in range(18):fx(176.7+i*np.pi/13,hit(.1),.55,.7-.07*i,.5)
fx(180.7,whoosh(1.4,300,9000,.95),.6,.3);fx(182.1,bell(740,.5)*np.exp(-T(.5)*4),1.0);fx(182.1,hit(.3),1.4)
# after silence
fx(210.9,boom(5,45),.9);fx(210.9,city(6.9),.24,-.4,.2);fx(210.9,city(6.9),.24,.4,.2)
for f,p in((330,-.5),(392,.5)):fx(210.95,horn(f,.6),.12,p)
chord(211,Dm,4,.1);chord(214.8,A_,3,.1);fx(215.4,riser(2.4,80,900),.35)
# --- PART 3
fx(217.8,wd(66),.11,-.3);fx(217.8,wd(66),.11,.3);fx(217.8,fade(bp(nz(103),200,1400)*(.6+.4*np.sin(T(103)*.8)),1,2),.05);fx(218.6,thunder(5),.5);fx(224.2,thunder(5),.4,.5)
for k,(t,c) in enumerate(((217.8,Dm),(221.4,Bb),(225,Gm),(228.6,A_))):chord(t,c,4.2,.1,'str',5);chord(t,[x+12 for x in c[1:]],4,.07,'cho')
chord(232.2,[38,45,51,57,60],5,.12,'str',8);fx(229.6,riser(7.6,50,700),.45);fx(229.6,fade(sum(np.sin(2*np.pi*(55*k)*T(7.6)) for k in(1,2,3.02))*(T(7.6)/7.6),.1,.05),.12)
fx(237,whoosh(1.2,9000,100,.6),.7);fx(237.3,twang(55,2.5),.7);fx(238.3,boom(6,32),1.5);fx(238.3,thunder(5),.8);fx(238.3,bp(nz(3.2),300,5000)*np.exp(-T(3.2)*1),.4)
chord(241.2,[50,57,64,69],7.4,.07,'str',4);tune([(243,81,2.2),(245.4,86,3.6)],.09,3)
O=249.6;fx(248.6,whoosh(1.1,300,9000,.9),.35);fx(O,bell(293.7,8),.5,0,1);fx(O,boom(5,37),.7)
for j,m in enumerate((38,50,57,62,66,69,74)):fx(O,pad(m,7.6,8),.11,-.6+j*.2,.8);fx(O+.05,brass(m if m>44 else m+12,5),.05,.6-j*.2,.7)
for t,c in((O,DM),(253,GM),(256.4,EmM),(260,AM),(263.4,DM)):chord(t,[x+12 for x in c],3.9,.13,'cho');chord(t,c,3.9,.11,'str',7)
tune([(250.4,74,1.5),(252,78,1.4),(253.4,83,1.6),(255,81,1.6)],.13,8);fx(250,fb(6.6,1244)*np.linspace(1,.1,int(6.6*SR)),.05,.5);fx(257,fb(3.2,1661),.05,.5)
fx(266.6,riser(1.6,200,2600),.4);chord(266.4,DM,2.2,.12,'cho');fx(268.2,ping(3,2.4,hz(98)),.12);fx(272.4,ping(4,.9,c6*.94),.3,.1,1);fx(272.75,glass(.8,16,.1),.3)
chord(274.6,Gm,2.6,.1);fx(274.7,whoosh(2,1500,200,.6),.4);chord(276.4,[x+12 for x in DM],4.6,.1,'cho');fx(276.4,bell(587,4),.12,0,.9)
waltz(280.2,309,[DM,BmM,GM,AM],.68,.85);waltz(309,317,[DM,GM,AM,DM],.68,1.2)
tune([(309.2,78,1.4),(310.7,76,.7),(311.4,74,1.9),(313.4,71,1.3),(314.7,74,.7),(315.4,69,1.2),(316.6,74,3.6)],.15,6);chord(317.1,[38,50,57,62,66,74],3.6,.16,'str',6);chord(317.1,[62,66,69,74],3.4,.07,'cho');fx(317.1,bell(587,3.4),.12,0,.9)
fx(278.4,city(42),.045,-.4);fx(278.4,city(42),.045,.4);fx(301,fade(horn(147,1.6),.3,.6),.05,.7,1)
for i in range(18):fx(309.6+i*.683,hit(.06),.12,-.3+i*.05,.3)
# ---- MIX
tt=np.arange(N)/SR
def rev(src,g,dec=2.1,lo=180,hi=6500,sd=1):
    r=np.random.default_rng(sd);L=int(3.2*SR);ti=np.arange(L)/SR;nf=1<<int(np.ceil(np.log2(N+L)));o=np.zeros_like(src)
    for ch in(0,1):
        ir=bp(r.standard_normal(L),lo,hi)*np.exp(-ti*dec);ir[:int(.018*SR)]=0;ir/=np.sqrt((ir**2).sum());o[:,ch]=g*np.fft.irfft(np.fft.rfft(src[:,ch],nf)*np.fft.rfft(ir,nf),nf)[:N]
    return o
bed=dry+rev(wet,.55);r=lambda a,b:np.sqrt((bed[int(a*SR):int(b*SR)]**2).mean());bed*=.15/np.sqrt(np.mean([r(90,95)**2,r(97,102)**2,r(170,181)**2,r(250,257)**2]))
bed=np.tanh(bed*1.1)*.9
gate=np.interp(tt,[0,87.12,87.45,89.36,89.4,182.12,182.7,210.6,210.9,268.6,269.1,272.3,272.4,321],[1,1,0,0,1,1,.012,.012,1,1,.06,.06,1,1])
# --- voices
vd=np.zeros((N,2),np.float32);vw=np.zeros((N,2),np.float32);duck=np.ones(N)
def up(x):F=np.fft.rfft(x);n=len(x);G=np.zeros(n+1,complex);G[:len(F)]=F;return np.fft.irfft(G,2*n)*2
def eq(x):
    F=np.fft.rfft(x);f=np.fft.rfftfreq(len(x),1/SR);F*=(1/(1+(75/np.maximum(f,1))**4))*(1+.9*np.exp(-((f-2900)/1500)**2)+.25*(f>4500));return np.fft.irfft(F,len(x))
for q in json.load(open('vo/meta.json')):
    x=eq(up(np.fromfile(f"vo/{q['i']}.f32",np.float32).astype(float)));act=np.abs(x)>.1*np.abs(x).max();lv=np.sqrt((x[act]**2).mean());tg=.17*(1.15 if q.get('loud') else .85 if q.get('soft') else 1);x=np.tanh(x/lv*tg/.55)*.55
    i=int(q['t']*SR);n=min(len(x),N-i);pan=.06 if q['who']=='L' else -.06;lay=[(x,1,pan)]
    if q.get('choir'):
        for s,g,p in(('b',.33,-.6),('c',.16,.6),('d',.36,.25)):
            y=eq(up(np.fromfile(f"vo/{q['i']}{s}.f32",np.float32).astype(float)));lay.append((np.roll(y,int(.012*SR))/lv*tg,g,p))
    for y,g,p in lay:
        a=(p+1)*np.pi/4;st=np.stack([y[:n]*np.cos(a),y[:n]*np.sin(a)],1)*g*1.35;vd[i:i+n]+=st;vw[i:i+n]+=st*(.5 if q.get('choir') else .3 if q.get('rv') or q.get('loud') else .05 if q.get('dry') else .15)
    if not q.get('laugh') or 1:
        duck=np.minimum(duck,np.interp(tt,[q['t']-.35,q['t']-.02,q['end']-.05,q['end']+.5],[1,.55,.55,1]))
voice=vd+rev(vw,.8,3.2,250,6000,3)
out=bed*gate[:,None]*duck[:,None]+voice
out*=np.interp(tt,[0,.8,319.4,320.9],[0,1,1,0])[:,None]
for q in json.load(open('vo/meta.json'))[::3]:
    a,b=int(q['t']*SR),int(q['end']*SR);db=lambda z:20*np.log10(np.sqrt((z[a:b]**2).mean())+1e-9);print(round(q['t'],1),q['who'],'voice',round(db(voice),1),'bed',round(db((bed*gate[:,None]*duck[:,None])),1))
pk=np.abs(out).max();print('peak',pk);lim=np.tanh(out*1.05)*.93
w=wave.open('score2.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((np.clip(lim,-1,1)*32767).astype('<i2').tobytes());w.close()
