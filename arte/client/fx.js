/* Arte & Caos — EFEITOS: tinta, papel picado e confete no estilo colagem/serigrafia.
 * Carrega depois de art.js e render.js. Liga-se sozinho: APP.on (eventos) + envolve APP.draw, APP.resetFx
 * e, na primeira passagem, APP.paint.draw (camada do chão, sob blocos e artistas). Só lê APP.G: serve online.
 * Tudo é sprite pré-desenhado; sem filtro, blur ou gradiente por quadro; quantidade de partículas limitada. */
(()=>{
'use strict';
if(typeof APP==='undefined'||!APP.draw||APP.fx)return;
const TAU=Math.PI*2,cv=$('cv'),ctx=cv.getContext('2d');
const still=window.matchMedia?matchMedia('(prefers-reduced-motion: reduce)'):{matches:false};
const CORES=['#c8452f','#e0812b','#f4bc24','#6f9a3f','#1f8a7e','#2257a6','#7b3fb0','#d8628a','#f3ead0'];
const rand=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0];

/* ---------- sprites (desenhados uma vez) ---------- */
function tom(h,alvo,k){const a=parseInt(h.slice(1),16),b=parseInt(alvo.slice(1),16),m=s=>Math.round((a>>s&255)+((b>>s&255)-(a>>s&255))*k);return`rgb(${m(16)},${m(8)},${m(0)})`;}
function mancha(g,x,y,r,irr,n){const p=[];for(let i=0;i<n;i++){const a=i/n*TAU,k=r*(1+rand(-irr,irr));p.push([x+Math.cos(a)*k,y+Math.sin(a)*k]);}
 g.beginPath();g.moveTo((p[n-1][0]+p[0][0])/2,(p[n-1][1]+p[0][1])/2);for(let i=0;i<n;i++){const q=p[i],w=p[(i+1)%n];g.quadraticCurveTo(q[0],q[1],(q[0]+w[0])/2,(q[1]+w[1])/2);}g.fill();}
const disco=(g,x,y,r)=>{g.beginPath();g.arc(x,y,r,0,TAU);g.fill();};
/* estouro de tinta 160×160: sombra fora de registro, cor, miolo claro e brilho molhado */
function estouro(cor){const[c,g]=mk(160,160),bracos=[];for(let i=0;i<13;i++)bracos.push([i/13*TAU+rand(-.2,.2),rand(44,70),rand(3.5,8)]);
 const forma=(dx,dy,f)=>{g.fillStyle=f;mancha(g,80+dx,80+dy,34,.22,18);for(const[a,d,w]of bracos){const ux=Math.cos(a),uy=Math.sin(a);
   g.beginPath();g.moveTo(80+dx-uy*w*1.6+ux*20,80+dy+ux*w*1.6+uy*20);g.quadraticCurveTo(80+dx+ux*d*.6,80+dy+uy*d*.6,80+dx+ux*d-uy*w*.4,80+dy+uy*d+ux*w*.4);
   g.lineTo(80+dx+ux*d+uy*w*.4,80+dy+uy*d-ux*w*.4);g.quadraticCurveTo(80+dx+ux*d*.6,80+dy+uy*d*.6,80+dx+uy*w*1.6+ux*20,80+dy-ux*w*1.6+uy*20);g.fill();disco(g,80+dx+ux*d,80+dy+uy*d,w*.72);}};
 forma(3,4,tom(cor,'#1d1020',.55));forma(0,0,cor);
 g.fillStyle=tom(cor,'#fff4d8',.28);mancha(g,76,75,21,.3,13);g.fillStyle=tom(cor,'#fff4d8',.62);mancha(g,73,71,10,.35,10);
 g.fillStyle='rgba(255,255,255,.75)';g.beginPath();g.ellipse(66,62,8,3.6,-.7,0,TAU);g.fill();disco(g,77,56,2.4);
 g.fillStyle=cor;for(let i=0;i<22;i++){const a=rand(0,TAU),d=rand(56,76);disco(g,80+Math.cos(a)*d,80+Math.sin(a)*d,rand(1,3));}
 return c;}
/* gota 32×24, cabeça à direita */
function gota(cor){const[c,g]=mk(32,24),f=(x,y,cl)=>{g.fillStyle=cl;g.beginPath();g.moveTo(2+x,12+y);g.quadraticCurveTo(14+x,8+y,21+x,4+y);g.arc(21+x,12+y,8,-Math.PI/2,Math.PI/2);g.quadraticCurveTo(14+x,16+y,2+x,12+y);g.fill();};
 f(1.2,1.6,tom(cor,'#1d1020',.55));f(0,0,cor);g.fillStyle='rgba(255,255,255,.7)';disco(g,23,9,2.4);return c;}
/* borrão da morte 192×192, com escorridos */
function borrao(cor){const[c,g]=mk(192,192),esc=tom(cor,'#160d1c',.5);
 g.fillStyle=esc;mancha(g,96,94,54,.34,22);g.fillStyle=cor;mancha(g,93,90,46,.36,22);
 for(let i=0;i<6;i++){const x=58+i*15+rand(-4,4),len=rand(30,74),w=rand(3.5,6.5);g.fillStyle=cor;g.beginPath();g.moveTo(x-w*1.3,100);g.quadraticCurveTo(x-w*.4,116,x-w*.5,96+len);g.arc(x,96+len,w*.8,Math.PI,0,true);g.quadraticCurveTo(x+w*.4,116,x+w*1.3,100);g.fill();}
 for(let i=0;i<34;i++){const a=rand(0,TAU),d=rand(48,92);g.fillStyle=i%3?cor:esc;disco(g,96+Math.cos(a)*d,92+Math.sin(a)*d,rand(1.2,5));}
 g.fillStyle=tom(cor,'#fff4d8',.35);mancha(g,80,76,16,.4,11);g.fillStyle='rgba(255,255,255,.4)';g.beginPath();g.ellipse(72,66,11,4,-.6,0,TAU);g.fill();return c;}
/* papel rasgado 36×36 */
function papel(cor,linhas){const[c,g]=mk(36,36),p=[];const n=7;for(let i=0;i<n;i++){const a=i/n*TAU,k=rand(9,15);p.push([18+Math.cos(a)*k,18+Math.sin(a)*k*.75]);}
 const t=(dx,dy,f)=>{g.fillStyle=f;g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x+dx,y+dy):g.moveTo(x+dx,y+dy));g.closePath();g.fill();};
 t(2,2.5,'rgba(35,18,20,.35)');t(-.8,-1,'#fffaea');t(0,0,cor);
 if(linhas){g.strokeStyle='rgba(60,40,35,.45)';g.lineWidth=1;for(let y=14;y<25;y+=4){g.beginPath();g.moveTo(12,y);g.lineTo(rand(18,25),y+rand(-1,1));g.stroke();}}
 return c;}
