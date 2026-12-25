/* Explosões de cada arma, manchas no terreno e clima de cada mapa. Só enfeite. */
(function(){
"use strict";
const rnd=(a,b)=>a+Math.random()*(b-a),um=a=>a[Math.random()*a.length|0],INK="#22102a";
function estrela(x,px,py,R,r,n,giro){x.beginPath();for(let i=0;i<n*2;i++){const a=giro+i*Math.PI/n,d=i&1?r:R;x.lineTo(px+Math.cos(a)*d,py+Math.sin(a)*d)}x.closePath()}
function brilho(x,px,py,d,cor,a){const g=x.createRadialGradient(px,py,0,px,py,d);g.addColorStop(0,cor);g.addColorStop(1,cor.slice(0,7)+"00");x.save();x.globalCompositeOperation="lighter";x.globalAlpha=a;x.fillStyle=g;x.beginPath();x.arc(px,py,d,0,7);x.fill();x.restore()}
/* pedaços que voam: forma = bola | caco | semente | petala */
function chuva(add,X,Y,n,cores,forma,o){o=o||{};for(let i=0;i<n;i++){const a=rnd(0,7),v=rnd(o.v0||90,o.v1||340),d=rnd(o.d0||3,o.d1||7),c=um(cores),va=rnd(-10,10);
 add({x:X,y:Y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-(o.sobe===undefined?110:o.sobe),g:o.g===undefined?.9:o.g,t:rnd(.6,1.4),fx:(x,k,p)=>{x.save();x.globalAlpha=Math.min(1,k*3);x.translate(p.x,p.y);x.rotate(va*(1-k)*1.4);x.fillStyle=c;x.strokeStyle=INK;x.lineWidth=1.2;x.beginPath();
  if(forma==="caco"){x.moveTo(-d,-d*.5);x.lineTo(d*.3,-d);x.lineTo(d,d*.4);x.lineTo(-d*.2,d*.8)}else if(forma==="petala"||forma==="semente")x.ellipse(0,0,d,d*.55,0,0,7);else x.arc(0,0,d*.7,0,7);
  x.closePath();x.fill();x.stroke();x.restore()}})}}
function grito(add,X,Y,txt,cor,tam){const giro=rnd(-.2,.2);add({forte:1,t:.85,fx:(x,k)=>{const i=1-k,e=i<.18?i/.18*1.25:1.25-Math.min(.25,(i-.18)*1.5);x.save();x.translate(X,Y-30-i*26);x.rotate(giro);x.scale(e,e);x.globalAlpha=Math.min(1,k*3);
 x.font=(tam||30)+"px Lilita,sans-serif";x.textAlign="center";x.textBaseline="middle";x.lineJoin="round";x.lineWidth=8;x.strokeStyle=INK;x.strokeText(txt,0,0);x.fillStyle=cor;x.fillText(txt,0,0);x.restore()}})}
function estouro(add,X,Y,r,fora,dentro){const giro=rnd(0,7);add({forte:1,t:.28,fx:(x,k)=>{const R=r*(1.25-k*.55);x.save();x.globalAlpha=Math.min(1,k*2.4);x.lineJoin="round";x.strokeStyle=INK;x.lineWidth=3;x.fillStyle=fora;estrela(x,X,Y,R,R*.55,11,giro);x.fill();x.stroke();x.fillStyle=dentro;estrela(x,X,Y,R*.6,R*.34,9,giro+.3);x.fill();x.restore()}})}
function fogos(add,X,Y,r,atraso){const cor=um(["#ff5d73","#ffd23f","#5ad1ff","#9dff6a","#d98bff"]),dir=Array.from({length:26},(_,i)=>[i/26*6.283+rnd(-.1,.1),rnd(.6,1.1)]);
 add({forte:1,t:1.1+atraso,fx:(x,k,p)=>{const i=(1.1+atraso)-p.t-atraso;if(i<0)return;const q=i/1.1,d=r*2.2*(1-Math.pow(1-q,3)),cai=q*q*40;x.save();x.globalCompositeOperation="lighter";x.lineCap="round";x.strokeStyle=cor;x.globalAlpha=Math.max(0,1-q);x.lineWidth=3;
  for(const[a,f]of dir){const c=Math.cos(a)*f,s=Math.sin(a)*f;x.beginPath();x.moveTo(X+c*d*.72,Y+s*d*.72+cai);x.lineTo(X+c*d,Y+s*d+cai);x.stroke();x.fillStyle="#fff";x.fillRect(X+c*d-1.5,Y+s*d+cai-1.5,3,3)}x.restore();if(q<.25)brilho(x,X,Y,r*2,cor,.7*(1-q*4))}})}
/* mancha só onde ainda há terreno */
function mancha(terr,X,Y,r,cor,pingos){const x=terr.getContext("2d");x.save();x.globalCompositeOperation="source-atop";
 const g=x.createRadialGradient(X,Y,r*.7,X,Y,r*1.55);g.addColorStop(0,cor+"d0");g.addColorStop(1,cor+"00");x.fillStyle=g;x.beginPath();x.arc(X,Y,r*1.55,0,7);x.fill();
 x.fillStyle=cor+"c0";for(let i=0;i<pingos;i++){const a=rnd(0,7),d=r*rnd(1,1.8);x.beginPath();x.ellipse(X+Math.cos(a)*d,Y+Math.sin(a)*d,rnd(2,7),rnd(2,5),a,0,7);x.fill()}x.restore()}
function onda(add,X,Y,r,cor,t){add({forte:1,t,fx:(x,k)=>{x.save();x.strokeStyle=cor;x.globalAlpha=k;x.lineWidth=2+k*12;x.beginPath();x.arc(X,Y,r*(.4+(1-k)*2.1),0,7);x.stroke();x.restore()}})}
const TIPOS={
 pimenta(add,X,Y,r,terr){brilho_(add,X,Y,r*2.6,"#ff7a1a",.5);for(let i=0;i<34;i++){const a=rnd(0,7),v=rnd(30,200),d=rnd(8,19);add({x:X,y:Y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-120,t:rnd(.4,1),fx:(x,k,p)=>{x.save();x.globalCompositeOperation="lighter";x.globalAlpha=k*.85;x.fillStyle=k>.66?"#ffe36a":k>.33?"#ff8a1f":"#d9261c";x.beginPath();x.moveTo(p.x,p.y-d*k*1.7);x.quadraticCurveTo(p.x+d*k,p.y,p.x,p.y+d*k*.7);x.quadraticCurveTo(p.x-d*k,p.y,p.x,p.y-d*k*1.7);x.fill();x.restore()}})}
  grito(add,X,Y,um(["ARDEU!","PIMENTA!","UI, UI!"]),"#ff6b2d");mancha(terr,X,Y,r,"#240805",10)},
 abacate(add,X,Y,r,terr){estouro(add,X,Y,r,"#8fbf2f","#e9f58a");chuva(add,X,Y,22,["#c6e06a","#9cc43a","#e9f58a"],"bola",{d0:4,d1:10});chuva(add,X,Y,1,["#7a4a22"],"semente",{d0:13,d1:14,sobe:240});grito(add,X,Y,um(["PLOFT!","GUACAMOLE!"]),"#d6f05a");mancha(terr,X,Y,r,"#5f8a18",18)},
 estilingue(add,X,Y,r,terr){estouro(add,X,Y,r*1.6,"#ffffff","#ffe36a");chuva(add,X,Y,12,["#8d8894","#b8b2bd","#66616c"],"caco");grito(add,X,Y,um(["TÓIM!","PÁ!"]),"#ffffff",26)},
 vaso(add,X,Y,r,terr){estouro(add,X,Y,r,"#e8804a","#ffd9a0");chuva(add,X,Y,18,["#c8623a","#e07a4c","#a84a2a"],"caco",{d0:5,d1:11});chuva(add,X,Y,18,["#5b3a26","#40281a"],"bola");chuva(add,X,Y,14,["#ff7fb0","#fff06a","#6aa63e"],"petala",{g:.3,v1:240});grito(add,X,Y,um(["CRÁÁS!","MEU VASO!"]),"#ffab6e");mancha(terr,X,Y,r,"#3b2011",14)},
 mamona(add,X,Y,r,terr){estouro(add,X,Y,r,"#a9c94a","#f4ffb0");chuva(add,X,Y,14,["#7aa82e","#5d8a22"],"semente");onda(add,X,Y,r,"#d9ff7a",.35);grito(add,X,Y,"POC!","#cdf05a",26);mancha(terr,X,Y,r,"#3c5a10",6)},
 rabo(add,X,Y,r,terr){estouro(add,X,Y,r*1.3,"#8a3ff0","#7dff9a");onda(add,X,Y,r,"#b77bff",.5);chuva(add,X,Y,20,["#7dff9a","#c59bff","#fff06a"],"petala",{v1:420});grito(add,X,Y,um(["CABUUUM!","RABADA!"]),"#d7a8ff",36);mancha(terr,X,Y,r,"#2a0d4a",12)},
 havaiana(add,X,Y,r,terr){onda(add,X,Y,r,"#ffffff",.5);onda(add,X,Y,r*.6,"#ffd23f",.65);add({forte:1,t:1,fx:(x,k)=>{const i=1-k,e=i<.14?3-i/.14*2:1;x.save();x.translate(X,Y-8);x.rotate(-.35);x.scale(e,e);x.globalAlpha=Math.min(1,k*2.5);x.fillStyle="#2f8fe8";x.strokeStyle=INK;x.lineWidth=4;x.beginPath();x.ellipse(0,0,r*.45,r*.95,0,0,7);x.fill();x.stroke();x.strokeStyle="#ffe36a";x.lineWidth=9;x.lineCap="round";x.beginPath();x.moveTo(-r*.34,r*.05);x.quadraticCurveTo(0,-r*.55,0,-r*.6);x.quadraticCurveTo(0,-r*.55,r*.34,r*.05);x.stroke();x.restore()}});
  chuva(add,X,Y,18,["#ffffff","#ffd23f"],"caco",{v1:460});grito(add,X,Y-20,um(["PLAFT!","CHINELADA!"]),"#ffe36a",40);mancha(terr,X,Y,r,"#2a1608",10)},
 goiabas(add,X,Y,r,terr){estouro(add,X,Y,r*1.2,"#ff6f8f","#ffd0c0");chuva(add,X,Y,14,["#ff6f8f","#ff96a8","#b7d34a"],"bola",{d0:4,d1:9});chuva(add,X,Y,8,["#fff0d0"],"semente",{d0:2,d1:3});grito(add,X,Y,um(["SPLÉSH!","GOIABADA!"]),"#ff9ab0",24);mancha(terr,X,Y,r,"#c22f52",8)},
 rojao(add,X,Y,r,terr){fogos(add,X,Y,r,0);fogos(add,X+rnd(-60,60),Y-rnd(40,90),r*.8,.22);fogos(add,X+rnd(-80,80),Y-rnd(20,110),r*.65,.45);grito(add,X,Y,um(["PÁ! PÁ! PÁ!","É FESTA!"]),"#ffd23f");mancha(terr,X,Y,r,"#1c0c08",8)},
 chiclete(add,X,Y,r,terr){onda(add,X,Y,r,"#ff8fd0",.4);const fios=Array.from({length:12},(_,i)=>[i/12*6.283+rnd(-.2,.2),rnd(1,1.7)]);add({forte:1,t:.7,fx:(x,k)=>{const i=1-k;x.save();x.globalAlpha=Math.min(1,k*2);x.strokeStyle="#ff6fc4";x.lineCap="round";for(const[a,f]of fios){const d=r*f*Math.min(1,i*3);x.lineWidth=2+k*7;x.beginPath();x.moveTo(X,Y);x.quadraticCurveTo(X+Math.cos(a)*d*.5,Y+Math.sin(a)*d*.5+i*45,X+Math.cos(a)*d,Y+Math.sin(a)*d);x.stroke();x.fillStyle="#ff9ad8";x.beginPath();x.arc(X+Math.cos(a)*d,Y+Math.sin(a)*d,3+k*4,0,7);x.fill()}
  if(i<.25){x.fillStyle="#ffb0e0";x.strokeStyle=INK;x.lineWidth=3;x.beginPath();x.arc(X,Y,r*(.4+i*3),0,7);x.fill();x.stroke()}x.restore()}});grito(add,X,Y,um(["PLOC!","GRUDOU!"]),"#ff9ad8");mancha(terr,X,Y,r,"#d64a9c",16)},
 marimbondo(add,X,Y,r,terr){estouro(add,X,Y,r,"#ffc21e","#fff6c0");for(let i=0;i<16;i++){const a=rnd(0,7),v=rnd(.6,1.5),f=rnd(10,22);add({t:rnd(.9,1.5),fx:(x,k,p)=>{const i=p.max-p.t,px=X+Math.cos(a)*r*v*i*1.6+Math.sin(i*f+a)*14,py=Y+Math.sin(a)*r*v*i*1.6+Math.cos(i*f*1.3)*14;x.save();x.globalAlpha=Math.min(1,k*3);x.fillStyle="#ffc21e";x.beginPath();x.ellipse(px,py,5,3.5,0,0,7);x.fill();x.fillStyle=INK;x.fillRect(px-1,py-3.5,2,7);x.fillStyle="#ffffffaa";x.fillRect(px-2,py-7,4,3);x.restore()}})}
  grito(add,X,Y,um(["BZZZAU!","AI, AI!"]),"#ffd23f");mancha(terr,X,Y,r,"#3a2204",8)},
 coco(add,X,Y,r,terr){estouro(add,X,Y,r,"#c9955a","#fff8ea");chuva(add,X,Y,14,["#ffffff","#f4ecdc"],"caco",{d0:4,d1:8});chuva(add,X,Y,12,["#7a4a22","#5b3515"],"caco",{d0:5,d1:9});grito(add,X,Y,um(["TOC!","COCADA!"]),"#fff3d8");mancha(terr,X,Y,r,"#3a2410",6)},
 galinha(add,X,Y,r,terr){estouro(add,X,Y,r,"#ffd23f","#fff");chuva(add,X,Y,34,["#ffffff","#f4ecdc","#e2364f"],"petala",{g:.25,v1:300});grito(add,X,Y,um(["CÓ CÓ CABUM!","OVO FRITO!"]),"#fff")},
 pernilongo(add,X,Y,r){estouro(add,X,Y,r*1.4,"#e2364f","#ffd0d0");chuva(add,X,Y,14,["#e2364f","#8a1020"],"bola");grito(add,X,Y,um(["CHUP!","PLAFT!"]),"#ff8a8a",26)},
 picole(add,X,Y,r,terr){onda(add,X,Y,r,"#e9fbff",.6);chuva(add,X,Y,30,["#ffffff","#bfeaff","#ff9ac6"],"caco",{v1:380});grito(add,X,Y,um(["BRRR!","GELOU!"]),"#bfeaff",34);mancha(terr,X,Y,r,"#cfefff",14)},
 aspirador(add,X,Y,r){for(const t of[.3,.45,.6])add({forte:1,t,fx:(x,k)=>{x.save();x.strokeStyle="#dff4ff";x.globalAlpha=.8;x.lineWidth=4;x.beginPath();x.arc(X,Y,r*1.6*k+6,0,7);x.stroke();x.restore()}});grito(add,X,Y,um(["FUUUUP!","SUGOU!"]),"#dff4ff")},
 rapadura(add,X,Y,r,terr){for(let i=0;i<4;i++)fogos(add,X+rnd(-r,r),Y-rnd(0,r),r*.8,i*.18);estouro(add,X,Y,r*1.4,"#ffb02e","#fff8c0");onda(add,X,Y,r,"#fff3a0",.8);chuva(add,X,Y,34,["#d9974a","#a9662a","#ffe36a"],"caco",{v1:520});grito(add,X,Y-20,"OXEEE!","#fff06a",46);mancha(terr,X,Y,r,"#2a1406",24)},
 urubu(add,X,Y,r,terr){estouro(add,X,Y,r,"#6b5a80","#d8c8f0");chuva(add,X,Y,14,["#2b2533","#4a4058"],"petala",{g:.25});grito(add,X,Y,um(["XÔ!","URUBU!"]),"#d8c8f0",26);mancha(terr,X,Y,r,"#181020",6)},
 botijao(add,X,Y,r,terr){estouro(add,X,Y,r*1.3,"#ff7a1a","#ffe36a");onda(add,X,Y,r,"#ffd9a0",.5);chuva(add,X,Y,14,["#3f7fd0","#8d99a8"],"caco",{v1:480});grito(add,X,Y,um(["BUUM!","O GÁS!"]),"#ffb02e",36);mancha(terr,X,Y,r,"#160804",16)},
 ratoeira(add,X,Y,r){estouro(add,X,Y,r,"#cfd6de","#fff");chuva(add,X,Y,12,["#c98f4f","#ffd23f"],"caco");grito(add,X,Y,"PLEC!","#ffe36a",34)},
 sarue(add,X,Y,r,terr){estouro(add,X,Y,r,"#9bbf2e","#e9ff9a");onda(add,X,Y,r*2,"#c6e05a",.7);chuva(add,X,Y,22,["#8fae2a","#c9b23a","#6f7f2a"],"bola",{g:.25,v1:220});grito(add,X,Y,um(["ECA!","QUE CATINGA!","SARUÊ!"]),"#e9ff7a",30);mancha(terr,X,Y,r,"#4a5410",9)},
 balao(add,X,Y,r){onda(add,X,Y,r,"#bff0ff",.5);chuva(add,X,Y,30,["#8fd8f4","#e9fbff","#3fb6e8"],"bola",{v1:430});chuva(add,X,Y,8,["#ff5d73","#ffd23f"],"caco");grito(add,X,Y,um(["SPLASH!","BANHO!"]),"#9fe4ff")}
};
function brilho_(add,X,Y,d,cor,t){add({forte:1,t,fx:(x,k,p)=>brilho(x,X,Y,d*(1.2-k*.3),cor,k)})}
const PADRAO={pimenta:"#ff8a1f",abacate:"#c6f05a",rabo:"#b77bff",rojao:"#ffd23f",chiclete:"#ff8fd0",balao:"#7fd8ff",sarue:"#c6e05a",goiabas:"#ff8fa8"};
function zona(x,z,t){x.save();x.translate(z.x,z.y);
 if(z.k==="fogo"){brilho(x,0,0,z.r*1.3,"#ff8a1a",.55);x.globalAlpha=.75;for(let i=0;i<9;i++){const a=i*.7+t,d=z.r*.55;x.fillStyle=i%2?"#ffd23f":"#ff7a2a";x.beginPath();x.arc(Math.cos(a)*d,Math.sin(a*1.3)*d*.6,z.r*.3+Math.sin(t*3+i)*4,0,7);x.fill()}x.globalAlpha=1;rotulo(x,"NUVEM DE FOGO +50%",0,-z.r-14,"#ffd23f")}
 else if(z.k==="tornado"){x.strokeStyle="#dff4ff";x.lineCap="round";for(let i=0;i<14;i++){const y=-z.r+i*(z.r*2/13),w=46-i*2.2;x.globalAlpha=.75;x.lineWidth=5;x.beginPath();x.ellipse(Math.sin(t*5+i*.6)*7,y,w,7,0,t*9+i,t*9+i+4.2);x.stroke()}x.globalAlpha=1;rotulo(x,"REDEMOINHO",0,-z.r-14,"#dff4ff")}
 else{x.globalAlpha=.8;const g=x.createLinearGradient(-9,0,9,0);g.addColorStop(0,"#8fe8ff00");g.addColorStop(.5,"#e9fbff");g.addColorStop(1,"#d98bff00");x.fillStyle=g;x.fillRect(-9,-z.r,18,z.r*2);x.fillStyle="#fff";for(let i=0;i<5;i++)x.fillRect(-2,((t*60+i*48)%(z.r*2))-z.r,4,14);x.globalAlpha=1;rotulo(x,"ESPELHO",0,-z.r-14,"#e9fbff")}
 x.restore()}
/* nuvem fedida: bolhas verdes rodando, ondinhas de cheiro e moscas; a borda tracejada mostra o alcance */
function fedor(x,f,t){x.save();x.translate(f.x,f.y);
 x.globalAlpha=.3;for(let i=0;i<9;i++){const a=i*.7+t*(i%2?.5:-.4),d=f.r*(.2+(i%3)*.22);x.fillStyle=i%2?"#b5d43a":"#8a9a24";x.beginPath();x.arc(Math.cos(a)*d,Math.sin(a*1.3)*d*.7,26+7*Math.sin(t*2+i),0,7);x.fill()}
 x.globalAlpha=.55;x.strokeStyle="#e9ff7a";x.lineWidth=2;x.setLineDash([6,9]);x.beginPath();x.arc(0,0,f.r,0,7);x.stroke();x.setLineDash([]);
 x.globalAlpha=.85;x.lineWidth=3;x.lineCap="round";for(let i=0;i<4;i++){const k=(t*.55+i/4)%1,px=(i-1.5)*34,py=20-k*85;x.globalAlpha=.85*(1-k);x.beginPath();for(let j=0;j<=16;j+=4)x[j?"lineTo":"moveTo"](px+Math.sin(j*.45+t*5)*6,py-j);x.stroke()}
 x.globalAlpha=1;x.fillStyle=INK;for(let i=0;i<5;i++){const a=t*(2+i*.3)+i*2;x.beginPath();x.arc(Math.cos(a)*(28+i*11),Math.sin(a*1.7)*(18+i*6)-12,2.4,0,7);x.fill()}
 x.restore()}
function rotulo(x,t,px,py,cor){x.font="14px Lilita,sans-serif";x.textAlign="center";x.textBaseline="middle";x.lineWidth=4;x.strokeStyle=INK;x.lineJoin="round";x.strokeText(t,px,py);x.fillStyle=cor;x.fillText(t,px,py)}
function objeto(x,o,t){x.save();x.translate(o.x,o.y+11);x.strokeStyle=INK;x.lineWidth=2;x.lineJoin="round";const f=c=>{x.fillStyle=c;x.fill();x.stroke()},q=(a,b,w,h,r)=>{x.beginPath();x.roundRect?x.roundRect(a,b,w,h,r):x.rect(a,b,w,h)};
 if(o.k==="tanque"){if(o.fogo)x.translate(Math.sin(t*60)*3,0);for(const d of[-17,14]){x.fillStyle="#2a2040";x.fillRect(d,-16,4,16)}x.beginPath();x.moveTo(-15,0);x.lineTo(15,-16);x.moveTo(15,0);x.lineTo(-15,-16);x.stroke();
  q(-23,-52,46,37,5);const g=x.createLinearGradient(-23,0,23,0);g.addColorStop(0,"#223a8a");g.addColorStop(.35,"#4f7fe0");g.addColorStop(1,"#1d2c6c");f(g);for(const d of[-44,-30]){x.fillStyle="#16204a";x.fillRect(-23,d,46,3)}
  x.beginPath();x.moveTo(-26,-52);x.lineTo(0,-64);x.lineTo(26,-52);x.closePath();f("#35509e");x.fillStyle="#bfe4ff";x.fillRect(-15,-49,4,30)}
 else if(o.k==="botijao"){if(o.fogo)brilho(x,0,-14,34,"#ff6a1a",.8);q(-11,-26,22,26,9);f(o.fogo?"#ff6b4a":"#3f7fd0");q(-5,-31,10,6,2);f("#8d99a8");x.fillStyle="#ffffff55";x.fillRect(-7,-22,4,17);x.fillStyle="#ffd23f";x.fillRect(-9,-14,18,4)}
 else if(o.k==="ratoeira"){q(-14,-6,28,6,2);f("#b9803f");x.strokeStyle="#cfd6de";x.beginPath();x.arc(-2,-6,8,3.14,6.28);x.moveTo(-12,-7);x.lineTo(10,-7);x.stroke();x.beginPath();x.moveTo(6,-6);x.lineTo(13,-6);x.lineTo(12,-12);x.closePath();f("#ffd23f")}
 else{if(!solidoAbaixo(o)){x.beginPath();x.moveTo(-10,-22);x.lineTo(-22,-44);x.moveTo(10,-22);x.lineTo(22,-44);x.stroke();x.beginPath();x.arc(0,-44,24,3.14,6.28);x.closePath();f("#ff5d73")}
  const p=1+Math.sin(t*4)*.04;x.scale(p,p);q(-13,-24,26,24,3);f("#d99a4e");x.fillStyle="#ffd23f";x.fillRect(-13,-15,26,6);x.fillStyle=INK;x.font="15px Lilita,sans-serif";x.textAlign="center";x.fillText("?",0,-7)}
 x.restore()}
/* a caixa mostra o paraquedas enquanto está descendo */
const ultimo={};function solidoAbaixo(o){const u=ultimo[o.id],parado=u!==undefined&&Math.abs(u.y-o.y)<.05;if(!u||u.y!==o.y)ultimo[o.id]={y:o.y,n:0};else u.n++;return ultimo[o.id].n>6}
function rastro(add,p,id){if(Math.random()>.55)return;const X=p.x+rnd(-5,5),Y=p.y+rnd(-5,5),cor=um(["#ff5d73","#ffd23f","#5ad1ff","#9dff6a","#d98bff"]),giro=rnd(0,7);
 add({x:X,y:Y,vx:rnd(-18,18),vy:rnd(-18,26),t:.8,forte:1,fx:(x,k,q)=>{x.save();x.globalAlpha=Math.min(1,k*1.6);x.translate(q.x,q.y);x.lineWidth=1.5;x.strokeStyle=INK;
  if(id==="bolhas"){x.strokeStyle="#e9fbff";x.beginPath();x.arc(0,0,3+(1-k)*5,0,7);x.stroke()}
  else if(id==="estrelas"){estrela(x,0,0,7*k+2,3*k+1,5,giro+k*4);x.fillStyle="#ffe36a";x.fill();x.stroke()}
  else if(id==="coracoes"){x.scale(.5+k*.6,.5+k*.6);x.beginPath();x.moveTo(0,6);x.bezierCurveTo(-12,-3,-5,-11,0,-4);x.bezierCurveTo(5,-11,12,-3,0,6);x.fillStyle="#ff5d8a";x.fill();x.stroke()}
  else if(id==="confete"){x.rotate(giro+k*9);x.fillStyle=cor;x.fillRect(-4,-2,8,4)}
  else if(id==="musica"){x.fillStyle=cor;x.font="18px sans-serif";x.strokeText("♪",0,0);x.fillText("♪",0,0)}
  else if(id==="fogo")brilho(x,0,0,6+k*9,k>.5?"#ffd23f":"#ff5a1a",k);
  else{x.fillStyle="hsl("+((1-k)*320+giro*20)+",95%,62%)";x.beginPath();x.arc(0,0,3+k*4,0,7);x.fill()}
  x.restore()}})}
const FX={
 zona,objeto,fedor,rastro,
 explosao(add,X,Y,r,id,terr,calmo){brilho_(add,X,Y,r*3,PADRAO[id]||"#ffc060",.35);if(!calmo&&id!=="balao")for(let i=0;i<14;i++)add({x:X+rnd(-r,r)*.5,y:Y,vx:rnd(-50,50),vy:rnd(-150,-40),t:rnd(.8,2),fx:(x,k,p)=>brilho(x,p.x,p.y,7,"#ffb040",k)});(TIPOS[id]||((a,b,c,d)=>grito(a,b,c,"BUM!","#ffd23f")))(add,X,Y,r,terr)},
 brilho,
 /* partículas de clima que acompanham a câmera */
 clima(x,mapa,t,v,q){if(q<1)return;const n=[0,14,28,44][q],px=(a,vel)=>((a+t*vel)%v.w+v.w)%v.w+v.x,py=(a,vel)=>((a+t*vel)%v.h+v.h)%v.h+v.y,f=i=>(Math.sin(i*91.7)*4375.85%1+1)%1;
  x.save();for(let i=0;i<n;i++){const a=f(i),b=f(i+50),c=f(i+99);
   if(mapa==="muralhas"||mapa==="caverna"){const s=.5+.5*Math.sin(t*(2+c*3)+i);brilho(x,px(a*v.w,(c-.5)*14)+Math.sin(t+i)*20,py(b*v.h,-6-c*8),6+c*5,"#d8ff7a",s*.8)}
   else if(mapa==="arraia"){x.fillStyle=["#ff5d73","#ffd23f","#5ad1ff","#9dff6a"][i%4];x.translate(px(a*v.w,Math.sin(i)*12),py(b*v.h,26+c*30));x.rotate(t*(2+c*3));x.fillRect(-3,-2,6,4);x.setTransform(v.m)}
   else if(mapa==="sertao"){x.fillStyle="#ffdca055";x.fillRect(px(a*v.w,60+c*90),py(b*v.h,4),9+c*9,2)}
   else if(mapa==="lua"){const s=Math.abs(Math.sin(t*(.7+c)+i*2));x.fillStyle="rgba(255,255,255,"+s*.8+")";x.fillRect(px(a*v.w,0),v.y+b*v.h*.55,2,2)}
   else if(mapa==="praia"){const s=Math.max(0,Math.sin(t*(1+c*2)+i*3));x.fillStyle="rgba(255,255,255,"+s+")";estrela(x,px(a*v.w,0),v.y+v.h*(.62+b*.3),4*s,1,4,0);x.fill()}
   else if(mapa==="cozinha"){x.fillStyle="#ffffff14";x.beginPath();x.arc(px(a*v.w,0)+Math.sin(t+i)*14,py(b*v.h,-20-c*20),7+c*12,0,7);x.fill()}
   else if(mapa==="cidade"){brilho(x,px(a*v.w,3),v.y+b*v.h*.7,3+c*3,i%3?"#ffd27a":"#ff7ab8",.5+.4*Math.sin(t*2+i))}
  }x.restore()}
};
window.FX=FX;
})();
/* enfeites soltos dos telhados (antena, parabólica, ar-condicionado, varal, fio): caem quando a explosão pega o apoio */
(function(){
let itens=[],visto=0;
FX.decorNovo=function(s){
 itens=[];if(s.map!=="telhados"&&s.map!=="cidade")return;
 let k=(s.seed%2147483646)+1;const R=()=>(k=(k*16807)%2147483647)/2147483647,W=s.W,H=RS.H,m=s.mask,sol=(x,y)=>x>=0&&x<W&&y>=0&&y<H&&!!m[(y|0)*W+(x|0)];
 const teto=x=>{for(let y=200;y<s.water-30;y++)if(sol(x,y))return y;return 0},livre=(x,y)=>itens.every(q=>Math.abs(q.x-x)>(q.tipo==="varal"||q.tipo==="fio"?0:90));
 for(let x=120;x<W-120;x+=60+R()*70){const y=teto(x|0);if(!y||!sol(x-14,y+6)||!sol(x+14,y+6)||!livre(x,y))continue;itens.push({tipo:R()<.55?"antena":"parabola",x,y,h:48+R()*30,p:[[x,y+6]]})}
 for(let n=0,t=0;n<W/330&&t<600;t++){const x=100+R()*(W-200),y=420+R()*260;if(![[-20,-14],[20,-14],[-20,16],[20,16]].every(([a,b])=>sol(x+a,y+b)))continue;if(itens.some(q=>q.tipo==="ar"&&Math.hypot(q.x-x,q.y-y)<130))continue;itens.push({tipo:"ar",x,y,p:[[x,y]]});n++}
 /* varais e fios ligando um prédio ao outro, por cima dos vãos */
 for(let x=130,n=0;x<W-200;x+=12){const y=teto(x);if(!y||teto(x+12))continue;let b=x+12;while(b<x+220&&!teto(b))b+=6;const y2=teto(b);if(!y2||b-x<50||b-x>200){x=b;continue}
  const a=y+22,c=y2+22;if(sol(x-4,a)&&sol(b+4,c))itens.push({tipo:n++%2?"fio":"varal",x:x-3,y:a,x2:b+3,y2:c,p:[[x-4,a],[b+4,c]],cor:[R()*5|0,R()*5|0,R()*5|0]});x=b+30}
};
FX.quebra=function(X,Y,r){for(const q of itens){if(q.cai)continue;const bate=q.p.map(([a,b])=>Math.hypot(a-X,b-Y)<r+6);if(bate.some(Boolean)){q.cai=performance.now();q.lado=bate[0]?0:1}}};
const INK="#1d1024",ROUPA=["#ff7a8a","#ffd35a","#f4f0ff","#5ad1c8","#b48cff"];
FX.decor=function(x,t){
 const agora=performance.now();
 for(let i=itens.length-1;i>=0;i--){const q=itens[i],u=q.cai?(agora-q.cai)/1000:0;if(u>1.6){itens.splice(i,1);continue}
  x.save();x.globalAlpha=u>1?Math.max(0,1-(u-1)/.6):1;x.lineCap="round";x.lineJoin="round";
  if(q.tipo==="varal"||q.tipo==="fio"){
   let ax=q.x,ay=q.y,bx=q.x2,by=q.y2;if(q.cai){const d=Math.min(1,u*1.8),L=Math.hypot(bx-ax,by-ay);if(q.lado===0){ax+=(bx-ax)*d*d;ay+=(L*.8)*d*d}else{bx+=(ax-bx)*d*d;by+=(L*.8)*d*d}}
   const mx=(ax+bx)/2,my=(ay+by)/2+22+Math.sin(t*2+q.x)*2;x.strokeStyle=q.tipo==="fio"?"#150c1e":"#e8d8c8";x.lineWidth=q.tipo==="fio"?2.4:1.6;x.beginPath();x.moveTo(ax,ay);x.quadraticCurveTo(mx,my,bx,by);x.stroke();
   if(q.tipo==="varal")q.cor.forEach((c,n)=>{const k=.22+n*.28,px=(1-k)*(1-k)*ax+2*(1-k)*k*mx+k*k*bx,py=(1-k)*(1-k)*ay+2*(1-k)*k*my+k*k*by,v=Math.sin(t*3+n*2+q.x)*3;x.fillStyle=ROUPA[c];x.strokeStyle=INK;x.lineWidth=1.2;x.beginPath();x.moveTo(px-8,py);x.lineTo(px+8,py);x.lineTo(px+7+v,py+23);x.lineTo(px-7+v,py+23);x.closePath();x.fill();x.stroke()});
   else if(q.cai&&u<1.4){const sx=q.lado?bx:ax,sy=q.lado?by:ay;x.strokeStyle="#aef6ff";x.lineWidth=2;for(let n=0;n<5;n++){const a=Math.random()*6.3,d=6+Math.random()*16;x.beginPath();x.moveTo(sx,sy);x.lineTo(sx+Math.cos(a)*d,sy+Math.sin(a)*d);x.stroke()}}}
  else{x.translate(q.x,q.y+u*u*230);x.rotate((q.x%2?1:-1)*u*1.7);x.strokeStyle=INK;
   if(q.tipo==="antena"){const v=Math.sin(t*1.7+q.x)*1.2;x.lineWidth=4;x.beginPath();x.moveTo(0,2);x.lineTo(v,-q.h);x.stroke();x.lineWidth=2.6;for(const[d,l]of[[0,19],[11,15],[22,11]]){x.beginPath();x.moveTo(v-l,-q.h+d);x.lineTo(v+l,-q.h+d);x.stroke()}}
   else if(q.tipo==="parabola"){x.lineWidth=4;x.beginPath();x.moveTo(0,2);x.lineTo(0,-20);x.stroke();x.lineWidth=2;x.save();x.translate(0,-30);x.rotate(-.6);x.fillStyle="#cfc4dc";x.beginPath();x.ellipse(0,0,20,13,0,0,7);x.fill();x.stroke();x.fillStyle="#9b8fb4";x.beginPath();x.ellipse(0,2,13,8,0,0,7);x.fill();x.beginPath();x.moveTo(0,2);x.lineTo(2,-17);x.stroke();x.fillStyle="#ee3f55";x.beginPath();x.arc(2,-17,3,0,7);x.fill();x.restore()}
   else{x.lineWidth=2;x.fillStyle="#d8d2e0";x.fillRect(-22,-13,44,27);x.strokeRect(-22,-13,44,27);x.fillStyle="#8f87a0";x.beginPath();x.arc(-7,.5,10,0,7);x.fill();x.stroke();x.save();x.translate(-7,.5);x.rotate(t*5);x.beginPath();x.moveTo(-8,0);x.lineTo(8,0);x.moveTo(0,-8);x.lineTo(0,8);x.stroke();x.restore();x.fillStyle="#6b637c";for(let n=0;n<4;n++)x.fillRect(8,-8+n*5,11,2);x.fillStyle="#2a1430aa";x.fillRect(-18,14,36,3)}}
  x.restore()}
};
})();
