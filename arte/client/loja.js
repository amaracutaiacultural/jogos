/* Loja de skins, pontos e ranking. Carregar depois de main.js (e de account.js, se houver).
 * API: APP.loja.skinOf(artista) -> id equipado ou ''   APP.sprites(p) -> frames [dir][frame] (p.a, p.skin)
 *      APP.loja.open()   APP.loja.openRanking()
 * Pontos e skins ficam no aparelho e, com login, também na conta (coleção lojas). */
(()=>{
'use strict';
const KEY='ac_loja',N=ARTISTS.length;
const PTS={rodada:10,abate:15,item:2,itemMax:10,venceu:30,campeao:100};

/* ---------- guardado no aparelho ---------- */
const vazio=()=>({saldo:0,total:0,own:{},eq:{},st:{rodadas:0,vencidas:0,partidas:0,vitorias:0,abates:0},top:[]});
const num=v=>Number.isFinite(v)&&v>0?Math.floor(v):0;
let S=vazio();
function ler(){try{const d=JSON.parse(localStorage.getItem(KEY));if(!d||typeof d!=='object')return;const v=vazio();v.saldo=num(d.saldo);v.total=num(d.total);
  Object.assign(v.own,d.own);Object.assign(v.eq,d.eq);for(const k in v.st)v.st[k]=num(d.st&&d.st[k]);if(Array.isArray(d.top))v.top=d.top.filter(r=>r&&ARTISTS[r.a]).slice(0,10);S=v;}catch(_){}}
/* na conta do Google (lojas/{uid}, só o dono lê): junta o que está no aparelho com o que está na nuvem */
let nuvemT=0,ligado=false;
const cofre=()=>APP.account&&APP.account.cofre;
function sobe(){const c=cofre();if(!c||!ligado)return;clearTimeout(nuvemT);nuvemT=setTimeout(()=>c.grava(JSON.stringify(S)).catch(()=>{}),2500);}
function junta(txt){let d;try{d=JSON.parse(txt);}catch(_){return;}if(!d||typeof d!=='object')return;ler();
 /* vale o saldo de quem jogou mais (no empate, o de quem já gastou); compras são somadas */
 const t=num(d.total),s=num(d.saldo);if(t>S.total||(t===S.total&&s<S.saldo)){S.total=t;S.saldo=s;for(const k in S.st)S.st[k]=Math.max(S.st[k],num(d.st&&d.st[k]));if(Array.isArray(d.top))S.top=d.top.filter(r=>r&&ARTISTS[r.a]).slice(0,10);}
 Object.assign(S.own,d.own);S.eq={...d.eq,...S.eq};}
APP.on(e=>{if(e.t!=='conta')return;ligado=false;const c=cofre();if(!e.uid||!c)return;
 c.le().then(txt=>{if(txt)junta(txt);ligado=true;grava();cards();if(APP.screen==='loja')desenhaLoja();}).catch(()=>{});});
function grava(){try{localStorage.setItem(KEY,JSON.stringify(S));}catch(_){}sobe();}
ler();addEventListener('storage',e=>{if(e.key===KEY){ler();cards();if(APP.screen==='loja')desenhaLoja();}});

/* ---------- estampas (preenchem a roupa no lugar da cor original) ---------- */
const tile=(n,bg,fn)=>{const[c,g]=mk(n,n);g.fillStyle=bg;g.fillRect(0,0,n,n);if(fn)fn(g,n);return c;};
const dot=(g,x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,7);g.fill();};
const star=(g,x,y,r,c)=>{g.fillStyle=c;g.beginPath();for(let i=0;i<10;i++){const a=i*.628-1.571,k=i%2?r*.45:r;g.lineTo(x+Math.cos(a)*k,y+Math.sin(a)*k);}g.fill();};
const bolas=(bg,c,n=10,r=2.6)=>tile(n,bg,g=>{dot(g,n*.25,n*.25,r,c);dot(g,n*.75,n*.75,r,c);});
const listras=(bg,c,n=10,w=4)=>tile(n,bg,g=>{g.fillStyle=c;g.fillRect(0,0,n,w);});
const ouro=()=>tile(18,'#e3ac2c',g=>{stroke(g,-2,20,20,-2,'#ffe58a',5);stroke(g,-2,8,8,-2,'#b97f17',2.5);stroke(g,10,20,20,10,'#b97f17',2.5);dot(g,13,13,1.4,'#fffbe0');});
const azulejo=()=>tile(16,'#f4f1e6',g=>{g.strokeStyle='#8fa9d8';g.lineWidth=1;g.strokeRect(0,0,16,16);for(const[x,y]of[[0,0],[16,0],[0,16],[16,16]])dot(g,x,y,5.5,'#1f4e9c');for(let i=0;i<4;i++){g.fillStyle='#2b67c2';g.beginPath();g.ellipse(8+[0,4,0,-4][i],8+[-4,0,4,0][i],i%2?3.4:1.7,i%2?1.7:3.4,0,0,7);g.fill();}dot(g,8,8,1.6,'#e9b44c');});
const noite=()=>tile(22,'#1b2250',g=>{star(g,6,6,4,'#ffe27a');star(g,17,16,2.8,'#ffe27a');dot(g,16,5,1,'#cfe0ff');dot(g,5,17,1,'#cfe0ff');});

/* ---------- acessórios (por cima do boneco) ---------- */
const HY=-72;
const boina=(c)=>(g,x,side,back)=>{ell(g,x+(side?4:-5),HY-24,27,10,c,3,-.18);ell(g,x+(side?6:-3),HY-34,4,4,c,2);};
const coroa=(c,joia)=>(g,x)=>{g.save();g.fillStyle=c;g.strokeStyle=INK;g.lineWidth=2.4;g.lineJoin='round';g.beginPath();
 [[-17,-18],[-21,-27],[-9,-23],[0,-28],[9,-23],[21,-27],[17,-18]].forEach(([a,b],i)=>i?g.lineTo(x+a,HY+b):g.moveTo(x+a,HY+b));g.closePath();g.fill();g.stroke();g.restore();if(joia)ell(g,x,HY-21,2.8,2.8,joia,1.2);};
const coroaTracada=(g,x)=>{g.save();g.strokeStyle='#ffd23a';g.lineWidth=3.4;g.lineJoin=g.lineCap='round';g.beginPath();[[-16,-17],[-19,-28],[-7,-21],[0,-28],[7,-21],[19,-28],[16,-17],[-16,-17]].forEach(([a,b],i)=>i?g.lineTo(x+a,HY+b):g.moveTo(x+a,HY+b));g.stroke();g.restore();};
const manchas=(g,x,y,lista)=>{for(const[dx,dy,r,c]of lista){ell(g,x+dx,y+dy,r,r*.8,c,0);ell(g,x+dx+r,y+dy+r*.7,r*.4,r*.4,c,0);}};
const avental=(g,x,side,back)=>{if(back){stroke(g,-14,-46,12,-24,'#c9b48a',4);stroke(g,14,-46,-12,-24,'#c9b48a',4);stroke(g,-20,-24,20,-24,'#c9b48a',4);return;}
 const d=side?-4:0,w=side?.7:1;path(g,[d-11*w,-46, d-13*w,-30, d-21*w,-26, d-20*w,-12, d,-7, d+20*w,-12, d+21*w,-26, d+13*w,-30, d+11*w,-46, d,-42, d-11*w,-46],'#efe3c4',2.6);
 manchas(g,d,0,[[-9*w,-22,4,'#d9482f'],[8*w,-31,3,'#2f8fd0'],[6*w,-16,4.5,'#f4b81c'],[-4*w,-37,2.4,'#2e9440'],[14*w,-20,2,'#8b3fc4']]);};
const oculos=(c,lente)=>(g,x,side,back)=>{if(back)return;const xs=side?[-15]:[-10,10];for(const e of xs){g.save();g.globalAlpha=.85;star(g,x+e,HY+1,11,c);g.restore();ell(g,x+e,HY+1,4.6,4.6,lente,1.6);}if(!side)stroke(g,x-3,HY,x+3,HY,c,2.5);};
const flores=(g,x,side)=>{for(const[dx,dy,c]of[[-23,-17,'#e2467a'],[-14,-25,'#f4b81c'],[-2,-28,'#f4f0e4'],[11,-26,'#e2582a'],[22,-18,'#b566d8']]){for(let i=0;i<5;i++){const t=i*1.257;ell(g,x+dx+Math.cos(t)*4,HY+dy+Math.sin(t)*4,3.6,3.6,c,1);}ell(g,x+dx,HY+dy,2.4,2.4,'#7a3a10',0);}};
const faixa=(c)=>(g,x)=>{stroke(g,x-25,HY-13,x-10,HY-19,c,6);stroke(g,x-10,HY-19,x+10,HY-19,c,6);stroke(g,x+10,HY-19,x+25,HY-13,c,6);ell(g,x+25,HY-12,4,4,c,1.6);path(g,[x+26,HY-11, x+34,HY-4, x+31,HY+6],null,3,false);};

/* ---------- catálogo ---------- */
/* roupa/calca: cor ou estampa (função que devolve um canvas); extra: desenho por cima */
const COMUNS=[
 {id:'avental',nome:'Avental manchado',preco:120,extra:[avental]},
 {id:'noite',nome:'Ateliê noturno',preco:250,roupa:noite,calca:'#11163a',extra:[boina('#2c3a78')]},
 {id:'azulejo',nome:'Azulejo',preco:400,roupa:azulejo,calca:'#1f4e9c',sapato:'#f4f1e6'},
 {id:'pop',nome:'Pop',preco:600,roupa:()=>bolas('#ff5c93','#ffe14a',11,3),calca:()=>listras('#27b5c9','#fff6e0',8,3),sapato:'#ffe14a',extra:[oculos('#ffe14a','#27b5c9')]},
 {id:'ouro',nome:'Traje dourado',preco:1200,roupa:ouro,calca:ouro,sapato:'#c9921f',extra:[coroa('#f7cd47','#c4245c')]}];
/* uma exclusiva por artista, na ordem de ARTISTS */
const PROPRIAS={
 vincent:{nome:'Noite estrelada',roupa:()=>tile(20,'#20407f',g=>{g.lineWidth=2.4;for(const[x,y,r,c]of[[6,6,4,'#7fb0d8'],[15,14,5,'#3f6fc0'],[6,6,1.6,'#ffe27a']]){g.strokeStyle=c;g.beginPath();g.arc(x,y,r,0,5);g.stroke();}dot(g,16,4,2,'#ffe27a');}),calca:'#1c2c55'},
 leonardo:{nome:'Caderno de esboços',roupa:()=>tile(18,'#e9d9ae',g=>{g.strokeStyle='#7a4a2a';g.lineWidth=1;g.beginPath();g.arc(9,9,6,0,7);g.moveTo(0,9);g.lineTo(18,9);g.moveTo(9,0);g.lineTo(9,18);g.stroke();}),calca:'#8a6a48',extra:[boina('#7a4a2a')]},
 artemisia:{nome:'Claro-escuro',roupa:()=>tile(96,'#1c0d10',g=>{const l=g.createLinearGradient(20,10,76,86);l.addColorStop(0,'#f0b35a');l.addColorStop(.45,'#8c1f2c');l.addColorStop(1,'#1c0d10');g.fillStyle=l;g.fillRect(0,0,96,96);}),calca:'#2a0d14',extra:[coroa('#d9a441','#8c1f2c')]},
 hokusai:{nome:'A grande onda',roupa:()=>tile(16,'#173a72',g=>{for(const[x,y]of[[0,8],[16,8],[8,16],[8,0]]){g.lineWidth=2;for(const[r,c]of[[7,'#f4ecd8'],[3.5,'#6aa8d8']]){g.strokeStyle=c;g.beginPath();g.arc(x,y,r,Math.PI,0);g.stroke();}}}),calca:'#f1e6cc',extra:[faixa('#c8452f')]},
 frida:{nome:'Jardim em flor',roupa:()=>tile(18,'#1f5c3c',g=>{for(const[x,y,c]of[[5,5,'#f06292'],[14,14,'#f7b52a']]){for(let i=0;i<5;i++)dot(g,x+Math.cos(i*1.257)*2.8,y+Math.sin(i*1.257)*2.8,2.3,c);dot(g,x,y,1.5,'#fff3b0');}dot(g,14,4,2,'#69b04a');dot(g,4,14,2,'#69b04a');}),calca:'#c4364a',extra:[flores]},
 camille:{nome:'Mármore',roupa:()=>tile(28,'#eeeae2',g=>{stroke(g,0,6,11,13,'#a7a9b0',1.4);stroke(g,11,13,20,28,'#a7a9b0',1.4);stroke(g,11,13,28,9,'#c4c5ca',1);stroke(g,3,28,7,20,'#c4c5ca',1);}),calca:'#d8d3c9',sapato:'#c4c0b8'},
 tarsila:{nome:'Cores caipiras',roupa:()=>tile(24,'#f29ab0',g=>{g.fillStyle='#3f8fd0';g.fillRect(0,0,12,12);g.fillStyle='#f7cf3d';g.fillRect(12,12,12,12);dot(g,18,6,4.5,'#4a9b4f');dot(g,6,18,4.5,'#e2582a');}),calca:'#2f7a58',extra:[faixa('#f7cf3d')]},
 lygia:{nome:'Planos dobráveis',roupa:()=>tile(20,'#c7ced4',g=>{g.fillStyle='#6f7a84';g.beginPath();g.moveTo(0,0);g.lineTo(20,0);g.lineTo(0,20);g.fill();g.fillStyle='#eef1f3';g.beginPath();g.moveTo(20,0);g.lineTo(20,20);g.lineTo(10,10);g.fill();stroke(g,0,20,20,0,'#2b2230',1);}),calca:'#2b2b31',sapato:'#c7ced4'},
 louise:{nome:'Retalhos costurados',roupa:()=>tile(22,'#b23a48',g=>{g.fillStyle='#e6d3c0';g.fillRect(11,0,11,11);g.fillStyle='#4a5a78';g.fillRect(0,11,11,11);g.setLineDash([3,2]);stroke(g,11,0,11,22,'#2b2230',1.2);stroke(g,0,11,22,11,'#2b2230',1.2);}),calca:'#6d1f2c'},
 warhol:{nome:'Fábrica prateada',roupa:()=>tile(16,'#c5cbd3',g=>{stroke(g,-2,18,18,-2,'#f7f9fc',5);stroke(g,-2,7,7,-2,'#848c98',2);stroke(g,9,18,18,9,'#848c98',2);}),calca:'#8e96a2',sapato:'#e6e9ee',extra:[oculos('#e6e9ee','#d9482f')]},
 basquiat:{nome:'Rei do muro',roupa:()=>tile(20,'#1f1d24',g=>{stroke(g,3,4,9,10,'#f4f0e4',1.6);stroke(g,9,4,3,10,'#f4f0e4',1.6);stroke(g,12,15,18,13,'#e2482f',2.4);stroke(g,4,16,8,18,'#2f8fd0',2.4);dot(g,15,5,2.2,'#ffd23a');}),calca:'#2f6fae',extra:[coroaTracada]},
 oiticica:{nome:'Parangolé tropical',roupa:()=>listras('#1f9a6c','#f7cf3d',12,5),capa1:()=>bolas('#d6247a','#f7cf3d',12,2.4),capa2:()=>listras('#2455c4','#8fe0d0',9,4),calca:'#e2582a',extra:[faixa('#d6247a')]}};
ARTISTS.forEach(a=>{if(PROPRIAS[a.id])Object.assign(PROPRIAS[a.id],{id:'propria',preco:850});});
const catalogo=i=>{const p=PROPRIAS[ARTISTS[i].id],l=COMUNS.slice();if(p)l.splice(l.length-1,0,p);return l;};
const achar=(i,id)=>ARTISTS[i]&&id?catalogo(i).find(s=>s.id===id):null;

/* ---------- sprites ---------- */
/* peças de roupa que art.js pinta com cor fixa, além de roupa e calca */
const FIXAS={leonardo:{capa1:['#8f1f18']},frida:{capa1:['#17662a']},oiticica:{capa1:['#4a52d4'],capa2:['#20248a']}};
const desc=Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype,'fillStyle');
function quadro(A,sk,d,f){const[c,g]=mk(96,108),troca={};
 const tinta=v=>typeof v==='function'?g.createPattern(v(),'repeat'):v;
 if(sk.roupa){troca[A.roupa]=tinta(sk.roupa);const x=FIXAS[A.id]||{};for(const k in x){const t=tinta(sk[k]||sk.roupa);for(const cor of x[k])troca[cor]=t;}}
 if(sk.calca)troca[A.calca]=tinta(sk.calca);
 if(sk.sapato)troca['#4a2c1f']=sk.sapato;
 Object.defineProperty(g,'fillStyle',{configurable:true,get(){return desc.get.call(g);},set(v){desc.set.call(g,troca[v]||v);}});
 drawArtist(g,A,d,f);delete g.fillStyle;
 if(sk.extra){g.save();g.translate(48,100);let dir=d;if(dir===2){g.scale(-1,1);dir=1;}if(f===1||f===3)g.translate(0,-3);const side=dir===1,back=dir===3;
  for(const fn of sk.extra)fn(g,side?-3:0,side,back);g.restore();}
 return c;}
