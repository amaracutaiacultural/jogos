/* Arte & Caos — PINTURA.
 * O chão é uma tela: explosões pintam no traço de cada artista, o jogador pinta andando com o godê,
 * e no fim tudo é redesenhado em alta resolução (a partir do registro, não ampliado) dentro de uma moldura.
 * API usada pelo resto do jogo: APP.paint.reset(), .draw(ctx,G), .picture(G)->dataURL. Eventos: splat, wall, stroke, result. */
(()=>{
'use strict';
const TAU=Math.PI*2;
const PALETA=[null,'#c8452f','#e0812b','#f4bc24','#6f9a3f','#1f8a7e','#2257a6','#7b3fb0','#d8628a','#7a4a28','#221c28','#f7f1de',
 '#19a7b8','#7cbde0','#182a5c','#a9c23f','#6b6a2a','#c08a2e','#9c1c36','#ef7f68','#bd2b7f','#a893cf','#f2bf92','#7d7a80'];
const PNOME=['cor do artista','vermelho','laranja','amarelo','verde','esmeralda','cobalto','violeta','rosa','terra','preto','branco',
 'turquesa','celeste','marinho','lima','oliva','ocre','carmim','coral','magenta','lilás','pêssego','cinza'];
const PINCEL=['Desligado','Redondo','Aquarela','Spray','Giz pastel','Nanquim','Carimbo','Pingos','Esponja','Espátula'];
/* comprimento (px do mundo) de cada pedaço registrado; a aquarela precisa de pinceladas longas */
const PIECE=[0,200,240,22,26,90,46,70,24,48];
const BOTBRUSH=[1,5,4,2]; /* Vincent redondo, Leonardo nanquim, Artemisia giz, Hokusai aquarela */

/* ---------- utilidades ---------- */
function rng(s){let a=s>>>0;return()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296;};}
const hash=(x,y)=>{let h=Math.imul(x|0,374761393)+Math.imul(y|0,668265263)|0;h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967296;};
function noise(d,seed){const i=Math.floor(d),f=d-i,u=f*f*(3-2*f),a=hash(i,seed),b=hash(i+1,seed);return(a+(b-a)*u)*2-1;}
function rgb(h){const n=parseInt(h.slice(1),16);return[n>>16,n>>8&255,n&255];}
function mix(a,b,k){const x=rgb(a),y=rgb(b);return'#'+x.map((v,i)=>Math.round(v+(y[i]-v)*k).toString(16).padStart(2,'0')).join('');}
const lum=c=>{const[r,g,b]=rgb(c);return(r*.3+g*.6+b*.1)/255;};
/* sombra que preserva o matiz (amarelo escurece para ocre, não para marrom sujo) */
/* mistura de tinta (subtrativa aproximada): cobalto sobre amarelo dá verde, não cinza */
const pigment=(a,b)=>{const x=rgb(a),y=rgb(b);return'#'+x.map((v,i)=>Math.round(Math.sqrt((v+6)*(y[i]+6))-6).toString(16).padStart(2,'0')).join('');};
const deepen=(c,k)=>{const x=rgb(c);return'#'+x.map(v=>Math.round(v+(v*v/255-v)*k).toString(16).padStart(2,'0')).join('');};
const inkOf=a=>{const c=ARTISTS[a].cor;return lum(c)>.85?mix(c,'#8f8778',.34):c;};
const colorOf=(a,tint)=>PALETA[tint|0]||inkOf(a);
const clampInt=(v,n)=>Math.max(0,Math.min(n-1,v|0));

/* ---------- primitivas ---------- */
function disc(g,x,y,r){g.beginPath();g.arc(x,y,Math.max(.2,r),0,TAU);g.fill();}
/* mancha orgânica de borda irregular */
function blob(g,R,x,y,r,irr=.28,n=22){const p=[];for(let i=0;i<n;i++){const a=i/n*TAU,k=r*(1+(R()-.5)*2*irr);p.push([x+Math.cos(a)*k,y+Math.sin(a)*k]);}
 g.beginPath();let m=[(p[n-1][0]+p[0][0])/2,(p[n-1][1]+p[0][1])/2];g.moveTo(m[0],m[1]);for(let i=0;i<n;i++){const q=p[i],w=p[(i+1)%n];g.quadraticCurveTo(q[0],q[1],(q[0]+w[0])/2,(q[1]+w[1])/2);}g.fill();}
function line(g,pts,w,c){g.strokeStyle=c;g.lineWidth=w;g.lineCap=g.lineJoin='round';g.beginPath();g.moveTo(pts[0],pts[1]);for(let i=2;i<pts.length;i+=2)g.lineTo(pts[i],pts[i+1]);g.stroke();}
function curve(g,x0,y0,cx,cy,x1,y1,w,c){g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.beginPath();g.moveTo(x0,y0);g.quadraticCurveTo(cx,cy,x1,y1);g.stroke();}
/* respingos, com cauda apontando para fora do centro */
function spatter(g,R,x,y,c,n,r0,r1,dx=0,dy=0){g.fillStyle=c;for(let i=0;i<n;i++){const a=dx||dy?Math.atan2(dy,dx)+(R()-.5)*1.9:R()*TAU,d=r0+R()*R()*(r1-r0),s=.6+R()*R()*3.4;
  const px=x+Math.cos(a)*d,py=y+Math.sin(a)*d;disc(g,px,py,s);
  if(s>2.1){g.beginPath();g.moveTo(px-Math.sin(a)*s*.8,py+Math.cos(a)*s*.8);g.lineTo(px-Math.cos(a)*s*4.5,py-Math.sin(a)*s*4.5);g.lineTo(px+Math.sin(a)*s*.8,py-Math.cos(a)*s*.8);g.fill();}}}
/* escorrido: tinta descendo com gota na ponta */
function drip(g,R,x,y,c,len,w){g.fillStyle=c;const sway=(R()-.5)*3;g.beginPath();g.moveTo(x-w,y);g.bezierCurveTo(x-w*.45,y+len*.3,x-w*.3+sway,y+len*.7,x-w*.45+sway,y+len);
 g.arc(x+sway,y+len,w*.62,Math.PI*.85,Math.PI*.15,true);g.bezierCurveTo(x+w*.3+sway,y+len*.7,x+w*.45,y+len*.3,x+w,y);g.fill();
 g.fillStyle='rgba(255,255,255,.35)';disc(g,x+sway-w*.18,y+len-w*.15,w*.16);}

/* ---------- explosões: cada artista tem o seu traço ---------- */
const STYLE=[
/* Vincent: empasto em redemoinho, pinceladas que fluem */
(g,R,m,x,y,c)=>{const big=m.d<0,r=big?40:30,dir=R()<.5?1:-1;
 g.globalAlpha=.34;g.fillStyle=c;blob(g,R,x,y,r*.95,.38);
 const cols=[c,'#f7dd6b','#e59a12','#2450a8','#6f9fd8',c,'#fbefb8'];g.lineCap='round';
 const dab=(pts,col,w)=>{g.globalAlpha=.95;const q=(dx,dy,st,lw)=>{g.strokeStyle=st;g.lineWidth=lw;g.beginPath();g.moveTo(pts[0]+dx,pts[1]+dy);g.quadraticCurveTo(pts[2]+dx,pts[3]+dy,pts[4]+dx,pts[5]+dy);g.stroke();};
   q(1.1,1.4,deepen(col,.8),w+1);q(0,0,col,w);q(-.8,-1,mix(col,'#ffffff',.55),1.1);};
 const spiral=(cx,cy,rad,n,turn)=>{const sq=.72+R()*.28,rot=R()*TAU,ca=Math.cos(rot),sa=Math.sin(rot);const at=(a,d)=>{const u=Math.cos(a)*d,v=Math.sin(a)*d*sq;return[cx+u*ca-v*sa,cy+u*sa+v*ca];};
   for(let i=0;i<n;i++){const k=(i+R()*.6)/n,a=k*TAU*2.3*turn+rot,d=3+k*rad+(R()-.5)*7,len=(5+R()*8)/Math.max(8,d)*turn;
    dab([...at(a,d),...at(a+len/2,d*1.09),...at(a+len,d+2)],cols[R()*cols.length|0],3.4+R()*2);}};
 if(big){spiral(x,y,r,52,dir);g.fillStyle='#fbefb8';blob(g,R,x,y,5,.35,9);}
 else{const[dx,dy]=AC.DIRS[m.d],nx=-dy,ny=dx,ph=R()*TAU;
  for(let i=0;i<20;i++){const t=(R()-.5)*66,o=(R()-.5)*44,wv=v=>o+Math.sin(v*.085+ph)*9,l=9+R()*11,pt=v=>[x+dx*v+nx*wv(v),y+dy*v+ny*wv(v)];
   dab([...pt(t),...pt(t+l/2),...pt(t+l)],cols[R()*cols.length|0],3.2+R()*2.4);}
  if(m.end||R()<.4)spiral(x+dx*6+(R()-.5)*14,y+dy*6+(R()-.5)*14,m.end?24:15,m.end?24:13,dir);}},
/* Leonardo: esboço em sanguínea com hachuras e construção geométrica */
(g,R,m,x,y,c)=>{const big=m.d<0,r=big?38:29,sep=mix(c,'#2a1208',.55);
 g.globalAlpha=.3;g.fillStyle=mix(c,'#f0d9a8',.25);blob(g,R,x,y,r,.25);
 const ang=(m.d===1||m.d===2?-1:1)*.75+(R()-.5)*.4;
 const hatch=(a,cx,cy,rad,sp,col,w)=>{const ux=Math.cos(a),uy=Math.sin(a);for(let o=-rad;o<=rad;o+=sp){const h=Math.sqrt(rad*rad-o*o)*(.7+R()*.45),px=cx-uy*o,py=cy+ux*o;
   curve(g,px-ux*h,py-uy*h,px+(R()-.5)*3,py+(R()-.5)*3,px+ux*h*(.8+R()*.3),py+uy*h*(.8+R()*.3),w,col);}};
 g.globalAlpha=.8;hatch(ang,x,y,r*.92,4.6,c,1.5);
 g.globalAlpha=.65;hatch(ang+1.35,x+r*.22,y+r*.25,r*.58,4.2,sep,1.1);
 g.globalAlpha=.75;g.strokeStyle=sep;g.lineWidth=1;
 for(let k=0;k<2;k++){const s=R()*TAU;g.beginPath();g.ellipse(x+(R()-.5)*4,y+(R()-.5)*4,r*(1+R()*.08),r*(.94+R()*.08),R(),s,s+TAU*.93);g.stroke();}
 if(big){g.globalAlpha=.55;g.beginPath();g.rect(x-r*.8,y-r*.8,r*1.6,r*1.6);g.stroke();for(let i=0;i<8;i++){const t=i*TAU/8+.2;line(g,[x,y,x+Math.cos(t)*r*1.35,y+Math.sin(t)*r*1.35],.8,sep);}
  g.fillStyle=sep;for(let i=0;i<8;i++){const t=i*TAU/8+.2;disc(g,x+Math.cos(t)*r*1.35,y+Math.sin(t)*r*1.35,1.6);}}
 else{g.globalAlpha=.6;for(let i=0;i<4;i++){const px=x+(R()-.5)*r*1.6,py=y+(R()-.5)*r*1.6;g.beginPath();g.moveTo(px,py);for(let t=0;t<8;t+=.5)g.lineTo(px+Math.cos(t)*t*.9+t,py+Math.sin(t)*t*.9);g.stroke();}}},
/* Artemisia: flores barrocas em claro-escuro */
(g,R,m,x,y,c)=>{const deep=mix(c,'#14041f',.62),rose='#d6336c',big=m.d<0;
 g.fillStyle=deep;for(let i=0;i<4;i++){g.globalAlpha=.14;blob(g,R,x+(R()-.5)*14,y+(R()-.5)*14,(big?36:26)*(1-i*.13),.42,26);}
 const leaf=(px,py,a,l)=>{const ux=Math.cos(a),uy=Math.sin(a),ex=px+ux*l,ey=py+uy*l;g.fillStyle=R()<.5?'#2f4a2a':'#56713a';g.beginPath();g.moveTo(px,py);
   g.quadraticCurveTo(px+ux*l*.5-uy*l*.38,py+uy*l*.5+ux*l*.38,ex,ey);g.quadraticCurveTo(px+ux*l*.5+uy*l*.28,py+uy*l*.5-ux*l*.28,px,py);g.fill();curve(g,px,py,(px+ex)/2+1,(py+ey)/2-1,ex,ey,.9,'#c9b36a');};
 g.globalAlpha=.85;for(let i=0;i<(big?5:2);i++){const a=R()*TAU;leaf(x+Math.cos(a)*10,y+Math.sin(a)*10,a+(R()-.5),22+R()*12);}
 const flower=(px,py,r,base)=>{const rot=R()*TAU,petals=5+(R()*3|0);
  for(let ring=0;ring<2;ring++){const rr=r*(ring?.64:1);for(let i=0;i<petals;i++){const a=rot+ring*.5+i*TAU/petals+(R()-.5)*.25,ux=Math.cos(a),uy=Math.sin(a),w=rr*(.55+R()*.2);
    const gr=g.createLinearGradient(px,py,px+ux*rr,py+uy*rr);gr.addColorStop(0,deep);gr.addColorStop(.55,base);gr.addColorStop(1,mix(base,'#ffd9e2',ring?.6:.3));g.fillStyle=gr;
    g.beginPath();g.moveTo(px,py);g.bezierCurveTo(px+ux*rr*.35-uy*w,py+uy*rr*.35+ux*w,px+ux*rr*1.15-uy*w*.6,py+uy*rr*1.15+ux*w*.6,px+ux*rr*(.92+R()*.1),py+uy*rr*(.92+R()*.1));
    g.bezierCurveTo(px+ux*rr*1.15+uy*w*.6,py+uy*rr*1.15-ux*w*.6,px+ux*rr*.35+uy*w,py+uy*rr*.35-ux*w,px,py);g.fill();}}
  g.fillStyle=deep;disc(g,px,py,r*.22);g.fillStyle='#e9b33a';for(let i=0;i<9;i++){const a=R()*TAU,d=R()*r*.28;disc(g,px+Math.cos(a)*d,py+Math.sin(a)*d,r*.05+.5);}};
 g.globalAlpha=.93;const tone=[c,rose,mix(c,rose,.5),'#9a1f3f'];
 if(big||R()<.72)flower(x+(R()-.5)*22,y+(R()-.5)*22,big?31:12+R()*13,big?c:tone[R()*4|0]);
 if(big||R()<.6)flower(x+(R()-.5)*40,y+(R()-.5)*40,11+R()*6,tone[1+(R()*3|0)]);
 g.globalAlpha=.9;for(let i=0;i<5;i++){const a=R()*TAU,d=24+R()*20,px=x+Math.cos(a)*d,py=y+Math.sin(a)*d;g.fillStyle=tone[R()*4|0];g.beginPath();g.ellipse(px,py,4.5,2.3,a,0,TAU);g.fill();}},
/* Hokusai: ondas com crista e espuma em garras */
(g,R,m,x,y,c)=>{const prus='#16386e',foam='#f4eeda',big=m.d<0;
 const foamCrest=(px,py,r,flip)=>{g.save();g.translate(px,py);g.scale(flip,1);
  g.fillStyle=prus;g.beginPath();g.moveTo(-r*1.5,r*.75);g.bezierCurveTo(-r*.9,-r*1.1,r*.5,-r*1.35,r*1.15,-r*.25);g.bezierCurveTo(r*.45,-r*.55,-r*.1,-r*.15,r*.15,r*.3);g.bezierCurveTo(r*.4,r*.7,r*.9,r*.7,r*1.3,r*.55);g.quadraticCurveTo(r*1.5,r*.72,r*1.1,r*.84);g.bezierCurveTo(r*.3,r*1.12,-r*.7,r*.68,-r*1.5,r*.75);g.fill();
  for(let k=0;k<3;k++)curve(g,-r*(1.25-k*.25),r*.7,-r*(.7-k*.3),-r*(.75-k*.28),r*(.55-k*.12),-r*(.72-k*.25),1.9,k===1?foam:c);
  curve(g,-r*.45,-r*.8,r*.45,-r*1.3,r*1.15,-r*.25,r*.2,foam);
  g.fillStyle=foam;for(let i=0;i<6;i++){const t=i/5,px2=-r*.2+t*r*1.4,py2=-r*.95+t*t*r*.75;disc(g,px2,py2,r*.11*(1-t*.3));curve(g,px2,py2,px2+r*.3,py2+r*.02,px2+r*.24,py2+r*(.26+R()*.14),r*.08,foam);}
  for(let i=0;i<8;i++)disc(g,r*(.2+R()*1.4),-r*(.5+R()*1.0),.7+R()*1.7);
  g.restore();};
 g.globalAlpha=.45;g.fillStyle=c;blob(g,R,x,y,big?37:29,.22);
 if(big){g.globalAlpha=.92; /* seigaiha: leques de mar */
  for(let row=0;row<3;row++)for(let i=-1;i<=1;i++){const cx=x+i*28+(row&1?14:0),cy=y-14+row*15;if(Math.hypot(cx-x,cy-y)>34)continue;
   for(let k=0;k<4;k++){g.fillStyle=[prus,foam,c,foam][k];g.beginPath();g.arc(cx,cy,15-k*3.6,Math.PI,0);g.fill();}}
  foamCrest(x+(R()-.5)*8,y-12,20,R()<.5?1:-1);}
 else{const[dx,dy]=AC.DIRS[m.d],nx=-dy,ny=dx,ph=R()*TAU;g.globalAlpha=.9;
  for(let k=-2;k<=2;k++){const pts=[];for(let t=-34;t<=34;t+=4){const o=k*8+Math.sin(t*.13+ph+k*.35)*5;pts.push(x+dx*t+nx*o,y+dy*t+ny*o);}
   line(g,pts,k&1?5:3.4,[foam,c,prus][(k+2)%3===0?2:(k&1?1:0)]);}
  if(m.end||R()<.35){g.globalAlpha=.95;foamCrest(x+dx*8,y+dy*8-4,m.end?22:14,dx<0?-1:1);}}
 g.globalAlpha=.9;g.fillStyle=foam;for(let i=0;i<10;i++){const a=R()*TAU,d=18+R()*24;disc(g,x+Math.cos(a)*d,y+Math.sin(a)*d,.6+R()*1.8);}}
];
function drawSplat(g,m){const R=rng(m.s),x=m.x,y=m.y,c=inkOf(m.a),dir=m.d>=0?AC.DIRS[m.d]:[0,0];
 g.save();g.translate(x+(R()-.5)*15,y+(R()-.5)*15);const k=.82+R()*.34;g.scale(k,k);g.translate(-x,-y);STYLE[AC.KIND[m.a]](g,R,m,x,y,c);
 if(m.c2)marble(g,rng(m.s+31),x,y,m.c2,m.d<0?32:22);
 g.globalAlpha=.85;const sc=[c,c,mix(c,'#1a1020',.3)][R()*3|0];
 if(m.d<0)spatter(g,R,x,y,sc,22,30,74);else if(m.end)spatter(g,R,x,y,sc,14,22,62,dir[0],dir[1]);else spatter(g,R,x,y,sc,5,24,46);
 /* pingos gordos com brilho de tinta fresca */
 if(R()<.5){g.globalAlpha=.92;for(let i=0;i<3;i++){const a=R()*TAU,d=26+R()*30,r=1.6+R()*3,qx=x+Math.cos(a)*d,qy=y+Math.sin(a)*d;g.fillStyle=deepen(sc,.5);disc(g,qx+.7,qy+1,r);g.fillStyle=sc;disc(g,qx,qy,r);g.fillStyle='rgba(255,255,255,.55)';disc(g,qx-r*.35,qy-r*.35,r*.25);}}
 if(R()<(m.d<0?.8:.2)){g.globalAlpha=.8;for(let i=0,n=m.d<0?1+(R()*3|0):1;i<n;i++)drip(g,R,x+(R()-.5)*38,y+10+R()*14,sc,18+R()*34,2.4+R()*2);}
 g.restore();}
/* veios de duas tintas que se encontraram ainda molhadas */
function marble(g,R,x,y,c,r){g.lineCap='round';for(let i=0;i<5;i++){const a=R()*TAU,d=R()*r*.6,cx=x+Math.cos(a)*d,cy=y+Math.sin(a)*d,s=R()*TAU,rr=5+R()*r*.55;
  g.globalAlpha=.55+R()*.3;g.strokeStyle=c;g.lineWidth=1.4+R()*3.4;g.beginPath();g.arc(cx,cy,rr,s,s+1+R()*2);g.stroke();
  g.globalAlpha=.35;g.strokeStyle='#fff4d8';g.lineWidth=.8;g.beginPath();g.arc(cx,cy,rr-2,s+.2,s+1.1);g.stroke();}}
/* tinta batendo na parede: meia mancha e escorridos */
function drawWall(g,m){const R=rng(m.s),c=inkOf(m.a),[dx,dy]=AC.DIRS[m.d]||[0,0];
 g.save();g.globalAlpha=.75;g.fillStyle=c;
 for(let i=0;i<7;i++){const o=(R()-.5)*40;blob(g,R,m.x-dx*R()*6-dy*o,m.y-dy*R()*6+dx*o,3+R()*7,.4,10);}
 spatter(g,R,m.x,m.y,c,10,8,34,-dx||.001,-dy);
 for(let i=0;i<2;i++)if(R()<.7){const o=(R()-.5)*30;drip(g,R,m.x-dy*o,m.y+dx*o,c,12+R()*28,2+R()*1.8);}
 g.restore();}

/* ---------- pincéis ---------- */
/* reamostra o caminho em passos fixos medidos desde o início da pincelada (emenda sem costura) */
function walk(m,step,fn){const p=m.p;let d=m.d0,nx=0,ny=0;
 for(let i=0;i+3<p.length;i+=2){const x0=p[i],y0=p[i+1],x1=p[i+2],y1=p[i+3],L=Math.hypot(x1-x0,y1-y0);if(!L)continue;const ux=(x1-x0)/L,uy=(y1-y0)/L;nx=-uy;ny=ux;
  for(let t=Math.ceil(d/step)*step;t<d+L;t+=step){const k=(t-d)/L;fn(x0+(x1-x0)*k,y0+(y1-y0)*k,nx,ny,t,ux,uy);}d+=L;}}
const BRUSH=[null,
/* 1 pincel redondo: guache encorpado com marcas das cerdas */
(g,m)=>{const c=m.c,S=m.s,pts=[];
 g.fillStyle=c;walk(m,1.6,(x,y,nx,ny,d)=>{const r=9.5*(1+noise(d/23,S)*.16)*Math.min(1,.55+d/18);disc(g,x,y,r);pts.push([x,y,nx,ny,d,r]);});
 if(pts.length<2)return;
 for(let k=0;k<9;k++){const off=(k/8-.5)*1.85,tone=hash(k,S),col=tone<.4?deepen(c,.6):tone<.82?mix(c,'#fff6dc',.34):mix(c,'#fff6dc',.6);
  g.strokeStyle=m.c2&&(k%3===1)?m.c2:col;g.lineWidth=m.c2&&(k%3===1)?2.6:.8+hash(k,S+1)*1.3;g.lineCap='round';g.globalAlpha=.75;g.beginPath();let on=false;
  for(const[x,y,nx,ny,d,r]of pts){const dry=noise(d/31+k*7.3,S+k)>.62;const px=x+nx*off*r,py=y+ny*off*r;if(dry){on=false;continue;}if(on)g.lineTo(px,py);else g.moveTo(px,py);on=true;}g.stroke();}
 g.globalAlpha=1;g.fillStyle=c;for(const[x,y,nx,ny,d,r]of pts){const h=hash(d*7|0,S+9);if(h<.09){const o=(h<.045?1:-1)*r*(1.02+hash(d|0,S)*.22);disc(g,x+nx*o,y+ny*o,1+h*10);}}
 /* filete de luz no relevo da tinta */
 g.globalAlpha=.4;g.strokeStyle='#fff8e6';g.lineWidth=1.1;g.beginPath();let lit=false;for(const[x,y,nx,ny,d,r]of pts){if(noise(d/26,S+11)<0){lit=false;continue;}lit?g.lineTo(x-r*.42,y-r*.55):g.moveTo(x-r*.42,y-r*.55);lit=true;}g.stroke();g.globalAlpha=1;},
/* 2 aquarela: véus translúcidos de contorno recortado, pigmento na borda, manchas d'água e granulação */
(g,m,s)=>{const c=m.c,S=m.s,R=rng(S+Math.round(m.d0)),st=[];
 walk(m,7,(x,y,nx,ny,d)=>st.push([x,y,nx,ny,13.5*(1+noise(d/31,S)*.34+noise(d/11,S+3)*.12),d]));
 const P=m.p,L=P.length;if(st.length<2){const dx=P[L-2]-P[0],dy=P[L-1]-P[1],k=Math.hypot(dx,dy)||1;st.length=0;st.push([P[0],P[1],-dy/k,dx/k,12,0],[P[L-2],P[L-1],-dy/k,dx/k,12,k]);}
 const contour=[];const A=st[0],Z=st[st.length-1];
 const cap=(q,from,sc)=>{const a0=Math.atan2(q[3],q[2])*1+from;for(let i=1;i<6;i++){const a=a0-i*Math.PI/6;contour.push([q[0]+Math.cos(a)*q[4]*sc,q[1]+Math.sin(a)*q[4]*sc]);}};
 for(const q of st)contour.push([q[0]+q[2]*q[4],q[1]+q[3]*q[4]]);
 cap(Z,0,m.more?.4:.95);
 for(let i=st.length-1;i>=0;i--){const q=st[i];contour.push([q[0]-q[2]*q[4],q[1]-q[3]*q[4]]);}
 cap(A,Math.PI,m.d0?.35:.95);
 /* deslocamento de ponto médio: cada camada tem a sua borda */
 const rough=(pts,amt,n)=>{let p=pts;for(let it=0;it<n;it++){const o=[];for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length],dx=b[0]-a[0],dy=b[1]-a[1],k=(R()+R()+R()-1.5)*amt;o.push(a,[(a[0]+b[0])/2-dy*k,(a[1]+b[1])/2+dx*k]);}p=o;amt*=.85;}return p;};
 let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const[x,y]of contour){x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y);}x0-=12;y0-=12;x1+=12;y1+=12;
 const pw=Math.ceil((x1-x0)*s),ph=Math.ceil((y1-y0)*s);const[sc,sg]=scratch(pw,ph);sg.setTransform(s,0,0,s,-x0*s,-y0*s);
 const trace=p=>{sg.beginPath();sg.moveTo(p[0][0],p[0][1]);for(let i=1;i<p.length;i++)sg.lineTo(p[i][0],p[i][1]);sg.closePath();};
 const base=rough(contour,.34,1),dark=deepen(c,.75);
 sg.fillStyle=c;for(let i=0;i<5;i++){const p=rough(base,.5,2);trace(p);sg.globalAlpha=.2;sg.fill();
   if(i<2){sg.strokeStyle=dark;sg.lineWidth=i?.7:1.3;sg.globalAlpha=i?.25:.42;sg.stroke();}}
 sg.globalAlpha=1;
 const spot=(x,y,r,col,a,op)=>{sg.globalCompositeOperation=op;const[cr,cg,cb]=rgb(col),k=`rgba(${cr},${cg},${cb},`,gr=sg.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,k+a+')');gr.addColorStop(.65,k+a*.7+')');gr.addColorStop(1,k+'0)');sg.fillStyle=gr;disc(sg,x,y,r);};
 for(let i=0,n=2+st.length/3|0;i<n;i++){const q=st[R()*st.length|0],o=(R()-.5)*q[4]*1.4;spot(q[0]+q[2]*o,q[1]+q[3]*o,q[4]*(.5+R()*.8),'#000000',.25+R()*.4,'destination-out');}
 for(let i=0,n=1+st.length/5|0;i<n;i++){const q=st[R()*st.length|0],o=(R()-.5)*q[4]*1.6;spot(q[0]+q[2]*o,q[1]+q[3]*o,q[4]*(.35+R()*.7),dark,.3,'source-atop');}
 if(m.c2)for(let i=0;i<3;i++){const q=st[R()*st.length|0];spot(q[0],q[1],q[4]*(.7+R()*.7),m.c2,.55,'source-atop');}
 /* couve-flor: a água empurrando o pigmento */
 if(st.length>8&&R()<.7){const q=st[R()*st.length|0],r=q[4]*(.45+R()*.3),fl=[];for(let i=0;i<9;i++){const a=i/9*TAU;fl.push([q[0]+Math.cos(a)*r,q[1]+Math.sin(a)*r]);}const p=rough(fl,.55,3);
  sg.globalCompositeOperation='destination-out';sg.fillStyle='#000';sg.globalAlpha=.38;trace(p);sg.fill();sg.globalCompositeOperation='source-atop';sg.strokeStyle=dark;sg.lineWidth=.9;sg.globalAlpha=.6;sg.stroke();sg.globalAlpha=1;}
 /* granulação presa ao grão do papel */
 sg.globalCompositeOperation='destination-out';sg.fillStyle=tooth(sg);sg.fillRect(x0,y0,x1-x0,y1-y0);
 sg.globalCompositeOperation='source-over';
 g.globalCompositeOperation='multiply';g.globalAlpha=.42;g.drawImage(sc,0,0,pw,ph,x0,y0,pw/s,ph/s);
 g.globalCompositeOperation='source-over';g.globalAlpha=.5;g.drawImage(sc,0,0,pw,ph,x0,y0,pw/s,ph/s);},
