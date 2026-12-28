/* Música e efeitos de "Caipivara": composições próprias, sintetizadas na hora (WebAudio).
   Sanfona (duas vozes levemente desafinadas), viola (cordas pinçadas), baixo, zabumba e triângulo.
   Nenhum arquivo de áudio nem melodia de terceiros. */
let ac,capiSaida,capiFx;
const VOL=[0,.35,.65,1],NOMES=['desligado','baixo','médio','alto'];
let volMus=2,volFx=3;
try{const a=localStorage.getItem('capi_mus'),b=localStorage.getItem('capi_fx');if(a!=null)volMus=+a&3;if(b!=null)volFx=+b&3}catch(_){}
function somLiga(){
 try{if(!ac){ac=new (window.AudioContext||window.webkitAudioContext)();capiSaida=ac.createGain();capiSaida.gain.value=VOL[volMus];capiSaida.connect(ac.destination);capiFx=ac.createGain();capiFx.gain.value=VOL[volFx];capiFx.connect(ac.destination)}
  if(ac.state!=='running'&&!somParado)ac.resume()}catch(_){}
 return ac}
let somParado=false;
function beep(f,d=.08,t='square',v=.05,to){if(!somLiga())return;try{
 const o=ac.createOscillator(),a=ac.createGain(),n=ac.currentTime;o.type=t;o.frequency.setValueAtTime(f,n);if(to)o.frequency.exponentialRampToValueAtTime(to,n+d);
 a.gain.setValueAtTime(v,n);a.gain.exponentialRampToValueAtTime(.001,n+d);o.connect(a);a.connect(capiFx);o.start(n);o.stop(n+d)}catch(_){}}
function somVolume(qual){
 if(qual==='mus'){volMus=(volMus+1)&3;if(capiSaida)capiSaida.gain.value=VOL[volMus]}else{volFx=(volFx+1)&3;if(capiFx)capiFx.gain.value=VOL[volFx]}
 try{localStorage.setItem('capi_mus',volMus);localStorage.setItem('capi_fx',volFx)}catch(_){}}

/* ---------- partituras: um número por colcheia (semitons sobre o dó central; _ = segura, . = pausa) ---------- */
const lê=s=>s.trim().split(/\s+/).map(v=>v==='.'?null:v==='_'?'_':+v);
const MUSICAS={
 // xote do sítio, em sol
 sitio:{bpm:112,tom:7,acordes:[0,0,5,0,7,7,0,0],
  mel:lê('4 _ 7 4 9 7 4 _  2 4 7 _ 4 _ . .  5 _ 9 5 12 9 5 _  4 5 7 _ 4 _ . .  2 _ 7 2 11 9 7 _  5 7 9 _ 7 _ 5 2  4 _ 7 12 11 9 7 4  0 _ 4 _ 0 _ . .')},
 // baião de voo, em ré
 voo:{bpm:136,tom:2,acordes:[0,0,5,0,7,5,0,7],
  mel:lê('12 _ 10 12 7 _ . 7  9 10 12 _ 10 9 7 _  9 _ 5 9 12 _ 9 _  7 9 10 9 7 _ . .  11 _ 7 11 14 _ 11 _  9 _ 5 9 12 10 9 5  7 4 7 10 12 _ 10 7  9 _ 11 _ 12 _ . .')},
 // noite de gruta, em lá menor
 noite:{bpm:84,tom:-3,menor:1,acordes:[0,0,5,0,8,7,0,7],
  mel:lê('0 _ _ 3 7 _ _ _  8 7 3 _ 0 _ . .  5 _ _ 8 12 _ _ _  10 8 7 _ . . . .  8 _ 12 _ 15 _ 12 _  11 _ 7 _ 2 _ . .  3 _ 2 0 _ . . .  7 _ 5 2 _ . . .')},
 // o ladrão espacial, em mi menor
 chefe:{bpm:150,tom:4,menor:1,acordes:[0,0,8,7,0,5,8,7],
  mel:lê('12 0 12 . 10 12 7 .  12 0 12 . 15 14 12 10  8 _ 12 _ 15 _ 12 8  7 11 14 _ 11 _ 7 .  12 12 . 12 15 _ 12 _  5 8 12 _ 8 _ 5 .  8 10 12 14 15 _ 17 15  14 _ 11 _ 7 _ . .')},
 // quadrilha, em dó
 quadrilha:{bpm:128,tom:0,acordes:[0,0,7,0,5,0,7,0],
  mel:lê('7 7 9 7 4 _ 0 _  4 4 5 4 7 _ . .  2 2 4 5 7 _ 11 _  9 7 5 4 4 _ . .  9 9 12 9 5 _ 9 _  7 7 12 7 4 _ 7 _  5 5 7 5 2 _ 7 _  4 2 0 _ 12 _ . .')}};
