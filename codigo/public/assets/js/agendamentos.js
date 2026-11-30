document.addEventListener("DOMContentLoaded", () => {
  configurarFluxoAgendamento();
  carregarMonitoresDaDisciplina();
});

const API_BASE = "http://localhost:3000";
const API_MONITORIAS = `${API_BASE}/monitorias`;
const API_OCORRENCIAS_MONITORIAS = `${API_BASE}/ocorrencias_monitorias`;
const API_USUARIOS = `${API_BASE}/usuarios`;
const API_DISCIPLINAS_AGENDAMENTOS = `${API_BASE}/disciplinas`;
const API_LOCAIS = `${API_BASE}/locais`;

let usuarioAgendamentos = null;

const LIMITACAO_AGENDAMENTO =
  "O agendamento ainda não está disponível por aqui. Estamos preparando essa etapa, " +
  "e nenhuma inscrição foi salva.";
const LIMITACAO_LINK =
  "Ainda não é possível salvar o link da sessão por aqui. Copie-o para guardar em outro lugar.";

async function buscarJson(url) {
  const resposta = await fetch(url);
  if (!resposta.ok) {
    throw new Error(`Falha ao consultar ${url} (${resposta.status}).`);
  }
  return resposta.json();
}

function mesmoId(a, b) {
  return a != null && b != null && String(a) === String(b);
}

function obterLocal(monitoria, locais) {
  const partes = [];
  const local = monitoria.local || {};
  const campus = locais
    .map((item) => item.campus)
    .find((item) => mesmoId(item?.id_campus, local.id_campus));
  const predio = campus?.predios?.find((item) =>
    mesmoId(item.id_predio, local.id_predio),
  );
  if (predio?.nome_predio) {
    partes.push(predio.nome_predio);
  } else if (local.id_predio != null) {
    partes.push(`Prédio ${local.id_predio}`);
  }
  if (local.andar !== undefined && local.andar !== null) {
    partes.push(`${local.andar}º andar`);
  }
  if (local.sala !== undefined && local.sala !== null) {
    partes.push(`Sala ${local.sala}`);
  }
  return partes.length ? partes.join(", ") : "Local a combinar";
}

function obterHorario(monitoria) {
  const inicio = monitoria.hora_inicio;
  if (!inicio) return "Horário a combinar";
  if (!monitoria.duracao || !/^\d{2}:\d{2}$/.test(inicio)) {
    return inicio;
  }
  const [hora, minuto] = inicio.split(":").map(Number);
  const totalMinutos = hora * 60 + minuto + Number(monitoria.duracao) * 60;
  const termino = `${String(Math.floor(totalMinutos / 60) % 24).padStart(2, "0")}:${String(totalMinutos % 60).padStart(2, "0")}`;
  return `${inicio} - ${termino}`;
}