/* 3 spray: névoa de gotículas, miolo denso e escorrido ocasional */
(g,m)=>{const c=m.c,S=m.s;g.fillStyle=c;
 walk(m,3.2,(x,y,nx,ny,d)=>{const R=rng(S+Math.round(d*10));
  g.globalAlpha=.13;disc(g,x,y,8.5);
  g.globalAlpha=.75;for(let i=0;i<26;i++){const a=R()*TAU,k=Math.sqrt(-2*Math.log(1-R()*.985))*7.4,w=.55+R()*.95;g.fillRect(x+Math.cos(a)*k,y+Math.sin(a)*k,w,w);}
  if(R()<.09){disc(g,x+(R()-.5)*40,y+(R()-.5)*40,1+R()*1.6);}
  if(R()<.016){g.globalAlpha=.85;drip(g,R,x+(R()-.5)*8,y+3,c,12+R()*26,1.7+R());g.fillStyle=c;}});
 g.globalAlpha=1;},
/* 4 giz pastel: só pega no relevo do papel, riscos secos e farelo */
(g,m)=>{const c=m.c,S=m.s,light=mix(c,'#fff8e4',.3),dark=deepen(c,.45),cell=1.7;
 g.globalAlpha=.2;line(g,m.p,17,c);
 walk(m,4.5,(x,y,nx,ny,d,ux,uy)=>{const R=rng(S+Math.round(d*10)),w=11.5*(1+noise(d/17,S)*.15);
  for(let a=-3.4;a<3.4;a+=cell)for(let b=-w;b<=w;b+=cell){const px=x+ux*a+nx*b,py=y+uy*a+ny*b,tooth=hash(Math.floor(px/1.7),Math.floor(py/1.7))*.75+hash(Math.floor(px/5),Math.floor(py/5))*.25;
   const press=.74-Math.pow(Math.abs(b)/w,3)*.46+noise(b/2.4,S+2)*.2;
   if(tooth<press){const h=R();g.fillStyle=h<.16?light:h<.27?dark:c;g.globalAlpha=.72+h*.28;const w1=.7+R()*1.7,w2=.6+R()*1.3;g.beginPath();const jx=px+(R()-.5)*1.6,jy=py+(R()-.5)*1.6;g.moveTo(jx-w1,jy);g.lineTo(jx,jy-w2);g.lineTo(jx+w1,jy+(R()-.5));g.lineTo(jx+(R()-.5),jy+w2);g.fill();}}
  for(let i=0;i<2;i++){const b=(R()-.5)*w*1.8;g.globalAlpha=.55;line(g,[x+nx*b-ux*5,y+ny*b-uy*5,x+nx*b+ux*6,y+ny*b+uy*6],.7,i?light:c);}
  g.globalAlpha=.7;g.fillStyle=c;for(let i=0;i<3;i++){const b=(R()<.5?-1:1)*(w+R()*6);g.fillRect(x+nx*b+R()*4,y+ny*b+R()*4,1.1,1.1);}});
 g.globalAlpha=1;},
