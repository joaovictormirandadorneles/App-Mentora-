(() => {
  const scriptUrl = document.currentScript && document.currentScript.src;
  if (!scriptUrl) {
    console.error("Não foi possível localizar os recursos da navbar Mentora.");
    return;
  }

  const baseUrl = new URL("../../", scriptUrl);
  const logoUrl = new URL("assets/images/mentora-logo-full.png", baseUrl);
  const homeUrl = new URL("index.html", baseUrl);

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

    const estaNaHome =
      window.location.pathname.replace(/\/+$/, "") ===
      homeUrl.pathname.replace(/\/+$/, "");

    const home = document.createElement("button");
    home.className = "mentora-navbar__botao";
    home.type = "button";
    home.textContent = "Home";
    home.addEventListener("click", () => window.location.assign(homeUrl.href));
    if (estaNaHome) home.setAttribute("aria-current", "page");
    links.appendChild(home);

    [
      { label: "Chats recentes", description: "Em breve" },
      { label: "Monitorias", description: "Em breve" },
    ].forEach(({ label, description }) => {
      const botao = document.createElement("button");
      botao.className = "mentora-navbar__botao";
      botao.type = "button";
      botao.disabled = true;
      botao.title = `${label} — ${description}`;

      const texto = document.createElement("span");
      texto.textContent = label;
      const estado = document.createElement("span");
      estado.className = "mentora-navbar__estado";
      estado.textContent = description;
      botao.append(texto, estado);
      links.appendChild(botao);
    });

    nav.append(logo, links);
    container.replaceChildren(nav);
  });
})();
