/* Sísifo: a oferenda. Motor: física, entrada, telas, desenho, salvamento. As 20 fases estão em fases.js. */
(()=>{
"use strict";
const{F,GANHO}=window.FASES,P=window.PROVA,VIS=P.VIS;
const $=s=>document.querySelector(s),el=(t,p,txt)=>{const e=document.createElement(t);Object.assign(e,p||{});if(txt!=null)e.textContent=txt;return e};
const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,TAU=Math.PI*2,DT=1/60;
/* som: opcional, nunca pode travar o jogo */
const som=(f,...a)=>{try{const r=window.SOM?.[f]?.(...a);if(r&&r.catch)r.catch(()=>{});return r}catch(e){}};
const fx=(n,f=1,lado=0)=>som('efeito',n,f,lado);
/* ---------- salvamento e opções ---------- */
const ler=(k,d)=>{try{return Object.assign(d,JSON.parse(localStorage.getItem(k))||{})}catch(e){return d}};
const gravar=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const OPC=ler('sisifo_opc',{musica:.7,efeitos:.9,vozes:1,calmo:matchMedia('(prefers-reduced-motion:reduce)').matches,alternar:false,dicas:true,vibra:true});
const SAVE=ler('sisifo_v2',{aberto:1,fases:{},meio:null,fim:false,sorriso:0});
const salva=()=>gravar('sisifo_v2',SAVE);
/* subida salva no meio pela versão anterior: as ladeiras mudaram, recomeça a fase (progresso e estrelas ficam) */
const VERSAO=3;if(SAVE.meio&&SAVE.meio.r!==VERSAO){SAVE.meio=null;salva()}
function aplicaVol(){const mudo=G&&G.F.semMusica&&modo==='jogo';som('vol','musica',mudo?0:OPC.musica);som('vol','efeitos',OPC.efeitos);som('vol','vozes',OPC.vozes)}
const salvaOpc=()=>{gravar('sisifo_opc',OPC);aplicaVol()};
/* o som.js arma o áudio no começo e só soa depois do primeiro toque */
let tocado=false;
function ligaSom(){if(tocado)return;tocado=true;aplicaVol();if(G)som('musica',G.n)}
addEventListener('pointerdown',ligaSom,true);addEventListener('keydown',ligaSom,true);
const vibra=ms=>{if(OPC.vibra&&!OPC.calmo&&tocado)try{navigator.vibrate?.(ms)}catch(e){}};

/* ---------- arte ---------- */
const BASE='sisifo/arte/';
const SPR={};
let ATLAS={},CENS={},cen={n:0};
const imagem=src=>new Promise(ok=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>ok(null);i.src=BASE+src});
const json=a=>fetch(BASE+a).then(r=>r.ok?r.json():{}).catch(()=>({}));
const pronta=(async()=>{[ATLAS,CENS]=await Promise.all([json('atlas.json'),json('cenarios.json')]);
 await P.carrega;
 const SK=P.SK();if(SK){const bz=SK.besouro,poe=(nome,m)=>{if(!P.IMG[nome])return;SPR[nome]={img:P.IMG[nome],w:m.w,h:m.h,ax:m.ax,ay:m.ay};ATLAS[nome]={...ATLAS[nome],fios:m.fios,pose:1}};
  for(const[nome,m]of Object.entries(SK.poses))poe(nome,m);
  for(let i=0;i<bz.quadros;i++)poe(bz.prefixo+String(i).padStart(2,'0'),bz);poe(bz.pisca,bz)}
 await Promise.all(Object.entries(ATLAS).filter(([,m])=>m.arq).map(async([nome,m])=>{const img=await imagem(m.arq);if(img)SPR[nome]={img,w:m.w,h:m.h,ax:m.ax,ay:m.ay}}))})();
/* só o cenário da fase atual fica na memória */
async function carregaCenario(n){if(cen.n===n)return;await pronta;if(cen.n===n)return;
 for(const k in SPR)if(/^cen\d/.test(k))delete SPR[k];
 const novo=cen={n,els:[]};padraoChao=null;const c=CENS[String(n).padStart(2,'0')];if(!c)return;
 imagem(c.fundo).then(i=>{if(cen===novo)novo.fundo=i});imagem(c.chao).then(i=>{if(cen===novo)novo.chao=i});
 (c.elementos||[]).forEach((e,k)=>imagem(e.arq).then(img=>{if(!img||cen!==novo)return;const nome=e.arq.replace(/\.\w+$/,'');SPR[nome]={img,w:e.w,h:e.h,ax:e.ax,ay:e.ay};novo.els[k]=nome}))}

/* ---------- tela ---------- */
const cv=$('#tela'),ctx=cv.getContext('2d');
let W=0,H=0,DPR=1,U=50,chaoCtl=150,padraoChao=null;
const SEG={l:0,r:0,t:0};
const margemE=()=>Math.max(14,W*.045)+SEG.l,margemD=()=>Math.max(14,W*.045)+SEG.r,tetoCena=()=>(W>H?Math.min(44,W*.11):Math.min(H*.13,110))+SEG.t;
function mede(){W=innerWidth;H=innerHeight;DPR=Math.min(2,devicePixelRatio||1);cv.width=Math.round(W*DPR);cv.height=Math.round(H*DPR);
 const cs=getComputedStyle($('#seguro'));SEG.l=parseFloat(cs.paddingLeft)||0;SEG.r=parseFloat(cs.paddingRight)||0;SEG.t=parseFloat(cs.paddingTop)||0;
 U=W>H?Math.min(W/9,H/5.8):Math.min(W/5.9,H/10);chaoCtl=W>H?(H<360?100:114):154;document.documentElement.style.setProperty('--ctl',chaoCtl+'px');padraoChao=null}
addEventListener('resize',mede);window.visualViewport?.addEventListener('resize',mede);
/* ---------- tela cheia ---------- */
const raiz=document.documentElement,pedeCheia=raiz.requestFullscreen||raiz.webkitRequestFullscreen||raiz.msRequestFullscreen;
const emCheia=()=>!!(document.fullscreenElement||document.webkitFullscreenElement||document.msFullscreenElement);
const instalado=()=>navigator.standalone===true||matchMedia('(display-mode:fullscreen),(display-mode:standalone)').matches;
let recusouCheia=false,avisouIphone=false;
function avisoTela(){const d=$('#avisoTela');d.hidden=false;clearTimeout(d.t);d.t=setTimeout(()=>d.hidden=true,6000)}
function entraCheia(){if(emCheia()||instalado())return;
 if(!pedeCheia){if(!avisouIphone&&/iPhone|iPod/.test(navigator.userAgent)){avisouIphone=true;avisoTela()}return}
 try{const p=pedeCheia.call(raiz,{navigationUI:'hide'});p?.catch?.(()=>{})}catch(e){}}
function alternaCheia(){if(emCheia()){recusouCheia=true;const s=document.exitFullscreen||document.webkitExitFullscreen||document.msExitFullscreen;try{s.call(document)?.catch?.(()=>{})}catch(e){}}
 else{recusouCheia=false;if(!pedeCheia){avisoTela();return}entraCheia()}}
const jogoPedeCheia=()=>{if(!recusouCheia&&matchMedia('(pointer:coarse)').matches)entraCheia()};
for(const n of['fullscreenchange','webkitfullscreenchange'])document.addEventListener(n,()=>{$('#bTela').setAttribute('aria-pressed',emCheia());setTimeout(mede,120)});
$('#bTela').onclick=alternaCheia;$('#bTela').hidden=instalado();addEventListener('orientationchange',()=>setTimeout(mede,250));

/* ---------- estado ---------- */
let G=null,modo='menu',pausado=false,T=0;
const raioDe=v=>Math.cbrt(v),cmDe=v=>Math.round(raioDe(v)*40);
const VOL0=Math.pow(.45,3),VOLMIN=Math.pow(.36,3);
const raio=()=>raioDe(G.vol);
function terreno(txt){const p=[[-30,0],[0,0]];let x=0,h=0;for(const s of txt.split(' ')){const[l,i]=s.split('@').map(Number);x+=l;h+=l*i;p.push([x,h])}p.push([x+30,h]);return{p,L:x}}
function trecho(x){const p=G.pts;let i=1;while(i<p.length-1&&p[i][0]<x)i++;return[p[i-1],p[i]]}
function alt(x){const[a,b]=trecho(x);return lerp(a[1],b[1],clamp((x-a[0])/(b[0]-a[0]),0,1))}
function ang(x){const[a,b]=trecho(x);return Math.atan((b[1]-a[1])/(b[0]-a[0]))}
function refaz(){const t=terreno(G.F.terreno?G.F.terreno(G):G.F.terr);G.pts=t.p;G.L=t.L}
function comidas(txt){return(txt||'').split(' ').filter(Boolean).map((s,i)=>({id:'c'+i,tipo:{V:'vaca',C:'cavalo',K:'capivara',F:'folha',S:'semente'}[s[0]],x:+s.slice(1)}))}
function novaFase(n,salvo){
 const f=F[n-1];
 G={n,F:f,x:2,v:0,vol:VOL0,folego:1,calcado:true,ck:2,marcaCalco:null,maxX:2,riso:0,risoT:0,boosts:0,boostX:2,quedas:0,tempo:0,estado:'jogo',t:0,rot:0,batida:0,feitos:{},st:{},part:[],tremor:0,clarao:0,salvaT:0,segura:0,alto:0,chuvaN:0};
 G.coisas=comidas(f.food);f.inicio?.(G,h);refaz();P.limpa();P.inicio(G);
 if(salvo){for(const k of['x','vol','folego','ck','maxX','quedas','tempo','marcaCalco','riso','boosts','boostX'])if(salvo[k]!=null)G[k]=salvo[k];G.st=salvo.st||G.st;G.feitos=salvo.feitos||{};refaz()}
 G.camX=G.x;G.camY=alt(G.x);G.vis=f.vis;window.SISIFO_FIM=null;
 carregaCenario(n);
 if(tocado)som('musica',n)}
function guardaMeio(){if(!G||modo!=='jogo'||!['jogo','danca','tombo','levanta'].includes(G.estado))return;
 const cai=G.estado==='tombo';
 SAVE.meio={r:VERSAO,n:G.n,x:cai?Math.min(G.alvo,G.x):G.x,vol:G.vol,folego:G.folego,ck:G.ck,marcaCalco:G.marcaCalco,maxX:G.maxX,quedas:G.quedas,tempo:G.tempo,riso:G.riso,boosts:G.boosts,boostX:G.boostX,st:G.st,feitos:G.feitos};salva()}

/* ---------- entrada: dois botões ---------- */
const aperta={emp:false,tecla:false,ligado:false,calca:false,calcaTecla:false};
const empurrando=()=>aperta.emp||aperta.tecla||aperta.ligado;
const segurando=()=>aperta.calca||aperta.calcaTecla;
const bEmp=$('#bEmpurra'),bCal=$('#bCalca');
function solta(){aperta.emp=aperta.tecla=aperta.ligado=aperta.calca=aperta.calcaTecla=false;bEmp.classList.remove('on');bCal.classList.remove('on')}
const emJogo=()=>modo==='jogo'&&!pausado&&G;
function apertouEmp(){if(!emJogo())return;P.aperta(G,h);if(G.estado==='jogo')G.F.aperta?.(G,h);else if(G.estado==='topo')toqueTopo()}
let dedoE=null,dedoC=null;
bEmp.addEventListener('pointerdown',e=>{e.preventDefault();
 const alterna=OPC.alternar&&G&&G.estado==='jogo'&&!G.F.aperta;
 if(alterna){aperta.ligado=!aperta.ligado;bEmp.classList.toggle('on',aperta.ligado)}else{dedoE=e.pointerId;aperta.emp=true;bEmp.classList.add('on');try{bEmp.setPointerCapture(e.pointerId)}catch(_){}}
 apertouEmp()});
bCal.addEventListener('pointerdown',e=>{e.preventDefault();dedoC=e.pointerId;aperta.calca=true;bCal.classList.add('on');try{bCal.setPointerCapture(e.pointerId)}catch(_){}calcar()});
for(const n of['pointerup','pointercancel','lostpointercapture']){
 bEmp.addEventListener(n,e=>{if(e.pointerId!==dedoE)return;aperta.emp=false;if(!aperta.ligado)bEmp.classList.remove('on')});
 bCal.addEventListener(n,e=>{if(e.pointerId!==dedoC)return;aperta.calca=false;bCal.classList.remove('on')})}
/* leitor de tela / teclado: clique sem ponteiro */
bEmp.addEventListener('click',e=>{if(e.detail===0){aperta.ligado=!aperta.ligado;bEmp.classList.toggle('on',aperta.ligado);if(aperta.ligado)apertouEmp()}});
bCal.addEventListener('click',e=>{if(e.detail===0)calcar()});
for(const n of['contextmenu','gesturestart','dblclick','selectstart'])document.addEventListener(n,e=>e.preventDefault());
addEventListener('keydown',e=>{
 if(e.code==='Escape'||e.code==='KeyP'){if(modo==='jogo')pausado?continuar():pausar();return}
 if(!emJogo()||!$('#capa').hidden)return;
 if(e.code==='Space'||e.code==='ArrowRight'){e.preventDefault();if(!e.repeat){aperta.tecla=true;bEmp.classList.add('on');apertouEmp()}}
 else if(e.code==='KeyC'||e.code==='ArrowDown'){e.preventDefault();if(!e.repeat){aperta.calcaTecla=true;bCal.classList.add('on');calcar()}}});
addEventListener('keyup',e=>{if(e.code==='Space'||e.code==='ArrowRight'){aperta.tecla=false;if(!aperta.emp&&!aperta.ligado)bEmp.classList.remove('on')}
 else if(e.code==='KeyC'||e.code==='ArrowDown'){aperta.calcaTecla=false;if(!aperta.calca)bCal.classList.remove('on')}});
addEventListener('blur',()=>{solta();if(modo==='jogo'&&!pausado)pausar()});
document.addEventListener('visibilitychange',()=>{if(document.hidden){solta();guardaMeio();if(modo==='jogo'&&!pausado)pausar();som('pausa',true)}else if(!pausado)som('pausa',false)});
addEventListener('pagehide',guardaMeio);

/* ---------- ações e o que as fases podem usar ---------- */
let avisoT=0;
function aviso(t,s=2.2){const a=$('#aviso');a.textContent=t;a.hidden=false;avisoT=s;$('#dica').hidden=true;G.dicaT=0}
function poeira(x,n,cor){if(OPC.calmo)n=Math.ceil(n/3);for(let i=0;i<n;i++)G.part.push({x:x+(Math.random()-.5)*.4,h:alt(x)+.08,vx:(Math.random()-.7)*1.6,vh:Math.random()*1.3,g:2,t:.7,r:.05+Math.random()*.08,cor})}
function perde(frac,n=10){const antes=G.vol;G.vol=Math.max(VOLMIN,G.vol*(1-frac));if(antes>G.vol)for(let i=0;i<n;i++)G.part.push({x:G.x+(Math.random()-.5)*raio(),h:alt(G.x)+raio()+(Math.random()-.5)*raio(),vx:(Math.random()-.7)*3,vh:1+Math.random()*3,g:9,t:1,r:.05+Math.random()*.08,cor:i%2?'#8a5424':'#c08a44'})}
/* errou: ele sorri. O fôlego de volta vale no máximo 3 vezes por trecho (só avançando renova) */
function sorri(n=1){G.riso=Math.min(4,G.riso+n);G.risoT=2.4;
 if(G.maxX-G.boostX>=8){G.boostX=G.maxX;G.boosts=0}
 SAVE.sorriso=(SAVE.sorriso||0)+1;
 fx(G.riso>=4?'gargalhada':'sorriso',.4+G.riso*.15);
 if(G.boosts<3){G.boosts++;G.folego=Math.min(1,G.folego+.2+G.riso*.06);G.ofegante=false}}
function tombo(){if(G.estado!=='jogo')return;G.estado='tombo';G.t=0;G.calcado=false;solta();G.quedas++;fx('tombo');vibra([40,40,80]);treme(.45);P.caiu(G,h);$('#pula').hidden=false;
 let a=G.ck<G.x-.5?G.ck:Math.max(2,G.x-4);a=G.F.ajusta?.(G,a)??a;G.alvo=Math.max(2,Math.min(a,G.x-.5));G.caiuDe=G.x;if(G.v>-1)G.v=-1}
function treme(s){if(!OPC.calmo)G.tremor=Math.max(G.tremor,s)}
function calcar(){if(!emJogo())return;if(G.estado==='tombo')return P.toqueTombo(G,h);if(G.estado==='topo')return toqueTopo();if(G.estado!=='jogo')return;
 if(G.F.calca?.(G,h)===true)return;
 if(G.calcado)return;
 if(G.v<-1.8||G.v>2){fx('escorrega');G.v*=.7;poeira(G.x,6,'#c9a37a');aviso('Rápido demais! Toque de novo.');return}
 G.calcado=true;G.v=0;aperta.ligado=false;bEmp.classList.toggle('on',empurrando());G.ck=G.x;G.marcaCalco=G.x;P.calcou(G);fx('calco');poeira(G.x-raio()*.8,8,'#d9b98a');G.batida=.25;vibra(15)}
function bifurca(ops,escolhe){const d=$('#bifurca');if(!d.hidden)return;d.textContent='';d.hidden=false;
 ops.forEach(([nome,desc],k)=>{const b=el('button',{type:'button'},nome);b.append(el('small',null,desc));b.onclick=()=>{d.hidden=true;escolhe(k);fx('calco',.5);guardaMeio()};d.append(b)})}
const h={margemE,margemD,tetoCena,seg:SEG,vibra,sorriso:n=>sorri(n),feito:t=>{aviso(t,2.4);sorri(1);P.diz(G,'exibido')},get calmo(){return OPC.calmo},get ctl(){return chaoCtl},DT,VOLMIN,fx,aviso,sorrir:()=>sorri(1),sorri,perde,poeira,tombo,treme,chegar:()=>chegou(),solta,pulinho:()=>{G.pulo=.45},
 clarao:(a=.4)=>{if(!OPC.calmo)G.clarao=a},empurrando,segurando,bifurca,refaz,alt:x=>alt(x),ang:x=>ang(x),raio:()=>raio(),cm:()=>cmDe(G.vol),
 sx:x=>sx(x),sy:v=>sy(v),spr:(...a)=>spr(...a),placa:(...a)=>placa(...a),fio:(...a)=>fio(...a),
 get ctx(){return ctx},get U(){return U},get W(){return W},get H(){return H},get T(){return T}};

/* ---------- simulação ---------- */
function passo(){
 const f=G.F;G.t+=DT;G.risoT-=DT;G.batida=Math.max(0,G.batida-DT);G.pulo=Math.max(0,(G.pulo||0)-DT);
 if(G.estado==='danca'){G.tempo+=DT;if(G.calcado)G.folego=Math.min(1,G.folego+DT*.1);if(!segurando()||G.t>5){G.estado='jogo';G.t=0;G.segura=-9}return}
 if(G.estado==='tombo'){G.tempo+=DT;G.v=Math.max(-4.5,G.v-4*DT);G.x+=G.v*DT;G.rot+=G.v*DT/raio();if(Math.random()<.3)poeira(G.x,2,'#b08a60');
  if(G.x<=G.alvo){G.x=G.alvo;G.v=0;G.estado='levanta';G.t=0;G.calcado=true;G.ck=G.x;G.marcaCalco=G.x;fx('calco');treme(.25);P.chegouChao(G,h);fx('rola',.6)}return}
 if(G.estado==='levanta'){if(G.t>(!G.riu&&window.SORRISO?.esperando()?5:1.3)){G.estado='jogo';G.t=0;$('#pula').hidden=true;sorri(1);aviso(G.riso>=4?'Ele gargalha e levanta.':'Ele sorri e levanta.');guardaMeio()}return}
 if(G.estado!=='jogo')return;
 G.tempo+=DT;
 const env={forca:1,grav:1,extra:0,drain:1,regen:1,friccao:.3,muro:null,vfixa:null,trava:false,semEmpurrar:false,semTombo:!!f.semTombo,semComer:false,semDegrau:null};
 const emp=empurrando();
 /* fase 1: segurar anda sozinho, num passo calmo; tocar no verde dá o passo maior */
 if(G.n===1&&emp&&G.st.u>=.75&&G.st.patina<=0&&G.x<=59){G.st.u=1;f.aperta(G,h);G.st.vel=.6/.34}
 /* segurar CALÇAR: ação da fase; se a fase não usa o gesto, ele dança */
 if(!segurando()){G.segura=0;if(f.bot==='flores')G.st.t=0}else G.segura+=DT;
 let outro=false;if(G.segura>.45&&f.segura)outro=f.segura(G,h,DT)!==false;
 if(G.segura>.55&&!outro&&!f.semCalco&&!emp&&(G.calcado||Math.abs(G.v)<1)){G.estado='danca';G.t=0;fx('danca');if(!G.calcado){G.calcado=true;G.v=0;G.ck=G.x;G.marcaCalco=G.x}return}
 P.passo(G,h,env,emp);f.antes?.(G,h,env,emp);if(G.estado!=='jogo')return;
 const r=raio(),m=1+clamp((r-.36)/.9,0,1)*.8;
 if(env.trava){G.v=0;G.calcado=true}
 if(emp&&G.calcado&&!env.semEmpurrar){G.calcado=false;fx('empurra')}
 let sn=Math.sin(ang(G.x));if(env.semDegrau!=null&&G.x>env.semDegrau-.1&&G.x<env.semDegrau+.7)sn=Math.sin(ang(env.semDegrau-.5));
 if(env.vfixa!=null)G.v=env.vfixa;
 else if(G.calcado)G.v=0;
 else{let ac=0;if(emp&&!env.semEmpurrar)ac=5.3*env.forca*(G.ofegante?.32:1)/m*clamp(1-Math.max(0,G.v)/1.7,0,1);
  ac+=-5*sn*env.grav-.35*G.v+env.extra;const at=env.friccao;
  if(Math.abs(G.v)<.04&&Math.abs(ac)<=at){ac=0;G.v=0}else ac-=at*Math.sign(G.v||ac);
  G.v+=ac*DT}
 G.x+=G.v*DT;
 if(env.muro!=null&&G.x>env.muro){G.x=env.muro;if(G.v>0)G.v=0}
 if(G.x<2){G.x=2;G.v=0}
 G.rot+=G.v*DT/r;
 /* comida de bola */
 if(!env.semComer)for(const c of G.coisas){if(G.feitos[c.id])continue;if(Math.abs(c.x-G.x)<r*.6+.3){G.feitos[c.id]=1;const a=cmDe(G.vol);G.vol+=GANHO[c.tipo];P.comeu(G,c,h);fx('cresce',r);G.batida=.35;poeira(c.x,10,c.tipo==='folha'?'#7fb85a':'#a9783c');
   G.part.push({x:G.x,h:alt(G.x)+2*r+.3,vx:0,vh:.9,g:0,t:1,txt:'+'+Math.max(1,cmDe(G.vol)-a)+' cm'})}}
 /* fôlego */
 if(emp&&!G.calcado&&!env.semEmpurrar)G.folego-=(.018+.15*Math.max(0,sn)*m)*env.drain*DT;
 else G.folego+=(G.calcado?.22:Math.abs(sn)<.06?.12:.03)*env.regen*DT;
 G.folego=clamp(G.folego,0,1);
 if(G.folego<=0&&!G.ofegante){G.ofegante=true;fx('ofega');aviso('Sem fôlego! CALÇAR.')}
 if(G.ofegante&&G.folego>.2)G.ofegante=false;
 G.maxX=Math.max(G.maxX,G.x);
 if(G.v<-2.3&&!env.semTombo)tombo();
 f.depois?.(G,h);
 if(G.estado==='jogo'&&!f.semFim&&G.x>=G.L+.4)chegou();
 if((G.salvaT+=DT)>4){G.salvaT=0;guardaMeio()}}

/* ---------- o topo: medir, ofertar, ouvir, ver a bola ir ---------- */
function chegou(){
 G.estado='topo';G.t=0;G.v=0;solta();G.calcado=true;G.topoX=G.x;G.marcaCalco=null;$('#bifurca').hidden=true;$('#aviso').hidden=true;$('#dica').hidden=true;G.chuvaN=0;G.ventando=0;G.tremor=0;
 if(G.n!==20){$('#controles').hidden=true}else{$('#controles').hidden=true}
 $('#pula').hidden=false;
 G.cm=cmDe(G.vol);G.estrelas=1+(G.quedas<=(G.F.tolera??2)?1:0)+(G.F.bonus?.(G)?1:0);G.fase='mede';
 const v=SAVE.fases[G.n]||{cm:0,estrelas:0};G.recorde=G.cm>v.cm;
 G.melhorou=G.recorde&&v.cm>0;
 SAVE.fases[G.n]={cm:Math.max(v.cm,G.cm),estrelas:Math.max(v.estrelas,G.estrelas),tempo:Math.round(G.tempo)};
 SAVE.aberto=Math.max(SAVE.aberto,Math.min(20,G.n+1));SAVE.meio=null;salva();
 /* gancho para o ranking do Salão */
 window.SISIFO_FIM={v:G.estrelas===3,fase:G.n,cm:G.cm,estrelas:G.estrelas,total:Object.values(SAVE.fases).reduce((s,a)=>s+a.cm,0)};
 dispatchEvent(new CustomEvent('sisifo:fim',{detail:window.SISIFO_FIM}));
 P.grava();fx('topo')}
function fase(f){G.fase=f;G.t=0}
function legenda(q,cite='',nota='',alto=false){const d=$('#fala');d.hidden=!q;if(!q)return;d.querySelector('q').textContent=q;d.querySelector('cite').textContent=cite;d.querySelector('small').textContent=nota;
 d.style.bottom=alto?'auto':'';d.style.top=alto?'calc(58px + env(safe-area-inset-top))':''}
function falar(alto){const f=G.F;legenda(f.frase,f.autor,f.nota,alto);G.falou=false;const p=som('falaAto',G.n),g=G;if(p&&p.then)p.then(()=>{g.falou=true},()=>{})}
function cena(){
 G.t+=DT;G.risoT-=DT;G.batida=Math.max(0,G.batida-DT);
 if(G.n===20&&G.fase!=='mede')return banquete();
 if(G.fase==='mede'){if(G.t>2.4){if(G.n===20){fase('solta');fx('oferenda')}else{fase('fala');falar(W<H);fx('oferenda');G.jeito=G.cm<44?'cheira':G.n===9?'molhada':'pesa';G.gesto=G.jeito}}}
 else if(G.fase==='fala'){if(G.t>(G.falou?3.8:7)){legenda('');fase('rola');G.v=G.jeito==='pesa'?-2.5:-.6;fx('solta');fx('rola',1)}}
 else if(G.fase==='rola'){G.v=Math.max(-12,G.v-7*DT);G.x+=G.v*DT;G.rot+=G.v*DT/raio();if(Math.random()<.4)poeira(G.x,2,'#b08a60');fx('rola',1);if(G.x<=2||G.t>4.5){G.x=Math.max(2,G.x);G.v=0;fase('sorri');G.riso=4;fx('gargalhada')}}
 else if(G.fase==='sorri'){if(G.t>2)resultado()}}
function toqueTopo(){if(!G||G.estado!=='topo'||G.n!==20)return;G.toques=(G.toques||0)+1}
/* fase 20: a bola cai, os fios arrebentam um a um, o banquete (bola, depois o Glorioso, cabeça por último), arroto, sorriso e Camus */
const FIOS=6,MORDIDAS=4;
function rotulo(t){bEmp.querySelector('span').textContent=t}
function banquete(){
 const toque=G.toques||0;G.toques=0;
 if(G.fase==='solta'){if(G.t>1.6){fase('fios');G.fios=0;G.riso=1;fx('solta');$('#controles').hidden=false;bCal.hidden=true;rotulo('SORRIR');aviso(OPC.camera?'Os fios… sorria! Cada sorriso arrebenta um.':'Os fios… toque e sorria.',4)}}
 else if(G.fase==='fios'){if((toque&&G.t>.25)||G.t>(window.SORRISO?.esperando()?7:2.6)){G.t=0;G.fios++;G.risoT=1;fx('fio_arrebenta');vibra(30);treme(.18);if(G.fios>=FIOS){fase('queda');$('#controles').hidden=true;fx('tombo',.6)}}}
 else if(G.fase==='queda'){if(G.t>1.4){fase('monte');const l=Object.entries(SAVE.fases).filter(([n])=>+n<20).map(([n,v])=>({n:+n,cm:v.cm}));G.voltam=l.length?l:[{n:1,cm:52},{n:9,cm:47}];
   const tot=G.voltam.reduce((a,b)=>a+b.cm,0);G.vol=Math.pow(Math.min(1.7,.55+tot/260),3);aviso('As bolas voltam.',3)}}
 else if(G.fase==='monte'){G.cortina=0;if(G.t>1.4+G.voltam.length*.6){fase('bola');G.mord=0;$('#controles').hidden=false;rotulo('MORDER');aviso('Bom apetite. Toque para morder.',4);G.volBola=G.vol}}
 else if(G.fase==='bola'){if((toque&&G.t>.45)||G.t>2.8){G.t=0;G.mord++;fx('mastiga');G.batida=.3;poeira(G.x,16,'#8a5424');G.vol=G.volBola*Math.pow(1-G.mord/MORDIDAS,2)+1e-6;if(G.mord>=MORDIDAS){fx('engole');fase('boneco');G.mord=0}}}
 else if(G.fase==='boneco'){if((toque&&G.t>.55)||G.t>2.8){G.t=0;G.mord++;fx('mastiga');treme(.15);poeira(G.topoX+1.2,14,'#c9704a');if(G.mord>=MORDIDAS){fx('engole');fase('arroto');$('#controles').hidden=true}}}
 else if(G.fase==='arroto'){if(G.t>1.3&&!G.arrotou){G.arrotou=1;fx('arroto',1);treme(.45);vibra([80])}
   if(G.t>2.8){fase('camus');$('#aviso').hidden=true;fx('fanfarra_final');falar(false);SAVE.fim=true;salva()}}
 else if(G.fase==='camus'){if(G.t>7){fase('cortina');legenda('')}}
 else if(G.fase==='cortina'){if(G.t>2.6)resultado()}}
$('#pula').onclick=()=>{if(!G)return;
 if(G.estado==='tombo'){G.x=G.alvo+.01;return}if(G.estado==='levanta'){G.t=9;return}
 if(G.estado!=='topo')return;
 if(G.n===20){if(G.fase==='camus')G.falou=true;G.t=9;return}
 if(G.fase==='mede')G.t=9;else if(G.fase==='fala'){G.falou=true;G.t=9}else if(G.fase==='rola'){G.x=2;G.t=9}else if(G.fase==='sorri')G.t=9};
function resultado(){
 G.estado='fim';$('#pula').hidden=true;$('#controles').hidden=true;$('#hud').hidden=true;$('#aviso').hidden=true;legenda('');document.documentElement.dataset.partida='0';
 const n=G.n;
 tela(c=>{c.append(el('h2',null,n===20?'Fim. Sísifo feliz.':'Oferenda: '+G.cm+' cm'));
  const e=el('div',{className:'estrelas'});e.setAttribute('aria-label',G.estrelas+' de 3 estrelas');for(let i=0;i<3;i++)e.append(el(i<G.estrelas?'span':'i',null,'★'));c.append(e);
  if(G.recorde&&n<20)c.append(el('p',null,'Sua maior bola nesta fase!'));
  if(G.tempo>1)c.append(el('p',{className:'sub'},'Tempo '+relogio(G.tempo)+' · quedas '+G.quedas));
  c.append(el('p',null,n===20?'Ele comeu tudo. E sorriu.':'A bola rolou morro abaixo. Ele sorriu.'));
  if(n<20)bt(c,'Fase '+(n+1)+': recomeçar a subida',()=>jogar(n+1),'forte');
  else{bt(c,'Rever o final',reverFinal,'forte');bt(c,'Créditos',()=>creditos(menu))}
  bt(c,'Repetir esta fase',()=>jogar(n));bt(c,'Escolher fase / menu',menu);cartaoFim(c)})}
/* cartão do Pisca Pisca: a oferenda medida nesta subida */
function cartaoFim(caixa){if(!window.PiscaShare||!PiscaShare.aoTerminar)return;const n=G.n,slot=el('div');caixa.append(slot);
 let img=null;if(n<20)try{const sw=Math.min(cv.width,cv.height*4/3),sh=Math.min(cv.height,sw);img=document.createElement('canvas');img.width=Math.round(sw);img.height=Math.round(sh);img.getContext('2d').drawImage(cv,(cv.width-sw)/2,(cv.height-sh)/2,sw,sh,0,0,img.width,img.height)}catch(e){img=null}
 const linhas=[['Fase',n+' de 20'],['Estrelas',G.estrelas+' de 3']];if(G.tempo>1)linhas.push(['Tempo',relogio(G.tempo)],['Quedas',G.quedas]);
 PiscaShare.aoTerminar({jogo:'Sísifo',tipo:n===20?'vitoria':G.melhorou?'recorde':'conquista',titulo:n===20?'Sísifo feliz':G.melhorou?'Sua maior bola!':G.F.titulo,
  destaque:G.cm+' cm',linhas,imagem:img,em:slot})}
function reverFinal(){jogar(20,null,true);G.x=G.L+.4;G.vol=.7;G.camX=G.x;G.camY=alt(G.x);chegou()}

/* ---------- telas ---------- */
const relogio=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
function tela(f,cls){const capa=$('#capa'),c=$('#caixa');c.textContent='';c.className='caixa'+(cls?' '+cls:'');capa.hidden=false;f(c);capa.scrollTop=0}
const fecha=()=>{$('#capa').hidden=true};
function bt(pai,texto,f,cls){const b=el('button',{type:'button',className:cls||''},texto);b.onclick=()=>{ligaSom();fx('calco',.3);f()};pai.append(b);return b}
function limpaJogo(){window.PiscaShare&&PiscaShare.fechar();legenda('');solta();$('#bifurca').hidden=true;$('#pula').hidden=true;$('#dica').hidden=true;$('#aviso').hidden=true;bCal.hidden=false;rotulo('EMPURRAR')}
function menu(){
 modo='menu';pausado=false;som('pausa',false);limpaJogo();P.limpa();
 $('#hud').hidden=$('#controles').hidden=true;document.documentElement.dataset.partida='0';
 novaFase(SAVE.meio?.n||SAVE.aberto,SAVE.meio||null);aplicaVol();
 tela(c=>{c.append(el('h1',null,'Sísifo'),el('p',{className:'sub'},'a oferenda · teatro de marionetes'));
  const m=el('div',{className:'menu2'});c.append(m);
  if(SAVE.meio)bt(m,'Continuar a fase '+SAVE.meio.n,()=>jogar(SAVE.meio.n,SAVE.meio),'forte');
  else bt(m,SAVE.aberto>1?'Jogar a fase '+SAVE.aberto:'Jogar',()=>jogar(SAVE.aberto),'forte');
  bt(m,'Como jogar',()=>comoJogar(menu));bt(m,'Opções',()=>opcoes(menu));bt(m,'Créditos',()=>creditos(menu));
  if(SAVE.fim)bt(m,'Rever o final',reverFinal);
  const g=el('div',{className:'atos'});c.append(g);
  F.forEach((a,i)=>{const n=i+1,r=SAVE.fases[n],b=bt(g,String(n),()=>jogar(n));b.disabled=n>SAVE.aberto;b.setAttribute('aria-label','Fase '+n+': '+a.titulo+(b.disabled?' (fechada)':''));
   b.append(el('small',null,b.disabled?'·':r?'★'.repeat(r.estrelas):'—'))});
  c.append(el('a',{href:'index.html'},'← Pisca Games'))})}
function jogar(n,salvo,semCartaz){
 jogoPedeCheia();
 if(!salvo)SAVE.meio=null;
 fecha();limpaJogo();modo='jogo';pausado=false;novaFase(n,salvo);aplicaVol();
 $('#hud').hidden=false;$('#controles').hidden=true;bCal.hidden=!!G.F.semCalco;document.documentElement.dataset.partida='1';
 if(semCartaz)return;
 G.estado='cartaz';const f=G.F;
 tela(c=>{c.append(el('p',{className:'sub'},'Fase '+n+' de 20 · '+f.nome),el('h2',null,f.titulo),el('q',null,f.frase),el('p',{className:'sub'},f.autor+' · '+f.nota),el('p',null,f.desafio));
  if(n===1)c.append(el('p',{className:'sub'},'Dois botões: segure EMPURRAR (esquerda) para subir; toque CALÇAR (direita) para travar a bola e descansar.'));
  if(OPC.camera===undefined&&window.SORRISO?.suporta())convite(c);
  bt(c,salvo?'Voltar à subida':'Abrir a cortina',()=>{jogoPedeCheia();fecha();G.estado='jogo';G.t=0;G.cortina=1;$('#controles').hidden=false;
    passoGuia=0;if(OPC.dicas&&n!==1&&!SAVE.fases[n]){const d=$('#dica');d.textContent=f.dica;d.hidden=false;G.dicaT=8}
    guardaMeio()},'forte')},'titulo')}
function pausar(){if(modo!=='jogo'||G.estado==='fim'||G.estado==='cartaz')return;pausado=true;solta();guardaMeio();som('pausa',true);
 tela(c=>{c.append(el('h2',null,'Pausa'),el('p',{className:'sub'},'Fase '+G.n+' · '+G.F.titulo+' · progresso salvo'),el('p',{className:'sub'},G.F.dica));
  const m=el('div',{className:'menu2'});c.append(m);
  bt(m,'Continuar',continuar,'forte');bt(m,'Como jogar',()=>comoJogar(pausar));bt(m,'Opções',()=>opcoes(pausar));
  if(window.salaoIdeia)bt(m,'Mandar ideia',()=>window.salaoIdeia('Sísifo'));
  bt(m,'Recomeçar a fase',()=>{som('pausa',false);jogar(G.n)});bt(m,'Sair para o menu',menu)})}
function continuar(){pausado=false;fecha();som('pausa',false);acum=0}
$('#bPausa').onclick=pausar;
function comoJogar(volta){tela(c=>{c.append(el('h2',null,'Como jogar'));const l=el('ol');
 ['Segure EMPURRAR (à esquerda) para subir. Soltou, a bola volta.','Toque CALÇAR (à direita) para travar: o fôlego volta e fica um ponto de retorno.','Arranco: quando o botão EMPURRAR ficar verde, solte e toque de novo. Gasta menos fôlego.','Na queda, toque CALÇAR quando o botão ficar verde: ele gargalha e se recupera melhor.','Segure CALÇAR para ele dançar na bola e olhar adiante. Algumas fases dão outro uso a esse gesto: o balão avisa.','Ele anda de ré e vê pouco à frente.','Passe por cima de esterco, folhas e sementes: a bola cresce, pesa mais e vale mais.','Se a bola disparar para baixo, ele cai, ela desce até o último calço e perde um pedaço. Não existe fim de jogo.','Deu errado? Ele sorri, e o sorriso devolve fôlego (até três vezes por trecho).','Estrelas: chegar; cair no máximo duas vezes; cumprir o capricho da fase.','No teclado: espaço empurra, C calça, P pausa.'].forEach(t=>l.append(el('li',null,t)));
 c.append(l);bt(c,'Entendi',volta,'forte')})}
/* sorrir de verdade: só liga se a pessoa aceitar */
function convite(c){const d=el('div');c.append(d);
 d.append(el('p',{className:'sub'},'😊 Quer sorrir de verdade? No tombo e no final, o seu sorriso ajuda o besouro. A câmera só liga nessas horas e a imagem não sai do aparelho.'));
 bt(d,'Jogar com o meu sorriso',async()=>{d.textContent='Pedindo a câmera…';try{await SORRISO.permitir();OPC.camera=true;d.textContent='Câmera liberada. Sorria quando ela aparecer.'}catch(e){OPC.camera=false;d.textContent='Não deu para usar a câmera. O botão continua valendo.'}salvaOpc()});
 bt(d,'Sem câmera',()=>{OPC.camera=false;salvaOpc();d.remove()})}
/* o sorriso reconhecido pela câmera */
function sorriuDeVerdade(){if(!G)return;
 if(G.estado==='topo'){toqueTopo();return}
 G.riu=1;fx('gargalhada',1);vibra(40);sorri(1);
 if(G.estado==='levanta'){G.folego=1;G.ofegante=false;aviso('Gargalhada! Ele levanta com todo o fôlego.')}}
function opcoes(volta){tela(c=>{c.append(el('h2',null,'Opções'));
 const linha=(t,i)=>{const l=el('label',{className:'op'});l.append(el('span',null,t),i);c.append(l)};
 for(const[k,t]of[['musica','Música'],['efeitos','Efeitos'],['vozes','Vozes']]){const i=el('input',{type:'range',min:0,max:100,value:Math.round(OPC[k]*100)});i.oninput=()=>{OPC[k]=i.value/100;salvaOpc()};linha(t,i)}
 if(window.SORRISO?.suporta()){const i=el('input',{type:'checkbox',checked:OPC.camera===true});i.onchange=async()=>{if(i.checked){try{await SORRISO.permitir();OPC.camera=true}catch(e){OPC.camera=false;i.checked=false}}else OPC.camera=false;salvaOpc()};linha('Sorrir de verdade (câmera)',i)}
 for(const[k,t]of[['calmo','Menos tremores, clarões e partículas'],['alternar','Empurrar com um toque (sem segurar)'],['vibra','Vibração'],['dicas','Balões de dica']]){const i=el('input',{type:'checkbox',checked:!!OPC[k]});i.onchange=()=>{OPC[k]=i.checked;solta();salvaOpc()};linha(t,i)}
 bt(c,'Pronto',volta,'forte')})}
function creditos(volta){tela(c=>{c.append(el('h2',null,'Créditos'),el('p',null,'Sísifo: a oferenda · Pisca Games'),
 el('p',null,'O Glorioso Bosta: marionete do dono do jogo, a partir de foto real.'),el('p',{className:'sub'},'Autoria do boneco: crédito pendente (ainda não informado).'),
 el('p',{className:'sub'},'Arte dos personagens, objetos e cenários em papel machê feita para o jogo.'),
 el('p',{className:'sub'},'Narração: voz sintética Piper pt_BR "cadu" (conjunto de dados CC0). Detalhes em sisifo/som/CREDITS.md.'),
 el('p',{className:'sub'},'Frases com autor e obra no começo de cada fase; algumas são traduções livres ou adaptações, indicadas ali.'),
 el('p',{className:'sub'},'"O homem está condenado a ser livre." Sartre'));
 bt(c,'Voltar',volta,'forte')})}

/* ---------- desenho ---------- */
const chaoY=()=>Math.min(H*(W>H?.7:.62),H-chaoCtl-U*.5);
const sx=x=>(x-G.camX)*U+W*(W>H?.5:.65),sy=v=>-(v-G.camY)*U+chaoY()+(G.desce||0);
function spr(nome,x,y,{alt:a,larg,rot=0,sq=1,flip=false,alfa=1}={}){const s=SPR[nome];if(!s)return;
 const k=a?a/s.h:larg/s.w;ctx.save();ctx.translate(x,y);if(rot)ctx.rotate(rot);if(flip||sq!==1)ctx.scale((flip?-1:1)*(2-sq),sq);ctx.globalAlpha*=alfa;ctx.drawImage(s.img,-s.ax*k,-s.ay*k,s.w*k,s.h*k);ctx.restore()}
function elipse(x,y,rx,ry,cor){ctx.fillStyle=cor;ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,TAU);ctx.fill()}
function fio(x1,y1,x2,y2,al=.45){ctx.strokeStyle=`rgba(232,244,218,${al})`;ctx.lineWidth=1.3;ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke()}
function placa(x,y,t,cor='#f4e4c9'){ctx.save();ctx.font='700 12.5px system-ui';const w=ctx.measureText(t).width+14;ctx.fillStyle='#1a1020e6';ctx.beginPath();ctx.roundRect?ctx.roundRect(x-w/2,y-11,w,22,11):ctx.rect(x-w/2,y-11,w,22);ctx.fill();ctx.fillStyle=cor;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(t,x,y+1);ctx.restore()}
function fundo(){
 ctx.fillStyle='#2b2140';ctx.fillRect(0,0,W,H);
 const i=cen.fundo;if(i){const fim=chaoY()+U*1.6,k=Math.max(fim/i.height,W*1.12/i.width),w=i.width*k,dx=-clamp(G.camX/(G.L+8),0,1)*(w-W);ctx.drawImage(i,dx,fim-i.height*k,w,i.height*k)}}
