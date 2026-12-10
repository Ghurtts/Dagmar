// =========================================================================
// ESCRIVANINHA DO GUARDIÃO: interface do editor (editor.html)
// Depende de: dados*.js (obterTodosArtigos, artigosIniciais, REGIOES_DAGMAR,
// ESTADO_CAMPANHA_DAGMAR, DADOS_IMORTAIS, DADOS_FACCOES, ERAS_DAGMAR, marcosCronologiaIniciais),
// layout.js (TIPOS_EVENTO), formatador.js e escrivaninha-publicar.js.
// O texto é guardado na sintaxe do formatador; a prévia usa o mesmo formatador
// do site, então o que se vê na prévia é o que será publicado.
// =========================================================================
// A senha fica no código público por decisão do dono do site: é só uma porta,
// publicar exige o token do GitHub guardado neste navegador.
const SENHA_CORRETA = "dagmar2026";
const CHAVE_SESSAO = "dagmar_mestre_ok";
const CHAVE_TOKEN = "dagmar_gh_token";
const CHAVE_RASCUNHOS = "dagmar_artigos";
const CHAVE_IMAGENS = "dagmar_imagens_pendentes"; // { "img/registros/x.webp": "data:image/webp;base64,..." }
const LARGURA_MAX_IMAGEM = 1600;

const $ = (id) => document.getElementById(id);
const esc = (t) => String(t ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const lerJSON = (chave, padrao) => { try { return JSON.parse(localStorage.getItem(chave)) || padrao; } catch (e) { return padrao; } };
const rascunhos = () => lerJSON(CHAVE_RASCUNHOS, []);
const imagensPendentes = () => lerJSON(CHAVE_IMAGENS, {});
const RE_FIGURA = /^!\[([^\]]*)\]\(([^\s)]+)\)$/;

const texto = $("conteudo");
const formRegistro = $("form-registro");
let idAtual = null;          // null = registro novo ainda não salvo
let instantaneo = "";        // formulário como estava na última gravação, para saber se há alterações
let instantaneoEstado = "";

// ---------- Diálogo de confirmação (promessa com o valor do botão escolhido) ----------
function perguntar(titulo, corpoHTML, botoes) {
  const dlg = $("dlg");
  $("dlg-titulo").textContent = titulo;
  $("dlg-corpo").innerHTML = corpoHTML;
  $("dlg-acoes").innerHTML = botoes.map(b =>
    `<button class="btn${b.pub ? " pub" : ""}" value="${b.valor}">${esc(b.texto)}</button>`).join("");
  dlg.returnValue = "";
  dlg.showModal();
  dlg.querySelector(`button[value="${(botoes.find(b => b.foco) || botoes[0]).valor}"]`).focus();
  return new Promise(ok => dlg.addEventListener("close", () => ok(dlg.returnValue), { once: true }));
}

// ---------- Avisos (progresso, sucesso, erro) ----------
function avisar(alvo, tipo, html) {
  const el = $(alvo);
  el.className = `aviso ${tipo}`;
  el.setAttribute("aria-busy", tipo === "progresso" ? "true" : "false");
  el.innerHTML = html ? `<p>${tipo === "erro" ? "<strong>Não publicado.</strong> " : ""}${html}</p>` : "";
}

// ---------- Senha e sessão ----------
function abrirPainel() {
  $("tela-login").hidden = true;
  $("painel").hidden = false;
  atualizarStatusToken();
  carregarEstado();
  renderizarLista();
  iniciarPoderes();
  const editarId = Number(new URLSearchParams(location.search).get("editarId"));
  if (editarId) carregarRegistro(editarId); else novoRegistro();
}

$("form-login").addEventListener("submit", (e) => {
  e.preventDefault();
  const campo = $("senha-mestre");
  const erro = $("erro-senha");
  if (campo.value === SENHA_CORRETA) {
    sessionStorage.setItem(CHAVE_SESSAO, "true");
    campo.value = "";
    erro.hidden = true;
    campo.removeAttribute("aria-invalid");
    abrirPainel();
    $("titulo").focus();
  } else {
    erro.textContent = campo.value ? "Senha incorreta. Confira e tente de novo." : "Digite a senha.";
    erro.hidden = false;
    campo.setAttribute("aria-invalid", "true");
    campo.select();
  }
});

$("btn-sair").addEventListener("click", async () => {
  if (!(await podeSair("Sair da escrivaninha?"))) return;
  sessionStorage.removeItem(CHAVE_SESSAO);
  history.replaceState({}, "", "editor.html");
  $("painel").hidden = true;
  $("tela-login").hidden = false;
  $("senha-mestre").focus();
});

// ---------- Chave do GitHub ----------
function atualizarStatusToken() {
  const tem = !!localStorage.getItem(CHAVE_TOKEN);
  $("status-chave").textContent = tem
    ? `Chave salva neste navegador. Publica em ${GITHUB_OWNER}/${GITHUB_REPO}, ramo ${GITHUB_BRANCH}. Cole outra para trocar.`
    : "Nenhuma chave salva. Sem ela dá para escrever e salvar rascunhos, mas não para publicar.";
  $("input-token").value = "";
}
function mostrarChave(abrir) {
  $("box-chave").hidden = !abrir;
  $("btn-chave").setAttribute("aria-expanded", String(abrir));
  if (abrir) $("input-token").focus();
}
$("btn-chave").addEventListener("click", () => mostrarChave($("box-chave").hidden));
$("btn-salvar-token").addEventListener("click", () => {
  const val = $("input-token").value.trim();
  if (!val) return $("input-token").focus();
  localStorage.setItem(CHAVE_TOKEN, val);
  atualizarStatusToken();
  mostrarChave(false);
});
function githubOuAviso(alvo) {
  const token = localStorage.getItem(CHAVE_TOKEN);
  if (token) return criarGithub(token);
  avisar(alvo, "erro", "Falta a chave do GitHub. Salve-a em “Chave do GitHub”, no topo da escrivaninha, e publique de novo.");
  mostrarChave(true);
  return null;
}

// ---------- Formulário do registro ----------
$("categoria").innerHTML = Object.entries(ARQUIVOS_CATEGORIA).map(([v, c]) => `<option value="${v}">${esc(c.nome)}</option>`).join("");
$("subregiao").innerHTML = ["Dagmar (Geral)", ...REGIOES_DAGMAR].map(r => `<option>${esc(r)}</option>`).join("");

const CAMPOS = { titulo: "titulo", categoria: "categoria", subregiao: "subregiao", campanha: "campanha", sessao: "sessao", imagem: "imagem", data: "data-registro", resumo: "resumo", textoCompleto: "conteudo" };

function lerFormulario() {
  const f = {};
  for (const [k, id] of Object.entries(CAMPOS)) f[k] = k === "textoCompleto" ? $(id).value : $(id).value.trim();
  return f;
}
function preencher(r) {
  for (const [k, id] of Object.entries(CAMPOS)) $(id).value = r[k] || "";
  if (!$("categoria").value) $("categoria").value = "cronicas";
  if (!$("subregiao").value) $("subregiao").value = "Dagmar (Geral)";
}
// Registro completo, na ordem de campos dos arquivos; campos desconhecidos de registros antigos são mantidos
function montarRegistro() {
  const f = lerFormulario();
  const original = obterTodosArtigos().find(a => a.id === idAtual) || {};
  return {
    ...original,
    id: idAtual, titulo: f.titulo, categoria: f.categoria, subregiao: f.subregiao,
    campanha: f.campanha || "Geral", sessao: f.sessao || "Registro", imagem: f.imagem,
    resumo: f.resumo, textoCompleto: f.textoCompleto, data: f.data
  };
}

const sujo = () => JSON.stringify(lerFormulario()) !== instantaneo;
const estadoSujo = () => JSON.stringify(lerFormEstado()) !== instantaneoEstado;
const publicado = (id) => artigosIniciais.find(a => a.id === id);

function marcarLimpo() { instantaneo = JSON.stringify(lerFormulario()); atualizarSituacao(); }

function atualizarSituacao(salvoAgora) {
  const s = $("situacao");
  const local = idAtual && rascunhos().some(a => a.id === idAtual);
  if (sujo()) s.textContent = "Alterações não salvas";
  else if (salvoAgora) s.textContent = `Rascunho salvo neste navegador às ${new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}`;
  else if (local) s.textContent = "Rascunho salvo neste navegador";
  else if (idAtual && publicado(idAtual)) s.textContent = "Igual ao publicado";
  else s.textContent = "Registro novo, ainda não salvo";
  s.classList.toggle("pendente", sujo());
  const titulo = $("titulo").value.trim();
  $("editando").innerHTML = idAtual || titulo
    ? `Editando <strong>${esc(titulo || "sem título")}</strong>`
    : "Novo registro";
}

