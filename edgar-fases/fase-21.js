/* Fase 21: O Teatro de Sombras do ateliê.
   Mecânica "teatro": lamparinas projetam a sombra de recortes de papel num telão, e sombra firme vira chão.
   A sombra é calculada de verdade: sombra = lamparina + (recorte - lamparina) x 2.
   Arquivo autônomo: só usa a interface de edgar.html (ver contrato.md). */
(window.EDGAR_FASES=window.EDGAR_FASES||[]).push({ordem:21,fn(api){
  const {G,H,GY,AW,R,C,E,RR,poly,ln,txt,say,spr,snd,puff,hurt,hit,clamp,hh,cat,isTouch}=api;
  const K=2;                                   // ampliação da projeção
  const INK='#1c0f30',COR={quente:'#ffb347',frio:'#5fd3ff',rosa:'#ff8fb1'};
  const S=()=>G.S.teatro;
  const later=(ms,f)=>setTimeout(f,ms);

  /* ---------- peças ---------- */
  function lamp(o){const l=Object.assign({x:0,y:54,cor:'quente',on:1,A:0,vel:0,ph:0},o);l.x0=l.x;l.y0=l.y;S().lamps.push(l);return l}
  function sombra(l,x,y,w,forma,grupo){
    const p={x,y,w,m:1,mx:1,bx:x,by:y,amp:0,sp:0,ph:0,hid:false,oculto:1,sombra:1};
    G.plats.push(p);const s={l,p,x0:x,y0:y,forma,grupo,a:0};S().sombras.push(s);return s}
  const firme=s=>{if(s.grupo){const g=S().grupos[s.grupo];return s.l.on&&g.filter(l=>l.on).length===1}return !!s.l.on};
  function chave(o){const k=Object.assign({r:13,cd:0,enc:0},o);S().chaves.push(k);return k}
  const comida=(ctx,x,y,n,dx,arco)=>{for(let i=0;i<n;i++)ctx.addF(x+i*dx,y-(arco?Math.sin(i/(n-1||1)*Math.PI)*arco:0))};
  const tampa=(x,y)=>S().tampas.push({x,y});

  function acende(l,v){
    if(!!l.on===!!v)return;l.on=v?1:0;
    snd(v?620:300,.06,'square',.05,v?900:200);
    if(v){snd(330,.45,'sine',.05,880);later(120,()=>snd(990,.22,'triangle',.04,1320))}
  }
  function aciona(k){
    if(k.cd>0)return;k.cd=45;k.enc=18;
    snd(180,.05,'square',.06,120);puff(k.x,k.y,COR[k.cor]||'#ffd27a',10);
    k.fn(k);
  }

  /* ---------- trechos ---------- */
  // 1. abre: lamparina acesa, escada de sombras sobre o fosso. Sem texto dá para entender: não há outro caminho.
  api.trecho('teatro:abre',ctx=>{
    const x=ctx.x;ctx.gap(x+140,x+450);
    const l=lamp({x:x+295,y:54});
    sombra(l,x+164,196,66,'livros');sombra(l,x+262,166,70,'nuvem');sombra(l,x+364,192,66,'banco');
    comida(ctx,x+180,176,2,30);comida(ctx,x+278,146,3,20);comida(ctx,x+380,172,2,30);
    tampa(x+297,130);
    S().dicas.push({x0:x-200,x1:x+150,x:x+150,y:150,t:'A sombra é firme: pule nela!'});
    S().cps.push(x+500);
    return x+600});

  // 2. cordão: a lamparina está apagada; o interruptor fica sobre o fosso, só um filhote alcança
  api.trecho('teatro:cordao',ctx=>{
    const x=ctx.x;ctx.gap(x+170,x+480);
    const l=lamp({x:x+330,y:54,on:0,cor:'rosa'});
    sombra(l,x+192,194,64,'folha');sombra(l,x+290,162,64,'banco');sombra(l,x+390,190,68,'livros');
    chave({x:x+273,y:155,cor:'rosa',feito:()=>l.on,fn(){acende(l,1);G.banner={t:90,a:'Acendeu!',b:'A sombra apareceu'}},
      dica:{t:isTouch()?'Lance um filhote no interruptor!':'Aperte X: filhote no interruptor!',x0:-170,x1:-90}});
    ctx.addB(x+60,GY-12);
    comida(ctx,x+205,174,2,30);comida(ctx,x+302,142,2,30);comida(ctx,x+404,170,2,30);
    tampa(x+322,126);
    S().cps.push(x+530);
    return x+620});

  // 3. balanço: a lamparina vai e vem e as sombras andam para o lado contrário
  api.trecho('teatro:balanco',ctx=>{
    const x=ctx.x;ctx.gap(x+140,x+600);
    const l=lamp({x:x+370,y:54,A:48,vel:.021});
    sombra(l,x+200,196,80,'nuvem');sombra(l,x+326,180,80,'barco');sombra(l,x+452,196,82,'nuvem');
    comida(ctx,x+220,170,3,24);comida(ctx,x+346,152,3,22,14);comida(ctx,x+472,170,3,24);
    tampa(x+366,124);
    S().dicas.push({x0:x-90,x1:x+160,x:x+140,y:150,t:'A luz balança, a sombra anda. Espere ela chegar!'});
    S().cps.push(x+650);
    return x+740});

  // 4. o fantoche do Zé Roberto anda na frente da luz: dá para pegar carona nas costas da sombra
  api.trecho('teatro:gato',ctx=>{
    const x=ctx.x;ctx.gap(x+140,x+700);
    const l=lamp({x:x+420,y:54});
    const c={l,a:x+214,b:x+626,x:x+214,dir:1,face:1,pausa:100,passo:0};S().gato=c;
    c.costas=sombra(l,c.x-52,192,104,'gato');c.cabeca=sombra(l,c.x+36,166,40,'cabeca');
    comida(ctx,x+250,150,3,30);comida(ctx,x+420,136,4,28,20);comida(ctx,x+590,150,3,30);
    const passaro={x:x+424,by:142,y:142,w:24,h:20,vx:-.01,x0:0,x1:0,alive:1,k:'passaro',sn:0,ph:2};G.ens.push(passaro);
    tampa(x+424,118);
    S().dicas.push({x0:x-90,x1:x+160,x:x+140,y:128,t:'Suba nas costas da sombra do gato!'});
    S().cps.push(x+750);
    return x+830});

  // 5. duas luzes: acesas juntas, uma apaga a sombra da outra. Deixe só uma.
  api.trecho('teatro:luzes',ctx=>{
    const x=ctx.x;ctx.gap(x+170,x+450);ctx.gap(x+620,x+900);
    const la=lamp({x:x+310,y:54,cor:'quente'}),lb=lamp({x:x+760,y:54,cor:'frio'});
    S().grupos.duas=[la,lb];
    sombra(la,x+200,194,66,'livros','duas');sombra(la,x+330,170,70,'nuvem','duas');
    sombra(lb,x+650,190,66,'barco','duas');sombra(lb,x+780,166,70,'folha','duas');
    // cada interruptor alterna entre dois estados que sempre deixam um caminho: nada de beco sem saída
    const poe=e=>{acende(la,e.indexOf('A')>=0);acende(lb,e.indexOf('B')>=0);
      G.banner={t:100,a:e==='AB'?'Duas luzes: sombra fraca':e==='A'?'Só a luz amarela':'Só a luz azul',b:e==='AB'?'Uma apaga a sombra da outra':'A sombra ficou firme'}};
    const prox=ciclo=>{const e=(la.on?'A':'')+(lb.on?'B':''),i=ciclo.indexOf(e);poe(ciclo[(i+1)%ciclo.length])};
    chave({x:x+112,y:124,cor:'frio',rot:'azul',fn(){prox(['A','AB'])},
      dica:{t:'Luz demais apaga a sombra. Desligue a azul!',x0:-160,x1:40,se:()=>la.on&&lb.on}});
    chave({x:x+535,y:120,cor:'quente',rot:'troca',fn(){prox(['B','A'])},
      dica:{t:'Troque de luz aqui!',x0:-105,x1:30,se:()=>!(lb.on&&!la.on)}});
    ctx.addB(x+50,GY-12);
    comida(ctx,x+215,172,2,30);comida(ctx,x+345,148,2,34);comida(ctx,x+665,168,2,30);comida(ctx,x+795,144,2,34);
    tampa(x+714,128);
    S().cps.push(x+490,x+950);
    return x+1000});

  /* ---------- formas de papel: o topo é sempre reto, em (x,y), largura w ---------- */
  function forma(c,tipo,x,y,w){
    const h=w*.36;c.beginPath();
    if(tipo==='nuvem'){c.moveTo(x+4,y);c.lineTo(x+w-4,y);c.quadraticCurveTo(x+w+7,y+h*.35,x+w*.86,y+h*.6);c.quadraticCurveTo(x+w*.78,y+h*1.15,x+w*.6,y+h*.8);c.quadraticCurveTo(x+w*.48,y+h*1.25,x+w*.32,y+h*.82);c.quadraticCurveTo(x+w*.16,y+h*1.1,x+w*.12,y+h*.6);c.quadraticCurveTo(x-7,y+h*.4,x+4,y)}
    else if(tipo==='barco'){c.moveTo(x,y);c.lineTo(x+w,y);c.quadraticCurveTo(x+w*.92,y+h*.95,x+w*.7,y+h);c.lineTo(x+w*.24,y+h);c.quadraticCurveTo(x+w*.06,y+h*.8,x,y)}
    else if(tipo==='folha'){c.moveTo(x,y);c.lineTo(x+w,y);c.bezierCurveTo(x+w*.8,y+h*.9,x+w*.45,y+h*1.2,x+w*.1,y+h*.55);c.lineTo(x-w*.06,y+h*.72);c.lineTo(x+w*.03,y+h*.3);c.closePath()}
    else if(tipo==='banco'){c.moveTo(x,y);c.lineTo(x+w,y);c.lineTo(x+w,y+h*.34);c.lineTo(x+w*.88,y+h*.34);c.lineTo(x+w*.95,y+h*1.2);c.lineTo(x+w*.82,y+h*1.2);c.lineTo(x+w*.74,y+h*.34);c.lineTo(x+w*.26,y+h*.34);c.lineTo(x+w*.18,y+h*1.2);c.lineTo(x+w*.05,y+h*1.2);c.lineTo(x+w*.12,y+h*.34);c.lineTo(x,y+h*.34);c.closePath()}
    else{c.moveTo(x,y);c.lineTo(x+w,y);c.lineTo(x+w,y+h*.34);c.lineTo(x+w*.92,y+h*.38);c.lineTo(x+w*.92,y+h*.68);c.lineTo(x+w*.98,y+h*.72);c.lineTo(x+w*.98,y+h);c.lineTo(x+w*.04,y+h);c.lineTo(x+w*.04,y+h*.7);c.lineTo(x+w*.1,y+h*.66);c.lineTo(x+w*.1,y+h*.38);c.lineTo(x+w*.02,y+h*.34);c.closePath()}
  }
  /* o gato de recorte. (0,0) = meio das costas; serve para o fantoche (s=.5) e para a sombra (s=1) */
  function gatoForma(x,y,s,face,passo,cor,extra){
    const c=G.c;c.save();c.translate(x,y);c.scale(s*(Math.abs(face)<.12?.12*(face<0?-1:1):face),s);c.fillStyle=cor;c.strokeStyle=cor;c.lineCap='round';c.lineJoin='round';
    // rabo em S
    c.lineWidth=9;c.beginPath();c.moveTo(-46,8);c.bezierCurveTo(-68,6,-66,-22,-54,-30+Math.sin(G.T*.07)*5);c.stroke();
    // pernas articuladas
    c.lineWidth=10;for(const [px,f] of[[-36,0],[-20,3.14],[22,1.6],[38,4.7]]){const b=Math.sin(passo+f)*8;c.beginPath();c.moveTo(px,12);c.lineTo(px+b*.4,26);c.lineTo(px+b,38-Math.max(0,Math.cos(passo+f))*4);c.stroke()}
    // corpo: costas retas (é onde se pisa)
    c.beginPath();c.moveTo(-48,0);c.lineTo(46,0);c.quadraticCurveTo(58,8,50,22);c.quadraticCurveTo(10,32,-42,22);c.quadraticCurveTo(-58,12,-48,0);c.fill();
    // cabeça, com o topo reto onde também dá para pisar
    c.beginPath();c.moveTo(36,-20);c.lineTo(34,-33);c.lineTo(45,-26);c.lineTo(67,-26);c.lineTo(78,-33);c.lineTo(76,-20);c.quadraticCurveTo(83,-2,66,6);c.lineTo(42,6);c.quadraticCurveTo(30,-6,36,-20);c.fill();
    if(extra){const t=(G.T%200)<8;for(const ex of[52,68]){if(t)ln('#ffd23f',1.5,ex-4,-12,ex+4,-12);else{E(ex,-12,4,4.5,'#ffd23f');E(ex,-12,1.2,4,INK)}}
      ln('#ffe3a055',1,70,-4,88,-8);ln('#ffe3a055',1,70,-2,88,2);
      for(const [a,b] of[[-44,4],[-22,16],[26,16],[44,4]]){C(a,b,2.6,'#e8b25a');C(a,b,1,'#6a3d18')}}
    c.restore();
  }

  /* ---------- desenho ---------- */
  function lampD(l){
    const c=G.c,x=l.x,y=l.y,col=COR[l.cor];
    ln('#2a1208',1.6,l.x0,-8,x,y-12);
    if(l.on){spr('particles/glow',x,y+5,70,70,col,.85,1);spr('particles/glow',x,y+4,30,30,'#fff6d8',.9,1)}
    poly('#2a1208',x-16,y+6,x+16,y+6,x+8,y-12,x-8,y-12);poly('#c99a3e',x-14,y+4,x+14,y+4,x+7,y-10,x-7,y-10);
    poly('#f0cf7a',x-11,y+2,x-7,y+2,x-3,y-9,x-6,y-9);R(x-4,y-15,8,4,'#8a6426');R(x-15,y+3,30,3,col);
    E(x,y+8,7,4,l.on?'#fff3c8':'#6b5a66');
    for(let k=-1;k<=1;k++)C(x+k*8,y-2,1,'#6a3d18');
  }
  function feixes(s){
    const c=G.c,l=s.l,p=s.p;if(!l.on)return;
    const col=COR[l.cor],g=c.createLinearGradient(0,l.y,0,p.y);g.addColorStop(0,col+'70');g.addColorStop(1,col+'10');
    c.globalCompositeOperation='lighter';c.globalAlpha=firme(s)?.6:.35;
    c.fillStyle=g;c.beginPath();c.moveTo(l.x-5,l.y+8);c.lineTo(l.x+5,l.y+8);c.lineTo(p.x+p.w,p.y+8);c.lineTo(p.x,p.y+8);c.closePath();c.fill();
    c.globalAlpha=1;c.globalCompositeOperation='source-over';
  }
  function recorte(s){                                  // o papel pendurado entre a luz e o telão
    const c=G.c,l=s.l,p=s.p;
    const cx=l.x+(p.x+p.w/2-l.x)/K,cy=l.y+(p.y-l.y)/K,w=p.w/K;
    ln('#4a2a1ccc',.8,cx-w*.3,-4,cx-w*.3,cy);ln('#4a2a1ccc',.8,cx+w*.3,-4,cx+w*.3,cy);
    const cor={livros:'#d9534f',nuvem:'#f7efe0',banco:'#c9853a',folha:'#5fae6a',barco:'#4f86c6'}[s.forma]||'#d9534f';
    forma(c,s.forma,cx-w/2,cy,w);c.fillStyle=cor;c.fill();c.strokeStyle='#2a1208';c.lineWidth=1.4;c.stroke();
    R(cx-w/2+2,cy+1,w-4,1.4,'#ffffff77');C(cx-w*.3,cy+3,1.6,'#ffd27a');C(cx+w*.3,cy+3,1.6,'#ffd27a');
  }
  function sombraD(s){
    const c=G.c,p=s.p,on=firme(s);s.a+=((on?1:0)-s.a)*.12;
    if(s.forma==='gato'||s.forma==='cabeca')return;
    if(s.a>.03){
      c.globalAlpha=.22*s.a;forma(c,s.forma,p.x-5,p.y+1,p.w+10);c.fillStyle=INK;c.fill();
      c.globalAlpha=.95*s.a;forma(c,s.forma,p.x,p.y,p.w);c.fillStyle=INK;c.fill();
      c.globalAlpha=s.a;RR(p.x-1,p.y-1,p.w+2,3,1.5,'#ffe3a0');
      if(s.grupo)R(p.x+4,p.y+3,p.w-8,1.5,COR[s.l.cor]);
      c.globalAlpha=1;
    }
    if(!on){c.setLineDash([4,4]);c.lineDashOffset=-G.T*.2;forma(c,s.forma,p.x,p.y,p.w);
      if(s.l.on){c.globalAlpha=.22;c.fillStyle=INK;c.fill()}
      c.globalAlpha=.75;c.strokeStyle='#4a2350';c.lineWidth=1.5;c.stroke();c.setLineDash([]);c.lineDashOffset=0;c.globalAlpha=1}
  }
  function gatoD(g){
    const c=G.c,cost=g.costas.p,cx=cost.x+52,passo=g.passo;
    c.globalAlpha=.2;gatoForma(cx-5,193,1.06,g.face,passo,INK);c.globalAlpha=.95;gatoForma(cx,192,1,g.face,passo,INK,1);c.globalAlpha=1;
    RR(cost.x,cost.y-1,cost.w,3,1.5,'#ffe3a0');RR(g.cabeca.p.x,g.cabeca.p.y-1,g.cabeca.p.w,3,1.5,'#ffe3a0');
    // o fantoche de papel, na vareta
    const l=g.l,fx=l.x+(cx-l.x)/K,fy=l.y+(192-l.y)/K;
    ln('#4a2a1c',1.4,fx,-4,fx,fy+2);
    gatoForma(fx,fy,1/K,g.face,passo,'#e58a2e',0);
    for(const [a,b] of[[-20,2],[-8,9],[14,9],[22,2]])C(fx+a*g.face,fy+b,1.3,'#5a2c0c');
    C(fx+29*g.face,fy-6,1.4,'#15121a');
  }
  function chaveD(k){
    const c=G.c,feito=k.feito&&k.feito(),col=COR[k.cor]||'#ffd27a',bal=Math.sin(G.T*.05+k.x)*1.5,y=k.y+(k.enc>0?4:0);
    ln('#2a1208',2,k.x,-6,k.x+bal,y-12);
    if(!feito){const q=(G.T%60)/60;c.globalAlpha=1-q;c.strokeStyle=col;c.lineWidth=2;c.beginPath();c.arc(k.x+bal,y,13+q*12,0,7);c.stroke();c.globalAlpha=1;spr('particles/glow',k.x+bal,y,46,46,col,.7,1)}
    C(k.x+bal,y,13.5,'#2a1208');C(k.x+bal,y,11.5,'#e0b354');C(k.x+bal,y,8.5,feito?'#7a6a50':col);E(k.x+bal-3,y-3,2.5,1.8,'#ffffffaa');
    // lampadinha no miolo
    C(k.x+bal,y-1,3.6,'#fff6d8');R(k.x+bal-2,y+2,4,3,'#6a3d18');
    ln('#2a1208',1.2,k.x+bal,y+13,k.x+bal*2,y+21);E(k.x+bal*2,y+23,3,4,'#c0392b');
    if(k.rot)txt(k.rot,k.x+bal,y+35,9,'center',col,1);
  }
  function palcoD(){
    const c=G.c,cam=G.cam,W=G.W;
    for(const p of G.plats){if(!p.g||p.x+p.w<cam||p.x>cam+W)continue;
      R(p.x,p.y,p.w,5,'#c98a4b');R(p.x,p.y,p.w,1.6,'#ffe3a0');R(p.x,p.y+5,p.w,2,'#3a1a12');
      for(let x=Math.ceil(Math.max(p.x,cam-30)/34)*34;x<Math.min(p.x+p.w,cam+W+30);x+=34)R(x,p.y+7,1.2,40,'#2a100c88');
      // ribalta: conchas de latão com luz
      for(let x=Math.ceil(Math.max(p.x+14,cam-30)/92)*92;x<Math.min(p.x+p.w-10,cam+W+30);x+=92){
        spr('particles/glow',x,p.y+14,38,30,'#ffcf7a',.55+.08*Math.sin(G.T*.1+x),1);
        c.fillStyle='#b8863a';c.beginPath();c.arc(x,p.y+22,9,Math.PI,0);c.fill();for(let k=-2;k<=2;k++)ln('#6a4418',.8,x,p.y+22,x+k*4,p.y+14);E(x,p.y+13,4,2,'#fff3c8')}
      // cortininha e remate dourado nas bordas do fosso
      for(const ex of[p.x,p.x+p.w-9]){if(ex<cam-20||ex>cam+W+20)continue;R(ex,p.y+5,9,H-p.y,'#7a1830');R(ex+3,p.y+5,2,H-p.y,'#a82a44');R(ex,p.y+5,9,3,'#e0b354');C(ex+4.5,p.y+1,4,'#e0b354');C(ex+3.5,p.y,1.4,'#fff3c8')}
    }
    // fundo do fosso da orquestra
    const g=G.plats.filter(p=>p.g);for(let i=0;i<g.length-1;i++){const a=g[i].x+g[i].w,b=g[i+1].x;if(b<cam||a>cam+W)continue;
      const gd=c.createLinearGradient(0,GY,0,H);gd.addColorStop(0,'#2a0c2400');gd.addColorStop(1,'#0c0412');R(a,GY,b-a,H-GY,gd);
      for(let x=a+40;x<b-30;x+=70){ln('#0c0412',2,x,H,x,GY+20);poly('#0c0412',x-13,GY+22,x+13,GY+16,x+11,GY+27,x-11,GY+32);R(x-9,GY+21,16,1.5,'#f7efe044')}}
  }

  /* ---------- chefão: a sombra gigante do Zé Roberto ---------- */
  const TAM=[1,1.25,1.7,2.15,2.6];
  function golpeAbajur(){
    const b=G.boss;if(!b||b.dead)return;
    if(!b.aberto){if(!G.bubble){G.bubble={t:60,txt:'Agora não! Estou segurando!'};snd(160,.1,'square',.04,120)}return}
    if(b.inv>0){if(!G.bubble)G.bubble={t:50,txt:'Ainda está balançando!'};return}
    puff(b.lx,b.ly,'#ffd27a',22,6);snd(1200,.12,'triangle',.06,500);
    b.st='susto';b.t=70;b.ondas=[];b.aberto=false;S().pata.hid=true;
    api.bossHit('#ffd27a');
    if(!b.dead){G.bubble={t:80,txt:['','Para com essa luz!','Estou murchando!','Ei, meu tamanho!'][b.hp]||'Ai!'};later(150,()=>snd(700,.5,'sawtooth',.04,150))}
  }
  // o braço da sombra sai do ombro do gato até onde ele quer meter a pata
  function braco(b,x,y,w){
    const c=G.c,ox=b.x+b.face*26*b.s,oy=GY-38*b.s+14*b.s;
    c.strokeStyle=INK;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(ox,oy);c.quadraticCurveTo((ox+x)/2,Math.min(oy,y)-55,x,y);c.stroke();
  }
  api.chefe('sombrao',{
    semPlataformas:true,
    falaFim:'Era só um gatinho e uma lâmpada…',
    spawn(L){
      const a=L.len-AW;
      const pata={x:-500,y:GY-44,w:76,hid:true,oculto:1,sombra:1};G.plats.push(pata);S().pata=pata;
      return{k:'sombrao',a,x:L.len-90,y:GY,w:1,h:1,s:TAM[4],hp:4,max:4,inv:0,t:150,st:'espreita',n:0,tx:0,py:-80,ondas:[],aberto:true,lx:a+225,ly:82,face:-1,passo:0}},
    rect:()=>({x:-999,y:-999,w:1,h:1}),          // a sombra não se machuca: o ponto fraco é o abajur
    pos:b=>({x:b.x-10,y:GY-42*b.s}),
    step(b){
      const p=G.P,pata=S().pata;
      b.s+=(TAM[b.hp]-b.s)*.06;
      if(b.dead){pata.hid=true;b.ondas=[];return}
      if(b.inv>0)b.inv--;
      b.lx=b.a+225+Math.sin(G.T*.018)*60;
      b.t--;
      if(b.st==='espreita'){
        const alvo=clamp(p.x+14+(p.x+14<b.x?70:-70),b.a+90,b.a+AW-80);
        b.face=p.x+14<b.x?-1:1;
        if(Math.abs(alvo-b.x)>6){b.x+=Math.sign(alvo-b.x)*(1+(4-b.hp)*.2);b.passo+=.16}
        if(b.t<=0){b.n++;if(b.n%3===0){b.st='onda';b.t=55;snd(110,.5,'sawtooth',.06,220)}else{b.st='mira';b.t=64;snd(420,.15,'square',.04,300)}}
      }else if(b.st==='mira'){
        if(b.t>24)b.tx=clamp(p.x+14,b.a+40,b.a+AW-40);
        b.py=-30+Math.sin(G.T*.3)*3;
        if(b.t<=0){b.st='cai';b.t=10}
      }else if(b.st==='cai'){
        b.py+=(GY-44-b.py)*.42;
        if(b.t<=0){b.st='apoio';b.t=150;b.aberto=true;b.py=GY-44;G.shake=9;snd(80,.3,'sawtooth',.09,40);api.dust(b.tx-20,GY,7);api.dust(b.tx+20,GY,7);
          if(Math.abs(p.x+14-b.tx)<44&&p.y+p.h>GY-46)hurt();
          pata.x=b.tx-38;pata.hid=false}
      }else if(b.st==='apoio'){
        if(b.t<=0){b.st='sobe';b.t=24;pata.hid=true}
      }else if(b.st==='sobe'){
        b.py-=10;if(b.t<=0){b.st='espreita';b.t=55+b.hp*10}
      }else if(b.st==='onda'){
        if(b.t===8){b.ondas=[{x:b.x,v:-(2.4+(4-b.hp)*.2)},{x:b.x,v:2.4+(4-b.hp)*.2}];G.shake=5;snd(160,.35,'triangle',.07,60)}
        if(b.t<=0){b.st='espreita';b.t=110;b.aberto=true}
      }else if(b.t<=0){b.st='espreita';b.t=50}
      for(const o of b.ondas){o.x+=o.v;if(Math.abs(o.x-(p.x+14))<10&&p.y+p.h>GY-12)hurt()}
      b.ondas=b.ondas.filter(o=>o.x>b.a-20&&o.x<b.a+AW+20);
    },
    draw(b){
      const c=G.c;
      if(b.dead){const q=clamp((b.s-1)/1.2,0,1);c.globalAlpha=q*.8;gatoForma(b.x,GY-38*b.s,b.s,b.face,0,INK,1);c.globalAlpha=1;
        cat(b.x,GY-15,1,b.face,{sit:1,dizzy:1});return}
      const s=b.s,treme=b.st==='susto'?Math.sin(G.T*1.4)*4:0,baixa=b.st==='onda'&&b.t>8?(1-(b.t-8)/47)*10:0;
      c.globalAlpha=.16;gatoForma(b.x+treme,GY-38*s+baixa,s*1.07,b.face,b.passo,INK);
      c.globalAlpha=.78;gatoForma(b.x+treme,GY-38*s+baixa,s,b.face,b.passo,INK,1);c.globalAlpha=1;
      // alvo da patada e a pata
      if(b.st==='mira'||b.st==='cai'){const q=1-clamp(b.t/64,0,1);c.globalAlpha=.3+.4*q;E(b.tx,GY+1,20+20*q,5,'#8a0f2a');c.globalAlpha=1;
        if((G.T>>2)%2)txt('!',b.tx,GY-62,24,'center','#ff4d6d',1)}
      if(b.st==='mira'||b.st==='cai'||b.st==='apoio'||b.st==='sobe'){
        const x=b.tx,y=b.py;
        braco(b,x,y+14,24);RR(x-38,y,76,34,15,INK);
        for(let k=-1.5;k<=1.5;k++){C(x+k*18,y+34,10,INK);poly(b.st==='apoio'?'#c9a0d0':'#ff5a5a',x+k*18-4,y+40,x+k*18,y+48,x+k*18+4,y+40)}
        if(b.st==='apoio'&&(b.t>40||(G.T>>3)%2))RR(x-38,y-1,76,3,1.5,'#ffe3a0');
      }
      for(const o of b.ondas){poly(INK,o.x-16,GY,o.x-6,GY-9,o.x,GY-20,o.x+5,GY-8,o.x+16,GY);poly('#ff5a5a',o.x-4,GY-12,o.x,GY-22,o.x+4,GY-12)}
    }
  });

  /* ---------- bichos ---------- */
  api.inimigo('boneco',{skin(e,w){        // sapo de recorte, na vareta, com tachinhas de latão
    ln('#4a2a1c',1.6,0,6,0,12);
    for(const sd of[-1,1]){poly('#2f7a4a',sd*6,2,sd*15,6+w*sd,sd*9,10,sd*3,7);C(sd*7,4,1.5,'#e0b354')}
    E(0,2,11,8,'#2a1208');E(0,2,9.8,6.8,'#4fae62');E(0,5,6,3,'#f2e2b0');
    C(3,-6,4.6,'#2a1208');C(3,-6,3.6,'#f7efe0');C(4,-6,1.6,'#15121a');C(-5,-5,3.6,'#2a1208');C(-5,-5,2.6,'#f7efe0');C(-4.2,-5,1.2,'#15121a');
    ln('#2a1208',1.2,3,2,9,.5)}});
  api.inimigo('passaro',{
    skin(e){const c=G.c,f=Math.sin(G.T*.3)*7;ln('#4a2a1c',1,0,-200,0,-4);
      poly('#2a1208',-13,-1,0,-4,13,-3,19,0,11,2,0,8,-7,3,-18,6);poly('#e2485f',-11,0,0,-3,12,-2,0,6);
      poly('#ff8a9c',-2,-1,-8,-12-f,6,-1);poly('#f7efe0',12,-2,17,0,11,1);C(9,-1,1.2,'#15121a');C(0,0,1.6,'#e0b354')},
    step(e,p){e.y=e.by+Math.sin(G.T*.045+e.ph)*26;if(hit(p,e))hurt();return true}});

  /* ---------- ganchos da mecânica ---------- */
  api.mecanica('teatro',{
    reset(){G.S.teatro={lamps:[],sombras:[],chaves:[],grupos:{},dicas:[],cps:[],tampas:[],gato:null,pata:null,pisou:null}},
    build(){
      const s=S(),cps=G.cps,let_=G.letters;
      cps.length=0;for(const x of s.cps)cps.push({x,hit:0});
      let_.length=0;s.tampas.forEach((t,i)=>let_.push({x:t.x,y:t.y,ch:'EDGAR'[i],got:0,p:{}}));
      for(const z of s.sombras){z.p.hid=!firme(z);z.a=firme(z)?1:0}
    },
    step(){
      const s=S(),p=G.P,T=G.T+1,L=G.L;
      for(const l of s.lamps)if(l.A){l.x=l.x0+Math.sin(T*l.vel+l.ph)*l.A;if(G.T%314===0)snd(150,.25,'sine',.025,110)}
      const g=s.gato;
      if(g){
        if(g.pausa>0)g.pausa--;else{g.x+=g.dir*1.35;g.passo+=.13;if(g.x>=g.b||g.x<=g.a){g.x=clamp(g.x,g.a,g.b);g.dir*=-1;g.pausa=g.dir>0?190:90;if(Math.abs(p.x-g.x)<300){snd(700,.18,'sawtooth',.03,420);later(170,()=>snd(520,.25,'sawtooth',.03,620))}}}
        g.face+=clamp(g.dir-g.face,-.06,.06);
        g.costas.p.bx=g.x-52;g.cabeca.p.bx+=((g.x-20+g.face*56)-g.cabeca.p.bx)*.2;g.costas.p.hid=g.cabeca.p.hid=!g.l.on;
      }
      for(const z of s.sombras){
        if(z.forma!=='gato'&&z.forma!=='cabeca'){z.p.bx=z.x0+(1-K)*(z.l.x-z.l.x0);z.p.by=z.y0+(1-K)*(z.l.y-z.l.y0)}
        const on=firme(z);if(on&&z.p.hid&&Math.abs(z.p.x-p.x)<400)puff(z.p.x+z.p.w/2,z.p.y+4,'#b89ae0',10);
        z.p.hid=!on;
      }
      // pisar numa sombra faz um "fup" de papel
      const sob=p.on&&p.lp&&p.lp.sombra?p.lp:null;if(sob&&sob!==s.pisou){snd(240,.07,'triangle',.05,140);puff(p.x+14,p.y+p.h,'#8a6ab8',3,2)}s.pisou=sob;
      for(const k of s.chaves){if(k.cd>0)k.cd--;if(k.enc>0)k.enc--;
        const toca=Math.abs(k.x-(p.x+14))<k.r+10&&Math.abs(k.y-(p.y+9))<k.r+9;if(toca&&!k.tocando)aciona(k);k.tocando=toca}
      const b=G.boss;
      if(b&&b.k==='sombrao'&&!b.dead&&Math.abs(b.lx-(p.x+14))<20&&Math.abs(b.ly-(p.y+9))<22)golpeAbajur();
      // sem filhote nas costas perto de um interruptor? um aparece: ninguém fica preso
      if(G.T%90===0&&G.kids-G.tosses.length<=0&&!G.babies.some(q=>!q.got&&Math.abs(q.x-p.x)<360)&&(G.lock||s.chaves.some(k=>!(k.feito&&k.feito())&&Math.abs(k.x-p.x)<340))){
        const piso=G.plats.find(q=>q.g&&p.x>q.x-60&&p.x<q.x+q.w+60);
        if(piso){G.babies.push({x:clamp(p.x-40,piso.x+14,piso.x+piso.w-14),y:GY-14,got:0,b:G.babies.length,p:{}});G.banner={t:90,a:'Um filhote apareceu!',b:'Ele veio ajudar com a luz'}}}
      // caixinha de música do teatro, bem baixinha
      if(G.T%24===0){const m=[523,0,659,784,0,880,784,0,659,0,587,523,0,440,523,0],n=m[(G.T/24)%m.length|0];if(n)snd(b?n*.5:n,.32,'sine',.012)}
    },
    onToss(o){
      const s=S(),b=G.boss,p=G.P;
      const alvos=s.chaves.filter(k=>!(k.feito&&k.feito()));
      if(o.t===1){                                     // mira assistida, para acertar no celular
        let alvo=null,perto=330;
        if(b&&b.k==='sombrao'&&!b.dead&&Math.abs(b.lx-o.x)<300)alvo={x:b.lx,y:b.ly,boss:1};
        else for(const k of alvos){const d=(k.x-o.x)*p.face;if(d>20&&d<perto){perto=d;alvo=k}}
        if(alvo){const dx=alvo.x-o.x,tt=Math.max(22,Math.abs(dx)/5.5);
          const ax=alvo.boss?b.a+225+Math.sin((G.T+tt)*.018)*60:alvo.x;   // o abajur balança: mira onde ele vai estar
          o.vx=(ax-o.x)/tt;o.g=.22;o.vy=(alvo.y-o.y)/tt-.11*(tt+1)}
      }
      let acertou=false;
      if(b&&b.k==='sombrao'&&!b.dead&&Math.hypot(b.lx-o.x,b.ly-o.y)<24){golpeAbajur();acertou=true}
      for(const k of alvos)if(Math.hypot(k.x-o.x,k.y-o.y)<22){aciona(k);acertou=true}
      if(acertou){o.st=3;o.t=0}                        // o filhote volta direto para as costas
      return false;
    },
    drawBack(){
      const c=G.c,W=G.W,T=G.T;
      // passarinhos de papel lá no fundo e o foco de luz
      for(let i=0;i<3;i++){const x=((i*260+T*(.25+i*.07)-G.cam*.3)%(W+120)+W+120)%(W+120)-60,y=62+i*17+Math.sin(T*.03+i*2)*6,f=Math.sin(T*.15+i)*5;
        c.globalAlpha=.28;poly('#6a3050',x-9,y,x,y+3,x+9,y,x,y+7);poly('#6a3050',x-2,y+3,x-7,y-5-f,x+4,y+4);c.globalAlpha=1}
      spr('lighting/soft',G.P.x+14-G.cam,G.P.y,230,180,'#ffe2a8',.1,1);
    },
    draw(){
      const s=S(),c=G.c,cam=G.cam,W=G.W,vis=(x,m)=>x>cam-(m||260)&&x<cam+W+(m||260);
      palcoD();
      for(const z of s.sombras)if(vis(z.p.x)){if(z.forma!=='cabeca')feixes(z)}
      for(const z of s.sombras)if(vis(z.p.x))sombraD(z);
      if(s.gato&&vis(s.gato.x,520))gatoD(s.gato);
      for(const z of s.sombras)if(vis(z.p.x)&&z.forma!=='gato'&&z.forma!=='cabeca')recorte(z);
      for(const l of s.lamps)if(vis(l.x))lampD(l);
      for(const k of s.chaves)if(vis(k.x,60))chaveD(k);
      const a=G.L.len-AW;
      if(!G.lock&&vis(a+330,80))cat(a+330,GY-15,1,-1,{sit:1});
    },
    drawTop(){
      const s=S(),p=G.P,b=G.boss;
      if(b&&b.k==='sombrao'){
        const l={x0:b.a+225,x:b.lx,y:b.ly,cor:'quente',on:1};
        const g=G.c;g.globalCompositeOperation='lighter';g.globalAlpha=.09;poly('#ffb347',b.lx-6,b.ly+8,b.lx+6,b.ly+8,b.lx+120,GY,b.lx-120,GY);g.globalAlpha=1;g.globalCompositeOperation='source-over';
        lampD(l);
        if(!b.dead&&!b.aberto){                 // a sombra da pata tampa o abajur
          braco(b,b.lx,b.ly-8,12);RR(b.lx-19,b.ly-16,38,20,9,INK);for(let k=-1;k<=1;k++)C(b.lx+k*12,b.ly+4,6,INK);
          if(!G.bubble&&b.hp<b.max&&G.T%200<130)say('Desvie do golpe!',b.lx,b.ly+52)}
        if(!b.dead&&b.aberto){const q=(G.T%50)/50;g.globalAlpha=1-q;g.strokeStyle='#fff3c8';g.lineWidth=2;g.beginPath();g.arc(b.lx,b.ly,16+q*12,0,7);g.stroke();g.globalAlpha=1;
          if(!G.bubble&&b.hp>0&&G.T%240<170)say('Acerte o abajur!',b.lx,b.ly+52)}
        return}
      for(const d of s.dicas)if(p.x>d.x0&&p.x<d.x1&&(G.T%300)<230)say(d.t,d.x,d.y);
      for(const k of s.chaves){const d=k.dica;if(d&&p.x>k.x+d.x0&&p.x<k.x+d.x1&&(!d.se||d.se())&&!(k.feito&&k.feito())&&(G.T%300)<230)say(d.t,k.x,Math.max(k.y+74,178))}
    },
    drawFront(){
      // plateia de bichos em silhueta, na frente do palco
      const c=G.c,W=G.W,T=G.T,o=G.cam*1.15,passo=46;
      for(let i=Math.floor(o/passo)-1;i*passo-o<W+passo;i++){
        const x=i*passo-o+hh(i)*18,y=H-3-hh(i+5)*7+Math.sin(T*.05+i)*1.2,k=Math.floor(hh(i+2)*4),col='#14081a';
        E(x,y+9,15,10,col);C(x,y,8,col);
        if(k===0){poly(col,x-8,y-3,x-8,y-13,x-1,y-6);poly(col,x+8,y-3,x+8,y-13,x+1,y-6)}
        else if(k===1){C(x-6,y-7,4,col);C(x+6,y-7,4,col)}
        else if(k===2){E(x-4,y-12,2.6,8,col);E(x+4,y-12,2.6,8,col)}
        else{poly(col,x+6,y-2,x+13,y,x+6,y+3)}
        R(x-7,y-4,14,1,'#ffb34740');
      }
    }
  });

  /* ---------- cenário: telão de papel iluminado, moldura e cortinas ---------- */
  api.tema(20,{
    pt:['#ffe3a0','#8a4f33','#3a1a16','#a86a42'],
    atmo:['#ffd79a',.08,'#00000000'],
    cena(){
      const c=G.c,rnd=api.rnd;
      R(0,0,1200,GY,'#35102c');
      const g=c.createRadialGradient(200,95,20,200,95,330);
      for(let i=0;i<3;i++){const x=i*400;const gr=c.createRadialGradient(x+200,96,16,x+200,110,240);gr.addColorStop(0,'#ffe9b4');gr.addColorStop(.6,'#eab676');gr.addColorStop(1,'#a8664c');R(x,18,400,188,gr)}
      // fibras e manchas do papel
      for(let i=0;i<900;i++){const x=rnd()*1200,y=20+rnd()*184;c.globalAlpha=.07+rnd()*.1;ln(rnd()<.5?'#8a4a24':'#fff6d8',.6,x,y,x+rnd()*9-4,y+rnd()*5-2)}c.globalAlpha=1;
      // camadas recortadas: morros, casinhas e árvores, bem claras para as sombras saltarem
      c.fillStyle='#d99a63';c.beginPath();c.moveTo(0,206);for(let x=0;x<=1200;x+=100)c.quadraticCurveTo(x+50,132+(x/100%3)*16,x+100,176);c.lineTo(1200,206);c.fill();
      for(let i=0;i<14;i++){const x=i*86+14,w=40+rnd()*22,h=22+rnd()*26;R(x,200-h,w,h,'#c2794e');poly('#b0663f',x-5,200-h,x+w/2,200-h-18,x+w+5,200-h);for(let k=0;k<2;k++)R(x+8+k*(w-24),206-h,8,10,'#f6d08a')}
      for(let i=0;i<9;i++){const x=i*133+70,h=30+rnd()*30;R(x-2,200-h,4,h,'#a05a36');for(let k=0;k<4;k++)E(x+(k%2?9:-9)*(k<2?1:.4),200-h-k*7,13-k*2,8,'#b36a40')}
      // lua e estrelinhas presas por fios
      for(let i=0;i<3;i++){const x=i*400+300;ln('#7a3a24',.6,x,18,x,48);C(x,62,15,'#fff3cf');C(x+6,58,12,'#f3cf8e')}
      for(let i=0;i<22;i++){const x=rnd()*1200,y=34+rnd()*62;ln('#7a3a2455',.5,x,18,x,y);poly('#fff3cf',x,y-4,x+1.4,y-1,x+4,y,x+1.4,y+1,x,y+4,x-1.4,y+1,x-4,y,x-1.4,y-1)}
      // rodapé de madeira do telão
      R(0,204,1200,GY-204,'#5a2a1e');R(0,204,1200,3,'#c98a4b');R(0,210,1200,1.5,'#2a0f0a');for(let x=10;x<1200;x+=50){RR(x,214,38,14,3,'#6f3724');R(x+2,215,34,1,'#a86a42')}
      // colunas com cortina presa
      for(let i=0;i<3;i++){const x=i*400;
        for(const sd of[-1,1]){c.fillStyle='#8a1c34';c.beginPath();c.moveTo(x,16);c.lineTo(x+sd*46,16);c.quadraticCurveTo(x+sd*30,96,x+sd*12,126);c.quadraticCurveTo(x+sd*26,170,x+sd*30,206);c.lineTo(x,206);c.fill();
          c.strokeStyle='#5c0f24';c.lineWidth=2.4;for(const q of[.35,.68]){c.beginPath();c.moveTo(x+sd*46*q,18);c.quadraticCurveTo(x+sd*30*q,90,x+sd*10,124);c.quadraticCurveTo(x+sd*26*q,168,x+sd*30*q,204);c.stroke()}}
        R(x-8,14,16,190,'#3a1810');R(x-6,14,4,190,'#7a4428');RR(x-15,120,30,9,4,'#e0b354');C(x,133,3.5,'#e0b354');R(x-1.5,135,3,12,'#e0b354')}
      // bambolina de cima com franja dourada
      R(0,0,1200,18,'#6e1228');for(let x=0;x<1200;x+=50){E(x+25,17,27,11,'#8a1c34');c.strokeStyle='#e0b354';c.lineWidth=1.6;c.beginPath();c.ellipse(x+25,17,27,11,0,0,Math.PI);c.stroke();for(let k=8;k<46;k+=5){const t=(k-25)/27,y=17+11*Math.sqrt(Math.max(0,1-t*t));ln('#e0b354',1,x+k,y,x+k,y+4)}}
    }
  });

  api.fase({
    sd:21,th:20,dif:1,noch:1,mec:['teatro'],
    n:'Fase 21: O teatro de sombras',s:'No ateliê, onde a sombra é escura, ela é chão',
    seq:['f','teatro:abre','teatro:cordao','f','teatro:balanco','teatro:gato','teatro:luzes'],
    food:['paodequeijo','brigadeiro','jabuticaba'],en:'boneco',saida:'CORTINA',saidaX:104,
    boss:'sombrao',bn:'A Sombra do Zé Roberto',bs:'acerte o abajur com um filhote para ela encolher',fala:'Olha como eu sou ENORME!',
    fim:'A luz apagou, e o gatão virou um gatinho de papel. Lá fora, o varal balança na noite…',
    final:'A cortina fechou e a plateia aplaudiu de pé. Era só o Zé Roberto e uma lâmpada muito perto. O Edgar agradece, com um pão de queijo em cada mão.'
  });
}});