function decor(){const els=cen.els;if(!els||!els.length)return;
 for(let i=0,x=4.5;x<G.L+9;i++,x+=5.5+(i*7%3)){const nome=els[i%els.length],s=SPR[nome];if(!s)continue;const X=sx(x);if(X<-3*U||X>W+3*U)continue;
  spr(nome,X,sy(alt(x))+U*.1,{alt:s.h/240*U*1.9,alfa:.92})}}
function caminho(){const x0=G.camX-W/U,x1=G.camX+W/U;ctx.beginPath();ctx.moveTo(sx(x0),sy(alt(x0)));for(const q of G.pts)if(q[0]>x0&&q[0]<x1)ctx.lineTo(sx(q[0]),sy(q[1]));ctx.lineTo(sx(x1),sy(alt(x1)));return[x0,x1]}
function chao(){const[x0,x1]=caminho();ctx.lineTo(sx(x1),H+60);ctx.lineTo(sx(x0),H+60);ctx.closePath();
 if(cen.chao&&!padraoChao)padraoChao=ctx.createPattern(cen.chao,'repeat');
 if(padraoChao){const k=U*3.2/256;padraoChao.setTransform(new DOMMatrix([k,0,0,k,sx(0),sy(0)]));ctx.fillStyle=padraoChao}else ctx.fillStyle='#6d4628';
 ctx.fill();const s=ctx.createLinearGradient(0,chaoY(),0,H);s.addColorStop(0,'rgba(12,2,22,0)');s.addColorStop(1,'rgba(12,2,22,.6)');ctx.fillStyle=s;ctx.fill();
 caminho();ctx.lineJoin='round';ctx.strokeStyle='#241208';ctx.lineWidth=U*.13;ctx.stroke();ctx.save();ctx.translate(0,-U*.05);caminho();ctx.strokeStyle='#e0c48a';ctx.lineWidth=2;ctx.stroke();ctx.restore()}
