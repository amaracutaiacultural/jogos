/* Tela cheia (Android, computador, iPhone), app instalável, aviso de girar e registro do sw.js.
 * API: APP.full.enter(), .toggle(), .active(), .installed()
 * Android/computador/iPad: Fullscreen API + trava em paisagem. iPhone: não há API para páginas,
 * então o caminho é "Adicionar à Tela de Início" (guia abaixo). No APK, o app já é tela cheia. */
(()=>{
'use strict';
const ua=navigator.userAgent,APK=/ArteCaosApp/.test(ua),root=document.documentElement;
const IOS=/iPhone|iPad|iPod/.test(ua)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
const INAPP=/FBAN|FBAV|Instagram|Line\/|; wv\)/.test(ua);
const req=root.requestFullscreen||root.webkitRequestFullscreen;
const fsEl=()=>document.fullscreenElement||document.webkitFullscreenElement;
const mm=q=>matchMedia(q).matches;
const installed=()=>navigator.standalone===true||mm('(display-mode: standalone)')||(mm('(display-mode: fullscreen)')&&!fsEl());
const lock=()=>{try{const p=screen.orientation&&screen.orientation.lock&&screen.orientation.lock('landscape');if(p)p.catch(()=>{});}catch(_){}};
function enter(){if(APK)return;if(fsEl()||installed()){lock();return;}
 if(!req)return;try{const p=req.call(root,{navigationUI:'hide'});if(p&&p.then)p.then(lock,()=>{});else setTimeout(lock,300);}catch(_){}}
function exit(){const f=document.exitFullscreen||document.webkitExitFullscreen;if(f&&fsEl()){const p=f.call(document);if(p&&p.catch)p.catch(()=>{});}}
APP.full={enter,active:()=>!!fsEl(),installed,toggle(){if(fsEl())exit();else if(req)enter();else guide();}};

const el=(t,c,txt)=>{const e=document.createElement(t);if(c)e.className=c;if(txt!=null)e.textContent=txt;return e;};
const SVG={share:'<path d="M12 3v12M7.5 7 12 3l4.5 4M8 10H5v11h14V10h-3"/>',add:'<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M12 8v8M8 12h8"/>',open:'<rect x="4" y="4" width="16" height="16" rx="4"/><circle cx="11" cy="14" r="4"/><path d="m14 11 3-3"/>'};
const icon=k=>{const s=el('i','ic');s.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true">'+SVG[k]+'</svg>';return s;};

/* ---------- guia do iPhone ---------- */
let box=null;
function guide(){if(box){box.hidden=false;return;}
 box=el('div','modal');box.id='guia';const card=el('div','sheet');card.append(el('h2',null,'Tela cheia no iPhone'));
 if(INAPP)card.append(el('p',null,'Este navegador de dentro de outro app não instala jogos. Abra o link no Safari e siga os passos.'));
 const ol=el('ol','passos');
 [['share','Toque em Compartilhar','na barra do Safari (às vezes dentro do botão …)'],['add','Adicionar à Tela de Início','role a lista para achar; deixe “Abrir como App” ligado, se aparecer'],['open','Abra pelo ícone novo','e jogue deitado, sem barras']].forEach(([k,t,d])=>{const li=el('li');li.append(icon(k),el('b',null,t),el('small',null,d));ol.append(li);});
 const ok=el('button','btn','Entendi');ok.onclick=()=>{box.hidden=true;try{localStorage.setItem('ac_guia',Date.now());}catch(_){}};
 card.append(ol,ok);box.append(card);document.body.append(box);}

/* ---------- botões no menu e na pausa ---------- */
const btns=[];
function button(){const b=el('button','btn fsbtn');b.onclick=()=>{if(APP.audio)APP.audio.unlock();APP.full.toggle();};btns.push(b);return b;}
function label(){const hide=APK||installed()||(!req&&!IOS);for(const b of btns){b.hidden=hide;b.textContent=fsEl()?'Sair da tela cheia':'Tela cheia';}}
const menu=document.getElementById('menu');let row=document.getElementById('extras');
if(!row){row=el('div','row');row.id='extras';menu.insertBefore(row,menu.querySelector(':scope>p'));}
row.prepend(button());
const pause=document.getElementById('pause');pause.insertBefore(button(),document.getElementById('mute'));
['fullscreenchange','webkitfullscreenchange'].forEach(n=>document.addEventListener(n,label));label();

/* ---------- aviso para girar ---------- */
const turn=el('div','modal');turn.id='gire';turn.hidden=true;
{const card=el('div','sheet'),ph=el('div','fone'),skip=el('button','btn','Jogar em pé mesmo');
 card.append(ph,el('h2',null,'Gire o celular'),el('p',null,'A arena fica bem maior deitada. No iPhone, confira se o bloqueio de rotação está desligado.'),skip);turn.append(card);
 skip.onclick=()=>{skipped=true;rotate();};}
document.body.append(turn);
let skipped=false,paused=false;
function rotate(){const show=!skipped&&mm('(orientation: portrait)')&&mm('(pointer: coarse)')&&document.body.classList.contains('playing');
 turn.hidden=!show;
 // no jogo contra bots, a partida espera o celular girar
 if(show&&!APP.online&&!APP.paused){APP.paused=true;paused=true;}
 else if(!show&&paused){paused=false;if(APP.screen===null)APP.paused=false;}}
matchMedia('(orientation: portrait)').addEventListener?.('change',rotate);addEventListener('resize',rotate);
new MutationObserver(rotate).observe(document.body,{attributes:true,attributeFilter:['class']});rotate();

/* convite uma vez por semana no Safari do iPhone */
if(IOS&&!req&&!APK&&!installed()){let t=0;try{t=+localStorage.getItem('ac_guia')||0;}catch(_){}if(Date.now()-t>7*864e5)guide();}
/* iOS às vezes deixa a página rolada depois de girar */
addEventListener('orientationchange',()=>setTimeout(()=>scrollTo(0,0),300));
/* iPhone ignora "user-scalable=no": bloqueia a pinça e o toque duplo, e desfaz o zoom se ele acontecer */
const zoomed=()=>window.visualViewport&&visualViewport.scale>1.02;
for(const ev of['gesturestart','gesturechange'])document.addEventListener(ev,e=>{if(!zoomed())e.preventDefault();},{passive:false});
document.addEventListener('touchmove',e=>{if(e.touches.length>1&&!zoomed())e.preventDefault();},{passive:false});
document.addEventListener('dblclick',e=>e.preventDefault(),{passive:false});
const meta=document.querySelector('meta[name=viewport]'),base=meta.content;
function semZoom(){meta.content=base+',minimum-scale=1';setTimeout(()=>{meta.content=base;scrollTo(0,0);},250);}
const volta=el('button','zoomout','Tirar o zoom');volta.id='tirazoom';volta.hidden=true;volta.onclick=semZoom;document.body.append(volta);
function viu(){const z=zoomed();volta.hidden=!z;document.body.classList.toggle('zoomed',!!z);
 if(z){const v=visualViewport;volta.style.cssText='left:'+(v.offsetLeft+v.width/2)+'px;top:'+(v.offsetTop+8/v.scale)+'px;transform:translateX(-50%) scale('+1/v.scale+');transform-origin:top center';}}
if(window.visualViewport){visualViewport.addEventListener('resize',viu);visualViewport.addEventListener('scroll',viu);}
/* ao fechar o teclado o iPhone costuma continuar ampliado */
document.addEventListener('focusout',e=>{if(/INPUT|TEXTAREA/.test(e.target.tagName))setTimeout(semZoom,100);});
if('serviceWorker'in navigator&&!APK&&!window.AndroidSalao&&isSecureContext)navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).then(r=>r.update()).catch(()=>{});

/* ---------- tudo dentro da área que se vê ----------
 * Alguns navegadores e o app no Android deitado calculam 100dvh maior que a tela, e a arena passava
 * por cima e por baixo. Aqui o tamanho vem da janela visível (innerHeight / visualViewport). */
{const raiz=document.documentElement,cv=document.getElementById('cv'),pad=document.getElementById('pad'),who=document.getElementById('who'),acts=document.getElementById('acts');
 const sonda=el('div');sonda.style.cssText='position:fixed;left:0;top:0;visibility:hidden;pointer-events:none;padding:var(--st) var(--sr) var(--sb) var(--sl)';document.body.append(sonda);
 /* nome inteiro nos botões: a letra diminui até caber */
 function cabe(){for(const t of acts.querySelectorAll('#brushbtn span,#power span,#gatobtn b')){const b=t.closest('button');t.style.fontSize='';if(!b.offsetWidth)continue;
   let f=parseFloat(getComputedStyle(t).fontSize);while(f>7&&(t.scrollWidth>t.clientWidth||b.scrollWidth>b.clientWidth||t.scrollHeight>b.clientHeight)){f-=.5;t.style.fontSize=f+'px';}}}
 function lista(){who.classList.remove('duas');const k=pad.offsetHeight;if(innerWidth>innerHeight&&k&&who.offsetHeight>pad.getBoundingClientRect().top-12)who.classList.add('duas');}
 function ajusta(){const v=window.visualViewport,z=zoomed();
  const W=Math.floor(z||!v?innerWidth:Math.min(innerWidth,v.width)),H=Math.floor(z||!v?innerHeight:Math.min(innerHeight,v.height));
  if(!W||!H)return;raiz.style.setProperty('--alt',H+'px');
  if(W<H){for(const p of['width','height','top'])cv.style[p]='';raiz.style.removeProperty('--side');pad.style.removeProperty('--pd');APP.txtZ=Math.max(1,Math.min(1.8,13/(19*W/904)));}
  else{const s=getComputedStyle(sonda),n=k=>parseFloat(s[k])||0,st=n('paddingTop'),sb=n('paddingBottom'),safe=Math.max(n('paddingLeft'),n('paddingRight'));
   const alto=H-st-sb,cw=Math.floor(Math.max(180,Math.min(W-236-2*safe,alto*904/680))),lado=Math.max(118,(W-2*safe-cw)/2);
   cv.style.width=cw+'px';cv.style.height=Math.floor(cw*680/904)+'px';cv.style.top=(st+alto/2)+'px';
   raiz.style.setProperty('--side',lado+'px');pad.style.setProperty('--pd',Math.round(Math.max(108,Math.min(148,lado-6,H*.42)))+'px');
   APP.txtZ=Math.max(1,Math.min(1.8,13/(19*cw/904)));}
  cabe();lista();}
 let fila=0;const depois=()=>{cancelAnimationFrame(fila);fila=requestAnimationFrame(ajusta);};
 addEventListener('resize',depois);addEventListener('orientationchange',()=>{depois();setTimeout(ajusta,350);setTimeout(ajusta,900);});
 if(window.visualViewport)visualViewport.addEventListener('resize',depois);
 for(const n of['fullscreenchange','webkitfullscreenchange'])document.addEventListener(n,()=>{depois();setTimeout(ajusta,400);});
 new MutationObserver(()=>{depois();setTimeout(ajusta,300);}).observe(document.body,{attributes:true,attributeFilter:['class']});
 /* nomes dos botões e lista de jogadores mudam durante a partida */
 new MutationObserver(cabe).observe(acts,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['hidden']});
 new MutationObserver(lista).observe(who,{childList:true});
 if(document.fonts&&document.fonts.ready)document.fonts.ready.then(depois);
 APP.ajustaTela=ajusta;ajusta();setTimeout(ajusta,500);}
})();
