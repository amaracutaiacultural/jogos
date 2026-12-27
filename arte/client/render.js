'use strict';
/* desenho: lê APP.G (estado do motor) e os eventos */
(()=>{
const CUT=28;let VW=VIEWW-CUT*2,VH=VIEWH-CUT+4;const cv=$('cv'),ctx=cv.getContext('2d');cv.width=VW;cv.height=VH;
/* câmera: nos mapas grandes a janela acompanha o meu artista (ou o retrato, depois de sair) */
const cam={x:0,y:0,g:null};APP.cam=cam;
function segue(G,dt){const me=G.players[APP.me],f=me&&(me.alive||me.ghost)?me:G.players.find(p=>p.alive)||me||{x:0,y:0};
 const tx=Math.max(0,Math.min(W-VIEWW,(f.x+.5)*T-VIEWW/2)),ty=Math.max(0,Math.min(H-VIEWH,(f.y+.5)*T-VIEWH/2));
 if(cam.g!==G){cam.g=G;cam.x=tx;cam.y=ty;}else{const k=Math.min(1,dt*7);cam.x+=(tx-cam.x)*k;cam.y+=(ty-cam.y)*k;}}
/* o que está fora da tela vira um marcador na beirada: bombas (pavio) e rivais */
function marcadores(G,now){if(W<=VIEWW&&H<=VIEWH)return;const ox=CUT+Math.round(cam.x),oy=CUT-4+Math.round(cam.y),M=24;
 const marca=(wx,wy,cor,bomba,urg)=>{const x=wx-ox,y=wy-oy;if(x>-12&&x<VW+12&&y>-12&&y<VH+12)return;
  const px=Math.max(M,Math.min(VW-M,x)),py=Math.max(M,Math.min(VH-M,y)),a=Math.atan2(y-py,x-px),k=urg?1+.22*Math.abs(Math.sin(now*12)):1;
  ctx.save();ctx.translate(px,py);ctx.scale(k,k);ctx.save();ctx.rotate(a);path(ctx,[11,-9, 25,0, 11,9, 11,-9],urg?'#ff4d2e':'#fff6e0',2.5);ctx.restore();
  if(bomba){ell(ctx,0,0,13,13,urg?'#ff4d2e':'#fff6e0',2.5);ell(ctx,0,2,8,8,cor,2);stroke(ctx,3,-4,7,-10,INK,2.5);ell(ctx,8,-11,2.6,2.6,'#ffd21f',0);}
  else{ell(ctx,0,0,10,10,cor,3);ell(ctx,0,0,3.5,3.5,'#fff6e0',0);}ctx.restore();};
 for(const p of G.players)if(p.alive&&p.i!==APP.me)marca((p.x+.5)*T,(p.y+.5)*T,ARTISTS[p.a].cor,false,false);
 for(const b of G.bombs)if(!b.fly)marca((b.x+.5)*T,(b.y+.5)*T,ARTISTS[G.players[b.o].a].cor,true,!b.remote&&b.t<.9);}
let FONT='"Permanent Marker","Marker Felt",fantasy';
function text(g,t,x,y,s,c,al='center'){g.font=`${s}px ${FONT}`;g.textAlign=al;g.textBaseline='middle';g.fillStyle=c;g.fillText(t,x,y);}
APP.text=text;
let G=null,parts=[],waves=[],says=[],shake=0,toast=null,lanca=[],dica=0,dicou=false,dicaTxt='',pulo=[],garras=[],rastro=[];
const reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
const FALAS={boom:['Isso é arte contemporânea!','Foi uma intervenção artística!','Isso aqui é conceitual!','Não existe erro, existe processo!','O curador vai ficar maluco!','Eu chamo isso de performance!'],death:['Cadê meu edital?','Minha obra não estava pronta!','A crítica não entendeu!','Acabou o orçamento!','Minha exposição foi cancelada!']};
const pick=a=>a[Math.random()*a.length|0];
const say=(i,t)=>{if(says[i]&&says[i].t>0)return;says[i]={txt:t,t:1.8};};
APP.say=say;APP.toast=t=>toast={txt:t,t:1.6};
/* cenário padrão (ateliê de Van Gogh) */
let gogh=null;
APP.mapArt.gogh={floor:()=>gogh||(gogh=makeFloor()),wall:w=>WALLS[w],soft:k=>SOFT[k]};
const art=()=>APP.mapArt[G.map]||APP.mapArt.gogh;
for(const k in ICON)APP.icons[k]=ICON[k];
const BOMB=ARTISTS.map(a=>{const[c,g]=mk(64,72);ell(g,32,44,23,22,a.cor,3.5);path(g,[11,38, 20,46, 24,38, 28,56, 34,40, 40,50, 46,36, 54,42, 52,26, 32,20, 12,28, 11,38],INK,0);rr(g,23,14,18,12,3,'#d9d6cc');path(g,[32,14, 34,2, 47,8],null,3.5,false);ell(g,22,38,5,7,'rgba(255,255,255,.6)',0,.5);return c;});
const MOLD=(()=>{const[c,g]=mk(T,T+20);g.translate(0,20);rr(g,1,-14,62,76,3,'#c8912f');rr(g,8,-7,48,54,2,'#f2c957',2);rr(g,16,1,32,38,1,'#3b2350',2);for(let i=0;i<9;i++)stroke(g,19+Math.random()*22,5+Math.random()*28,24+Math.random()*20,8+Math.random()*28,pick(['#e2467a','#f4b81c','#2f8fd0']),4);for(const[x,y]of[[8,-7],[56,-7],[8,47],[56,47]])ell(g,x,y,4,4,'#f2c957',2);return c;})();

function burst(x,y,c,n){for(let i=0;i<n;i++){if(parts.length>320)return;const a=R(0,6.3),v=R(30,210);parts.push({x:(x+.5)*T,y:(y+.5)*T,vx:Math.cos(a)*v,vy:Math.sin(a)*v-90,g:320,c,r:R(2,7),t:R(.3,.8),shard:false});}}
APP.burst=burst;
function debris(x,y,k){const cols=[['#b9783b','#dca05a','#7a4a24'],['#f3ead0','#2a3f7e','#8a5a32'],['#c96f3f','#d9854f','#2f6f8f'],['#f3ead0','#e2467a','#8a5a32']][k%4];for(let i=0;i<14;i++){const a=R(0,6.3),v=R(40,180);parts.push({x:(x+.5)*T,y:(y+.5)*T,vx:Math.cos(a)*v,vy:Math.sin(a)*v-120,g:420,c:pick(cols),r:R(4,11),t:R(.4,.9),shard:true,rot:R(0,6),k});}}
APP.on((e,g)=>{G=g;const P=e.p!==undefined&&g.players[e.p];
 if(e.t==='splat')burst(e.x,e.y,ARTISTS[e.a].cor,6);
 if(e.t==='break')debris(e.x,e.y,e.k===6?2:e.k===5?3:e.k);
 if(e.t==='crack'){debris(e.x,e.y,1);shake=Math.max(shake,.1);}
 if(e.t==='boom'){shake=Math.max(shake,.25);if(Math.random()<.22)say(e.p,pick(FALAS.boom));}
 if(e.t==='death'){burst(e.x,e.y,ARTISTS[P.a].cor,30);shake=.3;say(e.p,pick(FALAS.death));}
 if(e.t==='revive'){says[e.p]=null;say(e.p,'Voltei, meu bem!');}
 if(e.t==='frame')shake=Math.max(shake,.12);
 if(e.t==='cat'&&P){const c=CORGATO[e.k];if(e.k===1)pulo[e.p]={t:.36,x:e.x,y:e.y};if(e.k===2){garras.push({x:e.tx,y:e.ty,d:e.d,t:.4});shake=Math.max(shake,.15);}burst(e.x,e.y,c,12);if(e.k!==3)burst(e.tx,e.ty,'#fff6e0',8);}
 if(e.t==='item'&&/^gato/.test(e.k)&&e.p===APP.me){dicou=true;dica=4.5;dicaTxt={gatoAzul:'Botão PULAR: salte por cima de parede, caixa ou bomba!',gatoLaranja:'Botão PATADA: chute a bomba ou quebre a caixa da frente!',gatoVerde:'Botão DISPARAR: corra muito e atravesse bombas!'}[e.k];}
 if(e.t==='throw'&&P&&P.ghost){lanca[e.p]=.35;const m=borda(P);burst(m.x/T-.5,m.y/T-.5,ARTISTS[P.a].cor,10);}
 if(e.t==='item'){const I=AC.ITEMS[e.k];APP.toast(ARTISTS[P.a].nome+': '+(I?I.nome:e.k));}
 if(e.t==='power'){APP.toast(ARTISTS[e.a].nome+': '+AC.PODER[e.a][0]+'!');const k=AC.KIND[e.a];if(k===0||k===3)waves.push({x:e.x,y:e.y,t:.6,a:k});}
 if(e.t==='over'&&e.winner>=0){says[e.winner]=null;say(e.winner,'Obra-prima!');}
});
const brilho=c=>{const n=parseInt(c.slice(1),16);return (n>>16)*.3+(n>>8&255)*.59+(n&255)*.11;};
/* selo grande nos dois itens de força: bomba a mais (preto) e alcance (vermelho) */
function selo(i,now){if(i.k!=='tubo'&&i.k!=='pincel')return;const b=i.k==='tubo',x=i.x*T+46,y=i.y*T+46+Math.sin(now*4+i.x)*3;
 ell(ctx,x,y,15,15,b?'#17141c':'#e2331f',3);ctx.lineCap='round';
 if(b){ell(ctx,x-2,y+2,7,7,'#fff6e0',0);stroke(ctx,x+2,y-3,x+7,y-9,'#ffd21f',3);}
 else for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){stroke(ctx,x,y,x+dx*9,y+dy*9,'#fff6e0',3.5);ell(ctx,x+dx*9,y+dy*9,2.6,2.6,'#ffd21f',0);}}
const CORGATO=['','#2f8fd0','#f5821f','#2fa84a'];
/* gato montado. Três vistas: de lado, de frente (descendo) e de costas (subindo). gato() desenha o que fica
 * ATRÁS do pintor e patas() o que fica NA FRENTE; o pintor é cortado no quadril e senta no lombo. */
const ROSA='#ff8fa8';
/* passada: cada pata sobe na sua vez; parado, todas no chão */
const passo=p=>{const f=p.anim?p.anim*3:0,a=p.anim?Math.sin(f):0;return{a,esq:Math.max(0,a)*7,dir:Math.max(0,-a)*7,sobe:p.anim?Math.abs(Math.cos(f))*2.2:0,ginga:a*1.8};};
function cauda(x0,y0,x1,y1,x2,y2,c,w){ctx.lineCap='round';ctx.strokeStyle=INK;ctx.lineWidth=w+4;ctx.beginPath();ctx.moveTo(x0,y0);ctx.quadraticCurveTo(x1,y1,x2,y2);ctx.stroke();ctx.strokeStyle=c;ctx.lineWidth=w;ctx.stroke();}
function pata(x,y,c,grande){const k=grande?1.3:1;ell(ctx,x,y,7*k,6*k,grande?'#fff6e0':c,2.5);stroke(ctx,x-2,y+2,x-2,y+5,INK,1.3);stroke(ctx,x+2,y+2,x+2,y+5,INK,1.3);}
function asas(y,abre){const a=Math.sin(performance.now()/110)*.22;for(const s of[-1,1]){ctx.save();ctx.translate(s*abre,y);ctx.scale(s,1);ctx.rotate(-.25+a);path(ctx,[0,0, 16,-20, 20,-12, 30,-20, 24,-4, 32,-2, 12,8, 0,0],'#fff',2.5);ctx.restore();}}
function orelhas(y,c,dentro){for(const s of[-1,1]){path(ctx,[s*5,y-10, s*15,y-23, s*19,y-5, s*5,y-10],c,3);if(dentro)path(ctx,[s*9,y-11, s*14,y-18, s*16,y-8, s*9,y-11],ROSA,0);}}
function cabecaFrente(y,c,cat){orelhas(y,c,true);ell(ctx,0,y,19,15,c,3);
 if(cat===2)for(const x of[-6,0,6])stroke(ctx,x,y-14,x,y-8,'#8a3b0c',3.5);
 if(cat===3)path(ctx,[1,y-15, -4,y-7, 0,y-8, -2,y-2, 5,y-10, 1,y-9, 1,y-15],'#ffe14a',1.5);
 for(const s of[-1,1]){ell(ctx,s*7.5,y-2,3.6,4.4,'#fff6a8',1.6);ell(ctx,s*7.5,y-2,1.6,3.6,INK,0);
  for(const k of[0,1])stroke(ctx,s*9,y+5+k*3,s*24,y+3+k*5,'#fff6e0',1.4);}
 ell(ctx,0,y+6,9,6,'#fff6e0',0);ell(ctx,0,y+3.5,3,2.2,ROSA,1.2);stroke(ctx,0,y+5,0,y+9,INK,1.4);stroke(ctx,0,y+9,-4,y+10,INK,1.4);stroke(ctx,0,y+9,4,y+10,INK,1.4);}
function lado(p,c,q,s){ctx.scale(s*1.4,1.4);
 cauda(-24,0,-44,-4+q.ginga,-35,-26+q.a*3,c,6);
 /* patas de trás do corpo primeiro: andam em pares cruzados */
 const patinha=(x,fase)=>{const f=p.anim?Math.sin(p.anim*3+fase):0;ell(ctx,x+f*5,14-Math.max(0,f)*4,5,6,c,2);if(p.cat===2)ell(ctx,x+f*5,16-Math.max(0,f)*4,6,5,'#fff6e0',2);};
 patinha(-10,Math.PI);patinha(14,0);ell(ctx,0,2,29,15,c,3);patinha(-18,0);patinha(20,Math.PI);
 if(p.cat===2)for(const x of[-15,-4,7])stroke(ctx,x,-11,x+5,2,'#8a3b0c',4.5);
 if(p.cat===3)path(ctx,[-2,-12, -16,4, -5,3, -11,13, 9,-4, -2,-3, 5,-12, -2,-12],'#ffe14a',2.5);}
function gato(p,px,py){const c=CORGATO[p.cat],q=passo(p),balanca=p.anim?q.ginga:Math.sin(performance.now()/420)*3;ctx.save();ctx.lineCap='round';ctx.shadowColor='#fff6c8';ctx.shadowBlur=14;
 if(p.dir===1||p.dir===2){ctx.translate(px,py-16+q.sobe*-1);lado(p,c,{...q,ginga:balanca},p.dir===1?-1:1);ctx.shadowBlur=0;
  if(p.cat===1){const a=Math.sin(performance.now()/110)*.25;for(const[x,s2]of[[-13,1],[5,.8]]){ctx.save();ctx.translate(x,-9);ctx.rotate(-.5+a);ctx.scale(s2,s2);path(ctx,[0,0, -20,-18, -13,-15, -17,-27, -6,-18, -5,-28, 6,-6, 0,0],'#fff',2.5);ctx.restore();}}}
 else if(p.dir===0){ /* de frente: rabo em pé lá atrás, ancas e patas traseiras aparecendo dos lados */
  ctx.translate(px+q.ginga*.5,py-q.sobe);cauda(8,-26,30+balanca*2,-42,22+balanca*3,-62,c,8);
  pata(-25,-7-q.dir*.7,c,p.cat===2);pata(25,-7-q.esq*.7,c,p.cat===2);ell(ctx,0,-21,27,19,c,3);ctx.shadowBlur=0;
  if(p.cat===1)asas(-32,17);if(p.cat===2)for(const s of[-1,1])for(const k of[0,1])stroke(ctx,s*27,-27+k*11,s*18,-24+k*11,'#8a3b0c',4.5);}
 else{ /* de costas: a cabeça vai na frente do caminho, atrás do pintor (só nuca e orelhas) */
  ctx.translate(px+q.ginga*.5,py-q.sobe);pata(-18,-13-q.dir,c,p.cat===2);pata(18,-13-q.esq,c,p.cat===2);
  ctx.save();ctx.translate(0,-48+q.a);
  for(const k of[-1,1]){path(ctx,[k*14,-8, k*38,-34, k*40,0, k*14,-8],c,3);path(ctx,[k*24,-11, k*35,-25, k*36,-6, k*24,-11],ROSA,0);}
  ell(ctx,0,4,33,19,c,3);
  if(p.cat===2)for(const x of[-7,0,7])stroke(ctx,x,-13,x,-5,'#8a3b0c',3.5);for(const s of[-1,1])stroke(ctx,s*15,7,s*26,8,'#fff6e0',1.4);ctx.restore();ctx.shadowBlur=0;}
 ctx.restore();}
/* canela do pintor pendurada no flanco */
function perna(x,y,A){stroke(ctx,x,y-9,x+2,y+2,INK,10);stroke(ctx,x,y-9,x+2,y+2,A.calca,6);ell(ctx,x+3,y+4,6,4.5,'#2b2230',2);}
function patas(p,px,py){const c=CORGATO[p.cat],A=ARTISTS[p.a],q=passo(p);ctx.save();ctx.lineCap='round';
 if(p.dir===1||p.dir===2){const s=p.dir===1?-1:1,x=px+s*35,y=py-13-q.sobe;
  perna(px+s*4,py-21-q.sobe,A);
  ctx.translate(x,y);ctx.scale(1.35,1.35);path(ctx,[-13,-6, -12,-19, -4,-11, 4,-11, 12,-19, 13,-6, 9,7, 0,10, -9,7, -13,-6],c,3);
  ell(ctx,-5+s*2,-3,2.4,2.8,INK,0);ell(ctx,5+s*2,-3,2.4,2.8,INK,0);ell(ctx,s*3,3,2,1.5,ROSA,0);stroke(ctx,s*7,3,s*17,1,'#fff6e0',1.2);stroke(ctx,s*7,5,s*17,7,'#fff6e0',1.2);}
 else if(p.dir===0){ctx.translate(px+q.ginga*.5,py-q.sobe);
  for(const s of[-1,1]){ctx.save();ctx.translate(s*22,-24);stroke(ctx,0,-8,s*1,4,INK,10);stroke(ctx,0,-8,s*1,4,A.calca,6);ell(ctx,s*2,7,6,4.5,'#2b2230',2);ctx.restore();}
  /* patas da frente alternando: a que está no ar sobe e cresce um pouco */
  pata(-13,3-q.esq,c,p.cat===2);pata(13,3-q.dir,c,p.cat===2);
  ctx.translate(q.ginga*.6,q.a*1.2);cabecaFrente(-15,c,p.cat);}
 else{const balanca=p.anim?q.ginga*3:Math.sin(performance.now()/420)*6;ctx.translate(px+q.ginga*.5,py-q.sobe);
  for(const s of[-1,1]){ctx.save();ctx.translate(s*22,-24);stroke(ctx,0,-8,s*1,4,INK,10);stroke(ctx,0,-8,s*1,4,A.calca,6);ell(ctx,s*2,7,6,4.5,'#2b2230',2);ctx.restore();}
  ell(ctx,q.ginga,-14,23,15,c,3);pata(-14,5-q.esq,c,p.cat===2);pata(14,5-q.dir,c,p.cat===2);
  if(p.cat===1)asas(-24,18);if(p.cat===2)for(const k of[0,1,2])stroke(ctx,-12+k*12+q.ginga,-25,-10+k*11+q.ginga,-15,'#8a3b0c',4.5);
  if(p.cat===3)path(ctx,[-12,-20, -20,-8, -13,-9, -17,-1, -5,-13, -11,-12, -6,-20, -12,-20],'#ffe14a',2);
  cauda(q.ginga+10,-9,34,-6,30+balanca*.7,-40,c,8);ell(ctx,30+balanca*.7,-40,4.5,4.5,'#fff6e0',2);}
 ctx.restore();}
function tuboGato(i,now){const n=i.k.slice(4),c=CORGATO[n==='Azul'?1:n==='Laranja'?2:3],x=(i.x+.5)*T,y=(i.y+.5)*T,k=Math.sin(now*5+i.x);
 ctx.save();ctx.globalAlpha=.45+.2*k;ell(ctx,x,y+4,40+k*4,34+k*4,c,0);ctx.globalAlpha=1;ctx.setLineDash([10,7]);ctx.lineDashOffset=-now*24;ctx.strokeStyle='#fff6c8';ctx.lineWidth=4;ctx.beginPath();ctx.arc(x,y+2,34,0,7);ctx.stroke();ctx.setLineDash([]);
 ctx.drawImage(APP.icons[i.k]||ICON.tubo,x-38,y-44+k*5,76,76);rr(ctx,x-27,y+22,54,19,7,'#ffe14a',2);text(ctx,'GATO',x,y+32,15,INK);ctx.restore();}
/* quem saiu vira um retrato numa moldura que corre no trilho da galeria, inteiro em qualquer lado */
const M0=30,borda=p=>({x:Math.max(CUT+M0,Math.min(W-CUT-M0,(p.x+.5)*T)),y:Math.max(CUT-4+M0,Math.min(H-M0,(p.y+.5)*T))});
function trilho(){const x=CUT+M0,y=CUT-4+M0,w=W-2*x,h=H-M0-y;ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.strokeStyle='rgba(23,20,28,.8)';ctx.lineWidth=7;ctx.stroke();ctx.strokeStyle='#d9a93f';ctx.lineWidth=3;ctx.stroke();ctx.restore();}
function moldura(p,now,dt){const{x,y}=borda(p),AR=ARTISTS[p.a],[ix,iy]=AC.inward(p);lanca[p.i]=Math.max(0,(lanca[p.i]||0)-dt);const k=1+lanca[p.i]*.5;
 ctx.save();ctx.translate(x,y);ctx.scale(k,k);
 ell(ctx,3,5,25,25,'rgba(20,5,0,.45)',0);ell(ctx,0,0,25,25,'#c8912f',3);ell(ctx,0,0,21,21,AR.cor,2);ell(ctx,0,0,17.5,17.5,'#f3e6c4',0);
 ctx.save();ctx.beginPath();ctx.arc(0,0,17.5,0,7);ctx.clip();const img=(APP.sprites?APP.sprites(p):SPR[p.a])[0][0];ctx.drawImage(img,14,0,68,66,-21,-20,42,41);ctx.restore();
 ell(ctx,0,-25,4,4,'#f2c957',2);
 const a=Math.atan2(iy,ix);ctx.rotate(a);const pronto=!(p.cd>0);path(ctx,[27,-8, 40+(pronto?Math.sin(now*9)*3:0),0, 27,8, 27,-8],pronto?AR.cor:'#8d8490',2.5);ctx.rotate(-a);
 if(p.i===APP.me){ctx.strokeStyle='#fff';ctx.lineWidth=2.5;ctx.setLineDash([7,5]);ctx.lineDashOffset=-now*20;ctx.beginPath();ctx.arc(0,0,28,0,7);ctx.stroke();ctx.setLineDash([]);}
 ctx.restore();}
function drawBomb(b,now){const lift=b.fly?Math.sin((1-b.fly/.55)*Math.PI)*90:0,px=(b.x+.5)*T,py=(b.y+.5)*T;
 const k=1+Math.sin(now*(b.t<.8?26:11))*(b.t<.8?.11:.05);ctx.fillStyle='rgba(20,5,0,.4)';ctx.beginPath();ctx.ellipse(px,py+22,21,8,0,0,7);ctx.fill();
 ctx.save();ctx.translate(px,py+6-lift);ctx.scale(k,2-k);if(b.type==='lata')ctx.drawImage(ESPECIAL[6],-28,-58,56,74);else ctx.drawImage(BOMB[G.players[b.o].a],-32,-42);ctx.restore();if(b.remote){ctx.strokeStyle='#f3e6c4';ctx.lineWidth=3;ctx.setLineDash([5,5]);ctx.beginPath();ctx.arc(px,py,29,now*3,now*3+6.28);ctx.stroke();ctx.setLineDash([]);}
 const BA=APP.bombArt[b.type];if(BA)BA(ctx,b,px,py-lift,now);ctx.fillStyle=Math.sin(now*30)>0?'#fff3b0':'#ff8a1f';ctx.beginPath();ctx.arc(px+15,py-30-lift,4+Math.random()*3,0,7);ctx.fill();}
function drawFire(f,now){const ph=(f.x*7+f.y*13)%6.28;const px=(f.x+.5)*T,py=(f.y+.5)*T,age=.55-f.t,grow=Math.min(1,age/.09),fade=Math.min(1,f.t/.2),A=ARTISTS[G.players[f.o].a];
 ctx.save();ctx.translate(px,py);ctx.globalAlpha=fade;
 const horiz=f.d===1||f.d===2;if(f.d>=0&&!horiz)ctx.rotate(Math.PI/2);
 const wid=26*grow*(.8+.2*fade);
 const wave=(h,col,line)=>{const p=[];const x0=-33,x1=(f.end&&f.d>=0)?22:33;const flip=(f.d===1||f.d===3)?-1:1;for(let i=0;i<=7;i++){const x=(x0+(x1-x0)*i/7);p.push([x*flip,-h+Math.sin(i*1.9+ph+now*14)*5]);}for(let i=7;i>=0;i--){const x=(x0+(x1-x0)*i/7);p.push([x*flip,h+Math.sin(i*2.3+ph+now*12)*5]);}paint(ctx,p,col,line,true);};
 if(f.d<0){ell(ctx,0,0,32*grow,32*grow,A.cor,3);ell(ctx,0,0,19*grow,19*grow,'#fff1c9',0);}else{wave(wid,A.cor,3);wave(wid*.45,'#fff1c9',0);}
 ctx.lineCap='round';
 if(A.id==='vincent'){for(let i=0;i<7;i++){ctx.strokeStyle=['#2450a8','#f7dd6b','#6f9fd8'][i%3];ctx.lineWidth=4;ctx.beginPath();const a=now*9+i*1.3;ctx.arc((i-3)*9,Math.sin(i*2.1)*9,7+i%3*3,a,a+2.4);ctx.stroke();}}
 if(A.id==='hokusai'){ctx.strokeStyle='#f4ecd8';ctx.lineWidth=3.5;for(let i=-1;i<2;i++){ctx.beginPath();ctx.arc(i*22,-8+Math.sin(now*12+i)*3,11,3,6.6);ctx.stroke();ell(ctx,i*22+9,-18,3,3,'#f4ecd8',0);}}
 if(A.id==='leonardo'){ctx.strokeStyle=INK;ctx.lineWidth=2;const a=now*6;ctx.beginPath();ctx.arc(0,0,15,0,7);for(let i=0;i<8;i++){const t=a+i*.785;ctx.moveTo(Math.cos(t)*15,Math.sin(t)*15);ctx.lineTo(Math.cos(t)*23,Math.sin(t)*23);}ctx.stroke();}
 if(A.id==='artemisia'){for(let i=-1;i<2;i++){for(let k=0;k<5;k++){const t=now*5+k*1.257+i;ell(ctx,i*21+Math.cos(t)*7,Math.sin(t)*7,7*grow,4*grow,'#e2467a',1.2,t);}ell(ctx,i*21,0,4,4,'#f4b81c',1.2);}}
 ctx.restore();}

function draw(g,now,dt){
 G=g;ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle='#242e4c';ctx.fillRect(0,0,VW,VH);if(!G)return;AC.use(G);segue(G,dt);
 const camx=Math.round(cam.x),camy=Math.round(cam.y),esq=camx+CUT,topo=camy+CUT-4;
 const me=G.players[APP.me],A=art();
 for(const q of parts){q.vy+=q.g*dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.t-=dt;}parts=parts.filter(q=>q.t>0);
 for(const w of waves)w.t-=dt;waves=waves.filter(w=>w.t>0);for(const s of says)if(s)s.t-=dt;shake=Math.max(0,shake-dt);if(toast&&(toast.t-=dt)<=0)toast=null;
 ctx.save();const sh=shake*(reduce||APP.calmo?0:18);ctx.translate(-esq+R(-sh,sh),-topo+R(-sh,sh));
 ctx.drawImage(A.floor(G),0,0);if(APP.paint)APP.paint.draw(ctx,G);
 js=1234+(now*3|0);
 if(A.under)A.under(ctx,G,now);
 if(G.time<33&&G.time>0&&!G.over)for(let k=G.si;k<Math.min(G.si+4,G.spiral.length);k++){const[x,y]=G.spiral[k];ctx.fillStyle=`rgba(230,50,40,${.25+.2*Math.sin(now*12)})`;ctx.fillRect(x*T+3,y*T+3,T-6,T-6);}
 for(const f of G.fires)drawFire(f,now);
 const list=[];
 /* só o que aparece na janela */
 const x0=Math.max(0,(camx/T|0)-1),x1=Math.min(G.cols,((camx+VIEWW)/T|0)+2),y0=Math.max(0,(camy/T|0)-1),y1=Math.min(G.rows,((camy+VIEWH)/T|0)+2);
 for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){const c=G.grid[y][x];if(c)list.push({y,f:()=>ctx.drawImage((c.s===2?(c.k>=4?ESPECIAL[c.hit&&c.k===4?7:c.k]:A.soft(c.k)):c.w==='moldura'?MOLD:A.wall(c.w))||(c.s===2?SOFT[0]:WALLS.borda),x*T,y*T-20)});}
 for(const i of G.items)list.push({y:i.y-.3,f:()=>/^gato/.test(i.k)?tuboGato(i,now):ctx.drawImage(APP.icons[i.k]||ICON.tubo,i.x*T+6,i.y*T+4+Math.sin(now*4+i.x)*3,52,52)||selo(i,now)});
 for(const b of G.bombs)list.push({y:b.fly?99:b.y-.1,f:()=>drawBomb(b,now)});
 for(const p of G.players){if(!p.alive)continue;const AR=ARTISTS[p.a],win=G.over&&G.winner===p.i;list.push({y:p.y+.05,f:()=>{
   let px=(p.x+.5)*T,py=(p.y+.5)*T+24,alto=0;const j=pulo[p.i];if(j&&j.t>0){j.t-=dt;const k=1-Math.max(0,j.t)/.36;px=(j.x+.5)*T+(px-(j.x+.5)*T)*k;py=(j.y+.5)*T+24+(py-(j.y+.5)*T-24)*k;alto=Math.sin(k*Math.PI)*54;}
   const R0=rastro[p.i]||(rastro[p.i]=[]);if(p.dash>0&&p.cat===3){R0.push([px,py]);if(R0.length>12)R0.shift();}else if(R0.length)R0.shift();
   R0.forEach(([x,y],i)=>{ctx.globalAlpha=(i+1)/R0.length*.45;ell(ctx,x,y-14,10+i,7+i*.6,i%2?'#7dff9a':'#2fa84a',0);});ctx.globalAlpha=1;
   const fr=win?4:p.anim?(p.anim|0)%4:0,dir=win?0:p.dir;
   ctx.save();ctx.fillStyle='rgba(20,5,0,.4)';ctx.beginPath();ctx.ellipse(px,py-2,23,8,0,0,7);ctx.fill();
   ctx.strokeStyle='#17141c';ctx.lineWidth=p.i===APP.me?11:8;ctx.beginPath();ctx.ellipse(px,py-2,27,11,0,0,7);ctx.stroke();ctx.strokeStyle=AR.cor;ctx.lineWidth=p.i===APP.me?7:4.5;ctx.stroke();
   if(p.i===APP.me){ctx.strokeStyle='#fff';ctx.lineWidth=2.5;ctx.setLineDash([8,6]);ctx.beginPath();ctx.ellipse(px,py-2,33,15,0,0,7);ctx.stroke();ctx.setLineDash([]);}
   if(p.inv>0&&(now*12|0)%2)ctx.globalAlpha=.45;
   if(p.ghostwalk>0)ctx.globalAlpha=.65;
   const fl=p.anim?0:Math.sin(now*3+p.i)*1.5;
   const img=(APP.sprites?APP.sprites(p):SPR[p.a])[dir][fr];
   if(p.cat>0){const q=passo(p),yy=py-alto,pp=dir===p.dir?p:{...p,dir};gato(pp,px,yy);
    /* montado: aparece só do quadril para cima, sentado, balançando junto com o gato */
    ctx.drawImage(img,0,0,96,83,px-41+q.ginga*.5,yy-106-q.sobe,82,83*92/108);patas(pp,px,yy);}
   else ctx.drawImage(img,px-41,py-86+fl-alto,82,92);
   ctx.restore();
   if(p.shield){ctx.strokeStyle='#8ff0ff';ctx.lineWidth=3;ctx.setLineDash([9,7]);ctx.beginPath();ctx.arc(px,py-34,37,now*2,now*2+6.3);ctx.stroke();ctx.setLineDash([]);}
   if(p.curse>0)text(ctx,'@#?!',px,py-92,18,'#ffcf4d');
   if(p.i===APP.me){const ay=Math.max(topo+6,py-104+Math.sin(now*6)*3);path(ctx,[px-14,ay-10, px,ay+9, px+14,ay-10, px-14,ay-10],'#ffe14a',4);}
 }});}
 list.sort((a,b)=>a.y-b.y);for(const o of list)o.f();
 if(A.over)A.over(ctx,G,now);
 for(const g of garras){g.t-=dt;const x=(g.x+.5)*T,y=(g.y+.5)*T,k=1-g.t/.4;ctx.save();ctx.globalAlpha=Math.max(0,1-k*k);for(const o of[-14,0,14]){stroke(ctx,x+o+16,y-28,x+o+16-32*Math.min(1,k*2.5),y-28+56*Math.min(1,k*2.5),INK,9);stroke(ctx,x+o+16,y-28,x+o+16-32*Math.min(1,k*2.5),y-28+56*Math.min(1,k*2.5),'#fff6e0',5);}ctx.restore();}garras=garras.filter(g=>g.t>0);
 /* trilho e retratos de quem saiu, depois etiquetas por cima de tudo */
 const fora=G.players.filter(p=>p.ghost&&!p.alive);if(fora.length){trilho();for(const p of fora)moldura(p,now,dt);}
 for(const p of G.players.slice().sort((a,b)=>(a.i===APP.me)-(b.i===APP.me))){if(!p.alive&&!p.ghost)continue;
  if((p.x+1)*T<esq||p.x*T>esq+VW||(p.y+1)*T<topo||p.y*T>topo+VH)continue;const AR=ARTISTS[p.a],mine=p.i===APP.me,curto=APP.online&&!p.bot&&p.name?String(p.name).slice(0,9):AR.nome,
   txt=mine?'VOCÊ':curto,m=p.alive?null:borda(p);ctx.font='19px '+FONT;const w=ctx.measureText(txt).width+14,
   px=Math.max(esq+w/2+3,Math.min(esq+VW-w/2-3,m?m.x:(p.x+.5)*T)),py=m?(m.y>H-90?m.y-40:m.y+40):Math.min(topo+VH-13,(p.y+.5)*T+(p.cat>0?54:43));
  ctx.save();/* os outros: etiqueta cheia na cor do artista; a minha é a única branca */
  rr(ctx,px-w/2,py-11,w,22,8,mine?'#fff':AR.cor,0);ctx.lineWidth=mine?5:3;ctx.strokeStyle=mine?AR.cor:brilho(AR.cor)<60?'#fff':'#17141c';ctx.stroke();
  ctx.fillStyle=mine||brilho(AR.cor)>135?'#17141c':'#fff';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(txt,px,py+1);ctx.restore();}
 /* aviso dos gatos: uma vez por rodada, quando aparece o primeiro tubo */
 if(!dicou&&G.items.some(i=>/^gato/.test(i.k))){dicou=true;dica=6;dicaTxt='Pegue o tubo para montar num gato!';}

 for(const w of waves){const k=1-w.t/.6;ctx.save();ctx.translate((w.x+.5)*T,(w.y+.5)*T);ctx.globalAlpha=w.t/.6;ctx.lineCap='round';
  for(let i=0;i<14;i++){const a=i*.449+(w.a===0?k*4:0),r=30+k*160+(i%3)*9;ctx.strokeStyle=(w.a===0?['#e9c65a','#3d5a98','#8fb0d8']:['#2b6f9e','#f4ecd8','#5f9fc4'])[i%3];ctx.lineWidth=7;ctx.beginPath();if(w.a===0)ctx.arc(0,0,r,a,a+.7);else ctx.arc(Math.cos(a)*r,Math.sin(a)*r,13,a+1.6,a+5);ctx.stroke();}ctx.restore();}
for(const q of parts){ctx.globalAlpha=Math.min(1,q.t*3);ctx.fillStyle=q.c;if(q.shard){ctx.save();ctx.translate(q.x,q.y);ctx.rotate(q.rot+q.t*9);if(q.k===2){ctx.beginPath();ctx.moveTo(-q.r,0);ctx.lineTo(q.r,-q.r*.7);ctx.lineTo(q.r*.3,q.r);ctx.fill();}else ctx.fillRect(-q.r,-q.r*.35,q.r*2,q.r*(q.k?1.1:.7));ctx.restore();}else{ctx.beginPath();ctx.ellipse(q.x,q.y,q.r,q.r*.65,Math.atan2(q.vy,q.vx),0,7);ctx.fill();}}ctx.globalAlpha=1;
 G.players.forEach((q,i)=>{const s=says[i];if(!s||s.t<=0||!(q.alive||q.ghost))return;
  if((q.x+1)*T<esq||q.x*T>esq+VW||(q.y+1)*T<topo||q.y*T>topo+VH)return;const bf=Math.round(17*Math.min(1.35,APP.txtZ||1));ctx.font=`${bf}px ${FONT}`;const wd=ctx.measureText(s.txt).width+22,m=q.alive?null:borda(q),x=Math.max(esq+wd/2+6,Math.min(esq+VW-wd/2-6,m?m.x:(q.x+.5)*T)),y=m?(m.y<130?m.y+74:m.y-48):Math.max(topo+16,q.y*T-52);js=i*77+5;torn(ctx,x-wd/2,y-bf/2-7,wd,bf+14,'#fff3d6');text(ctx,s.txt,x,y+1,bf,INK);});
 ctx.restore();marcadores(G,now);ctx.save();ctx.translate(-CUT,-(CUT-4));
 /* daqui para baixo as coordenadas são da janela */
 if(dica>0){dica-=dt;if(me&&me.alive&&!G.over&&G.intro<=0){js=9;const y=(me.y+.5)*T-cam.y>VIEWH/2?CUT+44:VIEWH-92;const f=Math.round(22*Math.min(1.4,APP.txtZ||1));ctx.font=f+'px '+FONT;let fd=f;while(fd>13&&ctx.measureText(dicaTxt).width>VIEWW-CUT*2-60){fd--;ctx.font=fd+'px '+FONT;}const tw=ctx.measureText(dicaTxt).width+44;torn(ctx,VIEWW/2-tw/2,y,tw,fd+20,'#ffe14a');text(ctx,dicaTxt,VIEWW/2,y+(fd+20)/2+1,fd,INK);}}
 /* em tela pequena a letra cresce (APP.txtZ); texto comprido diminui até caber na arena */
 if(toast){js=55;let f=Math.round(19*(APP.txtZ||1));ctx.font=f+'px '+FONT;while(f>14&&ctx.measureText(toast.txt).width>VIEWW-130){f--;ctx.font=f+'px '+FONT;}const tw=Math.min(VIEWW-70,Math.max(340,ctx.measureText(toast.txt).width+50));torn(ctx,VIEWW/2-tw/2,CUT+2,tw,f+15,'#efe6cc');text(ctx,toast.txt,VIEWW/2,CUT+3+(f+15)/2,f,INK);}
 if(G.intro>0){js=5;torn(ctx,VIEWW/2-200,VIEWH/2-50,400,110,'#f3e6c4');text(ctx,APP.round?'RODADA '+APP.round:'ARTE & CAOS',VIEWW/2,VIEWH/2-14,42,'#8c3326');text(ctx,ARTISTS[me.a].nome+', faça arte!',VIEWW/2,VIEWH/2+32,24,INK);}
 ctx.restore();minimapa(G,now);ctx.fillStyle=grain;ctx.globalAlpha=.6;ctx.fillRect(0,0,VW,VH);ctx.globalAlpha=1;
}
const grain=ctx.createPattern(GRAIN,'repeat');
/* ---------- câmera "perto" (só com o celular em pé): janela mais estreita e alta, no espaço livre entre
 * o placar e os botões, com um minimapa do tabuleiro inteiro. Deitado e na câmera "inteira" nada muda. ---------- */
