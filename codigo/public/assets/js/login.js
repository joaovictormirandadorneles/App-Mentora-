// URL da API
const API_URL = "http://localhost:3000";
const RETURN_URL = "../../index.html";

let db_usuarios = [];
let usuarioCorrente = {};

// Carrega todos os usuários da API (GET)
async function carregarUsuarios(callback) {
  try {
    const resposta = await fetch(`${API_URL}/usuarios`);
    if (!resposta.ok) throw new Error("Erro ao carregar usuários");

    db_usuarios = await resposta.json();

    const userSession = sessionStorage.getItem("usuarioCorrente");
    if (userSession) {
      usuarioCorrente = JSON.parse(userSession);
    }

    if (callback && typeof callback === "function") {
      callback();
    }
  } catch (erro) {
    console.error("Erro na comunicação com a API:", erro);
  }
}

// Valida o login consultando a API
async function loginUser(login, senha) {
  try {
    const resposta = await fetch(
      `${API_URL}/usuarios?login=${login}&senha=${senha}`,
    );
    if (!resposta.ok) throw new Error("Erro ao validar login");

    const usuariosEncontrados = await resposta.json();

    if (usuariosEncontrados.length > 0) {
      usuarioCorrente = usuariosEncontrados[0];
      sessionStorage.setItem("usuarioCorrente", JSON.stringify(usuarioCorrente));
      return true;
    }
    return false;
  } catch (erro) {
    console.error("Erro no login:", erro);
    return false;
  }
}

async function requisitarJson(url, opcoes) {
  const resposta = await fetch(url, opcoes);
  if (!resposta.ok) {
    throw new Error(`Erro HTTP ${resposta.status} em ${url}`);
  }
  if (resposta.status === 204) return null;
  return resposta.json();
}

function opcoesJson(method, dados) {
  return {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(dados),
  };
}

function criarRelacaoMonitor(idMonitor, dias, carga) {
  const diasValidos = Array.isArray(dias)
    ? [...new Set(dias.map((dia) => String(dia).trim()).filter(Boolean))]
    : [];
  const cargaValida = Number(carga);
  if (diasValidos.length === 0 || !Number.isFinite(cargaValida) || cargaValida <= 0) {
    throw new Error("Monitor precisa informar dias da semana e carga horária.");
  }

  return {
    id_monitor: Number(idMonitor),
    id_disciplina: null,
    descricao: "",
    carga_horaria: cargaValida,
    dias_semana: diasValidos,
    horas_concluidas: 0,
    monitorias: { dias: [] },
  };
}

async function restaurarRelacoesMonitor(relacoes) {
  const erros = [];
  for (const relacao of relacoes) {
    try {
      await requisitarJson(
        `${API_URL}/monitores`,
        opcoesJson("POST", relacao),
      );
    } catch (erro) {
      erros.push(erro);
    }
  }
  return erros;
}

// Cadastra usuário e, para monitores, cria a relação depois que a API atribui o ID.
async function addUser(nome, login, senha, email, cargo, dias, carga) {
  const novoUsuario = {
    nome,
    login,
    senha,
    email,
    cargo,
    cursos: [],
    id_disciplinas: [],
  };

  let usuarioCriado = null;
  try {
    usuarioCriado = await requisitarJson(
      `${API_URL}/usuarios`,
      opcoesJson("POST", novoUsuario),
    );
    if (usuarioCriado?.id === undefined || usuarioCriado?.id === null) {
      throw new Error("A API não retornou o ID do usuário criado.");
    }

    if (cargo === "mon") {
      try {
        await requisitarJson(
          `${API_URL}/monitores`,
          opcoesJson(
            "POST",
            criarRelacaoMonitor(usuarioCriado.id, dias, carga),
          ),
        );
      } catch (erroRelacao) {
        try {
          await requisitarJson(
            `${API_URL}/usuarios/${encodeURIComponent(usuarioCriado.id)}`,
            { method: "DELETE" },
          );
        } catch (erroReversao) {
          throw new Error(
            `Falha ao criar a relação do monitor (${erroRelacao.message}); ` +
              `também não foi possível remover o usuário criado (${erroReversao.message}).`,
          );
        }
        throw erroRelacao;
      }
    }

    alert("Usuário salvo com sucesso. Proceda com o login para continuar.");

    const modalElement = document.getElementById("loginModal");
    if (modalElement) {
      bootstrap.Modal.getOrCreateInstance(modalElement).hide();
    }
    const formElement = document.getElementById("register-form");
    if (formElement) {
      formElement.reset();
      document.getElementById("campos-monitor").hidden = true;
    }
  } catch (erro) {
    console.error("Erro ao cadastrar usuário:", erro);
    alert(`Não foi possível cadastrar o usuário: ${erro.message}`);
  }
}