// Devolve true se pode trocar de registro/sair: salva, descarta ou desiste conforme a escolha
async function podeSair(titulo) {
  if (!sujo()) return true;
  const r = await perguntar(titulo || "Há alterações não salvas",
    `<p>As alterações em <strong>${esc($("titulo").value.trim() || "registro sem título")}</strong> ainda não foram salvas.</p>`,
    [{ valor: "cancelar", texto: "Voltar ao texto", foco: true }, { valor: "descartar", texto: "Descartar alterações" }, { valor: "salvar", texto: "Salvar rascunho e seguir", pub: true }]);
  if (r === "salvar") return salvarRascunho();
  return r === "descartar";
}

function novoRegistro() {
  idAtual = null;
  preencher({ campanha: "Terras-Sem Nome", categoria: "cronicas", subregiao: "Dagmar (Geral)" });
  mostrarPrevia(false);
  avisar("aviso-registro", "", "");
  history.replaceState({}, "", "editor.html");
  marcarLimpo();
  renderizarLista();
}

function carregarRegistro(id) {
  const alvo = obterTodosArtigos().find(a => a.id === id);
  if (!alvo) { avisar("aviso-lista", "erro", "Esse registro não existe mais neste navegador."); return novoRegistro(); }
  idAtual = alvo.id;
  preencher({ ...alvo, textoCompleto: alvo.textoCompleto || alvo.resumo || "" });
  mostrarPrevia(false);
  avisar("aviso-registro", "", "");
  history.replaceState({}, "", `editor.html?editarId=${alvo.id}`);
  marcarLimpo();
  renderizarLista();
}

$("btn-novo").addEventListener("click", async () => {
  if (await podeSair()) { novoRegistro(); $("titulo").focus(); }
});

function salvarRascunho() {
  if (!formRegistro.reportValidity()) return false;
  if (!idAtual) idAtual = Date.now();
  const registro = montarRegistro();
  const lista = rascunhos().filter(a => a.id !== registro.id);
  lista.unshift(registro);
  try {
    localStorage.setItem(CHAVE_RASCUNHOS, JSON.stringify(lista));
  } catch (e) {
    avisar("aviso-registro", "erro", "O navegador está sem espaço para guardar o rascunho. Publique ou apague rascunhos com imagens e tente de novo.");
    return false;
  }
  history.replaceState({}, "", `editor.html?editarId=${registro.id}`);
  marcarLimpo();
  atualizarSituacao(true);
  renderizarLista();
  return true;
}
formRegistro.addEventListener("submit", (e) => { e.preventDefault(); salvarRascunho(); });
formRegistro.addEventListener("input", () => atualizarSituacao());

window.addEventListener("beforeunload", (e) => {
  if (!$("painel").hidden && (sujo() || estadoSujo() || Object.keys(TIPOS_PODER).some(poderSujo))) { e.preventDefault(); e.returnValue = ""; }
});

// ---------- Barra de formatação: só a sintaxe que o formatador conhece ----------
// insertText mantém o desfazer nativo do navegador; setRangeText é o plano B
function inserir(novo, inicio, fim, selIni, selFim) {
  texto.focus();
  texto.setSelectionRange(inicio, fim);
  if (!document.execCommand("insertText", false, novo)) {
    texto.setRangeText(novo, inicio, fim, "end");
    texto.dispatchEvent(new Event("input", { bubbles: true }));
  }
  if (selIni != null) texto.setSelectionRange(inicio + selIni, inicio + selFim);
}

function envolver(antes, depois, padrao) {
  const { selectionStart: i, selectionEnd: f, value: v } = texto;
  const sel = v.slice(i, f) || padrao;
  inserir(antes + sel + depois, i, f, antes.length, antes.length + sel.length);
}

// Linhas inteiras tocadas pela seleção
function linhasSelecionadas() {
  const v = texto.value;
  const inicio = v.lastIndexOf("\n", texto.selectionStart - 1) + 1;
  let fim = v.indexOf("\n", Math.max(texto.selectionEnd - (texto.selectionEnd > texto.selectionStart && v[texto.selectionEnd - 1] === "\n" ? 1 : 0), texto.selectionStart));
  if (fim < 0) fim = v.length;
  return { inicio, fim, linhas: v.slice(inicio, fim).split("\n") };
}
const RE_PREFIXO = /^(#{2,3} |> |[-*] |\d+\. )/;

function prefixar(fazPrefixo) {
  const { inicio, fim, linhas } = linhasSelecionadas();
  const novo = linhas.map((l, n) => l.trim() === "" ? l : fazPrefixo(n) + l.replace(RE_PREFIXO, "")).join("\n");
  inserir(novo, inicio, fim);
}

// Bloco solto: garante linha própria antes e depois
function inserirBloco(bloco, selIni, selFim) {
  const { selectionEnd: f, value: v } = texto;
  const i = f; // insere depois da seleção, sem apagá-la
  const antes = i > 0 && v[i - 1] !== "\n" ? "\n" : "";
  const depois = v[f] && v[f] !== "\n" ? "\n" : "";
  const novo = antes + bloco + depois;
  inserir(novo, i, f, antes.length + (selIni ?? bloco.length), antes.length + (selFim ?? bloco.length));
}

const ACOES = {
  negrito: () => envolver("**", "**", "texto"),
  italico: () => envolver("*", "*", "texto"),
  lista: () => prefixar(() => "- "),
  numerada: () => prefixar(n => `${n + 1}. `),
  citacao: () => prefixar(() => "> "),
  tabela: () => inserirBloco("| Coluna | Coluna |\n|---|---|\n| valor | valor |", 2, 8),
  divisao: () => inserirBloco("---"),
  wiki: () => envolver("[[", "]]", "Título do registro"),
  imagem: () => abrirDialogoImagem(),
  limpar: () => {
    const { inicio, fim, linhas } = linhasSelecionadas();
    const novo = linhas.map(l => l.replace(RE_PREFIXO, "").replace(/\*\*(.+?)\*\*/g, "$1").replace(/\*(.+?)\*/g, "$1").replace(/\[\[(?:[^\]|]*\|)?([^\]]+)\]\]/g, "$1")).join("\n");
    inserir(novo, inicio, fim);
  },
  desfazer: () => { texto.focus(); document.execCommand("undo"); }
};
document.querySelector(".barra").addEventListener("click", (e) => {
  const b = e.target.closest("button[data-acao]");
  if (b) { ACOES[b.dataset.acao](); atualizarSituacao(); refletirBloco(); }
});
$("bloco").addEventListener("change", (e) => {
  prefixar(() => e.target.value);
  atualizarSituacao();
});
// O seletor mostra o estilo da linha onde está o cursor
function refletirBloco() {
  const linha = linhasSelecionadas().linhas[0] || "";
  $("bloco").value = linha.startsWith("### ") ? "### " : linha.startsWith("## ") ? "## " : "";
}
["keyup", "click", "focus"].forEach(ev => texto.addEventListener(ev, refletirBloco));
texto.addEventListener("keydown", (e) => {
  if (!(e.ctrlKey || e.metaKey)) return;
  const k = e.key.toLowerCase();
  if (k === "b") { e.preventDefault(); ACOES.negrito(); }
  else if (k === "i") { e.preventDefault(); ACOES.italico(); }
  else if (k === "s") { e.preventDefault(); salvarRascunho(); }
});

// ---------- Prévia: o mesmo formatador do site ----------
function htmlPrevia(bruto) {
  let { html } = formatarTexto(bruto, obterTodosArtigos());
  // Imagens ainda não publicadas aparecem a partir da cópia guardada no navegador
  for (const [caminho, dados] of Object.entries(imagensPendentes())) html = html.split(`src="${caminho}"`).join(`src="${dados}"`);
  return html.replace(/ loading="lazy"/g, "");
}
// Em tela larga a prévia fica ao lado do texto e acompanha a digitação; no estreito é o botão que alterna
const LADO_A_LADO = matchMedia("(min-width: 1100px)");
const desenharPrevia = () => { $("previa").innerHTML = htmlPrevia(texto.value) || '<p class="nota">Nada escrito ainda.</p>'; };
function mostrarPrevia(ligar) {
  const lado = LADO_A_LADO.matches;
  ligar = ligar && !lado;
  if (ligar || lado) desenharPrevia();
  $("previa").hidden = !ligar && !lado;
  texto.hidden = ligar;
  $("btn-previa").setAttribute("aria-pressed", String(ligar));
  $("btn-previa").textContent = ligar ? "Voltar a escrever" : "Pré-visualizar";
  document.querySelectorAll(".barra button, .barra select").forEach(b => { b.disabled = ligar; });
}
$("btn-previa").addEventListener("click", () => mostrarPrevia(texto.hidden === false));
LADO_A_LADO.addEventListener("change", () => mostrarPrevia(false));
let esperaPrevia;
texto.addEventListener("input", () => {
  if (!LADO_A_LADO.matches) return;
  clearTimeout(esperaPrevia);
  esperaPrevia = setTimeout(desenharPrevia, 150);
});

