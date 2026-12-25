
const T=64,COLS=15,ROWS=11,W=COLS*T,H=ROWS*T,INK='#2b2230';
function mk(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return [c,c.getContext('2d')];}
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const R=(a,b)=>a+Math.random()*(b-a);
/* traço de mão: contorno irregular e tinta levemente fora de registro, como serigrafia */
let js=99;const J=a=>{js=(js*48271)%2147483647;return (js/2147483647-.5)*a;};
function paint(g,pts,fill,line,close){
 g.lineJoin=g.lineCap='round';
 const trace=(dx,dy,j)=>{g.beginPath();g.moveTo(pts[0][0]+dx,pts[0][1]+dy);for(let i=1;i<pts.length;i++)g.lineTo(pts[i][0]+dx+J(j),pts[i][1]+dy+J(j));if(close)g.closePath();};
 if(fill){trace(1.1,.8,.5);g.fillStyle=fill;g.fill();}
 if(line){g.strokeStyle=INK;g.lineWidth=line*.72*(1+J(.25));trace(0,0,1.1);g.stroke();if(line>2.2){const ga=g.globalAlpha;g.lineWidth=.6;g.globalAlpha=ga*.35;trace(-.8,-.6,2);g.stroke();g.globalAlpha=ga;}}
}
function ell(g,x,y,rx,ry,fill,line=3,rot=0){const n=Math.max(10,Math.min(30,(rx+ry)/1.6|0)),c=Math.cos(rot),s=Math.sin(rot),p=[];for(let i=0;i<n;i++){const t=i/n*6.2832,u=Math.cos(t)*rx,v=Math.sin(t)*ry;p.push([x+u*c-v*s,y+u*s+v*c]);}paint(g,p,fill,line,true);}
function path(g,q,fill,line=3,close=true){const p=[[q[0],q[1]]];let x=q[0],y=q[1];for(let i=2;i<q.length;i+=4){for(let k=1;k<=5;k++){const t=k/5,u=1-t;p.push([u*u*x+2*u*t*q[i]+t*t*q[i+2],u*u*y+2*u*t*q[i+1]+t*t*q[i+3]]);}x=q[i+2];y=q[i+3];}paint(g,p,fill,line,close);}
function rr(g,x,y,w,h,r,fill,line=3){const p=[],m=Math.min(r,w/2,h/2),arc=(cx,cy,a)=>{for(let k=0;k<=3;k++){const t=a+k*.5236;p.push([cx+Math.cos(t)*m,cy+Math.sin(t)*m]);}};
 const side=(x1,y1,x2,y2)=>{const n=Math.max(1,Math.hypot(x2-x1,y2-y1)/14|0);for(let k=1;k<n;k++)p.push([x1+(x2-x1)*k/n,y1+(y2-y1)*k/n]);};
 arc(x+m,y+m,Math.PI);side(x+m,y,x+w-m,y);arc(x+w-m,y+m,-Math.PI/2);side(x+w,y+m,x+w,y+h-m);arc(x+w-m,y+h-m,0);side(x+w-m,y+h,x+m,y+h);arc(x+m,y+h-m,Math.PI/2);side(x,y+h-m,x,y+m);paint(g,p,fill,line,true);}
function stroke(g,x,y,x2,y2,c,w){g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.beginPath();g.moveTo(x,y);g.lineTo(x2,y2);g.stroke();}

/* ---------- artistas ---------- */
const ARTISTS=[
 {id:'vincent',nome:'Vincent',movimento:'Pós-impressionismo',cor:'#f4b81c',pele:'#efbd94',cabelo:'#d96a1d',roupa:'#2f6f8f',calca:'#3d4a6b'},
 {id:'leonardo',nome:'Leonardo',movimento:'Renascimento',cor:'#c94f2c',pele:'#eac1a0',cabelo:'#d9d4c8',roupa:'#9b3b2e',calca:'#5a3b2a'},
 {id:'artemisia',nome:'Artemisia',movimento:'Barroco',cor:'#8b3fc4',pele:'#f0c3a2',cabelo:'#5b2b1c',roupa:'#6b2f78',calca:'#3c1d46'},
 {id:'hokusai',nome:'Hokusai',movimento:'Ukiyo-e',cor:'#1f8fd0',pele:'#e8b98c',cabelo:'#4b4b55',roupa:'#1d3f72',calca:'#22304d'}];

