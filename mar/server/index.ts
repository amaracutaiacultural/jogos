import express from 'express';
import compression from 'compression';
import { createServer } from 'node:http';
import { randomUUID, randomInt } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { Server, Socket } from 'socket.io';
import { Game, Config, DEFAULTS, Seat } from '../shared/rules';
import { botMove, Level } from '../shared/bot';

interface Member { id: string; token: string; name: string; color: number; avatar: number; team: number; ready: boolean;
  sid: string | null; bot?: Level; memory: Map<string, number>; }
interface Room { code: string; host: string; members: Member[]; cfg: Config; max: number; public: boolean; game: Game | null;
  chat: ChatMsg[]; emptySince: number; botAt: number; rematch: Set<string>; }
interface ChatMsg { from: string; name: string; text: string; team?: number; at: number; }

const app = express();
const http = createServer(app);
/* a tela do jogo é servida pelo Salão (GitHub Pages); só ele pode ler daqui de outro endereço */
const SALAO = process.env.SALAO_URL || 'https://amaracutaiacultural.github.io/jogos/';
const ORIGEM_SALAO = new URL(SALAO).origin;
const io = new Server(http, { maxHttpBufferSize: 4_000, cors: { origin: [ORIGEM_SALAO] } });
const rooms = new Map<string, Room>();
const IDLE_MS = Number(process.env.ROOM_IDLE_MS || 10 * 60_000);
const clean = (s: unknown, n: number) => String(s ?? '').replace(/[\u0000-\u001f\u007f<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, n);
const num = (v: unknown, min: number, max: number, d: number) => Number.isInteger(v) && (v as number) >= min && (v as number) <= max ? v as number : d;

function code() {
  const L = 'ABCDEFGHJKLMNPRSTUVWXYZ';
  let c: string;
  do c = L[randomInt(L.length)] + L[randomInt(L.length)] + L[randomInt(L.length)] + randomInt(100, 1000); while (rooms.has(c));
  return c;
}
function lobby(r: Room) {
  return { code: r.code, host: r.host, cfg: r.cfg, max: r.max, public: r.public, playing: !!r.game,
    rematch: [...r.rematch],
    members: r.members.map(m => ({ id: m.id, name: m.name, color: m.color, avatar: m.avatar, team: m.team,
      ready: m.ready, online: !!m.sid || !!m.bot, bot: m.bot })) };
}
function sendRoom(r: Room) { for (const m of r.members) if (m.sid) io.to(m.sid).emit('room', lobby(r), m.id); }
function sendGame(r: Room) {
  const g = r.game; if (!g) return;
  const evs = g.drain();
  for (const m of r.members) {
    if (evs.some(e => e.t === 'shot') && m.bot) for (const e of evs) if (e.t === 'radar') m.memory.clear();
    if (m.bot) for (const e of evs) if (e.t === 'radar' && (e.to as string[]).includes(m.id))
      for (let dx = 0; dx < 3; dx++) for (let dy = 0; dy < 3; dy++)
        m.memory.set((e.x as number) + dx + ',' + ((e.y as number) + dy), (e.count as number) / 3);
    if (!m.sid || !g.get(m.id)) continue;
    io.to(m.sid).emit('game', g.view(m.id), evs.filter(e => !e.to || e.to.includes(m.id)).map(({ to, ...e }) => e));
  }
}
function freeColor(r: Room, want: number) {
  const used = new Set(r.members.map(m => m.color));
  if (!used.has(want)) return want;
  for (let i = 0; i < 8; i++) if (!used.has(i)) return i;
  return 0;
}
function newMember(r: Room, p: any, sid: string | null, bot?: Level): Member {
  const counts = [0, 1].map(t => r.members.filter(m => m.team === t).length);
  return { id: randomUUID().slice(0, 8), token: randomUUID(), name: clean(p?.name, 14) || 'Marujo',
    color: freeColor(r, num(p?.color, 0, 7, 0)), avatar: num(p?.avatar, 0, 7, 0), team: counts[0] <= counts[1] ? 0 : 1,
    ready: !!bot, sid, bot, memory: new Map() };
}
function startError(r: Room) {
  const n = r.members.length, t = r.cfg.teamSize;
  if (n < 2) return 'Precisa de pelo menos 2 jogadores (ou adicione um bot).';
  if (t > 1 && (n !== t * 2 || [0, 1].some(k => r.members.filter(m => m.team === k).length !== t)))
    return `O modo ${t} contra ${t} precisa de ${t} jogadores em cada equipe.`;
  if (r.members.some(m => !m.ready && m.id !== r.host)) return 'Ainda há jogadores sem marcar "pronto".';
  return '';
}
function startGame(r: Room) {
  const seats: Seat[] = r.members.map((m, i) => ({ id: m.id, name: m.name, color: m.color, team: r.cfg.teamSize > 1 ? m.team : i }));
  r.game = new Game(seats, r.cfg); r.rematch.clear();
  for (const m of r.members) { m.memory.clear(); if (m.bot) r.game.ready(m.id); }
  sendRoom(r); sendGame(r);
}
function leave(r: Room, m: Member) {
  if (r.game && r.game.phase !== 'over') { m.sid = null; }          // a frota continua no mapa
  else r.members = r.members.filter(x => x !== m);
  if (r.host === m.id) {
    const next = r.members.find(x => !x.bot && x.sid && x.id !== m.id);
    if (next) r.host = next.id;
  }
  if (!r.members.some(x => !x.bot)) rooms.delete(r.code);
  else { if (!r.members.some(x => x.sid)) r.emptySince = Date.now(); sendRoom(r); }   // sala abandonada expira
}

/* limite por endereço para criar sala e tentar código */
const ipHits = new Map<string, { n: number; t: number }>();
function ipOk(s: Socket) {
  const h = s.handshake.headers, t = Date.now();
  const ip = String(h['cf-connecting-ip'] || h['x-forwarded-for'] || s.handshake.address).split(',')[0].trim();
  if (ipHits.size > 5000) ipHits.clear();
  const b = ipHits.get(ip) || { n: 30, t };
  b.n = Math.min(30, b.n + (t - b.t) / 2000); b.t = t; ipHits.set(ip, b);
  if (b.n < 1) return false;
  b.n--; return true;
}
const MUITO = { error: 'Muitas tentativas. Espere um minuto.' };

io.on('connection', (socket: Socket) => {
  let room: Room | undefined, me: Member | undefined;
  let budget = 30, last = Date.now();
  const seen = new Set<string>();
  const on = (name: string, fn: (p: any) => unknown) => socket.on(name, (p: any, ack?: (r: unknown) => void) => {
    const now = Date.now(); budget = Math.min(30, budget + (now - last) / 150); last = now;
    const reply = typeof ack === 'function' ? ack : () => {};
    if (budget < 1) return reply({ error: 'Devagar, marujo.' });
    budget--;
    if (p?.aid) { if (seen.has(p.aid)) return reply({ dup: true }); seen.add(p.aid); if (seen.size > 500) seen.clear(); }
    try { reply(fn(p || {}) ?? { ok: true }); } catch (e) { console.error(e); reply({ error: 'Erro no servidor.' }); }
  });
  const attach = (r: Room, m: Member) => {
    if (room && me && (room !== r || me !== m)) leave(room, me);
    room = r; me = m; m.sid = socket.id; r.emptySince = 0;
    sendRoom(r);
    socket.emit('chatlog', r.chat.filter(c => c.team === undefined || c.team === m.team));
    if (r.game && r.game.get(m.id)) socket.emit('game', r.game.view(m.id), []);
    return { code: r.code, token: m.token, id: m.id };
  };
  const create = (p: any, pub: boolean) => {
    if (rooms.size >= 500) return { error: 'Servidor cheio, tente daqui a pouco.' };
    const want = String(p.want || '');   // número do convite do Salão
    const r: Room = { code: /^\d{4}$/.test(want) && !rooms.has(want) ? want : code(), host: '', members: [], cfg: { ...DEFAULTS }, max: 8, public: pub, game: null, chat: [], emptySince: 0, botAt: 0, rematch: new Set() };
    const m = newMember(r, p, socket.id); r.members.push(m); r.host = m.id; rooms.set(r.code, r);
    return attach(r, m);
  };
  const join = (r: Room, p: any) => {
    if (r.game) return { error: 'Essa partida já começou.' };
    if (r.members.length >= r.max) return { error: 'Sala cheia.' };
    const m = newMember(r, p, socket.id); r.members.push(m); return attach(r, m);
  };
  on('create', p => ipOk(socket) ? create(p, false) : MUITO);
  on('quickjoin', p => {
    if (!ipOk(socket)) return MUITO;
    const r = [...rooms.values()].find(r => r.public && !r.game && r.members.length < r.max);
    return r ? join(r, p) : create(p, true);
  });
  on('join', p => {
    if (!ipOk(socket)) return MUITO;
    const r = rooms.get(clean(p.code, 6).toUpperCase());
    return r ? join(r, p) : { error: 'Sala não encontrada.' };
  });
  on('resume', p => {
    const r = rooms.get(clean(p.code, 6).toUpperCase());
    const m = r?.members.find(m => m.token === p.token && !m.bot);
    if (!r || !m) return { error: 'gone' };
    if (m.sid && m.sid !== socket.id) io.to(m.sid).emit('replaced');
    return attach(r, m);
  });
  on('leave', () => { if (room && me) leave(room, me); room = me = undefined; });
  const host = () => room && me && room.host === me.id && me.sid === socket.id;
  on('ready', p => { if (room && me && !room.game) { me.ready = !!p.ready; sendRoom(room); } });
  on('team', p => { if (room && me && !room.game) { me.team = p.team ? 1 : 0; sendRoom(room); } });
  on('config', p => {
    if (!host() || room!.game) return;
    const c = p.cfg || {};
    room!.cfg = { quick: !!c.quick, powers: !!c.powers, ghosts: !!c.ghosts, manual: !!c.manual,
      turnSecs: [15, 20, 30, 45, 60].includes(c.turnSecs) ? c.turnSecs : 30, teamSize: num(c.teamSize, 1, 4, 1) };
    room!.max = Math.max(room!.members.length, num(p.max, 2, 8, 8)); room!.public = !!p.public; sendRoom(room!);
  });
  on('addbot', p => {
    if (!host() || room!.game || room!.members.length >= room!.max) return;
    const names = ['Barba Ruiva', 'Sereia', 'Polvo', 'Tubarão', 'Gaivota', 'Coral', 'Netuno'];
    const name = names.find(n => !room!.members.some(m => m.name === n)) || 'Bot';
    const level: Level = ['facil', 'normal', 'dificil'].includes(p.level) ? p.level : 'normal';
    room!.members.push(newMember(room!, { name, color: 0, avatar: randomInt(8) }, null, level)); sendRoom(room!);
  });
  on('kick', p => {
    if (!host() || room!.game) return;
    const m = room!.members.find(m => m.id === p.id && m.id !== me!.id); if (!m) return;
    if (m.sid) { io.to(m.sid).emit('kicked'); m.token = ''; }
    room!.members = room!.members.filter(x => x !== m); sendRoom(room!);
  });
  on('start', () => {
    if (!host() || room!.game) return;
    const error = startError(room!); if (error) return { error };
    startGame(room!);
  });
  const game = (fn: (g: Game, id: string) => unknown) => {
    if (!room?.game || !me || me.sid !== socket.id || !room.game.get(me.id)) return { error: 'Sem partida.' };
    const ok = fn(room.game, me.id); sendGame(room);
    return ok === false ? { error: 'Jogada não permitida.' } : { ok: true };
  };
  on('shuffle', () => game((g, id) => g.shuffle(id)));
  on('place', p => game((g, id) => g.place(id, p.type, p.x, p.y, !!p.h)));
  on('confirm', () => game((g, id) => g.ready(id)));
  on('fire', p => game((g, id) => g.fire(id, p.x, p.y)));
  on('power', p => game((g, id) => g.power(id, p.kind, p)));
  on('fog', p => game((g, id) => g.fog(id, p.x, p.y)));
  on('mark', p => {   // marcação estratégica da equipe
    if (!room?.game || !me || room.cfg.teamSize < 2) return;
    const n = room.game.size, x = num(p.x, 0, n - 1, -1), y = num(p.y, 0, n - 1, -1);
    if (x < 0 || y < 0) return;
    for (const m of room.members) if (m.team === me.team && m.sid) io.to(m.sid).emit('ping', { x, y, name: me.name });
  });
  on('chat', p => {
    if (!room || !me) return;
    const text = clean(p.text, 140); if (!text) return;
    const msg: ChatMsg = { from: me.id, name: me.name, text, at: Date.now(), team: p.team && room.cfg.teamSize > 1 ? me.team : undefined };
    room.chat.push(msg); if (room.chat.length > 60) room.chat.shift();
    for (const m of room.members) if (m.sid && (msg.team === undefined || msg.team === m.team)) io.to(m.sid).emit('chat', msg);
  });
  on('report', p => { console.log('DENUNCIA', room?.code, me?.name, '->', clean(p.id, 8), clean(p.text, 140)); });
  on('rematch', () => {
    if (!room || !me || room.game?.phase !== 'over') return;
    room.rematch.add(me.id);
    if (host()) { room.game = null; room.members = room.members.filter(m => m.bot || m.sid); room.members.forEach(m => m.ready = !!m.bot); room.rematch.clear();
      for (const m of room.members) if (m.sid) io.to(m.sid).emit('lobby'); }
    sendRoom(room);
  });
  socket.on('disconnect', () => {
    if (!room || !me || me.sid !== socket.id) return;
    me.sid = null;
    if (!room.members.some(m => m.sid)) room.emptySince = Date.now();
    if (room.host === me.id) { const n = room.members.find(m => m.sid); if (n) room.host = n.id; }
    sendRoom(room);
  });
});

setInterval(() => {
  const now = Date.now();
  for (const r of rooms.values()) {
    if (r.emptySince && now - r.emptySince > IDLE_MS) { rooms.delete(r.code); continue; }
    const g = r.game; if (!g || r.emptySince) continue;
    try {
    const before = g.phase + g.current() + g.round;
    g.tick(now);
    const bot = r.members.find(m => m.id === g.current() && m.bot);
    if (bot) {
      if (!r.botAt) r.botAt = now + Number(process.env.BOT_MS || 1600);
      else if (now >= r.botAt) {
        r.botAt = 0;
        const a = botMove(g.view(bot.id), bot.bot!, bot.memory);
        if (a.kind === 'fire') { if (!g.fire(bot.id, a.x, a.y)) g.tick(g.deadline); }
        else if (!g.power(bot.id, a.power, a)) g.powerUsed = true;
      }
    }
    for (const m of r.members) if (m.bot && g.get(m.id)?.alive === false && g.get(m.id)!.fogRound !== g.round && Math.random() < 0.05)
      g.fog(m.id, randomInt(g.size - 2), randomInt(g.size - 2));
    if (g.log.length || before !== g.phase + g.current() + g.round) sendGame(r);
    } catch (e) { console.error('mar sala', r.code, e); r.game = null; for (const m of r.members) if (m.sid) io.to(m.sid).emit('lobby'); sendRoom(r); }
  }
}, 200).unref();

app.use(compression());
/* o endereço antigo leva ao servidor único */
if (process.env.RENDER_SERVICE_NAME === 'mar-compartilhado') app.use((req, res) => res.redirect(302, 'https://rabo-solto.onrender.com/mar' + req.url));
app.get('/health', (_q, res) => { res.send('ok'); });
app.use((_q, res, next) => { res.setHeader('Access-Control-Allow-Origin', ORIGEM_SALAO); next(); });
/* link antigo do jogo: abre a tela do Salão, com o mesmo ?sala= (o navegador mantém o que vem depois do #) */
if (process.env.RENDER && process.env.JOGOS_JUNTOS) app.get('/', (req, res) => {
  const i = req.url.indexOf('?');
  res.redirect(302, SALAO + 'mar/' + (i < 0 ? '' : req.url.slice(i)));
});
const dist = fileURLToPath(new URL('../dist', import.meta.url));
app.use(express.static(dist, { setHeaders: (res, p) => res.setHeader('Cache-Control', p.includes('/build/') && !/\/mar\.(js|css)$/.test(p) ? 'public, max-age=31536000, immutable' : 'no-cache') }));
const port = Number(process.env.PORT || 3000);
/* no servidor único dos jogos quem abre a porta é o servidor-juntos.js */
if (!process.env.JOGOS_JUNTOS) http.listen(port, () => console.log('Mar Compartilhado na porta ' + port));
export { http };
