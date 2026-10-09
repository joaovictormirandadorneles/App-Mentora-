//Esse codigo foi feito com ajuda da inteligencia artifical.
// Elementos da tela.
const popup = document.querySelector("#notificacoes");
const botaoAbrir = document.querySelector("#abrir-notificacoes");
const botaoFechar = document.querySelector("#fechar-notificacoes");
const listaNotificacoes = document.querySelector(".lista-notificacoes");
const estadoNotificacoes = document.querySelector("#estado-notificacoes");
const nomePerfil = document.querySelector("#nome-perfil");
const cargoPerfil = document.querySelector("#cargo-perfil");

const botaoNovoLembrete = document.querySelector("#novo-lembrete");
const botaoEditarLembretes = document.querySelector("#editar-lembretes");
const dialogoSelecao = document.querySelector("#selecao-lembrete");
const estadoEdicao = document.querySelector("#estado-edicao");
const listaEdicao = document.querySelector("#lista-edicao");

const dialogoFormulario = document.querySelector("#formulario-lembrete");
const formulario = document.querySelector("#form-lembrete");
const tituloFormulario = document.querySelector("#titulo-formulario-lembrete");
const estadoFormulario = document.querySelector("#estado-formulario");
const botaoSalvar = document.querySelector("#salvar-lembrete");
const campoTitulo = document.querySelector("#lembrete-titulo");
const campoDescricao = document.querySelector("#lembrete-descricao");
const campoData = document.querySelector("#lembrete-data");
const campoCategoria = document.querySelector("#lembrete-categoria");

// Usa a própria origem quando a aplicação também está sendo servida na porta 3000.
const enderecoApi = window.location.port === "3000"
    ? window.location.origin
    : "http://localhost:3000";

let lembreteEmEdicao = null;

// Faz chamadas à API e apresenta uma mensagem única quando o servidor/banco falha.
async function acessarApi(caminho, opcoes = {}) {
    let resposta;

    try {
        resposta = await fetch(enderecoApi + caminho, opcoes);
    } catch {
        throw new Error("Não foi possível acessar o banco de dados. Verifique se o servidor está ativo.");
    }

    if (!resposta.ok) {
        throw new Error("Não foi possível acessar o banco de dados. Verifique se o servidor está ativo.");
    }

    return resposta;
}

function obterIdUsuario() {
    const usuarioSalvo = sessionStorage.getItem("usuarioCorrente");
    return usuarioSalvo ? Number(JSON.parse(usuarioSalvo).id) : 1;
}

function formatarData(dataHora, opcoes = {}) {
    const data = new Date(dataHora);
    if (Number.isNaN(data.getTime())) {
        return "Data a definir";
    }

    return new Intl.DateTimeFormat("pt-BR", opcoes).format(data);
}

function notificacaoEstaLida(notificacao) {
    const status = String(notificacao.status || "Nao Lida")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLocaleLowerCase("pt-BR");
    return status === "lida";
}

// Cria o cartão da notificação sem inserir conteúdo da API como HTML.
function mostrarNotificacao(notificacao) {
    const artigo = document.createElement("article");
    artigo.className = "notificacao";

    const estadoLeitura = document.createElement("span");
    estadoLeitura.className = "estado-leitura";
    estadoLeitura.setAttribute("aria-live", "polite");

    const botaoEstadoLeitura = document.createElement("button");
    botaoEstadoLeitura.className = "botao-status-leitura";
    botaoEstadoLeitura.type = "button";

    const feedbackEstado = document.createElement("span");
    feedbackEstado.className = "feedback-status-leitura";
    feedbackEstado.setAttribute("role", "status");

    function atualizarEstadoLeitura() {
        const lida = notificacaoEstaLida(notificacao);

        artigo.classList.toggle("notificacao--lida", lida);
        artigo.classList.toggle("notificacao--nao-lida", !lida);
        estadoLeitura.textContent = lida ? "Lida" : "Não lida";
        botaoEstadoLeitura.textContent = lida ? "Marcar como não lida" : "Marcar como lida";
        botaoEstadoLeitura.setAttribute("aria-pressed", String(lida));
    }

    botaoEstadoLeitura.addEventListener("click", async () => {
        const novoStatus = notificacaoEstaLida(notificacao) ? "Nao Lida" : "Lida";

        botaoEstadoLeitura.disabled = true;
        feedbackEstado.textContent = "";
        try {
            await acessarApi("/notificacoes/" + encodeURIComponent(notificacao.id), {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ status: novoStatus })
            });
            notificacao.status = novoStatus;
            atualizarEstadoLeitura();
        } catch (erro) {
            console.error("Não foi possível atualizar o status da notificação:", erro);
            feedbackEstado.textContent = erro.message;
        } finally {
            botaoEstadoLeitura.disabled = false;
        }
    });

    atualizarEstadoLeitura();

    const tag = document.createElement("span");
    tag.className = "tag";
    tag.textContent = notificacao.tag || "aviso";

    const titulo = document.createElement("h2");
    titulo.className = "titulo-notificacao";
    titulo.textContent = notificacao.titulo || "Notificação";

    const data = document.createElement("time");
    data.className = "data-notificacao";
    const instante = new Date(notificacao.data_hora);
    if (!Number.isNaN(instante.getTime())) {
        data.dateTime = instante.toISOString();
        data.textContent = formatarData(instante, {
            dateStyle: "short",
            timeStyle: "short"
        });
    }

    const caixaMensagem = document.createElement("div");
    caixaMensagem.className = "caixa-mensagem";

    const mensagem = document.createElement("p");
    mensagem.className = "mensagem";
    mensagem.textContent = notificacao.mensagem || "";

    caixaMensagem.append(mensagem);
    artigo.append(tag, titulo, data, estadoLeitura, botaoEstadoLeitura, feedbackEstado, caixaMensagem);
    listaNotificacoes.appendChild(artigo);
}

