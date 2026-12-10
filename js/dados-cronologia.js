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
const marcosCronologiaIniciais = [];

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
