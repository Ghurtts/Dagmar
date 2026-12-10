// =========================================================================
// CABEÇALHO E RODAPÉ COMPARTILHADOS (injetados em #header-principal e #footer-principal)
// Marcação e classes seguem os esboços do códice; estilos em css/codice.css:
//   .topo > .cabeca (logo, nav, .busca) + .filete + .corrente (linha do mundo)
//   .colofao (filete, nav, linha de texto, .guardiao)
// =========================================================================
// Sprite de img/ornamentos.svg embutido na página: <use href="arquivo.svg#id"> externo não carrega
// quando o site é aberto direto do disco (file://). Mudou o ornamentos.svg? Copie-o para cá (sem comentários).
const ORNAMENTOS_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="0" height="0" style="position:absolute" aria-hidden="true"><symbol id="orn-canto" viewBox="0 0 150 150"><g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path stroke-width="1.6" d="M22 150V38Q22 22 38 22H150"/><path stroke-width="1" d="M30 150V44Q30 30 44 30H150"/><g id="orn-canto-meia" stroke-width="1.4"><path d="M44 44C62 36 80 36 92 45C102 53 99 67 87 67C78 67 74 59 78 53C81 49 87 50 88 54"/><path d="M92 45C104 34 122 33 138 39C122 45 106 47 92 45Z"/><path stroke-width="1.1" d="M100 52C114 54 124 50 132 44"/></g><use href="#orn-canto-meia" transform="matrix(0 1 1 0 0 0)"/><path stroke-width="1.4" d="M44 44C56 56 62 64 70 70C62 66 54 64 46 66C50 58 50 52 44 44Z"/></g><g fill="currentColor"><path d="M44 36l8 8-8 8-8-8z"/><circle cx="144" cy="40" r="1.8"/><circle cx="40" cy="144" r="1.8"/><circle cx="74" cy="74" r="2.2"/></g></symbol><symbol id="orn-vinheta" viewBox="0 0 360 44"><g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.4"><path d="M180 7l14 15-14 15-14-15z"/><path stroke-width="1" d="M180 13l8 9-8 9-8-9z"/><path d="M165 22c-14 0-22-12-38-12-12 0-19 8-19 15 0 6 5 10 11 9 5-1 7-5 5-9-2-3-6-3-7 0"/><path d="M195 22c14 0 22-12 38-12 12 0 19 8 19 15 0 6-5 10-11 9-5-1-7-5-5-9 2-3 6-3 7 0"/><path stroke-width="1.1" d="M108 25c-24 6-52 2-88-3M252 25c24 6 52 2 88-3"/><path stroke-width="1.1" d="M140 30c-6 6-16 8-24 6M220 30c6 6 16 8 24 6"/></g><g fill="currentColor"><circle cx="180" cy="22" r="2"/><circle cx="16" cy="22" r="1.8"/><circle cx="344" cy="22" r="1.8"/></g></symbol><symbol id="orn-fecho" viewBox="0 0 60 24"><g fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="1.4"><path d="M30 4l9 8-9 8-9-8z"/><path d="M21 12c-6 0-8-6-14-6-3 0-5 2-5 5M39 12c6 0 8-6 14-6 3 0 5 2 5 5"/></g><circle cx="30" cy="12" r="2" fill="currentColor"/></symbol><symbol id="orn-losango" viewBox="0 0 12 12"><path d="M6 1l5 5-5 5-5-5z" fill="currentColor"/></symbol><symbol id="ic-cidade" viewBox="0 0 32 32"><g fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"><path d="M3 28h26"/><path d="M5 28V15h2v-2h2v2h2v13"/><path d="M21 28V15h2v-2h2v2h2v13"/><path d="M11 28V19h10v9"/><path d="M14 28v-4a2 2 0 0 1 4 0v4z" fill="currentColor"/><path d="M13 19v-6l3-7 3 7v6"/><path d="M16 6V3"/><path d="M16 3.4l3 1-3 1"/><path d="M8 19v2M24 19v2"/></g></symbol><symbol id="ic-fortaleza" viewBox="0 0 32 32"><g fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"><path d="M6 28h20"/><path d="M10 28V11"/><path d="M22 28V11"/><path d="M8 11V5h3v2h2.5V5h5v2H21V5h3v6z"/><path d="M16 14v4"/><path d="M13 28v-5a3 3 0 0 1 6 0v5z" fill="currentColor"/></g></symbol><symbol id="ic-ruina" viewBox="0 0 32 32"><g fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"><path d="M4 28h24"/><path d="M8 28V9l2 2 1.5-3 2 3V28"/><path d="M19 28V17l2-2 1.5 2 1.5-1v12"/><path d="M13.5 28v-5a2.75 2.75 0 0 1 5.5 0"/><path d="M25 28v-2.5h3V28z" fill="currentColor"/></g></symbol><symbol id="ic-regiao" viewBox="0 0 32 32"><g fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"><path d="M9 29V3"/><path d="M6 29h6"/><path d="M9 5h16l-3.5 5 3.5 5H9z" fill="currentColor" fill-opacity=".25"/><circle cx="9" cy="3" r="1"/></g></symbol><symbol id="pino-base" viewBox="0 0 36 44"><path d="M18 43l-6-9h12z" fill="#2a1d15"/><circle cx="18" cy="18" r="16" fill="#ead9b5" stroke="#2a1d15" stroke-width="1.6"/><circle cx="18" cy="18" r="13.2" fill="none" stroke="#2a1d15" stroke-width=".7"/></symbol><symbol id="ic-chave" viewBox="0 0 32 32"><g fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"><circle cx="9" cy="16" r="5"/><circle cx="9" cy="16" r="1.8"/><path d="M14 16h15"/><path d="M24 16v4h2v-4M28 16v3"/></g></symbol><symbol id="lua-nova" viewBox="0 0 32 32"><g fill="none" stroke="currentColor" stroke-linecap="round"><circle cx="16" cy="16" r="12" stroke-width="1.6"/><path stroke-width=".75" d="M21.9 7.2L24.8 10.1M16.5 5.4L26.6 15.5M13.2 5.8L26.2 18.8M10.6 6.9L25.1 21.4M8.5 8.5L23.5 23.5M6.9 10.6L21.4 25.1M5.8 13.2L18.8 26.2M5.4 16.5L15.5 26.6M7.2 21.9L10.1 24.8M6.8 10.8L10.8 6.8M5.5 16.9L16.9 5.5M6.5 20.7L20.7 6.5M8.5 23.5L23.5 8.5M11.3 25.5L25.5 11.3M15.1 26.5L26.5 15.1M21.2 25.2L25.2 21.2"/></g></symbol><symbol id="lua-crescente" viewBox="0 0 32 32"><g fill="none" stroke="currentColor" stroke-linecap="round"><circle cx="16" cy="16" r="12" stroke-width="1.6"/><path stroke-width=".75" d="M16.5 5.4L19.1 8.1M13.2 5.8L20.0 12.7M10.6 6.9L20.2 16.5M8.5 8.5L20.0 20.0M6.9 10.6L19.4 23.0M5.8 13.2L18.4 25.8M5.4 16.5L15.5 26.6M7.2 21.9L10.1 24.8M6.8 10.8L10.8 6.8M5.5 16.9L16.9 5.5M6.5 20.7L19.1 8.1M8.5 23.5L20.0 12.0M11.3 25.5L20.2 16.6M15.1 26.5L19.6 22.0"/><path stroke-width="1.1" d="M16 4A4.2 12 0 0 1 16 28"/></g></symbol><symbol id="lua-quarto-crescente" viewBox="0 0 32 32"><g fill="none" stroke="currentColor" stroke-linecap="round"><circle cx="16" cy="16" r="12" stroke-width="1.6"/><path stroke-width=".75" d="M13.2 5.8L16.0 8.6M10.6 6.9L16.0 12.3M8.5 8.5L16.0 16.0M6.9 10.6L16.0 19.6M5.8 13.2L16.0 23.3M5.4 16.5L15.5 26.6M7.2 21.9L10.1 24.8M6.8 10.8L10.8 6.8M5.5 16.9L16.0 6.4M6.5 20.7L16.0 11.2M8.5 23.5L16.0 16.0M11.3 25.5L16.0 20.8M15.1 26.5L16.0 25.7"/><path stroke-width="1.1" d="M16 4V28"/></g></symbol><symbol id="lua-gibosa-crescente" viewBox="0 0 32 32"><g fill="none" stroke="currentColor" stroke-linecap="round"><circle cx="16" cy="16" r="12" stroke-width="1.6"/><path stroke-width=".75" d="M10.6 6.9L12.6 8.9M8.5 8.5L12.0 12.0M6.9 10.6L11.8 15.5M5.8 13.2L11.9 19.3M5.4 16.5L12.8 23.8M7.2 21.9L10.1 24.8M6.8 10.8L10.8 6.8M5.5 16.9L12.3 10.1M6.5 20.7L11.8 15.4M8.5 23.5L12.0 20.0M11.3 25.5L12.9 24.0"/><path stroke-width="1.1" d="M16 4A4.2 12 0 0 0 16 28"/></g></symbol><symbol id="lua-cheia" viewBox="0 0 32 32"><g fill="none" stroke="currentColor" stroke-linecap="round"><circle cx="16" cy="16" r="12" stroke-width="1.6"/><circle cx="16" cy="16" r="9.2" stroke-width=".7"/></g></symbol><symbol id="lua-gibosa-minguante" viewBox="0 0 32 32"><g fill="none" stroke="currentColor" stroke-linecap="round"><circle cx="16" cy="16" r="12" stroke-width="1.6"/><path stroke-width=".75" d="M21.9 7.2L24.8 10.1M19.2 8.2L26.6 15.5M20.1 12.7L26.2 18.8M20.2 16.5L25.1 21.4M20.0 20.0L23.5 23.5M19.4 23.1L21.4 25.1M19.1 8.0L20.7 6.5M20.0 12.0L23.5 8.5M20.2 16.6L25.5 11.3M19.7 21.9L26.5 15.1M21.2 25.2L25.2 21.2"/><path stroke-width="1.1" d="M16 4A4.2 12 0 0 1 16 28"/></g></symbol><symbol id="lua-quarto-minguante" viewBox="0 0 32 32"><g fill="none" stroke="currentColor" stroke-linecap="round"><circle cx="16" cy="16" r="12" stroke-width="1.6"/><path stroke-width=".75" d="M21.9 7.2L24.8 10.1M16.5 5.4L26.6 15.5M16.0 8.6L26.2 18.8M16.0 12.3L25.1 21.4M16.0 16.0L23.5 23.5M16.0 19.7L21.4 25.1M16.0 23.4L18.8 26.2M16.0 6.4L16.9 5.5M16.0 11.2L20.7 6.5M16.0 16.0L23.5 8.5M16.0 20.8L25.5 11.3M16.0 25.6L26.5 15.1M21.2 25.2L25.2 21.2"/><path stroke-width="1.1" d="M16 4V28"/></g></symbol><symbol id="lua-minguante" viewBox="0 0 32 32"><g fill="none" stroke="currentColor" stroke-linecap="round"><circle cx="16" cy="16" r="12" stroke-width="1.6"/><path stroke-width=".75" d="M21.9 7.2L24.8 10.1M16.5 5.4L26.6 15.5M13.6 6.2L26.2 18.8M12.6 9.0L25.1 21.4M12.0 12.0L23.5 23.5M11.8 15.5L21.4 25.1M12.0 19.3L18.8 26.2M12.9 23.9L15.5 26.6M12.4 10.0L16.9 5.5M11.8 15.4L20.7 6.5M12.0 20.0L23.5 8.5M12.9 23.9L25.5 11.3M15.1 26.5L26.5 15.1M21.2 25.2L25.2 21.2"/><path stroke-width="1.1" d="M16 4A4.2 12 0 0 0 16 28"/></g></symbol></svg>`;
document.body.insertAdjacentHTML("afterbegin", ORNAMENTOS_SVG);

