// Selos de cera: um por região (letra + nome gravado no anel) e o selo "novo".
const DIA_MS = 86400000;

// ids de artigo são Date.now() da criação; ids pequenos (ex.: 1) são legado e nunca são novos.
function ehNovo(art, agora = Date.now()) {
  const id = Number(art.id);
  return id > 1e12 && agora - id < 2 * DIA_MS;
}

// "Ilha de Arvellian" -> "A"; "Dagmar (Geral)" -> "D"
function letraDoSelo(regiao) {
  const nome = regiao.replace(/^Ilha de /, "").replace(/\s*\(.*\)$/, "");
  return nome[0].toUpperCase();
}

// "Dagmar (Geral)" -> "dagmar"; "Ilha de Arvellian" -> "ilha-de-arvellian"
function slugDoSelo(regiao) {
  return regiao.replace(/\s*\(.*\)$/, "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/\W+/g, "-");
}

// Imagens geradas por ferramentas/selos-mascaras.js + selos.py (rode de novo ao criar uma região).
// no Node (autoverificação: node js/selos.js) não há document; o caminho só importa no navegador
const SELOS_DIR = typeof document !== "undefined" ? new URL("../img/selos/", document.currentScript.src).href : "img/selos/";

function seloImg(slug, alt) {
  const reserva = SELOS_DIR + "dagmar.webp"; // região sem selo gerado ainda cai no selo do continente
  return `<img class="selo-cera" src="${SELOS_DIR}${slug}.webp" alt="${alt}" ${alt ? "" : 'aria-hidden="true"'} decoding="async" onerror="this.onerror=null;this.src='${reserva}'">`;
}

const seloRegiao = regiao => seloImg(slugDoSelo(regiao), "");
const seloNovo = () => seloImg("novo", "Novo: escrito nos últimos 2 dias");

// Preenche <span data-selo-regiao="..."> e <span data-selo-novo="id">.
function aplicarSelos(raiz = document) {
  raiz.querySelectorAll("[data-selo-regiao]").forEach(el => { el.innerHTML = seloRegiao(el.dataset.seloRegiao); });
  raiz.querySelectorAll("[data-selo-novo]").forEach(el => {
    if (ehNovo({ id: el.dataset.seloNovo })) el.innerHTML = seloNovo(); else el.remove();
  });
}

// Autoverificação da regra de "novo".
(() => {
  const agora = Date.UTC(2026, 11, 9, 18);
  console.assert(ehNovo({ id: agora - DIA_MS }, agora), "1 dia é novo");
  console.assert(!ehNovo({ id: agora - 2 * DIA_MS }, agora), "2 dias exatos não é novo");
  console.assert(!ehNovo({ id: 1 }, agora), "id legado não é novo");
  console.assert(letraDoSelo("Ilha de Camnorr") === "C" && letraDoSelo("Dagmar (Geral)") === "D", "letra do selo");
})();
