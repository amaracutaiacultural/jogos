/* Login Google, notas, comentários, quem está no Salão e botão de ideia em cada cartão. */
(()=>{
const CFG=window.SALAO.cfg; /* em comum.js */
const el=(t,p,txt)=>{const e=document.createElement(t);Object.assign(e,p||{});if(txt!=null)e.textContent=txt;return e};
const main=document.querySelector('main'),nome=li=>li.querySelector('.info b').textContent.trim();
const slug=t=>t.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
document.head.append(el('style',null,'.soc{display:flex;gap:6px;padding:0 8px 8px}.soc button{flex:1;min-height:40px;background:none;border:2px solid var(--c);color:var(--c);font:18px VT,monospace}.conta{text-align:center;margin:12px 0}.conta button{min-height:44px;padding:0 14px;font:9px PS,monospace;background:#ffe14d;border:0;color:#12062b}.conta p{margin-top:8px;color:#3df5a6}.conta small{display:block;margin-top:6px;color:#ff9ed0;font-size:16px}.nf{position:fixed;inset:0;z-index:99998;background:#000c;overflow:auto;padding:20px 14px}.nf>div{max-width:420px;margin:0 auto;background:#1b0b3a;border:3px solid #35d9ff;padding:16px}.nf .e button{font-size:34px;background:none;border:0;color:#ffe14d;padding:0 5px;min-height:44px}.nf textarea{width:100%;height:80px;font:16px system-ui;margin:8px 0;padding:8px}.nf>div>button{min-height:44px;padding:0 16px;margin-right:8px;font:18px VT,monospace}.conta p button{min-height:36px;margin:3px;background:none;border:2px solid #3df5a6;color:#3df5a6;font:18px VT,monospace}.conta .cv{margin-top:8px;background:#35d9ff}.nf select{width:100%;min-height:44px;font:16px system-ui;margin:10px 0}.nf>div>.wa{display:block;width:100%;margin-top:8px}.av{position:fixed;left:10px;right:10px;bottom:10px;z-index:99997;max-width:420px;margin:0 auto;background:#1b0b3a;border:3px solid #ffe14d;padding:12px;text-align:center}.av a,.av button{vertical-align:top;box-sizing:border-box;height:44px;display:inline-block;min-height:44px;line-height:44px;padding:0 16px;margin:8px 4px 0;font:18px VT,monospace;border:0;text-decoration:none;background:#3df5a6;color:#12062b}.cm p{border-top:1px dashed #555;padding:6px 0}'));
const barra=el('div',{className:'conta'}),entrar=el('button',{type:'button'},'Entrar com Google'),online=el('div',{className:'online'},'🟢 Entre com o Google para ver quem está online.'),aviso=el('small',null,'Entrando, seu apelido (ou primeiro nome) aparece para os outros jogadores.');
const chamar=el('button',{type:'button',className:'cv'},'👥 Convidar');chamar.onclick=()=>convidar();
const troco=el('button',{type:'button',className:'cv',hidden:true},'✏️ Trocar apelido'),forma=el('form',{hidden:true}),campo=el('input',{maxLength:12,autocomplete:'nickname'});
campo.setAttribute('aria-label','Seu apelido em todos os jogos');campo.style.cssText='font:16px system-ui;min-height:44px;width:11em;padding:0 8px;margin:8px 6px 0 0';
forma.append(campo,el('button',{type:'submit'},'Salvar'));
troco.onclick=()=>{forma.hidden=!forma.hidden;if(!forma.hidden){campo.value=meu();campo.focus()}};
function rotulo(){entrar.textContent=user?meu()+' · sair':'Entrar com Google';troco.hidden=!user;if(!user)forma.hidden=true;
 try{user?localStorage.setItem('salao_nome',meu()):(localStorage.removeItem('salao_nome'),localStorage.removeItem('salao_apelido'))}catch(e){}}
forma.onsubmit=e=>{e.preventDefault();const v=campo.value.trim();if(!v)return;try{localStorage.setItem('salao_apelido',v)}catch(x){}rotulo();forma.hidden=true;presenca();gravaNome()};
addEventListener('storage',()=>{if(user)rotulo()});
const rk=el('button',{type:'button',className:'cv'},'🏆 Ranking');rk.onclick=()=>ranking();
barra.append(entrar,troco,forma,online,chamar,rk,aviso);main.querySelector('header').after(barra);
let db,auth,user=null,notas=[],pronto=false,relogio;
const escolhido=()=>{try{return localStorage.getItem('salao_apelido')}catch(e){return null}};
const meu=()=>user?(escolhido()||(user.displayName||'Jogador').split(' ')[0]).slice(0,12):'';
const script=src=>new Promise((ok,no)=>document.head.append(el('script',{src,onload:ok,onerror:no})));
function cartoes(){
 main.querySelectorAll('li').forEach(li=>{
  if(!li.querySelector('.info'))return;
  let s=li.querySelector('.soc');
  if(!s){s=el('div',{className:'soc'});const a=el('button',{type:'button',className:'nt'}),b=el('button',{type:'button'},'💡 Ideia');a.onclick=()=>painel(nome(li));b.onclick=()=>window.salaoIdeia(nome(li));s.append(a,b);li.append(s)}
  const v=notas.filter(n=>n.jogo===slug(nome(li))),t=v.length?'★ '+(v.reduce((x,n)=>x+n.nota,0)/v.length).toFixed(1).replace('.',',')+' ('+v.length+')':'☆ Avaliar';
  const a=s.querySelector('.nt');if(a.textContent!==t)a.textContent=t;
 });
}
function painel(jogo){
 const j=slug(jogo),f=el('div',{className:'nf'}),c=el('div');f.append(c);document.body.append(f);
 const antes=user&&notas.find(n=>n.jogo===j&&n.uid===user.uid);let nota=antes?antes.nota:0;
 c.append(el('strong',null,jogo));
 const estrelas=el('p',{className:'e'}),txt=el('textarea',{maxLength:280,placeholder:'Comentário (opcional)',value:antes?antes.texto:''}),m=el('p');
 const pinta=()=>[...estrelas.children].forEach((b,i)=>b.textContent=i<nota?'★':'☆');
 for(let i=1;i<=5;i++){const b=el('button',{type:'button'},'☆');b.setAttribute('aria-label',i+' estrelas');b.onclick=()=>{nota=i;pinta()};estrelas.append(b)}pinta();
 const ok=el('button',{type:'button'},user?'Salvar nota':'Entrar com Google'),x=el('button',{type:'button'},'Fechar');x.onclick=()=>f.remove();
 ok.onclick=async()=>{if(!user){f.remove();return login()}if(!nota){m.textContent='Escolha de 1 a 5 estrelas.';return}
  try{await db.collection('salao_notas').doc(j+'_'+user.uid).set({jogo:j,uid:user.uid,nome:meu(),nota,texto:txt.value.trim().slice(0,280),em:firebase.firestore.FieldValue.serverTimestamp()});await lerNotas();f.remove()}catch(e){m.textContent='Não salvou. Tente de novo.'}};
 const lista=el('div',{className:'cm'});notas.filter(n=>n.jogo===j&&n.texto).slice(0,20).forEach(n=>lista.append(el('p',null,n.nome+' · '+'★'.repeat(n.nota)+' — '+n.texto)));
 c.append(estrelas,txt,ok,x,m,lista);
}
async function lerNotas(){try{notas=(await db.collection('salao_notas').orderBy('em','desc').limit(500).get()).docs.map(d=>d.data());cartoes()}catch(e){}}
async function presenca(){if(!user||document.hidden)return;
 try{await db.collection('salao_online').doc(user.uid).set({nome:meu(),aceita:aceita(),em:firebase.firestore.FieldValue.serverTimestamp()})}catch(e){}}
/* receber convites: ligado por padrão; a escolha vale neste aparelho */
const aceita=()=>window.SALAO.aceita();
function chaveConvite(){const l=el('label',{className:'aceita'}),c=el('input',{type:'checkbox',checked:aceita()});
 c.onchange=()=>{try{localStorage.setItem('salao_aceita',c.checked?'sim':'nao')}catch(e){}ouvir();presenca();quadro()};
 l.append(c,el('span',null,'Receber convites'));return l}
/* quadro "Online agora": atualiza na hora; some quem passou 3 minutos sem dar sinal */
let gente=[],ouveGente=null;
function quadro(){if(!user)return;
 const vivos=gente.filter(g=>!g.em||Date.now()-g.em<180000).sort((a,b)=>(b.id===user.uid)-(a.id===user.uid)||a.nome.localeCompare(b.nome));
 online.textContent='';online.append(el('strong',null,'🟢 Online agora: '+vivos.length));
 vivos.forEach(g=>{const eu=g.id===user.uid,l=el('div',{className:'pessoa'});
  l.append(el('span',null,g.nome+(eu?' (você)':'')+(g.jogo?' · jogando '+g.jogo:' · no Salão')));
  if(!eu&&g.aceita===false)l.append(el('em',null,'não recebe convites'));
  else if(!eu){const b=el('button',{type:'button'},'Convidar');b.onclick=()=>convidar({uid:g.id,nome:g.nome});l.append(b)}
  online.append(l)});
 online.append(chaveConvite());
 if(vivos.length<2)online.append(el('small',null,'Ninguém mais por aqui agora. Chame alguém no botão Convidar.'));
}
function verGente(){if(ouveGente){ouveGente();ouveGente=null}gente=[];if(!user){online.textContent='🟢 Entre com o Google para ver quem está online.';return}
 online.textContent='🟢 Procurando quem está online…';
 ouveGente=db.collection('salao_online').orderBy('em','desc').limit(50).onSnapshot(s=>{
  gente=s.docs.map(d=>{const x=d.data();return{id:d.id,nome:x.nome,jogo:x.jogo,aceita:x.aceita!==false,em:x.em&&x.em.toMillis?x.em.toMillis():0}});quadro()},
  ()=>{online.textContent='Não deu para ver quem está online. Recarregue a página.'})}
setInterval(quadro,30000);
/* convites: o link vem sempre dos cartões desta página, nunca do convite recebido */
const jogos=()=>new Map([...main.querySelectorAll('li')].filter(li=>li.querySelector('.info')&&li.querySelector('a.btn:not(.dl)')).map(li=>[nome(li),li.querySelector('a.btn:not(.dl)').href]));
function convidar(quem){
 const f=el('div',{className:'nf'}),c=el('div'),sel=el('select'),m=el('p'),lista=jogos();f.append(c);document.body.append(f);
 [...lista.keys()].sort((a,b)=>a.localeCompare(b)).forEach(n=>sel.append(el('option',null,n)));
 c.append(el('strong',null,quem?'Convidar '+quem.nome:'Convidar um amigo'),sel);
 if(quem){const b=el('button',{type:'button'}),rot=()=>b.textContent=window.SALAO.SALAS.includes(sel.value)?'Convidar e abrir a sala':'Convidar';rot();sel.onchange=rot;b.onclick=async()=>{b.disabled=true;
  const jogo=sel.value,sala=window.SALAO.SALAS.includes(jogo)?String(Math.floor(1000+Math.random()*9000)):'';
  try{await db.collection('salao_convites').doc(quem.uid+'_'+user.uid).set({de:user.uid,para:quem.uid,nome:meu(),jogo:(jogo+(sala?'#'+sala:'')).slice(0,40),em:firebase.firestore.FieldValue.serverTimestamp()});
   if(sala){m.textContent='Convite enviado. Abrindo a sala…';location.href=lista.get(jogo).split('?')[0]+'?criar='+sala}
   else{m.textContent='Convite enviado. Crie a sala no jogo e mande o código para '+quem.nome+'.';b.textContent='▶ Abrir '+jogo;b.disabled=false;b.onclick=()=>location.href=lista.get(jogo)}}
  catch(e){m.textContent='Não deu para avisar por aqui. Mande pelo WhatsApp.';b.disabled=false}};c.append(b)}
 const wa=el('button',{type:'button',className:'wa'},'Mandar link pelo WhatsApp');
 wa.onclick=()=>window.open('https://wa.me/?text='+encodeURIComponent('Bora jogar '+sel.value+'? '+lista.get(sel.value)),'_blank','noopener');
 const x=el('button',{type:'button'},'Fechar');x.onclick=()=>f.remove();c.append(wa,m,x);
}
/* ranking: 1 ponto por partida terminada, 3 por vitória */
const agora=()=>firebase.firestore.FieldValue.serverTimestamp();
let enviando=false;
async function descarregar(){
 if(!user||enviando)return;enviando=true;
 try{let f={};try{f=JSON.parse(localStorage.getItem('salao_fila'))||{}}catch(e){}
  for(const [jogo,x] of Object.entries(f)){const ref=db.collection('salao_pontos').doc(jogo+'_'+user.uid),d=await ref.get(),a=d.exists?d.data():{partidas:0,vitorias:0};
   const p=Math.min(20,x.p),v=Math.min(p,x.v);
   await ref.set({jogo,uid:user.uid,nome:meu(),partidas:a.partidas+p,vitorias:a.vitorias+v,em:agora()});
   let n={};try{n=JSON.parse(localStorage.getItem('salao_fila'))||{}}catch(e){}
   if(n[jogo]){n[jogo].p-=x.p;n[jogo].v-=x.v;if(n[jogo].p<=0)delete n[jogo]}
   try{localStorage.setItem('salao_fila',JSON.stringify(n))}catch(e){}}
 }catch(e){}enviando=false;
}
/* o apelido acompanha a conta, em qualquer aparelho */
async function gravaNome(){if(!user)return;try{await db.collection('salao_pontos').doc('perfil_'+user.uid).set({jogo:'perfil',uid:user.uid,nome:meu(),partidas:0,vitorias:0,em:agora()})}catch(e){}}
async function buscaNome(){try{const d=await db.collection('salao_pontos').doc('perfil_'+user.uid).get();if(d.exists){try{localStorage.setItem('salao_apelido',d.data().nome)}catch(e){}rotulo();presenca()}}catch(e){}}
async function ranking(){
 const f=el('div',{className:'nf'}),c=el('div'),sel=el('select'),lista=el('div',{className:'cm'},'Carregando…'),x=el('button',{type:'button'},'Fechar');x.onclick=()=>f.remove();
 c.append(el('strong',null,'🏆 Ranking'),sel,lista,x);f.append(c);document.body.append(f);
 if(!pronto){lista.textContent='Ainda carregando. Feche e toque de novo.';return}
 await descarregar();
 let dados=[];
 try{dados=(await db.collection('salao_pontos').orderBy('em','desc').limit(1000).get()).docs.map(d=>d.data())}catch(e){lista.textContent='Não deu para ler o ranking.';return}
 try{(await db.collection('artistas').orderBy('vitorias','desc').limit(50).get()).docs.forEach(d=>{const a=d.data();if(a.partidas)dados.push({jogo:'arte-caos',uid:d.id,nome:a.nome,partidas:a.partidas,vitorias:a.vitorias})})}catch(e){}
 const apelidos={};dados.forEach(d=>{if(d.jogo==='perfil')apelidos[d.uid]=d.nome});
 sel.append(el('option',{value:''},'Geral'));
 [...main.querySelectorAll('li .info b')].map(b=>b.textContent.trim()).sort((a,b)=>a.localeCompare(b)).forEach(n=>sel.append(el('option',{value:slug(n)},n)));
 /* Maracutaia Tycoon usa recordes em vez de pontos */
 const recordes=async()=>{lista.textContent='Carregando…';let l;
  try{l=(await db.collection('salao_recordes').orderBy('em','desc').limit(200).get()).docs.map(d=>d.data()).filter(d=>d.jogo==='maracutaia-tycoon')}catch(e){if(sel.value==='maracutaia-tycoon')lista.textContent='O ranking de recordes ainda não está ligado.';return}
  if(sel.value!=='maracutaia-tycoon')return;lista.textContent='';
  [['lucro','💰 Maior lucro numa noite',v=>(v/100).toLocaleString('pt-BR',{style:'currency',currency:'BRL'})],['publico','👥 Maior público',v=>v+' pessoas'],['sat','😊 Melhor satisfação',v=>v+'%'],['noites','🌙 Casa mais antiga',v=>v+' noites']].forEach(([k,t,f])=>{
   lista.append(el('p',null,t));const o=l.filter(d=>d[k]>0).sort((a,b)=>b[k]-a[k]).slice(0,10);
   o.forEach((d,i)=>lista.append(el('p',null,(i+1)+'º '+(apelidos[d.uid]||d.nome)+' · '+f(d[k]))));
   if(!o.length)lista.append(el('p',null,'Ninguém ainda.'))})};
 const mostra=()=>{const t=new Map();dados.forEach(d=>{if(d.jogo==='perfil'||sel.value&&d.jogo!==sel.value)return;
   const a=t.get(d.uid)||{nome:apelidos[d.uid]||d.nome,p:0,v:0};a.p+=d.partidas;a.v+=d.vitorias;t.set(d.uid,a)});
  lista.textContent='';const o=[...t.values()].map(a=>({...a,pts:a.p+2*a.v})).sort((a,b)=>b.pts-a.pts||b.v-a.v).slice(0,30);
  o.forEach((a,i)=>lista.append(el('p',null,(i+1)+'º '+a.nome+' · '+a.pts+' pts ('+a.p+' part., '+a.v+' vit.)')));
  if(!o.length)lista.append(el('p',null,'Ninguém pontuou aqui ainda.'))};
 sel.onchange=()=>sel.value==='maracutaia-tycoon'?recordes():mostra();mostra();
}
addEventListener('storage',e=>{if(e.key==='salao_fila')descarregar()});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)descarregar()});
let parar=null,avisos=[];
function cartao(texto,url,rotuloIr,botoes=[],semFechar=false,aoFechar){
 const a=el('div',{className:'av'});a.append(el('div',null,texto),...botoes);
 if(url){const ir=el('a',{href:url},rotuloIr);ir.onclick=e=>{e.preventDefault();Promise.resolve(aoFechar&&aoFechar()).then(()=>location.href=url)};a.append(ir)}
 if(!semFechar){const x=el('button',{type:'button'},url?'Fechar':'Ok');x.onclick=()=>{a.remove();aoFechar&&aoFechar()};a.append(x)}
 document.body.append(a);return a}
