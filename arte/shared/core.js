/* Arte & Caos — regras. Sem DOM: roda igual no navegador e no servidor.
 * O estado G é JSON puro (sem Set, sem referências a objetos): o servidor pode mandá-lo inteiro.
 * Tudo que é visual ou sonoro sai como evento em G.events; quem consome esvazia o array. */
(function(root){
'use strict';
const DT=1/60,DIRS=[[0,1],[-1,0],[1,0],[0,-1]];
/* tamanhos de tabuleiro. Só os mapas com tam:true mudam de tamanho; os desenhados à mão são sempre 'p'. */
const SIZES={p:[15,11],m:[19,13],g:[23,15]};
let COLS=15,ROWS=11,START,RING;
const onSize=[];
function measure(c,r){COLS=c;ROWS=r;const mx=(c-1)/2,my=(r-1)/2;
 START=[[1,1],[c-2,r-2],[c-2,1],[1,r-2],[mx,1],[mx,r-2],[1,my],[c-2,my]];RING=2*(c-1)+2*(r-1);}
measure(15,11);
/* cada partida tem o seu tamanho (G.cols/G.rows). Como tudo roda numa linha só, basta trocar antes de mexer nela. */
function use(G){const c=(G&&G.cols)||15,r=(G&&G.rows)||11;if(c===COLS&&r===ROWS)return;measure(c,r);
 if(root.AC){root.AC.COLS=c;root.AC.ROWS=r;root.AC.START=START;root.AC.RING=RING;root.AC.api.COLS=c;root.AC.api.ROWS=r;}
 for(const f of onSize)f(c,r);}
const PODER=[['Noite Estrelada','gira as bombas próximas para longe'],['Invenção','bomba remota: aperte de novo para explodir'],['Resistência','escudo por 3 segundos'],['Grande Onda','empurra bombas e rivais'],
 ['Coluna de Ferro','escudo por 3 segundos'],['Cinzel','bomba remota: aperte de novo para explodir'],['Antropofagia','gira as bombas próximas para longe'],['Bicho','escudo por 3 segundos'],['Maman','empurra bombas e rivais'],['Em Série','bomba remota: aperte de novo para explodir'],['Coroa','gira as bombas próximas para longe'],['Parangolé','empurra bombas e rivais']];
/* tipo de poder de cada artista: 0 gira, 1 remota, 2 escudo, 3 onda */
const KIND=[0,1,2,3,2,1,0,2,3,1,0,3];
/* Registros que os outros módulos preenchem */
const MAPS={},ITEMS={},BOMBS={};

/* ---------- utilidades ---------- */
function rnd(G){G.seed=(G.seed*48271)%2147483647;return (G.seed-1)/2147483646;}
const irnd=(G,n)=>rnd(G)*n|0;
function ev(G,t,d){const e=d||{};e.t=t;G.events.push(e);if(G.events.length>600)G.events.shift();}
const cell=(G,x,y)=>G.grid[y]&&G.grid[y][x];
const inside=(x,y)=>x>0&&y>0&&x<COLS-1&&y<ROWS-1;
const bombAt=(G,x,y)=>G.bombs.find(b=>!b.fly&&Math.round(b.x)===x&&Math.round(b.y)===y);
const free=(G,x,y)=>inside(x,y)&&!G.grid[y][x]&&!bombAt(G,x,y);
function canEnter(G,p,x,y){if(!inside(x,y))return false;const c=G.grid[y][x];if(c&&!(c.s===2&&p.ghostwalk>0))return false;const b=bombAt(G,x,y);return !b||p.dash>0||b.pass.includes(p.i);}
function gain(p,n){p.insp=Math.min(100,p.insp+n);}
const map=G=>MAPS[G.map];

/* ---------- criação ---------- */
function createGame(o){
 const id=MAPS[o.map]?o.map:Object.keys(MAPS)[0],size=MAPS[id].tam&&SIZES[o.size]?o.size:MAPS[id].tam?'m':'p';
 use({cols:SIZES[size][0],rows:SIZES[size][1]});
 const G={cols:COLS,rows:ROWS,size,seed:(o.seed||1)%2147483646+1,map:id,level:o.level??1,ghosts:o.ghosts!==false,
  grid:[],players:[],bombs:[],fires:[],items:[],feat:[],m:{},time:o.time||180,v:2,tick:0,intro:o.intro??1.6,over:false,winner:-1,si:0,fall:0,events:[],nid:1};
 const M=map(G),list=o.players||[{artist:0},{artist:1,bot:true},{artist:2,bot:true},{artist:3,bot:true}];
 for(let y=0;y<ROWS;y++){G.grid.push([]);for(let x=0;x<COLS;x++){let c=null;
   if(!inside(x,y))c={s:1,w:'borda'};
   else if(x%2===0&&y%2===0)c={s:1,w:M.wall?M.wall(G,x,y):'pilar'};
   else if(!START.slice(0,Math.max(4,list.length)).some(([a,b])=>Math.abs(a-x)+Math.abs(b-y)<3)&&rnd(G)<(M.density??.6))c={s:2,k:M.soft?M.soft(G):0};
   G.grid[y].push(c);}}
 list.forEach((q,i)=>G.players.push({i,a:q.artist%PODER.length,skin:q.skin||'',k:KIND[q.artist%PODER.length],name:q.name||'',bot:!!q.bot,x:START[i][0],y:START[i][1],dir:0,anim:0,alive:true,ghost:false,max:1,range:1,spd:2.7,
  kick:false,shield:false,bn:0,cat:0,catCd:0,dash:0,stuck:0,shieldT:0,inv:2,curse:0,curseK:'',slow:0,ghostwalk:0,cd:1.5,p:0,think:0,tx:START[i][0],ty:START[i][1],insp:0,cells:{},remote:0,s:0,bombType:'',brush:0,tint:0,lx:START[i][0],ly:START[i][1]}));
 G.spiral=spiral();
 if(M.init)M.init(G,api);
 especiais(G,M.mix);
 return G;}
/* coisas especiais entre os blocos: 4 = reforçado (aguenta 2 explosões), 5 = caixa-surpresa (sempre solta item),
 * 6 = lata de tinta (explode junto, em cadeia) */
function especiais(G,mix){const[a,b,c]=mix||[.1,.06,.07];
 for(const row of G.grid)for(const q of row){if(!q||q.s!==2)continue;const r=rnd(G);if(r<a)q.k=4;else if(r<a+b)q.k=5;else if(r<a+b+c)q.k=6;}}
function spiral(){const o=[];let x0=1,y0=1,x1=COLS-2,y1=ROWS-2;for(let r=0,n=COLS>=23?3:2;r<n;r++){for(let x=x0;x<=x1;x++)o.push([x,y0]);for(let y=y0+1;y<=y1;y++)o.push([x1,y]);for(let x=x1-1;x>=x0;x--)o.push([x,y1]);for(let y=y1-1;y>y0;y--)o.push([x0,y]);x0++;y0++;x1--;y1--;}return o;}

/* ---------- bombas ---------- */
function addBomb(G,o){const b=Object.assign({id:G.nid++,x:0,y:0,o:0,t:2.5,r:2,pass:[],vx:0,vy:0,type:''},o);
 b.pass=G.players.filter(q=>q.alive&&Math.abs(q.x-b.x)<.8&&Math.abs(q.y-b.y)<.8).map(q=>q.i);G.bombs.push(b);return b;}
const own=(G,i)=>G.bombs.filter(b=>b.o===i&&b.type!=='lata').length;
function placeBomb(G,p){const x=Math.round(p.x),y=Math.round(p.y);if(!p.alive||(p.curse>0&&p.curseK==='bloqueio')||bombAt(G,x,y)||G.grid[y][x]||own(G,p.i)>=p.max)return false;
 const b=addBomb(G,{x,y,o:p.i,r:p.range,type:p.bombType});if(!(p.bn>1))p.bombType='';if(p.bn>0)p.bn--;if(BOMBS[b.type]&&BOMBS[b.type].place)BOMBS[b.type].place(G,api,b,p);ev(G,'bomb',{x,y,p:p.i,type:b.type});return true;}
const ringPos=s=>{s=(s%RING+RING)%RING;const a=COLS-1,b=ROWS-1;if(s<=a)return[s,0];s-=a;if(s<=b)return[a,s];s-=b;if(s<=a)return[a-s,b];s-=a;return[0,b-s];};
function ringOf(x,y){const a=COLS-1,b=ROWS-1,d=[[y,x],[a-x,a+y],[b-y,a+b+(a-x)],[x,2*a+b+(b-y)]];d.sort((m,n)=>m[0]-n[0]);return d[0][1];}
function inward(p){if(p.y<=0)return[0,1];if(p.y>=ROWS-1)return[0,-1];if(p.x<=0)return[1,0];return[-1,0];}
function ghostThrow(G,p){if(p.cd>0||!G.ghosts)return;const[ix,iy]=inward(p);let tx=0,ty=0,ok=false;
 for(let k=3;k>=1;k--){tx=Math.round(p.x)+ix*k;ty=Math.round(p.y)+iy*k;if(free(G,tx,ty)){ok=true;break;}}if(!ok)return;
 G.bombs.push({id:G.nid++,x:p.x,y:p.y,sx:p.x,sy:p.y,tx,ty,fly:.55,o:p.i,t:2,r:2,pass:[],vx:0,vy:0,type:'',ghost:true});p.cd=5;ev(G,'throw',{p:p.i});}

function kill(G,p,by){if(!p.alive||p.inv>0)return;
 if(p.cat>0){p.cat=0;p.dash=0;p.inv=1.5;ev(G,'shield',{p:p.i});return;}
 if(p.shield){p.shield=false;p.shieldT=0;p.inv=1.5;ev(G,'shield',{p:p.i});return;}
 p.alive=false;p.remote=0;p.brush=0;const q=by>=0?G.players[by]:null;if(q&&q!==p)gain(q,25);
 const vx=Math.round(p.x),vy=Math.round(p.y);ev(G,'death',{p:p.i,x:p.x,y:p.y,by});
 if(G.ghosts&&G.time>30){p.ghost=true;p.s=ringOf(p.x,p.y);[p.x,p.y]=ringPos(p.s);p.cd=2.5;}
 if(q&&q!==p&&q.ghost&&G.ghosts&&G.time>30&&!G.grid[vy][vx]){q.ghost=false;q.alive=true;q.x=vx;q.y=vy;q.tx=vx;q.ty=vy;q.lx=vx;q.ly=vy;q.inv=1;ev(G,'revive',{p:q.i});}}

/* uma célula atingida por tinta: fogo, evento de pintura, reação em cadeia */
function fireCell(G,x,y,owner,d,end,opt){opt=opt||{};const p=G.players[owner];
 G.fires.push({x,y,t:opt.t||.55,o:owner,d,end,type:opt.type||''});ev(G,'splat',{x,y,p:owner,a:p.a,d,end,type:opt.type||''});
 const key=x+y*COLS;if(!p.cells[key]){p.cells[key]=1;gain(p,2);}
 const other=bombAt(G,x,y);if(other&&other.type!=='lata')other.t=Math.min(other.t,.07);
 G.items=G.items.filter(q=>!(q.x===x&&q.y===y&&q.age>.6));}
function breakSoft(G,x,y,owner){const c=G.grid[y][x];if(!c||c.s!==2)return false;
 /* reforçado: a primeira batida só racha */
 if(c.k===4&&!c.hit){c.hit=1;ev(G,'crack',{x,y});return true;}
 G.grid[y][x]=null;ev(G,'break',{x,y,k:c.k});if(owner>=0)gain(G.players[owner],8);
 if(c.k===6&&owner>=0){addBomb(G,{x,y,o:owner,t:.35,r:1,type:'lata'});return true;}
 const caixa=c.k===5,bom=k=>!caixa||!ITEMS[k].bad;
 if(caixa||rnd(G)<(c.k===4?.75:.4)){let tot=0;for(const k in ITEMS)if(bom(k))tot+=ITEMS[k].weight;let r=rnd(G)*tot;for(const k in ITEMS){if(!bom(k))continue;r-=ITEMS[k].weight;if(r<=0){G.items.push({x,y,k,age:0});break;}}}return true;}
/* alcance em linha: para em parede; quebra o primeiro objeto e para */
function line(G,b,dx,dy,r){for(let k=1;k<=r;k++){const x=Math.round(b.x)+dx*k,y=Math.round(b.y)+dy*k,c=cell(G,x,y),d=DIRS.findIndex(q=>q[0]===dx&&q[1]===dy);
  if(!c&&!inside(x,y))break;
  if(c&&c.s===1){ev(G,'wall',{x:x-dx*.55,y:y-dy*.55,p:b.o,a:G.players[b.o].a,d});break;}
  if(c&&c.s===2){breakSoft(G,x,y,b.o);if(!G.grid[y][x])fireCell(G,x,y,b.o,d,true,{type:b.type});break;}
  fireCell(G,x,y,b.o,d,k===r,{type:b.type});if(bombAt(G,x,y))break;}}
function explode(G,b){const i=G.bombs.indexOf(b);if(i<0)return;G.bombs.splice(i,1);const x=Math.round(b.x),y=Math.round(b.y),p=G.players[b.o];if(p.remote===b.id)p.remote=0;
 ev(G,'boom',{x,y,p:b.o,type:b.type});
 const T=BOMBS[b.type];if(T&&T.explode){T.explode(G,api,b);return;}
 fireCell(G,x,y,b.o,-1,false,{type:b.type});for(const[dx,dy]of DIRS)line(G,b,dx,dy,b.r);}

/* ---------- poderes ---------- */
function shove(p,q){const dx=q.x-p.x,dy=q.y-p.y;return Math.abs(dx)>=Math.abs(dy)?[Math.sign(dx)||1,0]:[0,Math.sign(dy)||1];}
const remoteBomb=(G,p)=>p.remote&&G.bombs.find(b=>b.id===p.remote);
/* cada gato tem um poder no botão do gato, com recarga:
 * azul (1) PULA por cima de parede, caixa ou bomba; laranja (2) dá PATADA (chuta a bomba ou quebra a caixa); verde (3) DISPARA e atravessa bombas */
const CATCD=[0,4,4,7];
function catCan(G,p){use(G);if(!p.alive||!(p.cat>0))return null;const[dx,dy]=DIRS[p.dir],x=Math.round(p.x),y=Math.round(p.y),ax=x+dx,ay=y+dy;
 if(p.cat===1){if(free(G,ax+dx,ay+dy))return{jump:[ax+dx,ay+dy]};return free(G,ax,ay)?{jump:[ax,ay]}:null;}
 if(p.cat===2){for(const b of[bombAt(G,ax,ay),bombAt(G,x,y)]){if(!b||b.vx||b.vy)continue;if(free(G,Math.round(b.x)+dx,Math.round(b.y)+dy))return{kick:b,d:[dx,dy]};}
  const c=cell(G,ax,ay);return c&&c.s===2?{paw:[ax,ay]}:null;}
 return{dash:true};}
function useCat(G,p){if(!p.alive||!(p.cat>0)||p.catCd>0||(p.curse>0&&p.curseK==='critica'))return false;const c=catCan(G,p);if(!c)return false;
 const e={p:p.i,k:p.cat,x:p.x,y:p.y,d:p.dir};
 if(c.jump){[p.x,p.y]=c.jump;p.tx=p.lx=p.x;p.ty=p.ly=p.y;p.think=0;p.inv=Math.max(p.inv,.3);}
 else if(c.kick){[c.kick.vx,c.kick.vy]=c.d;c.kick.pass=[];}
 else if(c.paw){breakSoft(G,c.paw[0],c.paw[1],p.i);}
 else p.dash=2.2;
 const q=c.jump||c.paw||(c.kick&&[Math.round(c.kick.x),Math.round(c.kick.y)])||[p.x,p.y];e.tx=q[0];e.ty=q[1];
 p.catCd=CATCD[p.cat];ev(G,'cat',e);return true;}
function usePower(G,p){use(G);if(!p.alive||(p.curse>0&&p.curseK==='critica'))return;
 const rb=remoteBomb(G,p);if(rb){rb.t=.05;p.remote=0;return;}
 if(p.insp<100)return;const x=Math.round(p.x),y=Math.round(p.y);
 if(p.k===0||p.k===3){const reach=p.k===0?3:2.6;
  for(const b of G.bombs){if(b.fly||Math.hypot(b.x-p.x,b.y-p.y)>reach)continue;const[dx,dy]=shove(p,b),bx=Math.round(b.x),by=Math.round(b.y);if(free(G,bx+dx,by+dy)){b.x=bx+dx;b.y=by+dy;b.vx=b.vy=0;b.pass=[];}}
  if(p.k===3)for(const q of G.players){if(q===p||!q.alive||Math.hypot(q.x-p.x,q.y-p.y)>reach)continue;const[dx,dy]=shove(p,q),qx=Math.round(q.x)+dx,qy=Math.round(q.y)+dy;if(canEnter(G,q,qx,qy)){q.x=qx;q.y=qy;q.tx=qx;q.ty=qy;q.lx=qx;q.ly=qy;}}}
 if(p.k===1){if(bombAt(G,x,y))return;p.remote=addBomb(G,{x,y,o:p.i,t:5,r:p.range,remote:true}).id;}
 if(p.k===2){p.shield=true;p.shieldT=3;}
 p.insp=0;ev(G,'power',{p:p.i,a:p.a,x:p.x,y:p.y});}

/* ---------- movimento na grade ---------- */
function move(G,p,d,dist){const[dx,dy]=DIRS[d];p.dir=d;p.anim+=dist*2.6;
 const rx=Math.round(p.x),ry=Math.round(p.y),nx=rx+dx,ny=ry+dy,along=dx?(p.x-rx)*dx:(p.y-ry)*dy,off=dx?p.y-ry:p.x-rx;
 if(!canEnter(G,p,nx,ny)&&along>=-.001){const b=bombAt(G,nx,ny);if(b&&p.kick&&Math.abs(off)<.3&&!b.vx&&!b.vy&&free(G,nx+dx,ny+dy)){b.vx=dx;b.vy=dy;ev(G,'kick',{p:p.i});}
  if(Math.abs(off)>.12){const s=Math.sign(off);if(canEnter(G,p,rx+(dx?0:s),ry+(dy?0:s))&&canEnter(G,p,nx+(dx?0:s),ny+(dy?0:s))){if(dx)p.y+=s*Math.min(dist,1-Math.abs(off));else p.x+=s*Math.min(dist,1-Math.abs(off));}}return;}
 if(Math.abs(off)>.001){const s=Math.min(Math.abs(off),dist)*Math.sign(off);if(dx)p.y-=s;else p.x-=s;dist-=Math.abs(s);if(dist<=0)return;if(Math.abs(off)>.45)return;}
 let tx=p.x+dx*dist,ty=p.y+dy*dist;
 if(!canEnter(G,p,nx,ny)){if((tx-rx)*dx>0)tx=rx;if((ty-ry)*dy>0)ty=ry;}
 p.x=tx;p.y=ty;}
const speed=(G,p)=>{const M=map(G);return p.spd*(p.cat===3?1.2:1)*(p.dash>0?1.8:1)*(p.stuck>0?.12:1)*(p.slow>0?.6:1)*(p.curse>0&&p.curseK==='tinta'?.65:1)*(M.speed?M.speed(G,p,Math.round(p.x),Math.round(p.y)):1);};

/* ---------- bots ---------- */
function dangerMap(G,extra){use(G);const d=Array.from({length:ROWS},()=>Array(COLS).fill(99));
 for(const f of G.fires)d[f.y][f.x]=0;
 const list=G.bombs.map(b=>({x:Math.round(b.fly?b.tx:b.x),y:Math.round(b.fly?b.ty:b.y),t:b.t,r:b.r}));if(extra)list.push(extra);
 const latas=new Set();
 for(let n=0;n<2;n++)for(const b of list){b.t=Math.min(b.t,d[b.y][b.x]);const mark=(x,y)=>d[y][x]=Math.min(d[y][x],b.t);mark(b.x,b.y);for(const[dx,dy]of DIRS)for(let k=1;k<=b.r;k++){const x=b.x+dx*k,y=b.y+dy*k,c=cell(G,x,y);
  /* lata no caminho: ela estoura em seguida e alcança as casas em volta */
  if(c&&c.k===6&&!latas.has(x+y*COLS)){latas.add(x+y*COLS);list.push({x,y,t:b.t+.35,r:1});}
  if(c||!inside(x,y))break;mark(x,y);}}
 if(G.time<30)for(let k=G.si;k<Math.min(G.si+6,G.spiral.length);k++){const[x,y]=G.spiral[k];d[y][x]=Math.min(d[y][x],(k-G.si)*.4+.2);}
 const M=map(G);if(M.danger)M.danger(G,d);
 return d;}
function bfs(G,p,danger,goal,strict){const sx=Math.round(p.x),sy=Math.round(p.y),q=[[sx,sy,0,null]],seen=new Set([sx+sy*COLS]);
 for(let i=0;i<q.length;i++){const[x,y,n,first]=q[i];if(goal(x,y,n))return{first:first||[x,y],n};
  for(const[dx,dy]of DIRS){const nx=x+dx,ny=y+dy,k=nx+ny*COLS;if(seen.has(k)||!canEnter(G,p,nx,ny))continue;const when=(n+1)/p.spd;
   if(danger[ny][nx]<99&&(strict||Math.abs(danger[ny][nx]-when)<.55||danger[ny][nx]===0))continue;seen.add(k);q.push([nx,ny,n+1,first||[nx,ny]]);}}
 return null;}
function think(G,p){const lv=G.level,danger=dangerMap(G),x=Math.round(p.x),y=Math.round(p.y);
 const go=r=>{if(r){p.tx=r.first[0];p.ty=r.first[1];}else{p.tx=x;p.ty=y;}};
 if(danger[y][x]<99){if(lv===0&&rnd(G)<.25)return;go(bfs(G,p,danger,(a,b)=>danger[b][a]===99,false));return;}
 const foes=G.players.filter(q=>q!==p&&q.alive);
 const worth=(a,b)=>{let v=0;for(const[dx,dy]of DIRS)for(let k=1;k<=p.range;k++){const c=cell(G,a+dx*k,b+dy*k);if(foes.some(q=>Math.round(q.x)===a+dx*k&&Math.round(q.y)===b+dy*k))v+=3;if(c){if(c.s===2)v+=1;break;}}return v;};
 const safeAfter=()=>{const d2=dangerMap(G,{x,y,t:2.5,r:p.range});return bfs(G,p,d2,(a,b)=>d2[b][a]===99,false);};
 if(worth(x,y)>0&&own(G,p.i)<p.max&&rnd(G)<[.25,.6,.95][lv]){const esc=safeAfter();if(esc&&placeBomb(G,p)){go(esc);return;}}
 let r=bfs(G,p,danger,(a,b)=>G.items.some(i=>i.x===a&&i.y===b&&!(ITEMS[i.k]||{}).bad),true);
 if(!r||r.n>7){const hunt=lv===2&&rnd(G)<.5;r=bfs(G,p,danger,(a,b,n)=>n>0&&(hunt?worth(a,b)>=3:worth(a,b)>0),true)||bfs(G,p,danger,(a,b,n)=>n>0&&foes.some(q=>Math.abs(q.x-a)+Math.abs(q.y-b)<2),true);}
 if(!r){const o=DIRS.map(([dx,dy])=>[x+dx,y+dy]).filter(([a,b])=>canEnter(G,p,a,b)&&danger[b][a]===99);if(o.length){const c=o[irnd(G,o.length)];p.tx=c[0];p.ty=c[1];}return;}
 go(r);}
function botMove(G,p,dt){p.think-=dt;const at=Math.abs(p.x-p.tx)<.02&&Math.abs(p.y-p.ty)<.02;
 if(at){p.x=p.tx;p.y=p.ty;if(p.think<=0){think(G,p);p.think=[.3,.1,0][G.level];}}
 const dx=p.tx-p.x,dy=p.ty-p.y;if(Math.abs(dx)<.02&&Math.abs(dy)<.02){p.anim=0;return;}
 const d=Math.abs(dx)>Math.abs(dy)?(dx<0?1:2):(dy<0?3:0),st=speed(G,p)*[.75,.9,1][G.level]*dt,bx=p.x,by=p.y;
 move(G,p,d,Math.min(st,Math.max(Math.abs(dx),Math.abs(dy))));
 if(p.x===bx&&p.y===by){p.tx=Math.round(p.x);p.ty=Math.round(p.y);}}
function botPower(G,p){const near=(o,r)=>Math.hypot(o.x-p.x,o.y-p.y)<r,d=dangerMap(G),x=Math.round(p.x),y=Math.round(p.y),b=remoteBomb(G,p);
 if(b){const hit=q=>(Math.round(q.x)===b.x&&Math.abs(q.y-b.y)<=b.r)||(Math.round(q.y)===b.y&&Math.abs(q.x-b.x)<=b.r);if(!hit(p)&&G.players.some(q=>q!==p&&q.alive&&hit(q)))usePower(G,p);return;}
 if(p.cat>0&&!(p.catCd>0)){const c=catCan(G,p),perigo=d[y][x]<99;
  if(c&&((c.jump&&d[c.jump[1]][c.jump[0]]===99&&(perigo||rnd(G)<.004))||(c.kick&&c.kick.t>.3)||(c.paw&&!perigo&&rnd(G)<.02)||(c.dash&&(perigo||rnd(G)<.002))))useCat(G,p);}
 if(p.insp<100)return;const foe=G.players.some(q=>q!==p&&q.alive&&near(q,2.4)),bomb=G.bombs.some(q=>near(q,2.4));
 if((p.k===0&&bomb&&d[y][x]<99)||(p.k===2&&d[y][x]<.8)||(p.k===3&&(foe||d[y][x]<99))||(p.k===1&&foe&&d[y][x]===99)){usePower(G,p);if(p.k===1){p.think=0;p.tx=x;p.ty=y;}}}
function botGhost(G,p,dt){const t=G.players.find(q=>q.alive);if(!t)return;const goal=ringOf(t.x,t.y);const diff=((goal-p.s)%RING+RING*1.5)%RING-RING/2;
 p.s+=Math.sign(diff)*Math.min(Math.abs(diff),dt*3.5);[p.x,p.y]=ringPos(Math.round(p.s*10)/10);
 if(p.cd<=0&&Math.abs(diff)<.6&&rnd(G)<[.3,.6,.9][G.level])ghostThrow(G,p);}

/* ---------- um passo de 1/60 s. inputs[i]={dir:-1..3,bomb,power,brush,tint} ---------- */
function step(G,inputs){
 use(G);const dt=DT;G.tick++;
 if(G.intro>0){G.intro-=dt;return;}
 const M=map(G);
 for(const i of G.items)i.age+=dt;
 if(!G.over){const before=Math.ceil(G.time);G.time=Math.max(0,G.time-dt);if(G.time<=33&&G.time>30&&Math.ceil(G.time)!==before)ev(G,'warn');}
 if(M.tick&&!G.over)M.tick(G,api,dt);
 for(const h of AC.HOOKS||[])h(G,api,dt);
 for(const p of G.players){const inp=inputs[p.i]||{dir:-1};p.inv-=dt;p.cd-=dt;p.curse=Math.max(0,p.curse-dt);p.slow=Math.max(0,p.slow-dt);p.stuck=Math.max(0,(p.stuck||0)-dt);p.catCd=Math.max(0,(p.catCd||0)-dt);p.dash=Math.max(0,(p.dash||0)-dt);
  if(p.ghostwalk>0){p.ghostwalk-=dt;if(p.ghostwalk<=0&&G.grid[Math.round(p.y)][Math.round(p.x)]){p.x=p.lx;p.y=p.ly;p.tx=p.x;p.ty=p.y;}}
  if(p.shieldT>0){p.shieldT-=dt;if(p.shieldT<=0)p.shield=false;}
  if(p.alive){
   if(inp.brush!==undefined)p.brush=inp.brush;if(inp.tint!==undefined)p.tint=inp.tint;
   const ox=p.x,oy=p.y;
   if(p.bot){botPower(G,p);botMove(G,p,dt);}
   else{if(inp.cat)useCat(G,p);if(inp.power)usePower(G,p);let d=inp.dir;if(d>=0){if(p.curse>0&&p.curseK==='crise')d=[3,2,1,0][d];move(G,p,d,speed(G,p)*dt);}else p.anim=0;if(inp.bomb)placeBomb(G,p);}
   if(p.brush&&(p.x!==ox||p.y!==oy))ev(G,'stroke',{p:p.i,a:p.a,x0:ox,y0:oy,x1:p.x,y1:p.y,brush:p.brush,tint:p.tint});
   const rx=Math.round(p.x),ry=Math.round(p.y);
   if(!G.grid[ry][rx]){if(rx!==p.lx||ry!==p.ly){p.lx=rx;p.ly=ry;if(M.enter)M.enter(G,api,p,rx,ry);}}
   for(const b of G.bombs)if(b.pass.includes(p.i)&&(Math.abs(p.x-b.x)>.85||Math.abs(p.y-b.y)>.85))b.pass.splice(b.pass.indexOf(p.i),1);
   const it=G.items.find(q=>Math.abs(q.x-p.x)<.45&&Math.abs(q.y-p.y)<.45);
   if(it){G.items.splice(G.items.indexOf(it),1);const I=ITEMS[it.k];if(I){I.pick(G,api,p);if(!I.bad)gain(p,10);ev(G,'item',{p:p.i,k:it.k});}}
  }else if(p.ghost&&!G.over){
   if(p.bot)botGhost(G,p,dt);else{if(inp.dir>=0){const[dx,dy]=DIRS[inp.dir],here=ringPos(p.s),fw=ringPos(p.s+.5),bw=ringPos(p.s-.5);const sf=(fw[0]-here[0])*dx+(fw[1]-here[1])*dy,sb=(bw[0]-here[0])*dx+(bw[1]-here[1])*dy;if(sf>.1)p.s+=(G.v?3.75:5)*dt;else if(sb>.1)p.s-=(G.v?3.75:5)*dt;[p.x,p.y]=ringPos(p.s);}if(inp.bomb)ghostThrow(G,p);}
  }}
 for(const b of [...G.bombs]){
  if(b.fly){b.fly-=dt;const k=1-Math.max(0,b.fly)/.55;b.x=b.sx+(b.tx-b.sx)*k;b.y=b.sy+(b.ty-b.sy)*k;if(b.fly<=0){b.fly=0;b.x=b.tx;b.y=b.ty;if(G.grid[b.ty][b.tx])G.bombs.splice(G.bombs.indexOf(b),1);}continue;}
  if(b.vx||b.vy){const cx=Math.round(b.x),cy=Math.round(b.y),nx=cx+b.vx,ny=cy+b.vy,blocked=!free(G,nx,ny)||G.players.some(q=>q.alive&&Math.round(q.x)===nx&&Math.round(q.y)===ny);const s=7*dt;b.x+=b.vx*s;b.y+=b.vy*s;if(blocked&&((b.x-cx)*b.vx>=0&&(b.y-cy)*b.vy>=0)){b.x=cx;b.y=cy;b.vx=b.vy=0;}}
  if(BOMBS[b.type]&&BOMBS[b.type].tick)BOMBS[b.type].tick(G,api,b,dt);
  b.t-=dt;if(b.t<=0)explode(G,b);}
 for(const f of G.fires){f.t-=dt;if(f.t>.12)for(const p of G.players)if(p.alive&&Math.abs(p.x-f.x)<.62&&Math.abs(p.y-f.y)<.62)kill(G,p,f.o);}
 G.fires=G.fires.filter(f=>f.t>0);
 if(G.time<30&&!G.over){G.fall-=dt;if(G.fall<=0&&G.si<G.spiral.length){G.fall=29/G.spiral.length;const[x,y]=G.spiral[G.si++];G.grid[y][x]={s:1,w:'moldura'};G.items=G.items.filter(i=>i.x!==x||i.y!==y);G.feat=G.feat.filter(f=>f.x!==x||f.y!==y);G.bombs=G.bombs.filter(b=>b.fly||Math.round(b.x)!==x||Math.round(b.y)!==y);for(const p of G.players)if(p.alive&&Math.round(p.x)===x&&Math.round(p.y)===y){p.inv=0;p.shield=false;p.cat=0;kill(G,p,-1);}ev(G,'frame',{x,y});}}
 const alive=G.players.filter(p=>p.alive);
 if(!G.over&&(alive.length<=1||G.time<=0)){G.over=true;G.winner=alive.length===1?alive[0].i:-1;ev(G,'over',{winner:G.winner});}
}
const api={rnd,irnd,ev,cell,inside,bombAt,free,canEnter,gain,kill,addBomb,fireCell,breakSoft,line,explode,placeBomb,ringPos,inward,DIRS,COLS,ROWS,use};
const AC={SIZES,onSize,use,COLS,ROWS,DT,DIRS,START,RING,PODER,KIND,MAPS,ITEMS,BOMBS,api,createGame,step,dangerMap,usePower,useCat,CATCD,catCan,remoteBomb,ringPos,inward};
root.AC=AC;if(typeof module!=='undefined')module.exports=AC;
})(typeof globalThis!=='undefined'?globalThis:this);