async function carregarMonitoresDaDisciplina() {
  const container = document.getElementById("container-monitores");
  if (!container) return;

  container.textContent = "Buscando monitores e horários...";
  container.setAttribute("role", "status");

  try {
    const params = new URLSearchParams(window.location.search);
    const idDisciplina = params.get("id_disciplina") || params.get("id");
    const idMonitorSelecionado = params.get("id_monitor");

    const [usuarios, disciplinas, horarios, ocorrencias, locais, usuarioAtual] =
      await Promise.all([
        buscarJson(`${API_USUARIOS}?cargo=mon`),
        buscarJson(API_DISCIPLINAS_AGENDAMENTOS),
        buscarJson(API_MONITORIAS),
        buscarJson(API_OCORRENCIAS_MONITORIAS),
        buscarJson(API_LOCAIS),
        window.MonitoriaEdicao.obterUsuarioAtual(),
      ]);
    usuarioAgendamentos = usuarioAtual;
    // O monitor dono também recebe as já iniciadas e ainda não concluídas.
    const monitorias = window.MonitoriaEdicao
      .listarOcorrencias(horarios, ocorrencias, usuarioAtual)
      .filter((monitoria) => !monitoria.concluido);

    const monitores = usuarios.filter((usuario) => usuario.cargo === "mon");
    const disciplinasPorId = new Map(
      disciplinas.map((disciplina) => [String(disciplina.id), disciplina])
    );
    const monitoriasFiltradas = monitorias.filter((monitoria) => {
      if (idDisciplina && !mesmoId(monitoria.id_disciplina, idDisciplina)) {
        return false;
      }
      if (
        idMonitorSelecionado &&
        !mesmoId(monitoria.id_monitor, idMonitorSelecionado)
      ) {
        return false;
      }
      return true;
    });

    const monitoriasPorMonitor = new Map();
    for (const monitoria of monitoriasFiltradas) {
      const chave = String(monitoria.id_monitor);
      if (!monitoriasPorMonitor.has(chave)) monitoriasPorMonitor.set(chave, []);
      monitoriasPorMonitor.get(chave).push(monitoria);
    }

    container.replaceChildren();
    container.removeAttribute("role");
    const monitoresExibidos = monitores.filter((monitor) =>
      monitoriasPorMonitor.has(String(monitor.id))
    );

    if (monitoresExibidos.length === 0) {
      container.textContent =
        "Ainda não há horários de monitoria por aqui. Volte mais tarde para conferir.";
      container.setAttribute("role", "status");
      return;
    }

    for (const monitor of monitoresExibidos) {
      const horarios = monitoriasPorMonitor.get(String(monitor.id));
      const disciplinasMonitor = [
        ...new Set(horarios.map((horario) => String(horario.id_disciplina))),
      ]
        .map((id) => disciplinasPorId.get(id)?.nome)
        .filter(Boolean);

      const card = document.createElement("section");
      card.className = "info-monitor";

      const titulo = document.createElement("h3");
      titulo.textContent = monitor.nome || "Monitor";
      card.appendChild(titulo);

      if (disciplinasMonitor.length) {
        const disciplina = document.createElement("p");
        disciplina.textContent = disciplinasMonitor.join(", ");
        card.appendChild(disciplina);
      }

      const resumo = document.createElement("p");
      resumo.className = "prox-horario";
      resumo.style.cssText = "font-size: 0.9em; margin-bottom: 8px;";
      resumo.textContent =
        horarios.length === 1
          ? "1 horário de monitoria"
          : `${horarios.length} horários de monitoria`;
      card.appendChild(resumo);

      const acoes = document.createElement("div");
      acoes.className = "acoes-monitor";

      const botaoHorarios = document.createElement("button");
      botaoHorarios.type = "button";
      botaoHorarios.className = "btn-horarios";
      botaoHorarios.textContent = "Ver Horários";
      botaoHorarios.addEventListener("click", async () => {
        const popUpLista = document.getElementById("PopUp-lista-horarios");
        const campoMonitor = document.getElementById("input-monitor");
        const nomeSelecionado = document.getElementById(
          "nome-monitor-selecionado"
        );
        if (popUpLista) popUpLista.style.display = "flex";
        if (campoMonitor) campoMonitor.value = monitor.id;
        if (nomeSelecionado) nomeSelecionado.textContent = monitor.nome || "Monitor";
        await carregarHorarios(monitor.id, idDisciplina, locais);
      });
      acoes.appendChild(botaoHorarios);

      card.appendChild(acoes);
      container.appendChild(card);
    }

    if (idMonitorSelecionado) {
      const monitor = monitoresExibidos.find((item) =>
        mesmoId(item.id, idMonitorSelecionado)
      );
      if (monitor) {
        const popUpLista = document.getElementById("PopUp-lista-horarios");
        const campoMonitor = document.getElementById("input-monitor");
        const nomeSelecionado = document.getElementById(
          "nome-monitor-selecionado"
        );
        if (popUpLista) popUpLista.style.display = "flex";
        if (campoMonitor) campoMonitor.value = monitor.id;
        if (nomeSelecionado) nomeSelecionado.textContent = monitor.nome || "Monitor";
        await carregarHorarios(monitor.id, idDisciplina, locais);
      }
    }
  } catch (erro) {
    console.error("Erro ao carregar monitores e horários:", erro);
    container.textContent =
      "Não conseguimos buscar os monitores agora. Tente novamente em instantes.";
    container.setAttribute("role", "status");
  }
}

function configurarFluxoAgendamento() {
  const popUpLista = document.getElementById("PopUp-lista-horarios");
  const popUpForm = document.getElementById("PopUp-agendamento");

  const btnFecharLista = document.getElementById("btn-fechar-lista");
  if (btnFecharLista) {
    btnFecharLista.addEventListener("click", () => {
      if (popUpLista) popUpLista.style.display = "none";
    });
  }

  const btnFecharAgendamento = document.getElementById(
    "btn-fechar-agendamento"
  );
  if (btnFecharAgendamento) {
    btnFecharAgendamento.addEventListener("click", () => {
      if (popUpForm) popUpForm.style.display = "none";
    });
  }

  const btnVoltarLista = document.getElementById("btn-voltar-lista");
  if (btnVoltarLista) {
    btnVoltarLista.addEventListener("click", () => {
      if (popUpForm) popUpForm.style.display = "none";
      if (popUpLista) popUpLista.style.display = "flex";
    });
  }

  const formAgendamento = document.getElementById("form-novo-agendamento");
  if (formAgendamento) {
    formAgendamento.addEventListener("submit", (evento) => {
      evento.preventDefault();
      alert(LIMITACAO_AGENDAMENTO);
    });
  }

  const formLink = document.getElementById("form-guardar-link");
  if (formLink) {
    formLink.addEventListener("submit", (evento) => {
      evento.preventDefault();
      alert(LIMITACAO_LINK);
    });
  }

  const btnFecharLink = document.getElementById("btn-fechar-PopUp-link");
  const btnCancelarLink = document.getElementById("btn-cancelar-link");
  const popUpLink = document.getElementById("PopUp-link");
  const fecharLink = () => {
    if (popUpLink) popUpLink.style.display = "none";
    if (formLink) formLink.reset();
  };
  if (btnFecharLink) btnFecharLink.addEventListener("click", fecharLink);
  if (btnCancelarLink) btnCancelarLink.addEventListener("click", fecharLink);
}

