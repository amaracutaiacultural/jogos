/* Marinoca Fome Fome — salas on-line. O servidor manda no jogo; os aparelhos só enviam a direção.
 * Entra no servidor único (servidor-juntos.js) em /marinoca/. */
'use strict';
const http = require('http'), path = require('path'), crypto = require('crypto');
/* o socket.io já vem instalado junto com o Rabo Solto: não exige mudar o build do servidor */
let Server;
try { ({ Server } = require(path.join(__dirname, 'rabo/node_modules/socket.io'))) } catch (e) { ({ Server } = require('socket.io')) }
const N = require('./marinoca-nucleo.js');

const env = (k, d) => process.env[k] !== undefined ? +process.env[k] : d; /* os testes encurtam os tempos */
const MAX = 8, COUNT = env('MF_COUNT', 3000), GRACE = env('MF_GRACE', 60000), EMPTY_TTL = env('MF_EMPTY_TTL', 3 * 60000), IDLE_TTL = 30 * 60000, HOST_GRACE = env('MF_HOST_GRACE', 5000), MAX_ROOMS = 200, HZ = 30;

const server = http.createServer((req, res) => {
  if (req.url.split('?')[0] === '/ok') { res.writeHead(200, { 'content-type': 'text/plain', 'cache-control': 'no-store', 'access-control-allow-origin': '*' }); return res.end('ok') }
  res.writeHead(404, { 'content-type': 'text/plain' }); res.end('não encontrado');
});
/* origem livre: o jogo não usa cookies */
const io = new Server(server, { cors: { origin: '*' }, maxHttpBufferSize: 2048, serveClient: false, pingInterval: 5000, pingTimeout: 8000 });

const rooms = new Map();
const int = (v, a, b, d) => Number.isInteger(v) && v >= a && v <= b ? v : d;
const nick = s => (typeof s === 'string' ? s.replace(/[\p{C}<>]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 14) : '') || 'Marina';
const newCode = want => { if (typeof want === 'string' && /^\d{4}$/.test(want) && !rooms.has(want)) return want; let c; do c = String(crypto.randomInt(1000, 10000)); while (rooms.has(c)); return c };
const membros = r => [...r.members.values()];
const online = r => membros(r).filter(m => m.sock);
const botCount = r => Math.min(r.cfg.bots, MAX - membros(r).filter(m => !m.pede).length);
const corLivre = r => { const u = new Set(membros(r).map(m => m.cor)); let c = 0; while (u.has(c)) c++; return c };

