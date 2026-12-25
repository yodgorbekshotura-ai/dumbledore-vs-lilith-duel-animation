function ik(sx,sy,hx,hy,l1,l2,bend){let dx=hx-sx,dy=hy-sy,d=hyp(dx,dy);const m=l1+l2-1;if(d>m){dx*=m/d;dy*=m/d;d=m}d=max(d,abs(l1-l2)+1);const a=Math.atan2(dy,dx),b=Math.acos(cl((l1*l1+d*d-l2*l2)/(2*l1*d),-1,1))*bend;return[[sx+cos(a+b)*l1,sy+sin(a+b)*l1],[sx+dx,sy+dy]]}
function hand(c,x,y,a,s,skin,claw,curl=.4){c.save();c.translate(x,y);c.rotate(a);c.scale(s,s);S(c,[[-4,-7],[6,-9],[15,-7],[16,4],[8,9],[-3,7]],skin);for(let i=0;i<4;i++){const p=[[12,-7+i*4.2],[21+(i==1||i==2?3:0),-8+i*4.8+curl*4],[27+(i==1||i==2?4:0)+(claw?7:0),-6+i*5+curl*13]];ribbon(c,p,u=>claw?2.6*(1-u)+.2:2.5-.6*u,skin);if(claw)ribbon(c,[p[1],p[2]],u=>2.1*(1-u)+.1,'#120810')}ribbon(c,[[2,-7],[10,-14],[17,-15]],u=>2.9-u,skin);c.restore()}
// ---------- Dumbledore, faces right, feet at 0,0
function dumb(c,t,p={}){const wd=p.wind??.35,air=p.air||0,L=p.lean||0;c.save();c.rotate(L);
 const sw=(i,k=1)=>sin(t*2.6+i*1.1)*k;const hd=p.hand||[62,40],h2=p.hand2||[-22,74];
 const hx=[];for(let i=0;i<=8;i++){const u=i/8;hx.push([lerp(-88,74,u)*(1-air*.35)-wd*70*(1-u*.65)-air*50+sw(i,7),-4+sw(i*1.7,5)*(wd+.2)-air*(20+R(i,3)*40)-(1-u)*wd*18+(i%2?6:-4)])}
 // cloak back
 S(c,[[-22,-318],[-40,-250],[-62-wd*30,-150],[hx[0][0]-40-wd*70+sw(3,12),-28-wd*36+sw(1,8)],[hx[0][0]-4,6],[10,-10],[20,-200],[20,-318]],lg(c,-120,-300,20,0,'#2c2058','#140e30'));
 // back hair
 for(let i=0;i<11;i++)strand(c,-12+i*1.3,-388+i*3,118+R(i,1)*42,PI*.56+wd*.5+i*.03,wd*.55,t,.22,i,8,i%3?'#8f95ad':'#666c88');
 // back arm
 {const s=[20,-300],[e,h]=ik(s[0],s[1],s[0]+h2[0],s[1]+h2[1],52,50,1);S(c,[[s[0]-14,s[1]-4],[s[0]+12,s[1]-6],[e[0]+15,e[1]],[h[0]+13,h[1]-2],[h[0]-4-wd*18,h[1]+34+sw(4,4)],[e[0]-20-wd*10,e[1]+20]],'#231a48');const a2=Math.atan2(h[1]-e[1],h[0]-e[0]);hand(c,h[0],h[1],a2,.62,'#a98a7c',0,.9);if(p.wand2){const w=-.9,x=h[0]+cos(a2)*11,y=h[1]+sin(a2)*11;ribbon(c,[[x-9,y+11],[x+cos(w)*33,y+sin(w)*33],[x+cos(w)*66,y+sin(w)*66]],u=>3-1.8*u,'#cdb48a');const T=c.getTransform(),X=x+cos(w)*66,Y=y+sin(w)*66;p.tipS=[T.a*X+T.c*Y+T.e,T.b*X+T.d*Y+T.f]}}
 // robe
 if(p.sit){S(c,[[-44,-210],[10,-232],[96,-214],[134,-186],[128,-70],[138,-6],[60,-2],[64,-120],[-20,-112],[-52,-150]],lg(c,-40,-200,130,-20,'#2a2060','#4a3a90','#2c2264'),.12);LN(c,[[70,-190],[100,-120],[104,-10]],'rgba(8,4,30,.4)',6);LN(c,[[60,-8],[138,-12]],'#c9a24c',5);c.beginPath();c.rect(-200,-600,400,398);c.clip()}
 const body=[[-31,-316],[-37,-262],[-31,-214],[-46,-120],...hx,[50,-110],[31,-212],[37,-262],[30,-316],[0,-326]];
 S(c,body,lg(c,-80,-200,80,-180,'#251c50','#4a3a90','#3a2c78'),.13);
 c.save();c.beginPath();sm(c,body,true,.13);c.clip();
 // inner panel
 const f0=hx[4],f1=hx[6];S(c,[[2,-318],[20,-318],[22,-212],[f1[0]+4,8],[f0[0],10],[4,-212]],lg(c,0,-300,30,0,'#8f9ccf','#46508c'),.1);
 LN(c,[[2,-318],[4,-212],[f0[0],10]],'#d8b25a',4,.1);LN(c,[[20,-318],[22,-212],[f1[0]+4,8]],'#d8b25a',3,.1);
 for(let i=0;i<9;i++){const u=i/8,x0=lerp(-30,30,u),b=hx[i];LN(c,[[x0,-208],[lerp(x0,b[0],.45)+sw(i,2),-120],[b[0]+3,8]],i%2?'rgba(8,4,30,.42)':'rgba(140,125,220,.2)',i%2?8:5)}
 for(let i=0;i<20;i++){const u=R(i,21)*8|0,v=R(i,22),b=hx[u];if(u==4||u==5)continue;star(c,lerp(lerp(-30,30,u/8),b[0],v),lerp(-200,-14,v),4.5+4*R(i,23),'#d7def8',.55+.3*sin(t*3+i),i)}
 LN(c,hx.map(q=>[q[0],q[1]-9]),'#c9a24c',4);c.restore();
 // belt
 S(c,[[-33,-218],[0,-211],[33,-218],[33,-204],[0,-197],[-33,-204]],'#b58a3c');S(c,[[8,-216],[19,-216],[19,-199],[8,-199]],'#f0d488');
 // head
 c.save();c.translate(5,-366);c.rotate((p.head||0)-L*.6);
 S(c,[[-10,20],[14,20],[14,44],[-12,44]],'#8d7068');
 S(c,[[-22,-28],[0,-38],[19,-28],[24,-10],[23,12],[14,30],[-8,28],[-22,8]],lg(c,-20,0,26,0,'#8a6c68','#d4ae98'));
 S(c,[[20,-10],[30,3],[35,9],[28,13],[21,10]],'#dcb7a0');
 S(c,[[-27,14],[-29,-14],[-20,-34],[2,-44],[20,-33],[21,-25],[4,-29],[-6,-14],[-12,12]],'#c9cfe0');
 for(let i=0;i<10;i++)strand(c,-4-i*1.6+(i<3?8:0),-35+i*2.8,74+R(i,4)*42,PI*.72+wd*.35-i*.02,-.5+wd*.7,t,.2,i+9,6,i%3?'#c9cfe0':'#e8ecf6');
 LN(c,[[10,-14],[17,-17],[25,-12]],'#eef1fa',4);
 c.fillStyle='#fff';c.beginPath();c.ellipse(18,-5,4,2.6,0,0,TAU);c.fill();c.fillStyle='#3d7fd0';c.beginPath();c.arc(19.6,-5,2,0,TAU);c.fill();
 c.fillStyle='rgba(190,220,255,.35)';c.strokeStyle='#e8c566';c.lineWidth=1.5;c.beginPath();c.arc(19,-1,7,0,PI);c.closePath();c.fill();c.stroke();LN(c,[[12,-1],[-10,-4]],'#e8c566',1.3);
 // beard
 for(let i=0;i<15;i++){const u=i/14;strand(c,-9+u*31,14+sin(u*PI)*7,(100+48*sin(u*PI))*(p.beard||1),PI*.5+(.5-u)*.3+wd*.4,wd*.35,t,.15,i+30,7.5,i%3==0?'#aab1c8':i%3==1?'#d3d9e8':'#f1f4fb')}
 LN(c,[[24,14],[16,17],[4,26]],'#f4f6fc',6);if(p.mouth)S(c,[[15,20],[23,19],[21,20+7*p.mouth]],'#3a1a20');
 if(p.cut){LN(c,[[4,2],[12,7]],'#c01822',2)}
 c.restore();
 // front arm + wand
 {const s=[-8,-298],[e,h]=ik(s[0],s[1],s[0]+hd[0],s[1]+hd[1],58,56,(hd[1]<-20&&p.wand!==0)?-1:1);const a=Math.atan2(h[1]-e[1],h[0]-e[0]);const nx=-sin(a),ny=cos(a);
 S(c,[[s[0]-15,s[1]-4],[s[0]+2,s[1]-14],[s[0]+15,s[1]-4],[e[0]+nx*-12,e[1]+ny*-12],[h[0]-nx*9,h[1]-ny*9],[h[0]+nx*10-wd*6,h[1]+ny*10+4],[h[0]-cos(a)*8-wd*26,h[1]+44+sw(2,5)],[e[0]-8-wd*10,e[1]+19+sw(5,3)],[s[0]-15,s[1]+20]],lg(c,s[0],s[1]-20,s[0],s[1]+80,'#5a48a8','#2a2060'));
 LN(c,[[h[0]-nx*9,h[1]-ny*9],[h[0]+nx*10,h[1]+ny*10+4],[h[0]-cos(a)*8-wd*26,h[1]+44+sw(2,5)]],'#d8b25a',4);LN(c,[[s[0],s[1]],[e[0]-3,e[1]+8],[h[0]-20,h[1]+18]],'rgba(8,4,30,.4)',5);
 hand(c,h[0],h[1],a,.72,'#d4ae98',0,1);if(p.hold){c.save();c.translate(h[0]+cos(a)*14,h[1]+sin(a)*14);p.hold(c);c.restore()}const wa=p.wa??a-.25;const wx=h[0]+cos(a)*13,wy=h[1]+sin(a)*13,L2=66;if(p.wand!==0){ribbon(c,[[wx-cos(wa)*14,wy-sin(wa)*14],[wx+cos(wa)*L2/2,wy+sin(wa)*L2/2],[wx+cos(wa)*L2,wy+sin(wa)*L2]],u=>3-1.8*u,'#cdb48a');for(const q of[.05,.3,.52]){c.fillStyle='#8a6a40';c.beginPath();c.arc(wx+cos(wa)*L2*q,wy+sin(wa)*L2*q,3.6-q*2,0,TAU);c.fill()}
 const g=p.glow??.5,gx=wx+cos(wa)*L2,gy=wy+sin(wa)*L2;p.tip=[gx,gy];const T=c.getTransform();p.tipS=[T.a*gx+T.c*gy+T.e,T.b*gx+T.d*gy+T.f]}
 }c.restore()}