const PAPEIS=[papel('#f1e7cc',true),papel('#e6dcc0',true),papel('#c9a574'),papel('#b9b2a6',true),papel('#8d8490'),papel('#f7f1de')];
const CONFETE=CORES.map((c,i)=>papel(c,i===8));
/* estrela de papel recortado (brilho dos itens) */
const ESTRELA=(()=>{const[c,g]=mk(32,32),s=(dx,dy,f,r)=>{g.fillStyle=f;g.beginPath();for(let i=0;i<8;i++){const a=i*TAU/8,k=i%2?r*.24:r;g.lineTo(16+dx+Math.cos(a)*k,16+dy+Math.sin(a)*k);}g.fill();};
 s(1.5,1.5,'rgba(60,30,20,.5)',14);s(0,0,'#ffe9a8',14);s(-.5,-.5,'#fffdf2',8);return c;})();
/* halo serigrafado: meios-tons em vez de brilho neon */
function halo(cor){const[c,g]=mk(96,96);const gr=g.createRadialGradient(48,48,6,48,48,44);gr.addColorStop(0,cor+'cc');gr.addColorStop(.55,cor+'55');gr.addColorStop(1,cor+'00');g.fillStyle=gr;g.fillRect(0,0,96,96);
 g.fillStyle=cor+'b0';for(let y=4;y<96;y+=7)for(let x=4+(y%14?3.5:0);x<96;x+=7){const d=Math.hypot(x-48,y-48);if(d>22&&d<46)disco(g,x,y,(46-d)/13);}return c;}
