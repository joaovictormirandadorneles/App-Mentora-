/*
 * Seletor de data (calendário) e horário (relógio analógico).
 *
 * - Funções puras (grade do mês, ângulo <-> hora/minuto, formatação/parse)
 *   exportadas via module.exports (testes em Node) e em window.SeletorDataHora.
 * - Parte de DOM: SeletorDataHora.iniciar() transforma todo
 *   [data-seletor-data-hora] (que contenha um <input type="hidden">) em dois
 *   botões que abrem um calendário e um relógio. O valor do input hidden é
 *   sempre uma string local 'YYYY-MM-DDTHH:mm' (ou "" se incompleto).
 *
 * Convenção: meses de 1 a 12; ângulos em graus, 0° = topo, sentido horário.
 */
(function (root) {
  "use strict";

  const MESES = [
    "janeiro", "fevereiro", "março", "abril", "maio", "junho",
    "julho", "agosto", "setembro", "outubro", "novembro", "dezembro",
  ];
  const DIAS_SEMANA = [
    "domingo", "segunda-feira", "terça-feira", "quarta-feira",
    "quinta-feira", "sexta-feira", "sábado",
  ];
  const DIAS_ABREVIADOS = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"];
  const PASSO_MINUTO = 5;
  const MS_DIA = 24 * 60 * 60 * 1000;

  /* ===================== Lógica pura ===================== */

  function doisDigitos(n) {
    return String(n).padStart(2, "0");
  }

  function ehInteiro(n, min, max) {
    return Number.isInteger(n) && n >= min && n <= max;
  }

  function validarMes(ano, mes) {
    if (!ehInteiro(ano, 1000, 9999) || !ehInteiro(mes, 1, 12)) {
      throw new RangeError("Ano ou mês inválido.");
    }
  }

  function diasNoMes(ano, mes) {
    validarMes(ano, mes);
    return new Date(Date.UTC(ano, mes, 0)).getUTCDate();
  }

  // 0 = domingo ... 6 = sábado
  function diaDaSemana(ano, mes, dia) {
    return new Date(Date.UTC(ano, mes - 1, dia)).getUTCDay();
  }

  function dataIso(ano, mes, dia) {
    return String(ano).padStart(4, "0") + "-" + doisDigitos(mes) + "-" + doisDigitos(dia);
  }

  // Soma n dias a { ano, mes, dia } (aritmética UTC, sem efeito de fuso/horário de verão).
  function somarDias(data, n) {
    const d = new Date(Date.UTC(data.ano, data.mes - 1, data.dia) + n * MS_DIA);
    return { ano: d.getUTCFullYear(), mes: d.getUTCMonth() + 1, dia: d.getUTCDate() };
  }

  function mesAdjacente(ano, mes, delta) {
    validarMes(ano, mes);
    const indice = ano * 12 + (mes - 1) + delta;
    return { ano: Math.floor(indice / 12), mes: (((indice % 12) + 12) % 12) + 1 };
  }

  // Grade 6 semanas x 7 dias (domingo primeiro). Células fora do mês têm doMes=false.
  function montarGradeMes(ano, mes) {
    validarMes(ano, mes);
    const primeiro = diaDaSemana(ano, mes, 1);
    const inicio = Date.UTC(ano, mes - 1, 1 - primeiro);
    const semanas = [];
    for (let s = 0; s < 6; s++) {
      const semana = [];
      for (let d = 0; d < 7; d++) {
        const dt = new Date(inicio + (s * 7 + d) * MS_DIA);
        const a = dt.getUTCFullYear();
        const m = dt.getUTCMonth() + 1;
        const dia = dt.getUTCDate();
        semana.push({ ano: a, mes: m, dia, iso: dataIso(a, m, dia), doMes: a === ano && m === mes });
      }
      semanas.push(semana);
    }
    return semanas;
  }

  function normalizarAngulo(angulo) {
    if (typeof angulo !== "number" || !Number.isFinite(angulo)) {
      throw new TypeError("Ângulo inválido.");
    }
    return ((angulo % 360) + 360) % 360;
  }

  // Ângulo (0° no topo, horário) -> hora 1..12
  function anguloParaHora12(angulo) {
    const hora = Math.round(normalizarAngulo(angulo) / 30) % 12;
    return hora === 0 ? 12 : hora;
  }

  // Ângulo -> minuto 0..59 arredondado para o passo (60 vira 0)
  function anguloParaMinuto(angulo, passo = PASSO_MINUTO) {
    if (!ehInteiro(passo, 1, 30)) throw new RangeError("Passo de minutos inválido.");
    return (Math.round(normalizarAngulo(angulo) / 6 / passo) * passo) % 60;
  }

  function horaParaAngulo(hora12) {
    if (!ehInteiro(hora12, 1, 12)) throw new RangeError("Hora (12h) inválida.");
    return (hora12 % 12) * 30;
  }

  function minutoParaAngulo(minuto) {
    if (!ehInteiro(minuto, 0, 59)) throw new RangeError("Minuto inválido.");
    return minuto * 6;
  }

  // 12 AM = 0, 12 PM = 12
  function hora12Para24(hora12, pm) {
    if (!ehInteiro(hora12, 1, 12)) throw new RangeError("Hora (12h) inválida.");
    return (hora12 % 12) + (pm ? 12 : 0);
  }

  function hora24Para12(hora24) {
    if (!ehInteiro(hora24, 0, 23)) throw new RangeError("Hora (24h) inválida.");
    return { hora12: hora24 % 12 || 12, pm: hora24 >= 12 };
  }

  function anguloParaHora24(angulo, pm) {
    return hora12Para24(anguloParaHora12(angulo), pm);
  }

  // Vetor a partir do centro (dx para a direita, dy para baixo) -> ângulo 0..360 (0° = topo)
  function pontoParaAngulo(dx, dy) {
    if (!Number.isFinite(dx) || !Number.isFinite(dy)) throw new TypeError("Ponto inválido.");
    return normalizarAngulo((Math.atan2(dx, -dy) * 180) / Math.PI);
  }

  function dataValida(ano, mes, dia) {
    return ehInteiro(ano, 1000, 9999) && ehInteiro(mes, 1, 12) &&
      ehInteiro(dia, 1, diasNoMes(ano, mes));
  }

  // { ano, mes, dia, hora, minuto } -> 'YYYY-MM-DDTHH:mm' (lança erro se inválido)
  function formatarDataHora(partes) {
    const p = partes || {};
    if (!dataValida(p.ano, p.mes, p.dia) || !ehInteiro(p.hora, 0, 23) || !ehInteiro(p.minuto, 0, 59)) {
      throw new RangeError("Data/hora inválida.");
    }
    return dataIso(p.ano, p.mes, p.dia) + "T" + doisDigitos(p.hora) + ":" + doisDigitos(p.minuto);
  }

  // 'YYYY-MM-DDTHH:mm' (segundos opcionais são ignorados) -> partes, ou null se inválido
  function parseDataHora(texto) {
    if (typeof texto !== "string") return null;
    const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::\d{2}(?:\.\d+)?)?$/.exec(texto.trim());
    if (!m) return null;
    const partes = {
      ano: Number(m[1]), mes: Number(m[2]), dia: Number(m[3]),
      hora: Number(m[4]), minuto: Number(m[5]),
    };
    if (!dataValida(partes.ano, partes.mes, partes.dia)) return null;
    if (!ehInteiro(partes.hora, 0, 23) || !ehInteiro(partes.minuto, 0, 59)) return null;
    return partes;
  }

  function dateParaPartes(data) {
    if (!(data instanceof Date) || Number.isNaN(data.getTime())) return null;
    return {
      ano: data.getFullYear(), mes: data.getMonth() + 1, dia: data.getDate(),
      hora: data.getHours(), minuto: data.getMinutes(),
    };
  }

  function formatarDataBr(partes) {
    return doisDigitos(partes.dia) + "/" + doisDigitos(partes.mes) + "/" + String(partes.ano).padStart(4, "0");
  }

  function formatarHora(hora, minuto) {
    return doisDigitos(hora) + ":" + doisDigitos(minuto);
  }

  const logica = {
    MESES, DIAS_SEMANA, DIAS_ABREVIADOS, PASSO_MINUTO,
    diasNoMes, diaDaSemana, somarDias, mesAdjacente, montarGradeMes,
    anguloParaHora12, anguloParaMinuto, horaParaAngulo, minutoParaAngulo,
    hora12Para24, hora24Para12, anguloParaHora24, pontoParaAngulo,
    formatarDataHora, parseDataHora, dateParaPartes, formatarDataBr, formatarHora,
  };

  /* ===================== DOM ===================== */

  const NS_SVG = "http://www.w3.org/2000/svg";
  const controladores = typeof WeakMap !== "undefined" ? new WeakMap() : null;

  function el(tag, classe, texto) {
    const e = document.createElement(tag);
    if (classe) e.className = classe;
    if (texto !== undefined) e.textContent = texto;
    return e;
  }

  function botao(classe, texto, rotulo) {
    const b = el("button", classe, texto);
    b.type = "button";
    if (rotulo) b.setAttribute("aria-label", rotulo);
    return b;
  }

  function svgEl(tag, atributos, classe) {
    const e = document.createElementNS(NS_SVG, tag);
    Object.keys(atributos || {}).forEach((k) => e.setAttribute(k, atributos[k]));
    if (classe) e.setAttribute("class", classe);
    return e;
  }

  function capitalizar(texto) {
    return texto.charAt(0).toUpperCase() + texto.slice(1);
  }

  function hojePartes() {
    const d = new Date();
    return { ano: d.getFullYear(), mes: d.getMonth() + 1, dia: d.getDate() };
  }

  function criarDialogo(classe, rotulo) {
    const dialogo = el("dialog", "sdh-dialog " + classe);
    dialogo.setAttribute("aria-label", rotulo);
    const corpo = el("div", "sdh-dialog__corpo");
    dialogo.appendChild(corpo);
    // clique no backdrop (alvo = o próprio <dialog>) fecha sem aplicar
    dialogo.addEventListener("click", (e) => {
      if (e.target === dialogo) dialogo.close();
    });
    // Esc fecha só este diálogo (sem aplicar) e não propaga para o formulário por trás
    dialogo.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        dialogo.close();
      }
    });
    document.body.appendChild(dialogo);
    return { dialogo, corpo };
  }

  /* ---------- Calendário ---------- */

  function criarCalendario() {
    const { dialogo, corpo } = criarDialogo("sdh-dialog--calendario", "Escolher o dia");

    const cabecalho = el("div", "sdh-cal__cabecalho");
    const anterior = botao("sdh-cal__nav", "", "Mês anterior");
    anterior.innerHTML = '<i class="fa-solid fa-chevron-left" aria-hidden="true"></i>';
    const proximo = botao("sdh-cal__nav", "", "Próximo mês");
    proximo.innerHTML = '<i class="fa-solid fa-chevron-right" aria-hidden="true"></i>';
    const titulo = el("div", "sdh-cal__titulo");
    titulo.setAttribute("aria-live", "polite");
    cabecalho.append(anterior, titulo, proximo);

    const dias = el("div", "sdh-cal__grade");
    dias.setAttribute("role", "group");

    const rodape = el("div", "sdh-dialog__acoes");
    const hoje = botao("btn btn-sm btn-outline-secondary px-3 me-auto", "Hoje");
    const cancelar = botao("btn btn-sm btn-outline-secondary px-3", "Cancelar");
    const ok = botao("btn btn-sm btn-primary px-3", "OK");
    rodape.append(hoje, cancelar, ok);

    corpo.append(cabecalho, dias, rodape);

    let visivel = hojePartes();
    let selecionado = null;
    let foco = null;
    let aoConfirmar = null;

    function render(focar) {
      titulo.textContent = capitalizar(MESES[visivel.mes - 1]) + " de " + visivel.ano;
      dias.setAttribute("aria-label", MESES[visivel.mes - 1] + " de " + visivel.ano);
      dias.replaceChildren();
      DIAS_ABREVIADOS.forEach((nome, i) => {
        const cab = el("div", "sdh-cal__dia-semana", nome);
        cab.setAttribute("aria-hidden", "true");
        cab.title = DIAS_SEMANA[i];
        dias.appendChild(cab);
      });
      const h = hojePartes();
      const hojeIso = dataIso(h.ano, h.mes, h.dia);
      const selIso = selecionado ? dataIso(selecionado.ano, selecionado.mes, selecionado.dia) : null;
      const focoIso = dataIso(foco.ano, foco.mes, foco.dia);
      let alvo = null;

      montarGradeMes(visivel.ano, visivel.mes).forEach((semana) => {
        semana.forEach((c) => {
          const b = botao("sdh-cal__dia", String(c.dia));
          b.dataset.iso = c.iso;
          let rotulo = c.dia + " de " + MESES[c.mes - 1] + " de " + c.ano;
          if (c.iso === hojeIso) {
            rotulo += ", hoje";
            b.classList.add("sdh-cal__dia--hoje");
            b.setAttribute("aria-current", "date");
          }
          b.setAttribute("aria-label", rotulo);
          if (!c.doMes) b.classList.add("sdh-cal__dia--fora");
          const marcado = c.iso === selIso;
          if (marcado) b.classList.add("sdh-cal__dia--selecionado");
          b.setAttribute("aria-pressed", marcado ? "true" : "false");
          b.tabIndex = c.iso === focoIso ? 0 : -1;
          if (c.iso === focoIso) alvo = b;
          b.addEventListener("click", () => {
            selecionado = { ano: c.ano, mes: c.mes, dia: c.dia };
            foco = { ...selecionado };
            visivel = { ano: c.ano, mes: c.mes };
            render(true);
          });
          dias.appendChild(b);
        });
      });
      ok.disabled = !selecionado;
      if (focar && alvo) alvo.focus();
    }

    function irPara(data, focar) {
      foco = data;
      visivel = { ano: data.ano, mes: data.mes };
      render(focar);
    }

    function navegarMes(delta) {
      const m = mesAdjacente(visivel.ano, visivel.mes, delta);
      const dia = Math.min(foco.dia, diasNoMes(m.ano, m.mes));
      irPara({ ano: m.ano, mes: m.mes, dia }, false);
    }

    anterior.addEventListener("click", () => navegarMes(-1));
    proximo.addEventListener("click", () => navegarMes(1));

    dias.addEventListener("keydown", (e) => {
      const passos = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };
      if (e.key in passos) {
        e.preventDefault();
        irPara(somarDias(foco, passos[e.key]), true);
      } else if (e.key === "PageUp" || e.key === "PageDown") {
        e.preventDefault();
        const m = mesAdjacente(foco.ano, foco.mes, e.key === "PageUp" ? -1 : 1);
        irPara({ ano: m.ano, mes: m.mes, dia: Math.min(foco.dia, diasNoMes(m.ano, m.mes)) }, true);
      }
    });

    hoje.addEventListener("click", () => {
      const h = hojePartes();
      selecionado = { ...h };
      irPara(h, true);
    });
    cancelar.addEventListener("click", () => dialogo.close());
    ok.addEventListener("click", () => {
      if (selecionado && aoConfirmar) aoConfirmar({ ...selecionado });
      dialogo.close();
    });

    return {
      abrir(atual, confirmar) {
        aoConfirmar = confirmar;
        selecionado = atual ? { ano: atual.ano, mes: atual.mes, dia: atual.dia } : null;
        const base = selecionado || hojePartes();
        foco = { ...base };
        visivel = { ano: base.ano, mes: base.mes };
        render(false);
        dialogo.showModal();
        const alvo = dias.querySelector('[tabindex="0"]');
        if (alvo) alvo.focus();
      },
    };
  }

  /* ---------- Relógio ---------- */

  const RAIO_NUMEROS = 92;
  const RAIO_PONTEIRO = 18;

  function posicaoNoRelogio(angulo, raio) {
    const rad = (angulo * Math.PI) / 180;
    return { x: raio * Math.sin(rad), y: -raio * Math.cos(rad) };
  }

  function criarRelogio() {
    const { dialogo, corpo } = criarDialogo("sdh-dialog--relogio", "Escolher o horário");

    const visor = el("div", "sdh-rel__visor");
    const btnHora = botao("sdh-rel__parte", "12");
    const separador = el("span", "sdh-rel__separador", ":");
    separador.setAttribute("aria-hidden", "true");
    const btnMinuto = botao("sdh-rel__parte", "00");
    const periodo = el("div", "sdh-rel__periodo");
    periodo.setAttribute("role", "group");
    periodo.setAttribute("aria-label", "Período do dia");
    const btnAm = botao("sdh-rel__ampm", "AM");
    const btnPm = botao("sdh-rel__ampm", "PM");
    periodo.append(btnAm, btnPm);
    visor.append(btnHora, separador, btnMinuto, periodo);

    const face = svgEl("svg", { viewBox: "-120 -120 240 240", focusable: "false" }, "sdh-rel__face");
    face.setAttribute("tabindex", "0");
    face.setAttribute("role", "slider");
    face.setAttribute("aria-orientation", "horizontal");
    face.appendChild(svgEl("circle", { r: 118 }, "sdh-rel__fundo"));
    const ponteiro = svgEl("line", { x1: 0, y1: 0, x2: 0, y2: 0 }, "sdh-rel__ponteiro");
    const pontaPonteiro = svgEl("circle", { r: RAIO_PONTEIRO }, "sdh-rel__ponta");
    const pontoPonta = svgEl("circle", { r: 3 }, "sdh-rel__ponto");
    const grupoNumeros = svgEl("g");
    face.append(ponteiro, pontaPonteiro, pontoPonta, svgEl("circle", { r: 4 }, "sdh-rel__centro"), grupoNumeros);

    const dica = el("p", "sdh-rel__dica");
    const rodape = el("div", "sdh-dialog__acoes");
    const cancelar = botao("btn btn-sm btn-outline-secondary px-3", "Cancelar");
    const ok = botao("btn btn-sm btn-primary px-3", "OK");
    rodape.append(cancelar, ok);

    corpo.append(visor, face, dica, rodape);

    let hora12 = 12;
    let minuto = 0;
    let pm = false;
    let modo = "hora";
    let arrastando = false;
    let aoConfirmar = null;

    function renderizar() {
      btnHora.textContent = doisDigitos(hora12);
      btnMinuto.textContent = doisDigitos(minuto);
      [[btnHora, "hora"], [btnMinuto, "minuto"]].forEach(([b, m]) => {
        b.classList.toggle("sdh-rel__parte--ativa", modo === m);
        b.setAttribute("aria-pressed", modo === m ? "true" : "false");
        b.setAttribute("aria-label", (m === "hora" ? "Hora: " : "Minuto: ") + doisDigitos(m === "hora" ? hora12 : minuto));
      });
      btnAm.classList.toggle("sdh-rel__ampm--ativo", !pm);
      btnPm.classList.toggle("sdh-rel__ampm--ativo", pm);
      btnAm.setAttribute("aria-pressed", pm ? "false" : "true");
      btnPm.setAttribute("aria-pressed", pm ? "true" : "false");

      const ehHora = modo === "hora";
      const angulo = ehHora ? horaParaAngulo(hora12) : minutoParaAngulo(minuto);
      const p = posicaoNoRelogio(angulo, RAIO_NUMEROS);
      ponteiro.setAttribute("x2", p.x.toFixed(2));
      ponteiro.setAttribute("y2", p.y.toFixed(2));
      pontaPonteiro.setAttribute("cx", p.x.toFixed(2));
      pontaPonteiro.setAttribute("cy", p.y.toFixed(2));
      pontoPonta.setAttribute("cx", p.x.toFixed(2));
      pontoPonta.setAttribute("cy", p.y.toFixed(2));
      pontoPonta.style.display = !ehHora && minuto % PASSO_MINUTO !== 0 ? "" : "none";

      grupoNumeros.replaceChildren();
      const valores = ehHora
        ? Array.from({ length: 12 }, (_, i) => i + 1)
        : Array.from({ length: 12 }, (_, i) => i * PASSO_MINUTO);
      valores.forEach((v) => {
        const pos = posicaoNoRelogio(ehHora ? horaParaAngulo(v) : minutoParaAngulo(v), RAIO_NUMEROS);
        const t = svgEl("text", { x: pos.x.toFixed(2), y: pos.y.toFixed(2) }, "sdh-rel__numero");
        t.textContent = ehHora ? String(v) : doisDigitos(v);
        if (v === (ehHora ? hora12 : minuto)) t.setAttribute("class", "sdh-rel__numero sdh-rel__numero--ativo");
        grupoNumeros.appendChild(t);
      });

      face.setAttribute("aria-label", ehHora ? "Selecionar hora" : "Selecionar minuto");
      face.setAttribute("aria-valuemin", ehHora ? "1" : "0");
      face.setAttribute("aria-valuemax", ehHora ? "12" : "59");
      face.setAttribute("aria-valuenow", String(ehHora ? hora12 : minuto));
      face.setAttribute(
        "aria-valuetext",
        ehHora ? hora12 + (hora12 === 1 ? " hora " : " horas ") + (pm ? "PM" : "AM") : minuto + (minuto === 1 ? " minuto" : " minutos"),
      );
      dica.textContent = ehHora
        ? "Escolha a hora (setas ajustam, Enter avança para os minutos)"
        : "Escolha os minutos (setas ajustam de 5 em 5, Enter confirma)";
    }

    function definirModo(novo) {
      modo = novo;
      renderizar();
    }

    function atualizarPorPonto(e) {
      const r = face.getBoundingClientRect();
      const angulo = pontoParaAngulo(e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height / 2));
      if (modo === "hora") hora12 = anguloParaHora12(angulo);
      else minuto = anguloParaMinuto(angulo, PASSO_MINUTO);
      renderizar();
    }

    face.addEventListener("pointerdown", (e) => {
      if (e.button !== undefined && e.button > 0) return;
      e.preventDefault();
      arrastando = true;
      if (face.setPointerCapture) {
        try { face.setPointerCapture(e.pointerId); } catch (_) { /* ignora */ }
      }
      face.focus({ preventScroll: true });
      atualizarPorPonto(e);
    });
    face.addEventListener("pointermove", (e) => {
      if (arrastando) atualizarPorPonto(e);
    });
    function soltar(e) {
      if (!arrastando) return;
      arrastando = false;
      if (face.releasePointerCapture) {
        try { face.releasePointerCapture(e.pointerId); } catch (_) { /* ignora */ }
      }
      if (e.type === "pointerup" && modo === "hora") definirModo("minuto");
    }
    face.addEventListener("pointerup", soltar);
    face.addEventListener("pointercancel", soltar);

    face.addEventListener("keydown", (e) => {
      const sobe = e.key === "ArrowUp" || e.key === "ArrowRight";
      const desce = e.key === "ArrowDown" || e.key === "ArrowLeft";
      if (sobe || desce) {
        e.preventDefault();
        if (modo === "hora") {
          hora12 = ((hora12 - 1 + (sobe ? 1 : -1) + 12) % 12) + 1;
        } else if (sobe) {
          minuto = (Math.floor(minuto / PASSO_MINUTO) * PASSO_MINUTO + PASSO_MINUTO) % 60;
        } else {
          minuto = (Math.ceil(minuto / PASSO_MINUTO) * PASSO_MINUTO - PASSO_MINUTO + 60) % 60;
        }
        renderizar();
      } else if (e.key === "Home" || e.key === "End") {
        e.preventDefault();
        if (modo === "hora") hora12 = e.key === "Home" ? 1 : 12;
        else minuto = e.key === "Home" ? 0 : 55;
        renderizar();
      } else if (e.key === "Enter") {
        e.preventDefault();
        if (modo === "hora") definirModo("minuto");
        else confirmar();
      }
    });

    function confirmar() {
      if (aoConfirmar) aoConfirmar({ hora: hora12Para24(hora12, pm), minuto });
      dialogo.close();
    }

    btnHora.addEventListener("click", () => definirModo("hora"));
    btnMinuto.addEventListener("click", () => definirModo("minuto"));
    btnAm.addEventListener("click", () => { pm = false; renderizar(); });
    btnPm.addEventListener("click", () => { pm = true; renderizar(); });
    cancelar.addEventListener("click", () => dialogo.close());
    ok.addEventListener("click", confirmar);

    return {
      abrir(atual, confirmarCb) {
        aoConfirmar = confirmarCb;
        let h24;
        if (atual) {
          h24 = atual.hora;
          minuto = atual.minuto;
        } else {
          const agora = new Date();
          h24 = agora.getHours();
          minuto = (Math.round(agora.getMinutes() / PASSO_MINUTO) * PASSO_MINUTO) % 60;
        }
        const conv = hora24Para12(h24);
        hora12 = conv.hora12;
        pm = conv.pm;
        modo = "hora";
        renderizar();
        dialogo.showModal();
        face.focus({ preventScroll: true });
      },
    };
  }

  /* ---------- Controlador (gatilhos + input hidden) ---------- */

  function iniciarUm(raiz) {
    const input = raiz.querySelector('input[type="hidden"]');
    if (!input) return null;
    if (controladores && controladores.has(input)) return controladores.get(input);

    const base = input.id || "seletor-data-hora";
    const btnDia = botao("form-control sdh__gatilho");
    btnDia.id = base + "-dia";
    const btnHora = botao("form-control sdh__gatilho");
    btnHora.id = base + "-hora";
    raiz.append(btnDia, btnHora);

    let dia = null;
    let hora = null;
    let calendario = null;
    let relogio = null;

    function pintarGatilho(b, icone, texto, vazio, rotulo) {
      b.replaceChildren();
      const i = el("i", icone);
      i.setAttribute("aria-hidden", "true");
      const t = el("span", "sdh__texto" + (texto ? "" : " sdh__texto--vazio"), texto || vazio);
      b.append(i, t);
      b.setAttribute("aria-label", rotulo + ": " + (texto || "não definido"));
    }

    function sincronizar(emitir) {
      const completo = dia && hora;
      const valor = completo ? formatarDataHora({ ...dia, hora: hora.hora, minuto: hora.minuto }) : "";
      const mudou = input.value !== valor;
      input.value = valor;
      pintarGatilho(btnDia, "fa-regular fa-calendar", dia ? formatarDataBr(dia) : "", "Escolher dia", "Dia");
      pintarGatilho(btnHora, "fa-regular fa-clock", hora ? formatarHora(hora.hora, hora.minuto) : "", "Escolher horário", "Horário");
      if (completo) {
        btnDia.removeAttribute("aria-invalid");
        btnHora.removeAttribute("aria-invalid");
      }
      if (emitir && mudou) input.dispatchEvent(new Event("change", { bubbles: true }));
    }

    function definirValor(valor) {
      const partes = parseDataHora(valor);
      dia = partes ? { ano: partes.ano, mes: partes.mes, dia: partes.dia } : null;
      hora = partes ? { hora: partes.hora, minuto: partes.minuto } : null;
      sincronizar(false);
    }

    btnDia.addEventListener("click", () => {
      calendario = calendario || criarCalendario();
      calendario.abrir(dia, (novo) => { dia = novo; sincronizar(true); });
    });
    btnHora.addEventListener("click", () => {
      relogio = relogio || criarRelogio();
      relogio.abrir(hora, (novo) => { hora = novo; sincronizar(true); });
    });

    const formulario = input.form;
    if (formulario) {
      // Em input hidden, .value grava o atributo value; logo form.reset() não o limpa.
      // Limpamos explicitamente (síncrono, para não apagar valores definidos depois do reset).
      formulario.addEventListener("reset", () => definirValor(""));
    }

    const controlador = {
      input,
      botaoDia: btnDia,
      botaoHora: btnHora,
      definirValor,
      obterValor: () => input.value,
      marcarInvalido() {
        if (!dia) btnDia.setAttribute("aria-invalid", "true");
        if (!hora) btnHora.setAttribute("aria-invalid", "true");
      },
    };
    if (controladores) controladores.set(input, controlador);
    definirValor(input.value);
    return controlador;
  }

  function iniciar(contexto) {
    const escopo = contexto || document;
    return Array.from(escopo.querySelectorAll("[data-seletor-data-hora]"))
      .map(iniciarUm)
      .filter(Boolean);
  }

  function controladorDe(input) {
    const el_ = typeof input === "string" ? document.getElementById(input) : input;
    if (!el_) return null;
    if (controladores && controladores.has(el_)) return controladores.get(el_);
    const raiz = el_.closest("[data-seletor-data-hora]");
    return raiz ? iniciarUm(raiz) : null;
  }

  function definirValor(input, valor) {
    const c = controladorDe(input);
    if (c) c.definirValor(valor);
    else if (typeof input !== "string" && input) input.value = valor || "";
  }

  const SeletorDataHora = Object.assign({}, logica, { iniciar, controladorDe, definirValor });

  if (typeof module !== "undefined" && module.exports) {
    module.exports = SeletorDataHora;
  } else {
    root.SeletorDataHora = SeletorDataHora;
    if (typeof document !== "undefined") {
      if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", () => iniciar());
      } else {
        iniciar();
      }
    }
  }
})(typeof globalThis !== "undefined" ? globalThis : this);