// ---------- Imagens: reduz no navegador, guarda até publicar ----------
let imagemPreparada = null; // { blob, dataURL, ext }
let linhaImagem = null;     // { inicio, fim, url } quando o cursor está numa imagem existente

function abrirDialogoImagem() {
  const { inicio, fim, linhas } = linhasSelecionadas();
  const m = linhas.length === 1 && linhas[0].trim().match(RE_FIGURA);
  linhaImagem = m ? { inicio, fim, url: m[2] } : null;
  imagemPreparada = null;
  $("form-imagem").reset();
  $("img-titulo").textContent = m ? "Trocar imagem" : "Inserir imagem";
  $("img-inserir").textContent = m ? "Salvar imagem" : "Inserir imagem";
  $("img-remover").hidden = !m;
  $("img-legenda").value = m ? m[1] : "";
  $("img-amostra").hidden = true;
  $("img-nome").textContent = "Nenhum arquivo escolhido";
  $("img-info").textContent = m ? `Imagem atual: ${m[2]}. Escolha outro arquivo para trocar.` : "Será reduzida para no máximo 1600 px de largura antes de ser guardada.";
  $("img-erro").hidden = true;
  $("dlg-imagem").showModal();
}

function erroImagem(msg) { $("img-erro").textContent = msg; $("img-erro").hidden = !msg; }

async function reduzirImagem(arquivo) {
  const bmp = await createImageBitmap(arquivo);
  const escala = Math.min(1, LARGURA_MAX_IMAGEM / bmp.width);
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bmp.width * escala);
  canvas.height = Math.round(bmp.height * escala);
  canvas.getContext("2d").drawImage(bmp, 0, 0, canvas.width, canvas.height);
  const emBlob = (tipo, q) => new Promise(ok => canvas.toBlob(ok, tipo, q));
  let blob = await emBlob("image/webp", 0.82);
  if (!blob || blob.type !== "image/webp") blob = await emBlob("image/jpeg", 0.85); // Safari antigo não gera WebP
  const dataURL = await new Promise(ok => { const r = new FileReader(); r.onload = () => ok(r.result); r.readAsDataURL(blob); });
  return { blob, dataURL, ext: blob.type === "image/webp" ? "webp" : "jpg", largura: canvas.width, altura: canvas.height };
}

$("img-arquivo").addEventListener("change", async (e) => {
  const arquivo = e.target.files[0];
  imagemPreparada = null;
  erroImagem("");
  $("img-amostra").hidden = true;
  $("img-nome").textContent = arquivo ? arquivo.name : "Nenhum arquivo escolhido";
  if (!arquivo) return;
  $("img-info").textContent = "Reduzindo a imagem…";
  $("img-inserir").disabled = true;
  try {
    if (!arquivo.type.startsWith("image/")) throw new Error();
    imagemPreparada = await reduzirImagem(arquivo);
    $("img-amostra").innerHTML = `<img src="${imagemPreparada.dataURL}" alt="Amostra da imagem escolhida">`;
    $("img-amostra").hidden = false;
    $("img-info").textContent = `${imagemPreparada.largura} × ${imagemPreparada.altura} px, ${imagemPreparada.ext.toUpperCase()}, ${Math.round(imagemPreparada.blob.size / 1024)} KB. Vai para img/registros/ quando você publicar.`;
  } catch (err) {
    $("img-info").textContent = "";
    erroImagem("Não consegui ler este arquivo. Use uma imagem JPG, PNG ou WebP.");
  } finally {
    $("img-inserir").disabled = false;
  }
});

const slug = (t) => t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "imagem";

$("form-imagem").addEventListener("submit", (e) => {
  e.preventDefault();
  // A legenda vira texto alternativo e legenda; "]" e quebras quebrariam a sintaxe ![legenda](url)
  const legenda = $("img-legenda").value.replace(/[\]\n]/g, "").trim();
  if (!imagemPreparada && !linhaImagem) return erroImagem("Escolha um arquivo de imagem.");
  if (!legenda) { $("img-legenda").focus(); return erroImagem("Escreva a legenda: ela também é o texto alternativo da imagem."); }
  let url = linhaImagem && linhaImagem.url;
  if (imagemPreparada) {
    url = `img/registros/${slug(legenda)}-${Date.now().toString(36)}.${imagemPreparada.ext}`;
    const pend = imagensPendentes();
    pend[url] = imagemPreparada.dataURL;
    try {
      localStorage.setItem(CHAVE_IMAGENS, JSON.stringify(pend));
    } catch (err) {
      return erroImagem("O navegador está sem espaço para guardar a imagem até a publicação. Publique os registros com imagens pendentes e tente de novo.");
    }
  }
  $("dlg-imagem").close();
  const linha = `![${legenda}](${url})`;
  if (linhaImagem) inserir(linha, linhaImagem.inicio, linhaImagem.fim);
  else inserirBloco(linha);
  atualizarSituacao();
});
$("img-legenda").addEventListener("input", () => erroImagem(""));
$("img-cancelar").addEventListener("click", () => $("dlg-imagem").close());
$("img-remover").addEventListener("click", () => {
  $("dlg-imagem").close();
  const v = texto.value;
  const fim = v[linhaImagem.fim] === "\n" ? linhaImagem.fim + 1 : linhaImagem.fim;
  inserir("", linhaImagem.inicio, fim);
  atualizarSituacao();
});

// Imagens guardadas que nenhum rascunho usa mais são esquecidas
function limparImagensOrfas() {
  const usados = rascunhos().map(a => a.textoCompleto || "").join("\n") + texto.value;
  const pend = imagensPendentes();
  for (const c of Object.keys(pend)) if (!usados.includes(c)) delete pend[c];
  localStorage.setItem(CHAVE_IMAGENS, JSON.stringify(pend));
}

// ---------- Publicar SÓ o registro aberto ----------
const NOMES_MUDANCA = { adicionado: "Registro novo no site", alterado: "Altera o registro publicado", removido: "Remove o registro do site", igual: "Nada muda no arquivo" };

function atualizarMemoria(registro, idRemovido) {
  const idx = artigosIniciais.findIndex(a => a.id === (registro ? registro.id : idRemovido));
  if (registro && idx >= 0) artigosIniciais[idx] = registro;
  else if (registro) artigosIniciais.unshift(registro);
  else if (idx >= 0) artigosIniciais.splice(idx, 1);
}
function tirarDosRascunhos(id) {
  localStorage.setItem(CHAVE_RASCUNHOS, JSON.stringify(rascunhos().filter(a => a.id !== id)));
}
function linkCommit(resp) {
  const url = resp && resp.commit && resp.commit.html_url;
  return url ? ` <a href="${esc(url)}" target="_blank" rel="noopener">Ver a alteração no GitHub</a>.` : "";
}

