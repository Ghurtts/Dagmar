// =========================================================================
// ATLAS DE DAGMAR (geografia.html): mapa Leaflet, seleção única, régua,
// modo cartógrafo e tela cheia. Estilos em css/atlas.css.
// Uma seleção só (selecionar) manda no balão, no marco ativo, no cartão do
// lugar (painel de baixo no celular), na lista de regiões e nos registros.
// =========================================================================

// ---------- 1. Mapa, escala e senha do mestre ----------
// O mapa leve tem 4000x6000; os limites seguem em 8000x12000 para que as
// coordenadas já gravadas em js/dados-mapa.js continuem no mesmo ponto.
const LARGURA_PADRAO = 8000;
const ALTURA_PADRAO = 12000;
const LIMITES_MAPA = [[0, 0], [ALTURA_PADRAO, LARGURA_PADRAO]];
const IMAGEM_MAPA_PREVIA = "img/mapa/dagmar-1000.webp"; // 270 KB, aparece logo
const IMAGEM_MAPA_GERAL = "img/mapa/dagmar-4000.webp";  // 2,3 MB, cobre a prévia ao chegar
const SENHA_CARTOGRAFO = "dagmar2026"; // Unificada com a Escrivaninha

const GITHUB_OWNER = "Ghurtts";
const GITHUB_REPO = "Dagmar";
const GITHUB_BRANCH = "main";

const MILHAS_POR_PIXEL = 0.25;
const MILHAS_POR_DIA_MARCHA = 24;

const celular = window.matchMedia("(max-width: 760px)");

// ---------- 2. Marcos a tinta (img/ornamentos.svg) ----------
const configTipos = {
  cidade:    { icone: "ic-cidade",    nome: "Cidade",    rotulo: "Capitais e cidades" },
  fortaleza: { icone: "ic-fortaleza", nome: "Fortaleza", rotulo: "Torres e fortalezas" },
  ruina:     { icone: "ic-ruina",     nome: "Ruína",     rotulo: "Ruínas e masmorras" },
  regiao:    { icone: "ic-regiao",    nome: "Região",    rotulo: "Regiões e territórios" }
};
const tipoDe = (pino) => configTipos[pino.tipo] ? pino.tipo : "regiao";

function svgMarco(tipo) {
  return `<svg viewBox="0 0 36 44" aria-hidden="true"><use href="#pino-base"/>` +
    `<use href="#${configTipos[tipo].icone}" x="7" y="7" width="22" height="22"/></svg>`;
}

function criarIconeDagmar(tipo) {
  // Caixa de 44px (alvo de toque); a ponta do marco fica no ponto exato do mapa
  return L.divIcon({
    className: "marco",
    html: svgMarco(tipo),
    iconSize: [44, 48],
    iconAnchor: [22, 47],
    popupAnchor: [0, -46]
  });
}

const mapa = L.map("atlas-mapa", {
  crs: L.CRS.Simple,
  minZoom: -3,
  maxZoom: 2,
  zoomSnap: 0.5,
  closePopupOnClick: false, // o balão só fecha no X ou numa nova seleção
  fadeAnimation: false,
  attributionControl: true
});
L.imageOverlay(IMAGEM_MAPA_PREVIA, LIMITES_MAPA, { alt: "" }).addTo(mapa);
L.imageOverlay(IMAGEM_MAPA_GERAL, LIMITES_MAPA, {
  alt: "Mapa do continente de Dagmar com as dezenove regiões, rios, florestas e estradas"
}).addTo(mapa);
// O continente inteiro cabe na tela também no celular (abaixo de -3 só quando preciso)
const tamanhoMapa = mapa.getSize();
mapa.setMinZoom(Math.min(-3, Math.floor(2 * Math.log2(Math.min(tamanhoMapa.x / LARGURA_PADRAO, tamanhoMapa.y / ALTURA_PADRAO))) / 2));
mapa.fitBounds(LIMITES_MAPA);

