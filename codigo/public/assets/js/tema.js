/*
 * Aplica o tema salvo (claro/escuro) o mais cedo possível, antes de a página
 * ser pintada. Deve ser carregado no <head>, sem "defer", em todas as telas.
 * A chave "tema-interface" é a mesma gravada pelo botão de tema da página inicial.
 */
(function () {
  var tema = "escuro";
  try {
    if (localStorage.getItem("tema-interface") === "claro") tema = "claro";
  } catch (erro) {
    /* sem acesso ao armazenamento: mantém o tema escuro */
  }
  var raiz = document.documentElement;
  raiz.dataset.tema = tema;
  raiz.setAttribute("data-bs-theme", tema === "claro" ? "light" : "dark");
})();

/* Mantém várias abas/telas abertas sincronizadas quando o tema muda. */
window.addEventListener("storage", function (evento) {
  if (evento.key !== "tema-interface") return;
  var claro = evento.newValue === "claro";
  var raiz = document.documentElement;
  raiz.dataset.tema = claro ? "claro" : "escuro";
  raiz.setAttribute("data-bs-theme", claro ? "light" : "dark");
});

/* Botão de alternar tema (qualquer elemento com data-tema-toggle). */
(function () {
  var LUA = '<svg viewBox="0 0 24 24" aria-hidden="true" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"></path></svg>';
  var SOL = '<svg viewBox="0 0 24 24" aria-hidden="true" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"></circle><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"></path></svg>';

  function atualizar() {
    var claro = document.documentElement.dataset.tema === "claro";
    document.querySelectorAll("[data-tema-toggle]").forEach(function (botao) {
      botao.innerHTML = claro ? SOL : LUA;
      botao.setAttribute("aria-pressed", String(claro));
      botao.setAttribute("aria-label", "Ativar modo " + (claro ? "escuro" : "claro"));
      botao.title = "Ativar modo " + (claro ? "escuro" : "claro");
    });
  }

  function alternar() {
    var proximo = document.documentElement.dataset.tema === "claro" ? "escuro" : "claro";
    document.documentElement.dataset.tema = proximo;
    document.documentElement.setAttribute("data-bs-theme", proximo === "claro" ? "light" : "dark");
    try { localStorage.setItem("tema-interface", proximo); } catch (erro) { /* ignora */ }
    atualizar();
  }

  document.addEventListener("DOMContentLoaded", function () {
    document.querySelectorAll("[data-tema-toggle]").forEach(function (botao) {
      botao.addEventListener("click", alternar);
    });
    atualizar();
  });
  window.addEventListener("storage", function (e) { if (e.key === "tema-interface") atualizar(); });
})();