function lobby(r) {
  for (const m of online(r)) m.sock.emit('room', {
    code: r.code, you: m.id, host: r.host, phase: r.phase, cfg: r.cfg, bots: botCount(r), max: MAX,
    members: membros(r).map(q => ({ id: q.id, nick: q.nick, cor: q.cor, on: !!q.sock, idx: q.idx, pede: q.pede }))
  });
}
function pickHost(r) {
  const h = r.members.get(r.host); if (h && h.sock) return;
  const n = online(r).find(m => !m.pede); if (n) r.host = n.id;
}
function attach(r, m, sock) {
  if (m.sock && m.sock !== sock) { const old = m.sock; old.data.room = old.data.member = null; old.leave(r.code); old.emit('gone', 'Sua sala foi aberta em outro lugar.') }
  m.sock = sock; m.gone = 0; sock.data.room = r; sock.data.member = m; sock.join(r.code); r.active = Date.now();
}
/* mapa e elenco: vai no começo da partida e para quem volta ou entra no meio */
const inicio = (r, m) => ({ partida: r.partida, cfg: r.cfg, me: m.idx, map: r.G.map, cores: r.cores, ids: membros(r).filter(q => q.idx >= 0).map(q => [q.idx, q.id]), count: Math.max(0, r.count - Date.now()), k: r.k, s: N.foto(r.G), fim: r.G.fim });
function comeca(r) {
  const gente = online(r).filter(m => !m.pede), nb = botCount(r);
  if (gente.length + nb < 2) return false;
  for (const m of membros(r)) m.idx = -1;
  const lista = []; r.cores = [];
  gente.forEach((m, i) => { m.idx = i; lista.push({ nome: m.nick }); r.cores[i] = m.cor });
  const usadas = new Set(r.cores);
  for (let b = 0; b < nb && lista.length < MAX; b++) { let c = 0; while (usadas.has(c)) c++; usadas.add(c); r.cores[lista.length] = c; lista.push({ nome: 'Bot ' + N.NOMES_COR[c], bot: true }) }
  r.G = N.cria(r.cfg, lista); r.partida = crypto.randomBytes(6).toString('hex'); r.phase = 'playing'; r.count = Date.now() + COUNT; r.k = 0; r.acc = 0; r.n = 0;
  for (const m of gente) m.sock.emit('start', inicio(r, m));
  lobby(r); return true;
}
function paraSala(r) {
  r.phase = 'lobby'; r.G = null;
  for (const m of membros(r)) { m.idx = -1; if (!m.sock) r.members.delete(m.id); else if (m.pede) m.pede = false }
  lobby(r);
}
/* entra numa partida em andamento: ocupa o lugar de um bot ou um lugar novo */
function embarca(r, m) {
  const G = r.G; if (!G || G.fim) return false;
  let i = G.players.findIndex(p => p.bot && !p.fora && !membros(r).some(q => q !== m && q.idx === p.i));
  if (i >= 0) { const p = G.players[i]; p.bot = false; p.nome = m.nick }
  else i = N.entra(G, { nome: m.nick });
  if (i < 0) return false;
  m.idx = i; r.cores[i] = m.cor; G.players[i].inv = 2.5;
  m.sock.emit('start', inicio(r, m));
  io.to(r.code).emit('elenco', { cores: r.cores });
  io.to(r.code).emit('toast', m.nick + ' entrou na partida!');
  return true;
}
function remove(r, m) {
  if (m.sock) { m.sock.leave(r.code); m.sock.data.room = m.sock.data.member = null; m.sock = null }
  if (r.G && m.idx >= 0) N.retira(r.G, m.idx);
  r.members.delete(m.id);
  if (!membros(r).some(q => !q.pede)) { for (const q of online(r)) { q.sock.emit('gone', 'A sala foi fechada.'); q.sock.data.room = q.sock.data.member = null; q.sock.leave(r.code) } rooms.delete(r.code); return }
  pickHost(r); lobby(r);
}
function drop(r, m) {
  m.sock = null; m.gone = Date.now(); r.active = Date.now();
  if (m.pede) return remove(r, m);
  /* caiu a conexão: a Marina dela segue no automático até voltar */
  if (r.G && m.idx >= 0 && r.G.players[m.idx]) r.G.players[m.idx].bot = true;
  if (r.host === m.id) setTimeout(() => { if (rooms.get(r.code) === r && !m.sock && r.host === m.id) { pickHost(r); lobby(r) } }, HOST_GRACE);
  lobby(r);
}

