const SET={};
function gothic(c,x,y,w,h){c.beginPath();c.moveTo(x-w/2,y);c.lineTo(x-w/2,y-h+w*.8);c.quadraticCurveTo(x-w/2,y-h+w*.25,x,y-h);c.quadraticCurveTo(x+w/2,y-h+w*.25,x+w/2,y-h+w*.8);c.lineTo(x+w/2,y);c.closePath()}
function stonify(k,w,h,seed,rim,rim2,a=.5,br=[46,20]){ // texture + bricks + rim on existing alpha
 const src=mk(w,h);src.drawImage(k.canvas,0,0);k.save();k.setTransform(1,0,0,1,0,0);k.globalCompositeOperation='source-atop';k.globalAlpha=a;k.globalCompositeOperation='source-atop';for(let y=0;y<h;y+=512)for(let x=0;x<w;x+=512){k.globalAlpha=.16;k.drawImage(TX.stone,x,y)}
 for(let r=0,y=0;y<h;y+=br[1],r++)for(let x=(r%2)*br[0]/2-br[0];x<w;x+=br[0]){const q=R(r*311+((x/br[0])|0),seed);k.globalAlpha=(.03+.13*q)*.55;k.fillStyle=q>.5?'#8fa0d8':'#000';k.fillRect(x+1,y+1,br[0]-2,br[1]-2);k.globalAlpha=.13;k.fillStyle='#02030a';k.fillRect(x,y,br[0],1.6);k.fillRect(x,y,1.6,br[1])}
 for(let i=0;i<(w*h)/26000;i++){k.globalAlpha=.10+.12*R(i,seed+2);const q=R(i,seed+3);k.save();k.translate(R(i,seed+4)*w,R(i,seed+5)*h);k.rotate(-.5+RS(i,seed+6)*.3);k.fillStyle=q>.6?'#8fb4ff':q>.35?'#6a4aa0':'#0a0a2c';k.beginPath();k.ellipse(0,0,50+90*R(i,seed+7),9+20*R(i,seed+8),0,0,TAU);k.fill();k.restore()}
 const e=(dx,dy,col,al)=>{const b=mk(w,h);b.drawImage(src.canvas,0,0);b.globalCompositeOperation='destination-out';b.drawImage(src.canvas,dx,dy);b.globalCompositeOperation='source-in';b.fillStyle=col;b.fillRect(0,0,w,h);k.globalAlpha=al;k.drawImage(b.canvas,0,0)};
 e(9,8,rim,.18);e(3.5,3,rim,.75);e(-3,2,rim2,.45);k.restore()}
