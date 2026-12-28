/* As 20 fases de Sísifo. Cada uma tem terreno "comprimento@inclinação", comida "CÓDIGO+posição"
   (V vaca, C cavalo, K capivara, F folha, S semente) e a mecânica própria.
   Ganchos (todos opcionais): inicio(G,h) cria G.st (dados simples, vão para o salvamento);
   antes(G,h,env,emp) a cada passo, mexe no ambiente; aperta(G,h) toque em EMPURRAR;
   calca(G,h) toque em CALÇAR (true = não calçar); segura(G,h,dt) CALÇAR segurado (sem isso, ele dança);
   depois(G,h); mundo(G,h) desenha atrás; frente(G,h) desenha na frente; medidor(G) texto/ponteiro;
   bonus(G) 3ª estrela. A frase e a fonte vêm de aprovacao/mecanicas.md. */
window.FASES=(()=>{
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const GANHO={vaca:.2,cavalo:.14,capivara:.08,folha:.04,semente:.025};
const sobe=(n,base=.18)=>['5@0.04'].concat(Array.from({length:n},(_,i)=>`8@${(base+[0,.05,-.04,.07,.02,-.07][i%6]).toFixed(2)}`)).join(' ');
const comida=(ate,passo=5)=>Array.from({length:Math.floor((ate-6)/passo)},(_,i)=>'KSCFSKVSCF'[i%10]+(6+i*passo)).join(' ');
function buraco(h,x,larg,alfa=1){const c=h.ctx,X=h.sx(x),Y=h.sy(h.alt(x));c.save();c.globalAlpha*=alfa;c.translate(X,Y);c.rotate(-h.ang(x));c.fillStyle='#140806';c.beginPath();c.ellipse(0,h.U*.12,larg*h.U/2,h.U*.3,0,0,7);c.fill();c.strokeStyle='#b07a4a';c.lineWidth=3;c.stroke();c.restore()}
const perto=(G,x,a,b)=>x-G.x>-a&&x-G.x<b;
/* fenda: só passa com embalo */
function salto(G,h,x,id,vmin){if(G.st.pulou[id])return;if(G.x>x-.25&&G.x<x+.3){if(G.v>=vmin){G.st.pulou[id]=1;h.pulinho();h.fx('rola',1)}else if(G.v>-.1){h.aviso('Faltou embalo! Recue um pouco e volte com força.',3);h.tombo()}}}

const F=[
/* 1 */{nome:'Quintal ao amanhecer',titulo:'O primeiro passo',frase:'Uma viagem de mil li começa sob os pés.',autor:'Lao Tsé',nota:'Tao Te Ching, 64',
 desafio:'Um passo de cada vez: toque no ritmo das patas.',dica:'Toque EMPURRAR quando o anel fechar. Afobação faz patinar.',bot:'ritmo',rotEmp:'no compasso',
 terr:sobe(14,.14),food:comida(105,7),vis:5,semTombo:1,
 inicio(G){G.st={passos:0,seg:0,u:9,resta:0,patina:0,marcas:[]}},
 antes(G,h,env){env.semEmpurrar=true;const s=G.st;s.u+=h.DT;if(s.resta>0){s.resta-=h.DT;env.vfixa=s.vel}else if(s.patina>0){s.patina-=h.DT;env.vfixa=-.9}else if(!G.calcado)env.vfixa=s.u>2.4?-.35:0},
 aperta(G,h){const s=G.st;if(s.u<.42){s.patina=.45;s.seg=0;s.resta=0;h.aviso('Patinou! Espere o compasso.');h.fx('escorrega');h.sorrir()}
   else{const bom=s.u<.95;s.seg=bom?s.seg+1:0;const d=s.seg>=3?.85:bom?.65:.45;s.resta=.34;s.vel=d/.34;s.passos++;G.calcado=false;G.folego=Math.max(.05,G.folego-.012);
     s.marcas.push(G.x-h.raio()-.7);if(s.marcas.length>14)s.marcas.shift();h.fx('passo');h.fx('empurra',.5);h.poeira(G.x-h.raio()-.5,3,'#caa678')}s.u=0;return true},
 mundo(G,h){const c=h.ctx;c.fillStyle='#2a1508cc';for(const x of G.st.marcas){c.beginPath();c.ellipse(h.sx(x),h.sy(h.alt(x))+5,h.U*.14,h.U*.07,-h.ang(x),0,7);c.fill()}},
 frente(G,h){const s=G.st,c=h.ctx,X=h.sx(G.x),Y=h.sy(h.alt(G.x))-h.raio()*h.U*2-h.U*.7,k=clamp(s.u/.62,0,1);c.lineWidth=6;c.strokeStyle='#1a102099';c.beginPath();c.arc(X,Y,14,0,7);c.stroke();c.lineWidth=4;c.strokeStyle='#fff';c.beginPath();c.arc(X,Y,14,0,7);c.stroke();c.strokeStyle=s.u>.45&&s.u<.95?'#8dff9e':'#f6d575';c.beginPath();c.arc(X,Y,14+26*(1-k),0,7);c.stroke()},
 medidor:G=>({texto:'Passo '+G.st.passos+(G.st.seg>=3?' · passada longa':'')}),bonus:G=>G.st.passos<150},

/* 2 */{nome:'Horta',titulo:'O começo da obra',frase:'O começo é a parte mais importante de qualquer obra.',autor:'Platão',nota:'A República, 377a (fala de Sócrates; tradução livre)',
 desafio:'Acerte o começo: molde a bolinha redonda antes de subir.',dica:'Segure EMPURRAR para girar e solte com o lado torto na seta.',bot:'molde',
 terr:sobe(12),food:comida(95,5),vis:4.6,
 inicio(G){G.st={moldando:3,q:.25,ang:2.5,girava:false}},
 antes(G,h,env){const s=G.st;if(s.moldando){env.trava=true;env.semEmpurrar=true;if(h.empurrando()){s.ang+=h.DT*3.6;G.rot=s.ang;s.girava=true}else if(s.girava){s.girava=false;let d=Math.abs(((s.ang%6.2832)+6.2832)%6.2832-4.712);d=Math.min(d,6.2832-d);const g=d<.35?.3:d<.8?.18:d<1.4?.08:0;s.q=Math.min(1,s.q+g);s.moldando--;h.fx(g>.2?'cresce':'escorrega');h.aviso(g>.2?'No ponto!':g?'Quase.':'Passou longe.');if(!s.moldando||s.q>=1){s.moldando=0;h.aviso(s.q>.8?'Bola redonda. Suba!':'Bola torta: vai trepidar.',3)}}
   return}
  const torto=1-s.q;if(!G.calcado){env.extra-=torto*1.3*Math.max(0,Math.sin(G.rot));if((G.x%9)<1)env.extra-=torto*1.1}},
 mundo(G,h){const c=h.ctx;c.strokeStyle='#2a1408';c.lineWidth=5;for(let x=9;x<G.L;x+=9){const X=h.sx(x),Y=h.sy(h.alt(x));c.beginPath();c.moveTo(X-9,Y-2);c.quadraticCurveTo(X,Y+14,X+9,Y-2);c.stroke()}},
 frente(G,h){const s=G.st,c=h.ctx,R=h.raio()*h.U,X=h.sx(G.x),Y=h.sy(h.alt(G.x))-R;if(!s.moldando)return;
  const a=s.ang;c.fillStyle='#8a5a2a';c.strokeStyle='#2a1408';c.lineWidth=2;c.beginPath();c.arc(X+Math.cos(a)*R*.95,Y+Math.sin(a)*R*.95,R*(.45*(1-s.q)+.14),0,7);c.fill();c.stroke();c.fillStyle='#f6d575';c.beginPath();c.moveTo(X,Y-R-14);c.lineTo(X-12,Y-R-38);c.lineTo(X+12,Y-R-38);c.fill();c.stroke()},
 medidor:G=>({texto:G.st.moldando?'Moldar: '+G.st.moldando+' tentativas':'Redondeza '+Math.round(G.st.q*100)+'%'}),bonus:G=>G.st.q>=.8},

/* 3 */{nome:'Canteiro de obras',titulo:'Os dez cestos',frase:'Se falta um só cesto para completar o monte e eu paro, fui eu que parei.',autor:'Confúcio',nota:'Analectos 9.18',
 desafio:'Dez cestos fazem o monte. Pare só se for para calçar.',dica:'Leve o torrão até a borda e toque CALÇAR para despejar. Cuidado com o guindaste.',bot:'cestos',
 terr:'4@0.02 8@0.16 4@0.2 2@0.02 8@0',food:'',vis:6,semFim:1,
 inicio(G){G.st={postos:0,g:0};G.vol=.12},
 antes(G,h,env){const s=G.st;s.g=(s.g+h.DT)%9;const desce=s.g>6.5;env.forca*=1-s.postos*.028;env.muro=18;
  if(desce&&Math.abs(G.x-9)<1.1&&!G.calcado){h.aviso('O guindaste derrubou o torrão!');h.fx('tombo');G.x=2;G.v=0;G.ck=2;G.marcaCalco=null;G.calcado=true;h.sorrir()}
  if(s.g>5&&s.g-h.DT<=5){h.aviso('Guindaste! Espere calçado.',1.6);h.fx('vento',.4)}},
 calca(G,h){if(G.x>14.6){const s=G.st;s.postos++;h.fx('calco');h.fx('cresce',1);h.poeira(17.6,24,'#8a5a2a');h.treme(.15);
     if(s.postos>=10){h.chegar();return true}h.aviso(s.postos===9?'Último cesto, o mais pesado!':'Cesto '+s.postos+' no monte.');G.x=2;G.v=0;G.ck=2;G.marcaCalco=null;G.calcado=true;G.folego=Math.min(1,G.folego+.3);G.vol=.12+s.postos*.035;h.solta();return true}},
 mundo(G,h){const c=h.ctx,s=G.st,X=h.sx(18),Y=h.sy(h.alt(18)),U=h.U;
  c.fillStyle='#1c0d06';c.fillRect(X,Y-2,U*2.6,U*1.7);const a=U*1.6*s.postos/10;c.fillStyle='#a8702f';c.fillRect(X,Y+U*1.68-a,U*2.6,a);
  for(let i=0;i<s.postos;i++)h.spr('bola_0',X+U*(.3+(i%5)*.5),Y+U*(1.45-Math.floor(i/5)*.5),{larg:U*.55});
  h.placa(X-U*.2,Y-U*1.3,s.postos+' / 10 · borda ▸');
  const gx=h.sx(9),sb=s.g>6.5?1:s.g>5?(s.g-5)/1.5*.4:0,yc=h.sy(h.alt(9))-U*(5-4.4*sb);
  if(s.g>5){c.fillStyle='#0007';c.beginPath();c.ellipse(gx,h.sy(h.alt(9)),U*.9,U*.2,0,0,7);c.fill()}},
 frente(G,h){const c=h.ctx,s=G.st,U=h.U,gx=h.sx(9),sb=s.g>6.5?1:s.g>5?(s.g-5)/1.5*.4:0,yc=h.sy(h.alt(9))-U*(5-4.4*sb);
  h.fio(gx,0,gx,yc-U*.5,.9);c.fillStyle='#b4622f';c.fillRect(gx-U*.8,yc-U*.5,U*1.6,U*.8);c.strokeStyle='#3a1a08';c.lineWidth=3;c.strokeRect(gx-U*.8,yc-U*.5,U*1.6,U*.8);for(let i=0;i<3;i++){c.beginPath();c.moveTo(gx-U*.8+i*U*.53,yc-U*.5);c.lineTo(gx-U*.8+i*U*.53,yc+U*.3);c.stroke()}},
 medidor:G=>({texto:'Cestos '+G.st.postos+' de 10'}),bonus:G=>G.quedas===0},

/* 4 */{nome:'Serra com mirante',titulo:'Sobe e desce',frase:'O caminho que sobe e o que desce é um e o mesmo.',autor:'Heráclito',nota:'fragmento DK B60',
 desafio:'Suba, depois desça: o mesmo caminho, ao contrário.',dica:'Na descida, toques em CALÇAR freiam. Devagar nos buracos.',bot:'mirante',
 terr:sobe(6,.19),food:comida(46),vis:5,semFim:1,
 inicio(G){G.st={desce:0,caiu:[],bur:[13,24,35,44],pegou:0,bati:{}}},
 antes(G,h,env){const s=G.st;if(!s.desce){for(let i=0;i<5;i++){const x=9+i*8.5;if(G.x>x&&!s.caiu.some(c=>c.i===i)){s.caiu.push({i,x:x-1});h.perde(.05,8);h.aviso('Caiu um pedaço. Na volta a gente recolhe.')}}return}
   env.semEmpurrar=true;env.semTombo=true;env.grav=1;env.friccao=.05;env.drain=0;G.calcado=false;G.folego=Math.min(1,G.folego+h.DT*.06);
   if(G.v<-3){G.v=-1;h.perde(.12,18);h.fx('tombo');h.treme(.3);h.aviso('Desembestou! Toque CALÇAR para frear.');h.sorrir()}
   if(h.empurrando())env.extra-=.6;
   for(const c of s.caiu)if(!c.ok&&Math.abs(c.x-G.x)<.8){c.ok=1;s.pegou++;G.vol+=.07;h.fx('cresce',1);h.poeira(c.x,8,'#a9783c')}
   s.bur.forEach((x,i)=>{if(!s.bati[i]&&Math.abs(G.x-x)<.3){s.bati[i]=1;if(G.v<-1.7){h.perde(.1,14);h.fx('tombo');h.treme(.25);G.v*=.4;h.aviso('Buraco! Passe devagar.');h.sorrir()}else h.fx('rola',.6)}});
   if(G.x<=2.6){G.x=2.6;G.v=0;h.chegar()}},
 depois(G,h){const s=G.st;if(!s.desce&&G.x>=G.L){s.desce=1;G.v=-.3;G.calcado=false;h.solta();h.aviso('O mirante! Agora é descida. CALÇAR freia.',4);h.fx('topo')}},
 calca(G,h){if(G.st.desce){G.v=Math.min(0,G.v+1);G.folego=Math.max(0,G.folego-.02);h.fx('calco',.6);h.poeira(G.x,5,'#d9b98a');return true}},
 mundo(G,h){const s=G.st;for(const x of s.bur){buraco(h,x,1.1);h.placa(h.sx(x),h.sy(h.alt(x))+h.U*.8,'buraco')}for(const p of s.caiu)if(!p.ok)h.spr('esterco_capivara',h.sx(p.x),h.sy(h.alt(p.x))+3,{larg:h.U*.8,rot:-h.ang(p.x)})},
 medidor:G=>({texto:G.st.desce?'Descida · recolhidos '+G.st.pegou+'/'+G.st.caiu.length:'Subida'}),bonus:G=>G.st.pegou>=4},

/* 5 */{nome:'Curral',titulo:'O bastante',frase:'Nada é suficiente para quem o suficiente é pouco.',autor:'Epicuro',nota:'Sentenças Vaticanas, 68',
 desafio:'Pegue o bastante. Bola gulosa não passa na porteira.',dica:'CALÇAR ergue a bola e pula um monte. A porteira quer entre 34 e 40 cm.',bot:'porteira',
 terr:sobe(9,.17),food:Array.from({length:17},(_,i)=>(i%3?'K':'C')+(7+i*4)).join(' '),vis:4.6,
 inicio(G){G.st={pulo:0,aberta:0,raspou:0,ciclo:false,tentou:0}},
 antes(G,h,env,emp){const s=G.st;s.pulo=Math.max(0,s.pulo-h.DT);env.semComer=s.pulo>0;G.alto=s.pulo>0?Math.sin(s.pulo/.8*3.1416)*.9:0;
  const px=G.L-3,cm=h.cm();if(s.aberta)return;
  if(G.x>px-.9){if(cm>=34&&cm<=40){s.aberta=1;h.fx('topo');h.aviso('Na medida: a porteira abriu.')}
    else{env.muro=px;if(cm>40){if(!s.entalou){s.entalou=1;h.aviso('Entalou! Empurre e solte, várias vezes, para raspar.',4)}
          if(emp&&!s.ciclo)s.ciclo=true;else if(!emp&&s.ciclo){s.ciclo=false;s.raspou++;G.vol=Math.pow((cm-1.2)/40,3);h.fx('escorrega');h.poeira(px,10,'#a9783c')}}
      else{if(!s.tentou){s.tentou=1;h.aviso('Falta peso. Solte, volte um pouco e junte mais.',4);h.sorrir()}
        for(const c of G.coisas)if(c.x>px-9&&c.x<px-2&&G.x<c.x-.8)delete G.feitos[c.id]}}}
  else s.tentou=0},
 calca(G,h){const s=G.st;const alvo=G.coisas.find(c=>!G.feitos[c.id]&&c.x-G.x>-.2&&c.x-G.x<1.8);if(alvo&&!G.calcado){s.pulo=.8;h.fx('danca');return true}},
 mundo(G,h){const px=G.L-3,a=G.st.aberta;h.spr('porteira',h.sx(px+.3),h.sy(h.alt(px))+4,{alt:h.U*3.4,alfa:a?.55:1});if(!a)h.placa(h.sx(px+.3),h.sy(h.alt(px))-h.U*3.6,'34 a 40 cm')},
 frente(G,h){const c=h.ctx,X=h.sx(G.x),Y=h.sy(h.alt(G.x)+(G.alto||0))-h.raio()*h.U;c.setLineDash([6,7]);c.strokeStyle=h.cm()>40?'#ff8a6a':h.cm()>=34?'#8dff9e':'#fffc';c.lineWidth=2.5;c.beginPath();c.arc(X,Y,37/40*h.U,0,7);c.stroke();c.setLineDash([])},
 medidor:()=>({texto:'Ideal: 34 a 40 cm'}),bonus:G=>G.st.raspou===0},

/* 6 */{nome:'Galinheiro ao meio-dia',titulo:'O meu sol',frase:'Sai da frente do meu sol.',autor:'Diógenes',nota:'segundo a anedota (Plutarco; Diógenes Laércio 6.38)',
 desafio:'Fuja da sombra da galinha e fique no sol.',dica:'No sol o fôlego volta. Na sombra, 3 toques em CALÇAR: ele reclama.',bot:'sombra',
 terr:sobe(12),food:comida(95,6),vis:5,
 inicio(G){G.st={gx:9,t:0,fora:0,bicada:0,toques:[],bicadas:0}},
 antes(G,h,env){const s=G.st;s.t+=h.DT;s.fora=Math.max(0,s.fora-h.DT);
  const alvo=G.x+Math.sin(s.t*.55)*3.2+Math.sin(s.t*.23)*1.2;s.gx+=clamp(alvo-s.gx,-.9*h.DT,.9*h.DT);
  const na=!s.fora&&Math.abs(G.x-s.gx)<1.35;G.sombra=na;
  if(na){env.drain*=1.9;env.regen*=.2;s.bicada+=h.DT;if(s.bicada>2.6){s.bicada=0;s.bicadas++;h.perde(.07,10);h.fx('galinha',1);h.aviso('Bicada!');h.sorrir()}}
  else{s.bicada=0;env.drain*=.6;if(!s.fora)G.folego=Math.min(1,G.folego+h.DT*.07)}},
 calca(G,h){const s=G.st;if(!G.sombra)return;s.toques=s.toques.filter(t=>s.t-t<2);s.toques.push(s.t);if(s.toques.length>=3){s.toques=[];s.fora=9;h.aviso('"Sai da frente do meu sol!"',3);h.fx('ofega',1);h.fx('galinha',.6);h.sorrir()}},
 /* a sombra é bem marcada: mancha escura no chão, borda clara e o facho que a projeta */
 mundo(G,h){const s=G.st;if(s.fora)return;const c=h.ctx,U=h.U,x=h.sx(s.gx),y=h.sy(h.alt(s.gx));
  const gy=Math.max(U*2.6,y-U*3.6);const g=c.createLinearGradient(0,gy,0,y);g.addColorStop(0,'rgba(25,10,50,.08)');g.addColorStop(1,'rgba(25,10,50,.45)');c.fillStyle=g;c.beginPath();c.moveTo(x-U*.4,gy);c.lineTo(x+U*.4,gy);c.lineTo(x+U*1.35,h.sy(h.alt(s.gx+1.35)));c.lineTo(x-U*1.35,h.sy(h.alt(s.gx-1.35)));c.fill();
  c.save();c.translate(x,y);c.rotate(-h.ang(s.gx));c.fillStyle='rgba(20,6,40,.72)';c.beginPath();c.ellipse(0,U*.14,U*1.4,U*.3,0,0,7);c.fill();c.setLineDash([8,6]);c.strokeStyle='#d9c2ff';c.lineWidth=2.5;c.stroke();c.setLineDash([]);c.restore();
  h.spr('sombra_galinha',x,y+U*.14,{larg:U*2.7,rot:-h.ang(s.gx)})},
 frente(G,h){const s=G.st;const x=h.sx(s.gx),y=Math.max(h.U*2.6,h.sy(h.alt(s.gx))-h.U*3.6)-(s.fora?h.U*(9-s.fora)*3:0);h.fio(x,0,x,y-h.U,.5);h.spr('galinha_'+((s.t*3|0)%2),x,y,{alt:h.U*1.7})},
 medidor:G=>({texto:G.sombra?'NA SOMBRA':'No sol'}),bonus:G=>G.st.bicadas===0},

/* 7 */{nome:'Campo florido',titulo:'Uma andorinha só',frase:'Uma andorinha só não faz primavera.',autor:'Aristóteles',nota:'Ética a Nicômaco I, 7, 1098a18',
 desafio:'Uma só não basta: junte cinco andorinhas.',dica:'Perto de uma flor, segure CALÇAR para plantar a semente.',bot:'flores',
 terr:'5@0.04 9@0.16 9@0.2 9@0.14 9@0.22 9@0.18 4@0.05 14@0.62 6@0.1',food:comida(48,4),vis:4.6,flores:[9,17,25,33,41,49,52],
 inicio(G){G.st={p:{},n:0,t:0,q:0}},
 antes(G,h,env){const s=G.st;if(s.q<G.quedas){s.q=G.quedas;if(s.n>0&&s.n<5){s.n--;const k=Object.keys(s.p).pop();delete s.p[k];h.aviso('A queda espantou uma andorinha.')}}
  if(s.n>=5){env.grav=.3;env.drain=.25}else if(G.x>53.5){env.muro=56;if(!s.av){s.av=1;h.aviso('Ladeira alta demais. Faltam andorinhas: desça e plante.',4)}}},
 segura(G,h,dt){const s=G.st,i=this.flores.findIndex((x,i)=>!s.p[i]&&Math.abs(x-G.x)<1.6);if(i<0)return false;s.t+=dt;if(s.t>.7){s.t=0;s.p[i]=1;s.n++;h.fx('cresce',1);h.fx('andorinha');h.aviso(s.n>=5?'Cinco! O bando puxa os fios da bola.':'Andorinha '+s.n+' de 5.',3)}return true},
 mundo(G,h){const c=h.ctx,s=G.st;this.flores.forEach((fx,i)=>{const X=h.sx(fx),Y=h.sy(h.alt(fx)),U=h.U,a=!!s.p[i],alt=U*(a?1.7:.75);c.strokeStyle='#2c5a26';c.lineWidth=6;c.lineCap='round';c.beginPath();c.moveTo(X,Y);c.lineTo(X,Y-alt);c.stroke();
   for(let k=0;k<6;k++){const an=k*1.047+h.T*.3,r=U*(a?.34:.17);c.fillStyle=a?['#e8618c','#f4a63a','#c77dff'][i%3]:'#e9e4d0';c.strokeStyle='#3a1a2a';c.lineWidth=2;c.beginPath();c.arc(X+Math.cos(an)*r,Y-alt+Math.sin(an)*r,r*.75,0,7);c.fill();c.stroke()}c.fillStyle='#f6d575';c.beginPath();c.arc(X,Y-alt,U*.12,0,7);c.fill()})},
 frente(G,h){const s=G.st,R=h.raio()*h.U,X=h.sx(G.x),Y=h.sy(h.alt(G.x))-R;for(let i=0;i<s.n;i++){const a=h.T*1.3+i*6.28/s.n,x=X+Math.cos(a)*h.U*1.6,y=Y-h.U*1.9+Math.sin(a)*h.U*.5;if(s.n>=5)h.fio(x,y,X,Y-R,.7);h.spr('andorinha_'+((h.T*7+i|0)%2),x,y,{larg:h.U*.8,flip:Math.sin(a)<0})}
  if(s.t>0){h.ctx.fillStyle='#1a1020cc';h.ctx.fillRect(X-30,Y-R-20,60,8);h.ctx.fillStyle='#8dff9e';h.ctx.fillRect(X-29,Y-R-19,58*s.t/.7,6)}},
 medidor:G=>({texto:'Andorinhas '+G.st.n+' de 5'}),bonus:G=>G.st.n>=6||G.quedas===0},

/* 8 */{nome:'Toca do ladrão',titulo:'Livres os dois',frase:'Querer-se livre é também querer os outros livres.',autor:'Simone de Beauvoir',nota:'Por uma moral da ambiguidade, II',
 desafio:'Solte o ladrão preso: livres, os dois empurram.',dica:'Quando ele der o tranco, toque CALÇAR (solte EMPURRAR).',bot:'ladrao',
 terr:sobe(12,.17),food:comida(95,6),vis:4.2,
 inicio(G){G.st={fase:0,t:0,v:0,solto:0,perdi:0,p:0}},
 antes(G,h,env,emp){const s=G.st;
  if(s.fase===0&&G.x>14){s.fase=1;s.t=0;h.fx('ladrao');h.aviso('O ladrão puxa! No tranco, CALÇAR (não empurre).',4)}
  if(s.fase===1){env.muro=17;s.t+=h.DT;const c=s.t%2.8;G.tranco=c>1.9?2:c>1.2?1:0;if(c<h.DT)s.deu=0;
    if(G.tranco===2&&!s.deu){if(G.calcado){s.deu=1;s.v++;h.fx('calco');h.aviso('Segurou! '+s.v+' de 3');h.sorri(1)}else if(emp){s.deu=1;s.perdi++;G.x=Math.max(2,G.x-1.6);h.perde(.05,8);h.fx('escorrega');h.treme(.2);h.aviso('Ele ganhou esse tranco.');h.sorrir()}else{s.deu=1;s.perdi++;G.x=Math.max(2,G.x-1)}}
    if(s.v>=3){s.fase=2;G.tranco=0;h.aviso('Ele fugiu… e se enroscou numa raiz adiante.',4)}}
  if(s.fase===2&&G.x>30){env.muro=35;if(G.x>31){if(!s.av){s.av=1;h.aviso('Calce a bola e segure EMPURRAR para puxar a raiz.',5)}
      if(G.calcado){env.semEmpurrar=true;if(emp){s.p+=h.DT;h.poeira(36.4,1,'#7a5030');if(s.p>3){s.fase=3;s.solto=1;h.fx('cresce',1);h.fx('ladrao',.6);h.aviso('Livre! Ele empurra com você.',4)}}}}}
  if(s.fase===3){env.forca*=1.45;env.drain*=.55}},
 calca(G,h){if(G.st.fase===1){G.calcado=true;G.v=0;G.ck=G.x;G.marcaCalco=G.x;h.fx('calco');return true}},
 /* o ladrão é sempre desenhado na frente, com folga e um facho de luz, para não ficar encoberto */
 camera:G=>G.st.fase===1?1.1:G.st.fase===2&&G.x>30?1.6:G.st.solto?.7:0,
 frente(G,h){const s=G.st,U=h.U,R=h.raio();const luz=(X,Y)=>{const c=h.ctx,g=c.createRadialGradient(X,Y-U*.8,0,X,Y-U*.8,U*1.5);g.addColorStop(0,'rgba(255,224,160,.6)');g.addColorStop(1,'rgba(255,224,160,0)');c.fillStyle=g;c.fillRect(X-U*1.5,Y-U*2.3,U*3,U*3)};
  if(s.fase===1){const x=G.x+R+1.1+(G.tranco===2?.3:0),X=h.sx(x)+(G.tranco===1?Math.sin(h.T*50)*4:0),Y=h.sy(h.alt(x));luz(X,Y);h.fio(X,0,X,Y-U,.4);h.spr('ladrao_'+(G.tranco===2?1:0),X,Y,{alt:U*1.6,flip:true,rot:-h.ang(x)});if(G.tranco)h.placa(X,Y-U*1.9,G.tranco===2?'TRANCO!':'vai puxar…','#ffb09a')}
  if(s.fase===2){const x=36.4,X=h.sx(x),Y=h.sy(h.alt(x));luz(X,Y);h.spr('raiz',X+U*.5,Y+8,{larg:U*1.7,rot:-h.ang(x)});h.spr('ladrao_'+((h.T*6|0)%2),X-U*.1,Y-U*.25,{alt:U*1.7,rot:-h.ang(x)+Math.sin(h.T*9)*.08});h.placa(X,Y-U*2.2,s.p>0?'puxando '+Math.round(Math.min(1,s.p/3)*100)+'%':'preso!','#f6d575')}
  if(s.solto){const x=G.x+R+.95;h.spr('ladrao_'+((h.T*7|0)%2),h.sx(x),h.sy(h.alt(x)),{alt:U*1.5,flip:true,rot:-h.ang(x)})}},
 medidor:G=>({texto:['No túnel','Cabo de guerra '+G.st.v+'/3','Ele está preso adiante','Dois empurrando'][G.st.fase]}),bonus:G=>G.st.perdi===0},

/* 9 */{nome:'Brejo na chuva',titulo:'O que depende de nós',frase:'Algumas coisas dependem de nós; outras não.',autor:'Epicteto',nota:'Manual, 1',
 desafio:'A chuva não é sua. O calço é.',dica:'O trovão avisa a enxurrada: calce numa laje de pedra.',bot:'chuva',
 terr:sobe(12),food:comida(95,6),vis:4.4,lajes:[8,16,23,31,39,46,54,62,70,78,86,94],
 inicio(G){G.st={t:0,c:[],escorreguei:0}},
 antes(G,h,env){const s=G.st;s.t+=h.DT;const c=s.t%15,av=c>8&&c<=11,en=c>11;G.chuvaN=en?2:1;
  if(av&&c-h.DT<=8){h.aviso('Trovão! Vem enxurrada. Procure uma laje.',2.8);h.fx('trovao');h.clarao()}
  if(en&&c-h.DT<=11)h.fx('chuva',1);
  s.c=s.c.filter(x=>G.x-x<3);
  if(en){env.forca*=.85;const laje=this.lajes.some(x=>Math.abs(G.x-x)<1.3);
    if(G.calcado&&!laje){if(!s.av){s.av=1;s.escorreguei++;h.aviso('Lama! O calço escorregou.');h.fx('escorrega')}G.calcado=false;G.v=-1.1}
    if(!G.calcado){env.extra-=1.5;G.vol=Math.max(h.VOLMIN,G.vol*(1-.012*h.DT))}}else s.av=0},
 calca(G,h){const s=G.st;if(!G.calcado){if(s.c.length>=3){h.aviso('Os 3 calços ficaram para trás. Ande para recuperar.');h.fx('escorrega');return true}s.c.push(G.x)}},
 mundo(G,h){const c=h.ctx,U=h.U;for(const x of this.lajes){c.save();c.translate(h.sx(x),h.sy(h.alt(x)));c.rotate(-h.ang(x));c.fillStyle='#a9a7b6';c.beginPath();c.ellipse(0,U*.08,U*1.25,U*.2,0,0,7);c.fill();c.strokeStyle='#2a2438';c.lineWidth=3;c.stroke();c.restore()}},
 medidor:G=>({texto:'Calços livres '+(3-G.st.c.length)+' de 3'}),bonus:G=>G.st.escorreguei===0},

/* 10 */{nome:'Pedreira',titulo:'O caminho',frase:'O que está no caminho torna-se o caminho.',autor:'adaptado de Marco Aurélio',nota:'Meditações 5.20, na formulação de Gregory Hays',
 desafio:'A pedra no caminho é o seu degrau.',dica:'CALÇAR na frente fixa a pedra. Recue e volte com embalo.',bot:'pedras',
 pedras:[14,27,40,53,64],terr:'14@0.1 0.6@1.1 12.4@0.1 0.6@1.1 12.4@0.12 0.6@1.1 12.4@0.1 0.6@1.1 10.4@0.12 0.6@1.1 8@0.08',food:comida(62,4),vis:4.6,
 inicio(G){G.st={fixa:{},sobe:{},tent:{},primeira:0}},
 antes(G,h,env){const s=G.st;const i=this.pedras.findIndex((x,i)=>!s.sobe[i]);G.prox=i;if(i<0)return;const x=this.pedras[i];env.semDegrau=x;
  const bate=x-h.raio()*.55;
  if(x-G.x<2)env.friccao=.08;
  if(G.x>=bate-.07){if(s.fixa[i]&&G.v>=.95){s.sobe[i]=1;if(!s.tent[i])s.primeira++;G.x=x+.65;h.pulinho();h.fx('rola',1);h.aviso('Subiu o degrau!')}
    else{env.muro=bate-.06;if(G.v>.3){if(s.fixa[i])s.tent[i]=(s.tent[i]||0)+1;h.fx('rola',.5);h.poeira(x,5,'#aaa')}
      if(!s.fixa[i]&&s.av!==1){s.av=1;h.aviso('Toque CALÇAR para fixar a pedra.',3)}
      else if(s.fixa[i]&&!G.calcado&&s.av!==2){s.av=2;h.aviso('Recue (solte) e volte com embalo.',3);h.sorrir()}}}},
 calca(G,h){const i=G.prox;if(i>=0){const x=this.pedras[i];if(!G.st.fixa[i]&&x-G.x<h.raio()*.55+.6){G.st.fixa[i]=1;h.aviso('Pedra firme. Agora recue e volte.',3);h.fx('calco');h.poeira(x,14,'#aaa');return true}}},
 mundo(G,h){const U=h.U;this.pedras.forEach((x,i)=>{const s=G.st,X=h.sx(x+.3),Y=h.sy(h.alt(x));h.spr('pedra',X,Y+U*.1,{larg:U*1.25});if(s.fixa[i]&&!s.sobe[i])h.placa(X,Y-U*1.25,'firme','#d7f0c0')})},
 medidor:G=>({texto:'Degraus '+Object.keys(G.st.sobe).length+' de 5'}),bonus:G=>G.st.primeira>=4},

/* 11 */{nome:'Cânion',titulo:'Ousar',frase:'Não é porque as coisas são difíceis que não ousamos; é porque não ousamos que elas são difíceis.',autor:'Sêneca',nota:'Cartas a Lucílio, 104, 26',
 desafio:'Não hesite: na rampa íngreme, parar é pior.',dica:'No atalho, só solte nas saliências. Hesitar pesa.',bot:'canion',
 terr:'5@0.04 9@0.2 10@0.16 2@0.05 4.5@0.72 1.6@0 4.5@0.72 1.6@0 4.5@0.72 1.6@0 10@0.16 8@0.2 8@0.06',
 longa:'5@0.04 9@0.2 10@0.16 2@0.05 9@0.2 9@0.14 9@0.24 9@0.17 9@0.2 10@0.16 8@0.2 8@0.06',
 food:comida(62),vis:4.4,sal:[[30.5,32.1],[36.6,38.2],[42.7,44.3]],
 inicio(G){G.st={via:-1,medo:0}},
 terreno(G){return G.st.via===1?this.longa:this.terr},
 antes(G,h,env,emp){const s=G.st;if(s.via<0){if(G.x>21){env.muro=24;h.bifurca([['Atalho quase vertical','curto; não pode hesitar'],['Estrada longa','segura e cansativa']],k=>{s.via=k;h.refaz()})}return}
  if(s.via!==0)return;const na=G.x>26&&G.x<42.7,sal=this.sal.some(([a,b])=>G.x>a-.3&&G.x<b);G.saliencia=sal;
  if(na&&!sal){if(emp){s.medo=Math.max(0,s.medo-h.DT*.8);env.forca*=2.1*(1-s.medo*.3);env.drain*=.35}else{if(s.medo<.02){h.aviso('Hesitou! O medo pesa.');h.fx('escorrega')}s.medo=Math.min(1,s.medo+h.DT*.7)}}else s.medo=Math.max(0,s.medo-h.DT)},
 calca(G,h){if(G.st.via===0&&G.x>26&&G.x<42.7&&!G.saliencia){h.aviso('Aqui não dá para calçar. Siga!');h.fx('escorrega');return true}},
 mundo(G,h){if(G.st.via!==0)return;for(const[a,b]of this.sal)h.placa(h.sx((a+b)/2),h.sy(h.alt((a+b)/2))+24,'saliência')},
 frente(G,h){const m=G.st.medo;if(m>0){const c=h.ctx;c.strokeStyle=`rgba(255,120,90,${m})`;c.lineWidth=14*m;c.strokeRect(0,0,h.W,h.H)}},
 medidor:G=>({texto:G.st.via===0?'Medo '+Math.round(G.st.medo*100)+'%':G.st.via===1?'Estrada longa':'Bifurcação adiante'}),bonus:G=>G.st.via===0&&G.quedas===0},

/* 12 */{nome:'Mata na neblina',titulo:'O que é sólido',frase:'Penso, logo existo.',autor:'Descartes',nota:'Discurso do Método, IV',
 desafio:'Duvide do que vê: toque, e o que é real responde.',
 ajusta(G,a){this.fendas.forEach((c,i)=>{if(!G.st.pulou[i]&&Math.abs(c-a)<3)a=c-3});return a},dica:'CALÇAR bate na bola: o eco mostra o que é real. Fendas pedem embalo.',bot:'neblina',
 terr:sobe(12,.16),food:comida(95,6),vis:9,fendas:[18,34,52,66,84],falsas:[11,26,43,60,75,92],
 inicio(G){G.st={eco:0,pulou:{}}},
 antes(G,h){const s=G.st;s.eco=Math.max(0,s.eco-h.DT);this.fendas.forEach((x,i)=>salto(G,h,x,i,.55))},
 calca(G,h){G.st.eco=2.2;G.folego=Math.max(0,G.folego-.04);h.fx('calco',.5);h.fx('eco',1)},
 /* as fendas falsas e as pedras fantasmas somem quando o eco passa; as reais só aparecem nele */
 frente(G,h){const c=h.ctx,s=G.st,U=h.U,X=h.sx(G.x),Y=h.sy(h.alt(G.x))-h.raio()*U;
  if(s.eco<=0)for(const x of this.falsas){buraco(h,x,1.1,.8);h.spr('pedra',h.sx(x+5),h.sy(h.alt(x+5)),{larg:U*1.1,alfa:.6})}
  const g=c.createRadialGradient(X,Y,U*1.3,X,Y,U*4.5);g.addColorStop(0,'rgba(215,220,215,0)');g.addColorStop(1,'rgba(215,220,215,.94)');c.fillStyle=g;c.fillRect(0,0,h.W,h.H);
  if(s.eco>0){c.strokeStyle=`rgba(120,80,20,${s.eco/2.2})`;c.lineWidth=4;c.beginPath();c.arc(X,Y,(2.2-s.eco)*U*4,0,7);c.stroke();this.fendas.forEach((x,i)=>{if(!s.pulou[i]&&perto(G,x,2,8)){buraco(h,x,1.2,Math.min(1,s.eco));h.placa(h.sx(x),h.sy(h.alt(x))-U*.9,'FENDA','#ffb09a')}})}},
 medidor:G=>({texto:G.st.eco>0?'O eco responde':'Neblina'}),bonus:G=>G.quedas===0},

/* 13 */{nome:'Deserto à noite',titulo:'O silêncio',frase:'O silêncio eterno desses espaços infinitos me apavora.',autor:'Pascal',nota:'Pensamentos, 206 (Brunschvicg)',
 desafio:'No silêncio, ande de ouvido: pare para escutar.',
 ajusta(G,a){this.buracos.forEach((c,i)=>{if(!G.st.pulou[i]&&Math.abs(c-a)<3)a=c-3});return a},dica:'Calce e fique quieto: você ouve o vento (buraco) e a areia (descida).',bot:'escuro',
 terr:'5@0.04 12@0.17 9@0.2 5@-0.12 10@0.2 9@0.15 5@-0.1 10@0.2 9@0.18 10@0.2 9@0.16 9@0.2 8@0.05',food:comida(95,6),vis:3,semMusica:1,buracos:[14,29,44,62,82],desc:[26,52],
 inicio(G){G.st={quieto:0,ouvi:{},pulou:{}}},
 antes(G,h,env,emp){const s=G.st;s.quieto=G.calcado&&!emp?s.quieto+h.DT:0;G.raioLuz=clamp(3-Math.max(0,s.quieto-6)*.25,1.5,3);
  if(s.quieto>.8){this.buracos.forEach((x,i)=>{if(!s.pulou[i]&&perto(G,x,0,9)&&!s.ouvi['b'+i]){s.ouvi['b'+i]=1;h.aviso('Vento… há um buraco adiante. Vá com embalo.',3)}});this.desc.forEach((x,i)=>{if(perto(G,x,0,9)&&!s.ouvi['d'+i]){s.ouvi['d'+i]=1;h.aviso('Areia correndo: vem descida.',3)}})}
  if(s.quieto>.8){const b=this.buracos.find((x,i)=>!s.pulou[i]&&perto(G,x,0,9)),d=this.desc.find(x=>perto(G,x,0,9));if(b!=null)h.fx('vento',clamp(1-(b-G.x)/10,.2,1),.8);if(d!=null)h.fx('areia',clamp(1-(d-G.x)/10,.2,1),.8)}
  this.buracos.forEach((x,i)=>salto(G,h,x,i,.55))},
 frente(G,h){const c=h.ctx,s=G.st,U=h.U,X=h.sx(G.x-.8),Y=h.sy(h.alt(G.x))-U,rl=(G.raioLuz||3)+1.8;const g=c.createRadialGradient(X,Y,U*2,X,Y,U*rl);g.addColorStop(0,'rgba(12,12,38,0)');g.addColorStop(1,'rgba(12,12,38,.62)');c.fillStyle=g;c.fillRect(-60,-60,h.W+120,h.H+120);
  /* luar sobre o besouro e a bola */
  c.save();c.globalCompositeOperation='screen';const l=c.createRadialGradient(X,Y,0,X,Y,U*3);l.addColorStop(0,'rgba(150,170,255,.3)');l.addColorStop(.6,'rgba(120,140,230,.16)');l.addColorStop(1,'rgba(120,140,230,0)');c.fillStyle=l;c.fillRect(X-U*3,Y-U*3,U*6,U*6);c.restore();
  this.buracos.forEach((x,i)=>{if(s.ouvi['b'+i]&&!s.pulou[i]&&x>G.x-1){const px=Math.min(h.W-50,h.sx(x)),py=h.sy(h.alt(x))-U*.6;c.strokeStyle='#9fd8ff';c.lineWidth=2;for(let k=0;k<3;k++){const t=(h.T*1.2+k/3)%1;c.globalAlpha=1-t;c.beginPath();c.arc(px,py,6+t*26,0,7);c.stroke()}c.globalAlpha=1;h.placa(px,py-34,'vento','#9fd8ff');if(h.sx(x)<h.W)buraco(h,x,1,.7)}});
  this.desc.forEach((x,i)=>{if(s.ouvi['d'+i]&&G.x<x+4){const px=Math.min(h.W-50,h.sx(x));h.placa(px,h.sy(h.alt(x))-U*1.4,'areia ▾','#f6d575')}})},
 medidor:G=>({texto:G.st.quieto>.8?'Escutando…':'Silêncio'}),bonus:G=>G.quedas<=1},

/* 14 */{nome:'Morro sob as estrelas',titulo:'O céu e a lei',frase:'O céu estrelado sobre mim e a lei moral em mim.',autor:'Kant',nota:'Crítica da Razão Prática, conclusão',
 desafio:'O céu mostra o rumo. A regra que se cumpre é sua.',dica:'Segure CALÇAR para ler o céu. Antes dos ovos, calce e empurre quando ficar verde.',bot:'ovos',
 terr:sobe(12,.19),food:comida(95,6),vis:2.6,ovos:[15,30,46,61,76,90],
 inicio(G){G.st={o:{},olha:0,t:0,esmaguei:0}},
 antes(G,h){const s=G.st;s.t+=h.DT;s.olha=h.segurando()?Math.min(1,s.olha+h.DT*3):Math.max(0,s.olha-h.DT*3);
  G.ovo=this.ovos.findIndex((x,i)=>!s.o[i]&&x-G.x>-.2&&x-G.x<1.8);G.janela=G.ovo>=0&&G.calcado&&(s.t%1.8)<.7;
  this.ovos.forEach((x,i)=>{if(!s.o[i]&&G.x>x&&!G.calcado){s.o[i]=2;s.esmaguei++;h.fx('escorrega');h.poeira(x,8,'#f2b134');h.aviso('Os ovos… ninguém viu. Só você.',3)}})},
 aperta(G,h){if(G.ovo>=0&&G.calcado&&G.janela){G.st.o[G.ovo]=1;h.fx('danca');h.aviso('Desviou dos ovos.');h.sorri(1);G.ovo=-1}},
 segura(){return true},
 mundo(G,h){const c=h.ctx,U=h.U,s=G.st;this.ovos.forEach((x,i)=>{const X=h.sx(x),Y=h.sy(h.alt(x));c.save();c.translate(X,Y);c.rotate(-h.ang(x));if(s.o[i]===1)c.translate(0,U*.45);for(let k=-1;k<=1;k++){c.fillStyle=s.o[i]===2?'#8a6a20':'#f4c430';c.strokeStyle='#3a2a05';c.lineWidth=1.5;c.beginPath();c.ellipse(k*U*.2,-U*(s.o[i]===2?.03:.13),U*.1,U*(s.o[i]===2?.04:.15),0,0,7);c.fill();c.stroke()}c.restore()})},
 frente(G,h){const c=h.ctx,s=G.st,U=h.U;if(G.ovo>=0&&G.calcado){h.placa(h.sx(G.x),h.sy(h.alt(G.x))-h.raio()*U*2-U*.6,G.janela?'AGORA: EMPURRAR':'espere o balanço',G.janela?'#8dff9e':'#f4e4c9')}
  if(s.olha>0){c.fillStyle=`rgba(5,6,30,${.82*s.olha})`;c.fillRect(0,0,h.W,h.H);c.globalAlpha=s.olha;c.strokeStyle='#bcd6ff';c.fillStyle='#fff';c.lineWidth=1.5;const esc=(h.W-40)/16,base=h.H*.45,pt=x=>[20+(x-G.x)*esc,base-(h.alt(x)-h.alt(G.x))*esc*1.2];
    c.beginPath();for(let i=0;i<=8;i++){const[X,Y]=pt(G.x+i*2);i?c.lineTo(X,Y):c.moveTo(X,Y)}c.stroke();for(let i=0;i<=8;i++){const[X,Y]=pt(G.x+i*2);c.beginPath();c.arc(X,Y,3.5,0,7);c.fill()}
    this.ovos.forEach((x,i)=>{if(!s.o[i]&&x>G.x&&x<G.x+16){const[X,Y]=pt(x);h.placa(X,Y-20,'ovos','#f4c430')}});h.placa(h.W/2,base+54,'a constelação desenha o caminho');c.globalAlpha=1}},
 medidor:G=>({texto:'Ovos inteiros '+(6-G.st.esmaguei)+' de 6'}),bonus:G=>G.st.esmaguei===0},

/* 15 */{nome:'Ruínas do templo',titulo:'Compreender',frase:'Não rir, não lamentar, nem detestar, mas compreender.',autor:'Spinoza',nota:'Tratado Político, 1.4 (sobre as ações humanas)',
 desafio:'Não xingue a coluna: entenda o ritmo dela.',dica:'Fique calçado um ciclo inteiro: o padrão aparece no pó. Passe no intervalo.',bot:'colunas',
 terr:sobe(12,.15),food:comida(95,6),vis:5,cols:[16,27,38,49,60,71,83],
 inicio(G){G.st={t:0,obs:0,sabe:0,bati:0}},
 fase(G,i){return((G.st.t+i*2.2)%6)/6},
 antes(G,h,env,emp){const s=G.st;s.t+=h.DT;if(!s.sabe){s.obs=G.calcado&&!emp?s.obs+h.DT:0;if(s.obs>=6){s.sabe=1;h.fx('cresce',1);h.aviso('Você compreendeu o ritmo.',3)}}
  s.imune=Math.max(0,(s.imune||0)-h.DT);this.cols.forEach((x,i)=>{const f=this.fase(G,i);if(f>.62&&f<.82&&Math.abs(G.x-x)<h.raio()*.6+.3&&!s.imune){s.imune=1.5;s.bati++;h.perde(.08,14);h.fx('tombo');h.treme(.3);G.x=x-2.6;G.v=0;G.calcado=true;G.ck=G.x;G.marcaCalco=G.x;h.aviso('A coluna caiu em cima.');h.sorrir()}})},
 mundo(G,h){const U=h.U,c=h.ctx;this.cols.forEach((x,i)=>{const f=this.fase(G,i),X=h.sx(x),Y=h.sy(h.alt(x));let ang=0;if(f>.5&&f<.62)ang=Math.sin(h.T*40)*.05;else if(f>=.62&&f<.82)ang=-1.5*Math.min(1,(f-.62)*14);else if(f>=.82&&f<.95)ang=-1.5*(1-(f-.82)/.13);
   h.spr('coluna',X+U*.6,Y+4,{alt:U*3.4,rot:ang});
   if(G.st.sabe){c.fillStyle='#1a1020';c.fillRect(X-30,Y+14,60,9);c.fillStyle='#e06048';c.fillRect(X-30+60*.62,Y+14,60*.2,9);c.fillStyle='#fff';c.fillRect(X-30+60*f-1.5,Y+11,3,15)}})},
 medidor:G=>({texto:G.st.sabe?'Padrão compreendido':'Observar: '+Math.min(100,Math.round(G.st.obs/6*100))+'%'}),bonus:G=>G.st.bati<=1},

/* 16 */{nome:'Ponte de cordas',titulo:'O pêndulo',frase:'A vida oscila como um pêndulo entre a dor e o tédio.',autor:'Schopenhauer',nota:'O Mundo como Vontade e Representação, §57 (condensada)',
 desafio:'Nem pressa nem pausa: mantenha o pêndulo no meio.',dica:'Empurrar puxa para a DOR, calçar para o TÉDIO. Alterne.',bot:'pendulo',
 terr:'5@0.04 8@0.15 70@0.07 8@0.17 8@0.06',food:comida(90,6),vis:6,
 inicio(G){G.st={n:0,t:0,pontas:0}},
 antes(G,h,env,emp){const s=G.st;s.t+=h.DT;const na=G.x>13&&G.x<83;G.ponte=na;if(!na){s.n*=.98;return}
  const bal=Math.sin(s.t*1.5);env.extra-=bal*.8;s.n+=h.DT*(emp?-.2*(1+Math.max(0,bal)*.7):G.calcado?.19:s.n>0?-.05:.05);env.drain*=.6;
  if(s.n<=-1){s.n=-.4;s.pontas++;G.folego=0;h.aviso('DOR: o fôlego acabou.',3);h.sorrir()}
  if(s.n>=1){s.n=.3;s.pontas++;G.calcado=false;G.v=-1.3;h.fx('escorrega');h.aviso('TÉDIO: ele cochilou e a bola escapou!',3);h.sorrir()}},
 mundo(G,h){const c=h.ctx,U=h.U,b=Math.sin(G.st.t*1.5);for(const x of[22,37,52,67,78]){const X=h.sx(x),Y=h.sy(h.alt(x))+U*2.6;h.spr('cen16_b',X,Y+Math.sin(h.T+x)*4,{alt:U*1.3})}
  for(let x=13;x<=83;x+=.8){const off=Math.sin((x-13)/70*3.1416)*b*U*.25;h.spr('tabua',h.sx(x),h.sy(h.alt(x))+off,{larg:U*.78,rot:-h.ang(x)})}
  c.strokeStyle='#d9ac6a';c.lineWidth=4;c.beginPath();for(let x=13;x<=83;x+=2){const off=Math.sin((x-13)/70*3.1416)*b*U*.25,X=h.sx(x),Y=h.sy(h.alt(x))-U*1.1+off;x===13?c.moveTo(X,Y):c.lineTo(X,Y)}c.stroke()},
 medidor:G=>({texto:G.ponte?'DOR ◂ pêndulo ▸ TÉDIO':'Antes da ponte',ponteiro:(G.st.n+1)/2}),bonus:G=>G.st.pontas===0},

/* 17 */{nome:'Cemitério de bolas',titulo:'Para trás e para a frente',frase:'A vida se entende para trás, mas se vive para a frente.',autor:'Kierkegaard',nota:'Diários, 1843',
 desafio:'Para entender, olhe para trás. Para viver, empurre.',dica:'Na cova, solte EMPURRAR e deixe passar. Segure CALÇAR para dançar e olhar para trás.',bot:'covas',
 terr:sobe(12,.1),food:comida(95,6),vis:1.2,olhaTras:1,
 covas:[10,15,22,28,33,40,46,51,58,64,69,76,82,87,94],
 ajusta(G,a){for(const c of this.covas)if(Math.abs(c-a)<1.5)a=c-1.5;return a},
 inicio(G){G.st={p:{}}},
 antes(G,h,env,emp){this.covas.forEach((x,i)=>{const d=G.x-x;if(Math.abs(d)<.45){env.friccao=0;env.grav=0;if(emp&&Math.abs(d)<.22){h.aviso('Empurrou em cima da cova: afundou.',3);h.tombo()}else if(!emp&&!G.calcado&&Math.abs(G.v)<.05){h.aviso('Sem embalo, afundou.');h.tombo()}}else if(d>.45)G.st.p[i]=1})},
 calca(G,h){if(this.covas.some(x=>Math.abs(x-G.x)<.6)){h.fx('escorrega');return true}},
 mundo(G,h){const U=h.U;this.covas.forEach((x,i)=>{if(!(G.st.p[i]||i<3))return;buraco(h,x,.9);if(G.st.p[i])h.spr('bola_0',h.sx(x),h.sy(h.alt(x))+U*.28,{larg:U*.6,alfa:.8});h.placa(h.sx(x),h.sy(h.alt(x))+U*.9,String(x))});
  for(let x=5;x<G.L;x+=5)h.placa(h.sx(x),h.sy(h.alt(x))+24,'│'+x,'#cbb')},
 medidor:G=>({texto:'Marca '+Math.round(G.x)+' · repete: +5 +7 +6'}),bonus:G=>G.quedas<=1},

/* 18 */{nome:'Festa junina',titulo:'O trono',frase:'No mais alto trono do mundo, ainda nos sentamos sobre o nosso traseiro.',autor:'Montaigne',nota:'Ensaios, III, 13',
 desafio:'Até no trono, sente-se. E não derrube a pompa.',dica:'Honraria enfraquece. CALÇAR faz ele sentar no chão e a pompa cai.',bot:'trono',
 terr:sobe(12,.18),food:comida(95,6),vis:5,honras:[16,42,68],fogos:[24,52,78,90],
 inicio(G){G.st={pompa:0,dadas:{},senta:0}},
 antes(G,h,env){const s=G.st;this.honras.forEach((x,i)=>{if(!s.dadas[i]&&G.x>x){s.dadas[i]=1;s.pompa++;h.fx('topo',.6);h.aviso(['Uma coroa!','Uma faixa!','Uma banda!'][i]+' Ele empina e perde força.',3)}});
  env.forca*=1-s.pompa*.24;env.drain*=1+s.pompa*.35;
  if(s.pompa&&G.calcado){s.senta+=h.DT;if(s.senta>.9){s.pompa=0;s.senta=0;h.fx('risos',1);h.aviso('Sentou no chão. Todo mundo ri.',3);h.sorri(2);G.folego=1}}else s.senta=0;
  for(const x of this.fogos)if(Math.abs(G.x-x)<.8){G.vol=Math.max(h.VOLMIN,G.vol*(1-(Math.abs(G.v)<.35?.09:.01)*h.DT));if(Math.abs(G.v)<.35&&Math.random()<.03){h.aviso('Calor! Não pare na fogueira.');h.fx('ofega')}}},
 mundo(G,h){const U=h.U,c=h.ctx;for(const x of this.fogos){const X=h.sx(x),Y=h.sy(h.alt(x));c.fillStyle='#5a3418';c.fillRect(X-U*.45,Y-U*.16,U*.9,U*.18);for(let k=0;k<3;k++){const f=1+.2*Math.sin(h.T*11+k*2+x);c.fillStyle=['#e8481f','#f7941d','#ffe27a'][k];c.beginPath();c.moveTo(X-U*(.4-k*.1),Y-U*.12);c.quadraticCurveTo(X,Y-U*(1.7-k*.4)*f,X+U*(.4-k*.1),Y-U*.12);c.fill()}}
  h.spr('cen18_a',h.sx(G.L+1.6),h.sy(h.alt(G.L+1.6))+6,{alt:U*3})},
 frente(G,h){const s=G.st,U=h.U,x=G.x-h.raio()-.95,X=h.sx(x),Y=h.sy(h.alt(x))-U*1.6,c=h.ctx;
  if(s.pompa>=1){c.fillStyle='#f2c744';c.strokeStyle='#5a3a08';c.lineWidth=2;c.beginPath();c.moveTo(X-18,Y);c.lineTo(X-20,Y-22);c.lineTo(X-8,Y-10);c.lineTo(X,Y-26);c.lineTo(X+8,Y-10);c.lineTo(X+20,Y-22);c.lineTo(X+18,Y);c.closePath();c.fill();c.stroke()}
  if(s.pompa>=2){c.strokeStyle='#d8343c';c.lineWidth=9;c.beginPath();c.moveTo(X-U*.4,Y+U*.45);c.lineTo(X+U*.6,Y+U*1.1);c.stroke()}
  if(s.pompa>=3)for(let i=0;i<3;i++){const n=(h.T*.8+i/3)%1;c.fillStyle=`rgba(255,240,180,${1-n})`;c.font='22px serif';c.fillText('♪',X-U*.8+i*22,Y-20-n*40)}},
 medidor:G=>({texto:G.st.pompa?'Pompa '+'♛'.repeat(G.st.pompa):'Sem pompa'}),bonus:G=>G.st.pompa===0},

/* 19 */{nome:'Penhasco na tempestade',titulo:'Casco novo',frase:'O que não me mata me fortalece.',autor:'Nietzsche',nota:'Crepúsculo dos Ídolos, Máximas e flechas, 8',
 desafio:'Caia e volte: cada queda deixa casco novo.',dica:'No relâmpago, segure CALÇAR para abaixar. Cada tombo dá uma placa.',bot:'tempestade',
 terr:'5@0.04 9@0.2 9@0.24 9@0.2 9@0.26 9@0.22 12@0.42 8@0.1',food:comida(60),vis:4,
 inicio(G){G.st={t:0,placas:0,q:0}},
 antes(G,h,env){const s=G.st;s.t+=h.DT;if(G.quedas>s.q){s.q=G.quedas;if(s.placas<5){s.placas++;h.aviso('Casco novo: placa '+s.placas+' de 5.',3);h.fx('cresce',1)}}
  G.chuvaN=2;const v=s.t%7,raio=s.t%11;env.drain*=1-s.placas*.08;
  if(v>4.5){if(v-h.DT<=4.5)h.fx('vento',1);G.ventando=1;env.extra-=Math.max(.2,1.9-s.placas*.33)}else G.ventando=0;
  if(raio>9&&raio-h.DT<=9){h.aviso('Relâmpago vindo: segure CALÇAR!',1.8);h.fx('trovao',.4);h.clarao(.3)}
  G.abaixa=h.segurando()&&G.calcado?1:0;
  if(raio<h.DT&&s.t>2){h.clarao(.7);h.fx('trovao',1);h.treme(.3);if(!G.abaixa){h.aviso('O raio pegou!');h.tombo()}}
  if(G.x>50.3){if(s.placas<3){h.tombo();h.aviso('A ventania do alto pede 3 placas. Caiu: casco novo!',3.5)}else env.forca*=.55+s.placas*.2}},
 segura(){return true},
 frente(G,h){const s=G.st,U=h.U,x=G.x-h.raio()-.8,X=h.sx(x),Y=h.sy(h.alt(x))-U*(G.abaixa?.7:1.1),c=h.ctx;for(let i=0;i<s.placas;i++){c.fillStyle='#d9c286';c.strokeStyle='#3a2a10';c.lineWidth=2;c.beginPath();c.ellipse(X-U*.35+i*U*.19,Y-Math.sin(i/4*3.14)*U*.18,U*.12,U*.17,.4,0,7);c.fill();c.stroke()}},
 medidor:G=>({texto:'Placas '+G.st.placas+' (mínimo 3)'}),tolera:5,bonus:G=>G.quedas<=3},

/* 20 */{nome:'Altar do Glorioso',titulo:'Sísifo feliz',frase:'É preciso imaginar Sísifo feliz.',autor:'Albert Camus',nota:'O Mito de Sísifo, última frase',
 desafio:'Entregue a última bola. Depois, bom apetite.',dica:'Só EMPURRAR. Sem como falhar.',bot:'altar',
 terr:'5@0.04 8@0.14 8@0.18 8@0.14 6@0.04',food:comida(30,4),vis:7,semTombo:1,semCalco:1,
 inicio(G){G.st={};G.vol=.45},
 antes(G,h,env){env.drain=.3;env.regen=2;env.semTombo=true;if(!h.empurrando())env.vfixa=0},
 bonus:()=>true}
];
return{F,GANHO}
})();
