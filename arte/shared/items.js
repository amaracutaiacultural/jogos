/* Itens, maldições e bombas especiais (agente ESPECIAIS). Sem DOM; estado só em G (JSON).
 * Não edita o core: os efeitos que duram entram por fora, envolvendo tick/danger de cada mapa.
 *   G.sp.z = [{t:'agua'|'oleo'|'gravura'|'cola'|'parede', ...}]   p.gold (moldura)   p.broke (orçamento) */
(function(root){
'use strict';
const AC=root.AC||require('./core.js');const I=AC.ITEMS,B=AC.BOMBS,A=AC.api;
const {DIRS}=AC;let {COLS,ROWS}=AC;AC.onSize.push((c,r)=>{COLS=c;ROWS=r;});
const DIAG=[[1,1],[-1,1],[-1,-1],[1,-1]];
const Z=G=>(G.sp||(G.sp={z:[]})).z;
const SPECIAL=['aquarela','nanquim','spray','oleo','cubista','colagem','gravura','arco','controle','mina','trincha','grude'];

/* ---------- área de cada bomba: a mesma conta serve para explodir, avisar os bots e desenhar ---------- */
function area(G,b,real){
 const x=Math.round(b.x),y=Math.round(b.y),out=[{x,y,d:-1,end:false,soft:false}],walls=[];
 const ray=(dx,dy,r,pierce,skip)=>{const d=DIRS.findIndex(q=>q[0]===dx&&q[1]===dy);
  for(let k=1;k<=r;k++){const X=x+dx*k,Y=y+dy*k;if(!A.inside(X,Y))break;const c=G.grid[Y][X];
   if(c&&c.s===1){if(skip)continue;walls.push({x:X-dx*.55,y:Y-dy*.55,d});break;}
   const soft=!!c;out.push({x:X,y:Y,d,end:k===r||(soft&&!pierce),soft});
   if(soft&&!pierce)break;if(real&&!pierce&&A.bombAt(G,X,Y))break;}};
 const cross=(r,pierce)=>{for(const[dx,dy]of DIRS)ray(dx,dy,r,pierce,false);};
 const diag=r=>{for(const[dx,dy]of DIAG)ray(dx,dy,r,false,true);};
 const t=b.type;
 if(t==='nanquim')cross(b.r,true);
 else if(t==='spray'){const r=Math.min(2,b.r);cross(r);diag(r);}
 else if(t==='cubista')diag(Math.max(3,b.r+1));
 else if(t==='colagem')cross(Math.min(2,b.r));
 else if(t==='aquarela'||t==='mina'||t==='grude')cross(1);
 else if(t==='trincha'){for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const X=x+dx,Y=y+dy;if((!dx&&!dy)||!A.inside(X,Y))continue;const c=G.grid[Y][X];if(c&&c.s===1)continue;out.push({x:X,y:Y,d:-1,end:false,soft:!!c});}}
 else if(t==='arco')cross(COLS);
 else cross(b.r);
 out.walls=walls;return out;}

function blast(G,b){const cells=area(G,b,true),p=G.players[b.o];
 for(const c of cells){if(c.soft)A.breakSoft(G,c.x,c.y,b.o);A.fireCell(G,c.x,c.y,b.o,c.d,c.end,{type:b.type});}
 for(const w of cells.walls)A.ev(G,'wall',{x:w.x,y:w.y,p:b.o,a:p.a,d:w.d});
 return cells;}

/* bot só larga bomba especial se tiver para onde correr; senão solta uma comum e guarda a especial.
 * O core escolhe o 1º passo de fuga pensando numa bomba em cruz; aqui refazemos essa escolha e conferimos
 * se, seguindo por ela (sem poder voltar por cima da bomba), dá para sair da área verdadeira. */
function search(G,p,from,d,n0,avoid){const q=[[from[0],from[1],n0,null]],seen=new Set([from[0]+from[1]*COLS]);if(avoid!==undefined)seen.add(avoid);
 for(let i=0;i<q.length;i++){const[x,y,n,first]=q[i];if(d[y][x]===99)return{first:first||[x,y],n};
  for(const[dx,dy]of DIRS){const nx=x+dx,ny=y+dy,k=nx+ny*COLS;if(seen.has(k)||!A.canEnter(G,p,nx,ny))continue;
   if(d[ny][nx]<99&&(d[ny][nx]===0||Math.abs(d[ny][nx]-(n+1)/p.spd)<.55))continue;seen.add(k);q.push([nx,ny,n+1,first||[nx,ny]]);}}
 return null;}
function escapes(G,p,b){const x=b.x,y=b.y,i=G.bombs.indexOf(b);
 G.bombs.splice(i,1);const guess=search(G,p,[x,y],AC.dangerMap(G,{x,y,t:2.5,r:p.range}),0);G.bombs.splice(i,0,b);
 if(!guess||!guess.n)return false;const d=AC.dangerMap(G),r=search(G,p,guess.first,d,1,x+y*COLS);
 return !!r&&r.n/(p.spd*(p.slow>0?.6:1))<b.t-.6;}
function guard(G,api,b,p){if(p.bot&&!escapes(G,p,b)){p.bombType=b.type;p.bn=(p.bn||0)+1;b.type='';}}

/* ---------- colagem: barreiras que nunca isolam ninguém ---------- */
const open=(G,x,y)=>A.inside(x,y)&&!G.grid[y][x]&&!A.bombAt(G,x,y);
function region(G,x,y,block){const seen=new Set(),q=[[x,y]];seen.add(x+y*COLS);
 for(let i=0;i<q.length;i++)for(const[dx,dy]of DIRS){const nx=q[i][0]+dx,ny=q[i][1]+dy,k=nx+ny*COLS;if(k===block||seen.has(k)||!open(G,nx,ny))continue;seen.add(k);q.push([nx,ny]);}
 return seen;}
function canWall(G,x,y){if(!open(G,x,y))return false;
 if(G.items.some(i=>i.x===x&&i.y===y)||G.feat.some(f=>f.x===x&&f.y===y)||G.fires.some(f=>f.x===x&&f.y===y))return false;
 const key=x+y*COLS;
 for(const p of G.players){if(!p.alive)continue;
  if(Math.abs(p.x-x)+Math.abs(p.y-y)<1.9||(p.lx===x&&p.ly===y))return false;
  const reg=region(G,Math.round(p.x),Math.round(p.y),-1);if(reg.has(key)&&reg.size<12)return false;}
 const near=DIRS.map(([dx,dy])=>[x+dx,y+dy]).filter(([a,b])=>open(G,a,b));
 if(near.length>1){const r=region(G,near[0][0],near[0][1],key);if(near.some(([a,b])=>!r.has(a+b*COLS)))return false;}
 return true;}
function collage(G,z){const cand=[];for(let y=1;y<ROWS-1;y++)for(let x=1;x<COLS-1;x++){const d=Math.abs(x-z.x)+Math.abs(y-z.y);if(d>=1&&d<=3)cand.push([x,y]);}
 let n=0;while(cand.length&&n<4){const[x,y]=cand.splice(A.irnd(G,cand.length),1)[0];if(!canWall(G,x,y))continue;
  G.grid[y][x]={s:1,w:'colagem'};Z(G).push({t:'parede',x,y,life:5,k:n});n++;}
 if(n)A.ev(G,'collage',{x:z.x,y:z.y,p:z.o});}

/* ---------- bombas especiais ---------- */
const plain=(extra)=>({place:guard,explode:(G,api,b)=>{const cells=blast(G,b);if(extra)extra(G,b,cells);}});
B.nanquim=plain();B.spray=plain();B.cubista=plain();B.arco=plain();
B.aquarela=plain((G,b)=>{const x=Math.round(b.x),y=Math.round(b.y),q=[[x,y,0]],seen=new Set([x+y*COLS]),z=Z(G);
 for(let i=0;i<q.length;i++){const[cx,cy,n]=q[i];z.push({t:'agua',x:cx,y:cy,wait:n*.45,life:6});if(n>=2)continue;
  for(const[dx,dy]of DIRS){const nx=cx+dx,ny=cy+dy,k=nx+ny*COLS;if(seen.has(k)||!A.inside(nx,ny)||G.grid[ny][nx])continue;seen.add(k);q.push([nx,ny,n+1]);}}});
B.oleo=plain((G,b,cells)=>{const z=Z(G);for(const c of cells)z.push({t:'oleo',x:c.x,y:c.y,o:b.o,life:2.4,age:0});});
B.gravura=plain((G,b,cells)=>Z(G).push({t:'gravura',x:Math.round(b.x),y:Math.round(b.y),o:b.o,life:1.4,max:1.4,cells:cells.map(c=>[c.x,c.y,c.d,c.end?1:0])}));
B.colagem=plain((G,b)=>Z(G).push({t:'cola',x:Math.round(b.x),y:Math.round(b.y),o:b.o,life:.7}));
/* poça de cola: não mata; fica no chão e prende quem pisar */
B.grude={place:guard,explode:(G,api,b)=>{const z=Z(G);for(const c of area(G,{x:b.x,y:b.y,r:1,type:'mina'},true))if(!c.soft)z.push({t:'grude',x:c.x,y:c.y,o:b.o,life:5,got:[]});}};
B.controle={place:(G,api,b,p)=>{b.remote=true;b.t=5;p.remote=b.id;}};

/* trincha: quadrado 3×3. O alcance guardado vira 1 para o core não marcar uma cruz maior que a explosão. */
const short=extra=>({place:(G,api,b,p)=>{guard(G,api,b,p);if(b.type)b.r=1;},explode:(G,api,b)=>{blast(G,b);},...extra});
B.trincha=short();
/* bisnaga pisada: não estoura sozinha; pouco antes do fim do pavio vira armadilha no chão (se o fogo chegar antes, explode) */
B.mina=short({tick:(G,api,b)=>{if(b.fly||b.t>1.4||b.t<=.1||b.vx||b.vy)return;const x=Math.round(b.x),y=Math.round(b.y);
 G.bombs.splice(G.bombs.indexOf(b),1);b.t=99;const p=G.players[b.o];if(p.remote===b.id)p.remote=0;
 Z(G).push({t:'mina',x,y,o:b.o,life:12,armed:false});}});
/* estêncil: a próxima bomba sai em fileira, para o lado que o artista olha */
B.fileira={place:(G,api,b,p)=>{b.type='';const[dx,dy]=DIRS[p.dir],extra=[];
 for(let k=1;G.bombs.filter(q=>q.o===p.i).length<p.max;k++){const x=b.x+dx*k,y=b.y+dy*k;
  if(!api.free(G,x,y)||G.players.some(q=>q.alive&&Math.round(q.x)===x&&Math.round(q.y)===y))break;extra.push(api.addBomb(G,{x,y,o:p.i,r:b.r}));}
 if(p.bot&&extra.length&&!escapes(G,p,b))G.bombs=G.bombs.filter(q=>!extra.includes(q));}};

/* luva e rodo: só para gente, no próprio botão de bomba. A bomba voa como a dos fantasmas (core cuida do voo). */
function toss(G,p,b,dx,dy,max){const x=Math.round(b.x),y=Math.round(b.y);
 for(let k=max;k>=1;k--){const X=x+dx*k,Y=y+dy*k;
  if(!A.free(G,X,Y)||G.bombs.some(q=>q.fly&&q.tx===X&&q.ty===Y))continue;
  Object.assign(b,{x,y,sx:x,sy:y,tx:X,ty:Y,fly:.55,vx:0,vy:0,pass:[]});delete b.mv;A.ev(G,'throw',{p:p.i});return true;}
 return false;}
function hands(G,inputs){if(G.intro>0||!inputs)return inputs;let out=inputs;
 for(const p of G.players){const inp=inputs[p.i];if(!inp||!inp.bomb||p.bot||!p.alive||!(p.glove||p.punch))continue;
  const x=Math.round(p.x),y=Math.round(p.y),[dx,dy]=DIRS[p.dir],under=A.bombAt(G,x,y),front=A.bombAt(G,x+dx,y+dy);
  let used=false;
  if(under){if(p.glove&&under.o===p.i)used=toss(G,p,under,dx,dy,4);}
  else if(p.punch&&front)used=toss(G,p,front,dx,dy,3);
  if(used){if(out===inputs)out=inputs.slice();out[p.i]=Object.assign({},inp,{bomb:false});}}
 return out;}
const step=AC.step;AC.step=(G,inputs)=>step(G,hands(G,inputs));

function thin(p){p.weak=0;p.range=Math.min(8,p.range+(p.lostWeak||0));p.lostWeak=0;}
/* lata furada: larga bombas sozinho. Bot só "vaza" no centro da casa e quando dá para fugir. */
function leak(G,p){const x=Math.round(p.x),y=Math.round(p.y);
 if(p.bot){if(Math.abs(p.x-p.tx)>.05||Math.abs(p.y-p.ty)>.05||A.bombAt(G,x,y)||G.grid[y][x])return;
  const t={id:-2,x,y,o:p.i,r:p.range,t:2.5,pass:[p.i],vx:0,vy:0,type:''};G.bombs.push(t);const ok=escapes(G,p,t);G.bombs.pop();if(!ok)return;}
 const keep=p.bombType,n=p.bn;p.bombType='';p.bn=0;if(A.placeBomb(G,p)){p.drip=.9;if(p.bot)p.think=0;}p.bombType=keep;p.bn=n;}

/* ---------- o que dura no tempo ---------- */
function tick(G,api,dt){
 for(const p of G.players){
  if(p.alive&&p.coats>0&&!p.shield&&p.inv<=0){p.shield=true;p.coats--;}
  if(p.weak>0){p.weak-=dt;if(p.weak<=0)thin(p);}
  if(p.drip>0)p.drip-=dt;
  if(p.alive&&p.curse>0&&p.curseK==='lata'&&!(p.drip>0))leak(G,p);
  if(p.gold>0)p.gold=Math.max(0,p.gold-dt);
  if(p.broke>0){p.broke-=dt;if(p.broke<=0)refund(p);}}
 if(!G.sp||!G.sp.z.length)return;
 const born=[];const list=G.sp.z;G.sp.z=born;
 for(const z of list){
  const c=G.grid[z.y][z.x];if(c&&c.w==='moldura')continue;
  if(z.t==='agua'){if(z.wait>0){z.wait-=dt;born.push(z);continue;}
   if(c)continue;for(const p of G.players)if(p.alive&&Math.abs(p.x-z.x)<.55&&Math.abs(p.y-z.y)<.55)p.slow=Math.max(p.slow,.25);}
  if(z.t==='mina'){if(c)continue;const on=G.players.some(p=>p.alive&&Math.abs(p.x-z.x)<.45&&Math.abs(p.y-z.y)<.45);
   if(!z.armed&&!on)z.armed=true;
   if((z.armed&&on)||G.fires.some(f=>f.x===z.x&&f.y===z.y)){A.ev(G,'boom',{x:z.x,y:z.y,p:z.o,type:'mina'});
    for(const q of area(G,{x:z.x,y:z.y,r:1,type:'mina'},true)){if(q.soft)A.breakSoft(G,q.x,q.y,z.o);A.fireCell(G,q.x,q.y,z.o,q.d,q.end,{type:'mina'});}continue;}
   z.life-=dt;if(z.life>0)born.push(z);continue;}
  if(z.t==='grude'){if(c)continue;for(const p of G.players)if(p.alive&&!z.got.includes(p.i)&&Math.abs(p.x-z.x)<.45&&Math.abs(p.y-z.y)<.45){z.got.push(p.i);p.stuck=1.6;}}
  if(z.t==='oleo'){z.age+=dt;if(c&&c.s===1)continue;
   if(z.age>.3){for(const p of G.players)if(p.alive&&Math.abs(p.x-z.x)<.5&&Math.abs(p.y-z.y)<.5)A.kill(G,p,z.o);
    const b=A.bombAt(G,z.x,z.y);if(b)b.t=Math.min(b.t,.07);}}
  z.life-=dt;
  if(z.life>0){born.push(z);continue;}
  if(z.t==='gravura'){A.ev(G,'boom',{x:z.x,y:z.y,p:z.o,type:'gravura'});
   for(const[x,y,d,end]of z.cells){const q=G.grid[y][x];if(q&&q.s===1)continue;if(q)A.breakSoft(G,x,y,z.o);A.fireCell(G,x,y,z.o,d,!!end,{type:'gravura'});}}
  if(z.t==='cola')collage(G,z);
  if(z.t==='parede'&&c&&c.w==='colagem'){G.grid[z.y][z.x]=null;A.ev(G,'break',{x:z.x,y:z.y,k:3});}
 }}

/* bots: acrescenta ao mapa de perigo as áreas que o core não conhece (diagonais, tinta molhada, segunda tiragem) */
function danger(G,d){
 const mark=(x,y,t)=>{if(t<d[y][x])d[y][x]=t;};
 for(let n=0;n<3;n++)for(const b of G.bombs){const x=Math.round(b.fly?b.tx:b.x),y=Math.round(b.fly?b.ty:b.y),t=Math.min(b.t,d[y][x]);
  for(const c of area(G,{x,y,r:b.r,type:b.type}))mark(c.x,c.y,t);}
 if(G.sp)for(const z of G.sp.z){
  if(z.t==='mina'){const t=d[z.y][z.x];if(t<99)for(const c of area(G,{x:z.x,y:z.y,r:1,type:'mina'}))mark(c.x,c.y,t);} /* fogo na armadilha estoura a cruz dela */
  if(z.t==='oleo'||z.t==='mina')mark(z.x,z.y,0);
  if(z.t==='gravura')for(const[x,y]of z.cells)mark(x,y,Math.max(0,z.life));}}

function hook(){for(const id in AC.MAPS){const M=AC.MAPS[id];if(M.spHook)continue;M.spHook=true;
 const t=M.tick,dg=M.danger;
 M.tick=(G,api,dt)=>{if(t)t.call(M,G,api,dt);tick(G,api,dt);};
 M.danger=(G,d)=>{if(dg)dg.call(M,G,d);danger(G,d);};}}
hook();
const create=AC.createGame;AC.createGame=o=>{hook();return create(o);};

/* ---------- itens: pesos somam 100 (70 comuns, 20 especiais, 5 raros, 5 maldições) ---------- */
I.tubo={nome:'+1 bomba',weight:32,pick:(G,a,p)=>p.max=Math.min(6,p.max+1)};
I.pincel={nome:'+ alcance',weight:32,pick:(G,a,p)=>p.range=Math.min(8,p.range+1)};
/* tubo de gato: um gato de tinta para montar; vale uma vida */
const gato=(k,n,nome)=>I['gato'+n]={nome,weight:8,cat:'especial',pick:(G,a,p)=>{p.cat=k;p.catCd=0;p.dash=0;}};
gato(1,'Azul','gato azul: PULA por cima das coisas');gato(2,'Laranja','gato laranja: dá PATADA');gato(3,'Verde','gato verde: DISPARA correndo');
I.tenis={nome:'+ velocidade',weight:12,pick:(G,a,p)=>p.spd=Math.min(4.32,p.spd+.27)};
I.espatula={nome:'chuta bombas',weight:5,pick:(G,a,p)=>p.kick=true};
I.verniz={nome:'escudo',weight:5,pick:(G,a,p)=>p.shield=true};
I.luva={nome:'luva: aperte bomba de novo e arremesse',weight:4,pick:(G,a,p)=>p.glove=true};
I.rodo={nome:'rodo: botão bomba dá soco na bomba à frente',weight:4,pick:(G,a,p)=>p.punch=true};

function refund(p){p.broke=0;p.max=Math.min(6,p.max+(p.lostMax||0));p.range=Math.min(8,p.range+(p.lostRange||0));p.lostMax=p.lostRange=0;}
const special=(k,nome,weight,pick)=>I[k]={nome,weight,cat:'especial',pick};
special('solvente','solvente!',1.5,(G,a,p)=>{
 p.curse=0;p.slow=0;if(p.broke>0)refund(p);if(p.weak>0)thin(p);
 const x=Math.round(p.x),y=Math.round(p.y);for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)if(A.inside(x+dx,y+dy))A.breakSoft(G,x+dx,y+dy,p.i);});