let medida='',chave='',olhadoEm=0;
const corpo=document.body,raiz=document.documentElement;
function janela(vw,vh){VIEWW=vw+CUT*2;VIEWH=vh+CUT-4;VW=vw;VH=vh;cv.width=vw;cv.height=vh;cam.g=null;}
function inteira(){if(!medida)return;medida=chave='';corpo.classList.remove('perto');janela(15*T-CUT*2,11*T-CUT+4);if(APP.ajustaTela)APP.ajustaTela();}
function vista(G){if(APP.camera!=='perto'||innerHeight<=innerWidth)return inteira();
 if(!G||!corpo.classList.contains('playing'))return;
 const agora=performance.now();if(medida&&agora-olhadoEm<500&&chave===innerWidth+'x'+innerHeight+'x'+G.rows){APP.txtZ=Math.max(1,Math.min(1.8,13/(19*innerWidth/VW)));return;}
 olhadoEm=agora;chave=innerWidth+'x'+innerHeight+'x'+G.rows;
 const topo=Math.ceil(document.getElementById('info').getBoundingClientRect().bottom)+4,k=chave+'x'+topo;
 if(k!==medida){
  /* o botão do gato aparece no meio da partida: já reserva o lugar dele, para a câmera não pular */
  const gato=document.getElementById('gatobtn'),escondido=gato.hidden;gato.hidden=false;
  const limite=Math.min(document.getElementById('pad').getBoundingClientRect().top,...[...document.getElementById('acts').children].filter(e=>e.offsetHeight).map(e=>e.getBoundingClientRect().top))-6;
  gato.hidden=escondido;
  const vw=10*T-CUT*2,vh=Math.min(Math.floor(vw*(limite-topo)/innerWidth),Math.round(vw*1.4),G.rows*T-CUT+4),alt=Math.floor(innerWidth*vh/vw);
  /* tela baixa demais para aproximar: fica a inteira */
  if(vh<vw*.62||alt<=innerWidth*680/904*1.08){inteira();return;}
  medida=k;janela(vw,vh);corpo.classList.add('perto');
  raiz.style.setProperty('--ptop',topo+'px');raiz.style.setProperty('--par',vw+'/'+vh);raiz.style.setProperty('--palt',alt+'px');}
 APP.txtZ=Math.max(1,Math.min(1.8,13/(19*innerWidth/VW)));}
