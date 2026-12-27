/* Arte & Caos — servidor online autoritativo. Roda shared/core.js a 60 Hz; clientes mandam só comandos. */
'use strict';
/* o serviço antigo só repassa tudo ao servidor único, para quem usa o app antigo jogar com todo mundo */
if(require.main===module&&process.env.RENDER_SERVICE_NAME==='arte-e-caos'){require('./encaminha.js');return;}
const http=require('http'),fs=require('fs'),path=require('path'),crypto=require('crypto');
const {Server}=require('socket.io');
const ROOT=path.resolve(__dirname,'..');
const AC=require(path.join(ROOT,'shared/core.js'));
require(path.join(ROOT,'shared/maps.js'));require(path.join(ROOT,'shared/items.js'));
require(path.join(ROOT,'shared/eventos.js'));

const PORT=+process.env.PORT||3000;
const env=(k,d)=>process.env[k]!==undefined?+process.env[k]:d; /* os testes encurtam os tempos */
const WINS=env('AC_WINS',3),COUNT=env('AC_COUNT',3000),BETWEEN=env('AC_BETWEEN',7000),GRACE=env('AC_GRACE',30000),EMPTY_TTL=env('AC_EMPTY_TTL',5*60000),
 IDLE_TTL=30*60000,HOST_GRACE=env('AC_HOST_GRACE',5000),ROUND_TIME=env('AC_TIME',0),AWAY=env('AC_AWAY',60000),MAX_ROOMS=300,MAX=8,SNAP=3,HIST_MAX=30000;
const FALAS=['Bora!','Boa!','Que obra!','Ops...','Peraí','Vem que tem','Sem chance','Kkkkk','Mais uma?','Valeu!'];

/* ---------- arquivos estáticos: só o que o jogo precisa ---------- */
const TYPES={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml',
 '.woff2':'font/woff2','.json':'application/json','.webmanifest':'application/manifest+json','.ico':'image/x-icon','.mp3':'audio/mpeg','.ogg':'audio/ogg','.wav':'audio/wav'};
const DIRS_OK=['client','shared','assets'],FILES_OK=['index.html','login-app.html','manifest.webmanifest','sw.js'];
function resolveStatic(url){let p;try{p=decodeURIComponent(url.split('?')[0].split('#')[0]);}catch(_){return null;}
 if(p==='/')p='/index.html';
 if(p[0]!=='/'||/[\\\0]/.test(p))return null;
 const seg=p.slice(1).split('/');
 if(seg.some(s=>!s||s[0]==='.'||s==='node_modules'))return null;
 if(!(seg.length===1?FILES_OK.includes(seg[0]):DIRS_OK.includes(seg[0])))return null;
 if(!TYPES[path.extname(p).toLowerCase()])return null;
 return path.join(ROOT,...seg);}
const server=http.createServer((req,res)=>{
 if(req.method!=='GET'&&req.method!=='HEAD'){res.writeHead(405);return res.end();}
 if(req.url.split('?')[0]==='/ok'){res.writeHead(200,{'content-type':'text/plain','cache-control':'no-store','access-control-allow-origin':'*'});return res.end('ok');}
 const file=resolveStatic(req.url),no=()=>{res.writeHead(404,{'content-type':'text/plain'});res.end('não encontrado');};
 if(!file)return no();
 fs.realpath(file,(e,real)=>{if(e||!(real+path.sep).startsWith(fs.realpathSync(ROOT)+path.sep))return no();
  fs.readFile(real,(err,data)=>{if(err)return no();res.writeHead(200,{'content-type':TYPES[path.extname(file).toLowerCase()],'cache-control':'no-cache','x-content-type-options':'nosniff'});res.end(req.method==='HEAD'?undefined:data);});});});
/* origem livre: o jogo não usa cookies e o APK/outra hospedagem também precisa conectar */
const io=new Server(server,{cors:{origin:'*'},maxHttpBufferSize:2048,serveClient:false,pingInterval:5000,pingTimeout:8000});