$("btn-publicar").addEventListener("click", async () => {
  if (!salvarRascunho()) return; // o rascunho fica guardado mesmo que a publicação falhe
  const gh = githubOuAviso("aviso-registro");
  if (!gh) return;
  const registro = montarRegistro();
  const destino = ARQUIVOS_CATEGORIA[registro.categoria];
  const anterior = publicado(registro.id);
  const origem = anterior && anterior.categoria !== registro.categoria ? ARQUIVOS_CATEGORIA[anterior.categoria] : null;
  const imagens = Object.keys(imagensPendentes()).filter(c => registro.textoCompleto.includes(`(${c})`));
  const btn = $("btn-publicar");

  btn.disabled = true;
  try {
    avisar("aviso-registro", "progresso", `Lendo ${destino.arquivo} no GitHub…`);
    const atual = await gh.obter(destino.arquivo);
    const previa = mesclarRegistro(atual.texto, destino.variavel, registro);
    avisar("aviso-registro", "", "");
    if (previa.mudanca === "igual" && !imagens.length && !origem) {
      avisar("aviso-registro", "sucesso", `<strong>${esc(registro.titulo)}</strong> já está publicado assim. Nada a enviar.`);
      tirarDosRascunhos(registro.id);
      atualizarMemoria(registro);
      marcarLimpo();
      return renderizarLista();
    }

    const itens = [
      `<li><span>Registro</span><div>${esc(registro.titulo)}</div></li>`,
      `<li><span>Categoria</span><div>${esc(destino.nome)}, arquivo <code>${destino.arquivo}</code></div></li>`,
      `<li><span>Mudança</span><div>${NOMES_MUDANCA[previa.mudanca]}${previa.campos.length ? `: ${esc(previa.campos.join(", "))}` : ""}</div></li>`,
      origem ? `<li><span>Também</span><div>sai de <code>${origem.arquivo}</code> (mudou de categoria)</div></li>` : "",
      imagens.length ? `<li><span>Imagens</span><div>${imagens.length} nova${imagens.length > 1 ? "s" : ""} em <code>img/registros/</code></div></li>` : ""
    ].join("");
    const ok = await perguntar("Publicar no site?",
      `<ul class="resumo-mudanca">${itens}</ul><p class="nota">Só este registro é enviado. Outros rascunhos continuam neste navegador.</p>`,
      [{ valor: "nao", texto: "Cancelar" }, { valor: "sim", texto: "Publicar", pub: true, foco: true }]);
    if (ok !== "sim") return;

    const pend = imagensPendentes();
    for (let n = 0; n < imagens.length; n++) {
      avisar("aviso-registro", "progresso", `Enviando imagem ${n + 1} de ${imagens.length}…`);
      await gh.gravar(imagens[n], pend[imagens[n]].split(",")[1], undefined, `Imagem para “${registro.titulo}”`);
      delete pend[imagens[n]];
      localStorage.setItem(CHAVE_IMAGENS, JSON.stringify(pend)); // enviada: não reenviar se o resto falhar
    }
    avisar("aviso-registro", "progresso", `Gravando ${destino.arquivo}…`);
    const verbo = previa.mudanca === "adicionado" ? "Publica" : "Atualiza";
    const resp = await gh.atualizar(destino.arquivo, t => mesclarRegistro(t, destino.variavel, registro).texto, `${verbo} ${destino.nome}: ${registro.titulo}`);
    if (origem) {
      avisar("aviso-registro", "progresso", `Tirando o registro de ${origem.arquivo}…`);
      await gh.atualizar(origem.arquivo, t => mesclarRegistro(t, origem.variavel, null, registro.id).texto, `Move para ${destino.nome}: ${registro.titulo}`);
    }

    tirarDosRascunhos(registro.id);
    atualizarMemoria(registro);
    marcarLimpo();
    renderizarLista();
    avisar("aviso-registro", "sucesso", `<strong>Publicado.</strong> “${esc(registro.titulo)}” foi gravado em <code>${destino.arquivo}</code>. O site atualiza em cerca de um minuto.${linkCommit(resp)} <a href="artigo.html?id=${registro.id}">Abrir o registro</a>.`);
  } catch (e) {
    avisar("aviso-registro", "erro", `${esc(e.message)} O rascunho continua salvo neste navegador.`);
  } finally {
    btn.disabled = false;
  }
});

// ---------- Lista de registros ----------
function situacaoDe(id) {
  const local = rascunhos().some(a => a.id === id);
  const pub = !!publicado(id);
  if (local && pub) return { classe: "alterado", texto: "Publicado, com alterações só neste navegador" };
  if (local) return { classe: "local", texto: "Rascunho local, não publicado" };
  return { classe: "publicado", texto: "Publicado" };
}

function renderizarLista() {
  const termo = $("filtro").value.trim().toLowerCase();
  const todos = obterTodosArtigos().filter(a => !termo ||
    [a.titulo, (ARQUIVOS_CATEGORIA[a.categoria] || {}).nome, a.categoria, a.subregiao].some(t => (t || "").toLowerCase().includes(termo)));
  $("lista-registros").innerHTML = todos.length ? todos.map(a => {
    const s = situacaoDe(a.id);
    const atual = a.id === idAtual ? ' aria-current="true"' : "";
    return `<li${atual}>
      <div class="info">
        <strong>${esc(a.titulo)}</strong>
        <span>${esc((ARQUIVOS_CATEGORIA[a.categoria] || {}).nome || a.categoria)} · ${esc(a.subregiao || "")}</span>
      </div>
      <span class="situacao ${s.classe}">${s.texto}</span>
      <div class="acoes-item">
        <button type="button" class="btn-texto" data-editar="${a.id}">${a.id === idAtual ? "Aberto" : "Editar"}<span class="sr"> ${esc(a.titulo)}</span></button>
        <button type="button" class="btn-texto" data-apagar="${a.id}">Apagar<span class="sr"> ${esc(a.titulo)}</span></button>
      </div>
    </li>`;
  }).join("") : `<li class="vazio">${termo ? "Nenhum registro com esse termo." : "Nenhum registro ainda."}</li>`;
}
$("filtro").addEventListener("input", renderizarLista);

$("lista-registros").addEventListener("click", async (e) => {
  const editar = e.target.closest("[data-editar]");
  const apagar = e.target.closest("[data-apagar]");
  if (editar) {
    const id = Number(editar.dataset.editar);
    if (id === idAtual) return $("titulo").focus();
    if (await podeSair()) { carregarRegistro(id); $("titulo").focus(); }
  } else if (apagar) {
    apagarRegistro(Number(apagar.dataset.apagar));
  }
});

async function apagarRegistro(id) {
  const alvo = obterTodosArtigos().find(a => a.id === id);
  if (!alvo) return;
  const pub = publicado(id);
  const local = rascunhos().some(a => a.id === id);
  const destino = pub && ARQUIVOS_CATEGORIA[pub.categoria];
  const titulo = esc(alvo.titulo);

  const escolha = pub
    ? await perguntar(`Apagar “${alvo.titulo}”?`,
      `<p>Apagar do site remove o registro de <code>${destino.arquivo}</code> no GitHub. Links para ele deixam de funcionar.</p>${local ? "<p>Também dá para descartar só as alterações guardadas neste navegador e manter o publicado.</p>" : ""}`,
      [{ valor: "nao", texto: "Cancelar", foco: true }, ...(local ? [{ valor: "local", texto: "Descartar alterações locais" }] : []), { valor: "site", texto: "Apagar do site", pub: true }])
    : await perguntar(`Descartar “${alvo.titulo}”?`,
      "<p>Este rascunho existe só neste navegador e não poderá ser recuperado.</p>",
      [{ valor: "nao", texto: "Cancelar", foco: true }, { valor: "local", texto: "Descartar rascunho", pub: true }]);

  if (escolha === "local") {
    tirarDosRascunhos(id);
    limparImagensOrfas();
    if (id === idAtual) pub ? carregarRegistro(id) : novoRegistro();
    renderizarLista();
    return avisar("aviso-lista", "sucesso", pub ? `Alterações locais de <strong>${titulo}</strong> descartadas.` : `Rascunho <strong>${titulo}</strong> descartado.`);
  }
  if (escolha !== "site") return;

  const gh = githubOuAviso("aviso-lista");
  if (!gh) return;
  try {
    avisar("aviso-lista", "progresso", `Removendo “${titulo}” de ${destino.arquivo}…`);
    const resp = await gh.atualizar(destino.arquivo, t => mesclarRegistro(t, destino.variavel, null, id).texto, `Remove ${destino.nome}: ${alvo.titulo}`);
    tirarDosRascunhos(id);
    atualizarMemoria(null, id);
    if (id === idAtual) novoRegistro();
    renderizarLista();
    avisar("aviso-lista", "sucesso", `<strong>Apagado.</strong> “${titulo}” saiu de <code>${destino.arquivo}</code>. O site atualiza em cerca de um minuto.${linkCommit(resp)}`);
  } catch (e) {
    avisar("aviso-lista", "erro", esc(e.message));
  }
}

$("btn-backup").addEventListener("click", () => {
  const copia = {
    exportadoEm: new Date().toISOString(),
    artigosTotais: obterTodosArtigos(),
    rascunhosLocais: rascunhos(),
    pinosMapaLocais: lerJSON("dagmar_marcadores_mapa", [])
  };
  const url = URL.createObjectURL(new Blob([JSON.stringify(copia, null, 2)], { type: "application/json;charset=utf-8" }));
  const a = Object.assign(document.createElement("a"), { href: url, download: `backup-dagmar-${new Date().toISOString().slice(0, 10)}.json` });
  document.body.appendChild(a);
  a.click();
  setTimeout(() => { a.remove(); URL.revokeObjectURL(url); }, 1000);
});

