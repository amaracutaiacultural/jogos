'use strict';
/* Visual dos 11 mapas (agente MAPAS). Lê só G.m/G.feat; anima em under/over.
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

/* ===================== museus: peças comuns ===================== */
const clear0=()=>mk(T,T+20)[0];
const lane=(ctx,x,y,w,h,c,a)=>{ctx.save();ctx.globalAlpha=a;ctx.fillStyle=c;ctx.fillRect(x,y,w,h);ctx.restore();};
/* caixote de acervo, banco e pilha de catálogos, comuns aos museus (cada mapa muda as cores) */
const crate=(wood,dark,tag)=>block(g=>{rr(g,7,4,50,58,3,wood);rr(g,7,-4,50,14,3,wood);for(const y of[24,44])stroke(g,10,y,54,y,dark,3);stroke(g,11,12,53,58,dark,4);rr(g,30,14,20,14,1,tag,1.5);stroke(g,33,19,46,19,INK,1.5);stroke(g,33,23,42,23,INK,1.5);});
const books=cols=>block(g=>{cols.forEach((c,i)=>{const w=50-i*4,y=47-i*13;rr(g,32-w/2+(i%2)*3,y,w,15,3,c);rr(g,36-w/2+(i%2)*3,y+4,w-6,7,2,'#efe6d0',1.2);});});
const rope=(post,cord)=>block(g=>{for(const x of[12,52]){ell(g,x,56,11,6,post,2);stroke(g,x,54,x,8,INK,8);stroke(g,x,54,x,8,post,5);ell(g,x,6,6,6,post,2);}g.strokeStyle=INK;g.lineWidth=9;g.beginPath();g.moveTo(12,12);g.quadraticCurveTo(32,42,52,12);g.stroke();g.strokeStyle=cord;g.lineWidth=5;g.stroke();});
const bench=(seat,leg)=>block(g=>{for(const x of[10,46])rr(g,x,34,9,28,2,leg);rr(g,3,18,58,22,8,seat);for(const x of[18,32,46])dot(g,x,29,2.5,INK);});

/* ===================== Louvre ===================== */
{const floor=cache(()=>{const[c,g,r]=ground(71,'#c7ab82',['#dcc39a','#ad906a','#d2b58c']);
  g.globalAlpha=.17;for(let y=0;y<H;y+=32)for(let x=0;x<W;x+=64){const o=(y/32)%2?32:0;stroke(g,x+o,y,x+o+32,y+32,'#6a4a2c',2);stroke(g,x+o+32,y+32,x+o+64,y,'#6a4a2c',2);}
  g.globalAlpha=.3;for(const i of[0,9]){g.strokeStyle='#8a6a2e';g.lineWidth=3;g.strokeRect(T+8+i,T+8+i,W-T*2-16-i*2,H-T*2-16-i*2);}
  g.globalAlpha=1;const x=T*6-14,y=T*4-14,w=T*3+28;rr(g,x,y,w,w,8,'#d8d0bd',2.5);vignette(g);return c;});
 const walls={borda:border('#b49c7a','#d3bf9c','#c89f4a',(g,r)=>{for(const x of[5,35]){g.fillStyle='#4a4250';g.beginPath();g.moveTo(x,56);g.lineTo(x,34);g.arc(x+12,34,12,Math.PI,0);g.lineTo(x+24,56);g.fill();stroke(g,x+12,23,x+12,55,'#d3bf9c',2);}rr(g,10,-10,44,22,2,'#c89f4a',2);rr(g,15,-6,34,14,1,'#7f8fa0',1.2);}),
  galeria:block(g=>{rr(g,3,0,58,62,3,'#b9a486');rr(g,1,-12,62,16,3,'#d7c6a6');rr(g,9,9,46,36,2,'#c89f4a');rr(g,14,14,36,26,1,'#6f7f86',1.5);path(g,[15,38, 26,22, 34,32, 41,26, 49,38],'#97a58c',1.5);dot(g,23,20,3,'#efe3b8');rr(g,22,49,20,7,2,'#efe6d0',1.5);}),
  piramide:clear0(),
  pilar_museu:block(g=>{plinth(g,'#cbb996','#e2d3b2');rr(g,19,-12,26,44,4,'#e6dcc3');for(const x of[26,32,38])stroke(g,x,-6,x,26,'#b3a283',2);rr(g,13,-18,38,10,3,'#e2d3b2');})};
 const softs=[crate('#b98a52','#7a5430','#efe6d0'),rope('#c9a24a','#9b3b42'),
  block(g=>{plinth(g,'#bfb4a0','#ddd3c0');path(g,[20,26, 12,6, 20,-2, 14,-16, 32,-18, 50,-16, 44,-2, 52,6, 44,26],'#e8e1d0');stroke(g,24,6,40,8,INK,2);stroke(g,26,16,38,18,INK,1.5);}),
  bench('#8c3b42','#6b4a2c')];
 function pyramid(ctx,now,lit){const x=T*6-4,y=T*4-4,w=T*3+8,cx=x+w/2,cy=y+w/2-12;
  ctx.save();ctx.fillStyle='rgba(30,20,30,.25)';ctx.fillRect(x+10,y+12,w,w);
  [['#b9d0d6',[x,y,x+w,y]],['#7f9ea8',[x+w,y,x+w,y+w]],['#668691',[x+w,y+w,x,y+w]],['#a3c0c6',[x,y+w,x,y]]].forEach(([c,q])=>poly(ctx,[q[0],q[1],q[2],q[3],cx,cy],c,INK));
  ctx.globalAlpha=.7;for(const[ax,ay,bx,by]of[[x,y,x+w,y],[x+w,y,x+w,y+w],[x+w,y+w,x,y+w],[x,y+w,x,y]]){for(let i=1;i<5;i++){const u=i/5;stroke(ctx,ax+(bx-ax)*u,ay+(by-ay)*u,cx,cy,'#eef4f2',1.5);stroke(ctx,ax+(cx-ax)*u,ay+(cy-ay)*u,bx+(cx-bx)*u,by+(cy-by)*u,'#eef4f2',1.5);}}
  ctx.globalAlpha=1;dot(ctx,cx,cy,lit?18+Math.sin(now*14)*4:6,lit?'#ffe58a':'#eef4f2');ctx.restore();}
 APP.mapArt.louvre={floor,...set(walls,softs),
  under(ctx,G,now){const m=G.m;if(!m.beams)return;const warn=m.ph==='warn',on=m.ph==='on';
   if(warn||on){for(const[x,y]of m.beams[m.k]){if(G.grid[y][x]&&G.grid[y][x].s===1)continue;lane(ctx,x*T,y*T,T,T,'#ffd84d',on?.75*m.left/.9:.18+.2*Math.abs(Math.sin(now*7)));
      if(warn){ctx.save();ctx.strokeStyle='#8a5a12';ctx.lineWidth=3;ctx.setLineDash([10,9]);ctx.lineDashOffset=-now*30;ctx.strokeRect(x*T+5,y*T+5,T-10,T-10);ctx.restore();}}}
   pyramid(ctx,now,warn||on);if(warn)alert(ctx,W/2,T*3+44,now);}};}

/* ===================== MASP ===================== */
{const floor=cache(()=>{const[c,g,r]=ground(81,'#a9a59d',['#c0bcb2','#918d86','#b3aca0']);
  g.globalAlpha=.16;for(let x=0;x<=W;x+=T*2)stroke(g,x,0,x,H,'#3f3b36',2);for(let y=0;y<=H;y+=T*2)stroke(g,0,y,W,y,'#3f3b36',2);
  /* sombra do prédio suspenso sobre o vão e as vigas vermelhas */
  g.globalAlpha=.11;g.fillStyle='#33212a';g.fillRect(T*3,T*3,T*9,T*5);
  g.globalAlpha=.25;g.fillStyle='#a53a2c';for(const y of[T*3+20,T*7+20])g.fillRect(T*3,y,T*9,24);
  g.globalAlpha=1;vignette(g);return c;});
 const walls={borda:border('#77736c','#96928a','#b8402f',(g,r)=>{rr(g,4,26,56,14,1,'#4f6a74',1.5);for(const x of[18,32,46])stroke(g,x,27,x,39,'#cfd8d8',2);for(let i=0;i<14;i++)dot(g,6+r()*52,44+r()*16,1.5,'#59554f');rr(g,4,-14,56,16,2,'#b8402f',2);}),
  pilar_museu:block(g=>{rr(g,8,-10,48,70,3,'#8f8b83');rr(g,6,-14,52,12,3,'#b4b0a7');for(let i=0;i<16;i++){const q=prng(i*11+5);dot(g,14+q()*36,4+q()*48,1.8,'#5f5b55');}stroke(g,8,28,56,28,'#6f6b64',2);}),
  coluna:block(g=>{rr(g,10,-18,44,78,4,'#b8402f');rr(g,6,-20,52,14,3,'#cf5240');stroke(g,20,-2,20,54,'#8f2d20',4);stroke(g,42,-2,42,54,'#d8685a',3);rr(g,6,52,52,11,3,'#8d8981');}),
  cavalete:block(g=>{rr(g,14,42,36,20,2,'#98948c');rr(g,11,38,42,9,2,'#b6b2aa');g.fillStyle='rgba(190,225,228,.55)';g.fillRect(9,-18,46,58);g.strokeStyle=INK;g.lineWidth=2.5;g.strokeRect(9,-18,46,58);
    rr(g,17,-10,30,36,1,'#c89f4a',2);rr(g,21,-6,22,28,1,'#e9dfc4',1.2);dot(g,28,2,5,'#3f6f8c');poly(g,[23,20,33,6,42,20],'#c8553d');stroke(g,13,-13,13,10,'#f4ffff',2);stroke(g,49,20,49,34,'#f4ffff',2);})};
 const softs=[crate('#c2a06a','#8a6a3a','#d8553f'),books(['#b8402f','#3f5d72','#d9a441','#5f7f52']),
  block(g=>{path(g,[14,30, 18,62, 46,62, 50,30],'#6f6b64');rr(g,10,24,44,10,3,'#8d8981');for(const[x,y,a]of[[20,8,-.6],[32,-2,0],[44,8,.6],[26,18,-.3],[40,18,.3]])ell(g,x,y,7,16,'#4f7a4a',2,a);}),
  rope('#9a9a96','#b8402f')];
 APP.mapArt.masp={floor,...set(walls,softs),
  under(ctx,G,now){const m=G.m;if(!m.sets)return;const warn=m.ph==='warn';
   /* trilhos: marcas das duas posições dos cavaletes */
   m.sets.forEach((set,k)=>{for(const[x,y]of set){const[px,py]=P(x,y);ctx.save();ctx.globalAlpha=k===m.k?.3:.45;ctx.strokeStyle='#4a2c28';ctx.lineWidth=2;ctx.setLineDash([4,6]);ctx.strokeRect(px-20,py-12,40,32);ctx.restore();}});
   if(warn){for(const[x,y]of m.sets[1-m.k]){const[px,py]=P(x,y);zone(ctx,px-29,py-29,58,58,now,'#f3c648');}
    for(const[x,y]of m.sets[m.k]){ctx.save();ctx.globalAlpha=.6;ctx.fillStyle='#6f93c8';ctx.fillRect(x*T+4,y*T+4,T-8,T-8);ctx.restore();}}},
  over(ctx,G,now){const m=G.m;if(!m.sets||m.ph!=='warn')return;
   for(const[x,y]of m.sets[1-m.k]){const[px,py]=P(x,y);ctx.save();ctx.globalAlpha=.55;arrow(ctx,px,py-24+Math.sin(now*9)*5,0,1,'#f3c648',10,6);ctx.restore();}alert(ctx,W/2,T*3-6,now);}};}

