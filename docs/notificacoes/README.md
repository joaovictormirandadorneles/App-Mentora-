# Notificações do Mentora — visão geral

Esta pasta documenta como as notificações funcionam hoje, quais telas as
consomem e onde cada gatilho de produto deve ser implementado. Os arquivos
referenciam funções por nome e arquivo; números de linha são evitados porque
mudam a cada edição.

| Documento | Conteúdo |
|---|---|
| [01-modelo-de-dados.md](01-modelo-de-dados.md) | Schema de `/notificacoes`, tags, regras de visibilidade e tabela tipo × gatilho |
| [02-home.md](02-home.md) | Home (`index.html`, `mentora.js`, `perfil.js`): lembretes, disciplinas, perfil |
| [03-disciplina.md](03-disciplina.md) | Página da disciplina (`disciplina.js`, `agendamentos.js`): eventos e monitorias |
| [04-chat-dm.md](04-chat-dm.md) | Chat (`dm.js`): mensagens com contador e dúvidas respondidas |
| [05-login-e-painel.md](05-login-e-painel.md) | Login/cadastro e painel de notificações (`notificacoes.js`) |
| [06-roteiro-e-riscos.md](06-roteiro-e-riscos.md) | Seletor de data/hora, ordem de implementação dos gatilhos, lacunas e riscos |

## Regras de produto

| Tipo | Regra | Quem vê |
|---|---|---|
| **global** | Enviada a todo usuário inscrito na disciplina. Exige `id_disciplina`; não tem `id_destinatario`. | Quem tem a disciplina em `usuarios.id_disciplinas` |
| **privado** | Relação 1 – 1..0: um autor e no máximo um destinatário (`id_destinatario` é um id ou `null`, nunca lista). | O autor e o destinatário |
| **lembrete** | Privado em que o destinatário é o próprio autor (ou `null`), com tag `silencioso` ou de lembrete. | O autor |

## Gatilhos definidos pelo produto

| Evento | Notificação | Estado atual |
|---|---|---|
| Monitor altera local da monitoria | Global da disciplina | **Não implementado** (nenhuma tela grava monitorias) |
| Mensagem enviada em chat | Privada ao destinatário, com contador `qtd_subNot` | **Não implementado** |
| Dúvida respondida | Privada e exclusiva ao autor da dúvida | **Não implementado** |
| Professor cria tarefa/prova/aulão global | Global da disciplina | **Não implementado** (eventos são gravados, mas não notificam) |
| Usuário cria lembrete | Privada do próprio autor | **Implementado** (`mentora.js:salvarLembrete`) |

A **única** escrita em `/notificacoes` que existe hoje é a de lembretes na home.
O painel (`notificacoes.js`) apenas lê e alterna `status`.

## Mapa geral de dependências

```mermaid
flowchart LR
  subgraph Telas
    IDX["index.html (home)"]
    DSC["disciplina.html"]
    DM["dm.html (chat)"]
    LGN["login.html"]
  end
  subgraph Scripts
    MEN["mentora.js"]
    PER["perfil.js"]
    DJS["disciplina.js"]
    AGE["agendamentos.js"]
    DMJ["dm.js"]
    LJS["login.js"]
    NOT["notificacoes.js (painel + regras)"]
    MON["monitorias.js"]
    SEL["seletor-data-hora.js"]
  end
  subgraph Banco["db.json (JSON Server)"]
    NDB[("notificacoes")]
    TAG[("tags")]
    USR[("usuarios")]
    EVT[("eventos")]
    MSG[("mensagens / duvidas / respostas / chats")]
    MNT[("monitorias / ocorrencias_monitorias")]
  end

  IDX --> MEN & PER & NOT & MON & SEL
  DSC --> DJS & AGE & NOT & MON
  DM --> DMJ & NOT & MON
  LGN --> LJS

  MEN -->|"POST PATCH DELETE (lembretes)"| NDB
  MEN -->|"PATCH id_disciplinas"| USR
  MEN -->|usa| NOT
  NOT -->|"GET PATCH status"| NDB
  NOT -->|GET| TAG
  NOT -->|"GET (id_disciplinas)"| USR
  DJS -->|"POST PUT DELETE"| EVT
  AGE -->|GET| MNT
  DMJ -->|"POST PATCH DELETE"| MSG
  LJS -->|"GET POST PATCH"| USR
```

## Como testar

```bash
node --test codigo/tests/*.test.js
```

`notificacoes.test.js` cobre as regras de visibilidade;
`seletor-data-hora.test.js`, o calendário e o relógio dos lembretes;
`monitorias.test.js`, o cálculo das duas semanas de monitorias.
