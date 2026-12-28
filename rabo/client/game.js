/* Cliente: cena, efeitos, interface e controles. Regras em shared/core.js; arte e som em client/art.js. */
(function(){
"use strict";
const $=id=>document.getElementById(id),cv=$("c"),cx=cv.getContext("2d");
const CORES=ART.CORES,CHARS=ART.CHARS,IMG=ART.img;
const terr=document.createElement("canvas");
let s=null,demo=null,VW=0,VH=0,DPR=1,cam={x:0,y:0,z:1,free:false},parts=[],shake=0,flash=0,paused=true,bot=null,aim=null,msgT=0,balao=null,mini=null,miniDirty=true,cfg=null,anim=[],clock=0;
const cfgv={qual:2,calm:false,mao:0,impacto:true,clarao:true};try{Object.assign(cfgv,JSON.parse(localStorage.getItem("rabo_cfg")||"{}"))}catch(e){}
const MAXP=[70,160,320,600],MAXD=[1,1.5,2,2.5];
const clamp=(v,a,b)=>v<a?a:v>b?b:v,rnd=(a,b)=>a+Math.random()*(b-a);
let net=null,quadro=null,pend=[],moveu={x:0,y:0,t:0},miraT=0,miraEnviada=null;
const isBot=()=>s&&s.teams[s.turn].bot>0;
const humano=()=>s&&!paused&&(net?s.turn===net.team:!isBot())&&(s.state==="play"||s.state==="retreat");
/* na fuga do raio anda quem estiver perto dele, mesmo fora da sua vez */
const fugindo=()=>!!s&&!paused&&s.state==="fuga"&&(s.fugaIds||[]).some(id=>{const g=s.geckos[id];return !g.dead&&(net?g.t===net.team:!s.teams[g.t].bot)});
/* comando do jogador: no aparelho vai direto para as regras; online vai para o servidor */
function act(t,a,b){
 if(net){net.cmd(t==="fire"?{t,ang:a,pow:b}:t==="target"?{t,x:a,y:b}:t==="wpn"?{t,i:a}:{t});if(t==="wpn")s.weapon=a;return}
 if(t==="fire")RS.fire(s,a,b);else if(t==="jump"){if(s.state==="fuga")s.teams.forEach((q,i)=>q.bot||RS.jump(s,i));else RS.jump(s)}else if(t==="target")RS.target(s,a,b);else RS.selectWeapon(s,a)}
const unlock=ART.unlock;
function say(t){$("msg").textContent=t;msgT=1.8}
const idx=g=>{const i=CHARS.indexOf(g.nome.toLowerCase());return i<0?g.id%6:i};
const A=g=>anim[g.id]||(anim[g.id]={on:true,land:0,hurt:0,flip:0,face:g.face});
const VOZK=["ataque0","ataque1","ataque2","ataque3","dano0","dano1","dano2","dano3","rabo"];
let papos={};
function fala(g,i){const c=CHARS[idx(g)];ART.voz(c,VOZK[i],i===8);balao={g:g.id,t:FALAS[c][i],time:1.8}}
function add(p){if(parts.length<MAXP[cfgv.qual]*(p.fx?1.6:1)||p.txt||p.tongue||p.boom||p.forte){p.max=p.max||p.t;parts.push(p)}}

/* efeitos */
function explosao(x,y,r,w){
 const calm=cfgv.calm;if(!calm)shake=Math.min(16,r/4.5);if(cfgv.clarao)flash=r/260;
 ART.play("s_explosao","efeitos",clamp(r/60,.5,1),rnd(.9,1.1)*(r>60?.85:r<30?1.25:1));
 ART.play("s_tijolo","efeitos",.5,rnd(.8,1.2));if(w&&w.id==="vaso")ART.play("s_ceramica","efeitos",1);if(w&&w.id==="havaiana")ART.play("s_chinelo","efeitos",1);
 FX.explosao(add,x,y,r,w?w.id:"",terr,cfgv.calm);miniDirty=true;FX.quebra(x,y,r);
 if(cfgv.qual>0&&r>26){
  /* 1: miolo branco e luz quente em volta */
  if(cfgv.clarao)add({forte:1,t:.55,fx:(c,k)=>{c.save();c.globalCompositeOperation="lighter";const R=r*(2.2+(1-k)*2.2),g=c.createRadialGradient(x,y,0,x,y,R);g.addColorStop(0,"rgba(255,236,180,"+(.85*k*k)+")");g.addColorStop(.28,"rgba(255,140,50,"+(.45*k)+")");g.addColorStop(1,"rgba(255,80,40,0)");c.fillStyle=g;c.fillRect(x-R,y-R,R*2,R*2);c.restore()}});
  /* 2: labaredas menores estourando logo depois */
  for(let i=0;i<3;i++){const ax=x+rnd(-r,r)*.75,ay=y+rnd(-r,r)*.5,d=r*rnd(1,1.7),ini=.14+i*.11;
   add({forte:1,t:.9,fx:(c,k)=>{const u=((1-k)*.9-ini)/.45;if(u<0||u>1)return;c.drawImage(IMG.explosao,Math.min(15,u*16|0)*192,0,192,192,ax-d/2,ay-d/2-u*14,d,d)}})}
  /* 3: brasas subindo e apagando devagar */
  const br=Array.from({length:[0,10,22,34][cfgv.qual]},()=>[rnd(-r,r),rnd(-r*.5,r*.4),rnd(-30,30),rnd(30,110),rnd(1.5,3.4),rnd(0,7)]);
  add({forte:1,t:1.9,fx:(c,k)=>{const u=(1-k)*1.9;c.save();c.globalCompositeOperation="lighter";for(const[bx,by,vx,vy,d,f]of br){const px=x+bx+vx*u+Math.sin(u*5+f)*7,py=y+by-vy*u;c.fillStyle="rgba(255,"+(90+140*k|0)+",40,"+Math.min(1,k*1.6)+")";c.beginPath();c.arc(px,py,d*(.5+k*.6),0,7);c.fill()}c.restore()}})}
 /* a bola de fogo só aparece em quem pega fogo; o resto tem efeito próprio */
 const id=w?w.id:"",fogo={pimenta:1,rabo:.8,havaiana:.55,rojao:.45,"":1}[id]||0;
 if(fogo)add({boom:1,x,y,r:r*fogo,t:.75});add({ring:r,x,y,t:.32});if(cfgv.clarao)add({luz:r*(fogo?1:.6),x,y,t:.16});
 for(let i=0;i<r*.45;i++)add({x:x+rnd(-r,r)*.5,y:y+rnd(-r,r)*.5,vx:rnd(-240,240),vy:rnd(-340,40),t:rnd(.6,1.4),g:1,debris:rnd(3,9),a:rnd(0,7),va:rnd(-9,9),u:rnd(0,440),v:rnd(0,440),planta:Math.random()<.14});
 for(let i=0;i<(fogo?r*.35:6);i++){const a=rnd(0,7),v=rnd(120,420);add({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-90,t:rnd(.25,.7),g:1,faisca:rnd(5,12)})}
 for(let i=0;i<(fogo?10:4);i++)add({x:x+rnd(-r,r)*.6,y:y+rnd(-r,r)*.4,vx:rnd(-30,30),vy:rnd(-55,-10),t:rnd(.9,2),puff:rnd(r*.5,r*1.1),a:rnd(0,7),tex:i<4?"poeira":"fumaca"});
}
function agua(x,y,big){ART.play("s_agua","efeitos",big?1:.6,rnd(.85,1.2));add({onda:1,x,y,t:.9});
 for(let i=0;i<(big?36:18);i++)add({x:x+rnd(-12,12),y,vx:rnd(-110,110),vy:rnd(-380,-60),t:rnd(.5,1.1),g:1,c:Math.random()<.5?"#e9fbff":"#8fd8f4",r:rnd(1.5,4.5),gota:1});}
function perto(x,y,t){let best=null,d=1e9;for(const g of s.geckos){if(t!==undefined&&g.t!==t)continue;const q=Math.hypot(g.x-x,g.y-y);if(q<d){d=q;best=g}}return best}
/* impacto: pausa curta no golpe forte, câmera lenta na eliminação final e susto nos vizinhos */
let trava=0,lenta=0,golpeFinal=null;
function susto(x,y,raio,dur,menos){for(const g of s.geckos){if(g.dead||g===menos)continue;const d=Math.hypot(g.x-x,g.y-y);if(d<raio){const a=A(g);a.susto=Math.max(a.susto||0,dur);a.olha=x<g.x?-1:1}}}
function eliminacao(e){
 if(!cfgv.impacto)return;
 susto(e.x,e.y,340,1.2);
 const perto_=s.geckos.filter(g=>!g.dead&&Math.hypot(g.x-e.x,g.y-e.y)<340)[0];
 if(perto_)balao={g:perto_.id,t:perto_.t===e.t?["Nãão!","Ah, não!","Volta aqui!"][Math.random()*3|0]:["Eita!","Vixe!","Já era!"][Math.random()*3|0],time:1.6};
 if(new Set(s.geckos.filter(g=>!g.dead).map(g=>g.t)).size<2){lenta=1.7;golpeFinal={x:e.x,y:e.agua?s.water-30:e.y};cam.free=false;say("GOLPE FINAL! "+e.nome+(e.agua?" virou sopa!":" virou lembrança!"))}
}
function events(){
 for(const e of s.events.splice(0)){
  if(e.e==="msg"){if(!/, sua vez!$/.test(e.t))say(e.t)}
  else if(e.e==="carve"){if(e.liso){terr.getContext("2d").save();const q=terr.getContext("2d");q.globalCompositeOperation="destination-out";q.beginPath();q.arc(e.x,e.y,e.r,0,7);q.fill();q.restore();add({x:e.x,y:e.y,vx:rnd(-60,60),vy:rnd(-90,0),t:.5,g:1,c:"#c9a074",r:rnd(2,4)})}else ART.crater(terr,e);miniDirty=true}
  else if(e.e==="build"){ART.build(terr,e);miniDirty=true;ART.play("s_tijolo","efeitos",1,.8);for(let i=0;i<14;i++)add({x:e.x+rnd(0,e.w),y:e.y+rnd(0,e.h),vx:rnd(-30,30),vy:rnd(-30,0),t:.6,puff:14,a:rnd(0,7),tex:"poeira"})}
  else if(e.e==="cura"){ART.play("s_selecao","efeitos",1,1.4);if(e.n!==0)add({x:e.x,y:e.y-30,vx:0,vy:-30,t:1.4,txt:"+"+(e.n||30),c:"#8ee85a"});for(let i=0;i<24;i++)add({x:e.x+rnd(-20,20),y:e.y+rnd(-14,14),vx:rnd(-20,20),vy:rnd(-90,-30),t:rnd(.5,1.1),c:Math.random()<.5?"#8ee85a":"#eaffd0",r:rnd(2,4)})}
  else if(e.e==="raio"){raio={x:e.x,y:e.y,t:.45};if(cfgv.clarao)flash=.9;if(!cfgv.calm)shake=14;ART.play("s_explosao","efeitos",1,.45);if(navigator.vibrate)try{navigator.vibrate([90,40,120])}catch(_){}}
  else if(e.e==="boom"&&e.m){agua(e.x,e.y,true);FX.explosao(add,e.x,e.y,e.r,"balao",terr,cfgv.calm);add({ring:e.r,x:e.x,y:e.y,t:.32})}
  else if(e.e==="boom"&&e.n){explosao(e.x,e.y,e.r,{id:e.n})}
  else if(e.e==="boom"){const i=lastShots.findIndex(p=>Math.hypot(p.x-e.x,p.y-e.y)<60);explosao(e.x,e.y,e.r,RS.WEAPONS[e.k]||(i>=0?RS.WEAPONS[lastShots[i].w]:null))}
  else if(e.e==="dano"){add({x:e.x,y:e.y-30,vx:0,vy:-30,t:1.4,txt:"-"+e.n,c:CORES[e.t]});const g=perto(e.x,e.y,e.t);if(g){A(g).hurt=.5;if(cfgv.impacto){if(e.n>=25&&!e.fedor)trava=Math.max(trava,Math.min(.11,.04+e.n/900));if(!e.fedor)susto(e.x,e.y,200,.55,g)}ART.play("s_impacto","efeitos",.7,rnd(.9,1.2));if(g.hp>0)fala(g,4+(Math.random()*4|0))}}
  else if(e.e==="morte"){say(e.nome+(e.agua?" virou sopa!":" virou lembrança!"));const g=perto(e.x,e.y,e.t);
   if(g){ART.voz(CHARS[idx(g)],e.agua?"agua":"dano1",true);add({fantasma:g,x:e.x,y:e.y,vx:0,vy:e.agua?22:-55,t:2.2,agua:e.agua});}
   if(e.agua)agua(e.x,s.water,true);else for(let i=0;i<18;i++)add({x:e.x,y:e.y,vx:rnd(-110,110),vy:rnd(-240,-40),t:1,g:1,c:CORES[e.t],r:rnd(2,4)});eliminacao(e)}
  else if(e.e==="splash")agua(e.x,e.y);
  else if(e.e==="lingua"){add({tongue:e,x:0,y:0,t:.3});ART.play("s_lingua","efeitos",1,1.2)}
  else if(e.e==="tiro"){ART.play(e.w==="sumico"?"s_sumico":e.w==="havaiana"?"s_tiro":"s_tiro","efeitos",.8,e.w==="havaiana"?.6:1);const g=s.cur;
   if(e.w==="sumico"){for(const p of[prevPos,{x:g.x,y:g.y}])for(let i=0;i<22;i++){const a=rnd(0,7);add({x:p.x+Math.cos(a)*20,y:p.y+Math.sin(a)*20,vx:-Math.sin(a)*120,vy:Math.cos(a)*120-20,t:rnd(.4,.9),luz:rnd(6,12),cor:1})}}
   else if(e.w!=="rabo"){A(g).recoil=.25;if(Math.random()<.65)fala(g,Math.random()*4|0)}
   if(navigator.vibrate)try{navigator.vibrate(30)}catch(_){}}
  else if(e.e==="pulo"){ART.play("s_pulo","efeitos",.5,rnd(1,1.3));A(s.cur).flip=.55}
  else if(e.e==="fala"){const g=s.geckos[e.g];if(e.b)balao={g:g.id,t:e.t,time:2.2};else fala(g,8)}
  else if(e.e==="escudo"){ART.play("s_impacto","efeitos",1,1.8);add({ring:26,x:e.x,y:e.y,t:.4});add({x:e.x,y:e.y-34,vx:0,vy:-25,t:1,txt:"PLEIM!",c:"#cfe8ff"})}
  else if(e.e==="tremor"){if(!cfgv.calm)shake=26;if(cfgv.clarao)flash=.3;ART.play("s_explosao","efeitos",1,.35);say("É o trio elétrico!");if(navigator.vibrate)try{navigator.vibrate([200,80,200])}catch(_){}
   for(const g of s.geckos)if(!g.dead)for(let i=0;i<6;i++)add({x:g.x+rnd(-20,20),y:g.y+10,vx:rnd(-60,60),vy:rnd(-60,-10),t:.8,puff:14,a:rnd(0,7),tex:"poeira"})}
  else if(e.e==="lingo"){const g=s.geckos[e.g];A(g).lingo=.14;ART.play("s_gancho","efeitos",1,rnd(.95,1.08));
   if(!cfgv.calm)for(let i=0;i<9;i++)add({x:e.x2,y:e.y2,vx:rnd(-90,90),vy:rnd(-130,20),t:rnd(.3,.6),g:1,c:Math.random()<.5?"#ffb3c9":"#e9fbff",r:rnd(1.5,3.5),gota:1});
   add({ring:14,x:e.x2,y:e.y2,t:.28});if(Math.random()<.5)fala(g,Math.random()*4|0);
   if(!paused&&(net?g.t===net.team:!s.teams[g.t].bot)){cam.free=false;if(presas<2){presas++;try{localStorage.setItem("rabo_presas",presas)}catch(_){}const el=$("armadica");el.firstChild.textContent="Língua presa!";el.lastChild.textContent="◀ ▶ embala · ▲ ▼ puxa e estica · SOLTAR se lança";dicaArma=2.5;msgT=0}}
   if(navigator.vibrate)try{navigator.vibrate(20)}catch(_){}}
  else if(e.e==="solta"){const g=s.geckos[e.g];ART.play("s_solta","efeitos",.7,rnd(.95,1.1));A(g).flip=Math.hypot(g.vx,g.vy)>200?.55:0;dicaArma=0}
  else if(e.e==="cipo"){add({cipo:e,x:0,y:0,t:.45,forte:1});ART.play("s_lingua","efeitos",1,.8)}
  else if(e.e==="caixa"){ART.play("s_vitoria","efeitos",.5,1.3);for(let i=0;i<20;i++)add({x:e.x,y:e.y-10,vx:rnd(-120,120),vy:rnd(-220,-60),t:rnd(.6,1.2),g:1,c:CORES[Math.random()*6|0],r:rnd(2,4)})}
  else if(e.e==="fuga"){cam.free=false;if(fugindo()&&navigator.vibrate)try{navigator.vibrate([120,60,120])}catch(_){}}
  else if(e.e==="fim")fim();
 }
}
function fim(){
 const w=s.winner,humanos=net?1:s.teams.filter(t=>!t.bot).length,perdi=net?net.team>=0&&w!==net.team:humanos===1&&w>=0&&s.teams[w].bot;
 premia(w);resumo();
 $("again").hidden=!!net&&!net.anfitriao;$("tosala").hidden=false;$("tosala").textContent=net&&!net.anfitriao?"Voltar à sala":"Trocar de mapa";
 $("winner").textContent=w<0?"Empate!":net&&net.team<0?"Fim de jogo":humanos===1&&perdi?"Derrota!":"Vitória!";
 $("winner").style.color=w>=0&&perdi?"#ff8a9a":"#ffd23f";
 msgT=0;$("endtxt").textContent=w<0?"Não sobrou nem um rabo.":s.teams[w].nome+" ficou com o quintal.";
 const box=$("podio");box.innerHTML="";
 if(w>=0){const gs=s.geckos.filter(g=>g.t===w);for(const g of gs){const d=document.createElement("figure"),c=document.createElement("canvas");c.width=c.height=200;const k=c.getContext("2d");k.setTransform(1.16,0,0,1.16,-16,-19);ART.desenha(k,idx(g),g.t,roupa(g),g.dead?ART.Q.dano:ART.Q.comemora);if(g.dead)c.style.filter="grayscale(1) opacity(.55)";else c.className="festa";const f=document.createElement("figcaption");f.textContent=g.nome;d.append(c,f);box.appendChild(d)}
  setTimeout(()=>{ART.voz(CHARS[idx(gs.find(g=>!g.dead)||gs[0])],"vitoria",true)},700)}
 ART.play("s_vitoria","efeitos",.8);const partida=s;setTimeout(()=>{if(s&&s.state==="over"){$("end").classList.add("show");if(s===partida)piscaFim(w,humanos,perdi)}},1200);
}
/* cartão do Pisca Pisca: placar de verdade e as lagartixas do bando vencedor */
function piscaFim(w,humanos,perdi){
 const P=window.PiscaShare;if(!P||!P.aoTerminar||!s.stats)return;
 const eu=net?net.team:humanos===1?s.teams.findIndex(t=>!t.bot):-1,nm=t=>s.teams[t].nome.replace("Time ","")+(s.teams[t].bot?" (robô)":"");
 const ordem=s.teams.map((_,t)=>t).sort((a,b)=>RS.pontos(s,b)-RS.pontos(s,a)),venci=w>=0&&!perdi&&eu>=0;
 let imagem;const figs=[...document.querySelectorAll("#podio canvas")];
 if(figs.length){imagem=document.createElement("canvas");imagem.width=200*figs.length;imagem.height=200;const k=imagem.getContext("2d");figs.forEach((c,i)=>{if(c.style.filter)k.globalAlpha=.45;k.drawImage(c,i*200,0);k.globalAlpha=1})}
 P.aoTerminar({em:$("piscaBox"),jogo:"Rabo Solto",tipo:venci?"vitoria":"ranking",titulo:$("winner").textContent,destaque:w<0?undefined:nm(w)+" ficou com o quintal",
  ranking:ordem.slice(0,10).map((t,i)=>({pos:i+1,nome:nm(t),valor:RS.pontos(s,t)+" pts",eu:t===eu})),imagem,capa:"capa-rabo.webp",
  cores:{fundo:"#1d1630",tinta:"#fff3d6",realce:"#ffc43d"},legenda:venci?"Meu bando venceu no Rabo Solto":"Placar final do Rabo Solto"});
}

/* lagartixas */
function roupa(g){const src=s||demo,tm=src&&src.teams[g.t];return tm&&tm.veste&&tm.veste[idx(g)]}
/* o quadro de 200 px ocupa LADO unidades do mundo; o chão do desenho fica em 75,5% da altura */
const LADO=81,TOPO=11-.755*LADO;
function sprite(g,frame){cx.save();cx.translate(-LADO/2,TOPO);cx.scale(LADO/200,LADO/200);ART.desenha(cx,idx(g),g.t,roupa(g),frame);cx.restore()}
function gecko(g,t){
 const S=A(g),ativo=g===s.cur&&s.state!=="over";
 const lg=!g.on&&g.lingua;
 let a=g.on?Math.atan2(g.n.x,-g.n.y):lg?clamp(Math.atan2(lg.x-g.x,g.y-lg.y)*.8,-1.2,1.2):clamp(g.vx/900,-.6,.6);
 if(g.on&&g.sense){const d=Math.cos(g.head)*Math.cos(a)+Math.sin(g.head)*Math.sin(a);if(Math.abs(d)>.3)S.face=d>0?1:-1}
 else if(S.susto>0&&g.on&&!ativo)S.face=S.olha;
 else if(aim&&ativo)S.face=(Math.cos(aim.ang-a)<0)?-1:1;else if(!g.on)S.face=g.face;
 const andando=g.on&&g.sense&&ativo,aiming=ativo&&aim&&s.state==="play";
 const Q=ART.Q,sem=g.semRabo,festa=s.state==="over"&&s.winner===g.t;
 let frame=sem?Q.semrabo:Q.parada;
 if(andando){const passada=Math.floor(g.walk*.9/2);if(S.passada!==passada){S.passada=passada;if(!paused)ART.passo()}}
 if(festa)frame=Q.comemora;
 else if(S.hurt>0)frame=sem?Q.danosem:Q.dano;
 else if(andando)frame=Q.anda+(Math.floor(g.walk*.9)%6);
 else if(lg)frame=sem?Q.pulosem:Q.pulo;
 else if(!g.on)frame=g.vy>60?(sem?Q.quedasem:Q.queda):(sem?Q.pulosem:Q.pulo);
 else if(aiming||S.recoil>0)frame=sem?Q.mirasem:Q.mira;
 else if(!sem&&(t+g.id*1.7)%3.7<.13)frame=Q.pisca;
 let sx=1,sy=1,ox=0;
 if(g.on&&!andando){const b=Math.sin(t*2.6+g.id*2)*.022;sy+=b;sx-=b*.6}
 if(festa){const k=Math.abs(Math.sin(t*6+g.id*2));sy+=(k-.5)*.08}
 if(!g.on){const k=clamp(Math.abs(g.vy)/900,0,.18);sy+=k;sx-=k*.6}
 if(S.land>0){const k=S.land/.22;sy-=.28*k;sx+=.22*k}
 if(ativo&&s.shots.length&&s.shots.some(p=>p.dono!==g.id&&Math.hypot(p.x-g.x,p.y-g.y)<130))ox=Math.sin(t*60)*1.2;
 if(S.hurt>0)ox=Math.sin(t*70)*3*S.hurt;
 /* susto: pulinho, encolhe e um "!" em cima */
 const sus=S.susto>0&&g.on?Math.sin(Math.min(1,S.susto*2.2)*Math.PI/2):0,pulinho=sus?Math.abs(Math.sin(S.susto*11))*7*sus:0;if(sus){sy+=.12*sus;sx-=.08*sus}
 if(ativo){const p=(t*1.3)%1;cx.save();cx.translate(g.x,g.y+9);cx.scale(1,.42);for(const[r_,al,l]of[[30+Math.sin(t*5)*2,1,5],[30+p*30,1-p,3]]){cx.globalAlpha=al;cx.strokeStyle="#1d1630";cx.lineWidth=l+3;cx.beginPath();cx.arc(0,0,r_,0,7);cx.stroke();cx.strokeStyle=l>4?"#ffd23f":CORES[g.t];cx.lineWidth=l;cx.stroke()}cx.restore();
  const fx_=cx.createLinearGradient(0,g.y-150,0,g.y+10);fx_.addColorStop(0,"#fff3a000");fx_.addColorStop(1,"#fff3a055");cx.fillStyle=fx_;cx.beginPath();cx.moveTo(g.x-12,g.y-150);cx.lineTo(g.x+12,g.y-150);cx.lineTo(g.x+32,g.y+10);cx.lineTo(g.x-32,g.y+10);cx.fill()}
 if(ativo){cx.save();cx.translate(g.x,g.y);cx.rotate(a);const gl=cx.createRadialGradient(0,9,0,0,9,30);gl.addColorStop(0,"#fff6b0cc");gl.addColorStop(1,"#fff0");cx.fillStyle=gl;cx.scale(1,.35);cx.beginPath();cx.arc(0,30,32,0,7);cx.fill();cx.restore()}
 else if(g.on){cx.save();cx.translate(g.x,g.y);cx.rotate(a);cx.fillStyle="#1c080655";cx.beginPath();cx.ellipse(0,11,17,3.5,0,0,7);cx.fill();cx.restore()}
 const po=ativo&&!lg&&s.state==="play"&&!(S.hurt>0)&&(!(S.flip>0)&&g.on||S.recoil>0)?pose(g,a,S,andando,t,frame):null;
 if(po&&!andando){frame=sem?Q.mirasem:Q.mira}
 cx.save();cx.translate(g.x+ox,g.y-pulinho);cx.rotate(a+(S.flip>0?-S.face*(1-S.flip/.55)*6.2832:0)-(aiming?0:0));
 if(S.recoil>0)cx.translate(-S.face*S.recoil*22,0);
 cx.translate(0,11);cx.scale(S.face*sx,sy);cx.translate(0,-11);
 if(po&&po.rear){cx.translate(po.pe[0],po.pe[1]);cx.rotate(-po.rear);cx.translate(-po.pe[0],-po.pe[1])}
 sprite(g,frame);
 let boca=null;
 if(lg){const q=pt(ART.ponto(idx(g),frame).boca),m=cx.getTransform();boca=[m.a*q[0]+m.c*q[1]+m.e,m.b*q[0]+m.d*q[1]+m.f]}
 if(S.hurt>.25){cx.save();cx.globalCompositeOperation="lighter";cx.globalAlpha=(S.hurt-.25)*3;sprite(g,frame);cx.restore()}
 let naMao=null;
 if(po){const im=IMG["w"+s.weapon],[px,py]=po.p;
  if(im&&im.width&&!po.some){cx.save();cx.translate(px,py);cx.rotate(po.ang);cx.drawImage(im,-po.d/2,-po.d/2,po.d,po.d);cx.restore();
   if(po.patas){cx.save();cx.beginPath();for(const[x,y]of po.maos){cx.moveTo(x+4.6,y);cx.arc(x,y,4.6,0,7)}cx.clip();sprite(g,frame);cx.restore()}   /* dedos por cima da arma */
   const m=cx.getTransform();naMao=[m.a*px+m.c*py+m.e,m.b*px+m.d*py+m.f]}
  if(po.rastro){cx.strokeStyle="#ffffffaa";cx.lineWidth=2;for(let i=0;i<3;i++){cx.beginPath();cx.arc(2,0,18+i*5,-1.3,.1);cx.stroke()}}}
 cx.restore();
 if(boca){const m=cx.getTransform().inverse(),bx=m.a*boca[0]+m.c*boca[1]+m.e,by=m.b*boca[0]+m.d*boca[1]+m.f;linguona(g,bx,by,lg,S,t)}
 if(naMao){const m=cx.getTransform().inverse();enfeite(RS.WEAPONS[s.weapon].id,m.a*naMao[0]+m.c*naMao[1]+m.e,m.b*naMao[0]+m.d*naMao[1]+m.f,t)}
 if(sus){cx.font="20px Lilita,sans-serif";cx.textAlign="center";cx.lineWidth=4;cx.strokeStyle="#1d1630";cx.fillStyle="#ffd23f";cx.strokeText("!",g.x+19,g.y-22-pulinho);cx.fillText("!",g.x+19,g.y-22-pulinho)}
 if(g.gel){cx.fillStyle="#9fe4ff77";cx.strokeStyle="#e9fbff";cx.lineWidth=2;round(g.x-24,g.y-24,48,40,8);cx.fill();cx.stroke();cx.fillStyle="#fff";for(let i=0;i<4;i++)cx.fillRect(g.x-18+i*11,g.y-18+(i*7)%22,4,4)}
 if(g.escudo){cx.strokeStyle="#cfe8ff";cx.lineWidth=3;cx.fillStyle="#9fd0ff22";cx.beginPath();cx.arc(g.x,g.y-4,28+Math.sin(t*5)*1.5,0,7);cx.fill();cx.stroke()}
}
/* a língua esticada: contorno, miolo, brilho e a ventosa grudada; risquinhos quando o embalo é grande */
function linguona(g,x0,y0,L,S,t){
 const k=1-clamp((S.lingo||0)/.14,0,1),x=x0+(L.x-x0)*k,y=y0+(L.y-y0)*k,d=Math.hypot(x-x0,y-y0),folga=Math.max(0,(L.l||d)-d);
 const mx=(x0+x)/2,my=(y0+y)/2+Math.min(40,folga*.8)+Math.sin(t*18)*(1-k)*9;
 cx.lineCap="round";for(const[c,l]of[["#6d1a3c",9],["#ff6f9c",6],["#ffc2d4",1.8]]){cx.strokeStyle=c;cx.lineWidth=l;cx.beginPath();cx.moveTo(x0,y0);cx.quadraticCurveTo(mx,my,x,y);cx.stroke()}
 if(k>=1){cx.fillStyle="#ff6f9c";cx.strokeStyle="#6d1a3c";cx.lineWidth=2;cx.beginPath();for(let i=0;i<14;i++){const q=i*Math.PI/7,r=i&1?7:10;cx.lineTo(x+Math.cos(q)*r,y+Math.sin(q)*r)}cx.closePath();cx.stroke();cx.fill();cx.fillStyle="#ffc2d4";cx.beginPath();cx.arc(x-2,y-2,2.5,0,7);cx.fill()}
 else{cx.fillStyle="#ff6f9c";cx.beginPath();cx.arc(x,y,7,0,7);cx.fill()}
 const v=Math.hypot(g.vx,g.vy);
 if(!cfgv.calm&&v>190){const ux=g.vx/v,uy=g.vy/v;cx.strokeStyle="rgba(255,255,255,"+Math.min(.75,(v-190)/300)+")";cx.lineWidth=2;for(const o of[-11,0,11]){cx.beginPath();cx.moveTo(g.x-ux*24-uy*o,g.y-uy*24+ux*o);cx.lineTo(g.x-ux*(30+v*.07)-uy*o,g.y-uy*(30+v*.07)+ux*o);cx.stroke()}}
}
/* com a língua na mão, um círculo mostra até onde ela chega */
function alcance(t){
 const g=s.cur;if(!(humano()&&s.state==="play"&&s.weapon===RS.GANCHO&&!g.lingua))return;
 cx.save();cx.setLineDash([10,12]);cx.lineDashOffset=-t*26;cx.lineWidth=6;cx.strokeStyle="#1d163099";cx.beginPath();cx.arc(g.x,g.y,RS.LING.alcance,0,7);cx.stroke();cx.lineWidth=3;cx.strokeStyle="#ff9ab8";cx.stroke();cx.restore();
}
const escura=h=>"#"+[1,3,5].map(i=>(parseInt(h.slice(i,i+2),16)*.72|0).toString(16).padStart(2,"0")).join("");
/* A lagartixa tem 4 patas e só. Para usar a arma ela fica de pé nas patas de trás e segura com as da frente;
   andando, leva a arma na boca. Coordenadas do desenho: quadro de 200 px desenhado em 68 unidades. */
const ARREMESSO=["abacate","mamona","goiabas","chiclete","sarue","picole","vaso","balao","coco","rapadura","havaiana","galinha","pernilongo"];
const pt=p=>[-LADO/2+LADO/200*p[0],TOPO+LADO/200*p[1]];
function pose(g,a,S,andando,t,quadro){
 if(S.arma!==s.weapon){S.arma=s.weapon;S.pop=t}
 const e=Math.min(1,(t-S.pop)*5),pop=e<1?e*(1+Math.sin(e*Math.PI)*.45):1;
 if(andando)return{rear:0,p:pt(ART.ponto(idx(g),quadro).boca),ang:.5+Math.sin(g.walk*2)*.12,d:22*pop,patas:false};
 /* de pé, com a arma entre as mãos: os pontos vêm do próprio desenho */
 const P=ART.ponto(idx(g),g.semRabo?ART.Q.mirasem:ART.Q.mira),maos=[pt(P.mao),pt(P.mao2)],MAOS=pt([P.mao[0]+5,P.mao[1]-4]);
 const w=RS.WEAPONS[s.weapon],arremesso=ARREMESSO.includes(w.id),f=S.face,k=S.recoil>0?clamp(S.recoil/.25,0,1):0;
 const mundo=aim?aim.ang:(f>0?-.2:Math.PI+.2),la=Math.atan2(Math.sin(mundo-a),Math.cos(mundo-a)*f);   /* mira no referencial da lagartixa */
 const alto=clamp(-Math.sin(la),-.5,1);
 let rear=alto*.16+Math.sin(t*2.4+g.id)*.025,ang=la+rear+Math.sin(t*2.1+g.id)*.07,dx=0,dy=0,giro=0,some=false,treme=0;
 if(k){if(arremesso){rear=.24*k*k-(1-k)*.12;some=k<.8}else{rear=k*.2;dx=-k*7}ang=la+rear}
 else if(aim){rear+=aim.pow*.14;ang=la+rear;dx=-aim.pow*4;if(aim.pow>.65)treme=(aim.pow-.65)*3}
 else if(arremesso){const ph=(t*.75+g.id*.37)%2.4;if(ph<.75){const u=ph/.75;dy=-Math.sin(u*Math.PI)*12;dx=Math.sin(u*Math.PI)*5;giro=u*6.283}}
 if(w.id==="furadeira"&&!aim)treme=1;
 return{rear,pe:pt(P.pe),maos,ang:ang+giro,p:[MAOS[0]+dx+rnd(-treme,treme),MAOS[1]+dy+Math.sin(t*3)*.8+rnd(-treme,treme)],d:25*pop,patas:!dy&&!some,some,rastro:k&&arremesso};
}
/* detalhes vivos da arma na mão: fogo, fumaça, pingos, abelhas, notas */
function enfeite(id,x,y,t){
 const r=Math.random();
 if(id==="pimenta"&&r<.12)add({x:x+rnd(-3,3),y:y-8,vx:rnd(-12,12),vy:rnd(-50,-20),t:.3,fogo:rnd(2,4)});
 else if(id==="rojao"&&r<.5)add({x:x-8,y:y+6,vx:rnd(-90,90),vy:rnd(-90,20),t:.25,g:1,faisca:4});
 else if((id==="sarue"||id==="cafe")&&r<.12){add({x:x+rnd(-6,6),y:y-10,vx:rnd(-10,10),vy:-28,t:.8,c:id==="sarue"?"#b5e03a":"#f2eee6",r:rnd(2,3.5)})}
 else if((id==="picole"||id==="balao")&&r<.07)add({x,y:y+8,vx:0,vy:10,t:.5,g:1,c:"#9fe4ff",r:2,gota:1});
 else if(id==="trio"&&r<.05)add({x:x+rnd(-10,10),y:y-14,vx:rnd(-20,20),vy:-35,t:.9,txt:"♪",c:"#ffd23f"});
 else if(id==="chiclete"){const q=4+Math.abs(Math.sin(t*2.2))*7;cx.fillStyle="#ff8fd0bb";cx.strokeStyle="#c4478f";cx.lineWidth=1.3;cx.beginPath();cx.arc(x+9,y-9,q,0,7);cx.fill();cx.stroke()}
 else if(id==="marimbondo"||id==="pernilongo"){for(let i=0;i<2;i++){const q=t*7+i*3.1,px=x+Math.cos(q)*17,py=y+Math.sin(q*1.6)*11;cx.fillStyle="#ffd23f";cx.fillRect(px-2,py-1.5,4,3);cx.fillStyle="#1d1630";cx.fillRect(px,py-1.5,1.3,3);cx.fillStyle="#ffffffaa";cx.fillRect(px-2,py-4,3,2)}}
 else if(id==="rapadura"){cx.strokeStyle="#ffe36a";cx.lineWidth=2;for(let i=0;i<6;i++){const q=t*2+i*1.047;cx.beginPath();cx.moveTo(x+Math.cos(q)*17,y+Math.sin(q)*17);cx.lineTo(x+Math.cos(q)*23,y+Math.sin(q)*23);cx.stroke()}}
 else if(id==="aspirador"){cx.strokeStyle="#dff4ffaa";cx.lineWidth=1.6;for(let i=0;i<3;i++){const k=1-((t*1.8+i/3)%1);cx.beginPath();cx.arc(x,y,8+k*22,-.6,.6);cx.stroke()}}
}
function rotulo(g,t){
 const z=clamp(cam.z,.8,1.4),ativo=g===s.cur&&s.state!=="over";
 cx.save();cx.translate(g.x,g.y-43);cx.scale(1/z,1/z);
 cx.font="12px Lilita, sans-serif";cx.textAlign="center";cx.textBaseline="middle";
 const txt=g.nome,w=cx.measureText(txt).width+25;
 cx.fillStyle="#1d1630c8";round(-w/2,-8,w,16,8);cx.fill();cx.fillStyle=CORES[g.t];forma(g.t,-w/2+10,0);
 cx.fillStyle="#fff";cx.fillText(txt,7,.5);
 cx.fillStyle="#1d1630";round(-19,10,38,6,3);cx.fill();cx.fillStyle=CORES[g.t];round(-18,11,Math.max(2,36*g.hp/100),4,2);cx.fill();
 if(ativo){const b=Math.sin(t*6)*3;cx.fillStyle="#ffd23f";cx.strokeStyle="#1d1630";cx.lineWidth=2.5;cx.beginPath();cx.moveTo(0,-13+b);cx.lineTo(-9,-25+b);cx.lineTo(9,-25+b);cx.closePath();cx.lineWidth=4;cx.stroke();cx.fill()}
 else if(s.state!=="over"&&RS.proxima(s,g.t)===g){cx.font="10px Lilita,sans-serif";const l=cx.measureText("PRÓXIMA").width+12;cx.fillStyle=CORES[g.t];cx.strokeStyle="#1d1630";cx.lineWidth=2;round(-l/2,-25,l,13,6);cx.fill();cx.stroke();cx.fillStyle="#1d1630";cx.fillText("PRÓXIMA",0,-18)}
 cx.restore();
 if(ativo&&g.stamina<100){cx.fillStyle="#1d1630";round(g.x-19,g.y+17,38,7,3);cx.fill();cx.fillStyle=g.stamina<30?"#ff5d73":"#8ee85a";round(g.x-18,g.y+18,36*g.stamina/100,5,2);cx.fill()}
}
function round(x,y,w,h,r){r=Math.min(r,w/2,h/2);cx.beginPath();cx.moveTo(x+r,y);cx.arcTo(x+w,y,x+w,y+h,r);cx.arcTo(x+w,y+h,x,y+h,r);cx.arcTo(x,y+h,x,y,r);cx.arcTo(x,y,x+w,y,r);cx.closePath()}

/* cenário */
function camada(im,h,by,par,alpha,sway){
 if(!im.width)return;const w=h*im.width/im.height;let off=-(cam.x*par*cam.z)-w*.1,i=Math.floor(-off/w)-0;
 for(let x=off+i*w;x<VW;x+=w,i++){cx.save();cx.globalAlpha=alpha||1;if(i&1){cx.translate(x+w,0);cx.scale(-1,1)}else cx.translate(x,0);cx.drawImage(im,sway||0,by-h,w+1,h);cx.restore()}
}
const CLIMA={telhados:["#ff9a62","#ffb45a26"],muralhas:["#46549e","#10184033"],poco:["#9fd8d0","#2a9c9422"]};
const AGUA={telhados:["#8f7ae0b0","#4a3f9ed8","#161244f5"],praia:["#59e0e0b0","#1aa6cfd8","#0a5a8cf5"],cozinha:["#d9f4ffc0","#8cc6e0e0","#4a7f9cf5"],caverna:["#5ff0c0a0","#1c8f78d8","#06332ff5"],neve:["#e2f8ffc0","#7fc0ead8","#2a5c92f5"],cidade:["#8f7ae0b0","#4a3f9ed8","#161244f5"],sertao:["#e0b070b0","#a5703cd8","#4a2a16f5"],lua:["#c79bffa0","#6a44c4d8","#1c0f4cf5"]};
const VERDE=["quintal","telhados","muralhas","poco","arraia"];
const PERIGO=72;
let raio=null,chovendo=false,pingos=Array.from({length:150},()=>({a:Math.random(),b:Math.random(),c:Math.random()})),trovao=4;
function tempestade(t){
 const on=!!(s&&s.storm);if(on!==chovendo||on){ART.chuva(on&&!paused);chovendo=on}
 if(!on)return;
 cx.fillStyle="rgba(14,18,44,.42)";cx.fillRect(0,0,VW,VH);
 const n=[30,60,100,150][cfgv.qual];cx.strokeStyle="rgba(200,225,255,.5)";cx.lineWidth=1.4;cx.beginPath();const inc=clamp(s.wind*.9,-18,18);
 for(let i=0;i<n;i++){const p=pingos[i],y=((p.b+t*(1.4+p.c))%1)*(VH+60)-30,x=((p.a*VW+t*s.wind*22+p.c*40)%VW+VW)%VW;cx.moveTo(x,y);cx.lineTo(x+inc,y+22)}
 cx.stroke();
 if((trovao-=1/60)<0){trovao=rnd(4,9);if(cfgv.clarao)flash=Math.max(flash,.3);ART.play("s_explosao","efeitos",.25,.35)}
}
function raios(t){
 const r=s.raio;
 if(r&&!r.caiu&&s.state!=="over"){const k=.5+.5*Math.sin(t*9),fuga=s.state==="fuga";
  cx.fillStyle="rgba(255,45,45,"+(fuga?.2+.18*k:.14)+")";cx.strokeStyle="#ff3b3b";cx.lineWidth=fuga?5:3;cx.setLineDash([12,8]);cx.lineDashOffset=-t*30;cx.beginPath();cx.arc(r.x,r.y,PERIGO,0,7);cx.fill();cx.stroke();cx.setLineDash([]);
  /* nuvem carregada em cima do alvo */
  const ny=r.y-150+Math.sin(t*2)*4;cx.fillStyle="#3c4266";cx.strokeStyle="#1d1630";cx.lineWidth=3;for(const pass of[0,1]){for(const[a_,b_,q]of[[-34,6,19],[-12,-6,25],[18,-2,22],[38,8,16],[2,12,24]]){cx.beginPath();cx.arc(r.x+a_,ny+b_,q,0,7);pass?cx.fill():cx.stroke()}}
  if(k>.55){cx.strokeStyle="#ffe446";cx.lineWidth=4;cx.beginPath();cx.moveTo(r.x+6,ny+26);cx.lineTo(r.x-7,ny+52);cx.lineTo(r.x+5,ny+52);cx.lineTo(r.x-4,ny+76);cx.stroke()}
  cx.font="17px Lilita,sans-serif";cx.textAlign="center";cx.lineWidth=5;cx.strokeStyle="#1d1630";if(!fuga){cx.strokeText("⚡",r.x,r.y-PERIGO-6);cx.fillStyle="#ffe446";cx.fillText("⚡",r.x,r.y-PERIGO-6)}
  if(fuga)for(const id of s.fugaIds){const g=s.geckos[id];if(g.dead)continue;const d=g.x<r.x?-1:1,salvo=Math.hypot(g.x-r.x,g.y-r.y)>=PERIGO;
   cx.save();cx.translate(g.x+d*(34+k*8),g.y-6);cx.scale(d,1);cx.fillStyle=salvo?"#8ee85a":"#ffe446";cx.strokeStyle="#1d1630";cx.lineWidth=2.5;cx.beginPath();if(salvo){cx.arc(0,0,11,0,7);cx.fill();cx.stroke();cx.beginPath();cx.moveTo(-5,0);cx.lineTo(-1,5);cx.lineTo(6,-5);cx.stroke()}else{cx.moveTo(-10,-5);cx.lineTo(2,-5);cx.lineTo(2,-12);cx.lineTo(16,0);cx.lineTo(2,12);cx.lineTo(2,5);cx.lineTo(-10,5);cx.closePath();cx.fill();cx.stroke()}cx.restore()}}
 if(raio){raio.t-=1/60;let x=raio.x+rnd(-12,12),y=raio.y-700;const pts=[[x,y]];for(let i=1;i<=12;i++)pts.push([raio.x+(i===12?0:rnd(-30,30)),y+i*700/12]);
  for(const[c,l]of[["#9fc4ff66",18],["#fff6a0",6],["#fff",2]]){cx.strokeStyle=c;cx.lineWidth=l;cx.beginPath();pts.forEach((p,i)=>i?cx.lineTo(p[0],p[1]):cx.moveTo(p[0],p[1]));cx.stroke()}
  if(raio.t<=0)raio=null}
}
function fundo(t){
 const cena_=ART.cenario(s.map),ch=cena_?cena_.ceu:IMG.ceu;const urb=cena_&&cena_.urbano;if(urb){const k=Math.max(VW*1.12/ch.width,VH*1.08/ch.height),w=ch.width*k;cx.drawImage(ch,-clamp(cam.x/s.W,0,1)*(w-VW),-(ch.height*k-VH)*.2,w,ch.height*k)}
 const sk=Math.max(VH*1.15,VW*1.1*.5),skw=sk*2;if(!urb)cx.drawImage(ch,-clamp(cam.x/s.W,0,1)*Math.max(0,skw-VW),-sk*.06-clamp((cam.y-500)*.02,0,sk*.05),Math.max(skw,VW),sk);
 const agua=(s.water-cam.y)*cam.z+VH/2,h=Math.max(VH*.98,430*cam.z+VH*.35,230);
 camada(cena_?cena_.meio:IMG.meio,h,Math.max(VH*.9,VH*.93+(agua-VH*.9)*.45),.28);
 const g=cx.createLinearGradient(0,0,0,VH);g.addColorStop(0,"#8fc8ff10");g.addColorStop(1,"#ffcf8a30");cx.fillStyle=g;cx.fillRect(0,0,VW,VH);
 const clima=!urb&&CLIMA[s.map];if(clima){cx.save();cx.globalCompositeOperation="multiply";cx.fillStyle=clima[0];cx.fillRect(0,0,VW,VH);cx.restore();cx.fillStyle=clima[1];cx.fillRect(0,0,VW,VH)}
 if(s.map==="muralhas"){for(let i=0;i<30;i++){const p=bichos[i];cx.globalAlpha=.35+.35*Math.sin(t*2+i);cx.fillStyle="#fff";cx.fillRect(p.a*VW,p.b*VH*.45,2,2)}cx.globalAlpha=1;cx.fillStyle="#fdf3c4";cx.beginPath();cx.arc(VW*.8,VH*.24,Math.min(VW,VH)*.055,0,7);cx.fill()}
 else if(s.map==="telhados"&&!urb){cx.fillStyle="#ffd27aaa";cx.beginPath();cx.arc(VW*.78,VH*.42,Math.min(VW,VH)*.09,0,7);cx.fill()}
 /* raios de sol */
 if(cfgv.qual>1&&!cena_&&s.map!=="muralhas"){cx.save();cx.globalCompositeOperation="lighter";for(let i=0;i<3;i++){cx.fillStyle="rgba(255,226,150,"+(.035+.015*Math.sin(t*.5+i*2))+")";cx.beginPath();const x=VW*(.55+i*.17);cx.moveTo(x,-20);cx.lineTo(x+40,-20);cx.lineTo(x-VW*.3+90,VH);cx.lineTo(x-VW*.3-30,VH);cx.fill()}cx.restore()}
}
const bichos=Array.from({length:40},(_,i)=>({a:Math.random(),b:Math.random(),c:Math.random()}));
function vida(t){
 const q=cfgv.qual;
 if(s.map==="neve"){cx.fillStyle="#fff";for(let i=0;i<[20,40,70,110][q];i++){const p=pingos[i],y=((p.b+t*(.04+p.c*.05))%1)*RS.H,x=((p.a*s.W+Math.sin(t+i)*30+t*s.wind*6)%s.W+s.W)%s.W;cx.beginPath();cx.arc(x,y,1.5+p.c*2,0,7);cx.fill()}return}
 if(!VERDE.includes(s.map))return;
 for(let i=0;i<[3,8,16,26][q];i++){const p=bichos[i],y=((p.b+t*(.02+p.c*.02))%1)*(RS.H-150)+100,x=((p.a*s.W+Math.sin(t*.7+i)*50+t*s.wind*3)%s.W+s.W)%s.W;
  cx.save();cx.translate(x,y);cx.rotate(t*(1+p.c)+i);cx.scale(1,.4+.6*Math.abs(Math.sin(t*1.7+i)));cx.fillStyle=["#7fae3e","#d9a23b","#b4c95a"][i%3];cx.beginPath();cx.ellipse(0,0,6,3,0,0,7);cx.fill();cx.restore()}
 for(let i=0;i<[1,2,4,5][q];i++){const p=bichos[30+i],x=((p.a*s.W+t*(18+p.c*14)*(i&1?1:-1)+Math.sin(t*1.3+i)*40)%s.W+s.W)%s.W,y=300+p.b*260+Math.sin(t*2.1+i*3)*34,b=Math.abs(Math.sin(t*11+i))*.85+.15;
  cx.save();cx.translate(x,y);cx.fillStyle=["#ffb12e","#7ad0ff","#ff7fb0","#fff06a","#c59bff"][i];cx.strokeStyle="#3a1c2c";cx.lineWidth=1;for(const k of[-1,1]){cx.beginPath();cx.ellipse(k*4.5*b,-2,5*b,6,k*.5,0,7);cx.fill();cx.stroke();cx.beginPath();cx.ellipse(k*3*b,4,3.2*b,3.6,-k*.5,0,7);cx.fill();cx.stroke()}cx.fillStyle="#3a1c2c";cx.fillRect(-1,-5,2,11);cx.restore()}
 if(q>0)for(let i=0;i<9;i++){const p=bichos[i+18],x=p.a*s.W+Math.sin(t*(3+p.c*3)+i)*26,y=s.water-40-p.b*120+Math.sin(t*(4+p.c*2)+i*2)*16;cx.fillStyle="#2a1a20aa";cx.fillRect(x,y,2,2);cx.fillStyle="#ffffff66";cx.fillRect(x-2,y-2,2,1);cx.fillRect(x+2,y-2,2,1)}
}
function agua_(t){
 const top=s.water,x0=cam.x-VW/2/cam.z-30,x1=cam.x+VW/2/cam.z+30,y1=Math.max(RS.H+400,cam.y+VH/2/cam.z+30);
 const sy=(top-cam.y)*cam.z+VH/2;
 const onda=(x,k)=>top+Math.sin(x/38+t*2.3+k)*3+Math.sin(x/17-t*3.1)*1.4;
 cx.save();cx.beginPath();cx.moveTo(x0,y1);for(let x=x0;x<=x1;x+=10)cx.lineTo(x,onda(x,0));cx.lineTo(x1,y1);cx.closePath();
 const g=cx.createLinearGradient(0,top,0,top+150);const ag=AGUA[s.map]||["#54c6dcb0","#1f86b8d8","#0b2f5cf5"];g.addColorStop(0,ag[0]);g.addColorStop(.3,ag[1]);g.addColorStop(1,ag[2]);cx.fillStyle=g;cx.fill();
 if(cfgv.qual>0&&sy>0&&sy<VH){cx.clip();cx.setTransform(1,0,0,1,0,0);const Y=Math.round(sy*DPR),band=Math.round(5*DPR),lim=Math.min(cv.height-Y,Math.round(70*DPR*cam.z));
  for(let d=0;d<lim;d+=band){const src=Y-d-band;if(src<0)break;cx.globalAlpha=.34*(1-d/lim);cx.drawImage(cv,0,src,cv.width,band,Math.sin(d*.09/DPR+t*3)*5*DPR,Y+d+4,cv.width,band)}}
 if((s.map==="telhados"||s.map==="cidade")&&cfgv.qual>0){cx.setTransform(1,0,0,1,0,0);cx.globalCompositeOperation="lighter";const Y=sy*DPR,z=cam.z*DPR;
  for(let i=0;i<46;i++){const p=bichos[i%40],px=(((i*.137+p.c)%1)*s.W-cam.x)*cam.z*DPR+cv.width/2,d=(8+(i*29%110))*z,l=(10+p.b*34)*z*(.6+.4*Math.sin(t*2+i));if(px<-l||px>cv.width+l)continue;cx.fillStyle=i%3?"rgba(255,176,70,.34)":"rgba(255,120,190,.28)";cx.fillRect(px-l/2+Math.sin(t*1.6+i)*6*z,Y+d,l,2.4*z)}}
 cx.restore();
 for(const[k,c,l,o] of[[0,"#f2ffffdd",2.6,0],[1.7,"#bff0ff77",1.6,9],[3.1,"#bff0ff44",1.4,21]]){cx.strokeStyle=c;cx.lineWidth=l;cx.setLineDash(o?[18,26]:[]);cx.lineDashOffset=t*(o?14:0)*(k>2?-1:1);cx.beginPath();for(let x=x0;x<=x1;x+=10)cx.lineTo(x,onda(x,k)+o);cx.stroke()}
 cx.setLineDash([]);
 for(let i=0;i<10;i++){const p=bichos[i],ph=(t*.3+p.c)%1;cx.strokeStyle="rgba(220,250,255,"+(.5*(1-ph))+")";cx.lineWidth=1;cx.beginPath();cx.arc(p.a*s.W,top+55-ph*48,1.5+p.b*2,0,7);cx.stroke()}
}
/* limites: o que a câmera segue sozinha, e a folga para o dedo levar tudo para longe dos botões */
function limites(){const hw=VW/2/cam.z,hh=VH/2/cam.z,cheioX=hw*2>=s.W,cheioY=hh*2>=RS.H+200;
 return{x0:cheioX?s.W/2:hw,x1:cheioX?s.W/2:s.W-hw,y0:cheioY?RS.H/2+40:hh-200,y1:cheioY?RS.H/2+40:RS.H-hh+(VH>VW?230:60)}}
function clampCam(){cam.z=clamp(cam.z,Math.max(Math.min(VW/s.W,VH/RS.H)*.8,.22),2.2);const l=limites(),fx=VW*.45/cam.z,fy=VH*.45/cam.z;cam.x=clamp(cam.x,l.x0-fx,l.x1+fx);cam.y=clamp(cam.y,l.y0-fy,l.y1+fy)}

/* projéteis */
function projetil(p,t){
 const w=RS.WEAPONS[p.w],ang=Math.atan2(p.vy,p.vx),im=IMG["w"+p.w],q=cfgv.qual;
 if(p.kind==="ceu"){cx.fillStyle="#1c080640";let y=p.y;while(y<s.water&&!RS.solid(s,p.x,y+40))y+=8;cx.beginPath();cx.ellipse(p.x,y+40,34,8,0,0,7);cx.fill()}
 if(w.id==="pimenta"||w.id==="rojao"||p.kind==="rabo")FX.brilho(cx,p.x,p.y,34,p.kind==="rabo"?"#b77bff":"#ff9a30",.7);
 cx.save();cx.translate(p.x,p.y);
 if(w.id==="estilingue"){cx.rotate(ang);const g=cx.createLinearGradient(-46,0,0,0);g.addColorStop(0,"#fff0");g.addColorStop(1,"#ffffffcc");cx.strokeStyle=g;cx.lineWidth=4;cx.beginPath();cx.moveTo(-46,0);cx.lineTo(-4,0);cx.stroke();cx.fillStyle="#6d6a72";cx.strokeStyle="#2a2430";cx.lineWidth=2;cx.beginPath();cx.ellipse(0,0,7,5.5,p.age*9,0,7);cx.fill();cx.stroke()}
 else if(w.anda){cx.scale(p.vx<0?-1:1,1);cx.rotate(p.chao?Math.sin(p.age*24)*.18:0);cx.drawImage(im,-19,-24+(p.chao?-Math.abs(Math.sin(p.age*14))*4:0),38,38)}
 else if(p.kind==="rabo"){const a=ART.atlas(idx(s.geckos[p.dono]),s.geckos[p.dono].t);cx.rotate(Math.sin(p.age*21)*.45);cx.drawImage(IMG.w6,-20,-20,40,40)}
 else if(w.id==="rojao"){cx.rotate(ang+.75);cx.drawImage(im,-21,-21,42,42)}
 else if(w.id==="marimbondo"){if(p.vx<0)cx.scale(-1,1);cx.drawImage(im,-16,-16+Math.sin(p.age*40)*2,32,32)}
 else if(w.id==="goiabas"){cx.rotate(p.age*6);cx.drawImage(im,-20,-20,40,40)}
 else{const d=p.kind==="ceu"?92:p.filho?17:w.id==="vaso"?36:30;cx.rotate(p.kind==="ceu"?.25+Math.sin(p.age*7)*.12:w.id==="vaso"?p.age*2.6:w.id==="pimenta"?ang+.6:p.age*(p.vx<0?-9:9));cx.drawImage(im,-d/2,-d/2,d,d)}
 cx.restore();
 if(w.quica||w.gruda||p.kind==="rabo"){cx.font="16px Lilita,sans-serif";cx.textAlign="center";cx.lineWidth=4;cx.strokeStyle="#1d1630";cx.strokeText(Math.ceil(p.fuse),p.x,p.y-24);cx.fillStyle=p.fuse<1?"#ff6b6b":"#fff";cx.fillText(Math.ceil(p.fuse),p.x,p.y-24)}
}
function rastro(p){
 const w=RS.WEAPONS[p.w];if(cfgv.calm)return;
 if(w.id==="rojao"){add({x:p.x,y:p.y,vx:rnd(-30,30),vy:rnd(-20,20),t:rnd(.2,.4),fogo:rnd(6,11)});return}
 if(p.preso)return;
 if(w.id==="pimenta"){add({x:p.x+rnd(-4,4),y:p.y+rnd(-4,4),vx:rnd(-20,20),vy:rnd(-30,5),t:rnd(.18,.35),fogo:rnd(7,13)});if(Math.random()<.3)add({x:p.x,y:p.y,vx:0,vy:-15,t:.6,puff:12,a:rnd(0,7),tex:"fumaca"})}
 else if(w.id==="havaiana"){if(Math.random()<.7)add({x:p.x+rnd(-30,30),y:p.y-30,vx:0,vy:-90,t:.25,puff:14,a:rnd(0,7),tex:"poeira"})}
 else if(w.id==="vaso"){if(Math.random()<.35)add({x:p.x,y:p.y,vx:rnd(-20,20),vy:rnd(-10,30),t:.5,g:1,c:"#5b3a26",r:rnd(1.5,3)})}
 else if(w.id==="mamona"){if(Math.random()<.3)add({x:p.x,y:p.y,vx:0,vy:10,t:.35,c:"#a9c94a",r:2})}
 else if(w.id!=="estilingue"&&Math.random()<.35)add({x:p.x,y:p.y,vx:0,vy:-10,t:.4,puff:8,a:rnd(0,7),tex:"poeira"});
}
function particula(p,t){
 const k=clamp(p.t/p.max,0,1);
 if(p.fx)p.fx(cx,k,p);
 else if(p.cipo){const c=p.cipo;cx.lineCap="round";for(const[l,cor]of[[6,"#2e1c0c"],[3,"#6f9a2e"]]){cx.strokeStyle=cor;cx.lineWidth=l;cx.beginPath();cx.moveTo(c.x,c.y);cx.quadraticCurveTo((c.x+c.x2)/2,(c.y+c.y2)/2+20*k,c.x2,c.y2);cx.stroke()}}
 else if(p.tongue){const e=p.tongue,q=Math.sin(Math.min(1,(1-k)*1.6)*Math.PI*.85),x=e.x+(e.x2-e.x)*q,y=e.y+(e.y2-e.y)*q,mx=(e.x+x)/2,my=(e.y+y)/2-14*q;cx.lineCap="round";for(const[c,l] of[["#7a1f45",10],["#ff6f9c",7],["#ffb3c9",2]]){cx.strokeStyle=c;cx.lineWidth=l;cx.beginPath();cx.moveTo(e.x,e.y);cx.quadraticCurveTo(mx,my,x,y);cx.stroke()}cx.fillStyle="#ff6f9c";cx.beginPath();cx.arc(x,y,7.5,0,7);cx.fill()}
 else if(p.boom){const f=Math.min(15,(1-k)*16|0),d=p.r*3.4*(1+(1-k)*.12);cx.drawImage(IMG.explosao,f*192,0,192,192,p.x-d/2,p.y-d/2-(1-k)*10,d,d)}
 else if(p.ring){cx.strokeStyle="rgba(255,245,215,"+k*.85+")";cx.lineWidth=3+k*9;cx.beginPath();cx.arc(p.x,p.y,p.ring*(.4+(1-k)*1.7),0,7);cx.stroke()}
 else if(p.onda){cx.strokeStyle="rgba(235,253,255,"+k+")";cx.lineWidth=2.5;for(const m of[1,.55]){cx.beginPath();cx.ellipse(p.x,p.y+2,(1-k)*80*m+6,(1-k)*9*m+2,0,0,7);cx.stroke()}}
 else if(p.fantasma){const g=p.fantasma;cx.save();cx.globalAlpha=Math.min(1,k*1.6)*.75;cx.translate(p.x+Math.sin(t*5)*5,p.y);if(p.agua)cx.rotate(Math.sin(t*3)*.25);sprite(g,p.agua?ART.Q.afogando:ART.Q.dano);cx.restore();if(p.agua&&Math.random()<.3)add({x:p.x+rnd(-12,12),y:p.y-10,vx:0,vy:-40,t:.5,c:"#e8fbff",r:rnd(1,3)})}
 else if(p.txt){cx.font="22px Lilita,sans-serif";cx.textAlign="center";cx.globalAlpha=Math.min(1,p.t*2);cx.strokeStyle="#1d1630";cx.lineWidth=5;cx.strokeText(p.txt,p.x,p.y);cx.fillStyle=p.c;cx.fillText(p.txt,p.x,p.y);cx.globalAlpha=1}
 else if(p.puff){const d=p.puff*(1.9-k);cx.save();cx.globalAlpha=Math.min(.6,k*.8);cx.translate(p.x,p.y);cx.rotate(p.a+(1-k));cx.drawImage(IMG[p.tex],-d/2,-d/2,d,d);cx.restore()}
 else if(p.fogo){const d=p.fogo*(.6+k);cx.globalCompositeOperation="lighter";cx.globalAlpha=k;cx.drawImage(IMG.clarao,p.x-d,p.y-d,d*2,d*2);cx.fillStyle=k>.5?"#ffd257":"#ff5a1f";cx.beginPath();cx.arc(p.x,p.y,d*.28,0,7);cx.fill();cx.globalAlpha=1;cx.globalCompositeOperation="source-over"}
 else if(p.luz){const d=p.cor?p.luz:p.luz*3.2;cx.globalCompositeOperation="lighter";cx.globalAlpha=k*(p.cor?1:.85);cx.drawImage(IMG.clarao,p.x-d,p.y-d,d*2,d*2);if(p.cor){cx.fillStyle="#c7a2ff";cx.beginPath();cx.arc(p.x,p.y,d*.22,0,7);cx.fill()}cx.globalAlpha=1;cx.globalCompositeOperation="source-over"}
 else if(p.faisca){cx.globalCompositeOperation="lighter";cx.strokeStyle="rgba(255,"+(130+120*k|0)+",60,"+k+")";cx.lineWidth=2.2;cx.beginPath();cx.moveTo(p.x,p.y);cx.lineTo(p.x-p.vx*.03,p.y-p.vy*.03);cx.stroke();cx.globalCompositeOperation="source-over"}
 else if(p.debris||p.caco){const d=p.debris||p.caco;cx.save();cx.globalAlpha=Math.min(1,p.t*3);cx.translate(p.x,p.y);cx.rotate(p.a+p.va*(p.max-p.t));cx.beginPath();cx.moveTo(-d/2,-d*.35);cx.lineTo(d*.2,-d/2);cx.lineTo(d/2,d*.15);cx.lineTo(-d*.1,d*.45);cx.closePath();
  if(p.caco){cx.fillStyle="#c8623a";cx.fill()}else if(p.planta){cx.fillStyle="#6aa63e";cx.fill()}else{cx.clip();cx.drawImage(IMG.tijolo,p.u,p.v,64,64,-d/2,-d/2,d,d)}cx.strokeStyle="#2a0d08aa";cx.lineWidth=1;cx.stroke();cx.restore()}
 else{cx.globalAlpha=Math.min(1,p.t*3);cx.fillStyle=p.c;cx.beginPath();cx.arc(p.x,p.y,p.r,0,7);cx.fill();if(p.gota){cx.fillStyle="#fff";cx.fillRect(p.x-1,p.y-p.r,1.5,1.5)}cx.globalAlpha=1}
}
function draw(t){
 cx.setTransform(DPR,0,0,DPR,0,0);
 const S=s||demo;
 if(!S){cx.fillStyle="#1d1630";cx.fillRect(0,0,VW,VH);return}
 const real=s;s=S;
 if(!real){cam.z=clamp(VH/470,.7,1.5);cam.x=s.W/2+Math.sin(t*.07)*(s.W/2-VW/2/cam.z-40);cam.y=560}
 clampCam();fundo(t);
 const sx=shake>.3?rnd(-shake,shake):0,sy=shake>.3?rnd(-shake,shake):0;shake*=.9;
 cx.save();cx.translate(VW/2+sx,VH/2+sy);cx.scale(cam.z,cam.z);cx.translate(-cam.x,-cam.y);
 cx.drawImage(terr,0,0);
 if(s.zona&&real)FX.zona(cx,s.zona,t);
 FX.decor(cx,t);
 for(const o of s.objs||[])FX.objeto(cx,o,t);
 for(const f of s.fedor||[])FX.fedor(cx,f,t);
 for(const g of s.geckos)if(!g.dead)gecko(g,t);
 for(const g of s.geckos)if(!g.dead&&real)rotulo(g,t);
 for(const p of s.shots)projetil(p,t);
 for(const p of parts)particula(p,t);
 vida(t);
 if(!cfgv.calm)FX.clima(cx,s.map,t,{x:cam.x-VW/2/cam.z,y:cam.y-VH/2/cam.z,w:VW/cam.z,h:VH/cam.z,m:cx.getTransform()},cfgv.qual);
 if(real)raios(t);
 if(balao&&real){const g=s.geckos[balao.g];if(!g.dead){cx.save();cx.translate(g.x,g.y-78);cx.scale(1/clamp(cam.z,.8,1.4),1/clamp(cam.z,.8,1.4));cx.font="14px Lilita,sans-serif";cx.textAlign="center";cx.textBaseline="middle";const l=cx.measureText(balao.t).width+18;cx.fillStyle="#fff8e6";cx.strokeStyle="#1d1630";cx.lineWidth=2.5;round(-l/2,-13,l,25,11);cx.stroke();cx.fill();cx.beginPath();cx.moveTo(-6,11);cx.lineTo(0,20);cx.lineTo(6,11);cx.fill();cx.fillStyle="#1d1630";cx.fillText(balao.t,0,0);cx.restore()}}
 if(real)for(const k in papos){const p=papos[k],g=s.geckos[p.g];if(!g||g.dead)continue;cx.save();cx.translate(g.x,g.y-(g===s.cur?104:80));cx.scale(1/clamp(cam.z,.8,1.4),1/clamp(cam.z,.8,1.4));cx.textAlign="center";cx.textBaseline="middle";
  if(p.grande){const e=1+Math.max(0,p.time-2.7)*1.6;cx.font=34*e+"px sans-serif";cx.fillText(p.t,0,-8+Math.sin(p.time*9)*3)}
  else{cx.font="14px Lilita,sans-serif";const l=cx.measureText(p.t).width+18;cx.fillStyle=CORES[k];cx.strokeStyle="#1d1630";cx.lineWidth=2.5;round(-l/2,-14,l,26,12);cx.stroke();cx.fill();cx.fillStyle="#fff";cx.strokeText(p.t,0,0);cx.fillText(p.t,0,0)}cx.restore()}
 if(real&&aim&&s.state==="play")preview();
 if(real)alcance(t);
 agua_(t);
 cx.restore();
 frente(t);ventania(t);
 if(real)tempestade(t);
 if(real)aviso_raio(t);
 if(flash>.02){cx.fillStyle="rgba(255,236,190,"+Math.min(.45,flash)+")";cx.fillRect(0,0,VW,VH);flash*=.82}
 if(real)minimap();
 s=real;
}
/* o vento aparece na tela: riscos e folhas correndo, mais e mais rápidos quanto mais forte */
function ventania(t){
 const v=Math.abs(s.wind);if(!v||cfgv.calm)return;const d=s.wind>0?1:-1,n=Math.min(34,Math.round(v*1.7)),vel=60+v*34;
 cx.lineCap="round";
 for(let i=0;i<n;i++){const p=pingos[i+100],l=18+v*3*(.5+p.c),x=((((p.a*(VW+200)+d*t*vel*(.7+p.c*.6))%(VW+200))+VW+200)%(VW+200))-100,y=p.b*VH*.85+Math.sin(t*3+i)*7;
  cx.strokeStyle="rgba(255,255,255,"+(.18+p.c*.28)+")";cx.lineWidth=1.4+p.c*1.4;cx.beginPath();cx.moveTo(x-d*l,y);cx.quadraticCurveTo(x-d*l*.4,y-5,x,y);cx.stroke();
  if(i%4===0){cx.save();cx.translate(x+d*6,y);cx.rotate(t*6*d+i);cx.fillStyle=["#9ccc4a","#e0a83e","#d96b3b"][i%3];cx.beginPath();cx.ellipse(0,0,5.5,2.8,0,0,7);cx.fill();cx.restore()}}
}
/* raio fora da tela: seta na borda mostrando para que lado ele está */
function aviso_raio(t){
 const r=s.raio;if(!r||r.caiu||s.state==="over")return;
 const x=(r.x-cam.x)*cam.z+VW/2,y=(r.y-cam.y)*cam.z+VH/2;if(x>20&&x<VW-20&&y>20&&y<VH-20)return;
 const px=clamp(x,34,VW-34),py=clamp(y,120,VH-130),a=Math.atan2(y-py,x-px),p=1+Math.sin(t*9)*.12;
 cx.save();cx.translate(px,py);cx.scale(p,p);cx.fillStyle="#ffe446";cx.strokeStyle="#1d1630";cx.lineWidth=3;cx.beginPath();cx.arc(0,0,18,0,7);cx.fill();cx.stroke();
 cx.save();cx.rotate(a);cx.beginPath();cx.moveTo(30,0);cx.lineTo(19,-9);cx.lineTo(19,9);cx.closePath();cx.fill();cx.stroke();cx.restore();cx.fillStyle="#1d1630";cx.font="20px Lilita,sans-serif";cx.textAlign="center";cx.textBaseline="middle";cx.fillText("⚡",0,1);cx.restore();
}
/* uma faixa só para os avisos. Prioridade: fugir do raio, de quem é a vez, mensagem, raio marcado, dica da arma.
   O relógio de cada aviso só corre enquanto ele está na tela. */
let vezDe="",vezT=0,dicaArma=0,faixaT=0;
let presas=0;try{presas=+localStorage.getItem("rabo_presas")||0}catch(e){}
function faixas(){
 const al=$("alerta"),vz=$("vez"),mg=$("msg"),da=$("armadica"),agora=performance.now(),dt=Math.min(.1,(agora-faixaT)/1000)||0;faixaT=agora;
 if(!s||s.state==="over"||paused){al.hidden=vz.hidden=mg.hidden=da.hidden=true;segurando=null;$("stick").classList.remove("corre");return}
 const chave=s.turns+":"+s.cur.id;
 if(chave!==vezDe){vezDe=chave;const g=s.cur,bot=s.teams[g.t].bot,meu=net?g.t===net.team:!bot;
  vz.style.setProperty("--c",CORES[g.t]);vz.textContent=(net&&meu?"SUA VEZ, ":"VEZ DE ")+g.nome.toUpperCase();vezT=1.3;
  if(meu&&navigator.vibrate)try{navigator.vibrate(60)}catch(_){}}
 const r=s.raio,fuga=s.state==="fuga";let txt="",sub_="";
 if(r&&!r.caiu){
  const meus=s.geckos.filter(g=>!g.dead&&(net?g.t===net.team:!s.teams[g.t].bot)&&Math.hypot(g.x-r.x,g.y-r.y)<PERIGO);
  if(fuga){const na=s.fugaIds.map(i=>s.geckos[i]).filter(g=>!g.dead&&(net?g.t===net.team:!s.teams[g.t].bot));
   if(na.length){const risco=na.filter(g=>Math.hypot(g.x-r.x,g.y-r.y)<PERIGO);txt=risco.length?"⚡ CORRE! "+Math.ceil(s.fuga):"✔ SALVO!";sub_=risco.length?"saia do círculo vermelho":""}}
  else if(meus.length)txt="⚡ Raio no fim da vez";
 }
 al.className=fuga&&txt?"fuga"+(txt[0]==="✔"?" salvo":""):"";
 if(txt&&al.dataset.k!==txt+sub_){al.dataset.k=txt+sub_;al.innerHTML="";const b=document.createElement("b"),sm=document.createElement("small");b.textContent=txt;sm.textContent=sub_;al.append(b,sm)}
 /* primeira partida: uma linha de como atirar, até a pessoa mirar */
 const w=RS.WEAPONS[s.weapon],novato=ensina>0&&segurando===null&&dicaArma<=0&&humano()&&s.state==="play"&&!noMapa(w)&&!botao(w);
 if(ensina>0&&(aim&&humano()||s.state==="over"))aprendeu();
 if(novato){da.firstChild.textContent="";da.lastChild.textContent="Toque na lagartixa, puxe para trás e solte"}
 const qual=fuga&&txt?al:segurando!==null?da:vezT>0?vz:msgT>0?mg:txt?al:dicaArma>0||novato&&ensina>0?da:null;
 for(const el of[al,vz,mg,da])el.hidden=el!==qual;
 if(vezT>0)vezT-=dt;
 if(qual===mg)msgT-=dt;else if(qual===da&&segurando===null){if(novato){ensina-=dt;if(ensina<=0)aprendeu()}else dicaArma-=dt}
 $("stick").classList.toggle("corre",fuga&&fugindo());
}
function limpaAvisos(){msgT=vezT=dicaArma=0;vezDe="";for(const k of["alerta","vez","msg","armadica"])$(k).hidden=true;$("mais").hidden=true}
/* folhagem em primeiro plano, só nos cantos */
function frente(t){
 const im=IMG.frente;if(!im.width||cfgv.qual===0||!VERDE.includes(s.map))return;
 const h=Math.min(VH*.34,VW*.3),w=h*1.6,sw=Math.sin(t*.9)*3,iw=im.width*.3,ih=im.height*.55;
 cx.globalAlpha=.92;cx.drawImage(im,0,im.height-ih,iw,ih,-w*.28+sw,VH-h*.62,w,h);cx.drawImage(im,im.width-iw,im.height-ih,iw,ih,VW-w*.72-sw,VH-h*.62,w,h);cx.globalAlpha=1;
}
function preview(){
 const g=s.cur,w=RS.WEAPONS[s.weapon],dx=Math.cos(aim.ang),dy=Math.sin(aim.ang);cx.fillStyle="#fff";cx.strokeStyle="#1d1630";cx.lineWidth=1.5;
 const ponto=(x,y,r)=>{cx.beginPath();cx.arc(x,y,Math.max(1.5,r),0,7);cx.fill();cx.stroke()};
 if(botao(w))return;
 if(w.kind==="cava"){for(let d=20;d<=180;d+=20)ponto(g.x+dx*d,g.y+dy*d,4);return}
 if(w.kind==="melee"||w.kind==="rabo"){for(let d=28;d<=80;d+=11)ponto(g.x+dx*d,g.y+dy*d,3);return}
 const p=RS.launch(s,s.weapon,aim.ang,aim.pow);
 for(let i=1;i<=36;i++){const r=RS.shotStep(s,p,true);if(i%4===0&&i>4)ponto(p.x,p.y,4-i/14);if(r)break}
 cx.fillStyle="#1d1630";round(g.x-24,g.y+25,48,9,4);cx.fill();cx.fillStyle=aim.pow>.75?"#ff6b4a":"#ffd23f";round(g.x-23,g.y+26,46*aim.pow,7,3);cx.fill();
}
function minimap(){
 const mw=Math.min(112,VW*.2),k=mw/s.W,mh=RS.H*k;
 if(miniDirty){mini=document.createElement("canvas");mini.width=mw;mini.height=mh;const m=mini.getContext("2d");m.drawImage(terr,0,0,mw,mh);miniDirty=false}
 const x=VW-mw-10,y=miniY;
 const fim=Math.round(y+mh+10);if(fim!==mapaFim){mapaFim=fim;document.documentElement.style.setProperty("--mapafim",fim+"px")}
 cx.save();if(document.body.classList.contains("olhando"))cx.globalAlpha=.12;
 cx.fillStyle="#1d163088";round(x-3,y-3,mw+6,mh+6,7);cx.fill();cx.drawImage(mini,x,y,mw,mh);
 cx.fillStyle="#35b6e0aa";cx.fillRect(x,y+s.water*k,mw,mh-s.water*k);
 for(const g of s.geckos)if(!g.dead){cx.fillStyle=CORES[g.t];const r=g===s.cur?3.5:2.2;cx.beginPath();cx.arc(x+g.x*k,y+g.y*k,r,0,7);cx.fill()}
 cx.strokeStyle="#fff9";cx.lineWidth=1;cx.strokeRect(x+(cam.x-VW/2/cam.z)*k,y+(cam.y-VH/2/cam.z)*k,VW/cam.z*k,VH/cam.z*k);
 cx.restore();
}
const caras={};
function cara(t){const g=s.geckos.find(q=>q.t===t);if(!g)return"";const k=idx(g)+":"+t;if(caras[k])return caras[k];const at=ART.atlas(idx(g),t);if(!at)return"";
 const c=document.createElement("canvas"),e=ART.ponto(idx(g),0).olho;c.width=c.height=72;c.getContext("2d").drawImage(at,e[0]-62,e[1]-58,104,104,0,0,72,72);return caras[k]=c.toDataURL()}
/* relógio da vez: anel que esvazia, com os segundos no meio. O total é o primeiro valor visto em cada fase. */
let relFase="",relTotal=1;
function relogio(){
 const el=$("time");if(!el.firstChild)el.innerHTML="<b></b><small></small>";   /* página antiga em cache */
 const conta=s.state==="play"?s.timer:s.state==="retreat"?s.retreat:s.state==="fuga"?s.fuga:null,fase=s.turns+s.state;
 if(fase!==relFase){relFase=fase;relTotal=s.state==="play"?30:Math.max(1,conta||1)}
 if(conta>relTotal)relTotal=conta;
 const seg=conta===null?"…":""+Math.ceil(conta),rot=s.state==="retreat"?"fuja":s.state==="fuga"?"raio":"",frac=conta===null?0:Math.round(conta/relTotal*200)/200,k=seg+rot+frac;
 if(el.dataset.k===k)return;el.dataset.k=k;
 el.firstChild.textContent=seg;el.lastChild.textContent=rot;el.style.setProperty("--f",Math.max(0,frac));
 el.classList.toggle("pressa",!!rot||conta!==null&&conta<8);el.setAttribute("aria-label",conta===null?"esperando":seg+" segundos"+(rot?" ("+rot+")":""));
}
/* vento: biruta que levanta conforme a força e até quatro setas no sentido em que sopra */
function vento(){
 const el=$("wind"),k=s.wind+":"+!!cfgv.calm;if(el.dataset.k===k)return;el.dataset.k=k;
 const v=Math.abs(s.wind),nivel=!v?0:v<4?1:v<7?2:v<11?3:4,cor=["#cfd6de","#8ee85a","#ffd23f","#ff9a3c","#ff5d73"][nivel];
 el.style.setProperty("--v",cor);el.style.setProperty("--queda",[78,42,24,10,0][nivel]+"deg");el.style.setProperty("--ritmo",[1,1,.75,.5,.32][nivel]+"s");
 el.className=(s.wind<0?"esq":"")+(cfgv.calm?" calmo":"")+" n"+nivel;
 el.setAttribute("aria-label",v?"vento "+["","fraco","médio","forte","de tempestade"][nivel]+" para a "+(s.wind>0?"direita":"esquerda"):"sem vento");
 el.innerHTML=`<svg viewBox="0 0 32 30" aria-hidden="true"><path class="mastro" d="M4 3v25"/><g class="cai"><g class="abana"><path fill="#ff7a2f" d="M5 3l7 1v10l-7 1z"/><path fill="#fff" d="M12 4l6 1v8l-6 1z"/><path fill="#ff7a2f" d="M18 5l6 1v6l-6 1z"/><path fill="#fff" d="M24 6l5 .8v4.4l-5 .8z"/></g></g></svg><span>${v?`<span class="setas">${[1,2,3,4].map(q=>`<i class="${q<=nivel?"on":""}" style="animation-delay:${q*.1}s"></i>`).join("")}</span>`:""}<small>${v?"vento":"sem vento"}</small></span>`;
}
/* símbolo de cada bando desenhado (não é letra da fonte, para ficar sempre centrado) */
const FORMAS=['<circle cx="5" cy="5" r="3.8"/>','<path d="M5 .9 9.4 8.6H.6Z"/>','<path d="M1.5 1.5h7v7h-7z"/>','<path d="M5 .4 9.6 5 5 9.6.4 5Z"/>','<path d="M5 .3 6.4 3.4l3.3.3-2.5 2.3.7 3.4L5 7.6 2.1 9.4l.7-3.4L.3 3.7l3.3-.3Z"/>','<path d="M3.4.8h3.2v2.6h2.6v3.2H6.6v2.6H3.4V6.6H.8V3.4h2.6Z"/>'];
function forma(i,x,y){
 const P=[null,[[0,-4.6],[4.6,3.6],[-4.6,3.6]],[[-3.5,-3.5],[3.5,-3.5],[3.5,3.5],[-3.5,3.5]],[[0,-4.8],[4.8,0],[0,4.8],[-4.8,0]],Array.from({length:10},(_,k)=>{const a=k*Math.PI/5-Math.PI/2,q=k%2?2.2:5;return[Math.cos(a)*q,Math.sin(a)*q]}),[[-1.6,-4.3],[1.6,-4.3],[1.6,-1.6],[4.3,-1.6],[4.3,1.6],[1.6,1.6],[1.6,4.3],[-1.6,4.3],[-1.6,1.6],[-4.3,1.6],[-4.3,-1.6],[-1.6,-1.6]]][i];
 cx.beginPath();if(P)P.forEach(([a,b],k)=>cx[k?"lineTo":"moveTo"](x+a,y+b));else cx.arc(x,y,3.8,0,7);cx.closePath();cx.fill();
}
let usarAntes=false;
function hud(){
 const key=s.teams.map((t,i)=>{const gs=s.geckos.filter(g=>g.t===i);return Math.round(gs.reduce((a,g)=>a+g.hp,0)/gs.length)}).join()+"|"+s.turn+"|"+s.teams.map((q,i)=>{const p=RS.proxima(s,i);return p?p.nome:""}).join();
 if($("teams").dataset.k!==key){$("teams").dataset.k=key;$("teams").dataset.n=s.teams.length;$("teams").classList.toggle("muitos",s.teams.length>2);requestAnimationFrame(medidas);$("teams").innerHTML=key.split("|")[0].split(",").map((v,i)=>`<div class="team${i===s.turn?" vez":""}" style="--c:${CORES[i]}"><img class="cara" src="${cara(i)}" alt=""><p><span><svg class="simb" viewBox="0 0 10 10" width="10" height="10" aria-hidden="true">${FORMAS[i]}</svg><b class="n">${s.teams[i].nome.slice(5)}${s.teams[i].bot?" <em>robô</em>":""}</b></span><small>${RS.proxima(s,i)?"» "+RS.proxima(s,i).nome:"fora"}</small></p><div class="bar"><i style="width:${v}%"></i></div></div>`).join("")}
 relogio();vento();
 const meu=meuBando(),minha=meu===s.turn,i=minha||meu<0?s.weapon:(jeito[meu]||0),dono=meu<0?s.turn:meu;
 const w=RS.WEAPONS[i],n=s.teams[dono].ammo[i],key2=i+":"+n+":"+minha;
 if($("wbtn").dataset.k!==key2){$("wbtn").dataset.k=key2;$("wbtn").innerHTML=`<i class="ico"><img src="assets/weapons/${i}.webp" alt=""><em>${n<99?n:"∞"}</em></i><span>${w.nome}<small>${minha||meu<0?"⇄ tocar para trocar":"no jeito p/ sua vez"}</small></span>`}
 const mudouBarra=$("slots").dataset.k;barra(i,dono);if(mudouBarra!==$("slots").dataset.k||document.body.classList.contains("usar")!==usarAntes){usarAntes=document.body.classList.contains("usar");requestAnimationFrame(medidas)}
 /* o botão só existe para o que não se arrasta: tomar, usar */
 const at=RS.WEAPONS[s.weapon],usa=botao(at),ft=at.kind==="cura"?"TOMAR":"USAR";if($("fire").textContent!==ft)$("fire").textContent=ft;
 const pend=humano()&&!!s.cur.lingua,jt=pend?"SOLTAR":"PULAR";if($("jump").textContent!==jt){$("jump").textContent=jt;$("jump").classList.toggle("solta",pend)}
 $("fire").classList.toggle("sem",!usa);document.body.classList.toggle("usar",usa);
}
/* controles */
let joy={x:0,y:0},keys={},joyId=null,fireDrag=null,drag=null,pinch=0;const ptr=new Map();
const stick=$("stick"),knob=$("knob");
function joyMove(e){const r=stick.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2,l=Math.hypot(x,y),m=Math.min(l,44);joy=l<10?{x:0,y:0}:{x:x/l*Math.min(1,l/30),y:y/l*Math.min(1,l/30)};knob.style.transform=l?`translate(${x/l*m}px,${y/l*m}px)`:""}
function joyEnd(e){if(e&&e.pointerId!==joyId)return;joyId=null;joy={x:0,y:0};knob.style.transform=""}
stick.addEventListener("pointerdown",e=>{e.preventDefault();unlock();joyId=e.pointerId;stick.setPointerCapture(joyId);cam.free=false;joyMove(e)});
stick.addEventListener("pointermove",e=>{if(e.pointerId===joyId)joyMove(e)});
for(const n of["pointerup","pointercancel","lostpointercapture"])stick.addEventListener(n,joyEnd);
function pull(dx,dy,max){const l=Math.hypot(dx,dy);return l<20?null:{ang:Math.atan2(dy,dx),pow:clamp((l-20)/max,.05,1)}}
const noMapa=w=>["ceu","tele","obra","cipo","troca","lingua"].includes(w.kind);
const botao=w=>["cura","item","escudo","mina","tremor"].includes(w.kind);
/* qual bando escolhe arma neste aparelho: o seu; no mesmo celular, o próximo de pessoa */
function meuBando(){if(!s)return-1;if(net)return net.team;const n=s.teams.length;for(let k=0;k<n;k++){const t=(Math.max(0,s.turn)+k)%n;if(!s.teams[t].bot&&s.geckos.some(g=>g.t===t&&!g.dead))return t}return-1}
/* arma escolhida com antecedência entra sozinha quando a vez começa */
const jeito={};let posta=-1;
function prepara(){
 if(!humano()||s.state!=="play"||posta===s.turns)return;posta=s.turns;const t=s.turn,i=jeito[t]||0;
 if(i&&s.teams[t].ammo[i]>0)act("wpn",i);else{jeito[t]=0;if(net&&s.weapon)act("wpn",0)}
}
const fb=$("fire");
fb.addEventListener("pointerdown",e=>{e.preventDefault();unlock();if(!humano()||s.state!=="play")return;const w=RS.WEAPONS[s.weapon];if(noMapa(w)){say("Toque no lugar do mapa");return}if(botao(w)){act("fire",0,1);return}fb.setPointerCapture(e.pointerId);fireDrag={id:e.pointerId,x:e.clientX,y:e.clientY};say("Arraste para onde quer atirar")});
fb.addEventListener("pointermove",e=>{if(fireDrag&&e.pointerId===fireDrag.id){aim=pull(e.clientX-fireDrag.x,e.clientY-fireDrag.y,110);if(aim)s.cur.face=Math.cos(aim.ang)<0?-1:1}});
function shoot(){const a=aim;aim=null;msgT=0;if(a&&humano()){cam.free=false;act("fire",a.ang,a.pow)}}
fb.addEventListener("pointerup",e=>{if(fireDrag&&e.pointerId===fireDrag.id){fireDrag=null;shoot()}});
fb.addEventListener("pointercancel",()=>{fireDrag=null;aim=null});
const world=(x,y)=>({x:(x-VW/2)/cam.z+cam.x,y:(y-VH/2)/cam.z+cam.y});
cv.addEventListener("pointerdown",e=>{unlock();if(!s)return;try{cv.setPointerCapture(e.pointerId)}catch(_){}ptr.set(e.pointerId,{x:e.clientX,y:e.clientY});
 if(ptr.size===2){const[a,b]=[...ptr.values()];pinch=Math.hypot(a.x-b.x,a.y-b.y);drag=null;aim=null;return}
 const g=s.cur,w=RS.WEAPONS[s.weapon],mine=humano()&&s.state==="play"&&!noMapa(w)&&!botao(w)&&Math.hypot(e.clientX-((g.x-cam.x)*cam.z+VW/2),e.clientY-((g.y-cam.y)*cam.z+VH/2))<70;
 drag={id:e.pointerId,x:e.clientX,y:e.clientY,lx:e.clientX,ly:e.clientY,aim:mine,moved:false}});
cv.addEventListener("pointermove",e=>{if(!ptr.has(e.pointerId))return;ptr.set(e.pointerId,{x:e.clientX,y:e.clientY});
 if(ptr.size===2){const[a,b]=[...ptr.values()],d=Math.hypot(a.x-b.x,a.y-b.y);if(pinch)cam.z*=d/pinch;pinch=d;return}
 if(!drag||drag.id!==e.pointerId)return;if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>10)drag.moved=true;
 if(drag.aim){aim=humano()?pull(drag.x-e.clientX,drag.y-e.clientY,Math.min(150,VH*.3)):null;if(aim)s.cur.face=Math.cos(aim.ang)<0?-1:1}
 else if(drag.moved){document.body.classList.add("olhando");cam.x-=(e.clientX-drag.lx)/cam.z;cam.y-=(e.clientY-drag.ly)/cam.z;cam.free=true}
 drag.lx=e.clientX;drag.ly=e.clientY});
function up(e){document.body.classList.remove("olhando");ptr.delete(e.pointerId);if(ptr.size<2)pinch=0;if(!drag||drag.id!==e.pointerId)return;const d=drag;drag=null;
 if(e.type==="pointercancel"){aim=null;return}if(d.aim){shoot();return}
 if(!d.moved&&humano()){if(noMapa(RS.WEAPONS[s.weapon])){const p=world(e.clientX,e.clientY);cam.free=false;act("target",p.x,p.y)}}}
cv.addEventListener("pointerup",up);cv.addEventListener("pointercancel",up);
cv.addEventListener("wheel",e=>{e.preventDefault();cam.z*=e.deltaY<0?1.1:.9},{passive:false});
function pular(){unlock();if(humano()||fugindo()){cam.free=false;act("jump")}}
$("jump").addEventListener("pointerdown",e=>{e.preventDefault();pular()});
const TIPO={item:"ajuda",escudo:"defesa",cipo:"movimento",lingua:"movimento",cava:"movimento",mina:"armadilha",tremor:"em todos",troca:"toque no alvo",proj:"Arremesso",melee:"Corpo a corpo",rabo:"Especial",ceu:"Ataque do céu",tele:"Movimento",obra:"Construção",cura:"Vida"};
function escolhe(i){
 if(!s||s.state==="over")return;const meu=meuBando();if(meu<0||s.teams[meu].ammo[i]<=0)return;const agora=meu===s.turn&&s.state==="play"&&humano(),w=RS.WEAPONS[i];
 jeito[meu]=i;ART.play("s_selecao","efeitos",.7);aim=null;close();$("wbtn").dataset.k="";$("slots").dataset.k="";
 if(agora){act("wpn",i);posta=s.turns}else nomeRapido(w.nome+" no jeito")
}
/* ordem das armas escolhida pela pessoa (guardada por nome, para sobreviver a armas novas) */
let minhaOrdem=[];try{minhaOrdem=JSON.parse(localStorage.getItem("rabo_ordem"))||[]}catch(e){}
function ordem(){const l=minhaOrdem.map(id=>RS.WEAPONS.findIndex(w=>w.id===id)).filter((n,k,v)=>n>=0&&v.indexOf(n)===k);RS.WEAPONS.forEach((w,n)=>{if(!l.includes(n))l.push(n)});if(!minhaOrdem.length){l.splice(l.indexOf(RS.GANCHO),1);l.splice(1,0,RS.GANCHO)}return l}
function guardaOrdem(l){minhaOrdem=l?l.map(n=>RS.WEAPONS[n].id):[];try{localStorage.setItem("rabo_ordem",JSON.stringify(minhaOrdem))}catch(e){}$("slots").dataset.k="";$("slots").scrollLeft=0}
const comoUsar=w=>w.kind==="lingua"?"toque onde a língua deve grudar":noMapa(w)?"toque no lugar do mapa":botao(w)?"toque em "+(w.kind==="cura"?"TOMAR":"USAR"):"toque na lagartixa, puxe para trás e solte";
/* a explicação da arma só existe enquanto o dedo (ou o mouse) está nela */
let segurando=null;
function explica(n){const w=RS.WEAPONS[n],el=$("armadica");el.firstChild.textContent=w.nome;el.lastChild.textContent=w.desc+" · "+comoUsar(w);segurando=n}
function largou(){if(segurando===null)return;segurando=null;$("armadica").hidden=true}
for(const n of["pointerup","pointercancel","blur"])addEventListener(n,largou);
/* ao trocar de arma, só o nome, por um segundo */
let nomeFim=0;
function nomeRapido(txt){const el=$("armanome");el.textContent=txt;el.classList.add("vis");clearTimeout(nomeFim);nomeFim=setTimeout(()=>el.classList.remove("vis"),1000)}
/* como atirar: só na primeira partida de quem nunca jogou, e some assim que começa a mirar */
let ensina=0;try{ensina=localStorage.getItem("rabo_primeira")||localStorage.getItem("rabo_dicas")?0:6}catch(e){}
function aprendeu(){ensina=0;try{localStorage.setItem("rabo_primeira","1")}catch(e){}}
/* barra de armas: as que ainda têm munição, a escolhida em destaque */
function barra(i,dono){
 const am=s.teams[dono].ammo,k=dono+":"+i+":"+am.join();if($("slots").dataset.k===k)return;const mudou=$("slots").dataset.i!==String(i);$("slots").dataset.k=k;$("slots").dataset.i=i;
 const x=$("slots").scrollLeft;$("slots").innerHTML="";
 for(const n of ordem()){const w=RS.WEAPONS[n];if(!(am[n]>0))continue;const b=document.createElement("button");b.title=w.nome;if(n===i)b.className="on";b.innerHTML=`<img src="assets/weapons/${n}.webp" alt="${w.nome}" draggable="false"><em>${am[n]<99?am[n]:"∞"}</em>`;
  /* segurar o quadro mostra a explicação sem trocar de arma; soltar esconde */
  let seg=0,longo=false;const solta=()=>clearTimeout(seg);
  b.onpointerdown=()=>{longo=false;seg=setTimeout(()=>{longo=true;explica(n)},350)};
  b.onpointerup=b.onpointercancel=()=>{solta();largou()};b.onpointerleave=()=>{solta();largou()};
  b.onpointerenter=e=>{if(e.pointerType==="mouse")explica(n)};b.oncontextmenu=e=>e.preventDefault();
  b.onclick=e=>{solta();if(longo){longo=false;return}escolhe(n)};$("slots").appendChild(b)}
 $("slots").scrollLeft=x;if(mudou)nomeRapido(RS.WEAPONS[i].nome);const on=$("slots").querySelector(".on");if(mudou&&on){const l=on.offsetLeft-$("slots").offsetLeft;if(l<$("slots").scrollLeft||l+on.offsetWidth>$("slots").scrollLeft+$("slots").clientWidth)$("slots").scrollLeft=l-$("slots").clientWidth/2+on.offsetWidth/2}
}
/* organizar: toque numa arma e depois no lugar onde ela deve ficar */
let pegou=-1,organizando=false;
function organiza(){
 organizando=true;const box=$("weps");box.innerHTML="";box.classList.add("org");$("armastit").textContent="Minha ordem";
 $("armassub").textContent=pegou<0?"Toque numa arma e depois no lugar onde ela deve ficar.":"Agora toque no lugar para "+RS.WEAPONS[pegou].nome+".";
 const l=ordem();l.forEach((n,k)=>{const w=RS.WEAPONS[n],b=document.createElement("button");if(n===pegou)b.className="on";b.innerHTML=`<em>${k+1}</em><img src="assets/weapons/${n}.webp" alt=""><span>${w.nome}</span>`;
  b.onclick=()=>{if(pegou<0)pegou=n;else{if(pegou!==n){const de=l.indexOf(pegou),para=k;l.splice(de,1);l.splice(para,0,pegou);guardaOrdem(l);ART.play("s_selecao","efeitos",.6)}pegou=-1}const y=$("arsenal").scrollTop;organiza();$("arsenal").scrollTop=y};box.appendChild(b)});
 $("orgbt").textContent="✓ Pronto";$("orgzera").hidden=false;
}
function sai_organizar(){organizando=false;pegou=-1;$("weps").classList.remove("org");$("orgbt").textContent="⇅ Organizar";$("orgzera").hidden=true}
function arsenal(){
 if(!s||s.state==="over")return;const meu=meuBando();if(meu<0)return;const agora=meu===s.turn&&s.state==="play"&&humano();
 sai_organizar();const box=$("weps");box.innerHTML="";$("armastit").textContent=agora?"Armas":"Deixe no jeito";
 $("armassub").textContent=agora?"Toque para usar agora.":"A arma escolhida entra sozinha quando for a sua vez ("+s.teams[meu].nome.replace("Time ","")+").";
 ordem().forEach(i=>{if(i===RS.GANCHO&&!s.gancho)return;const w=RS.WEAPONS[i],b=document.createElement("button"),n=s.teams[meu].ammo[i];b.disabled=n<=0;if(i===(agora?s.weapon:jeito[meu]||0))b.className="on";
  b.innerHTML=`<img src="assets/weapons/${i}.webp" alt=""><span><b>${w.nome}</b><i>${TIPO[w.kind]} · ${n<99?"×"+n:"à vontade"}${w.dano?" · dano "+w.dano:""}</i><small>${w.desc}</small></span>`;
  b.onclick=()=>{jeito[meu]=i;ART.play("s_selecao","efeitos",.7);aim=null;close();$("wbtn").dataset.k="";
   if(agora&&humano()&&s.turn===meu){act("wpn",i);posta=s.turns}else nomeRapido(w.nome+" no jeito")};box.appendChild(b)});
 paused=!net;$("arsenal").classList.add("show");
}
const fecha=()=>{window.PiscaShare&&PiscaShare.fechar&&PiscaShare.fechar();ART.congela(false);document.querySelectorAll(".screen").forEach(e=>e.classList.remove("show"))};
function close(){paused=false;fecha()}
function cheia(){if(matchMedia("(pointer:coarse)").matches)tela_cheia(true)}
function tela(id){fecha();$(id).classList.add("show");ART.play("s_selecao","efeitos",.5)}
function pause(){if(!s||s.state==="over")return;paused=true;aim=null;joyEnd();keys={};$("pausatit").textContent=net?"Menu":"Pausa";$("pausaonline").hidden=!net;if(!net)ART.congela(true);$("paused").classList.add("show")}
$("wbtn").onclick=$("todas").onclick=arsenal;$("orgbt").onclick=()=>{organizando?arsenal():organiza()};$("orgzera").onclick=()=>{guardaOrdem(null);pegou=-1;organiza()};$("ant").onclick=()=>$("slots").scrollBy({left:-$("slots").clientWidth*.8,behavior:"smooth"});$("prox").onclick=()=>$("slots").scrollBy({left:$("slots").clientWidth*.8,behavior:"smooth"});$("wclose").onclick=$("resume").onclick=$("pxis").onclick=close;$("pause").onclick=pause;
const SONS={musica:"Música",vozes:"Vozes",efeitos:"Efeitos"};
function sons(){for(const b of document.querySelectorAll("[data-som]")){const k=b.dataset.som,v=ART.on[k];b.textContent=SONS[k]+": "+(v?(k==="efeitos"?"ligados":"ligada"+(k==="vozes"?"s":"")):(k==="efeitos"?"desligados":"desligada"+(k==="vozes"?"s":"")));b.classList.toggle("on",v);b.setAttribute("aria-pressed",v)}
 $("snd").classList.toggle("off",!ART.on.musica&&!ART.on.vozes&&!ART.on.efeitos)}
document.querySelectorAll("[data-som]").forEach(b=>b.onclick=()=>{unlock();ART.liga(b.dataset.som,!ART.on[b.dataset.som]);sons()});
$("snd").onclick=()=>{unlock();if(!s||s.state==="over")return;pause()};sons();
const mais=v=>{$("mais").hidden=!v;$("maisbtn").setAttribute("aria-expanded",v)};
$("maisbtn").onclick=()=>{unlock();medidas();mais($("mais").hidden)};
/* zoom deixa o menu aberto para tocar de novo; o resto fecha */
$("mais").addEventListener("click",e=>{const b=e.target.closest("button");if(b&&b.id!=="zi"&&b.id!=="zo")mais(false)});
addEventListener("pointerdown",e=>{if(!$("mais").hidden&&!e.target.closest("#mais,#maisbtn"))mais(false)},true);
/* o iPhone ignora "user-scalable=no": sem isto a pinça dá zoom na página inteira */
for(const n of["gesturestart","gesturechange"])document.addEventListener(n,e=>e.preventDefault(),{passive:false});
/* tela cheia: Android/iPad usam a do navegador; o iPhone só pela Tela de Início */
const raiz=document.documentElement,pode=!!(raiz.requestFullscreen||raiz.webkitRequestFullscreen),instalado=matchMedia("(display-mode:fullscreen),(display-mode:standalone)").matches||navigator.standalone===true;
function tela_cheia(so_entrar){
 if(instalado)return;const dentro=document.fullscreenElement||document.webkitFullscreenElement;
 try{if(!dentro){if(pode){const r=(raiz.requestFullscreen||raiz.webkitRequestFullscreen).call(raiz,{navigationUI:"hide"});r&&r.catch&&r.catch(()=>{})}else if(!so_entrar){paused=!!s&&!net;$("iphone").classList.add("show")}}
  else if(!so_entrar)(document.exitFullscreen||document.webkitExitFullscreen).call(document)}catch(e){}
}
document.querySelectorAll("[data-cheia]").forEach(b=>{b.hidden=instalado;b.onclick=()=>{unlock();tela_cheia()}});
$("iphoneok").onclick=()=>{$("iphone").classList.remove("show");if(!document.querySelector(".screen.show"))paused=false};
$("foco").onclick=()=>{unlock();cam.free=false;drag=null;document.body.classList.remove("olhando")};
$("zi").onclick=()=>cam.z*=1.25;$("zo").onclick=()=>cam.z*=.8;
addEventListener("keydown",e=>{const k=e.key.toLowerCase();if(!s||preparando)return;keys[k]=true;if(k===" "){e.preventDefault();pular()}if(k==="tab"){e.preventDefault();arsenal()}if(k==="escape")paused?close():pause()});
addEventListener("keyup",e=>{delete keys[e.key.toLowerCase()]});
document.addEventListener("contextmenu",e=>e.preventDefault());

/* menu, ajustes e partida */
const opt={bandos:2,humanos:1,nivel:2,per:3,mapa:"quintal",clima:1,formato:"original"};const CLIMAS=["nunca","asvezes","sempre"];
try{const m=localStorage.getItem("rabo_mapa");if(m==="sorteio"||RS.MAPAS.some(q=>q.id===m))opt.mapa=m}catch(e){}
function miniaturas(box,escolhe){if(box.childElementCount)return;
 for(const m of RS.MAPAS.concat({id:"sorteio",nome:"Surpresa"})){const b=document.createElement("button"),c=document.createElement("canvas"),f=document.createElement("span");c.width=168;c.height=72;f.textContent=m.nome;b.dataset.mapa=m.id;b.append(c,f);box.appendChild(b);
  b.onclick=()=>{ART.play("s_selecao","efeitos",.4);escolhe(m.id)};
  /* mapas com arte nova: a miniatura é uma foto pequena do próprio jogo */
  if(ART.FOTO.includes(m.id)){const im=new Image();im.onload=()=>c.getContext("2d").drawImage(im,0,0,168,72);im.src="assets/ui/mini_"+m.id+".webp?v=29";continue}
  const x=c.getContext("2d");if(IMG.ceu.width)x.drawImage(IMG.ceu,0,0,168,110);
  const c_=ART.cenario(m.id);if(c_){x.drawImage(c_.ceu,0,0,168,72);x.drawImage(c_.meio,0,0,168,72)}
  const cl=CLIMA[m.id];if(cl){x.globalCompositeOperation="multiply";x.fillStyle=cl[0];x.fillRect(0,0,168,72);x.globalCompositeOperation="source-over"}
  if(m.id==="sorteio"){x.fillStyle="#1d1630aa";x.fillRect(0,0,168,72);x.fillStyle="#ffd23f";x.font="44px Lilita,sans-serif";x.textAlign="center";x.fillText("?",84,52)}
  else{const d=RS.create({seed:5,per:1,map:m.id,teams:[{},{}]});x.fillStyle={poco:"#8a5a30",muralhas:"#5a3a52",praia:"#e0b56a",cozinha:"#8a5a34",arraia:"#b5713a",caverna:"#6a6284",neve:"#eef6ff",cidade:"#77798a",sertao:"#c8662f",lua:"#b4b4c4"}[m.id]||"#a2482f";for(let j=250;j<RS.H;j+=9)for(let i=0;i<d.W;i+=9)if(d.mask[j*d.W+i])x.fillRect(i*168/d.W,(j-250)*72/(RS.H-250),1.6,1.6);x.fillStyle=(AGUA[m.id]||["#35b6e0"])[0];x.fillRect(0,67,168,5)}}}
function escolheMapa(id){opt.mapa=id;try{localStorage.setItem("rabo_mapa",id)}catch(e){}menu()}
let modo="solo";
function menu(){
 if(modo==="solo")opt.humanos=1;else opt.humanos=clamp(opt.humanos,2,opt.bandos);
 for(const el of document.querySelectorAll("[data-opt]")){const[k,v]=el.dataset.opt.split(":");el.classList.toggle("on",String(opt[k])===v);el.disabled=k==="humanos"&&+v>opt.bandos}
 $("rowhum").hidden=modo==="solo";$("rownivel").hidden=modo==="local"&&opt.humanos===opt.bandos;
 $("setuptit").textContent=modo==="solo"?"Jogar sozinho":"Multiplayer local";
 miniaturas($("mapas"),escolheMapa);for(const b of $("mapas").children)b.classList.toggle("on",b.dataset.mapa===opt.mapa);
 const box=$("elenco");box.innerHTML="";for(let t=0;t<opt.bandos;t++){const d=document.createElement("figure"),c=document.createElement("canvas");c.width=c.height=120;const k=c.getContext("2d");k.setTransform(.7,0,0,.7,-10,-12);ART.desenha(k,t,t,null,0);const f=document.createElement("figcaption");f.textContent=RS.BANDOS[t];f.style.background=CORES[t];const q=document.createElement("small");q.textContent=t<opt.humanos?(modo==="solo"?"você":"pessoa"):"robô";d.append(c,f,q);box.appendChild(d)}
}
document.querySelectorAll("[data-opt]").forEach(b=>b.onclick=()=>{const[k,v]=b.dataset.opt.split(":");opt[k]=k==="formato"?v:+v;ART.play("s_selecao","efeitos",.4);menu()});
$("solo").onclick=()=>{unlock();cheia();modo="solo";menu();tela("setup")};
$("local").onclick=()=>{unlock();cheia();modo="local";opt.humanos=2;menu();tela("setup")};
$("config").onclick=()=>{unlock();tela("ajustes")};
document.querySelectorAll(".voltar").forEach(b=>b.onclick=()=>tela("menu"));
addEventListener("pointerdown",unlock,{once:false,passive:true,capture:true});
for(const el of document.querySelectorAll("[data-vol]")){el.value=Math.round(ART.vol[el.dataset.vol]*100);el.oninput=()=>ART.setVol(el.dataset.vol,el.value/100)}
function ajustes(){
 document.body.classList.toggle("canhoto",!!cfgv.mao);$("mao").textContent=cfgv.mao?"Controles: canhoto":"Controles: destro";
 $("calm").textContent="Tremor e rastros: "+(cfgv.calm?"desligados":"ligados");
 $("clarao").textContent="Clarões: "+(cfgv.clarao?"ligados":"desligados");
 $("impacto").textContent="Pausa e câmera lenta: "+(cfgv.impacto?"ligadas":"desligadas");
 document.querySelectorAll("[data-q]").forEach(b=>b.classList.toggle("on",+b.dataset.q===cfgv.qual));
 try{localStorage.setItem("rabo_cfg",JSON.stringify(cfgv))}catch(e){}
}
document.querySelectorAll("[data-q]").forEach(b=>b.onclick=()=>{cfgv.qual=+b.dataset.q;ajustes();resize()});
$("mao").onclick=()=>{cfgv.mao^=1;ajustes()};$("calm").onclick=()=>{cfgv.calm=!cfgv.calm;ajustes()};$("clarao").onclick=()=>{cfgv.clarao=!cfgv.clarao;flash=0;ajustes()};$("impacto").onclick=()=>{cfgv.impacto=!cfgv.impacto;trava=lenta=0;ajustes()};
function zera(){abriu=false;zAntes=zQuer=0;for(const k in jeito)delete jeito[k];posta=-1;raio=null;parts=[];anim=[];bot=null;aim=null;balao=null;papos={};window.CONVERSA&&CONVERSA.limpa();turno=-1;shake=flash=0;trava=lenta=0;golpeFinal=null;lastShots=[];limpaAvisos()}
function fundoMenu(){demo=RS.create({seed:11,per:2,teams:[{},{},{}]});demo.events.length=0;zera();ART.paint(terr,demo);miniDirty=true}
/* pontos: só valem para uma pessoa por aparelho (sozinho ou online) */
let meu_=null;
function premia(w){
 const el=$("endpts");el.textContent="";$("endrank").hidden=true;if(meu_===null)return;const t=meu_;meu_=null;
 const q=s.stats[t],venceu=w===t,pts=RS.pontos(s,t),p=PERFIL.le();
 p.pontos+=pts;p.total+=pts;p.partidas++;p.quedas+=q.quedas;if(venceu)p.vitorias++;
 p.dano=(p.dano||0)+q.dano;p.acertos=(p.acertos||0)+q.acertos;p.tiros=(p.tiros||0)+q.tiros;p.maior=Math.max(p.maior||0,q.maior);PERFIL.grava(p);
 el.textContent="+"+pts+" pontos para você";
 if(window.CONTA)CONTA.partida({venceu,pts,dano:q.dano,acertos:q.acertos,tiros:q.tiros,quedas:q.quedas,online:!!net});RANK.publica();RANK.convida(net?"online":"solo");
}
/* o que aconteceu na partida: destaques, placar e quem derrubou quem */
function resumo(){
 const box=$("resumo");box.innerHTML="";if(!s.stats)return;
 const el=(tag,txt,pai,cls)=>{const e=document.createElement(tag);if(txt!==undefined)e.textContent=txt;if(cls)e.className=cls;(pai||box).appendChild(e);return e};
 const nome=t=>s.teams[t].nome.replace("Time ","")+(s.teams[t].bot?" (robô)":""),ids=s.teams.map((_,t)=>t),mira=t=>s.stats[t].tiros?Math.round(100*s.stats[t].acertos/s.stats[t].tiros):0;
 const cards=el("div",undefined,box,"destaques");
 const premio=(icone,titulo,valor,texto)=>{const m=Math.max(...ids.map(valor));if(m<=0)return;const t=ids.filter(t=>valor(t)===m),c=el("div",undefined,cards,"destaque");c.style.borderColor=CORES[t[0]];el("span",icone,c);el("small",titulo,c);el("b",t.map(nome).join(" e "),c);el("i",texto(m,t[0]),c)};
 premio("🏆","Mais pontos",t=>RS.pontos(s,t),v=>v+" pontos");
 premio("💥","Tirou mais vida",t=>s.stats[t].dano,v=>v+" de dano");
 premio("🎯","Melhor mira",mira,(v,t)=>s.stats[t].acertos+" de "+s.stats[t].tiros+" tiros ("+v+"%)");
 premio("💀","Mais derrubou",t=>s.stats[t].quedas,v=>v+(v>1?" lagartixas":" lagartixa"));
 premio("🔨","Maior porrada",t=>s.stats[t].maior,v=>v+" numa vez só");
 premio("🤕","Mais apanhou",t=>s.stats[t].sofrido,v=>v+" de vida perdida");
 premio("🙈","Fogo amigo",t=>s.stats[t].amigo,v=>v+" no próprio bando");
 el("h2","Placar");const tb=el("table");const linha=(cs,cab)=>{const tr=el("tr",undefined,tb);for(const c of cs)el(cab?"th":"td",c,tr);return tr};
 linha(["Bando","Pontos","Dano","Acertos","Quedas"],true);
 ids.slice().sort((a,b)=>RS.pontos(s,b)-RS.pontos(s,a)).forEach((t,i)=>{const q=s.stats[t],tr=linha([(i+1)+"º "+nome(t),RS.pontos(s,t),q.dano,q.acertos+"/"+q.tiros,q.quedas]);tr.firstChild.style.color=CORES[t]});
 if(s.log.length){el("h2","O que aconteceu");const ol=el("ul");
  for(const q of s.log){const quem=q.a<0?(q.agua?q.nome+" foi pra água sozinha":q.nome+" foi pro beleléu"):q.a===q.t?nome(q.a)+" derrubou a própria "+q.nome:nome(q.a)+(q.agua?" jogou "+q.nome+" na água":" derrubou "+q.nome);el("li",quem+" (vez "+q.r+")",ol)}}
 el("p","A partida durou "+s.turns+" "+(s.turns>1?"vezes":"vez")+".",box,"dur");$("end").scrollTop=0;
}
/* preparar o terreno leva um tempo no celular: faz em partes, com a tela de entrada animada por cima.
   "preparando" para o relógio do jogo; "vez" descarta um preparo que ficou velho (saiu ou começou outro). */
let preparando=false,vezPreparo=0,trocas=[];
const respira=()=>new Promise(ok=>{let feito=false;const vai=()=>{if(!feito){feito=true;ok()}};
 if(document.hidden)setTimeout(vai,0);else{requestAnimationFrame(()=>setTimeout(vai,0));setTimeout(vai,120)}});
function cancelaPreparo(){vezPreparo++;preparando=false;trocas=[];$("entrada").classList.remove("show")}
async function monta(mapa,cria,buracos,pronto_){
 const eu=++vezPreparo,barraP=$("entradabarra").firstChild,velho=()=>eu!==vezPreparo;
 preparando=true;paused=true;document.body.classList.remove("jogando");fecha();barraP.style.width="4%";$("entradabandos").innerHTML="";
 const m=RS.MAPAS.find(q=>q.id===mapa);$("entradanome").textContent=m?m.nome:"Rabo Solto";$("entrada").classList.add("show");
 await respira();if(velho())return;
 cria();barraP.style.width="12%";await respira();if(velho())return;
 /* fundo pintado do mapa: espera baixar, mas sem travar a partida numa rede ruim */
 await Promise.race([ART.fundo(s.map),new Promise(r=>setTimeout(r,6000))]);if(velho())return;
 let t=performance.now();
 for(const p of ART.pinta(terr,s)){if(performance.now()-t<24)continue;barraP.style.width=12+p*70+"%";await respira();if(velho())return;t=performance.now()}
 FX.decorNovo(s);for(const[x,y,r,h]of buracos)h===undefined?(ART.crater(terr,{x,y,r}),FX.quebra(x,y,r)):ART.build(terr,{x,y,w:r,h});
 /* pinta as lagartixas de cada bando agora, para não travar no primeiro desenho */
 for(let i=0;i<s.geckos.length;i++){const g=s.geckos[i],q=roupa(g),a=ART.atlas(idx(g),g.t,q&&q.p);
  if(a&&!$("entradabandos").querySelector('[data-t="'+g.t+'"]')){const c=document.createElement("canvas");c.width=c.height=120;c.dataset.t=g.t;const k=c.getContext("2d");k.setTransform(.7,0,0,.7,-10,-12);ART.desenha(k,idx(g),g.t,q,0);c.style.animationDelay=-g.t*.17+"s";$("entradabandos").appendChild(c)}
  barraP.style.width=82+18*(i+1)/s.geckos.length+"%";if(performance.now()-t>24){await respira();if(velho())return;t=performance.now()}}
 await respira();if(velho())return;
 preparando=false;miniDirty=true;$("teams").dataset.k="";$("wbtn").dataset.k="";$("slots").dataset.k="";close();
 cam.z=zoomInicial();cam.x=s.cur.x;cam.y=s.cur.y;cam.free=false;document.body.classList.add("jogando");medidas();
 if(pronto_)pronto_();
}
function start(){
 unlock();net=null;$("again").hidden=false;const mapa=opt.mapa==="sorteio"?RS.MAPAS[Math.random()*RS.MAPAS.length|0].id:opt.mapa;
 cfg={seed:Math.random()*4294967296>>>0,map:mapa,per:opt.per,clima:CLIMAS[opt.clima],gancho:1,formato:opt.formato==="sorteio"?RS.FORMATOS[Math.random()*RS.FORMATOS.length|0].id:opt.formato,teams:Array.from({length:opt.bandos},(_,i)=>({bot:i<opt.humanos?0:opt.nivel,veste:i<opt.humanos?PERFIL.le().veste:null}))};
 meu_=opt.humanos===1?0:null;
 zera();s=null;cheia();const c=cfg;
 return monta(mapa,()=>{s=RS.create(c)},[],()=>{if(document.hidden)pause()});
}
/* fim de partida: online volta à sala (mesmos amigos); no aparelho volta à escolha de mapa */
$("tosala").onclick=()=>{const online=!!net;net=null;s=null;paused=true;cancelaPreparo();ART.chuva(false);$("again").hidden=false;document.body.classList.remove("jogando");fundoMenu();if(!online)menu();tela(online?"online":"setup")};
$("play").onclick=start;$("again").onclick=()=>net?net.revanche():start();
document.querySelectorAll(".tomenu").forEach(b=>b.onclick=()=>{if(net){net.sair();net=null}cancelaPreparo();$("again").hidden=false;ART.chuva(false);s=null;paused=true;document.body.classList.remove("jogando");fundoMenu();tela("menu")});
document.addEventListener("visibilitychange",()=>{if(document.hidden&&s&&!paused&&!net)pause()});
const zoomInicial=()=>VH>VW?1.05:clamp(Math.min(VH/350,VW/520),.8,1.5);
/* onde ficam o placar e a barra de armas, para o mapa pequeno, o menu e os avisos não caírem em cima */
let miniY=58,mapaFim=0;
function medidas(){if(!document.body.classList.contains("jogando"))return;const l=$("linha2").getBoundingClientRect(),b=$("barra").getBoundingClientRect(),raiz=document.documentElement.style;
 miniY=Math.round(l.bottom+6);   /* o mapa fica embaixo do botão de pausa */
 raiz.setProperty("--menu",Math.round(l.bottom+6)+"px");if(b.height)raiz.setProperty("--avisos",Math.round(innerHeight-b.top+6)+"px")}
function resize(){const emPe=VH>VW,antes=VW;DPR=Math.min(MAXD[cfgv.qual],devicePixelRatio||1);VW=innerWidth;VH=innerHeight;cv.width=VW*DPR;cv.height=VH*DPR;miniDirty=true;joyEnd();
 if(antes&&emPe!==VH>VW&&s)cam.z=zoomInicial();medidas()}
addEventListener("resize",resize);

function input(){
 if(!humano()&&!fugindo())return null;
 const x=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0),y=(keys.s||keys.arrowdown?1:0)-(keys.w||keys.arrowup?1:0);
 return x||y?{x,y}:joy;
}
let turno=-1,lastShots=[],prevPos={x:0,y:0},abriu=false,zAntes=0,zQuer=0;
function tick(){
 prepara();
 if(net){tickOnline();return}
 if(s.turns!==turno){turno=s.turns;cam.free=false;aim=null;fireDrag=null;bot=isBot()?{wait:1.3,pensa:null,ex:null}:null}
 let andaRobo=null;
 if(bot&&bot.ex){const r=bot.ex.passo();andaRobo=r.input;if(r.mira){aim=r.mira;s.cur.face=Math.cos(aim.ang)<0?-1:1}if(r.atirou){aim=null;prevPos={x:s.cur.x,y:s.cur.y}}if(r.fim)bot=null}
 else if(bot&&s.state==="play"&&(s.cur.on||s.timer<22)){bot.wait-=RS.DT;
  if(!bot.pensa&&bot.wait<1)bot.pensa=RS.botPensa(s);
  if(bot.wait<=0&&bot.pensa.plano)bot.ex=RS.botExec(s,bot.pensa.plano)}
 lastShots=s.shots.map(p=>({x:p.x,y:p.y,w:p.w}));
 if(s.weapon!==8||s.state!=="play")prevPos={x:s.cur.x,y:s.cur.y};
 const i=input();RS.step(s,andaRobo||i,i&&s.state==="fuga"?s.teams.map(()=>i):null);events();
 cena();
}
/* online: o celular só desenha o que o servidor mandou, suavizando entre um envio e outro */
function aplica(m){
 lastShots=s.shots.map(p=>({x:p.x,y:p.y,w:p.w}));
 if(s.weapon!==8||s.state!=="play")prevPos={x:s.cur.x,y:s.cur.y};
 if(m.es){s.stats=m.es;s.log=m.lg}s.storm=m.sm;s.raio=m.ra;s.zona=m.zn;s.dupla=m.du;s.objs=m.ob;s.fedor=m.fd||[];s.fuga=m.fu;s.fugaIds=m.fi;s.state=m.st;s.timer=m.tm;s.retreat=m.rt;s.turn=m.tu;if(m.tn)m.tn.forEach((n,i)=>{if(s.teams[i])s.teams[i].next=n});s.turns=m.tus;s.wind=m.vt;s.water=m.ag;s.weapon=m.wp;s.cur=s.geckos[m.cur];s.winner=m.win;
 m.am.forEach((a,i)=>s.teams[i].ammo=RS.WEAPONS.map((w,k)=>a[k]||0));   /* servidor antigo manda uma arma a menos */
 m.g.forEach((v,i)=>{const g=s.geckos[i],[x,y,vx,vy,hp,face,on,nx,ny,head,sense,st,walk,rabo,dead,esc,gel,lg]=v;g.escudo=esc;g.gel=gel;g.lingua=lg?{x:lg[0],y:lg[1],l:lg[2]}:null;
  g.tx=x;g.ty=y;if(Math.hypot(x-g.x,y-g.y)>60){g.x=x;g.y=y}
  Object.assign(g,{vx,vy,hp,face,on:!!on,head,sense,stamina:st,walk,semRabo:rabo,dead:!!dead});g.n={x:nx,y:ny}});
 s.shots=m.p;
}
function tickOnline(){
 if(quadro){const m=quadro;quadro=null;const ev=pend;pend=[];aplica(m);
  for(const e of ev)if(e.e==="carve"){RS.carve(s,e.x,e.y,e.r);if(e.liso)s.events[s.events.length-1].liso=1}else{if(e.e==="build")RS.rect(s,e.x,e.y,e.w,e.h);s.events.push(e)}}
 else for(const p of s.shots){if(p.kind!=="rabo"&&!p.preso){p.x+=p.vx*RS.DT;p.y+=p.vy*RS.DT;if(p.kind!=="ceu"&&!RS.WEAPONS[p.w].reto)p.vy+=RS.G*s.grav*RS.DT}p.age+=RS.DT;p.fuse-=RS.DT}
 for(const g of s.geckos)if(g.tx!==undefined){g.x+=(g.tx-g.x)*.35;g.y+=(g.ty-g.y)*.35}
 const novo=s.turns!==turno;if(novo){turno=s.turns;cam.free=false;aim=null;fireDrag=null}
 events();
 if(novo&&s.turn===net.team&&s.state==="play"){say("Sua vez!");if(navigator.vibrate)try{navigator.vibrate([60,40,60])}catch(_){}}
 const agora=performance.now();
 if(humano()||fugindo()){
  const i=input()||{x:0,y:0},andando=Math.hypot(i.x,i.y)>.35;
  if((andando&&(agora-moveu.t>100))||(!andando&&moveu.x+moveu.y!==0)){net.cmd({t:"move",x:i.x,y:i.y});moveu={x:andando?i.x:0,y:andando?i.y:0,t:agora}}
  const a=aim?{ang:aim.ang,pow:aim.pow}:null;
  if(agora-miraT>120&&(a||miraEnviada)){net.mira(a);miraEnviada=a;miraT=agora}
 }
 cena();
}
function cena(){
 for(const p of s.shots){rastro(p);const d=s.geckos[p.dono],q=d&&roupa(d);if(q&&q.f&&!cfgv.calm)FX.rastro(add,p,q.f)}
 for(const g of s.geckos){const a=A(g);if(!a.on&&g.on&&!g.dead){a.land=.22;a.flip=0;for(let i=0;i<4;i++)add({x:g.x+rnd(-10,10),y:g.y+10,vx:rnd(-40,40),vy:rnd(-15,0),t:.45,puff:10,a:rnd(0,7),tex:"poeira"})}a.on=g.on;for(const k of["land","hurt","flip","recoil","susto","lingo"])if(a[k]>0)a[k]-=RS.DT}
 if(balao&&(balao.time-=RS.DT)<=0)balao=null;
 for(const k in papos)if((papos[k].time-=RS.DT)<=0)delete papos[k];
 passo();
 /* com a língua na mão a câmera abre, para caber o alcance; depois volta ao zoom de antes */
 const larga=humano()&&s.state==="play"&&(s.weapon===RS.GANCHO||!!s.cur.lingua);
 if(larga!==abriu){abriu=larga;if(larga){if(!zAntes)zAntes=cam.z;zQuer=Math.min(zAntes,Math.max(.6,Math.min(VW,VH)/560))}else zQuer=zAntes}
 if(zQuer){cam.z+=(zQuer-cam.z)*.14;if(Math.abs(zQuer-cam.z)<.008){cam.z=zQuer;zQuer=0;if(!abriu)zAntes=0}}
 if(!cam.free){const f=lenta>0&&golpeFinal?golpeFinal:s.state==="fuga"&&s.raio?s.raio:s.shots[0]||s.geckos.find(g=>!g.dead&&!g.on&&Math.hypot(g.vx,g.vy)>60)||s.cur;const l=limites();cam.x+=(clamp(f.x,l.x0,l.x1)-cam.x)*.11;cam.y+=(clamp(Math.max(f.y,0)-(VH<500?25:0),l.y0,l.y1)-cam.y)*.11}
}
function passo(){for(let i=parts.length-1;i>=0;i--){const p=parts[i];p.t-=RS.DT;if(p.vx!==undefined){p.x+=p.vx*RS.DT;p.y+=p.vy*RS.DT;if(p.g)p.vy+=RS.G*p.g*RS.DT;if(p.puff){p.vx*=.97;p.vy*=.97}}if(p.t<=0)parts.splice(i,1)}}
let last=performance.now(),acc=0;
/* tensão: água subindo ou só dois bandos com três lagartixas ou menos */
function trilha(){
 if(!s){ART.tema("quintal",false);return}
 const vivas=s.geckos.filter(g=>!g.dead),bandos=new Set(vivas.map(g=>g.t)).size;
 ART.tema(s.map,s.state!=="over"&&(s.turns>s.teams.length*8||bandos===2&&vivas.length<=3&&s.turns>s.teams.length*2))}
