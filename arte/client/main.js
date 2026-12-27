'use strict';
/* laço, menus, HUD, controles */
(()=>{
const AR=ARTISTS,cfg=APP.cfg,input=APP.input;
function show(id){APP.screen=id;document.querySelectorAll('.screen').forEach(s=>s.hidden=s.id!==id);document.body.classList.toggle('playing',!id);input.dir=-1;input.bomb=input.power=input.cat=false;}
APP.show=show;
/* partida local (contra bots) */
function newMatch(){APP.online=false;APP.me=0;APP.goal=cfg.rodadas;APP.wins=[0,0,0,0,0,0,0,0];APP.round=0;newRound();}
function newRound(){APP.round++;APP.champ=-1;APP.resetFx();APP.paint.reset();
 if(APP.round===1){const o=AR.map((_,i)=>i).filter(i=>i!==cfg.art);for(let i=o.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[o[i],o[j]]=[o[j],o[i]];}APP.rivals=o.slice(0,cfg.bots);}
 const order=[cfg.art,...APP.rivals];
 APP.G=AC.createGame({seed:(Math.random()*1e9|0)+1,map:cfg.map,size:cfg.size,time:cfg.tempo,level:cfg.nivel,ghosts:cfg.fant,players:order.map((a,i)=>({artist:a,skin:!i&&APP.loja?APP.loja.skinOf(a):'',bot:i>0,name:i?'':(APP.account&&APP.account.name())||''}))});
 APP.paused=false;hudKey='';show(null);}
APP.newMatch=newMatch;
/* partida remota: online.js chama startRemote e depois atualiza APP.G a cada mensagem */
APP.startRemote=({me,G,round,wins})=>{APP.online=true;APP.me=me;APP.G=G;APP.round=round||1;APP.wins=wins||[0,0,0,0,0,0,0,0];APP.champ=-1;APP.paused=false;if(APP.loja&&G.players[me]&&!G.players[me].skin)G.players[me].skin=APP.loja.skinOf(G.players[me].a);APP.resetFx();APP.paint.reset();hudKey='';show(null);};
APP.flush=()=>{const G=APP.G;if(!G)return;const evs=G.events.splice(0);for(const e of evs){APP.emit(e);if(e.t==='over')finish(e.winner);}};
let endTimer=0;
function finish(w){if(!APP.online){if(w>=0)APP.wins[w]++;APP.champ=APP.wins.findIndex(n=>n>=APP.goal);}
 clearTimeout(endTimer);const G=APP.G;endTimer=setTimeout(()=>{if(APP.G===G||APP.online)result(G,w);},2000);}
function result(G,w){const url=APP.paint.picture(G);APP.obra=url;$('obra').src=url;const P=APP.champ>=0?G.players[APP.champ]:w>=0?G.players[w]:null;
 $('res').textContent=APP.champ>=0?AR[P.a].nome+' venceu a exposição!':P?AR[P.a].nome+(G.time<=0&&G.players.filter(q=>q.alive).length>1?' pintou mais e levou a rodada':' levou a rodada'):'Empate artístico';
 $('next').textContent=APP.online?(APP.champ>=0?'Voltar à sala':'Aguardando a próxima…'):APP.champ>=0?'Nova partida':'Próxima rodada';show('result');APP.emit({t:'result',winner:w,champ:APP.champ,me:APP.me});}
/* HUD */
let hudKey='';
function hud(){const G=APP.G,me=G.players[APP.me],t=Math.ceil(G.time);
 const key=G.players.map(p=>p.alive+':'+APP.wins[p.i]+p.a+p.name).join()+APP.round;
 if(key!==hudKey){hudKey=key;const box=$('who');box.textContent='';for(const p of G.players){const d=document.createElement('div');d.className='pl'+(p.alive?'':' out');d.style.setProperty('--c',AR[p.a].cor);const[c,g]=mk(68,62);g.drawImage((APP.sprites?APP.sprites(p):SPR[p.a])[0][p.alive?0:5],14,0,68,62,0,0,68,62);const s=document.createElement('span');const n=document.createElement('b');n.textContent=p.i===APP.me?'Você':(p.name||AR[p.a].nome);const w=document.createElement('i');const v=APP.wins[p.i]||0;w.textContent='●'.repeat(v)+'○'.repeat(Math.max(0,APP.goal-v));s.append(n,w);d.append(c,s);box.append(d);}box.classList.toggle('many',G.players.length>4);}
 $('clock').textContent=(t/60|0)+':'+String(t%60).padStart(2,'0');$('clock').classList.toggle('low',t<=30);
 $('stats').textContent='bombas '+me.max+' · alcance '+me.range+' · veloc. '+(1+Math.round((me.spd-(G.v?2.7:3.6))/(G.v?.27:.36)))+(APP.online&&window.SALA_ATUAL&&SALA_ATUAL()?' · sala '+SALA_ATUAL():'');
 equipada(me);
 botaoGato(G,me);const b=$('power'),rem=!!AC.remoteBomb(G,me);b.style.setProperty('--f',(rem?100:me.insp)+'%');b.classList.toggle('ready',me.alive&&!!(rem||me.insp>=100));b.firstElementChild.textContent=rem?'EXPLODIR':AC.PODER[me.a][0];}
/* botão do gato: só aparece montado; mostra o poder, a recarga e se há alvo */
const GATO=[null,['PULAR','#2f8fd0'],['PATADA','#f5821f'],['DISPARAR','#2fa84a']];let gatoChave='';
function botaoGato(G,me){const bt=$('gatobtn'),k=me.alive&&me.cat>0?me.cat:0,cd=me.catCd>0?me.catCd:0,pode=k&&!cd&&!!AC.catCan(G,me),
 chave=k+':'+Math.ceil(cd*10)+':'+pode;if(chave===gatoChave)return;gatoChave=chave;bt.hidden=!k;if(!k)return;
 bt.style.setProperty('--c',GATO[k][1]);bt.style.setProperty('--f',(cd?cd/AC.CATCD[k]*360:0)+'deg');bt.classList.toggle('pronto',!!pode);bt.classList.toggle('carga',!!cd);
 if(bt.dataset.k!==String(k)){bt.dataset.k=k;bt.querySelector('img').src=APP.icons['gato'+['','Azul','Laranja','Verde'][k]].toDataURL();}
 bt.querySelector('b').textContent=cd?Math.ceil(cd)+' s':GATO[k][0];bt.setAttribute('aria-label','Poder do gato: '+GATO[k][0]);}
/* o botão de bomba mostra qual está equipada e quantas cargas restam */
const NOMEB={mina:'MINA',controle:'REMOTA',nanquim:'NANQUIM',grude:'COLA'};let eqAtual=null;
function equipada(me){const t=me.alive?me.bombType||'':'',chave=t+':'+(me.bn|0);if(chave===eqAtual)return;eqAtual=chave;
 const bt=$('bomb'),ic=t&&(APP.icons[t==='controle'?'controle':'b_'+t]);bt.style.backgroundImage=ic?`url(${ic.toDataURL()})`:'';bt.classList.toggle('eq',!!ic);
 bt.textContent=t?(NOMEB[t]||t.toUpperCase())+(me.bn>1?' ×'+me.bn:''):'TINTA';}
/* laço: passo fixo */
let last=0,acc=0;
function loop(t){const dt=Math.min(.1,(t-last)/1000||0);last=t;const G=APP.G;
 if(G&&!APP.online&&!APP.paused&&(APP.screen===null||G.over)){acc+=dt;while(acc>=AC.DT){const inp=[];inp[APP.me]=Object.assign({},input,{dir:APP.steer(G,APP.me)});AC.step(G,inp);input.bomb=input.power=input.cat=false;acc-=AC.DT;}}
 if(APP.online&&APP.net)APP.net.frame(dt);
 APP.flush();APP.draw(APP.G,t/1000,Math.min(dt,.05));if(APP.G){hud();if(APP.screen===null)APP.audio.music(dt,APP.G);}
 requestAnimationFrame(loop);}
/* controles */
const pad=$('pad'),knob=$('knob'),zona=$('zona');let padId=null,cx=0,cy=0,casaX=0,casaY=0,alt=-1,ultimo=-1;
/* direcional que nasce onde o polegar encosta e vem atrás dele: não precisa levantar o dedo nem olhar para baixo */
const solta=()=>{padId=null;input.dir=-1;alt=-1;knob.style.transform='';pad.style.translate='';pad.classList.remove('on');};
function padMove(e){const d=pad.offsetWidth,raio=d*.3;let x=e.clientX-cx,y=e.clientY-cy,m=Math.hypot(x,y);
 if(m>raio){const sobra=(m-raio)/m;cx+=x*sobra;cy+=y*sobra;x-=x*sobra;y-=y*sobra;m=raio;}
 pad.style.translate=`${cx-casaX}px ${cy-casaY}px`;knob.style.transform=`translate(${x}px,${y}px)`;
 if(m<11){input.dir=-1;alt=-1;return;}
 const cur=input.dir,h=Math.abs(x),v=Math.abs(y),bias=cur===1||cur===2?1.2:cur>=0?.83:1,hz=h*bias>v,dh=x<0?1:2,dv=y<0?3:0;
 input.dir=hz?dh:dv;alt=(hz?v>h*.3&&v>11:h>v*.3&&h>11)?(hz?dv:dh):-1;}
function padDown(e){e.preventDefault();if(padId!==null&&e.pointerId!==padId&&e.currentTarget.hasPointerCapture&&e.currentTarget.hasPointerCapture(padId))return;
 solta();padId=e.pointerId;try{e.currentTarget.setPointerCapture(padId);}catch(_){}
 const r=pad.getBoundingClientRect();casaX=r.left+r.width/2;casaY=r.top+r.height/2;const meio=r.width/2+2;
 cx=Math.max(meio,Math.min(innerWidth-meio,e.clientX));cy=Math.max(meio,Math.min(innerHeight-meio,e.clientY));
 /* tocou no próprio direcional: o centro fica onde está, para o toque numa seta já andar */
 if(e.currentTarget===pad){cx=casaX;cy=casaY;}
 pad.classList.add('on');padMove(e);}
for(const el of[pad,zona].filter(Boolean)){el.addEventListener('pointerdown',padDown);el.addEventListener('pointermove',e=>{if(e.pointerId===padId)padMove(e);});
 for(const t of['pointerup','pointercancel','lostpointercapture'])el.addEventListener(t,e=>{if(e.pointerId===padId)solta();});}
addEventListener('blur',solta);
for(const id of['pad','zona','bomb','power','gatobtn'])$(id)&&$(id).addEventListener('touchstart',e=>{if(e.cancelable)e.preventDefault();},{passive:false});
/* ajuda nas quinas: se o lado pedido está fechado, usa o outro eixo do polegar, ou segue em frente até a abertura */
APP.steer=(G,i)=>{const d=input.dir,p=G&&G.players[i];if(d<0||!p||!p.alive||(p.curse>0&&p.curseK==='crise')){ultimo=d;return d;}
 const rx=Math.round(p.x),ry=Math.round(p.y),entra=(x,y)=>AC.api.canEnter(G,p,x,y);
 const aberto=k=>{const[dx,dy]=AC.DIRS[k];if(entra(rx+dx,ry+dy))return true;const off=dx?p.y-ry:p.x-rx,s=Math.sign(off),ox=dx?0:s,oy=dx?s:0;
  return Math.abs(off)>.12&&entra(rx+ox,ry+oy)&&entra(rx+dx+ox,ry+dy+oy);};
 if(aberto(d))return ultimo=d;
 if(alt>=0&&aberto(alt))return ultimo=alt;
 if(ultimo>=0&&(ultimo<1||ultimo===3)!==(d<1||d===3)&&aberto(ultimo)){const[ax,ay]=AC.DIRS[ultimo],[dx,dy]=AC.DIRS[d];
  if(entra(rx+ax,ry+ay)&&entra(rx+ax+dx,ry+ay+dy))return ultimo;}
 return d;};
$('power').addEventListener('pointerdown',e=>{e.preventDefault();input.power=true;});
$('bomb').addEventListener('pointerdown',e=>{e.preventDefault();input.bomb=true;});
$('gatobtn').addEventListener('pointerdown',e=>{e.preventDefault();input.cat=true;});
const KEYS={ArrowDown:0,s:0,ArrowLeft:1,a:1,ArrowRight:2,d:2,ArrowUp:3,w:3},held=[];
const typing=e=>/INPUT|TEXTAREA/.test(e.target.tagName);
addEventListener('keydown',e=>{if(typing(e)||APP.screen!==null)return;const k=e.key.length>1?e.key:e.key.toLowerCase();if(k in KEYS){e.preventDefault();const d=KEYS[k];if(!held.includes(d))held.push(d);input.dir=held[held.length-1];}if(k==='e'||k==='x')input.power=true;if(k==='q'||k==='Shift')input.cat=true;if(k===' '){e.preventDefault();input.bomb=true;}});
addEventListener('keyup',e=>{const k=e.key.length>1?e.key:e.key.toLowerCase();if(k in KEYS){const i=held.indexOf(KEYS[k]);if(i>=0)held.splice(i,1);input.dir=held.length?held[held.length-1]:-1;}});
addEventListener('contextmenu',e=>{if(e.target.id!=='obra'&&!typing(e))e.preventDefault();});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&APP.G&&APP.screen===null&&!APP.online){APP.paused=true;show('pause');}});
/* menu */
AR.forEach((A,i)=>{const b=document.createElement('button');b.className='card';b.style.setProperty('--c',A.cor);const[c,g]=mk(96,108);g.drawImage(SPR[i][0][0],0,0);b.append(c);const n=document.createElement('b');n.textContent=A.nome;const q=document.createElement('em');q.textContent=AC.PODER[i][0]+': '+AC.PODER[i][1];b.append(n,q);b.setAttribute('aria-pressed',i===cfg.art);b.onclick=()=>{cfg.art=i;document.querySelectorAll('#cards .card').forEach((x,j)=>x.setAttribute('aria-pressed',j===i));APP.audio.unlock();};$('cards').append(b);});
/* miniatura de cada mapa na escolha (arte/assets/mapas) */
APP.mini=id=>{const i=document.createElement('img');i.src='assets/mapas/'+id+'.jpg';i.alt='';i.width=180;i.height=132;i.decoding='async';i.draggable=false;i.onerror=()=>i.remove();return i;};
function mapPicker(){const box=$('maps'),sx=box.scrollLeft;box.textContent='';for(const id in AC.MAPS){const M=AC.MAPS[id],b=document.createElement('button');b.className='mapa';b.setAttribute('aria-pressed',id===cfg.map);const n=document.createElement('b');n.textContent=M.nome;const d=document.createElement('small');d.textContent=M.desc;b.append(APP.mini(id),n,d);b.onclick=()=>{cfg.map=id;mapPicker();};box.append(b);}box.scrollLeft=sx;txtTam();}
/* o mapa escolhido aparece na fila quando o menu abre */
const mostraMapa=()=>setTimeout(()=>{const box=$('maps'),b=box.querySelector('[aria-pressed=true]');if(b&&box.clientWidth)box.scrollLeft+=b.getBoundingClientRect().left-box.getBoundingClientRect().left-8;},60);
/* tamanho do tabuleiro: só nos mapas que crescem */
APP.txtTamanho=s=>'Mapa: '+{p:'pequeno',m:'médio',g:'grande'}[s];
function txtTam(){const b=$('tam'),ok=!!(AC.MAPS[cfg.map]||{}).tam;if(!b)return;b.disabled=!ok;b.textContent=ok?APP.txtTamanho(cfg.size):'Mapa: tamanho fixo';}
try{const s=localStorage.getItem('ac-tam');if(AC.SIZES[s])cfg.size=s;const m=localStorage.getItem('ac-mapa');if(AC.MAPS[m])cfg.map=m;
 /* uma vez só: abre a escolha nos mapas novos */
 if(!localStorage.getItem('ac-novos')){localStorage.setItem('ac-novos','1');cfg.map='noturno';localStorage.setItem('ac-mapa',cfg.map);}}catch(_){}
