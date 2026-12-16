// Saigon Morning — four hand-drawn canvas scenes, dense edition.
// Each scene draws itself twice: variant 0 (left) and variant 1 (right).
// The variant flag flips exactly the elements listed in `diffs` (normalized coords),
// so every difference is hand-placed and guaranteed visible. Differences are
// deliberately subtle: a missing chopstick, a changed price, one bird gone.
// Each scene also hides Miu the cat (`cat` coords, same in both pictures):
// finding her is a +300 bonus, separate from the 12 differences.

export const PW = 560, PH = 420; // panel size in scene units

function rr(c,x,y,w,h,r){c.beginPath();c.roundRect(x,y,w,h,r);}
function circ(c,x,y,r){c.beginPath();c.arc(x,y,r,0,7);}
function line(c,x1,y1,x2,y2){c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke();}
function tri(c,x1,y1,x2,y2,x3,y3){c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.lineTo(x3,y3);c.closePath();}
function txt(c,s,x,y,size,color,align='center',weight='bold'){c.fillStyle=color;c.font=`${weight} ${size}px Georgia,serif`;c.textAlign=align;c.textBaseline='middle';c.fillText(s,x,y);}
function grad(c,x,y,w,h,stops){const g=c.createLinearGradient(x,y,x,y+h);for(const[o,col]of stops)g.addColorStop(o,col);c.fillStyle=g;c.fillRect(x,y,w,h);}
function rng(seed){let s=seed;return()=>{s=(s*16807)%2147483647;return s/2147483647;};}
function grain(c,seed,n,alpha){
  const rnd=rng(seed);
  c.fillStyle=`rgba(60,35,15,${alpha})`;
  for(let i=0;i<n;i++)c.fillRect(rnd()*PW,rnd()*PH,1.6,1.6);
  c.fillStyle=`rgba(255,246,220,${alpha*.8})`;
  for(let i=0;i<n/2;i++)c.fillRect(rnd()*PW,rnd()*PH,1.4,1.4);
}
function shadow(c,x,y,rx,ry=7,a=.22){c.fillStyle=`rgba(40,20,10,${a})`;c.beginPath();c.ellipse(x,y,rx,ry,0,0,7);c.fill();}
function bricks(c,x,y,w,h,col='rgba(150,95,55,.28)'){
  c.strokeStyle=col;c.lineWidth=1.2;
  for(let yy=y+14;yy<y+h;yy+=15)line(c,x,yy,x+w,yy);
  for(let row=0;row*15<h;row++)for(let xx=x+(row%2?22:6);xx<x+w;xx+=44)line(c,xx,y+row*15,xx,Math.min(y+h,y+row*15+15));
}
function planks(c,x,y,w,h,step=24,col='rgba(90,55,25,.3)'){
  c.strokeStyle=col;c.lineWidth=1.6;
  for(let xx=x+step;xx<x+w;xx+=step)line(c,xx,y,xx-8,y+h);
}
function person(c,x,y,scale,shirt,pants,hat,opts={}){
  shadow(c,x,y+46*scale,20*scale,5*scale,.25);
  c.save();c.translate(x,y);c.scale(scale,scale);
  // legs + shoes
  c.fillStyle=pants;c.fillRect(-8,16,7,28);c.fillRect(2,16,7,28);
  c.fillStyle=opts.shoes||'#3a2e26';
  c.beginPath();c.ellipse(-6,46,8,4,0,0,7);c.fill();c.beginPath();c.ellipse(7,46,8,4,0,0,7);c.fill();
  // torso with shading + collar
  c.fillStyle=shirt;rr(c,-12,-15,24,35,8);c.fill();
  c.fillStyle='rgba(0,0,0,.14)';rr(c,4,-15,8,35,6);c.fill();
  c.fillStyle='rgba(255,255,255,.35)';tri(c,-5,-15,5,-15,0,-6);c.fill();
  if(opts.apron){c.fillStyle=opts.apron;rr(c,-10,-4,20,26,4);c.fill();
    c.strokeStyle='rgba(0,0,0,.2)';c.lineWidth=1.4;c.strokeRect(-6,10,12,9);}
  if(opts.bag){c.strokeStyle='#5d3a1e';c.lineWidth=3;line(c,-10,-12,12,14);
    c.fillStyle=opts.bag;rr(c,8,10,17,20,4);c.fill();c.fillStyle='rgba(255,255,255,.3)';c.fillRect(11,14,11,4);}
  // arms with hands
  c.strokeStyle=shirt;c.lineWidth=7;c.lineCap='round';
  const aL=opts.armL||[-21,13],aR=opts.armR||[21,11];
  line(c,-10,-7,aL[0],aL[1]);line(c,10,-7,aR[0],aR[1]);
  c.fillStyle=opts.skin||'#e8b48c';circ(c,aL[0],aL[1]+2,4.4);c.fill();circ(c,aR[0],aR[1]+2,4.4);c.fill();
  // head, face, hair
  circ(c,0,-25,10);c.fill();
  c.fillStyle='rgba(0,0,0,.1)';c.beginPath();c.arc(3,-25,10,-1.1,1.1);c.fill();
  c.fillStyle='#2b2118';circ(c,-3.4,-26,1.25);c.fill();circ(c,3.4,-26,1.25);c.fill();
  c.strokeStyle='#9a5a3c';c.lineWidth=1.5;c.beginPath();c.arc(0,-21.5,3.6,.25,Math.PI-.25);c.stroke();
  c.fillStyle='rgba(232,120,90,.45)';circ(c,-6.4,-21,2.4);c.fill();circ(c,6.4,-21,2.4);c.fill();
  if(hat==='cap'){c.fillStyle=opts.hatCol||'#274b73';c.beginPath();c.arc(0,-28,11,Math.PI,0);c.fill();c.fillRect(2,-30,16,4.4);
    c.fillStyle='rgba(255,255,255,.35)';c.fillRect(-8,-36,16,3);}
  else if(hat==='conical'){c.fillStyle='#e3c878';tri(c,-21,-27,21,-27,0,-44);c.fill();
    c.strokeStyle='#b99b4e';c.lineWidth=1.4;line(c,-21,-27,21,-27);line(c,-13,-33,13,-33);line(c,0,-44,0,-27);}
  else if(hat==='bun'){c.fillStyle='#2b2118';circ(c,0,-36,6.4);c.fill();
    c.beginPath();c.arc(0,-27,10.6,Math.PI*1.02,Math.PI*1.98);c.fill();
    c.fillStyle='#c94f38';circ(c,5,-38,2.6);c.fill();}
  else if(hat==='hair'){c.fillStyle=opts.hair||'#2b2118';
    c.beginPath();c.arc(0,-28,10.6,Math.PI*.95,Math.PI*2.05);c.fill();c.fillRect(-10.6,-29,4,15);c.fillRect(6.6,-29,4,15);}
  else{c.fillStyle=opts.hair||'#2b2118';c.beginPath();c.arc(0,-28.5,10.4,Math.PI,0);c.fill();}
  c.restore();
}
// Miu, the hidden cat: sitting, tail curled, stripes. Same in both pictures.
function catSit(c,x,y,s,color='#e08a3c',stripe='#b45f22'){
  shadow(c,x,y+15*s,17*s,4*s,.25);
  c.save();c.translate(x,y);c.scale(s,s);
  c.strokeStyle=color;c.lineWidth=5;c.lineCap='round';
  c.beginPath();c.moveTo(12,12);c.quadraticCurveTo(26,10,24,-4);c.stroke();       // tail
  c.strokeStyle=stripe;c.lineWidth=2.4;
  c.beginPath();c.moveTo(23,2);c.quadraticCurveTo(26,-1,24,-4);c.stroke();
  c.fillStyle=color;c.beginPath();c.ellipse(0,2,14,15,0,0,7);c.fill();          // body
  c.fillStyle='rgba(255,244,220,.85)';c.beginPath();c.ellipse(0,7,7.5,9,0,0,7);c.fill(); // chest
  c.strokeStyle=stripe;c.lineWidth=2.2;
  for(const dy of[-6,0,6]){c.beginPath();c.arc(-9,dy,5,.6,2.4);c.stroke();c.beginPath();c.arc(9,dy,5,.7,2.5);c.stroke();}
  c.fillStyle=color;circ(c,0,-16,10);c.fill();                                   // head
  tri(c,-9,-22,-7,-33,-1,-25);c.fill();tri(c,9,-22,7,-33,1,-25);c.fill();        // ears
  c.fillStyle='#f2a7a0';tri(c,-7,-24,-6,-30,-3,-25);c.fill();tri(c,7,-24,6,-30,3,-25);c.fill();
  c.strokeStyle=stripe;c.lineWidth=2;
  line(c,-4,-25,-4,-21);line(c,0,-26,0,-22);line(c,4,-25,4,-21);                  // forehead stripes
  c.fillStyle='#24301e';circ(c,-3.8,-16,1.7);c.fill();circ(c,3.8,-16,1.7);c.fill();
  c.fillStyle='#fff';circ(c,-4.3,-16.6,.6);c.fill();circ(c,3.3,-16.6,.6);c.fill();
  c.fillStyle='#d96a6a';tri(c,-1.8,-12.4,1.8,-12.4,0,-10.4);c.fill();
  c.strokeStyle='rgba(60,40,30,.55)';c.lineWidth=1;
  for(const sgn of[-1,1])for(const dy of[-13,-11])line(c,sgn*5,dy,sgn*14,dy-1.6);
  c.fillStyle=color;c.beginPath();c.ellipse(-7,16,6,3.4,0,0,7);c.fill();
  c.beginPath();c.ellipse(7,16,6,3.4,0,0,7);c.fill();                             // paws
  c.restore();
}
function catSleep(c,x,y,s,color='#8d99a4',stripe='#5f6d78'){
  c.save();c.translate(x,y);c.scale(s,s);
  c.fillStyle=color;c.beginPath();c.ellipse(0,0,24,12,0,0,7);c.fill();
  c.strokeStyle=stripe;c.lineWidth=2.4;
  for(const dx of[-14,-5,4]){c.beginPath();c.arc(dx,-3,8,3.4,5.9);c.stroke();}
  c.fillStyle=color;circ(c,20,-4,10);c.fill();
  tri(c,13,-11,15,-21,19,-12);c.fill();tri(c,23,-12,27,-21,29,-10);c.fill();
  c.strokeStyle='#33404a';c.lineWidth=1.8;c.beginPath();c.arc(17,-4,3.4,.3,2.6);c.stroke();
  c.beginPath();c.arc(25,-4,3.4,.3,2.6);c.stroke();
  c.strokeStyle=color;c.lineWidth=5;c.lineCap='round';
  c.beginPath();c.moveTo(-22,4);c.quadraticCurveTo(-34,10,-24,14);c.stroke();
  c.restore();
}
function plant(c,x,y,s,pot='#b4552d',leaf='#2e7d4f',leaf2='#3da065'){
  shadow(c,x,y+19*s,15*s,4*s,.2);
  const rnd=rng(Math.round(x*7+y*13));
  c.strokeStyle=leaf;c.lineWidth=2.6*s;c.lineCap='round';
  for(let i=0;i<9;i++){const a=-1.15+i*.29,l=(24+rnd()*16)*s;
    const ex=x+Math.sin(a)*l,ey=y-Math.cos(a)*l;
    c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+Math.sin(a)*l*.5,y-l*.62,ex,ey);c.stroke();
    c.fillStyle=i%2?leaf:leaf2;
    c.beginPath();c.ellipse(ex,ey,8*s,4.2*s,a+.7,0,7);c.fill();
    c.beginPath();c.ellipse(x+Math.sin(a)*l*.62,y-l*.66,6*s,3.4*s,a-.6,0,7);c.fill();}
  c.fillStyle=pot;tri(c,x-12*s,y,x+12*s,y,x+9*s,y+19*s);c.lineTo(x-9*s,y+19*s);c.closePath();c.fill();
  c.fillStyle='rgba(255,255,255,.28)';c.fillRect(x-12*s,y,24*s,4*s);
  c.fillStyle='rgba(0,0,0,.16)';c.fillRect(x+4*s,y,7*s,19*s);
}
function wires(c,ys){
  c.strokeStyle='rgba(30,25,35,.8)';
  ys.forEach((y,i)=>{c.lineWidth=i%2?1.6:2.2;
    c.beginPath();c.moveTo(-10,y);c.quadraticCurveTo(PW/2,y+30,PW+10,y-8);c.stroke();});
  // pole + insulators + a junction box
  c.fillStyle='#4a3a2c';c.fillRect(18,0,7,190);
  c.fillStyle='#2e2a3a';for(const y of ys)circ(c,21,y+4,3.4),c.fill();
  c.fillStyle='#5b6670';rr(c,6,96,30,40,4);c.fill();
  c.fillStyle='#39424a';c.fillRect(11,104,20,4);c.fillRect(11,114,20,4);
  c.fillStyle='#e8b33c';tri(c,21,122,27,134,15,134);c.fill();
}
function birds(c,pts,color='#33304a'){
  c.strokeStyle=color;c.lineWidth=2.4;c.lineCap='round';
  for(const[x,y,s]of pts){c.beginPath();c.moveTo(x-8*s,y);c.quadraticCurveTo(x-3*s,y-5*s,x,y);c.quadraticCurveTo(x+3*s,y-5*s,x+8*s,y);c.stroke();}
}
function skyline(c,baseY,seed,cols,winCol='rgba(255,240,190,.8)'){
  const rnd=rng(seed);let x=-8;
  while(x<PW+8){const w=34+rnd()*52,h=60+rnd()*130;
    c.fillStyle=cols[Math.floor(rnd()*cols.length)];c.fillRect(x,baseY-h,w,h);
    c.fillStyle='rgba(0,0,0,.16)';c.fillRect(x+w-7,baseY-h,7,h);
    if(rnd()<.5){c.fillStyle='rgba(0,0,0,.28)';c.fillRect(x+w*.3,baseY-h-12,w*.34,12);} // rooftop tank
    if(rnd()<.4){c.strokeStyle='rgba(30,30,40,.7)';c.lineWidth=2;line(c,x+w*.7,baseY-h,x+w*.7,baseY-h-24);}
    c.fillStyle=winCol;
    for(let wy=baseY-h+12;wy<baseY-14;wy+=20)for(let wx=x+7;wx<x+w-13;wx+=17)
      if(rnd()<.55)c.fillRect(wx,wy,9,12);
    x+=w+3;}
}
function crate(c,x,y,w,h,col='#a9743f'){
  shadow(c,x+w/2,y+h,w*.52,5,.2);
  c.fillStyle=col;c.fillRect(x,y,w,h);
  c.strokeStyle='rgba(70,42,18,.65)';c.lineWidth=2.4;c.strokeRect(x+1.5,y+1.5,w-3,h-3);
  line(c,x,y+h/2,x+w,y+h/2);line(c,x,y,x+w,y+h);line(c,x+w,y,x,y+h);
  c.fillStyle='rgba(255,240,210,.25)';c.fillRect(x,y,w,5);
}
function jar(c,x,y,s,col,label){
  c.fillStyle='rgba(215,235,240,.55)';rr(c,x-9*s,y-16*s,18*s,32*s,4*s);c.fill();
  c.fillStyle=col;rr(c,x-7*s,y-6*s,14*s,20*s,3*s);c.fill();
  c.fillStyle='#8a5a34';c.fillRect(x-10*s,y-20*s,20*s,6*s);
  if(label){c.fillStyle='#f6ead2';c.fillRect(x-7*s,y-2*s,14*s,10*s);
    c.fillStyle='#7a4a26';c.fillRect(x-5*s,y+1*s,10*s,2);c.fillRect(x-5*s,y+5*s,7*s,2);}
  c.fillStyle='rgba(255,255,255,.5)';c.fillRect(x-6*s,y-14*s,3.4*s,26*s);
}
function bottle(c,x,y,s,col){
  c.fillStyle=col;rr(c,x-5*s,y-14*s,10*s,24*s,3*s);c.fill();
  c.fillRect(x-2.4*s,y-22*s,4.8*s,9*s);
  c.fillStyle='#c94f38';c.fillRect(x-3*s,y-25*s,6*s,4*s);
  c.fillStyle='rgba(255,255,255,.45)';c.fillRect(x-3.6*s,y-12*s,2.6*s,20*s);
  c.fillStyle='#f6ead2';c.fillRect(x-5*s,y-4*s,10*s,8*s);
}
function bowl(c,x,y,s=1,soup='#c98a4b'){
  c.fillStyle='#f4efe2';c.beginPath();c.arc(x,y,12*s,0,Math.PI);c.closePath();c.fill();
  c.strokeStyle='#31597f';c.lineWidth=2*s;c.beginPath();c.arc(x,y,12*s,.15,Math.PI-.15);c.stroke();
  c.fillStyle=soup;c.beginPath();c.ellipse(x,y,11*s,3.4*s,0,0,7);c.fill();
  c.strokeStyle='#3da065';c.lineWidth=1.6*s;
  line(c,x-6*s,y-1*s,x-2*s,y+1*s);line(c,x+2*s,y-2*s,x+6*s,y);
  c.fillStyle='#d8d2c2';c.fillRect(x-5*s,y+10*s,10*s,3*s);
}
function stool(c,x,y,col){
  shadow(c,x+15,y+40,17,4,.2);
  c.fillStyle=col;rr(c,x,y,30,9,3);c.fill();
  c.fillStyle='rgba(255,255,255,.3)';c.fillRect(x+3,y+1.5,24,3);
  c.fillStyle=col;c.fillRect(x+3,y+9,5,30);c.fillRect(x+22,y+9,5,30);
  c.fillStyle='rgba(0,0,0,.2)';c.fillRect(x+3,y+26,24,4);
}
function hangingSign(c,x,y,w,h,col,textCol,lines,fs=15){
  c.strokeStyle='#4a3220';c.lineWidth=3;line(c,x+w/2,y-16,x+w/2,y);
  shadow(c,x+w/2,y+h+4,w*.55,5,.18);
  c.fillStyle=col;rr(c,x,y,w,h,6);c.fill();
  c.strokeStyle='rgba(245,200,107,.8)';c.lineWidth=2;rr(c,x+4,y+4,w-8,h-8,4);c.stroke();
  lines.forEach((s,i)=>txt(c,s,x+w/2,y+h/2+(i-(lines.length-1)/2)*(fs+5),fs,textCol));
}

