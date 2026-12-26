/* Peças comuns do Salão de Jogos: o Firebase (login único) e o "quem está jogando o quê".
   A configuração do Firebase do Salão fica AQUI. Guia geral: README.md */
(()=>{
"use strict";
if(window.SALAO)return;
const eu=document.currentScript,base=new URL('.',eu.src).href,jogo=eu.dataset.jogo||'',titulo=jogo||eu.dataset.trava||'';
const cfg={apiKey:'AIzaSyCeeirfLG-ofSp2uHe5y14iWBeJJ15e154',authDomain:'arte-e-caos.firebaseapp.com',projectId:'arte-e-caos',appId:'1:566310820406:web:6e7f3c5118ce82e4c91697'};
function script(n){const tem=()=>window.firebase&&window.firebase[n];if(tem())return Promise.resolve();
 return new Promise((ok,no)=>{let s=document.querySelector('script[src*="firebase-'+n+'-compat"]');
  if(!s){s=document.createElement('script');s.src=base+'arte/client/vendor/firebase-'+n+'-compat.js';document.head.appendChild(s)}
  let v=0;const t=setInterval(()=>{if(tem()){clearInterval(t);ok()}else if(++v>200){clearInterval(t);s.remove();no(Error(n))}},100)})}
let pronto=null;
const firebaseDoSalao=()=>pronto||(pronto=(async()=>{for(const n of['app','auth','firestore'])await script(n);
 if(!firebase.apps.length)firebase.initializeApp(cfg);return firebase})().catch(e=>{pronto=null;throw e}));
/* sem internet: esconde o que é on-line e deixa só o que dá para jogar sozinho; volta sozinho quando a rede volta */
(()=>{const SO_ONLINE=['Matiz','Miragem','Palavra-Chave','Mar Compartilhado'];
 const css=document.createElement('style');css.textContent='html.sem-rede :is(#bCreate,#bJoin,#code,#iCode,#criar,#entrar,#onlinebtn,#on-create,#on-join,#bShare,.so-online){display:none!important}'+(jogo==='Mutirão'?'html.sem-rede #bCreate{display:inline-block!important}':'');
 document.head.appendChild(css);let faixa=null;
 const botoes=()=>{if(!document.documentElement.classList.contains('sem-rede'))return;document.querySelectorAll('button:not(.so-online)').forEach(b=>{if(/jogar on-?line|em dupla \(on-line\)/i.test(b.textContent))b.classList.add('so-online')})};
 const poe=()=>{const off=navigator.onLine===false;document.documentElement.classList.toggle('sem-rede',off);
  if(faixa){faixa.remove();faixa=null}
  if(off&&document.body){faixa=document.createElement('div');faixa.textContent=SO_ONLINE.includes(jogo)?jogo+' precisa de internet':'Sem internet · só o modo sozinho';
   faixa.style.cssText='position:fixed;top:4px;left:50%;transform:translateX(-50%);z-index:2147482000;pointer-events:none;white-space:nowrap;padding:3px 10px;border-radius:20px;background:#ffe14d;color:#1a0b33;font:bold 12px system-ui';document.body.appendChild(faixa);setTimeout(()=>{faixa&&faixa.remove()},6000);botoes()}};
 addEventListener('online',poe);addEventListener('offline',poe);
 const liga=()=>{poe();new MutationObserver(botoes).observe(document.body,{childList:true,subtree:true})};
 document.body?liga():addEventListener('DOMContentLoaded',liga)})();
window.SALAO={cfg,firebase:firebaseDoSalao,
 /* o app Android entra pelo navegador (app-entrar.html) e devolve os tokens aqui */
 doApp:(i,a)=>firebaseDoSalao().then(fb=>fb.auth().signInWithCredential(fb.auth.GoogleAuthProvider.credential(i,a)))};
/* só joga quem entrou com o Google (os apps APK levam os arquivos dentro e ficam de fora) */
function trava(){
 if(!titulo||location.origin!==new URL(base).origin||/RaboApp|ArteCaosApp/.test(navigator.userAgent))return;
 let porta=null,auth=null;
 const le=k=>{try{return localStorage.getItem(k)||''}catch(e){return''}};
 const el=(t,css,txt)=>{const e=document.createElement(t);e.style.cssText=css;if(txt)e.textContent=txt;return e};
 const interno=!window.AndroidSalao&&/FBAN|FBAV|Instagram|WhatsApp|; wv\)/.test(navigator.userAgent);
 const msg=el('p','margin:0;max-width:320px'),botao=el('button','font:bold 18px system-ui;padding:14px 22px;border:0;border-radius:10px;background:#ffe14d;color:#1a0b33','Entrar com Google');
 function fecha(){if(porta)return;porta=el('div','position:fixed;inset:0;z-index:2147483647;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;padding:24px;text-align:center;background:#12072a;color:#fff;font:16px/1.4 system-ui;touch-action:manipulation');
  const volta=el('a','color:#3ee0ff','← Salão de Jogos');volta.href=base;
  msg.textContent=interno?'Para entrar, abra este link no Chrome ou no Safari.':'Entre com sua conta Google para jogar.';botao.disabled=!auth;botao.hidden=interno;
  porta.append(el('strong','font-size:22px',titulo),msg,botao);if(jogo)porta.append(volta);
  ['pointerdown','pointerup','touchstart','touchend','mousedown','mouseup','click'].forEach(n=>porta.addEventListener(n,e=>e.stopPropagation()));
  document.documentElement.appendChild(porta)}
 function abre(){if(porta){porta.remove();porta=null}}
 ['keydown','keyup','keypress'].forEach(n=>window.addEventListener(n,e=>{if(porta&&e.key!=='Tab'&&e.key!=='Enter')e.stopImmediatePropagation()},true));
 botao.onclick=()=>{if(window.AndroidSalao)return window.AndroidSalao.login();if(!auth)return;auth.signInWithPopup(new firebase.auth.GoogleAuthProvider()).catch(e=>{if(!/popup-closed|cancelled-popup/.test(e.code))msg.textContent='Não deu para entrar. Permita a janela do Google e tente de novo.'})};
 if(!le('salao_nome'))fecha();
 firebaseDoSalao().then(fb=>{auth=fb.auth();botao.disabled=false;auth.onAuthStateChanged(u=>{
   if(!u){try{localStorage.removeItem('salao_nome')}catch(e){}return fecha()}
   if(!le('salao_nome')){try{localStorage.setItem('salao_nome',(le('salao_apelido')||(u.displayName||'Jogador').split(' ')[0]).slice(0,24))}catch(e){}if(le('salao_nome'))return location.reload()} /* sem armazenamento, não recarrega em laço */
   abre()})})
  .catch(()=>{if(porta)msg.textContent='Sem internet. Conecte e recarregue para entrar.'});
}
trava();
/* veio do Mar Compartilhado sem passar pelo Salão: depois do login, volta para lá (endereço fixo) */
const q=new URLSearchParams(location.search);
if(eu.dataset.trava&&q.get('ir')==='mar')firebaseDoSalao().then(fb=>fb.auth().onAuthStateChanged(u=>{if(!u)return;
 let n='';try{n=localStorage.getItem('salao_apelido')||localStorage.getItem('salao_nome')||''}catch(e){}
 const sala=(q.get('sala')||'').replace(/[^A-Za-z0-9]/g,'').slice(0,6);
 location.replace('https://rabo-solto.onrender.com/mar/'+(sala?'?sala='+sala:'')+'#jogador='+encodeURIComponent(n||(u.displayName||'Jogador').split(' ')[0]))})).catch(()=>{});
/* convite: som, vibração e, para quem autorizar, aviso do celular (com o Salão ou um jogo aberto) */
let som=null;const vistos=new Set();
['pointerdown','keydown'].forEach(n=>window.addEventListener(n,()=>{try{som=som||new (window.AudioContext||window.webkitAudioContext)();if(som.state==='suspended')som.resume()}catch(e){}},true));
function toca(){try{navigator.vibrate&&navigator.vibrate([200,100,200])}catch(e){}
 if(!som||som.state!=='running')return;
 [880,1175,880,1175].forEach((f,i)=>{const o=som.createOscillator(),g=som.createGain(),t=som.currentTime+i*.18;o.frequency.value=f;g.gain.setValueAtTime(.25,t);g.gain.exponentialRampToValueAtTime(.001,t+.16);o.connect(g).connect(som.destination);o.start(t);o.stop(t+.17)})}
const temAviso=()=>!!(window.Notification&&navigator.serviceWorker);
window.SALAO.aceita=()=>{try{return localStorage.getItem('salao_aceita')!=='nao'}catch(e){return true}};
/* convite: "Jogo" ou "Jogo#1234" (sala já aberta); "novo:Jogo#1234" (a sala abre depois do aceite); "vou:" (aceitei);
   "sim:" (pode entrar); "pede:" (quero entrar); "nao:" (recusa); "fim:" (quem chamou cancelou) */
window.SALAO.SALAS=['Breu','Chumbo Grosso','Matiz','Miragem','Palavra-Chave','Mutirão'];
window.SALAO.ler=t=>{const m=/^(nao:|pede:|sim:|novo:|vou:|fim:)?(.*?)(?:#([A-Za-z0-9]{4,6}))?$/.exec(t||''),tipo=(m[1]||'').slice(0,-1);return{tipo,nao:tipo==='nao',jogo:m[2],sala:m[3]||''}};
window.SALAO.frase=v=>{const c=window.SALAO.ler(v.jogo);return v.nome+({nao:' não pode jogar '+c.jogo+' agora',pede:' quer entrar na sua sala de '+c.jogo,sim:' liberou sua entrada em '+c.jogo}[c.tipo]||' te chamou para jogar '+c.jogo)+(c.sala&&c.tipo!=='nao'?' · sala '+c.sala:'')};
/* quem eu chamei e estou esperando aceitar (vale 10 minutos, neste aparelho) */
window.SALAO.chamei={ler:()=>{try{const c=JSON.parse(localStorage.getItem('salao_chamei'));return c&&Date.now()-c.em<600000?c:null}catch(e){return null}},
 guarda:c=>{try{c?localStorage.setItem('salao_chamei',JSON.stringify({em:Date.now(),...c})):localStorage.removeItem('salao_chamei')}catch(e){}}};
/* a pessoa aceitou: se já estou na sala, libero; se não, abro a sala e libero quando ela existir */
window.SALAO.vou=async(de,x,manda,apaga)=>{const c=window.SALAO.chamei.ler();
 const meu=c&&c.uid===de&&c.jogo===x.jogo;if(meu)window.SALAO.chamei.guarda(null);await apaga();if(!meu)return false;
 const libera=s=>manda(de,'sim:'+x.jogo+(s?'#'+s:'')).catch(()=>{}),aqui=x.jogo===jogo&&window.SALAO.salaAtual();
 if(aqui){await libera(aqui);return true}
 const url=window.SALAO.destino({jogo:x.jogo,sala:''});
 if(window.SALAO.SALAS.includes(x.jogo)&&c.sala)location.href=url+'?criar='+c.sala+'&para='+encodeURIComponent(de);
 else{await libera('');location.href=url}
 return true};
/* aceitei um convite "novo": aviso quem chamou e espero a sala abrir */
window.SALAO.aceito=async(de,x,manda)=>{window.SALAO.pedi(de);await manda(de,'vou:'+x.jogo+(x.sala?'#'+x.sala:''))};
/* pedido de entrada: guarda quem eu pedi, para só entrar sozinho na sala que eu mesmo pedi */
window.SALAO.pedi=uid=>{try{localStorage.setItem('salao_pedi',JSON.stringify({uid,em:Date.now()}))}catch(e){}};
window.SALAO.pedido=uid=>{try{const p=JSON.parse(localStorage.getItem('salao_pedi'));return!!p&&p.uid===uid&&Date.now()-p.em<180000}catch(e){return false}};
window.SALAO.esquece=()=>{try{localStorage.removeItem('salao_pedi')}catch(e){}};
/* código da sala em que este jogo está agora ('' = na tela inicial ou sozinho). "code" é a variável dos próprios jogos */
window.SALAO.salaAtual=()=>{try{if(typeof window.SALA_ATUAL==='function'){const c=String(window.SALA_ATUAL()||'');return/^[A-Za-z0-9]{4,6}$/.test(c)?c:''}if(!window.SALAO.SALAS.includes(jogo))return'';const b=document.getElementById('bCreate');if(b&&b.offsetParent)return'';return typeof code==='string'&&/^\d{4}$/.test(code)?code:''}catch(e){return''}};
window.SALAO.convite=(id,v)=>{const k=id+(v.em&&v.em.seconds||'');if(vistos.has(k))return;vistos.add(k);toca();
 if(temAviso()&&Notification.permission==='granted')navigator.serviceWorker.register(base+'aviso-sw.js',{scope:base}).then(()=>navigator.serviceWorker.ready)
  .then(r=>r.showNotification('Salão de Jogos',{body:window.SALAO.frase(v),tag:'convite-'+id,renotify:true,vibrate:[200,100,200],data:base})).catch(()=>{})};
const ARQ={'Breu':'breu.html','Chumbo Grosso':'chumbo.html','Matiz':'matiz.html','Miragem':'miragem.html','Palavra-Chave':'palavra.html','Mutirão':'mutirao.html','Bolha':'bolha.html','Capivara':'capivara.html','Rabo Solto':'rabo/','Arte & Caos':'arte/','Empilha':'empilha.html','Edgar Aventureiro':'edgar.html','Orixá.DLL':'orixa.html','Maracutaia Tycoon':'maracutaia.html','Mar Compartilhado':'https://rabo-solto.onrender.com/mar/'};
window.SALAO.destino=x=>new URL(ARQ[x.jogo]||'',base).href+(x.sala?'?entrar='+x.sala:'');
/* chegou por um convite: cria a sala (?criar=) ou entra nela (?entrar=) sozinho */
(()=>{const q=new URLSearchParams(location.search),criar=q.get('criar'),sala=criar||q.get('entrar');
 if(!/^\d{4}$/.test(sala||''))return;let n=0;
 const para=q.get('para');if(criar&&para)try{sessionStorage.setItem('salao_avisar',JSON.stringify({para,em:Date.now()}))}catch(e){}
 const t=setInterval(()=>{const g=i=>document.getElementById(i),nm=g('name')||g('iName'),cod=g('code')||g('iCode'),b=g(criar?'bCreate':'bJoin');
  if(++n>50)clearInterval(t);if(!b||!nm||!b.onclick)return;clearInterval(t);
  const poe=(e,v)=>{e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}))};
  if(!nm.value.trim()){let v='';try{v=localStorage.getItem('salao_apelido')||localStorage.getItem('salao_nome')||''}catch(e){}poe(nm,(v||'Jogador').slice(0,nm.maxLength>0?nm.maxLength:12))}
  if(criar)window.SALAO_SALA=criar;else poe(cod,sala);
  history.replaceState(null,'',location.pathname);b.click()},300)})();
