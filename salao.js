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
const baixar=el('button',{type:'button',className:'cv ap'},'📲 Apps');baixar.onclick=()=>{const a=document.getElementById('apps');if(a)a.scrollIntoView({behavior:'smooth',block:'center'})};
barra.append(entrar,troco,forma,online,chamar,rk,baixar,aviso);main.querySelector('header').after(barra);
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
/* janela do ranking: pódio, lista e a sua posição */
document.head.append(el('style',null,`
.rk{position:fixed;inset:0;z-index:99998;background:#000b;display:flex;align-items:flex-end;justify-content:center;font:15px/1.35 system-ui,sans-serif}
.rk .cx{width:100%;max-width:460px;max-height:92vh;max-height:92dvh;display:flex;flex-direction:column;background:var(--cartao,#1b0b3a);color:var(--tinta,#fff);border:2px solid var(--borda,#35d9ff);border-bottom:0;border-radius:18px 18px 0 0;overflow:hidden}
.rk header{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:12px 12px 0 16px;margin:0;text-align:left}.rk header strong{font-size:20px}
.rk .x{width:44px;height:44px;border:0;border-radius:50%;background:#8883;color:inherit;font-size:20px;cursor:pointer}
.rk .chips{display:flex;gap:8px;overflow-x:auto;padding:10px 16px;flex:0 0 auto;scrollbar-width:none}.rk .chips::-webkit-scrollbar{display:none}
.rk .chips button{flex:0 0 auto;min-height:38px;padding:0 14px;border:1px solid #8886;border-radius:20px;background:none;color:inherit;font:600 14px system-ui,sans-serif;cursor:pointer}
.rk .chips button[aria-pressed=true]{background:#ffe14d;border-color:#ffe14d;color:#141021}
.rk .corpo{overflow-y:auto;overscroll-behavior:contain;padding:4px 16px calc(18px + env(safe-area-inset-bottom))}
.rk .podio{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;align-items:end;margin:8px 0 14px}
.rk .lugar{min-width:0;text-align:center}.rk .av1{width:52px;height:52px;margin:0 auto 4px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:22px;color:#141021}
.rk .p1 .av1{width:66px;height:66px;font-size:28px;box-shadow:0 0 0 4px #ffd23f66}.rk .lugar b{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.rk .lugar small{display:block;opacity:.75;font-size:12px}
.rk .degrau{margin-top:6px;border-radius:10px 10px 0 0;font-size:26px;display:flex;align-items:center;justify-content:center;background:#8882}
.rk .p1 .degrau{height:74px;background:#ffd23f55}.rk .p2 .degrau{height:54px;background:#c9d2e055}.rk .p3 .degrau{height:40px;background:#d9915455}
.rk .linha{display:flex;align-items:center;gap:10px;padding:8px 10px;margin-top:6px;border-radius:12px;background:#8881}
.rk .linha .n{width:24px;text-align:center;font-weight:700;opacity:.7}.rk .linha .av1{width:34px;height:34px;margin:0;font-size:15px;flex:0 0 auto}
.rk .linha .q{flex:1;min-width:0}.rk .linha .q b{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.rk .linha .q small{opacity:.7;font-size:12px}
.rk .linha .t{font-weight:800;font-size:16px;white-space:nowrap}.rk .eu{outline:2px solid #00a99d;background:#00a99d26}
.rk h4{margin:16px 0 4px;font-size:15px}.rk .dica{margin-top:14px;text-align:center;opacity:.65;font-size:12px}.rk .vazio{text-align:center;padding:26px 8px;opacity:.8}`));
const CORES=['#ff8a3d','#3df5a6','#35d9ff','#c77dff','#ff5da2','#ffe14d'];
function bola(nome,uid){const e=el('div',{className:'av1'},([...(nome||'?').trim()][0]||'?').toUpperCase());let n=0;for(const c of String(uid))n=(n*31+c.charCodeAt(0))%997;e.style.background=CORES[n%CORES.length];return e}
function linha(i,a,valor,detalhe){const souEu=user&&a.uid===user.uid,l=el('div',{className:'linha'+(souEu?' eu':'')}),q=el('div',{className:'q'});
 q.append(el('b',null,a.nome+(souEu?' (você)':'')));if(detalhe)q.append(el('small',null,detalhe));
 l.append(el('span',{className:'n'},i+1),bola(a.nome,a.uid),q,el('span',{className:'t'},valor));return l}
