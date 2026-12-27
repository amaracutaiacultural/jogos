/* Carregamento de arte, pintura do terreno e sons. Não muda nenhuma regra. */
(function(){
"use strict";
const CHARS=["zuleica","tonho","pipoca","gertrudes","biju","osvaldo"];
const CORES=["#ff5d73","#2fd3bd","#b06cff","#ffc43d","#ff8a3d","#c4915e"];
const TINTA=[[350,1.05,1],[172,1,1],[272,.95,1],[45,1.25,1.08],[22,1.2,1.02],[28,.6,.74]];
const img={},buf={};
const lista={reboco:"terrain/reboco.webp",urbCeu:"backgrounds/urbano_ceu.webp",urbMeio:"backgrounds/urbano_meio.webp",ceu:"backgrounds/ceu.webp",meio:"backgrounds/meio.webp",frente:"backgrounds/frente.webp",tijolo:"terrain/tijolo.webp",terra:"terrain/terra.webp",madeira:"terrain/madeira.webp",explosao:"vfx/explosao.webp",fumaca:"vfx/fumaca.webp",poeira:"vfx/poeira.webp",clarao:"vfx/clarao.webp",faisca:"vfx/faisca.webp",marca:"vfx/marca.webp",logo:"ui/logo.webp"};
CHARS.forEach(c=>lista[c]="characters/"+c+".webp?v=29");for(let i=0;i<32;i++)lista["w"+i]="weapons/"+i+".webp";
const sons=["explosao","impacto","quica","tijolo","ceramica","pulo","tiro","lingua","chinelo","sumico","selecao","vitoria","agua","explosao2","explosao3","impacto2","impacto3","impacto4","tijolo2","agua2","quica2","gancho","solta"].map(n=>["s_"+n,"audio/"+n+".mp3"]);
/* sons que se repetem muito ganham variações, sorteadas a cada vez */
const VAR={s_explosao:["s_explosao2","s_explosao3"],s_impacto:["s_impacto2","s_impacto3","s_impacto4"],s_tijolo:["s_tijolo2"],s_agua:["s_agua2"],s_quica:["s_quica2"]};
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
function decode(k){const b=raw[k];if(!b)return;delete raw[k];ac.decodeAudioData(b,d=>{buf[k]=d},()=>{})}
function unlock(){try{
 if(!ac){ac=new(window.AudioContext||window.webkitAudioContext)();for(const k in vol){gains[k]=ac.createGain();gains[k].gain.value=nivel(k);gains[k].connect(ac.destination)}Object.keys(raw).forEach(decode);tema(quer.mapa,quer.tensa,true)}
 if(ac.state!=="running"&&!congelado)ac.resume()}catch(e){}}
/* pausa no aparelho: música, ambiente e efeitos param juntos */
let congelado=false;
function congela(v){if(v===congelado)return;congelado=v;if(ac)(v?ac.suspend():ac.resume()).catch(()=>{})}
/* trilha e ambiente de cada mapa; a versão tensa entra no fim da partida. Só baixa o que o mapa usa. */
const TRILHA={quintal:["baiao","ambiente"],telhados:["urbano","amb_cidade"],muralhas:["noite","amb_noite"],poco:["bossa","ambiente"],praia:["bossa","amb_praia"],cozinha:["choro","amb_cozinha"],arraia:["quadrilha","amb_noite"],caverna:["caverna","amb_caverna"],neve:["serra","amb_vento"],cidade:["urbano","amb_cidade"],sertao:["viola","amb_sertao"],lua:["lua","amb_lua"]};
let quer={mapa:"quintal",tensa:false};
function tema(mapa,tensa,forca){
 if(!forca&&quer.mapa===mapa&&quer.tensa===tensa)return;quer={mapa,tensa};if(!ac)return;
 const[m,a]=TRILHA[mapa]||TRILHA.quintal;loop("musica","music/"+m+(tensa?"_tensa":"")+".mp3");loop("ambiente","audio/"+a+".mp3")}
const trilhas={},querCanal={};
function loop(canal,u){
 querCanal[canal]=u;
 const toca=()=>{const atual=loops[canal];if(querCanal[canal]!==u||atual&&atual.u===u)return;const t=ac.currentTime,s=ac.createBufferSource(),g=ac.createGain();s.buffer=trilhas[u];s.loop=true;
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(1,t+1.2);s.connect(g).connect(gains[canal]);s.start();
  if(atual){atual.g.gain.setValueAtTime(atual.g.gain.value,t);atual.g.gain.linearRampToValueAtTime(0,t+1.2);atual.s.stop(t+1.3)}loops[canal]={u,s,g}};
 if(trilhas[u])return toca();
 fetch("assets/"+u).then(r=>r.ok?r.arrayBuffer():null).then(b=>{if(b)ac.decodeAudioData(b,d=>{trilhas[u]=d;toca()},()=>{})}).catch(()=>{})}
const last={};
function play(k,canal,v,rate){if(!ac||!buf[k]||!nivel(canal))return 0;const t=ac.currentTime;if(last[k]&&t-last[k]<.07)return 0;last[k]=t;
 const vs=VAR[k],q=vs?[k,...vs][Math.random()*(vs.length+1)|0]:k,s=ac.createBufferSource(),g=ac.createGain();s.buffer=buf[q]||buf[k];s.playbackRate.value=rate||1;g.gain.value=v===undefined?1:v;s.connect(g).connect(gains[canal]);s.start();return buf[k].duration}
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
    else if(pele==="xadrez"){const a=(px/13|0)&1,b=(py/13|0)&1;nv*=a&&b?.42:a||b?.72:1.15;nv=Math.min(255,nv)}
    else if(pele==="melancia"){if((px+Math.sin(py/7)*5+999)%24<9){nh=118;ns=.85;nv*=.55}else{nh=352;ns=.78;nv=Math.min(255,nv*1.15);if((px*7+py*13)%97<5)nv*=.15}}
    else if(pele==="onca"){const gx=(px+(py/20&1)*11)%22-11,gy=py%20-10,d=gx*gx+gy*gy;nh=38;ns=.82;nv=Math.min(255,nv*1.25);if(d<14){nh=26;nv*=.62}else if(d<44&&(gx+gy)%7)nv*=.28}
    else if(pele==="zebra"){ns=.04;nv=(px+Math.sin(py/9)*8+999)%22<10?nv*.22:Math.min(255,nv*1.75+50)}
    else if(pele==="camuflada"){const k=Math.sin(px/9)+Math.sin(py/7+px/17)+Math.sin((px+py)/13);nh=k>.7?34:80;ns=.6;nv*=k<-.6?.4:k>.7?.75:.9}
    else if(pele==="brasil"){if((py+px*.3)%34<13){nh=50;ns=.92;nv=Math.min(255,nv*1.45+30)}else{nh=135;ns=.85}}
    else if(pele==="neon"){nh=(px+py)%64<32?185:305;ns=.85;nv=Math.min(255,nv*1.5+60)}
    else if(pele==="galaxia"){nh=228+Math.sin(px/19+py/23)*52;ns=.75;nv=nv*.62;if((px*31+py*17)%211<4){ns=0;nv=255}}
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
/* mapas urbanos: reboco pintado, tijolo aparente, janelas acesas, canos, pichação e telhas.
   Tudo é desenhado dentro da máscara: a explosão leva junto. */
const URBANO={telhados:1,cidade:1};
const REBOCO=["#9a6a86","#b07a52","#6f6f9e","#8a5560","#5f7f88","#a08a80"];
function cheio(m,W,x,y,w,h){if(x<0||x+w>=W||y<0||y+h>=RS.H)return false;for(let j=y;j<=y+h;j+=6)for(let i=x;i<=x+w;i+=6)if(!m[j*W+i])return false;return true}
function paredes(x,s){
 const W=s.W,H=RS.H,R=Math.random;
 x.fillStyle=pattern(x,img.tijolo,240);x.fillRect(0,0,W,H);x.fillStyle="#3a1c4a40";x.fillRect(0,0,W,H);
 for(let i=0,k=0;i<W;k++){const l=170+R()*130;
  x.save();x.beginPath();x.rect(i,0,l,H);x.clip();
  x.globalAlpha=.9;x.fillStyle=REBOCO[(k+(R()*2|0))%REBOCO.length];x.fillRect(i,0,l,H);x.globalAlpha=1;
  for(let n=0;n<l*1.6;n++){x.fillStyle=R()<.5?"#ffffff12":"#1a082016";x.beginPath();x.arc(i+R()*l,200+R()*(H-200),1+R()*7,0,7);x.fill()}
  x.globalCompositeOperation="overlay";x.globalAlpha=.45;x.fillStyle=pattern(x,img.reboco,380);x.fillRect(i,0,l,H);x.globalAlpha=1;x.globalCompositeOperation="source-over";
  /* reboco caído mostrando o tijolo */
  for(let n=0;n<7;n++){const px=i+R()*l,py=280+R()*(H-320),r=14+R()*34;x.beginPath();for(let q=0;q<11;q++){const a=q/11*6.283,d=r*(.55+R()*.6);x.lineTo(px+Math.cos(a)*d*1.3,py+Math.sin(a)*d*.8)}x.closePath();
   x.fillStyle=pattern(x,img.tijolo,240);x.fill();x.strokeStyle="#2a1030aa";x.lineWidth=2.5;x.stroke();x.strokeStyle="#ffe0c055";x.lineWidth=1.2;x.translate(0,2.5);x.stroke();x.translate(0,-2.5)}
  x.fillStyle="#1c0a2a66";x.fillRect(i,0,4,H);x.fillStyle="#ffd9c033";x.fillRect(i+4,0,2,H);
  x.restore();i+=l}
}
function janela(x,px,py,acesa){
 const w=38,h=46;
 if(acesa){const g=x.createRadialGradient(px+w/2,py+h/2,6,px+w/2,py+h/2,70);g.addColorStop(0,"#ffb03a66");g.addColorStop(1,"#ffb03a00");x.fillStyle=g;x.fillRect(px-52,py-48,w+104,h+96)}
 x.fillStyle="#2a1426";x.fillRect(px-5,py-5,w+10,h+10);x.fillStyle="#6b3f48";x.fillRect(px-3,py-3,w+6,h+6);
 const g=x.createLinearGradient(0,py,0,py+h);g.addColorStop(0,acesa?"#ffe58a":"#2b2450");g.addColorStop(1,acesa?"#ff9a2e":"#171233");x.fillStyle=g;x.fillRect(px,py,w,h);
 if(acesa){x.fillStyle="#8a3a2a99";x.beginPath();x.moveTo(px,py);x.lineTo(px+15,py);x.quadraticCurveTo(px+11,py+22,px,py+31);x.fill()}
 else{x.fillStyle="#9a8ad033";x.beginPath();x.moveTo(px+4,py+h);x.lineTo(px+22,py);x.lineTo(px+31,py);x.lineTo(px+13,py+h);x.fill()}
 x.fillStyle="#3a1c2a";x.fillRect(px+w/2-1.5,py,3,h);x.fillRect(px,py+h*.45,w,3);
 x.fillStyle="#c9a8a0";x.fillRect(px-8,py+h+4,w+16,6);x.fillStyle="#2a142688";x.fillRect(px-6,py+h+10,w+12,4);
 if(Math.random()<.45){const vx=px+6+Math.random()*24,vy=py+h+4;x.fillStyle="#b4532f";x.beginPath();x.moveTo(vx-8,vy-11);x.lineTo(vx+8,vy-11);x.lineTo(vx+5,vy);x.lineTo(vx-5,vy);x.fill();
  for(let n=0;n<9;n++){x.fillStyle=n&1?"#2f7a3a":"#56a847";x.beginPath();x.ellipse(vx+Math.random()*16-8,vy-13-Math.random()*10,5.5,2.6,Math.random()*3,0,7);x.fill()}}
}
function enfeitaCidade(x,s){
 const W=s.W,H=RS.H,m=s.mask,R=Math.random,feitos=[];
 s.feitos=feitos;
 const livre=(a,b,w,h)=>cheio(m,W,a|0,b|0,w,h)&&!feitos.some(f=>a<f[0]+f[2]&&a+w>f[0]&&b<f[1]+f[3]&&b+h>f[1]);
 /* pichações */
 const pichacoes=["RABO\nSOLTO","EITA!","SARUÊ","É NÓIS","♛"];let np=0;
 for(let t=0;t<600&&np<Math.ceil(W/520);t++){const a=R()*(W-150),b=300+R()*480;if(!livre(a,b,140,90))continue;feitos.push([a,b,140,90]);
  const txt=pichacoes[np%pichacoes.length].split("\n");x.save();x.translate(a+70,b+45);x.rotate((R()-.5)*.18);x.textAlign="center";x.textBaseline="middle";x.lineJoin="round";
  x.font=(txt[0]==="♛"?70:txt.length>1?38:36)+"px Lilita,sans-serif";txt.forEach((l,i)=>{const y=(i-(txt.length-1)/2)*36;x.lineWidth=9;x.strokeStyle="#241034dd";x.strokeText(l,0,y);x.fillStyle=["#e58bd8","#6fe0d0","#ffd35a","#ff8f6a"][np%4]+"e6";x.fillText(l,0,y)});x.restore();np++}
 /* janelas em fileiras */
 for(let t=0,n=0;t<2400&&n<W/75;t++){const a=(R()*(W-70))|0,b=(250+R()*560)|0;if(!livre(a-10,b-12,58,76))continue;feitos.push([a-34,b-26,106,108]);janela(x,a,b,R()<.55);n++}
 /* canos */
 for(let t=0,n=0;t<400&&n<W/600;t++){const a=(R()*(W-40))|0,b=(380+R()*380)|0;if(!livre(a,b,34,120))continue;feitos.push([a,b,34,120]);n++;
  x.fillStyle="#2c2440";x.fillRect(a+10,b,14,104);x.fillStyle="#8a7aa0";x.fillRect(a+13,b,4,104);for(const q of[8,52,96]){x.fillStyle="#1d1630";x.fillRect(a+7,b+q,20,7)}
  x.beginPath();x.arc(a+17,b+106,13,0,7);x.fillStyle="#3a3054";x.fill();x.beginPath();x.arc(a+17,b+107,8,0,7);x.fillStyle="#140e24";x.fill()}
}
function beirais(x,s){
 const livre2=(a,b,w,h)=>cheio(s.mask,s.W,a,b|0,w,30)&&!(s.feitos||[]).some(f=>a<f[0]+f[2]&&a+w>f[0]&&b<f[1]+f[3]&&b+h>f[1]);
 const W=s.W,H=RS.H,m=s.mask,R=Math.random,telha=s.map==="telhados";
 for(let i=0;i<W;i+=6)for(let y=8;y<H-40;y++){if(!m[y*W+i]||m[(y-1)*W+i])continue;
  if(telha){x.fillStyle="#3a1418";x.beginPath();x.roundRect(i-1,y-1,8,17,3);x.fill();x.fillStyle=(i/6&1)?"#c4553c":"#d96a46";x.beginPath();x.roundRect(i,y,6,13,3);x.fill();x.fillStyle="#ffb08855";x.fillRect(i+1,y+1,2,9)}
  else{x.fillStyle="#b9a0b4";x.fillRect(i,y,6,7);x.fillStyle="#ffe6d0aa";x.fillRect(i,y,6,2);x.fillStyle="#3a1c3c99";x.fillRect(i,y+7,6,4)}}
 /* cordões de luz presos sob o beiral */
 for(let t=0,n=0;t<500&&n<W/420;t++){const a=(R()*(W-150))|0;let y=250;while(y<H-80&&!m[y*W+a])y++;const b=y+22;if(!livre2(a,b,130,45))continue;n++;
  x.strokeStyle="#1d1024";x.lineWidth=1.6;x.beginPath();x.moveTo(a,b);x.quadraticCurveTo(a+65,b+34,a+130,b);x.stroke();
  for(let k=1;k<8;k++){const u=k/8,px=a+130*u,py=b+68*u*(1-u)+4,g=x.createRadialGradient(px,py,0,px,py,15);g.addColorStop(0,"#ffd76acc");g.addColorStop(1,"#ffb03a00");x.fillStyle=g;x.fillRect(px-15,py-15,30,30);x.fillStyle="#fff1b0";x.beginPath();x.arc(px,py,3,0,7);x.fill()}}
}
/* cozinha: armários esmaltados com gaveta e puxador, tampo de pedra, prateleiras de madeira.
   Só pintura: a colisão é a do mapa e tudo some junto com a explosão. */
function moveis(x,s){
 const W=s.W,H=RS.H,m=s.mask,R=Math.random;
 const caixa=(a,b,w,h,r,cor)=>{x.fillStyle=cor;x.beginPath();x.roundRect(a,b,w,h,r);x.fill()};
 /* trechos sólidos de cada coluna */
 const col=[];for(let i=0;i<W;i++){const l=[];let y=0;while(y<H){if(!m[y*W+i]){y++;continue}let e=y;while(e<H&&m[e*W+i])e++;l.push([y,e]);y=e}col.push(l)}
 const chao=i=>{const q=col[i][col[i].length-1];return q&&q[1]===H?q[0]:H};
 const cores=[["#1f7f78","#2a9a90","#145a58"],["#c2483a","#d9604c","#8e2c24"],["#2f66a0","#3f7fbf","#1f4670"],["#d18a1e","#e9a532","#9a6010"]];
 let n=0;
 for(let a=0;a<W;){
  if(chao(a)===H){a++;continue}let b=a;while(b<W&&chao(b)<H)b++;
  const tops=[];for(let i=a;i<b;i+=4)tops.push(chao(i));tops.sort((p,q)=>p-q);const top=tops[tops.length>>1],w=b-a,[base,claro,escuro]=cores[n++%cores.length];
  x.fillStyle=base;x.fillRect(a,0,w,H);
  x.fillStyle=escuro;x.fillRect(a,0,7,H);x.fillRect(b-7,0,7,H);
  const np=Math.max(2,Math.round(w/100)),pw=(w-14)/np;
  for(let k=0;k<np;k++){const px=a+7+k*pw;
   caixa(px+4,top+24,pw-8,34,6,escuro);caixa(px+7,top+26,pw-14,28,5,claro);caixa(px+pw/2-17,top+36,34,7,4,"#5a3a10");caixa(px+pw/2-16,top+35,32,5,3,"#ffd98a");
   for(let y=top+64;y<H;y+=150){caixa(px+4,y,pw-8,142,8,escuro);caixa(px+7,y+3,pw-14,134,6,claro);caixa(px+17,y+14,pw-34,112,10,escuro);caixa(px+19,y+17,pw-38,108,9,base);
    x.fillStyle="#ffffff2a";x.fillRect(px+22,y+20,pw-44,4);const bx=k&1?px+13:px+pw-13;x.fillStyle="#5a3a10";x.beginPath();x.arc(bx,y+46,7,0,7);x.fill();x.fillStyle="#ffd98a";x.beginPath();x.arc(bx-1,y+44,4.5,0,7);x.fill()}}
  /* pote de mantimento: a coluna alta em cima da bancada */
  for(let i=a;i<b;){if(chao(i)>=top-20){i++;continue}let j=i;while(j<b&&chao(j)<top-20)j++;const t0=chao((i+j)>>1),pl=j-i;
   x.fillStyle="#efe2c4";x.fillRect(i,t0,pl,top-t0);x.fillStyle="#c9b48c";x.fillRect(i+pl-9,t0,9,top-t0);x.fillStyle="#ffffffaa";x.fillRect(i+5,t0+18,5,top-t0-28);
   x.fillStyle=pattern(x,img.madeira,120);x.fillRect(i,t0,pl,14);x.fillStyle="#3a1c0c";x.fillRect(i,t0+14,pl,3);
   caixa(i+4,t0+34,pl-8,30,5,"#8e2c24");x.fillStyle="#ffe9c0";x.font="12px Lilita,sans-serif";x.textAlign="center";x.textBaseline="middle";x.fillText(["CAFÉ","SAL","FUBÁ","DOCE"][n%4],i+pl/2,t0+50);i=j}
  /* tampo de pedra */
  x.fillStyle="#e9e1d6";x.fillRect(a,top,w,17);x.fillStyle="#a99a92";x.fillRect(a,top+17,w,5);x.fillStyle="#3a201899";x.fillRect(a,top+22,w,4);
  x.strokeStyle="#9d8f8888";x.lineWidth=1.3;for(let k=0;k<w/28;k++){const px=a+R()*w;x.beginPath();x.moveTo(px,top+2+R()*4);x.lineTo(px+8+R()*16,top+8+R()*8);x.stroke()}
  a=b}
 /* prateleiras soltas: tábua grossa com veio e pregos */
 const wp=pattern(x,img.madeira,160);
 for(let i=0;i<W;i++)for(const[y,e]of col[i])if(e<H){const h=e-y;x.fillStyle=wp;x.fillRect(i,y,1,h);x.fillStyle="#ffd9a0";x.fillRect(i,y,1,4);x.fillStyle="#3a1a0855";x.fillRect(i,e-Math.min(9,h*.35),1,9)}
 for(let i=2;i<W;i++)for(const[y,e]of col[i])if(e<H&&e-y<=56&&!col[i-1].some(q=>q[0]===y&&q[1]===e))for(const d of[10]){x.fillStyle="#2a1408";x.beginPath();x.arc(i+d,(y+e)/2,3.5,0,7);x.fill()}
}
/* ---------- terreno próprio dos mapas com arte nova: só pintura, a colisão é a do mapa ---------- */
/* trechos sólidos de cada coluna */
function trechos(s){const W=s.W,H=RS.H,m=s.mask,col=[];for(let i=0;i<W;i++){const l=[];let y=0;while(y<H){if(!m[y*W+i]){y++;continue}let e=y;while(e<H&&m[e*W+i])e++;l.push([y,e]);y=e}col.push(l)}
 const chao=i=>{const q=col[i]&&col[i][col[i].length-1];return q&&q[1]===H?q[0]:H};
 /* coluna fina e alta (poste, pau de barraca): bem mais alta que o chão dos dois lados */
 const poste=i=>{const t=chao(i);if(t===H)return false;return chao(Math.max(0,i-24))>t+60&&chao(Math.min(W-1,i+24))>t+60};
 const finos=fn=>{for(let i=0;i<W;i++)for(const[y,e]of col[i])if(e<H&&e-y<=70){const v=col[Math.min(W-1,i+6)].find(q=>q[1]<H&&Math.abs(q[0]-y)<9),u=col[Math.max(0,i-6)].find(q=>q[1]<H&&Math.abs(q[0]-y)<9);
   fn(i,y,e,!!(v&&Math.abs(v[0]-y)>1||u&&Math.abs(u[0]-y)>1))}};
 return{col,chao,poste,finos}}
const bolha=(x,a,b,r,c)=>{x.fillStyle=c;x.beginPath();x.arc(a,b,r,0,7);x.fill()};
const oval=(x,a,b,rx,ry,c,g)=>{x.fillStyle=c;x.beginPath();x.ellipse(a,b,rx,ry,g||0,0,7);x.fill()};
const degrade=(x,y0,y1,...cs)=>{const g=x.createLinearGradient(0,y0,0,y1);cs.forEach((c,i)=>g.addColorStop(i/(cs.length-1),c));return g};
function praia(x,s){
 const W=s.W,H=RS.H,R=Math.random,T=trechos(s);
 x.fillStyle=degrade(x,520,H,"#ffe2a6","#efbd74","#c98a52","#9c6440");x.fillRect(0,0,W,H);
 for(let k=0;k<6;k++){const b=700+k*52;x.strokeStyle=k&1?"#a96d3f66":"#fff0c255";x.lineWidth=7;x.beginPath();for(let i=0;i<=W+20;i+=20)x.lineTo(i,b+Math.sin(i/90+k*2)*13+Math.sin(i/31+k)*5);x.stroke()}
 for(let n=0;n<W*2.4;n++)bolha(x,R()*W,280+R()*(H-280),.7+R()*1.7,R()<.5?"#8a5a3055":"#fff6d066");
 for(let n=0;n<W/55;n++){const i=R()*W|0,t=T.chao(i);if(t===H)continue;const a=i,b=t+34+R()*Math.max(1,H-t-60),q=R();
  if(q<.4){x.save();x.translate(a,b);x.rotate(R()*.8-.4);x.fillStyle=R()<.5?"#ffd0c0":"#fff1de";x.strokeStyle="#8a4a3a";x.lineWidth=2;x.beginPath();x.moveTo(0,9);x.arc(0,0,12,Math.PI*.95,Math.PI*2.05);x.closePath();x.fill();x.stroke();for(const d of[-7,0,7]){x.beginPath();x.moveTo(0,8);x.lineTo(d,-9);x.stroke()}x.restore()}
  else if(q<.55){x.save();x.translate(a,b);x.rotate(R()*6);x.fillStyle="#ff7f5c";x.strokeStyle="#8a3420";x.lineWidth=2;x.beginPath();for(let k=0;k<10;k++){const g=k*.6283,d=k&1?6:15;x.lineTo(Math.cos(g)*d,Math.sin(g)*d)}x.closePath();x.fill();x.stroke();bolha(x,0,0,2,"#ffd0b0");x.restore()}
  else{const r=5+R()*11;oval(x,a,b,r*1.3,r,"#8f6a52");oval(x,a-r*.3,b-r*.3,r*.6,r*.4,"#c9a684")}}
 /* coqueiro cortado vira poste de bambu; lajes viram deque e palha */
 for(let i=0;i<W;i++){if(!T.poste(i))continue;const t=T.chao(i),u=(i%18)/18;x.fillStyle=u<.18||u>.82?"#7a4a22":u<.45?"#e0b860":"#bf8c3c";x.fillRect(i,t,1,H-t);for(let y=t+24;y<H;y+=52){x.fillStyle="#6a3c18";x.fillRect(i,y,1,7);x.fillStyle="#f4d684";x.fillRect(i,y+7,1,3)}}
 T.finos((i,y,e,torto)=>{const h=e-y;
  if(torto){x.fillStyle=degrade(x,y,e,"#f7d273","#c4913a","#8a5c22");x.fillRect(i,y,1,h);if(i%5<2){x.fillStyle="#7a4c1c";x.fillRect(i,y+h*(.3+(i*7%11)/22),1,h)}if(i%7<2){x.fillStyle="#ffe9a0";x.fillRect(i,y,1,h*(.3+(i*13%9)/20))}}
  else{x.fillStyle=i%34<3?"#4a2a14":(i/34|0)&1?"#b9773c":"#cf8c48";x.fillRect(i,y,1,h);x.fillStyle="#ffdfa8";x.fillRect(i,y,1,5);x.fillStyle="#6a3c1c";x.fillRect(i,y+Math.min(h-4,15),1,3);if(i%34===17)bolha(x,i,y+10,3,"#3a2010")}});
}
function neve(x,s){
 const W=s.W,H=RS.H,R=Math.random,T=trechos(s);
 x.fillStyle=degrade(x,330,H,"#7d8db4","#5a678e","#3d4668");x.fillRect(0,0,W,H);
 /* faces da pedra */
 for(let n=0;n<W/9;n++){const a=R()*W,b=300+R()*(H-300),r=18+R()*46;x.fillStyle=R()<.5?"#aebbe02e":"#1c224444";x.beginPath();x.moveTo(a,b-r);x.lineTo(a+r*(.5+R()*.6),b+r*.2);x.lineTo(a+r*(R()-.5),b+r*(.5+R()*.5));x.lineTo(a-r*(.4+R()*.6),b+r*R()*.4);x.fill()}
 x.strokeStyle="#222a4c88";x.lineWidth=2;for(let n=0;n<W/26;n++){let a=R()*W,b=320+R()*(H-320);x.beginPath();x.moveTo(a,b);for(let k=0;k<3;k++){a+=(R()-.5)*30;b+=10+R()*18;x.lineTo(a,b)}x.stroke()}
 /* capa de neve grossa e escorrida no topo de tudo que é chão */
 for(let i=0;i<W;i++){const t=T.chao(i);if(t===H)continue;const g=26+Math.sin(i/17)*7+Math.sin(i/7.3)*4;x.fillStyle="#a9c4ee";x.fillRect(i,t,1,g+7);x.fillStyle="#e4f0ff";x.fillRect(i,t,1,g);x.fillStyle="#ffffff";x.fillRect(i,t,1,g*.45)}
 /* lajes: blocos de gelo com neve em cima */
 T.finos((i,y,e)=>{const h=e-y;x.fillStyle=degrade(x,y,e,"#cdf3ff","#74c4ea","#3f86c4");x.fillRect(i,y,1,h);if((i+(y*3|0))%47<6){x.fillStyle="#ffffff77";x.fillRect(i,y+h*.3+((i+y)%47)*2,1,h*.35)}if(i%58<2){x.fillStyle="#2f6aa8";x.fillRect(i,y,1,h)}
  const g=Math.min(h*.55,11+Math.sin(i/9)*4);x.fillStyle="#fff";x.fillRect(i,y,1,g);x.fillStyle="#b9d4f4";x.fillRect(i,y+g,1,3)});
 for(let n=0;n<W/8;n++){const i=R()*W|0,t=T.chao(i);if(t<H)bolha(x,i,t+40+R()*(H-t-40),1+R()*2.2,"#dceaff77")}
}
function arraia(x,s){
 const W=s.W,H=RS.H,R=Math.random,T=trechos(s);
 x.fillStyle=degrade(x,640,H,"#b06a3a","#7d4028","#4e2420");x.fillRect(0,0,W,H);
 for(let n=0;n<W*1.4;n++)bolha(x,R()*W,500+R()*(H-500),.8+R()*2.4,R()<.5?"#2a100a66":"#e8a86040");
 /* cerca de ripas com bandeirinhas e palha por cima */
 const cores=["#ff4f6a","#ffd23f","#35d0ba","#b06cff","#8ee85a"];
 for(let i=0;i<W;i++){const t=T.chao(i);if(t===H||T.poste(i))continue;x.fillStyle=i%30<3?"#3a1a10":(i/30|0)&1?"#a9653a":"#bd7744";x.fillRect(i,t+14,1,78);x.fillStyle="#ffd09a66";x.fillRect(i,t+14,1,3);x.fillStyle="#3a1a1088";x.fillRect(i,t+92,1,7);
  x.fillStyle="#efc35a";x.fillRect(i,t,1,15+Math.sin(i/5)*3+R()*4);x.fillStyle="#a8741e";x.fillRect(i,t+14+Math.sin(i/5)*3,1,3)}
 for(let i=10,n=0;i<W-40;i+=38,n++){const t=T.chao(i);if(t===H||Math.abs(T.chao(i+30)-t)>14)continue;x.strokeStyle="#2a1030";x.lineWidth=2;x.beginPath();x.moveTo(i-4,t+29);x.lineTo(i+34,t+29);x.stroke();x.fillStyle=cores[n%5];x.beginPath();x.moveTo(i,t+30);x.lineTo(i+28,t+30);x.lineTo(i+27,t+66);x.lineTo(i+14,t+54);x.lineTo(i+1,t+66);x.fill()}
 for(let i=0;i<W;i++){if(!T.poste(i))continue;const t=T.chao(i),sebo=Math.abs(i-W/2)<12;
  for(let y=t;y<H;y++){if(sebo)x.fillStyle=((y+(i-W/2)*2.2)%64+64)%64<32?"#e2364f":"#fff3d6";else x.fillStyle=i%14<3||i%14>11?"#5a3014":i%14<7?"#d99a54":"#a96c34";x.fillRect(i,y,1,1)}
  if(!sebo)for(let y=t+40;y<H;y+=70){x.fillStyle="#f0d8a0";x.fillRect(i,y,1,9)}}
 /* telhados de lona listrada nas barracas; lajes soltas viram fardos de feno */
 T.finos((i,y,e,torto)=>{const h=e-y;
  if(torto){const par=[["#e2364f","#fff0d8"],["#2f6fd0","#ffd23f"],["#2f9a6a","#fff0d8"]][(i/340|0)%3];x.fillStyle=par[(i/22|0)&1];x.fillRect(i,y,1,h);x.fillStyle="#ffffff66";x.fillRect(i,y,1,4);const d=Math.abs(Math.sin(i/22*Math.PI))*9;x.fillStyle="#2a0c2aaa";x.fillRect(i,e-12+d,1,3)}
  else{x.fillStyle=degrade(x,y,e,"#ffdd7a","#dca63c","#a87424");x.fillRect(i,y,1,h);if((i*7)%13<3){x.fillStyle="#8a5c1a";x.fillRect(i,y+(i*11%19)/19*h*.7,1,h*.3)}if(i%48>18&&i%48<25){x.fillStyle="#8e3a24";x.fillRect(i,y,1,h)}x.fillStyle="#fff0b0";x.fillRect(i,y,1,4)}});
}
function lua(x,s){
 const W=s.W,H=RS.H,R=Math.random,T=trechos(s);
 x.fillStyle=degrade(x,300,H,"#d4d2e6","#a5a2c4","#6c688e");x.fillRect(0,0,W,H);
 for(let n=0;n<W*1.6;n++)bolha(x,R()*W,250+R()*(H-250),.8+R()*2.2,R()<.5?"#3a346055":"#ffffff66");
 const cratera=(a,b,r)=>{oval(x,a,b,r*1.18,r*.8,"#ffffff77");oval(x,a,b+r*.08,r,r*.66,"#55507c");oval(x,a,b+r*.2,r*.8,r*.45,"#76719c")};
 for(let n=0;n<W/34;n++)cratera(R()*W,330+R()*(H-340),7+R()*24);
 for(let i=0;i<W;i++){const t=T.chao(i);if(t===H)continue;x.fillStyle="#f4f2ff";x.fillRect(i,t,1,9+Math.sin(i/11)*3);x.fillStyle="#8a86ae";x.fillRect(i,t+10+Math.sin(i/11)*3,1,4)}
 /* pedras flutuando: poeira clara em cima e veios de cristal que brilham por baixo */
 T.finos((i,y,e)=>{const h=e-y;x.fillStyle=degrade(x,y,e,"#f0eefc","#8f8bb4","#4a466e");x.fillRect(i,y,1,h);
  if((i%61)<9){const c=(i/61|0)&1?"#c98bff":"#5ff0e0",k=1-Math.abs(i%61-4)/5;x.fillStyle=c;x.fillRect(i,e-h*.62*k-2,1,h*.62*k);x.fillStyle="#ffffffcc";x.fillRect(i,e-h*.3*k-2,1,h*.2*k)}});
 for(let n=0;n<W/120;n++){const i=R()*(W-20)|0,t=T.chao(i);if(t<H-60){const b=t+40+R()*40;for(const[d,h]of[[0,24],[-7,15],[8,17]]){x.fillStyle="#5ff0e0";x.beginPath();x.moveTo(i+d-4,b);x.lineTo(i+d*1.5,b-h);x.lineTo(i+d+4,b);x.fill()}oval(x,i,b,15,4,"#2a264e88")}}
}
const PINTA={cozinha:moveis,praia,neve,arraia,lua};
/* a pintura é um gerador: cada "yield" é uma pausa possível (vale o quanto já foi feito, de 0 a 1) */
function paint(terr,s){const g=pinta(terr,s);while(!g.next().done);}
function* pinta(terr,s){
 const W=s.W,H=RS.H,m=s.mask,x=terr.getContext("2d");terr.width=W;terr.height=H;
 const mask=maskCanvas(W,H,(i,y)=>m[y*W+i]);
 yield .08;
 const mat=MAT[s.map];
 x.fillStyle=mat?x.createPattern(textura(mat[2],mat[0],mat[1]),"repeat"):s.map==="poco"?pattern(x,img.madeira,190):pattern(x,img.tijolo,300);x.fillRect(0,0,W,H);
 const urb=URBANO[s.map];
 if(urb){paredes(x,s);yield .14;enfeitaCidade(x,s)}
 const novo=PINTA[s.map];if(novo)novo(x,s);
 yield .18;
 /* terra no fundo, com transição irregular */
 const soil=mk(W,H),sx=soil.getContext("2d");sx.fillStyle=mat?mat[1]+"bb":pattern(sx,img.terra,260);sx.beginPath();sx.moveTo(0,H);
 for(let i=0;i<=W+20;i+=20)sx.lineTo(i,724+Math.sin(i/57)*16+Math.sin(i/23)*7);sx.lineTo(W,H);sx.fill();if(!URBANO[s.map]&&!novo)x.drawImage(soil,0,0);
 yield .24;
 /* lajes finas viram tábuas */
 const fina=new Uint8Array(W*H);for(let i=0;i<W;i++){let y=0;while(y<H){if(!m[y*W+i]){y++;continue}let e=y;while(e<H&&m[e*W+i])e++;if(e-y<=36&&e<H)for(let k=y;k<e;k++)fina[k*W+i]=1;y=e}}
 yield .3;
 const fm=maskCanvas(W,H,(i,y)=>fina[y*W+i]),wd=mk(W,H),wx=wd.getContext("2d");wx.fillStyle=pattern(wx,img.madeira,190);wx.fillRect(0,0,W,H);wx.globalCompositeOperation="destination-in";wx.drawImage(fm,0,0);if(!mat)x.drawImage(wd,0,0);
 const sem=mat&&!urb;
 yield .38;
 /* manchas de umidade */
 for(let i=0;i<(novo?0:W/45);i++){const px=Math.random()*W,py=260+Math.random()*640,r=30+Math.random()*80,g=x.createRadialGradient(px,py,0,px,py,r);g.addColorStop(0,Math.random()<.6?"#2a100a55":"#ffd9a030");g.addColorStop(1,"#0000");x.fillStyle=g;x.fillRect(px-r,py-r,r*2,r*2)}
 yield .44;
 x.globalCompositeOperation="destination-in";x.drawImage(mask,0,0);x.globalCompositeOperation="source-atop";
 /* relevo */
 const e=mk(W,H),ex=e.getContext("2d");
 const borda=(dx,dy,cor,a)=>{ex.globalCompositeOperation="source-over";ex.clearRect(0,0,W,H);ex.drawImage(mask,0,0);ex.globalCompositeOperation="destination-out";ex.drawImage(mask,dx,dy);ex.globalCompositeOperation="source-in";ex.fillStyle=cor;ex.fillRect(0,0,W,H);x.globalAlpha=a;x.drawImage(e,0,0);x.globalAlpha=1};
 borda(0,-18,"#1c0806",.22);yield .5;borda(0,-9,"#1c0806",.35);yield .54;borda(0,-3,"#14040a",.7);yield .58;
 borda(7,0,"#ffdcae",.16);yield .62;borda(-7,0,"#1c0806",.28);yield .66;borda(2,0,"#1c0806",.5);yield .7;borda(-2,0,"#1c0806",.5);yield .74;
 borda(0,9,"#ffe2b8",.3);yield .78;borda(0,4,"#fff0d0",.55);yield .82;
 if(s.map==="muralhas"){x.fillStyle="#24306a55";x.fillRect(0,0,W,H)}
 x.globalCompositeOperation="source-over";
 if(urb)beirais(x,s);
 x.urbano=!!urb;x.novo=s.map;for(const q of s.props||[])enfeite(x,q);x.urbano=false;x.novo="";
 /* musgo, capim e trepadeiras */
 const R=Math.random,folha=(px,py,a,l,c)=>{x.fillStyle=c;x.beginPath();x.ellipse(px+Math.cos(a)*l/2,py+Math.sin(a)*l/2,l/2,l/4.5,a,0,7);x.fill()};
 yield .84;
 for(let i=0;i<W;i+=3){if(i&&i%240===0)yield .84+.16*i/W;
 for(let y=2;y<H-2;y++){
  if(mat&&!urb&&s.map!=="cozinha"){ /* capa própria: neve, areia, musgo de caverna… */
   if(m[y*W+i]&&!m[(y-1)*W+i]){const alto=s.map==="neve"?6:3.4;x.fillStyle=mat[3][R()<.5?0:1];x.beginPath();x.ellipse(i,y+alto*.6,3+R()*2,alto+R()*1.5,0,0,7);x.fill();
     if(s.map==="sertao"&&R()<.006){x.fillStyle="#3f8a3a";x.fillRect(i-3,y-26,6,27);x.fillRect(i-11,y-18,4,9);x.fillRect(i-11,y-11,9,4);x.fillRect(i+7,y-22,4,10);x.fillRect(i+2,y-14,9,4)}
     if(s.map==="caverna"&&R()<.014){x.fillStyle="#ff8fd0";x.fillRect(i-1,y-7,3,7);x.beginPath();x.ellipse(i,y-7,6,4,0,3.14,6.3);x.fill()}
     if(s.map==="praia"&&R()<.008){x.fillStyle="#ff9d8a";x.beginPath();x.arc(i,y+3,4,3.14,6.3);x.fill()}}
   if(s.map==="neve"&&m[y*W+i]&&!m[(y+1)*W+i]&&R()<.05){x.fillStyle="#cfeaff";x.beginPath();x.moveTo(i-3,y);x.lineTo(i+3,y);x.lineTo(i,y+9+R()*12);x.fill()}
  }
  if(!mat&&!urb&&m[y*W+i]&&!m[(y-1)*W+i]&&!fina[y*W+i]){const moita=Math.sin(i/37)+Math.sin(i/13);if(moita>-.4){x.fillStyle=R()<.5?"#4c8f34":"#6fb043";x.beginPath();x.ellipse(i,y+1,3+R()*2,2.4+R()*2,0,0,7);x.fill();
     if(moita>.6&&R()<.55)folha(i,y,-1.57+(R()-.5)*1.3,6+R()*7,R()<.5?"#86c552":"#5aa23c");if(R()<.012){x.fillStyle=R()<.5?"#fff3c4":"#ff8fb4";x.beginPath();x.arc(i,y-6,2.6,0,7);x.fill()}}}
  if(!mat&&m[y*W+i]&&!m[(y+1)*W+i]&&y<700&&R()<.035){let px=i,py=y;const n=4+R()*9;for(let k=0;k<n;k++){px+=Math.sin(k*1.3+i)*2;py+=5;folha(px,py,k%2?.5:2.6,8,k%3?"#3f7d30":"#5da23e")}}
 }}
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
/* os fundos pintados só são baixados quando o mapa vai ser usado (não pesam na abertura do jogo) */
const FOTO=["cozinha","praia","neve","arraia","lua"],fotos={};
function fundo(id){if(!FOTO.includes(id))return Promise.resolve();return fotos[id]||(fotos[id]=Promise.all(["Ceu","Meio"].map(k=>new Promise(res=>{const i=img[id+k]=new Image();i.onload=res;i.onerror=()=>{delete fotos[id];res()};i.src="assets/backgrounds/"+id+"_"+k.toLowerCase()+".webp?v=29"}))))}
function cenario(id){
 if(URBANO[id])return img.urbCeu&&img.urbCeu.width&&img.urbMeio.width?{ceu:img.urbCeu,meio:img.urbMeio,urbano:1}:null;
 if(FOTO.includes(id)){fundo(id);const c=img[id+"Ceu"],m=img[id+"Meio"];if(c.width&&m.width)return{ceu:c,meio:m,urbano:1}}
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
/*ANCORAS: gerado por tools/lagartixas.py. Por quadro: olho, pescoço, costas, mão, boca, pé e mão de trás (x,y no quadro de 200).*/
const ANCORAS={zuleica:{k:0.772,q:[[144,80,132,112,106,112,131,155,167,109,79,152,137,148],[144,80,132,112,106,112,131,155,167,109,79,152,137,148],[123,58,113,90,95,103,140,108,146,87,93,153,142,98],[144,80,132,112,106,112,131,155,167,109,79,152,137,148],[144,80,132,112,106,112,131,147,167,109,79,152,137,148],[144,78,132,111,106,111,140,152,167,108,70,152,128,148],[144,78,132,111,106,111,140,156,167,108,70,147,128,143],[144,80,132,112,106,112,131,155,167,109,79,144,137,140],[144,78,132,111,106,111,123,155,167,108,87,149,145,144],[144,78,132,111,106,111,123,150,167,108,87,153,145,149],[138,63,127,94,103,101,145,100,162,92,59,145,152,111],[143,87,130,113,109,102,114,86,167,116,49,106,156,143],[129,76,121,109,102,112,133,101,152,106,112,149,154,135],[124,77,115,110,98,120,85,78,147,106,88,155,163,83],[118,55,110,88,96,102,68,62,142,84,114,147,159,62],[123,58,113,90,95,103,140,108,146,87,93,153,142,98],[138,63,127,94,103,101,145,100,162,92,59,145,152,111],[143,87,130,113,109,102,114,86,167,116,49,106,156,143],[129,76,121,109,102,112,133,101,152,106,112,149,154,135]]},
tonho:{k:0.743,q:[[144,93,132,118,105,104,131,155,162,121,79,152,137,148],[144,93,132,118,105,104,131,155,162,121,79,152,137,148],[123,71,113,96,89,97,140,108,141,99,93,153,142,98],[144,93,132,118,105,104,131,155,162,121,79,152,137,148],[144,93,132,118,105,104,131,147,162,121,79,152,137,148],[144,92,132,116,105,102,140,152,162,119,70,152,128,148],[144,92,132,116,105,102,140,156,162,119,70,147,128,143],[144,93,132,118,105,104,131,155,162,121,79,144,137,140],[144,92,132,116,105,102,123,155,162,119,87,149,145,144],[144,92,132,116,105,102,123,150,162,119,87,153,145,149],[139,76,127,100,100,93,145,100,157,104,59,145,152,111],[143,101,130,119,112,94,114,86,161,128,49,106,156,143],[129,90,121,114,99,104,133,101,147,117,112,149,154,135],[124,90,115,116,93,114,85,78,142,118,88,155,163,83],[118,68,110,94,89,97,68,62,136,96,114,147,159,62],[123,71,113,96,89,97,140,108,141,99,93,153,142,98],[139,76,127,100,100,93,145,100,157,104,59,145,152,111],[143,101,130,119,112,94,114,86,161,128,49,106,156,143],[129,90,121,114,99,104,133,101,147,117,112,149,154,135]]},
pipoca:{k:0.98,q:[[142,89,132,118,108,114,131,155,165,125,79,152,137,148],[142,89,132,118,108,114,131,155,165,125,79,152,137,148],[122,67,113,95,97,103,140,108,144,103,93,153,142,98],[142,89,132,118,108,114,131,155,165,125,79,152,137,148],[142,89,132,118,108,114,131,147,165,125,79,152,137,148],[142,87,132,116,108,112,140,152,165,124,70,152,128,148],[142,87,132,116,108,112,140,156,165,124,70,147,128,143],[142,89,132,118,108,114,131,155,165,125,79,144,137,140],[142,87,132,116,108,112,123,155,165,124,87,149,145,144],[142,87,132,116,108,112,123,150,165,124,87,153,145,149],[137,72,127,100,105,102,145,100,160,108,59,145,152,111],[142,96,130,119,111,104,114,86,165,132,49,106,156,143],[128,85,121,114,105,113,133,101,150,122,112,149,154,135],[122,86,115,115,100,120,85,78,145,122,88,155,163,83],[117,64,110,94,98,102,68,62,140,100,114,147,159,62],[122,67,113,95,97,103,140,108,144,103,93,153,142,98],[137,72,127,100,105,102,145,100,160,108,59,145,152,111],[142,96,130,119,111,104,114,86,165,132,49,106,156,143],[128,85,121,114,105,113,133,101,150,122,112,149,154,135]]},
gertrudes:{k:0.862,q:[[143,89,132,117,106,108,131,155,169,122,79,152,137,148],[143,89,132,117,106,108,131,155,169,122,79,152,137,148],[122,67,113,95,92,100,140,108,148,99,93,153,142,98],[143,89,132,117,106,108,131,155,169,122,79,152,137,148],[143,89,132,117,106,108,131,147,169,122,79,152,137,148],[143,88,132,116,106,107,140,152,169,120,70,152,128,148],[143,88,132,116,106,107,140,156,169,120,70,147,128,143],[143,89,132,117,106,108,131,155,169,122,79,144,137,140],[143,88,132,116,106,107,123,155,169,120,87,149,145,144],[143,88,132,116,106,107,123,150,169,120,87,153,145,149],[138,72,127,99,101,96,145,100,163,105,59,145,152,111],[142,97,130,118,111,98,114,86,168,129,49,106,156,143],[128,86,121,113,101,108,133,101,154,118,112,149,154,135],[123,86,115,115,96,117,85,78,148,118,88,155,163,83],[118,64,110,93,93,99,68,62,143,97,114,147,159,62],[122,67,113,95,92,100,140,108,148,99,93,153,142,98],[138,72,127,99,101,96,145,100,163,105,59,145,152,111],[142,97,130,118,111,98,114,86,168,129,49,106,156,143],[128,86,121,113,101,108,133,101,154,118,112,149,154,135]]},
biju:{k:0.787,q:[[144,85,132,115,106,111,131,155,170,115,79,152,137,148],[144,85,132,115,106,111,131,155,170,115,79,152,137,148],[123,62,113,92,94,102,140,108,149,92,93,153,142,98],[144,85,132,115,106,111,131,155,170,115,79,152,137,148],[144,85,132,115,106,111,131,147,170,115,79,152,137,148],[144,83,132,113,106,110,140,152,170,113,70,152,128,148],[144,83,132,113,106,110,140,156,170,113,70,147,128,143],[144,85,132,115,106,111,131,155,170,115,79,144,137,140],[144,83,132,113,106,110,123,155,170,113,87,149,145,144],[144,83,132,113,106,110,123,150,170,113,87,153,145,149],[138,68,127,96,103,100,145,100,165,98,59,145,152,111],[143,92,130,115,110,101,114,86,169,122,49,106,156,143],[129,81,121,111,102,111,133,101,155,111,112,149,154,135],[123,82,115,112,98,119,85,78,150,111,88,155,163,83],[118,60,110,90,95,101,68,62,144,90,114,147,159,62],[123,62,113,92,94,102,140,108,149,92,93,153,142,98],[138,68,127,96,103,100,145,100,165,98,59,145,152,111],[143,92,130,115,110,101,114,86,169,122,49,106,156,143],[129,81,121,111,102,111,133,101,155,111,112,149,154,135]]},
osvaldo:{k:0.758,q:[[147,87,135,115,105,110,134,156,176,116,69,152,140,148],[147,87,135,115,105,110,134,156,176,116,69,152,140,148],[126,65,117,93,93,99,143,108,155,94,83,153,145,98],[147,87,135,115,105,110,134,156,176,116,69,152,140,148],[147,87,135,115,105,110,134,147,176,116,69,152,140,148],[147,85,135,114,105,108,143,152,176,114,60,151,132,148],[147,85,135,114,105,108,143,156,176,114,60,147,132,144],[147,87,135,115,105,110,134,156,176,116,69,143,140,140],[147,85,135,114,105,108,126,155,176,114,77,148,149,145],[147,85,135,114,105,108,126,151,176,114,77,152,149,149],[142,70,130,97,101,98,148,100,171,99,49,144,156,111],[147,94,133,116,108,100,118,87,176,123,39,106,160,144],[132,83,125,112,101,109,136,102,161,112,102,149,158,135],[127,84,119,113,96,116,89,78,156,113,79,155,167,83],[122,62,114,91,94,98,71,63,151,91,104,147,162,62],[126,65,117,93,93,99,143,108,155,94,83,153,145,98],[142,70,130,97,101,98,148,100,171,99,49,144,156,111],[147,94,133,116,108,100,118,87,176,123,39,106,160,144],[132,83,125,112,101,109,136,102,161,112,102,149,158,135]]}};
/*FIM ANCORAS*/
/* quadros de cada lagartixa na folha (200x200 cada), na ordem de tools/lagartixas.py */
const Q={parada:0,pisca:1,mira:2,semrabo:3,anda:4,pulo:10,queda:11,dano:12,afogando:13,comemora:14,mirasem:15,pulosem:16,quedasem:17,danosem:18};
/* onde estão olho, pescoço, costas, mão, boca, pé e mão de trás naquele quadro */
function ponto(n,q){const a=ANCORAS[CHARS[n]],p=a.q[q]||a.q[0];return{k:a.k,olho:[p[0],p[1]],pesc:[p[2],p[3]],costas:[p[4],p[5]],mao:[p[6],p[7]],boca:[p[8],p[9]],pe:[p[10],p[11]],mao2:[p[12],p[13]]}}
/* a lagartixa vestida, no quadro de 200x200 (quem chama escolhe a escala) */
function desenha(x,n,t,q,quadro){const a=atlas(n,t,q&&q.p);if(!a)return false;const p=ponto(n,quadro||0);
 if(q&&q.t)costas(x,q,p);x.drawImage(a,(quadro||0)*200,0,200,200,0,0,200,200);if(q&&(q.c||q.r||q.n))veste(x,q,p);return true}
/* os acessórios foram desenhados com o olho em 154,74; o pescoço em 138,122; as costas em 92,95.
   Cada grupo é levado até o ponto certo da silhueta, no tamanho da cabeça. */
function preso(x,em,de,k){x.translate(em[0],em[1]);x.scale(k,k);x.translate(-de[0],-de[1])}
/* o que fica atrás do corpo: capas, asas, mochila… (mesmo quadro de 200x200) */
function costas(x,q,a){const t=q&&q.t;if(!t)return;x.save();if(a)preso(x,a.costas,[92,95],a.k);x.lineJoin="round";x.lineCap="round";x.lineWidth=4;x.strokeStyle="#231018";
 const f=c=>{x.fillStyle=c;x.fill();x.stroke()},p=(...a)=>{x.beginPath();x.moveTo(a[0],a[1]);for(let i=2;i<a.length;i+=2)x.lineTo(a[i],a[i+1]);x.closePath()},el=(a,b,rx,ry,c,g)=>{x.beginPath();x.ellipse(a,b,rx,ry,g||0,0,7);f(c)};
 if(t==="capa"||t==="capaazul"){x.beginPath();x.moveTo(118,92);x.quadraticCurveTo(40,60,2,96);x.quadraticCurveTo(30,110,8,148);x.quadraticCurveTo(70,132,120,130);x.closePath();f(t==="capa"?"#e2364f":"#2f6fe0")}
 else if(t==="mochila"){x.beginPath();x.roundRect(48,56,62,62,18);f("#ff8a3d");x.beginPath();x.roundRect(58,86,42,24,8);f("#ffd23f")}
 else if(t==="casco"){el(92,100,58,46,"#4f8f3a");el(92,94,30,22,"#86c25a");for(const[a,b]of[[50,100],[134,100],[92,62]])el(a,b,9,9,"#86c25a")}
 else if(t==="prancha")el(82,80,17,82,"#5ad1ff",.75);
 else if(t==="morcego"){p(114,96,92,30,60,4,56,34,30,22,34,52,6,56,30,76,18,96,60,92,96,116);f("#4a2d66")}
 else if(t==="borbol"){el(70,54,30,44,"#ff7fc0",-.6);el(52,104,26,28,"#ffd23f",.4);el(68,50,9,14,"#fff",-.6);el(50,104,8,9,"#7fd8ff")}
 else if(t==="foguete"){for(const a of[46,80]){x.beginPath();x.roundRect(a,50,26,72,13);f("#c8d0dc");p(a,62,a+13,34,a+26,62);f("#e2364f");p(a+3,122,a+13,166,a+23,122);f("#ffb02e")}}
 else if(t==="anjo"){for(const[a,b,rx,g]of[[58,48,46,.7],[46,74,40,.35],[46,100,32,.05]])el(a,b,rx,17,"#fff",g)}
 x.restore();
}
function veste(x,q,a){
 if(!q)return;x.save();if(a)preso(x,a.olho,[154,74],a.k);x.lineJoin="round";x.lineCap="round";x.lineWidth=4;x.strokeStyle="#231018";
 const f=c=>{x.fillStyle=c;x.fill();x.stroke()},p=(...a)=>{x.beginPath();x.moveTo(a[0],a[1]);for(let i=2;i<a.length;i+=2)x.lineTo(a[i],a[i+1]);x.closePath()},
  el=(a,b,rx,ry,c)=>{x.beginPath();x.ellipse(a,b,rx,ry,0,0,7);f(c)};
 if(q.r==="oculos"){x.beginPath();x.moveTo(118,70);x.lineTo(182,70);x.stroke();el(148,76,16,13,"#15121c");el(176,75,11,11,"#15121c");x.fillStyle="#fff9";x.fillRect(141,69,9,4)}
 else if(q.r==="bigode"){x.beginPath();x.moveTo(170,99);x.bezierCurveTo(150,92,132,104,130,116);x.bezierCurveTo(146,110,160,116,170,106);x.bezierCurveTo(180,116,192,108,197,97);x.bezierCurveTo(190,104,182,94,170,99);f("#3b2316")}
 else if(q.r==="mascara"){p(122,66,150,60,166,70,186,62,190,82,172,92,162,82,150,92,126,86);f("#c23fb0");el(150,76,9,7,"#fff");el(176,75,7,6,"#fff");x.fillStyle="#222";x.fillRect(150,73,5,6);x.fillRect(175,72,4,6);el(124,56,5,13,"#ffd23f")}
 const c=q.c;
 x.save();x.translate(0,a?3:9);
 if(c==="bone"){x.beginPath();x.arc(146,56,30,3.14,6.28);x.closePath();f("#2f6fe0");p(168,50,206,56,204,63,166,60);f("#2456b8");el(146,27,5,4,"#fff")}
 else if(c==="palha"){el(148,55,52,12,"#e6bd5c");x.beginPath();x.arc(148,52,28,3.14,6.28);x.closePath();f("#f0cd70");x.fillStyle="#b23b32";x.fillRect(121,44,54,8)}
 else if(c==="natal"){x.beginPath();x.moveTo(116,58);x.quadraticCurveTo(140,4,176,26);x.quadraticCurveTo(150,26,178,56);x.closePath();f("#d92f3c");x.beginPath();x.rect(114,50,68,13);f("#fff");el(180,27,10,10,"#fff")}
 else if(c==="capacete"){x.beginPath();x.arc(148,58,36,3.14,6.28);x.closePath();f("#8a9a5b");x.beginPath();x.rect(108,56,82,8);f("#6d7a46");el(148,40,8,8,"#e8e0c0")}
 else if(c==="cangaco"){x.beginPath();x.moveTo(100,48);x.quadraticCurveTo(108,4,148,30);x.quadraticCurveTo(188,4,198,48);x.quadraticCurveTo(148,70,100,48);f("#8a5a2c");for(const[a,b]of[[126,42],[148,46],[170,42]]){el(a,b,6,6,"#ffd23f")}}
 else if(c==="cartola"){el(148,54,40,8,"#1b1626");x.beginPath();x.rect(124,6,48,46);f("#241d33");x.fillStyle="#c9304a";x.fillRect(126,38,44,9)}
 else if(c==="flor"){for(let i=0;i<5;i++){const a=i*1.257;el(128+Math.cos(a)*13,48+Math.sin(a)*13,10,10,"#ff7fc0")}el(128,48,8,8,"#ffd23f")}
 else if(c==="coroa"){p(120,56,116,18,134,36,148,10,162,36,182,18,178,56);f("#ffcc2e");el(148,43,6,6,"#e2364f");el(128,45,4,4,"#3fc4ff");el(169,45,4,4,"#3fc4ff")}
 else if(c)chapeu(c,x,f,p,el);
 x.restore();
 const r=q.r;
 if(r==="nariz")el(193,86,11,11,"#e2364f");
 else if(r==="redondo"){x.beginPath();x.arc(148,76,15,0,7);x.moveTo(188,75);x.arc(176,75,12,0,7);x.moveTo(133,72);x.lineTo(116,68);x.stroke()}
 else if(r==="chupeta"){el(188,104,9,14,"#5ad1ff");el(198,104,6,6,"#ffd23f")}
 else if(r==="tapaolho"){x.beginPath();x.moveTo(108,56);x.lineTo(186,84);x.stroke();el(149,76,16,14,"#15121c")}
 else if(r==="coracao"){for(const[a,k]of[[148,1],[177,.8]]){x.beginPath();x.moveTo(a,92*k+75*(1-k));x.bezierCurveTo(a-28*k,76,a-14*k,52,a,66);x.bezierCurveTo(a+14*k,52,a+28*k,76,a,92*k+75*(1-k));f("#ff3f7a")}}
 else if(r==="monoculo"){x.beginPath();x.arc(152,76,17,0,7);x.moveTo(152,93);x.quadraticCurveTo(150,120,130,128);x.strokeStyle="#ffcc2e";x.stroke();x.strokeStyle="#231018"}
 else if(r==="barba"){x.beginPath();x.moveTo(132,104);x.quadraticCurveTo(120,150,158,156);x.quadraticCurveTo(196,146,192,100);x.quadraticCurveTo(166,120,132,104);f("#e8e4da")}
 else if(r==="trid"){x.beginPath();x.rect(128,62,34,26);f("#e2364f");x.beginPath();x.rect(166,63,26,23);f("#2fb8e0")}
 else if(r==="heroi"){p(116,70,140,56,166,70,190,60,192,82,168,92,160,82,140,94,120,88);f("#1b1626");el(148,76,8,6,"#fff");el(177,75,6,5,"#fff")}
 x.restore();x.save();x.lineJoin="round";x.lineCap="round";x.lineWidth=4;x.strokeStyle="#231018";if(a)preso(x,a.pesc,[138,122],a.k);
 const n=q.n;
 if(n==="lenco"){p(108,108,168,118,132,152);f("#e2364f");x.fillStyle="#fff";for(const[a,b]of[[128,120],[140,132],[152,122]]){x.beginPath();x.arc(a,b,3,0,7);x.fill()}}
 else if(n==="gravata"){p(138,114,156,116,150,128,162,158,146,172,134,154,144,128);f("#2f6fe0")}
 else if(n==="borboleta"){p(146,124,124,110,124,140);f("#c23fb0");p(146,124,170,112,170,142);f("#c23fb0");el(146,125,8,8,"#ffd23f")}
 else if(n==="apito"){x.beginPath();x.moveTo(112,100);x.quadraticCurveTo(130,140,160,136);x.stroke();el(164,138,11,9,"#ffd23f");x.beginPath();x.rect(170,131,14,8);f("#ffd23f")}
 else if(n==="cachecol"){x.beginPath();x.moveTo(104,104);x.quadraticCurveTo(135,132,174,116);x.lineTo(172,134);x.quadraticCurveTo(132,152,104,122);x.closePath();f("#2fd3bd");p(112,124,134,134,122,174,104,168);f("#2fd3bd")}
 else if(n==="havai"){["#ff5d73","#ffd23f","#fff","#ff8a3d","#c23fb0","#5ad1ff"].forEach((c,i)=>el(108+i*13,110+Math.sin(i*.63)*24,9,9,c))}
 else if(n==="medalha"){x.beginPath();x.moveTo(114,102);x.lineTo(140,142);x.lineTo(166,116);x.lineWidth=9;x.strokeStyle="#2456b8";x.stroke();x.lineWidth=4;x.strokeStyle="#231018";el(140,148,15,15,"#ffcc2e");el(140,148,6,6,"#fff3a0")}
 else if(n==="corrente"){for(let i=0;i<7;i++){const a=108+i*10,b=106+Math.sin(i/6*3.14)*34;x.beginPath();x.ellipse(a,b,7,5,i*.5,0,7);x.strokeStyle="#231018";x.lineWidth=7;x.stroke();x.strokeStyle="#ffcc2e";x.lineWidth=4;x.stroke()}x.strokeStyle="#231018";el(140,148,12,12,"#ffcc2e")}
 x.restore();
}
function chapeu(c,x,f,p,el){
 const domo=(a,b,r,cor)=>{x.beginPath();x.arc(a,b,r,3.14,6.28);x.closePath();f(cor)};
 if(c==="boneverde"){domo(150,56,30,"#3fae4a");p(128,50,92,56,94,63,130,60);f("#2e8a38")}
 else if(c==="laco"){p(146,42,116,20,118,56);f("#ff4f9a");p(146,42,176,20,176,56);f("#ff4f9a");el(146,42,9,9,"#ff9ac6")}
 else if(c==="bandana"){domo(148,58,33,"#e2364f");x.beginPath();x.rect(114,52,68,10);f("#b8283c");p(116,58,86,48,96,70);f("#b8283c")}
 else if(c==="boina"){el(140,42,42,17,"#7a1f34");el(142,25,5,5,"#7a1f34")}
 else if(c==="festa"){p(122,56,152,-2,176,52);f("#b06cff");el(152,4,9,9,"#ffd23f");for(const[a,b]of[[140,40],[158,26],[160,45]])el(a,b,4,4,"#fff")}
 else if(c==="balde"){p(118,58,126,6,170,6,180,58);f("#9aa4b2");el(148,6,22,5,"#c8d0dc")}
 else if(c==="chef"){for(const[a,b]of[[128,22],[150,12],[170,24]])el(a,b,19,19,"#fff");x.beginPath();x.rect(124,26,50,32);f("#fff")}
 else if(c==="fone"){x.lineWidth=9;x.beginPath();x.arc(140,66,38,3.5,6);x.stroke();x.lineWidth=4;el(108,74,15,19,"#e2364f")}
 else if(c==="obra"){domo(148,56,34,"#ffc21e");x.beginPath();x.rect(108,52,82,9);f("#e0a20e");x.beginPath();x.rect(141,20,14,32);f("#ffd75a")}
 else if(c==="abacaxi"){el(148,34,24,26,"#ffc21e");x.beginPath();for(let i=-1;i<2;i++){x.moveTo(130,20+i*14);x.lineTo(168,42+i*14);x.moveTo(168,20+i*14);x.lineTo(130,42+i*14)}x.lineWidth=2;x.stroke();x.lineWidth=4;p(132,14,124,-8,144,4,150,-14,156,4,176,-8,164,16);f("#3fae4a")}
 else if(c==="antena"){x.beginPath();x.moveTo(136,52);x.quadraticCurveTo(116,24,118,8);x.moveTo(162,50);x.quadraticCurveTo(182,24,180,8);x.stroke();el(118,8,11,11,"#9dff6a");el(180,8,11,11,"#9dff6a")}
 else if(c==="sombrero"){el(146,52,76,14,"#d9974a");domo(146,48,28,"#e8b566");p(134,24,146,2,158,24);f("#e8b566");x.fillStyle="#e2364f";x.fillRect(119,38,54,9)}
 else if(c==="bruxa"){el(148,52,56,11,"#2b2140");p(120,50,144,-6,112,4,140,-14,162,0,176,50);f("#3b2c5c");x.fillStyle="#b06cff";x.fillRect(124,36,48,9)}
 else if(c==="pirata"){x.beginPath();x.moveTo(102,52);x.quadraticCurveTo(114,4,148,14);x.quadraticCurveTo(184,4,194,52);x.quadraticCurveTo(148,40,102,52);f("#1b1626");el(148,30,9,9,"#fff");el(145,29,2,2,"#111");el(152,29,2,2,"#111")}
 else if(c==="viking"){p(120,48,92,34,96,2,110,24,126,32);f("#f4ecdc");p(176,48,204,34,200,2,186,24,170,32);f("#f4ecdc");domo(148,56,34,"#8d99a8");x.beginPath();x.rect(112,50,72,10);f("#6d7686")}
 else if(c==="diabinho"){p(126,48,112,12,144,38);f("#e2364f");p(170,44,188,10,156,34);f("#e2364f")}
 else if(c==="aureola"){x.beginPath();x.ellipse(148,14,34,9,0,0,7);x.lineWidth=12;x.stroke();x.strokeStyle="#ffe36a";x.lineWidth=7;x.stroke()}
}
/* cores de pedra e mureta (claro, médio, sombra) dos mapas com arte nova */
const TOM={praia:["#e9c9a0","#bd9068","#7a5238"],neve:["#e6f4ff","#8fc0e6","#466a9c"],arraia:["#d9a064","#a4682f","#5e3416"],lua:["#e2e0f4","#9a96bc","#55517a"]};
/* caixas, barris, pedras… por cima da textura do mapa; crateras apagam junto */
function enfeite(x,q){
 const{x:a,y:b,w,h,k}=q,l=()=>{x.strokeStyle="#22100a";x.lineWidth=3};x.save();l();
 /* volume de cilindro: luz à esquerda, sombra à direita */
 const cil=(c0,c1,c2,px,pw)=>{const g=x.createLinearGradient(px,0,px+pw,0);g.addColorStop(0,c2);g.addColorStop(.28,c0);g.addColorStop(.6,c1);g.addColorStop(1,c2);return g};
 if(k==="caixa"){x.fillStyle="#b9803f";x.fillRect(a,b,w,h);x.strokeRect(a+1.5,b+1.5,w-3,h-3);x.strokeStyle="#6e4420";x.lineWidth=6;x.strokeRect(a+7,b+7,w-14,h-14);x.beginPath();x.moveTo(a+8,b+8);x.lineTo(a+w-8,b+h-8);x.stroke()}
 else if(k==="barril"){x.fillStyle=cil("#d99552","#a5672f","#5a3216",a,w);x.fillRect(a,b,w,h);x.fillStyle="#3a1c0855";for(let i=a+9;i<a+w-4;i+=11)x.fillRect(i,b,2,h);for(const v of[.14,.7]){x.fillStyle=cil("#c9ccd8","#777b8c","#33353f",a,w);x.fillRect(a,b+h*v,w,9);x.fillStyle="#22100a";x.fillRect(a,b+h*v+9,w,2)}x.fillStyle="#f0c080";x.fillRect(a+3,b+3,w-6,4);x.strokeRect(a+1.5,b+1.5,w-3,h-3)}
 else if(k==="lata"){x.fillStyle=cil("#eef4fa","#a9bac8","#5c6a7a",a,w);x.fillRect(a,b,w,h);x.fillStyle=cil("#ff6a58","#d8383a","#80181e",a,w);x.fillRect(a,b+h*.26,w,h*.46);oval(x,a+w/2,b+h*.49,w*.3,h*.14,"#fff3d6");oval(x,a+w/2,b+h*.49,w*.14,h*.07,"#2f9a6a");x.fillStyle="#44505c";for(const v of[.08,.18,.82,.9])x.fillRect(a,b+h*v,w,2.5);x.fillStyle="#f4f8fc";x.fillRect(a+2,b+2,w-4,4);x.strokeRect(a+1.5,b+1.5,w-3,h-3)}
 else if(k==="vaso"){x.fillStyle=cil("#f08a58","#c65a32","#76301a",a,w);x.fillRect(a,b,w,h);
  /* barriga do vaso, faixa pintada e beiço grosso */
  x.fillStyle="#3a120833";x.fillRect(a,b+h-12,w,12);x.fillStyle=cil("#fff0d0","#e8cfa0","#a88a5c",a,w);x.fillRect(a,b+h*.4,w,h*.24);
  x.strokeStyle="#1f7f78";x.lineWidth=3;x.beginPath();for(let i=0;i<=w;i+=4)x.lineTo(a+i,b+h*.52+Math.sin(i/w*Math.PI*6)*h*.07);x.stroke();for(let i=1;i<4;i++)bolha(x,a+w*i/4,b+h*.76,3,"#ffd9b0");
  x.fillStyle=cil("#ffa878","#dc7446","#8c3c20",a,w);x.fillRect(a,b,w,15);x.fillStyle="#3a1208";x.fillRect(a,b+15,w,3);x.fillStyle="#ffd0b0";x.fillRect(a+4,b+2,w-8,3);l();x.strokeRect(a+1.5,b+1.5,w-3,h-3);
  for(let i=0;i<9;i++){const u=a+w*(.08+.105*i);oval(x,u,b+1,9,4,i&1?"#2f7a34":"#63b646",(i-4)*.35)}for(let i=1;i<4;i++){bolha(x,a+w*i/4,b-1,3.4,"#ff5d8a");bolha(x,a+w*i/4,b-1,1.4,"#ffe25a")}}
 else if(k==="pedra"){ /* pilha de matacões: enche o retângulo, cada pedra com luz e sombra */
  const tom=TOM[x.novo]||["#b9b2bc","#857d88","#4c4452"];x.fillStyle=tom[2];x.fillRect(a,b,w,h);const n=Math.max(1,Math.round(h/24)),alt=h/n;
  for(let j=0;j<n;j++){const y=b+j*alt,m=j&1?[.62,.38]:[.4,.6];let px=a;for(const f of m){const lg=w*f,g=x.createRadialGradient(px+lg*.35,y+alt*.3,1,px+lg*.5,y+alt*.5,Math.max(lg,alt)*.75);g.addColorStop(0,tom[0]);g.addColorStop(.6,tom[1]);g.addColorStop(1,tom[2]);x.fillStyle=g;x.beginPath();x.roundRect(px+1,y+1,lg-2,alt-2,Math.min(lg,alt)*.38);x.fill();px+=lg}}
  x.strokeRect(a+1.5,b+1.5,w-3,h-3)}
 else if(k==="poste"){x.fillStyle=cil("#d29a5c","#93602f","#4a2a10",a,w);x.fillRect(a,b,w,h);x.strokeStyle="#3a1e0a99";x.lineWidth=1.4;for(let j=b+8;j<b+h-6;j+=23){x.beginPath();x.moveTo(a+w*.3,j);x.quadraticCurveTo(a+w*.55,j+9,a+w*.4,j+18);x.stroke()}
  oval(x,a+w*.62,b+h*.55,2.6,4.4,"#3a1e0a");for(const v of[.12,.78]){const y=b+h*v;for(let q=0;q<3;q++){x.fillStyle=cil("#fff0c0","#d9b872","#8a6a34",a,w);x.fillRect(a,y+q*5,w,4);x.fillStyle="#5a3c14";x.fillRect(a,y+q*5+4,w,1)}}l();x.strokeRect(a+1.5,b+1.5,w-3,h-3)}
 else if(k==="muro"){if(x.urbano){x.fillStyle=pattern(x,img.tijolo,170);x.fillRect(a,b,w,h);x.fillStyle="#3a1c4a30";x.fillRect(a,b,w,h);x.fillStyle="#c9aec0";x.fillRect(a-3,b,w+6,9);x.fillStyle="#ffe6d0aa";x.fillRect(a-3,b,w+6,3);x.fillStyle="#2a102c88";x.fillRect(a,b+9,w,5)}else if(TOM[x.novo]){ /* mureta de blocos nos mapas com arte nova */
  const tom=TOM[x.novo];x.fillStyle=tom[2];x.fillRect(a,b,w,h);for(let y=b,j=0;y<b+h;y+=21,j++){const alt=Math.min(19,b+h-y),meio=w>30?w*(j&1?.35:.65):w;for(const[px,lg]of meio<w?[[a,meio],[a+meio,w-meio]]:[[a,w]]){x.fillStyle=cil(tom[0],tom[1],tom[2],px,lg);x.fillRect(px+1,y+1,lg-2,alt);x.fillStyle="#ffffff55";x.fillRect(px+3,y+2,Math.max(0,lg-7),2.5)}}
  x.fillStyle=tom[0];x.fillRect(a-1,b,w+2,8);x.fillStyle="#22100a";x.fillRect(a,b+8,w,2);x.strokeRect(a+1.5,b+1.5,w-3,h-3)}
 else{x.strokeRect(a+1.5,b+1.5,w-3,h-3);x.fillStyle="#ffffff38";x.fillRect(a,b,w,6)}}
 x.restore();
}
/* passinho de lagartixa: um toque curto e abafado, feito na hora (sem arquivo) */
function passo(){
 if(!ac)return;if(!buf.s_passo){const n=ac.sampleRate*.05|0,b=ac.createBuffer(1,n,ac.sampleRate),d=b.getChannelData(0);let v=0;
  for(let i=0;i<n;i++){const u=i/n,env=Math.min(1,i/60)*Math.pow(1-u,4);v+=((Math.random()*2-1)-v)*.22;d[i]=v*env*1.6}buf.s_passo=b}
 play("s_passo","efeitos",.3,.85+Math.random()*.4)}
window.ART={fundo,FOTO,Q,ponto,desenha,tema,passo,dizer,ouvir,costas,veste,enfeite,CHARS,CORES,img,load,atlas,paint,pinta,crater,cenario,build,chuva,unlock,play,voz,vol,setVol,on,liga,congela};
})();
