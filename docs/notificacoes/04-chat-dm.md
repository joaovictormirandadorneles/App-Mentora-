# Tela: Chat (DM)

Arquivos: `public/dm.html`, `assets/js/dm.js` (≈2.030 linhas), `duvidas.js`
(regras puras), `monitorias.js`, `navbar.js`, `notificacoes.js`.
Entidades: `chats`, `mensagens`, `duvidas`, `respostas`, `arquivos`,
`notificacoes`.

## Modelo de dúvidas e respostas

`duvidas` e `respostas` dependem **somente uma da outra** (e do chat/usuário
como contexto). Nenhuma função de dúvida ou resposta lê ou grava `/mensagens`.

| Entidade | Campos |
|---|---|
| `duvidas` | `id`, `id_chat`, `id_autor`, `titulo` (até 30), `texto`, `data_hora` |
| `respostas` | `id`, `id_duvida` → `duvidas.id`, `id_autor`, `texto_resposta`, `referencia_url`, `referencia_titulo`, `data_hora` |

"Respondida" é **derivado** (`Duvidas.estaRespondida`): existe ao menos uma
resposta com aquele `id_duvida`. Não há `id_mensagem_origem`,
`id_mensagem_resposta`, `respostas.id_mensagem`, `mensagens.tag`,
`mensagens.id_duvida`, `titulo_duvida`, `respondido` nem selos de dúvida nas
mensagens. Os atalhos **Dúvida** e **Resposta** do menu da mensagem apenas
pré-preenchem o formulário com uma cópia do texto.

## Funções e responsabilidades

| Função | Responsabilidade | HTTP |
|---|---|---|
| `enviarMensagem` | Envia mensagem comum | POST `/mensagens` |
| `salvarDuvida` | Cria ou edita dúvida (painel **Dúvidas** ou atalho do menu) | POST/PATCH `/duvidas` |
| `salvarRespostaDuvida` | Cria ou edita resposta de uma dúvida | POST/PATCH `/respostas` |
| `abrirPopupReferencia` | Grava ou remove a referência da resposta | PATCH `/respostas/:id` |
| `removerResposta` | Remove uma resposta | DELETE `/respostas/:id` |
| `removerDuvida` | Remove as respostas da dúvida e depois a dúvida | DELETE `/respostas/:id`, `/duvidas/:id` |
| `salvarEdicao`, `excluirMensagem` | Edita e apaga (soft delete) mensagens | PATCH `/mensagens/:id` |
| `iniciarNovoChat` | Cria chat entre dois usuários, se ainda não existir | GET/POST `/chats` |
| `carregarMensagens` | Renderiza conversa e dúvidas; roda a cada 2 s | GET `/chats`, `/mensagens`, `/duvidas`, `/respostas` |
| `carregarInformacoesConversa` | Contexto do contato (monitorias e locais) | GET |

## Estado atual das notificações no chat

**Nenhuma** função do chat escreve em `/notificacoes`.

- `mensagens` é criada com `status: "Enviada"`; nada marca como lida.
- `chats.mensagens_acumuladas` existe no banco (valor 2 no exemplo), mas o
  `POST /chats` não o envia e nenhum código o atualiza.
- `qtd_subNot` aparece nas notificações, mas ninguém o incrementa ou zera;
  o PATCH do painel só troca `status`.
- Não há upload nem gravação em `/arquivos`.
- A notificação de exemplo `id: 1` ainda aponta `id_mensagem: 3`; é um dado
  legado e não foi alterado.

```js
// dm.js: enviarMensagem (resumo do payload gravado hoje)
body: JSON.stringify({
  id_chat, id_remetente, texto, resposta_de, data_hora, status: "Enviada",
})
```

## Gatilhos propostos

### 1. Mensagem enviada — privada, com contador

Uma notificação **por chat e destinatário**; novas mensagens incrementam
`qtd_subNot` em vez de criar outro registro.

| Campo | Valor |
|---|---|
| `id_autor` | remetente |
| `id_destinatario` | o outro participante do chat |
| `id_disciplina` | `null` |
| `id_chat` / `id_mensagem` | chat / última mensagem |
| `qtd_subNot` | `1` ao criar, `+1` a cada nova mensagem não lida |
| `tags` | `["privado"]` |
| `titulo` / `mensagem` | `"Nova mensagem de Ana"` / prévia curta |
| `status` | `"Nao Lida"`; ao abrir a conversa: `"Lida"` e `qtd_subNot: 0` |