const COMIDA={vaca:['esterco_vaca',{larg:1.25}],cavalo:['esterco_cavalo',{larg:.9}],capivara:['esterco_capivara',{larg:.75}],folha:['folha',{larg:.75}],semente:['semente',{alt:.55}]};
function comidaNoChao(){for(const c of G.coisas){if(G.feitos[c.id])continue;const X=sx(c.x);if(X<-2*U||X>W+2*U)continue;const[n,d]=COMIDA[c.tipo];
  spr(n,X,sy(alt(c.x))+(c.tipo==='semente'||c.tipo==='folha'?-U*.12:3),{larg:d.larg&&d.larg*U,alt:d.alt&&d.alt*U,rot:-ang(c.x),sq:1+Math.sin(T*3+c.x)*.03})}}
/* besouro: a pata de trás (ponto "pata" do atlas) encosta na superfície da bola */
function besouroEm(nome,X,Y,escala,{rot=0,flip=false,sq=1}={}){const s=SPR[nome];if(!s)return;const m=ATLAS[nome]||{};
 if(m.fios){const c=Math.cos(rot),n=Math.sin(rot);for(const[px,py]of m.fios){const dx=(px-s.ax)*escala*(flip?-1:1),dy=(py-s.ay)*escala,x=X+dx*c-dy*n,y=Y+dx*n+dy*c;fio(x,0,x,y,.3)}}
 spr(nome,X,Y,{alt:s.h*escala,rot,flip,sq})}