const cache={};
APP.sprites=p=>{const sk=achar(p.a,p.skin);if(!sk)return SPR[p.a];
 return cache[p.a+':'+sk.id]||(cache[p.a+':'+sk.id]=[0,1,2,3].map(d=>[0,1,2,3,4,5].map(f=>quadro(ARTISTS[p.a],sk,d,f))));};
const capas={};
const capa=(i,id)=>{const sk=achar(i,id);return sk?capas[i+':'+id]||(capas[i+':'+id]=quadro(ARTISTS[i],sk,0,0)):SPR[i][0][0];};
const skinOf=i=>{const id=S.eq[i];return id&&S.own[i+':'+id]&&achar(i,id)?id:'';};

/* ---------- pontos ---------- */
let rodada=null,partida=null,ultimo=null;const pagas=new WeakSet();
const daRodada=G=>rodada&&rodada.G===G?rodada:(rodada={G,abates:0,itens:0});
APP.on((e,G)=>{
 if(!G||e.replay)return;
 if(e.t==='death'){if(e.by===APP.me&&e.p!==APP.me)daRodada(G).abates++;}
 else if(e.t==='item'){if(e.p===APP.me)daRodada(G).itens++;}
 else if(e.t==='result')fim(e,G);});
function fim(e,G){
 if(pagas.has(G))return;pagas.add(G);
 // reconexão online pode repetir o fim da mesma rodada
 const agora=Date.now();if(APP.online&&ultimo&&ultimo.r===APP.round&&ultimo.w===e.winner&&agora-ultimo.t<15000)return;ultimo={r:APP.round,w:e.winner,t:agora};
 APP.recorde=0;const r=daRodada(G),venceu=e.winner===e.me,champ=e.champ>=0,campeao=champ&&e.champ===e.me;
 const pts=PTS.rodada+r.abates*PTS.abate+Math.min(PTS.itemMax,r.itens)*PTS.item+(venceu?PTS.venceu:0)+(campeao?PTS.campeao:0);
 ler();S.saldo+=pts;S.total+=pts;S.st.rodadas++;S.st.abates+=r.abates;if(venceu)S.st.vencidas++;
 if(!partida||APP.round<=partida.r||partida.online!==APP.online)partida={pts:0,abates:0,online:APP.online};
 partida.r=APP.round;partida.pts+=pts;partida.abates+=r.abates;
 if(champ){S.st.partidas++;if(campeao)S.st.vitorias++;const me=G.players[e.me];
  if(me){const melhor=S.top.length?S.top[0].pts:0;if(melhor&&partida.pts>melhor)APP.recorde=partida.pts;S.top.push({pts:partida.pts,a:me.a,v:campeao?1:0,k:partida.abates,n:partida.r,d:agora});S.top.sort((a,b)=>b.pts-a.pts||b.d-a.d);S.top.length=Math.min(10,S.top.length);}partida=null;}
 rodada=null;grava();
 ganho.textContent='+'+pts+' pontos'+(r.abates?' · '+r.abates+(r.abates>1?' abates':' abate'):'')+' · saldo '+S.saldo;ganho.hidden=false;}

