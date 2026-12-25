/* Mapas (agente MAPAS). Contrato em CONTRATO.md.
 * Cada mapa tem UMA mecânica, sempre anunciada antes de mudar, e a ensina aos bots em danger().
 * Estado da mecânica: G.m (JSON puro). Eventos: 'mapfx' {k:'warn'|'go', id} para som/avisos. */
(function(root){
'use strict';
const AC=root.AC||require('./core.js');
const A=AC.api,{COLS,ROWS,DIRS}=AC;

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

if(typeof module!=='undefined')module.exports=AC;
})(typeof globalThis!=='undefined'?globalThis:this);
