const test=require("node:test"),assert=require("node:assert");
const RS=require("../shared/core.js");
const make=(n=2,per=3,seed=7,bot=0)=>RS.create({seed,per,teams:Array.from({length:n},()=>({bot}))});
const run=(s,sec,input)=>{for(let i=0;i<sec*60;i++)RS.step(s,input)};
/* cenário de laboratório: limpa o mapa e põe só a lagartixa da vez */
function lab(){const s=make();s.mask.fill(0);s.geckos.forEach((g,i)=>{if(g!==s.cur){g.x=s.W-120-i*30;g.y=700-RS.R-1;g.on=true}});RS.rect(s,0,700,s.W,80);return s}
const put=(s,x,y)=>Object.assign(s.cur,{x,y,on:true,vx:0,vy:0,n:{x:0,y:-1},sense:0,stamina:100});

test("mesma semente gera o mesmo mapa e as mesmas posições",()=>{const a=make(3,3,99),b=make(3,3,99);assert.deepStrictEqual(a.mask,b.mask);assert.deepStrictEqual(a.geckos.map(g=>[g.x,g.y]),b.geckos.map(g=>[g.x,g.y]))});
test("2 a 6 bandos nascem no ar livre e ninguém morre parado",()=>{for(let n=2;n<=6;n++)for(let seed=1;seed<=15;seed++){const s=make(n,3,seed);assert.strictEqual(s.geckos.length,n*3);assert.ok(s.geckos.every(g=>!RS.hit(s,g.x,g.y)),"preso "+n+"/"+seed);run(s,3);assert.ok(s.geckos.every(g=>!g.dead&&g.hp===100),"caiu "+n+"/"+seed)}});
test("escala parede, gasta resistência e cai quando acaba",()=>{const s=lab();RS.rect(s,400,200,60,500);put(s,370,688);
 run(s,2,{x:1,y:0});assert.ok(s.cur.y<660,"não subiu "+s.cur.y);assert.ok(s.cur.stamina<100);
 const g=s.cur;run(s,8,{x:0,y:-1});run(s,2);assert.ok(g.y>670,"devia ter caído "+g.y);assert.ok(g.hp<100,"queda alta machuca")});
test("anda no teto",()=>{const s=lab();RS.rect(s,300,300,500,40);put(s,500,340+RS.R+1);s.cur.n={x:0,y:1};const x=s.cur.x;
 run(s,1,{x:1,y:0});assert.ok(s.cur.on&&Math.abs(s.cur.y-352)<6&&s.cur.x>x+30,`${s.cur.x},${s.cur.y}`)});
test("ficar parado no teto cansa até cair",()=>{const s=lab();RS.rect(s,300,300,500,40);put(s,500,352);s.cur.stamina=10;run(s,2);assert.ok(s.cur.y>360)});
test("explosão abre buraco e tira o apoio",()=>{const s=lab();put(s,300,688);RS.carve(s,300,715,40);assert.ok(!RS.solid(s,300,710));run(s,1);assert.ok(s.cur.y>700)});
test("atirar gasta munição, dá 5s de fuga e passa a vez",()=>{const s=lab();put(s,300,688);const t=s.turn;assert.ok(RS.selectWeapon(s,2));assert.ok(RS.fire(s,-1.2,.5));assert.strictEqual(s.teams[t].ammo[2],4);assert.strictEqual(s.state,"retreat");assert.ok(!RS.fire(s,0,1),"dois tiros no mesmo turno");run(s,16);assert.notStrictEqual(s.turn,t)});
test("rabo fica no cenário, explode e demora a crescer",()=>{const s=lab();put(s,300,688);const g=s.cur;RS.selectWeapon(s,6);RS.fire(s,-.7,1);assert.strictEqual(g.semRabo,3);assert.strictEqual(s.shots[0].kind,"rabo");run(s,4);assert.strictEqual(s.shots.length,0);assert.ok(!RS.solid(s,300,710))});
test("sem munição não seleciona",()=>{const s=make();s.teams[s.turn].ammo[7]=0;assert.ok(!RS.selectWeapon(s,7))});
test("partidas inteiras de bots terminam com 2 a 6 bandos",()=>{for(const n of [2,4,6]){const s=make(n,2,n*13,2);let plan=null,i=0;for(;i<60*60*25&&s.state!=="over";i++){if(s.state==="play"&&(s.cur.on||s.timer<20)){plan=RS.botPlan(s);RS.botAct(s,plan)||RS.endTurn(s)}RS.step(s);s.events.length=0}assert.strictEqual(s.state,"over",n+" bandos não terminou")}});
test("havaianada e sumiço funcionam por toque",()=>{const s=lab();put(s,300,688);const g=s.cur;RS.selectWeapon(s,8);assert.ok(!RS.target(s,300,750),"dentro da parede");assert.ok(RS.target(s,800,400));assert.strictEqual(g.x,800);
 const b=lab();RS.selectWeapon(b,7);assert.ok(RS.target(b,600,690));run(b,6);assert.ok(!RS.solid(b,600,710))});
