'use strict';
/* ============ A CASA CAIU — mundo: texturas, construtor e planta da casa ============ */
const $ = id => document.getElementById(id);
const Q = new URLSearchParams(location.search);
const TESTNET = Q.has('testnet');

const LOADMGR = new THREE.LoadingManager();
let _busy = false; LOADMGR.onStart = () => { _busy = true; }; LOADMGR.onLoad = () => { _busy = false; }; LOADMGR.onError = () => { }; function LOADMGR_BUSY() { return _busy; }
function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

/* ---------- qualidade gráfica e materiais ---------- */
const QUALITY = (function () { let q = Q.get('q'); if (!q) { try { q = localStorage.getItem('casacaiu_q'); } catch (e) { } } if (q !== 'baixa' && q !== 'media' && q !== 'alta') q = ('ontouchstart' in window) ? 'baixa' : 'media'; return q; })();
const LIT = QUALITY !== 'baixa';      // baixa: sem luz dinâmica nem sombras (sombreado fixo)
/* s = metros por repetição; f = arquivo de textura (padrão: o próprio nome); c = cor/tinta */
const TEXDEF = {
  tileW: { s: 1.2 }, tileK: { s: 1.5 }, tileP: { s: 1.2, c: [1, .78, .84] }, stone: { s: 2 }, marble: { s: 2 }, plaster: { s: 2.5 }, concrete: { s: 3 }, brick: { s: 2 },
  crazy: { s: 2.2 }, parquet: { s: 1.6 }, floorG: { s: 1.6 }, floorW: { s: 2 }, floorD: { s: 2 }, terra: { s: 1.6 }, slab: { s: 3 }, paving: { s: 2.4, c: [1, .88, .8] }, gravel: { s: 2 },
  metal: { s: 2, metal: .5, rough: .55 }, wood: { s: 1.5 }, woodL: { s: 1.5 }, gate: { s: 2, metal: .3 }, roof: { s: 2 },
  pool: { f: 'tileW', s: 1, c: [.5, .9, .88], rough: .35 }, fabric: { f: 'plaster', s: 1, c: [.85, .72, .5] }, dark: { f: 'wood', s: 1.5, c: [.42, .4, .4] },
  paint: { s: 1, c: [1, 1, 1], flat: 1, rough: .75 }, leaf: { s: 1, c: [.3, .6, .25], flat: 1 }, water: { s: 1, c: [.25, .6, .9], flat: 1, rough: .08 }
};
const TEXS = {}; for (const k in TEXDEF) TEXS[k] = { size: TEXDEF[k].s };
const lin = v => Math.pow(v, 2.2);

/* ---------- construtor: caixas agrupadas por textura + sólidos de colisão ---------- */
const groups = {}, solids = [];
function box(tex, x0, y0, z0, x1, y1, z1, o) {
  o = o || {};
  if (o.solid !== false) solids.push([x0, y0, z0, x1, y1, z1]);
  if (o.vis === false) return;
  const G = groups[tex] || (groups[tex] = { p: [], u: [], c: [], i: [], n: [] });
  const s = TEXS[tex].size, col = o.color || [1, 1, 1];
  const F = [
    [[x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], .78, 2, 1, [1, 0, 0]],
    [[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], .74, 2, 1, [-1, 0, 0]],
    [[x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], 1, 0, 2, [0, 1, 0]],
    [[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], .6, 0, 2, [0, -1, 0]],
    [[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], .9, 0, 1, [0, 0, 1]],
    [[x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], .86, 0, 1, [0, 0, -1]]];
  for (const f of F) {
    const b = G.p.length / 3;
    const sh = LIT ? 1 : f[4] * f[4], nr = f[7];
    for (let k = 0; k < 4; k++) { const v = f[k]; G.p.push(v[0], v[1], v[2]); G.u.push(v[f[5]] / s, v[f[6]] / s); G.c.push(lin(col[0]) * sh, lin(col[1]) * sh, lin(col[2]) * sh); G.n.push(nr[0], nr[1], nr[2]); }
    G.i.push(b, b + 1, b + 2, b, b + 2, b + 3);
  }
}
/* parede: axis 'z' = plano z=c indo de a0..a1 em x; axis 'x' = plano x=c indo em z.
   texA = lado negativo (norte/oeste), texB = lado positivo (sul/leste). ops = vãos [[a,b,topoY]] */
