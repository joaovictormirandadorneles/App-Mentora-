const test = require("node:test");
const assert = require("node:assert/strict");
const { proximasOcorrencias } = require("../public/assets/js/monitorias.js");
const Notificacoes = require("../public/assets/js/notificacoes.js");
const ME = require("../public/assets/js/monitoria-edicao.js");

const locais = [
  {
    id: 1,
    campus: {
      id_campus: 1,
      nome_campus: "Puc Lourdes",
      predios: [
        { id_predio: 1, nome_predio: "Ed. Dom Cabral", max_andares: 6, max_sala: 5 },
        { id_predio: 4, nome_predio: "Ed. Fernanda", max_andares: 15, max_sala: 4 },
      ],
    },
  },
];
const localBase = { id_campus: 1, id_predio: 1, andar: 4, sala: 405 };
const disciplina = { id: 1, nome: "Algoritmos e Estrutura de Dados 1", alias: "AEDs1" };
const monitor = { id: 4, cargo: "mon", nome: "Ana Mendes" };

// Terça 16:00. A ocorrência analisada é a de terça 08/12/2026 (a segunda da lista).
const regraAulao = {
  id: 2,
  id_monitor: 4,
  id_disciplina: 1,
  dia_semana: 2,
  hora_inicio: "16:00",
  duracao: 2,
  capacidade: 10,
  tag: "aulao",
  local: localBase,
};
const regraComum = { ...regraAulao, id: 4, tag: null, hora_inicio: "14:00" };

function ocorrenciaDe(regra, ocorrencias = []) {
  const lista = proximasOcorrencias([regra], ocorrencias, new Date(2026, 11, 1, 8));
  const item = lista.find((o) => o.data === "2026-12-08");
  assert.ok(item, "ocorrência de 08/12 deve existir");
  return item;
}

const aulao = ocorrenciaDe(regraAulao); // início 08/12 16:00
const comum = ocorrenciaDe(regraComum); // início 08/12 14:00

test("aulão: permitido até exatamente 5 dias antes, bloqueado depois", () => {
  assert.equal(ME.janelaEdicao(aulao, new Date(2026, 11, 3, 16, 0)).permitida, true); // 5 dias
  assert.equal(ME.janelaEdicao(aulao, new Date(2026, 11, 2, 16, 0)).permitida, true); // 6 dias
  const quase = ME.janelaEdicao(aulao, new Date(2026, 11, 3, 17, 0)); // 4d23h
  assert.equal(quase.permitida, false);
  assert.match(quase.motivo, /Aulão só pode ser alterado até 5 dias antes/);
  assert.equal(ME.janelaEdicao(aulao, new Date(2026, 11, 3, 16, 1)).permitida, false);
  const depois = ME.janelaEdicao(aulao, new Date(2026, 11, 8, 16, 0));
  assert.equal(depois.permitida, false);
  assert.match(depois.motivo, /já começou/);
});

test("aulão também aceita a grafia com acento (aulão)", () => {
  const acentuado = { ...aulao, tag: "aulão" };
  assert.equal(ME.janelaEdicao(acentuado, new Date(2026, 11, 3, 17, 0)).permitida, false);
  assert.equal(ME.janelaEdicao(acentuado, new Date(2026, 11, 2, 17, 0)).permitida, true);
  assert.equal(ME.normalizarTag(" AULÃO "), "aulao");
  assert.equal(ME.normalizarTag(""), null);
  assert.equal(ME.ehAulao("Aulao"), true);
});

test("outras tags: só no dia ou na véspera e até o início", () => {
  assert.equal(ME.janelaEdicao(comum, new Date(2026, 11, 7, 0, 0)).permitida, true); // véspera
  assert.equal(ME.janelaEdicao(comum, new Date(2026, 11, 7, 23, 59)).permitida, true);
  assert.equal(ME.janelaEdicao(comum, new Date(2026, 11, 8, 0, 1)).permitida, true); // no dia
  assert.equal(ME.janelaEdicao(comum, new Date(2026, 11, 8, 13, 59)).permitida, true);
  const doisDias = ME.janelaEdicao(comum, new Date(2026, 11, 6, 23, 59));
  assert.equal(doisDias.permitida, false);
  assert.match(doisDias.motivo, /no dia ou no dia anterior/);
  assert.equal(ME.janelaEdicao(comum, new Date(2026, 11, 8, 14, 0)).permitida, false);
  assert.equal(ME.janelaEdicao(comum, new Date(2026, 11, 8, 15, 0)).permitida, false);
  const revisao = { ...comum, tag: "revisao" };
  assert.equal(ME.janelaEdicao(revisao, new Date(2026, 11, 7, 10)).permitida, true);
  assert.equal(ME.janelaEdicao(revisao, new Date(2026, 11, 6, 10)).permitida, false);
});

