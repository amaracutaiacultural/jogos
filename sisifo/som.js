/* Sísifo: a oferenda. Som do teatro de mamulengo.
 * Música, ambiências e efeitos são sintetizados aqui (Web Audio, sem arquivos); só as falas são mp3 (ver som/CREDITS.md).
 *
 * window.SOM
 *   init()                    pode ser chamado a qualquer hora; o áudio destrava no primeiro toque/tecla
 *   musica(fase 1..20)        música + ambiência do cenário; musica(0) para tudo
 *   efeito(nome, forca, lado) forca 0..1 (padrão 0.7), lado -1 (esquerda) a 1 (direita), opcional
 *   esforco(0..1)             música mais lenta, grave, abafada e desafinada
 *   pausa(bool)
 *   vol("musica"|"efeitos"|"vozes", 0..1)   sem o 2º valor, devolve o atual. A ambiência segue o volume da música.
 *   falaAto(n 1..20)          Promise que resolve ao fim da fala (nunca rejeita)
 *
 * rola, chuva, vento, areia são contínuos: chamar de novo enquanto durar (rola some em 0,4 s; os outros em 3 s).
 */
(function () {
  'use strict';
  var SR = 22050, TAU = Math.PI * 2;
  var base = (document.currentScript && document.currentScript.src || 'sisifo/som.js').replace(/[^/]*(\?.*)?$/, '') + 'som/';

  /* ---------- síntese de amostras (funções puras) ---------- */
  function rng(s) { return function () { s = (s * 16807) % 2147483647; return s / 2147483647; }; }
  function buf(seg) { return new Float32Array(Math.ceil(seg * SR)); }
  // filtro de estado variável: tipo 0 passa-baixa, 1 passa-banda, 2 passa-alta
  function filtro(tipo, q) {
    var lo = 0, bd = 0;
    return function (x, f) {
      var k = 2 * Math.sin(Math.PI * Math.min(f, SR / 7) / SR), hi = x - lo - bd / q;
      bd += k * hi; lo += k * bd;
      return tipo === 0 ? lo : tipo === 1 ? bd : hi;
    };
  }
  function normalizar(d, pico) {
    var m = 0, i;
    for (i = 0; i < d.length; i++) m = Math.max(m, Math.abs(d[i]));
    if (m > 0) for (i = 0; i < d.length; i++) d[i] *= pico / m;
    var n = Math.min(d.length >> 1, 110);
    for (i = 0; i < n; i++) { d[i] *= i / n; d[d.length - 1 - i] *= i / n; }
    return d;
  }
  // soma um tom (com glissando de f0 a f1) em d, a partir de t0
  function tom(d, t0, dur, f0, f1, amp, o) {
    o = o || {};
    var i0 = (t0 * SR) | 0, n = (dur * SR) | 0, fase = 0, atq = o.ataque || 0.004, k = o.queda == null ? 4 : o.queda;
    for (var i = 0; i < n && i0 + i < d.length; i++) {
      var t = i / SR, u = i / n, f = f0 * Math.pow(f1 / f0, u) * (1 + (o.vib || 0) * Math.sin(TAU * (o.vibf || 6) * t));
      fase += f / SR;
      var x = Math.sin(TAU * fase);
      if (o.h) for (var h = 0; h < o.h.length; h++) x += o.h[h] * Math.sin(TAU * fase * (h + 2));
      d[i0 + i] += x * amp * Math.min(1, t / atq) * Math.exp(-k * u) * Math.min(1, (n - i) / 90);
    }
  }
  // soma ruído filtrado
  function ruido(d, t0, dur, f0, f1, amp, o) {
    o = o || {};
    var i0 = (t0 * SR) | 0, n = (dur * SR) | 0, fl = filtro(o.tipo == null ? 1 : o.tipo, o.q || 1.2), r = rng(o.semente || 7 + i0 + n);
    var atq = o.ataque || 0.002, k = o.queda == null ? 5 : o.queda;
    for (var i = 0; i < n && i0 + i < d.length; i++) {
      var u = i / n;
      d[i0 + i] += fl(r() * 2 - 1, f0 * Math.pow(f1 / f0, u)) * amp * Math.min(1, i / SR / atq) * Math.exp(-k * u) * Math.min(1, (n - i) / 90);
    }
  }
  // voz de boneco: pulso glotal + formantes (risos, arroto, bichos)
  function voz(d, t0, dur, f0, f1, form, amp, o) {
    o = o || {};
    var i0 = (t0 * SR) | 0, n = (dur * SR) | 0, fase = 0, r = rng(31 + i0);
    var fs = form.map(function () { return filtro(1, o.q || 7); });
    for (var i = 0; i < n && i0 + i < d.length; i++) {
      var u = i / n, f = f0 * Math.pow(f1 / f0, u) * (1 + (o.treme || 0.02) * (r() * 2 - 1));
      fase = (fase + f / SR) % 1;
      var x = (fase < 0.4 ? Math.sin(Math.PI * fase / 0.4) : 0) - 0.25 + (o.ar || 0.05) * (r() * 2 - 1), y = 0;
      for (var j = 0; j < fs.length; j++) y += fs[j](x, form[j]) / (j + 1);
      var env = Math.min(1, u / (o.ataque || 0.08)) * Math.min(1, (1 - u) / 0.3);
      if (o.rasgo) env *= 0.6 + 0.4 * Math.sin(TAU * o.rasgo * i / SR);
      d[i0 + i] += y * amp * env;
    }
  }
  // corda dedilhada (Karplus-Strong)
  function corda(d, t0, f, amp, dur, brilho) {
    var p = Math.max(2, Math.round(SR / f)), l = new Float32Array(p), r = rng(p * 13), i, i0 = (t0 * SR) | 0, n = (dur * SR) | 0;
    for (i = 0; i < p; i++) l[i] = r() * 2 - 1;
    for (i = 0; i < n && i0 + i < d.length; i++) {
      var j = i % p, x = l[j];
      l[j] = (x * brilho + l[(j + 1) % p] * (1 - brilho)) * 0.994;
      d[i0 + i] += x * amp * Math.min(1, (n - i) / 200);
    }
  }
  function pancada(d, t, f, amp) { // couro de zabumba / madeira
    tom(d, t, 0.32, f * 2.2, f, amp, { queda: 5, ataque: 0.002 });
    ruido(d, t, 0.03, 1800, 500, amp * 0.5);
  }
  function fole(d, t, dur, f, amp) { // nota de sanfona para fanfarras
    tom(d, t, dur, f, f, amp, { h: [0.55, 0.45, 0.25, 0.2], queda: 0.8, ataque: 0.03 });
    tom(d, t, dur, f * 1.006, f * 1.006, amp * 0.7, { h: [0.4, 0.4, 0.2], queda: 0.8, ataque: 0.03 });
  }
  function nota(m) { return 440 * Math.pow(2, (m - 69) / 12); }

  /* receitas: nome -> [duração, pico, função(d, sorteio, forca)] */
  var R = {
    empurra: [0.34, 0.55, function (d, r) { pancada(d, 0, 62 + r() * 8, 0.8); ruido(d, 0.02, 0.28, 500, 180, 0.5, { queda: 3 }); voz(d, 0.01, 0.2, 190 + r() * 30, 140, [520, 950], 0.35); }],
    rola: [1.0, 0.45, function (d, r) { ruido(d, 0, 1, 160, 170, 0.8, { tipo: 0, queda: 0, ataque: 0.05 }); for (var i = 0; i < 9; i++) pancada(d, i * 0.11 + r() * 0.03, 70 + r() * 50, 0.12 + r() * 0.12); }],
    calco: [0.3, 0.6, function (d) { pancada(d, 0, 190, 0.7); tom(d, 0.004, 0.12, 920, 870, 0.35, { queda: 6 }); tom(d, 0.05, 0.1, 610, 590, 0.3, { queda: 6 }); ruido(d, 0.02, 0.2, 2500, 900, 0.2); }],
    escorrega: [0.6, 0.5, function (d) { tom(d, 0, 0.55, 900, 190, 0.35, { queda: 1.5, vib: 0.05, vibf: 17, h: [0.2] }); ruido(d, 0, 0.55, 2600, 500, 0.5, { queda: 2, ataque: 0.04 }); }],
    tombo: [1.1, 0.8, function (d, r) { tom(d, 0, 0.3, 500, 120, 0.25, { queda: 2 }); for (var i = 0, t = 0.22; i < 6; i++, t += 0.17 - i * 0.018) { pancada(d, t, 75 + r() * 60, 0.9 - i * 0.12); ruido(d, t, 0.09, 1200, 300, 0.4 - i * 0.05); } corda(d, 0.24, 82, 0.3, 0.6, 0.6); }],
    cresce: [0.6, 0.55, function (d) { ruido(d, 0, 0.12, 700, 250, 0.7); pancada(d, 0.02, 90, 0.5); [67, 71, 74, 79].forEach(function (m, i) { corda(d, 0.08 + i * 0.07, nota(m), 0.35, 0.3, 0.55); }); }],
    ofega: [0.95, 0.4, function (d, r) { var k = 0.9 + r() * 0.2; ruido(d, 0, 0.32, 900 * k, 1500 * k, 0.6, { q: 2.5, queda: 1.5, ataque: 0.12 }); ruido(d, 0.45, 0.42, 1100 * k, 600 * k, 0.8, { q: 2.5, queda: 2, ataque: 0.06 }); voz(d, 0.47, 0.25, 210 * k, 170 * k, [600, 1100], 0.15, { ar: 0.5 }); }],
    sorriso: [0.8, 0.5, function (d) { voz(d, 0, 0.3, 300, 440, [380, 2100], 0.6, { q: 9 }); [79, 83, 86].forEach(function (m, i) { tom(d, 0.18 + i * 0.09, 0.4, nota(m), nota(m), 0.22, { h: [0, 0.25], queda: 5 }); }); }],
    gargalhada: [1.9, 0.6, function (d, r, f) { var n = 4 + Math.round(f * 5); for (var i = 0, t = 0; i < n; i++) { var alto = 430 - i * 18 + r() * 40; voz(d, t, 0.13, alto, alto * 0.82, i % 2 ? [800, 1300] : [720, 1150], 0.7); ruido(d, t, 0.05, 1800, 1400, 0.12); t += 0.17 - 0.004 * i; } voz(d, n * 0.16 + 0.02, 0.22, 240, 460, [500, 1800], 0.25, { ar: 0.8 }); }],
    chuva: [2.0, 0.35, function (d, r) { ruido(d, 0, 2, 2600, 2600, 0.4, { tipo: 1, q: 0.6, queda: 0, ataque: 0.01 }); for (var i = 0; i < 90; i++) { var f = 1500 + r() * 2500; tom(d, r() * 1.95, 0.025, f, f * 0.7, 0.05 + r() * 0.12); } }],
    vento: [3.0, 0.4, function (d, r) { var fl = filtro(1, 3.5), fase = 0; for (var i = 0; i < d.length; i++) { fase = i / d.length; d[i] = fl(r() * 2 - 1, 480 + 200 * Math.sin(TAU * fase) + 90 * Math.sin(TAU * 3 * fase)) * (0.75 + 0.25 * Math.sin(TAU * 2 * fase)); } }],
    areia: [2.0, 0.3, function (d, r) { ruido(d, 0, 2, 3000, 3000, 0.3, { q: 1, queda: 0 }); for (var i = 0; i < 260; i++) ruido(d, r() * 1.98, 0.012, 2800, 2000, 0.3 + r() * 0.5, { semente: 3 + i }); }],
    formiga: [0.55, 0.3, function (d, r) { for (var i = 0; i < 16; i++) { var t = i * 0.031 + r() * 0.012; ruido(d, t, 0.012, 3000, 2600, 0.7, { q: 5, semente: 11 + i }); tom(d, t, 0.02, 1700 + r() * 900, 1500, 0.15); } }],
    galinha: [0.9, 0.55, function (d, r) { [0, 0.16, 0.31].forEach(function (t) { voz(d, t, 0.09, 430 + r() * 60, 330, [1100, 2400], 0.6, { q: 5, rasgo: 45 }); }); voz(d, 0.48, 0.38, 520, 720, [1300, 2700], 0.8, { q: 5, rasgo: 38 }); }],
    ladrao: [0.8, 0.5, function (d) { [50, 53, 56].forEach(function (m, i) { corda(d, i * 0.13, nota(m), 0.6, 0.3, 0.7); }); voz(d, 0.42, 0.3, 150, 260, [450, 800], 0.6, { rasgo: 25 }); ruido(d, 0.45, 0.3, 500, 2200, 0.25, { ataque: 0.1 }); }],
    danca: [1.0, 0.5, function (d) { [72, 76, 79, 82, 81, 79].forEach(function (m, i) { tom(d, i * 0.14, 0.15, nota(m), nota(m), 0.35, { h: [0.3, 0.1], queda: 2, vib: 0.01 }); pancada(d, i * 0.14, i % 2 ? 160 : 80, 0.25); }); }],
    topo: [1.7, 0.6, function (d) { [[0, 67], [0.14, 71], [0.28, 74]].forEach(function (p) { fole(d, p[0], 0.15, nota(p[1]), 0.25); pancada(d, p[0], 80, 0.4); }); [67, 71, 74, 79].forEach(function (m) { fole(d, 0.45, 1.1, nota(m), 0.16); }); pancada(d, 0.45, 60, 0.7); ruido(d, 0.45, 1, 4200, 3800, 0.1, { q: 6, queda: 3 }); }],
    oferenda: [2.4, 0.55, function (d) { [0, 0.25, 0.5].forEach(function (t, i) { pancada(d, t, 70 + i * 6, 0.45 + i * 0.1); }); [55, 62, 67, 71].forEach(function (m) { fole(d, 0.75, 1.55, nota(m), 0.13); }); [1568, 2093].forEach(function (f, i) { tom(d, 0.75 + i * 0.2, 1.3, f, f, 0.12, { h: [0, 0.3], queda: 4 }); }); }],
    solta: [1.2, 0.6, function (d) { corda(d, 0, 196, 0.5, 0.25, 0.8); tom(d, 0.08, 0.9, 620, 130, 0.3, { queda: 0.8, vib: 0.02 }); pancada(d, 0.95, 55, 0.8); }],
    fio_arrebenta: [1.1, 0.75, function (d) { ruido(d, 0, 0.035, 4000, 2500, 1, { tipo: 2, queda: 3 }); corda(d, 0.005, 330, 0.7, 0.5, 0.95); tom(d, 0.01, 0.6, 700, 180, 0.3, { vib: 0.12, vibf: 19, queda: 4 }); corda(d, 0.06, 147, 0.35, 0.9, 0.7); }],
    mastiga: [0.55, 0.6, function (d, r) { [0, 0.22].forEach(function (t) { ruido(d, t, 0.11, 1400 + r() * 500, 450, 0.8, { queda: 3 }); pancada(d, t, 130 + r() * 30, 0.3); voz(d, t + 0.03, 0.14, 150 + r() * 25, 125, [380, 900], 0.3); }); }],
    engole: [0.6, 0.6, function (d) { voz(d, 0, 0.12, 170, 120, [350, 800], 0.4); tom(d, 0.1, 0.13, 520, 110, 0.6, { queda: 1.5, ataque: 0.02 }); tom(d, 0.27, 0.16, 90, 320, 0.45, { queda: 2.5, ataque: 0.02 }); }],
    arroto: [1.15, 0.8, function (d) { voz(d, 0, 0.75, 105, 62, [430, 920, 2200], 0.9, { treme: 0.22, rasgo: 27, ar: 0.2, q: 5, ataque: 0.05 }); voz(d, 0.72, 0.35, 70, 120, [600, 1000], 0.5, { treme: 0.15, rasgo: 19, q: 5 }); }],
    fanfarra_final: [6.0, 0.75, function (d, r) {
      var mel = [[0, 67, 2], [2, 67, 1], [3, 71, 1], [4, 74, 2], [6, 72, 1], [7, 71, 1], [8, 72, 2], [10, 76, 2], [12, 74, 4], [16, 79, 8]], u = 0.19;
      mel.forEach(function (p) { fole(d, p[0] * u, p[2] * u * 0.95, nota(p[1]), 0.2); tom(d, p[0] * u, p[2] * u * 0.9, nota(p[1] + 12), nota(p[1] + 12), 0.07, { h: [0.2], queda: 1, vib: 0.012 }); });
      [[0, 43], [4, 50], [8, 48], [12, 50], [16, 43]].forEach(function (p) { fole(d, p[0] * u, p[0] === 16 ? 2.6 : 0.6, nota(p[1]), 0.16); fole(d, p[0] * u, p[0] === 16 ? 2.6 : 0.6, nota(p[1] + 16), 0.07); });
      for (var i = 0; i < 16; i += 2) { pancada(d, i * u, 65, 0.5); pancada(d, (i + 1.5) * u, 65, 0.35); ruido(d, (i + 1) * u, 0.05, 2500, 1500, 0.2); }
      pancada(d, 16 * u, 52, 1); ruido(d, 16 * u, 2.4, 4300, 3900, 0.12, { q: 5, queda: 3 });
      for (i = 0; i < 70; i++) ruido(d, 16 * u + r() * 2.5, 0.02, 1200 + r() * 900, 900, 0.18, { semente: 50 + i }); // palmas
    }],
    /* extras das mecânicas */
    passo: [0.18, 0.45, function (d, r) { pancada(d, 0, 140 + r() * 30, 0.5); ruido(d, 0, 0.1, 900, 400, 0.4); }],
    trovao: [2.8, 0.75, function (d, r) { ruido(d, 0, 0.12, 2500, 800, 0.7, { queda: 2 }); ruido(d, 0.05, 2.7, 220, 60, 1, { tipo: 0, queda: 2.5, ataque: 0.05 }); for (var i = 0; i < 6; i++) pancada(d, 0.2 + r() * 1.4, 40 + r() * 25, 0.3); }],
    eco: [1.4, 0.55, function (d) { [1, 0.45, 0.22, 0.1].forEach(function (a, i) { pancada(d, i * 0.27, 210, a * 0.6); tom(d, i * 0.27, 0.3, 780, 760, a * 0.3); }); }],
    andorinha: [0.55, 0.35, function (d, r) { [0, 0.11, 0.24].forEach(function (t) { var f = 3000 + r() * 700; tom(d, t, 0.08, f, f * 1.35, 0.5, { queda: 2, ataque: 0.01 }); }); ruido(d, 0.3, 0.2, 900, 1600, 0.15, { ataque: 0.06 }); }],
    risos: [1.6, 0.45, function (d, r) { for (var p = 0; p < 4; p++) { var f = 170 + p * 85; for (var i = 0; i < 6; i++) voz(d, p * 0.07 + i * (0.16 + r() * 0.04), 0.12, f * (1.1 - i * 0.03), f * 0.9, [650 + p * 80, 1200 + p * 120], 0.3); } }]
  };
  function sintetizar(nome, forca, semente) {
    var c = R[nome], d = buf(c[0]);
    c[2](d, rng(1000 + (semente || 0) * 77), forca == null ? 0.7 : forca);
    return normalizar(d, c[1]);
  }

  /* ---------- instrumentos e sons de ambiente ---------- */
  var I = {
    zab: [0.45, 0.8, function (d) { pancada(d, 0, 58, 1); tom(d, 0, 0.4, 92, 84, 0.25, { queda: 6 }); }],
    bacalhau: [0.09, 0.4, function (d) { ruido(d, 0, 0.07, 2600, 1800, 1); tom(d, 0, 0.05, 340, 300, 0.4); }],
    tri: [0.5, 0.22, function (d) { [4180, 5320, 6700].forEach(function (f, i) { tom(d, 0, 0.45, f, f, 0.4 - i * 0.1, { queda: 6, ataque: 0.001 }); }); }],
    triab: [0.07, 0.16, function (d) { [4180, 5320].forEach(function (f) { tom(d, 0, 0.06, f, f, 0.4, { queda: 5, ataque: 0.001 }); }); }],
    passaro: [0.5, 0.3, function (d) { [0, 0.12, 0.26].forEach(function (t, i) { tom(d, t, 0.09, 2400 + i * 300, 3300 - i * 200, 0.5, { queda: 2, ataque: 0.01 }); }); }],
    galo: [1.4, 0.3, function (d) { [[0, 0.16, 420, 520], [0.2, 0.14, 560, 600], [0.38, 0.8, 700, 430]].forEach(function (p) { voz(d, p[0], p[1], p[2], p[3], [1000, 2200], 0.7, { rasgo: 30, q: 5 }); }); }],
    martelo: [0.7, 0.3, function (d) { [0, 0.24, 0.48].forEach(function (t) { pancada(d, t, 230, 0.6); tom(d, t, 0.14, 1350, 1330, 0.25); }); }],
    vaca: [1.3, 0.35, function (d) { voz(d, 0, 1.25, 118, 92, [320, 760], 1, { q: 6, ataque: 0.2 }); }],
    mosca: [1.2, 0.14, function (d) { tom(d, 0, 1.15, 215, 190, 0.5, { h: [0.6, 0.5, 0.4], queda: 0, ataque: 0.3, vib: 0.09, vibf: 4 }); }],
    cigarra: [2.2, 0.14, function (d, r) { var fl = filtro(1, 9); for (var i = 0; i < d.length; i++) d[i] = fl(r() * 2 - 1, 3100) * (0.5 + 0.5 * Math.sin(TAU * 62 * i / SR)) * Math.sin(Math.PI * i / d.length); }],
    abelha: [1.0, 0.16, function (d) { tom(d, 0, 0.95, 260, 300, 0.5, { h: [0.7, 0.4], queda: 0, ataque: 0.25, vib: 0.06, vibf: 9 }); }],
    gota: [0.7, 0.28, function (d) { [1, 0.35, 0.12].forEach(function (a, i) { tom(d, i * 0.19, 0.07, 900, 1900, a, { queda: 3 }); }); }],
    sapo: [0.7, 0.35, function (d) { [0, 0.3].forEach(function (t) { voz(d, t, 0.22, 130, 165, [500, 1300], 1, { rasgo: 34, q: 8 }); }); }],
    grilo: [0.6, 0.18, function (d) { [0, 0.07, 0.14, 0.32, 0.39, 0.46].forEach(function (t) { tom(d, t, 0.04, 4300, 4300, 0.6, { queda: 1 }); }); }],
    brilho: [1.6, 0.2, function (d) { [86, 93, 98].forEach(function (m, i) { tom(d, i * 0.22, 1.0, nota(m), nota(m), 0.4, { queda: 5 }); }); }],
    coruja: [1.2, 0.3, function (d) { tom(d, 0, 0.3, 390, 360, 0.7, { h: [0.15], queda: 1, ataque: 0.07 }); tom(d, 0.45, 0.65, 370, 320, 0.8, { h: [0.15], queda: 1.5, ataque: 0.08, vib: 0.02 }); }],
    corvo: [0.9, 0.25, function (d) { [0, 0.33].forEach(function (t) { voz(d, t, 0.24, 340, 280, [1200, 1900], 1, { rasgo: 70, q: 4, ar: 0.4 }); }); }],
    picareta: [0.6, 0.3, function (d) { tom(d, 0, 0.25, 1900, 1870, 0.4, { h: [0.4] }); pancada(d, 0, 150, 0.4); ruido(d, 0.12, 0.45, 1500, 700, 0.25); }],
    pedrisco: [1.0, 0.25, function (d, r) { for (var i = 0; i < 12; i++) pancada(d, r() * 0.8, 200 + r() * 260, 0.15 + r() * 0.3); }],
    corda_range: [1.0, 0.25, function (d) { voz(d, 0, 0.9, 58, 92, [700, 1500], 1, { q: 11, treme: 0.1, ataque: 0.3 }); }],
    sino: [2.6, 0.3, function (d) { [[1, 1], [2.01, 0.5], [2.74, 0.35], [4.1, 0.15]].forEach(function (p) { tom(d, 0, 2.5, 294 * p[0], 294 * p[0], p[1], { queda: 5 }); }); }],
    fogo: [1.0, 0.3, function (d, r) { ruido(d, 0, 1, 400, 400, 0.15, { tipo: 0, queda: 0 }); for (var i = 0; i < 22; i++) ruido(d, r() * 0.98, 0.006 + r() * 0.012, 2500, 1200, 0.2 + r() * 0.8, { semente: 9 + i }); }],
    rojao: [1.6, 0.25, function (d, r) { tom(d, 0, 0.7, 600, 2100, 0.2, { queda: 0 }); ruido(d, 0.75, 0.4, 900, 200, 1); for (var i = 0; i < 25; i++) ruido(d, 0.85 + r() * 0.6, 0.008, 3500, 2500, 0.3, { semente: 70 + i }); }]
  };

  /* ---------- fases: cenário, música e ambiência ---------- */
  // cama: ruído contínuo [tipo, freq, q, ganho]; ev: [som, intervalo médio em s, ganho]
  var VENTO = [1, 420, 2.5, 0.10];
  var F = [
    { n: 'quintal ao amanhecer', bpm: 92, tom: 55, modo: 'maior', cama: [1, 600, 1, 0.02], ev: [['passaro', 3, 1], ['galo', 14, 0.8]] },
    { n: 'horta', bpm: 96, tom: 57, modo: 'maior', cama: null, ev: [['passaro', 4, 0.9], ['gota', 3.5, 0.8], ['abelha', 11, 0.7]] },
    { n: 'canteiro de obras', bpm: 100, tom: 53, modo: 'mixo', cama: [0, 180, 0.8, 0.10], ev: [['martelo', 4, 0.9], ['pedrisco', 9, 0.7]] },
    { n: 'serra com mirante', bpm: 94, tom: 50, modo: 'mixo', cama: VENTO, ev: [['corvo', 12, 0.5], ['passaro', 8, 0.6]] },
    { n: 'curral', bpm: 98, tom: 55, modo: 'mixo', cama: null, ev: [['vaca', 9, 0.9], ['mosca', 4, 0.9]] },
    { n: 'galinheiro ao meio-dia', bpm: 108, tom: 57, modo: 'mixo', cama: null, ev: [['cigarra', 4, 1], ['galo', 11, 0.7], ['mosca', 9, 0.6]] },
    { n: 'campo florido', bpm: 104, tom: 60, modo: 'lidio', cama: [1, 800, 0.8, 0.02], ev: [['passaro', 2, 0.9], ['abelha', 5, 0.8]] },
    { n: 'toca do ladrão', bpm: 90, tom: 52, modo: 'menor', cama: [0, 110, 1, 0.18], ev: [['gota', 2.2, 1], ['pedrisco', 10, 0.5]] },
    { n: 'brejo na chuva', bpm: 88, tom: 50, modo: 'dorico', cama: [1, 2600, 0.6, 0.07], ev: [['sapo', 2.5, 0.9], ['gota', 1.5, 0.6]] },
    { n: 'pedreira', bpm: 96, tom: 48, modo: 'dorico', cama: VENTO, ev: [['picareta', 4.5, 0.9], ['pedrisco', 5, 0.8]] },
    { n: 'cânion', bpm: 112, tom: 52, modo: 'frigio', cama: [1, 340, 5, 0.09], ev: [['corvo', 8, 0.8], ['pedrisco', 8, 0.5]] },
    { n: 'mata na neblina', bpm: 80, tom: 50, modo: 'menor', cama: [0, 500, 0.8, 0.07], ev: [['coruja', 7, 0.9], ['gota', 3, 0.7]] },
    { n: 'deserto à noite', bpm: 0, tom: 50, modo: 'menor', cama: [1, 260, 2, 0.1], ev: [] },
    { n: 'morro sob as estrelas', bpm: 84, tom: 55, modo: 'lidio', cama: null, ev: [['grilo', 1.1, 1], ['brilho', 6, 0.8]] },
    { n: 'ruínas do templo', bpm: 86, tom: 49, modo: 'frigio', cama: VENTO, ev: [['pedrisco', 7, 0.6], ['coruja', 13, 0.6], ['sino', 17, 0.4]] },
    { n: 'ponte de cordas', bpm: 90, tom: 52, modo: 'dorico', cama: [1, 1100, 0.7, 0.05], ev: [['corda_range', 2.6, 1], ['sapo', 11, 0.4]] },
    { n: 'cemitério de bolas', bpm: 72, tom: 48, modo: 'menor', cama: [1, 300, 3, 0.08], ev: [['sino', 9, 0.8], ['corvo', 12, 0.5], ['grilo', 4, 0.5]] },
    { n: 'festa junina', bpm: 116, tom: 55, modo: 'maior', cama: null, ev: [['fogo', 1, 0.8], ['rojao', 9, 0.8]] },
    { n: 'penhasco na tempestade', bpm: 104, tom: 47, modo: 'menor', cama: [1, 520, 2, 0.16], ev: [['gota', 0.7, 0.6], ['pedrisco', 8, 0.5]], trovoes: 9 },
    { n: 'altar do Glorioso', bpm: 82, tom: 55, modo: 'maior', cama: [1, 420, 2, 0.04], ev: [['sino', 8, 0.6], ['brilho', 7, 0.6], ['passaro', 9, 0.4]] }
  ];
  var MODOS = { maior: [0, 2, 4, 5, 7, 9, 11], mixo: [0, 2, 4, 5, 7, 9, 10], lidio: [0, 2, 4, 6, 7, 9, 11], dorico: [0, 2, 3, 5, 7, 9, 10], menor: [0, 2, 3, 5, 7, 8, 10], frigio: [0, 1, 3, 5, 7, 8, 10] };
  // baião original: graus da escala por semicolcheia ('.' = segura/pausa), 2 compassos por linha
  var TEMAS = [
    ['4..4 5.4. 2..3 4...', '5..5 6.5. 4... ....', '4..4 5.4. 2..1 0...', '1..2 3.1. 0... ....'],
    ['0.2. 4..4 .5.4 2...', '1.3. 5..5 .6.5 4...', '7..6 5.4. 5..4 2...', '3.2. 1.2. 0... ....'],
    ['7... 6.7. 4..4 ....', '5... 4.5. 2..2 ....', '3.4. 5.3. 4.2. 1...', '2..1 .2.1 0... ....'],
    ['..4. 4.5. 7..6 5.4.', '..3. 3.4. 6..5 4...', '..4. 4.5. 7..8 9...', '8.7. 5.4. 7... ....']
  ].map(function (t) { return t.join('').replace(/ /g, ''); });
  var PROG = [[0, 0, 4, 0], [0, 3, 4, 0], [0, 5, 3, 4], [0, 0, 6, 0]];

  /* ---------- motor (funciona em AudioContext ou OfflineAudioContext) ---------- */
  var volumes = { musica: 0.7, efeitos: 0.9, vozes: 1 };

  function Motor(ctx) {
    var M = this, cache = {}, g = function (v, dest) { var n = ctx.createGain(); n.gain.value = v; n.connect(dest); return n; };
    var lim = ctx.createDynamicsCompressor();
    lim.threshold.value = -9; lim.knee.value = 6; lim.ratio.value = 12; lim.attack.value = 0.003; lim.release.value = 0.2;
    lim.connect(g(0.85, ctx.destination));
    var bus = { musica: g(volumes.musica, lim), efeitos: g(volumes.efeitos, lim), vozes: g(volumes.vozes, lim) };
    var duck = g(1, bus.musica);
    var abafa = ctx.createBiquadFilter(); abafa.type = 'lowpass'; abafa.frequency.value = 9000; abafa.connect(duck);
    M.ctx = ctx; M.bus = bus; M.duck = duck; M.esf = 0;

    var ondaSanfona = ctx.createPeriodicWave(new Float32Array(10), new Float32Array([0, 1, 0.6, 0.55, 0.3, 0.28, 0.14, 0.12, 0.07, 0.05]));
    var ondaPife = ctx.createPeriodicWave(new Float32Array(5), new Float32Array([0, 1, 0.22, 0.12, 0.04]));

    function amostra(tabela, nome, forca, semente) {
      var k = nome + '|' + (semente || 0) + (nome === 'gargalhada' ? '|' + Math.round(forca * 4) : '');
      if (!cache[k]) {
        var d = tabela === R ? sintetizar(nome, forca, semente) : (function () {
          var c = I[nome], x = buf(c[0]); c[2](x, rng(500), 1); return normalizar(x, c[1]);
        })();
        var b = ctx.createBuffer(1, d.length, SR); b.getChannelData(0).set(d); cache[k] = b;
      }
      return cache[k];
    }
    M.amostra = function (nome, forca, semente) { return amostra(R[nome] ? R : I, nome, forca, semente); };

    function tocar(b, t, ganho, destino, taxa, lado) {
      var s = ctx.createBufferSource(), v = ctx.createGain(), fim = v;
      s.buffer = b; s.playbackRate.value = taxa || 1; v.gain.value = ganho; s.connect(v);
      if (lado && ctx.createStereoPanner) { fim = ctx.createStereoPanner(); fim.pan.value = Math.max(-1, Math.min(1, lado)); v.connect(fim); }
      fim.connect(destino); s.start(t);
      return s;
    }

    /* efeitos */
    var vez = {}, ultimo = {}, camadas = {};
    var MINIMO = { empurra: 0.18, ofega: 0.8, sorriso: 0.3, gargalhada: 1.2, chuva: 0, formiga: 0.4, galinha: 0.6, passo: 0.06, mastiga: 0.25, andorinha: 0.15 };
    var SUSTENTA = { rola: 0.4, chuva: 3, vento: 3, areia: 3 };
    M.efeito = function (nome, forca, lado, quando) {
      if (!R[nome]) return false;
      var f = forca == null || isNaN(forca) ? 0.7 : Math.max(0, Math.min(1, +forca)), t = quando == null ? ctx.currentTime : quando;
      if (SUSTENTA[nome]) {
        var c = camadas[nome];
        if (!c) {
          if (f <= 0) return true;
          c = camadas[nome] = { g: ctx.createGain(), p: ctx.createStereoPanner ? ctx.createStereoPanner() : null, s: ctx.createBufferSource() };
          c.s.buffer = amostra(R, nome, 1); c.s.loop = true; c.s.connect(c.g);
          if (c.p) { c.g.connect(c.p); c.p.connect(bus.efeitos); } else c.g.connect(bus.efeitos);
          c.g.gain.value = 0; c.s.start(t);
        }
        if (c.p) c.p.pan.setTargetAtTime(Math.max(-1, Math.min(1, lado || 0)), t, 0.1);
        if (nome === 'rola') c.s.playbackRate.setTargetAtTime(0.7 + 0.6 * f, t, 0.15);
        c.g.gain.cancelScheduledValues(t);
        c.g.gain.setTargetAtTime(f, t, 0.08);
        c.fim = t + SUSTENTA[nome];
        c.g.gain.setTargetAtTime(0, c.fim, 0.15);
        return true;
      }
      if (ultimo[nome] != null && t - ultimo[nome] < (MINIMO[nome] == null ? 0.04 : MINIMO[nome])) return false;
      ultimo[nome] = t;
      var n = (vez[nome] = ((vez[nome] || 0) + 1) % 3);
      var variar = /^(empurra|passo|mastiga|ofega|formiga|galinha|andorinha)$/.test(nome);
      var b = amostra(R, nome, f, variar ? n : 0);
      var taxa = variar ? 0.95 + 0.05 * n : 1;
      if (nome === 'fio_arrebenta') taxa = 0.85 + 0.12 * n;
      tocar(b, t, 0.35 + 0.65 * f, bus.efeitos, taxa, lado);
      if (nome === 'fanfarra_final') { duck.gain.cancelScheduledValues(t); duck.gain.setTargetAtTime(0.0001, t, 0.1); duck.gain.setTargetAtTime(1, t + 5.6, 0.8); }
      return true;
    };

    /* música e ambiência */
    var fase = null, pararCama = null, passo = 0, prox = 0, proxEv = [], saida = null, seco = null, sorte = rng(4242);

    M.musica = function (n, quando) {
      var t = quando == null ? ctx.currentTime : quando;
      if (saida) { var velhas = [saida, seco]; velhas.forEach(function (x) { x.gain.setTargetAtTime(0, t, 0.25); }); setTimeout(function () { velhas.forEach(function (x) { x.disconnect(); }); }, 2000); saida = seco = null; }
      if (pararCama) { pararCama(t + 1.5); pararCama = null; }
      fase = F[n - 1] || null;
      if (!fase) return;
      fase.num = n; passo = 0; prox = t + 0.1;
      saida = ctx.createGain(); saida.connect(abafa); seco = ctx.createGain(); seco.connect(duck);
      saida.gain.value = seco.gain.value = 0; saida.gain.setTargetAtTime(1, t, 0.4); seco.gain.setTargetAtTime(1, t, 0.4);
      if (fase.cama) {
        var s = ctx.createBufferSource(), fl = ctx.createBiquadFilter(), v = ctx.createGain(), lfo = ctx.createOscillator(), prof = ctx.createGain();
        var rb = ctx.createBuffer(1, SR * 3, SR), d = rb.getChannelData(0), r = rng(99);
        for (var i = 0; i < d.length; i++) d[i] = r() * 2 - 1;
        s.buffer = rb; s.loop = true;
        fl.type = fase.cama[0] === 0 ? 'lowpass' : 'bandpass'; fl.frequency.value = fase.cama[1]; fl.Q.value = fase.cama[2];
        v.gain.value = fase.cama[3];
        lfo.frequency.value = 0.11; prof.gain.value = fase.cama[1] * 0.3; lfo.connect(prof); prof.connect(fl.frequency);
        s.connect(fl); fl.connect(v); v.connect(seco); s.start(t); lfo.start(t);
        pararCama = function (tt) { s.stop(tt); lfo.stop(tt); };
      }
      proxEv = fase.ev.map(function (e) { return t + 0.5 + sorte() * e[1]; });
      if (fase.trovoes) proxEv.push(t + 4 + sorte() * fase.trovoes);
    };

    function grau(f, g) { var m = MODOS[f.modo]; return f.tom + 12 * Math.floor(g / 7) + m[((g % 7) + 7) % 7]; }

    function sopro(onda, midi, t, dur, ganho, atq, vib) {
      var o = ctx.createOscillator(), v = ctx.createGain(), e = M.esf;
      o.setPeriodicWave(onda); o.frequency.value = nota(midi);
      // fole cansado: a nota cede e balança
      o.detune.setValueAtTime(-18 * e, t); o.detune.linearRampToValueAtTime(-70 * e + (sorte() - 0.5) * 30 * e, t + dur);
      if (vib) { o.detune.setValueAtTime(vib, t + dur * 0.5); o.detune.linearRampToValueAtTime(-vib, t + dur * 0.75); o.detune.linearRampToValueAtTime(0, t + dur); }
      v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(ganho, t + atq);
      v.gain.setTargetAtTime(ganho * 0.6, t + atq, dur * 0.5); v.gain.setTargetAtTime(0, t + dur, 0.025);
      o.connect(v); v.connect(saida); o.start(t); o.stop(t + dur + 0.15);
    }

    function semicolcheia(t, dt) {
      var f = fase, e = M.esf, s = passo % 16, compasso = Math.floor(passo / 8), bloco = Math.floor(passo / 32);
      var sec = bloco % 4, p8 = passo % 8, acorde = PROG[(f.num - 1) % 4][Math.floor(compasso / 2) % 4];
      var sombrio = /menor|frigio/.test(f.modo);
      // zabumba: grave no 1 e na 4ª semicolcheia, bacalhau no contratempo
      if (p8 === 0 || p8 === 3) tocar(M.amostra('zab'), t, (p8 === 0 ? 0.55 : 0.36) * (1 + 0.4 * e), saida, 1 - 0.2 * e);
      if (p8 === 6 && e > 0.55) tocar(M.amostra('zab'), t, 0.3 * e, saida, 0.75);
      if ((p8 === 2 || p8 === 6) && !(sombrio && sec === 0)) tocar(M.amostra('bacalhau'), t, 0.35 * (1 - 0.6 * e), saida);
      // triângulo
      if (e < 0.7 && f.bpm >= 86) tocar(M.amostra(p8 % 4 === 2 ? 'tri' : 'triab'), t, (p8 % 2 ? 0.35 : 0.55) * (1 - e) * (sombrio ? 0.5 : 1), saida);
      // sanfona: baixo e acordes
      if (p8 === 0 || p8 === 3) sopro(ondaSanfona, grau(f, acorde + (p8 === 3 ? 4 : 0)) - 12, t, dt * 2.6, 0.10, 0.02);
      if (p8 === 2 || p8 === 6) [0, 2, 4].forEach(function (i) { sopro(ondaSanfona, grau(f, acorde + i), t, dt * (e > 0.6 ? 2 : 1.3), 0.028, 0.015); });
      // melodia: sanfona e pífano se revezam; no cansaço ela falha
      var tema = TEMAS[(f.num - 1 + (sec === 2 ? 1 : 0)) % 4], i = passo % tema.length, c = tema[i];
      if (c !== '.' && sec !== 3 && !(e > 0.75 && i % 4 !== 0)) {
        var n = 1; while (i + n < tema.length && tema[i + n] === '.' && n < 4) n++;
        var pife = sec === 1 && e < 0.5;
        sopro(pife ? ondaPife : ondaSanfona, grau(f, +c + 7) + (pife && f.tom < 54 ? 12 : 0) - (e > 0.6 ? 12 : 0), t, dt * n * 0.92, pife ? 0.085 : 0.065, pife ? 0.03 : 0.02, n > 2 ? 14 : 0);
      }
    }

    // agenda tudo até o instante 'ate'
    M.agendar = function (ate) {
      if (!fase) return;
      var e = M.esf, t0 = ctx.currentTime;
      abafa.frequency.setTargetAtTime(9000 * Math.pow(0.17, e), t0, 0.3);
      if (fase.bpm) {
        if (prox < t0 - 0.05) prox = t0 + 0.05;
        while (prox < ate) {
          var dt = 60 / (fase.bpm * (1 - 0.3 * M.esf)) / 4;
          semicolcheia(prox, dt); prox += dt; passo++;
        }
      }
      for (var k = 0; k < proxEv.length; k++) {
        var ev = fase.ev[k], medio = ev ? ev[1] : fase.trovoes;
        while (proxEv[k] < ate) {
          var t = Math.max(proxEv[k], t0);
          if (ev) tocar(M.amostra(ev[0]), t, ev[2], seco, 0.93 + sorte() * 0.14, (sorte() - 0.5) * 1.4);
          else tocar(M.amostra('trovao'), t, 0.55, seco, 0.9);
          proxEv[k] += medio * (0.6 + sorte() * 0.8);
        }
      }
    };
  }

  /* ---------- API ao vivo ---------- */
  var ctx = null, motor = null, pausado = false, pendente = 0, esfAlvo = 0, falas = {}, falaAtual = null, ligado = false;

  function seguro(f) { return function () { try { return f.apply(null, arguments); } catch (e) { if (window.console) console.warn('SOM', e); } }; }

  var criar = seguro(function () {
    if (ctx) return;
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    var m = new Motor(ctx);
    motor = m; motor.esf = esfAlvo;
    if (pendente) tocarFase(pendente);
    // prepara os efeitos aos poucos, para o primeiro uso não engasgar
    var fila = Object.keys(R), aquecer = setInterval(seguro(function () {
      var nome = fila.shift();
      if (!nome) return clearInterval(aquecer);
      motor.amostra(nome, 0.7, 0);
    }), 90);
    setInterval(seguro(function () {
      if (ctx.state !== 'running') return;
      motor.esf += (esfAlvo - motor.esf) * 0.12;
      motor.agendar(ctx.currentTime + 0.25);
    }), 60);
  });

  var tocarFase = seguro(function (n) { motor.musica(n); });

  var destravar = seguro(function () {
    criar();
    if (!ctx || pausado || document.hidden) return;
    if (ctx.state !== 'running') {
      var p = ctx.resume(); if (p && p.catch) p.catch(function () {});
      var s = ctx.createBufferSource(); s.buffer = ctx.createBuffer(1, 1, SR); s.connect(ctx.destination); s.start(0);
    }
  });

  var init = seguro(function () {
    if (ligado) return;
    ligado = true;
    ['pointerdown', 'pointerup', 'touchstart', 'touchend', 'click', 'keydown'].forEach(function (ev) {
      window.addEventListener(ev, destravar, { capture: true, passive: true });
    });
    document.addEventListener('visibilitychange', seguro(function () {
      if (!ctx) return;
      if (document.hidden) ctx.suspend(); else if (!pausado) ctx.resume();
    }));
  });

  function carregar(n) {
    if (!falas[n]) {
      falas[n] = fetch(base + arquivo(n) + '.mp3?v=3') // muda o número quando trocar algum mp3
        .then(function (r) { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); })
        .then(function (a) { return new Promise(function (ok, erro) { ctx.decodeAudioData(a, ok, erro); }); });
      falas[n].catch(function () { delete falas[n]; });
    }
    return falas[n];
  }

  function arquivo(n) { return typeof n === 'string' ? 'g_' + n : 'fala_' + (n < 10 ? '0' : '') + n; }
  // falas curtas do balão (chaves do objeto FALAS da prova)
  var CHAVES = /^(ini1|ini9|mais|grande|eu|sono|cheiro|exibido|galinha|ups|chao|cheira|pesa|molhada|[ie]\d{1,2}[a-z0-9]*)$/; // i<fase> e e<fase><evento>: falas das fases 2-8 e 10-20

  function falaAto(n) {
    return new Promise(function (pronto) {
      var fonte = null, fim = false, espera = 0, limite = 4;
      function acabar() {
        if (fim) return;
        fim = true; clearInterval(relogio);
        try { if (fonte) { fonte.onended = null; fonte.stop(); } if (motor) motor.duck.gain.setTargetAtTime(1, ctx.currentTime, 0.4); } catch (e) {}
        if (falaAtual === acabar) falaAtual = null;
        pronto();
      }
      // garantia: mesmo sem áudio (bloqueado, sem arquivo) o jogo segue; o tempo não conta durante a pausa
      var relogio = setInterval(function () { if (!pausado && !document.hidden && (espera += 0.25) > limite) acabar(); }, 250);
      try {
        if (typeof n !== 'string') { n = Math.round(n); if (!(n >= 1 && n <= 20)) return acabar(); }
        else if (!CHAVES.test(n)) return acabar();
        if (falaAtual) falaAtual();
        falaAtual = acabar;
        init(); criar();
        if (!ctx) return;
        carregar(n).then(function (b) {
          if (fim) return;
          fonte = ctx.createBufferSource(); fonte.buffer = b; fonte.connect(motor.bus.vozes);
          fonte.onended = acabar; limite = espera + b.duration + 1;
          motor.duck.gain.setTargetAtTime(0.3, ctx.currentTime, 0.15);
          fonte.start();
        }).catch(function () { limite = 2.5; });
      } catch (e) { limite = 2.5; }
    });
  }

  window.SOM = {
    init: init,
    musica: seguro(function (n) {
      init();
      pendente = Math.round(n) || 0;
      if (motor) tocarFase(pendente);
      if (ctx && pendente >= 1 && pendente <= 20) carregar(pendente).catch(function () {});
    }),
    efeito: seguro(function (nome, forca, lado) {
      if (motor && ctx.state === 'running' && !pausado) motor.efeito(nome, forca, lado);
    }),
    esforco: seguro(function (x) { esfAlvo = Math.max(0, Math.min(1, +x || 0)); }),
    pausa: seguro(function (p) {
      pausado = !!p;
      if (!ctx) return;
      var r = pausado ? ctx.suspend() : ctx.resume(); if (r && r.catch) r.catch(function () {});
    }),
    vol: seguro(function (qual, v) {
      if (!(qual in volumes)) return;
      if (v == null || isNaN(v)) return volumes[qual];
      volumes[qual] = Math.max(0, Math.min(1, +v));
      if (motor) motor.bus[qual].gain.value = volumes[qual];
      return volumes[qual];
    }),
    falaAto: falaAto,
    fala: function (chave) { return falaAto(String(chave)); },
    /* usado só pelos testes de medição */
    _teste: { R: R, I: I, F: F, SR: SR, Motor: Motor, sintetizar: sintetizar, volumes: volumes, estado: function () { return ctx && ctx.state; } }
  };
})();
