# Instruções para teste do chat

Este guia explica como testar a tela de mensagens sem utilizar a página de
login. O usuário será simulado pelo `sessionStorage` do navegador.

## 1. Iniciar o servidor

Na raiz do repositório, no mesmo nível da pasta `codigo`, execute:

```bash
npm start
```

O servidor utiliza como padrão os caminhos:

- Banco de dados: `codigo/db/db.json`
- Arquivos estáticos: `codigo/public/`
- Porta: `3000`

O comando usa o [package.json](../package.json) padrão da raiz, com caminhos
relativos às pastas `codigo/db/` e `codigo/public/`.

## 2. Abrir a tela do chat

Acesse diretamente:

```text
http://localhost:3000/dm.html
```

Não abra o arquivo diretamente com `file://`, pois a API e os arquivos
estáticos precisam ser carregados pelo JSON Server.

## 3. Usuários de teste

Os usuários já estão cadastrados diretamente na coleção `usuarios` do arquivo
`db/db.json`. Não é necessário criá-los pelo Console.

| Perfil | Login | Senha | ID |
|---|---|---|---:|
| Aluno | `aluno1` | `123456` | 1 |
| Professor | `professor1` | `123456` | 2 |
| Monitor | `monitor1` | `123456` | 3 |
| Administrador | `admin1` | `123456` | 4 |

O chat configurado para os testes relaciona os usuários `1` e `2`.

## 4. Simular o usuário logado

O chat procura o usuário atual em:

```text
sessionStorage.usuarioCorrente
```

### Testar como aluno

Execute no Console:

```javascript
sessionStorage.setItem(
  "usuarioCorrente",
  JSON.stringify({
    id: 1,
    login: "aluno1",
    nome: "Aluno Teste",
    email: "aluno@teste.com",
    cargo: "aluno"
  })
);

location.reload();
```

### Testar como professor

Execute no Console:

```javascript
sessionStorage.setItem(
  "usuarioCorrente",
  JSON.stringify({
    id: 2,
    login: "professor1",
    nome: "Professor Teste",
    email: "professor@teste.com",
    cargo: "professor"
  })
);

location.reload();
```

O chat existente no banco relaciona os usuários `1` e `2`. Por isso, esses
dois usuários podem ser usados para testar as duas perspectivas da conversa.

Para conferir o usuário configurado:

```javascript
JSON.parse(sessionStorage.getItem("usuarioCorrente"));
```

## 5. Testar a conversa

Na tela do chat, verifique:

1. O nome, cargo, avatar, e-mail e telefone do contato são carregados.
2. As mensagens existentes aparecem na área da conversa.
3. As mensagens do usuário atual ficam alinhadas à direita.
4. As mensagens do outro usuário ficam alinhadas à esquerda.
5. Mensagens com mais de 400 caracteres exibem o botão **Mostrar mais**.
6. O painel **Informações** pode ser aberto e fechado.
7. As perguntas frequentes exibem seus popups.

## 6. Enviar uma mensagem pela tela

Digite uma mensagem no campo inferior e clique em **Enviar**.

O JavaScript do chat enviará a mensagem para:

```text
http://localhost:3000/mensagens
```

A mensagem também será adicionada ao arquivo `db/db.json`.

## 7. Marcar uma mensagem como dúvida

Abra o menu lateral da mensagem e selecione **Dúvida**. O popup exibirá o
texto original e aceitará um título com no máximo 30 caracteres. Ao confirmar,
a mensagem será atualizada no banco com:

```json
{
  "tag": "duvidas",
  "id_duvida": "id_chat1id_mensagem",
  "titulo_duvida": "Título informado"
}
```

O ID da dúvida é concatenado sem separadores. Para o chat `1` e a mensagem
`1`, o valor é `111`. Uma mensagem apagada não pode ser marcada. Em uma dúvida
existente, a ação reabre o popup para editar o título. A lista lateral usa o
`titulo_duvida` e abre a mensagem original ao ser selecionada.

O popup de dúvida permite editar o título e o texto. Dúvidas não apagadas
podem ser editadas sem o limite de 15 minutos das mensagens comuns. Para
testar uma mensagem recebida, altere o usuário no `sessionStorage` para um
usuário diferente do remetente e selecione **Dúvida** nessa mensagem: o texto
deve aparecer somente para leitura, o título deve poder ser informado e o
salvamento não pode alterar o texto original. Para uma mensagem própria, o
texto permanece editável.

## 8. Responder uma dúvida

### 8.1 Criar uma dúvida e responder pela subseleção

1. Abra o menu lateral de uma mensagem e selecione **Dúvida**.
2. Informe um título de até 30 caracteres e confirme.
3. Abra o menu de uma mensagem e selecione **Resposta**.
4. No desktop, passe o mouse sobre a opção **Resposta**; em telas pequenas,
   toque nela para abrir a subseleção.
5. Selecione a dúvida exibida na subseleção e confirme o texto no popup.