function wandGlow(c,t,p,g=.6,col=C.wand){if(!p.tipS)return;c.save();c.setTransform(1,0,0,1,0,0);const[x,y]=p.tipS,f=.9+.1*sin(t*23);glow(c,x,y,190*g*f,col,.55);glow(c,x,y,60*g*f,C.wht,1);star(c,x,y,120*g*f,'#e8f0ff',.8*min(1,g),.2*sin(t));c.restore()}
// ---------- Lilith, faces left. centre body, hovering; y=0 is hem
function wing(c,s,t,dmg,fold=0){ // s spread 0..1 ; root 0,0 ; to +x
 const fl=sin(t*2.4)*.06;c.save();c.rotate(-.12-s*.15+fl);c.scale(.35+.65*s,1);
 const tip=[[330,-190],[385,-60],[345,70],[262,165],[150,205]];const el=[150,-165];
 c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(60,-120,el[0],el[1]);c.quadraticCurveTo(250,-215,tip[0][0],tip[0][1]);
 for(let i=1;i<5;i++){const a=tip[i-1],b=tip[i],mx=(a[0]+b[0])/2*.8+20,my=(a[1]+b[1])/2*.8-10;if(dmg){for(let k=1;k<6;k++){const u=k/6;c.lineTo(lerp(a[0],b[0],u)*(1-.2*sin(u*PI)-dmg*.16*R(i*9+k,3)),lerp(a[1],b[1],u)*(1-.1*sin(u*PI)-dmg*.12*R(i*9+k,4)))}c.lineTo(b[0],b[1])}else c.quadraticCurveTo(mx,my,b[0],b[1])}
 c.quadraticCurveTo(80,130,0,60);c.closePath();c.fillStyle=lg(c,0,-150,250,190,'#2c0c1e','#4a0f20','#160510');c.fill();
 c.save();c.clip();for(let i=0;i<9;i++)LN(c,[[el[0]*.9,el[1]*.8],[170+i*18,-40+i*8],[360-i*32,-90+i*36]],i%2?'rgba(255,80,40,.05)':'rgba(0,0,0,.18)',10);
 if(dmg)for(let i=0;i<14;i++){c.globalCompositeOperation='destination-out';c.beginPath();c.ellipse(120+R(i,31)*220,-110+R(i,32)*240,(5+16*R(i,33))*dmg,(3+7*R(i,34))*dmg,i,0,TAU);c.fill()}c.restore();
 for(let i=0;i<5;i++)ribbon(c,[el,[(el[0]+tip[i][0])/2+14,(el[1]+tip[i][1])/2-14],tip[i]],u=>6-5*u,'#12050d');ribbon(c,[[0,10],[60,-105],el,[250,-205],tip[0]],u=>12-8*u,'#1a0812');ribbon(c,[el,[142,-190],[150,-218]],u=>6*(1-u)+.3,'#c9b8a0');c.restore()}
