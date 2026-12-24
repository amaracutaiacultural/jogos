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
