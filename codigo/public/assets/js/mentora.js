/* Configuração da API e variáveis globais */
const API = "http://localhost:3000";
const STATUS_OCULTOS = ["Cancelado", "Concluído", "Concluido"];
const ICONES = { agendamento: "📅", lembrete: "⏰", evento: "🎉" };

const GRUPO_DA_CATEGORIA = {
  lembrete: "lembrete",
  evento: "event",
  tarefa: "task",
};

let usuarioAtual = null;
let tarefasAtuais = [];
let lembreteEmEdicao = null;
let gruposDeTags = {};
let notificacoesCarregadas = [];

/* Funções de comunicação com a API */
async function api(caminho, opcoes) {
  const resposta = await fetch(API + caminho, opcoes);
  if (!resposta.ok) {
    throw new Error("Erro ao acessar " + caminho);
  }
  return resposta.json();
}
var conteudo = document.getElementById("conteudo");

const criaCard = (elem) => {
  return `
  <dialog class="drawer drawer-start show" open tabindex="-1" id="drawerFooter" aria-labelledby="drawerFooterLabel">
  <div class="drawer-header row">
    <h5 class="drawer-title col-6" id="drawerFooterLabel">${elem.title}</h5>
    <p class="col-2">${formatarData(elem.envio)}</p>
  </div>
  <div class="drawer-body">
    <p>${elem.text}</p>
  </div>
  <div class="drawer-footer">
    <button type="button" class="btn-solid theme-secondary" data-bs-dismiss="drawer">Fechar</button>
    <button type="button" class="btn-solid theme-primary" onclick="atualizarEstado(${elem.id})" >Marcar como lido</button>
  </div> 
  </dialog> 
  `;
};

document.addEventListener("DOMContentLoaded", () => {
  var conteudo = document.getElementById("conteudo");
  if (conteudo) {
    notificacoesCarregadas.forEach((notificacao) => {
      const htmlDoCard = criaCard(notificacao);
      conteudo.innerHTML += htmlDoCard;
    });
  }
});

async function enviarJson(caminho, metodo, corpo) {
  return api(caminho, {
    method: metodo,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(corpo),
  });
}

function getUsuarioId() {
  let user = JSON.parse(sessionStorage.getItem("usuarioCorrente")) || null;

  if (!user) {
    window.location.replace(`${API}/login.html`);
  } else return user.id;
}

if (window.Perfil) {
  Perfil.definirResolvedorUsuario(getUsuarioId);
}

/* Busca as tags de acordo com a categoria selecionada */
function nomesDeTags(categoria) {
  const nomes = [];
  if (!gruposDeTags) return nomes;

  const chave = categoria ? GRUPO_DA_CATEGORIA[categoria] : null;
  let grupos = [];

  if (Array.isArray(gruposDeTags)) {
    if (chave) {
      const grupoEncontrado = gruposDeTags.find(
        (item) => item.id === chave || item.nome === chave,
      );
      if (grupoEncontrado && grupoEncontrado.tags) {
        grupos.push(grupoEncontrado.tags);
      }
    } else {
      gruposDeTags.forEach((g) => {
        if (g.tags) grupos.push(g.tags);
      });
    }
  } else if (typeof gruposDeTags === "object") {
    if (chave) {
      if (gruposDeTags[chave]) grupos.push(gruposDeTags[chave]);
    } else {
      grupos = Object.values(gruposDeTags);
    }
  }

  grupos.forEach((grupo) => {
    if (Array.isArray(grupo)) {
      grupo.forEach((tag) => {
        const nomeTag = typeof tag === "string" ? tag : tag.nome || tag.id;
        if (nomeTag && !nomes.includes(nomeTag)) {
          nomes.push(nomeTag);
        }
      });
    }
  });

  return nomes;
}

/* Verifica se a notificação pertence ao usuário */
function ehLembrete(notificacao, usuarioId) {
  if (!notificacao) return false;
  const ehAutor = Number(notificacao.id_autor) === Number(usuarioId);
  const ehDestinatario = Number(notificacao.id_usuario) === Number(usuarioId);
  return ehAutor || ehDestinatario;
}

