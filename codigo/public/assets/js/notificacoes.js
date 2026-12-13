(function (root) {
  const API_URL = "https://mentora-a3zu.onrender.com";
  const GRUPO_DA_CATEGORIA = {
    evento: "eventos",
    tarefa: "tarefas",
    lembrete: "lembretes",
  };
  let gruposDeTags = {};
  let notificacoesCarregadas = [];
  let dialogo;
  let lista;
  let estado;
  let filtroCategoria;
  let filtroTag;
  let filtroBusca;

  function nomesDeTags(categoria, grupos = gruposDeTags) {
    const nomes = [];
    if (!grupos || typeof grupos !== "object" || Array.isArray(grupos)) {
      return nomes;
    }

    const chave = categoria ? GRUPO_DA_CATEGORIA[categoria] : null;
    const categorias = chave ? [grupos[chave]] : Object.values(grupos);
    categorias.forEach((grupo) => {
      if (!Array.isArray(grupo)) return;
      grupo.forEach((tag) => {
        const nome = typeof tag === "string" ? tag : tag && (tag.nome || tag.id);
        if (nome && !nomes.includes(nome)) nomes.push(nome);
      });
    });
    return nomes;
  }

  // Lembrete pessoal: privado cujo destinatário é o próprio autor (ou ausente).
  function ehLembrete(notificacao, usuarioId, grupos = gruposDeTags) {
    if (!notificacao) return false;
    const tags = Array.isArray(notificacao.tags) ? notificacao.tags : [];
    const autor = Number(notificacao.id_autor);
    const destinatario = notificacao.id_destinatario;
    const pessoal =
      tags.includes("privado") &&
      autor === Number(usuarioId) &&
      (destinatario == null || Number(destinatario) === autor);
    const tagsLembrete = nomesDeTags("lembrete", grupos);
    return (
      pessoal &&
      (tags.includes("silencioso") ||
        tags.some((tag) => tagsLembrete.includes(tag)))
    );
  }

  function lembreteParaTarefa(notificacao, grupos = gruposDeTags) {
    const tags = Array.isArray(notificacao.tags) ? notificacao.tags : [];
    const tagsLembrete = nomesDeTags("lembrete", grupos);
    return {
      id: notificacao.id,
      tipo: "lembrete",
      descricao: notificacao.titulo || "Lembrete sem título",
      detalhe: notificacao.mensagem || "",
      data: notificacao.data_hora || "",
      tags,
      tag: tags.find((tag) => tagsLembrete.includes(tag)) || tagsLembrete[0] || "",
      concluida: false,
      notificacaoOriginal: notificacao,
    };
  }

  function paraId(valor) {
    if (typeof valor === "number") return Number.isInteger(valor) && valor >= 0 ? valor : null;
    if (typeof valor === "string" && /^\d+$/.test(valor.trim())) return Number(valor);
    return null;
  }

  function tagsDe(notificacao) {
    return notificacao && Array.isArray(notificacao.tags) ? notificacao.tags : [];
  }

  // Privado é 1 – 1..0: id_destinatario é um único id ou null/ausente, nunca lista.
  function destinatarioValido(notificacao) {
    const destinatario = notificacao && notificacao.id_destinatario;
    return destinatario == null || paraId(destinatario) !== null;
  }

  function validarNotificacao(notificacao) {
    const erros = [];
    const tags = tagsDe(notificacao);
    const global = tags.includes("global");
    const privado = tags.includes("privado");
    if (global === privado) erros.push("A notificação deve ser global ou privada.");
    if (global) {
      if (paraId(notificacao.id_disciplina) === null) {
        erros.push("Notificação global exige id_disciplina.");
      }
      if (notificacao.id_destinatario != null) {
        erros.push("Notificação global não tem destinatário individual.");
      }
    }
    if (privado && !destinatarioValido(notificacao)) {
      erros.push("Notificação privada aceita no máximo um destinatário (id único ou null).");
    }
    return { valida: erros.length === 0, erros };
  }

  function usuarioInscrito(usuario, idDisciplina) {
    const disciplinas = usuario && Array.isArray(usuario.id_disciplinas) ? usuario.id_disciplinas : [];
    return disciplinas.some((id) => String(id) === String(idDisciplina));
  }

  function notificacaoVisivel(notificacao, usuario) {
    if (!notificacao || !usuario || !validarNotificacao(notificacao).valida) return false;
    const usuarioId = paraId(usuario.id);
    if (usuarioId === null) return false;
    if (tagsDe(notificacao).includes("global")) {
      return usuarioInscrito(usuario, notificacao.id_disciplina);
    }
    return (
      paraId(notificacao.id_autor) === usuarioId ||
      paraId(notificacao.id_destinatario) === usuarioId
    );
  }

  function getUsuarioSessao() {
    try {
      const usuario = JSON.parse(localStorage.getItem("usuarioCorrente") || "null");
      return usuario && paraId(usuario.id) !== null ? usuario : null;
    } catch (erro) {
      console.error("Não foi possível ler o usuário da sessão:", erro);
      return null;
    }
  }

  // O usuário salvo na sessão pode estar desatualizado (id_disciplinas).
  async function obterUsuarioAtual() {
    const sessao = getUsuarioSessao();
    if (!sessao) return null;
    try {
      return await api("/usuarios/" + encodeURIComponent(sessao.id));
    } catch (erro) {
      console.error("Usando usuário da sessão; falha ao buscar /usuarios:", erro);
      return sessao;
    }
  }

  async function api(caminho, opcoes) {
    const resposta = await fetch(API_URL + caminho, opcoes);
    if (!resposta.ok) {
      throw new Error("Erro ao acessar " + caminho + " (" + resposta.status + ")");
    }
    return resposta.json();
  }

  async function enviarJson(caminho, metodo, corpo) {
    return api(caminho, {
      method: metodo,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(corpo),
    });
  }

  function criarPainel() {
    const app = document.createElement("div");
    app.className = "notificacoes-app";
    app.innerHTML = `
      <dialog class="notificacoes-dialog" id="notificacoes" aria-labelledby="titulo-notificacoes">
        <header class="notificacoes-cabecalho">
          <h2 id="titulo-notificacoes">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9"></path><path d="M10 21h4"></path></svg>
            Notificações
          </h2>
          <button class="notificacoes-fechar" id="fechar-notificacoes" type="button" aria-label="Fechar notificações">&times;</button>
        </header>
        <div class="notificacoes-filtros">
          <label>
            Pesquisar
            <input type="search" id="filtro-notificacoes-busca" placeholder="Título ou mensagem">
          </label>
          <label>
            Categoria
            <select id="filtro-notificacoes-categoria"></select>
          </label>
          <label>
            Tag
            <select id="filtro-notificacoes-tag"></select>
          </label>
        </div>
        <p class="notificacoes-estado" id="estado-notificacoes" role="status" aria-live="polite">Abra as notificações para carregar.</p>
        <section class="lista-notificacoes" aria-label="Notificações recebidas"></section>
      </dialog>`;
    document.body.appendChild(app);

    dialogo = app.querySelector("#notificacoes");
    lista = app.querySelector(".lista-notificacoes");
    estado = app.querySelector("#estado-notificacoes");
    filtroCategoria = app.querySelector("#filtro-notificacoes-categoria");
    filtroTag = app.querySelector("#filtro-notificacoes-tag");
    filtroBusca = app.querySelector("#filtro-notificacoes-busca");
  }

  function categoriaNotificacao(notificacao) {
    const tags = Array.isArray(notificacao.tags) ? notificacao.tags : [];
    if (
      tags.includes("silencioso") ||
      tags.some((tag) => nomesDeTags("lembrete").includes(tag))
    ) {
      return "lembrete";
    }
    if (
      tags.some((tag) => nomesDeTags("evento").includes(tag)) ||
      (tags.includes("global") && notificacao.id_disciplina != null)
    ) {
      return "evento";
    }
    if (tags.some((tag) => nomesDeTags("tarefa").includes(tag))) {
      return "tarefa";
    }
    return "";
  }

  function notificacaoEstaLida(notificacao) {
    return String(notificacao.status || "Nao Lida").toLowerCase() === "lida";
  }

  function renderNotificacao(notificacao) {
    const artigo = document.createElement("article");
    artigo.className = "notificacao";

    const tag = document.createElement("span");
    tag.className = "tag";
    const tags = Array.isArray(notificacao.tags) ? notificacao.tags : [];
    tag.textContent = tags.length ? tags.join(" · ") : "aviso";

    const titulo = document.createElement("h3");
    titulo.className = "titulo-notificacao";
    titulo.textContent = notificacao.titulo || "Notificação";

    const data = document.createElement("time");
    data.className = "data-notificacao";
    const instante = new Date(notificacao.data_hora);
    const expirada = !Number.isNaN(instante.getTime()) && instante < new Date();
    if (!Number.isNaN(instante.getTime())) {
      data.dateTime = instante.toISOString();
      const texto = instante.toLocaleString("pt-BR", {
        dateStyle: "short",
        timeStyle: "short",
      });
      data.textContent = expirada ? texto + " (Expirado)" : texto;
    } else {
      data.textContent = "Data a definir";
    }
    if (expirada) artigo.classList.add("notificacao--expirada");

    const leitura = document.createElement("span");
    leitura.className = "estado-leitura";
    const botaoEstado = document.createElement("button");
    botaoEstado.className = "botao-status-leitura";
    botaoEstado.type = "button";
    const caixaMensagem = document.createElement("div");
    caixaMensagem.className = "caixa-mensagem";
    const mensagem = document.createElement("p");
    mensagem.className = "mensagem";
    mensagem.textContent = notificacao.mensagem || "";
    caixaMensagem.appendChild(mensagem);
    const erro = document.createElement("p");
    erro.className = "notificacoes-erro";
    erro.setAttribute("role", "alert");

    function atualizarEstado() {
      const lida = notificacaoEstaLida(notificacao);
      artigo.classList.toggle("notificacao--lida", lida);
      artigo.classList.toggle("notificacao--nao-lida", !lida);
      leitura.textContent = lida ? "Lida" : "Não lida";
      botaoEstado.textContent = lida
        ? "Marcar como não lida"
        : "Marcar como lida";
    }

    botaoEstado.addEventListener("click", async () => {
      const novoStatus = notificacaoEstaLida(notificacao) ? "Nao Lida" : "Lida";
      botaoEstado.disabled = true;
      erro.textContent = "";
      try {
        await enviarJson(
          "/notificacoes/" + encodeURIComponent(notificacao.id),
          "PATCH",
          { status: novoStatus },
        );
        notificacao.status = novoStatus;
        atualizarEstado();
      } catch (falha) {
        console.error("Erro ao atualizar status da notificação:", falha);
        erro.textContent = "Não foi possível atualizar o status. Tente novamente.";
      } finally {
        botaoEstado.disabled = false;
      }
    });

    atualizarEstado();
    artigo.append(tag, titulo, data, leitura, botaoEstado, caixaMensagem, erro);
    lista.appendChild(artigo);
  }

  function preencherFiltroCategorias() {
    filtroCategoria.replaceChildren(
      new Option("Todas as categorias", ""),
      new Option("Lembrete", "lembrete"),
      new Option("Evento", "evento"),
      new Option("Tarefa", "tarefa"),
    );
  }

  function preencherFiltroTags() {
    filtroTag.replaceChildren(new Option("Todas as tags", ""));
    nomesDeTags(filtroCategoria.value).forEach((nome) => {
      filtroTag.add(new Option(nome.charAt(0).toUpperCase() + nome.slice(1), nome));
    });
  }

  function mostrarNotificacoes() {
    const categoria = filtroCategoria.value;
    const tagEscolhida = filtroTag.value;
    const visiveis = notificacoesCarregadas.filter((notificacao) => {
      const tags = Array.isArray(notificacao.tags) ? notificacao.tags : [];
      return (
        (!categoria || categoriaNotificacao(notificacao) === categoria) &&
        (!tagEscolhida || tags.includes(tagEscolhida))
      );
    });

    lista.replaceChildren();
    estado.hidden = visiveis.length > 0;
    if (!visiveis.length) {
      const haFiltros = categoria || tagEscolhida || filtroBusca.value.trim();
      estado.textContent = haFiltros
        ? "Não encontramos novidades com esses filtros. Tente ajustar sua busca."
        : "Tudo tranquilo por aqui. Quando chegar uma novidade, ela aparece aqui.";
      return;
    }
    visiveis.forEach(renderNotificacao);
    filtrarNotificacoesPorTexto();
  }

  function filtrarNotificacoesPorTexto() {
    const termo = filtroBusca.value.toLowerCase().trim();
    const cards = [...lista.querySelectorAll(".notificacao")];
    let resultados = 0;
    cards.forEach((card) => {
      card.hidden = !card.textContent.toLowerCase().includes(termo);
      if (!card.hidden) resultados += 1;
    });
    if (cards.length > 0 && resultados === 0) {
      estado.hidden = false;
      estado.textContent = "Não encontramos resultados. Experimente outra busca.";
    } else {
      estado.hidden = true;
    }
  }

  async function carregarNotificacoes() {
    const usuarioAtual = await obterUsuarioAtual();
    if (!usuarioAtual) {
      estado.hidden = false;
      estado.textContent = "Entre na sua conta para acompanhar as novidades.";
      lista.replaceChildren();
      return;
    }

    estado.hidden = false;
    estado.textContent = "Um instante, estamos buscando suas novidades…";
    lista.replaceChildren();
    try {
      const [notificacoesResult, tagsResult] = await Promise.allSettled([
        api("/notificacoes"),
        api("/tags"),
      ]);
      if (notificacoesResult.status === "rejected") {
        throw notificacoesResult.reason;
      }
      if (tagsResult.status === "fulfilled") {
        gruposDeTags =
          tagsResult.value && typeof tagsResult.value === "object"
            ? tagsResult.value
            : {};
      } else {
        console.error("Erro ao carregar /tags:", tagsResult.reason);
        gruposDeTags = {};
      }
      notificacoesCarregadas = (
        Array.isArray(notificacoesResult.value) ? notificacoesResult.value : []
      )
        .filter((notificacao) => notificacaoVisivel(notificacao, usuarioAtual))
        .sort((a, b) => new Date(b.data_hora) - new Date(a.data_hora));
      preencherFiltroCategorias();
      filtroCategoria.value = "";
      preencherFiltroTags();
      filtroBusca.value = "";
      mostrarNotificacoes();
    } catch (erro) {
      console.error("Não foi possível carregar notificações:", erro);
      estado.hidden = false;
      estado.textContent =
        "Não conseguimos buscar as novidades agora. Tente novamente em instantes.";
    }
  }

  function iniciar() {
    const botaoAbrir = document.querySelectorAll("[data-notificacoes-trigger]");
    if (!botaoAbrir.length) return;
    criarPainel();
    botaoAbrir.forEach((botao) => {
      botao.setAttribute("aria-haspopup", "dialog");
      botao.setAttribute("aria-controls", "notificacoes");
      botao.addEventListener("click", () => {
        dialogo.showModal();
        carregarNotificacoes();
      });
    });

    document
      .getElementById("fechar-notificacoes")
      .addEventListener("click", () => dialogo.close());
    filtroBusca.addEventListener("input", filtrarNotificacoesPorTexto);
    filtroCategoria.addEventListener("change", () => {
      preencherFiltroTags();
      mostrarNotificacoes();
    });
    filtroTag.addEventListener("change", mostrarNotificacoes);
  }

  const Notificacoes = {
    ehLembrete,
    lembreteParaTarefa,
    nomesDeTags,
    notificacaoVisivel,
    validarNotificacao,
    destinatarioValido,
    usuarioInscrito,
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = Notificacoes;
  } else {
    root.Notificacoes = Notificacoes;
    document.addEventListener("DOMContentLoaded", iniciar);
  }
})(typeof globalThis !== "undefined" ? globalThis : this);