/* 5 nanquim: pena chata (fino/grosso conforme a direção), pontas afiladas e gotas */
(g,m)=>{const c=lum(m.c)>.85?m.c:mix(m.c,'#0c0812',m.own?.55:.18),S=m.s,ang=-.7,cx=Math.cos(ang),cy=Math.sin(ang);g.fillStyle=g.strokeStyle=c;g.globalAlpha=.96;
 walk(m,.9,(x,y,nx,ny,d)=>{const r=6.6*(1+noise(d/27,S)*.35)*Math.min(1,.2+d/26);g.beginPath();g.ellipse(x,y,r,r*.3,ang,0,TAU);g.fill();});
 g.globalAlpha=.65;g.lineWidth=.7;g.lineCap='round';g.beginPath();let on=false;walk(m,3,(x,y,nx,ny,d)=>{if(noise(d/40,S+4)<.1){on=false;return;}const o=9+noise(d/13,S+6)*3,px=x+cx*o*.4+nx*o*.7,py=y+cy*o*.4+ny*o*.7;on?g.lineTo(px,py):g.moveTo(px,py);on=true;});g.stroke();
 g.globalAlpha=.92;walk(m,19,(x,y,nx,ny,d)=>{const h=hash(Math.round(d),S+8);if(h<.28){const o=(h<.14?1:-1)*(9+h*55);disc(g,x+nx*o,y+ny*o,.7+hash(Math.round(d),S+10)*2.4);}});
 g.globalAlpha=1;},