// ---------- Estado da campanha (js/dados-mundo.js) ----------
const ROTULOS_ESTADO = {
  ativo: "Linha do mundo visível", dia: "Dia", mes: "Mês", ano: "Ano", era: "Era",
  estacao: "Estação", luaLynlyf: "Lua Lynlyf", luaYggfret: "Lua Yggfret", climaAtual: "Clima"
};
const IDS_ESTADO = { dia: "estado-dia", mes: "estado-mes", ano: "estado-ano", era: "estado-era", estacao: "estado-estacao", climaAtual: "estado-clima" };
const LUAS_ESTADO = { luaLynlyf: "estado-lynlyf", luaYggfret: "estado-yggfret" };
const opcaoFase = (nome, fase) => {
  const id = idLua(fase); // FASES_LUA e idLua vêm de layout.js
  return `<label class="fase"><input type="radio" name="${nome}" value="${esc(fase)}">${id ? `<svg aria-hidden="true"><use href="#${id}"/></svg>` : ""}<span>${esc(fase)}</span></label>`;
};
for (const id of Object.values(LUAS_ESTADO)) $(id).innerHTML = FASES_LUA.map(f => opcaoFase($(id).dataset.nome, f)).join("");

function lerFormEstado() {
  const e = { ativo: $("estado-ativo").checked };
  for (const [k, id] of Object.entries(IDS_ESTADO)) e[k] = $(id).value.trim();
  for (const [k, id] of Object.entries(LUAS_ESTADO)) e[k] = ($(id).querySelector("input:checked") || {}).value || "";
  return e;
}
function carregarEstado(e = ESTADO_CAMPANHA_DAGMAR) {
  $("estado-ativo").checked = !!e.ativo;
  // semPictogramas: valores antigos com emoji ("🌒 Crescente") caem na fase certa
  for (const [k, id] of Object.entries(IDS_ESTADO)) {
    const campo = $(id), valor = semPictogramas(e[k]);
    // valor fora da lista (escrito à mão no arquivo) vira opção, para não sumir ao publicar
    if (campo.tagName === "SELECT" && valor && ![...campo.options].some(o => o.value === valor)) campo.add(new Option(valor));
    campo.value = valor;
  }
  for (const [k, id] of Object.entries(LUAS_ESTADO)) {
    const grupo = $(id), valor = semPictogramas(e[k]);
    let radio = [...grupo.querySelectorAll("input")].find(r => r.value === valor);
    if (!radio && valor) { grupo.insertAdjacentHTML("beforeend", opcaoFase(grupo.dataset.nome, valor)); radio = grupo.querySelector("label:last-child input"); }
    grupo.querySelectorAll("input").forEach(r => { r.checked = r === radio; });
  }
  instantaneoEstado = JSON.stringify(lerFormEstado());
}
const mostrarValor = (v) => typeof v === "boolean" ? (v ? "sim" : "não") : (v ? `“${esc(v)}”` : "vazio");

$("form-estado").addEventListener("submit", async (ev) => {
  ev.preventDefault();
  const gh = githubOuAviso("aviso-estado");
  if (!gh) return;
  const novo = lerFormEstado();
  const btn = ev.target.querySelector("button[type=submit]");
  btn.disabled = true;
  try {
    avisar("aviso-estado", "progresso", "Lendo js/dados-mundo.js no GitHub…");
    const atual = lerEstado((await gh.obter("js/dados-mundo.js")).texto);
    avisar("aviso-estado", "", "");
    const mudancas = Object.keys(ROTULOS_ESTADO).filter(k => atual[k] !== novo[k]);
    if (!mudancas.length) {
      instantaneoEstado = JSON.stringify(novo);
      return avisar("aviso-estado", "sucesso", "O site já mostra exatamente estes valores. Nada a enviar.");
    }
    const ok = await perguntar("Publicar o estado da campanha?",
      `<ul class="resumo-mudanca">${mudancas.map(k => `<li><span>${ROTULOS_ESTADO[k]}</span><div>${mostrarValor(atual[k])} → ${mostrarValor(novo[k])}</div></li>`).join("")}</ul><p class="nota">Grava só <code>js/dados-mundo.js</code>.</p>`,
      [{ valor: "nao", texto: "Cancelar" }, { valor: "sim", texto: "Publicar", pub: true, foco: true }]);
    if (ok !== "sim") return;
    avisar("aviso-estado", "progresso", "Gravando js/dados-mundo.js…");
    const resp = await gh.atualizar("js/dados-mundo.js", t => serializarEstado(t, novo), `Estado da campanha: ${novo.dia} de ${novo.mes}, Ano ${novo.ano}`);
    Object.assign(ESTADO_CAMPANHA_DAGMAR, novo);
    instantaneoEstado = JSON.stringify(novo);
    avisar("aviso-estado", "sucesso", `<strong>Publicado.</strong> O cabeçalho do site mostra os novos valores em cerca de um minuto.${linkCommit(resp)}`);
  } catch (e) {
    avisar("aviso-estado", "erro", esc(e.message));
  } finally {
    btn.disabled = false;
  }
});

// ---------- Imortais, Facções e Linha do Tempo (js/dados-poderes.js, js/dados-cronologia.js) ----------
// Sem rascunho local: "Publicar" lê o arquivo no GitHub, mescla só o item aberto (mesclarItem) e grava.
// Formulários e listas são montados a partir de TIPOS_PODER; a ordem de `ordem` é a ordem das chaves no arquivo.
const TODAS_REGIOES = ["Dagmar (Geral)", ...REGIOES_DAGMAR];
const opcoesArtigo = () => [["", "Nenhum registro vinculado"], ...[...artigosIniciais]
  .sort((a, b) => a.titulo.localeCompare(b.titulo, "pt"))
  .map(a => [String(a.id), `${a.titulo} (${(ARQUIVOS_CATEGORIA[a.categoria] || {}).nome || a.categoria})`])];
const nomeDaEraEditor = (id) => (ERAS_DAGMAR.find(e => e.id === id) || {}).nome || "era removida";
const slugId = (t) => slug(t).replace(/-+$/, "");

