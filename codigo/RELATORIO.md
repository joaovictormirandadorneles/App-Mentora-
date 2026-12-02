# Relatório – padronização visual com base na home.html

## Padrão adotado (home.html)
- Estrutura: `.layout` = navbar flutuante (220px) + `.topo` (sobretítulo roxo + título + sino circular) + `.conteudo` (painel único).
- Cores: apenas as variáveis do `style.css` (`--superficie`, `--superficie-2`, `--primaria`, `--destaque`, `--texto`, `--texto-suave`, `--borda`, `--erro`).

## O que estava errado
1. `disciplina.css` e `dm.css` usavam paleta própria (238 e 89 cores fixas, 0 variáveis): cinzas, preto (#000), verde, roxos diferentes; camadas de CSS antigas sobrepostas.
2. `disciplina.html` e `dm.html` não carregavam `style.css` e não usavam `.layout/.topo/.conteudo` (cabeçalho em cartão, sino e botões fora do padrão, vários `<h1>`).
3. Botões e campos do Bootstrap com azul padrão (#0d6efd) e cinza (modais da Início, Chat e Login).
4. `index.html`: botões do topo (tema, sino, perfil) com estilos diferentes entre si e do sino da home; avatar fora do padrão.
5. `notificacoes.css`/`perfil.css`: cores fixas; botão "Sair da conta" do pop-up de perfil sem estilo.
6. Tema claro só funcionava na Início; nas demais telas, e em partes fixas (notificações), quebrava.
7. `dialog` global com fundo preto/300px vazando para outros diálogos; `.layout` com coluna de 84px (a navbar tem 220px).
8. Estilos inline com cores em `agendamentos.js` (cards de horário) e em `disciplina.html`.
9. Títulos de aba inconsistentes ("TI2 - Front End | Login", "Disciplina-Home"…).
10. Bug: `pattern` do campo de usuário (login) inválido no Chrome atual (`-` sem escape) – validação ignorada.
11. `login2.html` com modal de cadastro vazio e 3 cópias divergentes da tela de login.

## O que foi alterado
- `style.css`: novos tokens (`--borda-forte`, `--superficie-3`, `--sucesso`, `--aviso`, `--sobreposicao`, com versão clara), ponte Bootstrap→paleta (botões, campos, modais, dropdown, cards, selos), botões circulares do topo no padrão do sino, avatar e sobretítulo padronizados, `dialog` e `.layout` corrigidos.
- `disciplina.html/css`: reescritos no layout da home; popups no desenho dos modais da Início; sem inline style.
- `dm.html/css`: reescritos no layout da home (sino no topo, chat com altura fixa e rolagem interna); somente variáveis; `h1`→`h2` nos blocos internos.
- `index.html`: dia da semana vira sobretítulo; botões do topo uniformes.
- `notificacoes.css`, `perfil.css`, `login2.css`: cores via variáveis; botão "Sair da conta" estilizado.
- Novo `assets/js/tema.js` (aplica o tema salvo em todas as telas) + `data-bs-theme` sincronizado; `home.html` só recebeu essa linha.
- `login.html`, `modulos/login/*`: título, regex e modal corrigidos; cópias sincronizadas.
- JS (mínimo): `disciplina.js` (novo seletor do título), `agendamentos.js` (classes no lugar de inline), `dm.js` (seletor `h2`), `mentora.js` (`data-bs-theme`).

## Verificação
Logins testados: aluno1, monitor1, professor1, admin1 (senha do db.json) em Início, Chat, Disciplina, Perfil, modais, tema escuro/claro, desktop e mobile (390px). Testes do projeto: 51/51 passando. `db.json` não foi alterado.

## Observações (não alteradas)
- O zip veio sem `package.json` e `index.js`; testei com um json-server próprio fora do projeto.
- `home.html` não é linkada por nenhuma tela; `about.html` está vazio.
- Pastas `_css_orig/`, `css-orig-tmp/` e `dm.orig.tmp.css` são backups não usados; `modulos/login/` duplica o login da raiz.
- O kit do Font Awesome, o Bootstrap e o jsDelivr dependem de internet.

## Atualização – nova paleta azul
Paleta: #144774, #336ea5, #4e8bb9, #6fadd2, #9ecae3. Escuro: fundos derivados de #144774 (tons mais escuros), botões/ativo em #6fadd2, destaque #9ecae3. Claro: botões em #144774, destaque #336ea5. Alterado em style.css (tokens) e nos CSS com fallbacks/sombras (navbar, perfil, notificações, monitoria-edicao, seletor, home, login, dm, disciplina). Para trocar a paleta no futuro, basta editar os tokens no início do style.css.
