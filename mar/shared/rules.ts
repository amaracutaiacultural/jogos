export type Cell = [number, number];
export type ShipType = 'carrier' | 'cruiser' | 'destroyer' | 'submarine';
export const FLEET: { type: ShipType; len: number; name: string }[] = [
  { type: 'carrier', len: 4, name: 'Porta-aviões' }, { type: 'cruiser', len: 3, name: 'Cruzador' },
  { type: 'destroyer', len: 3, name: 'Destroyer' }, { type: 'submarine', len: 2, name: 'Submarino' }];
export const COSTS = { radar: 2, shield: 2, move: 3, bomb: 4 };
export type Power = keyof typeof COSTS;
export const boardSize = (n: number) => n <= 2 ? 10 : n <= 4 ? 12 : n <= 6 ? 15 : 18;
export interface Config { quick: boolean; powers: boolean; ghosts: boolean; manual: boolean; turnSecs: number; teamSize: number; }
export const DEFAULTS: Config = { quick: true, powers: true, ghosts: true, manual: false, turnSecs: 30, teamSize: 1 };
export interface Placement { x: number; y: number; h: boolean; }
export interface Ship extends Placement { type: ShipType; len: number; hits: boolean[]; shields: boolean[]; }
export interface Seat { id: string; name: string; color: number; team: number; }
export interface PState extends Seat { ships: Ship[]; energy: number; score: number; alive: boolean; ready: boolean;
  shots: number; hitsMade: number; sunk: number; powersUsed: number; fogRound: number; }
export type Mark = 'water' | 'hit';
export interface Ev { t: string; to?: string[]; [k: string]: unknown; }
export const cellsOf = (s: { x: number; y: number; h: boolean; len: number }): Cell[] =>
  Array.from({ length: s.len }, (_, i) => [s.x + (s.h ? i : 0), s.y + (s.h ? 0 : i)] as Cell);
const key = (x: number, y: number) => x + ',' + y;
const int = (v: unknown, n: number) => Number.isInteger(v) && (v as number) >= 0 && (v as number) < n;

export function randomPlacement(size: number, taken: Set<string>, len: number, rnd = Math.random): Placement | null {
  const all: Placement[] = [];
  for (const h of [true, false]) for (let x = 0; x < size; x++) for (let y = 0; y < size; y++)
    if (cellsOf({ x, y, h, len }).every(([a, b]) => a < size && b < size && !taken.has(key(a, b)))) all.push({ x, y, h });
  return all.length ? all[Math.floor(rnd() * all.length)] : null;
}