// ---------- 3. Registros e regiões ----------
const todosArtigos = obterTodosArtigos();
const artigosPorId = new Map(todosArtigos.map((art) => [String(art.id), art]));
const REGIAO_GERAL = "Dagmar (Geral)";
const REGIOES_ATLAS = [REGIAO_GERAL, ...REGIOES_DAGMAR];
const mesmoNome = (a, b) => String(a || "").toLocaleLowerCase("pt-BR") === String(b || "").toLocaleLowerCase("pt-BR");
const registrosDe = (nome) => todosArtigos.filter((art) => mesmoNome(art.subregiao, nome));
const rotuloCategoria = { geografia: "Geografia", lore: "Lore", cronicas: "Crônica" };

// Marco cujo registro foi apagado (ids 2, 3 e 4 da auditoria) não oferece link morto
function artigoDoPino(pino) {
  return pino && pino.artigoId != null ? artigosPorId.get(String(pino.artigoId)) || null : null;
}

function htmlLugar(pino, noCartao = false) {
  const artigo = artigoDoPino(pino);
  const destino = artigo
    ? `<a class="lugar-ler" href="artigo.html?id=${encodeURIComponent(artigo.id)}">Ler o registro</a>`
    : `<span class="lugar-vazio">registro ainda não escrito</span>`;
  return `<span class="lugar-tipo">${configTipos[tipoDe(pino)].nome}</span>` +
    (noCartao ? `<h2 class="lugar-nome" id="lugar-nome">${escaparHTML(pino.nome)}</h2>` : `<p class="lugar-nome">${escaparHTML(pino.nome)}</p>`) +
    (pino.descricao ? `<p>${escaparHTML(pino.descricao)}</p>` : "") +
    destino;
}

// ---------- 4. Marcos no mapa e "Ir para" ----------
let selecao = null;            // { nome, pino }
let marcos = [];               // [{ pino, marcador }]
let chaveMarcos = "";
const grupos = {};
const tiposOcultos = new Set();
Object.keys(configTipos).forEach((tipo) => { grupos[tipo] = L.layerGroup().addTo(mapa); });

const selectIrParaPino = document.getElementById("select-ir-para-pino");

function pinosVisiveis() {
  const regiao = selecao ? selecao.nome : "todas";
  return obterTodosMarcadoresMapa().filter((p) => {
    const onde = p.regiaoMapa || "todas";
    return onde === "todas" || mesmoNome(onde, regiao);
  });
}

function montarMarcos(forcar = false) {
  const pinos = pinosVisiveis();
  const chave = pinos.map((p) => p.id).join(",");
  if (!forcar && chave === chaveMarcos) return;
  chaveMarcos = chave;

  Object.values(grupos).forEach((g) => g.clearLayers());
  marcos = pinos.map((pino) => {
    const marcador = L.marker(pino.coords, {
      icon: criarIconeDagmar(tipoDe(pino)),
      title: pino.nome,
      alt: pino.nome,
      riseOnHover: true,
      draggable: modoCartografoAtivo
    }).addTo(grupos[tipoDe(pino)]);
    marcador.on("click", () => modoCartografoAtivo ? abrirModalPino(pino) : selecionar(pino.nome, pino, false));
    marcador.on("dragend", () => {
      const { lat, lng } = marcador.getLatLng();
      salvarPinoLocal({ ...pino, coords: [Math.round(lat), Math.round(lng)] });
      montarMarcos(true);
    });
    return { pino, marcador };
  });

  selectIrParaPino.innerHTML = `<option value="">Escolha um marco ou região…</option>` +
    `<optgroup label="Marcos (${marcos.length})">` +
    marcos.map((m, i) => `<option value="m${i}">${escaparHTML(m.pino.nome)}</option>`).join("") +
    `</optgroup><optgroup label="Regiões">` +
    REGIOES_ATLAS.map((r) => `<option value="r${escaparHTML(r)}">${escaparHTML(r)}</option>`).join("") +
    `</optgroup>`;
}

selectIrParaPino.addEventListener("change", () => {
  const v = selectIrParaPino.value;
  if (v.startsWith("m") && marcos[v.slice(1)]) selecionar(marcos[v.slice(1)].pino.nome, marcos[v.slice(1)].pino);
  else if (v.startsWith("r")) selecionar(v.slice(1));
});

