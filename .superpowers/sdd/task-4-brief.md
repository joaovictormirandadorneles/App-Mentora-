# Task 4: Fix perfil.js
- Local: codigo/public/assets/js/perfil.js
- Objetivo: Adequar o arquivo perfil.js para a nova estrutura de monitores e relacionamentos no `db.json`.
- Requisitos:
    - Alterar a busca em `carregarDisciplinasDeCampo()` para consumir `/monitores` em vez de `/monitorias`.
    - Resolver IDs de disciplinas e cursos fazendo `fetch` nas coleções `/disciplinas` e `/cursos`.
    - Ajustar a renderização do perfil para lidar com `cursos: [id]` e `id_disciplinas: [...]` no objeto `usuario`.
    - Garantir que o nome do curso e das disciplinas sejam exibidos corretamente.