/* minimapa: refeito no máximo 10x por segundo (o mapa de perigo custa caro); a cada quadro só é carimbado */
const mm=document.createElement('canvas'),mg=mm.getContext('2d');let mmEm=0,mmG=null;
function fazMinimapa(G,now){const c=Math.floor(Math.min(14,230/G.cols)),w=G.cols*c,h=G.rows*c;if(mm.width!==w+8||mm.height!==h+8){mm.width=w+8;mm.height=h+8;}
 mg.fillStyle='#17141c';mg.fillRect(0,0,w+8,h+8);mg.save();mg.translate(4,4);
 let d=null;try{d=AC.dangerMap(G);}catch(_){}
 for(let j=0;j<G.rows;j++)for(let i=0;i<G.cols;i++){const q=G.grid[j][i];mg.fillStyle=!q?(d&&d[j][i]<1.2?'#ff4d2e':'#57506a'):q.s===1?'#241f2e':'#9a8f7a';mg.fillRect(i*c,j*c,c,c);}
 mg.fillStyle='#ffe14a';for(const it of G.items)mg.fillRect(it.x*c+c*.25,it.y*c+c*.25,c*.5,c*.5);
 for(const b of G.bombs)ell(mg,(b.x+.5)*c,(b.y+.5)*c,c*.5,c*.5,b.t<.9&&Math.sin(now*14)>0?'#ff4d2e':'#000',1.5);
 mg.strokeStyle='#fff';mg.lineWidth=2;mg.strokeRect((cam.x+CUT)/T*c,(cam.y+CUT-4)/T*c,VW/T*c,VH/T*c);
 for(const p of G.players.slice().sort((a,b)=>(a.i===APP.me)-(b.i===APP.me))){if(!p.alive)continue;const eu=p.i===APP.me,cor=ARTISTS[p.a].cor,r=c*(eu?.85:.7);
  mg.beginPath();mg.arc((p.x+.5)*c,(p.y+.5)*c,r,0,7);mg.fillStyle=eu?'#fff':cor;mg.fill();mg.lineWidth=eu?3:2;mg.strokeStyle=eu?cor:'#fff';mg.stroke();}
 mg.restore();}
function minimapa(G,now){if(!medida||!G)return;const me=G.players[APP.me],agora=performance.now();if(!me)return;
 if(mmG!==G||agora-mmEm>100){mmG=G;mmEm=agora;fazMinimapa(G,now);}
 const w=mm.width,h=mm.height,mx=(me.x+.5)*T-cam.x-CUT,my=(me.y+.5)*T-cam.y-CUT+4;
 /* desce se houver faixa de aviso em cima; troca de canto se o meu artista passar por baixo */
 const y=dica>0&&my>VH/2?108:52,x=(mx>VW-w-60&&my<y+h+60)?6:VW-w-6;
 ctx.globalAlpha=.86;ctx.drawImage(mm,x,y);ctx.globalAlpha=1;}
APP.draw=(g,now,dt)=>{vista(g);draw(g,now,dt);};APP.resetFx=()=>{parts=[];waves=[];says=[];shake=0;toast=null;lanca=[];dica=0;dicou=false;pulo=[];garras=[];rastro=[];};
})();
