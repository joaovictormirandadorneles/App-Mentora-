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
   * [Vídeo do Projeto](#vídeo-do-projeto) · [Funcionalidades](#funcionalidades) · [Minimundo](#minimundo) · [Estruturas de Dados](#estruturas-de-dados) · [Módulos e APIs](#módulos-e-apis)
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

Detalhes sobre a organização do grupo e o ferramental empregado.

### Ferramentas

* As ferramentas utilizadas (Miro, GitHub, Visual Studio Code, Xournal++ e Rest) estão listadas na tabela abaixo.

### Gerenciamento do Projeto

O grupo combinou duas abordagens, cada uma aplicada onde fazia mais sentido: Scrum para a cadência de revisões e o alinhamento da equipe e Extreme Programming (XP) para a entrega final.

* Scrum: revisões semanais e alinhamento

O desenvolvimento foi dividido nas três sprints já descritas no User Story Map. Do Scrum, o grupo adotou principalmente as reuniões semanais de revisão e alinhamento, nas quais a equipe:

 - Revisava o que havia sido concluído desde o encontro anterior e mostrava o resultado aos colegas;
 - discutia dúvidas, dificuldades e dependências entre os integrantes;
 - ajustava prioridades e definia as tarefas da semana seguinte a partir do backlog.

Assim, todos tinham a mesma visão do estado do produto e os problemas eram tratados cedo, antes de comprometer a entrega da sprint.

* Extreme Programming: entrega final

Para a entrega final, o grupo adotou práticas de XP voltadas à qualidade do código e à estabilização do produto:

 - Entregas pequenas e frequentes, com integração contínua ao repositório.
 - Revisão de código por outro integrante, por meio de pull requests, antes de incorporar as mudanças.
 - Testes frequentes, com roteiros escritos pelo grupo, como os do chat e dos filtros de notificação.
 - Código simples e refatoração, eliminando duplicações e melhorando a legibilidade.
 - Propriedade coletiva do código e programação em par nos pontos mais difíceis.

## Ferramentas

Relação de ferramentas empregadas pelo grupo durante o projeto.

| Ambiente | Plataforma | Link de acesso |
| -------- | ---------- | -------------- |
| Processo de Design Thinking | Miro | [Board de Design Thinking](https://miro.com/app/board/uXjVHy5TQHE=/) |
| Repositório e versionamento do código | GitHub | [Repositório do projeto](https://github.com/ICEI-PUC-Minas-CC-TI/plu-cc-2026-2-ti2-4354100-plu-cc-2026-2-ti2-4354100-group-4) |
| Desenvolvimento da aplicação | Visual Studio Code, HTML, CSS e JavaScript | [Código da aplicação](../codigo/) |
| Hospedagem do Site | Render | [Página principal](https://render.com/)
| Protótipos de Interface | Xournal++ | [Página principal](https://xournalpp.github.io) |
| Protótipos de Interativo | Marvel APP | [Página principal](https://marvelapp.com/) |

As atividades de Design Thinking e os artefatos de descoberta e ideação foram organizados no Miro, enquanto o armazenamento e o versionamento do código ficaram a cargo do GitHub. Para a hospedagem do site foi utilizado o Render, e o protótipo interativo do sistema foi desenvolvido no Marvel App. Já os wireframes de interface foram desenhados à mão no Xournal++ (disponível para macOS, Windows e Linux), incluídos neste documento e salvos na pasta [wireframes](images/wireframes) deste repositório.

## Gerenciamento do Projeto

Divisão de papéis no grupo e apresentação da estrutura da ferramenta de controle de tarefas (Kanban), utilizada para acompanhar o backlog do produto e o andamento das três sprints.

<img src="images/kanban.png" alt="Kanban">

O desenvolvimento do projeto foi organizado em duas etapas principais. Na fase de Design Thinking, o grupo investigou o problema da organização das monitorias acadêmicas, identificou os principais stakeholders e perfis de usuários, realizou a pesquisa de campo e estruturou personas, proposta de valor, histórias de usuário e requisitos. Esses artefatos orientaram a definição das funcionalidades e do MVP.

Na fase de Implementação, o grupo utilizou o framework Scrum para organizar o desenvolvimento em três sprints. A **Sprint 1** concentrou o desenvolvimento de interfaces e o início do desenvolvimento da estrutura de dados, com acesso ao sistema, consulta de horários e materiais, cadastro de monitor, registro das horas e comunicação básica. A **Sprint 2** ampliou o sistema com recuperação de senha, filtros, agendamento, confirmação de presença e histórico. A **Sprint 3** reuniu recursos complementares, como edição de perfil, atualização da agenda, reagendamento, relatórios e métricas, e uniu todas as funcionalidades.

O acompanhamento das tarefas foi realizado por meio de um quadro Kanban, apresentado acima. As atividades foram organizadas nas colunas **A fazer**, **Em andamento** e **Completo**, permitindo visualizar o progresso do trabalho e identificar as próximas entregas. Cada cartão contém a tarefa, a prioridade e, quando aplicável, o integrante responsável, facilitando a divisão de responsabilidades e o acompanhamento do status da solução.

# Solução Implementada

O Mentora é uma aplicação web que centraliza a rotina da monitoria acadêmica: cadastro e acesso por cargo, agenda e lembretes pessoais, notificações, divulgação de eventos por disciplina, agendamento de atendimentos com monitores e um chat direto com marcação e resposta de dúvidas. A aplicação é composta por um front end em HTML, CSS e JavaScript puro (com Bootstrap) e um back end simplificado em Node.js + JSON Server, que expõe uma API RESTful a partir do arquivo codigo/db/db.json.

##  Arquitetura da solução

```text
┌──────────────────────────────┐        HTTP / JSON (fetch)        ┌──────────────────────────────┐
│   FRONT END (codigo/public)  │ ────────────────────────────────▶ │  BACK END (JSON Server 0.17) │
│  HTML + CSS + JS + Bootstrap │ ◀──────────────────────────────── │  API REST: /usuarios,        │
│                              │                                   │  /mensagens, /notificacoes…  │
│  sessionStorage: sessão      │                                   │                              │
│  localStorage:   tema        │                                   │  Persistência: db/db.json    │
└──────────────────────────────┘                                   └──────────────────────────────┘
```

- Front end: páginas estáticas servidas pelo próprio JSON Server. Cada tela tem seu script: login.js, mentora.js, perfil.js, disciplina.js, agendamentos.js e dm.js.
- Back end / banco de dados: o JSON Server transforma cada chave de nível superior do db.json em uma coleção com rotas GET, POST, PUT, PATCH e DELETE.
- Sessão: o usuário autenticado é guardado em sessionStorage.usuarioCorrente; a preferência de tema (claro/escuro) fica em localStorage.
- Comunicação em tempo quase real: o chat consulta a API a cada 2 segundos; a atualização de apelido entre abas usa BroadcastChannel.

## Vídeo do Projeto

O vídeo a seguir traz uma apresentação do problema que a equipe está tratando e a proposta de solução. ⚠️ EXEMPLO ⚠️

[![Vídeo do projeto](images/video.png)](https://www.youtube.com/embed/70gGoFyGeqQ)

<details>
<summary>⚠️ Como preencher esta seção (apague antes de entregar)</summary>

O vídeo de apresentação é voltado para que o público externo possa conhecer a solução. O formato é livre, sendo importante que seja apresentado o problema e a solução numa linguagem descomplicada e direta. Inclua um link para o vídeo do projeto.

</details>

## Funcionalidades

Esta seção apresenta as funcionalidades da solução.

### Funcionalidade 1 - Cadastro de Contatos ⚠️ EXEMPLO ⚠️

Permite a inclusão, leitura, alteração e exclusão de contatos para o sistema

* **Estrutura de dados:** Contatos
* **Instruções de acesso:**
  * Abra o site e efetue o login
  * Acesse o menu principal e escolha a opção Cadastros
  * Em seguida, escolha a opção Contatos
* **Tela da funcionalidade**:

![Tela de Funcionalidade](images/exemplo-funcionalidade.png)

<details>
<summary>⚠️ Como preencher esta seção (apague antes de entregar)</summary>

Apresente cada uma das funcionalidades que a aplicação fornece tanto para os usuários quanto aos administradores da solução.

Inclua, para cada funcionalidade, itens como: (1) título e descrição da funcionalidade; (2) estrutura de dados associada; (3) instruções de acesso e uso.

</details>

## Minimundo

* O Mentora organiza a monitoria acadêmica de uma instituição de ensino. Usuários possuem login, senha, nome, e-mail, telefone e um cargo: aluno, monitor, professor ou administrador. Alunos têm um período; professores podem lecionar várias disciplinas; monitores atuam em uma disciplina e, ao se cadastrar, informam os dias da semana em que atendem e sua carga horária semanal.

* Cada disciplina tem um período, um professor responsável e um monitor. O monitor oferece monitorias, que são encontros recorrentes definidos por dia da semana, hora de início e término, capacidade de alunos e local (prédio, andar e sala). Os monitores também publicam disponibilidades, e o aluno reserva um horário criando um agendamento, que informa data, hora, modalidade (online ou local), descrição da dúvida, status (por exemplo, Pendente) e, opcionalmente, o link da reunião.

* A comunicação ocorre por chats entre dois usuários, vinculados a uma disciplina. Cada chat contém mensagens; uma mensagem pode ser respondida, editada, apagada ou classificada como dúvida (com título) ou como resposta a uma dúvida (com referência opcional em link). Arquivos e materiais de uma disciplina podem ser associados a um autor, a um chat ou a uma mensagem.

* O sistema ainda gera notificações (que podem ser globais, privadas ou silenciosas, e ter data, tags e status de leitura), eventos da disciplina (aulões, comunicados, monitorias) e tarefas/lembretes pessoais. Todas essas informações são classificadas por tags, agrupadas por tipo (notificação, evento, tarefa, mensagem e lembrete).

Regras de negócio principais:

- Todo acesso exige usuário e senha cadastrados; páginas protegidas redirecionam ao login sem sessão.
- Monitores devem informar ao menos um dia de atendimento e carga horária maior que zero.
- Um usuário só altera o próprio apelido; dados sensíveis de terceiros (e-mail, matrícula, senha) não são exibidos.
- Notificações globais valem para todos; as demais só são vistas pelo destinatário ou, na ausência dele, pelo autor.
- Mensagens só podem ser editadas ou apagadas pelo autor em até 15 minutos; mensagens apagadas não recebem respostas nem viram dúvida.
- O título de uma dúvida tem no máximo 30 caracteres; o apelido, de 2 a 30.
- Agendamentos cancelados ou concluídos deixam de aparecer nas próximas tarefas.

## Estruturas de Dados

Os dados ficam em codigo/db/db.json e são servidos automaticamente pelo JSON Server: cada chave de nível superior vira uma coleção com API RESTful (GET, POST, PUT, PATCH, DELETE).

### Estrutura de Dados - Usuários
Usuários do sistema, usados no login, no perfil e como remetentes/destinatários no chat. Campos dias_semana e carga_horaria existem apenas para monitores; apelido é preenchido pela edição de perfil.

```json
{
  "id": 3,
  "login": "monitor1",
  "nome": "Monitor Teste",
  "email": "monitor@teste.com",
  "telefone": "123456789",
  "github": "https://github.com/monitor1",
  "senha": "123456",
  "cargo": "mon",
  "periodo": 3,
  "id_disciplina": 1,
  "apelido": "Moni",
  "dias_semana": ["segunda", "quarta"],
  "carga_horaria": 12
}
```
### Estrutura de Dados - Disciplinas
```json
{
  "id": 1,
  "nome": "Nome da disciplina",
  "periodo": "1",
  "id_professor": 2,
  "id_monitor": 3
}
```
### Estrutura de Dados - Monitorias
Encontros recorrentes oferecidos por um monitor, com local e capacidade.

```json
{
  "id": 1,
  "id_monitor": 3,
  "id_disciplina": 1,
  "dia_semana": "Dia da semana",
  "hora_inicio": "00:00",
  "hora_termino": "00:00",
  "capacidade": 10,
  "andar": 1,
  "sala": "101",
  "predio": 4
}
```
### Estrutura de Dados - Disponibilidades
Janelas de horário publicadas pelo monitor, consultadas na tela de agendamento.

```json
{
  "id": 1,
  "id_monitor": 3,
  "dia_semana": "segunda",
  "hora_inicio": "14:00",
  "hora_termino": "16:00"
}
```

### Estrutura de Dados - Agendamentos
Reserva feita pelo aluno em um horário de monitor. O campo link é opcional.

```json
{
  "id": 1,
  "id_aluno": 1,
  "id_monitor": 3,
  "codigo_disciplina": "CODIGO-01",
  "data": "2026-11-30",
  "horario": "14:00",
  "modalidade": "Online",
  "status": "Pendente",
  "descricao": "Dúvida sobre ponteiros",
  "link": "https://meet.google.com/abc-defg-hij"
}
```
### Estrutura de Dados - Chats
Conversa entre dois usuários, vinculada a uma disciplina.

```json
{
  "id": "100010002",
  "id_usuario_1": 1,
  "id_usuario_2": 2,
  "id_disciplina": 1,
  "mensagens acumuladas": 2
}
```
### Estrutura de Dados - Mensagens
Mensagens do chat. A classificação como dúvida ou resposta é feita por tag e id_duvida (formado por idChat + "1" + idMensagem). Uma mensagem apagada mantém o registro com status: "Apagada".

```json
{
  "id": 3,
  "id_chat": "100010002",
  "id_remetente": 2,
  "texto": "yes",
  "tag": "resposta",
  "id_duvida": "10001000211",
  "resposta_de": null,
  "data_hora": "2026-11-01T19:42:04.576Z",
  "status": "Enviada",
  "referencia_url": "https://exemplo.com/material",
  "referencia_titulo": "Material de apoio"
}
```

### Estrutura de Dados - Notificações (e lembretes)
Avisos para o usuário. Lembretes pessoais são notificações em que id_autor e id_destinatario são o mesmo usuário.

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
  "tags": ["trabalho"],
  "status": "Nao Lida",
  "link": ""
}
```
### Estrutura de Dados - Eventos
Eventos e avisos publicados na página da disciplina.

```json
{
  "id": 4,
  "id_disciplina": 1,
  "id_autor": 1,
  "titulo": "Aulão de revisão",
  "mensagem": "Revisão para a prova final",
  "data_hora": "2026-12-02T18:00:00.000Z",
  "tag": "aviso"
}
```
### Estrutura de Dados - Arquivos
Materiais associados a uma disciplina, a um chat ou a uma mensagem.

```json
{
  "id": 1,
  "nome_arquivo": "lista-1.pdf",
  "url": "https://drive.google.com/arquivo",
  "tipo_arquivo": "application/pdf",
  "data_envio": "2026-11-20T10:00:00Z",
  "id_disciplina": 1,
  "id_autor": 2,
  "id_chat": null,
  "id_mensagem": null
}
```
### Estrutura de Dados - Tarefas
```json
{
  "id": 1,
  "id_autor": 1,
  "id_disciplina": 1,
  "titulo": "Tarefa de exemplo",
  "descricao": "Descrição da tarefa",
  "prazo": "2026-12-01T10:00:00.000Z",
  "concluido": false,
  "tags": ["urgente", "importante"]
}
```
### Estrutura de Dados - Tags
Catálogo de tags agrupado por tipo; alimenta os filtros de notificações e a categoria dos lembretes.

```json
{
  "not": [{ "nome": "global" }, { "nome": "privado" }, { "nome": "silencioso" }],
  "event": [{ "nome": "comunicado" }, { "nome": "aulão" }, { "nome": "monitoria" }],
  "task": [{ "nome": "urgente" }, { "nome": "importante" }, { "nome": "opcional" }],
  "message": [{ "nome": "duvidas" }, { "nome": "resposta" }, { "nome": "anexo" }],
  "lembrete": [{ "nome": "pessoal" }, { "nome": "prova" }, { "nome": "estudos" }, { "nome": "trabalho" }]
}
```
### Endpoints da API
| Recurso | EndPoint | Uso Principal |
| -------- | ---------- | -------------- |
|Usuários |	/usuarios |	login (?login=&senha=), cadastro, perfil, apelido, cargo
|Disciplinas |	/disciplinas |	informações do chat e do perfil
|Monitorias |	/monitorias |	próxima aula exibida no chat
|Disponibilidades |	/disponibilidades | horários livres dos monitores
|Agendamentos |	/agendamentos | CRUD de agendamentos e link da reunião
|Eventos	| /eventos |	CRUD de eventos da disciplina
|Notificações |	/notificacoes |	notificações, lembretes e status de leitura
|Tags	| /tag |	catálogos de categorias e filtros
|Chats |	/chats |	conversa do usuário logado
|Mensagens|	/mensagens |	envio, edição, dúvidas e respostas

## Módulos e APIs

Esta seção apresenta os módulos e APIs utilizados na solução.

### Back end:

* Node.js - https://nodejs.org/
* JSON Server 0.17.4 - https://github.com/typicode/json-server (API REST sobre db.json)
* Express - https://expressjs.com/ (dependência declarada no package.json)

### Estilos e componentes:

* Bootstrap 5.3.3 (CSS e JS) - https://getbootstrap.com/
* Bootstrap Icons 1.11.3 - https://icons.getbootstrap.com/

### Fonts / ícones:

* Font Awesome 6.7.2 (CDN cdnjs) e Font Awesome Kit - https://fontawesome.com/

### APIs nativas do navegador:

* fetch (consumo da API REST)
* sessionStorage (sessão do usuário) e localStorage (tema)
* Elemento <dialog> (notificações, lembretes e perfil)
* BroadcastChannel (sincronização do apelido entre abas)

---

# Referências

As referências utilizadas no trabalho foram:

* SOBRENOME, Nome do autor. Título da obra. 8. ed. Cidade: Editora, 2000. 287 p ⚠️ EXEMPLO ⚠️

<details>
<summary>⚠️ Como preencher esta seção (apague antes de entregar)</summary>

Inclua todas as referências (livros, artigos, sites, etc.) utilizados no desenvolvimento do trabalho.

**Orientações**:

- [Formato ABNT](https://www.normastecnicas.com/abnt/trabalhos-academicos/referencias/)
- [Referências Bibliográficas da ABNT](https://comunidade.rockcontent.com/referencia-bibliografica-abnt/)

</details>