const TIPOS_PODER = {
  imortal: {
    secao: "imortal", nome: "Imortal", artigo: "o", plural: "Imortais publicados", dados: DADOS_IMORTAIS,
    ordem: ["nome", "epiteto", "raca", "imagem", "simbolo", "dominios", "resumo", "editos", "anatemas", "status", "regiaoCulto", "artigoId"],
    campos: [
      { k: "nome", rotulo: "Nome", obrig: true, metade: true },
      { k: "raca", rotulo: "Raça de origem", obrig: true, metade: true, sugestoes: () => DADOS_IMORTAIS.map(i => i.raca) },
      { k: "epiteto", rotulo: "Epíteto", ajuda: "Ex.: O Primeiro Ferreiro · Guardião da Chama Eterna" },
      { k: "dominios", rotulo: "Domínios", lista: true, ajuda: "Separados por vírgula: Fogo, Forja, Juramentos" },
      { k: "resumo", rotulo: "Resumo", tipo: "textarea", ajuda: "Descrição geral, personalidade e plano de existência do Imortal" },
      { k: "editos", rotulo: "Éditos", tipo: "textarea" },
      { k: "anatemas", rotulo: "Anátemas", tipo: "textarea" },
      { k: "status", rotulo: "Situação do culto", metade: true, sugestoes: () => DADOS_IMORTAIS.map(i => i.status) },
      { k: "regiaoCulto", rotulo: "Região de culto", metade: true, sugestoes: () => TODAS_REGIOES },
      { k: "artigoId", rotulo: "Registro com o mito completo", tipo: "select", opcoes: opcoesArtigo },
      { k: "imagem", rotulo: "Retrato (caminho, opcional)", tipo: "imagem", metade: true },
      { k: "simbolo", rotulo: "Símbolo sagrado (caminho, opcional)", tipo: "imagem", metade: true }
    ],
    novoId: () => `imortal-${Date.now()}`,
    titulo: (i) => i.nome, detalhe: (i) => [i.raca, i.regiaoCulto].filter(Boolean).join(" · ")
  },
  faccao: {
    secao: "faccao", nome: "Facção", artigo: "a", plural: "Facções publicadas", dados: DADOS_FACCOES,
    ordem: ["nome", "lema", "tipo", "brasao", "regioes", "sede", "lideranca", "status", "objetivos", "aliados", "rivais", "artigoId"],
    campos: [
      { k: "nome", rotulo: "Nome", obrig: true, metade: true },
      { k: "tipo", rotulo: "Tipo", metade: true, ajuda: "Ex.: Ordem militar, guilda, culto", sugestoes: () => DADOS_FACCOES.map(f => f.tipo) },
      { k: "lema", rotulo: "Lema" },
      { k: "regioes", rotulo: "Regiões de atuação", tipo: "regioes", obrig: true },
      { k: "sede", rotulo: "Sede", metade: true },
      { k: "lideranca", rotulo: "Liderança", metade: true },
      { k: "status", rotulo: "Situação", metade: true, sugestoes: () => DADOS_FACCOES.map(f => f.status) },
      { k: "brasao", rotulo: "Brasão (caminho, opcional)", tipo: "imagem", metade: true },
      { k: "objetivos", rotulo: "Objetivos", tipo: "textarea" },
      { k: "aliados", rotulo: "Aliados", metade: true },
      { k: "rivais", rotulo: "Rivais", metade: true },
      { k: "artigoId", rotulo: "Registro com o dossiê completo", tipo: "select", opcoes: opcoesArtigo }
    ],
    novoId: () => `faccao-${Date.now()}`,
    titulo: (f) => f.nome, detalhe: (f) => [f.tipo, (f.regioes || []).map(regiaoCurtaEditor).join(", ")].filter(Boolean).join(" · ")
  },
  marco: {
    secao: "cronologia", nome: "Marco", artigo: "o", plural: "Marcos da Linha do Tempo", dados: marcosCronologiaIniciais,
    ordem: ["eraId", "anoNumerico", "dataExibicao", "titulo", "tipoEvento", "regiao", "resumo", "artigoId"],
    campos: [
      { k: "titulo", rotulo: "Título do marco", obrig: true },
      { k: "eraId", rotulo: "Era", tipo: "select", obrig: true, metade: true, opcoes: () => [...ERAS_DAGMAR].sort((a, b) => a.ordem - b.ordem).map(e => [e.id, e.nome]) },
      { k: "anoNumerico", rotulo: "Ano (número, ordena a era)", tipo: "number", obrig: true, metade: true },
      { k: "dataExibicao", rotulo: "Data como aparece", obrig: true, metade: true, ajuda: "Ex.: 18 do Mês do Fogo" },
      { k: "tipoEvento", rotulo: "Natureza", tipo: "select", metade: true, opcoes: () => Object.entries(TIPOS_EVENTO) },
      { k: "regiao", rotulo: "Região", tipo: "select", metade: true, opcoes: () => TODAS_REGIOES.map(r => [r, r]) },
      { k: "artigoId", rotulo: "Registro vinculado", tipo: "select", metade: true, numero: true, opcoes: opcoesArtigo },
      { k: "resumo", rotulo: "Resumo", tipo: "textarea", obrig: true }
    ],
    novoId: () => Date.now(),
    titulo: (m) => m.titulo, detalhe: (m) => `${nomeDaEraEditor(m.eraId)}, Ano ${m.anoNumerico} · ${TIPOS_EVENTO[m.tipoEvento] || "marco"}`,
    ordenar: (a, b) => (ERAS_DAGMAR.find(e => e.id === a.eraId) || {}).ordem - (ERAS_DAGMAR.find(e => e.id === b.eraId) || {}).ordem || a.anoNumerico - b.anoNumerico
  },
  era: {
    secao: "cronologia", nome: "Era", artigo: "a", plural: "Eras", dados: ERAS_DAGMAR,
    ordem: ["ordem", "nome", "subtitulo"],
    campos: [
      { k: "nome", rotulo: "Nome da era", obrig: true, metade: true },
      { k: "ordem", rotulo: "Posição (1 = a mais antiga)", tipo: "number", obrig: true, metade: true },
      { k: "subtitulo", rotulo: "Subtítulo" }
    ],
    novoId: (v) => `${slugId(v.nome)}-${Date.now().toString().slice(-4)}`,
    titulo: (e) => e.nome, detalhe: (e) => { const n = marcosCronologiaIniciais.filter(m => m.eraId === e.id).length; return `Posição ${e.ordem} · ${n} marco${n === 1 ? "" : "s"}`; },
    ordenar: (a, b) => a.ordem - b.ordem
  }
};
function regiaoCurtaEditor(r) { return String(r ?? "").replace(/\s*\(.*\)$/, ""); }
const abertoPoder = {};      // tipo -> id em edição (undefined = novo)
const instantaneoPoder = {}; // tipo -> formulário como foi carregado
const imagensPoder = {};     // caminho proposto -> dataURL, até publicar. shortcut: só na memória; recarregar a página perde a imagem escolhida, guardar como CHAVE_IMAGENS se incomodar

function campoHTML(t, c) {
  const id = `${t}-${c.k}`;
  const obrig = c.obrig ? " required" : "";
  const ajuda = c.ajuda ? `<small id="${id}-ajuda">${esc(c.ajuda)}</small>` : "";
  const desc = c.ajuda ? ` aria-describedby="${id}-ajuda"` : "";
  const classe = `campo${c.metade ? " metade" : ""}`;
  if (c.tipo === "regioes") return `<fieldset class="${classe} regioes-campo"><legend>${esc(c.rotulo)}</legend><div class="marcas">${TODAS_REGIOES.map(r =>
    `<label class="marca"><input type="checkbox" name="${c.k}" value="${esc(r)}"> ${esc(regiaoCurtaEditor(r))}</label>`).join("")}</div></fieldset>`;
  let entrada;
  if (c.tipo === "textarea") entrada = `<textarea id="${id}" name="${c.k}" rows="3"${obrig}${desc}></textarea>`;
  else if (c.tipo === "select") entrada = `<select id="${id}" name="${c.k}"${obrig}${desc}></select>`;
  else if (c.tipo === "imagem") entrada = `<input type="text" id="${id}" name="${c.k}" spellcheck="false" placeholder="img/poderes/…"${desc}>
      <div class="arquivo"><input type="file" id="${id}-arquivo" class="sr" accept="image/*" data-imagem="${c.k}"><label for="${id}-arquivo" class="btn-texto">Escolher imagem</label><span id="${id}-info"></span></div>`;
  else entrada = `<input type="${c.tipo === "number" ? "number" : "text"}" id="${id}" name="${c.k}"${c.tipo === "number" ? ' step="1"' : ""}${c.sugestoes ? ` list="${id}-lista"` : ""}${obrig}${desc}>${c.sugestoes ? `<datalist id="${id}-lista"></datalist>` : ""}`;
  return `<div class="${classe}"><label for="${id}">${esc(c.rotulo)}</label>${entrada}${ajuda}</div>`;
}

function montarPainelPoder(t) {
  const T = TIPOS_PODER[t];
  const alvo = t === "marco" ? $("bloco-marco") : t === "era" ? $("bloco-era") : $(`painel-${t}`);
  alvo.innerHTML = `
    <form id="form-${t}" class="folha ficha-poder" novalidate>
      <h2 id="t-form-${t}" class="titulo-form">Nov${T.artigo} ${T.nome.toLowerCase()}</h2>
      <div class="campos">${T.campos.map(c => campoHTML(t, c)).join("")}</div>
      <div class="rodape-editor">
        <span>Publicar grava só <code>${ARQUIVOS_PODERES[t].arquivo}</code>, mudando apenas ${T.artigo === "a" ? "esta" : "este"} ${T.nome.toLowerCase()}.</span>
        <div class="acoes">
          <button type="button" class="btn" data-novo="${t}">Nov${T.artigo} ${T.nome.toLowerCase()}</button>
          <button type="submit" class="btn pub">Publicar no site</button>
        </div>
      </div>
      <div id="aviso-${t}" class="aviso" role="status" aria-live="polite"></div>
    </form>
    <section class="registros" aria-labelledby="t-lista-${t}">
      <div class="filete" aria-hidden="true"><svg><use href="#orn-fecho"/></svg></div>
      <div class="cabeca-secao"><h2 id="t-lista-${t}">${T.plural}</h2></div>
      <div id="aviso-lista-${t}" class="aviso" role="status" aria-live="polite"></div>
      <ul id="lista-${t}" class="lista-registros"></ul>
    </section>`;
  const form = $(`form-${t}`);
  form.addEventListener("submit", (e) => { e.preventDefault(); publicarPoder(t); });
  form.addEventListener("click", async (e) => { if (e.target.closest("[data-novo]") && await podeTrocarPoder(t)) { carregarPoder(t, null); form.elements[T.campos[0].k].focus(); } });
  form.addEventListener("change", (e) => { if (e.target.dataset.imagem) escolherImagemPoder(t, e.target); });
  $(`lista-${t}`).addEventListener("click", async (e) => {
    const b = e.target.closest("button[data-id]");
    if (!b) return;
    const item = T.dados.find(x => String(x.id) === b.dataset.id);
    if (!item) return;
    if (b.dataset.acao === "apagar") return apagarPoder(t, item);
    if (await podeTrocarPoder(t)) { carregarPoder(t, item); form.elements[T.campos[0].k].focus(); }
  });
}

