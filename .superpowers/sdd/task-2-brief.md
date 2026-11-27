# Task 2: Fix mentora.js
- Local: codigo/public/assets/js/mentora.js
- Objetivo: Adequar o arquivo mentora.js para a nova estrutura do `db.json` (/tags, id_destinatario, /monitores).
- Requisitos:
    - Alterar chamadas de `/tag` para `/tags` e ajustar o parsing das chaves (`notificacoes`, `eventos`, `tarefas`, `mensagens`, `lembretes`).
    - Ajustar validações de notificações/lembretes para usar `id_destinatario`.
    - Substituir a consulta à antiga rota `/agendamentos` por consultas à entidade `/monitores`.
    - Garantir tratamento robusto de erros e fallbacks.