/* 6 carimbo: o motivo do artista, entintado de forma irregular */
(g,m,s)=>{walk(m,44,(x,y,nx,ny,d)=>{const R=rng(m.s+Math.round(d)),side=(Math.round(d/44)&1?1:-1)*5,pw=Math.ceil(52*s),[sc,sg]=scratch(pw,pw);
  sg.setTransform(s,0,0,s,pw/2,pw/2);sg.rotate((R()-.5)*.9);motif(sg,R,m.a,m.c);
  sg.globalCompositeOperation='destination-out';for(let i=0;i<90;i++){sg.globalAlpha=.35+R()*.6;disc(sg,(R()-.5)*46,(R()-.5)*46,.4+R()*R()*2.2);}
  sg.globalAlpha=1;sg.globalCompositeOperation='source-over';
  g.globalAlpha=.92;g.drawImage(sc,0,0,pw,pw,x+nx*side-pw/s/2,y+ny*side-pw/s/2,pw/s,pw/s);});g.globalAlpha=1;},
/* 7 pingos: fio de tinta lançado do alto, com gotas e estrelas de respingo */
(g,m)=>{const c=m.c,S=m.s,c2=m.c2||mix(c,'#fff6dc',.5);g.lineCap=g.lineJoin='round';
 for(const[col,f,w,amp]of[[deepen(c,.6),1,2.6,12],[c,1,2,12],[c2,1.7,1.1,17]]){g.strokeStyle=col;const o=col===c?0:.9;let prev=null;
  walk(m,3,(x,y,nx,ny,d,ux,uy)=>{const a=noise(d*f/19,S+(amp|0))*amp+Math.sin(d*f/8+S)*4,q=[x+nx*a+ux*noise(d/9,S+2)*5+o,y+ny*a+uy*noise(d/9,S+2)*5+o];
   if(prev){g.lineWidth=w*(1+noise(d/7,S+5)*.8);g.beginPath();g.moveTo(prev[0],prev[1]);g.lineTo(q[0],q[1]);g.stroke();}prev=q;});}
 walk(m,13,(x,y,nx,ny,d)=>{const R=rng(S+Math.round(d*3)),o=(R()-.5)*34,px=x+nx*o+(R()-.5)*8,py=y+ny*o+(R()-.5)*8,r=1+R()*R()*5,col=R()<.3?c2:c;g.fillStyle=col;blob(g,R,px,py,r,.3,9);
  if(r>3.4){for(let i=0;i<6;i++){const a=R()*TAU,l=r*(1.5+R()*1.6);g.strokeStyle=col;g.lineWidth=.8;g.beginPath();g.moveTo(px,py);g.lineTo(px+Math.cos(a)*l,py+Math.sin(a)*l);g.stroke();disc(g,px+Math.cos(a)*l,py+Math.sin(a)*l,.9);}
   g.fillStyle='rgba(255,255,255,.45)';disc(g,px-r*.3,py-r*.3,r*.22);}});},
/* 8 esponja: batidas porosas em dois ou três tons */
(g,m)=>{const c=m.c,S=m.s,tons=[c,c,deepen(c,.5),mix(c,'#fff6dc',.38),m.c2||c];
 walk(m,8,(x,y,nx,ny,d)=>{const R=rng(S+Math.round(d*10));x+=(R()-.5)*5;y+=(R()-.5)*5;for(let i=0;i<34;i++){const a=R()*TAU,k=Math.sqrt(R())*13;g.globalAlpha=.45+R()*.5;g.fillStyle=tons[R()*tons.length|0];const px=x+Math.cos(a)*k,py=y+Math.sin(a)*k,w=1+R()*R()*3.4;
   g.beginPath();g.moveTo(px-w,py);g.lineTo(px-w*.2,py-w*(.5+R()*.6));g.lineTo(px+w*.8,py-w*.1);g.lineTo(px+w*.1,py+w*(.5+R()*.5));g.fill();}});g.globalAlpha=1;},
/* 9 espátula: placas de empasto arrastado, duas tintas na mesma lâmina */
(g,m)=>{const c=m.c,S=m.s,c2=m.c2||mix(c,'#fff6dc',.45);
 walk(m,11,(x,y,nx,ny,d,ux,uy)=>{const R=rng(S+Math.round(d*10)),ang=(R()-.5)*.5,ca=Math.cos(ang),sa=Math.sin(ang),tx=ux*ca-uy*sa,ty=ux*sa+uy*ca,vx=-ty,vy=tx,w=10+R()*4,l=10+R()*9;
  const P=(a,b)=>[x+tx*a+vx*b,y+ty*a+vy*b],poly=(pts,col,al)=>{g.globalAlpha=al;g.fillStyle=col;g.beginPath();pts.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.fill();};
  const sh=[P(-l,-w),P(l*(.7+R()*.3),-w*(.8+R()*.3)),P(l,w*.2),P(l*(.6+R()*.3),w),P(-l*.8,w*(.7+R()*.3))];
  poly(sh.map(q=>[q[0]+1.6,q[1]+2]),deepen(c,.85),.55);poly(sh,R()<.22?c2:c,.96);
  for(let i=0;i<4;i++){const b=(R()-.5)*w*1.7,a=-l*(.4+R()*.6),e=l*(.3+R()*.7);poly([P(a,b),P(e,b+(R()-.5)*2),P(e-3,b+1+R()*2.6),P(a,b+1)],[c2,mix(c,'#fff6dc',.4),deepen(c,.5)][R()*3|0],.8);}
  g.globalAlpha=.8;line(g,[...sh[1],...sh[2],...sh[3]],1.5,mix(c,'#ffffff',.6));});g.globalAlpha=1;}
];
function motif(g,R,a,c){const dk=mix(c,'#1a1020',.4);g.fillStyle=c;g.strokeStyle=c;g.lineCap='round';
 if(a===0){for(let i=0;i<13;i++){g.save();g.rotate(i*TAU/13);g.beginPath();g.ellipse(14,0,8,3.3,0,0,TAU);g.fill();g.restore();}g.fillStyle=dk;disc(g,0,0,8);g.fillStyle=c;for(let i=0;i<9;i++)disc(g,(R()-.5)*10,(R()-.5)*10,1);}
 else if(a===1){g.lineWidth=2.2;g.beginPath();g.arc(0,0,20,0,TAU);g.stroke();g.strokeRect(-14,-14,28,28);g.lineWidth=1.6;for(let i=0;i<4;i++)line(g,[0,0,Math.cos(i*TAU/4+.78)*20,Math.sin(i*TAU/4+.78)*20],1.6,c);line(g,[-20,-5,20,-5],1.8,c);line(g,[0,-11,0,6,-9,18],2,c);line(g,[0,6,9,18],2,c);disc(g,0,-13,4);}
 else if(a===2){for(let i=0;i<6;i++){g.save();g.rotate(i*TAU/6);g.beginPath();g.moveTo(0,0);g.bezierCurveTo(8,-14,24,-10,21,0);g.bezierCurveTo(24,10,8,14,0,0);g.fill();g.restore();}g.fillStyle=dk;disc(g,0,0,6);g.fillStyle='#e9b33a';disc(g,0,0,2.6);}
 else{g.beginPath();g.arc(0,0,21,0,TAU);g.fill();g.globalCompositeOperation='destination-out';for(let r=16;r>3;r-=6){g.lineWidth=2.2;for(const[px,py]of[[-10,9],[10,9],[0,-3]]){g.beginPath();g.arc(px,py,r*.72,Math.PI,0);g.stroke();}}g.globalCompositeOperation='source-over';}}

let dente=null;
function tooth(g){if(!dente){const[c,t]=mk(128,128),R=rng(9);for(let i=0;i<1500;i++){t.fillStyle=`rgba(0,0,0,${.15+R()*.4})`;disc(t,R()*128,R()*128,.4+R()*R()*1.5);}dente=c;}
 const p=g.createPattern(dente,'repeat');if(p.setTransform)p.setTransform(new DOMMatrix([.8,0,0,.8,0,0]));return p;}
