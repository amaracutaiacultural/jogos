/* Login Google, notas, comentários, quem está no Salão e botão de ideia em cada cartão. */
(()=>{
const CFG=window.SALAO.cfg; /* em comum.js */
const el=(t,p,txt)=>{const e=document.createElement(t);Object.assign(e,p||{});if(txt!=null)e.textContent=txt;return e};
const main=document.querySelector('main'),nome=li=>li.querySelector('.info b').textContent.trim();
const slug=t=>t.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').replace(/^caipivara$/,'capivara');
document.head.append(el('style',null,'.soc{display:flex;gap:6px;padding:0 8px 8px}.soc button{flex:1;min-height:40px;background:none;border:2px solid var(--c);color:var(--c);font:18px VT,monospace}.conta{text-align:center;margin:12px 0}.conta .troca{margin-top:10px}.conta .troca small{color:#c5b8d7;font-size:13px}.conta .troca button{display:block;margin:8px auto 0;border-radius:7px;border:1px solid #ffe18d;background:#f2cb58;color:#33233d;font:700 14px system-ui,sans-serif}.conta button{min-height:44px;padding:0 14px;font:9px PS,monospace;background:#ffe14d;border:0;color:#12062b}.conta p{margin-top:8px;color:#3df5a6}.conta small{display:block;margin-top:6px;color:#ff9ed0;font-size:16px}.nf{position:fixed;inset:0;z-index:99998;background:#000c;overflow:auto;padding:20px 14px}.nf>div{max-width:420px;margin:0 auto;background:#1b0b3a;border:3px solid #35d9ff;padding:16px}.nf .e button{font-size:34px;background:none;border:0;color:#ffe14d;padding:0 5px;min-height:44px}.nf textarea{width:100%;height:80px;font:16px system-ui;margin:8px 0;padding:8px}.nf>div>button{min-height:44px;padding:0 16px;margin-right:8px;font:18px VT,monospace}.conta p button{min-height:36px;margin:3px;background:none;border:2px solid #3df5a6;color:#3df5a6;font:18px VT,monospace}.conta .cv{margin-top:8px;background:#35d9ff}.nf select{width:100%;min-height:44px;font:16px system-ui;margin:10px 0}.nf>div>.wa{display:block;width:100%;margin-top:8px}.av{position:fixed;left:10px;right:10px;bottom:10px;z-index:99997;max-width:420px;margin:0 auto;background:#1b0b3a;border:3px solid #ffe14d;padding:12px;text-align:center}.av a,.av button{vertical-align:top;box-sizing:border-box;height:44px;display:inline-block;min-height:44px;line-height:44px;padding:0 16px;margin:8px 4px 0;font:18px VT,monospace;border:0;text-decoration:none;background:#3df5a6;color:#12062b}.cm p{border-top:1px dashed #555;padding:6px 0}'));
const barra=el('div',{className:'conta'}),entrar=el('button',{type:'button'},'Entrar ou criar conta'),online=el('div',{className:'faixa'}),onlineChat=el('div',{className:'faixa'}),aviso=el('small',null,'Com conta, seu apelido aparece para os outros jogadores.');
const avisoVisita=()=>{const n=window.SALAO.visita();aviso.textContent=n?'Jogando como convidado ('+n+'): sem ranking, chat nem convites.':'Com conta, seu apelido aparece para os outros jogadores.';entrar.hidden=window.SALAO.embutido};
/* dentro do Pisca Pisca quem manda na conta é o Pisca: sem Sair, senha ou troca do Google */
/* quem ainda entra só com Google: convite para criar a senha */
const troca=el('div',{className:'troca',hidden:true}),trocaBt=el('button',{type:'button'},'Criar senha');
troca.append(el('small',null,'O login com Google vai acabar. Crie uma senha para não perder seus pontos.'),trocaBt);trocaBt.onclick=()=>window.SALAO.abrirConta({vista:'senha'});
const meuCodigo=el('button',{type:'button',className:'cv'},'Código de recuperação'),meuLogin=el('small');meuCodigo.onclick=()=>window.SALAO.abrirConta({vista:'codigo'});
async function opcoesDaConta(u){troca.hidden=true;meuCodigo.remove();meuLogin.remove();if(!u||window.SALAO.embutido)return;
 if(window.SALAO.temSenha(u)){meuLogin.textContent='Para entrar, seu apelido é: '+String(u.email||'').split('@')[0];acoes.append(meuLogin);if(await window.SALAO.recuperaLigada()&&user===u)acoes.append(meuCodigo);return}
 if(!await window.SALAO.senhaLigada()||user!==u)return;troca.hidden=false;
 /* aviso da troca: abre sozinho uma vez por dia, e na hora para quem acabou de entrar com Google pelo app */
 let abre=false;try{const hoje=new Date().toDateString();abre=!!localStorage.getItem('salao_quer_senha')||localStorage.getItem('salao_aviso_google')!==hoje;if(abre)localStorage.setItem('salao_aviso_google',hoje)}catch(e){}
 if(abre)window.SALAO.abrirConta({vista:'senha'})}
function rotulo(){entrar.textContent=user?'Sair':'Entrar ou criar conta';if(!user)avisoVisita();else entrar.hidden=window.SALAO.embutido;
 if(window.SALAO.fluxo)return;
 try{user?localStorage.setItem('salao_nome',meu()):(localStorage.removeItem('salao_nome'),window.SALAO.visita()||localStorage.removeItem('salao_apelido'))}catch(e){}}
/* apelido: o mesmo em todos os jogos; é editado no alto do Perfil */
function mudaNome(v){try{localStorage.setItem('salao_apelido',v)}catch(x){}rotulo();presenca();gravaNome();verTira();quadro();verChat();if(atual==='perfil')ir('perfil')}
function editaNome(){const l=el('div',{className:'nome'}),b=el('button',{type:'button'},'✏️ Editar nome');
 b.onclick=()=>{const f=el('form'),c=el('input',{maxLength:12,value:meu(),autocomplete:'nickname',enterKeyHint:'done'});c.setAttribute('aria-label','Seu nome em todos os jogos');
  f.append(c,el('button',{type:'submit',className:'forte'},'Salvar'));f.onsubmit=e=>{e.preventDefault();const v=c.value.trim().slice(0,12).trim();if(v)mudaNome(v)};l.replaceWith(f);f.className='nome';c.focus();c.select()};
 l.append(b);return l}
addEventListener('storage',()=>{if(user)rotulo()});
const baixar=el('button',{type:'button',className:'cv ap'},'📲 Apps');baixar.onclick=()=>{ir('jogos');const a=document.getElementById('apps');if(a)a.scrollIntoView({behavior:'smooth',block:'center'})};
/* círculo do topo: abre o Perfil, em qualquer aba */
const bolinha=main.querySelector('#meu-perfil');bolinha.onclick=()=>ir('perfil');
function verTira(){bolinha.hidden=!user;if(user)bolinha.replaceChildren(bola(meu(),user.uid))}
barra.append(entrar,online,aviso,troca);main.querySelector('header').after(barra);
let db,auth,user=null,notas=[],pronto=false,relogio;
const escolhido=()=>{try{return localStorage.getItem('salao_apelido')}catch(e){return null}};
const meu=()=>user?(escolhido()||window.SALAO.nomeDaConta(user)).slice(0,12):'';
const script=src=>new Promise((ok,no)=>document.head.append(el('script',{src,onload:ok,onerror:no})));
function cartoes(){
 main.querySelectorAll('li').forEach(li=>{
  if(!li.querySelector('.info'))return;
  let s=li.querySelector('.soc');
  if(!s){s=el('div',{className:'soc'});const a=el('button',{type:'button',className:'nt'}),b=el('button',{type:'button'},'Ideia');a.onclick=()=>painel(nome(li));b.onclick=()=>window.salaoIdeia(nome(li));s.append(a,b);li.append(s)}
  const v=notas.filter(n=>n.jogo===slug(nome(li))),t=v.length?(v.reduce((x,n)=>x+n.nota,0)/v.length).toFixed(1).replace('.',',')+' ('+v.length+')':'Avaliar';
  const a=s.querySelector('.nt');a.classList.toggle('tem',v.length>0);if(a.textContent!==t)a.textContent=t;
 });
}
function painel(jogo){
 const j=slug(jogo),f=el('div',{className:'nf'}),c=el('div');f.append(c);document.body.append(f);
 const antes=user&&notas.find(n=>n.jogo===j&&n.uid===user.uid);let nota=antes?antes.nota:0;
 c.append(el('strong',null,jogo));
 const estrelas=el('p',{className:'e'}),txt=el('textarea',{maxLength:280,placeholder:'Comentário (opcional)',value:antes?antes.texto:''}),m=el('p');
 const pinta=()=>[...estrelas.children].forEach((b,i)=>b.textContent=i<nota?'★':'☆');
 for(let i=1;i<=5;i++){const b=el('button',{type:'button'},'☆');b.setAttribute('aria-label',i+' estrelas');b.onclick=()=>{nota=i;pinta()};estrelas.append(b)}pinta();
 const ok=el('button',{type:'button'},user?'Salvar nota':'Entrar ou criar conta'),x=el('button',{type:'button'},'Fechar');x.onclick=()=>f.remove();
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
const manda=(para,texto)=>db.collection('salao_convites').doc(para+'_'+user.uid).set({de:user.uid,para,nome:meu(),jogo:texto.slice(0,40),em:firebase.firestore.FieldValue.serverTimestamp()});
/* pedir para entrar na sala de alguém: quando a pessoa aceitar, o jogo abre sozinho já dentro da sala */
let esperando='';
async function pedir(g,jg){esperando=g.id;window.SALAO.pedi(g.id);quadro();const c=cartao('Pedido enviado. Esperando '+g.nome+' liberar…');setTimeout(()=>c.remove(),8000);
 try{await manda(g.id,'pede:'+jg)}catch(e){esperando='';quadro();return cartao('Não deu para pedir agora. Tente de novo.')}
 setTimeout(()=>{if(esperando===g.id){esperando='';quadro()}},60000)}
/* quadro "Online agora": atualiza na hora; some quem passou 5 minutos sem dar sinal */
let gente=[],ouveGente=null;
const vivos=()=>gente.filter(g=>!g.em||Date.now()-g.em<300000).sort((a,b)=>(b.id===user.uid)-(a.id===user.uid)||a.nome.localeCompare(b.nome));
function quadro(){if(!user)return;
 const v=vivos();
 [online,onlineChat].forEach(alvo=>{const fila=el('div',{className:'fila'});
  v.forEach(g=>{const eu=g.id===user.uid,b=el('button',{type:'button',className:'gente'+(/ \+$/.test(g.jogo||'')&&!eu?' sala':'')}),a=el('span',{className:'ft'});
   a.append(bola(g.nome,g.id),el('i'));b.append(a,el('small',null,eu?'Você':g.nome));b.setAttribute('aria-label',(eu?'Você':g.nome)+', online');b.title=eu?'Você':g.nome;b.onclick=()=>acoesDe(g);fila.append(b)});
  const mais=el('button',{type:'button',className:'gente mais'});mais.append(el('span',{className:'ft'},'+'),el('small',null,'Chamar'));mais.onclick=()=>convidar();
  const num=el('button',{type:'button',className:'gente mais num-sala'});num.append(el('span',{className:'ft'},'#'),el('small',null,'Sala'));num.onclick=entrarNumero;const solto=alvo===online;if(!solto)fila.append(mais,num);
  const antes=alvo.querySelector('.fila'),rolou=antes?antes.scrollLeft:0;
  const acao=el('div',{className:'faz'});if(solto)acao.append(mais,num);
  alvo.replaceChildren(el('strong',null,v.length+' online'),fila,...(solto?[acao]:[]));fila.scrollLeft=rolou});
}
/* toque numa pessoa: o que dá para fazer com ela */
function acoesDe(g){
 const f=el('div',{className:'rk'}),c=el('div',{className:'cx'}),topo=el('header'),x=el('button',{type:'button',className:'x'},'✕'),corpo=el('div',{className:'corpo pessoa-acoes'}),eu=g.id===user.uid,aberta=/ \+$/.test(g.jogo||''),jg=(g.jogo||'').replace(/ \+$/,'').replace(/^Capivara$/,'Caipivara');
 x.setAttribute('aria-label','Fechar');x.onclick=()=>f.remove();f.onclick=e=>{if(e.target===f)f.remove()};
 topo.append(el('strong',null,g.nome+(eu?' (você)':'')),x);c.append(topo,corpo);f.append(c);document.body.append(f);
 corpo.append(el('div',{className:'dica'},jg?(aberta?'Numa sala de ':'Jogando ')+jg:'No Pisca Games'));
 const op=(t,fn,cls)=>{const b=el('button',{type:'button',className:cls||''},t);b.onclick=()=>{f.remove();fn()};corpo.append(b);return b};
 if(!eu){
  if(g.aceita===false)corpo.append(el('div',{className:'dica'},'Não recebe convites.'));
  else if(aberta&&window.SALAO.SALAS.includes(jg)){const b=op(esperando===g.id?'Aguardando…':'🚪 Entrar na sala',()=>pedir(g,jg),'forte');b.disabled=esperando===g.id}
  else op('🎮 Convidar para jogar',()=>convidar({uid:g.id,nome:g.nome}),'forte');
  if(!chat.hidden)op('@ Marcar no chat',()=>{ir('chat');texto.value=(texto.value+' @'+g.nome+' ').trimStart().slice(0,200);texto.focus()})}
 op('👤 Ver perfil',()=>perfil(g.id,g.nome));
}
function verGente(){if(ouveGente){ouveGente();ouveGente=null}gente=[];if(!user){online.textContent=onlineChat.textContent='';return}
 online.textContent=onlineChat.textContent='Procurando quem está online…';
 ouveGente=db.collection('salao_online').orderBy('em','desc').limit(50).onSnapshot(s=>{
  gente=s.docs.map(d=>{const x=d.data();return{id:d.id,nome:x.nome,jogo:typeof x.jogo==='string'?x.jogo:'',aceita:x.aceita!==false,em:x.em&&x.em.toMillis?x.em.toMillis():0}});quadro()},
  ()=>{online.textContent='Não deu para ver quem está online. Recarregue a página.'})}
setInterval(quadro,30000);
/* convites: o link vem sempre dos cartões desta página, nunca do convite recebido */
const jogos=()=>new Map([...main.querySelectorAll('li')].filter(li=>li.querySelector('.info')&&li.querySelector('a.btn:not(.dl)')).map(li=>[nome(li),li.querySelector('a.btn:not(.dl)').href]));
function convidar(quem){
 const f=el('div',{className:'rk'}),c=el('div',{className:'cx'}),topo=el('header'),x=el('button',{type:'button',className:'x'},'✕'),corpo=el('div',{className:'corpo'}),grade=el('div',{className:'grade'}),m=el('p',{className:'msg'}),lista=jogos();
 x.setAttribute('aria-label','Fechar');x.onclick=()=>f.remove();f.onclick=e=>{if(e.target===f)f.remove()};
 topo.append(el('strong',null,quem?'Jogar com '+quem.nome:'Chamar a turma'),x);c.append(topo,corpo);f.append(c);document.body.append(f);
 const turma=el('div',{className:'turma'}),dica=el('div',{className:'dica'}),escolhidos=new Map(quem?[[quem.uid,quem]]:[]);
 const pessoas=vivos().filter(g=>g.id!==user.uid&&g.aceita!==false).map(g=>({uid:g.id,nome:g.nome}));if(quem&&!pessoas.some(p=>p.uid===quem.uid))pessoas.unshift(quem);
 const conta=()=>{const n=escolhidos.size;dica.textContent=n?'Toque num jogo: o convite vai para '+(n===1?[...escolhidos.values()][0].nome:n+' pessoas')+'. Você pode jogar outra coisa enquanto espera.':(pessoas.length?'Marque quem chamar e toque num jogo. Sem marcar ninguém, o link vai pelo WhatsApp.':'Ninguém online agora. Toque num jogo para mandar o link pelo WhatsApp.')};
 pessoas.forEach(p=>{const b=el('button',{type:'button'},p.nome);const pinta=()=>{const on=escolhidos.has(p.uid);b.setAttribute('aria-pressed',on);b.textContent=(on?'✔ ':'')+p.nome};
  b.onclick=()=>{escolhidos.has(p.uid)?escolhidos.delete(p.uid):escolhidos.set(p.uid,p);pinta();conta()};pinta();turma.append(b)});
 conta();corpo.append(turma,dica,m,grade);
 if(!quem){const n=el('button',{type:'button',className:'numero'},'🔢 Entrar numa sala pelo número');n.onclick=()=>{f.remove();entrarNumero()};corpo.prepend(n)}
 const capa=new Map([...main.querySelectorAll('li')].filter(li=>li.querySelector('.info')&&li.querySelector('img')).map(li=>[nome(li),li.querySelector('img').src]));
 const comSala=n=>window.SALAO.SALAS.includes(n);
 [...lista.keys()].sort((a,b)=>comSala(b)-comSala(a)||a.localeCompare(b)).forEach(jogo=>{const b=el('button',{type:'button'});
  if(capa.has(jogo))b.append(el('img',{src:capa.get(jogo),alt:'',loading:'lazy'}));b.append(el('span',null,jogo));if(comSala(jogo))b.append(el('small',null,'com sala'));
  b.onclick=()=>{if(!escolhidos.size)return window.open('https://wa.me/?text='+encodeURIComponent('Bora jogar '+jogo+'? '+lista.get(jogo)),'_blank','noopener');
   f.remove();window.SALAO.espera.abre(jogo,[...escolhidos.values()])};
  grade.append(b)});
}
/* entrar direto numa sala: o número é de cada jogo, por isso escolhe o jogo também */
function entrarNumero(){
 const f=el('div',{className:'rk'}),c=el('div',{className:'cx'}),topo=el('header'),x=el('button',{type:'button',className:'x'},'✕'),form=el('form',{className:'corpo pessoa-acoes entra-num'}),sel=el('select'),num=el('input',{maxLength:6,placeholder:'Número da sala',autocomplete:'off',required:true});
 x.setAttribute('aria-label','Fechar');x.onclick=()=>f.remove();f.onclick=e=>{if(e.target===f)f.remove()};sel.setAttribute('aria-label','Jogo');num.setAttribute('aria-label','Número da sala');
 window.SALAO.SALAS.forEach(n=>sel.append(el('option',{value:n},n)));
 form.append(sel,num,el('button',{type:'submit',className:'forte'},'Entrar na sala'));
 form.onsubmit=e=>{e.preventDefault();const v=num.value.trim().toUpperCase();if(!/^[A-Z0-9]{4,6}$/.test(v))return num.focus();window.SALAO.ir(window.SALAO.destino({jogo:sel.value,sala:v}))};
 topo.append(el('strong',null,'Entrar numa sala'),x);c.append(topo,form);f.append(c);document.body.append(f);num.focus();
}
/* ranking: 1 ponto por partida terminada, 3 por vitória */
const agora=()=>firebase.firestore.FieldValue.serverTimestamp();
let enviando=false;
/* o banco recusa somar no mesmo documento duas vezes em menos de 30 s: o recusado fica na fila, os outros jogos seguem,
   e há uma nova tentativa depois desse prazo */
async function descarregar(denovo){
 if(!user||enviando)return;enviando=true;let falta=false;
 if(window.SALAO.tempo)try{await window.SALAO.tempo.envia(db,user.uid,meu())}catch(e){}
 try{let f={};try{f=JSON.parse(localStorage.getItem('salao_fila'))||{}}catch(e){}
  for(const [jogo,x] of Object.entries(f))try{const ref=db.collection('salao_pontos').doc(jogo+'_'+user.uid),d=await ref.get(),a=d.exists?d.data():{partidas:0,vitorias:0};
   const p=Math.min(20,x.p),v=Math.min(p,x.v);
   await ref.set({jogo,uid:user.uid,nome:meu(),partidas:a.partidas+p,vitorias:a.vitorias+v,em:agora()});guardado=null;
   let n={};try{n=JSON.parse(localStorage.getItem('salao_fila'))||{}}catch(e){}
   if(n[jogo]){n[jogo].p-=p;n[jogo].v-=v;if(n[jogo].p<=0)delete n[jogo]}
   try{localStorage.setItem('salao_fila',JSON.stringify(n))}catch(e){}
   if(x.p>p)falta=true}catch(e){falta=true}
 }catch(e){}enviando=false;
 if(falta&&!denovo)setTimeout(()=>descarregar(true),35000);
}
/* o apelido acompanha a conta, em qualquer aparelho */
async function gravaNome(){if(!user)return;try{await db.collection('salao_pontos').doc('perfil_'+user.uid).set({jogo:'perfil',uid:user.uid,nome:meu(),partidas:0,vitorias:0,em:agora()});guardado=null}catch(e){}}
async function buscaNome(){try{const d=await db.collection('salao_pontos').doc('perfil_'+user.uid).get();if(d.exists){try{localStorage.setItem('salao_apelido',d.data().nome)}catch(e){}rotulo();presenca()}}catch(e){}}
/* tempo jogado: documentos "tempo:<jogo>", com os minutos em "partidas" (ver comum.js) */
const COMECO='26/12/2026';
const horas=m=>m<60?m+' min':Math.floor(m/60).toLocaleString('pt-BR')+' h'+(m%60?' '+m%60+' min':'');
const porJogo=l=>{const t=new Map();l.forEach(d=>t.set(d.jogo,(t.get(d.jogo)||0)+d.min));return[...t].sort((a,b)=>b[1]-a[1])};
const nomeJogo=j=>{const li=[...main.querySelectorAll('li')].find(li=>li.querySelector('.info')&&slug(nome(li))===j);return li?nome(li):j};
/* "tempo:@AAMMDD:<jogo>" é o tempo de um dia só: fica fora da leitura geral e é lido por período */
const doDoc=d=>({uid:d.uid,nome:d.nome,min:d.partidas,jogo:d.jogo.slice(d.jogo.startsWith('tempo:@')?14:6)});
const INICIO_PERIODOS='261226';
/* AAMMDD de hoje, da segunda-feira desta semana e do dia 1º deste mês, no fuso de São Paulo */
function inicios(){const p={};new Intl.DateTimeFormat('en-US',{timeZone:'America/Sao_Paulo',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date()).forEach(x=>{p[x.type]=x.value});
 const hoje=new Date(Date.UTC(+p.year,p.month-1,+p.day)),seg=new Date(hoje-(hoje.getUTCDay()+6)%7*864e5),ymd=d=>d.toISOString().slice(2,10).replace(/-/g,'');
 return{hoje:ymd(hoje),semana:ymd(seg),mes:ymd(hoje).slice(0,4)+'01'}}
async function lerPeriodo(periodo){const i=inicios();
 return(await db.collection('salao_pontos').where('jogo','>=','tempo:@'+i[periodo]).where('jogo','<','tempo:@'+i.hoje+';').limit(5000).get()).docs.map(d=>doDoc(d.data()))}
/* a leitura do placar é a mais cara do Salão: vale por 1 minuto entre Ranking e Perfil */
let guardado=null;
function lerPontos(){if(!guardado||Date.now()-guardado.q>60000){const p=buscarPontos();guardado={q:Date.now(),p};p.catch(()=>{guardado=null})}return guardado.p}
async function buscarPontos(){
 const c=db.collection('salao_pontos'),partes=await Promise.all([c.where('jogo','<','tempo:@').limit(2000).get(),c.where('jogo','>=','tempo:A').limit(2000).get()]);
 const tudo=partes.flatMap(p=>p.docs.map(d=>d.data())),eTempo=d=>String(d.jogo).startsWith('tempo:');
 const dados=tudo.filter(d=>!eTempo(d)),tempos=tudo.filter(eTempo).map(doDoc);
 try{(await db.collection('artistas').orderBy('vitorias','desc').limit(50).get()).docs.forEach(d=>{const a=d.data();if(a.partidas)dados.push({jogo:'arte-caos',uid:d.id,nome:a.nome,partidas:a.partidas,vitorias:a.vitorias})})}catch(e){}
 const apelidos={};dados.forEach(d=>{if(d.jogo==='perfil')apelidos[d.uid]=d.nome});
 /* só conta jogo que existe no Salão: documento com nome de jogo inventado não entra no ranking */
 const existe=new Set(['perfil','arte-caos',...[...main.querySelectorAll('li .info b')].map(b=>slug(b.textContent.trim()))]);
 return{dados:dados.filter(d=>existe.has(d.jogo)),apelidos,tempos:tempos.filter(d=>existe.has(d.jogo))}}
/* perfil: foto, frase, posição no geral e o que a pessoa fez em cada jogo */
const perfis=new Map();
const fotoOk=f=>typeof f==='string'&&f.length<=40000&&/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(f);
async function lerPerfis(){try{(await db.collection('salao_perfis').limit(200).get()).docs.forEach(d=>perfis.set(d.id,d.data()));quadro();verChat();verTira()}catch(e){}}
/* corta a foto em quadrado e reduz: vai pequena para o banco */
const encolhe=arq=>new Promise((ok,no)=>{const u=URL.createObjectURL(arq),im=new Image();
 im.onload=()=>{const c=el('canvas',{width:160,height:160}),m=Math.min(im.width,im.height);c.getContext('2d').drawImage(im,(im.width-m)/2,(im.height-m)/2,m,m,0,0,160,160);URL.revokeObjectURL(u);ok(c.toDataURL('image/jpeg',.8))};
 im.onerror=()=>{URL.revokeObjectURL(u);no()};im.src=u});
const soma=l=>l.reduce((a,d)=>({p:a.p+d.partidas,v:a.v+d.vitorias}),{p:0,v:0});
const lugar=(lista,uid)=>{const t=new Map();lista.forEach(d=>{const a=t.get(d.uid)||{uid:d.uid,p:0,v:0};a.p+=d.partidas;a.v+=d.vitorias;t.set(d.uid,a)});
 return[...t.values()].sort((a,b)=>(b.p+2*b.v)-(a.p+2*a.v)||b.v-a.v).findIndex(a=>a.uid===uid)+1};
async function perfil(uid,nomeDe,alvo){
 if(!alvo&&user&&uid===user.uid)return ir('perfil');
 document.querySelectorAll('.rk:not(.pagina)').forEach(o=>o.remove());
 const f=el('div',{className:alvo?'rk pagina':'rk'}),c=el('div',{className:'cx'}),topo=el('header'),x=el('button',{type:'button',className:'x'},'✕'),corpo=el('div',{className:'corpo'}),eu=user&&uid===user.uid;
 x.setAttribute('aria-label','Fechar');x.onclick=()=>f.remove();f.onclick=e=>{if(e.target===f)f.remove()};
 topo.append(el('strong',null,eu?'Meu perfil':'Perfil'));if(!alvo)topo.append(x);c.append(topo,corpo);f.append(c);alvo?alvo.replaceChildren(f):document.body.append(f);
 corpo.append(el('div',{className:'vazio'},'Carregando…'));
 if(!pronto||!user)return;
 await descarregar();
 let dados,apelidos,tempos;try{({dados,apelidos,tempos}=await lerPontos())}catch(e){corpo.textContent='';corpo.append(el('div',{className:'vazio'},'Não deu para abrir o perfil.'));return}
 let pode=true,rabo=null,rec=null;
 try{const d=await db.collection('salao_perfis').doc(uid).get();if(d.exists)perfis.set(uid,d.data())}catch(e){pode=false}
 try{const d=await db.collection('rabo_jogadores').doc(uid).get();if(d.exists)rabo=d.data()}catch(e){}
 try{const d=await db.collection('salao_recordes').doc('maracutaia-tycoon_'+uid).get();if(d.exists)rec=d.data()}catch(e){}
 const p=perfis.get(uid)||{},quem=eu?meu():apelidos[uid]||nomeDe;corpo.textContent='';
 const cabeca=el('div',{className:'cabeca'}),foto=bola(quem,uid),txt=el('div');
 txt.append(el('b',null,quem));if(eu)txt.append(editaNome());if(p.bio)txt.append(el('i',null,p.bio));cabeca.append(foto,txt);corpo.append(cabeca);
 if(eu&&pode){
  const arq=el('input',{type:'file',accept:'image/*',hidden:true}),bio=el('input',{maxLength:80,value:p.bio||'',placeholder:'Sua frase (opcional)'}),m=el('p',{className:'msg'}),form=el('form',{className:'edita'});
  let nova=fotoOk(p.foto)?p.foto:'';
  const trocar=el('button',{type:'button'},'📷 Escolher foto'),tirar=el('button',{type:'button'},'Tirar foto do perfil'),salvar=el('button',{type:'submit',className:'forte'},'Salvar');
  bio.setAttribute('aria-label','Sua frase');trocar.onclick=()=>arq.click();tirar.onclick=()=>{nova='';foto.style.background='#c4a7e8';foto.textContent=(quem[0]||'?').toUpperCase();m.textContent='Toque em Salvar para confirmar.'};
  arq.onchange=async()=>{if(!arq.files[0])return;try{nova=await encolhe(arq.files[0]);foto.textContent='';foto.style.background=`center/cover url("${nova}")`;m.textContent='Toque em Salvar para confirmar.'}catch(e){m.textContent='Não consegui abrir essa imagem.'}};
  form.onsubmit=async e=>{e.preventDefault();salvar.disabled=true;const d={foto:nova,bio:bio.value.trim().slice(0,80)};
   try{await db.collection('salao_perfis').doc(uid).set({...d,em:agora()});perfis.set(uid,d);quadro();verChat();verTira();perfil(uid,quem)}catch(x){salvar.disabled=false;m.textContent='Não salvou. Tente de novo.'}};
  form.append(arq,trocar,tirar,bio,salvar,el('small',null,'Quem entra no Pisca Games vê sua foto e sua frase.'),m);corpo.append(form)}
 const meus=dados.filter(d=>d.uid===uid&&d.jogo!=='perfil'),t=soma(meus),pos=lugar(dados.filter(d=>d.jogo!=='perfil'),uid),numeros=el('div',{className:'numeros'});
 [[pos?pos+'º':'–','no geral'],[t.p+2*t.v,t.p+2*t.v===1?'ponto':'pontos'],[t.p,t.p===1?'partida':'partidas'],[t.v,t.v===1?'vitória':'vitórias']].forEach(([n,r])=>{const d=el('div');d.append(el('b',null,n),el('small',null,r));numeros.append(d)});corpo.append(numeros);
 const meuTempo=tempos.filter(d=>d.uid===uid&&d.min>0),jogados=porJogo(meuTempo),total=jogados.reduce((a,x)=>a+x[1],0);
 corpo.append(el('h4',null,'Tempo de jogo'));
 if(total){const t=el('div',{className:'numeros tempo'});[[horas(total),'no total'],[nomeJogo(jogados[0][0]),'mais jogado · '+horas(jogados[0][1])]].forEach(([n,r])=>{const d=el('div');d.append(el('b',null,n),el('small',null,r));t.append(d)});corpo.append(t)}
 else corpo.append(el('div',{className:'vazio'},'Ainda sem tempo contado.'));
 corpo.append(el('div',{className:'dica'},'Contado desde '+COMECO+'. O que foi jogado antes não aparece.'));
 /* cartão do perfil: só o meu, e só quando já tem o que mostrar */
 if(eu&&(t.p||total)){const comp=el('div',{className:'comp'});numeros.after(comp);
  compartilhar(comp,{jogo:'Pisca Games',tipo:'card',titulo:'Meu perfil',apelido:quem,destaque:pos?pos+'º no geral':'',imagem:fotoOk(p.foto)?p.foto:null,
   linhas:[['Pontos',String(t.p+2*t.v)],['Partidas',String(t.p)],['Vitórias',String(t.v)],...(total?[['Tempo de jogo',horas(total)],['Mais jogado',nomeJogo(jogados[0][0])]]:[])],
   legenda:'Meu perfil no Pisca Games.'},'Compartilhar meu cartão')}
 corpo.append(el('h4',null,'Em cada jogo'));
 const n2=v=>Number(v||0).toLocaleString('pt-BR');let algum=false;
 const minDe=new Map(jogados);
 [...main.querySelectorAll('li')].filter(li=>li.querySelector('.info')).sort((a,b)=>(minDe.get(slug(nome(b)))||0)-(minDe.get(slug(nome(a)))||0)).forEach(li=>{const n=nome(li),j=slug(n),linhas=[],aqui=meus.filter(d=>d.jogo===j),a=soma(aqui);
  if(minDe.get(j))linhas.push('tempo: '+horas(minDe.get(j)));
  if(a.p)linhas.push(lugar(dados.filter(d=>d.jogo===j),uid)+'º lugar · '+plural(a.p,'partida','partidas')+' · '+plural(a.v,'vitória','vitórias'));
  if(j==='rabo-solto'&&rabo&&(rabo.partidas||rabo.total))linhas.push([rabo.maior?'maior porrada: '+n2(rabo.maior):'',rabo.partidas?plural(rabo.partidas,'partida','partidas')+' · '+plural(rabo.vitorias||0,'vitória','vitórias'):'',rabo.total?n2(rabo.total)+' pontos juntados':''].filter(Boolean).join(' · '));
  if(j==='maracutaia-tycoon'&&rec)linhas.push('lucro '+(rec.lucro/100).toLocaleString('pt-BR',{style:'currency',currency:'BRL'})+' · público '+n2(rec.publico)+' · satisfação '+rec.sat+'% · '+plural(rec.noites,'noite','noites'));
  if(!linhas.length)return;algum=true;const l=el('div',{className:'jogo'}),img=li.querySelector('img'),q=el('div');q.append(el('b',null,n),...linhas.map(v=>el('small',null,v)));
  if(img)l.append(el('img',{src:img.src,alt:''}));l.append(q);corpo.append(l)});
 if(!algum)corpo.append(el('div',{className:'vazio'},eu?'Jogue uma partida e seus recordes aparecem aqui.':'Ainda sem partidas registradas.'));
}
document.head.append(el('style',null,`
.toca{cursor:pointer}.rk .cabeca{display:flex;gap:14px;align-items:center;margin:8px 0}.rk .cabeca .av1{width:84px;height:84px;margin:0;font-size:34px;flex:0 0 auto}.rk .cabeca>div:last-child{min-width:0;overflow-wrap:anywhere}.rk .cabeca b{display:block;font-size:22px}.rk .cabeca i{opacity:.8}
.rk .edita{display:flex;flex-wrap:wrap;gap:8px;margin:6px 0 4px}.rk .edita button{min-height:40px;padding:0 14px;border-radius:12px;border:1.5px solid #8886;background:none;color:inherit;font:600 14px system-ui}.rk .edita .forte{background:#ffe14d;border-color:#ffe14d;color:#141021;width:100%;min-height:44px}.rk .edita input:not([type=file]){width:100%;min-height:44px;padding:0 12px;border-radius:12px;border:1.5px solid #8886;background:transparent;color:inherit;font:16px system-ui}.rk .edita small{opacity:.65;font-size:12px}.rk .edita .msg{width:100%;margin:0}
.rk .numeros{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin:12px 0 0}.rk .numeros div{text-align:center;padding:8px 2px;border-radius:12px;background:#8881}.rk .numeros b{display:block;font-size:20px}.rk .numeros small{font-size:11px;opacity:.7}
.rk .jogo{display:flex;gap:10px;align-items:center;margin-top:8px;padding:8px;border-radius:12px;background:#8881}.rk .jogo img{width:72px;aspect-ratio:5/3;object-fit:cover;border-radius:8px;flex:0 0 auto}.rk .jogo>div{min-width:0}.rk .jogo small{display:block;font-size:12px;opacity:.75}`));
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
.rk .turma{display:flex;flex-wrap:wrap;gap:8px;margin:8px 0}.rk .turma button{min-height:44px;padding:0 14px;border-radius:22px;border:1.5px solid #8886;background:none;color:inherit;font:600 14px system-ui;cursor:pointer}.rk .turma button[aria-pressed=true]{background:#ffe14d;border-color:#ffe14d;color:#141021}.rk .chips.periodos{padding-bottom:0;gap:6px}.rk .chips.periodos[hidden]{display:none}.rk .chips.periodos button{flex:1 0 auto;padding:0 8px}.rk .chips.modos{padding-bottom:0}.rk .chips.modos button{flex:1}.rk .numeros.tempo{grid-template-columns:1fr 1fr;margin-top:4px}.rk .numeros.tempo b{overflow-wrap:anywhere;font-size:18px}
.rk .comp{display:flex;justify-content:center}.rk h4{margin:16px 0 4px;font-size:15px}.rk .dica{margin-top:14px;text-align:center;opacity:.65;font-size:12px}.rk .vazio{text-align:center;padding:26px 8px;opacity:.8}`));
document.head.append(el('style',null,`
.conta button,.online button,.chat button,.rk button,.av button{touch-action:manipulation}
.conta>button{margin:4px 3px;border-radius:12px!important;min-height:44px}
.conta .online{border-radius:16px!important;border-width:1.5px!important;box-shadow:0 6px 0 #00a99d55!important}
.online .pessoa{justify-content:flex-start!important;gap:10px!important;margin-top:10px!important}.online .quem{flex:1;min-width:0}.online .quem b,.online .quem i{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.online .quem i{font-style:normal;font-size:13px;color:var(--suave,#aaa)}
.online .av1,.chat .av1{width:36px;height:36px;flex:0 0 auto;border-radius:50%;display:flex;align-items:center;justify-content:center;font:800 16px system-ui;color:#141021}.online em{font-size:12px;color:var(--suave,#aaa)}
.conta .online .pessoa button{border-radius:20px!important;padding:0 14px;min-height:38px}.conta .online .pessoa button.entra{background:#3df5a6!important;color:#0d2318!important}
.abas{position:fixed;left:10px;right:10px;bottom:calc(8px + env(safe-area-inset-bottom));z-index:9000;max-width:440px;margin:0 auto;display:flex;gap:4px;padding:6px;border-radius:24px;border:2px solid var(--borda,#4a456e);background:var(--cartao,#1c1933);box-shadow:0 10px 28px #0007}.abas[hidden]{display:none}
.abas button{position:relative;flex:1;min-width:0;min-height:52px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;border:0;border-radius:18px;background:none;color:var(--tinta,#fff);font-family:system-ui,sans-serif;cursor:pointer;touch-action:manipulation}.abas button[hidden]{display:none}
.abas span{font-size:22px;line-height:1.1}.abas small{font-size:11px;font-weight:700;opacity:.7}.abas button[aria-current]{background:linear-gradient(135deg,#ffe14d,#ff9ed0);color:#141021}.abas button[aria-current] small{opacity:1}
.abas i{position:absolute;top:6px;left:calc(50% + 9px);width:11px;height:11px;border-radius:50%;background:#ff5da2}.abas i[hidden]{display:none}
body.com-abas{padding-bottom:calc(92px + env(safe-area-inset-bottom))}body.com-abas .av{bottom:calc(90px + env(safe-area-inset-bottom))}
main[data-aba=jogos]>.chat,main[data-aba=jogos]>.pg,main[data-aba=chat]>:not(.chat):not(.topo),main[data-aba=ranking]>:not(.pg-ranking):not(.topo),main[data-aba=perfil]>:not(.pg-perfil):not(.topo){display:none!important}
main[data-aba=chat] .chat .msgs{height:calc(100vh - 300px);height:calc(100dvh - 300px);min-height:240px}
.pg{max-width:460px;margin:8px auto 0;text-align:left}.rk.pagina{position:static;display:block;background:none}.rk.pagina .cx{max-width:none;max-height:none;border-bottom:2px solid var(--borda,#35d9ff);border-radius:18px}.rk.pagina .corpo{overflow:visible;padding-bottom:18px}
.acoes{display:flex;flex-wrap:wrap;justify-content:center;gap:8px}
.chat{max-width:420px;margin:14px auto;padding:12px;text-align:left;background:var(--cartao,#1c1933);color:var(--tinta,#fff);border:1.5px solid var(--borda,#4a456e);border-radius:16px;box-shadow:0 6px 0 #ff5da255;font:15px/1.4 system-ui,sans-serif}
.chat[hidden]{display:none}.chat strong{display:block}.chat .msgs{height:230px;overflow-y:auto;overscroll-behavior:contain;margin:8px 0;padding-right:2px}
.chat .msg{display:flex;gap:8px;align-items:flex-end;margin-top:8px}.chat .msg .av1{width:28px;height:28px;font-size:13px}.chat .msg>div{max-width:80%;min-width:0;padding:6px 10px;border-radius:14px 14px 14px 4px;background:#8882;overflow-wrap:anywhere}.chat .msg b{display:block;font-size:11px;opacity:.65}
.chat .msg.eu{justify-content:flex-end;flex-direction:row-reverse;justify-content:flex-start}.chat .msg.eu>div{background:#00a99d33;border-radius:14px 14px 4px 14px}.chat .vazio{text-align:center;opacity:.65;padding:70px 10px}
main .chat button.apaga{background:none;border:0!important;box-shadow:none;color:inherit;opacity:.45;min-height:32px;width:32px;padding:0;margin:0}
.chat form{display:flex;gap:8px}.chat input{flex:1;min-width:0;min-height:44px;padding:0 14px;border-radius:22px;border:1.5px solid var(--borda,#4a456e);background:transparent;color:inherit;font:16px system-ui}
main .chat form button{border-radius:22px!important;background:#ffe14d;color:#141021;border:0;box-shadow:none;padding:0 16px;margin:0;min-height:44px}
.rk .grade{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:10px}.rk .grade button{padding:0 0 6px;border:1.5px solid #8886;border-radius:12px;overflow:hidden;background:#8881;color:inherit;font:600 12px/1.25 system-ui;cursor:pointer}
.rk .grade img{display:block;width:100%;aspect-ratio:5/3;object-fit:cover;margin-bottom:5px}.rk .grade span{display:block;padding:0 4px}.rk .grade small{display:block;font-size:10px;font-weight:400;color:var(--verde-txt,#4fd8cb)}.rk .grade button:disabled{opacity:.5}.rk .msg{text-align:center;margin:8px 0 0}
.av{border-radius:16px!important;border:2px solid #35d9ff!important;background:#1c1933!important;color:#fff!important;font:700 15px/1.4 system-ui,sans-serif;box-shadow:0 10px 30px #0008}.av button,.av a{border-radius:12px!important;font:700 15px system-ui!important}`));
document.head.append(el('style',null,`
html.sem-rede .faixa{display:none}
.conta small[hidden]{display:none}
.faixa{max-width:460px;margin:8px auto;text-align:left;font:13px/1.3 system-ui,sans-serif;color:var(--tinta,#fff)}.faixa strong{display:block;font-size:12px;opacity:.75}
.faixa .fila{display:flex;gap:4px;overflow-x:auto;padding:4px 0;scrollbar-width:none}
.faixa button.gente,.conta .faixa button.gente{flex:0 0 58px;display:flex;flex-direction:column;align-items:center;gap:3px;margin:0;padding:2px 0;min-height:58px;background:none!important;border:0!important;box-shadow:none!important;color:inherit!important;font:12px system-ui;cursor:pointer;touch-action:manipulation}
.gente .ft{position:relative;width:40px;height:40px;border-radius:50%;display:flex;align-items:center;justify-content:center}.gente .av1{width:40px;height:40px;border-radius:50%;display:flex;align-items:center;justify-content:center;font:800 17px system-ui;color:#141021}
.gente .ft i{position:absolute;right:0;bottom:0;width:11px;height:11px;border-radius:50%;background:#3df5a6;border:2px solid var(--papel,#121022)}.gente.sala .ft{box-shadow:0 0 0 2px #3df5a6}
.gente.mais .ft{border:2px dashed var(--borda,#4a456e);font-size:22px}.gente small{display:block;max-width:58px;margin:0!important;color:inherit!important;font-size:12px!important;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.pessoa-acoes{display:flex;flex-direction:column;gap:8px;padding-bottom:18px}.pessoa-acoes button{min-height:48px;border-radius:12px;border:1.5px solid #8886;background:none;color:inherit;font:700 15px system-ui;cursor:pointer}.pessoa-acoes button.forte{background:#ffe14d;border-color:#ffe14d;color:#141021}
.acoes .aceita{flex:0 0 100%;display:flex;align-items:center;justify-content:center;gap:8px;min-height:44px;cursor:pointer}.acoes .aceita input{width:22px;height:22px;accent-color:#00a99d}
main .tabs{display:flex;overflow-x:auto;gap:6px;margin:8px 0;scrollbar-width:none}main .tabs button{flex:0 0 auto;min-height:40px;padding:0 14px;white-space:nowrap}
main[data-aba=chat] .chat{display:flex;flex-direction:column;box-sizing:border-box;height:calc(100vh - 180px);height:calc(100dvh - 180px);min-height:420px;margin-bottom:0}
main[data-aba=chat] .chat[hidden]{display:none}main[data-aba=chat] .chat .msgs{flex:1;height:auto;min-height:120px}
.chat .faixa{margin:6px 0 0;flex:0 0 auto}.chat .faixa strong{display:none}.chat .gente .ft i{border-color:var(--cartao,#1c1933)}
.chat .pedidos{flex:0 1 auto;max-height:40%;overflow-y:auto}.chat .pedidos .av{position:static;margin:6px 0 0}
.chat mark{background:#35d9ff33;color:inherit;border-radius:4px;padding:0 2px;font-weight:700}.chat mark.mim{background:#ffe14d;color:#141021}.chat .msg.marcou>div{outline:2px solid #ffe14d}
.chat .sugere{display:flex;gap:6px;overflow-x:auto;margin-bottom:6px;flex:0 0 auto}.chat .sugere[hidden]{display:none}
main .chat .sugere button{flex:0 0 auto;min-height:40px;margin:0;padding:0 12px;border-radius:20px;border:1.5px solid var(--borda,#4a456e);background:none;color:inherit;box-shadow:none;font:700 14px system-ui}
main .chat form button.chama{flex:0 0 44px;padding:0;background:none;border:1.5px solid var(--borda,#4a456e)!important;font-size:19px}
.abas i.arroba{width:18px;height:18px;top:4px;font:800 12px/18px system-ui;font-style:normal;text-align:center;color:#fff}`));
document.head.append(el('style',null,`
.rk .nome{display:flex;gap:6px;margin:4px 0}.rk .nome button{flex:0 0 auto;white-space:nowrap;min-height:40px;padding:0 12px;border-radius:12px;border:1.5px solid #8886;background:none;color:inherit;font:600 14px system-ui;cursor:pointer}
.rk .nome button.forte{background:#ffe14d;border-color:#ffe14d;color:#141021}.rk .nome input{width:100%;min-width:0;min-height:40px;padding:0 10px;border-radius:12px;border:1.5px solid #8886;background:transparent;color:inherit;font:16px system-ui}`));
document.head.append(el('style',null,`
.espera .num{display:block;font-size:26px;letter-spacing:3px;margin-top:6px}.espera small{display:block;font-weight:400;opacity:.8;margin-top:6px}
.entra-num select,.entra-num input{min-height:48px;border-radius:12px;border:1.5px solid #8886;background:var(--cartao,#1c1933);color:inherit;font:16px system-ui;padding:0 12px}
.rk .numero{width:100%;min-height:44px;margin-bottom:8px;border-radius:12px;border:1.5px solid #8886;background:none;color:inherit;font:700 15px system-ui;cursor:pointer}`));
const CORES=['#f2cb58','#c4a7e8','#efe0bd','#e8a46a','#dca0d2','#a6d6a2'];
function bola(nome,uid){const e=el('div',{className:'av1'},([...(nome||'?').trim()][0]||'?').toUpperCase());let n=0;for(const c of String(uid))n=(n*31+c.charCodeAt(0))%997;e.style.background=CORES[n%CORES.length];
 const p=perfis.get(uid);if(p&&fotoOk(p.foto)){e.textContent='';e.style.background=`center/cover url("${p.foto}")`}
 return e}
function abre(e,uid,nome){e.classList.add('toca');e.tabIndex=0;e.setAttribute('role','button');e.setAttribute('aria-label','Ver o perfil de '+nome);
 e.onclick=()=>perfil(uid,nome);e.onkeydown=k=>{if(k.key==='Enter'||k.key===' '){k.preventDefault();perfil(uid,nome)}};return e}
function linha(i,a,valor,detalhe){const souEu=user&&a.uid===user.uid,l=el('div',{className:'linha'+(souEu?' eu':'')}),q=el('div',{className:'q'});
 q.append(el('b',null,a.nome+(souEu?' (você)':'')));if(detalhe)q.append(el('small',null,detalhe));
 l.append(el('span',{className:'n'},i+1),bola(a.nome,a.uid),q,el('span',{className:'t'},valor));return abre(l,a.uid,a.nome)}
const plural=(n,um,muitos)=>n+' '+(n===1?um:muitos);
/* compartilhar (compartilhar.js): só com dados reais da tela; sem o script, o ranking segue igual */
const compartilhar=(alvo,dados,texto)=>window.PiscaShare&&window.PiscaShare.botao(alvo,dados,{texto});
const noCartao=(todos,nomeDe,valor)=>{const um=(a,i)=>({pos:i+1,nome:nomeDe(a),valor:valor(a),eu:!!user&&a.uid===user.uid}),l=todos.slice(0,10).map(um),i=user?todos.findIndex(a=>a.uid===user.uid):-1;if(i>=10)l[9]=um(todos[i],i);return l};
const cartaoRanking=(jogo,titulo,ranking)=>({jogo:jogo?nomeJogo(jogo):'Pisca Games',tipo:'ranking',titulo,ranking,legenda:'Ranking '+(jogo?'de '+nomeJogo(jogo):'geral do Pisca Games')+': '+titulo.toLowerCase()+'.'});
async function ranking(alvo){
 const f=el('div',{className:'rk pagina'}),c=el('div',{className:'cx'}),topo=el('header'),x=el('button',{type:'button',className:'x'},'✕'),chips=el('div',{className:'chips'}),corpo=el('div',{className:'corpo'});
 topo.append(el('strong',null,'Ranking'));c.append(topo,chips,corpo);f.append(c);alvo.replaceChildren(f);
 const diz=t=>{corpo.textContent='';corpo.append(el('div',{className:'vazio'},t))};
 if(!pronto)return diz('Ainda carregando. Feche e toque de novo.');
 diz('Carregando…');await descarregar();
 let dados,apelidos,tempos;
 try{({dados,apelidos,tempos}=await lerPontos())}catch(e){return diz('Não deu para ler o ranking.')}
 let escolha='',modo='tempo',periodo='sempre';
 const lidos={};
 /* ranking de tempo jogado: geral ou de um jogo */
 const nota=()=>el('div',{className:'dica'},(periodo==='sempre'?'Contagem desde '+COMECO+'. ':inicios()[periodo]<=INICIO_PERIODOS?'Hoje, Semana e Mês começaram a ser contados em '+COMECO+'. O tempo anterior aparece só em Desde sempre. ':periodo==='semana'?'Semana de segunda a domingo. ':'')+'Só vale o tempo com o jogo na tela e você mexendo.');
 const mostraTempo=()=>{const lista=periodo==='sempre'?tempos:lidos[periodo];
  if(!lista){const p=periodo;diz('Carregando…');return void lerPeriodo(p).then(l=>{lidos[p]=l;if(modo==='tempo'&&periodo===p)mostraTempo()}).catch(()=>{if(modo==='tempo'&&periodo===p)diz('Não deu para ler o ranking.')})}
  const t=new Map();lista.forEach(d=>{if(!d.min||escolha&&d.jogo!==escolha)return;const a=t.get(d.uid)||{uid:d.uid,nome:apelidos[d.uid]||d.nome,min:0,l:[]};a.min+=d.min;a.l.push(d);t.set(d.uid,a)});
  const todos=[...t.values()].sort((a,b)=>b.min-a.min),o=todos.slice(0,30);
  if(!o.length){diz(periodo==='sempre'?'Ainda não há tempo contado aqui. A contagem começou agora: jogue e apareça.':'Ainda não há tempo contado neste período. Jogue e apareça.');return corpo.append(nota())}
  corpo.textContent='';const det=a=>escolha?'':'mais jogado: '+nomeJogo(porJogo(a.l)[0][0]),podio=el('div',{className:'podio'});
  const comp=el('div',{className:'comp'});corpo.append(comp);compartilhar(comp,cartaoRanking(escolha,'Horas jogadas'+{hoje:' hoje',semana:' na semana',mes:' no mês',sempre:''}[periodo],noCartao(todos,a=>a.nome,a=>horas(a.min))),'Compartilhar ranking');
  [1,0,2].forEach(i=>{const a=o[i],d=el('div',{className:'lugar p'+(i+1)+(a&&user&&a.uid===user.uid?' eu':'')});
   if(a){d.append(bola(a.nome,a.uid),el('b',null,a.nome),el('small',null,horas(a.min)),el('small',null,escolha?'':nomeJogo(porJogo(a.l)[0][0])),el('div',{className:'degrau'},['🥇','🥈','🥉'][i]));abre(d,a.uid,a.nome)}podio.append(d)});
  corpo.append(podio);o.slice(3).forEach((a,i)=>corpo.append(linha(i+3,a,horas(a.min),det(a))));
  const eu=user?todos.findIndex(a=>a.uid===user.uid):-1;if(eu>=30)corpo.append(linha(eu,todos[eu],horas(todos[eu].min),det(todos[eu])));
  if(!escolha){corpo.append(el('h4',null,'Jogos mais jogados da turma'));porJogo(lista.filter(d=>d.min)).slice(0,10).forEach(([j,m],i)=>{const l=el('div',{className:'linha'}),q=el('div',{className:'q'});q.append(el('b',null,nomeJogo(j)));l.append(el('span',{className:'n'},i+1),q,el('span',{className:'t'},horas(m)));corpo.append(l)})}
  corpo.append(nota())};
 /* Maracutaia Tycoon usa recordes em vez de pontos */
 const recordes=async()=>{diz('Carregando…');let l;
  try{l=(await db.collection('salao_recordes').orderBy('em','desc').limit(200).get()).docs.map(d=>d.data()).filter(d=>d.jogo==='maracutaia-tycoon')}catch(e){if(modo==='pontos'&&escolha==='maracutaia-tycoon')diz('O ranking de recordes ainda não está ligado.');return}
  if(modo!=='pontos'||escolha!=='maracutaia-tycoon')return;corpo.textContent='';
  [['lucro','💰 Maior lucro numa noite',v=>(v/100).toLocaleString('pt-BR',{style:'currency',currency:'BRL'})],['publico','👥 Maior público',v=>v+' pessoas'],['sat','😊 Melhor satisfação',v=>v+'%'],['noites','🌙 Casa mais antiga',v=>v+' noites']].forEach(([k,t,fmt])=>{
   corpo.append(el('h4',null,t));const o=l.filter(d=>d[k]>0).sort((a,b)=>b[k]-a[k]).slice(0,10);
   o.forEach((d,i)=>corpo.append(linha(i,{uid:d.uid,nome:apelidos[d.uid]||d.nome},fmt(d[k]))));
   if(o.length){const comp=el('div',{className:'comp'}),titulo=t.replace(/^\S+\s/,'');corpo.append(comp);compartilhar(comp,cartaoRanking('maracutaia-tycoon',titulo,noCartao(l.filter(d=>d[k]>0).sort((a,b)=>b[k]-a[k]),d=>apelidos[d.uid]||d.nome,d=>fmt(d[k]))),'Compartilhar este ranking')}
   if(!o.length)corpo.append(el('div',{className:'dica'},'Ninguém ainda.'))})};
 const mostra=()=>{const t=new Map();dados.forEach(d=>{if(d.jogo==='perfil'||escolha&&d.jogo!==escolha)return;
   const a=t.get(d.uid)||{uid:d.uid,nome:apelidos[d.uid]||d.nome,p:0,v:0};a.p+=d.partidas;a.v+=d.vitorias;t.set(d.uid,a)});
  const todos=[...t.values()].map(a=>({...a,pts:a.p+2*a.v})).sort((a,b)=>b.pts-a.pts||b.v-a.v),o=todos.slice(0,30);
  if(!o.length)return diz('Ninguém pontuou aqui ainda. Que tal ser a primeira pessoa?');
  corpo.textContent='';const podio=el('div',{className:'podio'}),det=a=>plural(a.p,'partida','partidas')+' · '+plural(a.v,'vitória','vitórias');
  const comp=el('div',{className:'comp'});corpo.append(comp);compartilhar(comp,cartaoRanking(escolha,'Pontos',noCartao(todos,a=>a.nome,a=>plural(a.pts,'pt','pts'))),'Compartilhar ranking');
  [1,0,2].forEach(i=>{const a=o[i],d=el('div',{className:'lugar p'+(i+1)+(a&&user&&a.uid===user.uid?' eu':'')});
   if(a){d.append(bola(a.nome,a.uid),el('b',null,a.nome),el('small',null,plural(a.pts,'ponto','pontos')),el('small',null,plural(a.v,'vitória','vitórias')),el('div',{className:'degrau'},['🥇','🥈','🥉'][i]));abre(d,a.uid,a.nome)}podio.append(d)});
  corpo.append(podio);o.slice(3).forEach((a,i)=>corpo.append(linha(i+3,a,plural(a.pts,'pt','pts'),det(a))));
  const meuLugar=user?todos.findIndex(a=>a.uid===user.uid):-1;if(meuLugar>=30)corpo.append(linha(meuLugar,todos[meuLugar],plural(todos[meuLugar].pts,'pt','pts'),det(todos[meuLugar])));
  corpo.append(el('div',{className:'dica'},'Cada partida vale 1 ponto. Vitória vale 3.'))};
 const nomes=[...new Set([...main.querySelectorAll('li .info b')].map(b=>b.textContent.trim()))].sort((a,b)=>a.localeCompare(b));
 /* primeiro os jogos que já têm pontos */
 const tem=new Set([...dados,...tempos].map(d=>d.jogo));nomes.sort((a,b)=>tem.has(slug(b))-tem.has(slug(a)));
 [['','Geral'],...nomes.map(n=>[slug(n),n])].forEach(([v,t])=>{const b=el('button',{type:'button'},t);b.setAttribute('aria-pressed',v==='');
  b.onclick=()=>{escolha=v;chips.querySelectorAll('button').forEach(o=>o.setAttribute('aria-pressed',o===b));desenha()};chips.append(b)});
 const desenha=()=>{corpo.scrollTop=0;periodos.hidden=modo!=='tempo';modo==='tempo'?mostraTempo():escolha==='maracutaia-tycoon'?recordes():mostra()};
 const modos=el('div',{className:'chips modos'});[['tempo','Horas jogadas'],['pontos','Pontos']].forEach(([v,t])=>{const b=el('button',{type:'button'},t);b.setAttribute('aria-pressed',v===modo);
  b.onclick=()=>{modo=v;modos.querySelectorAll('button').forEach(o=>o.setAttribute('aria-pressed',o===b));desenha()};modos.append(b)});
 const periodos=el('div',{className:'chips periodos'});periodos.setAttribute('aria-label','Período');[['hoje','Hoje'],['semana','Semana'],['mes','Mês'],['sempre','Desde sempre']].forEach(([v,t])=>{const b=el('button',{type:'button'},t);b.setAttribute('aria-pressed',v===periodo);
  b.onclick=()=>{periodo=v;periodos.querySelectorAll('button').forEach(o=>o.setAttribute('aria-pressed',o===b));desenha()};periodos.append(b)});
 chips.before(modos,periodos);
 desenha();
}
/* chat geral do Salão: as 60 últimas mensagens; some se a regra do banco ainda não estiver ligada */
const chat=el('section',{className:'chat',hidden:true}),msgs=el('div',{className:'msgs'}),escreve=el('form'),texto=el('input',{maxLength:200,placeholder:'Escreva para a turma…',autocomplete:'off',enterKeyHint:'send'}),erro=el('small',{hidden:true});
texto.setAttribute('aria-label','Mensagem para o chat geral');msgs.setAttribute('aria-live','polite');
escreve.append(texto,el('button',{type:'submit'},'Enviar'));const pedidos=el('div',{className:'pedidos'}),sugere=el('div',{className:'sugere',hidden:true}),chama=el('button',{type:'button',className:'chama'},'👥');
chama.setAttribute('aria-label','Convidar para jogar');chama.onclick=()=>convidar();escreve.prepend(chama);
chat.append(el('strong',null,'Chat geral'),onlineChat,pedidos,msgs,sugere,escreve,erro);
/* menções: @Nome no próprio texto, sem nada novo no banco */
let falaram=[];
const semAcento=t=>t.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const nomes=()=>[...new Set([...(user?vivos().filter(g=>g.id!==user.uid).map(g=>g.nome):[]),...falaram])].filter(Boolean);
const regraDe=lista=>lista.length?new RegExp('@('+[...lista].sort((a,b)=>b.length-a.length).map(n=>n.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|')+')(?![\\p{L}\\p{N}])','giu'):null;
const marcou=t=>!!user&&!!regraDe([meu()]).test(t);
function comMencoes(t){const s=el('span'),r=regraDe([...new Set([...nomes(),meu()])]);let i=0;
 if(r)for(const m of t.matchAll(r)){s.append(t.slice(i,m.index),el('mark',{className:semAcento(m[1])===semAcento(meu())?'mim':''},m[0]));i=m.index+m[0].length}
 s.append(t.slice(i));return s}
function sugerir(){const ate=texto.value.slice(0,texto.selectionStart),m=ate.match(/(^|\s)@([^@]{0,12})$/);sugere.textContent='';
 const l=m?nomes().filter(n=>n!==meu()&&semAcento(n).startsWith(semAcento(m[2]))).slice(0,6):[];sugere.hidden=!l.length;
 l.forEach(n=>{const b=el('button',{type:'button'},'@'+n);b.onpointerdown=e=>e.preventDefault();
  b.onclick=()=>{const ini=ate.slice(0,ate.length-m[2].length-1),novoTexto=ini+'@'+n+' ';texto.value=(novoTexto+texto.value.slice(ate.length)).slice(0,200);texto.focus();texto.setSelectionRange(novoTexto.length,novoTexto.length);sugere.hidden=true};sugere.append(b)})}
texto.addEventListener('input',sugerir);
/* menu de baixo: Jogos, Chat e Ranking (o Perfil abre pelo círculo do topo) */
const abas=el('nav',{className:'abas',hidden:true}),botoes={},novo=el('i',{hidden:true});
abas.setAttribute('aria-label','Menu do Pisca Games');
[['jogos','<path d="M6 12h5m-2.5-2.5v5M16 10h.01M19 13h.01"/><path d="M6 6h12a4 4 0 0 1 3.9 3.2l1.1 6a3 3 0 0 1-5 2.7L15.5 15h-7L6 17.9a3 3 0 0 1-5-2.7l1.1-6A4 4 0 0 1 6 6z"/>','Jogos'],['chat','<path d="M20 11.5a8 8 0 0 1-8 8 9 9 0 0 1-3.5-.7L4 20l1.2-4A8 8 0 1 1 20 11.5z"/>','Chat'],['ranking','<path d="M6 3h12v6a6 6 0 0 1-12 0V3zM6 5H3v3c0 3 2 4 4 4M18 5h3v3c0 3-2 4-4 4M12 15v5M8 21h8"/>','Ranking']].forEach(([k,i,t])=>{const b=el('button',{type:'button'});const s=el('span');s.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24">'+i+'</svg>';b.append(s,el('small',null,t));b.onclick=()=>ir(k);botoes[k]=b;abas.append(b)});
botoes.chat.append(novo);botoes.chat.hidden=true;document.body.append(abas);
const pgRanking=el('section',{className:'pg pg-ranking'}),pgPerfil=el('section',{className:'pg pg-perfil'}),miolo=el('div'),acoes=el('div',{className:'conta acoes'});
pgPerfil.append(miolo,acoes);main.querySelector('header').after(chat,pgRanking,pgPerfil);
let atual='jogos',naTela=0,visto=0,avisos=[];try{visto=+localStorage.getItem('salao_chat_visto')||0}catch(e){}
function leu(){visto=Math.max(visto,naTela);try{localStorage.setItem('salao_chat_visto',visto)}catch(e){}novo.hidden=true}
function aviso_aba(arroba){novo.hidden=false;if(arroba){novo.textContent='@';novo.className='arroba'}else if(novo.className!=='arroba')novo.textContent=''}
/* convites: na aba Chat ficam dentro dela; nas outras, flutuando */
function acomoda(){avisos.forEach(a=>atual==='chat'&&!chat.hidden?pedidos.append(a):document.body.append(a))}
function ir(k){if(k!=='jogos'&&!user)k='jogos';atual=k;main.dataset.aba=k;Object.entries(botoes).forEach(([n,b])=>n===k?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'));
 k==='perfil'?bolinha.setAttribute('aria-current','page'):bolinha.removeAttribute('aria-current');
 document.querySelectorAll('.rk:not(.pagina),.nf').forEach(o=>o.remove());scrollTo(0,0);
 acomoda();
 if(k==='chat'){leu();novo.textContent='';novo.className='';msgs.scrollTop=msgs.scrollHeight}
 if(k==='ranking')ranking(pgRanking);if(k==='perfil')perfil(user.uid,meu(),miolo)}
ir('jogos');
let ouveChat=null,ultima=0;
escreve.onsubmit=async e=>{e.preventDefault();sugere.hidden=true;const t=texto.value.trim().slice(0,200);if(!t||!user||Date.now()-ultima<1500)return;ultima=Date.now();erro.hidden=true;texto.value='';
 try{await db.collection('salao_chat').add({uid:user.uid,nome:meu(),texto:t,em:firebase.firestore.FieldValue.serverTimestamp()})}catch(x){texto.value=t;erro.textContent='Não enviou. Tente de novo.';erro.hidden=false}};
function verChat(){if(ouveChat){ouveChat();ouveChat=null}chat.hidden=botoes.chat.hidden=true;msgs.textContent='';if(!user)return;
 ouveChat=db.collection('salao_chat').orderBy('em','desc').limit(60).onSnapshot(s=>{
  const noFim=msgs.scrollHeight-msgs.scrollTop-msgs.clientHeight<60;chat.hidden=botoes.chat.hidden=false;msgs.textContent='';
  const lidas=s.docs.map(d=>({id:d.id,...d.data()})).reverse();falaram=[...new Set(lidas.filter(m=>m.uid!==user.uid).map(m=>m.nome))];
  lidas.forEach(m=>{const eu=m.uid===user.uid,l=el('div',{className:'msg'+(eu?' eu':'')+(!eu&&marcou(m.texto)?' marcou':'')}),b=el('div');
   const q=m.em&&m.em.toDate?m.em.toDate():new Date();b.append(el('b',null,(eu?'Você':m.nome)+' · '+q.toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})),comMencoes(m.texto));
   if(!eu)l.append(abre(bola(m.nome,m.uid),m.uid,m.nome));l.append(b);
   if(eu){const x=el('button',{type:'button',className:'apaga'},'✕');x.setAttribute('aria-label','Apagar minha mensagem');x.onclick=()=>db.collection('salao_chat').doc(m.id).delete().catch(()=>{});l.append(x)}
   msgs.append(l)});
  if(!s.docs.length)msgs.append(el('div',{className:'vazio'},'Ninguém falou nada ainda. Puxe o assunto!'));
  if(noFim)msgs.scrollTop=msgs.scrollHeight;
  /* aba Chat marcada quando chega mensagem de outra pessoa; com @ quando marcaram você */
  const hora=m=>m.em&&m.em.toMillis?m.em.toMillis():Date.now();naTela=lidas.length?Math.max(...lidas.map(hora)):0;
  const novas=lidas.filter(m=>m.uid!==user.uid&&hora(m)>visto),arroba=novas.some(m=>marcou(m.texto));
  if(atual==='chat')leu();else if(arroba||visto&&novas.length)aviso_aba(arroba);else if(!visto)leu();
  acomoda()},()=>{chat.hidden=botoes.chat.hidden=true;if(atual==='chat')ir('jogos')});
}
addEventListener('storage',e=>{if(e.key==='salao_fila')descarregar()});
document.addEventListener('visibilitychange',()=>{if(!document.hidden){descarregar();presenca()}});
let parar=null;
function cartao(texto,url,rotuloIr,botoes=[],semFechar=false,aoFechar){
 const a=el('div',{className:'av'});a.append(el('div',null,texto),...botoes);
 if(url){const ir=el('a',{href:url},rotuloIr);ir.onclick=e=>{e.preventDefault();Promise.resolve(aoFechar&&aoFechar()).then(()=>location.href=url)};a.append(ir)}
 if(!semFechar){const x=el('button',{type:'button'},url?'Fechar':'Ok');x.onclick=()=>{a.remove();aoFechar&&aoFechar()};a.append(x)}
 document.body.append(a);return a}
function ouvir(){
 if(parar){parar();parar=null}avisos.forEach(a=>a.remove());avisos=[];window.SALAO.espera.pinta();if(!user)return;
 parar=db.collection('salao_convites').where('para','==',user.uid).onSnapshot(s=>{
  avisos.forEach(a=>a.remove());avisos=[];const lista=jogos();
  setTimeout(()=>{acomoda();if(atual!=='chat'&&avisos.length)aviso_aba()});
  s.docs.forEach(d=>{const v=d.data(),quando=v.em&&v.em.toDate?v.em.toDate().getTime():Date.now();
   const x=window.SALAO.ler(v.jogo),url=window.SALAO.SALAS.includes(x.jogo)?window.SALAO.destino({jogo:x.jogo,sala:''}):lista.get(x.jogo);
   if(!url||Date.now()-quando>900000||(!x.tipo||x.tipo==='novo'||x.tipo==='pede')&&!aceita())return;
   const apaga=()=>db.collection('salao_convites').doc(d.id).delete().catch(()=>{});
   if(x.tipo==='vou'){window.SALAO.vou(v.de,x,manda,apaga);return}
   if(x.tipo==='fim'){window.SALAO.cancelou(v);apaga();return}
   if(x.tipo==='sim'){if(window.SALAO.pedido(v.de)){window.SALAO.esquece();esperando='';window.SALAO.tela('Entrando em '+x.jogo+'…');apaga().then(()=>window.SALAO.ir(url.split('?')[0]+(x.sala?'?entrar='+x.sala:'')))}return}
   if(x.tipo==='pede'){/* estou numa sala em outra aba: dá para liberar daqui */
    let m=null;try{m=JSON.parse(localStorage.getItem('salao_sala'))}catch(e){}if(!m||m.jogo!==x.jogo||Date.now()-m.em>600000)return;
    window.SALAO.convite(d.id,v);const ok=el('button',{type:'button',className:'sim'},'✔ Deixar entrar'),agoraNao=el('button',{type:'button'},'Agora não');
    const responde=t=>{ok.disabled=agoraNao.disabled=true;apaga().then(()=>manda(v.de,t)).catch(()=>{})};
    ok.onclick=()=>responde('sim:'+x.jogo+'#'+m.sala);agoraNao.onclick=()=>responde('nao:'+x.jogo);
    avisos.push(cartao(window.SALAO.frase(v),null,null,[ok,agoraNao],true));return}
   if(x.nao&&esperando===v.de){esperando='';quadro()}
   if(x.nao)window.SALAO.espera.nao(v.de);
   window.SALAO.convite&&window.SALAO.convite(d.id,v);
   const fim=()=>db.collection('salao_convites').doc(d.id).delete().catch(()=>{});
   if(x.nao){avisos.push(cartao(window.SALAO.frase(v),null,null,[],false,fim));return}
   const sim=el('button',{type:'button',className:'sim'},'▶ Aceitar e entrar'),nao=el('button',{type:'button'},'✖ Recusar');
   sim.onclick=()=>{sim.disabled=nao.disabled=true;a.remove();
    let ir=url.split('?')[0].split('#')[0]+(x.sala?'?entrar='+x.sala:'');if(/onrender\.com/.test(ir))ir+='#jogador='+encodeURIComponent(meu());
    if(x.tipo!=='novo'){window.SALAO.tela('Entrando em '+x.jogo+'…');return void fim().then(()=>window.SALAO.ir(ir))}
    /* vai direto para o jogo; quem convidou abre a sala como dono */
    window.SALAO.aceito(v,x,manda,fim,ir)};
   nao.onclick=async()=>{sim.disabled=nao.disabled=true;
    try{await db.collection('salao_convites').doc(v.de+'_'+user.uid).set({de:user.uid,para:v.de,nome:meu(),jogo:('nao:'+x.jogo).slice(0,40),em:firebase.firestore.FieldValue.serverTimestamp()})}catch(e){}
    a.remove();if(v.de+'_'+user.uid!==d.id)fim()};
   const a=cartao(window.SALAO.frase(v),null,null,[sim,nao],true);avisos.push(a)});
 },()=>{});
}
function login(){window.SALAO.abrirConta()}
entrar.onclick=()=>{if(!user)return login();db.collection('salao_online').doc(user.uid).delete().catch(()=>{}).then(()=>auth.signOut())};
/* jogos em outro endereço não enxergam o login: o nome vai no link */
main.addEventListener('click',e=>{const a=e.target.closest('a[href*="rabo-solto.onrender.com"],a[href*="mar-compartilhado.onrender.com"]');if(a&&pronto)a.href=a.href.split('#')[0]+'#jogador='+encodeURIComponent(meu())},true);
new MutationObserver(cartoes).observe(main,{childList:true,subtree:true});cartoes();
(async()=>{try{
 await window.SALAO.firebase(); /* um carregamento só, em comum.js */
 auth=firebase.auth();db=firebase.firestore();auth.useDeviceLanguage();pronto=true;
 auth.onAuthStateChanged(u=>{user=u;guardado=null;clearInterval(relogio);verGente();verChat();abas.hidden=!u;document.body.classList.toggle('com-abas',!!u);if(u){acoes.replaceChildren(chaveConvite(),entrar,baixar)}else{barra.prepend(entrar);ir('jogos');}if(u)lerPerfis();aviso.hidden=!!u;
  rotulo();verTira();
  opcoesDaConta(u);ouvir();if(!u){try{localStorage.removeItem('salao_fila')}catch(e){}}if(u){lerNotas();buscaNome().then(descarregar);presenca();relogio=setInterval(presenca,120000)}});
}catch(e){entrar.hidden=true;aviso.hidden=!window.SALAO.visita()}})();
avisoVisita();
})();