/* ===================== Inhotim ===================== */
{const floor=cache(()=>{const[c,g,r]=ground(91,'#8fa265',['#a7b878','#738a52','#b4ae72']);
  g.globalAlpha=.3;for(let i=0;i<700;i++){const x=r()*W,y=r()*H;stroke(g,x,y,x+2-r()*4,y-5-r()*6,i%2?'#5f7a42':'#c2cf8c',2);}
  /* caminhos de terra entre os pavilhões */
  g.lineCap='round';for(const[a,w,col]of[[.45,52,'#c49a6a'],[.25,30,'#dab98a']]){g.globalAlpha=a;g.strokeStyle=col;g.lineWidth=w;
   for(const q of[[90,96,330,160,470,120,870,100],[90,600,250,500,480,610,870,590],[96,96,190,280,90,420,110,600],[860,100,720,250,880,400,860,590],[150,350,330,250,620,470,820,350]]){g.beginPath();g.moveTo(q[0],q[1]);g.bezierCurveTo(...q.slice(2));g.stroke();}}
  g.globalAlpha=.45;for(let i=0;i<150;i++)dot(g,r()*W,r()*H,1.5+r()*1.5,['#e9e2c0','#d98a9a','#e8c45a'][i%3]);g.globalAlpha=1;vignette(g,'rgba(10,40,20,.3)');return c;});
 const leaves=(g,x,y,n,len,cols,seed)=>{const q=prng(seed);for(let i=0;i<n;i++){const a=i*TAU/n+q()*.5,l=len*(.7+q()*.45);ell(g,x+Math.cos(a)*l*.5,y+Math.sin(a)*l*.4,l*.55,l*.2,cols[i%cols.length],1.8,Math.atan2(Math.sin(a)*.8,Math.cos(a)));}};
 const walls={borda:border('#3f5c3c','#527448','#8fa860',(g,r)=>{for(let i=0;i<22;i++)ell(g,6+r()*50,-10+r()*66,10,4.5,['#6d9150','#45683f','#86a85c'][i%3],1.2,r()*3);}),
  pavilhao:block(g=>{rr(g,2,-6,60,68,2,'#e8e3d6');rr(g,0,-16,64,14,2,'#b9b3a6');rr(g,10,10,20,50,1,'#4d6a72',2);stroke(g,20,11,20,59,'#cfd8d6',2);rr(g,40,10,15,15,1,'#c8553d',1.5);stroke(g,36,44,60,44,'#cfc8b8',3);}),
  lago:block(g=>{rr(g,1,3,62,60,14,'#8a9a78',2);rr(g,5,7,54,52,12,'#5f8f96',1.5);for(const[x,y]of[[13,20],[34,32],[20,46]])stroke(g,x,y,x+16,y,'#bfe0dc',2.5);ell(g,45,18,9,5,'#6f9a52',1.5);dot(g,46,16,3,'#e9b8c6');},false),
  palmeira:block(g=>{path(g,[27,62, 30,30, 26,2, 34,0, 38,30, 38,62],'#a98a62');for(let y=12;y<58;y+=10)stroke(g,29,y,37,y+1,'#6f5236',2);leaves(g,31,-2,8,34,['#4f7a42','#6f9a50'],5);dot(g,28,2,5,'#c98a3a');dot(g,37,3,5,'#b9752f');})};
 const softs=[
  block(g=>{ell(g,32,42,28,20,'#4f7442');leaves(g,32,30,9,30,['#5f8a48','#7da65a'],11);for(const[x,y]of[[20,24],[40,18],[44,38]]){dot(g,x,y,5,'#d86a7e');dot(g,x,y,2,'#f3d868');}}),
  block(g=>{path(g,[14,36, 20,62, 44,62, 50,36],'#b9704c');rr(g,10,30,44,10,3,'#cc8560');leaves(g,32,22,10,30,['#3f6e4a','#5d8f58'],3);path(g,[24,24, 32,-16, 40,24],'#c8452f',2);}),
  block(g=>{path(g,[5,58, 4,30, 20,12, 34,18, 46,8, 60,32, 58,58, 34,66, 5,58],'#9a958a');stroke(g,20,14,28,36,'#6d685f',2.5);ell(g,18,28,12,6,'#6f9a52',1.5);ell(g,46,48,9,5,'#6f9a52',1.5);}),
  block(g=>{for(const[x,h,c]of[[12,60,'#7c9a44'],[25,76,'#8fae4e'],[38,68,'#6f8c3c'],[51,56,'#86a348']]){rr(g,x-5,62-h,10,h,4,c);for(let y=62-h+14;y<58;y+=15)stroke(g,x-5,y,x+5,y,'#4d642a',2);ell(g,x+8,62-h+4,10,4,'#a8c268',1.2,-.5);}})];
 APP.mapArt.inhotim={floor,...set(walls,softs),
  under(ctx,G,now){const m=G.m;if(!m.sprouts||m.ph!=='warn')return;const k=Math.min(1,1-m.left/2.4);
   for(const[x,y]of m.sprouts){const[px,py]=P(x,y);ctx.save();ctx.globalAlpha=.85;ell(ctx,px,py+12,22,10,'#8a6236',2);ctx.restore();
    for(const s of[-1,0,1]){const h=12+k*22-Math.abs(s)*6;stroke(ctx,px+s*9,py+12,px+s*(11+k*5),py+12-h,INK,7);stroke(ctx,px+s*9,py+12,px+s*(11+k*5),py+12-h,'#b6e05a',4);ell(ctx,px+s*(11+k*5),py+12-h,3+k*6,2+k*3,'#cdea72',1.5,s*.6);}
    zone(ctx,x*T+5,y*T+5,T-10,T-10,now,'#f3c648');}}};}

/* ===================== Guggenheim ===================== */
{const floor=cache(()=>{const[c,g,r]=ground(101,'#cfc8b9',['#e2dccd','#b9b2a3','#d8cdb8']);
  g.globalAlpha=.3;for(let i=0;i<600;i++)dot(g,r()*W,r()*H,1+r()*1.8,['#6f675c','#a97a5a','#5f7480','#fff8e8'][i%4]);
  g.globalAlpha=.13;for(let k=1;k<7;k++){g.strokeStyle='#4a4250';g.lineWidth=4;g.beginPath();g.ellipse(W/2,H/2,k*78,k*55,0,0,TAU);g.stroke();}
  /* a rampa */
  const path2=()=>{g.beginPath();[[2,2],[12,2],[12,8],[2,8],[2,4],[10,4],[10,6],[4,6]].forEach(([x,y],i)=>i?g.lineTo(...P(x,y)):g.moveTo(...P(x,y)));};
  g.lineJoin=g.lineCap='round';g.globalAlpha=.55;g.strokeStyle='#8f8271';g.lineWidth=T-6;path2();g.stroke();g.globalAlpha=1;g.strokeStyle='#bcae97';g.lineWidth=T-18;path2();g.stroke();
  g.globalAlpha=.35;g.strokeStyle='#efe6d2';g.lineWidth=2;g.setLineDash([12,14]);path2();g.stroke();g.setLineDash([]);g.globalAlpha=1;vignette(g);return c;});
 const walls={borda:border('#d5cfc2','#ece7da','#8f897c',(g,r)=>{for(const y of[30,46])stroke(g,4,y,60,y-3,'#a8a194',4);for(const y of[-6,8])stroke(g,5,y,59,y-2,'#c6c0b2',3);}),
  parapeito:block(g=>{rr(g,3,2,58,60,14,'#ddd7c9');ell(g,32,4,29,13,'#f0ebdf');ell(g,32,4,19,7,'#b9b2a3',1.5);stroke(g,7,30,57,26,'#a39c8e',5);stroke(g,8,46,56,42,'#a39c8e',4);})};
 const softs=[crate('#d2b184','#927048','#3f6f8c'),
  block(g=>{plinth(g,'#8f897c','#b3ad9f');path(g,[22,26, 2,10, 18,-6, 34,-22, 54,-8, 66,8, 46,14, 36,20, 42,26],'#c8553d');ell(g,34,4,9,9,'#cfc8b9',2);}),
  bench('#3f6f8c','#59554f'),books(['#d9a441','#efe6d0','#c8553d','#3a3440'])];
 function ball(ctx,x,y,roll){ctx.save();ell(ctx,x+4,y+18,30,11,'rgba(30,15,20,.35)',0);ctx.translate(x,y-8);ell(ctx,0,0,29,29,'#b98a3e',4);ctx.rotate(roll);for(const s of[-13,0,13])arc(ctx,s*2.2,0,26-Math.abs(s),-.8+(s>0?Math.PI:0),.8+(s>0?Math.PI:0),'#7a5524',3);stroke(ctx,-27,0,27,0,'#7a5524',3);ctx.restore();ell(ctx,x-10,y-20,8,5,'rgba(255,244,200,.8)',0,-.6);}
 APP.mapArt.guggenheim={floor,...set(walls,softs),
  under(ctx,G,now){const m=G.m,q=m.path;if(!q)return;const warn=m.ph==='warn',roll=m.ph==='roll';
   if(warn||roll){const from=roll?Math.max(0,Math.round(m.pos)):0;
    for(let i=from;i<q.length;i++){const[x,y]=q[i];lane(ctx,x*T+2,y*T+2,T-4,T-4,'#c8452f',warn?.2+.2*Math.abs(Math.sin(now*7-i*.3)):.3);
     const n=q[i+1]||[x*2-q[i-1][0],y*2-q[i-1][1]],[px,py]=P(x,y);if((i-(warn?now*6|0:0))%2===0)arrow(ctx,px,py,n[0]-x,n[1]-y,'#fff1c9',10,5);}}
   else{const[px,py]=P(...q[0]);ctx.save();ctx.globalAlpha=.55;ball(ctx,px,py,0);ctx.restore();}},
  over(ctx,G,now){const m=G.m,q=m.path;if(!q)return;
   if(m.ph==='warn'){const[px,py]=P(...q[0]);ball(ctx,px+Math.sin(now*24)*3,py,0);alert(ctx,px,py-52,now);}
   else if(m.ph==='roll'){const i=Math.min(q.length-1,Math.floor(m.pos)),a=q[i],b=q[i+1]||a,u=m.pos-i,[px,py]=P(a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u);ball(ctx,px,py,m.pos*2.2);}}};}

