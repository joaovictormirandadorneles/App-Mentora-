document.addEventListener("DOMContentLoaded", () => {
  configurarFluxoAgendamento();
  carregarMonitoresDaDisciplina();
});

const API_MONITORES_REL = "http://localhost:3000/monitores";
const API_USUARIOS = "http://localhost:3000/usuarios";

async function carregarMonitoresDaDisciplina() {
  const container = document.getElementById("container-monitores");

  try {
    const params = new URLSearchParams(window.location.search);
    const idDisciplina =
      params.get("id_disciplina") || params.get("id");

    let urlMonitores = API_MONITORES_REL;
    if (idDisciplina) {
      urlMonitores += `?id_disciplina=${encodeURIComponent(idDisciplina)}`;
    }

    const resposta = await fetch(urlMonitores);
    const monitoresRel = await resposta.json();

    container.innerHTML = "";

    if (monitoresRel.length === 0) {
      container.innerHTML = "<p style='color: white;'>Nenhum monitor encontrado.</p>";
      return;
    }

    for (const rel of monitoresRel) {
      try {
        const resUser = await fetch(`${API_USUARIOS}/${rel.id_monitor}`);
        const usuario = await resUser.json();

        let textoHorario = "Sem horários cadastrados";
        if (rel.monitorias && rel.monitorias.dias && rel.monitorias.dias.length > 0) {
          const prox = rel.monitorias.dias.find(d => !d.concluido) || rel.monitorias.dias[0];
          textoHorario = `Próx: ${prox.dia} (${prox.hora_inicio}h - ${prox.data})`;
        }

        const section = document.createElement("section");
        section.className = "info-monitor";
        section.innerHTML = `
                  <h3>${usuario.nome}</h3>
                  <p class="prox-horario" style="font-size: 0.9em; margin-bottom: 8px;">${textoHorario}</p>
                  <div class="acoes-monitor">
                      <button type="button" class="btn-horarios" data-id="${rel.id}" data-nome="${usuario.nome}">Ver Horários</button>
                      <a href="#" class="btn-mensagem">Mensagem</a>
                      <a href="#" class="btn-perfil">Perfil</a>
                  </div>
              `;
        container.appendChild(section);
      } catch (e) {
        console.error("Erro ao carregar dados do monitor", rel.id_monitor, e);
      }
    }

    document.querySelectorAll(".btn-horarios").forEach((botao) => {
      botao.addEventListener("click", async (e) => {
        const popUpLista = document.getElementById("PopUp-lista-horarios");
        popUpLista.style.display = "flex";

        const idRel = parseInt(e.currentTarget.getAttribute("data-id"));
        const nomeMonitor = e.currentTarget.getAttribute("data-nome");

        document.getElementById("nome-monitor-selecionado").textContent = nomeMonitor;
        document.getElementById("input-monitor").value = idRel;

        await carregarHorarios(idRel);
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

  document.getElementById("btn-fechar-lista").addEventListener("click", () => (popUpLista.style.display = "none"));
  document.getElementById("btn-fechar-agendamento").addEventListener("click", () => (popUpForm.style.display = "none"));
  document.getElementById("btn-voltar-lista").addEventListener("click", () => {
    popUpForm.style.display = "none";
    popUpLista.style.display = "flex";
  });

  document.getElementById("form-novo-agendamento").addEventListener("submit", async (e) => {
    e.preventDefault();

    const idAluno = 1; // shortcut: implementar busca do usuário logado real
    const idRel = parseInt(document.getElementById("input-monitor").value);
    const dataSel = document.getElementById("input-data-agendamento").value;
    const horaSel = document.getElementById("display-horario").value;

    try {
      const resRel = await fetch(`${API_MONITORES_REL}/${idRel}`);
      const rel = await resRel.json();

      const diaIndex = rel.monitorias.dias.findIndex(d => d.data === dataSel && d.hora_inicio === horaSel);

      if (diaIndex !== -1) {
        const dia = rel.monitorias.dias[diaIndex];

        if (dia.inscritos >= dia.capacidade) {
            alert("Esta sessão já atingiu a capacidade máxima.");
            return;
        }

        if (!dia.alunos_inscritos) dia.alunos_inscritos = [];

        if (dia.alunos_inscritos.includes(idAluno)) {
            alert("Você já está inscrito nesta sessão.");
            return;
        }

        dia.alunos_inscritos.push(idAluno);
        dia.inscritos = dia.alunos_inscritos.length;

        const resUpd = await fetch(`${API_MONITORES_REL}/${idRel}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ monitorias: rel.monitorias })
        });

        if (resUpd.ok) {
          alert("Agendamento efetuado com sucesso!");
          popUpForm.style.display = "none";
          document.getElementById("form-novo-agendamento").reset();
          popUpLista.style.display = "flex";
          await carregarHorarios(idRel);
        }
      }
    } catch (erro) {
      console.error("Erro:", erro);
      alert("Ocorreu um erro ao processar o agendamento.");
    }
  });
}

async function carregarHorarios(idRel) {
  const containerDisponibilidades = document.getElementById("container-disponibilidades");
  containerDisponibilidades.innerHTML = "Carregando...";

  const idAluno = 1;

  try {
    const resRel = await fetch(`${API_MONITORES_REL}/${idRel}`);
    const rel = await resRel.json();

    containerDisponibilidades.innerHTML = "";

    const agendamentos = rel.monitorias.dias.filter(d => d.alunos_inscritos && d.alunos_inscritos.includes(idAluno));
    const disponibilidades = rel.monitorias.dias.filter(d => !d.concluido && (!d.alunos_inscritos || !d.alunos_inscritos.includes(idAluno)));

    if (agendamentos.length > 0) {
      containerDisponibilidades.innerHTML += `<h4 style="margin-bottom: 10px;">Meus Agendamentos</h4>`;
      agendamentos.forEach((ag) => {
        const card = document.createElement("div");
        card.style.cssText = "background: #b5b5b5; border: 1px solid #333; margin-bottom: 10px; padding: 15px; display: flex; justify-content: space-between; align-items: center; border-radius: 5px;";
        card.innerHTML = `
                    <div>
                        <strong>Agendado para:</strong> ${ag.data} - <span>${ag.hora_inicio}</span><br>
                        <small>Local: ${ag.local ? `Prédio ${ag.local.id_predio}, Sala ${ag.local.sala}` : 'N/A'}</small>
                    </div>
                    <div>
                        <button class="btn-deletar-agendamento" data-data="${ag.data}" data-hora="${ag.hora_inicio}" style="padding: 5px 8px; cursor: pointer; border: none; border-radius: 3px;">
                            <i class="fa-solid fa-trash"></i>
                        </button>
                        <button class="btn-guardar-link" data-data="${ag.data}" data-hora="${ag.hora_inicio}" style="padding: 5px 8px; cursor: pointer; border: none; border-radius: 3px;">
                            <i class="fa-solid fa-link"></i>
                        </button>
                    </div>
                `;
        containerDisponibilidades.appendChild(card);
      });
    }

    containerDisponibilidades.innerHTML += `<h4 style="margin-top: 20px; margin-bottom: 10px; color: #fff;">Horários Disponíveis</h4>`;
    if (disponibilidades.length === 0) {
      containerDisponibilidades.innerHTML += "<p>Nenhum horário livre.</p>";
    } else {
      disponibilidades.forEach((disp) => {
        const card = document.createElement("div");
        card.style.cssText = "background: #ccc; margin-bottom: 10px; padding: 15px; display: flex; justify-content: space-between; align-items: center; border-radius: 5px;";
        card.innerHTML = `
                    <div>
                        <strong>${disp.dia} (${disp.data})</strong> - <span>${disp.hora_inicio} (${disp.duracao}h)</span><br>
                        <small>Vagas: ${disp.capacidade - (disp.inscritos || 0)}</small>
                    </div>
                    <div>
                        <button class="btn-agendar-slot" data-data="${disp.data}" data-hora="${disp.hora_inicio}" style="padding: 8px 15px; cursor: pointer;">Agendar</button>
                    </div>
                `;
        containerDisponibilidades.appendChild(card);
      });
    }

    document.querySelectorAll(".btn-agendar-slot").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        const dataSel = e.target.getAttribute("data-data");
        const horaSel = e.target.getAttribute("data-hora");
        abrirFormularioAgendamento(dataSel, horaSel);
      });
    });

    document.querySelectorAll(".btn-deletar-agendamento").forEach((btn) => {
      btn.addEventListener("click", async (e) => {
        const dataSel = e.currentTarget.getAttribute("data-data");
        const horaSel = e.currentTarget.getAttribute("data-hora");

        if (confirm("Tem certeza que deseja cancelar este agendamento?")) {
          try {
            const resRel = await fetch(`${API_MONITORES_REL}/${idRel}`);
            const rel = await resRel.json();
            const dia = rel.monitorias.dias.find(d => d.data === dataSel && d.hora_inicio === horaSel);

            if (dia && dia.alunos_inscritos) {
                dia.alunos_inscritos = dia.alunos_inscritos.filter(id => id !== idAluno);
                dia.inscritos = dia.alunos_inscritos.length;

                await fetch(`${API_MONITORES_REL}/${idRel}`, {
                    method: "PATCH",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ monitorias: rel.monitorias })
                });
                alert("Agendamento cancelado!");
                await carregarHorarios(idRel);
            }
          } catch (erro) {
            console.error("Erro ao deletar:", erro);
          }
        }
      });
    });

    document.querySelectorAll(".btn-guardar-link").forEach((botao) => {
      botao.addEventListener("click", (e) => {
        const dataSel = e.currentTarget.getAttribute("data-data");
        const horaSel = e.currentTarget.getAttribute("data-hora");
        abrirModalLink(idRel, dataSel, horaSel);
      });
    });
  } catch (erro) {
    console.error("Erro ao carregar horários:", erro);
    containerDisponibilidades.innerHTML = "<p>Erro ao carregar os dados.</p>";
  }
}

function abrirFormularioAgendamento(data, hora) {
  document.getElementById("PopUp-lista-horarios").style.display = "none";
  document.getElementById("PopUp-agendamento").style.display = "flex";

  document.querySelector("#PopUp-agendamento h3").textContent = "Confirmar Agendamento";
  document.getElementById("form-novo-agendamento").reset();
  document.getElementById("input-id-agendamento-edit").value = "";
  document.getElementById("input-data-agendamento").value = data;
  document.getElementById("display-horario").value = hora;
}

async function abrirModalLink(idRel, data, hora) {
  const popUpLink = document.getElementById("PopUp-link");
  const inputUrl = document.getElementById("input-url-link");

  document.getElementById("input-evento-id-link").value = idRel;
  document.getElementById("input-evento-id-link").setAttribute("data-data", data);
  document.getElementById("input-evento-id-link").setAttribute("data-hora", hora);

  inputUrl.value = "Carregando...";
  if (popUpLink) popUpLink.style.display = "flex";

  try {
    const resposta = await fetch(`${API_MONITORES_REL}/${idRel}`);
    const rel = await resposta.json();
    const dia = rel.monitorias.dias.find(d => d.data === data && d.hora_inicio === hora);
    inputUrl.value = (dia && dia.link) ? dia.link : "";
  } catch (erro) {
    inputUrl.value = "";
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
      const idRel = document.getElementById("input-evento-id-link").value;
      const data = document.getElementById("input-evento-id-link").getAttribute("data-data");
      const hora = document.getElementById("input-evento-id-link").getAttribute("data-hora");
      const urlLink = document.getElementById("input-url-link").value;

      try {
        const resRel = await fetch(`${API_MONITORES_REL}/${idRel}`);
        const rel = await resRel.json();
        const dia = rel.monitorias.dias.find(d => d.data === data && d.hora_inicio === hora);

        if (dia) {
            dia.link = urlLink;
            await fetch(`${API_MONITORES_REL}/${idRel}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ monitorias: rel.monitorias })
            });
            alert("Link guardado!");
            fecharPopUpLink();
            await carregarHorarios(idRel);
        }
      } catch (erro) {
        alert("Erro ao salvar link.");
      }
    });
  }
});
