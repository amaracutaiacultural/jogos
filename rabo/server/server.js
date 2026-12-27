/* Servidor do Rabo Solto: só ele roda as regras da partida online. */
"use strict";
const http=require("http"),fs=require("fs"),path=require("path"),crypto=require("crypto");
const {Server}=require("socket.io");
const RS=require("../shared/core.js");

const PORT=process.env.PORT||3000,ROOT=path.join(__dirname,"..");
const ORIGENS=[/^https:\/\/amaracutaiacultural\.github\.io$/,/^https:\/\/[a-z0-9-]+\.onrender\.com$/,/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/];
const TIPOS={".html":"text/html; charset=utf-8",".js":"text/javascript",".webp":"image/webp",".mp3":"audio/mpeg",".ttf":"font/ttf",".txt":"text/plain; charset=utf-8",".png":"image/png",".webmanifest":"application/manifest+json",".json":"application/json"};
const salas=new Map();

const web=http.createServer((req,res)=>{
  let p;try{p=decodeURIComponent(req.url.split("?")[0])}catch(e){res.writeHead(400);return res.end()}
  if(p==="/ok"){res.writeHead(200,{"content-type":"text/plain","access-control-allow-origin":"*"});return res.end("ok "+salas.size)}
  if(p==="/")p="/index.html";
  if(p.includes("\0")){res.writeHead(400);return res.end()}
  /* confere o caminho já resolvido: /client/../x não passa */
  p=path.posix.normalize(p);
  const f=path.join(ROOT,p);
  if(!/^\/(index\.html$|manifest\.webmanifest$|versao\.json$|client\/|shared\/|assets\/)/.test(p)||!f.startsWith(ROOT+path.sep)){res.writeHead(404);return res.end()}
  fs.readFile(f,(err,d)=>{if(err){res.writeHead(404);return res.end()}res.writeHead(200,{"content-type":TIPOS[path.extname(f)]||"application/octet-stream"});res.end(d)});
});
const io=new Server(web,{cors:{origin:ORIGENS},maxHttpBufferSize:140000,pingInterval:10000,pingTimeout:12000});