// Legenda: cada tipo é também o liga/desliga da sua camada (substitui o seletor de camadas)
const legenda = document.getElementById("legenda-atlas");
legenda.insertAdjacentHTML("beforeend", Object.entries(configTipos).map(([tipo, cfg]) =>
  `<button type="button" data-tipo="${tipo}" aria-pressed="true">${svgMarco(tipo)}<span>${cfg.rotulo}</span></button>`
).join(""));
legenda.addEventListener("click", (e) => {
  const btn = e.target.closest("button[data-tipo]");
  if (!btn) return;
  const tipo = btn.dataset.tipo;
  const ligar = tiposOcultos.has(tipo);
  ligar ? tiposOcultos.delete(tipo) : tiposOcultos.add(tipo);
  ligar ? grupos[tipo].addTo(mapa) : mapa.removeLayer(grupos[tipo]);
  btn.setAttribute("aria-pressed", String(ligar));
});
L.DomEvent.disableClickPropagation(legenda);
L.DomEvent.disableScrollPropagation(legenda);

// ---------- 5. Seleção única ----------
const listaRegioes = document.getElementById("lista-regioes");
const detalhesVazias = document.getElementById("regioes-vazias");
const listaGeo = document.getElementById("lista-geografia");
const subtituloLocais = document.getElementById("subtitulo-locais");
const cartaoLugar = document.getElementById("lugar");
const corpoLugar = document.getElementById("lugar-corpo");

function itemRegiao(nome) {
  const n = registrosDe(nome).length;
  return `<li><a href="geografia.html?regiao=${encodeURIComponent(nome)}" data-regiao="${escaparHTML(nome)}"${n ? "" : ' class="vazio"'}>` +
    `${escaparHTML(nome)}<small>${n || "–"}</small></a></li>`;
}

function montarListaRegioes() {
  const cheias = REGIOES_ATLAS.filter((r) => registrosDe(r).length);
  const vazias = REGIOES_ATLAS.filter((r) => !registrosDe(r).length);
  listaRegioes.innerHTML = cheias.map(itemRegiao).join("");
  detalhesVazias.hidden = !vazias.length;
  detalhesVazias.querySelector("summary").textContent = `Regiões ainda sem registro (${vazias.length})`;
  detalhesVazias.querySelector("ul").innerHTML = vazias.map(itemRegiao).join("");
}

document.querySelector(".regioes").addEventListener("click", (e) => {
  const link = e.target.closest("a[data-regiao]");
  if (!link) return;
  e.preventDefault();
  selecionar(link.dataset.regiao);
});

function pinoPorNome(nome) {
  const achado = marcos.find((m) => mesmoNome(m.pino.nome, nome));
  return achado ? achado.pino : null;
}

