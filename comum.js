/* Peças comuns do Salão de Jogos: o Firebase (login único) e o "quem está jogando o quê".
   A configuração do Firebase do Salão fica AQUI. Guia geral: README.md */
(()=>{
"use strict";
if(window.SALAO)return;
const eu=document.currentScript,base=new URL('.',eu.src).href,titulo=eu.dataset.jogo||eu.dataset.trava||'',
 /* o Rabo Solto às vezes carrega este arquivo pela conta dele, sem data-jogo */
 jogo=eu.dataset.jogo||(/\/rabo\/(index\.html)?$/.test(location.pathname)?'Rabo Solto':'');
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
/* tela de entrada (usada aqui e no app-entrar.html). Fica num shadow DOM para o CSS dos jogos e do Salão não mexer nela,
   e o botão segue o padrão de marca do Google (claro, "G" nas quatro cores) */
window.SALAO.entrada=({jogo='',voltar='',interno=false})=>{
 const e=(t,c,txt)=>{const x=document.createElement(t);if(c)x.className=c;if(txt!=null)x.textContent=txt;return x};
 if(!document.getElementById('salao-fontes')){const f=e('style');f.id='salao-fontes';f.textContent=[['SalaoTitulo','SpaceGrotesk_700Bold',700],['SalaoTexto','DMSans_400Regular',400],['SalaoTexto','DMSans_700Bold',700]].map(([n,a,p])=>'@font-face{font-family:'+n+';src:url('+base+'assets/fontes/'+a+'.ttf) format("truetype");font-weight:'+p+';font-display:swap}').join('');(document.head||document.documentElement).appendChild(f)}
 const host=document.createElement('salao-entrada');host.style.cssText='position:fixed;inset:0;z-index:2147483647;display:block;touch-action:manipulation';
 const raiz=host.attachShadow({mode:'open'});
 const css=e('style');css.textContent=`
*{box-sizing:border-box;margin:0;padding:0}
.tela{position:absolute;inset:0;overflow:hidden auto;overscroll-behavior:contain;display:flex;background:#1a1326 linear-gradient(180deg,#38224f 0,#1a1326 62%);color:#fff1db;font:400 15px/1.45 SalaoTexto,system-ui,sans-serif;text-align:center;-webkit-text-size-adjust:100%;
 padding:calc(14px + env(safe-area-inset-top)) env(safe-area-inset-right) calc(14px + env(safe-area-inset-bottom)) env(safe-area-inset-left)}
.cx{margin:auto;width:100%;max-width:480px;display:flex;flex-direction:column;align-items:center;gap:clamp(12px,2.4vh,22px)}
.marca{display:flex;align-items:center;gap:9px;text-align:left;font:700 20px/1 SalaoTitulo,system-ui;letter-spacing:-.8px}
.marca i{width:36px;height:36px;border-radius:8px;background:#f2cb58;box-shadow:inset 0 -4px 0 #ac8138;display:grid;place-items:center;color:#302039}
.marca small{display:block;margin-top:4px;font:700 10px/1 SalaoTexto,system-ui;letter-spacing:1.7px;color:#c7b7d9}
.mosaico{--t:clamp(78px,13vh,112px);width:100%;transform:rotate(-3deg);overflow:hidden;-webkit-mask-image:linear-gradient(90deg,transparent,#000 9%,#000 91%,transparent);mask-image:linear-gradient(90deg,transparent,#000 9%,#000 91%,transparent)}
.mosaico div{height:var(--t);background:url("${base}entrada-capas.webp?v=2") repeat-x 0 0/calc(var(--t)*8) calc(var(--t)*2);animation:anda 46s linear infinite}
.mosaico div+div{background-position-y:calc(var(--t)*-1);animation-direction:reverse}
@keyframes anda{from{background-position-x:0}to{background-position-x:calc(var(--t)*-8)}}
.lado{width:100%;display:flex;flex-direction:column;align-items:center;gap:clamp(10px,1.8vh,16px);padding:0 22px}
h1{font:700 clamp(27px,7.4vw,34px)/1.08 SalaoTitulo,system-ui;letter-spacing:-.6px}h1 b{color:#f2cb58}
p{max-width:340px;color:#d9cdea}
ul{list-style:none;display:flex;flex-wrap:wrap;justify-content:center;gap:8px}
li{padding:5px 11px;border-radius:6px;border:1px solid #735d93;background:#38264d;color:#f6d575;font-weight:700;font-size:13px}
button{font:inherit;cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent}
[hidden]{display:none!important}
.g{width:100%;max-width:320px;min-height:54px;display:flex;align-items:center;justify-content:center;gap:10px;padding:0 12px;border:1px solid #747775;border-radius:27px;background:#fff;color:#1f1f1f;font:500 17px/20px Roboto,system-ui,sans-serif;box-shadow:0 4px 0 #0d0816}
.g:active{transform:translateY(2px);box-shadow:0 2px 0 #0d0816}.g:disabled{cursor:default}.g:disabled span{opacity:.5}
.g svg{width:20px;height:20px;flex:0 0 auto}
.amarelo{min-height:48px;padding:0 22px;border:0;border-radius:8px;background:#f2cb58;color:#2c1c31;font-weight:700;text-decoration:none;display:inline-flex;align-items:center}
.msg{color:#ffd9d9;font-weight:700}.msg:empty{display:none}
.nota{font-size:12.5px;color:#b6a7cb;max-width:320px}
a.volta{color:#f6d575;min-height:44px;display:inline-flex;align-items:center}
button:focus-visible,a:focus-visible{outline:3px solid #35d9ff;outline-offset:3px}
@media (orientation:landscape) and (max-height:560px){.cx{max-width:860px;flex-direction:row;flex-wrap:wrap;align-content:center;column-gap:8px;row-gap:8px}
 .marca{width:100%;justify-content:center}.mosaico{--t:clamp(70px,27vh,120px);flex:1 1 0;min-width:0}.lado{flex:1 1 0;min-width:0;gap:8px;padding:0 16px}h1{font-size:clamp(21px,3.4vw,30px)}p{font-size:14px}.g{min-height:48px}a.volta{min-height:32px}}
@media (max-width:340px){li{padding:4px 8px;font-size:12px}ul{gap:6px}}
@media (max-height:600px) and (orientation:portrait){.mosaico div+div{display:none}}
@media (prefers-reduced-motion:reduce){.mosaico div{animation:none}}`;
 const tela=e('div','tela'),cx=e('main','cx'),lado=e('div','lado');
 const marca=e('div','marca'),ico=e('i'),nm=e('div');ico.innerHTML='<svg width="30" height="30" viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="#302039" stroke-width="1.5" stroke-linecap="round" d="M1.5 5.2C4 9 8 9.6 12 8.6S20 6 22.5 4.6"/><g fill="#302039"><rect x="4.1" y="7.8" width="3" height="2.6" rx=".6"/><rect x="10.5" y="8.7" width="3" height="2.6" rx=".6"/><rect x="16.9" y="6.9" width="3" height="2.6" rx=".6"/></g><g stroke="#302039" stroke-width=".9"><ellipse cx="5.6" cy="14" rx="2.7" ry="3.8" fill="#ff5da2"/><ellipse cx="12" cy="15.4" rx="2.9" ry="4.2" fill="#35d9ff"/><ellipse cx="18.4" cy="13.1" rx="2.7" ry="3.8" fill="#6ee07f"/></g><g fill="#fff"><circle cx="4.8" cy="12.6" r=".8"/><circle cx="11.1" cy="13.8" r=".8"/><circle cx="17.6" cy="11.7" r=".8"/></g></svg>';
 nm.append('pisca.',e('small','','GAMES'));marca.append(ico,nm);
 const mosaico=e('div','mosaico');mosaico.setAttribute('aria-hidden','true');mosaico.append(e('div'),e('div'));
 const h=e('h1');h.append('Bora jogar com ',e('b','','a turma?'));
 const frase=e('p','',interno?'Para entrar, abra este link no Chrome ou no Safari.':jogo?'Entre para jogar '+jogo.replace(/^Capivara$/,'Caipivara')+'. É de graça e leva um toque.':'Mais de uma dúzia de jogos. É de graça e você entra com um toque.');
 const vant=e('ul');['Ranking','Convites','Chat','Perfil'].forEach(t=>vant.append(e('li','',t)));
 const botao=e('button','g');botao.type='button';botao.innerHTML='<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>';
 botao.append(e('span','','Entrar com Google'));botao.hidden=interno;
 const copia=e('button','amarelo','Copiar o link');copia.type='button';copia.hidden=!interno||!navigator.clipboard;copia.onclick=()=>navigator.clipboard.writeText(location.href).then(()=>copia.textContent='Link copiado ✓',()=>{});
 const msg=e('p','msg');msg.setAttribute('role','status');
 const nota=e('p','nota','Os outros jogadores veem seu apelido ou primeiro nome, nunca seu e-mail.');
 lado.append(h,frase,vant,botao,copia,msg,nota);if(voltar){const a=e('a','volta','← Pisca Games');a.href=voltar;lado.append(a)}
 cx.append(marca,mosaico,lado);tela.append(cx);raiz.append(css,tela);
 ['pointerdown','pointerup','touchstart','touchend','mousedown','mouseup','click'].forEach(n=>host.addEventListener(n,v=>v.stopPropagation()));
 return{host,botao,lado,diz:t=>msg.textContent=t||'',frase:t=>frase.textContent=t}};
/* ---------- contas: convidado, apelido + senha e a passagem de quem jogava com Google ----------
   O Firebase continua sendo o banco. A conta de apelido é e-mail/senha com um e-mail inventado, que ninguém recebe. */
const DOMINIO='@piscagames.example.com',SONDA='sonda',SENHA_MIN=8;
const ls=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k)||'';v?localStorage.setItem(k,v):localStorage.removeItem(k)}catch(e){}return''};
const nomeLimpo=t=>Array.from(String(t||'').replace(/[\u0000-\u001f\u007f\u200b-\u200f\u2028-\u202e\u2066-\u2069]/g,'').replace(/\s+/g,' ').trim()).slice(0,12).join('').trim();
/* "João Silva" e "joaosilva" são a mesma conta */
const chaveDe=a=>String(a||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'');
const chaveOk=k=>/^[a-z0-9]{3,12}$/.test(k)&&k!==SONDA;
const temSenha=u=>!!u&&(u.providerData||[]).some(p=>p&&p.providerId==='password');
const nomeDaConta=u=>nomeLimpo(temSenha(u)?u.displayName:(u.displayName||'').split(' ')[0])||'Jogador';
const visita=()=>ls('salao_visita');
const marcaVisita=()=>document.documentElement.classList.toggle('sem-conta',!!visita());
function viraVisita(n){ls('salao_visita',n);ls('salao_apelido',n);marcaVisita()}
function esqueceVisita(){if(!visita())return;ls('salao_visita','');ls('salao_apelido','');marcaVisita()}
(()=>{const c=document.createElement('style');c.textContent='html.sem-conta :is(.ij-b,main .soc){display:none!important}';document.head.appendChild(c);marcaVisita()})();
/* endereço com que a página abriu (os jogos apagam ?entrar= e ?sala= logo de cara) */
const CHEGADA=(()=>{try{return performance.getEntriesByType('navigation')[0].name||location.href}catch(e){return location.href}})();
/* aberto dentro do Pisca Pisca: só vale com a origem da página de fora confirmada pelo navegador */
const DE_FORA='https://pisca-pisca.onrender.com';
const embutido=(()=>{try{
 if(window.self===window.top)return false;
 let marca='';try{marca=sessionStorage.getItem('salao_embutido')||''}catch(e){}
 const veio=[CHEGADA,location.href].some(u=>new URL(u,location.href).searchParams.get('de')==='pisca');
 const a=location.ancestorOrigins;let ok;
 if(a&&a.length)ok=a[0]===DE_FORA&&(veio||!!marca);
 else{const r=document.referrer?new URL(document.referrer).origin:'';ok=(r===DE_FORA&&veio)||(r===location.origin&&!!marca)}
 if(ok)try{sessionStorage.setItem('salao_embutido','1')}catch(e){}
 return ok}catch(e){return false}})();
