// =========================================================================
// BASE OFICIAL DE MARCADORES DO ATLAS DE DAGMAR
// =========================================================================
const marcadoresIniciaisMapa = [
  {
    "id": 1,
    "regiaoMapa": "todas",
    "nome": "Nodrenya",
    "tipo": "regiao",
    "coords": [
      1100,
      650
    ],
    "descricao": "Fronteira norte vigiada pelas antigas torres.",
    "artigoId": 1
  },
  {
    "id": 2,
    "regiaoMapa": "todas",
    "nome": "Ustrya",
    "tipo": "cidade",
    "coords": [
      700,
      1050
    ],
    "descricao": "Cidades muradas e rotas mercantes centrais.",
    "artigoId": 2
  },
  {
    "id": 3,
    "regiaoMapa": "todas",
    "nome": "Ethugar",
    "tipo": "ruina",
    "coords": [
      420,
      1450
    ],
    "descricao": "Terras marcadas pela queda da Primeira Aliança.",
    "artigoId": 3
  },
  {
    "id": 4,
    "regiaoMapa": "todas",
    "nome": "Torre Atalaia",
    "tipo": "fortaleza",
    "coords": [
      1220,
      740
    ],
    "descricao": "Posto avançado onde ocorreu o cerco na Sessão 01.",
    "artigoId": 4
  },
  {
    "id": 1796848647431,
    "regiaoMapa": "Ustrya",
    "nome": "Cidade de Allura",
    "tipo": "cidade",
    "coords": [
      8408,
      4609
    ],
    "descricao": "Capital da província de Ustrya",
    "artigoId": null
  },
  {
    "id": 1796848969076,
    "regiaoMapa": "todas",
    "nome": "Cidade de Allura",
    "tipo": "cidade",
    "coords": [
      8406,
      4603
    ],
    "descricao": "Capital da província de Ustrya",
    "artigoId": null
  }
];

function obterTodosMarcadoresMapa() {
  const salvosLocais = JSON.parse(localStorage.getItem("dagmar_marcadores_mapa")) || [];
  const excluidos = new Set(JSON.parse(localStorage.getItem("dagmar_marcadores_excluidos")) || []);
  const mapEditados = new Map(salvosLocais.map(p => [p.id, p]));

  const baseConsolidada = marcadoresIniciaisMapa
    .filter(p => !excluidos.has(p.id))
    .map(p => mapEditados.get(p.id) || p);

  const idsBase = new Set(marcadoresIniciaisMapa.map(p => p.id));
  const novosLocais = salvosLocais.filter(p => !idsBase.has(p.id) && !excluidos.has(p.id));

  return [...baseConsolidada, ...novosLocais];
}
