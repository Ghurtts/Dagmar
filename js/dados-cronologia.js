// =========================================================================
// ERAS OFICIAIS DE DAGMAR (Editáveis pela Escrivaninha)
// =========================================================================
const ERAS_DAGMAR = [
  {
    "id": "aurora-dos-tempos-6078",
    "ordem": 1,
    "nome": "Aurora dos Tempos",
    "subtitulo": "Era da criação e surgimento das primeiras coisas formadas pelo Éther"
  },
  {
    "id": "era-do-caos-8977",
    "ordem": 2,
    "nome": "Era do Caos",
    "subtitulo": "Guerras raciais e tempos de devastação e desesperança"
  },
  {
    "id": "primeira-era-6563",
    "ordem": 3,
    "nome": "Primeira Era",
    "subtitulo": "Nascimento do grande Império Drakhin"
  },
  {
    "id": "segunda-era-3729",
    "ordem": 4,
    "nome": "Segunda Era",
    "subtitulo": "Convergência e Segunda Desolação"
  },
  {
    "id": "terceira-era-0920",
    "ordem": 5,
    "nome": "Terceira Era",
    "subtitulo": "Era das Revelações"
  },
  {
    "id": "quarta-era-4128",
    "ordem": 6,
    "nome": "Quarta Era",
    "subtitulo": "Tempos atuais"
  }
];

// =========================================================================
// MARCOS HISTÓRICOS DA LINHA DO TEMPO (Publicados via Escrivaninha)
// =========================================================================
const marcosCronologiaIniciais = [
  {
    "id": 1796899929205,
    "eraId": "primeira-era-6563",
    "anoNumerico": 1,
    "dataExibicao": "18 do Fogo",
    "titulo": "Fundação do Império Drakhin",
    "tipoEvento": "fundacao",
    "regiao": "Dagmar (Geral)",
    "resumo": "Com o continente finalmente pacificado e o primeiro Imperador coroado, institui-se o Calendário do Dragão e consolida-se o domínio do Império Drakhin sobre Dagmar.",
    "artigoId": 1796816197925
  },
  {
    "id": 1796899995934,
    "eraId": "primeira-era-6563",
    "anoNumerico": 1687,
    "dataExibicao": "29 da Terra",
    "titulo": "Queda dos Dragões",
    "tipoEvento": "cataclismo",
    "regiao": "Dagmar (Geral)",
    "resumo": "Um fenômeno desconhecido acometeu parte dos grandes dragões. Privados de sua razão ancestral, esses outrora sábios mentores tornaram-se bestas brutais, caóticas e puramente instintivas, espalhando terror pelos céus.",
    "artigoId": null
  },
  {
    "id": 1796900056106,
    "eraId": "primeira-era-6563",
    "anoNumerico": 1690,
    "dataExibicao": "02 da Água",
    "titulo": "Início das Grandes Caçadas",
    "tipoEvento": "guerra",
    "regiao": "Dagmar (Geral)",
    "resumo": "que começou como uma necessidade de defesa contra as feras enlouquecidas rapidamente degenerou em busca por glória, troféus e prestígio, com ordens drakhins partindo para caçar dragões indiscriminadamente.",
    "artigoId": null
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