const HALO=halo('#ffe39a'),HALO_RUIM=halo('#6d3a78');
/* anel de pincel seco */
function anel(cor){const[c,g]=mk(128,128);g.lineCap='round';
 const volta=(dx,f,w)=>{g.strokeStyle=f;for(let i=0;i<9;i++){const a=i*TAU/9+rand(-.08,.08),r=52+rand(-3,3);g.lineWidth=w*rand(.6,1.25);g.beginPath();g.arc(64+dx,64+dx,r,a,a+rand(.45,.66));g.stroke();}};
 volta(2,tom(cor,'#1d1020',.6),8);volta(0,cor,7);volta(-1.5,'rgba(255,248,225,.55)',1.6);return c;}
const cache=new Map();
function S(cor){let s=cache.get(cor);if(!s){s={estouro:[estouro(cor),estouro(cor)],gota:gota(cor),borrao:borrao(cor),anel:anel(cor)};cache.set(cor,s);}return s;}

/* ---------- partículas ---------- */
const MAX=220,MAXCHAO=36,MAXRASTRO=60;
let P=[],manchas=[],chao=[],rastro=[],q=1,abalo=0,fase=0,ema=1/60,antes=0,passo=0,introG=null,introT=0,mat=null,ult=[],armado=false;
function poe(lista,max,o){if(q<1&&lista===P)max=130;while(lista.length>=max)lista.shift();lista.push(o);return o;}
const qtd=n=>Math.max(1,Math.round(n*q));
function gotas(x,y,cor,n,forca,alt=1){const img=S(cor).gota;for(let i=qtd(n);i>0;i--){const a=rand(0,TAU),v=rand(.25,1)*forca;
  poe(P,MAX,{k:1,img,x,y,z:rand(4,16),vx:Math.cos(a)*v,vy:Math.sin(a)*v*.7,vz:rand(90,300)*alt,t:0,life:1.4,s:rand(.3,.85),r:0,vr:0});}}
/* fumaça de papel picado: sobe, freia e desce rodopiando */
function fumaca(x,y,n,forca,imgs=PAPEIS,dur=1){for(let i=qtd(n);i>0;i--){const a=rand(0,TAU),v=rand(.1,1)*forca;
  poe(P,MAX,{k:2,img:pick(imgs),x:x+rand(-10,10),y:y+rand(-8,8),z:rand(6,22),vx:Math.cos(a)*v,vy:Math.sin(a)*v*.6,vz:rand(60,190),t:0,life:rand(.7,1.3)*dur,s:rand(.45,1),r:rand(0,TAU),vr:rand(-7,7)});}}
/* confete: coordenadas de tela do mundo, cai balançando */
function confete(x,y,vx,vy,img,dur){poe(P,MAX,{k:3,img:img||pick(CONFETE),x,y,z:0,vx,vy,vz:0,t:0,life:dur||rand(1.8,3),s:rand(.5,.9),r:rand(0,TAU),vr:rand(-6,6)});}
function carimbo(img,x,y,tam,life,a){poe(P,MAX,{k:4,img,x,y,z:0,vx:0,vy:0,vz:0,t:0,life,s:tam/img.width,r:0,vr:0,a:a||1});}
function onda(cor,x,y,de,ate,life){poe(P,MAX,{k:5,img:S(cor).anel,x,y,z:0,vx:0,vy:0,vz:0,t:0,life,s:de/128,s1:ate/128,r:rand(0,TAU),vr:rand(-1,1)});}
function estrelas(x,y,n){for(let i=qtd(n);i>0;i--){const a=rand(0,TAU),v=rand(40,130);poe(P,MAX,{k:6,img:ESTRELA,x,y,z:14,vx:Math.cos(a)*v,vy:Math.sin(a)*v,vz:0,t:0,life:rand(.35,.6),s:rand(.4,.8),r:0,vr:rand(-4,4)});}}
const tremer=a=>{if(!still.matches&&!APP.calmo)abalo=Math.min(6,Math.max(abalo,a)+a*.25);};

