
/* VIEWW×VIEWH é a janela que aparece na tela (15×11 casas); W×H é o tabuleiro todo, que pode ser maior */
const T=64;
/* a janela da câmera muda no modo em pé "perto" (render.js) */
let VIEWW=15*T,VIEWH=11*T;
const INK='#2b2230';
let COLS=15,ROWS=11,W=VIEWW,H=VIEWH;
AC.onSize.push((c,r)=>{COLS=c;ROWS=r;W=c*T;H=r*T;});
function mk(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return [c,c.getContext('2d')];}
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const R=(a,b)=>a+Math.random()*(b-a);
/* traço de mão: contorno irregular e tinta levemente fora de registro, como serigrafia */
let js=99;const J=a=>{js=(js*48271)%2147483647;return (js/2147483647-.5)*a;};
function paint(g,pts,fill,line,close){
 g.lineJoin=g.lineCap='round';
 const trace=(dx,dy,j)=>{g.beginPath();g.moveTo(pts[0][0]+dx,pts[0][1]+dy);for(let i=1;i<pts.length;i++)g.lineTo(pts[i][0]+dx+J(j),pts[i][1]+dy+J(j));if(close)g.closePath();};
 if(fill){trace(1.1,.8,.5);g.fillStyle=fill;g.fill();}
 if(line){g.strokeStyle=INK;g.lineWidth=line*.72*(1+J(.25));trace(0,0,1.1);g.stroke();if(line>2.2){const ga=g.globalAlpha;g.lineWidth=.6;g.globalAlpha=ga*.35;trace(-.8,-.6,2);g.stroke();g.globalAlpha=ga;}}
}
function ell(g,x,y,rx,ry,fill,line=3,rot=0){const n=Math.max(10,Math.min(30,(rx+ry)/1.6|0)),c=Math.cos(rot),s=Math.sin(rot),p=[];for(let i=0;i<n;i++){const t=i/n*6.2832,u=Math.cos(t)*rx,v=Math.sin(t)*ry;p.push([x+u*c-v*s,y+u*s+v*c]);}paint(g,p,fill,line,true);}
function path(g,q,fill,line=3,close=true){const p=[[q[0],q[1]]];let x=q[0],y=q[1];for(let i=2;i<q.length;i+=4){for(let k=1;k<=5;k++){const t=k/5,u=1-t;p.push([u*u*x+2*u*t*q[i]+t*t*q[i+2],u*u*y+2*u*t*q[i+1]+t*t*q[i+3]]);}x=q[i+2];y=q[i+3];}paint(g,p,fill,line,close);}
function rr(g,x,y,w,h,r,fill,line=3){const p=[],m=Math.min(r,w/2,h/2),arc=(cx,cy,a)=>{for(let k=0;k<=3;k++){const t=a+k*.5236;p.push([cx+Math.cos(t)*m,cy+Math.sin(t)*m]);}};
 const side=(x1,y1,x2,y2)=>{const n=Math.max(1,Math.hypot(x2-x1,y2-y1)/14|0);for(let k=1;k<n;k++)p.push([x1+(x2-x1)*k/n,y1+(y2-y1)*k/n]);};
 arc(x+m,y+m,Math.PI);side(x+m,y,x+w-m,y);arc(x+w-m,y+m,-Math.PI/2);side(x+w,y+m,x+w,y+h-m);arc(x+w-m,y+h-m,0);side(x+w-m,y+h,x+m,y+h);arc(x+m,y+h-m,Math.PI/2);side(x,y+h-m,x,y+m);paint(g,p,fill,line,true);}
function stroke(g,x,y,x2,y2,c,w){g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.beginPath();g.moveTo(x,y);g.lineTo(x2,y2);g.stroke();}

/* ---------- artistas ---------- */
const ARTISTS=[
 {id:'vincent',nome:'Vincent',movimento:'Pós-impressionismo',cor:'#f4b81c',pele:'#efbd94',cabelo:'#d96a1d',roupa:'#f2b50f',calca:'#a8740a'},
 {id:'leonardo',nome:'Leonardo',movimento:'Renascimento',cor:'#d9331f',pele:'#eac1a0',cabelo:'#d9d4c8',roupa:'#d93a26',calca:'#7c1d12'},
 {id:'artemisia',nome:'Artemisia',movimento:'Barroco',cor:'#8b3fc4',pele:'#f0c3a2',cabelo:'#5b2b1c',roupa:'#8b3fc4',calca:'#4e2372'},
 {id:'hokusai',nome:'Hokusai',movimento:'Ukiyo-e',cor:'#35aaf5',pele:'#e8b98c',cabelo:'#4b4b55',roupa:'#3fa9f5',calca:'#1d6aa8'},
 {id:'frida',nome:'Frida',movimento:'Pintura',cor:'#24913b',pele:'#dca57c',cabelo:'#2a1b18',roupa:'#2ba446',calca:'#17662a'},
 {id:'camille',nome:'Camille',movimento:'Escultura',cor:'#19d6b0',pele:'#f2c9aa',cabelo:'#8a4a2a',roupa:'#1fcdaa',calca:'#11806b'},
 {id:'tarsila',nome:'Tarsila',movimento:'Modernismo',cor:'#ff8a14',pele:'#ecbd98',cabelo:'#241a1c',roupa:'#fa8716',calca:'#b35a08'},
 {id:'lygia',nome:'Lygia',movimento:'Neoconcretismo',cor:'#a6d11f',pele:'#eab894',cabelo:'#4a3026',roupa:'#a9d422',calca:'#5d7a10'},
 {id:'louise',nome:'Louise',movimento:'Escultura contemporânea',cor:'#f4f0e4',pele:'#eec3a6',cabelo:'#c9c7c6',roupa:'#f4f0e6',calca:'#c9c3b4'},
 {id:'warhol',nome:'Andy',movimento:'Pop art',cor:'#f466ad',pele:'#f3d0b6',cabelo:'#e9e6dc',roupa:'#f56cb2',calca:'#a92e6e'},
 {id:'basquiat',nome:'Basquiat',movimento:'Neoexpressionismo',cor:'#2a272f',pele:'#8d5a3c',cabelo:'#1f1716',roupa:'#2c2932',calca:'#151319'},
 {id:'oiticica',nome:'Hélio',movimento:'Instalação e performance',cor:'#2a2fa8',pele:'#dea880',cabelo:'#33221c',roupa:'#2f36b0',calca:'#191c66'}];