$('tam').onclick=()=>{cfg.size={p:'m',m:'g',g:'p'}[cfg.size];try{localStorage.setItem('ac-tam',cfg.size);}catch(_){}txtTam();};
mapPicker();$('maps').addEventListener('click',()=>{try{localStorage.setItem('ac-mapa',cfg.map);}catch(_){}});
const NIV=['Bots: fáceis','Bots: normais','Bots: difíceis'];
cfg.bots=3;try{const n=+localStorage.getItem('ac-bots');if(n>=1&&n<=7)cfg.bots=n;}catch(_){}
const qtd=()=>{$('botq').textContent='Nº de bots: '+cfg.bots;};qtd();
$('botq').onclick=()=>{cfg.bots=cfg.bots%7+1;try{localStorage.setItem('ac-bots',cfg.bots);}catch(_){}qtd();};
$('niv').onclick=e=>{cfg.nivel=(cfg.nivel+1)%3;e.target.textContent=NIV[cfg.nivel];};
$('fant').onclick=e=>{cfg.fant=!cfg.fant;e.target.textContent='Fantasmas: '+(cfg.fant?'sim':'não');};
const full=()=>{if(APP.full)APP.full.enter();};
$('play').onclick=()=>{APP.audio.unlock();full();newMatch();};
$('next').onclick=()=>{if(APP.online){if(APP.champ>=0&&APP.net)APP.net.backToRoom();return;}if(APP.champ>=0)show('menu');else newRound();};
$('pz').onclick=()=>{if(APP.G&&!APP.G.over){if(!APP.online)APP.paused=true;$('pause-aviso').hidden=!APP.online;show('pause');}};
$('resume').onclick=()=>{APP.paused=false;full();show(null);};
$('quit').onclick=()=>{if(APP.online&&APP.net)APP.net.leave();APP.online=false;APP.G=null;show('menu');};
$('tomenu').onclick=()=>$('quit').onclick();
/* sair no meio da partida: dois toques, para não sair sem querer */
let sairT=0;$('sair').onclick=e=>{const b=e.currentTarget;if(b.classList.contains('sure')){clearTimeout(sairT);b.classList.remove('sure');b.textContent='Sair';$('quit').onclick();return;}b.classList.add('sure');b.textContent='Sair mesmo?';sairT=setTimeout(()=>{b.classList.remove('sure');b.textContent='Sair';},3000);};
if(window.AndroidArte&&AndroidArte.sair){$('fechar').hidden=false;$('fechar').onclick=()=>AndroidArte.sair();}
/* quantas vitórias fecham a partida, e quanto dura cada rodada */
const RODADAS=[1,3,5],TEMPOS=[60,120,180,300],guarda=(k,v)=>{try{localStorage.setItem(k,v);}catch(_){}},le=k=>{try{return +localStorage.getItem(k);}catch(_){return 0;}};
if(RODADAS.includes(le('ac-rodadas')))cfg.rodadas=le('ac-rodadas');if(TEMPOS.includes(le('ac-tempo')))cfg.tempo=le('ac-tempo');
APP.txtRodadas=n=>'Vence com: '+n+(n>1?' vitórias':' vitória');APP.txtTempo=s=>'Tempo: '+(s/60)+' min';
const opts=()=>{$('rod').textContent=APP.txtRodadas(cfg.rodadas);$('tempo').textContent=APP.txtTempo(cfg.tempo);};
$('rod').onclick=()=>{cfg.rodadas=RODADAS[(RODADAS.indexOf(cfg.rodadas)+1)%3];guarda('ac-rodadas',cfg.rodadas);opts();};
$('tempo').onclick=()=>{cfg.tempo=TEMPOS[(TEMPOS.indexOf(cfg.tempo)+1)%4];guarda('ac-tempo',cfg.tempo);opts();};
opts();
/* opções de som: música e efeitos separados, guardados no aparelho */
const painel=$('sompainel'),txtSom=()=>{const c=APP.audio.opts();$('som-mus').textContent='Música: '+(c.mus?'ligada':'desligada');$('som-sfx').textContent='Efeitos: '+(c.sfx?'ligados':'desligados');
 $('som-mus').setAttribute('aria-pressed',c.mus);$('som-sfx').setAttribute('aria-pressed',c.sfx);};
