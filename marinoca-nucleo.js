/* Marinoca Fome Fome on-line: regras da partida com várias Marinas.
 * O mesmo arquivo roda no servidor (que manda) e no aparelho (só para adiantar o próprio passo). */
(function (raiz, f) { if (typeof module === 'object' && module.exports) module.exports = f(); else raiz.MNucleo = f(); })(typeof self !== 'undefined' ? self : this, function () {
'use strict';
const DX = [1, 0, -1, 0], DY = [0, 1, 0, -1];
const COMIDAS = ['charuto', 'feijao', 'noite', 'picole', 'forma', 'pimenta', 'acaraje', 'empanada', 'cerveja', 'catuaba', 'coxinha', 'brigadeiro', 'queijo', 'acai'];
const CORES = ['#ff3d8b', '#35d9ff', '#ffd23c', '#3df5a6', '#ff8a3d', '#b57bff', '#ff4b4b', '#6f9bff'];
const NOMES_COR = ['rosa', 'azul', 'amarela', 'verde', 'laranja', 'lilás', 'vermelha', 'anil'];
const MODOS = { juntas: 'Labirinto: juntas', disputa: 'Labirinto: disputa', cada: 'Cobrinha: cada uma por si', times: 'Cobrinha: times' };
const DIFS = [{ nome: 'Calma', vel: 3.6, cac: .74, n: 2, forca: 9, passo: 270, erro: .45 }, { nome: 'Normal', vel: 4.2, cac: .84, n: 3, forca: 7, passo: 225, erro: .25 }, { nome: 'Intensa', vel: 4.7, cac: .93, n: 4, forca: 5, passo: 185, erro: .1 }];
/* juntas: o que aperta a partida em cada dificuldade (ajustado por simulação) */
const JUNTAS = [
  { extra: 1, resgate: 0, prats: 2, pp: .5, cac: .84, erro: .7, max: 8 },
  { extra: 2, resgate: 7, prats: 3, pp: .6, cac: .95, erro: .4, max: 8 },
  { extra: 3, resgate: 6, prats: 4, pp: .8, cac: 1, erro: .15, max: 10 }];
const MARCO_PERUCA = { lab: 5, cob: 12 }, marco = modo => MARCO_PERUCA[ehLab(modo) ? 'lab' : 'cob'];
const MAXFASE = 30, TEMPO = { disputa: 120, cada: 150, times: 150 };
const ehLab = m => m === 'juntas' || m === 'disputa';
/* novidades de cada fase (as mesmas do jogo sozinho). Porta, espelho, holofote, comida fujona e terremoto ainda não valem on-line */
const FASES = ['', '', 'portal', 'esteira', 'escuro', 'porta', 'chuva', 'gelo', 'trio', 'chefe portal', 'chuva portal', 'trio esteira', 'espelho', 'vento', 'holofote', 'sumico', 'gelo portal', 'porta escuro', 'espelho chuva', 'chefe escuro', 'ritmo', 'fuga', 'escuro chuva relampago', 'esteira porta portal', 'terremoto porta', 'gelo vento', 'holofote espelho', 'trio sumico', 'trio portal esteira ritmo', 'chefe trio porta portal'];
const ONLINE = ['portal', 'esteira', 'escuro', 'chuva', 'gelo', 'trio', 'vento', 'sumico', 'ritmo', 'chefe', 'relampago'];
const mecs = fase => (FASES[fase - 1] || '').split(' ').filter(m => ONLINE.includes(m));

function sorteio(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296 } }

/* ---------- mapas ---------- */
function labirinto(fase) {
  const C = 13, L = 17, R = sorteio(911 + fase * 7919), m = new Array(C * L).fill(1), idx = (x, y) => y * C + x;
  const set = (x, y, v = 0) => { m[idx(x, y)] = v; m[idx(C - 1 - x, y)] = v };
  const visto = new Set(['1,1']), pilha = [[1, 1]]; set(1, 1);
  while (pilha.length) {
    const [x, y] = pilha[pilha.length - 1];
    const v = [0, 1, 2, 3].map(d => [x + DX[d] * 2, y + DY[d] * 2]).filter(([a, b]) => a >= 1 && a <= 5 && b >= 1 && b <= L - 2 && !visto.has(a + ',' + b));
    if (!v.length) { pilha.pop(); continue }
    const [a, b] = v[Math.floor(R() * v.length)]; visto.add(a + ',' + b); set((x + a) / 2, (y + b) / 2); set(a, b); pilha.push([a, b])
  }
  const livres = [1, 3, 5, 7, 9, 11, 13, 15].sort(() => R() - .5).slice(0, 3); [...livres, 13].forEach(y => set(6, y));
  const viz = (x, y) => [0, 1, 2, 3].filter(d => { const a = x + DX[d], b = y + DY[d]; return a >= 0 && a < C && b >= 0 && b < L && !m[idx(a, b)] }).length;
  for (let y = 1; y < L - 1; y += 2) for (let x = 1; x <= 5; x += 2) { let g = 0; while (viz(x, y) < 2 && g++ < 8) { const d = Math.floor(R() * 4), a = x + DX[d], b = y + DY[d]; if (a >= 1 && a <= 6 && b >= 1 && b <= L - 2 && m[idx(a, b)]) set(a, b) } }
  for (let y = 7; y <= 9; y++) for (let x = 5; x <= 6; x++) set(x, y);
  const tunel = fase % 2 ? 11 : 5; set(0, tunel); set(1, tunel);
  for (let y = 1; y < L - 1; y++) for (let x = 1; x <= 6; x++) { let g = 0; while (!m[idx(x, y)] && y !== tunel && viz(x, y) < 2 && g++ < 20) { const d = Math.floor(R() * 4), a = x + DX[d], b = y + DY[d]; if (a >= 1 && a <= 6 && b >= 1 && b <= L - 2 && m[idx(a, b)]) set(a, b) } }
  return { cols: C, rows: L, m, tunel };
}
/* cavaletes da arena, em 4 cantos espelhados, sem tampar as saídas */
function arena(fase, dif, n) {
  const C = n > 4 ? 19 : 15, L = n > 4 ? 25 : 21, R = sorteio(77 + fase * 3301), o = new Set(), idx = (x, y) => y * C + x;
  const reservado = new Set(); for (const s of saidas(C, L)) for (let k = -1; k <= 6; k++) for (let q = -1; q <= 1; q++) reservado.add((s.x + DX[s.d] * k - DY[s.d] * q) + ',' + (s.y + DY[s.d] * k + DX[s.d] * q));
  const conexo = () => {
    let ini = -1; for (let i = 0; i < C * L && ini < 0; i++) if (!o.has(i)) ini = i;
    const v = new Set([ini]), f = [ini];
    while (f.length) { const k = f.pop(), x = k % C, y = k / C | 0; let s = 0; for (let d = 0; d < 4; d++) { const a = x + DX[d], b = y + DY[d]; if (a < 0 || b < 0 || a >= C || b >= L || o.has(idx(a, b))) continue; s++; if (!v.has(idx(a, b))) { v.add(idx(a, b)); f.push(idx(a, b)) } } if (s < 2) return false }
    return v.size === C * L - o.size
  };
  const alvo = fase === 1 ? 0 : Math.min(2 + Math.floor(fase / 2) + dif * 2, 18);
  let g = 0;
  while (o.size < alvo * 4 && g++ < 900) {
    const x = 1 + Math.floor(R() * (C / 2 - 1)), y = 1 + Math.floor(R() * (L / 2 - 1));
    const q = [[x, y], [C - 1 - x, y], [x, L - 1 - y], [C - 1 - x, L - 1 - y]];
    if (q.some(([a, b]) => reservado.has(a + ',' + b) || o.has(idx(a, b)))) continue;
    q.forEach(([a, b]) => o.add(idx(a, b))); if (!conexo()) q.forEach(([a, b]) => o.delete(idx(a, b)))
  }
  const m = new Array(C * L).fill(0); o.forEach(k => m[k] = 1);
  return { cols: C, rows: L, m, tunel: -1 };
}
function saidas(C, L) { return [{ x: 2, y: 4, d: 1 }, { x: C - 3, y: L - 5, d: 3 }, { x: C - 3, y: 4, d: 1 }, { x: 2, y: L - 5, d: 3 }, { x: 5, y: 1, d: 0 }, { x: C - 6, y: L - 2, d: 2 }, { x: C - 6, y: 1, d: 2 }, { x: 5, y: L - 2, d: 0 }] }

/* ---------- movimento no labirinto (também usado pela previsão no aparelho) ---------- */
function pode(map, x, y, d) { const a = x + DX[d], b = y + DY[d]; if (b === map.tunel && (a < 0 || a >= map.cols)) return true; return a >= 0 && a < map.cols && b >= 0 && b < map.rows && !map.m[b * map.cols + a] }
function anda(map, e, dist, escolhe, chegou) {
  let resta = dist, g = 0;
  while (resta > 0 && g++ < 4) {
    if (!e.mov) { const d = escolhe(); if (d == null || !pode(map, e.x, e.y, d)) return; e.d = d; e.mov = true; e.tp = 0 }
    const q = Math.min(resta, 1 - e.tp); e.tp += q; resta -= q;
    if (e.tp >= 1 - 1e-9) { e.x = (e.x + DX[e.d] + map.cols) % map.cols; e.y += DY[e.d]; e.tp = 0; e.mov = false; if (chegou && chegou() === false) return }
  }
}
/* meia-volta na hora; curva pedida um pouco depois da esquina ainda vale (compensa a demora da rede) */
function vira(map, e) {
  const w = e.quer; if (w == null || !e.mov || w === e.d) return;
  if (w === (e.d + 2) % 4) { e.x = (e.x + DX[e.d] + map.cols) % map.cols; e.y += DY[e.d]; e.d = w; e.tp = 1 - e.tp }
  else if (e.tp < .4 && pode(map, e.x, e.y, w)) e.d = w;
}
function andaJogadora(map, e, dist, chegou) {
  const noGelo = () => !!(map.gelos && map.gelos[e.y * map.cols + e.x]);
  if (!noGelo()) vira(map, e);
  anda(map, e, dist, () => noGelo() && e.quer != null && pode(map, e.x, e.y, e.d) ? e.d : e.quer != null && pode(map, e.x, e.y, e.quer) ? e.quer : e.quer != null && pode(map, e.x, e.y, e.d) ? e.d : null, () => {
    const s = portal(map, e.x, e.y); if (s) { e.x = s[0]; e.y = s[1] }
    return chegou ? chegou() : true;
  });
}
function portal(map, x, y) { const p = map.portais; if (p && p.length) for (let i = 0; i < 2; i++) if (p[i][0] === x && p[i][1] === y) return p[1 - i]; return null }
/* quanto o chão acelera ou segura quem está em (x,y) indo para d */
function chao(map, vento, pocas, x, y, d) {
  const k = y * map.cols + x, e = map.est && map.est[k]; let f = 1;
  if (e === d) f = 1.5; else if (e === (d + 2) % 4) f = .65;
  if (pocas && pocas[k]) f *= .6; if (map.gelos && map.gelos[k]) f *= 1.2;
  if (vento != null) f *= d === vento ? 1.25 : d === (vento + 2) % 4 ? .8 : 1;
  return f;
}
const pos = e => [e.x + (e.mov ? DX[e.d] * e.tp : 0), e.y + (e.mov ? DY[e.d] * e.tp : 0)];
function velocidade(G, p) { return (G.map ? chao(G.map, G.vento, G.pocas, p.x, p.y, p.d) : 1) * DIFS[G.dif].vel * (p.peruca ? 1.08 : 1) * (p.turbo > 0 ? 1.4 : 1) * (G.dancaDe >= 0 || G.lentoDe >= 0 && G.lentoDe !== p.i ? .72 : 1) }

/* ---------- novidades da fase ---------- */
/* no labirinto, o gelo não pode prender ninguém: toda casa continua alcançável, de ida e volta */
function geloPassa(map) {
  const C = map.cols, saidas = (x, y, d) => map.gelos[y * C + x] && pode(map, x, y, d) ? [d] : [0, 1, 2, 3].filter(q => pode(map, x, y, q));
  const ini = (13 * C + 6) * 4 + 2, est = new Map([[ini, []]]), fila = [[6, 13, 2]];
  for (let i = 0; i < fila.length; i++) { const [x, y, d] = fila[i]; for (const q of saidas(x, y, d)) { const a = (x + DX[q] + C) % C, b = y + DY[q], k = (b * C + a) * 4 + q; if (!est.has(k)) { est.set(k, []); fila.push([a, b, q]) } est.get(k).push((y * C + x) * 4 + d) } }
  const casas = new Set([...est.keys()].map(k => k >> 2));
  for (let y = 0; y < map.rows; y++) for (let x = 0; x < C; x++) if (!map.m[y * C + x] && !(x >= 4 && x <= 8 && y >= 6 && y <= 10) && !casas.has(y * C + x)) return false;
  const volta = new Set([ini]), f = [ini]; while (f.length) for (const k of est.get(f.pop())) if (!volta.has(k)) { volta.add(k); f.push(k) }
  return volta.size === est.size;
}
function monta(map, fase, lab) {
  const m = mecs(fase), tem = n => m.includes(n), R = sorteio(4242 + fase * 131 + (lab ? 0 : 7)), { cols: C, rows: L } = map, usada = new Set(), sorte = n => Math.floor(R() * n);
  map.mecs = m; map.est = {}; map.gelos = {}; map.portais = [];
  const inicios = lab ? [[6, 13], [1, 1], [11, 1], [1, 15], [11, 15], [3, 13], [9, 13], [6, 1]].map(([x, y]) => ({ x, y })) : saidas(C, L);
  const livre = (x, y) => x > 0 && y > 0 && x < C - 1 && y < L - 1 && !map.m[y * C + x] && !usada.has(y * C + x) && !inicios.some(s => Math.abs(s.x - x) + Math.abs(s.y - y) < 3) && !(lab && (y === map.tunel || x >= 4 && x <= 8 && y >= 6 && y <= 10 || (x === 1 || x === 11) && (y === 3 || y === 13)));
  const casas = () => { const l = []; for (let y = 1; y < L - 1; y++) for (let x = 1; x < C - 1; x++) if (livre(x, y)) l.push([x, y]); return l };
  if (tem('portal')) { const l = casas(), de = l.filter(([x, y]) => x < C / 2 - 1 && y < L / 2 - 1), para = l.filter(([x, y]) => x > C / 2 && y > L / 2); if (de.length && para.length) { const a = de[sorte(de.length)], b = para[sorte(para.length)]; map.portais = [a, b]; usada.add(a[1] * C + a[0]); usada.add(b[1] * C + b[0]) } }
  if (tem('esteira')) for (let n = 0, t = 0; n < (lab ? 5 : 7) && t < 300; t++) {
    const l = casas(); if (!l.length) break; const [x, y] = l[sorte(l.length)], d = sorte(4), tr = [[x, y]];
    for (let i = 1; i < 4; i++) { const a = x + DX[d] * i, b = y + DY[d] * i; if (!livre(a, b)) break; tr.push([a, b]) }
    if (tr.length < 3) continue; n++; for (const [a, b] of tr) { map.est[b * C + a] = d; usada.add(b * C + a) }
  }
  if (tem('gelo')) for (let n = 0, t = 0; n < (lab ? 6 : 4) && t < 300; t++) {
    const l = casas(); if (!l.length) break; const [x, y] = l[sorte(l.length)], bloco = [];
    if (lab) { const d = sorte(2); for (let i = 0; i < 3; i++) { const a = x + DX[d] * i, b = y + DY[d] * i; if (livre(a, b)) bloco.push(b * C + a) } }
    else for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) if (livre(x + i, y + j)) bloco.push((y + j) * C + x + i);
    if (bloco.length < 2) continue; bloco.forEach(k => map.gelos[k] = 1); if (lab && !geloPassa(map)) { bloco.forEach(k => delete map.gelos[k]); continue } n++; bloco.forEach(k => usada.add(k))
  }
  return map;
}
/* chuva de tinta, trio elétrico, ventania: o que muda durante a partida */
function clima(G, dt) {
  const map = G.map, m = map.mecs, lab = ehLab(G.modo), { cols: C, rows: L } = map, vivas = G.players.filter(p => p.vivo && !p.fora);
  const alguem = () => vivas[Math.floor(G.rnd() * vivas.length)];
  if (m.includes('vento')) { G.tVento -= dt; if (G.tVento <= 0) { G.tVento = 6; G.vento = ((G.vento ?? Math.floor(G.rnd() * 4)) + 1 + Math.floor(G.rnd() * 3)) % 4; G.ev.push({ t: 'vento', d: G.vento }) } }
  if (m.includes('chuva') || !lab && m.includes('chefe')) {
    G.tChuva -= dt;
    if (G.tChuva <= 0 && vivas.length) {
      G.tChuva = m.includes('chuva') ? 1.3 : 3;
      for (let i = 0; i < 20; i++) { const q = alguem(), x = Math.max(0, Math.min(C - 1, q.x + Math.floor(G.rnd() * 9) - 4)), y = Math.max(0, Math.min(L - 1, q.y + Math.floor(G.rnd() * 9) - 4)); if (!map.m[y * C + x]) { G.pingos.push({ x, y, t: 1.1 }); break } }
    }
    G.pingos = G.pingos.filter(q => { q.t -= dt; if (q.t <= 0) { G.pocas[q.y * C + q.x] = 5; return false } return true });
  }
  for (const k in G.pocas) { G.pocas[k] -= dt; if (G.pocas[k] <= 0) delete G.pocas[k] }
  if (m.includes('trio')) {
    if (!G.trio) { G.tTrio -= dt; if (G.tTrio <= 0 && vivas.length) { const d = G.rnd() < .5 ? 1 : -1; G.trio = { y: alguem().y, aviso: 2.1, d, x: d > 0 ? -3 : C + 2 } } }
    else if (G.trio.aviso > 0) { G.trio.aviso -= dt; if (G.trio.aviso <= 0) G.ev.push({ t: 'trio' }) }
    else {
      const t = G.trio; t.x += t.d * 9 * dt;
      for (const p of vivas) { const [a, b] = lab ? pos(p) : [p.x, p.y]; if (Math.abs(b - t.y) < .6 && Math.abs(a - t.x) < 1.5 && p.inv <= 0 && !(lab && p.forte > 0)) { if (lab) derruba(G, p); else if (p.escudo) { p.escudo = 0; p.inv = 1.5; G.ev.push({ t: 'escudo', i: p.i }) } else cai(G, p) } }
      if (t.x < -5 || t.x > C + 4) { G.trio = null; G.tTrio = 7 }
    }
  }
}

