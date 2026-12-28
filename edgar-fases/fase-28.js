/* Fase 28: Carona na Capivara, festa de aparelhagem nas palafitas do Pará.
   Mecânica "capi": a capivara é uma balsa viva (esquerda/direita guiam, pular desce), passa por baixo
   das passarelas enquanto o Edgar passa por cima, e vai sempre atrás dele. Tudo desenhado em código. */
(window.EDGAR_FASES=window.EDGAR_FASES||[]).push({ordem:28,fn(api){
  const {G,H,GY,R,C,E,RR,poly,ln,txt,say,spr,snd,puff,hurt,hit,clamp,hh,mk}=api;
  const S=()=>G.S.capi;
  const BEAT=40;
  const later=(ms,f)=>setTimeout(f,ms);

  /* ---------- montagem ---------- */
  function rio(ctx,a,b){ctx.gap(a,b);const r={x0:a,x1:b};S().rios.push(r);return r}
  function capi(r,o){
    const p={x:r.x0+6,y:GY+2,w:56,mx:1,bx:r.x0+6,amp:0,sp:0,ph:0,oculto:1};G.plats.push(p);
    const k=Object.assign({p,r,face:1,carr:0,mont:0,susto:0},o);S().capis.push(k);return k}
  function passarela(x0,x1){const p={x:x0,y:GY-44,w:x1-x0,oculto:1};G.plats.push(p);S().passa.push(p);return p}
  const comida=(ctx,x,y,n,dx,arco)=>{for(let i=0;i<n;i++)ctx.addF(x+i*dx,y-(arco?Math.sin(i/(n-1||1)*Math.PI)*arco:0))};
  const tampa=(x,y)=>S().tampas.push({x,y});
  const filhote=(x,y)=>S().filhotes.push({x,y});

  // 1. o primeiro rio: montar, guiar e passar uma passarela
  api.trecho('capi:cais',ctx=>{
    const x=ctx.x,r=rio(ctx,x+200,x+940);
    capi(r);
    passarela(x+560,x+700);
    comida(ctx,x+300,190,4,40);comida(ctx,x+575,164,4,34);comida(ctx,x+760,186,4,36,14);
    tampa(x+630,128);
    filhote(x+70,GY-14);
    S().dicas.push({x0:x-200,x1:x+200,x:x+210,y:172,t:'Suba na Capi! Setas guiam, pular desce'});
    S().dicas.push({x0:x+380,x1:x+558,x:x+580,y:150,t:'Ela passa por baixo, você por cima!'});
    S().cps.push(x+990);
    return x+1060});

  // 2. o baile: caixas de grave lançam no tempo da batida, tábuas podres, urubu e isopor fujão
  api.trecho('capi:baile',ctx=>{
    const x=ctx.x;
    G.ens.push({x:x+110,x0:x+70,x1:x+190,y:GY-20,w:30,h:20,vx:-1.3,alive:1,k:'capi_isopor',sn:0});
    const cx={x:x+238,y:GY-36,w:48,oculto:1};G.plats.push(cx);S().caixas.push(cx);
    const par={x:x+318,y:70,w:46};S().paredes.push(par);G.plats.push({x:par.x,y:par.y,w:par.w,oculto:1});
    tampa(x+264,96);comida(ctx,x+262,150,1,0);comida(ctx,x+262,122,1,0);
    // tábuas podres sobre o igarapé
    ctx.gap(x+510,x+790);
    for(let i=0;i<3;i++){const y=[196,184,196][i];G.plats.push({x:x+538+i*84,y,by:y,w:54,fl:1,ft:0});ctx.addF(x+565+i*84,y-18)}
    urubu(x+650,96);
    filhote(x+440,GY-14);
    G.ens.push({x:x+835,x0:x+805,x1:x+875,y:GY-20,w:30,h:20,vx:-1.5,alive:1,k:'capi_isopor',sn:0});
    S().dicas.push({x0:x+120,x1:x+300,x:x+262,y:150,t:'Fique na caixa: o grave te lança!'});
    S().cps.push(x+945);
    return x+1005});

  // 3. o canal dos jacarés: Capi com carrapato, boto saltando
  api.trecho('capi:canal',ctx=>{
    const x=ctx.x,r=rio(ctx,x+90,x+1100);
    capi(r,{carr:3});
    S().jacas.push({x:x+350,ph:0,fundo:0},{x:x+820,ph:105,fundo:0});
    passarela(x+530,x+660);
    S().botos.push({x:x+950,ph:40});
    comida(ctx,x+190,190,3,40);comida(ctx,x+430,178,3,36,16);comida(ctx,x+545,164,4,30);comida(ctx,x+880,160,5,34,30);
    tampa(x+595,126);tampa(x+350,150);
    filhote(x+40,GY-14);
    S().dicas.push({x0:x-60,x1:x+90,x:x+120,y:165,t:'Carrapato! Pule nas costas dela 3 vezes'});
    S().dicas.push({x0:x+160,x1:x+300,x:x+350,y:170,t:'Jacaré: solte as setas e espere afundar'});
    S().cps.push(x+1150);
    return x+1220});

  // 4. a nave da aparelhagem: lasers na batida e o Tay de rabeta atirando cuia
  api.trecho('capi:nave',ctx=>{
    const x=ctx.x,r=rio(ctx,x+90,x+1190);
    capi(r);
    S().show={x0:x+90,x1:x+1190};
    passarela(x+470,x+590);
    S().jacas.push({x:x+830,ph:60,fundo:0});
    S().botos.push({x:x+1030,ph:0});
    comida(ctx,x+190,188,6,40);comida(ctx,x+485,164,4,30);comida(ctx,x+650,186,4,38,20);comida(ctx,x+920,184,5,36,26);
    tampa(x+715,190);
    filhote(x+40,GY-14);
    return x+1270});

  function urubu(x,y){G.ens.push({x,y,hx:x,hy:y,w:30,h:20,vx:-1,x0:0,x1:0,alive:1,k:'capi_urubu',sn:0,st:0,t:80})}

  /* ---------- bichos ---------- */
  api.inimigo('capi_urubu',{
    skin(e){const f=e.st===1?2:Math.sin(G.T*.22)*9;
      poly('#0b0b12',-4,0,-24,-6-f,-18,3,-9,4);poly('#0b0b12',0,0,-6,-14-f,8,-2);
      E(0,2,11,8,'#0b0b12');E(0,3,9,6,'#23232e');poly('#23232e',-9,4,-17,8,-8,7);
      C(9,-4,5.5,'#0b0b12');C(10,-5,4,'#7b7488');poly('#d8cbb0',13,-6,20,-3,14,-1);C(11,-6,1.5,'#ffd23f');C(11.3,-6,.7,'#000');
      ln('#e8e0d0',1.6,3,-1,9,2);ln('#b8a890',1,-3,10,-2,14);ln('#b8a890',1,3,10,4,14)},
    step(e,p){
      const d=p.x+14-(e.x+15);e.t--;
      if(e.st===0){e.x=e.hx+Math.sin(G.T*.025)*46;e.y=e.hy+Math.sin(G.T*.07)*5;e.vx=Math.cos(G.T*.025)>0?1:-1;
        if(e.t<=0&&Math.abs(d)<150){e.st=1;e.t=72;e.sx0=e.x;e.tx=p.x-1;snd(520,.25,'sawtooth',.04,240)}}
      else{const q=1-e.t/72;e.x=e.sx0+(e.tx-e.sx0)*Math.sin(q*Math.PI*.9);e.y=e.hy+(GY-22-e.hy)*Math.sin(q*Math.PI);e.vx=d>0?1:-1;
        if(e.t<=0){e.st=0;e.t=130}}
      if(hit(p,e)){
        if(p.sc>0||(p.vy>0&&p.oy+p.h<=e.y+11)){e.alive=0;p.vy=-8.5;p.dj=0;G.score+=50;snd(320,.15,'square',.05,120);puff(e.x+15,e.y+10,'#8d8a96',16,5)}
        else hurt()}
      return true}});
  api.inimigo('capi_isopor',{skin(e,w){
    ln('#3a2414',2,-5,7,-6+w,11);ln('#3a2414',2,5,7,6-w,11);
    RR(-13,-6,26,15,3,'#0d2440');RR(-12,-5,24,13,3,'#e9f6ff');R(-12,1,24,3,'#ff2d7a');
    RR(-14,-11,28,7,3,'#0d2440');RR(-13,-10,26,5,2,'#2ea8ff');
    E(3,-1,2.6,3,'#fff');E(9,-1,2.6,3,'#fff');C(4,-1,1.3,'#111');C(10,-1,1.3,'#111');ln('#0d2440',1.2,1,-6,6,-4);ln('#0d2440',1.2,12,-6,8,-4);
    ln('#7fd0ff',1,-15,-2,-19,0);ln('#7fd0ff',1,-15,3,-18,6)}});
  api.tiro('capi_cuia',()=>{const c=G.c;E(0,0,8,8,'#3a2010');c.fillStyle='#b0652a';c.beginPath();c.arc(0,0,6.6,0,Math.PI);c.fill();E(0,0,6.6,2.4,'#5b2f6e');C(-2,-1,1.4,'#c07ad0');ln('#ffd27a',1,-5,3,5,3)});

  /* ---------- desenho da capivara ---------- */
  function capivara(k){
    const c=G.c,p=k.p,cx=p.x+p.w/2,y=p.y+Math.sin(G.T*.09+p.w)*1.2;
    c.save();c.translate(cx,y);c.scale(k.face,1);
    const out='#3b1f10',pelo='#a96a35',claro='#c98a4f';
    c.fillStyle=out;c.beginPath();c.moveTo(-31,6);c.quadraticCurveTo(-33,-3,-20,-3);c.lineTo(20,-3);c.quadraticCurveTo(30,-2,30,12);c.quadraticCurveTo(8,24,-18,20);c.quadraticCurveTo(-32,16,-31,6);c.fill();
    c.fillStyle=pelo;c.beginPath();c.moveTo(-29,6);c.quadraticCurveTo(-31,-1,-19,-1);c.lineTo(20,-1);c.quadraticCurveTo(28,0,28,11);c.quadraticCurveTo(8,21,-17,18);c.quadraticCurveTo(-29,15,-29,6);c.fill();
    for(let i=0;i<9;i++)ln('#8a5226',1,-22+i*5.4,2+(i%3)*3,-25+i*5.4,6+(i%3)*3);
    RR(17,-17,27,20,8,out);RR(18.5,-15.5,24,17,7,pelo);RR(34,-11,11,13,4,out);RR(35,-10,9,11,3,claro);
    E(22,-17,4,4.5,out);E(22,-16.6,2.2,2.6,'#d99a7a');E(30,-18,3.6,4,out);E(30,-17.6,1.8,2.2,'#d99a7a');
    if(k.susto>0){C(31,-9,3.2,'#fff');C(32,-9,1.5,'#111')}else{ln(out,2,27.5,-9,34,-9);C(31.5,-7.6,1.1,'#111')}
    ln(out,1.6,27,-12.5,35,-11.5);
    C(42,-6,1.3,out);ln(out,1.2,36,-1,43,-1);R(38,-1,2,3,'#fff4d0');
    ln('#00e5ff',2.4,19,2,26,6);ln('#ff2d7a',1.8,24,5,22,13);ln('#ffd23f',1.8,25,5,28,12);
    for(let i=0;i<k.carr;i++){const tx=-16+i*14,ty=1+Math.sin(G.T*.2+i*2);for(const s of[-1,1])ln('#1a0a0a',.8,tx,ty,tx+s*5,ty+3);E(tx,ty,4,3.4,'#5a0f1a');C(tx-1,ty-1,1.1,'#ff8a8a')}
    c.restore();
    if(k.carr>0&&(G.T>>4)%2)txt('coça coça',cx,p.y-28,10,'center','#ffd27a',1);
    if(Math.abs(p.dx||0)>.4)for(let i=1;i<4;i++){const q=((G.T*.06+i*.33)%1);c.globalAlpha=1-q;ln('#9ff4ff',1.4,cx-k.face*(30+q*40),GY+12,cx-k.face*(42+q*46),GY+12);c.globalAlpha=1}
  }

  /* ---------- aparelhagem: nave-tucano de LED (criação própria), corpo desenhado uma vez ---------- */
  let naveCn=null;
  function corpoNave(){
    return mk(260,120,2,()=>{
      const c=G.c,cores=['#ff2d7a','#ffd23f','#00e5ff'];
      poly('#0b1030',14,62,76,30,132,42,116,92,52,98);poly('#0b1030',246,62,184,30,128,42,144,92,208,98);
      for(let i=0;i<5;i++){poly(cores[i%3],20+i*19,61-i*6,34+i*19,54-i*6,42+i*19,88-i,30+i*19,86-i);poly(cores[i%3],240-i*19,61-i*6,226-i*19,54-i*6,218-i*19,88-i,230-i*19,86-i)}
      E(130,52,34,38,'#0b1030');E(130,52,30,34,'#171c4a');E(130,66,20,18,'#ffe9a8');
      poly('#ff7a00',106,48,130,36,154,48,144,70,130,104,116,70);poly('#ffd23f',112,50,130,41,148,50,140,62,120,62);poly('#d3163f',121,82,130,104,139,82);ln('#3a0a10',2,130,44,130,100);
      for(const x of[112,148]){C(x,32,11,'#00e5ff');C(x,32,8,'#fff');C(x,33,4,'#111')}
      RR(40,98,180,18,6,'#0b1030');RR(44,101,172,12,4,'#1d2466');
      c.font='11px "Lilita One",sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle='#00e5ff';c.fillText('TUCANÃO  TREME-ÁGUA',130,107.5);
    })}
  function nave(x,y){
    const c=G.c;if(!naveCn)naveCn=corpoNave();
    const pul=(G.T%BEAT)<8?1:0;
    ln('#2a2f5a',2,x-70,-6,x-60,y-30);ln('#2a2f5a',2,x+70,-6,x+60,y-30);
    c.drawImage(naveCn,x-130,y-60-pul*2,260,120);
    for(let i=0;i<15;i++){const lit=((G.T/8|0)+i)%3===0;C(x-84+i*12,y+52-pul*2,2.4,lit?'#fff':['#ff2d7a','#00e5ff','#ffd23f'][i%3])}
    spr('particles/glow',x-18,y-28,26,26,'#00e5ff',.8,1);spr('particles/glow',x+18,y-28,26,26,'#00e5ff',.8,1);
  }

  /* ---------- ganchos ---------- */
  const montado=(k,p)=>p.on&&p.lp===k.p&&!p.fly;
  api.mecanica('capi',{
    reset(){G.S.capi={rios:[],capis:[],passa:[],caixas:[],paredes:[],jacas:[],botos:[],dicas:[],cps:[],tampas:[],filhotes:[],show:null,lasers:[],tay:null,falou:0,viu:0}},
    build(){
      const s=S();G.cps.length=0;for(const x of s.cps)G.cps.push({x,hit:0});
      G.letters.length=0;s.tampas.forEach((t,i)=>G.letters.push({x:t.x,y:t.y,ch:'EDGAR'[i],got:0,p:{}}));
      G.babies.length=0;s.filhotes.forEach((f,i)=>G.babies.push({x:f.x,y:f.y,got:0,b:i,p:{}}));
      if(s.show)s.tay={x:s.show.x0-40,t:150,fala:0,zonzo:0};
    },
    step(){
      const s=S(),p=G.P,T=G.T,pc=p.x+14;
      for(const k of s.capis){
        const q=k.p,on=montado(k,p);if(k.susto>0)k.susto--;
        if(on&&!k.mont){if(k.carr>0){k.carr--;puff(pc,q.y,'#8a1a2a',10);snd(300+k.carr*120,.12,'square',.05,900);if(!k.carr){G.banner={t:90,a:'Capi limpinha!',b:'Agora ela nada'};G.score+=300}}
            else snd(150,.16,'triangle',.06,110);puff(pc,GY+10,'#9ff4ff',6,3)}
        k.mont=on?1:0;
        let v=0;
        if(k.carr>0){}
        else if(on){v=p.pd?0:(G.K.r?1:0)-(G.K.l?1:0);v*=2.4}
        else{const alvo=clamp(pc-q.w/2,k.r.x0+4,k.r.x1-q.w-4);v=clamp(alvo-q.x,-3.6,3.6)}
        const nx=clamp(q.x+v,k.r.x0+4,k.r.x1-q.w-4);
        if(Math.abs(nx-q.x)>.3){k.face=nx>q.x?1:-1;if(T%16===0)puff(q.x+(k.face>0?0:q.w),GY+12,'#9ff4ff',3,2)}
        q.bx=nx;
        if(on){p.x+=clamp(nx+q.w/2-14-p.x,-1.5,1.5);p.vx=0;
          // passarela baixa: quem vai montado bate a testa
          for(const w of s.passa)if(p.x+p.w>w.x+7&&p.x<w.x+w.w-7&&p.y+p.h>w.y+6){
            const lado=pc<w.x+w.w/2?-1:1,bx=lado<0?w.x-q.w/2-18:w.x+w.w-q.w/2+18;
            q.x=q.bx=clamp(bx,k.r.x0+4,k.r.x1-q.w-4);p.x=q.x+q.w/2-14;k.susto=30;snd(90,.25,'square',.08,50);puff(p.x+14,p.y,'#ffd27a',8);hurt();p.vx=0}
        }
      }
      // paredão de som: sólido dos lados
      for(const w of s.paredes)if(p.x+p.w>w.x&&p.x<w.x+w.w&&p.y+p.h>w.y+5){
        if(p.ox+14<w.x+w.w/2)p.x=w.x-p.w;else p.x=w.x+w.w;p.vx=0}
      // caixas de grave
      if(T%BEAT===0)for(const q of s.caixas){
        if(p.on&&p.lp===q){p.vy=-12;p.on=0;p.co=0;p.bn=1;p.dj=0;p.sq=1.4;G.shake=5;snd(70,.3,'sine',.16,40);puff(pc,q.y,'#ff2d7a',14,5)}
        else if(Math.abs(q.x-pc)<300)puff(q.x+q.w/2,q.y+14,'#00e5ff',2,3)}
      // jacarés
      for(const j of s.jacas){
        if(j.fundo>0){j.fundo--;j.up=0;j.aviso=0;continue}
        const q=(T+j.ph)%230;j.q=q;j.up=q>=150?1:0;j.aviso=q>=108&&q<150?1:0;
        if(q===108&&Math.abs(j.x-pc)<320)snd(110,.5,'sawtooth',.035,80);
        if(q===150&&Math.abs(j.x-pc)<320){snd(200,.2,'square',.05,60);puff(j.x,GY+8,'#9ff4ff',14,5)}
        if(j.up&&hit(p,{x:j.x-20,y:GY-12,w:40,h:30}))hurt();
      }
      // botos
      for(const b of s.botos){const q=(T+b.ph)%190;b.q=q;
        if(q<72){const k=q/72;b.bx=b.x+(k-.5)*120;b.by=GY+26-Math.sin(k*Math.PI)*92;b.ang=Math.atan2(-Math.cos(k*Math.PI)*92*Math.PI,120);
          if(q===1&&Math.abs(b.x-pc)<320)snd(700,.18,'sine',.04,1500);
          if(Math.hypot(b.bx-pc,b.by-(p.y+9))<19)hurt()}else b.by=999;
        if((q===4||q===68)&&Math.abs(b.x-pc)<320)puff(b.x+(q===4?-55:55),GY+10,'#9ff4ff',9,4)}
      // o show: lasers na batida e o Tay na rabeta
      const sh=s.show;
      if(sh&&pc>sh.x0-60&&pc<sh.x1){
        if(!s.viu){s.viu=1;G.banner={t:140,a:'A aparelhagem ligou!',b:'Fuja dos lasers: eles miram onde você está'};[196,262,330,392].forEach((f,i)=>later(i*110,()=>snd(f,.3,'sawtooth',.05,f*1.5)))}
        if(T%(BEAT*3)===0){s.lasers.push({x:pc+((T/(BEAT*3))%3===2?70*p.face:0),t:0});snd(1400,.1,'square',.025,900)}
        const t=s.tay;t.x+=clamp(pc-165-t.x,-2.2,2.2);
        if(--t.t<=0){t.t=170;const tt=62,dx=pc-t.x;
          G.shots.push({x:t.x,y:GY-34,vx:dx/tt,vy:-3.9,g:.12,r:7,k:'capi_cuia',life:200,a:0});snd(600,.12,'triangle',.05,300);
          if(s.falou++%2===0)t.fala=80}
        if(t.fala>0)t.fala--;
        if(t.zonzo>0)t.zonzo--;
      }
      for(const l of s.lasers){l.t++;if(l.t===46){snd(180,.28,'sawtooth',.07,90);G.shake=3}
        if(l.t>46&&l.t<66&&!p.pd&&Math.abs(pc-l.x)<15)hurt()}
      s.lasers=s.lasers.filter(l=>l.t<66);
      // música: tecnobrega sintetizado, original
      if(G.mode==='play'&&T%10===0){
        const i=(T/10)%32|0,perto=sh&&pc>sh.x0-200?1.5:1;
        if(i%4===0)snd(120,.14,'sine',.07*perto,45);
        if(i%4===2)snd(2400,.03,'square',.008*perto,1800);
        const bx=[98,0,0,98,147,0,131,0,87,0,0,87,131,0,117,0][i%16];if(bx)snd(bx,.16,'triangle',.04*perto);
        const m=[0,0,587,0,659,698,0,659,0,0,587,0,440,0,523,0,0,0,698,0,784,880,0,784,698,0,659,0,587,0,0,0][i];if(m&&perto>1)snd(m,.12,'square',.012,m*.98);
      }
    },
    onToss(o){
      const s=S(),p=G.P;
      for(const k of s.capis)if(k.carr>0){const cx=k.p.x+28;
        if(o.t===1&&Math.abs(cx-o.x)<300&&(cx-o.x)*p.face>0){const tt=Math.max(16,Math.abs(cx-o.x)/6);o.vx=(cx-o.x)/tt;o.g=.22;o.vy=(k.p.y-6-o.y)/tt-.11*(tt+1)}
        if(Math.abs(o.x-cx)<30&&Math.abs(o.y-k.p.y)<24){k.carr--;puff(o.x,o.y,'#8a1a2a',10);snd(500,.12,'square',.05,900);if(!k.carr)G.banner={t:90,a:'Capi limpinha!',b:'Agora ela nada'};o.st=3;o.t=0;return false}}
      for(const j of s.jacas)if(j.fundo<=0&&Math.abs(o.x-j.x)<28&&o.y>GY-30){j.fundo=420;j.up=0;j.aviso=0;puff(j.x,GY+8,'#9ff4ff',18,5);snd(200,.25,'triangle',.06,60);G.score+=50;o.st=3;o.t=0;return false}
      const t=s.tay;if(t&&Math.hypot(o.x-t.x,o.y-(GY-20))<26){t.t=420;t.fala=80;t.zonzo=200;puff(o.x,o.y,'#fff',12);G.score+=150;snd(250,.3,'sawtooth',.05,90);o.st=3;o.t=0}
      return false},
    drawBack(){
      const c=G.c,W=G.W,T=G.T,bt=(T%BEAT)/BEAT;
      c.globalCompositeOperation='lighter';
      for(let i=0;i<4;i++){const x=((i*220-G.cam*.35)%(W+220)+W+220)%(W+220)-60,a=Math.sin(T*.018+i*1.7)*90;
        c.globalAlpha=.07*(1.6-bt);poly(['#ff2d7a','#00e5ff','#ffd23f','#7a4dff'][i],x,GY,x+a-34,0,x+a+34,0)}
      c.globalAlpha=1;c.globalCompositeOperation='source-over';
    },
    draw(){
      const s=S(),c=G.c,cam=G.cam,W=G.W,T=G.T,vis=(x,m)=>x>cam-(m||200)&&x<cam+W+(m||200);
      for(const r of s.rios){const a=Math.max(r.x0,cam-20),b=Math.min(r.x1,cam+W+20);if(b<=a)continue;
        R(a,GY+9,b-a,H-GY,'#062a4a');R(a,GY+9,b-a,2,'#00e5ff');
        for(let i=0;i<4;i++){const col=['#00e5ff','#ff2d7a','#ffd23f','#7a4dff'][i];c.globalAlpha=.35;
          for(let x=Math.ceil((a-i*23)/92)*92+i*23;x<b-14;x+=92)R(x+Math.sin(T*.08+x)*5,GY+15+i*6,13+i*2,1.6,col);c.globalAlpha=1}}
      // barrancos: estacas e tábuas
      for(const p of G.plats){if(!p.g||p.x+p.w<cam||p.x>cam+W)continue;
        R(p.x,p.y,p.w,6,'#9a6436');R(p.x,p.y,p.w,1.6,'#ffd9a0');
        for(let x=Math.ceil(Math.max(p.x,cam-30)/22)*22;x<Math.min(p.x+p.w,cam+W+30);x+=22)R(x,p.y,1.2,6,'#3a2010');
        for(let x=Math.ceil(Math.max(p.x+8,cam-30)/58)*58;x<Math.min(p.x+p.w-12,cam+W+30);x+=58){R(x,p.y+6,7,H,'#4a2a14');R(x+1,p.y+6,2,H,'#7a4a26');ln('#4a2a14',3,x+3,p.y+10,x+Math.min(40,p.x+p.w-x),H)}}
      // passarelas com placa de cabeça
      for(const w of s.passa)if(vis(w.x)){
        for(const x of[w.x+4,w.x+w.w/2-3,w.x+w.w-10]){R(x,w.y,6,H-w.y,'#3a2010');R(x+1,w.y,2,H-w.y,'#6a3f20')}
        RR(w.x-2,w.y-1,w.w+4,9,3,'#2a1408');RR(w.x,w.y,w.w,6,2,'#b87a40');for(let x=w.x+12;x<w.x+w.w;x+=14)R(x,w.y,1.2,6,'#5a3418');
        for(let x=w.x+8;x<w.x+w.w-8;x+=16){R(x,w.y+8,9,6,'#ffd23f');poly('#141018',x,w.y+8,x+4,w.y+8,x+9,w.y+14,x+5,w.y+14)}
        for(let i=0;i<4;i++){const x=w.x+14+i*(w.w-34)/3,b=Math.sin(T*.05+i)*2;poly(['#ff2d7a','#00e5ff','#f4efe0','#7a4dff'][i],x,w.y+15,x+12,w.y+15,x+11+b,w.y+27,x+1+b,w.y+27)}}
      // caixas de grave
      for(const q of s.caixas)if(vis(q.x)){const k=Math.max(0,1-(T%BEAT)/10);
        RR(q.x-3,q.y-1,q.w+6,GY-q.y+2,4,'#0a0a14');RR(q.x,q.y+2,q.w,GY-q.y-3,3,'#1d2466');
        C(q.x+q.w/2,q.y+19,13+k*3,'#0a0a14');C(q.x+q.w/2,q.y+19,10+k*3,'#3a3a5a');C(q.x+q.w/2,q.y+19,4+k*2,'#00e5ff');R(q.x,q.y,q.w,3,'#ff2d7a');
        R(q.x,q.y-5,q.w*(T%BEAT)/BEAT,2,'#ffd23f')}
      for(const w of s.paredes)if(vis(w.x)){
        for(let y=w.y;y<GY;y+=40){const h=Math.min(40,GY-y);RR(w.x-2,y,w.w+4,h-1,4,'#0a0a14');RR(w.x+1,y+2,w.w-2,h-5,3,'#151b4a');
          const k=Math.max(0,1-(T%BEAT)/10);C(w.x+w.w/2,y+h/2,Math.max(2,Math.min(14,h/2-4)+k*2),'#33335a');C(w.x+w.w/2,y+h/2,Math.max(1,Math.min(5,h/2-6)+k*2),((T/BEAT|0)+y)%2?'#ff2d7a':'#00e5ff')}
        R(w.x-2,w.y-1,w.w+4,3,'#ffd23f')}
      // nave e o baile no barco
      if(s.show&&cam+W>s.show.x0-200){const cx=clamp(cam+W*.62,s.show.x0+200,s.show.x1-140);nave(cx,88+Math.sin(T*.04)*4);
        c.globalAlpha=.75;for(let i=0;i<7;i++){const x=cx-96+i*32,y=156+Math.abs(Math.sin(T*.16+i*1.9))*-7;C(x,y,5,'#0b0620');poly('#0b0620',x-7,y+20,x-3,y+4,x+3,y+4,x+7,y+20);ln('#0b0620',2.4,x-3,y+8,x-11,y+(i%2?0:14));ln('#0b0620',2.4,x+3,y+8,x+11,y+(i%2?14:0))}
        c.globalAlpha=1;RR(cx-116,174,232,8,4,'#0b0620')}
      for(const k of s.capis)if(vis(k.p.x))capivara(k);
      // Tay de rabeta
      const t=s.tay;
      if(t&&s.show&&G.P.x>s.show.x0-80&&G.P.x<s.show.x1&&vis(t.x)){const x=t.x,y=GY+12+Math.sin(T*.1)*1.5;
        poly('#1a0a14',x-30,y-6,x+34,y-6,x+22,y+9,x-22,y+9);poly('#c0264f',x-27,y-4,x+29,y-4,x+20,y+6,x-20,y+6);ln('#8d99ae',3,x-28,y-4,x-44,y+10);
        poly('#1a1024',x-10,y-5,x+8,y-5,x+5,y-30,x-7,y-30);poly('#ff7a3d',x-7,y-7,x+5,y-7,x+3,y-27,x-5,y-27);
        C(x-1,y-39,10,'#1a1024');C(x-1,y-39,8.6,'#c68e5e');R(x-10,y-49,18,5,'#1a1024');
        c.strokeStyle='#1a1024';c.lineWidth=2.2;for(const sd of[-1,1]){c.beginPath();c.moveTo(x,y-36);c.quadraticCurveTo(x+sd*9,y-32,x+sd*12,y-39);c.stroke()}
        ln('#1a1024',1.6,x-6,y-44,x-2,y-42);ln('#1a1024',1.6,x+6,y-44,x+2,y-42);C(x-3,y-40,1.2,'#111');C(x+4,y-40,1.2,'#111');
        ln('#c68e5e',4,x+4,y-24,x+16,y-34);
        if(t.zonzo>0)for(let i=0;i<3;i++)C(x+Math.cos(T*.2+i*2.1)*13,y-52+Math.sin(T*.2+i*2.1)*3,2,'#ffd23f');
        if(t.fala>0)say('Sai, praga!',x,y-50)}
      // jacarés
      for(const j of s.jacas)if(vis(j.x)){
        if(j.fundo>0||(!j.up&&!j.aviso)){c.globalAlpha=.8;E(j.x-7,GY+11,3.4,2.4,'#3f6b3a');E(j.x+7,GY+11,3.4,2.4,'#3f6b3a');C(j.x-7,GY+10,1.1,'#ffd23f');C(j.x+7,GY+10,1.1,'#ffd23f');c.globalAlpha=1;continue}
        if(j.aviso){for(let i=0;i<4;i++){const q=((T*.05+i*.25)%1);c.globalAlpha=1-q;C(j.x-15+i*10,GY+12-q*14,2+q*2,'#bff6ff')}c.globalAlpha=1;if((T>>2)%2)txt('!',j.x,GY-22,20,'center','#ff2d7a',1);continue}
        const x=j.x,ab=Math.min(1,(j.q-150)/12);
        poly('#14301a',x-24,GY+18,x-16,GY-2,x+2,GY-12-ab*8,x+20,GY-22-ab*8,x+24,GY-16-ab*6,x+8,GY+4,x+26,GY+2,x+24,GY+10,x+4,GY+18);
        poly('#4f8a3f',x-20,GY+16,x-13,GY,x+3,GY-9-ab*8,x+19,GY-19-ab*8,x+6,GY-2,x+4,GY+4,x+23,GY+5,x+2,GY+15);
        for(let i=0;i<5;i++){poly('#fff',x-2+i*4.6,GY-7-ab*7-i*3,x+1+i*4.6,GY-2-ab*4-i*2.4,x+3+i*4.6,GY-10-ab*7-i*3);poly('#fff',x+5+i*4,GY+4,x+7+i*4,GY-1,x+9+i*4,GY+4)}
        C(x-9,GY-4,4.5,'#14301a');C(x-9,GY-4,3,'#ffd23f');R(x-9.6,GY-6,1.4,4,'#111')}
      // botos
      for(const b of s.botos)if(vis(b.x)){
        if(b.q>150&&(T>>2)%2)ln('#ff8fc0',2,b.x-62,GY+9,b.x-48,GY+9);
        if(b.by<900){c.save();c.translate(b.bx,b.by);c.rotate(b.ang);E(0,0,20,9,'#5a1a44');E(0,0,18.5,7.5,'#ff8fc0');E(2,3,13,3.4,'#ffd0e4');poly('#ff8fc0',15,-4,30,0,15,3);poly('#d9609a',-2,-6,4,-15,8,-6);poly('#d9609a',-15,0,-26,-8,-23,0,-26,8);C(11,-2,1.7,'#111');ln('#5a1a44',1,17,2,27,1);c.restore()}}
      // lasers
      for(const l of s.lasers){if(l.t<46){c.globalAlpha=.4+.4*((l.t>>2)%2);ln('#ff2d7a',1.4,l.x,0,l.x,GY+8);E(l.x,GY+4,16*(1-l.t/60)+6,4,'#ff2d7a66');c.globalAlpha=1}
        else{c.globalAlpha=.45;R(l.x-13,0,26,GY+8,'#ff2d7a');c.globalAlpha=1;R(l.x-6,0,12,GY+8,'#ff9ac0');R(l.x-2,0,4,GY+8,'#fff');spr('particles/glow',l.x,GY,70,40,'#ff2d7a',1,1)}}
    },
    drawTop(){
      const s=S(),c=G.c,p=G.P,cam=G.cam,W=G.W;
      for(const r of s.rios){const a=Math.max(r.x0,cam-20),b=Math.min(r.x1,cam+W+20);if(b<=a)continue;c.globalAlpha=.55;R(a,GY+13,b-a,H-GY-13,'#0a4a70');c.globalAlpha=1;
        for(let x=Math.ceil(a/36)*36;x<b-12;x+=36)ln('#7fe8ff',1,x,GY+13+Math.sin(G.T*.1+x)*1.6,x+12,GY+13+Math.sin(G.T*.1+x+2)*1.6)}
      for(const d of s.dicas)if(p.x>d.x0&&p.x<d.x1&&(G.T%320)<240)say(d.t,d.x,d.y);
    },
    drawFront(){
      const c=G.c,W=G.W,o=G.cam*1.25,vao=190;
      c.lineWidth=1.4;
      for(let i=Math.floor(o/vao)-1;i*vao-o<W+vao;i++){const x=i*vao-o;c.strokeStyle='#05030c';c.beginPath();c.moveTo(x,52);c.quadraticCurveTo(x+vao/2,78,x+vao,52);c.stroke();
        for(let k=1;k<6;k++){const q=k/6,bx=x+vao*q,by=52+52*q*(1-q),col=['#ff2d7a','#00e5ff','#ffd23f'][((i+k)%3+3)%3];C(bx,by+4,2.6,((G.T/BEAT|0)+k)%2?col:'#4a3a5a')}}
    }
  });

  /* ---------- cenário: rio à noite, cidade do outro lado, palafitas ---------- */
  api.tema(27,{
    pt:['#ffd9a0','#8a5a34','#3a2414','#5a3a20'],
    atmo:['#ff2d7a',.05,'#00000000'],
    cena(){
      const c=G.c,rnd=api.rnd;
      const g=c.createLinearGradient(0,0,0,GY);g.addColorStop(0,'#06122e');g.addColorStop(.6,'#14407a');g.addColorStop(1,'#3a2a6a');R(0,0,1200,GY,g);
      for(let i=0;i<120;i++){c.globalAlpha=.3+rnd()*.6;C(rnd()*1200,rnd()*100,.5+rnd(),'#fff')}c.globalAlpha=1;
      C(940,58,20,'#fff0c8');C(949,53,17,'#0b2250');
      for(let x=0;x<1200;x+=26){const h=14+hh(x)*34;R(x,150-h,22,h,'#0d2454');for(let y=150-h+4;y<146;y+=7)for(let k=3;k<18;k+=6)if(rnd()<.3)R(x+k,y,2,2.4,rnd()<.5?'#ffd27a':'#9fe8ff')}
      R(0,150,1200,GY-150,'#0a2a58');R(0,150,1200,1.5,'#4a90d0');
      for(let i=0;i<260;i++){c.globalAlpha=.16+rnd()*.3;R(rnd()*1200,153+rnd()*76,4+rnd()*14,1,['#ffd27a','#ff2d7a','#00e5ff','#9fe8ff'][i%4])}c.globalAlpha=1;
      // açaizeiros
      for(let i=0;i<12;i++){const x=i*101+rnd()*50,h=60+rnd()*55;ln('#08142e',3,x,190,x+6,190-h);for(let k=0;k<7;k++){const a=-3+k*.5;c.strokeStyle='#0c2038';c.lineWidth=2.2;c.beginPath();c.moveTo(x+6,190-h);c.quadraticCurveTo(x+6+Math.cos(a)*18,184-h+Math.sin(a)*12,x+6+Math.cos(a)*32,200-h+Math.sin(a)*4);c.stroke()}}
      // palafitas
      for(let i=0;i<9;i++){const x=i*134+10+rnd()*20,w=64+rnd()*34,h=30+rnd()*18,y=172;
        for(const sx of[x+5,x+w/2,x+w-8])R(sx,y,4,34,'#190c14');
        R(x,y-h,w,h,['#5a2a4a','#2a4a6a','#6a3a2a','#24584e'][i%4]);for(let k=x+6;k<x+w;k+=8)R(k,y-h,1,h,'#00000040');
        poly('#1a0e1c',x-8,y-h,x+w/2,y-h-20,x+w+8,y-h);R(x+10,y-h+9,13,13,'#ffd27a');R(x+16,y-h+9,1,13,'#5a2a1a');R(x+w-24,y-h+11,11,h-11,'#1a0e14');
        ln('#c9c9d0',1,x+w-12,y-h-9,x+w-12,y-h-30);ln('#c9c9d0',1,x+w-19,y-h-26,x+w-5,y-h-26);
        R(x-6,y,w+12,4,'#2a1610')}
      for(let i=0;i<5;i++){const x=i*240+90+rnd()*60;poly('#10061a',x-28,208,x+28,208,x+18,217,x-18,217);R(x-10,199,20,9,['#ff2d7a','#00a0b8','#c9902a'][i%3]);R(x-12,196,24,3,'#10061a')}
    }
  });

  api.fase({
    sd:28,th:27,dif:3,noch:1,mec:['capi'],
    n:'Fase 28: Carona na Capivara',s:'Festa de aparelhagem nas palafitas, e o rio não dá pé',
    seq:['capi:cais','capi:baile','capi:canal','capi:nave'],
    food:['jabuticaba','manga','banana'],en:'capi_isopor',saida:'TRAPICHE',saidaX:104,
    fim:'O Tay encalhou a rabeta no açaizal. A Capi deu tchau com a orelha, e o corujão da madrugada já vem buzinando…',
    final:'A Capi deixou o Edgar no trapiche, com o grave da aparelhagem ainda tremendo a água.'
  });
}});