test("mudar a tag para aulão exige a janela de 5 dias; trocar um aulão por outra tag exige as duas", () => {
  const vespera = new Date(2026, 11, 7, 10);
  assert.equal(ME.janelaEdicao(comum, vespera).permitida, true);
  const paraAulao = ME.janelaEdicao(comum, vespera, "aulao");
  assert.equal(paraAulao.permitida, false);
  assert.match(paraAulao.motivo, /Aulão só pode ser alterado até 5 dias antes/);
  // Sem mudar a tag continua valendo a janela da tag atual.
  assert.equal(ME.janelaEdicao(comum, vespera, null).permitida, true);
  // Aulão -> revisão: a janela da tag nova (véspera) não vale com 6 dias de antecedência.
  const seisDias = new Date(2026, 11, 2, 16, 0);
  assert.equal(ME.janelaEdicao(aulao, seisDias, "aulão").permitida, true);
  assert.equal(ME.janelaEdicao(aulao, seisDias, "revisao").permitida, false);
});

test("se a ocorrência mudou o horário, a antecedência usa a regra e o fim 'até o início' usa o salvo", () => {
  const editada = ocorrenciaDe(regraAulao, [
    { id: 9, id_monitoria: 2, dia_desde_inicio: 341, hora_inicio: "18:00", duracao: 2 },
  ]);
  assert.equal(editada.hora_inicio, "18:00");
  assert.equal(editada.inicio_regra.getHours(), 16);
  // 5 dias antes da REGRA (03/12 16:00), não do início editado (18:00).
  assert.equal(ME.janelaEdicao(editada, new Date(2026, 11, 3, 16, 30)).permitida, false);
  assert.equal(ME.janelaEdicao(editada, new Date(2026, 11, 3, 16, 0)).permitida, true);
  const comumEditada = ocorrenciaDe(regraComum, [
    { id: 9, id_monitoria: 4, dia_desde_inicio: 341, hora_inicio: "18:00", duracao: 1 },
  ]);
  // No dia, entre o início da regra (14:00) e o início salvo (18:00): ainda editável.
  assert.equal(ME.janelaEdicao(comumEditada, new Date(2026, 11, 8, 15, 0)).permitida, true);
  assert.equal(ME.janelaEdicao(comumEditada, new Date(2026, 11, 8, 18, 0)).permitida, false);
});

test("concluir só após o fim da ocorrência, já considerando a edição", () => {
  const antes = ME.podeConcluir(comum, new Date(2026, 11, 8, 15, 59)); // fim 16:00
  assert.equal(antes.permitida, false);
  assert.equal(antes.motivo, "Disponível após 16:00");
  assert.equal(ME.podeConcluir(comum, new Date(2026, 11, 8, 16, 0)).permitida, true);
  assert.equal(ME.podeConcluir(comum, new Date(2026, 11, 8, 17, 0)).permitida, true);
  const editada = ocorrenciaDe(regraComum, [
    { id: 9, id_monitoria: 4, dia_desde_inicio: 341, hora_inicio: "15:00", duracao: 3 },
  ]);
  assert.equal(ME.podeConcluir(editada, new Date(2026, 11, 8, 17, 59)).permitida, false);
  assert.equal(ME.podeConcluir(editada, new Date(2026, 11, 8, 18, 0)).permitida, true);
  assert.equal(ME.podeConcluir(editada, new Date(2026, 11, 8, 12, 0)).motivo, "Disponível após 18:00");
});

test("ocorrência concluída não pode ser editada nem concluída de novo", () => {
  const concluida = { ...comum, concluido: true };
  const edicao = ME.janelaEdicao(concluida, new Date(2026, 11, 8, 8));
  assert.equal(edicao.permitida, false);
  assert.match(edicao.motivo, /concluída/);
  assert.equal(ME.podeConcluir(concluida, new Date(2026, 11, 9)).permitida, false);
  const validacao = ME.validarEdicao(
    concluida,
    { hora_inicio: "15:00", duracao: 2, capacidade: 10, tag: null, local: localBase },
    locais,
    new Date(2026, 11, 8, 8),
  );
  assert.equal(validacao.valido, false);
  assert.throws(() => ME.payloadConclusao(comum, [], new Date(2026, 11, 8, 15)), /Disponível após 16:00/);
});

