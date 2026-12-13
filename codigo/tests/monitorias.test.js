const test = require("node:test");
const assert = require("node:assert/strict");
const { diaDesdeInicio, dataDoDia, proximasOcorrencias } = require("../public/assets/js/monitorias.js");

const horario = {
  id: 1,
  id_disciplina: 6,
  dia_semana: 1,
  hora_inicio: "14:00",
};

test("calcula a próxima segunda antes e depois do horário fixo", () => {
  const antes = proximasOcorrencias([horario], [], new Date(2026, 10, 30, 13));
  assert.deepEqual(antes.map((item) => item.data), ["2026-11-30", "2026-12-07"]);
  assert.equal(antes[0].dataHora.getHours(), 14);

  const depois = proximasOcorrencias([horario], [], new Date(2026, 10, 30, 15));
  assert.equal(depois[0].data, "2026-12-07");
});

test("mapeia dias úteis e ordena ocorrências ao atravessar o fim de semana", () => {
  const horarios = [
    { ...horario, id: 2, dia_semana: 5 },
    { ...horario, id: 3, dia_semana: 1 },
    { ...horario, id: 4, dia_semana: 3 },
  ];
  const resultado = proximasOcorrencias(horarios, [], new Date(2026, 11, 5, 12));
  assert.deepEqual(resultado.map((item) => item.data), [
    "2026-12-07",
    "2026-12-09",
    "2026-12-11",
  ]);
});

test("associa inscritos e conclusão apenas à ocorrência da semana correta", () => {
  const historico = [
    { id: 10, id_monitoria: 1, dia_desde_inicio: 333, inscritos: 3, concluido: true },
  ];
  const atual = proximasOcorrencias([horario], historico, new Date(2026, 10, 30, 13));
  assert.equal(atual[0].inscritos, 3);
  assert.equal(atual[0].concluido, true);
  assert.equal(atual[0].id_ocorrencia, 10);
  const proxima = proximasOcorrencias([horario], historico, new Date(2026, 10, 30, 15));
  assert.equal(proxima[0].inscritos, 0);
  assert.equal(proxima[0].concluido, false);
  assert.equal(proxima[0].id_ocorrencia, null);
});

test("rejeita horário inválido e ocorrências duplicadas", () => {
  const agora = new Date(2026, 10, 30, 13);
  assert.throws(() => proximasOcorrencias([{ ...horario, dia_semana: 6 }], [], agora));
  assert.throws(() => proximasOcorrencias([{ ...horario, hora_inicio: "25:00" }], [], agora));
  const ocorrencia = { id_monitoria: 1, dia_desde_inicio: 333 };
  assert.throws(() => proximasOcorrencias([horario], [ocorrencia, ocorrencia], agora));
});

test("calcula datas pelo dia zero e lida com mudança de ano", () => {
  assert.equal(diaDesdeInicio(new Date(2026, 0, 1, 23)), 0);
  assert.equal(dataDoDia(0), "2026-01-01");
  assert.equal(dataDoDia(365), "2027-01-01");
  assert.equal(dataDoDia(diaDesdeInicio(new Date(2028, 1, 29))), "2028-02-29");
  assert.throws(() => dataDoDia(1.5));
});

test("limita à semana atual e à seguinte, sem incluir horários que já passaram", () => {
  const horarios = [
    { ...horario, dia_semana: 1 },
    { ...horario, id: 2, dia_semana: 5 },
  ];
  const resultado = proximasOcorrencias(horarios, [], new Date(2026, 11, 4, 15));
  assert.deepEqual(resultado.map((item) => item.data), ["2026-12-07", "2026-12-11"]);
  const domingo = proximasOcorrencias(horarios, [], new Date(2026, 11, 6, 12));
  assert.deepEqual(domingo.map((item) => item.data), ["2026-12-07", "2026-12-11"]);
});

test("incluirEncerradas devolve só as iniciadas e não concluídas da semana atual", () => {
  const horarios = [
    { ...horario, id: 1, dia_semana: 1 },
    { ...horario, id: 2, dia_semana: 2 },
  ];
  const agora = new Date(2026, 11, 2, 12); // quarta 02/12
  const padrao = proximasOcorrencias(horarios, [], agora);
  assert.deepEqual(padrao.map((item) => item.data), ["2026-12-07", "2026-12-08"]);
  const concluida = [{ id: 7, id_monitoria: 2, dia_desde_inicio: 334, concluido: true }];
  const comEncerradas = proximasOcorrencias(horarios, concluida, agora, {
    incluirEncerradas: true,
  });
  // 30/11 (segunda, já passou, não concluída) entra; 01/12 (terça) já está concluída e fica de fora.
  assert.deepEqual(comEncerradas.map((item) => item.data), ["2026-11-30", "2026-12-07", "2026-12-08"]);
  assert.equal(proximasOcorrencias(horarios, [], agora, {}).length, padrao.length);
});

test("mescla na ocorrência o horário, duração, tag, local e descrição salvos", () => {
  const regra = { ...horario, duracao: 2, capacidade: 10, tag: "aulao", local: { id_campus: 1 } };
  const salva = {
    id: 3,
    id_monitoria: 1,
    dia_desde_inicio: 333,
    hora_inicio: "16:30",
    duracao: 3,
    tag: null,
    local: { id_campus: 1, id_predio: 4, andar: 10, sala: 1003 },
    descricao: "Lista 2",
    inscritos: 1,
    concluido: false,
  };
  const [item] = proximasOcorrencias([regra], [salva], new Date(2026, 10, 30, 13));
  assert.equal(item.hora_inicio, "16:30");
  assert.equal(item.dataHora.getHours(), 16);
  assert.equal(item.dataHora.getMinutes(), 30);
  assert.equal(item.inicio_regra.getHours(), 14);
  assert.equal(item.duracao, 3);
  assert.equal(item.tag, null);
  assert.equal(item.local.sala, 1003);
  assert.equal(item.descricao, "Lista 2");
  // Horário editado para depois de agora mantém a ocorrência futura, mesmo com a regra já passada.
  const tarde = proximasOcorrencias([regra], [salva], new Date(2026, 10, 30, 15));
  assert.equal(tarde[0].data, "2026-11-30");
  // Sem ocorrência salva, vale a regra semanal.
  const [padrao] = proximasOcorrencias([regra], [], new Date(2026, 10, 30, 13));
  assert.equal(padrao.tag, "aulao");
  assert.equal(padrao.hora_inicio, "14:00");
});