/* ---------- partida ---------- */
function cria(cfg, lista, rnd) {
  const lab = ehLab(cfg.modo), D = DIFS[cfg.dif];
  const map = monta(lab ? labirinto(cfg.fase) : arena(cfg.fase, cfg.dif, lista.length), cfg.fase, lab);
  const G = { modo: cfg.modo, dif: cfg.dif, fase: cfg.fase, map, rnd: rnd || Math.random, t: 0, resta: TEMPO[cfg.modo] || 0, fim: null, vidas: 3, players: [], ghosts: [], foods: [], dots: null, total: 0, forca: 0, gelo: 0, lento: 0, lentoDe: -1, dancaDe: -1, danca: 0, repoe: 0, caidaGeral: 0, ev: [], saco: [], vento: null, tVento: 2.5, pocas: {}, pingos: [], tChuva: 1.5, trio: null, tTrio: 6, parado: false };
  lista.forEach((q, i) => G.players.push(novaJogadora(G, i, q)));
  if (lab) {
    const C = map.cols; G.dots = new Array(C * map.rows).fill(0);
    for (let y = 0; y < map.rows; y++) for (let x = 0; x < C; x++) if (!map.m[y * C + x] && !(x >= 5 && x <= 7 && y >= 7 && y <= 9) && !(x === 6 && y === 13)) G.dots[y * C + x] = 1;
    for (const [x, y] of [[1, 3], [11, 3], [1, 13], [11, 13]]) { let k = y * C + x; if (map.m[k]) k = (y - (y > 8 ? 0 : 2)) * C + x; if (!map.m[k]) G.dots[k] = 2 }
    for (const [x, y] of map.portais) G.dots[y * C + x] = 0;
    G.total = G.dots.filter(v => v).length; G.cheio = G.dots.slice();
    /* juntas: quanto mais Marinas, mais prateleiras da despensa para encher */
    const J = JUNTAS[cfg.dif], juntas = G.modo === 'juntas';
    G.prat = 1; G.prats = juntas ? J.prats + Math.floor((lista.length - 1) / 4) : 0;
    /* juntas: quanto mais Marinas (e mais adiante a fase), mais perseguidores */
    const n = juntas ? Math.min(J.max, D.n + J.extra + Math.floor((lista.length - 1) * J.pp) + Math.floor((cfg.fase - 1) / 10)) : Math.min(4, D.n + (lista.length >= 5 ? 1 : 0));
    for (let i = 0; i < n; i++) { const casa = [[6, 7], [5, 7], [7, 7], [6, 8]][i % 4]; G.ghosts.push({ tipo: i % 4, casa, x: casa[0], y: casa[1], d: 2, tp: 0, mov: false, espera: 2 + i * (juntas ? 1.5 : 2.2), susto: false }) }
    if (map.mecs.includes('chefe') && G.ghosts.length) { const c = G.ghosts[(Math.floor(cfg.fase / 10) - 1) % G.ghosts.length]; c.chefe = true; c.hp = c.max = 3 + Math.floor(cfg.fase / 10) - 1 }
    for (let i = 0; i < 5; i++) poeComida(G);
  } else for (let i = 0; i < Math.max(3, Math.ceil(lista.length * .75) + 1); i++) poeComida(G);
  return G;
}
function novaJogadora(G, i, q) {
  const p = { i, nome: q.nome, bot: !!q.bot, time: i % 2, pts: 0, comidas: 0, derrubou: 0, salvou: 0, vivo: true, espera: 0, inv: 2, escudo: 0, turbo: 0, forte: 0, ima: 0, noite: 0, peruca: false, quer: null, fora: false };
  nasce(G, p); return p;
}
function nasce(G, p) {
  p.vivo = true; p.inv = 2; p.turbo = p.forte = p.ima = p.noite = 0; p.quer = null;
  if (ehLab(G.modo)) { const s = [[6, 13], [1, 1], [11, 1], [1, 15], [11, 15], [3, 13], [9, 13], [6, 1]][p.i]; const c = vizinhaLivre(G.map, s[0], s[1]); Object.assign(p, { x: c[0], y: c[1], d: p.i % 2 ? 2 : 0, tp: 0, mov: false }) }
  else {
    const S = saidas(G.map.cols, G.map.rows), ordem = [p.i, ...S.keys()];
    const ocupada = (x, y) => G.players.some(o => o !== p && o.vivo && o.cells && o.cells.some(c => Math.abs(c[0] - x) < 3 && Math.abs(c[1] - y) < 3));
    const s = S[ordem.find(k => !ocupada(S[k].x, S[k].y)) ?? p.i];
    p.cells = [[s.x, s.y], [s.x, s.y], [s.x, s.y]]; p.antes = p.cells.map(c => c.slice()); p.tipos = [sorteia(G), sorteia(G)];
    p.d = s.d; p.quer = s.d; p.fila = []; p.acum = 0; p.cresce = 0; p.preso = 0;
    p.x = s.x; p.y = s.y;
  }
}
function vizinhaLivre(map, x, y) { for (let r = 0; r < 8; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) { const a = x + dx, b = y + dy; if (a >= 0 && b >= 0 && a < map.cols && b < map.rows && !map.m[b * map.cols + a]) return [a, b] } return [1, 1] }
function sorteia(G) { if (!G.saco.length) { G.saco = COMIDAS.map((_, i) => i); for (let i = G.saco.length - 1; i > 0; i--) { const j = Math.floor(G.rnd() * (i + 1)); [G.saco[i], G.saco[j]] = [G.saco[j], G.saco[i]] } } return G.saco.pop() }
function poeComida(G) {
  const { cols: C, rows: L, m } = G.map, l = [], oc = new Set();
  if (!ehLab(G.modo)) for (const p of G.players) if (p.vivo && p.cells) p.cells.forEach(c => oc.add(c[1] * C + c[0]));
  for (let y = 0; y < L; y++) for (let x = 0; x < C; x++) {
    const k = y * C + x; if (m[k] || oc.has(k) || G.foods.some(f => Math.abs(x - f.x) + Math.abs(y - f.y) < 3)) continue;
    if (ehLab(G.modo) && (G.dots[k] === 2 || (x >= 5 && x <= 7 && y >= 7 && y <= 9) || x < 1 || x > C - 2)) continue;
    if (G.players.some(p => Math.abs(x - p.x) + Math.abs(y - p.y) < 4)) continue;
    l.push([x, y])
  }
  const f = l.filter(([x, y]) => !G.map.portais.some(q => q[0] === x && q[1] === y));
  if (f.length) { const [x, y] = f[Math.floor(G.rnd() * f.length)]; G.foods.push({ x, y, tipo: sorteia(G) }) }
}
function soma(G, p, n) { p.pts += n * (p.peruca ? 2 : 1) * (p.noite > 0 ? 2 : 1); }
function come(G, p, tipo) {
  const id = COMIDAS[tipo], lab = ehLab(G.modo); let pts = 100; p.comidas++;
  if (id === 'feijao') { if (lab) p.forte = 6; else p.escudo = 1 }
  else if (id === 'noite') { p.noite = 10; pts = 200 }
  else if (id === 'picole') { if (lab) G.gelo = 3.5; else { G.lento = 6; G.lentoDe = p.i } }
  else if (id === 'pimenta') { p.turbo = 7 }
  else if (id === 'acaraje') { if (lab) { G.forca = Math.max(G.forca, 4.5); assusta(G) } else pts = 250 }
  else if (id === 'empanada') { if (lab) p.ima = 6; else pts = 250 }
  else if (id === 'brigadeiro') { if (G.modo === 'juntas' && G.vidas < 5) G.vidas++; else if (!p.escudo) p.escudo = 1; else pts = 300 }
  else if (id === 'queijo') { pts = 200; if (!lab && p.cells.length > 5) { p.cells.length -= 2; p.antes.length = p.cells.length; p.tipos.length = p.cells.length - 1 } }
  else if (id === 'acai') { G.lento = 6; G.lentoDe = p.i }
  else if (id === 'cerveja' || id === 'catuaba') { G.danca = 1.6; G.dancaDe = p.i; pts = 300 }
  else pts = 200;
  soma(G, p, pts); G.ev.push({ t: 'come', i: p.i, c: tipo });
  /* a peruca é prêmio por juntar comidas */
  if (!p.peruca && p.comidas >= marco(G.modo)) { p.peruca = true; p.escudo = 1; G.ev.push({ t: 'peruca', i: p.i }) }
}