function lil(c,t,p={}){const wg=p.wing||0,wr=p.wrap||0,dm=p.dmg||0,wd=p.wind??.4;c.save();c.rotate(p.lean||0);const sw=(i,k)=>sin(t*2.1+i*1.3)*k;
 if(p.smoke!==0)for(let i=0;i<9;i++)strand(c,-24+i*7,-90,150+R(i,3)*90,PI*.5+RS(i,5)*.5-wd*.2,RS(i,6)*.8,t,.5,i,17,i%2?'rgba(8,2,14,.85)':'rgba(48,8,26,.8)');
 if(wg>.02){for(const k of[1,-1]){c.save();c.translate(k*14,-292);c.scale(k,1);wing(c,wg,t+(k>0?0:.1),dm);c.restore()}}
 else{const n=9;for(let i=0;i<n;i++)strand(c,-26+i*7,-306,270+R(i,8)*70,PI*.5-.35-wd*.25+i*.03*1.5+(i>4?-.1:.3),-wd*.35+sw(i,.04),t,.24,i+3,30,i%2?'#1c0716':'#2c0b1e')}
 // back hair
 for(let i=0;i<20;i++)strand(c,-6+i*1.6,-392+i*1.6,170+R(i,11)*90,PI*.38-i*.055+(p.hairup||0)*-1.2,-.55-wd*.4,t,.38,i,11,i%4==0?'#4a1220':i%2?'#0c0610':'#1a0c1c');
 const hd=p.hand||[-66,34],h2=p.hand2||[62,40];
 const arm=(s,g,front)=>{const[e,h]=ik(s[0],s[1],s[0]+g[0],s[1]+g[1],56,58,g[0]<0?(g[1]<-10?1:-1):(g[1]<-10?-1:1));ribbon(c,[s,[(s[0]+e[0])/2,(s[1]+e[1])/2],e,[(e[0]+h[0])/2,(e[1]+h[1])/2],h],u=>12-6*u,front?'#2a1224':'#180a16');const a=Math.atan2(h[1]-e[1],h[0]-e[0]);ribbon(c,[e,[(e[0]+h[0])/2,(e[1]+h[1])/2],h],u=>11-3.5*u,front?'#4a1a2c':'#2a0f1e');for(let k=0;k<3;k++){const u=.15+k*.3,x=lerp(e[0],h[0],u),y=lerp(e[1],h[1],u);PL(c,[[x-cos(a)*8,y-sin(a)*8],[x+cos(a)*8,y+sin(a)*8],[x+sin(a)*17-cos(a)*8,y-cos(a)*17-sin(a)*8]],'#6a2434')}
  hand(c,h[0],h[1],a,.8,'#b7a3ae',1,p.curl??.5);const T=c.getTransform();return[T.a*h[0]+T.c*h[1]+T.e,T.b*h[0]+T.d*h[1]+T.f]};
 p.h2S=arm([28,-300],h2,0);
 // gown
 const hm=[];for(let i=0;i<=10;i++){const u=i/10;hm.push([lerp(-78,96,u)+wd*46+sw(i,9),(i%2?34:-24)+R(i,2)*30+sw(i*2,8)])}
 const g=[[-27,-316],[-33,-268],[-21,-214],[-34,-160],[-52,-80],...hm,[66,-80],[36,-160],[23,-214],[34,-268],[29,-316],[0,-326]];
 S(c,g,lg(c,0,-320,0,40,'#3c1428','#24091c','#12040f','rgba(8,2,12,.55)'),.13);c.save();c.beginPath();sm(c,g,true,.13);c.clip();
 for(let i=0;i<11;i++){const x=lerp(-22,24,i/10);LN(c,[[x,-205],[lerp(x,hm[i][0],.4),-110],hm[i]],i%2?'rgba(0,0,0,.45)':'rgba(190,50,70,.2)',i%2?9:5)}
 // breastplate
 S(c,[[-31,-312],[0,-300],[31,-312],[34,-262],[17,-222],[0,-206],[-17,-222],[-34,-262]],lg(c,-30,-300,30,-220,'#6d2a3e','#30101f'),.08);
 for(const k of[1,-1]){LN(c,[[0,-298],[k*15,-268],[k*7,-240],[0,-212]],'#b5803a',2.4);LN(c,[[k*30,-300],[k*20,-262],[k*24,-236]],'#8a5a2c',2)}
 c.restore();star(c,0,-276,17,'#ff5a30',.9);glow(c,0,-276,34,C.red,.6+.2*sin(t*4));
 if(dm){c.save();c.globalCompositeOperation='lighter';for(let i=0;i<7;i++){const x=RS(i,41)*24,y=-300+i*24;c.strokeStyle='#ffb347';c.lineWidth=1.8;c.globalAlpha=dm*(.7+.3*sin(t*6+i));poly(c,boltPts(x,y,x+RS(i,42)*34,y+30,i,.2));c.stroke();glow(c,x,y+10,20,C.gold,dm*.5)}c.restore()}
 // collar + pauldrons
 for(const k of[1,-1]){S(c,[[k*18,-326],[k*40,-332],[k*54,-306],[k*44,-288],[k*22,-300]],'#4c1a2c');PL(c,[[k*30,-326],[k*48,-326],[k*66,-362]],'#7a2c3c');PL(c,[[k*44,-318],[k*54,-306],[k*78,-330]],'#5c2030');PL(c,[[k*8,-318],[k*24,-322],[k*27,-364]],'#38101f')}
 // head
 c.save();c.translate(-3,-362);c.rotate(p.head||0);
 S(c,[[-8,14],[10,14],[11,42],[-9,42]],'#7d6b7c');
 S(c,[[-21,-22],[-3,-34],[17,-24],[21,-4],[15,14],[-2,29],[-12,27],[-22,8],[-24,-6]],lg(c,-24,0,22,0,'#d6c6d0','#83708a'));
 PL(c,[[-22,-5],[-28,6],[-20,9]],'#d6c6d0');
 S(c,[[-19,-9],[-9,-10],[-5,-5],[-12,-2],[-19,-3]],'#1a0812');c.fillStyle='#ffcf50';c.beginPath();c.ellipse(-13,-6,4.4,2.6,.1,0,TAU);c.fill();c.fillStyle='#100';c.beginPath();c.arc(-13.5,-6,1.3,0,TAU);c.fill();
 LN(c,[[-21,-14],[-12,-17],[-3,-10]],'#1a0a14',3);
 const m=p.mouth||0;S(c,[[-20,14],[-12,12],[-6,14],[-12,17+m*10]],'#7a1224');if(m>.2)PL(c,[[-17,14],[-9,14],[-11,16.5]],'#f4ead8');
 S(c,[[-19,-22],[-12,-36],[4,-42],[21,-32],[28,-6],[24,14],[12,-6],[4,-22],[-10,-25]],'#120812');
 for(let i=0;i<12;i++)strand(c,-12+i*2.4,-29+i*.9,58+R(i,13)*70,PI*.3-i*.05-(p.hairup||0)*.8,.25-wd*.8,t,.3,i+8,8,i%3?'#120812':'#2a1020');
 for(const k of[1,-1])ribbon(c,k>0?[[8,-28],[24,-48],[34,-74],[26,-104]]:[[-10,-30],[-22,-50],[-28,-74],[-20,-100]],u=>8*(1-u)+.4,k>0?'#3a2028':'#5c3a3c');
 c.restore();{const T=c.getTransform(),x=-15,y=-368;p.eyeS=[T.a*x+T.c*y+T.e,T.b*x+T.d*y+T.f];glow(c,x,y,26,C.gold,.9)}
 p.hS=arm([-26,-300],hd,1);
 if(wr>.02){ // cocoon wings in front
  c.globalAlpha=min(1,wr*1.6);for(const k of[-1,1]){const w=lerp(250,122,wr);const q=[[k*2,-405],[k*w*.7,-380],[k*w,-250],[k*w*.86,-90],[k*26,40],[-k*14,-60],[-k*18,-250]];S(c,q,lg(c,k*w,-300,0,-100,'#3c0f20','#1a0812','#2c0c1a'));for(let i=0;i<4;i++)ribbon(c,[[k*w*.7,-378],[k*(w*.75-i*18),-230],[k*(w*.7-i*24),-60+i*18]],u=>5-3.5*u,'#5c2030');PL(c,[[k*w*.62,-388],[k*w*.8,-372],[k*w*.86,-428]],'#c9b8a0')}c.globalAlpha=1}
 c.restore()}
