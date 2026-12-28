/* Fase 27: A Peleja do Folheto Parado.
   Mecânica "cordel": o tempo do folheto só anda quando o Edgar anda (ou está no ar). Parado, tudo congela.
   Tipos de chumbo caindo e asas-brancas viram chão; prensas, tinta, rolo, bode e traça são o perigo.
   Só andar, pular, baixo e lançar. Visual de xilogravura 100% desenhado em código. */
(window.EDGAR_FASES=window.EDGAR_FASES||[]).push({ordem:27,fn(api){
  const {G,H,GY,R,C,E,RR,poly,ln,txt,say,snd,puff,hurt,hit,clamp,hh,isTouch}=api;
  const PAPEL='#efe3c2',SOMBRA='#c9b48a',INK='#1a1410',AZUL='#3b5b7a',VERM='#b3261e';
  const TOPO=70,QUEDA=260,VQ=1.1,PER=150;
  const S=()=>G.S.cordel;

  /* ---------- peças (tudo depende de S().t, o relógio do folheto) ---------- */
  function movel(x,y,w){const p={x,y,w,m:1,mx:1,bx:x,by:y,amp:0,sp:0,ph:0,oculto:1};G.plats.push(p);return p}
  const yTipo=(ph,t)=>TOPO+((t*VQ+ph)%QUEDA);
  const tipo=(x,ph,ch,w)=>S().tipos.push({p:movel(x,yTipo(ph,0),w||58),ph,ch});
  const vaivem=(a,t)=>{const L=a.b-a.a,q=(t*a.v+a.ph)%(L*2);return a.a+(q<L?q:L*2-q)};
  function ave(a,b,y,ph,v){const o={a,b,ph,v:v||1.15,w:72};o.p=movel(vaivem(o,0),y,o.w);S().aves.push(o)}
  const prensa=(x,ph)=>S().prensas.push({x,w:70,ph,y:60});
  const pingo=(x,ph)=>S().pingos.push({x,ph});
  const rolo=(a,b,ph)=>S().rolos.push({a,b,ph,x:b});
  const cacto=(x,h)=>S().cactos.push({x,h:h||30});
  const bicho=(k,x,x0,x1,v,o)=>G.ens.push(Object.assign({x,x0,x1,y:GY-20,w:30,h:20,vx:v,alive:1,k,sn:0},o));
  const comida=(ctx,x,y,n,dx)=>{for(let k=0;k<n;k++)ctx.addF(x+k*(dx||28),y)};
  const tampa=(x,y)=>S().tampas.push({x,y});
  const bebe=(x,y)=>S().bebes.push({x,y});

  /* ---------- trechos ---------- */
  api.trecho('cordel:abre',ctx=>{
    const x=ctx.x;
    prensa(x+240,60);pingo(x+420,0);pingo(x+470,45);
    bicho('cordel_bode',x+530,x+500,x+580,-1);
    comida(ctx,x+100,GY-14,4);comida(ctx,x+255,GY-14,3,20);comida(ctx,x+360,160,3,24);
    bebe(x+60,GY-12);
    S().dicas.push({x0:x-80,x1:x+170,x:x+110,y:150,t:'O tempo só anda quando o Edgar anda. Parou, congelou!'});
    return x+620});

  api.trecho('cordel:tipos',ctx=>{
    const x=ctx.x;ctx.gap(x+100,x+500);
    tipo(x+150,150,'S');tipo(x+272,110,'A');tipo(x+394,70,'R');
    comida(ctx,x+165,100,2,26);comida(ctx,x+287,130,2,26);comida(ctx,x+409,100,2,26);
    tampa(x+301,92);
    S().dicas.push({x0:x-40,x1:x+100,x:x+80,y:140,t:'Pulando no lugar o tempo passa. Solte na hora certa!'});
    S().cps.push(x+40,x+540);
    return x+600});

  api.trecho('cordel:prensas',ctx=>{
    const x=ctx.x;
    prensa(x+150,0);prensa(x+295,52);prensa(x+440,104);
    pingo(x+270,20);pingo(x+415,70);
    comida(ctx,x+170,GY-14,2,26);comida(ctx,x+315,GY-14,2,26);comida(ctx,x+460,GY-14,2,26);
    bebe(x+40,GY-12);tampa(x+258,GY-62);
    S().dicas.push({x0:x-20,x1:x+150,x:x+120,y:130,t:'Olhe a prensa parada, depois corra.'});
    return x+600});

  api.trecho('cordel:asas',ctx=>{
    const x=ctx.x;ctx.gap(x+100,x+640);
    ave(x+130,x+290,204,0);ave(x+350,x+540,176,190,1.3656);
    pingo(x+318,10);pingo(x+470,80);
    comida(ctx,x+180,170,4,30);comida(ctx,x+390,140,4,30);
    tampa(x+400,100);
    S().dicas.push({x0:x-40,x1:x+100,x:x+90,y:140,t:'Na asa-branca, ande para lá e para cá: ela voa junto.'});
    S().cps.push(x+40,x+685);
    return x+740});

  api.trecho('cordel:rolo',ctx=>{
    const x=ctx.x;
    rolo(x+60,x+600,100);rolo(x+60,x+600,520);
    cacto(x+200,30);cacto(x+420,34);
    galhoFixo(x+270,170,70);
    bicho('cordel_traca',x+320,x+240,x+420,1,{y:120,by:120});bicho('cordel_bode',x+520,x+450,x+590,-1);
    comida(ctx,x+120,GY-14,3);comida(ctx,x+285,152,3,20);comida(ctx,x+470,160,3,22);
    bebe(x+305,158);tampa(x+305,100);
    S().dicas.push({x0:x-20,x1:x+160,x:x+130,y:150,t:'Lá vem o rolo de tinta. Pule!'});
    S().cps.push(x+650);
    return x+700});

  // a peleja: tipos, ave, prensa no ar e a traça, tudo sobre o abismo
  api.trecho('cordel:final',ctx=>{
    const x=ctx.x;ctx.gap(x+100,x+900);
    tipo(x+142,150,'P');tipo(x+256,110,'E');
    ave(x+340,x+470,168,40,1.2);
    galhoFixo(x+540,160,140);prensaAlta(x+590,70,160);
    tipo(x+712,120,'J');tipo(x+814,80,'A',54);
    pingo(x+330,0);pingo(x+690,75);
    bicho('cordel_traca',x+760,x+690,x+860,1.2,{y:96,by:96});
    comida(ctx,x+158,100,2,26);comida(ctx,x+272,110,2,26);comida(ctx,x+380,128,4,28);comida(ctx,x+718,110,2,26);comida(ctx,x+822,100,2,24);
    tampa(x+611,100);
    S().dicas.push({x0:x-30,x1:x+100,x:x+80,y:130,t:'A peleja final: pare, leia o folheto e só então vá.'});
    return x+940});

  function galhoFixo(x,y,w){const p={x,y,w,oculto:1};G.plats.push(p);S().fixas.push(p)}
  function prensaAlta(x,ph,base){S().prensas.push({x,w:66,ph,y:60,base,topo:60})}

  /* ---------- bichos ---------- */
  const anda=()=>S().dt;
  function pisa(e,p,cor,pts){
    if(p.sc>0||(p.vy>0&&p.oy+p.h<=e.y+10)){e.alive=0;p.vy=G.K.j?-9.5:-7;p.dj=0;G.score+=pts;snd(320,.15,'square',.05,120);puff(e.x+15,e.y+8,cor,12)}else if(!p.pd)hurt();else{e.sn=70;e.vx*=-1}}
  api.inimigo('cordel_bode',{
    skin(e){const c=G.c,t=S().t,w=Math.sin(t*.3+e.x0)*4;
      for(const [a,b] of[[-8,1],[-4,-1],[5,1],[9,-1]])ln(INK,2.6,a,3,a+w*b,10);
      E(-1,-1,13,8,INK);for(let k=0;k<6;k++)ln(PAPEL,.9,-10+k*3.6,-5,-12+k*3.6,3);
      poly(INK,6,-4,12,-13,20,-9,19,-1,12,2);poly(INK,-12,-4,-17,-10,-10,-7);
      c.strokeStyle=INK;c.lineWidth=2.6;c.beginPath();c.arc(8,-13,6,Math.PI*.9,Math.PI*2.05);c.stroke();
      C(14,-7,2.4,PAPEL);C(14.6,-7,1.3,VERM);ln(INK,1.4,17,0,15,7,19,4,18,-1);ln(PAPEL,.8,16,-3,19,-4)},
    step(e,p){
      if(e.sn>0){if(anda())e.sn--;return true}
      if(anda()){const d=p.x+14-(e.x+15),perto=Math.abs(d)<130&&p.y+p.h>GY-40,v=perto?1.9:1;
        if(perto&&!e.bravo){e.vx=d>0?1:-1;snd(300,.25,'sawtooth',.03,240)}e.bravo=perto;
        e.x+=Math.sign(e.vx)*v;if(e.x<e.x0||e.x>e.x1){e.vx*=-1;e.x=clamp(e.x,e.x0,e.x1)}}
      if(hit(p,e))pisa(e,p,INK,80);
      return true}});
  api.inimigo('cordel_traca',{
    skin(e){const t=S().t,f=Math.abs(Math.sin(t*.35))*9;
      for(const s of[-1,1]){poly(INK,0,0,s*19,-6-f,s*15,4,s*8,8);poly(SOMBRA,s*3,0,s*15,-4-f,s*12,2,s*7,4);C(s*10,-1-f*.5,2.2,VERM)}
      E(0,2,4.5,9,INK);for(let k=0;k<3;k++)ln(PAPEL,.8,-3,k*3,3,k*3);C(-2,-6,1.8,PAPEL);C(2,-6,1.8,PAPEL);C(-2,-6,.8,INK);C(2,-6,.8,INK);
      ln(INK,1,-2,-8,-7,-15);ln(INK,1,2,-8,7,-15)},
    step(e,p){
      if(e.sn>0){if(anda())e.sn--;return true}
      if(anda()){e.x+=e.vx;if(e.x<e.x0||e.x>e.x1){e.vx*=-1;e.x=clamp(e.x,e.x0,e.x1)}}
      e.y=e.by+Math.sin(S().t*.05+e.x0)*22;
      if(hit(p,e))pisa(e,p,SOMBRA,80);
      return true}});

  /* ---------- ganchos ---------- */
  api.mecanica('cordel',{
    reset(){G.S.cordel={t:0,dt:0,tipos:[],aves:[],prensas:[],pingos:[],rolos:[],cactos:[],fixas:[],dicas:[],cps:[],tampas:[],bebes:[],par:0,nota:0,grao:null,grasc:0}},
    build(){
      const s=S(),cps=G.cps,let_=G.letters,bb=G.babies;
      cps.length=0;for(const x of s.cps.slice().sort((a,b)=>a-b))cps.push({x,hit:0});
      let_.length=0;s.tampas.forEach((t,i)=>let_.push({x:t.x,y:t.y,ch:'EDGAR'[i],got:0,p:{}}));
      bb.length=0;s.bebes.forEach((b,i)=>bb.push({x:b.x,y:b.y,got:0,b:i,p:{}}));
    },
    pre(){
      const s=S(),p=G.P;
      s.dt=(!p.on||Math.abs(p.vx)>.35)?1:0;
      if(!s.dt){if(s.par===0)snd(1400,.03,'triangle',.03,700);s.par=Math.min(20,s.par+1)}else s.par=0;
    },
    step(){
      const s=S(),p=G.P,cx=p.x+14;
      s.t+=s.dt;const t=s.t;
      for(const o of s.tipos){const y=yTipo(o.ph,t);if(y<o.p.by-100){o.p.y=y;}o.p.by=y}
      for(const a of s.aves)a.p.bx=vaivem(a,t);
      // prensas: sobem devagar, tremem e batem
      for(const q of s.prensas){
        const k=(t+q.ph)%PER,base=q.base||GY,topo=q.topo||60,antes=q.y;
        const bate=k>=108&&k<116;
        q.y=k<108?topo:bate?topo+(base-topo)*((k-108)/8+.0001):k<128?base:base+(topo-base)*((k-128)/22);
        q.treme=k>=88&&k<108;
        if(s.dt&&k===116&&Math.abs(q.x+q.w/2-cx)<300){snd(70,.25,'square',.09,35);G.shake=6;api.dust(q.x+8,base,4);api.dust(q.x+q.w-8,base,4)}
        if(s.dt&&k===90&&Math.abs(q.x-cx)<220)snd(240,.18,'sawtooth',.025,180);
        // o bloco ocupa de y-64 até y
        if(p.x+p.w>q.x+3&&p.x<q.x+q.w-3&&p.y<q.y&&p.y+p.h>q.y-64){
          if(k>=108&&k<128){hurt()}
          const esq=cx<q.x+q.w/2;p.x=esq?q.x-p.w+3:q.x+q.w-3;p.vx=0}
      }
      for(const g of s.pingos){const k=(t*3+g.ph*3)%270;g.y=40+k;
        if(g.y<GY&&Math.abs(cx-g.x)<13&&g.y>p.y-3&&g.y<p.y+p.h+3)hurt();
        if(s.dt&&g.y>=GY-3&&g.y<GY&&Math.abs(cx-g.x)<200){snd(520,.05,'sine',.02,160);puff(g.x,GY-3,VERM,3,2)}}
      for(const r of s.rolos){r.x=r.b-((t*1.7+r.ph)%(r.b-r.a));
        if(Math.abs(cx-r.x)<23&&p.y+p.h>GY-28)hurt()}
      for(const k of s.cactos)if(Math.abs(cx-k.x)<17&&p.y+p.h>GY-k.h+4){hurt()}
      // viola: só toca enquanto o tempo anda
      if(s.dt&&t%16===0){const m=[294,370,440,370,494,440,370,330],n=m[s.nota++%m.length];snd(n,.22,'sawtooth',.014,n*.995);snd(n*1.5,.18,'triangle',.01)}
    },

    /* ---------- desenho ---------- */
    drawBack(){
      const c=G.c,W=G.W,t=S().t;
      // o sol com cara só gira quando o tempo anda
      const x=W*.8,y=62;c.save();c.translate(x,y);c.rotate(t*.006);
      for(let k=0;k<16;k++){const a=k*.3927,r=k%2?30:38;poly(INK,Math.cos(a-.12)*21,Math.sin(a-.12)*21,Math.cos(a)*r,Math.sin(a)*r,Math.cos(a+.12)*21,Math.sin(a+.12)*21)}
      c.restore();C(x,y,20,INK);C(x,y,17,PAPEL);
      const para=!S().dt;
      if(para){ln(INK,1.6,x-9,y-4,x-3,y-4);ln(INK,1.6,x+3,y-4,x+9,y-4);ln(INK,1.6,x-5,y+7,x+5,y+7)}
      else{C(x-6,y-4,3,INK);C(x+6,y-4,3,INK);C(x-5.4,y-4.6,1,PAPEL);C(x+6.6,y-4.6,1,PAPEL);ln(INK,1.8,x-7,y+5,x,y+10,x+7,y+5)}
      ln(INK,1,x,y-2,x-2,y+2,x+1,y+3);for(const d of[-11,11])for(let k=0;k<3;k++)ln(VERM,.9,x+d-3+k*2.5,y+2,x+d-5+k*2.5,y+7);
    },
    draw(){
      const s=S(),c=G.c,cam=G.cam,W=G.W,t=s.t,vis=(x,m)=>x>cam-(m||220)&&x<cam+W+(m||220);
      // chão entalhado
      for(const g of G.plats){if(!g.g)continue;const a=Math.max(g.x,cam-30),b=Math.min(g.x+g.w,cam+W+30);if(b<=a)continue;
        R(a,GY,b-a,H-GY,INK);R(a,GY+1.5,b-a,6,PAPEL);R(a,GY+9,b-a,1.6,PAPEL);
        for(let x=Math.ceil(a/11)*11;x<b-8;x+=11){ln(PAPEL,1.2,x,GY+15+hh(x)*5,x+7,GY+12+hh(x)*5);ln(PAPEL,.9,x+3,GY+27+hh(x+1)*6,x+8,GY+21+hh(x+1)*6);if(hh(x+2)<.25)ln(INK,1.2,x,GY+1,x+2,GY+6,x+4,GY+2)}
        for(const ex of[g.x,g.x+g.w])if(vis(ex,20)){const d=ex===g.x?1:-1;for(let k=0;k<5;k++)poly(INK,ex,GY+k*8,ex-d*(4+hh(ex+k)*5),GY+4+k*8,ex,GY+8+k*8)}}
      // abismo: ondas de tinta entalhadas
      const gs=G.plats.filter(q=>q.g);
      for(let i=0;i<gs.length-1;i++){const a=gs[i].x+gs[i].w,b=gs[i+1].x;if(b<cam||a>cam+W)continue;
        R(a,H-18,b-a,18,INK);for(let y=H-13;y<H;y+=5)for(let x=a+6;x<b-18;x+=22){const o=(t*.3+y*3)%22;ln(SOMBRA,1,x+o*.5,y,x+5+o*.5,y-3,x+10+o*.5,y)}}
      // apoios fixos: pedaços de xilo pendurados
      for(const p of s.fixas){if(!vis(p.x))continue;ln(INK,1.4,p.x+8,p.y,p.x+14,0);ln(INK,1.4,p.x+p.w-8,p.y,p.x+p.w-14,0);
        RR(p.x-2,p.y,p.w+4,13,2,INK);R(p.x+2,p.y+2,p.w-4,3,PAPEL);for(let x=p.x+6;x<p.x+p.w-6;x+=8)ln(PAPEL,.9,x,p.y+11,x+4,p.y+7)}
      // tipos de chumbo caindo
      for(const o of s.tipos){const p=o.p;if(!vis(p.x))continue;
        c.setLineDash([2,5]);ln('#1a141055',1,p.x+p.w/2,46,p.x+p.w/2,H);c.setLineDash([]);
        RR(p.x-1,p.y,p.w+2,32,3,INK);R(p.x+2,p.y+2,p.w-4,4,PAPEL);R(p.x+4,p.y+9,p.w-8,20,SOMBRA);
        txt(o.ch,p.x+p.w/2,p.y+20,19,'center',INK,1);for(let k=0;k<3;k++){ln(PAPEL,.8,p.x+6,p.y+12+k*6,p.x+12,p.y+9+k*6);ln(PAPEL,.8,p.x+p.w-12,p.y+25-k*6,p.x+p.w-6,p.y+22-k*6)}
        if(!s.dt)ln(AZUL,1.6,p.x+p.w+6,p.y+8,p.x+p.w+6,p.y+18),ln(AZUL,1.6,p.x+p.w+10,p.y+8,p.x+p.w+10,p.y+18)}
      // asas-brancas
      for(const a of s.aves){const p=a.p;if(!vis(p.x))continue;
        const f=Math.sin(t*.22+a.ph)*13,cx=p.x+p.w/2,d=((t*a.v+a.ph)%((a.b-a.a)*2))<a.b-a.a?1:-1;
        c.save();c.translate(cx,p.y);c.scale(d,1);
        for(const lado of[1,0]){const k=lado?.75:1,fy=f*(lado?-.6:1);poly(INK,-8,8,-30*k,10+fy*k+8,-14,20+fy*.4,8,13);for(let i=0;i<4;i++)ln(PAPEL,1,-9-i*4,11+i*1.5+fy*.2,-13-i*4,15+i*1.2+fy*.4)}
        E(2,9,30,9,INK);poly(INK,-26,6,-44,2,-40,15,-24,13);E(30,3,10,8,INK);poly(VERM,39,1,48,5,38,7);C(32,1,2.6,PAPEL);C(32.6,1,1.2,INK);
        for(let i=0;i<5;i++)ln(PAPEL,1,-14+i*8,13,-10+i*8,7);
        c.restore();R(p.x+2,p.y,p.w-4,2,PAPEL);R(p.x+2,p.y+2,p.w-4,1.2,INK)}
      // prensas
      for(const q of s.prensas){if(!vis(q.x))continue;const sh=q.treme&&s.dt?Math.sin(t*2.6)*2:0,x=q.x+sh,y=q.y,base=q.base||GY;
        R(x+q.w/2-5,-10,10,Math.max(0,y-54),INK);for(let yy=0;yy<y-66;yy+=8)ln(PAPEL,1,x+q.w/2-5,yy,x+q.w/2+5,yy+5);
        RR(x,y-64,q.w,64,4,INK);R(x+4,y-60,q.w-8,3,PAPEL);R(x+4,y-12,q.w-8,2,PAPEL);
        // cara entalhada de poucos amigos
        const cx=x+q.w/2;poly(PAPEL,cx-22,y-48,cx-6,y-40,cx-20,y-36);poly(PAPEL,cx+22,y-48,cx+6,y-40,cx+20,y-36);C(cx-13,y-40,2,INK);C(cx+13,y-40,2,INK);
        for(let k=0;k<6;k++)poly(PAPEL,cx-18+k*6,y-28,cx-15+k*6,y-20,cx-12+k*6,y-28);
        R(x,y-6,q.w,6,q.treme||y>(q.topo||60)+2?VERM:SOMBRA);
        if(q.treme){c.globalAlpha=.35;R(q.x+4,base-3,q.w-8,3,VERM);c.globalAlpha=1;if(s.dt?(t>>3)%2:1)txt('!',cx,y+12,16,'center',VERM,1)}}
      // pingos de tinta vermelha
      for(const g of s.pingos){if(!vis(g.x,40)||g.y===undefined)continue;
        RR(g.x-11,42,22,9,3,INK);R(g.x-4,49,8,4,INK);
        if(g.y<GY){poly(VERM,g.x,g.y-11,g.x-5.5,g.y,g.x+5.5,g.y);C(g.x,g.y+1,5.6,VERM);C(g.x-2,g.y,1.5,PAPEL)}else E(g.x,GY+2,12,2.5,VERM)}
      // rolos de tinta
      for(const r of s.rolos){if(!vis(r.x))continue;const y=GY-15,a=-r.x/15;
        ln(INK,4,r.x,y,r.x+20,y-20,r.x+34,y-22);C(r.x,y,16,INK);C(r.x,y,12,VERM);
        for(let k=0;k<6;k++)ln(INK,1.6,r.x,y,r.x+Math.cos(a+k*1.047)*11,y+Math.sin(a+k*1.047)*11);C(r.x,y,4,PAPEL);
        C(r.x-5,y-4,2.6,PAPEL);C(r.x+4,y-4,2.6,PAPEL);C(r.x-5.5,y-4,1.2,INK);C(r.x+3.5,y-4,1.2,INK);ln(INK,1.6,r.x-9,y-9,r.x-3,y-6);ln(INK,1.6,r.x+8,y-9,r.x+2,y-6);
        c.globalAlpha=.5;E(r.x+24,GY+1,14,2,VERM);c.globalAlpha=1}
      // mandacarus
      for(const k of s.cactos){if(!vis(k.x,40))continue;const h=k.h;
        ln(INK,11,k.x,GY,k.x,GY-h);ln(INK,7,k.x,GY-h*.4,k.x-11,GY-h*.45,k.x-11,GY-h*.85);ln(INK,7,k.x,GY-h*.55,k.x+11,GY-h*.6,k.x+11,GY-h);
        ln(PAPEL,1,k.x,GY-2,k.x,GY-h+2);for(let y=4;y<h;y+=7){ln(INK,1,k.x-5,GY-y,k.x-9,GY-y-3);ln(INK,1,k.x+5,GY-y-2,k.x+9,GY-y-5)}
        C(k.x,GY-h-5,3.4,VERM);C(k.x+11,GY-h-3,2.4,VERM)}
    },
    drawTop(){
      const s=S(),p=G.P,T=G.T;
      for(const d of s.dicas)if(p.x>d.x0&&p.x<d.x1&&(T%340)<280)say(d.t,d.x,d.y);
      // a última página
      const x=G.L.len-100;if(x<G.cam+G.W+80){
        RR(x-40,GY-112,80,112,4,INK);R(x-35,GY-107,70,102,PAPEL);R(x-30,GY-102,60,92,INK);R(x-27,GY-99,54,86,PAPEL);
        txt('FIM',x,GY-72,26,'center',VERM,1);for(let k=0;k<4;k++)R(x-20,GY-50+k*8,40-(k%2)*12,2,INK)}
    },
    drawFront(){
      const s=S(),c=G.c,W=G.W;
      // grão do papel, pintado uma vez
      if(!s.grao)s.grao=api.mk(240,135,2,()=>{const x=G.c;for(let i=0;i<700;i++){x.globalAlpha=.05+hh(i)*.12;x.fillStyle=hh(i+1)<.6?'#5a4020':'#fff8e0';x.fillRect(hh(i+2)*240,hh(i+3)*135,.6+hh(i+4)*1.8,.6)}
        for(let i=0;i<40;i++){x.globalAlpha=.08;x.fillStyle='#5a4020';x.fillRect(hh(i+7)*240,hh(i+8)*135,5+hh(i)*12,.5)}x.globalAlpha=1});
      c.globalCompositeOperation='multiply';c.globalAlpha=.55;R(0,0,W,H,'#ecd9ac');c.globalAlpha=1;c.globalCompositeOperation='source-over';
      for(let x=0;x<W;x+=240)for(let y=0;y<H;y+=135)c.drawImage(s.grao,x,y,240,135);
      // moldura do folheto e o carimbo do tempo
      const q=s.par/20;
      if(q>0){c.globalAlpha=q*.14;R(0,0,W,H,AZUL);c.globalAlpha=1}
      c.strokeStyle=q>0?AZUL:INK;c.lineWidth=5;c.strokeRect(2.5,2.5,W-5,H-5);c.lineWidth=1;c.strokeRect(7,7,W-14,H-14);
      const bx=W/2-46,by=34;RR(bx,by,92,20,4,q>.3?AZUL:INK);R(bx+2,by+2,88,16,PAPEL);
      const tinta=q>.3?AZUL:VERM;
      if(q>.3){R(bx+10,by+5,3,10,tinta);R(bx+16,by+5,3,10,tinta)}else{const a=(s.t>>4)%2;poly(tinta,bx+9+a*2,by+5,bx+17+a*2,by+10,bx+9+a*2,by+15);poly(tinta,bx+15+a*2,by+5,bx+23+a*2,by+10,bx+15+a*2,by+15)}
      txt(q>.3?'PARADO':'CORRENDO',bx+57,by+11,11,'center',tinta,1);
    }
  });

  /* ---------- cenário: o sertão entalhado ---------- */
  api.tema(26,{
    pt:['#efe3c2','#1a1410','#1a1410','#c9b48a'],
    atmo:['#fff4d0',.04,'#00000000'],
    cena(){
      const c=G.c,rnd=api.rnd;
      R(0,0,1200,GY,PAPEL);
      // céu em talhos
      for(let y=8;y<96;y+=7)for(let x=rnd()*30;x<1200;x+=34+rnd()*40){const w=10+rnd()*26;ln('#1a141050',1.1*(1-y/120),x,y+rnd()*2,x+w/2,y-2,x+w,y+rnd()*2)}
      // serras hachuradas
      const serra=(base,amp,cor,hach,passo)=>{const pts=[0,GY];for(let x=0;x<=1200;x+=60)pts.push(x,base-Math.abs(Math.sin(x*.011+base))*amp-rnd()*8);pts.push(1200,GY);poly(cor,...pts);
        c.save();c.beginPath();c.moveTo(pts[0],pts[1]);for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);c.clip();
        for(let x=-GY;x<1200;x+=passo)ln(hach,1,x,GY,x+GY*.7,GY-base-amp);c.restore()};
      serra(150,46,SOMBRA,'#1a141066',9);serra(186,26,'#a8935f','#1a1410aa',7);
      R(0,188,1200,GY-188,'#d9c89c');for(let i=0;i<260;i++){const x=rnd()*1200,y=190+rnd()*38;ln('#1a141077',1,x,y,x+6+rnd()*12,y-1)}
      // casario e igrejinha
      const casa=(x,w,h)=>{const y=206;R(x,y-h,w,h,PAPEL);c.strokeStyle=INK;c.lineWidth=2;c.strokeRect(x,y-h,w,h);poly(INK,x-5,y-h,x+w/2,y-h-20,x+w+5,y-h);for(let i=x+4;i<x+w-2;i+=6)ln(PAPEL,1,i,y-h-1,x+w/2,y-h-17);R(x+w*.4,y-18,w*.2,18,INK);R(x+6,y-h+8,8,9,INK);R(x+w-14,y-h+8,8,9,INK);for(let k=0;k<6;k++)ln('#1a141077',1,x+w-2-k*3,y-1,x+w-2,y-4-k*3)};
      casa(70,56,38);casa(134,40,30);casa(640,62,42);casa(1010,48,34);
      casa(710,44,62);ln(INK,3,732,124,732,104);ln(INK,3,724,111,740,111);
      // mandacarus grandes
      for(const [x,h] of[[300,92],[520,58],[880,104],[1150,66]]){ln(INK,16,x,212,x,212-h);ln(INK,10,x,212-h*.4,x-20,212-h*.45,x-20,212-h*.8);ln(INK,10,x,212-h*.55,x+20,212-h*.6,x+20,212-h*.92);ln(PAPEL,1.2,x-3,210,x-3,214-h);ln(PAPEL,1.2,x+3,210,x+3,218-h)}
      // versos no alto, como no folheto
      c.textAlign='center';c.textBaseline='middle';c.font='13px "Lilita One",serif';
      const verso=(x,a,b)=>{RR(x-132,70,264,40,2,INK);R(x-129,73,258,34,PAPEL);c.fillStyle=INK;c.fillText(a,x,83);c.fillText(b,x,98)};
      verso(200,'O tempo deste folheto','só caminha com seus pés');verso(600,'Quem para vira gravura,','quem anda vence o revés');verso(1000,'Saruê não tem relógio,','mas tem filhote nota dez');
      for(let x=0;x<1200;x+=22){poly(INK,x,0,x+11,12,x+22,0);C(x+11,4,2,PAPEL)}
    }
  });

  api.fase({sd:27,th:26,n:'Fase: A peleja do folheto parado',s:'O tempo só anda quando o Edgar anda. Parado, o mundo congela',mec:['cordel'],
    seq:['cordel:abre','cordel:tipos','cordel:prensas','cordel:asas','cordel:rolo','cordel:final'],
    food:['paodequeijo','jabuticaba','queijo'],en:'cordel_bode',noch:1,dif:0,semSaida:1,
    fim:'O Edgar pulou da última página ainda cheirando a tinta. Lá fora a cidade continuava…',
    final:'E assim termina a peleja do saruê que só deixava o tempo andar quando ele mesmo andava. FIM.'});
}});
