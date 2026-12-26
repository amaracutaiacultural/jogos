/* Mapas (agente MAPAS). Contrato em CONTRATO.md.
 * Cada mapa tem UMA mecânica, sempre anunciada antes de mudar, e a ensina aos bots em danger().
 * Estado da mecânica: G.m (JSON puro). Eventos: 'mapfx' {k:'warn'|'go', id} para som/avisos. */
(function(root){
'use strict';
const AC=root.AC||require('./core.js');
const A=AC.api,{DIRS}=AC;let {COLS,ROWS}=AC;AC.onSize.push((c,r)=>{COLS=c;ROWS=r;});

/* ---------- utilidades ---------- */
const at=(list,x,y)=>list.findIndex(c=>c[0]===x&&c[1]===y);
const ring=(cx,cy)=>[[-1,-1],[0,-1],[1,-1],[1,0],[1,1],[0,1],[-1,1],[-1,0]].map(([a,b])=>[cx+a,cy+b]);
const clear=(G,cells)=>{for(const[x,y]of cells)if(G.grid[y][x]&&G.grid[y][x].s===2)G.grid[y][x]=null;};
const fx=(G,k)=>A.ev(G,'mapfx',{k,id:G.map});
const cellOf=o=>[Math.round(o.x),Math.round(o.y)];
/* marca no mapa de perigo a explosão de uma bomba hipotética em (x,y) daqui a t segundos */
function markBlast(G,d,x,y,r,t){const mark=(a,b)=>d[b][a]=Math.min(d[b][a],t);mark(x,y);
 for(const[dx,dy]of DIRS)for(let k=1;k<=r;k++){const a=x+dx*k,b=y+dy*k;if(!A.inside(a,b)||G.grid[b][a])break;mark(a,b);}}
/* O core testa "se eu puser a bomba aqui" sem avisar o mapa: reconhece essa bomba hipotética
 * (marca de 2,5 s exatos sob um bot, sem bomba real ali) para o bot prever o deslocamento. */
function hypothetical(G,d){const o=[];for(const p of G.players){if(!p.bot||!p.alive)continue;const[x,y]=cellOf(p);if(d[y][x]===2.5&&!A.bombAt(G,x,y))o.push({x,y,t:2.5,r:p.range,vx:0,vy:0});}return o;}

/* ---------- correnteza genérica: esteira, água e redemoinho carregam bombas paradas ----------
 * flow(G,b,x,y,daqui) -> [dx,dy] | null */
function openFor(G,b,x,y){if(!A.inside(x,y)||G.grid[y][x])return false;
 for(const o of G.bombs)if(o!==b&&!o.fly&&((Math.round(o.x)===x&&Math.round(o.y)===y)||(o.mv&&o.mv[2]===x&&o.mv[3]===y)))return false;
 return !G.players.some(p=>p.alive&&Math.round(p.x)===x&&Math.round(p.y)===y);}
function carry(G,dt,v,flow){for(const b of G.bombs){if(b.fly)continue;
  if(b.vx||b.vy){delete b.mv;continue;}
  if(!b.mv){const[x,y]=cellOf(b),f=flow(G,b,x,y,0);if(!f||!openFor(G,b,x+f[0],y+f[1])){b.x=x;b.y=y;continue;}b.mv=[x,y,x+f[0],y+f[1]];b.mp=0;}
  let[x,y,nx,ny]=b.mv;
  if(b.mp<.5&&!openFor(G,b,nx,ny)){b.mv=[nx,ny,x,y];b.mp=1-b.mp;[x,y,nx,ny]=b.mv;}
  b.mp=Math.min(1,b.mp+v*dt);b.x=x+(nx-x)*b.mp;b.y=y+(ny-y)*b.mp;
  if(b.mp>=1){b.x=nx;b.y=ny;delete b.mv;}}}
function drift(G,d,v,flow,extra){for(const b of [...G.bombs,...extra]){if(b.vx||b.vy)continue;
  const c={wet:b.wet};let x=Math.round(b.fly?b.tx:b.x),y=Math.round(b.fly?b.ty:b.y);const t=Math.max(0,b.t),path=[[x,y]];
  for(let k=1;k<=Math.floor(v*t+.6);k++){const f=flow(G,c,x,y,(k-1)/v);if(!f)break;const nx=x+f[0],ny=y+f[1];
   if(!A.inside(nx,ny)||G.grid[ny][nx]||(A.bombAt(G,nx,ny)&&A.bombAt(G,nx,ny)!==b))break;x=nx;y=ny;path.push([x,y]);}
  if(path.length>1)for(const[a,c2]of path)markBlast(G,d,a,c2,b.r,t);}}

const base=(o,flow)=>{if(flow){o.danger=(G,d)=>drift(G,d,o.flowSpeed,flow,hypothetical(G,d));o.flow=flow;}AC.MAPS[o.id]=o;return o;};

/* ================= 1. Ateliê de Van Gogh: redemoinho ================= */
const SWIRLS=[[4,4],[10,6],[10,4],[4,6],[6,6],[8,4]];
function swirlFlow(G,b,x,y,ahead){const m=G.m;if(m.ph==='idle')return null;
 const from=m.ph==='warn'?m.left:0,to=m.ph==='warn'?m.left+6:m.left;if(ahead<from||ahead>to)return null;
 const R=ring(...m.c),i=at(R,x,y);if(i<0)return null;const n=R[(i+1)%8];return[n[0]-x,n[1]-y];}
base({id:'gogh',nome:'Ateliê de Van Gogh',desc:'redemoinhos da noite estrelada arrastam as bombas',density:.6,flowSpeed:2.2,
 wall:(G,x,y)=>(x===6||x===8)&&(y===4||y===6)?'busto':(x*3+y)%4<2?'vaso':'tinta',
 soft:G=>[0,0,0,1,2,2,3][A.irnd(G,7)],
 init(G){G.m={ph:'idle',left:9,c:SWIRLS[0]};},
 tick(G,a,dt){const m=G.m;m.left-=dt;
  if(m.left<=0){if(m.ph==='idle'){const list=SWIRLS.filter(c=>c[0]!==m.c[0]||c[1]!==m.c[1]);m.c=list[A.irnd(G,list.length)];m.ph='warn';m.left=2.2;fx(G,'warn');}
   else if(m.ph==='warn'){m.ph='on';m.left=6;fx(G,'go');}else{m.ph='idle';m.left=7;}}
  carry(G,dt,this.flowSpeed,swirlFlow);}},swirlFlow);

/* ================= 2. Oficina de Leonardo: esteiras ================= */
const BELT=(()=>{const o=[];for(let x=3;x<=11;x++)o.push([x,3]);for(let y=4;y<=7;y++)o.push([11,y]);for(let x=10;x>=3;x--)o.push([x,7]);for(let y=6;y>=4;y--)o.push([3,y]);return o;})();
function beltDir(x,y,s){const i=at(BELT,x,y);if(i<0)return null;const n=BELT[(i+s+BELT.length)%BELT.length];return[n[0]-x,n[1]-y];}
const beltFlow=(G,b,x,y,ahead)=>beltDir(x,y,G.m.ph==='warn'&&ahead>G.m.left?-G.m.s:G.m.s);
base({id:'leonardo',nome:'Oficina de Leonardo',desc:'a esteira leva as bombas e às vezes inverte',density:.62,flowSpeed:1.7,
 wall:(G,x,y)=>(x+y)%4===0?'engrenagem':'estante',
 soft:G=>[0,0,1,1,2,3][A.irnd(G,6)],
 init(G){G.m={ph:'run',left:15,s:1,belt:BELT};clear(G,BELT);},
 tick(G,a,dt){const m=G.m;m.left-=dt;
  if(m.left<=0){if(m.ph==='run'){m.ph='warn';m.left=2.5;fx(G,'warn');}else{m.ph='run';m.left=13;m.s=-m.s;for(const b of G.bombs)delete b.mv;fx(G,'go');}}
  carry(G,dt,this.flowSpeed,beltFlow);},
 speed(G,p,x,y){const f=beltDir(x,y,G.m.s);if(!f)return 1;const[dx,dy]=DIRS[p.dir],k=f[0]*dx+f[1]*dy;return k>0?1.25:k<0?.8:1;}},beltFlow);

/* ================= 3. Jardim de Monet: água e pontes ================= */
const BRIDGES=[3,7,11],STREAMS=[3,7];
const water=(x,y)=>STREAMS.includes(y)&&x>0&&x<COLS-1;
function riverFlow(G,b,x,y,ahead){if(!water(x,y)){b.wet=false;return null;}
 if(BRIDGES.includes(x)){if(!b.wet)return null;}else b.wet=true;
 const s=(G.m.ph==='warn'&&ahead>G.m.left?-G.m.s:G.m.s)*(y===3?1:-1);return[s,0];}
base({id:'monet',nome:'Jardim de Monet',desc:'a água carrega as bombas; atravesse pelas pontes',density:.55,flowSpeed:1.8,
 wall:(G,x,y)=>(x+y)%4===0?'vasopedra':'arbusto',
 soft:G=>[0,0,1,1,2,3][A.irnd(G,6)],
 init(G){G.m={ph:'run',left:14,s:1,bridges:BRIDGES,streams:STREAMS};for(const y of STREAMS)clear(G,Array.from({length:COLS-2},(_,i)=>[i+1,y]));},
 tick(G,a,dt){const m=G.m;m.left-=dt;
  if(m.left<=0){if(m.ph==='run'){m.ph='warn';m.left=2.5;fx(G,'warn');}else{m.ph='run';m.left=12;m.s=-m.s;for(const b of G.bombs)delete b.mv;fx(G,'go');}}
  carry(G,dt,this.flowSpeed,riverFlow);},
 speed:(G,p,x,y)=>water(x,y)&&!BRIDGES.includes(x)?.82:1},riverFlow);

/* ================= 4. Universo de Dalí: portais e relógios ================= */
const PORTALS=[[3,3],[11,7],[11,3],[3,7]];
/* pares: fase 0 em diagonal (0-1, 2-3); fase 1 lado a lado (0-2, 1-3) */
const PAIRS=[[1,0,3,2],[2,3,0,1]];
const partner=(G,i)=>PAIRS[G.m.s][i];
const portalAt=(G,x,y)=>G.feat.some(f=>f.t==='portal'&&f.x===x&&f.y===y)?at(PORTALS,x,y):-1;
base({id:'dali',nome:'Universo de Dalí',desc:'portais; quando o relógio derrete, os pares trocam',density:.6,
 wall:(G,x,y)=>(x+y)%4===0?'pedestal':'comoda',
 soft:G=>[0,0,1,2,2,3][A.irnd(G,6)],
 init(G){G.m={ph:'run',left:12,full:12,s:0,cd:[0,0,0,0,0,0,0,0]};clear(G,PORTALS);G.feat=PORTALS.map(([x,y],i)=>({t:'portal',x,y,i}));},
 tick(G,a,dt){const m=G.m;m.left-=dt;m.cd=m.cd.map(v=>Math.max(0,v-dt));
  if(m.left<=0){if(m.ph==='run'){m.ph='warn';m.left=2.5;fx(G,'warn');}else{m.ph='run';m.left=m.full=11;m.s=1-m.s;fx(G,'go');}}
  /* bomba chutada atravessa o portal e segue no mesmo sentido */
  for(const b of G.bombs){if(b.fly||!(b.vx||b.vy))continue;const[x,y]=cellOf(b),i=portalAt(G,x,y);if(i<0){delete b.port;continue;}
   if(b.port===i||(b.x-x)*b.vx+(b.y-y)*b.vy<0)continue;const j=partner(G,i),[px,py]=PORTALS[j];
   if(portalAt(G,px,py)<0||G.grid[py][px]||A.bombAt(G,px,py))continue;b.x=px;b.y=py;b.port=j;A.ev(G,'portal',{x:px,y:py});}},
 enter(G,a,p,x,y){const i=portalAt(G,x,y);if(i<0||G.m.cd[p.i]>0)return;const[px,py]=PORTALS[partner(G,i)];
  if(portalAt(G,px,py)<0||G.grid[py][px]||A.bombAt(G,px,py)||G.players.some(q=>q!==p&&q.alive&&Math.round(q.x)===px&&Math.round(q.y)===py))return;
  p.x=p.tx=p.lx=px;p.y=p.ty=p.ly=py;p.think=0;G.m.cd[p.i]=1.6;A.ev(G,'portal',{x:px,y:py,p:p.i});},
 /* entrar num portal leva ao par: o perigo de lá vale aqui também */
 danger(G,d){const now=PORTALS.map(([x,y])=>d[y][x]);PORTALS.forEach(([x,y],i)=>{d[y][x]=Math.min(now[i],now[partner(G,i)]);});}});

/* ================= 5. Maracutaia Cultural: discos de vinil que giram ================= */
const DISCS=[{x:4,y:4,s:1},{x:10,y:6,s:-1}];
/* gira em 1 casa (45°) tudo o que está no anel do disco: caixotes, itens, bombas e artistas */
function spin(G,D){const R=ring(D.x,D.y);if(R.some(([x,y])=>G.grid[y][x]&&G.grid[y][x].s===1))return;
 const to=i=>R[(i+D.s+8)%8],cells=R.map(([x,y])=>G.grid[y][x]);
 const items=G.items.map(it=>at(R,it.x,it.y)),bombs=G.bombs.map(b=>b.fly?-1:at(R,...cellOf(b))),pl=G.players.map(p=>p.alive?at(R,...cellOf(p)):-1);
 cells.forEach((c,i)=>{const[x,y]=to(i);G.grid[y][x]=c;});
 items.forEach((i,k)=>{if(i>=0)[G.items[k].x,G.items[k].y]=to(i);});
 bombs.forEach((i,k)=>{if(i>=0){const b=G.bombs[k];[b.x,b.y]=to(i);b.vx=b.vy=0;}});
 pl.forEach((i,k)=>{if(i<0)return;const p=G.players[k],[x,y]=to(i);p.x=p.tx=p.lx=x;p.y=p.ty=p.ly=y;});}
base({id:'maracutaia',nome:'Maracutaia Cultural',desc:'os vinis do ateliê coletivo giram e levam tudo junto',density:.6,
 wall:(G,x,y)=>(x===4&&y===4)||(x===10&&y===6)?'eixo':(x*3+y)%4<2?'escultura':'bancada',
 soft:G=>[0,0,1,1,2,3][A.irnd(G,6)],
 init(G){G.m={ph:'idle',left:9,steps:0,n:0,discs:DISCS};},
 tick(G,a,dt){const m=G.m;m.left-=dt;if(m.left>0)return;
  if(m.ph==='idle'){m.ph='warn';m.left=2.2;fx(G,'warn');}
  else if(m.ph==='warn'){m.ph='on';m.n=2;m.left=0;fx(G,'go');}
  else if(m.n>0){for(const D of DISCS)spin(G,D);m.n--;m.steps++;m.left=.22;}
  else{m.ph='idle';m.left=8;}},
 danger(G,d){const m=G.m;if(m.ph==='idle')return;const steps=m.ph==='warn'?2:m.n,when=m.ph==='warn'?m.left:0;if(!steps)return;
  const moves=[];for(const D of DISCS){const R=ring(D.x,D.y);R.forEach((c,i)=>moves.push([c,R[(i+D.s*steps+16)%8]]));}
  /* bombas levadas pelo disco explodem no lugar novo */
  for(const b of [...G.bombs,...hypothetical(G,d)]){if(b.fly||b.t<=when)continue;const[x,y]=cellOf(b),mv=moves.find(([c])=>c[0]===x&&c[1]===y);if(mv)markBlast(G,d,mv[1][0],mv[1][1],b.r,b.t);}
  /* ficar numa casa que vai levar o artista para o fogo também é perigo */
  const snap=d.map(r=>r.slice());for(const[[x,y],[nx,ny]]of moves)if(snap[ny][nx]<99)d[y][x]=Math.min(d[y][x],Math.max(when,snap[ny][nx]));}});

/* ================= 6. Gráfica Experimental: a prensa carimba ================= */
const PADS=[[3,3],[7,3],[11,3],[5,5],[9,5],[3,7],[7,7],[11,7]];
const padCells=([cx,cy])=>[[cx,cy],...ring(cx,cy)];
const under=(c,x,y)=>Math.abs(x-c[0])<=1&&Math.abs(y-c[1])<=1;
/* só carimba onde todo mundo que está embaixo consegue sair a tempo */
function escapable(G,c){return G.players.every(p=>{if(!p.alive)return true;const[sx,sy]=cellOf(p);if(!under(c,sx,sy))return true;
 const q=[[sx,sy,0]],seen=new Set([sx+sy*COLS]);
 for(let i=0;i<q.length;i++){const[x,y,n]=q[i];if(!under(c,x,y))return true;if(n>=4)continue;
  for(const[dx,dy]of DIRS){const a=x+dx,b=y+dy,k=a+b*COLS;if(!seen.has(k)&&A.canEnter(G,p,a,b)){seen.add(k);q.push([a,b,n+1]);}}}
 return false;});}
function stamp(G){const c=G.m.c;
 for(const[x,y]of padCells(c))A.breakSoft(G,x,y,-1);
 G.bombs=G.bombs.filter(b=>{if(b.fly||!under(c,...cellOf(b)))return true;const p=G.players[b.o];if(p.remote===b.id)p.remote=0;return false;});}
const crush=(G,c)=>{for(const p of G.players)if(p.alive&&under(c,...cellOf(p)))A.kill(G,p,-1);};
base({id:'grafica',nome:'Gráfica Experimental',desc:'a prensa avisa e carimba: saia de baixo',density:.62,
 wall:(G,x,y)=>(x+y)%4===0?'bobina':'gaveteiro',
 soft:G=>[0,0,1,1,2,3][A.irnd(G,6)],
 init(G){G.m={ph:'idle',left:11,c:PADS[3],n:0,pads:PADS};},
 tick(G,a,dt){const m=G.m;m.left-=dt;
  if(m.ph==='down')crush(G,m.c);
  if(m.left>0)return;
  if(m.ph==='idle'){const alive=G.players.filter(p=>p.alive);
   /* metade das vezes mira em alguém; nunca repete o mesmo lugar */
   let list=PADS.filter(c=>c!==m.c&&(c[0]!==m.c[0]||c[1]!==m.c[1])&&escapable(G,c));
   if(A.rnd(G)<.5&&alive.length){const p=alive[A.irnd(G,alive.length)],near=list.filter(c=>under(c,...cellOf(p)));if(near.length)list=near;}
   if(!list.length){m.left=1;return;}m.c=list[A.irnd(G,list.length)];m.ph='warn';m.left=2.6;fx(G,'warn');}
  else if(m.ph==='warn'){m.ph='down';m.left=.4;m.n++;stamp(G);crush(G,m.c);fx(G,'go');}
  else{m.ph='idle';m.left=7;}},
 danger(G,d){const m=G.m;if(m.ph==='idle')return;const t=m.ph==='warn'?m.left:0;
  for(const[x,y]of padCells(m.c))d[y][x]=Math.min(d[y][x],t);}});

/* ================= museus: plantas desenhadas à mão sobre a grade ================= */
/* tira os pilares regulares (keep = quais ficam), repovoa essas casas e põe as paredes do museu */
function museum(G,walls,keep){const dens=AC.MAPS[G.map].density;
 for(let y=2;y<ROWS-1;y+=2)for(let x=2;x<COLS-1;x+=2)if(!keep||!keep(x,y))G.grid[y][x]=A.rnd(G)<dens?{s:2,k:A.irnd(G,4)}:null;
 for(const[x,y,w]of walls)G.grid[y][x]={s:1,w};}
const rect=(x0,y0,x1,y1)=>{const o=[];for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)o.push([x,y]);return o;};
const typed=(w,cells)=>cells.map(([x,y])=>[x,y,w]);
const uniq=cells=>cells.filter(([x,y],i)=>at(cells,x,y)===i);
/* bombas soltas (e a hipotética do bot) */
const loose=(G,d)=>[...G.bombs.filter(b=>!b.fly),...hypothetical(G,d)];

/* ================= 7. Louvre: o sol atravessa a pirâmide e acende as bombas ================= */
const BEAMS=[uniq([...rect(7,1,7,3),...rect(7,7,7,9),...rect(1,5,5,5),...rect(9,5,13,5)]),[...rect(1,3,13,3),...rect(1,7,13,7)],[...rect(3,1,3,9),...rect(11,1,11,9)]];
base({id:'louvre',nome:'Louvre',desc:'o sol bate na pirâmide: bombas no facho explodem',density:.62,
 wall:()=>'pilar_museu',
 soft:G=>[0,0,1,1,2,3][A.irnd(G,6)],
 init(G){museum(G,[...typed('piramide',rect(6,4,8,6)),...typed('galeria',[[2,2],[3,2],[4,2],[10,2],[11,2],[12,2],[2,8],[3,8],[4,8],[10,8],[11,8],[12,8],[4,4],[4,5],[4,6],[10,4],[10,5],[10,6]])],(x,y)=>x===6||x===8);
  G.m={ph:'idle',left:10,k:0,beams:BEAMS};},
 tick(G,a,dt){const m=G.m;m.left-=dt;if(m.left>0)return;
  if(m.ph==='idle'){m.k=(m.k+1+A.irnd(G,2))%BEAMS.length;m.ph='warn';m.left=2.6;fx(G,'warn');}
  else if(m.ph==='warn'){m.ph='on';m.left=.9;fx(G,'go');for(const b of G.bombs)if(!b.fly&&at(BEAMS[m.k],...cellOf(b))>=0)b.t=Math.min(b.t,.35);}
  else{m.ph='idle';m.left=8;}},
 danger(G,d){const m=G.m;if(m.ph!=='warn')return;
  for(const b of loose(G,d)){const[x,y]=cellOf(b);if(b.t>m.left&&at(BEAMS[m.k],x,y)>=0)markBlast(G,d,x,y,b.r,m.left+.35);}}});

/* ================= 8. MASP: vão livre e cavaletes de vidro que mudam de lugar ================= */
const EASELS=[[[5,4],[7,4],[9,4],[6,6],[8,6]],[[6,4],[8,4],[5,6],[7,6],[9,6]]];
const taken=(G,x,y)=>G.players.some(p=>p.alive&&Math.abs(p.x-x)<.75&&Math.abs(p.y-y)<.75)||G.bombs.some(b=>!b.fly&&Math.abs(b.x-x)<.75&&Math.abs(b.y-y)<.75);
function hang(G,k){for(const[x,y]of EASELS[1-k])if(G.grid[y][x]&&G.grid[y][x].w==='cavalete')G.grid[y][x]=null;
 for(const[x,y]of EASELS[k]){if(taken(G,x,y)||(G.grid[y][x]&&G.grid[y][x].s===1))continue;A.breakSoft(G,x,y,-1);G.items=G.items.filter(i=>i.x!==x||i.y!==y);G.grid[y][x]={s:1,w:'cavalete'};}}
base({id:'masp',nome:'MASP',desc:'vão livre: os cavaletes de vidro trocam de lugar',density:.56,
 wall:()=>'pilar_museu',
 soft:G=>[0,0,1,2,2,3][A.irnd(G,6)],
 init(G){museum(G,typed('coluna',[[3,3],[11,3],[3,7],[11,7]]),(x,y)=>x===2||x===12);
  /* o vão começa quase vazio */
  for(const[x,y]of rect(4,3,10,7))if(G.grid[y][x]&&(y>=4&&y<=6||A.rnd(G)<.6))G.grid[y][x]=null;
  for(const[x,y]of EASELS[0])G.grid[y][x]={s:1,w:'cavalete'};
  G.m={ph:'idle',left:12,k:0,sets:EASELS};},
 tick(G,a,dt){const m=G.m;m.left-=dt;if(m.left>0)return;
  if(m.ph==='idle'){if(G.time<36){m.left=99;return;}m.ph='warn';m.left=2.5;fx(G,'warn');}
  else{m.k=1-m.k;hang(G,m.k);m.ph='idle';m.left=10;fx(G,'go');}},
 /* um cavalete que sai deixa o fogo passar: o bot considera também a planta nova */
 danger(G,d){const m=G.m;if(m.ph!=='warn')return;const bombs=loose(G,d).filter(b=>b.t>m.left);if(!bombs.length)return;
  const saved=EASELS.flat().map(([x,y])=>[x,y,G.grid[y][x]]);
  for(const[x,y]of EASELS[m.k])if(G.grid[y][x]&&G.grid[y][x].w==='cavalete')G.grid[y][x]=null;
  for(const b of bombs)markBlast(G,d,...cellOf(b),b.r,b.t);
  for(const[x,y,c]of saved)G.grid[y][x]=c;}});

/* ================= 9. Inhotim: o jardim cresce de novo ================= */
const POND=[[7,4],[6,5],[7,5],[8,5],[8,6]];
const near=(a,b,x,y)=>Math.abs(Math.round(a)-x)+Math.abs(Math.round(b)-y);
/* nunca brota perto de artista ou bomba: não fecha a rota de fuga de ninguém */
const canGrow=(G,x,y)=>!G.grid[y][x]&&!G.items.some(i=>i.x===x&&i.y===y)&&!G.fires.some(f=>f.x===x&&f.y===y)&&
 !G.players.some(p=>p.alive&&near(p.x,p.y,x,y)<3)&&!G.bombs.some(b=>near(b.fly?b.tx:b.x,b.fly?b.ty:b.y,x,y)<b.r+3);
base({id:'inhotim',nome:'Inhotim',desc:'jardins e pavilhões; o mato brota e fecha caminhos',density:.54,
 soft:G=>[0,0,1,1,2,3][A.irnd(G,6)],
 init(G){museum(G,[...typed('pavilhao',[[3,3],[4,3],[3,4],[10,2],[11,2],[11,3],[3,7],[4,7],[10,7],[10,8],[11,7]]),...typed('lago',POND),...typed('palmeira',[[6,2],[2,5],[12,5],[6,8],[9,3],[5,6]])]);
  G.m={ph:'idle',left:9,sprouts:[],pond:POND};},
 tick(G,a,dt){const m=G.m;m.left-=dt;if(m.left>0)return;
  if(m.ph==='idle'){const free=rect(1,1,COLS-2,ROWS-2).filter(([x,y])=>canGrow(G,x,y)),soft=G.grid.flat().filter(c=>c&&c.s===2).length;
   const n=G.time<36?0:Math.min(7,48-soft,free.length);if(n<1){m.left=2;return;}
   m.sprouts=[];for(let i=0;i<n;i++)m.sprouts.push(free.splice(A.irnd(G,free.length),1)[0]);m.ph='warn';m.left=2.4;fx(G,'warn');}
  else{for(const[x,y]of m.sprouts)if(canGrow(G,x,y))G.grid[y][x]={s:2,k:A.irnd(G,4)};m.sprouts=[];m.ph='idle';m.left=8;fx(G,'go');}}});

/* ================= 10. Guggenheim: a esfera desce a rampa em espiral ================= */
const RAMP=(()=>{const o=[[2,2]];for(const[x,y]of[[12,2],[12,8],[2,8],[2,4],[10,4],[10,6],[4,6]]){let[a,b]=o[o.length-1];while(a!==x||b!==y){a+=Math.sign(x-a);b+=Math.sign(y-b);o.push([a,b]);}}return o;})();
const NICHES=[[5,1],[9,1],[1,3],[1,7],[13,3],[13,7],[5,9],[9,9]];
const ROLL=7;
const offRamp=(x,y)=>at(RAMP,x,y)<0;
/* a esfera só sai se todo mundo na rampa alcança um recuo em até 4 passos */
function rampClear(G){return G.players.every(p=>{if(!p.alive)return true;const[sx,sy]=cellOf(p);if(offRamp(sx,sy))return true;
 const q=[[sx,sy,0]],seen=new Set([sx+sy*COLS]);
 for(let i=0;i<q.length;i++){const[x,y,n]=q[i];if(offRamp(x,y))return true;if(n>=4)continue;
  for(const[dx,dy]of DIRS){const a=x+dx,b=y+dy,k=a+b*COLS;if(!seen.has(k)&&A.canEnter(G,p,a,b)){seen.add(k);q.push([a,b,n+1]);}}}
 return false;});}
base({id:'guggenheim',nome:'Guggenheim',desc:'uma esfera desce a rampa em espiral: saia do caminho',density:.85,
 soft:G=>[0,1,1,2,2,3][A.irnd(G,6)],
 init(G){museum(G,typed('parapeito',[[4,3],[5,3],[9,3],[10,3],[3,7],[4,7],[8,7],[9,7],[5,5],[6,5],[7,5]]));
  clear(G,RAMP);clear(G,NICHES);G.m={ph:'idle',left:12,pos:0,path:RAMP};},
 tick(G,a,dt){const m=G.m;
  if(m.ph==='roll'){m.pos+=ROLL*dt;const i=Math.round(m.pos),c=RAMP[i];
   if(!c||G.time<31){m.ph='idle';m.left=14;return;}
   const[x,y]=c;for(const b of G.bombs)if(!b.fly&&Math.round(b.x)===x&&Math.round(b.y)===y)b.t=Math.min(b.t,.05);
   for(const p of G.players)if(p.alive&&Math.abs(p.x-x)<.55&&Math.abs(p.y-y)<.55)A.kill(G,p,-1);return;}
  m.left-=dt;if(m.left>0)return;
  if(m.ph==='idle'){if(G.time<40||!rampClear(G)){m.left=1;return;}m.ph='warn';m.left=3;fx(G,'warn');}
  else{m.ph='roll';m.pos=0;fx(G,'go');}},
 danger(G,d){const m=G.m;if(m.ph==='idle')return;const from=m.ph==='roll'?Math.max(0,Math.round(m.pos)):0;
  const bombs=loose(G,d);
  for(let i=from;i<RAMP.length;i++){const[x,y]=RAMP[i],t=m.ph==='warn'?m.left+i/ROLL:Math.max(0,(i-m.pos)/ROLL);if(t>2.6)break;d[y][x]=Math.min(d[y][x],t);
   for(const b of bombs)if(b.t>t&&Math.round(b.x)===x&&Math.round(b.y)===y)markBlast(G,d,x,y,b.r,t);}}});

/* ================= 11. Uffizi: o olhar das estátuas petrifica o corredor ================= */
const HALLS=[[3,7],[5],[1,9]];
const hallCells=rows=>rows.flatMap(y=>rect(1,y,COLS-2,y));
base({id:'uffizi',nome:'Uffizi',desc:'o olhar das estátuas deixa lento e segura o pavio',density:.6,
 soft:G=>[0,0,1,2,3,3][A.irnd(G,6)],
 init(G){museum(G,[...typed('parede',[[2,4],[3,4],[4,4],[5,4],[9,4],[10,4],[11,4],[12,4],[2,6],[3,6],[4,6],[5,6],[9,6],[10,6],[11,6],[12,6]]),
   ...typed('estatua',[[2,2],[4,2],[6,2],[8,2],[10,2],[12,2],[2,8],[4,8],[6,8],[8,8],[10,8],[12,8]])]);
  G.m={ph:'idle',left:10,k:0,halls:HALLS};},
 tick(G,a,dt){const m=G.m;m.left-=dt;if(m.left>0)return;
  if(m.ph==='idle'){m.k=(m.k+1+A.irnd(G,2))%HALLS.length;m.ph='warn';m.left=2.4;fx(G,'warn');}
  else if(m.ph==='warn'){m.ph='on';m.left=1;fx(G,'go');const rows=HALLS[m.k];
   for(const p of G.players)if(p.alive&&rows.includes(Math.round(p.y)))p.slow=Math.max(p.slow,3);
   for(const b of G.bombs)if(!b.fly&&rows.includes(Math.round(b.y))){b.x=Math.round(b.x);b.y=Math.round(b.y);b.vx=b.vy=0;b.t=Math.min(5,b.t+2);}}
  else{m.ph='idle';m.left=8;}},
 /* não mata, mas os bots preferem sair do corredor */
 danger(G,d){const m=G.m;if(m.ph!=='warn')return;for(const[x,y]of hallCells(HALLS[m.k]))if(!G.grid[y][x])d[y][x]=Math.min(d[y][x],m.left);}});

/* ================= mapas grandes (tam:true): a planta se ajusta ao tamanho escolhido ================= */
/* todo artista dentro da área de risco consegue sair dela em poucos passos? */
function fugaDe(G,dentro,max=4){return G.players.every(p=>{if(!p.alive)return true;const[sx,sy]=cellOf(p);if(!dentro(sx,sy))return true;
 const q=[[sx,sy,0]],seen=new Set([sx+sy*COLS]);
 for(let i=0;i<q.length;i++){const[x,y,n]=q[i];if(!dentro(x,y))return true;if(n>=max)continue;
  for(const[dx,dy]of DIRS){const a=x+dx,b=y+dy,k=a+b*COLS;if(!seen.has(k)&&A.canEnter(G,p,a,b)){seen.add(k);q.push([a,b,n+1]);}}}
 return false;});}
const acende=(G,x,y)=>{for(const b of G.bombs)if(!b.fly&&Math.round(b.x)===x&&Math.round(b.y)===y)b.t=Math.min(b.t,.08);};
const algum=(G,list)=>list[A.irnd(G,list.length)];

/* ---------- 12. Fábrica de Tintas: válvulas varrem um corredor inteiro; muitas latas ---------- */
const naLinha=m=>(x,y)=>m.axis?x===m.idx:y===m.idx;
base({id:'fabrica',nome:'Fábrica de Tintas',desc:'latas em cadeia e válvulas que lavam um corredor inteiro',tam:true,density:.64,mix:[.08,.05,.17],
 wall:(G,x,y)=>(x+y)%4===0?'tanque':'cano',
 soft:G=>[0,0,1,2,2,3][A.irnd(G,6)],
 init(G){G.m={ph:'idle',left:10,axis:0,idx:1,n:0};},
 tick(G,a,dt){const m=G.m;m.left-=dt;
  if(m.ph==='on')for(const p of G.players){const[x,y]=cellOf(p);if(p.alive&&naLinha(m)(x,y))A.kill(G,p,-1);}
  if(m.left>0)return;
  if(m.ph==='idle'){const vivos=G.players.filter(p=>p.alive),axis=A.irnd(G,2);let idx=1+2*A.irnd(G,((axis?COLS:ROWS)-1)/2);
   if(vivos.length&&A.rnd(G)<.55){const[x,y]=cellOf(algum(G,vivos)),v=axis?x:y;if(v%2===1)idx=v;}
   m.axis=axis;m.idx=idx;if(!fugaDe(G,naLinha(m))){m.left=1;return;}m.ph='warn';m.left=2.6;fx(G,'warn');}
  else if(m.ph==='warn'){m.ph='on';m.left=.45;m.n++;for(const b of G.bombs)if(!b.fly&&naLinha(m)(...cellOf(b)))b.t=Math.min(b.t,.08);fx(G,'go');}
  else{m.ph='idle';m.left=8;}},
 danger(G,d){const m=G.m;if(m.ph==='idle')return;const t=m.ph==='warn'?m.left:0,dentro=naLinha(m);
  for(let y=1;y<ROWS-1;y++)for(let x=1;x<COLS-1;x++)if(dentro(x,y)&&!(G.grid[y][x]&&G.grid[y][x].s===1))d[y][x]=Math.min(d[y][x],t);}});

/* ---------- 13. Feira Livre: o carrinho de mão cruza uma rua e leva tudo ---------- */
const CARRO=5;
base({id:'feira',nome:'Feira Livre',desc:'um carrinho desgovernado atravessa as ruas quebrando as barracas',tam:true,density:.66,mix:[.08,.09,.06],
 wall:(G,x,y)=>['barraca','barraca2','barraca3'][((x>>1)+(y>>1))%3],
 soft:G=>[0,0,0,1,2,3][A.irnd(G,6)],
 init(G){G.m={ph:'idle',left:11,y:1,dir:1,pos:0,n:0};},
 tick(G,a,dt){const m=G.m;
  if(m.ph==='roll'){m.pos+=CARRO*dt;const x=Math.round(m.dir>0?m.pos:COLS-1-m.pos),y=m.y;
   if(m.pos>COLS-1.5){m.ph='idle';m.left=9;return;}
   if(x>0&&x<COLS-1){if(G.grid[y][x]&&G.grid[y][x].s===2){G.grid[y][x].hit=1;A.breakSoft(G,x,y,-1);}acende(G,x,y);
    for(const p of G.players)if(p.alive&&Math.abs(p.x-x)<.55&&Math.abs(p.y-y)<.55)A.kill(G,p,-1);}return;}
  m.left-=dt;if(m.left>0)return;
  if(m.ph==='idle'){const vivos=G.players.filter(p=>p.alive);let y=1+2*A.irnd(G,(ROWS-1)/2);
   if(vivos.length&&A.rnd(G)<.55){const v=cellOf(algum(G,vivos))[1];if(v%2===1)y=v;}
   if(!fugaDe(G,(a,b)=>b===y,5)){m.left=1;return;}m.y=y;m.dir=A.rnd(G)<.5?1:-1;m.pos=0;m.ph='warn';m.left=2.8;m.n++;fx(G,'warn');}
  else{m.ph='roll';m.pos=0;fx(G,'go');}},
 danger(G,d){const m=G.m;if(m.ph==='idle')return;const bombs=loose(G,d);
  for(let k=1;k<COLS-1;k++){const x=m.dir>0?k:COLS-1-k;if(m.ph==='roll'&&k<m.pos-.6)continue;const t=m.ph==='warn'?m.left+k/CARRO:Math.max(0,(k-m.pos)/CARRO);if(t>3)continue;
   d[m.y][x]=Math.min(d[m.y][x],t);for(const b of bombs)if(b.t>t&&Math.round(b.x)===x&&Math.round(b.y)===m.y)markBlast(G,d,x,m.y,b.r,t);}}});

/* ---------- 14. Praia: arena aberta; a maré sobe, deixa lento, apaga bombas e traz presentes ---------- */
const molhado=(x,y)=>y>=ROWS-4&&y<ROWS-1;
base({id:'praia',nome:'Praia do Ateliê',desc:'arena aberta: a maré apaga as bombas, atrasa quem pisa e traz presentes',tam:true,density:.5,mix:[.07,.1,.05],
 wall:()=>'coqueiro',
 soft:G=>[0,0,1,2,3,3][A.irnd(G,6)],
 init(G){museum(G,[],(x,y)=>x%4===2&&y%4===2);G.m={ph:'idle',left:12,n:0};},
 tick(G,a,dt){const m=G.m;m.left-=dt;
  if(m.ph==='on'){const levou=G.bombs.filter(b=>!b.fly&&molhado(...cellOf(b)));
   for(const b of levou){const p=G.players[b.o];if(p.remote===b.id)p.remote=0;G.bombs.splice(G.bombs.indexOf(b),1);A.ev(G,'limpa',{x:Math.round(b.x),y:Math.round(b.y),bomba:true});}}
  if(m.left>0)return;
  if(m.ph==='idle'){m.ph='warn';m.left=2.5;fx(G,'warn');}
  else if(m.ph==='warn'){m.ph='on';m.left=5;m.n++;fx(G,'go');}
  else{m.ph='idle';m.left=9;
   const bons=Object.keys(AC.ITEMS).filter(k=>AC.ITEMS[k].weight>0&&!AC.ITEMS[k].bad),vazias=[];
   for(let y=ROWS-4;y<ROWS-1;y++)for(let x=1;x<COLS-1;x++)if(A.free(G,x,y)&&!G.items.some(i=>i.x===x&&i.y===y))vazias.push([x,y]);
   for(let i=0;i<2&&vazias.length&&bons.length;i++){const[x,y]=vazias.splice(A.irnd(G,vazias.length),1)[0];G.items.push({x,y,k:algum(G,bons),age:0});}}},
 speed:(G,p,x,y)=>G.m.ph==='on'&&molhado(x,y)?.65:1});

/* ---------- 15. Pirâmide: blocos reforçados e lajes que cospem fogo ---------- */
const naLaje=m=>(x,y)=>m.cells.some(c=>c[0]===x&&c[1]===y);
base({id:'tumba',nome:'Tumba da Pirâmide',desc:'blocos reforçados, tesouros e lajes que cospem fogo',tam:true,density:.66,mix:[.28,.12,.05],
 wall:(G,x,y)=>(x+y)%4===0?'sarcofago':'obelisco',
 soft:G=>[0,0,1,2,3][A.irnd(G,5)],
 init(G){G.m={ph:'idle',left:9,cells:[],n:0};},
 tick(G,a,dt){const m=G.m;m.left-=dt;
  if(m.ph==='on')for(const p of G.players){const[x,y]=cellOf(p);if(p.alive&&naLaje(m)(x,y))A.kill(G,p,-1);}
  if(m.left>0)return;
  if(m.ph==='idle'){const vazias=rect(1,1,COLS-2,ROWS-2).filter(([x,y])=>!G.grid[y][x]),cells=[];
   for(const p of G.players)if(p.alive&&cells.length<3&&A.rnd(G)<.5){const c=cellOf(p);if(at(cells,...c)<0)cells.push(c);}
   const n=Math.round(COLS*ROWS/18);while(cells.length<n&&vazias.length){const c=vazias.splice(A.irnd(G,vazias.length),1)[0];if(at(cells,...c)<0)cells.push(c);}
   m.cells=cells;while(m.cells.length&&!fugaDe(G,naLaje(m),3))m.cells.shift();
   if(!m.cells.length){m.left=1;return;}m.ph='warn';m.left=2.4;fx(G,'warn');}
  else if(m.ph==='warn'){m.ph='on';m.left=.7;m.n++;for(const[x,y]of m.cells)acende(G,x,y);fx(G,'go');}
  else{m.ph='idle';m.left=7;m.cells=[];}},
 danger(G,d){const m=G.m;if(m.ph==='idle')return;const t=m.ph==='warn'?m.left:0;for(const[x,y]of m.cells)d[y][x]=Math.min(d[y][x],t);}});

/* ================= mapas novos (v:4): cada um muda o jeito de jogar ================= */
const meio=()=>[(COLS-1)/2,(ROWS-1)/2];

/* ---------- 16. Museu à Noite: apagão; a lanterna do vigia atrasa quem for pego ---------- */
const naLuz=(m,x,y)=>Math.hypot(x-m.gx,y-m.gy)<1.35;
base({id:'noturno',nome:'Museu à Noite',desc:'as luzes apagam e o vigia passeia com a lanterna: fuja do facho',tam:true,v:4,density:.6,mix:[.09,.1,.05],
 wall:(G,x,y)=>['vitrine','tela','busto2'][((x>>1)+(y>>1)*2)%3],
 soft:G=>[0,0,1,2,2,3][A.irnd(G,6)],
 init(G){const[mx,my]=meio();G.m={ph:'idle',left:9,n:0,gx:mx,gy:my,alvo:0};},
 tick(G,a,dt){const m=G.m;m.left-=dt;
  if(m.ph==='dark'){const vivos=G.players.filter(p=>p.alive);
   if(vivos.length){let p=G.players[m.alvo];if(!p||!p.alive||naLuz(m,p.x,p.y)){p=algum(G,vivos);m.alvo=p.i;}
    const dx=p.x-m.gx,dy=p.y-m.gy,n=Math.hypot(dx,dy),s=Math.min(n,1.7*dt);if(n>.01){m.gx+=dx/n*s;m.gy+=dy/n*s;}}
   for(const p of vivos)if(naLuz(m,p.x,p.y))p.slow=Math.max(p.slow,.35);}
  if(m.left>0)return;
  if(m.ph==='idle'){m.ph='warn';m.left=2.4;fx(G,'warn');}
  else if(m.ph==='warn'){m.ph='dark';m.left=8;m.n++;const[mx,my]=meio();m.gx=mx;m.gy=my;fx(G,'go');}
  else{m.ph='idle';m.left=10;}},
 danger(G,d){const m=G.m;if(m.ph!=='dark')return;for(let y=1;y<ROWS-1;y++)for(let x=1;x<COLS-1;x++)if(naLuz(m,x,y)&&!G.grid[y][x])d[y][x]=Math.min(d[y][x],1.6);}});

/* ---------- 17. Ateliê Flutuante: dois rios; as pontes giram e trocam de lugar ---------- */
const rios=()=>[3,ROWS-4];
const pontes=k=>{const[mx]=meio();return k?[1,mx,COLS-2]:[3,COLS-4];};
const moldado=(G,x,y)=>G.grid[y][x]&&G.grid[y][x].w==='moldura';
function afunda(G,x,y){if(moldado(G,x,y))return;
 G.bombs=G.bombs.filter(b=>{if(b.fly||Math.round(b.x)!==x||Math.round(b.y)!==y)return true;const p=G.players[b.o];if(p.remote===b.id)p.remote=0;A.ev(G,'limpa',{x,y,bomba:true});return false;});
 G.items=G.items.filter(i=>i.x!==x||i.y!==y);
 for(const p of G.players){if(!p.alive)continue;const[px,py]=cellOf(p);if(px!==x||py!==y)continue;
  const lados=p.y<y?[y-1,y+1]:[y+1,y-1];let ny=lados.find(v=>!G.grid[v][x]&&!A.bombAt(G,x,v));
  if(ny===undefined){ny=lados.find(v=>!G.grid[v][x]||G.grid[v][x].s===2);if(ny===undefined)ny=lados[0];G.grid[ny][x]=null;}
  p.x=p.tx=p.lx=x;p.y=p.ty=p.ly=ny;p.think=0;p.slow=Math.max(p.slow,1.5);A.ev(G,'portal',{x,y:ny,p:p.i});}
 G.grid[y][x]={s:1,w:'agua'};}
const abre=(G,x,y)=>{if(G.grid[y][x]&&G.grid[y][x].w==='agua')G.grid[y][x]=null;};
base({id:'flutuante',nome:'Ateliê Flutuante',desc:'dois rios cortam o ateliê: as pontes giram e abrem em outro lugar',tam:true,v:4,density:.55,mix:[.08,.1,.07],
 wall:(G,x,y)=>(x+y)%4===0?'cavalete2':'boia',
 soft:G=>[0,0,1,2,3][A.irnd(G,5)],
 init(G){G.m={ph:'run',left:10,k:0,fim:false};
  for(const y of rios()){for(let x=1;x<COLS-1;x++)G.grid[y][x]=pontes(0).includes(x)?null:{s:1,w:'agua'};
   for(const x of[...pontes(0),...pontes(1)])for(const v of[y-1,y+1])if(G.grid[v][x]&&G.grid[v][x].s===2&&(x+v)%3===0)G.grid[v][x]=null;}},
 tick(G,a,dt){const m=G.m;
  if(m.fim)return;
  /* na reta final todas as pontes ficam abertas */
  if(G.time<36){m.fim=true;m.ph='run';for(const y of rios())for(const x of[...pontes(0),...pontes(1)])abre(G,x,y);fx(G,'go');return;}
  m.left-=dt;if(m.left>0)return;
  if(m.ph==='run'){m.ph='warn';m.left=2.8;fx(G,'warn');}
  else{for(const y of rios()){for(const x of pontes(1-m.k))abre(G,x,y);for(const x of pontes(m.k))afunda(G,x,y);}m.k=1-m.k;m.ph='run';m.left=10;fx(G,'go');}},
 speed:(G,p,x,y)=>rios().includes(y)?.85:1,
 danger(G,d){const m=G.m;if(m.ph!=='warn')return;for(const y of rios())for(const x of pontes(m.k))if(!G.grid[y][x])d[y][x]=Math.min(d[y][x],m.left);}});

/* ---------- 18. Avenida do Carnaval: o trio elétrico passa, chuta bombas e joga brindes ---------- */
const TRIO=2.4,CAUDA=2;
const avenidas=()=>[3,ROWS-5];
const naAv=m=>(x,y)=>y===m.y||y===m.y+1;
const col=(m,x)=>m.dir>0?x:COLS-1-x;
base({id:'carnaval',nome:'Avenida do Carnaval',desc:'o trio elétrico cruza a avenida: não fique na frente e siga atrás pelos brindes',tam:true,v:4,density:.6,mix:[.07,.12,.06],
 wall:(G,x,y)=>['coreto','som','bumbo'][((x>>1)+(y>>1))%3],
 soft:G=>[0,0,1,2,3][A.irnd(G,5)],
 init(G){for(const y0 of avenidas())for(const y of[y0,y0+1])for(let x=2;x<COLS-2;x++)if(G.grid[y][x]&&G.grid[y][x].s===1)G.grid[y][x]=A.rnd(G)<.5?{s:2,k:A.irnd(G,4)}:null;
  G.m={ph:'idle',left:9,y:3,dir:1,pos:0,n:0,solto:0};},
 tick(G,a,dt){const m=G.m;
  if(m.ph==='roll'){m.pos+=TRIO*dt;if(m.pos>COLS-1+CAUDA){m.ph='idle';m.left=8;return;}
   for(let k=Math.max(1,Math.ceil(m.pos-CAUDA-.4));k<=Math.min(COLS-2,Math.round(m.pos));k++){const x=col(m,k);
    for(const y of[m.y,m.y+1]){if(G.grid[y][x]&&G.grid[y][x].s===2){G.grid[y][x].hit=1;A.breakSoft(G,x,y,-1);}
     for(const b of G.bombs){if(b.fly||(b.vx&&b.vx===m.dir)||Math.round(b.x)!==x||Math.round(b.y)!==y)continue;
      if(A.free(G,x+m.dir,y)){b.vx=m.dir;b.vy=0;b.y=y;b.pass=[];}else b.t=Math.min(b.t,.08);}}}
   for(const p of G.players)if(p.alive&&naAv(m)(0,Math.round(p.y))){const k=col(m,p.x);if(k<m.pos+.55&&k>m.pos-CAUDA-.4)A.kill(G,p,-1);}
   /* confete: brindes caem atrás do trio */
   const atras=Math.floor(m.pos-CAUDA-1);if(atras>m.solto){m.solto=atras;if(atras%3===2&&atras<COLS-1){const x=col(m,atras),y=m.y+A.irnd(G,2);
     const bons=Object.keys(AC.ITEMS).filter(k=>AC.ITEMS[k].weight>0&&!AC.ITEMS[k].bad);
     if(bons.length&&A.free(G,x,y)&&!G.items.some(i=>i.x===x&&i.y===y))G.items.push({x,y,k:algum(G,bons),age:0});}}
   return;}
  m.left-=dt;if(m.left>0)return;
  if(m.ph==='idle'){if(G.time<34){m.left=99;return;}const vivos=G.players.filter(p=>p.alive),av=avenidas();let y=av[A.irnd(G,2)];
   if(vivos.length&&A.rnd(G)<.6){const v=cellOf(algum(G,vivos))[1],q=av.find(w=>v===w||v===w+1);if(q)y=q;}
   if(!fugaDe(G,(a,b)=>b===y||b===y+1,6)){m.left=1;return;}m.y=y;m.dir=A.rnd(G)<.5?1:-1;m.pos=0;m.solto=0;m.n++;m.ph='warn';m.left=3;fx(G,'warn');}
  else{m.ph='roll';m.pos=0;fx(G,'go');}},
 speed(G,p,x,y){const m=G.m;return m.ph==='roll'&&naAv(m)(x,y)&&col(m,x)<m.pos-CAUDA?1.35:1;},
 danger(G,d){const m=G.m;if(m.ph==='idle')return;const bombs=loose(G,d),roll=m.ph==='roll';
  for(let k=1;k<COLS-1;k++){if(roll&&k<m.pos-CAUDA-.4)continue;const t=roll?Math.max(0,(k-m.pos)/TRIO):m.left+k/TRIO;if(t>3.4)continue;const x=col(m,k);
   for(const y of[m.y,m.y+1]){d[y][x]=Math.min(d[y][x],t);for(const b of bombs)if(b.t>t&&Math.round(b.x)===x&&Math.round(b.y)===y)markBlast(G,d,x,y,b.r,t);}}}});

/* ---------- 19. Circo Mambembe: camas elásticas lançam artistas e bombas por cima de tudo ---------- */
const molas=()=>{const[mx,my]=meio(),o=[[3,3],[COLS-4,3],[COLS-4,ROWS-4],[3,ROWS-4],[mx,my]];if(COLS>15)o.push([mx,3],[mx,ROWS-4]);return o;};
const molaEm=(G,x,y)=>G.feat.some(f=>f.t==='mola'&&f.x===x&&f.y===y)?at(molas(),x,y):-1;
const pousoLivre=(G,x,y)=>A.inside(x,y)&&!G.grid[y][x]&&!A.bombAt(G,x,y)&&molaEm(G,x,y)<0;
/* onde a cama i lança: 3 casas na seta (ou 4, ou 2); se não der, tenta as outras direções */
function pouso(G,i,s=G.m.s){const[x,y]=molas()[i];for(let k=0;k<4;k++){const[dx,dy]=DIRS[(i+s+k)%4];for(const n of[3,4,2])if(pousoLivre(G,x+dx*n,y+dy*n))return[x+dx*n,y+dy*n];}return null;}
base({id:'circo',nome:'Circo Mambembe',desc:'camas elásticas jogam você e as bombas por cima de tudo; as setas giram',tam:true,v:4,density:.68,mix:[.14,.1,.06],
 wall:(G,x,y)=>(x+y)%4===0?'mastro':'tambor',
 soft:G=>[0,0,1,2,3][A.irnd(G,5)],
 init(G){G.m={ph:'run',left:10,full:10,s:0};clear(G,molas());for(const[x,y]of molas())G.grid[y][x]=null;G.feat=molas().map(([x,y],i)=>({t:'mola',x,y,i}));},
 tick(G,a,dt){const m=G.m;m.left-=dt;
  if(m.left<=0){if(m.ph==='run'){m.ph='warn';m.left=2.2;fx(G,'warn');}else{m.ph='run';m.left=9;m.s=(m.s+1)%4;fx(G,'go');}}
  for(const b of G.bombs){if(b.fly)continue;const[x,y]=cellOf(b),i=molaEm(G,x,y);if(i<0){delete b.pulo;continue;}
   b.pulo=(b.pulo||0)+dt;if(b.pulo<.4)continue;const q=pouso(G,i);if(!q)continue;
   delete b.pulo;b.sx=x;b.sy=y;b.x=x;b.y=y;[b.tx,b.ty]=q;b.fly=.55;b.vx=b.vy=0;b.pass=[];A.ev(G,'portal',{x,y});}},
 enter(G,a,p,x,y){const i=molaEm(G,x,y);if(i<0)return;const q=pouso(G,i);if(!q)return;
  p.x=p.tx=p.lx=q[0];p.y=p.ty=p.ly=q[1];p.think=0;p.inv=Math.max(p.inv,.3);A.ev(G,'portal',{x:q[0],y:q[1],p:p.i});},
 danger(G,d){const q=molas().map((_,i)=>molaEm(G,..._)<0?null:pouso(G,i));
  for(const b of loose(G,d)){const[x,y]=cellOf(b),i=molaEm(G,x,y);if(i>=0&&q[i])markBlast(G,d,...q[i],b.r,b.t+.55);}
  molas().forEach(([x,y],i)=>{if(q[i])d[y][x]=Math.min(d[y][x],d[q[i][1]][q[i][0]]);});}});

/* ---------- 20. Cordel do Sertão: o vento muda a corrida, arrasta bombas e prêmios ---------- */
const VENTO=2.6,SOPRO=5;
const venta=G=>G.m.ph==='on'?DIRS[G.m.d]:null;
base({id:'cordel',nome:'Cordel do Sertão',desc:'a ventania arrasta bombas e prêmios; a favor você voa, contra mal anda',tam:true,v:4,density:.56,mix:[.08,.09,.08],
 wall:(G,x,y)=>['mandacaru','casinha','mandacaru','cata'][((x>>1)+(y>>1))%4],
 soft:G=>[0,0,1,2,3][A.irnd(G,5)],
 init(G){G.m={ph:'idle',left:9,d:2,n:0,it:0};},
 tick(G,a,dt){const m=G.m;m.left-=dt;
  if(m.ph==='on'){carry(G,dt,VENTO,()=>venta(G));
   m.it-=dt;if(m.it<=0){m.it=.5;const[dx,dy]=DIRS[m.d];for(const i of G.items){const x=i.x+dx,y=i.y+dy;if(A.free(G,x,y)&&!G.items.some(q=>q.x===x&&q.y===y)&&!G.fires.some(f=>f.x===x&&f.y===y)){i.x=x;i.y=y;}}}}
  if(m.left>0)return;
  if(m.ph==='idle'){m.ph='warn';m.left=2.4;m.d=(m.d+1+A.irnd(G,3))%4;fx(G,'warn');}
  else if(m.ph==='warn'){m.ph='on';m.left=SOPRO;m.n++;m.it=.3;fx(G,'go');}
  else{m.ph='idle';m.left=7;for(const b of G.bombs)if(b.mv){delete b.mv;b.x=Math.round(b.x);b.y=Math.round(b.y);}}},
 speed(G,p){const f=venta(G);if(!f)return 1;const[dx,dy]=DIRS[p.dir],k=f[0]*dx+f[1]*dy;return k>0?1.35:k<0?.6:.9;},
 danger(G,d){const m=G.m;if(m.ph==='idle')return;const de=m.ph==='warn'?m.left:0,ate=m.ph==='warn'?m.left+SOPRO:m.left,[dx,dy]=DIRS[m.d];
  for(const b of loose(G,d)){let[x,y]=cellOf(b);const n=Math.floor(VENTO*Math.max(0,Math.min(b.t,ate)-de)+.6);
   for(let k=0;k<n;k++){const a=x+dx,c=y+dy;if(!A.inside(a,c)||G.grid[c][a])break;x=a;y=c;markBlast(G,d,x,y,b.r,b.t);}}}});

/* os mapas grandes aparecem primeiro na lista; os mais novos antes de todos */
{const ord=Object.keys(AC.MAPS).sort((a,b)=>{const p=M=>M.v===4?0:M.tam?1:2;return p(AC.MAPS[a])-p(AC.MAPS[b]);});
 for(const id of ord){const M=AC.MAPS[id];delete AC.MAPS[id];AC.MAPS[id]=M;}}
if(typeof module!=='undefined')module.exports=AC;
})(typeof globalThis!=='undefined'?globalThis:this);