function atores(){
 const r=raio(),R=r*U*VIS,bx=sx(G.x),base=sy(alt(G.x)),a=ang(G.x);
 const pulo=(G.pulo>0?Math.sin(G.pulo/.45*Math.PI)*U*.6:0)+(G.alto||0)*U+(G.batida>0?Math.abs(Math.sin(G.batida*12))*U*.06:0),cy=base-R/Math.cos(a)-pulo;
 if(G.marcaCalco!=null&&G.estado!=='topo'){const x=G.marcaCalco-raioDe(G.vol)*.72;spr('pedra',sx(x),sy(alt(x))+4,{larg:U*.46,rot:-ang(x)})}
 const semBola=G.n===20&&G.estado!=='jogo'&&['monte','boneco','arroto','camus','cortina'].includes(G.fase);
 if(!semBola){spr('sombra_contato',bx,base+2,{larg:R*2.3,rot:-a});
  if(!P.bola(G,h,bx,cy,R))spr('bola_1',bx,cy,{larg:R*2.08,rot:G.rot});
  P.aro(G,h,bx,cy,R)}
 /* besouro */
 if(!semBola&&P.besouro(G,h,bx,base,R,a))return;
 const emp=empurrando()&&G.estado==='jogo'&&!G.calcado;
 const K=U*2.45/400,quadro=(p,n,t)=>p+'_'+((t|0)%n),bz=i=>'bz_'+String(i%16).padStart(2,'0');
 let esc=K,nome,rot=-a,flip=false,sq=1,x,dh=0;
 const ri=()=>G.riso>=3?quadro('besouro_gargalha',4,T*10):G.risoT>1.6?'besouro_sorri_0':'besouro_sorri_1';
 if(emp&&!G.F.aperta){nome=bz((T*(4+Math.abs(G.v)*6)*16/6)|0);sq=1-.035*Math.abs(Math.sin(T*8))}
 else if(G.n===1&&G.st.resta>0&&G.estado==='jogo')nome=bz(G.st.passos*5);
 else if(G.risoT>0)nome=ri(),sq=1+Math.sin(T*16)*.035;
 else if(G.ofegante||G.folego<.3)nome=quadro('besouro_ofega',4,T*6);
 else if(emp)nome=bz((T*16)|0);
 else nome=(G.riso>1||SAVE.sorriso>=12)&&G.calcado?(SAVE.sorriso>=30?quadro('besouro_gargalha',4,T*10):'besouro_sorri_1'):'besouro_calca',sq=1+Math.sin(T*2.2)*.018;
 const h0=(393-240)*K,dxBola=Math.sqrt(Math.max((.35*R)**2,R*R-(h0-R)**2)),pataX=(500-300)*K*.97;
 let X=bx-dxBola-pataX,Y=null;x=G.camX+(X-sx(G.camX))/U;
 if(G.estado==='danca'){const k=Math.min(1,G.t*3);nome=quadro('besouro_danca',8,G.t*9);x=G.x;Y=lerp(sy(alt(x)),cy-R*.8-Math.abs(Math.sin(G.t*9))*U*.15,k);X=lerp(X,bx,k);rot=Math.sin(G.t*6)*.1}
 else if(G.estado==='tombo'){nome=quadro('besouro_cai',2,G.t*8);x=Math.max(1,G.alvo-r*VIS-.8,G.caiuDe-r*VIS-.8-G.t*1.6);X=sx(x);rot=-a-G.t*7;dh=Math.abs(Math.sin(G.t*7))*.5}
 else if(G.estado==='levanta'){nome=ri();sq=1+Math.sin(G.t*14)*.05}
 else if(G.estado==='topo'&&(G.fase==='rola'||G.fase==='sorri')){x=G.topoX-r-.9;X=sx(x);rot=-ang(x);nome=G.fase==='sorri'?ri():'besouro_calca';if(G.fase==='sorri')sq=1+Math.sin(G.t*16)*.05}
 else if(G.estado!=='jogo'&&G.n===20&&G.fase&&G.fase!=='mede'){x=G.topoX-1.6;X=sx(x);rot=0;
   const come=G.fase==='bola'||G.fase==='boneco';const cresce=G.fase==='boneco'?1.25+G.mord*.22:G.fase==='bola'?1+(G.mord||0)*.07:['arroto','camus','cortina'].includes(G.fase)?2.2:1;
   esc*=cresce;if(come){nome=G.t<.6&&G.mord>0?'besouro_come_'+(1+Math.min(4,G.t/.12|0)):'besouro_come_0';if(G.fase==='boneco')X=sx(G.topoX-.4)}
   else if(cresce>2){nome=quadro('besouro_cheio',2,T*1.2);X=sx(G.topoX+.6);sq=1+(G.arrotou&&G.t<1.8&&G.fase==='arroto'?Math.sin(G.t*30)*.06:Math.sin(T*3)*.02)}else{nome=G.risoT>0?'besouro_sorri_1':'besouro_calca'}}
 if(G.abaixa&&G.n===19)sq*=.78;
 if(Y==null)Y=sy(alt(x)+dh)+4;
 spr('sombra_contato',X,sy(alt(x))+3,{larg:U*1.6*esc*390/(U*1.95),rot:-ang(x),alfa:G.estado==='danca'?.3:1});
 const sb=SPR[nome];if(sb){esc=Math.min(esc,Math.max(U*1.4/400,(Y-tetoCena())/sb.ay));if(G.estado!=='tombo')X=clamp(X,margemE()+sb.ax*esc*.8,W-margemD()-(sb.w-sb.ax)*esc*.6)}
 if(G.estado==='tombo'){const d=150*esc;besouroEm(nome,X-Math.sin(rot)*d,Y-d+Math.cos(rot)*d,esc,{rot,flip,sq})}else besouroEm(nome,X,Y,esc,{rot,flip,sq});
 if((G.ofegante||G.folego<.3)&&G.estado==='jogo')for(let i=0;i<3;i++){const t=(T*1.4+i/3)%1;spr('migalhas',X-U*.6-t*U*.3*(i-1),Y-U*1.3-U*.4*Math.sin(t*3),{larg:U*.2,alfa:(1-t)*.7})}}
