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
 {id:"cafe",nome:"Cafezinho",desc:"Recupera 35 de vida",ammo:2,kind:"cura"},
 {id:"galinha",nome:"Galinha Doida",desc:"Anda, pula e explode",ammo:2,kind:"proj",raio:52,dano:55,forca:240,anda:true,fuse:6,vel:.7},
 {id:"pernilongo",nome:"Pernilongo",desc:"Suga a vida do alvo",ammo:2,kind:"proj",raio:26,dano:34,forca:120,suga:true,vel:1.2},
 {id:"picole",nome:"Picolé",desc:"Congela por uma vez",ammo:2,kind:"proj",raio:40,dano:20,forca:80,gela:true},
 {id:"aspirador",nome:"Aspirador",desc:"Puxa em vez de empurrar",ammo:2,kind:"proj",raio:90,dano:15,forca:-330,puxa:true},
 {id:"rapadura",nome:"Santa Rapadura",desc:"Especial: explosão gigante",ammo:1,kind:"proj",raio:110,dano:90,forca:420,quica:true,fuse:3.5,espera:3},
 {id:"dupla",nome:"Dose Dupla",desc:"O próximo tiro sai dobrado",ammo:2,kind:"item"},
 {id:"tampa",nome:"Tampa de Panela",desc:"Escudo para um golpe",ammo:2,kind:"escudo"},
 {id:"cipo",nome:"Cipó",desc:"Puxa você até a parede",ammo:4,kind:"cipo"},
 {id:"furadeira",nome:"Furadeira",desc:"Abre um túnel",ammo:3,kind:"cava"},
 {id:"ratoeira",nome:"Ratoeira",desc:"Armadilha no chão",ammo:3,kind:"mina"},
 {id:"trio",nome:"Trio Elétrico",desc:"Treme o mapa todo",ammo:1,kind:"tremor",dano:12},
 {id:"troca",nome:"Troca-Troca",desc:"Troca de lugar com alguém",ammo:2,kind:"troca"},
 {id:"urubu",nome:"Revoada de Urubus",desc:"Quatro mergulhos",ammo:1,kind:"ceu",chuva:4,diag:true,raio:34,dano:28,forca:180},
 {id:"sarue",nome:"Bomba Saruê",desc:"Deixa um fedor que vai tirando vida",ammo:2,kind:"proj",raio:34,dano:18,forca:170,fede:true},
 /* sempre no fim da lista: o servidor e os clientes falam das armas pelo número */
 {id:"gancho",nome:"Língua-Gancho",desc:"Gruda, balança e solta",ammo:3,kind:"lingua"}
];
const GANCHO=WEAPONS.findIndex(w=>w.id==="gancho");
/* alcance menor que o do cipó (560): a força da língua é o balanço */
const LING={alcance:340,min:40,tempo:6,max:520,queda:540};
const FORMATOS=[{id:"original",nome:"Do mapa"},{id:"ilhas",nome:"Ilhas"},{id:"caverna",nome:"Caverna"},{id:"fortaleza",nome:"Fortalezas"},{id:"pontes",nome:"Pontes"},{id:"tuneis",nome:"Túneis"}];
const TANQUE={id:"tanque",raio:88,dano:14,forca:380,molha:true},BOTIJAO={id:"botijao",raio:58,dano:40,forca:300},RATO={id:"ratoeira",raio:34,dano:35,forca:240};
/* como usar cada arma: aparece na primeira vez */
const DICAS={pimenta:"O vento empurra o cuspe: veja o número do vento antes de soltar.",abacate:"Quica nas paredes. Jogue de tabela para pegar quem está escondido. Saia de perto!",
 estilingue:"Voa rápido e quase reto. Cratera pequena: mire no corpo.",vaso:"É pesado e cai cedo. Mire mais alto e use de perto.",mamona:"Estoura em cinco. Ótima contra lagartixas juntas; o vento atrapalha.",
 linguada:"Só funciona de pertinho. Aponte para o lado da água e mande o inimigo nadar.",rabo:"Aponte para onde VOCÊ quer pular. O rabo fica para trás e explode. Depois demora a crescer.",
 havaiana:"Toque no mapa: o chinelo cai de cima. Telhado e laje protegem quem está embaixo.",sumico:"Toque num lugar vazio para aparecer lá. Gasta a sua vez.",
 goiabas:"Toque no mapa: caem cinco goiabas espalhadas. Boa para limpar um canto cheio.",rojao:"Não cai com a gravidade nem liga para o vento: aponte direto no alvo. Some depois de um tempo.",
 chiclete:"Gruda na parede ou na lagartixa e estoura 3 segundos depois. Grudou no inimigo, fuja dele!",balao:"Quase não machuca, mas arremessa longe. Use para derrubar na água.",
 marimbondo:"Solte mais ou menos na direção: ele procura o inimigo mais perto. Paredes ainda atrapalham.",coco:"Atravessa o muro cavando. Use em quem está se escondendo atrás de parede.",
 galinha:"Ela cai, sai andando para o lado que você jogou e pula obstáculos. Explode ao encostar em alguém.",
 pernilongo:"Metade do estrago vira vida para quem atirou.",picole:"Quem levar o picolé fica congelado e perde a próxima vez.",aspirador:"Não quebra o chão: puxa todo mundo para o centro. Ótimo na beira d'água.",
 rapadura:"O golpe especial: quica, explode em 3 segundos e arrasa tudo. Só libera depois de 3 rodadas.",dupla:"Toque em USAR, depois escolha a arma: o tiro sai duas vezes.",
 tampa:"Segura três quartos do próximo estrago. Gasta a vez.",cipo:"Toque numa parede ou laje para se puxar até lá. Não gasta a vez.",
 furadeira:"Aponte e solte: abre um túnel. Não gasta a vez, entre e se esconda.",ratoeira:"Fica onde você está. Saia de perto: quem pisar depois leva.",
 trio:"Treme o mapa inteiro e sacode todos os adversários. Vale ouro perto da água.",troca:"Toque em uma lagartixa para trocar de lugar com ela.",urubu:"Toque no mapa: quatro urubus mergulham na diagonal, um atrás do outro.",
 sarue:"Onde cair fica fedendo por três vezes e vai tirando vida de quem estiver dentro da nuvem. Vale para inimigo, amigo e até você!",
 gancho:"Toque numa parede, laje ou teto perto: a língua gruda e você balança. No controle, ◀ ▶ embala e ▲ ▼ puxa ou estica. Toque em SOLTAR para se lançar. Não gasta a vez, mas só dá uma por vez e solta sozinha em 6 segundos. O Cipó vai mais longe; a língua passa por cima de vãos e quinas.",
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
 if(map==="telhados"){ /* bairro: casas, sobrados com cômodo, lajes, torres e pontes; vãos dão na água */
  const vazio=(x,y,w,h)=>{for(let j=Math.max(0,y|0);j<Math.min(H,y+h);j++)for(let i=Math.max(0,x|0);i<Math.min(W,x+w);i++)m[j*W+i]=0};
  let saco=[],antes=null;s.tetos=[];
  for(let x=90;x<W-200;){
   if(!saco.length){saco=["casa","sobrado","laje","torre"];for(let i=3;i>0;i--){const j=rand()*(i+1)|0;[saco[i],saco[j]]=[saco[j],saco[i]]}}
   const tipo=saco.pop(),w=Math.min(tipo==="torre"?between(115,150):between(220,310),W-90-x);let esq,dir;
   if(tipo==="casa"||w<180){const top=between(500,630),alto=between(35,60);for(let i=0;i<w;i++)rect(x+i,top-(1-Math.abs(i-w/2)/(w/2))*alto,1,H);
    if(rand()<.6)rect(x+w*.14,top-95,32,110);esq=dir=top}
   else if(tipo==="sobrado"){const top=between(440,520);rect(x,top,w,H);
    const porta=rand()<.5?0:1,ch=between(78,92);vazio(x+28,top+32,w-56,ch);vazio(porta?x+w-30:x,top+32+ch-64,30,64);
    if(rand()<.6)vazio(x+w*.4,top+30+ch+52,w*.25,56);                               /* janela de baixo */
    s.tetos.push({x:x+w*.62,y:top});esq=dir=top}
   else if(tipo==="laje"){const top=between(560,640);rect(x,top,w,H);rect(x+24,top-118,18,120);rect(x+w*.7,top-118,18,120);rect(x+12,top-134,w*.76,between(18,30));
    s.tetos.push({x:x+w*.45,y:top-134});esq=dir=top}
   else{const top=between(350,430);rect(x,top,w,H);for(let d=0;d<w-10;d+=34)rect(x+d,top-18,16,19);
    rect(x-44,top+between(80,110),46,16);rect(x+w-2,top+between(150,180),46,16);vazio(x+w/2-22,top+40,44,58);s.tetos.push({x:x+w/2,y:top-18});esq=dir=top}
   if(antes){const n=x-antes.x,dif=Math.abs(esq-antes.y);
    if(rand()<.55&&dif<170){for(let i=-6;i<=n+6;i+=2)rect(antes.x+i,antes.y+4+(esq-antes.y)*Math.max(0,Math.min(1,i/n))+Math.sin(Math.max(0,Math.min(1,i/n))*Math.PI)*16,3,13)}
   }
   antes={x:x+w,y:dir};x+=w+between(80,135)}
  return}
 if(map==="poco"){ /* só tábuas e pilares: caiu, molhou */
  let k=0;for(let x=80;x<W-200;x+=between(180,230),k++){const w=Math.min(between(190,270),W-80-x),y=[660,520,590,430][k%4]+between(-25,25);
   rect(x,y,w,between(16,60));if(k%2===0)rect(x+w/2-20,y,40,H-y);if(rand()<.6)rect(x+between(0,80),y-between(190,240),between(110,170),between(12,48))}
  return}
 const hgt=x=>650+Math.sin(x/190+p[0])*65+Math.sin(x/83+p[1])*26+Math.sin(x/430+p[2])*50;
 const linha=fn=>{for(let x=60;x<W-60;x++){const b=Math.min(1,(x-60)/120,(W-60-x)/120);rect(x,fn(x)+(1-b)*170,1,H)}};
 if(map==="praia"){ /* dunas baixas, poças e quiosques */
  linha(x=>740+Math.sin(x/230+p[0])*85+Math.sin(x/70+p[1])*14);
  for(let x=260;x<W-360;x+=between(380,520)){const top=between(470,560),w=between(180,240);
   const e=between(14,52);for(let i=-w/2;i<=w/2;i++)rect(x+i,top+Math.abs(i)*.35,1,e);rect(x-9,top,18,H-top)}
  return}
 if(map==="cozinha"){ /* bancadas, armários e prateleiras */
  for(let x=70;x<W-200;){const w=Math.min(between(220,340),W-80-x),top=between(640,720);rect(x,top,w,H);
   if(rand()<.75)rect(x+between(10,60),between(440,520),w*.65,between(12,42));if(rand()<.6)rect(x+w*.35,between(250,330),w*.6,between(12,42));
   if(rand()<.35)rect(x+w*.7,top-90,44,90);x+=w+between(45,85)}
  return}
 if(map==="arraia"){ /* barracas de festa e um pau de sebo */
  linha(x=>720+Math.sin(x/300+p[0])*24);
  for(let x=200;x<W-300;x+=between(300,380)){const h=between(470,540);rect(x,h,14,H);rect(x+150,h,14,H);
   const e=between(10,40);for(let i=-20;i<=184;i++)rect(x+i,h-70+Math.abs(i-82)*.6,1,e)}
  rect(W/2-10,300,20,H);rect(W/2-55,300,110,18);
  return}
 if(map==="caverna"){ /* teto de pedra com estalactites */
  linha(x=>690+Math.sin(x/120+p[0])*55+Math.sin(x/47+p[1])*22);
  for(let x=0;x<W;x++){const t=210+Math.sin(x/140+p[1])*55+Math.sin(x/39+p[2])*18,d=Math.abs((x+p[0]*40)%230-115);rect(x,0,1,t+Math.max(0,34-d)*4)}
  for(let x=300;x<W-300;x+=between(320,420))rect(x,between(440,540),between(130,200),between(16,66));
  return}
 if(map==="neve"){ /* picos íngremes e vales */
  linha(x=>{const q=((x+p[0]*90)%520)/520;return 790-Math.pow(1-Math.abs(q*2-1),1.25)*(330+Math.sin(x/610+p[1])*70)});
  for(let x=300;x<W-300;x+=between(430,560))rect(x,between(300,390),between(110,160),between(14,62));
  return}
 if(map==="cidade"){ /* prédios altos com marquises */
  for(let x=80;x<W-160;){const w=Math.min(between(110,190),W-80-x),top=between(330,620);rect(x,top,w,H);
   if(rand()<.6)rect(x+w,top+between(70,150),34,between(10,36));if(rand()<.4)rect(x+w*.45,top-60,8,60);if(rand()<.35){const e=between(18,60);rect(x+w*.15,top-e,w*.4,e)}
   x+=w+between(52,96)}
  return}
 if(map==="sertao"){ /* chapadas e arcos de pedra */
  linha(x=>735+Math.sin(x/260+p[0])*30);
  for(let x=190,k=0;x<W-330;x+=between(330,430),k++){const top=between(440,540),w=between(150,230);
   if(k%2){rect(x,top,46,H);rect(x+w-46,top,46,H);const e=between(24,70);rect(x-20,top+14-e,w+40,e)}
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
   rect(x+w,top+between(40,110),between(130,200),between(14,54))}
  return}
 for(let x=60;x<W-60;x++){const edge=Math.min(1,(x-60)/120,(W-60-x)/120),y=hgt(x)+(1-edge)*180;rect(x,y,1,H-y)}
 let i=0;
 for(let x=200;x<W-260;x+=between(250,330),i++){
  const k=i%3;
  if(k===0){rect(x,between(360,430),between(130,190),between(16,72))}                              /* laje solta */
  else if(k===1){const top=between(330,400),px=x+60;rect(px,top,46,H-top);rect(px-70,top,190,between(18,64))} /* marquise: dá para andar por baixo */
  else{const top=hgt(x)-between(150,220);rect(x+40,top,54,H-top)}                        /* coluna */
 }
}

