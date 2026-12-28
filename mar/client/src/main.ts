import './style.css';
import { RAIZ } from './raiz';
import { io } from 'socket.io-client';
import { COSTS, FLEET, type View, type Config, type Power } from '../../shared/rules';
import { settings, saveSettings, store } from './settings';
import { sound, buzz, refreshAudio, setTrack } from './audio';
import { startOcean, ocean } from './ocean';
import type { Board } from './board';
import { ICON, AVATARS, HEX } from './icons';
import { loadStats, record, ACH } from './stats';

const $ = <T extends Element = HTMLElement>(q: string) => document.querySelector(q) as unknown as T;
const esc = (s: unknown) => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const ui = $('#ui'), overlay = $('#overlay'), boardEl = $('#board');
startOcean($<HTMLCanvasElement>('#ocean'));

const socket = io(RAIZ ? new URL(RAIZ).origin : location.origin, { path: new URL('socket.io', RAIZ || location.href).pathname, transports: ['websocket', 'polling'], tryAllTransports: true });
let profile = store.get('profile', { name: '', avatar: 0, color: 0 });
/* no Salão vale o apelido do login, o mesmo dos outros jogos */
const apelido = () => { try { return RAIZ ? (localStorage.getItem('salao_apelido') || localStorage.getItem('salao_nome') || '').slice(0, 14) : ''; } catch { return ''; } };
/* o Salão (comum.js e ideias.js) lê daqui o código da sala e o resultado da partida */
(window as any).SALA_ATUAL = () => room?.code || '';
let myId = '', room: any = null, view: View | null = null, viewAt = 0, board: Board | null = null;
let mode: 'fire' | Power | 'fog' | 'mark' = 'fire', pick: { x: number; y: number } | null = null;
let moveShip = { type: 'submarine', h: true }, screen = '', chat: any[] = [], muted = new Set<string>(), history: string[] = [], unread = 0;
let radarUses = 0, subsSunk = 0, finished = false, lastTick = 0;

const aid = () => Math.random().toString(36).slice(2) + Date.now().toString(36);
function send(name: string, data: any = {}, then?: (r: any) => void) {
  if (!socket.connected) return toast('Sem conexão. Reconectando…');
  socket.emit(name, { ...data, aid: aid() }, (r: any) => { if (r?.error && r.error !== 'gone') toast(r.error); then?.(r); });
}
function toast(text: string, cls = '') {
  const d = document.createElement('div'); d.className = 'toast ' + cls; d.textContent = text; $('#toasts').append(d);
  while ($('#toasts').children.length > 3) $('#toasts').firstElementChild!.remove();
  setTimeout(() => d.remove(), 3200);
}
function click(sel: string, fn: (el: HTMLElement) => void, root: ParentNode = document) {
  root.querySelectorAll<HTMLElement>(sel).forEach(el => el.onclick = () => { sound('select'); fn(el); });
}
function show(name: string, html: string) {
  if (name !== 'results') (window as any).PiscaShare?.fechar?.();
  screen = name; ui.className = name; ui.innerHTML = html; boardEl.classList.toggle('on', name === 'game');
}
function modal(html: string, wire?: () => void) {
  overlay.innerHTML = `<div class="modal"><div class="card"><button class="x" aria-label="Fechar">×</button>${html}</div></div>`;
  click('.x', closeModal, overlay); wire?.();
}
const closeModal = () => { overlay.innerHTML = ''; };