/* ---------- eventos ---------- */
const centro=v=>(v+.5)*T;
APP.on((e,G)=>{if(!G||e.replay)return;
 if(e.t==='result'){festa(G,e);return;}
 const p=e.p!==undefined?G.players[e.p]:null,cor=e.a!==undefined&&ARTISTS[e.a]?ARTISTS[e.a].cor:p?ARTISTS[p.a].cor:'#f3ead0';
 const x=e.x!==undefined?centro(e.x):p?centro(p.x):0,y=e.y!==undefined?centro(e.y):p?centro(p.y):0;
 switch(e.t){
  case'boom':carimbo(pick(S(cor).estouro),x,y,150,.36);if(q===1)onda(cor,x,y,40,170,.3);
   gotas(x,y,cor,16,250,1.15);fumaca(x,y,9,150);tremer(3);break;
  case'splat':gotas(x,y,cor,2,110,.7);if(e.end){if(q===1)carimbo(pick(S(cor).estouro),x+rand(-8,8),y+rand(-8,8),72,.24,.85);fumaca(x,y,1,60);}break;
  case'wall':gotas(x,y,cor,4,100,.6);break;
  case'break':fumaca(x,y,9,130);break;
  case'bomb':gotas(x,y+14,cor,4,70,.4);break;
  case'kick':fumaca(x,y+16,4,60,PAPEIS,.6);break;
  case'throw':gotas(x,y,cor,5,80);break;
  case'death':poe(manchas,8,{img:S(cor).borrao,x,y,t:0,life:5,s:.92,r:rand(-.25,.25),a:.92,pop:true});
   carimbo(pick(S(cor).estouro),x,y-18,190,.5);gotas(x,y,cor,34,280,1.4);fumaca(x,y,14,170,PAPEIS,1.4);tremer(5);break;
  case'revive':onda(cor,x,y,20,130,.5);for(let i=qtd(22);i>0;i--)confete(x,y-20,rand(-150,150),rand(-260,-60));break;
  case'shield':onda('#5f9fc4',x,y-10,50,150,.4);fumaca(x,y,10,130,[PAPEIS[5],PAPEIS[0]]);break;
  case'power':onda(cor,x,y,30,250,.55);onda('#f3ead0',x,y,20,170,.45);gotas(x,y,cor,16,200);estrelas(x,y,8);tremer(2);break;
  case'item':{const ruim=(AC.ITEMS[e.k]||{}).bad;onda(ruim?'#6d3a78':'#f4bc24',x,y,20,96,.35);if(ruim)fumaca(x,y,6,70,[PAPEIS[4],PAPEIS[3]]);else estrelas(x,y,9);break;}
  case'frame':fumaca(x,y,3,80,[PAPEIS[2],PAPEIS[3]],.7);tremer(1.4);break;
  case'portal':onda('#7b3fb0',x,y,110,20,.4);gotas(x,y,'#7b3fb0',6,90);break;
  case'collage':fumaca(x,y,10,120,CONFETE);break;
  case'erase':fumaca(x,y,12,100,[PAPEIS[5],PAPEIS[0]]);break;
  case'over':{const w=e.winner>=0?G.players[e.winner]:null;
   for(let i=qtd(70);i>0;i--)confete(APP.cam.x+rand(30,VIEWW-30),APP.cam.y+rand(-160,40),rand(-40,40),rand(40,200),null,rand(2,3.4));
   if(w){const c=ARTISTS[w.a].cor,wx=centro(w.x),wy=centro(w.y);onda(c,wx,wy,30,210,.6);estrelas(wx,wy-30,12);
    for(let i=qtd(44);i>0;i--)confete(wx,wy-30,rand(-220,220),rand(-420,-90));}break;}
 }});

