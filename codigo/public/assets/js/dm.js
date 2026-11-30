const chat = document.querySelector(".chat");
const formularioChat = document.querySelector(".chatinput");
const campoMensagem = document.querySelector("#message");
const LIMITE_MENSAGEM = 400; // define limite de caracteres para mensagens longas. quantidade > limite mostra botão "mostrar mais" para expandir a mensagem.
const LIMITE_EXCLUSAO_MENSAGEM = 15 * 60 * 1000;
const API_URL = window.location.port === "3000" ? "" : "http://localhost:3000";
let mensagemEmEdicao = null;
let mensagemEmDuvida = null;
let mensagemEmResposta = null;
const nomesUsuarios = new Map();
let chatAtual = null;
let conversasDisponiveis = [];
let assinaturaConversas = "";
let destinatarioAtual = null;
let mensagensAtuais = [];
let duvidasAtuais = [];
let respostasAtuais = [];
let assinaturaMensagens = "";
let perfilContatoCarregado = null;
let menuMensagemAberto = null;
let toqueMenuCancelado = false;

function atualizarEstadoConversa(texto) {
  if (!chat) return;
  let estado = chat.querySelector(".chat-state");
  if (!estado) {
    estado = document.createElement("p");
    estado.className = "chat-state";
    estado.setAttribute("role", "status");
    estado.setAttribute("aria-live", "polite");
    chat.appendChild(estado);
  }
  estado.textContent = texto;
}

function obterIdUsuarioLogado() {
  // obtem o id do usuário logado para alterar a perspectiva.
  try {
    const usuario = JSON.parse(localStorage.getItem("usuarioCorrente"));
    const id = Number(usuario?.id);
    return Number.isInteger(id) && id >= 0 ? id : null;
  } catch {
    window.location.replace(`${API_URL}/login.html`);
    return null;
  }
}

function atualizarModoDuvida(ativo) {
  const modal = document.querySelector(".doubt-modal");
  if (!modal) {
    return;
  }
  if (!window.bootstrap?.Modal) {
    console.error("Bootstrap Modal não está disponível.");
    return;
  }
  const instancia = bootstrap.Modal.getOrCreateInstance(modal);
  ativo ? instancia.show() : instancia.hide();
}

function atualizarModoRespostaDuvida(ativo) {
  const modal = document.querySelector(".reply-modal");
  if (!modal || !window.bootstrap?.Modal) {
    if (!modal) {
      console.error("Popup de resposta não está disponível.");
    } else {
      console.error("Bootstrap Modal não está disponível.");
    }
    return;
  }
  const instancia = bootstrap.Modal.getOrCreateInstance(modal);
  ativo ? instancia.show() : instancia.hide();
}

function atualizarContadorTituloDuvida() {
  const campo = document.querySelector("[data-doubt-title]");
  const contador = document.querySelector("[data-doubt-title-count]");
  if (campo && contador) {
    contador.textContent = String(campo.value.length);
  }
}

function cancelarDuvida() {
  mensagemEmDuvida = null;
  atualizarModoDuvida(false);
}

function iniciarDuvida(mensagem) {
  if (!mensagem || mensagem.dataset.status === "Apagada") {
    return;
  }

  const duvidaAtual = duvidasAtuais.find(
    (item) => String(item.id) === String(mensagem.dataset.idDuvida),
  );
  const texto =
    duvidaAtual?.texto || mensagem.dataset.textoOriginal || "";
  const campoMensagemDuvida = document.querySelector("[data-doubt-message]");
  const campoTitulo = document.querySelector("[data-doubt-title]");
  const tituloExistente = mensagem.dataset.tituloDuvida || "";
  if (!campoMensagemDuvida || !campoTitulo) {
    return;
  }

  mensagemEmDuvida = mensagem;
  campoMensagemDuvida.value = texto;
  const eAutor =
    Number(mensagem.dataset.remetenteId) === obterIdUsuarioLogado();
  campoMensagemDuvida.readOnly = !eAutor;
  campoMensagemDuvida.setAttribute("aria-readonly", String(!eAutor));
  campoTitulo.value = tituloExistente.slice(0, 30);
  atualizarContadorTituloDuvida();
  document.querySelector("[data-doubt-save]").textContent = tituloExistente
    ? "Salvar título"
    : "Confirmar dúvida";
  atualizarModoDuvida(true);
  campoTitulo.focus();
}

async function salvarDuvida() {
  const campoTitulo = document.querySelector("[data-doubt-title]");
  const campoTexto = document.querySelector("[data-doubt-message]");
  const titulo = campoTitulo?.value.trim() || "";
  const texto = campoTexto?.value.trim() || "";
  const idMensagem = mensagemEmDuvida?.dataset.mensagemId;
  const eAutor =
    Number(mensagemEmDuvida?.dataset.remetenteId) === obterIdUsuarioLogado();
  if (
    !titulo ||
    titulo.length > 30 ||
    (!texto && eAutor) ||
    !idMensagem ||
    mensagemEmDuvida?.dataset.status === "Apagada"
  ) {
    console.error(
      "Informe o texto e um título de dúvida com até 30 caracteres.",
    );
    (!titulo ? campoTitulo : campoTexto)?.focus();
    return;
  }

  const botaoSalvar = document.querySelector("[data-doubt-save]");
  botaoSalvar.disabled = true;
  try {
    const duvidaAtual = duvidasAtuais.find(
      (item) =>
        String(item.id) === String(mensagemEmDuvida.dataset.idDuvida),
    );
    const corpoDuvida = {
      id_chat: chatAtual.id,
      texto,
      id_mensagem_origem: Number(idMensagem),
      id_mensagem_resposta: duvidaAtual?.id_mensagem_resposta ?? null,
    };
    const corpoAnteriorDuvida = duvidaAtual
      ? {
          id_chat: duvidaAtual.id_chat,
          texto: duvidaAtual.texto,
          id_mensagem_origem: duvidaAtual.id_mensagem_origem,
          id_mensagem_resposta: duvidaAtual.id_mensagem_resposta ?? null,
        }
      : null;
    let duvidaSalva = duvidaAtual;
    if (duvidaAtual) {
      const respostaDuvida = await fetch(
        `${API_URL}/duvidas/${encodeURIComponent(duvidaAtual.id)}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(corpoDuvida),
        },
      );
      duvidaSalva = await lerRespostaJson(
        respostaDuvida,
        "Falha ao atualizar dúvida",
      );
    } else {
      const respostaDuvida = await fetch(`${API_URL}/duvidas`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(corpoDuvida),
      });
      duvidaSalva = await lerRespostaJson(
        respostaDuvida,
        "Falha ao criar dúvida",
      );
    }

    try {
      const respostaMensagem = await fetch(
        `${API_URL}/mensagens/${encodeURIComponent(idMensagem)}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ...(eAutor ? { texto } : {}),
            tag: "duvidas",
            id_duvida: duvidaSalva.id,
            titulo_duvida: titulo,
          }),
        },
      );
      await lerRespostaJson(
        respostaMensagem,
        "Falha ao vincular a mensagem à dúvida",
      );
    } catch (erro) {
      try {
        const respostaReversao = duvidaAtual
          ? await fetch(
              `${API_URL}/duvidas/${encodeURIComponent(duvidaSalva.id)}`,
              {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(corpoAnteriorDuvida),
              },
            )
          : await fetch(
              `${API_URL}/duvidas/${encodeURIComponent(duvidaSalva.id)}`,
              { method: "DELETE" },
            );
        await lerRespostaJson(
          respostaReversao,
          duvidaAtual
            ? "Falha ao restaurar a dúvida anterior"
            : "Falha ao reverter a criação da dúvida",
        );
      } catch (erroReversao) {
        console.error(
          "Falha ao reverter a dúvida após erro no vínculo:",
          erroReversao,
        );
      }
      throw erro;
    }

    mensagemEmDuvida = null;
    atualizarModoDuvida(false);
    await carregarMensagens();
  } catch (erro) {
    console.error("Erro ao marcar mensagem como dúvida:", erro);
    alert("Não conseguimos salvar sua dúvida agora. Tente novamente.");
  } finally {
    botaoSalvar.disabled = false;
  }
}

function cancelarRespostaDuvida() {
  mensagemEmResposta = null;
  atualizarModoRespostaDuvida(false);
}

async function iniciarRespostaDuvida(mensagem, duvida) {
  if (!duvida || duvida.status === "Apagada") {
    console.error("A dúvida apagada não pode receber resposta.");
    return;
  }
  const idDuvida = duvida.id;
  if (!idDuvida) {
    console.error("Não foi possível identificar a dúvida.");
    return;
  }
  try {
    const mensagemOrigem = mensagensAtuais.find(
      (item) =>
        String(item.id) === String(duvida.id_mensagem_origem),
    );
    if (!mensagemOrigem) {
      throw new Error("A mensagem de origem da dúvida não foi encontrada.");
    }
    const nome = await obterNomeUsuario(mensagemOrigem.id_remetente);
    mensagemEmResposta = {
      id: mensagem.dataset.mensagemId,
      idDuvida,
      nome,
      texto: mensagem.dataset.textoOriginal || "",
    };
    document.querySelector("[data-reply-doubt-title]").textContent =
      mensagemOrigem.titulo_duvida || `Dúvida ${idDuvida}`;
    document.querySelector("[data-reply-doubt-text]").textContent =
      duvida.texto;
    const campoResposta = document.querySelector("[data-reply-message]");
    campoResposta.value = mensagemEmResposta.texto;
    document.querySelector("[data-reply-modal-save]").textContent =
      "Marcar como resposta";
    atualizarModoRespostaDuvida(true);
    campoResposta.focus();
  } catch (erro) {
    console.error("Erro ao iniciar resposta da dúvida:", erro);
  }
}