/* formatos de terreno: valem com o visual de qualquer mapa */
function estrutura(s,rand,f){
 const W=s.W,e=(a,b)=>a+rand()*(b-a),r=(x,y,w,h)=>rect(s,x,y,w,h);
 const fura=(cx,cy,rx,ry)=>{for(let j=Math.max(0,cy-ry|0);j<Math.min(H,cy+ry);j++)for(let i=Math.max(0,cx-rx|0);i<Math.min(W,cx+rx);i++)if(((i-cx)/rx)**2+((j-cy)/ry)**2<=1)s.mask[j*W+i]=0};
 const ilha=(cx,y,rx,ry)=>{for(let i=-rx;i<=rx;i++)r(cx+i,y,1,ry*Math.sqrt(1-(i/rx)**2)+8)};
 const chao=(base,amp)=>{const p=[e(0,7),e(0,7)];for(let x=60;x<W-60;x++){const b=Math.min(1,(x-60)/120,(W-60-x)/120);r(x,base+Math.sin(x/190+p[0])*amp+Math.sin(x/71+p[1])*amp*.35+(1-b)*170,1,H)}};
 if(f==="ilhas"){for(let x=190,k=0;x<W-170;x+=e(270,340),k++){ilha(x,e(540,700),e(95,135),e(70,130));if(rand()<.7)ilha(x+e(90,170),e(360,450),e(55,90),e(35,60));if(k%3===1)ilha(x,e(190,270),e(45,75),e(25,40))}}
 else if(f==="caverna"){chao(700,55);const p=e(0,7);for(let x=0;x<W;x++){const d=Math.abs((x+p*40)%210-105);r(x,0,1,190+Math.sin(x/140+p)*55+Math.max(0,32-d)*4)}
  for(let x=280,k=0;x<W-280;x+=e(230,320),k++){if(k%3===0){const w=e(36,60);r(x,0,w,H)/* coluna */;fura(x+w/2,e(440,600),w,e(50,70))}else r(x-70,e(430,560),e(120,180),26)}}
 else if(f==="fortaleza"){chao(730,30);for(let x=150;x<W-330;x+=e(440,520)){const w=e(210,270),t=e(400,470);
   r(x,t,26,H-t);r(x+w-26,t,26,H-t);r(x,t,w,e(14,46));r(x+26,t+120,w*.55,e(10,38));r(x+w*.4,t+230,w*.6-26,e(10,38));
   for(let d=0;d<w-18;d+=42)r(x+d,t-24,20,24);fura(x+13,t+85,20,30);fura(x+w-13,t+180,20,34);fura(x+13,t+260,20,34)}}
 else if(f==="pontes"){let ax=0,ay=0;for(let x=90;x<W-150;x+=e(300,390)){const w=e(80,125),t=e(400,600);r(x,t,w,H);r(x-14,t,w+28,e(16,48));
   if(ax){const n=x-14-ax,meio=rand()<.5?0:90,esp=e(9,30);for(let i=0;i<=n;i+=2)r(ax+i,ay+(t-ay)*i/n+meio+Math.sin(i/n*Math.PI)*26,3,esp)}
   if(rand()<.6)r(x-20,t-e(150,200),w+40,e(12,46));ax=x+w+14;ay=t}}
 else{chao(440,45);for(let x=170;x<W-170;x+=e(150,230)){fura(x,e(520,640),e(70,120),e(34,55));if(rand()<.6)fura(x+e(-40,40),e(440,560),e(28,40),e(70,130))}
   let y=600;for(let x=130;x<W-130;x+=12){y=clamp(y+e(-11,11),500,700);fura(x,y,26,26)}}
}
/* coisas para se esconder: muretas, abrigos, pilhas e lajes, em todos os mapas */
const APOIO={quintal:["vaso","caixa","barril","muro"],telhados:["caixa","muro","barril"],muralhas:["muro","barril","caixa"],poco:["barril","caixa"],praia:["caixa","barril","pedra"],cozinha:["lata","caixa","vaso"],arraia:["barril","caixa","lata"],caverna:["pedra"],neve:["pedra","caixa"],cidade:["muro","lata","caixa"],sertao:["pedra","vaso"],lua:["pedra","lata"]};
function cobertura(s,rand){
 const W=s.W,entre=(a,b)=>a+rand()*(b-a),tipos=APOIO[s.map];
 const chao=x=>{for(let y=330;y<s.water-25;y++)if(solid(s,x,y)&&!solid(s,x,y-1))return y;return 0};
 const coisa=(x,y,w,h,k)=>{rect(s,x,y,w,h);s.props.push({x:x|0,y:y|0,w:w|0,h:h|0,k})};
  let n=(rand()*4)|0;
 /* nos telhados nada flutua: só chaminés e caixotes apoiados */
 if(s.map==="telhados"&&s.formato==="original"){for(let x=180,v=0;v<4&&(v===0||s.props.length<9);x+=entre(120,180),n++){if(x>W-180){x=200+v*47;v++}const y=chao(x|0);if(!y||s.props.some(p=>Math.abs(p.x+p.w/2-x)<90))continue;
   if(n%2){const h=entre(70,112),lg=entre(20,42);coisa(x-lg/2,y-h,lg,h+14,"muro")}else{const w=entre(46,66),h=entre(46,70);coisa(x-w/2,y-h,w,h+10,tipos[rand()*tipos.length|0])}}
  return}
 for(let x=240;x<W-240;x+=entre(190,270),n++){
  const y=chao(x|0),k=tipos[rand()*tipos.length|0];
  if(!y){if(s.formato==="original"||rand()<.4)coisa(x-55,entre(430,620),110,entre(12,54),"laje");continue}
  if(s.formato!=="original"&&rand()<.45)continue;
  if(n%4===0){const h=entre(85,135),lg=entre(16,58);coisa(x-lg/2,y-h,lg,h+14,"muro")}
  else if(n%4===1){const w=entre(46,70),h=entre(52,80);coisa(x-w/2,y-h,w,h+10,k);if(rand()<.5)coisa(x-w*.3,y-h-34,w*.6,34,k)}
  else if(n%4===2){coisa(x-65,y-entre(130,185),130,entre(12,52),"laje")}
  else{const h=entre(90,110);coisa(x-54,y-h,16,h+10,"poste");coisa(x-54,y-h-18,108,entre(11,40),"laje")}
  if(rand()<.5)coisa(x+entre(60,110),entre(210,330),entre(80,130),22,"laje");
 }
}
function create(cfg){
 const seed=cfg.seed>>>0,rand=rng(seed),teams=cfg.teams.slice(0,6),per=clamp(cfg.per||3,1,5);
 const total=teams.length*per,W=2000+total*110;
 const s={seed,W,H,mask:new Uint8Array(W*H),props:[],stats:teams.map(()=>({tiros:0,acertos:0,dano:0,quedas:0,maior:0,sofrido:0,amigo:0,vez:0})),log:[],autor:-1,atacou:0,acertou:0,objs:[],fedor:[],zona:null,dupla:0,fila:null,oid:0,teams:teams.map((t,i)=>({veste:validaVeste(t.veste),nome:"Time "+BANDOS[i],bot:t.bot||0,next:0,ammo:WEAPONS.map((w,i)=>i===GANCHO&&!cfg.gancho?0:w.ammo)})),gancho:cfg.gancho?1:0,lingou:0,
  clima:["nunca","sempre"].includes(cfg.clima)?cfg.clima:"asvezes",storm:0,raio:null,grav:cfg.map==="lua"?.45:1,
  geckos:[],shots:[],events:[],state:"play",timer:30,retreat:0,settle:0,turn:-1,turns:0,wind:0,water:H-40,cur:null,weapon:0,rand,winner:null};
 s.map=MAPAS.some(m=>m.id===cfg.map)?cfg.map:"quintal";s.formato=FORMATOS.some(m=>m.id===cfg.formato)?cfg.formato:"original";
 if(s.formato==="original")terrain(s,rand,s.map);else estrutura(s,rand,s.formato);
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
  s.geckos.push({id:i,t,nome:NOMES[t*per+used[t]++],x,y,vx:0,vy:0,hp:100,face:x<W/2?1:-1,on:true,n:{x:0,y:-1},head:0,sense:0,jref:0,grab:false,stamina:100,walk:0,semRabo:0,dead:false,escudo:0,gel:0,lingua:null,solto:0})});
 /* caixas-d'água em alguns telhados, longe de quem está nascendo */
 if(s.tetos){const t=s.tetos.slice();for(let n=0;t.length&&n<2+(teams.length>>1);){const q=t.splice(rand()*t.length|0,1)[0];let y=Math.max(20,q.y-60);while(y<s.water&&!solid(s,q.x,y))y++;
   if(solid(s,q.x,y)&&s.geckos.every(g=>Math.hypot(g.x-q.x,g.y-y)>70)&&s.objs.every(o=>Math.abs(o.x-q.x)>120)){novoObj(s,"tanque",q.x,y-R-1);n++}}}
 /* botijões (explodem em cadeia) e ratoeiras espalhados longe de todo mundo */
 for(const[k,q]of[["botijao",2+teams.length],["ratoeira",1+teams.length]])for(let c=0,i=0;c<400&&i<q&&vagas.length;c++){const v=vagas[rand()*vagas.length|0];let y=v.y;while(y<s.water&&!solid(s,v.x,y+R+1))y++;
  if(y<s.water-30&&s.geckos.every(g=>Math.hypot(g.x-v.x,g.y-y)>150)&&s.objs.every(o=>Math.hypot(o.x-v.x,o.y-y)>110)){novoObj(s,k,v.x,y);i++}}
 s.turn=(rand()*teams.length|0)-1;
 nextTurn(s);
 return s;
}
function rect(s,x,y,w,h){for(let j=Math.max(0,y|0);j<Math.min(H,y+h);j++)for(let i=Math.max(0,x|0);i<Math.min(s.W,x+w);i++)s.mask[j*s.W+i]=1}

