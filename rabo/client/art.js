/* Carregamento de arte, pintura do terreno e sons. Não muda nenhuma regra. */
(function(){
"use strict";
const CHARS=["zuleica","tonho","pipoca","gertrudes","biju","osvaldo"];
const CORES=["#ff5d73","#2fd3bd","#b06cff","#ffc43d","#ff8a3d","#c4915e"];
const TINTA=[[350,1.05,1],[172,1,1],[272,.95,1],[45,1.25,1.08],[22,1.2,1.02],[28,.6,.74]];
const img={},buf={};
const lista={ceu:"backgrounds/ceu.webp",meio:"backgrounds/meio.webp",frente:"backgrounds/frente.webp",tijolo:"terrain/tijolo.webp",terra:"terrain/terra.webp",madeira:"terrain/madeira.webp",explosao:"vfx/explosao.webp",fumaca:"vfx/fumaca.webp",poeira:"vfx/poeira.webp",clarao:"vfx/clarao.webp",faisca:"vfx/faisca.webp",marca:"vfx/marca.webp",logo:"ui/logo.webp"};
CHARS.forEach(c=>lista[c]="characters/"+c+".webp");for(let i=0;i<9;i++)lista["w"+i]="weapons/"+i+".webp";
const sons=["explosao","impacto","quica","tijolo","ceramica","pulo","tiro","lingua","chinelo","sumico","selecao","vitoria","agua","ambiente"].map(n=>["s_"+n,"audio/"+n+".mp3"]).concat([["musica","music/baiao.mp3"]]);
for(const c of CHARS)for(const k of["ataque0","ataque1","dano0","dano1","rabo","agua","vitoria"])sons.push([c+"_"+k,"voices/"+c+"_"+k+".mp3"]);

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
let vozAte=0;
function voz(c,k,forte){if(!ac)return;if(!forte&&ac.currentTime<vozAte)return;const d=play(c+"_"+k,"vozes");if(d)vozAte=ac.currentTime+d}
function setVol(k,v){vol[k]=v;if(gains[k])gains[k].gain.value=nivel(k);try{localStorage.setItem("rabo_vol",JSON.stringify(vol))}catch(e){}}
function liga(c,v){on[c]=v;for(const k in gains)if(chave(k)===c)gains[k].gain.value=nivel(k);try{localStorage.setItem("rabo_som",JSON.stringify(on))}catch(e){}}

/* sprites das lagartixas na cor do bando (a pele verde é recolorida; acessórios ficam) */
const tingidos={};
function atlas(c,t){
 const key=c+":"+t;if(tingidos[key])return tingidos[key];
 const src=img[CHARS[c]];if(!src||!src.width)return null;
 const cv=document.createElement("canvas");cv.width=src.width;cv.height=src.height;const x=cv.getContext("2d",{willReadFrequently:true});x.drawImage(src,0,0);
 try{const d=x.getImageData(0,0,cv.width,cv.height),p=d.data,[H,S,V]=TINTA[t];
  for(let i=0;i<p.length;i+=4){if(!p[i+3])continue;const r=p[i],g=p[i+1],b=p[i+2],mx=Math.max(r,g,b),mn=Math.min(r,g,b),df=mx-mn;if(df<mx*.18||mx<40)continue;
   let h=mx===r?((g-b)/df+6)%6:mx===g?(b-r)/df+2:(r-g)/df+4;h*=60;if(h<58||h>165)continue;
   const nh=(H+(h-100)*.35+360)%360,ns=Math.min(1,df/mx*S),nv=Math.min(255,mx*V),C=nv*ns,X=C*(1-Math.abs((nh/60)%2-1)),m=nv-C;
   const k=nh/60|0,q=[[C,X,0],[X,C,0],[0,C,X],[0,X,C],[X,0,C],[C,0,X]][k%6];p[i]=q[0]+m;p[i+1]=q[1]+m;p[i+2]=q[2]+m}
  x.putImageData(d,0,0)}catch(e){}
 return tingidos[key]=cv;
}

/* terreno: textura + relevo de borda + musgo. Pintado uma vez; crateras são locais. */
const mk=(w,h)=>{const c=document.createElement("canvas");c.width=w;c.height=h;return c};
function maskCanvas(W,H,test){const c=mk(W,H),x=c.getContext("2d"),d=x.createImageData(W,H),p=d.data;for(let y=0;y<H;y++)for(let i=0;i<W;i++)if(test(i,y))p[(y*W+i)*4+3]=255;x.putImageData(d,0,0);return c}
function pattern(x,im,size){const p=x.createPattern(im,"repeat");if(p&&p.setTransform)p.setTransform(new DOMMatrix().scale(size/(im.width||512)));return p||"#a85a3c"}
function paint(terr,s){
 const W=s.W,H=RS.H,m=s.mask,x=terr.getContext("2d");terr.width=W;terr.height=H;
 const mask=maskCanvas(W,H,(i,y)=>m[y*W+i]);
 x.fillStyle=s.map==="poco"?pattern(x,img.madeira,190):pattern(x,img.tijolo,300);x.fillRect(0,0,W,H);
 if(s.map==="telhados"){x.fillStyle="#b8401e38";x.fillRect(0,0,W,H)}
 /* terra no fundo, com transição irregular */
 const soil=mk(W,H),sx=soil.getContext("2d");sx.fillStyle=pattern(sx,img.terra,260);sx.beginPath();sx.moveTo(0,H);
 for(let i=0;i<=W+20;i+=20)sx.lineTo(i,724+Math.sin(i/57)*16+Math.sin(i/23)*7);sx.lineTo(W,H);sx.fill();x.drawImage(soil,0,0);
 /* lajes finas viram tábuas */
 const fina=new Uint8Array(W*H);for(let i=0;i<W;i++){let y=0;while(y<H){if(!m[y*W+i]){y++;continue}let e=y;while(e<H&&m[e*W+i])e++;if(e-y<=36&&e<H)for(let k=y;k<e;k++)fina[k*W+i]=1;y=e}}
 const fm=maskCanvas(W,H,(i,y)=>fina[y*W+i]),wd=mk(W,H),wx=wd.getContext("2d");wx.fillStyle=pattern(wx,img.madeira,190);wx.fillRect(0,0,W,H);wx.globalCompositeOperation="destination-in";wx.drawImage(fm,0,0);x.drawImage(wd,0,0);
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
 /* musgo, capim e trepadeiras */
 const R=Math.random,folha=(px,py,a,l,c)=>{x.fillStyle=c;x.beginPath();x.ellipse(px+Math.cos(a)*l/2,py+Math.sin(a)*l/2,l/2,l/4.5,a,0,7);x.fill()};
 for(let i=0;i<W;i+=3)for(let y=2;y<H-2;y++){
  if(m[y*W+i]&&!m[(y-1)*W+i]&&!fina[y*W+i]){const moita=Math.sin(i/37)+Math.sin(i/13);if(moita>-.4){x.fillStyle=R()<.5?"#4c8f34":"#6fb043";x.beginPath();x.ellipse(i,y+1,3+R()*2,2.4+R()*2,0,0,7);x.fill();
     if(moita>.6&&R()<.55)folha(i,y,-1.57+(R()-.5)*1.3,6+R()*7,R()<.5?"#86c552":"#5aa23c");if(R()<.012){x.fillStyle=R()<.5?"#fff3c4":"#ff8fb4";x.beginPath();x.arc(i,y-6,2.6,0,7);x.fill()}}}
  if(m[y*W+i]&&!m[(y+1)*W+i]&&y<700&&R()<.035){let px=i,py=y;const n=4+R()*9;for(let k=0;k<n;k++){px+=Math.sin(k*1.3+i)*2;py+=5;folha(px,py,k%2?.5:2.6,8,k%3?"#3f7d30":"#5da23e")}}
 }
}
/* cratera: a parte apagada bate com o círculo da colisão (±2 px) */
function crater(terr,c){
 const x=terr.getContext("2d"),{x:cx,y:cy,r}=c,R=Math.random;x.save();
 x.globalCompositeOperation="source-atop";
 let g=x.createRadialGradient(cx,cy,r*.9,cx,cy,r+20);g.addColorStop(0,"#120604ee");g.addColorStop(.45,"#2a100899");g.addColorStop(1,"#0000");x.fillStyle=g;x.fillRect(cx-r-22,cy-r-22,r*2+44,r*2+44);
 x.strokeStyle="#190806aa";for(let i=0;i<9;i++){let a=R()*6.3,d=r;x.lineWidth=2.2;x.beginPath();x.moveTo(cx+Math.cos(a)*d,cy+Math.sin(a)*d);for(let k=0;k<3;k++){d+=5+R()*9;a+=(R()-.5)*.35;x.lineTo(cx+Math.cos(a)*d,cy+Math.sin(a)*d)}x.stroke()}
 x.globalCompositeOperation="destination-out";x.beginPath();for(let i=0;i<=44;i++){const a=i/44*6.2832,d=r+R()*2;x.lineTo(cx+Math.cos(a)*d,cy+Math.sin(a)*d)}x.fill();
 x.globalCompositeOperation="source-atop";x.lineWidth=7;x.strokeStyle="#3a140c";x.beginPath();x.arc(cx,cy,r+3,0,7);x.stroke();
 x.lineWidth=2.5;x.strokeStyle="#f0a372aa";x.beginPath();x.arc(cx,cy,r+2,.15,2.99);x.stroke();
 for(let i=0;i<r/2;i++){const a=R()*6.3,d=r+3+R()*8;x.fillStyle=R()<.5?"#d98a62":"#2a0d08";x.fillRect(cx+Math.cos(a)*d,cy+Math.sin(a)*d,2+R()*3,2+R()*2)}
 x.restore();
}
window.ART={CHARS,CORES,img,load,atlas,paint,crater,unlock,play,voz,vol,setVol,on,liga};
})();
