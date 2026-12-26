import type { View } from '../../shared/rules';
import { store } from './settings';
export const EMPTY = { games: 0, wins: 0, losses: 0, points: 0, best: 0, sunk: 0, shots: 0, hits: 0, powers: 0, team: 0, seconds: 0, radar: 0, subs: 0, ach: [] as string[] };
export const loadStats = () => ({ ...EMPTY, ...store.get('stats', EMPTY) });
export const ACH: Record<string, string> = {
  'Terror dos Mares': 'Fazer 15 pontos ou mais numa partida', 'Mestre da Precisão': 'Acertar metade dos tiros (mínimo de 8)',
  'Último Sobrevivente': 'Ser o único com navios no fim', 'Estrategista Naval': 'Usar 4 poderes numa partida', 'Fantasma dos Oceanos': 'Vencer depois de eliminado',
  'Almirante': 'Vencer 10 partidas', 'Caçador de Submarinos': 'Afundar 5 submarinos no total', 'Rei do Radar': 'Usar o radar 10 vezes no total',
  'Mestre da Destruição': 'Afundar 4 navios numa partida', 'Sobrevivente Improvável': 'Vencer com uma só casa intacta' };
export function record(v: View, radar: number, subs: number) {
  const s = loadStats(); const me = v.players.find(p => p.id === v.you)!; const st = me.stats!; const won = v.winners.includes(me.id);
  s.games++; won ? s.wins++ : s.losses++; s.points += me.score; s.best = Math.max(s.best, me.score); s.sunk += me.sunk;
  s.shots += st.shots; s.hits += st.hits; s.powers += st.powers; if (v.cfg.teamSize > 1) s.team++; s.seconds += Math.round(v.duration / 1000);
  s.radar += radar; s.subs += subs;
  const alive = v.players.filter(p => p.alive);
  const got = [me.score >= 15 && 'Terror dos Mares', st.shots >= 8 && st.hits / st.shots >= 0.5 && 'Mestre da Precisão',
    alive.length === 1 && alive[0].id === me.id && 'Último Sobrevivente', st.powers >= 4 && 'Estrategista Naval', won && !me.alive && 'Fantasma dos Oceanos',
    s.wins >= 10 && 'Almirante', s.subs >= 5 && 'Caçador de Submarinos', s.radar >= 10 && 'Rei do Radar', me.sunk >= 4 && 'Mestre da Destruição',
    won && st.intact === 1 && 'Sobrevivente Improvável'].filter((a): a is string => !!a && !s.ach.includes(a));
  s.ach.push(...got); store.set('stats', s); return got;
}