// nome: lugar ou região; pino: o marco correspondente, se houver; mover: centrar o mapa nele
function selecionar(nome, pino, mover = true) {
  selecao = nome ? { nome, pino: null } : null;
  montarMarcos();
  if (selecao) selecao.pino = (pino && marcos.some((m) => m.pino === pino)) ? pino : pinoPorNome(nome);
  pino = selecao && selecao.pino;

  // Marco ativo e balão (o balão só no computador; no celular o cartão faz o papel)
  fechandoBalao = true;
  mapa.closePopup();
  fechandoBalao = false;
  marcos.forEach(({ pino: p, marcador }) => {
    const el = marcador.getElement();
    if (el) el.classList.toggle("ativo", p === pino);
  });
  const alvo = pino && marcos.find((m) => m.pino === pino);
  if (alvo) {
    if (mover) mapa.setView(alvo.marcador.getLatLng(), Math.max(mapa.getZoom(), -1), { animate: false });
    if (!celular.matches) {
      alvo.marcador.unbindPopup()
        .bindPopup(htmlLugar(pino), { className: "balao", maxWidth: 290, minWidth: 220, autoPanPadding: [24, 24] })
        .openPopup();
    }
  }

  // Cartão do lugar: mesmo conteúdo do balão
  cartaoLugar.hidden = !pino;
  document.body.classList.toggle("lugar-aberto", !!pino);
  if (pino) corpoLugar.innerHTML = htmlLugar(pino, true);

  // Lista de regiões e URL
  const regiao = selecao && REGIOES_ATLAS.find((r) => mesmoNome(r, selecao.nome));
  document.querySelectorAll(".regioes a[data-regiao]").forEach((a) => {
    if (mesmoNome(a.dataset.regiao, regiao)) a.setAttribute("aria-current", "true");
    else a.removeAttribute("aria-current");
  });
  if (regiao && !listaRegioes.querySelector(`[aria-current]`)) detalhesVazias.open = true;
  window.history.replaceState({}, "", regiao ? `geografia.html?regiao=${encodeURIComponent(regiao)}` : "geografia.html");

  // Registros da seleção (ou todos os de geografia, sem seleção)
  const registros = selecao ? registrosDe(selecao.nome) : todosArtigos.filter((a) => a.categoria === "geografia");
  subtituloLocais.textContent = selecao ? `Registros de ${selecao.nome}` : "Registros de geografia";
  listaGeo.innerHTML = registros.length
    ? registros.map((art) => `
        <li>
          <a href="artigo.html?id=${encodeURIComponent(art.id)}">${escaparHTML(art.titulo)}<span>${rotuloCategoria[art.categoria] || escaparHTML(art.categoria)}</span></a>
          ${art.resumo ? `<p>${escaparHTML(art.resumo)}</p>` : ""}
        </li>`).join("")
    : `<li class="vazio">Nenhum registro de ${escaparHTML(selecao.nome)} ainda.</li>`;
}

// Fechar o balão no X desfaz a seleção inteira, como o X do cartão
let fechandoBalao = false;
mapa.on("popupclose", () => { if (!fechandoBalao) selecionar(null); });
document.getElementById("lugar-fechar").addEventListener("click", () => selecionar(null));
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !document.querySelector("dialog[open]") && !cartaoLugar.hidden && celular.matches) selecionar(null);
});

// ---------- 6. Modo Cartógrafo (criar marcos + publicação no GitHub) ----------
let modoCartografoAtivo = false;
let pinoEditando = null; // null = marco novo

const btnModoCartografo = document.getElementById("btn-modo-cartografo");
const painelCartografo = document.getElementById("painel-cartografo");
const modalNovoPino = document.getElementById("modal-novo-pino");
const formNovoPino = document.getElementById("form-novo-pino");
const selectRegiaoModal = document.getElementById("pino-regiao-mapa");
const selectArtigoModal = document.getElementById("pino-artigo");

selectRegiaoModal.innerHTML = `<option value="todas">Mapa geral (sempre visível)</option>` +
  REGIOES_DAGMAR.map((r) => `<option value="${escaparHTML(r)}">Só ao escolher ${escaparHTML(r)}</option>`).join("");
selectArtigoModal.innerHTML += todosArtigos.map((art) =>
  `<option value="${escaparHTML(art.id)}">${escaparHTML(rotuloCategoria[art.categoria] || art.categoria)}: ${escaparHTML(art.titulo)}</option>`
).join("");

function definirCartografo(ativo) {
  modoCartografoAtivo = ativo;
  btnModoCartografo.setAttribute("aria-pressed", String(ativo));
  btnModoCartografo.querySelector("span").textContent = ativo ? "Sair do cartógrafo" : "Modo cartógrafo";
  painelCartografo.hidden = !ativo;
  montarMarcos(true); // liga ou desliga o arraste dos marcos
}

// Diálogo de confirmação/aviso, mesmo padrão da Escrivaninha: promessa com o valor do botão
function perguntar(titulo, texto, botoes) {
  const dlg = document.getElementById("dlg");
  document.getElementById("dlg-titulo").textContent = titulo;
  document.getElementById("dlg-corpo").textContent = texto;
  document.getElementById("dlg-acoes").innerHTML = botoes.map((b) =>
    `<button class="btn${b.pub ? " pub" : ""}" value="${b.valor}">${escaparHTML(b.texto)}</button>`).join("");
  dlg.returnValue = "";
  dlg.showModal();
  dlg.querySelector(`button[value="${(botoes.find((b) => b.foco) || botoes[0]).valor}"]`).focus();
  return new Promise((ok) => dlg.addEventListener("close", () => ok(dlg.returnValue), { once: true }));
}