async function carregarNotificacoes() {
    listaNotificacoes.replaceChildren();
    estadoNotificacoes.textContent = "Carregando notificações...";
    listaNotificacoes.appendChild(estadoNotificacoes);
    nomePerfil.textContent = "Carregando perfil...";
    cargoPerfil.textContent = "";

    try {
        const idUsuario = obterIdUsuario();
        const [respostaUsuario, respostaEventos, respostaNotificacoes] = await Promise.all([
            acessarApi("/usuarios/" + idUsuario),
            acessarApi("/eventos?id_usuario=" + idUsuario),
            acessarApi("/notificacoes")
        ]);

        const [usuario, eventos, todasNotificacoes] = await Promise.all([
            respostaUsuario.json(),
            respostaEventos.json(),
            respostaNotificacoes.json()
        ]);

        nomePerfil.textContent = usuario.nome || "Usuário";
        cargoPerfil.textContent = usuario.cargo || "";

        // Cada notificação é ligada ao evento pelo id_evento.
        const eventosPorId = new Map(eventos.map(evento => [String(evento.id), evento]));
        const eventosPorTitulo = new Map();
        eventos.forEach(evento => {
            const titulo = String(evento.titulo || "").trim().toLocaleLowerCase("pt-BR");
            if (!titulo) return;

            const encontrados = eventosPorTitulo.get(titulo) || [];
            encontrados.push(evento);
            eventosPorTitulo.set(titulo, encontrados);
        });

        const notificacoes = todasNotificacoes
            .map(notificacao => {
                let evento = eventosPorId.get(String(notificacao.id_evento));
                if (!evento && notificacao.titulo) {
                    const titulo = String(notificacao.titulo).trim().toLocaleLowerCase("pt-BR");
                    const encontrados = eventosPorTitulo.get(titulo) || [];
                    if (encontrados.length === 1) [evento] = encontrados;
                }

                return evento
                    ? { ...notificacao, ...evento, id: notificacao.id, status: notificacao.status || "Nao Lida" }
                    : null;
            })
            .filter(Boolean)
            .sort((a, b) => new Date(b.data_hora) - new Date(a.data_hora));

        listaNotificacoes.replaceChildren();
        if (notificacoes.length === 0) {
            const aviso = document.createElement("p");
            aviso.className = "mensagem-vazia";
            aviso.textContent = "Você não tem notificações cadastradas.";
            listaNotificacoes.appendChild(aviso);
            return;
        }

        notificacoes.forEach(mostrarNotificacao);
    } catch (erro) {
        estadoNotificacoes.textContent = erro.message;
        listaNotificacoes.replaceChildren(estadoNotificacoes);
        nomePerfil.textContent = "Perfil indisponível";
        cargoPerfil.textContent = "Verifique se o servidor está ativo.";
    }
}

async function carregarCategorias() {
    const resposta = await acessarApi("/tags_notificacao");
    const categorias = await resposta.json();
    const nomes = [...new Set(categorias.map(categoria => categoria.nome).filter(Boolean))];

    campoCategoria.replaceChildren(new Option("Selecione uma categoria", ""));
    nomes.forEach(nome => campoCategoria.add(new Option(nome, nome)));
}

function preencherFormulario(lembrete) {
    campoTitulo.value = lembrete.titulo || "";
    campoDescricao.value = lembrete.mensagem || "";
    campoCategoria.value = lembrete.tag || "";

    const data = new Date(lembrete.data_hora);
    if (!Number.isNaN(data.getTime())) {
        data.setMinutes(data.getMinutes() - data.getTimezoneOffset());
        campoData.value = data.toISOString().slice(0, 16);
    }
}

