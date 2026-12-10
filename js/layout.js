// Lista central de páginas públicas do site
const paginasMenu = [
  { nome: "Início", arquivo: "index.html" },
  { nome: "Geografia", arquivo: "geografia.html" },
  { nome: "Lore & História", arquivo: "lore.html" },
  { nome: "Poderes de Dagmar", arquivo: "poderes.html" },
  { nome: "Linha do Tempo", arquivo: "cronologia.html" },
  { nome: "Crônicas", arquivo: "cronicas.html" }
];

// Aplica o tema salvo imediatamente para evitar piscar a tela clara
function aplicarTemaSalvo() {
  const temaSalvo = localStorage.getItem("dagmar_tema");
  if (temaSalvo === "escuro") {
    document.body.classList.add("tema-escuro");
  }
}

// Injeta automaticamente um Favicon SVG de Brasão/Grimório na aba do navegador
function injetarFavicon() {
  if (document.querySelector("link[rel*='icon']")) return;

  const svgBrasao = `
    <svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'>
      <path d='M10 8 H54 V34 C54 48 32 58 32 58 C32 58 10 48 10 34 Z' fill='%237c2d12' stroke='%23e6d7b9' stroke-width='4'/>
      <text x='32' y='40' font-family='Georgia, serif' font-size='28' font-weight='bold' fill='%23fbf6ea' text-anchor='middle'>D</text>
    </svg>
  `.trim();

  const link = document.createElement("link");
  link.rel = "icon";
  link.type = "image/svg+xml";
  link.href = `data:image/svg+xml,${svgBrasao}`;
  document.head.appendChild(link);
}

function carregarLayout() {
  aplicarTemaSalvo();
  injetarFavicon();

  const paginaAtual = window.location.pathname.split("/").pop() || "index.html";
  const estaEscuro = document.body.classList.contains("tema-escuro");

  // 1. Monta o Cabeçalho + Botão Mobile + Menu + Busca + Botão de Tema
  const header = document.getElementById("header-principal");
  if (header) {
    const linksHTML = paginasMenu.map((pagina) => {
      const classeAtivo = paginaAtual === pagina.arquivo ? "ativo" : "";
      return `<li><a href="${pagina.arquivo}" class="${classeAtivo}">${pagina.nome}</a></li>`;
    }).join("");

    let faixaCampanhaHTML = "";
    if (typeof ESTADO_CAMPANHA_DAGMAR !== "undefined" && ESTADO_CAMPANHA_DAGMAR.ativo) {
      const est = ESTADO_CAMPANHA_DAGMAR;
      const textoData = est.dia && est.mes
        ? `${est.dia} de ${est.mes}, Ano ${est.ano}${est.era ? ` da ${est.era}` : ""}`
        : (est.dataMundo || "");
      const textoEstacao = est.estacao ? ` • 🍂 ${est.estacao}` : "";
      const textoLuas = (est.luaLynlyf || est.luaYggfret)
        ? `Lynlyf: ${est.luaLynlyf || "—"} | Yggfret: ${est.luaYggfret || "—"}`
        : (est.faseLua || "");

      faixaCampanhaHTML = `
        <div class="faixa-status-campanha">
          <div class="container conteudo-status">
            <span>📜 <strong>${textoData}</strong>${textoEstacao}</span>
            <span>•</span>
            <span>${textoLuas}</span>
            <span>•</span>
            <span>${est.climaAtual || ""}</span>
          </div>
        </div>
      `;
    }

    header.innerHTML = `
      ${faixaCampanhaHTML}
      <div class="container nav-conteudo">
        <a href="index.html" class="logo">Crônicas de Dagmar</a>
        
        <button id="btn-menu-mobile" class="btn-menu-mobile" aria-label="Abrir menu">☰</button>

        <div id="nav-colapsavel" class="nav-area-colapsavel">
          <nav>
            <ul class="menu-lista">${linksHTML}</ul>
          </nav>

          <div class="busca-global-wrapper">
            <input 
              type="search" 
              id="input-busca-global" 
              class="input-busca-global" 
              placeholder="Buscar NPC, local, facção..." 
              autocomplete="off"
            >
            <div id="resultados-busca" class="resultados-busca-dropdown escondido"></div>
          </div>

          <button id="btn-alternar-tema" class="btn-tema" title="Alternar modo claro/escuro">
            ${estaEscuro ? "☀️ Claro" : "🌙 Escuro"}
          </button>

          <button id="btn-pergaminho-aleatorio" class="btn-tema" title="Abrir um registro aleatório de Dagmar">
            🎲 Aleatório
          </button>
        </div>
      </div>
    `;

    // Controle do botão hambúrguer no celular
    const btnMobile = document.getElementById("btn-menu-mobile");
    const navColapsavel = document.getElementById("nav-colapsavel");

    btnMobile.addEventListener("click", () => {
      const estaAberto = navColapsavel.classList.toggle("aberto");
      btnMobile.innerText = estaAberto ? "✕" : "☰";
    });

    // Controle do Modo Noturno (Couro Escuro)
    const btnTema = document.getElementById("btn-alternar-tema");
    btnTema.addEventListener("click", () => {
      const ativouEscuro = document.body.classList.toggle("tema-escuro");
      localStorage.setItem("dagmar_tema", ativouEscuro ? "escuro" : "claro");
      btnTema.innerHTML = ativouEscuro ? "☀️ Claro" : "🌙 Escuro";
    });

    // Botão Pergaminho Aleatório (Explorar ao Acaso)
    const btnAleatorio = document.getElementById("btn-pergaminho-aleatorio");
    btnAleatorio.addEventListener("click", () => {
      if (typeof obterTodosArtigos !== "function") return;
      const todos = obterTodosArtigos();
      if (todos.length === 0) return;

      const params = new URLSearchParams(window.location.search);
      const idAtual = Number(params.get("id"));
      const candidatos = todos.length > 1 ? todos.filter(a => a.id !== idAtual) : todos;
      const sorteado = candidatos[Math.floor(Math.random() * candidatos.length)];

      window.location.href = `artigo.html?id=${sorteado.id}`;
    });

    configurarBuscaGlobal();
  }

  // 2. Monta o Rodapé com acesso discreto ao Editor
  const footer = document.getElementById("footer-principal");
  if (footer) {
    footer.innerHTML = `
      <div class="container">
        <p>Compêndio Oficial do Cenário de Dagmar • Todos os registros reservados.</p>
        <p style="margin-top: 8px; font-size: 0.8rem;">
          <a href="editor.html" style="color: var(--tinta-suave); text-decoration: none;">🗝️ Escrivaninha do Guardião</a>
        </p>
      </div>
    `;
  }
}