/* ---------- labirinto ---------- */
function dists(map, tx, ty) {
  const C = map.cols, v = new Int16Array(C * map.rows).fill(999), f = [ty * C + tx]; v[f[0]] = 0;
  for (let i = 0; i < f.length; i++) { const k = f[i], x = k % C, y = k / C | 0; for (let d = 0; d < 4; d++) { if (!pode(map, x, y, d)) continue; const q = (y + DY[d]) * C + (x + DX[d] + C) % C; if (v[q] > v[k] + 1) { v[q] = v[k] + 1; f.push(q) } } }
  return v;
}
function assusta(G) { for (const c of G.ghosts) if (c.espera <= 0 && !c.fora) { c.susto = true; if (c.mov) { c.x = (c.x + DX[c.d] + G.map.cols) % G.map.cols; c.y += DY[c.d]; c.d = (c.d + 2) % 4; c.tp = 1 - c.tp } } }
function volta(c) { c.x = c.casa[0]; c.y = c.casa[1]; c.tp = 0; c.mov = false; c.susto = false }
function decide(G, c) {
  const map = G.map, D = DIFS[G.dif]; let op = [0, 1, 2, 3].filter(d => pode(map, c.x, c.y, d));
  const sem = op.filter(d => d !== (c.d + 2) % 4); if (sem.length) op = sem;
  const vivas = G.players.filter(p => p.vivo && !p.fora);
  const perto = vivas.slice().sort((a, b) => Math.abs(a.x - c.x) + Math.abs(a.y - c.y) - Math.abs(b.x - c.x) - Math.abs(b.y - c.y));
  const a = perto[c.tipo % 2 && perto.length > 1 ? 1 : 0];
  if (!a || G.rnd() < Math.max(.03, D.erro * (G.modo === 'juntas' ? JUNTAS[G.dif].erro ?? 1 : 1) + (c.tipo === 2 ? .25 : c.tipo === 3 ? .15 : 0) - G.fase * .006) || c.susto && G.rnd() < .3) return op[Math.floor(G.rnd() * op.length)];
  const v = dists(map, a.x, a.y); let melhor = op[0], nota = null;
  for (const d of op) { const n = v[(c.y + DY[d]) * map.cols + (c.x + DX[d] + map.cols) % map.cols]; if (nota === null || (c.susto ? n > nota : n < nota)) { nota = n; melhor = d } }
  return melhor;
}
function derruba(G, p, por) {
  if (p.inv > 0 || !p.vivo) return;
  if (p.escudo) { p.escudo = 0; p.inv = 1.5; G.ev.push({ t: 'escudo', i: p.i }); return }
  p.vivo = false; p.turbo = p.forte = p.ima = 0; p.quer = null; p.mov = false; p.tp = 0;
  p.espera = G.modo === 'juntas' ? JUNTAS[G.dif].resgate || 12 : 3;
  if (G.modo === 'disputa') { const perde = Math.min(p.pts, 80); p.pts -= perde; if (por != null) { G.players[por].pts += perde + 100; G.players[por].derrubou++ } }
  G.ev.push({ t: 'caiu', i: p.i, por });
}
function passoLab(G, dt) {
  const map = G.map, C = map.cols, D = DIFS[G.dif];
  for (const p of G.players) {
    if (p.fora) continue;
    if (!p.vivo) {
      if (G.modo === 'juntas') {
        const quem = G.players.find(o => o.vivo && !o.fora && Math.hypot(...[pos(o)[0] - p.x, pos(o)[1] - p.y]) < .7);
        if (quem) { p.vivo = true; p.inv = 2.5; quem.salvou++; soma(G, quem, 150); G.ev.push({ t: 'salva', i: quem.i, j: p.i }); continue }
        p.espera -= dt;
        if (p.espera <= 0) {
          /* ninguém chegou a tempo: a volta custa uma vida do time (na Calma é de graça) */
          if (JUNTAS[G.dif].resgate) { G.vidas--; G.ev.push({ t: 'vida', i: p.i }); if (G.vidas <= 0) return termina(G, false) }
          nasce(G, p);
        }
      } else { p.espera -= dt; if (p.espera <= 0) nasce(G, p) }
      continue;
    }
    const come1 = k => { const v = G.dots[k]; if (!v) return; G.dots[k] = 0; if (v === 2) { G.forca = Math.max(2.5, D.forca - G.fase * .15); assusta(G); soma(G, p, 50); G.ev.push({ t: 'forca', i: p.i }) } else soma(G, p, 10) };
    /* os bots param em cada casa para pensar no próximo passo */
    andaJogadora(map, p, velocidade(G, p) * dt, () => { come1(p.y * C + p.x); return !p.bot });
    const [px, py] = pos(p), perto = (x, y, r) => Math.abs(px - x) < r && Math.abs(py - y) < r;
    if (p.ima > 0) for (let k = 0; k < G.dots.length; k++) if (G.dots[k] === 1 && perto(k % C, k / C | 0, 2.4)) come1(k);
    const q = G.foods.findIndex(f => perto(f.x, f.y, .65)); if (q >= 0) { const f = G.foods.splice(q, 1)[0]; G.repoe = 3; come(G, p, f.tipo) }
  }
  /* pimenta na disputa: quem comeu vira perseguidora */
  if (G.modo === 'disputa') for (const p of G.players) { if (!p.vivo || p.turbo <= 0 || p.fora) continue; const [a, b] = pos(p); for (const o of G.players) { if (o === p || !o.vivo || o.fora || o.turbo > 0) continue; const [c, d] = pos(o); if (Math.hypot(a - c, b - d) < .7) derruba(G, o, p.i) } }
  if (G.foods.length < 5) { G.repoe -= dt; if (G.repoe <= 0) { G.repoe = 2; poeComida(G) } }
  G.parado = map.mecs.includes('ritmo') && G.t % 6 < 1.8;
  for (const c of G.ghosts) {
    if (c.fora) continue;
    if (G.gelo <= 0 && !G.parado) {
      if (c.espera > 0) { c.espera -= dt; continue }
      const perdido = c.x <= 0 || c.x >= C - 1;
      anda(map, c, D.vel * (G.modo === 'juntas' ? JUNTAS[G.dif].cac + (G.fase - 1) * .001 : D.cac) * (c.susto ? .6 : perdido ? .7 : 1) * (G.lentoDe >= 0 ? .6 : 1) * (G.modo === 'juntas' ? 1 : 1 + (G.fase - 1) * .006) * chao(map, G.vento, G.pocas, c.x, c.y, c.d) * dt, () => decide(G, c));
    } else if (c.espera > 0) continue;
    const [x, y] = pos(c);
    for (const p of G.players) {
      if (!p.vivo || p.fora) continue;
      const [a, b] = pos(p); if (Math.abs(a - x) >= .68 || Math.abs(b - y) >= .68) continue;
      if (c.susto || p.forte > 0) {
        soma(G, p, 200); G.ev.push({ t: 'pegou', i: p.i });
        if (c.chefe && --c.hp <= 0) { c.fora = true; c.espera = 1e9; soma(G, p, 1000); G.ev.push({ t: 'chefe', i: p.i }) } else c.espera = 4;
        volta(c); break
      }
      if (G.gelo <= 0 && p.inv <= 0) { derruba(G, p); volta(c); c.espera = 2.5; break }
    }
  }
  if (G.modo === 'juntas') {
    const no = G.players.filter(p => !p.fora);
    if (no.length && no.every(p => !p.vivo)) {
      G.vidas--; G.ev.push({ t: 'vida' });
      if (G.vidas <= 0) return termina(G, false);
      no.forEach(p => nasce(G, p)); G.ghosts.forEach((c, i) => { volta(c); if (!c.fora) c.espera = 2 + i * 1.5 });
    }
  }
  const resta = G.dots.reduce((n, v) => n + (v ? 1 : 0), 0);
  /* acabaram os pingos: pinta outra leva (a disputa vai até o relógio zerar) */
  if (G.modo === 'disputa' ? resta < 15 : !resta && G.prat < G.prats) { if (G.modo === 'juntas') G.prat++; G.cheio.forEach((v, k) => { if (v) G.dots[k] = v }); G.ev.push({ t: 'leva' }) }
  else if (!resta) { if (G.modo === 'juntas') G.players.forEach(p => { if (!p.fora) soma(G, p, 500) }); termina(G, true) }
}

