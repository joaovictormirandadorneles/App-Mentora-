document.addEventListener("DOMContentLoaded", () => {
    configurarFluxoAgendamento();
    carregarMonitoresDaDisciplina();
});

const API_DISPONIBILIDADES = "http://localhost:3000/disponibilidades";
const API_AGENDAMENTOS = "http://localhost:3000/agendamentos";
const API_MONITORES = "http://localhost:3000/usuarios?cargo=monitor";

async function carregarMonitoresDaDisciplina() {
    const container = document.getElementById("container-monitores");
    
    try {
        const resposta = await fetch(API_MONITORES);
        const monitores = await resposta.json();
        
        container.innerHTML = ""; // Limpa o container
        
        if (monitores.length === 0) {
            container.innerHTML = "<p style='color: white;'>Nenhum monitor encontrado.</p>";
            return;
        }

        const monitoresComHorarios = await Promise.all(
            monitores.map(async (monitor) => {
                try {
                    const resDisp = await fetch(`${API_DISPONIBILIDADES}?id_monitor=${monitor.id}`);
                    const disponibilidades = await resDisp.json();
                    
                    // Pega o primeiro horário retornado ou define uma mensagem padrão
                    let textoHorario = "Sem horários cadastrados";
                    if (disponibilidades.length > 0) {
                        const prime = disponibilidades[0];
                        textoHorario = `Próx: ${prime.dia_semana} (${prime.hora_inicio}h às ${prime.hora_termino}h)`;
                    }

                    return { ...monitor, proximoHorario: textoHorario };
                } catch (e) {
                    return { ...monitor, proximoHorario: "Erro ao carregar horário" };
                }
            })
        );

        monitoresComHorarios.forEach(monitor => {
            const section = document.createElement("section");
            section.className = "info-monitor";
            section.innerHTML = `
                <h3>${monitor.nome}</h3>
                <p class="prox-horario" style="font-size: 0.9em; margin-bottom: 8px;">${monitor.proximoHorario}</p>
                <div class="acoes-monitor">
                    <button type="button" class="btn-horarios" data-id="${monitor.id}" data-nome="${monitor.nome}">Ver Horários</button>
                    <a href="#" class="btn-mensagem">Mensagem</a>
                    <a href="#" class="btn-perfil">Perfil</a>
                </div>
            `;
            container.appendChild(section);
        });

        // Evento de clique nos botões "Ver Horários" gerados
        document.querySelectorAll(".btn-horarios").forEach(botao => {
            botao.addEventListener("click", async (e) => {
                const popUpLista = document.getElementById("PopUp-lista-horarios");
                popUpLista.style.display = "flex";
                
                const idMonitor = parseInt(e.currentTarget.getAttribute("data-id"));
                const nomeMonitor = e.currentTarget.getAttribute("data-nome");

                document.getElementById("nome-monitor-selecionado").textContent = nomeMonitor;
                document.getElementById("input-monitor").value = idMonitor;

                await carregarHorarios(idMonitor); 
            });
        });

    } catch (erro) {
        console.error("Erro ao carregar monitores:", erro);
        container.innerHTML = "<p style='color: white;'>Erro ao carregar monitores.</p>";
    }
}

function configurarFluxoAgendamento() {
    const popUpLista = document.getElementById("PopUp-lista-horarios");
    const popUpForm = document.getElementById("PopUp-agendamento");

    // Configuração dos botões de fechar e voltar
    document.getElementById("btn-fechar-lista").addEventListener("click", () => popUpLista.style.display = "none");
    document.getElementById("btn-fechar-agendamento").addEventListener("click", () => popUpForm.style.display = "none");
    document.getElementById("btn-voltar-lista").addEventListener("click", () => {
        popUpForm.style.display = "none";
        popUpLista.style.display = "flex";
    });

    // Submissão do formulário
    document.getElementById("form-novo-agendamento").addEventListener("submit", async (e) => {
        e.preventDefault();

        const idAluno = 1; // Mock do aluno logado
        const idMonitor = parseInt(document.getElementById("input-monitor").value);
        const idEdit = document.getElementById("input-id-agendamento-edit").value;

        const dadosAgendamento = {
            id_aluno: idAluno,
            id_monitor: idMonitor,
            codigo_disciplina: "CODIGO-01",
            data: document.getElementById("input-data-agendamento").value,
            horario: document.getElementById("display-horario").value,
            modalidade: document.getElementById("input-modalidade").value,
            status: "Pendente",
            descricao: document.getElementById("input-descricao-agendamento").value
        };

        try {
            let resposta;

            if (idEdit) {
                resposta = await fetch(`${API_AGENDAMENTOS}/${idEdit}`, {
                    method: "PUT",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(dadosAgendamento)
                });
            } else {
                resposta = await fetch(API_AGENDAMENTOS, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(dadosAgendamento)
                });
            }

            if (resposta.ok) {
                alert(idEdit ? "Agendamento atualizado com sucesso!" : "Agendamento efetuado com sucesso!");
                popUpForm.style.display = "none";
                document.getElementById("form-novo-agendamento").reset();

                popUpLista.style.display = "flex";
                await carregarHorarios(idMonitor);
            }
        } catch (erro) {
            console.error("Erro:", erro);
            alert("Ocorreu um erro ao processar o agendamento.");
        }
    });
}

