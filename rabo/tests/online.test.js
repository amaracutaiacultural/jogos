const test=require("node:test"),assert=require("node:assert");
const RS=require("../shared/core.js");
const srv=require("../server/server.js"),{io}=require("socket.io-client");
let url;
const espera=ms=>new Promise(r=>setTimeout(r,ms));
function cliente(){const c=io(url,{transports:["websocket"],forceNew:true});abertos.push(c);c.log={};
 for(const e of["sala","inicio","estado","mira"])c.on(e,m=>{if(e==="inicio")c.log.estado=m.estado;if(e==="estado")m=RS.remonta(c.log.estado,m);c.log[e]=m;c.log["n_"+e]=(c.log["n_"+e]||0)+1});
 return new Promise(r=>c.on("connect",()=>r(c)))}
const pede=(c,e,d)=>new Promise(r=>c.emit(e,d,r));
test.before(()=>new Promise(r=>srv.web.listen(0,()=>{url="http://127.0.0.1:"+srv.web.address().port;r()})));
const abertos=[];
test.after(()=>{for(const c of abertos)c.close();srv.parar()});

test("sala: criar, entrar, ajustar só pelo anfitrião, começar, jogar na vez e reconectar",async()=>{
 const a=await cliente(),b=await cliente(),c=await cliente();
 const ra=await pede(a,"criar",{nome:"<b>Ana</b>"});assert.match(ra.code,/^[A-Z]{4}$/);
 assert.ok((await pede(b,"entrar",{code:"ZZZZ",nome:"x"})).erro);
 const rb=await pede(b,"entrar",{code:ra.code.toLowerCase(),nome:"Bia"});assert.ok(rb.token);
 b.emit("ajustar",{per:5});b.emit("comecar");await espera(150);
 assert.strictEqual(a.log.sala.cfg.per,3);assert.ok(!a.log.inicio);assert.ok(!/[<>]/.test(a.log.sala.jogadores[0].nome));
 a.emit("ajustar",{per:2,mapa:"poco"});a.emit("comecar");await espera(250);
 assert.strictEqual(a.log.inicio.cfg.map,"poco");assert.strictEqual(a.log.inicio.equipe,0);assert.strictEqual(b.log.inicio.equipe,1);
 assert.ok((await pede(c,"entrar",{code:ra.code,nome:"Caio"})).erro,"entrou no meio da partida");
 const vez=()=>a.log.estado.tu,quem=()=>[a,b][vez()],outro=()=>[a,b][1-vez()];
 const n0=vez(),mun=()=>a.log.estado.am[n0][2];
 outro().emit("cmd",{t:"wpn",i:2});outro().emit("cmd",{t:"fire",ang:-1,pow:.5});await espera(200);
 assert.strictEqual(a.log.estado.st,"play","quem não é da vez atirou");
 quem().emit("cmd",{t:"wpn",i:"length"});quem().emit("cmd",{t:"fire",ang:"x",pow:1});await espera(150);
 assert.strictEqual(a.log.estado.wp,0);assert.strictEqual(a.log.estado.st,"play");
 quem().emit("cmd",{t:"wpn",i:2});quem().emit("cmd",{t:"fire",ang:-1.2,pow:.4});await espera(200);
 assert.strictEqual(mun(),4);assert.notStrictEqual(a.log.estado.st,"play");
 b.close();await espera(200);assert.strictEqual(a.log.sala.jogadores[1].on,false);
 const b2=await cliente();const r2=await pede(b2,"entrar",{code:ra.code,token:rb.token});assert.ok(!r2.erro);await espera(200);
 assert.strictEqual(b2.log.inicio.equipe,1);assert.ok(b2.log.n_estado>0);
 a.close();await espera(200);assert.strictEqual(b2.log.sala.anfitriao,true,"anfitrião não passou adiante");
 b2.close();c.close()});

test("sozinho com robô: o servidor joga a vez do robô",async()=>{
 const a=await cliente();await pede(a,"criar",{nome:"Ana",cfg:{robos:1,per:1}});a.emit("comecar");await espera(300);
 assert.strictEqual(a.log.inicio.cfg.teams.length,2);
 a.emit("cmd",{t:"wpn",i:2});a.emit("cmd",{t:"fire",ang:-1.57,pow:.1});
 let viu=false;for(let i=0;i<150&&!viu;i++){await espera(100);viu=a.log.estado.st==="over"||!!a.log.mira||String(a.log.estado.am[1])!==String(a.log.inicio.estado.am[1])}
 assert.ok(viu,"robô não jogou");a.emit("sair");a.close()});

test("língua-gancho online: servidor manda a corda; aparelho antigo desliga a novidade",async()=>{
 const a=await cliente();const r=await pede(a,"criar",{nome:"Ana",g:1,cfg:{robos:1,per:1}});a.emit("comecar");await espera(300);
 assert.strictEqual(a.log.inicio.cfg.gancho,1);assert.strictEqual(a.log.estado.am[0].length,RS.WEAPONS.length);
 const s=srv.salas.get(r.code).s;if(s.turn!==0){RS.endTurn(s);await espera(2600)}
 const g=s.cur;s.objs=[];s.raio=null;RS.rect(s,g.x-60,g.y-220,120,20);
 a.emit("cmd",{t:"wpn",i:RS.GANCHO});a.emit("cmd",{t:"target",x:g.x,y:g.y-200});await espera(250);
 assert.ok(g.lingua,"não prendeu");assert.strictEqual(a.log.estado.g[g.id].length,18);assert.ok(a.log.estado.g[g.id][17].length===3);
 const velho=await cliente();assert.match((await pede(velho,"entrar",{code:r.code,nome:"Zé",aceite:true})).erro,/versão nova/);
 a.emit("cmd",{t:"jump"});await espera(200);assert.ok(!g.lingua);assert.strictEqual(a.log.estado.g[g.id][17],0);
 a.emit("sair");a.close();velho.close();
 const b=await cliente(),c=await cliente();const rb=await pede(b,"criar",{nome:"Bia",g:1,cfg:{per:1}});await pede(c,"entrar",{code:rb.code,nome:"Cid"});
 b.emit("comecar");await espera(300);assert.strictEqual(b.log.inicio.cfg.gancho,0);assert.strictEqual(b.log.estado.am[0][RS.GANCHO],0);
 b.emit("sair");c.emit("sair");b.close();c.close()});

test("fim online: o último estado leva o placar para os celulares",async()=>{
 const a=await cliente();const r=await pede(a,"criar",{nome:"Ana",cfg:{robos:1,per:1}});a.emit("comecar");await espera(300);
 const s=srv.salas.get(r.code).s;s.objs=[];s.geckos.find(g=>g.t!==s.turn).y=s.water+5;
 await espera(3500);
 assert.strictEqual(a.log.estado.st,"over");assert.strictEqual(a.log.estado.es.length,2);assert.strictEqual(a.log.estado.lg.length,1);
 a.emit("sair");a.close()});