if(embutido){let n='';for(const u of[location.href,CHEGADA]){const m=/[#&]jogador=([^&]*)/.exec(u);if(m){try{n=nomeLimpo(decodeURIComponent(m[1]))}catch(e){}break}}
 if(!ls('salao_nome'))viraVisita(n||visita()||'Jogador')}

const espera=(p,ms)=>Promise.race([p,new Promise((_,no)=>setTimeout(()=>no({code:'tempo'}),ms))]);
let comSenha=null,comCodigo=null;
/* o cadastro está ligado no console? Pergunta com uma entrada que nunca existe (não cria nada) */
const senhaLigada=()=>comSenha||(comSenha=(async()=>{try{if(sessionStorage.getItem('salao_senha')==='sim')return true}catch(e){}
 const fb=await firebaseDoSalao();
 try{await espera(fb.auth().signInWithEmailAndPassword(SONDA+DOMINIO,aleatorio(18)),8000)}catch(e){if(e&&e.code==='auth/operation-not-allowed')return false;if(e&&(e.code==='tempo'||e.code==='auth/network-request-failed')){comSenha=null;return true}}
 try{sessionStorage.setItem('salao_senha','sim')}catch(e){}return true})().catch(()=>{comSenha=null;return true}));
/* a regra de salao_recupera já foi publicada? */
const recuperaLigada=()=>comCodigo||(comCodigo=firebaseDoSalao().then(fb=>espera(fb.firestore().collection('salao_recupera').doc('0'.repeat(64)).get({source:'server'}),8000)).then(()=>true,()=>{comCodigo=null;return false}));
/* código de recuperação: 20 letras e números sem os que se confundem = 100 bits */
const LETRAS='0123456789ABCDEFGHJKMNPQRSTVWXYZ';
function aleatorio(n){return Array.from(crypto.getRandomValues(new Uint8Array(n)),b=>LETRAS[b&31]).join('')}
const soCodigo=t=>String(t||'').toUpperCase().replace(/[^A-Z0-9]/g,'').replace(/O/g,'0').replace(/[IL]/g,'1');
const b64=a=>btoa(String.fromCharCode(...new Uint8Array(a))),deB64=t=>Uint8Array.from(atob(t),c=>c.charCodeAt(0));
const hex=a=>Array.from(new Uint8Array(a),b=>b.toString(16).padStart(2,'0')).join('');
const idDe=async k=>hex(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(k)));
const chaveDoCodigo=async(codigo,sal)=>crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt:sal,iterations:300000},await crypto.subtle.importKey('raw',new TextEncoder().encode(codigo),'PBKDF2',false,['deriveKey']),{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
/* guarda a senha trancada com um código novo. Devolve o código, ou '' se o banco não aceitou (aí nada é mostrado) */
async function novoCodigo(senha){try{
 const fb=await firebaseDoSalao(),u=fb.auth().currentUser,email=String(u&&u.email||'');if(!email.endsWith(DOMINIO))return'';
 await u.getIdToken(true); /* a regra confere o e-mail que vai no token */
 const codigo=aleatorio(20),sal=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12));
 const cifra=await crypto.subtle.encrypt({name:'AES-GCM',iv},await chaveDoCodigo(codigo,sal),new TextEncoder().encode(senha));
 await espera(fb.firestore().collection('salao_recupera').doc(await idDe(email.slice(0,-DOMINIO.length))).set({uid:u.uid,v:1,sal:b64(sal),iv:b64(iv),cifra:b64(cifra),em:fb.firestore.FieldValue.serverTimestamp()}),10000);
 return codigo.match(/.{4}/g).join('-')}catch(e){return''}}
/* apelido + código -> senha guardada */
async function abreCodigo(k,codigo){
 const fb=await firebaseDoSalao(),d=await espera(fb.firestore().collection('salao_recupera').doc(await idDe(k)).get({source:'server'}),10000);
 if(!d.exists)throw{code:'codigo'};const x=d.data();
 try{return new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:deB64(x.iv)},await chaveDoCodigo(soCodigo(codigo),deB64(x.sal)),deB64(x.cifra)))}catch(e){throw{code:'codigo'}}}
const ERROS={'auth/operation-not-allowed':'A conta com apelido e senha ainda não está ligada. Jogue como convidado ou entre com Google.',
 'auth/email-already-in-use':'Esse apelido já tem dono. Escolha outro.','auth/weak-password':'Senha fraca. Use pelo menos '+SENHA_MIN+' letras ou números.',
 'auth/too-many-requests':'Muitas tentativas. Espere um pouco e tente de novo.','auth/network-request-failed':'Sem internet agora.',
 'auth/requires-recent-login':'Por segurança, saia da conta, entre de novo e repita.','auth/popup-blocked':'O navegador bloqueou a janela do Google.',
 'auth/credential-already-in-use':'Esse apelido já está ligado a outra conta. Escolha outro.','codigo':'Apelido ou código não conferem.','tempo':'A conexão demorou demais. Tente de novo.'};
for(const c of['auth/wrong-password','auth/user-not-found','auth/invalid-credential','auth/invalid-login-credentials','auth/invalid-email'])ERROS[c]='Apelido ou senha não conferem.';
const erroDe=e=>ERROS[e&&e.code]||'Não deu certo agora. Tente de novo.';

/* a tela: a de entrada (acima) com as vistas de conta. "fixa" = porta do jogo, sem botão de fechar */
let conta=null;
function fechaConta(){if(!conta)return;conta.host.remove();conta=null;window.SALAO.fluxo=false}
/* terminou de entrar: guarda o nome e reabre a página no endereço de chegada (para o link de sala valer) */
function pronta(){
 try{const u=new URL(CHEGADA);if(u.origin===location.origin&&u.pathname===location.pathname)history.replaceState(history.state,'',CHEGADA)}catch(e){}
 location.reload()}