async function salvarRespostaDuvida() {
  const texto =
    document.querySelector("[data-reply-message]")?.value.trim() || "";
  if (
    !texto ||
    !mensagemEmResposta?.idDuvida ||
    mensagemEmResposta?.id == null
  ) {
    console.error("Informe o texto da resposta e verifique o chat atual.");
    return;
  }
  const botao = document.querySelector("[data-reply-modal-save]");
  botao.disabled = true;
  try {
    const registroExistente = respostasAtuais.find(
      (item) => String(item.id_mensagem) === String(mensagemEmResposta.id),
    );
    const corpoResposta = {
      id_duvida: mensagemEmResposta.idDuvida,
      id_mensagem: Number(mensagemEmResposta.id),
      texto_resposta: texto,
    };
    const resposta = await fetch(
      registroExistente
        ? `${API_URL}/respostas/${encodeURIComponent(registroExistente.id)}`
        : `${API_URL}/respostas`,
      {
        method: registroExistente ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(corpoResposta),
      },
    );
    const respostaSalva = await lerRespostaJson(
      resposta,
      "Falha ao salvar resposta",
    );
    const respostaMensagem = await fetch(
      `${API_URL}/mensagens/${encodeURIComponent(mensagemEmResposta.id)}`,
      {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          texto,
          tag: "resposta",
          id_duvida: mensagemEmResposta.idDuvida,
        }),
      },
    );
    await lerRespostaJson(
      respostaMensagem,
      "Falha ao vincular a mensagem à resposta",
    );
    const duvida = duvidasAtuais.find(
      (item) => String(item.id) === String(mensagemEmResposta.idDuvida),
    );
    if (!duvida) throw new Error("A dúvida selecionada não foi encontrada.");
    await atualizarReferenciaDaDuvida(
      duvida,
      Number(mensagemEmResposta.id),
    );
    if (!registroExistente) respostasAtuais.push(respostaSalva);
    cancelarRespostaDuvida();
    await carregarMensagens();
  } catch (erro) {
    console.error("Erro ao salvar resposta da dúvida:", erro);
    alert("Não conseguimos enviar sua resposta agora. Tente novamente.");
  } finally {
    botao.disabled = false;
  }
}

function aplicarPerspectiva() {
  // altera a visão para usuário logado  (destinatário ou remetente)
  const idUsuarioLogado = obterIdUsuarioLogado();
  if (idUsuarioLogado === null) {
    window.location.replace(`${API_URL}/login.html`);
  }

  document
    .querySelectorAll(".message[data-remetente-id]")
    .forEach((mensagem) => {
      const foiEnviada =
        Number(mensagem.dataset.remetenteId) === idUsuarioLogado;
      mensagem.classList.toggle("message-sent", foiEnviada);
      mensagem.classList.toggle("message-received", !foiEnviada);
    });
}

function formatarHorario(dataHora) {
  // formata a data e hora para exibição
  const data = new Date(dataHora);
  if (Number.isNaN(data.getTime())) {
    return "--:--";
  }

  return new Intl.DateTimeFormat("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
  }).format(data);
}

function obterIniciais(nome) {
  // aplica as iniciais para o avatar
  return nome
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((parte) => parte[0].toUpperCase())
    .join("");
}

function formatarCargo(cargo) {
  if (!cargo) {
    return "Usuário";
  }

  return cargo.charAt(0).toUpperCase() + cargo.slice(1);
}

async function lerRespostaJson(resposta, contexto) {
  const tipoConteudo = resposta.headers.get("content-type") || "";
  if (!resposta.ok) {
    throw new Error(`${contexto} (${resposta.status}).`);
  }
  if (!tipoConteudo.includes("application/json")) {
    throw new Error(`${contexto}: o servidor não retornou JSON.`);
  }
  return resposta.json();
}

async function atualizarReferenciaDaDuvida(duvida, idMensagemResposta) {
  const respostaDuvida = await fetch(
    `${API_URL}/duvidas/${encodeURIComponent(duvida.id)}`,
    {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id_mensagem_resposta: idMensagemResposta ?? null,
      }),
    },
  );
  await lerRespostaJson(respostaDuvida, "Falha ao atualizar vínculo da dúvida");

  const respostaMensagem = await fetch(
    `${API_URL}/mensagens/${encodeURIComponent(duvida.id_mensagem_origem)}`,
    {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ respondido: idMensagemResposta != null }),
    },
  );
  await lerRespostaJson(
    respostaMensagem,
    "Falha ao atualizar estado da mensagem de dúvida",
  );
  duvida.id_mensagem_resposta = idMensagemResposta ?? null;
}

async function carregarInformacoesConversa() {
  if (destinatarioAtual == null || !chatAtual) {
    return;
  }

  const contato = await lerRespostaJson(
    await fetch(`${API_URL}/usuarios/${encodeURIComponent(destinatarioAtual)}`),
    "Falha ao carregar contato",
  );

  const nome = contato.nome || "Seu contato";
  const cargo = formatarCargo(contato.cargo);
  const iniciais = obterIniciais(nome);
  let nomeDisciplina = "Sem disciplina vinculada";
  let agenda = "";
  let detalhesAgenda =
    "Quando houver uma monitoria agendada, os detalhes aparecerão aqui.";

  if (chatAtual.id_disciplina != null) {
    const parametros = new URLSearchParams({
      id_disciplina: String(chatAtual.id_disciplina),
    });
    const [disciplina, registros, locais] = await Promise.all([
      lerRespostaJson(
        await fetch(
          `${API_URL}/disciplinas/${encodeURIComponent(chatAtual.id_disciplina)}`,
        ),
        "Falha ao carregar disciplina",
      ),
      lerRespostaJson(
        await fetch(`${API_URL}/monitores?${parametros}`),
        "Falha ao carregar monitores da disciplina",
      ),
      lerRespostaJson(
        await fetch(`${API_URL}/locais`),
        "Falha ao carregar locais",
      ),
    ]);
    const registro = registros.find(
      (item) => String(item.id_monitor) === String(destinatarioAtual),
    );
    const monitoria = registro?.monitorias?.dias?.[0];
    nomeDisciplina = disciplina.nome || disciplina.alias || nomeDisciplina;
    if (monitoria) {
      agenda = `${monitoria.dia || "Horário"} ${monitoria.data || ""} ${monitoria.hora_inicio || ""}${
        monitoria.duracao ? ` · ${monitoria.duracao}h` : ""
      }`.trim();
      const campus = locais
        .map((item) => item.campus)
        .find(
          (item) => String(item?.id_campus) === String(monitoria.local?.id_campus),
        );
      const predio = campus?.predios?.find(
        (item) => String(item.id_predio) === String(monitoria.local?.id_predio),
      );
      detalhesAgenda = [
        predio?.nome_predio || "",
        monitoria.local?.andar != null
          ? `${monitoria.local.andar}º andar`
          : "",
        monitoria.local?.sala != null
          ? `Sala ${monitoria.local.sala}`
          : "",
      ]
        .filter(Boolean)
        .join(", ") || "Local não informado";
    }
  }

  document.querySelector(".chat-title h1").textContent = nome;
  document.querySelector(".chat-title p").textContent = cargo;
  document.querySelector(".chat-avatar").textContent = iniciais;
  document.querySelector(".chat-status").textContent = "conversa ativa";
  document.querySelector(".usrinfo h2").textContent = nome;
  document.querySelector(".usrinfo p").textContent = cargo;
  document.querySelector(".usrimg").textContent = iniciais;
  document.querySelector(".contact-copy p:nth-child(1) span").textContent =
    contato.email || "Não compartilhado";
  document.querySelector(".contact-copy p:nth-child(2) span").textContent =
    contato.telefone || "Não compartilhado";
  document.querySelector(".next-class-value").textContent =
    agenda
      ? `${nomeDisciplina} · ${agenda}`
      : "Ainda não há uma monitoria agendada.";
  document.querySelector(".next-class-meta").textContent = detalhesAgenda;
}

function toggle(elemento) {
  // toggle element para o i de informações do chat e mostrar mais/menos das mensagens
  if (!elemento) {
    return;
  }

  elemento.open = !elemento.open; //abre o elemento se estiver fechado e fecha se estiver aberto
}

function abrirPopup(popup) {
  //exibição do popup
  if (!popup) {
    return;
  }

  popup.style.display = "flex";
  popup.setAttribute("aria-hidden", "false");
}

function fecharPopup(popup) {
  //fechamento do popup
  if (!popup) {
    return;
  }

  popup.style.display = "none";
  popup.setAttribute("aria-hidden", "true");
}

function fecharMenuMensagem(mensagem) {
  if (!mensagem) {
    return;
  }

  const botao = mensagem.querySelector(".message-menu-button");
  const menu = mensagem.querySelector(".message-menu");
  mensagem.classList.remove("message-menu-open");
  botao?.setAttribute("aria-expanded", "false");
  menu?.classList.remove("show");

  if (menuMensagemAberto === mensagem) {
    menuMensagemAberto = null;
  }
}

function alternarMenuMensagem(mensagem) {
  if (menuMensagemAberto && menuMensagemAberto !== mensagem) {
    fecharMenuMensagem(menuMensagemAberto);
  }

  if (menuMensagemAberto === mensagem) {
    fecharMenuMensagem(mensagem);
    return;
  }

  const botao = mensagem.querySelector(".message-menu-button");
  const menu = mensagem.querySelector(".message-menu");
  mensagem.classList.add("message-menu-open");
  botao?.setAttribute("aria-expanded", "true");
  menu?.classList.add("show");
  menuMensagemAberto = mensagem;
}

function mensagemPodeSerAlterada(mensagem) {
  const enviadaEm = Date.parse(mensagem?.dataset.dataHora || "");
  return (
    mensagem?.dataset.status !== "Apagada" &&
    !Number.isNaN(enviadaEm) &&
    Date.now() - enviadaEm <= LIMITE_EXCLUSAO_MENSAGEM
  );
}

function cancelarResposta() {
  mensagemEmResposta = null;
  const compositor = document.querySelector("[data-reply-composer]");
  compositor?.setAttribute("hidden", "");
}

