/* Chumbo Grosso: visuais alternativos (núcleo). Só desenho: nenhuma regra, velocidade ou área de acerto muda.
   Cada estilo fica em chumbo-vis-*.js e se registra com VIS.add(). Sem estilo escolhido, vale o "Clássico" do chumbo.html.
   Arte feita em código para este jogo. Fontes (SIL OFL, via Google Fonts): Anton, Bitter, DM Sans, Comic Relief. */
'use strict';
const VIS={list:{},add(s){this.list[s.id]=s}};
let V=null; /* estilo do quadro atual (null = clássico) */
function visEscolha(){const id=typeof visId==='function'?visId():ROSTER&&ROSTER.set&&ROSTER.set.vis;return VIS.list[id]||null}
const HITR=17; /* = PR+2 do chumbo.html: raio em que o chumbo acerta, desenhado sob cada boneco */
const TAU=Math.PI*2;
function mix(a,b,k){const p=h=>{const n=parseInt(h.slice(1),16);return[n>>16&255,n>>8&255,n&255]},x=p(a),y=p(b);return'#'+x.map((v,i)=>Math.round(v+(y[i]-v)*k).toString(16).padStart(2,'0')).join('')}
const clara=(c,k)=>mix(c,'#ffffff',k),escura=(c,k)=>mix(c,'#000000',k);
function hexA(h,a){const n=parseInt(h.slice(1),16);return'rgba('+(n>>16)+','+(n>>8&255)+','+(n&255)+','+a+')'}
/* ---------- cache de sprites (resolução da tela) ---------- */
const SPR=new Map();let sprPx=0;
const visPx=()=>Math.min(2.5,Math.max(.6,Math.round(SCALE*DPR*4)/4));
function sprite(key,w,h,ox,oy,draw){const px=visPx();if(px!==sprPx){SPR.clear();sprPx=px}
 let s=SPR.get(key);if(!s){const c=document.createElement('canvas');c.width=Math.max(1,Math.ceil(w*px));c.height=Math.max(1,Math.ceil(h*px));const g=c.getContext('2d');g.scale(px,px);g.translate(ox,oy);g.lineJoin='round';g.lineCap='round';draw(g);s={c,w:c.width/px,h:c.height/px,ox,oy};if(SPR.size>500)SPR.clear();SPR.set(key,s)}return s}
const put=(g,s,x,y)=>g.drawImage(s.c,x-s.ox,y-s.oy,s.w,s.h);
/* ---------- armas: uma geometria, três acabamentos ---------- */
const ARMA={
 e:[['b',4,-7,16,11,'wood'],['b',20,-6,28,5,'metal'],['b',20,-1,28,5,'metal'],['b',24,4,13,5,'wood']],
 m:[['b',4,-5,30,10,'dark'],['b',34,-2.5,12,5,'metal'],['d',24,8,8,'dark'],['d',24,8,3,'gold']],
 s:[['b',0,-5,17,11,'wood'],['b',17,-3,42,6,'metal'],['b',17,-10,19,6,'gold'],['d',39,-7,3,'lens']],
 f:[['d',-1,11,8,'red'],['b',4,-5,22,10,'metal'],['b',10,-5,5,10,'red'],['b',26,-7,7,14,'dark'],['d',36,0,3.5,'gold']],
 z:[['b',-12,-8,50,16,'green'],['b',38,-10,8,20,'dark'],['b',-18,-10,8,20,'dark'],['b',5,-8,5,16,'gold']],
 r:[['b',4,-5,26,10,'purple'],['b',30,-3,8,6,'metal'],['b',11,-9,4,18,'pink'],['d',39,0,5,'pink']],
 t:[['b',-4,-8,34,16,'dark'],['b',2,-8,6,16,'red'],['p',[[30,-6],[43,0],[30,6]],'white'],['b',10,-12,3,5,'gold']],
 n:[['d',22,0,10,'dark'],['p',[[22,-14],[25,-9],[19,-9]],'metal'],['p',[[22,14],[25,9],[19,9]],'metal'],['p',[[36,0],[31,-3],[31,3]],'metal'],['d',22,0,4,'red']],
 l:[['b',2,-6,20,12,'purple'],['b',8,-8,3,16,'violet'],['b',14,-8,3,16,'violet'],['b',22,-8,13,3.5,'metal'],['b',22,4.5,13,3.5,'metal'],['d',35,0,3,'white']],
 j:[['b',2,-5,16,10,'wood'],['b',16,-3,9,6,'dark'],['serra',31,0,11]],
 c:[['b',2,-7,22,14,'white'],['b',8,-7,6,14,'cyan'],['p',[[24,-5],[35,-9],[35,9],[24,5]],'cyan']]};
