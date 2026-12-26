/* Arte & Caos — modo online. Define APP.net {frame(dt), leave(), backToRoom()}. O servidor manda; aqui só
 * mostramos o estado (com interpolação) e prevemos o próprio boneco. */
(()=>{
'use strict';
/* ÚNICO lugar com o endereço do servidor. Em localhost ou *.onrender.com usa a própria origem. */
const SERVIDOR='https://rabo-solto.onrender.com';
/* Servidor único dos jogos: o Arte & Caos atende em /arte/. O endereço antigo (arte-e-caos) e o localhost seguem na raiz. */
const H=location.hostname,RAIZ=H==='localhost'||H==='127.0.0.1'||H==='arte-e-caos.onrender.com';
const MESMA=/^https?:$/.test(location.protocol)&&(RAIZ||H==='rabo-solto.onrender.com');
const CAMINHO=MESMA&&RAIZ?'/socket.io':'/arte/socket.io';
const URL_SRV=MESMA?'':SERVIDOR;
const BASE=(document.currentScript&&document.currentScript.src||'client/online.js').replace(/online\.js.*$/,'');
const FALAS=['Bora!','Boa!','Que obra!','Ops...','Peraí','Vem que tem','Sem chance','Kkkkk','Mais uma?','Valeu!'];
const NIVEL=['fáceis','normais','difíceis'];
const DT=1/60,DELAY=6;

let sock=null,libP=null,room=null,me=null; /* me = {code,token} */
const VERSAO=4; /* 3 = tabuleiros grandes; 4 = museu à noite, ateliê flutuante, carnaval, circo e cordel */
let entryMode='create',artist=APP.cfg.art,busy=false,log=[];
/* estado da partida */
let M=null; /* {round,idx,q,playK,newest,latest,base,pred,hist,k,acc,seq,sentAt,off,sent,pend,rtt} */

/* ---------- utilidades ---------- */
const clone=o=>JSON.parse(JSON.stringify(o));
const h=(tag,props,...kids)=>{const e=document.createElement(tag);for(const k in props||{}){if(k==='class')e.className=props[k];else if(k.startsWith('on'))e[k]=props[k];else e.setAttribute(k,props[k]);}
 for(const c of kids)if(c!==null&&c!==undefined&&c!==false)e.append(c);return e;};
const store={get(s,k){try{return window[s].getItem(k);}catch(_){return null;}},set(s,k,v){try{v===null?window[s].removeItem(k):window[s].setItem(k,v);}catch(_){}}};
const full=()=>{try{APP.full&&APP.full.enter();}catch(_){}};
const unlock=()=>{try{APP.audio.unlock();}catch(_){}};
const accountName=()=>{try{return APP.account&&APP.account.name()||'';}catch(_){return '';}};
const linkOf=code=>(/^https?:$/.test(location.protocol)&&H!=='appassets.androidplatform.net'?location.origin+location.pathname:'https://amaracutaiacultural.github.io/jogos/arte/')+'?sala='+code;
function setUrl(code){try{const u=new URL(location.href);code?u.searchParams.set('sala',code):u.searchParams.delete('sala');history.replaceState(history.state,'',u);}catch(_){}}
function remember(v){const s=v?JSON.stringify(v):null;store.set('sessionStorage','ac-sala',s);store.set('localStorage','ac-sala',s);}
const saved=s=>{try{return JSON.parse(store.get(s,'ac-sala'));}catch(_){return null;}};

/* ---------- conexão ---------- */
function lib(){if(window.io)return Promise.resolve();return libP||(libP=new Promise((ok,no)=>{const s=h('script',{src:BASE+'vendor/socket.io.min.js'});s.onload=ok;s.onerror=()=>{libP=null;s.remove();no(new Error('lib'));};document.head.append(s);}));}
async function connect(){await lib();if(!sock){sock=window.io(URL_SRV||undefined,{path:CAMINHO,transports:['websocket','polling'],reconnectionDelay:600,reconnectionDelayMax:3000,timeout:20000});wire(sock);}
 if(sock.connected)return;if(!sock.active)sock.connect();
 await new Promise((ok,no)=>{const t=setTimeout(()=>{sock.off('connect',f);no(new Error('tempo'));},75000),f=()=>{clearTimeout(t);ok();};sock.once('connect',f);});}
function ask(ev,data){if(ev==='create'||ev==='join')data=Object.assign({v:VERSAO},data);return new Promise(ok=>sock.timeout(15000).emit(ev,data,(err,r)=>ok(err?{erro:'O servidor não respondeu.'}:r||{})));}
function wire(s){
 s.on('connect',()=>{status('');if(me&&room){ask('join',{code:me.code,token:me.token,strong:true}).then(r=>{if(r.erro){if(r.nao)lost('A sala não existe mais (o servidor pode ter reiniciado).');else status(r.erro);}});}});
 s.on('disconnect',why=>{if(!me)return;status('Conexão caiu. Reconectando…');if(why==='io server disconnect')s.connect();});
 s.on('room',onRoom);s.on('full',onFull);s.on('s',onSnap);s.on('say',onSay);
 s.on('count',n=>count(n));
 s.on('toast',t=>APP.toast&&APP.toast(t));
 s.on('gone',t=>lost(t));
}
function lost(msg){reset();APP.online=false;APP.G=null;APP.show('menu');status(msg,4000);}
function reset(){me=null;room=null;M=null;log=[];remember(null);setUrl(null);document.body.classList.remove('on-match');tray.hidden=true;status('');}
function leave(){if(sock&&sock.connected)sock.emit('leave',{},()=>{});else if(sock){sock.disconnect();}reset();}

/* ---------- avisos ---------- */
const bar=h('div',{id:'on-status',hidden:'',role:'status'}),big=h('div',{id:'on-count',hidden:''});
let barT=0,countT=0;
function status(t,ms){clearTimeout(barT);bar.textContent=t||'';bar.hidden=!t;if(t&&ms)barT=setTimeout(()=>status(''),ms);}
function count(n){clearTimeout(countT);big.textContent=n;big.hidden=false;countT=setTimeout(()=>big.hidden=true,950);}

/* ---------- tela de entrada ---------- */
const entry=h('div',{id:'on-entry',class:'screen on-screen',hidden:''}),lobbyEl=h('div',{id:'on-room',class:'screen on-screen',hidden:''});
function artistPicker(current,pick){const box=h('div',{class:'on-artists'});ARTISTS.forEach((A,i)=>{const[c,g]=mk(96,108);g.drawImage(SPR[i][0][0],0,0);
  const b=h('button',{class:'on-art',type:'button','aria-pressed':i===current,'data-art':i,onclick:()=>pick(i)},c,h('b',null,A.nome));b.style.setProperty('--c',A.cor);box.append(b);});return box;}
function openEntry(mode,code){entryMode=mode;busy=false;const nick=h('input',{id:'on-nick',maxlength:14,autocomplete:'off',enterkeyhint:'done',placeholder:'seu apelido'});
 nick.value=accountName()||store.get('localStorage','ac-nick')||'';
 const codeIn=h('input',{id:'on-code',maxlength:6,autocomplete:'off',autocapitalize:'characters',spellcheck:'false',placeholder:'4 números',enterkeyhint:'go'});codeIn.value=code||'';
 codeIn.oninput=()=>codeIn.value=codeIn.value.toUpperCase().replace(/[^A-Z0-9]/g,'');
 const err=h('p',{id:'on-err',class:'on-err'});
 const go=h('button',{class:'btn go',id:'on-go',type:'submit'},mode==='create'?'Criar sala':'Entrar');
 const art=h('div');const draw=()=>{art.textContent='';art.append(artistPicker(artist,i=>{artist=i;draw();unlock();}));};draw();
 const form=h('form',{class:'on-form',novalidate:'',onsubmit:e=>{e.preventDefault();enter(nick.value,codeIn.value,err,go);}},
  h('div',{class:'on-fields'},h('label',null,'Apelido',nick),mode==='join'?h('label',null,'Código da sala',codeIn):null),
  art,err,h('div',{class:'row'},go,h('button',{class:'btn',type:'button',onclick:()=>{reset();APP.show('menu');}},'Voltar')));
 entry.textContent='';entry.append(h('div',{class:'on-sheet'},h('h2',null,mode==='create'?'Abrir um ateliê':'Entrar num ateliê'),h('p',null,'Sem cadastro. Até 8 artistas por sala.'),form));
 APP.show('on-entry');}
async function enter(nick,code,err,btn){if(busy)return;unlock();full();
 if(entryMode==='join'&&code.length!==4&&code.length!==6){err.textContent='O código tem 4 números.';return;}
 busy=true;btn.disabled=true;err.textContent='Conectando…';const slow=setTimeout(()=>err.textContent='Acordando o servidor… pode levar até um minuto.',4000);
 try{await connect();clearTimeout(slow);
  nick=nick.trim();store.set('localStorage','ac-nick',nick);
  const old=saved('localStorage');
  const r=await ask(entryMode==='create'?'create':'join',{nick,artist,code,token:old&&old.code===code?old.token:undefined});
  if(APP.screen!=='on-entry'){if(!r.erro)sock.emit('leave',{},()=>{});return;}
  if(r.erro)err.textContent=r.erro;else joined(r);
 }catch(_){err.textContent='Não consegui falar com o servidor. Verifique a internet e tente de novo.';}
 finally{clearTimeout(slow);busy=false;btn.disabled=false;}}
function joined(r){me={code:r.code,token:r.token};remember(me);setUrl(r.code);if(!APP.online){APP.show('on-room');renderRoom();}}
async function resume(s,strong){try{await connect();const r=await ask('join',{code:s.code,token:s.token,strong});if(r.erro){reset();status(r.erro,4000);return;}joined(r);}catch(_){status('Servidor indisponível.',4000);}}

/* ---------- sala ---------- */
function onRoom(r){room=r;if(r.cfg&&r.cfg.goal)APP.goal=r.cfg.goal;if(!me)return;
 const eu=r.members.find(m=>m.id===r.you),sk=eu&&APP.loja?APP.loja.skinOf(eu.artist):'';if(eu&&r.phase==='lobby'&&eu.skin!==sk)send('set',{skin:sk});
 if(r.phase==='lobby'){const G=APP.G;
  if(APP.online&&G&&!(G.over&&APP.champ>=0))backToRoom();
  else if(M&&!APP.online)M=null;}
 if(APP.screen==='on-room')renderRoom();}
function onSay(d){log.push(d);const q=APP.online&&APP.G&&APP.G.players[d.idx];if(d.free&&q&&q.alive)APP.paint.write(q.x,q.y,d.text,q.a);if(log.length>5)log.shift();
 if(APP.online&&APP.G){if(d.idx>=0&&APP.G.players[d.idx])APP.say(d.idx,d.text);else APP.toast(d.nick+': '+d.text);}
 else if(APP.screen==='on-room')renderRoom();}
function share(){const url=linkOf(room.code);
 const fallback=()=>{const i=lobbyEl.querySelector('.on-link');if(i){i.hidden=false;i.value=url;i.focus();i.select();}};
 if(navigator.share)navigator.share({title:'Arte & Caos',text:'Entra no meu ateliê: '+room.code,url}).catch(e=>{if(e.name!=='AbortError')fallback();});
 else if(navigator.clipboard)navigator.clipboard.writeText(url).then(()=>status('Link copiado!',1800),fallback);
 else fallback();}
function renderRoom(){
 const top=lobbyEl.scrollTop,sx=lobbyEl.querySelector('.on-maps')?.scrollLeft||0;
 lobbyEl.textContent='';
 if(!room){lobbyEl.append(h('div',{class:'on-sheet'},h('p',null,'Entrando na sala…')));return;}
 const self=room.members.find(m=>m.id===room.you)||{},host=room.host===room.you,lobby=room.phase==='lobby';
 const send=(ev,d)=>sock.emit(ev,d||{});
 if(lobby&&!host&&self.id&&!self.ready)send('set',{ready:true}); /* o convidado não precisa apertar nada */
 const people=h('ul',{class:'on-people'});
 for(const m of room.members){const A=ARTISTS[m.artist];const[c,g]=mk(68,62);g.drawImage(SPR[m.artist][0][0],14,0,68,62,0,0,68,62);
  const tag=!m.on?'reconectando…':m.id===room.host?'dono da sala':m.playing&&!lobby?'jogando':m.ready?'na sala':'chegando';
  const li=h('li',{class:(m.ready||m.id===room.host)&&m.on?'ok':''},c,h('span',null,h('b',null,m.nick+(m.id===room.you?' (você)':'')),h('small',null,A.nome+' · '+tag)));li.style.setProperty('--c',A.cor);people.append(li);}
 for(let i=0;i<room.bots;i++)people.append(h('li',{class:'ok bot'},h('span',null,h('b',null,'Bot '+(i+1)),h('small',null,'assistente do ateliê'))));
 const c=room.cfg,dis=host&&lobby?{}:{disabled:''};
 const maps=h('div',{class:'on-maps'});for(const id in AC.MAPS){const Mp=AC.MAPS[id];maps.append(h('button',{class:'mapa','data-map':id,'aria-pressed':id===c.map,...dis,onclick:()=>send('cfg',{map:id})},APP.mini(id),h('b',null,Mp.nome),h('small',null,Mp.desc)));}
 const opts=h('div',{class:'row on-opts'},
  h('span',{class:'on-step'},h('button',{class:'btn',id:'on-bless','aria-label':'Menos bots',...dis,onclick:()=>send('cfg',{bots:Math.max(0,room.bots-1)})},'−'),h('b',{id:'on-bots'},'Bots: '+room.bots),
   h('button',{class:'btn',id:'on-bmore','aria-label':'Mais bots',...dis,onclick:()=>send('cfg',{bots:Math.min(room.max-room.members.length,room.bots+1)})},'+')),
  AC.MAPS[c.map]&&AC.MAPS[c.map].tam?h('button',{class:'btn',id:'on-size',...dis,onclick:()=>send('cfg',{size:{p:'m',m:'g',g:'p'}[c.size||'m']})},APP.txtTamanho(c.size||'m')):'',
  h('button',{class:'btn',...dis,onclick:()=>send('cfg',{level:(c.level+1)%3})},'Nível: '+NIVEL[c.level]),
  h('button',{class:'btn',...dis,onclick:()=>send('cfg',{ghosts:!c.ghosts})},'Fantasmas: '+(c.ghosts?'sim':'não')),
  h('button',{class:'btn',id:'on-goal',...dis,onclick:()=>send('cfg',{goal:{1:3,3:5,5:1}[c.goal]})},APP.txtRodadas(c.goal)),
  h('button',{class:'btn',id:'on-time',...dis,onclick:()=>send('cfg',{time:{60:120,120:180,180:300,300:60}[c.time]})},APP.txtTempo(c.time)));
 let main;
 if(!lobby)main=h('p',{class:'on-wait'},room.phase==='count'?'Preparando as tintas…':'Partida em andamento. Você entra na próxima.');
 else if(host){const waiting=room.members.some(m=>m.id!==room.you&&m.on&&!m.ready);
  main=h('button',{class:'btn go',id:'on-start',onclick:()=>{unlock();full();ask('start',{}).then(r=>r.erro&&status(r.erro,3000));}},waiting?'Começar (esperando)':'Começar');}
 else main=h('p',{class:'on-wait',id:'on-espera'},'Esperando o dono começar…');
 const talk=h('div',{class:'on-talk'},...FALAS.map((t,i)=>h('button',{type:'button',onclick:()=>send('say',{m:i})},t)));
 const chat=h('div',{class:'on-log','aria-live':'polite'},...log.map(l=>h('div',null,h('b',null,l.nick+': '),l.text)));
 lobbyEl.append(h('div',{class:'on-sheet on-wide'},
  h('header',null,h('div',null,h('small',null,'código da sala'),h('strong',{id:'on-roomcode'},room.code)),h('button',{class:'btn',id:'on-share',onclick:share},'Convidar'),
   h('button',{class:'btn',id:'on-leave',onclick:()=>{leave();APP.show('menu');}},'Sair')),
  h('input',{class:'on-link',readonly:'',hidden:'','aria-label':'Link da sala'}),
  h('div',{class:'on-cols'},
   h('section',null,h('h3',null,'Artistas '+(room.members.length+room.bots)+'/'+room.max),people,chat,talk),
   h('section',null,h('h3',null,'Seu artista'),artistPicker(self.artist,i=>lobby&&send('set',{artist:i})),h('h3',null,host?'Cenário e regras (você escolhe)':'Cenário e regras (o dono escolhe)'),maps,opts)),
  h('div',{class:'on-foot'},main)));
 maps.scrollLeft=sx;lobbyEl.scrollTop=top;
}
function backToRoom(){M=null;document.body.classList.remove('on-match');tray.hidden=true;APP.online=false;APP.G=null;if(me){APP.show('on-room');renderRoom();}else APP.show('menu');}

/* ---------- partida ---------- */
function onFull(m){
 const G=m.G;G.events=[];AC.use(G);
 M={round:m.r,idx:m.me,q:[],playK:m.k,appliedK:m.k,newest:m.k,latest:clone(G),base:null,W:null,hist:{},k:0,acc:0,seq:0,sentAt:{},off:{x:0,y:0},sent:null,sentT:0,pend:null};
 APP.startRemote({me:m.me,G,round:m.r,wins:m.wins});APP.champ=m.champ;document.body.classList.add('on-match');
 /* refaz a pintura de quem entrou no meio (os ouvintes de som podem ignorar e.replay) */
 if(m.hist.length){for(const e of m.hist){const ev=decode(e,G);ev.replay=true;APP.emit(ev);}APP.resetFx();}
 if(m.over)G.events.push({t:'over',winner:G.winner});
 M.base=basis(G);M.W=world();
}
function decode(e,G){return Array.isArray(e)?{t:'stroke',p:e[1],a:G.players[e[1]].a,x0:e[2],y0:e[3],x1:e[4],y1:e[5],brush:e[6],tint:e[7]}:{...e};}
function apply(G,d){for(const k in d)if(k!=='players'&&k!=='grid')G[k]=d[k];
 if(d.grid){const C=G.cols||15;for(const[i,c]of d.grid)G.grid[i/C|0][i%C]=c;}
 for(const i in d.players)Object.assign(G.players[i],d.players[i]);}
function onSnap(s){if(!M||s.r!==M.round||!APP.online)return;
 M.newest=s.k;apply(M.latest,clone(s.d));M.q.push(s);
 reconcile(s.a&&s.a[M.idx]);
 /* aba escondida ou engasgo grande: aplica tudo já, sem efeitos antigos */
 if(document.hidden||M.q.length>30){restore(APP.G);while(M.q.length)consume(M.q.shift(),M.q.length>0);M.playK=s.k;M.base=basis(APP.G);APP.flush();}}
function consume(s,old){const G=APP.G;apply(G,clone(s.d));M.appliedK=s.k;
 if(s.w){APP.wins=s.w.slice();APP.champ=s.c;}
 for(const e of s.e){const ev=decode(e,G);if(old&&!/^(splat|wall|stroke|over)$/.test(ev.t))continue;G.events.push(ev);}}
const basis=G=>({p:G.players.map(p=>({x:p.x,y:p.y})),b:new Map(G.bombs.map(b=>[b.id,{x:b.x,y:b.y}]))});
/* desfaz o que foi só visual (interpolação/predição) antes de aplicar o que veio do servidor */
function restore(G){if(!G||!M.base)return;G.bombs=G.bombs.filter(b=>b.id!==-1);
 M.base.p.forEach((q,i)=>{G.players[i].x=q.x;G.players[i].y=q.y;});for(const b of G.bombs){const q=M.base.b.get(b.id);if(q){b.x=q.x;b.y=q.y;}}
 if(M.baseSelf){Object.assign(G.players[M.idx],M.baseSelf);M.baseSelf=null;}}

/* --- predição: o mesmo motor, num mundo só com o meu boneco --- */
function world(){const L=M.latest,p=L.players[M.idx];if(!p)return null;
 const bombs=L.bombs.filter(b=>!b.fly).map(b=>({...b,t:1e9,pass:b.pass.slice()}));
 if(M.pend&&!bombs.some(b=>Math.round(b.x)===M.pend.x&&Math.round(b.y)===M.pend.y))bombs.push({...M.pend.bomb,t:1e9,pass:[M.idx]});
 /* os outros ficam na lista (mapas usam os índices), mas fora de ação */
 const players=L.players.map((q,i)=>i===M.idx?{...q,bot:false,cells:{},think:0}:{...q,alive:false,ghost:false,cells:{}});
 return{...L,players,bombs,grid:L.grid.map(r=>r.map(c=>c&&{...c})),fires:[],items:[],events:[],feat:clone(L.feat||[]),m:clone(L.m||{}),fall:1e9,over:false,winner:-1,spiral:L.spiral};}
function simStep(W,dir){if(!W)return;const p=W.players[M.idx];if(!p.alive&&!p.ghost)return;const inp=[];inp[M.idx]={dir,bomb:false,power:false,cat:false};
 /* over=true com o boneco vivo: o motor não roda eventos do mapa (quem decide é o servidor) */
 W.over=!!p.alive;try{AC.step(W,inp);}catch(err){console.warn('predição',err);}W.events.length=0;}
function reconcile(ack){if(!M.W)return;const old=M.W.players[M.idx];const W=world();let from=M.k;
 if(ack&&ack[0]&&M.sentAt[ack[0]]!==undefined)from=Math.max(M.k-90,Math.min(M.k,M.sentAt[ack[0]]+ack[1]));
 for(let i=from;i<M.k;i++)simStep(W,M.hist[i]??-1);
 M.W=W;const p=W.players[M.idx];if(!ack)return;
 M.off.x+=old.x-p.x;M.off.y+=old.y-p.y;if(Math.hypot(M.off.x,M.off.y)>1.2||old.ghost!==p.ghost)M.off.x=M.off.y=0;}
function input(){const inp=APP.input,now=performance.now(),dir=APP.screen===null?APP.steer(M.W||APP.G,M.idx):-1,br=inp.brush|0,ti=inp.tint|0,b=inp.bomb,pw=inp.power,gt=inp.cat;inp.bomb=inp.power=inp.cat=false;
 const key=dir+':'+br+':'+ti,changed=!M.sent||M.sent.key!==key||b||pw||gt;
 if(changed){M.seq++;M.sentAt[M.seq]=M.k;delete M.sentAt[M.seq-200];M.sent={key,msg:{r:M.round,s:M.seq,d:dir,br,ti}};sock.emit('in',{...M.sent.msg,b:b?1:0,p:pw?1:0,g:gt?1:0});M.sentT=now;
  if(b)predictBomb();}
 else if(now-M.sentT>500&&sock.connected){sock.emit('in',M.sent.msg);M.sentT=now;}
 return dir;}
/* a bomba aparece na hora; o servidor confirma (ou ela some) */
function predictBomb(){const p=M.W&&M.W.players[M.idx],L=M.latest;if(!p||!p.alive||L.intro>0||(p.curse>0&&p.curseK==='bloqueio'))return;
 const x=Math.round(p.x),y=Math.round(p.y);if(L.grid[y][x]||L.bombs.some(b=>Math.round(b.x)===x&&Math.round(b.y)===y)||L.bombs.filter(b=>b.o===M.idx).length>=p.max)return;
 const bomb={id:-1,x,y,o:M.idx,r:p.range,t:2.5,vx:0,vy:0,type:p.bombType,pass:[M.idx]};
 M.pend={x,y,bomb,until:performance.now()+900};M.W.bombs.push({...bomb,t:1e9,pass:[M.idx]});}

function frame(dt){const G=APP.G;if(!M||!G||!sock)return;
 restore(G);
 M.playK+=dt*60;const target=M.newest-DELAY,err=target-M.playK;
 if(Math.abs(err)>30)M.playK=target;else M.playK+=err*Math.min(1,dt*2);
 while(M.q.length&&M.q[0].k<=M.playK)consume(M.q.shift());
 M.base=basis(G);
 /* interpolação entre o último aplicado e o próximo */
 const next=M.q[0];
 if(next){const a=Math.max(0,Math.min(1,(M.playK-M.appliedK)/(next.k-M.appliedK||1)));
  const lerp=(o,n)=>{const nx=n.x??o.x,ny=n.y??o.y;if(Math.abs(nx-o.x)+Math.abs(ny-o.y)<1.5){o.x+=(nx-o.x)*a;o.y+=(ny-o.y)*a;}};
  for(const i in next.d.players)if(+i!==M.idx)lerp(G.players[i],next.d.players[i]);
  if(next.d.bombs)for(const b of G.bombs){const n=next.d.bombs.find(q=>q.id===b.id);if(n)lerp(b,n);}}
 for(const f of G.fires)f.t=Math.max(.01,f.t-dt);
 /* meu boneco */
 M.acc=Math.min(.25,M.acc+dt);while(M.acc>=DT){M.acc-=DT;const dir=input();M.hist[M.k]=dir;delete M.hist[M.k-200];simStep(M.W,dir);M.k++;}
 const s=G.players[M.idx],p=M.W&&M.W.players[M.idx],auth=M.latest.players[M.idx];
 if(s&&p){const k=Math.exp(-dt*10);M.off.x*=k;M.off.y*=k;
  if(auth.alive&&s.alive||auth.ghost&&s.ghost){M.baseSelf={x:s.x,y:s.y,dir:s.dir,anim:s.anim};s.x=p.x+M.off.x;s.y=p.y+M.off.y;s.dir=p.dir;s.anim=p.anim;}}
 if(M.pend){if(performance.now()>M.pend.until||M.latest.bombs.some(b=>b.o===M.idx&&Math.round(b.x)===M.pend.x&&Math.round(b.y)===M.pend.y)&&G.bombs.some(b=>b.o===M.idx&&Math.round(b.x)===M.pend.x&&Math.round(b.y)===M.pend.y))M.pend=null;
  else if(!G.bombs.some(b=>Math.round(b.x)===M.pend.x&&Math.round(b.y)===M.pend.y))G.bombs.push({...M.pend.bomb});}
}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&M&&M.sent&&sock&&sock.connected){M.seq++;M.sentAt[M.seq]=M.k;M.sent={key:'',msg:{r:M.round,s:M.seq,d:-1,br:0,ti:0}};sock.emit('in',M.sent.msg);}});

