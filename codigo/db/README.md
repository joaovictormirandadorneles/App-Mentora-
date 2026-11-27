# Documentação do Banco de Dados (`db.json`)

Este documento explica como o banco de dados do projeto está organizado, como as entidades se conectam entre si e por que certas escolhas de estrutura foram feitas.

## 1. Escolhas de Organização do Banco

1. **Nomes padronizados e no plural:**
   - Todas as listas principais ficam no plural (`usuarios`, `cursos`, `disciplinas`, `locais`, `monitores`, `chats`, `mensagens`, `duvidas`, `respostas`, `arquivos`, `notificacoes`, `eventos`, `tarefas`, `tags`). Isso combina bem com rotas de API REST, como `/usuarios` ou `/disciplinas`.
   - Os nomes dos campos usam `snake_case` (letras minúsculas separadas por `_`), sem espaços, para evitar erros ao ler ou enviar dados no código.

2. **Tipos sempre iguais no mesmo campo:**
   - Quando um campo pode ter vários valores (como `cursos` e `id_disciplinas` em `usuarios`), ele é sempre um array (`[]`), mesmo que tenha só um item ou esteja vazio. Assim, o código não precisa ficar testando se o valor é número ou lista.
   - Cada item tem seu próprio `id` único dentro da sua lista.

3. **Padrão de datas e horas:**
   - Datas e horas completas seguem o formato ISO 8601 (`AAAA-MM-DDTHH:mm:ss.sssZ`).
   - Datas de dias de monitoria usam `AAAA-MM-DD` e horários usam `HH:mm`.

4. **Dados aninhados vs. IDs separados:**
   - **Dentro do mesmo objeto:** usamos quando a informação faz parte daquele registro específico, como `predios` dentro de `campus` (em `locais`) e `dias` dentro de `monitorias` (em `monitores`).
   - **Por ID:** usamos quando duas entidades existem por conta própria e só se relacionam, como `usuarios`, `disciplinas` e `chats`.

## 2. Diagrama de Relacionamentos

```mermaid
    flowchart TD
    usuarios[Usuários]
    cursos[Cursos]
    disciplinas[Disciplinas]
    locais[Locais]
    campus[Campus]
    predios[Prédios]

    monitores[Monitorias]
    dias[Dias de Monitoria]

    chats[Chats]
    mensagens[Mensagens]
    duvidas[Dúvidas]
    respostas[Respostas]

    arquivos[Arquivos]
    notificacoes[Notificações]
    eventos[Eventos]
    tarefas[Tarefas]
    tags[Tags]

    usuarios --> cursos
    usuarios --> disciplinas

    disciplinas --> usuarios

    cursos --> disciplinas

    locais --> campus
    campus --> predios

    usuarios --> monitores
    disciplinas --> monitores
    monitores --> dias
    dias --> locais

    usuarios --> chats
    chats --> mensagens
    usuarios --> mensagens

    mensagens --> duvidas
    chats --> duvidas
    duvidas --> respostas
    mensagens --> respostas

    disciplinas --> arquivos
    usuarios --> arquivos
    chats --> arquivos
    mensagens --> arquivos

    usuarios --> notificacoes
    disciplinas --> notificacoes
    chats --> notificacoes
    mensagens --> notificacoes

    usuarios --> eventos
    disciplinas --> eventos

    usuarios --> tarefas
    disciplinas --> tarefas

    notificacoes --> tags
    eventos --> tags
    tarefas --> tags
    mensagens --> tags

```

## 3. Como Cada Parte Funciona

### 3.1. Usuários, Cursos e Disciplinas

- **`usuarios`**: Guarda as pessoas do sistema e o tipo de acesso de cada uma pelo campo `cargo` (`adm`, `prof`, `mon`, `alu`). Usa listas em `cursos` e `id_disciplinas` quando a pessoa participa de mais de um curso ou matéria.
- **`cursos`**: Lista os cursos disponíveis (`id` e `nome`).
- **`disciplinas`**: Lista as matérias e aponta quem é o professor responsável (`id_professor`) e o monitor (`id_monitor`), ambos ligados a `usuarios.id`.

### 3.2. Locais e Monitorias

- **`locais`**: Guarda os campi (`id_campus`, `nome_campus`) e, dentro de cada campus, a lista de `predios` (`id_predio`, `nome_predio`, `max_andares`, `max_sala`). Os limites ajudam a conferir se o andar e a sala escolhidos existem naquele prédio.
- **`monitores`**: Guarda as monitorias de uma matéria (`id_disciplina`) feitas por um monitor (`id_monitor`). Dentro de `monitorias.dias`, cada encontro informa data, horário, vagas e o `local` (`id_campus`, `id_predio`, `andar`, `sala`).

