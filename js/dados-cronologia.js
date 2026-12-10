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
    "dataExibicao": "18 do Mês do Fogo",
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
    "dataExibicao": "29 do Mês da Terra",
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
    "dataExibicao": "02 do Mês da Água",
    "titulo": "Início das Grandes Caçadas",
    "tipoEvento": "guerra",
    "regiao": "Dagmar (Geral)",
    "resumo": "que começou como uma necessidade de defesa contra as feras enlouquecidas rapidamente degenerou em busca por glória, troféus e prestígio, com ordens drakhins partindo para caçar dragões indiscriminadamente.",
    "artigoId": null
  },
  {
    "id": 1796900206507,
    "eraId": "primeira-era-6563",
    "anoNumerico": 2959,
    "dataExibicao": "38 do Mês do Ar",
    "titulo": "O Massacre da Baía da Chama do Dragão",
    "tipoEvento": "guerra",
    "regiao": "Dagmar (Geral)",
    "resumo": "Uma massiva invasão kheldon atingiu a Baía Oeste — região hoje pertencente à Nodrenya — resultando em um confronto devastador que marcou para sempre a geografia e a memória da fronteira norte.",
    "artigoId": null
  },
  {
    "id": 1796900299411,
    "eraId": "primeira-era-6563",
    "anoNumerico": 3739,
    "dataExibicao": "40 do Mês da Fúria",
    "titulo": "Primeira Desolação (O Inverdo das Cinzas)",
    "tipoEvento": "cataclismo",
    "regiao": "Dagmar (Geral)",
    "resumo": "As grandes cadeias vulcânicas de Dagmar entraram em erupção simultânea. Nuvens de fuligem cobriram o céu por anos, trazendo fome, frio extremo e morte em escala continental, encerrando a Primeira Era.",
    "artigoId": null
  },
  {
    "id": 1796900366746,
    "eraId": "segunda-era-3729",
    "anoNumerico": 245,
    "dataExibicao": "10 do Mês da Mana",
    "titulo": "A Convergência",
    "tipoEvento": "cataclismo",
    "regiao": "Dagmar (Geral)",
    "resumo": "As barreiras planares que isolavam o universo de Aegis romperam-se temporariamente, conectando o mundo a realidades distantes e trazendo novas raças e linhagens para estas terras.",
    "artigoId": null
  },
  {
    "id": 1796900509393,
    "eraId": "segunda-era-3729",
    "anoNumerico": 255,
    "dataExibicao": "06 do Mês da Fúria",
    "titulo": "O Tratado de Khejosh",
    "tipoEvento": "politica",
    "regiao": "Dagmar (Geral)",
    "resumo": "Após uma década de tensões e contatos iniciais, selou-se o pacto diplomático entre os povos nativos de Aegis e as raças recém-chegadas, integrando-as à ordem continental.",
    "artigoId": null
  },
  {
    "id": 1796900559754,
    "eraId": "aurora-dos-tempos-6078",
    "anoNumerico": 1380,
    "dataExibicao": "21 do Mês da Natureza",
    "titulo": "Fim das Grandes Caçadas",
    "tipoEvento": "guerra",
    "regiao": "Dagmar (Geral)",
    "resumo": "Após milênios de perseguição implacável iniciada ainda na Primeira Era, os drakhins abateram os últimos dragões vivos conhecidos em Dagmar, selando a extinção de seus antigos mestres.",
    "artigoId": null
  },
  {
    "id": 1796900595074,
    "eraId": "aurora-dos-tempos-6078",
    "anoNumerico": 2286,
    "dataExibicao": "07 do Mês da Caça",
    "titulo": "A Erupção do Monte Void",
    "tipoEvento": "cataclismo",
    "regiao": "Dagmar (Geral)",
    "resumo": "Um cataclismo geológico e arcano abalou as terras próximas ao Monte Void, deixando cicatrizes profundas na região.",
    "artigoId": null
  },
  {
    "id": 1796900639970,
    "eraId": "aurora-dos-tempos-6078",
    "anoNumerico": 2974,
    "dataExibicao": "25 do Mês da Mana",
    "titulo": "A Segunda Desolação (O Período das Luas Negras",
    "tipoEvento": "cataclismo",
    "regiao": "Dagmar (Geral)",
    "resumo": "As duas luas foram arrancadas do plano material. Mergulhado em trevas e caos, o mundo viu abrirem-se fendas permanentes para o plano das Sombras do Mundo, por onde emergiram hordas demoníacas — e de onde surgiu a linhagem dos Vampiros Signores.",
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