// Atualiza o cargo e mantém o vínculo de monitor sincronizado com /monitores.
async function mudarCargo(idDoUsuario, novoCargo, dias, carga) {
  const id = encodeURIComponent(idDoUsuario);
  const dadosUsuario = {
    cargo: novoCargo,
    dias_semana: null,
    carga_horaria: null,
  };

  try {
    const [, relacoes] = await Promise.all([
      requisitarJson(`${API_URL}/usuarios/${id}`),
      requisitarJson(`${API_URL}/monitores?id_monitor=${id}`),
    ]);

    if (novoCargo === "mon") {
      let relacaoCriada = null;
      if (relacoes.length === 0) {
        relacaoCriada = await requisitarJson(
          `${API_URL}/monitores`,
          opcoesJson(
            "POST",
            criarRelacaoMonitor(idDoUsuario, dias, carga),
          ),
        );
      }

      try {
        await requisitarJson(
          `${API_URL}/usuarios/${id}`,
          opcoesJson("PATCH", dadosUsuario),
        );
      } catch (erroUsuario) {
        if (relacaoCriada?.id !== undefined && relacaoCriada?.id !== null) {
          try {
            await requisitarJson(
              `${API_URL}/monitores/${encodeURIComponent(relacaoCriada.id)}`,
              { method: "DELETE" },
            );
          } catch (erroReversao) {
            throw new Error(
              `Falha ao atualizar o usuário (${erroUsuario.message}); ` +
                `também não foi possível remover a relação criada (${erroReversao.message}).`,
            );
          }
        }
        throw erroUsuario;
      }
    } else {
      const relacoesRemovidas = [];
      try {
        for (const relacao of relacoes) {
          await requisitarJson(
            `${API_URL}/monitores/${encodeURIComponent(relacao.id)}`,
            { method: "DELETE" },
          );
          relacoesRemovidas.push(relacao);
        }
        await requisitarJson(
          `${API_URL}/usuarios/${id}`,
          opcoesJson("PATCH", dadosUsuario),
        );
      } catch (erroOperacao) {
        const errosReversao = await restaurarRelacoesMonitor(relacoesRemovidas);
        if (errosReversao.length > 0) {
          throw new Error(
            `Falha ao alterar o cargo (${erroOperacao.message}); ` +
              `não foi possível restaurar ${errosReversao.length} relação(ões) de monitor.`,
          );
        }
        throw erroOperacao;
      }
    }

    alert("Cargo alterado com sucesso!");
  } catch (erro) {
    console.error("Erro ao alterar cargo:", erro);
    alert(`Não foi possível alterar o cargo: ${erro.message}`);
  }
}

// Pega os dias da semana que estão marcados no cadastro
function pegarDiasMarcados() {
  const dias = [];
  document.querySelectorAll("#dias-semana input:checked").forEach((caixa) => {
    dias.push(caixa.value);
  });
  return dias;
}

// Função de Logout
function logoutUser() {
  // só tira o login; o tema escolhido continua salvo
  sessionStorage.removeItem("usuarioCorrente");
  window.location.href = "login.html";
}

document.addEventListener("DOMContentLoaded", () => {
  // Clicar no botão de Login
  const loginForm = document.getElementById("login-form");
  if (loginForm) {
    loginForm.addEventListener("submit", async function (event) {
      event.preventDefault();

      const username = document.getElementById("username").value;
      const password = document.getElementById("password").value;

      const resultadoLogin = await loginUser(username, password);

      if (resultadoLogin) {
        window.location.href = RETURN_URL;
      } else {
        alert("Usuário ou senha incorretos");
      }
    });
  }

  // Só mostra dias e carga horária quando o cargo escolhido é monitor
  const campoCargo = document.getElementById("txt_cargo");
  if (campoCargo) {
    campoCargo.addEventListener("change", () => {
      document.getElementById("campos-monitor").hidden = campoCargo.value !== "mon";
    });
  }

  // Clicar no botão "Salvar" do Cadastro
  const btnSalvar = document.getElementById("btn_salvar");
  if (btnSalvar) {
    btnSalvar.addEventListener("click", async function (event) {
      event.preventDefault();

      const login = document.getElementById("txt_login").value;
      const nome = document.getElementById("txt_nome").value;
      const email = document.getElementById("txt_email").value;
      const senha = document.getElementById("txt_senha").value;
      const senha2 = document.getElementById("txt_senha2").value;
      const cargo = document.getElementById("txt_cargo").value;
      const dias = pegarDiasMarcados();
      const carga = Number(document.getElementById("txt_carga").value);

      if (!login || !nome || !email || !senha) {
        alert("Preencha todos os campos!");
        return;
      }

      if (senha !== senha2) {
        alert("As senhas informadas não conferem.");
        return;
      }

      // monitor precisa dizer em quais dias atende e quantas horas por semana
      if (cargo === "mon" && (dias.length === 0 || carga <= 0)) {
        alert("Monitor precisa marcar os dias da semana e a carga horária.");
        return;
      }

      // Executa a função que faz o POST na API e já fecha o modal
      await addUser(nome, login, senha, email, cargo, dias, carga);
    });
  }
});