/* peças próprias dos artistas novos: tronco, tras (atrás da cabeça), nuca (de costas), rosto, topo */
const flor=(g,x,y,r,c)=>{for(let i=0;i<5;i++){const t=i*1.2566;ell(g,x+Math.cos(t)*r*.65,y+Math.sin(t)*r*.65,r*.6,r*.6,c,1.3);}ell(g,x,y,r*.42,r*.42,'#f7d352',1);};
const calota=(g,x,y,c)=>path(g,[x-27,y, x-28,y-30, x,y-28, x+28,y-30, x+27,y, x+22,y+22, x,y+21, x-22,y+22, x-27,y],c);
const brincos=(g,x,y,side,back,fn)=>{if(back)return;for(const s of side?[1]:[-1,1])fn(x+s*(side?4:26),y+(side?14:12));};
const EXTRA={
 frida:{
  tronco(g,side,back){path(g,[-22,-30, -30,-12, -25,-5, 0,-8, 25,-5, 30,-12, 22,-30, 0,-27, -22,-30],'#17662a');stroke(g,-24,-10,24,-10,'#f6ead2',3);
   if(!back){path(g,[-14,-50, -13,-34, 0,-33, 13,-34, 14,-50, 0,-54, -14,-50],'#57c46a',2);for(let i=-2;i<3;i++)ell(g,i*5,-37,2,2,i%2?'#f7d352':'#f08ab0',0);}
   stroke(g,-20,-26,20,-26,'#f7d352',3);},
  tras(g,x,y,side){ell(g,x+(side?8:0),y-4,side?27:30,27,this.c);},
  nuca(g,x,y){calota(g,x,y,this.c);stroke(g,x,y-22,x,y+18,'#5a4038',2);},
  rosto(g,x,y,side){stroke(g,x+(side?-21:-5),y-10,x+(side?-10:5),y-10,this.c,3);},
  topo(g,x,y,side,back){
   if(!back)path(g,[x-27,y-2, x-29,y-28, x,y-26, x+29,y-28, x+27,y-2, x+18,y-19, x,y-15, x-18,y-19, x-27,y-2],this.c);
   for(const s of [-1,1])path(g,[x+s*24,y-18, x+s*12,y-27, x,y-23],null,5,false);
   flor(g,x-19,y-19,6,'#f08ab0');flor(g,x+19,y-19,6,'#f29a2e');flor(g,x,y-21,7,'#d9324a');
   brincos(g,x,y,side,back,(a,b)=>ell(g,a,b,3,5,'#e8c15a',1.5));},
  c:'#2a1b18'},
 camille:{
  tronco(g,side,back){path(g,[-22,-30, -28,-10, 0,-7, 28,-10, 22,-30, 0,-27, -22,-30],'#17a386');
   if(!back){stroke(g,-20,-28,20,-28,'#d8c39c',5);rr(g,-9,-27,18,13,3,'#c3a97e',2);
    stroke(g,-6,-19,-9,-34,'#8a5a32',3);stroke(g,-9,-34,-10,-39,'#9aa0a8',3);ell(g,8,-33,4,2.5,'#b5754d',0);}
   else{stroke(g,-15,-30,15,-30,'#d8c39c',4);}},
  tras(g,x,y,side){ell(g,x+(side?22:0),y-(side?12:25),14,12,'#8a4a2a');},
  nuca(g,x,y){calota(g,x,y,'#8a4a2a');ell(g,x,y-12,15,13,'#8a4a2a');path(g,[x-9,y-13, x,y-22, x+8,y-10],null,2,false);},
  topo(g,x,y,side,back){if(back)return;path(g,[x-27,y+4, x-31,y-31, x+2,y-27, x+31,y-30, x+27,y+4, x+23,y-12, x+10,y-18, x-4,y-9, x-23,y-10, x-27,y+4],'#8a4a2a');
   for(const s of side?[1]:[-1,1])path(g,[x+s*23,y-6, x+s*31,y+8, x+s*24,y+18],null,2.5,false);},
  olho:'#2f5f8f'},
 tarsila:{
  tronco(g,side,back){path(g,[-22,-30, -29,-9, 0,-6, 29,-9, 22,-30, 0,-27, -22,-30],'#d56c0b');stroke(g,-21,-28,21,-28,'#2b2230',3);
   if(!back)path(g,[-19,-49, -8,-36, 0,-42, 8,-36, 19,-49, 8,-53, 0,-47, -8,-53, -19,-49],'#f6ead2',2);},
  tras(g,x,y,side){ell(g,x+(side?22:0),y+(side?10:14),side?12:28,side?12:13,'#241a1c');},
  nuca(g,x,y){calota(g,x,y,'#241a1c');ell(g,x,y+15,14,11,'#241a1c');stroke(g,x,y-24,x,y-4,'#6a5458',2);},
  topo(g,x,y,side,back){if(!back){path(g,[x-27,y+6, x-30,y-31, x,y-27, x+30,y-31, x+27,y+6, x+21,y-14, x+2,y-18, x-21,y-14, x-27,y+6],'#241a1c');stroke(g,x+(side?-6:0),y-26,x+(side?-2:0),y-18,'#6a5458',1.8);
     const m=x+(side?-16:0);path(g,[m-8,y+14, m-3,y+11, m,y+13, m+3,y+11, m+8,y+14, m,y+21, m-8,y+14],'#c4163a',1.5);}
   brincos(g,x,y,side,back,(a,b)=>{stroke(g,a,b-2,a,b+6,'#e8c15a',2);ell(g,a,b+11,4.5,6,'#e8c15a',1.8);});}},
 lygia:{
  tronco(g,side,back){rr(g,-11,-55,22,9,4,'#7f9f17',2);if(!back){stroke(g,-9,-48,0,-37,'#c9c9c9',1.5);stroke(g,9,-48,0,-37,'#c9c9c9',1.5);
    path(g,[-10,-35, 0,-39, 0,-24, -10,-35],'#d5dade',2);path(g,[0,-39, 11,-31, 0,-24, 0,-39],'#8f979f',2);}},
  tras(g,x,y,side){ell(g,x+(side?10:0),y+2,side?24:31,24,'#4a3026');},
  nuca(g,x,y){path(g,[x-30,y+15, x-33,y-31, x,y-28, x+33,y-31, x+30,y+15, x,y+9, x-30,y+15],'#4a3026');},
  topo(g,x,y,side,back){if(back)return;
   path(g,[x-29,y+13, x-34,y-32, x+2,y-28, x+33,y-30, x+30,y+14, x+22,y+12, x+22,y-11, x,y-14, x-22,y-9, x-22,y+12, x-29,y+13],'#4a3026');}},
 louise:{
  tronco(g,side,back){path(g,[-22,-30, -27,-9, 0,-6, 27,-9, 22,-30, 0,-27, -22,-30],'#e2ddd0');
   if(!back){path(g,[-15,-51, -9,-41, 0,-47, 9,-41, 15,-51, 0,-54, -15,-51],'#f6f1e6',2);path(g,[-14,-20, -6,-38, 4,-22, 10,-34, 17,-24],null,0,false);
    g.strokeStyle='#d5404a';g.lineWidth=2;g.beginPath();g.moveTo(-15,-18);g.bezierCurveTo(-8,-40,4,-12,13,-30);g.stroke();stroke(g,10,-25,17,-37,'#d9dde0',2);}},
  tras(g,x,y,side){ell(g,x+(side?22:0),y-(side?6:22),12,11,'#c9c7c6');},
  nuca(g,x,y){calota(g,x,y,'#c9c7c6');ell(g,x,y-6,13,12,'#dbd9d6');for(const s of [-1,1])stroke(g,x+s*22,y-12,x+s*12,y+14,'#8f8c8c',2);},
  rosto(g,x,y,side){for(const s of side?[-1]:[-1,1]){const e=x+(side?-7:s*18);stroke(g,e,y+1,e+s*3,y-1,'#b98670',1.3);stroke(g,e,y+4,e+s*3,y+5,'#b98670',1.3);
     const m=x+(side?-9:s*10);stroke(g,m,y+11,m+s*1,y+17,'#c0907a',1.3);}
    stroke(g,x+(side?-18:-7),y-17,x+(side?-6:7),y-17,'#c0907a',1.3);},
  topo(g,x,y,side,back){if(back)return;path(g,[x-27,y+2, x-28,y-31, x,y-28, x+28,y-31, x+27,y+2, x+20,y-18, x+2,y-21, x-18,y-16, x-27,y+2],'#c9c7c6');
   stroke(g,x-14,y-23,x-3,y-27,'#8f8c8c',1.8);stroke(g,x+5,y-27,x+18,y-22,'#8f8c8c',1.8);
   brincos(g,x,y,side,back,(a,b)=>ell(g,a,b,2.8,2.8,'#f6f1e6',1.3));}},
 warhol:{
  tronco(g,side,back){rr(g,-11,-55,22,9,4,'#c8448a',2);if(!back){stroke(g,-12,-49,-8,-32,'#8a6a48',2);stroke(g,12,-49,8,-32,'#8a6a48',2);
    rr(g,-12,-35,24,16,3,'#d9d6cc',2.5);ell(g,0,-27,6,6,'#3d4a5c',2);ell(g,-2,-29,1.6,1.6,'#fff',0);rr(g,5,-33,5,4,1,'#555',0);}},
  tras(g,x,y,side){path(g,[x-31,y+15, x-37,y-28, x,y-28, x+37,y-28, x+31,y+15, x+22,y+8, x,y+10, x-22,y+8, x-31,y+15],'#e9e6dc');},
  nuca(g,x,y){path(g,[x-31,y+17, x-36,y-31, x,y-28, x+36,y-31, x+31,y+17, x+18,y+12, x+9,y+23, x,y+13, x-9,y+23, x-18,y+12, x-31,y+17],'#e9e6dc');},
  rosto(g,x,y,side,f){if(f===5||f===4)return;const xs=side?[-15]:[-10,10];for(const e of xs){g.strokeStyle=INK;g.lineWidth=3;g.beginPath();g.arc(x+e,y+1,8,0,6.29);g.stroke();}
    if(side)stroke(g,x-7,y,x+4,y+2,INK,2.5);else stroke(g,x-2,y,x+2,y,INK,2.5);},
  topo(g,x,y,side,back){if(back){for(let i=-2;i<3;i++)stroke(g,x+i*9,y-20,x+i*11,y+6,'#b9b4a6',2);return;}
   path(g,[x-29,y-4, x-36,y-30, x-14,y-26, x-6,y-34, x+6,y-27, x+34,y-31, x+29,y-4, x+22,y-17, x+10,y-13, x+12,y-20, x-8,y-9, x-10,y-17, x-24,y-7, x-29,y-4],'#e9e6dc');
   stroke(g,x-18,y-22,x-4,y-25,'#b9b4a6',2);stroke(g,x+8,y-23,x+22,y-19,'#b9b4a6',2);}},
 basquiat:{
  tronco(g,side,back){if(!back){path(g,[-10,-52, 0,-20, 10,-52, 0,-54, -10,-52],'#f4efe2',2);path(g,[-10,-52, -13,-40, -2,-24],null,2.5,false);path(g,[10,-52, 13,-40, 2,-24],null,2.5,false);}
   for(const [x,y,c] of [[-17,-33,'#d9482f'],[15,-24,'#f4b81c'],[-9,-18,'#f4f0e4'],[18,-40,'#2f8fd0']]){ell(g,x,y,2.6,2.2,c,0);ell(g,x+4,y+3,1.2,1.2,c,0);}},
  mechas(g,x,y,l){for(const [dx,dy,ex,ey] of l){stroke(g,x+dx,y+dy,x+ex,y+ey,INK,10);stroke(g,x+dx,y+dy,x+ex,y+ey,'#1f1716',7);ell(g,x+ex,y+ey,2,2,'#4a332c',0);}},
  tras(g,x,y,side){const o=side?5:0;this.mechas(g,x+o,y,[[-19,-12,-33,-22],[-22,-3,-36,-4],[19,-12,33,-22],[22,-3,36,-4],[-12,-18,-21,-23],[12,-18,22,-23]]);},
  nuca(g,x,y){calota(g,x,y,'#1f1716');this.mechas(g,x,y,[[-12,-6,-20,12],[0,-4,1,16],[12,-6,20,12]]);},
  topo(g,x,y,side,back){if(!back)path(g,[x-26,y-6, x-28,y-29, x,y-27, x+28,y-29, x+26,y-6, x+14,y-17, x,y-15, x-14,y-17, x-26,y-6],'#1f1716');
   this.mechas(g,x,y,[[-14,-16,-23,-22],[-4,-19,-7,-23],[6,-19,10,-23],[16,-15,26,-21]]);
   path(g,[x-15,y-14, x-19,y-28, x-8,y-21, x,y-28, x+8,y-21, x+19,y-28, x+15,y-14, x-15,y-14],'#ffd21f',2.5);}},
 oiticica:{
  tronco(g,side,back,f){const w=[0,4,0,-4][f]||(f===4?7:0);
   if(back){path(g,[-20,-52, -35-w,-20, -30-w,-6, -8,-14, 0,-8, 0,-52, -20,-52],'#4a52d4');path(g,[20,-52, 35+w,-20, 30-w,-6, 8,-14, 0,-8, 0,-52, 20,-52],'#20248a');stroke(g,-22-w,-22,22+w,-28,'#f7f4ea',4);}
   else{path(g,[-18,-50, -35-w,-22, -31-w,-8, -20,-18, -13,-42, -18,-50],'#4a52d4');path(g,[18,-50, 35+w,-22, 31-w,-8, 20,-18, 13,-42, 18,-50],'#20248a');
    path(g,[-8,-52, 0,-38, 8,-52, 0,-55, -8,-52],'#dea880',2);stroke(g,-17,-49,19,-20,'#f7f4ea',4);}},
  tras(g,x,y,side){ell(g,x+(side?11:0),y+5,side?22:31,25,'#33221c');},
  nuca(g,x,y){path(g,[x-31,y+19, x-34,y-31, x,y-28, x+34,y-31, x+31,y+19, x+14,y+16, x,y+24, x-14,y+16, x-31,y+19],'#33221c');},
  rosto(g,x,y,side){const m=x+(side?-15:0);path(g,[m-10,y+14, m,y+7, m+10,y+14, m,y+11, m-10,y+14],'#33221c',1.5);},
  topo(g,x,y,side,back){if(back)return;path(g,[x-28,y+3, x-33,y-32, x-2,y-28, x+32,y-31, x+28,y+3, x+22,y-15, x+8,y-12, x,y-19, x-12,y-12, x-23,y-14, x-28,y+3],'#33221c');
   for(const s of side?[1]:[-1,1])path(g,[x+s*24,y-5, x+s*32,y+9, x+s*25,y+19],null,2.5,false);}}};