// dir: 0 baixo,1 esquerda,2 direita,3 cima ; f: 0..3 passo, 4 vitória, 5 derrota
function drawArtist(g,a,dir,f){
 g.save();g.translate(48,100);
 if(dir===2){g.scale(-1,1);dir=1;}
 const side=dir===1,back=dir===3,sw=[0,1,0,-1][f]||0,bob=f===1||f===3?-3:0;
 // pernas
 for(const s of [-1,1]){const l=s*sw*(side?9:0),up=side?0:Math.max(0,s*sw)*5;
  path(g,[s*9-7+l,-24, s*9-8+l,-10, s*9-6+l,-4-up, s*9+l,-4-up, s*9+6+l,-4-up, s*9+7+l,-14, s*9+6+l,-24],a.calca);
  ell(g,s*10+l+(side?-3:0),-3-up,9,6,'#4a2c1f');ell(g,s*10+l-(side?6:3),-6-up,3,1.6,'rgba(255,255,255,.45)',0);}
 g.translate(0,bob);
 // tronco
 path(g,[-19,-48, -26,-30, -22,-18, 0,-14, 22,-18, 26,-30, 19,-48, 0,-56, -19,-48],a.roupa);
 if(a.id==='vincent'&&!back){stroke(g,-5,-46,-2,-20,'#8fc0d0',3);for(const y of[-40,-30,-21])ell(g,3,y,2.4,2.4,'#f4d35e',1.5);
  for(let i=0;i<7;i++)stroke(g,-17+i*2,-42+i*3.4,-12+i*2,-39+i*3.4,'#4d94b0',2);}
 if(a.id==='leonardo'){path(g,[-20,-46, -34,-22, -26,-10, -16,-18, -12,-34, -14,-44, -20,-46],'#5e2320');stroke(g,-18,-27,18,-27,'#d9a441',5);if(!back){ell(g,0,-27,6,6,'#e8c15a',2);for(let i=0;i<8;i++){const t=i*.8;stroke(g,Math.cos(t)*5,-27+Math.sin(t)*5,Math.cos(t)*8,-27+Math.sin(t)*8,'#e8c15a',2);}}}
 if(a.id==='artemisia'){path(g,[-22,-30, -30,-14, -24,-6, 0,-9, 24,-6, 30,-14, 22,-30, 0,-26, -22,-30],a.roupa);if(!back){path(g,[-13,-49, 0,-34, 13,-49, 0,-53, -13,-49],'#f6ead2',2);ell(g,0,-36,3,3,'#e8c15a',1.5);}stroke(g,-21,-28,21,-28,'#e8c15a',3);stroke(g,-14,-24,-17,-10,'#8d479b',2);stroke(g,14,-24,17,-10,'#8d479b',2);}
 if(a.id==='hokusai'){if(!back){path(g,[-14,-50, -4,-36, 6,-24, 10,-30, 12,-42, 14,-50, 0,-54, -14,-50],'#f1e6cc',2);stroke(g,-13,-50,8,-25,INK,2);}
  stroke(g,-22,-25,22,-25,'#c8452f',8);for(let i=0;i<3;i++){g.strokeStyle='#dbe9f6';g.lineWidth=2;g.beginPath();g.arc(-14+i*14,-18,5,Math.PI,6.4);g.stroke();}}
 // braços
 const arm=(x,s,dy)=>{const hy=f===4?-66:-24+dy,hx=f===4?x+s*14:x+s*5;path(g,[x-s*3,-45, x+s*10,-40, hx+s*3,hy, hx-s*4,hy+3, hx-s*8,hy+2, x-s*4,-32, x-s*3,-35],a.roupa);ell(g,hx,hy+3,6,6,a.pele,2.5);return[hx,hy+3];};
 let hand;
 if(side){hand=arm(-2,-1,sw*3);}else{arm(-18,-1,-sw*4);hand=arm(18,1,sw*4);}
 // pincel na mão
 g.save();g.translate(hand[0],hand[1]);g.rotate(side?-.7:.6);stroke(g,0,8,0,-20,'#8a5a32',4);rr(g,-3,-24,6,6,1,'#b8b8b8',1.5);path(g,[-4,-24, -6,-34, 0,-39, 6,-34, 4,-24],a.cor,2);g.restore();
 // cabeça
 const hx=side?-3:0,hy=-72;
 if(a.id==='artemisia'){ell(g,hx+(side?18:0),hy-(back?0:4),back?29:side?16:31,back?31:29,a.cabelo);ell(g,hx+(side?20:0),hy-28,14,11,a.cabelo);}
 if(a.id==='leonardo')path(g,[hx-27,hy-8, hx-40,hy+22, hx-22,hy+28, hx,hy+20, hx+22,hy+28, hx+40,hy+22, hx+27,hy-8],a.cabelo);
 if(!side){ell(g,hx-25,hy+3,6,8,a.pele);ell(g,hx+25,hy+3,6,8,a.pele);}
 ell(g,hx,hy,26,25,a.pele);
 if(side){ell(g,hx-25,hy+6,6,5,a.pele,2.5);ell(g,hx+7,hy+4,5,7,a.pele,2);}
 if(back){
  if(a.id!=='hokusai')path(g,[hx-27,hy, hx-28,hy-30, hx,hy-28, hx+28,hy-30, hx+27,hy, hx+22,hy+26, hx,hy+24, hx-22,hy+26, hx-27,hy],a.cabelo);
  else{ell(g,hx,hy+4,25,21,'#d6a77c',0);path(g,[hx-24,hy+8, hx,hy+30, hx+24,hy+8, hx,hy+16, hx-24,hy+8],a.cabelo,2);ell(g,hx,hy-27,8,8,a.cabelo);}
 }else{
  const ex=side?[-15]:[-10,10];
  for(const x of ex){
   if(f===5){stroke(g,hx+x-4,hy-4,hx+x+4,hy+4,INK,3);stroke(g,hx+x+4,hy-4,hx+x-4,hy+4,INK,3);}
   else if(f===4){g.strokeStyle=INK;g.lineWidth=3;g.beginPath();g.arc(hx+x,hy+2,5,Math.PI,0);g.stroke();}
   else{ell(g,hx+x,hy+1,5.5,6.5,'#fff',2);ell(g,hx+x-(side?1.5:0),hy+2,3,4,a.id==='vincent'?'#2c7a63':'#2b1a12',0);ell(g,hx+x+1,hy,1.3,1.3,'#fff',0);}
   stroke(g,hx+x-6,hy-9,hx+x+5,hy-11+(x<0?2:-1),a.id==='leonardo'||a.id==='hokusai'?'#8d877c':a.cabelo,4);
  }
  ell(g,hx+(side?-19:-17),hy+10,5,3,'rgba(230,90,80,.4)',0);if(!side)ell(g,hx+17,hy+10,5,3,'rgba(230,90,80,.4)',0);
  const mx=hx+(side?-16:0);
  if(!side)path(g,[hx-2,hy+3, hx-6,hy+11, hx+2,hy+11],null,2,false);
  if(a.id==='vincent'){path(g,[mx-(side?6:19),hy+9, hx-18,hy+32, hx+(side?-6:0),hy+33, hx+18,hy+28, mx+(side?16:19),hy+9, mx,hy+22, mx-(side?6:19),hy+9],a.cabelo);for(let i=-2;i<3;i++)stroke(g,mx+i*5,hy+20,mx+i*6,hy+27,'#f2933d',2);stroke(g,mx-7,hy+14,mx+7,hy+14,INK,2.5);}
  else if(a.id==='leonardo'){path(g,[mx-(side?7:17),hy+9, mx-20,hy+34, mx-6,hy+38, mx,hy+50, mx+8,hy+38, mx+22,hy+34, mx+(side?16:17),hy+9, mx,hy+18, mx-(side?7:17),hy+9],a.cabelo);stroke(g,mx-6,hy+22,mx-3,hy+38,'#b5b0a4',2);stroke(g,mx+6,hy+22,mx+4,hy+36,'#b5b0a4',2);stroke(g,mx-8,hy+14,mx+8,hy+14,'#f3efe6',4);}
  else{if(f===5){ell(g,mx,hy+15,4,5,'#7c2b26',2);}else{path(g,[mx-7,hy+13, mx,hy+21, mx+7,hy+13, mx,hy+15, mx-7,hy+13],'#8d2f2a',2);}
   if(a.id==='hokusai'){stroke(g,mx-10,hy+11,mx-3,hy+10,'#77737a',3);stroke(g,mx+3,hy+10,mx+10,hy+11,'#77737a',3);path(g,[mx-5,hy+22, mx,hy+34, mx+5,hy+22],a.cabelo,2);}}
  if(a.id==='hokusai'){ell(g,hx+(side?8:0),hy-27,8,8,a.cabelo);for(const s of side?[1]:[-1,1])path(g,[hx+s*17,hy-18, hx+s*30,hy-8, hx+s*25,hy+8, hx+s*23,hy-6, hx+s*17,hy-18],a.cabelo,2);stroke(g,hx-9,hy-15,hx+8,hy-15,'#c89a72',2);}
  if(a.id==='artemisia'){path(g,[hx-27,hy+2, hx-30,hy-30, hx+4,hy-27, hx+30,hy-26, hx+27,hy+4, hx+18,hy-16, hx+4,hy-15, hx-6,hy-8, hx-27,hy+2],a.cabelo);if(!side){ell(g,hx-25,hy+14,3,3,'#f6ead2',1.5);ell(g,hx+25,hy+14,3,3,'#f6ead2',1.5);}}
 }
 if(a.id==='vincent'){ // chapéu de palha
  ell(g,hx,hy-18,37,11,'#e8b84a');path(g,[hx-22,hy-19, hx-20,hy-45, hx,hy-43, hx+20,hy-45, hx+22,hy-19, hx,hy-13, hx-22,hy-19],'#f2c957');stroke(g,hx-21,hy-23,hx+21,hy-23,'#2f6f8f',5);for(let i=-3;i<4;i++)stroke(g,hx+i*6,hy-39,hx+i*6+3,hy-29,'#c99632',2);for(let i=-5;i<6;i++)stroke(g,hx+i*6,hy-14,hx+i*7,hy-11,'#c99632',2);}
 if(a.id==='leonardo'){path(g,[hx-27,hy-14, hx-34,hy-40, hx,hy-36, hx+36,hy-42, hx+27,hy-14, hx,hy-26, hx-27,hy-14],'#8c2f26');path(g,[hx+14,hy-30, hx+22,hy-58, hx+38,hy-54, hx+26,hy-46, hx+14,hy-30],'#f1e6cc',2);stroke(g,hx+15,hy-30,hx+33,hy-52,'#9a8d70',1.5);}
 g.restore();
}
const SPR=ARTISTS.map(a=>[0,1,2,3].map(d=>[0,1,2,3,4,5].map(f=>{const[c,g]=mk(96,108);drawArtist(g,a,d,f);return c;})));