export class Game {
  size: number; players: PState[]; marks = new Map<string, Mark>(); order: string[] = [];
  phase: 'placing' | 'playing' | 'over' = 'placing';
  turnIdx = 0; round = 1; shotsThisTurn = 0; powerUsed = false; quietRounds = 0; shotInRound = false;
  deadline = 0; endsAt = 0; startedAt = 0; fogs: { x: number; y: number; until: number }[] = [];
  winners: string[] = []; log: Ev[] = [];
  constructor(seats: Seat[], public cfg: Config, private rnd: () => number = Math.random, now = Date.now()) {
    this.size = boardSize(seats.length);
    this.players = seats.map(s => ({ ...s, ships: [], energy: 0, score: 0, alive: true, ready: false,
      shots: 0, hitsMade: 0, sunk: 0, powersUsed: 0, fogRound: 0 }));
    for (const p of this.players) this.shuffle(p.id);
    this.deadline = now + 60_000;
  }
  get(id: string) { return this.players.find(p => p.id === id); }
  current() { return this.phase === 'playing' ? this.order[this.turnIdx] : ''; }
  allies(a: PState, b: PState) { return a.id === b.id || a.team === b.team; }
  private emit(e: Ev) { this.log.push(e); }
  drain() { const l = this.log; this.log = []; return l; }
  private occupied(except?: Ship, only?: PState) {
    const s = new Set<string>();
    for (const p of only ? [only] : this.players) for (const sh of p.ships) if (sh !== except)
      for (const [x, y] of cellsOf(sh)) s.add(key(x, y));
    return s;
  }
  shipAt(x: number, y: number): [PState, Ship, number] | null {
    for (const p of this.players) for (const s of p.ships) {
      const i = cellsOf(s).findIndex(c => c[0] === x && c[1] === y);
      if (i >= 0) return [p, s, i];
    }
    return null;
  }
  /* ---------- preparação ---------- */
  shuffle(id: string) {
    const p = this.get(id); if (!p || this.phase !== 'placing' || p.ready) return false;
    p.ships = [];
    for (let tries = 0; tries < 50; tries++) {
      const taken = this.occupied(); const ships: Ship[] = [];
      for (const f of FLEET) {
        const pl = randomPlacement(this.size, taken, f.len, this.rnd); if (!pl) break;
        const s = { ...pl, type: f.type, len: f.len, hits: Array(f.len).fill(false), shields: Array(f.len).fill(false) };
        cellsOf(s).forEach(([x, y]) => taken.add(key(x, y))); ships.push(s);
      }
      if (ships.length === FLEET.length) { p.ships = ships; return true; }
    }
    return false;
  }
  /** Posicionamento manual: valida só contra a própria frota; conflitos com inimigos são resolvidos no início. */
  place(id: string, type: string, x: number, y: number, h: boolean) {
    const p = this.get(id); if (!p || this.phase !== 'placing' || p.ready || !this.cfg.manual) return false;
    const s = p.ships.find(s => s.type === type);
    if (!s || !int(x, this.size) || !int(y, this.size)) return false;
    const own = this.occupied(s, p);
    if (!cellsOf({ x, y, h: !!h, len: s.len }).every(([a, b]) => a < this.size && b < this.size && !own.has(key(a, b)))) return false;
    Object.assign(s, { x, y, h: !!h }); return true;
  }
  ready(id: string, now = Date.now()) {
    const p = this.get(id); if (!p || this.phase !== 'placing') return;
    p.ready = true;
    if (this.players.every(p => p.ready)) this.start(now);
  }
  start(now = Date.now()) {
    if (this.phase !== 'placing') return;
    const taken = new Set<string>(); const moved = new Set<string>();
    const shuffled = <T>(a: T[]) => a.map(v => [this.rnd(), v] as [number, T]).sort((a, b) => a[0] - b[0]).map(v => v[1]);
    for (const p of shuffled(this.players)) for (const s of p.ships) {
      if (cellsOf(s).some(([x, y]) => taken.has(key(x, y)))) {
        const pl = randomPlacement(this.size, this.occupied(s), s.len, this.rnd)!;
        Object.assign(s, pl); moved.add(p.id);
      }
      cellsOf(s).forEach(([x, y]) => taken.add(key(x, y)));
    }
    if (moved.size) this.emit({ t: 'relocated', to: [...moved] });
    // alterna equipes
    const teams = shuffled([...new Set(this.players.map(p => p.team))]).map(t => shuffled(this.players.filter(p => p.team === t)));
    for (let i = 0; this.order.length < this.players.length; i++) for (const t of teams) if (t[i]) this.order.push(t[i].id);
    this.phase = 'playing'; this.startedAt = now; this.endsAt = this.cfg.quick ? now + 12 * 60_000 : 0;
    this.deadline = now + this.cfg.turnSecs * 1000; this.emit({ t: 'start' }); this.emit({ t: 'turn', id: this.current() });
  }
  /* ---------- jogo ---------- */
  private canAct(id: string) { return this.phase === 'playing' && this.current() === id && !!this.get(id)?.alive; }
  private nextTurn(now: number) {
    if (this.phase !== 'playing') return;
    for (let k = 0; k < this.order.length + 1; k++) {
      this.turnIdx = (this.turnIdx + 1) % this.order.length;
      if (this.turnIdx === 0) {
        this.round++; this.quietRounds = this.shotInRound ? 0 : this.quietRounds + 1; this.shotInRound = false;
        this.fogs = this.fogs.filter(f => f.until >= this.round);
        if (this.quietRounds >= 3) return this.finish(now, 'idle');
      }
      if (this.get(this.order[this.turnIdx])!.alive) break;
    }
    this.shotsThisTurn = 0; this.powerUsed = false; this.deadline = now + this.cfg.turnSecs * 1000;
    this.emit({ t: 'turn', id: this.current() });
  }
  /** Aplica um impacto numa casa. Devolve o que o público vê. */
  private impact(att: PState, x: number, y: number) {
    const k = key(x, y); const at = this.shipAt(x, y);
    if (!at || this.allies(att, at[0])) { if (this.marks.get(k) !== 'hit') this.marks.set(k, 'water'); return { x, y, result: 'water' }; }
    const [own, s, i] = at;
    if (s.hits[i]) return null;
    if (s.shields[i]) { s.shields[i] = false; return { x, y, result: 'blocked' }; }
    s.hits[i] = true; this.marks.set(k, 'hit'); att.score++; att.energy++; att.hitsMade++;
    let sunk: unknown;
    if (s.hits.every(Boolean)) {
      att.score += 3; att.sunk++;
      sunk = { owner: own.id, type: s.type, x: s.x, y: s.y, h: s.h, len: s.len };
    }
    return { x, y, result: 'hit', sunk };
  }
  private checkElim(now: number) {
    for (const p of this.players) if (p.alive && p.ships.every(s => s.hits.every(Boolean))) {
      p.alive = false; this.emit({ t: 'eliminated', id: p.id });
    }
    if (new Set(this.players.filter(p => p.alive).map(p => p.team)).size <= 1) this.finish(now, 'survivor');
  }
  fire(id: string, x: number, y: number, now = Date.now()) {
    if (!this.canAct(id) || now > this.deadline || !int(x, this.size) || !int(y, this.size)) return false;
    const p = this.get(id)!;
    if (this.marks.get(key(x, y)) === 'hit') return false;
    const at = this.shipAt(x, y); if (at && this.allies(p, at[0])) return false;
    p.shots++; this.shotInRound = true; this.shotsThisTurn++;
    const r = this.impact(p, x, y)!;
    this.emit({ t: 'shot', by: id, cells: [r] });
    this.checkElim(now);
    if (r.result !== 'hit' || this.shotsThisTurn >= 3) this.nextTurn(now);
    return true;
  }
  power(id: string, kind: Power, a: any, now = Date.now()) {
    if (!this.cfg.powers || !this.canAct(id) || now > this.deadline || this.powerUsed || !Object.prototype.hasOwnProperty.call(COSTS, kind)) return false;
    const p = this.get(id)!; const n = this.size;
    if (p.energy < COSTS[kind] || !a || !int(a.x, n) || !int(a.y, n)) return false;
    const team = this.players.filter(q => this.allies(p, q)).map(q => q.id);
    const pay = () => { p.energy -= COSTS[kind]; p.powersUsed++; this.powerUsed = true; };
    if (kind === 'radar') {
      if (a.x > n - 3 || a.y > n - 3) return false;
      let count = 0;
      for (const q of this.players) if (!this.allies(p, q)) for (const s of q.ships)
        cellsOf(s).forEach(([x, y], i) => { if (!s.hits[i] && x >= a.x && x < a.x + 3 && y >= a.y && y < a.y + 3) count++; });
      pay(); this.emit({ t: 'radar', to: [id], x: a.x, y: a.y, count });
    } else if (kind === 'shield') {
      const at = this.shipAt(a.x, a.y);
      if (!at || at[0] !== p || at[1].hits[at[2]] || at[1].shields[at[2]]) return false;
      at[1].shields[at[2]] = true; pay(); this.emit({ t: 'shield', to: team, x: a.x, y: a.y });
    } else if (kind === 'move') {
      const s = p.ships.find(s => s.type === a.type);
      if (!s || s.hits.some(Boolean)) return false;
      const occ = this.occupied(s);
      const ok = cellsOf({ x: a.x, y: a.y, h: !!a.h, len: s.len }).every(([x, y]) =>
        x < n && y < n && !occ.has(key(x, y)) && !this.marks.has(key(x, y)));
      // uma tentativa por turno: a recusa não informa o motivo e não custa energia
      if (!ok) { this.powerUsed = true; this.emit({ t: 'denied', to: [id] }); return false; }
      Object.assign(s, { x: a.x, y: a.y, h: !!a.h }); s.shields.fill(false); pay(); this.emit({ t: 'moved', to: team, id, type: s.type });
    } else {
      if (a.x > n - 2 || a.y > n - 2) return false;
      pay(); p.shots++; this.shotInRound = true;
      const cells = [[0, 0], [1, 0], [0, 1], [1, 1]].map(([dx, dy]) => this.impact(p, a.x + dx, a.y + dy)).filter(Boolean);
      this.emit({ t: 'shot', by: id, bomb: true, cells });
      this.checkElim(now); this.nextTurn(now);
    }
    return true;
  }
  fog(id: string, x: number, y: number) {
    const p = this.get(id);
    if (this.phase !== 'playing' || !this.cfg.ghosts || !p || p.alive || p.fogRound === this.round) return false;
    if (!int(x, this.size - 2) || !int(y, this.size - 2)) return false;
    p.fogRound = this.round; this.fogs.push({ x, y, until: this.round + 1 }); this.emit({ t: 'fog', x, y, by: id }); return true;
  }
  tick(now = Date.now()) {
    if (this.phase === 'placing' && now >= this.deadline) this.start(now);
    else if (this.phase === 'playing') {
      if (this.endsAt && now >= this.endsAt) this.finish(now, 'time');
      else if (now >= this.deadline) this.nextTurn(now);
    }
  }
  intact(p: PState) { return p.ships.reduce((n, s) => n + s.hits.filter(h => !h).length, 0); }
  ranking() {
    const teams = [...new Set(this.players.map(p => p.team))].map(t => {
      const m = this.players.filter(p => p.team === t);
      return { team: t, ids: m.map(p => p.id), score: m.reduce((a, p) => a + p.score, 0),
        sunk: m.reduce((a, p) => a + p.sunk, 0), intact: m.reduce((a, p) => a + this.intact(p), 0) };
    });
    return teams.sort((a, b) => b.score - a.score || b.sunk - a.sunk || b.intact - a.intact);
  }
  finish(now: number, reason: string) {
    if (this.phase === 'over') return;
    const alive = [...new Set(this.players.filter(p => p.alive).map(p => p.team))];
    if (alive.length === 1) this.players.find(p => p.team === alive[0] && p.alive)!.score += 5;
    this.phase = 'over'; this.deadline = now;
    const r = this.ranking(); const top = r[0];
    this.winners = r.filter(t => t.score === top.score && t.sunk === top.sunk && t.intact === top.intact).flatMap(t => t.ids);
    this.emit({ t: 'over', reason });
  }
  /* ---------- o que cada um pode ver ---------- */
  view(id: string, now = Date.now()) {
    const me = this.get(id)!; const over = this.phase === 'over';
    return {
      phase: this.phase, size: this.size, cfg: this.cfg, turn: this.current(), round: this.round, you: id,
      left: Math.max(0, this.deadline - now), gameLeft: this.endsAt ? Math.max(0, this.endsAt - now) : null,
      duration: this.startedAt ? (over ? this.deadline : now) - this.startedAt : 0,
      shotsThisTurn: this.shotsThisTurn, powerUsed: this.powerUsed, fogRound: me.fogRound,
      marks: [...this.marks].map(([k, m]) => [...k.split(',').map(Number), m] as [number, number, Mark]),
      fogs: this.fogs.map(f => ({ x: f.x, y: f.y })), winners: this.winners,
      players: this.players.map(p => {
        const mine = this.allies(me, p);
        return { id: p.id, name: p.name, color: p.color, team: p.team, score: p.score, alive: p.alive, ready: p.ready,
          sunk: p.sunk, left: p.ships.filter(s => !s.hits.every(Boolean)).length,
          energy: mine ? p.energy : undefined,
          stats: over ? { shots: p.shots, hits: p.hitsMade, powers: p.powersUsed, intact: this.intact(p) } : undefined,
          ships: p.ships.filter(s => mine || over || s.hits.every(Boolean)).map(s => ({
            type: s.type, x: s.x, y: s.y, h: s.h, len: s.len, hits: [...s.hits], shields: mine ? [...s.shields] : undefined })),
        };
      }),
    };
  }
}
export type View = ReturnType<Game['view']>;