function preencherOpcoesPoder(t) {
  const form = $(`form-${t}`);
  for (const c of TIPOS_PODER[t].campos) {
    if (c.opcoes) {
      const sel = form.elements[c.k], valor = sel.value;
      sel.innerHTML = c.opcoes().map(([v, n]) => `<option value="${esc(v)}">${esc(n)}</option>`).join("");
      sel.value = valor;
    }
    if (c.sugestoes) $(`${t}-${c.k}-lista`).innerHTML = [...new Set(c.sugestoes().filter(Boolean))].map(v => `<option value="${esc(v)}">`).join("");
  }
}

function lerPoder(t) {
  const form = $(`form-${t}`), v = {};
  for (const c of TIPOS_PODER[t].campos) {
    if (c.tipo === "regioes") { v[c.k] = [...form.querySelectorAll(`input[name="${c.k}"]:checked`)].map(i => i.value); continue; }
    const bruto = form.elements[c.k].value.trim();
    if (c.lista) v[c.k] = bruto.split(",").map(x => x.trim()).filter(Boolean);
    else if (c.tipo === "number") v[c.k] = bruto === "" ? "" : Number(bruto);
    else if (c.numero) v[c.k] = bruto ? Number(bruto) : null; // marcos guardam artigoId como número ou null, como o editor antigo
    else v[c.k] = bruto;
  }
  return v;
}

function carregarPoder(t, item) {
  const T = TIPOS_PODER[t], form = $(`form-${t}`);
  abertoPoder[t] = item ? item.id : undefined;
  form.reset();
  preencherOpcoesPoder(t);
  for (const c of T.campos) {
    const valor = item ? item[c.k] : undefined;
    if (c.tipo === "regioes") { form.querySelectorAll(`input[name="${c.k}"]`).forEach(i => { i.checked = (valor || []).includes(i.value); }); continue; }
    const el = form.elements[c.k];
    // valor que não está na lista (registro apagado, região escrita à mão) vira opção, para não sumir ao publicar
    if (el.tagName === "SELECT" && valor != null && valor !== "" && ![...el.options].some(o => o.value === String(valor))) el.add(new Option(`${valor} (não encontrado)`, valor));
    el.value = valor == null ? (c.k === "ordem" ? ERAS_DAGMAR.length + 1 : c.k === "eraId" ? (el.options[el.options.length - 1] || {}).value || "" : "") : (c.lista ? valor.join(", ") : String(valor));
    if (c.tipo === "imagem") $(`${t}-${c.k}-info`).textContent = "";
  }
  $(`t-form-${t}`).innerHTML = item ? `Editando <strong>${esc(T.titulo(item))}</strong>` : `Nov${T.artigo} ${T.nome.toLowerCase()}`;
  avisar(`aviso-${t}`, "", "");
  instantaneoPoder[t] = JSON.stringify(lerPoder(t));
  renderizarListaPoder(t);
}

const poderSujo = (t) => $(`form-${t}`) && JSON.stringify(lerPoder(t)) !== instantaneoPoder[t];
async function podeTrocarPoder(t) {
  if (!poderSujo(t)) return true;
  const r = await perguntar("Há alterações não publicadas",
    `<p>As alterações em <strong>${esc($(`form-${t}`).elements[TIPOS_PODER[t].campos[0].k].value.trim() || "item sem nome")}</strong> ainda não foram publicadas e se perdem se você seguir.</p>`,
    [{ valor: "cancelar", texto: "Voltar ao formulário", foco: true }, { valor: "descartar", texto: "Descartar alterações", pub: true }]);
  return r === "descartar";
}

function renderizarListaPoder(t) {
  const T = TIPOS_PODER[t];
  const itens = T.ordenar ? [...T.dados].sort(T.ordenar) : T.dados;
  $(`lista-${t}`).innerHTML = itens.length ? itens.map(i => {
    const nome = esc(T.titulo(i)), aberto = String(i.id) === String(abertoPoder[t]);
    return `<li${aberto ? ' aria-current="true"' : ""}>
      <div class="info"><strong>${nome}</strong><span>${esc(T.detalhe(i))}</span></div>
      <div class="acoes-item">
        <button type="button" class="btn-texto" data-acao="editar" data-id="${esc(i.id)}">${aberto ? "Aberto" : "Editar"}<span class="sr"> ${nome}</span></button>
        <button type="button" class="btn-texto" data-acao="apagar" data-id="${esc(i.id)}">Apagar<span class="sr"> ${nome}</span></button>
      </div>
    </li>`;
  }).join("") : `<li class="vazio">Nenhum${T.artigo === "a" ? "a" : ""} ${T.nome.toLowerCase()} publicad${T.artigo} ainda. Preencha o formulário acima e publique.</li>`;
}

async function escolherImagemPoder(t, input) {
  const arquivo = input.files[0], info = $(`${t}-${input.dataset.imagem}-info`);
  if (!arquivo) return;
  info.textContent = "Reduzindo a imagem…";
  try {
    if (!arquivo.type.startsWith("image/")) throw new Error();
    const img = await reduzirImagem(arquivo);
    const nome = $(`form-${t}`).elements[TIPOS_PODER[t].campos[0].k].value.trim() || input.dataset.imagem;
    const caminho = `img/poderes/${slugId(nome)}-${input.dataset.imagem}-${Date.now().toString(36)}.${img.ext}`;
    imagensPoder[caminho] = img.dataURL;
    $(`form-${t}`).elements[input.dataset.imagem].value = caminho;
    info.textContent = `${img.largura} × ${img.altura} px, ${Math.round(img.blob.size / 1024)} KB. Vai para o GitHub quando você publicar.`;
  } catch (e) {
    info.textContent = "Não consegui ler este arquivo. Use uma imagem JPG, PNG ou WebP.";
  }
  input.value = "";
}

function atualizarMemoriaPoder(t, item, idRemovido) {
  const lista = TIPOS_PODER[t].dados;
  const idx = lista.findIndex(x => String(x.id) === String(item ? item.id : idRemovido));
  if (item && idx >= 0) lista[idx] = item; else if (item) lista.push(item); else if (idx >= 0) lista.splice(idx, 1);
}
const rotuloCampo = (t, k) => (TIPOS_PODER[t].campos.find(c => c.k === k) || { rotulo: k }).rotulo.replace(/ \(.*\)$/, "").toLowerCase();