function wall(axis, c, a0, a1, y0, y1, texA, texB, ops, o) {
  o = o || {}; ops = (ops || []).slice().sort((p, q) => p[0] - q[0]);
  const piece = (a, b, ya, yb) => {
    if (b - a < 0.01 || yb - ya < 0.01) return;
    if (axis === 'z') { box(texA, a, ya, c - .1, b, yb, c, { color: o.colorA }); box(texB, a, ya, c, b, yb, c + .1, { color: o.colorB }); }
    else { box(texA, c - .1, ya, a, c, yb, b, { color: o.colorA }); box(texB, c, ya, a, c + .1, yb, b, { color: o.colorB }); }
  };
  let cur = a0;
  for (const op of ops) { piece(cur, op[0], y0, y1); piece(op[0], op[1], op[2], y1); cur = op[1]; }
  piece(cur, a1, y0, y1);
}
/* decoração construída em 3D (quadros, nichos, bandeiras, grafites…), tudo com caixas */
const ASPECT = { e1a: .79, e1c: .99, e1d: .58, e2a: .74, e2c: .8, e2d: .83, va: .9, vb: .67, ca: .76, cb: .6, cc: .64, flag: 1.45, ceil: 2.33, mural: 3.6, brick: 1.09, bar: .84, mara: .7, ivy: .67, graf: .85, ra: .82, rb: .73 };
const ARTC = [[.93, .26, .2], [.98, .76, .15], [.2, .45, .85], [.5, .28, .75], [.95, .5, .15], [.2, .68, .5], [.93, .45, .65], [.1, .1, .12], [.96, .93, .85], [.3, .75, .85]];
let decoN = 0;
/* modelos 3D (GLB): cabem no retângulo dado; a colisão é o próprio retângulo */
const PROPS = [], MANNEQUINS = [], LAMPS = [];
function prop(file, x0, z0, x1, z1, y, h, o) { o = o || {}; if (o.solid !== false) solids.push([x0, y, z0, x1, y + h, z1]); PROPS.push({ file, x0, z0, x1, z1, y, h, rot: o.rot || 0, fitH: !!o.fitH, top: !!o.top }); }
function mannequin(x, y, z, yaw) { solids.push([x - .28, y, z - .22, x + .28, y + 1.75, z + .22]); MANNEQUINS.push([x, y, z, yaw]); }
function lamp(x, y, z, col, fixture) { LAMPS.push({ x, y: y - .5, z, col: col || 0xffd9a8 }); if (fixture !== false) prop('props/Light_Ceiling1', x - .3, z - .3, x + .3, z + .3, y - .45, .45, { solid: false, top: true }); }
function decal(name, cx, cy, cz, w, face, o) {
  o = o || {}; const h = o.h || w / ASPECT[name], tint = o.color || [1, 1, 1], R = rng(7717 * (++decoN) + name.charCodeAt(0));
  const pick = () => ARTC[(R() * ARTC.length) | 0];
  // caixa em coordenadas da parede: u (horizontal), v (vertical), d (para fora da parede)
  const wb = (tex, u0, v0, u1, v1, d0, d1, col, solid) => {
    col = col || [1, 1, 1]; const c = [col[0] * tint[0], col[1] * tint[1], col[2] * tint[2]], op = { color: c, solid: !!solid };
    if (face === 's') box(tex, cx + u0, cy + v0, cz + d0, cx + u1, cy + v1, cz + d1, op);
    else if (face === 'n') box(tex, cx - u1, cy + v0, cz - d1, cx - u0, cy + v1, cz - d0, op);
    else if (face === 'e') box(tex, cx + d0, cy + v0, cz - u1, cx + d1, cy + v1, cz - u0, op);
    else if (face === 'w') box(tex, cx - d1, cy + v0, cz + u0, cx - d0, cy + v1, cz + u1, op);
    else box(tex, cx + u0, cy - d1, cz + v0, cx + u1, cy - d0, cz + v1, op); // teto
  };
  const quadro = (u, v, pw, ph) => {     // moldura + tela + formas em relevo
    const bg = pick(); wb('paint', u - pw / 2 - .03, v - ph / 2 - .03, u + pw / 2 + .03, v + ph / 2 + .03, 0, .03, R() < .5 ? [.15, .12, .1] : [.9, .88, .8]);
    wb('paint', u - pw / 2, v - ph / 2, u + pw / 2, v + ph / 2, .03, .045, bg);
    const n = 2 + ((R() * 3) | 0);
    for (let k = 0; k < n; k++) { const sw = pw * (.2 + R() * .35), sh = ph * (.2 + R() * .35), su = u + (R() - .5) * (pw - sw), sv = v + (R() - .5) * (ph - sh); wb('paint', su - sw / 2, sv - sh / 2, su + sw / 2, sv + sh / 2, .045, .06 + k * .008, pick()); }
  };
  const galeria = (cols, rows) => { for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) { if (R() < .15) continue; const pw = .26 + R() * .16, ph = .3 + R() * .2; quadro(-w / 2 + (i + .5) * w / cols + (R() - .5) * .12, -h / 2 + (j + .5) * h / rows + (R() - .5) * .14, pw, ph); } };
  if (name === 'e1a' || name === 'e1c' || name === 'e2c' || name === 'e2d' || name === 'ra') galeria(Math.max(2, Math.round(w / .62)), Math.max(2, Math.round(h / .72)));
  else if (name === 'e1d') {            // o telão roxo com a garrafa vermelha
    wb('paint', -w / 2, -h / 2, w / 2, h / 2, 0, .04, [.42, .3, .78]); wb('paint', -w / 2, -h / 2, w / 2, -h / 2 + h * .16, .04, .055, [.95, .6, .62]);
    wb('paint', -w * .22, -h * .36, w * .22, h * .12, .04, .07, [.78, .16, .12]); wb('paint', -w * .09, h * .12, w * .09, h * .34, .04, .07, [.78, .16, .12]); wb('paint', -w * .11, h * .34, w * .11, h * .38, .04, .075, [.95, .8, .2]);
    wb('paint', -w * .16, -h * .1, w * .16, h * .02, .07, .082, [.95, .85, .4]); wb('paint', w * .26, h * .18, w * .44, h * .3, .04, .06, [.85, .85, .95]); wb('paint', -w * .44, -h * .2, -w * .3, -h * .08, .04, .06, [.95, .85, .4]);
  } else if (name === 'e2a') {          // estante de nichos de verdade
    const C = [.86, .8, .66]; wb('plaster', -w / 2, -h / 2, w / 2, h / 2, 0, .04, [.7, .64, .5], true);
    const cols = 3, rows = 4, t = .07, dp = .36;
    for (let i = 0; i <= cols; i++) wb('plaster', -w / 2 + i * (w - t) / cols, -h / 2, -w / 2 + i * (w - t) / cols + t, h / 2, .04, dp, C, true);
    for (let j = 0; j <= rows; j++) wb('plaster', -w / 2, -h / 2 + j * (h - t) / rows, w / 2, -h / 2 + j * (h - t) / rows + t, .04, dp, C, true);
    for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) { const u = -w / 2 + (i + .5) * (w - t) / cols + t / 2, v = -h / 2 + j * (h - t) / rows + t, ow = .12 + R() * .22, oh = .15 + R() * .3; if (R() < .5) wb('paint', u - ow / 2, v, u + ow / 2, v + oh, .12, .12 + ow * .7, pick()); else quadro(u, v + (h - t) / rows / 2 - t / 2, .3, .3); }
  } else if (name === 'va') {           // faixa vermelha e branca + bandeira roxa
    wb('paint', -w * .48, -h * .1, -w * .05, h * .48, 0, .02, [.95, .93, .88]); wb('paint', -w * .42, -h * .04, -w * .11, h * .26, .02, .03, [.85, .15, .15]); wb('paint', -w * .4, h * .32, -w * .13, h * .42, .02, .03, [.85, .15, .15]);
    wb('paint', 0, -h * .2, w * .48, h * .12, 0, .025, [.5, .28, .72]); wb('paint', w * .08, -h * .07, w * .4, -h * .01, .025, .035, [.72, .55, .9]);
    quadro(w * .24, h * .32, w * .4, h * .26); wb('paint', -w * .46, -h * .48, -w * .12, -h * .16, 0, .02, [.9, .2, .25]);
  } else if (name === 'vb') {           // estante de discos com bandeiras em cima
    wb('wood', -w / 2, -h / 2, w / 2, -h * .02, 0, .36, null, true);
    for (let r = 0; r < 2; r++) { let u = -w / 2 + .05; while (u < w / 2 - .06) { const t = .025 + R() * .03; wb('paint', u, -h / 2 + .06 + r * h * .23, u + t, -h / 2 + .04 + (r + 1) * h * .23 - .04, .36, .37, pick()); u += t + .006; } }
    ['a', 'b', 'c'].forEach((q, k) => wb('paint', -w * .4 + k * w * .12, h * .2, -w * .28 + k * w * .12, h * .4, 0, .02, [[.1, .5, .3], [.95, .95, .95], [.8, .15, .15]][k]));
    wb('paint', w * .08, h * .2, w * .44, h * .4, 0, .02, [.2, .35, .75]); wb('paint', w * .08, h * .27, w * .44, h * .33, .02, .028, [.95, .95, .95]);
  } else if (name === 'ca') {           // pôster do galo + alvo de dardos
    wb('paint', -w * .32, h * .02, w * .12, h * .46, 0, .03, [.1, .1, .1]); wb('paint', -w * .29, h * .05, w * .09, h * .43, .03, .04, [.2, .4, .75]);
    wb('paint', -w * .2, h * .18, 0, h * .36, .04, .05, [.98, .8, .15]); wb('paint', -w * .15, h * .1, -w * .05, h * .28, .05, .06, [.75, .15, .12]); wb('paint', -w * .29, h * .05, w * .09, h * .1, .04, .05, [.98, .8, .15]);
    [[.19, [.1, .1, .1]], [.14, [.9, .88, .8]], [.09, [.1, .1, .1]], [.04, [.8, .15, .12]]].forEach((r, k) => wb('paint', w * .3 - r[0], -h * .12 - r[0], w * .3 + r[0], -h * .12 + r[0], k * .01, .03 + k * .01, r[1]));
  } else if (name === 'cb' || name === 'cc') { /* armários e geladeira já são blocos 3D */ }
  else if (name === 'flag') {           // bandeira do Brasil em relevo
    wb('paint', -w / 2, -h / 2, w / 2, h / 2, 0, .02, [.1, .6, .25]);
    for (let k = 0; k < 9; k++) { const f = 1 - Math.abs(k - 4) / 4.6; wb('paint', -w * .42 * f, -h * .4 + k * h * .089, w * .42 * f, -h * .4 + (k + 1) * h * .089, .02, .03, [.98, .85, .1]); }
    for (let k = 0; k < 5; k++) { const f = 1 - Math.abs(k - 2) / 3.4; wb('paint', -w * .16 * f, -h * .2 + k * h * .08, w * .16 * f, -h * .2 + (k + 1) * h * .08, .03, .04, [.12, .2, .6]); }
  } else if (name === 'ceil') {         // mural preto e branco do teto, em faixas onduladas
    wb('paint', -w / 2, -h / 2, w / 2, h / 2, 0, .02, [.93, .92, .9]);
    for (let k = 0; k < 26; k++) { const u = -w / 2 + (k + .5) * w / 26; for (let m = 0; m < 3; m++) { const v = Math.sin(k * .55 + m * 2.1) * h * .16 + (m - 1) * h * .28; wb('paint', u - w / 52, v - h * .06, u + w / 52, v + h * .06, .02, .035, [.08, .08, .1]); } }
  } else if (name === 'mural') {        // mural do quintal: plantas e sóis pintados em relevo
    wb('paint', -w / 2, -h / 2, w / 2, h / 2, 0, .02, [.75, .85, .8]);
    const n = Math.round(w / .8);
    for (let k = 0; k < n; k++) { const u = -w / 2 + (k + .5) * w / n; if (k % 4 === 3) { wb('paint', u - .22, h * .05, u + .22, h * .05 + .44, .02, .04, [.98, .7, .15]); wb('paint', u - .12, h * .05 + .1, u + .12, h * .05 + .34, .04, .05, [.95, .4, .3]); continue; } const ph = h * (.45 + R() * .45), g = [.15 + R() * .2, .5 + R() * .3, .25 + R() * .2]; wb('paint', u - .04, -h / 2, u + .04, -h / 2 + ph, .02, .04, [.3, .35, .2]); for (let m = 0; m < 4; m++) { const sd = m % 2 ? 1 : -1, v = -h / 2 + ph * (.35 + m * .17); wb('paint', Math.min(u, u + sd * .3), v, Math.max(u, u + sd * .3), v + .12, .02, .045, g); } }
  } else if (name === 'brick') wb('brick', -w / 2, -h / 2, w / 2, h / 2, 0, .05);
  else if (name === 'bar') {            // prateleiras com garrafas atrás do bar
    for (let j = 0; j < 3; j++) { const v = -h / 2 + .5 + j * .6; wb('woodL', -w / 2, v, w / 2, v + .05, 0, .26, null, false); let u = -w / 2 + .1; while (u < w / 2 - .12) { const bw = .07 + R() * .05, bh = .2 + R() * .2; wb('paint', u, v + .05, u + bw, v + .05 + bh, .08, .08 + bw, [[.2, .5, .3], [.5, .3, .15], [.85, .8, .6], [.2, .3, .6], [.7, .2, .2]][(R() * 5) | 0]); u += bw + .06 + R() * .1; } }
  } else if (name === 'mara' || name === 'graf') {   // grafite: riscos e rabiscos em relevo
    const cols = name === 'mara' ? [[.98, .8, .15], [.1, .1, .1]] : [[.08, .08, .1], [.08, .08, .1], [.95, .8, .2], [.3, .7, .75]];
    let u = -w / 2 + .1, v = (R() - .5) * h * .5;
    for (let k = 0; k < 46; k++) { const c = cols[(R() * cols.length) | 0], L = .15 + R() * .4; if (k % 2) { const nu = Math.max(-w / 2, Math.min(w / 2 - .05, u + (R() < .75 ? L : -L))); wb('paint', Math.min(u, nu), v, Math.max(u, nu) + .05, v + .05, 0, .015, c); u = nu; } else { const nv = Math.max(-h / 2, Math.min(h / 2 - .05, v + (R() < .5 ? L : -L))); wb('paint', u, Math.min(v, nv), u + .05, Math.max(v, nv) + .05, 0, .015, c); v = nv; } if (u > w / 2 - .2) { u = -w / 2 + .1; v = (R() - .5) * h * .8; } }
  } else if (name === 'ivy') {          // trepadeira: tufos de folhas saindo do muro
    for (let k = 0; k < 34; k++) { const u = (R() - .5) * w, v = (R() - .5) * h, s = .25 + R() * .4, d = .05 + R() * .16; wb('leaf', u - s / 2, v - s / 2, u + s / 2, v + s / 2, 0, d, [.7 + R() * .3, .8 + R() * .2, .7 + R() * .3]); }
  } else if (name === 'rb') {           // espelho com moldura dourada + quadro
    wb('paint', -w * .3, -h * .46, w * .3, h * .2, 0, .04, [.75, .6, .25]); wb('paint', -w * .25, -h * .42, w * .25, h * .16, .04, .05, [.7, .82, .88]); quadro(w * .32, h * .34, .3, .36);
  }
}

