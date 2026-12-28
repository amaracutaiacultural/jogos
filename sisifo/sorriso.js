/* Sorriso de verdade: câmera da frente + MediaPipe Face Landmarker (Google, Apache 2.0).
   Tudo roda no aparelho; nenhuma imagem é guardada ou enviada. A câmera só liga nos momentos do sorriso.
   Uso: SORRISO.ligar({querer:()=>bool, sorriu:()=>{}, falhou:msg=>{}}) */
window.SORRISO=(()=>{
"use strict";
const CDN='https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.5.0';
const MODELO='https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task';
const suporta=()=>!!(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia&&window.WebAssembly);
let det=null,carga=null,fluxo=null,abrindo=false,video=null,caixa=null,barra=null,texto=null,usar=null,neutro=true,seguidos=0,falha=false;
function carregar(){return carga||(carga=(async()=>{
  const v=await import(CDN+'/vision_bundle.mjs'),arq=await v.FilesetResolver.forVisionTasks(CDN+'/wasm');
  const op=delegate=>({baseOptions:{modelAssetPath:MODELO,delegate},runningMode:'VIDEO',numFaces:1,outputFaceBlendshapes:true});
  try{det=await v.FaceLandmarker.createFromOptions(arq,op('GPU'))}catch(e){det=await v.FaceLandmarker.createFromOptions(arq,op('CPU'))}
 })().catch(e=>{carga=null;throw e}))}
const camera=()=>navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:'user',width:{ideal:480},height:{ideal:360}}});
/* chamado num toque: pede a permissão agora e já baixa o reconhecimento */
async function permitir(){if(!suporta())throw new Error('sem suporte');const s=await camera();s.getTracks().forEach(t=>t.stop());falha=false;carregar().catch(()=>{})}
function montar(){if(caixa)return;const css=document.createElement('style');
 css.textContent='#sorr{position:fixed;z-index:7;left:50%;transform:translateX(-50%);top:calc(96px + env(safe-area-inset-top));width:150px;text-align:center;pointer-events:none;font:800 16px/1.2 system-ui,sans-serif;color:#fff;text-shadow:0 2px 3px #000}#sorr video{width:112px;height:112px;object-fit:cover;border-radius:50%;border:5px solid #f6d575;transform:scaleX(-1);background:#000}#sorr.ri video{border-color:#8dff9e}#sorr .m{height:10px;border-radius:5px;background:#0008;overflow:hidden;margin:5px 14px}#sorr .m i{display:block;height:100%;width:100%;background:#8dff9e;transform-origin:left;transform:scaleX(0)}@media (orientation:landscape) and (max-height:520px){#sorr{top:56px;left:auto;right:8px;transform:none}#sorr video{width:84px;height:84px}}';
 document.head.append(css);caixa=document.createElement('div');caixa.id='sorr';caixa.hidden=true;
 video=document.createElement('video');video.muted=true;video.playsInline=true;video.setAttribute('playsinline','');
 const m=document.createElement('div');m.className='m';barra=document.createElement('i');m.append(barra);texto=document.createElement('div');
 caixa.append(video,m,texto);document.body.append(caixa)}
async function abrir(){if(abrindo||fluxo||falha)return;abrindo=true;montar();
 try{texto.textContent='Ligando a câmera…';caixa.hidden=false;barra.style.transform='scaleX(0)';
  const s=await camera();
  if(!usar||!usar.querer()){s.getTracks().forEach(t=>t.stop());caixa.hidden=true}
  else{fluxo=s;video.srcObject=s;neutro=true;seguidos=0;await video.play().catch(()=>{});await carregar();texto.textContent='Sorria! 😊'}}
 catch(e){falha=true;fechar();usar?.falhou?.('Sem câmera: use o botão.')}
 abrindo=false}
function fechar(){fluxo?.getTracks().forEach(t=>t.stop());fluxo=null;if(video)video.srcObject=null;if(caixa){caixa.hidden=true;caixa.classList.remove('ri')}}
let ultimo=0;
function olhar(){if(!usar)return;
 if(!usar.querer()){if(fluxo||caixa&&!caixa.hidden&&!abrindo)fechar();return}
 if(!fluxo){abrir();return}
 if(!det||video.readyState<2)return;
 let t=performance.now();if(t<=ultimo)t=ultimo+1;ultimo=t;
 let r;try{r=det.detectForVideo(video,t)}catch(e){return}
 const f=r.faceBlendshapes&&r.faceBlendshapes[0];
 if(!f){texto.textContent='Mostre o rosto 🙂';barra.style.transform='scaleX(0)';seguidos=0;return}
 const n=k=>(f.categories.find(c=>c.categoryName===k)||{}).score||0;
 medida((n('mouthSmileLeft')+n('mouthSmileRight'))/2)}
/* um sorriso = passar do limite por dois quadros; o próximo só conta depois de o rosto relaxar */
function medida(v){barra.style.transform='scaleX('+Math.min(1,v/.55).toFixed(2)+')';caixa.classList.toggle('ri',v>.55);
 if(v<.25)neutro=true;seguidos=v>.55?seguidos+1:0;
 if(neutro&&seguidos>=2){neutro=false;texto.textContent='Que sorriso!';usar.sorriu()}
 else if(neutro)texto.textContent='Sorria! 😊'}
addEventListener('pagehide',fechar);
return{suporta,permitir,esperando:()=>(!!fluxo||abrindo)&&!falha,
 ligar(o){usar=o;falha=false;setInterval(olhar,110)}};
})();