/* ---------- cobrinha ---------- */
function ocupada(G, p, x, y) {
  const { cols: C, rows: L, m } = G.map;
  if (x < 0 || y < 0 || x >= C || y >= L || m[y * C + x]) return { por: null };
  for (const o of G.players) {
    if (!o.vivo || o.fora) continue;
    if (G.modo === 'times' && o !== p && o.time === p.time) continue;
    const corpo = o === p && !(p.cresce > 0) ? o.cells.slice(0, -1) : o.cells;
    if (corpo.some(c => c[0] === x && c[1] === y)) return { por: o === p ? null : o.i };
  }
  return null;
}
function alvo(G, p, d) {
  let x = p.cells[0][0] + DX[d], y = p.cells[0][1] + DY[d];
  if (G.dif === 0) { x = (x + G.map.cols) % G.map.cols; y = (y + G.map.rows) % G.map.rows }
  return portal(G.map, x, y) || [x, y];
}
function passoSnake(G, p) {
  /* no gelo não se vira: a curva espera o chão firme */
  const liso = !!G.map.gelos[p.y * G.map.cols + p.x]; let d = p.fila.length && !liso ? p.fila[0] : p.d, n = alvo(G, p, d), bate = ocupada(G, p, n[0], n[1]);
  if (bate) {
    if (p.inv > 0 || p.escudo) {
      const saida = [(d + 1) % 4, (d + 3) % 4].find(q => !ocupada(G, p, ...alvo(G, p, q)));
      if (p.inv <= 0) { p.escudo = 0; p.inv = 1.2; G.ev.push({ t: 'escudo', i: p.i }) }
      p.fila = []; if (saida == null) { p.antes = p.cells.map(c => c.slice()); return } d = saida; n = alvo(G, p, d);
    } else { cai(G, p, bate.por); return }
  }
  if (!liso) p.fila.shift(); p.d = d;
  p.antes = p.cells.map(c => c.slice()); p.cells.unshift(n);
  if (p.cresce > 0) { p.cresce--; p.antes.push(p.antes[p.antes.length - 1].slice()) } else p.cells.pop();
  p.x = n[0]; p.y = n[1];
  const q = G.foods.findIndex(f => f.x === n[0] && f.y === n[1]);
  if (q >= 0) { const f = G.foods.splice(q, 1)[0]; if (p.cells.length < 40) { p.cresce++; p.tipos.push(f.tipo) } come(G, p, f.tipo) }
}
/* o cortejo de quem cai vira comida no chão */
function cai(G, p, por) {
  p.vivo = false; p.espera = 3; p.turbo = 0;
  if (por != null) { const o = G.players[por]; o.derrubou++; soma(G, o, 300) }
  const solta = p.cells.slice(1).filter((c, i) => i % 2 === 0).slice(0, 6);
  solta.forEach((c, i) => { if (G.foods.length < 30 && !G.foods.some(f => f.x === c[0] && f.y === c[1]) && !G.map.m[c[1] * G.map.cols + c[0]]) G.foods.push({ x: c[0], y: c[1], tipo: p.tipos[i * 2] ?? 0 }) });
  G.ev.push({ t: 'caiu', i: p.i, por, x: p.cells[0][0], y: p.cells[0][1] });
  p.cells = []; p.antes = [];
}
const passoMs = (G, p) => Math.max(120, DIFS[G.dif].passo - (G.fase - 1) * 2) * (p.turbo > 0 ? .75 : 1) * (G.lentoDe >= 0 && G.lentoDe !== p.i ? 1.3 : 1) / chao(G.map, G.vento, G.pocas, p.x, p.y, p.d);
function passoCob(G, dt) {
  for (const p of G.players) {
    if (p.fora) continue;
    if (!p.vivo) { p.espera -= dt; if (p.espera <= 0) nasce(G, p); continue }
    p.acum += dt * 1000; const passo = passoMs(G, p);
    if (p.acum < passo) continue;
    /* na beira de bater, espera um instante: dá tempo de a curva chegar pela rede */
    const d = p.fila.length && !G.map.gelos[p.y * G.map.cols + p.x] ? p.fila[0] : p.d;
    if (p.inv <= 0 && !p.escudo && ocupada(G, p, ...alvo(G, p, d)) && p.acum < passo + 170) continue;
    p.acum = Math.min(p.acum - passo, 40); passoSnake(G, p);
  }
  const minimo = Math.max(3, Math.ceil(G.players.length * .75) + 1);
  if (G.foods.length < minimo) { G.repoe -= dt; if (G.repoe <= 0) { G.repoe = .8; poeComida(G) } }
}

