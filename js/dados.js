// =========================================================================
// LISTA OFICIAL DAS 19 REGIÕES DE DAGMAR
// =========================================================================
const REGIOES_DAGMAR = [
  "Rotheim", "Acar", "Estren", "Broenia", "Eshen",
  "Asharya", "Rokesh", "Nodrenya", "Venygrad", "Ugradh",
  "Ethugar", "Adrary", "Tadror", "Ustrya", "Mvelym",
  "Edrya", "Ilha de Shairion", "Ilha de Camnorr", "Ilha de Arvellian"
];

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