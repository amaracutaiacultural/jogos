/* Visual B: Sombra e Lanterna (arena à noite, mas com piso médio e contornos claros para ler no sol). */
'use strict';
(()=>{
const BORDA='#0b0e10';
const volume=(g,x,y,rx,ry,c)=>{const gr=g.createRadialGradient(x-rx*.35,y-ry*.45,Math.min(rx,ry)*.1,x,y,Math.max(rx,ry)*1.25);gr.addColorStop(0,clara(c,.35));gr.addColorStop(.55,c);gr.addColorStop(1,escura(c,.45));return gr};
const luz=(cor)=>{const k='b|luz|'+cor;return sprite(k,128,128,64,64,g=>{const gr=g.createRadialGradient(0,0,0,0,0,64);gr.addColorStop(0,hexA(cor,.9));gr.addColorStop(1,hexA(cor,0));g.fillStyle=gr;g.fillRect(-64,-64,128,128)})};
const piso=()=>mix(MAPC.floor[0],'#56646e',MAPC.st==='ilha'||MAPC.st==='gelo'?.62:.42);
const S={id:'b',nomeEstilo:'Sombra e Lanterna',nota:'Arena à noite: lanternas, clarão dos tiros, metal e itens acesos.',ringEdge:BORDA,
 box(g,x,y,w,h,c,r=2){g.beginPath();g.roundRect(x,y,w,h,r);const gr=g.createLinearGradient(0,y,0,y+h);gr.addColorStop(0,clara(c,.28));gr.addColorStop(1,escura(c,.38));g.fillStyle=gr;g.fill();g.strokeStyle=BORDA;g.lineWidth=1.6;g.stroke()},
 ball(g,x,y,rx,ry,c){elipse(g,x,y,rx,ry);g.fillStyle=volume(g,x,y,rx,ry,c);g.fill();g.strokeStyle=BORDA;g.lineWidth=Math.min(1.8,rx*.4);g.stroke()},
 poly(g,p,c){raioPath(g,p);g.fillStyle=c;g.fill();g.strokeStyle=BORDA;g.lineWidth=1.4;g.stroke()},
 arm(g,a,m,b){g.beginPath();g.moveTo(...a);g.quadraticCurveTo(m[0],m[1],b[0],b[1]);g.strokeStyle=BORDA;g.lineWidth=9.5;g.stroke();g.strokeStyle='#56666f';g.lineWidth=6;g.stroke()},
 body(g,o,a,rec,now){bodyTop(g,o,a,rec,now);/* ombreiras na cor do jogador para não sumir no escuro */g.strokeStyle=clara(o.c,.25);g.lineWidth=2.5;for(const s of[-1,1]){g.beginPath();g.arc(-1,0,19,s*1.2,s*1.95,s<0);g.stroke()}},
 glow(g,x,y,r,cor,alfa){const a=g.globalAlpha,o=g.globalCompositeOperation;g.globalAlpha=a*alfa;g.globalCompositeOperation='lighter';g.drawImage(luz(cor).c,x-r,y-r,r*2,r*2);g.globalAlpha=a;g.globalCompositeOperation=o},
 floor(g,x0,x1,y0,y1){const base=piso();
  const t=sprite('b|chao|'+MAPI,240,240,0,0,c=>{c.fillStyle=base;c.fillRect(0,0,241,241);const R=mulberry(19+MAPI);
   for(let x=0;x<2;x++)for(let y=0;y<2;y++){c.fillStyle=R()<.5?'rgba(0,0,0,.07)':'rgba(255,255,255,.035)';c.fillRect(x*120+1,y*120+1,118,118);for(const[a,b]of[[8,8],[108,8],[8,108],[108,108]]){c.fillStyle='rgba(0,0,0,.45)';c.fillRect(x*120+a,y*120+b,3,3)}}
   c.strokeStyle='rgba(0,0,0,.35)';c.lineWidth=2;for(let v=0;v<=240;v+=120){traco(c,v,0,v,240,'rgba(0,0,0,.3)',2);traco(c,0,v,240,v,'rgba(0,0,0,.3)',2)}
   for(let i=0;i<300;i++){c.fillStyle=R()<.5?'rgba(0,0,0,.25)':'rgba(210,230,240,.12)';c.fillRect(R()*238,R()*238,1+R()*2,1+R()*1.5)}});
  for(let x=Math.max(0,Math.floor(x0/240)*240);x<Math.min(W,x1);x+=240)for(let y=Math.max(0,Math.floor(y0/240)*240);y<Math.min(H,y1);y+=240){const w=Math.min(240,W-x),h=Math.min(240,H-y),k=t.c.width/240;g.drawImage(t.c,0,0,w*k,h*k,x,y,w,h)}
  if(MAPC.st==='vulcao'){g.strokeStyle='rgba(255,110,40,.5)';g.lineWidth=3;for(const c of MAPC.crk){g.beginPath();g.moveTo(c[0][0],c[0][1]);for(const q of c)g.lineTo(q[0],q[1]);g.stroke()}}
  if(!CALM&&screenNow==='game'){ /* lanternas */
   const cone=sprite('b|cone',420,300,4,150,c=>{const gr=c.createRadialGradient(0,0,10,0,0,400);gr.addColorStop(0,'rgba(255,236,190,.55)');gr.addColorStop(1,'rgba(255,236,190,0)');c.fillStyle=gr;c.beginPath();c.moveTo(14,0);c.arc(0,0,400,-.34,.34);c.closePath();c.fill()});
   const antes=g.globalCompositeOperation;g.globalCompositeOperation='lighter';
   for(const o of RT){if(!o.alive||o.gh||o.x<x0-420||o.x>x1+420||o.y<y0-420||o.y>y1+420||o.id!==myId&&sumido(o))continue;const eu=o.id===myId;g.save();g.translate(o.x,o.y);g.rotate(o.a);g.globalAlpha=eu?.5:.3;if(!eu)g.scale(.7,.7);put(g,cone,0,0);g.restore();g.globalAlpha=eu?.34:.22;g.drawImage(luz(o.c).c,o.x-48,o.y-48,96,96);g.globalAlpha=1}
   g.globalCompositeOperation=antes}},
 wall(g,w,h,col,i){const small=w<=64&&h<=64,c=mix(col,'#6b808c',.25);
  g.fillStyle='rgba(0,0,0,.45)';g.fillRect(14,14,w,h);
  S.box(g,0,h-14,w,14,escura(c,.45),1);S.box(g,0,-12,w,h,c,2);
  if(small){g.strokeStyle='rgba(0,0,0,.5)';g.lineWidth=3;g.strokeRect(6,-6,w-12,h-12);traco(g,7,-5,w-7,h-19,'rgba(0,0,0,.5)',3)}
  else{const vert=h>w;for(let k=12;k<(vert?h:w)-10;k+=18){g.fillStyle='rgba(0,0,0,.25)';vert?g.fillRect(6,-12+k,w-12,6):g.fillRect(k,-6,6,h-12);g.fillStyle='rgba(255,255,255,.12)';vert?g.fillRect(6,-6+k,w-12,2):g.fillRect(k+6,-6,2,h-12)}}
  g.strokeStyle=clara(c,.55);g.lineWidth=2.5;g.strokeRect(1.5,-10.5,w-3,h-3);
  if(w>=90&&h>=70){g.save();g.beginPath();g.rect(8,h-30,w-16,9);g.clip();g.fillStyle='#e0a91c';g.fillRect(8,h-30,w-16,9);for(let k=0;k<w;k+=18)traco(g,k,h-20,k+12,h-32,'#15171a',7);g.restore()}},
 outer(g,w){const c=mix(MAPC.wall[0],'#232c33',.45);g.fillStyle=BORDA;g.fillRect(w[0],w[1],w[2],w[3]);g.fillStyle=c;g.fillRect(w[0]+2,w[1]-9,w[2]-4,w[3]+5);g.strokeStyle=clara(c,.4);g.lineWidth=3;g.strokeRect(w[0]+2,w[1]-9,w[2]-4,w[3]+5)},
 zoneEdge(g,z){g.strokeStyle='rgba(220,245,255,.55)';g.lineWidth=3;g.strokeRect(z.x,z.y,z.w,z.h)},
 pickBase(g,arm,cor){const p=arm?[[-30,-16],[30,-16],[34,0],[30,16],[-30,16],[-34,0]]:[[0,-21],[18,-11],[18,11],[0,21],[-18,11],[-18,-11]];raioPath(g,p);g.fillStyle='#121a1f';g.fill();g.strokeStyle=cor;g.lineWidth=3;g.stroke()},
 label(g,s,x,y,t,cor){S.text(g,s,x,y,t,cor,'center')},
 tiro:{n:'#ffe9a8',fury:'#ff9a46',s:'#96faff',r:'#ff86dc',lb:'rgba(150,120,255,.6)',lc:'#f0ebff'},
 bala(g,p,tl,c,lw){const x=p.x-p.vx*tl*1.4,y=p.y-p.vy*tl*1.4;g.save();g.lineCap='round';g.globalAlpha*=.4;traco(g,x,y,p.x,p.y,c,lw*2.8);g.restore();traco(g,x,y,p.x,p.y,c,lw);g.fillStyle='#ffffff';elipse(g,p.x,p.y,lw*.7,lw*.7);g.fill()},
 nome:c=>mix(c,'#ffffff',.15),
 tag(g,n,x,y,hp,c){S.text(g,n,x,y-4,14,'#f2f8fa','center');g.fillStyle='rgba(0,0,0,.75)';g.fillRect(x-27,y+6,54,8);for(let i=0;i<10;i++){g.fillStyle=i<Math.ceil(hp*10)?c:'rgba(255,255,255,.22)';g.fillRect(x-25+i*5,y+8,4,4)}},
 text(g,s,x,y,t,c,al='left',semFundo,max){g.font=S.hud.f(t);g.textAlign=al;g.textBaseline='middle';if(!semFundo){g.lineWidth=4;g.strokeStyle='rgba(0,0,0,.85)';g.strokeText(s,x,y)}g.fillStyle=c;g.fillText(s,x,y,max)},
 panel(g,x,y,w,h,r=8){g.beginPath();g.roundRect(x,y,w,h,r);g.fillStyle='rgba(9,15,19,.86)';g.fill();g.strokeStyle='rgba(210,235,245,.45)';g.lineWidth=1.5;g.stroke()},
 hud:{f:t=>'900 '+t+'px "DM Sans",Archivo,sans-serif',tinta:'#f4fafc',trilho:'rgba(255,255,255,.2)',ok:'#6dff86',meio:'#ffd23f',mal:'#ff6a5e'}};
VIS.add(S)})();