/* ---------- bots ---------- */
function bfs(G, p, ex, ey, meta, evita) {
  const C = G.map.cols, L = G.map.rows, v = new Set([ey * C + ex]), f = [];
  const poe = (x, y, d) => { if (x < 0 || y < 0 || x >= C || y >= L) return; const k = y * C + x; if (!v.has(k) && !evita(k)) { v.add(k); f.push([k, d]) } };
  for (let d = 0; d < 4; d++) poe(ex + DX[d], ey + DY[d], d);
  for (let i = 0; i < f.length; i++) { const [k, pd] = f[i], x = k % C, y = k / C | 0; if (meta(k, x, y)) return pd; for (let d = 0; d < 4; d++) poe(x + DX[d], y + DY[d], pd) }
  return f.length ? f[0][1] : null;
}
/* no labirinto o caminho dos bots respeita o gelo (segue reto) e os portais */
function caminho(G, p, meta, evita) {
  const map = G.map, C = map.cols, v = new Set(), f = [];
  const abre = (x, y, d, primeiro) => {
    for (let q = 0; q < 4; q++) {
      if (map.gelos[y * C + x] && d >= 0 && pode(map, x, y, d) && q !== d) continue;
      if (!pode(map, x, y, q)) continue;
      let a = (x + DX[q] + C) % C, b = y + DY[q]; const s = portal(map, a, b); if (s) { a = s[0]; b = s[1] }
      const k = b * C + a; if (v.has(k * 4 + q) || evita(k)) continue;
      v.add(k * 4 + q); f.push([a, b, q, primeiro < 0 ? q : primeiro]);
    }
  };
  abre(p.x, p.y, p.d, -1);
  for (let i = 0; i < f.length; i++) { const [x, y, d, pd] = f[i]; if (meta(y * C + x)) return pd; abre(x, y, d, pd) }
  return f.length ? f[0][3] : null;
}
function botLab(G, p) {
  if (!p.vivo || p.fora) return;
  const C = G.map.cols, k0 = p.y * C + p.x; if (p.mov) return;
  const perigo = new Set();
  for (const c of G.ghosts) if (!c.susto && c.espera <= 0 && p.forte <= 0) { perigo.add(c.y * C + c.x); for (let d = 0; d < 4; d++) if (pode(G.map, c.x, c.y, d)) perigo.add((c.y + DY[d]) * C + (c.x + DX[d] + C) % C) }
  const caidas = G.modo === 'juntas' ? new Set(G.players.filter(o => !o.vivo && !o.fora).map(o => o.y * C + o.x)) : new Set();
  /* no fim da fase os bots vão atrás dos últimos pingos, sem se distrair com comida */
  const poucas = G.dots.filter(v => v).length < 40, meta = caidas.size ? k => caidas.has(k) : k => G.dots[k] > 0 || !poucas && G.foods.some(f => f.y * C + f.x === k);
  const d = caminho(G, p, meta, k => k !== k0 && perigo.has(k));
  if (d != null) p.quer = d; else { const op = [0, 1, 2, 3].filter(d => pode(G.map, p.x, p.y, d)); p.quer = op[Math.floor(G.rnd() * op.length)] }
}
function botCob(G, p) {
  if (!p.vivo || p.fora || p.fila.length || p.botEm === p.cells[0].join()) return;
  p.botEm = p.cells[0].join();
  const C = G.map.cols, [x, y] = p.cells[0], presa = k => !!ocupada(G, p, k % C, k / C | 0);
  let d = bfs(G, p, x, y, (k, a, b) => G.foods.some(f => f.x === a && f.y === b), presa);
  /* se o caminho leva a um canto apertado, vai para onde houver mais espaço */
  const espaco = q => { const n = alvo(G, p, q); if (ocupada(G, p, ...n)) return -1; const v = new Set([n[1] * C + n[0]]), f = [n]; for (let i = 0; i < f.length && v.size < 40; i++) for (let e = 0; e < 4; e++) { const a = f[i][0] + DX[e], b = f[i][1] + DY[e], k = b * C + a; if (!v.has(k) && !ocupada(G, p, a, b)) { v.add(k); f.push([a, b]) } } return v.size };
  if (d == null || d === (p.d + 2) % 4 || espaco(d) < Math.min(30, p.cells.length + 4) || G.rnd() < .03) d = [0, 1, 2, 3].filter(q => q !== (p.d + 2) % 4).map(q => [q, espaco(q) + G.rnd()]).sort((a, b) => b[1] - a[1])[0][0];
  if (d !== p.d) p.fila = [d];
}

