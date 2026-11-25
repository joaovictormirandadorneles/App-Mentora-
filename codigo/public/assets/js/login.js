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

// Cadastra o usuário no banco de dados da API via POST
async function addUser(nome, login, senha, email, cargo, dias, carga) {
  const novoUsuario = {
    nome: nome,
    login: login,
    senha: senha,
    email: email,
    cargo: cargo,
  };

  // só monitor tem dias da semana e carga horária
  if (cargo === "mon") {
    novoUsuario.dias_semana = dias;
    novoUsuario.carga_horaria = carga;
  }

  try {
    const resposta = await fetch(`${API_URL}/usuarios`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(novoUsuario),
    });

    if (resposta.ok) {
      alert("Usuário salvo com sucesso. Proceda com o login para continuar.");

      // Oculta a janela modal e limpa o formulário automaticamente
      const modalElement = document.getElementById("loginModal");
      if (modalElement) {
        bootstrap.Modal.getOrCreateInstance(modalElement).hide();
      }
      const formElement = document.getElementById("register-form");
      if (formElement) {
        formElement.reset();
        document.getElementById("campos-monitor").hidden = true;
      }
    } else {
      alert("Erro ao cadastrar usuário na API.");
    }
  } catch (erro) {
    console.error("Erro no POST:", erro);
    alert("Não foi possível conectar ao servidor.");
  }
}

// Atualiza o cargo de um usuário via PATCH (Usado por admin)
async function mudarCargo(idDoUsuario, novoCargo, dias, carga) {
  // quem deixa de ser monitor perde os dias e a carga horária
  const dados = { cargo: novoCargo, dias_semana: null, carga_horaria: null };
  if (novoCargo === "mon") {
    dados.dias_semana = dias;
    dados.carga_horaria = carga;
  }

  try {
    const resposta = await fetch(`${API_URL}/usuarios/${idDoUsuario}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(dados),
    });

    if (resposta.ok) {
      alert("Cargo alterado com sucesso!");
    } else {
      alert("Erro ao alterar o cargo do usuário.");
    }
  } catch (erro) {
    console.error("Erro no PATCH:", erro);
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
