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
 balao(add,X,Y,r){onda(add,X,Y,r,"#bff0ff",.5);chuva(add,X,Y,30,["#8fd8f4","#e9fbff","#3fb6e8"],"bola",{v1:430});chuva(add,X,Y,8,["#ff5d73","#ffd23f"],"caco");grito(add,X,Y,um(["SPLASH!","BANHO!"]),"#9fe4ff")}
};
function brilho_(add,X,Y,d,cor,t){add({forte:1,t,fx:(x,k,p)=>brilho(x,X,Y,d*(1.2-k*.3),cor,k)})}
const PADRAO={pimenta:"#ff8a1f",abacate:"#c6f05a",rabo:"#b77bff",rojao:"#ffd23f",chiclete:"#ff8fd0",balao:"#7fd8ff",goiabas:"#ff8fa8"};
const FX={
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