```mermaid
sequenceDiagram
  actor R as Remetente
  participant DM as dm.js
  participant API as JSON Server
  R->>DM: enviar mensagem
  DM->>API: POST /mensagens
  API-->>DM: mensagem salva (id)
  DM->>API: GET notificacoes do chat e destinatario nao lidas
  alt ja existe notificacao pendente
    DM->>API: PATCH notificacao (qtd_subNot + 1, id_mensagem)
  else nao existe
    DM->>API: POST notificacao (qtd_subNot 1)
  end
  DM->>DM: carregarMensagens
```

### 2. Dúvida respondida — privada e exclusiva

Disparar em `salvarRespostaDuvida` **após** o `POST /respostas` ter sucesso.
Como a resposta não tem mensagem, a notificação referencia `respostas.id`.

| Campo | Valor |
|---|---|
| `id_autor` | respondente (`respostas.id_autor`) |
| `id_destinatario` | autor da dúvida (`duvidas.id_autor`, um único id) |
| `id_chat` | `duvidas.id_chat` |
| `id_mensagem` | `null` |
| `id_resposta` / `id_duvida` (**campos novos e opcionais**) | `respostas.id` / `duvidas.id` |
| `qtd_subNot` | `1` |
| `tags` | `["privado", "resposta"]` |
| `titulo` | `"Sua dúvida foi respondida"` |

Para evitar duplicidade, procurar antes uma notificação com o mesmo
`id_resposta`. Os campos `id_resposta` e `id_duvida` ainda não existem em
`notificacoes`; devem ser adicionados (e aceitos por `validarNotificacao`) na
etapa de implementação. O registro legado com `id_mensagem: 3` permanece.

### 3. Nova dúvida — privada ao monitor ou professor

Disparar em `salvarDuvida` após o `POST /duvidas`. Uma notificação por
destinatário, nunca lista em `id_destinatario`. `id_chat` vem de
`duvidas.id_chat`, `id_mensagem` fica `null` e `id_duvida` recebe `duvidas.id`.
Tags: `["privado", "duvidas"]`. Deduplicar por `id_duvida` e destinatário.

## Mapa de codependência

```mermaid
flowchart TD
  HTML["dm.html"] --> DM["dm.js"]
  HTML --> NOT["notificacoes.js"]
  DM --> MON["monitorias.js"]
  DM --> DUV["duvidas.js"]

  ENV["enviarMensagem"] -->|POST| MSG[("mensagens")]
  SE["salvarEdicao / excluirMensagem"] -->|PATCH| MSG
  SD["salvarDuvida"] -->|"POST PATCH"| DB1[("duvidas")]
  RD["removerDuvida"] -->|DELETE| DB1
  RD -->|DELETE| RES[("respostas")]
  SR["salvarRespostaDuvida"] -->|"POST PATCH"| RES
  RR["removerResposta / referência"] -->|"DELETE PATCH"| RES
  RES -->|"id_duvida"| DB1
  NC["iniciarNovoChat"] -->|"GET POST"| CHT[("chats")]
  CM["carregarMensagens (2 s)"] -->|GET| MSG
  CM -->|GET| DB1
  CM -->|GET| RES
  CM -->|GET| CHT

  ENV -.->|"proposto: contador"| NDB[("notificacoes")]
  SR -.->|"proposto: id_resposta"| NDB
  SD -.->|"proposto: id_duvida"| NDB
  NOT -->|"GET PATCH status"| NDB
```

## Riscos específicos

- **Contador sem atomicidade:** JSON Server não tem incremento atômico;
  `GET` + `PATCH` pode perder contagens com envios simultâneos. Mitigação:
  recalcular o contador a partir das mensagens não lidas.
- **Duas fontes de "lido":** `mensagens.status` (`"Enviada"`) e
  `notificacoes.status` (`"Nao Lida"`) não estão ligadas.
- **Ids mistos:** `chats.id` é string (`"1"`), outros ids são numéricos; o
  código compara com `String` e `Number`, mas gravações novas devem manter
  o tipo.
- **Falha parcial:** a notificação deve ser best effort; não desfazer a
  mensagem por falha dela.
