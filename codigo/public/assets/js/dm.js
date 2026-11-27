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
let destinatarioAtual = null;
let mensagensAtuais = [];
let assinaturaMensagens = "";
let perfilContatoCarregado = null;
let menuMensagemAberto = null;
let toqueMenuCancelado = false;

function obterIdUsuarioLogado() {
  // obtem o id do usuário logado para alterar a perspectiva.
  try {
    const usuario = JSON.parse(sessionStorage.getItem("usuarioCorrente"));
    return Number(usuario?.id) || null;
  } catch {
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

  const texto = mensagem.dataset.textoOriginal || "";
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

  const idChat = chatAtual?.id;
  const idDuvida =
    mensagemEmDuvida.dataset.idDuvida || gerarIdDuvida(idChat, idMensagem);
  if (!idDuvida) {
    console.error("Não foi possível gerar o ID da dúvida.");
    return;
  }

  const botaoSalvar = document.querySelector("[data-doubt-save]");
  botaoSalvar.disabled = true;
  try {
    const resposta = await fetch(`${API_URL}/mensagens/${idMensagem}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...(eAutor ? { texto } : {}),
        tag: "duvidas",
        id_duvida: idDuvida,
        titulo_duvida: titulo,
      }),
    });
    await lerRespostaJson(resposta, "Falha ao marcar mensagem como dúvida");
    mensagemEmDuvida = null;
    atualizarModoDuvida(false);
    await carregarMensagens();
  } catch (erro) {
    console.error("Erro ao marcar mensagem como dúvida:", erro);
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
  const idDuvida = duvida.id_duvida || gerarIdDuvida(duvida.id_chat, duvida.id);
  if (!idDuvida) {
    console.error("Não foi possível identificar a dúvida.");
    return;
  }
  try {
    const nome = await obterNomeUsuario(duvida.id_remetente);
    mensagemEmResposta = {
      id: mensagem.dataset.mensagemId,
      idDuvida,
      nome,
      texto: mensagem.dataset.textoOriginal || "",
      classificarMensagem: true,
    };
    document.querySelector("[data-reply-doubt-title]").textContent =
      duvida.titulo_duvida || `Dúvida ${idDuvida}`;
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
  const idRemetente = obterIdUsuarioLogado();
  if (!texto || !mensagemEmResposta?.idDuvida || !mensagemEmResposta?.id) {
    console.error("Informe o texto da resposta e verifique o chat atual.");
    return;
  }
  const botao = document.querySelector("[data-reply-modal-save]");
  botao.disabled = true;
  try {
    const resposta = await fetch(
      `${API_URL}/mensagens/${mensagemEmResposta.id}`,
      {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          texto,
          tag: "resposta",
          id_duvida: mensagemEmResposta.idDuvida,
          resposta_de: null,
        }),
      },
    );
    await lerRespostaJson(
      resposta,
      "Falha ao classificar mensagem como resposta",
    );
    const duvida = mensagensAtuais.find(
      (mensagem) =>
        ["duvida", "duvidas"].includes(String(mensagem.tag).toLowerCase()) &&
        String(mensagem.id_duvida) === String(mensagemEmResposta.idDuvida),
    );
    if (duvida) {
      const estado = await fetch(`${API_URL}/mensagens/${duvida.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ respondido: true }),
      });
      await lerRespostaJson(estado, "Falha ao atualizar estado da dúvida");
    }
    cancelarRespostaDuvida();
    await carregarMensagens();
  } catch (erro) {
    console.error("Erro ao salvar resposta da dúvida:", erro);
  } finally {
    botao.disabled = false;
  }
}

