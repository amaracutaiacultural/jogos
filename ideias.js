/* Caixa de ideias do Salão. Uso: <script src="ideias.js" data-jogo="Nome do jogo" defer></script> */
(()=>{
const eu=document.currentScript;
const el=(t,p,txt)=>{const e=document.createElement(t);Object.assign(e,p||{});if(txt!=null)e.textContent=txt;return e};
const css=el('style',null,'.ij-b{position:fixed;left:0;top:38%;z-index:99990;font:20px/1 system-ui;padding:10px 7px;border:0;border-radius:0 10px 10px 0;background:#ffe14d;opacity:.85}.ij-f{position:fixed;inset:0;z-index:99999;background:#000b;display:flex;align-items:flex-start;justify-content:center;padding:24px 14px;overflow:auto}.ij-c{width:100%;max-width:420px;background:#1b0b3a;color:#fff;border:3px solid #ffe14d;padding:16px;font:16px/1.4 system-ui;-webkit-user-select:text;user-select:text}.ij-c textarea{box-sizing:border-box;width:100%;height:120px;margin:10px 0;font:16px system-ui;padding:8px;-webkit-user-select:text;user-select:text}.ij-c button{font:16px system-ui;min-height:44px;padding:0 16px;margin-right:8px;border:0;background:#35d9ff;color:#12062b}');
/* só com login: usa a conta do Salão (comum.js) */
async function enviar(jogo,texto){
 let nome='';try{nome=localStorage.getItem('salao_nome')||''}catch(e){}
 if(!window.SALAO||!nome)throw 0;
 const fb=await SALAO.firebase(),auth=fb.auth();
 await new Promise(ok=>{const p=auth.onAuthStateChanged(()=>{setTimeout(()=>p&&p(),0);ok()})});
 if(!auth.currentUser)throw 0;
 await fb.firestore().collection('salao_ideias').add({jogo:jogo.slice(0,40),texto:texto.slice(0,600),nome:nome.slice(0,24),em:fb.firestore.FieldValue.serverTimestamp()});
}
function abrir(jogo){
 const f=el('div',{className:'ij-f'}),c=el('form',{className:'ij-c'}),t=el('textarea',{maxLength:600,placeholder:'Sua ideia ou sugestão'}),m=el('p'),ok=el('button',{type:'submit'},'Enviar'),x=el('button',{type:'button'},'Fechar');
 c.append(el('strong',null,'💡 Ideia para '+(jogo==='Capivara'?'Caipivara':jogo)),t,ok,x,m);f.append(c);document.body.append(f);
 ['keydown','keyup','keypress','pointerdown','pointerup','touchstart','touchend','mousedown','click'].forEach(n=>f.addEventListener(n,e=>e.stopPropagation()));
 x.onclick=()=>f.remove();
 c.onsubmit=async e=>{e.preventDefault();const v=t.value.trim();if(v.length<3){m.textContent='Escreva um pouco mais.';return}ok.disabled=true;m.textContent='Enviando…';
  try{await enviar(jogo,v);m.textContent='Recebido. Obrigado!';t.value='';setTimeout(()=>f.remove(),1400)}catch(e){m.textContent='Não foi. Entre pelo Pisca Games e tente de novo.'}ok.disabled=false};
 t.focus();
}
window.salaoIdeia=abrir;
/* 💡 e ❓ somem enquanto a partida está rolando e voltam no menu */
const emFase=()=>!!V&&!!V.phase&&V.phase!=='lobby'&&V.phase!=='end',id=i=>document.getElementById(i);
const EM_JOGO={'Palavra-Chave':emFase,'Breu':emFase,'Matiz':emFase,'Miragem':emFase,
 'Chumbo Grosso':()=>screenNow==='game',
 'Bolha':()=>state==='ready'||state==='count'||state==='play'||state==='pause',
 'Capivara':()=>state==='play',
 'Empilha':()=>!!S&&!S.over&&!id('ovMenu').classList.contains('on'),
 'Edgar Aventureiro':()=>id('ov').hidden,
 'Mutirão':()=>!id('sStudio').hidden,
 'Mar Compartilhado':()=>id('board').classList.contains('on'),
 'Arte & Caos':()=>document.body.classList.contains('playing'),
 'Marinoca Fome Fome':()=>document.body.classList.contains('jogando')};
/* tutorial "Como jogar" (tutorial.js): só aparece nos jogos da lista de lá */
if(eu.dataset.jogo){const t=el('script',{src:new URL('tutorial.js',eu.src).href});t.dataset.jogo=eu.dataset.jogo;document.head.appendChild(t)}
if(!window.SALAO&&eu.dataset.jogo){const s=el('script',{src:new URL('comum.js',eu.src).href});s.dataset.jogo=eu.dataset.jogo;document.head.appendChild(s)}
/* Ranking: percebe o fim da partida e guarda numa fila; o Salão grava na conta.
   Só conta com login feito no Salão. Arte & Caos tem placar próprio, lido direto pelo Salão. */
const FIM={
 'Sísifo':()=>window.SISIFO_FIM,
 'Palavra-Chave':()=>V&&V.phase==='end'&&{v:!!V.winner&&(V.players.find(p=>p.key===V.me)||{}).team===V.winner},
 'Breu':()=>V&&V.phase==='end'&&{v:false},
 'Matiz':()=>V&&V.phase==='end'&&maior(),
 'Miragem':()=>V&&V.phase==='end'&&maior(),
 'Chumbo Grosso':()=>ST&&ST.ph==='end'&&{v:ST.w===myId},
 'Bolha':()=>state==='over'&&{v:!!result&&result.m==='duelo'&&result.rows[0].id===myId},
 'Capivara':()=>(state==='over'||state==='win')&&{v:state==='win'},
 'Empilha':()=>{const e=document.getElementById('ovOver');return e&&e.classList.contains('on')&&{v:false}},
 'Edgar Aventureiro':()=>{const o=document.getElementById('ov'),h=o&&!o.hidden&&o.querySelector('h1');return !!h&&/concluída!|Edgar venceu|^Chegou!/.test(h.textContent)&&{v:h.textContent.startsWith('Edgar venceu')}},
 'Mar Compartilhado':()=>window.MAR_FIM,
 'Orixá.DLL':()=>!!document.querySelector('[data-fim="orixa"]')&&{v:true},
 'Rabo Solto':()=>{const e=document.getElementById('end');return e&&e.classList.contains('show')&&{v:document.getElementById('winner').textContent==='Vitória!'}},
 'Marinoca Fome Fome':()=>{const e=document.getElementById('fim');return e&&!e.hidden&&{v:e.dataset.v==='1'}}
};
function maior(){const eu=V.players.find(p=>p.key===V.me);return !!eu&&{v:eu.score>0&&eu.score===Math.max(...V.players.map(p=>p.score))}}
function anotar(jogo,venceu){const n=jogo.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
 let f={};try{f=JSON.parse(localStorage.getItem('salao_fila'))||{}}catch(e){}
 const x=f[n]||(f[n]={p:0,v:0});x.p++;if(venceu)x.v++;try{localStorage.setItem('salao_fila',JSON.stringify(f))}catch(e){}}
function placar(jogo){const olhar=FIM[jogo];if(!olhar)return;let antes=null;setInterval(()=>{let r=false;try{r=olhar()||false}catch(e){}
 if(r&&antes===false&&ls('salao_nome'))anotar(jogo,r.v);antes=!!r},700)}
/* Nome do login do Salão vale dentro dos jogos. */
const ls=(k,v)=>{try{return v===undefined?localStorage.getItem(k):v?localStorage.setItem(k,v):localStorage.removeItem(k)}catch(e){return null}};
/* jogo em outro endereço (ex.: Render): o Salão manda o primeiro nome depois do # */
const h=/^#jogador=([^&]*)$/.exec(location.hash);
/* aberto dentro do Pisca Pisca (?de=pisca): quem lê o nome é o comum.js, que confere a origem */
if(h&&!(window.self!==window.top&&/[?&]de=pisca(&|$)/.test(location.search))){try{ls('salao_nome',decodeURIComponent(h[1]).slice(0,24))}catch(e){}history.replaceState(null,'',location.pathname+location.search)}
const CAMPOS='#nm,#name,#rcName,#iName,#apelido,#ranknome,#endnome,#on-nick',postos=new WeakSet();
/* um apelido só em todos os jogos: trocou em um, vale nos outros */
function preencher(){const nome=ls('salao_nome')||ls('salao_visita');if(!nome)return;document.querySelectorAll(CAMPOS).forEach(c=>{
 if(!postos.has(c)){postos.add(c);c.addEventListener('change',e=>{const v=c.value.trim().slice(0,12);if(e.isTrusted&&v&&ls('salao_nome')){ls('salao_apelido',v);ls('salao_nome',v)}else if(e.isTrusted&&v&&ls('salao_visita')){ls('salao_apelido',v);ls('salao_visita',v)}})}
 else if(c.dataset.salao===nome)return;
 c.dataset.salao=nome;c.value=nome.slice(0,c.maxLength>0?c.maxLength:12);c.dispatchEvent(new Event('input',{bubbles:true}))})}
const vigiar=()=>{preencher();new MutationObserver(preencher).observe(document.body,{childList:true,subtree:true});addEventListener('storage',preencher)};
document.readyState==='loading'?addEventListener('DOMContentLoaded',vigiar):vigiar();
/* Nas telas de texto e formulário, 💡 e ❓ saem da lateral e vão para uma faixa própria no alto da tela,
   que rola junto com ela: assim não cobrem título, texto nem campo, em pé ou deitado. */
const CANTO={'Chumbo Grosso':'#sHome','Mutirão':'#sHome','Matiz':'#sHome','Miragem':'#sHome','Palavra-Chave':'#sHome',
 'Orixá.DLL':'.screen:has(>.menu)','Marinoca Fome Fome':'#ovTut'};
function cantinho(sel){
 css.textContent+='.ij-b.aj-c,.tut-b.aj-c{position:absolute!important;top:calc(6px + env(safe-area-inset-top))!important;bottom:auto!important;left:auto!important;right:calc(8px + env(safe-area-inset-right))!important;width:44px!important;height:40px!important;min-height:0!important;margin:0!important;padding:0!important;border-radius:10px!important;transform:none!important}'
  +'.tut-b.aj-c{right:calc(58px + env(safe-area-inset-right))!important}.aj-tela{padding-top:calc(52px + env(safe-area-inset-top))!important}';
 const botoes=new Set();
 const ver=()=>{document.querySelectorAll('.ij-b,.tut-b').forEach(b=>botoes.add(b));
  let t=null;try{t=[...document.querySelectorAll(sel)].find(e=>e.getClientRects().length)||null}catch(e){}
  document.querySelectorAll('.aj-tela').forEach(e=>{if(e!==t)e.classList.remove('aj-tela')});
  botoes.forEach(b=>{if(b.dataset.fora)return;
   if(t){if(b.parentNode!==t){if(getComputedStyle(t).position==='static')t.style.position='relative';b.classList.add('aj-c');t.append(b)}t.classList.add('aj-tela')}
   else if(b.classList.contains('aj-c')){b.classList.remove('aj-c');document.body.append(b)}})};
 ver();setInterval(ver,300)}
const ini=()=>{document.head.append(css);const jogo=eu.dataset.jogo;if(!jogo)return;placar(jogo);
 const jogando=EM_JOGO[jogo];
 if(jogando){css.textContent+='html[data-partida="1"] .ij-b,html[data-partida="1"] .tut-b{display:none!important}';
  const ver=()=>{let r=false;try{r=!!jogando()}catch(e){}document.documentElement.dataset.partida=r?'1':'0'};ver();setInterval(ver,300)}
 const b=el('button',{type:'button',className:'ij-b',title:'Mandar ideia'},'💡');b.setAttribute('aria-label','Mandar ideia ou sugestão');
 b.addEventListener('pointerdown',e=>e.stopPropagation());b.onclick=e=>{e.stopPropagation();abrir(jogo)};document.body.append(b);
 addEventListener('pointerdown',e=>{if(!jogando&&e.target.tagName==='CANVAS'){b.dataset.fora='1';b.remove()}},true);
 if(CANTO[jogo])cantinho(CANTO[jogo])};
document.readyState==='loading'?addEventListener('DOMContentLoaded',ini):ini();
})();
