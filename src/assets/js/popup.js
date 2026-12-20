// Pop-up de campanhas (home e link mobile): aparece uma vez por campanha (até a pessoa fechar), troca de imagem a cada 5 s
(function () {
  var popup = document.querySelector('[data-popup-campanha]');
  if (!popup) return;
  var chave = 'saleon-popup-' + (popup.getAttribute('data-chave') || '');
  try { if (localStorage.getItem(chave)) return; } catch (e) {}
  var slides = popup.querySelectorAll('[data-slide]');
  var pontos = popup.querySelectorAll('[data-ponto]');
  var ligacao = popup.querySelector('[data-popup-ligacao]');
  var atual = 0, temporizador = null, anterior = null;
  function mostrar(i) {
    atual = (i + slides.length) % slides.length;
    slides.forEach(function (s, n) { s.classList.toggle('ativo', n === atual); });
    pontos.forEach(function (p, n) { if (n === atual) p.setAttribute('aria-current', 'true'); else p.removeAttribute('aria-current'); });
    if (ligacao) ligacao.href = slides[atual].getAttribute('href');
  }
  function rodar() { if (slides.length > 1) temporizador = setInterval(function () { mostrar(atual + 1); }, 8000); }
  function fechar() {
    popup.hidden = true; clearInterval(temporizador);
    try { localStorage.setItem(chave, '1'); } catch (e) {}
    document.removeEventListener('keydown', tecla);
    if (anterior && anterior.focus) anterior.focus();
  }
  function tecla(e) { if (e.key === 'Escape') fechar(); }
  pontos.forEach(function (p) { p.addEventListener('click', function () { clearInterval(temporizador); mostrar(+p.getAttribute('data-ponto')); rodar(); }); });
  var caixa = popup.querySelector('.popup-campanha__caixa'); if (caixa) caixa.addEventListener('pointerdown', function () { clearInterval(temporizador); });
  popup.querySelectorAll('[data-fechar]').forEach(function (b) { b.addEventListener('click', fechar); });
  popup.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', function () { try { localStorage.setItem(chave, '1'); } catch (e) {} }); });
  setTimeout(function () {
    anterior = document.activeElement;
    popup.hidden = false;
    document.addEventListener('keydown', tecla);
    var b = popup.querySelector('.popup-campanha__fechar'); if (b) b.focus();
    rodar();
  }, 2500);
})();
