// =========================================================================
// ERAS OFICIAIS DE DAGMAR (Editáveis pela Escrivaninha)
// =========================================================================
const ERAS_DAGMAR = [
  {
    id: "era-aurora",
    ordem: 1,
    nome: "Era da Aurora",
    subtitulo: "O despertar dos povos e a forja dos primeiros reinos"
  },
  {
    id: "era-alianca",
    ordem: 2,
    nome: "Era da Primeira Aliança",
    subtitulo: "Pactos antigos, grandes fortalezas e as guerras das cinzas"
  },
  {
    id: "quarta-era",
    ordem: 3,
    nome: "Quarta Era",
    subtitulo: "Os tempos atuais e as crônicas vivas de Dagmar"
  }
];

// =========================================================================
// MARCOS HISTÓRICOS DA LINHA DO TEMPO (Publicados via Escrivaninha)
// =========================================================================
const marcosCronologiaIniciais = [
  {
    id: 101,
    eraId: "era-aurora",
    anoNumerico: 1,
    dataExibicao: "Ano 1 da Aurora",
    titulo: "A Fundação das Primeiras Muralhas",
    tipoEvento: "fundacao",
    regiao: "Ustrya",
    resumo: "Os clãs dispersos erguem as primeiras cidadelas de pedra nas rotas centrais de Ustrya, dando início ao calendário registrado.",
    artigoId: 2
  },
  {
    id: 102,
    eraId: "era-alianca",
    anoNumerico: 312,
    dataExibicao: "Ano 312 da Primeira Aliança",
    titulo: "A Queda de Ethugar",
    tipoEvento: "cataclismo",
    regiao: "Ethugar",
    resumo: "Um cataclismo arcano rompe o pacto entre os reinos e deixa as terras de Ethugar marcadas por ruínas e névoa perpétua.",
    artigoId: 3
  },
  {
    id: 103,
    eraId: "quarta-era",
    anoNumerico: 13,
    dataExibicao: "14 de Colheita, Ano 13",
    titulo: "O Cerco na Torre Atalaia",
    tipoEvento: "campanha",
    regiao: "Nodrenya",
    resumo: "As sentinelas da fronteira norte enfrentam uma incursão inesperada nas vigílias de Nodrenya, dando início à campanha atual.",
    artigoId: 4
  }
];

function obterErasCronologia() {
  const erasLocais = JSON.parse(localStorage.getItem("dagmar_cronologia_eras"));
  const base = Array.isArray(erasLocais) && erasLocais.length > 0 ? erasLocais : ERAS_DAGMAR;
  return [...base].sort((a, b) => (a.ordem || 0) - (b.ordem || 0));
}

function obterMarcosCronologia() {
  const salvosLocais = JSON.parse(localStorage.getItem("dagmar_cronologia_marcos"));
  if (Array.isArray(salvosLocais)) {
    return salvosLocais;
  }
  return [...marcosCronologiaIniciais];
}
