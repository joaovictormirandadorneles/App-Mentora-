const test = require("node:test");
const assert = require("node:assert/strict");
const S = require("../public/assets/js/seletor-data-hora.js");

const achatar = (grade) => grade.flat();
const doMes = (grade) => achatar(grade).filter((c) => c.doMes);

test("grade de fevereiro bissexto (2024) tem 29 dias e 6 semanas de 7 dias", () => {
  const grade = S.montarGradeMes(2024, 2);
  assert.equal(grade.length, 6);
  grade.forEach((semana) => assert.equal(semana.length, 7));
  const dias = doMes(grade);
  assert.equal(dias.length, 29);
  assert.equal(dias[28].iso, "2024-02-29");
  // 1º de fevereiro de 2024 foi quinta-feira
  assert.equal(grade[0][4].iso, "2024-02-01");
  assert.equal(grade[0][4].doMes, true);
  assert.equal(doMes(S.montarGradeMes(2023, 2)).length, 28);
  assert.equal(doMes(S.montarGradeMes(2100, 2)).length, 28);
  assert.equal(doMes(S.montarGradeMes(2000, 2)).length, 29);
});

test("grade de dezembro inclui janeiro do ano seguinte; janeiro inclui dezembro anterior", () => {
  const dez = achatar(S.montarGradeMes(2026, 12));
  const fora = dez.filter((c) => !c.doMes);
  assert.ok(fora.some((c) => c.ano === 2027 && c.mes === 1 && c.dia === 1));
  assert.equal(dez.find((c) => c.iso === "2026-12-31").doMes, true);

  const jan = S.montarGradeMes(2026, 1);
  // 1º/jan/2026 é quinta; domingo anterior = 28/dez/2025
  assert.equal(jan[0][0].iso, "2025-12-28");
  assert.equal(jan[0][0].doMes, false);
  assert.equal(jan[0][4].iso, "2026-01-01");
});

test("semana começa no domingo e células são consecutivas", () => {
  for (const [ano, mes] of [[2026, 11], [2026, 2], [2025, 6], [2024, 9], [2026, 3]]) {
    const grade = S.montarGradeMes(ano, mes);
    grade.forEach((semana) => {
      const d = semana[0];
      assert.equal(S.diaDaSemana(d.ano, d.mes, d.dia), 0, `${ano}-${mes}: primeira coluna deve ser domingo`);
    });
    const todas = achatar(grade);
    for (let i = 1; i < todas.length; i++) {
      assert.deepEqual(S.somarDias(todas[i - 1], 1), { ano: todas[i].ano, mes: todas[i].mes, dia: todas[i].dia });
    }
    // dia 1 do mês cai na coluna do seu dia da semana
    const um = todas.find((c) => c.doMes);
    assert.equal(um.dia, 1);
    assert.equal(todas.indexOf(um), S.diaDaSemana(ano, mes, 1));
  }
  // 1º/nov/2026 é domingo -> primeira célula já é o dia 1
  assert.equal(S.montarGradeMes(2026, 11)[0][0].iso, "2026-11-01");
  assert.deepEqual(S.DIAS_ABREVIADOS[0], "dom");
});

test("montarGradeMes rejeita ano/mês inválidos", () => {
  assert.throws(() => S.montarGradeMes(2026, 0), RangeError);
  assert.throws(() => S.montarGradeMes(2026, 13), RangeError);
  assert.throws(() => S.montarGradeMes(2026.5, 1), RangeError);
  assert.throws(() => S.montarGradeMes("2026", 1), RangeError);
});

test("mesAdjacente muda de ano para frente e para trás", () => {
  assert.deepEqual(S.mesAdjacente(2026, 12, 1), { ano: 2027, mes: 1 });
  assert.deepEqual(S.mesAdjacente(2026, 1, -1), { ano: 2025, mes: 12 });
  assert.deepEqual(S.mesAdjacente(2026, 11, 14), { ano: 2028, mes: 1 });
  assert.deepEqual(S.mesAdjacente(2026, 3, -15), { ano: 2024, mes: 12 });
});

