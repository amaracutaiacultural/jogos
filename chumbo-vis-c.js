/* Visual C: Massinha (brinquedo de massinha: bonecos com rosto, tudo redondo e colorido). */
'use strict';
(()=>{
const TINTA='#5a2f16',CREME='#fff6ea';
const barro=(g,x,y,rx,ry,c)=>{const gr=g.createRadialGradient(x-rx*.35,y-ry*.45,Math.min(rx,ry)*.1,x,y,Math.max(rx,ry)*1.35);gr.addColorStop(0,clara(c,.45));gr.addColorStop(.45,c);gr.addColorStop(1,escura(c,.28));return gr};
const S={id:'c',nomeEstilo:'Massinha',nota:'Brinquedo de massinha: bonecos com rosto, tudo redondo e colorido.',ringEdge:'#5a2f16',claro:true,tagUp:52,
 box(g,x,y,w,h,c,r=6){g.beginPath();g.roundRect(x,y,w,h,Math.min(r+2,w/2,h/2));const gr=g.createLinearGradient(x,y,x,y+h);gr.addColorStop(0,clara(c,.38));gr.addColorStop(1,escura(c,.2));g.fillStyle=gr;g.fill();g.strokeStyle=escura(c,.42);g.lineWidth=1.3;g.stroke()},
 ball(g,x,y,rx,ry,c){elipse(g,x,y,rx,ry);g.fillStyle=barro(g,x,y,rx,ry,c);g.fill();g.strokeStyle=escura(c,.38);g.lineWidth=Math.min(1.2,rx*.3);g.stroke()},
 poly(g,p,c){raioPath(g,p);g.fillStyle=c;g.fill();g.strokeStyle=escura(c,.42);g.lineWidth=2;g.stroke()},
 floor(g,x0,x1,y0,y1){const base=mix(MAPC.floor[0],'#ffe3c2',.82);
  const t=sprite('c|chao|'+MAPI,200,200,0,0,c=>{c.fillStyle=escura(base,.08);c.fillRect(0,0,201,201);const R=mulberry(31+MAPI);
   for(let x=0;x<2;x++)for(let y=0;y<2;y++){c.beginPath();c.roundRect(x*100+4,y*100+4,92,92,22);c.fillStyle=(x+y)%2?base:clara(base,.22);c.fill()}
   for(let i=0;i<60;i++){c.fillStyle='rgba(150,90,50,.16)';elipse(c,R()*200,R()*200,1+R()*2.6,1+R()*2);c.fill()}});
  for(let x=Math.max(0,Math.floor(x0/200)*200);x<Math.min(W,x1);x+=200)for(let y=Math.max(0,Math.floor(y0/200)*200);y<Math.min(H,y1);y+=200){const w=Math.min(200,W-x),h=Math.min(200,H-y),k=t.c.width/200;g.drawImage(t.c,0,0,w*k,h*k,x,y,w,h)}
  if(MAPC.st==='vulcao'){g.strokeStyle='rgba(232,80,50,.5)';g.lineWidth=5;g.lineCap='round';for(const c of MAPC.crk){g.beginPath();g.moveTo(c[0][0],c[0][1]);for(const q of c)g.lineTo(q[0],q[1]);g.stroke()}}},
 wall(g,w,h,col){const small=w<=64&&h<=64,c=mix(col,'#ffd9b0',.22);
  g.fillStyle='rgba(90,50,30,.26)';g.beginPath();g.roundRect(10,4,w,h+8,16);g.fill();
  g.fillStyle=escura(c,.32);g.beginPath();g.roundRect(0,-12,w,h+12,14);g.fill();
  S.box(g,0,-14,w,h,c,12);g.fillStyle='rgba(255,255,255,.35)';g.beginPath();g.roundRect(7,-9,w-14,Math.min(8,h*.2),4);g.fill();
  if(small)S.ball(g,w/2,h/2-12,Math.min(10,w/4),Math.min(8,h/4),clara(c,.15));
  else{const vert=h>w;for(let k=28;k<(vert?h:w)-14;k+=42)S.ball(g,vert?w/2:k,vert?-14+k:h/2-12,10,8,clara(c,.08))}},
 outer(g,w){const c=mix(MAPC.wall[1],'#e7b98d',.35);g.fillStyle=escura(c,.3);g.fillRect(w[0],w[1],w[2],w[3]);g.fillStyle=c;g.fillRect(w[0],w[1]-10,w[2],w[3]);const h=w[2]>w[3];for(let k=20;k<(h?w[2]:w[3])-10;k+=40)S.ball(g,h?w[0]+k:w[0]+w[2]/2,h?w[1]+w[3]/2-10:w[1]+k-10,11,9,c)},
 zoneEdge(g,z){g.strokeStyle='rgba(255,246,234,.9)';g.lineWidth=7;g.beginPath();g.roundRect(z.x,z.y,z.w,z.h,14);g.stroke()},
 pickBase(g,arm,cor){S.ball(g,0,0,arm?32:21,arm?19:21,arm?'#ffc63d':clara(cor,.35))},
 label(g,s,x,y,t){S.panel(g,x-(g.font='700 11px "Comic Relief",sans-serif',g.measureText(s).width+12)/2,y-8,g.measureText(s).width+12,16,8);S.text(g,s,x,y,t-1,TINTA,'center',true)},
 body(g,o,a,rec,now){const i=tipo(o.c),fx=Math.cos(o.a),fy=Math.sin(o.a),lado=fx<0?-1:1,atras=fy<-.25,w=o.w||'e';
  const gun=sprite('c|arma|'+w+'|'+i,100,50,34,25,q=>{arma(q,S,w);S.ball(q,9,4,5,5,PELES[i%4]);S.ball(q,27,1,4.8,4.8,PELES[i%4])});
  const poe=()=>{g.save();g.translate(fx*(5-rec*5),-1+fy*(5-rec*5));g.rotate(o.a);if(fx<0)g.scale(1,-1);g.scale(.92,.92);put(g,gun,0,0);g.restore()};
  const passo=CALM?0:Math.sin(a.ph)*a.mv,pula=CALM?0:-Math.abs(Math.cos(a.ph))*a.mv*2.5;
  const pe=sprite('c|pe',24,20,12,10,c=>S.ball(c,0,0,7,5,'#6b4a35'));
  if(atras)poe();
  put(g,pe,-7,11+Math.min(0,passo*5));put(g,pe,7,11+Math.min(0,-passo*5));
  g.translate(0,pula);
  put(g,sprite('c|boneco|'+i+'|'+lado+'|'+(atras?1:0),90,90,45,52,q=>boneco(q,o.c,i,lado,atras)),0,0);
  g.translate(0,-pula);if(!atras)poe()},
 tiro:{n:'#ffd25a',fury:'#ff7a2e',s:'#46d3ee',r:'#ff6ac0',lb:'rgba(150,110,240,.8)',lc:'#fff6ea'},
 bala(g,p,tl,c,lw){for(const[k,r]of[[1.3,.7],[.65,1]]){g.fillStyle=clara(c,.25);elipse(g,p.x-p.vx*tl*k,p.y-p.vy*tl*k,lw*r,lw*r);g.fill()}g.fillStyle=c;g.strokeStyle=escura(c,.45);g.lineWidth=1.4;elipse(g,p.x,p.y,lw+1.8,lw+1.8);g.fill();g.stroke()},
 nome:c=>mix(c,'#3a1a08',.45),
 tag(g,n,x,y,hp,c){g.font='700 13px "Comic Relief",sans-serif';const w=Math.max(50,g.measureText(n).width+16);S.panel(g,x-w/2,y-14,w,28,10);S.text(g,n,x,y-4,13,TINTA,'center',true);g.fillStyle='#e5cbb0';rr(g,x-22,y+5,44,6,3);g.fill();g.fillStyle=escura(c,.08);if(hp>0){rr(g,x-22,y+5,44*hp,6,3);g.fill()}},
 text(g,s,x,y,t,c,al='left',semFundo,max){g.font=S.hud.f(t);g.textAlign=al;g.textBaseline='middle';if(!semFundo){g.lineJoin='round';g.lineWidth=4;g.strokeStyle=c===TINTA?CREME:TINTA;g.strokeText(s,x,y)}g.fillStyle=c;g.fillText(s,x,y,max)},
 panel(g,x,y,w,h,r){r=r===undefined?h/2:r;g.beginPath();g.roundRect(x,y+3,w,h,r);g.fillStyle='rgba(90,50,30,.3)';g.fill();g.beginPath();g.roundRect(x,y,w,h,r);g.fillStyle=CREME;g.fill()},
 hud:{f:t=>'700 '+t+'px "Comic Relief",Archivo,sans-serif',tinta:TINTA,trilho:'#ecd3bb',ok:'#3fae55',meio:'#e09a12',mal:'#e8503f'}};
function boneco(g,c,i,lado,costas){const pele=PELES[i%4],k=i%6,hy=-19;
 if(k===0)S.ball(g,-lado*14,hy+4,7,10,'#4a2a18');
 if(k===2)S.ball(g,0,hy-15,8,7,'#d8d2e0');
 S.ball(g,0,1,14,13,c);
 S.ball(g,0,hy,15,14,pele);
 if(!costas){const ex=lado*3.5,ey=hy+2;for(const s of[-1,1]){g.fillStyle='#2a1a12';elipse(g,ex+s*5.5,ey,2.8,3.4);g.fill();g.fillStyle='#fff';elipse(g,ex+s*5.5-1,ey-1.4,1.1,1.1);g.fill()}
  g.strokeStyle='#5a2016';g.lineWidth=1.8;g.beginPath();g.arc(ex,ey+4.5,3.4,.25,Math.PI-.25);g.stroke()}
 const cap=(col,dy)=>{g.beginPath();g.ellipse(0,hy+dy,16,12,0,Math.PI,TAU);g.closePath();g.fillStyle=barro(g,0,hy+dy-6,16,12,col);g.fill()};
 if(costas)S.ball(g,0,hy-1,14,13,k===2?'#d8d2e0':'#4a2a18');
 if(k===0){cap('#4a2a18',-3);S.box(g,-15,hy-9,30,6,c,3);S.ball(g,lado*10,hy-13,4.5,4,c);S.ball(g,lado*15,hy-10,4.5,4,c)}
 else if(k===1){cap(c,-3);S.ball(g,lado*10,hy-4,10,3.5,c)}
 else if(k===2){cap('#d8d2e0',-3);S.box(g,-15,hy-9,30,5,c,2)}
 else if(k===3){S.ball(g,0,hy-8,22,6,'#e9c46a');cap('#e9c46a',-8);S.box(g,-15,hy-12,30,5,c,2)}
 else if(k===4){S.poly(g,[[-21,hy-6],[-15,hy-18],[0,hy-13],[15,hy-18],[21,hy-6],[0,hy-9]],'#8a5530');estrela(g,S,0,hy-12,5,2.2,'#f2c14e',5);S.box(g,-14,hy-9,28,4,c,2)}
 else{cap(c,-2);S.ball(g,0,hy-14,4,4,clara(c,.4))}}
VIS.add(S)})();
