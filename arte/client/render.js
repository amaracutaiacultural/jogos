'use strict';
/* desenho: lê APP.G (estado do motor) e os eventos */
(()=>{
const CUT=28,VW=W-CUT*2,VH=H-CUT+4,cv=$('cv'),ctx=cv.getContext('2d');cv.width=VW;cv.height=VH;
const {COLS:NC,ROWS:NR}=AC;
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
 if(e.t==='break')debris(e.x,e.y,e.k);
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
function gato(p,px,py){const c=CORGATO[p.cat],s=p.dir===1?-1:1,b=p.anim?Math.sin(p.anim*3)*2:0;ctx.save();ctx.translate(px,py-16+b);ctx.scale(s*1.4,1.4);ctx.lineCap='round';ctx.shadowColor='#fff6c8';ctx.shadowBlur=14;
 ctx.strokeStyle=INK;ctx.lineWidth=10;ctx.beginPath();ctx.moveTo(-24,0);ctx.quadraticCurveTo(-42,-6,-34,-26);ctx.stroke();ctx.strokeStyle=c;ctx.lineWidth=6;ctx.stroke();
 ell(ctx,0,2,29,15,c,3);for(const x of[-17,-6,8,19])ell(ctx,x,14,5,6,c,2);
 ctx.shadowBlur=0;
 if(p.cat===1){const a=Math.sin(performance.now()/110)*.25;for(const[x,s2]of[[-13,1],[5,.8]]){ctx.save();ctx.translate(x,-9);ctx.rotate(-.5+a);ctx.scale(s2,s2);path(ctx,[0,0, -20,-18, -13,-15, -17,-27, -6,-18, -5,-28, 6,-6, 0,0],'#fff',2.5);ctx.restore();}}
 if(p.cat===2){for(const x of[-15,-4,7])stroke(ctx,x,-11,x+5,2,'#8a3b0c',4.5);for(const x of[10,23])ell(ctx,x,15,7,7,'#fff6e0',2.5);}
 if(p.cat===3){path(ctx,[-2,-14, -16,3, -5,2, -11,15, 9,-5, -2,-4, 5,-14, -2,-14],'#ffe14a',2.5);}
 ctx.restore();}
function patas(p,px,py){if(p.dir===3)return;const c=CORGATO[p.cat],s=p.dir===1?-1:1,b=p.anim?Math.sin(p.anim*3)*2:0,x=px+(p.dir===0?0:s*33),y=py-12+b;
 ctx.save();ctx.translate(x,y);ctx.scale(1.35,1.35);ctx.translate(-x,-y);path(ctx,[x-13,y-6, x-12,y-19, x-4,y-11, x+4,y-11, x+12,y-19, x+13,y-6, x+9,y+7, x,y+10, x-9,y+7, x-13,y-6],c,3);
 ell(ctx,x-5,y-3,2.4,2.8,INK,0);ell(ctx,x+5,y-3,2.4,2.8,INK,0);ell(ctx,x,y+3,2,1.5,'#ff8fa8',0);ctx.restore();}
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
 ctx.save();ctx.translate(px,py+6-lift);ctx.scale(k,2-k);ctx.drawImage(BOMB[G.players[b.o].a],-32,-42);ctx.restore();if(b.remote){ctx.strokeStyle='#f3e6c4';ctx.lineWidth=3;ctx.setLineDash([5,5]);ctx.beginPath();ctx.arc(px,py,29,now*3,now*3+6.28);ctx.stroke();ctx.setLineDash([]);}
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
 G=g;ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle='#242e4c';ctx.fillRect(0,0,VW,VH);if(!G)return;
 const me=G.players[APP.me],A=art();
 for(const q of parts){q.vy+=q.g*dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.t-=dt;}parts=parts.filter(q=>q.t>0);
 for(const w of waves)w.t-=dt;waves=waves.filter(w=>w.t>0);for(const s of says)if(s)s.t-=dt;shake=Math.max(0,shake-dt);if(toast&&(toast.t-=dt)<=0)toast=null;
 ctx.save();const sh=shake*(reduce?0:18);ctx.translate(-CUT+R(-sh,sh),-(CUT-4)+R(-sh,sh));
 ctx.drawImage(A.floor(G),0,0);if(APP.paint)APP.paint.draw(ctx,G);
 js=1234+(now*3|0);
 if(A.under)A.under(ctx,G,now);
 if(G.time<33&&G.time>0&&!G.over)for(let k=G.si;k<Math.min(G.si+4,G.spiral.length);k++){const[x,y]=G.spiral[k];ctx.fillStyle=`rgba(230,50,40,${.25+.2*Math.sin(now*12)})`;ctx.fillRect(x*T+3,y*T+3,T-6,T-6);}
 for(const f of G.fires)drawFire(f,now);
 const list=[];
 for(let y=0;y<NR;y++)for(let x=0;x<NC;x++){const c=G.grid[y][x];if(c)list.push({y,f:()=>ctx.drawImage((c.s===2?A.soft(c.k):c.w==='moldura'?MOLD:A.wall(c.w))||(c.s===2?SOFT[0]:WALLS.borda),x*T,y*T-20)});}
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
   const img=(APP.sprites?APP.sprites(p):SPR[p.a])[dir][fr],monta=p.cat>0?24:0;if(monta)gato(p,px,py-alto);ctx.drawImage(img,px-41,py-86+fl-monta-alto,82,92);if(monta)patas(p,px,py-alto);ctx.restore();
   if(p.shield){ctx.strokeStyle='#8ff0ff';ctx.lineWidth=3;ctx.setLineDash([9,7]);ctx.beginPath();ctx.arc(px,py-34,37,now*2,now*2+6.3);ctx.stroke();ctx.setLineDash([]);}
   if(p.curse>0)text(ctx,'@#?!',px,py-92,18,'#ffcf4d');
   if(p.i===APP.me){const ay=Math.max(CUT+2,py-104+Math.sin(now*6)*3);path(ctx,[px-14,ay-10, px,ay+9, px+14,ay-10, px-14,ay-10],'#ffe14a',4);}
 }});}
 list.sort((a,b)=>a.y-b.y);for(const o of list)o.f();
 if(A.over)A.over(ctx,G,now);
 for(const g of garras){g.t-=dt;const x=(g.x+.5)*T,y=(g.y+.5)*T,k=1-g.t/.4;ctx.save();ctx.globalAlpha=Math.max(0,1-k*k);for(const o of[-14,0,14]){stroke(ctx,x+o+16,y-28,x+o+16-32*Math.min(1,k*2.5),y-28+56*Math.min(1,k*2.5),INK,9);stroke(ctx,x+o+16,y-28,x+o+16-32*Math.min(1,k*2.5),y-28+56*Math.min(1,k*2.5),'#fff6e0',5);}ctx.restore();}garras=garras.filter(g=>g.t>0);
 /* trilho e retratos de quem saiu, depois etiquetas por cima de tudo */
 const fora=G.players.filter(p=>p.ghost&&!p.alive);if(fora.length){trilho();for(const p of fora)moldura(p,now,dt);}
 for(const p of G.players.slice().sort((a,b)=>(a.i===APP.me)-(b.i===APP.me))){if(!p.alive&&!p.ghost)continue;const AR=ARTISTS[p.a],mine=p.i===APP.me,curto=APP.online&&!p.bot&&p.name?String(p.name).slice(0,9):AR.nome,
   txt=mine?'VOCÊ':curto,m=p.alive?null:borda(p);ctx.font='19px '+FONT;const w=ctx.measureText(txt).width+14,
   px=Math.max(CUT+w/2+3,Math.min(W-CUT-w/2-3,m?m.x:(p.x+.5)*T)),py=m?(m.y>H-90?m.y-40:m.y+40):Math.min(H-13,(p.y+.5)*T+43);
  ctx.save();rr(ctx,px-w/2,py-11,w,22,8,mine?'#ffe14a':'#17141c',0);ctx.lineWidth=3;ctx.strokeStyle=brilho(AR.cor)<60?'#fff':AR.cor;ctx.stroke();
  ctx.fillStyle=mine?'#17141c':'#fff';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(txt,px,py+1);ctx.restore();}
 /* aviso dos gatos: uma vez por rodada, quando aparece o primeiro tubo */
 if(!dicou&&G.items.some(i=>/^gato/.test(i.k))){dicou=true;dica=6;dicaTxt='Pegue o tubo para montar num gato!';}
 if(dica>0){dica-=dt;if(me&&me.alive&&!G.over&&G.intro<=0){js=9;const y=me.y>5?CUT+44:H-92;const f=Math.round(22*Math.min(1.4,APP.txtZ||1));ctx.font=f+'px '+FONT;const tw=ctx.measureText(dicaTxt).width+44;torn(ctx,W/2-tw/2,y,tw,f+20,'#ffe14a');text(ctx,dicaTxt,W/2,y+(f+20)/2+1,f,INK);}}
 for(const w of waves){const k=1-w.t/.6;ctx.save();ctx.translate((w.x+.5)*T,(w.y+.5)*T);ctx.globalAlpha=w.t/.6;ctx.lineCap='round';
  for(let i=0;i<14;i++){const a=i*.449+(w.a===0?k*4:0),r=30+k*160+(i%3)*9;ctx.strokeStyle=(w.a===0?['#e9c65a','#3d5a98','#8fb0d8']:['#2b6f9e','#f4ecd8','#5f9fc4'])[i%3];ctx.lineWidth=7;ctx.beginPath();if(w.a===0)ctx.arc(0,0,r,a,a+.7);else ctx.arc(Math.cos(a)*r,Math.sin(a)*r,13,a+1.6,a+5);ctx.stroke();}ctx.restore();}
