/* Tutorial "Como jogar" dos jogos que não têm o seu próprio. É carregado pelo ideias.js.
   Abre sozinho na primeira vez e volta no botão ❓. Para mudar um texto, edite só a lista abaixo. */
(()=>{
const eu=document.currentScript,jogo=eu.dataset.jogo;
const T={
 'Bolha':['Um toque (ou a barra de espaço) faz a bolha subir. Sem tocar, ela desce.',
  'Desvie de paredes, galhos, pingos de chuva e bichos. O vento empurra.',
  'Pegue as bolinhas no caminho: umas fazem a bolha crescer (+3 pontos), outras encolher (+1).',
  'Sozinho, em duelo no mesmo aparelho (cada um toca num lado) ou on-line, cada um no seu celular.'],
 'Capivara':['Objetivo: passar as fases e recuperar o pão de queijo do rato espacial.',
  '◀ ▶ andam. ▲ pula, e dá para pular de novo no ar. ✦ atira paçoca. Juntando 8 pães de queijo, um 3º toque no ▲ solta o pulo de quadrilha.',
  'Na carona do tucano: segure ▲ para subir e solte para descer.',
  'Apanhar ou cair no buraco gasta energia. No computador, use o teclado.'],
 'Chumbo Grosso':['Crie uma sala e chame a turma, ou treine sozinho contra bots. Quem chegar primeiro na meta de abates ganha.',
  'Deite o celular: o polegar esquerdo anda, o direito mira e atira.',
  'Um toque rápido do lado direito atira no inimigo mais perto.',
  'Pegue vida, escudo, fúria, velocidade e bombas pelo mapa. Barris vermelhos explodem com tiro.'],
 'Palavra-Chave':['Dois times e 25 palavras na mesa. Cada time tem um chefe e pelo menos um agente.',
  'Só os chefes veem as cores. Na sua vez, o chefe dá uma pista de uma palavra e um número.',
  'Os agentes tocam nas cartas que combinam com a pista. Errou a cor, a vez passa.',
  'Ganha o time que achar todas as suas palavras. Quem achar o assassino perde na hora.'],
 'Mutirão':['É um ateliê: todo mundo pinta ou esculpe a mesma obra, cada um no seu celular.',
  'Toque em Criar ateliê e passe o código, ou entre no ateliê de alguém.',
  'Escolham: todos juntos ou um de cada vez. Dá para sortear um desafio.',
  'Na escultura, arraste para girar e use dois dedos para aproximar. No fim, assine e gere o arquivo.'],
 'Rabo Solto':['Batalha por turnos entre bandos de lagartixas. Na sua vez, ande com o controle da esquerda e use PULAR.',
  'Escolha a arma na barra. Para atirar, toque na lagartixa (ou no botão ATIRAR), puxe para trás e solte: quanto mais puxa, mais força.',
  'Algumas armas pedem um toque no lugar do mapa; outras, um toque em USAR.',
  'Olhe o vento no alto da tela. O cenário se destrói. Arraste para olhar em volta e use dois dedos para aproximar.'],
 'Arte & Caos':['Arena de bombas de tinta. Arraste o polegar para andar (sem levantar) e toque em TINTA para soltar uma bomba. Saia de perto!',
  'O botão redondo enche aos poucos. Cheio, solta o poder especial.',
  'Vence quem ganhar mais rodadas (o padrão é 3). Morreu? Ande pela borda e jogue bombas para dentro.',
  'Bombas especiais (3 cargas, aparecem no botão): mina some no chão e explode ao pisar; remota explode quando você mandar; nanquim atravessa blocos; cola prende quem pisar.',
  'Tubo com cara de gato: monte! Ele vale uma vida e ganha o botão do gato (tecla Q), com recarga. Azul PULA paredes, caixas e bombas; laranja dá PATADA (chuta a bomba ou quebra a caixa); verde DISPARA e atravessa bombas.',
  'O botão ♪ liga e desliga a música e os efeitos.',
  'Deite o celular para a arena ficar maior.']
};
const passos=T[jogo];if(!passos)return;
const chave='salao_tut_'+jogo;
const el=(t,p,txt)=>{const e=document.createElement(t);Object.assign(e,p||{});if(txt!=null)e.textContent=txt;return e};
const css=el('style',null,'.tut-b{position:fixed;left:0;top:calc(38% + 48px);z-index:99990;font:20px/1 system-ui;padding:10px 7px;border:0;border-radius:0 10px 10px 0;background:#35d9ff;opacity:.85}.tut{position:fixed;inset:0;z-index:2147483200;display:flex;align-items:center;justify-content:center;padding:14px;background:#000c;font:15px/1.45 system-ui,sans-serif;text-align:left}.tut>div{width:100%;max-width:380px;max-height:100%;overflow:auto;box-sizing:border-box;padding:18px;border-radius:18px;border:2px solid #35d9ff;background:#1c1933;color:#fff;user-select:none}.tut h2{margin:0 0 6px;font:800 20px system-ui,sans-serif;color:#ffe14d}.tut ol{margin:0;padding-left:20px}.tut li{margin-top:8px}.tut button{width:100%;min-height:48px;margin-top:14px;border:0;border-radius:12px;background:#ffe14d;color:#141021;font:700 16px system-ui}');
function abre(){if(document.querySelector('.tut'))return;
 const f=el('div',{className:'tut'}),c=el('div'),l=el('ol'),ok=el('button',{type:'button'},'Entendi, bora!');
 passos.forEach(p=>l.append(el('li',null,p)));c.append(el('h2',null,'Como jogar '+(jogo==='Capivara'?'Caipivara':jogo)),l,ok);f.append(c);document.body.append(f);
 /* os toques e teclas não passam para o jogo por trás */
 ['keydown','keyup','pointerdown','pointerup','touchstart','touchend','mousedown','mouseup','click'].forEach(n=>f.addEventListener(n,e=>e.stopPropagation()));
 ok.onclick=()=>{try{localStorage.setItem(chave,'1')}catch(e){}f.remove()};}
function ini(){document.head.append(css);
 const b=el('button',{type:'button',className:'tut-b',title:'Como jogar'},'❓');b.setAttribute('aria-label','Como jogar');
 b.addEventListener('pointerdown',e=>e.stopPropagation());b.onclick=e=>{e.stopPropagation();abre()};document.body.append(b);
 addEventListener('pointerdown',e=>{if(!document.documentElement.dataset.partida&&e.target.tagName==='CANVAS'){b.dataset.fora='1';b.remove()}},true);
 let visto=false,logado=false;try{visto=!!localStorage.getItem(chave);logado=!!localStorage.getItem('salao_nome')}catch(e){}
 /* chegou por convite (há menos de 1 min): vai direto para a sala; o tutorial fica no ❓ e aparece na próxima visita */
 let chamado=false;try{chamado=Date.now()-sessionStorage.getItem('salao_convidado')<60000}catch(e){}
 if(!visto&&logado&&!chamado)abre()}
document.readyState==='loading'?addEventListener('DOMContentLoaded',ini):ini();
})();