/* ---------- simulação ---------- */
function anda(dt){
 let n=0;for(let i=0;i<P.length;i++){const o=P[i];o.t+=dt;if(o.t>=o.life)continue;o.r+=o.vr*dt;
  if(o.k===1){o.x+=o.vx*dt;o.y+=o.vy*dt;o.z+=o.vz*dt;o.vz-=900*dt;
   if(o.z<=0&&o.vz<0){poe(chao,MAXCHAO,{img:o.img,x:o.x,y:o.y,t:0,life:1.6,s:o.s*.75,r:rand(0,TAU),a:.85,flat:true});continue;}}
  else if(o.k===2){const f=Math.max(0,1-3.2*dt);o.vx*=f;o.vy*=f;o.x+=o.vx*dt+Math.sin(o.r)*14*dt;o.y+=o.vy*dt;o.vz=Math.max(-55,o.vz-330*dt);o.z=Math.max(0,o.z+o.vz*dt);if(!o.z){o.vx=o.vy=o.vr=0;}}
  else if(o.k===3){const f=Math.max(0,1-1.8*dt);o.vx*=f;o.vy=Math.min(120,o.vy*(o.vy<0?f:1)+320*dt);o.x+=(o.vx+Math.sin(o.r*1.3)*36)*dt;o.y+=o.vy*dt;}
  else if(o.k===6){const f=Math.max(0,1-5*dt);o.vx*=f;o.vy*=f;o.x+=o.vx*dt;o.y+=o.vy*dt;}
  P[n++]=o;}
 P.length=n;
 for(const l of[manchas,chao,rastro]){let m=0;for(const o of l){o.t+=dt;if(o.t<o.life)l[m++]=o;}l.length=m;}
}
/* rastro: pingos de tinta atrás de quem anda (lê só posições) */
function rastros(G,dt){passo-=dt;if(passo>0)return;passo=q<1?.12:.075;
 for(const p of G.players){const a=ult[p.i];ult[p.i]={x:p.x,y:p.y};if(!a||!p.alive)continue;const dx=p.x-a.x,dy=p.y-a.y,d=Math.hypot(dx,dy);if(d<.04||d>1)continue;
  const ang=Math.atan2(dy,dx),lado=rand(-9,9);
  poe(rastro,MAXRASTRO,{img:S(ARTISTS[p.a].cor).gota,x:centro(p.x)-Math.sin(ang)*lado-dx*20,y:centro(p.y)+22+Math.cos(ang)*lado-dy*20,t:0,life:rand(.55,.9),s:rand(.35,.75),r:ang,a:.8});}}

/* ---------- desenho ---------- */
let m0=1,m3=1,m4=0,m5=0;
function base(g){mat=g.getTransform();m0=mat.a;m3=mat.d;m4=mat.e;m5=mat.f;}
function sprite(g,img,x,y,sx,sy,r){const c=r?Math.cos(r):1,s=r?Math.sin(r):0;g.setTransform(m0*c*sx,m3*s*sx,-m0*s*sy,m3*c*sy,m4+m0*x,m5+m3*y);g.drawImage(img,-img.width/2,-img.height/2);}
/* sob blocos, bombas e artistas */
function camadaChao(g,G,now){g.save();
 for(const l of[manchas,chao])for(const o of l){const k=o.t/o.life,pop=o.pop?Math.min(1,.4+o.t*5):1;g.globalAlpha=o.a*(k<.65?1:(1-k)/.35);const s=o.s*pop;sprite(g,o.img,o.x,o.y,s,o.flat?s*.55:s,o.r);}
 for(const o of rastro){const k=1-o.t/o.life;g.globalAlpha=o.a*k;const s=o.s*(.5+.5*k);sprite(g,o.img,o.x,o.y,s,s*.6,o.r);}
 /* halo dos itens */
 for(const i of G.items){const ruim=(AC.ITEMS[i.k]||{}).bad,w=Math.sin(now*4+i.x*1.7+i.y),s=.98+w*.1;g.globalAlpha=.88+w*.12;sprite(g,ruim?HALO_RUIM:HALO,centro(i.x),centro(i.y),s,s,now*(ruim?-.5:.5));}
 /* pulso da bomba: anel que fecha sobre ela, cada vez mais depressa */
 for(const b of G.bombs){if(b.fly||!G.players[b.o])continue;const t=b.remote?2.5:Math.max(0,b.t),urg=Math.max(0,Math.min(1,1-t/2.5));
  const f=(now*(1.3+urg*urg*3.6)+b.id*.37)%1,x=centro(b.x),y=centro(b.y)+8,an=S(ARTISTS[G.players[b.o].a].cor).anel;
  const s=(124-66*f)/128;g.globalAlpha=Math.min(1,(.6+.4*urg)*Math.sin(f*Math.PI)*1.5);sprite(g,an,x,y,s,s*.8,b.id);
  if(t<.8&&!b.remote){g.globalAlpha=.35+.35*Math.sin(now*28);sprite(g,HALO,x,y,.98,.86,0);}}
 g.restore();}