let ultimo = process.hrtime.bigint();
const loop = setInterval(() => {
  const t = process.hrtime.bigint(), dt = Math.min(.25, Number(t - ultimo) / 1e9); ultimo = t;
  for (const r of rooms.values()) {
    if (r.phase !== 'playing' || !r.G) continue;
    try {
      if (!online(r).length) { if (Date.now() - r.active > EMPTY_TTL) rooms.delete(r.code); continue } /* sala vazia: a partida espera */
      if (Date.now() < r.count) continue;
      r.active = Date.now(); r.acc += dt;
      while (r.acc >= 1 / HZ && !r.G.fim) {
        r.acc -= 1 / HZ; N.passo(r.G, 1 / HZ); r.k++;
        if (r.k % 2 === 0 || r.G.fim) { io.to(r.code).emit('s', { k: r.k, s: N.foto(r.G), e: r.G.ev.splice(0), fim: r.G.fim }) }
      }
      if (r.G.fim && r.phase === 'playing') { r.phase = 'end'; lobby(r) }
    } catch (err) { console.error('marinoca sala', r.code, err); io.to(r.code).emit('toast', 'A partida falhou no servidor.'); paraSala(r) }
  }
}, 1000 / HZ);
const varre = setInterval(() => {
  const now = Date.now();
  for (const r of rooms.values()) {
    for (const m of membros(r)) if (!m.sock && now - m.gone > GRACE && online(r).length) remove(r, m);
    if (!rooms.has(r.code)) continue;
    if ((!online(r).length && now - r.active > EMPTY_TTL) || (r.phase !== 'playing' && now - r.active > IDLE_TTL)) {
      for (const m of online(r)) { m.sock.emit('gone', 'A sala expirou.'); m.sock.data.room = m.sock.data.member = null; m.sock.leave(r.code) }
      rooms.delete(r.code);
    }
  }
}, Math.min(2000, GRACE));

function bucket(rate, burst) { let n = burst, t = Date.now(); return () => { const now = Date.now(); n = Math.min(burst, n + (now - t) / 1000 * rate); t = now; if (n < 1) return false; n--; return true } }
const ipHits = new Map();
const ipOk = s => { const f = s.handshake.headers['cf-connecting-ip'] || s.handshake.headers['x-forwarded-for'], ip = f ? String(f).split(',')[0].trim() : s.handshake.address; let b = ipHits.get(ip); if (!b) { b = bucket(env('MF_IP_RATE', .5), env('MF_IP_BURST', 30)); ipHits.set(ip, b); if (ipHits.size > 5000) ipHits.clear() } return b() };