/* ---------- cenário ---------- */
function makeFloor(){
 const[c,g]=mk(W,H);seed=11;
 for(let y=0;y<H;y+=32){let x=-rnd()*90;while(x<W){const w=90+rnd()*120,l=47+rnd()*5;g.fillStyle=`hsl(${29+rnd()*5},${27+rnd()*6}%,${l}%)`;g.fillRect(x,y,w,32);
   for(let i=0;i<9;i++){g.strokeStyle=`hsla(25,50%,${rnd()<.5?l-12:l+10}%,.5)`;g.lineWidth=1+rnd()*2;const yy=y+3+rnd()*26,xx=x+rnd()*w*.6;g.beginPath();g.moveTo(xx,yy);g.bezierCurveTo(xx+20,yy-3,xx+40,yy+3,Math.min(x+w,xx+30+rnd()*60),yy);g.stroke();}
   g.fillStyle=INK+'66';g.fillRect(x,y,2,32);g.fillRect(x+6,y+7,3,3);g.fillRect(x+6,y+23,3,3);x+=w;}
  g.fillStyle='rgba(50,20,5,.45)';g.fillRect(0,y,W,2);}
 // tapete
 g.save();g.globalAlpha=.3;rr(g,T*4+10,T*3+10,T*7-20,T*5-20,18,'#8c3b33',4);rr(g,T*4+26,T*3+26,T*7-52,T*5-52,10,null,3);
 for(let i=0;i<40;i++){const x=T*4+40+rnd()*(T*7-90),y=T*3+40+rnd()*(T*5-90);stroke(g,x,y,x+14,y+4,['#e9b44c','#2f6f8f','#f1e6cc'][i%3],5);}g.restore();
 // respingos antigos e papéis
 for(let i=0;i<22;i++){g.fillStyle=['#2f6f8f','#f4b81c','#6b9a46','#c94f2c','#f1e6cc'][i%5]+'77';const x=rnd()*W,y=rnd()*H;for(let j=0;j<6;j++){g.beginPath();g.arc(x+rnd()*26-13,y+rnd()*26-13,j?1+rnd()*3:4+rnd()*5,0,7);g.fill();}}
 for(let i=0;i<4;i++){g.save();g.translate(T+rnd()*(W-2*T),T+rnd()*(H-2*T));g.rotate(rnd()*6);rr(g,-14,-18,28,36,2,'#efe4c8',1.5);for(let j=0;j<5;j++)stroke(g,-8,-10+j*6,-2+rnd()*11,-9+j*6,'#7a6a52',1.2);g.restore();}
 const v=g.createRadialGradient(W/2,H/2,H*.25,W/2,H/2,W*.65);v.addColorStop(0,'rgba(255,210,130,.12)');v.addColorStop(1,'rgba(20,10,50,.5)');g.fillStyle=v;g.fillRect(0,0,W,H);
 return c;
}
function makeWall(k){ // blocos fixos e borda
 const[c,g]=mk(T,T+20);g.translate(0,20);
 if(k==='borda'){rr(g,1,-18,62,40,4,'#34446a',2);rr(g,1,20,62,42,3,'#242e4c',2);seed=3;for(let i=0;i<22;i++){const x=6+rnd()*46,y=-13+rnd()*30;stroke(g,x,y,x+10,y+rnd()*6-3,['#46597f','#2c3a5e','#a99a6a','#526a92'][i%4],3.5);}stroke(g,4,21,60,21,'#a88c5c',3);}
 else if(k==='busto'){rr(g,10,36,44,26,3,'#d8cdb8');rr(g,6,30,52,10,2,'#e9dfcc');path(g,[14,31, 14,14, 26,12, 32,18, 38,12, 50,14, 50,31],'#efe8da');ell(g,32,-1,13,15,'#efe8da');path(g,[19,0, 14,-22, 32,-18, 50,-22, 45,4, 42,-8, 32,-10, 24,-8, 19,0],'#d9cfbb');stroke(g,25,-1,29,-1,INK,2);stroke(g,36,-1,40,-1,INK,2);stroke(g,32,-1,31,6,'#a99d86',2);stroke(g,28,10,36,10,INK,1.5);stroke(g,40,8,46,26,'#e2467a',4);}
 else{ // móvel com vaso ou tintas
  rr(g,4,14,56,48,6,'#6e4020');rr(g,2,4,60,20,5,'#a86a33');stroke(g,8,9,54,9,'#cf9355',3);rr(g,11,30,42,26,4,'#83502a',2);ell(g,32,43,4,4,'#e9b44c',2);
  if(k==='vaso'){for(let i=0;i<5;i++){const x=14+i*9,y=-10+(i%2)*9;stroke(g,32,2,x,y,'#3f6b2f',3);for(let p=0;p<10;p++){const t=p*.628;ell(g,x+Math.cos(t)*7,y+Math.sin(t)*7,5,2.6,'#f6c21f',1,t);}ell(g,x,y,4.5,4.5,'#6b3a12',1.5);}path(g,[20,-2, 16,16, 26,18, 40,18, 46,14, 44,-2, 32,2],'#d8913a');stroke(g,19,6,45,6,'#2f6f8f',4);}
  else{for(const[x,col,h]of[[10,'#2f6f8f',22],[25,'#c94f2c',28],[42,'#6b9a46',18]]){rr(g,x,10-h,13,h,3,'#d9d6cc',2);rr(g,x,13-h,13,h*.45,1,col,0);rr(g,x+3,5-h,7,6,1,'#777',1.5);}}
 }
 return c;
}
function makeSoft(k){ // destrutíveis
 const[c,g]=mk(T,T+20);g.translate(0,20);ell(g,34,58,28,8,'rgba(20,5,0,.35)',0);
 if(k===0){ // caixa
  rr(g,6,8,52,52,5,'#b9783b');rr(g,6,0,52,16,5,'#dca05a');rr(g,13,23,38,30,3,'#9c5f2c',2);stroke(g,15,25,49,51,'#c98c4c',7);stroke(g,7,19,57,19,INK,2);for(const[x,y]of[[10,21],[54,21],[10,55],[54,55]])ell(g,x,y,2,2,'#4a3a2a',1);ell(g,40,7,7,3,'#c94f2c',0);}
 if(k===1||k===3){ // tela no cavalete
  stroke(g,14,60,30,-12,'#7a4a24',6);stroke(g,50,60,34,-12,'#7a4a24',6);stroke(g,32,58,32,-12,'#5d3718',5);rr(g,6,-8,52,46,3,'#f3ead0');if(k===3){rr(g,10,-4,44,38,2,'#e8dcbc',0);for(const[x,y,r,c]of[[22,8,9,'#e2467a'],[42,18,12,'#2f8fd0'],[24,25,7,'#f4b81c']])ell(g,x,y,r,r*.8,c,1.5);stroke(g,14,30,50,2,INK,2.5);rr(g,8,38,48,6,2,'#8a562a',2);return c;}rr(g,10,-4,44,38,2,'#2a3f7e',0);seed=5;for(let i=0;i<16;i++){const x=14+rnd()*32,y=rnd()*16;stroke(g,x,y,x+7,y-2,['#7fb0d8','#f6d04a','#4867ad'][i%3],3);}ell(g,44,5,5,5,'#f6d04a',0);rr(g,10,22,44,12,0,'#d9a62f',0);path(g,[18,34, 15,14, 22,2, 25,20, 24,34],'#1d3a2a',0);rr(g,8,38,48,6,2,'#8a562a',2);}
 if(k===2){ // jarro de cerâmica
  path(g,[18,8, -2,34, 14,54, 20,62, 32,62, 46,62, 50,54, 66,34, 46,8],'#c96f3f');rr(g,19,-4,26,14,4,'#d9854f');ell(g,32,-3,15,5,'#7a3a20',2.5);stroke(g,9,30,55,30,'#2f6f8f',7);stroke(g,12,40,52,40,'#f1e6cc',3);stroke(g,17,18,13,27,'rgba(255,255,255,.55)',4);for(let i=0;i<4;i++)ell(g,16+i*11,30,2.5,2.5,'#f4b81c',0);}
 return c;
}
const WALLS={borda:makeWall('borda'),vaso:makeWall('vaso'),tinta:makeWall('tinta'),busto:makeWall('busto')},SOFT=[0,1,2,3].map(makeSoft);

