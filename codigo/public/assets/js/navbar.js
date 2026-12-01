(() => {
  const scriptUrl = document.currentScript && document.currentScript.src;
  if (!scriptUrl) {
    console.error("Não foi possível localizar os recursos da navbar Mentora.");
    return;
  }

  const baseUrl = new URL("../../", scriptUrl);
  const logoUrl = new URL("assets/images/mentora-logo-full.png", baseUrl);
  const homeUrl = new URL("index.html", baseUrl);
  const chatUrl = new URL("dm.html", baseUrl);

  document.querySelectorAll("[data-mentora-navbar]").forEach((container) => {
    const nav = document.createElement("nav");
    nav.className = "mentora-navbar__conteudo";
    nav.setAttribute("aria-label", "Navegação principal");

    const logo = document.createElement("img");
    logo.className = "mentora-navbar__logo";
    logo.src = logoUrl.href;
    logo.alt = "Mentora";

    const links = document.createElement("div");
    links.className = "mentora-navbar__links";

    const caminhoAtual = window.location.pathname.replace(/\/+$/, "");
    const estaNaHome =
      caminhoAtual === homeUrl.pathname.replace(/\/+$/, "") ||
      caminhoAtual === baseUrl.pathname.replace(/\/+$/, "");
    const estaNoChat = caminhoAtual === chatUrl.pathname.replace(/\/+$/, "");

    const icones = {
      inicio:
        '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m3 10 9-7 9 7"></path><path d="M5 9v12h14V9"></path><path d="M9 21v-7h6v7"></path></svg>',
      chats:
        '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8z"></path></svg>',
      monitorias:
        '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"></circle><path d="M12 7v5l3 2"></path></svg>',
    };

    const home = document.createElement("button");
    home.className = "mentora-navbar__botao";
    home.type = "button";
    home.setAttribute("aria-label", "Início");
    home.title = "Início";
    home.innerHTML = `${icones.inicio}<span class="mentora-navbar__rotulo" aria-hidden="true">Início</span>`;
    home.addEventListener("click", () => window.location.assign(homeUrl.href));
    if (estaNaHome) home.setAttribute("aria-current", "page");
    links.appendChild(home);

    const chats = document.createElement("button");
    chats.className = "mentora-navbar__botao";
    chats.type = "button";
    chats.setAttribute("aria-label", "Chats recentes");
    chats.title = "Chats recentes";
    chats.innerHTML = `${icones.chats}<span class="mentora-navbar__rotulo" aria-hidden="true">Chats recentes</span>`;
    chats.addEventListener("click", () => window.location.assign(chatUrl.href));
    if (estaNoChat) chats.setAttribute("aria-current", "page");
    links.appendChild(chats);

    [
      {
        label: "Monitorias",
        description: "Em breve",
        icon: icones.monitorias,
      },
    ].forEach(({ label, description, icon }) => {
      const botao = document.createElement("button");
      botao.className = "mentora-navbar__botao";
      botao.type = "button";
      botao.disabled = true;
      botao.setAttribute("aria-label", `${label} (${description})`);
      botao.title = `${label} — ${description}`;
      botao.innerHTML = `${icon}<span class="mentora-navbar__rotulo" aria-hidden="true">${label}</span>`;
      links.appendChild(botao);
    });

    nav.append(logo, links);
    container.replaceChildren(nav);
  });
})();