/* objeto de cada artista: origem na mão, +x é para fora do corpo */
const OBJ={
 vincent(g){stroke(g,0,6,10,-20,'#3f7d2c',4);flor(g,12,-24,13,'#ffd21f');ell(g,12,-24,6,6,'#6a3b12',1.5);},
 leonardo(g){g.save();g.translate(11,-11);for(let i=0;i<8;i++){const t=i*.785;stroke(g,Math.cos(t)*8,Math.sin(t)*8,Math.cos(t)*15,Math.sin(t)*15,INK,8);stroke(g,Math.cos(t)*8,Math.sin(t)*8,Math.cos(t)*14,Math.sin(t)*14,'#c9903f',5);}
  ell(g,0,0,11,11,'#c9903f',2.5);ell(g,0,0,4,4,'#5a3b1c',1.5);g.restore();},
 artemisia(g){stroke(g,8,-4,2,-34,'#8a5a32',3);ell(g,11,-9,16,13,'#c89456',2.5,-.3);for(const[x,y,c]of[[4,-15,'#d9331f'],[13,-17,'#ffd21f'],[20,-10,'#35aaf5'],[15,-2,'#f4f0e4']])ell(g,x,y,3.6,3.6,c,1);},
 hokusai(g){stroke(g,-5,14,14,-32,INK,9);stroke(g,-5,14,14,-32,'#d8b36a',6);path(g,[9,-30, 9,-42, 19,-56, 22,-40, 18,-27, 9,-30],'#17141c',2);},
 frida(g){ell(g,13,-16,9,13,'#e23b2e',2.5,.35);ell(g,17,-30,8,8,'#e23b2e',2.5);path(g,[23,-33, 31,-28, 23,-25],'#ffd21f',2);ell(g,18,-32,2,2,INK,0);ell(g,11,-14,5,9,'#2f8fd0',1.5,.35);path(g,[7,-6, 1,12, 13,-3],'#2f8fd0',2);},
 camille(g){stroke(g,-2,8,9,-22,INK,8);stroke(g,-2,8,9,-22,'#a87442',5);g.save();g.translate(11,-28);g.rotate(.35);rr(g,-15,-9,30,18,4,'#8d96a3',3);stroke(g,-10,-4,6,-4,'#c6ccd4',3);g.restore();},
 tarsila(g){const v='#2f8a3a';stroke(g,11,-6,11,-38,INK,13);stroke(g,11,-18,23,-22,INK,9);stroke(g,23,-22,23,-32,INK,9);stroke(g,11,-25,0,-29,INK,8);stroke(g,11,-6,11,-38,v,9);stroke(g,11,-18,23,-22,v,6);stroke(g,23,-22,23,-32,v,6);stroke(g,11,-25,0,-29,v,5);
  ell(g,11,-42,4,4,'#ffd21f',1.5);path(g,[0,-8, 22,-8, 18,8, 4,8, 0,-8],'#a8452a',2.5);},
 lygia(g){path(g,[0,-10, 12,-34, 17,-14, 0,-10],'#e9eef2',2.5);path(g,[12,-34, 30,-22, 17,-14, 12,-34],'#8f99a3',2.5);path(g,[0,-10, 17,-14, 14,6, 0,-10],'#aab3bc',2.5);path(g,[17,-14, 30,-22, 27,3, 14,6, 17,-14],'#f7f9fb',2.5);},
 louise(g){const x=15,y=-22;for(const s of[-1,1])for(const[a,b,c,d]of[[9,-14,15,-6],[13,-7,20,4],[13,2,19,15],[8,9,11,22]]){stroke(g,x,y,x+s*a,y+b,'#17141c',3);stroke(g,x+s*a,y+b,x+s*c,y+d,'#17141c',3);}
  ell(g,x,y+3,8,9,'#17141c',1);ell(g,x,y-7,5,5,'#17141c',1);ell(g,x-2,y-8,1.4,1.4,'#ff5a4a',0);ell(g,x+2,y-8,1.4,1.4,'#ff5a4a',0);},
 warhol(g){rr(g,1,-30,23,33,3,'#f7f4ea',2.5);g.fillStyle='#d8232a';g.fillRect(3,-28,19,14);ell(g,12,-13,5,5,'#e8c15a',1.5);stroke(g,4,-30,21,-30,'#c5cbd3',4);stroke(g,4,3,21,3,'#c5cbd3',4);stroke(g,6,-3,19,-3,'#d8232a',2.5);},
 basquiat(g){rr(g,3,-22,16,28,3,'#f4f0e4',2.5);g.fillStyle='#d9482f';g.fillRect(5,-14,12,11);rr(g,7,-28,8,7,1,'#8f979f',2);for(const[x,y]of[[21,-32],[26,-27],[22,-23],[29,-35]])ell(g,x,y,2.4,2.4,'#ffd21f',.8);},
 oiticica(g){stroke(g,0,10,10,-44,INK,6);stroke(g,0,10,10,-44,'#d8b36a',3.5);path(g,[10,-44, 33,-37, 8,-28],'#f7f4ea',2.5);path(g,[9,-37, 25,-34, 8,-28],'#4a52d4',1.5);}};