function topo(){
 if(G.estado!=='topo'&&G.estado!=='fim')return;if(G.topoX==null)return;
 const tx=G.topoX,h0=alt(tx+2.5);
 for(const d of[.9,4.6]){const X=sx(tx+d),Y=sy(alt(tx+d));spr('vela',X,Y+4,{alt:U*1.1});const g=ctx.createRadialGradient(X,Y-U,0,X,Y-U,U);g.addColorStop(0,`rgba(255,180,70,${.26+.05*Math.sin(T*11+d)})`);g.addColorStop(1,'rgba(255,180,70,0)');ctx.fillStyle=g;ctx.fillRect(X-U,Y-U*2,U*2,U*2)}
 const fin=G.n===20;
 if(fin&&['arroto','camus','cortina'].includes(G.fase))return;
 const alt_=Math.min(U*(fin?5:4.3),H*(fin?.48:.42),Math.max(U*2,sy(h0+.35)-tetoCena()));
 let gx=tx+(W>H?2.9:1.7),gy=h0+.35+alt_/U*.5+Math.sin(T*1.1)*.1,rot=Math.sin(T*.7)*.03;
 const fios=G.fios||0;
 if(fin){if(['queda','monte','bola','boneco'].includes(G.fase)){const q=G.fase==='queda'?Math.min(1,G.t*G.t):1;gy=lerp(gy,h0+alt_/U*.36,q);if(G.fase!=='boneco')rot=q*.18;gx=lerp(gx,tx+(W>H?1.8:1.1),q)}else rot+=fios*.05*(fios%2?1:-1)}
 if(!fin&&G.fase==='fala'){const k=Math.sin(Math.min(1,G.t/2.4)*Math.PI);if(G.jeito==='cheira'){gx-=k*.9;gy-=k*.8;rot-=k*.25}else if(G.jeito==='pesa'){gy-=Math.abs(Math.sin(G.t*5))*.3*k}else rot+=Math.sin(G.t*18)*.12*k}
 const X=Math.min(sx(gx),W-margemD()-alt_*.28),Y=sy(gy);
 /* fundo escuro e luz por trás, para o boneco se destacar sem mudar a foto */
 const g=ctx.createRadialGradient(X,Y,0,X,Y,alt_*.72);g.addColorStop(0,`rgba(12,4,26,${fin?.82:.6})`);g.addColorStop(.62,`rgba(12,4,26,${fin?.66:.45})`);g.addColorStop(1,'rgba(12,4,26,0)');ctx.fillStyle=g;ctx.fillRect(X-alt_,Y-alt_,alt_*2,alt_*2);
 const k=alt_/689,ganchos=ATLAS.glorioso?.fios||[];
 if(!fin||['mede','solta','fios'].includes(G.fase))ganchos.forEach(([px,py],i)=>{const x=X+(px-180)*k,y=Y+(py-345)*k;
  if(i<fios)spr('fio_arrebentado',x+Math.sin(T*5+i)*5,0,{alt:U*(1.2+i*.15),rot:Math.sin(T*4+i)*.15});else fio(x,0,x,y,.9)});
 if(fios<FIOS)spr('cruzeta',X,U*.9,{larg:alt_*.55});
 let nome='glorioso';
 if(fin&&G.fase==='boneco'&&G.mord)nome='glorioso_mordido_'+Math.min(2,G.mord-1);
 ctx.save();ctx.shadowColor='rgba(255,214,140,.95)';ctx.shadowBlur=(fin?22:14)*DPR;spr(nome,X,Y,{alt:alt_,rot});ctx.restore();
 if(!fin&&(G.fase==='fala'||G.fase==='rola')&&G.jeito){const t={cheira:P.FALAS.cheira,pesa:P.FALAS.pesa,molhada:P.FALAS.molhada}[G.jeito];placa(Math.min(W-105,X-alt_*.3),Math.max(W>H?70:H*.3,Y-alt_*.55),t)}
 if(G.fase==='solta'){const t=Math.min(1,G.t/1.2);spr('migalhas',X,Y+alt_*.4+t*U,{larg:U*1.2,alfa:1-t})}}
