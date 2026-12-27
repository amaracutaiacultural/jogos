/* Visual A: Cordel (xilogravura: papel, traço preto grosso, cor chapada). */
'use strict';
(()=>{
const INK='#1d1612',PAPEL='#eadbb8';
const fim=(g,c,lw=2.4)=>{g.fillStyle=c;g.fill();g.strokeStyle=INK;g.lineWidth=lw;g.stroke()};
const tom=c=>mix(c,'#8a5a30',.12);
const S={id:'a',nomeEstilo:'Cordel',nota:'Xilogravura: papel, traço preto grosso e cores chapadas.',ringEdge:INK,claro:true,
 box(g,x,y,w,h,c,r=3){g.beginPath();g.roundRect(x,y,w,h,r);fim(g,tom(c))},
 ball(g,x,y,rx,ry,c){elipse(g,x,y,rx,ry);fim(g,tom(c),Math.min(2.6,rx*.5))},
 poly(g,p,c){raioPath(g,p);fim(g,tom(c),2)},
 arm(g,a,m,b,c){g.beginPath();g.moveTo(...a);g.quadraticCurveTo(m[0],m[1],b[0],b[1]);g.strokeStyle=INK;g.lineWidth=11;g.stroke();g.strokeStyle=tom(c);g.lineWidth=6;g.stroke()},
 body:bodyTop,
 floor(g,x0,x1,y0,y1){const base=mix(PAPEL,MAPC.floor[0],.09);
  const t=sprite('a|chao|'+MAPI,240,240,0,0,c=>{c.fillStyle=base;c.fillRect(0,0,241,241);const R=mulberry(7+MAPI);
   for(let i=0;i<260;i++){c.fillStyle=R()<.5?'rgba(90,60,30,.13)':'rgba(255,250,230,.3)';c.fillRect(R()*236,R()*236,1+R()*2,1+R()*2)}
   for(let i=0;i<9;i++){const x=(i%3)*80+10+R()*36,y=(i/3|0)*80+14+R()*40;for(let k=0;k<3;k++)traco(c,x+k*7,y,x+k*7+10,y-5,'rgba(60,40,25,.26)',1.8)}});
  for(let x=Math.max(0,Math.floor(x0/240)*240);x<Math.min(W,x1);x+=240)for(let y=Math.max(0,Math.floor(y0/240)*240);y<Math.min(H,y1);y+=240){const w=Math.min(240,W-x),h=Math.min(240,H-y),k=t.c.width/240;g.drawImage(t.c,0,0,w*k,h*k,x,y,w,h)}
  if(MAPC.st==='vulcao'){g.strokeStyle='rgba(194,59,34,.55)';g.lineWidth=3;for(const c of MAPC.crk){g.beginPath();g.moveTo(c[0][0],c[0][1]);for(const q of c)g.lineTo(q[0],q[1]);g.stroke()}}},
 wall(g,w,h,col,i){const c=mix(col,'#b9623a',.35),frente=escura(c,.3);
  g.fillStyle=INK;g.fillRect(9,9,w,h);g.fillStyle=c;g.fillRect(0,-12,w,h);g.fillStyle=frente;g.fillRect(0,h-12,w,12);
  g.save();g.beginPath();g.rect(0,h-12,w,12);g.clip();for(let x=-6;x<w+12;x+=8)traco(g,x,h,x+5,h-12,INK,2);g.restore();
  g.lineCap='butt';
  if(w<=64&&h<=64){g.strokeStyle=INK;g.lineWidth=3;g.strokeRect(5,-7,w-10,h-10);traco(g,5,-7,w-5,h-17,INK,3);traco(g,w-5,-7,5,h-17,INK,3)}
  else{const bh=20;let j=0;for(let y=-12;y<h-12;y+=bh,j++){if(y>-12)traco(g,0,y,w,y,INK,2);for(let x=(j%2?18:36);x<w-6;x+=36)traco(g,x,y,x,Math.min(y+bh,h-12),INK,2)}}
  g.strokeStyle=INK;g.lineWidth=3.5;g.strokeRect(0,-12,w,h);g.strokeRect(0,h-12,w,12)},
 outer(g,w){g.fillStyle=INK;g.fillRect(w[0],w[1],w[2],w[3]);g.fillStyle=mix(MAPC.wall[0],'#3a2a1c',.6);g.fillRect(w[0]+3,w[1]-9,w[2]-6,w[3]+4);const h=w[2]>w[3];for(let k=14;k<(h?w[2]:w[3])-8;k+=28)h?traco(g,w[0]+k,w[1]-6,w[0]+k-10,w[1]+w[3]-8,INK,3):traco(g,w[0]+6,w[1]+k,w[0]+w[2]-6,w[1]+k-10,INK,3)},
 zoneEdge(g,z){g.strokeStyle=INK;g.lineWidth=5;g.strokeRect(z.x,z.y,z.w,z.h)},
 pickBase(g,arm,cor){const w=arm?52:36;g.fillStyle=INK;g.fillRect(-w/2+4,-14,w,36);g.beginPath();g.roundRect(-w/2,-18,w,36,3);fim(g,'#f7ecd0',3.5);g.fillStyle=cor;g.fillRect(-w/2+4,11,w-8,3)},
 label(g,s,x,y,t){g.font='400 '+(t+1)+'px Anton,Archivo,sans-serif';const w=g.measureText(s).width+12;g.fillStyle=INK;g.fillRect(x-w/2,y-8,w,17);g.fillStyle=PAPEL;g.textAlign='center';g.textBaseline='middle';g.fillText(s,x,y+1)},
 tiro:{n:INK,fury:'#c2501a',s:'#1f6a8a',r:'#a3237f',lb:'rgba(29,22,18,.85)',lc:'#d9d0ff'},
 bala(g,p,tl,c,lw){const x=p.x-p.vx*tl,y=p.y-p.vy*tl;traco(g,x,y,p.x,p.y,'#f7ecd0',lw+2.5);traco(g,x,y,p.x,p.y,c,lw);g.fillStyle=c;elipse(g,p.x,p.y,lw+1.2,lw+1.2);g.fill()},
 nome:c=>mix(c,'#1d1612',.45),
 tag(g,n,x,y,hp,c){g.font='400 14px Anton,Archivo,sans-serif';const w=Math.max(52,g.measureText(n.toUpperCase()).width+16);g.beginPath();g.roundRect(x-w/2,y-13,w,21,2);fim(g,'#f7ecd0',2.5);g.fillStyle=INK;g.textAlign='center';g.textBaseline='middle';g.fillText(n.toUpperCase(),x,y-1);g.fillRect(x-25,y+9,50,8);g.fillStyle=mix(c,'#c23b22',.15);g.fillRect(x-23,y+11,46*hp,4)},
 text(g,s,x,y,t,c,al='left',semFundo,max){g.font=S.hud.f(t);g.textAlign=al;g.textBaseline='middle';if(!semFundo){g.lineWidth=4;g.strokeStyle=c===INK?PAPEL:INK;g.strokeText(s,x,y)}g.fillStyle=c;g.fillText(s,x,y,max)},
 panel(g,x,y,w,h,r=3){g.fillStyle='rgba(29,22,18,.8)';g.beginPath();g.roundRect(x+3,y+3,w,h,r);g.fill();g.beginPath();g.roundRect(x,y,w,h,r);fim(g,'#f7ecd0',2.5)},
 hud:{f:t=>'400 '+(t+1)+'px Anton,Archivo,sans-serif',tinta:INK,trilho:'#d9c9a4',ok:'#4d7a3a',meio:'#c98a12',mal:'#c23b22'}};
VIS.add(S)})();
