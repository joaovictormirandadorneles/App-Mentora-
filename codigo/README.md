# Código Fonte

Essa é a pasta para a manter o programa que vocês vão construir no contexto dessa disciplina. 

Se necessário, descreva neste arquivo aspectos relevantes da estrutura de diretórios criada para organização do código.

Uma sugestão da estrutura de diretórios para o projeto é a seguinte:

```plaintext
codigo/  (essa pasta aqui)
│
├── db/
│   └── db.json (estruturas de dados)
│
├── public/ (seu site - front end)
│   ├── assets/
│   │   ├── css/
│   │   │   ├── styles.css
│   │   │   └── (outros arquivos .css)
│   │   │
│   │   ├── js/
│   │   │   ├── app.js
│   │   │   └── (outros arquivos .js)
│   │   │
│   │   ├── images/
│   │   │   ├── logo.png
│   │   │   └── (outras imagens)
│   │   │
│   │   └── fonts/
│   │       ├── font1.ttf
│   │       └── (outras fontes)
│   │
│   ├── modulos/
│   │   ├── modulo-1/
│   │   │   └── (arquivos do módulo)
│   │   │
│   │   └── modulo-2/
│   │       └── (arquivos do módulo)
│   │
│   ├── index.html (página inicial front end)
│   ├── about.html
│   ├── contact.html
│   └── (outras páginas)
│
│── index.js (app back end)
│── package.json (configuração back end)
└── README.md (este arquivo aqui)
```

## Parte Front End

Para montar seu site, edite os arquivos existentes e crie novos arquivos na pasta `public` que mantem todos os arquivos da parte de Front End do site, a interface que é vista pelo usuário no navegador.

Nesta pasta public, sugerimos que você organize os arquivos do seu site da seguinte maneira:

* Pasta `assets`: os arquivos de formatação (CSS), os scripts (JS), as imagens utilizadas no site (JPG, PNG, GIF, SVG, etc), fontes (TTF) e outros arquivos gerais utilizados por todo o site.
* Pasta `modulos`: os arquivos utilizados na implementação das funcionalidades do site. Separe uma sub-pasta para cada novo módulo ou funcionalidade. Pode também ser utilizado para dividir o trabalho de cada membro do grupo.
* Arquivo `index.html`: arquivo que representa a "home page" do site.

## Parte Back End

