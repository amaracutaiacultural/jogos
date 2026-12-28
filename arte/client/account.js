/* Conta Google (Firebase): apelido, vitórias, partidas, obras e ranking geral.
 * API: APP.account.name()                          apelido ('' se não entrou)
 *      APP.account.fromNative(idToken,accessToken) volta do login feito no navegador, para o APK
 * Contagem: cada rodada terminada = 1 obra; partida decidida = 1 partida; se você venceu, 1 vitória.
 * Modo de teste (só em localhost): defina window.ARTE_AUTH_MOCK=true antes deste arquivo. */
(()=>{
'use strict';
const CFG=window.ARTE_FIREBASE||{},LOCAL=/^(localhost|127\.0\.0\.1)$/.test(location.hostname),MOCK=LOCAL&&!!window.ARTE_AUTH_MOCK;
const APK=/ArteCaosApp/.test(navigator.userAgent),GAP=MOCK?150:6000; // as regras exigem 5 s entre pontuações
/* dentro do Pisca Pisca só há conta se o Pisca já entregou o passe (login-pisca.js) */
const EMB=(()=>{try{return window.self!==window.top&&(!!sessionStorage.getItem('salao_embutido')||/[?&]de=pisca(&|$)/.test(location.search))&&!localStorage.getItem('salao_pisca_uid')}catch(_){return false}})();
const on=!EMB&&(MOCK||!!(CFG.apiKey&&CFG.projectId&&CFG.appId));
let user=null,me=null,back=null,loading=null,busy=false,timer=0,msg='',rank=null;
const le=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d;}catch(_){return d;}},grava=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));}catch(_){}};
const limpa=t=>Array.from(String(t||'').replace(/[\u0000-\u001f\u007f\u200b-\u200f\u2028-\u202e\u2066-\u2069]/g,'').trim()).slice(0,12).join('').trim();
const JWT=/^[\w-]+\.[\w-]+\.[\w-]+$/;
APP.account={cofre:{le:()=>user&&back?back.le(user.uid):Promise.resolve(''),grava:d=>user&&back?back.grava(user.uid,d):Promise.resolve()},top:()=>user&&back?back.top():null,enabled:on,name:()=>(me&&me.nome)||'',open,
 stats:()=>me&&{...me},
 fromNative(idToken,accessToken){
  idToken=typeof idToken==='string'&&JWT.test(idToken)?idToken:null;accessToken=typeof accessToken==='string'&&accessToken.length<4096&&accessToken?accessToken:null;
  if(!on||(!idToken&&!accessToken))return Promise.resolve(false);
  return lib().then(()=>back.native(idToken,accessToken)).then(()=>true,()=>{say('Não deu para entrar agora');return false;});}};
if(!on)return;

/* ---------- servidores: Firebase de verdade e o de mentira ---------- */
function mockBack(){const K='ac_mock_db',db=()=>le(K,{}),put=(u,d)=>{const x=db();x[u]=d;grava(K,x);};let cb=()=>{};
 const set=u=>{grava('ac_mock_user',u);setTimeout(()=>cb(u),0);};
 return{watch(f){cb=f;set(le('ac_mock_user',null));},popup:async()=>set({uid:'teste'}),native:async()=>set({uid:'nativo'}),out:async()=>set(null),
  load:async(u,novo)=>{if(!db()[u])put(u,novo);return db()[u];},rename:async(u,nome)=>put(u,{...db()[u],nome}),
  add:async(u,i)=>{const d=db()[u];for(const k in i)d[k]+=i[k];put(u,d);},
  le:async u=>le('ac_mock_loja',{})[u]||'',grava:async(u,d)=>{const x=le('ac_mock_loja',{});x[u]=d;grava('ac_mock_loja',x);},
  top:async()=>Object.entries(db()).map(([uid,d])=>({uid,...d})).sort((a,b)=>b.vitorias-a.vitorias).slice(0,20)};}
