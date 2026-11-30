/* Configuração da API e variáveis globais */
const API = "http://localhost:3000";
const ICONES = {
  agendamento: "📅",
  lembrete: "⏰",
  tarefa: "📝",
  evento: "🎉",
};

let usuarioAtual = null;
let tarefasAtuais = [];
let lembreteEmEdicao = null;
let gruposDeTags = {};

/* Funções de comunicação com a API */
async function api(caminho, opcoes) {
  const resposta = await fetch(API + caminho, opcoes);
  if (!resposta.ok) {
    throw new Error("Erro ao acessar " + caminho);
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

function getUsuarioId() {
  try {
    const user = JSON.parse(localStorage.getItem("usuarioCorrente") || "null");
    const id = Number(user?.id);
    if (user && Number.isInteger(id) && id >= 0) return id;
  } catch (erro) {
    console.error("Não foi possível ler o usuário da sessão:", erro);
  }
  window.location.replace(`${API}/login.html`);
  return null;
}

if (window.Perfil) {
  Perfil.definirResolvedorUsuario(getUsuarioId);
}

/* Carrega dados iniciais do usuário e da API */
async function carregarDados() {
  const idUsuario = getUsuarioId();
  if (idUsuario === null) return { usuario: null, cards: [], tarefas: [] };

  const usuario = await api("/usuarios/" + encodeURIComponent(idUsuario));
  usuarioAtual = usuario;

  const [
    tagsResult,
    monitoresResult,
    notificacoesResult,
    tarefasResult,
    disciplinasResult,
    usuariosResult,
    locaisResult,
  ] =
    await Promise.allSettled([
      api("/tags"),
      api("/monitores"),
      api("/notificacoes"),
      api("/tarefas"),
      api("/disciplinas"),
      api("/usuarios"),
      api("/locais"),
    ]);

  if (tagsResult.status === "fulfilled") {
    gruposDeTags = tagsResult.value;
  } else {
    console.error("Erro ao carregar /tags:", tagsResult.reason);
    gruposDeTags = {};
  }

  let monitores = [];
  if (monitoresResult.status === "fulfilled") {
    monitores = monitoresResult.value;
  } else {
    console.error("Erro ao carregar /monitores:", monitoresResult.reason);
  }

  let todasNotificacoes = [];
  if (notificacoesResult.status === "fulfilled") {
    todasNotificacoes = notificacoesResult.value;
  } else {
    console.error(
      "Erro ao carregar /notificacoes:",
      notificacoesResult.reason,
    );
  }

  const tarefas = tarefasResult.status === "fulfilled" ? tarefasResult.value : [];
  if (tarefasResult.status === "rejected") {
    console.error("Erro ao carregar /tarefas:", tarefasResult.reason);
  }
  const disciplinas =
    disciplinasResult.status === "fulfilled" ? disciplinasResult.value : [];
  if (disciplinasResult.status === "rejected") {
    console.error("Erro ao carregar /disciplinas:", disciplinasResult.reason);
  }
  const usuarios =
    usuariosResult.status === "fulfilled" ? usuariosResult.value : [];
  if (usuariosResult.status === "rejected") {
    console.error("Erro ao carregar /usuarios:", usuariosResult.reason);
  }
  const locais = locaisResult.status === "fulfilled" ? locaisResult.value : [];
  if (locaisResult.status === "rejected") {
    console.error("Erro ao carregar /locais:", locaisResult.reason);
  }

  const idsDisciplinasUsuario = Array.isArray(usuario.id_disciplinas)
    ? usuario.id_disciplinas.map(String)
    : [];
  const ehMonitor =
    usuario.cargo === "mon" || usuario.cargo === "monitor";
  const ehAdministrador =
    usuario.cargo === "adm" || usuario.cargo === "administrador";
  const monitoriasDoUsuario = monitores
    .filter((registro) =>
      ehMonitor
        ? String(registro.id_monitor) === String(usuario.id)
        : ehAdministrador ||
          idsDisciplinasUsuario.includes(String(registro.id_disciplina)),
    )
    .flatMap((registro) =>
      (registro.monitorias?.dias || []).map((dia, indice) => ({
        ...dia,
        id: `${registro.id}-${indice}`,
        id_monitor: registro.id_monitor,
        id_disciplina: registro.id_disciplina,
      })),
    );

  const idsDisciplinasPermitidas = ehMonitor
    ? [
        ...new Set([
          ...idsDisciplinasUsuario,
          ...monitores
            .filter(
              (registro) => String(registro.id_monitor) === String(usuario.id),
            )
            .map((registro) => String(registro.id_disciplina)),
        ]),
      ]
    : idsDisciplinasUsuario;

  const disciplinaPorId = new Map(
    disciplinas.map((disciplina) => [String(disciplina.id), disciplina]),
  );
  const usuarioPorId = new Map(
    usuarios.map((item) => [String(item.id), item]),
  );
  const cards = disciplinas
    .filter(
      (disciplina) =>
        ehAdministrador ||
        idsDisciplinasPermitidas.includes(String(disciplina.id)),
    )
    .map((disciplina) => ({
      ...disciplina,
      cor: "var(--cor-primaria)",
      monitores: disciplina.id_monitor
        ? [usuarioPorId.get(String(disciplina.id_monitor))?.nome].filter(Boolean)
        : [],
    }));

  const locaisPorCampus = new Map(
    locais.map((item) => [String(item.campus?.id_campus), item.campus]),
  );
  const formatarLocal = (local) => {
    if (!local) return "Local não informado";
    const campus = locaisPorCampus.get(String(local.id_campus));
    const predio = campus?.predios?.find(
      (item) => String(item.id_predio) === String(local.id_predio),
    );
    return [
      predio?.nome_predio || (local.id_predio ? `Prédio ${local.id_predio}` : ""),
      local.andar != null ? `${local.andar}º andar` : "",
      local.sala != null ? `Sala ${local.sala}` : "",
    ]
      .filter(Boolean)
      .join(", ") || "Local não informado";
  };
  const tarefasMonitorias = monitoriasDoUsuario.map((monitoria) => ({
    id: monitoria.id,
    tipo: "agendamento",
    descricao:
      "Monitoria · " +
      (disciplinaPorId.get(String(monitoria.id_disciplina))?.nome ||
        `Disciplina ${monitoria.id_disciplina}`),
    detalhe: [
      monitoria.dia,
      monitoria.hora_inicio,
      monitoria.duracao ? `${monitoria.duracao}h` : "",
      formatarLocal(monitoria.local),
      monitoria.capacidade != null
        ? `${monitoria.inscritos || 0}/${monitoria.capacidade} inscritos`
        : "",
    ]
      .filter(Boolean)
      .join(" · "),
    data: monitoria.data || "",
    concluida: Boolean(monitoria.concluido),
  }));

  const tarefasDoUsuario = tarefas
    .filter(
      (tarefa) =>
        ehAdministrador ||
        String(tarefa.id_autor) === String(usuario.id) ||
        (tarefa.id_disciplina != null &&
          idsDisciplinasPermitidas.includes(String(tarefa.id_disciplina))),
    )
    .map((tarefa) => ({
      id: tarefa.id,
      tipo: "tarefa",
      descricao: tarefa.titulo || "Tarefa",
      detalhe: tarefa.descricao || "",
      data: tarefa.prazo || "",
      concluida: Boolean(tarefa.concluido),
    }));

  const lembretes = todasNotificacoes
    .filter((n) =>
      window.Notificacoes.ehLembrete(n, usuario.id, gruposDeTags),
    )
    .map((n) => window.Notificacoes.lembreteParaTarefa(n, gruposDeTags));

  return {
    usuario,
    cards,
    tarefas: [...tarefasDoUsuario, ...tarefasMonitorias, ...lembretes],
  };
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
      '<p class="estado-vazio">Suas disciplinas vão aparecer aqui assim que você fizer parte de uma.</p>';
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
        : "Monitor ainda não vinculado";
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
      '<li class="tarefas__vazio">Tudo tranquilo por enquanto! Seus próximos lembretes e monitorias vão aparecer aqui.</li>';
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
    alert("Não conseguimos excluir este lembrete agora. Tente novamente.");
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

  const tags = window.Notificacoes.nomesDeTags("lembrete", gruposDeTags);

  if (tags.length === 0) {
    seletor.add(new Option("Ainda não há categorias disponíveis", ""));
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

      const tarefaAtualizada = window.Notificacoes.lembreteParaTarefa(
        lembreteSalvo,
        gruposDeTags,
      );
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
        tags: ["privado", "silencioso", tag],
        status: "Nao Lida",
        link: "",
      });
      tarefasAtuais.push(
        window.Notificacoes.lembreteParaTarefa(lembreteSalvo, gruposDeTags),
      );
    }

    renderTarefas(tarefasAtuais);
    form.reset();
    document.getElementById("dialog-lembrete").close();
  } catch (erro) {
    console.error("Erro ao salvar lembrete:", erro);
    alert("Não conseguimos salvar seu lembrete agora. Tente novamente.");
  }
}

const acoes = {
  "novo-agendamento": () =>
    alert("Em breve, você poderá agendar uma monitoria por aqui."),
  "novo-lembrete": abrirFormularioLembrete,
  "editar-lembretes": abrirSelecaoLembrete,
  "disciplinas-disponiveis": () =>
    alert("A lista de disciplinas disponíveis estará por aqui em breve."),
};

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
  if (getUsuarioId() === null) return;

  iniciarAcoes();
  try {
    const { usuario, cards, tarefas } = await carregarDados();
    if (!usuario) return;
    tarefasAtuais = tarefas;
    preencherCategoriasLembrete();
    renderCabecalho(usuario);
    renderDisciplinas(cards);
    renderTarefas(tarefas);
  } catch (erro) {
    console.error("Erro ao carregar página:", erro);
  }
});