// ---------- Gargoyle, faces right
function garg(c,t,p={}){const f=p.flap??sin(t*11),al=p.alive??1,st=(a,b)=>al>.5?b:a;const g1='#59607c',g2='#343a54',g3='#1e2238';
 const wg=(k,col)=>{c.save();c.translate(-12,-34);c.rotate((p.fold?-.9:-.5)-f*.5*(p.fold?0:1)+(k?.25:0));c.scale(p.fold?.62:1,1);c.beginPath();c.moveTo(0,0);c.lineTo(-30,-86);c.lineTo(-130,-150);c.quadraticCurveTo(-120,-100,-150,-70);c.quadraticCurveTo(-108,-60,-116,-20);c.quadraticCurveTo(-76,-30,-60,10);c.quadraticCurveTo(-34,-6,0,20);c.closePath();c.fillStyle=col;c.fill();for(const q of[[-130,-150],[-150,-70],[-116,-20],[-60,10]])LN(c,[[-30,-86],[(q[0]-30)/2-6,(q[1]-86)/2],q],g3,4);LN(c,[[0,0],[-30,-86],[-130,-150]],g1,8,.02);c.restore()};
 wg(1,g3);ribbon(c,spts(-52,4,120,PI*.92,.5,t,al?.6:0,1),u=>9*(1-u)+1.5,g2);PL(c,[[-160,30],[-176,14],[-150,10]],g1);
 S(c,[[-62,-10],[-30,-36],[20,-44],[46,-30],[44,2],[10,16],[-30,24],[-58,16]],lg(c,0,-44,0,24,g1,g2));
 for(const q of[[-44,8],[24,2]]){S(c,[[q[0]-12,q[1]-10],[q[0]+14,q[1]-6],[q[0]+(p.fold?12:26),q[1]+28],[q[0]+(p.fold?18:44),q[1]+42],[q[0]+8,q[1]+40]],g2);for(let i=0;i<3;i++)PL(c,[[q[0]+(p.fold?8:30)+i*5,q[1]+36],[q[0]+(p.fold?14:36)+i*5,q[1]+36],[q[0]+(p.fold?20:50)+i*7,q[1]+54]],'#a7aec6')}
 S(c,[[34,-48],[52,-66],[78,-62],[104,-44],[98,-34],[70,-28],[44,-22]],lg(c,40,-60,90,-20,g1,g2));const j=p.jaw??.7;S(c,[[56,-30],[80,-28],[98,-28+j*16],[86,-20+j*20],[60,-14]],g2);for(let i=0;i<4;i++){PL(c,[[76+i*6,-34],[81+i*6,-34],[79+i*6,-24]],'#cdd3e6');}
 PL(c,[[48,-60],[60,-62],[36,-98]],g1);PL(c,[[60,-62],[69,-60],[60,-92]],g2);PL(c,[[40,-50],[48,-42],[20,-56]],g2);
 for(let i=0;i<5;i++)PL(c,[[-40+i*16,-34-i*2],[-28+i*16,-36-i*2],[-42+i*16,-52-i*2]],g1);
 if(al>0){glow(c,74,-50,24*al,C.blue,1);c.fillStyle='#dff';c.beginPath();c.arc(74,-50,3,0,TAU);c.fill();c.save();c.globalCompositeOperation='lighter';c.globalAlpha=al*.8;c.strokeStyle='#8fc0ff';c.lineWidth=1.8;for(let i=0;i<5;i++){poly(c,boltPts(-50+i*20,-26,-40+i*22,12,i,.2));c.stroke()}c.restore()}}