// ---------- Scene 1: Pho stall at dawn ----------
function phoStall(c,v){
  grad(c,0,0,PW,PH,[[0,'#f9d38a'],[0.38,'#f4ac62'],[0.68,'#dd814e'],[1,'#96543a']]);
  // sun + halo, low over the rooftops
  const sunY=74;
  c.fillStyle='rgba(255,232,165,.4)';circ(c,478,sunY,52);c.fill();
  c.fillStyle='rgba(255,232,165,.55)';circ(c,478,sunY,38);c.fill();
  c.fillStyle='#ffedb0';circ(c,478,sunY,27);c.fill();
  // dawn clouds + a distant construction crane
  c.fillStyle='rgba(255,214,170,.75)';
  for(const[cx,cy,cs]of[[150,42,1],[330,30,.8],[430,110,.62]]){
    for(const[dx,dy,r]of[[0,0,20],[22,4,15],[-22,5,14],[8,-8,14]]){circ(c,cx+dx*cs,cy+dy*cs,r*cs);c.fill();}}
  c.strokeStyle='rgba(90,50,40,.65)';c.lineWidth=3;
  line(c,392,150,392,52);line(c,338,58,452,58);line(c,392,52,452,58);line(c,392,52,348,58);
  c.lineWidth=1.8;line(c,438,58,438,92);
  c.fillStyle='rgba(90,50,40,.65)';c.fillRect(430,92,16,12);
  skyline(c,268,5150,['#a86448','#9c5a44','#b06a4a','#8f5040']);
  // one lit window goes dark (diff) — left tower, clear of the shophouse
  c.fillStyle=v?'#6b3d2c':'#ffd76e';c.fillRect(12,168,11,14);
  c.strokeStyle='rgba(70,38,24,.6)';c.lineWidth=1.4;c.strokeRect(12,168,11,14);
  birds(c,v?[[96,56,1],[136,40,.8],[218,48,.7],[258,66,.85]]:[[96,56,1],[136,40,.8],[176,62,.9],[218,48,.7],[258,66,.85]]); // diff: one bird gone
  wires(c,[34,52,70]);
  // neighbouring shophouse edge, right: shutters, AC unit, sign
  c.fillStyle='#8f5040';c.fillRect(516,120,44,248);
  bricks(c,516,120,44,248,'rgba(60,30,18,.3)');
  c.fillStyle='#3f7d6b';c.fillRect(524,140,30,52);
  c.strokeStyle='rgba(0,0,0,.3)';c.lineWidth=2;for(let y=148;y<190;y+=9)line(c,526,y,552,y);
  c.fillStyle='#c9c2b2';rr(c,522,206,34,26,3);c.fill();
  c.strokeStyle='#8d8674';c.lineWidth=2;circ(c,539,219,9);c.stroke();line(c,539,210,539,228);line(c,530,219,548,219);
  // main shophouse
  grad(c,34,116,386,252,[[0,'#f5e2bc'],[1,'#e0bd85']]);
  bricks(c,34,116,386,252);
  c.fillStyle='rgba(120,70,35,.2)';c.fillRect(34,116,386,10);
  // signboard (diff: dish name) with bulb trim
  shadow(c,227,184,168,8,.18);
  c.fillStyle='#7a2e22';rr(c,52,124,350,56,9);c.fill();
  c.strokeStyle='#f5c86b';c.lineWidth=3;rr(c,58,130,338,44,7);c.stroke();
  for(let i=0;i<12;i++){c.fillStyle=i%2?'#ffd76e':'#ff9d5c';circ(c,66+i*29.5,127,3);c.fill();circ(c,66+i*29.5,177,3);c.fill();}
  txt(c,v?'PHỞ GÀ 24H':'PHỞ BÒ 24H',227,149,35,'#ffe3a1');
  // vertical hanging sign (diff: arrow flips)
  hangingSign(c,4,192,34,112,'#274b73','#ffe9b8',['P','H','Ở',v?'⬆':'⬇'],17);
  // awning: patterned stripes (diff: one stripe loses its dots)
  for(let i=0;i<10;i++){const x=40+i*38;
    c.fillStyle=i%2?'#c94f38':'#f6ead2';
    c.beginPath();c.moveTo(x,190);c.lineTo(x+38,190);c.lineTo(x+31,230);c.lineTo(x+7,230);c.closePath();c.fill();
    c.fillStyle='rgba(90,40,20,.16)';
    c.beginPath();c.moveTo(x+24,190);c.lineTo(x+38,190);c.lineTo(x+31,230);c.lineTo(x+22,230);c.closePath();c.fill();
    if(!(v&&i===6)){c.fillStyle=i%2?'rgba(255,230,190,.75)':'rgba(201,79,56,.55)';
      for(const[dx,dy]of[[14,202],[25,214],[15,222]])circ(c,x+dx,dy,2.6),c.fill();}}
  c.fillStyle='rgba(90,40,20,.3)';c.fillRect(40,228,380,8);
  // scalloped valance + hanging bulbs (diff: one bulb out)
  for(let i=0;i<13;i++){c.fillStyle=i%2?'#b03a2e':'#efe0c2';
    c.beginPath();c.arc(54+i*29.5,236,14.5,0,Math.PI);c.fill();}
  for(let i=0;i<6;i++){const x=78+i*62;
    c.strokeStyle='#4a3220';c.lineWidth=2;line(c,x,238,x,252);
    const on=!(v&&i===3);
    if(on){c.fillStyle='rgba(255,220,130,.32)';circ(c,x,260,13);c.fill();}
    c.fillStyle=on?'#ffdf8a':'#8d7c66';circ(c,x,260,6.4);c.fill();
    c.fillStyle='rgba(255,255,255,.65)';circ(c,x-2,257,2);c.fill();}
  // interior back shelf: jars, bottles, stacked bowls
  c.fillStyle='#8a5a34';c.fillRect(196,272,196,8);
  jar(c,214,254,.95,'#c94f38',1);jar(c,240,254,.85,'#e8b33c',1);jar(c,264,254,.95,'#3f7d6b',1);
  bottle(c,290,258,1,'#7a3b2e');bottle(c,308,258,.92,'#31597f');bottle(c,326,258,1,'#5b8c5a');
  for(let i=0;i<4;i++){c.fillStyle=i%2?'#e8e2d0':'#f4efe2';
    c.beginPath();c.arc(356,266-i*7,14,0,Math.PI);c.fill();
    c.strokeStyle='#31597f';c.lineWidth=1.6;c.beginPath();c.arc(356,266-i*7,14,.2,Math.PI-.2);c.stroke();}
  for(let i=0;i<3;i++){c.fillStyle='#dfe8ee';rr(c,376,246+i*9,15,7,3);c.fill();}
  // hanging chili + garlic strings (diff: chili string gone)
  if(!v){c.strokeStyle='#5a6b3a';c.lineWidth=2;line(c,404,238,404,246);
    for(let i=0;i<5;i++){c.fillStyle=i%2?'#d63c2e':'#c02e22';
      c.beginPath();c.ellipse(404+(i%2?5:-5),254+i*10,4.6,8,(i%2?.5:-.5),0,7);c.fill();}}
  c.strokeStyle='#8a7a52';c.lineWidth=2;line(c,186,238,186,246);
  for(let i=0;i<4;i++){c.fillStyle='#f2ead8';c.beginPath();c.ellipse(186+(i%2?5:-5),254+i*11,6,8,0,0,7);c.fill();
    c.strokeStyle='rgba(160,130,90,.6)';c.lineWidth=1.2;line(c,186+(i%2?5:-5),248+i*11,186+(i%2?5:-5),260+i*11);}
  // steam pot on a burner, with broth, herbs, ladle (diff: ladle gone)
  shadow(c,124,366,62,8,.28);
  c.fillStyle='#39424a';rr(c,84,348,80,20,5);c.fill();
  c.fillStyle='#e86a3c';for(let i=0;i<5;i++){c.beginPath();c.ellipse(98+i*13,350,5,7,0,0,7);c.fill();}
  grad(c,66,296,116,58,[[0,'#79858f'],[0.5,'#5b6670'],[1,'#454f58']]);
  rr(c,66,296,116,58,9);c.fill();
  c.fillStyle='rgba(255,255,255,.28)';c.fillRect(76,302,10,46);
  c.fillStyle='#8d99a4';c.beginPath();c.ellipse(124,297,58,13,0,0,7);c.fill();
  c.fillStyle='#b47c40';c.beginPath();c.ellipse(124,297,49,10,0,0,7);c.fill();
  c.fillStyle='#8a5a2e';c.beginPath();c.ellipse(112,295,20,5.4,0,0,7);c.fill();
  c.fillStyle='#3da065';for(const[dx,dy]of[[-30,0],[-8,-3],[16,1],[34,-2]])c.beginPath(),c.ellipse(124+dx,297+dy,5,2.4,.4,0,7),c.fill();
  c.strokeStyle='rgba(255,255,255,.9)';c.lineWidth=4.4;c.lineCap='round';
  for(const dx of[-30,-6,20]){c.beginPath();c.moveTo(124+dx,286);c.bezierCurveTo(112+dx,264,140+dx,254,126+dx,232);c.stroke();}
  if(!v){c.strokeStyle='#39424a';c.lineWidth=5;line(c,152,294,182,258);
    c.fillStyle='#39424a';c.beginPath();c.ellipse(186,254,10,6.4,-.7,0,7);c.fill();
    c.fillStyle='rgba(255,255,255,.4)';c.beginPath();c.ellipse(183,252,4.4,2.4,-.7,0,7);c.fill();}
  // cook with apron, one arm toward the pot
  person(c,222,314,1.18,'#f0ead8','#4a4a55','bun',{apron:'#7a9a8e',armL:[-26,2],armR:[19,16]});
  // low table: bowls, chopsticks (diff: one chopstick missing), tea glasses, tissue box
  shadow(c,336,372,58,7,.25);
  c.fillStyle='#3f6d8e';rr(c,288,322,96,10,4);c.fill();c.fillRect(326,332,9,36);
  c.fillStyle='rgba(255,255,255,.3)';c.fillRect(292,324,88,3);
  const bowlAt=[[306,322],[336,322],[364,322]];
  bowlAt.forEach(([x,y],i)=>{bowl(c,x,y,1);
    c.strokeStyle='#7a4a26';c.lineWidth=2.2;c.lineCap='round';
    line(c,x-5,y-4,x+9,y-17);
    if(!(v&&i===1))line(c,x,y-3,x+14,y-15);});
  c.fillStyle='rgba(200,230,240,.75)';rr(c,376,306,11,16,2);c.fill();
  c.fillStyle='#c98a4b';c.fillRect(377.5,312,8,9);
  c.fillStyle='#e86a9a';rr(c,292,304,22,13,3);c.fill();
  c.fillStyle='#fff';c.beginPath();c.ellipse(303,303,7,4.4,-.3,0,7);c.fill();
  stool(c,296,340,'#c94f38');stool(c,352,340,'#c94f38');
  // herb + lime basket (diff: limes gone)
  shadow(c,404,372,26,6,.22);
  c.fillStyle='#b98a5e';tri(c,384,344,424,344,416,370);c.lineTo(392,370);c.closePath();c.fill();
  c.strokeStyle='rgba(90,55,25,.55)';c.lineWidth=2;line(c,386,354,422,354);line(c,390,363,418,363);
  for(let i=0;i<7;i++){c.fillStyle=i%2?'#2e7d4f':'#3da065';
    c.beginPath();c.ellipse(390+i*5,342-(i%3)*4,7,4,i*.5,0,7);c.fill();}
  if(!v)for(const[dx,dy]of[[394,336],[406,332],[416,338]]){c.fillStyle='#a8c256';circ(c,dx,dy,5.4);c.fill();
    c.fillStyle='rgba(255,255,255,.5)';circ(c,dx-1.8,dy-1.8,1.8);c.fill();}
  // menu chalkboard with full list (diff: price)
  shadow(c,487,348,54,7,.22);
  c.fillStyle='#2f3a33';rr(c,434,196,106,138,7);c.fill();
  c.strokeStyle='#c9a35f';c.lineWidth=3.4;rr(c,434,196,106,138,7);c.stroke();
  c.strokeStyle='rgba(246,234,210,.35)';c.lineWidth=1.4;rr(c,442,204,90,122,5);c.stroke();
  txt(c,'MENU',487,220,20,'#ffe3a1');
  c.strokeStyle='rgba(255,227,161,.6)';line(c,456,232,518,232);
  txt(c,'Tái',454,248,14,'#e8e2d0','left','normal');
  txt(c,v?'55k':'45k',520,248,15,'#ffd76e','right');
  txt(c,'Nạm',454,270,14,'#e8e2d0','left','normal');txt(c,'50k',520,270,14,'#ffd76e','right');
  txt(c,'Bò viên',454,292,13,'#e8e2d0','left','normal');txt(c,'55k',520,292,14,'#ffd76e','right');
  txt(c,'Trà đá',454,314,13,'#e8e2d0','left','normal');txt(c,'5k',520,314,14,'#ffd76e','right');
  // takeaway bags waiting on a stool by the menu
  stool(c,404,352,'#31597f');
  c.fillStyle='#f6ead2';rr(c,408,330,16,22,3);c.fill();
  c.strokeStyle='#b98a5e';c.lineWidth=2;c.beginPath();c.arc(416,330,6.4,Math.PI,0);c.stroke();
  c.fillStyle='#e8b33c';rr(c,424,336,13,16,3);c.fill();
  // ground: pavement slabs, drain, scattered leaves
  grad(c,0,368,PW,52,[[0,'#86603f'],[1,'#5f3f2a']]);
  planks(c,0,368,PW,52,72,'rgba(60,36,18,.4)');
  c.strokeStyle='rgba(255,220,170,.16)';c.lineWidth=2;line(c,0,392,PW,392);
  c.fillStyle='#4a4238';rr(c,238,398,52,12,3);c.fill();
  c.strokeStyle='#2e2a24';c.lineWidth=2;for(let i=0;i<6;i++)line(c,246+i*8,400,246+i*8,408);
  const rndL=rng(31);c.fillStyle='rgba(120,160,80,.5)';
  for(let i=0;i<14;i++){c.beginPath();c.ellipse(rndL()*PW,374+rndL()*40,4,2,rndL()*3,0,7);c.fill();}
  // motorbike, detailed (diff: mirror gone)
  shadow(c,126,410,62,7,.3);
  c.strokeStyle='#26303a';c.lineWidth=8;c.lineCap='round';
  circ(c,82,390,21);c.stroke();circ(c,172,390,21);c.stroke();
  c.strokeStyle='#8d99a4';c.lineWidth=2.4;
  for(const cx of[82,172])for(let i=0;i<5;i++){const a=i*1.26;line(c,cx,390,cx+Math.cos(a)*17,390+Math.sin(a)*17);}
  c.strokeStyle='#b03a2e';c.lineWidth=10;line(c,82,390,120,354);line(c,120,354,172,390);
  c.strokeStyle='#8e2f24';c.lineWidth=7;line(c,120,354,152,348);
  c.fillStyle='#26303a';rr(c,100,342,50,11,5);c.fill();
  c.fillStyle='#39424a';rr(c,108,362,34,20,6);c.fill();
  c.strokeStyle='#5b6670';c.lineWidth=3;line(c,112,368,138,368);line(c,112,375,138,375);
  c.fillStyle='#f5c86b';circ(c,174,360,8);c.fill();
  c.fillStyle='rgba(255,230,160,.35)';circ(c,174,360,14);c.fill();
  if(!v){c.strokeStyle='#26303a';c.lineWidth=3.4;line(c,154,350,164,326);
    c.fillStyle='#cfe3ee';c.beginPath();c.ellipse(167,321,9,6.6,.4,0,7);c.fill();
    c.strokeStyle='#26303a';c.lineWidth=2;c.beginPath();c.ellipse(167,321,9,6.6,.4,0,7);c.stroke();}
  c.fillStyle='#e8b33c';rr(c,58,366,20,14,3);c.fill();txt(c,'59',68,373,10,'#333');
  // crates + Miu peeking from behind one (bonus cat, same both pictures)
  crate(c,500,352,52,40);
  crate(c,506,318,44,36,'#966f47');
  catSit(c,490,362,.9);
  plant(c,44,356,.9,'#3f6d8e');
  plant(c,540,362,.8);
  grain(c,12345,340,.05);
}