function novoObj(s,k,x,y,extra){const o=Object.assign({id:++s.oid,k,x,y,vy:0,t:s.turns,fogo:0},extra);s.objs.push(o);return o}
function stepObjs(s){
 for(let i=s.objs.length-1;i>=0;i--){const o=s.objs[i];
  if(o.fogo>0){o.fogo-=DT;if(o.fogo<=0){s.objs.splice(i,1);explode(s,o.x,o.k==="tanque"?o.y-20:o.y,o.k==="tanque"?TANQUE:BOTIJAO);if(o.k==="tanque")s.events.push({e:"msg",t:"A caixa-d'água estourou!"});i=Math.min(i,s.objs.length);continue}}
  if(!solid(s,o.x,o.y+R+1)){o.vy=Math.min(o.k==="caixa"?90:600,o.vy+G*s.grav*DT);const ny=o.y+o.vy*DT;for(let y=o.y;y<=ny&&!solid(s,o.x,y+R+1);y++)o.y=y}else{if(o.k==="tanque"&&o.vy>260&&!o.fogo)o.fogo=.05;o.vy=0}
  if(o.y>s.water){s.objs.splice(i,1);continue}
  if(o.k==="botijao"||o.k==="tanque")continue;
  const g=s.geckos.find(g=>!g.dead&&Math.hypot(g.x-o.x,g.y-o.y)<R*2+2&&(o.k==="caixa"||(s.turns>o.t&&g.id!==o.dono)));
  if(!g)continue;s.objs.splice(i,1);
  if(o.k==="ratoeira"){s.events.push({e:"msg",t:g.nome+" pisou na ratoeira!"});const antes=s.autor,dono=s.geckos[o.dono];s.autor=dono?dono.t:-1;explode(s,o.x,o.y,RATO);s.autor=antes;i=Math.min(i,s.objs.length)}
  else if(s.rand()<.45){g.hp=Math.min(100,g.hp+30);s.events.push({e:"cura",x:g.x,y:g.y});s.events.push({e:"msg",t:g.nome+" achou um lanche: +30"})}
  else{const a=s.teams[g.t].ammo,l=WEAPONS.map((w,i)=>i).filter(i=>a[i]<99&&(i!==GANCHO||s.gancho)),q=l[s.rand()*l.length|0];a[q]++;s.events.push({e:"msg",t:"Caixa surpresa: +1 "+WEAPONS[q].nome});s.events.push({e:"caixa",x:g.x,y:g.y})}
 }
}
/* caixa de paraquedas e, às vezes, uma nuvem que mexe com o tiro */
function surpresas(s){
 if(s.turns%4===3&&s.objs.filter(o=>o.k==="caixa").length<2){const x=150+s.rand()*(s.W-300);let y=20;while(y<s.water-40&&solid(s,x,y))y+=8;
  novoObj(s,"caixa",x,y);s.events.push({e:"msg",t:"Caiu uma caixa surpresa!"})}
 s.zona=null;const g=s.cur,rivais=s.geckos.filter(o=>!o.dead&&o.t!==g.t);
 if(s.turns<3||!rivais.length||s.rand()>.35)return;
 const a=rivais[s.rand()*rivais.length|0],k=["fogo","tornado","espelho"][s.rand()*3|0];
 s.zona={k,x:Math.round(g.x+(a.x-g.x)*(.35+s.rand()*.3)),y:Math.round(Math.max(90,Math.min(g.y,a.y)-90-s.rand()*90)),r:k==="fogo"?75:120};
}
const alive=(s,t)=>s.geckos.filter(g=>g.t===t&&!g.dead);
function nextTurn(s){
 const vivos=s.teams.map((_,t)=>t).filter(t=>alive(s,t).length);
 if(vivos.length<2){s.state="over";s.winner=vivos.length?vivos[0]:-1;s.events.push({e:"fim"});return}
 do{s.turn=(s.turn+1)%s.teams.length}while(!alive(s,s.turn).length);
 const team=s.teams[s.turn],mine=s.geckos.filter(g=>g.t===s.turn);
 let g;do{g=mine[team.next%mine.length];team.next++}while(g.dead);
 s.turns++;s.lingou=0;s.fedor=s.fedor.filter(f=>s.turns<f.ate);s.dupla=0;s.fila=null;s.autor=s.turn;s.atacou=0;s.acertou=0;for(const q of s.stats)q.vez=0;
 if(g.gel){g.gel=0;s.events.push({e:"msg",t:g.nome+" está congelada: perdeu a vez!"});return nextTurn(s)}
 /* quem passa a rodada pendurado vai cansando */
 for(const o of s.geckos)if(!o.dead&&o.on&&!isFloor(o.n)){o.stamina=Math.max(0,o.stamina-10);if(!o.stamina)drop(o)}
 if(g.on&&isFloor(g.n))g.stamina=100;
 if(g.semRabo>0)g.semRabo--;
 s.cur=g;s.weapon=0;s.state="play";s.timer=30;s.wind=Math.round(s.rand()*20-10);
 s.raio=null;s.fuga=0;s.fugaIds=[];const antes=s.storm;
 if(s.clima==="sempre")s.storm=1;else if(s.clima==="asvezes"){if(s.storm>0)s.storm--;else if(s.turns>2&&s.rand()<.16)s.storm=2+(s.rand()*3|0)}
 if(s.storm){s.wind=(s.rand()<.5?-1:1)*(11+(s.rand()*9|0));
  const v=s.geckos.filter(o=>!o.dead),a=v[s.rand()*v.length|0],x=clamp(a.x+(s.rand()-.5)*150,20,s.W-20);
  let y=Math.max(0,a.y-40);while(y<s.water&&!solid(s,x,y))y+=2;if(y<s.water)s.raio={x,y,caiu:false}}
 if(s.turns>s.teams.length*8){s.water-=18;s.events.push({e:"msg",t:"A água tá subindo!"})}
 else s.events.push({e:"msg",t:s.storm&&!antes?"Tempestade! Fuja do raio!":g.nome+", sua vez!"});
 surpresas(s);
}
function drop(g){g.on=false;g.grab=false;g.sense=0;g.lingua=null;g.solto=0}

/* ---------- língua-gancho ---------- */
function alvoLingua(s,g,ang){const dx=Math.cos(ang),dy=Math.sin(ang);
 for(let d=R+4;d<=LING.alcance;d+=3){const x=g.x+dx*d,y=g.y+dy*d;if(solid(s,x,y))return{x,y,d}}return null}
/* prende a língua: sai do chão com um pulinho e encolhe um pouco a língua para tirar as patas do chão */
function prende(g,p){const lado=p.x<g.x?-1:1;drop(g);g.lingua={x:p.x,y:p.y,l:p.d,alvo:Math.max(LING.min,p.d-46),t:0};g.vx=lado*60;g.vy=-110;g.face=lado}
function linguar(s,ang){
 const g=s.cur;if(s.state!=="play"||s.weapon!==GANCHO||!(s.teams[s.turn].ammo[GANCHO]>0)||g.lingua||!isFinite(ang))return false;
 if(s.lingou){s.events.push({e:"msg",t:"Só uma linguada por vez"});return false}
 const p=alvoLingua(s,g,ang);
 if(!p){s.events.push({e:"msg",t:"A língua não alcançou"});return false}
 if(p.d<LING.min){s.events.push({e:"msg",t:"Perto demais para a língua"});return false}
 s.teams[s.turn].ammo[GANCHO]--;s.lingou=1;s.weapon=0;prende(g,p);
 s.events.push({e:"lingo",g:g.id,x:Math.round(g.x),y:Math.round(g.y),x2:Math.round(p.x),y2:Math.round(p.y)});return true}
