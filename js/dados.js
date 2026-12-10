// =========================================================================
// LISTA OFICIAL DAS 19 REGIÕES DE DAGMAR
// =========================================================================
const REGIOES_DAGMAR = [
  "Rotheim",
  "Acar",
  "Estren",
  "Broenia",
  "Eshen",
  "Asharya",
  "Rokesh",
  "Nodrenya",
  "Venygrad",
  "Ugradh",
  "Ethugar",
  "Adrary",
  "Tadror",
  "Ustrya",
  "Mvelym",
  "Edrya",
  "Ilha de Shairion",
  "Ilha de Camnorr",
  "Ilha de Arvellian"
];

// =========================================================================
// ESTADO ATUAL DO MUNDO DE DAGMAR (Atualizado via Escrivaninha)
// =========================================================================
const ESTADO_CAMPANHA_DAGMAR = {
  "ativo": true,
  "dia": "14",
  "mes": "Colheita",
  "ano": "13",
  "era": "Quarta Era",
  "estacao": "Outono",
  "luaLynlyf": "🌒 Crescente",
  "luaYggfret": "🌔 Gibosa Crescente",
  "climaAtual": "🌧️ Garoa fria e névoa baixa em Nodrenya"
};

// =========================================================================
// CONSOLIDADOR GLOBAL DE TODOS OS ARTIGOS (Oficiais + Editados/Locais)
// =========================================================================
const artigosIniciais = [
  ...(typeof artigosGeografia !== "undefined" ? artigosGeografia : []),
  ...(typeof artigosLore !== "undefined" ? artigosLore : []),
  ...(typeof artigosCronicas !== "undefined" ? artigosCronicas : [])
];

function obterTodosArtigos() {
  const salvosLocais = JSON.parse(localStorage.getItem("dagmar_artigos")) || [];
  const idsEditados = new Set(salvosLocais.map(art => art.id));
  const oficiaisSemDuplicar = artigosIniciais.filter(art => !idsEditados.has(art.id));
  return [...salvosLocais, ...oficiaisSemDuplicar];
}
