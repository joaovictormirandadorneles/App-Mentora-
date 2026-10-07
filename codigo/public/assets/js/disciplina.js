document.addEventListener("DOMContentLoaded", () => {
    carregarNotificacoesComoEventos();
});

const API_NOTIFICACOES = "http://localhost:3000/notificacoes";

async function carregarNotificacoesComoEventos() {
    const container = document.getElementById("eventos-container");

    try {
        const resposta = await fetch(API_NOTIFICACOES);

        if (!resposta.ok) {
            throw new Error(`Erro na requisição: ${resposta.status}`);
        }

        const notificacoes = await resposta.json();
        container.innerHTML = "";

        if (notificacoes.length === 0) {
            container.innerHTML = "<p>Nenhuma notificação encontrada.</p>";
            return;
        }

        notificacoes.forEach(notificacao => {
            const card = document.createElement("div");
            card.classList.add("card-evento");

            const dataObj = new Date(notificacao.data_hora);
            const dataFormatada = dataObj.toLocaleDateString("pt-BR");
            const horaFormatada = dataObj.toLocaleTimeString("pt-BR", { 
                hour: '2-digit', 
                minute: '2-digit' 
            });

            card.innerHTML = `
                <div class="card-header">
                    <h3>${notificacao.titulo}</h3>
                    <span class="data-evento">${dataFormatada} às ${horaFormatada}</span>
                </div>
                <p class="descricao-evento">${notificacao.mensagem}</p>
            `;

            container.appendChild(card);
        });

    } catch (erro) {
        console.error("Erro ao carregar notificações:", erro);
        container.innerHTML = "<p>Erro ao carregar as notificações. Verifique se o JSON Server está rodando.</p>";
    }
}