/* ---------- salas ---------- */
const rooms=new Map();
/* sala com 4 números; o número pedido pelo convite do Salão vale se estiver livre */
const newCode=want=>{if(typeof want==='string'&&/^\d{4}$/.test(want)&&!rooms.has(want))return want;let c;do{c=String(crypto.randomInt(1000,10000));}while(rooms.has(c));return c;};
const int=(v,a,b,d)=>Number.isInteger(v)&&v>=a&&v<=b?v:d;
const cleanNick=s=>(typeof s==='string'?s.replace(/[\p{C}<>]/gu,'').replace(/\s+/g,' ').trim().slice(0,14):'')||'Artista';
const humans=r=>[...r.members.values()];
const online=r=>humans(r).filter(m=>m.sock);
const botCount=r=>Math.min(r.cfg.bots,MAX-r.members.size);
const touch=r=>r.active=Date.now();

function lobby(r){for(const m of online(r))m.sock.emit('room',{code:r.code,you:m.id,host:r.host,phase:r.phase,cfg:r.cfg,bots:botCount(r),max:MAX,
 members:humans(r).map(q=>({id:q.id,nick:q.nick,artist:q.artist,skin:q.skin,ready:q.ready,on:!!q.sock,playing:q.idx>=0,wins:q.idx>=0&&r.wins?r.wins[q.idx]:0}))});}
function pickHost(r){const h=r.members.get(r.host);if(h&&h.sock)return;const n=online(r)[0];if(n)r.host=n.id;else if(!h){const a=humans(r)[0];if(a)r.host=a.id;}}
const cleanSkin=s=>typeof s==='string'&&/^[\w-]{0,24}$/.test(s)?s:'';
const cleanText=s=>typeof s==='string'?s.replace(/[\x00-\x1f\x7f\u202a-\u202e\u2066-\u2069]/g,'').replace(/\s+/g,' ').trim().slice(0,30):'';
function addMember(r,sock,d){const m={id:r.nextId++,v:int(d.v,0,99,0),token:crypto.randomBytes(18).toString('base64url'),nick:cleanNick(d.nick),artist:int(d.artist,0,AC.PODER.length-1,0),skin:cleanSkin(d.skin),ready:false,sock:null,idx:-1,gone:0,
  seq:0,since:0,inp:{dir:-1,bomb:false,power:false,cat:false,brush:0,tint:0},inAt:0,sayAt:0};
 r.members.set(m.id,m);attach(r,m,sock);return m;}
function attach(r,m,sock){if(m.sock&&m.sock!==sock){const old=m.sock;m.sock=null;old.data.room=null;old.data.member=null;old.emit('gone','Sua sessão foi aberta em outro lugar.');old.leave(r.code);old.leave('m:'+r.code);}
 m.sock=sock;m.gone=0;sock.data.room=r;sock.data.member=m;sock.join(r.code);touch(r);}
/* sai de vez (botão Sair) ou expirou o prazo */
function remove(r,m){if(m.idx>=0&&r.G){botify(r,m.idx);}
 if(m.sock){const s=m.sock;s.leave(r.code);s.leave('m:'+r.code);s.data.room=null;s.data.member=null;m.sock=null;}
 r.members.delete(m.id);if(!r.members.size){rooms.delete(r.code);return;}
 pickHost(r);lobby(r);}
function botify(r,i){const p=r.G.players[i];if(!p||p.bot)return;p.bot=true;p.tx=Math.round(p.x);p.ty=Math.round(p.y);p.think=0;}
function drop(r,m){m.sock=null;m.ready=false;m.gone=Date.now();m.inp.dir=-1;if(m.idx>=0&&r.G)botify(r,m.idx);
 if(r.host===m.id)setTimeout(()=>{if(rooms.get(r.code)===r&&r.host===m.id&&!m.sock){pickHost(r);lobby(r);}},HOST_GRACE);
 touch(r);lobby(r);}

/* ---------- partida ---------- */
function startCount(r){r.phase='count';let n=Math.ceil(COUNT/1000);lobby(r);
 const tick=()=>{if(rooms.get(r.code)!==r||r.phase!=='count')return;if(n<=0)return startMatch(r);io.to(r.code).emit('count',n);n--;r.timer=setTimeout(tick,Math.min(1000,COUNT));};tick();}