const scratches=[null,null];
function scratch(w,h){let c=scratches[0];if(!c){c=scratches[0]=document.createElement('canvas');c.width=c.height=64;}
 if(c.width<w||c.height<h){c.width=Math.max(c.width,w);c.height=Math.max(c.height,h);}
 const g=c.getContext('2d');g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';g.clearRect(0,0,w+2,h+2);return[c,g];}
function drawText(g,m){g.translate(m.x,m.y);g.rotate(((m.s%11)-5)*.018);g.font='30px "Permanent Marker",fantasy';g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';g.lineWidth=6;g.strokeStyle='#f6efdc';g.strokeText(m.txt,0,0);g.fillStyle=ARTISTS[m.a].cor;g.fillText(m.txt,0,0);}
function render(g,m,s){g.save();if(m.k===4)m.f(g,m);else if(m.k===2)drawText(g,m);else if(m.k===0)drawSplat(g,m);else if(m.k===1)drawWall(g,m);else{BRUSH[m.b](g,m,s);if(!m.more&&(m.b===1||m.b===2||m.b===9))endDrops(g,m);}g.restore();}
/* quando o pincel levanta, ficam alguns pingos e às vezes um escorrido */
function endDrops(g,m){const R=rng(m.s+Math.round(m.d0)+5),n=m.p.length,x=m.p[n-2],y=m.p[n-1];g.globalCompositeOperation='source-over';g.globalAlpha=.9;g.fillStyle=m.c;
 for(let i=0,k=2+R()*4|0;i<k;i++)disc(g,x+(R()-.5)*34,y+(R()-.5)*34,.8+R()*R()*3.6);
 if(R()<.28)drip(g,R,x+(R()-.5)*8,y+6,m.c,12+R()*24,2+R()*1.5);}

/* ---------- registro da partida ---------- */
const[layer,lg]=mk(W,H);
const GS=8;let GW=W/GS|0,GH=H/GS|0,cover=new Uint8Array(GW*GH),wet=new Array(GW*GH); /* quem pintou e com que cor, por último */
let log=[],queue=[],qi=0,trails=[],bots=[],nseed=1,art=null,meta=null,lastG=null;
/* cor que o pincel encontra embaixo (já misturada com a dele), ou null */
function pick(x,y,c){const i=clampInt(x/GS,GW),j=clampInt(y/GS,GH),u=wet[j*GW+i];return u&&u!==c?pigment(c,u):null;}
function claim(x,y,r,p,c){const x0=Math.max(T/GS|0,(x-r)/GS|0),x1=Math.min((W-T)/GS-1,(x+r)/GS|0),y0=Math.max(T/GS|0,(y-r)/GS|0),y1=Math.min((H-T)/GS-1,(y+r)/GS|0);
 for(let j=y0;j<=y1;j++)for(let i=x0;i<=x1;i++)if(Math.hypot(i*GS+4-x,j*GS+4-y)<=r){cover[j*GW+i]=p+1;wet[j*GW+i]=c;}}
function add(m){if(log.length>16000)return;log.push(m);queue.push(m);}
const newSeed=()=>(nseed=(nseed+7919)|0);
function commit(p,end){const t=trails[p];if(!t||t.p.length<4||!t.len)return;
 add({k:3,b:t.b,c:t.c,c2:t.c2,own:t.own,a:t.a,p:t.p.map(v=>Math.round(v*2)/2),d0:t.d0,s:t.s,more:!end});
 t.d0+=t.len;t.len=0;t.c2=null;t.p=t.p.slice(-2);if(end)trails[p]=null;}
function stroke(p,a,brush,tint,x0,y0,x1,y1){
 const b=clampInt(brush,PINCEL.length);if(!b)return;const c=colorOf(a,tint);
 let t=trails[p];const d=Math.hypot(x1-x0,y1-y0);if(d>T)return;
 if(t){const n=t.p.length;if(t.b!==b||t.c!==c||Math.hypot(t.p[n-2]-x0,t.p[n-1]-y0)>26){commit(p,true);t=null;}}
 if(!t)t=trails[p]={b,c,a,own:!(tint|0),p:[x0,y0],len:0,d0:0,s:newSeed(),at:0,cell:null};
 const n=t.p.length;
 if(n>=4&&Math.abs((t.p[n-2]-t.p[n-4])*(y1-t.p[n-1])-(t.p[n-1]-t.p[n-3])*(x1-t.p[n-2]))<.5){t.p[n-2]=x1;t.p[n-1]=y1;}else t.p.push(x1,y1);
 t.len+=d;t.at=performance.now();if(!t.c2)t.c2=pick(x1,y1,c);claim(x1,y1,b===2?15:b===3?14:11,p,c);
 if(t.len>=PIECE[b])commit(p,false);}
const px=v=>(v+.5)*T,py=v=>(v+.5)*T+12;
/* frase curta escrita no chão: entra no quadro */
const writeText=(x,y,txt,a)=>add({k:2,a,txt:String(txt).slice(0,30),x:Math.max(2.4*T,Math.min(W-2.4*T,px(x))),y:py(y),s:newSeed()});
APP.on(e=>{
 if(e.t==='splat'){const x=px(e.x),y=(e.y+.5)*T;const c=inkOf(e.a);add({k:0,p:e.p,a:e.a,x,y,d:e.d,end:!!e.end,c2:pick(x,y,c),s:newSeed()});claim(x,y,30,e.p,c);}
 else if(e.t==='wall'){const x=px(e.x),y=(e.y+.5)*T;add({k:1,a:e.a,x,y,d:e.d,s:newSeed()});claim(x,y,14,e.p,inkOf(e.a));}
 else if(e.t==='stroke')stroke(e.p,e.a,e.brush,e.tint,px(e.x0),py(e.y0),px(e.x1),py(e.y1));
 else if(e.t==='result')onResult();
});
/* bots também pintam, em rajadas, só no visual */
function botPaint(G){for(const p of G.players){if(!p.bot)continue;const b=bots[p.i];
  if(!p.alive){bots[p.i]=null;continue;}
  if(b&&!G.over&&(b.x!==p.x||b.y!==p.y)&&Math.abs(b.x-p.x)+Math.abs(b.y-p.y)<.7){
   if(((G.tick/150+p.i*1.37)%3)<1)stroke(p.i,p.a,BOTBRUSH[AC.KIND[p.a]],0,px(b.x),py(b.y),px(p.x),py(p.y));}
  bots[p.i]={x:p.x,y:p.y};}}
function work(ms){const t=performance.now();while(qi<queue.length){render(lg,queue[qi++],1);if(performance.now()-t>ms)break;}if(qi>=queue.length){queue=[];qi=0;}}

/* ---------- o quadro ---------- */
/* o quadro tem sempre o mesmo formato; o tabuleiro (de qualquer tamanho) entra centralizado nele */
const recorte=()=>({x:T-16,y:T-16,w:W-2*T+32,h:H-2*T+32});
let CROP=recorte();const AW=2560,AH=Math.round(AW*CROP.h/CROP.w);
AC.onSize.push(()=>{layer.width=W;layer.height=H;GW=W/GS|0;GH=H/GS|0;cover=new Uint8Array(GW*GH);wet=new Array(GW*GH);CROP=recorte();});
function paper(g,w,h,R){g.fillStyle='#eee4ca';g.fillRect(0,0,w,h);
 for(let i=0;i<26;i++){const x=R()*w,y=R()*h,r=w*(.06+R()*.16),gr=g.createRadialGradient(x,y,0,x,y,r),c=R()<.5?'rgba(190,150,90,':'rgba(255,252,236,';gr.addColorStop(0,c+'.16)');gr.addColorStop(1,c+'0)');g.fillStyle=gr;g.fillRect(x-r,y-r,r*2,r*2);}
 g.lineCap='round';for(let i=0;i<2600;i++){const x=R()*w,y=R()*h,a=R()*TAU,l=6+R()*22;curve(g,x,y,x+Math.cos(a)*l*.5+R()*6-3,y+Math.sin(a)*l*.5+R()*6-3,x+Math.cos(a)*l,y+Math.sin(a)*l,.8+R(),R()<.6?'rgba(130,100,60,.13)':'rgba(255,255,255,.5)');}}
function paintArt(){const[c,g]=mk(AW,AH),s=Math.min(AW/CROP.w,AH/CROP.h);paper(g,AW,AH,rng(5));
 g.setTransform(s,0,0,s,(AW-CROP.w*s)/2-CROP.x*s,(AH-CROP.h*s)/2-CROP.y*s);
 /* de tempos em tempos um véu claro: as camadas antigas recuam e o quadro ganha profundidade */
 const veu=Math.max(60,Math.ceil(log.length/4));log.forEach((m,i)=>{if(i&&i%veu===0){g.fillStyle='rgba(238,228,202,.13)';g.fillRect(CROP.x,CROP.y,CROP.w,CROP.h);}render(g,m,s);});
 g.setTransform(1,0,0,1,0,0);g.globalAlpha=.75;g.fillStyle=g.createPattern(GRAIN,'repeat');g.fillRect(0,0,AW,AH);g.globalAlpha=1;
 return c;}
function contrib(G){const n=[0,0,0,0,0,0,0,0];let tot=0;for(const v of cover)if(v){n[v-1]++;tot++;}
 const list=(G?G.players:[]).map(q=>({a:q.a,nome:q.name&&!q.bot?q.name+' ('+ARTISTS[q.a].nome+')':ARTISTS[q.a].nome,v:tot?n[q.i]/tot*100:0}));
 /* arredonda sem perder o total de 100 */
 const fl=list.map(o=>Math.floor(o.v));let falta=tot?100-fl.reduce((a,b)=>a+b,0):0;list.map((o,i)=>[o.v-fl[i],i]).sort((a,b)=>b[0]-a[0]).forEach(([,i])=>{if(falta>0){fl[i]++;falta--;}});
 list.forEach((o,i)=>o.pct=fl[i]);return list.sort((a,b)=>b.v-a.v);}

const TITULOS=['Composição com Bomba nº 4','O Grito do Curador','Natureza Quase Morta','Noite Estrelada, Manhã Explodida','Impressão: Pum Nascente','A Última Ceia Espalhada','Mona Lisa Levou um Susto','Girassóis em Fuga','A Grande Onda no Meu Tapete','Estudo para uma Confusão','Autorretrato de Quatro Cabeças','Sem Título (mas com muita opinião)','Faxina? Nunca Mais','O Nascimento da Bagunça','Guernica de Bolso','Abstração Involuntária','Judite Pintando o Sete','Tratado sobre o Respingo','Trinta e Seis Vistas do Estrago','Edital Aprovado','Obra Incompreendida nº 1','Quem Deixou a Tinta Aberta?','Vernissage com Explosivos','Arte Contemporânea (juro)','Meu Sobrinho Fazia Igual','Coletivo Sem Curadoria'];
/* B = largura da régua, P = passe-partout. A ordem é guardada no aparelho: só acrescentar no fim. */
const MOLDURAS=[
 {nome:'Dourada clássica',B:180,P:80,base:['#6d4a14','#f0cf74','#a97c24','#fbe6a0','#8a621b'],mat:'#f4eeda',ink:'#2b2230'},
 {nome:'Madeira',B:150,P:80,base:['#3b1f10','#8a5530','#5a3319','#a06a3c','#4a2814'],mat:'#efe6cc',ink:'#2b2230'},
 {nome:'Preta de galeria',B:92,P:150,base:['#0e0c10','#35303b','#17141b','#2b2730','#0b090d'],mat:'#fbf8ee',ink:'#1c1720'},
 {nome:'Ateliê (papel)',B:140,P:80,base:null,mat:'#f3ead0',ink:'#2b2230'},
 {nome:'Índigo',B:140,P:80,base:['#131c38','#3d5488','#1e2b55','#566fa6','#182248'],mat:'#eae3cf',ink:'#1c2444'},
 {nome:'Passe-partout',B:54,P:250,base:['#a98a62','#e6d0a8','#c3a57a','#efdcb8','#9d7f58'],mat:'#fbf7ea',ink:'#3a3138'}];
let molde=0;
const FONTE=(px)=>`${px}px "Permanent Marker","Marker Felt",fantasy`;
const SANS=(px,w='')=>`${w} ${px}px Georgia,"Times New Roman",serif`;
const LEG=390;
const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d')];};
/* moldura em volta da arte. legenda: placa com título, data e artistas; k: escala do resultado */
function compose(src,info,mi,{legenda=true,k=1}={}){const M=MOLDURAS[mi],R=rng(info.seed||7),B=M.B,P=M.P,
 OW=AW+2*(B+P),OH=2*B+AH+(legenda?P+LEG:2*P),[c,g]=canvas(Math.round(OW*k),Math.round(OH*k));
 g.scale(k,k);g.fillStyle=M.mat;g.fillRect(0,0,OW,OH);
 const orn=(x,y,a)=>{g.save();g.translate(x,y);g.rotate(a);g.strokeStyle='rgba(95,62,12,.8)';g.lineWidth=7;g.fillStyle='#e7bf5c';for(const sg of[-1,1]){g.beginPath();g.ellipse(sg*30,0,30,17,sg*.45,0,TAU);g.fill();g.stroke();}g.fillStyle='#f9e7a8';disc(g,0,0,18);g.stroke();g.restore();};
 const filete=(o,w,col)=>{g.strokeStyle=col;g.lineWidth=w;g.strokeRect(o,o,OW-2*o,OH-2*o);};
 if(M.base){ /* quatro réguas em meia-esquadria */
  const lado=(pts,grd)=>{g.fillStyle=grd;g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fill();};
  const grad=(x0,y0,x1,y1,luz)=>{const gr=g.createLinearGradient(x0,y0,x1,y1),st=[0,.18,.45,.72,1];st.forEach((t,i)=>gr.addColorStop(t,mix(M.base[i],luz>0?'#ffffff':'#000000',Math.abs(luz))));return gr;};
  lado([[0,0],[OW,0],[OW-B,B],[B,B]],grad(0,0,0,B,.12));lado([[0,OH],[OW,OH],[OW-B,OH-B],[B,OH-B]],grad(0,OH,0,OH-B,-.28));
  lado([[0,0],[B,B],[B,OH-B],[0,OH]],grad(0,0,B,0,0));lado([[OW,0],[OW-B,B],[OW-B,OH-B],[OW,OH]],grad(OW,0,OW-B,0,-.15));
  if(mi===0){ /* talha: folhas, contas e frisos */
   for(let x=B;x<=OW-B;x+=(OW-2*B)/19){orn(x,B*.48,0);orn(x,OH-B*.48,0);}for(let y=B;y<=OH-B;y+=(OH-2*B)/15){orn(B*.48,y,TAU/4);orn(OW-B*.48,y,TAU/4);}
   const contas=o=>{for(const h of[1,0])for(let v=o;v<=(h?OW:OH)-o;v+=34)for(const f of[o,(h?OH:OW)-o]){const x=h?v:f,y=h?f:v;g.fillStyle='rgba(70,45,8,.6)';disc(g,x+3,y+4,11);g.fillStyle='#f4d982';disc(g,x,y,11);g.fillStyle='#fff4c8';disc(g,x-3,y-3,4);}};contas(B-24);
   filete(16,9,'rgba(90,60,10,.7)');filete(30,6,'rgba(255,240,180,.8)');}
  if(mi===1){for(let i=0;i<460;i++){const h=i&1,o=8+R()*(B-16),a=R()*(h?OW:OH),l=60+R()*260,side=R()<.5;g.globalAlpha=.32;const col=R()<.5?'#1d0d05':'#c89162';if(h){const y=side?o:OH-o;curve(g,a,y,a+l/2,y+R()*10-5,a+l,y,2+R()*3,col);}else{const x=side?o:OW-o;curve(g,x,a,x+R()*10-5,a+l/2,x,a+l,2+R()*3,col);}}g.globalAlpha=1;
    for(const[x,y]of[[0,0],[OW,0],[0,OH],[OW,OH]])line(g,[x,y,x?x-B:B,y?y-B:B],4,'rgba(20,8,2,.6)');
    filete(B-22,14,'#c9a14c');filete(B-28,3,'#f6e3a0');}
  if(mi===2){filete(8,5,'rgba(255,255,255,.22)');filete(B-10,4,'rgba(255,255,255,.14)');}
  filete(B,10,'rgba(0,0,0,.45)');if(mi!==2)filete(B+16,5,'rgba(255,240,200,.45)');}
 else{ /* colagem: papéis rasgados e fita */
  g.fillStyle='#b98e5c';g.fillRect(0,0,OW,OH);for(let i=0;i<1400;i++){g.fillStyle=R()<.5?'rgba(70,40,10,.18)':'rgba(255,235,200,.18)';g.fillRect(R()*OW,R()*OH,3+R()*9,2+R()*3);}
  torn(g,B/2,B/2,OW-B,OH-B,M.mat);}
 const ax=B+P,ay=B+P;
 if(mi===2||mi===5){ /* janela do passe-partout cortada em bisel */
  g.fillStyle='rgba(60,40,20,.22)';g.fillRect(ax-20,ay-20,AW+40,AH+40);g.fillStyle='#fffdf4';g.fillRect(ax-14,ay-14,AW+28,AH+28);}
 else{g.fillStyle='rgba(30,15,5,.28)';g.fillRect(ax+10,ay+12,AW,AH);}
 g.drawImage(src,ax,ay,AW,AH);g.strokeStyle='rgba(40,25,15,.55)';g.lineWidth=4;g.strokeRect(ax,ay,AW,AH);
 if(!M.base){for(const[x,y,a]of[[ax,ay,-.7],[ax+AW,ay,.7],[ax,ay+AH,.7],[ax+AW,ay+AH,-.7]]){g.save();g.translate(x,y);g.rotate(a);torn(g,-130,-42,260,84,'rgba(226,205,150,.86)',false);g.restore();}}
 if(!legenda)return c;
 const mid=OW/2,ty=ay+AH;g.fillStyle=M.ink;g.textAlign='center';g.textBaseline='alphabetic';
 let fs=104;g.font=FONTE(fs);while(g.measureText(info.title).width>AW-80&&fs>40){fs-=4;g.font=FONTE(fs);}g.fillText(info.title,mid,ty+128);
 g.font=SANS(48,'italic');g.fillText('técnica mista sobre chão de ateliê'+(info.mapa?' · '+info.mapa:'')+' · '+info.data,mid,ty+196);
 /* artistas e % */
 let size=54;const itens=(info.list||[]).map(o=>({...o,t:o.nome+'  '+o.pct+'%'}));let wid;
 const rows=!itens.length?[]:itens.length>4?[itens.slice(0,Math.ceil(itens.length/2)),itens.slice(Math.ceil(itens.length/2))]:[itens];
 const med=r=>{g.font=SANS(size,'bold');return r.reduce((s,o)=>s+g.measureText(o.t).width+size*1.1+70,-70);};
 while(rows.length&&Math.max(...rows.map(med))>AW&&size>26)size-=2;
 rows.forEach((r,j)=>{wid=med(r);let x=mid-wid/2;const y=ty+(rows.length>1?266+j*66:278);g.textAlign='left';for(const o of r){g.fillStyle=ARTISTS[o.a].cor;blob(g,rng(o.a*31+7),x+size*.4,y-size*.33,size*.42,.3,12);if(lum(ARTISTS[o.a].cor)>.85){g.strokeStyle=M.ink;g.lineWidth=3;g.stroke();}g.fillStyle=M.ink;g.fillText(o.t,x+size*1.1,y);x+=g.measureText(o.t).width+size*1.1+70;}});
 g.textAlign='right';g.fillStyle=M.ink;g.globalAlpha=.6;g.font=FONTE(40);g.fillText('ARTE & CAOS',ax+AW,ty+LEG-22);g.globalAlpha=1;
 return c;}
let full=null; /* {url, blob} do quadro atual, com moldura */
function toBlob(url){const[h,b]=url.split(',');const bin=atob(b),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);return new Blob([u],{type:h.slice(5,h.indexOf(';'))});}
const free=c=>{c.width=c.height=0;};
function finalize(){const c=compose(art,meta,molde),url=c.toDataURL('image/jpeg',.92);full={url,blob:toBlob(url)};free(c);return full;}
const hoje=d=>String(d.getDate()).padStart(2,'0')+'/'+String(d.getMonth()+1).padStart(2,'0')+'/'+d.getFullYear();
function picture(G){G=G||lastG;for(const p in trails)commit(+p,true);
 art=paintArt();const d=new Date();
 meta={title:TITULOS[Math.random()*TITULOS.length|0],data:hoje(d),when:d.getTime(),seed:Math.random()*1e9|0,list:contrib(G),mapa:G&&AC.MAPS[G.map]?AC.MAPS[G.map].nome:'',id:null,n:log.length};
 return finalize().url;}

/* ---------- imprimir, salvar, compartilhar ---------- */
const el=(tag,attr,...kids)=>{const e=document.createElement(tag);for(const k in attr||{}){if(k==='on')e.onclick=attr[k];else if(k==='class')e.className=attr[k];else e.setAttribute(k,attr[k]);}e.append(...kids);return e;};
const nomeArq=(t,ext='jpg')=>'arte-e-caos-'+(t.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'obra')+'.'+ext;
/* a ponte do app Android só grava PNG, com limite de tamanho */
function pngAndroid(c){let u=c.toDataURL('image/png'),k=1;while(u.length>28e6&&k>.3){k*=.8;const[d,g]=canvas(Math.round(c.width*k),Math.round(c.height*k));g.drawImage(c,0,0,d.width,d.height);u=d.toDataURL('image/png');free(d);}return u;}
const android=()=>window.AndroidArte;
function save(c,title){const A=android();
 if(A&&A.saveImage){try{if(A.saveImage(pngAndroid(c),nomeArq(title,'png'))===false)aviso('Não deu para salvar');else aviso('Quadro salvo nas imagens');}catch(e){console.error(e);aviso('Não deu para salvar');}return;}
 const blob=toBlob(c.toDataURL('image/jpeg',.94)),u=URL.createObjectURL(blob),a=el('a',{href:u,download:nomeArq(title)});document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),20000);aviso('Baixando o quadro…');}