APP.net={frame,leave,backToRoom,say:d=>sock&&sock.emit('say',d),falas:FALAS,get state(){return{room,M,sock};}};

/* ---------- montagem ---------- */
const tray=h('div',{id:'on-tray',hidden:''},...FALAS.map((t,i)=>h('button',{type:'button',onclick:()=>{sock&&sock.emit('say',{m:i});tray.hidden=true;}},t)));
const sayBtn=h('button',{id:'on-say',type:'button','aria-label':'Mensagens rápidas',onclick:()=>tray.hidden=!tray.hidden},'Falar');
document.body.append(entry,lobbyEl,bar,big,tray);APP.$('info').append(sayBtn);
APP.on(e=>{if(e.t==='result')tray.hidden=true;});
APP.$('mainrow').append(h('button',{class:'btn',id:'on-create',onclick:()=>{unlock();artist=APP.cfg.art;openEntry('create');}},'Criar sala'),
 h('button',{class:'btn',id:'on-join',onclick:()=>{unlock();artist=APP.cfg.art;openEntry('join');}},'Entrar com código'));
/* número da sala para o Salão ('' fora de sala) */
window.SALA_ATUAL=()=>me?me.code:'';
/* direto na sala, sem tela de apelido nem de código; só volta para o formulário se der erro */
async function direto(cria,code,nick){artist=APP.cfg.art;room=null;APP.show('on-room');renderRoom();busy=true;let erro='';
 const lento=setTimeout(()=>status('Acordando o servidor… pode levar até um minuto.'),4000);
 try{await connect();const r=await ask(cria?'create':'join',{nick,artist,code,want:cria?criar:undefined});if(r.erro)erro=r.erro;else{store.set('localStorage','ac-nick',nick);joined(r);}}
 catch(_){erro='Não consegui falar com o servidor. Verifique a internet e tente de novo.';}
 finally{clearTimeout(lento);busy=false;status('');}
 if(erro){openEntry(cria?'create':'join',code);entry.querySelector('#on-nick').value=nick;entry.querySelector('#on-err').textContent=erro;}}
