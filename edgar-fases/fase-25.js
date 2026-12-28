/* Fase 25: O Barracão da Unidos do Saruê.
   Mecânica "contra": pratos e móbiles de contrapeso. Peso é Edgar mais filhotes; o filhote arremessado fica
   sentado no prato (e volta para as costas quando é recolhido ou quando o Edgar já passou).
   Nenhum gesto novo: só andar, pular, baixo e lançar. Arte 100% desenhada em código. */
(window.EDGAR_FASES=window.EDGAR_FASES||[]).push({ordem:25,fn(api){
  const {G,H,GY,R,C,E,RR,poly,ln,txt,say,snd,puff,hurt,hit,clamp,hh}=api;
  const INK='#140d2a',OURO='#f4c430',TUR='#00c2b2',ROXO='#6a2c91',ROSA='#ff5da2';
  const S=()=>G.S.contra;

  /* ---------- peças ---------- */
  function prato(x,y,w,o){
    const p={x,y,w,m:1,mx:1,bx:x,by:y,amp:0,sp:0,ph:0,oculto:1};G.plats.push(p);
    const q=Object.assign({p,x0:x,y0:y,sw:0,f:0,cor:TUR,n:0,peso:0,recebe:1},o);S().pratos.push(q);return q}
  const mobile=o=>{S().mobiles.push(o);return o};
  function fixa(x,y,w,tipo){const p={x,y,w,oculto:1};G.plats.push(p);S().fixas.push({p,tipo:tipo||'andaime'});return p}
  const bebe=(x,y)=>S().bebes.push({x,y});
  const comida=(ctx,x,y,n,dx)=>{for(let k=0;k<n;k++)ctx.addF(x+k*(dx||28),y)};
  const tampa=(x,y)=>S().tampas.push({x,y});
  const inimigo=(k,x,x0,x1,v,o)=>G.ens.push(Object.assign({x,x0,x1,y:GY-20,w:30,h:20,vx:v,alive:1,k,sn:0,t:0},o));

  /* ---------- trechos ---------- */
  // 0. chegada: caixotes, filhotes e uma cabeça de isopor solta
  api.trecho('contra:chegada',ctx=>{
    const x=ctx.x;
    fixa(x+60,190,80,'caixote');fixa(x+200,152,80,'caixote');
    bebe(x+100,178);bebe(x+240,140);
    inimigo('contra_cabeca',x+330,x+170,x+400,-1.1);
    comida(ctx,x+70,172,3,24);comida(ctx,x+210,134,3,24);comida(ctx,x+300,GY-14,4);
    return x+420});

  // 1. apresentar: dois pratos na mesma corda. O pesado desce, o outro sobe.
  api.trecho('contra:balanca',ctx=>{
    const x=ctx.x;ctx.gap(x+110,x+530);
    const a=prato(x+150,200,84,{cor:TUR}),b=prato(x+350,200,84,{cor:ROSA});
    mobile({tipo:'par',a,b,g:22,lim:44,pivo:(a.x0+b.x0+84)/2});
    comida(ctx,x+170,150,3,22);comida(ctx,x+370,116,3,22);comida(ctx,x+268,120,3,24);
    tampa(x+392,96);
    S().dicas.push({x0:x-60,x1:x+130,x:x+190,y:150,t:'O peso desce! Passe de um prato para o outro.'});
    return x+620});

  // 2. testar: elevador. Dois filhotes no prato de trás levantam o Edgar até o mezanino.
  api.trecho('contra:elevador',ctx=>{
    const x=ctx.x;
    const sobe=prato(x+230,222,84,{cor:OURO,recebe:0}),peso=prato(x+40,122,70,{cor:ROSA});
    mobile({tipo:'elev',sobe,peso,need:2,topo:92,baixoPeso:196});
    fixa(x+330,56,190,'mezanino');
    S().solidos.push({x:x+330,y:66,w:30,h:GY-66,tipo:'torre'});
    bebe(x+160,GY-12);
    comida(ctx,x+360,40,5,30);comida(ctx,x+420,GY-14,4);
    tampa(x+482,26);
    S().dicas.push({x0:x+90,x1:x+320,x:x+230,y:140,t:'Vire e lance 2 filhotes no prato rosa!',se:()=>sobe.p.y>200});
    S().cps.push(x+555);
    return x+620});

  // 3. virar: o peso agora abre uma cortina de ferro, com cabeça rolando e a máquina de costura atirando
  api.trecho('contra:cortina',ctx=>{
    const x=ctx.x;
    const p=prato(x+150,168,76,{cor:TUR});
    const porta={x:x+430,y:-240,w:34,h:GY+240,tipo:'cortina',abre:0};S().solidos.push(porta);
    mobile({tipo:'porta',prato:p,porta,need:2});
    fixa(x+40,190,64,'caixote');
    inimigo('contra_cabeca',x+290,x+240,x+400,-1.35);
    inimigo('contra_costura',x+590,x+590,x+590,0,{y:GY-26,h:26,t:40});
    bebe(x+60,178);
    comida(ctx,x+150,132,3,26);comida(ctx,x+480,GY-14,3);
    tampa(x+188,100);
    S().dicas.push({x0:x+40,x1:x+410,x:x+300,y:126,t:'A cortina só sobe com 2 no prato. Deixe os filhotes!',se:()=>porta.abre<200});
    return x+700});

  // 4. móbile de carnaval: três pratos balançando para os lados sobre o fosso
  api.trecho('contra:carnaval',ctx=>{
    const x=ctx.x;ctx.gap(x+120,x+720);
    const a=prato(x+170,200,76,{cor:TUR,sw:22,f:0}),b=prato(x+360,188,76,{cor:ROSA,sw:30,f:2.1}),d=prato(x+545,200,76,{cor:OURO,sw:24,f:4.2});
    mobile({tipo:'par',a,b,g:16,lim:32,pivo:x+310});
    mobile({tipo:'solo',a:d,g:14,lim:30,pivo:x+583});
    comida(ctx,x+190,160,3,20);comida(ctx,x+380,130,3,20);comida(ctx,x+565,158,3,20);
    tampa(x+400,92);
    S().cps.push(x+24,x+790);
    return x+860});

  // 5. concluir: a cabeçona. Três filhotes no prato de trás, e a passarela de pratos até a saída.
  api.trecho('contra:gigante',ctx=>{
    const x=ctx.x;
    const sobe=prato(x+260,222,84,{cor:OURO,recebe:0}),peso=prato(x+50,116,80,{cor:ROSA});
    mobile({tipo:'elev',sobe,peso,need:3,topo:96,baixoPeso:196});
    fixa(x+360,62,110,'mezanino');
    S().solidos.push({x:x+360,y:72,w:30,h:GY-72,tipo:'torre'});
    ctx.gap(x+500,x+900);
    const a=prato(x+520,96,66,{cor:TUR,sw:14,f:1}),b=prato(x+660,104,66,{cor:ROSA,sw:14,f:3.5}),d=prato(x+800,112,62,{cor:OURO,sw:10,f:5});
    mobile({tipo:'solo',a,g:20,lim:60,pivo:x+553});mobile({tipo:'solo',a:b,g:20,lim:60,pivo:x+693});mobile({tipo:'solo',a:d,g:18,lim:56,pivo:x+831});
    bebe(x+150,GY-12);bebe(x+200,GY-12);
    comida(ctx,x+380,46,3,28);comida(ctx,x+540,70,2,30);comida(ctx,x+680,78,2,30);comida(ctx,x+815,86,2,30);
    tampa(x+693,52);
    S().dicas.push({x0:x+120,x1:x+350,x:x+260,y:148,t:'A cabeçona é pesada: agora são 3 filhotes.',se:()=>sobe.p.y>200});
    S().gigante=1;
    return x+960});

  /* ---------- bichos ---------- */
  api.inimigo('contra_cabeca',{skin(e){     // cabeça de isopor inacabada que saiu rolando
    const c=G.c;c.save();c.rotate(e.sn>0?0:e.x*.08);
    C(0,0,13,INK);C(0,0,11.4,'#f2eee6');
    for(let k=0;k<9;k++)C(Math.cos(k*2.3)*7,Math.sin(k*2.3)*7,1,'#d5cfc4');
    poly(ROSA,-11,-4,-2,-11,6,-9,-3,-5);E(-4,-1,3,3.6,INK);E(5,-1,3,3.6,INK);C(-3.4,-2,1,'#fff');C(5.6,-2,1,'#fff');
    ln('#b3201f',2.2,-5,6,-1,8,4,7,7,4);C(1,2,2.6,ROSA);c.restore();
    if(e.sn<=0)for(let k=0;k<3;k++)C((e.vx>0?-1:-1)*(16+k*5),8-k*2,1.4,'#f2eee6aa')}});
  api.inimigo('contra_costura',{     // máquina de costura com pernas de aranha, que cospe agulhas
    skin(e){const c=G.c,m=e.t%150>110,a=Math.sin(G.T*.5)*(m?2.5:.6);
      for(const s of[-1,1])for(let k=0;k<2;k++)ln(INK,2,s*(4+k*5),2,s*(13+k*6),-4+a*s*(k?1:-1),s*(15+k*7),10);
      RR(-15,-12,30,16,6,INK);RR(-13,-10.5,26,13,5,ROXO);RR(-13,-10.5,26,3,2,'#9a55c4');RR(-11,3,22,6,2,INK);
      C(9,-12,5,INK);C(9,-12,3.4,OURO);ln('#e8e8ee',1.6,-10,0,-10,8+(m?(G.T>>1)%2*3:0));
      C(-5,-4,3,'#fff');C(3,-4,3,'#fff');C(-4,-4,1.6,INK);C(4,-4,1.6,INK);
      ln(ROSA,1,9,-12,-2,-18,-10,-8);
      if(m&&e.vx<0&&(G.T>>2)%2)txt('!',-12,-22,13,'center','#ff3b4e',1)},
    step(e,p){const d=p.x+14-(e.x+15);e.vx=d>0?.01:-.01;
      if(e.sn>0){e.sn--;return true}
      if(d<0&&d>-330){     // só mira em quem vem chegando: quem já passou fica em paz
if(++e.t%150===0){G.shots.push({x:e.x+15+(d>0?14:-14),y:GY-11,vx:d>0?3.1:-3.1,vy:0,g:0,r:5,k:'contra_agulha',life:150,a:0});snd(1500,.07,'square',.03,600)}}
      if(hit(p,e)){if(p.sc>0||(p.vy>0&&p.oy+p.h<=e.y+10)){e.alive=0;p.vy=G.K.j?-9.5:-7;p.dj=0;G.score+=80;snd(320,.2,'square',.05,90);puff(e.x+15,e.y+8,ROXO,14)}else if(!p.pd)hurt()}
      return true}});
  api.tiro('contra_agulha',s=>{const c=G.c;c.rotate(-s.a);const d=s.vx>0?1:-1;
    ln('#ff3b4e',1,-d*18,Math.sin(G.T*.6)*3,-d*7,0);ln(INK,4,-7*d,0,7*d,0);ln('#eef1f6',2,-7*d,0,9*d,0);C(-5*d,0,1,INK)});

  /* ---------- ganchos ---------- */
  api.mecanica('contra',{
    reset(){G.S.contra={pratos:[],mobiles:[],fixas:[],solidos:[],dicas:[],cps:[],tampas:[],bebes:[],gigante:0}},
    build(){
      const s=S(),cps=G.cps,let_=G.letters,bb=G.babies;
      cps.length=0;for(const x of s.cps.slice().sort((a,b)=>a-b))cps.push({x,hit:0});
      let_.length=0;s.tampas.forEach((t,i)=>let_.push({x:t.x,y:t.y,ch:'EDGAR'[i],got:0,p:{}}));
      bb.length=0;s.bebes.forEach((b,i)=>bb.push({x:b.x,y:b.y,got:0,b:i,p:{}}));
    },
    onToss(o){
      const s=S(),p=G.P;
      if(o.t===1){     // mira assistida: o prato que recebe peso, na direção em que o Edgar olha
        let alvo=null,perto=360;
        for(const m of s.mobiles){const q=m.tipo==='elev'?m.peso:m.tipo==='porta'?m.prato:null;if(!q||(p.on&&p.lp===q.p))continue;
          const d=(q.p.x+q.p.w/2-o.x)*p.face;if(d>10&&d<perto){perto=d;alvo=q}}
        if(alvo){const n=G.tosses.filter(z=>z!==o&&(z.prato===alvo||z.alvo===alvo)).length,off=14+(n%3)*(alvo.p.w-28)/2;
          const tx=alvo.p.x+off,ty=alvo.p.y-8,tt=Math.max(20,Math.abs(tx-o.x)/6);
          o.vx=(tx-o.x)/tt;o.g=.24;o.vy=(ty-o.y)/tt-.12*(tt+1);o.alvo=alvo;o.off=off;o.tt=Math.ceil(tt)+1}
      }
      return false},
    step(){
      const s=S(),p=G.P,T=G.T;
      // filhote que chegou ao prato senta e vira peso
      for(const o of G.tosses){
        if(o.alvo&&(o.t>=o.tt||o.st===1)){o.prato=o.alvo;o.alvo=null;o.st=2;o.t=0;snd(520,.14,'triangle',.06,260);puff(o.prato.p.x+o.off,o.prato.p.y-2,o.prato.cor,8,2)}
        else if(!o.alvo&&!o.prato&&o.st===0&&o.vy>0)for(const q of s.pratos)if(q.recebe&&!(p.on&&p.lp===q.p)&&o.x>q.p.x&&o.x<q.p.x+q.p.w&&o.y>q.p.y-14&&o.y<q.p.y+4){o.prato=q;o.off=o.x-q.p.x;o.st=2;o.t=0;snd(520,.14,'triangle',.06,260);break}
        if(o.prato){
          if(o.st!==2){o.prato=null;continue}
          o.x=o.prato.p.x+o.off;o.y=o.prato.p.y-8;o.t=0;
          if(p.x>o.prato.p.x+520){o.st=3;o.prato=null;puff(o.x,o.y,ROSA,6)}     // o Edgar já passou: o filhote volta
        }
      }
      for(const q of s.pratos){q.n=G.tosses.filter(o=>o.prato===q&&o.st===2).length;q.peso=q.n+(p.on&&p.lp===q.p?2:0)}
      const vai=(q,y,v)=>{const d=y-q.p.by;if(Math.abs(d)>.01){q.p.by+=clamp(d,-v,v);if(T%9===0&&Math.abs(q.p.x-p.x)<320)snd(d<0?180+(T%36)*4:150,.05,'sawtooth',.018,90)}};
      for(const m of s.mobiles){
        if(m.tipo==='par'){const d=clamp((m.a.peso-m.b.peso)*m.g,-m.lim,m.lim);vai(m.a,m.a.y0+d,1.3);vai(m.b,m.b.y0-d,1.3);m.d=d}
        else if(m.tipo==='solo'){vai(m.a,m.a.y0+clamp(m.a.peso*m.g,0,m.lim),m.a.peso?.85:1.4)}
        else if(m.tipo==='elev'){const ok=m.peso.n>=m.need;
          if(ok!==!!m.ok){m.ok=ok;if(ok){snd(392,.1,'square',.05,784);setTimeout(()=>snd(1046,.25,'triangle',.05),120);G.shake=4}}
          vai(m.sobe,ok?m.topo:m.sobe.y0,ok?1.5:2);vai(m.peso,ok?m.baixoPeso:m.peso.y0+m.peso.n*8,ok?1.6:2.2)}
        else{const ok=m.prato.peso>=m.need,po=m.porta,antes=po.abre;po.abre=clamp(po.abre+(ok?3:-5),0,210);
          if(po.abre<antes&&antes>=210)snd(110,.3,'sawtooth',.05,60);if(po.abre>antes&&antes===0)snd(200,.4,'sawtooth',.05,520);
          po.y=-240-po.abre;vai(m.prato,m.prato.y0+m.prato.peso*9,1.6)}
      }
      // balanço lateral dos móbiles
      for(const q of s.pratos)if(q.sw)q.p.bx=q.x0+Math.sin((T+1)*.021+q.f)*q.sw;
      // sólidos (torres e cortina)
      for(const w of s.solidos){
        if(p.x+p.w>w.x&&p.x<w.x+w.w&&p.y+p.h>w.y+.5&&p.y<w.y+w.h){
          if(p.ox+p.w<=w.x+4){p.x=w.x-p.w;p.vx=0}else if(p.ox>=w.x+w.w-4){p.x=w.x+w.w;p.vx=0}
          else if(p.oy+p.h<=w.y+6){p.y=w.y-p.h;p.vy=0;p.on=1;p.lp={x:w.x,y:w.y,w:w.w}}
          else{p.x=p.x+p.w/2<w.x+w.w/2?w.x-p.w:w.x+w.w;p.vx=0}}
        for(const o of G.tosses)if(!o.st&&!o.alvo&&o.x>w.x-4&&o.x<w.x+w.w+4&&o.y>w.y&&o.y<w.y+w.h){o.st=3;o.t=0}
      }
      // faltou filhote para um contrapeso? um aparece: ninguém fica preso
      if(T%80===0){
        const falta=s.mobiles.some(m=>{const q=m.tipo==='elev'?m.peso:m.tipo==='porta'?m.prato:null;if(!q||m.ok||Math.abs(q.x0+150-p.x)>330)return false;
          return (G.kids-G.tosses.filter(o=>o.prato).length)+q.n<m.need});
        const g=G.plats.find(q=>q.g&&p.x+14>q.x&&p.x+14<q.x+q.w);
        if(falta&&g&&!G.babies.some(b=>!b.got&&Math.abs(b.x-p.x)<300)){
          G.babies.push({x:clamp(p.x-30,g.x+14,g.x+g.w-14),y:GY-12,got:0,b:G.babies.length,p:{}});G.banner={t:90,a:'Um filhote apareceu!',b:'Ele veio ajudar no contrapeso'}}
      }
      // surdo e tamborim de ensaio lá no fundo da quadra
      const t=T%96;if(t===0)snd(68,.22,'sine',.07,48);else if(t===48)snd(92,.18,'sine',.045,60);else if(t===36||t===60||t===72||t===84)snd(1900,.02,'square',.008);
    },

    /* ---------- desenho ---------- */
    drawBack(){
      const c=G.c,W=G.W,T=G.T,o=G.cam*.75;
      // esculturas penduradas em correntes, balançando devagar (meio plano)
      for(let i=Math.floor(o/410)-1;i*410-o<W+410;i++){const x=i*410-o+180,a=Math.sin(T*.011+i*2)*.07,k=((i%3)+3)%3;
        c.save();c.translate(x,-6);c.rotate(a);ln('#09061a',2,0,0,0,56);c.globalAlpha=.55;
        if(k===0){E(0,86,24,30,INK);poly(INK,-20,66,-40,40,-8,58);poly(INK,20,66,40,40,8,58);E(-8,82,4,6,TUR);E(8,82,4,6,TUR)}
        else if(k===1){RR(-15,56,30,34,10,INK);for(let f=0;f<4;f++)RR(-19+f*10,82,8,30-Math.abs(f-1.5)*6,4,INK)}
        else{for(let f=-3;f<=3;f++){c.save();c.translate(0,58);c.rotate(f*.34);E(0,30,5,28,INK);C(0,50,3,OURO);c.restore()}}
        c.restore();c.globalAlpha=1}
    },
    draw(){
      const s=S(),c=G.c,cam=G.cam,W=G.W,T=G.T,vis=(x,m)=>x>cam-(m||220)&&x<cam+W+(m||220);
      // chão: passarela de avenida com lantejoulas
      for(const g of G.plats){if(!g.g)continue;const a=Math.max(g.x,cam-20),b=Math.min(g.x+g.w,cam+W+20);if(b<=a)continue;
        R(a,GY,b-a,5,'#d9d4e8');R(a,GY+5,b-a,H-GY,'#2b2442');R(a,GY+5,b-a,2,'#0d0920');
        for(let x=Math.ceil(a/16)*16;x<b-8;x+=16){const k=(x/16|0)%3;R(x,GY+10,9,6,k===0?OURO:k===1?TUR:ROSA);if((T+x*3|0)%110<8)C(x+4,GY+12,2.4,'#fff')}
        for(const ex of[g.x,g.x+g.w-6])if(vis(ex,10)){for(let k=0;k<5;k++)R(ex,GY+k*8,6,4,k%2?INK:OURO)}}
      // cola verde derretida no fundo dos fossos
      const gs=G.plats.filter(q=>q.g);
      for(let i=0;i<gs.length-1;i++){const a=gs[i].x+gs[i].w,b=gs[i+1].x;if(b<cam||a>cam+W)continue;
        c.fillStyle='#5be36b';c.beginPath();c.moveTo(a,H);for(let x=a;x<=b;x+=10)c.lineTo(Math.min(x,b),H-13+Math.sin(x*.07+T*.05)*3);c.lineTo(b,H);c.fill();
        for(let x=a+24;x<b-10;x+=57){const q=(T+x|0)%90/90;C(x,H-10-q*8,2+q*3,'#b8ffb0aa')}}
      // peças fixas
      for(const f of s.fixas){const p=f.p;if(!vis(p.x))continue;
        if(f.tipo==='caixote'){RR(p.x-2,p.y,p.w+4,16,3,INK);RR(p.x,p.y+1,p.w,13,2,'#c98a4b');R(p.x,p.y+1,p.w,3,'#f0b978');for(let x=p.x+10;x<p.x+p.w-6;x+=18)ln('#7a4a24',2,x,p.y+4,x+8,p.y+14);
          ln('#4a3a55',3,p.x+8,p.y+16,p.x+8,GY);ln('#4a3a55',3,p.x+p.w-8,p.y+16,p.x+p.w-8,GY)}
        else{RR(p.x-3,p.y,p.w+6,11,3,INK);R(p.x,p.y+1,p.w,6,OURO);R(p.x,p.y+1,p.w,2,'#fff2b0');for(let x=p.x+4;x<p.x+p.w-12;x+=22)poly(INK,x,p.y+7,x+8,p.y+2,x+13,p.y+2,x+5,p.y+7);
          for(let x=p.x+8;x<p.x+p.w-20;x+=36){const f2=Math.sin(T*.08+x)*3;poly(Math.floor(x/36)%2?ROSA:TUR,x,p.y+11,x+24,p.y+11,x+12+f2,p.y+26)}}}
      for(const w of s.solidos){if(!vis(w.x))continue;
        if(w.tipo==='torre'){for(const px of[w.x+2,w.x+w.w-6]){R(px,w.y,4,w.h,'#8d86a8');R(px,w.y,1.4,w.h,'#d9d4e8')}
          for(let y=w.y+4;y<GY-28;y+=28){ln('#6a6388',2,w.x+4,y,w.x+w.w-4,y+24);ln('#6a6388',2,w.x+w.w-4,y,w.x+4,y+24);R(w.x,y+24,w.w,4,'#4a4468')}}
        else{const b=w.y+w.h;ln('#cfc9e6',1.5,w.x+8,-10,w.x+8,Math.max(-10,b-40));ln('#cfc9e6',1.5,w.x+w.w-8,-10,w.x+w.w-8,Math.max(-10,b-40));
          const top=-6;if(b>top){R(w.x,top,w.w,b-top,INK);R(w.x+3,top,w.w-6,b-top-3,'#54486e');for(let y=b-14;y>top;y-=13){R(w.x+3,y,w.w-6,3,'#2e2645');R(w.x+3,y+3,w.w-6,1,'#8f84ad')}
            for(let x=w.x;x<w.x+w.w-4;x+=9)poly(OURO,x,b-6,x+5,b-6,x+2,b)}}}
      // móbiles: eixo, cordas, roldanas
      const rope=(q,px,py)=>{const cx=q.p.x+q.p.w/2;ln('#0d0920',3,px,py,cx,py+2,cx,q.p.y-26);ln('#e8d9a8',1.2,px,py,cx,py+2,cx,q.p.y-26);
        ln('#e8d9a8',1.2,q.p.x+5,q.p.y,cx,q.p.y-26,q.p.x+q.p.w-5,q.p.y);C(cx,py+2,5,INK);C(cx,py+2,3,OURO);c.save();c.translate(cx,py+2);c.rotate(q.p.y*.12);R(-3.5,-.7,7,1.4,INK);c.restore()};
      for(const m of s.mobiles){
        if(m.tipo==='par'){if(!vis(m.pivo,420))continue;const t=(m.d||0)*.16,a=m.a.x0+m.a.p.w/2,b=m.b.x0+m.b.p.w/2;ln(INK,8,a,14+t,b,14-t);ln(ROXO,5,a,14+t,b,14-t);
          ln('#cfc9e6',2,m.pivo,-8,m.pivo,14);poly(OURO,m.pivo-7,8,m.pivo+7,8,m.pivo,20);rope(m.a,a,14+t);rope(m.b,b,14-t)}
        else if(m.tipo==='solo'){if(!vis(m.pivo))continue;const cx=m.a.x0+m.a.p.w/2;R(cx-16,0,32,6,ROXO);rope(m.a,cx,6)}
        else if(m.tipo==='elev'){if(!vis(m.peso.x0,520))continue;const a=m.sobe.x0+m.sobe.p.w/2,b=m.peso.x0+m.peso.p.w/2;ln(INK,7,b,10,a,10);ln('#8d86a8',3,b,10,a,10);rope(m.sobe,a,10);rope(m.peso,b,10)}
        else{if(!vis(m.porta.x,520))continue;const cx=m.prato.x0+m.prato.p.w/2;ln(INK,6,cx,8,m.porta.x+17,8);ln('#8d86a8',2.5,cx,8,m.porta.x+17,8);rope(m.prato,cx,8);C(m.porta.x+17,8,6,INK);C(m.porta.x+17,8,3.5,OURO)}
      }
      for(const q of s.pratos){const p=q.p;if(!vis(p.x))continue;
        RR(p.x-3,p.y-1,p.w+6,11,5,INK);RR(p.x-1,p.y,p.w+2,8,4,q.cor);R(p.x+4,p.y+1,p.w-8,2,'#ffffffaa');
        for(let x=p.x+6;x<p.x+p.w-4;x+=11){poly(q.cor,x-4,p.y+9,x+4,p.y+9,x,p.y+15+Math.sin(T*.15+x)*1.5);C(x,p.y+5,1.4,'#fff')}
      }
      // placar de peso de cada contrapeso: miçangas que acendem
      for(const m of s.mobiles){const q=m.tipo==='elev'?m.peso:m.tipo==='porta'?m.prato:null;if(!q||!vis(q.p.x))continue;
        const cx=q.p.x+q.p.w/2,y=q.p.y+24,n=Math.min(m.tipo==='porta'?q.peso:q.n,m.need);
        RR(cx-m.need*7-4,y-8,m.need*14+8,16,8,INK);for(let i=0;i<m.need;i++){const bx=cx-(m.need-1)*7+i*14;C(bx,y,5,i<n?OURO:'#4a4068');if(i<n)C(bx-1.5,y-1.5,1.6,'#fff')}}
      // a cabeçona de rei pendurada embaixo do elevador final
      if(s.gigante){const m=s.mobiles.find(m=>m.need===3),x=m.sobe.p.x+42,y=m.sobe.p.y+38;
        if(vis(x,80)){E(x,y+14,26,22,INK);E(x,y+14,23,19,'#c96f4a');E(x-9,y+9,5,6,'#fff');E(x+9,y+9,5,6,'#fff');C(x-9,y+10,2.4,INK);C(x+9,y+10,2.4,INK);
          ln(INK,2,x-10,y+23,x,y+27,x+10,y+23);poly(OURO,x-20,y,x-12,y-8,x-6,y-1,x,y-10,x+6,y-1,x+12,y-8,x+20,y,x,y+3)}}
    },
    drawTop(){
      const s=S(),p=G.P,L=G.L;
      for(const d of s.dicas)if(p.x>d.x0&&p.x<d.x1&&(!d.se||d.se())&&(G.T%320)<250)say(d.t,d.x,d.y);
      // portão da avenida no fim
      const x=L.len-104;if(x<G.cam+G.W+80){
        for(const px of[x-36,x+28]){R(px,GY-110,8,110,INK);R(px+2,GY-108,4,108,OURO)}
        RR(x-46,GY-134,92,28,8,INK);RR(x-43,GY-131,86,22,6,ROXO);txt('AVENIDA',x,GY-120,13,'center',OURO,1);
        for(let k=0;k<7;k++)C(x-39+k*13,GY-136,2.6,((G.T>>3)+k)%2?'#fff':ROSA)}
    },
    drawFront(){
      const c=G.c,W=G.W,T=G.T,cam=G.cam;
      // confete e paetê caindo
      for(let i=0;i<30;i++){const x=((hh(i)*W*1.3-cam*.6+Math.sin(T*.02+i)*14)%(W+20)+W+20)%(W+20)-10,y=(hh(i+7)*H+T*(.4+hh(i+3)*.5))%H;
        c.globalAlpha=.8;R(x-2,y-1,4,2+2*Math.abs(Math.sin(T*.1+i)),[OURO,TUR,ROSA,'#fff'][i%4])}
      c.globalAlpha=1;
      // plumas em primeiro plano, embaixo
      const o=cam*1.2;for(let i=Math.floor(o/230)-1;i*230-o<W+230;i++){const x=i*230-o+hh(i)*90;
        c.save();c.translate(x,H+10);c.rotate(Math.sin(T*.02+i)*.08+(hh(i+1)-.5)*.6);
        for(let f=-2;f<=2;f++){c.save();c.rotate(f*.32);E(0,-24,4.5,24,'#0b0718');E(0,-40,3,6,i%2?'#4a1f66':'#0d5a55');c.restore()}c.restore()}
    }
  });

  /* ---------- cenário: o galpão do barracão (pintado uma vez, o motor guarda em cache) ---------- */
  api.tema(24,{
    pt:['#d9d4e8','#6a2c91','#1b1340','#2b2b33'],
    atmo:['#ffd9a0',.09,'#00000000'],
    cena(){
      const c=G.c,rnd=api.rnd;
      const g=c.createLinearGradient(0,0,0,GY);g.addColorStop(0,'#150f33');g.addColorStop(.6,'#3b2166');g.addColorStop(1,'#2b2b40');R(0,0,1200,GY,g);
      for(let x=0;x<1200;x+=200){poly('#0f0a26',x,0,x+200,0,x+200,44,x+110,12,x,44);poly('#7fe3d8',x+14,36,x+100,9,x+100,20,x+14,48);
        ln('#0f0a26',2,x+44,27,x+44,40);ln('#0f0a26',2,x+72,18,x+72,30);
        c.globalAlpha=.09;poly('#bffaf2',x+14,44,x+100,16,x+190,GY,x+40,GY);c.globalAlpha=1}
      for(let x=0;x<1200;x+=14){c.globalAlpha=.12;R(x,60,5,GY-60,'#000');c.globalAlpha=1}
      R(0,52,1200,5,'#0f0a26');for(let x=0;x<1200;x+=40)ln('#0f0a26',2,x,52,x+20,66,x+40,52);R(0,66,1200,3,'#0f0a26');
      // esculturas inacabadas
      const cabeca=(x,y,s,cor)=>{c.save();c.translate(x,y);c.scale(s,s);E(0,0,46,54,'#0f0a26');E(0,0,43,51,cor);c.save();c.beginPath();c.ellipse(0,0,43,51,0,0,7);c.clip();R(6,-60,50,120,'#e9e4da');for(let i=0;i<30;i++)C(8+rnd()*36,-50+rnd()*100,1.6,'#c9c3b6');c.restore();
        E(-16,-8,9,11,'#fff');E(16,-8,9,11,'#cfc9bd');C(-14,-6,5,'#150f33');poly('#f4c430',-40,-36,-34,-72,-18,-50,0,-78,18,-50,34,-72,40,-36,0,-44);
        for(const a of[-26,0,26])C(a,-48,4,'#00c2b2');ln('#150f33',4,-20,24,0,32,20,22);E(0,8,7,10,'#b0503c');c.restore()};
      cabeca(150,150,1,'#c96f4a');cabeca(840,166,.8,'#7a4fb0');
      RR(400,140,60,70,24,'#d9d4c8');for(let k=0;k<4;k++)RR(398+k*17,82+Math.abs(k-1.5)*14,14,76,7,'#e9e4da');RR(452,150,44,15,7,'#d9d4c8');for(let i=0;i<60;i++){c.globalAlpha=.25;C(402+rnd()*56,100+rnd()*108,1+rnd()*1.5,'#8a8478')}c.globalAlpha=1;
      for(let k=0;k<16;k++){const a=k*.393;E(640+Math.cos(a)*38,140+Math.sin(a)*38,15,15,k%2?'#e8a02c':'#c9761c')}C(640,140,36,'#f4c430');E(626,132,6,8,'#150f33');E(654,132,6,8,'#150f33');poly('#8a2f1a',630,148,650,148,640,160);ln('#150f33',2.5,640,160,628,170);ln('#150f33',2.5,640,160,652,170);R(622,184,36,30,'#c9761c');
      for(const bx of[270,540,720,960,1090]){for(const px of[bx,bx+50])R(px,70,3,GY-70,'#5a5378');for(let y=80;y<GY;y+=38){R(bx-4,y,61,4,'#8a6a4a');ln('#5a5378',1.5,bx+2,y+4,bx+50,y+38);ln('#5a5378',1.5,bx+50,y+4,bx+2,y+38)}}
      poly('#f4f1ea',990,78,1070,74,1066,128,994,132);poly('#00c2b2',998,84,1062,81,1060,122,1000,125);C(1030,102,14,'#f4c430');C(1030,104,8,'#6f6c7a');C(1027,101,1.6,'#150f33');C(1034,101,1.6,'#150f33');
      c.font='11px "Lilita One",sans-serif';c.textAlign='center';c.fillStyle='#150f33';c.fillText('UNIDOS DO SARUÊ',1030,123);
      for(let i=0;i<26;i++){const x=rnd()*1180,h=10+rnd()*18,col=['#e2485f','#00c2b2','#f4c430','#6a2c91','#8d8d94'][(rnd()*5)|0];RR(x,GY-h,13,h,2,col);R(x,GY-h,13,2.5,'#ffffff77');E(x+6,GY-h,6.5,2,'#d9d4e8');R(x+3,GY-h,2.5,7+rnd()*6,'#d9d4e8aa')}
      for(let x=0;x<1200;x+=240){c.strokeStyle='#0f0a26';c.lineWidth=1.4;c.beginPath();c.moveTo(x,56);c.quadraticCurveTo(x+120,100,x+240,56);c.stroke();
        for(let k=1;k<8;k++){const t=k/8,y=56+88*t*(1-t),cor=['#ffe08a','#ff8fb1','#8ffbf0'][k%3];c.globalAlpha=.25;C(x+240*t,y+5,9,cor);c.globalAlpha=1;C(x+240*t,y+4,3,cor)}}
    }
  });

  api.fase({sd:25,th:24,n:'Fase: O barracão',s:'Peso desce: lance filhotes nos pratos para subir e abrir caminho',mec:['contra'],
    seq:['contra:chegada','contra:balanca','contra:elevador','contra:cortina','contra:carnaval','contra:gigante'],
    food:['brigadeiro','coxinha','bolo'],en:'contra_cabeca',noch:1,dif:0,semSaida:1,
    fim:'O carro alegórico saiu torto e com o Edgar de destaque. A avenida termina no mangue, e vem temporal…',
    final:'O Edgar fechou o desfile em cima do carro, com os filhotes de ala das baianas. Nota dez no contrapeso.'});
}});