function ouvir(){
 if(parar){parar();parar=null}avisos.forEach(a=>a.remove());avisos=[];if(!user)return;
 parar=db.collection('salao_convites').where('para','==',user.uid).onSnapshot(s=>{
  avisos.forEach(a=>a.remove());avisos=[];const lista=jogos();
  s.docs.forEach(d=>{const v=d.data(),quando=v.em&&v.em.toDate?v.em.toDate().getTime():Date.now();
   const x=window.SALAO.ler(v.jogo),url=lista.get(x.jogo);
   if(!url||Date.now()-quando>900000||!x.nao&&!aceita())return;
   window.SALAO.convite&&window.SALAO.convite(d.id,v);
   const fim=()=>db.collection('salao_convites').doc(d.id).delete().catch(()=>{});
   if(x.nao){avisos.push(cartao(window.SALAO.frase(v),null,null,[],false,fim));return}
   const sim=el('button',{type:'button',className:'sim'},'✔ Aceitar'),nao=el('button',{type:'button'},'✖ Recusar');
   sim.onclick=()=>{sim.disabled=nao.disabled=true;fim().then(()=>location.href=url.split('?')[0]+(x.sala?'?entrar='+x.sala:''))};
   nao.onclick=async()=>{sim.disabled=nao.disabled=true;
    try{await db.collection('salao_convites').doc(v.de+'_'+user.uid).set({de:user.uid,para:v.de,nome:meu(),jogo:('nao:'+x.jogo).slice(0,40),em:firebase.firestore.FieldValue.serverTimestamp()})}catch(e){}
    a.remove();if(v.de+'_'+user.uid!==d.id)fim()};
   const a=cartao(window.SALAO.frase(v),null,null,[sim,nao],true);avisos.push(a)});
 },()=>{});
}
function login(){
 if(window.AndroidSalao)return window.AndroidSalao.login();
 if(!pronto){online.textContent='Carregando… toque de novo.';return}
 if(/FBAN|FBAV|Instagram|WhatsApp|; wv\)/.test(navigator.userAgent)){online.textContent='Abra no Chrome ou Safari para entrar.';return}
 auth.signInWithPopup(new firebase.auth.GoogleAuthProvider()).catch(e=>{if(!/popup-closed|cancelled-popup/.test(e.code))online.textContent='Não deu para entrar. Permita a janela do Google e tente de novo.'});
}
entrar.onclick=()=>{if(!user)return login();db.collection('salao_online').doc(user.uid).delete().catch(()=>{}).then(()=>auth.signOut())};
/* jogos em outro endereço não enxergam o login: o nome vai no link */
main.addEventListener('click',e=>{const a=e.target.closest('a[href*="rabo-solto.onrender.com"],a[href*="mar-compartilhado.onrender.com"]');if(a&&pronto)a.href=a.href.split('#')[0]+'#jogador='+encodeURIComponent(meu())},true);
new MutationObserver(cartoes).observe(main,{childList:true,subtree:true});cartoes();
(async()=>{try{
 await window.SALAO.firebase(); /* um carregamento só, em comum.js */
 auth=firebase.auth();db=firebase.firestore();auth.useDeviceLanguage();pronto=true;
 auth.onAuthStateChanged(u=>{user=u;clearInterval(relogio);verGente();aviso.hidden=!!u;
  rotulo();
  ouvir();if(!u){try{localStorage.removeItem('salao_fila')}catch(e){}}if(u){lerNotas();buscaNome().then(descarregar);presenca();relogio=setInterval(presenca,60000)}});
}catch(e){entrar.hidden=true;aviso.hidden=true}})();
})();
