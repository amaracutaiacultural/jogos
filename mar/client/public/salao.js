/* Salão de Jogos: o login é feito no Salão, que manda o apelido em #jogador=. */
(function () {
  var m = location.hash.match(/(?:^#|&)jogador=([^&]*)/), passou = false;
  try { passou = localStorage.getItem('mar.salao') === '1'; if (m) localStorage.setItem('mar.salao', '1'); } catch (e) { passou = true; }
  /* só joga quem entrou: sem nunca ter vindo do Salão, vai lá fazer login e volta */
  if (!m) {
    if (!passou) {
      var sala = new URLSearchParams(location.search).get('sala') || '';
      location.replace('https://amaracutaiacultural.github.io/jogos/?ir=mar' + (sala ? '&sala=' + encodeURIComponent(sala) : ''));
    }
    return;
  }
  try {
    var nome = decodeURIComponent(m[1]).replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, 14);
    if (nome) {
      var p = JSON.parse(localStorage.getItem('mar.profile') || 'null') || { avatar: 0, color: 0 };
      p.name = nome;
      localStorage.setItem('mar.profile', JSON.stringify(p));
    }
  } catch (e) { /* sem armazenamento */ }
  history.replaceState(null, '', location.pathname + location.search);
})();