function jag(k,x0,y0,x1,y1,seed,amp){const n=Math.ceil(abs(x1-x0)/16);for(let i=0;i<=n;i++){const u=i/n;k.lineTo(lerp(x0,x1,u)+RS(i,seed)*6,lerp(y0,y1,u)+RS(i,seed+1)*amp)}}
function initSets(){
 // cathedral facade
 {const w=2800,h=1300,k=mk(w,h),B=h-60,cx=w/2;const g=lg(k,0,0,0,h,'#39406a','#272c50','#141730');k.fillStyle=g;
  const tower=(x,tw,th,seed,spire)=>{k.beginPath();k.moveTo(x-tw/2,B);k.lineTo(x-tw/2,B-th);if(spire){k.lineTo(x-tw/2-14,B-th);k.lineTo(x-tw*.3,B-th-70);k.lineTo(x,B-th-330);k.lineTo(x+tw*.3,B-th-70);k.lineTo(x+tw/2+14,B-th)}else jag(k,x-tw/2,B-th-60,x+tw/2,B-th+130,seed,34);k.lineTo(x+tw/2,B);k.closePath();k.fill();for(const q of[-1,1]){k.beginPath();k.moveTo(x+q*tw/2,B);k.lineTo(x+q*(tw/2+42),B);k.lineTo(x+q*(tw/2+34),B-th*.5);k.lineTo(x+q*tw/2,B-th*.72);k.fill();if(spire){PL(k,[[x+q*tw*.42-16,B-th],[x+q*tw*.42,B-th-150],[x+q*tw*.42+16,B-th]],g)}}};
  tower(cx-330,230,820,3,true);tower(cx+340,240,640,5,false);
  k.beginPath();k.moveTo(cx-230,B);k.lineTo(cx-230,B-590);k.lineTo(cx-60,B-790);jag(k,cx-50,B-800,cx+30,B-700,9,26);k.lineTo(cx+230,B-560);k.lineTo(cx+230,B);k.fill();
  const wall=(x0,x1,h0,h1,s)=>{k.beginPath();k.moveTo(x0,B);jag(k,x0,B-h0,x1,B-h1,s,40);k.lineTo(x1,B);k.fill()};wall(cx+480,cx+900,430,250,11);wall(cx-1080,cx-470,210,460,12);wall(cx+900,cx+1330,240,90,13);wall(cx-1380,cx-1080,60,200,14);
  for(const x of[cx-980,cx-760,cx+600,cx+820]){k.beginPath();k.moveTo(x-20,B);k.lineTo(x-14,B-520*R(x,1)-160);k.lineTo(x,B-560*R(x,1)-230);k.lineTo(x+14,B-520*R(x,1)-160);k.lineTo(x+20,B);k.fill()}
  k.globalCompositeOperation='destination-out';const holes=[];const win=(x,y,w,h,g)=>{gothic(k,x,y,w,h);k.fill();holes.push([x,y,w,h,g])};
  win(cx-330,B-430,74,290,1);win(cx-330,B-130,64,200,1);win(cx+340,B-300,80,270,1);win(cx+340,B-70,64,170,1);win(cx-370,B-690,36,110);win(cx-290,B-690,36,110);
  for(const x of[-870,-670,-550])win(cx+x,B-60,78,220,x>-700?1:0);for(const x of[540,690,860])win(cx+x,B-50,74,x<600?230:150,x<600?1:0);
  k.beginPath();k.arc(cx,B-460,104,0,TAU);k.fill();gothic(k,cx,B+10,170,270);k.fill();k.globalCompositeOperation='source-over';
  k.strokeStyle='#2a3056';for(const[x,y,ww,hh]of holes){k.lineWidth=7;k.beginPath();k.moveTo(x,y);k.lineTo(x,y-hh+8);k.moveTo(x-ww/2,y-hh*.45);k.lineTo(x+ww/2,y-hh*.45);k.stroke()}
  k.lineWidth=9;for(let i=0;i<12;i++){if(i==3||i==4)continue;const a=i/12*TAU;k.beginPath();k.moveTo(cx+cos(a)*26,B-460+sin(a)*26);k.lineTo(cx+cos(a)*106,B-460+sin(a)*106);k.stroke()}k.beginPath();k.arc(cx,B-460,28,0,TAU);k.stroke();k.beginPath();k.arc(cx,B-460,68,-.4,4.4);k.stroke();
  for(const q of[14,30,48]){k.lineWidth=6;gothic(k,cx,B+10,170+q,270+q*.8);k.strokeStyle=q==30?'#1a1e3c':'#4a5288';k.stroke()}
  stonify(k,w,h,4,'#c4dcff','#ff9a70');k.save();k.globalCompositeOperation='source-atop';k.fillStyle='rgba(8,6,48,.42)';for(const[x,tw]of[[cx-330,230],[cx+340,240]])k.fillRect(x-tw/2-60,0,tw*.42+60,h);k.beginPath();k.moveTo(cx-230,B);k.lineTo(cx-230,B-590);k.lineTo(cx-60,B-790);k.lineTo(cx-130,B);k.fill();k.fillStyle=lg(k,cx-300,0,cx+500,900,'rgba(120,170,255,0)','rgba(140,190,255,.30)','rgba(120,170,255,0)');k.fillRect(0,0,w,h);k.restore();k.globalCompositeOperation='source-atop';k.fillStyle=lg(k,0,B-420,0,B+40,'rgba(70,60,120,0)','rgba(90,64,120,.75)');k.fillRect(0,0,w,h);
  SET.cath=k.canvas;
  const q=mk(w,h);const cols=['#3f78ff','#d0406a','#ffb040','#6a48e0','#2fa0d0'];holes.forEach((o,j)=>{if(!o[4])return;const[x,y,ww,hh]=o;q.save();gothic(q,x,y,ww,hh);q.clip();for(let a=0;a<hh/16;a++)for(let b=0;b<ww/16;b++){if(R(a*31+b,j)<.2)continue;q.globalAlpha=.2+.4*R(a*31+b,j+9);q.fillStyle=cols[(R(a*7+b,j+4)*5)|0];q.fillRect(x-ww/2+b*16+1,y-hh+a*16+1,14,14)}q.restore()});for(let i=0;i<12;i++)for(let r=0;r<2;r++){if(R(i,r+77)<.25)continue;const a=i/12*TAU;q.globalAlpha=.75;q.fillStyle=cols[(i+r)%5];q.beginPath();q.arc(cx,B-460,r?100:64,a+.05,a+TAU/12-.05);q.arc(cx,B-460,r?72:32,a+TAU/12-.05,a+.05,true);q.fill()}SET.glass=q.canvas;SET.holes=holes.map(o=>[o[0]-cx,o[1]-B-o[3]/2,o[4]]).concat([[0,-460,1]])}
 // mid ruins: free arches + columns
 {const w=3600,h=900,k=mk(w,h),B=h-30;k.fillStyle=lg(k,0,0,0,h,'#2c3158','#14172e');const col=(x,ch,cw,s)=>{k.beginPath();k.moveTo(x-cw/2,B);k.lineTo(x-cw/2,B-ch);jag(k,x-cw/2,B-ch,x+cw/2,B-ch+30*RS(s,1),s,16);k.lineTo(x+cw/2,B);k.fill();k.fillRect(x-cw*.72,B-34,cw*1.44,34);k.fillRect(x-cw*.62,B-52,cw*1.24,20)};
  const arch=(x,aw,ah,brk)=>{k.save();k.beginPath();k.rect(x-aw/2-50,B-ah-130,aw+100,ah+130);k.clip();k.beginPath();k.moveTo(x-aw/2-46,B);k.lineTo(x-aw/2-46,B-ah-20);if(brk)jag(k,x-aw/2-46,B-ah-40,x+aw/2+46,B-ah*.72,x,34);else{k.lineTo(x,B-ah-118);k.lineTo(x+aw/2+46,B-ah-20)}k.lineTo(x+aw/2+46,B);k.closePath();k.fill();k.globalCompositeOperation='destination-out';gothic(k,x,B+2,aw,ah);k.fill();k.restore()};
  arch(270,240,520,0);arch(640,230,450,1);col(900,330,58,1);col(1120,150,58,2);arch(2790,250,470,1);arch(3230,240,560,0);col(2520,250,60,4);col(3480,420,64,5);
  for(let i=0;i<150;i++){const x=R(i,60)*w;if(abs(x-w/2)<560)continue;rock(k,x,B-6-R(i,61)*26,12+R(i,62)*34,i,i,'#232850')}
  stonify(k,w,h,9,'#9fb8ff','#ff8a60',.5,[54,26]);SET.mid=k.canvas}
 // ground
 {const w=4400,h=620,k=mk(w,h);k.fillStyle=lg(k,0,0,0,h,'#4b4a7c','#2f3058','#191a36','#0c0c1e');k.fillRect(0,0,w,h);const vx=w/2;let y=0,r=0;const rows=[];for(let d=0;d<18;d++){const y0=h*Math.pow(d/18,1.9),y1=h*Math.pow((d+1)/18,1.9);rows.push([y0,y1]);const sp=(y)=>90+y*.62;const o=(d%2)*.5;for(let i=-34;i<34;i++){const a=vx+(i+o)*sp(y0),b=vx+(i+1+o)*sp(y0),e=vx+(i+1+o)*sp(y1),f=vx+(i+o)*sp(y1);if(e<0||f>w)continue;const q=R(i+50,d);k.globalAlpha=.05+.16*q;PL(k,[[a,y0],[b,y0],[e,y1],[f,y1]],q>.5?'#a8b0ea':'#000');k.globalAlpha=.5;k.strokeStyle='#070816';k.lineWidth=1+y0/170;poly(k,[[b,y0],[e,y1],[f,y1]]);k.stroke();k.globalAlpha=.16;k.strokeStyle='#cfd8ff';k.lineWidth=1;poly(k,[[a,y0+2],[b-3,y0+2]]);k.stroke();if(q>.86){k.globalAlpha=.7;k.strokeStyle='#05050f';k.lineWidth=2;poly(k,boltPts(a,y0,e,y1,i+d*9,.2));k.stroke()}}}
  k.globalAlpha=.2;k.globalCompositeOperation='overlay';for(let x=0;x<w;x+=1024)k.drawImage(TX.stone,x,0,1024,h);k.globalCompositeOperation='source-over';k.globalAlpha=1;
  for(let i=0;i<240;i++){const yy=h*Math.pow(R(i,70),1.6)*.9,x=R(i,71)*w;if(yy>60&&yy<330&&abs(x-vx)<900&&i%4)continue;const s=(3+R(i,72)*9)*(1+yy/110);k.fillStyle='rgba(0,0,8,.4)';k.beginPath();k.ellipse(x+s*.3,yy+s*.5,s*1.3,s*.35,0,0,TAU);k.fill();rock(k,x,yy,s,i,i,'#33365f')}
  SET.ground=k.canvas}
 // tower top
 {const w=2200,h=1100,k=mk(w,h);k.fillStyle=lg(k,0,0,0,h,'#454b7c','#1f2344','#0c0e20');k.beginPath();k.moveTo(300,h);k.lineTo(300,560);k.lineTo(250,540);k.lineTo(250,500);k.lineTo(1900,500);k.lineTo(1900,540);k.lineTo(1840,560);k.lineTo(1840,h);k.fill();
  for(let i=0;i<9;i++)if(i!=3&&i!=6)k.fillRect(262+i*188,i%2?430:440,96,74);
  // belfry back arch
  k.beginPath();k.moveTo(380,500);k.lineTo(380,60);jag(k,380,60,860,190,31,40);k.lineTo(860,500);k.fill();k.globalCompositeOperation='destination-out';gothic(k,620,502,300,390);k.fill();for(let i=0;i<7;i++){gothic(k,430+i*210,900,90,240);k.fill()}k.globalCompositeOperation='source-over';stonify(k,w,h,15,'#b9ccff','#ff9a70',.5,[60,28]);
  // bell
  k.save();k.translate(620,150);k.rotate(.06);k.fillStyle='#2a2036';k.fillRect(-150,-10,300,16);S(k,[[-24,8],[24,8],[44,40],[56,110],[86,150],[-86,150],[-56,110],[-44,40]],lg(k,-80,0,80,0,'#3a2c30','#8a6a3c','#3e2c22'),.1);k.restore();SET.tower=k.canvas}
 // far mountains
 {const w=2600,h=500,k=mk(w,h);for(let l=0;l<3;l++){k.fillStyle=['#3a4690','#2a3270','#1c2252'][l];k.beginPath();k.moveTo(0,h);for(let x=0;x<=w;x+=10){k.lineTo(x,h-250+l*70-110*n1(x/260+l*9,l)-40*n1(x/70,l+5)-14*n1(x/22,l+8))}k.lineTo(w,h);k.fill()}k.globalCompositeOperation='source-atop';k.fillStyle=lg(k,0,150,0,h,'rgba(120,70,110,0)','rgba(150,80,110,.55)');k.fillRect(0,0,w,h);SET.mount=k.canvas}
 // sky crack network
 {const cx=960,cy=330,NR=17,rr=[0,90,210,370,580,860,1300];const P=[];for(let a=0;a<NR;a++){P.push(rr.map((q,j)=>{const an=(a+RS(a,80)*.75+RS(a*9+j,81)*.13)/NR*TAU,d=q*(1+RS(a*9+j,82)*.34);return[cx+cos(an)*d,cy+sin(an)*d*.86]}))}SET.cr={cx,cy,P,NR,n:rr.length}}
}
let SK;
function skyRaw(k,t,o){const m=o.m||0;k.setTransform(1,0,0,1,0,0);k.fillStyle=lg(k,0,0,0,H,...(o.cols||['#070b30','#152a78','#4a3ca0','#c0508c','#ff9a68']));k.fillRect(0,0,W,H);
 for(let i=0;i<90;i++){k.globalAlpha=(.3+.7*R(i,90))*(.6+.4*sin(t*2+i));k.fillStyle='#dfe6ff';const s=1+2*R(i,91);k.fillRect(R(i,92)*W,R(i,93)*560,s,s)}k.globalAlpha=1;
 const mx=o.mx??1390,my=o.my??270;glow(k,mx,my,430,C.sil,.6);k.fillStyle=rg(k,mx-20,my-20,110,'#fdfaf0','#dfe2f0','#a9b2d4');k.beginPath();k.arc(mx,my,82,0,TAU);k.fill();k.globalAlpha=.25;k.fillStyle='#7f88b0';for(const q of[[-24,-14,20],[20,22,26],[30,-30,12],[-30,34,11]]){k.beginPath();k.arc(mx+q[0],my+q[1],q[2],0,TAU);k.fill()}k.globalAlpha=1;
 const L=(im,sx,sy,sp,a,y0,h)=>{const w=512*sx,hh=512*sy;const x=-((t*sp)%w+w)%w;k.globalAlpha=a;for(let i=x;i<W;i+=w)for(let j=y0;j<y0+h;j+=hh)k.drawImage(im,i,j,w+1,hh+1)};
 L(tint(TX.cloud,'cA',o.c1||'#2c3a8c'),3.2,1.5,14,.85,-160,900);L(tint(TX.cloud2,'cB',o.c2||'#e07a9c'),2.4,1.0,26,.6,140,800);L(tint(TX.cloud,'cC',o.c3||'#141a4c'),2.8,.9,44,.75,-240,400);k.globalAlpha=1;
 k.fillStyle=lg(k,0,480,0,H,'rgba(255,140,90,0)','rgba(255,130,90,.30)');k.fillRect(0,480,W,H-480)}
