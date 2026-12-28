/* Camada nova do jogo completo: arte v2, cenários, falas curtas do Glorioso, fases 1 e 9.
   Textos novos do Glorioso: FALAS (espelhados em v2/prova-falas.md). Sprites trocáveis: arte/v2/skin.json. */
window.PROVA=(()=>{
"use strict";
const FALAS={ini1:'Sobe. Estou com fome.',ini9:'Chuva? Problema seu.',mais:'Mais!',grande:'Pega o grande.',eu:'Eu vi, hein.',
 sono:'…zzz… maior…',cheiro:'Já sinto o cheiro.',exibido:'Exibido.',galinha:'A galinha é minha.',chao:'O brejo não é meu.',
 cheira:'Cheira a pouco.',pesa:'Pesou. Não basta.',molhada:'Veio molhada.',ups:'Ups.'};
const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,TAU=Math.PI*2;
const VIS=1.12; /* a bola é desenhada maior que a da física, para ler no celular */
const {F,GANHO}=window.FASES;

/* ---------- arte nova ---------- */
let SK=null;const IMG={};
const carrega=(async()=>{try{SK=await(await fetch('sisifo/arte/v2/skin.json')).json();
 const nomes=[SK.besouro.pisca,...SK.extras];for(const k of['bola','besouro'])for(let i=0;i<SK[k].quadros;i++)nomes.push(SK[k].prefixo+String(i).padStart(2,'0'));
 nomes.push(...Object.keys(SK.poses));
 await Promise.all(nomes.map(n=>new Promise(ok=>{const i=new Image();i.onload=()=>{IMG[n]=i;ok()};i.onerror=ok;i.src='sisifo/arte/v2/'+n+'.webp'})))}catch(e){}})();

/* ---------- o morro lembra (só neste aparelho) ---------- */
let M={};try{M=JSON.parse(localStorage.getItem('sisifo_morro'))||{}}catch(e){}
const morro=n=>M[n]||(M[n]={calcos:[],perdidas:[],sulcos:[],vezes:0});
const grava=()=>{try{localStorage.setItem('sisifo_morro',JSON.stringify(M))}catch(e){}};

/* ---------- falas do Glorioso ---------- */
let falaT=0;
/* falas cujo áudio passa do tempo padrão do balão (segundos) */
const DUR={"i4":4.47,"i5":2.86,"e6ato3":2.64,"i7":2.7,"i11":2.82,"i14":3.01,"e14chuva":2.88,"i15":3.06,"e20a2":3.37};
function diz(G,k,s=2.6){s=Math.max(s,(DUR[k]||0)+.3);const d=document.querySelector('#gfala');if(!d)return;d.textContent=FALAS[k];d.hidden=false;falaT=s;G.gPuxa=.7;try{window.SOM?.fala?.(k)?.catch?.(()=>{})}catch(e){}(G.ditas||(G.ditas=[])).push(k)}

/* ---------- efeitos das comidas ---------- */
function comeu(G,c,h){G.grudado=G.grudado||[];if(G.grudado.length<18)G.grudado.push({t:c.tipo,a:Math.random()*TAU,d:.35+Math.random()*.55});
 const st=G.st;if(c.tipo==='folha'){if(!st.casca)h.aviso('Folha grudou: casca contra a água e o tombo.',2.4);st.casca=Math.min(3,(st.casca||0)+1)}
 else if(c.tipo==='semente'){st.semente=1;h.aviso('Semente: vai brotar e travar a bola uma vez.',2.6)}
 else if(c.tipo==='capivara'){st.lisa=Math.min(3,(st.lisa||0)+1)}
 else if(c.tipo==='vaca'){h.aviso('Vaca! Vale muito e pesa muito.',2);st.peso=(st.peso||0)+1;diz(G,'mais')}}
const peso=G=>1+(G.st.peso||0)*.04-(G.st.lisa||0)*.03;

/* ---------- arranco: soltar e apertar no tempo do balanço (fases de segurar) ---------- */
const CICLO=1.15,noTempo=u=>u>.62&&u<.95;
function aperta(G,h){if(G.F.aperta||G.calcado||G.estado!=='jogo'){G.bal=0;return}
 const solto=h.T-(G.soltouEm??-9);
 if(solto>.04&&solto<.45&&noTempo(G.bal)){G.arranco=.75;G.v=Math.max(G.v,0)+.55;G.arrancos=(G.arrancos||0)+1;G.seguidos=(G.seguidos||0)+1;h.fx('arranco');h.vibra(25);h.poeira(G.x-h.raio()-.4,9,'#c9a37a');G.zoomPulso=.25;
   G.part.push({x:G.x,h:h.alt(G.x)+2.4,vx:0,vh:.7,g:0,t:.8,txt:'ARRANCO!'});if(G.seguidos===3){G.seguidos=0;h.feito('Três arrancos seguidos!')}G.bal=0}
 else G.seguidos=0}
function passo(G,h,env,emp){
 G.arranco=Math.max(0,(G.arranco||0)-h.DT);
 if(!emp&&G.empAntes)G.soltouEm=h.T;G.empAntes=emp;
 if(!G.F.aperta&&!G.calcado){G.bal=((G.bal||0)+h.DT/CICLO)%1;
  if(G.arranco>0){env.forca*=1.3;env.drain*=.35}}
 env.forca/=peso(G);
 if(G.st.lisa)env.friccao=Math.max(.12,env.friccao-.06*G.st.lisa);
 /* aguentar: parado na ladeira, tremendo */
 G.aguenta=emp&&!G.calcado&&Math.abs(G.v)<.28&&Math.sin(h.ang(G.x))>.08;
 if(G.aguenta&&Math.random()<.04)h.vibra(12);
 /* semente brota */
 if(G.st.semente&&!G.calcado&&G.v<-1.1){G.st.semente=0;G.v=0;G.calcado=true;G.ck=G.x;G.marcaCalco=G.x;G.broto={x:G.x-h.raio()*VIS,t:0};h.fx('calco',1);h.aviso('A semente brotou e segurou a bola!',2.6);diz(G,'ups')}
 if(G.broto)G.broto.t+=h.DT;
 /* sulco */
 const m=morro(G.n),x=Math.round(G.x*2)/2;if(!G.calcado&&G.v>.05){const u=m.sulcos[m.sulcos.length-1];if(u&&x>=u[0]-.5&&x<=u[1]+1)u[1]=Math.max(u[1],x);else{m.sulcos.push([x,x]);if(m.sulcos.length>40)m.sulcos.shift()}}
 /* pedaço caído: dá para recolher */
 for(const p of (G.st.ped||(G.st.ped=[]))||[])if(!p.ok&&G.v>0&&Math.abs(p.x-G.x)<.5){p.ok=1;G.vol+=p.v;h.fx('cresce',.8);h.aviso('Recolheu o pedaço perdido.',1.6)}}

/* ---------- eventos do motor ---------- */
function inicio(G){G.st.ped=[];G.grudado=[];G.ditas=[];G.falasN=0;G.antigo=JSON.parse(JSON.stringify(morro(G.n)));morro(G.n).vezes++;G.gT=1.2}
function calcou(G){const m=morro(G.n);m.calcos.push(+G.x.toFixed(1));if(m.calcos.length>14)m.calcos.shift();grava()}
function caiu(G,h){const m=morro(G.n);m.perdidas.push(+G.x.toFixed(1));if(m.perdidas.length>8)m.perdidas.shift();grava();
 G.riu=0;G.anel=0;diz(G,'eu')}
/* durante o tombo: um toque em CALÇAR quando o anel fecha */
function toqueTombo(G,h){if(G.riu)return;const bom=G.anel>.55&&G.anel<1;G.riu=bom?1:-1;if(bom){h.fx('gargalhada',1);h.vibra(40);h.sorriso(1)}else h.fx('escorrega',.6)}
function chegouChao(G,h){ /* pedaço perdido fica no morro */
 const frac=G.riu===1?.03:G.st.casca?.05:.09;if(G.st.casca)G.st.casca--;
 const antes=G.vol;h.perde(frac,16);const v=antes-G.vol;if(v>0)(G.st.ped||(G.st.ped=[])).push({x:Math.min(G.caiuDe-.3,G.x+1.6),v:v*.85});
 if(G.riu===1){G.folego=1;G.ofegante=false;h.aviso('Gargalhada! A plateia segura a bola.')}}

/* ---------- desenho ---------- */
function tufo(h,nome,X,Y,larg,alfa=1,sqy=1,rot=0){const c=h.ctx;c.save();c.translate(X,Y);c.rotate(rot);c.scale(1,sqy);h.spr(nome,0,0,{larg,alfa});c.restore()}
const hash=i=>{const v=Math.sin(i*127.1)*43758.5453;return v-Math.floor(v)};
/* beirada do caminho: tufos e pedrinhas, para o chão não ser uma linha lisa */
function beirada(G,h){const{U,W}=h;for(let i=Math.floor((G.camX-W/U)/.7);i<=(G.camX+W/U)/.7;i++){const r=hash(i+50),x=i*.7+r*.4;if(r<.3)continue;h.spr(r>.85?'pedra':'esterco_capivara',h.sx(x),h.sy(h.alt(x))+U*(.14+r*.05),{larg:U*(.22+hash(i)*.3),rot:-h.ang(x),alfa:.95})}}
/* corte do morro em camadas: raízes, pedras, bichos; ocupa o terço de baixo */
function subsolo(G,h){const{U,W,H}=h,c=h.ctx;if(temArte(G))return formigas(G,h);beirada(G,h);
 const nomes=['pedra','raiz','esterco_cavalo','pedra','semente','raiz'];
 for(let k=0;k<3;k++){const passoX=2.4+k*.7,par=1-k*.0;const x0=G.camX-W/U,x1=G.camX+W/U;
  for(let i=Math.floor(x0/passoX);i<=x1/passoX;i++){const r=hash(i*3+k),x=i*passoX+r*1.6,n=nomes[(i*5+k*2+600)%6];const Y=h.sy(h.alt(x))+U*(1+k*1.15+r*.5);if(Y>H+U)continue;
   c.save();c.globalAlpha=.55-k*.1;tufo(h,n,h.sx(x),Y,U*(.55+r*.8),1,n==='raiz'?.8:.9,(r-.5)*.8);c.restore()}}
 formigas(G,h)}
function formigas(G,h){const{U,H}=h;
 const fy=U*1.75;for(let i=0;i<6;i++){const x=Math.floor(G.camX/14)*14+((h.T*.35+i*1.1)%14)-4;const Y=h.sy(h.alt(x))+fy;if(Y<H)h.spr('formiga_'+((h.T*8+i|0)%2),h.sx(x),Y,{larg:U*.42,flip:true,alfa:.95,rot:-h.ang(x)})}}
function frenteCena(G,h){const{U,W,H}=h,arte=temArte(G),els=['_a','_b'].map(s=>'cen'+String(G.n).padStart(2,'0')+s);const c=h.ctx;
 const cx=G.camX*1.45;if(!arte)for(let i=Math.floor((cx-W/U)/6.5);i<=(cx+W/U)/6.5;i++){const X=(i*6.5+hash(i)*3-cx)*U+W*.5,n=els[((i%2)+2)%2];
  h.spr(n,X,H+U*.35,{alt:U*(1.7+hash(i+9)*.6),alfa:.6})}
 /* ribalta */
 for(let X=W*.3;X<W*.75;X+=Math.max(70,U*1.6)){h.spr('vela',X,H+U*.25,{alt:U*.95});const g=c.createRadialGradient(X,H-U*.55,0,X,H-U*.55,U*1.2);g.addColorStop(0,`rgba(255,184,80,${.28+.05*Math.sin(h.T*9+X)})`);g.addColorStop(1,'rgba(255,184,80,0)');c.fillStyle=g;c.fillRect(X-U*1.2,H-U*1.8,U*2.4,U*2)}
 const g=c.createLinearGradient(0,H-U*2.6,0,H);g.addColorStop(0,'rgba(255,170,70,0)');g.addColorStop(1,'rgba(255,170,70,.2)');c.fillStyle=g;c.fillRect(0,H-U*2.6,W,U*2.6)}
/* rastro das outras tentativas e o sulco de agora */
function rastro(G,h){const{U}=h,c=h.ctx,a=G.antigo||{sulcos:[],calcos:[],perdidas:[]};
 const linha=(lista,cor,lw)=>{c.strokeStyle=cor;c.lineWidth=lw;c.lineCap='round';for(const[p,q]of lista){if(h.sx(q)<-U||h.sx(p)>h.W+U)continue;c.beginPath();for(let x=p;x<=q+.01;x+=.25){const X=h.sx(x),Y=h.sy(h.alt(x))+U*.09;x===p?c.moveTo(X,Y):c.lineTo(X,Y)}c.stroke()}};
 c.save();c.translate(0,U*.16);c.setLineDash([U*.3,U*.14]);linha(a.sulcos,'#e6c796aa',U*.06);c.restore();linha(morro(G.n).sulcos,'#2a1508dd',U*.13);linha(morro(G.n).sulcos,'#b98a5a88',U*.03);
 for(const x of a.calcos)h.spr('pedra',h.sx(x-.8),h.sy(h.alt(x-.8))+U*.12,{larg:U*.5,rot:-h.ang(x)});
 for(const x of a.perdidas){h.spr('bola_0',h.sx(x),h.sy(h.alt(x))+U*.42,{larg:U*.5,alfa:.75});h.spr('folha',h.sx(x)+U*.15,h.sy(h.alt(x))+U*.3,{larg:U*.3,alfa:.8})}
 for(const p of (G.st.ped||(G.st.ped=[]))||[])if(!p.ok)h.spr('esterco_vaca',h.sx(p.x),h.sy(h.alt(p.x))+4,{larg:U*.75,rot:-h.ang(p.x)})
 if(G.broto){const k=Math.min(1,G.broto.t*3),X=h.sx(G.broto.x),Y=h.sy(h.alt(G.broto.x))+4;h.spr('folha',X,Y-U*.25*k,{larg:U*.6*k,rot:-.9});h.spr('folha',X-U*.2,Y-U*.18*k,{larg:U*.45*k,rot:-2.3});h.spr('raiz',X,Y,{larg:U*.6*k})}}
/* a bola: quadros renderizados + o que grudou */
function bola(G,h,bx,cy,R){if(!SK)return false;const s=SK.bola,i=((Math.floor(G.rot/TAU*s.quadros)%s.quadros)+s.quadros)%s.quadros,im=IMG[s.prefixo+String(i).padStart(2,'0')];if(!im)return false;
 const c=h.ctx,l=2*R*s.w/s.diametro,fundo=G.calcado?.02:.07;
 c.save();c.translate(bx,cy+R*fundo);c.scale(1+(G.aguenta?.02:0),1-(G.batida>0?Math.abs(Math.sin(G.batida*18))*.05:0)-fundo*.4);c.drawImage(im,-l/2,-l/2,l,l);
 for(const g of G.grudado||[]){const a=g.a+G.rot,frente=Math.cos(a*.5+g.a)*.3+.85,X=Math.cos(a)*R*g.d,Y=Math.sin(a)*R*g.d;
  const n=g.t==='folha'?'folha':g.t==='semente'?'semente':'esterco_'+g.t;tufo(h,n,X,Y+R*.1,R*(g.t==='semente'?.22:.55)*frente,1,.85,a)}
 c.restore();
 /* terra na frente: a bola afunda */
 for(let i=-1;i<=1;i++)h.spr('esterco_capivara',bx+i*R*.38,cy+R+R*.1,{larg:R*.45,alfa:.55});
 return true}
/* aro do balanço na própria bola */
function aro(G,h,bx,cy,R){const c=h.ctx;if(G.F.aperta||G.calcado||G.estado!=='jogo')return;const u=G.bal||0,a0=-Math.PI/2+.62*TAU,a1=-Math.PI/2+.95*TAU,a=-Math.PI/2+u*TAU,r=R+9;
 c.lineCap='round';c.lineWidth=7;c.strokeStyle='#1a102088';c.beginPath();c.arc(bx,cy,r,0,TAU);c.stroke();
 c.strokeStyle=noTempo(u)?'#8dff9e':'#8dff9e66';c.beginPath();c.arc(bx,cy,r,a0,a1);c.stroke();
 c.fillStyle=noTempo(u)?'#fff':'#f6d575';c.beginPath();c.arc(bx+Math.cos(a)*r,cy+Math.sin(a)*r,6,0,TAU);c.fill();
 if(noTempo(u)&&!(G.arrancos>2))h.placa(bx,cy-r-16,'solte e aperte!','#8dff9e')}
const quadro=(nome,n,t)=>nome+'_'+(Math.floor(t)%n);
function besouro(G,h,bx,base,R,a){if(!SK)return false;const s=SK.besouro,{U}=h,c=h.ctx;
 const emp=h.empurrando()&&G.estado==='jogo'&&!G.calcado,passando=G.estado==='jogo'&&(G.F.aperta&&G.st.resta>0||G.n===4&&G.st.desce&&Math.abs(G.v)>.1); /* descida: anda de frente, segurando a bola com as patas de trás */
 if(!(emp||passando||G.estado==='jogo'&&G.risoT<=0&&!G.ofegante&&G.folego>=.3))return false;
 let q=4,n;if(emp||passando)q=((Math.floor(G.x*s.quadros/1.1)%s.quadros)+s.quadros)%s.quadros;
 if(G.aguenta)q=(h.T*14|0)%3+6;
 n=s.prefixo+String(q).padStart(2,'0');
 if(!emp&&!passando){if(G.calcado)n=G.riso>1?'besouro_sorri_1':'besouro_calca';else if((h.T%3.4)<.16)n=s.pisca}
 const im=IMG[n];if(!im)return false;
 const k=U*2.45/s.comprimento,alt=(s.ay-s.pata[1])*k,dx=Math.sqrt(Math.max((.35*R)**2,R*R-(alt-R)**2));
 let X=bx-dx*Math.cos(a)-(s.pata[0]-s.ax)*k*.97,x=G.camX+(X-h.sx(G.camX))/U,Y=h.sy(h.alt(x))+5;
 const treme=G.aguenta&&!h.calmo?(Math.random()-.5)*3:0,sq=emp?1-.07*Math.abs(Math.sin(h.T*(G.aguenta?22:8)))-(G.arranco>0?.08:0):1+Math.sin(h.T*2.2)*.018;
 h.spr('sombra_contato',X,Y,{larg:U*2,rot:-h.ang(x)});
 /* fios: esticam com o esforço, frouxos no descanso */
 const tensao=emp?clamp(1.1-G.folego+(G.aguenta?.5:0),.2,1):0;
 const cz=IMG.cruzeta,cw=U*1.9,cX=X+Math.sin(h.T*1.3)*4,cY=Math.max(G.n===9?118:112,Y-U*4.3);
 for(const[i,[px,py]]of s.fios.entries()){const fx=X+(px-s.ax)*k,fy=Y+(py-s.ay)*k*sq,ox=cX+(i-1)*cw*.4;c.strokeStyle=`rgba(232,244,218,${.3+tensao*.55})`;c.lineWidth=1+tensao*1.3;c.beginPath();c.moveTo(ox,cY);c.quadraticCurveTo((ox+fx)/2+(1-tensao)*U*.35+(tensao>.7?Math.sin(h.T*40)*2:0),(cY+fy)/2,fx,fy);c.stroke()}
 if(cz){h.fio(cX,-10,cX,cY,.7);c.drawImage(cz,cX-cw/2,cY-cw*.17,cw,cw*cz.height/cz.width)}
 c.save();c.translate(X+treme,Y);c.rotate(-h.ang(x));c.scale(2-sq,sq*(G.abaixa&&G.n===19?.78:1));c.drawImage(im,-s.ax*k,-s.ay*k,s.w*k,s.h*k);c.restore();
 if(G.ofegante||G.folego<.3||G.aguenta)for(let i=0;i<3;i++){const t=(h.T*1.6+i/3)%1;h.spr('migalhas',X-U*(.7+t*.5),Y-U*(1.3+.3*Math.sin(t*3+i)),{larg:U*.22,alfa:(1-t)*.7})}
 if(emp&&Math.random()<(G.aguenta?.35:.08))h.poeira(x+.1,1,'#b08a60');
 return true}
/* o Glorioso espia do alto, cresce com a subida, puxa um fio, cochila */
function glorioso(G,h,dt){const d=document.querySelector('#gfala');
 if(falaT>0){falaT-=dt;if(falaT<=0)d.hidden=true}
 if(G.estado!=='jogo'&&G.estado!=='tombo'&&G.estado!=='danca'&&G.estado!=='levanta'){d.hidden=true;return}
 const{U,W,H}=h,c=h.ctx,p=clamp(G.x/G.L,0,1);G.gPuxa=Math.max(0,(G.gPuxa||0)-dt);G.gT=(G.gT||0)-dt;
 if(G.estado==='jogo'){if(G.gT<=0&&G.gT>-9&&!(G.dicaT>0)){G.gT=-10;diz(G,G.n===1?'ini1':'ini9')}
  if(p>.3&&!G.g30){G.g30=1;diz(G,'mais')}if(p>.82&&!G.g80){G.g80=1;diz(G,'cheiro')}
  G.parado=h.empurrando()||G.v>.1?0:(G.parado||0)+dt;if(G.parado>7&&!G.dorme){G.dorme=1;diz(G,'sono',3)}if(G.parado<1)G.dorme=0}
 const deit=W>H,a=Math.min(U*(deit?1.7+p*.7:1.75+p*1.15),H*.36),X=deit?W-h.margemD()-a*.38-6:W-h.margemD()-a*.4-4,topo=deit?h.tetoCena()+8:92+h.seg.t,Y=topo+a*.5+(G.dorme?Math.sin(h.T)*6+8:Math.sin(h.T*1.4)*3)-(G.gPuxa>0?Math.sin(G.gPuxa*9)*10:0);
 if(IMG.cruzeta)c.drawImage(IMG.cruzeta,X-a*.3,topo-a*.1,a*.6,a*.22);h.fio(X-a*.16,-5,X-a*.16,Y-a*.2,.7);
 if(G.n>=9)h.spr('fio_arrebentado',X+a*.2,topo-10,{alt:a*.5,rot:Math.sin(h.T*3)*.2});else h.fio(X+a*.14,-5,X+a*.14,Y-a*.2,.7);
 if(G.gPuxa>0&&G.estado==='jogo')h.fio(X-a*.2,Y,h.sx(G.x),h.sy(h.alt(G.x))-h.raio()*U*VIS*2,.55);
 c.save();c.shadowColor='rgba(255,214,140,.9)';c.shadowBlur=12;h.spr('glorioso',X,Y,{alt:a,rot:(G.dorme?.35:Math.sin(h.T*.8)*.06)});c.restore();
 if(G.dorme)h.placa(X-a*.3,Y-a*.45,'z z z');
 d.style.visibility=G.estado==='danca'?'hidden':'';
 if(!d.hidden){d.style.right=Math.max(8,W-X-20)+'px';d.style.top=clamp(Y-a*.2,deit?h.tetoCena()+12:142+h.seg.t,Math.max(130,H-260))+'px';d.style.right=(W-X+a*.3)+'px'}}
/* a queda como número de mamulengo */
function numero(G,h){if(G.estado!=='tombo'&&G.estado!=='levanta')return;const{U,W,H}=h,c=h.ctx;
 G.anel=(G.anel||0)+1/60*1.25;
 const p=Math.min(1,G.t*3);h.spr('plateia',W/2,H-h.ctl-U*.15+U*.8*(1-p)+Math.abs(Math.sin(h.T*11))*-10,{larg:W*1.05});
 h.spr(G.riu===1?quadro('besouro_gargalha',4,h.T*10):'besouro_sorri_1',W*(W>H?.22:.27),H-h.ctl-U*.1-Math.abs(Math.sin(h.T*9))*U*.12,{alt:U*3.2});
 if(G.estado==='tombo'){const X=W*.56,Y=H-h.ctl-U*1.2,k=clamp(G.anel/.8,0,1);
  if(!G.riu){c.lineWidth=5;c.strokeStyle='#fff';c.beginPath();c.arc(X,Y,20,0,TAU);c.stroke();c.strokeStyle=G.anel>.55&&G.anel<1?'#8dff9e':'#f6d575';c.beginPath();c.arc(X,Y,20+42*(1-k),0,TAU);c.stroke();h.placa(X,Y-U*1.05,'CALÇAR no aro: rir','#8dff9e')}
  else h.placa(X,Y,G.riu===1?'HA HA HA!':'quase…','#f6d575')}}

/* ---------- cenário do diretor de arte: céu, três morros em paralaxe e o chão em fatias que seguem a ladeira ---------- */
const CEUS={1:[[0,'#343070'],[.21,'#625092'],[.44,'#be7496'],[.64,'#f8a478'],[.8,'#ffd084'],[1,'#ffd084']],9:[[0,'#242a48'],[.21,'#3a4668'],[.44,'#64788a'],[.64,'#8c9aa0'],[.8,'#a6b0ac'],[1,'#a6b0ac']]};
const PASTA='sisifo/arte/v2/cenarios/';let CENA={fases:{}};const cenas={};
fetch(PASTA+'cenarios.json').then(r=>r.ok?r.json():null).then(j=>{if(j&&j.fases)CENA=j}).catch(()=>{});
/* só a fase atual fica na memória */
function cenario(n){if(n===1||n===9)return IMG['chao_'+n]?{ceu:CEUS[n],sol:n===1?{im:IMG.sol,x:null}:null,nuvem:IMG['nuvem_'+n],longe:IMG['longe_'+n],meio:IMG['meio_'+n],perto:IMG['perto_'+n],chao:IMG['chao_'+n]}:null;
 const e=CENA.fases[String(n).padStart(2,'0')];if(!e)return null;
 if(!cenas[n]){for(const k in cenas)delete cenas[k];const c=cenas[n]={falta:0,ef:e.efeito,ceu:e.ceu.map((cor,i)=>[(e.ceu_paradas||[0,.33,.62])[i],cor])};
  const pega=(arq,f)=>{if(!arq)return;c.falta++;const i=new Image();i.onload=()=>{f(i);c.falta--};i.src=PASTA+arq};
  for(const k of['nuvem','longe','meio','perto','chao','ceu_extra'])pega(e[k],i=>c[k]=i);
  if(e.astro)pega(e.astro.arq,i=>c.sol={im:i,x:e.astro.x,y:e.astro.y})}
 return cenas[n].falta?null:cenas[n]}
const ERGUE={2:.5,3:.3,5:.45,6:.7,8:.7,14:.3,16:.4,17:.35,18:.55,20:.45}; /* quanto o morro do meio sobe (em U) para o besouro não tapar */
const temArte=G=>!!cenario(G.n)&&!(G.estado==='topo'&&G.n===20);
function fundo(G,h,chaoY){if(!temArte(G))return false;const{U,W,H}=h,c=h.ctx,a=cenario(G.n);
 const g=c.createLinearGradient(0,0,0,chaoY);for(const[p,cor]of a.ceu)g.addColorStop(p,cor);c.fillStyle=g;c.fillRect(-60,-60,W+120,H+120);
 if(a.ceu_extra)c.drawImage(a.ceu_extra,0,0,W,W*a.ceu_extra.height/a.ceu_extra.width);
 if(a.sol){const s=U*3.4,x=a.sol.x==null?W*(W>H?.42:.24):W*a.sol.x/780,y=a.sol.x==null?chaoY-U*4.6:chaoY-U*clamp((1185-a.sol.y)/83,2.5,7)*(W>H?.62:1);c.drawImage(a.sol.im,x-s/2,y-s/2,s,s)}
 const nu=a.nuvem;if(nu)for(let i=0;i<3;i++){const w=U*(2.6-i*.55),X=((i*W*.43+h.T*(9-i*2)-G.camX*U*.04)%(W+w*2)+W+w*2)%(W+w*2)-w;c.drawImage(nu,X,chaoY-U*(6.4-i*1.3+(i===2?1:0)),w,w*nu.height/nu.width)}
 const kk=U*.0076;
 for(const[nome,larg,topo,par]of[['longe',1610,-4.9,.06],['meio',1400,-4.3,.14],['perto',1400,-2.7,.32]]){const im=a[nome],w=larg*kk,hh=w*im.height/im.width,y=chaoY+(topo-(nome==='meio'&&G.n!==1&&G.n!==9?.55:0))*U*(W>H?.62:1)-(nome==='meio'&&ERGUE[G.n]||0)*U; /* marcos acima do besouro */
  const d=G.camX*U*par;for(let i=Math.floor((d-60)/w);i*w-d<W+60;i++){const X=i*w-d;if(i&1){c.save();c.translate(X+w,y);c.scale(-1,1);c.drawImage(im,0,0,w+1,hh);c.restore()}else c.drawImage(im,X,y,w+1,hh)}}
 /* rio sob a ponte: o chão é vazado */
 if(a.ef==='nevoa_rio'){const r=c.createLinearGradient(0,chaoY-U,0,H);r.addColorStop(0,'rgba(74,140,152,0)');r.addColorStop(.3,'#3c7a8a');r.addColorStop(1,'#10303c');c.fillStyle=r;c.fillRect(-60,chaoY-U,W+120,H-chaoY+U+60);
  c.strokeStyle='rgba(190,230,235,.35)';c.lineWidth=2;for(let i=0;i<18;i++){const y=chaoY+U*.4+(H-chaoY)*hash(i),x=((hash(i+40)*W+h.T*(14+i%4*6))%(W+80))-40;c.beginPath();c.moveTo(x,y);c.lineTo(x+14+i%3*9,y);c.stroke()}}
 return true}
/* o campo "efeito" do cenário. Com "menos efeitos": menos partículas, sem faíscas nem movimento de luz.
   A chuva das fases 9 e 19 é a do motor (faz parte da regra); aqui nada pisca a tela, para não imitar o aviso de raio. */
function efeito(G,h){if(!temArte(G))return;const ef=cenario(G.n).ef;if(!ef)return;const{U,W,H}=h,c=h.ctx,calmo=h.calmo,T=calmo?h.T*.35:h.T,Q=n=>calmo?Math.ceil(n*.3):n;
 const mod=(v,m)=>((v%m)+m)%m,ponto=(x,y,rx,ry,rot,cor)=>{c.fillStyle=cor;c.beginPath();c.ellipse(x,y,rx,ry,rot,0,TAU);c.fill()};
 c.save();
 if(ef==='poeira')for(let i=0;i<Q(36);i++)ponto(mod(hash(i)*W+T*(16+i%5*7),W),H*(.25+hash(i+7)*.55)+Math.sin(T+i)*8,1.2+i%3,1.2+i%3,0,'rgba(238,208,160,.45)');
 else if(ef==='petalas'||ef==='confete')for(let i=0;i<Q(ef==='confete'?44:24);i++){const x=mod(hash(i)*W+Math.sin(T*1.3+i)*30+T*12,W),y=mod(hash(i+9)*H+T*(28+i%5*9),H*.82);ponto(x,y,4,ef==='confete'?1.8:2.6,T*2+i,ef==='confete'?['#ff6f61','#ffd166','#5ad1c8','#c58bff'][i%4]:i%3?'#ffc2d4':'#fff0f4')}
 else if(ef==='vagalumes')for(let i=0;i<Q(20);i++){const x=hash(i)*W+Math.sin(T*.7+i*2)*24,y=H*(.3+hash(i+3)*.45)+Math.cos(T*.9+i)*18,al=.45+.4*Math.sin(T*3+i*4);ponto(x,y,7,7,0,`rgba(200,255,120,${al*.22})`);ponto(x,y,2,2,0,`rgba(236,255,170,${al})`)}
 else if(ef==='neblina')for(let i=0;i<3;i++){const y=H*(.36+i*.13),x=mod(T*(8+i*5)+i*W*.4,W+U*8)-U*4;for(const dx of[0,-(W+U*8)*.6,(W+U*8)*.5]){const g=c.createRadialGradient(0,0,0,0,0,U*3);g.addColorStop(0,'rgba(226,234,224,.3)');g.addColorStop(1,'rgba(226,234,224,0)');c.save();c.translate(x+dx,y);c.scale(1.5,.4);c.fillStyle=g;c.fillRect(-U*3,-U*3,U*6,U*6);c.restore()}}
 else if(ef==='nevoa_rio'){const y=H*.66,g=c.createLinearGradient(0,y,0,H*.86);g.addColorStop(0,'rgba(220,238,236,0)');g.addColorStop(.5,`rgba(220,238,236,${.2+.04*Math.sin(T)})`);g.addColorStop(1,'rgba(220,238,236,0)');c.fillStyle=g;c.fillRect(0,y,W,H*.2)}
 else if(ef==='raios_dourados'){const x=W/2,y=-U;for(let i=0;i<7;i++){const a=Math.PI/2+(i-3)*.24+Math.sin(T*.25+i)*.05,L=H*.95;c.fillStyle=`rgba(255,214,120,${.09+.02*Math.sin(T+i)})`;c.beginPath();c.moveTo(x,y);c.lineTo(x+Math.cos(a-.05)*L,y+Math.sin(a-.05)*L);c.lineTo(x+Math.cos(a+.05)*L,y+Math.sin(a+.05)*L);c.fill()}}
 else if(ef==='escuro_bordas'){const g=c.createRadialGradient(W*.5,H*.52,Math.min(W,H)*.45,W*.5,H*.52,Math.max(W,H)*.75);g.addColorStop(0,'rgba(6,0,4,0)');g.addColorStop(1,'rgba(6,0,4,.4)');c.fillStyle=g;c.fillRect(-60,-60,W+120,H+120)}
 else if(ef==='chuva_raios'&&!calmo&&h.T%5.3<.18){let x=W*(.15+hash(Math.floor(h.T/5.3))*.6),y=h.tetoCena();c.strokeStyle='rgba(255,244,200,.7)';c.lineWidth=2.5;c.beginPath();c.moveTo(x,y);for(let i=1;i<=5;i++)c.lineTo(x+(hash(i*7+Math.floor(h.T/5.3))-.5)*U*1.4,y+i*U*.55);c.stroke()}
 c.restore()}
function chao(G,h){if(!temArte(G))return false;const{U,W}=h,c=h.ctx,im=cenario(G.n).chao,m=SK.chao;
 const pu=im.height/(m.altura/m.pxPorUnidade),linha=m.linha/m.pxPorUnidade*pu,esc=U*.61/pu; /* px da imagem -> tela */
 const passo=.5,x0=Math.floor((G.camX-W/U-1)/passo)*passo;
 for(let x=x0;x<G.camX+W/U+1;x+=passo){const X=h.sx(x),Y=h.sy(h.alt(x)),dy=h.sy(h.alt(x+passo))-Y,dX=passo*U;
  let fx=((x*U/esc)%im.width+im.width)%im.width;const fw=dX/esc;if(fx+fw>im.width)fx=im.width-fw;
  c.save();c.transform(1,dy/dX,0,1,X,Y);c.drawImage(im,fx,0,fw,im.height,0,-linha*esc,dX+1.2,im.height*esc);c.restore()}
 return true}

/* ---------- as duas fases ---------- */
const comidas=l=>l.map(([t,x],i)=>({id:'p'+t+x,tipo:t,x}));
function junta(G,lista){const tem=new Set(G.coisas.map(c=>c.id));for(const c of comidas(lista))if(!tem.has(c.id))G.coisas.push(c)}
/* bifurcação: dançando antes dela, os dois caminhos aparecem */
function escolha(G,h,env,k,x,ops,rota){const st=G.st;if(st[k]!=null){if(!G['j'+k]){G['j'+k]=1;junta(G,rota[st[k]])}return}
 if(G.x>x){env.muro=x+.4;if(G.x>x+.2)G.x=x+.2;if(G.v>0)G.v=0;G.calcado=true;if(document.querySelector('#bifurca').hidden){h.solta();diz(G,'grande')}
   h.bifurca(ops,i=>{st[k]=i;h.refaz()})}}
function mostraCaminhos(G,h,k,x,ic){if(G.st[k]!=null||x-G.x>12)return;const{U}=h;h.spr('tabua',h.sx(x+1),h.sy(h.alt(x+1))-U*.6,{larg:U*.8});h.spr('raiz',h.sx(x+1),h.sy(h.alt(x+1))+4,{larg:U*.7});
 if(G.estado!=='danca')return;const deit=h.W>h.H,tras=G.t>2.6,y0=deit?h.tetoCena()+U*1.15:h.H*.4;
 ic.forEach(([n,t],i)=>{const px=deit?h.W*.56+(i?1:-1)*U*1.05:h.W*(tras?.25:.74),y=deit?y0:y0+i*U*1.5;h.spr(n,px,y,{larg:U*1.1,alfa:.95});h.placa(px,y+U*.45,t)})}
function banner(G,h,k,t){if(!G.feitos[k]){G.feitos[k]=1;h.aviso(t,3)}}

const R1A=[['vaca',27],['vaca',33],['cavalo',30]],R1B=[['folha',25],['folha',29],['folha',33]];
const R2A=[['semente',50],['semente',55],['cavalo',57]],R2B=[['capivara',49],['capivara',53],['capivara',57]];
const antigo1=F[0];
F[0]={...antigo1,desafio:'Um passo de cada vez, até a ladeira pedir passada longa.',dica:'Toque EMPURRAR quando o anel fechar: passo no tempo gasta menos fôlego.',food:'K9 F15 C19 S39 K43 F65 C69 K76',
 terr:'',tolera:2,
 terreno(G){const s=G.st;return['5@0.03 7@0.09 6@0.13 4@0.04',s.v1===0?'5@0.2 4@0.12 5@0.19':'5@0.1 4@0.07 5@0.12','8@0.05 4@0.13',s.v2===1?'6@0.09 6@0.11':'6@0.17 6@0.16','4@0.06 7@0.23 5@0.18 5@0.28 4@0.02'].join(' ')},
 aperta(G,h){const s=G.st,cedo=s.u<.42;const ret=antigo1.aperta(G,h);
  if(G.x>59){if(cedo){s.errou=(s.errou||0)+1;if(s.errou>=2){s.errou=0;s.patina=0;G.calcado=false;G.v=-1.5;h.aviso('Duas patinadas na última ladeira: lá vai!',3);h.tombo()}}else s.errou=0}return ret},
 inicio(G){antigo1.inicio(G);G.st.v1=null;G.st.v2=null;G.st.gal=null},
 antes(G,h,env,emp){antigo1.antes(G,h,env,emp);const s=G.st;
  escolha(G,h,env,'v1',21,[['Pelo pasto','esterco de vaca: vale e pesa; sobe mais'],['Pela trilha','folhas: casca contra tombo; suave']],[R1A,R1B]);
  if(G.x>38.5&&s.gal==null){s.gal=G.x+9;h.aviso('A galinha acordou! CALÇAR e deixe ela passar.',3.2);diz(G,'galinha');h.fx('vento',.4)}
  if(s.gal!=null&&s.gal>-99){s.gal-=2.1*h.DT;if(Math.abs(s.gal-G.x)<.5&&!s.bicou&&!G.calcado){s.bicou=1;h.perde(.08,12);h.fx('escorrega');h.treme(.2);h.aviso('Bicada!');h.sorrir()}
    if(s.gal<G.x-6){if(!s.bicou)h.feito('A galinha passou e nem viu.');s.gal=-100}}
  escolha(G,h,env,'v2',46,[['Moita de sementes','brota e trava a bola uma vez; íngreme'],['Barranco liso','capivara: leve e rola fácil']],[R2A,R2B]);
  if(G.x>59){if(!s.ck3){s.ck3=1;G.ck=G.marcaCalco=59}banner(G,h,'ato3','Última ladeira. A raiz só sai com passada longa (3 no tempo).')}
  const rz=74;if(!s.raiz&&G.x>rz-.8){if(s.seg>=3){s.raiz=1;h.pulinho();h.treme(.25);h.feito('Por cima da raiz!')}else if(G.x>rz-.55){G.x=rz-.55;s.resta=0;if(!s.avr){s.avr=1;h.aviso('A raiz segura. Três passos no compasso!',2.8);h.sorrir()}}}},
 mundo(G,h){const{U}=h;mostraCaminhos(G,h,'v1',21,[['esterco_vaca','pasto'],['folha','trilha']]);mostraCaminhos(G,h,'v2',46,[['semente','moita'],['esterco_capivara','barranco']]);
  for(const x of G.st.marcas||[])h.spr('esterco_capivara',h.sx(x),h.sy(h.alt(x))+U*.14,{larg:U*.24,alfa:.6});
  h.spr('raiz',h.sx(74),h.sy(h.alt(74))+U*.12,{larg:U*(G.st.raiz?1:1.5),rot:-h.ang(74),alfa:G.st.raiz?.6:1});
  if(G.x>59){const p=['sob','os','pés'],n=clamp(Math.floor((G.x-60)/6),0,3);if(n&&G.x<80)h.placa(h.W/2,h.H>h.W?h.H*.35:h.H*.24,'…começa '+p.slice(0,n).join(' '),'#f6d575')}},
 frente(G,h){const s=G.st,c=h.ctx;
   if(G.estado==='jogo'){const R=h.raio()*h.U*VIS,X=h.sx(G.x),Y=h.sy(h.alt(G.x))-R,k=clamp(s.u/.62,0,1),bom=s.u>.45&&s.u<.95;
    c.lineWidth=7;c.strokeStyle='#1a102088';c.beginPath();c.arc(X,Y,R+8,0,TAU);c.stroke();c.lineWidth=4;c.strokeStyle=bom?'#8dff9e':'#ffffffaa';c.beginPath();c.arc(X,Y,R+8,0,TAU);c.stroke();
    c.strokeStyle=bom?'#8dff9e':'#f6d575';c.beginPath();c.arc(X,Y,R+8+22*(1-k),0,TAU);c.stroke()}
   if(s.gal!=null&&s.gal>-99)h.spr('galinha_'+((h.T*6|0)%2),h.sx(s.gal),h.sy(h.alt(s.gal))+3-(Math.abs(s.gal-G.x)<1.6?h.U*1.7:0),{alt:h.U*1.7})},
 bonus:G=>G.st.passos<125};

const R3A=[['vaca',36],['vaca',43],['cavalo',48]],R3B=[['folha',35],['folha',39],['folha',44],['folha',50]];
const R4A=[['cavalo',68],['vaca',76]],R4B=[['semente',66],['capivara',71],['folha',75]];
const antigo9=F[8],PED=[8,17,25,33,40,47,55,62,68,73,78,83,88];
F[8]={...antigo9,food:'K6 C12 F20 S23 K28 C54',terr:'',lajes:PED,
 terreno(G){const s=G.st;const ato1='5@0.04 8@0.15 5@0.08 7@0.19 5@0.03';
  const meio=s.v1===0?'7@0.25 6@0.16 9@0.2':'7@0.15 6@0.07 9@0.13';
  const antes='6@0.12 4@0.02';
  const fim=!s.caiu?'10@0.1 10@0.12 6@0.08':s.v2===0?'5@-0.12 6@0.34 9@0.22 6@0.2':'5@-0.12 6@0.22 9@0.13 6@0.13';
  return[ato1,meio,antes,fim,'4@0.02'].join(' ')},
 inicio(G){antigo9.inicio.call(this,G);Object.assign(G.st,{v1:null,v2:null,caiu:0,t:2})},
 antes(G,h,env,emp){const s=G.st;const molha=G.vol;antigo9.antes.call(this,G,h,env,emp);
  if(s.casca&&G.vol<molha)G.vol=lerp(G.vol,molha,Math.min(.8,.3*s.casca));
  if(G.x<13&&G.chuvaN===2){s.t=1;G.chuvaN=1}
  escolha(G,h,env,'v1',30,[['Pelo barranco','esterco de vaca; ladeira pesada'],['Pelo capinzal','folhas: casca contra a água']],[R3A,R3B]);
  if(!s.caiu&&G.x>57){s.caiu=1;s.t=1;h.refaz();h.fx('trovao');h.fx('tombo');h.fx('enxurrada');h.clarao(.6);h.treme(.8);h.vibra([60,40,120]);G.desaba={t:0};G.calcado=true;G.v=0;G.ck=G.x;G.marcaCalco=G.x;h.solta();h.aviso('A enxurrada LEVOU O CHÃO! Outro caminho abriu.',3.6);diz(G,'chao')}
  if(s.caiu)escolha(G,h,env,'v2',59.5,[['Crista de pedra','curta e brutal: cavalo e vaca'],['Beira do brejo','mais suave: semente e folha']],[R4A,R4B]);
  if(G.x>72){banner(G,h,'ato3','Temporal! De laje em laje.');if(G.x<86&&s.t%15<4.5)s.t+=4.5-s.t%15}
  if(G.desaba)G.desaba.t+=h.DT},
 mundo(G,h){const{U}=h;mostraCaminhos(G,h,'v1',30,[['esterco_vaca','barranco'],['folha','capinzal']]);
  for(const x of[11,28,51,66,80])tufo(h,'poca',h.sx(x),h.sy(h.alt(x))+U*.1,U*1.8,.95,.8,-h.ang(x));
  for(const x of this.lajes){tufo(h,'pedra',h.sx(x),h.sy(h.alt(x))+U*.3,U*2.3,1,.3,-h.ang(x))}
  const d=G.desaba;if(d&&d.t<2)for(let i=0;i<7;i++){const x=59+i*1.7;h.spr('pedra',h.sx(x)+Math.sin(i*9)*d.t*U,h.sy(h.alt(x))+d.t*d.t*U*(2+i%3),{larg:U*(.9+i%3*.4),rot:d.t*(i%2?3:-3),alfa:1-d.t/2})}},
 medidor:G=>({texto:'Calços '+(3-G.st.c.length)+'/3'+(G.st.casca?' · casca '+G.st.casca:'')+(G.st.semente?' · semente':'')})};
return{efeito,fundo,chao,temArte,FALAS,VIS,carrega,SK:()=>SK,IMG,diz,comeu,aperta,passo,inicio,calcou,caiu,toqueTombo,chegouChao,subsolo,frenteCena,rastro,bola,aro,besouro,glorioso,numero,morro,grava,tufo,
 limpa(){falaT=0;const d=document.querySelector('#gfala');if(d)d.hidden=true}};
})();