// Motor da Busca em Tempo Real
function configurarBuscaGlobal() {
  const inputBusca = document.getElementById("input-busca-global");
  const caixaResultados = document.getElementById("resultados-busca");

  if (!inputBusca) return;

  inputBusca.addEventListener("input", () => {
    const termo = inputBusca.value.trim().toLowerCase();

    if (termo.length < 2) {
      caixaResultados.classList.add("escondido");
      return;
    }

    let itensEncontrados = [];

    // 1. Artigos (Geografia, Lore, Crônicas)
    if (typeof obterTodosArtigos === "function") {
      obterTodosArtigos().forEach((art) => {
        const textoCompleto = `${art.titulo} ${art.resumo} ${art.textoCompleto || ""} ${art.subregiao} ${art.campanha || ""}`.toLowerCase();
        if (textoCompleto.includes(termo)) {
          itensEncontrados.push({
            titulo: art.titulo,
            meta: `${art.categoria.toUpperCase()} • ${art.subregiao}`,
            url: `artigo.html?id=${art.id}`
          });
        }
      });
    }

    // 2. Os Imortais
    if (typeof DADOS_IMORTAIS !== "undefined") {
      DADOS_IMORTAIS.forEach((im) => {
        const textoIm = `${im.nome} ${im.epiteto || ""} ${im.raca || ""} ${(im.dominios || []).join(" ")} ${im.regiaoCulto || ""}`.toLowerCase();
        if (textoIm.includes(termo)) {
          itensEncontrados.push({
            titulo: im.nome,
            meta: `OS IMORTAIS • Raça: ${im.raca || "Desconhecida"}`,
            url: `poderes.html?aba=imortais`
          });
        }
      });
    }

    // 3. Facções
    if (typeof DADOS_FACCOES !== "undefined") {
      DADOS_FACCOES.forEach((fac) => {
        const textoFac = `${fac.nome} ${fac.lema || ""} ${fac.tipo || ""} ${fac.sede || ""} ${fac.lideranca || ""} ${(fac.regioes || []).join(" ")}`.toLowerCase();
        if (textoFac.includes(termo)) {
          itensEncontrados.push({
            titulo: fac.nome,
            meta: `FACÇÃO • ${fac.tipo || "Organização"}`,
            url: `poderes.html?aba=faccoes`
          });
        }
      });
    }

    if (itensEncontrados.length === 0) {
      caixaResultados.innerHTML = `<div class="item-busca"><span>Nenhum registro encontrado para "${inputBusca.value}".</span></div>`;
    } else {
      caixaResultados.innerHTML = itensEncontrados.slice(0, 8).map((item) => `
        <a href="${item.url}" class="item-busca">
          <strong>${item.titulo}</strong>
          <span>${item.meta}</span>
        </a>
      `).join("");
    }

    caixaResultados.classList.remove("escondido");
  });

  document.addEventListener("click", (e) => {
    if (!e.target.closest(".busca-global-wrapper")) {
      caixaResultados.classList.add("escondido");
    }
  });
}

carregarLayout();