/* ---------- comando de uma pessoa ---------- */
function comando(G, i, d) {
  const p = G.players[i]; if (!p || !(d === 0 || d === 1 || d === 2 || d === 3)) return;
  if (ehLab(G.modo)) { if (p.vivo) p.quer = d; return }
  if (!p.vivo) return;
  p.fila = p.fila || [];
  const ult = p.fila.length ? p.fila[p.fila.length - 1] : p.d;
  if (d === ult) return;
  if (d === (ult + 2) % 4) { if (p.fila.length === 1 && d !== (p.d + 2) % 4) p.fila = [d]; return }
  if (p.fila.length < 2) p.fila.push(d); else p.fila[1] = d;
}
function termina(G, venceu) {
  if (G.fim) return;
  const ativas = G.players.filter(p => !p.fora);
  const rank = ativas.slice().sort((a, b) => b.pts - a.pts).map(p => p.i);
  const fim = { venceu, rank, times: null, campeas: [] };
  if (G.modo === 'juntas') fim.campeas = venceu ? rank : [];
  else if (G.modo === 'times') {
    const t = [0, 1].map(n => G.players.filter(p => p.time === n).reduce((s, p) => s + p.pts, 0)); fim.times = t;
    fim.campeas = t[0] === t[1] ? [] : rank.filter(i => G.players[i].time === (t[0] > t[1] ? 0 : 1));
  } else fim.campeas = rank.length ? rank.filter(i => G.players[i].pts === G.players[rank[0]].pts && G.players[i].pts > 0) : [];
  G.fim = fim; G.ev.push({ t: 'fim' });
}
function passo(G, dt) {
  if (G.fim) return;
  G.t += dt;
  for (const p of G.players) { for (const k of ['inv', 'turbo', 'forte', 'ima', 'noite']) if (p[k] > 0) p[k] = Math.max(0, p[k] - dt) }
  if (G.gelo > 0) G.gelo -= dt;
  if (G.lento > 0) { G.lento -= dt; if (G.lento <= 0) G.lentoDe = -1 }
  if (G.danca > 0) { G.danca -= dt; if (G.danca <= 0) { G.dancaDe = -1; G.players.forEach(p => p.inv = Math.max(p.inv, .6)) } }
  if (G.forca > 0) { G.forca -= dt; if (G.forca <= 0) G.ghosts.forEach(c => c.susto = false) }
  const lab = ehLab(G.modo);
  for (const p of G.players) if (p.bot) (lab ? botLab : botCob)(G, p);
  clima(G, dt);
  if (lab) passoLab(G, dt); else passoCob(G, dt);
  if (!G.fim && G.resta > 0) { G.resta -= dt; if (G.resta <= 0) { G.resta = 0; termina(G, true) } }
}
/* quem sai de vez deixa de contar */
function retira(G, i) { const p = G.players[i]; if (!p) return; p.fora = true; p.vivo = false; p.bot = false; if (p.cells) { p.cells = []; p.antes = [] } }
/* quem entra no meio */
function entra(G, q) { const i = G.players.findIndex(p => p.fora); const n = i >= 0 ? i : G.players.length; if (n >= 8) return -1; const p = novaJogadora(G, n, q); G.players[n] = p; return n }