function entrou(u,nome){esqueceVisita();ls('salao_quer_senha','');const n=nome||ls('salao_apelido')||nomeDaConta(u);ls('salao_nome',n);ls('salao_apelido',n);pronta()}
function abrirConta({jogo='',voltar='',fixa=false,vista='inicio'}={}){
 if(embutido)return null;
 if(conta){if(vista!=='senha'&&vista!=='codigo'){conta.vai(vista);return conta}fechaConta()}
 const app=!!window.AndroidSalao,interno=!app&&/FBAN|FBAV|Instagram|WhatsApp|; wv\)/.test(navigator.userAgent);
 const porta=window.SALAO.entrada({jogo,voltar}),raiz=porta.host.shadowRoot,lado=porta.lado,google=porta.botao,tela=raiz.querySelector('.tela');
 const e=(t,c,txt)=>{const x=document.createElement(t);if(c)x.className=c;if(txt!=null)x.textContent=txt;return x};
 raiz.querySelector('style').textContent+=`
.tela{text-transform:none;letter-spacing:normal;touch-action:pan-y}
.v{width:100%;max-width:320px;display:flex;flex-direction:column;align-items:center;gap:10px}
.v form{width:100%;display:flex;flex-direction:column;gap:10px}
label{display:flex;flex-direction:column;gap:4px;text-align:left;font-weight:700;font-size:13px;color:#d9cdea}
input{width:100%;min-height:48px;padding:0 14px;border-radius:8px;border:1px solid #735d93;background:#23162f;color:#fff1db;font:400 16px SalaoTexto,system-ui,sans-serif;-webkit-user-select:text;user-select:text}
input[readonly]{opacity:.7}
input:focus-visible{outline:3px solid #35d9ff;outline-offset:2px}
.v .amarelo,.sec{width:100%;min-height:48px;display:flex;align-items:center;justify-content:center;border-radius:8px;font-weight:700}
.v .amarelo:disabled{opacity:.5}
.sec{border:1px solid #735d93;background:#38264d;color:#fff1db}
.lk{min-height:44px;padding:0 6px;border:0;background:none;color:#f6d575;text-decoration:underline}
.v .g{max-width:none}
.cod{width:100%;padding:14px 6px;border-radius:8px;border:2px dashed #f2cb58;background:#23162f;color:#f2cb58;font:700 clamp(15px,4.6vw,19px)/1.4 ui-monospace,Menlo,monospace;letter-spacing:1px;-webkit-user-select:all;user-select:all;overflow-wrap:anywhere}
.cx:not(.inicio) :is(.mosaico,ul){display:none}
@media (orientation:landscape) and (max-height:560px){.cx:not(.inicio){max-width:420px}.cx:not(.inicio) .lado{flex:1 0 100%}}`;
 google.remove();lado.querySelector('.nota').remove();const volta=lado.querySelector('a.volta');
 const cx=raiz.querySelector('.cx'),titulo=lado.querySelector('h1'),frase=lado.querySelector('p'),v=e('div','v'),msg=lado.querySelector('.msg');
 lado.insertBefore(v,msg);if(volta&&!fixa)volta.remove();
 ['keydown','keyup','keypress','input','touchmove','wheel'].forEach(n=>porta.host.addEventListener(n,x=>x.stopPropagation()));
 let auth=null,ligada=true,codigos=null,atual='',logado=null,meu=0;
 const diz=porta.diz;
 const botao=(t,cls,f)=>{const b=e('button',cls,t);b.type='button';b.onclick=f;v.appendChild(b);return b};
 const campo=(f,rotulo,p)=>{const l=e('label','',rotulo),i=e('input');Object.entries(p).forEach(([k,x])=>i.setAttribute(k,x));l.appendChild(i);f.appendChild(l);return i};
 const apelido=(f,valor,auto='username')=>{const i=campo(f,'Apelido',{name:'username',autocomplete:auto,autocapitalize:'none',autocorrect:'off',spellcheck:'false',maxlength:'12',required:''});i.value=valor||'';return i};
 const senha=(f,rotulo,auto)=>campo(f,rotulo,{type:'password',name:'password',autocomplete:auto,maxlength:'64',required:'',...(auto==='new-password'?{minlength:String(SENHA_MIN)}:{})});
 const form=(texto,f)=>{const x=e('form'),b=e('button','amarelo',texto);b.type='submit';x.noValidate=true;v.appendChild(x);
  x.onsubmit=async ev=>{ev.preventDefault();if(b.disabled)return;diz('');if(!auth&&atual!=='convidado')return diz('Sem internet agora. Só o modo convidado funciona.');
   b.disabled=true;try{await f()}catch(er){window.SALAO.fluxo=!!logado;diz(erroDe(er))}b.disabled=false};
  return{f:x,pronto:()=>x.appendChild(b)}};
 const chaveValida=a=>{const k=chaveDe(a);if(!chaveOk(k)){diz('O apelido precisa de 3 a 12 letras ou números.');return''}return k};
 const senhaValida=s=>{if(s.length<SENHA_MIN){diz('A senha precisa de pelo menos '+SENHA_MIN+' letras ou números.');return false}return true};
 const nomeAtual=()=>logado?String(logado.email||'').replace(DOMINIO,''):'';
 /* depois de criar ou trocar a senha: mostra o código uma única vez (se o banco aceitar) */
 const fim=(u,nome)=>entrou(u,nome);
 async function codigoEsegue(s,u,nome){
  vai('aguarde');const c=await novoCodigo(s);
  vista_('Seu código de recuperação',c?'Anote ou tire um print. Ele aparece só agora e é o único jeito de recuperar a senha.':'Conta pronta. A recuperação de senha ainda não está disponível, então guarde bem a sua senha.');
  if(c){v.appendChild(e('div','cod',c));
   if(navigator.clipboard)botao('Copiar código','sec',ev=>navigator.clipboard.writeText(c).then(()=>ev.target.textContent='Copiado ✓',()=>{}));
   botao('Já guardei, continuar','amarelo',()=>fim(u,nome))}
  else botao('Continuar','amarelo',()=>fim(u,nome))}
 function vista_(h,p){v.textContent='';diz('');titulo.textContent=h;frase.textContent=p||'';frase.hidden=!p;tela.scrollTop=0}
 /* preenche só esse pedaço quando a resposta chega: redesenhar a tela apagaria o que foi digitado */
 function poeRecuperacao(){const r=v.querySelector('.rec');if(!r||codigos===null)return;r.textContent='';
  if(codigos){const b=e('button','lk','Esqueci a senha');b.type='button';b.onclick=()=>vai('esqueci');r.appendChild(b)}else r.appendChild(e('p','nota','Recuperação de senha ainda não disponível.'))}
 function voltaInicio(){if(logado)return fim(logado);botao('← Voltar','lk',()=>vai('inicio'))}
 async function comGoogle(){
  if(app){ls('salao_quer_senha','1');return window.AndroidSalao.login()}
  if(!auth)return;diz('');window.SALAO.fluxo=true;const antes=ls('salao_apelido');if(visita())ls('salao_apelido','');
  try{const r=await auth.signInWithPopup(new firebase.auth.GoogleAuthProvider());logado=r.user;
   if(!ligada&&!temSenha(logado))return fim(logado);
   vai('senha')}
  catch(er){window.SALAO.fluxo=false;ls('salao_apelido',antes);if(!/popup-closed|cancelled-popup/.test(er.code))diz(er.code==='auth/popup-blocked'?erroDe(er):'Não deu para entrar. Permita a janela do Google e tente de novo.')}}
 google.onclick=comGoogle;
 const VISTAS={
  inicio(){
   titulo.textContent='';titulo.append('Bora jogar com ',e('b','','a turma?'));frase.hidden=false;frase.textContent=jogo?'Entre para jogar '+jogo.replace(/^Capivara$/,'Caipivara')+'. É de graça.':'Mais de uma dúzia de jogos. É de graça.';
   v.textContent='';diz('');
   if(ligada){botao('Entrar','amarelo',()=>vai('entrar'));botao('Criar conta','sec',()=>vai('criar'))}
   else v.appendChild(e('p','msg','A conta com apelido e senha ainda não está ligada.'));
   if(!visita())botao('Jogar como convidado','sec',()=>vai('convidado'));
   botao(ligada?'Já jogava com Google?':'Entrar com Google','lk',()=>vai('google'))},
  convidado(){
   vista_('Jogar como convidado','Só um apelido. Convidado não entra no ranking, no chat nem nos convites; salas por número funcionam.');
   const x=form('Jogar',async()=>{const n=nomeLimpo(a.value);if(!n)return diz('Escreva um apelido.');ls('salao_nome','');viraVisita(n);pronta()});
   const a=apelido(x.f,'','nickname');x.pronto();voltaInicio()},
  entrar(){
   vista_('Entrar','Use o apelido e a senha da sua conta.');
   const x=form('Entrar',async()=>{const k=chaveValida(a.value);if(!k)return;window.SALAO.fluxo=true;if(visita())ls('salao_apelido','');
    const r=await auth.signInWithEmailAndPassword(k+DOMINIO,s.value);fim(r.user,nomeDaConta(r.user))});
   const a=apelido(x.f),s=senha(x.f,'Senha','current-password');x.pronto();
   v.appendChild(e('div','rec'));poeRecuperacao();
   voltaInicio()},
  criar(){
   vista_('Criar conta','Para ranking, chat, convites e skins. Já jogava com Google? Volte e use essa opção para não perder seus pontos.');
   const x=form('Criar conta',async()=>{const k=chaveValida(a.value),n=nomeLimpo(a.value);if(!k||!senhaValida(s.value))return;
    window.SALAO.fluxo=true;const antes=ls('salao_apelido');ls('salao_apelido',n);
    let r;try{r=await auth.createUserWithEmailAndPassword(k+DOMINIO,s.value)}catch(er){ls('salao_apelido',antes);if(er.code==='auth/operation-not-allowed'){ligada=false;window.SALAO.fluxo=false;vai('inicio')}throw er}
    logado=r.user;try{await r.user.updateProfile({displayName:n})}catch(er){}
    await codigoEsegue(s.value,r.user,n)});
   const a=apelido(x.f),s=senha(x.f,'Senha (mínimo '+SENHA_MIN+')','new-password');x.pronto();
   v.appendChild(e('p','nota','Os outros jogadores veem seu apelido. Não pedimos e-mail.'));voltaInicio()},
  google(){
   vista_(ligada?'Já jogava com Google?':'Entrar com Google',ligada?'Entre com o Google uma última vez e crie uma senha. Seus pontos e skins continuam na mesma conta.':'Seus pontos e skins continuam na sua conta.');
   if(interno){v.appendChild(e('p','msg','Para usar o Google, abra este link no Chrome ou no Safari.'));if(navigator.clipboard)botao('Copiar o link','sec',ev=>navigator.clipboard.writeText(location.href).then(()=>ev.target.textContent='Link copiado ✓',()=>{}))}
   else{google.disabled=!auth&&!app;v.appendChild(google)}
   voltaInicio()},
  senha(){
   const tem=temSenha(logado),minha=tem?nomeAtual():'';
   vista_(tem?'Trocar a senha':'Crie sua senha',tem?'Sua conta já tem apelido e senha. Se esqueceu a senha, escolha uma nova.':'O login com Google vai acabar. Crie a senha para manter seus pontos e skins: daqui para a frente você entra com este apelido e senha.');
   const x=form('Salvar',async()=>{const k=tem?minha:chaveValida(a.value),n=nomeLimpo(tem?ls('salao_apelido')||logado.displayName:a.value);if(!k||!senhaValida(s.value))return;
    window.SALAO.fluxo=true;
    if(tem)await logado.updatePassword(s.value);
    else{try{await logado.linkWithCredential(firebase.auth.EmailAuthProvider.credential(k+DOMINIO,s.value))}
      catch(er){if(er.code==='auth/operation-not-allowed'){v.textContent='';frase.textContent='Ainda não deu para criar a senha. Nada se perde: continue com o Google e tente outro dia.';botao('Continuar','amarelo',()=>fim(logado))}
       if(er.code==='auth/provider-already-linked')return fim(logado);throw er}
     try{await logado.updateProfile({displayName:n})}catch(er){}
     ls('salao_apelido',n)}
    logado=auth.currentUser||logado;await codigoEsegue(s.value,logado,n)});
   const a=apelido(x.f,minha||nomeLimpo(ls('salao_apelido')||(logado.displayName||'').split(' ')[0])),s=senha(x.f,tem?'Senha nova':'Senha (mínimo '+SENHA_MIN+')','new-password');
   if(tem)a.readOnly=true;x.pronto();botao('Agora não','lk',()=>fim(logado))},
  esqueci(){
   vista_('Recuperar a senha','Digite o apelido e o código que você guardou.');
   const x=form('Recuperar',async()=>{const k=chaveValida(a.value);if(!k)return;const s=await abreCodigo(k,c.value);
    window.SALAO.fluxo=true;if(visita())ls('salao_apelido','');
    try{logado=(await auth.signInWithEmailAndPassword(k+DOMINIO,s)).user}catch(er){if(/password|credential|not-found/.test(er.code))return void(window.SALAO.fluxo=false,diz('Este código não vale mais.'));throw er}
    vai('senha')});
   const a=apelido(x.f),c=campo(x.f,'Código de recuperação',{autocomplete:'off',autocapitalize:'characters',autocorrect:'off',spellcheck:'false',maxlength:'30',required:''});x.pronto();voltaInicio()},
  codigo(){ /* quem já tem conta e quer um código (novo) */
   vista_('Código de recuperação','Confirme sua senha. O código antigo, se existir, deixa de valer.');
   const x=form('Gerar código',async()=>{const u=auth.currentUser;await u.reauthenticateWithCredential(firebase.auth.EmailAuthProvider.credential(u.email,s.value));
    const c=await novoCodigo(s.value);if(!c)return diz('A recuperação ainda não está disponível.');
    vista_('Seu código de recuperação','Anote ou tire um print. Ele aparece só agora.');v.appendChild(e('div','cod',c));botao('Já guardei','amarelo',fechaConta)});
   const a=apelido(x.f,nomeAtual()),s=senha(x.f,'Senha','current-password');a.readOnly=true;x.pronto()},
  aguarde(){vista_('Só um instante…','')}};
 function vai(nome){atual=nome;cx.className='cx'+(nome==='inicio'?' inicio':'');VISTAS[nome]();
  if(!fixa&&nome!=='aguarde'&&!logado)botao('✕ Fechar','lk',fechaConta)}
 conta={host:porta.host,fixa,vai};
 document.documentElement.appendChild(porta.host);
 const precisa=vista==='senha'||vista==='codigo';vai(precisa?'aguarde':vista);
 firebaseDoSalao().then(async fb=>{auth=fb.auth();google.disabled=false;
  const u=await new Promise(ok=>{let p;p=auth.onAuthStateChanged(x=>{setTimeout(()=>p&&p(),0);ok(x)})});
  if(precisa){if(!u)return vai('inicio');logado=vista==='senha'?u:null;window.SALAO.fluxo=true;return vai(vista)}
  const [s,c]=await Promise.all([senhaLigada(),recuperaLigada()]);codigos=c;
  const mudou=s!==ligada;ligada=s;if(atual==='inicio'&&mudou)vai(atual);poeRecuperacao()})
  .catch(()=>diz('Sem internet: por enquanto, só como convidado.'));
 return conta}