/* ---------- a planta ---------- */
const H = 3;                 // pé-direito
const YD = -3;               // nível do quintal
const AREAS = [];            // [nome,x0,z0,x1,z1,yMin,yMax]
const SPAWNS = [], WAYPTS = [];
const PURPLE = [.62, .45, 1], RED = [.95, .3, .25], CREAM = [1, .97, .88];

function buildMap() {
  const D = 2.25;            // altura das portas
  const fl = (tex, x0, z0, x1, z1, y, color) => box(tex, x0, y - .3, z0, x1, y, z1, { color });
  const ce = (x0, z0, x1, z1, color) => box('plaster', x0, H, z0, x1, H + .2, z1, { color });

  box('roof', -.1, H + .2, -.1, 18.1, H + .26, 20.1, { solid: false }); box('roof', 17.9, H + .2, 11.9, 24.1, H + .26, 29.1, { solid: false });
  /* ===== ÁREA DA FRENTE ===== */
  AREAS.push(['Área da Frente', 0, 0, 18, 5, -1, 4]);
  fl('floorD', 0, 0, 18, 5, 0); ce(0, 0, 18, 5);
  wall('z', 0, 0, 18, 0, H, 'concrete', 'gate');
  wall('x', 0, 0, 5, 0, H, 'concrete', 'marble');
  wall('x', 18, 0, 5, 0, H, 'marble', 'plaster', [[1.5, 3.5, D]]);
  wall('z', 5, 0, 7, 0, H, 'marble', 'tileW', [[2, 3.2, D]]);
  wall('z', 5, 7, 13, 0, H, 'marble', 'stone');
  wall('z', 5, 13, 18, 0, H, 'marble', 'plaster');
  box('dark', 1.86, 0, 5.1, 2, D, 6.2, {}); // porta de madeira aberta
  box('wood', 6, 0, .3, 9.5, 1.3, 1.4, {});   // móvel/caixa preta da frente
  prop('props/Houseplant_3', 10, 4, 10.8, 4.8, 0, 1.3, { fitH: true });
  mannequin(14.5, 0, 4.4, 2.6);
  prop('props/Drawer_1', 15.6, 4.2, 17, 4.85, 0, .8);

  /* ===== EXPOSIÇÃO 1 (azulejo branco) ===== */
  AREAS.push(['Exposição 1', 0, 5, 7, 12, -1, 4]);
  fl('crazy', 0, 5, 13, 12, 0); ce(0, 5, 13, 12, CREAM);
  wall('x', 0, 5, 12, 0, H, 'concrete', 'tileW');
  wall('x', 7, 5, 12, 0, H, 'tileW', 'stone', [[7, 10, 2.6]]);
  wall('z', 12, 0, 4.5, 0, H, 'tileW', 'tileK', [[1, 2.2, D]]);
  wall('z', 12, 4.5, 7, 0, H, 'tileW', 'plaster', [[5, 6.2, D]], { colorB: PURPLE });
  decal('e1a', 0.1, 1.55, 8.3, 2.2, 'e'); decal('e1c', 0.1, 1.5, 10.6, 2.0, 'e');
  decal('e1d', 3.9, 1.5, 11.9, 1.6, 'n'); decal('e1c', 5.2, 1.6, 5.1, 1.9, 's'); decal('e1a', 6.9, 1.55, 6, 1.5, 'w');
  prop('props/Table_RoundSmall', 3.2, 8, 4.4, 9.2, 0, .45); prop('props/Carpet_Round', 2.3, 7.1, 5.3, 10.1, 0, .02, { solid: false });

  /* ===== EXPOSIÇÃO 2 (pedra, nichos e sofás) ===== */
  AREAS.push(['Exposição 2', 7, 5, 13, 12, -1, 4]);
  wall('x', 13, 5, 12, 0, H, 'stone', 'plaster', [[8, 9.2, D]]);
  wall('z', 12, 7, 13, 0, H, 'stone', 'plaster', [[10, 11.2, D]], { colorB: PURPLE });
  decal('e2a', 9.2, 1.5, 5.1, 2.3, 's'); decal('e2c', 12.9, 1.6, 6.5, 2.0, 'w'); decal('e2d', 12.9, 1.6, 10.6, 2.0, 'w');
  decal('e2c', 8.5, 1.6, 11.9, 1.8, 'n');
  prop('props/Couch_Large1', 11, 5.2, 12.8, 6.1, 0, .9);
  prop('props/Couch_Small1', 7.2, 10.6, 8, 11.8, 0, .9, { rot: 1 }); prop('props/Houseplant_1', 12.2, 11.1, 12.8, 11.7, 0, 1.2, { fitH: true, solid: false });
  // cortina de barbante (só visual)
  for (let i = 0; i < 10; i++) box('paint', 7 - .02, 1.2 + i * .04, 7.05 + i * .29, 7.02, 2.6, 7.1 + i * .29, { solid: false, color: i < 4 ? [.95, .8, .1] : i < 7 ? [.15, .25, .8] : [.85, .15, .15] });

  /* ===== QUARTO DO ARIEL ===== */
  AREAS.push(['Quarto do Ariel', 13, 5, 18, 12, -1, 4]);
  fl('parquet', 13, 5, 18, 12, 0); ce(13, 5, 18, 12);
  wall('x', 18, 5, 12, 0, H, 'plaster', 'concrete', null, { colorA: RED });
  wall('z', 12, 13, 18, 0, H, 'plaster', 'plaster', null, { colorB: PURPLE });
  decal('ra', 15.5, 1.5, 5.1, 2.3, 's'); decal('rb', 17.9, 1.5, 8.5, 2.1, 'w');
  prop('props/Bed_King', 15.4, 9.6, 17.8, 11.8, 0, .6); prop('props/NightStand_1', 14.7, 11.2, 15.3, 11.8, 0, .5, { solid: false });
  prop('props/Bookshelf', 13.2, 10.4, 13.9, 11.8, 0, 1.9, { rot: 1 });

  /* ===== CORREDOR DA LUZ NEGRA ===== */
  AREAS.push(['Corredor da Luz Negra', 4.5, 12, 18, 14, -1, 4]);
  fl('crazy', 4.5, 12, 18, 14, 0, PURPLE); ce(4.5, 12, 18, 14, PURPLE);
  wall('x', 4.5, 12, 14, 0, H, 'tileK', 'plaster', null, { colorB: PURPLE });
  wall('x', 18, 12, 14, 0, H, 'plaster', 'plaster', [[12.4, 13.6, D]], { colorA: PURPLE });
  wall('z', 14, 4.5, 7.5, 0, H, 'plaster', 'tileP', [[5.5, 6.7, D]], { colorA: PURPLE });
  wall('z', 14, 7.5, 12, 0, H, 'plaster', 'plaster', [[8.5, 9.7, D]], { colorA: PURPLE, colorB: CREAM });
  wall('z', 14, 12, 18, 0, H, 'plaster', 'plaster', [[13, 14.2, D]], { colorA: PURPLE, colorB: CREAM });
  decal('e1c', 7.6, 1.6, 12.12, 1.3, 's', { color: [.6, .45, 1] }); decal('e2d', 12, 1.6, 13.88, 1.3, 'n', { color: [.6, .45, 1] });
  decal('e1a', 16, 1.6, 12.12, 1.2, 's', { color: [1, .4, .5] });

  /* ===== COZINHA ===== */
  AREAS.push(['Cozinha', 0, 12, 4.5, 20, -1, 4]);
  fl('floorG', 0, 12, 4.5, 20, 0); ce(0, 12, 4.5, 20);
  wall('x', 0, 12, 20, 0, H, 'concrete', 'tileK');
  wall('z', 20, 0, 4.5, 0, H, 'tileK', 'plaster', [[1.5, 2.7, D]], { colorB: CREAM });
  prop('props/Kitchen_Sink', .1, 13.2, .75, 14.55, 0, .9, { rot: 1 }); prop('props/Kitchen_2Drawers', .1, 14.55, .75, 15.9, 0, .9, { rot: 1 }); prop('props/Kitchen_Oven', .1, 15.9, .75, 17.25, 0, .9, { rot: 1 }); prop('props/Kitchen_3Drawers', .1, 17.25, .75, 18.6, 0, .9, { rot: 1 });
  prop('props/Kitchen_Fridge', 3.7, 15, 4.4, 15.8, 0, 1.75, { rot: 3 });
  prop('props/Shelf_Large', 3.9, 16.4, 4.4, 19.4, 0, 2.2, { rot: 3 });
  decal('ca', .12, 1.75, 16, 1.5, 'e'); decal('cb', 4.38, 1.2, 17.9, 1.4, 'w', { h: 2.2 }); decal('cc', 4.38, 1.5, 13.6, 1.5, 'w');

  /* ===== BANHEIRO ===== */
  AREAS.push(['Banheiro', 4.5, 14, 7.5, 20, -1, 4]);
  fl('floorD', 4.5, 14, 7.5, 20, 0); ce(4.5, 14, 7.5, 20);
  wall('x', 4.5, 14, 20, 0, H, 'tileK', 'tileP');
  wall('x', 7.5, 14, 20, 0, H, 'tileP', 'plaster', null, { colorB: CREAM });
  wall('z', 20, 4.5, 7.5, 0, H, 'tileP', 'plaster', null, { colorB: CREAM });
  prop('props/Bathroom_Toilet', 6.5, 18.9, 7.1, 19.8, 0, .9, { rot: 2 }); prop('props/Bathroom_Sink', 4.6, 14.4, 5.15, 15.2, 0, .9, { rot: 1, solid: false }); prop('props/Bathroom_Mirror1', 4.6, 14.5, 4.7, 15.1, 1.2, .8, { rot: 1, solid: false, fitH: true });
  box('paint', 4.7, 0, 17.6, 5.6, 2, 17.7, { color: [.8, .9, .95] });                               // box do chuveiro

  /* ===== QUARTO DA BAGUNÇA ===== */
  AREAS.push(['Quarto da Bagunça', 7.5, 14, 12, 20, -1, 4]);
  fl('floorW', 7.5, 14, 12, 20, 0); ce(7.5, 14, 12, 20);
  wall('x', 12, 14, 20, 0, H, 'plaster', 'plaster', null, { colorA: CREAM, colorB: CREAM });
  wall('z', 20, 7.5, 12, 0, H, 'plaster', 'plaster', [[9, 10.2, D]], { colorA: CREAM, colorB: CREAM });
  prop('props/Shelf_Large', 7.7, 16, 8.2, 18.5, 0, 2, { rot: 1 });
  box('woodL', 10.8, 0, 14.3, 11.8, .6, 15.3, {}); box('woodL', 11, .6, 14.4, 11.7, 1.1, 15.1, {}); // caixas
  box('wood', 10.9, 0, 17.6, 11.8, .5, 19.6, {});

  /* ===== SALA DE DISCOS (quarto do vinil) ===== */
  AREAS.push(['Sala de Discos', 12, 14, 18, 20, -1, 4]);
  fl('floorW', 12, 14, 18, 20, 0); ce(12, 14, 18, 20);
  wall('x', 18, 14, 20, 0, H, 'plaster', 'plaster', null, { colorA: CREAM });
  wall('z', 20, 12, 18, 0, H, 'plaster', 'plaster', [[15, 16.2, D]], { colorA: CREAM, colorB: CREAM });
  decal('va', 12.12, 1.7, 17, 2.4, 'e'); decal('vb', 17.88, 1.5, 16.2, 1.9, 'w');
  prop('props/Drawer_3', 16.9, 14.6, 17.8, 18, 0, .85, { rot: 3 });
  box('dark', 12.2, 0, 14.4, 12.8, 1.1, 15.6, {});                    // caixa de discos
  prop('props/Couch_Small1', 13.3, 18.9, 14.3, 19.8, 0, .8, { rot: 2 });

  /* ===== ÁREA DE CIMA (terraço sobre o bar) ===== */
  AREAS.push(['Área de Cima', 0, 20, 18, 29, -1, 5]);
  const slab = (tex, x0, z0, x1, z1, color) => { box('concrete', x0, -.3, z0, x1, 0, z1, { vis: false }); box('concrete', x0, -.3, z0, x1, -.03, z1, { solid: false, color: [.8, .8, .8] }); box(tex, x0, -.03, z0, x1, 0, z1, { solid: false, color }); };
  slab('floorD', 1.5, 20, 18, 25); slab('terra', 1.5, 25, 18, 29, [1, .92, .8]);
  slab('floorD', 0, 20, 1.5, 21.2); slab('terra', 0, 27.2, 1.5, 29, [1, .92, .8]);
  wall('x', 0, 20, 29, YD, 3.3, 'concrete', 'plaster', null, { colorB: RED });
  wall('x', 18, 20, 29, YD, H, 'plaster', 'plaster', [[26, 27.2, D]], { colorA: CREAM });
  // o vão do portãozinho só existe em cima: fecha embaixo
  box('plaster', 17.9, YD, 26, 18.1, -.001, 27.2, { color: CREAM });
  box('metal', 0, 3.3, 20, 18.2, 3.38, 25.2, { solid: false });
  for (const px of [4.5, 9, 13.5, 17.7]) box('paint', px - .06, 0, 25, px + .06, 3.3, 25.12, {});
  // mureta de tijolo com a saída da escada do quintal
  box('brick', 0, 0, 28.8, 14, 1, 29); box('brick', 15.6, 0, 28.8, 18, 1, 29);
  // corrimão da escada interna
  box('paint', 1.5, 0, 21.2, 1.58, 1, 27.2, {}); box('paint', 0, 0, 27.2, 1.58, 1, 27.28, {});
  decal('flag', 0.12, 1.9, 24, 1.7, 'e');
  box('brick', 6, 0, 22, 10, 1.1, 22.7, {});                          // balcão de tijolo
  box('wood', 11.2, 0, 23.2, 13.4, .85, 24.5, { color: [.5, .9, .6] }); // mesa de sinuca
  prop('props/Couch_L', 3, 22.6, 5.4, 23.6, 0, .9); for (const sx of [6.6, 8, 9.4]) prop('props/Stool', sx - .22, 23.0, sx + .22, 23.44, 0, .65, { solid: false });
  mannequin(16.45, 0, 21.2, 3.6); mannequin(4.45, 0, 27.8, .5);
  prop('props/Houseplant_7', 9.7, 27.7, 10.5, 28.5, 0, 1.5, { fitH: true, solid: false }); box('dark', 9.9, 0, 27.9, 10.3, .4, 28.3, { vis: false });

  /* ===== ATELIÊ (corredor grafitado, sala e depósito) ===== */
  AREAS.push(['Corredor do Ateliê', 18, 12, 20, 29, -1, 4]);
  AREAS.push(['Ateliê', 20, 12, 24, 21, -1, 4]); AREAS.push(['Depósito', 20, 21, 24, 29, -1, 4]);
  fl('floorW', 18, 12, 24, 21, 0); fl('floorW', 18, 21, 20, 29, 0); fl('terra', 20, 21, 24, 29, 0); ce(18, 12, 24, 29);
  wall('z', 12, 18, 20, 0, H, 'plaster', 'plaster', [[18.4, 19.6, D]]);
  wall('z', 12, 20, 24, 0, H, 'concrete', 'plaster');
  wall('x', 20, 12, 29, 0, H, 'plaster', 'plaster', [[16, 17.2, D], [24, 25.2, D]]);
  wall('x', 24, 12, 29, YD, H, 'plaster', 'concrete');
  wall('z', 21, 20, 24, 0, H, 'plaster', 'stone');
  wall('z', 29, 18, 24, YD, H + .2, 'plaster', 'concrete');
  box('concrete', 18, YD, 20, 24, -.3, 29, { vis: false }); // terreno sob o ateliê
  decal('mara', 19.88, 1.5, 21.5, 1.6, 'w'); decal('graf', 18.12, 1.5, 23, 2.2, 'e'); decal('graf', 19.88, 1.5, 14.6, 1.8, 'w');
  decal('graf', 21.8, 1.6, 12.12, 2.2, 's');
  box('woodL', 23.2, 0, 13, 23.8, 1.9, 16, {});                       // molduras encostadas
  box('woodL', 20.4, 0, 19.4, 22, .7, 20.6, {}); box('paint', 22.6, 0, 18.6, 23.6, .5, 20.4, {}); // caixas e sacos
  box('woodL', 22.4, 0, 21.3, 23.8, 1.4, 21.6, {}); box('woodL', 23.5, 0, 24, 23.8, 1.5, 27, {});  // pallets
  box('woodL', 20.6, 0, 27.4, 21.8, .6, 28.6, {}); box('woodL', 20.8, .6, 27.6, 21.6, 1.1, 28.4, {});

  /* ===== PASSAGEM LATERAL (a céu aberto) ===== */
  AREAS.push(['Passagem Lateral', 18, 0, 20, 12, -1, 5]);
  fl('terra', 18, 0, 20, 12, 0);
  wall('z', 0, 18, 20, 0, 3.6, 'concrete', 'concrete');
  wall('x', 20, 0, 12, 0, 3.6, 'concrete', 'concrete');
  box('paint', 19.3, 0, 6, 19.8, .5, 6.8, { color: [1, .9, .2] });

  /* ===== BAR DE BAIXO (sob o terraço) ===== */
  AREAS.push(['Bar de Baixo', 0, 20, 18, 29, -4, -1]);
  box('slab', 0, YD - .3, 20, 18, YD, 29);
  wall('z', 20, 0, 18, YD, -.3, 'concrete', 'plaster');
  for (const px of [4.5, 9, 13.5]) box('plaster', px - .2, YD, 28.6, px + .2, -.3, 29, {});
  decal('ceil', 9, -.32, 24.5, 7, 'd'); decal('brick', .12, -1.5, 24, 2.6, 'e'); decal('bar', 9.5, -1.55, 20.12, 2.6, 's');
  decal('graf', 14.5, -1.6, 20.12, 2.2, 's');
  box('woodL', 7.6, YD, 21.4, 11.4, YD + 1.1, 22.1, {});                 // bar de pallet
  prop('props/Table_RoundLarge', 12.5, 24.2, 15.5, 25.2, YD, .8); for (const sx of [8.2, 9.5, 10.8]) prop('props/Stool', sx - .22, 22.45, sx + .22, 22.9, YD, .65, { solid: false });
  prop('props/Trashcan_Large', 5.6, 26.2, 6.2, 26.8, YD, .8);
  for (let i = 0; i < 6; i++) box('paint', 2 + i * 2.9, -.9, 28.9, 3.6 + i * 2.9, -.3, 28.94, { solid: false, color: RED }); // panos vermelhos
  // escada interna (degraus verdes)
  for (let i = 0; i < 14; i++) box('paint', 0.1, YD, 21.2 + i * .4, 1.5, -.2 * (i + 1), 21.6 + i * .4, { color: i % 2 ? [.35, .75, .6] : [.25, .62, .5] });

  /* ===== QUINTAL ===== */
  AREAS.push(['Piscina Abandonada', 12.5, 35.5, 21.5, 43.5, -6, 2]);
  AREAS.push(['Jardim das Bananeiras', 0, 37, 8, 46, -4, 2]);
  AREAS.push(['Quintal', 0, 29, 24, 46, -6, 2]);
  box('paving', 0, YD - 1.5, 29, 13, YD, 46); box('paving', 21, YD - 1.5, 29, 24, YD, 46);
  box('paving', 13, YD - 1.5, 29, 21, YD, 36); box('paving', 13, YD - 1.5, 43, 21, YD, 46);
  box('pool', 13, YD - 1.5, 36, 21, YD - 1.2, 43);
  box('pool', 13, YD - 1.2, 36, 21, YD, 36.04, { solid: false }); box('pool', 13, YD - 1.2, 42.96, 21, YD, 43, { solid: false });
  box('pool', 13, YD - 1.2, 36, 13.04, YD, 43, { solid: false }); box('pool', 20.96, YD - 1.2, 36, 21, YD, 43, { solid: false });
  for (let i = 0; i < 3; i++) box('pool', 13.04, YD - 1.2, 36.04 + i * .5, 14.2, YD - .3 * (i + 1), 36.54 + i * .5, {});
  wall('x', 0, 29, 46, YD, 1.6, 'concrete', 'concrete');
  wall('z', 46, 0, 24, YD, 1.6, 'concrete', 'concrete');
  wall('x', 24, 29, 46, YD, 1.6, 'concrete', 'concrete');
  decal('mural', 12, -1.6, 45.88, 9, 'n'); decal('mural', 20.5, -1.6, 45.88, 6.5, 'n');
  decal('ivy', 23.88, -1.3, 33, 3.2, 'w'); decal('ivy', 23.88, -1.3, 39.5, 3.2, 'w'); decal('ivy', .12, -1.3, 33, 3.2, 'e');
  decal('brick', 21, -1.4, 29.12, 3, 's');
  // escada de fora (degraus pintados)
  const SC = [[.98, .6, .2], [.95, .45, .6], [.6, .4, .85], [.98, .85, .3], [.9, .3, .3]];
  for (let i = 0; i < 14; i++) box('paint', 14, YD, 29 + i * .4, 15.6, -.2 * (i + 1), 29.4 + i * .4, { color: SC[i % 5] });
  box('paint', 13.94, -.2, 29, 14, .9, 29.06, {}); box('paint', 15.6, -.2, 29, 15.66, .9, 29.06, {});
  // piscina azul de armar
  box('water', 5, YD, 31, 8, YD + .8, 33, { color: [.9, 1, 1] }); box('paint', 5.1, YD + .8, 31.1, 7.9, YD + .82, 32.9, { solid: false, color: [.5, .8, 1] });
  prop('props/PropaneTank', 10, 30.4, 10.6, 31, YD, .9); prop('props/GasCan', 22.2, 31.4, 22.6, 31.8, YD, .45, { solid: false });
  // jardim de brita com bananeiras
  box('gravel', 1, YD, 38, 7, YD + .12, 45, {}); box('wood', .9, YD, 37.85, 7.1, YD + .2, 38, {}); box('wood', 7, YD, 37.85, 7.15, YD + .2, 45, {});
  let bn = 0; const banana = (x, z, h) => { box('leaf', x - .14, YD, z - .14, x + .14, YD + h, z + .14, { vis: false }); prop('nature/PalmTree_' + (1 + (bn++ % 4)), x - .2, z - .2, x + .2, z + .2, YD, h + 1.6, { fitH: true, solid: false, rot: bn }); };
  banana(2, 40, 2.6); banana(4.6, 43.6, 3.1); banana(1.6, 44.2, 2.2); banana(5.8, 39.4, 2.4); banana(22.6, 44.6, 2.8); banana(10.5, 44.8, 2.5);
  box('woodL', 3, YD + .12, 41, 4.6, YD + .55, 41.5, {});                 // banco
  prop('props/Table_RoundSmall', 8.6, 41.2, 9.8, 42.2, YD, .75);
  [['Bush_1', 1.6, 38.8, 1.1], ['Bush_2', 6, 44, 1.2], ['Plant_1', 3.2, 39, .7], ['Plant_3', 5.4, 41.6, .8], ['Plant_5', 2.4, 43, .7], ['Flowers', 4.2, 40.2, .4], ['Flowers', 6.2, 42.8, .4], ['Grass', 2.6, 41.2, .4], ['Grass_2', 5, 38.8, .4], ['Grass', 3.6, 44.4, .4], ['Rock_1', 6.4, 38.7, .5], ['Rock_3', 1.5, 41.8, .4], ['Bush_1', 22.8, 40, 1.1], ['Bush_2', 23, 34.5, 1], ['Grass_2', 22.6, 38, .4], ['Plant_1', 12, 45.2, .7], ['Bush_1', 1, 31, 1], ['Plant_3', 1, 34.5, .8]].forEach((q, i) => prop('nature/' + q[0], q[1] - .3, q[2] - .3, q[1] + .3, q[2] + .3, YD + (q[1] < 7.2 && q[2] > 37.8 ? .12 : 0), q[3], { fitH: true, solid: false, rot: i }));
  box('woodL', 22, YD, 30.4, 23.6, YD + .5, 31.2, {});

  /* vizinhança (só visual, dá profundidade) */
  [[-14, -6, -3, 14, 5, 'plaster'], [-13, 16, -2, 34, 3.2, 'concrete'], [27, -4, 40, 12, 6.5, 'plaster'], [27, 16, 37, 30, 3.6, 'concrete'], [26, 34, 38, 50, 4.4, 'plaster'], [-2, 49, 12, 60, 4, 'concrete'], [14, 50, 26, 62, 6, 'plaster'], [-16, 38, -4, 52, 5, 'plaster'], [2, -16, 16, -6, 5.5, 'concrete']].forEach((b, i) => {
    box(b[5], b[0], YD, b[1], b[2], b[4], b[3], { solid: false, color: [[1, .95, .85], [.85, .9, 1], [1, .85, .75], [.9, 1, .9]][i % 4] }); box('roof', b[0] - .4, b[4], b[1] - .4, b[2] + .4, b[4] + .25, b[3] + .4, { solid: false });
  });
  [[-3, 6, 7], [-4, 30, 6], [27.5, 20, 8], [28, 45, 7], [10, 49, 8], [20, 49.5, 6.5], [-3.5, 44, 7.5], [8, -5, 7]].forEach((t, i) => prop('nature/PalmTree_' + (1 + i % 4), t[0] - .3, t[1] - .3, t[0] + .3, t[1] + .3, YD, t[2] + 3, { fitH: true, solid: false, rot: i }));
  /* portas abertas e janelas */
  prop('props/Door_1', 6.7, 12.12, 6.82, 13.1, 0, 2.2, { solid: false, rot: 1, fitH: true }); prop('props/Door_4', 14.2, 14.12, 14.32, 15.1, 0, 2.2, { solid: false, rot: 1, fitH: true });
  prop('props/Door_1', 9.7, 14.12, 9.82, 15.1, 0, 2.2, { solid: false, rot: 1, fitH: true }); prop('props/Door_4', 13.12, 9.2, 14.1, 9.32, 0, 2.2, { solid: false, fitH: true });
  prop('props/Window_Large1', 5, 4.86, 6.6, 4.98, 1, 1.3, { solid: false, fitH: true }); prop('props/Window_Large1', 10.2, 4.86, 11.8, 4.98, 1, 1.3, { solid: false, fitH: true });
  prop('props/Window_Small1', 5.4, 20.02, 6.6, 20.14, 1.3, 1, { solid: false, fitH: true }); prop('props/Window_Large1', 12.6, 20.02, 14.2, 20.14, 1, 1.3, { solid: false, fitH: true });
  prop('props/Curtains_Double', 17.76, 6.4, 17.88, 8, 1, 1.6, { solid: false, rot: 1, fitH: true });
  /* luminárias (uma por ambiente) */
  lamp(9, H, 2.5, 0xfff1d6); lamp(3.5, H, 8.5); lamp(10, H, 8.5); lamp(15.5, H, 8); lamp(7.5, H, 13, 0xa070ff, false); lamp(14.5, H, 13, 0xa070ff, false);
  lamp(2.3, H, 16); lamp(6, H, 17, 0xffe8f0); lamp(9.8, H, 17); lamp(15, H, 17); lamp(19, H, 16, 0xfff1d6); lamp(19, H, 24.5, 0xfff1d6); lamp(22, H, 16.5, 0xc9a0ff); lamp(22, H, 25);
  lamp(9, 3.3, 22.5, 0xffe0b0); lamp(5, -.3, 24, 0xff8866, false); lamp(13, -.3, 24, 0xffc890, false);
  /* pontos de nascimento e de passagem dos bots: [x,y,z] */
  const W = (x, y, z, sp) => { WAYPTS.push([x, y, z]); if (sp) SPAWNS.push([x, y, z]); };
  W(4, 0, 2.5, 1); W(12, 0, 2.5, 1); W(16.5, 0, 2.5); W(2.6, 0, 4.2); W(2.6, 0, 6.2);
  W(3.5, 0, 10, 1); W(5.6, 0, 7.5); W(6.3, 0, 8.5); W(8, 0, 8.5); W(10.5, 0, 8.6, 1); W(12.2, 0, 8.6); W(14, 0, 8.6); W(15.5, 0, 7.5, 1);
  W(1.6, 0, 11.2); W(1.6, 0, 13); W(2.4, 0, 16, 1); W(2.1, 0, 19.2); W(2.1, 0, 21);
  W(5.6, 0, 11.2); W(5.6, 0, 13); W(10.6, 0, 11.2); W(10.6, 0, 13); W(6.1, 0, 13.2); W(6.1, 0, 15.5, 1);
  W(9.1, 0, 13.2); W(9.1, 0, 15); W(9.6, 0, 17, 1); W(9.6, 0, 19.2); W(9.6, 0, 21);
  W(13.6, 0, 13.2); W(13.6, 0, 15); W(15, 0, 17, 1); W(15.6, 0, 19.2); W(15.6, 0, 21);
  W(17, 0, 13); W(19, 0, 13); W(19, 0, 11); W(19, 0, 2.5, 1); W(17.2, 0, 2.5);
  W(19, 0, 16.6); W(21, 0, 16.6); W(22, 0, 15, 1); W(19, 0, 24.6); W(21, 0, 24.6); W(22, 0, 25, 1); W(19, 0, 26.6); W(17, 0, 26.6);
  W(8, 0, 24, 1); W(14.5, 0, 26.5, 1); W(3, 0, 26, 1); W(14.8, 0, 28.2); W(0.8, 0, 20.6); W(2.4, 0, 20.6);
  W(14.8, YD, 35.4); W(0.8, YD, 27.8); W(2.6, YD, 27.8);
  W(5, YD, 24, 1); W(11, YD, 25.5, 1); W(16, YD, 23, 1); W(9, YD, 30); W(3, YD, 30);
  W(11, YD, 34, 1); W(4, YD, 35.5, 1); W(9.5, YD, 39, 1); W(11.5, YD, 44, 1); W(22.3, YD, 36, 1); W(17, YD, 44.6, 1); W(17, YD, 34.5); W(22.3, YD, 42);
  W(4, YD + .12, 42); W(13.6, YD - .3, 36.3); W(17, YD - 1.2, 39.5, 1);
}