function penumbra(){
 if(!['jogo','tombo','levanta','danca'].includes(G.estado))return;
 const danca=G.estado==='danca',tras=danca&&G.F.olhaTras;
 G.vis=lerp(G.vis,danca&&!tras?30:G.F.vis,.08);
 const x=sx(G.x+raio()+G.vis);if(x>=W)return;
 const larg=U*1.6,g=ctx.createLinearGradient(x,0,x+larg,0);g.addColorStop(0,'rgba(10,5,24,0)');g.addColorStop(1,'rgba(10,5,24,.93)');ctx.fillStyle=g;ctx.fillRect(x,0,W-x+2,H)}
function ambiente(dt){
 if(G.chuvaN&&G.estado!=='topo'){const n=(G.chuvaN===2?110:35)*(OPC.calmo?.4:1);if(G.chuvaN===2){ctx.fillStyle='rgba(20,30,55,.2)';ctx.fillRect(0,0,W,H)}
  ctx.strokeStyle='rgba(190,220,255,.55)';ctx.lineWidth=1.3;ctx.beginPath();for(let i=0;i<n;i++){const x=(i*97.3+T*180)%(W+60)-30,y=(i*53.7+T*(620+i%5*40))%H;ctx.moveTo(x,y);ctx.lineTo(x-4,y+14)}ctx.stroke()}
 if(G.ventando)for(let i=0;i<16;i++){const x=W-((T*420+i*137)%(W+80)),y=(i*71)%(H*.75)+Math.sin(T*5+i)*14;spr('folha',x,y,{larg:14+i%3*5,rot:T*6+i})}
 for(let i=G.part.length-1;i>=0;i--){const p=G.part[i];p.t-=dt;if(p.t<=0){G.part.splice(i,1);continue}p.vh-=p.g*dt;p.x+=p.vx*dt;p.h+=p.vh*dt;
  ctx.globalAlpha=Math.min(1,p.t*2);if(p.txt){ctx.font='800 17px system-ui';ctx.textAlign='center';ctx.lineWidth=4;ctx.strokeStyle='#1a1020';ctx.strokeText(p.txt,sx(p.x),sy(p.h));ctx.fillStyle='#f6d575';ctx.fillText(p.txt,sx(p.x),sy(p.h));ctx.textAlign='left'}else spr(p.cor==='#7fb85a'?'folha':'esterco_capivara',sx(p.x),sy(p.h),{larg:p.r*U*3,rot:p.x*7});ctx.globalAlpha=1}
 if(G.part.length>150)G.part.splice(0,G.part.length-150);
 if(G.clarao>0){G.clarao-=dt;ctx.fillStyle=`rgba(235,240,255,${clamp(G.clarao,0,.7)})`;ctx.fillRect(0,0,W,H)}}