async function share(c,title){const A=android();
 if(A&&A.shareImage){try{if(A.shareImage(pngAndroid(c),nomeArq(title,'png'))===false)aviso('Não deu para compartilhar');}catch(e){console.error(e);aviso('Não deu para compartilhar');}return;}
 const f=new File([toBlob(c.toDataURL('image/jpeg',.92))],nomeArq(title),{type:'image/jpeg'});
 if(!(navigator.canShare&&navigator.canShare({files:[f]}))){save(c,title);aviso('Este navegador não compartilha imagens: baixei o quadro');return;}
 try{await navigator.share({files:[f],title,text:'“'+title+'”, pintado no Arte & Caos'});}catch(e){if(e.name!=='AbortError')aviso('Não deu para compartilhar aqui');}}
function clearPrint(){const p=document.getElementById('qprint');if(p)p.remove();const s=document.getElementById('qpage');if(s)s.remove();document.body.classList.remove('qprinting');}
/* só a imagem vai para o papel (ver @media print em paint.css) */
async function print(c,title){const url=c.toDataURL('image/jpeg',.95),A=android();
 if(A){if(A.print){try{A.print(url,nomeArq(title).replace(/\.jpg$/,''));}catch(e){console.error(e);aviso('Não deu para imprimir');}}else aviso('Esta versão do app ainda não imprime. Salve a obra e imprima pelas fotos.');return;}
 clearPrint();const img=el('img',{alt:title,src:url});
 document.head.append(el('style',{id:'qpage'},`@page{size:${c.width>=c.height?'landscape':'portrait'};margin:8mm}`));
 document.body.append(el('div',{id:'qprint'},img));document.body.classList.add('qprinting');
 try{await img.decode();}catch(e){}
 try{window.print();}catch(e){aviso('Não deu para abrir a impressão');}}

