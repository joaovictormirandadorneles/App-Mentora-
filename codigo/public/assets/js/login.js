// URL da API
const API_URL =
  window.location.port === "3000" ? "" : "http://localhost:3000";
const RETURN_URL = "../../index.html";

let db_usuarios = [];
let usuarioCorrente = {};

// Carrega todos os usuários da API (GET)
async function carregarUsuarios(callback) {
  try {
    const resposta = await fetch(`${API_URL}/usuarios`);
    if (!resposta.ok) throw new Error("Erro ao carregar usuários");

    db_usuarios = await resposta.json();

    const userSession = localStorage.getItem("usuarioCorrente");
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
    const parametros = new URLSearchParams({ login, senha });
    const resposta = await fetch(`${API_URL}/usuarios?${parametros}`);
    if (!resposta.ok) throw new Error("Erro ao validar login");

    const usuariosEncontrados = await resposta.json();

    if (usuariosEncontrados.length > 0) {
      usuarioCorrente = usuariosEncontrados[0];
      localStorage.setItem("usuarioCorrente", JSON.stringify(usuarioCorrente));
      window.location.href = RETURN_URL;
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

const MENSAGEM_MONITORIA_INCOMPLETA =
  "O cadastro de monitor não está disponível por este formulário: " +
  "o modelo atual exige uma disciplina e monitorias com dia, horários de início " +
  "e término, capacidade e localização (prédio, andar e sala). Nenhum dado foi salvo.";

// Cria apenas usuários com os campos relacionais definidos no modelo atual.
async function addUser(nome, login, senha, email, cargo) {
  if (cargo === "mon") {
    alert(MENSAGEM_MONITORIA_INCOMPLETA);
    return false;
  }

  if (cargo !== "alu") {
    alert("Cargo de cadastro inválido.");
    return false;
  }

  const novoUsuario = {
    nome,
    login,
    senha,
    email,
    cargo,
    periodo: null,
    cursos: [],
    id_disciplinas: [],
  };

  try {
    await requisitarJson(
      `${API_URL}/usuarios`,
      opcoesJson("POST", novoUsuario),
    );

    alert("Usuário salvo com sucesso. Proceda com o login para continuar.");

    const modalElement = document.getElementById("loginModal");
    if (modalElement) {
      bootstrap.Modal.getOrCreateInstance(modalElement).hide();
    }
    const formElement = document.getElementById("register-form");
    if (formElement) {
      formElement.reset();
      const camposMonitor = document.getElementById("campos-monitor");
      if (camposMonitor) camposMonitor.hidden = true;
    }
    return true;
  } catch (erro) {
    console.error("Erro ao cadastrar usuário:", erro);
    alert(`Não foi possível cadastrar o usuário: ${erro.message}`);
    return false;
  }
}

// Atualiza o cargo e remove os relacionamentos de monitor do modelo atual.
async function mudarCargo(idDoUsuario, novoCargo) {
  if (novoCargo === "mon") {
    alert(MENSAGEM_MONITORIA_INCOMPLETA);
    return false;
  }
  if (!["alu", "prof", "adm"].includes(novoCargo)) {
    alert("Cargo inválido.");
    return false;
  }

  const id = encodeURIComponent(idDoUsuario);
  const parametros = new URLSearchParams({ id_monitor: String(idDoUsuario) });
  const alteracoes = [];

  try {
    const [usuario, monitores, disciplinas] = await Promise.all([
      requisitarJson(`${API_URL}/usuarios/${id}`),
      requisitarJson(`${API_URL}/monitores?${parametros}`),
      requisitarJson(`${API_URL}/disciplinas?${parametros}`),
    ]);

    if (usuario.cargo === "mon") {
      for (const disciplina of disciplinas) {
        await requisitarJson(
          `${API_URL}/disciplinas/${encodeURIComponent(disciplina.id)}`,
          opcoesJson("PATCH", { id_monitor: null }),
        );
        alteracoes.push(async () =>
          requisitarJson(
            `${API_URL}/disciplinas/${encodeURIComponent(disciplina.id)}`,
            opcoesJson("PATCH", { id_monitor: disciplina.id_monitor }),
          ),
        );
      }

      for (const monitor of monitores) {
        await requisitarJson(
          `${API_URL}/monitores/${encodeURIComponent(monitor.id)}`,
          { method: "DELETE" },
        );
        alteracoes.push(async () =>
          requisitarJson(
            `${API_URL}/monitores`,
            opcoesJson("POST", monitor),
          ),
        );
      }
    }

    const dadosUsuario = { cargo: novoCargo };
    if (usuario.cargo === "mon") dadosUsuario.id_disciplinas = [];
    await requisitarJson(
      `${API_URL}/usuarios/${id}`,
      opcoesJson("PATCH", dadosUsuario),
    );
    alteracoes.push(async () =>
      requisitarJson(
        `${API_URL}/usuarios/${id}`,
        opcoesJson("PATCH", {
          cargo: usuario.cargo,
          id_disciplinas: usuario.id_disciplinas,
        }),
      ),
    );

    alert("Cargo alterado com sucesso!");
    return true;
  } catch (erro) {
    const errosReversao = [];
    for (const reverter of alteracoes.reverse()) {
      try {
        await reverter();
      } catch (erroReversao) {
        errosReversao.push(erroReversao);
      }
    }

    console.error("Erro ao alterar cargo:", erro);
    const complemento =
      errosReversao.length > 0
        ? ` A reversão também falhou em ${errosReversao.length} operação(ões).`
        : "";
    alert(`Não foi possível alterar o cargo: ${erro.message}.${complemento}`);
    return false;
  }
}

// Função de Logout
function logoutUser() {
  // só tira o login; o tema escolhido continua salvo
  localStorage.removeItem("usuarioCorrente");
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
      document.getElementById("campos-monitor").hidden =
        campoCargo.value !== "mon";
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

      if (!login || !nome || !email || !senha) {
        alert("Preencha todos os campos!");
        return;
      }

      if (senha !== senha2) {
        alert("As senhas informadas não conferem.");
        return;
      }

      if (cargo === "mon") {
        alert(MENSAGEM_MONITORIA_INCOMPLETA);
        return;
      }

      // Executa a função que faz o POST na API e já fecha o modal.
      await addUser(nome, login, senha, email, cargo);
    });
  }
});