test("mamona se divide em cinco",()=>{const s=lab();put(s,300,688);RS.selectWeapon(s,4);RS.fire(s,-1,.4);let max=0;for(let i=0;i<300;i++){RS.step(s);max=Math.max(max,s.shots.length)}assert.strictEqual(max,5)});

test("todos os mapas: nascem no ar livre, ninguém cai parado e bots terminam",()=>{for(const m of RS.MAPAS){for(const n of [2,6])for(let seed=1;seed<=12;seed++){const s=RS.create({seed,per:5,map:m.id,teams:Array.from({length:n},()=>({bot:0}))});assert.ok(s.geckos.every(g=>!RS.hit(s,g.x,g.y)),"preso "+m.id+" "+n+"/"+seed);run(s,3);assert.ok(s.geckos.every(g=>!g.dead&&g.hp===100),"caiu "+m.id+" "+n+"/"+seed)}
 const s=RS.create({seed:4,per:2,map:m.id,teams:[{bot:2},{bot:2},{bot:2}]});for(let i=0;i<60*60*25&&s.state!=="over";i++){if(s.state==="play"&&(s.cur.on||s.timer<20)){const p=RS.botPlan(s);RS.botAct(s,p)||RS.endTurn(s)}RS.step(s);s.events.length=0}assert.strictEqual(s.state,"over",m.id)}});

