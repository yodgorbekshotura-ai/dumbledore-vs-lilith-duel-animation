const W=1920,H=1080,PI=Math.PI,TAU=PI*2,sin=Math.sin,cos=Math.cos,abs=Math.abs,min=Math.min,max=Math.max,hyp=Math.hypot;
const cl=(x,a=0,b=1)=>x<a?a:x>b?b:x, lerp=(a,b,t)=>a+(b-a)*t, inv=(a,b,x)=>cl((x-a)/(b-a));
const ss=(a,b,x)=>{x=inv(a,b,x);return x*x*(3-2*x)}, eo=x=>1-Math.pow(1-cl(x),3), ei=x=>Math.pow(cl(x),3);
const back=x=>{x=cl(x);return 1+2.7*Math.pow(x-1,3)+1.7*Math.pow(x-1,2)};
const h1=n=>{n=Math.imul((n|0)^0x9E3779B9,0x85ebca6b);n^=n>>>13;n=Math.imul(n,0xc2b2ae35);n^=n>>>16;n=Math.imul(n,0x27d4eb2f);n^=n>>>15;return(n>>>0)/4294967296};
const R=(a,b=0)=>h1(a*7919+b*104729+13), RS=(a,b=0)=>R(a,b)*2-1;
const kf=(t,k)=>{if(t<=k[0][0])return k[0][1];for(let i=1;i<k.length;i++)if(t<k[i][0]){let u=(t-k[i-1][0])/(k[i][0]-k[i-1][0]);u=u*u*(3-2*u);const a=k[i-1][1],b=k[i][1];return Array.isArray(a)?a.map((v,j)=>lerp(v,b[j],u)):lerp(a,b,u)}return k[k.length-1][1]};
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c.getContext('2d',{willReadFrequently:true})};
const n1=(x,s=0)=>{const i=Math.floor(x),f=x-i,u=f*f*(3-2*f);return lerp(RS(i,s),RS(i+1,s),u)};
// tileable fbm
function fbmTile(N,oct,base,seed,ridge){const o=new Float32Array(N*N);let amp=1,tot=0;for(let k=0;k<oct;k++){const f=base<<k;for(let y=0;y<N;y++){const fy=y/N*f,iy=fy|0,vy=fy-iy,uy=vy*vy*(3-2*vy);for(let x=0;x<N;x++){const fx=x/N*f,ix=fx|0,vx=fx-ix,ux=vx*vx*(3-2*vx);const g=(a,b)=>R((a%f)+(b%f)*f+k*99991,seed);let v=lerp(lerp(g(ix,iy),g(ix+1,iy),ux),lerp(g(ix,iy+1),g(ix+1,iy+1),ux),uy);if(ridge)v=1-abs(v*2-1);o[y*N+x]+=v*amp}}tot+=amp;amp*=.52}for(let i=0;i<o.length;i++)o[i]/=tot;return o}
const TX={};
function initTex(){
 const N=512,f=fbmTile(N,6,4,1),g=fbmTile(N,6,3,7);TX.f=f;
 const mkT=(fn)=>{const c=mk(N,N),d=c.createImageData(N,N);for(let i=0;i<N*N;i++){const v=fn(f[i],g[i],i%N,(i/N)|0);d.data[i*4]=v[0];d.data[i*4+1]=v[1];d.data[i*4+2]=v[2];d.data[i*4+3]=v[3]}c.putImageData(d,0,0);return c.canvas};
 TX.cloud=mkT((a,b)=>{const s=ss(.42,.72,a*.6+b*.4);const l=150+105*ss(.4,.7,b);return[l,l,l,255*s]});
 TX.cloud2=mkT((a,b)=>{const s=ss(.45,.68,b);const l=60+195*ss(.35,.7,a);return[l,l,l,235*s]});
 TX.stone=mkT((a,b)=>{const v=255*ss(.25,.75,a*.5+b*.5);return[v,v,v,255]});
 TX.puffs=[0,1,2,3].map(k=>mkT((a,b,x,y)=>{const j=((y+k*131)%N)*N+(x+k*97)%N,r=hyp(x-N/2,y-N/2)/(N/2);const s=cl((1-r)*1.7-(1-f[j])*.95+.12);const l=130+125*ss(.3,.7,g[j])*(1.15-y/N*.5);return[l,l,l,255*s*s*(3-2*s)*(r<1?1:0)]}));
 TX.grain=[0,1,2].map(k=>{const c=mk(N,N),d=c.createImageData(N,N);for(let i=0;i<N*N;i++){const v=R(i,k+50)*255;d.data[i*4]=d.data[i*4+1]=d.data[i*4+2]=v;d.data[i*4+3]=255}c.putImageData(d,0,0);return c.canvas});
}
const tc={};
function tint(img,id,col){const k=id+col;if(tc[k])return tc[k];const c=mk(img.width,img.height);c.drawImage(img,0,0);c.globalCompositeOperation='multiply';c.fillStyle=col;c.fillRect(0,0,img.width,img.height);c.globalCompositeOperation='destination-in';c.drawImage(img,0,0);return tc[k]=c.canvas}
const gc={};
function glow(c,x,y,r,col,a=1,sy=1){if(a<=0||r<=0)return;let g=gc[col];if(!g){const k=mk(128,128),q=k.createRadialGradient(64,64,0,64,64,64);const m=col.match(/[\d.]+/g);const f=a=>`rgba(${m[0]},${m[1]},${m[2]},${a})`;q.addColorStop(0,f(1));q.addColorStop(.18,f(.62));q.addColorStop(.45,f(.2));q.addColorStop(.75,f(.05));q.addColorStop(1,f(0));k.fillStyle=q;k.fillRect(0,0,128,128);g=gc[col]=k.canvas}
 const o=c.globalCompositeOperation,A=c.globalAlpha;c.globalCompositeOperation='lighter';c.globalAlpha=A*cl(a);c.drawImage(g,x-r,y-r*sy,2*r,2*r*sy);c.globalCompositeOperation=o;c.globalAlpha=A}