async function iniciarResposta(mensagem, opcoes = {}) {
  if (mensagem?.dataset.status === "Apagada" || !mensagem?.dataset.mensagemId) {
    console.error("A mensagem apagada não pode ser respondida.");
    return;
  }

  const idRemetente = Number(mensagem.dataset.remetenteId);
  if (!Number.isInteger(idRemetente) || idRemetente < 0) {
    console.error("Não foi possível identificar o remetente da mensagem.");
    return;
  }

  try {
    let nome = nomesUsuarios.get(idRemetente);
    if (!nome) {
      const resposta = await fetch(`${API_URL}/usuarios/${idRemetente}`);
      const usuario = await lerRespostaJson(
        resposta,
        "Falha ao carregar remetente",
      );
      nome = usuario.nome || "Usuário";
      nomesUsuarios.set(idRemetente, nome);
    }

    mensagemEmResposta = {
      id: mensagem.dataset.mensagemId,
      idDuvida: opcoes.idDuvida || null,
      nome,
      texto:
        mensagem.dataset.textoOriginal ||
        mensagem.querySelector(".message-bubble p")?.textContent ||
        "",
    };
    const compositor = document.querySelector("[data-reply-composer]");
    const remetente = compositor?.querySelector("[data-reply-sender]");
    const texto = compositor?.querySelector("[data-reply-text]");
    if (!compositor || !remetente || !texto) {
      return;
    }
    remetente.textContent = nome;
    texto.textContent = mensagemEmResposta.texto;
    compositor.removeAttribute("hidden");
    campoMensagem.focus();
  } catch (erro) {
    console.error("Erro ao iniciar resposta:", erro);
  }
}

function criarCardResposta(dados) {
  const eResposta = dados.resposta_de && dados.tag !== "resposta";
  if (!eResposta || !dados.resposta_texto) {
    return null;
  }

  const card = document.createElement("div");
  card.className = "message-reply-card";
  const remetente = document.createElement("strong");
  remetente.textContent = dados.resposta_nome || "Usuário";
  const texto = document.createElement("p");
  texto.textContent = dados.resposta_texto;
  card.append(remetente, texto);
  return card;
}

function criarBotaoIcone(classe, icone, titulo) {
  const botao = document.createElement("button");
  botao.type = "button";
  botao.className = classe;
  botao.title = titulo;
  botao.setAttribute("aria-label", titulo);
  const elementoIcone = document.createElement("i");
  elementoIcone.className = `bi ${icone}`;
  botao.appendChild(elementoIcone);
  return botao;
}

function criarBadgeReferencia(mensagem, tituloPopup) {
  if (!possuiReferenciaValida(mensagem)) {
    return null;
  }
  const badge = document.createElement("a");
  badge.className = "badge rounded-pill text-bg-secondary faq-reference-badge";
  badge.href = mensagem.referencia_url;
  badge.target = "_blank";
  badge.rel = "noopener noreferrer";
  badge.textContent = mensagem.referencia_titulo;
  badge.title = mensagem.referencia_url;
  badge.setAttribute(
    "aria-label",
    `Abrir referência: ${mensagem.referencia_titulo}`,
  );
  return badge;
}

async function abrirPopupDuvida(duvida) {
  const idDuvida = duvida.id;
  const mensagemOrigem = mensagensAtuais.find(
    (mensagem) =>
      String(mensagem.id) === String(duvida.id_mensagem_origem),
  );
  const respostas = respostasAtuais.filter(
    (resposta) => String(resposta.id_duvida) === String(idDuvida),
  );
  if (!mensagemOrigem || mensagemOrigem.status === "Apagada") {
    console.error("A mensagem de origem desta dúvida não está disponível.");
    return;
  }
  const popup = document.createElement("div");
  popup.className = "faq-popup";
  popup.setAttribute("aria-hidden", "false");
  const caixa = document.createElement("div");
  caixa.className = "faq-popup-box";
  const fechar = criarBotaoIcone(
    "btn btn-sm btn-outline-secondary rounded-circle faq-close faq-icon-action",
    "bi-x-lg",
    "Fechar",
  );
  const topo = document.createElement("div");
  topo.className = "faq-popup-topbar";
  topo.appendChild(fechar);
  caixa.appendChild(topo);

  const identificador = document.createElement("span");
  identificador.className = "section-kicker";
  identificador.textContent = `dúvida ${idDuvida || ""}`;
  const tituloLinha = document.createElement("div");
  tituloLinha.className = "faq-popup-title-row";
  const titulo = document.createElement("h3");
  titulo.textContent = mensagemOrigem.titulo_duvida || "Dúvida";
  tituloLinha.append(titulo);
  respostas
    .map((resposta) => criarBadgeReferencia(resposta, "Referência da resposta"))
    .filter(Boolean)
    .forEach((badge) => tituloLinha.appendChild(badge));
  const texto = document.createElement("p");
  texto.className = "faq-popup-question";
  texto.textContent = duvida.texto;
  caixa.append(identificador, tituloLinha, texto);
  const remover = criarBotaoIcone(
    "btn btn-sm btn-outline-danger rounded-circle faq-remove-doubt faq-icon-action faq-inline-delete",
    "bi-trash3",
    "Remover dúvida",
  );
  remover.addEventListener("click", () => removerDuvida(duvida, popup));
  caixa.appendChild(remover);

  const separador = document.createElement("hr");
  separador.className = "faq-popup-divider";
  caixa.appendChild(separador);

  const respostasTitulo = document.createElement("span");
  respostasTitulo.className = "section-kicker";
  respostasTitulo.textContent = "respostas";
  caixa.appendChild(respostasTitulo);

  if (!respostas.length) {
    const vazio = document.createElement("p");
    vazio.className = "faq-popup-empty";
    vazio.textContent = "Ainda estamos aguardando uma resposta para esta dúvida.";
    caixa.appendChild(vazio);
  } else {
    const listaRespostas = document.createElement("div");
    listaRespostas.className = "faq-popup-answers";
    for (const resposta of respostas) {
      const mensagemResposta = mensagensAtuais.find(
        (mensagem) =>
          String(mensagem.id) === String(resposta.id_mensagem),
      );
      if (!mensagemResposta || mensagemResposta.status === "Apagada") continue;
      const respostaExibida = {
        ...mensagemResposta,
        ...resposta,
        id_mensagem: mensagemResposta.id,
        texto: resposta.texto_resposta || mensagemResposta.texto,
      };
      const cabecalhoResposta = document.createElement("div");
      cabecalhoResposta.className = "faq-popup-answer-head";
      const autor = document.createElement("strong");
      autor.textContent = await obterNomeUsuario(mensagemResposta.id_remetente);
      cabecalhoResposta.append(
        autor,
        criarAcaoReferencia(respostaExibida, `Referência de ${autor.textContent}`),
      );
      const respostaTexto = document.createElement("p");
      respostaTexto.textContent = respostaExibida.texto;
      const respostaCard = document.createElement("article");
      respostaCard.className = "faq-popup-answer";
      const controles = document.createElement("div");
      controles.className = "faq-popup-answer-actions";
      const editar = criarBotaoIcone(
        "btn btn-sm btn-outline-primary rounded-circle faq-inline-action faq-icon-action",
        "bi-pencil",
        "Editar resposta",
      );
      editar.disabled = !mensagemPodeSerAlteradaPorAutor(respostaExibida);
      editar.addEventListener("click", () =>
        editarRespostaNoPopup(respostaExibida, respostaCard),
      );
      const excluir = criarBotaoIcone(
        "btn btn-sm btn-outline-danger rounded-circle faq-inline-action faq-inline-delete faq-icon-action",
        "bi-x-lg",
        "Remover resposta",
      );
      excluir.addEventListener("click", () =>
        removerResposta(respostaExibida, popup),
      );
      controles.append(editar, excluir);
      respostaCard.append(cabecalhoResposta, respostaTexto, controles);
      listaRespostas.appendChild(respostaCard);
    }
    caixa.appendChild(listaRespostas);
  }

  popup.appendChild(caixa);
  popup.addEventListener("click", (evento) => {
    if (evento.target === popup || evento.target.closest(".faq-close")) {
      popup.remove();
    }
  });
  document.querySelector(".content")?.appendChild(popup);
}

function mensagemPodeSerAlteradaPorAutor(mensagem) {
  const autor = Number(mensagem.id_remetente) === obterIdUsuarioLogado();
  const data = Date.parse(mensagem.data_hora || "");
  return (
    autor &&
    !Number.isNaN(data) &&
    Date.now() - data <= LIMITE_EXCLUSAO_MENSAGEM
  );
}

function possuiReferenciaValida(mensagem) {
  return !!(
    mensagem.referencia_url &&
    mensagem.referencia_titulo &&
    /^https?:\/\//i.test(mensagem.referencia_url)
  );
}

async function abrirDuvidaPorId(idDuvida) {
  const duvida = duvidasAtuais.find(
    (item) => String(item.id) === String(idDuvida),
  );
  if (!duvida) {
    console.error("Dúvida vinculada não está disponível.");
    return;
  }
  await abrirPopupDuvida(duvida);
}

function criarAcaoReferencia(mensagem, tituloPopup) {
  const botao = document.createElement("button");
  botao.type = "button";
  botao.className = "btn btn-sm rounded-circle faq-reference-clip";
  botao.title = possuiReferenciaValida(mensagem)
    ? "Editar referência"
    : "Adicionar referência";
  botao.setAttribute("aria-label", botao.title);
  if (possuiReferenciaValida(mensagem)) {
    botao.classList.add("has-reference");
  }
  const icone = document.createElement("i");
  icone.className = "bi bi-paperclip";
  botao.appendChild(icone);
  botao.addEventListener("click", () =>
    abrirPopupReferencia(mensagem, tituloPopup),
  );
  return botao;
}