function cortinas(dt){
 G.cortina=Math.max(0,(G.cortina||0)-dt*.9);let q=G.estado==='cartaz'||modo==='menu'?1:G.cortina;
 if(G.estado==='topo'&&G.fase==='cortina')q=Math.min(1,G.t/2);else if(G.estado==='fim'&&G.n===20)q=1;
 if(q<.01&&W<H&&P.IMG.palco&&G.n!==20){ctx.drawImage(P.IMG.palco,0,0,W,H);return}
 const s=SPR.cortina_lado,min=Math.max(14,W*.045),larg=min+(W*.52-min)*q*q;
 if(s){ctx.drawImage(s.img,0,0,185,760,0,0,larg,H);ctx.save();ctx.translate(W,0);ctx.scale(-1,1);ctx.drawImage(s.img,0,0,185,760,0,0,larg,H);ctx.restore()}
 const t=SPR.cortina_topo;if(t){const a=Math.max(22,Math.min(44,W*.11));ctx.drawImage(t.img,0,0,1280,100,0,0,W,a)}
 if(G.n===20&&SPR.plateia&&(G.estado==='topo'||G.estado==='fim')){const a=Math.max(46,W*150/1280);spr('plateia',W/2,H+a*.2+(G.arrotou&&G.fase==='arroto'?-Math.abs(Math.sin(T*14))*8:0),{alt:a*1.2})}}
function monte(){if(G.estado!=='topo'||G.fase!=='monte')return;const base=sy(alt(G.x));
 G.voltam.forEach((b,i)=>{const k=clamp((G.t-i*.6)/1.1,0,1),d=clamp(b.cm/55,.7,1.4)*U*1.6,dest=sx(G.topoX-.2)+((i%3)-.5)*d*.6,X=lerp(-d,dest,k*(2-k)),Y=base-d/2-Math.floor(i/3)*d*.6-Math.abs(Math.sin(k*9))*(1-k)*U;
  if(k>0){ctx.save();ctx.translate(X,Y);ctx.rotate(k*9);const im=P.IMG['bola_'+String(i*5%24).padStart(2,'0')];if(im)ctx.drawImage(im,-d*.56,-d*.56,d*1.13,d*1.13);ctx.restore();if(k>.95)placa(X,Y,b.cm+' cm')}})}
function medeTopo(){if(G.estado!=='topo'||G.fase!=='mede')return;const k=Math.min(1,G.t/1.6),R=raio()*U,x=sx(G.x),y=sy(alt(G.x))-R*2-U*.5;
 ctx.save();ctx.strokeStyle='#f6d575';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(x-R,y);ctx.lineTo(x-R+2*R*k,y);ctx.moveTo(x-R,y-7);ctx.lineTo(x-R,y+7);ctx.moveTo(x-R+2*R*k,y-7);ctx.lineTo(x-R+2*R*k,y+7);ctx.stroke();
 ctx.font='800 24px system-ui';ctx.textAlign='center';ctx.lineWidth=5;ctx.strokeStyle='#1a1020';const t=Math.round(G.cm*k)+' cm';ctx.strokeText(t,x,y-20);ctx.fillStyle='#fff';ctx.fillText(t,x,y-20);
 if(G.t>1.6){const e='★'.repeat(G.estrelas)+'☆'.repeat(3-G.estrelas);ctx.strokeText(e,x,y-50);ctx.fillStyle='#f6d575';ctx.fillText(e,x,y-50)}ctx.restore()}
