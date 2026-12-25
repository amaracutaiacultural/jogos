'use strict';
/* Visual dos 6 mapas (agente MAPAS). Lê só G.m/G.feat; anima em under/over.
 * Regra de ouro: chão calmo (pouco contraste) para a tinta dos jogadores aparecer. */
(()=>{
const TAU=Math.PI*2;
const prng=s=>()=>(s=(s*16807)%2147483647)/2147483647;
const cache=f=>{let c;return()=>c||(c=f());};
const P=(x,y)=>[(x+.5)*T,(y+.5)*T];
const poly=(g,q,fill,line)=>{g.beginPath();for(let i=0;i<q.length;i+=2)i?g.lineTo(q[i],q[i+1]):g.moveTo(q[i],q[i+1]);g.closePath();if(fill){g.fillStyle=fill;g.fill();}if(line){g.strokeStyle=line;g.lineWidth=2;g.stroke();}};
const dot=(g,x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,TAU);g.fill();};
const arc=(g,x,y,r,a,b,c,w)=>{g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.beginPath();g.arc(x,y,r,a,b);g.stroke();};
/* chão-base: cor lisa, manchas largas e fibras de papel */
function ground(seed,color,tones,n=240){const[c,g]=mk(W,H),r=prng(seed);g.fillStyle=color;g.fillRect(0,0,W,H);
 for(let i=0;i<n;i++){g.globalAlpha=.07+r()*.1;g.fillStyle=tones[i%tones.length];g.beginPath();g.ellipse(r()*W,r()*H,12+r()*60,8+r()*26,r()*3,0,TAU);g.fill();}
 g.globalAlpha=.12;for(let i=0;i<700;i++){const x=r()*W,y=r()*H;stroke(g,x,y,x+r()*10-5,y+r()*4-2,i%2?'#fff8e8':'#3a2c22',1);}g.globalAlpha=1;return[c,g,r];}
function vignette(g,c='rgba(20,10,30,.34)'){const v=g.createRadialGradient(W/2,H/2,H*.3,W/2,H/2,W*.66);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,c);g.fillStyle=v;g.fillRect(0,0,W,H);}
/* bloco de 64×84: os 20 px de cima são a altura */
const block=(draw,shadow=true)=>{const[c,g]=mk(T,T+20);g.translate(0,20);if(shadow)ell(g,34,58,28,8,'rgba(20,10,5,.3)',0);draw(g);return c;};
function border(body,top,trim,deco){return block(g=>{rr(g,1,-18,62,40,4,top,2);rr(g,1,20,62,42,3,body,2);deco(g,prng(17));stroke(g,4,21,60,21,trim,3);},false);}
const plinth=(g,c,top)=>{rr(g,6,30,52,32,4,c);rr(g,3,24,58,11,3,top);};
const set=(walls,softs)=>({wall:w=>walls[w],soft:k=>softs[k]});
/* aviso comum: contorno pulsante tracejado + etiqueta "!" */
function zone(ctx,x,y,w,h,now,color='#c8452f'){ctx.save();ctx.globalAlpha=.55+.45*Math.abs(Math.sin(now*7));ctx.setLineDash([16,10]);ctx.lineDashOffset=-now*30;
 ctx.strokeStyle=INK;ctx.lineWidth=8;ctx.strokeRect(x,y,w,h);ctx.strokeStyle=color;ctx.lineWidth=5;ctx.strokeRect(x,y,w,h);ctx.restore();}
function alert(ctx,x,y,now){ctx.save();ctx.translate(x,y+Math.sin(now*9)*3);poly(ctx,[0,-19,20,15,-20,15],'#f3c648',INK);ctx.fillStyle=INK;ctx.fillRect(-2.5,-8,5,13);dot(ctx,0,10,2.8,INK);ctx.restore();}
function arrow(ctx,x,y,dx,dy,c,s=11,w=5){ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(dy,dx));ctx.strokeStyle=c;ctx.lineWidth=w;ctx.lineCap=ctx.lineJoin='round';ctx.beginPath();ctx.moveTo(-s*.6,-s);ctx.lineTo(s*.5,0);ctx.lineTo(-s*.6,s);ctx.stroke();ctx.restore();}

/* ===================== Van Gogh ===================== */
{const base=APP.mapArt.gogh,floor=cache(()=>{const[c,g]=mk(W,H),r=prng(5);g.drawImage(base.floor(),0,0);
  /* marcas permanentes dos lugares onde o céu gira */
  for(const[x,y]of[[4,4],[10,6],[10,4],[4,6],[6,6],[8,4]]){const[px,py]=P(x,y);g.globalAlpha=.2;for(let i=0;i<9;i++){const a=r()*TAU;arc(g,px,py,42+r()*44,a,a+.9,i%2?'#dfe6f0':'#2f4c7c',3);}}g.globalAlpha=1;return c;});
 APP.mapArt.gogh={floor,wall:base.wall,soft:base.soft,
  under(ctx,G,now){const m=G.m;if(!m.c||m.ph==='idle')return;const[x,y]=P(...m.c),warn=m.ph==='warn',k=warn?1-m.left/2.2:1,spin=now*(warn?.8:2.6);
   ctx.save();ctx.globalAlpha=warn?.6+.35*Math.abs(Math.sin(now*7)):Math.min(.95,m.left);
   for(let i=0;i<22;i++){const r=34+(i%4)*17,a=spin*(1.2-(i%4)*.12)+i*.86;arc(ctx,x,y,r*k,a,a+1.1,['#2f4f8f','#6f93c8','#f2cf58','#e9e4d2'][i%4],i%4===3?4:7);}
   for(let i=0;i<5;i++){const a=spin+i*TAU/5;dot(ctx,x+Math.cos(a)*74*k,y+Math.sin(a)*74*k,6,'#f6d96a');dot(ctx,x+Math.cos(a)*74*k,y+Math.sin(a)*74*k,2.5,'#fff6d0');}
   ctx.restore();if(warn)zone(ctx,x-T*1.5+3,y-T*1.5+3,T*3-6,T*3-6,now,'#f2c94c');},
  /* sentido do giro e aviso ficam por cima dos blocos, para nunca sumirem */
  over(ctx,G,now){const m=G.m;if(!m.c||m.ph==='idle')return;const[x,y]=P(...m.c),warn=m.ph==='warn';
   ctx.save();ctx.globalAlpha=warn?.95:Math.min(.75,m.left);for(let i=0;i<4;i++){const t=(warn?0:now*2.2)+i*TAU/4-Math.PI/2,px=x+Math.cos(t)*T,py=y+Math.sin(t)*T;arrow(ctx,px,py,-Math.sin(t),Math.cos(t),INK,13,10);arrow(ctx,px,py,-Math.sin(t),Math.cos(t),'#f6d96a',13,5);}ctx.restore();
   if(warn)alert(ctx,x,y-T*.25,now);}};}