/* janela de escolha */
let sheetEl=null;
function closeSheet(){if(sheetEl){sheetEl.remove();sheetEl=null;}}
function sheet(title,...kids){closeSheet();sheetEl=el('div',{id:'qsheet',class:'modal',role:'dialog','aria-label':title},el('div',{class:'sheet'},el('h3',{},title),...kids));document.body.append(sheetEl);return sheetEl;}
const chips=(atual,fn)=>el('div',{class:'qchips'},...MOLDURAS.map((M,i)=>el('button',{type:'button',class:'qchip','aria-pressed':String(i===atual),style:'--c:'+(M.base?M.base[1]:'#b98e5c'),on:()=>fn(i)},M.nome)));
const ACOES={print:['Imprimir',print],save:['Salvar',save],share:['Compartilhar',share]};
/* piece: {src (arte), info, molde, setMolde(i), flat} */
function exportar(acao,piece){const[nome,fn]=ACOES[acao],{src,info}=piece;
 const faz=com=>{const c=com?compose(src,info,piece.molde):src;closeSheet();Promise.resolve(fn(c,info.title)).finally(()=>{if(com&&acao!=='print')free(c);});};
 const mini=com=>{const c=com?compose(src,info,piece.molde,{k:.1}):(()=>{const[d,g]=canvas(256,Math.round(256*AH/AW));g.drawImage(src,0,0,d.width,d.height);return d;})();const u=c.toDataURL('image/jpeg',.85);free(c);return el('img',{src:u,alt:''});};
 const opts=el('div',{class:'qopts'});
 if(!piece.flat)opts.append(el('button',{type:'button',class:'qopt',id:'qcom',on:()=>faz(true)},mini(true),el('b',{},'Com moldura'),el('small',{},MOLDURAS[piece.molde].nome)));
 opts.append(el('button',{type:'button',class:'qopt',id:'qsem',on:()=>faz(false)},mini(false),el('b',{},'Sem moldura'),el('small',{},'só a pintura')));
 const kids=[opts];if(!piece.flat)kids.push(chips(piece.molde,i=>{piece.setMolde(i);exportar(acao,piece);}));
 if(acao==='print')kids.push(el('p',{},'Na janela de impressão, escolha a impressora ou “Salvar como PDF”.'));
 kids.push(el('button',{type:'button',class:'btn',id:'qcancel',on:closeSheet},'Cancelar'));
 sheet(nome+' a obra',...kids);}
let avisoT=0;
function aviso(t){let a=document.getElementById('qaviso');if(!a){a=el('div',{id:'qaviso',role:'status'});document.body.append(a);}a.textContent=t;a.hidden=false;clearTimeout(avisoT);avisoT=setTimeout(()=>a.hidden=true,3200);}

/* ---------- acervo: IndexedDB; sem ele, localStorage (poucas obras menores) ou só a memória ---------- */
const MAXG=40,FB='ac-galeria-fb',MAXFB=4;let dbp=null,mem=[];
function db(){return dbp||(dbp=new Promise((ok,no)=>{if(!window.indexedDB)return no(Error('sem IndexedDB'));const r=indexedDB.open('arte-e-caos-galeria',1),t=setTimeout(()=>no(Error('IndexedDB não respondeu')),4000);r.onupgradeneeded=()=>r.result.createObjectStore('obras',{keyPath:'id',autoIncrement:true});r.onsuccess=()=>{clearTimeout(t);ok(r.result);};r.onerror=()=>{clearTimeout(t);no(r.error);};}).catch(e=>{dbp=null;throw e;}));}
async function tx(mode,fn){const d=await db();return new Promise((ok,no)=>{const t=d.transaction('obras',mode),st=t.objectStore('obras'),out=fn(st);t.oncomplete=()=>ok(out&&out.result);t.onerror=t.onabort=()=>no(t.error);});}
const readURL=blob=>new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=no;r.readAsDataURL(blob);});
function loadImg(x){return new Promise((ok,no)=>{const u=typeof x==='string'?x:URL.createObjectURL(x),i=new Image(),fim=()=>{if(typeof x!=='string')URL.revokeObjectURL(u);};i.onload=()=>{fim();ok(i);};i.onerror=()=>{fim();no(Error('imagem ilegível'));};i.src=u;});}
function fbRead(){try{return JSON.parse(localStorage.getItem(FB))||mem;}catch(e){return mem;}}
function fbWrite(a){mem=a;for(let n=a.length;n>=0;n--){try{localStorage.setItem(FB,JSON.stringify(a.slice(0,n)));return n===a.length;}catch(e){}}return false;}
async function fbPut(o){const r={...o};if(r.art){const i=await loadImg(r.art),k=Math.min(1,1100/i.width),[c,g]=canvas(Math.round(i.width*k),Math.round(i.height*k));g.drawImage(i,0,0,c.width,c.height);r.art=c.toDataURL('image/jpeg',.82);free(c);}
 if(r.id==null)r.id=-Date.now();fbWrite([r,...fbRead().filter(v=>v.id!==r.id)].sort((a,b)=>b.when-a.when).slice(0,MAXFB));return r.id;}
const porData=a=>a.sort((x,y)=>y.when-x.when);
/* quadros da versão anterior: guardavam a imagem já emoldurada (3000 px, arte em 220,220) */
async function migrar(o){if(o.v===2||!o.blob)return o;try{const i=await loadImg(o.blob),n={id:o.id,v:2,when:o.when,title:o.title,data:o.data,seed:(o.when%1e9)|1,mapa:'',list:[],moldura:molde,thumb:o.thumb};
  if(i.width===3000){const[c,g]=canvas(AW,AH);g.drawImage(i,220,220,AW,AH,0,0,AW,AH);n.art=toBlob(c.toDataURL('image/jpeg',.93));const t=compose(c,n,n.moldura,{legenda:false,k:.16});n.thumb=t.toDataURL('image/jpeg',.85);free(t);free(c);}
  else{n.art=o.blob;n.flat=true;}
  await Galeria.write(n);return n;}catch(e){console.warn('galeria: obra antiga',e);return o;}}
const Galeria={
 async write(o){try{return await tx('readwrite',s=>s.put(o));}catch(e){ /* alguns navegadores não guardam Blob */
   if(!o.art||typeof o.art==='string')throw e;const art=await readURL(o.art);return tx('readwrite',s=>s.put({...o,art}));}},
 async list(){let a;try{a=(await tx('readonly',s=>s.getAll()))||[];}catch(e){return porData(fbRead().slice());}
  const soltas=fbRead();if(soltas.length){try{for(const v of soltas){const r={...v};delete r.id;await Galeria.write(r);}fbWrite([]);a=(await tx('readonly',s=>s.getAll()))||a;}catch(e){}}
  const out=[];for(const o of a)out.push(await migrar(o));return porData(out);},
 async put(o){let id;try{id=await Galeria.write(o);}catch(e){return fbPut(o);}
  try{const a=porData((await tx('readonly',s=>s.getAll()))||[]);for(const v of a.slice(MAXG))await Galeria.del(v.id);}catch(e){}return id;},
 async del(id){fbWrite(fbRead().filter(v=>v.id!==id));try{await tx('readwrite',s=>s.delete(id));}catch(e){}}};
let chain=Promise.resolve();
const fila=fn=>chain=chain.then(fn).catch(e=>{console.warn('galeria',e);aviso('Não deu para guardar na galeria deste navegador');});
/* pendura (ou atualiza) a obra da rodada */
function keep(){const m=meta;if(!m||!art||!m.n)return;
 const t=compose(art,m,molde,{legenda:false,k:.16}),thumb=t.toDataURL('image/jpeg',.85);free(t);
 const o={v:2,when:m.when,title:m.title,data:m.data,seed:m.seed,mapa:m.mapa,list:m.list,moldura:molde,thumb},blob=m.art||(m.art=toBlob(art.toDataURL('image/jpeg',.93)));
 fila(async()=>{o.art=blob;if(m.id!=null)o.id=m.id;m.id=await Galeria.put(o);});}

/* tela de resultado */
let ui=null,recompT=0;
function setMolde(i){molde=clampInt(i,MOLDURAS.length);store('ac-moldura',molde);refresh();}
const atual=()=>art&&meta&&{src:art,info:meta,get molde(){return molde;},setMolde};
function buildResult(){if(ui)return;const row=document.getElementById('resrow');if(!row)return;
 const input=el('input',{id:'qtitle',type:'text',maxlength:'48','aria-label':'Título do quadro',placeholder:'Dê um título à obra'});
 ui={input,note:el('small',{id:'qnote'}),
  frame:el('button',{class:'btn qb',type:'button',id:'qframe',on:()=>setMolde((molde+1)%MOLDURAS.length)}),
  title:el('button',{class:'btn qb',type:'button',on:()=>{if(!meta)return;let t;do{t=TITULOS[Math.random()*TITULOS.length|0];}while(t===meta.title);meta.title=t;refresh();}},'Outro título')};
 input.onchange=()=>{const t=input.value.trim();if(meta&&t){meta.title=t;refresh();}};
 input.onkeydown=e=>{if(e.key==='Enter')input.blur();};
 row.after(el('div',{id:'qtools',class:'row'},input,ui.title,ui.frame,ui.note));
 const b=(id,txt,fn)=>el('button',{class:'btn qb',type:'button',id,on:fn},txt),exp=a=>()=>{const p=atual();if(p)exportar(a,p);};
 row.append(b('qprintbtn','Imprimir',exp('print')),b('qsave','Salvar',exp('save')),b('qshare','Compartilhar',exp('share')),b('qgal2','Galeria',()=>openGallery('result')));}
function sync(){if(!ui||!meta)return;ui.input.value=meta.title;ui.frame.textContent='Moldura: '+MOLDURAS[molde].nome;ui.note.textContent=meta.n?'Pendurada na sua galeria em '+meta.data:'';}
function refresh(){if(!art||!meta)return;sync();clearTimeout(recompT);recompT=setTimeout(()=>{if(!art||!meta)return;finalize();APP.obra=full.url;const img=document.getElementById('obra');if(img)img.src=full.url;keep();},30);}
function onResult(){buildResult();sync();keep();}