/* ---------- início ---------- */
function home() {
  (window as any).MAR_FIM = null; profile.name = apelido() || profile.name;
  setTrack(false); view = null; room = null; ocean.intensity = 0; closeModal();
  const invite = new URLSearchParams(location.search).get('sala') || '';
  show('home', `
  <div class="fleet" aria-hidden="true"><img src="${RAIZ}art/carrier.png"><img src="${RAIZ}art/cruiser.png"><img src="${RAIZ}art/submarine.png"></div>
  <header class="logo"><span>MAR</span><b>COMPARTILHADO</b><small>um só oceano · até 8 capitães</small></header>
  <section class="card">
    <input id="name" maxlength="14" placeholder="Seu apelido" value="${esc(profile.name)}" autocomplete="nickname">
    <div class="row avatars">${AVATARS.map((a, i) => `<button class="av ${i === profile.avatar ? 'on' : ''}" data-i="${i}" aria-label="Avatar ${i + 1}">${a}</button>`).join('')}</div>
    <div class="row colors">${HEX.map((c, i) => `<button class="dot ${i === profile.color ? 'on' : ''}" data-i="${i}" style="--c:${c}" aria-label="Cor ${i + 1}">${i + 1}</button>`).join('')}</div>
  </section>
  <nav>
    ${invite ? `<button class="primary" id="invite">Entrar na sala ${esc(invite.toUpperCase())}</button>` : ''}
    <button class="${invite ? '' : 'primary'}" id="create">Criar partida</button>
    <div class="row join"><input id="code" maxlength="6" placeholder="CÓDIGO" autocapitalize="characters"><button id="join">Entrar</button></div>
    <div class="grid2"><button id="public">Partida pública</button><button id="train">Treinar com bots</button>
    <button id="how">Como jogar</button><button id="stats">Estatísticas</button><button id="conf">Configurações</button><button id="install">Instalar</button></div>
  </nav>`);
  const save = () => { profile.name = $<HTMLInputElement>('#name').value.trim(); store.set('profile', profile); return { ...profile, name: profile.name || 'Marujo' }; };
  click('.av', el => { profile.avatar = +el.dataset.i!; save(); home(); });
  click('.dot', el => { profile.color = +el.dataset.i!; save(); home(); });
  click('#create', () => send('create', save(), entered));
  click('#public', () => send('quickjoin', save(), entered));
  click('#join', () => send('join', { ...save(), code: $<HTMLInputElement>('#code').value }, entered));
  click('#invite', () => send('join', { ...save(), code: invite }, entered));
  click('#train', () => modal(`<h2>Treino</h2><p>Escolha a dificuldade. O treino não entra nas estatísticas.</p>
    <label>Adversários <select id="n"><option>1</option><option selected>3</option><option>5</option><option>7</option></select></label>
    <div class="row"><button data-l="facil">Fácil</button><button data-l="normal">Normal</button><button data-l="dificil">Difícil</button></div>`, () => click('[data-l]', el => {
      const n = +$<HTMLSelectElement>('#n').value, level = el.dataset.l; closeModal();
      send('create', save(), r => { if (r.error) return; entered(r); for (let i = 0; i < n; i++) send('addbot', { level }); training = true; setTimeout(() => send('start'), 300); });
    }, overlay)));
  click('#how', tutorial); click('#conf', settingsModal);
  click('#stats', () => {
    const s = loadStats();
    modal(`<h2>Estatísticas</h2><p class="muted">Guardadas neste aparelho.</p><dl>${([['Partidas', s.games], ['Vitórias', s.wins], ['Derrotas', s.losses], ['Pontos somados', s.points], ['Maior pontuação', s.best],
      ['Navios destruídos', s.sunk], ['Disparos', s.shots], ['Acertos', s.shots ? Math.round(100 * s.hits / s.shots) + '%' : '—'], ['Poderes usados', s.powers], ['Partidas em equipe', s.team], ['Tempo de jogo', Math.round(s.seconds / 60) + ' min']] as const)
      .map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl><h3>Conquistas</h3><ul class="ach">${Object.entries(ACH).map(([n, d]) => `<li class="${s.ach.includes(n) ? 'got' : ''}"><b>${n}</b><span>${d}</span></li>`).join('')}</ul>`);
    const P = (window as any).PiscaShare, caixa = overlay.querySelector('.card');
    if (P && caixa && s.games) P.botao(caixa, () => ({ jogo: 'Mar Compartilhado', tipo: s.ach.length ? 'conquista' : 'recorde', titulo: s.ach.length ? 'Minhas conquistas' : 'Minhas marcas',
      destaque: s.ach.length + ' de ' + Object.keys(ACH).length + ' conquistas', linhas: [['Partidas', String(s.games)], ['Vitórias', String(s.wins)], ['Maior pontuação', String(s.best)], ['Navios destruídos', String(s.sunk)], ...s.ach.slice(-2).map((a: string) => ['Conquista', a])],
      capa: 'capa-mar.webp', cores: PISCA_CORES, legenda: 'Minhas marcas no Mar Compartilhado' }), { texto: 'Compartilhar' });
  });
  click('#install', () => {
    if (deferred) { deferred.prompt(); deferred = null; }
    else modal('<h2>Instalar</h2><p><b>iPhone:</b> abra no Safari, toque em Compartilhar e em "Adicionar à Tela de Início".</p><p><b>Android:</b> no Chrome, abra o menu ⋮ e toque em "Instalar app" ou "Adicionar à tela inicial".</p>');
  });
}
let deferred: any = null, training = false;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferred = e; });
function entered(r: any) {
  if (r.error || !r.code) return;
  myId = r.id; chat = chat.length ? chat : []; training = false; store.set('session', { code: r.code, token: r.token });
  if (location.search) window.history.replaceState(null, '', location.pathname);
}
function quit() { send('leave'); store.set('session', null); room = null; chat = []; home(); }

