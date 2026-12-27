/* Visual B: Sombra e Lanterna (arena à noite, mas com piso médio e contornos claros para ler no sol). */
'use strict';
(()=>{
const BORDA='#0b0e10';
const volume=(g,x,y,rx,ry,c)=>{const gr=g.createRadialGradient(x-rx*.35,y-ry*.45,Math.min(rx,ry)*.1,x,y,Math.max(rx,ry)*1.25);gr.addColorStop(0,clara(c,.35));gr.addColorStop(.55,c);gr.addColorStop(1,escura(c,.45));return gr};
const luz=(cor)=>{const k='b|luz|'+cor;return sprite(k,128,128,64,64,g=>{const gr=g.createRadialGradient(0,0,0,0,0,64);gr.addColorStop(0,hexA(cor,.9));gr.addColorStop(1,hexA(cor,0));g.fillStyle=gr;g.fillRect(-64,-64,128,128)})};
const piso=()=>mix(MAPC.floor[0],'#56646e',MAPC.st==='ilha'||MAPC.st==='gelo'?.62:.42);
/* ---------- o breu: uma camada preta em baixa resolução, furada pelas luzes; parede faz sombra ---------- */
let BREU=null;
function leque(x,y,r,a0,a1,passos){/* polígono do que a luz alcança */
 const angs=[];for(let i=0;i<=passos;i++)angs.push(a0+(a1-a0)*i/passos);
 const cheia=a1-a0>6,meio=(a0+a1)/2,abre=(a1-a0)/2;
 for(const w of WALLS){if(w[0]>x+r||w[0]+w[2]<x-r||w[1]>y+r||w[1]+w[3]<y-r)continue;
  for(const[cx,cy]of[[w[0],w[1]],[w[0]+w[2],w[1]],[w[0],w[1]+w[3]],[w[0]+w[2],w[1]+w[3]]]){const d=angDiff(meio,Math.atan2(cy-y,cx-x));if(cheia||Math.abs(d)<abre)for(const e of[-.004,.004])angs.push(meio+d+e)}}
 const perto=WALLS.filter(w=>w[0]<=x+r&&w[0]+w[2]>=x-r&&w[1]<=y+r&&w[1]+w[3]>=y-r),postes=POSTS.filter(p=>Math.hypot(p.x-x,p.y-y)<r+p.r);
 const base=a0;angs.sort((p,q)=>((p-base+TAU*2)%TAU)-((q-base+TAU*2)%TAU));
 return angs.map(a=>{const c=Math.cos(a),s=Math.sin(a),dx=c*r,dy=s*r;let t=1;for(const w of perto){const u=segRect(x,y,dx,dy,w);if(u>=0&&u<t)t=u}for(const p of postes){const u=segCircle(x,y,dx,dy,p.x,p.y,p.r);if(u>=0&&u<t)t=u}const d=Math.min(r,t*r+18);return[x+c*d,y+s*d]})}
function facho(q,x,y,r,pts,fecha,alfa,cor){const gr=q.createRadialGradient(x,y,0,x,y,r),c=cor||'0,0,0';gr.addColorStop(0,'rgba('+c+','+alfa+')');gr.addColorStop(.62,'rgba('+c+','+alfa*.92+')');gr.addColorStop(1,'rgba('+c+',0)');
 q.fillStyle=gr;q.beginPath();if(!fecha)q.moveTo(x,y);for(const p of pts)q.lineTo(p[0],p[1]);q.closePath();q.fill()}
function breu(g,camx,camy){const k=.4,w=Math.ceil(VW*k),h=Math.ceil(VH*k);if(!BREU)BREU=document.createElement('canvas');if(BREU.width!==w||BREU.height!==h){BREU.width=w;BREU.height=h}
 const q=BREU.getContext('2d');q.setTransform(1,0,0,1,0,0);q.globalCompositeOperation='source-over';q.clearRect(0,0,w,h);q.fillStyle='rgba(1,2,5,.975)';q.fillRect(0,0,w,h);
 q.setTransform(k*SCALE,0,0,k*SCALE,k*(VW/2-camx*SCALE),k*(VH/2-camy*SCALE));q.globalCompositeOperation='destination-out';
 let cone=null;
 if(L.alive){cone=leque(L.x,L.y,LUZ_R,L.a-LUZ_A,L.a+LUZ_A,48);facho(q,L.x,L.y,LUZ_R,cone,false,1);
  facho(q,L.x,L.y,LUZ_R*.92,leque(L.x,L.y,LUZ_R*.92,L.a-LUZ_A-.09,L.a+LUZ_A+.09,40),false,.45);
  facho(q,L.x,L.y,LUZ_HALO*1.25,leque(L.x,L.y,LUZ_HALO*1.25,0,TAU-.001,28),true,.82)}
 const t=performance.now();for(const c of CLAROES.slice(-7)){const f=(t-c.t)/c.dur;if(f>=1||Math.abs(c.x-camx)>VW/2/SCALE+c.r||Math.abs(c.y-camy)>VH/2/SCALE+c.r)continue;
  /* com efeitos reduzidos a luz sobe e desce devagar e mais fraca; quem ela revela é igual para todos */
  const forca=CALM?.6*Math.min(1,f*4,(1-f)*3):1-f*f;facho(q,c.x,c.y,c.r,c.pts||(c.pts=leque(c.x,c.y,c.r,0,TAU-.001,30)),true,forca)}
 for(const z of ZONES)if(z.k==='lava'){q.fillStyle='rgba(0,0,0,.5)';q.fillRect(z.x,z.y,z.w,z.h)}
 q.globalCompositeOperation='source-over';
 if(cone)facho(q,L.x,L.y,LUZ_R,cone,false,.09,'255,214,140');
 g.drawImage(BREU,0,0,VW,VH)}
/* o que tem luz própria aparece por cima do breu */
function acesos(g,now){visShots(g,now);
 for(const p of parts){const a=clamp(p.life/p.max,0,1);if(p.k==='flash')visFlash(g,p,a);else if(p.k==='arc'){g.globalAlpha=a;g.strokeStyle='#b39bff';g.lineWidth=3;raio(g,p.x0,p.y0,p.x1,p.y1);g.globalAlpha=1}
  else if(p.k==='ring'){g.globalAlpha=a*(CALM?.4:.8);g.strokeStyle='#ffe0a0';g.lineWidth=6*a;elipse(g,p.x,p.y,p.r*(1-a*.7),p.r*(1-a*.7));g.stroke();g.globalAlpha=1}}
 for(const q of grens){if(q.k==='rk'){if(q.hitw)continue;g.save();g.translate(q.x,q.y);g.rotate(Math.atan2(q.vy,q.vx));visRocket(g,false);g.restore();continue}
  if(q.t>.55){const al=clamp((q.t-.55)/.7,0,1)*.28;g.strokeStyle='rgba(255,80,60,'+al*2+')';g.lineWidth=2;elipse(g,q.x,q.y,GR_R,GR_R);g.stroke()}
  visGrenade(g,q,Math.floor(q.t*(q.t>.8?14:6))%2===0)}
 for(const n of MINES)if(n.by===myId)visMine(g,n,now)}
const S={breu,acesos,id:'b',nomeEstilo:'Sombra e Lanterna',nota:'No escuro: só a sua lanterna mostra o caminho. Tiros e explosões clareiam por um instante.',escuro:true,ringEdge:BORDA,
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
  if(MAPC.st==='vulcao'){g.strokeStyle='rgba(255,110,40,.5)';g.lineWidth=3;for(const c of MAPC.crk){g.beginPath();g.moveTo(c[0][0],c[0][1]);for(const q of c)g.lineTo(q[0],q[1]);g.stroke()}}},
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