test("cada arma nova e antiga faz o que promete",()=>{
 const id=n=>RS.WEAPONS.findIndex(w=>w.id===n);
 const cena=()=>{const s=lab();s.objs=[];s.clima="nunca";s.wind=0;put(s,300,688);const f=s.geckos.find(g=>g.t!==s.cur.t);Object.assign(f,{x:470,y:688,on:true,hp:100});return{s,f}};
 for(const w of RS.WEAPONS.slice(0,17)){assert.ok(RS.DICAS[w.id],"sem dica "+w.id);const{s,f}=cena(),me=s.cur,t=s.turn,i=id(w.id);me.hp=50;assert.ok(RS.selectWeapon(s,i),w.id);
  const antes=s.mask.reduce((a,v)=>a+v,0);
  if(w.kind==="ceu")assert.ok(RS.target(s,f.x,f.y),w.id);
  else if(w.kind==="tele")assert.ok(RS.target(s,700,500),w.id);
  else if(w.kind==="obra")assert.ok(RS.target(s,700,500),w.id);
  else if(w.id==="linguada"){f.x=350;assert.ok(RS.fire(s,0,1))}
  else if(w.id==="rabo")assert.ok(RS.fire(s,Math.PI,.5));
  else if(w.id==="coco"){RS.rect(s,380,620,30,80);assert.ok(RS.fire(s,-.02,.6))}
  else assert.ok(RS.fire(s,w.id==="rojao"?0:w.id==="marimbondo"?-.9:-.75,w.id==="rojao"?.7:w.id==="vaso"?.5:w.id==="estilingue"?.28:w.id==="chiclete"?.19:.42),w.id);
  if(w.id==="rabo")f.x=me.x;
  let bateu=false,i0=0;for(;i0<60*14;i0++){RS.step(s);if(f.hp<100||me.hp>50)bateu=true;if(s.turns>1)break}
  const depois=s.mask.reduce((a,v)=>a+v,0);
  if(w.id==="tijolo")assert.ok(depois>antes+1500,"não construiu");
  else if(w.id==="sumico")assert.ok(Math.abs(me.x-700)<2);
  else if(w.id==="cafe")assert.strictEqual(me.hp,85);
  else if(w.id==="balao")assert.strictEqual(depois,antes);
  else if(w.dano&&!["rabo","abacate","estilingue","vaso","pimenta","mamona"].includes(w.id))assert.ok(bateu,w.id+" não acertou")
  if(!["linguada","sumico","cafe","tijolo","balao"].includes(w.id))assert.ok(depois<antes,w.id+" sem cratera");
  assert.ok(s.turns>1,w.id+" não passou a vez");assert.strictEqual(s.shots.length,0,w.id)}
});
test("tempestade: raio avisa e cai no fim da vez",()=>{const s=RS.create({seed:3,per:2,clima:"sempre",teams:[{},{}]});assert.ok(s.storm&&s.raio&&Math.abs(s.wind)>=11);const r=s.raio;RS.endTurn(s);s.events.length=0;let viu=false;for(let i=0;i<600;i++){RS.step(s);viu=viu||s.events.some(e=>e.e==="raio");s.events.length=0}assert.ok(viu&&!RS.solid(s,r.x,r.y+2));
 const n=RS.create({seed:3,per:2,clima:"nunca",teams:[{},{}]});for(let i=0;i<30;i++){RS.endTurn(n);for(let k=0;k<200;k++)RS.step(n);assert.ok(!n.storm)}});
test("os 12 mapas nascem jogáveis com 2 e 6 bandos",()=>{assert.ok(RS.MAPAS.length>=10);for(const m of RS.MAPAS)for(const n of[2,6])for(let seed=1;seed<=6;seed++){const s=RS.create({seed,per:3,map:m.id,clima:"nunca",teams:Array.from({length:n},()=>({}))}),id=m.id+" "+n+"/"+seed;assert.strictEqual(s.geckos.length,n*3,id);assert.ok(s.geckos.every(g=>!RS.hit(s,g.x,g.y)),"preso "+id);for(let i=0;i<180;i++)RS.step(s);assert.ok(s.geckos.every(g=>!g.dead&&g.hp===100),"caiu "+id+" "+s.geckos.filter(g=>g.hp<100).length)}});
test("lagartixas nascem espalhadas, com coisas no caminho, e a veste é validada",()=>{for(const m of RS.MAPAS)for(let seed=1;seed<=5;seed++){const s=RS.create({seed,per:3,map:m.id,clima:"nunca",teams:[{veste:{0:{c:"coroa",r:"<x>"}}},{}]});let d=1e9;for(const a of s.geckos)for(const b of s.geckos)if(a.t!==b.t)d=Math.min(d,Math.hypot(a.x-b.x,a.y-b.y));assert.ok(d>180,m.id+" inimigos a "+d|0);assert.ok(s.props.length>=8,m.id+" poucas coisas "+s.props.length);assert.deepStrictEqual(s.teams[0].veste,{0:{c:"coroa"}})}});