test("ângulo -> hora 12h (0° no topo, sentido horário)", () => {
  assert.equal(S.anguloParaHora12(0), 12);
  assert.equal(S.anguloParaHora12(360), 12);
  assert.equal(S.anguloParaHora12(30), 1);
  assert.equal(S.anguloParaHora12(90), 3);
  assert.equal(S.anguloParaHora12(180), 6);
  assert.equal(S.anguloParaHora12(270), 9);
  assert.equal(S.anguloParaHora12(330), 11);
  assert.equal(S.anguloParaHora12(14), 12); // arredonda p/ o número mais próximo
  assert.equal(S.anguloParaHora12(16), 1);
  assert.equal(S.anguloParaHora12(-30), 11);
  assert.equal(S.anguloParaHora12(359), 12);
  assert.throws(() => S.anguloParaHora12(NaN), TypeError);
});

test("AM/PM: 12 AM = 0 e 12 PM = 12", () => {
  assert.equal(S.hora12Para24(12, false), 0);
  assert.equal(S.hora12Para24(12, true), 12);
  assert.equal(S.hora12Para24(1, false), 1);
  assert.equal(S.hora12Para24(1, true), 13);
  assert.equal(S.hora12Para24(11, true), 23);
  assert.equal(S.anguloParaHora24(0, false), 0);
  assert.equal(S.anguloParaHora24(0, true), 12);
  assert.equal(S.anguloParaHora24(90, true), 15);
  assert.deepEqual(S.hora24Para12(0), { hora12: 12, pm: false });
  assert.deepEqual(S.hora24Para12(12), { hora12: 12, pm: true });
  assert.deepEqual(S.hora24Para12(13), { hora12: 1, pm: true });
  assert.deepEqual(S.hora24Para12(23), { hora12: 11, pm: true });
  for (let h = 0; h < 24; h++) {
    const { hora12, pm } = S.hora24Para12(h);
    assert.equal(S.hora12Para24(hora12, pm), h);
    assert.equal(S.anguloParaHora24(S.horaParaAngulo(hora12), pm), h);
  }
  assert.throws(() => S.hora12Para24(0, false), RangeError);
  assert.throws(() => S.hora12Para24(13, false), RangeError);
  assert.throws(() => S.hora24Para12(24), RangeError);
});

test("ângulo -> minuto arredonda para o passo de 5", () => {
  assert.equal(S.anguloParaMinuto(0), 0);
  assert.equal(S.anguloParaMinuto(90), 15);
  assert.equal(S.anguloParaMinuto(180), 30);
  assert.equal(S.anguloParaMinuto(270), 45);
  assert.equal(S.anguloParaMinuto(359), 0); // 59,8 min -> 60 -> 0
  assert.equal(S.anguloParaMinuto(360), 0);
  assert.equal(S.anguloParaMinuto(14), 0); // 2,33 min -> 0
});

test("minutos: limites do arredondamento (fronteira em 2,5 min = 15°)", () => {
  assert.equal(S.anguloParaMinuto(14.9), 0);
  assert.equal(S.anguloParaMinuto(15), 5);
  assert.equal(S.anguloParaMinuto(16), 5);
  assert.equal(S.anguloParaMinuto(40), 5); // 6,67 min
  assert.equal(S.anguloParaMinuto(46), 10); // 7,67 min
  assert.equal(S.anguloParaMinuto(344), 55); // 57,3 min
  assert.equal(S.anguloParaMinuto(346), 0); // 57,67 -> 60 -> 0
  assert.equal(S.anguloParaMinuto(-30), 55);
  assert.equal(S.anguloParaMinuto(-6), 0); // 59 min -> 60 -> 0
  assert.equal(S.anguloParaMinuto(41, 1), 7);
  assert.throws(() => S.anguloParaMinuto(10, 0), RangeError);
  assert.throws(() => S.anguloParaMinuto(Infinity), TypeError);
});

