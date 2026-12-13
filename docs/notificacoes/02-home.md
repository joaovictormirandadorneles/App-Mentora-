# Tela: Home

Arquivos: `public/index.html`, `assets/js/mentora.js`, `perfil.js`,
`monitorias.js`, `seletor-data-hora.js`, `navbar.js`, `notificacoes.js`.

## Funções e responsabilidades

| Função | Arquivo | Responsabilidade | HTTP |
|---|---|---|---|
| `api`, `enviarJson` | `mentora.js` | Camada `fetch` JSON | — |
| `carregarDados` | `mentora.js` | Carrega usuário, tags, monitores, monitorias, ocorrências, notificações, tarefas, disciplinas, usuários e locais | GET |
| `renderCabecalho`, `renderDisciplinas`, `renderTarefas` | `mentora.js` | Saudação, cards de disciplina, lista de tarefas/lembretes/monitorias | — |
| `abrirGerenciadorDisciplinas` | `mentora.js` | Abre o modal de gerenciamento | GET `/usuarios/:id`, `/disciplinas`, `/usuarios` |
| `alterarDisciplinaUsuario` | `mentora.js` | Adiciona ou remove disciplina do usuário | PATCH `/usuarios/:id` |
| `abrirFormularioLembrete`, `editarLembrete`, `abrirSelecaoLembrete` | `mentora.js` | Preparam o formulário de lembrete | — |
| `proximoIdDeLembrete` | `mentora.js` | Gera o id `"<usuário>-<posição>"` | GET `/notificacoes?id_autor=` |
| `salvarLembrete` | `mentora.js` | Cria ou edita lembrete | POST/PATCH `/notificacoes` |
| `excluirLembrete` | `mentora.js` | Exclui lembrete | DELETE `/notificacoes/:id` |
| `abrirMonitoriasParaAgendamento` | `mentora.js` | Lista monitorias das duas semanas (somente consulta) | GET |
| `salvarApelido` | `perfil.js` | Edita o apelido | PATCH `/usuarios/:id` |

## Escritas e notificações

| Ação | Escrita | Gera notificação? |
|---|---|---|
| Criar lembrete | POST `/notificacoes` | O próprio registro **é** a notificação (privada e silenciosa) |
| Editar lembrete | PATCH `/notificacoes/:id` | Atualiza o mesmo registro |
| Excluir lembrete | DELETE `/notificacoes/:id` | Remove o registro |
| Adicionar/remover disciplina | PATCH `/usuarios/:id` | Não — mas altera quais globais o usuário passa a ver |
| Editar apelido | PATCH `/usuarios/:id` | Não |
| Agendar monitoria | Não existe escrita | — |

Criação de lembrete, como implementada:

```js
await enviarJson("/notificacoes", "POST", {
  id: novoId,
  id_autor: idUsuario,
  id_destinatario: idUsuario,   // privado 1..0: o próprio autor
  id_disciplina: null,
  id_chat: null,
  id_mensagem: null,
  qtd_subNot: 0,
  titulo, mensagem: descricao,
  data_hora: dataHora,
  envio: new Date().toISOString(),
  tags: ["privado", "silencioso", tag],
  status: "Nao Lida",
  link: "",
});
```

## Seletor de data e hora do lembrete

O campo "Data e horário" usa dois seletores modais (`seletor-data-hora.js`,
estilos em `seletor-data-hora.css`): um calendário mensal e um relógio
analógico. O valor é gravado em `<input type="hidden" id="lembrete-data"
name="data">` no formato local `YYYY-MM-DDTHH:mm`, que `salvarLembrete`
converte com `new Date(valor).toISOString()`. Detalhes na seção
"Seletor de data e hora" de [06-roteiro-e-riscos.md](06-roteiro-e-riscos.md).

## Papel da home nos gatilhos

A home **não** deve gerar notificações de monitoria, chat ou dúvida; esses
fluxos pertencem a [03](03-disciplina.md) e [04](04-chat-dm.md). Ela é
consumidora: o painel mostra o que for gravado. Efeito indireto:
`alterarDisciplinaUsuario` muda `id_disciplinas`, e portanto quais globais
o usuário vê.

## Mapa de codependência

```mermaid
flowchart LR
  HTML["index.html"] --> MEN["mentora.js"]
  HTML --> PER["perfil.js"]
  HTML --> NOT["notificacoes.js"]
  HTML --> MON["monitorias.js"]
  HTML --> SEL["seletor-data-hora.js"]

  MEN -->|"window.Notificacoes.ehLembrete / lembreteParaTarefa"| NOT
  MEN --> MON
  MEN --> SEL
  MEN -->|"salvarLembrete: POST PATCH"| NDB[("notificacoes")]
  MEN -->|"excluirLembrete: DELETE"| NDB
  MEN -->|"alterarDisciplinaUsuario: PATCH id_disciplinas"| USR[("usuarios")]
  MEN -->|GET| TAG[("tags")]
  PER -->|"salvarApelido: PATCH"| USR
  NOT -->|"GET e PATCH status"| NDB
  USR -.->|"id_disciplinas define as globais visiveis"| NOT
```

## Riscos específicos

- **Colisão de id de lembrete:** `proximoIdDeLembrete` lê o maior sufixo e
  soma 1; duas criações simultâneas geram o mesmo id.
- **Propriedade não verificada:** editar/excluir confia no id vindo da
  lista; não confere `id_autor` antes do PATCH/DELETE.
- **Ids mistos:** coleção com ids numéricos e strings (`"1-3"`).
