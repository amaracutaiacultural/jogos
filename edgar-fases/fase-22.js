/* Fase 22: A feira na xepa.
   Mecânica "balanco": o rabo agarra sozinho ganchos pendurados (no ar, sem segurar baixo);
   esquerda/direita embalam, pular solta. Depois de solto, o rabo-hélice continua valendo.
   Arte toda desenhada em código. Só usa a interface de edgar.html (ver contrato.md). */
(window.EDGAR_FASES=window.EDGAR_FASES||[]).push({ordem:22,fn(api){
  const {G,H,GY,R,C,E,RR,poly,ln,txt,say,snd,puff,dust,hurt,hit,clamp,hh,isTouch}=api;
  const INK='#2a1620',TEAL='#2e7d6b',YEL='#ffd23f',RED='#d7263d',CREAM='#fff1d6';
  const S=()=>G.S.balanco;
  const later=(ms,f)=>setTimeout(f,ms);

  /* ---------- peças ---------- */
  function gancho(o){const h=Object.assign({x:0,y:72,L:78,tipo:'gancho',x1:null,th:0,om:0,t:0,cd:0,quebrado:0},o);h.x0=h.x;S().ganchos.push(h);return h}
  const ponta=h=>({x:h.x+Math.sin(h.th)*h.L,y:h.y+Math.cos(h.th)*h.L});
  const comida=(ctx,x,y,n,dx,arco)=>{for(let i=0;i<n;i++)ctx.addF(x+i*dx,y-(arco?Math.sin(i/(n-1||1)*Math.PI)*arco:0))};
  const tampa=(x,y)=>S().tampas.push({x,y});
  const dica=(x0,x1,x,y,t)=>S().dicas.push({x0,x1,x,y,t});
  const urubu=(x,by,amp,ph)=>G.ens.push({x,by,y:by,w:30,h:18,vx:0,x0:x-70,x1:x+70,alive:1,k:'balanco_urubu',sn:0,ph:ph||0,dir:1,amp:amp||28});
  const siri=(x0,x1)=>G.ens.push({x:x0,x0,x1,y:GY-20,w:30,h:20,vx:1.1,alive:1,k:'balanco_siri',sn:0});

  function solta(h){const s=S();s.preso=null;h.cd=34;s.voo=1;s.vt=0}
  function quebra(h){
    const s=S(),p=G.P;if(s.preso===h){solta(h);p.vx=h.om*h.L*Math.cos(h.th);p.vy=1;p.dj=0}
    h.quebrado=170;const q=ponta(h);puff(q.x,q.y,YEL,14,5);puff(q.x,q.y,'#7a5a2a',6,3);snd(160,.2,'sawtooth',.07,60);
  }

  /* ---------- trechos ---------- */
  // apresenta: um gancho só, com palha embaixo do começo do vão
  api.trecho('feira:apresenta',ctx=>{
    const x=ctx.x;ctx.gap(x+150,x+440);
    const palha={x:x+150,y:250,w:90,oculto:1,palha:1};G.plats.push(palha);S().palhas.push(palha);
    gancho({x:x+235});
    comida(ctx,x+205,140,3,30);comida(ctx,x+340,110,4,26,26);
    ctx.addB(x+80,GY-12);tampa(x+350,104);
    dica(x-120,x+156,x+100,104,'Pule até o cacho: o rabo agarra sozinho!');
    S().cps.push(x+30);
    return x+620});
  // cadeia: três ganchos em sequência
  api.trecho('feira:cadeia',ctx=>{
    const x=ctx.x;ctx.gap(x+140,x+700);
    gancho({x:x+220});gancho({x:x+392});gancho({x:x+564});
    comida(ctx,x+285,112,3,24,16);comida(ctx,x+457,112,3,24,16);comida(ctx,x+625,120,3,24,12);
    tampa(x+480,100);
    dica(x-60,x+146,x+120,104,isTouch()?'Embale com as setas e toque em pular para soltar':'Embale com as setas e pule para soltar');
    S().cps.push(x+30);
    return x+800});
  // penca podre: o cacho não aguenta muito tempo
  api.trecho('feira:penca',ctx=>{
    const x=ctx.x;ctx.gap(x+120,x+640);
    gancho({x:x+200,tipo:'penca'});
    G.plats.push({x:x+346,y:196,w:62,caixa:1});
    gancho({x:x+488,tipo:'penca'});
    urubu(x+390,104,26,1);
    comida(ctx,x+356,170,3,20);comida(ctx,x+540,122,4,24,18);
    ctx.addB(x+60,GY-12);tampa(x+376,142);
    dica(x-60,x+126,x+90,104,'Cacho passado arrebenta: não demore!');
    S().cps.push(x+30);
    return x+740});
  // roldana: o gancho corre no arame
  api.trecho('feira:roldana',ctx=>{
    const x=ctx.x;ctx.gap(x+120,x+830);
    gancho({x:x+205,x1:x+490,tipo:'roldana'});
    gancho({x:x+662});
    urubu(x+570,82,16,3);
    comida(ctx,x+240,186,8,34);comida(ctx,x+690,126,3,26,12);
    tampa(x+350,150);
    dica(x-60,x+126,x+100,104,'A roldana leva você pelo arame');
    S().cps.push(x+30);
    return x+930});
  // final: a turma da limpeza lava a rua, e o carro-pipa não para
  api.trecho('feira:limpeza',ctx=>{
    const x=ctx.x;ctx.gap(x+300,x+590);ctx.gap(x+860,x+1180);
    S().carro={x:x-230,x0:x+40,fim:x+1400,v:1.25,on:0};
    gancho({x:x+385});gancho({x:x+945});gancho({x:x+1100,tipo:'penca'});
    siri(x+170,x+260);siri(x+660,x+760);
    comida(ctx,x+430,120,4,24,16);comida(ctx,x+640,200,4,30);comida(ctx,x+990,116,3,24,14);
    ctx.addB(x+620,GY-12);tampa(x+1022,106);
    S().cps.push(x+30);
    return x+1330});

  /* ---------- bichos ---------- */
  function garra(x,y,s){C(x,y,4.8,INK);C(x,y,3.6,'#f2744a');poly(CREAM,x,y,x+s*5,y-4+Math.sin(G.T*.25)*2,x+s*5,y+1)}
  api.inimigo('balanco_siri',{skin(e,w){
    const k=Math.sin(G.T*.4)*2.4;
    for(const s of[-1,1]){for(let i=0;i<3;i++)ln(INK,2.2,s*7,2,s*(13+i*2),5+i*1.5+(i%2?k:-k)*.5,s*(15+i*2),10);
      ln(INK,3.4,s*9,-2,s*15,-8);ln('#e8603c',2,s*9,-2,s*15,-8);garra(s*17,-10,s)}
    E(0,1,13,9,INK);E(0,1,11.6,7.6,'#e8603c');E(0,4,8,3.4,'#f7a35c');R(-7,-3,14,1.4,'#ffb07a');
    for(const s of[-1,1]){ln(INK,2,s*3,-5,s*4,-11);C(s*4,-12,2.8,CREAM);C(s*4+.8,-12,1.3,INK)}
    ln(INK,1.2,-3,3,0,1.6,3,3)}});
  api.inimigo('balanco_urubu',{
    skin(e){const f=Math.sin(G.T*.22+e.ph)*9;
      poly(INK,-4,-2,-24,-8-f,-20,-2-f*.6,-25,0-f*.4,-18,1,-6,4);poly(INK,2,-2,20,-10-f,17,-3-f*.6,23,-2-f*.4,14,2,4,4);
      E(0,2,10,7,INK);E(0,3,7,4,'#4a3a48');
      C(10,-3,5.6,INK);C(10,-3,4.4,'#c9a7a0');poly('#e8b23a',13,-4,20,-1,14,0);C(11,-4,1.4,INK);ln(INK,1,8,-7,13,-6);
      for(const s of[-3,3])ln('#e8b23a',1.2,s,8,s,12)},
    step(e,p){
      if(e.sn>0){e.sn--}else{e.x+=e.dir*.7;if(e.x>e.x1||e.x<e.x0)e.dir*=-1}
      e.y=e.by+Math.sin(G.T*.035+e.ph)*e.amp;
      if(hit(p,e)){
        if(p.vy>1&&p.oy+p.h<=e.y+9&&!S().preso){e.alive=0;p.vy=-8;p.dj=0;G.score+=50;puff(e.x+15,e.y+8,'#4a3a48',12);snd(320,.15,'square',.05,120)}
        else hurt()}
      return true}});

  /* ---------- ganchos da mecânica ---------- */
  api.mecanica('balanco',{
    reset(){G.S.balanco={ganchos:[],dicas:[],cps:[],tampas:[],palhas:[],preso:null,voo:0,vt:0,carro:null}},
    build(){
      const s=S(),cps=G.cps,lt=G.letters;
      cps.length=0;for(const x of s.cps)cps.push({x,hit:0});
      lt.length=0;s.tampas.forEach((t,i)=>lt.push({x:t.x,y:t.y,ch:'EDGAR'[i],got:0,p:{}}));
      const k=s.carro;if(k&&G.cp>=k.x0-40){k.x=G.cp-260}
    },
    onButton(b){
      const s=S(),h=s.preso,p=G.P;if(b!=='j'||!h)return false;
      const v=h.om*h.L;
      let vx=v*Math.cos(h.th)*1.2,vy=-Math.abs(v*Math.sin(h.th))*.7-6;
      if(vx>0.3)vx=Math.max(vx,3.4);else if(vx<-.3)vx=Math.min(vx,-3.4);else vx=p.face*2.4;
      p.vx=clamp(vx,-6.4,6.4);p.vy=vy;p.dj=0;p.jb=0;p.sq=1.25;solta(h);
      snd(520,.1,'square',.04,980);puff(p.x+14,p.y,CREAM,5,3);
      return true},
    pre(){
      const s=S(),h=s.preso,p=G.P;
      if(!h){
        if(s.voo){ // voo depois de soltar: mantém o embalo
          s.vt++;p.kl=2;
          const ax=(G.K.r?1:0)-(G.K.l?1:0);if(ax){p.vx=clamp(p.vx+ax*.14,-6.4,6.4);p.face=ax}
          if(p.spin>=20){s.voo=0;p.kl=0}else if((p.on&&s.vt>3)||s.vt>90){s.voo=0;p.kl=0}}
        return}
      const ax=(G.K.r?1:0)-(G.K.l?1:0);
      h.om+=-.38/h.L*Math.sin(h.th)+ax*.00155;h.om*=ax?.999:.996;h.th+=h.om;
      if(Math.abs(h.th)>1.2){h.th=clamp(h.th,-1.2,1.2);h.om=0}
      if(ax)p.face=ax;
      if(h.tipo==='roldana'&&h.x<h.x1){h.x=Math.min(h.x1,h.x+2.1);if(G.T%9===0)snd(1300+hh(G.T)*200,.03,'square',.015)}
      const q=ponta(h);p.x=q.x-14;p.y=q.y-1;p.vx=p.vy=0;p.kl=2;p.co=0;p.jb=0;p.on=0;p.pd=0;p.cd=4;
      if(h.tipo==='penca'){h.t++;if(h.t===55)snd(220,.3,'sawtooth',.04,120);if(h.t>110)quebra(h)}
    },
    gravidade(g){return S().preso?0:(S().voo&&G.P.vy<0?.42:g)},
    onHurt(){const s=S();if(s.preso){const h=s.preso;s.preso=null;h.cd=50;G.P.kl=0}s.voo=0;return false},
    step(){
      const s=S(),p=G.P;
      for(const h of s.ganchos){
        if(h.cd>0)h.cd--;
        if(h.quebrado&&--h.quebrado===0){h.t=0;h.th=0;h.om=0;puff(h.x,h.y+h.L,YEL,8,3);snd(700,.1,'triangle',.04,1100)}
        if(s.preso!==h){
          h.om+=-.38/h.L*Math.sin(h.th);h.om*=.97;h.th+=h.om;if(h.tipo==='penca'&&h.t>0&&!h.quebrado)h.t--;
          if(h.tipo==='roldana'&&h.x>h.x0&&!h.cd&&Math.abs(p.x-h.x)>40)h.x=Math.max(h.x0,h.x-3.2);
        }
      }
      // agarrar: só no ar e sem segurar baixo
      if(!s.preso&&!p.on&&!G.K.d&&!p.pd&&G.mode==='play'){
        const cx=p.x+14,cy=p.y+9;
        for(const h of s.ganchos){if(h.cd||h.quebrado)continue;const q=ponta(h);
          if(Math.abs(cx-q.x)<26&&cy>q.y-24&&cy<q.y+30){
            const th=clamp(Math.atan2(cx-h.x,Math.max(20,cy-h.y)),-.9,.9);
            h.th=th;h.om=clamp((p.vx*Math.cos(th)-p.vy*Math.sin(th))/h.L*.75,-.075,.075);
            s.preso=h;s.voo=0;p.vx=p.vy=0;p.dj=0;p.spin=0;
            snd(380,.09,'triangle',.06,760);puff(q.x,q.y,CREAM,5,2);break}}
      }
      for(const z of s.palhas)if(p.on&&p.lp===z&&G.T%8===0&&Math.abs(p.vx)>1)dust(p.x+14,z.y,2);
      // carro-pipa
      const k=s.carro;
      if(k){
        if(!k.on&&p.x>k.x0){k.on=1;G.banner={t:130,a:'Olha a limpeza!',b:'O carro-pipa está lavando a rua: corra!'};snd(230,.5,'sawtooth',.06,180);later(550,()=>snd(230,.5,'sawtooth',.06,180))}
        if(k.on&&k.x<k.fim-200){
          if(p.x-k.x>430)k.x=p.x-430;                      // não fica para trás demais
          k.x+=k.v;
          if(G.T%34===0)snd(90,.2,'sawtooth',.025,70);
          if(p.x<k.x+22&&G.mode==='play'){hurt();p.vx=5;p.vy=-6;k.x=p.x-240;snd(900,.4,'sawtooth',.04,200)}
          if(G.T%3===0)G.parts.push({x:k.x+4,y:GY-18,vx:2+hh(G.T)*3,vy:-1-hh(G.T+3)*2,l:24,c:'#bfe9ff',r:2.2});
        }
      }
      // pregões ao longe
      if(G.T%200===60){const b=[392,330,440][(G.T/200|0)%3];snd(b,.16,'sawtooth',.012,b*1.1);later(190,()=>snd(b*1.26,.28,'sawtooth',.012,b*.9))}
    },
    draw(){
      const s=S(),c=G.c,cam=G.cam,W=G.W,T=G.T,vis=(x,m)=>x>cam-(m||200)&&x<cam+W+(m||200);
      // calçada de paralelepípedo e restos de feira
      for(const p of G.plats){if(!p.g||p.x+p.w<cam||p.x>cam+W)continue;
        const a=Math.max(p.x,cam-30),b=Math.min(p.x+p.w,cam+W+30);
        R(a,p.y,b-a,6,'#7a5560');R(a,p.y,b-a,1.6,'#f2b880');R(a,p.y+6,b-a,32,'#3d2632');
        for(let x=Math.ceil(a/22)*22;x<b-10;x+=22)for(let r=0;r<3;r++){const ox=x+(r%2)*11;if(ox>a&&ox<b-16)E(ox+8,p.y+11+r*11,9,4.6,hh(ox+r)<.5?'#6a4554':'#5b3a49')}
        for(let x=Math.ceil(a/57)*57;x<b-8;x+=57){const k=hh(x);
          if(k<.3){C(x,p.y-3,3.4,'#f28c28');C(x-1,p.y-4,1,CREAM)}else if(k<.55){poly('#6a9a4a',x-8,p.y,x-3,p.y-6,x+1,p.y-2,x+7,p.y-5,x+8,p.y)}else if(k<.7){poly(CREAM,x-6,p.y,x-4,p.y-6,x+5,p.y-5,x+7,p.y)}}
        for(const ex of[p.x,p.x+p.w-8])if(vis(ex,30)){R(ex,p.y,8,H-p.y,'#2a1620');for(let y=p.y+2;y<H;y+=8)R(ex+1,y,6,2,y%16<8?YEL:INK)}
      }
      // caixotes nas plataformas comuns
      for(const p of G.plats){if(p.g||p.oculto||p.hid||p.x+p.w<cam||p.x>cam+W)continue;toldo(p.x,p.y,p.w)}
      // água do peixeiro nos vãos
      const gs=G.plats.filter(p=>p.g);
      for(let i=0;i<gs.length-1;i++){const a=gs[i].x+gs[i].w,b=gs[i+1].x;if(b<cam||a>cam+W)continue;
        R(a,256,b-a,H-256,'#1f5f6a');for(let x=a+((T*.5)%26);x<b-12;x+=26)R(x,258+Math.sin(T*.08+x)*1.5,11,1.6,'#8fd3c8')}
      for(const z of s.palhas)if(vis(z.x)){RR(z.x-4,z.y-4,z.w+8,26,9,INK);RR(z.x-2,z.y-3,z.w+4,24,8,'#d9a441');for(let i=0;i<26;i++){const x=z.x+hh(i)*z.w;ln(i%2?'#ffe08a':'#a8782a',1,x,z.y-2-hh(i+4)*5,x+hh(i+9)*12-6,z.y+9)}}
      // arames e ganchos
      for(const h of s.ganchos){
        const e=h.x1!=null?h.x1:h.x0;if(!(e>cam-140&&h.x0<cam+W+140))continue;
        ln(INK,2.4,h.x0-90,h.y-26,h.x0,h.y);
        if(h.x1!=null){ln(INK,2.4,h.x0,h.y,h.x1,h.y);ln('#c9a26a',1,h.x0,h.y,h.x1,h.y);ln(INK,2.4,h.x1,h.y,h.x1+80,h.y-30);C(h.x1,h.y,3,RED)}
        else ln(INK,2.4,h.x0,h.y,h.x0+90,h.y-26);
        for(let i=1;i<5;i++){const fx=h.x0-90+i*18,fy=h.y-26+i*5.2;poly([RED,YEL,TEAL,CREAM][i%4],fx-5,fy,fx+5,fy+2,fx,fy+11)}
        if(h.tipo==='roldana'){C(h.x,h.y,7,INK);C(h.x,h.y,5,'#c9c9d0');ln(INK,1.4,h.x-4*Math.cos(h.x*.2),h.y-4*Math.sin(h.x*.2),h.x+4*Math.cos(h.x*.2),h.y+4*Math.sin(h.x*.2))}
        else{C(h.x,h.y,5,INK);C(h.x,h.y,3,YEL)}
        if(h.quebrado){ln(INK,2,h.x,h.y,h.x+Math.sin(T*.2)*3,h.y+16);continue}
        const q=ponta(h),treme=h.tipo==='penca'&&h.t>55?Math.sin(T*2)*2:0;
        ln(INK,3.2,h.x,h.y,q.x+treme,q.y-12);ln('#c9a26a',1.4,h.x,h.y,q.x+treme,q.y-12);
        const qx=q.x+treme,qy=q.y;
        if(!s.preso||s.preso!==h){const a=(T%50)/50;c.globalAlpha=(1-a)*.8;c.strokeStyle=CREAM;c.lineWidth=1.6;c.beginPath();c.arc(qx,qy,13+a*11,0,7);c.stroke();c.globalAlpha=1}
        if(h.tipo==='penca')penca(qx,qy-9,h.t>55);
        else if(h.tipo==='roldana'){RR(qx-13,qy-13,26,7,3,INK);RR(qx-11,qy-12,22,4,2,TEAL);ln(INK,3,qx,qy-7,qx,qy,qx+6,qy+4,qx+10,qy-1);ln('#e8e2d6',1.4,qx,qy-7,qx,qy,qx+6,qy+4,qx+10,qy-1)}
        else penca(qx,qy-9,false,1);
      }
      // carro-pipa
      const k=s.carro;
      if(k&&k.on&&vis(k.x,220)){const x=k.x,b=Math.sin(T*.5);
        RR(x-150,GY-66+b,108,46,18,INK);RR(x-147,GY-63+b,102,40,16,TEAL);R(x-138,GY-56+b,84,4,'#6fc3ac');txt('LIMPEZA',x-96,GY-40+b,13,'center',CREAM,1);
        RR(x-44,GY-70+b,46,54,8,INK);RR(x-41,GY-67+b,40,48,6,YEL);RR(x-30,GY-62+b,26,20,4,'#bfe9ff');
        C(x-22,GY-52+b,4,CREAM);C(x-10,GY-52+b,4,CREAM);C(x-21,GY-52+b,2,INK);C(x-9,GY-52+b,2,INK);ln(INK,2.4,x-28,GY-60+b,x-18,GY-56+b);ln(INK,2.4,x-4,GY-60+b,x-14,GY-56+b);
        for(let i=0;i<5;i++)ln(INK,1.6,x-30+i*6,GY-30+b,x-30+i*6,GY-22+b);
        for(const wx of[-134,-108,-20]){C(x+wx,GY-12,12,INK);C(x+wx,GY-12,5,'#8d8d94');ln(INK,1.4,x+wx+Math.cos(T*.2)*5,GY-12+Math.sin(T*.2)*5,x+wx-Math.cos(T*.2)*5,GY-12-Math.sin(T*.2)*5)}
        RR(x-2,GY-22,24,6,3,INK);for(let i=0;i<6;i++){const q=(T*3+i*9)%34;ln('#bfe9ffcc',2,x+20+q,GY-19+q*q*.014*(i%3),x+27+q,GY-18+(q+7)*(q+7)*.014*(i%3))}
        if((T>>3)%2)C(x-20,GY-74+b,3.5,RED)}
      // saída: a kombi da pamonha
      const fx=G.L.len-104;if(vis(fx,120)){RR(fx-52,GY-122,104,122,18,INK);RR(fx-48,GY-118,96,116,15,TEAL);R(fx-48,GY-66,96,6,CREAM);txt('PAMONHA',fx,GY-108,12,'center',YEL,1);C(fx-36,GY-4,9,INK);C(fx+36,GY-4,9,INK)}
    },
    drawTop(){
      const s=S(),h=s.preso,p=G.P,c=G.c;
      if(h){const q=ponta(h),tx=p.x+14-p.face*15,ty=p.y+11;
        c.lineCap='round';for(const [col,w] of[[INK,5],['#e9a9ae',3]]){c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(tx,ty);c.quadraticCurveTo(tx-p.face*8,q.y-16,q.x,q.y-6);c.arc(q.x,q.y-2,4,-Math.PI/2,Math.PI);c.stroke()}
        if(h.tipo==='penca'){const r=Math.max(0,1-h.t/110);RR(q.x-14,h.y+h.L*.3,28,4,2,INK);RR(q.x-13,h.y+h.L*.3+1,26*r,2,1,r<.45?RED:YEL)}
      }
      for(const d of s.dicas)if(p.x>d.x0&&p.x<d.x1&&(G.T%300)<240)say(d.t,d.x,d.y);
    },
    drawFront(){
      const c=G.c,W=G.W,T=G.T,o=G.cam*1.25;
      // primeiro plano: pirâmides de fruta e caixotes bem embaixo
      for(let i=Math.floor(o/390)-1;i*390-o<W+80;i++){const x=i*390-o+120,k=((i%3)+3)%3;c.globalAlpha=.95;
        if(k===0)for(let r=0;r<3;r++)for(let j=0;j<4-r;j++)C(x+j*11+r*5.5-20,H+1-r*9,6.4,'#3a1a26');
        else if(k===1){RR(x-24,H-14,48,18,2,'#3a1a26');for(let j=0;j<4;j++)R(x-21+j*12,H-12,3,14,'#5a2c3a')}
        else{for(let j=0;j<6;j++)E(x-15+j*6,H-4-Math.abs(Math.sin(j*2+T*.02))*5,5,9,'#1f3a34')}
        c.globalAlpha=1}
      // bandeirola do alto
      const o2=G.cam*.9;for(let i=Math.floor(o2/44)-1;i*44-o2<W+44;i++){const x=i*44-o2,y=3+Math.sin(i*.9)*2;ln('#2a162099',1,x,y,x+44,3+Math.sin((i+1)*.9)*2);poly([RED,YEL,TEAL,CREAM][((i%4)+4)%4]+'cc',x+6,y,x+20,y+1,x+13+Math.sin(T*.05+i)*2,y+12)}
    }
  });
  function toldo(x,y,w){
    RR(x-4,y-1,w+8,9,3,INK);for(let i=0;i<w;i+=12)R(x+i,y+1,Math.min(12,w-i),5,(i/12)%2?CREAM:RED);
    for(let i=0;i<w-6;i+=12)poly((i/12)%2?CREAM:RED,x+i,y+7,x+i+12,y+7,x+i+6,y+13);
    R(x+3,y+1,w-6,1.2,'#ffffffaa');
  }
  function penca(x,y,podre,cacho){
    const cor=podre?'#b8862a':cacho?'#8fbf3a':YEL;
    RR(x-4,y-9,8,9,2,INK);R(x-2,y-8,4,7,'#6a4a2a');
    for(const [dx,a] of[[-10,.7],[-4,.25],[4,-.25],[10,-.7]]){const c=G.c;c.save();c.translate(x+dx*.6,y+4);c.rotate(a);E(0,4,5,11,INK);E(0,4,3.6,9.6,cor);R(-1.5,-3,1.4,10,'#fff6');if(podre){C(1,8,1.4,'#4a2a1a');C(-1,2,1,'#4a2a1a')}c.restore()}
  }

  /* ---------- cenário: fim de feira, sol baixo, prédios chapados e barracas ---------- */
  api.tema(21,{
    pt:['#ffd23f','#9a6a4a','#4a2f3a','#6e4a45'],
    atmo:['#ffd27a',.1,'#00000000'],
    cena(){
      const c=G.c,rnd=api.rnd;
      const txt3=(t,x,y,sz,col)=>{c.font=sz+'px "Lilita One",sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle=col;c.fillText(t,x,y)};
      const g=c.createLinearGradient(0,0,0,170);g.addColorStop(0,'#7a4a6a');g.addColorStop(.55,'#e8855a');g.addColorStop(1,'#f9cf95');R(0,0,1200,GY,g);
      C(380,86,42,'#ffe29a');for(let i=0;i<5;i++)R(330,96+i*8,100,2+i*.6,'#e8855a');
      for(let i=0;i<5;i++){const x=rnd()*1100,y=24+rnd()*46;c.globalAlpha=.5;E(x,y,50+rnd()*40,7,'#f6b37a');E(x+30,y-5,30,7,'#f6b37a');c.globalAlpha=1}
      // prédios ao fundo
      for(let x=-10;x<1200;){const w=50+rnd()*70,h=50+rnd()*78,col=['#8a4a62','#a05a62','#70405c'][(rnd()*3)|0];R(x,170-h,w,h+10,col);
        R(x,170-h,w,3,'#f9cf9555');for(let j=170-h+9;j<158;j+=14)for(let i=x+7;i<x+w-9;i+=14)if(rnd()<.6)R(i,j,6,8,rnd()<.25?'#ffd27a':'#4a2a44');
        if(rnd()<.4){R(x+w*.4,170-h-14,16,14,'#4a2a44');R(x+w*.4-2,170-h-16,20,3,'#4a2a44')}if(rnd()<.3)ln('#4a2a44',1.2,x+w*.7,170-h,x+w*.7,170-h-24);x+=w+4}
      // fios
      c.strokeStyle='#4a2a3a';c.lineWidth=1;for(let i=0;i<3;i++){c.beginPath();c.moveTo(0,40+i*14);for(let x=0;x<1200;x+=240)c.quadraticCurveTo(x+120,62+i*14,x+240,40+i*14);c.stroke()}
      // feirantes em silhueta
      for(let i=0;i<13;i++){const x=30+i*92+rnd()*40,y=196;R(x-9,y-30,18,34,'#4a2f3a');C(x,y-38,8,'#4a2f3a');if(rnd()<.5){R(x-10,y-45,20,4,'#4a2f3a');R(x-6,y-50,12,6,'#4a2f3a')}ln('#4a2f3a',5,x+7,y-24,x+19,y-28-rnd()*14)}
      // barracas listradas
      const nomes=['PASTEL','CALDO DE CANA','3 POR 10','PEIXE','XEPA!','TAPIOCA'];
      for(let i=0;i<6;i++){const x=i*200+12,w=176,y=128+(i%2)*8,a=[RED,TEAL,'#e8862a','#2f6fa8',RED,TEAL][i];
        R(x+10,y+22,5,GY-y-22,'#3a2430');R(x+w-15,y+22,5,GY-y-22,'#3a2430');
        for(let k=0;k<8;k++){const sx=x+k*22;poly(k%2?CREAM:a,sx+6,y,sx+28-(k===7?6:0),y,sx+22,y+24,sx,y+24);E(sx+11,y+24,11,6,k%2?CREAM:a)}
        R(x+4,y-3,w-6,4,'#3a2430');
        RR(x+38,y+34,100,18,3,'#3a2430');R(x+40,y+36,96,14,i%2?YEL:CREAM);txt3(nomes[i],x+88,y+43.5,11,i%2?'#7a1a2a':TEAL);
        // banca com pirâmides
        R(x+8,200,w-16,7,'#9a6a4a');R(x+12,207,w-24,GY-207,'#5a3a40');for(let k=0;k<5;k++)R(x+18+k*32,209,26,GY-211,'#7a5048');
        for(let p=0;p<3;p++){const px=x+34+p*52,fc=['#f28c28','#d7263d','#8fbf3a','#ffd23f','#7a3a8a'][(i+p)%5],n=2+((rnd()*3)|0);for(let r=0;r<n;r++)for(let j=0;j<n-r;j++){C(px+(j-(n-r-1)/2)*11,195-r*9,6,fc);C(px+(j-(n-r-1)/2)*11-2,193-r*9,1.6,'#ffffff88')}}
      }
      // luzinhas
      for(let x=14;x<1200;x+=38){const y=120+Math.sin(x*.031)*5;c.globalAlpha=.3;C(x,y,6,'#ffe9a8');c.globalAlpha=1;C(x,y,2,'#fff6d8')}
    }
  });

  api.fase({
    sd:22,th:21,dif:2,noch:1,mec:['balanco'],
    n:'Fase 22: A feira na xepa',s:'Fim de feira: o rabo agarra o que estiver pendurado',
    seq:['f','feira:apresenta','f','feira:cadeia','feira:penca','f','feira:roldana','feira:limpeza'],
    food:['banana','manga','jabuticaba'],en:'balanco_siri',semSaida:1,
    fim:'A rua ficou lavada e o Edgar, de barriga cheia de xepa. Do outro lado da calçada, um cinema fechado há anos acende sozinho uma lâmpada…',
    final:'O carro-pipa foi embora e a feira acabou. O Edgar voltou para casa cheirando a banana passada, feliz da vida.'
  });
}});