function desenha(dt){
 ctx.setTransform(DPR,0,0,DPR,0,0);
 const R=raio()*U*VIS,base0=W*(W>H?.5:.65),poe=(x,S)=>x+(base0-S)/U; /* poe: x do mundo na coluna S da tela */
 const S=W>H?Math.min(Math.max(W*.5,margemE()+R+U*2.8),W-margemD()-R):Math.min(W/2+U*1.35,W-margemD()-R+4);
 let ax=poe(G.x,S),ah=alt(G.x),vel=.14;
 let desce=0;if(G.estado==='danca')desce=clamp(tetoCena()-(chaoY()-R*1.8-U*1.75),0,Math.max(0,H-30-chaoY()));G.desce=lerp(G.desce||0,desce,.15);
 if(G.estado==='danca'){const frente=!G.F.olhaTras&&G.t<=2.6;ax=poe(G.x,frente?Math.max(margemE()+R+U*1.2,W*(W>H?.22:.26)):Math.min(W-margemD()-R-U*.5,W*.74));ah=alt(G.x+(frente?1.5:-1.5));vel=.08}
 else if(G.estado==='tombo'){ax=poe(G.x,Math.min(W*.62,W-margemD()-R));vel=.35}
 else if(G.F.camera&&G.estado==='jogo'){ax=G.x+G.F.camera(G);ah=alt(G.x);vel=.06}
 else if(G.estado==='topo'||(G.estado==='fim'&&G.topoX!=null)){ax=poe(G.topoX,W*(W>H?.45:.56));ah=alt(G.topoX)+.5;vel=.09}
 const kv=1-Math.pow(1-vel,Math.min(6,(dt||1/60)*60));G.camX=lerp(G.camX,ax,kv);G.camY=lerp(G.camY,ah,kv);
 ctx.save();if(G.tremor>0){G.tremor-=dt;ctx.translate((Math.random()-.5)*G.tremor*18,(Math.random()-.5)*G.tremor*18)}
 const sn=Math.sin(ang(G.x)),zk=G.estado==='jogo'&&!OPC.calmo?1+clamp((sn-.1)*.9,0,.14)+(G.zoomPulso>0?G.zoomPulso*.2:0):1;G.zoomPulso=Math.max(0,(G.zoomPulso||0)-dt);G.zoom=lerp(G.zoom||1,zk,.05);
 const zx=sx(G.x)-U*1.3,zy=sy(alt(G.x));ctx.translate(zx,zy);ctx.scale(G.zoom,G.zoom);ctx.translate(-zx,-zy);
 if(!OPC.calmo&&G.estado==='jogo'&&G.folego<.3)ctx.translate(0,Math.sin(T*9)*2.5);
 if(!P.fundo(G,h,chaoY()+(G.desce||0)))fundo();decor();if(!P.chao(G,h))chao();P.subsolo(G,h);P.rastro(G,h);topo();comidaNoChao();
 G.F.mundo?.(G,h);atores();
 if(G.estado!=='topo'&&G.estado!=='fim')G.F.frente?.(G,h);
 P.frenteCena(G,h);P.efeito(G,h);ambiente(dt);penumbra();ctx.restore();if(G.estado!=='topo'&&G.estado!=='fim'&&G.estado!=='cartaz'&&modo==='jogo'){P.glorioso(G,h,dt);P.numero(G,h)}else P.limpa();monte();cortinas(dt);medeTopo()}
/* o que fazer agora aparece no próprio botão: verde = toque */
let momento='',passoGuia=0,guiaT=0;
function agora(){if(G.estado==='tombo')return!G.riu&&G.anel>.55&&G.anel<1?'rir':'';if(G.estado!=='jogo'||G.calcado&&G.n!==14)return'';
 if(G.n===1)return G.st.u>.45&&G.st.u<.95&&G.st.patina<=0?'passo':'';
 if(G.n===14&&G.ovo>=0&&G.janela)return'ovo';
 return!G.F.aperta&&empurrando()&&P.noTempo(G.bal||0)&&!(G.arrancos>5)?'arranco':''}
function botoes(){momento=agora();bEmp.classList.toggle('agora',!!momento&&momento!=='rir');bCal.classList.toggle('agora',momento==='rir');
 const anel=G.estado==='jogo'&&G.n===1&&!G.calcado&&G.st.u<.95;bEmp.classList.toggle('anel',anel);
 if(anel)bEmp.style.setProperty('--k',(1+.4*(1-clamp(G.st.u/.6,0,1))).toFixed(3));
 rotBotoes();guia()}
function rotBotoes(){if(momento==='rir')bCal.querySelector('small').textContent='TOQUE!';
 else if(momento)bEmp.querySelector('small').textContent=momento==='arranco'?'solte e toque!':'TOQUE!'}
/* primeira fase: uma instrução de cada vez, em cima dos botões */
function guia(){const d=$('#guia'),ativo=G.n===1&&G.estado==='jogo'&&!SAVE.fases[1];
 bEmp.classList.toggle('chama',ativo&&passoGuia===0);bCal.classList.toggle('chama',ativo&&passoGuia===1);
 if(!ativo){d.hidden=true;return}
 if(passoGuia===0&&G.x>6){passoGuia=1;guiaT=G.tempo}
 else if(passoGuia===1&&(G.calcado||G.tempo-guiaT>9)){passoGuia=2;guiaT=G.tempo}
 else if(passoGuia===2&&(G.st.seg>=2||G.tempo-guiaT>12))passoGuia=3;
 const t=['👇 SEGURE o botão EMPURRAR para subir','Agora toque CALÇAR para travar a bola e descansar 👇','Quando o EMPURRAR ficar VERDE, toque de novo: passo maior',''][passoGuia];
 if(d.textContent!==t)d.textContent=t;d.hidden=!t||!$('#aviso').hidden}
let hudT=0;
function hud(dt){
 $('#placa').hidden=G.estado==='topo'&&G.fase!=='mede';
 botoes();
 if(avisoT>0){avisoT-=dt;if(avisoT<=0)$('#aviso').hidden=true}
 if(G.dicaT>0){G.dicaT-=dt;if(G.dicaT<=0)$('#dica').hidden=true}
 hudT+=dt;if(hudT<.08)return;hudT=0;
 $('#cm').textContent=G.n===20&&G.estado==='topo'?'O banquete':'Oferenda '+cmDe(G.vol)+' cm';
 const b=$('#folego');b.firstChild.style.transform='scaleX('+G.folego.toFixed(3)+')';b.classList.toggle('pouco',G.folego<.3);b.setAttribute('aria-valuenow',Math.round(G.folego*100));
 $('#info').textContent='Fase '+G.n+' · sorriso '+(SAVE.sorriso||0)+' · '+relogio(G.tempo)+(G.F.semFim?'':' · subida '+Math.round(clamp(G.x/G.L,0,1)*100)+'%');
 const m=G.F.medidor?.(G),d=$('#medidor');d.hidden=!m;
 if(m){if(d.dataset.t!==m.texto||(m.ponteiro!=null)!==!!d.querySelector('.escala')){d.dataset.t=m.texto;d.textContent=m.texto;if(m.ponteiro!=null){const e=el('div',{className:'escala'});e.append(el('b'));d.append(e)}}
  if(m.ponteiro!=null&&d.querySelector('b'))d.querySelector('b').style.left=clamp(m.ponteiro*100,0,100)+'%'}
 if(G.estado!=='topo'){bEmp.querySelector('small').textContent=G.n===14&&G.ovo>=0&&G.calcado?'no verde':'segure';
  bCal.querySelector('small').textContent=G.n===4&&G.st.desce?'frear':G.n===7?'segure: plantar':G.n===12?'bater (eco)':G.n===14?'segure: céu':G.n===17?'segure: olhar atrás':G.n===19?'segure: abaixar':G.calcado&&G.x>3?'travada ✓':'travar a bola';
  rotBotoes()}
 else bEmp.querySelector('small').textContent='';
 /* sons contínuos: pede de novo enquanto durarem */
 const j=G.estado==='jogo';
 som('esforco',j&&empurrando()&&!G.calcado?clamp(.3+Math.sin(ang(G.x))*2+(1-G.folego)*.4,0,1):0);
 if((j||G.estado==='tombo')&&!G.calcado&&Math.abs(G.v)>.12)fx('rola',clamp(Math.abs(G.v)/2,.15,1));
 if(j&&G.chuvaN===2)fx('chuva',.8);
 if(j&&G.ventando)fx('vento',1)}

/* ---------- laço: passo fixo ---------- */
let antes=0,acum=0,qn=0,qs=0,qp=0,auto=true;
function um(){if(G.estado==='topo')cena();else if(G.estado!=='fim'&&G.estado!=='cartaz')passo()}
function quadro(t){requestAnimationFrame(quadro);
 const dt=Math.min(.1,(t-antes)/1000||0);antes=t;if(!G)return;
 if(dt){qn++;qs+=dt;qp=Math.max(qp,dt)}
 if(pausado)return;T+=dt;
 if(modo==='jogo'){if(auto){acum+=dt;let n=0;while(acum>=DT&&n++<6){um();acum-=DT}if(acum>DT)acum=0}hud(dt);
  if(empurrando()&&G.estado==='jogo'&&!G.calcado&&Math.abs(G.v)>.2&&Math.random()<.2)poeira(G.x-raio()-.4,1,'#b08a60')}
 desenha(dt)}
mede();som('init');
tela(c=>c.append(el('h2',null,'Armando o palco…')),'titulo');
window.SORRISO?.ligar({sorriu:sorriuDeVerdade,falhou:m=>aviso(m,3),
 querer:()=>OPC.camera===true&&modo==='jogo'&&!pausado&&!!G&&(((G.estado==='tombo'||G.estado==='levanta')&&G.riu!==1)||(G.estado==='topo'&&G.n===20&&(G.fase==='solta'||G.fase==='fios')))});
Promise.race([pronta,new Promise(ok=>setTimeout(ok,8000))]).then(()=>{menu();requestAnimationFrame(quadro)});
/* acesso para os testes automáticos */
window.__sisifo={reverFinal,get G(){return G},get modo(){return modo},SAVE,OPC,SPR,F,jogar,menu,calcar,apertouEmp,aperta,passos(n){for(let i=0;i<n;i++)um()},manual(v){auto=!v},
 quadros:()=>({n:qn,media:qs/qn,pior:qp}),zera(){qn=qs=qp=0}};
})();
