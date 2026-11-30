# Tela: Disciplina

Arquivos: `public/disciplina.html`, `assets/js/disciplina.js`,
`agendamentos.js`, `monitorias.js`, `monitoria-edicao.js`, `navbar.js`,
`notificacoes.js`, `assets/css/monitoria-edicao.css`.

## Funções e responsabilidades

| Função | Arquivo | Responsabilidade | HTTP |
|---|---|---|---|
| `obterIdDisciplina` | `disciplina.js` | Lê `id` ou `id_disciplina` da URL | — |
| `obterIdUsuarioLogado` | `disciplina.js` | Lê `usuarioCorrente` do `localStorage` | — |
| `carregarDisciplinaAtual` | `disciplina.js` | Título da página | GET `/disciplinas/:id` |
| `configurarPopUp` | `disciplina.js` | Formulário de evento: cria ou edita | POST `/eventos`, PUT `/eventos/:id` |
| `carregarEventos` | `disciplina.js` | Lista eventos e liga editar/excluir | GET `/eventos` |
| `abrirEdicaoEvento` | `disciplina.js` | Preenche o formulário | GET `/eventos/:id` |
| `deletarEvento` | `disciplina.js` | Exclui evento | DELETE `/eventos/:id` |
| `carregarMonitoresDaDisciplina` | `agendamentos.js` | Monitores e horários | GET `/usuarios`, `/monitorias`, `/ocorrencias_monitorias`, `/locais` |
| `carregarHorarios` | `agendamentos.js` | Modal "Ver Horários" com vagas | GET |
| `configurarFluxoAgendamento` | `agendamentos.js` | Mostra aviso: agendamento ainda indisponível | — |
| `proximasOcorrencias` | `monitorias.js` | Expande horários semanais em datas das duas semanas e mescla a ocorrência salva; com `incluirEncerradas` devolve também as não concluídas já iniciadas da semana atual | — |
| `criarAcoes` / `abrirEdicao` / `abrirConclusao` | `monitoria-edicao.js` | Botões Editar/Concluir (só monitor dono), modal de edição e conclusão | GET `/ocorrencias_monitorias`, `/locais`, `/disciplinas/:id`; POST ou PATCH `/ocorrencias_monitorias`; POST `/eventos`, `/notificacoes` |

## Escritas e notificações

| Ação | Escrita | Notificação hoje |
|---|---|---|
| Criar evento | POST `/eventos` | **Nenhuma** |
| Editar evento | PUT `/eventos/:id` | **Nenhuma** |
| Excluir evento | DELETE `/eventos/:id` | **Nenhuma** |
| Alterar local/horário/tag/descrição de uma ocorrência de monitoria | POST/PATCH `/ocorrencias_monitorias` (só o monitor dono, dentro da janela) | Global `Monitoria de <alias> atualizada`, se "Notificar inscritos" estiver marcado (padrão ao mudar local, horário ou tag) |
| Comunicado de aulão (monitor) | POST `/eventos` (`tag: "comunicado"`) | Global única com o título/mensagem do comunicado |
| Concluir monitoria | POST/PATCH `/ocorrencias_monitorias` | **Nenhuma** |
| Inscrição em monitoria | **Não existe** (apenas aviso) | — |

Criação de evento, como está:

```js
// disciplina.js, no submit de configurarPopUp
await requisitarJson("/eventos", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ id_autor, id_disciplina, titulo, mensagem, data_hora, tag }),
});
```

## Gatilhos a implementar

Todas globais: `id_destinatario: null`, `id_disciplina` da disciplina,
`tags` com `global`, `qtd_subNot: 0`, `status: "Nao Lida"`.

| Gatilho | Disparador | Quando gravar | Título e mensagem |
|---|---|---|---|
| Professor cria prova/aulão | `prof` | Após o `POST /eventos` ter sucesso | `"Nova prova de AEDs2"`, data e descrição |
| Professor edita evento | `prof` | Após o `PUT` | `"Evento atualizado: …"` |
| Professor exclui evento | `prof` | **Ler o evento antes do DELETE** (disciplina e título) | `"Evento cancelado: …"` |
| Monitor altera local, horário ou tag **(implementado)** | `mon` (dono) | Após gravar a ocorrência em `ocorrencias_monitorias` | `"Monitoria de AEDs2 atualizada"`, com local, horário e tag anteriores → novos |
| Monitor cria comunicado de aulão **(implementado)** | `mon` (dono) | Após o `POST /eventos` do comunicado | Título e mensagem do comunicado |

Ponto de integração sugerido:

```js
const evento = await requisitarJson("/eventos", { method: "POST", /* ... */ });
await requisitarJson("/notificacoes", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    id_autor: idUsuario, id_destinatario: null, id_disciplina: evento.id_disciplina,
    id_chat: null, id_mensagem: null, qtd_subNot: 0,
    titulo: evento.titulo, mensagem: evento.mensagem,
    data_hora: evento.data_hora, envio: new Date().toISOString(),
    tags: ["global", evento.tag], status: "Nao Lida",
    link: "disciplina.html?id=" + evento.id_disciplina,
  }),
});
```

Somente `prof` (e `adm`) deve disparar; o front atual não verifica cargo,
então a checagem deve ser acrescentada junto do gatilho. Eventos com
`id_disciplina: null` não podem gerar global.

## Mapa de codependência

```mermaid
flowchart TD
  HTML["disciplina.html"] --> DJS["disciplina.js"]
  HTML --> AGE["agendamentos.js"]
  HTML --> NAV["navbar.js"]
  HTML --> NOT["notificacoes.js"]
  AGE --> MON["monitorias.js: proximasOcorrencias"]
  AGE --> EDI["monitoria-edicao.js"]
  HTML --> EDI
  EDI --> MON

  DJS -->|GET| DSC[("disciplinas")]
  DJS -->|"POST PUT DELETE"| EVT[("eventos")]
  AGE -->|GET| USR[("usuarios")]
  AGE -->|GET| MNT[("monitorias")]
  AGE -->|GET| OCO[("ocorrencias_monitorias")]
  AGE -->|GET| LOC[("locais")]
  EDI -->|"POST PATCH"| OCO
  EDI -->|"POST comunicado"| EVT
  EDI -->|"POST global (validada)"| NDB

  EVT -.->|"gatilho proposto: global"| NDB[("notificacoes")]
  USR -.->|"id_disciplinas define quem recebe"| NDB
  NOT -->|"GET PATCH status"| NDB
```

Linhas tracejadas são dependências propostas; as ligações de `monitoria-edicao.js`
(sólidas) já existem no código. Falha ao notificar ou criar o comunicado não
desfaz a edição da monitoria.

## Riscos específicos

- `carregarEventos` mostra eventos com `id_disciplina: null` em qualquer
  disciplina (por exemplo `ev-4`); uma notificação global exige disciplina.
- O `PUT` substitui o objeto inteiro; campos fora do payload são perdidos.
- O DELETE não captura o evento antes; a notificação de cancelamento exige
  um GET prévio.
- Não há verificação de papel no cliente.
