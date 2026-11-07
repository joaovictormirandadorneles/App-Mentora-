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
    const resposta = await fetch(`${API_URL}/usuarios?login=${encodeURIComponent(login)}&senha=${encodeURIComponent(senha)}`);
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
async function addUser(nome, login, senha, email) {
  const novoUsuario = {
    nome: nome,
    login: login,
    senha: senha,
    email: email,
    cargo: "aluno" 
  };

  try {
    const resposta = await fetch(`${API_URL}/usuarios`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(novoUsuario)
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
async function mudarCargo(idDoUsuario, novoCargo) {
  try {
    const resposta = await fetch(`${API_URL}/usuarios/${idDoUsuario}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ cargo: novoCargo })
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

// Função de Logout
function logoutUser() {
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

      if (!login || !nome || !email || !senha) {
        alert("Preencha todos os campos!");
        return;
      }

      if (senha !== senha2) {
        alert("As senhas informadas não conferem.");
        return;
      }

      // Executa a função que faz o POST na API e já fecha o modal
      await addUser(nome, login, senha, email);
    });
  }
});