test("só o monitor dono edita (outro monitor, aluno, professor e admin não)", () => {
  assert.equal(ME.podeEditar(monitor, comum), true);
  assert.equal(ME.podeEditar({ id: 3, cargo: "mon" }, comum), false);
  assert.equal(ME.podeEditar({ id: 1, cargo: "alu" }, comum), false);
  assert.equal(ME.podeEditar({ id: 4, cargo: "alu" }, comum), false);
  assert.equal(ME.podeEditar({ id: 2, cargo: "prof" }, comum), false);
  assert.equal(ME.podeEditar({ id: 0, cargo: "adm" }, comum), false);
  assert.equal(ME.podeEditar(null, comum), false);
  assert.equal(ME.podeEditar({ id: "4", cargo: "mon" }, comum), true);
});

const valoresValidos = {
  descricao: "  Revisão de listas  ",
  hora_inicio: "15:00",
  duracao: "2",
  capacidade: "12",
  tag: "revisao",
  local: { id_campus: 1, id_predio: 4, andar: 10, sala: 1003 },
};

test("valida horário, duração, capacidade, tag e local contra /locais", () => {
  const agora = new Date(2026, 11, 7, 10);
  const ok = ME.validarEdicao(comum, valoresValidos, locais, agora);
  assert.equal(ok.valido, true, ok.erros.join("|"));
  assert.equal(ok.dados.descricao, "Revisão de listas");
  assert.equal(ok.dados.duracao, 2);
  assert.equal(ok.dados.tag, "revisao");

  const invalido = (alteracao) =>
    ME.validarEdicao(comum, { ...valoresValidos, ...alteracao }, locais, agora);
  assert.equal(invalido({ duracao: 0 }).valido, false);
  assert.equal(invalido({ duracao: 5 }).valido, false);
  assert.equal(invalido({ duracao: 1.5 }).valido, false);
  assert.equal(invalido({ hora_inicio: "25:00" }).valido, false);
  assert.equal(invalido({ hora_inicio: "" }).valido, false);
  assert.equal(invalido({ hora_inicio: "22:00", duracao: 3 }).valido, false); // passa da meia-noite
  assert.equal(invalido({ hora_inicio: "21:00", duracao: 3 }).valido, true);
  assert.equal(invalido({ capacidade: 0 }).valido, false);
  assert.equal(invalido({ capacidade: "abc" }).valido, false);
  assert.equal(invalido({ tag: "festa" }).valido, false);
  assert.equal(invalido({ descricao: "x".repeat(301) }).valido, false);
  assert.equal(invalido({ local: { ...valoresValidos.local, id_campus: 9 } }).valido, false);
  assert.equal(invalido({ local: { ...valoresValidos.local, id_predio: 7 } }).valido, false);
  assert.equal(invalido({ local: { ...valoresValidos.local, andar: 16 } }).valido, false);
  assert.equal(invalido({ local: { ...valoresValidos.local, andar: 0, sala: 3 } }).valido, false);
  assert.equal(invalido({ local: { ...valoresValidos.local, sala: 1005 } }).valido, false); // max_sala 4
  assert.equal(invalido({ local: { ...valoresValidos.local, sala: 903 } }).valido, false); // andar errado
  assert.equal(invalido({ local: { ...valoresValidos.local, andar: 7, id_predio: 1, sala: 701 } }).valido, false); // max_andares 6
  assert.equal(
    invalido({ local: { id_campus: 1, id_predio: 1, andar: 6, sala: 605 } }).valido,
    true,
  );
});