/* foto compacta para os aparelhos */
function foto(G) {
  const r = v => Math.round(v * 100) / 100, lab = ehLab(G.modo);
  return {
    resta: Math.ceil(G.resta), vidas: G.vidas, prat: G.prat, prats: G.prats, vento: G.vento, parado: G.parado, pocas: Object.keys(G.pocas).map(Number), pingos: G.pingos.map(q => [q.x, q.y]), trio: G.trio && { y: G.trio.y, x: r(G.trio.x), d: G.trio.d, aviso: r(Math.max(0, G.trio.aviso)) }, forca: r(Math.max(0, G.forca)), gelo: G.gelo > 0, lentoDe: G.lentoDe, dancaDe: G.dancaDe,
    dots: lab ? G.dots.join('') : null, foods: G.foods.map(f => [f.x, f.y, f.tipo]),
    ps: G.players.map(p => Object.assign({ n: p.nome, pts: p.pts, v: p.vivo, fora: p.fora, bot: p.bot, time: p.time, falta: p.peruca ? 0 : Math.max(0, marco(G.modo) - p.comidas), x: p.x, y: p.y, d: p.d, tp: r(p.tp || 0), mov: !!p.mov, quer: p.quer, inv: r(p.inv), turbo: r(p.turbo), forte: p.forte > 0, escudo: !!p.escudo, peruca: p.peruca, noite: p.noite > 0, espera: r(Math.max(0, p.espera)) },
      lab ? null : { cells: p.cells, antes: p.antes, tipos: p.tipos, f: r(Math.min(1, (p.acum || 0) / passoMs(G, p))), passo: Math.round(passoMs(G, p)), prox: p.fila && p.fila.length ? p.fila[0] : null })),
    gs: G.ghosts.filter(c => !c.fora).map(c => ({ chefe: !!c.chefe, hp: c.hp, max: c.max, tipo: c.tipo, x: c.x, y: c.y, d: c.d, tp: r(c.tp), mov: c.mov, susto: c.susto, espera: c.espera > 0 }))
  };
}
return { DX, DY, COMIDAS, CORES, NOMES_COR, MODOS, DIFS, MAXFASE, mecs, portal, chao, ehLab, labirinto, arena, pode, anda, andaJogadora, pos, velocidade, cria, passo, comando, retira, entra, foto, termina };
});
