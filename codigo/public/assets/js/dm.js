const chat = document.querySelector(".chat");
const formularioChat = document.querySelector(".chatinput");
const campoMensagem = document.querySelector("#message");
const LIMITE_MENSAGEM = 400; // define limite de caracteres para mensagens longas. quantidade > limite mostra botão "mostrar mais" para expandir a mensagem.
const LIMITE_EXCLUSAO_MENSAGEM = 15 * 60 * 1000;
const API_URL =
  window.location.port === "3000" ? "" : "https://mentora-a3zu.onrender.com";
let mensagemEmEdicao = null;
let mensagemEmResposta = null;
let duvidaEmEdicao = null;
let respostaEmEdicao = null;
let idMensagemDaDuvida = null;
const nomesUsuarios = new Map();
let chatAtual = null;
let conversasDisponiveis = [];
let assinaturaConversas = "";
let destinatarioAtual = null;
let duvidasAtuais = [];
let respostasAtuais = [];
let assinaturaMensagens = "";
let assinaturaDuvidas = "";
let perfilContatoCarregado = null;
let monitoriasDoBloco = [];
let usuarioDoBloco = null;
let locaisDoBloco = [];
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

function reiniciarAssinaturas() {
  assinaturaMensagens = "";
  assinaturaDuvidas = "";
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
  duvidaEmEdicao = null;
  idMensagemDaDuvida = null;
  atualizarModoDuvida(false);
}

function usuarioEAutor(item) {
  return Number(item?.id_autor) === obterIdUsuarioLogado();
}

// Abre o formulário de dúvida. Com `duvida`, edita o registro existente;
// `textoInicial` apenas pré-preenche o campo (cópia) e não cria vínculo.
function iniciarDuvida({ duvida = null, textoInicial = "", idMensagem = null } = {}) {
  const campoTexto = document.querySelector("[data-doubt-message]");
  const campoTitulo = document.querySelector("[data-doubt-title]");
  if (!campoTexto || !campoTitulo || !chatAtual) {
    return;
  }

  duvidaEmEdicao = duvida;
  idMensagemDaDuvida = idMensagem; // pra mensagem ganhar o "?"
  campoTexto.value = duvida ? duvida.texto : textoInicial;
  campoTitulo.value = (duvida?.titulo || "").slice(
    0,
    window.Duvidas.LIMITE_TITULO,
  );
  document.querySelector("[data-doubt-heading]").textContent = duvida
    ? "Editar dúvida"
    : "Nova dúvida";
  document.querySelector("[data-doubt-save]").textContent = duvida
    ? "Salvar dúvida"
    : "Criar dúvida";
  atualizarContadorTituloDuvida();
  atualizarModoDuvida(true);
  campoTitulo.focus();
}

async function salvarDuvida() {
  const campoTitulo = document.querySelector("[data-doubt-title]");
  const campoTexto = document.querySelector("[data-doubt-message]");
  const existente = duvidaEmEdicao;
  if (existente && !usuarioEAutor(existente)) {
    return;
  }

  let corpo;
  try {
    const dados = { titulo: campoTitulo?.value, texto: campoTexto?.value };
    corpo = existente
      ? window.Duvidas.montarEdicaoDuvida(dados)
      : window.Duvidas.montarDuvida({
          ...dados,
          id_chat: chatAtual?.id,
          id_autor: obterIdUsuarioLogado(),
        });
    // dúvida criada a partir de uma mensagem guarda qual foi
    if (!existente && idMensagemDaDuvida !== null) {
      corpo.id_mensagem = Number(idMensagemDaDuvida);
    }
  } catch (erro) {
    alert(erro.message);
    campoTitulo?.focus();
    return;
  }

  const botaoSalvar = document.querySelector("[data-doubt-save]");
  botaoSalvar.disabled = true;
  try {
    const resposta = await fetch(
      existente
        ? `${API_URL}/duvidas/${encodeURIComponent(existente.id)}`
        : `${API_URL}/duvidas`,
      {
        method: existente ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(corpo),
      },
    );
    const duvidaSalva = await lerRespostaJson(
      resposta,
      existente ? "Falha ao atualizar dúvida" : "Falha ao criar dúvida",
    );
    duvidaEmEdicao = null;
    idMensagemDaDuvida = null;
    atualizarModoDuvida(false);
    await carregarMensagens();
    if (existente) {
      await abrirDuvidaPorId(duvidaSalva.id);
    }
  } catch (erro) {
    console.error("Erro ao salvar dúvida:", erro);
    alert("Não conseguimos salvar sua dúvida agora. Tente novamente.");
  } finally {
    botaoSalvar.disabled = false;
  }
}