const inteiro=(v,a,b,d)=>Number.isInteger(v)&&v>=a&&v<=b?v:d;
const apelido=v=>(typeof v==="string"?v:"").replace(/[<>&"'`\u0000-\u001f]/g,"").trim().slice(0,12)||"Lagarto";
function codigo(){const L="ABCDEFGHJKLMNPQRSTUVWXYZ";let c;do{c=Array.from({length:4},()=>L[crypto.randomInt(L.length)]).join("")}while(salas.has(c));return c}
const mapaOk=m=>m==="sorteio"||RS.MAPAS.some(q=>q.id===m);
function ajusta(cfg,d){
  if(d&&(d.formato==="sorteio"||RS.FORMATOS.some(f=>f.id===d.formato)))cfg.formato=d.formato;d=d||{};if(mapaOk(d.mapa))cfg.mapa=d.mapa;cfg.per=inteiro(d.per,1,5,cfg.per);cfg.robos=inteiro(d.robos,0,5,cfg.robos);cfg.nivel=inteiro(d.nivel,1,3,cfg.nivel);if(["nunca","asvezes","sempre"].includes(d.clima))cfg.clima=d.clima}

/* limite por endereço para criar sala e tentar código (turma no mesmo wi-fi divide o limite) */
const ipHits=new Map();
function ipOk(so){const h=so.handshake.headers,ip=String(h["cf-connecting-ip"]||h["x-forwarded-for"]||so.handshake.address).split(",")[0].trim(),t=Date.now();
  if(ipHits.size>5000)ipHits.clear();const b=ipHits.get(ip)||{n:30,t};b.n=Math.min(30,b.n+(t-b.t)/2000);b.t=t;ipHits.set(ip,b);if(b.n<1)return false;b.n--;return true}
/* cada partida guarda o mapa na memória (até 5 MB): teto para não estourar o servidor */
const MAX_PARTIDAS=50,CHEIO="Muitas tentativas. Espere um minuto.";

/* anfitrião: o primeiro da lista que está conectado */
const chefe=sala=>sala.jogadores.find(j=>j.sid);
function lobby(sala){
  for(const j of sala.jogadores)if(j.sid)io.to(j.sid).emit("sala",{code:sala.code,cfg:sala.cfg,jogando:!!sala.s,anfitriao:chefe(sala)===j,
    eu:sala.jogadores.indexOf(j),jogadores:sala.jogadores.map(o=>({nome:o.nome,on:!!o.sid}))});
}
/* foto do estado que vai para os celulares */
const r1=v=>Math.round(v*10)/10;
function estado(sala){
  const s=sala.s,ev=sala.ev;sala.ev=[];
  return{st:s.state,tm:r1(s.timer),rt:r1(s.retreat),tu:s.turn,tus:s.turns,tn:s.teams.map(t=>t.next||0),vt:s.wind,ag:s.water,sm:s.storm,ra:s.raio,fu:r1(s.fuga||0),fi:s.fugaIds,wp:s.weapon,es:s.state==="over"?s.stats:undefined,lg:s.state==="over"?s.log:undefined,zn:s.zona,du:s.dupla,fd:s.fedor,ob:s.objs.map(o=>({id:o.id,k:o.k,x:r1(o.x),y:r1(o.y),fogo:o.fogo>0?1:0})),cur:s.cur.id,win:s.winner,
    am:s.teams.map(t=>t.ammo),
    g:s.geckos.map(g=>[r1(g.x),r1(g.y),r1(g.vx),r1(g.vy),g.hp,g.face,g.on?1:0,+g.n.x.toFixed(3),+g.n.y.toFixed(3),+g.head.toFixed(2),g.sense,Math.round(g.stamina),r1(g.walk),g.semRabo,g.dead?1:0,g.escudo,g.gel,g.lingua?[r1(g.lingua.x),r1(g.lingua.y),r1(g.lingua.l)]:0]),
    p:s.shots.map(p=>({w:p.w,x:r1(p.x),y:r1(p.y),vx:r1(p.vx),vy:r1(p.vy),kind:p.kind,fuse:r1(p.fuse),age:+p.age.toFixed(2),dono:p.dono,filho:p.filho||undefined,preso:p.preso||undefined,chao:p.chao||undefined,dir:p.dir,forte:p.forte||undefined,virou:p.virou||undefined})),
    ev};
}
/* só o que mudou desde o último envio: o tráfego do plano gratuito é curto.
   Se só o relógio andou, 4 envios por segundo bastam. */
const SO_RELOGIO=["tm","rt","fu"];
function mudou(sala){
  const m=estado(sala),u=sala.ult;
  if(!u){sala.ult={g:m.g.map(v=>JSON.stringify(v))};for(const k in m)if(k!=="g"&&k!=="ev")sala.ult[k]=JSON.stringify(m[k]??null);sala.calado=0;return m}
  const d={},novo={},gd=[];
  for(const k in m){if(k==="g"||k==="ev")continue;const j=JSON.stringify(m[k]??null);if(j!==u[k]){d[k]=m[k]??null;novo[k]=j}}
  m.g.forEach((v,i)=>{const j=JSON.stringify(v);if(j!==u.g[i]){gd.push([i,v]);u.g[i]=j}});
  if(gd.length)d.gd=gd;if(m.ev.length)d.ev=m.ev;
  if(Object.keys(d).every(k=>SO_RELOGIO.includes(k))&&++sala.calado<5)return null;
  sala.calado=0;Object.assign(u,novo);return d;
}
function junta(sala){for(const e of sala.s.events.splice(0)){sala.ev.push(e);if(e.e==="carve")sala.buracos.push([e.x,e.y,e.r]);else if(e.e==="build")sala.buracos.push([e.x,e.y,e.w,e.h])}}
function inicio(sala,j){
  sala.ult=null; /* quem chega recebe tudo: o próximo envio também vai inteiro */
  if(j.sid)io.to(j.sid).emit("inicio",{cfg:sala.jogo,equipe:j.equipe??-1,buracos:sala.buracos,estado:estado(Object.assign({},sala,{ev:[]}))});
}
function comeca(sala){
  const humanos=sala.jogadores.slice(0,6),c=sala.cfg;
  let robos=Math.min(c.robos,6-humanos.length);if(humanos.length+robos<2)robos=1;
  const mapa=c.mapa==="sorteio"?RS.MAPAS[crypto.randomInt(RS.MAPAS.length)].id:c.mapa;
  const teams=humanos.map(j=>({bot:0,nome:j.nome,veste:j.veste}));for(let i=0;i<robos;i++)teams.push({bot:c.nivel,nome:""});
  humanos.forEach((j,i)=>j.equipe=i);
  const formato=c.formato==="sorteio"?RS.FORMATOS[crypto.randomInt(RS.FORMATOS.length)].id:c.formato;
  /* língua-gancho só quando todos os aparelhos da partida a conhecem (versão antiga não saberia desenhar) */
  const gancho=humanos.every(j=>j.g)?1:0;
  sala.jogo={seed:crypto.randomInt(2**32),map:mapa,formato,per:c.per,clima:c.clima,teams,gancho};
  sala.s=RS.create(sala.jogo);sala.ev=[];sala.buracos=[];sala.quadro=0;sala.s.events.length=0;
  sala.entrada={x:0,y:0};sala.turno=-1;sala.fimEm=0;
  sala.ev.push({e:"msg",t:sala.s.cur.nome+", sua vez!"});
  lobby(sala);for(const j of sala.jogadores)inicio(sala,j);
  if(!gancho)sala.ev.push({e:"msg",t:"Sem Língua-Gancho: alguém está com o jogo antigo"});
}
const VELHO="Esta partida usa a versão nova do jogo. Recarregue a página para entrar.";
/* entrar com a partida rolando (o dono aceitou): assume um robô ou o bando de quem saiu; sem vaga, assiste e joga a próxima */
function assumeBando(sala,j){
  const s=sala.s,vivo=t=>s.geckos.some(g=>g.t===t&&!g.dead),dono=t=>sala.jogadores.find(o=>o!==j&&o.equipe===t),ts=s.teams.map((_,t)=>t);
  let t=ts.find(t=>s.teams[t].bot&&vivo(t));
  if(t===undefined)t=ts.find(t=>!s.teams[t].bot&&vivo(t)&&dono(t)&&!dono(t).sid&&!dono(t).token);
  if(t===undefined)return;
  const velho=dono(t);if(velho)sala.jogadores.splice(sala.jogadores.indexOf(velho),1);
  j.equipe=t;const q=s.teams[t];q.bot=0;q.nome="Time "+j.nome;q.veste=j.veste;sala.jogo.teams[t]={bot:0,nome:j.nome,veste:j.veste};
  if(s.turn===t){sala.robo=null;sala.ausente=0;sala.entrada={x:0,y:0}}
  for(const o of sala.jogadores)if(o!==j&&o.sid)io.to(o.sid).emit("troca",{t,nome:j.nome,veste:j.veste});
  sala.ev.push({e:"msg",t:j.nome+" entrou na partida!"});
}
const presentes=sala=>sala.jogadores.filter(o=>o.sid||o.token).length;
function passo(sala){
  const s=sala.s;
  if(s.state==="over")return;
  const dono=sala.jogadores.find(j=>j.equipe===s.turn);
  if(s.turns!==sala.turno){sala.turno=s.turns;sala.entrada={x:0,y:0};sala.robo={espera:1.3,pensa:null,plano:null};sala.ausente=0}
  if(s.teams[s.turn].bot){
    const b=sala.robo;
    if(b&&b.ex){ /* andando, mirando ou fugindo */
      const r=b.ex.passo();sala.entrada=r.input||{x:0,y:0};
      if(r.mira)for(const j of sala.jogadores)j.sid&&io.to(j.sid).emit("mira",r.mira);
      if(r.atirou)for(const j of sala.jogadores)j.sid&&io.to(j.sid).emit("mira",null);
      if(r.fim)sala.robo=null;
    }else if(b&&s.state==="play"&&(s.cur.on||s.timer<22)){
      b.espera-=RS.DT;
      /* começa a pensar um pouco antes da hora; a conta é feita em fatias (ver "pensar") */
      if(!b.plano&&!b.pensa&&b.espera<1)b.pensa=RS.botPensa(s);
      if(b.espera<=0&&b.pensa.plano){b.plano=b.pensa.plano;b.ex=RS.botExec(s,b.plano)}
    }
  }else if((!dono||!dono.sid)&&s.state==="play"&&(sala.ausente+=RS.DT)>8){RS.endTurn(s)}
  if(sala.entrada.ate<Date.now())sala.entrada={x:0,y:0};
  if(s.state!=="fuga")sala.fugas={};else for(const k in sala.fugas)if(sala.fugas[k].ate<Date.now())delete sala.fugas[k];
  RS.step(s,sala.entrada,sala.fugas);junta(sala);
}

/* Robôs pensam aos pouquinhos: no máximo PENSAR_MS por volta do relógio, somando todas as salas, uma de cada vez.
   Assim o processo (que também atende os outros jogos) não fica parado numa conta comprida. */
const PENSAR_MS=4;let daVez=0;
function pensar(){
 const fila=[];for(const sala of salas.values()){const s=sala.s,b=sala.robo;
  if(s&&b&&b.pensa&&!b.pensa.plano&&s.state==="play"&&s.turns===sala.turno&&sala.jogadores.some(j=>j.sid))fila.push(sala)}
 if(!fila.length)return;
 const fim=performance.now()+PENSAR_MS;
 for(let k=0;k<fila.length;k++){const resta=fim-performance.now();if(resta<=0)break;
  const sala=fila[daVez++%fila.length];
  try{if(sala.s.timer<14)sala.robo.pensa.apressa();sala.robo.pensa.passo(resta)}
  catch(e){console.error("erro no robô da sala",sala.code,e);sala.robo=null}}
}

/* relógio único: passos fixos de 1/60 s e envio a 20 Hz */
let antes=process.hrtime.bigint(),sobra=0,quadros=0;
const relogio=setInterval(()=>{
  const agora=process.hrtime.bigint();sobra=Math.min(.25,sobra+Number(agora-antes)/1e9);antes=agora;
  while(sobra>=RS.DT){sobra-=RS.DT;quadros++;
    for(const sala of salas.values()){
      if(!sala.s||!sala.jogadores.some(j=>j.sid))continue; /* ninguém ligado: a partida espera */
      try{passo(sala)}catch(e){console.error("erro na sala",sala.code,e);sala.s=null;lobby(sala);continue}
      if(quadros%3===0){
        const acabou=sala.s.state==="over";
        if(acabou&&sala.fimEm)continue;
        if(acabou)sala.fimEm=Date.now();
        try{const m=mudou(sala);if(m)for(const j of sala.jogadores)j.sid&&io.to(j.sid).emit("estado",m)}catch(e){console.error("erro na sala",sala.code,e);sala.s=null;lobby(sala)}
      }
    }
  }
  pensar();
},1000/60);
const faxina=setInterval(()=>{const t=Date.now();for(const[c,sala]of salas){if(sala.jogadores.some(j=>j.sid))sala.vazia=0;else if(!sala.vazia)sala.vazia=t;else if(t-sala.vazia>10*60e3)salas.delete(c)}},30e3);

io.on("connection",so=>{
  let sala=null,eu=null,n=0,janela=Date.now(),pedindo=null;
  so.use((_,next)=>{const t=Date.now();if(t-janela>1000){janela=t;n=0}if(++n<=80)next()});
  const ack=f=>typeof f==="function"?f:()=>{};
  /* mensagem malformada não pode derrubar o servidor dos quatro jogos */
  const on=(ev,fn)=>so.on(ev,(...a)=>{try{fn(...a)}catch(e){console.error(ev,e.message)}});
  function sai(){
    if(!sala)return;const i=sala.jogadores.indexOf(eu);
    if(i>=0){if(sala.s&&eu.equipe!==undefined)eu.sid=null,eu.token=null;else sala.jogadores.splice(i,1)}
    if(!sala.jogadores.some(j=>j.token))salas.delete(sala.code);else lobby(sala);
    sala=eu=null;
  }
  function desiste(){if(!pedindo)return;clearTimeout(pedindo.fim);pedindo.sala.pedidos.delete(so.id);pedindo=null}
  function assume(s_,j){sala=s_;eu=j;j.sid=so.id;sala.vazia=0}
  on("criar",(d,f)=>{d=d||{};if(!ipOk(so))return ack(f)({erro:CHEIO});sai();if(salas.size>=200)return ack(f)({erro:"Servidor cheio. Tente daqui a pouco."});
    const s_={code:codigo(),jogadores:[],cfg:{mapa:"quintal",per:3,robos:0,nivel:2,clima:"asvezes",formato:"original"},s:null};ajusta(s_.cfg,d.cfg);
    const j={nome:apelido(d.nome),veste:RS.validaVeste(d.veste),token:crypto.randomUUID(),g:d.g===1};s_.jogadores.push(j);salas.set(s_.code,s_);assume(s_,j);ack(f)({code:s_.code,token:j.token});lobby(s_)});
  on("entrar",(d,f)=>{d=d||{};const s_=salas.get((typeof d.code==="string"?d.code:"").toUpperCase());
    if(!(s_&&d.token&&s_.jogadores.some(o=>o.token===d.token))&&!ipOk(so))return ack(f)({erro:CHEIO});
    if(!s_)return ack(f)({erro:"Não achei essa sala. Confira o código."});
    let j=d.token&&s_.jogadores.find(o=>o.token===d.token);
    if(s_.s&&s_.s.state!=="over"&&s_.s.gancho&&d.g!==1)return ack(f)({erro:VELHO});
    if(j)j.g=d.g===1;
    if(!j){const rolando=s_.s&&s_.s.state!=="over";
      if(rolando&&!d.aceite)return ack(f)({erro:"A partida já começou. Peça para entrar na próxima."});
      if((rolando?presentes(s_):s_.jogadores.length)>=6)return ack(f)({erro:"A sala está cheia (6 pessoas)."});
      if(rolando){const anf=chefe(s_);if(!anf)return ack(f)({erro:"Não tem ninguém na sala para aceitar agora."});
        sai();desiste();s_.pedidos=s_.pedidos||new Map();if(s_.pedidos.size>=5)return ack(f)({erro:"Muita gente pedindo para entrar. Tente daqui a pouco."});
        const nome=apelido(d.nome),veste=RS.validaVeste(d.veste);
        pedindo={sala:s_,fim:setTimeout(()=>{desiste();so.emit("recusado",{erro:"O dono da sala não respondeu. Peça de novo."})},30000)};
        s_.pedidos.set(so.id,{nome,responde(sim){
          desiste();if(!salas.has(s_.code))return so.emit("recusado",{erro:"A sala fechou."});
          if(!sim)return so.emit("recusado",{erro:"O dono da sala não aceitou agora."});
          if(presentes(s_)>=6)return so.emit("recusado",{erro:"A sala encheu."});
          if(s_.s&&s_.s.state!=="over"&&s_.s.gancho&&d.g!==1)return so.emit("recusado",{erro:VELHO});
          sai();const j={nome,veste,token:crypto.randomUUID(),g:d.g===1};s_.jogadores.push(j);assume(s_,j);
          if(s_.s&&s_.s.state!=="over")assumeBando(s_,j);
          so.emit("aceito",{code:s_.code,token:j.token,assiste:j.equipe===undefined&&!!s_.s});lobby(s_);if(s_.s)inicio(s_,j)}});
        io.to(anf.sid).emit("pedido",{id:so.id,nome});return ack(f)({pendente:true})}
      
      sai();j={nome:apelido(d.nome),veste:RS.validaVeste(d.veste),token:crypto.randomUUID(),g:d.g===1};s_.jogadores.push(j)}
    else if(sala!==s_)sai();
    desiste();assume(s_,j);ack(f)({code:s_.code,token:j.token});lobby(s_);if(s_.s&&(j.equipe!==undefined||s_.s.state!=="over"))inicio(s_,j)});
  on("responder",d=>{if(!d||!sala||chefe(sala)!==eu||!sala.pedidos)return;const p=sala.pedidos.get(d.id);if(p)p.responde(!!d.sim)});
  on("ajustar",d=>{if(!sala||chefe(sala)!==eu)return;ajusta(sala.cfg,d);lobby(sala)});
  on("comecar",()=>{if(!sala||chefe(sala)!==eu||(sala.s&&sala.s.state!=="over"))return;
    if(Date.now()-(sala.comecou||0)<2000)return;
    if([...salas.values()].filter(q=>q!==sala&&q.s).length>=MAX_PARTIDAS)return so.emit("recusado",{erro:"Servidor cheio. Tente daqui a pouco."});
    sala.comecou=Date.now();sala.jogadores=sala.jogadores.filter(j=>j.sid);comeca(sala)});
  const minhaVez=()=>sala&&sala.s&&eu.equipe===sala.s.turn&&!sala.s.teams[sala.s.turn].bot&&sala.s.state!=="over";
  on("cmd",d=>{if(!d)return;const num=Number.isFinite;
    if(sala&&sala.s&&sala.s.state==="fuga"){const t=eu.equipe;if(t===undefined)return;
      if(d.t==="move"&&num(d.x)&&num(d.y))(sala.fugas||(sala.fugas={}))[t]={x:Math.max(-1,Math.min(1,d.x)),y:Math.max(-1,Math.min(1,d.y)),ate:Date.now()+600};
      else if(d.t==="jump"){RS.jump(sala.s,t);junta(sala)}
      return}
    if(!minhaVez())return;const s=sala.s;
    if(d.t==="move"){if(num(d.x)&&num(d.y))sala.entrada={x:Math.max(-1,Math.min(1,d.x)),y:Math.max(-1,Math.min(1,d.y)),ate:Date.now()+600}}
    else if(d.t==="jump")RS.jump(s);
    else if(d.t==="wpn"){if(Number.isInteger(d.i))RS.selectWeapon(s,d.i)}
    else if(d.t==="fire"){if(num(d.ang)&&num(d.pow))RS.fire(s,d.ang,d.pow)}
    else if(d.t==="target"){if(num(d.x)&&num(d.y))RS.target(s,d.x,d.y)}
    junta(sala)});
  on("mira",d=>{if(!minhaVez())return;const a=d&&Number.isFinite(d.ang)&&Number.isFinite(d.pow)?{ang:d.ang,pow:d.pow}:null;
    for(const j of sala.jogadores)if(j!==eu&&j.sid)io.to(j.sid).emit("mira",a)});
  /* conversa: frase pronta, emoji, texto curto ou recado de voz */
  let falou=0,gravou=0;
  const colegas=f=>{if(sala&&eu&&sala.s&&eu.equipe!==undefined)for(const j of sala.jogadores)j.sid&&io.to(j.sid).emit(...f)};
  on("chat",d=>{const t=Date.now();if(!d||t-falou<1200)return;let m=null;
    if(Number.isInteger(d.p)&&d.p>=0&&d.p<40)m={p:d.p};
    else if(typeof d.e==="string"&&d.e.length<=8)m={e:d.e};
    else if(typeof d.x==="string"){const x=d.x.replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g,"").trim().slice(0,60);if(x)m={x}}
    if(!m)return;falou=t;colegas(["chat",{t:eu&&eu.equipe,nome:eu&&eu.nome,m}])});
  on("voz",a=>{const t=Date.now();if(!Buffer.isBuffer(a)||!a.length||a.length>120000||t-gravou<4000)return;gravou=t;colegas(["voz",{t:eu&&eu.equipe,nome:eu&&eu.nome,a}])});
  on("sair",()=>{desiste();sai()});
  so.on("disconnect",()=>{desiste();if(!sala||eu.sid!==so.id)return;eu.sid=null;lobby(sala)});
});
if(require.main===module)web.listen(PORT,()=>console.log("Rabo Solto na porta "+PORT));
module.exports={web,io,salas,parar(){clearInterval(relogio);clearInterval(faxina);io.close()}};
