/* Marinoca Fome Fome on-line: telas, sala e desenho da partida. Quem decide o jogo é o servidor (marinoca-servidor.js).
 * Usa os desenhos e sons de marinoca.html (marina, comida, cacador, som, voz…) e não mexe no modo sozinho. */
(() => {
'use strict';
const N = window.MNucleo; if (!N) return;
const LOCAL = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
const SERVIDOR = LOCAL ? (window.MARINOCA_SRV || location.protocol + '//' + location.hostname + ':3000') : 'https://rabo-solto.onrender.com';
const CAMINHO = '/marinoca/socket.io';
const BASE = new URL('.', document.currentScript.src).href;
const { DX, DY, CORES, NOMES_COR, MODOS, ehLab } = N;

let sock = null, libP = null, room = null, eu = null /* {code,token} */, M = null /* partida */, aberto = false, ocupado = false, preso = false;

/* ---------- apoio ---------- */
const h = (tag, props, ...kids) => { const e = document.createElement(tag); for (const k in props || {}) { if (k === 'class') e.className = props[k]; else if (k.startsWith('on')) e[k] = props[k]; else e.setAttribute(k, props[k]) } for (const c of kids) if (c != null && c !== false) e.append(c); return e };
const le = (s, k) => { try { return window[s].getItem(k) } catch (e) { return null } };
const grava = (s, k, v) => { try { v == null ? window[s].removeItem(k) : window[s].setItem(k, v) } catch (e) {} };
const meuNome = () => (le('localStorage', 'salao_apelido') || le('localStorage', 'salao_nome') || le('localStorage', 'mf_nick') || '').slice(0, 14);
const tenta = f => { try { return f() } catch (e) { return undefined } };
const efeito = (n, a) => tenta(() => som(n, a));
const bordao = k => tenta(() => voz(k));
const treme = ms => tenta(() => vibra(ms));
const opcoes = () => tenta(() => DB.opts) || { pad: 'centro', sens: 'media' };

/* ---------- aparência ---------- */
const css = h('style');
css.textContent = `
#mo{position:fixed;inset:0;z-index:30;background:#1a1326 linear-gradient(180deg,#38224f,#1a1326 70%);color:var(--ink,#fff1db);touch-action:none;text-align:center}
#mo .tl{position:absolute;inset:0;overflow:auto;overscroll-behavior:contain;touch-action:pan-y;display:flex;padding:calc(10px + env(safe-area-inset-top)) calc(14px + env(safe-area-inset-right)) calc(16px + env(safe-area-inset-bottom)) calc(14px + env(safe-area-inset-left))}
#mo .cx{margin:auto;width:100%;max-width:430px;display:flex;flex-direction:column;gap:10px}
#mo input{font:700 24px/1 MTit,system-ui;letter-spacing:4px;text-align:center;min-height:48px;width:100%;border-radius:10px;border:2px solid #735d93;background:#1a1326;color:#fff1db;-webkit-user-select:text;user-select:text}
#mo input.nick{letter-spacing:0;font-size:20px}
#mo .cod{display:block;font:700 46px/1 MTit,system-ui;color:#f2cb58;letter-spacing:6px}
#mo ul{list-style:none;display:grid;grid-template-columns:1fr 1fr;gap:6px}
#mo li{display:flex;align-items:center;gap:6px;background:#2a1d39;border:1px solid #57416e;border-radius:10px;padding:6px 8px;text-align:left;min-width:0}
#mo li i,#mo .chip i{width:14px;height:14px;border-radius:50%;flex:0 0 auto}
#mo li span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#mo li small{display:block;color:#c7b7d9;font-size:11px}
#mo .g2{display:grid;grid-template-columns:1fr 1fr;gap:6px}
#mo button[aria-pressed=true]{background:#f2cb58;color:#2c1c31;border-color:#ffe18d}
#mo button:disabled:not([aria-pressed=true]){opacity:.45}
#mo button:disabled[aria-pressed=true]{opacity:1}
#moj{position:absolute;inset:0;display:grid;grid-template:"topo" auto "msg" auto "palco" minmax(0,1fr) "pad" auto/minmax(0,1fr);padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)}
#moj .topo{grid-area:topo;display:flex;gap:6px;align-items:center;padding:4px 8px;min-width:0}
#moj .placar{flex:1;min-width:0;display:flex;flex-wrap:wrap;gap:3px;justify-content:center}
#moj .chip{display:flex;align-items:center;gap:4px;background:#2a1d39;border:1px solid #57416e;border-radius:20px;padding:1px 7px;font-size:12px;white-space:nowrap;max-width:48%;overflow:hidden}
#moj .chip.eu{border-color:#f2cb58;font-weight:700}
#moj .chip i{width:10px;height:10px}#moj .chip .n{min-width:0;overflow:hidden;text-overflow:ellipsis}#moj .chip b{font-weight:inherit;flex:0 0 auto}
#moj .st{font:700 18px/1.1 MTit,system-ui;color:#f2cb58;white-space:nowrap;min-width:52px}
#moj .topo button{flex:0 0 auto;width:44px;padding:0}
#moj .palco{grid-area:palco;position:relative;display:flex;align-items:center;justify-content:center;min-height:0;min-width:0;overflow:hidden}
#moj canvas{display:block;touch-action:none}
/* em pé, avisos e contagem têm faixa própria: nada escrito por cima do mapa */
#moj:not(.deitado) .topo{padding:2px 6px}#moj:not(.deitado) .topo button{width:44px;min-height:44px;height:44px}
#moj:not(.deitado) .pad{padding:2px 16px 6px}
#moj:not(.deitado) .placar{gap:2px}#moj:not(.deitado) .chip{font-size:10.5px;line-height:14px;padding:0 5px;gap:3px;max-width:34%}#moj:not(.deitado) .chip i{width:8px;height:8px}#moj:not(.deitado) .st{font-size:15px;min-width:46px}#moj:not(.deitado) .dp{--s:var(--dp,150px)}
#moj .msg{grid-area:msg;height:36px;display:flex;align-items:center;justify-content:center;padding:0 6px;min-width:0;pointer-events:none}
#moj .msg .faixa,#moj .msg .conta{position:static;transform:none;max-width:100%;max-height:36px;overflow:hidden;font-size:11.5px;line-height:1.15;padding:2px 8px}
#moj .msg .conta{font-weight:700;color:#f2cb58}#moj .msg .conta:not([hidden])~.faixa{display:none}
#moj.deitado .msg{grid-area:palco;position:relative;z-index:2;height:auto;align-self:start;padding-top:6px}
#moj .pad{grid-area:pad;display:flex;justify-content:center;padding:4px 24px 14px;touch-action:none}
#moj.esq .pad{justify-content:flex-start}#moj.dir .pad{justify-content:flex-end}#moj.sempad .pad{display:none}
#moj .dp{--s:clamp(138px,calc(var(--h,100vh)*.24),210px);width:var(--s);height:var(--s);position:relative}
#moj .dp i{position:absolute;width:34%;height:34%;background:#38264d;border:1px solid #735d93;display:grid;place-items:center;font-style:normal;font-size:20px;color:#f2cb58}
#moj .dp i.on{background:#f2cb58;color:#2c1c31}
#moj .dp i:nth-child(1){left:33%;top:0;border-radius:12px 12px 4px 4px}#moj .dp i:nth-child(2){left:0;top:33%;border-radius:12px 4px 4px 12px}
#moj .dp i:nth-child(3){right:0;top:33%;border-radius:4px 12px 12px 4px}#moj .dp i:nth-child(4){left:33%;bottom:0;border-radius:4px 4px 12px 12px}
#moj.deitado{--dpl:clamp(140px,min(calc(var(--h,100vh)*.46),24vw),196px);grid-template:"palco topo" auto "palco msg" minmax(0,1fr) "palco pad" auto/minmax(0,1fr) calc(var(--dpl) + 16px)}
#moj.deitado.esq{grid-template:"topo palco" auto "msg palco" minmax(0,1fr) "pad palco" auto/calc(var(--dpl) + 16px) minmax(0,1fr)}
#moj.deitado.sempad{grid-template:"palco topo" auto "palco msg" minmax(0,1fr)/minmax(0,1fr) calc(var(--dpl) + 16px)}
#moj.deitado .topo{flex-wrap:wrap;gap:4px 6px;padding:5px 8px 0}
#moj.deitado .st{order:0;flex:1 1 0;min-width:0;font-size:14px}#moj.deitado .st small{font-size:10px!important}#moj.deitado .topo button{order:1;width:44px;height:44px;min-height:44px}
#moj.deitado .placar{order:2;flex:0 0 100%;display:grid;grid-template-columns:1fr 1fr;gap:2px}
#moj.deitado .chip .n{flex:1;text-align:left}#moj.deitado .chip{font-size:10.5px;line-height:15px;padding:0 4px;gap:3px;max-width:100%}#moj.deitado .chip i{width:8px;height:8px}
#moj.deitado .msg{grid-area:msg;height:auto;min-height:0;flex-direction:column;overflow:hidden;padding:2px 6px}
#moj.deitado .msg .faixa,#moj.deitado .msg .conta{max-height:100%}
#moj.deitado .pad{justify-content:center;align-items:center;padding:2px 8px 8px}
#moj.deitado .dp{--s:var(--dpl)}
#mo .faixa{position:absolute;left:50%;top:46%;transform:translate(-50%,-50%);background:#1a1326ee;border:2px solid #f2cb58;border-radius:12px;padding:8px 14px;font-weight:700;width:max-content;max-width:90%;pointer-events:none;z-index:2}
#mo .pedidos{position:absolute;left:8px;right:8px;bottom:calc(8px + env(safe-area-inset-bottom));margin:0 auto;max-width:400px;z-index:4;display:flex;flex-direction:column;gap:6px}
#mo .pedidos>div{background:#1c1933;border:2px solid #35d9ff;border-radius:14px;padding:10px;display:flex;flex-wrap:wrap;gap:6px;align-items:center;justify-content:center}
#mo .pedidos b{width:100%}
#mo .fim{position:absolute;inset:0;background:#1a1326e6;display:flex;overflow:auto;padding:16px;z-index:3;touch-action:pan-y}
#mo .fim ol{list-style:none;display:flex;flex-direction:column;gap:4px}
#mo .aviso{min-height:20px;color:#ffd9d9;font-weight:700}
`;
document.head.appendChild(css);

const mo = h('div', { id: 'mo' }); mo.hidden = true;
const tl = h('div', { class: 'tl' }), cx = h('div', { class: 'cx' }); tl.appendChild(cx);
const jogo = h('div', { id: 'moj' }), pedidos = h('div', { class: 'pedidos' }), faixa = h('div', { class: 'faixa', role: 'status' }); faixa.hidden = true;
const fimEl = h('div', { class: 'fim' }); fimEl.hidden = true;
const placar = h('div', { class: 'placar' }), st = h('div', { class: 'st' }), cv = h('canvas', { 'aria-label': 'Tabuleiro on-line' }), palco = h('div', { class: 'palco' }, cv);
const dp = h('div', { class: 'dp' }, h('i', null, '▲'), h('i', null, '◀'), h('i', null, '▶'), h('i', null, '▼')), pad = h('div', { class: 'pad' }, dp);
const bSai = h('button', { type: 'button', 'aria-label': 'Menu da partida', title: 'Menu', onclick: () => confirmaSaida() }, '❚❚');
const bSom = h('button', { type: 'button', 'aria-label': 'Som' }, '🔊'); tenta(() => ligaBotaoSom(bSom));
const contaEl = h('div', { class: 'conta', role: 'status' }), msgs = h('div', { class: 'msg' }, contaEl); contaEl.hidden = true;
jogo.append(h('div', { class: 'topo' }, st, placar, bSom, bSai), msgs, palco, pad);
jogo.hidden = true;
mo.append(tl, jogo, faixa, fimEl, pedidos);
document.body.appendChild(mo);
/* o gesto do Safari não age sobre a partida; nas telas de sala a rolagem segue normal */
const rolavel = t => !!(t.closest && t.closest('.tl,.fim'));
const livre = t => !!(t.closest && t.closest('button,a,input,.tl,.fim'));
mo.addEventListener('touchstart', e => { if (!livre(e.target) && e.cancelable) e.preventDefault() }, { passive: false });
mo.addEventListener('touchmove', e => { e.stopPropagation(); if (!rolavel(e.target) && e.cancelable) e.preventDefault() }, { passive: false });

let faixaT = 0;
function avisa(t, ms) { clearTimeout(faixaT); faixa.textContent = t || ''; faixa.hidden = !t; if (t && ms) faixaT = setTimeout(() => faixa.hidden = true, ms) }

function abre() { if (aberto) return; aberto = true; mo.hidden = false; tenta(() => audio()); if (!preso) { try { history.pushState({ marinocaOnline: 1 }, ''); preso = true } catch (e) {} } requestAnimationFrame(quadro) }
function fecha() { tenta(() => fechaSom()); aberto = false; mo.hidden = true; document.body.classList.remove('jogando'); avisa(''); pedidos.textContent = '' }
addEventListener('popstate', () => { if (!preso) return; preso = false; if (!aberto) return; try { history.pushState({ marinocaOnline: 1 }, ''); preso = true } catch (e) {} if (M) confirmaSaida(); else { sair(); fecha() } });
/* renova a proteção do voltar no toque seguinte (entrada criada sem toque pode ser ignorada pelo navegador) */
let fraco = false;
addEventListener('popstate', () => { if (aberto && preso) fraco = true });
document.addEventListener('touchend', () => { if (aberto && (fraco || !preso)) { try { history.pushState({ marinocaOnline: 1 }, ''); preso = true; fraco = false } catch (e) {} } }, { capture: true, passive: true });

/* ---------- conexão ---------- */
function lib() { if (window.io) return Promise.resolve(); return libP || (libP = new Promise((ok, no) => { const s = h('script', { src: BASE + 'arte/client/vendor/socket.io.min.js' }); s.onload = ok; s.onerror = () => { libP = null; s.remove(); no(Error('lib')) }; document.head.appendChild(s) })) }
async function liga() {
  await lib();
  if (!sock) { sock = window.io(SERVIDOR, { path: CAMINHO, transports: ['websocket', 'polling'], reconnectionDelay: 600, reconnectionDelayMax: 3000, timeout: 20000 }); ouve(sock) }
  if (sock.connected) return; if (!sock.active) sock.connect();
  await new Promise((ok, no) => { const f = () => { clearTimeout(t); ok() }, t = setTimeout(() => { sock.off('connect', f); no(Error('tempo')) }, 75000); sock.once('connect', f) });
}
const pede = (ev, d) => new Promise(ok => sock.timeout(15000).emit(ev, d || {}, (err, r) => ok(err ? { erro: 'O servidor não respondeu.' } : r || {})));
let pingT = 0;
function ping() { if (!sock || !sock.connected || !M) return; const t = performance.now(); sock.emit('ping1', {}, () => { if (M) M.rtt = Math.min(500, M.rtt * .6 + (performance.now() - t) * .4) }) }
function ouve(s) {
  s.on('connect', () => { if (eu && room) pede('join', { code: eu.code, token: eu.token }).then(r => { if (r.erro) perdeu(r.nao ? 'A sala não existe mais (o servidor pode ter reiniciado).' : r.erro); else avisa('') }) });
  s.on('disconnect', why => { if (!eu) return; avisa('Conexão caiu. Reconectando…'); if (why === 'io server disconnect') s.connect() });
  s.on('room', aoSala); s.on('start', aoComecar); s.on('s', aoFoto);
  s.on('elenco', d => { if (M) M.cores = d.cores });
  s.on('toast', t => avisa(t, 3000));
  s.on('gone', perdeu);
}
function lembra(v) { grava('sessionStorage', 'mf-sala', v ? JSON.stringify(v) : null); if (v) grava('localStorage', 'mf-sala', JSON.stringify(v)) }
function zera() { window.PiscaShare&&PiscaShare.fechar(); eu = null; room = null; M = null; lembra(null); pedidos.textContent = ''; fimEl.hidden = true; clearInterval(pingT) }
function perdeu(msg) { zera(); abre(); entrada('', msg) }
function sair() { if (sock && sock.connected) sock.emit('leave', {}, () => {}); else if (sock) sock.disconnect(); zera() }

/* ---------- entrada ---------- */
function tela(el) { mo.append(faixa); jogo.hidden = true; fimEl.hidden = true; tl.hidden = false; document.body.classList.remove('jogando'); cx.textContent = ''; cx.append(...el.filter(Boolean)) }
function entrada(codigo, erro) {
  M = null;
  const nome = h('input', { class: 'nick', maxlength: 14, placeholder: 'seu apelido', autocomplete: 'off', 'aria-label': 'Apelido' }); nome.value = meuNome();
  const cod = h('input', { inputmode: 'numeric', maxlength: 4, placeholder: '0000', autocomplete: 'off', 'aria-label': 'Código da sala' }); cod.value = codigo || '';
  cod.oninput = () => cod.value = cod.value.replace(/\D/g, '');
  const msg = h('p', { class: 'aviso' }, erro || '');
  const vai = async cria => {
    if (!cria && cod.value.length !== 4) { msg.textContent = 'O código tem 4 números.'; return }
    const nk = nome.value.trim() || 'Marina'; grava('localStorage', 'mf_nick', nk);
    await entraSala(cria, cod.value, nk, msg);
  };
  tela([h('h2', null, 'Fome Fome online'), h('p', null, 'De 2 a 8 Marinas na mesma partida. Faltou gente? Complete com bots.'), nome,
    h('button', { type: 'button', class: 'ouro', onclick: () => vai(true) }, 'Criar uma sala'),
    h('p', null, 'ou entre com o código de quem criou'), cod,
    h('button', { type: 'button', onclick: () => vai(false) }, 'Entrar na sala'), msg,
    h('button', { type: 'button', onclick: () => { sair(); fecha() } }, 'Voltar')]);
}
async function entraSala(cria, code, nk, msg, want) {
  if (ocupado) return; ocupado = true; tenta(() => audio()); msg.textContent = 'Conectando…';
  const lento = setTimeout(() => msg.textContent = 'Acordando o servidor… pode levar até um minuto.', 4000);
  try {
    await liga();
    const velho = tenta(() => JSON.parse(le('localStorage', 'mf-sala')));
    const r = await pede(cria ? 'create' : 'join', cria ? { nick: nk, want, modo: tenta(() => DB.modo) === 'cob' ? 'cada' : 'juntas' } : { nick: nk, code, token: velho && velho.code === code ? velho.token : undefined });
    if (!aberto) { if (!r.erro) sock.emit('leave', {}, () => {}); return }
    if (r.erro) msg.textContent = r.erro; else { eu = { code: r.code, token: r.token }; lembra(eu); if (!M) sala() }
  } catch (e) { msg.textContent = 'Não consegui falar com o servidor. Verifique a internet e tente de novo.' }
  finally { clearTimeout(lento); ocupado = false }
}

/* ---------- sala ---------- */
function aoSala(r) {
  room = r; if (!eu) return;
  const eumesmo = r.members.find(m => m.id === r.you);
  if (r.phase === 'lobby') { window.PiscaShare&&PiscaShare.fechar(); M = null; fimEl.hidden = true; sala() }
  else if (!M) { if (eumesmo && eumesmo.pede) tela([h('h2', null, 'Partida rolando'), h('p', null, 'Esperando quem criou a sala deixar você entrar…'), botaoSair()]); else if (eumesmo && eumesmo.idx < 0) tela([h('h2', null, 'Quase lá'), h('p', null, 'Você entra na próxima partida.'), botaoSair()]) }
  else if (r.phase === 'end') painelFim();
  /* pedidos de entrada, só para quem manda na sala */
  pedidos.textContent = '';
  if (r.host === r.you) for (const q of r.members.filter(m => m.pede)) pedidos.append(h('div', null, h('b', null, q.nick + ' quer entrar na partida'),
    h('button', { type: 'button', class: 'ouro', onclick: () => sock.emit('aceita', { id: q.id, sim: true }) }, 'Deixar entrar'),
    h('button', { type: 'button', onclick: () => sock.emit('aceita', { id: q.id, sim: false }) }, 'Agora não')));
}
const botaoSair = () => h('button', { type: 'button', onclick: () => { sair(); fecha() } }, 'Sair da sala');
const linkDe = code => (LOCAL ? location.origin + location.pathname : 'https://amaracutaiacultural.github.io/jogos/marinoca.html') + '?entrar=' + code;
function compartilha(msg) {
  const url = linkDe(room.code), plano = () => { if (navigator.clipboard) navigator.clipboard.writeText(url).then(() => msg.textContent = 'Link copiado!', () => msg.textContent = url); else msg.textContent = url };
  if (navigator.share) navigator.share({ title: 'Marinoca Fome Fome', text: 'Entra na minha sala ' + room.code, url }).catch(e => { if (e.name !== 'AbortError') plano() }); else plano();
}
function sala() {
  if (!room || M) return;
  const host = room.host === room.you, c = room.cfg, poe = d => sock.emit('cfg', d), dis = host ? {} : { disabled: '' };
  const total = room.members.length + room.bots;
  const lista = h('ul', null, ...room.members.map(m => h('li', null, ponto(m.cor), h('span', null, m.nick + (m.id === room.you ? ' (você)' : ''), h('small', null, !m.on ? 'reconectando…' : m.id === room.host ? 'criou a sala' : 'Marina ' + NOMES_COR[m.cor])))),
    ...Array.from({ length: room.bots }, () => h('li', null, h('i'), h('span', null, 'Bot', h('small', null, 'entra no começo')))));
  const modos = h('div', { class: 'g2' }, ...Object.keys(MODOS).map(k => h('button', { type: 'button', 'data-modo': k, 'aria-pressed': c.modo === k, ...dis, onclick: () => poe({ modo: k }) }, MODOS[k])));
  const difs = h('div', { class: 'linha' }, ...N.DIFS.map((d, i) => h('button', { type: 'button', 'aria-pressed': c.dif === i, ...dis, onclick: () => poe({ dif: i }) }, d.nome)));
  const passo = (rot, menos, mais, pm, pM) => h('div', { class: 'passo' }, h('button', { type: 'button', 'aria-label': 'Menos', ...(host && pm ? {} : { disabled: '' }), onclick: menos }, '‹'), h('div', null, h('b', null, rot)), h('button', { type: 'button', 'aria-label': 'Mais', ...(host && pM ? {} : { disabled: '' }), onclick: mais }, '›'));
  const msg = h('p', { class: 'aviso' });
  const regra = { juntas: 'Todas enchem a despensa juntas (quanto mais gente, mais prateleiras). Quem cai precisa de uma amiga passando por cima antes do contador zerar, senão o time perde uma vida (na Calma ela volta de graça).', disputa: 'Quem come mais ganha. A pimenta transforma quem comeu em perseguidora: ela derruba as outras.', cada: 'Faça as outras baterem no seu cortejo. O de quem cai vira comida.', times: 'Dois times. Bata só no outro: o cortejo das amigas não machuca.' }[c.modo];
  tela([h('div', null, h('small', null, 'CÓDIGO DA SALA'), h('strong', { class: 'cod' }, room.code)),
    h('button', { type: 'button', onclick: () => compartilha(msg) }, 'Convidar pelo link'), lista,
    modos, h('p', null, regra),
    passo('Fase ' + c.fase + ' de ' + N.MAXFASE + (nomeFase(c.fase) ? ' · ' + nomeFase(c.fase) : ''), () => poe({ fase: c.fase - 1 }), () => poe({ fase: c.fase + 1 }), c.fase > 1, c.fase < N.MAXFASE),
    dicas(c.fase) ? h('p', null, 'Nesta fase: ' + dicas(c.fase)) : null,
    difs,
    passo('Bots: ' + room.bots, () => poe({ bots: room.bots - 1 }), () => poe({ bots: room.bots + 1 }), room.bots > 0, total < room.max),
    host ? h('button', { type: 'button', class: 'ouro', onclick: () => { tenta(() => audio()); pede('start', {}).then(r => r.erro && (msg.textContent = r.erro)) } }, total < 2 ? 'Começar (precisa de 2)' : '▶ Começar') : h('p', null, 'Esperando quem criou a sala começar…'),
    msg, botaoSair()]);
}
const ponto = cor => { const i = h('i'); i.style.background = CORES[cor] || '#888'; return i };

/* ---------- partida ---------- */
const fundo = document.createElement('canvas');
let TS = 20, deitado = false, escala = 1, medida = '';
function aoComecar(d) {
  if (!d.fim) window.PiscaShare&&PiscaShare.fechar();
  abre(); tl.hidden = true; fimEl.hidden = true; jogo.hidden = false; document.body.classList.add('jogando');
  const o = opcoes(); jogo.className = o.pad === 'esq' ? 'esq' : o.pad === 'dir' ? 'dir' : o.pad === 'nao' ? 'sempad' : '';
  M = { partida: d.partida, cfg: d.cfg, me: d.me, map: d.map, cores: d.cores, s: d.s, k: d.k, em: performance.now(), comeca: performance.now() + d.count, rtt: M ? M.rtt : 150, vis: [], vg: [], nham: {}, efeitos: [], quer: null, mandou: 0, fim: d.fim, ultFala: 0, T: 0 };
  medida = ''; msgs.append(faixa); avisa(''); clearInterval(pingT); pingT = setInterval(ping, 2000); ping();
  hud(); if (d.fim) painelFim(); else if (nomeFase(d.cfg.fase)) avisa('Fase ' + d.cfg.fase + ' · ' + nomeFase(d.cfg.fase) + (dicas(d.cfg.fase) ? ': ' + dicas(d.cfg.fase) : ''), 6000);
}
function aoFoto(m) {
  if (!M) return; M.s = m.s; M.k = m.k; M.em = performance.now(); M.fim = m.fim;
  for (const e of m.e) evento(e);
  hud();
}
function evento(e) {
  const meu = e.i === M.me, s = M.s, p = s.ps[e.i];
  const flutua = (txt, q) => { if (q) M.efeitos.push({ x: q.x, y: q.y, txt, t: 0 }) };
  const falaAs = k => { if (performance.now() - M.ultFala > 3500) { M.ultFala = performance.now(); bordao(k) } };
  if (e.t === 'come') { M.nham[e.i] = M.T + .5; const c = tenta(() => COMIDAS[CID[N.COMIDAS[e.c]]]); if (meu) { efeito(c && c.danca ? 'danca' : 'obra', e.c); if (c && c.danca && tenta(() => golada(M, M.T))) avisa(c.nome + '! Ih, a vista embaçou…', 1800); else if (c) avisa(c.nome + '!', 1200); treme(20); falaAs('e-aceita') } else flutua('nham', p) }
  else if (e.t === 'leva') { efeito('fase'); avisa(M.cfg.modo === 'juntas' ? 'Prateleira cheia! Vamos para a próxima.' : 'Mais tinta no chão!', 1600) }
  else if (e.t === 'vento') avisa('Vento ' + ['➡', '⬇', '⬅', '⬆'][deitado ? [1, 0, 3, 2][e.d] : e.d], 1400)
  else if (e.t === 'trio') { efeito('danca'); treme(60) }
  else if (e.t === 'chefe') { efeito('fase'); avisa((meu ? 'Você venceu' : p.n + ' venceu') + ' o chefe!', 2000) }
  else if (e.t === 'forca') efeito('forca')
  else if (e.t === 'pegou') { efeito('pega'); flutua('+200', p) }
  else if (e.t === 'escudo') { efeito('escudo'); flutua('escudo!', p) }
  else if (e.t === 'caiu') { efeito('dano'); if (meu) { treme(150); falaAs('to-passada'); avisa(M.cfg.modo === 'juntas' ? 'Caiu! Uma amiga pode te levantar.' : 'Caiu! Já já você volta.', 2200) } else flutua('ops!', e.x != null ? e : p) }
  else if (e.t === 'salva') { efeito('escudo'); const q = s.ps[e.j]; flutua('de pé!', q); if (e.j === M.me) { avisa((p && p.n || 'Uma amiga') + ' te levantou!', 1600); falaAs('babado') } else if (meu) falaAs('e-aceita') }
  else if (e.t === 'vida') { if (e.i == null) avisa('Todas caíram: menos uma vida!', 1800); else avisa((e.i === M.me ? 'Ninguém chegou até você' : 'Ninguém levantou ' + ((p && p.n) || 'a amiga')) + ' a tempo: menos uma vida!', 2200) }
  else if (e.t === 'peruca') { efeito('peruca'); if (meu) { avisa('Peruca roxa! Pontos em dobro.', 2000); falaAs('babado') } else flutua('peruca!', p) }
  else if (e.t === 'fim') { M.fim = M.fim || null; anota(); setTimeout(painelFim, 500) }
}
/* ranking do Salão: mesma fila que os outros jogos usam (o Salão grava na conta) */
function anota() {
  if (!M || M.me < 0 || !le('localStorage', 'salao_nome') || le('sessionStorage', 'mf-contado') === M.partida) return; grava('sessionStorage', 'mf-contado', M.partida);
  const venceu = !!M.fim && M.fim.campeas.includes(M.me);
  let f = tenta(() => JSON.parse(le('localStorage', 'salao_fila'))) || {};
  const x = f['marinoca-fome-fome'] || (f['marinoca-fome-fome'] = { p: 0, v: 0 }); x.p++; if (venceu) x.v++;
  grava('localStorage', 'salao_fila', JSON.stringify(f));
}
function painelFim() {
  if (!M || !M.fim || !room) return;
  const f = M.fim, s = M.s, m = M.cfg.modo, host = room.host === room.you, ganhei = f.campeas.includes(M.me);
  const titulo = m === 'juntas' ? (f.venceu ? 'Despensa cheia!' : 'O ateliê caiu') : m === 'times' ? (f.times[0] === f.times[1] ? 'Empate!' : 'Time ' + (f.times[0] > f.times[1] ? 'rosa' : 'azul') + ' venceu!') : ganhei ? 'Você venceu!' : f.campeas.length ? s.ps[f.campeas[0]].n + ' venceu!' : 'Fim de partida';
  if (fimEl.hidden) efeito(f.venceu && (ganhei || m === 'juntas') ? 'fase' : 'dano');
  fimEl.textContent = ''; fimEl.hidden = false;
  fimEl.append(h('div', { class: 'cx' }, h('h2', null, titulo), f.times ? h('p', null, 'Rosa ' + f.times[0] + ' × ' + f.times[1] + ' Azul') : null,
    h('ol', null, ...f.rank.map((i, n) => h('li', null, ponto(M.cores[i]), h('span', null, (n + 1) + 'º ' + s.ps[i].n + (i === M.me ? ' (você)' : '') + ' · ' + s.ps[i].pts.toLocaleString('pt-BR'))))),
    host && f.venceu && m === 'juntas' ? h('button', { type: 'button', class: 'ouro', onclick: () => sock.emit('start', { prox: true }) }, 'Próxima fase') : null,
    host ? h('button', { type: 'button', class: m === 'juntas' && f.venceu ? '' : 'ouro', onclick: () => sock.emit('start', {}) }, 'Jogar de novo') : h('p', null, 'Quem criou a sala escolhe o que vem agora.'),
    host ? h('button', { type: 'button', onclick: () => sock.emit('sala', {}) }, 'Voltar para a sala') : null, M.cartao || (M.cartao = h('div')), botaoSair()));
  cartaoFim(titulo, ganhei);
}
/* cartão do Pisca Pisca: uma vez por partida; o painel é redesenhado, por isso o mesmo slot volta para ele */
function cartaoFim(titulo, ganhei) {
  if (M.cartaoFeito || !window.PiscaShare || !window.PiscaShare.aoTerminar) return; M.cartaoFeito = true;
  const f = M.fim, s = M.s; let img = null;
  try { img = document.createElement('canvas'); img.width = cv.width; img.height = cv.height; img.getContext('2d').drawImage(cv, 0, 0) } catch (e) { img = null }
  const rank = f.rank.map((i, n) => ({ pos: n + 1, nome: s.ps[i].n, valor: s.ps[i].pts.toLocaleString('pt-BR') + ' pts', eu: i === M.me }));
  const meu = f.rank.indexOf(M.me), top = rank.slice(0, 10); if (meu > 9) top[9] = rank[meu];
  window.PiscaShare.aoTerminar({ jogo: 'Marinoca Fome Fome', tipo: ganhei ? 'vitoria' : 'ranking', titulo, destaque: meu >= 0 ? (meu + 1) + 'º lugar' : '', apelido: meu >= 0 ? s.ps[M.me].n : undefined, ranking: top, imagem: img, id: M.partida + '-' + room.code, em: M.cartao });
}
function confirmaSaida() {
  if (!M) { sair(); return fecha() }
  if (!fimEl.hidden) return;
  fimEl.textContent = ''; fimEl.hidden = false;
  fimEl.append(h('div', { class: 'cx' }, h('h2', null, 'Menu'), h('p', null, 'No on-line não dá para pausar os outros: a partida continua enquanto este menu está aberto.'),
    h('button', { type: 'button', class: 'ouro', onclick: () => { fimEl.hidden = true; if (M.fim) painelFim() } }, 'Continuar jogando'),
    bCalmo(), h('button', { type: 'button', onclick: () => { sair(); fecha() } }, 'Sair')));
}
/* menos tremores e flashes, sem sair da partida */
function bCalmo() { const rot = () => 'Menos tremores e flashes: ' + (calmo() ? 'ligado' : 'desligado'), b = h('button', { type: 'button', onclick: () => { DB.opts.calmo = !DB.opts.calmo; salva(); rotulos(); document.body.classList.toggle('calmo', calmo()); b.textContent = rot() } }, rot()); return b }
let hudAntes = '';
function hud() {
  const s = M.s, m = M.cfg.modo;
  const resta = m === 'juntas' ? '♥'.repeat(Math.max(0, s.vidas)) : Math.floor(s.resta / 60) + ':' + String(s.resta % 60).padStart(2, '0');
  const falta = ehLab(m) ? s.dots.replace(/0/g, '').length : null;
  const eu_ = s.ps[M.me], kst = [resta, falta, s.prat, s.prats, eu_ && eu_.falta].join('|');
  /* só reescreve o que mudou: os corações são desenhos, não texto */
  if (st.dataset.k !== kst || !st.childNodes.length) {
  st.dataset.k = kst; st.textContent = resta;
  if (falta != null) st.append(h('small', { style: 'display:block;font-size:11px;color:#c7b7d9' }, falta + ' tintas' + (s.prats > 1 ? ' · ' + s.prat + '/' + s.prats : '')));
  if (eu_ && eu_.falta > 0) st.append(h('small', { style: 'display:block;font-size:10.5px;line-height:1.1;color:#d9a6ff;white-space:normal' }, 'peruca: faltam ' + eu_.falta));
  }
  const k = JSON.stringify([s.ps.map(p => [p.n, p.pts, p.v, p.fora]), M.cores]); if (k === hudAntes && placar.childElementCount) return; hudAntes = k;
  placar.textContent = '';
  s.ps.map((p, i) => [p, i]).filter(([p]) => !p.fora).sort((a, b) => b[0].pts - a[0].pts).forEach(([p, i]) => placar.append(h('span', { class: 'chip' + (i === M.me ? ' eu' : '') }, ponto(M.cores[i]), (m === 'times' ? (p.time ? '🔵' : '🌸') : '') + (p.v ? '' : '💫'), h('span', { class: 'n' }, i === M.me ? 'Você' : p.bot ? 'Bot' : p.n), h('b', null, String(p.pts)))));
}

/* ---------- comandos ---------- */
/* deitado, o tabuleiro aparece virado: o dedo para a direita é "para baixo" nas regras */
const vira4 = d => deitado ? [1, 0, 3, 2][d] : d;
function manda(tela_) {
  if (!M || !sock || !M.s || M.fim) return;
  const d = vira4(tela_), agora = performance.now(); if (agora < M.comeca - 900) return;
  if (d === M.quer && agora - M.mandou < 250) return;
  M.quer = d; M.mandou = agora; sock.emit('in', { d }); treme(8);
}
const SENSO = { baixa: 24, media: 16, alta: 10 };
let toque = null, dpId = null;
/* o deslize vale na tela toda, menos nos botões e no direcional */
jogo.addEventListener('pointerdown', e => { if (e.target.closest('button,.pad')) return; toque = { x: e.clientX, y: e.clientY, id: e.pointerId }; tenta(() => jogo.setPointerCapture(e.pointerId)) });
jogo.addEventListener('pointermove', e => {
  if (!toque || e.pointerId !== toque.id) return;
  const dx = e.clientX - toque.x, dy = e.clientY - toque.y, ax = Math.abs(dx), ay = Math.abs(dy), lim = SENSO[opcoes().sens] || 16;
  if (Math.max(ax, ay) < lim || Math.max(ax, ay) < Math.min(ax, ay) * 1.25) return;
  toque.x = e.clientX; toque.y = e.clientY; manda(ax > ay ? (dx > 0 ? 0 : 2) : (dy > 0 ? 1 : 3));
});
['pointerup', 'pointercancel'].forEach(n => jogo.addEventListener(n, () => toque = null));
const acende = d => [...dp.children].forEach((i, n) => i.classList.toggle('on', [3, 2, 0, 1][n] === d));
function noDp(e) { const r = dp.getBoundingClientRect(), x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2; if (Math.hypot(x, y) < r.width * .1) return; const d = Math.abs(x) > Math.abs(y) ? (x > 0 ? 0 : 2) : (y > 0 ? 1 : 3); acende(d); manda(d) }
pad.addEventListener('pointerdown', e => { e.preventDefault(); dpId = e.pointerId; tenta(() => pad.setPointerCapture(e.pointerId)); noDp(e) });
pad.addEventListener('pointermove', e => { if (e.pointerId === dpId) noDp(e) });
['pointerup', 'pointercancel'].forEach(n => pad.addEventListener(n, () => { dpId = null; acende(-1) }));
const TECLAS = { ArrowRight: 0, d: 0, D: 0, ArrowDown: 1, s: 1, S: 1, ArrowLeft: 2, a: 2, A: 2, ArrowUp: 3, w: 3, W: 3 };
addEventListener('keydown', e => { if (!aberto || jogo.hidden || /^(INPUT|TEXTAREA)$/.test(e.target.tagName) || !(e.key in TECLAS)) return; e.preventDefault(); manda(TECLAS[e.key]) });

/* ---------- desenho ---------- */
const P = (x, y) => deitado ? [(y + .5) * TS, (x + .5) * TS] : [(x + .5) * TS, (y + .5) * TS];
const nomeFase = f => tenta(() => FASES[f - 1][0]) || '';
const dicas = f => N.mecs(f).map(m => tenta(() => DICAS[m][0])).filter(Boolean).join(' · ');
const cenario = () => tenta(() => fase2cen(M.cfg.fase)) || { chao: '#2b1d2e', chao2: '#31222f', parede: '#b5613c', topo: '#d98a55' };
function mede() {
  const r = palco.getBoundingClientRect(), k = [innerWidth, innerHeight, r.width, r.height, M.map.cols, M.cfg.fase].join();
  if (k === medida) return; medida = k;
  deitado = innerWidth > innerHeight; jogo.classList.toggle('deitado', deitado);
  const q = palco.getBoundingClientRect(), c = deitado ? M.map.rows : M.map.cols, l = deitado ? M.map.cols : M.map.rows;
  const [ts, lw, lh] = encaixa(palco, dp, c, l, deitado); TS = ts; escala = Math.min(2, window.devicePixelRatio || 1);
  cv.style.width = lw + 'px'; cv.style.height = lh + 'px'; cv.width = fundo.width = Math.round(c * TS * escala); cv.height = fundo.height = Math.round(l * TS * escala);
  const g = fundo.getContext('2d'), C = cenario(), { cols, rows, m } = M.map; g.setTransform(escala, 0, 0, escala, 0, 0);
  if (window.ARTE) return ARTE.cenario(g, { tema: ARTE.tema(C), cols, rows, TS, P, esc: escala, larg: fundo.width, alt: fundo.height, lab: ehLab(M.cfg.modo), parede: (x, y) => !!m[y * cols + x] });
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) { const [a, b] = P(x, y); g.fillStyle = (x + y) % 2 ? C.chao : C.chao2; g.fillRect(a - TS / 2, b - TS / 2, TS + .6, TS + .6) }
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    if (!m[y * cols + x]) continue; const [a, b] = P(x, y), q2 = TS / 2;
    if (!ehLab(M.cfg.modo) && tenta(() => (enfeite(g, C, a, b, (x * 7 + y * 13) % 5), true))) continue;
    g.fillStyle = C.parede; g.fillRect(a - q2 + .5, b - q2 + .5, TS - 1, TS - 1); g.fillStyle = C.topo; g.fillRect(a - q2 * .5, b - q2 * .5, q2, q2);
  }
}
function marinaDe(c, i, a, b, opt) {
  const cor = CORES[M.cores[i]] || '#fff';
  c.fillStyle = cor + '66'; c.beginPath(); c.ellipse(a, b + TS * .5, TS * .62, TS * .3, 0, 0, 7); c.fill();
  c.strokeStyle = cor; c.lineWidth = Math.max(2, TS * .12); c.stroke();
  marina(c, a, b - TS * .16, TS * 1.75, opt);
  /* laço na cor dela */
  const x = a + TS * .34, y = b - TS * .65, r = TS * .26; c.fillStyle = cor; c.strokeStyle = '#1a1326'; c.lineWidth = 1.2;
  c.beginPath(); c.moveTo(x, y); c.lineTo(x - r, y - r * .7); c.lineTo(x - r, y + r * .7); c.closePath(); c.moveTo(x, y); c.lineTo(x + r, y - r * .7); c.lineTo(x + r, y + r * .7); c.closePath(); c.fill(); c.stroke();
}
function rotulo(c, i, a, b) {
  if (performance.now() > M.comeca + 2000) return; /* os nomes só na largada; depois o laço e o anel colorido bastam */
  const t = i === M.me ? 'você' : M.s.ps[i].n; c.font = `700 ${Math.max(9, TS * .5)}px MTxt,system-ui`; c.textAlign = 'center'; c.lineWidth = 3; c.strokeStyle = '#1a1326'; c.fillStyle = CORES[M.cores[i]];
  const y = Math.max(TS * .5, b - TS * 1.05); c.strokeText(t, a, y); c.fillText(t, a, y);
  if (i === M.me) { const q = TS * .16, v = y - Math.max(9, TS * .5) - q; c.beginPath(); c.moveTo(a - q, v - q); c.lineTo(a + q, v - q); c.lineTo(a, v + q * .6); c.closePath(); c.stroke(); c.fill() }
}
/* posição suavizada: a foto do servidor, adiantada pelo tempo que passou */
function suaviza(lista, i, x, y, dt) { let v = lista[i]; if (!v || Math.hypot(v[0] - x, v[1] - y) > 1.6) v = lista[i] = [x, y]; else { const k = 1 - Math.exp(-dt * 22); v[0] += (x - v[0]) * k; v[1] += (y - v[1]) * k } return v }
let antes = 0;
function quadro(agora) {
  if (!aberto) return; requestAnimationFrame(quadro);
  const dt = Math.min(.05, (agora - antes) / 1000 || 0); antes = agora;
  if (!M || jogo.hidden) return;
  mede(); M.T += dt;
  const s = M.s, lab = ehLab(M.cfg.modo), conta = Math.ceil((M.comeca - performance.now()) / 1000), parado = conta > 0 || M.fim;
  const idade = parado ? 0 : Math.min(.3, (performance.now() - Math.max(M.em, M.comeca)) / 1000), T = M.T;
  const c = cv.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(fundo, 0, 0); c.setTransform(escala, 0, 0, escala, 0, 0);
  /* novidades do chão: esteiras, gelo, portais, poças */
  const mp = M.map, celula = k => P(Number(k) % mp.cols, Number(k) / mp.cols | 0);
  for (const k in mp.gelos) { const [a, b] = celula(k); c.fillStyle = '#bfeaff66'; c.fillRect(a - TS / 2, b - TS / 2, TS, TS); c.strokeStyle = '#ffffff99'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(a - TS * .25, b + TS * .1); c.lineTo(a + TS * .1, b - TS * .25); c.stroke() }
  for (const k in mp.est) { const [a, b] = celula(k), d = deitado ? [1, 0, 3, 2][mp.est[k]] : mp.est[k], o = (T * 2 % 1 - .5) * TS * .4; c.strokeStyle = '#ffd23c99'; c.lineWidth = Math.max(2, TS * .1); c.beginPath(); const x = a + DX[d] * o, y = b + DY[d] * o; c.moveTo(x - DX[d] * TS * .18 - DY[d] * TS * .22, y - DY[d] * TS * .18 + DX[d] * TS * .22); c.lineTo(x + DX[d] * TS * .18, y + DY[d] * TS * .18); c.lineTo(x - DX[d] * TS * .18 + DY[d] * TS * .22, y - DY[d] * TS * .18 - DX[d] * TS * .22); c.stroke() }
  mp.portais.forEach(([x, y], i) => { const [a, b] = P(x, y); c.fillStyle = '#170a1ecc'; c.beginPath(); c.arc(a, b, TS * .52, 0, 7); c.fill(); c.strokeStyle = i ? '#ff9a2a' : '#35d9ff'; c.lineWidth = 2.5; for (let n = 0; n < 3; n++) { const q = T * (3 + n) * (i ? -1 : 1); c.beginPath(); c.arc(a, b, TS * (.45 - n * .12), q, q + 4.2); c.stroke() } });
  for (const k of s.pocas) { const [a, b] = celula(k); c.fillStyle = '#9a2cf099'; c.beginPath(); c.ellipse(a, b, TS * .46, TS * .34, 0, 0, 7); c.fill() }
  for (const [x, y] of s.pingos) { const [a, b] = P(x, y); c.strokeStyle = '#ff5da2'; c.lineWidth = 2; c.beginPath(); c.arc(a, b, TS * (.25 + (T * 3 % 1) * .25), 0, 7); c.stroke() }
  if (lab) { const { cols } = M.map; for (let k = 0; k < s.dots.length; k++) { const v = s.dots[k]; if (v === '0') continue; const x = k % cols, y = k / cols | 0, [a, b] = P(x, y); if (v === '2') lampada(c, a, b, TS * 1.05, T); else pingo(c, (x * 3 + y) % 4, a, b, TS) } }
  for (const [x, y, tipo] of s.foods) { const [a, b] = P(x, y); c.fillStyle = '#fff1db40'; c.beginPath(); c.arc(a, b, TS * .55, 0, 7); c.fill(); tenta(() => comida(c, CID[N.COMIDAS[tipo]], a, b, TS * (1.12 + Math.sin(T * 5 + a) * .07))) }
  const olho = d => deitado ? [1, 0, 3, 2][d] : d;
  if (lab) {
    s.gs.forEach((g, i) => {
      const f = g.mov && !g.espera && !s.gelo && !s.parado ? Math.min(1, g.tp + N.DIFS[M.cfg.dif].vel * N.DIFS[M.cfg.dif].cac * (g.susto ? .6 : 1) * idade) : g.mov ? g.tp : 0;
      const v = suaviza(M.vg, i, g.x + DX[g.d] * f, g.y + DY[g.d] * f, dt), [a, b] = P(v[0], v[1]);
      /* sumiço: o que está longe de mim fica quase invisível */
      const eu_ = s.ps[M.me], longe = mp.mecs.includes('sumico') && !g.susto && T % 4 > .9 && eu_ && Math.hypot(v[0] - eu_.x, v[1] - eu_.y) > 3.5;
      c.globalAlpha = g.espera ? .45 : longe ? .06 : 1; if (s.gelo) { c.fillStyle = '#9ae8ff88'; c.beginPath(); c.arc(a, b, TS * .7, 0, 7); c.fill() }
      const z = g.chefe ? 1.7 : 1; if (g.chefe) { c.fillStyle = '#ff2a4a40'; c.beginPath(); c.arc(a, b, TS * .95, 0, 7); c.fill(); c.fillStyle = '#ff5d6a'; c.fillRect(a - TS * .6, b - TS * 1.15, TS * 1.2 * g.hp / g.max, 4) }
      if (g.susto) rascunho(c, a, b, TS * 1.3 * z, T, s.forca < 2); else cacador(c, g.tipo, a, b, TS * 1.38 * z, T + g.tipo); c.globalAlpha = 1;
    });
    /* eu por último, por cima das outras */
    const ordem = s.ps.map((p, i) => i).sort((a, b) => (a === M.me) - (b === M.me));
    for (const i of ordem) {
      const p = s.ps[i]; if (p.fora) continue;
      const e = { x: p.x, y: p.y, d: p.d, tp: p.tp, mov: p.mov, quer: i === M.me && M.quer != null ? M.quer : p.quer };
      if (p.v && !parado) N.andaJogadora(M.map, e, N.velocidade({ dif: M.cfg.dif, dancaDe: s.dancaDe, lentoDe: s.lentoDe, map: M.map, vento: s.vento, pocas: Object.fromEntries(s.pocas.map(k => [k, 1])) }, { i, x: e.x, y: e.y, d: e.d, peruca: p.peruca, turbo: p.turbo }) * (idade + (i === M.me ? M.rtt / 1000 : 0)));
      const q = N.pos(e), v = suaviza(M.vis, i, q[0], q[1], dt), [a, b] = P(v[0], v[1]);
      if (!p.v) { c.save(); c.globalAlpha = .55; c.translate(a, b); c.rotate(Math.sin(T * 3) * (calmo() ? 0 : .5) + 1.4); marina(c, 0, 0, TS * 1.6, { peruca: p.peruca, t: 0, humor: 'tonta' }); c.restore(); c.fillStyle = CORES[M.cores[i]]; c.font = `700 ${TS * .9}px system-ui`; c.textAlign = 'center'; const cor = c.fillStyle, num = String(Math.ceil(p.espera)); c.lineWidth = 3; c.strokeStyle = '#2a1626'; c.strokeText(num, a, b - TS * .7); c.fillText(num, a, b - TS * .7); if (M.cfg.modo === 'juntas') { const q = TS * .28, x = a - TS * .62, y = b - TS * .98; c.beginPath(); c.moveTo(x, y + q * 1.1); c.bezierCurveTo(x - q * 1.9, y - q * .2, x - q * .8, y - q * 1.5, x, y - q * .5); c.bezierCurveTo(x + q * .8, y - q * 1.5, x + q * 1.9, y - q * .2, x, y + q * 1.1); c.fillStyle = cor; c.stroke(); c.fill() } continue }
      if (p.turbo > 0 || p.forte) { c.fillStyle = p.forte ? '#ff8a3d70' : '#ffc21a80'; c.beginPath(); c.arc(a, b, TS * (.9 + Math.sin(T * 12) * .08), 0, 7); c.fill() }
      if (p.escudo) { c.fillStyle = '#c060ff40'; c.beginPath(); c.arc(a, b, TS * .82, 0, 7); c.fill() }
      const pula = s.dancaDe === i ? -Math.abs(Math.sin(T * 9)) * TS * .5 : 0;
      c.globalAlpha = piscaInv(p.inv) ? .45 : 1; marinaDe(c, i, a, b + pula, { peruca: p.peruca, t: T, olhar: olho(e.d), andando: e.mov && !parado, humor: M.nham[i] > M.T ? 'nham' : s.gs.some(g => !g.susto && !g.espera && !s.gelo && !p.forte && Math.hypot(g.x - v[0], g.y - v[1]) < 2) ? 'susto' : undefined }); c.globalAlpha = 1;
      rotulo(c, i, a, b);
    }
  } else {
    const ordem = s.ps.map((p, i) => i).sort((a, b) => (a === M.me) - (b === M.me));
    for (const i of ordem) {
      const p = s.ps[i]; if (p.fora || !p.v || !p.cells || !p.cells.length) continue;
      const f = parado ? 1 : Math.min(1, p.f + idade * 1000 / p.passo);
      const pos = p.cells.map((q, k) => { const a = p.antes[k] || q; return Math.abs(a[0] - q[0]) <= 1 && Math.abs(a[1] - q[1]) <= 1 ? P(a[0] + (q[0] - a[0]) * f, a[1] + (q[1] - a[1]) * f) : P(q[0], q[1]) });
      const cor = M.cfg.modo === 'times' ? (p.time ? '#35d9ff' : '#ff5da2') : CORES[M.cores[i]];
      c.lineCap = c.lineJoin = 'round'; c.strokeStyle = cor; c.lineWidth = TS * .42; c.beginPath();
      pos.forEach((q, k) => { const o = pos[k - 1]; if (k && Math.hypot(q[0] - o[0], q[1] - o[1]) < TS * 1.8) c.lineTo(q[0], q[1]); else c.moveTo(q[0], q[1]) }); c.stroke();
      for (let k = pos.length - 1; k > 0; k--) tenta(() => comida(c, CID[N.COMIDAS[p.tipos[k - 1] || 0]], pos[k][0], pos[k][1], TS * .9));
      const [a, b] = pos[0];
      if (p.escudo || p.turbo > 0) { c.fillStyle = p.turbo > 0 ? '#ffc21a70' : '#c060ff40'; c.beginPath(); c.arc(a, b, TS * .82, 0, 7); c.fill() }
      c.globalAlpha = piscaInv(p.inv) ? .45 : 1; marinaDe(c, i, a, b, { peruca: p.peruca, t: T, olhar: olho(p.d), andando: !parado, humor: M.nham[i] > M.T ? 'nham' : undefined }); c.globalAlpha = 1;
      /* seta da curva já pedida: mostra que o toque chegou */
      if (i === M.me && M.quer != null && M.quer !== p.d) { const d = olho(M.quer), x = a + DX[d] * TS * 1.15, y = b + DY[d] * TS * 1.15; c.fillStyle = '#f2cb58'; c.beginPath(); c.moveTo(x + DX[d] * TS * .35, y + DY[d] * TS * .35); c.lineTo(x - DY[d] * TS * .3, y + DX[d] * TS * .3); c.lineTo(x + DY[d] * TS * .3, y - DX[d] * TS * .3); c.fill() }
      rotulo(c, i, a, b);
    }
  }
  /* apagão: só a lanterna de cada Marina ilumina; relâmpago clareia */
  if (mp.mecs.includes('escuro') && !(mp.mecs.includes('relampago') && !calmo() && T % 5 < .5)) {
    const luz = M.luz || (M.luz = document.createElement('canvas')); if (luz.width !== cv.width || luz.height !== cv.height) { luz.width = cv.width; luz.height = cv.height }
    const l = luz.getContext('2d'); l.setTransform(escala, 0, 0, escala, 0, 0); l.globalCompositeOperation = 'source-over'; l.clearRect(0, 0, cv.width, cv.height); l.fillStyle = '#05030be6'; l.fillRect(0, 0, cv.width / escala, cv.height / escala); l.globalCompositeOperation = 'destination-out';
    s.ps.forEach((p, i) => { if (p.fora || (!lab && !p.v)) return; const q = lab ? (M.vis[i] || [p.x, p.y]) : [p.x, p.y], [a, b] = P(q[0], q[1]), r = TS * (i === M.me ? 4 : 2.2), g2 = l.createRadialGradient(a, b, r * .4, a, b, r); g2.addColorStop(0, '#000'); g2.addColorStop(1, '#0000'); l.fillStyle = g2; l.beginPath(); l.arc(a, b, r, 0, 7); l.fill() });
    c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(luz, 0, 0); c.setTransform(escala, 0, 0, escala, 0, 0);
  }
  if (s.trio) {
    const t = s.trio;
    if (t.aviso > 0) { if (calmo() || Math.floor(T * 6) % 2) { const [a, b] = P(0, t.y), [a2, b2] = P(mp.cols - 1, t.y); c.strokeStyle = '#ff3d8b88'; c.lineWidth = TS; c.beginPath(); c.moveTo(a, b); c.lineTo(a2, b2); c.stroke() } }
    else { const [a, b] = P(t.x, t.y); c.save(); c.translate(a, b); if (deitado) c.rotate(Math.PI / 2); ret(c, -TS * 1.5, -TS * .55, TS * 3, TS * 1.1, TS * .25, '#ff3d8b'); for (let n = -1; n <= 1; n++) { ret(c, n * TS * .8 - TS * .25, -TS * .35, TS * .5, TS * .45, TS * .1, '#ffd23c'); bola(c, n * TS * .9, TS * .55, TS * .2, '#1a1020') } c.restore() }
  }
  for (const e of M.efeitos) { e.t += dt; const [a, b] = P(e.x, e.y); c.globalAlpha = Math.max(0, 1 - e.t); c.fillStyle = '#fff'; c.strokeStyle = '#1a1326'; c.lineWidth = 3; c.font = `700 ${Math.max(13, TS * .7)}px MTit,system-ui`; c.textAlign = 'center'; c.strokeText(e.txt, a, b - e.t * TS); c.fillText(e.txt, a, b - e.t * TS); c.globalAlpha = 1 }
  M.efeitos = M.efeitos.filter(e => e.t < 1);
  /* embaçado só na tela de quem bebeu; o tempo da dancinha não conta */
  if (M.bebado > 0 && !parado && !(s.dancaDe >= 0)) M.bebado -= dt;
  tenta(() => tonta(cv, M.fim ? 0 : M.bebado, M.T));
  const txt = conta > 0 ? 'Começa em ' + conta + (M.me >= 0 ? ' · você é a Marina ' + NOMES_COR[M.cores[M.me]] : '') : '';
  if (contaEl.textContent !== txt) { contaEl.textContent = txt; contaEl.hidden = !txt }
}

