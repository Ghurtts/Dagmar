// =========================================================================
// ORDEM E NOMES DOS REGISTROS: usada pela home, pelos índices (lore, crônicas),
// pela busca e pelo registro (anterior/próximo). Precisa de layout.js (escaparHTML).
//   Crônicas: por campanha e número da sessão -> "Sessão 01"
//   Lore: pela data do mundo (Era e Ano)     -> "Capítulo I" (algarismo em Grenze, nunca gótica)
//   Geografia: alfabética
// =========================================================================

// "3ª Era — Ano 3618" -> 33618; "Ano 0 — Fim da Era do Caos / Início da 1ª Era" -> 10000; sem data vai para o fim
function ordemCronologica(dataStr) {
  if (!dataStr) return 999999;
  const texto = String(dataStr);
  const matchEra = texto.match(/(\d+)[ªa]\s*Era/i);
  const numeroEra = matchEra ? Number(matchEra[1]) : 0;
  const matchAno = texto.match(/Ano\s*(-?\d+)/i) || texto.match(/-?\d+/);
  const numeroAno = matchAno ? Number(matchAno[1] ?? matchAno[0]) : 0;
  return numeroEra === 0 ? numeroAno : numeroEra * 10000 + numeroAno;
}

const ERAS = ["Era do Caos", "Primeira Era", "Segunda Era", "Terceira Era", "Quarta Era"];
function nomeDaEra(dataStr) {
  if (!dataStr) return "Sem data registrada";
  const n = Math.floor(ordemCronologica(dataStr) / 10000);
  return ERAS[n] || `${n}ª Era`;
}

function numeroSessao(art) {
  const m = String(art.sessao || "").match(/\d+/);
  return m ? Number(m[0]) : Infinity;
}

function ordenarRegistros(lista, categoria) {
  const copia = [...lista];
  if (categoria === "cronicas") return copia.sort((a, b) =>
    (a.campanha || "Geral").localeCompare(b.campanha || "Geral", "pt") || numeroSessao(a) - numeroSessao(b) || a.id - b.id);
  if (categoria === "lore") return copia.sort((a, b) => ordemCronologica(a.data) - ordemCronologica(b.data) || a.id - b.id);
  return copia.sort((a, b) => a.titulo.localeCompare(b.titulo, "pt"));
}

function romano(n) {
  const tab = [[1000, "M"], [900, "CM"], [500, "D"], [400, "CD"], [100, "C"], [90, "XC"], [50, "L"], [40, "XL"], [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]];
  let r = "";
  for (const [v, s] of tab) while (n >= v) { r += s; n -= v; }
  return r;
}

// "I - Prólogo" -> "Prólogo": o número vai no rótulo "Sessão", e algarismo romano não entra em título gótico
const tituloSemNumeral = (t) => String(t ?? "").replace(/^[IVXLCDM]+\s*[-–—.:]\s+/, "");

// Rótulo de posição: "Sessão 01" (crônicas) ou "Capítulo III" (lore, pela ordem cronológica)
function rotuloDoRegistro(art, todos) {
  if (art.categoria === "cronicas") {
    const n = numeroSessao(art);
    return n === Infinity ? "Sessão" : `Sessão ${String(n).padStart(2, "0")}`;
  }
  if (art.categoria === "lore") {
    const ordem = ordenarRegistros(todos.filter((a) => a.categoria === "lore"), "lore");
    return `Capítulo ${romano(ordem.findIndex((a) => a.id === art.id) + 1)}`;
  }
  return "";
}

const NOME_CATEGORIA = { lore: "Lore", cronicas: "Crônica", geografia: "Geografia" };
const regiaoCurta = (r) => String(r ?? "").replace(/\s*\(.*\)$/, "");

// Linha do índice: selo da região (+ selo "novo"), título, rótulo e resumo. Tudo escapado.
// Achados da busca que não são registros (Imortal, Facção, marco) trazem `url` e não levam selo.
function linhaDoIndice(art, { rotulo = NOME_CATEGORIA[art.categoria] || art.categoria, num = "" } = {}) {
  return `<li>
    <span class="selos">${art.url ? (art.regiao ? `<span data-selo-regiao="${escaparHTML(art.regiao)}"></span>` : "") : `<span data-selo-regiao="${escaparHTML(art.subregiao)}"></span><span data-selo-novo="${escaparHTML(art.id)}"></span>`}</span>
    ${num ? `<span class="num">${escaparHTML(num)}</span>` : ""}
    <a href="${art.url ? escaparHTML(art.url) : `artigo.html?id=${encodeURIComponent(art.id)}`}">${escaparHTML(tituloSemNumeral(art.titulo))}<span>${escaparHTML(rotulo)}</span></a>
    <div class="data"><i>${escaparHTML(art.resumo)}</i><span>${escaparHTML(regiaoCurta(art.subregiao))}</span></div>
  </li>`;
}

// Autoverificação
(() => {
  console.assert(ordemCronologica("Ano 0 — Fim da Era do Caos / Início da 1ª Era") === 10000, "ordem: 1ª Era");
  console.assert(ordemCronologica("3ª Era — Ano 3618 a 4ª Era — Ano 13") === 33618, "ordem: 3ª Era");
  console.assert(nomeDaEra("4ª Era — Ano 13") === "Quarta Era" && nomeDaEra("") === "Sem data registrada", "nome da era");
  console.assert(romano(14) === "XIV" && tituloSemNumeral("IV - Prólogo") === "Prólogo" && tituloSemNumeral("Ilha de X") === "Ilha de X", "numerais");
  const s = ordenarRegistros([{ id: 2, sessao: "Sessão 10" }, { id: 1, sessao: "Sessão 2" }], "cronicas");
  console.assert(s[0].sessao === "Sessão 2", "sessões em ordem numérica");
})();
