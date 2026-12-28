/* Fase 29: Corujão, o último ônibus da noite (um sanfonado que não acaba nunca).
   Mecânica "graf": grafite só no traçado é fantasma; o filhote arremessado passa a tinta e ele vira
   coisa de verdade. Azul: chão firme. Rosa: mola. Amarelo: firme por 10 segundos.
   E o motorista freia: tudo escorrega (finja de morto para grudar no chão). Tudo desenhado em código. */
(window.EDGAR_FASES=window.EDGAR_FASES||[]).push({ordem:29,fn(api){
  const {G,H,GY,R,C,E,RR,poly,ln,txt,say,snd,puff,dust,hurt,hit,clamp,hh,mk,cat,isTouch}=api;
  const S=()=>G.S.graf;
  const COR={azul:'#2ec8ff',rosa:'#ff4fa3',amarelo:'#ffd23f'};
  const DUR=600;

  /* ---------- montagem ---------- */
  function grafite(x,y,w,cor){
    const p={x,y,w,hid:true,oculto:1};G.plats.push(p);
    const s={p,x,y,w,cor,on:0,t:0,esp:0};S().pecas.push(s);return s}
  function divisoria(x,y){const d={x,y,w:30};S().paredes.push(d);G.plats.push({x,y,w:30,oculto:1});return d}
  const comida=(ctx,x,y,n,dx,arco)=>{for(let i=0;i<n;i++)ctx.addF(x+i*dx,y-(arco?Math.sin(i/(n-1||1)*Math.PI)*arco:0))};
  const tampa=(x,y)=>S().tampas.push({x,y});
  const filhote=x=>S().filhotes.push({x,y:GY-14});
  const bicho=(k,x,o)=>G.ens.push(Object.assign({x,x0:x-55,x1:x+55,y:GY-20,w:30,h:20,vx:-.8,alive:1,k,sn:0},o));

  // 1. apresentar: um grafite azul sobre o vão da sanfona
  api.trecho('graf:lousa',ctx=>{
    const x=ctx.x;ctx.gap(x+220,x+520);
    grafite(x+335,196,72,'azul');
    filhote(x+90);
    comida(ctx,x+240,170,3,28,20);comida(ctx,x+345,176,3,22);comida(ctx,x+440,170,3,28,20);
    tampa(x+371,140);
    S().dicas.push({x0:x-60,x1:x+225,x:x+260,y:150,t:isTouch()?'Lance um filhote no desenho!':'X: filhote no desenho!',se:()=>!S().pecas[0].on});
    S().cps.push(x+600);
    return x+660});

  // 2. a roleta do cobrador Zé Roberto e o grafite-mola
  api.trecho('graf:roleta',ctx=>{
    const x=ctx.x;
    bicho('graf_guarda',x+150,{ph:0});
    S().roletas.push({x:x+320,ph:0});
    S().cobrador={x:x+430,t:60,fala:0};
    grafite(x+540,GY-32,56,'rosa');
    divisoria(x+660,62);
    comida(ctx,x+80,GY-14,3,30);comida(ctx,x+568,130,1,0);comida(ctx,x+600,80,2,28);comida(ctx,x+730,150,3,26);
    tampa(x+675,34+30);
    filhote(x+240);
    S().dicas.push({x0:x+470,x1:x+650,x:x+568,y:160,t:'Rosa é mola: pinte e pule em cima!'});
    S().cps.push(x+850);
    return x+910});

  // 3. virar: tinta amarela seca e some. Pinte o próximo de cima do anterior
  api.trecho('graf:pressa',ctx=>{
    const x=ctx.x;ctx.gap(x+170,x+660);
    grafite(x+240,196,62,'amarelo');grafite(x+368,172,62,'amarelo');grafite(x+496,194,62,'amarelo');
    comida(ctx,x+255,174,2,30);comida(ctx,x+383,150,2,30);comida(ctx,x+511,172,2,30);
    tampa(x+399,122);
    G.ens.push({x:x+420,y:120,hx:x+420,hy:120,w:30,h:20,vx:-1,x0:0,x1:0,alive:1,k:'graf_barata',sn:0});
    S().sacolas.push({x:x+760,t:0,y:52,fase:0});
    S().dicas.push({x0:x,x1:x+180,x:x+210,y:150,t:'Amarelo some depois de um tempo. Sem enrolar!'});
    S().cps.push(x+800);
    return x+860});

  // 4. freadas: vão com sanfona que sobe e desce, motorista pisando fundo
  api.trecho('graf:freada',ctx=>{
    const x=ctx.x;ctx.gap(x+200,x+560);
    const m={x:x+278,y:194,by:194,w:66,m:1,mx:1,bx:x+278,amp:0,sp:0,ph:0,oculto:1};G.plats.push(m);S().sanfona.push({p:m,y:190,ph:0});
    grafite(x+420,188,70,'azul');
    S().zonas.push({x0:x-40,x1:x+700,off:0});
    comida(ctx,x+290,160,2,34);comida(ctx,x+430,164,3,22);
    tampa(x+455,132);
    bicho('graf_guarda',x+660,{ph:90});
    S().sacolas.push({x:x+120,t:0,y:52,fase:0});
    filhote(x+90);
    S().cps.push(x+720);
    return x+780});

  // 5. concluir: o paredão pintado até o ponto final, as três tintas juntas
  api.trecho('graf:mural',ctx=>{
    const x=ctx.x;ctx.gap(x+180,x+550);
    grafite(x+240,192,62,'azul');grafite(x+362,170,58,'amarelo');grafite(x+470,192,60,'rosa');
    divisoria(x+606,56);
    S().zonas.push({x0:x+60,x1:x+330,off:140});
    G.ens.push({x:x+330,y:112,hx:x+330,hy:112,w:30,h:20,vx:-1,x0:0,x1:0,alive:1,k:'graf_barata',sn:0});
    comida(ctx,x+255,170,2,30);comida(ctx,x+376,148,2,30);comida(ctx,x+500,110,1,0);comida(ctx,x+530,76,2,26);
    tampa(x+621,30+34);
    filhote(x+110);
    S().motorista={x:x+790,fala:0,t:0};
    S().dicas.push({x0:x+40,x1:x+200,x:x+230,y:140,t:'Último mural: azul, amarelo e a mola!'});
    return x+720});

  /* ---------- bichos ---------- */
  api.inimigo('graf_guarda',{
    skin(e){const c=G.c,ab=e.ab||0;
      if(ab){ln('#c9c9d0',2,0,-10,0,9);ln('#c9c9d0',2,0,9,-5,9);
        c.fillStyle='#120a1c';c.beginPath();c.moveTo(-24,-4);c.quadraticCurveTo(0,-30,24,-4);c.quadraticCurveTo(16,-9,8,-4);c.quadraticCurveTo(0,-9,-8,-4);c.quadraticCurveTo(-16,-9,-24,-4);c.fill();
        c.fillStyle='#7a2fb0';c.beginPath();c.moveTo(-21,-6);c.quadraticCurveTo(0,-27,21,-6);c.quadraticCurveTo(0,-13,-21,-6);c.fill();
        E(-6,-12,3,3.4,'#fff');E(6,-12,3,3.4,'#fff');C(-5,-11.5,1.6,'#111');C(7,-11.5,1.6,'#111')}
      else{ln('#c9c9d0',1.6,-3,6,-6,11);ln('#c9c9d0',1.6,3,6,6,11);
        poly('#120a1c',-9,7,0,-18,9,7);poly('#7a2fb0',-6,5,0,-14,6,5);ln('#4a1a70',1,0,-13,-2,5);ln('#4a1a70',1,0,-13,3,5);ln('#c9c9d0',1.6,0,-17,0,-22);c.strokeStyle='#ffb347';c.lineWidth=2.4;c.beginPath();c.arc(3,-22,3,Math.PI,0);c.stroke();
        C(-1,-3,2.4,'#fff');C(4,-3,2.4,'#fff');C(-.4,-2.7,1.2,'#111');C(4.6,-2.7,1.2,'#111');ln('#111',1,-3,-6.5,2,-5);ln('#111',1,6,-6.5,3,-5)}},
    step(e,p){
      const q=(G.T+e.ph)%260;e.ab=q>=170?1:0;
      if(!e.ab){e.y=GY-20;if(q>=140)e.x+=Math.sin(G.T)*.6;return false}
      e.y=GY-30;
      if(hit(p,e)){
        if(p.sc>0){e.alive=0;puff(e.x+15,e.y,'#9bff6a',12)}
        else if(p.vy>0&&p.oy+p.h<=e.y+8){p.vy=-10.5;p.bn=1;p.dj=0;snd(400,.18,'sine',.06,1100);puff(e.x+15,e.y,'#c99aff',8)}
        else hurt()}
      return true}});
  api.inimigo('graf_barata',{
    skin(e){const f=Math.sin(G.T*.8)*4;
      E(-3,-6,9,3+Math.abs(f)*.6,'#ffd9a077');E(2,-6,8,3+Math.abs(Math.cos(G.T*.8))*2.4,'#ffd9a077');
      E(0,1,12,7,'#2a1208');E(-1,1,10,5.5,'#8a4a1c');ln('#4a2408',1,-9,1,6,0);C(9,0,4.6,'#2a1208');C(9,0,3.4,'#5a2c10');C(11,-1.6,1.8,'#fff');C(11.4,-1.6,1,'#111');
      ln('#2a1208',1,10,-3,17,-11);ln('#2a1208',1,9,-4,11,-13);for(const l of[-5,0,5])ln('#2a1208',1.2,l,6,l+f*.4-2,11)},
    step(e,p){
      const d=p.x+14-(e.x+15);
      if(Math.abs(d)<150){e.hx+=Math.sign(d)*.5;e.hy+=clamp(p.y-e.hy,-.45,.45)}else e.hy+=clamp(120-e.hy,-.5,.5);
      e.x=e.hx+Math.sin(G.T*.05)*18;e.y=e.hy+Math.sin(G.T*.11)*14;e.vx=d>0?1:-1;
      if(hit(p,e)){
        if(p.sc>0||(p.vy>0&&p.oy+p.h<=e.y+11)){e.alive=0;p.vy=-8.5;p.dj=0;G.score+=50;snd(320,.15,'square',.05,120);puff(e.x+15,e.y+10,'#c98a4a',14,5)}
        else if(p.pd){e.hx+=d>0?-40:40}
        else hurt()}
      return true}});
  api.tiro('graf_moeda',()=>{const c=G.c;E(0,0,7,7,'#3a2408');E(0,0,5.6,5.6,'#ffc933');E(0,0,3.4,3.4,'#ffe78a');ln('#8a5a08',1.4,-1.5,-2.5,-1.5,2.5);ln('#8a5a08',1.4,-1.5,-2.5,2,-.8)});

  /* ---------- tinta ---------- */
  function pinta(s){
    const novo=!s.on;s.on=1;s.p.hid=false;s.t=s.cor==='amarelo'?DUR:0;s.esp=20;
    puff(s.x+s.w/2,s.y+4,COR[s.cor],22,6);snd(900,.18,'sawtooth',.03,300);snd(1400,.1,'triangle',.05,2000);
    if(novo)G.score+=50;
  }
  const precisa=s=>!s.on||(s.cor==='amarelo'&&s.t<150);

  /* ---------- fundo: a cidade passando e o ônibus por dentro (cada camada desenhada uma vez) ---------- */
  let cidCn=null,busCn=null;
  function cidade(){return mk(600,190,1.5,()=>{
    const c=G.c,g=c.createLinearGradient(0,0,0,190);g.addColorStop(0,'#0b1026');g.addColorStop(1,'#2a4670');R(0,0,600,190,g);
    for(let i=0;i<11;i++){const x=i*55,h=50+hh(i)*80;R(x+2,190-h,48,h,'#131b38');for(let y=198-h;y<165;y+=11)for(let k=8;k<46;k+=11)if(hh(x+y+k)<.25)R(x+k,y,4,5,hh(k+y)<.5?'#ffb347':'#9fd0ff')}
    for(let i=0;i<4;i++){const x=i*150+40;R(x,70,4,120,'#05060f');R(x-12,70,18,4,'#05060f');C(x-11,77,5,'#ffcf7a');c.globalAlpha=.18;poly('#ffcf7a',x-11,78,x-46,190,x+24,190);c.globalAlpha=1}
    for(let i=0;i<3;i++){const x=i*200+90;RR(x,128,66,26,3,['#a32a3a','#1f6a5a','#6a3a8a'][i]);c.font='11px "Lilita One",sans-serif';c.textAlign='center';c.fillStyle='#ffe9a8';c.fillText(['PASTEL 24H','BORRACHARIA','FORRÓ'][i],x+33,145)}
  })}
  function onibus(){return mk(400,GY,1.5,()=>{
    const c=G.c;R(0,0,400,GY,'#2d2a32');
    R(0,0,400,44,'#1d1b24');R(0,42,400,3,'#55506a');
    for(let x=10;x<400;x+=100){RR(x,30,56,8,3,'#fff0c0');R(x+2,31,52,2,'#fff')}
    R(0,150,400,GY-150,'#3a5a78');for(let x=0;x<400;x+=25)R(x,152,1,GY-152,'#2a4460');R(0,146,400,6,'#c9c9d0');R(0,146,400,1.6,'#fff');
    // janelas: buracos na lataria
    for(let x=12;x<400;x+=100){RR(x-4,52,84,86,12,'#14121a');c.globalCompositeOperation='destination-out';RR(x,56,76,78,9,'#000');c.globalCompositeOperation='source-over';
      c.globalAlpha=.1;poly('#fff',x+8,56,x+26,56,x+4,134,x,134,x,100);c.globalAlpha=1;R(x,78,76,2,'#14121a')}
    // passageiros dormindo nos bancos, em silhueta
    for(let i=0;i<4;i++){const x=i*100+50;
      RR(x-30,168,44,52,9,'#1f2a48');RR(x-28,170,40,6,3,'#33467a');R(x-24,216,4,16,'#14121a');R(x+4,216,4,16,'#14121a');
      if(i%3!==2){const col='#17131f';C(x-6+i%2*5,158,11,col);RR(x-22,166,32,30,10,col);if(i===1){RR(x-18,143,22,9,4,col)}else if(i===3){C(x+3,147,7,col)}ln('#5a5570',1.2,x-8+i%2*5,159,x-2+i%2*5,159)}}
    // pichações e cartaz
    c.lineWidth=2;c.strokeStyle='#ff4fa355';c.beginPath();c.moveTo(96,160);c.bezierCurveTo(110,140,118,186,132,162);c.bezierCurveTo(142,146,150,182,166,158);c.stroke();
    RR(292,156,62,30,2,'#f2e8d0');c.font='9px "Lilita One",sans-serif';c.textAlign='center';c.fillStyle='#a32a3a';c.fillText('COMPRO OURO',323,168);c.fillStyle='#222';c.fillText('e saudade',323,179);
  })}
  function ciclo(z){const q=(G.T+z.off)%300;return{q,aviso:q>=150&&q<240,age:q>=240&&q<292,dir:((G.T+z.off)/300|0)%2?-1:1}}
  const zonaDe=pc=>S().zonas.find(z=>pc>z.x0&&pc<z.x1);

  api.mecanica('graf',{
    reset(){G.S.graf={pecas:[],paredes:[],roletas:[],sacolas:[],sanfona:[],zonas:[],dicas:[],cps:[],tampas:[],filhotes:[],cobrador:null,motorista:null,incl:0}},
    build(){
      const s=S();G.cps.length=0;for(const x of s.cps)G.cps.push({x,hit:0});
      G.letters.length=0;s.tampas.forEach((t,i)=>G.letters.push({x:t.x,y:t.y,ch:'EDGAR'[i],got:0,p:{}}));
      G.babies.length=0;s.filhotes.forEach((f,i)=>G.babies.push({x:f.x,y:f.y,got:0,b:i,p:{}}));
    },
    step(){
      const s=S(),p=G.P,T=G.T,pc=p.x+14;
      // freadas e arrancadas
      const z=zonaDe(pc);let empurra=0;
      if(z){const k=ciclo(z);
        if(k.q===150){snd(880,.12,'square',.05);setTimeout(()=>snd(880,.12,'square',.05),170)}
        if(k.q===240){G.shake=6;snd(k.dir>0?1900:90,.6,'sawtooth',.05,k.dir>0?700:180)}
        if(k.age){empurra=k.dir*2.1*(p.pd&&p.on?.08:1);p.x+=empurra;if(p.on&&!p.pd&&T%5===0)dust(pc,p.y+p.h,2);
          for(const e of G.ens)if(e.alive&&e.k!=='graf_barata'&&e.x>z.x0&&e.x<z.x1)e.x=clamp(e.x+k.dir*1.2,e.x0,e.x1)}
      }
      s.incl+=((empurra?Math.sign(empurra):0)-s.incl)*.08;
      // sanfona
      for(const m of s.sanfona){m.p.by=m.y+Math.sin(T*.035+m.ph)*14}
      // tinta amarela secando
      for(const a of s.pecas){if(a.esp>0)a.esp--;if(a.cor==='amarelo'&&a.on){a.t--;if(a.t===150)snd(500,.15,'square',.04,350);if(a.t<=0){a.on=0;a.p.hid=true;puff(a.x+a.w/2,a.y+4,'#ffd23f',12);snd(300,.2,'triangle',.05,120)}}
        if(a.cor==='rosa'&&a.on&&p.on&&p.lp===a.p){p.vy=-12;p.on=0;p.co=0;p.bn=1;p.dj=0;p.sq=1.4;a.esp=16;snd(260,.25,'sine',.08,900);puff(pc,a.y,'#ff4fa3',12,5)}}
      // divisórias
      for(const w of s.paredes)if(p.x+p.w>w.x&&p.x<w.x+w.w&&p.y+p.h>w.y+5){
        if(p.ox+14<w.x+w.w/2)p.x=w.x-p.w;else p.x=w.x+w.w;p.vx=0}
      // roletas: braço deitado = pega; levantado = passa
      for(const r of s.roletas){const q=(T+r.ph)%160;r.fechada=q<90;
        if(q===90&&Math.abs(r.x-pc)<300)snd(1200,.05,'square',.03,900);
        if(q===0&&Math.abs(r.x-pc)<300)snd(200,.08,'square',.05,120);
        if(r.fechada&&p.x+p.w>r.x-4&&p.x<r.x+22&&p.y+p.h>GY-30){hurt();p.x=p.ox+14<r.x+9?r.x-p.w-6:r.x+26;p.vx=0}}
      // o cobrador Zé Roberto joga moeda
      const cb=s.cobrador;
      if(cb){if(cb.fala>0)cb.fala--;const d=pc-cb.x;
        if(Math.abs(d)<290&&d<90&&--cb.t<=0){cb.t=130;const tt=56;G.shots.push({x:cb.x,y:GY-62,vx:d/tt,vy:-1.8,g:.1,r:6,k:'graf_moeda',life:220,a:0});snd(1500,.07,'square',.04,2200);if(!cb.fala&&T%3===0)cb.fala=90}}
      // sacolas caindo do bagageiro
      for(const b of s.sacolas){
        if(b.fase===0){if(Math.abs(pc-b.x)<80){b.fase=1;b.t=40;snd(300,.1,'square',.03,500)}}
        else if(b.fase===1){if(--b.t<=0){b.fase=2;b.v=0}}
        else if(b.fase===2){b.v+=.28;b.y+=b.v;if(hit(p,{x:b.x-12,y:b.y,w:24,h:22}))hurt();if(b.y>=GY-20){b.y=GY-20;b.fase=3;b.t=200;G.shake=4;snd(90,.2,'square',.07,50);for(let i=0;i<8;i++)G.foods.push({x:b.x-36+i*10,y:GY-12,t:'manga',b:i})}}
        else if(--b.t<=0){b.fase=0;b.y=52}}
      // nunca ficar sem filhote perto de um desenho apagado
      if(T%90===0&&G.kids-G.tosses.length<=0&&s.pecas.some(a=>precisa(a)&&Math.abs(a.x-pc)<360)&&!G.babies.some(q=>!q.got&&Math.abs(q.x-p.x)<360)){
        const piso=G.plats.filter(q=>q.g&&q.x<pc+60).pop();
        if(piso){G.babies.push({x:clamp(p.x-40,piso.x+14,piso.x+piso.w-14),y:GY-14,got:0,b:G.babies.length,p:{}});G.banner={t:90,a:'Um filhote apareceu!',b:'Ele quer ajudar a pintar'}}}
      // o motor do ônibus e um lo-fi de madrugada
      if(G.mode==='play'){if(T%24===0)snd(52+(T/24%2)*4,.4,'sawtooth',.014,48);
        if(T%18===0){const m=[220,0,330,0,262,0,392,330,196,0,294,0,247,0,370,294][(T/18|0)%16];if(m)snd(m,.3,'triangle',.022)}}
    },
    onToss(o){
      const s=S(),p=G.P;
      if(o.t===1){                                                     // mira assistida: o próximo desenho à frente
        let alvo=null,perto=335;
        for(const a of s.pecas){const d=(a.x+a.w/2-o.x)*p.face;if(precisa(a)&&d>10&&d<perto){perto=d;alvo=a}}
        if(alvo){const dx=alvo.x+alvo.w/2-o.x,tt=Math.max(18,Math.abs(dx)/6);o.vx=dx/tt;o.g=.22;o.vy=(alvo.y+4-o.y)/tt-.11*(tt+1);o.alvo=alvo}
      }
      for(const a of s.pecas)if((!o.alvo||o.alvo===a)&&precisa(a)&&o.x>a.x-8&&o.x<a.x+a.w+8&&o.y>a.y-14&&o.y<a.y+20&&(!o.alvo||Math.abs(o.x-a.x-a.w/2)<16)){pinta(a);o.st=3;o.t=0;break}
      if(!o.st&&o.t%3===0)puff(o.x,o.y,o.alvo?COR[o.alvo.cor]:'#fff',1,1);
      return false},
    drawBack(){
      const c=G.c,W=G.W,T=G.T,s=S();
      if(!cidCn)cidCn=cidade();if(!busCn)busCn=onibus();
      const o=((T*2.4+G.cam*.2)%600+600)%600;for(let x=-o;x<W;x+=600)c.drawImage(cidCn,x,20,600,190);
      // chuva no vidro
      c.strokeStyle='#bfe0ff55';c.lineWidth=1;c.beginPath();for(let i=0;i<36;i++){const x=((hh(i)*W*1.2-T*3)%(W+20)+W+20)%(W+20),y=48+(hh(i+7)*96+T*(2+hh(i)*3))%96;c.moveTo(x,y);c.lineTo(x-5,y+9)}c.stroke();
      const b=((G.cam%400)+400)%400,balanco=Math.sin(T*.09)*1;
      c.save();c.translate(W/2,GY);c.rotate(s.incl*.022);c.translate(-W/2,-GY);
      for(let x=-b-400;x<W+400;x+=400)c.drawImage(busCn,x,balanco-.5,400.6,GY);
      // alças balançando
      for(let i=-1;i*66<W+66;i++){const x=i*66-(G.cam%66),a=Math.sin(T*.05+i*.4)*5+s.incl*16;ln('#c9c9d0',1.4,x,45,x+a,66);c.strokeStyle='#ffb347';c.lineWidth=2.4;c.beginPath();c.arc(x+a,71,5,0,7);c.stroke()}
      c.restore();
    },
    draw(){
      const s=S(),c=G.c,cam=G.cam,W=G.W,T=G.T,vis=(x,m)=>x>cam-(m||200)&&x<cam+W+(m||200);
      // piso de ônibus e os foles da sanfona
      const g=G.plats.filter(p=>p.g);
      for(const p of g){if(p.x+p.w<cam||p.x>cam+W)continue;R(p.x,p.y,p.w,H-p.y,'#232028');R(p.x,p.y,p.w,6,'#6a6478');R(p.x,p.y,p.w,1.6,'#c9c3d8');
        for(let x=Math.ceil(Math.max(p.x,cam-20)/16)*16;x<Math.min(p.x+p.w-6,cam+W+20);x+=16){ln('#4a4558',1.4,x,p.y+9,x+6,p.y+15);ln('#4a4558',1.4,x+8,p.y+22,x+14,p.y+16)}
        for(const ex of[p.x,p.x+p.w-10]){R(ex,p.y,10,H-p.y,'#ffb347');for(let y=p.y+4;y<H;y+=12)poly('#14121a',ex,y,ex+10,y+6,ex+10,y+12,ex,y+6)}}
      for(let i=0;i<g.length-1;i++){const a=g[i].x+g[i].w,b=g[i+1].x;if(b<cam||a>cam+W)continue;
        R(a,GY+4,b-a,H-GY,'#07070d');for(let x=a+((-T*9)%60+60)%60;x<b-22;x+=60)R(x,GY+25,22,4,'#ffd23f88');
        c.strokeStyle='#4a2f5a';c.lineWidth=5;for(let x=a+8;x<b-8;x+=18){c.beginPath();c.moveTo(x,45);c.quadraticCurveTo(x+Math.sin(T*.07)*5,53,x,66);c.stroke()}}
      for(const m of s.sanfona){const p=m.p;RR(p.x-2,p.y,p.w+4,10,3,'#14121a');R(p.x,p.y+1,p.w,4,'#c9c9d0');for(let x=p.x+6;x<p.x+p.w-4;x+=9)ln('#6a6478',2,x,p.y+9,x,p.y+22)}
      // grafites: traçado fantasma ou tinta viva
      for(const a of s.pecas)if(vis(a.x)){const col=COR[a.cor],x=a.x,y=a.y,w=a.w,pisca=a.cor==='amarelo'&&a.on&&a.t<150&&(T>>2)%2;
        c.beginPath();
        if(a.cor==='rosa'){c.moveTo(x,y);c.lineTo(x+w,y);c.lineTo(x+w-6,y+8);c.lineTo(x+w*.66,y+14);c.lineTo(x+w*.8,y+24);c.lineTo(x+w*.2,y+24);c.lineTo(x+w*.34,y+14);c.lineTo(x+6,y+8);c.closePath()}
        else{c.moveTo(x,y);c.lineTo(x+w,y);c.quadraticCurveTo(x+w+6,y+10,x+w-8,y+13);c.lineTo(x+w*.74,y+12);c.quadraticCurveTo(x+w*.7,y+26,x+w*.64,y+12);c.lineTo(x+w*.34,y+13);c.quadraticCurveTo(x+w*.3,y+21,x+w*.24,y+12);c.lineTo(x+6,y+13);c.quadraticCurveTo(x-6,y+8,x,y);c.closePath()}
        if(a.on){c.globalAlpha=pisca?.35:1;c.fillStyle=col;c.fill();c.strokeStyle='#14081a';c.lineWidth=2.4;c.stroke();R(x+3,y+1.5,w-6,2,'#ffffffcc');
          E(x+w*.35,y+7,3,3.4,'#fff');E(x+w*.6,y+7,3,3.4,'#fff');C(x+w*.37,y+7.6,1.5,'#111');C(x+w*.62,y+7.6,1.5,'#111');c.globalAlpha=1;
          if(a.cor==='amarelo'){R(x,y-6,w,3,'#14081a');R(x,y-6,w*a.t/DUR,3,a.t<150?'#ff5a3a':'#ffd23f')}}
        else{c.globalAlpha=.16;c.fillStyle=col;c.fill();c.globalAlpha=1;c.setLineDash([5,4]);c.lineDashOffset=-T*.3;c.strokeStyle=col;c.lineWidth=2;c.stroke();c.setLineDash([]);c.lineDashOffset=0;
          txt(a.cor==='rosa'?'mola':a.cor==='azul'?'chão':'10 s',x+w/2,y-9,9,'center',col,1)}
        if(a.esp>0){c.globalAlpha=a.esp/20;c.strokeStyle='#fff';c.lineWidth=2;c.beginPath();c.arc(x+w/2,y+6,(20-a.esp)*3+8,0,7);c.stroke();c.globalAlpha=1}}
      // divisórias (porta do bagageiro)
      for(const w of s.paredes)if(vis(w.x)){RR(w.x-2,w.y-2,w.w+4,GY-w.y+3,5,'#14121a');R(w.x+1,w.y+1,w.w-2,GY-w.y-2,'#55506a');R(w.x+3,w.y+3,3,GY-w.y-6,'#8d86a8');
        for(let y=w.y+14;y<GY-20;y+=28){C(w.x+w.w/2+2,y,5,'#14121a');C(w.x+w.w/2+2,y,3,'#ffb347')}R(w.x-2,w.y-2,w.w+4,4,'#ffd23f')}
      // cobrador no guichê
      const cb=s.cobrador;if(cb&&vis(cb.x)){RR(cb.x-24,GY-44,48,44,5,'#14121a');R(cb.x-21,GY-41,42,38,'#8a2a3a');for(let k=0;k<3;k++)R(cx0(cb,k),GY-38,8,32,'#a33a4a');R(cb.x-26,GY-47,52,5,'#c9c9d0');
        cat(cb.x,GY-61,1,-1,{sit:1,angry:1});poly('#1f2a48',cb.x-22,GY-74,cb.x-6,GY-77,cb.x-9,GY-84,cb.x-20,GY-82);R(cb.x-26,GY-75,12,3,'#1f2a48');txt('TARIFA: 1 COXINHA',cb.x,GY-20,7,'center','#ffd23f',1);
        if(cb.fala>0)say('Sem pagar não passa!',cb.x,GY-92)}
      for(const r of s.roletas)if(vis(r.x)){const x=r.x+9;R(x-4,GY-34,8,34,'#14121a');R(x-2,GY-32,4,32,'#c9c9d0');const a=r.fechada?0:1,q=(T+r.ph)%160,an=a?-1.35:(q>72&&(T>>2)%2?-.12:0);
        c.save();c.translate(x,GY-24);for(const d of[-1,1]){c.save();c.scale(d,1);c.rotate(an);RR(-1,-4,18,7,3,'#14121a');RR(1,-3,15,5,2,r.fechada?'#ff4d6d':'#3ec46d');c.restore()}C(0,0,5,'#c9c9d0');c.restore()}
      for(const b of s.sacolas)if(vis(b.x)&&b.fase>0){const x=b.x+(b.fase===1?Math.sin(T*1.3)*3:0),y=b.y;
        if(b.fase===1&&(T>>2)%2)txt('!',b.x,y+36,18,'center','#ff4d6d',1);
        if(b.fase<3){c.strokeStyle='#e8e0d0';c.lineWidth=2.4;c.beginPath();c.arc(x,y+4,7,Math.PI,0);c.stroke();poly('#14121a',x-14,y+3,x+14,y+3,x+11,y+22,x-11,y+22);poly('#e8e0d0',x-12,y+5,x+12,y+5,x+9,y+20,x-9,y+20);C(x-4,y+3,5,'#ffb347');C(x+5,y+4,4,'#3ec46d');txt('feira',x,y+13,8,'center','#a32a3a',1)}
        else poly('#e8e0d0',x-15,GY,x-9,GY-7,x+2,GY-3,x+13,GY-8,x+16,GY)}
      // motorista: o Saruê Invejoso
      const mo=s.motorista;if(mo&&vis(mo.x,320)){const x=mo.x,y=GY-30;
        RR(x-22,y-4,36,34,8,'#1f2a48');E(x-2,y-2,15,15,'#14101c');E(x-2,y-2,13,13,'#6a5a72');
        E(x-6,y-24,13,11,'#14101c');E(x-6,y-24,11.4,9.4,'#e8d8e8');poly('#e8d8e8',x-12,y-30,x-27,y-21,x-12,y-18);C(x-27,y-21,2.4,'#c0567a');
        for(const [ex,ey] of[[x-1,y-34],[x-12,y-35]]){E(ex,ey,4,5,'#14101c');E(ex,ey,2,3,'#c0567a')}
        C(x-13,y-26,2.2,'#111');C(x-13.6,y-26.6,.7,'#ff5a5a');ln('#111',1.6,x-18,y-31,x-9,y-28);ln('#3a1020',1.2,x-20,y-19,x-14,y-17);
        poly('#2a3a68',x-15,y-33,x+3,y-33,x+1,y-40,x-11,y-40);R(x-20,y-34,10,3,'#2a3a68');
        c.strokeStyle='#14101c';c.lineWidth=4;c.beginPath();c.ellipse(x-24,y+2,8,17,-.25,0,7);c.stroke();ln('#6a5a72',5,x-6,y-4,x-22,y-8);
        const d=G.P.x-mo.x;if(d>-420&&d<0&&(T%260)<130)say(['Ninguém desce!','Eu freio quando EU quiser!','Esse ônibus é MEU!'][(T/260|0)%3],x-30,y-46)}
    },
    drawTop(){const s=S(),p=G.P;for(const d of s.dicas)if(p.x>d.x0&&p.x<d.x1&&(!d.se||d.se())&&(G.T%320)<240)say(d.t,d.x,d.y)},
    drawFront(){
      const c=G.c,W=G.W,T=G.T,s=S(),z=zonaDe(G.P.x+14);
      // barras de apoio na frente
      const o=G.cam*1.35;for(let i=Math.floor(o/310)-1;i*310-o<W+20;i++){const x=i*310-o+150;c.globalAlpha=.26;R(x,0,6,H,'#14101c');R(x+1,0,2,H,'#ffd23f');c.globalAlpha=1}
      if(z){const k=ciclo(z);
        if(k.aviso||k.age){RR(W/2-74,56,148,24,6,'#0b0a10');const on=k.age||(T>>2)%2;
          txt(k.dir>0?'FREADA  >>>':'<<<  ARRANCADA',W/2,68,14,'center',on?'#ff5a3a':'#6a2a20',1);
          if(k.aviso&&!G.banner&&G.P.x>z.x0)txt('finja de morto para grudar no chão',W/2,88,11,'center','#ffd27a',1)}}
    }
  });
  function cx0(cb,k){return cb.x-17+k*13}

  api.tema(28,{
    pt:['#c9c3d8','#55506a','#232028','#3a3648'],
    atmo:['#ffb347',.05,'#00000000'],
    cena(){R(0,0,1200,GY,'#10131f')}
  });

  api.fase({
    sd:29,th:28,dif:3,noch:1,mec:['graf'],
    n:'Fase 29: O corujão',s:'O último ônibus da noite, e o que se pinta aqui vira de verdade',
    seq:['graf:lousa','graf:roleta','graf:pressa','graf:freada','graf:mural'],
    food:['coxinha','paodequeijo','queijo'],en:'graf_guarda',saida:'PONTO FINAL',saidaX:100,
    fim:'O corujão parou em frente a um parque apagado. A roda-gigante rangeu sozinha, e o trem-fantasma acendeu os faróis…',
    final:'O Edgar puxou a cordinha, deu boa noite para quem dormia e desceu no ponto final.'
  });
}});