async function publicarPoder(t) {
  const T = TIPOS_PODER[t], form = $(`form-${t}`), { arquivo, variavel } = ARQUIVOS_PODERES[t];
  const v = lerPoder(t);
  if (!form.reportValidity()) return;
  if (t === "faccao" && !v.regioes.length) { avisar(`aviso-${t}`, "erro", "Marque pelo menos uma região de atuação."); return form.querySelector('input[name="regioes"]').focus(); }
  const original = T.dados.find(x => String(x.id) === String(abertoPoder[t])) || {};
  const item = { ...original, id: original.id ?? T.novoId(v), ...Object.fromEntries(T.ordem.map(k => [k, v[k]])) };
  const imagens = T.campos.filter(c => c.tipo === "imagem" && imagensPoder[v[c.k]]).map(c => v[c.k]);
  const gh = githubOuAviso(`aviso-${t}`);
  if (!gh) return;
  const btn = form.querySelector("button[type=submit]");
  btn.disabled = true;
  try {
    avisar(`aviso-${t}`, "progresso", `Lendo ${arquivo} no GitHub…`);
    const previa = mesclarItem((await gh.obter(arquivo)).texto, variavel, item);
    avisar(`aviso-${t}`, "", "");
    if (previa.mudanca === "igual" && !imagens.length) {
      atualizarMemoriaPoder(t, item);
      carregarPoder(t, item);
      return avisar(`aviso-${t}`, "sucesso", `<strong>${esc(T.titulo(item))}</strong> já está publicado assim. Nada a enviar.`);
    }
    const campos = previa.antes ? T.ordem.filter(k => JSON.stringify(previa.antes[k] ?? "") !== JSON.stringify(item[k] ?? "")).map(k => rotuloCampo(t, k)) : [];
    const itens = [
      `<li><span>${T.nome}</span><div>${esc(T.titulo(item))}</div></li>`,
      `<li><span>Arquivo</span><div><code>${arquivo}</code></div></li>`,
      `<li><span>Mudança</span><div>${previa.mudanca === "adicionado" ? `Nov${T.artigo} no site` : `Altera ${T.artigo} publicad${T.artigo}${campos.length ? `: ${esc(campos.join(", "))}` : ""}`}</div></li>`,
      imagens.length ? `<li><span>Imagens</span><div>${imagens.length} nova${imagens.length > 1 ? "s" : ""} em <code>img/poderes/</code></div></li>` : ""
    ].join("");
    const ok = await perguntar("Publicar no site?", `<ul class="resumo-mudanca">${itens}</ul><p class="nota">Só ${T.artigo === "a" ? "esta" : "este"} ${T.nome.toLowerCase()} muda no arquivo; o resto dele fica como está no GitHub.</p>`,
      [{ valor: "nao", texto: "Cancelar" }, { valor: "sim", texto: "Publicar", pub: true, foco: true }]);
    if (ok !== "sim") return;
    for (let n = 0; n < imagens.length; n++) {
      avisar(`aviso-${t}`, "progresso", `Enviando imagem ${n + 1} de ${imagens.length}…`);
      await gh.gravar(imagens[n], imagensPoder[imagens[n]].split(",")[1], undefined, `Imagem para “${T.titulo(item)}”`);
      delete imagensPoder[imagens[n]];
    }
    avisar(`aviso-${t}`, "progresso", `Gravando ${arquivo}…`);
    const resp = await gh.atualizar(arquivo, txt => mesclarItem(txt, variavel, item).texto, `${previa.mudanca === "adicionado" ? "Publica" : "Atualiza"} ${T.nome}: ${T.titulo(item)}`);
    atualizarMemoriaPoder(t, item);
    carregarPoder(t, item);
    if (t === "era") preencherOpcoesPoder("marco");
    const pagina = ARQUIVOS_PODERES[t].arquivo.includes("poderes") ? `poderes.html?aba=${t === "imortal" ? "imortais" : "faccoes"}#${encodeURIComponent(item.id)}` : `cronologia.html${t === "marco" ? `#marco-${item.id}` : ""}`;
    avisar(`aviso-${t}`, "sucesso", `<strong>Publicado.</strong> “${esc(T.titulo(item))}” foi gravado em <code>${arquivo}</code>. O site atualiza em cerca de um minuto.${linkCommit(resp)} <a href="${pagina}">Ver na página</a>.`);
  } catch (e) {
    avisar(`aviso-${t}`, "erro", `${esc(e.message)} O formulário continua preenchido; publique de novo quando puder.`);
  } finally {
    btn.disabled = false;
  }
}

async function apagarPoder(t, item) {
  const T = TIPOS_PODER[t], { arquivo, variavel } = ARQUIVOS_PODERES[t], aviso = `aviso-lista-${t}`;
  const marcosDaEra = t === "era" ? marcosCronologiaIniciais.filter(m => m.eraId === item.id).length : 0;
  if (marcosDaEra) return avisar(aviso, "erro", `A era <strong>${esc(item.nome)}</strong> tem ${marcosDaEra} marco${marcosDaEra > 1 ? "s" : ""}. Mude esses marcos de era ou apague-os antes.`);
  const r = await perguntar(`Apagar “${T.titulo(item)}”?`, `<p>Remove ${T.artigo === "a" ? "esta" : "este"} ${T.nome.toLowerCase()} de <code>${arquivo}</code> no GitHub. O resto do arquivo não muda.</p>`,
    [{ valor: "nao", texto: "Cancelar", foco: true }, { valor: "sim", texto: "Apagar do site", pub: true }]);
  if (r !== "sim") return;
  const gh = githubOuAviso(aviso);
  if (!gh) return;
  try {
    avisar(aviso, "progresso", `Removendo “${esc(T.titulo(item))}” de ${arquivo}…`);
    const resp = await gh.atualizar(arquivo, txt => {
      // a era pode ter ganhado marcos no GitHub depois que esta página abriu
      if (t === "era" && lerLista(txt, "marcosCronologiaIniciais").some(m => m.eraId === item.id)) throw new Error("Esta era tem marcos no GitHub. Mude esses marcos de era ou apague-os antes.");
      return mesclarItem(txt, variavel, null, item.id).texto;
    }, `Remove ${T.nome}: ${T.titulo(item)}`);
    atualizarMemoriaPoder(t, null, item.id);
    if (String(abertoPoder[t]) === String(item.id)) carregarPoder(t, null); else renderizarListaPoder(t);
    if (t === "era") preencherOpcoesPoder("marco");
    avisar(aviso, "sucesso", `<strong>Apagado.</strong> “${esc(T.titulo(item))}” saiu de <code>${arquivo}</code>. O site atualiza em cerca de um minuto.${linkCommit(resp)}`);
  } catch (e) {
    avisar(aviso, "erro", esc(e.message));
  }
}

// Cópia local da linha do tempo feita pelo editor antigo: obterErasCronologia/obterMarcosCronologia preferem ela ao publicado
function avisarCopiaLocal() {
  const tem = ["dagmar_cronologia_eras", "dagmar_cronologia_marcos"].some(k => localStorage.getItem(k));
  avisar("aviso-copia-local", tem ? "erro" : "", tem ? `Este navegador guarda uma linha do tempo local, feita no editor antigo. Neste navegador, a página Linha do Tempo mostra essa cópia, não o que está publicado. <button type="button" class="btn-texto" id="btn-descartar-copia">Descartar a cópia local</button>` : "");
  const b = $("btn-descartar-copia");
  if (b) b.addEventListener("click", async () => {
    const r = await perguntar("Descartar a cópia local?", "<p>As eras e marcos guardados só neste navegador pelo editor antigo serão apagados. O que está publicado não muda.</p>",
      [{ valor: "nao", texto: "Cancelar", foco: true }, { valor: "sim", texto: "Descartar cópia local", pub: true }]);
    if (r !== "sim") return;
    localStorage.removeItem("dagmar_cronologia_eras");
    localStorage.removeItem("dagmar_cronologia_marcos");
    avisarCopiaLocal();
  });
}

// Abas da área de edição: Registros, Imortais, Facções, Linha do Tempo (setas trocam, como no padrão de tablist)
const abasEditor = [...document.querySelectorAll(".secoes-editor [role=tab]")];
function mostrarSecao(secao, foco) {
  abasEditor.forEach(b => {
    const sim = b.dataset.secao === secao;
    b.setAttribute("aria-selected", String(sim));
    b.tabIndex = sim ? 0 : -1;
    $(b.getAttribute("aria-controls")).hidden = !sim;
    if (sim && foco) b.focus();
  });
  // "Novo registro" e "Editando …" no topo valem só para os registros
  $("btn-novo").hidden = $("editando").hidden = secao !== "registros";
}
abasEditor.forEach(b => b.addEventListener("click", () => mostrarSecao(b.dataset.secao)));
document.querySelector(".secoes-editor").addEventListener("keydown", (e) => {
  const i = abasEditor.indexOf(document.activeElement);
  if (i < 0 || !["ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key)) return;
  e.preventDefault();
  const j = e.key === "Home" ? 0 : e.key === "End" ? abasEditor.length - 1 : (i + (e.key === "ArrowRight" ? 1 : -1) + abasEditor.length) % abasEditor.length;
  mostrarSecao(abasEditor[j].dataset.secao, true);
});

function iniciarPoderes() {
  for (const t of Object.keys(TIPOS_PODER)) { if (!$(`form-${t}`)) montarPainelPoder(t); carregarPoder(t, null); }
  avisarCopiaLocal();
  mostrarSecao(new URLSearchParams(location.search).get("editarId") ? "registros" : (abasEditor.find(b => b.getAttribute("aria-selected") === "true") || abasEditor[0]).dataset.secao);
}

// ---------- Início ----------
limparImagensOrfas();
if (sessionStorage.getItem(CHAVE_SESSAO) === "true") abrirPainel();