### 3.3. Chats, Mensagens, Dúvidas, Respostas e Arquivos

- **`chats`**: Representa uma conversa entre dois usuários (`id_usuario_1` e `id_usuario_2`).
- **`mensagens`**: Guarda as mensagens de um chat (`id_chat`) enviadas por um usuário (`id_remetente`). Pode apontar para outra mensagem em `resposta_de` ou se ligar a uma dúvida via `id_duvida`.
- **`duvidas` e `respostas`**: Separaram dúvidas e respostas para facilitar a busca e permitir anexar links de referência (`referencia_url` e `referencia_titulo`).
- **`arquivos`**: Guarda materiais e anexos. Pode pertencer a uma disciplina (`id_disciplina`) ou estar ligado a um chat e mensagem específicos (`id_chat` e `id_mensagem`).

### 3.4. Notificações, Eventos, Tarefas e Tags

- **`notificacoes`**: Usa `tags` para definir como a notificação deve ser enviada:
  - **`global`**: Vai para quem está na matéria (`id_disciplina` preenchido e `id_destinatario: null`).
  - **`privado`**: Vai para uma pessoa específica, como lembrete próprio ou resposta em chat (`id_destinatario` preenchido e `id_disciplina: null`).
  - **`silencioso`**: Pode aparecer junto com `global` ou `privado` para avisar sem alerta sonoro ou destaque forte.
- **`eventos` e `tarefas`**: Guardam compromissos/avisos (`eventos`) e atividades com prazo e status de concluída (`tarefas`), ligadas a quem criou (`id_autor`) e, opcionalmente, a uma disciplina (`id_disciplina`).
- **`tags`**: Reúne as opções de etiquetas separadas por área (`notificacoes`, `eventos`, `tarefas`, `mensagens`, `lembretes`) para manter os filtros e formulários padronizados.

## 4. Resumo das Ligações Entre Entidades

| De (Origem)    | Campo                                                 | Para (Destino)            | Campo                                    | Como se relacionam                                               |
| -------------- | ----------------------------------------------------- | ------------------------- | ---------------------------------------- | ---------------------------------------------------------------- |
| `usuarios`     | `cursos[]`                                            | `cursos`                  | `id`                                     | Um usuário pode ter vários cursos                                |
| `usuarios`     | `id_disciplinas[]`                                    | `disciplinas`             | `id`                                     | Um usuário pode ter várias disciplinas                           |
| `disciplinas`  | `id_professor`                                        | `usuarios`                | `id`                                     | Cada disciplina tem um professor (`prof`)                        |
| `disciplinas`  | `id_monitor`                                          | `usuarios`                | `id`                                     | Cada disciplina tem um monitor (`mon`)                           |
| `monitores`    | `id_monitor`                                          | `usuarios`                | `id`                                     | Liga a monitoria ao usuário monitor                              |
| `monitores`    | `id_disciplina`                                       | `disciplinas`             | `id`                                     | Liga a monitoria à disciplina                                    |
| `monitores`    | `local.id_campus` / `id_predio`                       | `locais`                  | `campus.id_campus` / `predios.id_predio` | Aponta para o campus e prédio do encontro                        |
| `chats`        | `id_usuario_1`, `id_usuario_2`                        | `usuarios`                | `id`                                     | Liga o chat aos dois participantes                               |
| `mensagens`    | `id_chat`                                             | `chats`                   | `id`                                     | Cada mensagem pertence a um chat                                 |
| `mensagens`    | `id_remetente`                                        | `usuarios`                | `id`                                     | Indica quem enviou a mensagem                                    |
| `mensagens`    | `id_duvida`                                           | `duvidas`                 | `id`                                     | Liga a mensagem a uma dúvida (quando houver)                     |
| `duvidas`      | `id_mensagem_origem` / `resposta`                     | `mensagens`               | `id`                                     | Liga a dúvida às mensagens de pergunta e resposta                |
| `respostas`    | `id_duvida` / `id_mensagem`                           | `duvidas` / `mensagens`   | `id`                                     | Liga a resposta à dúvida e à mensagem correspondente             |
| `arquivos`     | `id_autor`, `id_disciplina`, `id_chat`, `id_mensagem` | entidades respectivas     | `id`                                     | Liga o arquivo ao autor e ao contexto (matéria ou chat/mensagem) |
| `notificacoes` | `id_autor`, `id_destinatario`, `id_disciplina`        | `usuarios`, `disciplinas` | `id`                                     | Define quem criou e quem recebe (por usuário ou matéria)         |