/* ---------- galeria: parede de museu ---------- */
let scr=null,back='menu',pedido=0;
function openGallery(from){back=from;if(!scr){scr=el('div',{id:'gallery',class:'screen'});scr.hidden=true;document.body.append(scr);}APP.show('gallery');showList();}
const quem=o=>(o.list&&o.list.length)?o.list.map(x=>x.nome).join(', '):'Coletivo do ateliê';
const dataDe=o=>o.when?hoje(new Date(o.when)):o.data;
const placa=o=>el('span',{class:'qplaca'},el('b',{},o.title),el('time',{},dataDe(o)),el('small',{},quem(o)));
async function showList(){const n=++pedido;closeSheet();
 scr.replaceChildren(el('h2',{},'Sua galeria'),el('p',{},'Pendurando os quadros…'));
 let all=[],erro=false;try{await chain;all=await Galeria.list();}catch(e){console.warn(e);erro=true;}
 if(n!==pedido)return;
 const wall=el('div',{class:'qwall'});
 const F=APP.fav;if(F)all=[...all].sort((a,b)=>F.tem('obra:'+b.id)-F.tem('obra:'+a.id));
 for(const o of all){const it=el('button',{class:'gitem',type:'button',on:()=>showOne(o)},el('span',{class:'qhang'},el('img',{src:o.thumb,alt:o.title})),placa(o));if(F)it.append(F.estrela('obra:'+o.id,showList));wall.append(it);}
 scr.replaceChildren(el('h2',{},'Sua galeria'),all.length?wall:el('p',{},erro?'Este navegador não deixa guardar a galeria (modo privado?).':'A parede está esperando. Termine uma rodada e a obra é pendurada aqui.'),
  el('p',{},all.length+(all.length===1?' quadro guardado':' quadros guardados')+' neste aparelho (máximo '+MAXG+')'),el('div',{class:'row'},el('button',{class:'btn',type:'button',id:'gback',on:()=>{pedido++;APP.show(back);}},'Voltar')));
 scr.scrollTop=0;}
async function showOne(o){const n=++pedido;let src;
 try{src=await loadImg(o.art||o.blob);}catch(e){src=null;}
 if(n!==pedido)return;
 const flat=!!(o.flat||o.v!==2);let mi=clampInt(o.moldura==null?molde:o.moldura,MOLDURAS.length);
 const img=el('img',{class:'gbig',alt:o.title}),info={title:o.title,data:dataDe(o),seed:o.seed,mapa:o.mapa,list:o.list||[]};
 const desenha=()=>{if(!src){img.src=o.thumb;return;}if(flat){img.src=o.thumb;return;}const c=compose(src,info,mi,{legenda:false,k:.42});img.src=c.toDataURL('image/jpeg',.9);free(c);};
 desenha();
 const piece=src&&{src,info,flat,get molde(){return mi;},setMolde(i){mi=i;o.moldura=i;desenha();
   const t=compose(src,info,i,{legenda:false,k:.16});o.thumb=t.toDataURL('image/jpeg',.85);free(t);if(meta&&meta.id===o.id&&art){molde=i;refresh();}else fila(async()=>{await Galeria.put(o);});
   const cs=scr.querySelectorAll('.qchip');cs.forEach((x,j)=>x.setAttribute('aria-pressed',String(j===i)));}};
 const row=el('div',{class:'row'}),b=(id,txt,fn)=>el('button',{class:'btn',type:'button',id,on:fn},txt);
 if(piece)row.append(b('gprint','Imprimir',()=>exportar('print',piece)),b('gsave','Salvar',()=>exportar('save',piece)),b('gshare','Compartilhar',()=>exportar('share',piece)));
 if(src&&window.PiscaShare)PiscaShare.botao(row,()=>{const c=flat?src:compose(src,info,mi,{k:.45});
  return{jogo:'Arte & Caos',tipo:'card',titulo:'Da minha galeria',destaque:'“'+info.title+'”',linhas:(info.list||[]).slice(0,6).map(x=>[x.nome,x.pct+'%']),imagem:c,cores:{fundo:'#24130f',tinta:'#f3ead0',realce:'#f4bc24'},legenda:'“'+info.title+'”, pintado no Arte & Caos'};},{texto:'Compartilhar cartão'});
 row.append(b('gdel','Apagar',()=>sheet('Apagar “'+o.title+'”?',el('p',{},'O quadro sai da parede e não dá para desfazer.'),el('div',{class:'row'},
   b('gdelok','Apagar',async()=>{closeSheet();await chain;await Galeria.del(o.id);if(meta&&meta.id===o.id){meta.n=0;sync();}showList();}),b('gdelno','Cancelar',closeSheet)))),
  b('gvolta','Voltar',showList));
 const parede=el('div',{class:'qwall um'},el('div',{class:'gitem'},el('span',{class:'qhang'},img),placa(o)));
 scr.replaceChildren(parede,...(piece&&!flat?[chips(mi,i=>piece.setMolde(i))]:[]),row);scr.scrollTop=0;}

/* ---------- godê ---------- */
function store(k,v){try{localStorage.setItem(k,v);}catch(e){}}
function load(k){try{return +localStorage.getItem(k)||0;}catch(e){return 0;}}
let btn=null,pot=null,ico=null,lastBrush=clampInt(load('ac-ultimo')||1,PINCEL.length)||1,shownArt=-1;
const myArt=()=>APP.G&&APP.G.players[APP.me]?APP.G.players[APP.me].a:APP.cfg.art;
function sample(cv,b,c,a){const g=cv.getContext('2d'),s=cv.width/76;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,cv.width,cv.height);
 if(!b){g.setTransform(s,0,0,s,0,0);line(g,[28,8,48,24],3,'#2b2230');line(g,[48,8,28,24],3,'#2b2230');return;}
 g.setTransform(s,0,0,s,0,0);
 if(b===6){g.translate(38,16);g.scale(.7,.7);motif(g,rng(3),a,c);return;}
 g.scale(.8,.8);render(g,{k:3,b,c,a,own:true,more:true,s:41,d0:b===5?0:30,p:[13,24,34,15,54,24,83,15]},s*.8);}
function paintUI(){if(!btn)return;const a=myArt(),b=APP.input.brush,t=APP.input.tint,c=colorOf(a,t);shownArt=a;
 btn.classList.toggle('on',!!b);btn.style.setProperty('--tinta',c);btn.setAttribute('aria-label',b?'Pincel: '+PINCEL[b]:'Pincel desligado');
 const g=ico.getContext('2d');g.clearRect(0,0,56,56);g.save();g.translate(28,28);g.rotate(.75);g.fillStyle='#8a5a32';g.fillRect(-3,2,6,22);g.fillStyle='#c9ccd1';g.fillRect(-5,-6,10,9);g.fillStyle=c;g.beginPath();g.moveTo(-5,-6);g.quadraticCurveTo(-9,-16,1,-25);g.quadraticCurveTo(9,-16,5,-6);g.fill();g.strokeStyle='#2b2230';g.lineWidth=1.5;g.stroke();g.restore();
 btn.querySelector('span').textContent=b?PINCEL[b]:'PINCEL';
 pot.querySelectorAll('.gbrush').forEach((x,i)=>{x.setAttribute('aria-pressed',i===b);sample(x.firstElementChild,i,c,a);});
 pot.querySelectorAll('.gcolor').forEach((x,i)=>{x.setAttribute('aria-pressed',i===t);x.style.background=PALETA[i]||inkOf(a);});}
function setBrush(b){APP.input.brush=b=clampInt(b,PINCEL.length);if(b){lastBrush=b;store('ac-ultimo',b);}store('ac-pincel',b);paintUI();}
function setTint(t){APP.input.tint=clampInt(t,PALETA.length);store('ac-cor',APP.input.tint);paintUI();}
function openPot(v){if(!pot)return;pot.hidden=!v;btn.setAttribute('aria-expanded',v);if(v)paintUI();}
function tap(e,fn){e.addEventListener('pointerdown',ev=>{ev.preventDefault();ev.stopPropagation();fn();});e.addEventListener('click',ev=>{if(ev.detail===0)fn();});} /* pointerdown: funciona com outro dedo no direcional */
function buildUI(){
 if(!document.querySelector('link[href$="paint.css"]'))document.head.append(el('link',{rel:'stylesheet',href:'client/paint.css'}));
 const acts=document.getElementById('acts'),ctl=document.getElementById('ctl');if(!acts||!ctl)return;
 ico=el('canvas',{width:'56',height:'56'});btn=el('button',{id:'brushbtn',type:'button','aria-expanded':'false'},ico,el('span',{},'PINCEL'));acts.prepend(btn);
 pot=el('div',{id:'gode',role:'dialog','aria-label':'Godê de pintura'});pot.hidden=true;
 const bs=el('div',{class:'gbrushes'});PINCEL.forEach((n,i)=>{const b=el('button',{class:'gbrush',type:'button'},el('canvas',{width:'152',height:'64'}),el('small',{},n));tap(b,()=>{setBrush(i);if(!i)openPot(false);});bs.append(b);});
 const cs=el('div',{class:'gcolors'});PALETA.forEach((c,i)=>{const b=el('button',{class:'gcolor'+(i?'':' own'),type:'button','aria-label':PNOME[i],title:PNOME[i]});tap(b,()=>{setTint(i);if(!APP.input.brush)setBrush(lastBrush);openPot(false);});cs.append(b);});
 const x=el('button',{class:'gclose',type:'button','aria-label':'Fechar godê'},'✕');tap(x,()=>openPot(false));
 pot.append(x,bs,cs);ctl.append(pot);
 tap(btn,()=>openPot(pot.hidden));
 const cv=document.getElementById('cv');if(cv)cv.addEventListener('pointerdown',()=>openPot(false));
 APP.input.brush=clampInt(load('ac-pincel'),PINCEL.length);APP.input.tint=clampInt(load('ac-cor'),PALETA.length);molde=clampInt(load('ac-moldura'),MOLDURAS.length);
 paintUI();
 const main=document.getElementById('mainrow');if(main)main.append(el('button',{class:'btn',type:'button',id:'qgal',on:()=>openGallery('menu')},'Galeria'));
 buildResult();
}
addEventListener('keydown',e=>{if(APP.screen!==null||e.repeat||e.ctrlKey||e.metaKey||e.altKey||/INPUT|TEXTAREA/.test(e.target.tagName))return;
 if(e.key==='q'||e.key==='Q'){setBrush(APP.input.brush?0:lastBrush);openPot(false);}});

APP.paint={write:writeText,marca:(x,y,f)=>add({k:4,a:0,x,y,f,s:newSeed()}),
 reset(){lg.clearRect(0,0,W,H);cover.fill(0);wet.fill(null);log=[];queue=[];qi=0;trails=[];bots=[];meta=null;full=null;clearTimeout(recompT);closeSheet();clearPrint();if(art){art.width=art.height=0;art=null;}openPot(false);shownArt=-1;},
 draw(ctx,G){lastG=G;if(G.players[APP.me]&&G.players[APP.me].a!==shownArt)paintUI();
  if(!APP.paused){botPaint(G);const now=performance.now();for(const p in trails){const t=trails[p];if(t&&now-t.at>200)commit(+p,true);}}
  work(5);
  /* sutil no jogo: perigos, itens e artistas continuam por cima e legíveis */
  ctx.save();ctx.globalAlpha=.62;ctx.drawImage(layer,0,0);
  for(const p in trails){const t=trails[p];if(!t||(t.b!==1&&t.b!==2&&t.b!==5)||t.p.length<4)continue;ctx.globalAlpha=t.b===2?.26:t.b===1?.85:.9;line(ctx,t.p,t.b===2?27:t.b===1?18:6,t.c);} /* pincelada ainda molhada */
  ctx.restore();},
 picture,
 brush:setBrush,tint:setTint,gallery:openGallery,MOLDURAS,Galeria,PALETA,PINCEL,
 stats:()=>({marcas:log.length,contrib:contrib(lastG)})
};
buildUI();
})();
