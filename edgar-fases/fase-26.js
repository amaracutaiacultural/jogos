/* Fase 26: Temporal no Mangue.
   Mecânica "mare": a maré enche e vaza num ciclo. Por cima das raízes altas só com maré cheia (boiando),
   por baixo da galhada só na vazante. Ventania (baixo segura), raios avisados e, no fim, a maré grande.
   Só andar, pular, baixo e lançar. Arte 100% desenhada em código. */
(window.EDGAR_FASES=window.EDGAR_FASES||[]).push({ordem:26,fn(api){
  const {G,H,GY,R,C,E,RR,poly,ln,txt,say,snd,puff,hurt,hit,clamp,hh}=api;
  const INK='#171022',LAMA='#3a2a1e',VERDE='#3f6b5a',SOL='#e8a33d',BRASA='#ff5e3a';
  const BAIXA=258,CHEIA=170,T1=200,T2=310,T3=540,CICLO=650;
  const S=()=>G.S.mare;
  const suave=k=>k*k*(3-2*k);
  const nivelDe=t=>{const q=t%CICLO;return q<T1?BAIXA:q<T2?BAIXA-(BAIXA-CHEIA)*suave((q-T1)/(T2-T1)):q<T3?CHEIA:CHEIA+(BAIXA-CHEIA)*suave((q-T3)/(CICLO-T3))};
  const faseDe=t=>{const q=t%CICLO;return q<T1?'vazante':q<T2?'sobe':q<T3?'cheia':'desce'};

  /* ---------- peças ---------- */
  const canal=(ctx,a,b)=>{ctx.gap(a,b);S().canais.push({a,b})};
  function balsa(x,w){const p={x,y:250,w,m:1,mx:1,bx:x,by:250,amp:0,sp:0,ph:0,oculto:1};G.plats.push(p);S().balsas.push(p);return p}
  function galho(x,y,w){const p={x,y,w,oculto:1};G.plats.push(p);S().galhos.push(p);return p}
  const raiz=(x,w)=>S().solidos.push({x,y:50,w,h:H,tipo:'raiz'});
  const galhada=(x,w)=>S().solidos.push({x,y:-240,w,h:240+196,tipo:'galhada'});
  const bicho=(k,x,x0,x1,v,o)=>G.ens.push(Object.assign({x,x0,x1,y:GY-20,w:30,h:20,vx:v,alive:1,k,sn:0,t:0},o));
  const comida=(ctx,x,y,n,dx)=>{for(let k=0;k<n;k++)ctx.addF(x+k*(dx||28),y)};
  const tampa=(x,y)=>S().tampas.push({x,y});
  const bebe=(x,y)=>S().bebes.push({x,y});
  const jacare=(a,b)=>S().jacares.push({a,b,x:(a+b)/2,v:1,boca:0,cd:0});

  /* ---------- trechos ---------- */
  api.trecho('mare:chegada',ctx=>{
    const x=ctx.x;canal(ctx,x+280,x+470);balsa(x+343,64);
    bicho('mare_uca',x+170,x+110,x+240,-.8);bicho('mare_uca',x+540,x+500,x+580,.8);
    comida(ctx,x+90,GY-14,4);comida(ctx,x+355,130,3,20);comida(ctx,x+500,GY-14,3);
    bebe(x+60,GY-12);
    S().dicas.push({x0:x-40,x1:x+260,x:x+200,y:150,t:'Maré: veja a régua do lado. Na água o Edgar boia e pula!'});
    return x+620});

  api.trecho('mare:raiz',ctx=>{
    const x=ctx.x;raiz(x+330,44);
    bicho('mare_uca',x+180,x+100,x+270,-1);bicho('mare_uca',x+505,x+480,x+535,.8);
    comida(ctx,x+150,GY-14,4);comida(ctx,x+322,30,3,24);
    tampa(x+352,24);
    S().dicas.push({x0:x+30,x1:x+330,x:x+290,y:130,t:'Raiz alta demais: espere a maré CHEIA e pule boiando.'});
    S().cps.push(x+30,x+430);
    return x+560});

  api.trecho('mare:tunel',ctx=>{
    const x=ctx.x;galhada(x+160,190);
    bicho('mare_aratu',x+100,x+100,x+100,0,{y0:96,y:96,h:20});
    bicho('mare_uca',x+260,x+200,x+310,-.7);
    comida(ctx,x+180,GY-12,5,34);comida(ctx,x+400,GY-14,3);
    bebe(x+40,GY-12);tampa(x+256,GY-16);
    S().dicas.push({x0:x-30,x1:x+150,x:x+150,y:150,t:'Por baixo da galhada só na VAZANTE.'});
    S().dicas.push({x0:x+90,x1:x+300,x:x+220,y:182,t:'Sem pulo aqui: finja de morto ou lance um filhote.'});
    return x+520});

  api.trecho('mare:canal',ctx=>{
    const x=ctx.x;canal(ctx,x+110,x+640);
    balsa(x+200,70);balsa(x+340,56);balsa(x+480,70);jacare(x+130,x+620);
    bicho('mare_siri',x+290,x+270,x+450,1.1,{h:16});bicho('mare_siri',x+440,x+300,x+580,-1.3,{h:16});
    comida(ctx,x+212,128,3,22);comida(ctx,x+350,118,3,20);comida(ctx,x+492,128,3,22);
    tampa(x+368,88);
    S().dicas.push({x0:x-30,x1:x+110,x:x+150,y:150,t:'Jacaré no canal! Fique nas balsas.'});
    S().cps.push(x+40,x+690);
    return x+760});

  api.trecho('mare:raios',ctx=>{
    const x=ctx.x;
    S().raios.push({x:x+150,ph:0},{x:x+290,ph:70},{x:x+430,ph:140});
    bicho('mare_maruim',x+230,x+120,x+340,1,{y:GY-40,h:26});bicho('mare_maruim',x+420,x+330,x+520,-1.2,{y:GY-62,h:26});
    bicho('mare_uca',x+360,x+320,x+420,-1.2);
    comida(ctx,x+100,GY-14,3);comida(ctx,x+200,150,4,26);comida(ctx,x+470,GY-14,3);
    galho(x+205,182,80);bebe(x+60,GY-12);
    S().dicas.push({x0:x-20,x1:x+200,x:x+140,y:140,t:'Chão brilhando é raio. Na ventania, abaixe!'});
    S().ventos.push({a:x,b:x+560});
    return x+580});

  // alternar: passar na vazante e, logo depois, esperar a cheia
  api.trecho('mare:alterna',ctx=>{
    const x=ctx.x;canal(ctx,x+360,x+470);
    galhada(x+120,170);raiz(x+560,44);
    balsa(x+385,60);jacare(x+372,x+458);
    bicho('mare_uca',x+200,x+140,x+270,.9);bicho('mare_aratu',x+330,x+330,x+330,0,{y0:90,y:90,h:20});
    comida(ctx,x+150,GY-12,4,34);comida(ctx,x+552,30,3,24);
    tampa(x+582,24);
    S().cps.push(x+40,x+660);
    S().ventos.push({a:x+300,b:x+700});
    return x+760});

  // a maré grande: sobe sem parar, com um jacaré enorme atrás
  api.trecho('mare:grande',ctx=>{
    const x=ctx.x;canal(ctx,x+110,x+950);
    const g=[[150,202,70],[270,172,62],[385,144,62],[500,172,56],[600,134,56],[708,108,62],[826,134,70]];
    for(const [dx,y,w] of g){galho(x+dx,y,w);ctx.addF(x+dx+w/2-12,y-14);ctx.addF(x+dx+w/2+12,y-14)}
    S().grande={x0:x+40,fim:x+960,on:0,lvl:BAIXA,jx:x-240,cd:0};
    bicho('mare_aratu',x+345,x+345,x+345,0,{y0:40,y:40,h:20});bicho('mare_aratu',x+668,x+668,x+668,0,{y0:30,y:30,h:20});
    tampa(x+736,70);
    S().dicas.push({x0:x-40,x1:x+130,x:x+120,y:130,t:'MARÉ GRANDE! Suba pelos galhos e não pare!'});
    return x+1020});

  /* ---------- bichos ---------- */
  const nada=()=>S().lvl<GY-14;
  api.inimigo('mare_uca',{
    skin(e,w){const c=G.c;if(nada()){c.globalAlpha=.55}
      for(const s of[-1,1]){ln(INK,3.4,s*7,3,s*14,4+w*s,s*16,10);ln('#7a3b2a',1.8,s*7,3,s*14,4+w*s,s*16,10);ln('#7a3b2a',1.8,s*5,5,s*9,10-w*s)}
      E(0,1,12,8,INK);E(0,1,10.6,6.6,'#3d6b8c');E(0,-1,8,3,'#6a9ab8');
      ln('#e8e2d0',1.4,-4,-5,-5,-11);ln('#e8e2d0',1.4,4,-5,5,-11);C(-5,-11,2,'#fff');C(5,-11,2,'#fff');C(-5,-11,1,INK);C(5,-11,1,INK);
      E(13,-4,6,5,INK);E(13,-4,4.8,3.8,BRASA);poly(INK,14,-5,20,-8,18,-3);E(-11,0,3.5,3,BRASA);c.globalAlpha=1},
    step(e){if(nada()){e.x+=e.vx*.3;if(e.x<e.x0||e.x>e.x1){e.vx*=-1;e.x=clamp(e.x,e.x0,e.x1)}return true}return false}});
  api.inimigo('mare_siri',{     // siri-azul nadando na flor d'água
    skin(e){const c=G.c,a=Math.sin(G.T*.3)*3;
      for(const s of[-1,1]){ln('#1f4a7a',2,s*8,1,s*15,3+a*s);E(s*16,4+a*s,3.5,2,'#5fb8ff');ln('#1f4a7a',2,s*7,-2,s*12,-9);E(s*13,-10,4,3,'#d94f7a')}
      E(0,0,13,6.5,INK);E(0,0,11.6,5.2,'#2f7ab8');poly('#2f7ab8',-11,-1,-17,-2,-11,3);poly('#2f7ab8',11,-1,17,-2,11,3);E(0,-2,7,2,'#8fd0ff');
      C(-3.5,-6,1.8,'#fff');C(3.5,-6,1.8,'#fff');C(-3.5,-6,.9,INK);C(3.5,-6,.9,INK)},
    step(e,p){e.x+=e.vx;if(e.x<e.x0||e.x>e.x1){e.vx*=-1;e.x=clamp(e.x,e.x0,e.x1)}
      e.y=Math.min(S().lvl+1,H-14);if(e.sn>0){e.sn--;return true}
      if(hit(p,e)){if(p.sc>0||(p.vy>.5&&p.oy+p.h<=e.y+9)){e.alive=0;p.vy=G.K.j?-9.5:-7;p.dj=0;G.score+=60;snd(320,.15,'square',.05,120);puff(e.x+15,e.y+6,'#5fb8ff',12)}else hurt()}
      return true}});
  api.inimigo('mare_aratu',{    // aratu vermelho que despenca do galho
    skin(e){const c=G.c,cai=e.st===2,treme=e.st===1?Math.sin(G.T*1.7)*2:0;
      ln('#2b1c14',1.2,0,-240,0,-9);
      for(const s of[-1,1])for(let k=0;k<3;k++)ln(INK,1.6,treme+s*6,-2+k*3,treme+s*(13+k),-6+k*5+(cai?-5:0),treme+s*(15+k),k*6);
      RR(treme-10,-8,20,15,5,INK);RR(treme-8.6,-6.6,17.2,12.4,4,BRASA);R(treme-6,-5,12,2.5,'#ffb08a');
      C(treme-4,1,2.4,'#fff');C(treme+4,1,2.4,'#fff');C(treme-4,1.6,1.2,INK);C(treme+4,1.6,1.2,INK);
      for(const s of[-1,1]){E(treme+s*7,10,3.6,4.4,INK);E(treme+s*7,10,2.4,3.2,'#ffd27a')}
      if(e.st===1&&(G.T>>2)%2)txt('!',0,-20,13,'center','#fff',1)},
    step(e,p){
      if(e.sn>0){e.sn--;return true}
      e.st=e.st|0;const chao=Math.min(GY-20,S().lvl-12);
      if(e.st===0){e.y=e.y0;if(Math.abs(p.x+14-(e.x+15))<58){e.st=1;e.t=34;snd(900,.08,'square',.03,1300)}}
      else if(e.st===1){if(--e.t<=0){e.st=2;e.vy=0}}
      else if(e.st===2){e.vy=Math.min(e.vy+.4,7);e.y+=e.vy;if(e.y>=chao){e.y=chao;e.st=3;e.t=46;snd(160,.12,'sawtooth',.05,70);puff(e.x+15,chao+14,'#8a6a4a',8)}}
      else if(e.st===3){e.y=Math.min(e.y,chao);if(--e.t<=0)e.st=4}
      else{e.y-=1.6;if(e.y<=e.y0){e.st=0;e.y=e.y0}}
      if(hit(p,e)){if(p.sc>0||(e.st===3&&p.vy>.5&&p.oy+p.h<=e.y+10)){e.alive=0;p.vy=-8;p.dj=0;G.score+=60;snd(320,.15,'square',.05,120);puff(e.x+15,e.y+8,BRASA,12)}else hurt()}
      return true}});
  api.inimigo('mare_maruim',{   // nuvem de maruim com cara: o fedor espanta
    skin(e){const c=G.c,s=e.sn>0;c.globalAlpha=s?.3:1;
      for(let i=0;i<22;i++){const a=i*1.7+G.T*(.12+(i%5)*.02),r=4+(i*7)%13;const x=Math.cos(a)*r*(s?2:1.2),y=Math.sin(a*1.3)*r*.8*(s?2:1);C(x,y,1.3,INK);if(i%3===0)ln('#ffffffaa',.8,x-2,y-2,x,y)}
      if(!s){C(0,0,6,'#171022cc');poly('#ff3b4e',-4,-2,-1,0,-4,1);poly('#ff3b4e',4,-2,1,0,4,1);ln('#fff',1,-3,3,0,2,3,3)}c.globalAlpha=1},
    step(e,p){if(e.sn>0){e.sn--;return true}
      e.x+=e.vx*.8;if(e.x<e.x0||e.x>e.x1){e.vx*=-1;e.x=clamp(e.x,e.x0,e.x1)}
      if(e.by===undefined)e.by=e.y;e.y=Math.min(e.by+Math.sin(G.T*.05+e.x0)*14,S().lvl-28);
      if(hit(p,e)){if(p.sc>0){e.alive=0;puff(e.x+15,e.y+10,'#9bff6a',14)}else hurt()}
      return true}});

  /* ---------- ganchos ---------- */
  api.mecanica('mare',{
    reset(){G.S.mare={t:0,lvl:BAIXA,fase:'vazante',canais:[],balsas:[],galhos:[],solidos:[],dicas:[],cps:[],tampas:[],bebes:[],jacares:[],raios:[],ventos:[],grande:null,vento:0,ar:0,molhado:0,clarao:0}},
    build(){
      const s=S(),cps=G.cps,let_=G.letters,bb=G.babies;
      cps.length=0;for(const x of s.cps.slice().sort((a,b)=>a-b))cps.push({x,hit:0});
      let_.length=0;s.tampas.forEach((t,i)=>let_.push({x:t.x,y:t.y,ch:'EDGAR'[i],got:0,p:{}}));
      bb.length=0;s.bebes.forEach((b,i)=>bb.push({x:b.x,y:b.y,got:0,b:i,p:{}}));
    },
    gravidade(g){return S().molhado===12&&G.P.vy>-3.5?.4:g},     // dentro d'água o empuxo vence
    step(){
      const s=S(),p=G.P,T=G.T,g=s.grande,cx=p.x+14;
      // maré
      s.t++;
      if(g&&!g.on&&p.x>g.x0){g.on=1;g.lvl=s.lvl;G.shake=8;snd(70,1.2,'sawtooth',.08,200);G.banner={t:100,a:'MARÉ GRANDE!',b:'Suba pelos galhos'}}
      if(g&&g.on){g.lvl=Math.max(132,g.lvl-.2);s.lvl=g.lvl;s.fase='sobe'}
      else{const f=faseDe(s.t),lvl=nivelDe(s.t);s.lvl=lvl;
        if(f!==s.fase){s.fase=f;if(f==='sobe'){snd(180,.9,'sine',.05,460)}else if(f==='desce')snd(460,.9,'sine',.04,180)}}
      const lvl=s.lvl;
      for(const b of s.balsas){b.by=clamp(lvl-6+Math.sin((T+b.bx)*.07)*1.5,140,250)}
      // ventania: avisa e empurra para trás; abaixado, o Edgar segura
      const q=T%430;s.vento=0;
      if(s.ventos.some(v=>cx>v.a&&cx<v.b)){
        if(q===300)snd(300,.8,'sawtooth',.025,700);
        if(q>=300&&q<345)s.vento=1;
        if(q>=345&&q<425){s.vento=2;if(!p.pd)p.x-=1.5}}
      // água
      const can=s.canais.find(k=>p.ox+14>k.a&&p.ox+14<k.b);
      if(!can&&p.y+p.h>GY){p.y=GY-p.h;p.vy=Math.min(p.vy,0);p.on=1;p.lp=G.plats.find(z=>z.g&&cx>=z.x&&cx<=z.x+z.w)||p.lp}
      if(can&&p.y+p.h>GY+6){if(p.x<can.a){p.x=can.a;p.vx=0}else if(p.x+p.w>can.b){p.x=can.b-p.w;p.vx=0}}
      const temAgua=can||lvl<GY,ft=p.y+p.h,dentro=temAgua&&ft>lvl+5;
      if(dentro){
        if(p.vy>-3.5){p.vy=Math.max(-2.6,p.vy-.95)*.88;if(p.vy<0)p.on=0;p.dj=0;p.co=8}
        p.vx=clamp(p.vx,-2.5,2.5);
        if(s.vento===2&&!p.pd)p.x-=.3;
        if(!s.molhado){snd(500,.2,'sine',.05,120);puff(cx,lvl,'#bfe9ff',9)}
        if(T%14===0&&Math.abs(p.vx)>.5)G.parts.push({x:cx-p.face*10,y:lvl,vx:-p.face,vy:-1,l:20,c:'#e8f8ff',r:1.6})}
      s.molhado=dentro?12:Math.max(0,s.molhado-1);
      // galhada e raízes (sólidos)
      for(const w of s.solidos){
        if(p.x+p.w>w.x&&p.x<w.x+w.w&&p.y+p.h>w.y&&p.y<w.y+w.h){
          if(p.ox+p.w<=w.x+4){p.x=w.x-p.w;p.vx=0}else if(p.ox>=w.x+w.w-4){p.x=w.x+w.w;p.vx=0}
          else if(w.tipo==='galhada'){p.y=w.y+w.h;if(p.vy<0)p.vy=0}
          else if(p.oy+p.h<=w.y+8){p.y=w.y-p.h;p.vy=0;p.on=1;p.lp={x:w.x,y:w.y,w:w.w}}
          else{p.x=p.x+p.w/2<w.x+w.w/2?w.x-p.w:w.x+w.w;p.vx=0}}
        for(const o of G.tosses)if(!o.st&&o.x>w.x-4&&o.x<w.x+w.w+4&&o.y>w.y&&o.y<w.y+w.h){o.st=3;o.t=0}
      }
      // preso debaixo da galhada com a água subindo: o ar acaba
      const sob=s.solidos.some(w=>w.tipo==='galhada'&&cx>w.x&&cx<w.x+w.w);
      if(sob&&lvl<p.y+6){s.ar++;if(s.ar%20===0){snd(600,.06,'sine',.04,900);puff(cx,p.y,'#bfe9ff',3,2)}if(s.ar>150){s.ar=60;p.inv=0;hurt();G.banner={t:80,a:'Faltou ar!',b:'A galhada alaga na cheia'}}}else s.ar=Math.max(0,s.ar-3);
      // jacarés dos canais
      for(const j of s.jacares){
        const alvo=can&&cx>j.a-10&&cx<j.b+10&&p.y+p.h>lvl-2;
        if(j.cd>0){j.cd--;j.boca=0}
        const dx=cx-j.x;
        if(alvo&&!j.cd){if(Math.abs(dx)>26){j.x+=Math.sign(dx)*1.15;j.v=Math.sign(dx);j.boca=Math.max(0,j.boca-2)}
          else{j.v=Math.sign(dx)||j.v;if(j.boca===0)snd(120,.25,'square',.06,90);j.boca++;if(j.boca>26){hurt();snd(90,.2,'sawtooth',.08,40);j.boca=0;j.cd=110}}}
        else{j.boca=Math.max(0,j.boca-2);j.x+=j.v*.6}
        if(j.x<j.a+40){j.x=j.a+40;j.v=1}if(j.x>j.b-40){j.x=Math.max(j.a+40,j.b-40);j.v=-1}
      }
      if(g&&g.on&&cx<g.fim){
        if(g.cd>0){g.cd--;g.jx-=1.6}else g.jx+=cx-g.jx>330?3:1.25;
        if(!g.cd&&g.jx>cx-12&&p.y+p.h>lvl-16){hurt();g.cd=90;snd(90,.3,'sawtooth',.09,40);G.shake=9}
        if(g.jx>cx-12)g.jx=cx-12;
        if(T%40===0)snd(75,.12,'square',.05,60)}
      // raios: o chão brilha antes
      for(const r of s.raios){const k=(T+r.ph)%210;
        if(k===150&&Math.abs(cx-r.x)<320)snd(1500,.5,'sine',.02,2400);
        if(k===0){if(Math.abs(cx-r.x)<320){s.clarao=10;snd(60,.7,'sawtooth',.09,30);snd(900,.1,'square',.06,80);G.shake=6;puff(r.x,GY-6,'#fff6b0',14,6)}
          if(Math.abs(cx-r.x)<22&&p.y+p.h>GY-90)hurt()}}
      // trovão distante de vez em quando
      if(T%520===260){s.clarao=6;snd(55,.9,'sawtooth',.05,35)}
      if(s.clarao>0)s.clarao--;
      // chuva, sapo e alfaia
      if(T%9===0)snd(2600+Math.random()*1800,.02,'triangle',.004);
      const bt=T%128;if(bt===0||bt===24||bt===64)snd(62,.2,'sine',.05,45);else if(bt===96){snd(240,.08,'square',.012,300);setTimeout(()=>snd(240,.08,'square',.012,300),110)}
    },

    /* ---------- desenho ---------- */
    drawBack(){
      const c=G.c,W=G.W,T=G.T;
      // nuvens pesadas correndo
      for(let i=0;i<5;i++){const x=((i*230+T*(.35+i*.05)-G.cam*.2)%(W+260)+W+260)%(W+260)-130,y=18+(i%3)*20;
        c.globalAlpha=.55;E(x,y,70,17,'#1a1030');E(x+34,y-10,44,16,'#1a1030');E(x-36,y+3,40,12,'#231640');c.globalAlpha=1}
    },
    draw(){
      const s=S(),c=G.c,cam=G.cam,W=G.W,T=G.T,vis=(x,m)=>x>cam-(m||220)&&x<cam+W+(m||220);
      // lama, raízes-escora e bolhas
      for(const g of G.plats){if(!g.g)continue;const a=Math.max(g.x,cam-30),b=Math.min(g.x+g.w,cam+W+30);if(b<=a)continue;
        R(a,GY,b-a,H-GY,LAMA);R(a,GY,b-a,4,'#7a5a3a');R(a,GY,b-a,1.4,'#c9a06a');R(a,GY+18,b-a,H-GY-18,'#261a14');
        for(let x=Math.ceil(a/23)*23;x<b-6;x+=23){E(x,GY+9+hh(x)*14,4+hh(x+1)*5,2,'#54402c');if(hh(x+2)<.3){ln(VERDE,1.6,x,GY,x-2,GY-7-hh(x)*6);ln(VERDE,1.6,x+3,GY,x+6,GY-6)}
          if(hh(x+3)<.2){const q=(T+x|0)%100/100;C(x+9,GY+8-q*6,1+q*2,'#a0805a88')}}
        for(const ex of[g.x,g.x+g.w])if(vis(ex,30)){const d=ex===g.x?1:-1;ln('#1f140e',5,ex+d*14,GY,ex-d*3,GY+14,ex,H);ln('#1f140e',3,ex+d*28,GY,ex+d*5,GY+20,ex+d*12,H)}}
      // galhos para pular
      for(const p of s.galhos){if(!vis(p.x))continue;ln(INK,9,p.x-6,p.y+10,p.x+p.w*.5,p.y+6,p.x+p.w+6,p.y+9);ln('#6b4a30',6,p.x-6,p.y+10,p.x+p.w*.5,p.y+6,p.x+p.w+6,p.y+9);
        RR(p.x-1,p.y,p.w+2,8,4,INK);RR(p.x,p.y+1,p.w,5,3,'#8a6440');R(p.x+4,p.y+1,p.w-8,1.4,'#d9b07a');
        ln('#2b1c14',3,p.x+10,p.y+8,p.x+4,p.y+28,p.x+8,GY+30);ln('#2b1c14',3,p.x+p.w-10,p.y+8,p.x+p.w-3,p.y+34,p.x+p.w-12,GY+30);
        for(let k=0;k<4;k++){const x=p.x+k*p.w/3.4+5;E(x,p.y+12+Math.sin(T*.06+k+p.x)*2,6,3,k%2?VERDE:'#2f5446')}}
      // balsas de entulho: tambor e tábuas
      for(const p of s.balsas){if(!vis(p.x))continue;RR(p.x-2,p.y+4,p.w+4,13,6,INK);RR(p.x,p.y+5,p.w,11,5,'#2f6f9a');for(let x=p.x+10;x<p.x+p.w-4;x+=18)R(x,p.y+5,3,11,'#1f4a6a');
        RR(p.x-3,p.y-1,p.w+6,8,3,INK);RR(p.x-1,p.y,p.w+2,5,2,SOL);for(let x=p.x+12;x<p.x+p.w-4;x+=15)R(x,p.y,1.6,5,'#8a5a20');R(p.x+2,p.y+.5,p.w-4,1.2,'#ffe3a0')}
      for(const w of s.solidos){if(!vis(w.x+w.w/2,w.w+100))continue;
        if(w.tipo==='raiz'){
          // paredão de raízes-escora trançadas
          R(w.x+8,w.y+4,w.w-16,H,'#241710');
          for(let k=0;k<6;k++){const x=w.x+4+k*(w.w-8)/5,d=k%2?9:-9;ln(INK,9,w.x+w.w/2+(k-2.5)*3,w.y+8,x+d,w.y+66+k*5,x-d*.6,w.y+128,x,H);ln(k%2?'#7a5236':'#5c3d28',6,w.x+w.w/2+(k-2.5)*3,w.y+8,x+d,w.y+66+k*5,x-d*.6,w.y+128,x,H)}
          RR(w.x-4,w.y-2,w.w+8,11,5,INK);RR(w.x-2,w.y,w.w+4,7,3,'#8a6440');for(let k=0;k<7;k++)E(w.x+k*w.w/6,w.y-4,8,5,k%2?VERDE:'#2f5446');
          for(let y=w.y+46;y<GY;y+=40){C(w.x+9+hh(y)*24,y,2.6,'#d9d0b8');C(w.x+12+hh(y+1)*22,y+9,2,'#b8ae96')}
          // marca d'água: até onde a cheia chega
          ln('#bfe9ff88',1.2,w.x-6,CHEIA,w.x+w.w+6,CHEIA)}
        else{const b=w.y+w.h;R(w.x+4,-10,w.w-8,b-6,'#140d18cc');
          for(let x=w.x+10;x<w.x+w.w-4;x+=21)ln('#2b1c14',5,x,-10,x+Math.sin(x)*14,70,x-6,130,x+hh(x)*10,b-8);
          for(let i=0;i<w.w*.55;i++){const k=w.x+i*7.3,lx=w.x+4+hh(k)*(w.w-8),ly=44+hh(k+1)*(b-60),a=Math.sin(T*.05+i)*1.6,ang=(hh(k+2)-.5)*1.6;
            c.save();c.translate(lx+a,ly);c.rotate(ang);E(0,0,10+hh(k+3)*6,4+hh(k+4)*3,['#1b3a30','#2f5446',VERDE][i%3]);ln('#8fbfa066',.8,-8,0,8,0);c.restore()}
          for(let x=w.x+6;x<w.x+w.w-3;x+=12){poly(INK,x-6,b-12,x+6,b-12,x,b+1+hh(x)*3);E(x,b-12,9,7,x%24<12?VERDE:'#2f5446')}
          R(w.x+2,b-2,w.w-4,2,'#e8a33d99')}}
      // para-raios no chão
      for(const r of s.raios){if(!vis(r.x))continue;const k=(T+r.ph)%210;ln('#6a6a78',2,r.x,GY,r.x,GY-9);C(r.x,GY-10,2.5,SOL);
        if(k>=140){const q=(k-140)/70;c.globalAlpha=.25+.5*q;E(r.x,GY+1,10+14*q,4+2*q,'#fff6b0');c.globalAlpha=1;if((T>>2)%2){ln('#fff6b0',1.4,r.x-8,GY-16,r.x-3,GY-24,r.x-6,GY-30);ln('#fff6b0',1.4,r.x+8,GY-14,r.x+4,GY-22,r.x+9,GY-28)}}
        if(k<12){const pts=[r.x+18,-10];for(let i=1;i<8;i++)pts.push(r.x+(i<7?(hh(i+T)-.5)*30:0),i*GY/7);ln('#ffe98a',7,...pts);ln('#fff',2.6,...pts)}}
    },
    drawTop(){
      const s=S(),c=G.c,cam=G.cam,W=G.W,T=G.T,p=G.P,lvl=s.lvl;
      // jacarés: olhos na flor d'água e bote
      const croco=(x,y,v,boca,sc)=>{c.save();c.translate(x,y);c.scale(v*sc,sc);const a=Math.min(1,boca/20)*12;
        E(-30,6,30,9,INK);E(-30,6,28,7.5,'#3f5a2a');for(let k=0;k<6;k++)poly('#6a8a3a',-52+k*9,1,-48+k*9,-6,-44+k*9,1);
        poly(INK,-6,-2,30,0-a,32,4-a,-4,8);poly('#4a6a30',-4,0,28,1-a,30,3-a,-3,6);
        poly(INK,-6,8,30,8+a*.5,28,13+a*.5,-6,14);poly('#c9b86a',-4,9,27,9+a*.5,26,11+a*.5,-4,12);
        if(a>2)for(let k=0;k<5;k++){poly('#fff',4+k*5,3-a*(.3+k*.15),7+k*5,3-a*(.3+k*.15),5.5+k*5,7-a*(.3+k*.15));poly('#fff',6+k*5,9+a*.2,9+k*5,9+a*.2,7.5+k*5,5+a*.2)}
        C(-6,-4,5.5,INK);C(-6,-4,4.3,'#ffd23f');R(-6.8,-7.6,1.6,7,INK);C(25,1-a,1.6,INK);c.restore()};
      for(const j of s.jacares)if(j.x>cam-90&&j.x<cam+W+90)croco(j.x,Math.min(H-17,lvl-4+(j.boca?-3:2)),j.v,j.boca,1);
      const g=s.grande;
      // água: na cheia cobre tudo; na vazante, só os canais
      const faixas=lvl<GY?[[cam-10,cam+W+10]]:s.canais.map(k=>[Math.max(k.a,cam-10),Math.min(k.b,cam+W+10)]).filter(f=>f[1]>f[0]);
      for(const [a,b] of faixas){
        c.beginPath();c.moveTo(a,H);for(let x=a;;x+=12){const xx=Math.min(x,b);c.lineTo(xx,lvl+Math.sin(xx*.05+T*.09)*2.2);if(x>=b)break}c.lineTo(b,H);c.closePath();
        c.fillStyle='#2f7a70a0';c.fill();R(a,lvl+16,b-a,Math.max(0,H-lvl-16),'#0c2a3655');
        for(let x=Math.ceil(a/38)*38;x<b-14;x+=38){const k=Math.sin(T*.04+x);ln('#d8fff0aa',1.2,x+k*5,lvl+Math.sin(x*.05+T*.09)*2,x+12+k*5,lvl+Math.sin((x+12)*.05+T*.09)*2);ln('#bfe9ff44',1,x+16-k*6,lvl+13,x+27-k*6,lvl+13)}}
      if(g&&g.on&&g.jx>cam-160)croco(g.jx-30*1.9,lvl-4,1,g.cd>60?(90-g.cd):(p.x-g.jx<70?22:6),1.9);
      for(const d of s.dicas)if(p.x>d.x0&&p.x<d.x1&&(T%320)<250)say(d.t,d.x,d.y);
      // palafita da saída, com lampião
      const x=G.L.len-104;if(x<cam+W+90){
        c.save();c.translate(0,50);
        for(const k of[-34,-10,14,36])ln('#2b1c14',4,x+k,72,x+k,H-50);RR(x-42,22,86,52,4,INK);RR(x-39,25,80,46,3,'#8a4a5a');poly(INK,x-52,26,x+2,-2,x+56,26);poly('#c96f4a',x-46,23,x+2,2,x+50,23);
        RR(x-12,38,24,34,3,'#ffd27a');C(x+26,48,6,'#ffd27a');txt('SAÍDA',x,13,9,'center','#fff',1);c.restore();
        ln('#c9b28a',3,x-12,124,x-12,GY);ln('#c9b28a',3,x+12,124,x+12,GY);for(let y=132;y<GY;y+=11)ln('#c9b28a',2.5,x-12,y,x+12,y)}
    },
    drawFront(){
      const s=S(),c=G.c,W=G.W,T=G.T,cam=G.cam;
      // chuva inclinada
      c.strokeStyle='#cfe6ff';c.lineWidth=1;c.globalAlpha=.38;c.beginPath();
      const inc=s.vento===2?16:6;
      for(let i=0;i<55;i++){const x=((hh(i)*W*1.5-T*(2+inc*.3)-cam*.9)%(W+60)+W+60)%(W+60)-20,y=(hh(i+9)*H+T*(9+hh(i)*4))%H;c.moveTo(x,y);c.lineTo(x-inc,y+12)}
      c.stroke();c.globalAlpha=1;
      if(s.vento){c.globalAlpha=s.vento===2?.7:.35;for(let i=0;i<9;i++){const x=W-((T*9+i*97)%(W+120))+40,y=70+hh(i)*150;ln('#fff',1.5,x,y,x+36,y-3);E(x-5,y+hh(i+1)*10,4,2,VERDE)}c.globalAlpha=1;
        if((T>>3)%2)txt(s.vento===1?'LÁ VEM VENTANIA':'SEGURE: ABAIXE!',W/2,76,14,'center','#fff')}
      if(s.clarao>0){c.globalAlpha=s.clarao*.028;R(0,0,W,H,'#eef2ff');c.globalAlpha=1}
      // régua da maré (também dá para jogar sem som)
      const x=20,y0=58,h=62,q=clamp((BAIXA-s.lvl)/(BAIXA-132),0,1);
      RR(x-9,y0-6,18,h+12,6,'#120914cc');R(x-4,y0,8,h,'#31445a');R(x-4,y0+h*(1-q),8,h*q,'#5fd3c0');
      for(let k=0;k<=6;k++)R(x-7,y0+k*h/6,4,1,'#ffffff88');
      const f=s.fase,nome=f==='vazante'?'VAZANTE':f==='cheia'?'CHEIA':f==='sobe'?'ENCHENDO':'VAZANDO';
      txt(nome,x-9,y0+h+15,10,'left',f==='cheia'?'#8ffbe8':f==='vazante'?SOL:'#fff',1);
      if(f==='sobe')poly('#fff',x+11,y0+10,x+20,y0+10,x+15.5,y0+2);if(f==='desce')poly('#fff',x+11,y0+2,x+20,y0+2,x+15.5,y0+10);
      // raízes e folhas em primeiro plano
      const o=cam*1.25;for(let i=Math.floor(o/300)-1;i*300-o<W+300;i++){const rx=i*300-o+hh(i)*120;
        ln('#0c0712',6,rx-30,H+4,rx-8,H-16,rx+6,H+4);ln('#0c0712',5,rx-4,H+4,rx+14,H-24,rx+30,H+4);
        for(let k=0;k<3;k++)E(rx+10+k*9,H-22+k*6+Math.sin(T*.05+i+k)*2,9,4,'#0f1c18')}
    }
  });

  /* ---------- cenário: cidade, pontes e o emaranhado do mangue sob temporal ---------- */
  api.tema(25,{
    pt:['#c9a06a','#6b4a30','#261a14','#3a2a1e'],
    atmo:['#8fd8c8',.07,'#00000000'],
    cena(){
      const c=G.c,rnd=api.rnd;
      const g=c.createLinearGradient(0,0,0,GY);g.addColorStop(0,'#1b1230');g.addColorStop(.45,'#3c2456');g.addColorStop(.72,'#c2533f');g.addColorStop(.8,'#e8a33d');g.addColorStop(1,'#2e4a44');R(0,0,1200,GY,g);
      for(let i=0;i<60;i++){c.globalAlpha=.16;E(rnd()*1200,rnd()*90,30+rnd()*60,6+rnd()*12,'#140c28')}c.globalAlpha=1;
      // cidade ao longe e ponte
      for(let x=0;x<1200;){const w=18+rnd()*30,h=20+rnd()*52;R(x,150-h,w,h+12,'#281a44');for(let y=155-h;y<146;y+=8)for(let k=x+3;k<x+w-4;k+=7)if(rnd()<.18)R(k,y,3,3,'#ffd27a');if(rnd()<.2)R(x+w/2,140-h,1.4,10,'#281a44');x+=w+2}
      R(0,146,1200,7,'#1d1234');for(let x=30;x<1200;x+=92){R(x,153,9,26,'#1d1234');c.strokeStyle='#1d1234';c.lineWidth=4;c.beginPath();c.arc(x+50,172,42,Math.PI*1.12,Math.PI*1.88);c.stroke()}
      for(let x=6;x<1200;x+=46){R(x,136,2,11,'#1d1234');C(x+1,135,2.4,'#ffd27a')}
      // braço de rio com reflexo
      R(0,172,1200,GY-172,'#2e4a50');for(let i=0;i<260;i++){c.globalAlpha=.3+rnd()*.3;R(rnd()*1200,174+rnd()*52,6+rnd()*18,1,rnd()<.3?'#e8a33d':'#8fd0c0')}c.globalAlpha=1;
      // mangue do meio: copas e raízes-escora
      const arvore=(x,base,s,copa,tronco)=>{c.lineCap='round';for(let k=0;k<7;k++){const dx=(k-3)*13*s+rnd()*6;c.strokeStyle=tronco;c.lineWidth=2.4*s;c.beginPath();c.moveTo(x+(k-3)*2,base-48*s);c.quadraticCurveTo(x+dx,base-44*s,x+dx*1.25,base);c.stroke()}
        ln(tronco,7*s,x,base-44*s,x+rnd()*10-5,base-86*s);for(let k=0;k<14;k++)E(x+(rnd()-.5)*84*s,base-86*s+(rnd()-.5)*36*s,(12+rnd()*14)*s,(8+rnd()*8)*s,copa)};
      for(let i=0;i<13;i++)arvore(i*98+rnd()*40,200,.6,'#23403c','#201a30');
      for(let i=0;i<6;i++)arvore(60+i*205+rnd()*50,GY+4,1,i%2?'#2f5a48':'#284c40','#22161c');
      // garças em silhueta
      for(const [x,y,d] of[[140,196,1],[470,188,-1],[905,200,1]]){c.save();c.translate(x,y);c.scale(d,1);ln('#e9e4da',1.4,-2,4,-4,26);ln('#e9e4da',1.4,4,4,6,26);E(0,0,12,7,'#e9e4da');poly('#e9e4da',-9,-2,-22,4,-8,5);ln('#e9e4da',3.4,8,-2,13,-13,10,-21);C(11,-22,3.4,'#e9e4da');poly('#e8a33d',13,-23,24,-20,13,-20);C(12,-23,1,'#140c28');c.restore()}
      // antena parabólica fincada na lama (manguebeat)
      ln('#c9c9d0',3,640,GY,640,188);c.save();c.translate(640,184);c.rotate(-.5);E(0,0,24,13,'#1d1234');E(0,-1,22,11,'#b8bdcb');E(0,-2,16,7,'#8d93a8');ln('#1d1234',1.5,0,0,4,-20);C(4,-21,3,'#ff5e3a');c.restore();
    }
  });

  api.fase({sd:26,th:25,n:'Fase: O mangue',s:'Na cheia, por cima. Na vazante, por baixo. Fique de olho na régua!',mec:['mare'],balaoEsq:62,
    seq:['mare:chegada','mare:raiz','mare:tunel','mare:canal','mare:raios','mare:alterna','mare:grande'],
    food:['manga','queijo','banana'],en:'mare_uca',noch:1,dif:0,semSaida:1,
    fim:'O Edgar chegou encharcado à palafita. Lá dentro, um folheto de cordel aberto em cima da mesa…',
    final:'A maré baixou, o temporal passou e o Edgar dormiu na palafita com os filhotes em volta.'});
}});