special('rolo','rolo atravessador!',1.8,(G,a,p)=>p.ghostwalk=4);
special('carimbo','carimbo: aprovado!',1.2,(G,a,p)=>A.gain(p,60));
/* quatro bombas principais saem com frequência e vêm com 3 cargas; as outras são raridades */
const equipa=(t,n=3)=>(G,a,p)=>{p.bombType=t;p.bn=n;};
special('controle','controle remoto: exploda quando quiser',6,equipa('controle'));
const bombItem=(t,nome,w,cat='especial',n=1)=>I['b_'+t]={nome,weight:w,cat,bomb:t,pick:equipa(t,n)};
bombItem('aquarela','bomba aquarela',.4);
bombItem('nanquim','nanquim: atravessa os blocos',6,'especial',3);
bombItem('grude','poça de cola: prende quem pisar',6,'especial',3);
bombItem('spray','bomba spray',.4);
bombItem('oleo','bomba a óleo',.4);
bombItem('cubista','bomba cubista',.4);
bombItem('colagem','bomba colagem',.4);
bombItem('gravura','bomba gravura',.4);
bombItem('arco','bomba arco-íris!',1.2,'raro');
bombItem('mina','mina de tinta: some no chão, pisou, estourou',6,'especial',3);
bombItem('trincha','bomba trincha: borrão 3×3',.4);
bombItem('fileira','estêncil: bombas em fileira à frente',.4);
special('balde','balde cheio: alcance máximo!',1.1,(G,a,p)=>{p.weak=0;p.lostWeak=0;p.range=8;});
special('fixador','fixador: rivais grudam no chão!',.8,(G,a,p)=>{for(const q of G.players)if(q!==p&&q.alive)q.slow=Math.max(q.slow,3.5);});
I.demao={nome:'duas demãos: 2 escudos',weight:1.2,cat:'raro',pick:(G,a,p)=>{p.coats=p.shield?2:1;p.shield=true;p.shieldT=0;}};
I.borracha={nome:'borracha nas bombas!',weight:1.2,cat:'raro',pick:(G,a,p)=>{
 G.bombs=G.bombs.filter(b=>b.o===p.i);
 for(const z of Z(G))if(z.t==='parede'&&G.grid[z.y][z.x]&&G.grid[z.y][z.x].w==='colagem')G.grid[z.y][z.x]=null;
 G.sp.z=[];A.ev(G,'erase',{p:p.i});}};
