# Modelo de dados das notificações

Coleção `notificacoes` em `codigo/db/db.json`; tags em `tags`.

## Schema

| Campo | Tipo | Observação |
|---|---|---|
| `id` | número ou string | Notificações comuns usam número; lembretes usam `"<idUsuário>-<posição>"` (ex.: `"1-3"`) |
| `id_autor` | número | Quem originou a notificação |
| `id_destinatario` | número ou `null` | Global: sempre `null`. Privado: um único id ou `null`. **Nunca lista.** |
| `id_disciplina` | número ou `null` | Obrigatório em global |
| `id_chat`, `id_mensagem` | string/número ou `null` | Contexto de conversa |
| `qtd_subNot` | número | Contador de itens agrupados (mensagens não lidas) |
| `titulo`, `mensagem`, `link` | string | Conteúdo exibido |
| `data_hora` | ISO 8601 | Data de referência (para lembretes, o horário do alerta) |
| `envio` | ISO 8601 | Momento em que a notificação foi gerada |
| `tags` | string[] | Exatamente uma entre `global` e `privado`, mais tags auxiliares |
| `status` | `"Nao Lida"` / `"Lida"` | Um valor por registro (ver limitação abaixo) |

Exemplos reais do banco:

```json
{ "id": 4, "id_autor": 2, "id_destinatario": null, "id_disciplina": 4,
  "titulo": "Revisão de AEDs2", "tags": ["global"], "status": "Nao Lida" }

{ "id": 5, "id_autor": 2, "id_destinatario": 1, "id_disciplina": null,
  "titulo": "Feedback do seu exercício", "tags": ["privado"], "status": "Nao Lida" }
```

## Tags (`/tags`)

| Grupo | Valores | Uso |
|---|---|---|
| `notificacoes` | `global`, `privado`, `silencioso` | Alcance da notificação e lembrete silencioso |
| `eventos` | `comunicado`, `aulão`, `monitoria` | Classifica eventos e notificações de evento |
| `tarefas` | `urgente`, `importante`, `opcional` | Prioridade |
| `mensagens` | `duvidas`, `resposta`, `anexo` | Mensagens do chat |
| `lembretes` | `pessoal`, `prova`, `estudos`, `trabalho` | Categoria do lembrete |

> A tag é `aulão` (com acento). As propostas usam as tags **já existentes**;
> uma tag nova (ex.: `local`) precisa ser adicionada ao grupo correspondente.

## Regras de validação e visibilidade

Implementadas em `public/assets/js/notificacoes.js` e exportadas por
`module.exports` para os testes.

```js
function validarNotificacao(notificacao) {
  const erros = [];
  const tags = tagsDe(notificacao);
  const global = tags.includes("global");
  const privado = tags.includes("privado");
  if (global === privado) erros.push("A notificação deve ser global ou privada.");
  if (global) {
    if (paraId(notificacao.id_disciplina) === null)
      erros.push("Notificação global exige id_disciplina.");
    if (notificacao.id_destinatario != null)
      erros.push("Notificação global não tem destinatário individual.");
  }
  if (privado && !destinatarioValido(notificacao))
    erros.push("Notificação privada aceita no máximo um destinatário (id único ou null).");
  return { valida: erros.length === 0, erros };
}

function notificacaoVisivel(notificacao, usuario) {
  if (!notificacao || !usuario || !validarNotificacao(notificacao).valida) return false;
  const usuarioId = paraId(usuario.id);
  if (usuarioId === null) return false;
  if (tagsDe(notificacao).includes("global"))
    return usuarioInscrito(usuario, notificacao.id_disciplina);
  return paraId(notificacao.id_autor) === usuarioId ||
         paraId(notificacao.id_destinatario) === usuarioId;
}
```

Notificações inválidas (sem tag, com as duas tags, global sem disciplina,
privada com lista de destinatários) **não aparecem** para ninguém.

## Classificação para filtros do painel

`categoriaNotificacao` produz `lembrete`, `evento`, `tarefa` ou vazio:

```js
if (tags.includes("silencioso") || tags.some(t => nomesDeTags("lembrete").includes(t)))
  return "lembrete";
if (tags.some(t => nomesDeTags("evento").includes(t)) ||
    (tags.includes("global") && notificacao.id_disciplina != null))
  return "evento";
if (tags.some(t => nomesDeTags("tarefa").includes(t))) return "tarefa";
return "";
```

Qualquer global com disciplina é classificada como `evento`, inclusive um
aviso de tarefa. Para separar "tarefa" de "evento", teste a tag de tarefa
antes da regra de global.

## Tabela tipo × gatilho × campos

| Tipo | Gatilho | `id_autor` | `id_destinatario` | `id_disciplina` | `id_chat` / `id_mensagem` | `qtd_subNot` | Tags sugeridas | Quem vê |
|---|---|---|---|---|---|---|---|---|
| Monitoria alterada (local, horário ou tag) — implementado | Monitor dono edita a ocorrência e marca "Notificar inscritos" | monitor | `null` | disciplina da monitoria | `null` | 0 | `global`, `monitoria` | Inscritos |
| Comunicado de aulão — implementado | Monitor dono cria o comunicado ao editar um aulão (também cria o evento `comunicado`) | monitor | `null` | disciplina da monitoria | `null` | 0 | `global`, `monitoria` | Inscritos |
| Mensagem | Mensagem enviada | remetente | outro participante | `null` | chat / última mensagem | contador | `privado` | Remetente e destinatário |
| Dúvida respondida | Resposta salva | respondente | autor da dúvida | `null` | chat / `null` (referência por `id_resposta` e `id_duvida`) | 1 | `privado`, `resposta` | Respondente e autor |
| Nova dúvida | Dúvida criada | autor | monitor/professor (um por notificação) | `null` | chat / `null` (referência por `id_duvida`) | 1 | `privado`, `duvidas` | Autor e destinatário |
| Prova/aulão/tarefa global | Professor cria | professor | `null` | disciplina | `null` | 0 | `global`, `aulão` ou tag de tarefa | Inscritos |
| Evento da disciplina | Professor cria/edita/exclui | professor | `null` | disciplina | `null` | 0 | `global`, tag de evento | Inscritos |
| Lembrete pessoal | Usuário cria | usuário | usuário ou `null` | `null` | `null` | 0 | `privado`, `silencioso`, categoria | Autor |

> Como a regra de visibilidade inclui o autor, uma notificação privada de
> mensagem também aparece para o remetente. Se isso não for desejado, a
> regra de `notificacaoVisivel` precisa mudar para esse tipo.

## Limitação conhecida: leitura compartilhada

`status` é um campo da notificação. Em uma **global**, quando um usuário marca
como lida, o PATCH altera o registro para todos os inscritos:

```js
await enviarJson("/notificacoes/" + encodeURIComponent(notificacao.id),
                 "PATCH", { status: novoStatus });
```

Opções: coleção `leituras_notificacoes` com `{ id_notificacao, id_usuario,
lida_em }` (mais adequada ao JSON Server) ou uma cópia por destinatário
(inviável em disciplinas grandes).