function aplicarPerspectiva() {
  // altera a visão para usuário logado  (destinatário ou remetente)
  const idUsuarioLogado = obterIdUsuarioLogado();
  if (!idUsuarioLogado) {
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

function gerarIdDuvida(idChat, idMensagem) {
  if (idChat === undefined || idMensagem === undefined) {
    return null;
  }
  return `${idChat}1${idMensagem}`;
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

async function carregarInformacoesConversa() {
  if (!destinatarioAtual || !chatAtual) {
    return;
  }

  const [contato, monitoresRel, disciplinas] = await Promise.all([
    lerRespostaJson(
      await fetch(`${API_URL}/usuarios/${destinatarioAtual}`),
      "Falha ao carregar contato",
    ),
    lerRespostaJson(
      await fetch(
        `${API_URL}/monitores?id_disciplina=${chatAtual.id_disciplina}`,
      ),
      "Falha ao carregar monitorias",
    ),
    lerRespostaJson(
      await fetch(`${API_URL}/disciplinas`),
      "Falha ao carregar disciplinas",
    ),
  ]);

  const nome = contato.nome || "Usuário";
  const cargo = formatarCargo(contato.cargo);
  const iniciais = obterIniciais(nome);
  const idDisciplina = Number(chatAtual.id_disciplina);
  const disciplina = disciplinas.find(
    (item, indice) =>
      Number(item.id) === idDisciplina ||
      (!item.id && indice + 1 === idDisciplina),
  );
  const monitorRel = monitoresRel[0];
  const nomeDisciplina = disciplina?.nome || "Disciplina não informada";

  const diasMonitoria = monitorRel?.monitorias?.dias;
  const diaMonitoria = Array.isArray(diasMonitoria)
    ? diasMonitoria.find((dia) => !dia.concluido) || diasMonitoria[0]
    : null;

  const agenda = diaMonitoria
    ? `${diaMonitoria.dia || "Horário"} ${diaMonitoria.hora_inicio || ""}`.trim()
    : "Aula não agendada";
  const detalhesAgenda = diaMonitoria?.local
    ? `Sala ${diaMonitoria.local.sala || "não informada"} - prédio ${diaMonitoria.local.id_predio || "não informado"}`
    : `Chat ${chatAtual.id} sem monitoria vinculada`;

  document.querySelector(".chat-title h1").textContent = nome;
  document.querySelector(".chat-title p").textContent = cargo;
  document.querySelector(".chat-avatar").textContent = iniciais;
  document.querySelector(".chat-status").textContent = "conversa ativa";
  document.querySelector(".usrinfo h2").textContent = nome;
  document.querySelector(".usrinfo p").textContent = cargo;
  document.querySelector(".usrimg").textContent = iniciais;
  document.querySelector(".contact-copy p:nth-child(1) span").textContent =
    contato.email || "Não informado";
  document.querySelector(".contact-copy p:nth-child(2) span").textContent =
    contato.telefone || "Não informado";
  document.querySelector(".next-class-value").textContent =
    `${nomeDisciplina} - ${agenda}`;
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
  if (!idRemetente) {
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
  const idDuvida = duvida.id_duvida || gerarIdDuvida(duvida.id_chat, duvida.id);
  const respostas = mensagensAtuais.filter(
    (mensagem) =>
      mensagem.tag === "resposta" &&
      mensagem.id_duvida &&
      String(mensagem.id_duvida) === String(idDuvida) &&
      mensagem.status !== "Apagada",
  );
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
  titulo.textContent = duvida.titulo_duvida || "Dúvida";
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
    vazio.textContent = "A dúvida ainda não foi respondida.";
    caixa.appendChild(vazio);
  } else {
    const listaRespostas = document.createElement("div");
    listaRespostas.className = "faq-popup-answers";
    for (const resposta of respostas) {
      const cabecalhoResposta = document.createElement("div");
      cabecalhoResposta.className = "faq-popup-answer-head";
      const autor = document.createElement("strong");
      autor.textContent = await obterNomeUsuario(resposta.id_remetente);
      cabecalhoResposta.append(
        autor,
        criarAcaoReferencia(resposta, `Referência de ${autor.textContent}`),
      );
      const respostaTexto = document.createElement("p");
      respostaTexto.textContent = resposta.texto;
      const respostaCard = document.createElement("article");
      respostaCard.className = "faq-popup-answer";
      const controles = document.createElement("div");
      controles.className = "faq-popup-answer-actions";
      const editar = criarBotaoIcone(
        "btn btn-sm btn-outline-primary rounded-circle faq-inline-action faq-icon-action",
        "bi-pencil",
        "Editar resposta",
      );
      editar.disabled = !mensagemPodeSerAlteradaPorAutor(resposta);
      editar.addEventListener("click", () =>
        editarRespostaNoPopup(resposta, respostaCard),
      );
      const excluir = criarBotaoIcone(
        "btn btn-sm btn-outline-danger rounded-circle faq-inline-action faq-inline-delete faq-icon-action",
        "bi-x-lg",
        "Remover resposta",
      );
      excluir.addEventListener("click", () => removerResposta(resposta, popup));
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
  const duvida = mensagensAtuais.find(
    (mensagem) =>
      ["duvida", "duvidas"].includes(String(mensagem.tag).toLowerCase()) &&
      String(mensagem.id_duvida) === String(idDuvida) &&
      mensagem.status !== "Apagada",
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
    linkOuVazio.textContent = "Nenhuma referência cadastrada.";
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
    const resposta = await fetch(`${API_URL}/mensagens/${mensagem.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        referencia_url: valorUrl || null,
        referencia_titulo: valorTitulo || null,
      }),
    });
    await lerRespostaJson(resposta, "Falha ao salvar referência");
    popup.remove();
    await carregarMensagens();
  });

  remover.addEventListener("click", async () => {
    const resposta = await fetch(`${API_URL}/mensagens/${mensagem.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        referencia_url: null,
        referencia_titulo: null,
      }),
    });
    await lerRespostaJson(resposta, "Falha ao remover referência");
    popup.remove();
    await carregarMensagens();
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
    const respostaApi = await fetch(`${API_URL}/mensagens/${resposta.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ texto: novoTexto }),
    });
    await lerRespostaJson(respostaApi, "Falha ao editar resposta");
    await carregarMensagens();
    document.querySelector(".faq-popup")?.remove();
  });
  cancelar.addEventListener("click", () => {
    campo.replaceWith(texto);
    salvar.remove();
    cancelar.remove();
  });
  campo.focus();
}

async function removerResposta(resposta, popup) {
  const respostaApi = await fetch(`${API_URL}/mensagens/${resposta.id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ tag: null, id_duvida: null, resposta_de: null }),
  });
  await lerRespostaJson(respostaApi, "Falha ao remover resposta");
  const demais = mensagensAtuais.some(
    (mensagem) =>
      mensagem.id !== resposta.id &&
      mensagem.tag === "resposta" &&
      String(mensagem.id_duvida) === String(resposta.id_duvida) &&
      mensagem.status !== "Apagada",
  );
  const duvida = mensagensAtuais.find(
    (mensagem) =>
      String(mensagem.id_duvida) === String(resposta.id_duvida) &&
      ["duvida", "duvidas"].includes(String(mensagem.tag).toLowerCase()),
  );
  if (duvida) {
    const estado = await fetch(`${API_URL}/mensagens/${duvida.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ respondido: demais }),
    });
    await lerRespostaJson(estado, "Falha ao atualizar estado da dúvida");
  }
  popup.remove();
  await carregarMensagens();
}

async function removerDuvida(duvida, popup) {
  const resposta = await fetch(`${API_URL}/mensagens/${duvida.id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      tag: null,
      id_duvida: null,
      titulo_duvida: null,
      respondido: false,
    }),
  });
  await lerRespostaJson(resposta, "Falha ao remover dúvida");
  popup.remove();
  await carregarMensagens();
}

function renderizarDuvidas(mensagens) {
  const lista = document.querySelector("[data-duvidas-list]");
  const contador = document.querySelector(".duvidas-count");
  if (!lista || !contador) {
    return;
  }

  const duvidas = mensagens.filter(
    (mensagem) =>
      ["duvida", "duvidas"].includes(String(mensagem.tag).toLowerCase()) &&
      mensagem.status !== "Apagada",
  );
  contador.textContent = String(duvidas.length).padStart(2, "0");
  lista.replaceChildren();
  if (!duvidas.length) {
    const vazio = document.createElement("p");
    vazio.className = "duvida-vazia";
    vazio.textContent = "Sem dúvidas neste chat.";
    lista.appendChild(vazio);
    return;
  }

  duvidas.forEach((duvida) => {
    const idDuvida =
      duvida.id_duvida || gerarIdDuvida(duvida.id_chat, duvida.id);
    const item = document.createElement("button");
    item.type = "button";
    item.className = "faq-question";
    item.textContent = duvida.titulo_duvida || duvida.texto;
    item.dataset.duvidaId = idDuvida || "";
    const indicador = document.createElement("span");
    indicador.textContent = "+";
    item.appendChild(indicador);

    item.addEventListener("click", () => abrirPopupDuvida(duvida));
    lista.appendChild(item);
  });
}

async function obterNomeUsuario(idUsuario) {
  const id = Number(idUsuario);
  if (!id) {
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
  if (!texto || !idMensagem || !mensagemPodeSerAlterada(mensagemEmEdicao)) {
    console.error("A mensagem não pode mais ser editada.");
    return;
  }

  const botaoSalvar = document.querySelector("[data-edit-save]");
  botaoSalvar.disabled = true;
  try {
    const resposta = await fetch(`${API_URL}/mensagens/${idMensagem}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ texto, status: "Editada" }),
    });
    await lerRespostaJson(resposta, "Falha ao editar mensagem");
    mensagemEmEdicao = null;
    atualizarModoEdicao(false);
    campoMensagem.value = "";
    await carregarMensagens();
    campoMensagem.focus();
  } catch (erro) {
    console.error("Erro ao editar mensagem:", erro);
  } finally {
    botaoSalvar.disabled = false;
  }
}

async function excluirMensagem(mensagem, controle) {
  const idMensagem = mensagem?.dataset.mensagemId;
  const podeExcluir = mensagemPodeSerAlterada(mensagem);
  if (!idMensagem || !podeExcluir) {
    controle.disabled = true;
    console.error("A mensagem não pode mais ser excluída.");
    return;
  }

  controle.disabled = true;
  try {
    const resposta = await fetch(`${API_URL}/mensagens/${idMensagem}`, {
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
    });
    await lerRespostaJson(resposta, "Falha ao apagar mensagem");
    fecharMenuMensagem(mensagem);
    await carregarMensagens();
  } catch (erro) {
    console.error("Erro ao apagar mensagem:", erro);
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
      const duvidas = mensagensAtuais.filter(
        (dados) =>
          ["duvida", "duvidas"].includes(String(dados.tag).toLowerCase()) &&
          dados.status !== "Apagada",
      );
      if (!duvidas.length) {
        const vazio = document.createElement("span");
        vazio.className = "message-reply-submenu-empty";
        vazio.textContent = "Sem dúvidas neste chat";
        submenu.appendChild(vazio);
      } else {
        duvidas.forEach((duvida) => {
          const idDuvida =
            duvida.id_duvida || gerarIdDuvida(duvida.id_chat, duvida.id);
          const opcaoDuvida = document.createElement("button");
          opcaoDuvida.type = "button";
          opcaoDuvida.className = "dropdown-item";
          opcaoDuvida.setAttribute("role", "menuitem");
          opcaoDuvida.textContent = duvida.titulo_duvida || duvida.texto;
          opcaoDuvida.title = `Dúvida ${idDuvida}`;
          opcaoDuvida.addEventListener("click", () => {
            iniciarRespostaDuvida(mensagem, {
              ...duvida,
              id_duvida: idDuvida,
            });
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
  const idRemetente = Number(dados.id_remetente || obterIdUsuarioLogado() || 1);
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
    mensagensAtuais.some(
      (mensagem) =>
        mensagem.tag === "resposta" &&
        String(mensagem.id_duvida) === String(dados.id_duvida) &&
        mensagem.status !== "Apagada",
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
  if (!chatAtual || !destinatarioAtual || !idRemetente) {
    console.error("Não foi possível identificar o chat ou o usuário logado.");
    return;
  }

  try {
    const resposta = await fetch(`${API_URL}/mensagens`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id_chat: chatAtual.id,
        id_remetente: idRemetente,
        id_destinatario: destinatarioAtual,
        texto,
        tag: mensagemEmResposta?.idDuvida ? "resposta" : null,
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

    const mensagemSalva = await lerRespostaJson(
      resposta,
      "Falha ao salvar mensagem",
    );
    if (mensagemEmResposta) {
      mensagemSalva.resposta_texto = mensagemEmResposta.texto;
      mensagemSalva.resposta_nome = mensagemEmResposta.nome;
    }
    chat.appendChild(criarMensagem(texto, mensagemSalva));
    campoMensagem.value = "";
    cancelarResposta();
    chat.scrollTop = chat.scrollHeight;
    campoMensagem.focus();
  } catch (erro) {
    console.error("Erro ao salvar mensagem:", erro);
  }
}

async function carregarMensagens() {
  // método para carregar as mensagens do backend e atualizar a tela.
  const idUsuarioLogado = obterIdUsuarioLogado();
  if (!idUsuarioLogado) {
    console.error("Não foi possível identificar o usuário logado.");
    return;
  }

  try {
    const respostaChats = await fetch(`${API_URL}/chats`);
    const chats = await lerRespostaJson(
      respostaChats,
      "Falha ao carregar chats",
    );
    chatAtual = chats.find(
      (item) =>
        Number(item.id_usuario_1) === idUsuarioLogado ||
        Number(item.id_usuario_2) === idUsuarioLogado,
    );

    if (!chatAtual) {
      throw new Error("Nenhum chat encontrado para o usuário logado.");
    }

    destinatarioAtual =
      Number(chatAtual.id_usuario_1) === idUsuarioLogado
        ? Number(chatAtual.id_usuario_2)
        : Number(chatAtual.id_usuario_1);
    if (perfilContatoCarregado !== destinatarioAtual) {
      await carregarInformacoesConversa();
      perfilContatoCarregado = destinatarioAtual;
    }

    const respostaMensagens = await fetch(
      `${API_URL}/mensagens?id_chat=${chatAtual.id}&_sort=data_hora&_order=asc`,
    );
    const mensagens = await lerRespostaJson(
      respostaMensagens,
      "Falha ao carregar mensagens",
    );
    renderizarDuvidas(mensagens);
    const mensagensPorId = new Map(
      mensagens.map((mensagem) => [String(mensagem.id), mensagem]),
    );
    const duvidasPorId = new Map(
      mensagens
        .filter((mensagem) => mensagem.id_duvida)
        .map((mensagem) => [String(mensagem.id_duvida), mensagem]),
    );
    await Promise.all(
      mensagens.map(async (mensagem) => {
        const referencia = mensagem.resposta_de
          ? mensagensPorId.get(String(mensagem.resposta_de))
          : mensagem.tag === "resposta"
            ? duvidasPorId.get(String(mensagem.id_duvida))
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
    const novaAssinatura = mensagens
      .map(
        (mensagem) =>
          `${mensagem.id}:${mensagem.status}:${mensagem.texto}:${mensagem.tag}:${mensagem.id_duvida}:${mensagem.titulo_duvida}`,
      )
      .join("|");
    if (novaAssinatura === assinaturaMensagens) {
      return;
    }

    assinaturaMensagens = novaAssinatura;
    chat.querySelectorAll(".message").forEach((mensagem) => mensagem.remove());
    mensagens.forEach((mensagem) =>
      chat.appendChild(criarMensagem(mensagem.texto, mensagem)),
    );
    chat.scrollTop = chat.scrollHeight;
  } catch (erro) {
    console.error("Erro ao carregar mensagens:", erro);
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