/* ---------- itens ---------- */
const ITEMS={tubo:'+1 bomba',pincel:'+ alcance',tenis:'+ velocidade',espatula:'chuta bombas',verniz:'escudo',crise:'controles invertidos!'};
const ICON={};
for(const k in ITEMS){const[c,g]=mk(52,52);ell(g,26,26,23,23,k==='crise'?'#4b2a5e':'#fff3d6',3.5);ell(g,26,26,18,18,null,0);
 if(k==='tubo'){g.save();g.translate(26,26);g.rotate(.6);rr(g,-9,-10,18,24,4,'#cfd4da',2.5);rr(g,-9,-3,18,10,0,'#d9482f',0);rr(g,-5,-17,10,7,2,'#555',2);rr(g,-10,13,20,5,1,'#999',2);g.restore();}
 if(k==='pincel'){stroke(g,13,40,31,22,'#8a5a32',6);stroke(g,30,23,34,19,'#aaa',8);path(g,[31,17, 32,7, 45,7, 43,20, 36,22],'#2f8fd0',2.5);}
 if(k==='tenis'){path(g,[10,18, 8,36, 14,38, 40,39, 45,34, 42,27, 30,27, 24,15, 10,18],'#e8503a',2.5);rr(g,9,35,36,6,3,'#fff',2);ell(g,34,31,3,2,'#f4b81c',0);ell(g,18,26,3,3,'#2f8fd0',0);}
 if(k==='espatula'){stroke(g,14,40,25,29,'#8a5a32',7);path(g,[22,28, 30,9, 43,10, 42,22, 30,33],'#c9d2da',2.5);}
 if(k==='verniz'){path(g,[26,8, 42,14, 40,32, 26,45, 12,32, 10,14, 26,8],'#4fb3bf',3);path(g,[26,15, 32,25, 26,35, 20,25, 26,15],'#e8fbff',0);}
 if(k==='crise'){g.strokeStyle='#ffcf4d';g.lineWidth=4;g.beginPath();for(let t=0;t<14;t+=.3){const r=t*1.25;g.lineTo(26+Math.cos(t)*r,26+Math.sin(t)*r);}g.stroke();}
 ICON[k]=c;}