/* só joga quem entrou: como convidado ou com conta (os apps APK de um jogo só levam os arquivos dentro e ficam de fora) */
function trava(){
 if(!titulo||embutido||location.origin!==new URL(base).origin||/RaboApp|ArteCaosApp/.test(navigator.userAgent))return;
 const fecha=()=>{if(!(conta&&conta.fixa))abrirConta({jogo,voltar:jogo?base:'',fixa:true})}, /* aberta, não volta ao começo: a pessoa pode estar digitando */
  abre=()=>{if(conta&&conta.fixa)fechaConta()};
 ['keydown','keyup','keypress'].forEach(n=>window.addEventListener(n,e=>{if(conta&&e.key!=='Tab'&&e.key!=='Enter')e.stopImmediatePropagation()},true));
 if(!ls('salao_nome')&&!visita())fecha();
 firebaseDoSalao().then(fb=>{fb.auth().onAuthStateChanged(u=>{
   if(window.SALAO.fluxo)return; /* a tela de conta está no meio de um passo: ela termina sozinha */
   if(!u){ls('salao_nome','');return visita()?undefined:fecha()}
   esqueceVisita();
   if(!ls('salao_nome')){ls('salao_nome',(ls('salao_apelido')||nomeDaConta(u)).slice(0,24));if(ls('salao_nome'))return location.reload()} /* sem armazenamento, não recarrega em laço */
   abre()})})
  .catch(()=>{});
}
/* dentro do Pisca Pisca: entra com o login de lá */
if(embutido){const s=document.createElement('script');s.src=base+'login-pisca.js';document.head.appendChild(s)}
Object.assign(window.SALAO,{embutido,visita,temSenha,nomeDaConta,senhaLigada,recuperaLigada,abrirConta,fechaConta,fluxo:false});
trava();
/* veio do Mar Compartilhado sem passar pelo Salão: depois do login, volta para lá (endereço fixo) */
const q=new URLSearchParams(location.search);
if(eu.dataset.trava&&q.get('ir')==='mar')firebaseDoSalao().then(fb=>fb.auth().onAuthStateChanged(u=>{if(window.SALAO.fluxo||!u&&!visita())return;
 let n='';try{n=localStorage.getItem('salao_apelido')||localStorage.getItem('salao_nome')||''}catch(e){}
 const sala=(q.get('sala')||'').replace(/[^A-Za-z0-9]/g,'').slice(0,6);
 location.replace('mar/'+(sala?'?sala='+sala:''))})).catch(()=>{});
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
/* jogos com sala. PROPRIOS leem ?criar= e ?entrar= sozinhos; SEMNUM sorteiam o próprio código (o número do convite não é o da sala) */
const PROPRIOS=window.SALAO.PROPRIOS=['Arte & Caos','Bolha','Edgar Aventureiro','Mar Compartilhado','Rabo Solto','Marinoca Fome Fome'],SEMNUM=window.SALAO.SEMNUM=['Arte & Caos','Rabo Solto'];
window.SALAO.SALAS=['Breu','Chumbo Grosso','Matiz','Miragem','Palavra-Chave','Mutirão',...PROPRIOS];
window.SALAO.ler=t=>{const m=/^(nao:|pede:|sim:|novo:|vou:|fim:)?(.*?)(?:#([A-Za-z0-9]{4,6}))?$/.exec(t||''),tipo=(m[1]||'').slice(0,-1);return{tipo,nao:tipo==='nao',jogo:m[2],sala:m[3]||''}};
window.SALAO.frase=v=>{const c=window.SALAO.ler(v.jogo);return v.nome+({nao:' não pode jogar '+c.jogo+' agora',pede:' quer entrar na sua sala de '+c.jogo,sim:' liberou sua entrada em '+c.jogo}[c.tipo]||' te chamou para jogar '+c.jogo)+(c.sala&&c.tipo!=='nao'&&!(c.tipo==='novo'&&SEMNUM.includes(c.jogo))?' · sala '+c.sala:'')};
/* tela de "estou indo": aparece no mesmo instante do toque (tela(null) tira) */
let cortina=null;
const tela=window.SALAO.tela=(texto,botoes=[])=>{if(cortina){cortina.remove();cortina=null}if(!texto)return;
 cortina=document.createElement('div');cortina.className='salao-tela';cortina.style.cssText='position:fixed;inset:0;z-index:2147483250;display:flex;align-items:center;justify-content:center;padding:24px;background:#12072ae8;touch-action:manipulation';
 const c=document.createElement('div');c.style.cssText='max-width:340px;text-align:center;color:#fff;font:700 18px/1.5 system-ui,sans-serif';c.textContent=texto;const l=document.createElement('div');c.appendChild(l);
 botoes.forEach(([r,f])=>{const b=document.createElement('button');b.type='button';b.textContent=r;b.style.cssText='margin:12px 4px 0;min-height:44px;padding:0 18px;border:0;border-radius:12px;font:700 15px system-ui,sans-serif;background:#ffe14d;color:#141021';b.onclick=f;l.appendChild(b)});
 ['pointerdown','pointerup','touchstart','touchend','mousedown','mouseup','click','keydown'].forEach(n=>cortina.addEventListener(n,e=>e.stopPropagation()));
 cortina.appendChild(c);(document.body||document.documentElement).appendChild(cortina)};
addEventListener('pageshow',e=>{if(e.persisted)tela(null)}); /* voltou pelo botão do aparelho */
/* abrir o jogo por convite: esquece a sala antiga, senão o jogo volta sozinho para ela */
window.SALAO.ir=url=>{try{['br-host','br-sala','pc-host','pc-sala'].forEach(k=>sessionStorage.removeItem(k));sessionStorage.setItem('salao_convidado',Date.now())}catch(e){}
 /* o Mar não vê o login do Salão: o apelido vai no endereço */
 if(/onrender\.com/.test(url)&&!url.includes('#')){let n='';try{n=localStorage.getItem('salao_apelido')||localStorage.getItem('salao_nome')||''}catch(e){}url+='#jogador='+encodeURIComponent(n||'Jogador')}
 location.href=url};
/* sala em espera: os convites continuam valendo enquanto quem chamou joga outra coisa (guardado neste aparelho).
   A sala do jogo só é aberta quando ele aceita quem topou. Estados de cada convidado:
   chamado -> topou -> liberar (aceito, sala abrindo) -> dentro; ou fora */
window.SALAO.chamei={ler:()=>null,guarda(){}}; /* só para uma página antiga ainda em cache */
const S=window.SALAO.espera=(()=>{
 const F='salao_chamei',VALE=900000,PEND=['chamado','topou','liberar'];
 /* gente por sala, contando o dono (os mesmos limites de cada jogo) */
 const LIMITE={'Breu':12,'Chumbo Grosso':12,'Matiz':10,'Miragem':10,'Palavra-Chave':16,'Bolha':8,'Rabo Solto':6,'Arte & Caos':8,'Mar Compartilhado':8,'Marinoca Fome Fome':8};
 const ls=k=>{try{return localStorage.getItem(k)||''}catch(e){return''}};
 const le=()=>{try{const c=JSON.parse(ls(F));return c&&c.gente&&Date.now()-c.em<VALE?c:null}catch(e){return null}};
 const grava=c=>{try{c&&c.gente.some(g=>PEND.includes(g.st))?localStorage.setItem(F,JSON.stringify(c)):localStorage.removeItem(F)}catch(e){}pinta()};
 const muda=(uid,de,para)=>{const c=le(),g=c&&c.gente.find(g=>g.uid===uid&&de.includes(g.st));if(g){g.st=para;grava(c)}};
 const eu_=async()=>{const fb=await firebaseDoSalao(),a=fb.auth();return{fb,u:a.currentUser||await new Promise(ok=>{const p=a.onAuthStateChanged(x=>{if(x){setTimeout(()=>p());ok(x)}})})}};
 /* apaga a resposta antiga dessa pessoa, para um "não" de antes não valer no convite novo */
 const limpa=async de=>{try{const{fb,u}=await eu_();await fb.firestore().collection('salao_convites').doc(u.uid+'_'+de).delete()}catch(e){}};
 const manda=async(para,texto)=>{const{fb,u}=await eu_();
  return fb.firestore().collection('salao_convites').doc(para+'_'+u.uid).set({de:u.uid,para,nome:(ls('salao_apelido')||ls('salao_nome')||'Jogador').slice(0,24),jogo:texto.slice(0,40),em:fb.firestore.FieldValue.serverTimestamp()})};
 const naMinha=c=>c.jogo===jogo&&window.SALAO.salaAtual();
 const nomes=l=>l.map(g=>g.nome).join(', ').replace(/, ([^,]*)$/,' e $1');
 let painel=null,aba=null,cartao=null,visto='',aberto=false,recado='';
 const cancela=()=>{const c=le();if(c)c.gente.forEach(g=>{if(PEND.includes(g.st))manda(g.uid,'fim:'+c.jogo).catch(()=>{})});aberto=false;grava(null)};
 const abre=async(j,pessoas)=>{await Promise.race([Promise.all(pessoas.map(p=>limpa(p.uid))),new Promise(ok=>setTimeout(ok,1500))]);let c=le();if(c&&c.jogo!==j){cancela();c=null}
  if(!c)c={jogo:j,sala:window.SALAO.SALAS.includes(j)?String(Math.floor(1000+Math.random()*9000)):'',gente:[]};
  c.em=Date.now();c.depois=false;aberto=true;recado='';
  pessoas.forEach(p=>{c.gente=c.gente.filter(g=>g.uid!==p.uid);c.gente.push({uid:p.uid,nome:p.nome,st:'chamado'})});grava(c);
  pessoas.forEach(p=>manda(p.uid,'novo:'+j+(c.sala?'#'+c.sala:'')).catch(()=>{recado='Não deu para enviar o convite para '+p.nome+'.';muda(p.uid,['chamado'],'fora');pinta()}))};
 const vou=(de,x)=>{const c=le(),g=c&&c.jogo===x.jogo&&c.gente.find(g=>g.uid===de&&g.st==='chamado');if(!g)return;
  g.st='topou';c.depois=false;c.em=Math.max(c.em,Date.now()-VALE+600000);grava(c);toca();sistema('topou-'+de,g.nome+' topou jogar '+c.jogo+'. Toque para aceitar.')};
 const nao=de=>muda(de,PEND,'fora');
 const recusar=()=>{const c=le();if(!c)return;c.gente.forEach(g=>{if(g.st==='topou'){g.st='fora';manda(g.uid,'nao:'+c.jogo).catch(()=>{})}});grava(c)};
 /* manda quem foi aceito entrar na sala que está aberta aqui */
 const libera=sala=>{const c=le();if(!c||c.jogo!==jogo)return;const l=c.gente.filter(g=>g.st==='liberar');if(!l.length)return;
  l.forEach(g=>{g.st='dentro'});grava(c);l.forEach(g=>manda(g.uid,'sim:'+jogo+'#'+sala).catch(()=>muda(g.uid,['dentro'],'liberar')))};
 const aceitar=async()=>{const c=le();if(!c)return;const lim=LIMITE[c.jogo];let vagas=lim?lim-1-c.gente.filter(g=>g.st==='dentro'||g.st==='liberar').length:99;
  c.gente.forEach(g=>{if(g.st!=='topou')return;if(vagas>0){g.st='liberar';vagas--}else{g.st='fora';recado='A sala de '+c.jogo+' já está cheia para '+g.nome+'.';manda(g.uid,'nao:'+c.jogo).catch(()=>{})}});
  const url=window.SALAO.destino({jogo:c.jogo,sala:''}),salas=window.SALAO.SALAS.includes(c.jogo),sala=naMinha(c);
  if(sala){grava(c);return libera(sala)}
  if(!salas){const l=c.gente.filter(g=>g.st==='liberar');l.forEach(g=>{g.st='dentro'});grava(c);tela('Abrindo '+c.jogo+'…');
   await Promise.all(l.map(g=>manda(g.uid,'sim:'+c.jogo).catch(()=>{})));return c.jogo===jogo?tela(null):window.SALAO.ir(url)}
  grava(c);if(c.gente.some(g=>g.st==='liberar')){tela('Abrindo a sala de '+c.jogo+'…');window.SALAO.ir(url+'?criar='+c.sala)}};
 /* aparência: aba discreta na borda direita, painel da sala e o aviso de quem topou */
 const CX='position:fixed;left:12px;right:12px;max-width:380px;margin:0 auto;padding:14px;border-radius:16px;border:2px solid #35d9ff;background:#1c1933;color:#fff;font:700 15px/1.4 system-ui,sans-serif;text-align:center;box-shadow:0 10px 30px #0008;max-height:70vh;overflow:auto;';
 const caixa=(tag,cls,css)=>{const t=document.createElement(tag);t.className=cls;t.style.cssText=css;['pointerdown','pointerup','touchstart','touchend','mousedown','mouseup','click','keydown'].forEach(n=>t.addEventListener(n,e=>e.stopPropagation()));document.body.appendChild(t);return t};
 const linha=(pai,texto,css)=>{const d=document.createElement('div');d.textContent=texto;if(css)d.style.cssText=css;pai.appendChild(d);return d};
 const botao=(pai,texto,f,forte)=>{const b=document.createElement('button');b.type='button';b.textContent=texto;b.style.cssText='margin:8px 4px 0;min-height:44px;padding:0 14px;border:0;border-radius:12px;font:700 15px system-ui,sans-serif;cursor:pointer;'+(forte?'background:#ffe14d;color:#141021':'background:#ffffff22;color:#fff');b.onclick=()=>f(b);pai.appendChild(b);return b};
 function pinta(){if(!document.body||!ls('salao_nome')||location.origin!==new URL(base).origin)return;const c=le();
  const topou=c?c.gente.filter(g=>g.st==='topou'):[],dentro=c?naMinha(c):'',mostra=!!c&&topou.length>0&&!c.depois;
  const k=mostra?topou.map(g=>g.uid).join()+'|'+!!dentro:'';
  if(k!==visto){visto=k;if(cartao){cartao.remove();cartao=null}
   if(mostra){const nasceu=Date.now(),toque=f=>()=>{if(Date.now()-nasceu>600)f()}; /* não vale toque dado sem querer quando o aviso surge */
    cartao=caixa('div','salao-convite salao-topou',CX+'top:calc(10px + env(safe-area-inset-top));z-index:2147483250');
    linha(cartao,nomes(topou)+(topou.length>1?' toparam':' topou')+' jogar '+c.jogo+'!');
    if(!dentro&&jogo&&jogo!==c.jogo)linha(cartao,'Aceitando, você sai de '+jogo+'.','font-weight:400;font-size:13px;opacity:.8');
    botao(cartao,dentro?'✔ Deixar entrar':'✔ Aceitar e jogar',toque(aceitar),true);
    botao(cartao,'Depois',toque(()=>{const n=le();if(n){n.depois=true;grava(n)}}));botao(cartao,'Recusar',toque(recusar))}}
  if(!c){aberto=false;if(aba){aba.remove();aba=null}if(painel){painel.remove();painel=null}return}
  if(!aba||!aba.isConnected){aba=caixa('button','salao-aba','position:fixed;right:0;top:24%;z-index:2147482400;writing-mode:vertical-rl;min-width:24px;min-height:96px;padding:8px 3px;border:1px solid #35d9ff;border-right:0;border-radius:10px 0 0 10px;background:#1c1933d9;color:#fff;font:700 11px system-ui,sans-serif;cursor:pointer');aba.type='button';aba.onclick=()=>{aberto=!aberto;pinta()}}
  aba.textContent=topou.length?'● '+topou.length+' esperando você':'● sala aberta';aba.style.color=topou.length?'#ffe14d':'#fff';
  const p=JSON.stringify([aberto,c.jogo,c.sala,c.gente,!!dentro,recado]);if(painel&&painel.dataset.p===p)return;
  if(painel){painel.remove();painel=null}if(!aberto||mostra)return;
  painel=caixa('div','salao-sala',CX+'bottom:calc(76px + env(safe-area-inset-bottom));z-index:2147483200');painel.dataset.p=p;
  linha(painel,'Sala aberta · '+c.jogo);
  c.gente.forEach(g=>linha(painel,g.nome+': '+{chamado:'ainda não respondeu',topou:'topou ✔',liberar:'entrando…',dentro:'entrou',fora:'não vem'}[g.st],'font-weight:400'));
  linha(painel,recado||'Pode jogar outra coisa: quando alguém topar, aviso aqui. Vale por 15 minutos, com o Pisca Games aberto.','font-weight:400;font-size:13px;opacity:.8;margin-top:6px');
  if(topou.length)botao(painel,'✔ Aceitar quem topou',aceitar,true);
  if(c.sala&&!window.SALAO.SEMNUM.includes(c.jogo)){const n=dentro||c.sala,url=window.SALAO.destino({jogo:c.jogo,sala:''}),t='Entre na minha sala de '+c.jogo+' (número '+n+'): '+url+(/onrender/.test(url)?'?sala=':'?entrar=')+n;
   linha(painel,'Número da sala: '+n,'margin-top:8px;letter-spacing:1px');
   botao(painel,'📤 Compartilhar',()=>navigator.share?navigator.share({text:t}).catch(()=>{}):window.open('https://wa.me/?text='+encodeURIComponent(t),'_blank','noopener'));
   if(!dentro)botao(painel,'🚪 Abrir a sala já',()=>window.SALAO.ir(url+'?criar='+c.sala))}
  botao(painel,'✖ Cancelar sala',cancela);botao(painel,'Fechar',()=>{aberto=false;pinta()})}
 addEventListener('storage',e=>{if(e.key===F)pinta()});addEventListener('DOMContentLoaded',pinta);setTimeout(pinta);setInterval(pinta,2000);
 return{abre,vou,nao,libera,cancela,pinta,pendente:()=>{const c=le();return!!c&&c.jogo===jogo&&c.gente.some(g=>g.st==='liberar')}};
})();
window.SALAO.vou=(de,x,manda,apaga)=>{S.vou(de,x);return Promise.resolve(apaga())};
/* aceitei um convite "novo": aviso quem chamou e já vou para o jogo; a tela de lá espera a sala abrir.
   Quem convidou é sempre o dono da sala (?criar=); quem aceitou só entra (?entrar=) */
window.SALAO.aceito=async(v,x,manda,apaga,url)=>{tela('Aceito! Indo para '+x.jogo+'…');window.SALAO.pedi(v.de);
 try{if(x.sala)sessionStorage.setItem('salao_espero',JSON.stringify({de:v.de,nome:v.nome,jogo:x.jogo,sala:x.sala,em:Date.now()}))}catch(e){}
 if(PROPRIOS.includes(x.jogo))url=url.split('?')[0]; /* esses só recebem o código quando a sala existir */
 try{await Promise.all([apaga(),manda(v.de,'vou:'+x.jogo+(x.sala?'#'+x.sala:''))])}
 catch(e){window.SALAO.esquece();return tela('Não deu para aceitar. Peça para chamar de novo.',[['Ok',()=>tela(null)]])}
 window.SALAO.ir(url)};
/* quem me chamou cancelou enquanto eu esperava a sala abrir */
window.SALAO.cancelou=v=>{if(!window.SALAO.pedido(v.de))return;window.SALAO.esquece();tela(v.nome+' cancelou o convite.',[['Ok',()=>tela(null)]])};
/* pedido de entrada: guarda quem eu pedi, para só entrar sozinho na sala que eu mesmo pedi */
window.SALAO.pedi=uid=>{try{localStorage.setItem('salao_pedi',JSON.stringify({uid,em:Date.now()}))}catch(e){}};
window.SALAO.pedido=uid=>{try{const p=JSON.parse(localStorage.getItem('salao_pedi'));return!!p&&p.uid===uid&&Date.now()-p.em<900000}catch(e){return false}};
window.SALAO.esquece=()=>{try{localStorage.removeItem('salao_pedi');sessionStorage.removeItem('salao_espero')}catch(e){}};
/* código da sala em que este jogo está agora ('' = na tela inicial ou sozinho). "code" é a variável dos próprios jogos */
window.SALAO.salaAtual=()=>{try{if(typeof window.SALA_ATUAL==='function'){const c=String(window.SALA_ATUAL()||'');return/^[A-Za-z0-9]{4,6}$/.test(c)?c:''}if(!window.SALAO.SALAS.includes(jogo))return'';const b=document.getElementById('bCreate');if(b&&b.offsetParent)return'';/* Breu e Palavra-Chave guardam o código dentro de um bloco: aí vale o que o saguão mostra */
 const n=typeof code==='string'?code:((document.getElementById('lCode')||{}).textContent||'');return/^\d{4}$/.test(n)&&n!=='0000'?n:''}catch(e){return''}};
function sistema(tag,texto){if(temAviso()&&Notification.permission==='granted')navigator.serviceWorker.register(base+'aviso-sw.js',{scope:base}).then(()=>navigator.serviceWorker.ready)
  .then(r=>r.showNotification('Pisca Games',{body:texto,tag,renotify:true,vibrate:[200,100,200],data:base})).catch(()=>{})}
window.SALAO.convite=(id,v)=>{const k=id+(v.em&&v.em.seconds||'');if(vistos.has(k))return;vistos.add(k);toca();sistema('convite-'+id,window.SALAO.frase(v))};
const ARQ={'Breu':'breu.html','Chumbo Grosso':'chumbo.html','Matiz':'matiz.html','Miragem':'miragem.html','Palavra-Chave':'palavra.html','Mutirão':'mutirao.html','Bolha':'bolha.html','Sísifo':'sisifo.html','Capivara':'capivara.html','Caipivara':'capivara.html','Rabo Solto':'rabo/','Arte & Caos':'arte/','Empilha':'empilha.html','Edgar Aventureiro':'edgar.html','Orixá.DLL':'orixa.html','Maracutaia Tycoon':'maracutaia.html','Mar Compartilhado':'mar/','Marinoca Fome Fome':'marinoca.html'};
window.SALAO.destino=x=>new URL(ARQ[x.jogo]||'',base).href+(x.sala?'?entrar='+x.sala:'');
/* chegou por um convite: cria a sala (?criar=) ou entra nela (?entrar=) sozinho */
let espero=null,anfitriao=false;
function naSala(sala,criar){let n=0;
 const t=setInterval(()=>{if(document.querySelector('salao-entrada'))return; /* espera a pessoa entrar */
  const g=i=>document.getElementById(i),nm=g('name')||g('iName'),cod=g('code')||g('iCode'),b=g(criar?'bCreate':'bJoin');
  if(++n>150)clearInterval(t);if(!b||!nm||!b.onclick)return;clearInterval(t);
  const poe=(e,v)=>{e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}))};
  if(!nm.value.trim()){let v='';try{v=localStorage.getItem('salao_apelido')||localStorage.getItem('salao_nome')||''}catch(e){}poe(nm,(v||'Jogador').slice(0,nm.maxLength>0?nm.maxLength:12))}
  if(criar)window.SALAO_SALA=sala;else poe(cod,sala);
  tela(null);b.click()},100)}
