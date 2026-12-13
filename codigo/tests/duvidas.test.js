const test = require("node:test");
const assert = require("node:assert/strict");
const Duvidas = require("../public/assets/js/duvidas.js");

const AGORA = new Date("2026-11-30T12:00:00.000Z");
const CAMPOS_DE_MENSAGEM = [
  "id_mensagem",
  "id_mensagem_origem",
  "id_mensagem_resposta",
  "titulo_duvida",
  "respondido",
  "resposta_de",
  "tag",
  "status",
];

const duvidaValida = { id_chat: "1", id_autor: 1, titulo: "Dúvida", texto: "Como funciona?" };

test("dúvida sem mensagem é válida e usa só campos próprios", () => {
  assert.deepEqual(Duvidas.validarDuvida(duvidaValida), []);
  const payload = Duvidas.montarDuvida({ ...duvidaValida, texto: "  Como funciona?  " }, AGORA);
  assert.deepEqual(payload, {
    id_chat: "1",
    id_autor: 1,
    titulo: "Dúvida",
    texto: "Como funciona?",
    data_hora: "2026-11-30T12:00:00.000Z",
  });
});

test("dúvida sem texto ou sem título é rejeitada", () => {
  assert.ok(Duvidas.validarDuvida({ ...duvidaValida, texto: "   " }).length > 0);
  assert.throws(() => Duvidas.montarDuvida({ ...duvidaValida, texto: "" }, AGORA), /texto/);
  assert.throws(() => Duvidas.montarDuvida({ ...duvidaValida, titulo: " " }, AGORA), /título/);
  assert.throws(
    () => Duvidas.montarDuvida({ ...duvidaValida, titulo: "x".repeat(31) }, AGORA),
    /30/,
  );
  assert.throws(() => Duvidas.montarDuvida({ ...duvidaValida, id_autor: null }, AGORA), /autor/);
  assert.throws(() => Duvidas.montarDuvida({ ...duvidaValida, id_chat: "" }, AGORA), /chat/);
});

test("edição de dúvida valida e envia só título e texto", () => {
  assert.deepEqual(Duvidas.montarEdicaoDuvida({ titulo: " Novo ", texto: " Texto " }), {
    titulo: "Novo",
    texto: "Texto",
  });
  assert.throws(() => Duvidas.montarEdicaoDuvida({ titulo: "Novo", texto: "" }), /texto/);
});

test("resposta exige dúvida existente, autor e texto", () => {
  const duvidas = [{ id: 101, id_chat: "1" }];
  const payload = Duvidas.montarResposta(
    { id_duvida: "101", id_autor: 2, texto_resposta: " sim " },
    duvidas,
    AGORA,
  );
  assert.equal(payload.id_duvida, "101");
  assert.equal(payload.texto_resposta, "sim");
  assert.equal(payload.id_autor, 2);
  assert.equal(payload.data_hora, "2026-11-30T12:00:00.000Z");

  assert.throws(
    () => Duvidas.montarResposta({ id_duvida: 999, id_autor: 2, texto_resposta: "x" }, duvidas, AGORA),
    /não existe/,
  );
  assert.throws(
    () => Duvidas.montarResposta({ id_autor: 2, texto_resposta: "x" }, duvidas, AGORA),
    /dúvida/,
  );
  assert.throws(
    () => Duvidas.montarResposta({ id_duvida: 101, id_autor: 2, texto_resposta: "  " }, duvidas, AGORA),
    /texto/,
  );
  assert.throws(
    () => Duvidas.montarResposta({ id_duvida: 101, texto_resposta: "x" }, duvidas, AGORA),
    /autor/,
  );
});

test("estado 'respondida' é derivado das respostas", () => {
  const duvida = { id: 101, id_chat: "1" };
  assert.equal(Duvidas.estaRespondida(duvida, []), false);
  assert.equal(Duvidas.estaRespondida(duvida, [{ id: 1, id_duvida: 202 }]), false);
  assert.equal(Duvidas.estaRespondida(duvida, [{ id: 1, id_duvida: "101" }]), true);
});

test("payloads não contêm campos de mensagem", () => {
  const duvidas = [{ id: 101, id_chat: "1" }];
  const payloads = [
    Duvidas.montarDuvida(duvidaValida, AGORA),
    Duvidas.montarEdicaoDuvida(duvidaValida),
    Duvidas.montarResposta({ id_duvida: 101, id_autor: 2, texto_resposta: "ok" }, duvidas, AGORA),
    Duvidas.montarEdicaoResposta({ texto_resposta: "ok" }),
    Duvidas.montarReferencia({ referencia_url: "https://a.com", referencia_titulo: "A" }),
  ];
  for (const payload of payloads) {
    for (const campo of CAMPOS_DE_MENSAGEM) {
      assert.equal(campo in payload, false, `campo ${campo} não deveria existir`);
    }
  }
  assert.equal("id_duvida" in payloads[0], false);
});

test("referência exige URL http/https e título juntos", () => {
  assert.deepEqual(Duvidas.montarReferencia({ referencia_url: "", referencia_titulo: "" }), {
    referencia_url: null,
    referencia_titulo: null,
  });
  assert.throws(() => Duvidas.montarReferencia({ referencia_url: "https://a.com" }), /juntos/);
  assert.throws(
    () => Duvidas.montarReferencia({ referencia_url: "ftp://a.com", referencia_titulo: "A" }),
    /juntos/,
  );
  assert.equal(Duvidas.referenciaValida({ referencia_url: "https://a.com", referencia_titulo: "A" }), true);
  assert.equal(Duvidas.referenciaValida({ referencia_url: null, referencia_titulo: null }), false);
});

test("filtra por chat e resume dúvidas com respostas ordenadas", () => {
  const duvidas = [
    { id: 2, id_chat: "2", data_hora: "2026-11-02T10:00:00.000Z" },
    { id: 101, id_chat: "1", data_hora: "2026-11-03T10:00:00.000Z" },
    { id: 100, id_chat: 1, data_hora: "2026-11-01T10:00:00.000Z" },
  ];
  const respostas = [
    { id: 5, id_duvida: 101, data_hora: "2026-11-04T10:00:00.000Z" },
    { id: 4, id_duvida: 101, data_hora: "2026-11-03T11:00:00.000Z" },
    { id: 6, id_duvida: 2, data_hora: "2026-11-02T11:00:00.000Z" },
  ];
  assert.deepEqual(Duvidas.duvidasDoChat(duvidas, "1").map((item) => item.id), [101, 100]);
  const resumo = Duvidas.resumirDuvidas(duvidas, respostas, "1");
  assert.deepEqual(resumo.map((item) => item.id), [100, 101]);
  assert.deepEqual(resumo.map((item) => item.respondida), [false, true]);
  assert.deepEqual(resumo[1].respostas.map((item) => item.id), [4, 5]);
  assert.deepEqual(Duvidas.resumirDuvidas(duvidas, respostas, "9"), []);
});
