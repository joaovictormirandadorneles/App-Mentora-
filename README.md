<<<<<<< HEAD
# App-Mentora-
Aplicativo para monitores em universidades
=======
# [MENTORA] - [Sistema integrado de gestão e divulgação para monitores em instituições de ensino]

## Informacoes gerais

* **Disciplina:** Trabalho Interdisciplinar II
* **Ano/Semestre:** 2026/2

## Alunos integrantes da equipe

* Aluno 1: João Victor Miranda Dorneles 
* Aluno 2: Bernardo Gabriel De Olivera Fonseca Saldanha
* Aluno 3: Bernardo Martins Takahashi Arruda
* Aluno 4: Eduardo Pires De Morais

## Professores responsáveis

* Professor 1: Hayala Nepomuceno Curto
* Professor 2: João Paulo Carneiro Aramuni
* Professor 3: Rommel Vieira Carneiro

## Resumo

O Mentora é uma aplicação web que centraliza a rotina da monitoria acadêmica em um único ambiente. A plataforma organiza o agendamento de horários, a divulgação de locais e eventos por disciplina, as notificações e a comunicação entre alunos, monitores e professores, substituindo planilhas, mensagens soltas e anotações.

O sistema permite que o aluno consulte e agende monitorias com vagas e locais claros, que o monitor edite as monitorias, notifique os inscritos e registre as horas realizadas ao concluí-las, e que todos conversem em um chat com dúvidas e respostas organizadas. O projeto foi desenvolvido na disciplina de Trabalho Interdisciplinar II.

## Problema

A gestão de horários e o controle das atividades dos monitores ainda são feitos, em muitos casos, de forma manual, por meio de planilhas, mensagens informais e anotações. Isso resulta em falta de clareza sobre horários e locais de atendimento, dificuldade de comunicação entre monitores, alunos e professores e pouca visibilidade sobre a carga horária cumprida.

Para os monitores, o resultado é dificuldade ao organizar turnos e comprovar horas. Para a coordenação e os professores, é a dificuldade de acompanhar a monitoria. Para os alunos, são atrasos e informações dispersas sobre onde e quando receber ajuda.

## Solução proposta

A solução é uma aplicação web (plataforma de gestão de monitorias) acessível pelo navegador. Ela oferece:

* Cadastro e acesso por cargo (aluno, monitor, professor e administrador);
* Gerenciamento das disciplinas de cada usuário;
* Agendamento de monitorias pelos alunos, com controle de vagas e locais;
* Edição e conclusão de monitorias pelo monitor, com registro das horas realizadas e notificação dos inscritos;
* Lembretes pessoais, eventos por disciplina e central de notificações com busca e filtros;
* Chat direto com registro de dúvidas, respostas e links de referência;
* Perfil de usuário com apelido, e alternância entre tema claro e escuro.

## Arquitetura da solução

A aplicação segue uma arquitetura cliente-servidor simples, composta por três partes:

* Front end: páginas estáticas em HTML, CSS e JavaScript puro, com Bootstrap, localizadas em `codigo/public`. Cada tela tem seus próprios scripts (login, página inicial, notificações, perfil, monitorias, agendamentos, disciplina e chat). 
* Back end: servidor Node.js com JSON Server, que serve os arquivos estáticos e apresenta uma API RESTful (`GET`, `POST`, `PUT`, `PATCH` e `DELETE`) a partir do arquivo de dados.
* Banco de dados: arquivo `codigo/db/db.json`, com entidades  (`usuarios`, `disciplinas`, `monitorias`, `ocorrencias_monitorias`, `agendamentos`, `chats`, `mensagens`, `duvidas`, `respostas`, `notificacoes`, `eventos`, entre outras).

 A descrição completa da arquitetura, das estruturas de dados e dos endpoints está em [`docs/README.md`](docs/README.md).

## Tecnologias utilizadas

* Linguagens: JavaScript, HTML5 e CSS3
* Frameworks/Bibliotecas: Node.js, JSON Server 0.17.4, Express, Bootstrap 5.3.3, Bootstrap Icons e Font Awesome
* Banco de dados: JSON (arquivo `db.json` servido pelo JSON Server)
* Ferramentas: Git e GitHub, Visual Studio Code, Miro (Design Thinking), Xournal++ (wireframes), Marvel App (protótipo interativo), Render (hospedagem).
>>>>>>> repo-ti/master