function startMatch(r){const hs=online(r);if(!hs.length||hs.length+botCount(r)<2){r.phase='lobby';return lobby(r);}
 for(const m of r.members.values())m.idx=-1;
 /* app antigo não sabe desenhar os mapas grandes: a partida vai para um clássico */
 {const M=AC.MAPS[r.cfg.map]||{};if(M.tam&&hs.some(m=>m.v<(M.v||3))){const velho=hs.some(m=>m.v<3);r.cfg.map=velho?'gogh':'feira';io.to(r.code).emit('toast','Alguém está numa versão antiga: jogando '+(velho?'no Ateliê de Van Gogh.':'na Feira Livre.'));}}
 const list=hs.map((m,i)=>{m.idx=i;return{artist:m.artist,skin:m.skin,name:m.nick};});
 const used=AC.PODER.map(()=>0);for(const q of list)used[q.artist]++;
 for(let b=Math.min(botCount(r),MAX-list.length);b>0;b--){const min=Math.min(...used),free=used.map((n,i)=>n===min?i:-1).filter(i=>i>=0),a=free[Math.random()*free.length|0];used[a]++;list.push({artist:a,bot:true,name:''});}
 r.list=list;r.wins=Array(MAX).fill(0);r.champ=-1;r.round=0;for(const m of hs)m.sock.join('m:'+r.code);newRound(r);}
function newRound(r){r.round++;r.phase='playing';r.overAt=0;r.hist=[];r.evq=[];r.strokeAt={};
 const list=r.list.map((q,i)=>{const m=humans(r).find(x=>x.idx===i);return{...q,bot:!m||!m.sock};});
 r.G=AC.createGame({seed:crypto.randomInt(1,2e9),map:r.cfg.map,size:r.cfg.size,level:r.cfg.level,ghosts:r.cfg.ghosts,time:r.cfg.time,players:list});
 if(ROUND_TIME)r.G.time=ROUND_TIME;
 for(const m of r.members.values()){m.since=0;m.seq=0;m.inp={dir:-1,bomb:false,power:false,cat:false,brush:0,tint:0};}
 drain(r);r.base=null;delta(r); /* base = o que vai no estado completo; eventos da criação seguem no 1º snapshot */
 for(const m of online(r))if(m.idx>=0)sendFull(r,m);
 r.acc=0;r.away=0;r.sinceSnap=0;lobby(r);}

const r3=(k,v)=>typeof v==='number'?Math.round(v*1000)/1000:v;
const json=v=>JSON.stringify(v,r3);
const SKIP=new Set(['grid','players','events','spiral','seed']);
const PSKIP=new Set(['cells','think','tx','ty','lx','ly','i','a','name','cd']);
const pval=(k,v)=>k==='inv'?Math.max(0,v):k==='catCd'||k==='dash'?Math.ceil(v*10)/10:v;
/* diferença em relação ao que já foi enviado (entrega confiável e ordenada, então basta mandar o que mudou) */
function delta(r){const G=r.G,first=!r.base;if(first)r.base={top:{},grid:[],players:G.players.map(()=>({}))};const B=r.base,d={};
 for(const k in G)if(!SKIP.has(k)){const s=json(G[k]);if(s!==undefined&&B.top[k]!==s){B.top[k]=s;d[k]=JSON.parse(s);}}
 const gd=[],C=G.cols;for(let y=0;y<G.rows;y++)for(let x=0;x<C;x++){const i=x+y*C,s=json(G.grid[y][x]);if(B.grid[i]!==s){B.grid[i]=s;gd.push([i,JSON.parse(s)]);}}
 if(gd.length&&!first)d.grid=gd;
 const pd={};G.players.forEach((p,i)=>{const b=B.players[i];let o=null;for(const k in p)if(!PSKIP.has(k)){const s=json(pval(k,p[k]));if(s!==undefined&&b[k]!==s){b[k]=s;(o||(o={}))[k]=JSON.parse(s);}}if(o)pd[i]=o;});
 d.players=pd;return d;}
function fullState(r){const G=r.G,o={};for(const k in G)if(k!=='events'&&k!=='seed'&&k!=='players')o[k]=G[k];o.seed=1;o.events=[];
 o.players=G.players.map(p=>{const q={};for(const k in p)if(k!=='think')q[k]=k==='cells'?{}:pval(k,p[k]);return q;});return JSON.parse(json(o));}
