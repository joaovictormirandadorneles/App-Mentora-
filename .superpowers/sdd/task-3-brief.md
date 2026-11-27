# Task 3: Fix dm.js
- Local: codigo/public/assets/js/dm.js
- Objetivo: Adequar a rota de monitorias para `/monitores` em `dm.js`.
- Requisitos:
    - Alterar a busca em `carregarInformacoesConversa()` de `/monitorias?id_disciplina=...` para `/monitores?id_disciplina=...`.
    - Ajustar o parsing dos dados da monitoria para lidar com o array aninhado `monitorias.dias`.
    - Garantir integridade nas mensagens e dúvidas.