// dir: 0 baixo,1 esquerda,2 direita,3 cima ; f: 0..3 passo, 4 vitória, 5 derrota
function drawArtist(g,a,dir,f){
 const X=EXTRA[a.id];
 g.save();g.translate(48,100);
 if(dir===2){g.scale(-1,1);dir=1;}
 const side=dir===1,back=dir===3,sw=[0,1,0,-1][f]||0,bob=f===1||f===3?-3:0;
 // pernas
 for(const s of [-1,1]){const l=s*sw*(side?9:0),up=side?0:Math.max(0,s*sw)*5;
  path(g,[s*9-7+l,-24, s*9-8+l,-10, s*9-6+l,-4-up, s*9+l,-4-up, s*9+6+l,-4-up, s*9+7+l,-14, s*9+6+l,-24],a.calca);
  ell(g,s*10+l+(side?-3:0),-3-up,9,6,'#4a2c1f');ell(g,s*10+l-(side?6:3),-6-up,3,1.6,'rgba(255,255,255,.45)',0);}
 g.translate(0,bob);
 // tronco
 path(g,[-19,-48, -26,-30, -22,-18, 0,-14, 22,-18, 26,-30, 19,-48, 0,-56, -19,-48],a.roupa);
 if(a.id==='vincent'&&!back){stroke(g,-5,-46,-2,-20,'#fff0b0',3);for(const y of[-40,-30,-21])ell(g,3,y,2.4,2.4,'#f4d35e',1.5);
  for(let i=0;i<7;i++)stroke(g,-17+i*2,-42+i*3.4,-12+i*2,-39+i*3.4,'#c98f08',2);}
 if(a.id==='leonardo'){path(g,[-20,-46, -34,-22, -26,-10, -16,-18, -12,-34, -14,-44, -20,-46],'#8f1f18');stroke(g,-18,-27,18,-27,'#d9a441',5);if(!back){ell(g,0,-27,6,6,'#e8c15a',2);for(let i=0;i<8;i++){const t=i*.8;stroke(g,Math.cos(t)*5,-27+Math.sin(t)*5,Math.cos(t)*8,-27+Math.sin(t)*8,'#e8c15a',2);}}}
 if(a.id==='artemisia'){path(g,[-22,-30, -30,-14, -24,-6, 0,-9, 24,-6, 30,-14, 22,-30, 0,-26, -22,-30],a.roupa);if(!back){path(g,[-13,-49, 0,-34, 13,-49, 0,-53, -13,-49],'#f6ead2',2);ell(g,0,-36,3,3,'#e8c15a',1.5);}stroke(g,-21,-28,21,-28,'#e8c15a',3);stroke(g,-14,-24,-17,-10,'#8d479b',2);stroke(g,14,-24,17,-10,'#8d479b',2);}
 if(a.id==='hokusai'){if(!back){path(g,[-14,-50, -4,-36, 6,-24, 10,-30, 12,-42, 14,-50, 0,-54, -14,-50],'#f1e6cc',2);stroke(g,-13,-50,8,-25,INK,2);}
  stroke(g,-22,-25,22,-25,'#c8452f',8);for(let i=0;i<3;i++){g.strokeStyle='#dbe9f6';g.lineWidth=2;g.beginPath();g.arc(-14+i*14,-18,5,Math.PI,6.4);g.stroke();}}
 if(X)X.tronco(g,side,back,f);
 // braços
 const arm=(x,s,dy)=>{const hy=f===4?-66:-24+dy,hx=f===4?x+s*14:x+s*5;path(g,[x-s*3,-45, x+s*10,-40, hx+s*3,hy, hx-s*4,hy+3, hx-s*8,hy+2, x-s*4,-32, x-s*3,-35],a.roupa);ell(g,hx,hy+3,6,6,a.pele,2.5);return[hx,hy+3];};
 let hand;
 if(side){hand=arm(-2,-1,sw*3);}else{arm(-18,-1,-sw*4);hand=arm(18,1,sw*4);}
 // objeto marcante de cada um (desenhado depois da cabeça, para nada escondê-lo)
 // cabeça
 const hx=side?-3:0,hy=-72;
 if(a.id==='artemisia'){ell(g,hx+(side?18:0),hy-(back?0:4),back?29:side?16:31,back?31:29,a.cabelo);ell(g,hx+(side?20:0),hy-28,14,11,a.cabelo);}
 if(a.id==='leonardo')path(g,[hx-27,hy-8, hx-40,hy+22, hx-22,hy+28, hx,hy+20, hx+22,hy+28, hx+40,hy+22, hx+27,hy-8],a.cabelo);
 if(X&&!back)X.tras(g,hx,hy,side);
 if(!side){ell(g,hx-25,hy+3,6,8,a.pele);ell(g,hx+25,hy+3,6,8,a.pele);}
 ell(g,hx,hy,26,25,a.pele);
 if(side){ell(g,hx-25,hy+6,6,5,a.pele,2.5);ell(g,hx+7,hy+4,5,7,a.pele,2);}
 if(back){
  if(X)X.nuca(g,hx,hy);
  else if(a.id!=='hokusai')path(g,[hx-27,hy, hx-28,hy-30, hx,hy-28, hx+28,hy-30, hx+27,hy, hx+22,hy+26, hx,hy+24, hx-22,hy+26, hx-27,hy],a.cabelo);
  else{ell(g,hx,hy+4,25,21,'#d6a77c',0);path(g,[hx-24,hy+8, hx,hy+30, hx+24,hy+8, hx,hy+16, hx-24,hy+8],a.cabelo,2);ell(g,hx,hy-27,8,8,a.cabelo);}
 }else{
  const ex=side?[-15]:[-10,10];
  for(const x of ex){
   if(f===5){stroke(g,hx+x-4,hy-4,hx+x+4,hy+4,INK,3);stroke(g,hx+x+4,hy-4,hx+x-4,hy+4,INK,3);}
   else if(f===4){g.strokeStyle=INK;g.lineWidth=3;g.beginPath();g.arc(hx+x,hy+2,5,Math.PI,0);g.stroke();}
   else{ell(g,hx+x,hy+1,5.5,6.5,'#fff',2);ell(g,hx+x-(side?1.5:0),hy+2,3,4,a.id==='vincent'?'#2c7a63':(X&&X.olho)||'#2b1a12',0);ell(g,hx+x+1,hy,1.3,1.3,'#fff',0);}
   stroke(g,hx+x-6,hy-9,hx+x+5,hy-11+(x<0?2:-1),a.id==='leonardo'||a.id==='hokusai'||a.id==='louise'||a.id==='warhol'?'#8d877c':a.cabelo,4);
  }
  ell(g,hx+(side?-19:-17),hy+10,5,3,'rgba(230,90,80,.4)',0);if(!side)ell(g,hx+17,hy+10,5,3,'rgba(230,90,80,.4)',0);
  const mx=hx+(side?-16:0);
  if(!side)path(g,[hx-2,hy+3, hx-6,hy+11, hx+2,hy+11],null,2,false);
  if(a.id==='vincent'){path(g,[mx-(side?6:19),hy+9, hx-18,hy+32, hx+(side?-6:0),hy+33, hx+18,hy+28, mx+(side?16:19),hy+9, mx,hy+22, mx-(side?6:19),hy+9],a.cabelo);for(let i=-2;i<3;i++)stroke(g,mx+i*5,hy+20,mx+i*6,hy+27,'#f2933d',2);stroke(g,mx-7,hy+14,mx+7,hy+14,INK,2.5);}
  else if(a.id==='leonardo'){path(g,[mx-(side?7:17),hy+9, mx-20,hy+34, mx-6,hy+38, mx,hy+50, mx+8,hy+38, mx+22,hy+34, mx+(side?16:17),hy+9, mx,hy+18, mx-(side?7:17),hy+9],a.cabelo);stroke(g,mx-6,hy+22,mx-3,hy+38,'#b5b0a4',2);stroke(g,mx+6,hy+22,mx+4,hy+36,'#b5b0a4',2);stroke(g,mx-8,hy+14,mx+8,hy+14,'#f3efe6',4);}
  else{if(f===5){ell(g,mx,hy+15,4,5,'#7c2b26',2);}else{path(g,[mx-7,hy+13, mx,hy+21, mx+7,hy+13, mx,hy+15, mx-7,hy+13],'#8d2f2a',2);}
   if(a.id==='hokusai'){stroke(g,mx-10,hy+11,mx-3,hy+10,'#77737a',3);stroke(g,mx+3,hy+10,mx+10,hy+11,'#77737a',3);path(g,[mx-5,hy+22, mx,hy+34, mx+5,hy+22],a.cabelo,2);}}
  if(a.id==='hokusai'){ell(g,hx+(side?8:0),hy-27,8,8,a.cabelo);for(const s of side?[1]:[-1,1])path(g,[hx+s*17,hy-18, hx+s*30,hy-8, hx+s*25,hy+8, hx+s*23,hy-6, hx+s*17,hy-18],a.cabelo,2);stroke(g,hx-9,hy-15,hx+8,hy-15,'#c89a72',2);}
  if(a.id==='artemisia'){path(g,[hx-27,hy+2, hx-30,hy-30, hx+4,hy-27, hx+30,hy-26, hx+27,hy+4, hx+18,hy-16, hx+4,hy-15, hx-6,hy-8, hx-27,hy+2],a.cabelo);if(!side){ell(g,hx-25,hy+14,3,3,'#f6ead2',1.5);ell(g,hx+25,hy+14,3,3,'#f6ead2',1.5);}}
 }
 if(X){if(!back&&X.rosto)X.rosto(g,hx,hy,side,f);X.topo(g,hx,hy,side,back);}
 if(a.id==='vincent'){ // chapéu de palha
  ell(g,hx,hy-18,37,11,'#e8b84a');path(g,[hx-22,hy-19, hx-20,hy-45, hx,hy-43, hx+20,hy-45, hx+22,hy-19, hx,hy-13, hx-22,hy-19],'#f2c957');stroke(g,hx-21,hy-23,hx+21,hy-23,'#2f6f8f',5);for(let i=-3;i<4;i++)stroke(g,hx+i*6,hy-39,hx+i*6+3,hy-29,'#c99632',2);for(let i=-5;i<6;i++)stroke(g,hx+i*6,hy-14,hx+i*7,hy-11,'#c99632',2);}
 if(a.id==='leonardo'){path(g,[hx-27,hy-14, hx-34,hy-40, hx,hy-36, hx+36,hy-42, hx+27,hy-14, hx,hy-26, hx-27,hy-14],'#8c2f26');path(g,[hx+14,hy-30, hx+22,hy-58, hx+38,hy-54, hx+26,hy-46, hx+14,hy-30],'#f1e6cc',2);stroke(g,hx+15,hy-30,hx+33,hy-52,'#9a8d70',1.5);}
 g.save();g.translate(hand[0],hand[1]);g.scale(side?-.8:.8,.8);OBJ[a.id](g);ell(g,0,0,6,6,a.pele,2.5);g.restore();
 g.restore();
}
const SPR=ARTISTS.map(a=>[0,1,2,3].map(d=>[0,1,2,3,4,5].map(f=>{const[c,g]=mk(96,108);drawArtist(g,a,d,f);return c;})));