/* ===================== Uffizi ===================== */
{const floor=cache(()=>{const[c,g,r]=ground(111,'#c2ad96',['#d8c6ad','#a8927c','#c9b29c']);
  g.globalAlpha=.11;g.fillStyle='#5a3a34';for(let y=1;y<10;y++)for(let x=1;x<14;x++)if((x+y)%2)g.fillRect(x*T,y*T,T,T);
  g.globalAlpha=.16;for(let i=0;i<60;i++){let x=r()*W,y=r()*H;for(let k=0;k<3;k++){const nx=x+r()*30-8,ny=y+r()*20-10;stroke(g,x,y,nx,ny,'#6f5a52',1.5);x=nx;y=ny;}}
  g.globalAlpha=.22;for(const y of[1,5,9]){g.fillStyle='#8c3b36';g.fillRect(T,y*T+12,W-T*2,T-24);stroke(g,T,y*T+17,W-T,y*T+17,'#d9b866',2);stroke(g,T,y*T+T-17,W-T,y*T+T-17,'#d9b866',2);}g.globalAlpha=1;vignette(g);return c;});
 const walls={borda:border('#a86f48','#c28a5e','#e3d3b0',(g,r)=>{g.fillStyle='#4a3540';g.beginPath();g.moveTo(17,57);g.lineTo(17,36);g.arc(32,36,15,Math.PI,0);g.lineTo(47,57);g.fill();for(const x of[6,52])rr(g,x,24,7,36,2,'#e3d3b0',1.5);rr(g,8,-10,48,18,2,'#e3d3b0',1.5);}),
  parede:block(g=>{rr(g,1,-4,62,66,2,'#b9794e');rr(g,0,-14,64,13,2,'#e3d3b0');rr(g,9,8,46,34,2,'#c9a24a');rr(g,14,13,36,24,1,'#5f6f62',1.5);dot(g,32,24,8,'#d9b08a');path(g,[20,36, 32,28, 44,36],'#8c3b36',1.5);rr(g,1,50,62,12,1,'#8a5638',1.5);}),
  estatua:block(g=>{plinth(g,'#8d7d78','#b3a39c');path(g,[18,26, 14,6, 24,0, 40,0, 50,6, 46,26],'#e6e0d2');ell(g,32,-7,11,13,'#ece7da');path(g,[20,-10, 24,-24, 40,-20, 46,-10, 42,-4],'#cfc7b6',2);stroke(g,26,-6,30,-6,INK,2);stroke(g,35,-6,39,-6,INK,2);stroke(g,24,8,34,24,'#a89f90',2);stroke(g,38,6,44,22,'#a89f90',2);})};
 const softs=[crate('#a9784a','#6f4a2a','#e3d3b0'),rope('#c9a24a','#3f5d52'),
  block(g=>{plinth(g,'#8a5638','#a86f48');path(g,[22,26, 14,14, 22,0, 26,-10, 22,-18, 42,-18, 38,-10, 42,0, 50,14, 42,26],'#5f8a86');stroke(g,19,11,45,11,'#e3d3b0',3);stroke(g,27,-7,37,-7,INK,2);}),
  books(['#8c3b36','#3f5d52','#c9a24a','#6b4a6a'])];
 APP.mapArt.uffizi={floor,...set(walls,softs),
  under(ctx,G,now){const m=G.m;if(!m.halls||m.ph==='idle')return;const warn=m.ph==='warn';
   for(const y of m.halls[m.k]){lane(ctx,T,y*T+3,W-T*2,T-6,'#7a5aa8',warn?.18+.22*Math.abs(Math.sin(now*7)):.65*m.left);
    if(warn)zone(ctx,T+3,y*T+3,W-T*2-6,T-6,now,'#c9a0e8');}},
  over(ctx,G,now){const m=G.m;if(!m.halls)return;const active=m.ph!=='idle';
   /* bustos nas duas pontas de cada corredor: os olhos acendem antes do olhar */
   m.halls.forEach((rows,k)=>{const lit=active&&k===m.k;for(const y of rows)for(const x of[0,COLS-1]){const[px,py]=P(x,y),dx=x?-1:1;
     ell(ctx,px,py+14,19,11,'#b3a39c',2.5);ell(ctx,px,py-6,15,18,lit?'#d7c4ee':'#ded8ca',2.5);path(ctx,[px-15,py-10, px-8,py-30, px+9,py-26, px+16,py-10, px,py-18, px-15,py-10],'#bfb7a6',2);
     for(const s of[-1,1]){if(lit)dot(ctx,px+s*6+dx*3,py-6,5+Math.sin(now*12),'#fff2a0');dot(ctx,px+s*6+dx*3,py-6,2.2,INK);}}});
   if(active){ctx.save();ctx.globalAlpha=m.ph==='warn'?.6:m.left;for(const y of m.halls[m.k])for(let i=0;i<6;i++){const px=T*2+((now*(m.ph==='warn'?60:380)+i*140)%(W-T*4));arc(ctx,px,(y+.5)*T,9,-1,1,'#efe2ff',4);}ctx.restore();if(m.ph==='warn')for(const y of m.halls[m.k])alert(ctx,W/2,y*T+6,now);}
   for(const p of G.players)if(p.alive&&p.slow>0&&m.halls){const px=(p.x+.5)*T,py=(p.y+.5)*T;for(let i=0;i<3;i++){const a=now*2+i*TAU/3;dot(ctx,px+Math.cos(a)*24,py-40+Math.sin(a)*8,5,'#cfc7b6');dot(ctx,px+Math.cos(a)*24,py-40+Math.sin(a)*8,2,'#8d8578');}}}};}

/* ===================== mapas grandes: o chão é guardado por tamanho ===================== */
const porTam=f=>{const c={};return()=>c[COLS]||(c[COLS]=f());};
const flor=(g,x,y,r,c)=>{for(let i=0;i<5;i++)dot(g,x+Math.cos(i*TAU/5)*r,y+Math.sin(i*TAU/5)*r,r*.7,c);dot(g,x,y,r*.6,'#f4bc24');};

