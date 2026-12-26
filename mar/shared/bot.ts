import { View, cellsOf, Cell } from './rules';
export type Level = 'facil' | 'normal' | 'dificil';
export type BotAction = { kind: 'fire'; x: number; y: number } | { kind: 'power'; power: 'radar' | 'shield' | 'bomb'; x: number; y: number };
/** O bot recebe exatamente a mesma visão que um jogador humano: não há como trapacear. */
export function botMove(v: View, level: Level, memory: Map<string, number>, rnd = Math.random): BotAction {
  const n = v.size; const k = (x: number, y: number) => x + ',' + y;
  const marks = new Map(v.marks.map(([x, y, m]) => [k(x, y), m]));
  const me = v.players.find(p => p.id === v.you)!;
  const blocked = new Set<string>(); const sunk = new Set<string>();
  for (const p of v.players) for (const s of p.ships) for (const [x, y] of cellsOf(s))
    if (p.team === me.team) blocked.add(k(x, y)); else if (s.hits.every(Boolean)) sunk.add(k(x, y));
  const free = (x: number, y: number) => x >= 0 && y >= 0 && x < n && y < n && !blocked.has(k(x, y)) && !marks.has(k(x, y));
  const open: Cell[] = []; for (let x = 0; x < n; x++) for (let y = 0; y < n; y++) if (free(x, y)) open.push([x, y]);
  if (!open.length) for (let x = 0; x < n; x++) for (let y = 0; y < n; y++) if (!blocked.has(k(x, y)) && marks.get(k(x, y)) !== 'hit') open.push([x, y]);
  const pick = <T>(a: T[]) => a[Math.floor(rnd() * a.length)];
  const score = ([x, y]: Cell) => {
    let s = rnd();
    if (level === 'facil' && rnd() < 0.7) return s;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const a = k(x + dx, y + dy);
      if (marks.get(a) === 'hit' && !sunk.has(a)) {
        s += 10; const b = k(x + 2 * dx, y + 2 * dy);
        if (level === 'dificil' && marks.get(b) === 'hit' && !sunk.has(b)) s += 10;
      }
    }
    if (level === 'dificil') {
      if ((x + y) % 2 === 0) s += 1;
      s += (memory.get(k(x, y)) || 0);
    }
    return s;
  };
  const best = open.map(c => [score(c), c] as [number, Cell]).sort((a, b) => b[0] - a[0])[0][1];
  if (v.cfg.powers && !v.powerUsed && level !== 'facil' && rnd() < 0.6) {
    const e = me.energy || 0;
    if (e >= 4) return { kind: 'power', power: 'bomb', x: Math.min(best[0], n - 2), y: Math.min(best[1], n - 2) };
    if (e >= 2 && rnd() < 0.3) {
      const own = me.ships.flatMap(s => cellsOf(s).filter((_, i) => !s.hits[i] && !s.shields![i]));
      if (own.length && rnd() < 0.5) { const [x, y] = pick(own); return { kind: 'power', power: 'shield', x, y }; }
      return { kind: 'power', power: 'radar', x: Math.floor(rnd() * (n - 2)), y: Math.floor(rnd() * (n - 2)) };
    }
  }
  return { kind: 'fire', x: best[0], y: best[1] };
}