/* ---------- transforma grupos em malhas com materiais ---------- */
const texCache = {};
function loadTex(name, srgb) {
  if (texCache[name]) return texCache[name];
  const t = new THREE.TextureLoader(LOADMGR).load('assets/textures/' + name + '.jpg'); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; if (srgb) t.encoding = THREE.sRGBEncoding;
  return texCache[name] = t;
}
function buildMeshes(scene) {
  for (const k in groups) {
    const G = groups[k], d = TEXDEF[k], geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(G.p, 3));
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(G.n, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(G.u, 2));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(G.c, 3));
    geo.setIndex(new THREE.BufferAttribute(new Uint32Array(G.i), 1));
    const file = d.flat ? null : (d.f || k), o = { vertexColors: true };
    if (file) o.map = loadTex(file + '_d', true);
    let mat;
    if (LIT) { if (file) { o.normalMap = loadTex(file + '_n', false); } o.roughness = d.rough || .88; o.metalness = d.metal || 0; mat = new THREE.MeshStandardMaterial(o); if (mat.normalMap) mat.normalScale.set(.9, .9); }
    else mat = new THREE.MeshBasicMaterial(o);
    if (d.c) mat.color.setRGB(lin(d.c[0]), lin(d.c[1]), lin(d.c[2]));
    if (k === 'water') { mat.transparent = true; mat.opacity = .82; }
    const m = new THREE.Mesh(geo, mat); m.matrixAutoUpdate = false; m.castShadow = m.receiveShadow = LIT; scene.add(m);
  }
}
/* carrega e posiciona os modelos GLB */
const MODELS = {};
function loadModels(files, done) {
  const L = new THREE.GLTFLoader(LOADMGR); let left = files.length; if (!left) done();
  files.forEach(f => L.load('assets/models/' + f + '.glb', g => {
    g.scene.traverse(o => { if (o.isMesh) { o.castShadow = o.receiveShadow = LIT; const conv = m => { if (LIT) { m.metalness = Math.min(m.metalness, .3); m.roughness = Math.max(m.roughness, .6); return m; } const l = new THREE.MeshLambertMaterial({ color: m.color, skinning: !!o.isSkinnedMesh }); return l; }; o.material = Array.isArray(o.material) ? o.material.map(conv) : conv(o.material); } });
    MODELS[f] = g.scene; if (--left === 0) done();
  }, undefined, () => { console.warn('modelo faltando', f); if (--left === 0) done(); }));
}
function placeProps(scene) {
  const bb = new THREE.Box3(), sz = new THREE.Vector3(), ct = new THREE.Vector3();
  for (const p of PROPS) {
    const src = MODELS[p.file]; if (!src) continue;
    const o = src.clone(true), holder = new THREE.Group(); holder.add(o); holder.rotation.y = p.rot * Math.PI / 2; holder.updateMatrixWorld(true);
    bb.setFromObject(holder); bb.getSize(sz);
    const s = p.fitH ? p.h / sz.y : Math.min((p.x1 - p.x0) / sz.x, (p.z1 - p.z0) / sz.z, p.h * 1.35 / sz.y);
    holder.scale.setScalar(s); holder.updateMatrixWorld(true); bb.setFromObject(holder); bb.getCenter(ct);
    holder.position.set((p.x0 + p.x1) / 2 - ct.x, p.top ? p.y + p.h - bb.max.y : p.y - bb.min.y, (p.z0 + p.z1) / 2 - ct.z);
    holder.updateMatrixWorld(true); holder.traverse(q => { q.matrixAutoUpdate = false; }); scene.add(holder);
  }
}