/* sobre a arena */
function camadaAlta(g,G,now){g.save();
 for(const o of P){const k=o.t/o.life;
  switch(o.k){
   case 1:{const vy=o.vy-o.vz,v=Math.hypot(o.vx,vy),s=o.s;g.globalAlpha=1;sprite(g,o.img,o.x,o.y-o.z,s*(1+Math.min(1,v/420)),s,Math.atan2(vy,o.vx));break;}
   case 2:{g.globalAlpha=k<.6?1:(1-k)/.4;const s=o.s*Math.min(1,.5+o.t*5);sprite(g,o.img,o.x,o.y-o.z,s*(.25+.75*Math.abs(Math.cos(o.r*1.4))),s,o.r);break;}
   case 3:{g.globalAlpha=k<.75?1:(1-k)/.25;sprite(g,o.img,o.x,o.y,o.s*Math.cos(o.r*1.7),o.s,o.r*.6);break;}
   case 4:{const pop=Math.min(1,o.t/.11),e=1-(1-pop)*(1-pop),s=o.s*(.3+.7*e+k*.14);g.globalAlpha=o.a*(k<.35?.95:.95*(1-k)/.65);sprite(g,o.img,o.x,o.y,s,s,o.r);break;}
   case 5:{const e=1-(1-k)*(1-k),s=o.s+(o.s1-o.s)*e;g.globalAlpha=1-k;sprite(g,o.img,o.x,o.y,s,s,o.r);break;}
   case 6:{g.globalAlpha=1;const s=o.s*(1-k*k);sprite(g,o.img,o.x,o.y-o.z,s,s,o.r);break;}
  }}
 /* cintilar dos itens e faíscas de tinta da bomba prestes a estourar */
 for(const i of G.items){if((AC.ITEMS[i.k]||{}).bad)continue;for(let n=0;n<2;n++){const f=(now*.85+i.x*.31+i.y*.17+n*.5)%1,c=Math.floor(now*.85+i.x*.31+i.y*.17+n*.5),a=c*2.4+n*3+i.x;
   const s=Math.sin(f*Math.PI)*.62;g.globalAlpha=1;sprite(g,ESTRELA,centro(i.x)+Math.cos(a)*24,centro(i.y)+Math.sin(a)*20-4,s,s,f*1.5);}}
 g.restore();
 for(const b of G.bombs)if(!b.fly&&!b.remote&&b.t<.6&&b.t>0&&G.players[b.o]&&!APP.paused&&Math.random()<.2*q)gotas(centro(b.x),centro(b.y),ARTISTS[G.players[b.o].a].cor,1,90,.6);
}

/* entrada de rodada: canhões de confete dos dois lados */
function entrada(G,dt){if(G.intro>0){if(introG!==G){introG=G;introT=0;}
   const antesT=introT;introT+=dt;
   for(const marco of[.05,.45])if(antesT<marco&&introT>=marco){for(const lado of[0,1]){const x=APP.cam.x+(lado?VIEWW-40:40),dir=lado?-1:1;
       for(let i=qtd(28);i>0;i--)confete(x,APP.cam.y+VIEWH*.82,dir*rand(120,640),rand(-620,-180));}
     if(marco<.1)for(const p of G.players){const c=ARTISTS[p.a].cor,x=centro(p.x),y=centro(p.y);carimbo(pick(S(c).estouro),x,y+18,110,.6,.9);gotas(x,y+12,c,6,110);}}}}

/* ---------- vitória na tela de resultado (o #cv fica escondido: canvas próprio) ---------- */
let fc=null,fg=null,fl=[],ft=0;
function festa(G,e){if(!fc){fc=document.createElement('canvas');fc.id='fx-festa';fc.setAttribute('aria-hidden','true');fc.style.cssText='position:fixed;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:40';document.body.append(fc);fg=fc.getContext('2d');}
 fc.width=innerWidth;fc.height=innerHeight;fc.hidden=false;fl=[];ft=0;
 const w=fc.width,h=fc.height,champ=e.champ>=0,vence=e.winner>=0||champ,k=Math.max(.6,Math.min(1.2,w/900))*q;
 const um=(x,y,vx,vy,esp)=>fl.push({img:vence?pick(CONFETE):pick([PAPEIS[3],PAPEIS[4],PAPEIS[1]]),x,y,vx,vy,esp,s:rand(.5,1),r:rand(0,TAU),vr:rand(-6,6)});
 for(let i=Math.round((champ?140:vence?95:30)*k);i>0;i--)um(rand(0,w),rand(-h*.9,-10),rand(-30,30),rand(60,150),0);
 if(vence)for(let i=Math.round((champ?45:28)*k);i>0;i--)for(const d of[1,-1])um(d>0?-10:w+10,h*.9,d*rand(80,w*.7),rand(-h*1.5,-h*.5),champ&&i%2?1.1:0);}