Para esse projeto vamos utilizar o ambiente de execução **[Node.js](https://nodejs.org/)** para montar um Back End bem simplificado, porém poderoso que utiliza o módulo **[JSON Server](https://github.com/typicode/json-server#readme)**. Não se preocupe, você não precisa conhecer como programar para o ambiente Node.js e nem alterar estes arquivos para colocar o seu site funcionando.

Na estrutura de arquivos que vocês estão recebendo, você vai encontrar, ainda, outra pasta e alguns arquivos. São eles:

* Pasta `db`: local onde é armazenado o arquivo com as estruturas de dados utilizadas pela aplicação. O conteúdo é composto apenas pelo arquivo `db.json`.
* Arquivo `index.js`: arquivo que inicializa o servidor web e a aplicação de back end no ambiente do Node.js, fornecendo uma API RESTful a partir do arquivo `db.json`. Evite alterar esse arquivo
* Arquivo `package.js`: arquivo com as configurações da aplicação de back end.

## Setup e execução do ambiente

Para executar a apilcação de back end e permitir o acesso ao seu site, você deverá instalar o Node.js no seu computador. Para isso siga as instruções no site do [**Node.js**](https://nodejs.org/), fazendo o download da versão LTS (versão mais estável do ambiente).

Assim que o Node.js estiver instalado no seu computador, você deve abrir o terminal na pasta do seu projeto e executar os seguintes comandos:

```
$> npm install
```

Isso fará com que o NPM instale todos os pacotes necessários para executar o Back End. O NPM é o aplicativo que gerencia dependências de um projeto e instala os pacotes do Node.JS.

Em seguida, com os pacotes já instalados, basta executar o seguinte comando:

```
$> npm start
```

Isso fará com que o Node.js execute sua aplicação de Back End, subindo o servidor Web e a API RESTful que é provida pelo JSON Server a partir do arquivo `db.json`.

## Horários de monitoria

Cada registro em `monitorias` representa um horário semanal fixo de uma
disciplina e de um monitor. `dia_semana` vai de 1 (segunda-feira) a 5
(sexta-feira); `hora_inicio`, `duracao` e `capacidade` descrevem o horário
e a capacidade de cada ocorrência. Cadastre um registro para cada horário
semanal; não se presume um horário apenas porque existe um monitor associado.

O catálogo inclui as 60 disciplinas do currículo 3815-95503, sem TCC e
optativas, além da antiga Matemática Discreta e Computabilidade. Os 54 novos
monitores, seus nomes, horários e salas são fictícios, não representam oferta
oficial e devem ser substituídos por dados confirmados. Essas contas usam a
senha de teste `123456`; não utilize essas credenciais em produção.

`ocorrencias_monitorias` registra as ocorrências por `id_monitoria` e
`dia_desde_inicio`: 0 corresponde a 01/01/2026, 1 a 02/01/2026, e assim por
diante. O cálculo usa o dia civil local, sem depender de conversão de fuso.
Nela ficam os inscritos, a conclusão, `concluido_em` e `horas_concluidas` daquela
data, além do retrato do monitor, disciplina, horário e local. A interface gera
somente os horários futuros da semana atual e da próxima, sem gravar ocorrências
ao consultar. Na ausência de um registro, a ocorrência é exibida com zero
inscritos e não concluída.
As ocorrências antigas foram preservadas; `concluido_em` pode ser `null` quando
o momento real de conclusão não é conhecido. Relatórios futuros devem tratar
esse caso explicitamente e não presumir a data da conclusão.

### Edição e conclusão de uma monitoria

O monitor dono da monitoria (`usuario.cargo === 'mon'` e
`monitoria.id_monitor === usuario.id`) vê os botões **Editar monitoria** e
**Concluir monitoria** em todas as visões de agendamento: modal "Novo
agendamento" e "Próximas tarefas" da home, modal "Ver Horários" da página da
disciplina e bloco "Próxima monitoria" do chat. Os demais usuários só
consultam. Tudo isso fica em `assets/js/monitoria-edicao.js` (regras puras +
interface) e `assets/css/monitoria-edicao.css`, carregados nas três páginas.

- **Escopo:** a edição vale para **uma ocorrência** (a data exibida) e grava ou
  atualiza o registro de `ocorrencias_monitorias` (chave `id_monitoria` +
  `dia_desde_inicio`; nunca duplica). A regra semanal em `monitorias` não muda e
  a monitoria não muda de dia.
- **Campos editáveis:** `descricao` (novo campo de texto opcional, até 300
  caracteres, só em `ocorrencias_monitorias`), `hora_inicio`, `duracao` (1 a 4 h,
  terminando até a meia-noite), `capacidade` (não menor que os inscritos), `tag`
  e `local` (campus, prédio, andar de 1 a `max_andares` e sala do andar de 1 a
  `max_sala`, validados contra `/locais`; `sala` = andar × 100 + número).
  `proximasOcorrencias` mescla esses campos da ocorrência sobre a regra, então a
  edição aparece em todas as telas.
- **Janela de edição** (`janelaEdicao`, constantes `ANTECEDENCIA_AULAO_HORAS` e
  `ANTECEDENCIA_OUTRAS_DIAS_CIVIS`):
  - tag **aulão** (compara sem acento e sem caixa: `aulao` = `aulão`): permitido
    enquanto faltarem 5 dias (120 h) ou mais até o início da **regra semanal**;
    exatamente 5 dias ainda vale, 4 dias e 23 h não;
  - **qualquer outra tag** (inclusive sem tag): só no dia da monitoria ou no dia
    civil anterior, e sempre até o início da ocorrência;
  - ao **mudar a tag**, vale também a janela da tag nova (a mais restritiva
    prevalece). Na prática, trocar um aulão por outra tag ou virar aulão exige
    atender às duas janelas ao mesmo tempo, o que as regras atuais quase nunca
    permitem;
  - se a ocorrência já teve o horário alterado, a antecedência usa o início da
    regra e o limite "até o início" usa o horário salvo;
  - fora da janela, o botão fica desabilitado com o motivo visível; a gravação
    valida de novo. Ocorrência concluída não é editável.
- **Notificar inscritos:** caixa marcada por padrão ao mudar local, horário ou
  tag. Grava uma notificação global (`tags: ['global', 'monitoria']`,
  `id_destinatario: null`, `data_hora` = início da ocorrência, `envio` = agora,
  link `disciplina.html?id=<disciplina>`), validada por
  `window.Notificacoes.validarNotificacao`. Falha ao notificar não desfaz a
  edição; a tela avisa. O agendamento de uma notificação futura (wireframe
  "agendar") ainda não existe; só o envio imediato.
- **Comunicado (só aulão):** seção opcional com título e mensagem
  pré-preenchidos. Ao salvar, cria um evento em `/eventos` (`tag: 'comunicado'`,
  `data_hora` = início da ocorrência; o `id` é gerado pelo JSON Server) e envia
  uma única notificação global com o título e a mensagem do comunicado, mais o
  resumo do que mudou.
- **Concluir:** só habilitado quando agora ≥ fim da ocorrência (`hora_inicio` +
  `duracao`, já com edições); antes aparece "Disponível após HH:MM". Grava
  `concluido: true`, `concluido_em` (ISO, agora) e `horas_concluidas` = `duracao`,
  mantendo o retrato da ocorrência. Para o monitor dono,
  `proximasOcorrencias(..., { incluirEncerradas: true })` também devolve as
  ocorrências da semana atual que já começaram e ainda não foram concluídas;
  semanas antigas nunca aparecem.

Após adicionar uma coleção de nível superior ao `db.json`, reinicie o JSON
Server para que a nova rota seja criada. Para testar as regras, execute
`node --test codigo/tests/*.test.js` a partir da raiz do projeto (a pasta sem
glob falha no Node 22).

## Dúvidas e respostas do chat

`duvidas` e `respostas` dependem apenas uma da outra; não há vínculo com
`mensagens`. Criar, editar ou remover uma dúvida ou resposta nunca altera o
texto das conversas.

- `duvidas`: `id`, `id_chat`, `id_autor`, `titulo` (até 30 caracteres),
  `texto`, `data_hora`.
- `respostas`: `id`, `id_duvida` (→ `duvidas.id`), `id_autor`,
  `texto_resposta`, `referencia_url`, `referencia_titulo`, `data_hora`.

O estado "respondida" é derivado (existe ao menos uma resposta com o
`id_duvida`) e não é gravado. As regras puras ficam em
`public/assets/js/duvidas.js`; para testá-las, execute
`node --test codigo/tests/duvidas.test.js` a partir da raiz do projeto.

## Regras de notificações

Cada registro de `notificacoes` tem exatamente uma das tags `global` ou `privado`:

- **global**: exige `id_disciplina` e não tem destinatário individual. É vista
  por todo usuário inscrito na disciplina, isto é, quando
  `String(id_disciplina)` está em `usuario.id_disciplinas`.
- **privado**: relação 1 – 1..0, com um autor e no máximo um destinatário.
  `id_destinatario` é um único id ou `null`, nunca uma lista. É vista pelo autor
  e, se existir, pelo destinatário. Lembrete pessoal é um privado cujo
  destinatário é o próprio autor ou `null`.

Notificações que violam essas regras não são exibidas. A visibilidade usa o
`id_disciplinas` atualizado de `/usuarios/<id>`, não o valor salvo no
`localStorage`. As regras puras ficam em `public/assets/js/notificacoes.js`; para
testá-las, execute `node --test codigo/tests/notificacoes.test.js` a partir da raiz.

## Dúvidas e Suporte

Se tiver dúvidas, procure a monitoria para que te ajudem a entender todo o ambiente e te ajudem na implementação do seu projeto.