// ---------- Scene 2: Tailor & fabric shop ----------
function tailor(c,v){
  grad(c,0,0,PW,PH,[[0,'#f7e9cb'],[1,'#e6cb97']]);
  // wallpaper: damask dots + wainscot
  c.fillStyle='rgba(170,125,70,.16)';
  for(let y=18;y<330;y+=34)for(let x=18+((y/34)%2)*17;x<PW;x+=34){
    c.beginPath();c.ellipse(x,y,4.6,7,0,0,7);c.fill();}
  c.fillStyle='#c9a877';c.fillRect(0,330,PW,8);
  c.strokeStyle='rgba(120,80,40,.4)';c.lineWidth=2;line(c,0,330,PW,330);
  // window: skyline, sun, plants on sill, shutters (diff: one slat angle -> shutter half closed)
  grad(c,436,34,106,132,[[0,'#cfe6ef'],[0.6,'#a8c8d8'],[1,'#8fb6c6']]);
  c.fillStyle='#f7c873';circ(c,508,66,16);c.fill();
  c.fillStyle='rgba(247,200,115,.4)';circ(c,508,66,25);c.fill();
  c.save();c.beginPath();c.rect(436,34,106,132);c.clip();
  skyline(c,166,777,['#7fa3b5','#6d93a8','#87aec0'],'rgba(255,244,200,.85)');
  c.restore();
  c.strokeStyle='#6b4a2a';c.lineWidth=5;c.strokeRect(436,34,106,132);
  line(c,489,34,489,166);line(c,436,100,542,100);
  c.fillStyle='#3f7d6b';
  c.fillRect(412,34,22,132);c.fillRect(544,34,14,132);
  c.strokeStyle='rgba(0,0,0,.28)';c.lineWidth=2;
  for(let y=46;y<162;y+=11){line(c,415,y,431,y);line(c,546,y,556,y);}
  if(v){c.fillStyle='#35705f';c.fillRect(436,34,53,132);
    c.strokeStyle='rgba(0,0,0,.3)';for(let y=46;y<162;y+=11)line(c,439,y,486,y);}
  plant(c,462,150,.55,'#b4552d');plant(c,520,152,.48,'#3f6d8e');
  c.fillStyle='#8a5a34';c.fillRect(430,166,118,8);
  // shop sign (diff: text) + string lights
  shadow(c,182,90,150,7,.16);
  c.fillStyle='#274b73';rr(c,32,28,300,56,9);c.fill();
  c.strokeStyle='#f5c86b';c.lineWidth=2.6;rr(c,38,34,288,44,7);c.stroke();
  txt(c,v?'MAY ĐO · SỬA ĐỒ':'MAY ĐO · ÁO DÀI',182,57,31,'#ffe9b8');
  c.strokeStyle='rgba(90,60,30,.6)';c.lineWidth=1.8;
  c.beginPath();c.moveTo(32,92);c.quadraticCurveTo(182,116,332,92);c.stroke();
  for(let i=0;i<9;i++){const x=52+i*33,y=99+Math.sin(i/8*Math.PI)*9;
    c.fillStyle=i%2?'#ffdf8a':'#ffb37a';circ(c,x,y,4.6);c.fill();
    c.fillStyle='rgba(255,220,130,.3)';circ(c,x,y,9);c.fill();}
  // wall clock (diff: minute hand) + calendar (diff: date)
  c.fillStyle='#f8f2e2';circ(c,374,58,27);c.fill();
  c.strokeStyle='#6b4a2a';c.lineWidth=4.4;circ(c,374,58,27);c.stroke();
  c.fillStyle='#6b4a2a';
  for(let i=0;i<12;i++){const a=i*Math.PI/6;circ(c,374+Math.sin(a)*21,58-Math.cos(a)*21,i%3?1.6:2.6);c.fill();}
  c.strokeStyle='#333';c.lineWidth=3.4;c.lineCap='round';
  line(c,374,58,374,42);line(c,374,58,v?388:362,v?66:48);
  c.fillStyle='#c94f38';circ(c,374,58,3.4);c.fill();
  shadow(c,374,128,30,5,.16);
  c.fillStyle='#f8f2e2';rr(c,348,96,52,62,4);c.fill();
  c.fillStyle='#c94f38';c.fillRect(348,96,52,16);
  txt(c,'THÁNG 12',374,104,11,'#fff');
  txt(c,v?'17':'16',374,132,30,'#333');
  txt(c,'thứ tư',374,151,11,'#8a6a44','center','normal');
  // poster: dress form sketch (diff: star badge gone)
  c.fillStyle='#f2e4c4';rr(c,404,96,26,44,3);c.fill();
  c.strokeStyle='#b98a5e';c.lineWidth=2;c.strokeRect(404,96,26,44);
  c.strokeStyle='#7d4a6b';c.lineWidth=2.2;
  c.beginPath();c.moveTo(410,104);c.lineTo(424,104);c.lineTo(428,132);c.lineTo(406,132);c.closePath();c.stroke();
  if(!v){c.fillStyle='#e8b33c';circ(c,424,102,6);c.fill();txt(c,'★',424,102,9,'#7a4a00');}
  // fabric shelves: two rows of patterned rolls (diff: one roll loses its stripe)
  const cols=['#c94f38','#e8b33c','#3f7d6b','#31597f','#8e4a7d','#d97b4a','#5b8c5a','#b03a2e'];
  const roll=(x,y,w,h,col,pat)=>{
    c.fillStyle=col;rr(c,x,y,w,h,6);c.fill();
    c.fillStyle='rgba(255,255,255,.32)';c.fillRect(x+4,y,5,h);
    c.fillStyle='rgba(0,0,0,.18)';c.fillRect(x+w-8,y,5,h);
    c.fillStyle='rgba(255,246,220,.55)';
    if(pat===0)for(let yy=y+10;yy<y+h-6;yy+=16)circ(c,x+w/2,yy,2.6),c.fill();
    if(pat===1)for(let yy=y+8;yy<y+h-4;yy+=14)c.fillRect(x+3,yy,w-6,3);
    if(pat===2)for(let yy=y+12;yy<y+h-6;yy+=18){c.beginPath();c.ellipse(x+w/2,yy,5,3,.6,0,7);c.fill();}
    c.fillStyle='#e8dcc0';c.beginPath();c.ellipse(x+w/2,y+2,w/2-2,4.6,0,0,7);c.fill();
    c.strokeStyle='rgba(120,90,50,.6)';c.lineWidth=1.4;c.beginPath();c.ellipse(x+w/2,y+2,w/2-2,4.6,0,0,7);c.stroke();};
  c.fillStyle='#8a5a34';c.fillRect(26,150,336,11);c.fillRect(26,242,336,12);
  c.fillStyle='rgba(0,0,0,.18)';c.fillRect(26,159,336,4);c.fillRect(26,252,336,4);
  cols.forEach((col,i)=>roll(40+i*40,164,30,78,col,i%3));
  // the striped roll that loses its stripes (diff) — index 1, pattern 1
  if(v){c.fillStyle='#e8b33c';rr(c,80,164,30,78,6);c.fill();
    c.fillStyle='rgba(255,255,255,.32)';c.fillRect(84,164,5,78);
    c.fillStyle='rgba(0,0,0,.18)';c.fillRect(102,164,5,78);
    c.fillStyle='#e8dcc0';c.beginPath();c.ellipse(95,166,13,4.6,0,0,7);c.fill();}
  cols.slice().reverse().forEach((col,i)=>roll(40+i*40,104,30,46,col,(i+1)%3));
  // Miu asleep on a folded-fabric pile on the shelf (bonus cat)
  const pileCols=['#7fb6d9','#e8a7bf','#a8c8a0'];
  pileCols.forEach((col,i)=>{c.fillStyle=col;rr(c,262,232-i*11,86,12,5);c.fill();
    c.fillStyle='rgba(255,255,255,.35)';c.fillRect(266,234-i*11,78,3);});
  catSleep(c,300,202,.95);
  txt(c,'z',338,178,15,'#8a6a44','center','normal');
  txt(c,'z',350,164,19,'#8a6a44','center','normal');
  // hanging dresses on a rail (diff: hem pattern)
  c.strokeStyle='#6b4a2a';c.lineWidth=4;line(c,368,182,448,182);
  const dress=(x,col,hem)=>{
    c.strokeStyle='#555';c.lineWidth=2.4;
    c.beginPath();c.arc(x,178,5,Math.PI,0);c.stroke();line(c,x-13,192,x,184);line(c,x+13,192,x,184);
    c.fillStyle=col;c.beginPath();c.moveTo(x-10,192);c.lineTo(x+10,192);c.lineTo(x+22,282);c.lineTo(x-22,282);c.closePath();c.fill();
    c.fillStyle='rgba(0,0,0,.15)';c.beginPath();c.moveTo(x+4,192);c.lineTo(x+10,192);c.lineTo(x+22,282);c.lineTo(x+10,282);c.closePath();c.fill();
    c.fillStyle='rgba(255,255,255,.4)';c.fillRect(x-11,214,22,5);
    if(hem){c.fillStyle='rgba(255,246,220,.8)';
      for(let i=-2;i<=2;i++)circ(c,x+i*8,272,2.6),c.fill();}};
  dress(388,'#c94f38',true);
  dress(430,'#e8b33c',!v);
  // sewing table + machine, thread, needle fabric (diffs: thread colour, fabric dots)
  shadow(c,180,396,130,8,.22);
  c.fillStyle='#8a5a34';c.fillRect(52,324,256,14);
  c.fillStyle='rgba(255,240,210,.3)';c.fillRect(52,324,256,4);
  c.fillStyle='#75502c';c.fillRect(66,338,13,54);c.fillRect(282,338,13,54);
  c.fillStyle='#966f47';rr(c,196,344,92,34,4);c.fill();
  c.fillStyle='#5d3a1e';circ(c,242,361,5);c.fill();
  // machine body with wheel, needle, stitch plate
  grad(c,116,270,128,56,[[0,'#f2ecdc'],[1,'#d8d0ba']]);
  rr(c,116,270,128,56,11);c.fill();rr(c,116,270,36,70,9);c.fill();
  c.fillStyle='rgba(0,0,0,.12)';c.fillRect(228,270,16,56);
  c.fillStyle='#c9c2b2';circ(c,258,294,18);c.fill();
  c.strokeStyle='#8d8674';c.lineWidth=3;circ(c,258,294,18);c.stroke();
  for(let i=0;i<4;i++){const a=i*1.57+.4;line(c,258,294,258+Math.cos(a)*15,294+Math.sin(a)*15);}
  c.strokeStyle='#555';c.lineWidth=3;line(c,134,332,134,346);
  c.fillStyle='#c94f38';circ(c,134,348,2.6);c.fill();
  txt(c,'SINGER-style',196,288,12,'#8a6a44','center','normal');
  c.fillStyle='#c9c2b2';circ(c,226,306,7);c.fill();circ(c,206,306,5.4);c.fill();
  c.strokeStyle='#8d8674';c.lineWidth=2;circ(c,226,306,7);c.stroke();
  c.fillStyle='#e8b33c';circ(c,168,282,4);c.fill();
  c.strokeStyle='rgba(120,90,50,.5)';line(c,156,296,216,296);
  // thread spool (diff: colour)
  c.strokeStyle='#8d8674';c.lineWidth=2.4;line(c,203,270,203,246);
  c.fillStyle=v?'#31597f':'#c94f38';c.fillRect(196,250,14,19);
  c.strokeStyle='rgba(0,0,0,.25)';c.lineWidth=1.4;
  for(let y=254;y<268;y+=4)line(c,196,y,210,y);
  c.fillStyle='#d8c9a3';c.fillRect(194,246,18,5);c.fillRect(194,268,18,5);
  c.strokeStyle=v?'#31597f':'#c94f38';c.lineWidth=1.6;
  c.beginPath();c.moveTo(203,252);c.quadraticCurveTo(160,262,136,330);c.stroke();
  // fabric under needle (diff: dots)
  c.fillStyle='#f2d38a';rr(c,92,316,118,13,3);c.fill();
  c.strokeStyle='rgba(160,110,50,.6)';c.lineWidth=1.6;c.setLineDash([5,4]);
  line(c,96,322,206,322);c.setLineDash([]);
  if(!v){c.fillStyle='#c94f38';for(let i=0;i<5;i++)circ(c,106+i*22,322,3),c.fill();}
  // scissors, pincushion, buttons jar (diff: one button colour in jar)
  c.strokeStyle='#8d99a4';c.lineWidth=3;c.lineCap='round';
  line(c,262,318,282,306);line(c,262,306,282,318);
  c.strokeStyle='#39424a';circ(c,258,320,5);c.stroke();circ(c,258,304,5);c.stroke();
  c.fillStyle='#c94f38';c.beginPath();c.ellipse(78,316,15,9,0,Math.PI,0);c.fill();
  c.fillStyle='#e8b33c';c.fillRect(63,315,30,5);
  for(const[dx,col]of[[-7,'#31597f'],[0,'#e8b33c'],[7,'#3f7d6b']]){
    c.strokeStyle='#999';c.lineWidth=1.6;line(c,78+dx,308,78+dx*1.6,296);
    c.fillStyle=col;circ(c,78+dx*1.6,294,3.4);c.fill();}
  jar(c,296,306,1.05,'#e8e2d0');
  const btnCols=v?['#3f7d6b','#e8b33c','#31597f']:['#c94f38','#e8b33c','#31597f'];
  btnCols.forEach((col,i)=>{c.fillStyle=col;circ(c,288+i*9,314-(i%2)*7,4.4);c.fill();
    c.fillStyle='rgba(0,0,0,.35)';circ(c,288+i*9,314-(i%2)*7,1.3);c.fill();});
  // tailor with measuring tape (diff: tape gone)
  person(c,356,320,1.16,'#7d4a6b','#3a3a44','bun',{armL:[-24,8],armR:[20,18],bag:'#31597f'});
  if(!v){c.strokeStyle='#e8b33c';c.lineWidth=5.4;c.lineCap='round';
    c.beginPath();c.moveTo(343,294);c.quadraticCurveTo(356,330,369,294);c.stroke();
    c.strokeStyle='rgba(90,60,10,.7)';c.lineWidth=1.6;
    for(let i=0;i<5;i++){const t=i/4,x=343+26*t,y=294+Math.sin(t*Math.PI)*26;line(c,x,y,x,y+5);}}
  // mannequin in ao dai + hat feather (diff: feather gone)
  shadow(c,496,398,34,6,.22);
  c.strokeStyle='#6b4a2a';c.lineWidth=5;line(c,496,302,496,374);
  line(c,496,374,468,396);line(c,496,374,524,396);line(c,496,374,496,398);
  c.fillStyle='#d8b48c';c.beginPath();c.ellipse(496,256,25,44,0,0,7);c.fill();
  c.fillStyle='#31597f';c.beginPath();c.moveTo(474,228);c.lineTo(518,228);c.lineTo(530,310);c.lineTo(462,310);c.closePath();c.fill();
  c.fillStyle='rgba(255,255,255,.28)';c.beginPath();c.moveTo(488,228);c.lineTo(496,228);c.lineTo(500,310);c.lineTo(488,310);c.closePath();c.fill();
  c.strokeStyle='#e8b33c';c.lineWidth=2.4;
  c.beginPath();c.moveTo(478,238);c.quadraticCurveTo(496,262,514,238);c.stroke();
  for(let i=0;i<4;i++){c.fillStyle='#e8a7bf';circ(c,482+i*9,272+(i%2)*16,3.4);c.fill();}
  c.fillStyle='#e3c878';c.beginPath();c.ellipse(496,204,31,8.4,0,0,7);c.fill();
  c.beginPath();c.arc(496,204,16,Math.PI,0);c.fill();
  c.strokeStyle='#b99b4e';c.lineWidth=1.6;c.beginPath();c.ellipse(496,204,31,8.4,0,0,7);c.stroke();
  if(!v){c.strokeStyle='#c94f38';c.lineWidth=4;c.lineCap='round';
    c.beginPath();c.moveTo(510,196);c.quadraticCurveTo(524,182,522,168);c.stroke();
    c.fillStyle='#e86a9a';c.beginPath();c.ellipse(522,166,5.4,9,.4,0,7);c.fill();}
  // floor: boards + rug with fringe (diff: rug stripe)
  grad(c,0,392,PW,28,[[0,'#b98a5e'],[1,'#966f47']]);
  planks(c,0,392,PW,28,64);
  c.fillStyle='#8e3b2e';rr(c,116,394,330,20,4);c.fill();
  c.strokeStyle='rgba(232,179,60,.8)';c.lineWidth=2;c.strokeRect(122,397,318,14);
  c.fillStyle='#e8b33c';c.fillRect(116,394,330,3.4);
  if(!v)c.fillRect(116,410.6,330,3.4);
  c.strokeStyle='#e8dcc0';c.lineWidth=2;
  for(let x=120;x<446;x+=10){line(c,x,394,x-3,388);line(c,x,414,x-3,419);}
  plant(c,30,356,.92);
  // lower-wall decor: framed photos, spool rack, fabric basket
  for(const[fx,fy,col]of[[36,272,'#c94f38'],[36,306,'#31597f']]){
    c.fillStyle='#8a5a34';rr(c,fx,fy,30,26,3);c.fill();
    c.fillStyle='#f2e4c4';c.fillRect(fx+3,fy+3,24,20);
    c.fillStyle=col;c.beginPath();c.moveTo(fx+9,fy+6);c.lineTo(fx+21,fy+6);c.lineTo(fx+25,fy+21);c.lineTo(fx+5,fy+21);c.closePath();c.fill();}
  c.fillStyle='#8a5a34';c.fillRect(452,292,64,7);
  ['#c94f38','#e8b33c','#3f7d6b','#31597f','#8e4a7d'].forEach((col,i)=>{
    const x=460+i*12;c.fillStyle=col;c.fillRect(x,276,8,16);
    c.fillStyle='#d8c9a3';c.fillRect(x-1,273,10,4);c.fillRect(x-1,291,10,4);});
  crate(c,88,358,52,34,'#966f47');
  c.fillStyle='#7fb6d9';rr(c,94,346,40,14,6);c.fill();
  c.fillStyle='#e8a7bf';rr(c,100,336,32,12,6);c.fill();
  grain(c,777,300,.045);
}