/* ---- Fábrica de Tintas ---- */
{const floor=porTam(()=>{const[c,g,r]=ground(131,'#9a9ea6',['#b4b8c0','#848890','#a8a29a']);
  g.globalAlpha=.25;for(let x=0;x<=W;x+=T)stroke(g,x,0,x,H,'#4a4e58',2);for(let y=0;y<=H;y+=T)stroke(g,0,y,W,y,'#4a4e58',2);
  g.globalAlpha=.35;for(let i=0;i<(W*H/26000|0);i++){const x=T+r()*(W-2*T),y=T+r()*(H-2*T),cor=['#d93a26','#2f8fd0','#f4b81c','#2fa84a','#8b3fc4'][i%5];dot(g,x,y,5+r()*14,cor);for(let k=0;k<6;k++)dot(g,x+r()*56-28,y+r()*56-28,1.5+r()*3,cor);}
  g.globalAlpha=1;vignette(g);return c;});
 const walls={borda:border('#4d5264','#6c7286','#f4b81c',(g,r)=>{for(let x=6;x<60;x+=18)path(g,[x,26, x+9,26, x+1,58, x-8,58, x,26],'#f4b81c',1.5);stroke(g,2,-4,62,-4,'#c98a4a',8);}),
  tanque:block(g=>{rr(g,6,-12,52,72,20,'#b9bfcc');ell(g,32,-8,26,9,'#d8dce6',2);for(const y of[10,38])stroke(g,8,y,56,y,'#6c7286',5);ell(g,32,24,10,10,'#d93a26',2.5);}),
  cano:block(g=>{plinth(g,'#6c7286','#8d93a6');rr(g,20,-10,24,42,8,'#c98a4a');rr(g,16,-16,48-16,12,5,'#e0a35e');stroke(g,26,-2,26,26,'#8a5a2a',3);ell(g,44,10,9,9,'#d93a26',2.5);stroke(g,38,10,50,10,INK,2);stroke(g,44,4,44,16,INK,2);})};
 const softs=[crate('#b9854a','#7a4f26','#2f8fd0'),
  block(g=>{for(const[x,y,c]of[[6,28,'#2f8fd0'],[32,28,'#2fa84a'],[19,0,'#8b3fc4']]){rr(g,x,y,26,32,6,'#c5cad6');rr(g,x+2,y+10,22,12,2,c,1.5);ell(g,x+13,y+2,12,4,c,1.5);}}),
  block(g=>{ell(g,32,44,27,18,'#8d93a6');rr(g,6,8,52,38,6,'#aab0c2');ell(g,32,8,26,9,'#c5cad6');ell(g,32,8,19,5,'#35aaf5',1.5);stroke(g,8,30,56,30,'#6c7286',4);}),
  books(['#d93a26','#2f8fd0','#f4b81c','#2fa84a'])];
 const linha=(ctx,G,f)=>{const m=G.m,n=(m.axis?G.rows:G.cols)-2;for(let i=1;i<=n;i++){const x=m.axis?m.idx:i,y=m.axis?i:m.idx;f(x,y,i);}};
 APP.mapArt.fabrica={floor,...set(walls,softs),
  under(ctx,G,now){const m=G.m;if(m.axis===undefined||m.ph==='idle')return;const warn=m.ph==='warn';
   linha(ctx,G,(x,y,i)=>{lane(ctx,x*T+1,y*T+1,T-2,T-2,warn?'#f4b81c':'#8b3fc4',warn?.2+.3*Math.abs(Math.sin(now*7-i*.4)):.85);if(warn&&i%2)arrow(ctx,(x+.5)*T,(y+.5)*T,m.axis?0:1,m.axis?1:0,'#2b2230',10,4);});},
  over(ctx,G,now){const m=G.m;if(m.axis===undefined||m.ph==='idle')return;const n=(m.axis?G.rows:G.cols)-1;
   for(const k of[0,n]){const x=m.axis?m.idx:k,y=m.axis?k:m.idx,[px,py]=P(x,y);ell(ctx,px,py-6,22,22,'#d93a26',3);for(let i=0;i<4;i++){const a=i*TAU/4+now*(m.ph==='on'?14:2);stroke(ctx,px,py-6,px+Math.cos(a)*20,py-6+Math.sin(a)*20,INK,4);}dot(ctx,px,py-6,6,'#e8ecf5');}
   if(m.ph==='on')linha(ctx,G,(x,y,i)=>{const[px,py]=P(x,y);for(let k=0;k<4;k++){const a=now*11+k*1.7+i;dot(ctx,px+Math.cos(a)*20,py+Math.sin(a*1.3)*20,8-k,['#8b3fc4','#2f8fd0','#d93a26','#f4b81c'][(i+k)%4]);}});
   else{const x=m.axis?m.idx:n>>1,y=m.axis?n>>1:m.idx;alert(ctx,(x+.5)*T,y*T-4,now);}}};}

/* ---- Feira Livre ---- */
{const floor=porTam(()=>{const[c,g,r]=ground(141,'#a8977e',['#bfae93','#8f806a','#b59f7c']);
  g.globalAlpha=.3;for(let y=0;y<H;y+=30)for(let x=(y/30%2)*22;x<W;x+=44)ell(g,x+22,y+15,17+r()*3,11,null,2);
  g.globalAlpha=.55;for(let i=0;i<(W*H/14000|0);i++){const x=T+r()*(W-2*T),y=T+r()*(H-2*T);g.fillStyle=['#5f9a46','#d8842f','#c8453d','#e8dcc0'][i%4];g.beginPath();g.ellipse(x,y,3+r()*5,2+r()*3,r()*3,0,TAU);g.fill();}
  g.globalAlpha=1;vignette(g);return c;});
 const barraca=cor=>block(g=>{for(const x of[7,52])rr(g,x,8,6,52,2,'#8a5a32');rr(g,5,30,54,28,4,'#c28f55');for(const[x,f]of[[16,'#d93a26'],[30,'#f4a814'],[44,'#5f9a46']]){ell(g,x,30,7,6,f,2);ell(g,x+5,24,6,5,f,2);}
   path(g,[0,6, 8,-18, 56,-18, 64,6, 0,6],cor,3);for(const x of[14,32,50])path(g,[x-5,-17, x+4,-17, x+7,5, x-7,5, x-5,-17],'#fff3d6',1);for(let x=6;x<64;x+=13)ell(g,x,7,6,4,cor,1.5);});
 const walls={borda:border('#7a5638','#9a7048','#e3d3a0',(g,r)=>{for(const x of[4,24,44])rr(g,x,27,18,30,2,'#b98a58',1.5);for(let x=0;x<64;x+=16)path(g,[x,-16, x+16,-16, x+8,4, x,-16],(x/16)%2?'#fff3d6':'#2f8fd0',1.5);}),
  barraca:barraca('#d93a26'),barraca2:barraca('#2f8fd0'),barraca3:barraca('#2fa84a')};
 const cesto=fr=>block(g=>{for(const[x,y]of[[18,12],[32,6],[46,12],[25,22],[40,22]])ell(g,x,y,10,9,fr,2);path(g,[6,24, 58,24, 50,60, 14,60, 6,24],'#c29a5a');for(const y of[34,46])stroke(g,10,y,54,y,'#7a5a2a',3);for(const x of[20,32,44])stroke(g,x,26,x,58,'#7a5a2a',2);});
 const softs=[cesto('#e2331f'),cesto('#f4a814'),cesto('#7fb23a'),crate('#c99a5c','#8a5a2a','#fff3d6')];
 const carrinho=(ctx,x,y,dir,now)=>{ctx.save();ctx.translate(x,y);ctx.scale(dir,1);ell(ctx,0,24,36,9,'rgba(20,10,5,.35)',0);stroke(ctx,-52,-8,-22,4,'#5d3718',6);
  path(ctx,[-30,-6, 34,-10, 26,16, -22,18, -30,-6],'#2f8fd0',3.5);for(const[a,b,c]of[[-14,-12,'#e2331f'],[2,-16,'#f4a814'],[18,-13,'#7fb23a'],[-4,-27,'#e2331f']])ell(ctx,a,b+Math.sin(now*30+a)*2,11,10,c,2.5);
  ctx.save();ctx.translate(8,19);ctx.rotate(now*14);ell(ctx,0,0,12,12,'#2b2230',2);stroke(ctx,-9,0,9,0,'#e8ecf5',3);stroke(ctx,0,-9,0,9,'#e8ecf5',3);ctx.restore();
  for(let i=0;i<3;i++)stroke(ctx,-44-i*7,-20+i*16,-64-i*7,-20+i*16,'#fff6e0',3);ctx.restore();};
 APP.mapArt.feira={floor,...set(walls,softs),
  under(ctx,G,now){const m=G.m;if(m.dir===undefined||m.ph==='idle')return;const warn=m.ph==='warn';
   for(let x=1;x<G.cols-1;x++){const k=m.dir>0?x:G.cols-1-x;if(!warn&&k<m.pos)continue;lane(ctx,x*T,m.y*T+4,T,T-8,'#c8452f',warn?.18+.22*Math.abs(Math.sin(now*7-k*.4)):.3);if((k-(now*6|0))%2===0)arrow(ctx,(x+.5)*T,(m.y+.5)*T,m.dir,0,'#fff1c9',11,5);}},
  over(ctx,G,now){const m=G.m;if(m.dir===undefined||m.ph==='idle')return;const y=(m.y+.5)*T;
   if(m.ph==='warn'){const x=m.dir>0?T*.6:W-T*.6;carrinho(ctx,x+Math.sin(now*26)*3,y-4,m.dir,0);alert(ctx,x,y-56,now);}
   else carrinho(ctx,((m.dir>0?m.pos:G.cols-1-m.pos)+.5)*T,y-4,m.dir,now);}};}