function script(src){return new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=()=>{s.remove();no(new Error(src));};document.head.append(s);});}
async function fireBack(){for(const n of['app','auth','firestore'])if(!(window.firebase&&window.firebase[n]))await script('client/vendor/firebase-'+n+'-compat.js');
 if(!firebase.apps.length)firebase.initializeApp(CFG);
 const auth=firebase.auth(),db=firebase.firestore(),col=db.collection('artistas'),now=()=>firebase.firestore.FieldValue.serverTimestamp();auth.useDeviceLanguage();
 return{watch(f){auth.onAuthStateChanged(f);},popup:()=>auth.signInWithPopup(new firebase.auth.GoogleAuthProvider()),
  native:(i,a)=>auth.signInWithCredential(firebase.auth.GoogleAuthProvider.credential(i,a)),out:()=>auth.signOut(),
  load:async(u,novo)=>{const r=col.doc(u),s=await r.get({source:'server'});if(s.exists)return s.data();await r.set({...novo,em:now()});return novo;},
  rename:(u,nome)=>col.doc(u).update({nome}),
  add:(u,i)=>{const d={em:now()};for(const k in i)d[k]=firebase.firestore.FieldValue.increment(i[k]);return col.doc(u).update(d);},
  le:async u=>{const s=await db.collection('lojas').doc(u).get({source:'server'});return s.exists?s.data().dados:'';},
  grava:(u,dados)=>db.collection('lojas').doc(u).set({dados,em:now()}),
  top:async()=>(await col.orderBy('vitorias','desc').limit(20).get()).docs.map(d=>({uid:d.id,...d.data()}))};}
function lib(){return loading||(loading=(async()=>{back=MOCK?mockBack():await fireBack();back.watch(entered);})().catch(e=>{loading=null;throw e;}));}
async function entered(u){user=u;me=null;rank=null;clearTimeout(timer);draw();APP.emit({t:'conta',uid:u?u.uid:''});if(!u)return;
 try{const d=await back.load(u.uid,{nome:'Artista '+(1000+Math.random()*9000|0),vitorias:0,partidas:0,obras:0});
  if(user!==u)return;me={nome:limpa(d.nome),vitorias:d.vitorias|0,partidas:d.partidas|0,obras:d.obras|0};msg='';
  /* mesmo apelido em todos os jogos: vale o escolhido no Salão */
  let ap='';try{ap=limpa(localStorage.getItem('salao_nome')||'');}catch(_){}
  if(ap&&ap!==me.nome){me.nome=ap;back.rename(u.uid,ap).catch(()=>{});}
  draw();sync();ranking();}
 catch(_){say('Sem conexão com a sua conta');timer=setTimeout(()=>{if(user===u)entered(u);},15000);}}
function ranking(){back.top().then(l=>{rank=l;draw();}).catch(()=>{rank=false;draw();});}

/* ---------- pontuação: fica guardada no aparelho até a conta confirmar ---------- */
const pendKey=()=>'ac_pend_'+user.uid;
let lastResult=0;
APP.on(e=>{if(e.t!=='result'||!user)return;const t=performance.now();if(t-lastResult<(MOCK?50:3000))return;lastResult=t;
 const champ=e.champ>=0?e.champ:(APP.wins||[]).findIndex(n=>n>=3),p=le(pendKey(),{partidas:0,vitorias:0,obras:0});
 p.obras++;if(champ>=0){p.partidas++;if(champ===e.me)p.vitorias++;}grava(pendKey(),p);sync();});
async function sync(){if(busy||!user||!me)return;clearTimeout(timer);const u=user.uid,k=pendKey(),p=le(k,null);if(!p)return;
 const i={};for(const c of['partidas','vitorias','obras'])if(p[c]>0)i[c]=1;
 if(i.vitorias&&!i.partidas&&me.vitorias>=me.partidas)delete i.vitorias;
 if(!Object.keys(i).length)return;busy=true;
 try{await back.add(u,i);const q=le(k,p);for(const c in i){q[c]--;if(user&&user.uid===u&&me)me[c]++;}grava(k,q);draw();}catch(_){}
 busy=false;timer=setTimeout(sync,GAP);}
addEventListener('online',()=>sync());

