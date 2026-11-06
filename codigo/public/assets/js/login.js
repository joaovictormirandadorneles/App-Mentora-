// Redirecionamento após o login
const RETURN_URL = 'index.html'; 

// Variáveis globais do banco de dados local
let db_usuarios = [];
let usuarioCorrente = {};

// 1. Inicializa o banco de dados simulado no localStorage
function initDB() {
  let db = localStorage.getItem('db_usuarios');
  if (!db) {
    // Cria a conta do Admin por padrão se o banco estiver vazio
    db_usuarios = [
      { 
        nome: "Administrador", 
        login: "admin", 
        senha: "123", 
        email: "admin@mentora.com",
        cargo: "admin"
      }
    ];
    localStorage.setItem('db_usuarios', JSON.stringify(db_usuarios));
  } else {
    db_usuarios = JSON.parse(db);
  }
}

// 2. Valida se o login e a senha estão corretos
function loginUser(login, senha) {
  initDB();
  for (let i = 0; i < db_usuarios.length; i++) {
    let user = db_usuarios[i];
    if (user.login === login && user.senha === senha) {
      usuarioCorrente = user;
      // Salva a sessão do usuário logado
      sessionStorage.setItem('usuarioCorrente', JSON.stringify(usuarioCorrente));
      return true;
    }
  }
  return false;
}

// 3. Cadastra o novo usuário FORÇANDO o cargo como "aluno"
function addUser(nome, login, senha, email) {
  initDB();
  let novoUsuario = { 
    nome: nome, 
    login: login, 
    senha: senha, 
    email: email,
    cargo: "aluno" // <-- Regra: todo mundo entra como aluno
  };
  db_usuarios.push(novoUsuario);
  localStorage.setItem('db_usuarios', JSON.stringify(db_usuarios));
}

// 4. Permite ao Admin alterar o cargo de um usuário (usado no login2.html)
function mudarCargo(loginDoUsuario, novoCargo) {
  initDB();
  for (let i = 0; i < db_usuarios.length; i++) {
    if (db_usuarios[i].login === loginDoUsuario) {
      db_usuarios[i].cargo = novoCargo;
    }
  }
  localStorage.setItem('db_usuarios', JSON.stringify(db_usuarios));
  alert("Cargo alterado com sucesso!");
}

// 5. Função de logout
function logoutUser() {
  sessionStorage.removeItem('usuarioCorrente');
  window.location.href = 'login.html';
}

// 6. Carrega os dados da sessão (usado nas páginas protegidas)
function carregarUsuarios(callback) {
  initDB();
  let userSession = sessionStorage.getItem('usuarioCorrente');
  
  if (userSession) {
    usuarioCorrente = JSON.parse(userSession);
  } else {
    window.location.href = 'login.html';
    return;
  }
  
  if (callback && typeof callback === 'function') {
    callback();
  }
}

// Escuta os eventos dos formulários assim que a tela carregar
document.addEventListener('DOMContentLoaded', () => {
  initDB();

  // Evento de Login
  const loginForm = document.getElementById('login-form');
  if (loginForm) {
    loginForm.addEventListener('submit', function (event) {
      event.preventDefault();
      let username = document.getElementById('username').value;
      let password = document.getElementById('password').value;

      if (loginUser(username, password)) {
        window.location.href = RETURN_URL;
      } else {
        alert('Usuário ou senha incorretos');
      }
    });
  }

  // Evento de Cadastro (Botão do Modal)
  const btnSalvar = document.getElementById('btn_salvar');
  if (btnSalvar) {
    btnSalvar.addEventListener('click', function (event) {
      event.preventDefault();
      let login = document.getElementById('txt_login').value;
      let nome = document.getElementById('txt_nome').value;
      let email = document.getElementById('txt_email').value;
      let senha = document.getElementById('txt_senha').value;
      let senha2 = document.getElementById('txt_senha2').value;

      if (senha !== senha2) {
        alert('As senhas informadas não conferem.');
        return;
      }

      // Adiciona o usuário com cargo de aluno
      addUser(nome, login, senha, email);

      alert('Conta criada com sucesso! Você foi cadastrado como ALUNO. Proceda com o login.');

      // Oculta a janela modal e limpa os campos
      bootstrap.Modal.getOrCreateInstance(document.getElementById('loginModal')).hide();
      document.getElementById('register-form').reset();
    });
  }
});