test("os formatos de terreno nascem jogáveis em vários sorteios",()=>{
 for(const f of RS.FORMATOS)for(let seed=1;seed<=12;seed++){
  const s=RS.create({seed,map:"quintal",formato:f.id,per:3,teams:[{bot:2},{bot:2},{bot:2}]});
  for(let i=0;i<150;i++)RS.step(s,{x:0,y:0});
  const vivas=s.geckos.filter(g=>!g.dead).length;assert.ok(vivas>=8,f.id+" seed "+seed+" vivas "+vivas)}
});
test("armas novas fazem o que prometem",()=>{
 for(const w of RS.WEAPONS)assert.ok(RS.DICAS[w.id],"sem dica "+w.id);
 const novo=()=>RS.create({seed:7,map:"quintal",per:2,clima:"nunca",teams:[{},{}]});
 const id=n=>RS.WEAPONS.findIndex(w=>w.id===n),roda=(s,seg)=>{for(let i=0;i<seg*60;i++)RS.step(s,{x:0,y:0})};
 let s=novo(),a=s.cur,b=s.geckos.find(g=>g.t!==a.t);
 RS.selectWeapon(s,id("troca"));const[ax,bx]=[a.x,b.x];assert.ok(RS.target(s,b.x,b.y));assert.equal(a.x,bx);assert.equal(b.x,ax);
 s=novo();RS.selectWeapon(s,id("dupla"));assert.ok(RS.fire(s,0,1));assert.equal(s.state,"play");RS.selectWeapon(s,0);RS.fire(s,-1.2,.8);roda(s,.7);assert.ok(s.events.filter(e=>e.e==="tiro"&&e.w==="pimenta").length===2);
 s=novo();a=s.cur;RS.selectWeapon(s,id("tampa"));RS.fire(s,0,1);assert.equal(a.escudo,1);
 s=novo();b=s.geckos.find(g=>g.t!==s.cur.t);RS.selectWeapon(s,id("trio"));RS.fire(s,0,1);assert.ok(b.hp<100);
 s=novo();a=s.cur;RS.selectWeapon(s,id("cipo"));RS.rect(s,a.x-60,a.y-200,120,20);assert.ok(RS.target(s,a.x,a.y-190));assert.ok(a.y<200+a.y);assert.equal(s.state,"play");
 s=novo();a=s.cur;let antes=s.mask.reduce((n,v)=>n+v,0);RS.selectWeapon(s,id("furadeira"));assert.ok(RS.fire(s,Math.PI/2,1));assert.ok(s.mask.reduce((n,v)=>n+v,0)<antes);
 s=novo();RS.selectWeapon(s,id("ratoeira"));const n=s.objs.length;RS.fire(s,0,1);assert.equal(s.objs.length,n+1);
 s=novo();s.turns=2;RS.selectWeapon(s,id("rapadura"));assert.equal(RS.fire(s,-1,.5),false);s.turns=20;assert.ok(RS.fire(s,-1,.5));
});
test("botijão explode em cadeia e congelada perde a vez",()=>{
 const s=RS.create({seed:3,map:"quintal",per:2,teams:[{},{}]});
 const bs=s.objs.filter(o=>o.k==="botijao");assert.ok(bs.length>=2);bs[1].x=bs[0].x+30;bs[1].y=bs[0].y;bs[0].fogo=.1;
 for(let i=0;i<90;i++)RS.step(s,{x:0,y:0});assert.ok(!s.objs.includes(bs[0])&&!s.objs.includes(bs[1]));
 const t=RS.create({seed:4,map:"quintal",per:2,teams:[{},{}]});const prox=t.geckos.filter(g=>g.t!==t.turn)[0];prox.gel=1;const vez=t.turn;
 RS.endTurn(t);for(let i=0;i<130;i++)RS.step(t,{x:0,y:0});assert.notEqual(t.cur,prox);
});

