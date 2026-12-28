/* Sísifo v2: as 18 fases fora da prova (2-8 e 10-20), no mesmo formato de prova.js.
   Carregar DEPOIS de fases.js e prova.js e ANTES de jogo.js. Ver fases-v2.md. */
window.FASES_V2=(()=>{
"use strict";
const{F}=window.FASES,P=window.PROVA;
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const perto=(G,x,a,b)=>x-G.x>-a&&x-G.x<b;
const comidas=l=>l.map(([t,x])=>({id:'p'+t+x,tipo:t,x}));
function junta(G,l){const tem=new Set(G.coisas.map(c=>c.id));for(const c of comidas(l))if(!tem.has(c.id))G.coisas.push(c)}
/* bifurcação da prova: pára, escolhe, junta a comida do caminho e refaz a ladeira */
function escolha(G,h,env,e){const s=G.st;
 if(s[e.k]!=null){if(!G['j'+e.k]){G['j'+e.k]=1;junta(G,e.comida[s[e.k]])}return}
 if(G.x>e.x&&(!e.quando||e.quando(G))){env.muro=e.x+.4;if(G.x>e.x+.2)G.x=e.x+.2;if(G.v>0)G.v=0;G.calcado=true;
  if(document.querySelector('#bifurca').hidden){h.solta();P.diz(G,'grande');h.bifurca(e.ops,i=>{s[e.k]=i;h.refaz()})}}}
function mostra(G,h,e){if(G.st[e.k]!=null||e.x-G.x>12||e.x<G.x-1)return;const{U}=h;h.spr('tabua',h.sx(e.x+1),h.sy(h.alt(e.x+1))-U*.6,{larg:U*.8});
 if(G.estado!=='danca')return;const deit=h.W>h.H,tras=G.t>2.6,y0=deit?h.tetoCena()+U*1.15:h.H*.4;
 e.ic.forEach(([n,t],i)=>{const px=deit?h.W*.56+(i?1:-1)*U*1.05:h.W*(tras?.25:.74),y=deit?y0:y0+i*U*1.5;h.spr(n,px,y,{larg:U*1.1,alfa:.95});h.placa(px,y+U*.45,t)})}
const esc=(k,x,ops,comida,ic,quando)=>({k,x,ops,comida,ic,quando});
/* perigo que se vence calçado: avisa, espera t segundos e cobra de quem está solto */
function perigo(G,h,k,aviso,t,frac,fim,som='tombo'){const s=G.st;s.pg=s.pg||{};if(s.pg[k]==null){s.pg[k]=t;h.aviso(aviso,t+.5);h.fx('trovao',.4)}
 if(s.pg[k]>0){s.pg[k]-=h.DT;if(s.pg[k]<=0){s.pg[k]=-1;h.fx(som,.8);h.treme(.3);if(!G.calcado){h.perde(frac,12);G.v=Math.min(G.v,-.8);h.aviso(fim,2.4);h.sorrir()}else h.feito('Firme no calço!')}}}

/* monta a fase: atos = trechos 'comp@incl' (ou função de st); ev = [x, id, função] uma vez só */
function monta(n,d){const i=n-1,velha=F[i];
 P.FALAS['i'+n]=d.fala;for(const e of d.ev||[])if(e[3])P.FALAS['e'+n+e[1]]=e[3];
 const nova={...velha,...d.campos,v2:n,atos:d.atos,escolhas:d.esc||[],eventos:d.ev||[],food:d.food??velha.food,
  inicio(G){velha.inicio?.call(this,G);for(const e of this.escolhas)G.st[e.k]=null;d.inicio?.call(this,G)},
  antes(G,h,env,emp){const s=G.st;
   if(G.gT>-9){G.gT=-10;P.diz(G,'i'+n)}
   (d.antes||velha.antes)?.call(this,G,h,env,emp);if(G.estado!=='jogo')return;
   d.durante?.call(this,G,h,env,emp);if(G.estado!=='jogo')return;
   for(const e of this.escolhas)escolha(G,h,env,e);
   for(const[x,id,f]of this.eventos)if(!G.feitos['ev'+id]&&G.x>=x){G.feitos['ev'+id]=1;if(P.FALAS['e'+n+id])P.diz(G,'e'+n+id);f.call(this,G,h,env)}},
  mundo(G,h){(d.mundo||velha.mundo)?.call(this,G,h);d.cena?.call(this,G,h);for(const e of this.escolhas)mostra(G,h,e)},
  frente(G,h){(d.frente||velha.frente)?.call(this,G,h);d.cima?.call(this,G,h)}};
 if(d.atos){nova.terr='';nova.terreno=function(G){return this.atos.map(a=>typeof a==='function'?a(G.st,G):a).join(' ')}}
 F[i]=nova}
const via=(k,a,b)=>s=>s[k]===0?a:b; /* antes da escolha vale o 2º */
const ato=(t,ck)=>function(G,h){h.aviso(t,3.2);if(ck!=null&&!G.calcado){G.ck=G.marcaCalco=G.x}};

/* 2 Horta: molda / rega desmancha / canteiro fofo deixa recomeçar */
monta(2,{fala:'Redonda. Quero redonda.',
 atos:['5@0.04 8@0.14 7@0.2 6@0.06 4@0.02',via('v1','8@0.2 10@0.16 9@0.22','8@0.12 10@0.1 9@0.15'),'8@0.05','9@0.2 6@0.08 4@0.02','8@0.24 9@0.19 7@0.26 4@0.02'],
 food:'K8 F14 S20 K25',
 esc:[esc('v1',29,[['Canteiro adubado','esterco: cresce muito; sobe mais'],['Trilha de pedrisco','folhas e sementes; suave']],
   [[['vaca',36],['cavalo',45],['capivara',51]],[['folha',35],['semente',42],['folha',50]]],[['esterco_vaca','adubo'],['folha','pedrisco']])],
 ev:[[47,'rega',function(G,h){h.aviso('O regador! Calce ou a bola perde a forma.',3)},'Reguei. De nada.'],
     [50,'molha',function(G,h){if(!G.calcado){G.st.q=Math.max(.2,G.st.q-.25);h.fx('chuva',1);h.aviso('Molhou: ficou mais torta.',2.4);h.sorrir()}else h.feito('A água passou.')}],
     [58,'fofo',function(G,h){if(G.st.q<.8){G.st.moldando=2;G.calcado=true;G.v=0;h.solta();h.aviso('Terra fofa: dá para recomeçar. Molde de novo!',4)}else h.aviso('Redonda desde o começo. Siga.',3)},'Recomeça. Eu espero.'],
     [72,'ato3',ato('A ladeira da abóbora: os sulcos cobram o começo.',1)]],
 campos:{},
 cima(G,h){if(G.x>44&&G.x<52){const c=h.ctx,X=h.sx(50),Y=h.sy(h.alt(50));c.strokeStyle='#bfe2ff';c.lineWidth=2;for(let k=0;k<14;k++){const t=(h.T*2+k/14)%1,x=X+(k%5-2)*h.U*.25;c.beginPath();c.moveTo(x,Y-h.U*4*(1-t));c.lineTo(x-3,Y-h.U*4*(1-t)+10);c.stroke()}}}});

/* 3 Canteiro: dez cestos; no 4º escolhe a rampa; no 8º o monte desaba e os cestos resistem */
monta(3,{fala:'Dez. Contados.',
 atos:['4@0.02',via('v1','4@0.1 4@0.25 4@0.2','8@0.16 4@0.2'),'2@0.02 8@0'],
 esc:[esc('v1',3,[['Rampa de tábuas','firme e íngreme no fim; guindaste apressado'],['Atoleiro','mais lento de subir; guindaste calmo']],
   [[],[]],[['tabua','tábuas'],['poca','barro']],G=>G.st.postos>=3)],
 inicio(G){Object.assign(G.st,{desabou:0})},
 antes(G,h,env){const s=G.st,P_=s.v1===0?7:s.v1===1?11:9;s.g=(s.g+h.DT)%P_;const desce=s.g>P_-2.5;env.forca*=1-s.postos*.028;env.muro=18;
  if(s.v1===1&&G.x>4&&G.x<12)env.friccao=.55;
  G.st.desce=desce;if(desce&&Math.abs(G.x-9)<1.1&&!G.calcado){h.aviso('O guindaste derrubou o torrão!');h.fx('tombo');G.x=2;G.v=0;G.ck=2;G.marcaCalco=null;G.calcado=true;h.sorrir()}
  if(s.g>P_-4&&s.g-h.DT<=P_-4){h.aviso('Guindaste! Espere calçado.',1.6);h.fx('vento',.4)}
  if(s.postos===8&&!s.desabou&&G.x>10){s.desabou=1;h.fx('tombo',1);h.treme(.7);h.vibra([60,40,90]);h.poeira(17,40,'#a8702f');G.x=2;G.v=0;G.ck=2;G.marcaCalco=null;G.calcado=true;h.solta();h.aviso('O MONTE DESABOU! Mas os 8 cestos ficaram.',4);h.sorri(1)}},
 mundo(G,h){const c=h.ctx,s=G.st,X=h.sx(18),Y=h.sy(h.alt(18)),U=h.U;c.fillStyle='#1c0d06';c.fillRect(X,Y-2,U*2.6,U*1.7);const a=U*1.6*s.postos/10;c.fillStyle='#a8702f';c.fillRect(X,Y+U*1.68-a,U*2.6,a);
  for(let i=0;i<s.postos;i++)h.spr('bola_0',X+U*(.3+(i%5)*.5),Y+U*(1.45-Math.floor(i/5)*.5),{larg:U*.55});h.placa(X-U*.2,Y-U*1.3,s.postos+' / 10 · borda ▸');
  const p=s.v1===0?7:s.v1===1?11:9;s.sb=s.g>p-2.5?1:s.g>p-4?(s.g-p+4)/1.5*.4:0},
 frente(G,h){const c=h.ctx,s=G.st,U=h.U,gx=h.sx(9),sb=s.sb||0,y=h.sy(h.alt(9))-U*(5-4.4*sb);if(sb){c.fillStyle='#0007';c.beginPath();c.ellipse(gx,h.sy(h.alt(9)),U*.9,U*.2,0,0,7);c.fill()}
  h.fio(gx,0,gx,y-U*.5,.9);c.fillStyle='#b4622f';c.fillRect(gx-U*.8,y-U*.5,U*1.6,U*.8);c.strokeStyle='#3a1a08';c.lineWidth=3;c.strokeRect(gx-U*.8,y-U*.5,U*1.6,U*.8)}});

/* 4 Serra: subida com escolha, mirante, descida com vento e pedra solta */
monta(4,{fala:'Sobe. Depois desce. Depois não sei.',
 atos:['5@0.04 8@0.17 7@0.22 5@0.05',via('v1','9@0.3 6@0.08 8@0.24','9@0.19 6@0.1 8@0.18'),'6@0.06 8@0.27 5@0.14'],
 food:'K7 F11 S16 K21',
 esc:[esc('v1',24.5,[['Espinhaço','esterco grande; buracos mais íngremes'],['Encosta','folhas: casca contra tombo']],
   [[['vaca',30],['cavalo',39],['capivara',46]],[['folha',29],['folha',38],['semente',45]]],[['esterco_vaca','espinhaço'],['folha','encosta']])],
 inicio(G){Object.assign(G.st,{bur:[13,23,35,47,58]})},
 durante(G,h,env){const s=G.st;if(!s.desce)return;
  if(G.x<44&&G.x>33){env.extra-=.55;G.ventando=1;if(!G.feitos.vento){G.feitos.vento=1;h.aviso('Vento do mirante nas costas! Freie mais cedo.',3);P.diz(G,'e4v')}}else G.ventando=0;
  if(G.x<30&&!G.feitos.pedra){G.feitos.pedra=1;s.pedra=G.x+9;h.aviso('Pedra solta atrás de você! Freie até quase parar.',3.2)}
  if(s.pedra!=null&&s.pedra>-90){s.pedra-=2.4*h.DT;if(!s.bateu&&Math.abs(s.pedra-G.x)<.5){s.bateu=1;if(G.v<-.6){h.perde(.09,14);h.fx('tombo');h.treme(.3);h.aviso('A pedra lascou a bola.',2);h.sorrir()}else h.feito('A pedra pulou por cima.')}if(s.pedra<1)s.pedra=-100}},
 cima(G,h){const x=G.st.pedra;if(x!=null&&x>-90)h.spr('pedra',h.sx(x),h.sy(h.alt(x))-h.U*.4-(Math.abs(x-G.x)<1.2?h.U*1.5:0),{larg:h.U,rot:h.T*7})}});
P.FALAS.e4v='Volta logo.';

/* 5 Curral: porteira guardada por vaca que come um pedaço */
monta(5,{fala:'Nem pouco, nem muito. Muito.',
 atos:['5@0.04 8@0.15 7@0.2 6@0.08',via('v1','9@0.24 9@0.1 8@0.22','9@0.16 9@0.14 8@0.15'),'6@0.03 9@0.2 6@0.12','10@0.16 9@0.08 5@0.02'],
 food:'C8 K13 C18 K23',
 esc:[esc('v1',27,[['Pelo cocho','muito esterco de vaca: cuidado com o tamanho'],['Pelo bebedouro','pedaços pequenos: dá para medir']],
   [[['vaca',32],['vaca',38],['cavalo',45]],[['capivara',32],['cavalo',38],['capivara',45]]],[['esterco_vaca','cocho'],['esterco_capivara','água']])],
 ev:[[52,'bezerro',function(G,h){h.aviso('O bezerro quer brincar: calce e ele não chuta.',3);G.st.bz=1.8},'Vaca não divide.'],
     [66,'ato3',ato('A porteira. Quem passa do anel paga pedágio à vaca.',1)]],
 campos:{},
 durante(G,h){const s=G.st;if(s.bz>0){s.bz-=h.DT;if(s.bz<=0&&!G.calcado){h.perde(.07,10);h.fx('escorrega');h.aviso('Chute do bezerro!');h.sorrir()}}
  if(G.x>=55)for(const k of['capivara','cavalo'])if(!G.feitos['mais'+k]){G.feitos['mais'+k]=1;junta(G,k==='capivara'?[['capivara',57],['capivara',62],['capivara',70]]:[['cavalo',66],['cavalo',74]])}
  const cm=h.cm();if(!s.aberta&&G.x>G.L-4.2&&cm>40&&G.calcado){s.mord=(s.mord||0)+h.DT;if(s.mord>1.2){s.mord=0;h.perde(.12,14);h.fx('mastiga');h.aviso('A vaca comeu um naco.',2);h.sorri(1)}}},
 cima(G,h){const U=h.U,x=G.L-2.2;h.spr('porteira',h.sx(x+1),h.sy(h.alt(x+1)),{alt:U*2,alfa:.6});h.placa(h.sx(x),h.sy(h.alt(x))-U*2.4,G.st.aberta?'muuu':'a vaca guarda','#fff')}});

/* 6 Galinheiro: sombra da galinha e, no fim, a sombra do próprio Glorioso */
monta(6,{fala:'O sol é meu também.',
 atos:['5@0.04 9@0.16 7@0.22 6@0.05',via('v1','8@0.22 9@0.2 8@0.1','8@0.13 9@0.12 8@0.1'),'10@0.21 6@0.04 9@0.25','8@0.12 10@0.19','9@0.1 9@0.2 5@0.02'], /* trecho final acrescentado: nada antes muda de lugar, subida salva continua valendo */
 food:'K8 F14 K20 S26',
 esc:[esc('v1',29,[['Pelo milharal','milho e esterco; galinha mais brava'],['Pelo varal','folhas; ladeira leve']],
   [[['vaca',35],['cavalo',44],['capivara',52]],[['folha',35],['folha',43],['semente',51]]],[['esterco_vaca','milho'],['folha','varal']])],
 ev:[[55,'duas',function(G,h){h.aviso('Chegou a comadre: agora a galinha corre.',3);h.fx('galinha',1)}],
     [84,'ato3',function(G,h){G.st.glo=1;h.fx('risos');h.aviso('O Glorioso tapou o sol! Três toques em CALÇAR.',4)},'Fiquei na frente? Que pena.'],
     [99,'terreiro',function(G,h){h.aviso('O terreiro abriu: última subida.',3);junta(G,[['capivara',103],['folha',110]])}]],
 durante(G,h,env){const s=G.st;if(s.v1===0&&G.sombra)s.bicada+=h.DT*.6;if(G.x>55&&!s.fora)s.gx+=Math.sin(s.t*1.7)*.8*h.DT;
  if(s.glo===1){G.sombra=true;env.drain*=1.8;env.muro=90;G.folego=Math.max(.15,G.folego);if(s.fora>0){s.glo=2;h.feito('Ele saiu da frente do sol!')}}},
 cima(G,h){if(G.st.glo!==1)return;const c=h.ctx;c.fillStyle='#14062a88';c.fillRect(0,0,h.W,h.H);h.placa(h.W/2,h.H*.3,'"Sai da frente do meu sol" (3 toques)','#f6d575')}});

/* 7 Campo florido: cinco andorinhas, gavião, o bando leva e depois pousa */
monta(7,{fala:'Andorinha não se come. Acho.',
 atos:['5@0.04 9@0.16 9@0.2',via('v1','9@0.22 9@0.26 9@0.14','9@0.14 9@0.22 9@0.18'),'4@0.05 14@0.62 6@0.1','10@0.18 8@0.22 8@0.06'],
 food:'K7 S13 F19',campos:{flores:[9,17,25,33,41,49,52],sobe:53.5},
 esc:[esc('v1',23,[['Alto do capim','esterco grande; ladeira dura'],['Beira do riacho','folhas e sementes; suave']],
   [[['vaca',29],['cavalo',37],['capivara',45]],[['folha',29],['semente',37],['folha',45]]],[['esterco_vaca','capim'],['folha','riacho']])],
 ev:[[35,'gaviao',function(G){G.st.gv=3},'Gavião também tem fome.'],
     [70,'ato3',function(G,h){G.st.pouso=1;junta(G,[['cavalo',76],['capivara',84]]);h.aviso('O bando cansou e pousou. O fim é seu.',3.5);h.fx('andorinha')}]],
 durante(G,h){const s=G.st;if(s.gv>0){if(s.gv===3){h.aviso('Sombra de gavião! Calce e fique quieto.',3);h.fx('vento',.5)}s.gv-=h.DT;if(s.gv<=0){s.gv=0;if(!G.calcado&&s.n>0){s.n--;delete s.p[Object.keys(s.p).pop()];h.aviso('O gavião espantou uma.',2.4);h.sorrir()}else h.feito('O gavião passou.')}}},
 antes(G,h,env){const s=G.st;if(s.q<G.quedas){s.q=G.quedas;if(s.n>0&&s.n<5){s.n--;delete s.p[Object.keys(s.p).pop()];h.aviso('A queda espantou uma andorinha.')}}
  if(s.n>=5&&!s.pouso){env.grav=.3;env.drain=.25}else if(s.n<5&&G.x>this.sobe){env.muro=this.sobe+2.5;if(!s.av){s.av=1;h.aviso('Ladeira alta demais. Faltam andorinhas: desça e plante.',4)}}},
 cima(G,h){if(G.st.gv>0){const x=h.W*(G.st.gv/3);h.spr('andorinha_0',x,h.H*.22,{larg:h.U*2.6,alfa:.8});h.placa(x,h.H*.3,'gavião','#ffb09a')}}});

/* 8 Toca do ladrão: cabo de guerra, resgate e o teto que desaba com os dois empurrando */
monta(8,{fala:'Ladrão é comigo mesmo.',
 atos:['5@0.04 8@0.17 8@0.2 6@0.05 9@0.18 6@0.03',via('v1','9@0.26 9@0.2','9@0.14 9@0.14'),'6@0.04 10@0.22 8@0.24 8@0.1','7@0.2','9@0.1 9@0.21 4@0.02'], /* trecho final acrescentado (mesma regra da fase 6) */
 food:'K7 F13 K21 C27',
 esc:[esc('v1',42,[['Galeria das raízes','guardado do ladrão: esterco grande'],['Túnel seco','folhas: casca contra o desabamento']],
   [[['vaca',48],['cavalo',54]],[['folha',47],['folha',52],['semente',57]]],[['esterco_vaca','raízes'],['folha','seco']])],
 ev:[[62,'teto',function(G,h){G.st.teto=1;h.clarao(.3);h.treme(.6);h.fx('trovao');h.aviso('O TETO CEDE! Sem parar até a saída.',3.5)},'Não derrubem a minha.'],
     [80,'saida',function(G,h){G.st.teto=0;junta(G,[['cavalo',85],['capivara',101],['folha',109]]);h.feito('Saíram os dois.')}]],
 durante(G,h,env,emp){const s=G.st;if(s.teto&&s.solto){s.par=emp?0:(s.par||0)+h.DT;if(s.par>1.6){s.par=0;h.perde(.07,16);h.treme(.3);h.fx('tombo',.6);h.aviso('Caiu terra em cima.');h.sorrir()}}},
 cima(G,h){if(!G.st.teto)return;for(let i=0;i<8;i++){const t=(h.T*.9+i/8)%1;h.spr(i%3?'esterco_capivara':'pedra',(i*97)%h.W,t*h.H*.7,{larg:h.U*.35,rot:t*5})}}});

/* 10 Pedreira: seis degraus; detonação; escolha; o matacão final */
const PD=[13,25,38,52,66,82];
const rampas=(de,a,inc)=>a.map(x=>{const t=`${(x-de).toFixed(1)}@${inc} 0.6@1.1`;de=x+.6;return t}).join(' ');
monta(10,{fala:'Pedra é sobremesa.',
 atos:[rampas(0,PD.slice(0,3),.1),s=>rampas(38.6,PD.slice(3,5),s.v1===0?.2:.08),'15.4@0.13 0.6@1.1 9@0.2 6@0.05'],
 food:'K6 F11 S18 K21 C31',campos:{pedras:PD,medidor:G=>({texto:'Degraus '+Object.keys(G.st.sobe).length+' de 6'}),bonus:G=>G.st.primeira>=5},
 esc:[esc('v1',40,[['Bancada alta','vaca e cavalo; rampas íngremes'],['Rampa de cascalho','suave; cascalho desce de vez em quando']],
   [[['vaca',45],['cavalo',58],['vaca',72]],[['folha',44],['capivara',58],['capivara',72]]],[['esterco_vaca','bancada'],['pedra','cascalho']])],
 ev:[[31,'dina',function(G){G.st.dina=1},'Bum. Fui eu.'],[57,'casc',function(G){if(G.st.v1===1)G.st.casc=1}],[72,'ato3',ato('O matacão. Último degrau, o maior.',1)]],
 durante(G,h){const s=G.st;if(s.dina)perigo(G,h,'d','DETONAÇÃO em 3… 2… CALCE!',2.6,.09,'O estouro levou um pedaço.');
  if(s.casc)perigo(G,h,'c','Cascalho descendo! Calce.',2,.06,'Cascalho raspou a bola.')},
 cima(G,h){if(!G.st.sobe[5])h.spr('pedra',h.sx(PD[5]+.3),h.sy(h.alt(PD[5])),{larg:h.U*1.9})}});

/* 11 Cânion: atalho ou estrada; pedra que desaba; última rampa sem hesitar */
const SX='12@0.14 9@0.2 10@0.4 6@0.08 6@0.02';
monta(11,{fala:'Vai pelo difícil. Eu olho.',
 atos:null,food:'K8 F13 S18 K24 C47 V55 K63 C72',
 inicio(G){G.st.medo2=0},
 campos:{terr:F[10].terr+' '+SX,longa:F[10].longa+' '+SX},
 ev:[[14,'aviso',function(G,h){h.aviso('Cânion adiante: poupe fôlego.',3)}],
     [50,'rocha',function(G){G.st.rocha=1},'Ih, soltou.']],
 durante(G,h,env,emp){const s=G.st;if(s.rocha)perigo(G,h,'r','Rocha caindo da parede! CALCE.',2.4,.1,'A rocha arrancou um naco.');
  const a=G.L-22,b=G.L-12;if(G.x>a&&G.x<b){if(!G.feitos.ult){G.feitos.ult=1;h.aviso('Última rampa: não solte.',3);P.diz(G,'cheiro');G.ck=G.marcaCalco=G.x}
    if(emp){env.forca*=1.6;env.drain*=.4;s.medo2=Math.max(0,s.medo2-h.DT)}else{s.medo2=Math.min(1,s.medo2+h.DT*.6);env.extra-=s.medo2}}else s.medo2=0}});

/* 12 Neblina: fendas, escolha, falso topo, e a neblina fecha */
monta(12,{fala:'Estou aqui. Será?',
 atos:['5@0.04 9@0.15 9@0.2 6@0.05',via('v1','9@0.24 9@0.16 9@0.2','9@0.14 9@0.12 9@0.16'),'8@0.2 8@0.04 9@0.22 8@0.18 6@0.03'],
 food:'K7 F13 S23',campos:{fendas:[18,40,58,76],falsas:[11,26,45,64,82]},
 esc:[esc('v1',29,[['Voz da esquerda','cheiro de vaca; sobe mais'],['Voz da direita','farfalhar de folhas; suave']],
   [[['vaca',35],['cavalo',47],['capivara',53]],[['folha',34],['folha',46],['semente',53]]],[['esterco_vaca','vaca?'],['folha','folhas?']])],
 ev:[[62,'falso',function(G,h){G.st.falso=1;h.aviso('O topo! …Será? Bata na bola.',4);junta(G,[['cavalo',70],['capivara',80]])},'Chegou. Pode soltar.']],
 durante(G,h){const s=G.st;if(s.falso===1&&s.eco>0){s.falso=2;h.feito('Era de papel. O topo é adiante.')}
  if(s.falso===1&&!G.calcado&&G.x>70){s.falso=2;h.aviso('Era um topo de mentira: siga.',3)}},
 cima(G,h){if(G.st.falso===1){const U=h.U,x=68;h.spr('vela',h.sx(x),h.sy(h.alt(x)),{alt:U*1.6});h.spr('glorioso',h.sx(x+1.5),h.sy(h.alt(x))-U*2.4,{alt:U*3,alfa:.55})}}});

/* 13 Deserto: ouvido; leito ou duna; cometa; tempestade de areia */
monta(13,{fala:'…você me ouve?',
 atos:['5@0.04 12@0.17 9@0.2 5@-0.12',via('v1','10@0.26 9@0.2 5@-0.1','10@0.16 9@0.12 5@-0.1'),'10@0.2 9@0.18 10@0.2','9@0.16 9@0.22 8@0.05'],
 food:'K7 F13 K20 S26',campos:{buracos:[16,44,62,84],desc:[27,50]},
 esc:[esc('v1',31,[['Crista da duna','esterco grande; íngreme'],['Leito seco','folhas; suave']],
   [[['vaca',37],['cavalo',48],['capivara',55]],[['folha',37],['semente',48],['folha',55]]],[['esterco_vaca','duna'],['folha','leito']])],
 ev:[[52,'cometa',function(G,h){G.st.cometa=2.5;h.clarao(.5);h.aviso('Um cometa: olhe enquanto dura.',2.5)},'Fui eu que acendi.'],
     [70,'areia',function(G,h){G.st.temp=1;junta(G,[['cavalo',74],['capivara',88]]);h.aviso('Tempestade de areia: calce nas rajadas (escute).',4)}]],
 durante(G,h,env){const s=G.st;if(s.cometa>0){s.cometa-=h.DT;G.raioLuz=9}
  if(s.temp){const v=s.t2=(s.t2||0)+h.DT,c=v%8;if(c>5.5){if(c-h.DT<=5.5)h.fx('vento',1);if(!G.calcado)env.extra-=1.3;G.ventando=1}else G.ventando=0}}});

/* 14 Estrelas: ovos; crista ou costão; chuva de estrelas; a mãe joaninha retribui */
monta(14,{fala:'Ninguém está olhando. Fora eu.',
 atos:['5@0.04 9@0.19 8@0.24 6@0.06',via('v1','9@0.27 9@0.22 9@0.14','9@0.17 9@0.2 9@0.12'),'8@0.06 10@0.23 9@0.19','6@0.05 10@0.25 5@0.02'],
 food:'K7 F12 K22 S27',campos:{ovos:[15,35,51,63,78,88]},
 esc:[esc('v1',27,[['Costão','vaca e cavalo; íngreme'],['Capim das joaninhas','folhas; suave']],
   [[['vaca',32],['cavalo',42],['capivara',48]],[['folha',32],['folha',42],['semente',48]]],[['esterco_vaca','costão'],['folha','capim']])],
 ev:[[50,'chuva',function(G,h){h.clarao(.4);h.aviso('Chuva de estrelas!',2.5);h.fx('topo',.5);junta(G,[['cavalo',57],['capivara',69]])},'Faça um pedido. Para mim.'],
     [82,'mae',function(G,h){if(!G.st.esmaguei){G.st.mae=1;h.feito('A joaninha-mãe veio ajudar.')}else h.aviso('A joaninha-mãe só olha.',3)}]],
 durante(G,h,env){if(G.st.mae){env.forca*=1.3;env.drain*=.6}},
 cima(G,h){if(G.st.mae)h.spr('andorinha_'+((h.T*8|0)%2),h.sx(G.x+1),h.sy(h.alt(G.x))-h.U*2.5,{larg:h.U*.7})}});

/* 15 Ruínas: ritmo, ritmo apressado, terremoto que obriga a compreender de novo */
monta(15,{fala:'Coluna cai quando mando. (Mentira.)',
 atos:['5@0.04 9@0.14 9@0.18 8@0.05',via('v1','9@0.22 9@0.2 9@0.14','9@0.12 9@0.12 9@0.14'),'8@0.05 10@0.2 9@0.17','8@0.19 8@0.15 4@0.02'],
 food:'K7 F12 S22 K25',campos:{cols:[16,27,41,52,68,79,89]},
 esc:[esc('v1',31,[['Escadaria','oferendas velhas: grande; sobe mais'],['Claustro','folhas; suave']],
   [[['vaca',35],['cavalo',46],['capivara',57]],[['folha',35],['folha',46],['semente',57]]],[['esterco_vaca','escada'],['folha','claustro']])],
 inicio(G){G.st.per=6},
 ev:[[62,'tremor',function(G,h){const s=G.st;s.sabe=0;s.obs=0;s.per=4.5;G.v=0;G.calcado=true;G.ck=G.marcaCalco=G.x;h.solta();h.treme(.8);h.fx('tombo');junta(G,[['cavalo',74],['capivara',85]]);h.aviso('TERREMOTO! O ritmo mudou. Observe de novo.',4)},'Não fui eu.']],
 durante(G,h,env){}});
F[14].fase=function(G,i){const p=G.st.per||6;return((G.st.t+i*2.2)%p)/p};

/* 16 Ponte: antes da ponte escolhe o lado; capivara sobe; tábua quebra; ventania */
monta(16,{fala:'Balança. Gosto de ver.',
 atos:['5@0.04 8@0.15',via('v1','70@0.09','70@0.07'),'8@0.17 8@0.2 8@0.06'],
 food:'K6 S10',
 esc:[esc('v1',11,[['Corda de cima','mais subida; frutos grandes'],['Corda de baixo','mais plana; folhas']],
   [[['vaca',24],['cavalo',48],['capivara',72]],[['folha',24],['semente',48],['capivara',72]]],[['esterco_vaca','cima'],['folha','baixo']])],
 ev:[[34,'capi',function(G,h){G.st.capi=1;h.aviso('Uma capivara subiu na ponte: balança mais.',3)},'Traga a capivara também.'],
     [54,'tabua',function(G,h){G.st.quebra=G.x+4;h.aviso('Tábua podre adiante: passe com embalo!',3.5)}],
     [68,'vento',function(G,h){G.st.vend=1;h.fx('vento',1);h.aviso('Ventania na ponte!',2.5)}],
     [86,'ato3',function(G,h){G.st.capi=0;junta(G,[['cavalo',90],['folha',95]]);h.aviso('Terra firme. Falta o barranco.',3)}]],
 durante(G,h,env){const s=G.st;if(G.ponte&&s.capi)env.extra-=Math.sin(s.t*1.5)*.35;if(G.ponte&&s.vend){env.extra-=Math.max(0,Math.sin(s.t*.9))*.4;G.ventando=Math.sin(s.t*.9)>.3?1:0}else G.ventando=0;
  const q=s.quebra;if(q&&!s.passou&&G.x>q){s.passou=1;if(G.v<.35){h.perde(.1,14);h.fx('tombo');h.treme(.3);h.aviso('O pé furou a tábua!');h.sorrir()}else{h.pulinho();h.feito('Pulou a tábua podre.')}}},
 cima(G,h){const s=G.st;if(s.capi)h.spr('esterco_capivara',h.sx(G.x+3),h.sy(h.alt(G.x+3))-h.U*.3,{larg:h.U*1.3});if(s.quebra&&!s.passou)h.placa(h.sx(s.quebra),h.sy(h.alt(s.quebra))+h.U*.6,'tábua podre','#ffb09a')}});

/* 17 Cemitério: covas em +5 +7 +6; bola velha volta; a névoa apaga as marcas */
monta(17,{fala:'Todas essas já foram minhas.',
 atos:['5@0.04 9@0.1 9@0.12 8@0.06',via('v1','9@0.16 9@0.13 9@0.1','9@0.09 9@0.08 9@0.1'),'12@0.11 12@0.09 10@0.13','8@0.1 5@0.02'],
 food:'K7 F13 S19 K25',
 esc:[esc('v1',30,[['Entre as bolas reais','bolas velhas grandes; sobe mais'],['Entre as coroas de folha','folhas; suave']],
   [[['vaca',36],['cavalo',43],['capivara',55]],[['folha',36],['folha',43],['semente',55]]],[['esterco_vaca','reais'],['folha','coroas']])],
 ev:[[43,'velha',function(G){G.st.velha=1},'Essa eu devolvi.'],
     [65,'nevoa',function(G,h){G.st.nevoa=1;junta(G,[['cavalo',73],['capivara',91]]);h.aviso('A névoa apaga os números. Guarde o compasso: 5, 7, 6.',5)}]],
 durante(G,h){if(G.st.velha&&!this.covas.some(x=>Math.abs(x-G.x)<1.6))perigo(G,h,'v','Uma bola velha vem rolando! CALCE.',2.2,.09,'Trombada com o passado.')},
 mundo(G,h){const U=h.U,s=G.st;this.covas.forEach((x,i)=>{if(!(s.p[i]||i<3)||s.nevoa&&s.p[i]&&x<G.x-8)return;const c=h.ctx;c.fillStyle='#140806';c.beginPath();c.ellipse(h.sx(x),h.sy(h.alt(x))+U*.12,U*.45,U*.28,0,0,7);c.fill();if(!s.nevoa)h.placa(h.sx(x),h.sy(h.alt(x))+U*.9,String(x))});
  if(!s.nevoa)for(let x=5;x<G.L;x+=5)h.placa(h.sx(x),h.sy(h.alt(x))+24,'│'+x,'#cbb')},
 campos:{medidor:G=>({texto:G.st.nevoa?'De memória: 5, 7, 6':'Marca '+Math.round(G.x)+' · repete: +5 +7 +6'})}});

/* 18 Festa: honrarias, "olha a chuva", e o trono onde também se senta */
monta(18,{fala:'Coroa nele! Quero rir.',
 atos:['5@0.04 9@0.18 9@0.22 6@0.05',via('v1','9@0.25 9@0.16 9@0.2','9@0.15 9@0.14 9@0.16'),'10@0.22 9@0.12 9@0.24','8@0.18 6@0.1 5@0'],
 food:'K7 F13 K21 S27',campos:{honras:[20,48,72],fogos:[26,54,66,86]},
 esc:[esc('v1',30,[['Barraca de comidas','esterco grande; ladeira pesada'],['Bandeirinhas','folhas; suave']],
   [[['vaca',36],['cavalo',45],['capivara',52]],[['folha',35],['folha',44],['semente',51]]],[['esterco_vaca','barraca'],['folha','bandeiras']])],
 ev:[[41,'chuva',function(G,h){h.aviso('Olha a chuva!',1.6);h.fx('chuva');G.st.ment=1.8},'É mentira!'],
     [62,'cobra',function(G,h){h.aviso('Olha a cobra! …é mentira.',2.5);h.fx('risos');junta(G,[['cavalo',68],['capivara',80]])}]],
 durante(G,h,env){const s=G.st;if(s.ment>0){s.ment-=h.DT;if(s.ment<=0){h.aviso('…é mentira!',2);h.fx('risos')}}
  if(!s.trono&&G.x>G.L-4){if(!G.feitos.trono){G.feitos.trono=1;s.pompa=3;G.ck=G.marcaCalco=G.x;h.aviso('O trono! Só se entrega sentado: CALÇAR.',4);h.fx('topo')}
    env.muro=G.L-2;if(s.pompa===0){s.trono=1;h.feito('No trono, sentado.')}}}});

/* 19 Penhasco: placas, pedras que caem, fenda ou beira, e a bola como abrigo */
monta(19,{fala:'Cai. Gosto quando cai.',
 atos:['5@0.04 9@0.2 9@0.24 9@0.2',via('v1','9@0.32 9@0.26 9@0.18','9@0.24 9@0.2 9@0.14'),'12@0.42 6@0.1','8@0.22 9@0.28 9@0.2 7@0.06'],
 food:'K7 F13 S19 K25',campos:{alto:59},
 esc:[esc('v1',32,[['Beira do abismo','vaca e cavalo; íngreme'],['Fenda das rochas','folhas e sementes; abrigada']],
   [[['vaca',38],['cavalo',47],['capivara',54]],[['folha',38],['semente',46],['folha',54]]],[['esterco_vaca','abismo'],['folha','fenda']])],
 ev:[[44,'pedras',function(G){G.st.ped2=1}],
     [76,'olho',function(G,h){G.st.olho=7;junta(G,[['cavalo',80],['capivara',90]]);h.aviso('O olho da tempestade. Respire.',4)},'Acabou? Que chato.'],
     [86,'ato3',ato('Vem a maior rajada: segure CALÇAR atrás da bola.',1)]],
 antes(G,h,env){const s=G.st;s.t+=h.DT;if(G.quedas>s.q){s.q=G.quedas;if(s.placas<5){s.placas++;h.aviso('Casco novo: placa '+s.placas+' de 5.',3);h.fx('cresce',1)}}
  if(s.olho>0){s.olho-=h.DT;G.chuvaN=0;G.ventando=0;G.folego=Math.min(1,G.folego+h.DT*.1);return}
  G.chuvaN=2;const v=s.t%7,raio=s.t%11;env.drain*=1-s.placas*.08;G.abaixa=h.segurando()&&G.calcado?1:0;
  if(v>4.5){if(v-h.DT<=4.5)h.fx('vento',1);G.ventando=1;if(!G.abaixa)env.extra-=Math.max(.2,(G.x>86?2.3:1.9)-s.placas*.33)}else G.ventando=0;
  if(raio>9&&raio-h.DT<=9){h.aviso('Relâmpago vindo: segure CALÇAR!',1.8);h.fx('trovao',.4);h.clarao(.3)}
  if(raio<h.DT&&s.t>2){h.clarao(.7);h.fx('trovao',1);h.treme(.3);if(!G.abaixa){h.aviso('O raio pegou!');h.tombo();return}}
  if(G.x>this.alto&&G.x<this.alto+12){if(s.placas<3){h.tombo();h.aviso('A ventania do alto pede 3 placas. Caiu: casco novo!',3.5)}else env.forca*=.55+s.placas*.2}},
 durante(G,h){if(G.st.ped2&&!(G.st.olho>0))perigo(G,h,'p','Pedras da encosta! CALCE.',2,.08,'Pedrada na bola.')}});

/* 20 Altar: última subida, só EMPURRAR; as lembranças acendem, e o banquete é do motor */
monta(20,{fala:'A última. Juro.',
 atos:['5@0.04 8@0.12 8@0.18 6@0.05','9@0.16 9@0.2 6@0.04','9@0.17 8@0.12 8@0.03'],
 food:'K9 F15 C22 S29 K35 C45 V55 K63',
 ev:[[14,'a1',function(G,h){h.aviso('As velas acendem.',2.5)},'Lembra da primeira?'],
     [32,'a2',function(G,h){h.aviso('As bolas antigas esperam no caminho.',3);h.fx('topo',.4)},'Sobe. Eu também não posso sair.'],
     [54,'a3',function(G,h){h.aviso('A plateia levanta.',2.5);h.fx('risos')},'Estou com fome.']],
 cena(G,h){const U=h.U;for(let x=8;x<G.L;x+=8){if(G.x+6<x)continue;h.spr('vela',h.sx(x),h.sy(h.alt(x))+4,{alt:U*.9})}
  [33,40,47,52].forEach((x,i)=>h.spr('bola_0',h.sx(x),h.sy(h.alt(x))+U*.45,{larg:U*(.5+i*.08),alfa:.6}))}});
return{monta,PD}
})();