async function abrirFormularioLembrete(lembrete = null) {
    formulario.reset();
    estadoFormulario.textContent = "Carregando categorias...";
    lembreteEmEdicao = lembrete;
    tituloFormulario.textContent = lembrete ? "Editar lembrete" : "Novo lembrete";
    botaoSalvar.textContent = lembrete ? "Salvar alterações" : "Salvar lembrete";
    botaoSalvar.disabled = true;
    dialogoFormulario.showModal();

    try {
        await carregarCategorias();
        if (lembrete) {
            // Mantém disponível uma categoria que tenha sido removida do cadastro.
            if (![...campoCategoria.options].some(opcao => opcao.value === lembrete.tag)) {
                campoCategoria.add(new Option(lembrete.tag, lembrete.tag));
            }
            preencherFormulario(lembrete);
        }

        estadoFormulario.textContent = "";
        botaoSalvar.disabled = false;
        campoTitulo.focus();
    } catch (erro) {
        estadoFormulario.textContent = erro.message;
    }
}

async function abrirSelecaoLembretes() {
    estadoEdicao.textContent = "Carregando lembretes...";
    listaEdicao.replaceChildren();
    dialogoSelecao.showModal();

    try {
        const resposta = await acessarApi("/eventos?id_usuario=" + obterIdUsuario());
        const lembretes = await resposta.json();
        estadoEdicao.textContent = "";

        if (lembretes.length === 0) {
            estadoEdicao.textContent = "Você ainda não tem lembretes para editar.";
            return;
        }

        lembretes.forEach(lembrete => {
            const botao = document.createElement("button");
            botao.className = "lembrete-edicao";
            botao.type = "button";

            const titulo = document.createElement("span");
            titulo.className = "lembrete-edicao__titulo";
            titulo.textContent = lembrete.titulo || "Lembrete sem título";

            const data = document.createElement("time");
            data.className = "lembrete-edicao__data";
            data.textContent = formatarData(lembrete.data_hora, {
                day: "2-digit",
                month: "short",
                hour: "2-digit",
                minute: "2-digit"
            });

            botao.append(titulo, data);
            botao.addEventListener("click", () => {
                dialogoSelecao.close();
                abrirFormularioLembrete(lembrete);
            });
            listaEdicao.appendChild(botao);
        });
    } catch (erro) {
        estadoEdicao.textContent = erro.message;
    }
}

function validarFormulario() {
    if (!formulario.checkValidity()) {
        formulario.reportValidity();
        estadoFormulario.textContent = "Preencha todos os campos obrigatórios.";
        return false;
    }

    // O required do HTML aceita espaços; por isso também verificamos o texto limpo.
    if (!campoTitulo.value.trim() || !campoDescricao.value.trim()) {
        estadoFormulario.textContent = "Preencha o título e a descrição do lembrete.";
        return false;
    }

    return true;
}

async function salvarLembrete(evento) {
    evento.preventDefault();
    estadoFormulario.textContent = "";

    if (!validarFormulario()) {
        return;
    }

    botaoSalvar.disabled = true;
    estadoFormulario.textContent = "Salvando lembrete...";

    const dadosLembrete = {
        id_usuario: obterIdUsuario(),
        titulo: campoTitulo.value.trim(),
        mensagem: campoDescricao.value.trim(),
        data_hora: new Date(campoData.value).toISOString(),
        tag: campoCategoria.value
    };

    try {
        if (lembreteEmEdicao) {
            await acessarApi("/eventos/" + encodeURIComponent(lembreteEmEdicao.id), {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(dadosLembrete)
            });
        } else {
            const respostaEvento = await acessarApi("/eventos", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(dadosLembrete)
            });
            const eventoCriado = await respostaEvento.json();

            try {
                await acessarApi("/notificacoes", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        id_evento: eventoCriado.id,
                        titulo: eventoCriado.titulo,
                        mensagem: eventoCriado.mensagem,
                        data_hora: eventoCriado.data_hora,
                        tag: eventoCriado.tag,
                        status: "Nao Lida"
                    })
                });
            } catch (erro) {
                // Se a notificação falhar, remove o evento para não deixar um lembrete incompleto.
                try {
                    await acessarApi("/eventos/" + encodeURIComponent(eventoCriado.id), {
                        method: "DELETE"
                    });
                } catch (erroRemocao) {
                    console.error("Não foi possível remover o lembrete incompleto:", erroRemocao);
                }
                throw erro;
            }
        }

        dialogoFormulario.close();
        await carregarNotificacoes();
    } catch (erro) {
        estadoFormulario.textContent = erro.message;
        botaoSalvar.disabled = false;
    }
}

// Eventos dos botões e fechamento dos diálogos.
botaoAbrir.addEventListener("click", () => {
    popup.showModal();
    carregarNotificacoes();
});

botaoFechar.addEventListener("click", () => popup.close());
botaoNovoLembrete.addEventListener("click", () => abrirFormularioLembrete());
botaoEditarLembretes.addEventListener("click", abrirSelecaoLembretes);
formulario.addEventListener("submit", salvarLembrete);

document.querySelectorAll("[data-fechar-dialog]").forEach(botao => {
    botao.addEventListener("click", () => {
        document.getElementById(botao.dataset.fecharDialog).close();
    });
});

dialogoFormulario.addEventListener("close", () => {
    lembreteEmEdicao = null;
    estadoFormulario.textContent = "";
    botaoSalvar.disabled = false;
});