/* ---------- interface ---------- */
const el=(t,c,txt)=>{const e=document.createElement(t);if(c)e.className=c;if(txt!=null)e.textContent=txt;return e;};
let row=document.getElementById('extras');
if(!row){row=el('div','row');row.id='extras';const m=$('menu');m.insertBefore(row,m.querySelector(':scope>p'));}
const btn=el('button','btn');btn.id='conta';row.append(btn);
const panel=el('div','modal');panel.id='contapanel';panel.hidden=true;document.body.append(panel);
function say(t){msg=t;draw();clearTimeout(say.t);say.t=setTimeout(()=>{msg='';draw();},6000);}
function login(){if(APP.audio)APP.audio.unlock();
 if(APK){if(window.AndroidArte&&window.AndroidArte.login)window.AndroidArte.login();else say('Atualize o app para entrar');return;}
 if(/FBAN|FBAV|Instagram|; wv\)/.test(navigator.userAgent))return say('Abra no Chrome ou Safari para entrar');
 /* no site: a tela de conta do Pisca Games (apelido e senha) */
 if(!MOCK&&window.SALAO&&window.SALAO.abrirConta){window.SALAO.abrirConta();return;}
 // a janela do Google só abre se for chamada direto no toque: a biblioteca precisa já estar carregada
 if(!back){say('Carregando… toque de novo');lib().catch(()=>say('Sem internet agora'));return;}
 back.popup().catch(e=>{if(e.code==='auth/popup-blocked')say('O navegador bloqueou a janela do Google');else if(!/popup-closed|cancelled-popup/.test(e.code))say('Não deu para entrar agora');});}
function open(){if(!user)return login();panel.hidden=false;draw();if(me)ranking();}
btn.onclick=open;
function draw(){btn.textContent=msg||(user?(me?me.nome:'Entrando…')+' · ranking':(window.SALAO?'Entrar ou criar conta':'Entrar com Google'));
 if(panel.hidden)return;if(!user){panel.hidden=true;return;}
 const old=panel.querySelector('input'),typing=old&&document.activeElement===old?old.value:null;
 const card=el('div','sheet');card.append(el('h2',null,'Ateliê'));
 if(me){const f=el('form','apelido'),inp=el('input');inp.maxLength=12;inp.value=typing??me.nome;inp.setAttribute('aria-label','Apelido no ranking');inp.autocomplete='off';
  const ok=el('button','btn','Salvar');f.append(inp,ok);f.onsubmit=ev=>{ev.preventDefault();const n=limpa(inp.value);if(!n)return;inp.blur();
   back.rename(user.uid,n).then(()=>{me.nome=n;draw();ranking();},()=>say('Não deu para salvar o apelido'));};card.append(f);
  const s=el('div','placar');for(const[k,t]of[['vitorias','vitórias'],['partidas','partidas'],['obras','obras']]){const d=el('div');d.append(el('b',null,me[k]),el('span',null,t));s.append(d);}card.append(s);}
 card.append(el('h3',null,'Ranking geral'));
 if(rank&&rank.length){const o=el('ol','rank');for(const r of rank){const li=el('li',r.uid===user.uid?'eu':'');li.append(el('span',null,limpa(r.nome)||'Artista'),el('b',null,(r.vitorias|0)+' vit.'));o.append(li);}card.append(o);
  if(window.PiscaShare)PiscaShare.botao(card,()=>({jogo:'Arte & Caos',tipo:'ranking',titulo:'Ranking geral',apelido:me&&me.nome,
   ranking:rank.slice(0,10).map((r,i)=>({pos:i+1,nome:limpa(r.nome)||'Artista',valor:(r.vitorias|0)+' vit.',eu:r.uid===user.uid})),cores:{fundo:'#24130f',tinta:'#f3ead0',realce:'#f4bc24'},legenda:'Ranking geral do Arte & Caos'}),{texto:'Compartilhar ranking'});}
 else card.append(el('p',null,rank===false?'Ranking indisponível sem internet.':rank?'Ainda não há ninguém.':'Carregando…'));
 if(msg)card.append(el('p',null,msg));
 const row=el('div','row'),x=el('button','btn','Fechar'),out=el('button','btn','Sair da conta');x.onclick=()=>panel.hidden=true;out.onclick=()=>{panel.hidden=true;back.out();};row.append(x,out);card.append(row);
 panel.textContent='';panel.append(card);if(typing!=null){const i=panel.querySelector('input');if(i)i.focus();}}
draw();
setTimeout(()=>lib().catch(()=>{}),MOCK?0:800);
})();