// ---------- Scene 3: Rooftop garden ----------
function rooftop(c,v){
  grad(c,0,0,PW,PH,[[0,'#6fa8cf'],[0.42,'#a8d2e4'],[0.72,'#f2ddb0'],[1,'#e8c491']]);
  c.fillStyle='rgba(255,243,196,.42)';circ(c,80,62,48);c.fill();
  c.fillStyle='#fff3c4';circ(c,80,62,29);c.fill();
  const cloud=(x,y,s,a=.94)=>{c.fillStyle=`rgba(255,255,255,${a})`;
    for(const[dx,dy,r]of[[0,0,23],[25,5,18],[-25,6,17],[9,-10,17],[-10,-7,14]]){circ(c,x+dx*s,y+dy*s,r*s);c.fill();}
    c.fillStyle='rgba(170,200,220,.35)';
    c.beginPath();c.ellipse(x,y+13*s,34*s,8*s,0,0,7);c.fill();};
  cloud(208,54,1);cloud(436,42,.82);cloud(520,96,.6,.85);
  if(!v)cloud(326,92,.66); // diff: a cloud drifted away
  birds(c,[[146,108,.9],[182,90,.7],[472,128,.8],[120,140,.65]]);
  // kite with tail bows (diff: one bow gone)
  c.fillStyle='#e8b33c';tri(c,452,58,480,86,452,118);c.fill();
  c.fillStyle='#c94f38';tri(c,452,58,424,86,452,118);c.fill();
  c.strokeStyle='rgba(90,50,20,.55)';c.lineWidth=1.8;
  line(c,424,86,480,86);line(c,452,58,452,118);
  c.strokeStyle='rgba(60,50,40,.65)';c.lineWidth=1.6;
  c.beginPath();c.moveTo(452,118);c.quadraticCurveTo(476,190,514,302);c.stroke();
  const bows=v?[[462,146],[474,182],[490,224]]:[[462,146],[474,182],[486,214],[498,252]];
  bows.forEach(([x,y],i)=>{c.fillStyle=i%2?'#3f7d6b':'#e86a9a';
    tri(c,x,y,x-9,y-5,x-9,y+5);c.fill();tri(c,x,y,x+9,y-5,x+9,y+5);c.fill();});
  skyline(c,332,2024,['#8fa8ba','#7d99ad','#9db4c0','#7490a6']);
  // one tower window dark (diff)
  c.fillStyle=v?'#5d7688':'rgba(255,240,190,.85)';c.fillRect(502,148,10,13);
  // antenna with beacon (diff: beacon colour)
  c.strokeStyle='#4a5a68';c.lineWidth=4;line(c,526,96,526,34);
  c.lineWidth=2.4;line(c,510,52,542,52);line(c,514,70,538,70);
  line(c,526,96,508,128);line(c,526,96,544,128);
  c.fillStyle=v?'#3da065':'#e0483c';circ(c,526,29,6.4);c.fill();
  c.fillStyle='rgba(255,255,255,.7)';circ(c,524,27,2);c.fill();
  // neighbouring rooftops: tanks, AC units, railings
  c.fillStyle='#a8b8c2';rr(c,8,238,58,40,6);c.fill();
  c.strokeStyle='#7d99ad';c.lineWidth=2.4;circ(c,37,258,13);c.stroke();
  line(c,37,245,37,271);line(c,24,258,50,258);
  c.fillStyle='#9db4c0';rr(c,472,252,64,34,6);c.fill();
  c.strokeStyle='#7490a6';for(let x=480;x<532;x+=9)line(c,x,258,x,280);
  // parapet + railing + string lights
  c.fillStyle='#cbb086';c.fillRect(0,314,PW,16);
  c.fillStyle='rgba(255,246,220,.5)';c.fillRect(0,314,PW,4);
  bricks(c,0,314,PW,16,'rgba(130,95,55,.4)');
  c.strokeStyle='rgba(70,60,50,.75)';c.lineWidth=2.6;line(c,0,292,PW,292);
  for(let x=14;x<PW;x+=34)line(c,x,292,x,314);
  c.strokeStyle='rgba(90,60,30,.55)';c.lineWidth=1.6;
  c.beginPath();c.moveTo(0,300);c.quadraticCurveTo(PW/2,322,PW,298);c.stroke();
  for(let i=0;i<13;i++){const x=22+i*43,y=303+Math.sin(i/12*Math.PI)*10;
    c.fillStyle=i%2?'#ffdf8a':'#ffb37a';circ(c,x,y,3.8);c.fill();}
  // rooftop floor tiles
  grad(c,0,330,PW,90,[[0,'#bd9066'],[1,'#966f47']]);
  c.strokeStyle='rgba(90,55,25,.35)';c.lineWidth=2;
  for(let x=0;x<PW;x+=52)line(c,x,330,x-16,420);
  line(c,0,358,PW,358);line(c,0,388,PW,388);
  const rndT=rng(88);c.fillStyle='rgba(255,240,210,.14)';
  for(let i=0;i<26;i++)c.fillRect(rndT()*PW,334+rndT()*80,7,3);
  // water tank with gauge (diff: needle), pipes, ladder
  shadow(c,90,330,58,8,.22);
  grad(c,34,198,112,120,[[0,'#b4c8d2'],[0.5,'#9db4c0'],[1,'#7d99ad']]);
  rr(c,34,198,112,120,11);c.fill();
  c.fillStyle='rgba(255,255,255,.35)';c.fillRect(46,206,11,104);
  c.fillStyle='#7d99ad';c.beginPath();c.ellipse(90,198,56,15,0,0,7);c.fill();
  c.fillStyle='#5d7688';c.beginPath();c.ellipse(90,195,30,8,0,0,7);c.fill();
  c.fillStyle='#3f7d6b';c.fillRect(34,242,112,17);
  txt(c,'NƯỚC SẠCH',90,251,15,'#eaf4ee');
  c.strokeStyle='rgba(60,80,95,.5)';c.lineWidth=2;
  for(let y=220;y<312;y+=23)line(c,36,y,144,y);
  for(let x=58;x<140;x+=27)line(c,x,204,x,314);
  // gauge
  c.fillStyle='#f8f2e2';circ(c,122,286,15);c.fill();
  c.strokeStyle='#33505f';c.lineWidth=2.6;circ(c,122,286,15);c.stroke();
  c.strokeStyle='#c94f38';c.lineWidth=2.6;c.lineCap='round';
  line(c,122,286,v?113:131,v?278:279);
  c.fillStyle='#33505f';circ(c,122,286,2.6);c.fill();
  txt(c,'90',62,292,17,'#33505f');
  // pipe + valve wheel
  c.strokeStyle='#7490a6';c.lineWidth=8;line(c,146,300,176,300);line(c,176,300,176,332);
  c.strokeStyle='#c94f38';c.lineWidth=3.4;circ(c,162,288,9);c.stroke();
  line(c,153,288,171,288);line(c,162,279,162,297);
  // laundry lines: two rows, shirts, towels, socks (diffs: pocket, one sock)
  const shirt=(x,y,col,pocket)=>{
    shadow(c,x,y+58,24,4,.12);
    c.fillStyle=col;c.beginPath();
    c.moveTo(x-20,y);c.lineTo(x+20,y);c.lineTo(x+29,y+17);c.lineTo(x+16,y+21);
    c.lineTo(x+16,y+54);c.lineTo(x-16,y+54);c.lineTo(x-16,y+21);c.lineTo(x-29,y+17);c.closePath();c.fill();
    c.fillStyle='rgba(0,0,0,.13)';c.fillRect(x+7,y+4,9,50);
    c.strokeStyle='rgba(90,60,30,.4)';c.lineWidth=1.6;
    c.beginPath();c.arc(x,y+2,8,0,Math.PI);c.stroke();
    if(pocket){c.strokeStyle='rgba(90,60,30,.55)';c.lineWidth=1.8;c.strokeRect(x-13,y+24,11,12);}
    c.fillStyle='#e8b33c';c.fillRect(x-14,y-7,5,9);c.fillRect(x+9,y-7,5,9);};
  c.strokeStyle='#4a4238';c.lineWidth=2.6;
  c.beginPath();c.moveTo(152,142);c.quadraticCurveTo(302,172,454,138);c.stroke();
  shirt(198,150,'#f2ead8',true);
  shirt(268,158,'#c94f38',!v);       // diff: pocket gone
  shirt(338,154,'#7fb6d9',true);
  // towel with stripes
  c.fillStyle='#f6e7c8';c.fillRect(386,142,40,58);
  c.fillStyle='#3f7d6b';c.fillRect(386,152,40,6);c.fillRect(386,186,40,6);
  c.fillStyle='rgba(0,0,0,.12)';c.fillRect(414,142,12,58);
  c.fillStyle='#e8b33c';c.fillRect(390,135,5,9);c.fillRect(416,135,5,9);
  // socks (diff: one sock gone)
  const sock=(x,y,col)=>{c.fillStyle=col;c.fillRect(x,y,11,22);
    c.beginPath();c.ellipse(x+9,y+24,9,6,0,0,7);c.fill();
    c.fillStyle='rgba(255,255,255,.6)';c.fillRect(x,y,11,5);};
  sock(440,140,'#f2ead8');
  if(!v)sock(458,139,'#f2ead8');
  // second line: trousers + small dress
  c.strokeStyle='#4a4238';c.lineWidth=2.2;
  c.beginPath();c.moveTo(168,222);c.quadraticCurveTo(300,244,428,218);c.stroke();
  c.fillStyle='#31597f';c.fillRect(206,230,17,52);c.fillRect(228,231,17,52);c.fillRect(206,226,39,12);
  c.fillStyle='rgba(255,255,255,.3)';c.fillRect(210,242,4,36);
  c.fillStyle='#e86a9a';c.beginPath();c.moveTo(316,228);c.lineTo(344,228);c.lineTo(356,282);c.lineTo(304,282);c.closePath();c.fill();
  c.fillStyle='rgba(255,246,220,.8)';
  for(const[dx,dy]of[[-12,252],[8,262],[-2,274],[14,244]])circ(c,330+dx,dy,3),c.fill();
  c.fillStyle='#e8b33c';c.fillRect(212,219,5,9);c.fillRect(236,220,5,9);c.fillRect(324,221,5,9);
  // garden beds with dense vegetables (diff: tomatoes, flowers)
  const bed=(bx,seed)=>{
    shadow(c,bx+72,384,76,7,.22);
    c.fillStyle='#8a5a34';c.fillRect(bx,342,144,38);
    c.fillStyle='#6f4526';c.fillRect(bx,342,144,9);
    c.strokeStyle='rgba(0,0,0,.28)';c.lineWidth=2;line(c,bx,360,bx+144,360);line(c,bx,372,bx+144,372);
    for(let x=bx+12;x<bx+144;x+=24)line(c,x,342,x,380);
    const rnd=rng(seed);
    for(let i=0;i<6;i++){const x=bx+16+i*24;
      c.strokeStyle='#2e7d4f';c.lineWidth=3.2;c.lineCap='round';
      c.beginPath();c.moveTo(x,344);c.quadraticCurveTo(x-4,326,x,312-rnd()*10);c.stroke();
      for(let j=0;j<5;j++){const ly=338-j*7,sgn=j%2?1:-1;
        c.fillStyle=j%2?'#3da065':'#2e7d4f';
        c.beginPath();c.ellipse(x+sgn*9,ly,10,5,sgn*.6,0,7);c.fill();}}};
  bed(164,41);bed(326,97);
  const toms=v?[[188,330],[216,322],[244,332],[272,326]]:[[188,330],[216,322],[244,332],[272,326],[352,328],[420,324]];
  toms.forEach(([x,y])=>{c.fillStyle='#d63c2e';circ(c,x,y,6.4);c.fill();
    c.fillStyle='rgba(255,255,255,.55)';circ(c,x-2,y-2,2);c.fill();
    c.fillStyle='#2e7d4f';tri(c,x-4,y-6,x+4,y-6,x,y-10);c.fill();});
  // seed packets stuck in soil (diff: packet text)
  c.fillStyle='#f6ead2';rr(c,292,322,24,30,3);c.fill();
  c.strokeStyle='#b98a5e';c.lineWidth=1.8;c.strokeRect(292,322,24,30);
  txt(c,v?'ỚT':'CÀ',304,334,13,'#b03a2e');
  c.fillStyle='#d63c2e';circ(c,304,346,4.4);c.fill();
  // pots row with flowers (diff: flowers gone)
  plant(c,56,378,.95);plant(c,112,382,.82,'#3f6d8e');plant(c,150,386,.66,'#8e4a7d');
  if(!v)for(const[dx,dy,col]of[[0,-40,'#e86a9a'],[-18,-30,'#e8b33c'],[18,-31,'#e86a9a'],[-8,-48,'#f2ead8']]){
    c.fillStyle=col;for(let p=0;p<5;p++){const a=p*1.256;
      c.beginPath();c.ellipse(56+dx+Math.cos(a)*5,378+dy+Math.sin(a)*5,4.4,3,a,0,7);c.fill();}
    c.fillStyle='#e8b33c';circ(c,56+dx,378+dy,3);c.fill();}
  // gardener + watering can (diff: can stripe), tools, bucket (diff: handle)
  person(c,510,336,1.12,'#3f7d6b','#5a4a38','conical',{armL:[-26,14],armR:[18,20]});
  shadow(c,478,384,26,5,.22);
  c.fillStyle='#c94f38';rr(c,460,350,34,27,6);c.fill();
  if(!v){c.fillStyle='#f6ead2';c.fillRect(460,360,34,6);}
  c.strokeStyle='#a03a2a';c.lineWidth=6;c.lineCap='round';line(c,462,356,438,340);
  c.fillStyle='#8e2f24';c.beginPath();c.ellipse(435,338,8,5,-.7,0,7);c.fill();
  c.strokeStyle='rgba(90,160,210,.85)';c.lineWidth=2.6;
  for(let i=0;i<5;i++)line(c,432,342,414-i*5,366+i*3);
  c.strokeStyle='#8a5a34';c.lineWidth=4;line(c,492,398,492,362);
  c.fillStyle='#8d99a4';tri(c,484,362,500,362,492,344);c.fill();
  shadow(c,254,412,22,5,.2);
  c.fillStyle='#31597f';c.beginPath();c.moveTo(238,386);c.lineTo(270,386);c.lineTo(264,410);c.lineTo(244,410);c.closePath();c.fill();
  c.fillStyle='rgba(255,255,255,.3)';c.fillRect(238,386,32,5);
  if(!v){c.strokeStyle='rgba(60,40,20,.75)';c.lineWidth=3.4;
    c.beginPath();c.arc(254,386,15,Math.PI,0);c.stroke();}
  // Miu hiding among the right bed's leaves (bonus cat)
  catSit(c,282,296,.86,'#5b6670','#39424a');
  // coiled hose + hand tools in the foreground
  c.strokeStyle='#3f7d6b';c.lineWidth=5;
  circ(c,330,402,17);c.stroke();circ(c,330,402,10);c.stroke();
  c.strokeStyle='#8a5a34';c.lineWidth=4;line(c,392,408,420,388);
  c.fillStyle='#8d99a4';tri(c,420,388,434,380,428,396);c.fill();
  grain(c,4242,300,.04);
}

