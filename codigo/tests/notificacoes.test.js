const test = require("node:test");
const assert = require("node:assert/strict");
const {
  notificacaoVisivel,
  validarNotificacao,
  destinatarioValido,
  ehLembrete,
} = require("../public/assets/js/notificacoes.js");

const aluno = { id: 1, id_disciplinas: [4] };
const outro = { id: 3, id_disciplinas: [5] };

const global = (id_disciplina) => ({
  id_autor: 2,
  id_destinatario: null,
  id_disciplina,
  tags: ["global"],
});
const privada = (id_autor, id_destinatario) => ({
  id_autor,
  id_destinatario,
  id_disciplina: null,
  tags: ["privado"],
});

test("global aparece só para inscritos na disciplina", () => {
  assert.equal(notificacaoVisivel(global(4), aluno), true);
  assert.equal(notificacaoVisivel(global("4"), aluno), true);
  assert.equal(notificacaoVisivel(global(4), outro), false);
});

test("global de disciplina não inscrita fica oculta", () => {
  assert.equal(notificacaoVisivel(global(1), aluno), false);
  assert.equal(notificacaoVisivel(global(4), { id: 9 }), false);
});

test("global sem disciplina ou com destinatário é inválida", () => {
  assert.equal(validarNotificacao({ ...global(null) }).valida, false);
  assert.equal(validarNotificacao({ ...global(4), id_destinatario: 1 }).valida, false);
  assert.equal(notificacaoVisivel(global(null), aluno), false);
});

test("privado é visível ao autor e ao destinatário, não a terceiros", () => {
  const notificacao = privada(2, 1);
  assert.equal(notificacaoVisivel(notificacao, { id: 2 }), true);
  assert.equal(notificacaoVisivel(notificacao, aluno), true);
  assert.equal(notificacaoVisivel(notificacao, outro), false);
});

test("privado sem destinatário (lembrete pessoal) é visível só ao autor", () => {
  const lembrete = { ...privada(1, null), tags: ["privado", "silencioso"] };
  assert.equal(notificacaoVisivel(lembrete, aluno), true);
  assert.equal(notificacaoVisivel(lembrete, outro), false);
  assert.equal(ehLembrete(lembrete, 1, {}), true);
  assert.equal(ehLembrete(lembrete, 3, {}), false);
  assert.equal(ehLembrete({ ...lembrete, id_destinatario: 3 }, 1, {}), false);
});

test("destinatário em lista ou inválido é rejeitado", () => {
  [[1], [1, 2], {}, "abc", true, -1, 1.5].forEach((destinatario) => {
    const notificacao = privada(2, destinatario);
    assert.equal(destinatarioValido(notificacao), false);
    assert.equal(validarNotificacao(notificacao).valida, false);
    assert.equal(notificacaoVisivel(notificacao, { id: 2 }), false);
    assert.equal(notificacaoVisivel(notificacao, aluno), false);
  });
  assert.equal(destinatarioValido(privada(2, 0)), true);
  assert.equal(destinatarioValido(privada(2, "1")), true);
});