function tutorial() {
  const steps = [
    ['Um oceano só', 'As frotas de todos estão escondidas no mesmo mapa. Você vê apenas os seus navios e os da sua equipe.', 'cruiser'],
    ['Seus navios', 'Eles aparecem com o contorno da sua cor. São 4: porta-aviões (4), cruzador (3), destroyer (3) e submarino (2).', 'carrier'],
    ['Atirar', 'Na sua vez, toque numa casa e confirme. Acertou, atira de novo, até 3 tiros. Arraste para navegar e use dois dedos para dar zoom.', 'destroyer'],
    ['Pontos', 'Acerto vale 1. Afundar vale mais 3. Ser o último com navios vale mais 5.', 'submarine'],
    ['Poderes', 'Cada acerto dá 1 de energia. Radar (2) conta casas inimigas em 3×3. Escudo (2) protege uma casa sua. Manobra (3) move um navio intacto para águas nunca atacadas. Bomba (4) atinge 2×2.', 'cruiser'],
    ['Fantasma', 'Sem navios, você vira Fantasma do Mar e pode cobrir uma área com neblina uma vez por rodada.', 'submarine'],
    ['Vencer', 'Ganha quem tiver mais pontos, mesmo que já tenha sido eliminado.', 'carrier']];
  let i = 0;
  const draw = () => modal(`<img class="tut" src="${RAIZ}art/${steps[i][2]}.png" alt=""><h2>${steps[i][0]}</h2><p>${steps[i][1]}</p>
    <div class="row between"><button id="skip">Pular</button><span class="muted">${i + 1}/${steps.length}</span><button class="primary" id="next">${i < steps.length - 1 ? 'Próximo' : 'Entendi'}</button></div>`, () => {
    click('#skip', closeModal, overlay); click('#next', () => { if (++i >= steps.length) closeModal(); else draw(); }, overlay);
  });
  draw(); store.set('seenTutorial', true);
}
function settingsModal() {
  const range = (k: 'music' | 'sfx' | 'amb', l: string) => `<label>${l}<input type="range" min="0" max="1" step="0.05" data-k="${k}" value="${settings[k]}"></label>`;
  const check = (k: 'vibrate' | 'motion' | 'daltonic', l: string) => `<label class="chk">${l}<input type="checkbox" data-c="${k}" ${settings[k] ? 'checked' : ''}></label>`;
  modal(`<h2>Configurações</h2>${range('music', 'Música')}${range('sfx', 'Efeitos')}${range('amb', 'Ambiente')}
    <label>Gráficos<select id="q">${[['baixa', 'Baixa'], ['media', 'Média'], ['alta', 'Alta'], ['bateria', 'Economia de bateria']].map(([v, l]) => `<option value="${v}" ${settings.quality === v ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
    ${check('vibrate', 'Vibração')}${check('motion', 'Movimentos e tremores')}${check('daltonic', 'Modo daltonismo (números nos navios)')}`, () => {
    overlay.querySelectorAll<HTMLInputElement>('[data-k]').forEach(i => i.oninput = () => { (settings as any)[i.dataset.k!] = +i.value; saveSettings(); refreshAudio(); });
    overlay.querySelectorAll<HTMLInputElement>('[data-c]').forEach(i => i.onchange = () => { (settings as any)[i.dataset.c!] = i.checked; saveSettings(); if (view) board?.render(view); });
    $<HTMLSelectElement>('#q').onchange = e => { settings.quality = (e.target as HTMLSelectElement).value as any; saveSettings(); };
  });
}

/* ---------- sala ---------- */
function lobby() {
  if (!room) return;
  (window as any).MAR_FIM = null;
  setTrack(false); const host = room.host === myId, me = room.members.find((m: any) => m.id === myId); if (!me) return;
  const c: Config = room.cfg, dis = host ? '' : 'disabled';
  const sel = (k: string, l: string, opts: [unknown, string][], v: unknown) => `<label>${l}<select data-cfg="${k}" ${dis}>${opts.map(([o, t]) => `<option value="${o}" ${o === v ? 'selected' : ''}>${t}</option>`).join('')}</select></label>`;
  const yn: [unknown, string][] = [[true, 'Ligados'], [false, 'Desligados']];
  const draft = $<HTMLInputElement>('#msg')?.value || ''; const open = $<HTMLDetailsElement>('#cfg')?.open;
  show('lobby', `
  <header class="bar"><button id="back">‹ Sair</button><div class="code"><small>SALA</small><b>${room.code}</b></div><button id="conf" class="ic" aria-label="Configurações">${ICON.gear}</button></header>
  <div class="scroll">
  <div class="row"><button id="copy">Copiar código</button><button class="primary" id="share">Convidar</button></div>
  <ul class="players card">${room.members.map((m: any) => `<li style="--c:${HEX[m.color]}">
    <span class="av">${AVATARS[m.avatar]}</span><span class="who"><b>${esc(m.name)}</b><small>${m.id === room.host ? 'Anfitrião · ' : ''}${m.bot ? 'Bot ' + m.bot : m.online ? 'Conectado' : 'Sem conexão'}${c.teamSize > 1 ? ' · Equipe ' + (m.team ? 'B' : 'A') : ''}</small></span>
    <span class="tag ${m.ready || m.id === room.host ? 'ok' : ''}">${m.ready || m.id === room.host ? 'Pronto' : 'Esperando'}</span>
    ${host && m.id !== myId ? `<button class="kick" data-id="${m.id}" aria-label="Expulsar ${esc(m.name)}">×</button>` : ''}</li>`).join('')}</ul>
  ${c.teamSize > 1 ? '<button id="team">Trocar de equipe</button>' : ''}
  ${host ? `<div class="row"><select id="lvl"><option value="facil">Bot fácil</option><option value="normal" selected>Bot normal</option><option value="dificil">Bot difícil</option></select><button id="bot">Adicionar bot</button></div>` : ''}
  <details id="cfg" class="card" ${open ? 'open' : ''}><summary>Configurações da partida</summary>
    ${sel('quick', 'Duração', [[true, 'Rápida (12 min)'], [false, 'Clássica']], c.quick)}
    ${sel('teamSize', 'Modalidade', [[1, 'Cada um por si'], [2, '2 contra 2'], [3, '3 contra 3'], [4, '4 contra 4']], c.teamSize)}
    ${sel('turnSecs', 'Tempo por turno', [15, 20, 30, 45, 60].map(s => [s, s + ' s'] as [number, string]), c.turnSecs)}
    ${sel('powers', 'Poderes', yn, c.powers)}${sel('ghosts', 'Fantasmas', yn, c.ghosts)}
    ${sel('manual', 'Posicionamento', [[false, 'Automático'], [true, 'Manual']], c.manual)}
    <label>Máximo de jogadores<select id="max" ${dis}>${[2, 3, 4, 5, 6, 7, 8].map(n => `<option ${n === room.max ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
    <label class="chk">Sala pública<input type="checkbox" id="pub" ${room.public ? 'checked' : ''} ${dis}></label></details>
  <div class="card chat">${chatHtml()}</div>
  </div>
  <footer>${host ? '<button class="primary big" id="start">Iniciar partida</button>' : `<button class="primary big" id="ready">${me.ready ? 'Cancelar pronto' : 'Estou pronto'}</button>`}</footer>`);
  $<HTMLInputElement>('#msg').value = draft;
  const link = `${location.origin}${location.pathname}?sala=${room.code}`;
  click('#back', quit); click('#conf', settingsModal);
  click('#copy', () => navigator.clipboard?.writeText(room.code).then(() => toast('Código copiado'), () => toast(room.code)));
  click('#share', () => { const data = { title: 'Mar Compartilhado', text: `Entre na minha sala ${room.code}`, url: link };
    navigator.share ? navigator.share(data).catch(() => {}) : navigator.clipboard?.writeText(link).then(() => toast('Link copiado'), () => toast(link)); });
  click('.kick', el => send('kick', { id: el.dataset.id }));
  click('#team', () => send('team', { team: me.team ? 0 : 1 }));
  click('#bot', () => send('addbot', { level: $<HTMLSelectElement>('#lvl').value }));
  click('#ready', () => send('ready', { ready: !me.ready }));
  click('#start', () => send('start'));
  const push = () => {
    const cfg: any = { ...c };
    document.querySelectorAll<HTMLSelectElement>('[data-cfg]').forEach(s => cfg[s.dataset.cfg!] = s.value === 'true' ? true : s.value === 'false' ? false : +s.value);
    send('config', { cfg, max: +$<HTMLSelectElement>('#max').value, public: $<HTMLInputElement>('#pub').checked });
  };
  document.querySelectorAll('[data-cfg],#max,#pub').forEach(e => (e as HTMLElement).onchange = push);
  wireChat(ui);
}

/* ---------- chat ---------- */
const QUICK = ['Belo tiro!', 'Foi por pouco!', 'Você vai pagar por isso!', 'Boa sorte!', 'Excelente estratégia!', 'Estamos afundando!', 'Precisamos de ajuda!'];
function chatHtml() {
  return `<div id="msgs">${chat.filter(c => !muted.has(c.from)).map(c => `<p><b data-from="${c.from}">${c.team !== undefined ? '[equipe] ' : ''}${esc(c.name)}</b> ${esc(c.text)}</p>`).join('') || '<p class="muted">Nada por aqui ainda.</p>'}</div>
  <div class="quick">${['👏', '😂', '😱', '🔥'].map(t => `<button class="q">${t}</button>`).join('')}${QUICK.map(t => `<button class="q">${t}</button>`).join('')}</div>
  <form><input id="msg" maxlength="140" placeholder="Mensagem" autocomplete="off">${room?.cfg.teamSize > 1 ? '<label class="chk">Equipe<input type="checkbox" id="tm"></label>' : ''}<button>Enviar</button></form>`;
}
function wireChat(root: ParentNode) {
  const say = (text: string) => send('chat', { text, team: $<HTMLInputElement>('#tm')?.checked });
  click('.q', el => say(el.textContent!), root);
  const f = root.querySelector('form')!; f.onsubmit = e => { e.preventDefault(); const i = f.querySelector<HTMLInputElement>('#msg')!; if (i.value.trim()) say(i.value); i.value = ''; };
  click('#msgs b', el => {
    const id = el.dataset.from!; if (id === myId) return;
    modal(`<h2>${esc(el.textContent)}</h2><div class="row"><button id="mute">Silenciar</button><button id="rep">Denunciar</button></div>`, () => {
      click('#mute', () => { muted.add(id); closeModal(); toast('Jogador silenciado'); }, overlay);
      click('#rep', () => { send('report', { id, text: chat.filter(c => c.from === id).at(-1)?.text }); muted.add(id); closeModal(); toast('Denúncia registrada e jogador silenciado'); }, overlay);
    });
  }, root);
  const m = root.querySelector('#msgs'); if (m) m.scrollTop = m.scrollHeight;
}
function chatModal() { unread = 0; modal(`<h2>Chat</h2><div class="chat">${chatHtml()}</div>`, () => wireChat(overlay)); hud(); }

/* ---------- partida ---------- */
const meP = () => view!.players.find(p => p.id === view!.you)!;
const myTurn = () => view?.phase === 'playing' && view.turn === view.you;
const isGhost = () => !!view && view.phase === 'playing' && !meP().alive;
let loading: Promise<void> | null = null;
function gameScreen(): Promise<void> {
  if (screen === 'game' && loading) return loading;
  return loading = openGame();
}
async function openGame() {
  setTrack(true); closeModal(); mode = 'fire'; pick = null; history = []; finished = false; radarUses = 0; subsSunk = 0;
  show('game', `<header id="top"></header><div id="banner"></div>
    <div id="zoom"><button data-z="in" aria-label="Aproximar">${ICON.plus}</button><button data-z="out" aria-label="Afastar">${ICON.minus}</button><button data-z="fit" aria-label="Centralizar">${ICON.fit}</button></div>
    <footer id="bottom"></footer>`);
  if (!board) { const { createBoard } = await import('./board'); board = createBoard(boardEl); }
  click('[data-z]', el => el.dataset.z === 'fit' ? board!.center() : board!.zoomBy(el.dataset.z === 'in' ? 1.4 : 1 / 1.4));
  board.onTap = tap;
  board.whenReady(() => { if (view) { board!.render(view); board!.center(); hud(); } });
}
function footprint(x: number, y: number) {
  const n = view!.size;
  const fit = (w: number, h: number) => ({ x: Math.max(0, Math.min(x, n - w)), y: Math.max(0, Math.min(y, n - h)), w, h });
  if (mode === 'radar' || mode === 'fog') return fit(3, 3);
  if (mode === 'bomb') return fit(2, 2);
  if (mode === 'move') { const len = FLEET.find(f => f.type === moveShip.type)!.len; return fit(moveShip.h ? len : 1, moveShip.h ? 1 : len); }
  return fit(1, 1);
}
function tap(x: number, y: number) {
  if (!view) return;
  const own = meP().ships.find(s => Array.from({ length: s.len }, (_, i) => `${s.x + (s.h ? i : 0)},${s.y + (s.h ? 0 : i)}`).includes(`${x},${y}`));
  if (view.phase === 'placing') { if (own) { moveShip = { type: own.type, h: own.h }; hud(); } else if (view.cfg.manual) send('place', { ...moveShip, x, y }); return; }
  if (view.phase !== 'playing') return;
  if (mode === 'move' && own) { moveShip = { type: own.type, h: own.h }; pick = null; board!.select(null); return hud(); }
  if (mode === 'fire' && !myTurn() && !isGhost()) { if (view.cfg.teamSize > 1) send('mark', { x, y }); return; }
  if (mode === 'fire' && isGhost()) return;
  if (mode === 'fire') {
    if (own) return toast('Essa casa é sua.');
    if (view.marks.some(m => m[0] === x && m[1] === y && m[2] === 'hit')) return toast('Essa casa já foi atingida.');
  }
  const f = footprint(x, y); pick = { x: f.x, y: f.y }; board!.select(f); sound('select'); buzz(12); hud();
}
function confirmAction() {
  if (!pick || !view) return;
  if (mode === 'fire') send('fire', pick);
  else if (mode === 'fog') send('fog', pick);
  else if (mode === 'mark') send('mark', pick);
  else send('power', { kind: mode, ...pick, ...(mode === 'move' ? moveShip : {}) });
  if (mode === 'radar') radarUses++;
  mode = 'fire'; pick = null; board!.select(null); hud();
}
const POWERS: [Power, string, string][] = [['radar', 'Radar', 'Conta casas inimigas intactas em 3×3. Só você vê.'], ['shield', 'Escudo', 'Protege uma casa sua contra um impacto.'],
  ['move', 'Manobra', 'Move um navio intacto para casas nunca atacadas. Toque no navio e depois no destino.'], ['bomb', 'Bomba', 'Atinge 2×2 e encerra o turno.']];
function hud() {
  if (screen !== 'game' || !view) return;
  const v = view, me = meP(), turn = v.players.find(p => p.id === v.turn);
  const rank = [...v.players].sort((a, b) => b.score - a.score || b.sunk - a.sunk);
  const title = v.phase === 'placing' ? 'Prepare sua frota' : v.phase === 'over' ? 'Fim de partida' : myTurn() ? 'SUA VEZ' : `Vez de ${esc(turn?.name)}`;
  $('#top').innerHTML = `<div class="row between"><button class="ic" id="menu" aria-label="Menu">${ICON.gear}</button>
    <div class="turn ${myTurn() ? 'me' : ''}" style="--c:${turn ? HEX[turn.color] : '#fff'}"><b>${title}</b><small>${v.phase === 'playing' ? 'Rodada ' + v.round : ''} <span id="global"></span></small></div>
    <div id="clock" aria-label="Tempo">--</div><i class="conn ${socket.connected ? 'ok' : ''}" title="Conexão"></i></div>
    <ol class="rank">${rank.map(p => `<li style="--c:${HEX[p.color]}" class="${p.alive ? '' : 'dead'} ${p.id === v.turn ? 'now' : ''}"><i>${v.players.indexOf(p) + 1}</i>${esc(p.id === v.you ? 'Você' : p.name)}${v.cfg.teamSize > 1 ? (p.team ? ' B' : ' A') : ''}<b>${p.score}</b></li>`).join('')}</ol>`;
  click('#menu', () => modal(`<h2>Menu</h2><button id="s">Configurações</button><button id="h">Como jogar</button><button id="q">Abandonar partida</button>`, () => {
    click('#s', settingsModal, overlay); click('#h', tutorial, overlay); click('#q', () => { closeModal(); quit(); }, overlay); }));
  const ships = `<div class="fleetleft">${me.ships.map(s => `<span class="${s.hits.every(Boolean) ? 'sunk' : moveShip.type === s.type && (mode === 'move' || v.phase === 'placing') ? 'sel' : ''}" data-s="${s.type}">
    <img src="${RAIZ}art/${s.type}.png" alt="${FLEET.find(f => f.type === s.type)!.name}"><em>${s.hits.map((h, i) => `<i class="${h ? 'h' : s.shields?.[i] ? 'sh' : ''}"></i>`).join('')}</em></span>`).join('')}</div>`;
  let actions = '';
  if (v.phase === 'placing') {
    actions = me.ready ? '<p class="hint">Frota confirmada. Esperando os outros…</p>' :
      `<p class="hint">${v.cfg.manual ? 'Arraste os navios. Toque em um e use Girar.' : 'Posições sorteadas. Embaralhe se quiser.'}</p>
      <div class="row">${v.cfg.manual ? '<button id="rot">Girar</button>' : ''}<button id="shuf">Embaralhar</button><button class="primary big" id="ok">Confirmar</button></div>`;
  } else if (v.phase === 'playing' && !me.alive) {
    actions = `<p class="hint ghostmsg">Seus navios afundaram. Sua influência sobre o oceano, não.</p>
      ${v.cfg.ghosts ? `<div class="row"><button id="fog" class="${mode === 'fog' ? 'on' : ''}" ${v.fogRound === v.round ? 'disabled' : ''}>Criar neblina</button>${mode === 'fog' && pick ? '<button class="primary" id="ok">Confirmar</button>' : ''}</div>` : ''}`;
  } else if (v.phase === 'playing') {
    const can = myTurn() && !v.powerUsed;
    actions = (v.cfg.powers ? `<div class="energy" aria-label="Energia ${me.energy}">${Array.from({ length: Math.max(6, me.energy!) }, (_, i) => `<i class="${i < me.energy! ? 'on' : ''}"></i>`).join('')}<b>${me.energy}</b></div>
      <div class="powers">${POWERS.map(([k, n]) => `<button data-p="${k}" class="${mode === k ? 'on' : ''}" ${can && me.energy! >= COSTS[k] ? '' : 'disabled'}>${ICON[k]}<span>${n}</span><small>${COSTS[k]}</small></button>`).join('')}</div>` : '') +
      (mode !== 'fire' ? `<p class="hint">${POWERS.find(p => p[0] === mode)?.[2]} ${mode === 'move' ? '<button id="rot">Girar</button>' : ''}</p>` : '') +
      `<button class="primary big fire" id="ok" ${pick && myTurn() ? '' : 'disabled'}>${!myTurn() ? (v.cfg.teamSize > 1 ? 'Toque no mapa para marcar à equipe' : 'Aguarde sua vez') : !pick ? 'Toque numa casa' : mode === 'fire' ? `Disparar em ${String.fromCharCode(65 + pick.x)}${pick.y + 1}` : 'Usar ' + POWERS.find(p => p[0] === mode)![1]}</button>`;
  }
  $('#bottom').innerHTML = `${ships}${actions}<div class="row between tools"><button class="ic" id="chat">${ICON.chat}<span>Chat${unread ? ` (${unread})` : ''}</span></button><p class="last">${esc(history.at(-1) || '')}</p><button class="ic" id="hist">${ICON.log}<span>Histórico</span></button></div>`;
  ui.classList.toggle('ghost', isGhost());
  click('#shuf', () => send('shuffle')); click('#ok', () => v.phase === 'placing' ? send('confirm') : confirmAction());
  click('#rot', () => {
    moveShip.h = !moveShip.h;
    if (v.phase === 'placing') { const s = me.ships.find(s => s.type === moveShip.type)!; send('place', { type: s.type, h: !s.h, x: Math.min(s.x, v.size - (!s.h ? s.len : 1)), y: Math.min(s.y, v.size - (!s.h ? 1 : s.len)) }); }
    else if (pick) { const f = footprint(pick.x, pick.y); pick = { x: f.x, y: f.y }; board!.select(f); hud(); }
  });
  click('#fog', () => { mode = mode === 'fog' ? 'fire' : 'fog'; pick = null; board!.select(null); hud(); });
  click('[data-p]', el => { const k = el.dataset.p as Power; mode = mode === k ? 'fire' : k; pick = null; board!.select(null); hud(); });
  click('[data-s]', el => { const s = me.ships.find(s => s.type === el.dataset.s)!; moveShip = { type: s.type, h: s.h }; pick = null; board!.select(null); hud(); });
  click('#chat', chatModal); click('#hist', () => modal(`<h2>Histórico</h2><ul class="hist">${[...history].reverse().map(h => `<li>${esc(h)}</li>`).join('') || '<li>Sem jogadas ainda.</li>'}</ul>`));
  if (board) board.dragShip = v.phase === 'placing' && v.cfg.manual && !me.ready ? (type, x, y) => { const s = me.ships.find(s => s.type === type)!; moveShip = { type, h: s.h }; send('place', { type, h: s.h, x, y }); } : null;
  tickClock();
}
function tickClock() {
  if (screen !== 'game' || !view) return;
  const dt = Date.now() - viewAt, s = Math.max(0, Math.ceil((view.left - dt) / 1000));
  const c = $('#clock'); if (!c) return;
  c.textContent = view.phase === 'over' ? '' : String(s); c.classList.toggle('low', s <= 5 && view.phase === 'playing');
  if (s <= 5 && s > 0 && myTurn() && s !== lastTick) { lastTick = s; sound('tick'); }
  if (view.gameLeft !== null && view.phase === 'playing') {
    const g = Math.max(0, Math.ceil((view.gameLeft - dt) / 1000)); $('#global').textContent = `· ${Math.floor(g / 60)}:${String(g % 60).padStart(2, '0')}`;
    ocean.intensity = g < 120 ? 1 : 0;
  }
}
setInterval(tickClock, 250);
function banner(text: string, cls = '') { const b = $('#banner'); if (!b) return; b.innerHTML = `<div class="${cls}">${esc(text)}</div>`; setTimeout(() => { b.innerHTML = ''; }, 1700); }
const coord = (c: { x: number; y: number }) => String.fromCharCode(65 + c.x) + (c.y + 1);

async function onGame(v: View, evs: any[]) {
  const wasFinished = finished;
  view = v; viewAt = Date.now();
  if (v.phase === 'over' && wasFinished && screen === 'results') return;
  await gameScreen();
  if (screen !== 'game' || view !== v) return;
  const name = (id: string) => v.players.find(p => p.id === id)?.name || '?';
  const shots = evs.filter(e => e.t === 'shot');
  const draw = () => { if (screen === 'game') { board!.render(view!); hud(); } };
  for (const e of evs) {
    if (e.t === 'turn' && e.id === v.you) { sound('turn'); buzz([30, 40, 30]); banner('SUA VEZ', 'mine'); }
    if (e.t === 'turn') { mode = 'fire'; pick = null; board?.whenReady(() => board!.select(null)); }
    if (e.t === 'relocated') toast('Algumas das suas embarcações foram reposicionadas.');
    if (e.t === 'denied') toast('Manobra não permitida.');
    if (e.t === 'shield') { sound('shield'); history.push(`Escudo ativado em ${coord(e)}`); }
    if (e.t === 'moved') { sound('engine'); history.push(`${name(e.id)} fez uma manobra`); }
    if (e.t === 'eliminated') { history.push(`${name(e.id)} perdeu a frota`); e.id === v.you ? banner('Você virou Fantasma do Mar', 'ghostly') : toast(`${name(e.id)} perdeu a frota`); }
    if (e.t === 'fog') history.push('Um fantasma espalhou neblina');
  }
  board!.whenReady(() => {
    for (const e of evs) if (e.t === 'radar') { board!.radar(e.x, e.y, e.count); history.push(`Radar em ${coord(e)}: ${e.count} casa(s)`); toast(`Radar: ${e.count} casa(s) inimiga(s) nessa área`, 'cyan'); }
    if (!shots.length) return draw();
    for (const e of shots) board!.shot(e.cells, () => {
      draw();
      for (const c of e.cells) {
        const what = c.result === 'hit' ? 'acertou' : c.result === 'blocked' ? 'bateu num escudo' : 'errou na água';
        history.push(`${name(e.by)} ${what} em ${coord(c)}`);
        if (c.result === 'hit') board!.float(c.x, c.y, c.sunk ? '+4' : '+1');
        if (c.sunk) {
          const ship = FLEET.find(f => f.type === c.sunk.type)!.name;
          if (e.by === v.you && c.sunk.type === 'submarine') subsSunk++;
          banner(`${ship} de ${name(c.sunk.owner)} afundado!`, 'sunk'); history.push(`${ship} de ${name(c.sunk.owner)} afundou`);
        }
      }
      if (!e.cells.length) history.push(`${name(e.by)} lançou uma bomba`);
      hud();
    });
    if (shots.every(e => !e.cells.length)) draw();
  });
  if (v.phase === 'over' && !finished) { finished = true; setTimeout(results, evs.length ? 2600 : 200); }
}
const PISCA_CORES = { fundo: '#06131f', tinta: '#ffffff', realce: '#ffd34d' };
function results() {
  if (!view || view.phase !== 'over') return;
  const v = view, me = meP(), won = v.winners.includes(v.you);
  const antes = loadStats(), contou = !(training || room?.members.some((m: any) => m.bot));
  const got = contou ? record(v, radarUses, subsSunk) : [];
  const recorde = contou && antes.games > 0 && me.score > antes.best;
  sound(won ? 'win' : 'lose'); setTrack(false); ocean.intensity = 0;
  /* ranking do Salão: como nas estatísticas, treino e partida com bot não contam */
  (window as any).MAR_FIM = training || room?.members.some((m: any) => m.bot) ? null : { v: won };
  const rank = [...v.players].sort((a, b) => b.score - a.score || b.sunk - a.sunk || b.stats!.intact - a.stats!.intact);
  const acc = (p: (typeof rank)[number]) => p.stats!.shots ? p.stats!.hits / p.stats!.shots : 0;
  const top = (f: (p: (typeof rank)[number]) => number) => rank.reduce((a, b) => f(b) > f(a) ? b : a);
  const winners = v.players.filter(p => v.winners.includes(p.id)).map(p => p.name).join(' e ');
  show('results', `<div class="scroll"><header class="logo ${won ? 'won' : ''}"><small>${won ? 'VITÓRIA' : 'DERROTA'}</small><b>${esc(winners)}</b><small>${v.cfg.teamSize > 1 ? 'equipe vencedora' : 'vence a batalha'} · ${Math.floor(v.duration / 60000)} min ${Math.round(v.duration / 1000) % 60} s</small></header>
    <div id="pisca-box"></div>
    <ol class="final card">${rank.map(p => `<li style="--c:${HEX[p.color]}"><div class="row between"><b>${esc(p.name)}${p.id === v.you ? ' (você)' : ''}</b><strong>${p.score} pts</strong></div>
      <small>${p.sunk} navio(s) destruído(s) · ${p.stats!.shots} tiros · ${Math.round(acc(p) * 100)}% de acerto · ${p.stats!.powers} poderes · ${p.left} navio(s) de pé</small></li>`).join('')}</ol>
    <div class="grid2 card">${[['Maior pontuação', top(p => p.score)], ['Maior precisão', top(acc)], ['Mais navios destruídos', top(p => p.sunk)], ['Maior sobrevivência', top(p => p.stats!.intact)]].map(([l, p]: any) => `<div><small>${l}</small><b>${esc(p.name)}</b></div>`).join('')}</div>
    ${got.length ? `<div class="card"><h3>Conquistas desbloqueadas</h3>${got.map(a => `<p class="gold">${a}</p>`).join('')}</div>` : ''}
    </div><footer><button class="primary big" id="again">${room?.host === v.you ? 'Revanche' : 'Pedir revanche'}</button><div class="row"><button id="share">Compartilhar</button><button id="menu">Menu</button></div></footer>`);
  click('#again', () => { send('rematch'); if (room?.host !== v.you) toast('Pedido enviado ao anfitrião'); });
  click('#menu', quit);
  /* cartão do Pisca Pisca: results() roda uma vez por partida */
  const linhas: [string, string][] = [['Meus pontos', String(me.score)], ['Acerto', Math.round(acc(me) * 100) + '% em ' + me.stats!.shots + ' tiros'], ['Navios destruídos', String(me.sunk)], ['Navios de pé', String(me.left)],
    ...got.slice(0, 2).map(a => ['Conquista', a] as [string, string])];
  if (!contou) linhas.push(['Partida', 'com robôs']);
  (window as any).PiscaShare?.aoTerminar?.({ em: ui.querySelector('#pisca-box'), jogo: 'Mar Compartilhado', tipo: recorde ? 'recorde' : got.length ? 'conquista' : won ? 'vitoria' : 'ranking',
    titulo: recorde ? 'Novo recorde!' : won ? 'Vitória!' : winners + ' venceu', destaque: got[0] || (rank.findIndex(p => p.id === v.you) + 1) + 'º lugar', apelido: me.name,
    ...(won || got.length || recorde ? { linhas: linhas.slice(0, 6) } : { ranking: rank.slice(0, 10).map((p, i) => ({ pos: i + 1, nome: p.name, valor: p.score + ' pts', eu: p.id === v.you })) }),
    capa: 'capa-mar.webp', cores: PISCA_CORES, legenda: won ? 'Venci no Mar Compartilhado com ' + me.score + ' pontos' : 'Fim de batalha no Mar Compartilhado' });
  click('#share', () => { const text = `Mar Compartilhado: ${winners} venceu! Fiz ${me.score} pontos.`; navigator.share ? navigator.share({ text, url: location.origin + location.pathname }).catch(() => {}) : navigator.clipboard?.writeText(text + ' ' + location.origin).then(() => toast('Resultado copiado')); });
}

/* ---------- rede ---------- */
/* convite direto do Salão: ?criar=NNNN abre a sala com esse número, ?entrar=NNNN vai direto para ela (espera o dono abrir) */
const pedido = new URLSearchParams(location.search);
let criar = (pedido.get('criar') || '').replace(/\D/g, '').slice(0, 4), entrar = (pedido.get('entrar') || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);
const doSalao = new URLSearchParams(location.hash.slice(1)).get('jogador');
if (doSalao) { profile.name = doSalao.slice(0, 14); store.set('profile', profile); }
function convite() {
  const eu = { ...profile, name: apelido() || profile.name || 'Marujo' };
  window.history.replaceState(null, '', location.pathname);
  if (criar) { send('create', { ...eu, want: criar }, r => { if (!r.error) entered(r); }); criar = ''; return; }
  const sala = entrar; let vezes = 0; entrar = '';
  toast('Entrando na sala ' + sala + '…');
  const tenta = () => socket.emit('join', { ...eu, code: sala, aid: aid() }, (r: any) => {
    if (!r.error) return entered(r);
    if (r.error === 'Sala não encontrada.' && screen === 'home' && ++vezes < 30) setTimeout(tenta, 2000);
    else toast(r.error);
  });
  tenta();
}

let first = true;
socket.on('connect', () => {
  if (criar || entrar) { first = false; return convite(); }
  const s = store.get<{ code: string; token: string } | null>('session', null);
  const invite = new URLSearchParams(location.search).get('sala');
  if (s && (!invite || invite.toUpperCase() === s.code)) send('resume', s, r => {
    if (r.error) { store.set('session', null); if (screen !== 'home') { toast('A sala foi encerrada.'); home(); } } else entered(r);
  });
  if (!first) { toast('Conexão restabelecida'); hud(); }
  first = false;
});
socket.on('disconnect', () => { toast('Conexão perdida'); hud(); });
socket.on('room', (r: any, id: string) => {
  const fresh = !room || room.code !== r.code; const joined = !fresh && r.members.length > room.members.length;
  room = r; myId = id;
  if (joined) sound('turn', 0.5);
  if (!r.playing) { if (screen === 'home' || screen === 'lobby') lobby(); if (fresh && !store.get('seenTutorial', false) && !training) tutorial(); }
  else if (r.rematch.length && r.host === id && screen === 'results') toast('Pediram revanche!');
});
socket.on('lobby', () => { view = null; screen = ''; closeModal(); show('lobby', ''); lobby(); });
socket.on('game', onGame);
socket.on('ping', (p: any) => board?.whenReady(() => board!.ping(p.x, p.y, p.name)));
socket.on('chatlog', (l: any[]) => { chat = l; });
socket.on('chat', (m: any) => {
  chat.push(m); if (chat.length > 60) chat.shift(); if (muted.has(m.from)) return;
  const open = document.querySelector('#msgs');
  if (open) { const p = document.createElement('p'); p.innerHTML = `<b data-from="${m.from}">${m.team !== undefined ? '[equipe] ' : ''}${esc(m.name)}</b> ${esc(m.text)}`; open.append(p); open.scrollTop = open.scrollHeight; }
  else if (screen === 'game') { unread++; toast(`${m.name}: ${m.text}`); hud(); }
});
socket.on('kicked', () => { store.set('session', null); toast('Você foi removido da sala'); home(); });
socket.on('replaced', () => { store.set('session', null); toast('Você entrou por outra janela'); home(); });
document.addEventListener('touchmove', e => { if (screen === 'game' && !(e.target as Element).closest('.modal,.rank,.powers')) e.preventDefault(); }, { passive: false });
if (!RAIZ && 'serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js');
home();