function crackLines(c,pr,a,t){const{cx,cy,P,NR,n}=SET.cr;c.save();c.globalCompositeOperation='lighter';c.lineCap='round';for(let a_=0;a_<NR;a_++){for(let j=0;j<n-1;j++){const s=(j+R(a_,j+99)*.5)/n;const v=inv(s,s+.2,pr);if(v<=0)continue;const A=P[a_][j],B=P[a_][j+1],D=P[(a_+1)%NR][j+1];const pl=(A,B,w)=>{c.globalAlpha=a*.35;c.strokeStyle='#9fc4ff';c.lineWidth=w*4;c.beginPath();c.moveTo(...A);c.lineTo(lerp(A[0],B[0],v),lerp(A[1],B[1],v));c.stroke();c.globalAlpha=a*(.8+.2*sin(t*5+a_));c.strokeStyle='#fff';c.lineWidth=w;c.stroke()};pl(A,B,3.4-j*.35);if(j<n-2&&R(a_,j+44)>(a>.55?.3:.82))pl(B,D,2-j*.15)}}c.restore()}
function sky(c,t,o={}){SK=SK||mk(W,H);skyRaw(SK,t,o);if(o.spiral){SK.save();SK.setTransform(1,0,0,1,0,0);const q=o.spiral;for(let i=0;i<70;i++){const u=((i/70)+t*.05*(1+q))%1,r=950*(1-u)*(1-u)+30,a=i*2.4+t*(.5+q*1.2)+u*7*q;puff(SK,o.sx+cos(a)*r,o.sy+sin(a)*r*.34,170*(1-u*.65),a,i%3?'#23264e':i%2?'#5a4a86':'#0d1028',.75*q,i)}glow(SK,o.sx,o.sy,300,C.ice,.7*q,.5);SK.restore()}
 const pr=o.crack??1;const{cx,cy,P,NR,n}=SET.cr;
 if(o.shift){c.drawImage(SK.canvas,0,0);for(let a=0;a<NR;a++)for(let j=0;j<n-1;j++){const s=o.shift*(.5+R(a*7+j,120));const p=[P[a][j],P[a][j+1],P[(a+1)%NR][j+1],P[(a+1)%NR][j]];if(inv(j/n,j/n+.2,pr)<=0)continue;c.save();c.beginPath();p.forEach((q,i)=>i?c.lineTo(...q):c.moveTo(...q));c.closePath();c.clip();const mx=(p[0][0]+p[2][0])/2,my=(p[0][1]+p[2][1])/2;c.translate(mx,my);c.rotate(RS(a*7+j,121)*.12*s);c.scale(1+.12*s,1+.12*s);c.translate(-mx+RS(a*7+j,122)*46*s,-my+RS(a*7+j,123)*46*s);c.drawImage(SK.canvas,0,0);c.setTransform(1,0,0,1,0,0);const b=RS(a*7+j,124);c.globalAlpha=abs(b)*.3*min(1,s);c.fillStyle=b>0?'#cfe0ff':'#04061a';c.fill();c.restore()}}
 else c.drawImage(SK.canvas,0,0);
 if(pr>0)crackLines(c,pr,o.ca??.3,t)}
