/* Fase 30: A Grande Gambiarra, o final. Trem-fantasma de um parque de bairro.
   Mecânica "eco": parado no gravador de rolo, o Edgar grava 4 segundos; depois um eco de fita repete tudo.
   O eco segura pedais, vira mola (pule em cima dele) e, fingindo de morto, serve de isca. Tudo desenhado em código. */
(window.EDGAR_FASES=window.EDGAR_FASES||[]).push({ordem:30,fn(api){
  const {G,H,GY,AW,R,C,E,RR,poly,ln,txt,say,spr,snd,puff,dust,hurt,hit,clamp,hh,mk,cat,isTouch}=api;
  const S=()=>G.S.eco;
  const DUR=240,SEGURA=420,PARADO=24,CIANO='#7cffcb',AMBAR='#ffcf56';
  const later=(ms,f)=>setTimeout(f,ms);

  /* ---------- montagem ---------- */
  const gravador=x=>{S().gravs.push({x,parado:0,pronto:1})};
  function pedal(x,y,w,nome){const p={x,y,w,on:0,nome};S().pedais.push(p);return p}
  function portao(x,pedal){const g={x,w:22,pedal,o:0,preso:0};S().portoes.push(g);return g}
  function muro(x,y,w){S().muros.push({x,y,w});G.plats.push({x,y,w,oculto:1})}
  const comida=(ctx,x,y,n,dx,arco)=>{for(let i=0;i<n;i++)ctx.addF(x+i*dx,y-(arco?Math.sin(i/(n-1||1)*Math.PI)*arco:0))};
  const tampa=(x,y)=>S().tampas.push({x,y});
  const bicho=(k,x,o)=>G.ens.push(Object.assign({x,x0:0,x1:0,y:GY-20,w:30,h:20,vx:-.01,alive:1,k,sn:0},o));

  // 1. apresentar: o eco segura o pedal enquanto você passa pelo portão
  api.trecho('eco:bilheteria',ctx=>{
    const x=ctx.x;
    const p=pedal(x+70,GY,48);gravador(x+200);portao(x+430,p);
    comida(ctx,x+270,GY-14,4,30);comida(ctx,x+465,150,3,24,16);
    tampa(x+94,150);tampa(x+497,128);
    S().dicas.push({x0:x-200,x1:x+330,x:x+200,y:160,t:'Pare no gravador, ande até o pedal e fique!',se:()=>!S().portoes[0].preso});
    S().cps.push(x+520);
    return x+580});

  // 2. testar: bonecos que só andam quando você não está olhando, e o carrinho do trem-fantasma
  api.trecho('eco:carrinho',ctx=>{
    const x=ctx.x;
    bicho('eco_boneco',x+170);bicho('eco_boneco',x+310);
    ctx.gap(x+420,x+1060);
    const car={x:x+424,y:GY,w:84,mx:1,bx:x+424,amp:0,sp:0,ph:0,oculto:1};G.plats.push(car);
    S().carro={p:car,x0:x+424,x1:x+1060-88,a:0};
    S().sustos.push({x:x+600,tipo:'baixo'},{x:x+755,tipo:'alto'},{x:x+900,tipo:'baixo'});
    comida(ctx,x+590,150,2,24);comida(ctx,x+745,GY-12,2,24);comida(ctx,x+888,150,2,24);
    tampa(x+830,160);
    S().dicas.push({x0:x,x1:x+260,x:x+170,y:150,t:'Eles só andam se você virar as costas'});
    S().dicas.push({x0:x+330,x1:x+590,x:x+620,y:120,t:'Caveira: pule. Morcego: finja de morto'});
    S().cps.push(x+1100);
    return x+1160});

  // 3. virar: o eco é uma mola
  api.trecho('eco:mola',ctx=>{
    const x=ctx.x;
    gravador(x+110);muro(x+380,56,130);
    comida(ctx,x+300,110,1,0);comida(ctx,x+300,80,1,0);comida(ctx,x+400,42,4,28);
    tampa(x+445,40);
    S().dicas.push({x0:x-40,x1:x+370,x:x+200,y:150,t:'Alto demais? Pule em cima do seu eco!'});
    S().cps.push(x+590);
    return x+650});

  // 4. contra o relógio: a ponte só existe enquanto alguém pisa no pedal lá em cima
  api.trecho('eco:relogio',ctx=>{
    const x=ctx.x;
    G.plats.push({x:x+10,y:162,w:66,oculto:1});S().estrados.push({x:x+10,y:162,w:66});
    const p=pedal(x+19,162,48);gravador(x+130);
    ctx.gap(x+210,x+660);
    const ponte={x:x+210,y:GY,w:450,hid:true,oculto:1};G.plats.push(ponte);S().ponte={p:ponte,pedal:p};
    bicho('eco_fantasma',x+350,{by:GY-20,ph:0});bicho('eco_fantasma',x+520,{by:GY-20,ph:2.4});
    comida(ctx,x+270,150,3,28,16);comida(ctx,x+420,150,3,28,16);comida(ctx,x+580,150,3,28,16);
    tampa(x+435,142);
    S().dicas.push({x0:x-40,x1:x+215,x:x+130,y:120,t:'O eco segura a ponte lá de cima'});
    S().cps.push(x+710);
    return x+760});

  /* ---------- bichos e projéteis ---------- */
  api.inimigo('eco_boneco',{
    skin(e){const c=G.c,m=e.anda,q=m?Math.sin(G.T*.5)*3:0;
      c.strokeStyle='#c9c9d0';c.lineWidth=1.6;c.beginPath();c.moveTo(-6,10);for(let i=0;i<4;i++)c.lineTo(i%2?-6:6,7-i*3);c.stroke();
      poly('#14101c',-12,-2,-6,9,6,9,12,-2);poly('#7a3b69',-10,-1,-5,7,5,7,10,-1);
      for(let i=0;i<5;i++)C(-10+i*5,-2+(i%2),2.6,i%2?'#ffcf56':'#7cffcb');
      C(1,-10+q*.3,9,'#14101c');C(1,-10+q*.3,7.6,'#f2e6d8');E(-6,-18+q*.3,4,3,'#e5383b');E(8,-18+q*.3,4,3,'#e5383b');C(5,-9+q*.3,2.4,'#e5383b');
      if(m){C(2,-13,1.8,'#111');C(8,-13,1.8,'#111');E(4,-5+q*.3,3.4,2.4,'#3a0a14')}else{ln('#111',1.2,0,-13,4,-12);ln('#111',1.2,6,-12,9,-13);ln('#3a0a14',1.2,1,-4,8,-4)}},
    step(e,p){
      const d=p.x+14-(e.x+15),olhando=p.face===(d>0?-1:1);
      e.anda=!olhando&&Math.abs(d)<270&&!p.pd?1:0;
      if(e.anda){e.x+=Math.sign(d)*1.7;if(G.T%14===0)snd(160,.05,'square',.03,90)}
      e.vx=d>0?.01:-.01;
      if(hit(p,e)){
        if(p.sc>0||(p.vy>0&&p.oy+p.h<=e.y+9)){e.alive=0;p.vy=-8.5;p.dj=0;G.score+=50;snd(320,.15,'square',.05,120);puff(e.x+15,e.y,'#ffcf56',14,5)}
        else if(!p.pd)hurt()}
      return true}});
  api.inimigo('eco_fantasma',{
    skin(e){const c=G.c,f=Math.sin(G.T*.12+e.ph)*2;c.globalAlpha=.88;
      c.fillStyle='#e8fff6';c.beginPath();c.moveTo(-13,9+f);c.quadraticCurveTo(-15,-14,0,-14);c.quadraticCurveTo(15,-14,13,9-f);c.lineTo(8,5);c.lineTo(4,11+f);c.lineTo(0,6);c.lineTo(-5,11-f);c.lineTo(-8,5);c.closePath();c.fill();c.globalAlpha=1;
      E(-3,-4,2.6,3.6,'#2b1b3d');E(5,-4,2.6,3.6,'#2b1b3d');E(1,3,3,2.4,'#2b1b3d');ln('#7cffcb',1.2,-10,-1,-16,2+f);ln('#7cffcb',1.2,10,-1,16,2-f)},
    step(e,p){e.y=e.by-Math.max(0,Math.sin(G.T*.035+e.ph))*46;e.vx=p.x>e.x?.01:-.01;
      if(hit(p,e)){if(p.sc>0||(p.vy>0&&p.oy+p.h<=e.y+9)){e.alive=0;p.vy=-8.5;p.dj=0;G.score+=50;snd(900,.2,'sine',.05,200);puff(e.x+15,e.y+8,'#e8fff6',14,4)}else hurt()}
      return true}});
  api.tiro('eco_sucata',s=>{const q=(s.x|0)%3;
    if(q===0){E(0,0,8,8,'#14101c');E(0,0,5.6,5.6,'#8d99ae');E(0,0,2.2,2.2,'#14101c');for(let k=0;k<6;k++)C(Math.cos(k)*7,Math.sin(k)*7,2,'#8d99ae')}
    else if(q===1){poly('#14101c',-8,-6,9,-2,-3,9);poly('#ffcf56',-6,-4,6,-1,-3,6);C(-2,-1,1.4,'#111')}
    else{E(0,0,9,6,'#14101c');E(0,0,7,4.4,'#e5383b');ln('#fff',1.4,-5,-1,5,-1)}});

  /* ---------- o eco ---------- */
  const eco=()=>S().eco;
  const pose=()=>{const e=eco();return e.st==='play'||e.st==='hold'||e.st==='rew'?e.f[e.i|0]:null};
  function limpaEco(){const e=eco();const q=pose();if(q)puff(q.x+14,q.y+9,CIANO,12);e.st='nada';e.f=[];e.i=0;e.t=0}
  function gravar(g){
    const e=eco();limpaEco();e.st='rec';g.pronto=0;g.parado=0;e.g=g;
    snd(1200,.08,'square',.05,900);later(120,()=>snd(1800,.1,'square',.04));
  }
  function fimGravacao(){
    const e=eco();let ult=-1;for(let i=0;i<e.f.length;i++)if(e.f[i].pd)ult=i;
    if(ult>=0)e.f.length=ult+1;                                     // fingiu de morto: o eco termina deitado
    e.st='play';e.i=0;e.t=0;puff(e.f[0].x+14,e.f[0].y+9,CIANO,18,5);[523,659,784].forEach((f,i)=>later(i*90,()=>snd(f,.14,'triangle',.05)));
  }
  function passoEco(){
    const s=S(),p=G.P,e=s.eco;
    if(e.st==='rec'){
      e.f.push({x:p.x,y:p.y,face:p.face,pd:p.pd,on:p.on?1:0,vx:p.vx});
      if(e.f.length%60===0)snd(660,.05,'square',.04);
      if(e.f.length>=DUR)fimGravacao();
      return}
    for(const g of s.gravs){const perto=Math.abs(p.x+14-g.x);
      if(perto>34)g.pronto=1;
      if(g.pronto&&perto<16&&p.on&&Math.abs(p.vx)<.5&&!p.pd){if(++g.parado>=PARADO)gravar(g)}else g.parado=0}
    if(e.st==='play'){e.i+=1;if(e.i>=e.f.length-1){e.i=e.f.length-1;e.st='hold';e.t=SEGURA}}
    else if(e.st==='hold'){if(--e.t<=0){e.st='rew';snd(300,.5,'sawtooth',.03,1400)}else if(e.t===120)snd(440,.12,'square',.04,330)}
    else if(e.st==='rew'){e.i-=7;if(e.i<=0){e.i=0;e.st='play'}}
    // o eco como mola
    const q=pose();
    if(q&&e.st!=='rew'&&p.vy>0&&p.oy+p.h<=q.y+9&&p.y+p.h>=q.y&&Math.abs(p.x-q.x)<24){
      p.y=q.y-p.h;p.vy=-12;p.on=0;p.co=0;p.bn=1;p.dj=0;p.sq=1.4;s.boing=14;snd(280,.25,'sine',.08,1100);puff(p.x+14,q.y,CIANO,10,4)}
  }
  const pisaEco=a=>{const q=pose();return q&&q.on&&Math.abs(q.y+18-a.y)<5&&q.x+14>a.x-6&&q.x+14<a.x+a.w+6};
  const pisaEu=a=>{const p=G.P;return p.on&&Math.abs(p.y+p.h-a.y)<5&&p.x+14>a.x-6&&p.x+14<a.x+a.w+6};

  /* saruê de fita, desenhado aqui (o eco) */
  function ecoD(q){
    const c=G.c,e=eco(),mv=q.on&&Math.abs(q.vx)>.3&&!q.pd,ph=G.T*.5;
    c.save();c.translate(Math.round(q.x+14),Math.round(q.y+18));c.scale(q.face,1);c.translate(0,-9);
    if(q.pd){c.translate(0,2);c.scale(1,-1)}
    c.globalAlpha=e.st==='rew'?.35:e.st==='hold'&&e.t<120&&(G.T>>2)%2?.3:.72;
    c.lineCap='round';ln(CIANO,3,-12,2,-22,3,-26,-5,-21,-10);
    for(const [x,a] of[[-9,0],[-5,3],[5,1.5],[8,4.5]]){const b=mv?Math.sin(ph+a)*3:0;ln(CIANO,3,x,3,x+b,8.5)}
    E(-1,1,14,8.6,'#0f4a48');E(-1,.4,12.6,7.2,'#38c9a6');
    E(9,-2,9,7,'#0f4a48');E(9,-2,7.8,5.8,'#d8fff1');poly('#d8fff1',13,-5,22,0,13,3);C(21,0,1.8,CIANO);
    for(const x of[4,10]){E(x,-9,3,4,'#0f4a48');E(x,-9,1.4,2.2,CIANO)}
    if(q.pd){ln('#0f4a48',1.4,10,-5,13,-2);ln('#0f4a48',1.4,13,-5,10,-2)}else E(12,-3.4,1.8,2.2,'#0f4a48');
    for(let y=-9;y<9;y+=4)R(-22,y+(G.T%4),44,1,'#2b1b3d88');
    c.restore();c.globalAlpha=1;
    txt(e.st==='rew'?'◀◀':'ECO',q.x+14,q.y-10,9,'center',CIANO,1);
    if(e.st==='hold'){R(q.x+2,q.y-4,24,2,'#14101c');R(q.x+2,q.y-4,24*e.t/SEGURA,2,CIANO)}
  }

  /* ---------- desenho das peças ---------- */
  function gravadorD(g){
    const c=G.c,x=g.x,e=eco(),rec=e.st==='rec'&&e.g===g,y=GY;
    RR(x-19,y-7,38,7,3,'#14101c');RR(x-17,y-6,34,4,2,'#8a5a34');
    for(const d of[-1,1]){const cx=x+d*9,a=(rec||e.st==='play')&&e.g===g?G.T*.15*(rec?1:d):0;C(cx,y-15,9,'#14101c');C(cx,y-15,7.4,'#c9c9d0');for(let k=0;k<3;k++)C(cx+Math.cos(a+k*2.1)*4,y-15+Math.sin(a+k*2.1)*4,1.8,'#14101c')}
    ln('#7a3b69',1.6,x-9,y-6,x+9,y-6);C(x,y-27,3.6,'#14101c');C(x,y-27,2.6,rec&&(G.T>>3)%2?'#ff4d6d':rec?'#7a1020':'#ff4d6d');
    if(!rec){txt('REC',x,y-37,9,'center','#ff8fa3',1);c.globalAlpha=.4+.3*Math.sin(G.T*.1);c.strokeStyle=CIANO;c.lineWidth=1.5;c.beginPath();c.ellipse(x,y-1,22,5,0,0,7);c.stroke();c.globalAlpha=1}
    if(g.parado>0){c.strokeStyle='#ff4d6d';c.lineWidth=3.4;c.beginPath();c.arc(x,y-48,8,-Math.PI/2,-Math.PI/2+6.283*g.parado/PARADO);c.stroke()}
  }
  function pedalD(a){
    const c=G.c,dn=a.on?3:0,x=a.x,y=a.y;
    RR(x-2,y-4,a.w+4,5,2,'#14101c');poly('#14101c',x+1,y-3,x+6,y-10+dn,x+a.w-6,y-10+dn,x+a.w-1,y-3);poly(a.on?CIANO:AMBAR,x+4,y-4,x+8,y-8.6+dn,x+a.w-8,y-8.6+dn,x+a.w-4,y-4);
    for(let i=0;i<3;i++)ln('#14101c',1.4,x+a.w*(.34+i*.16),y-8+dn,x+a.w*(.3+i*.16),y-4);
    if(a.on)spr('particles/glow',x+a.w/2,y-6,a.w*1.5,30,CIANO,.7,1);
    if(a.nome)txt(a.nome,x+a.w/2,y+12,11,'center',a.on?CIANO:AMBAR,1);
  }
  function portaoD(g){
    const c=G.c,sobe=g.o*(GY-20),x=g.x;
    R(x-6,0,4,GY,'#14101c');R(x+g.w+2,0,4,GY,'#14101c');
    c.save();c.beginPath();c.rect(x-4,0,g.w+8,GY);c.clip();c.translate(0,-sobe);
    R(x,-30,g.w,GY+30,'#2a1c30');for(let i=0;i<3;i++){R(x+2+i*7.4,-30,4,GY+30,'#8a7a96');R(x+2+i*7.4,-30,1.2,GY+30,'#d8cce8')}
    for(let y=20;y<GY-20;y+=46)R(x,y,g.w,5,'#5a4a66');
    for(let i=0;i<3;i++)poly('#c9c9d0',x+1+i*7.4,GY-8,x+4+i*7.4,GY,x+7+i*7.4,GY-8);
    C(x+g.w/2,GY-60,10,'#f2e6d8');C(x+g.w/2-3.4,GY-62,2.8,'#14101c');C(x+g.w/2+3.4,GY-62,2.8,'#14101c');R(x+g.w/2-4,GY-55,8,4,'#14101c');
    c.restore();
    C(x+g.w/2,8,5,'#14101c');C(x+g.w/2,8,3.5,g.o>.5?CIANO:'#ff4d6d');
  }
  function carroD(k){
    const c=G.c,p=k.p,x=p.x,y=p.y;
    poly('#14101c',x-4,y-2,x+p.w+4,y-2,x+p.w+10,y+20,x+2,y+22);poly('#7a3b69',x,y,x+p.w,y,x+p.w+6,y+17,x+4,y+19);R(x,y,p.w,4,AMBAR);
    E(x+p.w-10,y+9,9,7,'#f2e6d8');C(x+p.w-13,y+7,2.2,'#14101c');C(x+p.w-6,y+7,2.2,'#14101c');ln('#14101c',1.4,x+p.w-15,y+13,x+p.w-4,y+13);
    txt('TREM FANTASMA',x+32,y+10,8,'center','#ffe9a8',1);
    for(const wx of[x+14,x+p.w-14]){C(wx,y+22,7,'#14101c');C(wx,y+22,4.4,'#8d99ae');const a=x*.2;ln('#14101c',1.4,wx-Math.cos(a)*4,y+22-Math.sin(a)*4,wx+Math.cos(a)*4,y+22+Math.sin(a)*4)}
  }
  function sustoD(u){
    const c=G.c,x=u.x;
    if(u.tipo==='baixo'){ln('#8a5a34',4,x,GY+40,x,GY-10);
      C(x,GY-13,9.5,'#14101c');C(x,GY-13,8,'#f2e6d8');R(x-5,GY-8,10,7,'#f2e6d8');C(x-3,GY-14,2.6,'#14101c');C(x+4,GY-14,2.6,'#14101c');for(let i=-3;i<5;i+=3)ln('#14101c',1,x+i,GY-6,x+i,GY-2);
      ln('#f2e6d8',3,x-7,GY-6,x-13,GY-16+Math.sin(G.T*.2)*3);ln('#f2e6d8',3,x+7,GY-6,x+13,GY-16-Math.sin(G.T*.2)*3)}
    else{const by=GY-24+Math.sin(G.T*.1)*1.5,f=Math.sin(G.T*.4)*5;ln('#c9c9d0',1,x,-4,x,by-6);
      poly('#14101c',x-4,by,x-24,by-10-f,x-19,by+2,x-13,by-1,x-9,by+5);poly('#14101c',x+4,by,x+24,by-10-f,x+19,by+2,x+13,by-1,x+9,by+5);E(x,by,8,7,'#14101c');E(x,by,6,5.4,'#4a2f66');
      poly('#14101c',x-6,by-4,x-5,by-12,x-1,by-6);poly('#14101c',x+6,by-4,x+5,by-12,x+1,by-6);C(x-2.6,by-1,1.6,'#ff4d6d');C(x+2.6,by-1,1.6,'#ff4d6d')}
  }

  /* ================= CHEFÃO: A Grande Gambiarra ================= */
  let maqCn=null;
  function corpoMaquina(){return mk(170,190,2,()=>{
    const c=G.c;
    // rodas de pneu e chassi de carrossel
    for(const x of[30,82,138]){C(x,172,18,'#14101c');C(x,172,11,'#3a3448');C(x,172,5,'#c9c9d0')}
    poly('#14101c',6,170,14,138,160,132,166,170);poly('#7a3b69',10,166,17,142,156,137,161,166);for(let i=0;i<9;i++)C(22+i*16,152,3.4,i%2?AMBAR:CIANO);
    // torso: geladeira velha, TV, ventilador e tambor
    RR(32,64,84,78,8,'#14101c');RR(35,67,78,72,6,'#9fb8b0');R(35,100,78,3,'#14101c');R(104,74,4,20,'#14101c');R(104,108,4,22,'#14101c');
    RR(42,108,48,28,4,'#14101c');RR(45,111,42,22,3,'#2a3a5a');
    C(134,98,27,'#14101c');C(134,98,23,'#3a3448');for(let k=0;k<12;k++)ln('#8d99ae',1,134,98,134+Math.cos(k*.524)*23,98+Math.sin(k*.524)*23);
    RR(8,96,28,40,5,'#14101c');RR(11,99,22,34,3,'#e5383b');R(11,106,22,3,'#ffe9a8');R(11,124,22,3,'#ffe9a8');
    // cabeça: cara de monstro de parque, mal pintada
    RR(36,14,80,54,18,'#14101c');RR(39,17,74,48,15,'#5fae6a');
    poly('#14101c',40,26,24,2,54,18);poly('#f2e6d8',41,23,30,8,50,19);poly('#14101c',112,26,128,2,98,18);poly('#f2e6d8',111,23,122,8,102,19);
    RR(50,47,52,14,5,'#3a0a14');for(let i=0;i<6;i++){poly('#f2e6d8',52+i*8,47,56+i*8,55,60+i*8,47);poly('#f2e6d8',56+i*8,61,60+i*8,54,64+i*8,61)}
    // gambiarra: fios, fita isolante, guarda-chuva e antena
    c.lineWidth=2.4;for(const [col,a,b] of[['#e5383b',20,140],['#ffcf56',150,60],['#14101c',8,40]]){c.strokeStyle=col;c.beginPath();c.moveTo(a,130);c.bezierCurveTo(a-20,70,b+30,40,b,100);c.stroke()}
    R(64,80,26,9,'#3a3a44');R(70,76,9,26,'#3a3a44');
    ln('#c9c9d0',2,126,70,150,26);c.fillStyle='#ff4fa3';c.beginPath();c.moveTo(130,34);c.quadraticCurveTo(150,4,170,34);c.quadraticCurveTo(150,26,130,34);c.fill();
    c.font='10px "Lilita One",sans-serif';c.textAlign='center';c.fillStyle='#14101c';c.fillText('GAMBIARRA 3000',74,96);
  })}
  const zeRoberto=(x,y)=>cat(x,y,1,-1,{angry:1,sit:1});
  function tayCabeca(x,y,tonto){const c=G.c;
    poly('#14101c',x-9,y+18,x-7,y+4,x+7,y+4,x+9,y+18);poly('#ff7a3d',x-7,y+17,x-5,y+6,x+5,y+6,x+7,y+17);
    C(x,y-4,10.5,'#14101c');C(x,y-4,9,'#c68e5e');R(x-10,y-15,20,6,'#14101c');
    c.strokeStyle='#14101c';c.lineWidth=2.4;for(const d of[-1,1]){c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+d*10,y+4,x+d*13,y-4);c.quadraticCurveTo(x+d*14,y-7,x+d*11,y-6);c.stroke()}
    if(tonto){ln('#111',1.2,x-6,y-7,x-2,y-3);ln('#111',1.2,x-2,y-7,x-6,y-3);ln('#111',1.2,x+2,y-7,x+6,y-3);ln('#111',1.2,x+6,y-7,x+2,y-3)}else{C(x-4,y-5,1.6,'#111');C(x+4,y-5,1.6,'#111');ln('#111',1.6,x-7,y-9,x-2,y-7);ln('#111',1.6,x+7,y-9,x+2,y-7)}}
  function manequim(x,y){poly('#14101c',x-11,y+18,x-7,y+2,x+7,y+2,x+11,y+18);poly('#c2185b',x-9,y+17,x-5,y+4,x+5,y+4,x+9,y+17);
    E(x,y-7,9,11,'#14101c');E(x,y-7,7.6,9.6,'#f2e6d8');C(x-3,y-8,2.4,'#111');C(x+3.4,y-9,1.2,'#111');E(x,y-1,3.4,1.6+Math.abs(Math.sin(G.T*.2)),'#a3102a');ln('#8a7a70',.8,x,y-16,x+2,y-9)}
  /* o Saruê Invejoso */
  function invejoso(x,y,face,o){const c=G.c,mv=o.anda,ph=G.T*.55;
    c.save();c.translate(x,y);c.scale(face,1);c.lineCap='round';
    ln('#c0567a',3.4,-13,0,-26,3,-30,-8,-24,-13);
    for(const [lx,a] of[[-9,0],[-4,3],[6,1.5],[10,4.5]]){const b=mv?Math.sin(ph+a)*4:0;ln('#14101c',3.6,lx,3,lx+b,11)}
    E(-1,0,16,11,'#14101c');E(-1,0,14.4,9.4,'#6a5a72');poly('#3a1f52',-13,-6,2,-12,8,6,-8,9);
    E(10,-4,10.5,9,'#14101c');E(10,-4,9,7.6,'#e8d8e8');poly('#e8d8e8',15,-8,27,-1,15,3);C(26,-1,2.4,'#c0567a');
    for(const ex of[5,13]){E(ex,-13,3.6,5,'#14101c');E(ex,-13,1.8,3,'#c0567a')}
    if(o.cheira){ln('#111',1.3,10,-6,15,-5);txt('snif snif',0,0,1,'center','#fff',1)}else if(o.tonto){ln('#111',1.2,11,-8,15,-4);ln('#111',1.2,15,-8,11,-4)}else{C(13,-6,2.2,'#111');C(13.6,-6.6,.7,'#ff5a5a');ln('#111',1.6,9,-11,17,-8)}
    for(let i=0;i<3;i++)poly('#ffcf56',-2+i*4,-13,0+i*4,-18,2+i*4,-13);
    c.restore();
  }
  const FALAS=['','Ai, minha gambiarra!','Segura essa lâmpada!','Vocês deixaram ele entrar?!','Desmonta não!','Só falta um parafuso!'];
  function dano(b){
    if(b.inv>0||b.dead)return false;
    limpaEco();b.ondas=[];G.shots.length=0;
    api.bossHit(AMBAR);b.inv=100;later(60,()=>snd(120,.6,'sawtooth',.08,40));
    if(!b.dead)G.bubble={t:110,txt:FALAS[b.max-b.hp]||'Ai!'};
    return true;
  }
  const faseDe=b=>b.hp>4?1:b.hp>2?2:3;

  api.chefe('eco_gambi',{
    semPlataformas:true,
    falaFim:'Desmontou tudo… sobrou um parafuso!',
    spawn(L){
      const a=L.len-AW,s=S();limpaEco();
      s.gravs.push({x:a+125,parado:0,pronto:0});
      s.arena={a,fase:0,A:pedal(a+22,GY,44,'A'),B:pedal(a+218,GY,44,'B'),lx:a+100,ly:40,inv:null,t:0};
      return{k:'eco_gambi',a,x:a+342,y:GY,w:1,h:1,hp:6,max:6,inv:60,t:0,ondas:[]}},
    rect:()=>({x:-999,y:-999,w:1,h:1}),
    pos:b=>{const s=S(),v=s.arena.inv;return v?{x:v.x,y:v.y-10}:{x:b.x-30,y:100}},
    step(b){
      const s=S(),m=s.arena,p=G.P,a=m.a,pc=p.x+14;
      if(b.dead){b.ondas=[];G.shots.length=0;return}
      if(b.inv>0)b.inv--;
      const f=faseDe(b);
      if(f!==m.fase){m.fase=f;m.t=0;b.t=0;
        G.banner=[null,{t:170,a:'1. Curto-circuito',b:'Os pedais A e B juntos: você num, o eco no outro'},{t:170,a:'2. A lâmpada-mestra',b:'Use o eco de mola e alcance a lâmpada'},{t:190,a:'3. O Saruê Invejoso',b:'Grave-se fingindo de morto e pule nele enquanto cheira'}][f];
        if(f>1&&p.hp<3){p.hp++;m.cat=130;puff(pc,p.y,'#ff4d6d',12);snd(1046,.2,'triangle',.05)}
        if(f===3)m.inv={x:b.x-50,y:GY-11,vx:-2,vy:-6,face:-1,st:'descanso',t:150}}
      if(m.cat>0)m.cat--;
      // a máquina é sólida
      if(p.x+p.w>b.x-72&&f<3){p.x=b.x-72-p.w;p.vx=Math.min(0,p.vx)}
      if(f===1&&m.A.on&&m.B.on)dano(b);
      if(f===2&&Math.abs(pc-m.lx)<22&&Math.abs(p.y+9-m.ly)<24){if(dano(b)){p.vy=-2}}
      if(f<3){
        b.t++;
        const cada=f===1?170:150;
        if(b.t%cada===cada-30)snd(500,.25,'square',.04,900);
        if(b.t%cada===0){const tt=64,ox=b.x-62,oy=110;G.shots.push({x:ox,y:oy,vx:(pc-ox)/tt,vy:(GY-10-oy-.06*tt*(tt+1))/tt,g:.12,r:7,k:'eco_sucata',life:200,a:0});snd(200,.2,'triangle',.06,500)}
        if(b.t%360===300){G.shake=5;snd(110,.45,'sawtooth',.08,220)}
        if(b.t%360===335){b.ondas.push({x:b.x-72,v:-2.6});snd(80,.4,'triangle',.08,50)}
      }else{
        const v=m.inv,q=pose(),isca=q&&q.pd&&eco().st==='hold'?q:null;
        if(v.hit>0)v.hit--;
        if(v.y<GY-11||v.vy<0){v.vy+=.4;v.y+=v.vy;v.x=clamp(v.x+v.vx,a+20,a+AW-56);if(v.y>=GY-11){v.y=GY-11;v.vy=0;dust(v.x,GY,6)}}
        else if(v.st==='tonto'){if(--v.t<=0){v.st='corre';v.t=170}}
        else if(isca){const d=isca.x+14-v.x;v.face=d>0?1:-1;
          if(Math.abs(d)>26){v.st='vai';v.x+=v.face*1.8}
          else{if(v.st!=='cheira'){G.bubble={t:120,txt:'Ué… esse morreu MESMO?'};snd(400,.3,'sine',.05,300)}v.st='cheira';if(G.T%30===0)snd(900,.04,'square',.02,700)}}
        else if(v.st==='cheira'||v.st==='vai'){v.st='descanso';v.t=60}
        else if(v.st==='descanso'){if(--v.t<=0){v.st='corre';v.t=170;snd(220,.3,'sawtooth',.05,600);if(p.pd)G.bubble={t:90,txt:'Você eu SEI que tá vivo!'}}}
        else{const d=pc-v.x;v.vx=clamp(v.vx+Math.sign(d)*.08,-2.2,2.2);v.x=clamp(v.x+v.vx,a+20,a+AW-56);v.face=v.vx>0?1:-1;
          if(--v.t===60&&Math.abs(d)<150){v.vy=-6.5}
          if(v.t<=0){v.st='descanso';v.t=150;v.vx=0;G.bubble={t:70,txt:'Ufa… peraí…'}}}
        const r={x:v.x-15,y:v.y-12,w:30,h:23};
        if(hit(p,r)&&!v.hit){
          if(p.vy>0&&p.oy+p.h<=r.y+10){p.vy=-9;p.dj=0;v.hit=30;
            if(v.st==='cheira'){if(dano(b)){v.st='tonto';v.t=80;v.vy=-5;v.vx=p.x+14<v.x?2.5:-2.5}}
            else{snd(500,.15,'sine',.04,200);G.bubble={t:70,txt:'Desviei! Sou mais esperto!'};v.x=clamp(v.x+(p.face>0?36:-36),a+20,a+AW-56)}}
          else if((v.st==='corre'||v.vy)&&!p.pd)hurt()}
      }
      for(const o of b.ondas){o.x+=o.v;if(Math.abs(o.x-pc)<11&&p.y+p.h>GY-13)hurt()}
      b.ondas=b.ondas.filter(o=>o.x>a-30);
    },
    draw(b){
      const c=G.c,s=S(),m=s.arena,T=G.T,a=m.a,f=m.fase||1;
      if(!maqCn)maqCn=corpoMaquina();
      const x=b.x-85,treme=(b.inv>60?Math.sin(T*1.6)*3:0)+Math.sin(T*.07)*1.5,caida=b.dead?1:f===3?.35:0;
      if(!b.dead){
        c.save();c.translate(b.x-72,GY);c.scale(.76,.76);c.translate(72-b.x,-GY); // encolhida: cabe à esquerda dos botões de toque e abaixo do placar
        c.translate(b.x+treme,GY);c.rotate(caida*.07);c.translate(-b.x,-GY);
        c.drawImage(maqCn,x,GY-188,170,190);
        // olhos, hélice, braço e lâmpadas vivos
        const eye=(ex,ey)=>{C(ex,ey,9,'#14101c');C(ex,ey,7,'#fff');C(ex-2+Math.sin(T*.05),ey+1,3,b.inv>60?'#888':'#e5383b')};
        eye(x+60,GY-154);eye(x+92,GY-154);
        for(let k=0;k<4;k++){const an=T*.2+k*1.571;E(x+134+Math.cos(an)*10,GY-90+Math.sin(an)*10,6,6,'#ffcf56aa')}C(x+134,GY-90,4,'#14101c');
        const br=Math.sin(T*.06)*.35+(b.t%160>130?-.8:0);c.save();c.translate(x+34,GY-100);c.rotate(br);ln('#14101c',9,0,0,-34,14);ln('#8d99ae',5,0,0,-34,14);E(-38,16,10,8,'#14101c');E(-38,16,8,6,'#e5383b');c.restore();
        RR(x+47,GY-75,36,15,2,'#2a3a5a');for(let i=0;i<7;i++)R(x+48+i*5,GY-72+((T*3+i*7)%11),4,2,'#7cffcb');
        for(let i=0;i<7;i++)C(x+38+i*13,GY-178+Math.sin(i)*4,3,((T/10|0)+i)%3===0?'#fff':i%2?AMBAR:CIANO);
        // os vilões pendurados na máquina
        zeRoberto(x+72,GY-183);tayCabeca(x+20,GY-136,b.inv>60);manequim(x+150,GY-132);
        if(f<3)invejoso(x+108,GY-124,-1,{});
        c.restore();
        if(f===1){ln('#14101c',3,m.A.x+22,GY+2,m.A.x+22,H);for(const q of[m.A,m.B]){c.setLineDash([5,5]);c.lineDashOffset=-T*.4;ln(q.on?CIANO:'#ffcf5688',2,q.x+q.w/2,GY+22,b.x-60,GY+22);c.setLineDash([])}}
        if(f===2){ln('#c9c9d0',1.5,m.lx,-4,m.lx,m.ly-12);spr('particles/glow',m.lx,m.ly,90,90,AMBAR,.9,1);C(m.lx,m.ly,15,'#14101c');C(m.lx,m.ly,12.5,'#ffe9a8');ln('#e5383b',1.6,m.lx-6,m.ly+4,m.lx-3,m.ly-4,m.lx,m.ly+4,m.lx+3,m.ly-4,m.lx+6,m.ly+4);R(m.lx-7,m.ly-17,14,6,'#8d99ae');
          const q=(T%50)/50;c.globalAlpha=1-q;c.strokeStyle=AMBAR;c.lineWidth=2;c.beginPath();c.arc(m.lx,m.ly,16+q*14,0,7);c.stroke();c.globalAlpha=1}
        const v=m.inv;
        if(f===3&&v){invejoso(v.x,v.y,v.face,{anda:v.st==='corre'||v.st==='vai',cheira:v.st==='cheira',tonto:v.st==='tonto'});
          if(v.st==='cheira'){txt('snif snif',v.x,v.y-30,11,'center','#fff',1);if((T>>3)%2)poly(CIANO,v.x-6,v.y-48,v.x+6,v.y-48,v.x,v.y-40)}
          else if(v.st==='descanso')txt('ufa',v.x,v.y-28,10,'center','#c9b8d8',1);else if(v.st==='corre'&&(T>>2)%2)txt('!',v.x,v.y-30,16,'center','#ff4d6d',1)}
      }else{
        // tudo desaba: peças voando e os vilões tontos
        const q=Math.min(1,(m.t++)/80);
        for(let i=0;i<22;i++){const px=b.x-60+hh(i)*130+(hh(i+1)-.5)*q*160,py=Math.min(GY-5,GY-150+hh(i+2)*120-Math.sin(q*Math.PI)*60+q*q*180);
          c.save();c.translate(px,py);c.rotate(q*(hh(i+3)-.5)*14);if(i%3===0){C(0,0,9,'#14101c');C(0,0,4,'#c9c9d0')}else if(i%3===1)RR(-10,-5,20,10,2,['#9fb8b0','#e5383b','#5fae6a','#7a3b69'][i%4]);else poly(AMBAR,-8,5,0,-9,8,5);c.restore()}
        cat(b.x-55,GY-15,1,-1,{sit:1,dizzy:1});tayCabeca(b.x-5,GY-18,1);manequim(b.x+30,GY-18);invejoso(b.x+62,GY-11,-1,{tonto:1});
        if(G.T%12===0)puff(b.x-50+Math.random()*110,GY-40-Math.random()*90,['#ff4fa3',CIANO,AMBAR][Math.random()*3|0],14,6);
      }
      // ondas no chão
      for(const o of b.ondas){poly('#14101c',o.x-15,GY,o.x-5,GY-10,o.x,GY-19,o.x+6,GY-9,o.x+15,GY);poly(AMBAR,o.x-6,GY-2,o.x,GY-15,o.x+6,GY-2)}
      // Catuaba torcendo
      cat(a+10,GY-15,1,1,{sit:1,w:1});if(m.cat>0)say('Toma um coração!',a+30,GY-44);
    }
  });

  api.mecanica('eco',{
    reset(){G.S.eco={gravs:[],pedais:[],portoes:[],muros:[],estrados:[],sustos:[],dicas:[],cps:[],tampas:[],carro:null,ponte:null,arena:null,eco:{st:'nada',f:[],i:0,t:0,g:null},boing:0}},
    build(){
      const s=S();G.cps.length=0;for(const x of s.cps)G.cps.push({x,hit:0});
      G.letters.length=0;s.tampas.forEach((t,i)=>G.letters.push({x:t.x,y:t.y,ch:'EDGAR'[i],got:0,p:{}}));
      G.babies.length=0;
    },
    step(){
      const s=S(),p=G.P,T=G.T,pc=p.x+14;
      if(G.boss&&G.boss.dead){passoEco();return}
      passoEco();
      for(const a of s.pedais){const on=!!(pisaEu(a)||pisaEco(a));if(on&&!a.on){snd(520,.1,'square',.05,780);puff(a.x+a.w/2,a.y-6,CIANO,8)}a.on=on?1:0}
      for(const g of s.portoes){
        if(pc>g.x+g.w+18)g.preso=1;
        const abre=g.preso||g.pedal.on;
        if(abre&&g.o===0)snd(200,.3,'square',.05,500);
        g.o=clamp(g.o+(abre?.09:-.05),0,1);
        if(g.o<.75&&p.x+p.w>g.x&&p.x<g.x+g.w){p.x=p.ox+14<g.x+g.w/2?g.x-p.w:g.x+g.w;p.vx=0}}
      for(const w of s.muros)if(p.x+p.w>w.x&&p.x<w.x+w.w&&p.y+p.h>w.y+5){
        if(p.ox+14<w.x+w.w/2)p.x=w.x-p.w;else p.x=w.x+w.w;p.vx=0}
      const pt=s.ponte;
      if(pt){const era=!pt.p.hid;pt.p.hid=!pt.pedal.on;if(era!==!pt.p.hid&&Math.abs(pt.p.x-pc)<500)snd(era?300:600,.2,'triangle',.05,era?120:1200)}
      // o carrinho: anda com alguém em cima, volta sozinho
      const k=s.carro;
      if(k){const q=k.p,emCima=p.on&&p.lp===q;
        if(emCima){if(!k.a){snd(90,.4,'sawtooth',.06,160);k.a=1}}
        else if(p.on&&p.lp&&p.lp.g)k.a=0;
        if(p.y>H-10)k.a=0;
        let nx=q.x;
        if(k.a)nx=Math.min(k.x1,q.x+1.4);else if(pc<k.x0+90||pc>k.x1+180)nx=pc<k.x0+90?Math.max(k.x0,q.x-5):q.x;
        if(!k.a&&p.y>H-10)nx=k.x0;
        const dx=nx-q.x;q.bx=nx;
        if(k.a&&!emCima&&!p.on)p.x+=dx;                              // no ar, vai junto com o carrinho
        if(dx>0&&T%9===0)snd(140,.04,'square',.02,100)}
      for(const u of s.sustos){
        const r=u.tipo==='baixo'?{x:u.x-6,y:GY-19,w:12,h:19}:{x:u.x-12,y:GY-32,w:24,h:13};
        if(!p.pd&&hit(p,r))hurt();
        if(Math.abs(u.x-pc)<150&&T%70===0)snd(u.tipo==='alto'?1500:110,.15,'square',.02,u.tipo==='alto'?900:70)}
      // realejo desafinado
      if(G.mode==='play'&&T%20===0){const luta=G.lock?1:0,n=(T/(luta?10:20)|0)%16,m=[330,392,494,392,311,370,466,370,330,392,494,659,622,494,466,370][n];snd(m*(1+Math.sin(T)*.006),.3,'triangle',.02);if(n%4===0)snd(m/4,.4,'sine',.05)}
    },
    onToss(o){
      const s=S(),b=G.boss,m=s.arena;
      if(b&&!b.dead&&m){const v=m.inv;
        if(m.fase===3&&v){
          if(o.t===1&&v.st==='cheira'&&Math.abs(v.x-o.x)<260){const tt=Math.max(10,Math.abs(v.x-o.x)/7);o.vx=(v.x-o.x)/tt;o.g=.2;o.vy=(v.y-o.y)/tt-.1*(tt+1)}
          if(Math.hypot(o.x-v.x,o.y-v.y)<24){if(v.st==='cheira'){if(dano(b)){v.st='tonto';v.t=80;v.vy=-5;v.vx=o.vx>0?2.5:-2.5}}else{puff(o.x,o.y,'#cfe3c0',8);G.bubble={t:60,txt:'Desviei!'}}o.st=3;o.t=0}}
        else if(m.fase===2&&Math.hypot(o.x-m.lx,o.y-m.ly)<22){G.bubble={t:70,txt:'O vidro é grosso demais!'};o.st=3;o.t=0}
        else if(o.x>b.x-70){puff(o.x,o.y,'#fff',8);snd(900,.08,'square',.03,400);o.st=3;o.t=0}}
      return false},
    drawBack(){
      const c=G.c,W=G.W,T=G.T;
      // lâmpadas do parque piscando (metade queimada)
      const o=G.cam*.5;for(let i=Math.floor(o/34)-1;i*34-o<W+34;i++){const x=i*34-o,y=54+Math.abs(Math.sin(i*.62))*14,on=hh(i)<.6&&((T/14|0)+i)%3!==0;C(x,y,2.6,on?[AMBAR,CIANO,'#ff6fae'][((i%3)+3)%3]:'#4a3a58');if(on)spr('particles/glow',x,y,16,16,[AMBAR,CIANO,'#ff6fae'][((i%3)+3)%3],.55,1)}
    },
    draw(){
      const s=S(),c=G.c,cam=G.cam,W=G.W,T=G.T,vis=(x,m)=>x>cam-(m||200)&&x<cam+W+(m||200);
      // chão: passeio de tábuas e trilho
      const g=G.plats.filter(p=>p.g);
      for(const p of g){if(p.x+p.w<cam||p.x>cam+W)continue;R(p.x,p.y,p.w,H-p.y,'#1c1620');R(p.x,p.y,p.w,5,'#6a4a78');R(p.x,p.y,p.w,1.6,'#d8b8e8');
        for(let x=Math.ceil(Math.max(p.x,cam-20)/28)*28;x<Math.min(p.x+p.w-10,cam+W+20);x+=28){R(x,p.y+12,16,26,'#3a2430');R(x+2,p.y+12,2,26,'#5a3a48')}
        R(p.x,p.y+16,p.w,3,'#8d99ae');R(p.x,p.y+30,p.w,3,'#8d99ae')}
      for(let i=0;i<g.length-1;i++){const a=g[i].x+g[i].w,b=g[i+1].x;if(b<cam||a>cam+W)continue;
        R(a,GY+26,b-a,H-GY,'#07040c');ln('#8d99ae',3,a,GY+25,b,GY+25);for(let x=a+30;x<b;x+=64){ln('#3a2a44',4,x,GY+27,x+14,H);ln('#3a2a44',4,x+14,GY+27,x,H)}
        for(let x=a+50;x<b-30;x+=110){const z=(T>>5)%2;c.globalAlpha=.8;C(x,H-9,2.2,z?'#ff4d6d':CIANO);C(x+10,H-9,2.2,z?'#ff4d6d':CIANO);c.globalAlpha=1}}
      // ponte fantasma
      const pt=s.ponte;
      if(pt&&vis(pt.p.x+225,500)){const q=pt.p,on=!q.hid,e=eco(),pisca=on&&e.st==='hold'&&e.t<120&&(T>>2)%2;
        if(on){c.globalAlpha=pisca?.35:1;R(q.x,q.y,q.w,6,CIANO);R(q.x,q.y,q.w,2,'#e8fff6');for(let x=q.x+6;x<q.x+q.w-8;x+=22)R(x,q.y+6,10,5,'#2a7a66');spr('particles/glow',q.x+q.w/2,q.y+4,q.w,34,CIANO,.35,1);c.globalAlpha=1}
        else{c.setLineDash([6,6]);ln('#7cffcb66',2,q.x,q.y+1,q.x+q.w,q.y+1);c.setLineDash([])}}
      for(const q of s.estrados)if(vis(q.x)){R(q.x+6,q.y,5,GY-q.y,'#3a2430');R(q.x+q.w-11,q.y,5,GY-q.y,'#3a2430');ln('#3a2430',2,q.x+8,q.y+8,q.x+q.w-8,GY-4);RR(q.x-2,q.y,q.w+4,9,3,'#14101c');R(q.x,q.y+1,q.w,5,'#8a5a78');R(q.x,q.y+1,q.w,1.4,'#f2d8f0')}
      for(const w of s.muros)if(vis(w.x)){const h=GY-w.y;RR(w.x-2,w.y-2,w.w+4,h+3,6,'#14101c');R(w.x+1,w.y+1,w.w-2,h-2,'#3f5a4a');
        for(let x=w.x+8;x<w.x+w.w-4;x+=20)R(x,w.y+2,2,h-4,'#2a3f34');
        const mx=w.x+w.w/2;E(mx,w.y+62,44,36,'#14101c');E(mx,w.y+62,41,33,'#5fae6a');for(const d of[-16,16]){C(mx+d,w.y+52,9,'#fff');C(mx+d+2,w.y+54,4,'#e5383b')}RR(mx-26,w.y+74,52,15,6,'#3a0a14');for(let i=0;i<6;i++)poly('#f2e6d8',mx-24+i*8,w.y+74,mx-20+i*8,w.y+82,mx-16+i*8,w.y+74);
        txt('O HORROR',mx,w.y+116,15,'center',AMBAR,1);R(w.x-2,w.y-2,w.w+4,5,AMBAR)}
      for(const a of s.portoes)if(vis(a.x))portaoD(a);
      for(const a of s.pedais)if(vis(a.x))pedalD(a);
      for(const a of s.gravs)if(vis(a.x))gravadorD(a);
      if(s.carro&&vis(s.carro.p.x))carroD(s.carro);
      for(const u of s.sustos)if(vis(u.x))sustoD(u);
    },
    drawTop(){
      const s=S(),p=G.P,q=pose();
      if(q)ecoD(q);
      if(!G.lock)for(const d of s.dicas)if(p.x>d.x0&&p.x<d.x1&&(!d.se||d.se())&&s.eco.st!=='rec'&&(G.T%320)<240)say(d.t,d.x,d.y);
    },
    drawFront(){
      const e=S().eco,W=G.W,c=G.c;
      // luz fraca do parque em volta do Edgar
      spr('lighting/soft',G.P.x+14-G.cam,G.P.y,250,200,'#ffe9a8',.09,1);
      if(e.st==='rec'){const r=1-e.f.length/DUR,y=G.lock?64:52;RR(W/2-112,y,224,30,8,'#14101cdd');C(W/2-96,y+10,5,(G.T>>3)%2?'#ff4d6d':'#7a1020');
        txt('GRAVANDO '+Math.ceil((DUR-e.f.length)/60)+'s: fique onde o eco deve ficar',W/2+8,y+11,11,'center','#fff',1);RR(W/2-102,y+21,204,5,2.5,'#3a2a44');RR(W/2-102,y+21,204*r,5,2.5,'#ff4d6d')}
      // cortina de luzes queimadas na frente
      const o=G.cam*1.25,vao=230;c.lineWidth=1.4;
      for(let i=Math.floor(o/vao)-1;i*vao-o<W+vao;i++){const x=i*vao-o;c.strokeStyle='#07040c';c.beginPath();c.moveTo(x,-4);c.quadraticCurveTo(x+vao/2,34,x+vao,-4);c.stroke()}
    }
  });

  api.tema(29,{
    pt:['#d8b8e8','#6a4a78','#1c1620','#3a2430'],
    atmo:['#ffcf56',.05,'#00000000'],
    cena(){
      const c=G.c,rnd=api.rnd;
      const g=c.createLinearGradient(0,0,0,GY);g.addColorStop(0,'#140c28');g.addColorStop(.65,'#3b2458');g.addColorStop(1,'#7a3b69');R(0,0,1200,GY,g);
      for(let i=0;i<90;i++){c.globalAlpha=.25+rnd()*.5;C(rnd()*1200,rnd()*120,.5+rnd()*.8,'#fff')}c.globalAlpha=1;
      // roda-gigante enferrujada
      for(const [cx,cy,r] of[[210,120,92],[870,140,70]]){c.strokeStyle='#5a3050';c.lineWidth=3;c.beginPath();c.arc(cx,cy,r,0,7);c.stroke();c.lineWidth=1.4;c.beginPath();c.arc(cx,cy,r*.82,0,7);c.stroke();
        for(let k=0;k<10;k++){const a=k*.628+.2,x=cx+Math.cos(a)*r,y=cy+Math.sin(a)*r;ln('#5a3050',1.4,cx,cy,x,y);RR(x-7,y,14,11,4,['#8a3a4a','#3a6a5a','#a8743a'][k%3])}
        ln('#4a2844',4,cx,cy,cx-36,GY);ln('#4a2844',4,cx,cy,cx+36,GY);C(cx,cy,7,'#a8743a')}
      // barracas de argola e tiro
      for(let i=0;i<7;i++){const x=i*176+20+rnd()*26,w=92+rnd()*30,y=206,h=52;
        R(x,y-h,w,h,'#241830');for(let k=0;k<w;k+=14)R(x+k,y-h-16,7,16,i%2?'#a82a44':'#2a7a70');for(let k=7;k<w;k+=14)R(x+k,y-h-16,7,16,'#e8d8c0');
        for(let k=0;k<w;k+=14)E(x+k+7,y-h,7,5,(k/14)%2?'#e8d8c0':i%2?'#a82a44':'#2a7a70');
        for(let k=12;k<w-8;k+=22){if(i%3===0){C(x+k,y-24,7,'#e8d8c0');C(x+k,y-24,4,'#a82a44');C(x+k,y-24,1.6,'#e8d8c0')}else{E(x+k,y-22,6,5,'#ffcf56');C(x+k+4,y-27,3.4,'#ffcf56');poly('#e5383b',x+k+6,y-28,x+k+11,y-26,x+k+6,y-25)}}
        R(x-3,y-12,w+6,12,'#4a2f3a')}
      // fachada de monstro do trem-fantasma
      const mx=560;E(mx,206,96,112,'#2a4038');E(mx-32,150,17,20,'#e8fff6');E(mx+32,150,17,20,'#e8fff6');C(mx-30,154,7,'#c02a3a');C(mx+30,154,7,'#c02a3a');
      E(mx,204,46,34,'#0a0610');for(let k=-38;k<34;k+=14){poly('#c9c0a8',mx+k,176+Math.abs(k)*.3,mx+k+7,190+Math.abs(k)*.3,mx+k+14,176+Math.abs(k)*.3)}
      poly('#1c2a26',mx-78,120,mx-104,62,mx-44,100);poly('#1c2a26',mx+78,120,mx+104,62,mx+44,100);
      c.font='24px "Lilita One",sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle='#ffcf56';c.fillText('TREM  FANTASMA',mx,88);
      R(0,206,1200,GY-206,'#1c1228');for(let x=0;x<1200;x+=18){R(x,196,4,12,'#3a2a44');poly('#3a2a44',x,196,x+2,191,x+4,196)}R(0,200,1200,2,'#3a2a44');
    }
  });

  api.fase({
    sd:30,th:29,dif:3,noch:1,mec:['eco'],barraEsq:1,
    n:'Fase 30: A Grande Gambiarra',s:'O trem-fantasma do bairro, e um eco que joga no seu time',
    seq:['eco:bilheteria','eco:carrinho','eco:mola','eco:relogio'],
    food:['brigadeiro','bolo','coxinha'],en:'eco_boneco',
    boss:'eco_gambi',bn:'A Grande Gambiarra',bs:'todo mundo junto numa máquina só: o eco é o seu parceiro',fala:'Juntamos TUDO numa máquina só!',
    fim:'A Grande Gambiarra virou sucata, e o parque inteiro acendeu.',
    final:'A Grande Gambiarra desabou num monte de sucata. O Tay resmungou um último “Sai, praga!”, o manequim perdeu um braço, e o Saruê Invejoso pediu para entrar na turma. O Zé Roberto dividiu a pipoca, o Catuaba acendeu a roda-gigante, e o Edgar voltou para casa com os filhotes nas costas, vendo o dia nascer. Obrigado por jogar Edgar Aventureiro!'
  });
}});