io.on('connection', sock => {
  const rapido = bucket(30, 60), lento = bucket(8, 24); let faltas = 0;
  const on = (ev, limite, fn) => sock.on(ev, (d, ack) => {
    if (!limite()) { if (++faltas > 300) sock.disconnect(true); if (typeof ack === 'function') ack({ erro: 'Muitas mensagens. Espere um instante.' }); return }
    try { fn(d && typeof d === 'object' ? d : {}, typeof ack === 'function' ? ack : () => {}) } catch (err) { console.error(ev, err) }
  });
  const ctx = () => { const r = sock.data.room, m = sock.data.member; return r && m && rooms.get(r.code) === r ? [r, m] : null };
  const sai = () => { const c = ctx(); if (c) remove(...c) };
  const novo = (r, d) => { const m = { id: r.nextId++, token: crypto.randomBytes(18).toString('base64url'), nick: nick(d.nick), cor: corLivre(r), sock: null, idx: -1, gone: 0, pede: false }; r.members.set(m.id, m); attach(r, m, sock); return m };
  on('ping1', rapido, (d, ack) => ack({}));
  on('create', lento, (d, ack) => {
    if (!ipOk(sock)) return ack({ erro: 'Muitas tentativas. Espere um minuto.' });
    if (rooms.size >= MAX_ROOMS) return ack({ erro: 'Servidor cheio. Tente daqui a pouco.' });
    sai(); const code = newCode(d.want), modo = typeof d.modo === 'string' && Object.prototype.hasOwnProperty.call(N.MODOS, d.modo) ? d.modo : 'juntas';
    const r = { code, members: new Map(), nextId: 1, host: 1, phase: 'lobby', cfg: { modo, fase: 1, dif: 1, bots: 0 }, G: null, cores: [], active: Date.now() };
    rooms.set(code, r); const m = novo(r, d); ack({ code, token: m.token }); lobby(r);
  });
  on('join', lento, (d, ack) => {
    const code = typeof d.code === 'string' ? d.code.slice(0, 4) : '', r = rooms.get(code);
    let m = r && typeof d.token === 'string' ? membros(r).find(q => q.token === d.token) : null;
    if (!m && !ipOk(sock)) return ack({ erro: 'Muitas tentativas. Espere um minuto.' });
    if (!r) return ack({ erro: 'Sala não encontrada. Confira o código.', nao: true });
    if (ctx() && ctx()[0] !== r) sai();
    if (!m) {
      const c = ctx(); if (c) { ack({ code, token: c[1].token }); return lobby(r) }
      if (r.members.size >= MAX) return ack({ erro: 'A sala está cheia.' });
      m = novo(r, d);
      /* partida rolando: o dono decide (a não ser que ele já tenha liberado pelo Salão) */
      if (r.phase === 'playing') { if (r.liberado > Date.now()) { r.liberado = 0; ack({ code, token: m.token }); embarca(r, m); return lobby(r) } m.pede = true }
    } else {
      attach(r, m, sock);
      if (r.G && m.idx >= 0 && r.G.players[m.idx]) { r.G.players[m.idx].bot = false; sock.emit('start', inicio(r, m)) }
    }
    pickHost(r); ack({ code, token: m.token }); lobby(r);
  });
  on('aceita', lento, d => {
    const c = ctx(); if (!c) return; const [r, m] = c; if (r.host !== m.id) return;
    const q = r.members.get(d.id); if (!q || !q.pede) return;
    if (!d.sim) { q.sock && q.sock.emit('gone', 'O dono da sala não liberou a entrada agora.'); return remove(r, q) }
    q.pede = false;
    if (r.phase === 'playing' && !embarca(r, q)) io.to(r.code).emit('toast', q.nick + ' entra na próxima partida.');
    lobby(r);
  });
  on('libera', lento, () => { const c = ctx(); if (c && c[0].host === c[1].id) c[0].liberado = Date.now() + 90000 });
  on('cfg', lento, d => {
    const c = ctx(); if (!c) return; const [r, m] = c; if (r.host !== m.id || r.phase !== 'lobby') return; r.active = Date.now();
    if (Object.prototype.hasOwnProperty.call(N.MODOS, d.modo)) r.cfg.modo = d.modo;
    r.cfg.fase = int(d.fase, 1, N.MAXFASE, r.cfg.fase); r.cfg.dif = int(d.dif, 0, 2, r.cfg.dif); r.cfg.bots = int(d.bots, 0, MAX - 1, r.cfg.bots); lobby(r);
  });
  on('start', lento, (d, ack) => {
    const c = ctx(); if (!c) return ack({ erro: 'Fora de sala.' }); const [r, m] = c;
    if (r.host !== m.id) return ack({ erro: 'Só quem criou a sala começa.' }); if (r.phase === 'playing') return ack({ erro: 'A partida já começou.' });
    if (d.prox && r.G && r.G.fim) r.cfg.fase = r.cfg.fase % N.MAXFASE + 1;
    for (const q of membros(r)) if (!q.sock) r.members.delete(q.id); else q.pede = false;
    if (!comeca(r)) return ack({ erro: 'Precisa de pelo menos 2: chame alguém ou ponha um bot.' });
    ack({ ok: true });
  });
  on('sala', lento, () => { const c = ctx(); if (c && c[0].host === c[1].id && c[0].phase !== 'lobby') paraSala(c[0]) });
  on('in', rapido, d => { const c = ctx(); if (!c) return; const [r, m] = c; if (r.phase !== 'playing' || !r.G || m.idx < 0 || Date.now() < r.count - 1000) return; r.active = Date.now(); N.comando(r.G, m.idx, d.d) });
  on('leave', lento, (d, ack) => { sai(); ack({ ok: true }) });
  sock.on('disconnect', () => { const c = ctx(); if (c && c[1].sock === sock) drop(...c) });
});
if (require.main === module) server.listen(env('PORT', 3000), () => console.log('Marinoca em http://localhost:' + server.address().port));
function close() { clearInterval(loop); clearInterval(varre); io.close(); server.close() }
module.exports = { server, io, rooms, close };