const MAT={wood:'#9a5a30',metal:'#9aa6b2',dark:'#3d4149',gold:'#f2c14e',lens:'#7ff6ff',red:'#d9432f',green:'#5f8a3c',purple:'#5a2a66',pink:'#ff6ad5',violet:'#9a86ff',white:'#eef6fb',cyan:'#4fc3e8'};
function arma(g,S,w){for(const p of ARMA[w]||ARMA.e){
 if(p[0]==='b')S.box(g,p[1],p[2],p[3],p[4],MAT[p[5]],Math.min(2.5,p[4]/2));
 else if(p[0]==='d')S.ball(g,p[1],p[2],p[3],p[3],MAT[p[4]]);
 else if(p[0]==='p')S.poly(g,p[1],MAT[p[2]]);
 else serra(g,S,p[1],p[2],p[3],0)}}
function serra(g,S,x,y,r,rot){const pts=[];for(let i=0;i<20;i++){const a=rot+i*Math.PI/10,q=i%2?r:r*.72;pts.push([x+Math.cos(a)*q,y+Math.sin(a)*q])}S.poly(g,pts,'#e3e9f0');S.ball(g,x,y,r*.32,r*.32,'#e0552f')}
function raioPath(g,pts){g.beginPath();pts.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath()}
function elipse(g,x,y,rx,ry){g.beginPath();g.ellipse(x,y,Math.max(.1,rx),Math.max(.1,ry),0,0,TAU)}
function traco(g,x0,y0,x1,y1,c,w){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(x0,y0);g.lineTo(x1,y1);g.stroke()}
function estrela(g,S,x,y,R,r,cor,n=7){const pts=[];for(let i=0;i<n*2;i++){const a=i*Math.PI/n,q=i%2?r:R;pts.push([x+Math.cos(a)*q,y+Math.sin(a)*q])}S.poly(g,pts,cor)}
/* ---------- itens: mesmos símbolos, moldura de cada estilo ---------- */
function simbolo(g,S,k,cor,liso){
 if(k==='h'){S.poly(g,[[-3.5,-11],[3.5,-11],[3.5,-3.5],[11,-3.5],[11,3.5],[3.5,3.5],[3.5,11],[-3.5,11],[-3.5,3.5],[-11,3.5],[-11,-3.5],[-3.5,-3.5]],cor)}
 else if(k==='f'){S.poly(g,[[0,-13],[5,-5],[9,-9],[11,3],[6,11],[-6,11],[-11,3],[-7,-6],[-4,-1]],cor);g.fillStyle='#2a1200';g.font='900 10px "DM Sans",system-ui,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('2x',0,4)}
 else if(k==='s'){S.poly(g,[[0,-12],[11,-8],[9,4],[0,12],[-9,4],[-11,-8]],cor);traco(g,0,-6,0,5,'#fff',3);traco(g,-5,-2,5,-2,'#fff',3)}
 else if(k==='v'){S.poly(g,[[3,-13],[-8,2],[-1,2],[-4,13],[9,-3],[2,-3],[6,-13]],cor)}
 else if(k==='b'){S.ball(g,-1,2,9,9,'#4a5540');S.box(g,-4,-11,6,6,'#9aa6b2',1.5);traco(g,2,-9,8,-13,cor,2.5);if(!liso){g.fillStyle='#fff';g.font='900 9px "DM Sans",system-ui,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('+2',-1,3)}}
 else if(k==='g'){S.poly(g,[[-10,11],[-10,-4],[-7,-10],[0,-12],[7,-10],[10,-4],[10,11],[5,7],[0,11],[-5,7]],cor);g.fillStyle='#2c1c4a';elipse(g,-4,-3,2.2,2.8);g.fill();elipse(g,4,-3,2.2,2.8);g.fill()}
 else if(k==='d'){S.poly(g,[[0,-13],[7,-3],[10,4],[7,10],[0,13],[-7,10],[-10,4],[-7,-3]],cor);S.poly(g,[[-6,1],[-1,1],[-3.5,8]],'#ffffff');S.poly(g,[[1,1],[6,1],[3.5,8]],'#ffffff')}}
function visPick(g,kind,x,y,now){const S=V,arm=kind>='A'&&kind<='Z',info=KINFO[kind]||KINFO.h;
 const s=sprite(S.id+'|pk|'+kind,80,64,40,30,q=>{S.pickBase(q,arm,info[1]);
  if(arm){q.save();q.translate(-13,0);q.rotate(-.1);q.scale(.62,.62);arma(q,S,kind.toLowerCase());q.restore()}else simbolo(q,S,kind,kind==='h'?'#2fb866':info[1])});
 g.fillStyle='rgba(0,0,0,.25)';elipse(g,x+3,y+16,arm?24:15,6);g.fill();
 if(S.glow&&!CALM)S.glow(g,x,y,30,info[1],.35+.15*Math.sin(now/200));
 put(g,s,x,y);if(arm)S.label(g,info[0],x,y+27,11,info[1])}
/* ---------- barris, caixotes, postes, enfeites ---------- */
function visBarrel(g,b){const S=V,k=b.c?'cx':'br';const s=sprite(S.id+'|'+k,60,60,30,32,q=>{
  if(b.c){S.box(q,-17,-17,34,34,'#b5793f',3);S.box(q,-17,-19,34,29,'#c98f52',3);traco(q,-12,-15,12,6,'#5d3b1c',3);traco(q,12,-15,-12,6,'#5d3b1c',3)}
  else{S.ball(q,0,2,BR,BR-1,'#a82a20');S.ball(q,0,-3,BR-1,BR-3,'#dc4a36');S.box(q,-BR+2,-6,(BR-2)*2,5,'#f2c14e',2);S.poly(q,[[0,-12],[9,4],[-9,4]],'#ffd23f');q.fillStyle='#2a1200';q.font='900 11px "DM Sans",system-ui,sans-serif';q.textAlign='center';q.textBaseline='middle';q.fillText('!',0,-1)}});
 g.fillStyle='rgba(0,0,0,.28)';elipse(g,b.x+6,b.y+10,BR+2,BR-6);g.fill();put(g,s,b.x,b.y)}
function visPost(g,q,top){const S=V;
 if(q.k==='palm'){if(!top){g.fillStyle='rgba(0,0,0,.2)';elipse(g,q.x+14,q.y+16,q.r*1.8,q.r*1.2);g.fill();S.ball(g,q.x,q.y,q.r*.85,q.r*.85,'#8a5a2b')}
  else put(g,sprite(S.id+'|palm',130,120,65,70,c=>{c.globalAlpha=.9;for(let i=0;i<7;i++){const a=i*.9;c.save();c.translate(Math.cos(a)*22,-12+Math.sin(a)*22);c.rotate(a);S.ball(c,0,0,30,11,i%2?'#2f8f44':'#43b354');traco(c,-24,0,24,0,'rgba(0,0,0,.25)',1.5);c.restore()}S.ball(c,0,-12,8,8,'#7a4f24')}),q.x,q.y);return}
 if(top)return;
 const h=q.k==='bump'&&q.hit>0;g.fillStyle='rgba(0,0,0,.25)';elipse(g,q.x+6,q.y+9,q.r+2,q.r-5);g.fill();
 put(g,sprite(S.id+'|post|'+q.k+'|'+q.r+'|'+(h?1:0),90,90,45,50,c=>{
  if(q.k==='snow'){S.ball(c,0,0,q.r,q.r,'#f4f9ff');S.ball(c,0,-q.r*.9,q.r*.62,q.r*.62,'#ffffff');S.poly(c,[[3,-q.r*1.0],[16,-q.r*.85],[3,-q.r*.7]],'#ff8c1a');c.fillStyle='#222';c.fillRect(-4,-q.r-3,3,3);c.fillRect(2,-q.r-3,3,3)}
  else if(q.k==='rock'){const pts=[];for(let i=0;i<8;i++){const a=i/8*TAU,m=q.r*(.9+.14*Math.sin(i*2.7));pts.push([Math.cos(a)*m,Math.sin(a)*m])}S.poly(c,pts,'#6a5650');S.ball(c,-5,-6,q.r*.4,q.r*.35,'#8d766e')}
  else{S.ball(c,0,0,q.r+(h?3:0),q.r+(h?3:0),h?'#ffffff':'#ff3d7f');S.ball(c,0,-1,q.r*.55,q.r*.55,h?'#ff3d7f':'#ffd1e3');S.ball(c,0,-2,q.r*.25,q.r*.25,'#2a1748')}}),q.x,q.y)}
function visDecor(g,x0,x1,y0,y1){const S=V;for(const d of DECOR){if(d[0]<x0-60||d[0]>x1+60||d[1]<y0-60||d[1]>y1+60)continue;
  if(d[2]==='umb')put(g,sprite(S.id+'|umb|'+d[4],80,80,38,38,c=>{const r=d[3];for(let i=0;i<8;i++){const pts=[[0,0]];for(let j=0;j<=4;j++){const a=(i+j/4)*Math.PI/4;pts.push([Math.cos(a)*r,Math.sin(a)*r])}S.poly(c,pts,i%2?'#ffffff':d[4])}S.ball(c,0,0,3.5,3.5,'#333333')}),d[0],d[1]);
  else if(d[2]==='towel'){g.save();g.translate(d[0],d[1]);g.rotate(.3);for(let i=0;i<5;i++)S.box(g,-35+i*14,-20,14,40,i%2?'#ffffff':d[4],1);g.restore()}}}
function visLeaves(g,x0,x1,y0,y1,now){const S=V;for(const z of ZONES){if(z.k!=='bush'||z.x>x1||z.x+z.w<x0||z.y>y1||z.y+z.h<y0)continue;let i=0;
 for(let y=z.y+16;y<z.y+z.h;y+=30)for(let x=z.x+16+(i%2)*12;x<z.x+z.w;x+=32){i++;const s=CALM?0:Math.sin(now/600+i)*2,v=i%3;g.globalAlpha=.86;
  put(g,sprite(S.id+'|leaf|'+v,56,56,28,28,c=>{const col=['#3d7a2e','#55a03e','#35692a'][v];for(let k=0;k<3;k++){c.save();c.rotate(v*.8+k*2.1);S.ball(c,10,0,15,7.5,col);traco(c,2,0,20,0,'rgba(0,0,0,.28)',1.2);c.restore()}}),x+s,y)}g.globalAlpha=1}}
/* ---------- paredes (cada parede vira um sprite) ---------- */
function visWalls(g,x0,x1,y0,y1){const S=V;for(let i=0;i<WALLS.length;i++){const w=WALLS[i];if(w[0]>x1||w[0]+w[2]<x0||w[1]-14>y1||w[1]+w[3]<y0)continue;
  const outer=i<4,col=w[4]!==undefined&&MAPC.wc?MAPC.wc[w[4]]:MAPC.wall[1];
  if(outer){S.outer(g,w);continue}
  put(g,sprite(S.id+'|'+MAPI+'|w'+i,w[2]+40,w[3]+52,8,20,c=>S.wall(c,w[2],w[3],col,i)),w[0],w[1]);
  if(MAPC.neon&&w[4]!==undefined){g.strokeStyle=col;g.globalAlpha=CALM?.5:.4+.2*Math.sin(performance.now()/300+w[0]);g.lineWidth=4;g.strokeRect(w[0]-3,w[1]-13,w[2]+6,w[3]+6);g.globalAlpha=1}}}
/* ---------- bonecos ---------- */
const PELES=['#c98f68','#e0a97e','#8a5638','#b87a55'];
const tipo=c=>Math.max(0,COLORS.indexOf(c));
const ANIM={};let QUEDAS=[];
function animDe(o,now){let a=ANIM[o.id];if(!a)a=ANIM[o.id]={x:o.x,y:o.y,t:now,ph:0,mv:0,rec:0};
 const dt=Math.max(1,now-a.t);if(now!==a.t){const d=Math.hypot(o.x-a.x,o.y-a.y);if(d<80){a.ph+=d/13;a.mv+=(Math.min(1,d/dt*1000/110)-a.mv)*Math.min(1,dt/90)}else a.mv=0;a.x=o.x;a.y=o.y;a.t=now}return a}
function visShot(by){const a=ANIM[by];if(a)a.rec=performance.now()}
function visDeath(v,x,y){if(!V)return;const o=OBJ[v],c=colorOf(v),a=o?(v===myId?L.a:(RT.find(q=>q.id===v)||{}).a||0):0;QUEDAS.push({x,y,c,a,w:o&&o.w||'e',t:performance.now()});if(QUEDAS.length>12)QUEDAS.shift()}
function status(g,o,now){
 if(o.fury){g.strokeStyle='rgba(255,120,40,'+(.55+.3*Math.sin(now/90))+')';g.lineWidth=4;elipse(g,0,0,HITR+7,HITR+7);g.stroke()}
 if(o.sh>0){g.strokeStyle='rgba(90,184,255,'+(.4+.5*o.sh/SHIELD)+')';g.lineWidth=3+3*o.sh/SHIELD;elipse(g,0,0,HITR+4,HITR+4);g.stroke()}
 if(o.vamp){g.strokeStyle='rgba(255,40,80,'+(.65+.3*Math.sin(now/120))+')';g.lineWidth=3;g.setLineDash([3,5]);elipse(g,0,0,HITR+10,HITR+10);g.stroke();g.setLineDash([])}
 if(o.slow){g.strokeStyle='#8fe4ff';g.lineWidth=2.5;g.beginPath();for(let i=0;i<6;i++){const a=i*1.047+.3;g.moveTo(Math.cos(a)*(HITR+2),Math.sin(a)*(HITR+2));g.lineTo(Math.cos(a)*(HITR+11),Math.sin(a)*(HITR+11))}g.stroke()}}
function visPlayer(g,o,now,isMe){const S=V,a=animDe(o,now),rec=now-a.rec<130?1-(now-a.rec)/130:0;
 const blink=o.inv&&Math.floor(now/90)%2===0;const base=blink?.45:o.gh?(isMe?.45:.1):1;
 g.save();g.translate(o.x,o.y);g.globalAlpha=base;
 /* anel = área de acerto */
 g.fillStyle=hexA(o.c,.22);elipse(g,0,0,HITR,HITR);g.fill();g.strokeStyle=S.ringEdge;g.lineWidth=isMe?5:4;g.stroke();g.strokeStyle=o.c;g.lineWidth=isMe?3:2;g.stroke();
 status(g,o,now);
 S.body(g,o,a,rec,now);
 if(o.flash>0||isMe&&hurtFlash>.3){g.fillStyle='rgba(255,255,255,.5)';elipse(g,0,0,HITR,HITR);g.fill()}
 g.restore();g.globalAlpha=1}
/* boneco visto de cima, girando com a mira (Cordel e Sombra) */
function bodyTop(g,o,a,rec,now){const S=V,i=tipo(o.c),w=o.w||'e';
 g.rotate(o.a);g.translate(-rec*4,0);
 const passo=CALM?0:Math.sin(a.ph)*a.mv;
 const pe=sprite(S.id+'|pe',24,18,12,9,c=>S.ball(c,0,0,8.5,5.5,'#3b302a'));
 put(g,pe,-3+passo*11,-10);put(g,pe,-3-passo*11,10);
 if(!CALM)g.rotate(Math.cos(a.ph)*a.mv*.07);
 put(g,sprite(S.id+'|corpo|'+i+'|'+w,120,80,36,40,c=>{const cor=o.c,pele=PELES[i%4];c.scale(1.04,1.04);
  S.ball(c,-2,0,12,20,cor);
  if(i%3===1)S.box(c,-18,-9,10,18,'#5b4632',3);
  S.arm(c,[0,-17],[16,-17],[26,-4],cor);S.arm(c,[0,17],[13,16],[14,5],cor);
  arma(c,S,w);S.ball(c,27,-3,4.5,4.5,pele);S.ball(c,14,4,4.5,4.5,pele);
  cabeca(c,S,i,cor,pele)}),0,0)}
function cabeca(g,S,i,cor,pele){const k=i%6;
 if(k===0){S.poly(g,[[-9,-3],[-23,-9],[-18,1],[-24,9],[-9,4]],'#3a241a');S.ball(g,0,0,12,12,'#3a241a');S.box(g,1,-12,7,24,cor,3);for(const y of[-6,0,6])S.ball(g,4.5,y,1.4,1.4,'#f7ecd0')}
 else if(k===1){S.box(g,4,-8,13,16,escura(cor,.15),5);S.ball(g,-1,0,12,12,cor);S.ball(g,-2,0,3,3,clara(cor,.45))}
 else if(k===2){S.ball(g,-13,0,7,8,'#b9b2ac');S.ball(g,0,0,12,12,cor);for(const[x,y]of[[-4,-5],[3,2],[-2,6],[5,-5]])S.ball(g,x,y,1.8,1.8,'#f7ecd0');S.poly(g,[[-10,-3],[-20,-9],[-16,0],[-20,9],[-10,3]],cor)}
 else if(k===3){S.ball(g,0,0,18,18,'#dcb45c');for(let n=0;n<16;n++){const q=n*TAU/16;traco(g,Math.cos(q)*11,Math.sin(q)*11,Math.cos(q)*16,Math.sin(q)*16,'rgba(60,35,10,.55)',1.2)}S.ball(g,0,0,10,10,cor);S.ball(g,0,0,6.5,6.5,'#dcb45c')}
 else if(k===4){S.poly(g,[[-19,-12],[-6,-19],[8,-12],[15,0],[8,12],[-6,19],[-19,12],[-13,0]],'#8a5530');S.ball(g,-2,0,8,9,cor);estrela(g,S,8,0,5.5,2.4,'#f2c14e',5);for(const y of[-11,11])S.ball(g,-6,y,2.4,2.4,'#f2c14e')}
 else{S.ball(g,0,0,12.5,12.5,pele);S.box(g,-12,-4,23,8,cor,4);S.ball(g,7,-8,2,2,'#2a1c14');S.ball(g,7,8,2,2,'#2a1c14')}}
function visToast(g,c,ang,r){const S=V,i=tipo(c);g.save();g.rotate(ang);g.scale(r/PR,r/PR);
 put(g,sprite(S.id+'|queimado|'+i,70,70,35,35,q=>{S.ball(q,0,0,16,16,mix(c,'#1b1410',.5));for(const x of[-6,6]){traco(q,x-3,-8,x+3,-2,'#fff',2.5);traco(q,x+3,-8,x-3,-2,'#fff',2.5)}q.strokeStyle='#fff';q.lineWidth=2;elipse(q,0,6,3.5,4);q.stroke();for(let k=-2;k<=2;k++)traco(q,k*4,-15,k*6,-23,'#1b1410',3)}),0,0);g.restore()}
/* queda de quem levou chumbo */
function visFalls(g,now){QUEDAS=QUEDAS.filter(q=>now-q.t<900);for(const q of QUEDAS){const t=(now-q.t)/900,e=Math.min(1,t*2.2);
  g.save();g.translate(q.x,q.y);g.globalAlpha=1-Math.max(0,(t-.6)/.4);
  if(!CALM)g.rotate(e*1.9);g.scale(1+(CALM?0:Math.sin(e*Math.PI)*.25),1-e*.3);
  V.body(g,{id:'q'+q.t,x:q.x,y:q.y,a:q.a,c:q.c,w:q.w},{ph:0,mv:0},0,now);g.restore();
  if(t<.8&&!CALM)for(let i=0;i<3;i++){const an=t*9+i*2.1;estrela(g,V,q.x+Math.cos(an)*22,q.y-18+Math.sin(an)*7,6,2.6,'#ffd23f',5)}}}
/* ---------- tiros ---------- */
function visShots(g,now){const S=V;for(const p of pellets){const a=p.dead?.4:1;
  if(p.saw){if(!p.dead){g.fillStyle='rgba(0,0,0,.3)';elipse(g,p.x+3,p.y+9,11,5);g.fill();serra(g,S,p.x,p.y,13,p.age*22)}continue}
  g.globalAlpha=a;
  if(p.w==='l'){g.strokeStyle=S.tiro.lb;g.lineWidth=7;raio(g,p.px,p.py,p.x,p.y);g.strokeStyle=S.tiro.lc;g.lineWidth=2.4;raio(g,p.px,p.py,p.x,p.y)}
  else if(p.w==='c'){g.save();g.translate(p.x,p.y);g.rotate(p.d/30);S.poly(g,[[0,-7],[5,0],[0,7],[-5,0]],'#8fe4ff');S.poly(g,[[-7,0],[0,-3],[7,0],[0,3]],'#eefcff');g.restore()}
  else if(p.fl){const k=clamp(p.d/p.rng,0,1),r=5+k*16;g.globalAlpha=(1-k)*.8*a;const col=k<.35?'#fff2a8':k<.7?'#ff9a2e':'#e2401b';if(k<.7)S.ball(g,p.x,p.y,r,r*.85,col);else{g.fillStyle=col;elipse(g,p.x,p.y,r,r*.85);g.fill()}}
  else S.bala(g,p,p.w==='s'?.06:p.w==='m'?.018:.028,p.w==='s'?S.tiro.s:p.w==='r'?S.tiro.r:p.fury?S.tiro.fury:S.tiro.n,p.w==='s'?3.4:p.w==='m'?2.2:2.8);
  g.globalAlpha=1}}
function visFlash(g,p,a){g.save();g.translate(p.x,p.y);g.rotate(p.a);g.globalAlpha=a;if(V.glow&&!CALM)V.glow(g,10,0,90,'#ff9a3c',.5*a);estrela(g,V,11,0,19,7,'#ffa133',8);estrela(g,V,8,0,10,4.5,'#fff3c0',6);g.restore()}
function visMine(g,n,now){const own=n.by===myId,blink=n.on&&Math.floor(now/(own?250:420))%2===0,S=V;g.save();g.translate(n.x,n.y);
 g.fillStyle='rgba(0,0,0,.3)';elipse(g,2,5,15,10);g.fill();for(let i=0;i<8;i++){const a=i*TAU/8;S.poly(g,[[Math.cos(a-.25)*10,Math.sin(a-.25)*10],[Math.cos(a)*18,Math.sin(a)*18],[Math.cos(a+.25)*10,Math.sin(a+.25)*10]],'#8c93a3')}
 S.ball(g,0,0,12,12,'#3d4149');S.ball(g,0,0,5,5,blink?'#ff3b2b':n.on?'#7a241c':'#ffd23f');
 if(own){g.strokeStyle=colorOf(myId);g.lineWidth=2;g.setLineDash([5,5]);elipse(g,0,0,MN_TRIG-6,MN_TRIG-6);g.stroke();g.setLineDash([])}g.restore()}
/* míssil e foguete: já transladados e girados */
function visRocket(g,homing){const S=V,len=homing?22:16;S.poly(g,[[-len/2,-5],[-len/2-10-(CALM?4:Math.random()*9),0],[-len/2,5]],'#ffb43c');
 S.box(g,-len/2,-5,len,10,homing?'#eef2f8':'#5f8a3c',3);S.poly(g,[[len/2,-6],[len/2+9,0],[len/2,6]],'#e0452f');S.box(g,-len/2,-9,6,4,'#e0452f',1);S.box(g,-len/2,5,6,4,'#e0452f',1)}
function visGrenade(g,q,blink){const S=V;g.fillStyle='rgba(0,0,0,.3)';elipse(g,q.x+3,q.y+6,9,5);g.fill();S.ball(g,q.x,q.y,8.5,9,'#4a5540');S.box(g,q.x-3.5,q.y-13,7,6,'#9aa6b2',1.5);S.ball(g,q.x+2,q.y-1,3,3,blink?'#ff3b2b':'#5a1a14')}
/* ---------- trem ---------- */
function visTrain(g,t,x,ty,h,L2,head){const S=V;S.box(g,x,ty-12,L2,h+10,'#c9ced8',14);S.box(g,x+4,ty+h-26,L2-8,14,'#d9432f',4);for(let w=x+14;w<x+L2-30;w+=42)S.box(g,w,ty+4,28,30,'#35506b',6);if(head){const hx=t.dir>0?x+L2-14:x+4;S.ball(g,hx+4,ty+46,6,8,'#fff4b8')}}
/* ---------- zonas: a base é a do clássico (mesma leitura), o estilo dá o acabamento ---------- */
function visZoneEdge(g,x0,x1,y0,y1){for(const z of ZONES){if(z.k==='bush'||z.x>x1||z.x+z.w<x0||z.y>y1||z.y+z.h<y0)continue;V.zoneEdge(g,z)}
 for(const q of PORTALS)for(const[x,y]of[[q.ax,q.ay],[q.bx,q.by]]){g.strokeStyle=V.ringEdge;g.lineWidth=4;elipse(g,x,y,28,28);g.stroke()}}
/* ---------- nomes e HUD ---------- */
function visNames(g,now){const S=V;for(const o of RT){if(!o.alive||o.id===myId||o.gh||sumido(o)||S.escuro&&!vejo(o))continue;S.tag(g,nameOf(o.id),o.x,o.y-(S.tagUp||PR+22),clamp(o.hp/100,0,1),o.c)}
 for(const t of texts){if(S.escuro&&!vejo(t))continue;g.globalAlpha=clamp(t.life/t.max*2,0,1);S.text(g,t.s,t.x,t.y,t.big?22:15,t.c,'center')}g.globalAlpha=1}
function visHUD(g,now){const S=V,H_=S.hud,l=SA.l+12,t=SA.t+12,b=VH-SA.b-12,o=OBJ[myId];
 const hp=o?clamp(o.hp,0,100):0,bw=Math.min(190,VW*.34),hc=hp>50?H_.ok:hp>25?H_.meio:H_.mal;
 S.panel(g,l,t,bw,28);
 g.fillStyle=H_.trilho;rr(g,l+40,t+8,bw-48,12,5);g.fill();if(hp>0){g.fillStyle=hc;rr(g,l+40,t+8,(bw-48)*hp/100,12,5);g.fill()}
 if(o&&o.sh>0){g.fillStyle='#3f9be8';rr(g,l+40,t+20,(bw-48)*clamp(o.sh/SHIELD,0,1),4,2);g.fill()}
 S.text(g,String(Math.ceil(hp)),l+21,t+15,16,H_.tinta,'center',true);
 if(o){const rows=ST.p.slice().sort((a,b)=>b[8]-a[8]||a[9]-b[9]),pos=rows.findIndex(r=>r[0]===myId)+1;
  const txt=o.kills+' / '+ST.g+' abates · '+pos+'º'+(ROSTER&&!ROSTER.solo?' · sala '+ROSTER.code:'');g.font=H_.f(13);const tw=Math.min(g.measureText(txt).width+18,VW*.5);
  S.panel(g,l,t+34,tw,22);S.text(g,txt,l+tw/2,t+45.5,13,H_.tinta,'center',true,tw-10);
  let ey=t+68;for(const[f,kk]of[['fury','f'],['spd','v'],['gh','g'],['vamp','d'],['slow','gelo']])if(o[f]){S.text(g,KINFO[kk][0],l,ey,13,KINFO[kk][1],'left');ey+=18}}
 if(ST.ph==='play'||ST.ph==='end'){const s=Math.max(0,ST.tl),txt=Math.floor(s/60)+':'+String(s%60).padStart(2,'0');S.panel(g,VW/2-34,t,68,28);S.text(g,txt,VW/2,t+15,19,s<=30?H_.mal:H_.tinta,'center',true)}
 let fy=t+42,fn=0;const fmax=boomOn(now)?0:VH<500?3:4;for(let i=feed.length-1;i>=0;i--){const f=feed[i],age=(now-f.t)/1000;if(age>5||fn>=fmax)continue;fn++;g.globalAlpha=clamp(5-age,0,1);
  const kn=f.k===f.v?'':nameOf(f.k),vn=nameOf(f.v),mid=f.k===f.v?'✕ ':'  ▸  ';g.font=H_.f(12);const wk=g.measureText(kn).width,wm=g.measureText(mid).width,wv=g.measureText(vn).width,tw=wk+wm+wv;let x=VW/2-tw/2;
  S.panel(g,x-8,fy-9,tw+16,18);
  S.text(g,kn,x,fy,12,S.nome(colorOf(f.k)),'left',true);x+=wk;S.text(g,mid,x,fy,12,H_.tinta,'left',true);x+=wm;S.text(g,vn,x,fy,12,S.nome(colorOf(f.v)),'left',true);fy+=21}
 g.globalAlpha=1;
 if(L.alive&&ST.ph!=='end'&&L.w!=='e'&&WPN[L.w]){const txt=WPN[L.w].n.toUpperCase()+'  '+L.am;g.font=H_.f(15);const tw=g.measureText(txt).width+56;S.panel(g,VW/2-tw/2,b-28,tw,28);
  g.save();g.translate(VW/2-tw/2+10,b-14);g.scale(.5,.5);arma(g,S,L.w);g.restore();S.text(g,txt,VW/2+16,b-13,15,H_.tinta,'center',true)}
 else if(L.alive&&ST.ph!=='end'){const n=GUN.mag,sw=10,gap=6,tot=n*sw+(n-1)*gap;let x=VW/2-tot/2;S.panel(g,x-10,b-30,tot+20,30);
  for(let i=0;i<n;i++){const full=i<L.shells;g.fillStyle=full?'#d8432f':H_.trilho;rr(g,x,b-25,sw,20,3);g.fill();if(full){g.fillStyle='#e0b84a';g.fillRect(x,b-11,sw,6)}x+=sw+gap}
  if(L.shells===0)S.text(g,'recarregando',VW/2,b-42,13,'#ffd23f','center')}
 if(L.alive&&ST.ph==='play'&&o&&o.gr>0){const bt=gBtn();
  if(lastInput==='touch'){S.panel(g,bt.x-bt.r,bt.y-bt.r,bt.r*2,bt.r*2,bt.r);g.save();g.translate(bt.x,bt.y+2);g.scale(1.5,1.5);simbolo(g,S,'b','#ffd23f',true);g.restore();S.text(g,'×'+o.gr,bt.x+bt.r-2,bt.y-bt.r+2,15,'#fff','center')}
  else S.text(g,'bombas ×'+o.gr+' (G)',VW/2+80,b-14,13,'#ff8a7a','left')}
 if(L.alive&&ST.ph==='play'&&L.w==='n'&&!boomOn(now))S.text(g,lastInput==='touch'?'toque à direita para plantar e saia de perto':'clique para plantar e saia de perto',VW/2,b-46,13,'#ffd23f','center')}