/* ---- Praia do Ateliê ---- */
{const floor=porTam(()=>{const[c,g,r]=ground(151,'#e6cf94',['#f2e0ae','#d6bb7c','#efd9a0']);
  g.globalAlpha=.25;for(let y=20;y<H;y+=46){g.strokeStyle='#b8985c';g.lineWidth=3;g.beginPath();for(let x=0;x<=W;x+=32)g.lineTo(x,y+Math.sin(x/90+y)*8);g.stroke();}
  g.globalAlpha=.6;for(let i=0;i<(W*H/30000|0);i++){const x=T+r()*(W-2*T),y=T+r()*(H-2*T);if(i%2)flor(g,x,y,4,'#f0889a');else{path(g,[x-8,y+4, x,y-8, x+8,y+4, x-8,y+4],'#fff1e0',1.2);stroke(g,x,y-6,x,y+3,'#c9a27a',1.5);}}
  g.globalAlpha=1;vignette(g,'rgba(120,70,20,.22)');return c;});
 const walls={borda:border('#1f6f9a','#2f8fc0','#eaf8ff',(g,r)=>{for(const y of[-6,10,34,50])for(let x=4;x<52;x+=22)arc(g,x+10,y,9,3.5,5.9,'#cfeeff',3);}),
  coqueiro:block(g=>{ell(g,32,56,24,9,'#c9a764',2);path(g,[26,56, 22,20, 30,-6, 40,-4, 34,22, 38,56, 26,56],'#9a6a38');for(const y of[14,28,42])stroke(g,26,y,36,y-3,'#6b4522',3);
   for(const q of[[32,-8,2,-26,-8,0],[32,-8,12,-38,-2,-18],[32,-8,54,-36,68,-14],[32,-8,62,-22,70,6],[32,-8,30,-40,48,-22]])path(g,[q[0],q[1], q[2],q[3], q[4],q[5], (q[2]+32)/2,q[3]+16, q[0],q[1]],'#2fa84a',2.5);ell(g,27,-4,6,6,'#8a5a2a',2);ell(g,39,-2,6,6,'#8a5a2a',2);})};
 const softs=[
  block(g=>{ell(g,32,54,28,9,'#c9a764',2);rr(g,10,20,44,36,4,'#d9b56a');for(const x of[10,25,42])rr(g,x,8,12,16,2,'#e6c47c');rr(g,26,36,12,20,6,'#8a6a30',2);stroke(g,32,8,32,-12,INK,3);path(g,[33,-12, 50,-7, 33,-2, 33,-12],'#d93a26',2);}),
  block(g=>{ell(g,32,54,26,9,'#c9a764',2);stroke(g,32,54,34,4,'#f6efdc',5);path(g,[2,10, 8,-16, 34,-20, 58,-14, 66,8, 48,2, 34,8, 18,2, 2,10],'#d93a26',3);path(g,[20,-17, 34,-20, 46,-17, 46,3, 34,8, 22,3, 20,-17],'#fff3d6',2);}),
  crate('#b88a52','#7a5430','#2f8fd0'),
  block(g=>{ell(g,32,50,28,12,'#9aa0a8');ell(g,24,32,20,19,'#b4bac2');ell(g,42,36,17,16,'#a6acb6');ell(g,30,22,6,4,'rgba(255,255,255,.7)',0);})];
 APP.mapArt.praia={floor,...set(walls,softs),
  under(ctx,G,now){const m=G.m;if(m.n===undefined||m.ph==='idle')return;const warn=m.ph==='warn',y0=(G.rows-4)*T,fim=(G.rows-1)*T,
    sobe=warn?0:Math.min(1,(5-m.left)*2.5,m.left*2.5),topo=warn?fim-14-Math.abs(Math.sin(now*3))*22:fim-(fim-y0)*sobe;
   const onda=(dy,c,w)=>{ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();for(let x=T;x<=W-T;x+=16)ctx.lineTo(x,topo+dy+Math.sin(x/38+now*4)*7);ctx.stroke();};
   ctx.save();ctx.globalAlpha=.62;ctx.fillStyle='#2f9fd0';ctx.fillRect(T,topo,W-T*2,fim-topo);ctx.globalAlpha=.9;onda(0,'#eaf8ff',9);onda(26,'#bfe8fb',4);ctx.restore();
   if(warn){zone(ctx,T+3,y0+3,W-T*2-6,fim-y0-6,now,'#2f8fd0');}}};}

/* ---- Tumba da Pirâmide ---- */
{const floor=porTam(()=>{const[c,g,r]=ground(161,'#8f7656',['#a58c6a','#75603f','#9a7f58']);
  g.globalAlpha=.4;for(let y=0;y<H;y+=T)for(let x=0;x<W;x+=T){g.strokeStyle='#4a3822';g.lineWidth=2;g.strokeRect(x+2,y+2,T-4,T-4);}
  g.globalAlpha=.25;for(let i=0;i<(W*H/22000|0);i++){const x=T+r()*(W-2*T),y=T+r()*(H-2*T);if(i%3===0){ell(g,x,y,13,7,null,2.5);dot(g,x,y,4,'#2b1d0c');}else if(i%3===1){stroke(g,x,y-12,x,y+14,'#2b1d0c',3);stroke(g,x-8,y-2,x+8,y-2,'#2b1d0c',3);ell(g,x,y-16,5,6,null,2);}else poly(g,[x,y-12,x+13,y+10,x-13,y+10],null,'#2b1d0c');}
  g.globalAlpha=1;vignette(g,'rgba(30,15,0,.45)');return c;});
 const walls={borda:border('#6b5230','#8a6c42','#f2c957',(g,r)=>{for(const x of[4,34]){rr(g,x,27,26,14,1,'#7d613c',1.5);rr(g,x-10+14,45,26,14,1,'#7d613c',1.5);}ell(g,32,2,12,7,null,2);dot(g,32,2,4,INK);}),
  sarcofago:block(g=>{path(g,[14,60, 8,8, 20,-16, 44,-16, 56,8, 50,60, 14,60],'#d9a93f');ell(g,32,0,13,14,'#f2d28a');for(const s of[-1,1]){stroke(g,32+s*9,-2,32+s*3,-2,INK,2.5);}for(const y of[22,32,42,52])stroke(g,16,y,48,y,'#2f5f9a',4);path(g,[20,-14, 8,8, 18,18, 20,-14],'#2f5f9a',2);path(g,[44,-14, 56,8, 46,18, 44,-14],'#2f5f9a',2);}),
  obelisco:block(g=>{plinth(g,'#7d613c','#a3855a');path(g,[20,26, 24,-12, 32,-22, 40,-12, 44,26, 20,26],'#c9a873');for(const y of[-4,7,18]){ell(g,32,y,5,3,null,1.5);}})};
 const softs=[
  block(g=>{ell(g,32,56,24,8,'#5d4a2c',2);path(g,[20,4, 6,30, 16,58, 48,58, 58,30, 44,4, 20,4],'#c26a3a');rr(g,20,-10,24,16,4,'#d9824a');stroke(g,10,32,54,32,'#f2d28a',4);ell(g,32,44,6,6,'#2f5f9a',2);}),
  crate('#b0905a','#6f5630','#d9a93f'),
  block(g=>{rr(g,6,26,52,34,3,'#c9ab74');rr(g,14,-4,36,32,3,'#d8bc86');for(const x of[20,32,44])stroke(g,x,32,x,54,'#8a6c42',3);stroke(g,18,8,46,8,'#8a6c42',3);}),
  books(['#d9a93f','#2f5f9a','#c26a3a','#e3d3b0'])];
 APP.mapArt.tumba={floor,...set(walls,softs),
  under(ctx,G,now){const m=G.m;if(!m.cells)return;const warn=m.ph==='warn';
   for(const[x,y]of m.cells){const px=x*T,py=y*T;lane(ctx,px+5,py+5,T-10,T-10,warn?'#ff8a1f':'#ffd21f',warn?.3+.35*Math.abs(Math.sin(now*8)):.7);
    ctx.save();ctx.strokeStyle=INK;ctx.lineWidth=3;ctx.strokeRect(px+5,py+5,T-10,T-10);ctx.restore();for(const[a,b]of[[18,18],[46,18],[18,46],[46,46],[32,32]])dot(ctx,px+a,py+b,4,'#3a1c0c');}},
  over(ctx,G,now){const m=G.m;if(!m.cells||m.ph!=='on')return;for(const[x,y]of m.cells){const[px,py]=P(x,y);for(const[k,c,h]of[[1,'#d93a26',58],[.68,'#ff8a1f',44],[.36,'#ffe14a',28]]){const f=Math.sin(now*26+x*3+y+k*5)*6;path(ctx,[px-24*k,py+24, px-26*k,py-h*.3, px+f,py+22-h, px+26*k,py-h*.3, px+24*k,py+24, px-24*k,py+24],c,0);}}}};}

/* ===================== mapas novos ===================== */
/* ---- Museu à Noite ---- */
{const floor=porTam(()=>{const[c,g,r]=ground(171,'#5c5f86',['#6b6e98','#4b4d70','#666090']);
  g.globalAlpha=.3;for(let y=0;y<H;y+=T)for(let x=(y/T%2)*T;x<W;x+=T*2){g.fillStyle='#34365a';g.fillRect(x,y,T,T);}
  /* luar entrando pelas claraboias */
  g.globalAlpha=.12;for(let x=T*2;x<W;x+=T*5)poly(g,[x,0,x+T*1.3,0,x+T*3.4,H,x+T*1.4,H],'#dfe8ff');
  g.globalAlpha=1;vignette(g,'rgba(5,5,30,.45)');return c;});
 const tela=(g,q)=>{rr(g,6,-16,52,62,3,'#c8912f');rr(g,12,-10,40,50,1,q[0],2);dot(g,26,8,11,q[1]);poly(g,[14,38,34,12,50,38],q[2],INK);stroke(g,16,-2,48,6,q[1],4);for(const x of[12,48])stroke(g,x+2,46,x,62,'#6b4522',5);};
 const walls={borda:border('#2c2a48','#413e68','#c8a455',(g,r)=>{rr(g,14,26,36,30,2,'#c8912f',2);rr(g,19,31,26,20,1,['#2f6f8f','#8c3b56','#3f6d52'][r()*3|0],1.5);dot(g,32,-2,7,'#ffe9a8');}),
  vitrine:block(g=>{plinth(g,'#3a3556','#57507c');g.globalAlpha=.55;rr(g,9,-16,46,42,3,'#a9d8ea');g.globalAlpha=1;path(g,[26,20, 18,8, 26,0, 28,-6, 24,-10, 40,-10, 36,-6, 38,0, 46,8, 38,20],'#c86a3a',2.5);stroke(g,22,9,42,9,'#f2d28a',3);stroke(g,14,-12,14,18,'rgba(255,255,255,.7)',3);}),
  tela:block(g=>tela(g,['#f3e3c0','#d9482f','#2f6f8f'])),
  busto2:block(g=>{plinth(g,'#8d8aa6','#c6c3da');path(g,[16,24, 18,8, 28,4, 36,4, 46,8, 48,24],'#dcd8ea');ell(g,32,-6,12,14,'#eeeaf6');path(g,[20,-8, 22,-22, 38,-23, 45,-12, 36,-15, 20,-8],'#b9b4d0',2);stroke(g,26,-6,30,-6,INK,2);stroke(g,35,-6,39,-6,INK,2);})};
 const softs=[crate('#8a6a9a','#4f3d66','#e3d3b0'),
  block(g=>{plinth(g,'#8a5638','#a86f48');for(const x of[13,51]){rr(g,x-4,-6,8,32,3,'#d9a93f');ell(g,x,-8,7,6,'#f2c957',2);}path(g,[13,0, 32,20, 51,0, 51,7, 32,27, 13,7],'#a8323f',2.5);}),
  block(g=>{rr(g,4,22,56,16,6,'#8c3b56');rr(g,8,14,48,12,5,'#b04f6c');for(const x of[10,48])rr(g,x,38,6,22,2,'#c8912f');}),
  books(['#2f6f8f','#8c3b56','#c8912f','#4f3d66'])];
 let luz=null;
 const escuro=(ctx,G,k)=>{const E=4,w=Math.ceil(W/E),h=Math.ceil(H/E);if(!luz||luz[0].width!==w||luz[0].height!==h)luz=mk(w,h);
  const[cv2,g]=luz,m=G.m;g.globalCompositeOperation='source-over';g.clearRect(0,0,w,h);g.fillStyle=`rgba(14,16,52,${k})`;g.fillRect(0,0,w,h);g.globalCompositeOperation='destination-out';
  const eu=G.players[APP.me],fora=!(eu&&eu.alive);
  const furo=(x,y,r)=>{const px=(x+.5)*T/E,py=(y+.5)*T/E,R=r*T/E,q=g.createRadialGradient(px,py,R*.35,px,py,R);q.addColorStop(0,'rgba(0,0,0,1)');q.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=q;g.beginPath();g.arc(px,py,R,0,TAU);g.fill();};
  for(const p of G.players)if(p.alive)furo(p.x,p.y,p.i===APP.me?4:2.4);
  for(const b of G.bombs)furo(b.x,b.y,1.8);for(const f of G.fires)furo(f.x,f.y,2);for(const i of G.items)furo(i.x,i.y,1.1);
  furo(m.gx,m.gy,1.9);if(fora)ctx.globalAlpha=.6;ctx.drawImage(cv2,0,0,W,H);ctx.globalAlpha=1;};
 APP.mapArt.noturno={floor,...set(walls,softs),
  under(ctx,G,now){const m=G.m;if(m.gx===undefined||m.ph!=='dark')return;const[x,y]=P(m.gx,m.gy);ctx.save();ctx.globalAlpha=.45;ctx.fillStyle='#ffe58a';ctx.beginPath();ctx.arc(x,y,T*1.35,0,TAU);ctx.fill();ctx.restore();},
  over(ctx,G,now){const m=G.m;if(m.gx===undefined||m.ph==='idle')return;
   if(m.ph==='warn'){if(APP.calmo)escuro(ctx,G,.3);else if(Math.sin(now*14)>.2)escuro(ctx,G,.45);alert(ctx,...P(...[(G.cols-1)/2,(G.rows-1)/2]),now);return;}
   escuro(ctx,G,Math.min(.68,(8-m.left)*(APP.calmo?1:3),m.left*(APP.calmo?.8:2)));const[x,y]=P(m.gx,m.gy);
   ctx.save();ctx.strokeStyle='#ffe58a';ctx.lineWidth=4;ctx.setLineDash([14,9]);ctx.lineDashOffset=-now*30;ctx.beginPath();ctx.arc(x,y,T*1.35,0,TAU);ctx.stroke();ctx.setLineDash([]);
   /* o vigia: quepe e lanterna */
   ell(ctx,x,y-46,13,13,'#e8b890',2.5);path(ctx,[x-16,y-50, x,y-70, x+16,y-50, x-16,y-50],'#2f4a8f',2.5);rr(ctx,x-7,y-34,14,22,4,'#c9ccd8');ell(ctx,x,y-12,9,7,'#fff6a8',2);ctx.restore();}};}

