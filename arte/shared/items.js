/* Itens, maldições e bombas especiais (agente ESPECIAIS). Sem DOM; estado só em G (JSON).
 * Não edita o core: os efeitos que duram entram por fora, envolvendo tick/danger de cada mapa.
 *   G.sp.z = [{t:'agua'|'oleo'|'gravura'|'cola'|'parede', ...}]   p.gold (moldura)   p.broke (orçamento) */
(function(root){
'use strict';
const AC=root.AC||require('./core.js');const I=AC.ITEMS,B=AC.BOMBS,A=AC.api;
const {COLS,ROWS,DIRS}=AC;
const DIAG=[[1,1],[-1,1],[-1,-1],[1,-1]];
const Z=G=>(G.sp||(G.sp={z:[]})).z;
const SPECIAL=['aquarela','nanquim','spray','oleo','cubista','colagem','gravura','arco','controle'];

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
 else if(t==='aquarela')cross(1);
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
 return !!r&&r.n/p.spd<b.t-.6;}
function guard(G,api,b,p){if(p.bot&&!escapes(G,p,b)){p.bombType=b.type;b.type='';}}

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
B.controle={place:(G,api,b,p)=>{b.remote=true;b.t=5;p.remote=b.id;}};

/* ---------- o que dura no tempo ---------- */
function tick(G,api,dt){
 for(const p of G.players){
  if(p.gold>0)p.gold=Math.max(0,p.gold-dt);
  if(p.broke>0){p.broke-=dt;if(p.broke<=0)refund(p);}}
 if(!G.sp||!G.sp.z.length)return;
 const born=[];const list=G.sp.z;G.sp.z=born;
 for(const z of list){
  const c=G.grid[z.y][z.x];if(c&&c.w==='moldura')continue;
  if(z.t==='agua'){if(z.wait>0){z.wait-=dt;born.push(z);continue;}
   if(c)continue;for(const p of G.players)if(p.alive&&Math.abs(p.x-z.x)<.55&&Math.abs(p.y-z.y)<.55)p.slow=Math.max(p.slow,.25);}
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
  if(z.t==='oleo')mark(z.x,z.y,0);
  if(z.t==='gravura')for(const[x,y]of z.cells)mark(x,y,Math.max(0,z.life));}}

function hook(){for(const id in AC.MAPS){const M=AC.MAPS[id];if(M.spHook)continue;M.spHook=true;
 const t=M.tick,dg=M.danger;
 M.tick=(G,api,dt)=>{if(t)t.call(M,G,api,dt);tick(G,api,dt);};
 M.danger=(G,d)=>{if(dg)dg.call(M,G,d);danger(G,d);};}}
hook();
const create=AC.createGame;AC.createGame=o=>{hook();return create(o);};

/* ---------- itens: pesos somam 100 (70 comuns, 20 especiais, 5 raros, 5 maldições) ---------- */
I.tubo={nome:'+1 bomba',weight:22,pick:(G,a,p)=>p.max=Math.min(6,p.max+1)};
I.pincel={nome:'+ alcance',weight:22,pick:(G,a,p)=>p.range=Math.min(8,p.range+1)};
I.tenis={nome:'+ velocidade',weight:14,pick:(G,a,p)=>p.spd=Math.min(5.76,p.spd+.36)};
I.espatula={nome:'chuta bombas',weight:6,pick:(G,a,p)=>p.kick=true};
I.verniz={nome:'escudo',weight:6,pick:(G,a,p)=>p.shield=true};

function refund(p){p.broke=0;p.max=Math.min(6,p.max+(p.lostMax||0));p.range=Math.min(8,p.range+(p.lostRange||0));p.lostMax=p.lostRange=0;}
const special=(k,nome,weight,pick)=>I[k]={nome,weight,cat:'especial',pick};
special('solvente','solvente!',2.5,(G,a,p)=>{
 p.curse=0;p.slow=0;if(p.broke>0)refund(p);
 const x=Math.round(p.x),y=Math.round(p.y);for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)if(A.inside(x+dx,y+dy))A.breakSoft(G,x+dx,y+dy,p.i);});
special('rolo','rolo atravessador!',2.5,(G,a,p)=>p.ghostwalk=4);
special('carimbo','carimbo: aprovado!',2,(G,a,p)=>A.gain(p,60));
special('controle','controle remoto',1.5,(G,a,p)=>p.bombType='controle');
const bombItem=(t,nome,w,cat='especial')=>I['b_'+t]={nome,weight:w,cat,bomb:t,pick:(G,a,p)=>p.bombType=t};
bombItem('aquarela','bomba aquarela',1.75);
bombItem('nanquim','bomba nanquim',1.75);
bombItem('spray','bomba spray',1.75);
bombItem('oleo','bomba a óleo',1.75);
bombItem('cubista','bomba cubista',1.5);
bombItem('colagem','bomba colagem',1.5);
bombItem('gravura','bomba gravura',1.5);
bombItem('arco','bomba arco-íris!',1.5,'raro');
I.borracha={nome:'borracha nas bombas!',weight:1.5,cat:'raro',pick:(G,a,p)=>{
 G.bombs=G.bombs.filter(b=>b.o===p.i);
 for(const z of Z(G))if(z.t==='parede'&&G.grid[z.y][z.x]&&G.grid[z.y][z.x].w==='colagem')G.grid[z.y][z.x]=null;
 G.sp.z=[];A.ev(G,'erase',{p:p.i});}};
I.dourada={nome:'moldura dourada!',weight:2,cat:'raro',pick:(G,a,p)=>{p.gold=3;p.inv=Math.max(p.inv,3);}};

const curse=(k,nome,fn)=>I[k]={nome,weight:1,bad:true,cat:'maldicao',pick:fn};
const set=K=>(G,a,p)=>{p.curse=5;p.curseK=K;};
curse('crise','controles invertidos!',set('crise'));
curse('bloqueio','bloqueio criativo!',set('bloqueio'));
curse('fresca','tinta fresca!',set('tinta'));
curse('critica','crítica destrutiva!',set('critica'));
curse('orcamento','falta de orçamento!',(G,a,p)=>{p.curse=6;p.curseK='orcamento';
 if(!(p.broke>0)){p.lostMax=p.max-1;p.lostRange=Math.max(0,p.range-1);p.max=1;p.range=Math.min(p.range,1);}p.broke=6;});

AC.SPECIAL={area,tick,danger,list:SPECIAL};
if(typeof module!=='undefined')module.exports=AC;
})(typeof globalThis!=='undefined'?globalThis:this);