async function carregarHorarios(idMonitor, idDisciplina = null, locais = []) {
  const container = document.getElementById("container-disponibilidades");
  if (!container) return;

  container.textContent = "Buscando os horários deste monitor...";
  container.setAttribute("role", "status");
  try {
    const params = new URLSearchParams({ id_monitor: String(idMonitor) });
    const [horarios, ocorrencias, usuarioAtual] = await Promise.all([
      buscarJson(`${API_MONITORIAS}?${params}`),
      buscarJson(API_OCORRENCIAS_MONITORIAS),
      usuarioAgendamentos || window.MonitoriaEdicao.obterUsuarioAtual(),
    ]);
    usuarioAgendamentos = usuarioAtual;
    const monitoriasFiltradas = window.MonitoriaEdicao.listarOcorrencias(
      horarios,
      ocorrencias,
      usuarioAtual,
    ).filter(
      (monitoria) =>
        !monitoria.concluido &&
        (!idDisciplina || mesmoId(monitoria.id_disciplina, idDisciplina)),
    );

    container.replaceChildren();
    container.removeAttribute("role");
    const aviso = document.createElement("p");
    aviso.textContent =
      "Confira os horários e as vagas disponíveis. O agendamento ainda não pode ser feito por aqui.";
    container.appendChild(aviso);

    if (monitoriasFiltradas.length === 0) {
      const vazio = document.createElement("p");
      vazio.textContent = "Este monitor ainda não cadastrou horários.";
      vazio.setAttribute("role", "status");
      container.appendChild(vazio);
      return;
    }

    const titulo = document.createElement("h4");
    titulo.textContent = "Horários disponíveis";
    titulo.style.margin = "16px 0 10px";
    container.appendChild(titulo);

    for (const monitoria of monitoriasFiltradas) {
      const card = document.createElement("div");
      card.style.cssText =
        "background: #2a1f47; border: 1px solid rgba(255, 255, 255, 0.14); margin-bottom: 10px; padding: 15px; border-radius: 8px;";

      const info = document.createElement("div");
      const horario = document.createElement("strong");
      const dataHora = monitoria.data
        ? new Date(`${monitoria.data}T00:00:00`)
        : null;
      const dataValida =
        dataHora && Number.isFinite(dataHora.getTime());
      const data = dataValida
        ? dataHora.toLocaleDateString("pt-BR")
        : "Data a combinar";
      const dia = dataValida
        ? dataHora.toLocaleDateString("pt-BR", { weekday: "long" })
        : "Dia a combinar";
      horario.textContent = `${dia} (${data}) - ${obterHorario(monitoria)}`;
      info.appendChild(horario);

      const detalhes = document.createElement("p");
      detalhes.style.margin = "8px 0 0";
      const capacidade =
        monitoria.capacidade === undefined || monitoria.capacidade === null
          ? "a combinar"
          : monitoria.capacidade;
      const inscritos = Number(monitoria.inscritos) || 0;
      const vagas =
        Number.isFinite(Number(monitoria.capacidade))
          ? Math.max(0, Number(monitoria.capacidade) - inscritos)
          : null;
      detalhes.textContent = `Local: ${obterLocal(monitoria, locais)} · Inscritos: ${inscritos}/${capacidade}${vagas === null ? "" : ` · Vagas: ${vagas}`}`;
      info.appendChild(detalhes);

      const botao = document.createElement("button");
      botao.type = "button";
      botao.textContent = "Agendamento em breve";
      botao.title = "Estamos preparando o agendamento por aqui.";
      botao.style.cssText = "margin-top: 10px; cursor: not-allowed;";
      botao.addEventListener("click", () => alert(LIMITACAO_AGENDAMENTO));

      const extras = window.MonitoriaEdicao.criarDetalhes(monitoria);
      if (extras) info.appendChild(extras);
      card.append(info, botao);

      // Só o monitor dono vê Editar/Concluir; para os demais retorna null.
      const acoesMonitoria = window.MonitoriaEdicao.criarAcoes(monitoria, {
        usuario: usuarioAtual,
        locais,
        aoAtualizar: () =>
          Promise.all([
            carregarHorarios(idMonitor, idDisciplina, locais),
            carregarMonitoresDaDisciplina(),
            // um comunicado de aulão cria um evento: atualiza a lista da página
            typeof carregarEventos === "function" ? carregarEventos() : null,
          ]),
      });
      if (acoesMonitoria) card.appendChild(acoesMonitoria);
      container.appendChild(card);
    }
  } catch (erro) {
    console.error("Erro ao carregar horários:", erro);
    container.textContent =
      "Não conseguimos carregar os horários agora. Tente novamente.";
    container.setAttribute("role", "status");
  }
}