const logadoNome=()=>{try{return localStorage.getItem('salao_apelido')||localStorage.getItem('salao_nome')||''}catch(e){return''}};
/* entra na sala que o dono acabou de abrir */
const entra=sala=>PROPRIOS.includes(jogo)?location.replace(window.SALAO.destino({jogo,sala})):naSala(sala);
(()=>{const q=new URLSearchParams(location.search),criar=q.get('criar'),sala=criar||q.get('entrar'),proprio=PROPRIOS.includes(jogo);
 let e=null;try{e=JSON.parse(sessionStorage.getItem('salao_espero'));sessionStorage.removeItem('salao_espero')}catch(x){}
 const para=q.get('para');if(criar&&para)try{sessionStorage.setItem('salao_avisar',JSON.stringify({para,em:Date.now()}))}catch(x){}
 try{anfitriao=!!sessionStorage.getItem('salao_avisar')}catch(x){}
 const vale=!!e&&e.jogo===jogo&&Date.now()-e.em<900000;
 if(proprio){if(sala||!vale)return}
 else{if(!/^\d{4}$/.test(sala||''))return;history.replaceState(null,'',location.pathname);if(criar||!vale||e.sala!==sala)return naSala(sala,!!criar)}
 espero=e;const sair=()=>{espero=null;window.SALAO.esquece();tela(null);firebaseDoSalao().then(fb=>{const u=fb.auth().currentUser;if(u)return fb.firestore().collection('salao_convites').doc(e.de+'_'+u.uid).set({de:u.uid,para:e.de,nome:(logadoNome()||'Jogador').slice(0,24),jogo:('nao:'+jogo).slice(0,40),em:fb.firestore.FieldValue.serverTimestamp()})}).catch(()=>{})},quem=e.nome||'seu amigo';
 tela('Entrando na sala de '+quem+'…',[['Cancelar',sair]]);
 setTimeout(()=>{if(espero)tela('Avisei '+quem+'. Assim que aceitar, a sala abre e você entra sozinho.',[...(SEMNUM.includes(jogo)?[]:[['Tentar entrar',()=>{espero=null;tela(null);entra(e.sala)}]]),['Cancelar',sair]])},20000)})();
