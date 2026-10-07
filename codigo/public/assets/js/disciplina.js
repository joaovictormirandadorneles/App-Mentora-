document.addEventListener("DOMContentLoaded", () => {
    carregarEventos();
});

const API_EVENTOS = "http://localhost:3000/notificacoes";

async function carregarEventos() {
    const container = document.getElementById("eventos-container");

    try {
        const resposta = await fetch(API_EVENTOS);

        if (!resposta.ok) {
            throw new Error(`Erro na requisição: ${resposta.status}`);
        }

        const eventos = await resposta.json();
        container.innerHTML = "";

        if (eventos.length === 0) {
            container.innerHTML = "<p>Nenhum evento encontrado.</p>";
            return;
        }

        eventos.forEach(evento => {
            const card = document.createElement("div");
            card.classList.add("card-evento");

            const dataObj = new Date(evento.data_hora);
            const dataFormatada = dataObj.toLocaleDateString("pt-BR");
            const horaFormatada = dataObj.toLocaleTimeString("pt-BR", { 
                hour: '2-digit', 
                minute: '2-digit' 
            });

            card.innerHTML = `
                <div class="card-header">
                    <h3>${evento.titulo}</h3>
                    <span class="data-evento">${dataFormatada} às ${horaFormatada}</span>
                </div>
                <p class="descricao-evento">${evento.mensagem}</p>
            `;

            container.appendChild(card);
        });

    } catch (erro) {
        console.error("Erro ao carregar eventos:", erro);
        container.innerHTML = "<p>Erro ao carregar os eventos. Verifique se o JSON Server está rodando.</p>";
    }
}