/* ===================== Leonardo ===================== */
function gear(g,x,y,r,a,fill,line=2.5){const q=[],n=Math.max(8,r/3|0);for(let i=0;i<n;i++){for(const[t,k]of[[0,1],[.3,1],[.45,.74],[.85,.74]]){const u=a+(i+t)*TAU/n;q.push(x+Math.cos(u)*r*k,y+Math.sin(u)*r*k);}}
 poly(g,q,fill,line?INK:null);dot(g,x,y,r*.28,'#5a4632');dot(g,x,y,r*.1,'#d9b866');}
{const floor=cache(()=>{const[c,g,r]=ground(21,'#bfa37c',['#d8c29a','#a88660','#c9ab7f']);
  g.globalAlpha=.2;for(let x=0;x<=W;x+=T*1.5)stroke(g,x,0,x+r()*8-4,H,'#5d4329',2);for(let y=0;y<=H;y+=T*1.5)stroke(g,0,y,W,y+r()*8-4,'#5d4329',2);
  g.globalAlpha=.2;const s='#4a2f1c';
  /* homem vitruviano reinterpretado: círculo, quadrado e braços de compasso */
  const cx=W/2,cy=H/2;arc(g,cx,cy,110,0,TAU,s,2.5);g.strokeStyle=s;g.strokeRect(cx-88,cy-74,176,176);for(let i=0;i<8;i++){const a=i*TAU/8+.2;stroke(g,cx,cy,cx+Math.cos(a)*110,cy+Math.sin(a)*110,s,1.5);}
  for(const[x,y,k]of[[140,110,1],[820,560,-1],[810,130,1],[150,580,-1]]){g.save();g.translate(x,y);g.scale(k,1);for(let i=0;i<6;i++){g.strokeStyle=s;g.lineWidth=2;g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(40,-50+i*6,90-i*9,-8+i*11);g.stroke();}arc(g,-18,26,24,0,TAU,s,2);for(let i=0;i<5;i++)stroke(g,-55,56+i*7,-55+30+r()*50,56+i*7,s,1.2);g.restore();}
  g.globalAlpha=1;
  /* esteira: trilhos de madeira e lona */
  const x0=T*3,y0=T*3,x1=T*12,y1=T*8,ring=(o,c2)=>{g.beginPath();g.roundRect(x0-o,y0-o,x1-x0+o*2,y1-y0+o*2,18+o);g.roundRect(x0+T+o,y0+T+o,x1-x0-T*2-o*2,y1-y0-T*2-o*2,Math.max(4,12-o));g.fillStyle=c2;g.fill('evenodd');};
  ring(4,'#4e3421');ring(1,'#8a6238');ring(-6,'#6d5a47');g.globalAlpha=.3;
  for(let x=x0+8;x<x1;x+=16){stroke(g,x,y0+8,x,y0+T-8,'#2b1d12',2);stroke(g,x,y1-T+8,x,y1-8,'#2b1d12',2);}for(let y=y0+T+8;y<y1-T;y+=16){stroke(g,x0+8,y,x0+T-8,y,'#2b1d12',2);stroke(g,x1-T+8,y,x1-8,y,'#2b1d12',2);}
  g.globalAlpha=1;vignette(g);return c;});
 const wood=(g,x,y,w,h,c='#9a6a38')=>{rr(g,x,y,w,h,4,c);stroke(g,x+5,y+h*.35,x+w-6,y+h*.3,'#6b4522',1.5);stroke(g,x+6,y+h*.68,x+w-5,y+h*.72,'#6b4522',1.5);};
 const walls={borda:border('#5d4b3d','#8d7660','#c8a455',(g,r)=>{for(const[x,y,w]of[[4,24,26],[34,24,24],[4,43,16],[24,43,34]])rr(g,x,y,w,15,3,'#6c584a',1.5);gear(g,20+r()*18,2,13,.3,'#b9954f',2);}),
  estante:block(g=>{wood(g,5,-10,54,72,'#82532a');for(const y of[6,28,50]){rr(g,9,y-13,46,16,2,'#3c2616',1.5);}for(const[x,y,c,h]of[[13,6,'#9b3b2e',14],[20,6,'#d8c7a0',12],[26,6,'#3f5d52',15],[44,6,'#c9a24a',10]])rr(g,x,y-h+2,6,h,1,c,1.5);for(let i=0;i<3;i++){ell(g,18+i*13,26,6,6,'#efe3c2',2);ell(g,18+i*13,26,2,2,'#8a6a40',0);}gear(g,32,46,9,.2,'#c9a24a',1.5);rr(g,2,-16,60,10,3,'#a97442');}),
  engrenagem:block(g=>{plinth(g,'#7d6b5c','#a39180');rr(g,27,6,10,20,2,'#5a4632');gear(g,30,4,24,.12,'#c19a4e');gear(g,48,24,12,.5,'#a8813c',2);stroke(g,30,4,44,-10,INK,2);})};
 const softs=[
  block(g=>{path(g,[12,4, 4,32, 14,58, 32,64, 50,58, 60,32, 52,4],'#a3703c');ell(g,32,4,20,8,'#c28f55');ell(g,32,4,14,5,'#7b522b',1.5);for(const y of[16,46]){stroke(g,9,y,55,y,'#4a3a2a',5);}for(const x of[22,32,42])stroke(g,x,13,x+(x-32)*.2,58,'#6b4522',1.5);}),
  block(g=>{wood(g,7,8,50,52);rr(g,7,-2,50,16,4,'#b8834a');gear(g,24,34,12,.2,'#c9a24a',2);gear(g,42,44,9,.6,'#9c9c96',2);gear(g,40,4,8,0,'#c9a24a',1.5);}),
  block(g=>{/* máquina voadora em miniatura */plinth(g,'#8a6238','#a97a48');stroke(g,32,28,32,2,'#5d3718',4);path(g,[32,4, 14,-18, -2,6, 8,4, 14,12, 20,6, 32,12],'#eee2c2',2.5);path(g,[32,4, 50,-18, 66,6, 56,4, 50,12, 44,6, 32,12],'#eee2c2',2.5);for(const s of[-1,1]){stroke(g,32,4,32+s*20,-10,'#7a5530',2);stroke(g,32,7,32+s*26,3,'#7a5530',2);}ell(g,32,14,6,10,'#9b3b2e',2);}),
  block(g=>{for(const[y,c,w]of[[46,'#8c3b30',50],[33,'#3f5d52',46],[20,'#b08a3e',42]]){rr(g,32-w/2,y,w,15,3,c);rr(g,36-w/2,y+3,w-6,8,2,'#efe3c2',1.5);}rr(g,16,8,32,12,6,'#efe3c2');ell(g,16,14,4,6,'#d8c7a0',2);stroke(g,44,8,56,-14,'#8a5a32',3);path(g,[56,-14, 60,-6, 50,-6],'#f1e6cc',1.5);})];
 APP.mapArt.leonardo={floor,...set(walls,softs),
  under(ctx,G,now){const m=G.m;if(!m.belt)return;const warn=m.ph==='warn',n=m.belt.length;
   ctx.save();ctx.globalAlpha=warn?.35+.55*Math.abs(Math.sin(now*8)):.5;const u=warn?0:(now*1.7)%1;
   for(let i=0;i<n;i++){const[x,y]=m.belt[i],next=m.belt[(i+m.s+n)%n],dx=next[0]-x,dy=next[1]-y,[px,py]=P(x,y);
    arrow(ctx,px+dx*(u-.5)*T,py+dy*(u-.5)*T,warn?-dx:dx,warn?-dy:dy,warn?'#f3c648':'#efe0bd',10,warn?6:4);}
   ctx.restore();
   let a=now*1.6*m.s;if(warn)a=Math.sin(now*22)*.12;
   for(const[x,y]of[[3,3],[11,3],[11,7],[3,7]]){const[px,py]=P(x,y);ctx.globalAlpha=.8;gear(ctx,px+(x===3?-30:30),py+(y===3?-30:30),18,a,'#c19a4e',2);ctx.globalAlpha=1;}
   if(warn){zone(ctx,T*3+2,T*3+2,T*9-4,T*5-4,now,'#f3c648');alert(ctx,W/2,T*3+4,now);}}};}

