/* Fase 23: O Cine Saruê (cinema de rua abandonado).
   Mecânica "cine": luz acesa ou apagada muda o que é sólido. Luz acesa: os móveis do cinema.
   Luz apagada: as pinturas que brilham no escuro. Trocas: cordinha (encostar ou acertar um filhote),
   claquete (cada apertada no pulo troca) e projetor (troca sozinho, no compasso, com aviso).
   Só plataformas de um lado (pisáveis por cima) mudam, então ninguém fica preso dentro de nada. */
(window.EDGAR_FASES=window.EDGAR_FASES||[]).push({ordem:23,fn(api){
  const {G,H,GY,R,C,E,RR,poly,ln,txt,say,spr,snd,puff,hurt,hit,clamp,hh,isTouch}=api;
  const INK='#150a10',VINHO='#6e1f2e',CREME='#f5e6c8',AZUL='#5aa9e6',OURO='#e8b23a',NEON='#7fffe0';
  const S=()=>G.S.cine;
  const later=(ms,f)=>setTimeout(f,ms);
  const PERIODO=108;

  /* ---------- peças ---------- */
  function peca(x,y,w,lado,forma){const p={x,y,w,oculto:1,hid:false,lado,forma,a:0};G.plats.push(p);S().pecas.push(p);return p}
  function chave(o){const k=Object.assign({cd:0,toca:0,puxa:0,ymax:150,set:null,y:96},o);S().chaves.push(k);return k}
  const comida=(ctx,x,y,n,dx,arco)=>{for(let i=0;i<n;i++)ctx.addF(x+i*dx,y-(arco?Math.sin(i/(n-1||1)*Math.PI)*arco:0))};
  const tampa=(x,y)=>S().tampas.push({x,y});
  const dica=(x0,x1,x,y,t)=>S().dicas.push({x0,x1,x,y,t});
  const bicho=(k,x,by,o)=>G.ens.push(Object.assign({x,by,y:by,w:26,h:18,vx:0,x0:x-40,x1:x+40,alive:1,k,sn:0,ph:hh(x)*6,dir:1},o));
  const secao=(x0,x1,luz,cp,queda)=>{S().secoes.push({x0,x1,luz:queda!=null?queda:luz});S().cps.push({x:cp,luz})};

  function troca(v,quieto){
    const s=S();v=v?1:0;if(s.luz===v)return;s.luz=v;aplica();s.flash=10;
    if(!quieto){snd(v?880:180,.07,'square',.06,v?1320:90);later(50,()=>snd(v?660:247,.18,'triangle',.04,v?990:220))}
  }
  function aplica(){const s=S();for(const p of s.pecas){const h=p.lado!==s.luz;if(!h&&p.hid&&G.P&&Math.abs(p.x-G.P.x)<420)puff(p.x+p.w/2,p.y+3,s.luz?CREME:NEON,6,3);p.hid=h}}
  function aciona(k){
    if(k.cd>0)return;
    if(k.set!=null&&S().luz===k.set)return;
    k.cd=36;k.puxa=14;snd(1500,.04,'square',.04,700);
    troca(k.set!=null?k.set:1-S().luz);
  }

  /* ---------- trechos ---------- */
  // abertura: a cordinha no caminho apaga a luz e as estrelas viram chão
  api.trecho('cine:estrelas',ctx=>{
    const x=ctx.x;ctx.gap(x+240,x+540);
    chave({x:x+150,set:0,ymax:236,y:150});
    peca(x+278,196,78,0,'estrela');peca(x+412,188,80,0,'estrela');
    comida(ctx,x+296,170,3,22);comida(ctx,x+430,162,3,22);
    ctx.addB(x+60,GY-12);tampa(x+384,126);
    dica(x-40,x+230,x+150,104,'Luz apagada: o que brilha vira chão');
    secao(x,x+660,1,x+30,0);   // depois de cair ali, a luz volta já apagada
    return x+660});
  // travessia: metade móvel, metade pintura, com a cordinha no meio do salto
  api.trecho('cine:metade',ctx=>{
    const x=ctx.x;ctx.gap(x+170,x+700);
    chave({x:x+80,set:1,ymax:236,y:150});
    peca(x+205,194,70,1,'poltrona');peca(x+320,170,70,1,'camarote');
    chave({x:x+420,ymax:150,y:118});
    peca(x+448,182,100,0,'peixe');peca(x+595,196,78,0,'estrela');
    bicho('cine_mariposa',x+262,122,{});bicho('cine_lanterninha',x+566,132,{});
    comida(ctx,x+218,170,3,22);comida(ctx,x+333,146,3,22);comida(ctx,x+462,156,4,24);
    tampa(x+420,82);
    dica(x-30,x+175,x+100,100,'Puxe a outra cordinha no meio do pulo');
    secao(x,x+800,1,x+30);
    return x+800});
  // claquete: cada apertada no botão de pular troca a luz (o segundo pulo também)
  api.trecho('cine:claquete',ctx=>{
    const x=ctx.x;ctx.gap(x+170,x+800);
    chave({x:x+40,set:1,ymax:236,y:150});
    S().claquetes.push({x0:x+90,x1:x+815});
    peca(x+206,196,72,0,'peixe');peca(x+316,172,72,1,'poltrona');peca(x+426,150,72,0,'estrela');
    peca(x+536,172,72,1,'camarote');peca(x+646,196,76,0,'peixe');
    comida(ctx,x+224,172,2,30);comida(ctx,x+334,148,2,30);comida(ctx,x+444,124,2,30);comida(ctx,x+554,148,2,30);comida(ctx,x+666,172,2,30);
    ctx.addB(x+70,GY-12);tampa(x+462,88);
    dica(x-20,x+180,x+110,100,'CLAQUETE: cada apertada no pulo troca a luz!');
    secao(x,x+900,1,x+30);
    return x+900});
  // projetor: a luz troca sozinha; três estalos avisam
  api.trecho('cine:projetor',ctx=>{
    const x=ctx.x;ctx.gap(x+170,x+830);
    chave({x:x+40,set:1,ymax:236,y:150});
    S().projetores.push({x0:x+90,x1:x+838});
    peca(x+205,196,80,1,'poltrona');peca(x+320,180,82,0,'estrela');
    G.plats.push({x:x+440,y:184,w:66,palco:1});
    peca(x+545,170,82,1,'camarote');peca(x+668,184,82,0,'peixe');
    comida(ctx,x+222,170,3,22);comida(ctx,x+338,154,3,22);comida(ctx,x+562,144,3,22);comida(ctx,x+686,158,3,22);
    tampa(x+472,142);
    dica(x-30,x+175,x+100,100,'O projetor troca sozinho: 3 estalos, e pule');
    secao(x,x+930,1,x+30);
    return x+930});
  // estreia: cordinha só alcançável por filhote, depois duas trocas no ar
  api.trecho('cine:estreia',ctx=>{
    const x=ctx.x;ctx.gap(x+150,x+440);ctx.gap(x+560,x+1080);
    chave({x:x+40,set:1,ymax:236,y:150});
    peca(x+190,196,70,0,'estrela');peca(x+330,188,72,0,'peixe');
    chave({x:x+225,y:92,ymax:104,alvo:1});
    chave({x:x+470,set:1,ymax:236,y:150});
    peca(x+595,194,72,1,'poltrona');
    chave({x:x+704,ymax:156,y:118});
    peca(x+735,180,92,0,'peixe');
    chave({x:x+868,ymax:140,y:104});
    peca(x+900,188,86,1,'camarote');peca(x+1018,200,58,1,'poltrona');
    bicho('cine_lanterninha',x+860,188,{amp:14});bicho('cine_mariposa',x+1000,120,{});
    comida(ctx,x+212,170,2,30);comida(ctx,x+346,162,2,30);comida(ctx,x+750,154,4,22);comida(ctx,x+915,162,3,22);
    ctx.addB(x+50,GY-12);ctx.addB(x+450,GY-12);tampa(x+868,70);
    dica(x-30,x+145,x+100,92,isTouch()?'Alta demais: lance um filhote na cordinha!':'Alta demais: X lança um filhote na cordinha!');
    secao(x,x+470,1,x+30);secao(x+470,x+1200,1,x+450);
    return x+1180});

  /* ---------- bichos ---------- */
  api.inimigo('cine_poltrona',{skin(e,w){
    const m=Math.abs(Math.sin(G.T*.18))*4;
    for(const s of[-1,1]){ln(INK,3.4,s*9,6,s*12+w*s,11);C(s*12+w*s,11,2,OURO)}
    RR(-14,-17-m,28,18,8,INK);RR(-12,-15-m,24,15,7,'#a82a3e');R(-8,-13-m,16,2,'#d45a68');
    for(const s of[-1,1]){C(s*5,-8-m,3.4,CREME);C(s*5+1,-8-m,1.6,INK)}ln(INK,1.8,-9,-13-m,-2,-10-m);ln(INK,1.8,9,-13-m,2,-10-m);
    E(0,1,12,3+m*.6,INK);for(let i=-9;i<9;i+=4.5){poly(CREME,i,-1-m*.3,i+2,2.5,i+4,-1-m*.3);poly(CREME,i,5+m*.3,i+2,2,i+4,5+m*.3)}
    RR(-14,3+m*.3,28,7,3,INK);RR(-12,4+m*.3,24,4,2,'#8a2234')}});
  function voador(e,p,ativo){
    e.x+=e.dir*.55;if(e.x>e.x1||e.x<e.x0)e.dir*=-1;
    e.y=e.by+Math.sin(G.T*.04+e.ph)*(e.amp||22);
    e.on=ativo;
    if(ativo&&hit(p,e))hurt();
    return true}
  api.inimigo('cine_mariposa',{skin(e){const c=G.c,on=S().luz===1,f=on?Math.sin(G.T*.5)*7:5;c.globalAlpha=on?1:.3;
      for(const s of[-1,1]){poly(INK,s*2,-2,s*17,-12-f,s*19,-2-f*.5,s*8,3);poly('#d9c39a',s*3,-2,s*15,-9-f,s*16,-3-f*.5,s*8,1);C(s*11,-4-f*.6,2.4,VINHO);poly('#b89a78',s*3,1,s*13,9,s*5,9)}
      E(0,1,4,8,INK);E(0,1,2.8,6.6,'#8a6a4a');for(const s of[-1,1]){C(s*2,-6,2,on?'#ff5a5a':CREME);ln(INK,1,s,-8,s*6,-13)}
      if(!on)txt('z',8,-12,9,'center',CREME,1);c.globalAlpha=1},
    step(e,p){return voador(e,p,S().luz===1)}});
  api.inimigo('cine_lanterninha',{skin(e){const c=G.c,on=S().luz===0;c.globalAlpha=on?.95:.22;
      const y=Math.sin(G.T*.1)*1.5;
      poly(on?'#bfeee4':CREME,-9,-4+y,-6,-12+y,4,-13+y,9,-4+y,11,9+y,6,6+y,2,11+y,-3,6+y,-8,11+y,-11,6+y);
      R(-8,-15+y,15,4,VINHO);R(-10,-12+y,19,2,INK);R(-3,-19+y,7,5,VINHO);C(0,-13+y,1.6,OURO);
      C(-2,-5+y,2.6,INK);C(5,-5+y,2.6,INK);E(2,1+y,2.4,3,INK);
      ln(INK,3,8,0+y,15,2+y);RR(13,-1+y,9,6,2,INK);R(20,0+y,2,4,OURO);
      if(on){c.globalAlpha=.25;poly('#fff3c8',22,1+y,52,-10+y,52,16+y)}c.globalAlpha=1},
    step(e,p){return voador(e,p,S().luz===0)}});

  /* ---------- ganchos da mecânica ---------- */
  api.mecanica('cine',{
    reset(){G.S.cine={luz:1,pecas:[],chaves:[],dicas:[],cps:[],tampas:[],secoes:[],claquetes:[],projetores:[],t:0,naZona:0,flash:0}},
    build(){
      const s=S(),cps=G.cps,lt=G.letters;
      cps.length=0;for(const q of s.cps)cps.push({x:q.x,hit:0});
      lt.length=0;s.tampas.forEach((t,i)=>lt.push({x:t.x,y:t.y,ch:'EDGAR'[i],got:0,p:{}}));
      let luz=1;for(const q of s.cps)if(G.cp>=q.x)luz=q.luz;s.luz=luz;aplica();
      for(const p of s.pecas)p.a=p.hid?0:1;
    },
    onButton(b){
      const s=S(),p=G.P;
      if(b==='j'){const x=p.x+14;if(s.claquetes.some(z=>x>z.x0&&x<z.x1)){troca(1-s.luz,true);snd(2000,.03,'square',.07,300);later(40,()=>snd(s.luz?880:200,.09,'square',.04,s.luz?1200:120))}}
      return false},
    onHurt(){ // queda: volta a luz do começo daquele trecho, para o caminho se refazer
      const s=S(),p=G.P;if(p.y>H+30){const x=p.safe+14,z=s.secoes.find(z=>x>=z.x0&&x<z.x1);if(z)troca(z.luz);s.t=0;s.naZona=0}
      return false},
    pre(){
      const s=S(),p=G.P,x=p.x+14;
      const z=s.projetores.find(z=>x>z.x0&&x<z.x1);
      if(!z){s.t=0;s.naZona=0;return}
      if(!s.naZona){s.naZona=1;s.t=0;troca(1)}
      s.t++;
      const resto=PERIODO-s.t;
      if(resto===54||resto===36||resto===18)snd(resto===18?1400:1000,.05,'square',.05);
      if(resto<=0){s.t=0;troca(1-s.luz)}
    },
    onToss(o){
      const s=S(),p=G.P;
      if(o.t===1){ // mira assistida na cordinha
        let alvo=null,perto=240;
        for(const k of s.chaves){if(!k.alvo)continue;const d=(k.x-o.x)*p.face;if(d>10&&d<perto){perto=d;alvo=k}}
        if(alvo){const tt=Math.max(20,Math.abs(alvo.x-o.x)/5.2);o.vx=(alvo.x-o.x)/tt;o.g=.22;o.vy=(alvo.y+4-o.y)/tt-.11*(tt+1)}
      }
      for(const k of s.chaves)if(k.alvo&&o.t>2&&Math.abs(k.x-o.x)<18&&Math.abs(k.y+6-o.y)<20){aciona(k);o.st=3;o.t=0}
      return false},
    step(){
      const s=S(),p=G.P;
      if(s.flash>0)s.flash--;
      for(const k of s.chaves){
        if(k.cd>0)k.cd--;if(k.puxa>0)k.puxa--;
        // passar pela cordinha (de qualquer lado) puxa; as de chão só valem encostando
        const toca=p.x<k.x+4&&p.x+p.w>k.x-4&&p.y<k.ymax&&p.y+p.h>k.y-40;
        if(toca&&!k.toca&&!k.alvo)aciona(k);k.toca=toca}
      // sem filhote perto da cordinha alta? um aparece: ninguém fica preso
      if(G.T%90===0&&G.kids-G.tosses.length<=0&&!G.babies.some(q=>!q.got&&Math.abs(q.x-p.x)<360)&&s.chaves.some(k=>k.alvo&&Math.abs(k.x-p.x)<340)){
        const piso=G.plats.find(q=>q.g&&p.x>q.x-60&&p.x<q.x+q.w+60);
        if(piso){G.babies.push({x:clamp(p.x-40,piso.x+14,piso.x+piso.w-14),y:GY-14,got:0,b:G.babies.length,p:{}});G.banner={t:90,a:'Um filhote apareceu!',b:'Ele veio puxar a cordinha'}}}
      // projetor tictaqueando e piano de filme mudo
      if(G.T%11===0&&!s.luz)snd(2600,.012,'square',.006);
      if(G.T%30===0){const m=[262,0,330,392,0,370,349,0,330,262,0,220,247,0,262,0],n=m[(G.T/30)%16|0];if(n)snd(s.luz?n*2:n,.3,'triangle',.012)}
    },
    draw(){
      const s=S(),c=G.c,cam=G.cam,W=G.W,T=G.T,vis=(x,m)=>x>cam-(m||160)&&x<cam+W+(m||160);
      if(!s.luz){c.globalAlpha=.68;R(cam-20,0,W+40,H,'#05040f');c.globalAlpha=1;
        // facho do projetor
        c.globalAlpha=.07+.015*Math.sin(T*.9);poly('#bfe0ff',cam-10,20,cam-10,38,cam+W,GY,cam+W*.35,GY);c.globalAlpha=1}
      // piso: tapete vinho
      for(const p of G.plats){if(!p.g||p.x+p.w<cam||p.x>cam+W)continue;
        const a=Math.max(p.x,cam-30),b=Math.min(p.x+p.w,cam+W+30);
        R(a,p.y,b-a,38,s.luz?'#4a1622':'#1c0a14');R(a,p.y,b-a,5,s.luz?VINHO:'#2e1020');R(a,p.y,b-a,1.4,s.luz?OURO:'#4a5a8a');
        for(let x=Math.ceil(a/40)*40;x<b-12;x+=40){poly(s.luz?'#8a3040':'#2a1222',x,p.y+20,x+8,p.y+12,x+16,p.y+20,x+8,p.y+28);if(!s.luz&&hh(x)<.3)C(x+24,p.y+3,1.3,NEON)}
        for(const ex of[p.x,p.x+p.w-7])if(vis(ex,30)){R(ex,p.y,7,H-p.y,INK);R(ex+2,p.y,3,H-p.y,OURO)}
      }
      // plataformas neutras das partes comuns e o praticável do projetor
      for(const p of G.plats){if(p.g||p.oculto||p.hid||p.x+p.w<cam||p.x>cam+W)continue;
        RR(p.x-3,p.y-1,p.w+6,11,3,INK);RR(p.x-2,p.y,p.w+4,8,3,'#8a6a4a');R(p.x+2,p.y+1,p.w-4,1.6,CREME);for(let x=p.x+6;x<p.x+p.w-6;x+=13)C(x,p.y+5,1.6,OURO)}
      // peças que dependem da luz
      for(const p of s.pecas){p.a+=((p.hid?0:1)-p.a)*.3;if(!vis(p.x))continue;
        if(p.lado===1)movel(p);else pintura(p)}
      // cordinhas
      for(const k of s.chaves)if(vis(k.x))cordinha(k,s);
      // claquetes e projetores
      for(const z of s.claquetes)if(vis(z.x0,200))claquete(z.x0-12,GY-34,s.luz);
      for(const z of s.projetores)if(vis(z.x0,900))projetor(z.x0-24,GY,s);
      // saída
      const fx=G.L.len-104;if(vis(fx,120)){RR(fx-40,GY-134,80,134,30,INK);RR(fx-36,GY-130,72,128,27,VINHO);RR(fx-28,GY-132,56,16,4,'#0d3a24');txt('SAÍDA',fx,GY-124,11,'center','#8dffb0',1)}
    },
    drawTop(){
      const s=S(),p=G.P,T=G.T;
      // brilho no escuro
      if(!s.luz){spr('particles/glow',p.x+14,p.y+6,70,54,'#8fb8ff',.35,1);
        for(const e of G.ens)if(e.alive&&e.on&&e.k==='cine_lanterninha')spr('particles/glow',e.x+13,e.y+9,60,60,NEON,.4,1)}
      // contagem do projetor
      if(s.naZona){const resto=PERIODO-s.t,x=p.x+14,y=p.y-14;if(resto<=54){const n=Math.ceil(resto/18);for(let i=0;i<3;i++){C(x-10+i*10,y,3.6,INK);C(x-10+i*10,y,2.4,i<n?'#ffd23f':'#ffffff30')}}}
      for(const d of s.dicas)if(p.x>d.x0&&p.x<d.x1&&(T%300)<240)say(d.t,d.x,d.y);
    },
    drawFront(){
      const s=S(),c=G.c,W=G.W,T=G.T,o=G.cam*1.2;
      // fileiras de poltronas em primeiro plano
      for(let i=Math.floor(o/54)-1;i*54-o<W+54;i++){const x=i*54-o,y=H-12+hh(i)*5;RR(x+4,y,44,30,16,'#0c0509');R(x+12,y+3,28,1.4,s.luz?'#8a304066':'#4a5a8a44')}
      // poeira no facho e riscos de película
      for(let i=0;i<14;i++){const x=((hh(i)*W*1.3+T*(.2+hh(i+9)*.2)-G.cam*.6)%(W+20)+W+20)%(W+20)-10,y=40+hh(i+3)*170+Math.sin(T*.02+i)*9;C(x,y,.9,s.luz?'#fff3c899':'#bfe0ff66')}
      if(!s.luz){if(T%23<3)R(hh(T>>3)*W,0,1,H,'#ffffff30')}
      if(s.flash){c.globalAlpha=s.flash/10*.18;R(0,0,W,H,s.luz?'#fff3c8':'#000');c.globalAlpha=1}
      // indicador da luz
      const x=W/2,y=H-22;RR(x-44,y-9,88,18,9,'#120914cc');C(x-30,y,5.5,s.luz?'#ffd23f':'#cfe0ff');if(!s.luz)C(x-27,y-2,4.6,'#120914');
      txt(s.luz?'ACESA':'APAGADA',x+9,y+1,11,'center',s.luz?'#ffd23f':'#cfe0ff',1);
    }
  });

  function movel(p){
    const c=G.c,a=p.a,x=p.x,y=p.y,w=p.w;
    if(a>.05){c.globalAlpha=a;
      if(p.forma==='camarote'){RR(x-4,y-1,w+8,10,3,INK);R(x-2,y+1,w+4,6,OURO);R(x+2,y+2,w-4,1.4,CREME);
        poly(INK,x-2,y+9,x+w+2,y+9,x+w-8,y+27,x+8,y+27);poly(VINHO,x+2,y+10,x+w-2,y+10,x+w-10,y+25,x+10,y+25);for(let i=x+14;i<x+w-10;i+=14){C(i,y+16,3,OURO);C(i,y+16,1.2,VINHO)}}
      else{ // fileira de encostos de poltrona
        const n=Math.max(2,Math.round(w/26)),u=w/n;
        for(let i=0;i<n;i++){RR(x+i*u,y-1,u-1,22,8,INK);RR(x+i*u+1.5,y+.5,u-4,19,7,'#a82a3e');R(x+i*u+5,y+3,u-11,1.6,'#e06a70');ln(INK,3,x+i*u+u/2,y+20,x+i*u+u/2,y+32)}
        R(x-2,y+30,w+4,3,INK)}
      R(x,y,w,2,CREME);c.globalAlpha=1}
    if(p.hid){c.setLineDash([3,4]);c.strokeStyle='#d45a68';c.globalAlpha=.55;c.lineWidth=1.2;c.strokeRect(x,y,w,9);c.globalAlpha=1;c.setLineDash([])}
  }
  function pintura(p){
    const c=G.c,x=p.x,y=p.y,w=p.w,on=!p.hid,cor=p.forma==='peixe'?AZUL:NEON;
    if(on){spr('particles/glow',x+w/2,y+6,w*1.5,46,cor,.5*p.a,1)}
    c.globalAlpha=on?1:.55;
    c.strokeStyle=on?cor:'#4a9a98';c.fillStyle=on?cor:'#4a9a98';c.lineWidth=2;c.lineJoin='round';
    c.beginPath();
    if(p.forma==='peixe'){c.moveTo(x,y);c.lineTo(x+w-14,y);c.lineTo(x+w,y-1);c.lineTo(x+w-6,y+9);c.lineTo(x+w,y+19);c.lineTo(x+w-16,y+11);c.quadraticCurveTo(x+w*.4,y+24,x,y);c.closePath()}
    else{c.moveTo(x,y);c.lineTo(x+w,y);c.lineTo(x+w*.72,y+9);c.lineTo(x+w*.82,y+23);c.lineTo(x+w*.5,y+14);c.lineTo(x+w*.18,y+23);c.lineTo(x+w*.28,y+9);c.closePath()}
    if(on){c.globalAlpha=.35;c.fill();c.globalAlpha=1}else c.setLineDash([3,4]);
    c.stroke();c.setLineDash([]);
    if(on){R(x,y-1,w,2.4,'#ffffff');C(x+12,y+6,2.6,'#fff');C(x+13,y+6,1.2,INK)}
    c.globalAlpha=1;
  }
  function cordinha(k,s){
    const c=G.c,d=k.puxa?Math.sin(k.puxa*.5)*5:Math.sin(G.T*.05+k.x)*1.2,baixa=k.ymax>200;
    if(baixa){ // alavanca de chão com placa
      const apaga=k.set===0,ja=s.luz===k.set;
      ln(INK,3,k.x,-4,k.x+d,GY-82);ln(OURO,1.2,k.x,-4,k.x+d,GY-82);
      RR(k.x-25+d,GY-84,50,17,4,INK);R(k.x-22+d,GY-81,44,11,ja?'#3a2a30':apaga?'#2a3a6a':'#8a6a1a');txt(apaga?'APAGA':'ACENDE',k.x+d,GY-75,9,'center',ja?'#a89a90':CREME,1);
      ln(INK,1.6,k.x+d,GY-67,k.x+d,GY-26);C(k.x+d,GY-22,5,INK);C(k.x+d,GY-22,3.4,ja?'#6a5a50':OURO);return}
    ln(INK,3,k.x,-4,k.x+d,k.y);ln(CREME,1.2,k.x,-4,k.x+d,k.y);
    const a=(G.T%50)/50;c.globalAlpha=(1-a)*.8;c.strokeStyle=OURO;c.lineWidth=1.6;c.beginPath();c.arc(k.x+d,k.y+6,8+a*10,0,7);c.stroke();c.globalAlpha=1;
    spr('particles/glow',k.x+d,k.y+6,30,30,OURO,.6,1);
    poly(INK,k.x+d-8,k.y,k.x+d+8,k.y,k.x+d+5,k.y+13,k.x+d-5,k.y+13);poly(OURO,k.x+d-6,k.y+1,k.x+d+6,k.y+1,k.x+d+4,k.y+11,k.x+d-4,k.y+11);
    for(let i=-1;i<=1;i++)ln(VINHO,1.6,k.x+d+i*3,k.y+13,k.x+d+i*4,k.y+21);
  }
  function claquete(x,y,luz){
    ln(INK,4,x,y+10,x,GY);RR(x-17,y-6,34,24,3,INK);R(x-15,y+2,30,14,'#2a2a34');txt('PULO',x,y+9,8,'center',CREME,1);
    const b=Math.sin(G.T*.12)>.8?-.35:0,c=G.c;c.save();c.translate(x-16,y);c.rotate(b);RR(0,-7,33,7,2,INK);for(let i=2;i<30;i+=9)poly(CREME,i,-6,i+4,-6,i+1,-1,i-3,-1);c.restore();
    C(x,y-16,5,luz?'#ffd23f':'#cfe0ff');
  }
  function projetor(x,y,s){
    ln(INK,4,x-8,y,x,y-20,x+8,y);RR(x-17,y-40,34,22,5,INK);RR(x-15,y-38,30,18,4,'#7a6a5a');R(x+17,y-34,8,10,INK);C(x+25,y-29,4,s.luz?'#fff3c8':AZUL);
    for(const [dx,r] of[[-9,10],[10,8]]){C(x+dx,y-48,r,INK);C(x+dx,y-48,r-2.5,'#b8a890');for(let k=0;k<3;k++){const a=G.T*.09+k*2.09;C(x+dx+Math.cos(a)*r*.45,y-48+Math.sin(a)*r*.45,1.6,INK)}}
    const resto=s.naZona?PERIODO-s.t:PERIODO;RR(x-16,y-12,32,5,2,INK);R(x-15,y-11,30*resto/PERIODO,3,resto<=54?'#ff4d6d':OURO);
  }

  /* ---------- cenário: sala de cinema abandonada ---------- */
  api.tema(22,{
    pt:['#f5e6c8','#8a6a4a','#2a1620','#4a2430'],
    atmo:['#ffd9a0',.06,'#00000000'],
    cena(){
      const c=G.c,rnd=api.rnd;
      const t=(s,x,y,sz,col)=>{c.font=sz+'px "Lilita One",sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle=col;c.fillText(s,x,y)};
      R(0,0,1200,GY,'#3a1a24');
      for(let x=0;x<1200;x+=48){R(x,0,24,GY,'#431e29');for(let y=26;y<200;y+=34)poly('#5a2a36',x+36,y-7,x+40,y,x+36,y+7,x+32,y)}
      // duas telas rasgadas
      for(const ox of[130,730]){
        R(ox-16,30,372,136,INK);R(ox,40,340,116,'#cfc4ae');
        for(let i=0;i<70;i++){c.globalAlpha=.08+rnd()*.1;E(ox+rnd()*340,40+rnd()*116,4+rnd()*22,3+rnd()*9,'#6a5a48');c.globalAlpha=1}
        poly('#1c0a10',ox+236,40,ox+258,40,ox+244,78,ox+262,92,ox+238,118,ox+248,86,ox+228,70);
        poly('#1c0a10',ox+40,156,ox+62,118,ox+70,140,ox+92,156);
        t(ox<400?'FIM':'3',ox+170,98,ox<400?46:56,'#5a4a3e');c.strokeStyle='#5a4a3e';c.lineWidth=2;if(ox>400){c.beginPath();c.arc(ox+170,98,40,0,7);c.stroke();ln('#5a4a3e',1,ox+110,98,ox+230,98);ln('#5a4a3e',1,ox+170,48,ox+170,148)}
        // cortinas
        for(const sd of[-1,1]){const x=ox+(sd<0?-16:356);c.fillStyle='#8a2234';c.beginPath();c.moveTo(x,24);c.lineTo(x-sd*48,24);c.quadraticCurveTo(x-sd*22,90,x-sd*14,118);c.quadraticCurveTo(x-sd*34,160,x-sd*30,178);c.lineTo(x+sd*6,178);c.fill();
          c.strokeStyle='#5a1022';c.lineWidth=2.4;for(const q of[.35,.7]){c.beginPath();c.moveTo(x-sd*48*q,26);c.quadraticCurveTo(x-sd*20*q,88,x-sd*12*q,118);c.quadraticCurveTo(x-sd*30*q,160,x-sd*30*q,176);c.stroke()}
          RR(x-sd*24-9,114,18,8,3,OURO)}
        R(ox-70,14,480,14,'#6e1f2e');for(let x=ox-70;x<ox+410;x+=40){E(x+20,28,20,9,'#8a2234');ln(OURO,1.4,x+4,33,x+20,37,x+36,33)}
      }
      // cartazes inventados
      const cart=[['O SARUÊ','QUE SABIA','#2a4a7a'],['NOITE DE','GAMBÁ','#7a2a4a'],['A VOLTA','DO RABO','#2f6a50']];
      for(let i=0;i<3;i++){const x=[28,560,1112][i],y=58;R(x-4,y-4,62,90,OURO);R(x,y,54,82,cart[i][2]);C(x+27,y+30,16,CREME);
        poly(INK,x+14,y+22,x+18,y+12,x+24,y+18);poly(INK,x+40,y+22,x+36,y+12,x+30,y+18);E(x+27,y+33,11,9,'#8d8a96');E(x+27,y+38,6,5,CREME);C(x+23,y+30,2,INK);C(x+31,y+30,2,INK);C(x+27,y+39,1.8,'#ef8fa3');
        t(cart[i][0],x+27,y+60,9,CREME);t(cart[i][1],x+27,y+72,9,OURO)}
      // lustres caídos
      for(let i=0;i<4;i++){const x=i*300+90;ln(INK,1.2,x,0,x+6,24+i%2*12);poly(OURO,x-12,32+i%2*12,x+22,26+i%2*12,x+14,38+i%2*12);for(let k=0;k<4;k++)C(x-8+k*9,42+i%2*12,2,'#cfe0ff')}
      // fileiras de poltronas ao fundo
      for(let r=0;r<3;r++){const y=176+r*17,col=['#2a0f18','#21090f','#19060c'][r];for(let x=-10+r*13;x<1200;x+=27){if(rnd()<.08)continue;RR(x,y+rnd()*3,23,30,9,col);R(x+5,y+3,13,1.4,'#6e1f2e66')}}
      // teias
      c.strokeStyle='#f5e6c833';c.lineWidth=.6;for(const x of[0,600,1200])for(let k=0;k<6;k++){c.beginPath();c.moveTo(x,0);c.lineTo(x+(k-3)*24+10,44-Math.abs(k-3)*7);c.stroke()}
    }
  });

  api.fase({
    sd:23,th:22,dif:2,noch:1,mec:['cine'],
    n:'Fase 23: O Cine Saruê',s:'Acenda e apague: o chão muda junto com a luz',
    seq:['f','cine:estrelas','cine:metade','f','cine:claquete','cine:projetor','cine:estreia'],
    food:['brigadeiro','bolo','paodequeijo'],en:'cine_poltrona',semSaida:1,
    fim:'O letreiro piscou “FIM” e o projetor finalmente dormiu. Na saída dos fundos dá para ouvir rodinhas de skate debaixo do viaduto…',
    final:'O letreiro piscou “FIM” e, pela primeira vez em anos, a plateia vazia pareceu aplaudir. O Edgar saiu de óculos escuros.'
  });
}});