/* larga a língua levando o embalo; "pulo" é quando o jogador pede para soltar */
function solta(s,g,pulo){if(!g.lingua)return false;g.lingua=null;g.grab=true;g.solto=1;
 if(pulo){g.vx*=1.1;g.vy=g.vy*1.1-60}
 s.events.push({e:"solta",g:g.id});return true}
/* pêndulo: a língua é uma corda (puxa, mas não empurra) */
function stepLingua(s,g,input){
 const L=g.lingua;L.t+=DT;
 if(L.t>LING.tempo||!hit(s,L.x,L.y,5)){solta(s,g);return}
 const ix=input&&Math.abs(input.x)>.25?input.x:0,iy=input&&Math.abs(input.y)>.5?input.y:0;
 if(iy){L.l=clamp(L.l+iy*130*DT,LING.min,LING.alcance);L.alvo=0}
 else if(L.alvo){L.l=Math.max(L.alvo,L.l-260*DT);if(L.l===L.alvo)L.alvo=0}
 g.vx=(g.vx+ix*330*DT)*(1-.12*DT);g.vy=(g.vy+G*s.grav*DT)*(1-.12*DT);
 let v=Math.hypot(g.vx,g.vy);if(v>LING.max){g.vx*=LING.max/v;g.vy*=LING.max/v;v=LING.max}
 const n=Math.ceil(v*DT/2)||1;
 for(let i=0;i<n;i++){
  let nx=g.x+g.vx*DT/n,ny=g.y+g.vy*DT/n;const dx=nx-L.x,dy=ny-L.y,d=Math.hypot(dx,dy);
  if(d>L.l){const ux=dx/d,uy=dy/d,fora=g.vx*ux+g.vy*uy;nx=L.x+ux*L.l;ny=L.y+uy*L.l;if(fora>0){g.vx-=fora*ux;g.vy-=fora*uy}}
  if(!hit(s,nx,ny)){g.x=nx;g.y=ny;continue}
  const m=normal(s,g.x,g.y)||normal(s,nx,ny)||{x:0,y:-1},into=g.vx*m.x+g.vy*m.y;
  if(isFloor(m)&&g.vy>=0&&L.t>.6){g.lingua=null;g.on=true;g.n=m;g.vx=g.vy=0;g.grab=false;s.events.push({e:"solta",g:g.id});break}
  /* raspou numa quina: escorrega pelo lado livre em vez de empacar */
  if(!hit(s,g.x,ny)&&Math.abs(ny-g.y)>.05){g.y=ny;g.vx*=.6;continue}
  if(!hit(s,nx,g.y)&&Math.abs(nx-g.x)>.05){g.x=nx;g.vy*=.6;continue}
  if(into<0){g.vx=(g.vx-1.4*into*m.x)*.75;g.vy=(g.vy-1.4*into*m.y)*.75}
  break}
}

/* placar da partida: vale para o resumo do fim e para o ranking */
function conta(s,g,perdeu){
 s.stats[g.t].sofrido+=perdeu;const a=s.autor,q=s.stats[a];if(!q)return;
 if(a===g.t){q.amigo+=perdeu;return}
 q.dano+=perdeu;q.vez+=perdeu;q.maior=Math.max(q.maior,q.vez);
 if(a===s.turn&&s.atacou&&!s.acertou){s.acertou=1;q.acertos++}}
const marca=(s,g)=>{if(s.autor>=0)g.por={t:s.autor,turno:s.turns}};
function damage(s,g,n){if(g.dead)return;if(g.escudo&&n>=1){g.escudo=0;n*=.25;s.events.push({e:"escudo",x:g.x,y:g.y})}n=Math.round(n);if(n<=0)return;marca(s,g);conta(s,g,Math.min(g.hp,n));g.hp=Math.max(0,g.hp-n);
 s.events.push({e:"dano",x:g.x,y:g.y,n,t:g.t});
 if(g===s.cur&&(s.state==="play"||s.state==="retreat"))endTurn(s)}
function die(s,g,agua){if(g.dead)return;
 const por=g.por&&g.por.turno===s.turns?g.por.t:-1,antes=s.autor;
 if(g.hp>0){s.autor=por;conta(s,g,g.hp);s.autor=antes}                                        /* caiu na água com vida */
 if(por>=0&&por!==g.t)s.stats[por].quedas++;
 s.log.push({r:s.turns,a:por,t:g.t,nome:g.nome,agua:agua?1:0});
 g.dead=true;g.hp=0;s.events.push({e:"morte",x:g.x,y:g.y,t:g.t,nome:g.nome,agua});
 if(g===s.cur&&(s.state==="play"||s.state==="retreat"))endTurn(s)}
function endTurn(s){if(s.state==="settle"||s.state==="fuga"||s.state==="over")return;s.state="settle";s.settle=0}
const RAIO={raio:34,dano:34,forca:190},PERTO=130,FUGA=7;
/* o raio cai no chão que existir na hora, não no que havia no começo da vez */
function mira_raio(s){let y=Math.max(0,s.raio.y-60);while(y<s.water&&!solid(s,s.raio.x,y))y+=2;if(y<s.water)s.raio.y=y}
const pertoDoRaio=s=>s.geckos.filter(g=>!g.dead&&!g.gel&&Math.hypot(g.x-s.raio.x,g.y-s.raio.y)<PERTO);

function explode(s,x,y,w,dono){
 let sugado=0;
 for(const o of s.objs)if((o.k==="botijao"&&Math.hypot(o.x-x,o.y-y)<w.raio+18||o.k==="tanque"&&Math.hypot(o.x-x,o.y-24-y)<w.raio+30)&&!o.fogo)o.fogo=.3;
 if(!w.molha&&!w.puxa)carve(s,x,y,w.raio);s.events.push({e:"boom",x,y,k:WEAPONS.findIndex(q=>q.id===w.id),n:w.id==="botijao"||w.id==="ratoeira"?w.id:undefined,r:w.raio,m:w.molha?1:undefined});
 if(w.fede){s.fedor.push({id:++s.oid,x:Math.round(x),y:Math.round(y),r:FEDE.raio,ate:s.turns+FEDE.vezes,t:s.turn,tic:FEDE.cada-.5});s.events.push({e:"msg",t:"Que fedor de saruê! Sai de perto!"})}
 const alcance=w.raio+28;
 for(const g of s.geckos){if(g.dead)continue;const dx=g.x-x,dy=g.y-y,d=Math.hypot(dx,dy);if(d>=alcance)continue;
  const k=1-d/alcance,antes=g.hp;marca(s,g);damage(s,g,w.dano*Math.min(1,k*1.6));if(g.id!==dono)sugado+=antes-g.hp;if(w.gela&&g.id!==dono)g.gel=1;
  drop(g);g.vx+=dx/(d||1)*w.forca*(.4+k);g.vy+=dy/(d||1)*w.forca*(.4+k)-Math.abs(w.forca)*.5;g.y-=2}
 const q=w.suga&&s.geckos[dono];if(q&&!q.dead&&sugado>0){q.hp=Math.min(100,q.hp+Math.round(sugado/2));s.events.push({e:"cura",x:q.x,y:q.y,n:Math.round(sugado/2)})}
}