I.dourada={nome:'moldura dourada!',weight:1.4,cat:'raro',pick:(G,a,p)=>{p.gold=3;p.inv=Math.max(p.inv,3);}};

const curse=(k,nome,fn)=>I[k]={nome,weight:.625,bad:true,cat:'maldicao',pick:fn};
const set=K=>(G,a,p)=>{p.curse=5;p.curseK=K;};
curse('crise','controles invertidos!',set('crise'));
curse('bloqueio','bloqueio criativo!',set('bloqueio'));
curse('fresca','tinta fresca!',set('tinta'));
curse('critica','crítica destrutiva!',set('critica'));
curse('orcamento','falta de orçamento!',(G,a,p)=>{p.curse=6;p.curseK='orcamento';
 if(!(p.broke>0)){p.lostMax=p.max-1;p.lostRange=Math.max(0,p.range-1);p.max=1;p.range=Math.min(p.range,1);}p.broke=6;});

curse('lata','lata furada: vaza bomba sozinho!',set('lata'));
curse('aguada','tinta aguada: alcance 1!',(G,a,p)=>{p.curse=6;p.curseK='aguada';p.lostWeak=(p.lostWeak||0)+Math.max(0,p.range-1);p.range=Math.min(p.range,1);p.weak=6;});
curse('troca','troca de telas: trocou de lugar!',(G,a,p)=>{p.curse=1;p.curseK='troca';
 const o=G.players.filter(q=>q!==p&&q.alive);if(!o.length)return;const q=o[A.irnd(G,o.length)];
 for(const k of['x','y','tx','ty','lx','ly']){const v=p[k];p[k]=q[k];q[k]=v;}
 for(const u of[p,q]){u.inv=Math.max(u.inv,1);u.think=0;u.tx=Math.round(u.x);u.ty=Math.round(u.y);}});

AC.SPECIAL={area,tick,danger,list:SPECIAL};
if(typeof module!=='undefined')module.exports=AC;
})(typeof globalThis!=='undefined'?globalThis:this);