/* ---------- botão no menu, número da sala e convites ---------- */
const bOn = h('button', { type: 'button', id: 'bOnline', onclick: () => { abre(); if (eu && room) { if (!M) sala() } else entrada() } }, '👥 Jogar online');
const jogar = document.getElementById('bJogar');
if (jogar) jogar.after(bOn); else { bOn.style.cssText = 'position:fixed;right:10px;bottom:10px;z-index:25'; document.body.appendChild(bOn) }
window.SALA_ATUAL = () => eu ? eu.code : '';
/* "Deixar entrar" no aviso do Salão já vale como o aceite do dono da sala */
addEventListener('click', e => { const b = e.target.closest && e.target.closest('.salao-convite button'); if (b && /Deixar entrar/.test(b.textContent) && sock && eu) sock.emit('libera', {}) }, true);

async function direto(cria, code, want) {
  abre(); tela([h('h2', null, cria ? 'Abrindo a sala…' : 'Entrando na sala…'), h('p', { class: 'aviso' }), botaoSair()]);
  const msg = cx.querySelector('.aviso');
  await entraSala(cria, code, meuNome() || 'Marina', msg, want);
  if (!eu && aberto) entrada(cria ? '' : code, msg.textContent);
}
const q = new URLSearchParams(location.search), criar = q.get('criar'), entrar = (q.get('entrar') || q.get('sala') || '').replace(/\D/g, '').slice(0, 4), para = q.get('para');
if (criar || entrar) {
  /* sem login, o comum.js cobre a tela e recarrega depois de entrar: o endereço fica como está */
  if (le('localStorage', 'salao_nome') || !document.querySelector('salao-entrada')) {
    if (criar && para) grava('sessionStorage', 'salao_avisar', JSON.stringify({ para, em: Date.now() }));
    if (le('localStorage', 'salao_nome') || le('localStorage', 'salao_visita') || LOCAL) { try { history.replaceState(history.state, '', location.pathname) } catch (e) {} direto(!!criar, entrar, criar || undefined) }
  }
} else {
  const ses = tenta(() => JSON.parse(le('sessionStorage', 'mf-sala')));
  if (ses && ses.code && ses.token) direto(false, ses.code);
}
})();