/* fedor do saruê: a cada segundo e meio tira um pouco de quem está dentro da nuvem (no máximo FEDE.max por vez) */
const FEDE={raio:105,vezes:4,cada:1.5,tira:3,max:12};
function stepFedor(s){
 for(const f of s.fedor){if((f.tic+=DT)<FEDE.cada)continue;f.tic=0;
  for(const g of s.geckos){if(g.dead||Math.hypot(g.x-f.x,g.y-f.y)>f.r)continue;
   if(g.fedeVez!==s.turns){g.fedeVez=s.turns;g.fedeu=0}
   const n=Math.min(FEDE.tira,FEDE.max-g.fedeu,g.hp);if(n<=0)continue;g.fedeu+=n;
   const antes=s.autor;s.autor=f.t;marca(s,g);conta(s,g,n);s.autor=antes;g.hp-=n;s.events.push({e:"dano",x:g.x,y:g.y,n,t:g.t,fedor:1})}}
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
 const z=s.zona;
 if(z){if(z.k==="fogo"){if(Math.hypot(p.x-z.x,p.y-z.y)<z.r)p.forte=1}
  else if(z.k==="tornado"){if(Math.abs(p.x-z.x)<38&&Math.abs(p.y-z.y)<z.r){p.vy-=1500*DT;p.vx+=Math.sin(p.age*30)*600*DT}}
  else if(!p.virou&&Math.abs(p.y-z.y)<z.r&&(p.x-z.x)*(p.x+p.vx*DT-z.x)<=0){p.vx=-p.vx;p.virou=1}}
 if(w.anda&&p.chao){ /* galinha correndo */
  p.vy+=G*s.grav*DT;let nx=p.x+p.dir*105*DT,ny=p.y+p.vy*DT;
  if(solid(s,nx,p.y+4)){let sobe=0;while(sobe<16&&solid(s,nx,p.y+4-sobe))sobe+=2;if(sobe<16){p.y-=sobe;ny=p.y}else{nx=p.x;if(p.vy===0){p.vy=-250;ny=p.y+p.vy*DT}}}
  p.x=nx;if(p.vy>=0&&solid(s,p.x,ny+8)){while(solid(s,p.x,p.y+7)&&p.y>0)p.y--;p.vy=0}else p.y=ny;p.vx=p.dir*105;
  if(p.y>s.water)return{agua:true};
  if(p.x<-50||p.x>s.W+50)return{fora:true};
  return p.fuse<=0||s.geckos.some(g=>!g.dead&&!(g.id===p.dono&&p.age<1.2)&&Math.hypot(g.x-p.x,g.y-p.y)<R+12)?{boom:true}:null}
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
   if(w.anda&&solid(s,nx,ny)){p.chao=true;p.dir=p.vx<0?-1:1;p.vx=p.vy=0;while(solid(s,p.x,p.y+7)&&p.y>0)p.y--;break}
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
function ataque(s){s.atacou=1;s.stats[s.turn].tiros++}
function spend(s){const a=s.teams[s.turn].ammo;if(a[s.weapon]<99)a[s.weapon]--}
function fire(s,ang,pow){
 const w=WEAPONS[s.weapon],g=s.cur;
 if(w.kind==="lingua")return linguar(s,ang);
 if(g.lingua){if(s.state==="play")s.events.push({e:"msg",t:"Solte a língua primeiro"});return false}
 if(s.state!=="play"||w.kind==="ceu"||w.kind==="tele"||w.kind==="obra"||w.kind==="cipo"||w.kind==="troca"||!(s.teams[s.turn].ammo[s.weapon]>0)||!isFinite(ang)||!isFinite(pow))return false;
 if(w.espera&&s.turns<=s.teams.length*w.espera){s.events.push({e:"msg",t:"O especial libera depois de "+w.espera+" rodadas"});return false}
 if(w.kind==="item"){if(s.dupla)return false;spend(s);s.dupla=1;s.weapon=0;s.events.push({e:"msg",t:"Dose dupla: agora escolha a arma"});s.events.push({e:"cura",x:g.x,y:g.y,n:0});return true}
 if(w.kind==="escudo"){spend(s);g.escudo=1;s.events.push({e:"escudo",x:g.x,y:g.y});endTurn(s);return true}
 if(w.kind==="mina"){spend(s);novoObj(s,"ratoeira",g.x,g.y,{dono:g.id});s.events.push({e:"pulo"});endTurn(s);return true}
 if(w.kind==="tremor"){spend(s);ataque(s);s.events.push({e:"tremor"});for(const o of s.geckos)if(!o.dead&&o.t!==g.t){damage(s,o,w.dano);drop(o);o.vx+=(s.rand()-.5)*380;o.vy-=170+s.rand()*180;o.y-=3}
  for(const o of s.objs)if(o.k==="botijao"&&s.rand()<.3)o.fogo=.4;s.events.push({e:"tiro",w:w.id});endTurn(s);return true}
 if(w.kind==="cava"){if(!isFinite(ang))return false;spend(s);s.weapon=0;for(let d=12;d<=180;d+=10){carve(s,g.x+Math.cos(ang)*d,g.y+Math.sin(ang)*d,18);s.events[s.events.length-1].liso=1}s.events.push({e:"tiro",w:w.id});return true}
 if(w.kind==="rabo"&&g.semRabo){s.events.push({e:"msg",t:"O rabo ainda não cresceu!"});return false}
 pow=clamp(pow,.05,1);const dx=Math.cos(ang),dy=Math.sin(ang);g.face=dx<0?-1:1;spend(s);
 if(["proj","melee","rabo"].includes(w.kind))ataque(s);
 if(w.kind==="cura"){g.hp=Math.min(100,g.hp+35);s.events.push({e:"cura",x:g.x,y:g.y});s.events.push({e:"tiro",w:w.id});endTurn(s);return true}
 s.state="retreat";s.retreat=5;
 if(w.kind==="melee"){s.events.push({e:"lingua",x:g.x,y:g.y,x2:g.x+dx*80,y2:g.y+dy*80});
  for(const o of s.geckos){if(o===g||o.dead)continue;for(let d=8;d<=80;d+=6)if(Math.hypot(o.x-g.x-dx*d,o.y-g.y-dy*d)<R+8){damage(s,o,w.dano);drop(o);o.vx=dx*330;o.vy=dy*330-190;o.y-=3;break}}}
 else if(w.kind==="rabo"){g.semRabo=3;s.shots.push(mkShot(s,s.weapon,g.x,g.y,0,-60,"rabo"));
  drop(g);g.vx=dx*300;g.vy=dy*300-90;g.y-=4;g.grab=true;s.events.push({e:"fala",g:g.id,t:"Perdi foi o rabo!"})}
 else{s.shots.push(launch(s,s.weapon,ang,pow));if(s.dupla){s.dupla=0;s.fila={w:s.weapon,ang,pow,t:.45}}}
 s.events.push({e:"tiro",w:w.id});
 return true;
}
function target(s,x,y){
 const w=WEAPONS[s.weapon],g=s.cur;
 if(s.state!=="play"||!(s.teams[s.turn].ammo[s.weapon]>0)||!isFinite(x)||!isFinite(y))return false;
 if(w.kind==="lingua")return linguar(s,Math.atan2(y-g.y,x-g.x));
 if(g.lingua){s.events.push({e:"msg",t:"Solte a língua primeiro"});return false}
 if(w.kind==="cipo"){const a=Math.atan2(y-g.y,x-g.x),dx=Math.cos(a),dy=Math.sin(a);let d=R+4;while(d<560&&!solid(s,g.x+dx*d,g.y+dy*d))d+=3;
  if(d>=560){s.events.push({e:"msg",t:"O cipó não alcançou"});return false}
  while(d>0&&hit(s,g.x+dx*d,g.y+dy*d))d-=2;if(d<12)return false;spend(s);s.weapon=0;
  s.events.push({e:"cipo",x:g.x,y:g.y,x2:g.x+dx*d,y2:g.y+dy*d});g.x+=dx*d;g.y+=dy*d;g.vx=g.vy=0;const n=normal(s,g.x,g.y);
  if(n){g.on=true;g.n=n;g.sense=0}else{drop(g);g.grab=true}g.face=dx<0?-1:1;return true}
 if(w.kind==="troca"){let o=null,m=70;for(const q of s.geckos){const d=Math.hypot(q.x-x,q.y-y);if(q!==g&&!q.dead&&d<m){m=d;o=q}}
  if(!o){s.events.push({e:"msg",t:"Toque em uma lagartixa"});return false}
  spend(s);const a=g.x,b=g.y;g.x=o.x;g.y=o.y;o.x=a;o.y=b;for(const q of[g,o]){q.vx=q.vy=0;drop(q);q.grab=true}s.events.push({e:"tiro",w:"sumico"});endTurn(s);return true}
 if(w.kind==="ceu"){spend(s);ataque(s);s.state="retreat";s.retreat=5;
  const n=w.chuva||1;for(let k=0;k<n;k++){const px=clamp(x+(k-(n-1)/2)*48,0,s.W);
   /* na caverna o que "cai do céu" sai logo abaixo do teto */
   let y0=Math.min(y,s.water-20);while(y0>0&&!solid(s,px,y0))y0-=4;if(y0>0){while(y0<y&&solid(s,px,y0))y0+=4}
   const teto=(s.map==="caverna"||s.formato==="caverna")&&y0>0?y0+12:-60,vx=w.diag?170:0;s.shots.push(mkShot(s,s.weapon,clamp(px-(w.diag?130+k*20:0),0,s.W),teto-(k%3)*(teto<0?30:0)-(w.diag&&teto<0?k*90:0),vx,n>1?180:260))}
  s.events.push({e:"tiro",w:w.id});return true}
 if(w.kind==="obra"){const a=x-55,b=y-9;if(a<10||a+110>s.W-10||y<30||y>s.water-20||s.geckos.some(o=>!o.dead&&o.x>a-R&&o.x<a+110+R&&o.y>b-R&&o.y<b+18+R)){s.events.push({e:"msg",t:"Ali não dá para construir!"});return false}
  spend(s);rect(s,a,b,110,18);s.events.push({e:"build",x:a|0,y:b|0,w:110,h:18});s.events.push({e:"tiro",w:w.id});endTurn(s);return true}
 if(w.kind==="tele"){if(x<15||x>s.W-15||y<15||y>s.water-15||hit(s,x,y)){s.events.push({e:"msg",t:"Ali não cabe!"});return false}
  spend(s);g.x=x;g.y=y;g.vx=g.vy=0;drop(g);g.grab=true;s.events.push({e:"tiro",w:w.id});endTurn(s);return true}
 return false;
}
const canMove=s=>(s.state==="play"||s.state==="retreat")&&!s.cur.dead;
/* na fuga do raio, pula quem estiver perto e for do bando t */
function jump(s,t){
 if(s.state==="fuga"){let ok=false;for(const id of s.fugaIds){const g=s.geckos[id];if(g.t===t&&!g.dead&&g.on){salta(s,g);ok=true}}return ok}
 const g=s.cur;if(!canMove(s))return false;if(g.lingua)return solta(s,g,true);if(!g.on)return false;return salta(s,g)}
function salta(s,g){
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
function stepGecko(s,g,input,livre){
 if(g.dead)return;
 const meu=livre||(g===s.cur&&canMove(s));
 if(g.lingua&&!meu)solta(s,g);                                              /* acabou a vez: a língua solta */
 if(g.lingua)stepLingua(s,g,input);
 else if(g.on){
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
 if(!g.on&&!g.lingua){
  g.vy+=G*s.grav*DT;
  const n=Math.ceil(Math.hypot(g.vx,g.vy)*DT/2)||1;
  for(let i=0;i<n;i++){
   const nx=g.x+g.vx*DT/n,ny=g.y+g.vy*DT/n;
   if(!hit(s,nx,ny)){g.x=nx;g.y=ny;continue}
   const m=normal(s,g.x,g.y)||normal(s,nx,ny)||{x:0,y:-1},v=Math.hypot(g.vx,g.vy),into=g.vx*m.x+g.vy*m.y;
   const lim=g.solto?LING.queda:400;if(v>lim)damage(s,g,(v-lim)/8);
   if(into<0&&(isFloor(m)||(g.grab&&g.stamina>0))){g.on=true;g.n=m;g.vx=g.vy=0;g.grab=false;g.solto=0}
   else{if(into<0){g.vx-=1.3*into*m.x;g.vy-=1.3*into*m.y}g.vx*=.7;g.vy*=.7;
    if(Math.hypot(g.vx,g.vy)<40){g.on=true;g.n=m;g.vx=g.vy=0;g.grab=false;g.solto=0}
    else{const px=g.x+m.x,py=g.y+m.y;if(!hit(s,px,py)){g.x=px;g.y=py}}}
   break;
  }
 }
 if(g.y>s.water-4||g.x<-20||g.x>s.W+20)die(s,g,true);else if(g.hp<=0)die(s,g,false);
}

/* um passo fixo de 1/60 s */
function step(s,input,fugas){
 if(s.state==="over")return;
 if(s.state==="fuga"){s.fuga-=DT;if(s.fuga<=0){s.fuga=0;s.state="settle";s.settle=1}}
 if(s.state==="play"){s.timer-=DT;if(s.timer<=0)endTurn(s)}
 else if(s.state==="retreat"){s.retreat-=DT;if(s.retreat<=0)endTurn(s)}
 for(let i=s.shots.length-1;i>=0;i--){const p=s.shots[i],r=shotStep(s,p);if(!r)continue;s.shots.splice(i,1);
  const w=WEAPONS[p.w];
  if(r.agua)s.events.push({e:"splash",x:p.x,y:s.water});
  if(r.boom){explode(s,p.x,p.y,p.forte?Object.assign({},w,{dano:w.dano*1.5}):w,p.dono);
   if(w.frag&&!p.filho)for(let k=0;k<w.frag;k++){const q=mkShot(s,p.w,p.x,p.y-10,(k-(w.frag-1)/2)*90+s.rand()*30,-200-s.rand()*90);q.filho=true;q.dono=-1;s.shots.push(q)}}
 }
 if(s.fila&&(s.fila.t-=DT)<=0){const q=s.fila;s.fila=null;if(!s.cur.dead){s.shots.push(launch(s,q.w,q.ang,q.pow));s.events.push({e:"tiro",w:WEAPONS[q.w].id})}}
 for(const g of s.geckos){
  if(s.state!=="fuga"||!s.fugaIds.includes(g.id)){stepGecko(s,g,s.state==="fuga"?null:input);continue}
  let i=fugas&&fugas[g.t];
  if(s.teams[g.t].bot){i=null;const d=g.x-s.raio.x;if(Math.abs(d)<PERTO&&g.y<s.water-70)i={x:d<0?-1:1,y:0}}
  stepGecko(s,g,i,true)}
 stepObjs(s);stepFedor(s);
 if(s.state!=="settle"&&s.teams.filter((_,t)=>alive(s,t).length).length<2){s.state="settle";s.settle=0;s.raio=null;s.fugaIds=[];s.fila=null}
 if(s.state==="settle"){s.settle+=DT;
  const busy=s.shots.length||s.fila||s.objs.some(o=>o.fogo>0||(o.k!=="caixa"&&o.vy))||s.geckos.some(g=>!g.dead&&!g.on);
  if(s.raio&&!s.raio.caiu&&s.settle>.7&&!busy&&!s.fugaIds.length){mira_raio(s);const perto=pertoDoRaio(s);
   if(perto.length){s.state="fuga";s.fuga=FUGA;s.fugaIds=perto.map(g=>g.id);for(const g of perto){g.stamina=Math.max(g.stamina,40);g.sense=0}
    s.events.push({e:"msg",t:"O raio vem aí! Quem está perto, corre!"});s.events.push({e:"fuga"});return}}
  if(s.raio&&!s.raio.caiu&&s.settle>.7&&(!busy||s.settle>8)){mira_raio(s);s.raio.caiu=true;s.events.push({e:"raio",x:s.raio.x,y:s.raio.y});s.autor=-1;explode(s,s.raio.x,s.raio.y,RAIO)}
  if((s.settle>1.6&&!busy&&!(s.raio&&!s.raio.caiu))||s.settle>10){if(s.settle>10){s.shots.length=0;for(const g of s.geckos)if(!g.dead&&!g.on){g.on=true;g.vx=g.vy=0}}nextTurn(s)}}
}

/* inteligência artificial: só usa os mesmos comandos, física e munições dos humanos. level 1..3
   A vez do robô tem até quatro partes: andar (andar, pular, escalar), mirar, agir e fugir para a cobertura. */
/* jeito de cada personagem: distância preferida, apego à cobertura, gosto por pular, vida em que se cura,
   chance de usar escudo e armas favoritas (pontos a mais na escolha) */
const PERSONAS=[
 {id:"zuleica",dist:520,cob:1.4,pulo:.6,vida:50,tampa:.5,armas:{2:12,10:9},
  anda:["Deixa eu achar meu ângulo","Com licença, meu bem"],cobre:["Daqui ninguém estraga meu laço"],cura:["Pausa pro cafezinho, amor"],escudo:["No meu rosto, não!"],foge:["Fui, antes que despenteie"]},
 {id:"tonho",dist:130,cob:.3,pulo:.8,vida:28,tampa:.15,armas:{3:12,1:4},
  anda:["Chega mais, que eu vou aí!","Vou resolver de perto"],cobre:["Só tô tomando fôlego"],cura:["Um gole e volto pra briga"],escudo:["Pode vir quente!"],foge:["Recuar não, reposicionar!"]},
 {id:"pipoca",dist:300,cob:.7,pulo:2.2,vida:35,tampa:.25,armas:{1:9,17:9},
  anda:["Pula, pula, pula!","Não consigo ficar parada!"],cobre:["Esconde-esconde!"],cura:["Café! Agora eu voo!"],escudo:["Tô de panela, ó!"],foge:["Pernas pra que te quero!"]},
 {id:"gertrudes",dist:430,cob:1.8,pulo:.3,vida:68,tampa:1,armas:{0:5,21:6},
  anda:["Devagar que eu não sou menina","Licença que a velha vai passar"],cobre:["Vou ficar aqui, no sossego"],cura:["Primeiro o café, depois a guerra"],escudo:["Tampa da panela nunca falha"],foge:["Deixa eu sair desse sereno"]},
 {id:"biju",dist:320,cob:.6,pulo:1.3,vida:35,tampa:.3,armas:{4:10,10:8,30:10,21:6},alto:1,
  anda:["Olha a estrela passando","Quero plateia!"],cobre:["Camarim, só um instante"],cura:["Retoque de cafeína"],escudo:["Brilho blindado!"],foge:["Saída triunfal!"]},
 {id:"osvaldo",dist:600,cob:2.2,pulo:.8,vida:56,tampa:.8,armas:{11:10,1:5},
  anda:["Vou só ali, ninguém repara","Se perguntarem, não me viu"],cobre:["Aqui tá bom. Bem longe."],cura:["Café pra criar coragem"],escudo:["Seguro morreu de velho"],foge:["Eu nem estava aqui!"]}];
const persona=g=>{const i=NOMES.indexOf(g.nome);return PERSONAS[i>=0&&i<6?i:g.id%6]};
/* os três níveis */
/* "gancho": chance de o robô pensar em usar a língua nesta vez */
const NIVEL=[null,
 {anda:.45,tempo:50, gancho:.12,armas:[0,1],                    angulos:13,forcas:7,refina:0,erro:1.3, peso:0,  foge:0, ruido:40},
 {anda:.9, tempo:120,gancho:.55,armas:[0,1,2,10,18],            angulos:19,forcas:8,refina:3,erro:.42, peso:.6, foge:.45,ruido:8},
 {anda:1,  tempo:170,gancho:.9,armas:[0,1,2,3,4,10,11,18,21,30],angulos:24,forcas:9,refina:6,erro:.05, peso:1,  foge:1,  ruido:0}];

/* caixa de areia: copia a lagartixa e roda a mesma física, sem encostar na partida */
function ensaio(s,g0){
 const g=Object.assign({},g0,{n:Object.assign({},g0.n)});
 const b={W:s.W,mask:s.mask,water:s.water,grav:s.grav,events:[],cur:g,state:"play",turn:s.turn,turns:s.turns,autor:-1,atacou:0,acertou:0,log:[],stats:s.teams.map(()=>({sofrido:0,amigo:0,dano:0,quedas:0,vez:0,maior:0,acertos:0})),geckos:[g]};
 return{b,g};
}
const perigoEm=(s,x,y)=>s.objs.some(o=>o.k==="ratoeira"&&Math.hypot(o.x-x,o.y-y)<R*3+4);
/* um movimento é {x,y,n,pulo}: segura a direção por n quadros e, se pulo>=0, pula naquele quadro */
const comandoDe=(m,f)=>f<m.n?{x:m.x,y:m.y}:{x:0,y:0};
function* caminhos(s,me,tempo){
 const achados=[],vale=(g,m,total,rastro)=>{if(g.dead||g.hp<me.hp||!g.on||!isFloor(g.n)||Math.hypot(g.x-me.x,g.y-me.y)<18)return;
  achados.push({x:g.x,y:g.y,n:g.n,m:Object.assign({total},m),rastro})};
 const marcas=[20,45,80,120,170].filter(k=>k<=tempo);
 for(const[x,y]of[[1,0],[-1,0],[1,-1],[-1,-1]]){const{b,g}=ensaio(s,me),rastro=[];
  for(let f=0;f<=marcas[marcas.length-1];f++){
   if(marcas.includes(f))vale(g,{x,y,n:f,pulo:-1},f,rastro.slice());
   stepGecko(b,g,{x,y});if(g.dead||g.hp<me.hp||perigoEm(s,g.x,g.y))break;
   if(f%8===0)rastro.push([g.x,g.y]);if(f%20===19)yield;}
 }
 if(tempo<80)return achados;
 for(const x of[1,-1])for(const y of[0,-1])for(const n of[24,60,100]){const{b,g}=ensaio(s,me),rastro=[],m={x,y,n,pulo:8};
  for(let f=0;f<230;f++){
   if(f===m.pulo)jump(b);
   stepGecko(b,g,comandoDe(m,f));if(g.dead||g.hp<me.hp||perigoEm(s,g.x,g.y))break;
   if(f%8===0)rastro.push([g.x,g.y]);
   if(f>Math.max(n,m.pulo+12)&&g.on){vale(g,m,f+1,rastro);break}
   if(f%20===19)yield;}
 }
 return achados;
}
/* lugares que dá para alcançar com a língua: ensaia vários ângulos, embalos e momentos de soltar */
const ANGULOS_LINGUA=[-.3,-.65,-1,-1.35,-1.8,-2.15,-2.5,-2.85],SOLTAS=[24,42,66,96];
function* linguadas(s,me){
 const achados=[];let passos=0;
 for(const ang of ANGULOS_LINGUA){const p=alvoLingua(s,me,ang);if(!p||p.d<70)continue;
  for(const x of[1,-1]){const base=ensaio(s,me),rastro=[];prende(base.g,p);let f=0,vivo=true;
   for(const k of SOLTAS){
    for(;vivo&&f<k&&base.g.lingua;f++){stepGecko(base.b,base.g,{x,y:0});vivo=!base.g.dead&&base.g.hp>=me.hp&&!perigoEm(s,base.g.x,base.g.y);if(f%8===0)rastro.push([base.g.x,base.g.y]);if(++passos%20===0)yield}
    if(!vivo||!base.g.lingua)break;
    const{b,g}=ensaio(s,base.g),r2=rastro.slice();g.lingua=Object.assign({},base.g.lingua);solta(b,g,true);
    for(let q=k;q<k+200;q++){stepGecko(b,g,{x:0,y:0});if(g.dead||g.hp<me.hp||perigoEm(s,g.x,g.y))break;if(q%8===0)r2.push([g.x,g.y]);if(++passos%20===0)yield;
     if(g.on){if(isFloor(g.n)&&Math.hypot(g.x-me.x,g.y-me.y)>60)achados.push({x:g.x,y:g.y,n:g.n,rastro:r2,m:{total:q+2,x:0,y:0,n:0,pulo:-1,gancho:{ang,x,solta:k}}});break}}
   }
  }
 }
 return achados;
}
/* dá para ver em linha reta? (quem não me vê, não me acerta fácil) */
function visada(s,x,y,a,b){const d=Math.hypot(a-x,b-y),n=d/9|0;for(let i=2;i<n-1;i++)if(solid(s,x+(a-x)*i/n,y+(b-y)*i/n))return false;return true}
function notaLugar(s,me,x,y,foes,P,N){
 let perto=1e9,vistos=0;for(const f of foes){perto=Math.min(perto,Math.hypot(f.x-x,f.y-y));if(visada(s,x,y-4,f.x,f.y-4))vistos++}
 let n=foes.length?-Math.abs(perto-P.dist)/14*N.peso:0;
 n-=vistos*13*P.cob*N.peso;
 for(let d=R+6;d<170;d+=8)if(solid(s,x,y-d)){n+=7*P.cob*N.peso;break}            /* telhado: protege de chinelo, urubu e raio */
 for(const k of[-34,34]){let chao=false;for(let d=0;d<110&&y+d<s.water;d+=6)if(solid(s,x+k,y+d)){chao=true;break}if(!chao)n-=16*(N.peso+.2)}  /* beirada */
 if(y>s.water-90)n-=22*(N.peso+.2);
 if(P.alto)n+=(s.water-y)/45*N.peso;
 for(const g of s.geckos)if(!g.dead&&g!==me&&g.t===me.t&&Math.hypot(g.x-x,g.y-y)<75)n-=12;
 if(perigoEm(s,x,y))n-=1000;
 for(const f of s.fedor)if(Math.hypot(f.x-x,f.y-y)<f.r)n-=40;
 if(s.raio&&!s.raio.caiu&&Math.hypot(s.raio.x-x,s.raio.y-y)<PERTO)n-=45;
 if(s.objs.some(o=>o.k==="caixa"&&Math.hypot(o.x-x,o.y-y)<28))n+=18;
 return n+s.rand()*N.ruido;
}
/* busca de tiro a partir de um ponto. Simulações secas; a lagartixa só "está lá" durante cada conta. */
function* busca(s,me,de,armas,angulos,forcas,refina,N,P,pressa){
 const level=s.teams[s.turn].bot,ammo=s.teams[s.turn].ammo;
 const foes=s.geckos.filter(g=>!g.dead&&g.t!==me.t),friends=s.geckos.filter(g=>!g.dead&&g.t===me.t&&g!==me);
 let best=null,bs=-1e9;const tops=[];
 const testa=(w,ang,pow)=>{
  const W_=WEAPONS[w],x0=me.x,y0=me.y,vento=s.wind;me.x=de.x;me.y=de.y;if(level===1)s.wind=0;
  const p=launch(s,w,ang,pow);let r=null;for(let i=0;i<300&&!r;i++)r=shotStep(s,p,true);
  me.x=x0;me.y=y0;s.wind=vento;
  if(!r||!r.boom)return;
  let sc=0,perto_=1e9;
  for(const f of foes){const d=Math.hypot(f.x-p.x,f.y-p.y),reach=W_.raio+28;perto_=Math.min(perto_,d);if(d<reach){const tira=W_.dano*Math.min(1,(1-d/reach)*1.6);sc+=Math.min(f.hp,tira)+(level===3&&f.hp<=tira?35:0);
    if(level===3){const lado=f.x<p.x?-1:1;let chao=false;for(let k=0;k<200&&f.y+k<s.water;k+=8)if(solid(s,f.x+lado*55,f.y+k)){chao=true;break}if(!chao)sc+=14}}}
  if(W_.fede){for(const f of foes)if(Math.hypot(f.x-p.x,f.y-p.y)<FEDE.raio)sc+=Math.min(f.hp,22);for(const f of friends)if(Math.hypot(f.x-p.x,f.y-p.y)<FEDE.raio+15)sc-=80;if(Math.hypot(de.x-p.x,de.y-p.y)<FEDE.raio+15)sc-=80}
  sc-=perto_/20;
  for(const f of friends)if(Math.hypot(f.x-p.x,f.y-p.y)<W_.raio+34)sc-=200;
  if(Math.hypot(de.x-p.x,de.y-p.y)<W_.raio+34)sc-=200;
  if(ammo[w]<99)sc-=12;
  if(level>1&&W_.id!=="pimenta")sc+=(P.armas[w]||0)*(perto_<W_.raio+28?1:0);
  const q={w,ang,pow,sc,px:p.x,py:p.y,raio:W_.raio};
  q.mata=foes.some(f=>{const d=Math.hypot(f.x-p.x,f.y-p.y),reach=W_.raio+28;return d<reach&&f.hp<=W_.dano*Math.min(1,(1-d/reach)*1.6)});
  if(sc>bs){bs=sc;best=q}
  if(refina){tops.push(q);tops.sort((a,b)=>b.sc-a.sc);if(tops.length>refina)tops.pop()}
 };
 fora:{
  for(const w of armas){if(!(ammo[w]>0))continue;const W_=WEAPONS[w];if(W_.espera&&s.turns<=s.teams.length*W_.espera)continue;
   for(let a=0;a<angulos;a++){const ang=-Math.PI*1.2*(a/(angulos-1))+Math.PI*.1;
    for(let k=0;k<forcas;k++){testa(w,ang,.15+.85*k/(forcas-1));
     if(best&&pressa.ja)break fora;yield;}}}
  /* afina em volta das melhores jogadas */
  for(const t of tops.slice())for(const da of[-.06,-.03,0,.03,.06])for(const dp of[-.04,0,.04]){if(!da&&!dp)continue;testa(t.w,t.ang+da,clamp(t.pow+dp,.1,1));if(pressa.ja)break fora;yield}
 }
 return{best,bs};
}
/* a conta é um gerador: devolve o controle várias vezes, para quem chama dividir em fatias.
   "pressa" manda ficar com a melhor jogada achada até ali. */
function* pensa(s,pressa){
 pressa=pressa||{ja:false};
 const me=s.cur,level=s.teams[s.turn].bot||1,ammo=s.teams[s.turn].ammo,N=NIVEL[level],P=persona(me);
 const foes=s.geckos.filter(g=>!g.dead&&g.t!==me.t);
 const fala=(tipo,chance)=>s.rand()<chance?P[tipo][s.rand()*P[tipo].length|0]:undefined;
 /* 1. para onde ir */
 let lugares=[],aqui={x:me.x,y:me.y,m:null};
 if(!pressa.ja&&me.on&&s.rand()<N.anda){
  const g=caminhos(s,me,Math.round(N.tempo*(.8+.2*Math.min(1.5,P.pulo))));let r;
  while(!(r=g.next()).done){if(pressa.ja)break;yield}
  if(r.done)for(const c of r.value){c.nota=notaLugar(s,me,c.x,c.y,foes,P,N)+(c.m.pulo>=0?(P.pulo-1)*10:0);lugares.push(c);yield}
 }
 /* língua-gancho: conta como mais um jeito de chegar a um lugar, com um desconto para não gastar à toa */
 let voo=null;
 if(!pressa.ja&&me.on&&ammo[GANCHO]>0&&!s.lingou&&s.rand()<N.gancho){
  const g=linguadas(s,me);let r;while(!(r=g.next()).done){if(pressa.ja)break;yield}
  if(r.done)for(const c of r.value){c.nota=notaLugar(s,me,c.x,c.y,foes,P,N)+(P.pulo-1)*6-6;if(!voo||c.nota>voo.nota)voo=c;yield}
  if(voo)lugares.push(voo);
 }
 aqui.nota=notaLugar(s,me,me.x,me.y,foes,P,N)+(level===1?0:P.id==="gertrudes"?4:-3);
 lugares.sort((a,b)=>b.nota-a.nota);
 let de=aqui,abrigo=lugares[0]&&lugares[0].nota>aqui.nota?lugares[0]:aqui;
 if(level===1){if(lugares.length)de=lugares[s.rand()*lugares.length|0]}
 else if(lugares.length){
  /* os três melhores lugares (e ficar) passam por um teste rápido de tiro */
  const cand=[aqui];if(voo&&Math.hypot(voo.x-me.x,voo.y-me.y)>40)cand.push(voo);for(const c of lugares){if(cand.length>3)break;if(cand.every(o=>Math.hypot(o.x-c.x,o.y-c.y)>40))cand.push(c)}
  let melhor=-1e9;
  for(const c of cand){if(pressa.ja)break;const r=yield*busca(s,me,c,[0],11,5,0,N,P,pressa);const n=c.nota+clamp(r.bs,-20,70)*(P.id==="tonho"?1.4:1);if(n>melhor){melhor=n;de=c}}
 }
 /* 2. o que fazer lá */
 let plano=null;
 const colado=foes.find(f=>Math.hypot(f.x-de.x,f.y-de.y)<72);
 if(colado)plano={w:5,ang:Math.atan2(colado.y-de.y,colado.x-de.x),pow:1,sc:30,px:colado.x,py:colado.y,raio:0};
 else{
  const armas=N.armas.slice();if(level>1)for(const k in P.armas){const w=WEAPONS[k];if(w.kind==="proj"&&!armas.includes(+k)&&(level===3||P.armas[k]>8))armas.push(+k)}
  const r=yield*busca(s,me,de,armas,N.angulos,N.forcas,N.refina,N,P,pressa);plano=r.best;
 }
 const bs=plano?plano.sc:-1e9;
 /* 3. café e tampa de panela valem mais que um tiro ruim; as duas passam a vez, então vão para o abrigo */
 const semVista=!foes.some(f=>visada(s,abrigo.x,abrigo.y-4,f.x,f.y-4));
 let defesa=0;
 const mata=!!(plano&&plano.mata),apuro=level===3&&me.hp<=25;
 if(ammo[16]>0&&!mata&&me.hp<(level===1?25:level===2?P.vida-8:P.vida)&&bs<(apuro?90:level===3?58:38)&&(level>1||s.rand()<.35))defesa=16;
 else if(level>1&&ammo[24]>0&&!mata&&!me.escudo&&me.hp<62&&bs<(level===3?40:25)&&!semVista&&s.rand()<P.tampa*(level===3?1:.5))defesa=24;
 if(defesa){plano={w:defesa,ang:0,pow:1};de=abrigo}
 else if(bs<8&&foes.length){const f=foes[s.rand()*foes.length|0];
  if(ammo[9]>0&&level>1&&s.rand()<.5)plano={w:9,tx:f.x,ty:f.y};
  else if(ammo[7]>0)plano={w:7,tx:f.x+(s.rand()-.5)*(level===3?20:90),ty:f.y}}
 if(!plano)plano={w:0,ang:-Math.PI/4,pow:.6};
 const fim={w:plano.w};
 if(plano.tx!==undefined){fim.tx=plano.tx;fim.ty=plano.ty}
 else{const erro=N.erro;fim.ang=plano.ang+(defesa||plano.w===5?0:(s.rand()-.5)*.3*erro);fim.pow=defesa?1:clamp(plano.pow+(s.rand()-.5)*.24*erro,.1,1)}
 if(de.m)fim.anda=de.m;
 fim.fala=de.m&&de.m.gancho?fala("anda",.3)||(s.rand()<.6?"Olha a língua!":undefined):defesa?fala(defesa===16?"cura":"escudo",.9):de.m?fala(de===abrigo&&semVista?"cobre":"anda",.5):undefined;
 if(level===3&&!defesa&&bs>=55&&ammo[23]>0&&WEAPONS[fim.w].kind==="proj")fim.antes=23;
 /* 4. depois do tiro há 5 s: corre para a cobertura, longe de onde a bomba vai cair */
 if(!defesa&&!pressa.ja&&plano.tx===undefined&&s.rand()<N.foge){
  const eu=Object.assign({},me,{x:de.x,y:de.y,on:true,sense:0,n:de.n||me.n}),g=caminhos(s,eu,110);let r;
  while(!(r=g.next()).done){if(pressa.ja)break;yield}
  if(r.done){const x0=me.x,y0=me.y;let melhor=notaLugar(s,me,de.x,de.y,foes,P,N)+4,m=null;
   for(const c of r.value){const rr=(plano.raio||0)+55;if(c.m.total>200||Math.hypot(c.x-plano.px,c.y-plano.py)<rr||c.rastro.some(([x,y])=>Math.hypot(x-plano.px,y-plano.py)<rr))continue;
    const n=notaLugar(s,me,c.x,c.y,foes,P,N);if(n>melhor){melhor=n;m=c.m}yield}
   if(m){fim.foge=m;fim.falaFoge=fala("foge",.3)}}
 }
 return fim;
}
function botPlan(s){const g=pensa(s);let r;do r=g.next();while(!r.done);return r.value}
/* planejador em fatias: passo(ms) pensa por até "ms" milissegundos e devolve a jogada quando terminar (ou null) */
const relogioMs=typeof performance!=="undefined"?()=>performance.now():()=>Date.now();
function botPensa(s){const pressa={ja:false},g=pensa(s,pressa);let plano=null;
 return{get plano(){return plano},apressa(){pressa.ja=true},
  passo(ms){if(plano)return plano;const fim=relogioMs()+ms;do{const r=g.next();if(r.done)return plano=r.value}while(relogioMs()<fim);return null}}}
function botAct(s,p){if(p.antes&&selectWeapon(s,p.antes))fire(s,0,1);if(!selectWeapon(s,p.w))return false;return p.tx!==undefined?target(s,p.tx,p.ty):fire(s,p.ang,p.pow)}
/* executa o plano quadro a quadro. Chame antes de cada step(); devolve o comando de andar daquele quadro,
   "mira" no quadro em que começa a mirar e "fim" quando a vez do robô acabou. */
function botExec(s,plano){
 const vez=s.turns,g=s.cur;let parte=plano.anda?"anda":"arma",f=0;
 const diz=t=>t&&s.events.push({e:"fala",g:g.id,t,b:1});
 diz(plano.fala);
 return{get parte(){return parte},passo(){
  const r={input:null};
  if(s.turns!==vez||g.dead||(s.state!=="play"&&s.state!=="retreat")){r.fim=true;return r}
  if(parte==="anda"){const m=plano.anda,l=m.gancho;
   if(l){if(f===0){if(!selectWeapon(s,GANCHO)||!linguar(s,l.ang)){parte="arma";return r}}
    if(f===l.solta&&g.lingua)solta(s,g,true);r.input={x:f<l.solta?l.x:0,y:0}}
   else{if(f===m.pulo)jump(s);r.input=comandoDe(m,f)}
   if(++f>=m.total){parte="arma";f=0}}
  else if(parte==="arma"){
   if(f===0){selectWeapon(s,plano.w);if(plano.ang!==undefined&&!["cura","escudo"].includes(WEAPONS[plano.w].kind))r.mira={ang:plano.ang,pow:plano.pow}}
   if(++f>=54){r.atirou=true;if(!botAct(s,plano))endTurn(s);parte="foge";f=-24;if(!plano.foge||s.state!=="retreat")r.fim=true}
  }else{const m=plano.foge;if(f===0)diz(plano.falaFoge);if(f>=0){if(f===m.pulo)jump(s);r.input=comandoDe(m,f)}if(++f>=m.total)r.fim=true}
  return r}};
}

/* loja: c = cabeça, r = rosto, n = pescoço, t = costas, p = pele, f = rastro do tiro */
const LOJA={c:"bone:Boné:150 boneverde:Boné Virado:150 flor:Flor no Cabelo:200 laco:Laço:200 bandana:Bandana:220 palha:Chapéu de Palha:250 boina:Boina:250 festa:Chapéu de Festa:250 natal:Gorro de Natal:300 balde:Balde na Cabeça:300 chef:Chef de Cozinha:400 fone:Fone de Ouvido:400 obra:Capacete de Obra:400 capacete:Capacete:450 abacaxi:Abacaxi:550 antena:Antenas de ET:600 sombrero:Sombreiro:600 cangaco:Chapéu de Cangaço:700 bruxa:Chapéu de Bruxa:700 pirata:Chapéu de Pirata:800 viking:Elmo Viking:850 cartola:Cartola:900 diabinho:Chifrinhos:900 aureola:Auréola:1200 coroa:Coroa:2000",
 r:"oculos:Óculos Escuros:300 bigode:Bigodão:250 nariz:Nariz de Palhaço:200 redondo:Óculos Redondo:250 chupeta:Chupeta:250 tapaolho:Tapa-olho:350 coracao:Óculos de Coração:400 monoculo:Monóculo:450 barba:Barba:500 trid:Óculos 3D:500 mascara:Máscara de Carnaval:600 heroi:Máscara de Herói:700",
 n:"lenco:Lenço Junino:200 gravata:Gravata:250 borboleta:Gravata Borboleta:250 apito:Apito:300 cachecol:Cachecol:350 havai:Colar de Flores:450 medalha:Medalha:800 corrente:Correntão:1000",
 t:"mochila:Mochila:350 capa:Capa Vermelha:700 capaazul:Capa Azul:700 casco:Casco de Tartaruga:800 prancha:Prancha:800 morcego:Asas de Morcego:1400 borbol:Asas de Borboleta:1400 foguete:Foguete nas Costas:1600 anjo:Asas de Anjo:1800",
 p:"pintas:Pintinhas:400 listras:Listrada:500 xadrez:Xadrez:600 melancia:Melancia:700 onca:Oncinha:800 zebra:Zebra:800 camuflada:Camuflada:900 brasil:Verde e Amarela:1000 neon:Neon:1200 arco:Arco-íris:1500 galaxia:Galáxia:2000 ouro:Ouro:3000",
 f:"bolhas:Bolhas:300 estrelas:Estrelas:500 coracoes:Corações:500 confete:Confete:600 musica:Notas Musicais:700 fogo:Fogo:900 arcoiris:Arco-íris:1200"};
const ITENS=[];for(const tipo in LOJA)for(const m of LOJA[tipo].matchAll(/(\w+):(.+?):(\d+)(?= |$)/g))ITENS.push({id:m[1],tipo,nome:m[2],preco:+m[3]});
/* veste[n] = {c,r,n,t,p,f} da lagartixa de número n (0 a 5); só entra o que existe na loja */
function validaVeste(v){const o={};if(v&&typeof v==="object")for(let n=0;n<6;n++){const q=v[n];if(!q||typeof q!=="object")continue;const r={};for(const k in LOJA)if(ITENS.some(i=>i.id===q[k]&&i.tipo===k))r[k]=q[k];if(Object.keys(r).length)o[n]=r}return o}
/* pontos de cada bando no fim: mesma conta para a tela e para o ranking */
const pontos=(s,t)=>20+s.stats[t].dano+s.stats[t].quedas*30+(s.winner===t?150:0);
/* online: o servidor manda só o que mudou; aqui remonta o estado inteiro */
function remonta(antes,d){const m=Object.assign({},antes,d);if(d.gd){m.g=antes.g.slice();for(const[i,v]of d.gd)m.g[i]=v;delete m.gd}m.ev=d.ev||[];return m}
/* quem joga na próxima vez deste bando (congelada perde a vez) */
function proxima(s,t){const q=s.teams[t],mine=s.geckos.filter(g=>g.t===t);for(let k=0;k<mine.length;k++){const g=mine[((q.next||0)+k)%mine.length];if(!g.dead&&!g.gel)return g}return null}
const api={proxima,GANCHO,LING,alvoLingua,FUGA,remonta,pontos,DT,FORMATOS,ITENS,validaVeste,G,R,H,MAPAS,DICAS,WEAPONS,BANDOS,create,step,fire,target,jump,selectWeapon,endTurn,botPlan,botPensa,botAct,botExec,PERSONAS,persona,solid,hit,normal,isFloor,carve,launch,shotStep,rect};
if(typeof module!=="undefined"&&module.exports)module.exports=api;else root.RS=api;
})(typeof self!=="undefined"?self:this);
