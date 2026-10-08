const popup = document.querySelector("#notificacoes");
const botaoAbrir = document.querySelector("#abrir-notificacoes");
const botaoFechar = document.querySelector("#fechar-notificacoes");
const lista = document.querySelector(".lista-notificacoes");
const estado = document.querySelector("#estado-notificacoes");
const nomePerfil = document.querySelector("#nome-perfil");
const cargoPerfil = document.querySelector("#cargo-perfil");
const botaoNovoLembrete = document.querySelector("#novo-lembrete");
const botaoEditarLembretes = document.querySelector("#editar-lembretes");
const dialogoSelecaoLembrete = document.querySelector("#selecao-lembrete");
const estadoEdicao = document.querySelector("#estado-edicao");
const listaEdicao = document.querySelector("#lista-edicao");
const dialogoFormularioLembrete = document.querySelector("#formulario-lembrete");
const formularioLembrete = document.querySelector("#form-lembrete");
const tituloFormularioLembrete = document.querySelector("#titulo-formulario-lembrete");
const estadoFormulario = document.querySelector("#estado-formulario");
const botaoSalvarLembrete = document.querySelector("#salvar-lembrete");
const campoTituloLembrete = document.querySelector("#lembrete-titulo");
const campoDescricaoLembrete = document.querySelector("#lembrete-descricao");
const campoDataLembrete = document.querySelector("#lembrete-data");
const campoCategoriaLembrete = document.querySelector("#lembrete-categoria");

let enderecoApi = "http://localhost:3000";
let idUsuarioAtual = null;
let lembreteEmEdicao = null;

if (window.location.port === "3000") {
    enderecoApi = window.location.origin;
}

function mostrarNotificacao(notificacao) {
    const artigo = document.createElement("article");
    artigo.className = "notificacao";

    const tag = document.createElement("span");
    tag.className = "tag";
    tag.textContent = notificacao.tag || "aviso";

    const titulo = document.createElement("h2");
    titulo.className = "titulo-notificacao";
    titulo.textContent = notificacao.titulo || "Notificação";

    const data = document.createElement("time");
    data.className = "data-notificacao";
    const instante = new Date(notificacao.data_hora);
    if (!isNaN(instante.getTime())) {
        data.dateTime = instante.toISOString();
        data.textContent = new Intl.DateTimeFormat("pt-BR", {
            dateStyle: "short",
            timeStyle: "short"
        }).format(instante);
    }

    const caixaMensagem = document.createElement("div");
    caixaMensagem.className = "caixa-mensagem";

    const mensagem = document.createElement("p");
    mensagem.className = "mensagem";
    mensagem.textContent = notificacao.mensagem || "";

    caixaMensagem.appendChild(mensagem);
    artigo.appendChild(tag);
    artigo.appendChild(titulo);
    artigo.appendChild(data);
    artigo.appendChild(caixaMensagem);
    lista.appendChild(artigo);
}

function ordenarNotificacoesComPilha(notificacoes) {
    const pilhaOrdenada = [];

    for (let i = 0; i < notificacoes.length; i++) {
        const notificacao = notificacoes[i];
        const dataNotificacao = Date.parse(notificacao.data_hora);
        const dataAtual = isNaN(dataNotificacao)
            ? Number.NEGATIVE_INFINITY
            : dataNotificacao;
        const pilhaAuxiliar = [];

        while (pilhaOrdenada.length > 0) {
            const topo = pilhaOrdenada[pilhaOrdenada.length - 1];
            const dataTopo = Date.parse(topo.data_hora);
            const dataTopoValida = isNaN(dataTopo)
                ? Number.NEGATIVE_INFINITY
                : dataTopo;

            if (dataTopoValida < dataAtual) {
                break;
            }

            pilhaAuxiliar.push(pilhaOrdenada.pop());
        }

        pilhaOrdenada.push(notificacao);

        while (pilhaAuxiliar.length > 0) {
            pilhaOrdenada.push(pilhaAuxiliar.pop());
        }
    }

    const notificacoesOrdenadas = [];
    while (pilhaOrdenada.length > 0) {
        notificacoesOrdenadas.push(pilhaOrdenada.pop());
    }

    return notificacoesOrdenadas;
}