function sendFull(r,m){m.sock.emit('full',{r:r.round,k:r.G.tick,me:m.idx,G:fullState(r),wins:r.wins,champ:r.champ,over:r.G.over,hist:r.hist});}

/* eventos: nada se perde; 'stroke' vai como vetor curto */
function drain(r){const evs=r.G.events.splice(0);for(const e of evs){let o;
  if(e.t==='stroke'){o=['s',e.p,r3(0,e.x0),r3(0,e.y0),r3(0,e.x1),r3(0,e.y1),e.brush,e.tint];histStroke(r,o,e.a);}
  else{o=JSON.parse(json(e));if(e.t==='splat'||e.t==='wall')r.hist.push(o);}
  r.evq.push(o);}
 if(r.hist.length>HIST_MAX)r.hist.splice(0,r.hist.length-HIST_MAX);}
/* no histórico (reentrada) juntamos traços contínuos e retos */
function histStroke(r,o){const h=r.strokeAt[o[1]];
 if(h&&h[4]===o[2]&&h[5]===o[3]&&h[6]===o[6]&&h[7]===o[7]&&Math.abs((h[4]-h[2])*(o[5]-o[3])-(h[5]-h[3])*(o[4]-o[2]))<.002&&Math.hypot(o[4]-h[2],o[5]-h[3])<1){h[4]=o[4];h[5]=o[5];return;}
 const c=o.slice();r.strokeAt[o[1]]=c;r.hist.push(c);}

function broadcast(r){const d=delta(r),ack={};for(const m of online(r))if(m.idx>=0)ack[m.idx]=[m.seq,m.since];
 const msg={r:r.round,k:r.G.tick,d,e:r.evq,a:ack};if(r.G.over){msg.w=r.wins;msg.c=r.champ;}
 io.to('m:'+r.code).emit('s',msg);r.evq=[];r.sinceSnap=0;}
function stepRoom(r){const G=r.G,now=Date.now(),inputs=[];
 for(const m of r.members.values())if(m.sock&&m.idx>=0){if(now-m.inAt>2000)m.inp.dir=-1;inputs[m.idx]=m.inp;}
 const was=G.over;AC.step(G,inputs);
 for(const m of r.members.values())if(m.idx>=0){m.since++;m.inp.bomb=m.inp.power=m.inp.cat=false;}
 drain(r);
 if(!was&&G.over){r.overAt=now;if(G.winner>=0)r.wins[G.winner]++;r.champ=r.wins.findIndex(n=>n>=(process.env.AC_WINS?WINS:r.cfg.goal));broadcast(r);lobby(r);return;}
 if(++r.sinceSnap>=SNAP)broadcast(r);}
function afterRound(r){broadcast(r);
 if(r.champ<0&&online(r).some(m=>m.idx>=0))return newRound(r);
 endMatch(r);}
function endMatch(r){r.phase='lobby';r.G=null;r.hist=[];r.evq=[];for(const m of r.members.values()){m.ready=false;m.idx=-1;if(!m.sock)m.gone=Date.now();if(m.sock)m.sock.leave('m:'+r.code);}pickHost(r);lobby(r);}

let last=process.hrtime.bigint();
const loop=setInterval(()=>{const t=process.hrtime.bigint(),dt=Math.min(.25,Number(t-last)/1e9);last=t;
 for(const r of rooms.values()){if(r.phase!=='playing'||!r.G)continue;
  /* ninguém da partida conectado (caiu a internet ou bloqueou a tela): o jogo espera a volta em vez de acabar */
  const jogando=humans(r).filter(m=>m.idx>=0);
  if(!jogando.some(m=>m.sock)){if(!r.away)r.away=Date.now();if(!jogando.length||Date.now()-r.away>=AWAY){r.away=0;endMatch(r);}continue;}
  if(r.away){if(r.overAt)r.overAt+=Date.now()-r.away;r.away=0;r.acc=0;}
  try{r.acc+=dt;let n=0;while(r.acc>=AC.DT&&n++<15&&r.phase==='playing'){r.acc-=AC.DT;stepRoom(r);if(r.overAt&&Date.now()-r.overAt>=BETWEEN){afterRound(r);break;}}
  }catch(err){console.error('sala',r.code,err);io.to(r.code).emit('toast','A partida falhou no servidor.');endMatch(r);}}},1000/60);