// ---------- Scene 4: Railway platform at dusk ----------
function railway(c,v){
  grad(c,0,0,PW,PH,[[0,'#37335c'],[0.42,'#6d5278'],[0.7,'#cf7a5c'],[1,'#8a4b3a']]);
  // moon (diff: crescent) + halo
  c.fillStyle='rgba(246,234,210,.22)';circ(c,494,56,38);c.fill();
  c.fillStyle='#f6ead2';circ(c,494,56,24);c.fill();
  c.fillStyle='rgba(200,180,150,.5)';
  circ(c,486,48,4.4);c.fill();circ(c,500,64,3.4);c.fill();circ(c,490,66,2.6);c.fill();
  if(v){c.fillStyle='#3e3a66';circ(c,507,48,21);c.fill();}
  // stars (diff: some faded) + a shooting star
  const stars=[[36,38],[84,76],[146,30],[206,62],[266,26],[326,70],[388,36],[56,116],[246,104],[418,92],[160,88],[356,118]];
  if(!v){c.strokeStyle='rgba(255,244,200,.4)';c.lineWidth=1.6;
    line(c,246,104,326,70);line(c,326,70,388,36);line(c,246,104,356,118);line(c,356,118,418,92);}
  c.fillStyle='rgba(255,244,200,.95)';
  (v?stars.slice(0,7):stars).forEach(([x,y],i)=>{circ(c,x,y,i%3?2.3:3.2);c.fill();
    if(i%3===0){c.strokeStyle='rgba(255,244,200,.7)';c.lineWidth=1.4;
      line(c,x-6,y,x+6,y);line(c,x,y-6,x,y+6);}});
  c.strokeStyle='rgba(255,244,200,.75)';c.lineWidth=2.2;c.lineCap='round';
  line(c,300,44,338,66);c.fillStyle='#fff4c8';circ(c,340,68,2.8);c.fill();
  c.fillStyle='rgba(120,90,140,.5)';
  for(const[cx,cy,cs]of[[120,52,1],[262,86,.75],[420,40,.6]]){
    for(const[dx,dy,r]of[[0,0,19],[21,4,14],[-21,5,13],[7,-8,13]]){circ(c,cx+dx*cs,cy+dy*cs,r*cs);c.fill();}}
  // layered mountains with ridge light
  c.fillStyle='#453b63';tri(c,-30,272,120,146,270,272);c.fill();
  c.fillStyle='#524672';tri(c,170,272,332,162,494,272);c.fill();
  c.fillStyle='#40365c';tri(c,396,272,512,178,590,272);c.fill();
  c.strokeStyle='rgba(246,200,150,.4)';c.lineWidth=2.4;
  line(c,120,146,196,214);line(c,332,162,412,228);
  // distant town lights in the valley
  const rndV=rng(64);c.fillStyle='rgba(255,220,150,.85)';
  for(let i=0;i<26;i++)c.fillRect(6+rndV()*548,246+rndV()*22,3.4,2.6);
  // station building: tiles, sign, posters, timetable
  grad(c,22,148,244,154,[[0,'#ecd8ae'],[1,'#c9ab7c']]);
  bricks(c,22,148,244,154,'rgba(140,100,55,.26)');
  c.fillStyle='#7a3b2e';tri(c,8,150,280,150,144,100);c.fill();
  c.strokeStyle='rgba(60,28,20,.5)';c.lineWidth=2;
  for(let i=0;i<7;i++)line(c,34+i*36,140,120+i*9,106);
  c.fillStyle='#5d2c22';c.fillRect(8,144,272,10);
  shadow(c,144,196,96,6,.16);
  c.fillStyle='#274b73';rr(c,58,158,172,34,7);c.fill();
  c.strokeStyle='#f5c86b';c.lineWidth=2.4;rr(c,63,163,162,24,5);c.stroke();
  txt(c,'GA SÀI GÒN',144,176,23,'#ffe9b8');
  // arched windows with curtains (diff: one curtain drawn / window dark)
  for(let i=0;i<3;i++){const x=44+i*74;
    const dark=v&&i===1;
    c.fillStyle=dark?'#5d4c3a':'#ffd76e';rr(c,x,206,46,58,17);c.fill();
    if(!dark){c.fillStyle='rgba(255,244,200,.75)';rr(c,x+5,212,14,46,7);c.fill();
      c.fillStyle='#b03a2e';c.fillRect(x,206,10,58);c.fillRect(x+36,206,10,58);
      c.fillStyle='rgba(0,0,0,.18)';for(let yy=214;yy<260;yy+=10){c.fillRect(x,yy,10,3);c.fillRect(x+36,yy,10,3);}}
    c.strokeStyle='#8a6a44';c.lineWidth=3.2;rr(c,x,206,46,58,17);c.stroke();
    line(c,x+23,206,x+23,264);}
  // clock (diff: minute hand)
  c.fillStyle='#f8f2e2';circ(c,144,126,18);c.fill();
  c.strokeStyle='#5d3a1e';c.lineWidth=3.4;circ(c,144,126,18);c.stroke();
  c.fillStyle='#5d3a1e';
  for(let i=0;i<12;i++){const a=i*Math.PI/6;circ(c,144+Math.sin(a)*13.6,126-Math.cos(a)*13.6,i%3?1.2:2);c.fill();}
  c.strokeStyle='#333';c.lineWidth=2.8;c.lineCap='round';
  line(c,144,126,144,114);line(c,144,126,v?135:154,v?133:132);
  // timetable + poster boards beside the door
  c.fillStyle='#f2ead8';rr(c,226,206,34,48,3);c.fill();
  c.strokeStyle='#8a6a44';c.lineWidth=2;c.strokeRect(226,206,34,48);
  c.fillStyle='#274b73';c.fillRect(226,206,34,11);
  txt(c,'SE',243,211.5,10,'#fff');
  c.strokeStyle='rgba(90,70,50,.65)';c.lineWidth=1.6;
  for(let y=224;y<250;y+=7)line(c,231,y,255,y);
  c.fillStyle='#c94f38';rr(c,28,206,12,48,3);c.fill();
  txt(c,'T',34,220,11,'#ffe9b8');txt(c,'À',34,234,11,'#ffe9b8');txt(c,'U',34,248,11,'#ffe9b8');
  // train: rivets, doors, roof gear, windows (diff: passenger hat)
  shadow(c,430,310,132,8,.26);
  grad(c,298,192,262,102,[[0,'#46779c'],[0.55,'#3f6d8e'],[1,'#2c4f68']]);
  rr(c,298,192,262,102,15);c.fill();
  c.fillStyle='#2c4f68';rr(c,298,184,262,16,8);c.fill();
  c.fillStyle='#5b7d94';for(const x of[330,398,466,522])c.fillRect(x,176,30,10);
  c.fillStyle='#d97b4a';c.fillRect(298,260,262,13);
  c.fillStyle='rgba(255,255,255,.3)';c.fillRect(298,260,262,3.4);
  c.fillStyle='rgba(20,35,50,.55)';
  for(let x=310;x<552;x+=16){circ(c,x,202,1.8);c.fill();circ(c,x,284,1.8);c.fill();}
  // door with window + handle
  c.strokeStyle='rgba(20,35,50,.6)';c.lineWidth=2.6;c.strokeRect(300,206,34,82);
  c.fillStyle='#ffe9b8';rr(c,306,214,22,30,5);c.fill();
  c.strokeStyle='#d8d2c2';c.lineWidth=3;line(c,328,252,328,266);
  for(let i=0;i<4;i++){const x=346+i*54;
    c.fillStyle='#ffe9b8';rr(c,x,212,42,38,7);c.fill();
    c.strokeStyle='rgba(20,35,50,.55)';c.lineWidth=2.6;rr(c,x,212,42,38,7);c.stroke();
    c.fillStyle='rgba(255,255,255,.5)';tri(c,x+5,246,x+17,216,x+25,216);c.lineTo(x+13,246);c.closePath();c.fill();
    if(i===2){c.fillStyle='#4a3a4a';circ(c,x+21,232,9.4);c.fill();
      c.beginPath();c.ellipse(x+21,252,13.6,8.4,0,Math.PI,0);c.fill();
      if(!v){c.fillStyle='#e8b33c';c.beginPath();c.ellipse(x+21,224,13,4.4,0,0,7);c.fill();
        c.beginPath();c.arc(x+21,224,7.6,Math.PI,0);c.fill();}}
    if(i===0){c.fillStyle='#7d4a6b';circ(c,x+21,234,8.6);c.fill();
      c.beginPath();c.ellipse(x+21,252,12.6,8,0,Math.PI,0);c.fill();}}
  txt(c,v?'SE5':'SE3',382,285,15,'#ffe9b8');
  txt(c,'SÀI GÒN — HÀ NỘI',472,285,12.5,'#cfe3ee','center','normal');
  // wheels + bogies (diff: hub colour)
  for(const bx of[352,492]){c.fillStyle='#26303a';rr(c,bx-44,290,88,16,6);c.fill();}
  for(const x of[330,378,470,518]){c.fillStyle='#1d242e';circ(c,x,302,16);c.fill();
    c.strokeStyle='#4a5560';c.lineWidth=2.6;circ(c,x,302,16);c.stroke();
    c.fillStyle=v?'#e8b33c':'#8d99a4';circ(c,x,302,5.6);c.fill();}
  // platform slabs, yellow line, puddle reflections
  grad(c,0,308,PW,112,[[0,'#a07c58'],[1,'#75573c']]);
  planks(c,0,308,PW,112,68,'rgba(70,45,25,.38)');
  line(c,0,342,PW,342);line(c,0,380,PW,380);
  c.fillStyle='#e8c86b';c.fillRect(0,308,PW,7);
  c.fillStyle='rgba(60,40,20,.5)';
  for(let x=8;x<PW;x+=26)c.fillRect(x,310.5,13,2.4);
  c.fillStyle='rgba(255,220,160,.2)';
  c.beginPath();c.ellipse(210,368,44,7,0,0,7);c.fill();
  c.beginPath();c.ellipse(452,396,56,8,0,0,7);c.fill();
  // bench with newspaper + Miu underneath (bonus cat)
  shadow(c,116,376,72,7,.24);
  c.fillStyle='#6b4a2a';c.fillRect(48,328,136,10);c.fillRect(48,304,136,9);
  c.fillRect(48,316,136,5);
  c.fillStyle='rgba(255,240,210,.28)';c.fillRect(48,328,136,3.4);
  c.fillStyle='#54381f';c.fillRect(58,338,10,32);c.fillRect(164,338,10,32);
  c.fillStyle='#f2ead8';rr(c,128,316,42,13,2);c.fill();
  c.strokeStyle='rgba(90,70,50,.6)';c.lineWidth=1.5;
  line(c,133,320,165,320);line(c,133,324.6,158,324.6);
  catSit(c,104,352,.9,'#e8e2d4','#b8ac96');
  // suitcases with stickers (diff: sticker gone)
  shadow(c,222,376,36,6,.22);
  c.fillStyle='#b03a2e';rr(c,196,330,44,40,7);c.fill();
  c.fillStyle='rgba(0,0,0,.16)';c.fillRect(228,330,12,40);
  c.strokeStyle='#5d3a1e';c.lineWidth=4;rr(c,209,317,19,15,5);c.stroke();
  c.strokeStyle='rgba(255,240,210,.5)';c.lineWidth=2.4;line(c,206,330,206,370);line(c,230,330,230,370);
  if(!v){c.fillStyle='#f6ead2';rr(c,212,342,17,13,2);c.fill();
    txt(c,'HN',220.5,348.5,10,'#b03a2e');}
  c.fillStyle='#31597f';rr(c,244,342,36,28,6);c.fill();
  c.fillStyle='rgba(255,255,255,.28)';c.fillRect(248,346,28,4);
  c.strokeStyle='#26303a';c.lineWidth=3.4;rr(c,255,332,14,11,4);c.stroke();
  // travelers + child with striped balloon (diff: stripe gone)
  person(c,308,350,1.12,'#c94f38','#33333d','cap',{bag:'#3f7d6b',armR:[20,16]});
  person(c,356,354,1.06,'#e8b33c','#4a3a55','hair',{bag:'#8e4a7d',armL:[-19,16]});
  person(c,428,366,.74,'#7fb6d9','#33333d',null,{armR:[18,-6]});
  c.strokeStyle='rgba(240,230,210,.85)';c.lineWidth=1.8;
  c.beginPath();c.moveTo(442,348);c.quadraticCurveTo(458,318,452,292);c.stroke();
  c.fillStyle='#e86a9a';c.beginPath();c.ellipse(452,272,17.6,21.6,0,0,7);c.fill();
  if(!v){c.save();c.beginPath();c.ellipse(452,272,17.6,21.6,0,0,7);c.clip();
    c.fillStyle='#f6ead2';c.fillRect(434,264,36,7);c.fillRect(434,280,36,7);c.restore();}
  c.fillStyle='rgba(255,255,255,.5)';c.beginPath();c.ellipse(445,263,5,8.4,-.4,0,7);c.fill();
  tri(c,448,293,456,293,452,299);c.fillStyle='#c94f78';c.fill();
  // lamp posts with hanging flower baskets (diff: one lamp out)
  for(const[x,on]of[[24,true],[536,!v]]){
    shadow(c,x,396,16,4,.22);
    c.strokeStyle='#2e2a3a';c.lineWidth=6.4;c.lineCap='round';line(c,x,394,x,240);
    c.lineWidth=4;line(c,x,262,x+(x<280?22:-22),250);
    if(on){c.fillStyle='rgba(255,220,130,.26)';circ(c,x,232,28);c.fill();}
    c.fillStyle=on?'#ffdf8a':'#6b6678';circ(c,x,232,11.4);c.fill();
    c.strokeStyle='#2e2a3a';c.lineWidth=2.6;circ(c,x,232,11.4);c.stroke();
    c.fillStyle='#2e2a3a';tri(c,x-13,224,x+13,224,x,212);c.fill();
    const bx=x+(x<280?22:-22);
    c.strokeStyle='#2e2a3a';c.lineWidth=2;line(c,bx,250,bx,260);
    plant(c,bx,262,.5,'#8e4a7d');}
  // pigeons pecking (diff: one flew off)
  const pigeon=(x,y,flip=1)=>{
    shadow(c,x,y+8,13,3.4,.2);
    c.fillStyle='#8d99a4';c.beginPath();c.ellipse(x,y,12,7.6,0,0,7);c.fill();
    c.fillStyle='#6d7d8a';c.beginPath();c.ellipse(x-2*flip,y-1,8,4.6,-.3*flip,0,7);c.fill();
    c.fillStyle='#5b8c7d';circ(c,x+10*flip,y-6,5.4);c.fill();
    c.fillStyle='#e8a33c';tri(c,x+15*flip,y-7,x+21*flip,y-5,x+15*flip,y-3);c.fill();
    c.fillStyle='#fff';circ(c,x+11.6*flip,y-7.4,1.5);c.fill();
    c.fillStyle='#26303a';circ(c,x+11.8*flip,y-7.4,.8);c.fill();
    c.strokeStyle='#c96a5a';c.lineWidth=1.8;line(c,x-3,y+7,x-3,y+11);line(c,x+3,y+7,x+3,y+11);};
  pigeon(196,398);pigeon(230,407,-1);pigeon(150,410);
  if(!v)pigeon(482,402);
  // signpost (diff: arrow flips)
  shadow(c,502,396,20,4,.2);
  c.strokeStyle='#4a3a28';c.lineWidth=6.4;c.lineCap='round';line(c,502,394,502,316);
  c.fillStyle='#f2ead8';rr(c,462,316,80,25,6);c.fill();
  c.strokeStyle='#8a6a44';c.lineWidth=2.2;rr(c,462,316,80,25,6);c.stroke();
  txt(c,v?'← HÀ NỘI':'HÀ NỘI →',502,329,14.5,'#5d3a1e');
  c.fillStyle='#274b73';rr(c,474,346,56,20,5);c.fill();
  txt(c,'SÂN 1',502,356,12,'#ffe9b8');
  // foreground rails + a luggage cart
  c.fillStyle='#4a3a2c';for(let x=6;x<PW;x+=44)c.fillRect(x,410,30,7);
  c.strokeStyle='#8d99a4';c.lineWidth=3.4;line(c,0,409,PW,409);line(c,0,418,PW,418);
  shadow(c,286,404,34,5,.22);
  c.strokeStyle='#5b6670';c.lineWidth=4;line(c,262,402,262,362);line(c,310,402,310,362);line(c,262,362,310,362);
  c.fillStyle='#39424a';circ(c,266,406,7);c.fill();circ(c,306,406,7);c.fill();
  c.fillStyle='#3f7d6b';rr(c,268,368,36,30,5);c.fill();
  c.fillStyle='rgba(255,255,255,.3)';c.fillRect(272,372,28,4);
  grain(c,999,320,.05);
}