/* ---- Ateliê Flutuante ---- */
{const floor=porTam(()=>{const[c,g,r]=ground(181,'#c79a62',['#d8ae74','#a87c48','#cfa46c']);
  g.globalAlpha=.3;for(let y=0;y<H;y+=32){stroke(g,0,y,W,y,'#6b4522',2);for(let x=(y/32%3)*40;x<W;x+=120)stroke(g,x,y,x,y+32,'#6b4522',2);}
  g.globalAlpha=1;vignette(g,'rgba(40,20,0,.25)');return c;});
 const vazio=(()=>{const[c]=mk(T,T+20);return c;})();
 const walls={borda:border('#14627a','#1f86a0','#d8f4ff',(g,r)=>{for(const y of[-4,12,36,52])for(let x=2;x<50;x+=24)arc(g,x+11,y,9,3.5,5.9,'#aee6f6',3);}),
  agua:vazio,
  boia:block(g=>{ell(g,32,34,26,24,'#e2483a');ell(g,32,30,13,11,'#7a5230',2.5);for(const a of[0,1,2,3]){const t=a*TAU/4+.8;stroke(g,32+Math.cos(t)*14,32+Math.sin(t)*12,32+Math.cos(t)*25,34+Math.sin(t)*22,'#fff3d6',8);}ell(g,32,14,7,9,'#2fa84a',2);}),
  cavalete2:block(g=>{for(const x of[10,54])stroke(g,32,-20,x,58,'#7a5230',6);stroke(g,32,-20,34,56,'#5d3d22',5);rr(g,9,-8,46,36,2,'#fff8e6');dot(g,22,6,8,'#f4a814');path(g,[11,24, 24,10, 34,20, 44,8, 53,24, 11,24],'#2f8fc0',1.5);stroke(g,12,30,52,30,'#7a5230',5);})};
 const softs=[crate('#b9854a','#7a4f26','#2fa84a'),
  block(g=>{ell(g,32,56,26,7,'#8a6238',2);rr(g,9,6,46,48,12,'#a96b38');for(const y of[16,42])stroke(g,9,y,55,y,'#4a3a2a',5);ell(g,32,8,21,7,'#c98a50',2);}),
  block(g=>{plinth(g,'#8a6238','#a97a48');for(const[x,h,c2]of[[14,30,'#e2467a'],[27,40,'#2f8fd0'],[40,26,'#f4a814']]){rr(g,x,26-h,12,h,4,c2);rr(g,x+2,20-h,8,8,2,'#e8ecf5',1.5);}}),
  block(g=>{for(const y of[42,28,14]){rr(g,8,y,48,13,6,'#d9b56a');for(const x of[18,32,46])stroke(g,x,y+2,x-4,y+11,'#8a6a30',2);}})];
 const rio=(ctx,x,y,now)=>{const px=x*T,py=y*T;ctx.fillStyle='#1f86a8';ctx.fillRect(px,py,T,T);ctx.save();ctx.beginPath();ctx.rect(px,py,T,T);ctx.clip();
  for(let k=0;k<3;k++){const yy=py+12+k*21,dx=(now*26*(k%2?1:-1)+x*23+k*17)%T;arc(ctx,px+((dx+T)%T),yy,11,.5,2.6,k===1?'#d8f4ff':'#7fd0e4',3);}ctx.restore();stroke(ctx,px,py+2,px+T,py+2,'#0f4a62',4);stroke(ctx,px,py+T-2,px+T,py+T-2,'#aee6f6',3);};
 /* ponte giratória: a=0 atravessa o rio, a=PI/2 fica ao longo da correnteza */
 const ponte=(ctx,x,y,a,alpha=1)=>{const[px,py]=P(x,y);ctx.save();ctx.globalAlpha=alpha;ctx.translate(px,py);ctx.rotate(a);rr(ctx,-20,-33,40,66,5,'#e0b06a',3);for(let i=-24;i<=24;i+=12)stroke(ctx,-18,i,18,i,'#8a5a2a',2.5);for(const s of[-1,1])stroke(ctx,s*17,-30,s*17,30,'#c8453d',5);dot(ctx,0,0,7,'#3a2a1c');dot(ctx,0,0,3,'#f2c957');ctx.restore();};
 const giro={g:null,k:0,t:0};
 APP.mapArt.flutuante={floor,...set(walls,softs),
  under(ctx,G,now){const m=G.m;if(m.k===undefined)return;const mx=(G.cols-1)/2;
   if(giro.g!==G.seed){giro.g=G.seed;giro.k=m.k;giro.t=0;}if(giro.k!==m.k){giro.k=m.k;giro.t=now;}
   const q=Math.min(1,(now-giro.t)/.5);
   for(const y of[3,G.rows-4])for(let x=1;x<G.cols-1;x++){const c=G.grid[y][x],A0=[3,G.cols-4].includes(x),B0=[1,mx,G.cols-2].includes(x),agua=c&&c.w==='agua';
     if(c&&c.w==='moldura')continue;
     if(agua)rio(ctx,x,y,now);else{ctx.fillStyle='#1f86a8';ctx.fillRect(x*T,y*T,T,T);}
     if(A0||B0){if(!agua)ponte(ctx,x,y,(1-q)*TAU/4);else{dot(ctx,(x+.5)*T,(y+.5)*T,9,'#3a2a1c');if(q<1)ponte(ctx,x,y,q*TAU/4,1-q);else ponte(ctx,x,y,TAU/4,.3);}}
     else if(!agua)ponte(ctx,x,y,0);}},
  over(ctx,G,now){const m=G.m;if(m.k===undefined||m.ph!=='warn')return;const mx=(G.cols-1)/2,fecha=m.k?[1,mx,G.cols-2]:[3,G.cols-4],abre=m.k?[3,G.cols-4]:[1,mx,G.cols-2];
   for(const y of[3,G.rows-4]){for(const x of fecha){zone(ctx,x*T+4,y*T+4,T-8,T-8,now,'#e2331f');alert(ctx,(x+.5)*T,y*T,now);}for(const x of abre){ctx.save();ctx.globalAlpha=.9;zone(ctx,x*T+8,y*T+8,T-16,T-16,now,'#7fe08a');ctx.restore();}}}};}