/* ---------- cenário ---------- */
function makeFloor(){
 const[c,g]=mk(W,H);seed=11;
 for(let y=0;y<H;y+=32){let x=-rnd()*90;while(x<W){const w=90+rnd()*120,l=47+rnd()*5;g.fillStyle=`hsl(${29+rnd()*5},${27+rnd()*6}%,${l}%)`;g.fillRect(x,y,w,32);
   for(let i=0;i<9;i++){g.strokeStyle=`hsla(25,50%,${rnd()<.5?l-12:l+10}%,.5)`;g.lineWidth=1+rnd()*2;const yy=y+3+rnd()*26,xx=x+rnd()*w*.6;g.beginPath();g.moveTo(xx,yy);g.bezierCurveTo(xx+20,yy-3,xx+40,yy+3,Math.min(x+w,xx+30+rnd()*60),yy);g.stroke();}
   g.fillStyle=INK+'66';g.fillRect(x,y,2,32);g.fillRect(x+6,y+7,3,3);g.fillRect(x+6,y+23,3,3);x+=w;}
  g.fillStyle='rgba(50,20,5,.45)';g.fillRect(0,y,W,2);}
 // tapete
 g.save();g.globalAlpha=.3;rr(g,T*4+10,T*3+10,T*7-20,T*5-20,18,'#8c3b33',4);rr(g,T*4+26,T*3+26,T*7-52,T*5-52,10,null,3);
 for(let i=0;i<40;i++){const x=T*4+40+rnd()*(T*7-90),y=T*3+40+rnd()*(T*5-90);stroke(g,x,y,x+14,y+4,['#e9b44c','#2f6f8f','#f1e6cc'][i%3],5);}g.restore();
 // respingos antigos e papéis
 for(let i=0;i<22;i++){g.fillStyle=['#2f6f8f','#f4b81c','#6b9a46','#c94f2c','#f1e6cc'][i%5]+'77';const x=rnd()*W,y=rnd()*H;for(let j=0;j<6;j++){g.beginPath();g.arc(x+rnd()*26-13,y+rnd()*26-13,j?1+rnd()*3:4+rnd()*5,0,7);g.fill();}}
 for(let i=0;i<4;i++){g.save();g.translate(T+rnd()*(W-2*T),T+rnd()*(H-2*T));g.rotate(rnd()*6);rr(g,-14,-18,28,36,2,'#efe4c8',1.5);for(let j=0;j<5;j++)stroke(g,-8,-10+j*6,-2+rnd()*11,-9+j*6,'#7a6a52',1.2);g.restore();}
 const v=g.createRadialGradient(W/2,H/2,H*.25,W/2,H/2,W*.65);v.addColorStop(0,'rgba(255,210,130,.12)');v.addColorStop(1,'rgba(20,10,50,.5)');g.fillStyle=v;g.fillRect(0,0,W,H);
 return c;
}
function makeWall(k){ // blocos fixos e borda
 const[c,g]=mk(T,T+20);g.translate(0,20);
 if(k==='borda'){rr(g,1,-18,62,40,4,'#34446a',2);rr(g,1,20,62,42,3,'#242e4c',2);seed=3;for(let i=0;i<22;i++){const x=6+rnd()*46,y=-13+rnd()*30;stroke(g,x,y,x+10,y+rnd()*6-3,['#46597f','#2c3a5e','#a99a6a','#526a92'][i%4],3.5);}stroke(g,4,21,60,21,'#a88c5c',3);}
 else if(k==='busto'){rr(g,10,36,44,26,3,'#d8cdb8');rr(g,6,30,52,10,2,'#e9dfcc');path(g,[14,31, 14,14, 26,12, 32,18, 38,12, 50,14, 50,31],'#efe8da');ell(g,32,-1,13,15,'#efe8da');path(g,[19,0, 14,-22, 32,-18, 50,-22, 45,4, 42,-8, 32,-10, 24,-8, 19,0],'#d9cfbb');stroke(g,25,-1,29,-1,INK,2);stroke(g,36,-1,40,-1,INK,2);stroke(g,32,-1,31,6,'#a99d86',2);stroke(g,28,10,36,10,INK,1.5);stroke(g,40,8,46,26,'#e2467a',4);}
 else{ // móvel com vaso ou tintas
  rr(g,4,14,56,48,6,'#6e4020');rr(g,2,4,60,20,5,'#a86a33');stroke(g,8,9,54,9,'#cf9355',3);rr(g,11,30,42,26,4,'#83502a',2);ell(g,32,43,4,4,'#e9b44c',2);
  if(k==='vaso'){for(let i=0;i<5;i++){const x=14+i*9,y=-10+(i%2)*9;stroke(g,32,2,x,y,'#3f6b2f',3);for(let p=0;p<10;p++){const t=p*.628;ell(g,x+Math.cos(t)*7,y+Math.sin(t)*7,5,2.6,'#f6c21f',1,t);}ell(g,x,y,4.5,4.5,'#6b3a12',1.5);}path(g,[20,-2, 16,16, 26,18, 40,18, 46,14, 44,-2, 32,2],'#d8913a');stroke(g,19,6,45,6,'#2f6f8f',4);}
  else{for(const[x,col,h]of[[10,'#2f6f8f',22],[25,'#c94f2c',28],[42,'#6b9a46',18]]){rr(g,x,10-h,13,h,3,'#d9d6cc',2);rr(g,x,13-h,13,h*.45,1,col,0);rr(g,x+3,5-h,7,6,1,'#777',1.5);}}
 }
 return c;
}
function makeSoft(k){ // destrutíveis
 const[c,g]=mk(T,T+20);g.translate(0,20);ell(g,34,58,28,8,'rgba(20,5,0,.35)',0);
 if(k===0){ // caixa
  rr(g,6,8,52,52,5,'#b9783b');rr(g,6,0,52,16,5,'#dca05a');rr(g,13,23,38,30,3,'#9c5f2c',2);stroke(g,15,25,49,51,'#c98c4c',7);stroke(g,7,19,57,19,INK,2);for(const[x,y]of[[10,21],[54,21],[10,55],[54,55]])ell(g,x,y,2,2,'#4a3a2a',1);ell(g,40,7,7,3,'#c94f2c',0);}
 if(k===1||k===3){ // tela no cavalete
  stroke(g,14,60,30,-12,'#7a4a24',6);stroke(g,50,60,34,-12,'#7a4a24',6);stroke(g,32,58,32,-12,'#5d3718',5);rr(g,6,-8,52,46,3,'#f3ead0');if(k===3){rr(g,10,-4,44,38,2,'#e8dcbc',0);for(const[x,y,r,c]of[[22,8,9,'#e2467a'],[42,18,12,'#2f8fd0'],[24,25,7,'#f4b81c']])ell(g,x,y,r,r*.8,c,1.5);stroke(g,14,30,50,2,INK,2.5);rr(g,8,38,48,6,2,'#8a562a',2);return c;}rr(g,10,-4,44,38,2,'#2a3f7e',0);seed=5;for(let i=0;i<16;i++){const x=14+rnd()*32,y=rnd()*16;stroke(g,x,y,x+7,y-2,['#7fb0d8','#f6d04a','#4867ad'][i%3],3);}ell(g,44,5,5,5,'#f6d04a',0);rr(g,10,22,44,12,0,'#d9a62f',0);path(g,[18,34, 15,14, 22,2, 25,20, 24,34],'#1d3a2a',0);rr(g,8,38,48,6,2,'#8a562a',2);}
 if(k===2){ // jarro de cerâmica
  path(g,[18,8, -2,34, 14,54, 20,62, 32,62, 46,62, 50,54, 66,34, 46,8],'#c96f3f');rr(g,19,-4,26,14,4,'#d9854f');ell(g,32,-3,15,5,'#7a3a20',2.5);stroke(g,9,30,55,30,'#2f6f8f',7);stroke(g,12,40,52,40,'#f1e6cc',3);stroke(g,17,18,13,27,'rgba(255,255,255,.55)',4);for(let i=0;i<4;i++)ell(g,16+i*11,30,2.5,2.5,'#f4b81c',0);}
 return c;
}
const WALLS={borda:makeWall('borda'),vaso:makeWall('vaso'),tinta:makeWall('tinta'),busto:makeWall('busto')},SOFT=[0,1,2,3].map(makeSoft);
/* blocos especiais, iguais em todos os mapas para reconhecer de longe: 4 reforçado (e rachado), 5 surpresa, 6 lata */
function makeSpecial(k){const[c,g]=mk(T,T+20);g.translate(0,20);ell(g,34,60,28,8,'rgba(20,5,0,.35)',0);
 if(k===4||k===7){rr(g,4,-12,56,72,6,'#8d93a6');rr(g,4,-12,56,18,6,'#aab0c2');for(const y of[14,42]){rr(g,2,y,60,9,2,'#4d5264',2);for(const x of[9,32,55])ell(g,x,y+4.5,2.6,2.6,'#e8ecf5',0);}
  if(k===7){for(const q of[[30,-12,36,8,26,22,38,38,28,60],[36,8,52,18,58,30],[26,22,12,30,6,40]]){for(let i=0;i<q.length-2;i+=2){stroke(g,q[i],q[i+1],q[i+2],q[i+3],INK,5);stroke(g,q[i],q[i+1],q[i+2],q[i+3],'#ffd9a0',1.6);}}}}
 else if(k===5){rr(g,7,6,50,54,5,'#7b3fb0');rr(g,3,-8,58,18,5,'#9a58d0');rr(g,27,-8,10,68,2,'#ffd21f',2);for(const s of[-1,1])ell(g,32+s*11,-13,11,7,'#ffd21f',2.5,s*.5);ell(g,32,-11,5,5,'#f4a814',2);
  ell(g,32,34,14,14,'#fff6e0',2.5);g.font='bold 24px "Permanent Marker",fantasy';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#7b3fb0';g.fillText('?',32,35);}
 else{rr(g,9,-4,46,64,10,'#d93a26');ell(g,32,-4,23,9,'#b8bcc6',3);ell(g,32,-4,16,5,'#f4b81c',1.5);for(const y of[8,48]){stroke(g,11,y,53,y,'#7c1d12',4);}
  rr(g,12,16,40,26,4,'#ffe14a',2.5);path(g,[32,19, 46,32, 40,40, 32,39, 24,40, 18,32, 30,29, 28,24, 32,19],'#f5601f',2);ell(g,32,35,5,5,'#ffe14a',0);
  path(g,[44,-6, 56,-2, 54,16, 49,20, 47,4, 44,-6],'#f4b81c',2);}
 return c;}
const ESPECIAL={4:makeSpecial(4),7:makeSpecial(7),5:makeSpecial(5),6:makeSpecial(6)};

/* ---------- itens ---------- */
const ITEMS={tubo:'+1 bomba',pincel:'+ alcance',tenis:'+ velocidade',espatula:'chuta bombas',verniz:'escudo',crise:'controles invertidos!'};
const ICON={};
for(const k in ITEMS){const[c,g]=mk(52,52);ell(g,26,26,23,23,k==='crise'?'#4b2a5e':'#fff3d6',3.5);ell(g,26,26,18,18,null,0);
 if(k==='tubo'){g.save();g.translate(26,26);g.rotate(.6);rr(g,-9,-10,18,24,4,'#cfd4da',2.5);rr(g,-9,-3,18,10,0,'#d9482f',0);rr(g,-5,-17,10,7,2,'#555',2);rr(g,-10,13,20,5,1,'#999',2);g.restore();}
 if(k==='pincel'){stroke(g,13,40,31,22,'#8a5a32',6);stroke(g,30,23,34,19,'#aaa',8);path(g,[31,17, 32,7, 45,7, 43,20, 36,22],'#2f8fd0',2.5);}
 if(k==='tenis'){path(g,[10,18, 8,36, 14,38, 40,39, 45,34, 42,27, 30,27, 24,15, 10,18],'#e8503a',2.5);rr(g,9,35,36,6,3,'#fff',2);ell(g,34,31,3,2,'#f4b81c',0);ell(g,18,26,3,3,'#2f8fd0',0);}
 if(k==='espatula'){stroke(g,14,40,25,29,'#8a5a32',7);path(g,[22,28, 30,9, 43,10, 42,22, 30,33],'#c9d2da',2.5);}
 if(k==='verniz'){path(g,[26,8, 42,14, 40,32, 26,45, 12,32, 10,14, 26,8],'#4fb3bf',3);path(g,[26,15, 32,25, 26,35, 20,25, 26,15],'#e8fbff',0);}
 if(k==='crise'){g.strokeStyle='#ffcf4d';g.lineWidth=4;g.beginPath();for(let t=0;t<14;t+=.3){const r=t*1.25;g.lineTo(26+Math.cos(t)*r,26+Math.sin(t)*r);}g.stroke();}
 ICON[k]=c;}
/* manchas pré-desenhadas por cor */
function blot(g,x,y,r,cor){g.fillStyle=cor;g.beginPath();const n=18;for(let i=0;i<=n;i++){const a=i/n*6.283,k=r*(i%2?R(.55,.85):R(.9,1.3));const px=x+Math.cos(a)*k,py=y+Math.sin(a)*k;i?g.quadraticCurveTo(x+Math.cos(a-.17)*r*1.15,y+Math.sin(a-.17)*r*1.15,px,py):g.moveTo(px,py);}g.fill();
 for(let i=0;i<9;i++){const a=R(0,6.3),d=R(r,r*1.9);g.beginPath();g.arc(x+Math.cos(a)*d,y+Math.sin(a)*d,R(1,r*.17),0,7);g.fill();}}

/* grão de papel e de impressão */
const GRAIN=(()=>{const[c,g]=mk(256,256);const d=g.createImageData(256,256);for(let i=0;i<d.data.length;i+=4){const v=Math.random()<.5?255:30;d.data[i]=v;d.data[i+1]=v*.95;d.data[i+2]=v*.85;d.data[i+3]=Math.random()*26;}g.putImageData(d,0,0);return c;})();
function torn(g,x,y,w,h,fill,sh=true){const p=[];const e=(x1,y1,x2,y2)=>{const n=Math.max(2,Math.hypot(x2-x1,y2-y1)/11|0);for(let k=0;k<n;k++)p.push([x1+(x2-x1)*k/n+J(3.5),y1+(y2-y1)*k/n+J(3.5)]);};e(x,y,x+w,y);e(x+w,y,x+w,y+h);e(x+w,y+h,x,y+h);e(x,y+h,x,y);
 const tr=(dx,dy)=>{g.beginPath();p.forEach((q,i)=>i?g.lineTo(q[0]+dx,q[1]+dy):g.moveTo(q[0]+dx,q[1]+dy));g.closePath();};if(sh){tr(4,5);g.fillStyle='rgba(20,8,6,.45)';g.fill();}tr(0,0);g.fillStyle=fill;g.fill();}