/* ===================== Monet ===================== */
{const floor=cache(()=>{const[c,g,r]=ground(31,'#96a57c',['#b7bf94','#7d9474','#a9a0b8','#c9c19a']);
  /* pinceladas curtas, impressionistas, bem apagadas */
  g.globalAlpha=.3;for(let i=0;i<900;i++){const x=r()*W,y=r()*H;stroke(g,x,y,x+5+r()*6,y-3+r()*6,['#c3cc9d','#6f8663','#b8a9c4','#d9cfa6','#8aa08c'][i%5],4);}
  g.globalAlpha=1;
  /* caminho de cascalho no meio */
  g.globalAlpha=.4;g.fillStyle='#cdbf9e';g.fillRect(T,T*5,W-T*2,T);for(let i=0;i<260;i++)dot(g,T+r()*(W-T*2),T*5+4+r()*(T-8),1+r()*2.5,i%2?'#e6dcc0':'#9a8a6c');g.globalAlpha=1;
  for(const y of[3,7]){const py=y*T;rr(g,T-6,py-3,W-T*2+12,T+6,22,'#6d7a5a',0);rr(g,T,py+3,W-T*2,T-6,18,'#6f91a8',0);
   g.globalAlpha=.45;for(let i=0;i<240;i++){const x=T+8+r()*(W-T*2-30),yy=py+9+r()*(T-18);stroke(g,x,yy,x+7+r()*12,yy,['#8fb0bf','#5b7798','#9a93b8','#a9c4b4'][i%4],3.5);}g.globalAlpha=1;
   for(const x of[1.6,5.5,9.4,12.8]){const px=(x+r()*.4)*T,yy=py+22+r()*20;g.globalAlpha=.85;ell(g,px,yy,13,7,'#62845a',1.5);path(g,[px,yy, px+14,yy-5, px+14,yy+3],'#6f91a8',0);if(r()<.6){for(let k=0;k<5;k++)ell(g,px-3+Math.cos(k*1.26)*4,yy-2+Math.sin(k*1.26)*2.5,4,2.6,'#e3b9c6',0,k*1.26);dot(g,px-3,yy-2,2,'#f0d77a');}g.globalAlpha=1;}
   for(const x of[3,7,11]){const bx=x*T;rr(g,bx-2,py-9,T+4,T+18,8,'#7e6a50',2);for(let k=0;k<5;k++)rr(g,bx+2,py-6+k*15.4,T-4,13,2,k%2?'#a89270':'#b29c78',1.5);
    for(const s of[bx-1,bx+T-6]){rr(g,s,py-12,7,T+24,3,'#4f7a63',2);for(const yy of[py-12,py+T/2-4,py+T+4])ell(g,s+3.5,yy+3,5,5,'#5f8f74',2);}}}
  vignette(g,'rgba(40,40,80,.3)');return c;});
 const bush=(g,x,y,r,cols,seed)=>{const q=prng(seed);ell(g,x,y,r,r*.85,cols[0]);for(let i=0;i<34;i++){const a=q()*TAU,d=q()*r*.8;stroke(g,x+Math.cos(a)*d,y+Math.sin(a)*d*.8,x+Math.cos(a)*d+4,y+Math.sin(a)*d*.8-3,cols[1+i%(cols.length-1)],4);}};
 const walls={borda:border('#47604a','#5f7d5a','#8da06a',(g,r)=>{for(let i=0;i<46;i++){const x=6+r()*50,y=-13+r()*68;stroke(g,x,y,x+5,y-3,['#7fa06a','#3f5a44','#b7a7cc','#d9b4c0'][i%7<5?i%2:2+i%2],4);}}),
  arbusto:block(g=>{bush(g,32,26,29,['#56774f','#7c9d66','#416047','#e2b7c7','#c9bbe0'],4);bush(g,30,4,19,['#628458','#8fae72','#416047','#f0e2b0'],9);rr(g,14,46,36,16,4,'#8a7a66');}),
  vasopedra:block(g=>{plinth(g,'#9d9787','#bdb6a3');path(g,[18,26, 14,6, 32,8, 50,6, 46,26],'#b0a996');ell(g,32,6,20,6,'#c8c1ad');bush(g,32,-6,16,['#5c7d53','#86a56c','#e8c4d0','#f2e6b8'],6);})};
 const softs=[
  block(g=>{path(g,[14,28, 18,62, 32,62, 46,62, 50,28],'#b9704c');rr(g,10,22,44,11,3,'#cc8560');bush(g,32,8,19,['#5f7f52','#8aa86a','#e7b7c4','#f4e3a0','#b9a7d8'],12);}),
  block(g=>{/* monte de feno */path(g,[6,58, 6,26, 24,4, 32,-12, 40,4, 58,26, 58,58, 32,66, 6,58],'#c9a95c');for(let i=0;i<26;i++){const q=prng(i*7+3),x=12+q()*40,y=8+q()*48;stroke(g,x,y,x+(x-32)*.12,y+9,i%2?'#e6cd84':'#9c7f43',2.5);}stroke(g,9,32,55,32,'#8a6a38',3);}),
  block(g=>{rr(g,9,24,46,38,10,'#a77a45');for(let y=30;y<60;y+=9)for(let x=14;x<52;x+=10)rr(g,x+(y%2)*4,y,8,6,2,'#c2975c',1);g.strokeStyle=INK;g.lineWidth=7;g.beginPath();g.arc(32,24,18,Math.PI,0);g.stroke();g.strokeStyle='#8a6236';g.lineWidth=4;g.stroke();bush(g,32,21,13,['#74955f','#a4bd7c','#d9a3b8','#fff0c8'],21);}),
  block(g=>{stroke(g,16,62,30,-10,'#7a4a24',5);stroke(g,48,62,34,-10,'#7a4a24',5);rr(g,6,-8,52,44,3,'#eee4ca');rr(g,10,-4,44,36,2,'#7f9fb4',0);const q=prng(8);for(let i=0;i<30;i++){const x=13+q()*34,y=q()*26;stroke(g,x,y,x+6,y,['#a9c4b4','#5f7d96','#a398bd','#86a070'][i%4],3);}for(const[x,y]of[[22,18],[40,10],[42,24]]){ell(g,x,y,6,3,'#6f9060',0);dot(g,x,y-2,2.5,'#eec3d0');}rr(g,8,36,48,6,2,'#8a562a',2);})];
 APP.mapArt.monet={floor,...set(walls,softs),
  under(ctx,G,now){const m=G.m;if(!m.streams)return;const warn=m.ph==='warn';ctx.save();
   for(const y of m.streams){const s=m.s*(y===3?1:-1),py=(y+.5)*T;
    ctx.globalAlpha=warn?.25:.5;for(let i=0;i<22;i++){let x=((i*137+now*58*s*(warn?.25:1))%(W-T*2)+(W-T*2))%(W-T*2)+T;if(m.bridges.some(b=>x>b*T-18&&x<(b+1)*T+4))continue;const yy=py-20+(i*29)%40+Math.sin(now*2+i)*2;stroke(ctx,x,yy,x+13,yy,'#dbe9e8',2.5);}
    ctx.globalAlpha=warn?.5+.5*Math.abs(Math.sin(now*8)):.55;for(const x of[1,5,9,13])arrow(ctx,(x+.5)*T,py,warn?-s:s,0,warn?'#f3c648':'#eef3ea',11,warn?6:4);
    ctx.globalAlpha=1;if(warn){zone(ctx,T+2,y*T+2,W-T*2-4,T-4,now,'#f3c648');alert(ctx,W/2+((y===3)?-T*2:T*2),y*T-4,now);}}
   ctx.restore();}};}