const sweep=setInterval(()=>{const now=Date.now();
 for(const r of rooms.values()){
  if(r.phase==='lobby')for(const m of humans(r))if(!m.sock&&now-m.gone>GRACE)remove(r,m);
  if(!rooms.has(r.code))continue;
  const empty=!online(r).length;
  if((empty&&now-r.active>EMPTY_TTL)||(r.phase==='lobby'&&now-r.active>IDLE_TTL)){for(const m of online(r)){m.sock.emit('gone','A sala expirou.');m.sock.data.room=null;m.sock.data.member=null;m.sock.leave(r.code);}rooms.delete(r.code);}}},Math.min(2000,GRACE));

/* ---------- limites de taxa ---------- */
function bucket(rate,burst){let n=burst,t=Date.now();return()=>{const now=Date.now();n=Math.min(burst,n+(now-t)/1000*rate);t=now;if(n<1)return false;n--;return true;};}
const ipHits=new Map();
function ipOk(ip){let b=ipHits.get(ip);if(!b){b=bucket(env('AC_IP_RATE',.5),env('AC_IP_BURST',20));ipHits.set(ip,b);if(ipHits.size>5000)ipHits.clear();}return b();}
const ipOf=s=>{const f=s.handshake.headers['cf-connecting-ip']||s.handshake.headers['x-forwarded-for'];return f?String(f).split(',')[0].trim():s.handshake.address;};