No registro da mensagem de resposta, verifique `tag: "resposta"` e o mesmo
`id_duvida` da dúvida. A mensagem já existente é classificada; nenhuma nova
mensagem é criada.

### 8.2 Classificar uma mensagem já enviada como resposta

1. Envie ou selecione uma mensagem existente no chat.
2. Abra o menu da mensagem e selecione **Resposta**.
3. Escolha uma dúvida na subseleção.
4. Edite o texto no popup, se necessário, e confirme.
5. Verifique que a mensagem original recebeu `tag: "resposta"` e
   `id_duvida`, mantendo seu próprio `id`.

### 8.3 Abrir a dúvida pelos indicadores

- Clique no ícone `?` exibido abaixo da mensagem da dúvida.
- Clique no ícone `!` exibido abaixo da mensagem classificada como resposta.
- Nos dois casos, deve abrir o mesmo popup da dúvida, com título, texto e
  respostas vinculadas.

### 8.4 Editar, desclassificar e remover

Abra o popup da dúvida e verifique:

- **Lápis**: habilitado somente para o autor da resposta e dentro de 15
  minutos; salva apenas o novo texto.
- **X** na resposta: remove a classificação sem apagar fisicamente a
  mensagem; limpa `tag`, `id_duvida` e `resposta_de`.
- **Lixeira** da dúvida: remove a classificação da dúvida, preservando o
  texto da mensagem.
- **Excluir mensagem** pelo menu: preserva o registro como `Apagada`, troca o
  texto por `Mensagem apagada` e limpa `tag`, `id_duvida`, `titulo_duvida`,
  `resposta_de`, `respondido` e os campos de referência.

As dúvidas exibem um ícone `?` abaixo da mensagem, com o título ao lado do
status. As respostas vinculadas exibem `!`; ambos os indicadores são
clicáveis.

Toque no ícone `?` da mensagem ou no item da dúvida no painel **Informações**
para abrir um popup com título, texto, separador e todas as respostas. Quando
não houver respostas, o popup exibirá `A dúvida ainda não foi respondida.`.

No popup, use o lápis para editar uma resposta do próprio autor dentro de 15
minutos e `X` para desclassificá-la sem apagar a mensagem. A dúvida pode ser
removida preservando seu texto. Referências pertencem somente às respostas:
use o ícone de clipe no cabeçalho da resposta para abrir um popup menor. Ao
salvar uma referência, uma badge Bootstrap com o título aparece ao lado do
título da dúvida. A badge é um link direto: ao clicar nela, o navegador abre a
URL em nova aba. A edição continua disponível pelo ícone de clipe da resposta.
O popup de edição possui o botão de sair no topo e permite criar, editar e
remover a referência.

## 9. Criar uma mensagem pelo Console

Para testar o envio sem utilizar o formulário, execute:

```javascript
fetch("/mensagens", {
  method: "POST",
  headers: {
    "Content-Type": "application/json"
  },
  body: JSON.stringify({
    id_chat: 1,
    id_remetente: 1,
    id_destinatario: 2,
    texto: "Mensagem criada pelo teste.",
    tag: null,
    resposta_de: null,
    data_hora: new Date().toISOString(),
    status: "Enviada"
  })
})
  .then((resposta) => {
    if (!resposta.ok) {
      throw new Error(`Erro HTTP: ${resposta.status}`);
    }

    return resposta.json();
  })
  .then((mensagem) => {
    console.log("Mensagem criada:", mensagem);
    location.reload();
  })
  .catch((erro) => {
    console.error("Erro ao criar mensagem:", erro);
  });
```

## 10. Consultar os dados da API

### Usuários

```javascript
fetch("/usuarios")
  .then((resposta) => resposta.json())
  .then((usuarios) => console.table(usuarios));
```

### Chats

```javascript
fetch("/chats")
  .then((resposta) => resposta.json())
  .then((chats) => console.table(chats));
```

### Mensagens

```javascript
fetch("/mensagens")
  .then((resposta) => resposta.json())
  .then((mensagens) => console.table(mensagens));
```

## 11. Alternar entre usuários

Para trocar a perspectiva da conversa, substitua o conteúdo da sessão:

```javascript
sessionStorage.setItem(
  "usuarioCorrente",
  JSON.stringify({
    id: 2,
    login: "professor1",
    nome: "Professor Teste",
    email: "professor@teste.com",
    cargo: "professor"
  })
);

location.reload();
```

Use `id: 1` para o aluno ou `id: 2` para o professor.

## 12. Limpar a sessão de teste

Para remover o usuário simulado:

```javascript
sessionStorage.removeItem("usuarioCorrente");
location.reload();
```

Isso remove apenas a sessão do navegador; os dados persistidos no
`db/db.json` permanecem no banco.

## Endpoints utilizados

| Recurso | Endpoint |
|---|---|
| Usuários | `http://localhost:3000/usuarios` |
| Chats | `http://localhost:3000/chats` |
| Mensagens | `http://localhost:3000/mensagens` |
| Tela do chat | `http://localhost:3000/dm.html` |