function abrirPopupReferencia(mensagem, tituloPopup) {
  const popup = document.createElement("div");
  popup.className = "faq-popup faq-reference-popup";
  const caixa = document.createElement("div");
  caixa.className = "faq-popup-box faq-reference-popup-box";
  const fechar = criarBotaoIcone(
    "btn btn-sm btn-outline-secondary rounded-circle faq-close faq-icon-action",
    "bi-x-lg",
    "Fechar",
  );
  const topo = document.createElement("div");
  topo.className = "faq-popup-topbar";
  topo.appendChild(fechar);
  caixa.appendChild(topo);
  const identificador = document.createElement("span");
  identificador.className = "section-kicker";
  identificador.textContent = "referência";
  const titulo = document.createElement("h3");
  titulo.textContent = tituloPopup || "Referência";
  const linkOuVazio = document.createElement(
    possuiReferenciaValida(mensagem) ? "a" : "p",
  );
  linkOuVazio.className = possuiReferenciaValida(mensagem)
    ? "faq-reference-link"
    : "faq-popup-empty";
  if (possuiReferenciaValida(mensagem)) {
    linkOuVazio.href = mensagem.referencia_url;
    linkOuVazio.target = "_blank";
    linkOuVazio.rel = "noopener noreferrer";
    linkOuVazio.textContent = mensagem.referencia_titulo;
    linkOuVazio.title = mensagem.referencia_url;
  } else {
    linkOuVazio.textContent = "Ainda não há materiais compartilhados.";
  }
  const url = document.createElement("input");
  url.className = "form-control form-control-sm";
  url.type = "url";
  url.placeholder = "https://referencia";
  url.value = mensagem.referencia_url || "";
  url.maxLength = 500;
  const tituloReferencia = document.createElement("input");
  tituloReferencia.className = "form-control form-control-sm";
  tituloReferencia.type = "text";
  tituloReferencia.placeholder = "Título da referência";
  tituloReferencia.value = mensagem.referencia_titulo || "";
  tituloReferencia.maxLength = 100;
  const acoes = document.createElement("div");
  acoes.className = "faq-reference-actions d-flex gap-2";
  const salvar = criarBotaoIcone(
    "btn btn-sm btn-primary rounded-circle faq-inline-action faq-icon-action",
    "bi-check-lg",
    "Salvar",
  );
  const remover = criarBotaoIcone(
    "btn btn-sm btn-outline-danger rounded-circle faq-inline-action faq-inline-delete faq-icon-action",
    "bi-trash3",
    "Remover referência",
  );
  remover.disabled = !possuiReferenciaValida(mensagem);
  salvar.addEventListener("click", async () => {
    const valorUrl = url.value.trim();
    const valorTitulo = tituloReferencia.value.trim();
    if (
      (valorUrl || valorTitulo) &&
      (!valorUrl || !valorTitulo || !/^https?:\/\//i.test(valorUrl))
    ) {
      console.error("Informe URL http/https e título juntos.");
      return;
    }
    salvar.disabled = true;
    try {
      const resposta = await fetch(
        `${API_URL}/respostas/${encodeURIComponent(mensagem.id)}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            referencia_url: valorUrl || null,
            referencia_titulo: valorTitulo || null,
          }),
        },
      );
      await lerRespostaJson(resposta, "Falha ao salvar referência");
      popup.remove();
      await carregarMensagens();
    } catch (erro) {
      console.error("Erro ao salvar referência:", erro);
      alert("Não conseguimos guardar o link desta resposta agora.");
    } finally {
      salvar.disabled = false;
    }
  });

  remover.addEventListener("click", async () => {
    remover.disabled = true;
    try {
      const resposta = await fetch(
        `${API_URL}/respostas/${encodeURIComponent(mensagem.id)}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            referencia_url: null,
            referencia_titulo: null,
          }),
        },
      );
      await lerRespostaJson(resposta, "Falha ao remover referência");
      popup.remove();
      await carregarMensagens();
    } catch (erro) {
      console.error("Erro ao remover referência:", erro);
      alert("Não conseguimos remover o link desta resposta agora.");
    } finally {
      remover.disabled = false;
    }
  });

  acoes.append(salvar, remover);
  caixa.append(
    identificador,
    titulo,
    linkOuVazio,
    url,
    tituloReferencia,
    acoes,
  );
  popup.appendChild(caixa);
  popup.addEventListener("click", (evento) => {
    if (evento.target === popup || evento.target.closest(".faq-close")) {
      popup.remove();
    }
  });
  document.querySelector(".content")?.appendChild(popup);
}

async function editarRespostaNoPopup(resposta, card) {
  if (!mensagemPodeSerAlteradaPorAutor(resposta)) {
    return;
  }
  const texto = card.querySelector("p");
  const campo = document.createElement("textarea");
  campo.value = resposta.texto;
  campo.rows = 3;
  const salvar = criarBotaoIcone(
    "faq-inline-action faq-icon-action",
    "bi-check-lg",
    "Salvar",
  );
  const cancelar = criarBotaoIcone(
    "faq-inline-action faq-icon-action",
    "bi-x-lg",
    "Cancelar",
  );
  const acoes = card.querySelector(".faq-popup-answer-actions");
  texto.replaceWith(campo);
  acoes.prepend(salvar, cancelar);
  salvar.addEventListener("click", async () => {
    const novoTexto = campo.value.trim();
    if (!novoTexto) return;
    salvar.disabled = true;
    try {
      const respostaApi = await fetch(
        `${API_URL}/mensagens/${encodeURIComponent(resposta.id_mensagem)}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ texto: novoTexto }),
        },
      );
      await lerRespostaJson(respostaApi, "Falha ao editar mensagem de resposta");
      const respostaNormalizada = await fetch(
        `${API_URL}/respostas/${encodeURIComponent(resposta.id)}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ texto_resposta: novoTexto }),
        },
      );
      await lerRespostaJson(
        respostaNormalizada,
        "Falha ao editar registro da resposta",
      );
      await carregarMensagens();
      document.querySelector(".faq-popup")?.remove();
    } catch (erro) {
      console.error("Erro ao editar resposta:", erro);
      alert("Não conseguimos atualizar sua resposta agora. Tente novamente.");
    } finally {
      salvar.disabled = false;
    }
  });
  cancelar.addEventListener("click", () => {
    campo.replaceWith(texto);
    salvar.remove();
    cancelar.remove();
  });
  campo.focus();
}

async function removerResposta(resposta, popup) {
  try {
    const respostaApi = await fetch(
      `${API_URL}/mensagens/${encodeURIComponent(resposta.id_mensagem)}`,
      {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tag: null, id_duvida: null }),
      },
    );
    await lerRespostaJson(respostaApi, "Falha ao desvincular mensagem");
    const exclusaoResposta = await fetch(
      `${API_URL}/respostas/${encodeURIComponent(resposta.id)}`,
      { method: "DELETE" },
    );
    await lerRespostaJson(exclusaoResposta, "Falha ao remover resposta");
    const demais = respostasAtuais.find(
      (item) =>
        String(item.id) !== String(resposta.id) &&
        String(item.id_duvida) === String(resposta.id_duvida) &&
        mensagensAtuais.some(
          (mensagem) =>
            String(mensagem.id) === String(item.id_mensagem) &&
            mensagem.status !== "Apagada",
        ),
    );
    const duvida = duvidasAtuais.find(
      (item) => String(item.id) === String(resposta.id_duvida),
    );
    if (!duvida) throw new Error("A dúvida da resposta não foi encontrada.");
    await atualizarReferenciaDaDuvida(duvida, demais?.id_mensagem ?? null);
    popup.remove();
    await carregarMensagens();
  } catch (erro) {
    console.error("Erro ao remover resposta:", erro);
    alert("Não conseguimos remover esta resposta agora. Tente novamente.");
  }
}

