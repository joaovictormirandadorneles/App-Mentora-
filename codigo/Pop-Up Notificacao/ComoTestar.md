[18:40, 06/10/2026] joao victor MFD: Para rodar e testar:

No VS Code, abra o terminal e entre na pasta principal do projeto:
cd "C:\Users\emili\Downloads\TI-Sprints\plu-cc-2026-2-ti2-4354100-plu-cc-2026-2-ti2-4354100-group-4"

Inicie a API:
npm.cmd start

Deixe esse terminal aberto.

Abra Notificacao.html no VS Code e escolha Open with Live Server. Se não aparecer, instale a extensão Live Server.

Como as notificações são do aluno ID 100, na página aberta pressione F12, vá ao Console e execute:
sessionStorage.setItem("usuarioCorrente", JSON.stringify({ id: 1 }));
Atualize a página com Ctrl+F5 e clique em Notificações.
[18:40, 06/10/2026] joao victor MFD: sessionStorage.setItem("usuarioCorrente", JSON.stringify({ id: 1 }));
aqui no id eu coloquei um teste pra caso o id for 100 ai eu troquei e coloquei assim
sessionStorage.setItem("usuarioCorrente", JSON.stringify({ id: 100}));