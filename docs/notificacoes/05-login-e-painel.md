# Login/cadastro e painel de notificações

## Login e cadastro (`public/login.html`, `assets/js/login.js`)

| Função | Responsabilidade | HTTP |
|---|---|---|
| `validarFormatoLogin` | Valida o formato do login | — |
| `carregarUsuarios` | Carrega usuários e lê a sessão | GET `/usuarios` |
| `loginUser` | Autentica e grava `usuarioCorrente` no `localStorage` | GET `/usuarios?login=&senha=` |
| `addUser` | Cria conta de aluno | POST `/usuarios` |
| `mudarCargo` | Altera cargo; recusa promover a monitor | GET/PATCH/DELETE |
| `logoutUser` | Remove a sessão | — |

```js
// login.js: o login só grava a sessão local; não atualiza `logado` nem `hora_login`
localStorage.setItem("usuarioCorrente", JSON.stringify(usuarioCorrente));
```

### Notificações no login

| Ação | Notificação hoje | Proposta |
|---|---|---|
| Cadastro | Nenhuma | Boas-vindas privada (`id_destinatario` = novo usuário) |
| Novo monitor vinculado a disciplina | Fluxo bloqueado no código | Global da disciplina: "Novo monitor: Fulano" |

## Painel de notificações (`assets/js/notificacoes.js`)

Presente em `index.html`, `home.html`, `disciplina.html` e `dm.html` por
meio de botões com `data-notificacoes-trigger`.

| Função | Responsabilidade |
|---|---|
| `nomesDeTags` | Lista as tags de um grupo de `/tags` |
| `ehLembrete`, `lembreteParaTarefa` | Reconhece e adapta lembretes pessoais (usadas por `mentora.js`) |
| `validarNotificacao`, `destinatarioValido` | Regras global/privado |
| `usuarioInscrito`, `notificacaoVisivel` | Filtro de visibilidade |
| `categoriaNotificacao` | Classifica para os filtros |
| `obterUsuarioAtual` | Busca `/usuarios/:id` para ter `id_disciplinas` atualizado |
| `carregarNotificacoes` | Carrega notificações e tags e aplica o filtro de visibilidade |
| `renderNotificacao` | Desenha o card e alterna lida/não lida |
| `iniciar` | Liga botões e filtros no `DOMContentLoaded` |

`ehLembrete` é estrito: exige tag `privado`, autor igual ao usuário e
destinatário `null` ou igual ao autor, além de `silencioso` ou tag de
lembrete. Um privado de outro autor com `silencioso` não vira lembrete.

A API é global (`GET /notificacoes`) e o filtro é feito no navegador: isso
**não é controle de acesso** — qualquer cliente consegue ler todas as
notificações pela API.

## Mapa de codependência

```mermaid
flowchart LR
  LH["login.html"] --> LJ["login.js"]
  LJ -->|"GET POST PATCH"| USR[("usuarios")]
  LJ -->|"PATCH id_monitor"| DSC[("disciplinas")]
  LJ -->|DELETE| MNT[("monitores")]
  LJ -->|"localStorage usuarioCorrente"| SES(("sessao"))

  IDX["index.html"] --> NOT["notificacoes.js"]
  HOM["home.html"] --> NOT
  DSP["disciplina.html"] --> NOT
  DMH["dm.html"] --> NOT
  NOT -->|ler| SES
  NOT -->|"GET /usuarios/:id"| USR
  NOT -->|"GET PATCH status"| NDB[("notificacoes")]
  NOT -->|GET| TAG[("tags")]
  NOT --> CSS["notificacoes.css"]
  MEN["mentora.js"] -->|"ehLembrete, lembreteParaTarefa"| NOT
  TST["tests/notificacoes.test.js"] -->|"module.exports"| NOT
```

## Riscos específicos

- **Sessão local:** o usuário em `localStorage` pode estar desatualizado;
  por isso o painel consulta `/usuarios/:id`.
- **URL fixa:** `API_URL = "https://mentora-a3zu.onrender.com"`.
- **Sem autorização:** o login compara `senha` em texto puro pela API.
- **Cadastro de monitor incompleto:** a UI oferece a opção, mas o código a
  recusa por falta de vínculo, horário, capacidade e local.