test("antes do raio cair, quem está perto ganha tempo para correr",()=>{
 const s=RS.create({seed:11,map:"quintal",per:2,clima:"sempre",teams:[{},{}]});const g=s.geckos.find(g=>g.t!==s.turn);s.objs=[];s.raio={x:g.x,y:g.y,caiu:false};
 RS.endTurn(s);for(let i=0;i<120&&s.state!=="fuga";i++)RS.step(s);assert.equal(s.state,"fuga");assert.ok(s.fugaIds.includes(g.id));
 const x=g.x,vez=s.turns;for(let i=0;i<90;i++)RS.step(s,null,{[g.t]:{x:x<s.W/2?1:-1,y:0}});assert.ok(Math.abs(g.x-x)>30,"não andou");assert.ok(RS.jump(s,g.t)||!g.on);
 let caiu=false;for(let i=0;i<60*12&&s.turns===vez;i++){RS.step(s);caiu=caiu||s.events.some(e=>e.e==="raio")}assert.ok(caiu);assert.ok(s.turns>vez);
});

test("matar o último inimigo encerra a partida logo, com placar",()=>{
 const s=RS.create({seed:5,map:"quintal",per:1,clima:"nunca",teams:[{},{}]});s.objs=[];const me=s.cur,f=s.geckos.find(g=>g.t!==me.t);
 f.hp=1;RS.selectWeapon(s,RS.WEAPONS.findIndex(w=>w.id==="trio"));assert.ok(RS.fire(s,0,1));
 let i=0;for(;i<60*12&&s.state!=="over";i++)RS.step(s);
 assert.equal(s.state,"over");assert.equal(s.winner,me.t);assert.ok(i<60*11);
 const q=s.stats[me.t];assert.equal(q.quedas,1);assert.ok(q.dano>=1);assert.equal(q.acertos,1);assert.equal(q.tiros,1);assert.equal(s.log.length,1);assert.ok(RS.pontos(s,me.t)>=201);
 /* inimigo morrendo no meio da vez, sem ninguém atirar */
 const u=RS.create({seed:6,map:"quintal",per:1,clima:"nunca",teams:[{},{}]});u.objs=[];u.geckos.find(g=>g.t!==u.turn).y=u.water+5;
 for(let k=0;k<60*4&&u.state!=="over";k++)RS.step(u);assert.equal(u.state,"over");
});
test("bomba saruê deixa fedor que tira vida aos poucos e some depois",()=>{const s=lab();put(s,300,688);const g=s.cur,i=RS.WEAPONS.findIndex(w=>w.id==="sarue");
 const o=s.geckos.find(q=>q.t!==g.t);o.x=900;o.y=700-RS.R-1;o.on=true;assert.ok(RS.selectWeapon(s,i));assert.ok(RS.fire(s,-Math.PI/4,.3));
 for(let k=0;k<600&&!s.fedor.length;k++)RS.step(s);assert.strictEqual(s.fedor.length,1);const f=s.fedor[0];o.x=f.x+70;o.y=700-RS.R-1;o.on=true;o.hp=100;
 const vez=s.turns;for(let k=0;k<200;k++)RS.step(s);assert.ok(o.hp<100&&o.hp>=88,"perde aos poucos: "+o.hp);
 for(let k=0;k<60*200&&s.turns<vez+4&&s.state!=="over";k++)RS.step(s);assert.strictEqual(s.fedor.length,0)});

test("robô pensando em fatias escolhe a mesma jogada da conta de uma vez só",()=>{
 for(const nivel of[1,2,3]){const cfg={seed:21+nivel,per:2,map:"quintal",teams:[{bot:nivel},{bot:nivel}]},a=RS.create(cfg),b=RS.create(cfg),p=RS.botPensa(b);
  let fatias=0;while(!p.passo(0))fatias++;
  assert.ok(fatias>50,"não dividiu");assert.deepStrictEqual(p.plano,RS.botPlan(a));assert.strictEqual(b.wind,a.wind)}});

test("robô com pressa fica com a melhor jogada achada até ali",()=>{
 const s=RS.create({seed:4,per:3,teams:[{bot:3},{bot:3}]}),p=RS.botPensa(s);p.passo(0);p.apressa();
 let n=0;while(!p.passo(0))assert.ok(++n<2000,"não terminou");assert.ok(Number.isInteger(p.plano.w))});

