/* Fase 24: Debaixo do viaduto (pixo e skate, madrugada).
   Mecânica "rola": segurar baixo numa ladeira (ou correndo) faz o Edgar virar bola. Embalado, ele
   derruba tapume, atropela bicho, passa por baixo de viga e voa nas rampas de skate.
   Soltar levanta; pular sai da bola mantendo o embalo. Parado no plano, baixo continua fingindo de morto.
   As ladeiras são próprias da fase (o motor só tem plataformas retas). */
(window.EDGAR_FASES=window.EDGAR_FASES||[]).push({ordem:24,fn(api){
  const {G,H,GY,R,C,E,RR,poly,ln,txt,say,snd,puff,dust,hurt,hit,clamp,hh,isTouch}=api;
  const INK='#07101e',ROSA='#ff4fa3',LIMA='#b6ff3b',CONC='#3e4a59',CLARO='#8a9ab0',CIANO='#4fe3ff';
  const S=()=>G.S.rola;
  const MAXV=9.6;

  /* ---------- peças ---------- */
  const rampa=pts=>S().rampas.push({pts});
  const tapume=(x,v)=>S().tapumes.push({x,w:18,v,q:0});
  const viga=(x0,x1)=>S().vigas.push({x0,x1});
  const salto=x=>S().saltos.push({x});
  const comida=(ctx,x,y,n,dx,arco)=>{for(let i=0;i<n;i++)ctx.addF(x+i*dx,y-(arco?Math.sin(i/(n-1||1)*Math.PI)*arco:0))};
  const tampa=(x,y)=>S().tampas.push({x,y});
  const dica=(x0,x1,x,y,t)=>S().dicas.push({x0,x1,x,y,t});
  const cone=(x0,x1,v)=>G.ens.push({x:x0,x0,x1,y:GY-20,w:26,h:20,vx:v||.9,alive:1,k:'rola_cone',sn:0});
  const coruja=(x,by,ph)=>G.ens.push({x,by,y:by,w:28,h:20,vx:0,x0:x-90,x1:x+90,alive:1,k:'rola_coruja',sn:0,ph:ph||0,dir:-1});
  const cacos=(x,w)=>G.spikes.push({x,w});
  const pontos=(x,pts)=>pts.map(q=>[x+q[0],q[1]]);

  /* altura e inclinação (seno, positivo = desce para a direita) no ponto x */
  function surf(x){
    for(const r of S().rampas){const p=r.pts;if(x<p[0][0]||x>p[p.length-1][0])continue;
      for(let i=1;i<p.length;i++)if(x<=p[i][0]){const [a,b]=p[i-1],[c,d]=p[i],t=(x-a)/(c-a||1);return{y:b+(d-b)*t,s:(d-b)/Math.hypot(c-a,d-b)}}}
    return null}

  /* ---------- trechos ---------- */
  // 1. aprende: um morro, um tapume no fim
  api.trecho('rola:aprende',ctx=>{
    const x=ctx.x;
    rampa(pontos(x,[[60,GY],[220,148],[290,148],[440,GY]]));
    tapume(x+590,4.5);
    comida(ctx,x+100,188,3,34);comida(ctx,x+232,128,3,24);comida(ctx,x+340,168,4,26);comida(ctx,x+620,212,4,28);
    ctx.addB(x+250,136);tampa(x+256,100);
    dica(x-80,x+210,x+120,92,isTouch()?'No alto, SEGURE para baixo: Edgar vira bola':'No alto, SEGURE a seta para baixo: bola!');
    dica(x+450,x+590,x+530,92,'Tapume só cai na bola e com embalo');
    S().cps.push(x+20);
    return x+720});
  // 2. o primeiro voo: descida, rampinha de skate e um buraco enorme
  api.trecho('rola:voo',ctx=>{
    const x=ctx.x;ctx.gap(x+640,x+950);
    rampa(pontos(x,[[40,GY],[240,122],[320,122],[500,GY],[560,GY],[640,200]]));
    salto(x+640);
    comida(ctx,x+110,180,3,34);comida(ctx,x+360,150,3,34);comida(ctx,x+690,140,7,36,44);
    tampa(x+792,118);
    dica(x-60,x+260,x+150,92,'Role sem soltar até a ponta da rampa');
    S().cps.push(x+10);
    return x+1100});
  // 3. viga baixa: só passa enrolado
  api.trecho('rola:viga',ctx=>{
    const x=ctx.x;
    rampa(pontos(x,[[40,GY],[200,140],[260,140],[390,GY]]));
    viga(x+450,x+640);
    comida(ctx,x+465,222,6,30);comida(ctx,x+215,120,2,30);
    cone(x+690,x+770,.9);
    ctx.addB(x+230,128);
    dica(x-40,x+230,x+130,110,'A viga é baixa: passe enrolado');
    S().cps.push(x+10);
    return x+800});
  // 4. boliche: cones, cacos de vidro e corujas
  api.trecho('rola:boliche',ctx=>{
    const x=ctx.x;ctx.gap(x+860,x+1150);
    rampa(pontos(x,[[40,GY],[220,120],[290,120],[490,GY]]));
    cone(x+500,x+540,.6);cone(x+566,x+606,.7);cone(x+632,x+672,.6);
    cacos(x+700,50);
    rampa(pontos(x,[[780,GY],[860,200]]));salto(x+860);
    coruja(x+1000,118,1);
    comida(ctx,x+510,214,5,34);comida(ctx,x+900,140,6,36,40);
    tampa(x+1006,116);
    dica(x-40,x+240,x+140,104,'Embalado, ele atropela cone, caco e tudo');
    S().cps.push(x+10);
    return x+1290});
  // 5. sem rampa: sair da bola pulando, na beirada, leva o embalo junto
  api.trecho('rola:pulo',ctx=>{
    const x=ctx.x;ctx.gap(x+520,x+860);
    rampa(pontos(x,[[40,GY],[210,136],[270,136],[420,GY]]));
    comida(ctx,x+90,180,3,34);comida(ctx,x+560,160,8,36,50);
    tampa(x+690,128);
    dica(x-40,x+240,x+130,92,'Sem rampa aqui: role e PULE na beira do buraco');
    S().cps.push(x+10);
    return x+960});
  // 6. a descida final do viaduto
  api.trecho('rola:descida',ctx=>{
    const x=ctx.x;ctx.gap(x+1110,x+1420);
    rampa(pontos(x,[[40,GY],[260,112],[330,112],[500,206],[560,206],[660,GY]]));
    tapume(x+710,5);
    viga(x+790,x+900);
    rampa(pontos(x,[[970,GY],[1110,202]]));salto(x+1110);
    coruja(x+1260,108,3);
    cone(x+1540,x+1620,1.2);
    comida(ctx,x+120,176,4,34);comida(ctx,x+360,120,4,34);comida(ctx,x+800,222,4,26);comida(ctx,x+1160,128,7,36,40);
    ctx.addB(x+280,100);tampa(x+1266,116);
    dica(x-40,x+230,x+130,96,'A grande descida: não solte!');
    S().cps.push(x+10);
    return x+1640});

  /* ---------- bichos ---------- */
  api.inimigo('rola_cone',{skin(e,w){
    for(const s of[-1,1]){ln(INK,3.4,s*5,6,s*6+w*s,11);E(s*7+w*s,11,3.4,2,ROSA)}
    RR(-13,4,26,6,2,INK);R(-11,5,22,3,'#ff7a2a');
    poly(INK,-11,6,-3,-15,3,-15,11,6);poly('#ff7a2a',-8.6,5,-2,-13,2,-13,8.6,5);
    poly('#fff1d6',-6.3,-1,-4.6,-5.6,4.6,-5.6,6.3,-1);
    for(const s of[-1,1]){C(s*3,-8.4,2.6,'#fff');C(s*3+.9,-8.2,1.3,INK)}ln(INK,1.6,-7,-12,-1,-10);ln(INK,1.6,7,-12,1,-10);
    ln(INK,1.2,-3,1.6,-1,.4,1,2,3,.8)}});
  api.inimigo('rola_coruja',{
    skin(e){const f=Math.sin(G.T*.2+e.ph)*8;
      for(const s of[-1,1]){poly(INK,s*5,-2,s*22,-9-f,s*19,-1-f*.5,s*23,2-f*.3,s*7,5);poly('#8a6a4a',s*6,-1,s*19,-7-f,s*17,0-f*.5,s*7,3)}
      E(0,2,9,10,INK);E(0,2,7.6,8.6,'#8a6a4a');E(0,5,5,4.6,'#f2e2c0');for(let i=-3;i<=3;i+=3)ln('#8a6a4a',1,i,3,i+1,6);
      for(const s of[-1,1]){C(s*3.6,-4,3.8,'#f2e2c0');C(s*3.6,-4,2.6,'#ffd23f');C(s*3.6,-4,1.2,INK)}poly('#e8a33a',-1.6,-1.6,1.6,-1.6,0,2);ln(INK,1.8,-8,-9,-1,-6.6);ln(INK,1.8,8,-9,1,-6.6);
      ln('#e8a33a',1.4,-3,11,-3,15);ln('#e8a33a',1.4,3,11,3,15)},
    step(e,p){
      e.x+=e.dir*.8;if(e.x<e.x0||e.x>e.x1)e.dir*=-1;
      e.y=e.by+Math.sin(G.T*.04+e.ph)*24;
      if(hit(p,e)){
        const rolando=S().bola||S().voo;
        if(rolando||(p.vy>1&&p.oy+p.h<=e.y+10)){e.alive=0;G.score+=50;if(!rolando){p.vy=-8;p.dj=0}puff(e.x+14,e.y+9,'#f2e2c0',14,5);snd(320,.15,'square',.05,120)}
        else hurt()}
      return true}});

  /* ---------- ganchos da mecânica ---------- */
  function emViga(x0,x1){return S().vigas.find(v=>x1>v.x0&&x0<v.x1)}
  function levanta(){const s=S(),p=G.P;s.bola=0;p.kl=0;p.cd=14}
  function esmaga(dx){
    const p=G.P,x=p.x+(dx||0);
    for(const e of G.ens)if(e.alive&&x<e.x+e.w+4&&x+p.w>e.x-4&&p.y<e.y+e.h+4&&p.y+p.h>e.y-4){
      e.alive=0;G.score+=50;puff(e.x+e.w/2,e.y+8,e.k==='rola_cone'?'#ff7a2a':CLARO,16,6);snd(140,.14,'square',.07,60);snd(520,.08,'triangle',.05,900);G.shake=4}
  }
  api.mecanica('rola',{
    reset(){G.S.rola={rampas:[],tapumes:[],vigas:[],saltos:[],dicas:[],cps:[],tampas:[],bola:0,voo:0,vt:0,na:0,gira:0,rastro:[],chao:{g:0,rampa:1},sq:null}},
    build(){
      const s=S(),cps=G.cps,lt=G.letters;
      cps.length=0;for(const x of s.cps)cps.push({x,hit:0});
      lt.length=0;s.tampas.forEach((t,i)=>lt.push({x:t.x,y:t.y,ch:'EDGAR'[i],got:0,p:{}}));
    },
    onButton(b){
      const s=S(),p=G.P;
      if(b!=='j'||!s.bola)return false;
      if(emViga(p.x,p.x+p.w))return true;          // embaixo da viga não dá para levantar
      if(p.on){s.bola=0;s.voo=1;s.vt=0}
      return false},
    pre(){
      const s=S(),p=G.P,K=G.K,ax=(K.r?1:0)-(K.l?1:0);
      if(!s.bola&&K.d&&p.on&&!p.pd){
        const aqui=surf(p.x+14),adiante=surf(p.x+14+p.face*30);
        const inclina=(aqui&&Math.abs(aqui.s)>.05)||(adiante&&Math.abs(adiante.s)>.05&&adiante.y>=(aqui?aqui.y:GY)-.5);
        if(inclina||Math.abs(p.vx)>2.4||(aqui&&aqui.y<GY-6)){
          s.bola=1;s.voo=0;p.vx=(Math.sign(p.vx)||p.face)*Math.max(2.2,Math.abs(p.vx));
          snd(200,.14,'triangle',.06,600);puff(p.x+14,p.y+p.h,CLARO,6,3)}
      }
      if(s.bola){
        const presa=emViga(p.x,p.x+p.w);
        if(!K.d&&!presa){levanta();return}
        p.cd=3;p.kl=2;p.pd=0;
        const q=p.on&&surf(p.x+14),inc=q?q.s:0;
        p.vx+=inc*.46+ax*.045;p.vx*=.997;
        p.vx=clamp(p.vx,-MAXV,MAXV);
        if(presa&&Math.abs(p.vx)<2.6)p.vx=(Math.sign(p.vx)||p.face)*2.6;
        if(Math.abs(p.vx)>.2)p.face=Math.sign(p.vx);
        s.gira+=p.vx/10;
        if(p.on&&!presa&&Math.abs(inc)<.05&&Math.abs(p.vx)<1.1){levanta();return}
        esmaga(p.vx);
        if(p.on&&G.T%3===0&&Math.abs(p.vx)>4){G.parts.push({x:p.x+14-p.face*10,y:p.y+p.h,vx:-p.face*1.5,vy:-1.4,l:14,c:hh(G.T)<.5?ROSA:LIMA,r:1.8})}
        if(G.T%7===0&&p.on)snd(60+Math.abs(p.vx)*14,.05,'sawtooth',.02);
      }else if(s.voo){
        s.vt++;p.kl=2;
        if(ax)p.vx=clamp(p.vx+ax*.14,-MAXV,MAXV);
        s.gira+=p.vx/14;
        if(p.spin>=20||(p.on&&s.vt>3)||s.vt>110){s.voo=0;p.kl=0}
      }
    },
    gravidade(g){const s=S();return s.voo===2?.35:(s.voo&&G.P.vy<0?.42:g)},
    onHurt(){
      const s=S(),p=G.P;
      if(p.y<=H+30){if(s.bola){esmaga(0);return true}}
      else{s.bola=0;s.voo=0;p.kl=0}
      return false},
    step(){
      const s=S(),p=G.P;
      // ladeira: os pés seguem a linha
      const q=surf(p.x+14);let na=0;
      if(q&&q.y<GY-.5&&p.vy>=0){
        const pe=p.y+p.h,tol=s.na?6+Math.abs(p.vx)*1.1:0;
        if(pe>=q.y-tol){
          const era=s.na||p.on;p.y=q.y-p.h;p.vy=0;p.on=1;p.lp=s.chao;na=1;
          if(!era){p.sq=.75;dust(p.x+14,p.y+p.h,4)}
          if(!s.na)p.dj=0}
      }
      s.na=na;
      // rampa de skate: na ponta, embalado, decola
      for(const r of s.saltos){
        if((s.bola||s.voo===1)&&p.vx>=5&&p.ox+14<r.x&&p.x+14>=r.x){
          p.vx=Math.max(p.vx,7.4);p.vy=-7.2;p.on=0;s.na=0;s.bola=0;s.voo=2;s.vt=0;p.dj=0;p.co=0;
          G.banner={t:50,a:'VOOU!',b:''};snd(300,.3,'square',.06,1100);snd(150,.2,'sawtooth',.05,500);puff(r.x,p.y+p.h,LIMA,14,5)}
      }
      // tapume
      for(const t of s.tapumes){
        if(t.q){t.q++;continue}
        if(p.x+p.w>t.x&&p.x<t.x+t.w){
          if((s.bola||s.voo)&&Math.abs(p.vx)>=t.v){
            t.q=1;p.vx*=.9;G.shake=9;G.score+=100;puff(t.x+9,GY-30,'#c98a4b',26,8);puff(t.x+9,GY-70,'#8a5a34',16,7);snd(90,.3,'sawtooth',.09,40);snd(300,.1,'square',.07,80)}
          else{
            const v=Math.abs(p.vx);p.x=p.ox+14<t.x+9?t.x-p.w:t.x+t.w;p.vx=s.bola?-p.vx*.35:0;
            if(v>2.5){G.shake=3;snd(110,.1,'square',.06,80);G.banner={t:70,a:'Faltou embalo',b:'Suba o morro e venha rolando'}}}}
      }
      // viga baixa: em pé não passa
      if(!s.bola){const v=emViga(p.x,p.x+p.w);if(v){const meio=(v.x0+v.x1)/2;p.x=p.ox+14<meio?v.x0-p.w:v.x1;p.vx=0;s.voo=0;p.kl=0;if(G.T%20===0)snd(120,.08,'square',.04,90)}}
      else esmaga(0);
      if(s.bola){s.rastro.push([p.x+14,p.y+9]);if(s.rastro.length>7)s.rastro.shift()}else if(s.rastro.length)s.rastro.shift();
      // batida lo-fi e carros passando em cima
      if(G.T%18===0){const n=(G.T/18|0)%8;if(n===0||n===3)snd(68,.14,'sine',.05,40);if(n===4)snd(190,.06,'triangle',.025,90);if(n%2)snd(5200,.02,'square',.005)}
      if(G.T%430===200)snd(70,1.1,'sawtooth',.014,120);
    },
    draw(){
      const s=S(),c=G.c,cam=G.cam,W=G.W,T=G.T,p=G.P,vis=(a,b)=>b>cam-40&&a<cam+W+40;
      // asfalto
      for(const q of G.plats){if(!q.g||!vis(q.x,q.x+q.w))continue;
        const a=Math.max(q.x,cam-30),b=Math.min(q.x+q.w,cam+W+30);
        R(a,q.y,b-a,38,'#1b212c');R(a,q.y,b-a,2,CLARO);for(let x=Math.ceil(a/64)*64;x<b-30;x+=64)R(x,q.y+17,30,3,'#e8c84a88');
        for(const ex of[q.x,q.x+q.w-8])if(vis(ex,ex+8)){R(ex,q.y,8,H-q.y,INK);for(let y=q.y+2;y<H;y+=9)poly(LIMA,ex+1,y,ex+7,y+4,ex+7,y+7,ex+1,y+3)}
      }
      // caixas e tábuas das partes comuns
      for(const q of G.plats){if(q.g||q.oculto||q.hid||!vis(q.x,q.x+q.w))continue;
        RR(q.x-3,q.y-1,q.w+6,11,3,INK);R(q.x-1,q.y+1,q.w+2,6,CONC);R(q.x,q.y+1,q.w,1.6,CIANO);for(let x=q.x+5;x<q.x+q.w-10;x+=18)R(x,q.y+4,10,2,hh(x)<.5?ROSA:LIMA)}
      // ladeiras de concreto com pixo
      for(const r of s.rampas){const pts=r.pts,a=pts[0][0],b=pts[pts.length-1][0];if(!vis(a,b))continue;
        c.beginPath();c.moveTo(a,GY+38);for(const q of pts)c.lineTo(q[0],q[1]);c.lineTo(b,GY+38);c.closePath();
        c.fillStyle=CONC;c.fill();c.save();c.clip();
        for(let x=a+10;x<b;x+=46){R(x,0,1.2,H,'#2a3442');const k=hh(x),y=GY-14-hh(x+2)*24;
          if(k<.35)pixo(x+6,y,k<.18?ROSA:LIMA,x);else if(k<.5){RR(x+8,y-14,24,30,2,'#e8e2d6');C(x+20,y-4,6,ROSA);R(x+11,y+6,18,2,INK);R(x+13,y+10,14,2,INK)}}
        R(a,GY-2,b-a,42,'#07101e66');c.restore();
        c.strokeStyle=INK;c.lineWidth=5;c.lineJoin='round';c.beginPath();c.moveTo(a,pts[0][1]);for(const q of pts)c.lineTo(q[0],q[1]);c.stroke();
        c.strokeStyle=CIANO;c.lineWidth=2;c.stroke();
      }
      // cacos de vidro (por cima das ladeiras)
      for(const z of G.spikes)if(vis(z.x,z.x+z.w))for(let x=z.x;x<z.x+z.w-5;x+=9){poly(INK,x-1,GY,x+3,GY-12,x+10,GY);poly('#4fd6a0',x,GY,x+3,GY-10,x+8,GY);ln('#d8fff0',1,x+3,GY-9,x+2,GY-2)}
      // rampas de salto
      for(const r of s.saltos)if(vis(r.x-40,r.x+10)){const q=surf(r.x-.5),y=q?q.y:GY;
        ln(INK,6,r.x-16,y+4,r.x+1,y);ln(ROSA,3,r.x-16,y+4,r.x+1,y);
        for(let i=0;i<3;i++){const x=r.x-64+i*18;c.globalAlpha=((T>>3)+i)%3===0?1:.3;poly(LIMA,x,y-36,x+10,y-30,x,y-24,x+4,y-30);c.globalAlpha=1}}
      // viga baixa com tinta pingando
      for(const v of s.vigas)if(vis(v.x0,v.x1)){const w=v.x1-v.x0,y=GY-13;
        R(v.x0,0,w,y,'#232b38');R(v.x0,0,3,y,CLARO);R(v.x1-3,0,3,y,INK);
        for(let k=30;k<y-30;k+=34){R(v.x0+4,k,w-8,2,'#161d28');for(let x=v.x0+12;x<v.x1-8;x+=26)C(x,k+8,1.6,CLARO)}
        R(v.x0,y-11,w,11,'#ffd23f');for(let x=v.x0+4;x<v.x1-12;x+=18)poly(INK,x,y-11,x+8,y-11,x+2,y,x-6<v.x0?v.x0:x-6,y);R(v.x0,y-1,w,2,INK);
        for(let i=0;i<w/22;i++){const x=v.x0+8+i*22,l=3+hh(i+v.x0)*6;R(x,y,2.6,l*.5,i%2?ROSA:LIMA);C(x+1.3,y+l*.5,1.6,i%2?ROSA:LIMA)}
        pixo(v.x0+w*.25,y-42,ROSA,v.x0);pixo(v.x0+w*.5,y-92,LIMA,v.x0+7)}
      // tapume
      for(const t of s.tapumes){if(!vis(t.x-40,t.x+80))continue;
        if(!t.q){R(t.x-2,44,t.w+4,GY-44,INK);R(t.x,46,t.w,GY-46,'#a86a3a');for(let x=t.x+6;x<t.x+t.w;x+=6)R(x,46,1,GY-46,'#6a3d1e');
          for(const y of[70,130,190])R(t.x-4,y,t.w+8,5,'#6a3d1e');poly(ROSA,t.x+2,120,t.x+16,100,t.x+12,128,t.x+16,150,t.x+2,162);txt('!',t.x+9,206,18,'center',LIMA,1)}
        else if(t.q<90){const k=Math.min(40,t.q);for(let i=0;i<9;i++){const x=t.x+9+(8+hh(i)*30)*k/40*(i%3?1:.5)*2,y=Math.min(GY-4,60+i*18+k*k*.12);c.save();c.translate(x,y);c.rotate(k*.12*(i%2?1:-1));if(y<GY-4||k<40)R(-3,-12,6,24,'#a86a3a');else R(-12,-3,24,6,'#a86a3a');c.restore()}}
      }
      // saída: porta no pilar grafitado
      const fx=G.L.len-104;if(vis(fx-70,fx+60)){RR(fx-46,GY-130,92,130,36,INK);RR(fx-42,GY-126,84,124,33,'#2a1a44');pixo(fx-30,GY-112,LIMA,3)}
      // rastro, e o saruê em pé some enquanto é bola
      if(s.bola||s.voo){for(let i=0;i<s.rastro.length;i++){const [x,y]=s.rastro[i];c.globalAlpha=(i+1)/s.rastro.length*.3;C(x,y,5+i*.7,i%2?ROSA:CIANO)}c.globalAlpha=1;s.sq=p.sq;p.sq=0}
    },
    drawTop(){
      const s=S(),p=G.P,T=G.T;
      if(s.sq!=null){p.sq=s.sq;s.sq=null;bola(p.x+14,p.y+(s.voo===2?9:8),s.gira,p)}
      for(const d of s.dicas)if(p.x>d.x0&&p.x<d.x1&&(T%320)<260)say(d.t,d.x,d.y);
    },
    drawFront(){
      const c=G.c,W=G.W,T=G.T,o=G.cam*1.25;
      // pilares e grade em primeiro plano
      for(let i=Math.floor(o/620)-1;i*620-o<W+60;i++){const x=i*620-o+300;c.globalAlpha=.38;R(x,0,22,H,'#03070f');R(x-7,0,36,12,'#03070f');c.globalAlpha=1}
      const o2=G.cam*1.4;for(let i=Math.floor(o2/16)-1;i*16-o2<W+16;i++){const x=i*16-o2;if(((i%40)+40)%40<14){R(x,H-13,2.4,13,'#03070f');R(x,H-11,16,2,'#03070f')}}
      // linhas de velocidade
      const v=Math.abs(G.P.vx);if(v>6){c.globalAlpha=Math.min(1,(v-6)/8);for(let i=0;i<10;i++){const y=30+hh(i)*190,x=((hh(i+4)*W-T*22*Math.sign(G.P.vx))%(W+60)+W+60)%(W+60)-30;R(x,y,26+hh(i+8)*30,1.4,'#dff6ff')}c.globalAlpha=1}
    }
  });

  function pixo(x,y,cor,seed){ // letras retas e finas, inventadas
    const c=G.c;c.strokeStyle=cor;c.lineWidth=1.8;c.lineCap='square';
    for(let k=0;k<4;k++){const ox=x+k*8,a=hh(seed+k*7),b=hh(seed+k*13);c.beginPath();c.moveTo(ox,y+22);c.lineTo(ox+a*3,y);c.lineTo(ox+6,y+4+b*6);c.lineTo(ox+1,y+10+a*5);if(b>.4)c.lineTo(ox+6,y+22-a*4);c.stroke()}
  }
  function bola(x,y,a,p){
    const c=G.c;c.save();c.translate(x,y);if(p.inv>0&&(G.T>>2)%2)c.globalAlpha=.5;
    c.rotate(a);
    C(0,0,11.6,'#2c2733');C(0,0,10.2,'#8d8a96');E(-2,-3,7,4.6,'#5f5c6b');
    for(let i=0;i<7;i++){const q=i*.9;poly('#5f5c6b',Math.cos(q)*10,Math.sin(q)*10,Math.cos(q+.18)*14,Math.sin(q+.18)*14,Math.cos(q+.42)*10,Math.sin(q+.42)*10)}
    c.lineCap='round';for(const [col,w] of[['#2c2733',4],['#e9a9ae',2.4]]){c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.arc(0,0,9,1.7,4.9);c.stroke()}
    E(3.4,1.6,6,5,'#f6f1e7');poly('#f6f1e7',6,-1.6,11.6,3,5,5.4);C(11,2.8,1.8,'#ef8fa3');
    ln('#15121a',1.3,1.6,-.6,4.6,.8,1.6,2);E(-.6,-4.4,2.6,3,'#2a2630');E(-.4,-4.2,1.2,1.7,'#e7a1a7');
    c.restore();
  }

  /* ---------- cenário: viaduto de madrugada ---------- */
  api.tema(23,{
    pt:['#8a9ab0','#3e4a59','#23232a','#2c3442'],
    atmo:['#ff9ecb',.07,'#00000000'],
    cena(){
      const c=G.c,rnd=api.rnd;
      const t=(s,x,y,sz,col,rot)=>{c.save();c.translate(x,y);c.rotate(rot||0);c.font=sz+'px "Lilita One",sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle=col;c.fillText(s,0,0);c.restore()};
      const g=c.createLinearGradient(0,0,0,GY);g.addColorStop(0,'#0b1424');g.addColorStop(.7,'#2a2350');g.addColorStop(1,'#6a2f66');R(0,0,1200,GY,g);
      // cidade
      for(let x=0;x<1200;){const w=36+rnd()*60,h=30+rnd()*90;R(x,190-h,w,h+42,'#111a30');for(let j=190-h+8;j<180;j+=13)for(let i=x+6;i<x+w-8;i+=12)if(rnd()<.2)R(i,j,5,7,rnd()<.7?'#ffd27a':CIANO);x+=w+3}
      // tabuleiro do viaduto
      R(0,0,1200,34,'#2a3344');R(0,34,1200,9,'#1b2230');R(0,32,1200,2.4,'#8a9ab0');for(let x=0;x<1200;x+=60){R(x,43,30,8,'#1b2230');R(x+4,12,26,9,'#1b2230')}
      // pilares
      for(let i=0;i<3;i++){const x=i*400+40;R(x,50,56,GY-50,'#354052');R(x,50,6,GY-50,'#4a5870');R(x+48,50,8,GY-50,'#262f3f');poly('#354052',x-18,50,x+74,50,x+56,72,x,72);
        for(let y=96;y<GY;y+=44)R(x,y,56,1.4,'#262f3f')}
      // saruê grafitado gigante
      const mural=(x,y,a,b)=>{E(x,y,46,36,a);poly(a,x-42,y-14,x-46,y-56,x-14,y-30);poly(a,x+42,y-14,x+46,y-56,x+14,y-30);E(x,y+10,30,22,'#f6f1e7');poly('#f6f1e7',x-16,y+16,x,y+44,x+16,y+16);
        for(const s of[-1,1]){E(x+s*15,y+2,11,14,b);C(x+s*15,y+2,4.5,'#0b1424');C(x+s*17,y,1.6,'#fff')}C(x,y+40,6,ROSA);ln('#0b1424',2,x-13,y+30,x,y+36,x+13,y+30)};
      mural(250,128,'#8d8a96',LIMA);mural(985,136,'#6a4a9a',CIANO);
      // letras grandes
      const bomba=(s,x,y,sz,a,b,rot)=>{t(s,x+3,y+4,sz,'#0b1424',rot);t(s,x-1.5,y-1.5,sz,'#fff',rot);t(s,x,y,sz,a,rot);c.globalAlpha=.8;t(s,x,y+sz*.12,sz*.86,b,rot);c.globalAlpha=1};
      bomba('SARUÊ',570,150,52,ROSA,'#ff8fc4',-.06);bomba('RESISTE',590,190,26,LIMA,'#d6ff8a',-.04);bomba('EDGAR',770,110,28,CIANO,'#a8f0ff',.09);
      // pixo fino
      c.lineCap='square';for(let k=0;k<26;k++){const x=rnd()*1180,y=70+rnd()*130,cor=['#d8dee8','#0b1424',ROSA,LIMA][(rnd()*4)|0];c.strokeStyle=cor;c.globalAlpha=.6;c.lineWidth=1.5;
        for(let i=0;i<3+rnd()*3;i++){const ox=x+i*7;c.beginPath();c.moveTo(ox,y+18);c.lineTo(ox+rnd()*3,y);c.lineTo(ox+5,y+3+rnd()*7);c.lineTo(ox+1,y+11);c.lineTo(ox+5,y+18);c.stroke()}c.globalAlpha=1}
      // lambe-lambe
      const lambes=[70,140,360,420,880,1070,1150];for(let i=0;i<7;i++){const x=lambes[i]+rnd()*10,y=150+rnd()*30;c.save();c.translate(x,y);c.rotate((rnd()-.5)*.14);R(-17,-23,34,46,'#d8d0bc');C(0,-7,9,[ROSA,CIANO,LIMA][i%3]);t(['SHOW','RIMA','SKATE','FEIRA'][i%4],0,9,9,'#0b1424');R(-11,16,22,2,'#0b1424');c.restore()}
      // postes de luz
      for(const x of[165,398,905,1120]){ln('#0b1424',3,x,GY,x,66,x+22,58);c.globalAlpha=.16;poly('#ffd27a',x+22,60,x+66,GY,x-18,GY);c.globalAlpha=1;E(x+22,59,7,3.4,'#ffe9a8')}
    }
  });

  api.fase({
    sd:24,th:23,dif:2,noch:1,mec:['rola'],
    n:'Fase 24: Debaixo do viaduto',s:'Madrugada, pixo e rodinha: enrole-se e desça',
    seq:['f','rola:aprende','rola:voo','rola:viga','f','rola:boliche','rola:pulo','rola:descida'],
    food:['coxinha','queijo','paodequeijo'],en:'rola_cone',semSaida:1,
    fim:'O Edgar parou de rolar lá embaixo, tonto e famoso: já tem um grafite dele no pilar. Do outro lado da avenida, a cidade ainda não dormiu…',
    final:'O Edgar parou de rolar lá embaixo, tonto e famoso: já tem um grafite dele no pilar. A galera do skate aplaudiu batendo os shapes no chão.'
  });
}});
