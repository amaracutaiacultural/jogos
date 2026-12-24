/* Carregamento de arte, pintura do terreno e sons. Não muda nenhuma regra. */
(function(){
"use strict";
const CHARS=["zuleica","tonho","pipoca","gertrudes","biju","osvaldo"];
const CORES=["#ff5d73","#2fd3bd","#b06cff","#ffc43d","#ff8a3d","#c4915e"];
const TINTA=[[350,1.05,1],[172,1,1],[272,.95,1],[45,1.25,1.08],[22,1.2,1.02],[28,.6,.74]];
const img={},buf={};
const lista={ceu:"backgrounds/ceu.webp",meio:"backgrounds/meio.webp",frente:"backgrounds/frente.webp",tijolo:"terrain/tijolo.webp",terra:"terrain/terra.webp",madeira:"terrain/madeira.webp",explosao:"vfx/explosao.webp",fumaca:"vfx/fumaca.webp",poeira:"vfx/poeira.webp",clarao:"vfx/clarao.webp",faisca:"vfx/faisca.webp",marca:"vfx/marca.webp",logo:"ui/logo.webp"};
CHARS.forEach(c=>lista[c]="characters/"+c+".webp");for(let i=0;i<17;i++)lista["w"+i]="weapons/"+i+".webp";
const sons=["explosao","impacto","quica","tijolo","ceramica","pulo","tiro","lingua","chinelo","sumico","selecao","vitoria","agua","ambiente"].map(n=>["s_"+n,"audio/"+n+".mp3"]).concat([["musica","music/baiao.mp3"]]);
for(const c of CHARS)for(const k of["ataque0","ataque1","ataque2","ataque3","dano0","dano1","dano2","dano3","rabo","agua","vitoria"])sons.push([c+"_"+k,"voices/"+c+"_"+k+".mp3"]);

function load(prog){
 const keys=Object.keys(lista);let n=0;
 return Promise.all(keys.map(k=>new Promise(res=>{const i=new Image();i.onload=i.onerror=()=>{prog(++n/keys.length);res()};i.src="assets/"+lista[k];img[k]=i})));
}
/* som: WebAudio (o iPhone só deixa controlar volume por aqui) */
let ac=null,gains={},raw={},loops={};
const vol={musica:.45,efeitos:.9,vozes:1,ambiente:.55};
try{Object.assign(vol,JSON.parse(localStorage.getItem("rabo_vol")||"{}"))}catch(e){}
const on={musica:true,vozes:true,efeitos:true};
try{Object.assign(on,JSON.parse(localStorage.getItem("rabo_som")||"{}"))}catch(e){}
const chave=k=>k==="ambiente"?"efeitos":k,nivel=k=>on[chave(k)]?vol[k]:0;
sons.forEach(([k,u])=>fetch("assets/"+u).then(r=>r.ok?r.arrayBuffer():null).then(b=>{if(b){raw[k]=b;if(ac)decode(k)}}).catch(()=>{}));
function decode(k){const b=raw[k];if(!b)return;delete raw[k];ac.decodeAudioData(b,d=>{buf[k]=d;if(k==="musica")loop("musica","musica");if(k==="s_ambiente")loop("ambiente","s_ambiente")},()=>{})}
function unlock(){try{
 if(!ac){ac=new(window.AudioContext||window.webkitAudioContext)();for(const k in vol){gains[k]=ac.createGain();gains[k].gain.value=nivel(k);gains[k].connect(ac.destination)}Object.keys(raw).forEach(decode)}
 if(ac.state!=="running")ac.resume()}catch(e){}}
function loop(canal,k){if(loops[canal])return;const s=ac.createBufferSource();s.buffer=buf[k];s.loop=true;s.connect(gains[canal]);s.start();loops[canal]=s}
const last={};
function play(k,canal,v,rate){if(!ac||!buf[k]||!nivel(canal))return 0;const t=ac.currentTime;if(last[k]&&t-last[k]<.07)return 0;last[k]=t;
 const s=ac.createBufferSource(),g=ac.createGain();s.buffer=buf[k];s.playbackRate.value=rate||1;g.gain.value=v===undefined?1:v;s.connect(g).connect(gains[canal]);s.start();return buf[k].duration}
/* frases da conversa: baixadas só quando alguém usa */
const pedidas={};
function dizer(k){if(!ac||!nivel("vozes"))return;if(buf[k]){play(k,"vozes",1.3);return}if(pedidas[k])return;pedidas[k]=1;fetch("assets/voices/"+k+".mp3").then(r=>r.arrayBuffer()).then(b=>ac.decodeAudioData(b,d=>{buf[k]=d;play(k,"vozes",1.3)},()=>{})).catch(()=>{delete pedidas[k]})}
function ouvir(a){if(!ac||!nivel("vozes"))return;try{ac.decodeAudioData(a.slice(0),d=>{const s=ac.createBufferSource();s.buffer=d;s.connect(gains.vozes);s.start()},()=>{})}catch(e){}}
let vozAte=0;
function voz(c,k,forte){if(!ac)return;if(!forte&&ac.currentTime<vozAte)return;const d=play(c+"_"+k,"vozes");if(d)vozAte=ac.currentTime+d}
function setVol(k,v){vol[k]=v;if(gains[k])gains[k].gain.value=nivel(k);try{localStorage.setItem("rabo_vol",JSON.stringify(vol))}catch(e){}}
function liga(c,v){on[c]=v;for(const k in gains)if(chave(k)===c)gains[k].gain.value=nivel(k);try{localStorage.setItem("rabo_som",JSON.stringify(on))}catch(e){}}

/* sprites das lagartixas na cor do bando (a pele verde é recolorida; acessórios ficam) */
const tingidos={};
function atlas(c,t,pele){
 const key=c+":"+t+":"+(pele||"");if(tingidos[key])return tingidos[key];
 const src=img[CHARS[c]];if(!src||!src.width)return null;
 const cv=document.createElement("canvas");cv.width=src.width;cv.height=src.height;const x=cv.getContext("2d",{willReadFrequently:true});x.drawImage(src,0,0);
 try{const d=x.getImageData(0,0,cv.width,cv.height),p=d.data,[H,S,V]=TINTA[t];
  for(let i=0;i<p.length;i+=4){if(!p[i+3])continue;const r=p[i],g=p[i+1],b=p[i+2],mx=Math.max(r,g,b),mn=Math.min(r,g,b),df=mx-mn;if(df<mx*.18||mx<40)continue;
   let h=mx===r?((g-b)/df+6)%6:mx===g?(b-r)/df+2:(r-g)/df+4;h*=60;if(h<58||h>165)continue;
   let nh=(H+(h-100)*.35+360)%360,ns=Math.min(1,df/mx*S),nv=Math.min(255,mx*V);
   if(pele){const q=i>>2,px=q%cv.width%200,py=q/cv.width|0;
    if(pele==="pintas"){const gx=(px+(py/16&1)*9)%18-9,gy=py%16-8;if(gx*gx+gy*gy<20){nv=Math.min(255,nv*1.55+40);ns*=.35}}
    else if(pele==="listras"){if((px+py*.5)%22<8){nv*=.45}}
    else if(pele==="arco"){nh=(px*2.6+py)%360;ns=Math.min(1,ns*1.2)}
    else if(pele==="ouro"){nh=44+(h-100)*.1;ns=.92;nv=Math.min(255,nv*1.3+((px+py)%37<5?70:15))}}
   const C=nv*ns,X=C*(1-Math.abs((nh/60)%2-1)),m=nv-C;
   const k=nh/60|0,q=[[C,X,0],[X,C,0],[0,C,X],[0,X,C],[X,0,C],[C,0,X]][k%6];p[i]=q[0]+m;p[i+1]=q[1]+m;p[i+2]=q[2]+m}
  x.putImageData(d,0,0)}catch(e){}
 return tingidos[key]=cv;
}

/* terreno: textura + relevo de borda + musgo. Pintado uma vez; crateras são locais. */
const mk=(w,h)=>{const c=document.createElement("canvas");c.width=w;c.height=h;return c};
function maskCanvas(W,H,test){const c=mk(W,H),x=c.getContext("2d"),d=x.createImageData(W,H),p=d.data;for(let y=0;y<H;y++)for(let i=0;i<W;i++)if(test(i,y))p[(y*W+i)*4+3]=255;x.putImageData(d,0,0);return c}
function pattern(x,im,size){const p=x.createPattern(im,"repeat");if(p&&p.setTransform)p.setTransform(new DOMMatrix().scale(size/(im.width||512)));return p||"#a85a3c"}
/* material de cada mapa: cor de base, fundo, desenho, capa de cima */
const MAT={praia:["#e8c27a","#c99a55","areia",["#fff0c4","#f3d9a0"]],cozinha:["#e9e4d6","#b9c9c4","ladrilho",["#c98b4a","#a86a32"]],
 arraia:["#b5713a","#7c4524","tabua",["#e8b25a","#c9893a"]],caverna:["#5b5470","#37324a","pedra",["#5fd3b4","#3f9c8c"]],
 neve:["#7b8698","#525c70","pedra",["#ffffff","#dcefff"]],cidade:["#8d8f9c","#5c5e70","predio",["#c3c5cf","#a2a4b0"]],
 sertao:["#c8662f","#93401f","estrato",["#e0a04c","#b97a34"]],lua:["#a9a9b8","#6f6f86","cratera",["#d6d6e2","#bcbccb"]]};
function textura(tipo,c1,c2){
 const t=mk(256,256),x=t.getContext("2d"),R=Math.random;x.fillStyle=c1;x.fillRect(0,0,256,256);
 const ponto=(n,c,a,b)=>{x.fillStyle=c;for(let i=0;i<n;i++){const r=a+R()*(b-a);x.beginPath();x.arc(R()*256,R()*256,r,0,7);x.fill()}};
 if(tipo==="areia"){ponto(900,c2+"88",.6,1.8);ponto(500,"#fff3cf99",.5,1.3);ponto(14,"#fff6e6",2,4)}
 else if(tipo==="ladrilho"){for(let j=0;j<4;j++)for(let i=0;i<4;i++){x.fillStyle=(i+j)&1?c2:c1;x.fillRect(i*64,j*64,64,64);x.strokeStyle="#6d7a80";x.lineWidth=3;x.strokeRect(i*64,j*64,64,64);x.fillStyle="#ffffff55";x.fillRect(i*64+6,j*64+6,20,8)}}
 else if(tipo==="tabua"){for(let i=0;i<8;i++){x.fillStyle=i&1?c1:c2;x.fillRect(i*32,0,32,256);x.fillStyle="#00000055";x.fillRect(i*32,0,3,256);x.fillStyle="#ffdca055";x.fillRect(i*32+14,(i*71)%256,4,4)}}
 else if(tipo==="pedra"||tipo==="cratera"){ponto(70,c2+"aa",8,26);ponto(50,"#ffffff18",5,18);ponto(400,"#00000033",.6,2);
  if(tipo==="cratera")for(let i=0;i<14;i++){const px=20+R()*216,py=20+R()*216,r=6+R()*14;x.fillStyle=c2;x.beginPath();x.arc(px,py,r,0,7);x.fill();x.strokeStyle="#e8e8f2";x.lineWidth=2;x.beginPath();x.arc(px,py,r,.3,2.8);x.stroke()}}
 else if(tipo==="predio"){for(let j=0;j<4;j++)for(let i=0;i<5;i++){x.fillStyle="#2c2d40";x.fillRect(i*51+10,j*64+14,30,38);x.fillStyle=R()<.4?"#ffd86a":"#5d7ea8";x.fillRect(i*51+13,j*64+17,24,32);x.fillStyle="#2c2d40";x.fillRect(i*51+24,j*64+17,3,32)}ponto(250,"#00000022",.6,1.6)}
 else if(tipo==="estrato"){for(let j=0;j<256;j+=22){x.fillStyle=(j/22)&1?c2:"#e08a45";x.beginPath();x.moveTo(0,j);for(let i=0;i<=256;i+=16)x.lineTo(i,j+Math.sin(i/256*6.283*2+j)*4);x.lineTo(256,j+9);x.lineTo(0,j+9);x.fill()}ponto(300,"#3a140c44",.6,1.8)}
 return t;
}
function paint(terr,s){
 const W=s.W,H=RS.H,m=s.mask,x=terr.getContext("2d");terr.width=W;terr.height=H;
 const mask=maskCanvas(W,H,(i,y)=>m[y*W+i]);
 const mat=MAT[s.map];
 x.fillStyle=mat?x.createPattern(textura(mat[2],mat[0],mat[1]),"repeat"):s.map==="poco"?pattern(x,img.madeira,190):pattern(x,img.tijolo,300);x.fillRect(0,0,W,H);
 if(s.map==="telhados"){x.fillStyle="#b8401e38";x.fillRect(0,0,W,H)}
 /* terra no fundo, com transição irregular */
 const soil=mk(W,H),sx=soil.getContext("2d");sx.fillStyle=mat?mat[1]+"bb":pattern(sx,img.terra,260);sx.beginPath();sx.moveTo(0,H);
 for(let i=0;i<=W+20;i+=20)sx.lineTo(i,724+Math.sin(i/57)*16+Math.sin(i/23)*7);sx.lineTo(W,H);sx.fill();x.drawImage(soil,0,0);
 /* lajes finas viram tábuas */
 const fina=new Uint8Array(W*H);for(let i=0;i<W;i++){let y=0;while(y<H){if(!m[y*W+i]){y++;continue}let e=y;while(e<H&&m[e*W+i])e++;if(e-y<=36&&e<H)for(let k=y;k<e;k++)fina[k*W+i]=1;y=e}}
 const fm=maskCanvas(W,H,(i,y)=>fina[y*W+i]),wd=mk(W,H),wx=wd.getContext("2d");wx.fillStyle=pattern(wx,img.madeira,190);wx.fillRect(0,0,W,H);wx.globalCompositeOperation="destination-in";wx.drawImage(fm,0,0);if(!mat)x.drawImage(wd,0,0);
 /* manchas de umidade */
 for(let i=0;i<W/45;i++){const px=Math.random()*W,py=260+Math.random()*640,r=30+Math.random()*80,g=x.createRadialGradient(px,py,0,px,py,r);g.addColorStop(0,Math.random()<.6?"#2a100a55":"#ffd9a030");g.addColorStop(1,"#0000");x.fillStyle=g;x.fillRect(px-r,py-r,r*2,r*2)}
 x.globalCompositeOperation="destination-in";x.drawImage(mask,0,0);x.globalCompositeOperation="source-atop";
 /* relevo */
 const e=mk(W,H),ex=e.getContext("2d");
 const borda=(dx,dy,cor,a)=>{ex.globalCompositeOperation="source-over";ex.clearRect(0,0,W,H);ex.drawImage(mask,0,0);ex.globalCompositeOperation="destination-out";ex.drawImage(mask,dx,dy);ex.globalCompositeOperation="source-in";ex.fillStyle=cor;ex.fillRect(0,0,W,H);x.globalAlpha=a;x.drawImage(e,0,0);x.globalAlpha=1};
 borda(0,-18,"#1c0806",.22);borda(0,-9,"#1c0806",.35);borda(0,-3,"#14040a",.7);
 borda(7,0,"#ffdcae",.16);borda(-7,0,"#1c0806",.28);borda(2,0,"#1c0806",.5);borda(-2,0,"#1c0806",.5);
 borda(0,9,"#ffe2b8",.3);borda(0,4,"#fff0d0",.55);
 if(s.map==="muralhas"){x.fillStyle="#24306a55";x.fillRect(0,0,W,H)}
 x.globalCompositeOperation="source-over";
 for(const q of s.props||[])enfeite(x,q);
 /* musgo, capim e trepadeiras */
 const R=Math.random,folha=(px,py,a,l,c)=>{x.fillStyle=c;x.beginPath();x.ellipse(px+Math.cos(a)*l/2,py+Math.sin(a)*l/2,l/2,l/4.5,a,0,7);x.fill()};
 for(let i=0;i<W;i+=3)for(let y=2;y<H-2;y++){
  if(mat){ /* capa própria: neve, areia, musgo de caverna… */
   if(m[y*W+i]&&!m[(y-1)*W+i]){const alto=s.map==="neve"?6:3.4;x.fillStyle=mat[3][R()<.5?0:1];x.beginPath();x.ellipse(i,y+alto*.6,3+R()*2,alto+R()*1.5,0,0,7);x.fill();
     if(s.map==="sertao"&&R()<.006){x.fillStyle="#3f8a3a";x.fillRect(i-3,y-26,6,27);x.fillRect(i-11,y-18,4,9);x.fillRect(i-11,y-11,9,4);x.fillRect(i+7,y-22,4,10);x.fillRect(i+2,y-14,9,4)}
     if(s.map==="caverna"&&R()<.014){x.fillStyle="#ff8fd0";x.fillRect(i-1,y-7,3,7);x.beginPath();x.ellipse(i,y-7,6,4,0,3.14,6.3);x.fill()}
     if(s.map==="praia"&&R()<.008){x.fillStyle="#ff9d8a";x.beginPath();x.arc(i,y+3,4,3.14,6.3);x.fill()}}
   if(s.map==="neve"&&m[y*W+i]&&!m[(y+1)*W+i]&&R()<.05){x.fillStyle="#cfeaff";x.beginPath();x.moveTo(i-3,y);x.lineTo(i+3,y);x.lineTo(i,y+9+R()*12);x.fill()}
  }
  if(!mat&&m[y*W+i]&&!m[(y-1)*W+i]&&!fina[y*W+i]){const moita=Math.sin(i/37)+Math.sin(i/13);if(moita>-.4){x.fillStyle=R()<.5?"#4c8f34":"#6fb043";x.beginPath();x.ellipse(i,y+1,3+R()*2,2.4+R()*2,0,0,7);x.fill();
     if(moita>.6&&R()<.55)folha(i,y,-1.57+(R()-.5)*1.3,6+R()*7,R()<.5?"#86c552":"#5aa23c");if(R()<.012){x.fillStyle=R()<.5?"#fff3c4":"#ff8fb4";x.beginPath();x.arc(i,y-6,2.6,0,7);x.fill()}}}
  if(!mat&&m[y*W+i]&&!m[(y+1)*W+i]&&y<700&&R()<.035){let px=i,py=y;const n=4+R()*9;for(let k=0;k<n;k++){px+=Math.sin(k*1.3+i)*2;py+=5;folha(px,py,k%2?.5:2.6,8,k%3?"#3f7d30":"#5da23e")}}
 }
}
/* cratera: a parte apagada bate com o círculo da colisão (±2 px) */
function crater(terr,c){
 const x=terr.getContext("2d"),{x:cx,y:cy,r}=c,R=Math.random;x.save();
 x.globalCompositeOperation="source-atop";
 let g=x.createRadialGradient(cx,cy,r*.9,cx,cy,r+20);g.addColorStop(0,"#120604ee");g.addColorStop(.45,"#2a100899");g.addColorStop(1,"#0000");x.fillStyle=g;x.beginPath();x.arc(cx,cy,r+22,0,7);x.fill();
 x.strokeStyle="#190806aa";for(let i=0;i<9;i++){let a=R()*6.3,d=r;x.lineWidth=2.2;x.beginPath();x.moveTo(cx+Math.cos(a)*d,cy+Math.sin(a)*d);for(let k=0;k<3;k++){d+=5+R()*9;a+=(R()-.5)*.35;x.lineTo(cx+Math.cos(a)*d,cy+Math.sin(a)*d)}x.stroke()}
 x.globalCompositeOperation="destination-out";x.fillStyle="#000";x.beginPath();for(let i=0;i<=44;i++){const a=i/44*6.2832,d=r+R()*2;x.lineTo(cx+Math.cos(a)*d,cy+Math.sin(a)*d)}x.fill();
 x.globalCompositeOperation="source-atop";x.lineWidth=7;x.strokeStyle="#3a140c";x.beginPath();x.arc(cx,cy,r+3,0,7);x.stroke();
 x.lineWidth=2.5;x.strokeStyle="#f0a372aa";x.beginPath();x.arc(cx,cy,r+2,.15,2.99);x.stroke();
 for(let i=0;i<r/2;i++){const a=R()*6.3,d=r+3+R()*8;x.fillStyle=R()<.5?"#d98a62":"#2a0d08";x.fillRect(cx+Math.cos(a)*d,cy+Math.sin(a)*d,2+R()*3,2+R()*2)}
 x.restore();
}
/* cenários desenhados para os mapas novos: céu (fixo) e silhuetas (rolam devagar) */
const cenas={};
function cenario(id){
 if(!MAT[id])return null;if(cenas[id])return cenas[id];
 const W=1200,H=600,c=mk(W,H),x=c.getContext("2d"),f=mk(W,H),y=f.getContext("2d");let k=7;const R=()=>(k=(k*16807)%2147483647)/2147483647;
 const ceu=(...cs)=>{const g=x.createLinearGradient(0,0,0,H);cs.forEach((q,i)=>g.addColorStop(i/(cs.length-1),q));x.fillStyle=g;x.fillRect(0,0,W,H)};
 const disco=(z,px,py,r,cor)=>{z.fillStyle=cor;z.beginPath();z.arc(px,py,r,0,7);z.fill()};
 const poli=(z,pts,cor)=>{z.fillStyle=cor;z.beginPath();pts.forEach((p,i)=>i?z.lineTo(p[0],p[1]):z.moveTo(p[0],p[1]));z.closePath();z.fill()};
 const ret=(z,a,b,w,h,cor)=>{z.fillStyle=cor;z.fillRect(a,b,w,h)};
 if(id==="praia"){ceu("#38b6ef","#a8e6fb","#ffe9b0");disco(x,900,130,60,"#fff3a0");disco(x,900,130,100,"#fff3a044");
  for(let i=0;i<9;i++){const px=R()*W,py=60+R()*180;for(let j=0;j<5;j++)disco(x,px+j*26,py+R()*14,18+R()*14,"#ffffffcc")}
  ret(y,0,390,W,210,"#1d9fc4");for(let i=0;i<90;i++)ret(y,R()*W,400+R()*160,20+R()*40,3,"#d9fbff88");
  poli(y,[[730,392],[800,350],[880,392]],"#3c8f66");
  for(const[px,h]of[[110,250],[1050,210]]){y.strokeStyle="#7a4a28";y.lineWidth=20;y.beginPath();y.moveTo(px,600);y.quadraticCurveTo(px+50,450,px+20,600-h-60);y.stroke();
   for(let a=0;a<7;a++){const an=a/7*6.283;poli(y,[[px+20,540-h],[px+20+Math.cos(an)*70,540-h+Math.sin(an)*45-20],[px+20+Math.cos(an)*125,540-h+Math.sin(an)*70+22]],a&1?"#2f8f45":"#44ab55")}}}
 else if(id==="cozinha"){ceu("#ffe2b8","#ffd19a");for(let i=0;i<W;i+=60){ret(x,i,0,3,H,"#fff5");}for(let j=0;j<H;j+=60)ret(x,0,j,W,3,"#fff5");
  ret(x,160,70,330,250,"#8a5a34");ret(x,178,88,294,214,"#8fd3ff");ret(x,322,88,8,214,"#8a5a34");ret(x,178,190,294,8,"#8a5a34");disco(x,420,135,28,"#fff6a8");poli(x,[[178,302],[260,230],[340,302]],"#69b85a");
  for(let i=0;i<5;i++){const px=640+i*100;ret(y,px+26,40,6,80,"#6c6c78");if(i&1){disco(y,px+29,160,42,"#c94f3d");ret(y,px+25,110,8,20,"#444")}else{disco(y,px+29,150,32,"#9aa4b0");disco(y,px+29,150,22,"#6f7884")}}
  ret(y,820,330,240,270,"#d8dbe4");ret(y,820,430,240,6,"#8d909c");ret(y,840,360,12,50,"#8d909c");ret(y,70,450,200,150,"#7a4a2c");for(let i=0;i<4;i++){ret(y,90+i*44,390-(i&1)*24,34,62+(i&1)*24,["#e2574a","#4fb06a","#f0b52e","#5a8fd8"][i])}}
 else if(id==="arraia"){ceu("#141a44","#3a2a66","#8a3f6a");for(let i=0;i<140;i++)ret(x,R()*W,R()*330,2,2,"#fff9");disco(x,190,110,38,"#fdf3c4");
  for(let i=0;i<5;i++){const px=260+i*200+R()*60,py=90+R()*140;poli(x,[[px,py-34],[px+24,py],[px,py+34],[px-24,py]],["#ff5d73","#ffd23f","#35d0ba"][i%3]);disco(x,px,py+40,7,"#ffb02e")}
  for(const[py,n]of[[60,0],[150,1]]){for(let i=0;i<W;i+=38){const q=py+Math.sin((i%300)/300*3.14)*46;poli(y,[[i,q],[i+30,q+3],[i+28,q+40],[i+15,q+28],[i+2,q+38]],["#ff5d73","#ffd23f","#35d0ba","#b06cff","#8ee85a"][(i/38+n)%5|0])}}
  for(let i=0;i<W;i+=150){poli(y,[[i,600],[i,470],[i+65,420],[i+130,470],[i+130,600]],"#2a1840");ret(y,i+45,500,40,44,"#ffb52e")}}
 else if(id==="caverna"){ceu("#0d0b1c","#221a3a","#123a40");for(let i=0;i<26;i++){const px=R()*W,h=60+R()*200;poli(x,[[px-40,0],[px+40,0],[px,h]],"#2b2446");poli(x,[[px-55,600],[px+55,600],[px+10,600-h]],"#221d38")}
  for(let i=0;i<14;i++){const px=R()*W,py=420+R()*150,cor=["#5ff0d0","#c98bff","#6fb8ff"][i%3];const g=y.createRadialGradient(px,py,0,px,py,70);g.addColorStop(0,cor+"66");g.addColorStop(1,cor+"00");y.fillStyle=g;y.fillRect(px-70,py-70,140,140);
   for(let j=-1;j<2;j++)poli(y,[[px+j*16-7,py+22],[px+j*26,py-30+Math.abs(j)*16],[px+j*16+7,py+22]],cor)}}
 else if(id==="neve"){ceu("#5d84c4","#b8d3ee","#eef6ff");disco(x,260,130,46,"#fffbe6");
  const serra=(z,base,amp,cor,n)=>{for(let i=-1;i<n;i++){const l=W/n*1.5,px=i*W/n+R()*60,top=base-amp*(.6+R()*.5);poli(z,[[px,H],[px+l/2,top],[px+l,H]],cor);poli(z,[[px+l/2,top],[px+l/2+l*.13,top+(H-top)*.26],[px+l/2+l*.02,top+(H-top)*.2],[px+l/2-l*.12,top+(H-top)*.25]],"#fff")}};
  serra(x,430,230,"#8ea4c8",5);serra(y,520,170,"#66799e",6);
  for(let i=0;i<34;i++){const px=R()*W,py=520+R()*60;for(let j=0;j<3;j++)poli(y,[[px-26+j*6,py-j*24],[px,py-48-j*24],[px+26-j*6,py-j*24]],"#2f5a52")}}
 else if(id==="cidade"){ceu("#2b2f66","#8a5a96","#ff9e6b");disco(x,940,330,70,"#ffd27a");
  const linha=(z,cor,min,max,luz)=>{for(let i=0;i<W;){const l=50+R()*80,h=min+R()*(max-min);ret(z,i,H-h,l,h,cor);for(let j=H-h+12;j<H-20;j+=26)for(let q=i+10;q<i+l-12;q+=20)if(R()<luz)ret(z,q,j,8,12,"#ffdc7a");i+=l+4+R()*10}};
  linha(x,"#4b3a6e",170,380,.12);linha(y,"#241c42",80,270,.3)}
 else if(id==="sertao"){ceu("#f2702e","#ffb547","#ffe8a8");disco(x,600,330,110,"#fff2b0");disco(x,600,330,170,"#fff2b033");
  for(const[px,l,h]of[[40,260,200],[420,170,140],[820,300,230]])poli(x,[[px,600],[px+40,600-h],[px+l,600-h],[px+l+60,600]],"#b85a34");
  ret(y,0,540,W,60,"#8a3d20");for(let i=0;i<9;i++){const px=60+i*135+R()*40,h=80+R()*90,cor="#3d5a2e";ret(y,px,560-h,20,h,cor);disco(y,px+10,560-h,10,cor);ret(y,px-28,590-h,14,44,cor);ret(y,px-28,620-h,30,14,cor);ret(y,px+34,570-h,14,38,cor);ret(y,px+18,594-h,28,14,cor)}}
 else if(id==="lua"){ceu("#03030c","#0d0d28","#20204a");for(let i=0;i<320;i++)ret(x,R()*W,R()*H,R()<.1?3:1.5,R()<.1?3:1.5,"#fff");
  disco(x,860,180,120,"#2f7fd0");x.save();x.beginPath();x.arc(860,180,120,0,7);x.clip();for(let i=0;i<9;i++)disco(x,780+R()*170,90+R()*180,18+R()*36,"#4fae62");for(let i=0;i<8;i++){x.fillStyle="#ffffff99";x.fillRect(740+R()*180,80+R()*200,60+R()*60,9)}disco(x,930,240,150,"#00001866");x.restore();
  for(let i=-1;i<8;i++){const px=i*180+R()*60;poli(y,[[px,600],[px+80,470+R()*60],[px+150,500+R()*40],[px+260,600]],"#34344e")}
  ret(y,330,430,6,110,"#c8c8d8");ret(y,336,430,66,40,"#3fbf5a");disco(y,368,450,11,"#ffd23f")}
 return cenas[id]={ceu:c,meio:f};
}
/* laje construída pelo Puxadinho */
function build(terr,b){const x=terr.getContext("2d");x.save();x.fillStyle=img.madeira.width?pattern(x,img.madeira,190):"#a8703c";x.fillRect(b.x,b.y,b.w,b.h);x.strokeStyle="#2a100a";x.lineWidth=3;x.strokeRect(b.x+1.5,b.y+1.5,b.w-3,b.h-3);x.fillStyle="#ffe2b8aa";x.fillRect(b.x+3,b.y+2,b.w-6,3);x.restore()}
/* chuva: ruído filtrado em repetição, no mesmo canal dos efeitos */
let chuvaG=null;
function chuva(v){if(!ac)return;
 if(!chuvaG){if(!v)return;const b=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate),d=b.getChannelData(0);let a=0;for(let i=0;i<d.length;i++){a+=.35*(Math.random()*2-1-a);d[i]=a}
  const s=ac.createBufferSource(),f=ac.createBiquadFilter();s.buffer=b;s.loop=true;f.type="highpass";f.frequency.value=700;chuvaG=ac.createGain();chuvaG.gain.value=0;s.connect(f).connect(chuvaG).connect(gains.ambiente);s.start()}
 chuvaG.gain.setTargetAtTime(v?.7:0,ac.currentTime,.5)}
/* acessórios: desenhados no mesmo quadro de 200x200 do personagem (olho em 155,74) */
function veste(x,q){
 if(!q)return;x.save();x.lineJoin="round";x.lineCap="round";x.lineWidth=4;x.strokeStyle="#231018";
 const f=c=>{x.fillStyle=c;x.fill();x.stroke()},p=(...a)=>{x.beginPath();x.moveTo(a[0],a[1]);for(let i=2;i<a.length;i+=2)x.lineTo(a[i],a[i+1]);x.closePath()},
  el=(a,b,rx,ry,c)=>{x.beginPath();x.ellipse(a,b,rx,ry,0,0,7);f(c)};
 if(q.r==="oculos"){x.beginPath();x.moveTo(118,70);x.lineTo(182,70);x.stroke();el(148,76,16,13,"#15121c");el(176,75,11,11,"#15121c");x.fillStyle="#fff9";x.fillRect(141,69,9,4)}
 else if(q.r==="bigode"){x.beginPath();x.moveTo(170,99);x.bezierCurveTo(150,92,132,104,130,116);x.bezierCurveTo(146,110,160,116,170,106);x.bezierCurveTo(180,116,192,108,197,97);x.bezierCurveTo(190,104,182,94,170,99);f("#3b2316")}
 else if(q.r==="mascara"){p(122,66,150,60,166,70,186,62,190,82,172,92,162,82,150,92,126,86);f("#c23fb0");el(150,76,9,7,"#fff");el(176,75,7,6,"#fff");x.fillStyle="#222";x.fillRect(150,73,5,6);x.fillRect(175,72,4,6);el(124,56,5,13,"#ffd23f")}
 const c=q.c;
 if(c==="bone"){x.beginPath();x.arc(146,56,30,3.14,6.28);x.closePath();f("#2f6fe0");p(168,50,206,56,204,63,166,60);f("#2456b8");el(146,27,5,4,"#fff")}
 else if(c==="palha"){el(148,55,52,12,"#e6bd5c");x.beginPath();x.arc(148,52,28,3.14,6.28);x.closePath();f("#f0cd70");x.fillStyle="#b23b32";x.fillRect(121,44,54,8)}
 else if(c==="natal"){x.beginPath();x.moveTo(116,58);x.quadraticCurveTo(140,4,176,26);x.quadraticCurveTo(150,26,178,56);x.closePath();f("#d92f3c");x.beginPath();x.rect(114,50,68,13);f("#fff");el(180,27,10,10,"#fff")}
 else if(c==="capacete"){x.beginPath();x.arc(148,58,36,3.14,6.28);x.closePath();f("#8a9a5b");x.beginPath();x.rect(108,56,82,8);f("#6d7a46");el(148,40,8,8,"#e8e0c0")}
 else if(c==="cangaco"){x.beginPath();x.moveTo(100,48);x.quadraticCurveTo(108,4,148,30);x.quadraticCurveTo(188,4,198,48);x.quadraticCurveTo(148,70,100,48);f("#8a5a2c");for(const[a,b]of[[126,42],[148,46],[170,42]]){el(a,b,6,6,"#ffd23f")}}
 else if(c==="cartola"){el(148,54,40,8,"#1b1626");x.beginPath();x.rect(124,6,48,46);f("#241d33");x.fillStyle="#c9304a";x.fillRect(126,38,44,9)}
 else if(c==="flor"){for(let i=0;i<5;i++){const a=i*1.257;el(128+Math.cos(a)*13,48+Math.sin(a)*13,10,10,"#ff7fc0")}el(128,48,8,8,"#ffd23f")}
 else if(c==="coroa"){p(120,56,116,18,134,36,148,10,162,36,182,18,178,56);f("#ffcc2e");el(148,43,6,6,"#e2364f");el(128,45,4,4,"#3fc4ff");el(169,45,4,4,"#3fc4ff")}
 x.restore();
}
/* caixas, barris, pedras… por cima da textura do mapa; crateras apagam junto */
function enfeite(x,q){
 const{x:a,y:b,w,h,k}=q,l=()=>{x.strokeStyle="#22100a";x.lineWidth=3};x.save();l();
 if(k==="caixa"){x.fillStyle="#b9803f";x.fillRect(a,b,w,h);x.strokeRect(a+1.5,b+1.5,w-3,h-3);x.strokeStyle="#6e4420";x.lineWidth=6;x.strokeRect(a+7,b+7,w-14,h-14);x.beginPath();x.moveTo(a+8,b+8);x.lineTo(a+w-8,b+h-8);x.stroke()}
 else if(k==="barril"){x.fillStyle="#8d5a30";x.fillRect(a,b,w,h);x.fillStyle="#ffffff30";x.fillRect(a+w*.2,b,w*.15,h);x.fillStyle="#44454f";for(const v of[.16,.72])x.fillRect(a,b+h*v,w,7);x.strokeRect(a+1.5,b+1.5,w-3,h-3)}
 else if(k==="lata"){x.fillStyle="#9fb0bd";x.fillRect(a,b,w,h);x.fillStyle="#ffffff55";x.fillRect(a+w*.18,b,w*.12,h);x.fillStyle="#d8453f";x.fillRect(a,b+h*.3,w,h*.35);x.fillStyle="#fff";x.fillRect(a,b+h*.44,w,5);x.strokeRect(a+1.5,b+1.5,w-3,h-3)}
 else if(k==="vaso"){x.fillStyle="#c8623a";x.fillRect(a,b,w,h);x.fillStyle="#e07a4c";x.fillRect(a,b,w,11);x.strokeRect(a+1.5,b+1.5,w-3,h-3);x.fillStyle="#4f9a3c";for(let i=0;i<5;i++){x.beginPath();x.ellipse(a+w*(.1+.2*i),b+2,7,4,i,0,7);x.fill()}}
 else if(k==="pedra"){x.fillStyle="#857d86";x.fillRect(a,b,w,h);for(let j=b+10;j<b+h;j+=18)for(let i=a+9;i<a+w;i+=20){x.fillStyle=(i+j)%3?"#9c949c":"#726a74";x.beginPath();x.ellipse(i,j,10,8,0,0,7);x.fill();x.lineWidth=1.5;x.stroke()}l();x.strokeRect(a+1.5,b+1.5,w-3,h-3)}
 else if(k==="poste"){x.fillStyle="#7a4f2a";x.fillRect(a,b,w,h);x.strokeRect(a+1.5,b+1.5,w-3,h-3)}
 else if(k==="muro"){x.strokeRect(a+1.5,b+1.5,w-3,h-3);x.fillStyle="#ffffff38";x.fillRect(a,b,w,6)}
 x.restore();
}
window.ART={dizer,ouvir,veste,enfeite,CHARS,CORES,img,load,atlas,paint,crater,cenario,build,chuva,unlock,play,voz,vol,setVol,on,liga};
})();
