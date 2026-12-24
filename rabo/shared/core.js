/* Regras e física do Rabo Solto. Sem DOM: roda no navegador e, na Fase 2, no servidor. */
(function(root){
"use strict";
const DT=1/60,G=420,R=11,H=900;
const WEAPONS=[
 {id:"pimenta",nome:"Bafo de Pimenta",icone:"🌶️",desc:"Voa com o vento",ammo:99,kind:"proj",raio:46,dano:45,forca:200,vento:1},
 {id:"abacate",nome:"Caroço de Abacate",icone:"🥑",desc:"Quica e explode em 3s",ammo:99,kind:"proj",raio:56,dano:55,forca:230,quica:true,fuse:3},
 {id:"estilingue",nome:"Estilingue",icone:"🪃",desc:"Rápido e certeiro",ammo:5,kind:"proj",raio:20,dano:40,forca:170,vel:1.45},
 {id:"vaso",nome:"Vaso Voador",icone:"🪴",desc:"Pesado, estrago de perto",ammo:3,kind:"proj",raio:40,dano:70,forca:260,vel:.75},
 {id:"mamona",nome:"Mamona",icone:"🌰",desc:"Se despedaça em cinco",ammo:2,kind:"proj",raio:34,dano:30,forca:150,frag:5,vento:1},
 {id:"linguada",nome:"Linguada",icone:"👅",desc:"De perto, joga longe",ammo:99,kind:"melee",dano:30},
 {id:"rabo",nome:"Rabo Solto",icone:"🦎",desc:"Larga o rabo-bomba",ammo:2,kind:"rabo",raio:62,dano:52,forca:240},
 {id:"havaiana",nome:"Havaianada",icone:"🩴",desc:"Toque no alvo",ammo:1,kind:"ceu",raio:72,dano:60,forca:260},
 {id:"sumico",nome:"Sumiço",icone:"🌀",desc:"Toque para sumir",ammo:2,kind:"tele"},
 {id:"goiabas",nome:"Chuva de Goiaba",desc:"Cinco goiabas do céu",ammo:1,kind:"ceu",chuva:5,raio:30,dano:28,forca:170},
 {id:"rojao",nome:"Rojão",desc:"Vai reto, sem cair",ammo:3,kind:"proj",raio:42,dano:45,forca:220,reto:true,vel:.7,fuse:2.4},
 {id:"chiclete",nome:"Chiclete Bomba",desc:"Gruda e estoura em 3s",ammo:3,kind:"proj",raio:44,dano:50,forca:220,gruda:true,fuse:3},
 {id:"balao",nome:"Bexiga d'Água",desc:"Empurra muito",ammo:4,kind:"proj",raio:62,dano:12,forca:470,molha:true,vento:1},
 {id:"marimbondo",nome:"Marimbondo",desc:"Persegue o inimigo",ammo:2,kind:"proj",raio:30,dano:40,forca:170,persegue:true,fuse:5},
 {id:"coco",nome:"Coco Furador",desc:"Cava um túnel",ammo:3,kind:"proj",raio:38,dano:45,forca:200,fura:170,vel:1.1},
 {id:"tijolo",nome:"Puxadinho",desc:"Constrói uma laje",ammo:3,kind:"obra"},
 {id:"cafe",nome:"Cafezinho",desc:"Recupera 35 de vida",ammo:2,kind:"cura"}
];
/* como usar cada arma: aparece na primeira vez */
const DICAS={pimenta:"O vento empurra o cuspe: veja o número do vento antes de soltar.",abacate:"Quica nas paredes. Jogue de tabela para pegar quem está escondido. Saia de perto!",
 estilingue:"Voa rápido e quase reto. Cratera pequena: mire no corpo.",vaso:"É pesado e cai cedo. Mire mais alto e use de perto.",mamona:"Estoura em cinco. Ótima contra lagartixas juntas; o vento atrapalha.",
 linguada:"Só funciona de pertinho. Aponte para o lado da água e mande o inimigo nadar.",rabo:"Aponte para onde VOCÊ quer pular. O rabo fica para trás e explode. Depois demora a crescer.",
 havaiana:"Toque no mapa: o chinelo cai de cima. Telhado e laje protegem quem está embaixo.",sumico:"Toque num lugar vazio para aparecer lá. Gasta a sua vez.",
 goiabas:"Toque no mapa: caem cinco goiabas espalhadas. Boa para limpar um canto cheio.",rojao:"Não cai com a gravidade nem liga para o vento: aponte direto no alvo. Some depois de um tempo.",
 chiclete:"Gruda na parede ou na lagartixa e estoura 3 segundos depois. Grudou no inimigo, fuja dele!",balao:"Quase não machuca, mas arremessa longe. Use para derrubar na água.",
 marimbondo:"Solte mais ou menos na direção: ele procura o inimigo mais perto. Paredes ainda atrapalham.",coco:"Atravessa o muro cavando. Use em quem está se escondendo atrás de parede.",
 tijolo:"Toque num espaço vazio para criar uma laje: serve de ponte, telhado ou escudo. Gasta a vez.",cafe:"Toque em TOMAR para recuperar vida. Gasta a vez."};
const BANDOS=["Pimenta","Hortelã","Catuaba","Maracujá","Goiabada","Café"];
const NOMES=["Zuleica","Tonho","Pipoca","Gertrudes","Biju","Osvaldo","Jurema","Zé Pequeno","Cremilda","Fubá","Paçoca","Marlene","Jurandir","Xexéu","Biruta","Farofa","Tiziu","Chiquinha","Dodô","Nenê","Quitéria","Bené","Loló","Juju","Tião","Filó","Caju","Dita","Zezé","Mundico"];

function rng(seed){let a=seed>>>0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const clamp=(v,a,b)=>v<a?a:v>b?b:v;

function solid(s,x,y){x|=0;y|=0;return x>=0&&x<s.W&&y>=0&&y<H&&s.mask[y*s.W+x]===1}
function hit(s,x,y,r=R){if(solid(s,x,y))return true;for(let i=0;i<20;i++){const a=i*Math.PI/10;if(solid(s,x+Math.cos(a)*r,y+Math.sin(a)*r)||solid(s,x+Math.cos(a)*r*.5,y+Math.sin(a)*r*.5))return true}return false}
/* normal da superfície em volta do ponto (aponta para o ar) */
function normal(s,x,y){let nx=0,ny=0;for(let i=0;i<32;i++){const a=i*Math.PI/16,c=Math.cos(a),n=Math.sin(a);if(solid(s,x+c*(R+4),y+n*(R+4))){nx-=c;ny-=n}}const l=Math.hypot(nx,ny);return l<.001?null:{x:nx/l,y:ny/l}}
const isFloor=n=>!!n&&n.y<-.5;

function carve(s,x,y,r){const x0=Math.max(0,x-r|0),x1=Math.min(s.W-1,x+r|0),y0=Math.max(0,y-r|0),y1=Math.min(H-1,y+r|0);
 for(let j=y0;j<=y1;j++)for(let i=x0;i<=x1;i++)if((i-x)**2+(j-y)**2<=r*r)s.mask[j*s.W+i]=0;
 s.events.push({e:"carve",x,y,r})}

const MAPAS=[
 {id:"quintal",nome:"Quintal da Vó"},
 {id:"telhados",nome:"Telhados"},
 {id:"muralhas",nome:"Muralhas à Noite"},
 {id:"poco",nome:"Tábuas no Poço"},
 {id:"praia",nome:"Praia"},
 {id:"cozinha",nome:"Cozinha"},
 {id:"arraia",nome:"Arraiá"},
 {id:"caverna",nome:"Caverna"},
 {id:"neve",nome:"Serra Gelada"},
 {id:"cidade",nome:"Centrão"},
 {id:"sertao",nome:"Sertão"},
 {id:"lua",nome:"Lua"}
];
function terrain(s,rand,map){
 const W=s.W,m=s.mask,between=(a,b)=>a+rand()*(b-a);
 const rect=(x,y,w,h)=>{for(let j=Math.max(0,y|0);j<Math.min(H,y+h);j++)for(let i=Math.max(0,x|0);i<Math.min(W,x+w);i++)m[j*W+i]=1};
 const p=[between(0,7),between(0,7),between(0,7)];
 if(map==="telhados"){ /* casas com telhado em bico e vãos que dão na água */
  for(let x=90;x<W-200;){const w=Math.min(between(200,290),W-90-x),top=between(480,640),alto=between(35,60);
   for(let i=0;i<w;i++)rect(x+i,top-(1-Math.abs(i-w/2)/(w/2))*alto,1,H);
   if(rand()<.5)rect(x+w*.12,top-95,34,110);                                             /* chaminé */
   if(rand()<.45)rect(x+w*.2,top-between(210,250),w*.6,26);                              /* toldo */
   x+=w+between(70,110)}
  return}
 if(map==="poco"){ /* só tábuas e pilares: caiu, molhou */
  let k=0;for(let x=80;x<W-200;x+=between(180,230),k++){const w=Math.min(between(190,270),W-80-x),y=[660,520,590,430][k%4]+between(-25,25);
   rect(x,y,w,30);if(k%2===0)rect(x+w/2-20,y,40,H-y);if(rand()<.6)rect(x+between(0,80),y-between(190,240),between(110,170),28)}
  return}
 const hgt=x=>650+Math.sin(x/190+p[0])*65+Math.sin(x/83+p[1])*26+Math.sin(x/430+p[2])*50;
 const linha=fn=>{for(let x=60;x<W-60;x++){const b=Math.min(1,(x-60)/120,(W-60-x)/120);rect(x,fn(x)+(1-b)*170,1,H)}};
 if(map==="praia"){ /* dunas baixas, poças e quiosques */
  linha(x=>740+Math.sin(x/230+p[0])*85+Math.sin(x/70+p[1])*14);
  for(let x=260;x<W-360;x+=between(380,520)){const top=between(470,560),w=between(180,240);
   for(let i=-w/2;i<=w/2;i++)rect(x+i,top+Math.abs(i)*.35,1,26);rect(x-9,top,18,H-top)}
  return}
 if(map==="cozinha"){ /* bancadas, armários e prateleiras */
  for(let x=70;x<W-200;){const w=Math.min(between(220,340),W-80-x),top=between(640,720);rect(x,top,w,H);
   if(rand()<.75)rect(x+between(10,60),between(440,520),w*.65,22);if(rand()<.6)rect(x+w*.35,between(250,330),w*.6,22);
   if(rand()<.35)rect(x+w*.7,top-90,44,90);x+=w+between(45,85)}
  return}
 if(map==="arraia"){ /* barracas de festa e um pau de sebo */
  linha(x=>720+Math.sin(x/300+p[0])*24);
  for(let x=200;x<W-300;x+=between(300,380)){const h=between(470,540);rect(x,h,14,H);rect(x+150,h,14,H);
   for(let i=-20;i<=184;i++)rect(x+i,h-70+Math.abs(i-82)*.6,1,18)}
  rect(W/2-10,300,20,H);rect(W/2-55,300,110,18);
  return}
 if(map==="caverna"){ /* teto de pedra com estalactites */
  linha(x=>690+Math.sin(x/120+p[0])*55+Math.sin(x/47+p[1])*22);
  for(let x=0;x<W;x++){const t=210+Math.sin(x/140+p[1])*55+Math.sin(x/39+p[2])*18,d=Math.abs((x+p[0]*40)%230-115);rect(x,0,1,t+Math.max(0,34-d)*4)}
  for(let x=300;x<W-300;x+=between(320,420))rect(x,between(440,540),between(130,200),34);
  return}
 if(map==="neve"){ /* picos íngremes e vales */
  linha(x=>{const q=((x+p[0]*90)%520)/520;return 790-Math.pow(1-Math.abs(q*2-1),1.25)*(330+Math.sin(x/610+p[1])*70)});
  for(let x=300;x<W-300;x+=between(430,560))rect(x,between(300,390),between(110,160),24);
  return}
 if(map==="cidade"){ /* prédios altos com marquises */
  for(let x=80;x<W-160;){const w=Math.min(between(110,190),W-80-x),top=between(330,620);rect(x,top,w,H);
   if(rand()<.6)rect(x+w,top+between(70,150),34,16);if(rand()<.4)rect(x+w*.45,top-60,8,60);if(rand()<.35)rect(x+w*.15,top-34,w*.4,34);
   x+=w+between(52,96)}
  return}
 if(map==="sertao"){ /* chapadas e arcos de pedra */
  linha(x=>735+Math.sin(x/260+p[0])*30);
  for(let x=190,k=0;x<W-330;x+=between(330,430),k++){const top=between(440,540),w=between(150,230);
   if(k%2){rect(x,top,46,H);rect(x+w-46,top,46,H);rect(x-20,top-30,w+40,44)}
   else for(let i=0;i<w+80;i++){const d=Math.min(i,w+80-i);rect(x-40+i,top+Math.max(0,55-d)*2.2,1,H)}}
  return}
 if(map==="lua"){ /* crateras e pedras flutuando */
  linha(x=>715+Math.sin(x/150+p[0])*48-Math.abs(Math.sin(x/67+p[1]))*36);
  const bola=(cx,cy,rx,ry)=>{for(let i=-rx;i<=rx;i++){const h=ry*Math.sqrt(1-i*i/(rx*rx));rect(cx+i,cy-h*.6,1,h*1.6)}};
  for(let x=240,k=0;x<W-200;x+=between(230,300),k++)bola(x,[470,330,560,400][k%4]+between(-30,30),between(55,100),between(26,40));
  return}
 if(map==="muralhas"){ /* torres altas ligadas por passarelas */
  for(let x=60;x<W-60;x++){const edge=Math.min(1,(x-60)/120,(W-60-x)/120);rect(x,hgt(x)+60+(1-edge)*150,1,H)}
  for(let x=170;x<W-250;x+=between(330,420)){const top=between(340,430),w=between(70,100);rect(x,top,w,H-top);
   for(let d=0;d<w;d+=34)rect(x+d,top-22,18,23);                                          /* ameias */
   rect(x+w,top+between(40,110),between(130,200),28)}
  return}
 for(let x=60;x<W-60;x++){const edge=Math.min(1,(x-60)/120,(W-60-x)/120),y=hgt(x)+(1-edge)*180;rect(x,y,1,H-y)}
 let i=0;
 for(let x=200;x<W-260;x+=between(250,330),i++){
  const k=i%3;
  if(k===0){rect(x,between(360,430),between(130,190),34)}                              /* laje solta */
  else if(k===1){const top=between(330,400),px=x+60;rect(px,top,46,H-top);rect(px-70,top,190,34)} /* marquise: dá para andar por baixo */
  else{const top=hgt(x)-between(150,220);rect(x+40,top,54,H-top)}                        /* coluna */
 }
}

/* coisas para se esconder: muretas, abrigos, pilhas e lajes, em todos os mapas */
const APOIO={quintal:["vaso","caixa","barril","muro"],telhados:["caixa","muro","barril"],muralhas:["muro","barril","caixa"],poco:["barril","caixa"],praia:["caixa","barril","pedra"],cozinha:["lata","caixa","vaso"],arraia:["barril","caixa","lata"],caverna:["pedra"],neve:["pedra","caixa"],cidade:["muro","lata","caixa"],sertao:["pedra","vaso"],lua:["pedra","lata"]};
function cobertura(s,rand){
 const W=s.W,entre=(a,b)=>a+rand()*(b-a),tipos=APOIO[s.map];
 const chao=x=>{for(let y=330;y<s.water-25;y++)if(solid(s,x,y)&&!solid(s,x,y-1))return y;return 0};
 const coisa=(x,y,w,h,k)=>{rect(s,x,y,w,h);s.props.push({x:x|0,y:y|0,w:w|0,h:h|0,k})};
 let n=(rand()*4)|0;
 for(let x=240;x<W-240;x+=entre(190,270),n++){
  const y=chao(x|0),k=tipos[rand()*tipos.length|0];
  if(!y){coisa(x-55,entre(430,620),110,24,"laje");continue}
  if(n%4===0){const h=entre(85,135);coisa(x-16,y-h,32,h+14,"muro")}
  else if(n%4===1){const w=entre(46,70),h=entre(52,80);coisa(x-w/2,y-h,w,h+10,k);if(rand()<.5)coisa(x-w*.3,y-h-34,w*.6,34,k)}
  else if(n%4===2){coisa(x-65,y-entre(130,185),130,22,"laje")}
  else{const h=entre(90,110);coisa(x-54,y-h,16,h+10,"poste");coisa(x-54,y-h-18,108,20,"laje")}
  if(rand()<.5)coisa(x+entre(60,110),entre(210,330),entre(80,130),22,"laje");
 }
}
function create(cfg){
 const seed=cfg.seed>>>0,rand=rng(seed),teams=cfg.teams.slice(0,6),per=clamp(cfg.per||3,1,5);
 const total=teams.length*per,W=2000+total*110;
 const s={seed,W,H,mask:new Uint8Array(W*H),props:[],teams:teams.map((t,i)=>({veste:validaVeste(t.veste),nome:"Time "+BANDOS[i],bot:t.bot||0,next:0,ammo:WEAPONS.map(w=>w.ammo)})),
  clima:["nunca","sempre"].includes(cfg.clima)?cfg.clima:"asvezes",storm:0,raio:null,grav:cfg.map==="lua"?.45:1,
  geckos:[],shots:[],events:[],state:"play",timer:30,retreat:0,settle:0,turn:-1,turns:0,wind:0,water:H-40,cur:null,weapon:0,rand,winner:null};
 s.map=MAPAS.some(m=>m.id===cfg.map)?cfg.map:"quintal";terrain(s,rand,s.map);
 const order=[];for(let k=0;k<per;k++)for(let t=0;t<teams.length;t++)order.push(t);
 for(let i=order.length-1;i>0;i--){const j=rand()*(i+1)|0;[order[i],order[j]]=[order[j],order[i]]}
 cobertura(s,rand);
 /* cada lagartixa nasce o mais longe possível das outras */
 const vagas=[];
 for(let k=0;k<2500&&vagas.length<260;k++){const x=110+rand()*(W-220);let y=60+rand()*620;if(hit(s,x,y))continue;while(y<s.water&&!hit(s,x,y+1))y++;
  if(y<s.water-30&&isFloor(normal(s,x,y)))vagas.push({x,y})}
 const used=new Array(teams.length).fill(0);
 order.forEach((t,i)=>{let melhor=null,nota=-1;
  for(const v of vagas){let d=900;for(const g of s.geckos)d=Math.min(d,Math.hypot(g.x-v.x,g.y-v.y)*(g.t===t?1.25:1));const n=d*(.8+rand()*.4);if(n>nota){nota=n;melhor=v}}
  let x,y;if(melhor&&s.geckos.every(g=>Math.hypot(g.x-melhor.x,g.y-melhor.y)>60)){x=melhor.x;y=melhor.y}else{x=130+(W-260)*i/total;y=200;rect(s,x-30,y+R+1,60,24)}
  s.geckos.push({id:i,t,nome:NOMES[t*per+used[t]++],x,y,vx:0,vy:0,hp:100,face:x<W/2?1:-1,on:true,n:{x:0,y:-1},head:0,sense:0,jref:0,grab:false,stamina:100,walk:0,semRabo:0,dead:false})});
 s.turn=(rand()*teams.length|0)-1;
 nextTurn(s);
 return s;
}
function rect(s,x,y,w,h){for(let j=Math.max(0,y|0);j<Math.min(H,y+h);j++)for(let i=Math.max(0,x|0);i<Math.min(s.W,x+w);i++)s.mask[j*s.W+i]=1}

const alive=(s,t)=>s.geckos.filter(g=>g.t===t&&!g.dead);
function nextTurn(s){
 const vivos=s.teams.map((_,t)=>t).filter(t=>alive(s,t).length);
 if(vivos.length<2){s.state="over";s.winner=vivos.length?vivos[0]:-1;s.events.push({e:"fim"});return}
 do{s.turn=(s.turn+1)%s.teams.length}while(!alive(s,s.turn).length);
 const team=s.teams[s.turn],mine=s.geckos.filter(g=>g.t===s.turn);
 let g;do{g=mine[team.next%mine.length];team.next++}while(g.dead);
 s.turns++;
 /* quem passa a rodada pendurado vai cansando */
 for(const o of s.geckos)if(!o.dead&&o.on&&!isFloor(o.n)){o.stamina=Math.max(0,o.stamina-10);if(!o.stamina)drop(o)}
 if(g.on&&isFloor(g.n))g.stamina=100;
 if(g.semRabo>0)g.semRabo--;
 s.cur=g;s.weapon=0;s.state="play";s.timer=30;s.wind=Math.round(s.rand()*20-10);
 s.raio=null;const antes=s.storm;
 if(s.clima==="sempre")s.storm=1;else if(s.clima==="asvezes"){if(s.storm>0)s.storm--;else if(s.turns>2&&s.rand()<.16)s.storm=2+(s.rand()*3|0)}
 if(s.storm){s.wind=(s.rand()<.5?-1:1)*(11+(s.rand()*9|0));
  const v=s.geckos.filter(o=>!o.dead),a=v[s.rand()*v.length|0],x=clamp(a.x+(s.rand()-.5)*150,20,s.W-20);
  let y=Math.max(0,a.y-40);while(y<s.water&&!solid(s,x,y))y+=2;if(y<s.water)s.raio={x,y,caiu:false}}
 if(s.turns>s.teams.length*8){s.water-=18;s.events.push({e:"msg",t:"A água tá subindo!"})}
 else s.events.push({e:"msg",t:s.storm&&!antes?"Tempestade! Fuja do raio!":g.nome+", sua vez!"});
}
function drop(g){g.on=false;g.grab=false;g.sense=0}

function damage(s,g,n){if(g.dead)return;n=Math.round(n);if(n<=0)return;g.hp=Math.max(0,g.hp-n);
 s.events.push({e:"dano",x:g.x,y:g.y,n,t:g.t});
 if(g===s.cur&&(s.state==="play"||s.state==="retreat"))endTurn(s)}
function die(s,g,agua){if(g.dead)return;g.dead=true;g.hp=0;s.events.push({e:"morte",x:g.x,y:g.y,t:g.t,nome:g.nome,agua});
 if(g===s.cur&&(s.state==="play"||s.state==="retreat"))endTurn(s)}
function endTurn(s){if(s.state==="settle"||s.state==="over")return;s.state="settle";s.settle=0}
const RAIO={raio:34,dano:34,forca:190};

function explode(s,x,y,w){
 if(!w.molha)carve(s,x,y,w.raio);s.events.push({e:"boom",x,y,k:WEAPONS.findIndex(q=>q.id===w.id),r:w.raio,m:w.molha?1:undefined});
 const alcance=w.raio+28;
 for(const g of s.geckos){if(g.dead)continue;const dx=g.x-x,dy=g.y-y,d=Math.hypot(dx,dy);if(d>=alcance)continue;
  const k=1-d/alcance;damage(s,g,w.dano*Math.min(1,k*1.6));
  drop(g);g.vx+=dx/(d||1)*w.forca*(.4+k);g.vy+=dy/(d||1)*w.forca*(.4+k)-w.forca*.5;g.y-=2}
}

/* projéteis: a mesma função serve à partida e à mira dos bots (dry=true não altera nada) */
function shotStep(s,p,dry){
 const w=WEAPONS[p.w];p.age+=DT;p.fuse-=DT;
 if(p.kind==="rabo"){ /* rabo se debate no chão */
  p.vy+=G*s.grav*DT;const ny=p.y+p.vy*DT;if(solid(s,p.x,ny+4)){p.vy=0;const nx=p.x+Math.sin(p.age*22)*1.6;if(!solid(s,nx,p.y))p.x=nx}else p.y=ny;
  if(p.y>s.water)return{agua:true};return p.fuse<=0?{boom:true}:null}
 if(p.preso){if(p.alvo!==undefined){const a=s.geckos[p.alvo];if(!a.dead){p.x=a.x;p.y=a.y-4}}else if(!hit(s,p.x,p.y,6))p.preso=false;return p.fuse<=0?{boom:true}:null}
 if(p.fundo!==undefined){ /* coco cavando */
  const v=Math.hypot(p.vx,p.vy)||1,d=Math.min(3.4,p.fundo);p.x+=p.vx/v*d;p.y+=p.vy/v*d;p.fundo-=d;
  if(!dry&&(p.passo=(p.passo||0)+d)>=7){p.passo=0;carve(s,p.x,p.y,15);s.events[s.events.length-1].liso=1}
  if(p.y>s.water)return{agua:true};
  return p.fundo<=0||p.x<0||p.x>s.W||s.geckos.some(g=>!g.dead&&g.id!==p.dono&&Math.hypot(g.x-p.x,g.y-p.y)<R+14)?{boom:true}:null}
 let caca=null;
 if(w.persegue&&!dry&&p.age>.45){const meu=s.geckos[p.dono];let d=1e9;for(const g of s.geckos){const q=Math.hypot(g.x-p.x,g.y-p.y);if(!g.dead&&meu&&g.t!==meu.t&&q<d){d=q;caca=g}}
  if(caca){const v=Math.min(1,DT*9);p.vx+=((caca.x-p.x)/(d||1)*310-p.vx)*v;p.vy+=((caca.y-p.y)/(d||1)*310-p.vy)*v}}
 if(w.reto){p.vx*=1+DT*.9;p.vy*=1+DT*.9}else if(!caca)p.vy+=G*s.grav*DT;
 if(w.vento)p.vx+=s.wind*9*DT;
 const n=Math.ceil(Math.hypot(p.vx,p.vy)*DT/4)||1;
 for(let i=0;i<n;i++){
  const nx=p.x+p.vx*DT/n,ny=p.y+p.vy*DT/n;
  let touch=solid(s,nx,ny);
  if(!touch&&!w.quica)touch=s.geckos.some(g=>!g.dead&&!(g.id===p.dono&&p.age<.25)&&Math.hypot(g.x-nx,g.y-ny)<(p.kind==="ceu"?30:R+3));
  if(touch){
   if(w.quica){if(!solid(s,nx,p.y)){p.vy*=-.45;p.vx*=.75}else if(!solid(s,p.x,ny))p.vx*=-.45;else{p.vx*=-.45;p.vy*=-.45}
    if(Math.abs(p.vy)<30)p.vy=0;break}
   if(w.gruda){const a=s.geckos.find(g=>!g.dead&&g.id!==p.dono&&Math.hypot(g.x-nx,g.y-ny)<R+3);p.preso=true;p.vx=p.vy=0;if(a)p.alvo=a.id;else{p.x=nx;p.y=ny}break}
   if(w.fura&&solid(s,nx,ny)){p.fundo=w.fura;p.x=nx;p.y=ny;break}
   p.x=nx;p.y=ny;return{boom:true}}
  p.x=nx;p.y=ny;
 }
 if(p.y>s.water)return{agua:true};
 if(p.x<-200||p.x>s.W+200)return{fora:true};
 return p.fuse<=0?{boom:true}:null;
}
function mkShot(s,w,x,y,vx,vy,kind){const W_=WEAPONS[w];return{w,x,y,vx,vy,kind:kind||W_.kind,fuse:W_.fuse||(kind==="rabo"?3:12),age:0,dono:s.cur.id}}
function launch(s,w,ang,pow){const g=s.cur,dx=Math.cos(ang),dy=Math.sin(ang),sp=(150+pow*650)*(WEAPONS[w].vel||1);
 let x=g.x+dx*16,y=g.y+dy*16;if(solid(s,x,y)){x=g.x;y=g.y}return mkShot(s,w,x,y,dx*sp,dy*sp)}

/* comandos: tudo o que um jogador pode pedir. O servidor vai chamar só isto. */
function selectWeapon(s,i){if(s.state!=="play"||!WEAPONS[i]||s.teams[s.turn].ammo[i]<=0)return false;s.weapon=i;return true}
function spend(s){const a=s.teams[s.turn].ammo;if(a[s.weapon]<99)a[s.weapon]--}
function fire(s,ang,pow){
 const w=WEAPONS[s.weapon],g=s.cur;
 if(s.state!=="play"||w.kind==="ceu"||w.kind==="tele"||w.kind==="obra"||!(s.teams[s.turn].ammo[s.weapon]>0)||!isFinite(ang)||!isFinite(pow))return false;
 if(w.kind==="rabo"&&g.semRabo){s.events.push({e:"msg",t:"O rabo ainda não cresceu!"});return false}
 pow=clamp(pow,.05,1);const dx=Math.cos(ang),dy=Math.sin(ang);g.face=dx<0?-1:1;spend(s);
 if(w.kind==="cura"){g.hp=Math.min(100,g.hp+35);s.events.push({e:"cura",x:g.x,y:g.y});s.events.push({e:"tiro",w:w.id});endTurn(s);return true}
 s.state="retreat";s.retreat=5;
 if(w.kind==="melee"){s.events.push({e:"lingua",x:g.x,y:g.y,x2:g.x+dx*80,y2:g.y+dy*80});
  for(const o of s.geckos){if(o===g||o.dead)continue;for(let d=8;d<=80;d+=6)if(Math.hypot(o.x-g.x-dx*d,o.y-g.y-dy*d)<R+8){damage(s,o,w.dano);drop(o);o.vx=dx*330;o.vy=dy*330-190;o.y-=3;break}}}
 else if(w.kind==="rabo"){g.semRabo=3;s.shots.push(mkShot(s,s.weapon,g.x,g.y,0,-60,"rabo"));
  drop(g);g.vx=dx*300;g.vy=dy*300-90;g.y-=4;g.grab=true;s.events.push({e:"fala",g:g.id,t:"Perdi foi o rabo!"})}
 else s.shots.push(launch(s,s.weapon,ang,pow));
 s.events.push({e:"tiro",w:w.id});
 return true;
}
function target(s,x,y){
 const w=WEAPONS[s.weapon],g=s.cur;
 if(s.state!=="play"||!(s.teams[s.turn].ammo[s.weapon]>0)||!isFinite(x)||!isFinite(y))return false;
 if(w.kind==="ceu"){spend(s);s.state="retreat";s.retreat=5;
  const n=w.chuva||1;for(let k=0;k<n;k++){const px=clamp(x+(k-(n-1)/2)*48,0,s.W);
   /* na caverna o que "cai do céu" sai logo abaixo do teto */
   let y0=Math.min(y,s.water-20);while(y0>0&&!solid(s,px,y0))y0-=4;if(y0>0){while(y0<y&&solid(s,px,y0))y0+=4}
   const teto=s.map==="caverna"&&y0>0?y0+12:-60;s.shots.push(mkShot(s,s.weapon,px,teto-(k%3)*(teto<0?30:0),0,n>1?180:260))}
  s.events.push({e:"tiro",w:w.id});return true}
 if(w.kind==="obra"){const a=x-55,b=y-9;if(a<10||a+110>s.W-10||y<30||y>s.water-20||s.geckos.some(o=>!o.dead&&o.x>a-R&&o.x<a+110+R&&o.y>b-R&&o.y<b+18+R)){s.events.push({e:"msg",t:"Ali não dá para construir!"});return false}
  spend(s);rect(s,a,b,110,18);s.events.push({e:"build",x:a|0,y:b|0,w:110,h:18});s.events.push({e:"tiro",w:w.id});endTurn(s);return true}
 if(w.kind==="tele"){if(x<15||x>s.W-15||y<15||y>s.water-15||hit(s,x,y)){s.events.push({e:"msg",t:"Ali não cabe!"});return false}
  spend(s);g.x=x;g.y=y;g.vx=g.vy=0;drop(g);g.grab=true;s.events.push({e:"tiro",w:w.id});endTurn(s);return true}
 return false;
}
const canMove=s=>(s.state==="play"||s.state==="retreat")&&!s.cur.dead;
function jump(s){
 const g=s.cur;if(!canMove(s)||!g.on)return false;
 const n=g.n;drop(g);g.grab=true;
 if(isFloor(n)){g.vx=g.face*140;g.vy=-240}else{g.vx=n.x*170+g.face*40;g.vy=n.y*170-150}
 g.x+=n.x*3;g.y+=n.y*3;s.events.push({e:"pulo"});return true;
}

/* anda grudado na superfície: chão, parede, quina e teto */
function crawl(s,g,j){
 const n=normal(s,g.x,g.y);if(!n)return;g.n=n;
 const surf=Math.atan2(-n.y,-n.x),ja=Math.atan2(j.y,j.x);
 const diff=a=>Math.abs(Math.atan2(Math.sin(a),Math.cos(a)));
 if(!g.sense||diff(ja-g.jref)>1.2){
  const dot=k=>{const t=surf-k*Math.PI/2;return Math.cos(t)*j.x+Math.sin(t)*j.y};
  const a=dot(1),b=dot(-1);if(Math.max(a,b)<.25){g.sense=0;return}
  g.sense=a>=b?1:-1;g.jref=ja;g.head=surf-g.sense*Math.PI/2}
 let passos=(isFloor(n)?78:58)*DT,m=n;
 const giros=[0];for(let k=15;k<=150;k+=15)giros.push(k,-k);
 while(passos>0){
  const d=Math.min(.7,passos);passos-=d;let found=false;
  const t=Math.atan2(-m.y,-m.x)-g.sense*Math.PI/2;
  for(const th of giros){const a=t+g.sense*th*Math.PI/180,x=g.x+Math.cos(a)*d,y=g.y+Math.sin(a)*d;
   if(!hit(s,x,y)&&hit(s,x,y,R+3)){g.x=x;g.y=y;g.head=a;found=true;break}}
  if(!found)break;
  m=normal(s,g.x,g.y)||m;
 }
 g.n=normal(s,g.x,g.y)||g.n;g.walk+=DT*14;
 const vx=Math.cos(g.head);if(Math.abs(vx)>.3)g.face=vx>0?1:-1;
}
function stepGecko(s,g,input){
 if(g.dead)return;
 const meu=g===s.cur&&canMove(s);
 if(g.on){
  if(!hit(s,g.x,g.y,R+4)){drop(g)}
  else{
   g.vx=g.vy=0;g.n=normal(s,g.x,g.y)||g.n;
   const moving=meu&&input&&Math.hypot(input.x,input.y)>.35;
   if(moving){const l=Math.hypot(input.x,input.y);crawl(s,g,{x:input.x/l,y:input.y/l})}else g.sense=0;
   if(!isFloor(g.n)){
    if(meu){g.stamina=Math.max(0,g.stamina-(moving?(g.n.y>.5?34:24):7)*DT)}
    if(!g.stamina){drop(g);g.x+=g.n.x*2;g.y+=g.n.y*2;s.events.push({e:"msg",t:g.nome+" cansou e caiu!"})}
   }
  }
 }
 if(!g.on){
  g.vy+=G*s.grav*DT;
  const n=Math.ceil(Math.hypot(g.vx,g.vy)*DT/2)||1;
  for(let i=0;i<n;i++){
   const nx=g.x+g.vx*DT/n,ny=g.y+g.vy*DT/n;
   if(!hit(s,nx,ny)){g.x=nx;g.y=ny;continue}
   const m=normal(s,g.x,g.y)||normal(s,nx,ny)||{x:0,y:-1},v=Math.hypot(g.vx,g.vy),into=g.vx*m.x+g.vy*m.y;
   if(v>400)damage(s,g,(v-400)/8);
   if(into<0&&(isFloor(m)||(g.grab&&g.stamina>0))){g.on=true;g.n=m;g.vx=g.vy=0;g.grab=false}
   else{if(into<0){g.vx-=1.3*into*m.x;g.vy-=1.3*into*m.y}g.vx*=.7;g.vy*=.7;
    if(Math.hypot(g.vx,g.vy)<40){g.on=true;g.n=m;g.vx=g.vy=0;g.grab=false}
    else{const px=g.x+m.x,py=g.y+m.y;if(!hit(s,px,py)){g.x=px;g.y=py}}}
   break;
  }
 }
 if(g.y>s.water-4||g.x<-20||g.x>s.W+20)die(s,g,true);else if(g.hp<=0)die(s,g,false);
}

/* um passo fixo de 1/60 s */
function step(s,input){
 if(s.state==="over")return;
 if(s.state==="play"){s.timer-=DT;if(s.timer<=0)endTurn(s)}
 else if(s.state==="retreat"){s.retreat-=DT;if(s.retreat<=0)endTurn(s)}
 for(let i=s.shots.length-1;i>=0;i--){const p=s.shots[i],r=shotStep(s,p);if(!r)continue;s.shots.splice(i,1);
  const w=WEAPONS[p.w];
  if(r.agua)s.events.push({e:"splash",x:p.x,y:s.water});
  if(r.boom){explode(s,p.x,p.y,w);
   if(w.frag&&!p.filho)for(let k=0;k<w.frag;k++){const q=mkShot(s,p.w,p.x,p.y-10,(k-(w.frag-1)/2)*90+s.rand()*30,-200-s.rand()*90);q.filho=true;q.dono=-1;s.shots.push(q)}}
 }
 for(const g of s.geckos)stepGecko(s,g,input);
 if(s.state==="settle"){s.settle+=DT;
  if(s.raio&&!s.raio.caiu&&s.settle>.7){s.raio.caiu=true;s.events.push({e:"raio",x:s.raio.x,y:s.raio.y});explode(s,s.raio.x,s.raio.y,RAIO)}
  const busy=s.shots.length||s.geckos.some(g=>!g.dead&&!g.on);
  if((s.settle>1.6&&!busy)||s.settle>10){if(s.settle>10){s.shots.length=0;for(const g of s.geckos)if(!g.dead&&!g.on){g.on=true;g.vx=g.vy=0}}nextTurn(s)}}
}

/* inteligência artificial: só usa os mesmos comandos e munições dos humanos. level 1..3 */
function botPlan(s){
 const me=s.cur,level=s.teams[s.turn].bot,ammo=s.teams[s.turn].ammo;
 const foes=s.geckos.filter(g=>!g.dead&&g.t!==me.t),friends=s.geckos.filter(g=>!g.dead&&g.t===me.t);
 const perto=foes.find(f=>Math.hypot(f.x-me.x,f.y-me.y)<75);
 if(perto)return{w:5,ang:Math.atan2(perto.y-me.y,perto.x-me.x),pow:1};
 const armas=level===1?[0]:level===2?[0,1,10]:[0,1,3,2,10,11];
 let best=null,bs=-1e9;
 for(const w of armas){if(!(ammo[w]>0))continue;const W_=WEAPONS[w];
  for(let a=0;a<36;a++){const ang=-Math.PI*1.2*(a/35)+Math.PI*.1;
   for(let pow=.15;pow<=1;pow+=.07){
    const p=launch(s,w,ang,pow);const vento=s.wind;if(level===1)s.wind=0;
    let r=null;for(let i=0;i<300&&!r;i++)r=shotStep(s,p,true);s.wind=vento;
    if(!r||!r.boom)continue;
    let sc=0,perto_=1e9;
    for(const f of foes){const d=Math.hypot(f.x-p.x,f.y-p.y),reach=W_.raio+28;perto_=Math.min(perto_,d);if(d<reach)sc+=Math.min(f.hp,W_.dano*Math.min(1,(1-d/reach)*1.6))+(level===3&&f.hp<=W_.dano*.6?30:0)}
    sc-=perto_/20;
    for(const f of friends)if(Math.hypot(f.x-p.x,f.y-p.y)<W_.raio+34)sc-=200;
    if(ammo[w]<99)sc-=12;
    if(sc>bs){bs=sc;best={w,ang,pow}}
   }}}
 if(ammo[9]>0&&level>1&&bs<8&&foes.length&&s.rand()<.5){const f=foes[s.rand()*foes.length|0];return{w:9,tx:f.x,ty:f.y}}
 if(ammo[7]>0&&bs<8&&foes.length){const f=foes[s.rand()*foes.length|0];return{w:7,tx:f.x+(s.rand()-.5)*(level===3?20:90),ty:f.y}}
 if(!best)return{w:0,ang:-Math.PI/4,pow:.6};
 const erro=[0,1,.45,.1][level];best.ang+=(s.rand()-.5)*.3*erro;best.pow=clamp(best.pow+(s.rand()-.5)*.24*erro,.1,1);
 return best;
}
function botAct(s,p){if(!selectWeapon(s,p.w))return false;return p.tx!==undefined?target(s,p.tx,p.ty):fire(s,p.ang,p.pow)}

/* loja: c = cabeça, r = rosto, p = pele */
const ITENS=[["bone","c","Boné",150],["palha","c","Chapéu de Palha",250],["natal","c","Gorro de Natal",300],["capacete","c","Capacete",450],["cangaco","c","Chapéu de Cangaço",700],["cartola","c","Cartola",900],["flor","c","Flor no Cabelo",200],["coroa","c","Coroa",2000],
 ["oculos","r","Óculos Escuros",300],["bigode","r","Bigodão",250],["mascara","r","Máscara de Carnaval",600],
 ["pintas","p","Pele de Pintinhas",400],["listras","p","Pele Listrada",500],["arco","p","Pele Arco-íris",1500],["ouro","p","Pele de Ouro",3000]].map(([id,tipo,nome,preco])=>({id,tipo,nome,preco}));
/* veste[n] = {c,r,p} da lagartixa de número n (0 a 5); só entra o que existe na loja */
function validaVeste(v){const o={};if(v&&typeof v==="object")for(let n=0;n<6;n++){const q=v[n];if(!q||typeof q!=="object")continue;const r={};for(const k of["c","r","p"])if(ITENS.some(i=>i.id===q[k]&&i.tipo===k))r[k]=q[k];if(r.c||r.r||r.p)o[n]=r}return o}
const api={DT,ITENS,validaVeste,G,R,H,MAPAS,DICAS,WEAPONS,BANDOS,create,step,fire,target,jump,selectWeapon,endTurn,botPlan,botAct,solid,hit,normal,isFloor,carve,launch,shotStep,rect};
if(typeof module!=="undefined"&&module.exports)module.exports=api;else root.RS=api;
})(typeof self!=="undefined"?self:this);