function cancelarRespostaDuvida() {
  respostaEmEdicao = null;
  atualizarModoRespostaDuvida(false);
}

// Abre o formulário de resposta de uma dúvida. Com `resposta`, edita o
// registro existente; `textoInicial` apenas pré-preenche o campo.
function iniciarRespostaDuvida({ duvida, resposta = null, textoInicial = "", idMensagem = null }) {
  const campoResposta = document.querySelector("[data-reply-message]");
  if (!duvida || !campoResposta) {
    return;
  }

  respostaEmEdicao = { duvida, resposta, idMensagem }; // idMensagem: pra mensagem ganhar o "!"
  document.querySelector("[data-reply-doubt-title]").textContent =
    duvida.titulo;
  document.querySelector("[data-reply-doubt-text]").textContent = duvida.texto;
  campoResposta.value = resposta ? resposta.texto_resposta : textoInicial;
  document.querySelector("[data-reply-modal-save]").textContent = resposta
    ? "Salvar resposta"
    : "Enviar resposta";
  atualizarModoRespostaDuvida(true);
  campoResposta.focus();
}

async function salvarRespostaDuvida() {
  const alvo = respostaEmEdicao;
  if (!alvo || (alvo.resposta && !usuarioEAutor(alvo.resposta))) {
    return;
  }

  const texto = document.querySelector("[data-reply-message]")?.value;
  let corpo;
  try {
    corpo = alvo.resposta
      ? window.Duvidas.montarEdicaoResposta({ texto_resposta: texto })
      : window.Duvidas.montarResposta(
          {
            id_duvida: alvo.duvida.id,
            id_autor: obterIdUsuarioLogado(),
            texto_resposta: texto,
          },
          duvidasAtuais,
        );
    // resposta marcada a partir de uma mensagem guarda qual foi
    if (!alvo.resposta && alvo.idMensagem) {
      corpo.id_mensagem = Number(alvo.idMensagem);
    }
  } catch (erro) {
    alert(erro.message);
    return;
  }

  const botao = document.querySelector("[data-reply-modal-save]");
  botao.disabled = true;
  try {
    const resposta = await fetch(
      alvo.resposta
        ? `${API_URL}/respostas/${encodeURIComponent(alvo.resposta.id)}`
        : `${API_URL}/respostas`,
      {
        method: alvo.resposta ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(corpo),
      },
    );
    await lerRespostaJson(resposta, "Falha ao salvar resposta");
    cancelarRespostaDuvida();
    await carregarMensagens();
    await abrirDuvidaPorId(alvo.duvida.id);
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
    const [disciplina, horarios, ocorrencias, locais, usuarioLogado] = await Promise.all([
      lerRespostaJson(
        await fetch(
          `${API_URL}/disciplinas/${encodeURIComponent(chatAtual.id_disciplina)}`,
        ),
        "Falha ao carregar disciplina",
      ),
      lerRespostaJson(
        await fetch(`${API_URL}/monitorias?${parametros}`),
        "Falha ao carregar monitorias da disciplina",
      ),
      lerRespostaJson(
        await fetch(`${API_URL}/ocorrencias_monitorias`),
        "Falha ao carregar ocorrências de monitorias",
      ),
      lerRespostaJson(
        await fetch(`${API_URL}/locais`),
        "Falha ao carregar locais",
      ),
      window.MonitoriaEdicao.obterUsuarioAtual(),
    ]);
    // O monitor dono também recebe as já iniciadas e ainda não concluídas.
    const abertas = window.MonitoriaEdicao
      .listarOcorrencias(horarios, ocorrencias, usuarioLogado)
      .filter((item) => item.concluido !== true && item.concluido !== "true");
    const doContato = abertas.filter(
      (item) => String(item.id_monitor) === String(destinatarioAtual),
    );
    // Se o contato não é o monitor, o monitor logado vê (e edita) as suas.
    const proprias = abertas.filter((item) =>
      window.MonitoriaEdicao.podeEditar(usuarioLogado, item),
    );
    monitoriasDoBloco = doContato.length ? doContato : proprias;
    usuarioDoBloco = usuarioLogado;
    locaisDoBloco = locais;
    const monitoria = monitoriasDoBloco[0];
    nomeDisciplina = disciplina.nome || disciplina.alias || nomeDisciplina;
    if (monitoria) {
      const dataFormatada = monitoria.data
        ? new Date(`${monitoria.data}T00:00:00`).toLocaleDateString("pt-BR")
        : "Data a combinar";
      agenda = `${dataFormatada} ${monitoria.hora_inicio || ""}${
        monitoria.duracao ? ` · ${monitoria.duracao}h` : ""
      }`.trim();
      detalhesAgenda = window.MonitoriaEdicao.formatarLocal(monitoria.local, locais);
    }
  } else {
    monitoriasDoBloco = [];
  }

  document.querySelector(".chat-title h2").textContent = nome;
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
  renderizarEdicaoMonitorias();
}

