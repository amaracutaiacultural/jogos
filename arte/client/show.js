/* O SHOW (agente DIVERSÃO): visitantes e efeitos das surpresas, faixa de aviso, crítico, leilão e prêmios.
 * Carrega depois de fx.js. Envolve APP.draw / APP.resetFx / APP.paint.draw e ouve APP.on; só lê APP.G (serve online). */
(()=>{
'use strict';
if(typeof APP==='undefined'||!APP.draw||typeof AC==='undefined'||!AC.SURPRESAS||APP.showtime)return;
const CUT=28,TAU=Math.PI*2,cv=$('cv'),ctx=cv.getContext('2d');
const quieto=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
const TINTAS=['#c8452f','#e0812b','#f4bc24','#6f9a3f','#1f8a7e','#2257a6','#7b3fb0','#d8628a'];
const rand=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0];
const centro=v=>(v+.5)*T;
const FONT='"Permanent Marker","Marker Felt",fantasy';

/* ---------- ícone da coxinha ---------- */
{const[c,g]=mk(52,52);ell(g,26,42,18,5,'rgba(40,20,10,.25)',0);
 g.beginPath();g.moveTo(26,5);g.bezierCurveTo(33,16,46,24,43,35);g.bezierCurveTo(40,47,12,47,9,35);g.bezierCurveTo(6,24,19,16,26,5);g.fillStyle='#d9902f';g.fill();g.strokeStyle=INK;g.lineWidth=3;g.stroke();
 for(const[x,y]of[[20,26],[31,22],[35,33],[23,37],[16,33],[28,31]])ell(g,x,y,2,1.6,'#f4bc4c',0);APP.icons.coxinha=c;}

/* ---------- marcas no chão (patas, pingos, faxina) ----------
 * Se a pintura oferecer APP.paint.marca(x,y,fn), a marca entra no quadro; senão fica só na arena. */
let chao=[],soltos=[],flash=0,banner=null,agora=0,relogioReal=0;
function marca(x,y,f){if(APP.paint&&APP.paint.marca){APP.paint.marca(x,y,f);return;}chao.push({x,y,f});if(chao.length>140)chao.shift();}
const pata=(dir,n,cor)=>(g,m)=>{g.save();g.translate(m.x,m.y+(n%2?14:-2));g.rotate(dir>0?Math.PI/2:-Math.PI/2);g.fillStyle=cor;
 for(const dx of[-14,12]){const dy=dx>0?-10:8;g.beginPath();g.ellipse(dx,dy+4,8,7,0,0,TAU);g.fill();for(const[a,b]of[[-9,-5],[-3,-10],[4,-10],[10,-5]]){g.beginPath();g.ellipse(dx+a,dy+b,3.2,4,a*.05,0,TAU);g.fill();}}g.restore();};
const gota=(cor,r,pontos)=>(g,m)=>{g.save();g.fillStyle=cor;g.beginPath();g.arc(m.x,m.y,r,0,TAU);g.fill();for(const[a,d,s]of pontos){g.beginPath();g.arc(m.x+Math.cos(a)*d,m.y+Math.sin(a)*d,s,0,TAU);g.fill();}g.restore();};

/* ---------- placar da rodada (para os prêmios) ---------- */
let N=[],conta={surpresas:[],mortes:0,tinta:0};
const de=i=>N[i]||(N[i]={tinta:0,bombas:0,itens:0,abates:0,proprio:0,mortes:0,andou:0,chutes:0,poderes:0,fotos:0,coxinhas:0,baloes:0,fantasma:0,ux:null,uy:0});
const zera=()=>{N=[];conta={surpresas:[],mortes:0,tinta:0};chao=[];soltos=[];flash=0;banner=null;cv.style.transform='';};

APP.on((e,G)=>{
 if(!G||e.replay)return;
 if(e.t==='result'){setTimeout(()=>{if(APP.screen==='result')resultado(G,e);},80);return;}
 switch(e.t){
  case'splat':de(e.p).tinta++;conta.tinta++;break;
  case'bomb':de(e.p).bombas++;break;
  case'item':de(e.p).itens++;if(e.k==='coxinha')de(e.p).coxinhas++;break;
  case'death':conta.mortes++;de(e.p).mortes++;if(e.by===e.p)de(e.p).proprio++;else if(e.by>=0)de(e.by).abates++;break;
  case'kick':de(e.p).chutes++;break;
  case'power':de(e.p).poderes++;break;
  case'throw':de(e.p).fantasma++;break;
  case'surpresa':{const E=AC.SURPRESAS[e.id];if(!E)break;
   if(e.ph==='aviso')banner={titulo:'ATENÇÃO: '+E.nome,sub:E.aviso,t:3,max:3};
   if(e.ph==='vai'){conta.surpresas.push(e.id);banner={titulo:E.nome+'!',sub:'',t:1.6,max:1.6};}
   break;}
  case'pata':marca(centro(e.x),centro(e.y)+8,pata(e.s,e.n,'rgba(45,30,35,.72)'));break;
  case'pingo':{const c=TINTAS[e.c%8],x=centro(e.x)+rand(-18,18),y=centro(e.y)+rand(-6,22);
   soltos.push({k:'gota',x,y,c,t:0,dur:.45});
   marca(x,y,gota(c,rand(9,17),Array.from({length:6},()=>[rand(0,TAU),rand(16,30),rand(2,5)])));
   if(e.p!==undefined)de(e.p).tinta+=3;break;}
  case'flash':flash=1;for(const i of e.posou){de(i).fotos++;APP.say(i,'Xis!');}if(!e.posou.length)banner={titulo:'Saiu tudo tremido...',sub:'',t:1.4,max:1.4};break;
  case'limpa':soltos.push({k:'brilho',x:centro(e.x),y:centro(e.y)+10,t:0,dur:.8});if(e.bomba)APP.burst(e.x,e.y,'#bfe3ee',14);break;
  case'balao':de(e.p).baloes++;soltos.push({k:'balao',x:centro(e.x),y:centro(e.y),c:ARTISTS[G.players[e.p].a].cor,t:0,dur:1.6});for(let i=0;i<4;i++)APP.burst(e.x,e.y,pick(TINTAS),4);break;
  case'mimo':APP.burst(e.x,e.y,'#f4bc24',8);break;
 }});

/* ---------- personagens (originais) ---------- */
function sombra(g,x,y,r){g.fillStyle='rgba(20,5,0,.35)';g.beginPath();g.ellipse(x,y,r,r*.34,0,0,TAU);g.fill();}
function linha(g,pts,cor,w){g.strokeStyle=cor;g.lineWidth=w;g.lineCap='round';g.lineJoin='round';g.beginPath();pts.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.stroke();}
const bola=(g,x,y,rx,ry,cor,lw=3,r=0)=>ell(g,x,y,rx,ry,cor,lw,r);
function gato(g,x,y,dir,t){g.save();g.translate(x,y);g.scale(dir,1);sombra(g,0,18,34);const s=Math.sin(t*9);
 linha(g,[[-24,-2],[-40,-12],[-38,-28+s*4],[-30,-34]],INK,13);linha(g,[[-24,-2],[-40,-12],[-38,-28+s*4],[-30,-34]],'#e48a2c',8);
 for(const[px,f]of[[-18,1],[-6,-1],[8,1],[18,-1]]){linha(g,[[px,2],[px+s*f*6,17]],INK,11);linha(g,[[px,2],[px+s*f*6,17]],'#e48a2c',6);}
 bola(g,-2,-3,29,17,'#e48a2c');for(const i of[-14,-2,10])linha(g,[[i,-18],[i+4,-8]],'#a8551c',4);
 path(g,[16,-30, 17,-52, 29,-38, 16,-30],'#e48a2c',3);path(g,[34,-38, 46,-50, 44,-28, 34,-38],'#e48a2c',3);bola(g,30,-22,18,16,'#e48a2c');
 bola(g,36,-16,10,7,'#fff1da',0);bola(g,26,-25,2.6,3.6,INK,0);bola(g,39,-25,2.6,3.6,INK,0);bola(g,37,-18,2.6,2,'#c8452f',0);
 linha(g,[[40,-15],[56,-19]],INK,1.5);linha(g,[[40,-13],[55,-9]],INK,1.5);g.restore();}
function pessoa(g,o){const s=Math.sin(o.t*10)*(o.anda?7:0);sombra(g,0,22,24);
 linha(g,[[-7,4],[-9+s,20]],INK,10);linha(g,[[7,4],[9-s,20]],INK,10);
 path(g,[-17,8, -13,-28, 13,-28, 17,8, -17,8],o.roupa,3);if(o.avental)path(g,[-10,6, -8,-16, 8,-16, 10,6, -10,6],o.avental,2);
 bola(g,0,-42,15,16,o.pele);bola(g,-5,-44,2.2,3,INK,0);bola(g,7,-44,2.2,3,INK,0);linha(g,[[-3,-35],[2,-32],[7,-35]],INK,2.2);}
function faxineira(g,x,y,dir,t){g.save();g.translate(x,y);g.scale(dir,1);pessoa(g,{t,anda:1,roupa:'#2f7f8f',avental:'#f3ead0',pele:'#8a5636'});
 bola(g,0,-55,17,10,'#c8452f');bola(g,-13,-60,6,5,'#c8452f');for(const[a,b]of[[-6,-57],[5,-53],[9,-59]])bola(g,a,b,2,2,'#fff1da',0);
 const v=Math.sin(t*8)*5;linha(g,[[6,-20],[34+v,14]],INK,8);linha(g,[[6,-20],[34+v,14]],'#b9783b',4);linha(g,[[34+v,-4],[34+v,30]],INK,10);linha(g,[[37+v,-3],[37+v,29]],'#f4bc24',5);bola(g,14,-12,5,5,'#8a5636',2);g.restore();}
function garcom(g,x,y,dir,t){g.save();g.translate(x,y);g.scale(dir,1);pessoa(g,{t,anda:1,roupa:'#f3ead0',pele:'#d9a074'});
 path(g,[-14,-28, 0,-14, 14,-28, 13,8, -13,8, -14,-28],'#2b2230',2);path(g,[-7,-27, 0,-22, 7,-27, 7,-18, 0,-22, -7,-18, -7,-27],'#c8452f',1.5);
 path(g,[-15,-48, -8,-62, 12,-60, 15,-50, 3,-55, -15,-48],'#3b2414',2);linha(g,[[-6,-37],[0,-39],[6,-37],[12,-40]],INK,3);
 linha(g,[[10,-22],[28,-34]],'#d9a074',7);bola(g,32,-38,22,6,'#cfd4da');for(const i of[-10,2,13])g.drawImage(APP.icons.coxinha,32+i-12,-62,24,24);g.restore();}
function visitante(g,x,y,dir,t,clicou){g.save();g.translate(x,y);g.scale(dir,1);g.scale(1.25,1.25);pessoa(g,{t,anda:0,roupa:'#6f9a3f',pele:'#efc39a'});
 path(g,[-22,-52, 22,-52, 14,-58, 10,-68, -10,-68, -14,-58, -22,-52],'#e6c67a',3);linha(g,[[-10,-57],[10,-57]],'#c8452f',4);
 rr(g,5,-42,28,21,4,'#2b2230',3);bola(g,22,-31,7,7,'#5f9fc4',3);rr(g,9,-47,9,6,2,clicou?'#fff':'#8d8490',2);bola(g,6,-27,5,5,'#efc39a',2);g.restore();}
function estatua(g,x,y,t,i){const b=Math.abs(Math.sin(t*6+i*1.7)),a=Math.sin(t*6+i*1.7);g.save();g.translate(x,y);sombra(g,0,24,24);g.translate(0,-b*14);g.rotate(a*.14);
 rr(g,-17,6,34,16,3,'#b9b2a6',3);path(g,[-14,8, -10,-24, 10,-24, 14,8, -14,8],'#e9e4d6',3);
 linha(g,[[-10,-16],[-24,-28-a*12],[-22,-40-a*12]],INK,10);linha(g,[[-10,-16],[-24,-28-a*12],[-22,-40-a*12]],'#e9e4d6',5);
 linha(g,[[10,-16],[24,-10+a*12],[30,-24+a*12]],INK,10);linha(g,[[10,-16],[24,-10+a*12],[30,-24+a*12]],'#e9e4d6',5);
 bola(g,0,-36,13,14,'#e9e4d6');for(const[cx,cy]of[[-10,-45],[-2,-50],[8,-47],[13,-39]])bola(g,cx,cy,6,6,'#d6cfbd',2);
 linha(g,[[-7,-37],[-2,-39]],INK,2.2);linha(g,[[3,-39],[8,-37]],INK,2.2);linha(g,[[-4,-31],[0,-28],[5,-31]],INK,2.2);g.restore();
 g.fillStyle=TINTAS[(i*3+1)%8];g.font=`24px ${FONT}`;g.textAlign='center';g.fillText(i%2?'♪':'♫',x+26,y-52-b*18);}
function balao(g,x,y,cor,t){const b=Math.sin(t*3+x)*4;linha(g,[[x,y+8],[x+Math.sin(t*5+y)*5,y-6],[x,y-22+b]],INK,2);
 bola(g,x,y-46+b,19,23,cor);path(g,[x-5,y-20+b, x,y-24+b, x+5,y-20+b],cor,2);bola(g,x-7,y-55+b,4,7,'rgba(255,255,255,.65)',0,.5);}

/* ---------- camada da arena ---------- */
function papelzinho(g,x,y,w,h,cor){g.save();g.fillStyle='rgba(35,18,20,.35)';g.fillRect(x+4,y+5,w,h);g.fillStyle=cor;g.beginPath();g.moveTo(x,y+3);
 for(let i=1;i<=8;i++)g.lineTo(x+w*i/8,y+(i%2?0:3));g.lineTo(x+w-4,y+h/2);g.lineTo(x+w,y+h);for(let i=7;i>=0;i--)g.lineTo(x+w*i/8,y+h-(i%2?0:3));g.lineTo(x+4,y+h/2);g.closePath();g.fill();g.restore();}
function atores(g,G,t){const S=G.sx;if(!S||!S.ph||!S.d||G.over)return;const d=S.d,y=d.y!==undefined?centro(d.y)+8:0;
 if(S.ph==='aviso'){ /* mostra por onde vai passar */
  if(d.y!==undefined){g.save();g.globalAlpha=.35+.25*Math.sin(t*10);g.fillStyle='#fff3d6';g.fillRect(T,d.y*T+6,W-2*T,T-12);g.globalAlpha=1;
   for(let i=0;i<5;i++){const x=W/2+(i-2)*120+(d.dir*(t*70%40));path(g,[x-10*d.dir,y-20, x+10*d.dir,y-8, x-10*d.dir,y+4],'#f4bc24',2.5);}g.restore();}
  return;}
 switch(S.id){
  case'gato':gato(g,centro(d.x),y,d.dir,t);break;
  case'rodo':faxineira(g,centro(d.x),y,d.dir,t);break;
  case'coxinha':garcom(g,centro(d.x),y,d.dir,t);break;
  case'foto':{const x=d.lado>0?CUT+50:W-CUT-50,entra=Math.min(1,(4-S.left)*3);visitante(g,x-d.lado*(1-entra)*90,H*.6,d.lado,t,d.fez);
   if(!d.fez){g.save();papelzinho(g,W/2-70,CUT+44,140,46,'#fff3d6');APP.text(g,'foto em '+Math.max(1,Math.ceil(S.left-1.5)),W/2,CUT+68,26,'#8c3326');g.restore();
    for(const p of G.players)if(p.alive&&d.quieto[p.i]>.35){g.strokeStyle='#fff3d6';g.lineWidth=3;g.setLineDash([7,6]);g.strokeRect(centro(p.x)-30,centro(p.y)-52,60,82);g.setLineDash([]);}}
   break;}
  case'recreio':for(let i=0;i<6;i++){const x=((t*60+i*(W/6))%W),topo=i%2;estatua(g,topo?x:W-x,topo?CUT+64:H-30,t,i);}break;
  case'baloes':for(const b of G.bombs)if(!b.fly)balao(g,centro(b.x),centro(b.y)-14,ARTISTS[G.players[b.o].a].cor,t);break;
  case'chuva':for(let i=0;i<46;i++){const x=(i*137.5+t*40)%W,yy=(i*71+t*520)%H;linha(g,[[x,yy],[x-3,yy+14]],TINTAS[i%8]+'aa',4);}break;
  case'torto':{ /* um prego solto no alto */
   bola(g,W/2+d.dir*200,CUT+22,9,9,'#8d8490');linha(g,[[W/2+d.dir*200-5,CUT+18],[W/2+d.dir*200+5,CUT+26]],INK,3);
   for(let i=0;i<4;i++){const x=(d.dir>0?t*180:W-t*180%W+W)%W;linha(g,[[(x+i*230)%W,H-26],[((x+i*230)%W)-d.dir*40,H-26]],'#fff3d6aa',5);}break;}
 }}
function camada(G,now,dt){
 for(const o of soltos)o.t+=dt;soltos=soltos.filter(o=>o.t<o.dur);
 ctx.save();ctx.setTransform(1,0,0,1,-CUT,-(CUT-4));
 atores(ctx,G,now);
 for(const o of soltos){const k=o.t/o.dur;
  if(o.k==='gota'){const y=o.y-(1-k)*220;bola(ctx,o.x,y,7,11,o.c,2);}
  else if(o.k==='balao'){ctx.globalAlpha=Math.min(1,(1-k)*2);balao(ctx,o.x+Math.sin(k*9)*14,o.y-k*k*260,o.c,now);ctx.globalAlpha=1;}
  else{ctx.globalAlpha=1-k;for(let i=0;i<3;i++){const x=o.x-18+i*18,y=o.y-8+((i*13)%17)-k*16;linha(ctx,[[x-6,y],[x+6,y]],'#eaf8ff',3);linha(ctx,[[x,y-6],[x,y+6]],'#eaf8ff',3);}ctx.globalAlpha=1;}}
 if(banner&&G.intro<=0&&!G.over){banner.t-=dt;const k=Math.min(1,(banner.max-banner.t)*5,banner.t*5),h=banner.sub?66:44;
  ctx.font=`26px ${FONT}`;let w=ctx.measureText(banner.titulo).width;ctx.font=`18px ${FONT}`;w=Math.min(W-90,Math.max(w,ctx.measureText(banner.sub).width)+56);
  /* faixa em cima ou embaixo, longe do meu artista */
  const me=G.players[APP.me],emCima=me&&me.y>5,y=emCima?CUT+44:H-h-14;
  ctx.globalAlpha=Math.max(0,k)*.94;papelzinho(ctx,W/2-w/2,y,w,h,'#f4bc24');APP.text(ctx,banner.titulo,W/2,y+23,26,INK);if(banner.sub)APP.text(ctx,banner.sub,W/2,y+49,18,'#6d2318');ctx.globalAlpha=1;
  if(banner.t<=0)banner=null;}
 if(flash>0){ /* apaga mesmo se pausar no clarão */
  ctx.globalAlpha=flash*(quieto?.25:.8);ctx.fillStyle='#fffdf4';ctx.fillRect(0,0,W,H);ctx.globalAlpha=1;flash-=relogioReal*2.6;}
 ctx.restore();}

/* ---------- ligação ---------- */
let armado=false;
function armar(){const PT=APP.paint;if(armado||!PT||!PT.draw)return;armado=true;const orig=PT.draw;
 PT.draw=function(g,G){const r=orig.apply(this,arguments);if(chao.length){g.save();g.globalAlpha=.75;for(const m of chao)m.f(g,m);g.restore();}return r;};}
function torto(G){const S=G&&G.sx,on=S&&S.id==='torto'&&S.ph==='vai'&&!G.over&&APP.screen===null&&!quieto;
 if(!on){if(cv.style.transform)cv.style.transform='';return;}
 const E=AC.SURPRESAS.torto,a=S.d.dir*4*Math.min(1,(E.dur-S.left)*2.5,S.left*2.5)+Math.sin(agora*7)*.35;
 cv.style.transform=(innerHeight>innerWidth?'translateX(-50%)':'translate(-50%,-50%)')+` rotate(${a.toFixed(2)}deg)`;}
const desenha=APP.draw,zerar=APP.resetFx;
APP.draw=function(G,now,dt){armar();agora=now;relogioReal=dt||0;const r=desenha.apply(this,arguments);
 if(G){const passo=APP.paused?0:dt;camada(G,now,passo);
  if(!APP.paused&&!G.over)for(const p of G.players){const q=de(p.i);if(p.alive&&q.ux!==null){const d=Math.hypot(p.x-q.ux,p.y-q.uy);if(d<1)q.andou+=d;}q.ux=p.x;q.uy=p.y;}}
 torto(G);return r;};
APP.resetFx=function(){zera();limpaResultado();return zerar&&zerar.apply(this,arguments);};

/* ---------- resultado: crítico, leilão e prêmios ---------- */
const CRITICO='Dr. Evaristo Pincelim';
let caixas=[],relogio=0;
const el=(t,c,txt)=>{const e=document.createElement(t);if(c)e.className=c;if(txt!=null)e.textContent=txt;return e;};
function limpaResultado(){clearInterval(relogio);for(const c of caixas)c.remove();caixas=[];}
function retrato(){const[c,g]=mk(96,108);g.translate(48,62);
 path(g,[-34,46, -24,14, 24,14, 34,46, -34,46],'#4a3560',3);path(g,[-8,16, 0,28, 8,16],'#f3ead0',2);path(g,[-10,27, 0,21, 10,27, 10,35, 0,29, -10,35, -10,27],'#c8452f',2);
 bola(g,0,-10,26,29,'#e8b98d');bola(g,-25,-12,8,13,'#d9d6cc');bola(g,25,-12,8,13,'#d9d6cc');path(g,[-20,-36, -12,-54, 14,-50, 24,-36, -20,-36],'#2b2230',3);
 linha(g,[[-17,-22],[-5,-18]],INK,3.5);linha(g,[[5,-22],[18,-27]],INK,3.5);bola(g,-10,-10,3,3.5,INK,0);bola(g,12,-11,3,3.5,INK,0);
 g.strokeStyle='#8a6d2f';g.lineWidth=3;g.beginPath();g.arc(12,-11,10,0,TAU);g.stroke();linha(g,[[21,-6],[26,20]],'#8a6d2f',1.5);
 bola(g,0,1,6,7,'#dfa57a',2);linha(g,[[-18,12],[-8,7],[0,11],[8,7],[18,12]],'#8d8490',5);return c;}
const nomeDe=(G,i)=>i===APP.me?'Você':G.players[i].name||ARTISTS[G.players[i].a].nome;
function fala(G,e){const w=e.winner>=0?nomeDe(G,e.winner):'',auto=N.reduce((s,q)=>s+(q?q.proprio:0),0),s=conta.surpresas;
 const op=[];
 if(!w)op.push('Um empate. Corajoso: ninguém assina, ninguém leva a culpa.','Obra sem vencedor. Chamarei de "Reunião de Condomínio".');
 else{const q=w==='Você'?'Você pintou':w+' pintou';op.push(q+' com a segurança de quem nunca leu o manual.',q+' como quem deve para a galeria. Comovente.','Vitória assinada: '+w+'. Eu teria usado menos amarelo, mas quem sou eu? O crítico.');}
 if(auto)op.push('Destaco a autocrítica: teve artista explodindo a própria obra.');
 if(conta.tinta>160)op.push('Tanta tinta que o almoxarifado pediu demissão. Magnífico.');
 if(conta.tinta<50)op.push('Minimalista. Ou acabou o orçamento. Provavelmente os dois.');
 if(s.includes('gato'))op.push('As pegadas felinas são, de longe, o trecho mais maduro da composição.');
 if(s.includes('rodo'))op.push('Dona Neide passou o rodo. É a única curadora que eu respeito.');
 if(s.includes('torto'))op.push('A obra é torta. O prego também. Coerência rara.');
 if(s.includes('coxinha'))op.push('Sobre o quadro, pouco a dizer. A coxinha, porém: três estrelas.');
 if(s.includes('baloes'))op.push('Os balões trouxeram leveza. Literalmente.');
 return pick(op);}
function premios(G){const dado=new Set(),usados=new Set(),out=[];
 const V=G.players.map(p=>de(p.i));
 /* [nome, campo, mínimo, explicação] em ordem de graça */
 const L=[['Tiro no próprio pé','proprio',1,()=>'explodiu na própria tinta'],['Modelo de capa','fotos',1,q=>'saiu nítido na foto'],
  ['Rei do salgadinho','coxinhas',1,q=>q.coxinhas+' coxinha(s), sem guardanapo'],['Mais tinta que juízo','tinta',12,q=>q.tinta+' casas lambuzadas'],
  ['Crítico implacável','abates',1,q=>'tirou '+q.abates+' rival(is) de cartaz'],['Pé de valsa','andou',12,q=>Math.round(q.andou)+' passos pela sala'],
  ['Colecionador de tranqueira','itens',2,q=>q.itens+' itens nos bolsos'],['Assombração dedicada','fantasma',1,q=>q.fantasma+' arremesso(s) do além'],
  ['Canela de ouro','chutes',1,q=>q.chutes+' chute(s) em bomba'],['Animador de festa infantil','baloes',1,q=>q.baloes+' balão(ões) soltos'],
  ['Inspiração à flor da pele','poderes',1,q=>q.poderes+' poder(es) usado(s)'],['Fogueteiro','bombas',5,q=>q.bombas+' bombas de tinta']];
 for(const[nome,k,min,txt]of L){let best=-1;V.forEach((q,i)=>{if(!dado.has(i)&&q[k]>=min&&(best<0||q[k]>V[best][k]))best=i;});
  if(best>=0){dado.add(best);usados.add(nome);out.push([best,nome,txt(V[best])]);}}
 G.players.forEach(p=>{if(!dado.has(p.i))out.push([p.i,pick(['Presença confirmada','Artista conceitual','Veio pelo lanche']),'a obra estava "dentro de si"']);});
 /* eu primeiro; no máximo quatro */
 return out.sort((a,b)=>(b[0]===APP.me)-(a[0]===APP.me)).slice(0,4);}
function resultado(G,e){limpaResultado();const tela=$('result');if(!tela)return;
 const critico=el('section','show-box');critico.id='show-critico';
 const quem=el('div','show-quem'),dados=el('div');dados.append(el('h3',null,CRITICO),el('small',null,'crítico (autoproclamado)'));quem.append(retrato(),dados);
 const lance=el('div','show-leilao'),valor=el('b'),rodape=el('p');
 lance.append(el('p',null,'Leilão relâmpago (dinheiro de mentirinha)'),valor,rodape);
 critico.append(quem,el('p','show-fala','“'+fala(G,e)+'”'),lance);
 const final=Math.round((conta.tinta*37+conta.mortes*410+conta.surpresas.length*650+rand(80,2400))*100)/100;
 const comprador=pick(['o gato do museu','uma senhora de chapéu enorme','um colecionador de guarda-chuvas','a tia do cafezinho','um barão sem baronato','o porteiro, parcelado em 12x','um sujeito que entrou para ir ao banheiro']);
 const reais=v=>'R$ '+v.toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2});
 let passo=0;const bate=()=>{passo++;const k=Math.min(1,passo/14);valor.textContent=reais(final*k*(2-k));
  rodape.textContent='';if(k<1)rodape.textContent='Quem dá mais?';else{clearInterval(relogio);rodape.append(el('em',null,'VENDIDO'),'para '+comprador);}};
 bate();relogio=setInterval(bate,110);
 const trofeus=el('section','show-box');trofeus.id='show-premios';const ul=el('ul');
 for(const[i,nome,txt]of premios(G)){const li=el('li');li.style.setProperty('--c',ARTISTS[G.players[i].a].cor);li.append(el('b',null,nome),el('span',null,nomeDe(G,i)+': '+txt));ul.append(li);}
 trofeus.append(el('h3',null,'Prêmios da noite'),ul);
 caixas=[critico,trofeus];$('res').after(...caixas);arruma();
 const img=$('obra');if(img)img.addEventListener('load',arruma,{once:true});setTimeout(arruma,400);}