function loop(t){clock=t/1000;const dt=Math.min(.1,Math.max(0,(t-last)/1000));last=t;
 /* a pausa do golpe segura o desenho (e o relógio, fora do online) */
 if(trava>0){trava-=dt;if(net&&s){acc+=dt}requestAnimationFrame(loop);return}
 if(lenta>0)lenta-=dt;
 acc+=lenta>0&&!net?dt*.32:dt;trilha();
 if(preparando){acc=0;requestAnimationFrame(loop);return}
 /* robô: no máximo 6 ms de conta por quadro */
 if(bot&&bot.pensa&&!bot.ex&&s&&!net&&!paused&&s.state==="play"){if(s.timer<14)bot.pensa.apressa();bot.pensa.passo(6)}
 while(acc>=RS.DT){acc-=RS.DT;if(s&&(net||!paused)){if(s.state!=="over")tick();else passo()}}
 if(s)hud();faixas();$("foco").hidden=!(s&&cam.free&&!paused&&s.state!=="over");
 /* golpe final: a câmera chega perto só neste desenho */
 const z0=cam.z;if(lenta>0&&golpeFinal)cam.z*=1+.3*Math.max(0,Math.min(1,(1.7-lenta)*3,lenta*2));draw(clock);cam.z=z0;requestAnimationFrame(loop)}