function obterIdUsuario() {
    const usuarioSalvo = sessionStorage.getItem("usuarioCorrente");
    if (!usuarioSalvo) {
        return 1;
    }

    const usuario = JSON.parse(usuarioSalvo);
    const idUsuario = Number(usuario.id);
    if (!Number.isInteger(idUsuario) || idUsuario < 1) {
        throw new Error("Não foi possível identificar o usuário.");
    }

    return idUsuario;
}

async function buscarLembretesDoUsuario() {
    const resposta = await fetch(
        enderecoApi + "/eventos?id_usuario=" + obterIdUsuario()
    );
    if (!resposta.ok) {
        throw new Error("Não foi possível buscar os lembretes.");
    }

    const eventos = await resposta.json();
    if (!Array.isArray(eventos)) {
        throw new Error("A API retornou lembretes em um formato inválido.");
    }

    return eventos;
}

async function carregarCategoriasLembrete() {
    const resposta = await fetch(enderecoApi + "/tags_notificacao");
    if (!resposta.ok) {
        throw new Error("Não foi possível carregar as categorias dos lembretes.");
    }

    const categorias = await resposta.json();
    if (!Array.isArray(categorias) || categorias.length === 0) {
        throw new Error("Nenhuma categoria de lembrete está cadastrada.");
    }

    const categoriaAtual = campoCategoriaLembrete.value;
    campoCategoriaLembrete.replaceChildren(new Option("Selecione uma categoria", ""));
    const nomes = [...new Set(categorias.map(categoria => categoria.nome).filter(Boolean))];
    nomes.forEach(nome => campoCategoriaLembrete.add(new Option(nome, nome)));

    if (categoriaAtual && !nomes.includes(categoriaAtual)) {
        campoCategoriaLembrete.add(new Option(categoriaAtual, categoriaAtual));
    }
}

function formatarDataLembrete(dataHora) {
    const data = new Date(dataHora);
    if (isNaN(data.getTime())) {
        return "Data a definir";
    }

    return new Intl.DateTimeFormat("pt-BR", {
        day: "2-digit",
        month: "short",
        hour: "2-digit",
        minute: "2-digit"
    }).format(data);
}

function preencherListaEdicao(lembretes) {
    listaEdicao.replaceChildren();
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
        data.textContent = formatarDataLembrete(lembrete.data_hora);

        botao.append(titulo, data);
        botao.addEventListener("click", async () => {
            lembreteEmEdicao = lembrete;
            dialogoSelecaoLembrete.close();
            await abrirFormularioLembrete(lembrete);
        });
        listaEdicao.appendChild(botao);
    });
}

async function abrirFormularioLembrete(lembrete = null) {
    formularioLembrete.reset();
    estadoFormulario.textContent = "";
    lembreteEmEdicao = lembrete;
    tituloFormularioLembrete.textContent = lembrete ? "Editar lembrete" : "Novo lembrete";
    botaoSalvarLembrete.textContent = lembrete ? "Salvar alterações" : "Salvar lembrete";
    botaoSalvarLembrete.disabled = true;
    estadoFormulario.textContent = "Carregando categorias...";
    dialogoFormularioLembrete.showModal();

    try {
        await carregarCategoriasLembrete();
        if (lembrete) {
            if (!Array.from(campoCategoriaLembrete.options).some(
                opcao => opcao.value === lembrete.tag
            )) {
                campoCategoriaLembrete.add(new Option(lembrete.tag, lembrete.tag));
            }
            campoTituloLembrete.value = lembrete.titulo || "";
            campoDescricaoLembrete.value = lembrete.mensagem || "";
            campoCategoriaLembrete.value = lembrete.tag || "";

            const data = new Date(lembrete.data_hora);
            if (!isNaN(data.getTime())) {
                data.setMinutes(data.getMinutes() - data.getTimezoneOffset());
                campoDataLembrete.value = data.toISOString().slice(0, 16);
            }
        }
        estadoFormulario.textContent = "";
        botaoSalvarLembrete.disabled = false;
        campoTituloLembrete.focus();
    } catch (erro) {
        console.error("Erro ao preparar o formulário do lembrete:", erro);
        estadoFormulario.textContent = erro.message;
    }
}

