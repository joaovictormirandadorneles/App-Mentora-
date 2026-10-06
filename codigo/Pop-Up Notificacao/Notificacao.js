const popup = document.querySelector("#notificacoes");
const botaoAbrir = document.querySelector("#abrir-notificacoes");
const botaoFechar = document.querySelector("#fechar-notificacoes");
const lista = document.querySelector(".lista-notificacoes");
const estado = document.querySelector("#estado-notificacoes");
const nomePerfil = document.querySelector("#nome-perfil");
const cargoPerfil = document.querySelector("#cargo-perfil");

let enderecoApi = "http://localhost:3000";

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

async function carregarNotificacoes() {
    lista.innerHTML = "";
    estado.textContent = "Carregando notificações...";
    lista.appendChild(estado);
    nomePerfil.textContent = "Carregando perfil...";
    cargoPerfil.textContent = "";

    try {
        // Lê o usuário salvo no navegador. Se não houver usuário, usa o id 1.
        const usuarioSalvo = sessionStorage.getItem("usuarioCorrente");
        let idUsuario = 1;

        if (usuarioSalvo) {
            const usuario = JSON.parse(usuarioSalvo);
            idUsuario = Number(usuario.id);
        }

        if (isNaN(idUsuario) || idUsuario < 1) {
            throw new Error("Não foi possível identificar o usuário.");
        }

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

        // Busca as notificações desse usuário.
        const respostaNotificacoes = await fetch(
            enderecoApi + "/notificacoes?id_usuario=" + idUsuario
        );

        let notificacoes = [];

        if (respostaNotificacoes.ok) {
            notificacoes = await respostaNotificacoes.json();
        } else if (respostaNotificacoes.status !== 404) {
            throw new Error("Não foi possível buscar as notificações.");
        }

        if (!Array.isArray(notificacoes)) {
            throw new Error("A API retornou notificações em um formato inválido.");
        }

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