ajustes();resize();requestAnimationFrame(loop);
const pronto=ART.load(p=>{$("carrega").style.width=p*100+"%"}).then(()=>{const f=document.fonts?document.fonts.load("20px Lilita").catch(()=>{}):null;Promise.resolve(f).then(()=>{fundoMenu();document.body.classList.add("pronto")})});
function inicia(m,rede){
 net=rede;meu_=rede.team<0?null:rede.team;zera();quadro=null;pend=[];moveu={x:0,y:0,t:0};miraEnviada=null;trocas=[];
 const c=m.cfg;cfg=c;cheia();
 /* o estado é criado já na primeira parte; o que chegar do servidor durante o preparo fica guardado */
 s=null;
 monta(c.map,()=>{s=RS.create(c);s.events.length=0;c.teams.forEach((t,i)=>{if(t.nome)s.teams[i].nome="Time "+t.nome});
  for(const[x,y,r,h]of m.buracos)h===undefined?RS.carve(s,x,y,r):RS.rect(s,x,y,r,h);s.events.length=0;
  aplica(m.estado);turno=-1},m.buracos,()=>{const l=trocas;trocas=[];for(const q of l)window.GAME.troca(...q)});
}
window.GAME={pronto,inicia,say,tela,miniaturas,
 troca(t,nome,veste){if(preparando){trocas.push([t,nome,veste]);return}if(!net||!s||!s.teams[t])return;const q=s.teams[t];q.bot=0;q.nome="Time "+nome;q.veste=veste;cfg.teams[t]={bot:0,nome,veste};for(const k in caras)delete caras[k];$("teams").dataset.k="";say(nome+" entrou na partida!")},
 estado(m){if(!net||(!s&&!preparando))return;quadro=m;pend.push(...m.ev);if(document.hidden&&!preparando)tickOnline()},
 mira(a){if(net&&s&&s.turn!==net.team)aim=a},
 anfitriao(v){if(net){$("again").hidden=!v;$("tosala").textContent=v?"Trocar de mapa":"Voltar à sala"}},
 sai(){cancelaPreparo();ART.chuva(false);net=null;s=null;paused=true;document.body.classList.remove("jogando");fundoMenu()}};