async function removerDuvida(duvida, popup) {
  try {
    const respostas = respostasAtuais.filter(
      (item) => String(item.id_duvida) === String(duvida.id),
    );
    for (const resposta of respostas) {
      const mensagemResposta = await fetch(
        `${API_URL}/mensagens/${encodeURIComponent(resposta.id_mensagem)}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ tag: null, id_duvida: null }),
        },
      );
      await lerRespostaJson(
        mensagemResposta,
        "Falha ao desvincular mensagem de resposta",
      );
      const exclusaoResposta = await fetch(
        `${API_URL}/respostas/${encodeURIComponent(resposta.id)}`,
        { method: "DELETE" },
      );
      await lerRespostaJson(exclusaoResposta, "Falha ao remover resposta");
    }
    const mensagemOrigem = await fetch(
      `${API_URL}/mensagens/${encodeURIComponent(duvida.id_mensagem_origem)}`,
      {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tag: null,
          id_duvida: null,
          titulo_duvida: null,
          respondido: false,
        }),
      },
    );
    await lerRespostaJson(mensagemOrigem, "Falha ao desvincular dúvida");
    const exclusaoDuvida = await fetch(
      `${API_URL}/duvidas/${encodeURIComponent(duvida.id)}`,
      { method: "DELETE" },
    );
    await lerRespostaJson(exclusaoDuvida, "Falha ao remover dúvida");
    popup.remove();
    await carregarMensagens();
  } catch (erro) {
    console.error("Erro ao remover dúvida:", erro);
    alert("Não conseguimos remover esta dúvida agora. Tente novamente.");
  }
}

function renderizarDuvidas(mensagens) {
  const lista = document.querySelector("[data-duvidas-list]");
  const contador = document.querySelector(".duvidas-count");
  if (!lista || !contador) {
    return;
  }

  const duvidas = duvidasAtuais.filter((duvida) => {
    const origem = mensagens.find(
      (mensagem) =>
        String(mensagem.id) === String(duvida.id_mensagem_origem),
    );
    return origem && origem.status !== "Apagada";
  });
  contador.textContent = String(duvidas.length).padStart(2, "0");
  lista.replaceChildren();
  if (!duvidas.length) {
    const vazio = document.createElement("p");
    vazio.className = "duvida-vazia";
    vazio.textContent =
      "Ainda não há dúvidas marcadas aqui. Você pode marcar uma em qualquer mensagem.";
    lista.appendChild(vazio);
    return;
  }

  duvidas.forEach((duvida) => {
    const origem = mensagens.find(
      (mensagem) =>
        String(mensagem.id) === String(duvida.id_mensagem_origem),
    );
    const item = document.createElement("button");
    item.type = "button";
    item.className = "faq-question";
    item.textContent = origem?.titulo_duvida || duvida.texto;
    item.dataset.duvidaId = String(duvida.id);
    const indicador = document.createElement("span");
    indicador.textContent = "+";
    item.appendChild(indicador);

    item.addEventListener("click", () => abrirPopupDuvida(duvida));
    lista.appendChild(item);
  });
}

async function obterNomeUsuario(idUsuario) {
  const id = Number(idUsuario);
  if (!Number.isInteger(id) || id < 0) {
    return "Usuário";
  }
  let nome = nomesUsuarios.get(id);
  if (nome) {
    return nome;
  }
  const resposta = await fetch(`${API_URL}/usuarios/${id}`);
  const usuario = await lerRespostaJson(
    resposta,
    "Falha ao carregar autor da dúvida",
  );
  nome = usuario.nome || "Usuário";
  nomesUsuarios.set(id, nome);
  return nome;
}

function atualizarModoEdicao(ativo) {
  const modal = document.querySelector(".message-edit-modal");
  if (!modal) {
    return;
  }
  if (!window.bootstrap?.Modal) {
    console.error("Bootstrap Modal não está disponível.");
    return;
  }
  const instancia = bootstrap.Modal.getOrCreateInstance(modal);
  ativo ? instancia.show() : instancia.hide();
}

function cancelarEdicao() {
  mensagemEmEdicao = null;
  atualizarModoEdicao(false);
}

function iniciarEdicao(mensagem) {
  if (!mensagemPodeSerAlterada(mensagem)) {
    return;
  }

  mensagemEmEdicao = mensagem;
  const texto = mensagem.querySelector(".message-bubble p")?.textContent || "";
  const textoAntigo = document.querySelector("[data-edit-old-text]");
  const campoEdicao = document.querySelector("[data-edit-input]");
  if (!textoAntigo || !campoEdicao) {
    return;
  }
  textoAntigo.textContent = texto;
  campoEdicao.value = texto;
  atualizarModoEdicao(true);
  campoEdicao.focus();
}

async function salvarEdicao() {
  const campoEdicao = document.querySelector("[data-edit-input]");
  const texto = campoEdicao?.value.trim() || "";
  const idMensagem = mensagemEmEdicao?.dataset.mensagemId;
  if (
    !texto ||
    idMensagem == null ||
    !mensagemPodeSerAlterada(mensagemEmEdicao)
  ) {
    console.error("A mensagem não pode mais ser editada.");
    return;
  }

  const botaoSalvar = document.querySelector("[data-edit-save]");
  botaoSalvar.disabled = true;
  try {
    const resposta = await fetch(
      `${API_URL}/mensagens/${encodeURIComponent(idMensagem)}`,
      {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ texto, status: "Editada" }),
      },
    );
    await lerRespostaJson(resposta, "Falha ao editar mensagem");
    const duvida = duvidasAtuais.find(
      (item) => String(item.id_mensagem_origem) === String(idMensagem),
    );
    if (duvida) {
      const respostaDuvida = await fetch(
        `${API_URL}/duvidas/${encodeURIComponent(duvida.id)}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ texto }),
        },
      );
      await lerRespostaJson(respostaDuvida, "Falha ao editar texto da dúvida");
    }
    const respostaNormalizada = respostasAtuais.find(
      (item) => String(item.id_mensagem) === String(idMensagem),
    );
    if (respostaNormalizada) {
      const respostaApi = await fetch(
        `${API_URL}/respostas/${encodeURIComponent(respostaNormalizada.id)}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ texto_resposta: texto }),
        },
      );
      await lerRespostaJson(respostaApi, "Falha ao editar texto da resposta");
    }
    mensagemEmEdicao = null;
    atualizarModoEdicao(false);
    campoMensagem.value = "";
    await carregarMensagens();
    campoMensagem.focus();
  } catch (erro) {
    console.error("Erro ao editar mensagem:", erro);
    alert("Não conseguimos atualizar sua mensagem agora. Tente novamente.");
  } finally {
    botaoSalvar.disabled = false;
  }
}

async function excluirMensagem(mensagem, controle) {
  const idMensagem = mensagem?.dataset.mensagemId;
  const podeExcluir = mensagemPodeSerAlterada(mensagem);
  if (idMensagem == null || !podeExcluir) {
    controle.disabled = true;
    console.error("A mensagem não pode mais ser excluída.");
    return;
  }

  controle.disabled = true;
  try {
    const resposta = await fetch(
      `${API_URL}/mensagens/${encodeURIComponent(idMensagem)}`,
      {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        texto: "Mensagem apagada",
        status: "Apagada",
        tag: null,
        id_duvida: null,
        titulo_duvida: null,
        resposta_de: null,
        respondido: false,
        referencia_url: null,
        referencia_titulo: null,
      }),
      },
    );
    await lerRespostaJson(resposta, "Falha ao apagar mensagem");
    const duvida = duvidasAtuais.find(
      (item) => String(item.id_mensagem_origem) === String(idMensagem),
    );
    const respostaNormalizada = respostasAtuais.find(
      (item) => String(item.id_mensagem) === String(idMensagem),
    );
    if (duvida) {
      const respostasDaDuvida = respostasAtuais.filter(
        (item) => String(item.id_duvida) === String(duvida.id),
      );
      for (const respostaDuvida of respostasDaDuvida) {
        const mensagemResposta = await fetch(
          `${API_URL}/mensagens/${encodeURIComponent(respostaDuvida.id_mensagem)}`,
          {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              tag: null,
              id_duvida: null,
              resposta_de: null,
            }),
          },
        );
        await lerRespostaJson(
          mensagemResposta,
          "Falha ao desvincular mensagem de resposta",
        );
        const exclusaoResposta = await fetch(
          `${API_URL}/respostas/${encodeURIComponent(respostaDuvida.id)}`,
          { method: "DELETE" },
        );
        await lerRespostaJson(
          exclusaoResposta,
          "Falha ao remover resposta da dúvida",
        );
      }
      const exclusaoDuvida = await fetch(
        `${API_URL}/duvidas/${encodeURIComponent(duvida.id)}`,
        { method: "DELETE" },
      );
      await lerRespostaJson(exclusaoDuvida, "Falha ao remover dúvida");
    } else if (respostaNormalizada) {
      const exclusaoResposta = await fetch(
        `${API_URL}/respostas/${encodeURIComponent(respostaNormalizada.id)}`,
        { method: "DELETE" },
      );
      await lerRespostaJson(exclusaoResposta, "Falha ao remover resposta");
      const respostaRestante = respostasAtuais.find(
        (item) =>
          String(item.id) !== String(respostaNormalizada.id) &&
          String(item.id_duvida) === String(respostaNormalizada.id_duvida) &&
          mensagensAtuais.some(
            (mensagem) =>
              String(mensagem.id) === String(item.id_mensagem) &&
              mensagem.status !== "Apagada",
          ),
      );
      const duvidaAtual = duvidasAtuais.find(
        (item) => String(item.id) === String(respostaNormalizada.id_duvida),
      );
      if (duvidaAtual) {
        await atualizarReferenciaDaDuvida(
          duvidaAtual,
          respostaRestante?.id_mensagem ?? null,
        );
      }
    }
    fecharMenuMensagem(mensagem);
    await carregarMensagens();
  } catch (erro) {
    console.error("Erro ao apagar mensagem:", erro);
    alert("Não conseguimos apagar esta mensagem agora. Tente novamente.");
    controle.disabled = false;
  }
}

function criarMenuMensagem(mensagem) {
  const opcoes = ["Responder", "Editar", "Dúvida", "Resposta", "Excluir"];
  const grupo = document.createElement("div");
  grupo.className = "message-menu-group dropdown";

  const botao = document.createElement("button");
  botao.type = "button";
  botao.className = "message-menu-button btn btn-sm";
  botao.setAttribute("aria-label", "Abrir opções da mensagem");
  botao.setAttribute("aria-expanded", "false");
  botao.setAttribute("aria-haspopup", "true");
  botao.innerHTML =
    '<span class="message-menu-indicator" aria-hidden="true"></span>';

  const menu = document.createElement("div");
  menu.className = "message-menu dropdown-menu";
  menu.setAttribute("role", "menu");
  const podeExcluir =
    mensagem.dataset.status !== "Apagada" &&
    (() => {
      const enviadaEm = Date.parse(mensagem.dataset.dataHora || "");
      return (
        !Number.isNaN(enviadaEm) &&
        Date.now() - enviadaEm <= LIMITE_EXCLUSAO_MENSAGEM
      );
    })();
  opcoes.forEach((opcao) => {
    const item = document.createElement("button");
    item.type = "button";
    item.className = "dropdown-item";
    item.setAttribute("role", "menuitem");
    item.textContent = opcao;
    if (opcao === "Responder") {
      const podeResponder = mensagem.dataset.status !== "Apagada";
      item.disabled = !podeResponder;
      item.setAttribute("aria-disabled", String(!podeResponder));
      if (!podeResponder) {
        item.title = "Mensagem apagada não pode receber resposta";
      }
      item.addEventListener("click", () => iniciarResposta(mensagem));
    }
    if (opcao === "Resposta") {
      const wrapper = document.createElement("div");
      wrapper.className = "message-reply-submenu-wrapper";
      const submenu = document.createElement("div");
      submenu.className = "message-reply-submenu";
      submenu.setAttribute("role", "menu");
      const duvidas = duvidasAtuais.filter((duvida) => {
        const origem = mensagensAtuais.find(
          (dados) =>
            String(dados.id) === String(duvida.id_mensagem_origem),
        );
        return origem && origem.status !== "Apagada";
      });
      if (!duvidas.length) {
        const vazio = document.createElement("span");
        vazio.className = "message-reply-submenu-empty";
        vazio.textContent = "Nenhuma dúvida por enquanto.";
        submenu.appendChild(vazio);
      } else {
        duvidas.forEach((duvida) => {
          const origem = mensagensAtuais.find(
            (dados) =>
              String(dados.id) === String(duvida.id_mensagem_origem),
          );
          const opcaoDuvida = document.createElement("button");
          opcaoDuvida.type = "button";
          opcaoDuvida.className = "dropdown-item";
          opcaoDuvida.setAttribute("role", "menuitem");
          opcaoDuvida.textContent = origem?.titulo_duvida || duvida.texto;
          opcaoDuvida.title = `Dúvida ${duvida.id}`;
          opcaoDuvida.addEventListener("click", () => {
            iniciarRespostaDuvida(mensagem, duvida);
            fecharMenuMensagem(mensagem);
          });
          submenu.appendChild(opcaoDuvida);
        });
      }
      item.classList.add("message-reply-submenu-toggle");
      item.setAttribute("aria-haspopup", "true");
      item.setAttribute("aria-expanded", "false");
      item.innerHTML = 'Resposta <span aria-hidden="true">›</span>';
      const abrirSubmenu = () => {
        submenu.classList.add("show");
        item.setAttribute("aria-expanded", "true");
      };
      const fecharSubmenu = () => {
        submenu.classList.remove("show");
        item.setAttribute("aria-expanded", "false");
      };
      wrapper.addEventListener("mouseenter", abrirSubmenu);
      wrapper.addEventListener("mouseleave", fecharSubmenu);
      item.addEventListener("click", (evento) => {
        evento.stopPropagation();
        if (window.matchMedia("(max-width: 960px)").matches) {
          submenu.classList.contains("show") ? fecharSubmenu() : abrirSubmenu();
        }
      });
      wrapper.append(item, submenu);
      menu.appendChild(wrapper);
      return;
    }
    if (opcao === "Excluir") {
      item.disabled = !podeExcluir;
      item.setAttribute("aria-disabled", String(!podeExcluir));
      if (!podeExcluir) {
        item.title =
          mensagem.dataset.status === "Apagada"
            ? "Mensagem já apagada"
            : "A exclusão só está disponível por 15 minutos";
      }
      item.addEventListener("click", () => excluirMensagem(mensagem, item));
    }
    if (opcao === "Editar") {
      const podeEditar = mensagemPodeSerAlterada(mensagem);
      item.disabled = !podeEditar;
      item.setAttribute("aria-disabled", String(!podeEditar));
      if (!podeEditar) {
        item.title =
          mensagem.dataset.status === "Apagada"
            ? "Mensagem apagada não pode ser editada"
            : "A edição só está disponível por 15 minutos";
      }
      item.addEventListener("click", () => iniciarEdicao(mensagem));
    }
    if (opcao === "Dúvida") {
      const podeMarcar = mensagem.dataset.status !== "Apagada";
      item.disabled = !podeMarcar;
      item.setAttribute("aria-disabled", String(!podeMarcar));
      if (!podeMarcar) {
        item.title = "Mensagem apagada não pode ser marcada como dúvida";
      }
      item.addEventListener("click", () => iniciarDuvida(mensagem));
    }
    menu.appendChild(item);
  });

  let hoverTimer = null;
  let toqueTimer = null;
  const telaPequena = () => window.matchMedia("(max-width: 960px)").matches;
  const cancelarTimers = () => {
    window.clearTimeout(hoverTimer);
    window.clearTimeout(toqueTimer);
    hoverTimer = null;
    toqueTimer = null;
  };

  const iniciarHoverMenu = () => {
    if (!telaPequena()) {
      window.clearTimeout(hoverTimer);
      hoverTimer = window.setTimeout(
        () => alternarMenuMensagem(mensagem),
        5000,
      );
    }
  };
  const encerrarHoverMenu = () => {
    window.clearTimeout(hoverTimer);
    hoverTimer = null;
  };
  mensagem.addEventListener("mouseenter", iniciarHoverMenu);
  mensagem.addEventListener("pointerenter", iniciarHoverMenu);
  mensagem.addEventListener("mouseleave", encerrarHoverMenu);
  mensagem.addEventListener("pointerleave", encerrarHoverMenu);
  mensagem.addEventListener("pointerdown", (evento) => {
    if (evento.pointerType === "touch" && telaPequena()) {
      toqueMenuCancelado = false;
      toqueTimer = window.setTimeout(() => {
        toqueMenuCancelado = true;
        alternarMenuMensagem(mensagem);
      }, 3000);
    }
  });
  mensagem.addEventListener("pointerup", cancelarTimers);
  mensagem.addEventListener("pointercancel", cancelarTimers);
  mensagem.addEventListener("click", (evento) => {
    if (evento.target.closest(".message-menu")) {
      return;
    }
    evento.stopPropagation();
    if (toqueMenuCancelado) {
      toqueMenuCancelado = false;
      return;
    }
    if (!telaPequena() || evento.detail === 0) {
      alternarMenuMensagem(mensagem);
    }
  });
  botao.addEventListener("click", (evento) => {
    evento.stopPropagation();
    if (toqueMenuCancelado) {
      toqueMenuCancelado = false;
      return;
    }
    if (telaPequena() && evento.detail !== 0) {
      return;
    }
    alternarMenuMensagem(mensagem);
  });
  menu.addEventListener("click", (evento) => evento.stopPropagation());
  grupo.append(botao, menu);
  return grupo;
}

function configurarToggleMensagem(mensagem) {
  const bolha = mensagem.querySelector(".message-bubble");
  const conteudo = bolha?.querySelector("p");
  if (!conteudo || conteudo.textContent.length <= LIMITE_MENSAGEM) {
    return;
  }

  const textoCompleto = conteudo.textContent;
  const textoResumido = `${textoCompleto.slice(0, LIMITE_MENSAGEM).trimEnd()}...`;
  const botaoToggle = document.createElement("button");

  conteudo.textContent = textoResumido;
  botaoToggle.className = "message-toggle";
  botaoToggle.type = "button";
  botaoToggle.textContent = "Mostrar mais";
  botaoToggle.setAttribute("aria-expanded", "false");

  botaoToggle.addEventListener("click", () => {
    const expandida = botaoToggle.getAttribute("aria-expanded") === "true";
    conteudo.textContent = expandida ? textoResumido : textoCompleto;
    botaoToggle.textContent = expandida ? "Mostrar mais" : "Mostrar menos";
    botaoToggle.setAttribute("aria-expanded", String(!expandida));
  });

  bolha.appendChild(botaoToggle);
}

function configurarMensagensLongas() {
  document.querySelectorAll(".message").forEach(configurarToggleMensagem);
}

function configurarToggleInformacoes() {
  const controle = document.querySelector(".info-toggle");
  const painel = document.getElementById("conversation-info");
  if (!controle || !painel) {
    return;
  }

  const sincronizarEstado = () => {
    const aberto = painel.open;
    controle.setAttribute("aria-expanded", String(aberto));
    controle.setAttribute(
      "aria-label",
      `${aberto ? "Ocultar" : "Mostrar"} informações da conversa`,
    );
  };

  controle.addEventListener("click", () => {
    painel.open = !painel.open;
    sincronizarEstado();
  });
  painel.addEventListener("toggle", sincronizarEstado);
  sincronizarEstado();
}

function criarMensagem(texto, dados = {}) {
  //criação de uma nova mensagem
  const mensagem = document.createElement("article");
  const idRemetente = Number(
    dados.id_remetente ?? obterIdUsuarioLogado() ?? 1,
  );
  const foiEnviada = idRemetente === obterIdUsuarioLogado();
  mensagem.className = `message ${foiEnviada ? "message-sent" : "message-received"}`;
  mensagem.dataset.remetenteId = String(idRemetente);
  if (dados.id !== undefined) {
    mensagem.dataset.mensagemId = String(dados.id);
  }
  mensagem.dataset.dataHora = dados.data_hora || "";
  mensagem.dataset.status = dados.status || "Enviada";
  mensagem.dataset.idDuvida = dados.id_duvida || "";
  mensagem.dataset.tituloDuvida = dados.titulo_duvida || "";
  mensagem.dataset.referenciaUrl = dados.referencia_url || "";
  mensagem.dataset.referenciaTitulo = dados.referencia_titulo || "";

  const bolha = document.createElement("div");
  bolha.className = "message-bubble";
  const cardResposta = criarCardResposta(dados);
  if (cardResposta) {
    bolha.appendChild(cardResposta);
  }

  const conteudo = document.createElement("p");
  if (dados.status === "Apagada") {
    conteudo.className = "message-deleted";
  }
  conteudo.textContent = texto;
  bolha.appendChild(conteudo);
  mensagem.dataset.textoOriginal = texto;

  const horario = document.createElement("time");
  horario.dateTime = dados.data_hora || new Date().toISOString();
  horario.textContent = formatarHorario(horario.dateTime);

  const metadados = document.createElement("div");
  metadados.className = "message-meta";
  const eDuvida =
    ["duvida", "duvidas"].includes(String(dados.tag).toLowerCase()) &&
    dados.status !== "Apagada";
  const eRespostaDuvida = dados.tag === "resposta" && dados.id_duvida;
  const foiRespondida =
    eDuvida &&
    respostasAtuais.some(
      (resposta) =>
        String(resposta.id_duvida) === String(dados.id_duvida) &&
        mensagensAtuais.some(
          (mensagem) =>
            String(mensagem.id) === String(resposta.id_mensagem) &&
            mensagem.status !== "Apagada",
        ),
    );
  if (eDuvida || eRespostaDuvida) {
    const indicador = document.createElement("button");
    indicador.type = "button";
    indicador.className = `message-topic-indicator ${eDuvida ? "message-question-indicator" : "message-answer-indicator"}`;
    indicador.classList.toggle("message-question-answered", foiRespondida);
    indicador.setAttribute(
      "aria-label",
      eDuvida ? "Dúvida" : "Dúvida respondida",
    );
    indicador.textContent = eDuvida ? "?" : "!";
    indicador.title = "Abrir dúvida e respostas";
    indicador.addEventListener("click", (evento) => {
      evento.stopPropagation();
      abrirDuvidaPorId(dados.id_duvida);
    });
    metadados.appendChild(indicador);
  }
  if (eDuvida) {
    const titulo = document.createElement("span");
    titulo.className = "message-topic-title";
    titulo.textContent =
      dados.titulo_duvida || `Dúvida ${dados.id_duvida || ""}`.trim();
    metadados.appendChild(titulo);
  }
  metadados.appendChild(horario);
  if (foiEnviada) {
    const status = document.createElement("span");
    status.className = "message-status";
    status.textContent = dados.status || "Enviada";
    metadados.appendChild(status);
  }

  mensagem.append(bolha, metadados);
  bolha.appendChild(criarMenuMensagem(mensagem));
  configurarToggleMensagem(mensagem);
  return mensagem;
}

async function enviarMensagem(evento) {
  // método para o envio de mensagens, que envia para o backend e atualiza a tela.
  evento.preventDefault();

  const texto = campoMensagem.value.trim();
  if (!texto) {
    campoMensagem.focus();
    return;
  }

  const idRemetente = obterIdUsuarioLogado();
  if (!chatAtual || destinatarioAtual == null || idRemetente == null) {
    console.error("Não foi possível identificar o chat ou o usuário logado.");
    return;
  }

  let mensagemSalva = null;
  let respostaCriada = null;
  try {
    const resposta = await fetch(`${API_URL}/mensagens`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id_chat: chatAtual.id,
        id_remetente: idRemetente,
        texto,
        tag: null,
        id_duvida: mensagemEmResposta?.idDuvida || null,
        resposta_de: mensagemEmResposta?.idDuvida
          ? null
          : mensagemEmResposta?.id || null,
        data_hora: new Date().toISOString(),
        status: "Enviada",
      }),
    });

    if (!resposta.ok) {
      throw new Error(`Falha ao salvar mensagem (${resposta.status}).`);
    }

    mensagemSalva = await lerRespostaJson(
      resposta,
      "Falha ao salvar mensagem",
    );
    if (mensagemEmResposta?.idDuvida) {
      const respostaNormalizada = await fetch(`${API_URL}/respostas`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id_duvida: mensagemEmResposta.idDuvida,
          id_mensagem: mensagemSalva.id,
          texto_resposta: texto,
        }),
      });
      respostaCriada = await lerRespostaJson(
        respostaNormalizada,
        "Falha ao salvar resposta vinculada",
      );
      const duvida = duvidasAtuais.find(
        (item) =>
          String(item.id) === String(mensagemEmResposta.idDuvida),
      );
      if (!duvida) throw new Error("A dúvida selecionada não foi encontrada.");
      await atualizarReferenciaDaDuvida(duvida, mensagemSalva.id);
    }
  } catch (erro) {
    const errosReversao = [];
    if (respostaCriada) {
      try {
        const exclusaoResposta = await fetch(
          `${API_URL}/respostas/${encodeURIComponent(respostaCriada.id)}`,
          { method: "DELETE" },
        );
        await lerRespostaJson(
          exclusaoResposta,
          "Falha ao reverter a resposta não vinculada",
        );
      } catch (erroReversao) {
        errosReversao.push(erroReversao);
      }
    }
    if (mensagemSalva) {
      try {
        const exclusaoMensagem = await fetch(
          `${API_URL}/mensagens/${encodeURIComponent(mensagemSalva.id)}`,
          { method: "DELETE" },
        );
        await lerRespostaJson(
          exclusaoMensagem,
          "Falha ao reverter a mensagem não vinculada",
        );
      } catch (erroReversao) {
        errosReversao.push(erroReversao);
      }
    }
    console.error("Erro ao salvar mensagem:", erro);
    alert("Não conseguimos salvar sua mensagem agora. Tente novamente.");
    const complemento =
      errosReversao.length > 0
        ? ` A reversão também falhou em ${errosReversao.length} operação(ões).`
        : "";
    alert(`Não conseguimos enviar sua mensagem agora.${complemento}`);
  }
  if (!mensagemSalva) return;
  campoMensagem.value = "";
  cancelarResposta();
  await carregarMensagens();
  campoMensagem.focus();
}

function chatsEntreUsuarios(chat, idUsuario1, idUsuario2) {
  const primeiro = Number(chat.id_usuario_1);
  const segundo = Number(chat.id_usuario_2);
  return (
    (primeiro === idUsuario1 && segundo === idUsuario2) ||
    (primeiro === idUsuario2 && segundo === idUsuario1)
  );
}

async function atualizarSeletorConversas(chats, idUsuarioLogado) {
  const seletor = document.querySelector("[data-chat-selector]");
  if (!seletor) return;

  conversasDisponiveis = chats.filter(
    (item) =>
      Number(item.id_usuario_1) === idUsuarioLogado ||
      Number(item.id_usuario_2) === idUsuarioLogado,
  );
  const assinatura = conversasDisponiveis
    .map((item) => `${item.id}:${item.id_usuario_1}:${item.id_usuario_2}`)
    .sort()
    .join("|");

  if (assinatura !== assinaturaConversas) {
    const opcoes = await Promise.all(
      conversasDisponiveis.map(async (conversa) => {
        const idContato =
          Number(conversa.id_usuario_1) === idUsuarioLogado
            ? Number(conversa.id_usuario_2)
            : Number(conversa.id_usuario_1);
        let nome = `Conversa ${conversa.id}`;
        try {
          nome = await obterNomeUsuario(idContato);
        } catch (erro) {
          console.error("Não foi possível carregar o nome da conversa:", erro);
        }

        const opcao = document.createElement("option");
        opcao.value = String(conversa.id);
        opcao.textContent = nome;
        return opcao;
      }),
    );

    if (opcoes.length === 0) {
      const opcaoVazia = document.createElement("option");
      opcaoVazia.value = "";
      opcaoVazia.textContent = "Você ainda não tem conversas";
      opcoes.push(opcaoVazia);
    }

    seletor.replaceChildren(...opcoes);
    seletor.disabled = conversasDisponiveis.length === 0;
    assinaturaConversas = assinatura;
  }

  if (chatAtual) {
    seletor.value = String(chatAtual.id);
  }
}

function definirEstadoNovoChat(texto) {
  const estado = document.querySelector("[data-new-chat-state]");
  if (estado) {
    estado.textContent = texto;
    estado.hidden = !texto;
  }
}

async function carregarUsuariosNovoChat() {
  const idUsuarioLogado = obterIdUsuarioLogado();
  if (idUsuarioLogado === null) return;

  document.querySelector("[data-new-chat-users]")?.replaceChildren();
  definirEstadoNovoChat("Carregando usuários…");
  try {
    const [respostaUsuarios, respostaChats] = await Promise.all([
      fetch(`${API_URL}/usuarios`),
      fetch(`${API_URL}/chats`),
    ]);
    const [usuarios, chats] = await Promise.all([
      lerRespostaJson(respostaUsuarios, "Falha ao carregar usuários"),
      lerRespostaJson(respostaChats, "Falha ao carregar chats"),
    ]);
    const idsComChat = new Set(
      chats
        .filter((item) => Number(item.id_usuario_1) === idUsuarioLogado)
        .map((item) => Number(item.id_usuario_2))
        .concat(
          chats
            .filter((item) => Number(item.id_usuario_2) === idUsuarioLogado)
            .map((item) => Number(item.id_usuario_1)),
        ),
    );
    const usuariosElegiveis = [
      ...new Map(
        usuarios
          .filter((usuario) => {
            const id = Number(usuario.id);
            return (
              Number.isInteger(id) &&
              id >= 0 &&
              id !== idUsuarioLogado &&
              !idsComChat.has(id)
            );
          })
          .map((usuario) => [Number(usuario.id), usuario]),
      ).values(),
    ];
    const lista = document.querySelector("[data-new-chat-users]");
    if (!lista) return;
    lista.replaceChildren();

    if (usuariosElegiveis.length === 0) {
      definirEstadoNovoChat(
        "Não há usuários disponíveis sem uma conversa existente.",
      );
      return;
    }
    definirEstadoNovoChat("");

    usuariosElegiveis
      .sort((a, b) =>
        String(a.nome || "").localeCompare(String(b.nome || ""), "pt-BR"),
      )
      .forEach((usuario) => {
        const botao = document.createElement("button");
        botao.className = "new-chat-user";
        botao.type = "button";
        botao.dataset.userId = String(usuario.id);
        const nome = document.createElement("strong");
        nome.textContent = usuario.nome || "Usuário";
        const cargo = document.createElement("span");
        cargo.textContent = formatarCargo(usuario.cargo);
        botao.append(nome, cargo);
        botao.addEventListener("click", () =>
          iniciarNovoChat(Number(usuario.id), botao),
        );
        lista.appendChild(botao);
      });
  } catch (erro) {
    console.error("Erro ao carregar usuários disponíveis:", erro);
    definirEstadoNovoChat(
      "Não conseguimos carregar os usuários. Feche e tente novamente.",
    );
  }
}

async function iniciarNovoChat(idDestinatario, botao) {
  const idUsuarioLogado = obterIdUsuarioLogado();
  if (
    idUsuarioLogado === null ||
    !Number.isInteger(idDestinatario) ||
    idDestinatario === idUsuarioLogado
  ) {
    return;
  }

  const botoes = document.querySelectorAll(".new-chat-user");
  botoes.forEach((item) => {
    item.disabled = true;
  });
  botao?.setAttribute("aria-busy", "true");
  definirEstadoNovoChat("Verificando conversa existente…");

  try {
    // Revalida antes de criar: a lista pode ter ficado aberta enquanto outro
    // usuário ou outra aba iniciava a conversa.
    const chatsAtuais = await lerRespostaJson(
      await fetch(`${API_URL}/chats`),
      "Falha ao verificar conversas existentes",
    );
    const conversaExistente = chatsAtuais.find((item) =>
      chatsEntreUsuarios(item, idUsuarioLogado, idDestinatario),
    );
    if (conversaExistente) {
      chatAtual = conversaExistente;
      assinaturaMensagens = "";
      bootstrap.Modal.getOrCreateInstance(
        document.querySelector("#new-chat-modal"),
      ).hide();
      await carregarMensagens();
      return;
    }

    definirEstadoNovoChat("Criando conversa…");
    const resposta = await fetch(`${API_URL}/chats`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id_usuario_1: idUsuarioLogado,
        id_usuario_2: idDestinatario,
      }),
    });
    const novoChat = await lerRespostaJson(resposta, "Falha ao criar chat");
    chatAtual = novoChat;
    destinatarioAtual = idDestinatario;
    perfilContatoCarregado = null;
    assinaturaMensagens = "";
    bootstrap.Modal.getOrCreateInstance(
      document.querySelector("#new-chat-modal"),
    ).hide();
    await carregarMensagens();
  } catch (erro) {
    console.error("Erro ao iniciar conversa:", erro);
    definirEstadoNovoChat(
      "Não conseguimos iniciar a conversa. Tente novamente.",
    );
    botoes.forEach((item) => {
      item.disabled = false;
    });
  } finally {
    botao?.removeAttribute("aria-busy");
  }
}

async function carregarMensagens() {
  // método para carregar as mensagens do backend e atualizar a tela.
  const idUsuarioLogado = obterIdUsuarioLogado();
  if (idUsuarioLogado === null) {
    console.error("Não foi possível identificar o usuário logado.");
    return;
  }

  try {
    const respostaChats = await fetch(`${API_URL}/chats`);
    const chats = await lerRespostaJson(
      respostaChats,
      "Falha ao carregar chats",
    );
    const chatSelecionado =
      chatAtual &&
      chats.find((item) => String(item.id) === String(chatAtual.id));
    chatAtual = chatSelecionado || chats.find(
      (item) =>
        Number(item.id_usuario_1) === idUsuarioLogado ||
        Number(item.id_usuario_2) === idUsuarioLogado,
    );
    await atualizarSeletorConversas(chats, idUsuarioLogado);

    if (!chatAtual) {
      assinaturaMensagens = "";
      chat.querySelectorAll(".message, .chat-state").forEach((item) =>
        item.remove(),
      );
      atualizarEstadoConversa(
        "Você ainda não tem conversas. Use “Novo chat” para iniciar uma.",
      );
      document.querySelector(".chat-status").textContent =
        "sem conversas";
      return;
    }

    destinatarioAtual =
      Number(chatAtual.id_usuario_1) === idUsuarioLogado
        ? Number(chatAtual.id_usuario_2)
        : Number(chatAtual.id_usuario_1);
    if (perfilContatoCarregado !== destinatarioAtual) {
      await carregarInformacoesConversa();
      perfilContatoCarregado = destinatarioAtual;
    }

    const [respostaMensagens, respostaDuvidas, respostaRespostas] =
      await Promise.all([
        fetch(
          `${API_URL}/mensagens?id_chat=${encodeURIComponent(chatAtual.id)}&_sort=data_hora&_order=asc`,
        ),
        fetch(
          `${API_URL}/duvidas?id_chat=${encodeURIComponent(chatAtual.id)}`,
        ),
        fetch(`${API_URL}/respostas`),
      ]);
    const mensagensOriginais = await lerRespostaJson(
      respostaMensagens,
      "Falha ao carregar mensagens",
    );
    duvidasAtuais = await lerRespostaJson(
      respostaDuvidas,
      "Falha ao carregar dúvidas",
    );
    const todasRespostas = await lerRespostaJson(
      respostaRespostas,
      "Falha ao carregar respostas",
    );
    const idsDuvidas = new Set(duvidasAtuais.map((duvida) => String(duvida.id)));
    respostasAtuais = todasRespostas.filter((resposta) =>
      idsDuvidas.has(String(resposta.id_duvida)),
    );
    const duvidasPorMensagem = new Map(
      duvidasAtuais.map((duvida) => [
        String(duvida.id_mensagem_origem),
        duvida,
      ]),
    );
    const respostasPorMensagem = new Map(
      respostasAtuais.map((resposta) => [
        String(resposta.id_mensagem),
        resposta,
      ]),
    );
    const mensagens = mensagensOriginais.map((mensagem) => {
      const duvida = duvidasPorMensagem.get(String(mensagem.id));
      const resposta = respostasPorMensagem.get(String(mensagem.id));
      return {
        ...mensagem,
        ...(duvida
          ? {
              tag: "duvidas",
              id_duvida: duvida.id,
            }
          : {}),
        ...(resposta
          ? {
              tag: "resposta",
              id_duvida: resposta.id_duvida,
              referencia_url: resposta.referencia_url,
              referencia_titulo: resposta.referencia_titulo,
            }
          : {}),
      };
    });
    const mensagensPorId = new Map(
      mensagens.map((mensagem) => [String(mensagem.id), mensagem]),
    );
    await Promise.all(
      mensagens.map(async (mensagem) => {
        const referencia = mensagem.resposta_de
          ? mensagensPorId.get(String(mensagem.resposta_de))
          : null;
        if (!referencia || mensagem.status === "Apagada") {
          return;
        }
        if (referencia.status === "Apagada") {
          console.error(
            `Mensagem referenciada não está disponível para resposta.`,
          );
          return;
        }
        mensagem.resposta_texto = referencia.texto;
        const idRemetente = Number(referencia.id_remetente);
        let nome = nomesUsuarios.get(idRemetente);
        if (!nome) {
          const respostaUsuario = await fetch(
            `${API_URL}/usuarios/${idRemetente}`,
          );
          const usuario = await lerRespostaJson(
            respostaUsuario,
            "Falha ao carregar remetente da resposta",
          );
          nome = usuario.nome || "Usuário";
          nomesUsuarios.set(idRemetente, nome);
        }
        mensagem.resposta_nome = nome;
      }),
    );
    mensagensAtuais = mensagens;
    renderizarDuvidas(mensagens);
    mensagens.sort((mensagemA, mensagemB) => {
      const dataA = Date.parse(mensagemA.data_hora);
      const dataB = Date.parse(mensagemB.data_hora);
      const dataInvalidaA = Number.isNaN(dataA);
      const dataInvalidaB = Number.isNaN(dataB);

      if (dataInvalidaA || dataInvalidaB) {
        if (dataInvalidaA !== dataInvalidaB) {
          return dataInvalidaA ? -1 : 1;
        }

        return Number(mensagemA.id) - Number(mensagemB.id);
      }

      return dataA - dataB;
    });
    const novaAssinatura = [
      "mensagens:" +
        mensagens
          .map(
            (mensagem) =>
              `${mensagem.id}:${mensagem.status}:${mensagem.texto}:${mensagem.tag}:${mensagem.id_duvida}:${mensagem.titulo_duvida}`,
          )
          .join("|"),
      "respostas:" +
        respostasAtuais
          .map(
            (resposta) =>
              `${resposta.id}:${resposta.texto_resposta}:${resposta.referencia_url}:${resposta.referencia_titulo}`,
          )
          .join("|"),
    ].join(";");
    if (novaAssinatura === assinaturaMensagens) {
      return;
    }

    assinaturaMensagens = novaAssinatura;
    chat
      .querySelectorAll(".message, .chat-state")
      .forEach((mensagem) => mensagem.remove());
    if (mensagens.length === 0) {
      atualizarEstadoConversa(
        "Sua conversa está pronta. Pode mandar a primeira mensagem.",
      );
    } else {
      mensagens.forEach((mensagem) =>
        chat.appendChild(criarMensagem(mensagem.texto, mensagem)),
      );
    }
    chat.scrollTop = chat.scrollHeight;
  } catch (erro) {
    console.error("Erro ao carregar mensagens:", erro);
    if (!assinaturaMensagens) {
      atualizarEstadoConversa(
        "Não conseguimos abrir a conversa agora. Atualize a página para tentar de novo.",
      );
    }
  }
}

function configurarPopups() {
  // configuração de popups para FAQ e informações do chat
  document.querySelectorAll(".faq-popup").forEach((popup) => {
    popup.setAttribute("aria-hidden", "true");

    popup.addEventListener("click", (evento) => {
      if (evento.target === popup) {
        const controle = popup.previousElementSibling?.previousElementSibling;
        if (controle?.matches(".faq-toggle")) {
          controle.checked = false;
        }

        fecharPopup(popup);
      }
    });
  });

  document.querySelectorAll(".faq-toggle").forEach((controle) => {
    controle.addEventListener("change", () => {
      const popup = controle.nextElementSibling?.nextElementSibling;
      if (controle.checked) {
        abrirPopup(popup);
      } else {
        fecharPopup(popup);
      }
    });
  });

  document.querySelectorAll(".faq-close").forEach((botao) => {
    botao.addEventListener("click", (evento) => {
      evento.preventDefault();
      const controle = document.getElementById(botao.htmlFor);
      if (controle) {
        controle.checked = false;
        fecharPopup(controle.nextElementSibling?.nextElementSibling);
      }
    });
  });
}

document.addEventListener("click", () =>
  fecharMenuMensagem(menuMensagemAberto),
);

document
  .querySelector("[data-new-chat-open]")
  ?.addEventListener("click", () => {
    const modal = document.querySelector("#new-chat-modal");
    if (!modal || !window.bootstrap?.Modal) return;
    bootstrap.Modal.getOrCreateInstance(modal).show();
  });
  document
    .querySelector("[data-chat-selector]")
    ?.addEventListener("change", async (evento) => {
      const conversa = conversasDisponiveis.find(
        (item) => String(item.id) === evento.currentTarget.value,
      );
      if (!conversa || String(conversa.id) === String(chatAtual?.id)) return;
      chatAtual = conversa;
      assinaturaMensagens = "";
      await carregarMensagens();
    });
document
  .querySelector("#new-chat-modal")
  ?.addEventListener("shown.bs.modal", carregarUsuariosNovoChat);
document.querySelectorAll("[data-new-chat-close]").forEach((botao) => {
  botao.addEventListener("click", () => {
    const modal = document.querySelector("#new-chat-modal");
    if (modal && window.bootstrap?.Modal) {
      bootstrap.Modal.getOrCreateInstance(modal).hide();
    }
  });
});

if (formularioChat && campoMensagem && chat) {
  // adiciona o evento de envio de mensagem ao formulário
  formularioChat.addEventListener("submit", enviarMensagem);
  document
    .querySelector("[data-edit-save]")
    ?.addEventListener("click", salvarEdicao);
  document.querySelectorAll("[data-edit-cancel]").forEach((botao) => {
    botao.addEventListener("click", cancelarEdicao);
  });
  document
    .querySelector("[data-reply-cancel]")
    ?.addEventListener("click", cancelarResposta);
  document
    .querySelector(".message-edit-modal")
    ?.addEventListener("hidden.bs.modal", () => {
      mensagemEmEdicao = null;
    });
  document
    .querySelector("[data-doubt-save]")
    ?.addEventListener("click", salvarDuvida);
  document.querySelectorAll("[data-doubt-cancel]").forEach((botao) => {
    botao.addEventListener("click", cancelarDuvida);
  });
  document
    .querySelector("[data-doubt-title]")
    ?.addEventListener("input", atualizarContadorTituloDuvida);
  document
    .querySelector(".doubt-modal")
    ?.addEventListener("hidden.bs.modal", () => {
      mensagemEmDuvida = null;
    });
  document
    .querySelector("[data-reply-modal-save]")
    ?.addEventListener("click", salvarRespostaDuvida);
  document.querySelectorAll("[data-reply-modal-cancel]").forEach((botao) => {
    botao.addEventListener("click", cancelarRespostaDuvida);
  });
  document
    .querySelector(".reply-modal")
    ?.addEventListener("hidden.bs.modal", () => {
      mensagemEmResposta = null;
    });
}

configurarPopups();
configurarMensagensLongas();
configurarToggleInformacoes();

aplicarPerspectiva();
carregarMensagens();
setInterval(carregarMensagens, 2000);