let TQ=12;const C={gold:'rgb(255,190,80)',fire:'rgb(255,95,30)',red:'rgb(255,40,30)',blue:'rgb(110,170,255)',sil:'rgb(200,220,255)',wht:'rgb(255,250,235)',vio:'rgb(150,70,255)',ice:'rgb(120,220,255)',wand:'rgb(190,215,255)'};
function sm(c,p,closed=true,k=1/6){const n=p.length,g=i=>closed?p[(i+n)%n]:p[cl(i,0,n-1)];c.moveTo(p[0][0],p[0][1]);for(let i=0;i<(closed?n:n-1);i++){const a=g(i-1),b=g(i),d=g(i+1),e=g(i+2);c.bezierCurveTo(b[0]+(d[0]-a[0])*k,b[1]+(d[1]-a[1])*k,d[0]-(e[0]-b[0])*k,d[1]-(e[1]-b[1])*k,d[0],d[1])}if(closed)c.closePath()}
let INK=0,INKC='#120a20';const inkOk=f=>INK&&!(typeof f==='string'&&f.startsWith('rgba'));function doInk(c,k=1){c.strokeStyle=INKC;c.lineWidth=INK*k;c.lineJoin='round';c.stroke()}
function S(c,p,f,k){c.beginPath();sm(c,p,true,k);c.fillStyle=f;if(inkOk(f))doInk(c,2);c.fill()}
function PL(c,p,f){c.beginPath();p.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.closePath();c.fillStyle=f;if(inkOk(f))doInk(c,1.6);c.fill()}
function LN(c,p,col,w,k){c.beginPath();sm(c,p,false,k);c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.lineJoin='round';c.stroke()}
const lg=(c,x0,y0,x1,y1,...s)=>{const g=c.createLinearGradient(x0,y0,x1,y1);s.forEach((q,i)=>g.addColorStop(i/(s.length-1),q));return g};
const rg=(c,x,y,r,...s)=>{const g=c.createRadialGradient(x,y,0,x,y,r);s.forEach((q,i)=>g.addColorStop(i/(s.length-1),q));return g};
function ribbon(c,p,wf,f){const L=[],Q=[];const n=p.length;for(let i=0;i<n;i++){const a=p[max(0,i-1)],b=p[min(n-1,i+1)];let dx=b[0]-a[0],dy=b[1]-a[1],l=hyp(dx,dy)||1;const w=wf(i/(n-1));L.push([p[i][0]-dy/l*w,p[i][1]+dx/l*w]);Q.push([p[i][0]+dy/l*w,p[i][1]-dx/l*w])}
 c.beginPath();sm(c,L,false);const q=Q.reverse();c.lineTo(q[0][0],q[0][1]);for(let i=0;i<n-1;i++){const a=q[max(0,i-1)],b=q[i],d=q[i+1],e=q[min(n-1,i+2)];c.bezierCurveTo(b[0]+(d[0]-a[0])/6,b[1]+(d[1]-a[1])/6,d[0]-(e[0]-b[0])/6,d[1]-(e[1]-b[1])/6,d[0],d[1])}c.closePath();c.fillStyle=f;if(inkOk(f))doInk(c,1.7);c.fill()}