// camera
const cam={x:0,y:-260,z:1,r:0,sx:0,sy:0};
function layer(c,d,fn){c.save();c.setTransform(1,0,0,1,0,0);c.translate(W/2+cam.sx*(.3+d*.7),H/2+cam.sy*(.3+d*.7));c.rotate(cam.r);const z=lerp(1,cam.z,d<1?d*.85+.15:d);c.scale(z,z);c.translate(-cam.x*d,260-(cam.y+260)*d);fn(c);c.restore()}
function setCam(o,t){cam.x=o.x??0;cam.y=o.y??-260;cam.z=o.z??1;cam.r=o.r||0;const s=o.shake||0;cam.sx=s*n1(t*19,1)*30+4*n1(t*.8,3);cam.sy=s*n1(t*19,2)*30+3*n1(t*.7,4);cam.r+=s*n1(t*15,5)*.012}
function world(c,t,o={}){ // courtyard
 c.save();c.setTransform(1,0,0,1,0,0);const sy=(cam.y+260)*-.12;c.translate(-cam.x*.03+cam.sx*.3,sy+cam.sy*.3);c.scale(1.04,1.04);c.translate(-W*.02,-H*.02);sky(c,t,o.sky);c.restore();
 layer(c,.12,c=>c.drawImage(SET.mount,-1300,-520+20));
 fog(c,t,.16,-130,.5,'#9a5a80',1);
 layer(c,.42,c=>{c.save();if(o.lightw!==0){glow(c,0,-440,420,C.fire,.25)}if(o.glass!==0){c.globalAlpha=.9;c.drawImage(SET.glass,-1400,-1310);c.globalAlpha=1}c.drawImage(SET.cath,-1400,-1310);c.restore()});
 fog(c,t,.5,-120,.6,'#6a5490',2);
 layer(c,.75,c=>c.drawImage(SET.mid,-1800,-930));
 fog(c,t,.8,-70,.4,'#5c5090',3);
 layer(c,1,c=>{c.drawImage(SET.ground,-2200,-82)});
 if(o.wash){c.fillStyle=o.wash;c.fillRect(0,0,W,H)}}