/* ---- Avenida do Carnaval ---- */
{const CONF=['#e2467a','#f4bc24','#2fa84a','#2f8fd0','#8b3fc4','#ff7a1f'];
 const floor=porTam(()=>{const[c,g,r]=ground(191,'#8d86a0',['#a29ab4','#777090','#9a8ea8']);
  g.globalAlpha=.3;for(let y=0;y<H;y+=24)for(let x=(y/24%2)*16;x<W;x+=32)ell(g,x+16,y+12,13+r()*3,8,null,1.5);
  /* calçadão em ondas nas avenidas */
  for(const y0 of[3,ROWS-5]){g.globalAlpha=.5;g.fillStyle='#4e465e';g.fillRect(T,y0*T,W-2*T,2*T);g.globalAlpha=.55;for(let k=0;k<4;k++){g.strokeStyle=k%2?'#f4ecd8':'#f4bc24';g.lineWidth=7;g.beginPath();for(let x=T;x<=W-T;x+=12)g.lineTo(x,y0*T+18+k*31+Math.sin(x/26)*8);g.stroke();}}
  g.globalAlpha=.65;for(let i=0;i<(W*H/2600|0);i++){g.fillStyle=CONF[i%6];g.fillRect(T+r()*(W-2*T),T+r()*(H-2*T),3+r()*4,3+r()*3);}
  g.globalAlpha=1;for(const y of[T*.9,H-T*.9])for(let x=T,i=0;x<W-T;x+=26,i++){poly(g,[x,y,x+22,y,x+11,y+20],CONF[i%6],INK);}
  vignette(g);return c;});
 const walls={borda:border('#5b2f7a','#7a42a0','#f4bc24',(g,r)=>{for(let x=8;x<60;x+=17){dot(g,x,34+r()*16,6,CONF[r()*6|0]);dot(g,x+6,48+r()*8,3,'#fff3d6');}path(g,[0,-6, 16,8, 32,-6, 48,8, 64,-6],'#2fa84a',3);}),
  coreto:block(g=>{plinth(g,'#c9748c','#e89ab0');for(const x of[11,29,47])rr(g,x,-2,6,30,2,'#fff3d6',1.5);path(g,[2,0, 14,-16, 32,-24, 50,-16, 62,0, 2,0],'#2f8fd0',3);for(let x=8;x<60;x+=12)dot(g,x,2,4,'#f4bc24');dot(g,32,-24,4,'#f4bc24');}),
  som:block(g=>{for(const y of[24,-14]){rr(g,8,y,48,36,4,'#2b2230');ell(g,23,y+18,11,11,'#6c6478',2);ell(g,23,y+18,4,4,'#2b2230',0);ell(g,45,y+13,7,7,'#6c6478',2);dot(g,45,y+27,3,'#e2467a');}}),
  bumbo:block(g=>{ell(g,32,56,26,7,'#4e465e',2);rr(g,8,6,48,46,8,'#2fa84a');ell(g,32,8,24,9,'#f4ecd8');stroke(g,8,48,56,48,'#f4bc24',5);for(let x=12;x<56;x+=11)stroke(g,x,14,x+6,46,'#f4bc24',2.5);stroke(g,18,-16,40,6,'#8a5a32',5);dot(g,17,-17,6,'#e2467a');})};
 const softs=[
  block(g=>{rr(g,8,16,48,42,5,'#f0f4fa');rr(g,5,6,54,14,5,'#e2483a');for(const x of[20,34,46])rr(g,x-4,-8,8,16,3,'#2fa84a',1.5);stroke(g,14,34,50,34,'#aab6c8',3);}),
  crate('#c99a5c','#8a5a2a','#e2467a'),
  block(g=>{plinth(g,'#8a6238','#a97a48');path(g,[14,26, 22,-2, 32,-10, 42,-2, 50,26, 14,26],'#8b3fc4',2.5);for(const[x,c2]of[[16,'#f4bc24'],[32,'#e2467a'],[48,'#2f8fd0']]){path(g,[32,-10, x-6,-24, x+2,-20, 32,-10],c2,2);}ell(g,32,8,10,7,'#f4ecd8',2);dot(g,28,7,2.5,INK);dot(g,36,7,2.5,INK);}),
  block(g=>{for(const[x,y,c2]of[[20,30,'#e2467a'],[42,32,'#2f8fd0'],[31,8,'#f4bc24']]){ell(g,x,y,15,15,c2,2.5);arc(g,x,y,8,0,5,'#fff3d6',3);}stroke(g,31,8,48,-14,'#f4ecd8',3);})];
 const trio=(ctx,xf,y0,dir,now)=>{const L=T*(CAUDA_PX);ctx.save();ctx.translate(xf,(y0+1)*T);ctx.scale(dir,1);
  ell(ctx,-L/2+20,T*.8,L*.62,18,'rgba(10,0,20,.35)',0);
  rr(ctx,-L,-T*.75,L+30,T*1.5,16,'#8b3fc4',4);rr(ctx,-34,-T*.66,62,T*.9,12,'#f4bc24',3);rr(ctx,-4,-T*.56,28,T*.6,7,'#aee6f6',2.5);
  for(let i=0;i<8;i++)dot(ctx,-L+14+i*(L-50)/7,T*.55,6,Math.sin(now*12+i)>0?CONF[i%6]:'#fff3d6');
  for(const x of[-L+12,-L+58]){rr(ctx,x,-T*.62,38,52,5,'#2b2230',2.5);ell(ctx,x+19,-T*.62+17,11,11,'#8d849e',2);ell(ctx,x+19,-T*.62+39,7,7,'#8d849e',2);}
  /* cantora e foliões em cima */
  for(const[x,c2,k]of[[-L+118,'#e2467a',0],[-L+156,'#2fa84a',2]]){const b=Math.abs(Math.sin(now*8+k))*8;rr(ctx,x-9,-30-b,18,30,6,c2,2.5);ell(ctx,x,-40-b,11,11,'#c98a5c',2.5);path(ctx,[x-11,-48-b, x,-66-b, x+11,-48-b, x-11,-48-b],'#f4bc24',2);stroke(ctx,x-8,-24-b,x-19,-42-b,'#c98a5c',5);stroke(ctx,x+8,-24-b,x+19,-42-b,'#c98a5c',5);}
  for(const x of[-L+30,0]){ell(ctx,x,T*.74,19,19,'#2b2230',2.5);ell(ctx,x,T*.74,7,7,'#c9ccd8',0);}
  for(let i=0;i<10;i++){const a=(now*1.6+i*.37)%1;dot(ctx,-L-a*90+(i%3)*14,-60+a*110+Math.sin(i*2)*30,4,CONF[i%6]);}
  ctx.restore();};
 const CAUDA_PX=3;
 APP.mapArt.carnaval={floor,...set(walls,softs),
  under(ctx,G,now){const m=G.m;if(m.dir===undefined||m.ph==='idle')return;const warn=m.ph==='warn';
   for(let x=1;x<G.cols-1;x++){const k=m.dir>0?x:G.cols-1-x;if(!warn&&k<m.pos)continue;lane(ctx,x*T,m.y*T+4,T,2*T-8,'#ff5a8a',warn?.16+.22*Math.abs(Math.sin(now*7-k*.4)):.28);if((k-(now*6|0))%3===0)arrow(ctx,(x+.5)*T,(m.y+1)*T,m.dir,0,'#fff1c9',14,6);}},
  over(ctx,G,now){const m=G.m;if(m.dir===undefined||m.ph==='idle')return;
   if(m.ph==='warn'){const x=m.dir>0?T*.6:W-T*.6,y=(m.y+1)*T;for(let i=0;i<3;i++){const a=(now*1.4+i/3)%1;ctx.save();ctx.globalAlpha=1-a;arc(ctx,x,y,24+a*90,m.dir>0?-.9:2.24,m.dir>0?.9:4.04,'#fff1c9',7);ctx.restore();}alert(ctx,x+m.dir*14,y,now);}
   else trio(ctx,((m.dir>0?m.pos:G.cols-1-m.pos)+.5)*T,m.y,m.dir,now);}};}

/* ---- Circo Mambembe ---- */
{const floor=porTam(()=>{const[c,g,r]=ground(201,'#d9a86a',['#e8bc80','#c28f55','#e0b070']);
  const cx=W/2,cy=H/2;g.globalAlpha=.22;for(let i=0;i<24;i+=2){g.fillStyle='#c8453d';g.beginPath();g.moveTo(cx,cy);g.arc(cx,cy,W,i*TAU/24,(i+1)*TAU/24);g.fill();}
  g.globalAlpha=.7;arc(g,cx,cy,Math.min(W,H)*.36,0,TAU,'#fff3d6',10);arc(g,cx,cy,Math.min(W,H)*.36-14,0,TAU,'#2f6f9a',5);
  g.globalAlpha=1;for(let i=0;i<(W*H/40000|0);i++)flor(g,T+r()*(W-2*T),T+r()*(H-2*T),3,['#f4ecd8','#2f8fd0','#8b3fc4'][i%3]);
  vignette(g,'rgba(60,10,0,.3)');return c;});
 const walls={borda:border('#a8323f','#c8453d','#f4ecd8',(g,r)=>{for(let x=0;x<64;x+=21)poly(g,[x,22,x+11,22,x+11,60,x,60],'#f4ecd8');for(let x=8;x<64;x+=16)dot(g,x,-4,5,'#f4bc24');}),
  mastro:block(g=>{plinth(g,'#2f6f9a','#3f8fba');rr(g,25,-18,14,46,3,'#f4ecd8');for(let y=-14;y<24;y+=12)stroke(g,26,y,38,y+7,'#c8453d',5);path(g,[34,-18, 58,-12, 34,-4],'#f4bc24',2);dot(g,32,-19,5,'#f4bc24');}),
  tambor:block(g=>{ell(g,32,56,26,7,'#8a5638',2);rr(g,9,10,46,42,10,'#2f6f9a');ell(g,32,12,23,8,'#f4bc24');for(let x=14;x<52;x+=13)poly(g,[x,22,x+7,32,x,42,x-7,32],'#c8453d',INK);dot(g,32,-2,9,'#e2467a');})};
 const softs=[crate('#c8704a','#8a3f2a','#f4bc24'),
  block(g=>{plinth(g,'#8a6238','#a97a48');ell(g,32,4,19,22,'#e2467a');ell(g,25,-4,5,7,'rgba(255,255,255,.55)',0);ell(g,48,12,12,15,'#2f8fd0',2.5);stroke(g,32,26,36,34,INK,1.5);stroke(g,48,27,38,34,INK,1.5);}),
  block(g=>{rr(g,9,16,46,42,4,'#f4ecd8');for(let x=13;x<52;x+=14)rr(g,x,18,7,38,1,'#c8453d',1);path(g,[6,18, 32,-8, 58,18, 6,18],'#8b3fc4',3);dot(g,32,-9,5,'#f4bc24');}),
  books(['#c8453d','#2f6f9a','#f4bc24','#8b3fc4'])];
 APP.mapArt.circo={floor,...set(walls,softs),
  under(ctx,G,now){const m=G.m;if(m.s===undefined)return;const warn=m.ph==='warn';
   for(const f of G.feat){if(f.t!=='mola')continue;const[px,py]=P(f.x,f.y),b=Math.sin(now*6+f.i)*2;
    ell(ctx,px,py+4,29,25,'#2b2230',3);ell(ctx,px,py+b,24,20,'#2f8fd0',3);ell(ctx,px,py+b,15,12,'#f4ecd8',2);for(let i=0;i<8;i++){const a=i*TAU/8;dot(ctx,px+Math.cos(a)*27,py+4+Math.sin(a)*23,3.5,'#f4bc24');}
    const[dx,dy]=AC.DIRS[(f.i+m.s+(warn&&Math.sin(now*14)>0?1:0))%4];arrow(ctx,px+dx*3,py+dy*3+b,dx,dy,INK,12,10);arrow(ctx,px+dx*3,py+dy*3+b,dx,dy,warn?'#ff5a2a':'#e2331f',12,5);}},
  over(ctx,G,now){for(const b of G.bombs)if(b.fly&&b.sx!==undefined&&!b.ghost){ctx.save();ctx.globalAlpha=.8;zone(ctx,b.tx*T+6,b.ty*T+6,T-12,T-12,now,'#e2331f');ctx.restore();}}};}

