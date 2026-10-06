const popupNotificacoes = document.getElementById("notificacoes");
const botaoAbrirNotificacoes = document.getElementById("abrir-notificacoes");
const botaoFecharNotificacoes = document.getElementById("fechar-notificacoes");
const listaNotificacoes = document.querySelector(".lista-notificacoes");
const estadoNotificacoes = document.getElementById("estado-notificacoes");

function mostrarNotificacao(notificacao) {
    const artigo = document.createElement("article");
    artigo.className = "notificacao";

    const tag = document.createElement("span");
    tag.className = "tag";
    tag.textContent = notificacao.tag || "aviso";

    const mensagem = document.createElement("p");
    mensagem.className = "mensagem";
    mensagem.textContent = notificacao.mensagem;

    const caixaMensagem = document.createElement("div");
    caixaMensagem.className = "caixa-mensagem";
    caixaMensagem.append(mensagem);

    artigo.append(tag, caixaMensagem);
    listaNotificacoes.appendChild(artigo);
}

async function carregarNotificacoes() {
    try {
        const usuarioSalvo = sessionStorage.getItem("usuarioCorrente");
        const idUsuario = usuarioSalvo ? JSON.parse(usuarioSalvo).id : 1;

        if (!idUsuario) {
            throw new Error("Não foi possível identificar o usuário.");
        }

        const resposta = await fetch("./Notificaxao.json");

        if (!resposta.ok) {
            throw new Error(`Erro ao buscar os dados: ${resposta.status}`);
        }

        const dados = await resposta.json();
        if (!Array.isArray(dados.usuarios) || !Array.isArray(dados.notificacoes)) {
            throw new Error("O arquivo JSON não tem os dados esperados.");
        }

        const usuario = dados.usuarios.find((item) => item.id === idUsuario);
        const notificacoesDoUsuario = dados.notificacoes.filter(
            (item) => item.id_usuario === idUsuario
        );

        if (!usuario) {
            throw new Error("O usuário não foi encontrado no arquivo JSON.");
        }

        document.getElementById("nome-perfil").textContent = usuario.nome;
        document.getElementById("cargo-perfil").textContent = usuario.cargo;

        estadoNotificacoes.remove();

        if (notificacoesDoUsuario.length === 0) {
            const aviso = document.createElement("p");
            aviso.className = "mensagem-vazia";
            aviso.textContent = "Você não tem notificações.";
            listaNotificacoes.appendChild(aviso);
            return;
        }

        notificacoesDoUsuario.forEach(mostrarNotificacao);
    } catch (erro) {
        console.error("Não foi possível carregar as notificações:", erro);
        estadoNotificacoes.textContent = "Não foi possível carregar as notificações.";
    }
}

botaoAbrirNotificacoes.addEventListener("click", () => {
    popupNotificacoes.showModal();
});

botaoFecharNotificacoes.addEventListener("click", () => {
    popupNotificacoes.close();
});

carregarNotificacoes();
