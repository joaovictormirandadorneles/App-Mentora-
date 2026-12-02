# Instruções para teste do chat

Este guia explica como testar a tela de mensagens sem utilizar a página de
login. O usuário será simulado pelo `localStorage` do navegador.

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
https://mentora-a3zu.onrender.com/dm.html
```

Não abra o arquivo diretamente com `file://`, pois a API e os arquivos
estáticos precisam ser carregados pelo JSON Server.

## 3. Usuários de teste

Os usuários já estão cadastrados diretamente na coleção `usuarios` do arquivo
`db/db.json`. Não é necessário criá-los pelo Console.

| Perfil | Login | Senha | ID |
|---|---|---|---:|
| Administrador | `admin1` | `123456` | 0 |
| Aluno | `aluno1` | `123456` | 1 |
| Professor | `professor1` | `123456` | 2 |
| Monitor | `monitor1` | `123456` | 3 |

O chat configurado para os testes relaciona os usuários `1` e `2`.

## 4. Simular o usuário logado

O chat procura o usuário atual em:

```text
localStorage.usuarioCorrente
```

### Testar como aluno

Execute no Console:

```javascript
localStorage.setItem(
  "usuarioCorrente",
  JSON.stringify({
    id: 1,
    login: "aluno1",
    nome: "Aluno Teste",
    email: "aluno@teste.com",
    cargo: "alu"
  })
);

location.reload();
```

### Testar como professor

Execute no Console:

```javascript
localStorage.setItem(
  "usuarioCorrente",
  JSON.stringify({
    id: 2,
    login: "professor1",
    nome: "Professor Teste",
    email: "professor@teste.com",
    cargo: "prof"
  })
);

location.reload();
```

O chat existente no banco relaciona os usuários `1` e `2`. Por isso, esses
dois usuários podem ser usados para testar as duas perspectivas da conversa.

Para conferir o usuário configurado:

```javascript
JSON.parse(localStorage.getItem("usuarioCorrente"));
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
https://mentora-a3zu.onrender.com/mensagens
```

A mensagem será enviada à API hospedada e persistida no serviço remoto.

## 7. Criar uma dúvida

Dúvidas e respostas são independentes das mensagens: não é preciso selecionar
nem criar mensagem, e o texto da conversa nunca muda por causa delas.

1. Clique no botão **?** do cabeçalho (ou abra **Informações**) para ver o
   painel **Dúvidas desta conversa**.
2. Clique em **Nova dúvida**, informe o texto e um título de até 30
   caracteres e confirme.

O registro criado em `duvidas` segue o formato (o servidor define o `id`):

```json
{
  "id_chat": "1",
  "id_autor": 1,
  "titulo": "Título da dúvida",
  "texto": "Texto da dúvida",
  "data_hora": "2026-11-30T08:01:54.256Z"
}
```

Confira em `https://mentora-a3zu.onrender.com/mensagens` que nada mudou. O menu da
mensagem ainda tem o atalho **Dúvida**, que apenas abre o formulário com uma
**cópia** do texto da mensagem; a mensagem não é vinculada nem alterada.

Somente o autor edita ou remove a própria dúvida (botões **Editar** e
**Remover** no popup da dúvida, sem limite de 15 minutos).

## 8. Responder uma dúvida

### 8.1 Criar uma resposta

1. No painel de dúvidas, clique em **Responder** ao lado da dúvida (ou abra a
   dúvida e use **Responder**).
2. Escreva o texto e envie.

Verifique que `respostas` ganhou `id_duvida`, `id_autor`, `texto_resposta`,
`referencia_url`/`referencia_titulo` (`null`) e `data_hora`, sem `id_mensagem`,
e que `/mensagens` não mudou. O atalho **Resposta** do menu da mensagem abre o
mesmo formulário com o texto da mensagem copiado.

### 8.2 Estado "respondida"

Não é gravado: a dúvida aparece como respondida (✓ na lista, selo
**Respondida** no popup) enquanto existir ao menos uma resposta com o seu
`id_duvida`. Ao remover a última resposta, volta a **Aguardando resposta**.

### 8.3 Editar e remover

No popup da dúvida:

- **Lápis** e **lixeira** da resposta: aparecem apenas para o autor da
  resposta; editam `texto_resposta` ou removem o registro de `respostas`.
- **Remover** a dúvida: apaga as respostas relacionadas e depois a dúvida.
- Outro usuário (por exemplo, o professor) só vê **Responder**.
- **Excluir mensagem** pelo menu da mensagem não afeta dúvidas nem respostas.

Referências pertencem somente aos registros de `respostas`: use o ícone de
clipe no cabeçalho da própria resposta para criar, editar ou remover a
referência (URL http/https e título juntos). A badge com o título aparece ao
lado do título da dúvida e abre a URL em nova aba.

## 9. Criar uma mensagem pelo Console

Para testar o envio sem utilizar o formulário, execute:

```javascript
fetch("/mensagens", {
  method: "POST",
  headers: {
    "Content-Type": "application/json"
  },
  body: JSON.stringify({
    id_chat: "1",
    id_remetente: 1,
    texto: "Mensagem criada pelo teste.",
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

Para trocar a perspectiva da conversa, substitua o conteúdo do `localStorage`:

```javascript
localStorage.setItem(
  "usuarioCorrente",
  JSON.stringify({
    id: 2,
    login: "professor1",
    nome: "Professor Teste",
    email: "professor@teste.com",
    cargo: "prof"
  })
);

location.reload();
```

Use `id: 1` para o aluno ou `id: 2` para o professor.

## 12. Limpar a sessão de teste

Para remover o usuário simulado:

```javascript
localStorage.removeItem("usuarioCorrente");
location.reload();
```

Isso remove apenas a sessão do navegador; os dados persistidos na API
hospedada permanecem no serviço.

## Endpoints utilizados

| Recurso | Endpoint |
|---|---|
| Usuários | `https://mentora-a3zu.onrender.com/usuarios` |
| Chats | `https://mentora-a3zu.onrender.com/chats` |
| Mensagens | `https://mentora-a3zu.onrender.com/mensagens` |
| Dúvidas | `https://mentora-a3zu.onrender.com/duvidas` |
| Respostas | `https://mentora-a3zu.onrender.com/respostas` |
| Tela do chat | `https://mentora-a3zu.onrender.com/dm.html` |