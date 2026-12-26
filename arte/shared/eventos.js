/* Surpresas no meio da partida (agente DIVERSÃO). Sem DOM; estado só em G.sx (JSON), sorte só com api.rnd(G).
 * Registra uma função em AC.HOOKS, chamada 1x por passo pelo core (depois de M.tick, antes de artistas e bombas).
 * Nenhuma surpresa machuca: elas só tiram perigo (balões, rodo, recreio) ou dão presente.
 * Eventos: surpresa{id,ph:'aviso'|'vai'|'fim'}, pata{x,y,s,n}, pingo{x,y,c,p?}, flash{posou:[i]}, limpa{x,y}, balao{x,y,p}, mimo{x,y,k}.
 * Para desligar numa partida: G.surpresas=false. */
(function(root){
'use strict';
const AC=root.AC||require('./core.js');
const {COLS,ROWS}=AC;
const AVISO=3,MINIMO=44; /* só começa com folga antes da moldura final (30 s) */
const ROWS_LIVRES=[1,3,5,7,9];

const open=(G,A,x,y)=>A.inside(x,y)&&!G.grid[y][x]&&!A.bombAt(G,x,y)&&!G.items.some(i=>i.x===x&&i.y===y)&&!G.fires.some(f=>f.x===x&&f.y===y)&&!G.feat.some(f=>f.x===x&&f.y===y);
function freeCell(G,A){const c=[];for(let y=1;y<ROWS-1;y++)for(let x=1;x<COLS-1;x++)if(open(G,A,x,y))c.push([x,y]);return c.length?c[A.rnd(G)*c.length|0]:null;}
function give(G,A,x,y,k){if(!AC.ITEMS[k]||!open(G,A,x,y))return false;G.items.push({x,y,k,age:0});A.ev(G,'mimo',{x,y,k});return true;}
const mimo=(G,A,k)=>{const c=freeCell(G,A);if(c)give(G,A,c[0],c[1],k||['tubo','pincel','tenis'][A.rnd(G)*3|0]);};
const unremote=(G,b)=>{const p=G.players[b.o];if(p&&p.remote===b.id)p.remote=0;};
/* quem atravessa a sala: x em casas, de um lado ao outro */
function walk(G,d,dur,left){const k=1-Math.max(0,left)/dur;d.x=d.dir>0?-.6+k*(COLS+.2):COLS-.4-k*(COLS+.2);return Math.round(d.x);}
const crossing=(G,A)=>({y:ROWS_LIVRES[A.rnd(G)*ROWS_LIVRES.length|0],dir:A.rnd(G)<.5?1:-1,x:-9,last:-9,n:0});

const LISTA={
 gato:{nome:'O gato do museu',aviso:'Miau... alguém deixou a porta aberta',dur:7,
  init:crossing,
  tick(G,A,d,dt,left){const x=walk(G,d,this.dur,left);if(x===d.last||x<1||x>COLS-2)return;d.last=x;
   if(!G.grid[d.y][x])A.ev(G,'pata',{x,y:d.y,s:d.dir,n:d.n++});
   if(d.n===5&&!d.deu)d.deu=give(G,A,x,d.y,'pincel');}},
 chuva:{nome:'Chuva de tinta',aviso:'O teto do ateliê está pingando',dur:7,
  init:()=>({cd:0}),
  tick(G,A,d,dt){d.cd-=dt;if(d.cd>0)return;d.cd=.16;
   const x=1+(A.rnd(G)*(COLS-2)|0),y=1+(A.rnd(G)*(ROWS-2)|0),c=A.rnd(G)*8|0;const e={x,y,c};
   for(const p of G.players)if(p.alive&&Math.round(p.x)===x&&Math.round(p.y)===y){A.gain(p,8);e.p=p.i;}
   A.ev(G,'pingo',e);}},
 foto:{nome:'Visitante com câmera',aviso:'Fique parado para sair bem na foto',dur:4,
  init:(G,A)=>({lado:A.rnd(G)<.5?1:-1,pos:[],quieto:G.players.map(()=>0),fez:false}),
  tick(G,A,d,dt,left){G.players.forEach((p,i)=>{const q=d.pos[i];if(q&&p.alive&&Math.abs(p.x-q[0])+Math.abs(p.y-q[1])<.004)d.quieto[i]+=dt;else d.quieto[i]=0;d.pos[i]=[p.x,p.y];});
   if(d.fez||left>1.5)return;d.fez=true;
   const posou=G.players.filter(p=>p.alive&&d.quieto[p.i]>.35).map(p=>p.i);for(const i of posou)A.gain(G.players[i],50);
   A.ev(G,'flash',{posou});}},
 rodo:{nome:'Dona Neide, a faxineira',aviso:'Piso molhado! Ela recolhe bomba largada',dur:6,
  init:crossing,
  tick(G,A,d,dt,left){const x=walk(G,d,this.dur,left);
   for(const b of [...G.bombs])if(!b.fly&&Math.round(b.y)===d.y&&Math.abs(b.x-d.x)<.8){unremote(G,b);G.bombs.splice(G.bombs.indexOf(b),1);A.ev(G,'limpa',{x:Math.round(b.x),y:d.y,bomba:true});}
   if(x===d.last||x<1||x>COLS-2)return;d.last=x;G.fires=G.fires.filter(f=>f.y!==d.y||f.x!==x);A.ev(G,'limpa',{x,y:d.y});}},
 recreio:{nome:'Recreio das estátuas',aviso:'Os pavios param para ver a dança',dur:7,
  init:()=>({cd:1,n:0}),
  tick(G,A,d,dt){for(const b of G.bombs)if(!b.fly&&b.t>.2)b.t+=dt;
   d.cd-=dt;if(d.cd>0||d.n>=3)return;d.cd=2;d.n++;mimo(G,A);}},
 baloes:{nome:'Bombas viraram balões',aviso:'Hoje é festa: nada estoura, tudo voa',dur:7,
  init:()=>({}),
  tick(G,A,d,dt){for(const b of [...G.bombs])if(!b.fly&&b.t<=dt*2){unremote(G,b);G.bombs.splice(G.bombs.indexOf(b),1);A.ev(G,'balao',{x:Math.round(b.x),y:Math.round(b.y),p:b.o});}}},
 coxinha:{nome:'Vernissage com coxinha',aviso:'O garçom vem aí: corre antes que acabe',dur:7,
  init:crossing,
  tick(G,A,d,dt,left){const x=walk(G,d,this.dur,left);if(x===d.last||x<1||x>COLS-2)return;d.last=x;
   if(d.n<4&&x%2&&give(G,A,x,d.y,'coxinha'))d.n++;}},
};
/* só aparece pelo garçom (peso 0) */
AC.ITEMS.coxinha={nome:'coxinha: sustância!',weight:0,cat:'mimo',pick:(G,a,p)=>{p.spd=Math.min(4.32,p.spd+.135);a.gain(p,30);}};

function hook(G,A,dt){
 if(G.surpresas===false||G.fall>=1e8)return; /* fall=1e9: mundo de predição do online */
 const S=G.sx||(G.sx={t:0,prox:0,fila:[],id:'',ph:'',left:0,d:null,vistas:[]});
 if(!S.prox)S.prox=10+A.rnd(G)*5;
 if(G.over){S.ph='';S.id='';S.d=null;return;}
 S.t+=dt;
 if(!S.ph){if(S.t<S.prox||G.time<MINIMO)return;
  if(!S.fila.length)S.fila=Object.keys(LISTA);
  S.id=S.fila.splice(A.rnd(G)*S.fila.length|0,1)[0];S.ph='aviso';S.left=AVISO;S.d=LISTA[S.id].init(G,A);A.ev(G,'surpresa',{id:S.id,ph:'aviso'});return;}
 const E=LISTA[S.id];if(!E){S.ph='';return;}
 S.left-=dt;
 if(S.ph==='aviso'){if(S.left<=0){S.ph='vai';S.left=E.dur;S.vistas.push(S.id);A.ev(G,'surpresa',{id:S.id,ph:'vai'});}return;}
 E.tick(G,A,S.d,dt,S.left);
 if(S.left<=0){A.ev(G,'surpresa',{id:S.id,ph:'fim'});S.ph='';S.id='';S.d=null;S.prox=S.t+12+A.rnd(G)*9;}}

/* logo no começo da rodada cai um tubo de gato a um ou dois passos de cada artista */
function tubos(G,A,dt){
 if(G.catDado||G.over||G.fall>=1e8)return;
 if((G.catT=(G.catT||0)+dt)<2.5)return;G.catDado=1;
 for(const p of G.players){if(!p.alive||p.cat>0)continue;
  const visto=new Set(),fila=[[Math.round(p.x),Math.round(p.y),0]],bons=[];visto.add(fila[0][0]+','+fila[0][1]);
  while(fila.length){const[x,y,n]=fila.shift();if(n&&open(G,A,x,y))bons.push([x,y,n]);if(n===2)continue;
   for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const a=x+dx,b=y+dy,k=a+','+b;if(!visto.has(k)&&A.inside(a,b)&&!G.grid[b][a]&&!A.bombAt(G,a,b)){visto.add(k);fila.push([a,b,n+1]);}}}
  const c=bons.find(q=>q[2]===2)||bons[0];if(c)give(G,A,c[0],c[1],['gatoAzul','gatoLaranja','gatoVerde'][p.i%3]);}}

(AC.HOOKS||(AC.HOOKS=[])).push(hook,tubos);
AC.SURPRESAS=LISTA;
if(typeof module!=='undefined')module.exports=AC;
})(typeof globalThis!=='undefined'?globalThis:this);
