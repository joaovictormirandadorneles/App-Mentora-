Para rodar e testar:

Inicie a API:
npm.cmd start

Deixe esse terminal aberto.

Abra index.html no VS Code e escolha Open with Live Server. Se não aparecer, instale a extensão Live Server.

Com a aplicação rodando, siga estas etapas para validar o funcionamento do seu filtro:

Abrir o painel: Clique no ícone de sino no canto superior direito para expandir o pop-up de notificações.

Validar a Pesquisa por Texto (Busca em tempo real):

Digite uma palavra que você sabe que existe em uma das notificações (ex: "reunião" ou "urgente") no campo de busca.

Verificação: A lista deve ser atualizada instantaneamente, mostrando apenas os cards que contêm a palavra digitada no título ou no corpo da mensagem.

Validar o Filtro por Categoria:

Clique no menu suspenso de categorias e selecione uma opção específica (como Lembrete, Evento ou Tarefa).

Verificação: A interface deve ocultar as outras notificações e exibir apenas as que pertencem à categoria selecionada.

Validar o Filtro por Tag:

Escolha uma tag no menu suspenso correspondente.

Verificação: Apenas as notificações que possuem essa tag específica devem permanecer na tela.

Validar Filtros Combinados (Teste de estresse):

Selecione uma Categoria (ex: Evento), uma Tag específica e digite algo no campo de busca ao mesmo tempo.

Verificação: O sistema deve cruzar as informações e mostrar apenas o resultado exato que atenda aos três critérios simultaneamente.

Limpar os Filtros:

Apague o texto do campo de busca e retorne os menus suspensos para a opção padrão (ex: "Todas" ou "Selecione").

Verificação: A lista completa de notificações do usuário deve voltar a aparecer normalmente.

O meu codigo é uma parte do mentora.js, index.html e style.css.