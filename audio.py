import numpy as np, wave
SR=44100;D=240;N=SR*D;rng=np.random.default_rng(5)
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
def chord(t,ns,d,g=.1,kind='str',br=6):
    for i,m in enumerate(ns):add(t,pad(m,d,br,kind),g/len(ns)**.5,(i/(max(1,len(ns)-1))-.5)*1.1,.6)
wind=bp(nz(D),90,700);lf=np.interp(np.arange(N)/SR,np.arange(0,D+4,4),.4+.6*rng.random(D//4+1));wind*=lf*.22;fd=np.ones(N);fd[int(237.6*SR):]=0;fd[:SR*2]=np.linspace(0,1,SR*2);add(0,wind*fd,.35,-.2,.2);add(0,np.roll(wind,SR*7)*fd,.35,.3,.2)
for a,b,g in((0,66,.16),(99,103,.16),(133,142,.13),(175,187.5,.3),(210,237.4,.2)):add(a,fade(pad(26,b-a,4)*.7+pad(38,b-a,3)*.4,2,.6),g,0,.2)
Dm,Bb,Gm,A,F_,C_=[50,57,62,65],[46,58,62,65],[43,55,62,70],[45,57,61,64],[41,57,60,65],[48,55,60,64]
for t in(1.6,5):add(t,bell(146.8,7),.3,0,.8)
for t,c in((3,Dm),(8,Dm),(15,Bb)):chord(t,[x+12 for x in c],6,.09,'cho')
for i,c in enumerate([Dm,Bb,Gm,A,Dm,F_,Gm,A]):
    t=19+i*5.8;chord(t,c,6.4,.12,'str',4);
    if i%2==1 or i>4:chord(t,[x+12 for x in c[1:]],6.2,.05,'cho')
mot=[62,65,69,68,65,62,61,57]
for i in range(20):add(19.5+i*1.45*1.0,stac(mot[i%8]+12,.9,5),.09,.4*(-1)**i,.9)
add(49.5,bell(293,5),.1,.2,.9)
def battle(t0,t1,prog,g=1,oct=0,br=1,choir=1,dbl=False):
    t=t0;k=0
    while t<t1-.05:
        c=prog[k%len(prog)];d=min(2,t1-t)
        for s in range(16 if dbl else 8):
            st=d/(16 if dbl else 8)*s if d<2 else (2/(16 if dbl else 8))*s
            p=[0,1,2,1,3,1,2,1][s%8];add(t+st,stac(c[p]+oct,.24,10),.17*g*(1.25 if s%4==0 else .85),-.45 if s%2 else .45,.3);add(t+st,stac(c[0]-12 if c[0]>45 else c[0],.22,8),.15*g,0,.2)
        for b,v,p in((0,1,58),(.75,.6,70),(1,.8,58),(1.5,.55,78),(1.75,.65,70)):
            if b<d:add(t+b,taiko(p),.42*g*v,.2*(p-66)/12,.35)
        for b in(.5,1.5):
            if b<d:add(t+b,hit(),.13*g,.3,.4)
        if br and k%2==0:
            for j,m in enumerate([c[0],c[1],c[2]]):add(t,brass(m if m>40 else m+12,1.8),.11*g*br,(j-1)*.4,.5)
        if choir:chord(t,[x+12 for x in c[1:]],d+.4,.13*g*choir,'cho')
        t+=2;k+=1
P1=[Dm,Dm,Bb,A];P2=[Dm,F_,Gm,A,Bb,C_,Dm,A]
add(65.4,riser(.65),.3)
battle(66,71,P1,.7,0,.6,0);battle(75.5,83,P2,.6,0,.3,.5);battle(86,99,P2,.9,0,1,.7)
for i in range(4):add(100+i*.7,taiko(50),.4,0,.5)
battle(103,109.6,[Dm,Bb,Gm],.9,0,1,1);battle(110,120,P2,1,0,.8,1);battle(121.5,129,[Dm,Bb,Gm,A],1,0,1,1)
for t,c in((130,Bb),(135,Gm)):chord(t,c,5.4,.11);chord(t,[x+12 for x in c[1:]],5,.05,'cho')
battle(144,153.6,P2,.95,0,1,1);chord(154.5,[62,63,69,74],6,.09,'str',9)
battle(156.5,161.3,[Gm,A,A],.6,0,.4,.6);battle(163.2,173.5,[Dm,Bb,F_,C_,Gm],1,12,1,1,True)
for t in(175,177.5,180):chord(t,[38,39,45],3.2,.17,'str',5)
for i in range(5):add(183.2+i*.95,heart(),.45,0,.4)
chord(183,[74,81,86],5,.035,'cho')
DM,GM,AM,BmM=[50,57,62,66],[43,59,62,67],[45,57,61,69],[47,59,62,66]
battle(188,203.3,[DM,GM,BmM,AM,DM,GM,AM,AM],1,12,1.1,1.5)
mel=[(188,74,2),(190,78,1),(191,79,1),(192,81,2),(194,78,1),(195,76,1),(196,78,2),(198,83,2),(200,81,1.5),(201.5,85,1.8)]
for t,m,d in mel:add(t,pad(m,d+.5,8),.17,.15,.7);add(t,brass(m-12,d+.2),.12,-.15,.5)
add(201.4,riser(2.1,100,2400),.4)
for t,c in((205.5,Dm),(210,Dm),(214.5,Bb),(219,Gm)):chord(t,c,5.2,.11,'str',4);chord(t,[x+12 for x in c[1:]],5,.055,'cho')
add(213,bell(146.8,7),.15,0,.9)
battle(223,229.3,[Dm,Gm,A],.45,0,.3,.6);battle(229.5,237.4,[Dm,Bb,Gm,A],1,12,1.1,1.4,True);add(234,riser(3.55,70,1600),.4)
# ---- SFX
def fx(t,s,g,p=0,r=.4):add(t,s,g,p,r)
fx(12.2,glass(3,120,.7),.45);fx(12.2,boom(5),.55);fx(14,glass(3,120,.9),.4,.2);fx(14,thunder(),.5);fx(14.6,glass(2,40,1.3),.18,-.4)
fx(25.1,bell(1760,1.6),.05,-.3);fx(27,whoosh(2,800,3000),.05)
fx(31,roar(3.4,38),.16,.3,.8);fx(38.8,whoosh(.6),.15)
for t in(40.2,44.4):fx(t-.2,whoosh(2.6,200,900,.4),.1,-.5,.9);fx(t+.1,whoosh(2.6,200,900,.4),.1,.5,.9)
fx(58.2,bell(1320,2.5),.06,.2,.8)
fx(62.4,fire(1.7),.13);s=hit(.12);fx(64,s,.9,.1,.8);fx(64,boom(2.5),.45)
fx(65.95,boom(4,50),.6)
for i in range(12):fx(66+i*.055,whoosh(.3,900,6000,.2),.16,RP:=float(rng.uniform(-.8,.8)));fx(66.1+i*.05,taiko(90+i*6,.3),.18,RP)
fx(66.12,hit(.2),1.2,-.3,.6);fx(66.15,whoosh(.7,3000,300,.15),.3,-.3)
fx(72,hit(.2),1.2,-.3,.7);fx(72,whoosh(.6,300,3000,.2),.25,-.3)
fx(74.4,whoosh(1.2,600,5000),.25)
for i in range(4):fx(75.1+i*.28,bell(660*2**(i*3/12),2),.11,-.2+i*.25,.7);fx(75.7+i*.28,bp(nz(1.5),80,900)*np.exp(-T(1.5)*2),.28,i*.25);fx(77.6+i*.3,roar(1.1,95-i*9),.27,-.1+i*.25);fx(79.5+i*.35,whoosh(.9,150,1500,.35),.4,i*.25);fx(79.5+i*.35,taiko(66),.4)
for d,p,g in((0,0,.42),(.17,-.8,.2),(.34,.8,.16)):fx(83.25+d,laugh(),g,p,.7)
fx(86.2,roar(4.2,34),.3,.1,.6);fx(86.2,whoosh(.8,2000,100),.4)
for t in(87.6,88.8):fx(t-1,roar(1,100),.28,-.6);fx(t-.5,whoosh(.7,300,4000,.8),.35,-.3);fx(t,bp(nz(1.8),200,3500)*np.exp(-T(1.8)*2.6),.4);fx(t,taiko(45),.6)
for t,p in((92,-.3),(93.5,-.1)):fx(t-.7,whoosh(.75,400,7000,.92),.45,.3);fx(t,hit(.25),1,p);fx(t,boom(4,55),.65,p);fx(t,bp(nz(2),200,2500)*np.exp(-T(2)*2.5),.35,p)
fx(93.5,fire(6.5),.2)
for i in range(12):fx(94+i*.4,taiko(60+rng.random()*40,.5),.16,rng.uniform(-.9,.9))
fx(100.7,whoosh(.8,200,6000,.8),.5,.3);fx(102.1,whoosh(.92,200,9000,.95),.7,.5)
fx(103,bell(392,8),.75,0,.9);fx(103,bell(587,6),.4,.1,.9);fx(103,boom(4),.8);fx(103,hit(.3),1)
fx(104.95,glass(3.5,260,1),.7,-.3);fx(105.05,glass(3.5,260,1.2),.6,.4);fx(104.95,boom(4),.6);fx(107.2,zap(2.3),.14);fx(107.2,bp(nz(2.4),2000,8000),.03)
fx(110.2,glass(2.5,160,.6),.6);fx(110.3,whoosh(1.2,300,6000,.3),.4)
for i in range(5):fx(111+i*1.7,whoosh(2.1,700,5000,.5),.18,.8*(-1)**i)
for i in range(34):fx(112.5+i*.22,hit(.12),.22*rng.random()+.08,rng.uniform(0,.8));
for i in range(9):fx(112.5+i*.8,glass(.7,14,.2),.14,.4)
fx(120.2,riser(1.3,60,500),.4);fx(121.3,roar(2.2,75),.6,.3);fx(121.5,boom(5,45),.95);fx(121.6,whoosh(1.2,5000,150,.1),.5,-.4);fx(121.88,boom(3,70),.7,-.7);fx(121.9,bp(nz(2.5),150,2500)*np.exp(-T(2.5)*2),.5,-.6)
fx(124,whoosh(3.6,250,1400,.5),.4);fx(127.5,whoosh(.9,900,4000,.2),.25);fx(127.5,bell(880,2),.08);fx(129.2,taiko(56),.5);fx(129.2,bp(nz(1),100,900)*np.exp(-T(1)*5),.3)
fx(137,whoosh(.5,1500,3500),.08);fx(138.5,whoosh(.8,400,6000),.3);fx(139,bp(nz(2.6),900,6000)*np.minimum(1,T(2.6)),.06);fx(139.2,thunder(),.45,.4);fx(140.8,thunder(),.45,-.5)
fx(142,riser(2,40,200),.45);fx(144,boom(5),.9);wt=bp(nz(10.6),200,2600);wt*=(.6+.4*np.sin(T(10.6)*1.5*2));fx(144,fade(wt,.1,.15),.2,-.3);fx(144,fade(np.roll(wt,9000),.1,.15),.2,.4);fx(146.6,roar(2.2,52),.4);fx(148.5,thunder(),.35,.6);fx(151,thunder(),.35,-.6)
for i,t in enumerate((154.5,155.4,156.3)):fx(t,hit(.25),1.3,(i-1)*.5,.7);fx(t,glass(2,110,.35),.5,(i-1)*.5);fx(t,boom(2.5,60),.4)
fx(159.02,taiko(50),1);fx(159.02,glass(1.6,60,.3),.4)
for i in range(9):fx(159.1+i*.27,zap(.5),.2+i*.02,rng.uniform(-.7,.7))
fx(160.2,riser(1.3,80,900),.4);fx(161.5,boom(5.5,40),1);fx(161.5,glass(4,300,1.2),.75,-.2);fx(161.55,thunder(),.5)
fx(164.2,whoosh(1,150,3000,.6),.6);fx(164.3,fire(10.4),.38)
for i in range(26):fx(164.6+i*.35,bp(nz(.9),2500,10000)*np.exp(-T(.9)*5),.17*rng.random()+.05,rng.uniform(-.2,.9))
for i in range(9):fx(164.8+i*1,whoosh(.8,500,3500,.5),.13,.7*(-1)**i)
fx(173,bp(nz(6),3000,9000)*np.exp(-T(6)*.6),.12)
fx(177,roar(3,32),.4,.4,.8);fx(179.4,roar(2.6,58),.75,.4,.6);fx(181,riser(2,50,500),.4)
fx(183,whoosh(1.4,2000,80,.1),.5);fx(183,fade(np.sin(2*np.pi*36*T(4.5)),.3,.5),.3);fx(186.5,whoosh(.6,800,5000,.4),.2);fx(186.6,riser(1.4,300,3000),.35)
fx(188,boom(5,48),.9);fx(188,bell(587,6),.3);fx(190.3,shriek(),.42,0,1.2);fx(190.35,boom(3),.4);fx(190.4,glass(3,90,1),.22);fx(195.3,shriek(1.6),.25,-.5,.9)
fx(195.4,whoosh(1.8,200,5000,.9),.6,-.3);fx(197.1,boom(3,60),.7);fx(197.2,fade(bp(nz(4.4),150,2500),.2,.2),.22);fx(197.3,roar(3.2,80),.3);fx(197.2,fire(6),.3)
fx(203.45,boom(7,36),1.25);fx(203.5,boom(6,55),.9,-.3);fx(203.5,thunder(5),.8,.3);fx(203.6,glass(3,60,2),.12)
for i in range(16):fx(204.3+i*.3,taiko(60+rng.random()*50,.5),.2*(1-i/18),rng.uniform(-.9,.9))
fx(210,fire(20),.09)
for i in range(6):fx(210.4+i*.55,bp(nz(.25),200,2000)*np.exp(-T(.25)*18),.2,-.5+i*.06)
fx(220.1,whoosh(1.6,250,1200,.3),.12,-.5,.9);fx(222.4,riser(2.5,40,400),.4);fx(222.6,roar(2.5,36),.3)
for i in range(6):fx(223.5+i*.9,zap(.45),.11,rng.uniform(-.7,.7))
fx(225.4,whoosh(2.4,250,1000,.3),.12,.4,.9);fx(231.3,bell(1320,2),.07)
rb=bp(nz(5),25,110);fx(232.8,fade(rb*(T(5)/5)**1.2,.3,.02),1.1);fx(233.6,whoosh(1.4,400,6000),.3,-.5)
for i in range(9):fx(233.6+i*.4,zap(.5),.12+.02*i,rng.uniform(0,.8))
fx(237.55,boom(2.4,38),.8);fx(237.7,bell(146.8,2.4),.3,0,.7)
# ---- MIX
L=int(3.2*SR);ti=np.arange(L)/SR;out=dry
nf=1<<int(np.ceil(np.log2(N+L)))
for ch in(0,1):
    ir=bp(rng.standard_normal(L),180,6500)*np.exp(-ti*2.1);ir[:int(.018*SR)]=0;ir/=np.sqrt((ir**2).sum())
    out[:,ch]+=.55*np.fft.irfft(np.fft.rfft(wet[:,ch],nf)*np.fft.rfft(ir,nf),nf)[:N].astype(np.float32)
# hard cut to near-silence before phoenix/impact handled by arrangement
rms=lambda a,b:float(np.sqrt((out[int(a*SR):int(b*SR)]**2).mean()))
print({f'{a}-{b}':round(rms(a,b),3) for a,b in((0,8),(19,39),(40,60),(66,71),(88,95),(103,109),(110,120),(134,138),(144,153),(164,173),(183,188),(188,203),(203,206),(212,220),(229,237))})
g=.17/rms(144,173);out=np.tanh(out*g*1.0)*.95
k=int(.4*SR);out[-k:]*=np.linspace(1,0,k)[:,None]
w=wave.open('score.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((np.clip(out,-1,1)*32767).astype('<i2').tobytes());w.close()