for(const q of parts){ctx.globalAlpha=Math.min(1,q.t*3);ctx.fillStyle=q.c;if(q.shard){ctx.save();ctx.translate(q.x,q.y);ctx.rotate(q.rot+q.t*9);if(q.k===2){ctx.beginPath();ctx.moveTo(-q.r,0);ctx.lineTo(q.r,-q.r*.7);ctx.lineTo(q.r*.3,q.r);ctx.fill();}else ctx.fillRect(-q.r,-q.r*.35,q.r*2,q.r*(q.k?1.1:.7));ctx.restore();}else{ctx.beginPath();ctx.ellipse(q.x,q.y,q.r,q.r*.65,Math.atan2(q.vy,q.vx),0,7);ctx.fill();}}ctx.globalAlpha=1;
 G.players.forEach((q,i)=>{const s=says[i];if(!s||s.t<=0||!(q.alive||q.ghost))return;const bf=Math.round(17*Math.min(1.35,APP.txtZ||1));ctx.font=`${bf}px ${FONT}`;const wd=ctx.measureText(s.txt).width+22,m=q.alive?null:borda(q),x=Math.max(CUT+wd/2+6,Math.min(W-CUT-wd/2-6,m?m.x:(q.x+.5)*T)),y=m?(m.y<130?m.y+74:m.y-48):Math.max(CUT+16,q.y*T-52);js=i*77+5;torn(ctx,x-wd/2,y-bf/2-7,wd,bf+14,'#fff3d6');text(ctx,s.txt,x,y+1,bf,INK);});
 ctx.restore();ctx.save();ctx.translate(-CUT,-(CUT-4));
 /* em tela pequena a letra cresce (APP.txtZ); texto comprido diminui até caber na arena */
 if(toast){js=55;let f=Math.round(19*(APP.txtZ||1));ctx.font=f+'px '+FONT;while(f>14&&ctx.measureText(toast.txt).width>W-130){f--;ctx.font=f+'px '+FONT;}const tw=Math.min(W-70,Math.max(340,ctx.measureText(toast.txt).width+50));torn(ctx,W/2-tw/2,CUT+2,tw,f+15,'#efe6cc');text(ctx,toast.txt,W/2,CUT+3+(f+15)/2,f,INK);}
 if(G.intro>0){js=5;torn(ctx,W/2-200,H/2-50,400,110,'#f3e6c4');text(ctx,APP.round?'RODADA '+APP.round:'ARTE & CAOS',W/2,H/2-14,42,'#8c3326');text(ctx,ARTISTS[me.a].nome+', faça arte!',W/2,H/2+32,24,INK);}
 ctx.restore();ctx.fillStyle=grain;ctx.globalAlpha=.6;ctx.fillRect(0,0,VW,VH);ctx.globalAlpha=1;
}
const grain=ctx.createPattern(GRAIN,'repeat');
APP.draw=draw;APP.resetFx=()=>{parts=[];waves=[];says=[];shake=0;toast=null;lanca=[];dica=0;dicou=false;pulo=[];garras=[];rastro=[];};
})();
