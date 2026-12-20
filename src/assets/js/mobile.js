// Só telemóvel (até 760px). No computador este ficheiro não faz nada.
(function () {
  if (!window.matchMedia || !window.matchMedia("(max-width: 760px)").matches) return;

  // Botão "Dúvidas?" no rodapé abre o painel de ajuda
  var b = document.querySelector("[data-ajuda-rodape]");
  var abrir = document.querySelector("[data-ajuda-abrir]");
  if (b && abrir) b.addEventListener("click", function () { abrir.click(); });

  // Listas longas: mostra os primeiros 8 e um botão "Ver mais"
  var LIMITE = 8;
  document.querySelectorAll(".grelha--produtos, .grelha--loja").forEach(function (g) {
    var itens = Array.prototype.filter.call(g.children, function (e) { return !e.hidden; });
    if (itens.length <= LIMITE + 2) return;
    var resto = itens.slice(LIMITE);
    resto.forEach(function (e) { e.classList.add("mais-escondido"); });
    var btn = document.createElement("button");
    btn.type = "button"; btn.className = "ver-mais-mobile";
    btn.textContent = "Ver mais " + resto.length + (resto.length === 1 ? " produto" : " produtos");
    btn.addEventListener("click", function () { resto.forEach(function (e) { e.classList.remove("mais-escondido"); }); btn.remove(); });
    g.appendChild(btn);
  });
})();
