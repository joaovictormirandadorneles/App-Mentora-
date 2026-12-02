/*
 * Edição e conclusão de monitorias (módulo compartilhado: home, disciplina e chat).
 *
 * Parte 1 – regras puras (testáveis em Node, exportadas por module.exports):
 *   quem edita, janela de edição, conclusão, validação, payloads de ocorrência,
 *   notificação global e comunicado.
 * Parte 2 – interface (window.MonitoriaEdicao): botões Editar/Concluir, modal de
 *   edição e persistência na API. Depende de monitorias.js e notificacoes.js.
 *
 * A edição vale para UMA ocorrência (a data exibida): grava/atualiza o registro em
 * `ocorrencias_monitorias`; a regra semanal em `monitorias` nunca muda.
 */
(function (root) {
  "use strict";

  /* ------------------------------------------------------------------ */
  /* Regras de negócio (ajuste aqui para mudar as janelas)               */
  /* ------------------------------------------------------------------ */
  const CARGO_MONITOR = "mon";
  // Aulão: permitido enquanto faltarem pelo menos 5 dias (120 h) para o início.
  const ANTECEDENCIA_AULAO_DIAS = 5;
  const ANTECEDENCIA_AULAO_HORAS = ANTECEDENCIA_AULAO_DIAS * 24;
  // Demais tags (e sem tag): no dia da monitoria ou no dia civil anterior.
  const ANTECEDENCIA_OUTRAS_DIAS_CIVIS = 1;
  const DURACAO_MIN = 1;
  const DURACAO_MAX = 4;
  const CAPACIDADE_MAX = 500;
  const DESCRICAO_MAX = 300;
  const TITULO_COMUNICADO_MAX = 80;
  const MENSAGEM_COMUNICADO_MAX = 500;
  const MS_HORA = 60 * 60 * 1000;
  const MS_DIA = 24 * MS_HORA;
  const HORARIO = /^([01]\d|2[0-3]):([0-5]\d)$/;

  // Valores no mesmo formato já gravado em `monitorias` (sem acento).
  const TAGS_MONITORIA = [
    { valor: "aulao", rotulo: "Aulão" },
    { valor: "revisao", rotulo: "Revisão" },
    { valor: "resolucao_lista", rotulo: "Resolução de lista" },
  ];

  function dependencia(nome, caminho) {
    if (root[nome]) return root[nome];
    if (typeof require === "function") return require(caminho);
    throw new Error(`Módulo ${nome} não carregado.`);
  }

  /* ------------------------------------------------------------------ */
  /* Utilitários                                                         */
  /* ------------------------------------------------------------------ */
  function mesmoId(a, b) {
    return a != null && b != null && String(a) === String(b);
  }

  function dois(n) {
    return String(n).padStart(2, "0");
  }

  // Compara tags ignorando acento e caixa ("aulao" == "aulão"); vazio vira null.
  function normalizarTag(tag) {
    if (tag == null) return null;
    const texto = String(tag)
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .trim()
      .toLowerCase();
    return texto || null;
  }

  function ehAulao(tag) {
    return normalizarTag(tag) === "aulao";
  }

  function rotuloTag(tag) {
    const normal = normalizarTag(tag);
    if (!normal) return "Sem tag";
    const conhecida = TAGS_MONITORIA.find((item) => normalizarTag(item.valor) === normal);
    if (conhecida) return conhecida.rotulo;
    const texto = String(tag).trim();
    return texto.charAt(0).toUpperCase() + texto.slice(1);
  }

  function dataLocal(data, hora) {
    const [ano, mes, dia] = String(data).split("-").map(Number);
    const [h, m] = String(hora).split(":").map(Number);
    return new Date(ano, mes - 1, dia, h, m, 0, 0);
  }

  function diaCivil(data) {
    return Math.round(Date.UTC(data.getFullYear(), data.getMonth(), data.getDate()) / MS_DIA);
  }

  function formatarData(data) {
    const [ano, mes, dia] = String(data).split("-");
    return `${dia}/${mes}/${ano}`;
  }

  function formatarDataHoraCurta(data) {
    return `${dois(data.getDate())}/${dois(data.getMonth() + 1)} ${dois(data.getHours())}:${dois(data.getMinutes())}`;
  }

  function formatarMinutos(total) {
    return `${dois(Math.floor(total / 60))}:${dois(total % 60)}`;
  }

  function intervalo(horaInicio, duracao) {
    const partes = HORARIO.exec(horaInicio || "");
    if (!partes || !Number.isFinite(Number(duracao))) return horaInicio || "";
    const inicio = Number(partes[1]) * 60 + Number(partes[2]);
    return `${horaInicio}–${formatarMinutos(inicio + Number(duracao) * 60)}`;
  }

  function idMonitoria(item) {
    return item.id_monitoria ?? item.id;
  }

  // Início efetivo (com eventual edição da ocorrência).
  function inicioEfetivo(item) {
    return item.dataHora instanceof Date ? item.dataHora : dataLocal(item.data, item.hora_inicio);
  }

  // Início definido pela regra semanal: base da antecedência da janela de edição.
  function inicioDaRegra(item) {
    if (item.inicio_regra instanceof Date) return item.inicio_regra;
    return dataLocal(item.data, item.hora_inicio_regra || item.hora_inicio);
  }

  function fimDaOcorrencia(item) {
    return new Date(inicioEfetivo(item).getTime() + Number(item.duracao) * MS_HORA);
  }

  function estaConcluida(item) {
    return item.concluido === true || item.concluido === "true";
  }

  function formatarLocal(local, locais) {
    if (!local) return "Local a combinar";
    const campus = (locais || [])
      .map((registro) => registro.campus)
      .find((registro) => mesmoId(registro?.id_campus, local.id_campus));
    const predio = campus?.predios?.find((registro) => mesmoId(registro.id_predio, local.id_predio));
    return (
      [
        predio?.nome_predio || (local.id_predio != null ? `Prédio ${local.id_predio}` : ""),
        local.andar != null ? `${local.andar}º andar` : "",
        local.sala != null ? `Sala ${local.sala}` : "",
      ]
        .filter(Boolean)
        .join(", ") || "Local a combinar"
    );
  }

  /* ------------------------------------------------------------------ */
  /* Permissões, janela de edição e conclusão                            */
  /* ------------------------------------------------------------------ */
  // Só o monitor (cargo 'mon') dono da monitoria edita.
  function podeEditar(usuario, item) {
    return Boolean(
      usuario && item && usuario.cargo === CARGO_MONITOR && mesmoId(item.id_monitor, usuario.id),
    );
  }

  function avaliarJanela(item, agora, tag) {
    if (agora >= inicioEfetivo(item)) {
      return { permitida: false, motivo: "A monitoria já começou." };
    }
    const inicioRegra = inicioDaRegra(item);
    if (ehAulao(tag)) {
      const limite = new Date(inicioRegra.getTime() - ANTECEDENCIA_AULAO_HORAS * MS_HORA);
      if (agora > limite) {
        return {
          permitida: false,
          motivo: `Aulão só pode ser alterado até ${ANTECEDENCIA_AULAO_DIAS} dias antes (limite: ${formatarDataHoraCurta(limite)}).`,
        };
      }
      return { permitida: true, motivo: "" };
    }
    if (diaCivil(inicioRegra) - diaCivil(agora) > ANTECEDENCIA_OUTRAS_DIAS_CIVIS) {
      return {
        permitida: false,
        motivo: "Esta monitoria só pode ser alterada no dia ou no dia anterior.",
      };
    }
    return { permitida: true, motivo: "" };
  }

  // Janela da tag atual; se `tagNova` mudar a tag, vale também a janela da nova
  // (a mais restritiva prevalece).
  function janelaEdicao(item, agora = new Date(), tagNova) {
    if (estaConcluida(item)) {
      return { permitida: false, motivo: "Monitoria concluída não pode ser editada." };
    }
    const atual = avaliarJanela(item, agora, item.tag);
    if (!atual.permitida) return atual;
    if (tagNova !== undefined && normalizarTag(tagNova) !== normalizarTag(item.tag)) {
      const nova = avaliarJanela(item, agora, tagNova);
      if (!nova.permitida) {
        return {
          permitida: false,
          motivo: `Não é possível mudar a tag para ${rotuloTag(tagNova)}: ${nova.motivo}`,
        };
      }
    }
    return { permitida: true, motivo: "" };
  }

  function podeConcluir(item, agora = new Date()) {
    if (estaConcluida(item)) return { permitida: false, motivo: "Monitoria já concluída." };
    const fim = fimDaOcorrencia(item);
    if (agora < fim) {
      const partes = HORARIO.exec(item.hora_inicio || "");
      const minutos = partes
        ? Number(partes[1]) * 60 + Number(partes[2]) + Number(item.duracao) * 60
        : null;
      const hora = minutos === null ? `${dois(fim.getHours())}:${dois(fim.getMinutes())}` : formatarMinutos(minutos);
      return { permitida: false, motivo: `Disponível após ${hora}` };
    }
    return { permitida: true, motivo: "" };
  }

  /* ------------------------------------------------------------------ */
  /* Validação da edição                                                 */
  /* ------------------------------------------------------------------ */
  function inteiro(valor) {
    if (valor === "" || valor == null) return NaN;
    const numero = Number(valor);
    return Number.isInteger(numero) ? numero : NaN;
  }

  function validarLocal(local, locais, erros) {
    const campus = (locais || [])
      .map((registro) => registro.campus)
      .find((registro) => mesmoId(registro?.id_campus, local?.id_campus));
    if (!campus) {
      erros.push("Selecione um campus válido.");
      return null;
    }
    const predio = (campus.predios || []).find((registro) => mesmoId(registro.id_predio, local.id_predio));
    if (!predio) {
      erros.push("Selecione um prédio válido para o campus.");
      return null;
    }
    const andar = inteiro(local.andar);
    if (!Number.isInteger(andar) || andar < 1 || andar > Number(predio.max_andares)) {
      erros.push(`O andar deve estar entre 1 e ${predio.max_andares}.`);
      return null;
    }
    const sala = inteiro(local.sala);
    const numeroNoAndar = sala % 100;
    if (
      !Number.isInteger(sala) ||
      Math.floor(sala / 100) !== andar ||
      numeroNoAndar < 1 ||
      numeroNoAndar > Number(predio.max_sala)
    ) {
      erros.push(
        `A sala deve ser do andar ${andar}, de ${andar * 100 + 1} a ${andar * 100 + Number(predio.max_sala)}.`,
      );
      return null;
    }
    return {
      id_campus: campus.id_campus,
      id_predio: predio.id_predio,
      andar,
      sala,
    };
  }

  function tagCanonica(tag, item) {
    const normal = normalizarTag(tag);
    if (!normal) return { ok: true, valor: null };
    const conhecida = TAGS_MONITORIA.find((registro) => normalizarTag(registro.valor) === normal);
    if (conhecida) return { ok: true, valor: conhecida.valor };
    // Tag já gravada (ex.: eventos/tags antigos) é preservada como está.
    if (normal === normalizarTag(item.tag)) return { ok: true, valor: item.tag };
    return { ok: false, valor: null };
  }

  function validarEdicao(item, valores, locais, agora = new Date()) {
    const erros = [];
    const dados = {};

    const horario = HORARIO.exec(valores.hora_inicio || "");
    if (!horario) erros.push("Informe um horário de início válido (HH:MM).");
    const duracao = inteiro(valores.duracao);
    if (!Number.isInteger(duracao) || duracao < DURACAO_MIN || duracao > DURACAO_MAX) {
      erros.push(`A duração deve ser de ${DURACAO_MIN} a ${DURACAO_MAX} horas.`);
    }
    if (horario && Number.isInteger(duracao)) {
      const fim = Number(horario[1]) * 60 + Number(horario[2]) + duracao * 60;
      if (fim > 24 * 60) erros.push("A monitoria deve terminar até a meia-noite.");
      else if (dataLocal(item.data, valores.hora_inicio) <= agora) {
        erros.push("O novo horário de início já passou.");
      }
    }
    dados.hora_inicio = valores.hora_inicio;
    dados.duracao = duracao;

    const capacidade = inteiro(valores.capacidade);
    const inscritos = Number(item.inscritos) || 0;
    if (!Number.isInteger(capacidade) || capacidade < 1 || capacidade > CAPACIDADE_MAX) {
      erros.push(`A capacidade deve ser de 1 a ${CAPACIDADE_MAX} vagas.`);
    } else if (capacidade < inscritos) {
      erros.push(`A capacidade não pode ser menor que os ${inscritos} inscritos.`);
    }
    dados.capacidade = capacidade;

    const tag = tagCanonica(valores.tag, item);
    if (!tag.ok) erros.push("Selecione uma tag válida.");
    dados.tag = tag.valor;

    const descricao = String(valores.descricao ?? "").trim();
    if (descricao.length > DESCRICAO_MAX) {
      erros.push(`A descrição pode ter até ${DESCRICAO_MAX} caracteres.`);
    }
    dados.descricao = descricao;

    dados.local = validarLocal(valores.local || {}, locais, erros);

    const janela = janelaEdicao(item, agora, tag.ok ? tag.valor : undefined);
    if (!janela.permitida) erros.push(janela.motivo);

    return { valido: erros.length === 0, erros, dados };
  }

  function mesmoLocal(a, b) {
    return (
      mesmoId(a?.id_campus, b?.id_campus) &&
      mesmoId(a?.id_predio, b?.id_predio) &&
      mesmoId(a?.andar, b?.andar) &&
      mesmoId(a?.sala, b?.sala)
    );
  }

  // Compara a ocorrência atual com os dados validados. Cada item: { campo, rotulo, anterior, novo }.
  function calcularAlteracoes(item, dados, locais) {
    const alteracoes = [];
    if (dados.hora_inicio !== item.hora_inicio || Number(dados.duracao) !== Number(item.duracao)) {
      alteracoes.push({
        campo: "horario",
        rotulo: "Horário",
        anterior: intervalo(item.hora_inicio, item.duracao),
        novo: intervalo(dados.hora_inicio, dados.duracao),
      });
    }
    if (!mesmoLocal(dados.local, item.local)) {
      alteracoes.push({
        campo: "local",
        rotulo: "Local",
        anterior: formatarLocal(item.local, locais),
        novo: formatarLocal(dados.local, locais),
      });
    }
    if (normalizarTag(dados.tag) !== normalizarTag(item.tag)) {
      alteracoes.push({
        campo: "tag",
        rotulo: "Tag",
        anterior: rotuloTag(item.tag),
        novo: rotuloTag(dados.tag),
      });
    }
    if (Number(dados.capacidade) !== Number(item.capacidade)) {
      alteracoes.push({
        campo: "capacidade",
        rotulo: "Capacidade",
        anterior: String(item.capacidade ?? "—"),
        novo: String(dados.capacidade),
      });
    }
    if ((dados.descricao || "") !== (item.descricao || "")) {
      alteracoes.push({
        campo: "descricao",
        rotulo: "Descrição",
        anterior: item.descricao || "",
        novo: dados.descricao || "",
      });
    }
    return alteracoes;
  }

  // Notificar por padrão quando mudar local, horário ou tag.
  function deveNotificarPorPadrao(alteracoes) {
    return alteracoes.some((a) => ["local", "horario", "tag"].includes(a.campo));
  }

  /* ------------------------------------------------------------------ */
  /* Payloads de persistência                                            */
  /* ------------------------------------------------------------------ */
  function localizarOcorrencia(existentes, item) {
    const lista = (existentes || []).filter(
      (registro) =>
        mesmoId(registro.id_monitoria, idMonitoria(item)) &&
        registro.dia_desde_inicio === item.dia_desde_inicio,
    );
    if (lista.length > 1) {
      throw new Error("Há ocorrências duplicadas para esta monitoria e data.");
    }
    return lista[0] || null;
  }

  function retratoBase(item) {
    return {
      id_monitoria: idMonitoria(item),
      id_monitor: item.id_monitor,
      id_disciplina: item.id_disciplina,
      dia_desde_inicio: item.dia_desde_inicio,
      hora_inicio: item.hora_inicio,
      duracao: item.duracao,
      capacidade: item.capacidade,
      inscritos: Number(item.inscritos) || 0,
      concluido: false,
      concluido_em: null,
      horas_concluidas: 0,
      tag: item.tag ?? null,
      local: item.local,
    };
  }

  // Upsert da ocorrência editada: PATCH se já existe (id_monitoria + dia), senão POST.
  function payloadOcorrencia(item, dados, existentes) {
    const existente = localizarOcorrencia(existentes, item);
    const campos = {
      hora_inicio: dados.hora_inicio,
      duracao: dados.duracao,
      capacidade: dados.capacidade,
      tag: dados.tag,
      local: dados.local,
      descricao: dados.descricao,
    };
    if (existente) {
      return {
        metodo: "PATCH",
        caminho: `/ocorrencias_monitorias/${encodeURIComponent(existente.id)}`,
        corpo: campos,
      };
    }
    return {
      metodo: "POST",
      caminho: "/ocorrencias_monitorias",
      corpo: { ...retratoBase(item), ...campos },
    };
  }

  // Conclusão: só após o fim da ocorrência; mantém o retrato (inclui edições).
  function payloadConclusao(item, existentes, agora = new Date()) {
    const permissao = podeConcluir(item, agora);
    if (!permissao.permitida) throw new Error(permissao.motivo);
    const existente = localizarOcorrencia(existentes, item);
    const conclusao = {
      concluido: true,
      concluido_em: agora.toISOString(),
      horas_concluidas: Number(item.duracao),
    };
    if (existente) {
      return {
        metodo: "PATCH",
        caminho: `/ocorrencias_monitorias/${encodeURIComponent(existente.id)}`,
        corpo: conclusao,
      };
    }
    return {
      metodo: "POST",
      caminho: "/ocorrencias_monitorias",
      corpo: { ...retratoBase(item), ...conclusao },
    };
  }

  function nomeCurtoDisciplina(disciplina, item) {
    return disciplina?.alias || disciplina?.nome || `disciplina ${item.id_disciplina}`;
  }

  function comunicadoPadrao(item, dados, disciplina, locais) {
    const alias = nomeCurtoDisciplina(disciplina, item);
    return {
      titulo: `Aulão de ${alias}`,
      mensagem:
        `Aulão de ${disciplina?.nome || alias} em ${formatarData(item.data)}, ` +
        `${intervalo(dados.hora_inicio, dados.duracao)}. Local: ${formatarLocal(dados.local, locais)}.`,
    };
  }

  function validarComunicado(comunicado) {
    const erros = [];
    const titulo = String(comunicado?.titulo ?? "").trim();
    const mensagem = String(comunicado?.mensagem ?? "").trim();
    if (!titulo) erros.push("Informe o título do comunicado.");
    else if (titulo.length > TITULO_COMUNICADO_MAX) {
      erros.push(`O título do comunicado pode ter até ${TITULO_COMUNICADO_MAX} caracteres.`);
    }
    if (!mensagem) erros.push("Informe a mensagem do comunicado.");
    else if (mensagem.length > MENSAGEM_COMUNICADO_MAX) {
      erros.push(`A mensagem do comunicado pode ter até ${MENSAGEM_COMUNICADO_MAX} caracteres.`);
    }
    return { valido: erros.length === 0, erros, titulo, mensagem };
  }

  // Evento da página da disciplina (mesmo formato de disciplina.js). `id` fica a cargo da API.
  function payloadComunicado(item, dados, comunicado, usuario) {
    const validacao = validarComunicado(comunicado);
    if (!validacao.valido) throw new Error(validacao.erros.join(" "));
    return {
      id_autor: usuario.id,
      id_disciplina: item.id_disciplina,
      titulo: validacao.titulo,
      mensagem: validacao.mensagem,
      data_hora: dataLocal(item.data, dados.hora_inicio).toISOString(),
      tag: "comunicado",
    };
  }

  function resumoAlteracoes(alteracoes) {
    return alteracoes
      .filter((a) => a.campo !== "descricao")
      .map((a) =>
        a.campo === "tag" || a.campo === "capacidade" || a.campo === "horario" || a.campo === "local"
          ? `${a.rotulo}: ${a.anterior} → ${a.novo}`
          : `${a.rotulo}: ${a.novo}`,
      )
      .concat(alteracoes.some((a) => a.campo === "descricao") ? ["Descrição atualizada"] : []);
  }

  // Notificação global (inscritos da disciplina). Com `comunicado`, usa o título e a
  // mensagem do comunicado e acrescenta o resumo das alterações (uma só notificação).
  function payloadNotificacao(item, dados, alteracoes, contexto) {
    const { usuario, disciplina, agora = new Date(), comunicado } = contexto;
    const alias = nomeCurtoDisciplina(disciplina, item);
    const resumo = resumoAlteracoes(alteracoes);
    let titulo = `Monitoria de ${alias} atualizada`;
    let mensagem = `Monitoria de ${alias} em ${formatarData(item.data)} foi atualizada.`;
    if (resumo.length) mensagem += ` ${resumo.join("; ")}.`;
    if (comunicado) {
      titulo = comunicado.titulo;
      mensagem = resumo.length ? `${comunicado.mensagem} (${resumo.join("; ")})` : comunicado.mensagem;
    }
    return {
      id_autor: usuario.id,
      id_destinatario: null,
      id_disciplina: Number(item.id_disciplina),
      id_chat: null,
      id_mensagem: null,
      qtd_subNot: 0,
      titulo,
      mensagem,
      data_hora: dataLocal(item.data, dados.hora_inicio).toISOString(),
      envio: agora.toISOString(),
      tags: ["global", "monitoria"],
      status: "Nao Lida",
      link: `disciplina.html?id=${item.id_disciplina}`,
    };
  }

  function validarPayloadNotificacao(notificacao) {
    return dependencia("Notificacoes", "./notificacoes.js").validarNotificacao(notificacao);
  }

  /* ------------------------------------------------------------------ */
  /* Listagem: ocorrências da semana, com encerradas só para o dono      */
  /* ------------------------------------------------------------------ */
  // Para o monitor dono inclui também as já iniciadas e ainda não concluídas.
  function listarOcorrencias(monitorias, ocorrencias, usuario, agora = new Date()) {
    const { proximasOcorrencias } = dependencia("Monitorias", "./monitorias.js");
    const proprias = monitorias.filter((monitoria) => podeEditar(usuario, { id_monitor: monitoria.id_monitor }));
    const demais = monitorias.filter((monitoria) => !proprias.includes(monitoria));
    return [
      ...proximasOcorrencias(proprias, ocorrencias, agora, { incluirEncerradas: true }),
      ...proximasOcorrencias(demais, ocorrencias, agora),
    ].sort((a, b) => a.dataHora - b.dataHora);
  }

  const regras = {
    ANTECEDENCIA_AULAO_DIAS,
    ANTECEDENCIA_AULAO_HORAS,
    ANTECEDENCIA_OUTRAS_DIAS_CIVIS,
    DURACAO_MIN,
    DURACAO_MAX,
    TAGS_MONITORIA,
    normalizarTag,
    ehAulao,
    rotuloTag,
    formatarLocal,
    formatarData,
    intervalo,
    inicioEfetivo,
    inicioDaRegra,
    fimDaOcorrencia,
    podeEditar,
    janelaEdicao,
    podeConcluir,
    validarEdicao,
    calcularAlteracoes,
    deveNotificarPorPadrao,
    localizarOcorrencia,
    payloadOcorrencia,
    payloadConclusao,
    comunicadoPadrao,
    validarComunicado,
    payloadComunicado,
    payloadNotificacao,
    validarPayloadNotificacao,
    listarOcorrencias,
  };

  /* ------------------------------------------------------------------ */
  /* Interface                                                           */
  /* ------------------------------------------------------------------ */
  const API_BASE =
    typeof window !== "undefined" && window.location && window.location.port === "3000"
      ? ""
      : "https://mentora-a3zu.onrender.com";

  async function api(caminho, opcoes) {
    const resposta = await fetch(API_BASE + caminho, opcoes);
    if (!resposta.ok) throw new Error(`Falha em ${caminho} (${resposta.status}).`);
    return resposta.json();
  }

  function enviarJson(caminho, metodo, corpo) {
    return api(caminho, {
      method: metodo,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(corpo),
    });
  }

  // Usuário da sessão, atualizado pela API (o cargo salvo no navegador pode estar velho).
  async function obterUsuarioAtual() {
    let sessao = null;
    try {
      sessao = JSON.parse(localStorage.getItem("usuarioCorrente") || "null");
    } catch (erro) {
      console.error("Não foi possível ler o usuário da sessão:", erro);
    }
    if (!sessao || sessao.id == null) return null;
    try {
      return await api(`/usuarios/${encodeURIComponent(sessao.id)}`);
    } catch (erro) {
      console.error("Usando o usuário salvo na sessão:", erro);
      return sessao;
    }
  }

  function el(nome, propriedades = {}, filhos = []) {
    const elemento = document.createElement(nome);
    for (const [chave, valor] of Object.entries(propriedades)) {
      if (valor === undefined || valor === null || valor === false) continue;
      if (chave === "classe") elemento.className = valor;
      else if (chave === "texto") elemento.textContent = valor;
      else if (chave in elemento && chave !== "list") elemento[chave] = valor;
      else elemento.setAttribute(chave, valor);
    }
    for (const filho of [].concat(filhos)) {
      if (filho != null) elemento.append(filho);
    }
    return elemento;
  }

  let contador = 0;
  function novoId(prefixo) {
    contador += 1;
    return `${prefixo}-${contador}`;
  }

  function campo(rotulo, controle, ajuda) {
    const id = novoId("me-campo");
    controle.id = id;
    return el("div", { classe: "monitoria-edicao__campo" }, [
      el("label", { for: id, texto: rotulo }),
      controle,
      ajuda ? el("small", { texto: ajuda }) : null,
    ]);
  }

  function selecao(opcoes, valorAtual) {
    const select = el("select");
    for (const opcao of opcoes) {
      select.append(el("option", { value: String(opcao.valor), texto: opcao.rotulo }));
    }
    select.value = String(valorAtual ?? "");
    return select;
  }

  function criarDialogo(titulo, sobretitulo) {
    const idTitulo = novoId("me-titulo");
    const dialogo = el("dialog", { classe: "monitoria-edicao-dialog", "aria-labelledby": idTitulo });
    const fechar = el("button", {
      classe: "monitoria-edicao__fechar",
      type: "button",
      "aria-label": "Fechar",
      innerHTML: "&times;",
    });
    fechar.addEventListener("click", () => dialogo.close());
    const cabecalho = el("div", { classe: "monitoria-edicao__cabecalho" }, [
      el("div", {}, [
        el("p", { classe: "monitoria-edicao__sobretitulo", texto: sobretitulo }),
        el("h2", { id: idTitulo, classe: "monitoria-edicao__titulo", texto: titulo }),
      ]),
      fechar,
    ]);
    const corpo = el("div", { classe: "monitoria-edicao__corpo" }, [cabecalho]);
    dialogo.append(corpo);
    dialogo.addEventListener("close", () => dialogo.remove());
    dialogo.addEventListener("click", (evento) => {
      if (evento.target === dialogo) dialogo.close();
    });
    document.body.append(dialogo);
    return { dialogo, corpo };
  }

  async function carregarContexto(contexto) {
    const [locais, disciplina] = await Promise.all([
      contexto.locais && contexto.locais.length ? contexto.locais : api("/locais"),
      contexto.disciplina ||
        (contexto.item ? api(`/disciplinas/${encodeURIComponent(contexto.item.id_disciplina)}`) : null),
    ]);
    return { locais, disciplina };
  }

  async function atualizarTela(contexto) {
    if (typeof contexto.aoAtualizar !== "function") return;
    try {
      await contexto.aoAtualizar();
    } catch (erro) {
      console.error("Não foi possível atualizar a tela:", erro);
    }
  }

  function mensagemStatus(area, texto, erro) {
    area.textContent = texto;
    area.setAttribute("role", erro ? "alert" : "status");
    area.classList.toggle("monitoria-edicao__status--erro", Boolean(erro));
  }

  async function abrirEdicao(item, contexto) {
    const { dialogo, corpo } = criarDialogo(
      `Editar monitoria – ${formatarData(item.data)}`,
      "Edição de data e configuração de notificações",
    );
    const status = el("p", { classe: "monitoria-edicao__status", role: "status" });
    status.textContent = "Carregando…";
    corpo.append(status);
    if (!dialogo.open) dialogo.showModal();

    let locais;
    let disciplina;
    try {
      ({ locais, disciplina } = await carregarContexto({ ...contexto, item }));
    } catch (erro) {
      console.error("Não foi possível carregar a edição:", erro);
      mensagemStatus(status, "Não foi possível carregar os dados da edição. Tente novamente.", true);
      return;
    }
    status.remove();

    const agoraAbertura = new Date();
    const janela = janelaEdicao(item, agoraAbertura);
    if (!janela.permitida) {
      corpo.append(el("p", { classe: "monitoria-edicao__status monitoria-edicao__status--erro", role: "alert", texto: janela.motivo }));
      return;
    }

    const form = el("form", { classe: "monitoria-edicao__form", noValidate: true });
    const nomeDisciplina = disciplina?.nome || disciplina?.alias || `Disciplina ${item.id_disciplina}`;
    form.append(
      el("p", {
        classe: "monitoria-edicao__contexto",
        texto: `${nomeDisciplina} · ${formatarData(item.data)} (a edição vale só para esta data; o horário semanal não muda).`,
      }),
    );

    // --- Data e descrição ---
    const descricao = el("textarea", { rows: 3, maxLength: DESCRICAO_MAX, value: item.descricao || "" });
    const tagsOpcoes = [{ valor: "", rotulo: "Sem tag" }, ...TAGS_MONITORIA];
    if (item.tag && !TAGS_MONITORIA.some((t) => normalizarTag(t.valor) === normalizarTag(item.tag))) {
      tagsOpcoes.push({ valor: item.tag, rotulo: rotuloTag(item.tag) });
    }
    const tagAtual = tagCanonica(item.tag, item).valor ?? "";
    const tag = selecao(tagsOpcoes, tagAtual);
    form.append(
      el("fieldset", { classe: "monitoria-edicao__grupo" }, [
        el("legend", { texto: "Data e descrição" }),
        campo("Descrição da aula", descricao, `Até ${DESCRICAO_MAX} caracteres. Opcional.`),
        campo("Tag", tag),
      ]),
    );

    // --- Horário e local ---
    // Hora e minuto separados (como no wireframe): independem do formato 12/24 h do navegador.
    const [horaAtual, minutoAtual] = item.hora_inicio.split(":").map(Number);
    const hora = el("input", { type: "number", min: 0, max: 23, step: 1, value: horaAtual, inputMode: "numeric" });
    const minuto = el("input", { type: "number", min: 0, max: 59, step: 1, value: minutoAtual, inputMode: "numeric" });
    const duracao = selecao(
      Array.from({ length: DURACAO_MAX - DURACAO_MIN + 1 }, (_, i) => ({
        valor: DURACAO_MIN + i,
        rotulo: `${DURACAO_MIN + i} h`,
      })),
      item.duracao,
    );
    const capacidade = el("input", { type: "number", min: 1, max: CAPACIDADE_MAX, step: 1, value: item.capacidade });
    const campus = el("select");
    const predio = el("select");
    const andar = el("select");
    const sala = el("select");

    const campi = locais.map((r) => r.campus).filter(Boolean);
    for (const c of campi) {
      campus.append(el("option", { value: c.id_campus, texto: c.nome_campus || `Campus ${c.id_campus}` }));
    }
    const predioDe = () => {
      const c = campi.find((x) => mesmoId(x.id_campus, campus.value));
      return (c?.predios || []).find((x) => mesmoId(x.id_predio, predio.value));
    };
    const preencherPredios = (valor) => {
      const c = campi.find((x) => mesmoId(x.id_campus, campus.value));
      predio.replaceChildren(
        ...(c?.predios || []).map((p) => el("option", { value: p.id_predio, texto: p.nome_predio || `Prédio ${p.id_predio}` })),
      );
      if (valor != null) predio.value = String(valor);
    };
    const preencherAndares = (valor) => {
      const max = Number(predioDe()?.max_andares) || 0;
      andar.replaceChildren(
        ...Array.from({ length: max }, (_, i) => el("option", { value: i + 1, texto: `${i + 1}º andar` })),
      );
      if (valor != null && Number(valor) >= 1 && Number(valor) <= max) andar.value = String(valor);
    };
    const preencherSalas = (valor) => {
      const max = Number(predioDe()?.max_sala) || 0;
      const base = Number(andar.value) * 100;
      sala.replaceChildren(
        ...Array.from({ length: max }, (_, i) => el("option", { value: base + i + 1, texto: `Sala ${base + i + 1}` })),
      );
      if (valor != null && [...sala.options].some((o) => o.value === String(valor))) sala.value = String(valor);
    };
    campus.value = String(item.local?.id_campus ?? campi[0]?.id_campus ?? "");
    preencherPredios(item.local?.id_predio);
    preencherAndares(item.local?.andar);
    preencherSalas(item.local?.sala);
    campus.addEventListener("change", () => {
      preencherPredios();
      preencherAndares();
      preencherSalas();
    });
    predio.addEventListener("change", () => {
      preencherAndares();
      preencherSalas();
    });
    andar.addEventListener("change", () => preencherSalas());

    form.append(
      el("fieldset", { classe: "monitoria-edicao__grupo" }, [
        el("legend", { texto: "Horário e local" }),
        el("div", { classe: "monitoria-edicao__linha" }, [
          campo("Hora", hora),
          campo("Min", minuto),
          campo("Duração", duracao),
          campo("Vagas", capacidade),
        ]),
        campo("Campus", campus),
        campo("Prédio", predio),
        el("div", { classe: "monitoria-edicao__linha" }, [campo("Andar", andar), campo("Sala", sala)]),
      ]),
    );

    // --- Comunicado (só aulão) ---
    const comunicadoMarcado = el("input", { type: "checkbox" });
    const comunicadoTitulo = el("input", { type: "text", maxLength: TITULO_COMUNICADO_MAX });
    const comunicadoMensagem = el("textarea", { rows: 3, maxLength: MENSAGEM_COMUNICADO_MAX });
    const camposComunicado = el("div", { classe: "monitoria-edicao__comunicado-campos", hidden: true }, [
      campo("Título do comunicado", comunicadoTitulo),
      campo("Mensagem", comunicadoMensagem),
    ]);
    const secaoComunicado = el("fieldset", { classe: "monitoria-edicao__grupo", hidden: true }, [
      el("legend", { texto: "Comunicado do aulão" }),
      el("label", { classe: "monitoria-edicao__opcao" }, [comunicadoMarcado, " Criar comunicado na página da disciplina"]),
      camposComunicado,
    ]);
    form.append(secaoComunicado);

    // --- Notificação ---
    const notificar = el("input", { type: "checkbox" });
    let notificarManual = false;
    notificar.addEventListener("change", () => {
      notificarManual = true;
    });
    form.append(
      el("fieldset", { classe: "monitoria-edicao__grupo" }, [
        el("legend", { texto: "Configuração de notificação" }),
        el("label", { classe: "monitoria-edicao__opcao" }, [notificar, " Notificar inscritos agora"]),
        el("small", {
          texto:
            "Marcado por padrão ao mudar local, horário ou tag. O agendamento de notificações para depois ainda não está disponível.",
        }),
      ]),
    );

    const erro = el("p", { classe: "monitoria-edicao__status monitoria-edicao__status--erro", role: "alert" });
    const cancelar = el("button", { classe: "monitoria-edicao__botao monitoria-edicao__botao--secundario", type: "button", texto: "Cancelar" });
    cancelar.addEventListener("click", () => dialogo.close());
    const salvar = el("button", { classe: "monitoria-edicao__botao", type: "submit", texto: "Salvar alterações" });
    form.append(erro, el("div", { classe: "monitoria-edicao__rodape" }, [cancelar, salvar]));
    corpo.append(form);

    const lerValores = () => ({
      descricao: descricao.value,
      hora_inicio:
        hora.value !== "" && minuto.value !== "" ? `${dois(hora.value)}:${dois(minuto.value)}` : "",
      duracao: duracao.value,
      capacidade: capacidade.value,
      tag: tag.value,
      local: {
        id_campus: campus.value,
        id_predio: predio.value,
        andar: andar.value,
        sala: sala.value,
      },
    });

    let tituloComunicadoEditado = false;
    function sincronizar() {
      const valores = lerValores();
      const aulao = ehAulao(valores.tag);
      secaoComunicado.hidden = !aulao;
      camposComunicado.hidden = !(aulao && comunicadoMarcado.checked);
      const verificacao = validarEdicao(item, valores, locais, new Date());
      if (verificacao.valido && !notificarManual) {
        notificar.checked = deveNotificarPorPadrao(calcularAlteracoes(item, verificacao.dados, locais));
      }
      if (aulao && !tituloComunicadoEditado && verificacao.valido) {
        const padrao = comunicadoPadrao(item, verificacao.dados, disciplina, locais);
        comunicadoTitulo.value = padrao.titulo;
        comunicadoMensagem.value = padrao.mensagem;
      }
    }
    comunicadoTitulo.addEventListener("input", () => {
      tituloComunicadoEditado = true;
    });
    comunicadoMensagem.addEventListener("input", () => {
      tituloComunicadoEditado = true;
    });
    form.addEventListener("input", sincronizar);
    form.addEventListener("change", sincronizar);
    sincronizar();

    form.addEventListener("submit", async (evento) => {
      evento.preventDefault();
      erro.textContent = "";
      const agora = new Date();
      const valores = lerValores();
      const verificacao = validarEdicao(item, valores, locais, agora);
      const usarComunicado = ehAulao(valores.tag) && comunicadoMarcado.checked;
      const comunicado = usarComunicado
        ? { titulo: comunicadoTitulo.value, mensagem: comunicadoMensagem.value }
        : null;
      const erros = [...verificacao.erros];
      if (usarComunicado) erros.push(...validarComunicado(comunicado).erros);
      if (erros.length) {
        mensagemStatus(erro, erros.join(" "), true);
        return;
      }
      const alteracoes = calcularAlteracoes(item, verificacao.dados, locais);
      if (!alteracoes.length && !usarComunicado && !notificar.checked) {
        mensagemStatus(erro, "Nenhuma alteração para salvar.", true);
        return;
      }

      salvar.disabled = true;
      cancelar.disabled = true;
      const avisos = [];
      try {
        if (alteracoes.length) {
          const existentes = await api(
            `/ocorrencias_monitorias?id_monitoria=${encodeURIComponent(idMonitoria(item))}&dia_desde_inicio=${item.dia_desde_inicio}`,
          );
          const envio = payloadOcorrencia(item, verificacao.dados, existentes);
          await enviarJson(envio.caminho, envio.metodo, envio.corpo);
        }
      } catch (falha) {
        console.error("Erro ao salvar a ocorrência:", falha);
        mensagemStatus(erro, "Não foi possível salvar a monitoria. Nada foi alterado; tente novamente.", true);
        salvar.disabled = false;
        cancelar.disabled = false;
        return;
      }

      let comunicadoSalvo = null;
      if (usarComunicado) {
        try {
          const evento = payloadComunicado(item, verificacao.dados, comunicado, contexto.usuario);
          await enviarJson("/eventos", "POST", evento);
          comunicadoSalvo = validarComunicado(comunicado);
        } catch (falha) {
          console.error("Erro ao criar o comunicado:", falha);
          avisos.push("A monitoria foi salva, mas o comunicado não pôde ser criado.");
        }
      }
      if (notificar.checked || comunicadoSalvo) {
        try {
          const notificacao = payloadNotificacao(item, verificacao.dados, alteracoes, {
            usuario: contexto.usuario,
            disciplina,
            agora,
            comunicado: comunicadoSalvo,
          });
          const validacao = validarPayloadNotificacao(notificacao);
          if (!validacao.valida) throw new Error(validacao.erros.join(" "));
          await enviarJson("/notificacoes", "POST", notificacao);
        } catch (falha) {
          console.error("Erro ao notificar os inscritos:", falha);
          avisos.push("A monitoria foi salva, mas não foi possível notificar os inscritos.");
        }
      }

      await atualizarTela(contexto);
      if (avisos.length) {
        mensagemStatus(erro, avisos.join(" "), true);
        cancelar.disabled = false;
        cancelar.textContent = "Fechar";
        return;
      }
      dialogo.close();
    });
  }

  function abrirConclusao(item, contexto) {
    const { dialogo, corpo } = criarDialogo("Concluir monitoria", "Conclusão");
    corpo.append(
      el("p", {
        classe: "monitoria-edicao__contexto",
        texto:
          `Confirma a conclusão da monitoria de ${formatarData(item.data)}, ${intervalo(item.hora_inicio, item.duracao)}? ` +
          `Serão registradas ${item.duracao} h e ela não poderá mais ser editada.`,
      }),
    );
    const erro = el("p", { classe: "monitoria-edicao__status monitoria-edicao__status--erro", role: "alert" });
    const cancelar = el("button", { classe: "monitoria-edicao__botao monitoria-edicao__botao--secundario", type: "button", texto: "Cancelar" });
    cancelar.addEventListener("click", () => dialogo.close());
    const confirmar = el("button", { classe: "monitoria-edicao__botao", type: "button", texto: "Concluir monitoria" });
    confirmar.addEventListener("click", async () => {
      erro.textContent = "";
      confirmar.disabled = true;
      try {
        const existentes = await api(
          `/ocorrencias_monitorias?id_monitoria=${encodeURIComponent(idMonitoria(item))}&dia_desde_inicio=${item.dia_desde_inicio}`,
        );
        const envio = payloadConclusao(item, existentes, new Date());
        await enviarJson(envio.caminho, envio.metodo, envio.corpo);
      } catch (falha) {
        console.error("Erro ao concluir a monitoria:", falha);
        mensagemStatus(erro, falha.message || "Não foi possível concluir a monitoria.", true);
        confirmar.disabled = false;
        return;
      }
      await atualizarTela(contexto);
      dialogo.close();
    });
    corpo.append(erro, el("div", { classe: "monitoria-edicao__rodape" }, [cancelar, confirmar]));
    dialogo.showModal();
  }

  // Botões Editar/Concluir (só para o monitor dono). Retorna null para os demais.
  // contexto: { usuario, locais?, disciplina?, aoAtualizar?, agora? }
  function criarAcoes(item, contexto) {
    if (!podeEditar(contexto.usuario, item) || estaConcluida(item)) return null;
    const agora = contexto.agora || new Date();
    const edicao = janelaEdicao(item, agora);
    const conclusao = podeConcluir(item, agora);

    const editar = el("button", {
      classe: "monitoria-edicao__botao",
      type: "button",
      texto: "Editar monitoria",
      disabled: !edicao.permitida,
      title: edicao.permitida ? "" : edicao.motivo,
    });
    const concluir = el("button", {
      classe: "monitoria-edicao__botao monitoria-edicao__botao--secundario",
      type: "button",
      texto: "Concluir monitoria",
      disabled: !conclusao.permitida,
      title: conclusao.permitida ? "" : conclusao.motivo,
    });
    editar.addEventListener("click", () => abrirEdicao(item, contexto));
    concluir.addEventListener("click", () => abrirConclusao(item, contexto));

    const idEditar = novoId("me-dica");
    const idConcluir = novoId("me-dica");
    if (!edicao.permitida) editar.setAttribute("aria-describedby", idEditar);
    if (!conclusao.permitida) concluir.setAttribute("aria-describedby", idConcluir);

    return el("div", { classe: "monitoria-edicao__acoes" }, [
      el("div", { classe: "monitoria-edicao__acao" }, [
        editar,
        edicao.permitida ? null : el("small", { id: idEditar, classe: "monitoria-edicao__dica", texto: edicao.motivo }),
      ]),
      el("div", { classe: "monitoria-edicao__acao" }, [
        concluir,
        conclusao.permitida ? null : el("small", { id: idConcluir, classe: "monitoria-edicao__dica", texto: conclusao.motivo }),
      ]),
    ]);
  }

  // Tag e descrição da ocorrência, para exibir em qualquer tela.
  function criarDetalhes(item) {
    const tem = normalizarTag(item.tag) || (item.descricao && String(item.descricao).trim());
    if (!tem) return null;
    return el("div", { classe: "monitoria-edicao__detalhes" }, [
      normalizarTag(item.tag)
        ? el("span", {
            classe: `monitoria-edicao__tag${ehAulao(item.tag) ? " monitoria-edicao__tag--aulao" : ""}`,
            texto: rotuloTag(item.tag),
          })
        : null,
      item.descricao && String(item.descricao).trim()
        ? el("span", { classe: "monitoria-edicao__descricao", texto: item.descricao })
        : null,
    ]);
  }

  const interfaceEdicao = { obterUsuarioAtual, criarAcoes, criarDetalhes, abrirEdicao, abrirConclusao };

  const MonitoriaEdicao = { ...regras, ...interfaceEdicao };
  if (typeof module !== "undefined" && module.exports) module.exports = regras;
  else root.MonitoriaEdicao = MonitoriaEdicao;
})(typeof globalThis !== "undefined" ? globalThis : this);