/* ---------- colisão ---------- */
const PR = 0.3, PH = 1.7, EYE = 1.55, STEP = 0.45;
function overlapTop(x, y, z) {
  let top = -1e9, hit = false;
  for (let i = 0; i < solids.length; i++) {
    const s = solids[i];
    if (x + PR > s[0] && x - PR < s[3] && z + PR > s[2] && z - PR < s[5] && y + PH > s[1] && y < s[4]) { hit = true; if (s[4] > top) top = s[4]; }
  }
  return hit ? top : null;
}
function tryMove(e, nx, nz) {
  const t = overlapTop(nx, e.y + .002, nz);
  if (t === null) { e.x = nx; e.z = nz; return true; }
  if (e.onGround && t - e.y <= STEP && overlapTop(nx, t + .002, nz) === null) { e.x = nx; e.z = nz; e.y = t; return true; }
  return false;
}
/* raio contra o cenário: devolve a distância do primeiro obstáculo (ou max) */
function rayWorld(ox, oy, oz, dx, dy, dz, max) {
  let best = max;
  const ix = 1 / dx, iy = 1 / dy, iz = 1 / dz;
  for (let i = 0; i < solids.length; i++) {
    const s = solids[i];
    let t1 = (s[0] - ox) * ix, t2 = (s[3] - ox) * ix; let tn = Math.min(t1, t2), tf = Math.max(t1, t2);
    t1 = (s[1] - oy) * iy; t2 = (s[4] - oy) * iy; tn = Math.max(tn, Math.min(t1, t2)); tf = Math.min(tf, Math.max(t1, t2));
    t1 = (s[2] - oz) * iz; t2 = (s[5] - oz) * iz; tn = Math.max(tn, Math.min(t1, t2)); tf = Math.min(tf, Math.max(t1, t2));
    if (tf >= tn && tf > 0 && tn < best && tn > 0) best = tn;
  }
  return best;
}
function areaName(x, y, z) {
  for (const a of AREAS) if (x >= a[1] && x <= a[3] && z >= a[2] && z <= a[4] && y >= a[5] && y <= a[6]) return a[0];
  return '';
}
