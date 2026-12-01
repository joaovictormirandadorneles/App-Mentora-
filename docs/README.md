# Introdução

Informações básicas do projeto.

* **Projeto:** Mentora

* **Repositório GitHub:** https://github.com/ICEI-PUC-Minas-CC-TI/plu-cc-2026-2-ti2-4354100-plu-cc-2026-2-ti2-4354100-group-4/tree/master

* **Membros da equipe:**
* [João Victor Miranda Dorneles](https://github.com/jvmd1311-glitch) 
* [Bernardo Gabriel De Olivera Fonseca Saldanha](https://github.com/bernardogs04)
* [Bernardo Martins Takahashi Arruda](https://github.com/bernardomartinst)
* [Eduardo Pires De Morais](https://github.com/epmorais-arch)


## Sumário

1. [Contexto](#contexto)
   * [Problema](#problema) · [Objetivos](#objetivos) · [Justificativa](#justificativa) · [Público-Alvo](#público-alvo)
2. [Product Discovery](#product-discovery)
   * [Mapa de Stakeholders](#mapa-de-stakeholders) · [Matriz CSD](#matriz-csd) · [Pesquisa de Campo](#pesquisa-de-campo) · [Personas](#personas)
3. [Product Design](#product-design)
   * [Proposta de Valor](#proposta-de-valor) · [Histórias de Usuários](#histórias-de-usuários) · [Requisitos](#requisitos) · [User Story Map e Definição do MVP](#user-story-map-e-definição-do-mvp) · [Projeto de Interface](#projeto-de-interface)
4. [Metodologia](#metodologia)
   * [Ferramentas](#ferramentas) · [Gerenciamento do Projeto](#gerenciamento-do-projeto)
5. [Solução Implementada](#solução-implementada)
   * [Arquitetura da solução](#arquitetura-da-solução) · [Vídeo do Projeto](#vídeo-do-projeto) · [Funcionalidades](#funcionalidades) · [Minimundo](#minimundo) · [Estruturas de Dados](#estruturas-de-dados) · [Módulos e APIs](#módulos-e-apis) · [Como executar](#como-executar) · [Estado da implementação](#estado-da-implementação)
6. [Referências](#referências)

---

# Contexto
A gestão de horários e o registro de presença dos monitores em atividades acadêmicas ainda são realizados, em muitos casos, de maneira manual e pouco organizada. O projeto busca solucionar essa dificuldade por meio de uma plataforma digital que centraliza o agendamento de horários, o controle de disponibilidade e o registro de ponto dos monitores, melhorando a organização da monitoria e a experiência de quem participa do processo.

## Problema
Diversos ambientes educacionais, como escolas, faculdades e cursos preparatórios, ainda dependem de processos manuais e descentralizados para gerenciar suas atividades de monitoria. Atualmente, a organização de escalas, a confirmação de horários e o controle de ponto costumam ser feitos por meio de planilhas, mensagens informais ou anotações dispersas.

Essa falta de padronização gera uma série de falhas operacionais: a coordenação enfrenta dificuldades para acompanhar a disponibilidade da equipe e controlar a carga horária cumprida, enquanto os monitores lidam com conflitos de turnos e insegurança no registro de suas atividades. Para os estudantes, os obstáculos aparecem na forma de atrasos, falta de clareza sobre os horários de atendimento e falhas na comunicação com monitores e coordenadores.

Diante desse cenário, torna-se evidente a necessidade de uma solução digital que centralize a gestão de horários, torne o registro de ponto prático e confiável e integre a comunicação entre coordenadores, monitores e estudantes.

## Objetivos
Desenvolver um site para solucionar a má gestão de horários e do registro de presença dos monitores, oferecendo uma solução digital mais organizada, acessível e eficiente para coordenadores, monitores e estudantes.

Objetivos Específicos:
* Melhorar a organização dos horários e turnos de monitoria, permitindo o agendamento de forma centralizada e com menor risco de conflitos de disponibilidade;

* Facilitar o controle de presença dos monitores, por meio de registros mais práticos, confiáveis e de fácil consulta;

* Reduzir a necessidade de processos manuais baseados em planilhas, mensagens e registros dispersos, promovendo uma gestão mais transparente e ágil da monitoria;

* Contribuir para uma melhor experiência de uso, com uma interface simples e funcional que permita aos usuários realizar tarefas de forma intuitiva e sem dificuldades operacionais.


## Justificativa
A escolha deste tema justifica-se pelo impacto direto que a gestão da monitoria exerce sobre a qualidade do apoio acadêmico. Quando processos administrativos dependem de controles informais, a eficiência do atendimento fica comprometida, tornando relevante o desenvolvimento de uma alternativa digital que garanta maior transparência e confiabilidade às operações diárias.

Nesse sentido, o projeto busca cumprir a função de centralizar a rotina operacional da monitoria em um único ambiente acessível, contribuindo com três grupos: os monitores, que ganham autonomia e segurança para gerenciar turnos e registros de ponto; os coordenadores, que passam a contar com dados claros para acompanhar o processo como um todo; e os estudantes, que utilizam de um atendimento mais controlado e organizado.

Por fim, a proposta se fundamenta na observação prática dos desafios enfrentados no cotidiano universitário, por alunos e monitores, e reforça a importância da tecnologia como ferramenta para otimizar processos administrativos e melhorar a experiência dos usuários no ambiente educacional.

<img src="images/questionario.png" alt="perguntas">

<img src="images/questionario2.png" alt="respostas">



## Público-Alvo
O sistema é voltado principalmente para quem participa da organização e da rotina da monitoria diretamente. O grupo principal de usuários é formado pelos monitores, que gerenciam seus horários, confirmar disponibilidade e registrar presença durante os atendimentos. Eles costumam ter conhecimento básico de tecnologia e usam ferramentas digitais no dia a dia, mas precisam de uma interface simples e intuitiva para fazer tudo sem complicação e de forma rápida.

Além deles, o sistema atende os coordenadores de monitoria e outros responsáveis pela gestão acadêmica, que os permite acompanharo processo como um todo. Além disso, outro grupo que fará uso da platafrma, são estudantes que procuram a monitoria: mesmo que usem o sistema de forma mais direta ou limitada, eles necessitam de formas de acessar horários e da disponibilidade dos monitores, e a organização do atendimento impacta diretamente a experiência deles.

Assim, a plataforma atende perfis com necessidades diferentes, mas todos conectados ao mesmo objetivo: deixar a monitoria mais bem organizada e facilitar o acesso aos atendimentos.

<img src="images/mapastake.png" alt="mapa-de-stakeholders">

# Product Discovery

Nesta etapa, aprofundamos a compreensão do problema escolhido a partir da perspectiva de quem o vivencia. O grupo levantou evidências concretas de campo, e as converte em artefatos que sustentam as decisões de produto realizadas na etapa de Product Design.

## Mapa de Stakeholders

<img src="images/mapastake.png" alt="mapa-de-stakeholders">


## Matriz CSD

<img src="images/matrizalinha.png" alt="matriz-de-alinhamento-csd">


## Pesquisa de Campo

<img src="images/questionario.png" alt="perguntas">
<img src="images/questionario2.png" alt="respostas">

A pesquisa de campo confirmou na prática que a gestão dos horários e o controle de presença dos monitores ainda dependem de rotinas manuais e pouco estruturadas, provocando conflitos de escala, falhas de comunicação e pouca visibilidade sobre os atendimentos. Em vez de partir apenas de suposições da equipe, esses resultados ajudaram a moldar os perfis de usuários e a definir as prioridades do sistema com base na realidade de quem participa da monitoria no dia a dia.

## Personas

<img src="images/image.png" alt="persona">

A partir da pesquisa de campo, identificamos quatro personas principais envolvidas na gestão de monitoria acadêmica:

1. Monitor Acadêmico
**Mapa de empatia:**
- **Pensa:** "Quero organizar meu horário sem conflitos e registrar minha presença facilmente."
- **Sente:** Ansiedade com sobrecarga de tarefas e insegurança em relação ao controle de ponto.
- **Ouve:** Solicitações de coordenação, dúvidas dos estudantes e necessidade de manter presença regular.
- **Vê:** Planilhas, mensagens e registros manuais que dificultam a organização.
- **Faz:** Confirma turnos, gerencia disponibilidade e registra atendimento.
- **Deseja:** Uma solução simples para agendar horários e registrar presença sem erros.

2. Coordenador de Monitoria
**Mapa de empatia:**
- **Pensa:** "Preciso organizar turnos com eficiência e acompanhar a presença dos monitores."
- **Sente:** Pressão para manter a monitoria funcionando sem conflitos e atrasos.
- **Ouve:** Relatos de monitores e estudantes sobre dificuldades de organização.
- **Vê:** Falhas em registros manuais e baixa visibilidade sobre a disponibilidade dos monitores.
- **Faz:** Distribui horários, valida presença e organiza a escala.
- **Deseja:** Controle centralizado da monitoria e redução de conflitos.

3. Estudante
**Mapa de empatia:**
- **Pensa:** "Quero encontrar horários claros e confiáveis para receber ajuda acadêmica."
- **Sente:** Frustração ao não encontrar atendimento disponível ou organizado.
- **Ouve:** Indicações de colegas, professores e grupos de comunicação.
- **Vê:** Horários pouco claros e comunicação dispersa.
- **Faz:** Busca monitoria e participa dos atendimentos.
- **Deseja:** Acesso rápido e eficiente aos horários dos monitores.

4. Professor Responsável
**Mapa de empatia:**
- **Pensa:** "A monitoria deve apoiar a disciplina de forma organizada e eficiente."
- **Sente:** Preocupação com a qualidade do suporte acadêmico e a organização da rotina.
- **Ouve:** Dúvidas e pedidos dos estudantes sobre horários e atendimento.
- **Vê:** Falhas na comunicação e ausência de controle sobre a presença dos monitores.
- **Faz:** Acompanha a atuação da monitoria e valida o funcionamento dos atendimentos.
- **Deseja:** Maior transparência e organização no processo de monitoria.

Essas personas mostram que a solução deve atender diferentes perfis, mas com um objetivo comum: melhorar a organização de horários, facilitar a comunicação e garantir um controle mais confiável da presença dos monitores.

# Product Design

Nesse momento, vamos transformar os insights e validações obtidos em soluções tangíveis e utilizáveis. Essa fase envolve a definição de uma proposta de valor, a redação das histórias de usuário, a organização de tudo em um User Story Map e a criação de wireframes, mockups e protótipos que detalham a interface e a experiência do usuário.

## Proposta de Valor

<img src="images/proposta-de-valor.png" alt="proposta e personas de todos">


## Histórias de Usuários

Com base na análise das personas foram identificadas as seguintes histórias de usuários:

| EU COMO...`PERSONA` | QUERO/PRECISO ...`FUNCIONALIDADE` | PARA ...`MOTIVO/VALOR` |
| --------------------- | ---------------------------------- | ---------------------- |
| Monitor acadêmico | Agendar meus horários de atendimento e visualizar minha disponibilidade | Organizar melhor minha rotina e evitar conflitos de agenda |
| Coordenador de monitoria | Definir turnos, acompanhar presença e verificar os horários dos monitores | Garantir organização e controle eficiente da monitoria |
| Estudante | Consultar os horários disponíveis e entrar em contato com o monitor | Receber ajuda acadêmica no momento adequado |
| Professor responsável | Acompanhar a atuação da monitoria e validar os registros de presença | Melhorar o suporte pedagógico e a qualidade do atendimento |

Essas histórias representam as necessidades centrais do sistema, conectando as diferentes personas ao objetivo principal de organizar horários, facilitar a comunicação e controlar a presença dos monitores.

<img src="images/historia-de-usuario.png" alt="historia de usuario no miro">

## Requisitos

As tabelas que se seguem apresentam os requisitos funcionais e não funcionais que detalham o escopo do projeto.

### Requisitos Funcionais

| ID     | Descrição do Requisito | Prioridade |
| ------ | ---------------------- | ---------- |
| RF-001 | Permitir que o monitor cadastre sua disponibilidade de horários para atendimento | ALTA |
| RF-002 | Permitir que o monitor consiga bater o ponto registrando o horario do inicio e de saida | ALTA |
| RF-003 | Permitir que o estudante consulte os horários disponíveis da monitoria | ALTA |
| RF-004 | Permitir que o monitor registre sua presença em cada turno realizado | ALTA |
| RF-005 | Permitir que o coordenador visualize os registros de presença e o desempenho dos monitores | MÉDIA |
| RF-006 | Permitir que o professor acompanhe a atuação da monitoria e os atendimentos realizados | MÉDIA |

### Requisitos não Funcionais

| ID      | Descrição do Requisito | Prioridade |
| ------- | ---------------------- | ---------- |
| RNF-001 | O sistema deve ser responsivo e compatível com uso em desktop e dispositivos móveis | MÉDIA |
| RNF-002 | A interface deve ser intuitiva, clara e de fácil utilização para monitores, coordenadores, estudantes e professores | ALTA |
| RNF-003 | Os dados de horários, turnos e presença devem ser armazenados com consistência e segurança | ALTA |
| RNF-004 | O sistema deve apresentar informações de agenda e presença com tempo de resposta rápido | MÉDIA |


## User Story Map e Definição do MVP
<img src="images/user-story-map.png" alt="user story map">

**Sprint 1 - MVP**  Cadastro e acesso por e-mail e senha; definição de cargos; divulgação de horários; alertas sobre troca de horário; visualização, download e upload de materiais; exibição de horários e locais; cadastro de monitor; comprovação das horas do monitor; interface para envio de mensagens e notificação de mensagens. 

**Sprint 2**  Recuperação de senha; notificações multicanal; diretório central por disciplina; organização de materiais por pastas; agendamento com o monitor; filtros de agenda por disciplina; confirmação de presença pelo aluno; visualização de alunos agendados; histórico de dúvidas. 

**Sprint 3** Edição de perfil; agendamento de comunicados; histórico de avisos enviados; anexação de links temporários; atualização da agenda em tempo real; cancelamento ou reagendamento de sessão; exportação do relatório de presença; painel de métricas da turma; anexação de prints ou arquivos na conversa.

Assim, o **MVP corresponde à Sprint 1**, pois entrega o fluxo essencial de acesso, organização da monitoria, consulta de informações, registro das horas e comunicação básica. As Sprints 2 e 3 ampliam a solução com recursos de recuperação, filtragem, acompanhamento, histórico, relatórios e colaboração.

## Projeto de Interface

Artefatos relacionados com a interface e a interacão do usuário na proposta de solução.

### Wireframes

Estes são os protótipos de telas do sistema:
<br>

**Tela de login**

Primeira tela que o usuário acessa, sendo possível visualizar o logotipo do sistema, logo da instituição, descrição das atividades desenvolvidas no programa e campos para e-mail-senha e código de acesso.

>> protótipo principal da página de login
![Tela de Login](images/wireframes/01pgLogin.png)
<br>

**Tela inicial do sistema**

Apresenta a visão geral das disciplinas, acesso rápido ao perfil e o planejamento semanal, barra lateral para navegação rápida e ações rápidas, como agendar novos horários, criar um novo lembrete, visualizar as disciplinas disponíveis e links para as monitorias online

>> <sub>protótipo da página inicial do sistema
![Tela inicial](images/wireframes/02pgInicio.png)

<br>

**Página de notificações**

Apresenta a visão geral das notificações com barras de progresso que demonstram a proporção entre as notificações vindas de chats e notificações vindas de avisos e lembretes. Também possui uma interface para criar eventos, gerar novo comunicado, adicionar um lembrete ou editar algum lembrete criado por você. as notificações são distribuídas em campos que as separam em tags, facilitando o acesso e visualização das notificações

>> <sub>protótipo da página de notificações
![Página de notificações](images/wireframes/03pgNotif.png)

<br>

**Página de perfil e compartilhamento**

Apresenta a visão dos dados de um usuário e o permite visualizar as disciplinas, informações de contato pessoal e os agendamentos mais recentes. Ao apertar no ícone de compartilhamento, a página exibe o link do perfil e atalhos para enviar o perfil para outro chat.

>> <sub>protótipo principal do perfil
![Perfil de usuário](images/wireframes/04pgPerfil.png)

>>> <sub>protótipo de compartilhamento
>>>![Perfil de Compartilhamento](images/wireframes/05pgPerfilShare.png)
<br>

**Página de calendário**

Apresenta a visualização mensal dos lembretes e datas. Permite a mudança de visualização (mensal -> semanal), agendar novo evento, criar aleta e editar algum dos eventos já criados. Os eventos criados são divididos por tags específicas e mostra a descrição de cada um e um circulo mostrando a proporção entre alertas totais e cada uma das tags.

>> <sub>protótipo do calendário integrado
![Página do calendário](images/wireframes/06pgCalendar.png)
<br>

**Página inicial das Disciplinas**

Apresenta a visão geral das disciplinas, acesso rápido à informação dos monitores, próximos eventos agendados para a disciplina, calendário mensal e acesso rápido aos diretórios individuais de cada disciplina.

>> <sub>Protótipo da página inicial da disciplina
![Página inicial da disciplina](images/wireframes/07pgDisHome.png)
<br>

**Agendamento de Horários**

Apresenta a página de disponibilidade de cada um dos monitores. Para cada um deles, uma barra de rolagem permitindo a visualização do horário, local, quantidade de vagas disponíveis, botão para ativar notificações de alteração e disponibilidade, edição de horários (para o monitor) e disponibilidade do link para monitoria online.

>> <sub>protótipo de campos de agendamento
![Agendamento com o monitor](images/wireframes/08pgAgendar.png)
<br>

**Edição de data e configuração de notificações**

Ao apertar o botão de editar, o monitor poderá editar as informações acerca do seu horário de monitoria, descrição da aula, data/hora, local(campus, prédio e andar) e adicionar tags para a aula (Aulão, resulução de lista, revisão, etc...). Após alterar alguma informação, terá a opção de agendar ou enviar a notificação imediatamente, ajudando a controlar melhor a dinâmica de avisos. Cada aula marcada com tags deverá ter um comportamento diferente ordenada pela seleção (aulões serão notificados para todos os alunos com cadastro na disciplina, por exemplo).

>> <sub>protótipo de seleção de data, tag e descrição
![Página de edição da monitoria](images/wireframes/10pgEditDataNot.png)

>> <sub>protótipo de seleção de local da monitoria
![Página da Edição de local da monitoria](images/wireframes/11pgEditLocal.png)

<br>

**Arquivos e diretórios da disciplina**

Apresenta a página de materiais e links de ancoragem dos respectivos arquivos, com o nome do arquivo e uma pequena descrição. Serão organizados entre Materiais de estudo, Provas antigas, listas e uma parte dedicada a links temporários que devem ser usados para anexar links para uso esporádico ou em um contexto específico de uma aula.

>> <sub>protótipo de arquivos da disciplina
![Diretório geral da disciplina](images/wireframes/09pgDisArquivo.png)

<br>

**Seleção de chats**

Apresenta todos os chats recentes e permite o filtro de busca para encontrar conversas recentes ou específicas. Cada conversa com o usuário apresenta sua foto/ícone de perfil, nome e a ultima mensagem do chat. Cada chat poderá ser marcada com tags (divisão por disciplina, monitor, professor ou favoritos) para facilitar a organização. Ao lado da aba página principal, poderão ser visualizados os monitores com os quais o usuário já teve contato a partir de um menu colapsável.

>> <sub>protótipo da lista de chats recentes
![Aba de conversas](images/wireframes/13pgListaChat.png)

<br>

**Chat direto**

Ao acessar qualquer botão de mensagem, o usuário é direcionado a uma página permite a troca de mensagens entre dois usuários, permitindo o anexo de links e imagens. Ao posicionar o mouse ao lado de uma mensagem, é possível marcar ela com uma tag de dúvida e atribuir um nome (titulo). Após isso, os usuários podem acessar as dúvidas a partir de uma barra lateral, permitindo a edição, resposta ou exclusão da dúvida. Um usuário pode responder à própria dúvida ou a uma dúvida do outro usuário a partir do mesmo menu ao lado de uma mensagem, permitindo-o selecionar uma dúvida e marcando a mensagem como uma resposta ou a partir da barra lateral de visualização. Ao lado da página das mensagens, é possível visualizar as informações públicas do outro usuário juntamente ao seu tipo (aluno, professor, monitor).

>> <sub>protótipo de interface de conversa entre usuários
![Aba de conversas](images/wireframes/12pgConversa.png)


<br>
<br>

### User Flow

![User Flow](images/user-flow.png)

### Protótipo Interativo

✅ [Protótipo Interativo (MarvelApp)](https://marvelapp.com/prototype/1d1e1ae9)  


<!-- <iframe src="https://marvelapp.com/prototype/1d1e1ae9" width="100%" height="auto"></iframe> -->

# Metodologia

Detalhes sobre a organização do grupo e as ferramentas utilizadas.

## Gerenciamento do Projeto

Divisão de papéis no grupo e apresentação da estrutura da ferramenta de controle de tarefas (Kanban), utilizada para acompanhar o backlog do produto e o andamento das três sprints.

A **Sprint 1** concentrou o desenvolvimento de interfaces e o início do desenvolvimento da estrutura de dados, com acesso ao sistema, consulta de horários e materiais, cadastro de monitor, registro das horas e comunicação básica. A **Sprint 2** ampliou o sistema com recuperação de senha, filtros, agendamento, confirmação de presença e histórico. A **Sprint 3** reuniu recursos complementares, como edição de perfil, atualização da agenda, reagendamento, relatórios e métricas, e uniu todas as funcionalidades.

#### Scrum: Revisões semanais e alinhamento

O desenvolvimento foi dividido nas três sprints já descritas no User Story Map. Do Scrum, o grupo adotou principalmente as reuniões semanais de revisão e alinhamento, onde a equipe:

 - Revisava o que havia sido feito desde a reunião anterior e compartilhava resultados;
 - Discutia dúvidas, dificuldades e dependências entre os membros do grupo;
 - Definia prioridades e as tarefas da próxima semana a partir do backlog.

Assim, o grupo tinha a mesma visão da situação do projeto e os problemas existentes, dessa forma, os erros eram corrigidos antes de afetar a entrega da sprint.

#### Extreme Programming: Entrega final

Para a entrega final, o grupo utilizou de práticas de XP voltadas à qualidade do código e à estabilização do produto:

 - Entregas pequenas e frequentes, com integração contínua ao repositório.
 - Revisão de código por outro integrante, antes de incorporar as mudanças.
 - Testes frequentes, com roteiros escritos pelo grupo, como os do chat e dos filtros de notificação.
 - Código simples e refatoração.
 - Propriedade coletiva do código e programação em par nos pontos mais difíceis.

 #### Kanban: Controle de tarefas

O acompanhamento das tarefas foi realizado por meio de um quadro Kanban, apresentado acima. As atividades foram organizadas nas colunas **A fazer**, **Em andamento** e **Completo**, permitindo visualizar o progresso do trabalho e identificar as próximas entregas. Cada cartão contém a tarefa, a prioridade e, quando aplicável, o integrante responsável, facilitando a divisão de responsabilidades e o acompanhamento do status da solução.

## Ferramentas

Relação de ferramentas empregadas pelo grupo durante o projeto.

| Ambiente | Plataforma | Link de acesso |
| -------- | ---------- | -------------- |
| Processo de Design Thinking | Miro | [Board de Design Thinking](https://miro.com/app/board/uXjVHy5TQHE=/) |
| Repositório e versionamento do código | GitHub | [Repositório do projeto](https://github.com/ICEI-PUC-Minas-CC-TI/plu-cc-2026-2-ti2-4354100-plu-cc-2026-2-ti2-4354100-group-4) |
| Desenvolvimento da aplicação | Visual Studio Code, HTML, CSS, JavaScript, Node.js e JSON Server | [Código da aplicação](../codigo/) |
| Hospedagem do site | Render | [Página principal](https://render.com/) |
| Protótipos de interface | Xournal++ | [Página principal](https://xournalpp.github.io) |
| Protótipo interativo | Marvel App | [Página principal](https://marvelapp.com/) |

As atividades de Design Thinking e os artefatos de descoberta e ideação foram organizados no Miro, enquanto o armazenamento e o versionamento do código foram pelo GitHub. Para a hospedagem do site foi utilizado o Render, e o protótipo interativo foi desenvolvido no Marvel App. Os wireframes foram desenhados à mão no Xournal++ (disponível para macOS, Windows e Linux) e estão na pasta [wireframes](images/wireframes).

# Solução Implementada

O **Mentora** é uma aplicação web que centraliza a rotina da monitoria acadêmica: cadastro e acesso por cargo, gerenciamento de disciplinas, agenda e lembretes pessoais, notificações, agendamento de monitorias pelos alunos, edição e conclusão de monitorias pelos monitores, eventos por disciplina e um chat direto com dúvidas e respostas. A aplicação é composta por um front end em HTML, CSS e JavaScript  (com Bootstrap) e um back end simplificado em Node.js com JSON Server, que exibe uma API RESTful a partir do arquivo `codigo/db/db.json`.

##  Arquitetura da solução

```text
┌──────────────────────────────┐        HTTP / JSON (fetch)        ┌──────────────────────────────┐
│   FRONT END (codigo/public)  │ ────────────────────────────────▶ │  BACK END (JSON Server 0.17) │
│  HTML + CSS + JS + Bootstrap │ ◀──────────────────────────────── │  API REST: /usuarios,        │
│                              │                                   │  /monitorias, /mensagens…    │
│  localStorage: sessão e tema │                                   │                              │
│                              │                                   │  Persistência: db/db.json    │
└──────────────────────────────┘                                   └──────────────────────────────┘
```

* Front end: páginas estáticas servidas pelo próprio JSON Server. Cada tela tem seus scripts: `login.js`, `mentora.js` (home), `perfil.js`, `notificacoes.js`, `navbar.js`, `seletor-data-hora.js`, `monitorias.js`, `monitoria-edicao.js`, `agendamentos.js`, `disciplina.js`, `dm.js` e `duvidas.js`.
* Back end e banco de dados: o JSON Server transforma cada chave de nível superior do `db.json` em uma coleção com rotas `GET`, `POST`, `PUT`, `PATCH` e `DELETE`.
* Sessão: o usuário autenticado é guardado em `localStorage.usuarioCorrente`, assim como a preferência de tema.
* Tempo quase real: o chat consulta a API a cada 2 segundos; a atualização de apelido entre abas usa `BroadcastChannel`.


## Vídeo do Projeto

O vídeo a seguir traz uma apresentação do problema que a equipe está tratando e a proposta de solução. ⚠️ EXEMPLO ⚠️

[![Vídeo do projeto](images/video.png)](https://www.youtube.com/embed/70gGoFyGeqQ)

<details>
<summary>⚠️ Como preencher esta seção (apague antes de entregar)</summary>

O vídeo de apresentação é voltado para que o público externo possa conhecer a solução. O formato é livre, sendo importante que seja apresentado o problema e a solução numa linguagem descomplicada e direta. Inclua um link para o vídeo do projeto.

</details>

## Funcionalidades

Esta seção apresenta as funcionalidades da solução.

### Funcionalidade 1 - Cadastro e autenticação de usuários

Permite criar uma conta de aluno, entrar no sistema com login e senha e encerrar a sessão. O login passa por validação de formato antes da consulta à API. A criação de conta de monitor está bloqueada: o sistema avisa que é preciso vincular uma disciplina e informar horários, capacidade e local. A troca de cargo também recusa promover alguém a monitor. Páginas protegidas redirecionam ao login quando não há sessão.

* Estrutura de dados: `usuarios`, `monitores`, `disciplinas`
* Instruções de acesso:
  * Acesse `http://localhost:3000/login.html`
  * Para entrar, informe login e senha (ex.: `aluno1` / `123456`)
  * Para se cadastrar, clique em **Criar nova conta, preencha os dados e clique em **Salvar**
* **Tela da funcionalidade:**

![Tela de login](images/telas/login.png)
![Tela de cadastro](images/telas/cadastro.png)

### Funcionalidade 2 - Página inicial (painel do usuário)

Tela principal após o login. Exibe cumprimento conforme o horário, o avatar com iniciais (ou foto), o carrossel com as disciplinas do usuário e a lista de Próximas tarefas, que apresenta em ordem cronológica as monitorias das duas próximas semanas, os agendamentos, os lembretes e as tarefas. O monitor dono da monitoria também vê as que já começaram e ainda não foram concluídas. A página inclui alternância entre tema claro e escuro a barra de navegação do sistema.

* Estrutura de dados: `usuarios`, `disciplinas`, `monitorias`, `ocorrencias_monitorias`, `agendamentos`, `tarefas`, `notificacoes`
* Instruções de acesso:
  * Efetue login; o sistema abre `index.html`
  * Use o botão de lua/sol no topo para trocar o tema
* **Tela da funcionalidade:**

![Página inicial](images/telas/inicio.png)

### Funcionalidade 3 - Gerenciamento de disciplinas

Permite ao usuário adicionar ou remover disciplinas da sua lista, em uma janela com carrosséis de disciplinas disponíveis e já vinculadas. Essa escolha define quais avisos globais de disciplina o usuário recebe.

* Estrutura de dados: `usuarios` (campo `id_disciplinas`), `disciplinas`
* Instruções de acesso:
  * Na página inicial, clique em **Gerenciar disciplinas**
  * Escolha a disciplina desejada e confirme a adição ou a remoção
* **Tela da funcionalidade:**

![Gerenciar disciplinas](images/telas/gerenciar-disciplinas.png)

### Funcionalidade 4 - Lembretes pessoais com seletor de data e hora

Cada usuário cria, edita e exclui lembretes com título, descrição, data e horário e categoria (pessoal, prova, estudos ou trabalho). Data e hora são escolhidas em dois seletores próprios: um calendário mensal e um relógio analógico. Os lembretes aparecem em Próximas tarefas e são gravados como notificações privadas e silenciosas do próprio autor.

* Estrutura de dados: `notificacoes`, `tags`
* Instruções de acesso:
  * Na página inicial, clique em **Novo lembrete**, preencha o formulário e salve
  * Para alterar, clique em **Editar lembretes** e escolha o item
  * Para remover, use a lixeira ao lado do lembrete
* **Tela da funcionalidade:**

![Lembretes e seletor de data e hora](images/telas/lembretes.png)

### Funcionalidade 5 - Central de notificações

O ícone de sino abre o painel de notificações do usuário, da mais recente para a mais antiga. As notificações são globais (enviadas a todos os inscritos em uma disciplina) ou privadas* (destinadas a uma pessoa, como os lembretes). Cada cartão mostra tags, título, data e mensagem, marca (Expirado) quando a data já passou e permite marcar como lida ou não lida. O painel oferece busca por texto em tempo real e filtros por categoria e por tag, combináveis. Está disponível na página inicial, na disciplina e no chat.

* Estrutura de dados: `notificacoes`, `tags`, `usuarios`
* Instruções de acesso:
  * Clique no ícone de sino no topo de qualquer tela
  * Digite no campo de pesquisa e/ou escolha categoria e tag
* **Tela da funcionalidade:**

![Central de notificações](images/telas/notificacoes.png)

### Funcionalidade 6 - Perfil de usuário e apelido

Janela de perfil acessível pelo avatar ou pelo ícone de usuário. No próprio perfil, o usuário vê nome, cargo, e-mail institucional e demais dados, e pode editar o apelido, com validação de 2 a 30 caracteres, contador e mensagem de sucesso. A atualização aparece na saudação e é sincronizada entre abas abertas. No perfil de outra pessoa, dados privados como e-mail e matrícula não são exibidos.

* Estrutura de dados: `usuarios`, `disciplinas`
* Instruções de acesso:
  * Clique no avatar ou no ícone de usuário
  * Clique no lápis ao lado do apelido, digite o novo valor e salve
* **Tela da funcionalidade:**

![Perfil do usuário](images/telas/perfil.png)

### Funcionalidade 7 - Agendamento de monitorias

O aluno consulta as monitorias das duas próximas semanas e agenda um horário. Cada cartão mostra disciplina, data, horário, local e vagas disponíveis. Antes de gravar, o sistema confere se o aluno já está agendado naquela monitoria e se ainda há vaga, e então atualiza o número de inscritos. O monitor dono da monitoria não agenda: ele a edita e conclui. Na página da disciplina, é possível ver os monitores e seus horários com as vagas; o agendamento por essa página aparece como "em breve".

* Estrutura de dados: `monitorias`, `ocorrencias_monitorias`, `agendamentos`, `locais`
* Instruções de acesso:
  * Na página inicial, clique em **Novo agendamento**
  * Escolha a monitoria desejada e clique em **Agendar**
  * O agendamento passa a aparecer em Próximas tarefas
* **Tela da funcionalidade:**

![Agendamento de monitorias](images/telas/agendamento.png)

### Funcionalidade 8 - Edição e conclusão de monitorias (monitor)

O monitor dono de uma monitoria pode editar uma ocorrência específica: horário, duração (1 a 4 horas), capacidade, descrição, tag (Aulão, Revisão ou Resolução de lista) e local. O local é escolhido por campus, prédio, andar e sala, validados pelos limites do prédio cadastrado. A edição respeita uma janela de tempo: aulões podem ser alterados até 5 dias antes do início; as demais monitorias, no dia ou no dia anterior; nenhuma pode ser alterada depois de iniciada. Ao mudar local, horário ou tag, o sistema oferece notificar os inscritos com uma notificação global que mostra o que mudou. Para aulões, o monitor também pode publicar um comunicado, que vira evento da disciplina e notificação. Após o término, o monitor conclui a monitoria, o que registra as horas realizadas e serve como comprovação da carga horária.

* Estrutura de dados: `ocorrencias_monitorias`, `monitorias`, `locais`, `eventos`, `notificacoes`
* Instruções de acesso:
  * Entre como monitor (`monitor1` / `123456`)
  * Na página inicial ou na página da disciplina, localize a monitoria e use **Editar** ou **Concluir**
* **Tela da funcionalidade:**

![Edição e conclusão de monitoria](images/telas/edicao-monitoria.png)

### Funcionalidade 9 - Eventos da disciplina

Na página da disciplina, é possível publicar eventos e avisos com título, descrição, data e hora. Os eventos são exibidos em cartões e podem ser editados ou excluídos com confirmação.

* Estrutura de dados: `eventos`, `disciplinas`
* Instruções de acesso:
  * Na página inicial, clique em uma disciplina (ou acesse `disciplina.html?id=<id>`)
  * Clique em **Novo Evento**, preencha o formulário e salve
  * Use o lápis para editar ou a lixeira para excluir
* **Tela da funcionalidade:**

![Eventos da disciplina](images/telas/eventos.png)

### Funcionalidade 10 - Chat com dúvidas e respostas

Conversa direta entre dois usuários, com atualização automática a cada 2 segundos. É possível iniciar um novo chat e alternar entre as conversas existentes. Recursos principais:

* **Envio de mensagens**, com alinhamento diferente para as próprias e as do contato, e botão **Mostrar mais** em mensagens longas;
* **Responder** uma mensagem específica, exibindo a citação;
* **Editar e excluir** mensagens próprias em até 15 minutos; a exclusão é lógica e mantém o registro como "Mensagem apagada";
* **Dúvidas**: o painel lateral permite registrar uma dúvida com título de até 30 caracteres e texto, listada com contador;
* **Respostas**: cada dúvida recebe respostas, com **link de referência** opcional (título e URL). A dúvida é considerada respondida quando existe ao menos uma resposta;
* **Remoção** de respostas e de dúvidas (ao remover a dúvida, suas respostas são removidas junto);
* **Painel de informações** com nome, cargo, e-mail e telefone do contato e a próxima monitoria da disciplina, com sala e prédio.

* Estrutura de dados: `chats`, `mensagens`, `duvidas`, `respostas`, `usuarios`
* Instruções de acesso:
  * Efetue login e acesse `http://localhost:3000/dm.html`
  * Use **Novo chat** para iniciar uma conversa e o menu ao lado da mensagem para responder, editar ou excluir
* **Tela da funcionalidade:**

![Chat com dúvidas e respostas](images/telas/chat.png)

## Minimundo

O Mentora organiza a monitoria acadêmica de uma instituição de ensino.

* **Usuários** possuem login, senha, nome, apelido, e-mail, telefone, GitHub, matrícula, período, campus, cursos e um **cargo**: administrador (`adm`), professor (`prof`), monitor (`mon`) ou aluno (`alu`). Cada usuário se vincula a uma ou mais **disciplinas** (`id_disciplinas`). Uma disciplina tem nome, sigla (*alias*), período, um professor responsável e um monitor. O vínculo entre monitor e disciplina fica em **monitores**, com descrição e carga horária.

* O **local** das monitorias vem de uma estrutura de campi e prédios, e cada prédio informa o número máximo de andares e de salas. Uma **monitoria** é uma regra semanal oferecida por um monitor: dia da semana, horário de início, duração, capacidade, tag opcional e local. Cada vez que a monitoria acontece em uma data, ela gera uma **ocorrência**, que guarda os inscritos, o local e a tag daquele dia, se foi concluída e quantas horas foram realizadas. O aluno reserva uma vaga criando um **agendamento** para uma ocorrência.

* A comunicação ocorre por **chats** entre dois usuários, com **mensagens**. **Dúvidas** (título, texto e autor) e **respostas** (texto e link de referência opcional) são registros próprios, associados a um chat. O sistema ainda gera **notificações** globais (para os inscritos de uma disciplina) ou privadas (para uma pessoa), mantém **eventos** da disciplina, **tarefas** e **arquivos**, e classifica tudo por **tags**.

Regras de negócio principais:

* Todo acesso exige usuário e senha cadastrados; páginas protegidas redirecionam ao login sem sessão.
* Apenas contas de aluno podem ser criadas pelo cadastro; monitores dependem de vínculo com disciplina, horários e local.
* Um usuário só altera o próprio apelido (2 a 30 caracteres); dados privados de terceiros não são exibidos.
* Notificações globais só aparecem para quem está inscrito na disciplina; as privadas, para o autor e o destinatário.
* O aluno só agenda uma vez cada ocorrência, e apenas enquanto houver vagas; o monitor dono da monitoria não agenda.
* Só o monitor dono edita uma ocorrência. Aulões podem ser alterados até 5 dias antes; as demais monitorias, no dia ou no dia anterior; nenhuma depois de iniciada ou concluída.
* A duração de uma monitoria vai de 1 a 4 horas, a capacidade é de até 500 vagas e a descrição, de até 300 caracteres. O local deve respeitar os limites do prédio.
* A conclusão só é permitida após o término da ocorrência e registra como horas realizadas a duração dela.
* Mensagens só podem ser editadas ou apagadas pelo autor em até 15 minutos; a exclusão preserva o registro.

## Estruturas de Dados

Os dados ficam em `codigo/db/db.json` e são servidos pelo JSON Server. A organização do banco, os relacionamentos e o diagrama estão descritos em [`codigo/db/README.md`](../codigo/db/README.md).

### Estrutura de Dados - Usuários

Pessoas do sistema, usadas no login, no perfil e como remetentes e destinatários. O campo `id_disciplinas` define em quais disciplinas o usuário está inscrito.

```json
{
  "id": 1,
  "login": "aluno1",
  "nome": "Aluno Teste",
  "apelido": "",
  "email": "aluno@teste.com",
  "telefone": "123456789",
  "github": "https://github.com/aluno1",
  "senha": "123456",
  "cargo": "alu",
  "periodo": 1,
  "matricula": "202600001",
  "campus": "Puc Lourdes",
  "cursos": [1],
  "id_disciplinas": [4, 33],
  "hora_login": "2026-11-26T18:00:00Z",
  "logado": false,
  "hora_logout": "2026-11-26T19:00:00Z"
}
```

### Estrutura de Dados - Cursos

```json
{ "id": 1, "nome": "Ciência da Computação" }
```

### Estrutura de Dados - Disciplinas

```json
{
  "id": 1,
  "nome": "Algoritmos e Estrutura de Dados 1",
  "alias": "AEDs1",
  "periodo": 1,
  "id_professor": 2,
  "id_monitor": 4
}
```

### Estrutura de Dados - Locais

Campi com seus prédios; os limites validam o andar e a sala escolhidos.

```json
{
  "id": 1,
  "campus": {
    "id_campus": 1,
    "nome_campus": "Puc Lourdes",
    "predios": [
      { "id_predio": 1, "nome_predio": "Ed. Dom Cabral", "max_andares": 6, "max_sala": 5 },
      { "id_predio": 4, "nome_predio": "Ed. Fernanda", "max_andares": 15, "max_sala": 4 }
    ]
  }
}
```

### Estrutura de Dados - Monitores

Vínculo entre um monitor e a disciplina em que atua.

```json
{
  "id": 2,
  "id_monitor": 4,
  "id_disciplina": 1,
  "descricao": "Monitora de AEDs1",
  "carga_horaria": 10
}
```

### Estrutura de Dados - Monitorias

Regra semanal de atendimento do monitor. `dia_semana` é numérico e `duracao` é dada em horas.

```json
{
  "id": 1,
  "id_monitor": 3,
  "id_disciplina": 5,
  "dia_semana": 1,
  "hora_inicio": "14:00",
  "duracao": 2,
  "capacidade": 10,
  "tag": null,
  "local": { "id_campus": 1, "id_predio": 1, "andar": 3, "sala": 302 }
}
```

### Estrutura de Dados - Ocorrências de Monitorias

Uma monitoria em uma data específica. Guarda inscritos, alterações de local e tag daquele dia e a conclusão, que registra as horas realizadas.

```json
{
  "id": 1,
  "id_monitoria": 1,
  "id_monitor": 3,
  "id_disciplina": 5,
  "dia_desde_inicio": 333,
  "hora_inicio": "14:00",
  "duracao": 2,
  "capacidade": 10,
  "inscritos": 3,
  "concluido": true,
  "concluido_em": null,
  "horas_concluidas": 2,
  "tag": null,
  "local": { "id_campus": 1, "id_predio": 1, "andar": 3, "sala": 302 }
}
```

### Estrutura de Dados - Agendamentos

Reserva de um aluno em uma ocorrência de monitoria.

```json
{
  "id": "ag-1",
  "id_aluno": 1,
  "id_monitor": 3,
  "id_disciplina": 4,
  "id_monitoria": 6,
  "dia_desde_inicio": 334,
  "data": "2026-12-01",
  "horario": "14:00",
  "status": "Agendado"
}
```

### Estrutura de Dados - Chats

```json
{
  "id": "1",
  "id_usuario_1": 1,
  "id_usuario_2": 2,
  "mensagens_acumuladas": 2
}
```

### Estrutura de Dados - Mensagens

Uma mensagem apagada mantém o registro, com `status: "Apagada"`. O campo `resposta_de` aparece quando a mensagem responde a outra.

```json
{
  "id": 1,
  "id_chat": "1",
  "id_remetente": 1,
  "texto": "Olá, professor!",
  "data_hora": "2026-11-01T19:26:50.271Z",
  "status": "Enviada"
}
```

### Estrutura de Dados - Dúvidas

```json
{
  "id": 101,
  "id_chat": "1",
  "id_autor": 1,
  "titulo": "Dúvida sobre ponteiros",
  "texto": "Como funciona a passagem por referência?",
  "data_hora": "2026-11-01T19:26:50.271Z"
}
```

### Estrutura de Dados - Respostas

A dúvida é considerada respondida quando existe ao menos uma resposta com o seu `id_duvida`.

```json
{
  "id": 1,
  "id_duvida": 101,
  "id_autor": 2,
  "texto_resposta": "Veja o material da aula 4.",
  "referencia_url": "https://exemplo.com/aula-4",
  "referencia_titulo": "Aula 4",
  "data_hora": "2026-11-01T19:42:04.576Z"
}
```

### Estrutura de Dados - Notificações (e lembretes)

As tags definem o alcance: `global` (inscritos da disciplina, com `id_disciplina` e sem `id_destinatario`), `privado` (uma pessoa) e `silencioso` (sem destaque). Um lembrete pessoal é uma notificação privada e silenciosa em que autor e destinatário são o mesmo usuário.

```json
{
  "id": "1-3",
  "id_autor": 1,
  "id_destinatario": 1,
  "id_disciplina": null,
  "id_chat": null,
  "id_mensagem": null,
  "qtd_subNot": 0,
  "titulo": "Entregar trabalho",
  "mensagem": "Enviar o TI2 até as 23h",
  "data_hora": "2026-11-30T23:00:00.000Z",
  "envio": "2026-11-26T13:42:55.415Z",
  "tags": ["privado", "silencioso", "trabalho"],
  "status": "Nao Lida",
  "link": ""
}
```

### Estrutura de Dados - Eventos

```json
{
  "id": "ev-4",
  "id_disciplina": 4,
  "id_autor": 2,
  "titulo": "Aulão de revisão",
  "mensagem": "Revisão para a prova final",
  "data_hora": "2026-12-02T18:00:00.000Z",
  "tag": "comunicado"
}
```

### Estrutura de Dados - Tarefas

```json
{
  "id": 1,
  "id_autor": 1,
  "id_disciplina": 1,
  "titulo": "Tarefa de exemplo",
  "descricao": "Descrição da tarefa de exemplo",
  "prazo": "2026-12-05T10:00:00.000Z",
  "concluido": false,
  "tags": ["urgente", "importante"]
}
```

### Estrutura de Dados - Arquivos

Materiais associados a uma disciplina, a um chat ou a uma mensagem. A coleção existe no banco, mas ainda não há tela de envio.

```json
{
  "id": 1,
  "nome_arquivo": "lista-1.pdf",
  "url": "https://drive.google.com/arquivo",
  "tipo_arquivo": "application/pdf",
  "data_envio": "2026-11-20T14:00:00Z",
  "id_disciplina": 1,
  "id_autor": 2,
  "id_chat": null,
  "id_mensagem": null
}
```

### Estrutura de Dados - Tags

Catálogo agrupado por área; alimenta os filtros de notificações e a categoria dos lembretes.

```json
{
  "notificacoes": [{ "nome": "global" }, { "nome": "privado" }, { "nome": "silencioso" }],
  "eventos": [{ "nome": "comunicado" }, { "nome": "aulão" }, { "nome": "monitoria" }],
  "tarefas": [{ "nome": "urgente" }, { "nome": "importante" }, { "nome": "opcional" }],
  "mensagens": [{ "nome": "duvidas" }, { "nome": "resposta" }, { "nome": "anexo" }],
  "lembretes": [{ "nome": "pessoal" }, { "nome": "prova" }, { "nome": "estudos" }, { "nome": "trabalho" }]
}
```

### Endpoints da API

| Recurso | Endpoint | Uso principal |
| ------- | -------- | ------------- |
| Usuários | `/usuarios` | Login (`?login=&senha=`), cadastro, perfil, apelido, disciplinas do usuário |
| Cursos | `/cursos` | Cursos dos usuários |
| Disciplinas | `/disciplinas` | Disciplinas, professor e monitor |
| Locais | `/locais` | Campi, prédios e limites de andar e sala |
| Monitores | `/monitores` | Relação monitor × disciplina |
| Monitorias | `/monitorias` | Regras semanais de atendimento |
| Ocorrências | `/ocorrencias_monitorias` | Inscritos, edição e conclusão por data |
| Agendamentos | `/agendamentos` | Agendamentos dos alunos |
| Chats | `/chats` | Conversas entre dois usuários |
| Mensagens | `/mensagens` | Envio, edição e exclusão lógica |
| Dúvidas | `/duvidas` | Dúvidas registradas no chat |
| Respostas | `/respostas` | Respostas às dúvidas, com referência |
| Notificações | `/notificacoes` | Notificações, lembretes e status de leitura |
| Eventos | `/eventos` | Eventos e comunicados da disciplina |
| Tarefas | `/tarefas` | Tarefas exibidas na página inicial |
| Arquivos | `/arquivos` | Materiais (sem tela de envio) |
| Tags | `/tags` | Categorias e filtros |

## Módulos e APIs

Esta seção apresenta os módulos e APIs utilizados no projeto.

Back end:

* Node.js - https://nodejs.org/ (inclui o executor de testes `node --test`)
* JSON Server 0.17.4 - https://github.com/typicode/json-server (API REST sobre `db.json`)

Estilos e componentes:

* Bootstrap 5.3.3 (CSS e JS) - https://getbootstrap.com/
* Bootstrap Icons 1.11.3 - https://icons.getbootstrap.com/

Fontes e ícones:

* Font Awesome 6.7.2 (CDN cdnjs) e Font Awesome Kit - https://fontawesome.com/

APIs nativas do navegador:

* `fetch` (consumo da API REST)
* `localStorage` (sessão do usuário e tema)
* Elemento `<dialog>` (notificações, lembretes, perfil e agendamento)
* `BroadcastChannel` (sincronização do apelido entre abas)

## Como executar

1. Instale o [Node.js](https://nodejs.org/) (versão LTS).
2. Na raiz do repositório, execute:

```bash
npm install
npm start
```

3. Acesse `http://localhost:3000/login.html` (não abra os arquivos via `file://`).
4. Para rodar os testes automatizados:

```bash
node --test codigo/tests/*.test.js
```

Usuários de teste (senha `123456` para todos):

| Perfil | Login | ID |
| ------ | ----- | --: |
| Administrador | `admin1` | 0 |
| Aluno | `aluno1` | 1 |
| Professor | `professor1` | 2 |
| Monitor | `monitor1` | 3 |

# Referências

As referências utilizadas no trabalho foram:

* COHN, Mike. Desenvolvimento de software com Scrum: aplicando métodos ágeis com sucesso. Porto Alegre: Bookman, 2011.
* SOMMERVILLE, Ian. Engenharia de software. 10. ed. São Paulo: Pearson, 2018.
* PRESSMAN, Roger S.; MAXIM, Bruce R. Engenharia de software: uma abordagem profissional. 9. ed. Porto Alegre: AMGH, 2021.
* BOOTSTRAP. Bootstrap 5.3: documentação. Disponível em: https://getbootstrap.com/docs/5.3/. 
* FONT AWESOME. Font Awesome: documentação. Disponível em: https://fontawesome.com/. 
* OPENJS FOUNDATION. Node.js: documentação. Disponível em: https://nodejs.org/. 
* GITHUB. Sintaxe básica de gravação e formatação no GitHub. Disponível em: https://docs.github.com/pt/get-started/writing-on-github/getting-started-with-writing-and-formatting-on-github/basic-writing-and-formatting-syntax. 
* MIRO. Miro: plataforma de colaboração visual. Disponível em: https://miro.com/. 
* RENDER. Render: documentação. Disponível em: https://render.com/docs. 
* MARVEL. Marvel: plataforma de prototipação. Disponível em: https://marvelapp.com/. 
* XOURNAL++. Xournal++: documentação. Disponível em: https://xournalpp.github.io/. 