/* ---------- interface ---------- */
const el=(t,c,txt)=>{const e=document.createElement(t);if(c)e.className=c;if(txt!=null)e.textContent=txt;return e;};
const botao=(txt,fn,c)=>{const b=el('button','btn'+(c?' '+c:''),txt);b.type='button';b.onclick=fn;return b;};
const tela=id=>{const d=el('div','screen lj');d.id=id;d.hidden=true;document.body.append(d);return d;};
const loja=tela('loja'),placar=tela('placar');
const ganho=el('p');ganho.id='lj-ganho';ganho.hidden=true;
if($('resrow'))$('resrow').before(ganho);
const mini=cv=>{const[c,g]=mk(96,108);g.drawImage(cv,0,0);return c;};
/* cartões do menu mostram a skin equipada */
function cards(){document.querySelectorAll('#cards .card canvas').forEach((c,i)=>{if(!SPR[i])return;const g=c.getContext('2d');g.clearRect(0,0,c.width,c.height);g.drawImage(capa(i,skinOf(i)),0,0);});}
let volta='menu',art=0,certeza='';
function cabeca(titulo,direita){const h=el('header','lj-top');h.append(botao('Voltar',()=>{certeza='';APP.show(volta);},'lj-voltar'),el('h2',null,titulo),direita||el('span'));return h;}
function desenhaLoja(){
 const topo=loja.scrollTop;loja.textContent='';
 const saldo=el('strong','lj-saldo',S.saldo+' pts');saldo.id='lj-saldo';
 const faixaA=el('nav','lj-artistas');ARTISTS.forEach((A,i)=>{const b=el('button','lj-art');b.type='button';b.setAttribute('aria-pressed',i===art);b.setAttribute('aria-label',A.nome);b.style.setProperty('--c',A.cor);b.append(mini(capa(i,skinOf(i))),el('small',null,A.nome));b.onclick=()=>{art=i;certeza='';desenhaLoja();};faixaA.append(b);});
 const grade=el('div','lj-grade');const eq=skinOf(art);
 for(const sk of [{id:'',nome:'Original',preco:0},...catalogo(art)]){
  const tem=!sk.id||!!S.own[art+':'+sk.id],usando=eq===sk.id,card=el('div','lj-card'+(usando?' on':''));card.dataset.skin=sk.id;card.append(mini(capa(art,sk.id)),el('b',null,sk.nome));
  let b;
  if(usando)b=botao('Em uso',null,'lj-usando'),b.disabled=true;
  else if(tem)b=botao('Usar',()=>equipar(art,sk.id));
  else if(S.saldo<sk.preco){b=botao(sk.preco+' pts',null);b.disabled=true;card.append(el('small',null,'faltam '+(sk.preco-S.saldo)));}
  else b=certeza===sk.id?botao('Confirmar?',()=>comprar(art,sk.id),'lj-sim'):botao(sk.preco+' pts',()=>{certeza=sk.id;desenhaLoja();});
  card.append(b);grade.append(card);}
 loja.append(cabeca('Loja',saldo),faixaA,grade,el('p','lj-nota','Cada rodada jogada vale '+PTS.rodada+' pontos; abate +'+PTS.abate+', item +'+PTS.item+', rodada vencida +'+PTS.venceu+', partida vencida +'+PTS.campeao+'. Pontos e skins ficam guardados neste aparelho.'));
 loja.scrollTop=topo;}