io.on('connection',sock=>{
 const inLimit=bucket(90,120),cmdLimit=bucket(8,24);let strikes=0;
 const on=(ev,limit,fn)=>sock.on(ev,(d,ack)=>{if(!limit()){if(++strikes>300)sock.disconnect(true);if(typeof ack==='function')ack({erro:'Muitas mensagens. Espere um instante.'});return;}
  try{fn(d&&typeof d==='object'?d:{},typeof ack==='function'?ack:()=>{});}catch(err){console.error(ev,err);}});
 const ctx=()=>{const r=sock.data.room,m=sock.data.member;return r&&m&&rooms.get(r.code)===r?[r,m]:null;};
 const leave=()=>{const c=ctx();if(c)remove(...c);};
 on('create',cmdLimit,(d,ack)=>{if(!ipOk(ipOf(sock)))return ack({erro:'Muitas tentativas. Espere um minuto.'});if(rooms.size>=MAX_ROOMS)return ack({erro:'Servidor cheio. Tente daqui a pouco.'});
  leave();const code=newCode(d.want);const r={code,members:new Map(),nextId:1,host:1,phase:'lobby',cfg:{map:AC.MAPS.feira?'feira':Object.keys(AC.MAPS)[0],size:'m',bots:3,level:1,ghosts:true,goal:3,time:180},G:null,wins:null,active:Date.now()};
  if(!(d.v>=3)){r.cfg.map='gogh';r.cfg.size='p';}
  rooms.set(code,r);const m=addMember(r,sock,d);ack({code,token:m.token});lobby(r);});
 on('join',cmdLimit,(d,ack)=>{const code=typeof d.code==='string'?d.code.toUpperCase().slice(0,6):'';const r=rooms.get(code);
  let m=r&&typeof d.token==='string'?humans(r).find(q=>q.token===d.token):null;
  if(m&&m.sock&&m.sock!==sock&&!d.strong)m=null;
  if(!m&&!ipOk(ipOf(sock)))return ack({erro:'Muitas tentativas. Espere um minuto.'});
  if(!r)return ack({erro:'Sala não encontrada. Confira o código.',nao:true});
  if(ctx()&&ctx()[0]!==r)leave();
  if(!m){const c=ctx();if(c){ack({code,token:c[1].token});return lobby(r);}
   if(r.members.size>=MAX)return ack({erro:'A sala está cheia.'});m=addMember(r,sock,d);}
  else attach(r,m,sock);
  pickHost(r);ack({code,token:m.token});
  if(r.phase==='playing'&&m.idx>=0&&r.G){const p=r.G.players[m.idx];p.bot=false;p.tx=Math.round(p.x);p.ty=Math.round(p.y);if(p.alive)p.inv=Math.max(p.inv,2);m.seq=0;m.since=0;m.inp.dir=-1;
   broadcast(r);sock.join('m:'+r.code);sendFull(r,m);}
  lobby(r);});
 on('set',cmdLimit,d=>{const c=ctx();if(!c)return;const[r,m]=c;touch(r);
  if(d.artist!==undefined&&m.idx<0&&r.phase==='lobby')m.artist=int(d.artist,0,AC.PODER.length-1,m.artist);
  if(d.skin!==undefined&&m.idx<0&&r.phase==='lobby')m.skin=cleanSkin(d.skin);
  if(d.nick!==undefined&&r.phase==='lobby')m.nick=cleanNick(d.nick);
  if(typeof d.ready==='boolean'&&r.phase==='lobby')m.ready=d.ready;lobby(r);});
 on('cfg',cmdLimit,d=>{const c=ctx();if(!c)return;const[r,m]=c;if(r.host!==m.id||r.phase!=='lobby')return;touch(r);const g=r.cfg;
  if(typeof d.map==='string'&&Object.prototype.hasOwnProperty.call(AC.MAPS,d.map))g.map=d.map;
  if(typeof d.size==='string'&&Object.prototype.hasOwnProperty.call(AC.SIZES,d.size))g.size=d.size;
  g.bots=int(d.bots,0,MAX-1,g.bots);g.level=int(d.level,0,2,g.level);if(typeof d.ghosts==='boolean')g.ghosts=d.ghosts;if([1,3,5].includes(d.goal))g.goal=d.goal;if([60,120,180,300].includes(d.time))g.time=d.time;lobby(r);});
 on('start',cmdLimit,(d,ack)=>{const c=ctx();if(!c)return ack({erro:'Fora de sala.'});const[r,m]=c;
  if(r.host!==m.id)return ack({erro:'Só o anfitrião começa.'});if(r.phase!=='lobby')return ack({erro:'A partida já começou.'});
  const hs=online(r);if(hs.length+botCount(r)<2)return ack({erro:'Precisa de pelo menos 2 artistas: chame alguém ou ponha um bot.'});
  if(hs.some(q=>q!==m&&!q.ready))return ack({erro:'Ainda tem gente sem marcar "Pronto".'});touch(r);ack({ok:true});startCount(r);});
 on('in',inLimit,d=>{const c=ctx();if(!c)return;const[r,m]=c;if(m.idx<0||d.r!==r.round)return;m.inAt=Date.now();touch(r);
  const seq=int(d.s,1,1e9,0);m.inp.dir=int(d.d,-1,3,-1);if(d.b===1)m.inp.bomb=true;if(d.p===1)m.inp.power=true;if(d.g===1)m.inp.cat=true;
  m.inp.brush=int(d.br,0,31,0);m.inp.tint=int(d.ti,0,31,0);if(seq>m.seq){m.seq=seq;m.since=0;}});
 on('say',cmdLimit,d=>{const c=ctx();if(!c)return;const[r,m]=c,free=cleanText(d.t),i=int(d.m,0,FALAS.length-1,-1),now=Date.now();if((i<0&&!free)||now-m.sayAt<1200)return;m.sayAt=now;touch(r);
  io.to(r.code).emit('say',{id:m.id,idx:m.idx,nick:m.nick,text:free||FALAS[i],free:!!free});});
 on('leave',cmdLimit,(d,ack)=>{leave();ack({ok:true});});
 sock.on('disconnect',()=>{const c=ctx();if(c&&c[1].sock===sock)drop(...c);});
});
if(require.main===module)server.listen(PORT,()=>console.log('Arte & Caos em http://localhost:'+server.address().port));
function close(){clearInterval(loop);clearInterval(sweep);io.close();server.close();}
process.on('SIGTERM',()=>{close();process.exit(0);});
module.exports={server,io,rooms,close,resolveStatic};
