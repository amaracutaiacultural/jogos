/* Ícones, distintivos das bombas especiais e áreas de perigo (agente ESPECIAIS). Carregar após render.js. */
(()=>{
'use strict';
const CREAM='#fff3d6',RED='#c4372b',GOLD='#d9a62f';
const line=(g,pts,c,w)=>{g.strokeStyle=c;g.lineWidth=w;g.lineCap=g.lineJoin='round';g.beginPath();pts.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.stroke();};
const dot=(g,x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,7);g.fill();};

/* emblema de cada bomba especial, desenhado num quadrado de -10..10 */
const EMB={
 aquarela(g){path(g,[0,-10, 9,2, 6,7, 0,11, -6,7, -9,2, 0,-10],'#69b7d9',2);dot(g,-3,3,2.4,'#e8f8ff');},
 nanquim(g){rr(g,-7,-2,14,12,3,'#1b1620',2);rr(g,-3,-7,6,6,1,'#8a562a',1.5);line(g,[[2,-9],[9,-10]],'#1b1620',2);dot(g,-3,2,2,'#8a86a0');},
 spray(g){rr(g,-7,-3,10,14,3,'#c9ced6',2);rr(g,-6,1,8,5,0,'#c94f2c',0);rr(g,-5,-8,6,5,1,'#444',1.5);for(const[x,y,c]of[[5,-8,'#e2467a'],[9,-11,'#2f8fd0'],[9,-4,'#f4b81c'],[6,-3,'#6b9a46']])dot(g,x,y,2,c);},
 oleo(g){path(g,[-7,-8, 5,-9, 8,5, 6,10, -6,10, -9,6, -7,-8],'#d9d6cc',2);rr(g,-8,0,15,6,1,'#a3682a',0);rr(g,-5,-11,8,4,1,'#444',1.5);path(g,[4,4, 12,8, 8,11, 3,10, 4,4],'#e9a12c',1.5);},
 cubista(g){path(g,[-10,-10, 0,-10, 0,0, -10,0],'#c97b3a',1.5);path(g,[0,-10, 10,-4, 0,0],'#3d6f8f',1.5);path(g,[-10,0, 0,0, -4,10],'#8a9a5a',1.5);path(g,[0,0, 10,-4, 9,10, -4,10],'#e8d3a0',1.5);line(g,[[2,3],[6,7]],INK,2);line(g,[[6,3],[2,7]],INK,2);},
 colagem(g){path(g,[-10,-7, 2,-10, 5,3, -7,6],'#efe4c8',1.5);path(g,[-2,-3, 10,-5, 9,9, -1,10],'#c96f5a',1.5);line(g,[[-6,-3],[0,-4]],INK,1.2);rr(g,-1,-6,10,5,0,'#e9d27a',1);},
 gravura(g){rr(g,-9,-9,18,18,2,'#b9783b',2);for(let i=-1;i<2;i++)line(g,[[-6,i*5+1],[6,i*5-2]],'#4a2a14',1.8);path(g,[2,0, 11,9, 8,11, 0,3],'#c9d2da',1.5);},
 arco(g){['#c4372b','#e98a2b','#f4d13c','#5d9a4a','#2f7fc0','#7a4a9a'].forEach((c,i)=>{g.strokeStyle=c;g.lineWidth=2.3;g.beginPath();g.arc(0,6,13-i*2,Math.PI,0);g.stroke();});},
 grude(g){ell(g,0,3,10,7,'#8b3fc4',2);ell(g,-5,-4,4,4,'#8b3fc4',1.5);ell(g,6,-6,3,3,'#8b3fc4',1.5);dot(g,-3,1,2,CREAM);},
 mina(g){g.save();g.rotate(-.5);path(g,[-9,-5, 4,-6, 8,0, 4,6, -9,5, -9,-5],'#d9d6cc',1.8);rr(g,-9,-5,4,10,0,'#8a86a0',1);rr(g,7,-3,4,6,1,'#c4372b',1.5);g.restore();dot(g,7,7,3.5,'#2f8fd0');dot(g,1,9,2,'#2f8fd0');},
 trincha(g){g.save();g.rotate(.6);rr(g,-3,-12,6,10,2,'#8a5a32',1.5);rr(g,-9,-3,18,5,1,'#c9ced6',1.5);path(g,[-9,2, 9,2, 9,9, 5,7, 2,11, -2,8, -6,11, -9,8, -9,2],'#2f8f6f',1.5);g.restore();},
 fileira(g){rr(g,-11,-7,22,14,2,'#d9a95a',2);for(const x of[-6,0,6])dot(g,x,0,2.6,INK);line(g,[[-8,-10],[8,-10]],'#c4372b',2);line(g,[[5,-12],[9,-10],[5,-8]],'#c4372b',1.5);},
 controle(g){rr(g,-7,-5,14,16,3,'#4d4a5a',2);dot(g,0,1,4,'#e0443a');dot(g,-3,8,1.4,CREAM);dot(g,3,8,1.4,CREAM);line(g,[[3,-5],[7,-11]],INK,2);dot(g,7,-11,2,'#e0443a');}
};
const TAG={grude:'#ead9f7',aquarela:'#dff3fb',nanquim:'#efe9da',spray:'#ffe9ef',oleo:'#fbe7bd',cubista:'#f3e6c4',colagem:'#e6dcc0',gravura:'#f6d9a8',arco:'#ffffff',controle:'#d8d2e8',mina:'#d8ecd0',trincha:'#d5efe4',fileira:'#f6e2bd'};

/* distintivo sobre a bomba: etiqueta redonda grande, legível no celular */
function badge(t,g,b,px,py,now){const s=1+Math.sin(now*7)*.05;g.save();g.translate(px-15,py+8);g.scale(s,s);ell(g,0,0,15,15,TAG[t],2.5);EMB[t](g);g.restore();}
for(const t in EMB)APP.bombArt[t]=(g,b,px,py,now)=>badge(t,g,b,px,py,now);

/* ---------- ícones 52x52 ---------- */
function icon(k,bg,ring,draw){const[c,g]=mk(52,52);ell(g,26,26,23,23,bg,3.5);if(ring){g.strokeStyle=ring;g.lineWidth=3.5;g.beginPath();g.arc(26,26,19.5,0,7);g.stroke();}draw(g);APP.icons[k]=c;return c;}
const bombIcon=t=>icon('b_'+t,t==='arco'?'#fbe6a2':'#cfe0d8',t==='arco'?GOLD:null,g=>{
 ell(g,23,30,14,13,'#4a3d55',2.5);rr(g,17,13,12,8,2,'#d9d6cc',2);path(g,[23,13, 24,5, 33,9],null,2.5,false);dot(g,34,9,3,'#ff8a1f');dot(g,17,26,2.5,'rgba(255,255,255,.7)');
 g.save();g.translate(33,34);ell(g,0,0,13,13,TAG[t],2);g.scale(.95,.95);EMB[t](g);g.restore();});
for(const t of ['aquarela','nanquim','spray','oleo','cubista','colagem','gravura','arco','mina','trincha','fileira','grude'])bombIcon(t);
icon('balde',CREAM,null,g=>{g.strokeStyle=INK;g.lineWidth=2.5;g.beginPath();g.arc(26,21,13,Math.PI,0);g.stroke();path(g,[12,21, 40,21, 36,43, 16,43, 12,21],'#c9ced6',2.5);ell(g,26,21,14,5,'#e0443a',2);path(g,[31,22, 37,22, 37,33, 34,36, 31,33, 31,22],'#e0443a',1.5);line(g,[[18,29],[20,39]],'rgba(255,255,255,.8)',2);});
icon('luva',CREAM,null,g=>{path(g,[17,43, 16,31, 9,24, 13,20, 18,25, 18,12, 23,11, 24,23, 26,9, 31,9, 30,23, 34,12, 38,13, 36,28, 34,43, 17,43],'#e9b23c',2.5);rr(g,16,37,20,7,2,'#4a6fa5',2);dot(g,25,30,4,'#2f8fd0');dot(g,30,33,2,'#2f8fd0');});
icon('rodo',CREAM,null,g=>{g.save();g.translate(27,26);g.rotate(.55);rr(g,-3,-17,6,22,2,'#8a5a32',2);rr(g,-15,4,30,6,2,'#c9ced6',2);rr(g,-15,10,30,4,1,'#333',1.5);g.restore();line(g,[[8,35],[17,44]],'#e2467a',4);line(g,[[9,26],[14,31]],'#e2467a',3);});
icon('demao','#fbe6a2',GOLD,g=>{for(const[x,y,c]of[[20,22,'#8fc9d8'],[31,29,'#4f9fb8']])path(g,[x-11,y-10, x,y-13, x+11,y-10, x+9,y+5, x,y+13, x-9,y+5, x-11,y-10],c,2.5);line(g,[[26,28],[30,33],[37,24]],'#fff',3);});
icon('fixador',CREAM,null,g=>{rr(g,13,19,17,24,4,'#7a6aa8',2.5);rr(g,16,11,11,9,2,'#c9ced6',2);rr(g,18,7,6,5,1,'#c4372b',1.5);rr(g,15,27,13,9,1,CREAM,1.5);for(const[x,y,r]of[[34,11,2.5],[40,8,2],[40,15,3],[35,19,2],[43,22,2]])dot(g,x,y,r,'#7a6aa8');line(g,[[32,42],[43,42]],INK,3);dot(g,37,37,4,'#7a6aa8');});
for(const[n,c]of[['Azul','#2f8fd0'],['Laranja','#f5821f'],['Verde','#2fa84a']])icon('gato'+n,'#fff6e0',c,g=>{g.save();g.translate(26,29);path(g,[-14,-6,-13,-19,-4,-12,4,-12,13,-19,14,-6,12,8,0,13,-12,8,-14,-6],c,2.5);dot(g,-6,-1,2.6,INK);dot(g,6,-1,2.6,INK);dot(g,0,5,2,'#ff8fa8');g.restore();});
icon('controle','#cfe0d8',null,g=>{g.save();g.translate(25,28);g.scale(1.6,1.6);EMB.controle(g);g.restore();});
icon('solvente',CREAM,null,g=>{rr(g,16,18,20,24,4,'#7fb6a8',2.5);rr(g,21,10,10,9,2,'#555',2);rr(g,19,25,14,11,1,CREAM,1.5);path(g,[26,27, 30,32, 26,35, 22,32, 26,27],'#3f8f80',1);dot(g,41,19,3,'#7fb6a8');dot(g,39,11,2,'#7fb6a8');dot(g,11,37,2.5,'#7fb6a8');});
icon('rolo',CREAM,null,g=>{g.save();g.translate(26,26);g.rotate(-.35);rr(g,-16,-15,30,13,5,'#e2467a',2.5);line(g,[[-10,-11],[6,-11]],'rgba(255,255,255,.7)',2);line(g,[[14,-8],[18,-8],[18,2],[0,4],[0,9]],INK,2.5);rr(g,-4,8,8,14,3,'#8a5a32',2);g.restore();});
icon('carimbo',CREAM,null,g=>{ell(g,26,13,8,7,'#a8452f',2.5);rr(g,22,17,8,11,2,'#8a5a32',2);rr(g,12,27,28,8,3,'#a86a33',2.5);rr(g,13,39,26,6,1,null,0);line(g,[[14,42],[19,45],[24,39]],'#3f7a3a',3);line(g,[[27,42],[39,41]],'#3f7a3a',3);});
icon('borracha','#fbe6a2',GOLD,g=>{g.save();g.translate(26,25);g.rotate(-.55);rr(g,-16,-9,32,18,4,'#e88a9a',2.5);rr(g,-16,-9,13,18,3,'#4a6fa5',2);line(g,[[3,-4],[11,-4]],'rgba(255,255,255,.7)',2);g.restore();for(const[x,y]of[[13,41],[19,43],[36,40]])ell(g,x,y,2.5,1.5,'#e88a9a',1);});
icon('dourada','#4a2f55',null,g=>{rr(g,11,9,30,34,3,'#c8912f',3);rr(g,16,14,20,24,2,'#f2c957',2);rr(g,20,18,12,16,1,'#fff1c9',1.5);for(const[x,y]of[[12,10],[40,10],[12,42],[40,42]])ell(g,x,y,3,3,'#ffe28a',1.5);line(g,[[23,30],[29,22]],'#fff',2.5);});
const CUR='#4b2a5e';
icon('lata',CUR,null,g=>{rr(g,13,13,22,26,3,'#c9ced6',2.5);ell(g,24,13,11,4,'#8a86a0',2);rr(g,13,21,22,9,0,'#d9a62f',1.5);dot(g,35,31,3,INK);path(g,[36,31, 41,35, 40,41, 36,38, 36,31],'#4fb3bf',1.5);dot(g,42,45,2.5,'#4fb3bf');});
icon('aguada',CUR,null,g=>{path(g,[13,18, 39,18, 35,43, 17,43, 13,18],'#dff3fb',2.5);path(g,[16,31, 36,31, 34,41, 18,41, 16,31],'#a9d4e4',0);line(g,[[31,8],[24,32]],INK,4);line(g,[[31,8],[27,21]],'#8a5a32',2.5);dot(g,11,33,2,'#a9d4e4');});
icon('troca',CUR,null,g=>{rr(g,8,10,17,20,2,CREAM,2);rr(g,27,23,17,20,2,CREAM,2);dot(g,16,20,5,'#e2467a');dot(g,35,33,5,'#2f8fd0');line(g,[[29,12],[37,12],[37,19]],'#ffcf4d',3);line(g,[[33,16],[37,20],[41,16]],'#ffcf4d',2.5);line(g,[[22,41],[15,41],[15,34]],'#ffcf4d',3);line(g,[[11,37],[15,33],[19,37]],'#ffcf4d',2.5);});
icon('bloqueio',CUR,null,g=>{rr(g,13,12,26,30,2,CREAM,2.5);line(g,[[18,19],[34,19]],'#b9a98a',1.5);line(g,[[18,35],[34,35]],'#b9a98a',1.5);line(g,[[18,21],[34,34]],RED,4);line(g,[[34,21],[18,34]],RED,4);});
icon('fresca',CUR,null,g=>{path(g,[10,16, 18,9, 30,13, 41,10, 42,24, 37,24, 36,34, 32,34, 31,23, 24,23, 23,42, 17,42, 17,23, 11,23, 10,16],'#4fb3bf',2.5);dot(g,21,16,2.5,'#e8fbff');dot(g,39,39,3,'#4fb3bf');});
icon('critica',CUR,null,g=>{path(g,[9,13, 26,8, 43,13, 42,30, 30,33, 22,43, 22,33, 10,30, 9,13],CREAM,2.5);line(g,[[17,17],[24,20]],INK,3);line(g,[[35,17],[28,20]],INK,3);line(g,[[20,29],[26,25],[32,29]],RED,3);});
icon('orcamento',CUR,null,g=>{path(g,[12,21, 18,16, 34,16, 40,21, 43,38, 36,43, 16,43, 9,38, 12,21],'#a86a33',2.5);line(g,[[18,16],[34,16]],INK,3);ell(g,26,31,8,8,null,2);line(g,[[20,37],[32,25]],RED,3);ell(g,39,10,4,4,GOLD,1.5);line(g,[[32,13],[36,9]],CREAM,1.5);});
icon('crise',CUR,null,g=>{g.strokeStyle='#ffcf4d';g.lineWidth=4;g.beginPath();for(let t=0;t<14;t+=.3){const r=t*1.25;g.lineTo(26+Math.cos(t)*r,26+Math.sin(t)*r);}g.stroke();});

/* ---------- barreira de colagem (64x84) ---------- */
const COLA=(()=>{const[c,g]=mk(T,T+20);g.translate(0,20);ell(g,34,59,28,7,'rgba(20,5,0,.35)',0);
 path(g,[5,-4, 30,-10, 58,-3, 62,28, 57,58, 30,62, 7,57, 3,26],'#e9dcbb',3);
 path(g,[8,2, 33,-5, 38,26, 12,30],'#c96f5a',1.5);path(g,[30,12, 57,6, 55,38, 34,40],'#4d7f9a',1.5);path(g,[9,32, 40,28, 44,55, 12,52],'#d9b24a',1.5);path(g,[40,34, 56,32, 54,55, 36,54],'#efe4c8',1.5);
 for(let i=0;i<4;i++)line(g,[[14,37+i*4],[30+i%2*5,35+i*4]],'#5a4a3a',1.2);
 g.save();g.translate(32,-6);g.rotate(-.2);rr(g,-13,-5,26,10,0,'rgba(240,226,160,.85)',1);g.restore();return c;})();

/* ---------- desenho das áreas ---------- */
function hatch(g,x,y,col){g.save();g.beginPath();g.rect(x*T+4,y*T+4,T-8,T-8);g.clip();g.strokeStyle=col;g.lineWidth=4;g.beginPath();for(let k=-T;k<T;k+=16){g.moveTo(x*T+k,y*T+T);g.lineTo(x*T+k+T,y*T);}g.stroke();g.restore();}
/* contorno duplo (escuro + cor) para aparecer em qualquer chão */
function frame(g,x,y,col,dash,off){g.setLineDash([]);g.strokeStyle='rgba(30,15,20,.75)';g.lineWidth=6;g.strokeRect(x*T+5,y*T+5,T-10,T-10);g.strokeStyle=col;g.lineWidth=3;g.setLineDash(dash||[]);g.lineDashOffset=off||0;g.strokeRect(x*T+5,y*T+5,T-10,T-10);g.setLineDash([]);g.lineDashOffset=0;}
const WARN={grude:'#c79aef',aquarela:'#8fd6f2',nanquim:'#f3efe6',spray:'#ff8fb4',oleo:'#ffb733',cubista:'#f4d35e',colagem:'#efe4c8',gravura:'#ff6a4a',arco:'#ffffff',mina:'#a8e08a',trincha:'#7fe0b8'};
const RAINBOW=['#ff6a5a','#ffa13c','#f9dc4a','#7fc46a','#58a8e0','#b07ad0'];
function under(g,G,now){
 const Z=G.sp?G.sp.z:[];
 for(const z of Z){const cx=(z.x+.5)*T,cy=(z.y+.5)*T;
  if(z.t==='agua'&&!(z.wait>0)){g.save();g.globalAlpha=.62*Math.min(1,z.life);ell(g,cx,cy,31,28,'#5fb0d6',0);ell(g,cx-9,cy+6,15,12,'#8fd0ea',0);ell(g,cx+10,cy-8,12,10,'#3f8fc0',0);g.globalAlpha=Math.min(1,z.life)*.9;g.strokeStyle='#e4f7ff';g.lineWidth=2;g.beginPath();g.arc(cx,cy,9+((now*9+z.x*5)%15),0,7);g.stroke();g.restore();}
  if(z.t==='grude'){g.save();g.globalAlpha=Math.min(1,z.life)*.9;ell(g,cx,cy+8,27,17,'#8b3fc4',2.5);ell(g,cx-8,cy+4,7,4,'#c79aef',0);ell(g,cx+15,cy+17,6,4,'#8b3fc4',1.5);g.restore();}
  if(z.t==='mina'&&z.armed&&!(G.players[APP.me]&&z.o===APP.me)){g.save();g.globalAlpha=.16;g.translate(cx,cy+8);g.scale(1.2,1);EMB.mina(g);g.restore();}
  else if(z.t==='mina'){g.save();g.translate(cx,cy+8);ell(g,0,4,22,11,'rgba(47,143,208,.45)',0);g.scale(1.5,1.2);EMB.mina(g);g.restore();if(z.armed&&Math.sin(now*6+z.x)>0)ell(g,cx+18,cy-12,5,5,'#ff5a3c',2);}
  if(z.t==='oleo'){g.save();g.globalAlpha=Math.min(1,z.life/.35);ell(g,cx,cy,30,27,'#8a4f16',3);ell(g,cx-5,cy-3,19,15,'#c9831f',0);line(g,[[cx-18,cy+8],[cx-4,cy+2],[cx+16,cy+9]],'#f4c45a',4);dot(g,cx-11,cy-10,4,'#fff1c9');frame(g,z.x,z.y,'#ff5a3c',[10,6],now*20);g.restore();}
 }
 /* área prevista das bombas especiais enquanto contam */
 for(const b of G.bombs){if(b.fly||!WARN[b.type])continue;const col=b.type==='arco'?RAINBOW[(now*8|0)%6]:WARN[b.type];
  for(const c of AC.SPECIAL.area(G,b)){g.fillStyle='rgba(30,10,20,.16)';g.fillRect(c.x*T+5,c.y*T+5,T-10,T-10);frame(g,c.x,c.y,col,[7,8],-now*24);}}
}
function over(g,G,now){
 const Z=G.sp?G.sp.z:[];
 for(const z of Z){
  if(z.t==='gravura'){const k=1-z.life/z.max,blink=Math.sin(now*(10+k*22))>0;
   for(const[x,y]of z.cells){const c=G.grid[y][x];if(c&&c.s===1)continue;g.save();g.globalAlpha=blink?.8:.45;hatch(g,x,y,'#c4372b');g.restore();frame(g,x,y,'#ffd36a');}
   const cx=(z.x+.5)*T,cy=(z.y+.5)*T;ell(g,cx,cy,17,17,CREAM,3);g.strokeStyle=RED;g.lineWidth=5;g.beginPath();g.arc(cx,cy,12,-Math.PI/2,-Math.PI/2+6.283*(1-k));g.stroke();APP.text(g,'!',cx,cy+1,19,INK);}
  if(z.t==='parede'&&z.life<1.2&&Math.sin(now*22)>0)frame(g,z.x,z.y,CREAM,[6,6]);
 }
 for(const p of G.players){if(!p.alive)continue;const px=(p.x+.5)*T,py=(p.y+.5)*T+24;
  if(p.gold>0&&(p.gold>.8||Math.sin(now*24)>0)){g.save();g.lineJoin='round';g.strokeStyle=INK;g.lineWidth=9;g.strokeRect(px-34,py-86,68,86);g.strokeStyle=GOLD;g.lineWidth=6;g.strokeRect(px-34,py-86,68,86);g.strokeStyle='#ffe9a0';g.lineWidth=1.5;g.strokeRect(px-31,py-83,62,80);for(const[x,y]of[[-34,-86],[34,-86],[-34,0],[34,0]])ell(g,px+x,py+y,6,6,'#f2c957',2);g.restore();}
  if(p.ghostwalk>0){g.save();g.translate(px+24,py-58);ell(g,0,0,11,11,CREAM,2);rr(g,-7,-6,12,6,2,'#e2467a',1.5);line(g,[[5,-3],[7,2],[0,3],[0,7]],INK,1.8);g.restore();APP.text(g,Math.ceil(p.ghostwalk),px-28,py-58,18,CREAM);}
  if(p.bombType&&EMB[p.bombType]){g.save();g.translate(px+23,py-20);ell(g,0,0,11,11,TAG[p.bombType],2);g.scale(.75,.75);EMB[p.bombType](g);g.restore();}
 }
}

/* pendura em cada tema de mapa, inclusive nos registrados depois deste arquivo */
function hook(A){if(!A||A.spHook)return;A.spHook=true;const u=A.under,o=A.over,w=A.wall;
 A.under=(g,G,now)=>{if(u)u.call(A,g,G,now);under(g,G,now);};
 A.over=(g,G,now)=>{if(o)o.call(A,g,G,now);over(g,G,now);};
 A.wall=k=>k==='colagem'?COLA:w.call(A,k);}
const draw=APP.draw;APP.draw=(G,now,dt)=>{if(G)hook(APP.mapArt[G.map]||APP.mapArt.gogh);draw(G,now,dt);};
APP.on((e,G)=>{
 if(e.t==='erase'){for(let i=0;i<10;i++)APP.burst(1+Math.random()*12,1+Math.random()*8,'#e88a9a',4);}
 if(e.t==='collage')APP.burst(e.x,e.y,'#efe4c8',14);
});
})();
