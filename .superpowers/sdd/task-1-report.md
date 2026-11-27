# Task 1 Report: Fix agendamentos.js

## Alterações Realizadas
1.  **Remoção de Rotas Inexistentes**: As APIs `API_DISPONIBILIDADES` e `API_AGENDAMENTOS` foram removidas. Agora o código utiliza `API_MONITORES_REL` (`/monitores`) e `API_USUARIOS`.
2.  **Lógica de Listagem**: `carregarMonitoresDaDisciplina` agora busca na coleção `/monitores`. Se um `id_disciplina` estiver presente na URL, ele filtra por essa disciplina. Os nomes dos monitores são buscados individualmente na coleção `/usuarios` usando o `id_monitor` da relação.
3.  **Lógica de Horários**: `carregarHorarios` lê o array aninhado `monitorias.dias` do monitor selecionado. 
    - Identifica agendamentos do aluno verificando se o seu ID (atualmente mockado como 1) está no array `alunos_inscritos`.
    - Identifica slots disponíveis filtrando sessões não concluídas e onde o aluno ainda não está inscrito.
4.  **Agendamento**: A submissão do formulário agora atualiza diretamente o registro do monitor via `PATCH`, adicionando o ID do aluno ao array `alunos_inscritos` e atualizando o contador `inscritos`.
5.  **Cancelamento**: Remove o ID do aluno do array `alunos_inscritos` no registro do monitor.
6.  **Gerenciamento de Links**: O link da sessão agora é salvo diretamente no objeto do dia/horário dentro da estrutura do monitor.

## Decisões Tomadas
- **ID do Aluno**: Mantido como `1` (mock) conforme original, com comentário `shortcut` para futura implementação de autenticação real.
- **Edição de Agendamento**: A funcionalidade de "Editar" (que mudava data/hora) foi simplificada para apenas agendamento/cancelamento, pois na nova estrutura cada slot é fixo.
- **Estrutura de Dados**: Adicionado suporte ao campo `alunos_inscritos` (array) dentro de cada dia em `monitorias.dias` para rastrear quem agendou o quê.

## Resultado
**DONE**