/* ===================== Dalí ===================== */
const PCOL=[['#c8553d','#3f7f8c'],['#d9a441','#7a5a8e']];
{const floor=cache(()=>{const[c,g,r]=ground(41,'#c49a68',['#dcb67f','#ad7f55','#c98f62'],180);
  const sky=g.createLinearGradient(0,0,0,H*.55);sky.addColorStop(0,'rgba(84,116,140,.6)');sky.addColorStop(1,'rgba(84,116,140,0)');g.fillStyle=sky;g.fillRect(0,0,W,H*.55);
  /* sombras compridas de coisas que não estão lá, e rachaduras */
  g.fillStyle='rgba(70,40,40,.13)';for(const[x,y,l]of[[150,180,230],[610,120,190],[420,560,260],[760,430,150],[80,470,170]]){poly(g,[x,y,x+16,y-6,x+l,y+l*.34,x+l-20,y+l*.38],g.fillStyle);dot(g,x+l,y+l*.36,15,g.fillStyle);g.fillStyle='rgba(70,40,40,.13)';}
  g.globalAlpha=.17;for(let i=0;i<34;i++){let x=r()*W,y=H*.2+r()*H*.8;for(let k=0;k<4;k++){const nx=x+r()*40-12,ny=y+r()*24-12;stroke(g,x,y,nx,ny,'#5a3424',2);x=nx;y=ny;}}g.globalAlpha=1;vignette(g,'rgba(60,20,40,.34)');return c;});
 const melt=(g,x,y,r,fill)=>{path(g,[x-r,y, x-r,y-r, x,y-r, x+r,y-r, x+r,y-2, x+r*.9,y+r*.5, x+r*.55,y+r*.55, x+r*.5,y+r*1.7, x+r*.15,y+r*1.5, x-r*.1,y+r*.7, x-r,y+r*.7, x-r,y],fill,2.5);arc(g,x,y-r*.1,r*.68,0,TAU,'#b8923f',2);for(let i=0;i<8;i++){const a=i*TAU/8;dot(g,x+Math.cos(a)*r*.52,y-r*.1+Math.sin(a)*r*.52,1.2,INK);}stroke(g,x,y-r*.1,x+1,y-r*.55,INK,2.5);stroke(g,x,y-r*.1,x+r*.38,y+r*.12,INK,2);};
 const walls={borda:border('#5b3b3a','#8a5c49','#d2a457',(g,r)=>{for(let i=0;i<5;i++){const x=8+r()*44,y=-8+r()*60;stroke(g,x,y,x+r()*14-7,y+10,'#3f2828',2);}ell(g,44,4,9,6,'#c99a68',1.5);}),
  comoda:block(g=>{path(g,[10,62, 4,20, 14,-10, 32,-14, 50,-10, 60,20, 54,62],'#8c5a36');for(const[y,x]of[[-4,0],[16,6],[38,-3]]){rr(g,13+x,y,38,17,3,'#b0764a');ell(g,32+x,y+8,3,3,'#e9c46a',1.5);}rr(g,19,16,38,17,3,'#4a2c22',1.5);rr(g,22,20,38,15,3,'#b0764a');ell(g,41,27,3,3,'#e9c46a',1.5);}),
  pedestal:block(g=>{plinth(g,'#a8957c','#c4b197');ell(g,32,4,17,22,'#efe6d2');path(g,[24,-6, 30,2, 27,8, 36,14, 34,22],null,2,false);ell(g,39,-4,4,7,'#fff8e8',0);stroke(g,50,24,56,-10,'#5a4632',3);path(g,[50,-8, 56,-22, 62,-8],'#d9a441',2);})};
 const softs=[
  block(g=>{rr(g,9,26,46,36,3,'#9a6b45');rr(g,6,20,52,11,3,'#b9875a');melt(g,30,14,19,'#efe3c2');}),
  block(g=>{melt(g,34,22,22,'#d8c58e');stroke(g,12,62,20,20,'#6b4a2c',5);stroke(g,20,20,8,14,'#6b4a2c',4);stroke(g,20,20,28,12,'#6b4a2c',4);}),
  block(g=>{/* ovo com perninhas */for(const x of[22,42]){stroke(g,x,44,x+(x-32)*.5,62,INK,2.5);}ell(g,32,26,20,25,'#f0e7d0');path(g,[13,24, 24,30, 29,22, 37,31, 43,23, 51,28],null,2.5,false);ell(g,32,12,9,6,'#fff',2);dot(g,32,12,3.5,'#3f7f8c');}),
  block(g=>{/* elefante-caixa de pernas longas */for(const x of[14,24,40,50])path(g,[x,24, x+(x<32?-6:6),44, x+(x<32?-2:2),62],null,3,false);rr(g,12,2,40,24,10,'#9c8a96');ell(g,13,10,9,11,'#ab99a6');path(g,[8,14, -2,30, 6,40],null,4,false);dot(g,11,7,2,INK);rr(g,24,-12,18,16,2,'#c8553d');path(g,[22,-12, 33,-22, 44,-12],'#d9a441',2);})];
 function portal(ctx,x,y,col,now,warn){const[px,py]=P(x,y);ctx.save();ctx.translate(px,py);
  ell(ctx,0,4,33,27,'#d9b06a',3);ell(ctx,0,4,26,20,'#2c2340',2);ctx.globalAlpha=.9;
  for(let i=0;i<4;i++){const a=now*(warn?9:2.4)+i*TAU/4;arc(ctx,0,4,6+i*4.6,a,a+2.3,i%2?'#efe6d2':col,3.5);}ctx.globalAlpha=1;
  arc(ctx,0,4,30,0,TAU,col,6);ctx.restore();}
 APP.mapArt.dali={floor,...set(walls,softs),
  under(ctx,G,now){const m=G.m;if(m.cd===undefined)return;const warn=m.ph==='warn';
   /* relógio derretido desenhado no chão (decorativo; a contagem fica no alto, em over) */
   ctx.save();ctx.globalAlpha=.3;melt(ctx,W/2,T*5.5-8,46,'#e8d9ae');ctx.restore();
   for(const f of G.feat){if(f.t!=='portal')continue;const c=PCOL[m.s][m.s===0?(f.i/2|0):f.i%2];portal(ctx,f.x,f.y,c,now,warn);}
   /* fios pontilhados ligando cada par (e o par novo piscando no aviso) */
   const link=(s,a)=>{const pr=s===0?[[0,1],[2,3]]:[[0,2],[1,3]];ctx.save();ctx.setLineDash([3,13]);ctx.lineCap='round';ctx.lineWidth=5;ctx.globalAlpha=a;pr.forEach(([i,j],n)=>{const p=G.feat.find(f=>f.i===i),q=G.feat.find(f=>f.i===j);if(!p||!q)return;ctx.strokeStyle=PCOL[s][n];ctx.beginPath();ctx.moveTo(...P(p.x,p.y));ctx.lineTo(...P(q.x,q.y));ctx.lineDashOffset=-now*22;ctx.stroke();});ctx.restore();};
   if(warn){link(1-m.s,.4+.6*Math.abs(Math.sin(now*8)));for(const f of G.feat){const[px,py]=P(f.x,f.y);zone(ctx,px-30,py-30,60,60,now,'#f3c648');}}else link(m.s,.3);},
  /* relógio-contador na moldura de cima: a fatia vermelha é o tempo até os pares trocarem */
  over(ctx,G,now){const m=G.m;if(m.cd===undefined)return;const warn=m.ph==='warn',cx=W/2,cy=T*.9,k=warn?1:1-m.left/m.full;
   ctx.save();melt(ctx,cx,cy,30,warn&&(now*6|0)%2?'#f3c648':'#efe3c2');ctx.fillStyle='rgba(200,85,61,.6)';ctx.beginPath();ctx.moveTo(cx,cy-3);ctx.arc(cx,cy-3,19,-Math.PI/2,-Math.PI/2+TAU*k);ctx.fill();ctx.restore();
   if(warn)alert(ctx,cx+52,cy,now);}};}

