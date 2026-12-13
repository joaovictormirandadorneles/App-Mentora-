(function (root) {
  // Regras puras de dúvidas e respostas. As duas entidades dependem apenas uma
  // da outra (respostas.id_duvida -> duvidas.id) e nunca de mensagens.
  const LIMITE_TITULO = 30;

  function textoLimpo(valor) {
    return typeof valor === "string" ? valor.trim() : "";
  }

  function idInteiroValido(valor) {
    const id = Number(valor);
    return valor !== null && valor !== "" && Number.isInteger(id) && id >= 0;
  }

  function idPresente(valor) {
    return valor !== null && valor !== undefined && String(valor).trim() !== "";
  }

  function mesmoId(a, b) {
    return idPresente(a) && idPresente(b) && String(a) === String(b);
  }

  function dataHoraIso(agora) {
    const data = agora instanceof Date ? agora : new Date(agora);
    if (Number.isNaN(data.getTime())) throw new Error("Data e hora inválidas.");
    return data.toISOString();
  }

  function errosTitulo(titulo) {
    const limpo = textoLimpo(titulo);
    if (!limpo) return ["Informe o título da dúvida."];
    if (limpo.length > LIMITE_TITULO) {
      return [`O título deve ter até ${LIMITE_TITULO} caracteres.`];
    }
    return [];
  }

  function validarDuvida(dados, { exigirContexto = true } = {}) {
    const erros = [];
    if (!dados || typeof dados !== "object") return ["Dados da dúvida ausentes."];
    if (exigirContexto) {
      if (!idPresente(dados.id_chat)) erros.push("Informe o chat da dúvida.");
      if (!idInteiroValido(dados.id_autor)) erros.push("Informe o autor da dúvida.");
    }
    erros.push(...errosTitulo(dados.titulo));
    if (!textoLimpo(dados.texto)) erros.push("Informe o texto da dúvida.");
    return erros;
  }

  function exigirValido(erros) {
    if (erros.length) throw new Error(erros.join(" "));
  }

  function montarDuvida(dados, agora = new Date()) {
    exigirValido(validarDuvida(dados));
    return {
      id_chat: dados.id_chat,
      id_autor: Number(dados.id_autor),
      titulo: textoLimpo(dados.titulo),
      texto: textoLimpo(dados.texto),
      data_hora: dataHoraIso(agora),
    };
  }

  function montarEdicaoDuvida(dados) {
    exigirValido(validarDuvida(dados, { exigirContexto: false }));
    return { titulo: textoLimpo(dados.titulo), texto: textoLimpo(dados.texto) };
  }

  function validarResposta(dados, duvidas) {
    const erros = [];
    if (!dados || typeof dados !== "object") return ["Dados da resposta ausentes."];
    if (!Array.isArray(duvidas)) return ["Lista de dúvidas inválida."];
    if (!idPresente(dados.id_duvida)) {
      erros.push("Informe a dúvida respondida.");
    } else if (!duvidas.some((duvida) => mesmoId(duvida.id, dados.id_duvida))) {
      erros.push("A dúvida respondida não existe.");
    }
    if (!idInteiroValido(dados.id_autor)) erros.push("Informe o autor da resposta.");
    if (!textoLimpo(dados.texto_resposta)) erros.push("Informe o texto da resposta.");
    return erros;
  }

  function montarResposta(dados, duvidas, agora = new Date()) {
    exigirValido(validarResposta(dados, duvidas));
    return {
      id_duvida: dados.id_duvida,
      id_autor: Number(dados.id_autor),
      texto_resposta: textoLimpo(dados.texto_resposta),
      referencia_url: null,
      referencia_titulo: null,
      data_hora: dataHoraIso(agora),
    };
  }

  function montarEdicaoResposta(dados) {
    const texto = textoLimpo(dados?.texto_resposta);
    if (!texto) throw new Error("Informe o texto da resposta.");
    return { texto_resposta: texto };
  }

  function referenciaValida(item) {
    return !!(
      item &&
      item.referencia_url &&
      item.referencia_titulo &&
      /^https?:\/\//i.test(item.referencia_url)
    );
  }

  // URL e título são gravados juntos ou removidos juntos.
  function montarReferencia(dados) {
    const url = textoLimpo(dados?.referencia_url);
    const titulo = textoLimpo(dados?.referencia_titulo);
    if (!url && !titulo) return { referencia_url: null, referencia_titulo: null };
    if (!url || !titulo || !/^https?:\/\//i.test(url)) {
      throw new Error("Informe URL http/https e título juntos.");
    }
    return { referencia_url: url, referencia_titulo: titulo };
  }

  function duvidasDoChat(duvidas, idChat) {
    return (Array.isArray(duvidas) ? duvidas : []).filter((duvida) =>
      mesmoId(duvida.id_chat, idChat),
    );
  }

  function respostasDaDuvida(respostas, idDuvida) {
    return (Array.isArray(respostas) ? respostas : []).filter((resposta) =>
      mesmoId(resposta.id_duvida, idDuvida),
    );
  }

  // "Respondida" é sempre derivada: existe ao menos uma resposta da dúvida.
  function estaRespondida(duvida, respostas) {
    return respostasDaDuvida(respostas, duvida?.id).length > 0;
  }

  function ordenarPorData(a, b) {
    const dataA = Date.parse(a.data_hora);
    const dataB = Date.parse(b.data_hora);
    const invalidaA = Number.isNaN(dataA);
    const invalidaB = Number.isNaN(dataB);
    if (invalidaA || invalidaB) {
      if (invalidaA !== invalidaB) return invalidaA ? -1 : 1;
      return Number(a.id) - Number(b.id);
    }
    return dataA - dataB || Number(a.id) - Number(b.id);
  }

  function resumirDuvidas(duvidas, respostas, idChat) {
    return duvidasDoChat(duvidas, idChat)
      .map((duvida) => {
        const dasRespostas = respostasDaDuvida(respostas, duvida.id).sort(ordenarPorData);
        return {
          ...duvida,
          respostas: dasRespostas,
          respondida: dasRespostas.length > 0,
        };
      })
      .sort(ordenarPorData);
  }

  const Duvidas = {
    LIMITE_TITULO,
    validarDuvida,
    validarResposta,
    montarDuvida,
    montarEdicaoDuvida,
    montarResposta,
    montarEdicaoResposta,
    montarReferencia,
    referenciaValida,
    duvidasDoChat,
    respostasDaDuvida,
    estaRespondida,
    resumirDuvidas,
  };
  if (typeof module !== "undefined" && module.exports) module.exports = Duvidas;
  else root.Duvidas = Duvidas;
})(typeof globalThis !== "undefined" ? globalThis : this);