// Função movida para fora para poder ser chamada por qualquer parte do código
async function carregarHorarios(idMonitor) {
    const containerDisponibilidades = document.getElementById("container-disponibilidades");
    containerDisponibilidades.innerHTML = "Carregando...";

    const idAluno = 1;

    try {
        const resAgendamentos = await fetch(`${API_AGENDAMENTOS}?id_monitor=${idMonitor}&id_aluno=${idAluno}`);
        const agendamentos = await resAgendamentos.json();

        const resDisponibilidades = await fetch(`${API_DISPONIBILIDADES}?id_monitor=${idMonitor}`);
        const disponibilidades = await resDisponibilidades.json();

        containerDisponibilidades.innerHTML = "";

        // Renderizar Agendamentos Existentes
        if (agendamentos.length > 0) {
            containerDisponibilidades.innerHTML += `<h4 style="margin-bottom: 10px;">Meus Agendamentos</h4>`;
            agendamentos.forEach(ag => {
                const card = document.createElement("div");
                card.style.cssText = "background: #b5b5b5; border: 1px solid #333; margin-bottom: 10px; padding: 15px; display: flex; justify-content: space-between; align-items: center; border-radius: 5px;";
                card.innerHTML = `
                    <div>
                        <strong>Agendado para:</strong> ${ag.data} - <span>${ag.horario}</span><br>
                        <small>Local: ${ag.modalidade}</small>
                    </div>
                    <div>
                        <button class="btn-editar-agendamento" data-agendamento='${JSON.stringify(ag)}' style="padding: 5px 8px; cursor: pointer; border: none; border-radius: 3px;">
                            <i class="fa-solid fa-pen"></i>
                        </button>
                        <button class="btn-deletar-agendamento" data-id="${ag.id}" style="padding: 5px 8px; cursor: pointer; border: none; border-radius: 3px;">
                            <i class="fa-solid fa-trash"></i> 
                        </button>
                        <button class="btn-guardar-link" data-id="${ag.id}" style="padding: 5px 8px; cursor: pointer; border: none; border-radius: 3px;">
                            <i class="fa-solid fa-link"></i> 
                        </button>
                    </div>
                `;
                containerDisponibilidades.appendChild(card);
            });
        }

        // Renderizar Horários Disponíveis
        containerDisponibilidades.innerHTML += `<h4 style="margin-top: 20px; margin-bottom: 10px; color: #fff;">Horários Disponíveis</h4>`;
        if (disponibilidades.length === 0) {
            containerDisponibilidades.innerHTML += "<p>Nenhum horário livre.</p>";
        } else {
            disponibilidades.forEach(disp => {
                const card = document.createElement("div");
                card.style.cssText = "background: #ccc; margin-bottom: 10px; padding: 15px; display: flex; justify-content: space-between; align-items: center; border-radius: 5px;";
                card.innerHTML = `
                    <div>
                        <strong>${disp.dia_semana}</strong> - <span>${disp.hora_inicio} às ${disp.hora_termino}</span><br>
                        <small>Disponível para agendamento</small>
                    </div>
                    <div>
                        <button class="btn-agendar-slot" data-hora="${disp.hora_inicio}" style="padding: 8px 15px; cursor: pointer;">Agendar</button>
                    </div>
                `;
                containerDisponibilidades.appendChild(card);
            });
        }

        // Eventos dos botões dos cards
        document.querySelectorAll(".btn-agendar-slot").forEach(btn => {
            btn.addEventListener("click", (e) => {
                const horaSelecionada = e.target.getAttribute("data-hora");
                abrirFormularioAgendamento(horaSelecionada, null);
            });
        });

        document.querySelectorAll(".btn-editar-agendamento").forEach(btn => {
            btn.addEventListener("click", (e) => {
                const dadosAgendamento = JSON.parse(e.currentTarget.getAttribute("data-agendamento"));
                abrirFormularioAgendamento(dadosAgendamento.horario, dadosAgendamento);
            });
        });

        document.querySelectorAll(".btn-deletar-agendamento").forEach(btn => {
            btn.addEventListener("click", async (e) => {
                const idAgendamento = e.currentTarget.getAttribute("data-id");

                if (confirm("Tem certeza que deseja cancelar este agendamento?")) {
                    try {
                        const resposta = await fetch(`${API_AGENDAMENTOS}/${idAgendamento}`, {
                            method: "DELETE"
                        });

                        if (resposta.ok) {
                            alert("Agendamento cancelado com sucesso!");
                            await carregarHorarios(idMonitor);
                        }
                    } catch (erro) {
                        console.error("Erro ao deletar:", erro);
                        alert("Erro ao tentar cancelar o agendamento.");
                    }
                }
            });
        });

        document.querySelectorAll(".btn-guardar-link").forEach(botao => {
            botao.addEventListener("click", (e) => {
                const id = e.currentTarget.getAttribute("data-id");
                abrirModalLink(id);
            });
        });

    } catch (erro) {
        console.error("Erro ao carregar horários:", erro);
        containerDisponibilidades.innerHTML = "<p>Erro ao carregar os dados.</p>";
    }
}