/* ===================== Maracutaia Cultural ===================== */
const DR=T*1.46;
const vinyl=(label)=>{const s=Math.ceil(DR*2)+4,[c,g]=mk(s,s),m=s/2;dot(g,m,m,DR,'#3a3540');for(let r=DR-6;r>36;r-=5)arc(g,m,m,r,0,TAU,r%10<5?'#4a4452':'#2d2933',2);
 for(const a of[.3,3.45]){g.fillStyle='rgba(255,245,220,.1)';g.beginPath();g.moveTo(m,m);g.arc(m,m,DR-4,a,a+.55);g.fill();}
 dot(g,m,m,36,label);arc(g,m,m,36,0,TAU,INK,2.5);g.font='13px "Permanent Marker",fantasy';g.textAlign='center';g.fillStyle='#f6ead2';g.fillText('MARACUTAIA',m,m-15);g.fillText('lado A',m,m+25);
 for(let i=0;i<8;i++){const a=i*TAU/8;dot(g,m+Math.cos(a)*(DR-12),m+Math.sin(a)*(DR-12),3,i?'#8d8696':'#f3c648');}return c;};
{const discs=[cache(()=>vinyl('#a9503f')),cache(()=>vinyl('#3f6f78'))],ang=[0,0];
 const floor=cache(()=>{const[c,g,r]=ground(51,'#a7a096',['#bdb6aa','#8f887f','#b0a08c']);
  g.globalAlpha=.2;for(let x=0;x<W;x+=T*3)stroke(g,x,0,x,H,'#4a443c',2);for(let y=0;y<H;y+=T*3)stroke(g,0,y,W,y,'#4a443c',2);g.globalAlpha=1;
  /* piscina desativada: azulejos, degrau e escada */
  const x=T*5+6,y=T*3+14,w=T*5-12,h=T*4-20;rr(g,x-12,y-12,w+24,h+24,26,'#d5cdbb',2.5);rr(g,x,y,w,h,18,'#8fb0b0',2);
  g.save();g.beginPath();g.roundRect(x,y,w,h,18);g.clip();g.fillStyle='rgba(30,60,70,.22)';g.fillRect(x,y,w,16);g.fillRect(x,y,12,h);
  g.globalAlpha=.3;for(let i=x+18;i<x+w;i+=24)stroke(g,i,y,i,y+h,'#e8f0ec',2);for(let j=y+18;j<y+h;j+=24)stroke(g,x,j,x+w,j,'#e8f0ec',2);
  for(let i=0;i<40;i++){g.fillStyle=i%3?'rgba(190,215,210,.6)':'rgba(70,110,120,.5)';g.fillRect(x+18+24*(r()*12|0),y+18+24*(r()*8|0),22,22);}
  g.globalAlpha=.5;for(let i=0;i<14;i++){const lx=x+30+r()*(w-60),ly=y+30+r()*(h-50);ell(g,lx,ly,7,3,i%2?'#a98c4f':'#7d8a50',1,r()*3);}g.restore();g.globalAlpha=1;
  for(const ox of[0,22]){g.strokeStyle='#e7e2d4';g.lineWidth=5;g.beginPath();g.arc(x+w-46+ox,y-2,9,Math.PI,0);g.lineTo(x+w-37+ox,y+30);g.stroke();}for(const j of[10,22])stroke(g,x+w-55,y+j,x+w-15,y+j,'#c9c3b4',4);
  /* fita crepe e pingos de oficina coletiva */
  for(let i=0;i<14;i++){g.save();g.translate(T+r()*(W-T*2),T+r()*(H-T*2));g.rotate(r()*3);g.globalAlpha=.3;g.fillStyle='#e3d3a0';g.fillRect(-26,-5,52,10);g.restore();}
  g.globalAlpha=.3;for(let i=0;i<120;i++)dot(g,r()*W,r()*H,1+r()*3,['#c8553d','#3f6f8c','#d9a441','#5f7f52','#efe6d2'][i%5]);g.globalAlpha=1;
  for(const[dx,dy]of[[4,4],[10,6]]){const[px,py]=P(dx,dy);dot(g,px+5,py+7,DR+10,'rgba(30,15,20,.28)');dot(g,px,py,DR+9,'#8a6a48');arc(g,px,py,DR+9,0,TAU,INK,2.5);}
  vignette(g);return c;});
 const walls={borda:border('#7a4638','#9a5c48','#d9c49a',(g,r)=>{for(const[x,y,w]of[[3,24,28],[34,24,27],[3,43,14],[20,43,30]])rr(g,x,y,w,16,2,'#8c5140',1.5);rr(g,12,-10,26,26,1,'#e9dfc4',1.5);dot(g,22,0,7,'#3f6f8c');stroke(g,16,11,34,9,'#c8553d',4);}),
  escultura:block(g=>{plinth(g,'#8c847a','#b0a89c');path(g,[22,26, 6,8, 14,-12, 32,-16, 54,-12, 54,6, 42,8, 36,14, 46,26],'#e9e2d3');ell(g,31,-1,9,10,'#8c847a');path(g,[18,-8, 30,-14, 46,-9],null,2,false);}),
  bancada:block(g=>{rr(g,5,22,54,40,3,'#6c4a2e');rr(g,2,12,60,16,4,'#a97a48');for(const[x,c]of[[12,'#c8553d'],[29,'#3f6f8c'],[46,'#d9a441']]){rr(g,x-7,-2,14,22,3,'#d9d6cc',2);rr(g,x-7,5,14,8,1,c,0);ell(g,x,-2,7,3,c,1.5);}stroke(g,14,38,50,36,'#c8553d',4);stroke(g,16,48,46,50,'#efe6d2',3);}),
  eixo:block(g=>{/* escultura no eixo do disco */ell(g,32,44,18,10,'#c9c3b4');stroke(g,32,42,32,6,'#c9a24a',7);ell(g,32,2,17,17,'#e9e2d3');ell(g,37,-2,7,8,'#3a3540');path(g,[16,6, 8,-16, 30,-14],'#c8553d',2.5);},false)};
 const softs=[
  block(g=>{stroke(g,14,62,30,-12,'#7a4a24',6);stroke(g,50,62,34,-12,'#7a4a24',6);rr(g,6,-8,52,46,3,'#f0e8d2');rr(g,11,-3,22,24,0,'#c8553d',0);rr(g,35,-3,18,14,0,'#d9a441',0);ell(g,42,24,11,9,'#3f6f8c',1.5);stroke(g,13,30,30,26,INK,3);rr(g,8,38,48,6,2,'#8a562a',2);}),
  block(g=>{/* caixote de discos */for(const[x,c]of[[11,'#c8553d'],[20,'#3f6f8c'],[29,'#d9a441'],[38,'#5f7f52']]){rr(g,x,-2,17,34,2,c,2);}ell(g,44,8,12,12,'#3a3540',2);dot(g,44,8,4,'#d9a441');rr(g,6,26,52,36,4,'#b08250');rr(g,12,32,40,8,3,'#7b5530',1.5);stroke(g,9,50,55,50,'#7b5530',2.5);}),
  block(g=>{plinth(g,'#b7afa2','#d2cabd');path(g,[18,26, 16,4, 24,-14, 40,-16, 50,-4, 42,4, 46,26],'#efe9db');path(g,[40,-6, 56,-2, 42,4],'#efe9db',2.5);dot(g,35,-7,2.5,INK);path(g,[20,8, 30,14, 24,24],null,2,false);}),
  block(g=>{for(const[x,y,c,h]of[[6,30,'#c8553d',30],[36,26,'#3f6f8c',34],[20,40,'#d9a441',24]]){rr(g,x,y,22,h,4,'#cfcac0');rr(g,x,y+8,22,h*.45,1,c,0);ell(g,x+11,y,11,4,c,2);}stroke(g,42,26,54,-6,'#8a5a32',3);path(g,[52,-8, 58,-16, 60,-4],'#5f7f52',1.5);})];
 APP.mapArt.maracutaia={floor,...set(walls,softs),
  under(ctx,G,now){const m=G.m;if(!m.discs)return;const warn=m.ph==='warn';
   m.discs.forEach((D,i)=>{const[x,y]=P(D.x,D.y),target=m.steps*D.s*Math.PI/4;if(Math.abs(target-ang[i])>2)ang[i]=target;ang[i]+=(target-ang[i])*.22;
    const img=discs[i]();ctx.save();ctx.translate(x,y);ctx.rotate(ang[i]+(warn?Math.sin(now*28)*.035:0));ctx.globalAlpha=.78;ctx.drawImage(img,-img.width/2,-img.height/2);ctx.restore();
    /* braço da agulha: descansa fora, desce no aviso */
    const bx=x+(D.s>0?1:-1)*DR*.98,by=y-DR*.9,on=m.ph!=='idle',ex=on?x+(D.s>0?1:-1)*DR*.62:bx+(D.s>0?1:-1)*10,ey=on?y-DR*.42:by+DR*.8;
    stroke(ctx,bx,by,ex,ey,INK,9);stroke(ctx,bx,by,ex,ey,'#d9d4c6',5);ell(ctx,bx,by,11,11,'#8a8490',2.5);rr(ctx,ex-7,ey-7,14,14,3,'#c8553d',2);
    for(let k=0;k<4;k++){const a=k*Math.PI/2+Math.PI/4*(D.s>0?1:1);const r=DR+9;ctx.save();ctx.globalAlpha=on?1:.45;arrow(ctx,x+Math.cos(a)*r,y+Math.sin(a)*r,-Math.sin(a)*D.s,Math.cos(a)*D.s,warn?'#f3c648':'#efe6d2',9,warn?6:4);ctx.restore();}
    if(warn){ctx.save();ctx.globalAlpha=.5+.5*Math.abs(Math.sin(now*7));ctx.setLineDash([16,10]);ctx.lineDashOffset=-now*40*D.s;arc(ctx,x,y,DR+3,0,TAU,'#f3c648',7);ctx.restore();alert(ctx,x,y-DR-2,now);}});}};}

