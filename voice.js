// own formant speech synthesiser
const fs=require('fs'),SR=22050,FR=110; // 5ms frames
const V={IY:[290,2100,2900,140,280,2200,2950],IH:[400,1880,2570,100],EY:[490,1800,2520,180,340,2080,2650],EH:[560,1720,2500,115],AE:[700,1600,2450,140],OH:[590,930,2550,120],AR:[680,1130,2550,190],AH:[640,1220,2550,110],AO:[430,760,2550,175],OW:[500,1330,2400,185,370,1000,2300],UH:[410,1080,2350,105],UW:[320,1250,2250,145,310,1050,2200],ER:[520,1420,2500,175],AX:[490,1420,2500,62],AY:[700,1250,2500,190,390,1950,2550],AW:[720,1350,2500,195,430,980,2350],OY:[480,820,2450,205,380,1850,2500],IA:[380,2000,2650,180,500,1480,2520],EA:[560,1750,2520,185,530,1560,2500]};
const C={W:{f:[300,640,2200],d:62,v:.55},Y:{f:[270,2180,3000],d:55,v:.6},R:{f:[320,1100,1550],d:62,v:.6},L:{f:[340,1080,2800],d:62,v:.6},M:{f:[280,1150,2150],d:70,v:.42,n:1},N:{f:[280,1550,2550],d:62,v:.42,n:1},NG:{f:[280,2050,2700],d:75,v:.42,n:1},HH:{f:0,d:60,h:.5},
F:{f:[320,1080,2100],d:95,b:.16},V:{f:[250,1100,2100],d:58,v:.34,b:.07},TH:{f:[320,1350,2540],d:85,b:.12},DH:{f:[270,1400,2540],d:42,v:.4,b:.045},S:{f:[320,1500,2550],d:98,s:.42},Z:{f:[250,1500,2550],d:70,v:.3,s:.2},SH:{f:[310,1850,2650],d:105,x:.45},ZH:{f:[270,1850,2650],d:70,v:.3,x:.2},
P:{f:[250,900,2150],st:1,d:68,bu:'b',ba:.35,as:38},B:{f:[200,950,2150],st:1,d:58,bu:'b',ba:.22,vb:1},T:{f:[280,1750,2650],st:1,d:58,bu:'s',ba:.5,as:42},D:{f:[220,1720,2650],st:1,d:50,bu:'s',ba:.3,vb:1},K:{f:[270,0,2500],st:1,d:62,bu:'k',ba:.55,as:42},G:{f:[220,0,2500],st:1,d:54,bu:'k',ba:.32,vb:1},CH:{f:[300,1850,2650],st:1,d:52,bu:'x',ba:.5,fr:72},JH:{f:[260,1850,2650],st:1,d:44,bu:'x',ba:.35,fr:48,vb:1}};
const VO={D:{f0:98,sc:.985,oq:.62,br:.035,tilt:.52,jit:.012,rng:.24,fl:.018,f4:3350,f5:3900},L:{f0:188,sc:1.155,oq:.68,br:.05,tilt:.56,jit:.005,rng:.27,fl:.012,f4:3550,f5:4300}};
const LN=[ // start,end,who,opts,phones ( ' stress, * emphasis, | word, , pause, ? rise )
[18.6,21.4,'L',{},"Y UW | HH AE V | AX N | AY* | F AX | R EA' | F L AO' R AX , AE' L B AX S"],
[21.6,25.5,'L',{},"DH OW | Y UW | R IA' L IY | SH UH D AX N T | L IY' V | DH AX | N AY' T | B L UW M IH NG | JH AE'* Z M IH N | S OW | K L OW' S | T AX | DH AX | D AO'"],
[25.7,27.6,'L',{},"IH T | D AE* M P AX N Z | DH IY | AX K UW' S T IH K S"],
[28.1,31.1,'D',{},"AY | F AY' N D | AX | B IH' T | AX V | S OH* F T N AX S | K IY' P S | DH AX | M AY' N D | G R AW* N D IH D"],
[31.3,36.65,'D',{},"AE N D | AY | S AX S P EH* K T | Y UW | D IH D AX N T | T R AE' V AX L | AX K R OH' S | TH R IY* | R EH' L M Z , JH AH' S T | T AX | K R IH T IY'* K | M AY | K AX N S ER' V AX T R IY Z | EH* K OW"],
[36.9,38,'L',{},"N OW*"],
[39.3,41.9,'L',{},"AY | K EY* M | B IH K OH Z | Y AO | M AE'* JH IH K | IH Z | T EH' R IH B L IY | AW T | AX V | T Y UW* N"],
[42,45.7,'L',{rate:.93},"Y UW V | S P EH' N T | AX | S EH'* N CH AX R IY | IH M P OW' Z IH NG | K W AY* AX T | AO' D AX R | OH N | AX | N OY* Z IY | W ER' L D"],
[45.9,47.95,'L',{},"AY M | HH IA* | T AX | B R EY* K | DH AX | S AY* L AX N S"],
[122.4,124.2,'L',{rv:1},"N AW* , DH AE'* T"],
[124.6,127.4,'L',{rv:1},"IH Z | AX | M EH'* L AX D IY | W ER' TH | F IH* N IH SH IH NG"],
[147.6,148.8,'L',{soft:1},"OW*"],
[149,151.8,'L',{soft:1},"W OH T | AX | M AE G N IH* F IH S AX N T | IH* N S T R AX M AX N T"],
[186.7,189.7,'D',{dry:1},"Y UW | HH AE V | AX | W AH* N D AX F AX L | IA' | F AX | V OH* L Y UW M , L IH' L IH TH"],
[189.9,193.4,'D',{dry:1},"B AH T | Y UW | F AX G EH'* T | DH AX | M OW' S T | IH M P AO* T AX N T | P AR' T | AX V | EH N IY | G UH' D | P IY' S | AX V | M Y UW* Z IH K"],
[195,196.4,'D',{dry:1,slow:1.25},"DH AX | R EH* S T"],
[212.6,214.8,'L',{rv:1},"IH N AH'* F | W AO* M IH NG | AH' P"],
[215,217.4,'L',{rv:1},"L EH T S | P L EY* | DH AX | F IH N AR* L IY"],
[225.2,226.8,'L',{choir:1,rise:1},"HH IA* | DH AE' T , AE'* L B AX S"],
[227,232.2,'L',{choir:1},"DH AE T | IH Z | DH AX | R EH* Z AX N AX N S | F R IY' K W AX N S IY | AX V | EH* V R IY | B R IH'* JH , EH V R IY | W IH* N D OW , AE N D | EH V R IY | B OW* N | IH N | DH IH S | S IH'* T IY"],
[232.4,235.8,'L',{choir:1},"W AH* N | D R OH' P | AX V | DH AX | B AE'* T OH N , AE N D | IH T | AO* L | S IH' NG Z | AX P AR* T"],
[257.3,260,'L',{loud:1},"N OW* , Y UW | K AE* N OH T | S AY* L AX N S | M IY'"],
[260.6,263.2,'D',{rv:1},"AY | AE M | N OH* T | S AY' L AX N S IH NG | Y UW , M AY | D IA*"],
[263.6,266.2,'D',{rv:1},"AY | AE M | S IH'* M P L IY | R IH Z OH* L V IH NG | DH AX | T EH* N SH AX N"],
[284.55,285.5,'L',{soft:1,laugh:1},"HH AH' | HH AH* | HH AH' | HH AX"],
[285.6,287,'L',{soft:1},"AX | R EH Z AX L UW* SH AX N"],
[287.2,290.2,'L',{},"HH AW | T EH'* R IH B L IY | P R IX D IH* K T AX B AX L | AX V | Y UW , AE' L B AX S"],
[290.6,291.7,'D',{},"P AX HH AE* P S"],
[291.9,297.2,'D',{},"DH OW | AY | M AH S T | AX D M IH'* T , IH T | W OH Z | DH AX | M OW* S T | IH G Z IH'* L AX R EY T IH NG | S IH* M F AX N IY | AY | HH AE V | K AX N D AH* K T IH D | IH N | Y IA* Z"],
[297.5,299.5,'D',{rise:1},"K EA' | F AX R | AX N AH'* DH AX | K AH' P | AX V | T IY*"],
[299.7,303,'D',{},"AY | B IH L IY' V | DH AX | K AX N S ER'* V AX T R IY | R UW* F | IH Z | AO L R EH' D IY | M EH'* N D IH NG | IH T S EH* L F"],
[306,309.2,'L',{},"OW* N L IY | IH F | Y UW | P R OH* M IH S | T AX | M UW* V | DH AX | JH AE'* Z M IH N"]];
V.IX=V.IH;
const lerp=(a,b,u)=>a+(b-a)*u;let sd=7;const rnd=()=>{sd=(sd*1103515245+12345)&0x7fffffff;return sd/0x7fffffff*2-1};
function build(l,ps,fr){const [,,who,o,txt]=l,v=VO[who];const tk=txt.split(' ').filter(Boolean);const P=[];let wb=1;for(const x of tk){if(x=='|'){wb=1;continue}if(x==','){P.push({p:'_',d:150});wb=1;continue}const st=x.includes('*')?2:x.includes("'")?1:0;P.push({p:x.replace(/['*]/g,''),st,wb});wb=0}
 const isV=q=>q&&V[q.p];const S=[];const vt=(q,e)=>{const a=V[q.p];return e&&a.length>4?a.slice(4,7):a.slice(0,3)};
 const near=i=>{for(let k=1;k<4;k++){if(isV(P[i+k]))return vt(P[i+k],0);if(isV(P[i-k]))return vt(P[i-k],1)}return[500,1450,2500]};
 for(let i=0;i<P.length;i++){const q=P[i],p=q.p;let last=0;for(let k=i;k<P.length;k++){if(k>i&&isV(P[k]))break;if(k==P.length-1||P[k+1].p=='_'){last=1;break}}
  if(p=='_'){S.push({p,d:q.d,f:near(i),k:'sil'});continue}
  if(V[p]){let d=V[p][3]*(q.st==2?1.22:q.st==1?1.02:p=='AX'?.95:.74)*(last?1.42:1);const n=P[i+1];if(n&&C[n.p]&&C[n.p].st&&!C[n.p].vb)d*=.84;if(o.laugh)d=75;const f0=vt(q,0),f1=vt(q,1),red=q.st?0:.12;const R=f=>[lerp(f[0],490,red),lerp(f[1],1450,red),f[2]];if(V[p].length>4){S.push({p,d:d*.36,f:R(f0),v:1,k:'v',st:q.st});const A=R(f0),B=R(f1);for(const u of[.2,.4,.6,.8])S.push({p,d:d*.085,f:A.map((x,j)=>lerp(x,B[j],u)),v:.98,k:'v'});S.push({p,d:d*.30,f:B,v:.9,k:'v'})}else S.push({p,d,f:R(f0),v:p=='AX'?.8:1,k:'v',st:q.st});continue}
  const c=C[p];let d=c.d*(last?1.15:1)*(q.wb?1.08:.95);const pv=P[i-1],nx=P[i+1];if((pv&&C[pv.p])||(nx&&C[nx.p]))d*=.86;let f=c.f||near(i).slice();if(c.st){f=f.slice();const nv=near(i);if(!f[1]){f[1]=Math.min(2300,Math.max(1150,nv[1]*1.12+120));f[2]=Math.max(2150,f[1]+320)}else f[1]=lerp(f[1],nv[1],.3);const rel=nx&&nx.p!='_'&&C[nx.p]&&C[nx.p].st;S.push({p,d,f,k:'cl',v:c.vb?.13:0});if(rel)continue;S.push({p,d:c.fr||(p=='K'?16:p=='G'?14:11),f,k:'bu',bu:c.bu,ba:c.ba*(last&&!isV(nx)?.6:1),v:c.vb&&c.fr?.2:0,x:c.fr?c.ba:0});if(c.as&&pv?.p!='S'&&(isV(nx)||nx&&'LRWY'.includes(nx.p))){S.push({p,d:c.as*(P.slice(i,i+3).some(z=>z&&z.st)?1:.55),f:isV(nx)?vt(nx,0):C[nx.p].f,k:'as',h:.42})}continue}
  if(c.n){}S.push({p,d,f:p=='L'&&!isV(nx)?[430,850,2700]:p=='HH'?f:[f[0],lerp(f[1],near(i)[1],.22),f[2]],k:'c',v:c.v||0,b:c.b,s:c.s,x:c.x,h:c.h,n:c.n})}
 const win=(l[1]-l[0]-.12)*1000;let tot=S.reduce((a,s)=>a+s.d,0),r=1.1*(o.slow||1)*(who=='D'?1.06:1);if(tot*r>win)r=win/tot;if(ps)console.log(l[0],who,'natural',(tot/1000).toFixed(2),'win',(win/1000).toFixed(2),'stretch',r.toFixed(2));S.forEach(s=>s.d*=(s.k=='bu'?1:r));
 return S}
function synth(l,fm=1,mo){const [t0,,who,o]=l,v=VO[who];const S=build(l,!!mo);const tot=S.reduce((a,s)=>a+s.d,0);const NF=Math.ceil(tot/5)+24;const Z=()=>new Float64Array(NF);const tr={f1:Z(),f2:Z(),f3:Z(),v:Z(),h:Z(),s:Z(),x:Z(),b:Z(),k:Z(),n:Z(),f0:Z()};
 let t=0;const acc=[];for(const s of S){const a=Math.round(t/5)+6,b=Math.round((t+s.d)/5)+6;s.a=a;for(let i=a;i<b&&i<NF;i++){tr.f1[i]=s.f[0];tr.f2[i]=s.f[1];tr.f3[i]=s.f[2];tr.v[i]=s.v||0;tr.h[i]=s.h||0;tr.s[i]=s.s||0;tr.x[i]=s.x||0;tr.b[i]=s.b||0;tr.n[i]=s.n||0;if(s.k=='bu'&&!s.x){const e=s.ba*Math.exp(-(i-a)*.5);if(s.bu=='s')tr.s[i]=e;if(s.bu=='k')tr.k[i]=e*1.3;if(s.bu=='b')tr.b[i]=e}}if(s.st&&s.k=='v')acc.push([t+s.d*.45,s.st]);t+=s.d}
 for(const k of['f1','f2','f3']){const a=tr[k];for(let i=0;i<6;i++)a[i]=S[0].f[+k[1]-1];const e=S[S.length-1].f[+k[1]-1];for(let i=NF-1;i>=0&&!a[i];i--)a[i]=e}
 const sm=(a,w)=>{const o=new Float64Array(NF);for(let i=0;i<NF;i++){let s=0,q=0;for(let j=-w;j<=w;j++){const c=.5+.5*Math.cos(Math.PI*j/(w+1));s+=c*a[Math.max(0,Math.min(NF-1,i+j))];q+=c}o[i]=s/q}return o};
 // voiceless closures: keep formant steps, smooth ~55ms; amplitudes ~12ms
 for(const k of['f2','f3'])tr[k]=sm(tr[k],7);tr.f1=sm(tr.f1,4);for(const k of['v','h','s','x','b','n'])tr[k]=sm(tr[k],k=='v'?3:2);
 const dur=t;for(let i=0;i<NF;i++){const x=(i-6)*5,u=Math.max(0,Math.min(1,x/dur));let p=1.07-.2*u;for(const[a,st]of acc){const w=st==2?95:75;p+=v.rng*(st==2?1:.5)*(1-.35*u)*Math.exp(-(((x-a)/w)**2))}const e=Math.max(0,(x-dur+260)/260);p+=o.rise?.42*e*e:-.17*e;p*=1+v.fl*(Math.sin(x*.0127)+Math.sin(x*.0071+1)+.6*Math.sin(x*.0302))/2;if(o.loud)p*=1.28;if(o.laugh)p*=1.35-.3*u;if(o.soft)p*=.96;tr.f0[i]=v.f0*p*fm}
 const N=NF*FR,out=new Float32Array(N);const R=()=>({a:0,b:0,c:0,y1:0,y2:0});const res=(q,f,bw)=>{const r=Math.exp(-Math.PI*bw/SR);q.c=-r*r;q.b=2*r*Math.cos(2*Math.PI*f/SR);q.a=1-q.b-q.c};const run=(q,x)=>{const y=q.a*x+q.b*q.y1+q.c*q.y2;q.y2=q.y1;q.y1=y;return y};
 const BP=()=>({x1:0,x2:0,y1:0,y2:0,g:0,b:0,c:0});const bps=(q,f,bw)=>{const w=2*Math.PI*f/SR,al=Math.sin(w)*Math.sinh(Math.log(2)/2*(bw/f*1.44)*w/Math.sin(w)),a0=1+al;q.g=al/a0*Math.sqrt(SR/(Math.PI*bw));q.b=2*Math.cos(w)/a0;q.c=-(1-al)/a0};const brun=(q,x)=>{const y=q.g*(x-q.x2)+q.b*q.y1+q.c*q.y2;q.x2=q.x1;q.x1=x;q.y2=q.y1;q.y1=y;return y};
 const c=[R(),R(),R(),R(),R()],np=R();let nzx1=0,nzx2=0;const s1=BP(),s2=BP(),x1=BP(),x2=BP(),k1=BP();bps(s1,6200*(who=='L'?1.08:1),2200);bps(s2,8200,2500);bps(x1,2900*v.sc,900);bps(x2,4300*v.sc,1500);const sc=v.sc;let ph=0,T0=SR/v.f0,lp=0,bl=0,dc=0,dc1=0,sh=1;
 const nf=270,ebn=Math.exp(-Math.PI*110/SR);
 for(let i=0;i<N;i++){const q=i/FR,j=Math.min(NF-2,q|0),u=q-j;const g=k=>tr[k][j]*(1-u)+tr[k][j+1]*u;
  if(i%22==0){const vo=g('v'),hh=g('h');res(c[0],g('f1')*sc,(vo<.2?160:62)+hh*160);res(c[1],g('f2')*sc,88+hh*60+g('n')*80);res(c[2],g('f3')*sc,130+g('n')*80);res(c[3],v.f4*(who=='L'?1.08:1),230);res(c[4],v.f5*(who=='L'?1.08:1),300);bps(k1,Math.max(900,g('f2')*sc),420);res(np,270,90)}
  ph++;if(ph>=T0){ph-=T0;T0=SR/(g('f0')*(1+v.jit*rnd()));sh=1+v.jit*4*rnd()}
  const x=ph/T0/v.oq;let gl=x<1?(2*x-3*x*x):0;gl*=sh*1.6;lp+=(gl-lp)*(1-v.tilt*.75+(o.loud?.12:0));const av=g('v'),n0=rnd();const op=x<1?1:.35;let src=lp*av*(o.soft?.8:1)+n0*(av*v.br*(o.soft?2.4:1)*op+g('h')*.30);
  let y=src;const nn=g('n');for(const r of c)y=run(r,y);if(nn>.02){const w=run(np,lp*av)*1.5;y=y*(1-.55*nn)+w*nn*.8}
  const wn=rnd();const md=av>.1?(x<1?1.3:.5):1;let fr=0;const S_=g('s'),X_=g('x'),B_=g('b'),K_=g('k');fr+=S_*(brun(s1,wn)+.55*brun(s2,wn));fr+=X_*(brun(x1,wn)+.6*brun(x2,wn));bl+=(wn-bl)*.55;fr+=B_*bl*.75;fr+=K_*brun(k1,wn);y+=fr*md*.62;
  dc=y-dc1+.985*dc;dc1=y;out[i]=dc}
 if(mo){for(let i=0;i<NF;i++){const tt=t0+.05+(i-6)*.005;const op=tr.v[i]>.02||tr.h[i]>.02?Math.max(0,Math.min(1,(tr.f1[i]-250)/430))*Math.min(1,(tr.v[i]+tr.h[i])*1.6):.05*(tr.s[i]+tr.x[i]>.1);const k=Math.round(tt*50);if(k>=0&&k<mo.length)mo[k]=Math.max(mo[k],op)}l.S=S}
 return out}
const MO=new Array(321*50).fill(0);const meta=[];const wv=(f,a)=>fs.writeFileSync(f,Buffer.from(a.buffer));fs.mkdirSync('vo',{recursive:true});
LN.forEach((l,i)=>{const a=synth(l,1,MO);wv(`vo/${i}.f32`,a);const o=l[3];if(o.choir){wv(`vo/${i}b.f32`,synth(l,.749));wv(`vo/${i}c.f32`,synth(l,1.498));wv(`vo/${i}d.f32`,synth(l,1.012))}let r=0;for(const x of a)r+=x*x;meta.push({i,t:l[0]+.05-.03,end:l[0]+a.length/SR,who:l[2],...o,rms:Math.sqrt(r/a.length),seg:l.S.map(s=>[s.p,s.k,s.a*FR,s.d*SR/1000|0])})});
fs.writeFileSync('vo/meta.json',JSON.stringify(meta));const sm=MO.map((v,i)=>((MO[i-1]||0)+2*v+(MO[i+1]||0))/4);fs.writeFileSync('vo.js','const MO=['+sm.map(x=>+x.toFixed(2)).join()+'];');