let parou=false;const abreSom=()=>{txtSom();parou=!APP.online&&APP.G&&APP.screen===null&&!APP.paused;if(parou)APP.paused=true;painel.hidden=false;};
$('somjogo').onclick=abreSom;$('sommenu').onclick=abreSom;
for(const k of['mus','sfx'])$('som-'+k).onclick=()=>{APP.audio.set(k,!APP.audio.opts()[k]);txtSom();};
$('som-ok').onclick=()=>{painel.hidden=true;if(parou)APP.paused=false;parou=false;};
/* tremor da tela e clarões: quem pede "menos movimento" no aparelho já começa no reduzido */
APP.calmo=!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);try{const v=localStorage.getItem('ac-calmo');if(v!==null)APP.calmo=v==='1';}catch(_){}
const txtCalmo=()=>document.querySelectorAll('.calmo').forEach(b=>{b.textContent='Tremor e clarões: '+(APP.calmo?'reduzidos':'normais');b.setAttribute('aria-pressed',APP.calmo);});
document.querySelectorAll('.calmo').forEach(b=>b.onclick=()=>{APP.calmo=!APP.calmo;guarda('ac-calmo',APP.calmo?1:0);txtCalmo();});txtCalmo();
/* câmera do modo em pé: inteira (como sempre) ou perto, com minimapa. Fica guardada no aparelho. */
APP.camera='inteira';try{if(localStorage.getItem('ac-camera')==='perto')APP.camera='perto';}catch(_){}
const txtCam=()=>document.querySelectorAll('.cam').forEach(b=>{b.textContent='Câmera: '+APP.camera;b.setAttribute('aria-label','Câmera com o celular em pé: '+APP.camera);});
document.querySelectorAll('.cam').forEach(b=>b.onclick=()=>{APP.camera=APP.camera==='perto'?'inteira':'perto';guarda('ac-camera',APP.camera);txtCam();});txtCam();
$('mute').onclick=e=>{e.target.textContent=APP.audio.toggle()?'Som: desligado':'Som: ligado';};
show('menu');mostraMapa();requestAnimationFrame(loop);
})();