async function abrirSelecaoLembretes() {
    estadoEdicao.textContent = "Carregando lembretes...";
    listaEdicao.replaceChildren();
    dialogoSelecaoLembrete.showModal();

    try {
        const lembretes = await buscarLembretesDoUsuario();
        preencherListaEdicao(lembretes);
    } catch (erro) {
        console.error("Erro ao carregar lembretes para edição:", erro);
        estadoEdicao.textContent = erro.message;
    }
}

async function salvarLembrete(evento) {
    evento.preventDefault();
    if (!formularioLembrete.reportValidity()) {
        return;
    }
    if (!campoTituloLembrete.value.trim() || !campoDescricaoLembrete.value.trim()) {
        estadoFormulario.textContent = "Preencha o título e a descrição do lembrete.";
        return;
    }

    botaoSalvarLembrete.disabled = true;
    estadoFormulario.textContent = "Salvando lembrete...";

    try {
        const dadosLembrete = {
            id_usuario: idUsuarioAtual ?? obterIdUsuario(),
            titulo: campoTituloLembrete.value.trim(),
            mensagem: campoDescricaoLembrete.value.trim(),
            data_hora: new Date(campoDataLembrete.value).toISOString(),
            tag: campoCategoriaLembrete.value
        };

        if (lembreteEmEdicao) {
            const resposta = await fetch(
                enderecoApi + "/eventos/" + encodeURIComponent(lembreteEmEdicao.id),
                {
                    method: "PATCH",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(dadosLembrete)
                }
            );
            if (!resposta.ok) {
                throw new Error("Não foi possível atualizar o lembrete.");
            }
        } else {
            const respostaEvento = await fetch(enderecoApi + "/eventos", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(dadosLembrete)
            });
            if (!respostaEvento.ok) {
                throw new Error("Não foi possível criar o lembrete.");
            }

            const eventoCriado = await respostaEvento.json();
            const respostaNotificacao = await fetch(enderecoApi + "/notificacoes", {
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
            if (!respostaNotificacao.ok) {
                const respostaRemocao = await fetch(
                    enderecoApi + "/eventos/" + encodeURIComponent(eventoCriado.id),
                    { method: "DELETE" }
                );
                if (!respostaRemocao.ok) {
                    throw new Error(
                        "O lembrete foi criado, mas não foi possível vinculá-lo à notificação nem removê-lo."
                    );
                }
                throw new Error("Não foi possível criar a notificação do lembrete.");
            }
        }

        dialogoFormularioLembrete.close();
        await carregarNotificacoes();
    } catch (erro) {
        console.error("Erro ao salvar o lembrete:", erro);
        estadoFormulario.textContent = erro.message;
        botaoSalvarLembrete.disabled = false;
    }
}

async function carregarNotificacoes() {
    lista.innerHTML = "";
    estado.textContent = "Carregando notificações...";
    lista.appendChild(estado);
    nomePerfil.textContent = "Carregando perfil...";
    cargoPerfil.textContent = "";

    try {
        // Lê o usuário salvo no navegador. Se não houver usuário, usa o id 1.
        const idUsuario = obterIdUsuario();
        idUsuarioAtual = idUsuario;

        // Busca o perfil do usuário na API.
        const respostaUsuario = await fetch(
            enderecoApi + "/usuarios/" + idUsuario
        );

        if (!respostaUsuario.ok) {
            throw new Error("Não foi possível buscar o perfil.");
        }

        const usuario = await respostaUsuario.json();
        nomePerfil.textContent = usuario.nome || "Usuário";

        if (usuario.cargo) {
            cargoPerfil.textContent = usuario.cargo;
        }

        // As notificações apontam para eventos; o evento identifica seu usuário.
        const [respostaEventos, respostaNotificacoes] = await Promise.all([
            fetch(enderecoApi + "/eventos?id_usuario=" + idUsuario),
            fetch(enderecoApi + "/notificacoes")
        ]);
        if (!respostaEventos.ok || !respostaNotificacoes.ok) {
            throw new Error("Não foi possível buscar os eventos e as notificações.");
        }

        const [eventos, todasNotificacoes] = await Promise.all([
            respostaEventos.json(),
            respostaNotificacoes.json()
        ]);
        if (!Array.isArray(eventos) || !Array.isArray(todasNotificacoes)) {
            throw new Error("A API retornou notificações em um formato inválido.");
        }

        const eventosPorId = new Map(
            eventos.map(evento => [String(evento.id), evento])
        );
        const eventosPorTitulo = new Map();
        eventos.forEach(evento => {
            const chave = String(evento.titulo || "").trim().toLocaleLowerCase("pt-BR");
            if (!chave) return;
            const correspondentes = eventosPorTitulo.get(chave) || [];
            correspondentes.push(evento);
            eventosPorTitulo.set(chave, correspondentes);
        });

        let notificacoes = todasNotificacoes.flatMap(notificacao => {
            let evento = eventosPorId.get(String(notificacao.id_evento));
            if (!evento && notificacao.titulo) {
                const correspondentes = eventosPorTitulo.get(
                    String(notificacao.titulo).trim().toLocaleLowerCase("pt-BR")
                ) || [];
                if (correspondentes.length === 1) {
                    [evento] = correspondentes;
                }
            }
            return evento
                ? [{ ...notificacao, ...evento, id: notificacao.id, id_evento: evento.id }]
                : [];
        });

        lista.innerHTML = "";

        if (notificacoes.length === 0) {
            const aviso = document.createElement("p");
            aviso.className = "mensagem-vazia";
            aviso.textContent = "Você não tem notificações cadastradas.";
            lista.appendChild(aviso);
        } else {
            notificacoes = ordenarNotificacoesComPilha(notificacoes);

            for (let i = 0; i < notificacoes.length; i++) {
                mostrarNotificacao(notificacoes[i]);
            }
        }
    } catch (erro) {
        console.error("Erro ao carregar os dados:", erro);
        estado.textContent = "Não foi possível carregar as notificações.";
        lista.innerHTML = "";
        lista.appendChild(estado);

        if (nomePerfil.textContent === "Carregando perfil...") {
            nomePerfil.textContent = "Perfil indisponível";
            cargoPerfil.textContent = "Verifique se o servidor está ativo.";
        }
    }
}

botaoAbrir.addEventListener("click", function () {
    popup.showModal();
    carregarNotificacoes();
});

botaoFechar.addEventListener("click", function () {
    popup.close();
});

botaoNovoLembrete.addEventListener("click", function () {
    abrirFormularioLembrete();
});

botaoEditarLembretes.addEventListener("click", function () {
    abrirSelecaoLembretes();
});

formularioLembrete.addEventListener("submit", salvarLembrete);

document.querySelectorAll("[data-fechar-dialog]").forEach(botao => {
    botao.addEventListener("click", function () {
        const dialogo = document.getElementById(botao.dataset.fecharDialog);
        if (dialogo?.open) {
            dialogo.close();
        }
    });
});

dialogoFormularioLembrete.addEventListener("close", function () {
    lembreteEmEdicao = null;
    estadoFormulario.textContent = "";
    botaoSalvarLembrete.disabled = false;
});
