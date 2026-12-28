/* Sísifo v2: efeitos refeitos. Síntese própria (Web Audio), sem arquivos nem amostras de terceiros.
 * Carregar DEPOIS de som.js. Troca receitas em SOM._teste.R e cria 'arranco' e 'enxurrada'. */
(function () {
  'use strict';
  if (!window.SOM || !SOM._teste) return;
  var R = SOM._teste.R, SR = SOM._teste.SR, TAU = Math.PI * 2;
  function sat(v, a, b) { return v < a ? a : v > b ? b : v; }
  // passa-banda (1) ou passa-baixa (0) de estado variável
  function filtro(tipo, q) {
    var lo = 0, bd = 0;
    return function (x, f) { var k = 2 * Math.sin(Math.PI * Math.min(f, SR / 7) / SR), hi = x - lo - bd / q; bd += k * hi; lo += k * bd; return tipo ? bd : lo; };
  }
  function env(i, n, atq, queda) { var u = i / n; return Math.min(1, i / (atq * SR + 1)) * Math.exp(-queda * u) * Math.min(1, (n - i) / 130); }
  function ruido(d, r, t0, dur, f0, f1, amp, o) {
    o = o || {};
    var i0 = (t0 * SR) | 0, n = (dur * SR) | 0, fl = filtro(o.pb ? 0 : 1, o.q || 1.1);
    for (var i = 0; i < n && i0 + i < d.length; i++)
      d[i0 + i] += fl(r() * 2 - 1, f0 * Math.pow(f1 / f0, i / n)) * amp * env(i, n, o.atq || 0.003, o.queda == null ? 4 : o.queda);
  }
  function tom(d, t0, dur, f0, f1, amp, o) {
    o = o || {};
    var i0 = (t0 * SR) | 0, n = (dur * SR) | 0, fase = 0;
    for (var i = 0; i < n && i0 + i < d.length; i++) {
      fase += f0 * Math.pow(f1 / f0, i / n) * (1 + (o.vib || 0) * Math.sin(TAU * (o.vibf || 7) * i / SR)) / SR;
      d[i0 + i] += Math.sin(TAU * fase) * amp * env(i, n, o.atq || 0.003, o.queda == null ? 4 : o.queda);
    }
  }
  // voz de boneco: pulso glotal e formantes que se movem (form0 -> form1)
  function voz(d, r, t0, dur, f0, f1, form0, form1, amp, o) {
    o = o || {};
    var i0 = (t0 * SR) | 0, n = (dur * SR) | 0, fase = 0, fs = form0.map(function () { return filtro(1, o.q || 6); });
    for (var i = 0; i < n && i0 + i < d.length; i++) {
      var u = i / n, f = f0 * Math.pow(f1 / f0, u) * (1 + (o.treme || 0.025) * (r() * 2 - 1));
      fase = (fase + f / SR) % 1;
      var x = (fase < 0.42 ? Math.sin(Math.PI * fase / 0.42) : 0) - 0.27 + (o.ar || 0.08) * (r() * 2 - 1), y = 0;
      for (var j = 0; j < fs.length; j++) y += fs[j](x, form0[j] + (form1[j] - form0[j]) * u) / (j + 1);
      var e = Math.min(1, u / (o.atq || 0.1)) * Math.min(1, (1 - u) / 0.35);
      if (o.rasgo) e *= 0.62 + 0.38 * Math.sin(TAU * o.rasgo * i / SR);
      d[i0 + i] += y * amp * e;
    }
  }
  function baque(d, r, t, f, amp) { // corpo/madeira no chão de barro
    tom(d, t, 0.26, f * 2.4, f * 0.8, amp, { queda: 5 });
    ruido(d, r, t, 0.035, 2200, 700, amp * 0.55);
    ruido(d, r, t, 0.14, 420, 160, amp * 0.6, { pb: true });
  }
  function graos(d, r, t0, dur, n, amp) { // pedrisco e terra
    for (var i = 0; i < n; i++) ruido(d, r, t0 + r() * dur, 0.006 + r() * 0.018, 1500 + r() * 2600, 900 + r() * 900, amp * (0.3 + r()), { q: 2.5 });
  }

  R.empurra = [0.48, 0.55, function (d, r) {
    var k = 0.9 + r() * 0.22;
    baque(d, r, 0, 58 * k, 0.55);
    voz(d, r, 0.015, 0.27, 150 * k, 112 * k, [620, 1050], [430, 800], 0.55, { rasgo: 31, treme: 0.07, atq: 0.12 }); // "hnng"
    ruido(d, r, 0.05, 0.4, 380, 210, 0.45, { pb: true, atq: 0.07, queda: 2.5 }); // bola arrastando
    graos(d, r, 0.06, 0.34, 22, 0.16);
  }];
  R.arranco = [0.75, 0.7, function (d, r) {
    voz(d, r, 0, 0.16, 170, 290, [500, 900], [750, 1300], 0.7, { atq: 0.15, ar: 0.25 }); // "hup!"
    ruido(d, r, 0.05, 0.34, 350, 2600, 0.55, { q: 1.6, atq: 0.14, queda: 2 });          // embalo
    baque(d, r, 0.07, 66, 0.9); baque(d, r, 0.2, 80, 0.7);
    graos(d, r, 0.1, 0.45, 45, 0.22);
    tom(d, 0.18, 0.4, 330, 760, 0.14, { queda: 2.5, vib: 0.02 });
  }];
  R.tombo = [1.6, 0.82, function (d, r) {
    voz(d, r, 0, 0.34, 330, 190, [850, 1250], [500, 900], 0.45, { treme: 0.05, ar: 0.3 });  // "uôôa"
    tom(d, 0.02, 0.38, 1150, 260, 0.2, { queda: 1.2, vib: 0.03, vibf: 14 });                // apito de queda
    var t = 0.36, passo = 0.19;
    for (var i = 0; i < 6; i++) {
      var a = 1 - i * 0.12;
      baque(d, r, t, 62 + r() * 55, 0.9 * a);
      tom(d, t + 0.012, 0.07, 520 + r() * 380, 430 + r() * 200, 0.28 * a, { queda: 5 });     // madeira do boneco
      graos(d, r, t, 0.12, 14, 0.2 * a);
      t += passo; passo *= 0.86;
    }
    ruido(d, r, t, 0.45, 700, 180, 0.35, { pb: true, atq: 0.04, queda: 3 });                 // poeira
    voz(d, r, t + 0.05, 0.24, 140, 95, [420, 800], [350, 700], 0.3, { rasgo: 22, ar: 0.3 }); // "uf"
  }];
  R.gargalhada = [2.5, 0.65, function (d, r, f) {
    var n = 5 + Math.round(f * 4), t = 0.2;
    ruido(d, r, 0, 0.19, 700, 1700, 0.25, { q: 2, atq: 0.12, queda: 1 });                    // puxa o ar
    for (var i = 0; i < n; i++) {
      var u = i / n, alto = 245 - 70 * u + (i < 2 ? i * 25 : 0) + r() * 22, dur = 0.105 + r() * 0.035 + (i === 0 ? 0.08 : 0);
      var vog = i % 3 === 2 ? [620, 1100] : [760, 1220];
      ruido(d, r, t - 0.03, 0.06, 1500, 1200, 0.17, { q: 1, atq: 0.015, queda: 1.5 });       // o "h"
      voz(d, r, t, dur, alto * 1.12, alto * 0.84, vog, [vog[0] * 0.9, vog[1]], 0.85 - 0.35 * u, { ar: 0.14, treme: 0.035 });
      t += dur + 0.035 + r() * 0.035 + 0.03 * u;
    }
    voz(d, r, t + 0.04, 0.34, 190, 330, [450, 1700], [420, 1900], 0.22, { ar: 0.9, atq: 0.2 }); // fôlego no fim
    voz(d, r, t + 0.4, 0.2, 180, 135, [600, 1000], [450, 850], 0.3, { ar: 0.2 });
  }];
  R.galinha = [1.35, 0.55, function (d, r) {
    var t = 0;
    [0.17, 0.15, 0.14].forEach(function (gap) { // có, có, có
      var f = 390 + r() * 90;
      voz(d, r, t, 0.085, f * 1.25, f * 0.8, [900, 2100], [650, 1500], 0.7, { q: 5, atq: 0.08, rasgo: 55 });
      t += gap + r() * 0.03;
    });
    voz(d, r, t, 0.12, 420, 640, [800, 1900], [1200, 2500], 0.65, { q: 5 });                  // co-
    voz(d, r, t + 0.13, 0.46, 760, 560, [1350, 2800], [950, 2200], 0.95, { q: 4.5, rasgo: 34, treme: 0.06, atq: 0.04 }); // -CÓÓÓ
    for (var i = 0; i < 6; i++) ruido(d, r, t + 0.2 + i * 0.075 + r() * 0.012, 0.055, 900, 400, 0.3 - i * 0.03, { q: 0.8, atq: 0.012 }); // asas
  }];
  // chuva: laço de 2 s; o fim se funde com o começo para não estalar
  R.chuva = [2.0, 0.35, function (d, r) {
    var n = d.length, x = (0.15 * SR) | 0, t = new Float32Array(n + x), fa = filtro(1, 0.5), fb = filtro(0, 0.7), i;
    for (i = 0; i < t.length; i++) { var w = r() * 2 - 1; t[i] = fa(w, 2400) * 0.22 + fb(w, 500) * 0.2; }
    for (i = 0; i < 240; i++) { var f = 900 + r() * r() * 2800; tom(t, r() * 2.05, 0.008 + r() * 0.022, f, f * 0.6, 0.03 + r() * r() * 0.28, { atq: 0.001 }); }
    for (i = 0; i < n; i++) d[i] = t[i];
    for (i = 0; i < x; i++) { var u = i / x; d[i] = t[i] * Math.sqrt(u) + t[n + i] * Math.sqrt(1 - u); }
  }];
  R.enxurrada = [4.2, 0.78, function (d, r) {
    var fa = filtro(0, 0.8), fb = filtro(1, 0.9), n = d.length, i;
    for (i = 0; i < n; i++) {
      var t = i / SR, w = r() * 2 - 1;
      var e = sat(t / 1.3, 0, 1); e = e * e * sat((4.2 - t) / 1.4, 0, 1);
      var onda = 0.75 + 0.25 * Math.sin(TAU * 2.3 * t + 1.5 * Math.sin(TAU * 0.7 * t));
      d[i] = e * onda * (fa(w, 260 + 340 * e) * 0.75 + fb(w, 900 + 700 * e) * 0.28);
    }
    for (i = 0; i < 75; i++) { var tb = 0.4 + r() * 3.1, f = 180 + r() * 420; tom(d, tb, 0.03 + r() * 0.05, f, f * 2.1, 0.06 + r() * 0.13, { queda: 2, atq: 0.008 }); } // bolhas
    for (i = 0; i < 9; i++) baque(d, r, 0.9 + r() * 2.3, 42 + r() * 40, 0.2 + r() * 0.35); // pedras rolando
    graos(d, r, 0.8, 2.6, 80, 0.1);
  }];
})();