/* botão para autorizar, só no Salão */
if(eu.dataset.trava&&temAviso()&&Notification.permission==='default'){const b=document.createElement('button');b.type='button';b.textContent='🔔 Ativar avisos de convite';
 b.style.cssText='margin-right:auto;min-height:44px;font:bold 14px system-ui;padding:10px 14px;border:0;border-radius:10px;background:#3ee0ff;color:#12072a';
 b.onclick=()=>Notification.requestPermission().then(()=>{b.remove();toca()});
 /* fica na barra do topo, sem cobrir os jogos nem o chat */
 const poe=()=>(document.querySelector('.topo')||document.body).prepend(b);addEventListener('DOMContentLoaded',poe);if(document.body)poe()}
/* dentro de um jogo: quem entrou pelo Salão aparece lá como "jogando <jogo>" */
let logado='';try{logado=localStorage.getItem('salao_nome')||''}catch(e){}
if(!jogo||!logado||location.origin!==new URL(base).origin)return;
setTimeout(()=>firebaseDoSalao().then(fb=>{const auth=fb.auth();let u=null,antes='';
 const meuNome=()=>{let n='';try{n=localStorage.getItem('salao_nome')||''}catch(e){}return n.slice(0,24)};
 /* "Jogo +" na presença quer dizer: está numa sala e dá para pedir para entrar (o código só vai para quem for aceito) */
 const estado=()=>jogo.slice(0,38)+(window.SALAO.salaAtual()?' +':'');
 const avisa=()=>{if(!u||document.hidden)return;const nome=meuNome();antes=estado();
  if(nome)fb.firestore().collection('salao_online').doc(u.uid).set({nome,jogo:antes,aceita:window.SALAO.aceita(),em:fb.firestore.FieldValue.serverTimestamp()}).catch(()=>{})};
 const manda=(para,texto)=>fb.firestore().collection('salao_convites').doc(para+'_'+u.uid).set({de:u.uid,para,nome:meuNome()||'Jogador',jogo:texto.slice(0,40),em:fb.firestore.FieldValue.serverTimestamp()});
 const caixa=(cls,css)=>{const t=document.createElement('div');t.className=cls;t.style.cssText=css;['pointerdown','pointerup','touchstart','touchend','mousedown','mouseup','click','keydown'].forEach(n=>t.addEventListener(n,e=>e.stopPropagation()));return t};
 const botao=(pai,texto,f,forte)=>{const e=document.createElement('button');e.type='button';e.textContent=texto;e.style.cssText='margin:8px 4px 0;min-height:44px;padding:0 18px;border:0;border-radius:12px;font:700 15px system-ui,sans-serif;cursor:pointer;'+(forte?'background:#ffe14d;color:#141021':'background:#ffffff22;color:#fff');e.onclick=f;pai.appendChild(e);return e};
 const CARTAO='position:fixed;left:12px;right:12px;top:12px;max-width:420px;margin:0 auto;z-index:2147483000;padding:14px;border-radius:16px;border:2px solid #35d9ff;background:#1c1933;color:#fff;font:700 15px/1.4 system-ui,sans-serif;text-align:center;box-shadow:0 10px 30px #0008';
 let parar=null;
 const ouve=()=>{if(parar){parar();parar=null}if(!u)return;
  parar=fb.firestore().collection('salao_convites').where('para','==',u.uid).onSnapshot(s=>s.docs.forEach(d=>{const v=d.data(),quando=v.em&&v.em.toDate?v.em.toDate().getTime():Date.now(),x=window.SALAO.ler(v.jogo);
   if(Date.now()-quando>900000||(!x.tipo||x.tipo==='pede'||x.tipo==='novo')&&!window.SALAO.aceita())return;
   const ref=fb.firestore().collection('salao_convites').doc(d.id),apaga=()=>ref.delete().catch(()=>{});
   if(x.tipo==='sim'){if(window.SALAO.pedido(v.de)){window.SALAO.esquece();apaga().then(()=>location.href=window.SALAO.destino(x))}return}
   if(x.tipo==='vou'){if(Date.now()-quando<180000)window.SALAO.vou(v.de,x,manda,apaga);return}
   if(x.tipo==='fim'){document.querySelectorAll('.salao-convite').forEach(t=>{if(t.dataset.de===v.de)t.remove()});apaga();return}
   if(x.tipo==='pede'&&(x.jogo!==jogo||!window.SALAO.salaAtual()))return;
   const k='aviso_'+d.id+'_'+(v.em&&v.em.seconds||'');let ja='';try{ja=sessionStorage.getItem(k);sessionStorage.setItem(k,'1')}catch(e){}if(ja)return;
   window.SALAO.convite(d.id,v);const t=caixa('salao-convite',CARTAO);t.textContent=window.SALAO.frase(v);const linha=document.createElement('div');t.appendChild(linha);
   t.dataset.de=v.de;const some=()=>{t.remove();return apaga()},recusa=()=>{manda(v.de,'nao:'+x.jogo).catch(()=>{});if(v.de+'_'+u.uid===d.id)t.remove();else some()};
   if(x.tipo==='nao')botao(linha,'Ok',some,true);
   else if(x.tipo==='pede'){botao(linha,'✔ Deixar entrar',()=>{const sala=window.SALAO.salaAtual();t.remove();if(sala)manda(v.de,'sim:'+jogo+'#'+sala).catch(()=>{});if(v.de+'_'+u.uid!==d.id)apaga()},true);botao(linha,'Agora não',recusa)}
   else{botao(linha,'▶ Aceitar e entrar',()=>{const ir=window.SALAO.destino(x);if(x.tipo!=='novo')return void some().then(()=>location.href=ir);
     linha.textContent='Abrindo a sala… aguarde';apaga().then(()=>window.SALAO.aceito(v.de,x,manda)).catch(()=>{linha.textContent='Não deu. Peça para chamar de novo.'})},true);botao(linha,'Recusar',recusa)}
   document.body.appendChild(t);setTimeout(()=>t.remove(),60000)}),()=>{})};
 /* numa sala: botão para chamar quem está on-line, sem precisar passar código */
 let chamar=null,folha=null;
 const lista=async sala=>{if(folha){folha.remove();folha=null;return}
  folha=caixa('salao-chamar',CARTAO+';top:auto;bottom:64px;max-height:60vh;overflow:auto');folha.textContent='Sua sala: '+sala;
  const passa=document.createElement('div');folha.appendChild(passa);
  const cop=botao(passa,'📋 Copiar número',()=>{navigator.clipboard&&navigator.clipboard.writeText(sala).then(()=>cop.textContent='Copiado ✓')});
  botao(passa,'📤 Compartilhar',()=>{const t='Entre na minha sala de '+jogo+' (número '+sala+'): '+window.SALAO.destino({jogo,sala});navigator.share?navigator.share({text:t}).catch(()=>{}):window.open('https://wa.me/?text='+encodeURIComponent(t),'_blank','noopener')});const l=document.createElement('div');l.textContent='Procurando…';folha.appendChild(l);botao(folha,'Fechar',()=>{folha.remove();folha=null});document.body.appendChild(folha);
  try{const q=await fb.firestore().collection('salao_online').orderBy('em','desc').limit(50).get();
   const g=q.docs.map(d=>({id:d.id,...d.data()})).filter(p=>p.id!==u.uid&&p.aceita!==false&&(!p.em||!p.em.toMillis||Date.now()-p.em.toMillis()<180000));
   l.textContent=g.length?'':'Ninguém on-line agora para chamar.';
   g.forEach(p=>{const linha=document.createElement('div');linha.style.cssText='display:flex;align-items:center;justify-content:space-between;gap:8px;text-align:left';const n=document.createElement('span');n.textContent=p.nome;linha.appendChild(n);
    const b=botao(linha,'Chamar',()=>{b.disabled=true;manda(p.id,jogo+'#'+sala).then(()=>b.textContent='Chamado ✓',()=>{b.disabled=false;b.textContent='Tentar de novo'})},true);l.appendChild(linha)})}
  catch(e){l.textContent='Não deu para ver quem está on-line.'}};
 const olha=()=>{if(!u)return;const sala=window.SALAO.salaAtual();
  if(estado()!==antes){avisa();ouve()}
  /* o Salão (em outra aba) precisa saber o número para aceitar pedidos; quem chamei só entra quando a sala existe */
  try{if(sala){localStorage.setItem('salao_sala',JSON.stringify({jogo,sala,em:Date.now()}));const a=JSON.parse(sessionStorage.getItem('salao_avisar'));
     if(a){sessionStorage.removeItem('salao_avisar');if(Date.now()-a.em<300000)manda(a.para,'sim:'+jogo+'#'+sala).catch(()=>{})}}
   else if((JSON.parse(localStorage.getItem('salao_sala'))||{}).jogo===jogo)localStorage.removeItem('salao_sala')}catch(e){}
  const visivel=!!sala&&[...document.querySelectorAll('div,span,b,strong,p,h1,h2,h3')].some(e=>!e.childElementCount&&e.getClientRects().length&&e.textContent.trim()===sala);
  if(visivel&&!chamar){chamar=caixa('salao-chamar-bt','position:fixed;right:10px;bottom:10px;z-index:2147482500');botao(chamar,'👥 Sala '+sala+' · Chamar',()=>lista(window.SALAO.salaAtual()),true).style.boxShadow='0 4px 14px #0008';document.body.appendChild(chamar)}
  if(!visivel&&chamar){chamar.remove();chamar=null}if(!sala&&folha){folha.remove();folha=null}};
 auth.onAuthStateChanged(x=>{u=x;avisa();ouve()});setInterval(olha,2000);setInterval(avisa,60000);document.addEventListener('visibilitychange',avisa)}).catch(()=>{}),4000);
})();