const TRILHA=['sitio','voo','sitio','sitio','noite','noite','sitio','chefe','voo','voo','chefe','noite','quadrilha','chefe'];
let musica='',passo=0,quando=0,ruido=null;
const hz=s=>261.63*Math.pow(2,s/12);
function nota(tipo,f,n,d,v,det=0){const o=ac.createOscillator(),a=ac.createGain();o.type=tipo;o.frequency.value=f;o.detune.value=det;
 a.gain.setValueAtTime(.0001,n);a.gain.linearRampToValueAtTime(v,n+.015);a.gain.setValueAtTime(v,n+d*.6);a.gain.exponentialRampToValueAtTime(.0001,n+d);o.connect(a);a.connect(capiSaida);o.start(n);o.stop(n+d+.02)}
function corda(f,n,v){const o=ac.createOscillator(),a=ac.createGain(),l=ac.createBiquadFilter();o.type='sawtooth';o.frequency.value=f;l.type='lowpass';l.frequency.setValueAtTime(f*8,n);l.frequency.exponentialRampToValueAtTime(f*1.5,n+.18);
 a.gain.setValueAtTime(v,n);a.gain.exponentialRampToValueAtTime(.0001,n+.3);o.connect(l);l.connect(a);a.connect(capiSaida);o.start(n);o.stop(n+.32)}
function zabumba(n,v){const o=ac.createOscillator(),a=ac.createGain();o.frequency.setValueAtTime(120,n);o.frequency.exponentialRampToValueAtTime(45,n+.12);a.gain.setValueAtTime(v,n);a.gain.exponentialRampToValueAtTime(.001,n+.16);o.connect(a);a.connect(capiSaida);o.start(n);o.stop(n+.18)}
function triangulo(n,v,longo){if(!ruido){ruido=ac.createBuffer(1,ac.sampleRate*.3,ac.sampleRate);const d=ruido.getChannelData(0);let s=1;for(let i=0;i<d.length;i++){s=(s*16807)%2147483647;d[i]=s/1073741823-1}}
 const o=ac.createBufferSource(),a=ac.createGain(),h=ac.createBiquadFilter();o.buffer=ruido;h.type='highpass';h.frequency.value=7000;a.gain.setValueAtTime(v,n);a.gain.exponentialRampToValueAtTime(.001,n+(longo?.14:.05));o.connect(h);h.connect(a);a.connect(capiSaida);o.start(n);o.stop(n+.2)}
function colcheia(M,i,n,d){
 const c=i%8,ac_=M.acordes[(i>>3)%M.acordes.length],raiz=M.tom+ac_,terca=(M.menor&&ac_!==7)||(M.menor&&ac_===5)?3:4,m=M.mel[i%M.mel.length];
 if(typeof m==='number'){let dur=1;while(M.mel[(i+dur)%M.mel.length]==='_'&&dur<8)dur++;const f=hz(M.tom+m);nota('square',f,n,d*dur*.95,.045,-7);nota('sawtooth',f,n,d*dur*.95,.028,8)}
 // viola: dedilhado do acorde nos contratempos
 if(c%2===1)corda(hz(raiz+[0,terca,7,12][(c>>1)%4]),n,.05);
 if(c===0||c===4)nota('triangle',hz(raiz-24+(c?7:0)),n,d*1.8,.16);
 if(c===0||c===3||c===4)zabumba(n,c===3?.12:.2);
 triangulo(n,c%2?.035:.02,c===2||c===6)}
// quem toca: o jogo diz o estado; a trilha acompanha
function somPasso(){
 if(!ac||ac.state!=='running'||!volMus)return;
 let quer='';try{quer=state==='play'||state==='next'?TRILHA[level]:state==='win'?'quadrilha':state==='title'?'sitio':''}catch(_){}
 if(quer!==musica){musica=quer;passo=0;quando=ac.currentTime+.08}
 const M=MUSICAS[musica];if(!M)return;const d=30/M.bpm;
 if(quando<ac.currentTime-.2)quando=ac.currentTime+.05;
 while(quando<ac.currentTime+.18){colcheia(M,passo++,quando,d);quando+=d}
}
setInterval(somPasso,40);
document.addEventListener('visibilitychange',()=>{if(!ac)return;if(document.hidden)ac.suspend();else if(!somParado)ac.resume()});