function ativarCartografo() {
  if (modoReguaAtivo) alternarRegua();
  definirCartografo(true);
}

const dlgSenha = document.getElementById("dlg-senha");
const campoSenha = document.getElementById("senha-cartografo");
const erroSenha = document.getElementById("erro-senha-cartografo");

btnModoCartografo.addEventListener("click", () => {
  if (modoCartografoAtivo) return definirCartografo(false);
  if (sessionStorage.getItem("dagmar_mestre_ok") === "true") return ativarCartografo();
  campoSenha.value = "";
  campoSenha.removeAttribute("aria-invalid");
  erroSenha.hidden = true;
  dlgSenha.showModal();
  campoSenha.focus();
});

document.getElementById("form-senha-cartografo").addEventListener("submit", (e) => {
  e.preventDefault();
  if (campoSenha.value === SENHA_CARTOGRAFO) {
    sessionStorage.setItem("dagmar_mestre_ok", "true");
    dlgSenha.close();
    ativarCartografo();
    return;
  }
  erroSenha.textContent = campoSenha.value ? "Senha incorreta. Confira e tente de novo." : "Digite a senha.";
  erroSenha.hidden = false;
  campoSenha.setAttribute("aria-invalid", "true");
  campoSenha.select();
});
document.getElementById("btn-senha-cancelar").addEventListener("click", () => dlgSenha.close());

function salvarPinoLocal(pino) {
  const salvosLocais = JSON.parse(localStorage.getItem("dagmar_marcadores_mapa")) || [];
  const i = salvosLocais.findIndex((p) => p.id === pino.id);
  i >= 0 ? salvosLocais[i] = pino : salvosLocais.push(pino);
  localStorage.setItem("dagmar_marcadores_mapa", JSON.stringify(salvosLocais));
}

// pino = marco existente (editar) ou { coords } de um clique vazio (novo)
function abrirModalPino(pino) {
  pinoEditando = pino.id ? pino : null;
  formNovoPino.reset();
  document.getElementById("modal-pino-titulo").textContent = pinoEditando ? "Editar marco" : "Cravar novo marco";
  document.getElementById("btn-apagar-pino").hidden = !pinoEditando;
  document.getElementById("pino-y").value = pino.coords[0];
  document.getElementById("pino-x").value = pino.coords[1];
  if (pinoEditando) {
    document.getElementById("pino-nome").value = pino.nome;
    document.getElementById("pino-tipo").value = tipoDe(pino);
    document.getElementById("pino-descricao").value = pino.descricao || "";
    selectRegiaoModal.value = pino.regiaoMapa || "todas";
    // registro apagado não está na lista: fica "nenhum", e o marco mostra "registro ainda não escrito"
    selectArtigoModal.value = pino.artigoId != null && selectArtigoModal.querySelector(`option[value="${pino.artigoId}"]`) ? String(pino.artigoId) : "";
  } else {
    const regiao = selecao && REGIOES_DAGMAR.find((r) => mesmoNome(r, selecao.nome));
    selectRegiaoModal.value = regiao || "todas";
  }
  modalNovoPino.hidden = false;
  document.getElementById("pino-nome").focus();
}

function fecharModalNovoPino() {
  modalNovoPino.hidden = true;
  pinoEditando = null;
}
document.getElementById("btn-cancelar-pino").addEventListener("click", fecharModalNovoPino);
modalNovoPino.addEventListener("keydown", (e) => { if (e.key === "Escape") fecharModalNovoPino(); });