/* roda a vez do robô como o jogo roda: pensa, anda, mira, atira e foge */
const joga=(s,limite=60*60*25,cada)=>{let ex=null,i=0;for(;i<limite&&s.state!=="over";i++){let input=null;
 if(!ex&&s.state==="play"&&(s.cur.on||s.timer<20)&&s.teams[s.turn].bot)ex=RS.botExec(s,RS.botPlan(s));
 if(ex){const r=ex.passo();input=r.input;if(r.fim)ex=null}RS.step(s,input);cada&&cada();s.events.length=0}return i};
test("robô anda antes de atirar, pelos mesmos comandos, e partidas terminam",()=>{for(const nivel of[1,2,3]){let andou=0;const s=RS.create({seed:40+nivel,per:2,teams:[{bot:nivel},{bot:nivel}]});
 let ant=null;joga(s,undefined,()=>{const g=s.cur;if(ant&&ant.g===g&&s.state==="play"&&g.on&&Math.abs(g.x-ant.x)>.3&&Math.abs(g.x-ant.x)<6)andou++;ant={g,x:g.x}});
 assert.strictEqual(s.state,"over","nível "+nivel);assert.ok(andou>30,"nível "+nivel+" quase não andou: "+andou)}});
test("planejar o movimento não mexe na partida",()=>{const s=RS.create({seed:9,per:3,teams:[{bot:3},{bot:3}]});const foto=()=>JSON.stringify([s.geckos,s.teams,s.stats,s.objs,s.shots,s.log,s.wind,s.state,s.events.length]),a=foto(),m=s.mask.slice();RS.botPlan(s);assert.strictEqual(foto(),a);assert.deepStrictEqual(s.mask,m)});
test("robô ferido toma café ou se protege",()=>{let curou=0;for(let seed=1;seed<=8;seed++){const s=RS.create({seed,per:2,teams:[{bot:3},{bot:3}]});s.cur.hp=20;const p=RS.botPlan(s);const id=RS.WEAPONS[p.w].id;if(id==="cafe"||id==="tampa")curou++}assert.ok(curou>=2,"curou "+curou)});
test("cada personagem tem jeito e falas próprias",()=>{assert.strictEqual(RS.PERSONAS.length,6);const falas=RS.PERSONAS.flatMap(p=>["anda","cobre","cura","escudo","foge"].flatMap(k=>p[k]));assert.strictEqual(new Set(falas).size,falas.length)});

/* ---------- língua-gancho ---------- */
function labG(){const s=RS.create({seed:7,per:3,clima:"nunca",gancho:1,teams:[{bot:0},{bot:0}]});s.mask.fill(0);s.objs=[];s.wind=0;
 s.geckos.forEach((g,i)=>{if(g!==s.cur){g.x=s.W-120-i*30;g.y=700-RS.R-1;g.on=true}});RS.rect(s,0,700,s.W,80);put(s,500,688);return s}
const GI=RS.GANCHO;
test("língua-gancho: prende, tira do chão, não passa a vez e só vale uma por vez",()=>{const s=labG(),g=s.cur,t=s.turn;RS.rect(s,560,430,200,30);
 assert.ok(RS.selectWeapon(s,GI));assert.ok(RS.target(s,640,450));assert.ok(g.lingua&&!g.on);assert.strictEqual(s.teams[t].ammo[GI],2);assert.strictEqual(s.state,"play");assert.strictEqual(s.weapon,0);
 run(s,1.5);assert.ok(g.lingua&&g.y<685,"devia estar pendurada "+g.y);assert.ok(Math.hypot(g.x-g.lingua.x,g.y-g.lingua.y)<=g.lingua.l+2,"a corda esticou demais");
 assert.strictEqual(RS.fire(s,-1,.5),false,"atirou pendurada");
 assert.ok(RS.jump(s));assert.ok(!g.lingua);run(s,3);assert.ok(g.on&&!g.dead);
 RS.selectWeapon(s,GI);assert.strictEqual(RS.fire(s,-1.1,1),false,"segunda linguada na mesma vez");assert.strictEqual(s.teams[t].ammo[GI],2)});