test("a validação aplica a janela, não aceita horário passado e respeita os inscritos", () => {
  const foraDaJanela = ME.validarEdicao(comum, valoresValidos, locais, new Date(2026, 11, 5, 10));
  assert.equal(foraDaJanela.valido, false);
  assert.ok(foraDaJanela.erros.some((e) => /dia ou no dia anterior/.test(e)));

  const passou = ME.validarEdicao(
    comum,
    { ...valoresValidos, hora_inicio: "09:00" },
    locais,
    new Date(2026, 11, 8, 10),
  );
  assert.ok(passou.erros.some((e) => /já passou/.test(e)));

  const comInscritos = { ...comum, inscritos: 5 };
  const poucasVagas = ME.validarEdicao(
    comInscritos,
    { ...valoresValidos, capacidade: 4 },
    locais,
    new Date(2026, 11, 7, 10),
  );
  assert.ok(poucasVagas.erros.some((e) => /inscritos/.test(e)));
});

test("payload de ocorrência: POST quando não existe, PATCH quando existe e erro se duplicada", () => {
  const dados = ME.validarEdicao(comum, valoresValidos, locais, new Date(2026, 11, 7, 10)).dados;
  const novo = ME.payloadOcorrencia(comum, dados, []);
  assert.equal(novo.metodo, "POST");
  assert.equal(novo.caminho, "/ocorrencias_monitorias");
  assert.deepEqual(novo.corpo, {
    id_monitoria: 4,
    id_monitor: 4,
    id_disciplina: 1,
    dia_desde_inicio: 341,
    hora_inicio: "15:00",
    duracao: 2,
    capacidade: 12,
    inscritos: 0,
    concluido: false,
    concluido_em: null,
    horas_concluidas: 0,
    tag: "revisao",
    local: { id_campus: 1, id_predio: 4, andar: 10, sala: 1003 },
    descricao: "Revisão de listas",
  });

  const existente = { id: 77, id_monitoria: 4, dia_desde_inicio: 341, inscritos: 3 };
  const outraData = { id: 78, id_monitoria: 4, dia_desde_inicio: 334 };
  const outraMonitoria = { id: 79, id_monitoria: 2, dia_desde_inicio: 341 };
  const atualizar = ME.payloadOcorrencia(comum, dados, [outraData, outraMonitoria, existente]);
  assert.equal(atualizar.metodo, "PATCH");
  assert.equal(atualizar.caminho, "/ocorrencias_monitorias/77");
  assert.equal("id_monitoria" in atualizar.corpo, false, "PATCH não reescreve a chave");
  assert.equal(atualizar.corpo.hora_inicio, "15:00");

  assert.throws(() => ME.payloadOcorrencia(comum, dados, [existente, { ...existente, id: 80 }]), /duplicadas/);
});

test("payload de conclusão mantém o retrato e registra as horas", () => {
  const agora = new Date(2026, 11, 8, 16, 0);
  const novo = ME.payloadConclusao(comum, [], agora);
  assert.equal(novo.metodo, "POST");
  assert.equal(novo.corpo.concluido, true);
  assert.equal(novo.corpo.concluido_em, agora.toISOString());
  assert.equal(novo.corpo.horas_concluidas, 2);
  assert.equal(novo.corpo.hora_inicio, "14:00");
  assert.equal(novo.corpo.id_monitor, 4);
  assert.equal(novo.corpo.id_disciplina, 1);
  assert.deepEqual(novo.corpo.local, localBase);

  const existente = { id: 5, id_monitoria: 4, dia_desde_inicio: 341 };
  const patch = ME.payloadConclusao(comum, [existente], agora);
  assert.equal(patch.metodo, "PATCH");
  assert.equal(patch.caminho, "/ocorrencias_monitorias/5");
  assert.deepEqual(Object.keys(patch.corpo).sort(), ["concluido", "concluido_em", "horas_concluidas"]);
});