/* convite do Salão: ?criar= abre a sala e ?entrar=CODIGO entra nela, sem passar pela tela de apelido */
const pedido=new URLSearchParams(location.search),criar=pedido.get('criar'),entrar=(pedido.get('entrar')||'').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,6);
if(criar||entrar){const apelido=accountName()||store.get('localStorage','salao_apelido')||store.get('localStorage','salao_nome')||'Artista';
 try{history.replaceState(history.state,'',location.pathname);}catch(_){}
 const para=pedido.get('para');if(criar&&para)try{sessionStorage.setItem('salao_avisar',JSON.stringify({para,em:Date.now()}))}catch(e){}
 direto(!!criar,entrar,apelido.slice(0,14));}
/* link ?sala=CODIGO ou recarga da página no meio da partida */
else (()=>{const code=(new URLSearchParams(location.search).get('sala')||'').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,6);
 const ses=saved('sessionStorage'),loc=saved('localStorage');
 if(ses&&ses.token&&(!code||ses.code===code)){APP.show('on-room');renderRoom();resume(ses,true).then(()=>{if(!me&&APP.screen==='on-room'){if(code)openEntry('join',code);else APP.show('menu');}});}
 else if(code){artist=APP.cfg.art;openEntry('join',code);if(loc&&loc.code===code)entry.querySelector('h2').textContent='Voltar ao ateliê';}})();
})();
