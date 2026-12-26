'use strict';
/* laço, menus, HUD, controles */
(()=>{
const AR=ARTISTS,cfg=APP.cfg,input=APP.input;
function show(id){APP.screen=id;document.querySelectorAll('.screen').forEach(s=>s.hidden=s.id!==id);document.body.classList.toggle('playing',!id);input.dir=-1;input.bomb=input.power=false;}
APP.show=show;
/* partida local (contra bots) */
function newMatch(){APP.online=false;APP.me=0;APP.goal=cfg.rodadas;APP.wins=[0,0,0,0,0,0,0,0];APP.round=0;newRound();}
function newRound(){APP.round++;APP.champ=-1;APP.resetFx();APP.paint.reset();
 if(APP.round===1){const o=AR.map((_,i)=>i).filter(i=>i!==cfg.art);for(let i=o.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[o[i],o[j]]=[o[j],o[i]];}APP.rivals=o.slice(0,cfg.bots);}
 const order=[cfg.art,...APP.rivals];
 APP.G=AC.createGame({seed:(Math.random()*1e9|0)+1,map:cfg.map,time:cfg.tempo,level:cfg.nivel,ghosts:cfg.fant,players:order.map((a,i)=>({artist:a,skin:!i&&APP.loja?APP.loja.skinOf(a):'',bot:i>0,name:i?'':(APP.account&&APP.account.name())||''}))});
 APP.paused=false;hudKey='';show(null);}
APP.newMatch=newMatch;
/* partida remota: online.js chama startRemote e depois atualiza APP.G a cada mensagem */
APP.startRemote=({me,G,round,wins})=>{APP.online=true;APP.me=me;APP.G=G;APP.round=round||1;APP.wins=wins||[0,0,0,0,0,0,0,0];APP.champ=-1;APP.paused=false;if(APP.loja&&G.players[me]&&!G.players[me].skin)G.players[me].skin=APP.loja.skinOf(G.players[me].a);APP.resetFx();APP.paint.reset();hudKey='';show(null);};
APP.flush=()=>{const G=APP.G;if(!G)return;const evs=G.events.splice(0);for(const e of evs){APP.emit(e);if(e.t==='over')finish(e.winner);}};
let endTimer=0;
function finish(w){if(!APP.online){if(w>=0)APP.wins[w]++;APP.champ=APP.wins.findIndex(n=>n>=APP.goal);}
 clearTimeout(endTimer);const G=APP.G;endTimer=setTimeout(()=>{if(APP.G===G||APP.online)result(G,w);},2000);}
function result(G,w){const url=APP.paint.picture(G);APP.obra=url;$('obra').src=url;const P=APP.champ>=0?G.players[APP.champ]:w>=0?G.players[w]:null;
 $('res').textContent=APP.champ>=0?AR[P.a].nome+' venceu a exposição!':P?AR[P.a].nome+' levou a rodada':'Empate artístico';
 $('next').textContent=APP.online?(APP.champ>=0?'Voltar à sala':'Aguardando a próxima…'):APP.champ>=0?'Nova partida':'Próxima rodada';show('result');APP.emit({t:'result',winner:w,champ:APP.champ,me:APP.me});}
/* HUD */
let hudKey='';
function hud(){const G=APP.G,me=G.players[APP.me],t=Math.ceil(G.time);
 const key=G.players.map(p=>p.alive+':'+APP.wins[p.i]+p.a+p.name).join()+APP.round;
 if(key!==hudKey){hudKey=key;const box=$('who');box.textContent='';for(const p of G.players){const d=document.createElement('div');d.className='pl'+(p.alive?'':' out');d.style.setProperty('--c',AR[p.a].cor);const[c,g]=mk(68,62);g.drawImage((APP.sprites?APP.sprites(p):SPR[p.a])[0][p.alive?0:5],14,0,68,62,0,0,68,62);const s=document.createElement('span');const n=document.createElement('b');n.textContent=p.i===APP.me?'Você':(p.name||AR[p.a].nome);const w=document.createElement('i');const v=APP.wins[p.i]||0;w.textContent='●'.repeat(v)+'○'.repeat(Math.max(0,APP.goal-v));s.append(n,w);d.append(c,s);box.append(d);}box.classList.toggle('many',G.players.length>4);}
 $('clock').textContent=(t/60|0)+':'+String(t%60).padStart(2,'0');$('clock').classList.toggle('low',t<=30);
 $('stats').textContent='bombas '+me.max+' · alcance '+me.range+' · veloc. '+(1+Math.round((me.spd-(G.v?2.7:3.6))/(G.v?.27:.36)))+(APP.online&&window.SALA_ATUAL&&SALA_ATUAL()?' · sala '+SALA_ATUAL():'');
 const b=$('power'),rem=!!AC.remoteBomb(G,me);b.style.setProperty('--f',(rem?100:me.insp)+'%');b.classList.toggle('ready',me.alive&&(rem||me.insp>=100));b.firstElementChild.textContent=rem?'EXPLODIR':AC.PODER[me.a][0];}
/* laço: passo fixo */
let last=0,acc=0;
function loop(t){const dt=Math.min(.1,(t-last)/1000||0);last=t;const G=APP.G;
 if(G&&!APP.online&&!APP.paused&&(APP.screen===null||G.over)){acc+=dt;while(acc>=AC.DT){const inp=[];inp[APP.me]=input;AC.step(G,inp);input.bomb=input.power=false;acc-=AC.DT;}}
 if(APP.online&&APP.net)APP.net.frame(dt);
 APP.flush();APP.draw(APP.G,t/1000,Math.min(dt,.05));if(APP.G){hud();if(APP.screen===null)APP.audio.music(dt,APP.G);}
 requestAnimationFrame(loop);}
/* controles */
const pad=$('pad'),knob=$('knob');let padId=null;
function padMove(e){const r=pad.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2,m=Math.hypot(x,y),k=Math.min(1,r.width*.32/(m||1));knob.style.transform=`translate(${x*k}px,${y*k}px)`;if(m<r.width*.09){input.dir=-1;return;}
 const cur=input.dir,h=Math.abs(x),v=Math.abs(y),bias=cur===1||cur===2?1.25:cur>=0?.8:1;input.dir=h*bias>v?(x<0?1:2):(y<0?3:0);}
pad.addEventListener('pointerdown',e=>{e.preventDefault();padId=e.pointerId;try{pad.setPointerCapture(padId);}catch(_){}padMove(e);});
pad.addEventListener('pointermove',e=>{if(e.pointerId===padId)padMove(e);});
const padEnd=e=>{if(e.pointerId===padId){padId=null;input.dir=-1;knob.style.transform='';}};
pad.addEventListener('pointerup',padEnd);pad.addEventListener('pointercancel',padEnd);
$('power').addEventListener('pointerdown',e=>{e.preventDefault();input.power=true;});
$('bomb').addEventListener('pointerdown',e=>{e.preventDefault();input.bomb=true;});
const KEYS={ArrowDown:0,s:0,ArrowLeft:1,a:1,ArrowRight:2,d:2,ArrowUp:3,w:3},held=[];
const typing=e=>/INPUT|TEXTAREA/.test(e.target.tagName);
addEventListener('keydown',e=>{if(typing(e)||APP.screen!==null)return;const k=e.key.length>1?e.key:e.key.toLowerCase();if(k in KEYS){e.preventDefault();const d=KEYS[k];if(!held.includes(d))held.push(d);input.dir=held[held.length-1];}if(k==='e'||k==='x')input.power=true;if(k===' '){e.preventDefault();input.bomb=true;}});
addEventListener('keyup',e=>{const k=e.key.length>1?e.key:e.key.toLowerCase();if(k in KEYS){const i=held.indexOf(KEYS[k]);if(i>=0)held.splice(i,1);input.dir=held.length?held[held.length-1]:-1;}});
addEventListener('contextmenu',e=>{if(e.target.id!=='obra'&&!typing(e))e.preventDefault();});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&APP.G&&APP.screen===null&&!APP.online){APP.paused=true;show('pause');}});
/* menu */
AR.forEach((A,i)=>{const b=document.createElement('button');b.className='card';b.style.setProperty('--c',A.cor);const[c,g]=mk(96,108);g.drawImage(SPR[i][0][0],0,0);b.append(c);const n=document.createElement('b');n.textContent=A.nome;const q=document.createElement('em');q.textContent=AC.PODER[i][0]+': '+AC.PODER[i][1];b.append(n,q);b.setAttribute('aria-pressed',i===cfg.art);b.onclick=()=>{cfg.art=i;document.querySelectorAll('#cards .card').forEach((x,j)=>x.setAttribute('aria-pressed',j===i));APP.audio.unlock();};$('cards').append(b);});
function mapPicker(){const box=$('maps');box.textContent='';for(const id in AC.MAPS){const M=AC.MAPS[id],b=document.createElement('button');b.className='mapa';b.setAttribute('aria-pressed',id===cfg.map);const n=document.createElement('b');n.textContent=M.nome;const d=document.createElement('small');d.textContent=M.desc;b.append(n,d);b.onclick=()=>{cfg.map=id;mapPicker();};box.append(b);}}
mapPicker();
const NIV=['Bots: fáceis','Bots: normais','Bots: difíceis'];
cfg.bots=3;try{const n=+localStorage.getItem('ac-bots');if(n>=1&&n<=7)cfg.bots=n;}catch(_){}
const qtd=()=>{$('botq').textContent='Nº de bots: '+cfg.bots;};qtd();
$('botq').onclick=()=>{cfg.bots=cfg.bots%7+1;try{localStorage.setItem('ac-bots',cfg.bots);}catch(_){}qtd();};
$('niv').onclick=e=>{cfg.nivel=(cfg.nivel+1)%3;e.target.textContent=NIV[cfg.nivel];};
$('fant').onclick=e=>{cfg.fant=!cfg.fant;e.target.textContent='Fantasmas: '+(cfg.fant?'sim':'não');};
const full=()=>{if(APP.full)APP.full.enter();};
$('play').onclick=()=>{APP.audio.unlock();full();newMatch();};
$('next').onclick=()=>{if(APP.online){if(APP.champ>=0&&APP.net)APP.net.backToRoom();return;}if(APP.champ>=0)show('menu');else newRound();};
$('pz').onclick=()=>{if(APP.G&&!APP.G.over){if(!APP.online)APP.paused=true;show('pause');}};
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
$('mute').onclick=e=>{e.target.textContent=APP.audio.toggle()?'Som: desligado':'Som: ligado';};
show('menu');requestAnimationFrame(loop);
})();