document.getElementById("btn-apagar-pino").addEventListener("click", async () => {
  if (!pinoEditando) return;
  const r = await perguntar(`Apagar “${pinoEditando.nome}”?`, "O marco some do mapa neste navegador agora, e do site quando você publicar no GitHub.",
    [{ valor: "nao", texto: "Cancelar", foco: true }, { valor: "sim", texto: "Apagar marco", pub: true }]);
  if (r !== "sim" || !pinoEditando) return;
  salvarPinoLocal({ ...pinoEditando, removido: true });
  fecharModalNovoPino();
  montarMarcos(true);
  selecionar(null);
});

formNovoPino.addEventListener("submit", (e) => {
  e.preventDefault();
  const artigoVal = selectArtigoModal.value;
  const pino = {
    id: pinoEditando ? pinoEditando.id : Date.now(),
    regiaoMapa: selectRegiaoModal.value,
    nome: document.getElementById("pino-nome").value.trim(),
    tipo: document.getElementById("pino-tipo").value,
    coords: [Math.round(Number(document.getElementById("pino-y").value)), Math.round(Number(document.getElementById("pino-x").value))],
    descricao: document.getElementById("pino-descricao").value.trim(),
    artigoId: artigoVal ? Number(artigoVal) : null
  };
  salvarPinoLocal(pino);
  fecharModalNovoPino();
  montarMarcos(true);
  selecionar(pino.nome, pino, false);
});

function gerarConteudoDadosMapaJs() {
  const todosPinos = obterTodosMarcadoresMapa();
  return `// =========================================================================
// BASE OFICIAL DE MARCADORES DO ATLAS DE DAGMAR
// =========================================================================
const marcadoresIniciaisMapa = ${JSON.stringify(todosPinos, null, 2)};

function obterTodosMarcadoresMapa() {
  const salvosLocais = JSON.parse(localStorage.getItem("dagmar_marcadores_mapa")) || [];
  // editados neste navegador substituem o oficial de mesmo id; marcos apagados ficam com removido: true até publicar
  const porId = new Map(marcadoresIniciaisMapa.map((p) => [p.id, p]));
  salvosLocais.forEach((p) => porId.set(p.id, p));
  return [...porId.values()].filter((p) => !p.removido);
}
`;
}

const statusPinos = document.getElementById("status-pinos-gh");
function avisoCartografo(texto, erro = false) {
  statusPinos.textContent = texto;
  statusPinos.classList.toggle("erro", erro);
}

// Publicação direta de todos os marcos em js/dados-mapa.js via API do GitHub
document.getElementById("btn-publicar-pinos-gh").addEventListener("click", async () => {
  const token = localStorage.getItem("dagmar_gh_token");
  if (!token) {
    avisoCartografo("Configure o token do GitHub primeiro na Escrivaninha (editor.html).", true);
    return;
  }
  avisoCartografo("Enviando os marcos para js/dados-mapa.js…");

  try {
    const conteudoArquivo = gerarConteudoDadosMapaJs();
    const apiUrl = `https://api.github.com/repos/${GITHUB_OWNER}/${GITHUB_REPO}/contents/js/dados-mapa.js`;
    const headers = {
      "Authorization": `Bearer ${token}`,
      "Accept": "application/vnd.github+json",
      "Content-Type": "application/json"
    };

    const getResp = await fetch(`${apiUrl}?ref=${GITHUB_BRANCH}`, { headers });
    const fileData = getResp.ok ? await getResp.json() : {};

    const bytes = new TextEncoder().encode(conteudoArquivo);
    let binString = "";
    bytes.forEach((b) => binString += String.fromCharCode(b));

    const putResp = await fetch(apiUrl, {
      method: "PUT",
      headers,
      body: JSON.stringify({
        message: "Atualiza marcadores do mapa de Dagmar",
        content: btoa(binString),
        sha: fileData.sha,
        branch: GITHUB_BRANCH
      })
    });

    if (!putResp.ok) {
      const err = await putResp.json();
      throw new Error(err.message || "Falha ao enviar os marcos para o GitHub.");
    }

    localStorage.removeItem("dagmar_marcadores_mapa");
    avisoCartografo("Marcos publicados no GitHub. O mapa do site atualiza em cerca de 45 segundos.");
  } catch (err) {
    avisoCartografo(`Erro: ${err.message}`, true);
  }
});