/* Converte a notificação no formato de card de tarefa */
function lembreteParaTarefa(notificacao) {
  const tags = Array.isArray(notificacao.tags) ? notificacao.tags : [];
  const tagsLembrete = nomesDeTags("lembrete");
  let tagEncontrada = tags.find((t) => tagsLembrete.includes(t));
  if (!tagEncontrada) tagEncontrada = tags[0] || "lembrete";

  return {
    id: notificacao.id,
    tipo: "lembrete",
    descricao: notificacao.titulo || "Lembrete sem título",
    detalhe: notificacao.mensagem || "",
    data: notificacao.data_hora || "",
    tags: tags,
    tag: tagEncontrada,
    concluida: false,
    notificacaoOriginal: notificacao,
  };
}

/* Define quais notificações aparecem no pop-up do usuário */
function notificacaoVisivel(notificacao, usuarioId) {
  const tags = notificacao.tags || [];

  // global vai pra todo mundo
  if (tags.includes("global")) return true;

  // se tem destinatário, só ele vê (ex.: notificação de chat)
  if (notificacao.id_destinatario) {
    return Number(notificacao.id_destinatario) === Number(usuarioId);
  }

  // sem destinatário, só o autor vê
  return Number(notificacao.id_autor) === Number(usuarioId);
}

/* Carrega dados iniciais do usuário e da API */
async function carregarDados() {
  const usuario = await api("/usuarios/" + getUsuarioId());
  usuarioAtual = usuario;

  try {
    gruposDeTags = await api("/tag");
  } catch (erro) {
    gruposDeTags = {};
  }

  let agendamentos = [];
  if (usuario.cargo === "alu" || usuario.cargo === "aluno") {
    agendamentos = await api("/agendamentos?id_aluno=" + usuario.id).catch(
      () => [],
    );
  } else if (usuario.cargo === "mon" || usuario.cargo === "monitor") {
    agendamentos = await api("/agendamentos?id_monitor=" + usuario.id).catch(
      () => [],
    );
  } else if (usuario.cargo === "adm" || usuario.cargo === "administrador") {
    agendamentos = await api("/agendamentos").catch(() => []);
  }

  const todasNotificacoes = await api("/notificacoes").catch(() => []);

  const cards = [];

  const tarefasAgendamentos = agendamentos
    .filter((a) => !STATUS_OCULTOS.includes(a.status))
    .map((a) => ({
      id: a.id,
      tipo: "agendamento",
      descricao: a.descricao || a.titulo || "Agendamento",
      detalhe: a.detalhe || a.mensagem || "",
      modalidade: a.modalidade || "",
      data: a.data && a.horario ? a.data + "T" + a.horario : a.data || "",
      concluida: false,
    }));

  const lembretes = todasNotificacoes
    .filter((n) => ehLembrete(n, usuario.id))
    .map((n) => lembreteParaTarefa(n));

  return { usuario, cards, tarefas: [...tarefasAgendamentos, ...lembretes] };
}

/* Renderiza o cabeçalho com saudação e dados de perfil */
function saudacaoPorHorario() {
  const hora = new Date().getHours();
  if (hora < 12) return "Bom dia";
  if (hora < 18) return "Boa tarde";
  return "Boa noite";
}

function renderCabecalho(usuario) {
  const tratamento = window.Perfil
    ? Perfil.apelidoExibicao(usuario)
    : usuario.nome.split(" ")[0];
  document.getElementById("saudacao").textContent =
    saudacaoPorHorario() + ", " + tratamento + "!";
  document.getElementById("perfil-inicial").textContent =
    (window.Perfil ? Perfil.obterIniciais(usuario.nome) : "") ||
    usuario.nome.charAt(0).toUpperCase();

  if (usuario.foto) {
    const img = document.getElementById("perfil-foto");
    img.src = usuario.foto;
    img.alt = "Foto de " + usuario.nome;
    img.hidden = false;
    document.getElementById("perfil-inicial").hidden = true;
  }
}

/* Renderiza a lista de disciplinas */
function renderDisciplinas(cards) {
  const lista = document.getElementById("lista-disciplinas");
  lista.innerHTML = "";

  if (cards.length === 0) {
    lista.innerHTML =
      '<p class="estado-vazio">Você ainda não está em nenhuma disciplina.</p>';
    return;
  }

  cards.forEach((d) => {
    const a = document.createElement("a");
    a.href = "disciplina.html?id=" + d.id;
    a.className = "disciplina";
    a.style.setProperty("--cor", d.cor);
    a.innerHTML =
      '<span class="disciplina__nome"></span><span class="disciplina__info"></span>';
    a.querySelector(".disciplina__nome").textContent = d.nome;
    a.querySelector(".disciplina__info").textContent =
      d.monitores && d.monitores.length
        ? "Monitor: " + d.monitores.join(", ")
        : "Sem monitor";
    lista.appendChild(a);
  });
}