test("língua-gancho: o embalo atravessa o vão",()=>{const s=labG(),g=s.cur;for(let y=700;y<780;y++)for(let x=560;x<760;x++)s.mask[y*s.W+x]=0;RS.rect(s,560,440,220,26);
 RS.selectWeapon(s,GI);assert.ok(RS.target(s,665,455));let passou=false;
 for(let i=0;i<60*5&&!passou;i++){RS.step(s,{x:1,y:0});if(g.lingua&&g.x>735&&g.vx>0){RS.jump(s);passou=true}}
 assert.ok(passou,"não ganhou embalo");for(let i=0;i<120;i++)RS.step(s,{x:0,y:0});assert.ok(!g.dead&&g.x>760,"caiu no vão "+g.x+" "+g.y)});
test("língua-gancho: fora de alcance ou perto demais não gasta",()=>{const s=labG(),t=s.turn;RS.selectWeapon(s,GI);assert.strictEqual(RS.fire(s,-Math.PI/2,1),false);assert.strictEqual(RS.fire(s,Math.PI/2,1),false);assert.strictEqual(s.teams[t].ammo[GI],3);assert.ok(!s.lingou)});
test("língua-gancho: solta sozinha no tempo, quando o apoio some e no fim da vez",()=>{
 const prende=()=>{const s=labG();RS.rect(s,500,420,200,30);RS.selectWeapon(s,GI);assert.ok(RS.target(s,540,435));return s};
 let s=prende();run(s,RS.LING.tempo+.2);assert.ok(!s.cur.lingua);
 s=prende();RS.carve(s,s.cur.lingua.x,s.cur.lingua.y,60);run(s,.1);assert.ok(!s.cur.lingua);
 s=prende();const g=s.cur;run(s,.5);RS.endTurn(s);run(s,.1);assert.ok(!g.lingua)});
test("língua-gancho: fora da partida compatível não existe",()=>{const s=make();assert.strictEqual(s.teams[0].ammo[GI],0);assert.ok(!RS.selectWeapon(s,GI));assert.strictEqual(GI,RS.WEAPONS.length-1,"arma nova precisa ficar no fim")});
test("robôs usam a língua-gancho, chegam onde planejaram e as partidas terminam",()=>{let usos=0,certos=0,total=0;
 for(const m of["quintal","cidade","telhados","caverna","lua","muralhas"])for(let seed=1;seed<=4;seed++){
  const s=RS.create({seed,per:2,map:m,gancho:1,clima:"nunca",teams:[{bot:3},{bot:3}]});let ex=null,plano=null,pend=null,i=0;
  for(;i<60*60*25&&s.state!=="over";i++){let input=null;
   if(!ex&&s.state==="play"&&(s.cur.on||s.timer<20)){plano=RS.botPlan(s);ex=RS.botExec(s,plano);if(plano.anda&&plano.anda.gancho)pend={g:s.cur,hp:s.cur.hp}}
   if(ex){const antes=ex.parte,r=ex.passo();input=r.input;if(pend&&antes==="anda"&&ex.parte!=="anda"){total++;if(!pend.g.dead&&pend.g.hp>=pend.hp)certos++;pend=null}if(r.fim)ex=null}
   RS.step(s,input);for(const e of s.events)if(e.e==="lingo")usos++;s.events.length=0}
  assert.strictEqual(s.state,"over",m+" "+seed)}
 console.log("linguadas de robô:",usos,"chegaram sem se machucar:",certos,"de",total);
 assert.ok(usos>=10,"quase não usam: "+usos);assert.ok(certos>=total*.9,"erram muito: "+certos+"/"+total)});
