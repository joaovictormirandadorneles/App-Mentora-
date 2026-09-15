# Introdução

Informações básicas do projeto.

* **Projeto:** [NOME DO PROJETO]

* **Repositório GitHub:** https://github.com/ICEI-PUC-Minas-CC-TI plu-cc-2026-2-ti2-4354100-plu-cc-2026-2-ti2-4354100-group-4/tree/master

* **Membros da equipe:**
* [João Victor Miranda Dorneles] (https://github.com/jvmd1311-glitch) 
* [Bernardo Gabriel De Olivera Fonseca Saldanha] (https://github.com/bernardogs04)
* [Bernardo Martins Takahashi Arruda] (https://github.com/BernardoMartinsPuc)
* [Eduardo Pires De Moraes] (https://github.com/epmorais-arch)

Este documento acompanha a evolução do projeto ao longo das duas fases da disciplina: primeiro a fase de **Estratégia**, guiada pelo Design Thinking, em que entendemos o problema e projetamos a solução; depois a fase de **Implementação**, guiada pelo Scrum, em que construímos a aplicação ao longo de três sprints.

✅ [Template de Design Thinking (Miro)](https://miro.com/app/board/uXjVHy5TQHE=/) — duplique este board para conduzir com a sua equipe as etapas de Product Discovery e Product Design (Matriz CSD, Mapa de Stakeholders, Entrevistas, Personas, Ideação, Proposta de Valor etc.). Uma versão estática de exemplo também está disponível em [processo-dt.pdf](files/processo-dt.pdf).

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
Muitos centros de monitoria e laboratórios ainda dependem de processos manuais ou ineficientes para organizar os horários dos monitores e registrar a presença no atendimento. Em muitos casos, a coordenação precisa acompanhar disponibilidade de forma pouco eficiente, enquanto os próprios monitores enfrentam dificuldades para agendar turnos, confirmar horários e registrar ponto.
Essa falta de organização pode gerar conflitos de escala, atrasos no atendimento, dificuldades na gestão de carga de trabalho e ausência de controle sobre a presença dos monitores. A partir disso, surge a necessidade de uma solução digital que centralize o agendamento de horários, simplifique a comunicação entre monitoria e estudantes e permita o registro de ponto de forma prática e segura.
A organização da monitoria acadêmica enfrenta dificuldades quanto a gestão de horários e o controle de presença,que são feitos de forma manual, por meio de planilhas, mensagens ou registros dispersos. Esse processo pode gerar conflitos de disponibilidade, falhas no acompanhamento dos atendimentos e ausência de um controle claro sobre o tempo de trabalho dos monitores. O problema acontece no contexto em que monitores, coordenadores e estudantes dependem de um sistema eficiente para agendar horários, organizar turnos e registrar ponto de forma confiável, sem depender de processos improvisados ou pouco estruturados.
## Objetivos

O objetivo geral deste trabalho é desenvolver um site para solucionar a má gestão de horários e do registro de presença dos monitores, oferecendo uma solução digital mais organizada, acessível e eficiente para coordenadores, monitores e estudantes.Temos em vista também melhorar a organização dos horários e turnos de monitoria, permitindo o agendamento de forma centralizada e com menor risco de conflitos de disponibilidade.Facilitar o controle de presença dos monitores, por meio de um registro de ponto mais prático, confiável e fácil de consultar.Reduzir a necessidade de processos manuais baseados em planilhas, mensagens e registros dispersos, promovendo uma gestão mais transparente e ágil da monitoria. E contribuir para uma melhor experiência de uso, com uma interface simples e funcional, que permita que os usuários realizem tarefas de forma intuitiva e sem dificuldades operacionais.


## Justificativa

A escolha deste tema se justifica pela dificuldade frequente observada na gestão de horários e no controle de presença dos monitores em atividades acadêmicas. Esse processo, quando realizado de forma manual, tende a gerar conflitos de disponibilidade, atrasos no atendimento, falhas de organização e pouca transparência na administração das monitorias. Como o problema afeta diretamente o desempenho da monitoria e a experiência de alunos, monitores e coordenadores, torna-se relevante desenvolver uma solução que torne esse processo mais eficiente e confiável.A função do projeto é criar uma plataforma digital que centralize o agendamento de horários, organize os turnos dos monitores e registre a presença de forma prática e segura. Dessa forma, a solução reduz a dependência de planilhas, mensagens e registros dispersos, promovendo uma gestão mais automatizada, clara e acessível. O sistema também contribui para melhorar a comunicação entre os envolvidos e facilitar o acompanhamento das atividades acadêmicas.O público-alvo do trabalho inclui monitores, coordenadores de monitoria e estudantes que dependem dos serviços de apoio acadêmico. Os monitores são os principais usuários do sistema, pois precisam gerenciar sua disponibilidade e registrar sua presença, os coordenadores precisam acompanhar e organizar o funcionamento geral da monitoria e os estudantes se beneficiam com atendimentos mais organizados e com acesso mais eficiente aos horários disponíveis.A base deste trabalho está fundamentada na observação direta do problema no contexto universitário, bem como na necessidade de melhorar processos acadêmicos por meio de soluções digitais. A justificativa também se apoia na relevância da tecnologia como ferramenta para otimizar atividades administrativas, reduzir falhas operacionais e melhorar a experiência dos usuários envolvidos na monitoria.

<img src="images/questionario.png" alt="perguntas">

<img src="images/questionario2.png" alt="respostas">



## Público-Alvo
O público-alvo do sistema são principalmente por pessoas diretamente envolvidas na organização e execução da monitoria acadêmica. O principal grupo de usuários são os monitores, que precisam gerenciar seus horários, confirmar disponibilidade e registrar presença durante os atendimentos. Esses usuários possuem conhecimento básico de tecnologia e utilizam ferramentas digitais de forma prática, mas exigem uma interface simples e intuitiva para realizar suas atividades sem dificuldades.Além dos monitores, o sistema também é voltado para coordenadores de monitoria e responsáveis pela gestão das atividades acadêmicas. Esse perfil é responsável por acompanhar a disponibilidade dos monitores, organizar os horarios e validar registros de presença.É relevante considerar os estudantes que utilizam os serviços de monitoria, pois dependem dos horários e da disponibilidade dos monitores. Embora seu contato direto com o sistema possa ser mais limitado, eles são parte do processo, pois o funcionamento da monitoria e a qualidade do atendimento influenciam diretamente sua experiência acadêmica. Dessa forma, o produto atende diferentes perfis com necessidades distintas, mas todos ligados à mesma finalidade, organizar melhor o processo de monitoria e facilitar o acesso ao atendimento.

<img src="images/mapastake.png" alt="mapa-de-stakeholders">



# Product Discovery

Nesta etapa, aprofundamos a compreensão do problema escolhido a partir da perspectiva de quem o vivencia. O grupo levanta evidências de campo — não suposições — e as converte em artefatos que sustentam as decisões de produto tomadas na etapa de Product Design.

## Mapa de Stakeholders

<img src="images/mapastake.png" alt="mapa-de-stakeholders">


## Matriz CSD

<img src="images/matrizalinha.png" alt="matriz-de-alinhamento-csd">


## Pesquisa de Campo

<img src="images/questionario.png" alt="perguntas">
<img src="images/questionario2.png" alt="respostas">

A pesquisa de campo revelou que a organização dos horários e o registro de presença dos monitores ainda são feitos de forma manual e pouco eficiente, gerando conflitos de disponibilidade, dificuldade de comunicação e falta de controle sobre os atendimentos. Esses achados foram essenciais para orientar o desenvolvimento das personas e as decisões de produto, em vez de basear-se apenas em suposições da equipe.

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

<img src="images/proposta.png" alt="proposta e personas de todos">


## Histórias de Usuários

Com base na análise das personas foram identificadas as seguintes histórias de usuários:

| EU COMO...`PERSONA` | QUERO/PRECISO ...`FUNCIONALIDADE`        | PARA ...`MOTIVO/VALOR`               |
| --------------------- | ------------------------------------------ | -------------------------------------- |
| Usuário do sistema   | Registrar minhas tarefas ⚠️ EXEMPLO ⚠️ | Não esquecer de fazê-las             |
| Administrador         | Alterar permissões ⚠️ EXEMPLO ⚠️      | Permitir que possam administrar contas |

<details>
<summary>⚠️ Como preencher esta seção (apague antes de entregar)</summary>

Apresente aqui as histórias de usuário que são relevantes para o projeto de sua solução. As Histórias de Usuário consistem em uma ferramenta poderosa para a compreensão e elicitação dos requisitos funcionais e não funcionais da sua aplicação. Se possível, agrupe as histórias de usuário por contexto, para facilitar consultas recorrentes à essa parte do documento.

**Orientações**:

- [Histórias de usuários com exemplos e template](https://www.atlassian.com/br/agile/project-management/user-stories)
- [Como escrever boas histórias de usuário (User Stories)](https://medium.com/vertice/como-escrever-boas-users-stories-hist%C3%B3rias-de-usu%C3%A1rios-b29c75043fac)

</details>

## Requisitos

As tabelas que se seguem apresentam os requisitos funcionais e não funcionais que detalham o escopo do projeto.

### Requisitos Funcionais

| ID     | Descrição do Requisito                                   | Prioridade |
| ------ | ---------------------------------------------------------- | ---------- |
| RF-001 | Permitir que o usuário cadastre tarefas ⚠️ EXEMPLO ⚠️ | ALTA       |
| RF-002 | Emitir um relatório de tarefas no mês ⚠️ EXEMPLO ⚠️ | MÉDIA     |

### Requisitos não Funcionais

| ID      | Descrição do Requisito                                                              | Prioridade |
| ------- | ------------------------------------------------------------------------------------- | ---------- |
| RNF-001 | O sistema deve ser responsivo para rodar em um dispositivos móvel ⚠️ EXEMPLO ⚠️ | MÉDIA     |
| RNF-002 | Deve processar requisições do usuário em no máximo 3s ⚠️ EXEMPLO ⚠️          | BAIXA      |

<details>
<summary>⚠️ Como preencher esta seção (apague antes de entregar)</summary>

Os requisitos de um projeto são classificados em dois grupos:

- [Requisitos Funcionais (RF)](https://pt.wikipedia.org/wiki/Requisito_funcional): correspondem a uma funcionalidade que deve estar presente na plataforma (ex: cadastro de usuário).
- [Requisitos Não Funcionais (RNF)](https://pt.wikipedia.org/wiki/Requisito_n%C3%A3o_funcional): correspondem a uma característica técnica, seja de usabilidade, desempenho, confiabilidade, segurança ou outro (ex: suporte a dispositivos iOS e Android).

Lembre-se que cada requisito deve corresponder à uma e somente uma característica alvo da sua solução. Além disso, certifique-se de que todos os aspectos capturados nas Histórias de Usuário foram cobertos.

**Orientações**:

- [O que são Requisitos Funcionais e Requisitos Não Funcionais?](https://codificar.com.br/requisitos-funcionais-nao-funcionais/)
- [O que são requisitos funcionais e requisitos não funcionais?](https://analisederequisitos.com.br/requisitos-funcionais-e-requisitos-nao-funcionais-o-que-sao/)

</details>

## User Story Map e Definição do MVP

**✳️✳️✳️ COLOQUE AQUI O SEU USER STORY MAP ✳️✳️✳️**

<details>
<summary>⚠️ Como preencher esta seção (apague antes de entregar)</summary>

O User Story Map organiza todas as histórias de usuário em uma visão única do produto, ordenadas pela jornada do usuário (linha) e pela prioridade (coluna). É a partir dele que o grupo recorta o Produto Mínimo Viável (MVP) e distribui o restante do backlog entre as três sprints da fase de Implementação.

Indique claramente, no seu User Story Map: (1) quais histórias compõem o MVP; (2) em qual sprint (1, 2 ou 3) cada fatia do backlog será desenvolvida.

**Orientações**:

- [User Story Mapping: o que é e como fazer](https://www.atlassian.com/br/agile/project-management/user-story-mapping)

</details>

## Projeto de Interface

Artefatos relacionados com a interface e a interacão do usuário na proposta de solução.

### Wireframes

Estes são os protótipos de telas do sistema.

#### TELA XPTO ⚠️ EXEMPLO ⚠️

Descrição para a tela XPTO

![Exemplo de wireframe](images/exemplo-wireframe.png)

**✳️✳️✳️ COLOQUE AQUI OS PROTÓTIPOS DE TELAS COM TÍTULO E DESCRIÇÃO ✳️✳️✳️**

<details>
<summary>⚠️ Como preencher esta seção (apague antes de entregar)</summary>

Wireframes são protótipos das telas da aplicação usados em design de interface para sugerir a estrutura de um site web e seu relacionamentos entre suas páginas. Um wireframe web é uma ilustração semelhante ao layout de elementos fundamentais na interface.

**Orientações**:

- [Ferramentas de Wireframes](https://rockcontent.com/blog/wireframes/)
- [Figma](https://www.figma.com/)
- [Adobe XD](https://www.adobe.com/br/products/xd.html#scroll)
- [MarvelApp](https://marvelapp.com/developers/documentation/tutorials/)

</details>

### User Flow

![Exemplo de fluxo de telas](images/exemplo-userflow.png)

**✳️✳️✳️ COLOQUE AQUI O DIAGRAMA DE FLUXO DE TELAS ✳️✳️✳️**

<details>
<summary>⚠️ Como preencher esta seção (apague antes de entregar)</summary>

Fluxo de usuário (User Flow) é uma técnica que permite ao desenvolvedor mapear todo fluxo de telas do site ou app. Essa técnica funciona para alinhar os caminhos e as possíveis ações que o usuário pode fazer junto com os membros de sua equipe.

**Orientações**:

- [User Flow: O Quê É e Como Fazer?](https://medium.com/7bits/fluxo-de-usu%C3%A1rio-user-flow-o-que-%C3%A9-como-fazer-79d965872534)
- [User Flow vs Site Maps](http://designr.com.br/sitemap-e-user-flow-quais-as-diferencas-e-quando-usar-cada-um/)
- [Top 25 User Flow Tools &amp; Templates for Smooth](https://www.mockplus.com/blog/post/user-flow-tools)

</details>

### Protótipo Interativo

✅ [Protótipo Interativo (MarvelApp)](https://marvelapp.com/prototype/4hd6091?emb=1&iosapp=false&frameless=false)  ⚠️ EXEMPLO ⚠️

**✳️✳️✳️ COLOQUE AQUI UM IFRAME COM SEU PROTÓTIPO INTERATIVO ✳️✳️✳️**

<details>
<summary>⚠️ Como preencher esta seção (apague antes de entregar)</summary>

Um protótipo interativo apresenta o projeto de interfaces e permite ao usuário navegar pelas funcionalidades como se estivesse lidando com o software pronto. Utilize as mesmas ferramentas de construção de wireframes para montagem do seu protótipo interativo. Inclua o link para o protótipo interativo do projeto.

</details>

---

# Metodologia

Detalhes sobre a organização do grupo e o ferramental empregado.

## Ferramentas

Relação de ferramentas empregadas pelo grupo durante o projeto.

| Ambiente                    | Plataforma | Link de acesso                                     |
| --------------------------- | ---------- | -------------------------------------------------- |
| Processo de Design Thinking | Miro       | https://miro.com/XXXXXXX ⚠️ EXEMPLO ⚠️        |
| Repositório de código     | GitHub     | https://github.com/XXXXXXX ⚠️ EXEMPLO ⚠️      |
| Hospedagem do site          | Render     | https://site.render.com/XXXXXXX ⚠️ EXEMPLO ⚠️ |
| Protótipo Interativo       | MarvelApp  | https://marvelapp.com/XXXXXXX ⚠️ EXEMPLO ⚠️   |

<details>
<summary>⚠️ Como preencher esta seção (apague antes de entregar)</summary>

Liste as ferramentas empregadas no desenvolvimento do projeto, justificando a escolha delas, sempre que possível. Inclua itens como: (1) editor de código, (2) ferramentas de comunicação, (3) ferramentas de diagramação, (4) plataformas de hospedagem, entre outras.

</details>

## Gerenciamento do Projeto

Divisão de papéis no grupo e apresentação da estrutura da ferramenta de controle de tarefas (Kanban), utilizada para acompanhar o backlog do produto e o andamento das três sprints.

![Exemplo de Kanban](images/exemplo-kanban.png)

<details>
<summary>⚠️ Como preencher esta seção (apague antes de entregar)</summary>

Nesta parte do documento, você deve apresentar o processo de trabalho baseado nas metodologias ágeis, a divisão de papéis e tarefas, as ferramentas empregadas e como foi realizada a gestão de configuração do projeto via GitHub.

Coloque detalhes sobre o processo de Design Thinking e a implementação do Framework Scrum seguido pelo grupo. O grupo poderá fazer uso de ferramentas on-line para acompanhar o andamento do projeto, a execução das tarefas e o status de desenvolvimento da solução.

**Orientações**:

- [Sobre Projects - GitHub Docs](https://docs.github.com/pt/issues/planning-and-tracking-with-projects/learning-about-projects/about-projects)
- [Gestão de projetos com GitHub | balta.io](https://balta.io/blog/gestao-de-projetos-com-github)
- [(460) GitHub Projects - YouTube](https://www.youtube.com/playlist?list=PLiO7XHcmTsldZR93nkTFmmWbCEVF_8F5H)
- [11 Passos Essenciais para Implantar Scrum no seu Projeto](https://mindmaster.com.br/scrum-11-passos/)
- [Scrum em 9 minutos](https://www.youtube.com/watch?v=XfvQWnRgxG0)

</details>

-----------------------ATE AQUI-------------------------------------------

# Solução Implementada

Esta seção apresenta todos os detalhes da solução criada no projeto.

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

**✳️✳️✳️ DESCREVA AQUI O MINIMUNDO DO SEU NEGÓCIO ✳️✳️✳️**

<details>
<summary>⚠️ Como preencher esta seção (apague antes de entregar)</summary>

O minimundo é uma descrição textual do negócio por trás da sua aplicação: quais são as principais entidades envolvidas (por exemplo, usuários, produtos, pedidos), como elas se relacionam entre si e quais regras de negócio existem. É a partir dessa descrição que o grupo desenha o modelo de dados apresentado na seção seguinte.

</details>

## Estruturas de Dados

Descrição das estruturas de dados utilizadas na solução, com exemplos no formato JSON. No projeto, os dados ficam armazenados no arquivo `codigo/db/db.json` e são servidos automaticamente pelo **JSON Server**: cada chave de nível superior desse arquivo vira uma coleção com sua própria API RESTful (`GET`, `POST`, `PUT`, `DELETE`), sem que seja necessário programar um banco de dados à parte.

### Estrutura de Dados - Contatos ⚠️ EXEMPLO ⚠️

Contatos da aplicação

```json
{
  "id": 1,
  "nome": "Leanne Graham",
  "cidade": "Belo Horizonte",
  "categoria": "amigos",
  "email": "Sincere@april.biz",
  "telefone": "1-770-736-8031",
  "website": "hildegard.org"
}
```

### Estrutura de Dados - Usuários ⚠️ EXEMPLO ⚠️

Registro dos usuários do sistema, utilizado para login e para o perfil do sistema

```json
{
  "id": 1,
  "login": "admin",
  "senha": "123",
  "nome": "Administrador do Sistema",
  "email": "admin@abc.com"
}
```

<details>
<summary>⚠️ Como preencher esta seção (apague antes de entregar)</summary>

Apresente as estruturas de dados utilizadas na solução, tanto para os dados que fazem parte da essência da aplicação quanto outras estruturas criadas para algum tipo de configuração. Nomeie a estrutura, coloque uma descrição sucinta e apresente um exemplo em formato JSON correspondente a uma das coleções do `db.json`.

**Orientações:**

- [JSON Introduction](https://www.w3schools.com/js/js_json_intro.asp)
- [Trabalhando com JSON - Aprendendo desenvolvimento web | MDN](https://developer.mozilla.org/pt-BR/docs/Learn/JavaScript/Objects/JSON)

</details>

## Módulos e APIs

Esta seção apresenta os módulos e APIs utilizados na solução.

**Images**:

* Unsplash - [https://unsplash.com/](https://unsplash.com/) ⚠️ EXEMPLO ⚠️

**Fonts:**

* Icons Font Face - [https://fontawesome.com/](https://fontawesome.com/) ⚠️ EXEMPLO ⚠️

**Scripts:**

* jQuery - [http://www.jquery.com/](http://www.jquery.com/) ⚠️ EXEMPLO ⚠️
* Bootstrap 4 - [http://getbootstrap.com/](http://getbootstrap.com/) ⚠️ EXEMPLO ⚠️

<details>
<summary>⚠️ Como preencher esta seção (apague antes de entregar)</summary>

Apresente os módulos e APIs utilizados no desenvolvimento da solução. Inclua itens como: (1) frameworks, bibliotecas, módulos, etc. utilizados no desenvolvimento da solução; (2) APIs utilizadas para acesso a dados, serviços, etc.

</details>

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