function fog(c,t,d,y,a,col,seed){layer(c,d,c=>{for(let i=0;i<12;i++){const x=((R(i,seed+130)*3600+t*24*(.5+R(i,seed)))%3600)-1800;puff(c,x,y+RS(i,seed+131)*50,230+140*R(i,seed+132),i,col,a*.42,i)}})}
function fore(c,t,o={}){layer(c,1.45,c=>{c.save();for(let i=0;i<22;i++){const x=RS(i,140)*2300;if(abs(x)<420&&i%2)continue;rock(c,x,236+R(i,141)*70,40+80*R(i,142),i,i,'#0b0c1c')}c.restore()});fog(c,t,1.3,190,.3,'#3a3568',8);ash(c,t,46,150,.7);if(o.emb!==0)embers(c,t,26,160,C.fire,0,100,W,880,50,-50,2.6,.8)}
function lilShadow(c,x,t,s=1,a=1){c.save();c.translate(x,18);c.scale(1,.23);for(let i=0;i<13;i++){const an=PI+(i-6)*.24+sin(t*.8+i)*.12;const q=spts(0,0,(300+R(i,9)*330+60*sin(t*1.7+i*2))*s,an,sin(t*1.3+i)*.8,t*1.4,.7,i,10);ribbon(c,q,u=>46*(1-u)*(1+.3*sin(u*9-t*5+i))+2,`rgba(3,0,10,${.55*a})`)}c.fillStyle=rg(c,0,0,250,`rgba(2,0,8,${.95*a})`,`rgba(2,0,8,${.75*a})`,'rgba(2,0,8,0)');c.beginPath();c.arc(0,0,250,0,TAU);c.fill();c.restore()}
function footShadow(c,x,a=.55,w=130){c.save();c.translate(x-20,4);c.scale(1,.16);c.fillStyle=rg(c,0,0,w,`rgba(0,0,12,${a})`,`rgba(0,0,12,${a*.7})`,'rgba(0,0,12,0)');c.beginPath();c.arc(0,0,w,0,TAU);c.fill();c.restore()}