const plural=(n,um,muitos)=>n+' '+(n===1?um:muitos);
async function ranking(){
 const f=el('div',{className:'rk'}),c=el('div',{className:'cx'}),topo=el('header'),x=el('button',{type:'button',className:'x'},'✕'),chips=el('div',{className:'chips'}),corpo=el('div',{className:'corpo'});
 const tecla=e=>{if(e.key==='Escape')fecha()},fecha=()=>{f.remove();removeEventListener('keydown',tecla)};
 x.setAttribute('aria-label','Fechar');x.onclick=fecha;f.onclick=e=>{if(e.target===f)fecha()};addEventListener('keydown',tecla);
 topo.append(el('strong',null,'🏆 Ranking'),x);c.append(topo,chips,corpo);f.append(c);document.body.append(f);
 const diz=t=>{corpo.textContent='';corpo.append(el('div',{className:'vazio'},t))};
 if(!pronto)return diz('Ainda carregando. Feche e toque de novo.');
 diz('Carregando…');await descarregar();
 let dados=[];
 try{dados=(await db.collection('salao_pontos').orderBy('em','desc').limit(1000).get()).docs.map(d=>d.data())}catch(e){return diz('Não deu para ler o ranking.')}
 try{(await db.collection('artistas').orderBy('vitorias','desc').limit(50).get()).docs.forEach(d=>{const a=d.data();if(a.partidas)dados.push({jogo:'arte-caos',uid:d.id,nome:a.nome,partidas:a.partidas,vitorias:a.vitorias})})}catch(e){}
 const apelidos={};dados.forEach(d=>{if(d.jogo==='perfil')apelidos[d.uid]=d.nome});
 let escolha='';
 /* Maracutaia Tycoon usa recordes em vez de pontos */
 const recordes=async()=>{diz('Carregando…');let l;
  try{l=(await db.collection('salao_recordes').orderBy('em','desc').limit(200).get()).docs.map(d=>d.data()).filter(d=>d.jogo==='maracutaia-tycoon')}catch(e){if(escolha==='maracutaia-tycoon')diz('O ranking de recordes ainda não está ligado.');return}
  if(escolha!=='maracutaia-tycoon')return;corpo.textContent='';
  [['lucro','💰 Maior lucro numa noite',v=>(v/100).toLocaleString('pt-BR',{style:'currency',currency:'BRL'})],['publico','👥 Maior público',v=>v+' pessoas'],['sat','😊 Melhor satisfação',v=>v+'%'],['noites','🌙 Casa mais antiga',v=>v+' noites']].forEach(([k,t,fmt])=>{
   corpo.append(el('h4',null,t));const o=l.filter(d=>d[k]>0).sort((a,b)=>b[k]-a[k]).slice(0,10);
   o.forEach((d,i)=>corpo.append(linha(i,{uid:d.uid,nome:apelidos[d.uid]||d.nome},fmt(d[k]))));
   if(!o.length)corpo.append(el('div',{className:'dica'},'Ninguém ainda.'))})};
 const mostra=()=>{const t=new Map();dados.forEach(d=>{if(d.jogo==='perfil'||escolha&&d.jogo!==escolha)return;
   const a=t.get(d.uid)||{uid:d.uid,nome:apelidos[d.uid]||d.nome,p:0,v:0};a.p+=d.partidas;a.v+=d.vitorias;t.set(d.uid,a)});
  const todos=[...t.values()].map(a=>({...a,pts:a.p+2*a.v})).sort((a,b)=>b.pts-a.pts||b.v-a.v),o=todos.slice(0,30);
  if(!o.length)return diz('Ninguém pontuou aqui ainda. Que tal ser a primeira pessoa?');
  corpo.textContent='';const podio=el('div',{className:'podio'}),det=a=>plural(a.p,'partida','partidas')+' · '+plural(a.v,'vitória','vitórias');
  [1,0,2].forEach(i=>{const a=o[i],d=el('div',{className:'lugar p'+(i+1)+(a&&user&&a.uid===user.uid?' eu':'')});
   if(a){d.append(bola(a.nome,a.uid),el('b',null,a.nome),el('small',null,plural(a.pts,'ponto','pontos')),el('small',null,plural(a.v,'vitória','vitórias')),el('div',{className:'degrau'},['🥇','🥈','🥉'][i]))}podio.append(d)});
  corpo.append(podio);o.slice(3).forEach((a,i)=>corpo.append(linha(i+3,a,plural(a.pts,'pt','pts'),det(a))));
  const meuLugar=user?todos.findIndex(a=>a.uid===user.uid):-1;if(meuLugar>=30)corpo.append(linha(meuLugar,todos[meuLugar],plural(todos[meuLugar].pts,'pt','pts'),det(todos[meuLugar])));
  corpo.append(el('div',{className:'dica'},'Cada partida vale 1 ponto. Vitória vale 3.'))};
 const nomes=[...new Set([...main.querySelectorAll('li .info b')].map(b=>b.textContent.trim()))].sort((a,b)=>a.localeCompare(b));
 /* primeiro os jogos que já têm pontos */
 const tem=new Set(dados.map(d=>d.jogo));nomes.sort((a,b)=>tem.has(slug(b))-tem.has(slug(a)));
 [['','Geral'],...nomes.map(n=>[slug(n),n])].forEach(([v,t])=>{const b=el('button',{type:'button'},t);b.setAttribute('aria-pressed',v==='');
  b.onclick=()=>{escolha=v;chips.querySelectorAll('button').forEach(o=>o.setAttribute('aria-pressed',o===b));corpo.scrollTop=0;v==='maracutaia-tycoon'?recordes():mostra()};chips.append(b)});
 mostra();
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
