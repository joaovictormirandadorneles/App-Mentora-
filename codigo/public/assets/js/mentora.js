/* Configuração da API e variáveis globais */
const API = "https://mentora-a3zu.onrender.com";
const ICONES = {
  monitoria: "📅",
  lembrete: "⏰",
  tarefa: "📝",
  evento: "🎉",
};

let usuarioAtual = null;
let tarefasAtuais = [];
let disciplinasAtuais = [];
let usuariosAtuais = [];
let locaisAtuais = [];
let lembreteEmEdicao = null;
let gruposDeTags = {};
let periodoDisciplinaSelecionado = null;
let indicesCarrosselDisciplinas = {};
let salvandoDisciplina = false;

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

// id único em texto: prefixo + próximo número (ex.: "ag-3"); pega o maior número que já existe e soma 1
async function proximoId(prefixo, caminho) {
  const itens = await api(caminho);
  let maior = 0;

  itens.forEach((item) => {
    const numero = Number(String(item.id).replace(prefixo + "-", ""));
    if (numero > maior) maior = numero;
  });

  return prefixo + "-" + (maior + 1);
}

// o aluno já agendou essa monitoria nesse dia?
function jaAgendou(agendamentos, monitoria) {
  return agendamentos.some(
    (a) =>
      a.id_monitoria === monitoria.id_monitoria &&
      a.dia_desde_inicio === monitoria.dia_desde_inicio &&
      a.status !== "Cancelado",
  );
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
    monitoriasResult,
    ocorrenciasResult,
    notificacoesResult,
    tarefasResult,
    disciplinasResult,
    usuariosResult,
    locaisResult,
  ] =
    await Promise.allSettled([
      api("/tags"),
      api("/monitores"),
      api("/monitorias"),
      api("/ocorrencias_monitorias"),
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

  let monitorias = [];
  if (
    monitoriasResult.status === "fulfilled" &&
    Array.isArray(monitoriasResult.value)
  ) {
    monitorias = monitoriasResult.value;
  } else if (monitoriasResult.status === "rejected") {
    console.error("Erro ao carregar /monitorias:", monitoriasResult.reason);
  } else {
    console.error("A resposta de /monitorias não contém uma lista.");
  }
  let ocorrencias = [];
  if (
    ocorrenciasResult.status === "fulfilled" &&
    Array.isArray(ocorrenciasResult.value)
  ) {
    ocorrencias = ocorrenciasResult.value;
  } else if (ocorrenciasResult.status === "rejected") {
    console.error("Erro ao carregar /ocorrencias_monitorias:", ocorrenciasResult.reason);
    monitorias = [];
  } else {
    console.error("A resposta de /ocorrencias_monitorias não contém uma lista.");
    monitorias = [];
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
  disciplinasAtuais = Array.isArray(disciplinas) ? disciplinas : [];
  const usuarios =
    usuariosResult.status === "fulfilled" ? usuariosResult.value : [];
  if (usuariosResult.status === "rejected") {
    console.error("Erro ao carregar /usuarios:", usuariosResult.reason);
  }
  usuariosAtuais = Array.isArray(usuarios) ? usuarios : [];
  const locais = locaisResult.status === "fulfilled" ? locaisResult.value : [];
  if (locaisResult.status === "rejected") {
    console.error("Erro ao carregar /locais:", locaisResult.reason);
  }
  locaisAtuais = Array.isArray(locais) ? locais : [];

  const idsDisciplinasUsuario = Array.isArray(usuario.id_disciplinas)
    ? usuario.id_disciplinas.map(String)
    : [];
  const ehMonitor =
    usuario.cargo === "mon" || usuario.cargo === "monitor";
  const ehAdministrador =
    usuario.cargo === "adm" || usuario.cargo === "administrador";
  const horariosDoUsuario = monitorias.filter((monitoria) =>
    ehMonitor
      ? String(monitoria.id_monitor) === String(usuario.id)
      : ehAdministrador ||
      idsDisciplinasUsuario.includes(String(monitoria.id_disciplina)),
  );
  // O monitor dono também vê as já iniciadas e ainda não concluídas (para concluir).
  const monitoriasDoUsuario = window.MonitoriaEdicao.listarOcorrencias(
    horariosDoUsuario,
    ocorrencias,
    usuario,
  ).filter((monitoria) => !monitoria.concluido);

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
  const meusAgendamentos = await api(
    "/agendamentos?id_aluno=" + encodeURIComponent(usuario.id),
  ).catch(() => []);

  const tarefasMonitorias = monitoriasDoUsuario.map((monitoria) => ({
    id: monitoria.id,
    tipo: "monitoria",
    descricao:
      "Monitoria · " +
      (disciplinaPorId.get(String(monitoria.id_disciplina))?.nome ||
        `Disciplina ${monitoria.id_disciplina}`),
    detalhe: [
      monitoria.data
        ? new Date(`${monitoria.data}T00:00:00`).toLocaleDateString("pt-BR", {
          weekday: "short",
          day: "2-digit",
          month: "short",
        })
        : "",
      monitoria.hora_inicio,
      monitoria.duracao ? `${monitoria.duracao}h` : "",
      formatarLocal(monitoria.local),
      monitoria.capacidade != null
        ? `${monitoria.inscritos || 0}/${monitoria.capacidade} inscritos`
        : "",
      jaAgendou(meusAgendamentos, monitoria) ? "✅ Você agendou" : "",
      window.MonitoriaEdicao.normalizarTag(monitoria.tag)
        ? window.MonitoriaEdicao.rotuloTag(monitoria.tag)
        : "",
      monitoria.descricao || "",
    ]
      .filter(Boolean)
      .join(" · "),
    data: monitoria.dataHora.toISOString(),
    concluida: Boolean(monitoria.concluido),
    ocorrencia: monitoria,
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
  document.getElementById("dia-semana").textContent =
    new Date().toLocaleDateString("pt-BR", { weekday: "long" });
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

    if (t.tipo === "monitoria" && t.ocorrencia) {
      const acoesMonitoria = window.MonitoriaEdicao.criarAcoes(t.ocorrencia, {
        usuario: usuarioAtual,
        locais: locaisAtuais,
        aoAtualizar: atualizarTarefas,
      });
      if (acoesMonitoria) li.querySelector(".tarefa__corpo").appendChild(acoesMonitoria);
    }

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

async function atualizarTarefas() {
  const { tarefas } = await carregarDados();
  tarefasAtuais = tarefas;
  renderTarefas(tarefas);
}

function periodoNumerico(valor) {
  if (valor == null || valor === "") return null;
  const periodo = Number(valor);
  return Number.isFinite(periodo) ? periodo : null;
}

function obterDisciplinasGerenciaveis() {
  const idsCadastrados = Array.isArray(usuarioAtual.id_disciplinas)
    ? [...new Set(usuarioAtual.id_disciplinas.map(String))]
    : [];
  const disciplinaPorId = new Map(
    disciplinasAtuais.map((disciplina) => [String(disciplina.id), disciplina]),
  );
  const cadastradas = idsCadastrados.map(
    (id) =>
      disciplinaPorId.get(id) || {
        id,
        nome: `Disciplina ${id} (não encontrada no catálogo)`,
      },
  );
  const idsCadastradosSet = new Set(idsCadastrados);
  const disponiveis = disciplinasAtuais
    .filter(
      (disciplina) =>
        disciplina.id != null && !idsCadastradosSet.has(String(disciplina.id)),
    )
    .sort((a, b) => {
      const periodoA = periodoNumerico(a.periodo);
      const periodoB = periodoNumerico(b.periodo);
      if (periodoA !== null && periodoB !== null && periodoA !== periodoB) {
        return periodoA - periodoB;
      }
      if ((periodoA !== null) !== (periodoB !== null)) {
        return periodoA !== null ? -1 : 1;
      }
      return String(a.nome || "").localeCompare(String(b.nome || ""), "pt-BR");
    });

  return { cadastradas, disponiveis };
}

function criarCardDisciplina(disciplina) {
  const card = document.createElement("article");
  card.className = "disciplinas-carousel__card";

  const titulo = document.createElement("h4");
  titulo.className = "disciplinas-carousel__nome";
  titulo.textContent = disciplina.nome || "Disciplina sem nome";

  const detalhes = [];
  if (disciplina.alias) detalhes.push(disciplina.alias);
  const periodo = periodoNumerico(disciplina.periodo);
  if (periodo !== null) detalhes.push(`${periodo}º período`);
  const professor = usuariosAtuais.find(
    (usuario) => String(usuario.id) === String(disciplina.id_professor),
  );
  if (professor) detalhes.push(`Professor: ${professor.apelido || professor.nome}`);
  const monitor = usuariosAtuais.find(
    (usuario) => String(usuario.id) === String(disciplina.id_monitor),
  );
  if (monitor) detalhes.push(`Monitor: ${monitor.apelido || monitor.nome}`);

  const descricao = document.createElement("p");
  descricao.className = "disciplinas-carousel__detalhes";
  descricao.textContent = detalhes.join(" · ") || "Detalhes não informados";

  card.append(titulo, descricao);
  return card;
}

function renderizarCarrosselDisciplinas(container, chave, disciplinas, acao) {
  container.replaceChildren();
  if (disciplinas.length === 0) {
    const vazio = document.createElement("p");
    vazio.className = "disciplinas-carousel__vazio";
    vazio.textContent =
      acao === "remover"
        ? "Você ainda não cadastrou disciplinas."
        : "Nenhuma disciplina disponível neste período.";
    container.appendChild(vazio);
    indicesCarrosselDisciplinas[chave] = 0;
    return;
  }

  const indice = Math.min(
    indicesCarrosselDisciplinas[chave] || 0,
    disciplinas.length - 1,
  );
  indicesCarrosselDisciplinas[chave] = indice;

  const carrossel = document.createElement("div");
  carrossel.className = "disciplinas-carousel";
  const anterior = document.createElement("button");
  anterior.type = "button";
  anterior.className = "disciplinas-carousel__navegacao";
  anterior.setAttribute("aria-label", "Disciplina anterior");
  anterior.textContent = "‹";
  anterior.disabled = disciplinas.length < 2 || salvandoDisciplina;
  anterior.addEventListener("click", () => {
    indicesCarrosselDisciplinas[chave] =
      (indice - 1 + disciplinas.length) % disciplinas.length;
    renderizarCarrosselDisciplinas(container, chave, disciplinas, acao);
  });

  const proxima = document.createElement("button");
  proxima.type = "button";
  proxima.className = "disciplinas-carousel__navegacao";
  proxima.setAttribute("aria-label", "Próxima disciplina");
  proxima.textContent = "›";
  proxima.disabled = disciplinas.length < 2 || salvandoDisciplina;
  proxima.addEventListener("click", () => {
    indicesCarrosselDisciplinas[chave] = (indice + 1) % disciplinas.length;
    renderizarCarrosselDisciplinas(container, chave, disciplinas, acao);
  });

  carrossel.append(
    anterior,
    criarCardDisciplina(disciplinas[indice]),
    proxima,
  );

  const acaoBotao = document.createElement("button");
  acaoBotao.type = "button";
  acaoBotao.className = `disciplinas-carousel__acao disciplinas-carousel__acao--${acao}`;
  acaoBotao.textContent = acao === "adicionar" ? "Adicionar disciplina" : "Remover disciplina";
  acaoBotao.disabled = salvandoDisciplina;
  acaoBotao.addEventListener("click", () =>
    alterarDisciplinaUsuario(disciplinas[indice].id, acao),
  );

  container.append(carrossel, acaoBotao);
}

function renderizarGerenciadorDisciplinas(mensagem = "", erro = false) {
  const cadastradasContainer = document.getElementById(
    "carrossel-disciplinas-cadastradas",
  );
  const seletorPeriodos = document.getElementById("seletor-periodos");
  const periodoSelecionado = document.getElementById("periodo-selecionado");
  const disponiveisContainer = document.getElementById(
    "carrossel-disciplinas-disponiveis",
  );
  const estado = document.getElementById("estado-disciplinas-disponiveis");
  if (
    !cadastradasContainer ||
    !seletorPeriodos ||
    !periodoSelecionado ||
    !disponiveisContainer ||
    !estado ||
    !usuarioAtual
  ) {
    return;
  }

  const { cadastradas, disponiveis } = obterDisciplinasGerenciaveis();
  renderizarCarrosselDisciplinas(
    cadastradasContainer,
    "cadastradas",
    cadastradas,
    "remover",
  );
  seletorPeriodos.replaceChildren();
  for (let periodo = 1; periodo <= 8; periodo += 1) {
    const disciplinasDoPeriodo = disponiveis.filter(
      (disciplina) => periodoNumerico(disciplina.periodo) === periodo,
    );
    const botao = document.createElement("button");
    botao.type = "button";
    botao.className = "periodo-seletor__botao";
    botao.id = `seletor-periodo-${periodo}`;
    botao.textContent = String(periodo);
    botao.title = `${disciplinasDoPeriodo.length} disciplinas disponíveis`;
    botao.setAttribute(
      "aria-label",
      `Selecionar ${periodo}º período, ${disciplinasDoPeriodo.length} disciplinas disponíveis`,
    );
    botao.setAttribute(
      "aria-pressed",
      String(periodo === periodoDisciplinaSelecionado),
    );
    botao.disabled = salvandoDisciplina;
    botao.addEventListener("click", () => {
      periodoDisciplinaSelecionado = periodo;
      renderizarGerenciadorDisciplinas();
      document.getElementById(botao.id)?.focus();
    });
    seletorPeriodos.appendChild(botao);
  }

  periodoSelecionado.textContent = `${periodoDisciplinaSelecionado}º período`;
  renderizarCarrosselDisciplinas(
    disponiveisContainer,
    `disponiveis-${periodoDisciplinaSelecionado}`,
    disponiveis.filter(
      (disciplina) =>
        periodoNumerico(disciplina.periodo) === periodoDisciplinaSelecionado,
    ),
    "adicionar",
  );

  estado.hidden = false;
  estado.setAttribute("role", erro ? "alert" : "status");
  if (mensagem) {
    estado.textContent = mensagem;
  } else if (
    periodoNumerico(usuarioAtual.periodo) === null ||
    periodoNumerico(usuarioAtual.periodo) < 1 ||
    periodoNumerico(usuarioAtual.periodo) > 8
  ) {
    estado.textContent =
      "Seu período não está entre 1 e 8; selecione o período desejado.";
  } else if (disponiveis.length === 0) {
    estado.textContent = "Você já está cadastrado em todas as disciplinas.";
  } else {
    estado.hidden = true;
    estado.textContent = "";
  }
}

async function abrirGerenciadorDisciplinas() {
  const dialogo = document.getElementById("dialog-disciplinas-disponiveis");
  const estado = document.getElementById("estado-disciplinas-disponiveis");
  if (!dialogo || !estado) return;

  if (!dialogo.open) dialogo.showModal();
  estado.hidden = false;
  estado.setAttribute("role", "status");
  estado.textContent = "Carregando seus dados e disciplinas...";
  dialogo.setAttribute("aria-busy", "true");

  try {
    const idUsuario = getUsuarioId();
    if (idUsuario === null) return;
    const [usuario, disciplinas, usuarios] = await Promise.all([
      api(`/usuarios/${encodeURIComponent(idUsuario)}`),
      api("/disciplinas"),
      api("/usuarios"),
    ]);
    if (!usuario || String(usuario.id) !== String(idUsuario)) {
      throw new Error("A API não retornou o usuário corrente.");
    }
    if (!Array.isArray(disciplinas) || !Array.isArray(usuarios)) {
      throw new Error("A resposta da API não contém listas válidas.");
    }
    usuarioAtual = usuario;
    disciplinasAtuais = disciplinas;
    usuariosAtuais = usuarios;
    if (periodoDisciplinaSelecionado === null) {
      const periodoUsuario = periodoNumerico(usuarioAtual.periodo);
      periodoDisciplinaSelecionado =
        periodoUsuario !== null && periodoUsuario >= 1 && periodoUsuario <= 8
          ? periodoUsuario
          : 1;
    }
    indicesCarrosselDisciplinas = {};
    renderizarGerenciadorDisciplinas();
  } catch (falha) {
    console.error("Erro ao carregar dados para gerenciar disciplinas:", falha);
    estado.hidden = false;
    estado.setAttribute("role", "alert");
    estado.textContent =
      "Não foi possível carregar suas disciplinas. Tente novamente.";
  } finally {
    dialogo.removeAttribute("aria-busy");
  }
}

async function alterarDisciplinaUsuario(idDisciplina, acao) {
  if (salvandoDisciplina || !usuarioAtual) return;
  const idsAtuais = Array.isArray(usuarioAtual.id_disciplinas)
    ? usuarioAtual.id_disciplinas
    : [];
  const disciplinaJaCadastrada = idsAtuais.some(
    (id) => String(id) === String(idDisciplina),
  );
  if (
    (acao === "adicionar" && disciplinaJaCadastrada) ||
    (acao === "remover" && !disciplinaJaCadastrada)
  ) {
    renderizarGerenciadorDisciplinas();
    return;
  }

  const idsAtualizados =
    acao === "adicionar"
      ? [...idsAtuais, idDisciplina]
      : idsAtuais.filter((id) => String(id) !== String(idDisciplina));
  const dialogo = document.getElementById("dialog-disciplinas-disponiveis");
  salvandoDisciplina = true;
  dialogo?.setAttribute("aria-busy", "true");
  let mensagem = "";
  let erro = false;

  try {
    const usuarioAtualizado = await enviarJson(
      `/usuarios/${encodeURIComponent(usuarioAtual.id)}`,
      "PATCH",
      { id_disciplinas: idsAtualizados },
    );
    if (
      String(usuarioAtualizado.id) !== String(usuarioAtual.id) ||
      !Array.isArray(usuarioAtualizado.id_disciplinas) ||
      usuarioAtualizado.id_disciplinas.length !== idsAtualizados.length ||
      !usuarioAtualizado.id_disciplinas.every(
        (id, indice) => String(id) === String(idsAtualizados[indice]),
      )
    ) {
      throw new Error("A API não confirmou as disciplinas atualizadas.");
    }
    usuarioAtual = usuarioAtualizado;
    mensagem =
      acao === "adicionar"
        ? "Disciplina adicionada ao seu cadastro."
        : "Disciplina removida do seu cadastro.";

    try {
      const dadosAtualizados = await carregarDados();
      if (!dadosAtualizados.usuario) {
        throw new Error("Não foi possível recarregar o usuário atualizado.");
      }
      usuarioAtual = dadosAtualizados.usuario;
      tarefasAtuais = dadosAtualizados.tarefas;
      renderCabecalho(usuarioAtual);
      renderDisciplinas(dadosAtualizados.cards);
      renderTarefas(tarefasAtuais);
    } catch (falhaAtualizacao) {
      console.error("Disciplina salva, mas o painel não foi atualizado:", falhaAtualizacao);
      mensagem += " Atualize a página para sincronizar o painel.";
    }
  } catch (falha) {
    console.error("Erro ao atualizar disciplinas do usuário:", falha);
    mensagem = "Não foi possível salvar a alteração. Tente novamente.";
    erro = true;
  } finally {
    salvandoDisciplina = false;
    dialogo?.removeAttribute("aria-busy");
    renderizarGerenciadorDisciplinas(mensagem, erro);
  }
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
  document.documentElement.setAttribute(
    "data-bs-theme",
    temaAtual === "claro" ? "light" : "dark",
  );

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
  const erroNovo = document.getElementById("erro-lembrete");
  if (erroNovo) erroNovo.textContent = "";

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
  const valorData = valorDataLocal(lembrete.data);
  if (window.SeletorDataHora) window.SeletorDataHora.definirValor("lembrete-data", valorData);
  else document.getElementById("lembrete-data").value = valorData;
  document.getElementById("erro-lembrete").textContent = "";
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
  const erroLembrete = document.getElementById("erro-lembrete");
  if (!dataInput || isNaN(new Date(dataInput).getTime())) {
    if (erroLembrete) erroLembrete.textContent = "Escolha o dia e o horário do lembrete.";
    const seletor = window.SeletorDataHora && window.SeletorDataHora.controladorDe("lembrete-data");
    if (seletor) {
      seletor.marcarInvalido();
      (seletor.botaoDia.hasAttribute("aria-invalid") ? seletor.botaoDia : seletor.botaoHora).focus();
    }
    return;
  }
  if (erroLembrete) erroLembrete.textContent = "";
  const dataHora = new Date(dataInput).toISOString();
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

function obterMonitoriasDasDuasSemanas(usuario, monitorias, ocorrencias) {
  const disciplinasDoUsuario = new Set(
    Array.isArray(usuario.id_disciplinas)
      ? usuario.id_disciplinas.map(String)
      : [],
  );
  // O monitor dono também vê (e pode editar/concluir) as suas monitorias de
  // qualquer disciplina, inclusive as já iniciadas e ainda não concluídas.
  const horarios = monitorias.filter(
    (monitoria) =>
      disciplinasDoUsuario.has(String(monitoria.id_disciplina)) ||
      window.MonitoriaEdicao.podeEditar(usuario, monitoria),
  );
  return window.MonitoriaEdicao.listarOcorrencias(horarios, ocorrencias, usuario)
    .map((monitoria) => {
      if (monitoria.concluido === true || monitoria.concluido === "true") {
        return null;
      }

      const capacidadeInformada =
        monitoria.capacidade !== null &&
        monitoria.capacidade !== undefined &&
        Number.isFinite(Number(monitoria.capacidade)) &&
        Number(monitoria.capacidade) >= 0;
      const inscritos =
        monitoria.inscritos === null || monitoria.inscritos === undefined
          ? 0
          : Number(monitoria.inscritos);
      const inscritosInformados =
        Number.isFinite(inscritos) && inscritos >= 0;
      const capacidade = capacidadeInformada
        ? Number(monitoria.capacidade)
        : null;

      return {
        ...monitoria,
        duracao: Number(monitoria.duracao),
        capacidade,
        inscritos: inscritosInformados ? inscritos : null,
        vagas:
          capacidade !== null && inscritosInformados
            ? Math.max(0, capacidade - inscritos)
            : null,
      };
    })
    .filter(Boolean)
    .sort((a, b) => a.dataHora - b.dataHora);
}

function formatarLocalMonitoria(local, locais) {
  if (!local) return "Local a combinar";
  const campus = locais
    .map((item) => item.campus)
    .find((item) => String(item?.id_campus) === String(local.id_campus));
  const predio = campus?.predios?.find(
    (item) => String(item.id_predio) === String(local.id_predio),
  );
  return [
    predio?.nome_predio ||
    (local.id_predio != null ? `Prédio ${local.id_predio}` : ""),
    local.andar != null ? `${local.andar}º andar` : "",
    local.sala != null ? `Sala ${local.sala}` : "",
  ]
    .filter(Boolean)
    .join(", ") || "Local a combinar";
}

// agenda o aluno na monitoria: soma 1 inscrito na ocorrência daquele dia e guarda o agendamento
async function agendarMonitoria(monitoria, usuario) {
  try {
    // confere de novo no banco pra não agendar duas vezes nem passar da capacidade
    const meus = await api("/agendamentos?id_aluno=" + usuario.id);
    if (jaAgendou(meus, monitoria)) {
      alert("Você já agendou essa monitoria.");
      await abrirMonitoriasParaAgendamento();
      return;
    }

    const ocorrencias = await api(
      "/ocorrencias_monitorias?id_monitoria=" +
      monitoria.id_monitoria +
      "&dia_desde_inicio=" +
      monitoria.dia_desde_inicio,
    );

    if (ocorrencias.length > 0) {
      const ocorrencia = ocorrencias[0];
      const lotou =
        ocorrencia.capacidade != null &&
        Number(ocorrencia.inscritos) >= Number(ocorrencia.capacidade);
      if (lotou) {
        alert("Essa monitoria acabou de lotar.");
        await abrirMonitoriasParaAgendamento();
        return;
      }
      await enviarJson("/ocorrencias_monitorias/" + ocorrencia.id, "PATCH", {
        inscritos: Number(ocorrencia.inscritos) + 1,
      });
    } else {
      // primeira inscrição desse dia: cria a ocorrência já com 1 inscrito
      await enviarJson("/ocorrencias_monitorias", "POST", {
        id_monitoria: monitoria.id_monitoria,
        id_monitor: monitoria.id_monitor,
        id_disciplina: monitoria.id_disciplina,
        dia_desde_inicio: monitoria.dia_desde_inicio,
        hora_inicio: monitoria.hora_inicio,
        duracao: monitoria.duracao,
        capacidade: monitoria.capacidade,
        inscritos: 1,
        concluido: false,
        concluido_em: null,
        horas_concluidas: 0,
        tag: monitoria.tag ?? null,
        local: monitoria.local,
      });
    }

    await enviarJson("/agendamentos", "POST", {
      id: await proximoId("ag", "/agendamentos"),
      id_aluno: usuario.id,
      id_monitor: monitoria.id_monitor,
      id_disciplina: monitoria.id_disciplina,
      id_monitoria: monitoria.id_monitoria,
      dia_desde_inicio: monitoria.dia_desde_inicio,
      data: monitoria.data,
      horario: monitoria.hora_inicio,
      status: "Agendado",
    });

    await Promise.all([abrirMonitoriasParaAgendamento(), atualizarTarefas()]);
  } catch (erro) {
    console.error("Erro ao agendar monitoria:", erro);
    alert("Não foi possível agendar agora. Tente novamente.");
  }
}

// botão do card: o monitor dono da monitoria não agenda (ele edita/conclui)
function criarBotaoAgendar(monitoria, usuario, meusAgendamentos) {
  if (window.MonitoriaEdicao.podeEditar(usuario, monitoria)) return null;

  const botao = document.createElement("button");
  botao.type = "button";
  botao.className = "btn btn-sm btn-primary mt-2";

  if (jaAgendou(meusAgendamentos, monitoria)) {
    botao.textContent = "Agendado ✓";
    botao.disabled = true;
  } else if (monitoria.vagas === 0) {
    botao.textContent = "Sem vagas";
    botao.disabled = true;
  } else {
    botao.textContent = "Agendar";
    botao.addEventListener("click", () => {
      botao.disabled = true;
      agendarMonitoria(monitoria, usuario);
    });
  }

  return botao;
}

function criarCardMonitoriaAgendamento(
  monitoria,
  disciplinasPorId,
  usuariosPorId,
  locais,
  usuario,
  meusAgendamentos,
) {
  const card = document.createElement("article");
  card.className = "agendamento-monitorias__card";

  const titulo = document.createElement("h3");
  titulo.className = "agendamento-monitorias__disciplina";
  titulo.textContent =
    disciplinasPorId.get(String(monitoria.id_disciplina))?.nome ||
    `Disciplina ${monitoria.id_disciplina}`;

  const data = document.createElement("p");
  data.className = "agendamento-monitorias__detalhe";
  const opcoesData = {
    weekday: "long",
    day: "2-digit",
    month: "long",
    year: "numeric",
  };
  const inicio = monitoria.dataHora.toLocaleDateString("pt-BR", opcoesData);
  const horarioInicio = monitoria.dataHora.toLocaleTimeString("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
  });
  const horarioFim =
    Number.isFinite(monitoria.duracao) && monitoria.duracao > 0
      ? new Date(
        monitoria.dataHora.getTime() + monitoria.duracao * 60 * 60 * 1000,
      ).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })
      : null;
  data.textContent = `Quando: ${inicio}, ${horarioInicio}${horarioFim ? `–${horarioFim}` : ""}`;

  const monitor = usuariosPorId.get(String(monitoria.id_monitor));
  const detalhes = document.createElement("p");
  detalhes.className = "agendamento-monitorias__detalhe";
  detalhes.textContent = `Monitor: ${monitor?.apelido || monitor?.nome || "A definir"} · Local: ${formatarLocalMonitoria(monitoria.local, locais)}`;

  const capacidade = document.createElement("p");
  capacidade.className = "agendamento-monitorias__detalhe";
  if (monitoria.capacidade === null) {
    capacidade.textContent = "Capacidade não informada.";
  } else if (monitoria.inscritos === null) {
    capacidade.textContent = `Capacidade: ${monitoria.capacidade} · Inscrições não informadas.`;
  } else {
    capacidade.textContent = `Capacidade: ${monitoria.capacidade} · Inscritos: ${monitoria.inscritos} · Vagas restantes: ${monitoria.vagas}`;
  }

  card.append(titulo, data, detalhes, capacidade);
  const detalhesExtras = window.MonitoriaEdicao.criarDetalhes(monitoria);
  if (detalhesExtras) card.append(detalhesExtras);
  // Só o monitor dono vê Editar/Concluir; para os demais retorna null.
  const acoesMonitoria = window.MonitoriaEdicao.criarAcoes(monitoria, {
    usuario,
    locais,
    aoAtualizar: async () => {
      await Promise.all([abrirMonitoriasParaAgendamento(), atualizarTarefas()]);
    },
  });
  if (acoesMonitoria) card.append(acoesMonitoria);
  const botaoAgendar = criarBotaoAgendar(monitoria, usuario, meusAgendamentos);
  if (botaoAgendar) card.append(botaoAgendar);
  return card;
}

async function abrirMonitoriasParaAgendamento() {
  const dialogo = document.getElementById("dialog-novo-agendamento");
  const estado = document.getElementById("estado-monitorias-agendamento");
  const lista = document.getElementById("lista-monitorias-agendamento");
  if (!dialogo || !estado || !lista) return;

  if (!dialogo.open) dialogo.showModal();
  dialogo.setAttribute("aria-busy", "true");
  estado.hidden = false;
  estado.setAttribute("role", "status");
  estado.textContent = "Buscando monitorias para suas disciplinas...";
  lista.replaceChildren();

  try {
    const idUsuario = getUsuarioId();
    if (idUsuario === null) return;
    const [
      usuario,
      disciplinas,
      usuarios,
      monitorias,
      ocorrencias,
      locais,
      meusAgendamentos,
    ] = await Promise.all([
      api(`/usuarios/${encodeURIComponent(idUsuario)}`),
      api("/disciplinas"),
      api("/usuarios"),
      api("/monitorias"),
      api("/ocorrencias_monitorias"),
      api("/locais"),
      api("/agendamentos?id_aluno=" + encodeURIComponent(idUsuario)).catch(() => []),
    ]);
    if (!usuario || String(usuario.id) !== String(idUsuario)) {
      throw new Error("A API não retornou o usuário corrente.");
    }
    if (
      !Array.isArray(disciplinas) ||
      !Array.isArray(usuarios) ||
      !Array.isArray(monitorias) ||
      !Array.isArray(ocorrencias) ||
      !Array.isArray(locais)
    ) {
      throw new Error("A API retornou dados inválidos para as monitorias.");
    }

    const idsDisciplinas = Array.isArray(usuario.id_disciplinas)
      ? usuario.id_disciplinas
      : [];
    if (idsDisciplinas.length === 0) {
      estado.textContent =
        "Cadastre disciplinas para visualizar as monitorias disponíveis.";
      return;
    }

    const monitoriasDaSemana = obterMonitoriasDasDuasSemanas(
      usuario,
      monitorias,
      ocorrencias,
    );
    const disciplinasSemHorario = disciplinas.filter(
      (disciplina) =>
        idsDisciplinas.some((id) => String(id) === String(disciplina.id)) &&
        disciplina.id_monitor != null &&
        !monitorias.some(
          (horario) =>
            String(horario.id_disciplina) === String(disciplina.id) &&
            String(horario.id_monitor) === String(disciplina.id_monitor),
        ),
    );
    if (monitoriasDaSemana.length === 0) {
      estado.textContent = disciplinasSemHorario.length
        ? `Ainda não há horários semanais cadastrados para: ${disciplinasSemHorario.map((disciplina) => disciplina.nome).join(", ")}.`
        : "Nenhuma monitoria disponível nesta semana ou na próxima para suas disciplinas cadastradas.";
      return;
    }

    const disciplinasPorId = new Map(
      disciplinas.map((disciplina) => [String(disciplina.id), disciplina]),
    );
    const usuariosPorId = new Map(
      usuarios.map((item) => [String(item.id), item]),
    );
    lista.replaceChildren(
      ...monitoriasDaSemana.map((monitoria) =>
        criarCardMonitoriaAgendamento(
          monitoria,
          disciplinasPorId,
          usuariosPorId,
          locais,
          usuario,
          meusAgendamentos,
        ),
      ),
    );
    estado.hidden = disciplinasSemHorario.length === 0;
    estado.textContent = disciplinasSemHorario.length
      ? `Horários semanais ainda não cadastrados para: ${disciplinasSemHorario.map((disciplina) => disciplina.nome).join(", ")}.`
      : "";
  } catch (falha) {
    console.error("Erro ao carregar monitorias para agendamento:", falha);
    estado.setAttribute("role", "alert");
    estado.textContent =
      "Não foi possível carregar as monitorias. Tente novamente.";
  } finally {
    dialogo.removeAttribute("aria-busy");
  }
}

const acoes = {
  "novo-agendamento": abrirMonitoriasParaAgendamento,
  "novo-lembrete": abrirFormularioLembrete,
  "editar-lembretes": abrirSelecaoLembrete,
  "disciplinas-disponiveis": abrirGerenciadorDisciplinas,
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

  ["fechar-disciplinas-disponiveis", "fechar-lista-disciplinas"].forEach(
    (id) => {
      const botao = document.getElementById(id);
      if (botao) {
        botao.addEventListener("click", () =>
          document.getElementById("dialog-disciplinas-disponiveis").close(),
        );
      }
    },
  );

  ["fechar-novo-agendamento", "cancelar-novo-agendamento"].forEach((id) => {
    const botao = document.getElementById(id);
    if (botao) {
      botao.addEventListener("click", () =>
        document.getElementById("dialog-novo-agendamento").close(),
      );
    }
  });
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