/* Encaixa as caixas nas margens ao lado da obra, sempre acima dos botões. Só conta o que fica nessa faixa de altura.
 * Sem espaço (retrato), vão para o fim da tela. */
function arruma(){const tela=$('result'),row=$('resrow');if(!caixas.length||!row||tela.hidden)return;
 for(const c of caixas){c.classList.add('emfila');c.style.cssText='';}
 tela.classList.add('show-fila');
 const R0=tela.getBoundingClientRect(),rr0=row.getBoundingClientRect(),limite=rr0.top-R0.top+tela.scrollTop-6,meio=tela.clientWidth/2;
 let meia=0;const conta_=(l,r)=>{meia=Math.max(meia,meio-(l-R0.left),r-R0.left-meio);};
 for(const n of tela.children){if(n===row||caixas.includes(n)||n.hidden)continue;const r=n.getBoundingClientRect();if(!r.width||r.top>=rr0.top)continue;
  if(n.tagName==='H2'||n.tagName==='P'){const rg=document.createRange();rg.selectNodeContents(n);const t=rg.getBoundingClientRect();conta_(t.left,t.right);}else conta_(r.left,r.right);}
 const lado=Math.floor(meio-meia-16);if(lado<165||limite<200)return;
 const larg=Math.min(250,lado-8);tela.classList.remove('show-fila');
 for(const[i,c]of caixas.entries()){c.classList.remove('emfila');c.style.width=larg+'px';c.style.top='6px';c.style.maxHeight=(limite-12)+'px';c.style[i?'right':'left']=Math.max(8,meio-meia-larg-12)+'px';}}
addEventListener('resize',()=>setTimeout(arruma,120));
/* a tela de resultado sumiu: tira as caixas */
new MutationObserver(()=>{if($('result').hidden)clearInterval(relogio);else arruma();}).observe($('result'),{attributes:true,attributeFilter:['hidden']});

APP.showtime={estado:()=>({marcas:chao.length,soltos:soltos.length,conta,N}),resultado,arruma};
})();