// Gera e baixa o arquivo js/dados-mapa.js (cópia manual)
document.getElementById("btn-baixar-dados-mapa").addEventListener("click", () => {
  const blob = new Blob([gerarConteudoDadosMapaJs()], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "dados-mapa.js";
  document.body.appendChild(a);
  a.click();
  setTimeout(() => {
    a.remove();
    URL.revokeObjectURL(url);
  }, 1000);
});

document.getElementById("btn-limpar-pinos-locais").addEventListener("click", async () => {
  const salvosLocais = JSON.parse(localStorage.getItem("dagmar_marcadores_mapa")) || [];
  if (salvosLocais.length === 0) {
    perguntar("Nada a limpar", "Não há marcos locais salvos neste navegador.", [{ valor: "ok", texto: "Entendi" }]);
    return;
  }
  const n = salvosLocais.length;
  const r = await perguntar(`Descartar ${n} ${n === 1 ? "marco local" : "marcos locais"}?`,
    "Saem só deste navegador. Publique no GitHub antes se quiser mantê-los no site.",
    [{ valor: "nao", texto: "Cancelar", foco: true }, { valor: "sim", texto: "Descartar", pub: true }]);
  if (r === "sim") {
    localStorage.removeItem("dagmar_marcadores_mapa");
    montarMarcos(true);
    selecionar(null);
  }
});

// ---------- 7. Régua de distância + captura de coordenadas ----------
let modoReguaAtivo = false;
let pontosRegua = [];
const camadaRegua = L.layerGroup().addTo(mapa);

const btnAlternarRegua = document.getElementById("btn-alternar-regua");
const btnLimparRegua = document.getElementById("btn-limpar-regua");
const statusFerramenta = document.getElementById("status-ferramenta-mapa");
const textoCoord = document.getElementById("coord-clicada");
const divMapa = document.getElementById("atlas-mapa");

function limparTracadoRegua() {
  pontosRegua = [];
  camadaRegua.clearLayers();
  btnLimparRegua.hidden = true;
  if (modoReguaAtivo) textoCoord.textContent = "Régua ativa: clique nos pontos da rota.";
}

function registrarPontoRegua(latlng) {
  const y = Math.round(latlng.lat);
  const x = Math.round(latlng.lng);

  pontosRegua.push([y, x]);
  btnLimparRegua.hidden = false;
  camadaRegua.clearLayers();

  pontosRegua.forEach((pt, idx) => {
    L.circleMarker(pt, {
      radius: idx === 0 ? 7 : 5,
      color: "#2a1d15",
      weight: 1.6,
      fillColor: idx === 0 ? "#6d1a12" : "#ead9b5",
      fillOpacity: 1
    }).addTo(camadaRegua);
  });

  if (pontosRegua.length >= 2) {
    L.polyline(pontosRegua, { color: "#6d1a12", weight: 2.5, dashArray: "8, 6" }).addTo(camadaRegua);

    let pixelsTotais = 0;
    for (let i = 1; i < pontosRegua.length; i++) {
      const dy = pontosRegua[i][0] - pontosRegua[i - 1][0];
      const dx = pontosRegua[i][1] - pontosRegua[i - 1][1];
      pixelsTotais += Math.sqrt(dx * dx + dy * dy);
    }
    const milhas = Math.round(pixelsTotais * MILHAS_POR_PIXEL);
    const diasViagem = (milhas / MILHAS_POR_DIA_MARCHA).toFixed(1).replace(".", ",");
    textoCoord.textContent = `Distância (${pontosRegua.length} pontos): cerca de ${milhas} milhas, ${diasViagem} dias de marcha.`;
  } else {
    textoCoord.textContent = `Ponto inicial [${y}, ${x}] marcado. Clique no próximo ponto.`;
  }
}

function alternarRegua() {
  modoReguaAtivo = !modoReguaAtivo;
  btnAlternarRegua.setAttribute("aria-pressed", String(modoReguaAtivo));
  divMapa.classList.toggle("modo-regua", modoReguaAtivo);

  if (modoReguaAtivo) {
    if (modoCartografoAtivo) definirCartografo(false);
    // Sem arrasto: o clique nunca vira "mãozinha"
    mapa.dragging.disable();
    btnAlternarRegua.querySelector("span").textContent = "Régua ativa";
    statusFerramenta.textContent = "Clique nos pontos da rota. Use a roda do mouse para zoom ou desligue a régua para arrastar.";
    textoCoord.textContent = "Aguardando o primeiro ponto.";
  } else {
    mapa.dragging.enable();
    btnAlternarRegua.querySelector("span").textContent = "Medir distância";
    statusFerramenta.textContent = "Clique no mapa para obter a coordenada [Y, X].";
    limparTracadoRegua();
    textoCoord.textContent = "";
  }
}

btnAlternarRegua.addEventListener("click", alternarRegua);
btnLimparRegua.addEventListener("click", limparTracadoRegua);

// Captura imediata ao pressionar o botão esquerdo/toque quando a régua está ligada
divMapa.addEventListener("pointerdown", (e) => {
  if (!modoReguaAtivo || e.button !== 0) return;
  if (e.target.closest(".leaflet-control")) return; // zoom e atribuição
  const rect = divMapa.getBoundingClientRect();
  registrarPontoRegua(mapa.containerPointToLatLng(L.point(e.clientX - rect.left, e.clientY - rect.top)));
});

mapa.on("click", (evento) => {
  if (modoReguaAtivo) return;
  const y = Math.round(evento.latlng.lat);
  const x = Math.round(evento.latlng.lng);
  if (modoCartografoAtivo) return abrirModalPino({ coords: [y, x] });
  textoCoord.textContent = `Coordenada clicada: [${y}, ${x}]`;
});

// ---------- 8. Tela cheia ----------
const folhaMapa = document.getElementById("folha-mapa");
const btnTelaCheia = document.getElementById("btn-tela-cheia-mapa");
const atlasSecao = document.querySelector(".atlas");

function alternarTelaCheiaMapa(forcarEstado = null) {
  const ativar = forcarEstado !== null ? forcarEstado : !atlasSecao.classList.contains("tela-cheia");
  atlasSecao.classList.toggle("tela-cheia", ativar);
  btnTelaCheia.setAttribute("aria-pressed", String(ativar));
  btnTelaCheia.querySelector("span").textContent = ativar ? "Sair da tela cheia" : "Tela cheia";
  document.body.style.overflow = ativar ? "hidden" : "";
  mapa.invalidateSize();
}

btnTelaCheia.addEventListener("click", () => alternarTelaCheiaMapa());
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && atlasSecao.classList.contains("tela-cheia") && modalNovoPino.hidden && !document.querySelector("dialog[open]")) alternarTelaCheiaMapa(false);
});

// ---------- 9. Início: ?regiao= (deep link) ----------
montarMarcos(true);
montarListaRegioes();
const regiaoInicial = new URLSearchParams(window.location.search).get("regiao");
const regiaoValida = REGIOES_ATLAS.find((r) => mesmoNome(r, regiaoInicial));
selecionar(regiaoValida || null, null, true);
// Sem marco selecionado, o mapa abre inteiro
if (!selecao || !selecao.pino) mapa.fitBounds(LIMITES_MAPA);
celular.addEventListener("change", () => { if (selecao) selecionar(selecao.nome, selecao.pino, false); });

// Autoverificação (só em localhost): marco com registro apagado não gera link
if (/^(localhost|127\.0\.0\.1)$/.test(location.hostname)) {
  console.assert(artigoDoPino({ artigoId: 999999 }) === null, "atlas: artigo inexistente deveria ser null");
  console.assert(!htmlLugar({ nome: "X", tipo: "ruina", artigoId: 999999 }).includes("<a "), "atlas: link morto no marco");
  console.assert(htmlLugar({ nome: "X", tipo: "ruina", artigoId: 999999 }).includes("registro ainda não escrito"), "atlas: falta aviso");
}
