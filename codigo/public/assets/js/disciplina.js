document.addEventListener("DOMContentLoaded", () => {
  carregarDisciplinaAtual();
  carregarEventos();
  configurarPopUp();
});

let idEventoEditando = null;
let eventoEmEdicao = null;
const API_EVENTOS = "https://mentora-a3zu.onrender.com/eventos";
const API_DISCIPLINAS = "https://mentora-a3zu.onrender.com/disciplinas";
const TAG_EVENTO_PADRAO = "comunicado";

function obterIdDisciplina() {
  const parametros = new URLSearchParams(window.location.search);
  const valor = parametros.get("id_disciplina") || parametros.get("id");
  const id = Number(valor);
  return Number.isInteger(id) && id > 0 ? id : null;
}

function obterIdUsuarioLogado() {
  try {
    const usuario = JSON.parse(
      localStorage.getItem("usuarioCorrente") || "null",
    );
    const id = Number(usuario && usuario.id);
    return Number.isInteger(id) && id >= 0 ? id : null;
  } catch (erro) {
    console.error("Não foi possível ler o usuário da sessão:", erro);
    window.location.replace("https://mentora-a3zu.onrender.com/login.html");
    return null;
  }
}

async function requisitarJson(url, opcoes) {
  const resposta = await fetch(url, opcoes);
  if (!resposta.ok) {
    throw new Error(`Erro HTTP ${resposta.status} em ${url}`);
  }
  return resposta.json();
}

async function carregarDisciplinaAtual() {
  const titulo = document.getElementById("titulo-disciplina");
  const idDisciplina = obterIdDisciplina();
  if (!titulo) return;

  if (!idDisciplina) {
    titulo.textContent = "Não encontramos essa disciplina";
    return;
  }

  try {
    const disciplina = await requisitarJson(
      `${API_DISCIPLINAS}/${encodeURIComponent(idDisciplina)}`,
    );
    titulo.textContent = disciplina.nome || disciplina.alias || `Disciplina ${idDisciplina}`;
  } catch (erro) {
    console.error("Não foi possível carregar a disciplina:", erro);
    titulo.textContent = `Disciplina ${idDisciplina}`;
  }
}

function configurarPopUp() {
  const popUp = document.getElementById("PopUp");
  const btnAbrir = document.getElementById("btn-adicionar-evento");
  const btnFechar = document.getElementById("btn-fechar-PopUp");
  const btnCancelar = document.getElementById("btn-cancelar");
  const form = document.getElementById("form-novo-evento");

  if (!popUp || !form) return;

  if (btnAbrir && !obterIdDisciplina()) {
    btnAbrir.disabled = true;
    btnAbrir.title = "Abra uma disciplina para criar um evento.";
  }

  if (btnAbrir) {
    btnAbrir.addEventListener("click", () => {
      form.reset();
      idEventoEditando = null;
      eventoEmEdicao = null;
      popUp.style.display = "flex";
      const tituloPopUp = document.querySelector(".PopUp-header h3");
      if (tituloPopUp) tituloPopUp.textContent = "Novo Evento";
    });
  }

  const fecharPopUp = () => {
    popUp.style.display = "none";
    form.reset();
    idEventoEditando = null;
    eventoEmEdicao = null;
    const tituloPopUp = document.querySelector(".PopUp-header h3");
    if (tituloPopUp) tituloPopUp.textContent = "Novo Evento";
  };

  if (btnFechar) btnFechar.addEventListener("click", fecharPopUp);
  if (btnCancelar) btnCancelar.addEventListener("click", fecharPopUp);

  window.addEventListener("click", (evento) => {
    if (evento.target === popUp) {
      fecharPopUp();
    }
  });

  form.addEventListener("submit", async (evento) => {
    evento.preventDefault();

    const titulo = document.getElementById("input-titulo").value;
    const mensagem = document.getElementById("input-mensagem").value;
    const dataInput = document.getElementById("input-data").value;

    try {
      const idDisciplina = obterIdDisciplina();
      const idAutorSessao = obterIdUsuarioLogado();
      const dataEvento = new Date(dataInput);
      if (Number.isNaN(dataEvento.getTime())) {
        throw new Error("Informe uma data e hora válidas para o evento.");
      }

      if (idEventoEditando === null && !idDisciplina) {
        throw new Error("Abra uma disciplina antes de criar um evento.");
      }

      const dadosEvento = {
        id_autor:
          idEventoEditando !== null && eventoEmEdicao?.id_autor != null
            ? eventoEmEdicao.id_autor
            : idAutorSessao,
        id_disciplina:
          idEventoEditando !== null
            ? (eventoEmEdicao?.id_disciplina ?? null)
            : idDisciplina,
        titulo: titulo.trim(),
        mensagem: mensagem.trim(),
        data_hora: dataEvento.toISOString(),
        tag: eventoEmEdicao?.tag || TAG_EVENTO_PADRAO,
      };

      if (dadosEvento.id_autor === null || dadosEvento.id_autor === undefined) {
        throw new Error("Entre na sua conta antes de salvar um evento.");
      }

      const url =
        idEventoEditando !== null
          ? `${API_EVENTOS}/${encodeURIComponent(idEventoEditando)}`
          : API_EVENTOS;
      await requisitarJson(url, {
        method: idEventoEditando !== null ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(dadosEvento),
      });

      fecharPopUp();
      await carregarEventos();
    } catch (erro) {
      console.error("Erro ao salvar:", erro);
      alert(
        "Não conseguimos salvar o evento agora. Confira os dados e tente novamente.",
      );
    }
  });
}