/* botão para autorizar, só no Salão */
if(eu.dataset.trava&&!embutido&&!visita()&&temAviso()&&Notification.permission==='default'){const b=document.createElement('button');b.type='button';b.textContent='🔔 Ativar avisos de convite';
 b.style.cssText='margin-right:auto;min-height:44px;font:bold 14px system-ui;padding:10px 14px;border:0;border-radius:10px;background:#3ee0ff;color:#12072a';
 b.onclick=()=>Notification.requestPermission().then(()=>{b.remove();toca()});
 /* fica na barra do topo, sem cobrir os jogos nem o chat */
 const poe=()=>(document.querySelector('.topo')||document.body).prepend(b);addEventListener('DOMContentLoaded',poe);if(document.body)poe()}
/* tempo jogado: só conta com o jogo na tela e a pessoa mexendo (parada há 90 s, para de contar).
   As regras do banco não têm um campo de tempo: cada jogo vira um documento "tempo:<jogo>" em salao_pontos,
   onde "partidas" são os MINUTOS e "vitorias" fica 0. O ranking de pontos ignora esses documentos.
   Para os rankings de hoje, semana e mês há também um documento por dia, "tempo:@AAMMDD:<jogo>" (dia de São Paulo).
   No aparelho, o que falta enviar fica em duas filas: "f" (total) e "d" (por dia). */