/* ---- Cordel do Sertão: xilogravura ---- */
{const floor=porTam(()=>{const[c,g,r]=ground(211,'#e9d3a4',['#f2e0b8','#d8bc86','#e6cc98']);
  g.globalAlpha=.2;for(let i=0;i<(W*H/9000|0);i++){const x=r()*W,y=r()*H;for(let k=0;k<4;k++)stroke(g,x+k*6,y,x+k*6+8,y-10,'#2b1d12',2);}
  /* sol de xilogravura e chão rachado */
  const cx=W/2,cy=H/2;g.globalAlpha=.3;arc(g,cx,cy,70,0,TAU,'#2b1d12',9);dot(g,cx,cy,46,'#c8603a');for(let i=0;i<20;i++){const a=i*TAU/20;poly(g,[cx+Math.cos(a-.08)*84,cy+Math.sin(a-.08)*84,cx+Math.cos(a)*(i%2?130:165),cy+Math.sin(a)*(i%2?130:165),cx+Math.cos(a+.08)*84,cy+Math.sin(a+.08)*84],'#2b1d12');}
  g.globalAlpha=.22;for(let i=0;i<(W*H/34000|0);i++){let x=r()*W,y=r()*H;for(let k=0;k<4;k++){const a=x+r()*50-25,b=y+r()*36-6;stroke(g,x,y,a,b,'#2b1d12',2);x=a;y=b;}}
  g.globalAlpha=1;vignette(g,'rgba(90,30,0,.3)');return c;});
 const P0='#f6ead0',TX='#1f1712';
 const walls={borda:border(TX,'#3a2c22',P0,(g,r)=>{for(let x=4;x<64;x+=9)stroke(g,x,28,x-3,56,P0,2);path(g,[0,6, 16,-10, 32,6, 48,-10, 64,6],'#c8603a',3);}),
  mandacaru:block(g=>{ell(g,32,56,22,7,'#a8743a',2);const v=(x,y,w,h)=>{rr(g,x,y,w,h,w/2,'#2f6f4a',3);for(let k=y+8;k<y+h-4;k+=9){stroke(g,x+2,k,x+6,k+3,P0,1.5);stroke(g,x+w-2,k,x+w-6,k+3,P0,1.5);}};v(6,0,13,28);rr(g,14,20,14,10,4,'#2f6f4a',2);v(45,-8,13,30);rr(g,36,14,14,10,4,'#2f6f4a',2);v(23,-18,18,76);dot(g,32,-18,6,'#e2467a');}),
  casinha:block(g=>{rr(g,7,12,50,48,2,P0,3);path(g,[1,16, 32,-18, 63,16, 1,16],'#c8603a',3.5);for(let x=14;x<52;x+=9)stroke(g,x,10,x+3,14,TX,2);rr(g,13,32,15,28,2,TX);rr(g,36,26,15,14,1,'#e8b23a');stroke(g,43,26,43,40,TX,2);stroke(g,36,33,51,33,TX,2);}),
  cata:block(g=>{plinth(g,'#8a5a32','#a97a48');stroke(g,32,28,32,-6,TX,6);for(let i=0;i<4;i++){const a=i*TAU/4+.5;poly(g,[32,-6,32+Math.cos(a)*24,-6+Math.sin(a)*24,32+Math.cos(a+.7)*17,-6+Math.sin(a+.7)*17],i%2?'#c8603a':P0,INK);}dot(g,32,-6,5,TX);})};
 const softs=[
  block(g=>{ell(g,32,56,23,7,'#7a4a24',2);path(g,[22,6, 8,28, 14,54, 50,54, 56,28, 42,6, 22,6],'#c8603a',3);rr(g,21,-8,22,15,4,'#a84a2a');for(let x=14;x<52;x+=10)poly(g,[x,30,x+5,24,x+10,30,x+5,36],P0,TX);}),
  block(g=>{path(g,[8,22, 56,22, 49,58, 15,58, 8,22],'#d9a84a',3);for(let y=30;y<54;y+=8)stroke(g,12,y,52,y,'#7a5a1a',3);for(const x of[20,32,44])stroke(g,x,24,x,56,'#7a5a1a',2);for(const[x,c2]of[[20,'#2f8a4a'],[33,'#e8b23a'],[45,'#c8453d']])ell(g,x,18,9,9,c2,2.5);}),
  block(g=>{for(const[x,y,c2]of[[10,20,'#f6ead0'],[14,8,'#f0c8a0'],[9,-4,'#e8dcb8']]){rr(g,x,y,42,36,2,c2);dot(g,x+21,y+12,7,TX);for(let k=0;k<3;k++)stroke(g,x+7,y+23+k*4,x+35,y+23+k*4,TX,1.5);}}),
  crate('#b0824a','#6a4522','#c8603a')];
 APP.mapArt.cordel={floor,...set(walls,softs),
  under(ctx,G,now){const m=G.m;if(m.d===undefined||m.ph==='idle')return;const[dx,dy]=AC.DIRS[m.d],warn=m.ph==='warn';
   ctx.save();ctx.globalAlpha=warn?.3+.4*Math.abs(Math.sin(now*7)):.4;for(let y=1;y<G.rows-1;y+=2)for(let x=1;x<G.cols-1;x+=2)arrow(ctx,(x+.5)*T,(y+.5)*T,dx,dy,'#8a2a12',13,7);ctx.restore();},
  over(ctx,G,now){const m=G.m;if(m.d===undefined||m.ph==='idle')return;const[dx,dy]=AC.DIRS[m.d],warn=m.ph==='warn';
   ctx.save();ctx.globalAlpha=warn?.3:.6;const v=warn?120:560;for(let i=0;i<34;i++){let x=(i*197+dx*now*v)%W,y=(i*131+dy*now*v)%H;x=(x+W)%W;y=(y+H)%H;stroke(ctx,x,y,x-dx*46,y-dy*46,i%3?'#fff8e6':'#2b1d12',3);if(i%6===0)rr(ctx,x-8,y-10,16,20,2,'#f6ead0',2);}ctx.restore();
   if(warn){const x=dx>0?T*.7:dx<0?W-T*.7:W/2,y=dy>0?T*.8:dy<0?H-T*.6:H/2;alert(ctx,x,y,now);arrow(ctx,x+dx*40,y+dy*40,dx,dy,INK,18,13);arrow(ctx,x+dx*40,y+dy*40,dx,dy,'#ffd21f',18,7);}}};}

/* ---------- avisos em texto (só na 1ª vez de cada partida) e efeitos ---------- */
const TXT={noturno:'As luzes vão apagar: cuidado com a lanterna do vigia!',flutuante:'As pontes vão girar: saia das que piscam em vermelho!',carnaval:'Olha o trio elétrico! Saia da frente dele!',circo:'As setas das camas elásticas vão girar!',cordel:'Lá vem a ventania: olhe para onde sopra!',fabrica:'Válvula aberta: saia do corredor marcado!',feira:'Carrinho desgovernado! Saia da rua marcada!',praia:'A maré vai subir: tire as bombas de baixo!',tumba:'Lajes acesas: o fogo vem de baixo!',gogh:'O céu vai girar: bombas no redemoinho!',leonardo:'Atenção: a esteira vai inverter!',monet:'A correnteza vai virar!',dali:'O relógio derreteu: portais vão trocar!',maracutaia:'Agulha no disco: o vinil vai girar!',grafica:'Prensa descendo: saia do vermelho!',louvre:'Sol na pirâmide: bombas no facho vão explodir!',masp:'Curadoria nova: os cavaletes vão mudar!',inhotim:'O jardim está brotando!',guggenheim:'A esfera vai rolar: saia da rampa!',uffizi:'As estátuas vão olhar: saia do corredor!'};
let said=null;
APP.on((e,G)=>{if(!G)return;
 if(e.t==='mapfx'){if(e.k==='warn'&&said!==G){said=G;APP.toast(TXT[e.id]);}
  if(e.k==='go'&&e.id==='grafica'&&G.m.c)for(let i=0;i<9;i++)APP.burst(G.m.c[0]+(i%3)-1,G.m.c[1]+(i/3|0)-1,'#d8cfb8',4);}
 if(e.t==='portal'){APP.burst(e.x,e.y,'#efe6d2',9);}});
})();