async function carregarEventos() {
  const container = document.getElementById("eventos-container");
  if (!container) return;

  try {
    const eventos = await requisitarJson(API_EVENTOS);
    const idDisciplina = obterIdDisciplina();
    const eventosDaDisciplina = eventos.filter(
      (evento) =>
        evento.id_disciplina === null ||
        evento.id_disciplina === undefined ||
        (idDisciplina !== null &&
          Number(evento.id_disciplina) === idDisciplina),
    );
    container.replaceChildren();

    if (eventosDaDisciplina.length === 0) {
      const vazio = document.createElement("p");
      vazio.setAttribute("role", "status");
      vazio.textContent =
        "Ainda não há eventos por aqui. Quando houver novidades, elas aparecerão nesta lista.";
      container.appendChild(vazio);
      return;
    }

    eventosDaDisciplina.forEach((evento) => {
      const card = document.createElement("div");
      card.classList.add("card-evento");

      const dataObj = new Date(evento.data_hora);
      const dataValida = !Number.isNaN(dataObj.getTime());
      const dataFormatada = dataValida
        ? dataObj.toLocaleDateString("pt-BR")
        : "Data não informada";
      const horaFormatada = dataValida
        ? dataObj.toLocaleTimeString("pt-BR", {
            hour: "2-digit",
            minute: "2-digit",
          })
        : "";

      const cabecalho = document.createElement("div");
      cabecalho.classList.add("card-header");
      const tituloArea = document.createElement("div");
      tituloArea.classList.add("titulo-area");
      const titulo = document.createElement("h3");
      titulo.textContent = evento.titulo || "Evento";
      const data = document.createElement("span");
      data.classList.add("data-evento");
      data.textContent = `${dataFormatada}${horaFormatada ? ` às ${horaFormatada}` : ""}`;
      tituloArea.append(titulo, data);

      const acoes = document.createElement("div");
      acoes.classList.add("acoes-card");
      const botaoEditar = document.createElement("button");
      botaoEditar.type = "button";
      botaoEditar.classList.add("btn-editar");
      botaoEditar.dataset.id = evento.id;
      botaoEditar.title = "Editar evento";
      botaoEditar.setAttribute("aria-label", "Editar evento");
      const iconeEditar = document.createElement("i");
      iconeEditar.classList.add("fa-solid", "fa-pen");
      botaoEditar.appendChild(iconeEditar);

      const botaoDeletar = document.createElement("button");
      botaoDeletar.type = "button";
      botaoDeletar.classList.add("btn-deletar");
      botaoDeletar.dataset.id = evento.id;
      botaoDeletar.title = "Deletar evento";
      botaoDeletar.setAttribute("aria-label", "Deletar evento");
      const iconeDeletar = document.createElement("i");
      iconeDeletar.classList.add("fa-solid", "fa-trash");
      botaoDeletar.appendChild(iconeDeletar);
      acoes.append(botaoEditar, botaoDeletar);
      cabecalho.append(tituloArea, acoes);

      const mensagem = document.createElement("p");
      mensagem.classList.add("descricao-evento");
      mensagem.textContent = evento.mensagem || "";
      card.append(cabecalho, mensagem);

      container.appendChild(card);
    });

    document.querySelectorAll(".btn-deletar").forEach((botao) => {
      botao.addEventListener("click", (e) => {
        const id = e.currentTarget.getAttribute("data-id");
        deletarEvento(id);
      });
    });

    document.querySelectorAll(".btn-editar").forEach((botao) => {
      botao.addEventListener("click", async (e) => {
        const id = e.currentTarget.getAttribute("data-id");
        await abrirEdicaoEvento(id);
      });
    });
  } catch (erro) {
    console.error("Erro ao carregar eventos:", erro);
    container.textContent =
      "Não conseguimos carregar os eventos agora. Tente novamente em instantes.";
    container.setAttribute("role", "status");
  }
}

async function abrirEdicaoEvento(id) {
  try {
    const evento = await requisitarJson(
      `${API_EVENTOS}/${encodeURIComponent(id)}`,
    );
    eventoEmEdicao = evento;

    document.getElementById("input-titulo").value = evento.titulo;
    document.getElementById("input-mensagem").value = evento.mensagem;

    if (evento.data_hora) {
      const dataLocal = new Date(evento.data_hora);
      if (!Number.isNaN(dataLocal.getTime())) {
        dataLocal.setMinutes(
          dataLocal.getMinutes() - dataLocal.getTimezoneOffset(),
        );
        document.getElementById("input-data").value = dataLocal
          .toISOString()
          .slice(0, 16);
      }
    }

    idEventoEditando = id;

    const tituloPopUp = document.querySelector(".PopUp-header h3");
    if (tituloPopUp) tituloPopUp.textContent = "Editar Evento";

    const popUp = document.getElementById("PopUp");
    if (popUp) popUp.style.display = "flex";
  } catch (erro) {
    console.error(erro);
    alert("Não conseguimos abrir este evento agora. Tente novamente em instantes.");
  }
}

async function deletarEvento(id) {
  if (
    !confirm(
      "Quer mesmo remover este evento? Essa ação não poderá ser desfeita.",
    )
  )
    return;

  try {
    const resposta = await fetch(`${API_EVENTOS}/${encodeURIComponent(id)}`, {
      method: "DELETE",
    });

    if (!resposta.ok) {
      throw new Error("Erro ao deletar o evento.");
    }

    await carregarEventos();
  } catch (erro) {
    console.error(erro);
    alert("Não conseguimos remover este evento agora. Tente novamente.");
  }
}