/* ===================== Gráfica Experimental ===================== */
{const floor=cache(()=>{const[c,g,r]=ground(61,'#c9c2b0',['#ded8c8','#b3ac9c','#c5b7a4']);
  /* provas de impressão: retículas, faixas de cor e marcas de registro */
  g.globalAlpha=.15;for(const[x,y,col]of[[190,520,'#c8452f'],[760,190,'#2f5f8c'],[520,360,'#d9a62f']])for(let i=0;i<11;i++)for(let j=0;j<9;j++)dot(g,x+i*15-80,y+j*15-60,Math.max(1,6-Math.hypot(i-5,j-4)),col);
  g.globalAlpha=.2;for(const[x,y,a]of[[300,150,-.2],[650,540,.15]]){g.save();g.translate(x,y);g.rotate(a);g.fillStyle=INK;g.font='92px "Permanent Marker",fantasy';g.textAlign='center';g.fillText('PROVA',0,0);g.restore();}
  g.globalAlpha=.3;for(const[x,y]of[[96,96],[864,96],[96,608],[864,608],[480,96],[480,608]]){arc(g,x,y,11,0,TAU,INK,1.5);stroke(g,x-18,y,x+18,y,INK,1.5);stroke(g,x,y-18,x,y+18,INK,1.5);}
  ['#2f8fb0','#c84f86','#e0bd3c','#3a3440'].forEach((col,i)=>{g.fillStyle=col;g.fillRect(T*5+i*40,H-T-14,36,10);});
  /* bases da prensa: cantoneiras discretas onde ela pode descer */
  g.globalAlpha=.28;for(const[cx,cy]of[[3,3],[7,3],[11,3],[5,5],[9,5],[3,7],[7,7],[11,7]]){const[x,y]=P(cx,cy),h=T*1.5-7;for(const sx of[-1,1])for(const sy of[-1,1]){stroke(g,x+sx*h,y+sy*h,x+sx*(h-18),y+sy*h,'#5a5248',3);stroke(g,x+sx*h,y+sy*h,x+sx*h,y+sy*(h-18),'#5a5248',3);}}
  g.globalAlpha=1;vignette(g);return c;});
 const roll=(g,x,y,w,h,c)=>{rr(g,x,y,w,h,8,c);ell(g,x+w/2,y+2,w/2,7,'#f1ead8');ell(g,x+w/2,y+2,5,2.5,'#6a5a48',1.5);};
 const walls={borda:border('#3f3d44','#5c5862','#c8452f',(g,r)=>{for(let y=-12;y<14;y+=13)for(let x=6;x<50;x+=17){rr(g,x,y,14,10,1,'#736d78',1.5);stroke(g,x+4,y+5,x+10,y+5,'#d9cfae',2);}for(let i=0;i<4;i++)dot(g,10+i*14,42,3.5,['#2f8fb0','#c84f86','#e0bd3c','#2b2230'][i]);}),
  gaveteiro:block(g=>{rr(g,5,-12,54,74,4,'#7a5636');for(let y=-7;y<52;y+=14){rr(g,10,y,44,11,2,'#9c7248',1.5);rr(g,26,y+3,12,5,1,'#d9c58e',1);}for(const[x,l]of[[14,'A'],[46,'O']]){g.fillStyle=INK;g.font='10px serif';g.fillText(l,x,2);}}),
  bobina:block(g=>{roll(g,10,-8,44,70,'#ddd5c0');stroke(g,12,14,52,18,'#c8452f',8);stroke(g,12,32,52,36,'#2f5f8c',5);path(g,[50,40, 66,50, 58,62, 46,58],'#f1ead8',2);})};
 const softs=[
  block(g=>{for(let i=0;i<7;i++)rr(g,8+(i%2)*3,50-i*8,46,10,2,['#f1ead8','#e4dcc6','#f1ead8','#c84f86','#f1ead8','#e4dcc6','#f6f0e0'][i],1.8);stroke(g,16,6,40,8,INK,2);ell(g,38,2,10,5,'#2f8fb0',0);}),
  block(g=>{path(g,[10,14, 12,60, 32,66, 52,60, 54,14],'#9aa0a6');ell(g,32,14,22,8,'#c9cdd0');ell(g,32,14,16,5,'#2f8fb0',1.5);rr(g,11,28,42,20,1,'#f1ead8',1.5);dot(g,32,38,7,'#2f8fb0');path(g,[46,14, 50,30, 46,36, 44,18],'#2f8fb0',0);stroke(g,22,12,8,-12,'#8a5a32',4);}),
  block(g=>{/* rolo de tinta */stroke(g,32,28,32,62,'#5d3718',8);path(g,[8,4, 8,22, 32,22, 32,32],null,4,false);path(g,[56,4, 56,22, 32,22],null,4,false);rr(g,12,-10,40,26,12,'#3a3440');stroke(g,18,-4,44,-4,'#8d8696',3);rr(g,14,48,36,14,3,'#c8452f');}),
  block(g=>{rr(g,7,14,50,48,3,'#b08250');rr(g,7,6,50,14,3,'#cfa26a');for(const[x,y,l,c]of[[12,24,'A','#d9cfae'],[34,24,'R','#c9bea0'],[12,43,'T','#c9bea0'],[34,43,'E','#d9cfae']]){rr(g,x,y,18,16,2,c,1.8);g.fillStyle=INK;g.font='bold 14px serif';g.textAlign='center';g.fillText(l,x+9,y+13);}})];
 const WORDS=['ARTE','CAOS','COPIE','TIRE 1','MARCA','VIVA'],COL=['#c8452f','#2f5f8c','#3a3440'];
 APP.mapArt.grafica={floor,...set(walls,softs),
  under(ctx,G,now){const m=G.m;if(!m.pads)return;const[x,y]=P(...m.c),h=T*1.5-4;
   if(m.n>0&&m.ph!=='warn'){const a=m.ph==='down'?1:Math.max(0,(m.left-2)/5);if(a>0){ctx.save();ctx.translate(x,y);ctx.rotate((m.n%3-1)*.06);ctx.globalAlpha=a*.55;const col=COL[m.n%3];ctx.strokeStyle=col;ctx.lineWidth=7;ctx.strokeRect(-h+10,-h+10,h*2-20,h*2-20);ctx.lineWidth=2;ctx.strokeRect(-h+20,-h+20,h*2-40,h*2-40);ctx.fillStyle=col;ctx.font='46px "Permanent Marker",fantasy';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(WORDS[m.n%WORDS.length],0,4);ctx.restore();}}
   if(m.ph==='warn'){const k=1-m.left/2.6;ctx.save();ctx.fillStyle=`rgba(40,15,20,${.12+.3*k})`;ctx.fillRect(x-h,y-h,h*2,h*2);ctx.beginPath();ctx.rect(x-h,y-h,h*2,h*2);ctx.clip();ctx.globalAlpha=.3+.25*Math.abs(Math.sin(now*(6+k*8)));for(let d=-h*2;d<h*2;d+=30)stroke(ctx,x+d,y-h,x+d+h*2,y+h,'#c8452f',9);ctx.restore();zone(ctx,x-h,y-h,h*2,h*2,now);}},
  over(ctx,G,now){const m=G.m;if(!m.pads||m.ph==='idle')return;const[x,y]=P(...m.c),h=T*1.5-6;
   /* cabeça da prensa: suspensa (translúcida) no aviso, desce e sobe */
   const k=m.ph==='warn'?1-m.left/2.6:1,drop=m.ph==='down'?0:-150+Math.pow(Math.max(0,(k-.85)/.15),2)*120;
   ctx.save();ctx.translate(x,y+drop);ctx.globalAlpha=m.ph==='down'?.93:.2+.3*k;
   rr(ctx,-22,-h-130,44,130+h*.4,6,'#77737f',3);rr(ctx,-h,-h*.62,h*2,h*1.24,12,'#4a4652',4);rr(ctx,-h+10,-h*.62+10,h*2-20,h*1.24-20,8,'#635e6c',2);
   for(const sx of[-1,1])for(const sy of[-1,1])ell(ctx,sx*(h-18),sy*(h*.62-18),6,6,'#c9c4d0',2);rr(ctx,-h+6,h*.62-6,h*2-12,14,4,'#c8452f',3);ctx.restore();
   if(m.ph==='warn'){alert(ctx,x,y,now);ctx.save();torn(ctx,x-22,y+24,44,30,'#f3e6c4');APP.text(ctx,String(Math.ceil(m.left)),x,y+40,22,'#8c3326');ctx.restore();}
   if(m.ph==='down'){ctx.save();ctx.globalAlpha=m.left/.4;for(let i=0;i<12;i++){const a=i*TAU/12;stroke(ctx,x+Math.cos(a)*T*1.6,y+Math.sin(a)*T*1.6,x+Math.cos(a)*T*(2.2-m.left),y+Math.sin(a)*T*(2.2-m.left),INK,4);}ctx.restore();}}};}

/* ---------- avisos em texto (só na 1ª vez de cada partida) e efeitos ---------- */
const TXT={gogh:'O céu vai girar: bombas no redemoinho!',leonardo:'Atenção: a esteira vai inverter!',monet:'A correnteza vai virar!',dali:'O relógio derreteu: portais vão trocar!',maracutaia:'Agulha no disco: o vinil vai girar!',grafica:'Prensa descendo: saia do vermelho!'};
let said=null;
APP.on((e,G)=>{if(!G)return;
 if(e.t==='mapfx'){if(e.k==='warn'&&said!==G){said=G;APP.toast(TXT[e.id]);}
  if(e.k==='go'&&e.id==='grafica'&&G.m.c)for(let i=0;i<9;i++)APP.burst(G.m.c[0]+(i%3)-1,G.m.c[1]+(i/3|0)-1,'#d8cfb8',4);}
 if(e.t==='portal'){APP.burst(e.x,e.y,'#efe6d2',9);}});
})();