test("notificação de alteração é global, válida e descreve o que mudou", () => {
  const agora = new Date(2026, 11, 7, 10);
  const dados = ME.validarEdicao(comum, valoresValidos, locais, agora).dados;
  const alteracoes = ME.calcularAlteracoes(comum, dados, locais);
  assert.deepEqual(alteracoes.map((a) => a.campo), ["horario", "local", "tag", "capacidade", "descricao"]);
  assert.equal(ME.deveNotificarPorPadrao(alteracoes), true);
  assert.equal(ME.deveNotificarPorPadrao(alteracoes.filter((a) => a.campo === "descricao")), false);

  const n = ME.payloadNotificacao(comum, dados, alteracoes, { usuario: monitor, disciplina, agora });
  assert.equal(Notificacoes.validarNotificacao(n).valida, true);
  assert.equal(n.id_autor, 4);
  assert.equal(n.id_destinatario, null);
  assert.equal(n.id_disciplina, 1);
  assert.equal(n.id_chat, null);
  assert.equal(n.id_mensagem, null);
  assert.equal(n.qtd_subNot, 0);
  assert.equal(n.titulo, "Monitoria de AEDs1 atualizada");
  assert.deepEqual(n.tags, ["global", "monitoria"]);
  assert.equal(n.status, "Nao Lida");
  assert.equal(n.link, "disciplina.html?id=1");
  assert.equal(n.envio, agora.toISOString());
  assert.equal(n.data_hora, new Date(2026, 11, 8, 15, 0).toISOString());
  assert.match(n.mensagem, /Local: Ed\. Dom Cabral, 4º andar, Sala 405 → Ed\. Fernanda, 10º andar, Sala 1003/);
  assert.match(n.mensagem, /Horário: 14:00–16:00 → 15:00–17:00/);
  assert.match(n.mensagem, /Tag: Sem tag → Revisão/);
  assert.equal(Notificacoes.notificacaoVisivel(n, { id: 1, id_disciplinas: [1] }), true);
  assert.equal(Notificacoes.notificacaoVisivel(n, { id: 1, id_disciplinas: [4] }), false);
});

test("comunicado do aulão: evento com id gerado pela API e notificação única", () => {
  const agora = new Date(2026, 11, 1, 10);
  const valores = { ...valoresValidos, tag: "aulão", local: { id_campus: 1, id_predio: 1, andar: 4, sala: 405 } };
  const dados = ME.validarEdicao(aulao, valores, locais, agora).dados;
  assert.equal(dados.tag, "aulao", "grava no formato já usado em monitorias");

  const padrao = ME.comunicadoPadrao(aulao, dados, disciplina, locais);
  assert.match(padrao.titulo, /AEDs1/);
  assert.match(padrao.mensagem, /08\/12\/2026/);
  assert.match(padrao.mensagem, /Sala 405/);

  const evento = ME.payloadComunicado(aulao, dados, padrao, monitor);
  assert.deepEqual(evento, {
    id_autor: 4,
    id_disciplina: 1,
    titulo: padrao.titulo,
    mensagem: padrao.mensagem,
    data_hora: new Date(2026, 11, 8, 15, 0).toISOString(),
    tag: "comunicado",
  });
  assert.equal("id" in evento, false);

  assert.throws(() => ME.payloadComunicado(aulao, dados, { titulo: " ", mensagem: "x" }, monitor));
  assert.equal(ME.validarComunicado({ titulo: "a", mensagem: "" }).valido, false);

  const comunicado = ME.validarComunicado(padrao);
  const alteracoes = ME.calcularAlteracoes(aulao, dados, locais);
  const n = ME.payloadNotificacao(aulao, dados, alteracoes, { usuario: monitor, disciplina, agora, comunicado });
  assert.equal(n.titulo, padrao.titulo);
  assert.equal(Notificacoes.validarNotificacao(n).valida, true);
});

test("sem alterações não há diferenças a gravar", () => {
  const dados = ME.validarEdicao(
    comum,
    {
      descricao: "",
      hora_inicio: comum.hora_inicio,
      duracao: comum.duracao,
      capacidade: comum.capacidade,
      tag: comum.tag,
      local: comum.local,
    },
    locais,
    new Date(2026, 11, 7, 10),
  ).dados;
  assert.deepEqual(ME.calcularAlteracoes(comum, dados, locais), []);
});

test("listarOcorrencias inclui as encerradas só para o monitor dono", () => {
  const regra = { ...regraComum, id: 1, dia_semana: 1, hora_inicio: "08:00" }; // segunda 08:00
  const agora = new Date(2026, 11, 9, 12); // quarta 09/12
  const dono = ME.listarOcorrencias([regra], [], monitor, agora);
  assert.deepEqual(dono.map((o) => o.data), ["2026-12-07", "2026-12-14"]);
  const aluno = ME.listarOcorrencias([regra], [], { id: 1, cargo: "alu" }, agora);
  assert.deepEqual(aluno.map((o) => o.data), ["2026-12-14"]);
  const outroMonitor = ME.listarOcorrencias([regra], [], { id: 3, cargo: "mon" }, agora);
  assert.deepEqual(outroMonitor.map((o) => o.data), ["2026-12-14"]);
});