(()=>{
 const F='salao_tempo',le=()=>{try{return JSON.parse(localStorage.getItem(F))||{}}catch(e){return{}}},grava=x=>{try{localStorage.setItem(F,JSON.stringify(x))}catch(e){}};
 const soma=(f,uid,k,s)=>{const x=le();x[f]=x[f]||{};const u=x[f][uid]=x[f][uid]||{};u[k]=Math.max(0,(u[k]||0)+s);grava(x)};
 const fila=(f,uid)=>(le()[f]||{})[uid]||{};
 const fmt=new Intl.DateTimeFormat('en-US',{timeZone:'America/Sao_Paulo',year:'numeric',month:'2-digit',day:'2-digit'});
 const dia=()=>{const p={};fmt.formatToParts(new Date()).forEach(x=>{p[x.type]=x.value});return p.year.slice(-2)+p.month+p.day};
 let indo=false;
 const envia=async(db,uid,nome)=>{if(indo||!uid||navigator.onLine===false)return;indo=true;
  try{for(const f of['f','d'])for(const k of Object.keys(fila(f,uid))){const jogoT=(f==='f'?'tempo:':'tempo:@')+k;
    /* um envio por documento de cada vez (o banco recusa outro em menos de 30 s); o resto vai na próxima rodada */
    const min=Math.min(20,Math.floor((fila(f,uid)[k]||0)/60));
    if(min>=1){soma(f,uid,k,-min*60); /* reserva antes de mandar, para duas abas não mandarem o mesmo tempo */
     try{const ref=db.collection('salao_pontos').doc(jogoT+'_'+uid);
      await db.runTransaction(async t=>{const d=await t.get(ref);t.set(ref,{jogo:jogoT,uid,nome:(nome||'Jogador').slice(0,24),partidas:(d.exists?d.data().partidas:0)+min,vitorias:0,em:window.firebase.firestore.FieldValue.serverTimestamp()})})}
     catch(e){soma(f,uid,k,min*60);continue}} /* recusado: volta para a fila e segue para o próximo jogo */
    /* sobra de menos de um minuto de um dia que já passou não será mais enviada */
    if(f==='d'&&k.slice(0,6)<dia()&&fila(f,uid)[k]<60){const x=le();delete x.d[uid][k];grava(x)}}}
  finally{indo=false}};
 window.SALAO.tempo={envia};
 let logado='';try{logado=localStorage.getItem('salao_nome')||''}catch(e){}
 if(!logado||location.origin!==new URL(base).origin)return;
 const slug=jogo.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,34);
 let mexeu=0,antes=Date.now(),db=null,uid='';
 ['pointerdown','pointermove','pointerup','touchstart','touchmove','keydown','keyup','wheel','input'].forEach(n=>window.addEventListener(n,()=>{mexeu=Date.now()},{capture:true,passive:true}));
 const conta=()=>{const agora=Date.now(),passou=Math.min(6000,agora-antes);antes=agora;
  if(!slug||!uid||document.hidden||agora-mexeu>90000)return;
  const x=le(),s=Math.min(passou,x.t?Math.max(0,agora-x.t):passou)/1000;x.t=agora;grava(x);if(s>0){soma('f',uid,slug,s);soma('d',uid,dia()+':'+slug.slice(0,26),s)}};
 const manda=()=>{let n='';try{n=localStorage.getItem('salao_nome')||''}catch(e){}if(db&&uid)envia(db,uid,n).catch(()=>{})};
 setTimeout(()=>firebaseDoSalao().then(fb=>{fb.auth().onAuthStateChanged(u=>{uid=u?u.uid:'';db=u?fb.firestore():null;antes=Date.now();manda()})}).catch(()=>{}),1500);
 setInterval(conta,5000);setInterval(manda,180000); /* o que falta fica guardado no aparelho e também vai quando a tela é escondida */
 document.addEventListener('visibilitychange',()=>{if(document.hidden){conta();manda()}else antes=Date.now()});
})();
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
 const CARTAO='position:fixed;left:12px;right:12px;top:12px;max-width:420px;margin:0 auto;z-index:2147483250;padding:14px;border-radius:16px;border:2px solid #35d9ff;background:#1c1933;color:#fff;font:700 15px/1.4 system-ui,sans-serif;text-align:center;box-shadow:0 10px 30px #0008';
 let parar=null;
 const ouve=()=>{if(parar){parar();parar=null}if(!u)return;
  parar=fb.firestore().collection('salao_convites').where('para','==',u.uid).onSnapshot(s=>s.docs.forEach(d=>{const v=d.data(),quando=v.em&&v.em.toDate?v.em.toDate().getTime():Date.now(),x=window.SALAO.ler(v.jogo);
   if(Date.now()-quando>900000||(!x.tipo||x.tipo==='pede'||x.tipo==='novo')&&!window.SALAO.aceita())return;
   const ref=fb.firestore().collection('salao_convites').doc(d.id),apaga=()=>ref.delete().catch(()=>{});
   if(x.tipo==='sim'){if(espero&&espero.de===v.de&&x.jogo===jogo){const sala=x.sala||espero.sala;espero=null;window.SALAO.esquece();apaga();tela('Entrando na sala '+sala+'…');entra(sala);return}
    if(window.SALAO.pedido(v.de)){window.SALAO.esquece();if(!x.sala&&x.jogo===jogo)return void apaga();
     const vai=()=>{tela('Entrando em '+x.jogo+'…');apaga().then(()=>window.SALAO.ir(window.SALAO.destino(x)))};
     /* se entretanto fui jogar outra coisa, pergunta antes de me tirar de lá */
     if(jogo===x.jogo)vai();else{toca();tela(v.nome+' abriu a sala de '+x.jogo+'. Entrando, você sai de '+jogo+'.',[['Entrar agora',vai],['Agora não',()=>{tela(null);apaga()}]])}}return}
   if(x.tipo==='vou'){window.SALAO.vou(v.de,x,manda,apaga);return}
   if(x.nao){S.nao(v.de);if(espero&&espero.de===v.de){espero=null;window.SALAO.esquece();tela(v.nome+' não pode jogar agora.',[['Ok',()=>tela(null)]]);apaga();return}}
   if(x.tipo==='fim'){if(espero&&espero.de===v.de){espero=null;window.SALAO.esquece();tela(v.nome+' cancelou o convite.',[['Ok',()=>tela(null)]])}else window.SALAO.cancelou(v);document.querySelectorAll('.salao-convite').forEach(t=>{if(t.dataset.de===v.de)t.remove()});apaga();return}
   if(x.tipo==='pede'&&(x.jogo!==jogo||!window.SALAO.salaAtual()))return;
   const k='aviso_'+d.id+'_'+(v.em&&v.em.seconds||'');let ja='';try{ja=sessionStorage.getItem(k);sessionStorage.setItem(k,'1')}catch(e){}if(ja)return;
   window.SALAO.convite(d.id,v);const t=caixa('salao-convite',CARTAO);t.textContent=window.SALAO.frase(v);const linha=document.createElement('div');t.appendChild(linha);
   t.dataset.de=v.de;const some=()=>{t.remove();return apaga()},recusa=()=>{manda(v.de,'nao:'+x.jogo).catch(()=>{});if(v.de+'_'+u.uid===d.id)t.remove();else some()};
   if(x.tipo==='nao')botao(linha,'Ok',some,true);
   else if(x.tipo==='pede'){botao(linha,'✔ Deixar entrar',()=>{const sala=window.SALAO.salaAtual();t.remove();if(sala)manda(v.de,'sim:'+jogo+'#'+sala).catch(()=>{});if(v.de+'_'+u.uid!==d.id)apaga()},true);botao(linha,'Agora não',recusa)}
   else{botao(linha,'▶ Aceitar e entrar',()=>{const ir=window.SALAO.destino(x);t.remove();if(x.tipo!=='novo'){tela('Entrando em '+x.jogo+'…');return void apaga().then(()=>window.SALAO.ir(ir))}
     window.SALAO.aceito(v,x,manda,apaga,ir)},true);botao(linha,'Recusar',recusa)}
   document.body.appendChild(t);setTimeout(()=>t.remove(),60000)}),()=>{})};
 /* numa sala: botão para chamar quem está on-line, sem precisar passar código */
 let chamar=null,folha=null;
 const lista=async sala=>{if(folha){folha.remove();folha=null;return}
  folha=caixa('salao-chamar',CARTAO+';top:auto;bottom:64px;max-height:60vh;overflow:auto');folha.textContent='Sua sala: '+sala;
  const passa=document.createElement('div');folha.appendChild(passa);
  const cop=botao(passa,'📋 Copiar número',()=>{navigator.clipboard&&navigator.clipboard.writeText(sala).then(()=>cop.textContent='Copiado ✓')});
  botao(passa,'📤 Compartilhar',()=>{const t='Entre na minha sala de '+jogo+' (número '+sala+'): '+window.SALAO.destino({jogo,sala});navigator.share?navigator.share({text:t}).catch(()=>{}):window.open('https://wa.me/?text='+encodeURIComponent(t),'_blank','noopener')});const l=document.createElement('div');l.textContent='Procurando…';folha.appendChild(l);botao(folha,'Fechar',()=>{folha.remove();folha=null});document.body.appendChild(folha);
  try{const q=await fb.firestore().collection('salao_online').orderBy('em','desc').limit(50).get();
   const g=q.docs.map(d=>({id:d.id,...d.data()})).filter(p=>p.id!==u.uid&&p.aceita!==false&&(!p.em||!p.em.toMillis||Date.now()-p.em.toMillis()<300000));
   l.textContent=g.length?'':'Ninguém on-line agora para chamar.';
   g.forEach(p=>{const linha=document.createElement('div');linha.style.cssText='display:flex;align-items:center;justify-content:space-between;gap:8px;text-align:left';const n=document.createElement('span');n.textContent=p.nome;linha.appendChild(n);
    const b=botao(linha,'Chamar',()=>{b.disabled=true;b.textContent='Chamando…';manda(p.id,jogo+'#'+sala).then(()=>b.textContent='Chamado ✓',()=>{b.disabled=false;b.textContent='Tentar de novo'})},true);l.appendChild(linha)})}
  catch(e){l.textContent='Não deu para ver quem está on-line.'}};
 const olha=()=>{if(!u)return;const sala=window.SALAO.salaAtual();
  if(estado()!==antes){avisa();ouve()}
  /* o Salão (em outra aba) precisa saber o número para aceitar pedidos; quem chamei só entra quando a sala existe */
  try{if(sala){localStorage.setItem('salao_sala',JSON.stringify({jogo,sala,em:Date.now()}));const a=JSON.parse(sessionStorage.getItem('salao_avisar'));
     if(a){sessionStorage.removeItem('salao_avisar');anfitriao=false;if(Date.now()-a.em<300000)manda(a.para,'sim:'+jogo+'#'+sala).catch(()=>{})}S.libera(sala)}
   else if((JSON.parse(localStorage.getItem('salao_sala'))||{}).jogo===jogo)localStorage.removeItem('salao_sala')}catch(e){}
  const visivel=!!sala&&[...document.querySelectorAll('div,span,b,strong,p,h1,h2,h3')].find(e=>!e.childElementCount&&e.getClientRects().length&&e.textContent.trim()===sala);
  if(chamar&&!chamar.isConnected)chamar=null;
  /* o botão entra no fluxo da página (alto do saguão, ou logo abaixo do código), para não cobrir controle nenhum; no Mutirão, no vão do topo */
  const saguao=document.getElementById('sLobby'),noSaguao=!!saguao&&saguao.getClientRects().length>0,mostra=!!sala&&(noSaguao||!saguao&&!!visivel);
  if(mostra&&!chamar){const canto=jogo==='Edgar Aventureiro',topo=jogo==='Mutirão'||canto; /* o Edgar redesenha o cartão da sala o tempo todo: botão no canto */
   chamar=caixa('salao-chamar-bt',topo?'position:fixed;'+(canto?'left:8px;':'left:50%;transform:translateX(-50%);')+'top:calc(6px + env(safe-area-inset-top));z-index:2147482500;white-space:nowrap':'display:block;width:100%;flex:0 0 auto;grid-column:1/-1;text-align:center;position:relative;margin:0 0 6px');
   const b=botao(chamar,topo?'👥 Chamar':'👥 Sala '+sala+' · Chamar',()=>lista(window.SALAO.salaAtual()),true);b.style.margin='0';if(topo){b.style.padding='0 9px';b.style.fontSize='13px'}
   if(topo)document.body.appendChild(chamar);else if(noSaguao)saguao.prepend(chamar);
   else{let a=visivel;while(a.parentElement&&a.parentElement!==document.body){const p=getComputedStyle(a.parentElement);if(getComputedStyle(a).display!=='inline'&&!(/flex/.test(p.display)&&/row/.test(p.flexDirection))&&!/grid/.test(p.display))break;a=a.parentElement}a.after(chamar)}}
  if(!mostra&&chamar){chamar.remove();chamar=null}if(!sala&&folha){folha.remove();folha=null}};
 /* dono de sala por convite: olha a cada 0,2 s para chamar o convidado assim que a sala abre */
 let pressa=0;const ja=()=>{clearInterval(pressa);let n=0;pressa=setInterval(()=>{if(!(anfitriao||S.pendente())||++n>150)return clearInterval(pressa);if(window.SALAO.salaAtual())olha()},200)};
 auth.onAuthStateChanged(x=>{u=x;avisa();ouve();if(u&&(anfitriao||S.pendente()))ja()});setInterval(olha,2000);setInterval(avisa,120000);document.addEventListener('visibilitychange',avisa)}).catch(()=>{}),anfitriao||espero||S.pendente()?0:700);
})();