/* Formata data ISO para exibição legível */
function formatarData(iso) {
  if (!iso) return "Data a definir";
  const data = new Date(iso);
  if (isNaN(data.getTime())) return "Data a definir";
  return data.toLocaleString("pt-BR", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

/* Renderiza os cards na seção Próximas Tarefas */
function renderTarefas(todasTarefas) {
  const lista = document.getElementById("lista-tarefas");
  lista.innerHTML = "";

  if (!todasTarefas || todasTarefas.length === 0) {
    lista.innerHTML =
      '<li class="tarefas__vazio">Nenhuma tarefa por enquanto. Crie um lembrete ou agende uma monitoria.</li>';
    return;
  }

  function obterTimestamp(t) {
    if (!t.data) return Infinity;
    const d = new Date(t.data);
    return isNaN(d.getTime()) ? Infinity : d.getTime();
  }

  const tarefasOrdenadas = [...todasTarefas].sort(
    (a, b) => obterTimestamp(a) - obterTimestamp(b),
  );

  tarefasOrdenadas.forEach((t) => {
    const li = document.createElement("li");
    li.className = "tarefa" + (t.concluida ? " is-concluida" : "");
    li.innerHTML = `
      <span class="tarefa__icone"></span>
      <div class="tarefa__corpo">
        <p class="tarefa__descricao"></p>
        <p class="tarefa__detalhe"></p>
        <span class="tarefa__data"></span>
      </div>`;
    li.title = t.detalhe || "";
    li.querySelector(".tarefa__icone").textContent = ICONES[t.tipo] || "📌";
    li.querySelector(".tarefa__descricao").textContent = t.descricao;

    const detalhe = li.querySelector(".tarefa__detalhe");
    detalhe.textContent = t.detalhe || "";
    detalhe.hidden = !t.detalhe;

    li.querySelector(".tarefa__data").textContent =
      formatarData(t.data) + (t.modalidade ? " - " + t.modalidade : "");

    if (t.tipo === "lembrete") {
      const excluir = document.createElement("button");
      excluir.className = "tarefa__excluir";
      excluir.type = "button";
      excluir.setAttribute("aria-label", "Excluir lembrete: " + t.descricao);
      excluir.title = "Excluir lembrete";
      excluir.innerHTML =
        '<i class="fa-solid fa-trash" aria-hidden="true"></i>';
      excluir.addEventListener("click", () => excluirLembrete(t.id, excluir));
      li.appendChild(excluir);
    }

    lista.appendChild(li);
  });
}

/* Exclui um lembrete via API */
async function excluirLembrete(id, botao) {
  const lembrete = tarefasAtuais.find(
    (t) => t.tipo === "lembrete" && String(t.id) === String(id),
  );
  if (!lembrete) return;

  if (
    !confirm(
      'Tem certeza que deseja excluir o lembrete "' + lembrete.descricao + '"?',
    )
  )
    return;

  if (botao) botao.disabled = true;
  try {
    await api("/notificacoes/" + encodeURIComponent(id), { method: "DELETE" });
    tarefasAtuais = tarefasAtuais.filter(
      (t) => !(t.tipo === "lembrete" && String(t.id) === String(id)),
    );
    renderTarefas(tarefasAtuais);
  } catch (erro) {
    console.error("Erro ao excluir lembrete:", erro);
    if (botao) botao.disabled = false;
    alert("Não foi possível excluir o lembrete. Tente novamente.");
  }
}

/* Alterna entre tema claro e escuro */
function aplicarTema(tema, salvar = false) {
  const temaAtual = tema === "claro" ? "claro" : "escuro";
  document.documentElement.dataset.tema = temaAtual;

  const botao = document.getElementById("btn-tema");
  if (botao) {
    const modoClaroAtivo = temaAtual === "claro";
    botao.setAttribute("aria-pressed", String(modoClaroAtivo));
    botao.setAttribute(
      "aria-label",
      "Ativar modo " + (modoClaroAtivo ? "escuro" : "claro"),
    );
    botao.innerHTML = modoClaroAtivo
      ? '<span class="tema-toggle__sol" aria-hidden="true">☀</span>'
      : '<i class="fa-solid fa-moon" aria-hidden="true"></i>';
  }

  if (salvar) localStorage.setItem("tema-interface", temaAtual);
}

function valorDataLocal(data) {
  const d = new Date(data);
  if (isNaN(d.getTime())) return "";
  function doisDigitos(numero) {
    return String(numero).padStart(2, "0");
  }
  return (
    d.getFullYear() +
    "-" +
    doisDigitos(d.getMonth() + 1) +
    "-" +
    doisDigitos(d.getDate()) +
    "T" +
    doisDigitos(d.getHours()) +
    ":" +
    doisDigitos(d.getMinutes())
  );
}

/* Preenche o select de categorias no formulário de lembrete */
function preencherCategoriasLembrete() {
  const seletor = document.getElementById("lembrete-tag");
  if (!seletor) return;
  seletor.innerHTML = "";

  const tags = nomesDeTags("lembrete");

  if (tags.length === 0) {
    seletor.add(new Option("Nenhuma categoria disponível", ""));
    seletor.disabled = true;
    return;
  }

  seletor.disabled = false;
  const opcaoPadrao = new Option("Selecione uma categoria...", "", true, true);
  opcaoPadrao.disabled = true;
  opcaoPadrao.hidden = true;
  seletor.add(opcaoPadrao);

  tags.forEach((nome) => {
    const nomeBonito = nome.charAt(0).toUpperCase() + nome.slice(1);
    seletor.add(new Option(nomeBonito, nome));
  });
  seletor.value = "";
}

/* Modais de Lembrete */
function abrirFormularioLembrete() {
  lembreteEmEdicao = null;
  const form = document.getElementById("form-lembrete");
  if (form) form.reset();

  preencherCategoriasLembrete();

  document.getElementById("titulo-dialog-lembrete").textContent =
    "Novo lembrete";
  document.getElementById("salvar-lembrete").textContent = "Salvar lembrete";

  const dialog = document.getElementById("dialog-lembrete");
  if (dialog) {
    dialog.showModal();
    const inputTitulo = document.getElementById("lembrete-titulo");
    if (inputTitulo) inputTitulo.focus();
  }
}

function editarLembrete(id) {
  const lembrete = tarefasAtuais.find(
    (t) => t.tipo === "lembrete" && String(t.id) === String(id),
  );
  if (!lembrete) return;

  lembreteEmEdicao = lembrete;
  const form = document.getElementById("form-lembrete");
  if (form) form.reset();

  preencherCategoriasLembrete();

  document.getElementById("lembrete-titulo").value = lembrete.descricao;
  document.getElementById("lembrete-descricao").value = lembrete.detalhe || "";
  document.getElementById("lembrete-data").value = valorDataLocal(
    lembrete.data,
  );
  document.getElementById("lembrete-tag").value = lembrete.tag || "";

  document.getElementById("titulo-dialog-lembrete").textContent =
    "Editar lembrete";
  document.getElementById("salvar-lembrete").textContent = "Salvar alterações";

  document.getElementById("dialog-selecionar-lembrete").close();
  document.getElementById("dialog-lembrete").showModal();
  document.getElementById("lembrete-titulo").focus();
}

function abrirSelecaoLembrete() {
  const lembretes = tarefasAtuais.filter((t) => t.tipo === "lembrete");
  lembretes.sort((a, b) => new Date(a.data) - new Date(b.data));

  const lista = document.getElementById("lista-edicao-lembretes");
  lista.innerHTML = "";
  const semItens = document.getElementById("lembretes-sem-itens");
  if (semItens) semItens.hidden = lembretes.length > 0;

  lembretes.forEach((lembrete) => {
    const botao = document.createElement("button");
    botao.className = "lembrete-selecao__item";
    botao.type = "button";

    const titulo = document.createElement("span");
    titulo.className = "lembrete-selecao__titulo";
    titulo.textContent = lembrete.descricao;

    const data = document.createElement("span");
    data.className = "lembrete-selecao__data";
    data.textContent = formatarData(lembrete.data);

    botao.append(titulo, data);
    botao.addEventListener("click", () => editarLembrete(lembrete.id));
    lista.appendChild(botao);
  });

  document.getElementById("dialog-selecionar-lembrete").showModal();
}

// id do lembrete = id do usuário + posição (ex.: "1-3"); pega a maior posição que já existe e soma 1
async function proximoIdDeLembrete(idUsuario) {
  const notificacoes = await api("/notificacoes?id_autor=" + idUsuario);
  let maiorPosicao = 0;

  notificacoes.forEach((n) => {
    const partes = String(n.id).split("-");
    if (partes[0] === String(idUsuario) && Number(partes[1]) > maiorPosicao) {
      maiorPosicao = Number(partes[1]);
    }
  });

  return idUsuario + "-" + (maiorPosicao + 1);
}

async function salvarLembrete(evento) {
  evento.preventDefault();
  const form = evento.currentTarget;
  const dados = new FormData(form);
  const titulo = String(dados.get("titulo") || "").trim();
  const descricao = String(dados.get("descricao") || "").trim();
  const dataInput = dados.get("data");
  const dataHora = dataInput
    ? new Date(dataInput).toISOString()
    : new Date().toISOString();
  const tag = String(dados.get("tag") || "");

  const idUsuario = usuarioAtual ? usuarioAtual.id : getUsuarioId();

  try {
    if (lembreteEmEdicao) {
      const orig = lembreteEmEdicao.notificacaoOriginal || {};
      const origTags = Array.isArray(orig.tags) ? orig.tags : [];
      const outrasTags = origTags.filter((t) => t !== lembreteEmEdicao.tag);
      if (tag && !outrasTags.includes(tag)) outrasTags.push(tag);

      const lembreteSalvo = await enviarJson(
        "/notificacoes/" + encodeURIComponent(lembreteEmEdicao.id),
        "PATCH",
        {
          titulo: titulo,
          mensagem: descricao,
          data_hora: dataHora,
          tags: outrasTags,
        },
      );

      const tarefaAtualizada = lembreteParaTarefa(lembreteSalvo);
      tarefasAtuais = tarefasAtuais.map((t) =>
        t.tipo === "lembrete" && String(t.id) === String(lembreteSalvo.id)
          ? tarefaAtualizada
          : t,
      );
    } else {
      const novoId = await proximoIdDeLembrete(idUsuario);
      const lembreteSalvo = await enviarJson("/notificacoes", "POST", {
        id: novoId,
        id_autor: idUsuario,
        id_destinatario: idUsuario,
        id_disciplina: null,
        id_chat: null,
        id_mensagem: null,
        qtd_subNot: 0,
        titulo: titulo,
        mensagem: descricao,
        data_hora: dataHora,
        envio: new Date().toISOString(),
        tags: [tag],
        status: "Nao Lida",
        link: "",
      });
      tarefasAtuais.push(lembreteParaTarefa(lembreteSalvo));
    }

    renderTarefas(tarefasAtuais);
    form.reset();
    document.getElementById("dialog-lembrete").close();
  } catch (erro) {
    console.error("Erro ao salvar lembrete:", erro);
    alert("Não foi possível salvar o lembrete.");
  }
}

const acoes = {
  "novo-agendamento": () => alert("Abrir tela de novo agendamento"),
  "novo-lembrete": abrirFormularioLembrete,
  "editar-lembretes": abrirSelecaoLembrete,
  "disciplinas-disponiveis": () =>
    alert("Ir para a lista de disciplinas disponíveis"),
};

/* Lógica do Pop-up de Notificações */
const dialogoNotificacoes = document.getElementById("notificacoes");
const listaNotificacoes = document.querySelector(".lista-notificacoes");
const filtroCategoria = document.getElementById(
  "filtro-notificacoes-categoria",
);
const filtroTag = document.getElementById("filtro-notificacoes-tag");
const filtroBusca = document.getElementById("filtro-notificacoes-busca");

function notificacaoEstaLida(notificacao) {
  const status = String(notificacao.status || "Nao Lida").toLowerCase();
  return status === "lida";
}

/* Renderiza cada notificação no modal e marca com (Expirado) se já passou da data */
function renderNotificacao(notificacao) {
  const artigo = document.createElement("article");
  artigo.className = "notificacao";

  const tag = document.createElement("span");
  tag.className = "tag";
  const tagsArr = Array.isArray(notificacao.tags) ? notificacao.tags : [];
  tag.textContent = tagsArr.length > 0 ? tagsArr.join(" · ") : "aviso";

  const titulo = document.createElement("h3");
  titulo.className = "titulo-notificacao";
  titulo.textContent = notificacao.titulo || "Notificação";

  const data = document.createElement("time");
  data.className = "data-notificacao";
  const instante = new Date(notificacao.data_hora);

  const expirada = !isNaN(instante.getTime()) && instante < new Date();

  if (!isNaN(instante.getTime())) {
    data.dateTime = instante.toISOString();
    const dataTexto = instante.toLocaleString("pt-BR", {
      dateStyle: "short",
      timeStyle: "short",
    });
    data.textContent = expirada ? dataTexto + " (Expirado)" : dataTexto;
  } else {
    data.textContent = "Data a definir";
  }

  if (expirada) {
    artigo.classList.add("notificacao--expirada");
  }

  const estado = document.createElement("span");
  estado.className = "estado-leitura";

  const botaoEstado = document.createElement("button");
  botaoEstado.className = "botao-status-leitura";
  botaoEstado.type = "button";

  const caixaMensagem = document.createElement("div");
  caixaMensagem.className = "caixa-mensagem";
  const mensagem = document.createElement("p");
  mensagem.className = "mensagem";
  mensagem.textContent = notificacao.mensagem || "";
  caixaMensagem.appendChild(mensagem);

  function atualizarEstado() {
    const lida = notificacaoEstaLida(notificacao);
    artigo.classList.toggle("notificacao--lida", lida);
    artigo.classList.toggle("notificacao--nao-lida", !lida);
    estado.textContent = lida ? "Lida" : "Não lida";
    botaoEstado.textContent = lida
      ? "Marcar como não lida"
      : "Marcar como lida";
  }

  botaoEstado.addEventListener("click", async () => {
    const novoStatus = notificacaoEstaLida(notificacao) ? "Nao Lida" : "Lida";
    botaoEstado.disabled = true;
    try {
      await enviarJson(
        "/notificacoes/" + encodeURIComponent(notificacao.id),
        "PATCH",
        { status: novoStatus },
      );
      notificacao.status = novoStatus;
      atualizarEstado();
    } catch (erro) {
      console.error("Erro ao atualizar status:", erro);
    } finally {
      botaoEstado.disabled = false;
    }
  });

  atualizarEstado();
  artigo.append(tag, titulo, data, estado, botaoEstado, caixaMensagem);
  listaNotificacoes.appendChild(artigo);
}

function preencherFiltroCategorias() {
  if (!filtroCategoria) return;
  filtroCategoria.innerHTML = "";
  filtroCategoria.add(new Option("Todas as categorias", ""));
  filtroCategoria.add(new Option("Lembrete", "lembrete"));
  filtroCategoria.add(new Option("Evento", "evento"));
  filtroCategoria.add(new Option("Tarefa", "tarefa"));
}

function preencherFiltroTags() {
  if (!filtroTag) return;
  filtroTag.innerHTML = "";
  filtroTag.add(new Option("Todas as tags", ""));

  const categoriaSelecionada = filtroCategoria ? filtroCategoria.value : "";
  const tagsDisponiveis = nomesDeTags(categoriaSelecionada);

  tagsDisponiveis.forEach((nomeTag) => {
    const nomeExibido = nomeTag.charAt(0).toUpperCase() + nomeTag.slice(1);
    filtroTag.add(new Option(nomeExibido, nomeTag));
  });
}

function mostrarNotificacoes() {
  if (!listaNotificacoes) return;
  const categoria = filtroCategoria ? filtroCategoria.value : "";
  const tagEscolhida = filtroTag ? filtroTag.value : "";
  const tagsDaCategoria = nomesDeTags(categoria);

  const visiveis = notificacoesCarregadas.filter((n) => {
    const tagsArr = Array.isArray(n.tags) ? n.tags : [];

    if (categoria && tagsDaCategoria.length > 0) {
      const temTag = tagsArr.some((t) => tagsDaCategoria.includes(t));
      if (!temTag) return false;
    }

    if (tagEscolhida && !tagsArr.includes(tagEscolhida)) {
      return false;
    }

    return true;
  });

  listaNotificacoes.innerHTML = "";
  if (visiveis.length === 0) {
    listaNotificacoes.innerHTML =
      '<p class="mensagem-vazia">Nenhuma notificação por aqui.</p>';
    return;
  }
  visiveis.forEach(renderNotificacao);

  /* Reaplica o filtro de texto caso o usuário já tenha digitado algo */
  if (filtroBusca && filtroBusca.value.trim() !== "") {
    filtrarNotificacoesPorTexto();
  }
}

/* Filtra os cards visíveis na tela utilizando input e querySelectorAll */
function filtrarNotificacoesPorTexto() {
  if (!filtroBusca) return;
  const termo = filtroBusca.value.toLowerCase().trim();
  const todosOsCards = document.querySelectorAll(".notificacao");

  todosOsCards.forEach((card) => {
    const textoDoCard = card.textContent.toLowerCase();
    if (textoDoCard.includes(termo)) {
      card.style.display = "flex";
    } else {
      card.style.display = "none";
    }
  });
}

async function carregarNotificacoes() {
  const idUsuario = usuarioAtual ? usuarioAtual.id : getUsuarioId();
  const [todas, tagsResp] = await Promise.all([
    api("/notificacoes").catch(() => []),
    api("/tag").catch(() => ({})),
  ]);

  gruposDeTags = tagsResp || {};

  notificacoesCarregadas = (todas || [])
    .filter((n) => notificacaoVisivel(n, idUsuario))
    .sort((a, b) => new Date(b.data_hora) - new Date(a.data_hora));

  preencherFiltroCategorias();
  if (filtroCategoria) filtroCategoria.value = "";
  preencherFiltroTags();
  if (filtroBusca) filtroBusca.value = "";
  mostrarNotificacoes();
}

/* Eventos de inicialização */
function iniciarAcoes() {
  aplicarTema(localStorage.getItem("tema-interface") || "escuro");

  const btnTema = document.getElementById("btn-tema");
  if (btnTema) {
    btnTema.addEventListener("click", () => {
      const proximoTema =
        document.documentElement.dataset.tema === "claro" ? "escuro" : "claro";
      aplicarTema(proximoTema, true);
    });
  }

  document.querySelectorAll(".acao").forEach((btn) => {
    btn.addEventListener(
      "click",
      () => acoes[btn.dataset.acao] && acoes[btn.dataset.acao](),
    );
  });

  const btnNotif = document.getElementById("btn-notif");
  if (btnNotif && dialogoNotificacoes) {
    btnNotif.addEventListener("click", () => {
      dialogoNotificacoes.showModal();
      carregarNotificacoes();
    });
  }

  const fecharNotif = document.getElementById("fechar-notificacoes");
  if (fecharNotif && dialogoNotificacoes) {
    fecharNotif.addEventListener("click", () => dialogoNotificacoes.close());
  }

  /* Escutador de evento 'input' para pesquisar em tempo real */
  if (filtroBusca) {
    filtroBusca.addEventListener("input", filtrarNotificacoesPorTexto);
  }

  if (filtroCategoria) {
    filtroCategoria.addEventListener("change", () => {
      preencherFiltroTags();
      mostrarNotificacoes();
    });
  }

  if (filtroTag) {
    filtroTag.addEventListener("change", mostrarNotificacoes);
  }

  const formLembrete = document.getElementById("form-lembrete");
  if (formLembrete) {
    formLembrete.addEventListener("submit", salvarLembrete);
  }

  const fecharLembrete = document.getElementById("fechar-lembrete");
  if (fecharLembrete) {
    fecharLembrete.addEventListener("click", () =>
      document.getElementById("dialog-lembrete").close(),
    );
  }

  const cancelarLembrete = document.getElementById("cancelar-lembrete");
  if (cancelarLembrete) {
    cancelarLembrete.addEventListener("click", () =>
      document.getElementById("dialog-lembrete").close(),
    );
  }

  const fecharSelecao = document.getElementById("fechar-selecao-lembrete");
  if (fecharSelecao) {
    fecharSelecao.addEventListener("click", () =>
      document.getElementById("dialog-selecionar-lembrete").close(),
    );
  }

  const cancelarSelecao = document.getElementById("cancelar-selecao-lembrete");
  if (cancelarSelecao) {
    cancelarSelecao.addEventListener("click", () =>
      document.getElementById("dialog-selecionar-lembrete").close(),
    );
  }
}
document.addEventListener("DOMContentLoaded", async () => {
  // sem login, o getUsuarioId já manda pra tela de login, então nem carrega o resto
  if (!getUsuarioId()) return;

  iniciarAcoes();
  try {
    const { usuario, cards, tarefas } = await carregarDados();
    tarefasAtuais = tarefas;
    preencherCategoriasLembrete();
    renderCabecalho(usuario);
    renderDisciplinas(cards);
    renderTarefas(tarefas);
  } catch (erro) {
    console.error("Erro ao carregar página:", erro);
  }
});
