# Roteiro de implementação, seletor de data/hora e riscos

## Seletor de data e hora (lembretes)

`assets/js/seletor-data-hora.js` transforma todo elemento
`[data-seletor-data-hora]` que contenha um `<input type="hidden">` em dois
botões: **dia** (calendário mensal) e **horário** (relógio analógico).
Cada um abre um `<dialog>` modal. O valor do input é sempre uma string local
`YYYY-MM-DDTHH:mm`, ou `""` se estiver incompleto.

| Camada | Funções | Observação |
|---|---|---|
| Lógica pura | `montarGradeMes`, `diasNoMes`, `diaDaSemana`, `mesAdjacente`, `somarDias` | Grade de 6 semanas começando no domingo |
| Relógio | `anguloParaHora12`, `anguloParaMinuto`, `horaParaAngulo`, `minutoParaAngulo`, `hora12Para24`, `hora24Para12`, `pontoParaAngulo` | 0° no topo, sentido horário; minutos de 5 em 5 |
| Formato | `formatarDataHora`, `parseDataHora`, `dateParaPartes`, `formatarDataBr`, `formatarHora` | Ida e volta do valor `YYYY-MM-DDTHH:mm` |
| DOM | `criarCalendario`, `criarRelogio`, `iniciarUm`, `iniciar`, `controladorDe`, `definirValor` | `window.SeletorDataHora` |

Integração em `mentora.js`:

```js
// editarLembrete: pré-carrega dia e hora
const valorData = valorDataLocal(lembrete.data);
if (window.SeletorDataHora) window.SeletorDataHora.definirValor("lembrete-data", valorData);

// salvarLembrete: exige dia e hora válidos e converte para ISO
if (!dataInput || isNaN(new Date(dataInput).getTime())) {
  erroLembrete.textContent = "Escolha o dia e o horário do lembrete.";
  window.SeletorDataHora.controladorDe("lembrete-data").marcarInvalido();
  return;
}
const dataHora = new Date(dataInput).toISOString();
```

Comportamento: Esc fecha só o seletor aberto; setas, PageUp/PageDown e
Enter funcionam no teclado; o visor HH:MM alterna entre hora e minuto; uma
hora salva fora do passo de 5 minutos (14:07) é preservada se o usuário não
mexer nos minutos. Testes: `codigo/tests/seletor-data-hora.test.js`.

```mermaid
flowchart LR
  FORM["#form-lembrete"] --> HID["input hidden name=data"]
  BTN1["botao dia"] --> CAL["criarCalendario"]
  BTN2["botao horario"] --> REL["criarRelogio"]
  CAL -->|"YYYY-MM-DD"| HID
  REL -->|"HH:mm"| HID
  HID -->|"YYYY-MM-DDTHH:mm"| SAL["mentora.js: salvarLembrete"]
  SAL -->|"toISOString"| API[("POST PATCH /notificacoes")]
  EDT["mentora.js: editarLembrete"] -->|"definirValor"| HID
```

## Ordem sugerida para implementar os gatilhos

1. **Helper único `criarNotificacao`** (novo, por exemplo
   `assets/js/notificacoes-api.js`): monta o payload completo, aplica
   `validarNotificacao` antes do POST e grava `envio`. Todas as telas o usam.
2. **Eventos da disciplina** (`disciplina.js`): global ao criar, editar e
   excluir. É o mais simples e valida a regra global/inscrição ponta a ponta.
3. **Dúvida respondida** (`salvarRespostaDuvida`): privada ao autor, com
   deduplicação por `id_resposta` (dúvidas e respostas não têm mensagem).
4. **Mensagem com contador** (`enviarMensagem`): upsert por chat e
   destinatário; zerar ao abrir a conversa em `carregarMensagens`.
5. **Local da monitoria** (implementado em `monitoria-edicao.js`): o monitor
   dono edita uma ocorrência (local, horário, tag, descrição) e a notificação
   global é gerada na mesma ação, validada por `validarNotificacao`. O mesmo
   fluxo cria o comunicado de aulão (`POST /eventos`). O agendamento de
   notificações para um horário futuro continua pendente.
6. **Leitura por usuário** (`leituras_notificacoes`) antes de liberar globais
   em escala.

Esqueleto do helper:

```js
async function criarNotificacao(base) {
  const notificacao = {
    id_destinatario: null, id_disciplina: null, id_chat: null,
    id_mensagem: null, qtd_subNot: 0, link: "", status: "Nao Lida",
    envio: new Date().toISOString(), ...base,
  };
  const { valida, erros } = window.Notificacoes.validarNotificacao(notificacao);
  if (!valida) throw new Error(erros.join(" "));
  return enviarJson("/notificacoes", "POST", notificacao);
}
```

> `window.Notificacoes` já expõe `validarNotificacao`, `notificacaoVisivel`,
> `destinatarioValido` e `usuarioInscrito`, além das funções de lembrete.

## Lacunas consolidadas

| Lacuna | Impacto |
|---|---|
| Nenhum gatilho além de lembrete grava notificações | Painel só mostra dados de demonstração |
| Notificação de monitoria só no modo imediato | Sem "agendar" do wireframe; falha ao notificar não desfaz a edição |
| `status` único por notificação | Global lida por um vale para todos |
| `qtd_subNot` e `chats.mensagens_acumuladas` sem manutenção | Contador de mensagens não funciona |
| Global com disciplina vira categoria `evento` | Filtro "Tarefa" não separa tarefas globais |
| `GET /notificacoes` expõe tudo | Filtro apenas visual |
| Eventos com `id_disciplina: null` | Não podem gerar global |
| Cargo não verificado no front | Qualquer usuário poderia disparar globais |

## Riscos de implementação

- **Concorrência:** JSON Server não tem transações nem incremento atômico;
  prefira recalcular contadores e deduplicar por `id_mensagem` (mensagens) ou
  por `id_resposta`/`id_duvida` (dúvidas e respostas).
- **Falha parcial:** gravar a ação principal primeiro; a notificação é
  best effort e não deve desfazer a ação.
- **Ids mistos:** numéricos (`4`) e strings (`"1-3"`); manter o tipo ao
  comparar e ao gravar.
- **Dados antigos:** notificações que violem as regras (global sem
  disciplina) ficam ocultas silenciosamente; validar no momento da escrita.