const paginasMenu = [
  { nome: "Início", arquivo: "index.html" },
  { nome: "Atlas", arquivo: "geografia.html" },
  { nome: "Lore & História", arquivo: "lore.html" },
  { nome: "Linha do Tempo", arquivo: "cronologia.html" },
  { nome: "Poderes", arquivo: "poderes.html" },
  { nome: "Crônicas", arquivo: "cronicas.html" }
];

// Natureza dos marcos da Linha do Tempo (tipoEvento em js/dados-cronologia.js); usada pela página e pela Escrivaninha
const TIPOS_EVENTO = {
  fundacao: "Fundação e reinos",
  guerra: "Guerra e conflito",
  cataclismo: "Cataclismo e magia",
  politica: "Política e aliança",
  campanha: "Evento de campanha"
};

function escaparHTML(texto) {
  return String(texto ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// Linha do mundo é texto puro: emojis antigos (🌙, 🌧️) saem na exibição
function semPictogramas(texto) {
  return String(texto ?? "").replace(/[\p{Extended_Pictographic}\u{FE0F}\u{200D}]/gu, "").replace(/\s+/g, " ").trim();
}

// Fases das duas luas, na ordem do ciclo; cada uma tem um símbolo lua-<id> no sprite
const FASES_LUA = ["Nova", "Crescente", "Quarto Crescente", "Gibosa Crescente", "Cheia", "Gibosa Minguante", "Quarto Minguante", "Minguante"];
function idLua(fase) {
  return FASES_LUA.includes(fase) ? "lua-" + fase.toLowerCase().replace(/ /g, "-") : "";
}

// Partes da linha do mundo, data primeiro. Esquema atual: dia/mes/ano/era, estacao,
// luaLynlyf, luaYggfret, climaAtual; arquivos antigos ainda trazem dataMundo/faseLua.
function partesMundo(e) {
  const t = (v) => semPictogramas(v);
  const data = t(e.dataMundo) || [
    [t(e.dia), t(e.mes)].filter(Boolean).join(" de "),
    [t(e.ano) && `Ano ${t(e.ano)}`, t(e.era)].filter(Boolean).join(" da ")
  ].filter(Boolean).join(", ");
  return [
    data,
    t(e.estacao),
    t(e.luaLynlyf) && `Lynlyf: ${t(e.luaLynlyf)}`,
    t(e.luaYggfret) && `Yggfret: ${t(e.luaYggfret)}`,
    t(e.faseLua),
    t(e.climaAtual)
  ].filter(Boolean);
}
console.assert(
  partesMundo({ dia: "14", mes: "Colheita", ano: "13", era: "Quarta Era", luaLynlyf: "🌒 Crescente" }).join("|") === "14 de Colheita, Ano 13 da Quarta Era|Lynlyf: Crescente" &&
  partesMundo({ dataMundo: "2 de Geada", faseLua: "Lua Cheia", climaAtual: "Neve" }).join("|") === "2 de Geada|Lua Cheia|Neve" &&
  idLua("Gibosa Crescente") === "lua-gibosa-crescente" && idLua("Azul") === "", "partesMundo");

// Ícone do sprite de ornamentos (img/ornamentos.svg), sempre decorativo
function iconeOrnamento(id, classe = "") {
  return `<svg class="${classe}" aria-hidden="true"><use href="#${id}"/></svg>`;
}

function carregarLayout() {
  const paginaAtual = window.location.pathname.split("/").pop() || "index.html";
  const filete = `<div class="filete" aria-hidden="true">${iconeOrnamento("orn-fecho")}</div>`;
  const links = paginasMenu.map((pagina) => {
    const atual = paginaAtual === pagina.arquivo ? ' aria-current="page"' : "";
    return `<a href="${pagina.arquivo}"${atual}>${escaparHTML(pagina.nome)}</a>`;
  }).join("");

  const estado = (typeof ESTADO_CAMPANHA_DAGMAR !== "undefined" && ESTADO_CAMPANHA_DAGMAR.ativo) ? ESTADO_CAMPANHA_DAGMAR : null;
  const partes = estado ? partesMundo(estado) : [];
  const dataMundo = partes[0] || "";

  const header = document.getElementById("header-principal");
  if (header) {
    header.classList.add("topo");
    const mundo = partes
      .map((parte, i) => {
        const lua = idLua(parte.replace(/^(Lynlyf|Yggfret): /, "")); // só as partes de lua têm fase conhecida
        return `<span>${i ? iconeOrnamento("orn-losango", "los") : ""}${lua ? iconeOrnamento(lua, "lua") : ""}${escaparHTML(parte)}</span>`;
      })
      .join("");

    header.innerHTML = `
      <div class="cabeca">
        <a class="logo" href="index.html" aria-label="Dagmar, início">Dagmar</a>
        <nav aria-label="Principal">${links}</nav>
        <form class="busca" role="search" id="form-busca-global">
          <svg viewBox="0 0 24 24" fill="none" stroke-width="1.6" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 21 21"/></svg>
          <label class="sr" for="input-busca-global">Buscar nos registros</label>
          <input id="input-busca-global" type="search" placeholder="Buscar nos registros…" autocomplete="off" aria-controls="resultados-busca">
          <div id="resultados-busca" class="busca-resultados" hidden></div>
        </form>
      </div>
      ${filete}
      <div class="corrente">
        ${mundo}
        <button type="button" id="btn-pergaminho-aleatorio" class="aleatorio">Registro ao acaso</button>
      </div>
    `;

    // Registro ao acaso (evita repetir o registro aberto)
    document.getElementById("btn-pergaminho-aleatorio").addEventListener("click", () => {
      if (typeof obterTodosArtigos !== "function") return;
      const todos = obterTodosArtigos();
      if (todos.length === 0) return;

      const idAtual = Number(new URLSearchParams(window.location.search).get("id"));
      const candidatos = todos.length > 1 ? todos.filter(a => a.id !== idAtual) : todos;
      const sorteado = candidatos[Math.floor(Math.random() * candidatos.length)];
      window.location.href = `artigo.html?id=${sorteado.id}`;
    });

    configurarBuscaGlobal();
  }

  const footer = document.getElementById("footer-principal");
  if (footer) {
    footer.classList.add("colofao");
    footer.innerHTML = `
      ${filete}
      <nav aria-label="Rodapé">${links.replace(/ aria-current="page"/g, "")}</nav>
      <p>Arquivo das campanhas de Dagmar${dataMundo ? ` · atualizado em ${escaparHTML(dataMundo)}` : ""}</p>
      <a class="guardiao" href="editor.html">${iconeOrnamento("ic-chave")}Escrivaninha do Guardião</a>
    `;
  }
}

// Busca nos registros (título, resumo, texto, região, campanha) e também nos Imortais, Facções e marcos da
// Linha do Tempo, quando a página carrega dados-poderes.js e dados-cronologia.js. Usada pelo cabeçalho e por busca.html.
// Os achados que não são registros vêm no mesmo formato ({ titulo, categoria, subregiao, resumo }) com `url` e `regiao` (selo).
function buscarRegistros(termoBruto) {
  const termo = String(termoBruto ?? "").trim().toLowerCase();
  if (termo.length < 2) return [];
  const tem = (...partes) => partes.flat().join(" ").toLowerCase().includes(termo);
  const artigos = typeof obterTodosArtigos === "function" ? obterTodosArtigos().filter((art) =>
    tem(art.titulo, art.resumo, art.textoCompleto || "", art.subregiao, art.campanha || "")) : [];
  const imortais = typeof DADOS_IMORTAIS !== "undefined" ? DADOS_IMORTAIS
    .filter((im) => tem(im.nome, im.epiteto || "", im.raca || "", im.dominios || [], im.regiaoCulto || "", im.status || ""))
    .map((im) => ({ titulo: im.nome, categoria: "Imortal", subregiao: im.raca || "", resumo: im.epiteto || (im.dominios || []).join(", "), regiao: im.regiaoCulto, url: `poderes.html?aba=imortais#${encodeURIComponent(im.id)}` })) : [];
  const faccoes = typeof DADOS_FACCOES !== "undefined" ? DADOS_FACCOES
    .filter((f) => tem(f.nome, f.lema || "", f.tipo || "", f.sede || "", f.lideranca || "", f.regioes || [], f.objetivos || ""))
    .map((f) => ({ titulo: f.nome, categoria: "Facção", subregiao: (f.regioes || []).join(", "), resumo: f.lema || f.tipo || "", regiao: (f.regioes || [])[0], url: `poderes.html?aba=faccoes#${encodeURIComponent(f.id)}` })) : [];
  const eras = typeof obterErasCronologia === "function" ? new Map(obterErasCronologia().map((e) => [e.id, e.nome])) : new Map();
  const marcos = typeof obterMarcosCronologia === "function" ? obterMarcosCronologia()
    .filter((m) => tem(m.titulo, m.resumo || "", m.dataExibicao || "", m.regiao || "", eras.get(m.eraId) || ""))
    .map((m) => ({ titulo: m.titulo, categoria: "Linha do Tempo", subregiao: [m.dataExibicao, eras.get(m.eraId)].filter(Boolean).join(", "), resumo: m.resumo || "", regiao: m.regiao, url: `cronologia.html#marco-${encodeURIComponent(m.id)}` })) : [];
  return [...artigos, ...imortais, ...faccoes, ...marcos];
}
const linkDoAchado = (a) => a.url || `artigo.html?id=${encodeURIComponent(a.id)}`;

// Busca em tempo real no cabeçalho; Enter abre a página de resultados
function configurarBuscaGlobal() {
  const form = document.getElementById("form-busca-global");
  const inputBusca = document.getElementById("input-busca-global");
  const caixaResultados = document.getElementById("resultados-busca");
  if (!inputBusca) return;

  const fechar = () => { caixaResultados.hidden = true; };

  inputBusca.addEventListener("input", () => {
    const termo = inputBusca.value.trim();
    if (termo.length < 2) { fechar(); return; }
    const encontrados = buscarRegistros(termo);

    caixaResultados.innerHTML = encontrados.length === 0
      ? `<p class="busca-vazia">Nenhum registro encontrado para “${escaparHTML(termo)}”.</p>`
      : encontrados.slice(0, 8).map((art) => `
          <a href="${linkDoAchado(art)}">
            <strong>${escaparHTML(art.titulo)}</strong>
            <span>${escaparHTML((typeof NOME_CATEGORIA !== "undefined" && NOME_CATEGORIA[art.categoria]) || art.categoria)} · ${escaparHTML(art.subregiao)}</span>
          </a>
        `).join("") + (encontrados.length > 8 ? `<a href="busca.html?q=${encodeURIComponent(termo)}"><strong>Ver os ${encontrados.length} resultados</strong></a>` : "");
    caixaResultados.hidden = false;
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const termo = inputBusca.value.trim();
    if (termo) window.location.href = `busca.html?q=${encodeURIComponent(termo)}`;
  });

  form.addEventListener("keydown", (e) => {
    if (e.key === "Escape") { fechar(); inputBusca.focus(); }
  });

  document.addEventListener("click", (e) => {
    if (!e.target.closest(".busca")) fechar();
  });
}

carregarLayout();