function abrirFormularioAgendamento(hora, dadosAgendamentoExistente) {
    document.getElementById("PopUp-lista-horarios").style.display = "none";
    document.getElementById("PopUp-agendamento").style.display = "flex";

    if (dadosAgendamentoExistente) {
        document.querySelector("#PopUp-agendamento h3").textContent = "Editar Agendamento";
        document.getElementById("input-id-agendamento-edit").value = dadosAgendamentoExistente.id;
        document.getElementById("input-data-agendamento").value = dadosAgendamentoExistente.data;
        document.getElementById("display-horario").value = dadosAgendamentoExistente.horario;
        document.getElementById("input-modalidade").value = dadosAgendamentoExistente.modalidade;
        document.getElementById("input-descricao-agendamento").value = dadosAgendamentoExistente.descricao;
    } else {
        document.querySelector("#PopUp-agendamento h3").textContent = "Confirmar Agendamento";
        document.getElementById("form-novo-agendamento").reset();
        document.getElementById("input-id-agendamento-edit").value = "";

        const dataHoje = new Date().toISOString().split('T')[0];
        document.getElementById("input-data-agendamento").value = dataHoje;
        document.getElementById("display-horario").value = hora;
    }
}

async function abrirModalLink(idAgendamento) {
    const popUpLink = document.getElementById("PopUp-link");
    const inputUrl = document.getElementById("input-url-link");
    
    document.getElementById("input-evento-id-link").value = idAgendamento;
    inputUrl.value = "Carregando..."; // Feedback visual enquanto busca

    if (popUpLink) popUpLink.style.display = "flex";

    try {
        // Busca os dados do agendamento atual no servidor
        const resposta = await fetch(`${API_AGENDAMENTOS}/${idAgendamento}`);
        if (!resposta.ok) throw new Error("Erro ao carregar dados do agendamento.");
        
        const agendamento = await resposta.json();

        // Se já existir um link salvo, preenche o input. Se não, deixa vazio.
        inputUrl.value = agendamento.link ? agendamento.link : "";
    } catch (erro) {
        console.error(erro);
        inputUrl.value = "";
        alert("Não foi possível carregar o link salvo.");
    }
}

document.addEventListener("DOMContentLoaded", () => {
    const popUpLink = document.getElementById("PopUp-link");
    const btnFechar = document.getElementById("btn-fechar-PopUp-link");
    const btnCancelar = document.getElementById("btn-cancelar-link");
    const formLink = document.getElementById("form-guardar-link");

    const fecharPopUpLink = () => {
        if (popUpLink) popUpLink.style.display = "none";
        if (formLink) formLink.reset();
    };

    if (btnFechar) btnFechar.addEventListener("click", fecharPopUpLink);
    if (btnCancelar) btnCancelar.addEventListener("click", fecharPopUpLink);

    if (formLink) {
        formLink.addEventListener("submit", async (e) => {
            e.preventDefault();
            const id = document.getElementById("input-evento-id-link").value;
            const urlLink = document.getElementById("input-url-link").value;

            try {
                // 1. Busca o evento atual para não perder os outros dados
                const respostaBusca = await fetch(`${API_AGENDAMENTOS}/${id}`);
                if (!respostaBusca.ok) throw new Error("Erro ao buscar evento.");
                const evento = await respostaBusca.json();

                // 2. Adiciona o link ao objeto do evento
                evento.link = urlLink;

                // 3. Atualiza no db.json via PUT
                const respostaAtualizacao = await fetch(`${API_AGENDAMENTOS}/${id}`, {
                    method: "PUT",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(evento)
                });

                if (!respostaAtualizacao.ok) throw new Error("Erro ao salvar o link.");

                alert("Link guardado com sucesso!");
                fecharPopUpLink();
                carregarEventos(); // Recarrega os cards para exibir o link
            } catch (erro) {
                console.error(erro);
                alert("Não foi possível salvar o link.");
            }
        });
    }
});