// strand: hair, tendril, cloth. bend=total angular change
function spts(x,y,len,ang,bend,t,wav,seed,n=7){const p=[[x,y]];let a=ang;for(let i=1;i<=n;i++){const u=i/n;a=ang+bend*u+wav*u*sin(t*2.2-u*4.5+seed*1.7);x+=cos(a)*len/n;y+=sin(a)*len/n;p.push([x,y])}return p}
const strand=(c,x,y,len,ang,bend,t,wav,seed,w,f)=>ribbon(c,spts(x,y,len,ang,bend,t,wav,seed),u=>w*(1-u)*(.55+u*1.2)*min(1,.12+u*6)+.3,f);
// ---- fx
function puff(c,x,y,r,rot,col,a,k){if(a<=0.004||r<=0)return;c.save();c.globalAlpha*=cl(a);c.translate(x,y);c.rotate(rot);const im=tint(TX.puffs[k&3],'p'+(k&3),col);c.drawImage(im,-r,-r,2*r,2*r);c.restore()}
function smoke(c,x,y,w,h,t,n,r,col,a,seed=0,sp=.25){for(let i=0;i<n;i++){const l=(t*sp*(.6+.8*R(i,seed))+R(i,seed+1))%1;puff(c,x+RS(i,seed+2)*w+sin(t*.5+i)*20,y-l*h,r*(.5+l),RS(i,seed+3)*3+t*.15*RS(i,seed+4),col,a*sin(l*PI),i)}}
function burst(c,x,y,age,n,R0,sp,col,a,life,seed=0,fl=1){for(let i=0;i<n;i++){const u=age/(life*(.6+.6*R(i,seed)));if(u<0||u>1)continue;const an=R(i,seed+1)*TAU,d=sp*eo(u)*(.25+R(i,seed+2));puff(c,x+cos(an)*d,y+sin(an)*d*fl-u*u*40,R0*(.4+u*1.2),an+u,col,a*(1-u)*(1-u)*1.4,i)}}
function embers(c,t,n,seed,col,x0,y0,w,h,vx=20,vy=-60,sz=3,a=1){for(let i=0;i<n;i++){const s=.5+R(i,seed),px=((R(i,seed+1)*w+vx*s*t+sin(t*s*1.3+i)*30)%w+w)%w,py=((R(i,seed+2)*h+vy*s*t)%h+h)%h;const f=sin(py/h*PI)*(.6+.4*sin(t*9*s+i));glow(c,x0+px,y0+py,sz*s*4,col,a*f*.8);c.save();c.globalCompositeOperation='lighter';c.globalAlpha*=cl(a*f);c.fillStyle='#ffdca0';c.fillRect(x0+px-sz*s*.4,y0+py-sz*s*.4,sz*s*.8,sz*s*.8);c.restore()}}
function ash(c,t,n,seed,a=.5,sp=1){c.save();for(let i=0;i<n;i++){const z=.4+R(i,seed)*1.6;const x=((R(i,seed+1)*2100-t*70*z*sp+sin(t*z+i)*40)%2100+2100)%2100-90,y=((R(i,seed+2)*1180+t*45*z*sp)%1180+1180)%1180-50;c.globalAlpha=a*(.3+.5*R(i,seed+3));c.fillStyle=R(i,9)>.8?'#8b7f8f':'#55505f';c.save();c.translate(x,y);c.rotate(t*z+i);const r=1.5+2.6*z;c.beginPath();c.ellipse(0,0,r,r*.45,0,0,TAU);c.fill();c.restore()}c.restore()}
function boltPts(x0,y0,x1,y1,seed,j){let p=[[x0,y0],[x1,y1]];const L=hyp(x1-x0,y1-y0);let d=L*j;for(let k=0;k<6;k++){const q=[p[0]];for(let i=1;i<p.length;i++){const a=p[i-1],b=p[i],nx=-(b[1]-a[1]),ny=b[0]-a[0],l=hyp(nx,ny)||1,o=RS(i+k*77,seed)*d;q.push([(a[0]+b[0])/2+nx/l*o,(a[1]+b[1])/2+ny/l*o],b)}p=q;d*=.52}return p}
function poly(c,p){c.beginPath();p.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]))}
function bolt(c,x0,y0,x1,y1,seed,w,col,core='#fff',a=1,j=.16,br=3){c.save();c.lineCap='round';c.lineJoin='round';const p=boltPts(x0,y0,x1,y1,seed,j);const dr=(p,w)=>{c.globalCompositeOperation='lighter';c.strokeStyle=col;c.globalAlpha=.16*a;c.lineWidth=w*7;poly(c,p);c.stroke();c.globalAlpha=.35*a;c.lineWidth=w*3;c.stroke();c.globalCompositeOperation='source-over';c.globalAlpha=a;c.strokeStyle=core;c.lineWidth=w;c.stroke()};dr(p,w);const L=hyp(x1-x0,y1-y0);for(let i=0;i<br;i++){const q=p[(p.length*(.2+.6*R(i,seed+5)))|0],an=Math.atan2(y1-y0,x1-x0)+RS(i,seed+6)*1.2,l=L*(.15+.25*R(i,seed+7));dr(boltPts(q[0],q[1],q[0]+cos(an)*l,q[1]+sin(an)*l,seed+i+20,.2),w*.5)}c.restore()}
function flame(c,x,y,r,t,seed=0,n=16,cols=['#ff3a10','#ff8a20','#ffe28a'],dx=0,up=1){c.save();c.globalCompositeOperation='lighter';for(let i=0;i<n;i++){const l=(t*(1.3+R(i,seed)*.9)+R(i,seed+1))%1;puff(c,x+RS(i,seed+2)*r*.5*(1-l*.4)+dx*l+sin(t*7+i)*r*.1,y-l*r*2.1*up,r*(.75-.55*l),i+t*2,cols[min(2,((1-l)*3.2)|0)],.75*sin(min(1,l*3)*PI/2)*(1-l),i)}c.restore()}
function darkflame(c,x,y,r,t,seed=0,n=18,dx=0,dy=-1){for(let i=0;i<n;i++){const l=(t*(1.4+R(i,seed)*.9)+R(i,seed+1))%1;puff(c,x+RS(i,seed+2)*r*.5+dx*l,y+dy*l*r*1.9,r*(.8-.5*l),i+t*2,i%3?'#0a0310':'#5a0a1c',.9*(1-l),i)}glow(c,x,y,r*1.5,C.red,.35)}
function rock(c,x,y,r,rot,seed,f,hot){c.save();c.translate(x,y);c.rotate(rot);const p=[];const n=7;for(let i=0;i<n;i++){const a=i/n*TAU,q=r*(.65+.5*R(i,seed));p.push([cos(a)*q,sin(a)*q])}PL(c,p,f);PL(c,[p[4],p[5],p[6],[0,0]],'rgba(190,200,240,.18)');PL(c,[p[1],p[2],p[3],[0,0]],'rgba(0,0,0,.35)');c.restore();if(hot)glow(c,x,y,r*3,C.fire,hot)}
function debris(c,x,y,age,n,sp,g,size,f,seed=0,o={}){if(age<0)return;for(let i=0;i<n;i++){const an=(o.a0??-PI)+(o.a1??PI)*R(i,seed),v=sp*(.3+R(i,seed+1));const px=x+cos(an)*v*age+RS(i,seed+7)*(o.sx||0),py=y+sin(an)*v*age+g*age*age/2+RS(i,seed+8)*(o.sy||0);if(o.floor!=null&&py>o.floor)continue;const s=size*(.35+R(i,seed+2));if(o.hot){glow(c,px-cos(an)*v*.03,py-(sin(an)*v+g*age)*.03,s*2.5,C.fire,o.hot*.6)}rock(c,px,py,s,age*8*RS(i,seed+3),i+seed,f,o.hot)}}
function ring(c,x,y,r,w,col,a,sy=1){if(a<=0||r<=0)return;c.save();c.translate(x,y);c.scale(1,sy);c.globalCompositeOperation='lighter';for(const[k,b]of[[3,.18],[1.6,.35],[.5,1]]){c.globalAlpha=a*b;c.strokeStyle=k==.5?'#fff':col;c.lineWidth=w*k;c.beginPath();c.arc(0,0,r,0,TAU);c.stroke()}c.restore()}
function star(c,x,y,r,col,a=1,rot=0){c.save();c.translate(x,y);c.rotate(rot);c.globalCompositeOperation='lighter';c.globalAlpha*=cl(a);c.fillStyle=col;c.beginPath();for(let i=0;i<8;i++){const q=i%2?r*.035:r*(i%4?1:.5);c.lineTo(cos(i*PI/4)*q,sin(i*PI/4)*q)}c.fill();c.restore();glow(c,x,y,r*.32,C.wht,a*.7)}
function speed(c,x,y,n,seed,a,col='#fff',r0=420){c.save();c.globalAlpha=a;c.fillStyle=col;for(let i=0;i<n;i++){const an=R(i,seed)*TAU,q=r0*(1+R(i,seed+1)*.9),w=.004+.014*R(i,seed+2);c.beginPath();c.moveTo(x+cos(an)*q,y+sin(an)*q);c.lineTo(x+cos(an-w)*2300,y+sin(an-w)*2300);c.lineTo(x+cos(an+w)*2300,y+sin(an+w)*2300);c.fill()}c.restore()}
// rim-lit layer
let LA,LB;
function lit(c,fn,rims=[],o={}){LA=LA||mk(W,H);LB=LB||mk(W,H);const T=c.getTransform(),A=LA,B=LB,sc=hyp(T.a,T.b);A.setTransform(1,0,0,1,0,0);A.globalAlpha=1;A.globalCompositeOperation='source-over';A.clearRect(0,0,W,H);A.setTransform(T);INK=o.ink??1.25;fn(A);INK=0;
 const edge=(dx,dy,col)=>{B.setTransform(1,0,0,1,0,0);B.globalCompositeOperation='source-over';B.clearRect(0,0,W,H);B.drawImage(A.canvas,0,0);B.globalCompositeOperation='destination-out';B.drawImage(A.canvas,dx,dy);B.globalCompositeOperation='source-in';B.fillStyle=col;B.fillRect(0,0,W,H)};
 A.setTransform(1,0,0,1,0,0);const wd=(o.w||3.2)*max(.55,min(sc,2.2));
 const E=[];for(const r of rims){edge(-r[0]*wd,-r[1]*wd,r[2]);const k=mk(W,H);k.drawImage(B.canvas,0,0);E.push([k.canvas,r[3]??.8])}
 if(o.shade){for(const m of[6]){edge(o.shade[0]*wd*m,o.shade[1]*wd*m,'#1a0f4a');A.globalCompositeOperation='source-atop';A.globalAlpha=.46;A.drawImage(B.canvas,0,0)}A.globalAlpha=1}
 if(o.tint){A.globalCompositeOperation='source-atop';A.fillStyle=o.tint;A.fillRect(0,0,W,H)}
 c.save();c.setTransform(1,0,0,1,0,0);c.globalAlpha=o.a??1;if(o.blur)c.filter=`blur(${o.blur}px)`;c.drawImage(A.canvas,0,0);c.globalCompositeOperation='lighter';for(const[e,a]of E){c.globalAlpha=a*(o.a??1);c.drawImage(e,0,0)}c.restore()}