test("hora/minuto -> ângulo e ponto -> ângulo", () => {
  assert.equal(S.horaParaAngulo(12), 0);
  assert.equal(S.horaParaAngulo(3), 90);
  assert.equal(S.horaParaAngulo(6), 180);
  assert.equal(S.horaParaAngulo(9), 270);
  assert.equal(S.minutoParaAngulo(0), 0);
  assert.equal(S.minutoParaAngulo(15), 90);
  assert.equal(S.minutoParaAngulo(45), 270);
  for (let m = 0; m < 60; m += 5) assert.equal(S.anguloParaMinuto(S.minutoParaAngulo(m)), m);
  assert.equal(S.pontoParaAngulo(0, -1), 0); // topo
  assert.equal(S.pontoParaAngulo(1, 0), 90); // direita
  assert.equal(S.pontoParaAngulo(0, 1), 180); // base
  assert.equal(S.pontoParaAngulo(-1, 0), 270); // esquerda
  assert.ok(Math.abs(S.pontoParaAngulo(1, -1) - 45) < 1e-9);
  assert.ok(Math.abs(S.pontoParaAngulo(-1, -1) - 315) < 1e-9);
});

test("formatação e parse ida e volta", () => {
  const partes = { ano: 2026, mes: 11, dia: 30, hora: 14, minuto: 5 };
  const texto = S.formatarDataHora(partes);
  assert.equal(texto, "2026-11-30T14:05");
  assert.deepEqual(S.parseDataHora(texto), partes);
  assert.equal(S.formatarDataHora(S.parseDataHora("2024-02-29T00:00")), "2024-02-29T00:00");
  assert.equal(S.formatarDataHora(S.parseDataHora("2026-01-02T23:59")), "2026-01-02T23:59");
  // segundos são ignorados
  assert.deepEqual(S.parseDataHora("2026-11-30T14:05:33"), partes);
  assert.equal(S.formatarDataBr(partes), "30/11/2026");
  assert.equal(S.formatarHora(7, 3), "07:03");
});

test("ida e volta com Date local (mesmo formato de valorDataLocal)", () => {
  const d = new Date(2026, 5, 7, 9, 45);
  const partes = S.dateParaPartes(d);
  const texto = S.formatarDataHora(partes);
  assert.equal(texto, "2026-06-07T09:45");
  const volta = S.parseDataHora(texto);
  const d2 = new Date(volta.ano, volta.mes - 1, volta.dia, volta.hora, volta.minuto);
  assert.equal(d2.getTime(), d.getTime());
  assert.equal(S.dateParaPartes(new Date("x")), null);
});

test("rejeita valores inválidos", () => {
  const invalidos = [
    "", "abc", null, undefined, 123, "2026-11-30", "2026-11-30 14:05", "2026-11-30T14",
    "2026-13-01T10:00", "2026-00-10T10:00", "2026-02-30T10:00", "2023-02-29T10:00",
    "2026-04-31T10:00", "2026-11-30T24:00", "2026-11-30T10:60", "26-11-30T10:00",
    "2026-11-30T1:05", "2026-11-30T14:05Z", "2026-11-30T-1:05",
  ];
  for (const v of invalidos) assert.equal(S.parseDataHora(v), null, `deveria rejeitar ${JSON.stringify(v)}`);
  assert.throws(() => S.formatarDataHora({ ano: 2026, mes: 2, dia: 30, hora: 1, minuto: 1 }), RangeError);
  assert.throws(() => S.formatarDataHora({ ano: 2026, mes: 2, dia: 1, hora: 24, minuto: 0 }), RangeError);
  assert.throws(() => S.formatarDataHora({ ano: 2026, mes: 2, dia: 1, hora: 1, minuto: 60 }), RangeError);
  assert.throws(() => S.formatarDataHora({ ano: 2026, mes: 2, dia: 1, hora: 1 }), RangeError);
  assert.throws(() => S.formatarDataHora(null), RangeError);
});