Object.assign(window.GAME,{say,meuBando,rede:()=>net,
 robo:()=>s&&!net&&s.state!=="over"?s.teams.findIndex(t=>t.bot):-1,
 nomeBando:t=>s?s.teams[t].nome.slice(5):"",
 personagem(t){const g=s&&s.geckos.find(q=>q.t===t&&!q.dead);return g?CHARS[idx(g)]:CHARS[t%6]},
 fala(t,txt,grande){if(!s)return;const g=s.cur.t===t?s.cur:s.geckos.find(q=>q.t===t&&!q.dead);if(g)papos[t]={g:g.id,t:txt,time:3,grande}}});
window.__rs={get s(){return s},get fx(){return{trava,lenta,flash,bot}},get parts(){return parts},get preparando(){return preparando},tick,start,opt,cam,cfg:cfgv,draw:()=>draw(clock)};
})();

/* aberto pelo app Android: o primeiro toque já deixa em tela cheia e deitado */
if(/[?&]app=1/.test(location.search)){const cheia=()=>{if(document.fullscreenElement)return;const p=document.documentElement.requestFullscreen&&document.documentElement.requestFullscreen({navigationUI:"hide"});if(p)p.then(()=>screen.orientation&&screen.orientation.lock&&screen.orientation.lock("landscape").catch(()=>{})).catch(()=>{})};addEventListener("pointerup",cheia,true)}