function comprar(i,id){ler();const sk=achar(i,id),k=i+':'+id;certeza='';if(!sk)return false;
 if(!S.own[k]){if(S.saldo<sk.preco){desenhaLoja();return false;}S.saldo-=sk.preco;S.own[k]=1;grava();}
 equipar(i,id);return true;}
function equipar(i,id){ler();if(id&&!S.own[i+':'+id])return;if(id)S.eq[i]=id;else delete S.eq[i];grava();cards();certeza='';desenhaLoja();}
function open(){if(APP.screen!=='loja'&&APP.screen!=='placar')volta=APP.screen||'menu';ler();certeza='';art=APP.cfg.art<N?APP.cfg.art:0;desenhaLoja();APP.show('loja');loja.scrollTop=0;}

let geral=null,pedido=0;
function desenhaPlacar(){
 placar.textContent='';
 const nums=el('div','lj-nums');for(const[v,t]of[[S.total,'pontos ganhos'],[S.st.partidas,'partidas'],[S.st.vitorias,'vitórias'],[S.st.vencidas,'rodadas vencidas'],[S.st.abates,'abates']]){const d=el('div');d.append(el('b',null,v),el('span',null,t));nums.append(d);}
 const meus=el('section');meus.append(el('h3',null,'Melhores partidas neste aparelho'));
 if(S.top.length){const o=el('ol','lj-rank');for(const r of S.top){const li=el('li');li.append(el('span',null,ARTISTS[r.a].nome+(r.v?' · venceu':'')),el('small',null,new Date(r.d).toLocaleDateString('pt-BR',{day:'2-digit',month:'2-digit'})),el('b',null,r.pts+' pts'));o.append(li);}meus.append(o);}
 else meus.append(el('p',null,'Termine uma partida para entrar na lista.'));
 const g=el('section');g.id='lj-geral';g.append(el('h3',null,'Ranking geral'));const C=APP.account;
 if(!C||!C.enabled)g.append(el('p',null,'Indisponível nesta versão.'));
 else if(geral&&geral.length){const o=el('ol','lj-rank');for(const r of geral){const li=el('li');li.append(el('span',null,Array.from(String(r.nome||'Artista')).slice(0,12).join('')),el('small',null,(r.partidas|0)+' part.'),el('b',null,(r.vitorias|0)+' vit.'));o.append(li);}g.append(o);}
 else{const logado=C.stats&&C.stats();g.append(el('p',null,logado?'O ranking geral conta vitórias na sua conta.':'Entre na sua conta para aparecer no ranking geral (conta vitórias, não pontos).'),botao(logado?'Ver ranking geral':'Entrar na conta',()=>C.open()));}
 if(window.PiscaShare&&S.top.length)PiscaShare.botao(meus,()=>({jogo:'Arte & Caos',tipo:'recorde',titulo:'Minhas melhores partidas',destaque:S.top[0].pts+' pts',
  ranking:S.top.map((r,i)=>({pos:i+1,nome:ARTISTS[r.a].nome+(r.v?' · venceu':''),valor:r.pts+' pts'})),cores:{fundo:'#24130f',tinta:'#f3ead0',realce:'#f4bc24'},legenda:'Meu recorde no Arte & Caos: '+S.top[0].pts+' pontos'}),{texto:'Compartilhar recorde'});
 if(window.PiscaShare&&C&&C.enabled&&geral&&geral.length)PiscaShare.botao(g,()=>({jogo:'Arte & Caos',tipo:'ranking',titulo:'Ranking geral',
  ranking:geral.slice(0,10).map((r,i)=>({pos:i+1,nome:Array.from(String(r.nome||'Artista')).slice(0,12).join(''),valor:(r.vitorias|0)+' vit.',eu:!!C.name()&&r.nome===C.name()})),cores:{fundo:'#24130f',tinta:'#f3ead0',realce:'#f4bc24'},legenda:'Ranking geral do Arte & Caos'}),{texto:'Compartilhar ranking'});
 const cols=el('div','lj-cols');cols.append(meus,g);placar.append(cabeca('Ranking'),nums,cols);}
function openRanking(){if(APP.screen!=='loja'&&APP.screen!=='placar')volta=APP.screen||'menu';ler();geral=null;const n=++pedido;desenhaPlacar();APP.show('placar');placar.scrollTop=0;
 // lista dentro desta tela só se account.js oferecer top()
 const C=APP.account,p=C&&C.enabled&&C.top&&C.top();if(p&&p.then)p.then(l=>{if(n===pedido&&APP.screen==='placar'){geral=l;desenhaPlacar();}},()=>{});}

APP.loja={skinOf,open,openRanking,saldo:()=>S.saldo,catalogo:i=>catalogo(i).map(({id,nome,preco})=>({id,nome,preco}))};
const row=$('mainrow');
if(row){if(!$('lj-abre')){const b=botao('Loja',open);b.id='lj-abre';row.append(b);}
 if(!$('rk-abre')&&!$('ranking-btn')){const b=botao('Ranking',openRanking);b.id='rk-abre';row.append(b);}}
cards();
})();