function festaQuadro(dt){if(!fc||fc.hidden)return;if(APP.screen!=='result'){fc.hidden=true;fl=[];return;}
 ft+=dt;const h=fc.height;fg.setTransform(1,0,0,1,0,0);fg.clearRect(0,0,fc.width,h);let n=0;
 for(const o of fl){if(o.esp>0){o.esp-=dt;fl[n++]=o;continue;}const f=Math.max(0,1-1.6*dt);o.vx*=f;o.vy=Math.min(150,(o.vy<0?o.vy*f:o.vy)+h*1.1*dt);o.x+=(o.vx+Math.sin(o.r*1.3)*30)*dt;o.y+=o.vy*dt;o.r+=o.vr*dt;
  if(o.y>h+30)continue;const c=Math.cos(o.r*.6),s=Math.sin(o.r*.6),sx=o.s*Math.cos(o.r*1.7);fg.setTransform(c*sx,s*sx,-s*o.s,c*o.s,o.x,o.y);fg.drawImage(o.img,-18,-18);fl[n++]=o;}
 fl.length=n;if(!n||ft>9){fl=[];fc.hidden=true;}}

/* ---------- ligação ---------- */
const drawBase=APP.draw,resetBase=APP.resetFx;
let agora=0;
function armar(){const PT=APP.paint;if(armado||!PT||!PT.draw)return;armado=true;const orig=PT.draw;
 PT.draw=function(g,G){const r=orig.apply(this,arguments);if(g.canvas===cv&&G){base(g);camadaChao(g,G,agora);}return r;};}
APP.draw=function(G,now,dt){
 armar();agora=now;
 const real=now-antes;antes=now;if(real>0&&real<.5){ema+=(real-ema)*.04;if(ema>.027)q=.5;else if(ema<.021)q=1;}
 const passoT=APP.paused?0:dt;
 if(G){entrada(G,passoT);anda(passoT);if(!APP.paused&&!G.over&&!(G.intro>0))rastros(G,passoT);}
 mat=null;
 const r=drawBase.apply(this,arguments);
 if(G){ctx.save();
  if(!mat){const cx=(VIEWW-cv.width)/2;ctx.setTransform(1,0,0,1,-cx-Math.round(APP.cam.x),-(cx-4)-Math.round(APP.cam.y));base(ctx);camadaChao(ctx,G,now);}
  camadaAlta(ctx,G,now);ctx.restore();}
 /* coice curto no canvas (além do tremor do desenho); nada com "reduzir movimento" */
 if(abalo>0){abalo=Math.max(0,abalo-dt*22);fase+=dt*70;cv.style.translate=abalo&&!still.matches&&!APP.paused?`${(Math.sin(fase)*abalo*.6).toFixed(1)}px ${(Math.cos(fase*1.3)*abalo).toFixed(1)}px`:'';}
 festaQuadro(dt);
 return r;};
APP.resetFx=function(){P=[];manchas=[];chao=[];rastro=[];ult=[];abalo=0;introG=null;cv.style.translate='';if(fc){fc.hidden=true;fl=[];}return resetBase&&resetBase.apply(this,arguments);};
/* pré-desenha as cores dos artistas aos poucos, para a primeira explosão não engasgar */
let pre=0;const aquece=()=>{if(pre<ARTISTS.length){S(ARTISTS[pre++].cor);setTimeout(aquece,60);}};setTimeout(aquece,400);
APP.fx={stats:()=>({particulas:P.length,chao:chao.length,rastro:rastro.length,qualidade:q,festa:fl.length}),
 /* custo só dos efeitos pode ser medido trocando por drawBase */
 drawBase};
})();