/* manchas pré-desenhadas por cor */
function blot(g,x,y,r,cor){g.fillStyle=cor;g.beginPath();const n=18;for(let i=0;i<=n;i++){const a=i/n*6.283,k=r*(i%2?R(.55,.85):R(.9,1.3));const px=x+Math.cos(a)*k,py=y+Math.sin(a)*k;i?g.quadraticCurveTo(x+Math.cos(a-.17)*r*1.15,y+Math.sin(a-.17)*r*1.15,px,py):g.moveTo(px,py);}g.fill();
 for(let i=0;i<9;i++){const a=R(0,6.3),d=R(r,r*1.9);g.beginPath();g.arc(x+Math.cos(a)*d,y+Math.sin(a)*d,R(1,r*.17),0,7);g.fill();}}

/* grão de papel e de impressão */
const GRAIN=(()=>{const[c,g]=mk(256,256);const d=g.createImageData(256,256);for(let i=0;i<d.data.length;i+=4){const v=Math.random()<.5?255:30;d.data[i]=v;d.data[i+1]=v*.95;d.data[i+2]=v*.85;d.data[i+3]=Math.random()*26;}g.putImageData(d,0,0);return c;})();
function torn(g,x,y,w,h,fill,sh=true){const p=[];const e=(x1,y1,x2,y2)=>{const n=Math.max(2,Math.hypot(x2-x1,y2-y1)/11|0);for(let k=0;k<n;k++)p.push([x1+(x2-x1)*k/n+J(3.5),y1+(y2-y1)*k/n+J(3.5)]);};e(x,y,x+w,y);e(x+w,y,x+w,y+h);e(x+w,y+h,x,y+h);e(x,y+h,x,y);
 const tr=(dx,dy)=>{g.beginPath();p.forEach((q,i)=>i?g.lineTo(q[0]+dx,q[1]+dy):g.moveTo(q[0]+dx,q[1]+dy));g.closePath();};if(sh){tr(4,5);g.fillStyle='rgba(20,8,6,.45)';g.fill();}tr(0,0);g.fillStyle=fill;g.fill();}
