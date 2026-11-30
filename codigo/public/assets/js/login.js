// URL da API
const API_URL =
  window.location.port === "3000" ? "" : "http://localhost:3000";
const RETURN_URL = "../../index.html";
const REGEX_LOGIN = /^[A-Za-z0-9][A-Za-z0-9._-]{2,29}$/;
const MENSAGEM_FORMATO_LOGIN =
  "Use de 3 a 30 caracteres. Comece com uma letra ou número e use apenas letras, números, ponto, hífen ou sublinhado.";

let db_usuarios = [];
let usuarioCorrente = {};

function validarFormatoLogin(login) {
  return REGEX_LOGIN.test(String(login ?? "").trim());
}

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
  const identificador = String(login ?? "").trim();
  if (!validarFormatoLogin(identificador)) return false;

  try {
    const parametros = new URLSearchParams({ login: identificador, senha });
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
    return null;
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
  "Para criar uma conta de monitor, é preciso vincular uma disciplina e informar " +
  "os horários, a capacidade e o local de atendimento. Este formulário ainda não " +
  "permite cadastrar esses dados, então nada foi salvo.";

// Cria apenas usuários com os campos relacionais definidos no modelo atual.
async function addUser(nome, login, senha, email, cargo) {
  const identificador = String(login ?? "").trim();
  if (!validarFormatoLogin(identificador)) {
    alert(MENSAGEM_FORMATO_LOGIN);
    return false;
  }

  if (cargo === "mon") {
    alert(MENSAGEM_MONITORIA_INCOMPLETA);
    return false;
  }

  if (cargo !== "alu") {
    alert("Esse perfil não está disponível para criação de conta agora. Escolha outra opção.");
    return false;
  }

  const novoUsuario = {
    nome,
    login: identificador,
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

    alert("Sua conta está pronta! Entre com seu usuário e senha para continuar.");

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
    alert("Não conseguimos criar sua conta agora. Tente novamente em instantes.");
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
    alert("Essa opção de perfil não está disponível. Escolha outra e tente novamente.");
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

    alert("Seu perfil foi atualizado.");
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
    alert(`Não conseguimos atualizar seu perfil agora.${complemento}`);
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

      const username = document.getElementById("username").value.trim();
      const password = document.getElementById("password").value;

      if (!validarFormatoLogin(username)) {
        alert(MENSAGEM_FORMATO_LOGIN);
        document.getElementById("username").focus();
        return;
      }

      const resultadoLogin = await loginUser(username, password);

      if (resultadoLogin) {
        window.location.href = RETURN_URL;
      } else if (resultadoLogin === false) {
        alert("Não encontramos essa combinação de usuário e senha. Confira os dados e tente de novo.");
      } else {
        alert("Não conseguimos conectar agora. Confira sua conexão e tente novamente.");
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
        alert("Faltam algumas informações. Preencha os campos obrigatórios para continuar.");
        return;
      }

      if (senha !== senha2) {
        alert("As senhas estão diferentes. Confira e tente novamente.");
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
