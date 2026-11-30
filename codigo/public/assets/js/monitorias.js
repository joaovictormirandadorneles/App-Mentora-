(function (root) {
  const DIA_ZERO = Date.UTC(2026, 0, 1);
  const MILISSEGUNDOS_DIA = 24 * 60 * 60 * 1000;

  function diaDesdeInicio(data) {
    return (Date.UTC(data.getFullYear(), data.getMonth(), data.getDate()) - DIA_ZERO) /
      MILISSEGUNDOS_DIA;
  }

  function dataDoDia(dia) {
    if (!Number.isInteger(dia)) throw new Error("Índice de dia inválido.");
    const data = new Date(DIA_ZERO + dia * MILISSEGUNDOS_DIA);
    if (!Number.isFinite(data.getTime())) throw new Error("Índice de dia fora do intervalo.");
    return `${data.getUTCFullYear()}-${String(data.getUTCMonth() + 1).padStart(2, "0")}-${String(data.getUTCDate()).padStart(2, "0")}`;
  }

  const HORARIO_VALIDO = /^([01]\d|2[0-3]):([0-5]\d)$/;

  function ocorrenciaConcluida(ocorrencia) {
    return Boolean(ocorrencia) &&
      (ocorrencia.concluido === true || ocorrencia.concluido === "true");
  }

  // `opcoes.incluirEncerradas`: além das futuras, devolve as ocorrências da semana
  // atual que já começaram (ou terminaram) e ainda não foram concluídas, para que o
  // monitor dono possa concluí-las. Sem a opção, o comportamento é o de sempre.
  // A ocorrência salva sobrepõe hora_inicio, duracao, capacidade, tag, local e
  // descricao da regra semanal; `inicio_regra` guarda o início original da regra.
  function proximasOcorrencias(monitorias, ocorrencias, agora = new Date(), opcoes = {}) {
    if (!Array.isArray(monitorias) || !Array.isArray(ocorrencias)) {
      throw new Error("Monitorias e ocorrências devem ser listas.");
    }
    const incluirEncerradas = Boolean(opcoes && opcoes.incluirEncerradas);

    const inicioSemana = new Date(agora);
    inicioSemana.setHours(0, 0, 0, 0);
    inicioSemana.setDate(inicioSemana.getDate() - ((inicioSemana.getDay() + 6) % 7));
    const limite = new Date(inicioSemana);
    limite.setDate(limite.getDate() + 14);
    const resultado = [];

    for (const monitoria of monitorias) {
      const diaSemana = Number(monitoria.dia_semana);
      const horario = HORARIO_VALIDO.exec(monitoria.hora_inicio || "");
      if (!Number.isInteger(diaSemana) || diaSemana < 1 || diaSemana > 5 || !horario) {
        throw new Error(`Horário semanal inválido para a monitoria ${monitoria.id}.`);
      }

      for (let semana = 0; semana < 2; semana += 1) {
        const inicioRegra = new Date(inicioSemana);
        inicioRegra.setDate(inicioRegra.getDate() + diaSemana - 1 + semana * 7);
        inicioRegra.setHours(Number(horario[1]), Number(horario[2]), 0, 0);
        if (inicioRegra >= limite) continue;

        const dia = diaDesdeInicio(inicioRegra);
        const data = dataDoDia(dia);
        const correspondentes = ocorrencias.filter(
          (item) =>
            String(item.id_monitoria) === String(monitoria.id) &&
            item.dia_desde_inicio === dia,
        );
        if (correspondentes.length > 1) {
          throw new Error(`Ocorrências duplicadas para a monitoria ${monitoria.id} em ${data}.`);
        }
        const ocorrencia = correspondentes[0];

        const horarioSalvo = HORARIO_VALIDO.exec(ocorrencia?.hora_inicio || "");
        const inicio = new Date(inicioRegra);
        if (horarioSalvo) inicio.setHours(Number(horarioSalvo[1]), Number(horarioSalvo[2]), 0, 0);

        if (inicio < agora) {
          const pendenteDaSemana =
            incluirEncerradas && semana === 0 && !ocorrenciaConcluida(ocorrencia);
          if (!pendenteDaSemana) continue;
        }

        const duracaoSalva = Number(ocorrencia?.duracao);
        resultado.push({
          ...monitoria,
          id_monitoria: monitoria.id,
          data,
          dia_desde_inicio: dia,
          dataHora: inicio,
          inicio_regra: inicioRegra,
          hora_inicio: horarioSalvo ? ocorrencia.hora_inicio : monitoria.hora_inicio,
          duracao:
            Number.isFinite(duracaoSalva) && duracaoSalva > 0 ? duracaoSalva : monitoria.duracao,
          capacidade: ocorrencia?.capacidade ?? monitoria.capacidade,
          tag: ocorrencia && ocorrencia.tag !== undefined ? ocorrencia.tag : monitoria.tag,
          local: ocorrencia?.local ?? monitoria.local,
          descricao: ocorrencia?.descricao ?? monitoria.descricao,
          inscritos: ocorrencia ? ocorrencia.inscritos : 0,
          concluido: ocorrencia ? ocorrencia.concluido : false,
          concluido_em: ocorrencia?.concluido_em ?? null,
          id_ocorrencia: ocorrencia?.id ?? null,
        });
      }
    }
    return resultado.sort((a, b) => a.dataHora - b.dataHora);
  }

  const Monitorias = { diaDesdeInicio, dataDoDia, proximasOcorrencias };
  if (typeof module !== "undefined" && module.exports) module.exports = Monitorias;
  else root.Monitorias = Monitorias;
})(typeof globalThis !== "undefined" ? globalThis : this);