// ---------- Phoenix, frontal wings spread, s = flap -1..1
function feather(c,x,y,a,l,w,g){c.save();c.translate(x,y);c.rotate(a);c.beginPath();c.moveTo(0,0);c.bezierCurveTo(l*.25,-w,l*.8,-w*.9,l,0);c.bezierCurveTo(l*.8,w*.55,l*.3,w*.7,0,0);c.fillStyle=g;c.fill();c.strokeStyle='rgba(255,255,240,.5)';c.lineWidth=1.4;c.beginPath();c.moveTo(0,0);c.lineTo(l*.93,0);c.stroke();c.restore()}
function phx(c,t,p={}){const f=p.flap??sin(t*3.2),a=p.a??1;c.save();c.globalAlpha*=a;glow(c,0,-20,620,C.gold,.34*a);glow(c,0,-20,240,C.gold,.3*a);
 const fg=(l)=>lg(c,0,0,l,0,'#fff8e0','#ffd878','#ff9a30');
 for(let i=0;i<9;i++){const u=i/8-.5;const q=spts(u*26,70,(330+90*cos(u*3))*(p.tail||1),PI*.5-u*.8,u*.5,t*1.4,.32,i);ribbon(c,q,v=>5+13*sin(v*PI)*(1-v*.3),`rgba(255,${190-i%2*50},${90-i%2*40},.85)`);const e=q[q.length-1];glow(c,e[0],e[1],52,C.gold,.8);c.fillStyle='#fff';c.beginPath();c.arc(e[0],e[1],5,0,TAU);c.fill()}
 for(const k of[-1,1]){c.save();c.scale(k,1);c.translate(26,-26);c.rotate(-.18-f*.36);
  const B=[[0,0],[110,-70],[250,-96],[390,-60-f*30]];const at=u=>{const i=min(2,(u*3)|0),v=u*3-i;return[lerp(B[i][0],B[i+1][0],v),lerp(B[i][1],B[i+1][1],v)]};
  for(let i=17;i>=0;i--){const u=i/17,q=at(u);feather(c,q[0],q[1],lerp(PI*.55,-.12,u*u*.7+u*.3)+sin(t*4+i*.5)*.035,lerp(170,350,Math.pow(u,1.2)),lerp(26,24,u),fg(300))}
  for(let i=15;i>=0;i--){const u=i/15,q=at(u*.96);feather(c,q[0],q[1],lerp(PI*.5,.05,u*u*.6+u*.4),lerp(95,170,u),20,lg(c,0,0,150,0,'#fffdf0','#ffe9a8','#ffc050'))}
  for(let i=13;i>=0;i--){const u=i/13,q=at(u*.92);feather(c,q[0],q[1]-4,lerp(PI*.45,.15,u),70,15,'#fffbe6')}
  ribbon(c,B.map(q=>[q[0],q[1]-4]),u=>16-11*u,'#fffef4');c.restore()}
 S(c,[[-34,-30],[-22,-86],[0,-104],[22,-86],[34,-30],[28,46],[0,96],[-28,46]],lg(c,0,-100,0,96,'#ffffff','#ffe9a0','#ffb545'));for(let r=0;r<6;r++)for(let i=0;i<5;i++)feather(c,-22+i*11,-40+r*20,PI/2,26,7,'rgba(255,250,220,.55)');
 // head
 c.save();c.translate(0,-112);c.rotate(p.head||0);for(let i=0;i<6;i++)strand(c,-4+i*2,-22,70+i*6,-PI*.5+(i-2.5)*.17,.3,t,.3,i,6,'#ffe9a0');S(c,[[-19,-4],[-13,-26],[4,-31],[20,-20],[22,2],[8,20],[-12,20]],'#fffdf0');const j=p.jaw||0;PL(c,[[18,-18],[52,-4-j*8],[20,0]],'#ffb030');PL(c,[[17,2],[42,4+j*18],[14,10]],'#e88a18');c.fillStyle='#c04a08';c.beginPath();c.arc(10,-12,4,0,TAU);c.fill();c.restore();
 for(const k of[-1,1])for(let i=0;i<4;i++)ribbon(c,[[k*14,80],[k*(20+i*4),112],[k*(8+i*9),138+(i%2)*8]],u=>6*(1-u)+.8,'#ffcf60');c.restore()}