// Tag, descrição e ações de edição/conclusão no bloco "Próxima monitoria".
// Só o monitor dono vê as ações; os demais veem apenas tag e descrição.
function renderizarEdicaoMonitorias() {
  const copia = document.querySelector(".next-class-copy");
  if (!copia) return;
  copia.querySelector(".monitoria-edicao__dm")?.remove();
  if (!monitoriasDoBloco.length) return;

  const bloco = document.createElement("div");
  bloco.className = "monitoria-edicao__dm";
  const extras = window.MonitoriaEdicao.criarDetalhes(monitoriasDoBloco[0]);
  if (extras) bloco.appendChild(extras);

  const contexto = {
    usuario: usuarioDoBloco,
    locais: locaisDoBloco,
    aoAtualizar: carregarInformacoesConversa,
  };
  for (const item of monitoriasDoBloco) {
    const acoes = window.MonitoriaEdicao.criarAcoes(item, contexto);
    if (!acoes) continue;
    const linha = document.createElement("div");
    linha.className = "monitoria-edicao__dm-item";
    const titulo = document.createElement("strong");
    titulo.textContent = `${new Date(`${item.data}T00:00:00`).toLocaleDateString("pt-BR", {
      weekday: "short",
      day: "2-digit",
      month: "2-digit",
    })} · ${window.MonitoriaEdicao.intervalo(item.hora_inicio, item.duracao)}`;
    linha.append(titulo, acoes);
    bloco.appendChild(linha);
  }
  if (bloco.childElementCount) copia.appendChild(bloco);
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

async function iniciarResposta(mensagem) {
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
  if (!dados.resposta_de || !dados.resposta_texto) {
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

function criarBadgeReferencia(resposta) {
  if (!window.Duvidas.referenciaValida(resposta)) {
    return null;
  }
  const badge = document.createElement("a");
  badge.className = "badge rounded-pill text-bg-secondary faq-reference-badge";
  badge.href = resposta.referencia_url;
  badge.target = "_blank";
  badge.rel = "noopener noreferrer";
  badge.textContent = resposta.referencia_titulo;
  badge.title = resposta.referencia_url;
  badge.setAttribute(
    "aria-label",
    `Abrir referência: ${resposta.referencia_titulo}`,
  );
  return badge;
}

function criarBotaoRotulo(classe, icone, rotulo) {
  const botao = document.createElement("button");
  botao.type = "button";
  botao.className = classe;
  const elementoIcone = document.createElement("i");
  elementoIcone.className = `bi ${icone}`;
  elementoIcone.setAttribute("aria-hidden", "true");
  botao.append(elementoIcone, ` ${rotulo}`);
  return botao;
}

function formatarDataHora(dataHora) {
  const data = new Date(dataHora);
  if (Number.isNaN(data.getTime())) {
    return "";
  }
  return new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
  }).format(data);
}

async function abrirPopupDuvida(duvida) {
  const respostas = window.Duvidas.respostasDaDuvida(
    respostasAtuais,
    duvida.id,
  ).sort((a, b) => Date.parse(a.data_hora) - Date.parse(b.data_hora));
  document
    .querySelectorAll(".faq-popup")
    .forEach((aberto) => aberto.remove());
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
  identificador.textContent = `dúvida ${duvida.id}`;
  const situacao = document.createElement("span");
  situacao.className = `badge rounded-pill ${respostas.length ? "text-bg-success" : "text-bg-secondary"}`;
  situacao.textContent = respostas.length ? "Respondida" : "Aguardando resposta";
  const tituloLinha = document.createElement("div");
  tituloLinha.className = "faq-popup-title-row";
  const titulo = document.createElement("h3");
  titulo.textContent = duvida.titulo;
  tituloLinha.append(titulo, situacao);
  respostas
    .map(criarBadgeReferencia)
    .filter(Boolean)
    .forEach((badge) => tituloLinha.appendChild(badge));
  const autorDuvida = document.createElement("small");
  autorDuvida.className = "faq-popup-meta";
  autorDuvida.textContent = [
    await obterNomeUsuario(duvida.id_autor),
    formatarDataHora(duvida.data_hora),
  ]
    .filter(Boolean)
    .join(" · ");
  const texto = document.createElement("p");
  texto.className = "faq-popup-question";
  texto.textContent = duvida.texto;
  caixa.append(identificador, tituloLinha, autorDuvida, texto);

  const acoesDuvida = document.createElement("div");
  acoesDuvida.className = "faq-popup-doubt-actions";
  const responder = criarBotaoRotulo(
    "btn btn-sm btn-primary",
    "bi-reply",
    "Responder",
  );
  responder.addEventListener("click", () => {
    popup.remove();
    iniciarRespostaDuvida({ duvida });
  });
  acoesDuvida.appendChild(responder);
  if (usuarioEAutor(duvida)) {
    const editar = criarBotaoRotulo(
      "btn btn-sm btn-outline-primary",
      "bi-pencil",
      "Editar",
    );
    editar.addEventListener("click", () => {
      popup.remove();
      iniciarDuvida({ duvida });
    });
    const remover = criarBotaoRotulo(
      "btn btn-sm btn-outline-danger faq-remove-doubt",
      "bi-trash3",
      "Remover",
    );
    remover.addEventListener("click", () => removerDuvida(duvida, popup));
    acoesDuvida.append(editar, remover);
  }
  caixa.appendChild(acoesDuvida);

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
      const cabecalhoResposta = document.createElement("div");
      cabecalhoResposta.className = "faq-popup-answer-head";
      const autor = document.createElement("strong");
      autor.textContent = [
        await obterNomeUsuario(resposta.id_autor),
        formatarDataHora(resposta.data_hora),
      ]
        .filter(Boolean)
        .join(" · ");
      cabecalhoResposta.appendChild(autor);
      const respostaTexto = document.createElement("p");
      respostaTexto.textContent = resposta.texto_resposta;
      const respostaCard = document.createElement("article");
      respostaCard.className = "faq-popup-answer";
      respostaCard.append(cabecalhoResposta, respostaTexto);
      if (usuarioEAutor(resposta)) {
        cabecalhoResposta.appendChild(
          criarAcaoReferencia(resposta, `Referência de ${autor.textContent}`),
        );
        const controles = document.createElement("div");
        controles.className = "faq-popup-answer-actions";
        const editar = criarBotaoIcone(
          "btn btn-sm btn-outline-primary rounded-circle faq-inline-action faq-icon-action",
          "bi-pencil",
          "Editar resposta",
        );
        editar.addEventListener("click", () => {
          popup.remove();
          iniciarRespostaDuvida({ duvida, resposta });
        });
        const excluir = criarBotaoIcone(
          "btn btn-sm btn-outline-danger rounded-circle faq-inline-action faq-inline-delete faq-icon-action",
          "bi-trash3",
          "Remover resposta",
        );
        excluir.addEventListener("click", () =>
          removerResposta(resposta, popup),
        );
        controles.append(editar, excluir);
        respostaCard.appendChild(controles);
      }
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

async function abrirDuvidaPorId(idDuvida) {
  const duvida = duvidasAtuais.find(
    (item) => String(item.id) === String(idDuvida),
  );
  if (!duvida) {
    console.error("Dúvida não está disponível.");
    return;
  }
  await abrirPopupDuvida(duvida);
}

function criarAcaoReferencia(resposta, tituloPopup) {
  const botao = document.createElement("button");
  botao.type = "button";
  botao.className = "btn btn-sm rounded-circle faq-reference-clip";
  botao.title = window.Duvidas.referenciaValida(resposta)
    ? "Editar referência"
    : "Adicionar referência";
  botao.setAttribute("aria-label", botao.title);
  if (window.Duvidas.referenciaValida(resposta)) {
    botao.classList.add("has-reference");
  }
  const icone = document.createElement("i");
  icone.className = "bi bi-paperclip";
  botao.appendChild(icone);
  botao.addEventListener("click", () =>
    abrirPopupReferencia(resposta, tituloPopup),
  );
  return botao;
}

function abrirPopupReferencia(resposta, tituloPopup) {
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
    window.Duvidas.referenciaValida(resposta) ? "a" : "p",
  );
  linkOuVazio.className = window.Duvidas.referenciaValida(resposta)
    ? "faq-reference-link"
    : "faq-popup-empty";
  if (window.Duvidas.referenciaValida(resposta)) {
    linkOuVazio.href = resposta.referencia_url;
    linkOuVazio.target = "_blank";
    linkOuVazio.rel = "noopener noreferrer";
    linkOuVazio.textContent = resposta.referencia_titulo;
    linkOuVazio.title = resposta.referencia_url;
  } else {
    linkOuVazio.textContent = "Ainda não há materiais compartilhados.";
  }
  const url = document.createElement("input");
  url.className = "form-control form-control-sm";
  url.type = "url";
  url.placeholder = "https://referencia";
  url.value = resposta.referencia_url || "";
  url.maxLength = 500;
  const tituloReferencia = document.createElement("input");
  tituloReferencia.className = "form-control form-control-sm";
  tituloReferencia.type = "text";
  tituloReferencia.placeholder = "Título da referência";
  tituloReferencia.value = resposta.referencia_titulo || "";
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
  remover.disabled = !window.Duvidas.referenciaValida(resposta);
  const gravarReferencia = async (corpo, mensagemErro) => {
    const resultado = await fetch(
      `${API_URL}/respostas/${encodeURIComponent(resposta.id)}`,
      {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(corpo),
      },
    );
    await lerRespostaJson(resultado, mensagemErro);
    await carregarMensagens();
    await abrirDuvidaPorId(resposta.id_duvida);
  };
  salvar.addEventListener("click", async () => {
    let corpo;
    try {
      corpo = window.Duvidas.montarReferencia({
        referencia_url: url.value,
        referencia_titulo: tituloReferencia.value,
      });
    } catch (erro) {
      alert(erro.message);
      return;
    }
    salvar.disabled = true;
    try {
      await gravarReferencia(corpo, "Falha ao salvar referência");
      popup.remove();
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
      await gravarReferencia(
        window.Duvidas.montarReferencia({}),
        "Falha ao remover referência",
      );
      popup.remove();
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

async function removerResposta(resposta, popup) {
  try {
    const exclusao = await fetch(
      `${API_URL}/respostas/${encodeURIComponent(resposta.id)}`,
      { method: "DELETE" },
    );
    await lerRespostaJson(exclusao, "Falha ao remover resposta");
    popup.remove();
    await carregarMensagens();
    await abrirDuvidaPorId(resposta.id_duvida);
  } catch (erro) {
    console.error("Erro ao remover resposta:", erro);
    alert("Não conseguimos remover esta resposta agora. Tente novamente.");
  }
}

async function removerDuvida(duvida, popup) {
  try {
    const respostas = window.Duvidas.respostasDaDuvida(
      respostasAtuais,
      duvida.id,
    );
    for (const resposta of respostas) {
      const exclusaoResposta = await fetch(
        `${API_URL}/respostas/${encodeURIComponent(resposta.id)}`,
        { method: "DELETE" },
      );
      await lerRespostaJson(exclusaoResposta, "Falha ao remover resposta");
    }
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

function renderizarDuvidas() {
  const lista = document.querySelector("[data-duvidas-list]");
  const contador = document.querySelector(".duvidas-count");
  if (!lista || !contador) {
    return;
  }

  const duvidas = window.Duvidas.resumirDuvidas(
    duvidasAtuais,
    respostasAtuais,
    chatAtual?.id,
  );
  contador.textContent = String(duvidas.length).padStart(2, "0");
  lista.replaceChildren();
  if (!duvidas.length) {
    const vazio = document.createElement("p");
    vazio.className = "duvida-vazia";
    vazio.textContent =
      "Ainda não há dúvidas nesta conversa. Use “Nova dúvida” para criar a primeira.";
    lista.appendChild(vazio);
    return;
  }

  duvidas.forEach((duvida) => {
    const linha = document.createElement("div");
    linha.className = "duvida-item";
    const item = document.createElement("button");
    item.type = "button";
    item.className = "faq-question";
    item.textContent = duvida.titulo;
    item.dataset.duvidaId = String(duvida.id);
    item.title = duvida.respondida ? "Dúvida respondida" : "Aguardando resposta";
    item.classList.toggle("faq-question-answered", duvida.respondida);
    const indicador = document.createElement("span");
    indicador.setAttribute("aria-hidden", "true");
    indicador.textContent = duvida.respondida ? "✓" : "+";
    item.appendChild(indicador);
    item.addEventListener("click", () => abrirPopupDuvida(duvida));

    const responder = document.createElement("button");
    responder.type = "button";
    responder.className = "faq-reply-inline";
    responder.textContent = "Responder";
    responder.setAttribute("aria-label", `Responder dúvida ${duvida.titulo}`);
    responder.addEventListener("click", () =>
      iniciarRespostaDuvida({ duvida }),
    );
    linha.append(item, responder);
    lista.appendChild(linha);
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
        resposta_de: null,
      }),
      },
    );
    await lerRespostaJson(resposta, "Falha ao apagar mensagem");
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
      const preencherSubmenu = () => {
        const duvidas = window.Duvidas.resumirDuvidas(
          duvidasAtuais,
          respostasAtuais,
          chatAtual?.id,
        );
        submenu.replaceChildren();
        if (!duvidas.length) {
          const vazio = document.createElement("span");
          vazio.className = "message-reply-submenu-empty";
          vazio.textContent = "Nenhuma dúvida por enquanto.";
          submenu.appendChild(vazio);
          return;
        }
        duvidas.forEach((duvida) => {
          const opcaoDuvida = document.createElement("button");
          opcaoDuvida.type = "button";
          opcaoDuvida.className = "dropdown-item";
          opcaoDuvida.setAttribute("role", "menuitem");
          opcaoDuvida.textContent = duvida.titulo;
          opcaoDuvida.title = `Dúvida ${duvida.id}`;
          opcaoDuvida.addEventListener("click", () => {
            iniciarRespostaDuvida({
              duvida,
              textoInicial: mensagem.dataset.textoOriginal || "",
              idMensagem: mensagem.dataset.mensagemId,
            });
            fecharMenuMensagem(mensagem);
          });
          submenu.appendChild(opcaoDuvida);
        });
      };
      item.classList.add("message-reply-submenu-toggle");
      item.setAttribute("aria-haspopup", "true");
      item.setAttribute("aria-expanded", "false");
      item.innerHTML = 'Resposta <span aria-hidden="true">›</span>';
      const abrirSubmenu = () => {
        preencherSubmenu();
        submenu.classList.add("show");
        item.setAttribute("aria-expanded", "true");
      };
      const fecharSubmenu = () => {
        submenu.classList.remove("show");
        item.setAttribute("aria-expanded", "false");
      };
      wrapper.addEventListener("mouseenter", () => {
        if (!window.matchMedia("(max-width: 960px)").matches) {
          abrirSubmenu();
        }
      });
      wrapper.addEventListener("mouseleave", () => {
        if (!window.matchMedia("(max-width: 960px)").matches) {
          fecharSubmenu();
        }
      });
      item.addEventListener("click", (evento) => {
        evento.stopPropagation();
        submenu.classList.contains("show") ? fecharSubmenu() : abrirSubmenu();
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
      item.title = podeMarcar
        ? "Cria uma nova dúvida com uma cópia do texto desta mensagem"
        : "Mensagem apagada não pode ser copiada para uma dúvida";
      item.addEventListener("click", () => {
        iniciarDuvida({
          textoInicial: mensagem.dataset.textoOriginal || "",
          idMensagem: mensagem.dataset.mensagemId,
        });
        fecharMenuMensagem(mensagem);
      });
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
  mensagem.addEventListener("pointerenter", (evento) => {
    if (evento.pointerType !== "touch") {
      iniciarHoverMenu();
    }
  });
  mensagem.addEventListener("mouseleave", encerrarHoverMenu);
  mensagem.addEventListener("pointerleave", encerrarHoverMenu);

  mensagem.addEventListener("pointerdown", (evento) => {
    if (evento.pointerType === "touch" && telaPequena()) {
      toqueMenuCancelado = false;
      toqueTimer = window.setTimeout(() => {
        toqueMenuCancelado = true;
        alternarMenuMensagem(mensagem);
      }, 500);
    }
  });
  mensagem.addEventListener("pointerup", cancelarTimers);
  mensagem.addEventListener("pointercancel", cancelarTimers);
  mensagem.addEventListener("pointermove", cancelarTimers);

  mensagem.addEventListener("click", (evento) => {
    if (
      evento.target.closest(".message-menu") ||
      evento.target.closest(".message-toggle")
    ) {
      return;
    }
    evento.stopPropagation();
    if (toqueMenuCancelado) {
      toqueMenuCancelado = false;
      return;
    }
    alternarMenuMensagem(mensagem);
  });

  botao.addEventListener("click", (evento) => {
    evento.stopPropagation();
    if (toqueMenuCancelado) {
      toqueMenuCancelado = false;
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

function abrirPainelDuvidas() {
  const painel = document.getElementById("conversation-info");
  const secao = document.querySelector(".duvidas");
  if (painel) painel.open = true;
  if (secao) {
    secao.open = true;
    secao.scrollIntoView({ block: "nearest" });
  }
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

// vale pro id_mensagem; dúvida/resposta antiga não tem esse campo, aí compara o horário de envio
function ligadaAMensagem(item, dados) {
  if (item.id_mensagem !== undefined && item.id_mensagem !== null) {
    return String(item.id_mensagem) === String(dados.id);
  }
  return item.data_hora === dados.data_hora;
}

// "?" se a mensagem virou dúvida, "!" se foi marcada como resposta
function simboloDaMensagem(dados) {
  if (duvidasAtuais.some((duvida) => ligadaAMensagem(duvida, dados))) {
    return "?";
  }
  if (respostasAtuais.some((resposta) => ligadaAMensagem(resposta, dados))) {
    return "!";
  }
  return "";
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

  const bolha = document.createElement("div");
  bolha.className = "message-bubble";
  const cardResposta = criarCardResposta(dados);
  if (cardResposta) {
    bolha.appendChild(cardResposta);
  }

  const simbolo = dados.status === "Apagada" ? "" : simboloDaMensagem(dados);
  if (simbolo) {
    const marca = document.createElement("span");
    marca.className =
      "message-indicator " +
      (simbolo === "?" ? "message-indicator--duvida" : "message-indicator--resposta");
    marca.textContent = simbolo;
    marca.title =
      simbolo === "?"
        ? "Essa mensagem virou uma dúvida"
        : "Essa mensagem foi marcada como resposta";
    bolha.appendChild(marca);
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
  try {
    const resposta = await fetch(`${API_URL}/mensagens`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id_chat: chatAtual.id,
        id_remetente: idRemetente,
        texto,
        resposta_de: mensagemEmResposta?.id || null,
        data_hora: new Date().toISOString(),
        status: "Enviada",
      }),
    });

    mensagemSalva = await lerRespostaJson(
      resposta,
      "Falha ao salvar mensagem",
    );
  } catch (erro) {
    console.error("Erro ao salvar mensagem:", erro);
    alert("Não conseguimos enviar sua mensagem agora. Tente novamente.");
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
      reiniciarAssinaturas();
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
    reiniciarAssinaturas();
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
      reiniciarAssinaturas();
      duvidasAtuais = [];
      respostasAtuais = [];
      renderizarDuvidas();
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
    const mensagens = await lerRespostaJson(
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
    const novaAssinaturaDuvidas = [
      duvidasAtuais
        .map((duvida) => `${duvida.id}:${duvida.titulo}:${duvida.texto}`)
        .join("|"),
      respostasAtuais
        .map(
          (resposta) =>
            `${resposta.id}:${resposta.id_duvida}:${resposta.texto_resposta}:${resposta.referencia_url}:${resposta.referencia_titulo}`,
        )
        .join("|"),
    ].join(";");
    if (novaAssinaturaDuvidas !== assinaturaDuvidas) {
      assinaturaDuvidas = novaAssinaturaDuvidas;
      renderizarDuvidas();
    }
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
          `${mensagem.id}:${mensagem.status}:${mensagem.texto}:${mensagem.resposta_de}`,
      )
      .join("|") + ";" + novaAssinaturaDuvidas;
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
      reiniciarAssinaturas();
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
      duvidaEmEdicao = null;
    });
  document
    .querySelector("[data-duvida-nova]")
    ?.addEventListener("click", () => iniciarDuvida());
  document
    .querySelector("[data-duvidas-open]")
    ?.addEventListener("click", abrirPainelDuvidas);
  document
    .querySelector("[data-reply-modal-save]")
    ?.addEventListener("click", salvarRespostaDuvida);
  document.querySelectorAll("[data-reply-modal-cancel]").forEach((botao) => {
    botao.addEventListener("click", cancelarRespostaDuvida);
  });
  document
    .querySelector(".reply-modal")
    ?.addEventListener("hidden.bs.modal", () => {
      respostaEmEdicao = null;
    });
}
//funcao para ajustar o tamanho do chat mobile
function ajustarAlturaChatMobile() {
  if (!chat) return;

  const isMobile = window.matchMedia("(max-width: 960px)").matches;
  if (!isMobile) {
    chat.style.height = "";
    chat.style.maxHeight = "";
    return;
  }

  const alturaVisivel = window.visualViewport
    ? window.visualViewport.height
    : window.innerHeight;
  const alturaInput = formularioChat ? formularioChat.offsetHeight : 64;
  const topoChat = chat.getBoundingClientRect().top;

  // Calcula o espaço 
  const alturaDisponivel = Math.max(240, alturaVisivel - topoChat - alturaInput - 12);

  chat.style.height = `${alturaDisponivel}px`;
  chat.style.maxHeight = `${alturaDisponivel}px`;
  chat.style.overflowY = "auto";
  chat.scrollTop = chat.scrollHeight;
}

window.addEventListener("resize", ajustarAlturaChatMobile);
window.visualViewport?.addEventListener("resize", ajustarAlturaChatMobile);
ajustarAlturaChatMobile();

configurarPopups();
configurarMensagensLongas();
configurarToggleInformacoes();

aplicarPerspectiva();
carregarMensagens();
setInterval(carregarMensagens, 2000);