export const SCENES=[
 {name:'Phở Stall at Dawn',sub:'The city wakes up hungry · find Miu the cat for +300',draw:phoStall,
  cat:[.875,.862,'Miu sitting by the crates'],
  diffs:[
   [.032,.405,'a window went dark'],[.314,.148,'one bird is missing'],[.405,.364,'the sign changed dish'],
   [.038,.677,'the hanging arrow flipped'],[.479,.505,'an awning stripe lost its dots'],[.466,.619,'a bulb went out'],
   [.721,.595,'the chili string vanished'],[.332,.605,'the ladle vanished'],[.905,.590,'the price went up'],
   [.600,.714,'a chopstick is missing'],[.721,.800,'the limes are gone'],[.298,.764,'the mirror is gone']]},
 {name:'The Tailor Shop',sub:'Áo dài, measured twice · Miu is asleep somewhere',draw:tailor,
  cat:[.536,.481,'Miu asleep on the fabric pile'],
  diffs:[
   [.325,.136,'the sign changed'],[.668,.138,'the clock tells another time'],[.668,.314,'the calendar flipped a day'],
   [.754,.245,'the poster lost its star'],[.170,.476,'a fabric roll lost its stripes'],[.825,.250,'the shutter closed'],
   [.768,.648,'a dress lost its hem dots'],[.363,.619,'the thread changed colour'],[.268,.767,'the fabric lost its dots'],
   [.529,.738,'a button changed colour'],[.636,.729,'the measuring tape is gone'],[.921,.381,'the hat lost its feather']]},
 {name:'Rooftop Garden',sub:'Tomatoes above the traffic · Miu watches from the parapet',draw:rooftop,
  cat:[.504,.705,'Miu sitting on the parapet'],
  diffs:[
   [.582,.219,'a cloud drifted away'],[.889,.600,'a kite bow is missing'],[.939,.069,'the beacon changed colour'],
   [.902,.357,'a tower window went dark'],[.218,.681,'the tank gauge dropped'],[.464,.448,'a shirt lost its pocket'],
   [.825,.345,'a sock is missing'],[.543,.781,'the seed packet changed'],[.714,.781,'two tomatoes vanished'],
   [.100,.812,'the flowers are gone'],[.454,.905,'the bucket lost its handle'],[.848,.857,'the watering can lost its stripe']]},
 {name:'The Evening Train',sub:'Ga Sài Gòn, last light · Miu waits by the bench',draw:railway,
  cat:[.186,.838,'Miu waiting by the bench'],
  diffs:[
   [.882,.133,'the moon became a crescent'],[.636,.240,'stars faded'],[.257,.300,'the station clock changed'],
   [.252,.560,'a window went dark'],[.848,.533,'the passenger lost her hat'],[.682,.679,'the train number changed'],
   [.657,.719,'the wheel hubs changed'],[.394,.831,'the suitcase lost its sticker'],[.807,.648,'the balloon lost its stripes'],
   [.957,.552,'a lamp went out'],[.861,.957,'a pigeon flew off'],[.896,.783,'the sign flipped']]},
];
