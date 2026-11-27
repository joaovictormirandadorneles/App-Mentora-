# Task 1: Fix agendamentos.js
- Local: codigo/public/assets/js/agendamentos.js
- Objetivo: Adequar o agendamento de monitorias para a nova estrutura do `db.json` (/monitores).
- Requisitos:
    - Remover requisições a rotas removidas (/disponibilidades, /agendamentos).
    - Implementar a lógica de busca e agendamento baseada na coleção /monitores.
    - O monitor deve ser buscado via `/monitores?id_monitor=...` (ou equivalente).
    - O estado do agendamento (dias, horários, inscritos) deve ser lido da estrutura aninhada de monitores.
    - URLs devem ser salvas/atualizadas na estrutura do monitor.
    - Manter compatibilidade com a expectativa de uso da API atual.
